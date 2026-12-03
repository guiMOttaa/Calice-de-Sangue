import { ActiveInputMode, ControllerFamily } from '../game/gamepad';

export type PromptGlyphAction =
  | 'confirm'
  | 'cancel'
  | 'secondary'
  | 'inventory'
  | 'pause'
  | 'rb'
  | 'lb'
  | 'lt'
  | 'rt'
  | 'skip';

interface InputGlyphProps {
  action: PromptGlyphAction;
  mode: ActiveInputMode;
  family: ControllerFamily;
  keyLabel?: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_MAP = {
  xs: { box: 'h-4.5 min-w-4.5 text-[9.5px]', svg: 11, keyPad: 'px-1 h-4.5 text-[9.5px]' },
  sm: { box: 'h-5 min-w-5 text-[10.5px]', svg: 12, keyPad: 'px-1.5 h-5 text-[10.5px]' },
  md: { box: 'h-6 min-w-6 text-xs', svg: 14, keyPad: 'px-2 h-6 text-xs' },
} as const;

/**
 * Dedicated touch-tap / hold icon for mobile & tablet players.
 */
export function TouchActionGlyph({
  variant = 'primary',
  size = 13,
}: {
  variant?: 'primary' | 'secondary' | 'skip';
  size?: number;
}) {
  if (variant === 'secondary') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 3.2V9.4"
          stroke="#9cd0ff"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M6.4 5.7A5.6 5.6 0 1 0 13.6 5.7"
          stroke="#9cd0ff"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Fingertip tapping with subtle ripple ring
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5.5 7.5A4.6 4.6 0 0 1 14.5 7.5"
        stroke="#f3cf7a"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <circle cx="10" cy="7.6" r="1.5" fill="#ffe6a3" />
      <path
        d="M10 8.5V15.4M10 15.4L7.7 13.5M10 15.4L12.3 13.5"
        stroke="#f5e3be"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Renders an authentic button/key/touch symbol matching the active platform:
 * - Xbox (colored A/B/X/Y circles, bumpers/triggers)
 * - PlayStation (geometric Cross/Circle/Square/Triangle, R1/L1/L2/R2)
 * - Nintendo (Switch Pro / Joy-Con A/B/X/Y/+ and R/L/ZL/ZR)
 * - Touch/Mobile (dedicated tap/power glyph)
 * - Keyboard/Notebook (crisp keycap badge)
 */
export function InputGlyph({
  action,
  mode,
  family,
  keyLabel,
  size = 'sm',
  className = '',
}: InputGlyphProps) {
  const dims = SIZE_MAP[size];
  const resolvedAction = action === 'skip' ? 'confirm' : action;

  if (mode === 'touch') {
    const variant =
      resolvedAction === 'secondary'
        ? 'secondary'
        : action === 'skip'
          ? 'skip'
          : 'primary';
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full border ${
          variant === 'secondary'
            ? 'border-[#6cb2ff]/80 bg-[#0d1c30]/95'
            : 'border-[#e6b665]/80 bg-[#1c160c]/95'
        } ${dims.box} ${className}`}
      >
        <TouchActionGlyph variant={variant} size={dims.svg} />
      </span>
    );
  }

  if (mode === 'keyboard') {
    const label =
      keyLabel ??
      (action === 'skip'
        ? 'F'
        : resolvedAction === 'cancel' || resolvedAction === 'pause'
          ? 'Esc'
          : resolvedAction === 'inventory'
            ? 'I'
            : resolvedAction === 'secondary'
              ? 'T'
              : 'E');
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-white/25 border-b-2 border-b-white/35 bg-[#11151f] font-mono font-bold leading-none text-[#f1e1be] shadow-[0_1px_2px_rgba(0,0,0,0.65)] ${dims.keyPad} ${className}`}
      >
        {label}
      </span>
    );
  }

