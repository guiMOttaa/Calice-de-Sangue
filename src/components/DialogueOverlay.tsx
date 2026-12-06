import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { soundEngine } from '../game/audio';
import { GAMEPAD_PRIORITY, useGamepadLayer, useInputPromptContext } from '../game/gamepad';
import {
  getMerchantPortraits,
  getNpcWatcherPortraits,
  getProtagonistDialogueFrames,
  loadScribePortraitFrames,
  preloadProtagonistEmotionPortraits,
} from '../game/portraits';
import { formatKeyCode, getDialogueTextClass } from '../game/settings';
import { useTouchViewport } from '../game/touch';
import { DialogueState, SubtitleSize } from '../game/types';
import { InputGlyph } from './InputGlyph';

interface DialogueOverlayProps {
  dialogue: DialogueState;
  subtitleSize?: SubtitleSize;
  subtitleBgOpacity?: number;
  interactKey?: string;
  onAdvance: () => void;
  onClose: () => void;
}

type MouthFrame = 'closed' | 'halfOpen' | 'open';

function mouthFrameForChar(ch: string | undefined): MouthFrame {
  if (!ch || /[\s.,;:!?…\-—()"]/.test(ch)) return 'closed';
  if (/[aáàâãeéêoóôõ]/i.test(ch)) return 'open';
  return 'halfOpen';
}

function stepMouthFrame(current: MouthFrame, target: MouthFrame): MouthFrame {
  if (current === target) return target;
  // Pass smoothly through halfOpen when jumping between closed and open so lips glide naturally
  if ((current === 'closed' && target === 'open') || (current === 'open' && target === 'closed')) {
    return 'halfOpen';
  }
  return target;
}

export function DialogueOverlay({
  dialogue,
  subtitleSize = 'medium',
  subtitleBgOpacity = 0.92,
  interactKey = 'KeyE',
  onAdvance,
  onClose,
}: DialogueOverlayProps) {
  const touch = useTouchViewport();
  const inputCtx = useInputPromptContext();
  const effectiveMode =
    inputCtx.mode === 'gamepad' ? 'gamepad' : touch.isTouch ? 'touch' : inputCtx.mode;
  const compact = touch.isShortLandscape;

  const [scribeArtReady, setScribeArtReady] = useState(false);
  const [mouthFrame, setMouthFrame] = useState<MouthFrame>('closed');
  const [revealedChars, setRevealedChars] = useState(0);
  const revealedCharsRef = useRef(0);
  revealedCharsRef.current = revealedChars;
  const mouthFrameRef = useRef<MouthFrame>('closed');
  mouthFrameRef.current = mouthFrame;

  const protagFrames = useMemo(() => getProtagonistDialogueFrames(), []);

  useGamepadLayer(GAMEPAD_PRIORITY.DIALOGUE, true, (ev) => {
    if (ev.type === 'button') {
      if (ev.action === 'confirm') {
        onAdvance();
        return true;
      }
      if (ev.action === 'cancel' || ev.action === 'pause') {
        onClose();
        return true;
      }
    }
    return true;
  });

  useEffect(() => {
    let mounted = true;
    preloadProtagonistEmotionPortraits();
    void loadScribePortraitFrames().then((frames) => {
      if (mounted && frames) {
        setScribeArtReady(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const isSoloProtagonist = dialogue.speakerId === 'protagonist';

  const speakerPortrait = useMemo(() => {
    if (dialogue.speakerId === 'shop_books') {
      return getMerchantPortraits('shop_books');
    }
    return { frames: getNpcWatcherPortraits(), isPixelArt: true };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogue.speakerId, scribeArtReady]);

  const isProtagTyping = isSoloProtagonist && revealedChars < dialogue.text.length;
  const isActivelySpeaking = dialogue.isSpeaking || isProtagTyping;

  // Animate speaker mouth using live Web Audio RMS when available, with vowel/syllable fallback
  useEffect(() => {
    if (!isActivelySpeaking) {
      setMouthFrame('closed');
      return;
    }

    let rafId = 0;
    let lastSampleTime = 0;
    let fallbackIdx = 0;
    const cadence: MouthFrame[] = ['halfOpen', 'open', 'halfOpen', 'closed'];

    const tick = (now: number) => {
      const level =
        dialogue.speakerId === 'protagonist'
          ? soundEngine.getStudyLockedDoorMouthLevel()
          : soundEngine.getMerchantMouthLevel();
      if (level >= 0) {
        if (now - lastSampleTime >= 36) {
          lastSampleTime = now;
          const target: MouthFrame =
            dialogue.speakerId === 'protagonist'
              ? level >= 0.21
                ? 'open'
                : level >= 0.06
                  ? 'halfOpen'
                  : 'closed'
              : level >= 0.27
                ? 'open'
                : level >= 0.09
                  ? 'halfOpen'
                  : 'closed';
          const next =
            dialogue.speakerId === 'protagonist'
              ? stepMouthFrame(mouthFrameRef.current, target)
              : target;
          if (next !== mouthFrameRef.current) {
            setMouthFrame(next);
          }
        }
      } else if (now - lastSampleTime >= 95) {
        lastSampleTime = now;
        const charIdx = revealedCharsRef.current;
        if (dialogue.speakerId === 'protagonist' && charIdx > 0 && charIdx <= dialogue.text.length) {
          const target = mouthFrameForChar(dialogue.text[charIdx - 1]);
          const next = stepMouthFrame(mouthFrameRef.current, target);
          if (next !== mouthFrameRef.current) {
            setMouthFrame(next);
          }
        } else {
          fallbackIdx = (fallbackIdx + 1) % cadence.length;
          setMouthFrame(cadence[fallbackIdx]);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isActivelySpeaking, dialogue.speakerId, dialogue.clipIndex, dialogue.text]);

  // Typewriter text reveal synced cleanly with each spoken line
  useEffect(() => {
    setRevealedChars(0);
    const len = dialogue.text.length;
    if (len === 0) return;
    const targetMs =
      dialogue.speakerId === 'shop_books'
        ? Math.max(2200, Math.min(9500, len * 48))
        : dialogue.speakerId === 'protagonist'
          ? Math.max(1500, Math.min(3000, len * 52))
          : Math.max(1200, Math.min(3000, len * 38));
    const stepMs = Math.max(18, Math.min(54, Math.floor(targetMs / len)));
    const id = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= len) {
          window.clearInterval(id);
          return len;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [dialogue.clipIndex, dialogue.speakerId, dialogue.text]);

  const npcPortraitSrc = !dialogue.isSpeaking
    ? speakerPortrait.frames.closed
    : speakerPortrait.frames[mouthFrame];
  const activeProtagMouth: MouthFrame = isActivelySpeaking ? mouthFrame : 'closed';

  const isLastLine = dialogue.clipIndex + 1 >= dialogue.totalClips;
  const visibleText = dialogue.text.slice(0, revealedChars);
  const protagBustSizeClass = compact ? 'h-36 w-36' : 'h-48 w-48 sm:h-64 sm:w-64';

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-end pointer-events-auto">
      {/* Clicking open backdrop advances or closes cleanly */}
      <div
        onClick={onAdvance}
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#05070b]/92 via-[#05070b]/35 to-transparent"
      />

      <div
        className={`relative z-10 mx-auto flex w-full max-w-5xl items-end justify-center pb-0 ${
          compact ? 'gap-2 px-2.5' : 'gap-2 px-3 sm:gap-4 sm:px-6'
        }`}
      >
        {/* LEFT SIDE: Active Speaker Bust Portrait (Protagonist with 3 hand-drawn lip frames OR Speaking NPC) */}
        <motion.div
          initial={{ x: -28, opacity: 0 }}
          animate={{
            x: 0,
            opacity: 1,
            y: !isSoloProtagonist && dialogue.isSpeaking && mouthFrame === 'open' ? -2 : 0,
          }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative shrink-0 select-none"
        >
          {isSoloProtagonist ? (
            <div className={`relative ${protagBustSizeClass}`}>
              {/* Pre-stacked pixel-aligned neutral mouth frames for zero-flicker, silky lip transitions */}
              <img
                src={protagFrames.closed}
                alt={dialogue.speakerName}
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className="absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
              />
              <img
                src={protagFrames.halfOpen}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-[45ms] ease-out ${
                  activeProtagMouth === 'halfOpen' ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={protagFrames.open}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-[45ms] ease-out ${
                  activeProtagMouth === 'open' ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          ) : (
            <img
              src={npcPortraitSrc}
              alt={dialogue.speakerName}
              draggable={false}
              style={{ imageRendering: speakerPortrait.isPixelArt ? 'pixelated' : 'auto' }}
              className={`object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] ${
                speakerPortrait.isPixelArt
                  ? compact
                    ? 'h-32 w-28'
                    : 'h-44 w-38 sm:h-60 sm:w-52'
                  : compact
                    ? 'h-36 w-38'
                    : 'h-48 w-52 sm:h-64 sm:w-[272px]'
              }`}
            />
          )}
        </motion.div>

        {/* CENTER: Vertical Accent Bar + Nameplate + Speech Box (CrossCode-inspired) */}
        <motion.div
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className={`flex min-w-0 max-w-lg flex-1 items-stretch gap-2.5 ${
            compact ? 'mb-2' : 'mb-3 sm:mb-4'
          }`}
        >
          {/* Left vertical speaker bar */}
          <div
            className={`w-1 shrink-0 rounded-xs transition-colors duration-200 ${
              isActivelySpeaking
                ? 'bg-[#d8a24a] shadow-[0_0_12px_rgba(216,162,74,0.45)]'
                : 'bg-[#5c687c]'
            }`}
          />

          <div className="flex flex-1 flex-col gap-1.5">
            {/* Speaker Nameplate */}
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center border border-[#d8a24a]/45 bg-[#0a0d14]/94 px-3 py-1 text-xs font-semibold tracking-wider text-[#f0dab0] uppercase">
                <span>{dialogue.speakerName}</span>
              </div>
            </div>

            {/* Main Dialogue Box */}
            <div
              onClick={onAdvance}
              style={{ backgroundColor: `rgba(9, 12, 18, ${subtitleBgOpacity})` }}
              className={`relative cursor-pointer border border-white/18 text-[#ece4d6] shadow-[0_14px_32px_rgba(0,0,0,0.65)] ${
                compact ? 'px-3 py-2' : 'px-4 py-3 sm:px-5 sm:py-3.5'
              }`}
            >
              <p
                className={`${
                  compact ? 'min-h-[2.2em]' : 'min-h-[2.8em]'
                } ${getDialogueTextClass(subtitleSize)}`}
              >
                {visibleText}
              </p>

              <div
                className={`flex items-center justify-between gap-3 border-t border-white/8 ${
                  compact ? 'mt-1.5 pt-1.5' : 'mt-2.5 pt-2'
                }`}
              >
                <button
                  type="button"
                  aria-label="Fechar diálogo"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-[#8e98a8] transition-colors hover:text-[#dfd8cb]"
                >
                  {effectiveMode === 'touch' ? (
                    <span>Fechar</span>
                  ) : (
                    <>
                      <InputGlyph
                        action="cancel"
                        mode={effectiveMode}
                        family={inputCtx.family}
                        keyLabel="Esc"
                        size="xs"
                      />
                      <span>Fechar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAdvance();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-medium text-[#e6b665] transition-colors hover:text-[#f7d899]"
                >
                  <InputGlyph
                    action="confirm"
                    mode={effectiveMode}
                    family={inputCtx.family}
                    keyLabel={formatKeyCode(interactKey, true)}
                    size="xs"
                  />
                  <span>{isLastLine ? 'Encerrar' : 'Continuar'}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT SIDE: Listening Neutral Protagonist Portrait */}
        {!isSoloProtagonist && (
          <motion.div
            initial={{ x: 28, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative hidden shrink-0 select-none sm:block"
          >
            <div className={`relative -scale-x-100 ${protagBustSizeClass}`}>
              <img
                src={protagFrames.closed}
                alt="Investigador"
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className="h-full w-full object-contain object-bottom brightness-90 drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
