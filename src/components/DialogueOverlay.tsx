import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { soundEngine } from '../game/audio';
import { GAMEPAD_PRIORITY, useGamepadLayer, useInputPromptContext } from '../game/gamepad';
import {
  getKingPortraitFrames,
  getKnightCaptainPortraitFrames,
  getKnightYoungPortraitFrames,
  getMerchantPortraits,
  getNpcWatcherPortraits,
  getPrinceArthurPortraitFrames,
  getProtagonistDialogueFrames,
  getRoyalCommanderPortraitFrames,
  loadKingPortraitFrames,
  loadKnightCaptainPortraitFrames,
  loadKnightYoungPortraitFrames,
  loadPrinceArthurPortraitFrames,
  loadRoyalCommanderPortraitFrames,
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
  onSelectChoice?: (choiceId: string) => void;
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

interface DialoguePage {
  text: string;
  start: number;
  end: number;
}

/**
 * Splits long dialogue speeches into pages of at most `maxLines` (default 3)
 * using word-boundary wrapping and preferring clean sentence breaks.
 */
function paginateDialogueText(
  text: string,
  maxCharsPerLine: number,
  maxLines = 3
): DialoguePage[] {
  const clean = text.trim();
  if (!clean) {
    return [{ text: '', start: 0, end: 0 }];
  }

  // Build wrapped lines keeping exact character offsets into `clean`
  const tokens: Array<{ word: string; start: number; end: number }> = [];
  const wordRe = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = wordRe.exec(clean)) !== null) {
    tokens.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  if (tokens.length === 0) {
    return [{ text: clean, start: 0, end: clean.length }];
  }

  const lines: Array<{ start: number; end: number; lineText: string }> = [];
  let lineStart = tokens[0].start;
  let lineEnd = tokens[0].end;
  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    const nextLen = tok.end - lineStart;
    if (nextLen <= maxCharsPerLine) {
      lineEnd = tok.end;
    } else {
      lines.push({ start: lineStart, end: lineEnd, lineText: clean.slice(lineStart, lineEnd) });
      lineStart = tok.start;
      lineEnd = tok.end;
    }
  }
  lines.push({ start: lineStart, end: lineEnd, lineText: clean.slice(lineStart, lineEnd) });

  if (lines.length <= maxLines) {
    return [{ text: clean, start: 0, end: clean.length }];
  }

  const pages: DialoguePage[] = [];
  let cursor = 0;

  while (cursor < clean.length) {
    while (cursor < clean.length && /\s/.test(clean[cursor])) cursor++;
    if (cursor >= clean.length) break;

    const remaining = clean.slice(cursor);
    const remTokens: Array<{ start: number; end: number }> = [];
    const rRe = /\S+/g;
    let rm: RegExpExecArray | null;
    while ((rm = rRe.exec(remaining)) !== null) {
      remTokens.push({ start: cursor + rm.index, end: cursor + rm.index + rm[0].length });
    }
    if (remTokens.length === 0) break;

    const remLines: Array<{ start: number; end: number }> = [];
    let ls = remTokens[0].start;
    let le = remTokens[0].end;
    for (let i = 1; i < remTokens.length; i++) {
      const tok = remTokens[i];
      if (tok.end - ls <= maxCharsPerLine) {
        le = tok.end;
      } else {
        remLines.push({ start: ls, end: le });
        ls = tok.start;
        le = tok.end;
      }
    }
    remLines.push({ start: ls, end: le });

    if (remLines.length <= maxLines) {
      const pageEnd = remLines[remLines.length - 1].end;
      pages.push({ text: clean.slice(cursor, pageEnd), start: cursor, end: pageEnd });
      break;
    }

    const rawEnd = remLines[maxLines - 1].end;
    // Prefer ending the page right after a sentence mark within the 2nd or 3rd line
    const preferAfter = remLines[Math.min(1, maxLines - 1)].start;
    const candidate = clean.slice(cursor, rawEnd);
    let chosenEnd = rawEnd;
    for (let i = candidate.length - 1; i >= 0; i--) {
      const absIdx = cursor + i;
      if (absIdx < preferAfter) break;
      const ch = candidate[i];
      if (ch === '.' || ch === '!' || ch === '?' || ch === '…') {
        // Avoid breaking inside closing quote/ellipsis clusters
        let stop = absIdx + 1;
        while (stop < rawEnd && /["”’…!?.]/.test(clean[stop])) stop++;
        chosenEnd = stop;
        break;
      }
    }

    pages.push({ text: clean.slice(cursor, chosenEnd).trimEnd(), start: cursor, end: chosenEnd });
    cursor = chosenEnd;
  }

  return pages.length > 0 ? pages : [{ text: clean, start: 0, end: clean.length }];
}

export function DialogueOverlay({
  dialogue,
  subtitleSize = 'medium',
  subtitleBgOpacity = 0.92,
  interactKey = 'KeyE',
  onAdvance,
  onClose,
  onSelectChoice,
}: DialogueOverlayProps) {
  const touch = useTouchViewport();
  const inputCtx = useInputPromptContext();
  const effectiveMode =
    inputCtx.mode === 'gamepad' ? 'gamepad' : touch.isTouch ? 'touch' : inputCtx.mode;
  const compact = touch.isShortLandscape;

  const [scribeArtReady, setScribeArtReady] = useState(false);
  const [knightArtVersion, setKnightArtVersion] = useState(0);
  const [mouthFrame, setMouthFrame] = useState<MouthFrame>('closed');
  const [revealedChars, setRevealedChars] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState(0);
  const revealedCharsRef = useRef(0);
  revealedCharsRef.current = revealedChars;
  const mouthFrameRef = useRef<MouthFrame>('closed');
  mouthFrameRef.current = mouthFrame;

  const protagFrames = useMemo(() => getProtagonistDialogueFrames(), []);
  const autoControlled = Boolean(dialogue.autoControlled);
  const activeChoices = dialogue.choices && dialogue.choices.length > 0 ? dialogue.choices : null;
  const choiceCount = activeChoices ? activeChoices.length : 0;

  const maxCharsPerLine = compact ? 34 : subtitleSize === 'large' ? 35 : subtitleSize === 'small' ? 54 : 44;
  const pages = useMemo(
    () => paginateDialogueText(dialogue.text, maxCharsPerLine, 3),
    [dialogue.text, maxCharsPerLine]
  );

  const activePageIdx = useMemo(() => {
    if (pages.length <= 1) return 0;
    const probe = Math.max(0, revealedChars - 1);
    for (let i = pages.length - 1; i >= 0; i--) {
      if (pages[i].start <= probe) return i;
    }
    return 0;
  }, [pages, revealedChars]);

  const activePage = pages[activePageIdx] ?? pages[0];
  const hasNextPage = activePageIdx < pages.length - 1;

  const handleInteractiveAdvance = () => {
    if (autoControlled || activeChoices) return;
    if (hasNextPage) {
      const nextPage = pages[activePageIdx + 1];
      setRevealedChars(Math.min(dialogue.text.length, nextPage.start + 1));
      return;
    }
    onAdvance();
  };

  useEffect(() => {
    setSelectedChoiceIdx(0);
  }, [choiceCount, dialogue.clipIndex, dialogue.speakerId]);

  const triggerChoice = (choiceId: string) => {
    if (!onSelectChoice) return;
    soundEngine.playUiClick();
    onSelectChoice(choiceId);
  };

  // Keyboard selection when dialogue choices are presented
  useEffect(() => {
    if (!activeChoices || !onSelectChoice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Digit1' || e.code === 'Numpad1') {
        if (activeChoices[0]) {
          e.preventDefault();
          e.stopPropagation();
          triggerChoice(activeChoices[0].id);
        }
        return;
      }
      if (e.code === 'Digit2' || e.code === 'Numpad2') {
        if (activeChoices[1]) {
          e.preventDefault();
          e.stopPropagation();
          triggerChoice(activeChoices[1].id);
        }
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playUiClick();
        setSelectedChoiceIdx((prev) => (prev - 1 + activeChoices.length) % activeChoices.length);
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playUiClick();
        setSelectedChoiceIdx((prev) => (prev + 1) % activeChoices.length);
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === interactKey) {
        e.preventDefault();
        e.stopPropagation();
        const chosen = activeChoices[selectedChoiceIdx] ?? activeChoices[0];
        if (chosen) {
          triggerChoice(chosen.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeChoices, onSelectChoice, interactKey, selectedChoiceIdx]);

  useGamepadLayer(GAMEPAD_PRIORITY.DIALOGUE, true, (ev) => {
    if (activeChoices && onSelectChoice) {
      if (ev.type === 'nav') {
        if (ev.direction === 'up') {
          soundEngine.playUiClick();
          setSelectedChoiceIdx((prev) => (prev - 1 + activeChoices.length) % activeChoices.length);
          return true;
        }
        if (ev.direction === 'down') {
          soundEngine.playUiClick();
          setSelectedChoiceIdx((prev) => (prev + 1) % activeChoices.length);
          return true;
        }
      }
      if (ev.type === 'button' && ev.action === 'confirm') {
        const chosen = activeChoices[selectedChoiceIdx] ?? activeChoices[0];
        if (chosen) {
          triggerChoice(chosen.id);
        }
        return true;
      }
      return true;
    }
    if (autoControlled) return true;
    if (ev.type === 'button') {
      if (ev.action === 'confirm') {
        handleInteractiveAdvance();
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
    void loadKnightCaptainPortraitFrames().then((frames) => {
      if (mounted && frames) {
        setKnightArtVersion((v) => v + 1);
      }
    });
    void loadKnightYoungPortraitFrames().then((frames) => {
      if (mounted && frames) {
        setKnightArtVersion((v) => v + 1);
      }
    });
    void loadRoyalCommanderPortraitFrames().then((frames) => {
      if (mounted && frames) {
        setKnightArtVersion((v) => v + 1);
      }
    });
    void loadKingPortraitFrames().then((frames) => {
      if (mounted && frames) {
        setKnightArtVersion((v) => v + 1);
      }
    });
    void loadPrinceArthurPortraitFrames().then((frames) => {
      if (mounted && frames) {
        setKnightArtVersion((v) => v + 1);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const hasCommanderPartner =
    dialogue.speakerId === 'protagonist' && dialogue.partnerSpeakerId === 'royal_commander';
  const hasKingPartner =
    dialogue.speakerId === 'protagonist' && dialogue.partnerSpeakerId === 'king';
  const hasPrinceArthurPartner =
    dialogue.speakerId === 'protagonist' && dialogue.partnerSpeakerId === 'prince_arthur';
  const hasLeftPartner = hasCommanderPartner || hasKingPartner || hasPrinceArthurPartner;
  const isSoloProtagonist = dialogue.speakerId === 'protagonist' && !hasLeftPartner;
  const isRightProtagonistSpeaking = hasLeftPartner;
  const isKnightSpeaker =
    dialogue.speakerId === 'knight_captain' ||
    dialogue.speakerId === 'knight_young' ||
    dialogue.speakerId === 'royal_commander' ||
    dialogue.speakerId === 'king' ||
    dialogue.speakerId === 'prince_arthur';
  const leftIsRoyalCommander =
    dialogue.speakerId === 'royal_commander' || hasCommanderPartner;
  const leftIsKing = dialogue.speakerId === 'king' || hasKingPartner;
  const leftIsPrinceArthur =
    dialogue.speakerId === 'prince_arthur' || hasPrinceArthurPartner;
  const leftIsKnight = isKnightSpeaker || hasLeftPartner;
  const hideRightProtagonist = isSoloProtagonist || Boolean(dialogue.hideProtagonist);
  const useStackedSmoothLipSync = isSoloProtagonist || isKnightSpeaker || hasLeftPartner;

  const speakerPortrait = useMemo(() => {
    if (leftIsPrinceArthur) {
      return { frames: getPrinceArthurPortraitFrames(), isPixelArt: false };
    }
    if (leftIsKing) {
      return { frames: getKingPortraitFrames(), isPixelArt: false };
    }
    if (leftIsRoyalCommander) {
      return { frames: getRoyalCommanderPortraitFrames(), isPixelArt: false };
    }
    if (dialogue.speakerId === 'shop_books') {
      return getMerchantPortraits('shop_books');
    }
    if (dialogue.speakerId === 'knight_captain') {
      return { frames: getKnightCaptainPortraitFrames(), isPixelArt: false };
    }
    if (dialogue.speakerId === 'knight_young') {
      return { frames: getKnightYoungPortraitFrames(), isPixelArt: false };
    }
    return { frames: getNpcWatcherPortraits(), isPixelArt: true };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    dialogue.speakerId,
    leftIsPrinceArthur,
    leftIsKing,
    leftIsRoyalCommander,
    scribeArtReady,
    knightArtVersion,
  ]);

  const isCharTyping =
    (dialogue.speakerId === 'protagonist' || isKnightSpeaker) &&
    revealedChars < dialogue.text.length;
  const isActivelySpeaking = dialogue.isSpeaking || isCharTyping;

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
      const merchantLevel = soundEngine.getMerchantMouthLevel();
      const level =
        dialogue.speakerId === 'protagonist'
          ? merchantLevel >= 0
            ? merchantLevel
            : soundEngine.getStudyLockedDoorMouthLevel()
          : merchantLevel;
      if (level >= 0) {
        if (now - lastSampleTime >= 36) {
          lastSampleTime = now;
          const target: MouthFrame = useStackedSmoothLipSync
            ? level >= 0.2
              ? 'open'
              : level >= 0.055
                ? 'halfOpen'
                : 'closed'
            : level >= 0.27
              ? 'open'
              : level >= 0.09
                ? 'halfOpen'
                : 'closed';
          const next = useStackedSmoothLipSync
            ? stepMouthFrame(mouthFrameRef.current, target)
            : target;
          if (next !== mouthFrameRef.current) {
            setMouthFrame(next);
          }
        }
      } else if (now - lastSampleTime >= 92) {
        lastSampleTime = now;
        const charIdx = revealedCharsRef.current;
        if (useStackedSmoothLipSync && charIdx > 0 && charIdx <= dialogue.text.length) {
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
  }, [isActivelySpeaking, dialogue.speakerId, dialogue.clipIndex, dialogue.text, useStackedSmoothLipSync]);

  // Typewriter text reveal synced cleanly with each spoken line
  useEffect(() => {
    setRevealedChars(0);
    const len = dialogue.text.length;
    if (len === 0) return;
    const targetMs =
      typeof dialogue.durationSec === 'number' && dialogue.durationSec > 0
        ? Math.max(1800, Math.round((dialogue.durationSec - 0.5) * 1000))
        : dialogue.speakerId === 'shop_books'
          ? Math.max(2200, Math.min(9500, len * 48))
          : dialogue.speakerId === 'protagonist'
            ? Math.max(1500, Math.min(3000, len * 52))
            : Math.max(1200, Math.min(3000, len * 38));
    const stepMs = Math.max(18, Math.min(72, Math.floor(targetMs / len)));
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
  }, [dialogue.clipIndex, dialogue.speakerId, dialogue.text, dialogue.durationSec]);

  const npcPortraitSrc = !dialogue.isSpeaking
    ? speakerPortrait.frames.closed
    : speakerPortrait.frames[mouthFrame];
  const activeSmoothMouth: MouthFrame = isActivelySpeaking ? mouthFrame : 'closed';
  const leftSmoothMouth: MouthFrame = isRightProtagonistSpeaking ? 'closed' : activeSmoothMouth;
  const rightSmoothMouth: MouthFrame = isRightProtagonistSpeaking ? activeSmoothMouth : 'closed';

  const isLastLine = dialogue.clipIndex + 1 >= dialogue.totalClips && !hasNextPage;
  const pageRevealedCount = activePage
    ? Math.max(0, Math.min(activePage.text.length, revealedChars - activePage.start))
    : 0;
  const visibleText = activePage ? activePage.text.slice(0, pageRevealedCount) : '';
  const protagBustSizeClass = compact ? 'h-36 w-36' : 'h-48 w-48 sm:h-64 sm:w-64';
  const knightBustSizeClass = compact ? 'h-40 w-40' : 'h-52 w-52 sm:h-68 sm:w-68';
  const stackedLeftFrames = isSoloProtagonist ? protagFrames : speakerPortrait.frames;

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-end pointer-events-auto">
      {/* Clicking open backdrop advances only when dialogue is interactive and no choice is pending */}
      <div
        onClick={autoControlled || activeChoices ? undefined : handleInteractiveAdvance}
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#05070b]/92 via-[#05070b]/35 to-transparent"
      />

      <div
        className={`relative z-10 mx-auto flex w-full max-w-5xl items-end justify-center pb-0 ${
          compact ? 'gap-2 px-2.5' : 'gap-2 px-3 sm:gap-4 sm:px-6'
        }`}
      >
        {/* LEFT SIDE: Speaker or Commander Bust Portrait (body completely still for protagonist & knights; only mouth moves) */}
        <motion.div
          key={
            leftIsPrinceArthur
              ? 'prince_arthur'
              : leftIsKing
                ? 'king'
                : leftIsRoyalCommander
                  ? 'royal_commander'
                  : isKnightSpeaker
                    ? dialogue.speakerId
                    : 'speaker'
          }
          initial={{ x: -24, opacity: 0 }}
          animate={{
            x: 0,
            opacity: 1,
            y: !useStackedSmoothLipSync && dialogue.isSpeaking && mouthFrame === 'open' ? -2 : 0,
          }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`relative shrink-0 select-none ${
            isRightProtagonistSpeaking ? 'hidden sm:block' : 'block'
          }`}
        >
          {useStackedSmoothLipSync ? (
            <div
              className={`relative transition-[filter] duration-200 ${
                leftIsKnight ? knightBustSizeClass : protagBustSizeClass
              } ${isRightProtagonistSpeaking ? 'brightness-[0.82]' : 'brightness-100'}`}
            >
              {/* Pre-stacked pixel-aligned mouth frames for zero-flicker, silky lip transitions with stationary body */}
              <img
                src={stackedLeftFrames.closed}
                alt={
                  leftIsPrinceArthur
                    ? 'Príncipe Arthur'
                    : leftIsKing
                      ? 'Rei de Whitmore'
                      : leftIsRoyalCommander
                        ? 'Comandante da Guarda Real'
                        : dialogue.speakerName
                }
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className="absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.88)]"
              />
              <img
                src={stackedLeftFrames.halfOpen}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-[45ms] ease-out ${
                  leftSmoothMouth === 'halfOpen' ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={stackedLeftFrames.open}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-[45ms] ease-out ${
                  leftSmoothMouth === 'open' ? 'opacity-100' : 'opacity-0'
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

        {/* CENTER: Optional Top Choice Menu + Vertical Accent Bar + Nameplate + Speech Box */}
        <motion.div
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className={`flex min-w-0 flex-1 flex-col gap-2 ${
            hideRightProtagonist ? 'max-w-xl' : 'max-w-lg'
          } ${compact ? 'mb-2' : 'mb-3 sm:mb-4'}`}
        >
          {/* Interactive Response Choices positioned right at the TOP of the dialogue box */}
          {activeChoices && onSelectChoice && (
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="radiogroup"
              aria-label="Escolha sua resposta"
              className="flex flex-col gap-1.5 pl-3.5"
            >
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#d9b672]/85 uppercase">
                Escolha como responder
              </span>
              {activeChoices.map((choice, idx) => {
                const isSelected = idx === selectedChoiceIdx;
                const isRude = choice.tone === 'rude';
                return (
                  <button
                    key={choice.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onMouseEnter={() => setSelectedChoiceIdx(idx)}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerChoice(choice.id);
                    }}
                    className={`group flex w-full cursor-pointer items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition-all duration-150 ${
                      isSelected
                        ? isRude
                          ? 'border-[#e07a5f]/85 bg-[#1b1214]/96 text-[#fff1e6] shadow-[0_6px_22px_rgba(224,122,95,0.22)]'
                          : 'border-[#e2b454]/90 bg-[#141a28]/96 text-[#fdf4dc] shadow-[0_6px_22px_rgba(226,180,84,0.22)]'
                        : 'border-white/18 bg-[#0b0f17]/90 text-[#d3ccbe] hover:border-[#e2b454]/60 hover:bg-[#121825]/95'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-[11px] font-bold ${
                          isSelected
                            ? isRude
                              ? 'border-[#e07a5f] bg-[#e07a5f]/20 text-[#ffb5a0]'
                              : 'border-[#e2b454] bg-[#e2b454]/20 text-[#fae3af]'
                            : 'border-white/20 bg-white/5 text-[#9aa4b4]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xs font-medium tracking-wide sm:text-sm">
                        {choice.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[10px] tracking-wider uppercase transition-opacity ${
                        isSelected
                          ? isRude
                            ? 'text-[#f09a82] opacity-100'
                            : 'text-[#e8c474] opacity-100'
                          : 'opacity-0 group-hover:opacity-70'
                      }`}
                    >
                      Selecionar
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}

          <div className="flex items-stretch gap-2.5">
            {/* Left vertical speaker bar */}
            <div
              className={`w-1 shrink-0 rounded-xs transition-colors duration-200 ${
                isActivelySpeaking
                  ? isKnightSpeaker
                    ? 'bg-[#e2b454] shadow-[0_0_14px_rgba(226,180,84,0.55)]'
                    : 'bg-[#d8a24a] shadow-[0_0_12px_rgba(216,162,74,0.45)]'
                  : 'bg-[#5c687c]'
              }`}
            />

            <div className="flex flex-1 flex-col gap-1.5">
              {/* Speaker Nameplate */}
              <div
                className={`flex items-center gap-2 ${
                  isRightProtagonistSpeaking ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`inline-flex items-center border px-3 py-1 text-xs font-semibold tracking-wider uppercase ${
                    isKnightSpeaker
                      ? 'border-[#e2b454]/65 bg-[#12192b]/95 text-[#fae3af] shadow-[0_4px_14px_rgba(0,0,0,0.45)]'
                      : 'border-[#d8a24a]/45 bg-[#0a0d14]/94 text-[#f0dab0]'
                  }`}
                >
                  <span>{dialogue.speakerName}</span>
                </div>
              </div>

              {/* Main Dialogue Box */}
              <div
                onClick={autoControlled || activeChoices ? undefined : handleInteractiveAdvance}
                style={{ backgroundColor: `rgba(9, 12, 18, ${subtitleBgOpacity})` }}
                className={`relative border text-[#ece4d6] shadow-[0_14px_32px_rgba(0,0,0,0.65)] ${
                  autoControlled || activeChoices ? 'cursor-default' : 'cursor-pointer'
                } ${
                  isKnightSpeaker ? 'border-[#e2b454]/35' : 'border-white/18'
                } ${compact ? 'px-3 py-2' : 'px-4 py-3 sm:px-5 sm:py-3.5'}`}
              >
                <p
                  className={`line-clamp-3 ${
                    compact ? 'min-h-[2.2em]' : 'min-h-[2.8em]'
                  } ${getDialogueTextClass(subtitleSize)}`}
                >
                  {visibleText}
                </p>

                {!autoControlled && !activeChoices && (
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
                        handleInteractiveAdvance();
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
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT SIDE: Neutral or Speaking Protagonist Portrait (stationary body; smooth lip-sync when Lucas speaks) */}
        {!hideRightProtagonist && (
          <motion.div
            initial={{ x: 28, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`relative shrink-0 select-none ${
              isRightProtagonistSpeaking ? 'block' : 'hidden sm:block'
            }`}
          >
            <div
              className={`relative -scale-x-100 transition-[filter] duration-200 ${protagBustSizeClass} ${
                isRightProtagonistSpeaking ? 'brightness-100' : 'brightness-[0.84]'
              }`}
            >
              <img
                src={protagFrames.closed}
                alt="Lucas"
                draggable={false}
                style={{ imageRendering: 'auto' }}
                className="absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
              />
              {isRightProtagonistSpeaking && (
                <>
                  <img
                    src={protagFrames.halfOpen}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ imageRendering: 'auto' }}
                    className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-[45ms] ease-out ${
                      rightSmoothMouth === 'halfOpen' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <img
                    src={protagFrames.open}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ imageRendering: 'auto' }}
                    className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-[45ms] ease-out ${
                      rightSmoothMouth === 'open' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

