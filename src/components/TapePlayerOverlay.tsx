import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  GAMEPAD_PRIORITY,
  GamepadEvent,
  gamepadManager,
  useInputPromptContext,
} from '../game/gamepad';
import { CassetteTapeDef, getCollectedTapeDefs } from '../game/tapeData';
import { SubtitleSize } from '../game/types';
import { InputGlyph } from './InputGlyph';

interface TapePlayerOverlayProps {
  collectedTapeIds: string[];
  listenedTapeIds: string[];
  initialTapeId?: string | null;
  autoPlayInitial?: boolean;
  isTouch?: boolean;
  subtitleSize: SubtitleSize;
  subtitleBgOpacity: number;
  speechVolume: number;
  onTapeListened?: (tapeId: string) => void;
  onClose: () => void;
}

type TransportMode = 'stopped' | 'playing' | 'rewinding' | 'forwarding';
type TapePlayerTab = 'player' | 'library';

const MIN_ARCHIVE_SLOTS = 1;

function formatCounterDigits(seconds: number): [string, string, string] {
  const count = Math.max(0, Math.min(999, Math.floor(seconds * 2.1)));
  const s = String(count).padStart(3, '0');
  return [s[0], s[1], s[2]];
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const GLITCH_TOKENS = [
  'ERRO_0x00',
  'N@O_OUÇ4',
  'F1T#_%?X',
  '█R▓O_01',
  'S3M_N0M3',
  'C4RR10N?',
  '0xDEAD??',
  '#ERR//04',
  'V0CÊ_N@O',
  'L█M▓R4?',
];

const GLITCH_CODES = ['ERR#0?', '0x00', 'F#??', '##█#', '!ER0', '???'];

function useGlitchText(enabled: boolean, fallback: string, pool: string[], intervalMs = 110): string {
  const [idx, setIdx] = useState(0);
  const [jitter, setJitter] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => {
      setIdx(Math.floor(Math.random() * pool.length));
      setJitter(Math.random());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [enabled, pool.length, intervalMs]);

  if (!enabled) return fallback;
  const raw = pool[idx % pool.length] ?? fallback;
  if (jitter > 0.72) {
    return raw.replace(/[A-Z0-9]/, '█');
  }
  return raw;
}

function GlitchTapeText({
  text,
  pool = GLITCH_TOKENS,
  className = '',
}: {
  text: string;
  pool?: string[];
  className?: string;
}) {
  const corrupted = useGlitchText(true, text, pool, 95);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setOffset(Math.random() > 0.65 ? (Math.random() - 0.5) * 2.4 : 0);
    }, 85);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span
      className={`inline-block font-mono tracking-[0.06em] ${className}`}
      style={{
        transform: offset ? `translateX(${offset.toFixed(1)}px)` : undefined,
        textShadow:
          Math.abs(offset) > 0.4
            ? '1px 0 rgba(210, 56, 62, 0.72), -1px 0 rgba(160, 178, 210, 0.58)'
            : '0 0 6px rgba(200, 200, 210, 0.35)',
      }}
    >
      {corrupted}
    </span>
  );
}