  // Gamepad mode: PlayStation geometric face icons
  if (family === 'playstation') {
    if (resolvedAction === 'confirm') {
      return (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#6ca8ff]/85 bg-[#0c121e] shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)] ${dims.box} ${className}`}
        >
          <svg width={dims.svg - 2} height={dims.svg - 2} viewBox="0 0 12 12" fill="none">
            <path
              d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
              stroke="#7cb6ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );
    }
    if (resolvedAction === 'cancel') {
      return (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#f26b6b]/85 bg-[#1b0e12] shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)] ${dims.box} ${className}`}
        >
          <svg width={dims.svg - 2} height={dims.svg - 2} viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="3.6" stroke="#ff7a7a" strokeWidth="1.8" />
          </svg>
        </span>
      );
    }
    if (resolvedAction === 'secondary') {
      return (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#e37bd2]/85 bg-[#1a0f1c] shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)] ${dims.box} ${className}`}
        >
          <svg width={dims.svg - 2} height={dims.svg - 2} viewBox="0 0 12 12" fill="none">
            <rect
              x="2.6"
              y="2.6"
              width="6.8"
              height="6.8"
              rx="0.7"
              stroke="#ee8ce0"
              strokeWidth="1.75"
            />
          </svg>
        </span>
      );
    }
    if (resolvedAction === 'inventory') {
      return (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#4dd9b0]/85 bg-[#0c1a18] shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)] ${dims.box} ${className}`}
        >
          <svg width={dims.svg - 1} height={dims.svg - 1} viewBox="0 0 12 12" fill="none">
            <path
              d="M6 2.2L9.8 9.2H2.2L6 2.2Z"
              stroke="#5ee8be"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    }
    const psLabel =
      resolvedAction === 'pause'
        ? 'OPT'
        : resolvedAction === 'rb'
          ? 'R1'
          : resolvedAction === 'lb'
            ? 'L1'
            : resolvedAction === 'rt'
              ? 'R2'
              : 'L2';
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#111520] px-1.5 font-mono font-bold leading-none text-[#e0e6f0] ${dims.box} ${className}`}
      >
        {psLabel}
      </span>
    );
  }

  // Nintendo Switch Pro / Joy-Con styling
  if (family === 'nintendo') {
    const nMap: Record<
      Exclude<PromptGlyphAction, 'skip'>,
      { label: string; border: string; text: string; pill?: boolean }
    > = {
      confirm: { label: 'A', border: 'border-[#e6b665]/90 bg-[#1d1710]', text: 'text-[#ffe5b2]' },
      cancel: { label: 'B', border: 'border-[#d46a6a]/85 bg-[#1b1012]', text: 'text-[#ffb4b4]' },
      secondary: { label: 'X', border: 'border-[#63b2f0]/85 bg-[#0e1824]', text: 'text-[#a8daff]' },
      inventory: { label: 'Y', border: 'border-[#62c987]/85 bg-[#0e1c14]', text: 'text-[#a7f0be]' },
      pause: { label: '+', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]' },
      rb: { label: 'R', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
      lb: { label: 'L', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
      rt: { label: 'ZR', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
      lt: { label: 'ZL', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
    };
    const cfg = nMap[resolvedAction];
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full border font-mono font-bold leading-none shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)] ${
          cfg.pill ? 'px-1.5' : ''
        } ${cfg.border} ${cfg.text} ${dims.box} ${className}`}
      >
        {cfg.label}
      </span>
    );
  }

  // Xbox / Standard styling
  const xMap: Record<
    Exclude<PromptGlyphAction, 'skip'>,
    { label: string; border: string; text: string; pill?: boolean }
  > = {
    confirm: { label: 'A', border: 'border-[#52cf4c]/90 bg-[#0d1c10]', text: 'text-[#84f27e]' },
    cancel: { label: 'B', border: 'border-[#e6574f]/90 bg-[#1f0f10]', text: 'text-[#ff928c]' },
    secondary: { label: 'X', border: 'border-[#4ea0f5]/90 bg-[#0e1726]', text: 'text-[#8ec8ff]' },
    inventory: { label: 'Y', border: 'border-[#ebc044]/90 bg-[#1f1a0c]', text: 'text-[#ffe082]' },
    pause: { label: '≡', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]' },
    rb: { label: 'RB', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
    lb: { label: 'LB', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
    rt: { label: 'RT', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
    lt: { label: 'LT', border: 'border-white/30 bg-[#141822]', text: 'text-[#edf1f7]', pill: true },
  };
  const cfg = xMap[resolvedAction];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-mono font-bold leading-none shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)] ${
        cfg.pill ? 'px-1.5' : ''
      } ${cfg.border} ${cfg.text} ${dims.box} ${className}`}
    >
      {cfg.label}
    </span>
  );
}
