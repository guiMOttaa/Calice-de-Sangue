import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Coins, Store, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { GAMEPAD_PRIORITY, useGamepadLayer, useInputPromptContext } from '../game/gamepad';
import {
  getMerchantPortraits,
  getProtagonistPortraits,
  loadBlacksmithPortraitFrames,
  loadScribePortraitFrames,
} from '../game/portraits';
import { getDialogueTextClass } from '../game/settings';
import { useTouchViewport } from '../game/touch';
import { ActiveShopState, SubtitleSize } from '../game/types';
import { InputGlyph } from './InputGlyph';

interface ShopModalProps {
  activeShop: ActiveShopState;
  subtitleSize?: SubtitleSize;
  subtitleBgOpacity?: number;
  onBuyWare: (wareId: string) => void;
  onClose: () => void;
}

type MouthFrame = 'closed' | 'halfOpen' | 'open';

export function ShopModal({
  activeShop,
  subtitleSize = 'medium',
  subtitleBgOpacity = 0.92,
  onBuyWare,
  onClose,
}: ShopModalProps) {
  const touch = useTouchViewport();
  const inputCtx = useInputPromptContext();
  const effectiveMode =
    inputCtx.mode === 'gamepad' ? 'gamepad' : touch.isTouch ? 'touch' : inputCtx.mode;
  const compact = touch.isShortLandscape;
  const { shop, coins, purchasedIds, merchantNote, isSpeaking, speechDuration, speechToken } =
    activeShop;
  const purchasedSet = useMemo(() => new Set(purchasedIds), [purchasedIds]);

  const [blacksmithArtReady, setBlacksmithArtReady] = useState(false);
  const [scribeArtReady, setScribeArtReady] = useState(false);
  const [mouthFrame, setMouthFrame] = useState<MouthFrame>('closed');
  const [blinking, setBlinking] = useState(false);
  const [revealedChars, setRevealedChars] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [gamepadFocused, setGamepadFocused] = useState(() => inputCtx.mode === 'gamepad');
  const wareRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setFocusedIndex(0);
    setGamepadFocused(inputCtx.mode === 'gamepad');
  }, [shop.id, inputCtx.mode]);

  useGamepadLayer(GAMEPAD_PRIORITY.SHOP, true, (ev) => {
    if (ev.type === 'nav' && (ev.direction === 'up' || ev.direction === 'down')) {
      if (shop.wares.length === 0) return true;
      setGamepadFocused(true);
      const delta = ev.direction === 'down' ? 1 : -1;
      const nextIdx = (focusedIndex + delta + shop.wares.length) % shop.wares.length;
      setFocusedIndex(nextIdx);
      soundEngine.playUiClick();
      wareRefs.current[nextIdx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return true;
    }
    if (ev.type === 'button') {
      if (ev.action === 'confirm') {
        setGamepadFocused(true);
        const ware = shop.wares[focusedIndex];
        const currentText = merchantNote ?? shop.greeting;
        if (ware && !purchasedSet.has(ware.id) && coins >= ware.price) {
          onBuyWare(ware.id);
        } else if (revealedChars < currentText.length) {
          setRevealedChars(currentText.length);
        }
        return true;
      }
      if (ev.action === 'cancel' || ev.action === 'pause') {
        onClose();
        return true;
      }
    }
    return true;
  });

  const protagFrames = useMemo(() => getProtagonistPortraits(), []);

  useEffect(() => {
    let mounted = true;
    void loadBlacksmithPortraitFrames().then((frames) => {
      if (mounted && frames) {
        setBlacksmithArtReady(true);
      }
    });
    void loadScribePortraitFrames().then((frames) => {
      if (mounted && frames) {
        setScribeArtReady(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const merchantPortrait = useMemo(
    () => getMerchantPortraits(shop.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shop.id, blacksmithArtReady, scribeArtReady]
  );

  // Audio-synced lip-sync using live Web Audio RMS when available, with rhythmic fallback
  useEffect(() => {
    if (!isSpeaking) {
      setMouthFrame('closed');
      return;
    }

    let rafId = 0;
    let lastSampleTime = 0;
    let fallbackIdx = 0;
    const cadence: MouthFrame[] = ['halfOpen', 'open', 'halfOpen', 'closed'];

    const tick = (now: number) => {
      const level = soundEngine.getMerchantMouthLevel();
      if (level >= 0) {
        if (now - lastSampleTime >= 45) {
          lastSampleTime = now;
          const next: MouthFrame =
            level >= 0.27 ? 'open' : level >= 0.09 ? 'halfOpen' : 'closed';
          setMouthFrame(next);
        }
      } else if (now - lastSampleTime >= 130) {
        lastSampleTime = now;
        fallbackIdx = (fallbackIdx + 1) % cadence.length;
        setMouthFrame(cadence[fallbackIdx]);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isSpeaking, speechToken]);

  // Subtle idle eye blink on the silent protagonist portrait
  useEffect(() => {
    let blinkTimeout: number | null = null;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 140);
    }, 3800);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout !== null) window.clearTimeout(blinkTimeout);
    };
  }, []);

  const activeText = merchantNote ?? shop.greeting;

  // Typewriter reveal synchronized with the spoken line duration
  useEffect(() => {
    setRevealedChars(0);
    const len = activeText.length;
    if (len === 0) return;
    const targetMs = Math.max(950, Math.min(4800, (speechDuration || 2.4) * 720));
    const stepMs = Math.max(16, Math.min(40, Math.floor(targetMs / len)));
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
  }, [activeText, speechDuration, speechToken]);

  const merchantPortraitSrc = !isSpeaking
    ? merchantPortrait.frames.closed
    : merchantPortrait.frames[mouthFrame];
  const visibleText = activeText.slice(0, revealedChars);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
      className="fixed inset-0 z-40 flex flex-col justify-between bg-[#04060a]/82 backdrop-blur-sm select-none"
    >
      {/* Upper Area: Shop Inventory Panel */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className={`flex min-h-0 flex-1 items-center justify-center ${
          compact ? 'px-2.5 pt-2 pb-1' : 'px-4 pt-3 pb-1'
        }`}
      >
        <div
          className={`relative flex w-full max-w-2xl flex-col border border-[#d8a24a]/45 bg-[#0c0f16]/96 text-[#ebe3d4] shadow-[0_24px_60px_rgba(0,0,0,0.88)] ${
            compact ? 'max-h-[46vh] p-3' : 'max-h-[50vh] p-5'
          }`}
        >
          {/* Header: Shop Title + Coin Counter + Close */}
          <div
            className={`flex shrink-0 items-start justify-between gap-3 border-b border-white/10 ${
              compact ? 'pb-2' : 'pb-3.5'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Store
                  className={`${compact ? 'h-4 w-4' : 'h-5 w-5'} shrink-0`}
                  style={{ color: shop.accentHex }}
                />
                <h2
                  id="shop-modal-title"
                  className={`font-display truncate font-semibold tracking-wide text-[#f2e8d5] ${
                    compact ? 'text-base' : 'text-xl'
                  }`}
                >
                  {shop.name}
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[#9aa4b5]">
                {shop.merchantRole} · {shop.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div
                title="Moedas na algibeira"
                className={`flex items-center gap-1.5 border border-[#d8a24a]/40 bg-[#1a150e] font-mono font-semibold text-[#f3cf7a] tabular-nums ${
                  compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
                }`}
              >
                <Coins className="h-3.5 w-3.5 text-[#e6b665]" />
                <span>{coins}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar loja"
                className={`flex cursor-pointer items-center justify-center border border-white/15 bg-[#121620] text-[#b4bece] transition-colors duration-150 hover:border-[#d8a24a]/65 hover:text-[#f4ead8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6b665] ${
                  compact ? 'h-8 w-8' : 'h-9 w-9'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Wares List */}
          <div
            className={`min-h-0 flex-1 overflow-y-auto pr-1 ${
              compact ? 'mt-2 space-y-1.5' : 'mt-3.5 space-y-2'
            }`}
          >
            {shop.wares.map((ware, idx) => {
              const owned = purchasedSet.has(ware.id);
              const canAfford = coins >= ware.price;
              const isFocused = gamepadFocused && focusedIndex === idx;

              return (
                <div
                  key={ware.id}
                  ref={(node) => {
                    wareRefs.current[idx] = node;
                  }}
                  onMouseEnter={() => {
                    setGamepadFocused(false);
                    setFocusedIndex(idx);
                  }}
                  className={`flex items-center justify-between gap-3 border transition-colors ${
                    compact ? 'px-3 py-1.5' : 'px-4 py-2.5'
                  } ${
                    isFocused
                      ? 'border-[#e6b665] bg-[#1a1610]/95 shadow-[inset_0_0_12px_rgba(230,182,101,0.16)]'
                      : owned
                        ? 'border-[#6da862]/40 bg-[#111a14]/75'
                        : 'border-white/12 bg-[#0e121a]/88 hover:border-[#d8a24a]/45'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span
                        className={`font-medium text-[#f2eadb] ${
                          compact ? 'text-xs' : 'text-sm'
                        }`}
                      >
                        {ware.name}
                      </span>
                      <span className="text-[11px] text-[#8d97a8]">
                        {ware.category} · {ware.price} moedas
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-[#9ca5b5] ${
                        compact ? 'text-[11px] leading-snug' : 'text-xs leading-relaxed'
                      }`}
                    >
                      {ware.description}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {owned ? (
                      <span
                        className={`inline-flex items-center gap-1 border border-[#6da862]/45 bg-[#17261a] font-medium whitespace-nowrap text-[#9fdb93] ${
                          compact ? 'min-h-8 px-2.5 text-xs' : 'min-h-9 px-3 text-xs'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Adquirido
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyWare(ware.id)}
                        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6b665] disabled:cursor-not-allowed disabled:opacity-45 ${
                          compact ? 'min-h-8 px-3 text-xs' : 'min-h-9 px-3.5 text-xs'
                        } ${
                          canAfford
                            ? 'border-[#d8a24a]/65 bg-[#231b11] text-[#f4d799] hover:border-[#f0c878] hover:bg-[#312516]'
                            : 'border-white/15 bg-[#12161f] text-[#7c8596]'
                        }`}
                      >
                        <Coins className="h-3.5 w-3.5" />
                        Comprar ({ware.price})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lower Area: Grounded, balanced dialogue bar matching NPC & Protagonist closely */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-5xl shrink-0 items-end justify-center pb-0 ${
          compact ? 'gap-2 px-2.5' : 'gap-2 px-3 sm:gap-4 sm:px-6'
        }`}
      >
        {/* LEFT SIDE: Speaking Merchant Bust Portrait */}
        <motion.div
          initial={{ x: -28, opacity: 0 }}
          animate={{
            x: 0,
            opacity: 1,
            y: isSpeaking && mouthFrame === 'open' ? -2 : 0,
          }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative shrink-0 select-none"
        >
          <img
            src={merchantPortraitSrc}
            alt={shop.merchantName}
            draggable={false}
            style={{ imageRendering: merchantPortrait.isPixelArt ? 'pixelated' : 'auto' }}
            className={`object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] ${
              merchantPortrait.isPixelArt
                ? compact
                  ? 'h-32 w-28'
                  : 'h-44 w-38 sm:h-60 sm:w-52'
                : compact
                  ? 'h-36 w-38'
                  : 'h-48 w-52 sm:h-64 sm:w-[272px]'
            }`}
          />
        </motion.div>

        {/* CENTER: Vertical Accent Bar + Nameplate + Speech Box */}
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
              isSpeaking
                ? 'bg-[#d8a24a] shadow-[0_0_12px_rgba(216,162,74,0.45)]'
                : 'bg-[#5c687c]'
            }`}
          />

          <div className="flex flex-1 flex-col gap-1.5">
            {/* Speaker Nameplate */}
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center border border-[#d8a24a]/45 bg-[#0a0d14]/94 px-3 py-1 text-xs font-semibold tracking-wider text-[#f0dab0] uppercase">
                <span>{shop.merchantName}</span>
              </div>
            </div>

            {/* Main Dialogue Box */}
            <div
              onClick={() => setRevealedChars(activeText.length)}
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
                  aria-label="Fechar loja"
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
                      <span>Voltar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-medium text-[#e6b665] transition-colors hover:text-[#f7d899]"
                >
                  <span>Sair da loja</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT SIDE: Silent Protagonist Portrait placed cleanly beside the box */}
        <motion.div
          initial={{ x: 28, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative hidden shrink-0 select-none sm:block"
        >
          <img
            src={blinking ? protagFrames.blink : protagFrames.idle}
            alt="Investigador"
            draggable={false}
            style={{ imageRendering: 'pixelated' }}
            className={`object-contain object-bottom brightness-90 drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] ${
              compact ? 'h-32 w-28' : 'h-48 w-40 sm:h-58 sm:w-48'
            }`}
          />
        </motion.div>
      </div>
    </div>
  );
}