function MiniCassetteGlyph({ tape }: { tape: CassetteTapeDef | null }) {
  if (!tape) {
    return (
      <svg viewBox="0 0 38 24" className="h-6 w-9 shrink-0" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="36"
          height="22"
          rx="2.5"
          fill="#12151c"
          stroke="#2d3442"
          strokeWidth="1.2"
          strokeDasharray="2.5 2"
        />
        <circle cx="13" cy="12.5" r="3" fill="none" stroke="#363e4d" strokeWidth="1.2" />
        <circle cx="25" cy="12.5" r="3" fill="none" stroke="#363e4d" strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 38 24" className="h-6 w-9 shrink-0" aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="36"
        height="22"
        rx="2.5"
        fill={tape.shellColor}
        stroke={tape.shellDarkColor}
        strokeWidth="1.4"
      />
      <rect x="4" y="3.5" width="30" height="5" rx="0.8" fill={tape.labelColor} />
      <rect x="4.5" y="4" width="8" height="4" rx="0.5" fill={tape.accentColor} />
      <rect x="7" y="10.5" width="24" height="7" rx="1.2" fill="#171b21" />
      <circle cx="13" cy="14" r="2.3" fill="#2d333c" stroke="#9aa3af" strokeWidth="0.8" />
      <circle cx="25" cy="14" r="2.3" fill="#2d333c" stroke="#9aa3af" strokeWidth="0.8" />
      <path d="M10 22.5L12 19H26L28 22.5Z" fill={tape.shellDarkColor} />
    </svg>
  );
}

export function TapePlayerOverlay({
  collectedTapeIds,
  listenedTapeIds,
  initialTapeId = null,
  autoPlayInitial = false,
  isTouch = false,
  subtitleSize,
  speechVolume,
  onTapeListened,
  onClose,
}: TapePlayerOverlayProps) {
  const inputCtx = useInputPromptContext();
  const isGamepadMode = inputCtx.mode === 'gamepad';
  const isMobileTouchOnly = (isTouch || inputCtx.mode === 'touch') && !isGamepadMode;
  const showControlHints = !isMobileTouchOnly;
  const tapeSubtitleSizeClass =
    subtitleSize === 'small'
      ? 'text-lg sm:text-xl leading-snug'
      : subtitleSize === 'large'
        ? 'text-2xl sm:text-3xl leading-snug'
        : 'text-xl sm:text-2xl leading-snug';

  const tapes = useMemo(() => getCollectedTapeDefs(collectedTapeIds), [collectedTapeIds]);
  const listenedSet = useMemo(() => new Set(listenedTapeIds), [listenedTapeIds]);

  const slotCount = Math.max(MIN_ARCHIVE_SLOTS, tapes.length);
  const archiveSlots: Array<CassetteTapeDef | null> = useMemo(
    () => Array.from({ length: slotCount }, (_, idx) => tapes[idx] ?? null),
    [slotCount, tapes]
  );

  const [activeTab, setActiveTab] = useState<TapePlayerTab>('player');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(() => {
    if (initialTapeId) {
      const idx = tapes.findIndex((t) => t.id === initialTapeId);
      if (idx !== -1) return idx;
    }
    return 0;
  });

  const [loadedTapeId, setLoadedTapeId] = useState<string | null>(() => {
    if (initialTapeId && tapes.some((t) => t.id === initialTapeId)) {
      return initialTapeId;
    }
    return null;
  });

  const activeTape: CassetteTapeDef | null = useMemo(
    () => (loadedTapeId ? tapes.find((t) => t.id === loadedTapeId) ?? null : null),
    [tapes, loadedTapeId]
  );

  const highlightedSlotTape = archiveSlots[selectedSlotIndex] ?? null;

  const [transport, setTransport] = useState<TransportMode>('stopped');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [reelAngle, setReelAngle] = useState(14);
  const [deckVolume, setDeckVolume] = useState(0.85);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const pendingPlayRef = useRef<boolean>(false);
  const noticeTimerRef = useRef<number | null>(null);
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const slotButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const transportRef = useRef<TransportMode>('stopped');
  transportRef.current = transport;

  useEffect(() => {
    setSelectedSlotIndex((prev) => Math.max(0, Math.min(prev, slotCount - 1)));
  }, [slotCount]);

  // Keep the saved-tapes list scrollbar smoothly synchronized when navigating via gamepad or keyboard
  useEffect(() => {
    if (activeTab !== 'library') return;
    const container = listScrollRef.current;
    const item = slotButtonRefs.current[selectedSlotIndex];
    if (!container || !item) return;

    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;
    const pad = 6;

    if (itemTop < viewTop + pad) {
      container.scrollTo({ top: Math.max(0, itemTop - pad), behavior: 'smooth' });
    } else if (itemBottom > viewBottom - pad) {
      container.scrollTo({
        top: Math.max(0, itemBottom - container.clientHeight + pad),
        behavior: 'smooth',
      });
    }
  }, [activeTab, selectedSlotIndex, slotCount]);

  const flashNotice = useCallback((msg: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setStatusNotice(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
      noticeTimerRef.current = null;
    }, 2400);
  }, []);

  const stopAudioPlayback = useCallback(() => {
    soundEngine.stopTapeMotorHum();
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
      } catch {
        // Ignore cleanup errors
      }
    }
  }, []);

  // Load real audio file if the selected tape provides one
  useEffect(() => {
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
      } catch {
        // Ignore
      }
      audioElRef.current = null;
    }
    setElapsedSec(0);
    setTransport('stopped');
    soundEngine.stopTapeMotorHum();

    if (activeTape?.audioUrl && typeof Audio !== 'undefined') {
      const el = new Audio(activeTape.audioUrl);
      el.preload = 'auto';
      el.volume = Math.max(0, Math.min(1, speechVolume * deckVolume));
      audioElRef.current = el;
    }

    if (pendingPlayRef.current && activeTape) {
      pendingPlayRef.current = false;
      soundEngine.playTapeButtonClick('play');
      soundEngine.startTapeMotorHum(false);
      onTapeListened?.(activeTape.id);
      setElapsedSec(0);
      setTransport('playing');
      if (audioElRef.current) {
        audioElRef.current.currentTime = 0;
        void audioElRef.current.play().catch(() => {});
      }
    }
  }, [activeTape?.id, activeTape?.audioUrl]);

  // Keep audio volume synced with both game speech volume and deck knob
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = Math.max(0, Math.min(1, speechVolume * deckVolume));
    }
  }, [speechVolume, deckVolume]);

  // Auto-play newly discovered tape if requested
  useEffect(() => {
    if (!autoPlayInitial || !activeTape) return;
    const timer = window.setTimeout(() => {
      soundEngine.playTapeButtonClick('play');
      soundEngine.startTapeMotorHum(false);
      onTapeListened?.(activeTape.id);
      setElapsedSec(0);
      setTransport('playing');
      if (audioElRef.current) {
        audioElRef.current.currentTime = 0;
        void audioElRef.current.play().catch(() => {});
      }
    }, 340);
    return () => window.clearTimeout(timer);
  }, [autoPlayInitial, activeTape, onTapeListened]);

  // Clean up audio and motor hum on unmount
  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      stopAudioPlayback();
    };
  }, [stopAudioPlayback]);

  // Smooth RAF loop for spinning cassette reels, mechanical counter, and playback timeline
  useEffect(() => {
    if (transport === 'stopped') return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const mode = transportRef.current;
      const totalDur = activeTape?.durationSec ?? 0;

      if (mode === 'playing') {
        setReelAngle((prev) => (prev + dt * 92) % 360);
        if (activeTape) {
          const el = audioElRef.current;
          if (el && !el.paused && !Number.isNaN(el.currentTime)) {
            setElapsedSec(el.currentTime);
            if (el.ended || el.currentTime >= totalDur) {
              soundEngine.playTapeButtonClick('stop');
              stopAudioPlayback();
              setElapsedSec(totalDur);
              setTransport('stopped');
              return;
            }
          } else {
            setElapsedSec((prev) => {
              const next = prev + dt;
              if (next >= totalDur) {
                soundEngine.playTapeButtonClick('stop');
                stopAudioPlayback();
                setTransport('stopped');
                return totalDur;
              }
              return next;
            });
          }
        }
      } else if (mode === 'forwarding') {
        setReelAngle((prev) => (prev + dt * 380) % 360);
        if (activeTape) {
          setElapsedSec((prev) => {
            const next = Math.min(totalDur, prev + dt * 5.5);
            if (audioElRef.current) {
              audioElRef.current.currentTime = next;
            }
            if (next >= totalDur) {
              soundEngine.playTapeButtonClick('stop');
              stopAudioPlayback();
              setTransport('stopped');
            }
            return next;
          });
        }
      } else if (mode === 'rewinding') {
        setReelAngle((prev) => (prev - dt * 380 + 360) % 360);
        if (activeTape) {
          setElapsedSec((prev) => {
            const next = Math.max(0, prev - dt * 5.5);
            if (audioElRef.current) {
              audioElRef.current.currentTime = next;
            }
            if (next <= 0) {
              soundEngine.playTapeButtonClick('stop');
              stopAudioPlayback();
              setTransport('stopped');
            }
            return next;
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [transport, activeTape, stopAudioPlayback]);

  const startPlaybackForActiveTape = useCallback(() => {
    if (!activeTape) {
      soundEngine.playTapeButtonClick('play');
      flashNotice(
        tapes.length > 0
          ? 'Selecione uma fita em "Fitas Salvas".'
          : 'Compartimento vazio — encontre uma fita pelo mapa.'
      );
      return;
    }

    soundEngine.playTapeButtonClick('play');
    soundEngine.startTapeMotorHum(false);
    onTapeListened?.(activeTape.id);

    const restartFromStart = elapsedSec >= activeTape.durationSec - 0.15;
    const startAt = restartFromStart ? 0 : elapsedSec;
    if (restartFromStart) {
      setElapsedSec(0);
    }
    if (audioElRef.current) {
      audioElRef.current.currentTime = startAt;
      void audioElRef.current.play().catch(() => {});
    }
    setTransport('playing');
  }, [activeTape, tapes.length, elapsedSec, onTapeListened, flashNotice]);

  const handlePlay = useCallback(() => {
    if (!activeTape) {
      soundEngine.playTapeButtonClick('play');
      flashNotice(
        tapes.length > 0
          ? 'Selecione uma fita em "Fitas Salvas".'
          : 'Compartimento vazio — encontre uma fita pelo mapa.'
      );
      return;
    }

    if (transport === 'playing') {
      soundEngine.playTapeButtonClick('stop');
      stopAudioPlayback();
      setTransport('stopped');
      return;
    }

    startPlaybackForActiveTape();
  }, [activeTape, transport, stopAudioPlayback, startPlaybackForActiveTape, flashNotice]);

  const handleStop = useCallback(() => {
    soundEngine.playTapeButtonClick('stop');
    stopAudioPlayback();
    if (transport === 'stopped' && activeTape) {
      setElapsedSec(0);
      if (audioElRef.current) {
        audioElRef.current.currentTime = 0;
      }
    }
    setTransport('stopped');
  }, [transport, activeTape, stopAudioPlayback]);

  const handleRewind = useCallback(() => {
    if (!activeTape) {
      soundEngine.playTapeButtonClick('seek');
      flashNotice('Nenhuma fita inserida.');
      return;
    }
    if (transport === 'rewinding') {
      soundEngine.playTapeButtonClick('stop');
      stopAudioPlayback();
      setTransport('stopped');
      return;
    }
    soundEngine.playTapeButtonClick('seek');
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    soundEngine.startTapeMotorHum(true);
    setTransport('rewinding');
  }, [activeTape, transport, stopAudioPlayback, flashNotice]);

  const handleForward = useCallback(() => {
    if (!activeTape) {
      soundEngine.playTapeButtonClick('seek');
      flashNotice('Nenhuma fita inserida.');
      return;
    }
    if (transport === 'forwarding') {
      soundEngine.playTapeButtonClick('stop');
      stopAudioPlayback();
      setTransport('stopped');
      return;
    }
    soundEngine.playTapeButtonClick('seek');
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    soundEngine.startTapeMotorHum(true);
    setTransport('forwarding');
  }, [activeTape, transport, stopAudioPlayback, flashNotice]);

  const handleCycleVolume = useCallback(() => {
    soundEngine.playUiClick();
    setDeckVolume((prev) => {
      if (prev >= 0.95) return 0.4;
      if (prev >= 0.75) return 1.0;
      return 0.78;
    });
  }, []);

  const handleSwitchTab = useCallback((nextTab: TapePlayerTab) => {
    soundEngine.playUiClick();
    setActiveTab(nextTab);
  }, []);

  const handleSelectArchiveSlot = useCallback(
    (index: number) => {
      if (slotCount <= 1) return;
      const normalized = ((index % slotCount) + slotCount) % slotCount;
      soundEngine.playTapeButtonClick('seek');
      setSelectedSlotIndex(normalized);
      const slotTape = archiveSlots[normalized];
      if (slotTape) {
        setLoadedTapeId(slotTape.id);
      }
    },
    [slotCount, archiveSlots]
  );

  const handleInsertAndPlaySelected = useCallback(() => {
    const slotTape = archiveSlots[selectedSlotIndex];
    if (!slotTape) {
      soundEngine.playTapeButtonClick('stop');
      flashNotice('Este espaço ainda está vazio.');
      return;
    }
    setActiveTab('player');
    if (activeTape?.id === slotTape.id) {
      soundEngine.playTapeButtonClick('play');
      soundEngine.startTapeMotorHum(false);
      onTapeListened?.(slotTape.id);
      setElapsedSec(0);
      setTransport('playing');
      if (audioElRef.current) {
        audioElRef.current.currentTime = 0;
        void audioElRef.current.play().catch(() => {});
      }
      return;
    }
    pendingPlayRef.current = true;
    setLoadedTapeId(slotTape.id);
  }, [archiveSlots, selectedSlotIndex, activeTape?.id, onTapeListened, flashNotice]);

  const handleClose = useCallback(() => {
    soundEngine.playTapeButtonClick('stop');
    stopAudioPlayback();
    onClose();
  }, [stopAudioPlayback, onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        handleSwitchTab(activeTab === 'player' ? 'library' : 'player');
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        e.stopPropagation();
        handleStop();
      } else if (e.code === 'KeyV') {
        e.preventDefault();
        e.stopPropagation();
        handleCycleVolume();
      } else if (activeTab === 'library' && (e.code === 'ArrowUp' || e.code === 'KeyW')) {
        e.preventDefault();
        e.stopPropagation();
        handleSelectArchiveSlot(selectedSlotIndex - 1);
      } else if (activeTab === 'library' && (e.code === 'ArrowDown' || e.code === 'KeyS')) {
        e.preventDefault();
        e.stopPropagation();
        handleSelectArchiveSlot(selectedSlotIndex + 1);
      } else if (e.code === 'KeyQ' || e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        e.stopPropagation();
        if (activeTab === 'library') {
          handleSelectArchiveSlot(selectedSlotIndex - 1);
        } else {
          handleRewind();
        }
      } else if (e.code === 'KeyE' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        e.stopPropagation();
        if (activeTab === 'library') {
          handleSelectArchiveSlot(selectedSlotIndex + 1);
        } else {
          handleForward();
        }
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (activeTab === 'library' && highlightedSlotTape) {
          handleInsertAndPlaySelected();
        } else {
          handlePlay();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    handleClose,
    handlePlay,
    handleStop,
    handleRewind,
    handleForward,
    handleCycleVolume,
    handleSwitchTab,
    handleSelectArchiveSlot,
    handleInsertAndPlaySelected,
    activeTab,
    selectedSlotIndex,
    highlightedSlotTape,
  ]);

  useEffect(() => {
    return gamepadManager.subscribe(GAMEPAD_PRIORITY.INVENTORY, (ev: GamepadEvent) => {
      if (ev.type === 'nav' && activeTab === 'library') {
        if (ev.direction === 'left' || ev.direction === 'up') {
          handleSelectArchiveSlot(selectedSlotIndex - 1);
          return true;
        }
        if (ev.direction === 'right' || ev.direction === 'down') {
          handleSelectArchiveSlot(selectedSlotIndex + 1);
          return true;
        }
        return true;
      }
      if (ev.type !== 'button') return false;
      if (ev.action === 'cancel' || ev.action === 'pause') {
        handleClose();
        return true;
      }
      if (ev.action === 'inventory') {
        handleCycleVolume();
        return true;
      }
      if (ev.action === 'secondary') {
        handleStop();
        return true;
      }
      if (ev.action === 'lb' || ev.action === 'rb') {
        handleSwitchTab(activeTab === 'player' ? 'library' : 'player');
        return true;
      }
      if (activeTab === 'library' && ev.action === 'dpadUp') {
        handleSelectArchiveSlot(selectedSlotIndex - 1);
        return true;
      }
      if (activeTab === 'library' && ev.action === 'dpadDown') {
        handleSelectArchiveSlot(selectedSlotIndex + 1);
        return true;
      }
      if (ev.action === 'lt' || ev.action === 'dpadLeft') {
        if (activeTab === 'library') {
          handleSelectArchiveSlot(selectedSlotIndex - 1);
        } else {
          handleRewind();
        }
        return true;
      }
      if (ev.action === 'rt' || ev.action === 'dpadRight') {
        if (activeTab === 'library') {
          handleSelectArchiveSlot(selectedSlotIndex + 1);
        } else {
          handleForward();
        }
        return true;
      }
      if (ev.action === 'confirm') {
        if (activeTab === 'library' && highlightedSlotTape) {
          handleInsertAndPlaySelected();
        } else {
          handlePlay();
        }
        return true;
      }
      return true;
    });
  }, [
    handleClose,
    handlePlay,
    handleStop,
    handleRewind,
    handleForward,
    handleCycleVolume,
    handleSwitchTab,
    handleSelectArchiveSlot,
    handleInsertAndPlaySelected,
    activeTab,
    selectedSlotIndex,
    highlightedSlotTape,
  ]);

  const progressRatio = activeTape
    ? Math.max(0, Math.min(1, elapsedSec / Math.max(1, activeTape.durationSec)))
    : 0;
  const counterDigits = formatCounterDigits(elapsedSec);
  const leftTapeRadius = 21 - progressRatio * 7.5;
  const rightTapeRadius = 13.5 + progressRatio * 7.5;
  const isLedLit = transport !== 'stopped';

  const activeTranscriptLine = useMemo(() => {
    if (!activeTape || transport !== 'playing' || activeTape.transcript.length === 0) {
      return null;
    }
    for (let i = 0; i < activeTape.transcript.length; i++) {
      const line = activeTape.transcript[i];
      if (elapsedSec < line.at) {
        break;
      }
      if (line.end !== undefined) {
        if (elapsedSec <= line.end) {
          return line;
        }
      } else {
        const nextLine = activeTape.transcript[i + 1];
        if (!nextLine || elapsedSec < nextLine.at) {
          return line;
        }
      }
    }
    return null;
  }, [activeTape, transport, elapsedSec]);

  const knobRotation = -115 + deckVolume * 230;
  const slotStepDeg = 360 / slotCount;
  const wheelRotationDeg = -selectedSlotIndex * slotStepDeg;
  const activeGlitchTitle = useGlitchText(
    Boolean(activeTape?.glitchTitle),
    activeTape?.title ?? '',
    GLITCH_TOKENS,
    95
  );
  const activeGlitchCode = useGlitchText(
    Boolean(activeTape?.glitchTitle),
    activeTape?.code ?? '',
    GLITCH_CODES,
    130
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      role="dialog"
      aria-modal="true"
      aria-label="Tocador de Fita Portátil"
      className="fixed inset-0 z-40 overflow-hidden select-none"
    >
      {/* Left-heavy dark atmospheric scrim preserving the live room & protagonist on the right */}
      <div
        onClick={handleClose}
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          background:
            activeTab === 'library'
              ? 'linear-gradient(90deg, rgba(4,5,9,0.97) 0%, rgba(5,7,11,0.93) 34%, rgba(6,8,13,0.82) 66%, rgba(6,8,13,0.72) 100%)'
              : 'linear-gradient(90deg, rgba(4,5,9,0.97) 0%, rgba(5,7,11,0.93) 29%, rgba(6,8,13,0.68) 49%, rgba(6,8,13,0.22) 74%, rgba(6,8,13,0.14) 100%)',
        }}
      />

      {/* Main layout: Left foreground angled Tape Player + Right area (clean open room or Internal Tape Case) */}
      <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-between gap-6 px-5 pt-8 pb-12 sm:px-10 md:px-14 lg:px-20">
        {/* LEFT FOREGROUND: Portable Cassette Tape Player modeled on reference hardware */}
        <motion.div
          initial={{ opacity: 0, y: 42, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 34, scale: 0.95 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative flex shrink-0 flex-col items-center"
          style={{ perspective: '1150px' }}
        >
          <div
            className="relative"
            style={{
              transform: 'rotateY(13deg) rotateX(1.5deg)',
              transformStyle: 'preserve-3d',
              filter: 'drop-shadow(18px 28px 34px rgba(0,0,0,0.88))',
            }}
          >
            {/* 3D Left Side Bevel Depth Wall */}
            <div
              className="pointer-events-none absolute top-[6px] bottom-[34px] -left-[16px] w-[17px] rounded-l-[5px] border-y border-l border-[#39404f]/50"
              style={{
                background:
                  'linear-gradient(180deg, #1b1f27 0%, #12151b 55%, #0b0d12 100%)',
                transform: 'skewY(-7deg)',
                transformOrigin: 'right center',
              }}
            />

            {/* Main Weathered Dark Charcoal Chassis */}
            <div
              className="relative w-[248px] rounded-[6px] border border-[#474e5e]/55 p-3 pb-3.5 sm:w-[274px] sm:p-3.5 sm:pb-4"
              style={{
                background:
                  'linear-gradient(160deg, #2d323c 0%, #22262f 42%, #191c23 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.14), inset -2px -2px 8px rgba(0,0,0,0.65)',
              }}
            >
              {/* Subtle weathered metallic dust grain overlay */}
              <div
                className="pointer-events-none absolute inset-0 rounded-[5px] opacity-[0.14] mix-blend-overlay"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,248,230,0.5) 0.6px, transparent 0.6px)',
                  backgroundSize: '5px 5px',
                }}
              />

              {/* TOP SECTION: Weathered Slotted Metallic Speaker Grille with 4 Corner Screws */}
              <div
                className="relative mb-2.5 overflow-hidden rounded-[3px] border border-[#14171d] px-3 py-2.5"
                style={{
                  background:
                    'linear-gradient(135deg, #8b867d 0%, #6d6961 32%, #595650 68%, #77726a 100%)',
                  boxShadow:
                    'inset 0 1px 2px rgba(255,255,255,0.28), inset 0 -2px 4px rgba(0,0,0,0.55)',
                }}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  style={{
                    background:
                      'radial-gradient(circle at 18% 24%, rgba(44,34,26,0.55), transparent 46%), radial-gradient(circle at 82% 76%, rgba(50,38,28,0.6), transparent 44%), radial-gradient(circle at 52% 45%, rgba(255,250,235,0.18), transparent 55%)',
                  }}
                />
                {[
                  'top-1 left-1',
                  'top-1 right-1',
                  'bottom-1 left-1',
                  'bottom-1 right-1',
                ].map((pos, i) => (
                  <span
                    key={i}
                    className={`absolute ${pos} flex h-2.5 w-2.5 items-center justify-center rounded-full border border-[#222327] bg-[#4c4a46] shadow-[inset_0_1px_1px_rgba(0,0,0,0.75)]`}
                  >
                    <span className="h-[1px] w-1.5 rotate-45 bg-[#1b1c1f]" />
                  </span>
                ))}

                <div
                  className={`relative z-10 flex flex-col gap-[5px] px-1.5 py-0.5 transition-transform duration-75 ${
                    transport === 'playing' ? 'scale-[1.004]' : ''
                  }`}
                >
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-[5px] w-full rounded-[1px]"
                      style={{
                        background:
                          'linear-gradient(180deg, #17181c 0%, #26282e 65%, #8f8a81 100%)',
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.85)',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* MIDDLE SECTION: Clear Glass Cassette Window Bay (clickable to inspect internal tapes) */}
              <button
                type="button"
                onClick={() => handleSwitchTab(activeTab === 'player' ? 'library' : 'player')}
                title="Abrir compartimento interno de fitas"
                className="relative mb-2.5 block w-full cursor-pointer overflow-hidden rounded-[3px] border border-[#4a5261]/55 bg-[#161a1f] p-2 text-left transition hover:border-[#d8a24a]/65"
                style={{
                  boxShadow:
                    'inset 0 3px 10px rgba(0,0,0,0.88), 0 1px 0 rgba(255,255,255,0.08)',
                }}
              >
                <svg
                  viewBox="0 0 220 132"
                  className="block h-[132px] w-full sm:h-[144px]"
                  aria-label={activeTape ? `Fita ${activeTape.title}` : 'Compartimento de fita vazio'}
                >
                  <defs>
                    <linearGradient id="bayGlassGlare" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#d8e6f2" stopOpacity="0.16" />
                      <stop offset="38%" stopColor="#ffffff" stopOpacity="0.03" />
                      <stop offset="65%" stopColor="#000000" stopOpacity="0.0" />
                      <stop offset="100%" stopColor="#c5d4e2" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="bayBack" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#1b2026" />
                      <stop offset="100%" stopColor="#101318" />
                    </linearGradient>
                  </defs>

                  <rect x="0" y="0" width="220" height="132" rx="3" fill="url(#bayBack)" />

                  {activeTape ? (
                    <g>
                      <rect
                        x="8"
                        y="10"
                        width="204"
                        height="112"
                        rx="5"
                        fill={activeTape.shellColor}
                        stroke={activeTape.shellDarkColor}
                        strokeWidth="2.5"
                      />
                      {[
                        [16, 18],
                        [204, 18],
                        [16, 114],
                        [204, 114],
                      ].map(([cx, cy], idx) => (
                        <circle
                          key={idx}
                          cx={cx}
                          cy={cy}
                          r="2.6"
                          fill="#191d22"
                          stroke="#59626c"
                          strokeWidth="0.7"
                        />
                      ))}

                      <rect
                        x="22"
                        y="17"
                        width="176"
                        height="22"
                        rx="1.5"
                        fill={activeTape.labelColor}
                      />
                      <rect
                        x="26"
                        y="20"
                        width="28"
                        height="16"
                        rx="1"
                        fill={activeTape.accentColor}
                      />
                      <text
                        x="62"
                        y="27"
                        fill={activeTape.glitchTitle ? '#d8d2d2' : '#1e1c18'}
                        fontSize="7.2"
                        fontWeight="700"
                        fontFamily="monospace"
                        letterSpacing="0.8"
                      >
                        {activeTape.glitchTitle ? activeGlitchCode : activeTape.code}
                      </text>
                      <text
                        x="62"
                        y="35.5"
                        fill={activeTape.glitchTitle ? '#b8a8aa' : '#353129'}
                        fontSize="6.5"
                        fontFamily={activeTape.glitchTitle ? 'monospace' : 'serif'}
                      >
                        {(activeTape.glitchTitle ? activeGlitchTitle : activeTape.title).slice(0, 24)}
                      </text>

                      <rect
                        x="34"
                        y="46"
                        width="152"
                        height="48"
                        rx="5"
                        fill="#181c21"
                        stroke="#4d555e"
                        strokeWidth="1.2"
                      />

                      <circle
                        cx="72"
                        cy="70"
                        r={leftTapeRadius}
                        fill="#221b18"
                        stroke="#3b2f2a"
                        strokeWidth="1"
                      />
                      <circle
                        cx="148"
                        cy="70"
                        r={rightTapeRadius}
                        fill="#221b18"
                        stroke="#3b2f2a"
                        strokeWidth="1"
                      />

                      <rect
                        x="95"
                        y="59"
                        width="30"
                        height="22"
                        rx="2"
                        fill="#262c32"
                        stroke="#4c555f"
                        strokeWidth="0.9"
                      />
                      <line x1="103" y1="61" x2="103" y2="79" stroke="#7c8791" strokeWidth="0.7" opacity="0.5" />
                      <line x1="110" y1="61" x2="110" y2="79" stroke="#7c8791" strokeWidth="0.7" opacity="0.5" />
                      <line x1="117" y1="61" x2="117" y2="79" stroke="#7c8791" strokeWidth="0.7" opacity="0.5" />

                      <g transform={`translate(72 70) rotate(${reelAngle})`}>
                        <circle r="11" fill="#121519" stroke="#6c7580" strokeWidth="1.4" />
                        <circle r="5.5" fill="#2d333b" />
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <rect
                            key={deg}
                            x="-1.3"
                            y="-9.8"
                            width="2.6"
                            height="3.4"
                            fill="#9ca5af"
                            transform={`rotate(${deg})`}
                          />
                        ))}
                      </g>

                      <g transform={`translate(148 70) rotate(${reelAngle})`}>
                        <circle r="11" fill="#121519" stroke="#6c7580" strokeWidth="1.4" />
                        <circle r="5.5" fill="#2d333b" />
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <rect
                            key={deg}
                            x="-1.3"
                            y="-9.8"
                            width="2.6"
                            height="3.4"
                            fill="#9ca5af"
                            transform={`rotate(${deg})`}
                          />
                        ))}
                      </g>

                      <path
                        d="M 48 122 L 56 101 L 164 101 L 172 122 Z"
                        fill={activeTape.shellDarkColor}
                        stroke="#4e565e"
                        strokeWidth="1"
                      />
                      <rect x="83" y="106" width="54" height="9" rx="1" fill={activeTape.labelColor} opacity="0.88" />
                      <text
                        x="110"
                        y="112.6"
                        textAnchor="middle"
                        fill="#221e19"
                        fontSize="5.4"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {activeTape.characterName.toUpperCase().slice(0, 14)}
                      </text>
                      <text x="19" y="96" fill="#d5cfc0" fontSize="7" fontFamily="monospace" opacity="0.72">
                        MT
                      </text>
                      <text x="172" y="96" fill="#d5cfc0" fontSize="6" fontFamily="monospace" opacity="0.58">
                        C-60
                      </text>
                    </g>
                  ) : (
                    <g>
                      <rect
                        x="10"
                        y="12"
                        width="200"
                        height="108"
                        rx="4"
                        fill="#1d2228"
                        stroke="#333b44"
                        strokeWidth="1.4"
                      />
                      <rect x="24" y="22" width="172" height="16" rx="2" fill="#14181d" />
                      <text
                        x="110"
                        y="32.5"
                        textAnchor="middle"
                        fill="#7e8896"
                        fontSize="7"
                        fontFamily="monospace"
                        letterSpacing="2"
                      >
                        SEM FITA INSERIDA
                      </text>

                      {[72, 148].map((cx) => (
                        <g key={cx} transform={`translate(${cx} 68) rotate(${reelAngle})`}>
                          <circle r="15" fill="#12161b" stroke="#363e48" strokeWidth="1.2" />
                          <circle r="8.5" fill="#293038" stroke="#5c6672" strokeWidth="1" />
                          {[0, 60, 120, 180, 240, 300].map((deg) => (
                            <rect
                              key={deg}
                              x="-1.2"
                              y="-7.6"
                              width="2.4"
                              height="3"
                              fill="#8a94a0"
                              transform={`rotate(${deg})`}
                            />
                          ))}
                          <circle r="2.6" fill="#0d1014" />
                        </g>
                      ))}

                      <rect x="52" y="102" width="116" height="12" rx="2" fill="#12151a" stroke="#2d343d" />
                      <rect x="97" y="100" width="26" height="10" rx="1.5" fill="#5e656f" stroke="#2a2f36" />
                      <circle cx="68" cy="108" r="4" fill="#323840" stroke="#626a75" strokeWidth="1" />
                      <circle cx="152" cy="108" r="4" fill="#323840" stroke="#626a75" strokeWidth="1" />
                    </g>
                  )}

                  <rect
                    x="0"
                    y="0"
                    width="220"
                    height="132"
                    rx="3"
                    fill="url(#bayGlassGlare)"
                    pointerEvents="none"
                  />
                  <line
                    x1="14"
                    y1="14"
                    x2="72"
                    y2="8"
                    stroke="#ffffff"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                </svg>
              </button>

              {/* INDICATOR STRIP: Red LED + 3-Digit Mechanical Counter + Mode Readout */}
              <div
                className="mb-2.5 flex items-center justify-between gap-2 rounded-[2px] border border-[#12151b] px-2.5 py-2"
                style={{
                  background: 'linear-gradient(180deg, #323741 0%, #242830 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 2px rgba(0,0,0,0.5)',
                }}
              >
                <div className="flex h-6 w-11 items-center justify-center rounded-[2px] border border-[#5f646e] bg-[#20232a] shadow-[inset_0_2px_3px_rgba(0,0,0,0.85)]">
                  <span
                    className={`h-2.5 w-6 rounded-full transition-all duration-150 ${
                      isLedLit
                        ? 'bg-[#ff3b28] shadow-[0_0_12px_rgba(255,58,38,0.95),inset_0_1px_2px_rgba(255,220,200,0.85)]'
                        : 'bg-[#7d231d] shadow-[inset_0_1px_2px_rgba(0,0,0,0.75)]'
                    }`}
                  />
                </div>

                <div
                  className="flex items-center gap-[2px] rounded-[2px] border border-[#111318] bg-[#0c0e12] px-1.5 py-1 shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)]"
                  title="Contador mecânico"
                >
                  {counterDigits.map((digit, i) => (
                    <span
                      key={i}
                      className="flex h-4 w-3.5 items-center justify-center rounded-[1px] font-mono text-[11px] font-bold tabular-nums text-[#15171c]"
                      style={{
                        background:
                          'linear-gradient(180deg, #9c978d 0%, #dcd7cc 48%, #8f8a80 100%)',
                      }}
                    >
                      {digit}
                    </span>
                  ))}
                </div>

                <div className="flex h-6 flex-1 items-center justify-center rounded-[2px] border border-[#3e4450]/60 bg-[#14171d] px-1.5 font-mono text-[8px] tracking-[0.1em] text-[#8a93a3]">
                  {transport === 'playing'
                    ? 'PLAY'
                    : transport === 'rewinding'
                      ? 'REW'
                      : transport === 'forwarding'
                        ? 'FF'
                        : 'STOP'}
                </div>
              </div>

              {/* BOTTOM MECHANICAL TRANSPORT KEYS + ROTARY VOLUME KNOB */}
              <div className="flex items-center justify-between gap-2">
                <div className="grid flex-1 grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={handlePlay}
                    title={transport === 'playing' ? 'Pausar (Espaço)' : 'Reproduzir (Espaço)'}
                    aria-label={transport === 'playing' ? 'Pausar fita' : 'Reproduzir fita'}
                    className={`flex h-9 cursor-pointer items-center justify-center rounded-[2px] border transition-all ${
                      transport === 'playing'
                        ? 'translate-y-[2px] border-[#111419] bg-[#2a2f39] text-[#f0c878] shadow-[inset_0_3px_5px_rgba(0,0,0,0.85)]'
                        : 'border-[#4a5160]/60 bg-gradient-to-b from-[#454c5a] to-[#2e333d] text-[#11141a] shadow-[0_2px_0_#101318,inset_0_1px_0_rgba(255,255,255,0.18)] hover:from-[#525a6a]'
                    }`}
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
                      <path d="M4 2.5L13 8L4 13.5V2.5Z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={handleStop}
                    title="Parar / Zerar"
                    aria-label="Parar fita"
                    className="flex h-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#4a5160]/60 bg-gradient-to-b from-[#454c5a] to-[#2e333d] text-[#11141a] shadow-[0_2px_0_#101318,inset_0_1px_0_rgba(255,255,255,0.18)] transition-all hover:from-[#525a6a] active:translate-y-[2px] active:shadow-[inset_0_3px_5px_rgba(0,0,0,0.85)]"
                  >
                    <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current">
                      <rect x="3" y="3" width="10" height="10" rx="1" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={handleRewind}
                    title="Retroceder"
                    aria-label="Retroceder fita"
                    className={`flex h-9 cursor-pointer items-center justify-center rounded-[2px] border transition-all ${
                      transport === 'rewinding'
                        ? 'translate-y-[2px] border-[#111419] bg-[#2a2f39] text-[#f0c878] shadow-[inset_0_3px_5px_rgba(0,0,0,0.85)]'
                        : 'border-[#4a5160]/60 bg-gradient-to-b from-[#454c5a] to-[#2e333d] text-[#11141a] shadow-[0_2px_0_#101318,inset_0_1px_0_rgba(255,255,255,0.18)] hover:from-[#525a6a]'
                    }`}
                  >
                    <svg viewBox="0 0 18 16" className="h-3.5 w-4 fill-current">
                      <path d="M9 3L2 8L9 13V3ZM16 3L9 8L16 13V3Z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={handleForward}
                    title="Avançar"
                    aria-label="Avançar fita"
                    className={`flex h-9 cursor-pointer items-center justify-center rounded-[2px] border transition-all ${
                      transport === 'forwarding'
                        ? 'translate-y-[2px] border-[#111419] bg-[#2a2f39] text-[#f0c878] shadow-[inset_0_3px_5px_rgba(0,0,0,0.85)]'
                        : 'border-[#4a5160]/60 bg-gradient-to-b from-[#454c5a] to-[#2e333d] text-[#11141a] shadow-[0_2px_0_#101318,inset_0_1px_0_rgba(255,255,255,0.18)] hover:from-[#525a6a]'
                    }`}
                  >
                    <svg viewBox="0 0 18 16" className="h-3.5 w-4 fill-current">
                      <path d="M2 3L9 8L2 13V3ZM9 3L16 8L9 13V3Z" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCycleVolume}
                  title={`Volume do tocador: ${Math.round(deckVolume * 100)}%`}
                  aria-label="Ajustar volume do tocador"
                  className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#565f70] bg-gradient-to-br from-[#414856] via-[#21252e] to-[#11141a] shadow-[0_3px_6px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.22)] transition hover:border-[#8a94a8]"
                >
                  <span
                    className="h-6 w-6 rounded-full border border-[#3a404c] bg-[#1a1e26]"
                    style={{ transform: `rotate(${knobRotation}deg)` }}
                  >
                    <span className="mx-auto mt-0.5 block h-2 w-0.5 rounded-full bg-[#d9d2c4]" />
                  </span>
                </button>
              </div>
            </div>

            {/* WEATHERED METAL FOLDING CARRY HANDLE WITH ROYAL BLUE GRIP */}
            <div className="relative mx-auto -mt-1 flex w-[236px] items-end justify-between sm:w-[262px]">
              <div
                className="h-8 w-2.5 rounded-bl-[3px] border border-[#2d2924]"
                style={{
                  background:
                    'linear-gradient(180deg, #6b655c 0%, #4b453e 55%, #635c54 100%)',
                }}
              />
              <div
                className="h-4 flex-1 rounded-[2px] border border-[#141f57]"
                style={{
                  background:
                    'linear-gradient(180deg, #435ed6 0%, #273fa6 48%, #1a2a75 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(180,205,255,0.35), 0 4px 10px rgba(0,0,0,0.75)',
                }}
              />
              <div
                className="h-8 w-2.5 rounded-br-[3px] border border-[#2d2924]"
                style={{
                  background:
                    'linear-gradient(180deg, #635d55 0%, #45403a 55%, #5c554d 100%)',
                }}
              />
            </div>
          </div>

          <div className="mt-4 h-5 text-center">
            {statusNotice ? (
              <p className="text-xs text-[#e7cf9e]">{statusNotice}</p>
            ) : activeTape ? (
              <p className="font-mono text-[11px] text-[#b4bac6] tabular-nums">
                {activeTape.glitchTitle ? (
                  <GlitchTapeText text={activeTape.title} className="text-[#cfc9c9]" />
                ) : (
                  activeTape.title
                )}{' '}
                · {formatClock(elapsedSec)} / {formatClock(activeTape.durationSec)}
              </p>
            ) : (
              <p className="text-xs text-[#9ca4b5]">
                {tapes.length > 0
                  ? 'Selecione uma fita em "Fitas Salvas"'
                  : 'Tocador de Fita Portátil'}
              </p>
            )}
          </div>
        </motion.div>

        {/* RIGHT SIDE: Completely clean live room view in Player mode; Internal Tape Case when Fitas Salvas is open */}
        <AnimatePresence mode="wait">
          {activeTab === 'library' && (
            <motion.section
              key="internal-tape-archive"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Itens internos de fitas salvas"
              className="pointer-events-auto flex max-h-[calc(100vh-110px)] w-full max-w-[700px] flex-col border border-[#d8a24a]/30 bg-[#090c12]/92 p-5 backdrop-blur-sm shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
            >
              {/* Header */}
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#f3ead8]">
                    Arquivo Interno de Fitas
                  </h2>
                  <p className="mt-0.5 text-xs text-[#98a1b2]">
                    Todas as fitas coletadas e ouvidas durante a história ficam salvas aqui.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#a5aebf] tabular-nums">
                  <span>{tapes.length} coletadas</span>
                  <span aria-hidden="true">·</span>
                  <span>{listenedSet.size} ouvidas</span>
                </div>
              </div>

              {/* 2-Column Body: Left = Radial Rotating Tape Disc ("Disco de Fitas") | Right = Internal Slots List */}
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 md:grid-cols-[256px_minmax(0,1fr)]">
                {/* LEFT COLUMN: Interactive Rotating Tape Wheel ("Disco de Fitas") */}
                <div className="flex flex-col items-center justify-between border border-white/8 bg-[#0e121a]/88 p-4">
                  <div className="flex w-full items-center justify-between text-xs text-[#b7bfce]">
                    <span>Disco de Fitas</span>
                    <span className="font-mono tabular-nums text-[#d8a24a]">
                      {String(selectedSlotIndex + 1).padStart(2, '0')} / {String(slotCount).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Circular Rotating Cassette Carousel Dial */}
                  <div className="relative my-3 flex h-[204px] w-[204px] items-center justify-center">
                    {/* Fixed top 12-o'clock brass selector needle */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1 left-1/2 z-20 -translate-x-1/2"
                    >
                      <div className="h-0 w-0 border-x-[6px] border-t-[9px] border-x-transparent border-t-[#e5b35a]" />
                    </div>

                    {/* Outer recessed ring */}
                    <div className="absolute inset-0 rounded-full border border-[#d8a24a]/30 bg-radial from-[#1b202b] via-[#12161e] to-[#0a0c11] shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]" />

                    {/* Rotating Wheel carrying all cassette archive slots */}
                    <div
                      className="relative h-full w-full transition-transform duration-200 ease-out"
                      style={{ transform: `rotate(${wheelRotationDeg}deg)` }}
                    >
                      {/* Subtle radial divider spokes */}
                      <svg viewBox="0 0 204 204" className="pointer-events-none absolute inset-0 h-full w-full">
                        <circle
                          cx="102"
                          cy="102"
                          r="74"
                          fill="none"
                          stroke="rgba(216,162,74,0.16)"
                          strokeWidth="1"
                          strokeDasharray="3 4"
                        />
                      </svg>

                      {archiveSlots.map((slotTape, idx) => {
                        const angleDeg = idx * slotStepDeg;
                        const rad = ((angleDeg - 90) * Math.PI) / 180;
                        const radius = 74;
                        const cx = 102 + Math.cos(rad) * radius;
                        const cy = 102 + Math.sin(rad) * radius;
                        const isSelected = idx === selectedSlotIndex;
                        const nodeSizeClass =
                          slotCount > 12
                            ? 'h-6 w-6'
                            : slotCount > 8
                              ? 'h-8 w-8'
                              : 'h-9 w-9';

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectArchiveSlot(idx)}
                            title={
                              slotTape
                                ? `${slotTape.code} — ${slotTape.title} (${slotTape.characterName})`
                                : `Espaço ${String(idx + 1).padStart(2, '0')} — Fita ainda não encontrada`
                            }
                            style={{
                              left: `${cx}px`,
                              top: `${cy}px`,
                              transform: `translate(-50%, -50%) rotate(${-wheelRotationDeg}deg)`,
                            }}
                            className={`absolute flex ${nodeSizeClass} cursor-pointer items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? 'z-10 border-[#f0c878] bg-[#292014] text-[#fff2d4] shadow-[0_0_14px_rgba(216,162,74,0.35)]'
                                : slotTape
                                  ? 'border-[#5a6273] bg-[#1a202b] text-[#e8dfd0] hover:border-[#d8a24a]'
                                  : 'border-white/12 bg-[#0d1017] text-[#5e6678] hover:border-white/30 hover:text-[#98a2b5]'
                            }`}
                          >
                            {slotTape ? (
                              <span
                                className={`flex items-center justify-center rounded-[2px] border border-black/40 font-mono font-bold text-[#101216] ${
                                  slotCount > 12 ? 'h-4 w-4 text-[8px]' : 'h-5 w-5 text-[9px]'
                                }`}
                                style={{ backgroundColor: slotTape.accentColor }}
                              >
                                {idx + 1}
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Center Stationary Hub Readout */}
                    <div className="pointer-events-none absolute z-10 flex h-[86px] w-[86px] flex-col items-center justify-center rounded-full border border-[#3a4252] bg-[#0b0e14] px-2 text-center shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
                      {highlightedSlotTape ? (
                        <>
                          <span
                            className="mb-1 h-1.5 w-7 rounded-[1px]"
                            style={{ backgroundColor: highlightedSlotTape.accentColor }}
                          />
                          <span className="line-clamp-2 text-[10px] leading-tight font-medium text-[#f2e8d4]">
                            {highlightedSlotTape.glitchTitle ? (
                              <GlitchTapeText text={highlightedSlotTape.title} />
                            ) : (
                              highlightedSlotTape.title
                            )}
                          </span>
                          <span className="mt-0.5 text-[9px] text-[#96a0b2]">
                            {highlightedSlotTape.characterName}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-mono text-[10px] tabular-nums text-[#7e8798]">
                            FITA {String(selectedSlotIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="mt-0.5 text-[10px] text-[#636c7d]">Vazio</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Wheel Step Controls + Featured Action */}
                  <div className="flex w-full items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectArchiveSlot(selectedSlotIndex - 1)}
                      disabled={slotCount <= 1}
                      aria-label="Girar disco para fita anterior"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/14 bg-[#121620] text-[#d5dce8] transition hover:border-[#d8a24a] hover:text-[#f6e3ba] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleInsertAndPlaySelected}
                      disabled={!highlightedSlotTape}
                      className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#b5873c] bg-[#261c10] px-3 text-xs font-medium whitespace-nowrap text-[#f5e4be] transition hover:border-[#f0c878] hover:bg-[#332514] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-[#10141c] disabled:text-[#636c7e]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{highlightedSlotTape ? 'Ouvir Fita' : 'Espaço Vazio'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectArchiveSlot(selectedSlotIndex + 1)}
                      disabled={slotCount <= 1}
                      aria-label="Girar disco para próxima fita"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/14 bg-[#121620] text-[#d5dce8] transition hover:border-[#d8a24a] hover:text-[#f6e3ba] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* RIGHT COLUMN: Internal Cassette Slots List ("Itens Internos") */}
                <div className="flex min-h-0 flex-col">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#9ca5b7]">
                    <span>Itens internos do tocador</span>
                    <span className="font-mono text-[11px] tabular-nums">
                      {slotCount === 1 ? '1 espaço' : `${slotCount} espaços`}
                    </span>
                  </div>

                  <div
                    ref={listScrollRef}
                    className="game-scrollbar relative flex max-h-[296px] flex-1 flex-col gap-1.5 overflow-y-auto pr-1.5"
                  >
                    {archiveSlots.map((slotTape, idx) => {
                      const isSelected = idx === selectedSlotIndex;
                      const isLoaded = Boolean(slotTape && activeTape?.id === slotTape.id);
                      const wasHeard = Boolean(slotTape && listenedSet.has(slotTape.id));

                      return (
                        <button
                          key={idx}
                          ref={(el) => {
                            slotButtonRefs.current[idx] = el;
                          }}
                          type="button"
                          onClick={() => {
                            if (isSelected && slotTape) {
                              handleInsertAndPlaySelected();
                            } else {
                              handleSelectArchiveSlot(idx);
                            }
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 border px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? 'border-[#d8a24a]/70 bg-[#1e1a14] text-[#f5ecda]'
                              : slotTape
                                ? 'border-white/12 bg-[#11151e] text-[#d4dbe7] hover:border-[#7c879c]'
                                : 'border-white/7 bg-[#0c0f15] text-[#6d7688] hover:border-white/16'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="w-5 shrink-0 font-mono text-[11px] tabular-nums text-[#7e8799]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <MiniCassetteGlyph tape={slotTape} />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium">
                                {slotTape ? (
                                  slotTape.glitchTitle ? (
                                    <GlitchTapeText text={slotTape.title} />
                                  ) : (
                                    slotTape.title
                                  )
                                ) : (
                                  'Espaço disponível'
                                )}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-[#8f98aa]">
                                {slotTape
                                  ? `${slotTape.characterName} · ${formatClock(slotTape.durationSec)} · ${wasHeard ? 'Ouvida' : 'Nova'}`
                                  : 'Fita ainda não encontrada na história'}
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 font-mono text-[10px] text-[#c8a564]">
                            {isLoaded ? (
                              'Inserida'
                            ) : slotTape ? (
                              slotTape.glitchTitle ? (
                                <GlitchTapeText text={slotTape.code} pool={GLITCH_CODES} />
                              ) : (
                                slotTape.code
                              )
                            ) : (
                              '—'
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Clean helper footer explaining permanence */}
                  <div className="mt-3 border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-[#8d96a8]">
                    {highlightedSlotTape ? (
                      <>
                        Selecionada:{' '}
                        {highlightedSlotTape.glitchTitle ? (
                          <GlitchTapeText
                            text={highlightedSlotTape.title}
                            className="text-[#d4ced0]"
                          />
                        ) : (
                          highlightedSlotTape.title
                        )}{' '}
                        ({highlightedSlotTape.characterName}). Clique em &quot;Ouvir Fita&quot; para
                        reproduzir novamente.
                      </>
                    ) : (
                      'Quando você coletar e ouvir uma fita pela primeira vez, ela ficará registrada permanentemente neste disco interno para ouvir de novo quando quiser.'
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Standardized Borderless Cassette-Tape Subtitles (no box, no border, distinct italic serif edge style) */}
      <AnimatePresence mode="wait">
        {activeTranscriptLine && activeTab === 'player' && (
          <motion.div
            key={`${activeTape?.id ?? 'tape'}-${activeTranscriptLine.at}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-6 sm:px-10 ${
              showControlHints
                ? 'bottom-[max(8.5rem,20vh)]'
                : 'bottom-[max(4.5rem,14vh)]'
            }`}
          >
            <p
              className={`max-w-3xl text-center font-narrator italic font-medium tracking-[0.025em] text-[#f7f2e8] ${tapeSubtitleSizeClass}`}
              style={{
                WebkitTextStroke: '0.45px rgba(8, 4, 6, 0.88)',
                paintOrder: 'stroke fill',
                textShadow:
                  '0 0 2px rgba(0, 0, 0, 0.98), -1px -1px 0 rgba(0, 0, 0, 0.88), 1px -1px 0 rgba(0, 0, 0, 0.88), -1px 1px 0 rgba(0, 0, 0, 0.88), 1px 1px 0 rgba(0, 0, 0, 0.88), 0 4px 18px rgba(0, 0, 0, 0.92), 0 0 28px rgba(24, 6, 10, 0.72)',
              }}
            >
              {activeTranscriptLine.speaker && (
                <span
                  className={`mr-2 not-italic font-display text-[0.68em] tracking-[0.16em] uppercase ${
                    activeTranscriptLine.speaker === 'Carrion'
                      ? 'text-[#f0c068]'
                      : 'text-[#e59d9e]'
                  }`}
                  style={{
                    WebkitTextStroke: '0.3px rgba(8, 4, 6, 0.92)',
                  }}
                >
                  {activeTranscriptLine.speaker}
                </span>
              )}
              <span>{activeTranscriptLine.text}</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Platform-Adaptive Bottom Controls Legend Bar (PC Keyboard + Xbox / PlayStation / Nintendo — HIDDEN on Mobile/Touch) */}
      {showControlHints && (
        <div
          aria-label="Controles do tocador de fita"
          className="pointer-events-none fixed inset-x-0 bottom-3.5 z-20 flex justify-center px-4"
        >
          <div className="flex flex-wrap items-end justify-center gap-x-5 gap-y-2 sm:gap-x-7">
            {/* Play / Pause / Listen */}
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[11px] font-medium tracking-[0.02em] text-[#ede8dc]"
                style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
              >
                {activeTab === 'library'
                  ? 'Ouvir Fita'
                  : transport === 'playing'
                    ? 'Pausar'
                    : 'Tocar'}
              </span>
              {isGamepadMode ? (
                <InputGlyph action="confirm" mode="gamepad" family={inputCtx.family} size="sm" />
              ) : (
                <span className="inline-flex h-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-2 font-mono text-[10px] font-semibold tracking-wide text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                  ESPAÇO
                </span>
              )}
            </div>

            {/* Stop / Reset counter */}
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[11px] font-medium tracking-[0.02em] text-[#ede8dc]"
                style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
              >
                Parar / Zerar
              </span>
              {isGamepadMode ? (
                <InputGlyph action="secondary" mode="gamepad" family={inputCtx.family} size="sm" />
              ) : (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-1.5 font-mono text-[10px] font-semibold text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                  R
                </span>
              )}
            </div>

            {/* Rewind / Forward OR Prev / Next tape slot */}
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[11px] font-medium tracking-[0.02em] text-[#ede8dc]"
                style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
              >
                {activeTab === 'library' ? 'Ant. / Próx.' : 'Voltar / Avançar'}
              </span>
              <div className="flex items-center gap-1">
                {isGamepadMode ? (
                  <>
                    <InputGlyph action="lt" mode="gamepad" family={inputCtx.family} size="sm" />
                    <InputGlyph action="rt" mode="gamepad" family={inputCtx.family} size="sm" />
                  </>
                ) : (
                  <>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-1.5 font-mono text-[10px] font-semibold text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                      Q
                    </span>
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-1.5 font-mono text-[10px] font-semibold text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                      E
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Switch Tab: Deck / Saved Tapes */}
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[11px] font-medium tracking-[0.02em] text-[#ede8dc]"
                style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
              >
                {activeTab === 'library' ? 'Tocador' : 'Fitas Salvas'}
              </span>
              <div className="flex items-center gap-1">
                {isGamepadMode ? (
                  <>
                    <InputGlyph action="lb" mode="gamepad" family={inputCtx.family} size="sm" />
                    <InputGlyph action="rb" mode="gamepad" family={inputCtx.family} size="sm" />
                  </>
                ) : (
                  <span className="inline-flex h-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-2 font-mono text-[10px] font-semibold text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                    TAB
                  </span>
                )}
              </div>
            </div>

            {/* Volume */}
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[11px] font-medium tracking-[0.02em] text-[#ede8dc]"
                style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
              >
                Volume
              </span>
              {isGamepadMode ? (
                <InputGlyph action="inventory" mode="gamepad" family={inputCtx.family} size="sm" />
              ) : (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-1.5 font-mono text-[10px] font-semibold text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                  V
                </span>
              )}
            </div>

            {/* Close / Exit */}
            <div className="flex flex-col items-center gap-1">
              <span
                className="text-[11px] font-medium tracking-[0.02em] text-[#ede8dc]"
                style={{ textShadow: '0 1px 6px rgba(0,0,0,0.95)' }}
              >
                Sair
              </span>
              {isGamepadMode ? (
                <InputGlyph action="cancel" mode="gamepad" family={inputCtx.family} size="sm" />
              ) : (
                <span className="inline-flex h-5 items-center justify-center rounded-[4px] border border-white/65 bg-black/35 px-1.5 font-mono text-[10px] font-semibold text-[#f4efe4] shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                  ESC
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
