import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { soundEngine } from '../game/audio';
import { ActiveInputMode, gamepadManager, useInputPromptContext } from '../game/gamepad';
import { InputGlyph, TouchActionGlyph } from './InputGlyph';

interface CutsceneSkipHoldProps {
  active: boolean;
  isTouch?: boolean;
  onSkip: () => void;
  holdDurationSec?: number;
  keyCode?: string;
  keyLabel?: string;
}

const DEFAULT_HOLD_DURATION_SEC = 2.8;
const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function CutsceneSkipHold({
  active,
  isTouch = false,
  onSkip,
  holdDurationSec = DEFAULT_HOLD_DURATION_SEC,
  keyCode = 'KeyF',
  keyLabel = 'F',
}: CutsceneSkipHoldProps) {
  const inputCtx = useInputPromptContext();
  const [holding, setHolding] = useState(false);
  const [holdSource, setHoldSource] = useState<ActiveInputMode>(() =>
    isTouch ? 'touch' : inputCtx.mode
  );
  const [progress, setProgress] = useState(0);

  const holdingRef = useRef(false);
  const skippedRef = useRef(false);
  const startTimeRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const onSkipRef = useRef(onSkip);
  onSkipRef.current = onSkip;

  useEffect(() => {
    if (!active) {
      holdingRef.current = false;
      skippedRef.current = false;
      pointerIdRef.current = null;
      setHolding(false);
      setProgress(0);
      return;
    }

    skippedRef.current = false;

    const beginHold = (source: ActiveInputMode) => {
      if (skippedRef.current || holdingRef.current) return;
      holdingRef.current = true;
      startTimeRef.current = performance.now();
      setHoldSource(source);
      setHolding(true);
      setProgress(0);
    };

    const resetHold = () => {
      pointerIdRef.current = null;
      if (!holdingRef.current) return;
      holdingRef.current = false;
      setHolding(false);
      setProgress(0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== keyCode || skippedRef.current) return;
      e.preventDefault();
      beginHold('keyboard');
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== keyCode) return;
      resetHold();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isTouch || skippedRef.current) return;
      if (e.pointerType === 'mouse') return;
      if (pointerIdRef.current === null) {
        pointerIdRef.current = e.pointerId;
        beginHold('touch');
      }
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (pointerIdRef.current === e.pointerId) {
        resetHold();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) resetHold();
    };

    let gamepadHolding = false;
    let gpRafId = 0;
    const pollGamepadHold = () => {
      if (!skippedRef.current) {
        const held = gamepadManager.isHeld('confirm') || gamepadManager.isHeld('secondary');
        if (held && !gamepadHolding) {
          gamepadHolding = true;
          beginHold('gamepad');
        } else if (!held && gamepadHolding) {
          gamepadHolding = false;
          resetHold();
        }
      }
      gpRafId = window.requestAnimationFrame(pollGamepadHold);
    };
    gpRafId = window.requestAnimationFrame(pollGamepadHold);

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerEnd, true);
    window.addEventListener('pointercancel', onPointerEnd, true);
    window.addEventListener('blur', resetHold);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.cancelAnimationFrame(gpRafId);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerEnd, true);
      window.removeEventListener('pointercancel', onPointerEnd, true);
      window.removeEventListener('blur', resetHold);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      holdingRef.current = false;
      pointerIdRef.current = null;
    };
  }, [active, keyCode, isTouch]);

  useEffect(() => {
    if (!active || !holding) return;

    let rafId = 0;
    const durationMs = Math.max(400, holdDurationSec * 1000);

    const tick = (now: number) => {
      if (!holdingRef.current || skippedRef.current) return;
      const elapsed = Math.max(0, now - startTimeRef.current);
      const nextProgress = Math.min(1, elapsed / durationMs);
      setProgress(nextProgress);

      if (nextProgress >= 1) {
        skippedRef.current = true;
        holdingRef.current = false;
        setHolding(false);
        setProgress(0);
        soundEngine.playUiClick();
        onSkipRef.current();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, holding, holdDurationSec]);

  const angle = -Math.PI / 2 + progress * Math.PI * 2;
  const cx = 26;
  const cy = 26;
  const orbX = cx + RING_RADIUS * Math.cos(angle);
  const orbY = cy + RING_RADIUS * Math.sin(angle);
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <AnimatePresence>
      {active && holding && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          aria-live="polite"
          aria-label="Segure para pular a cutscene"
          className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col items-center gap-1 select-none sm:right-6 sm:bottom-6"
        >
          <div className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#07090d]/85 shadow-[0_6px_22px_rgba(0,0,0,0.75)] backdrop-blur-[2px]">
            <svg width="52" height="52" viewBox="0 0 52 52" className="overflow-visible">
              <defs>
                <filter id="skip-orb-glow" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="2.1" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Base circular track */}
              <circle
                cx={cx}
                cy={cy}
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255, 255, 255, 0.16)"
                strokeWidth="2.5"
              />

              {/* Circular charge arc */}
              <circle
                cx={cx}
                cy={cy}
                r={RING_RADIUS}
                fill="none"
                stroke="#d8a24a"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${cx} ${cy})`}
              />

              {/* Glowing orb traveling around icon as it charges */}
              <circle
                cx={orbX}
                cy={orbY}
                r="3.4"
                fill="#ffe7b3"
                filter="url(#skip-orb-glow)"
              />
            </svg>

            <div className="absolute flex items-center justify-center">
              {holdSource === 'gamepad' ? (
                <InputGlyph
                  action="skip"
                  mode="gamepad"
                  family={inputCtx.family}
                  size="md"
                />
              ) : holdSource === 'touch' ? (
                <TouchActionGlyph variant="skip" size={18} />
              ) : (
                <span className="font-mono text-sm font-bold tracking-tight text-[#f4e4c1]">
                  {keyLabel}
                </span>
              )}
            </div>
          </div>

          <span className="text-[10px] font-medium tracking-[0.16em] text-[#b89b6d] uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
            Pular
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
