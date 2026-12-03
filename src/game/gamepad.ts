import { useEffect, useRef, useSyncExternalStore } from 'react';

export type ControllerFamily = 'xbox' | 'playstation' | 'nintendo' | 'standard';

export type ActiveInputMode = 'keyboard' | 'gamepad' | 'touch';

export interface InputPromptContext {
  mode: ActiveInputMode;
  family: ControllerFamily;
}

export type GamepadButtonAction =
  | 'confirm'
  | 'cancel'
  | 'secondary'
  | 'inventory'
  | 'pause'
  | 'lb'
  | 'rb'
  | 'lt'
  | 'rt'
  | 'l3'
  | 'r3'
  | 'dpadUp'
  | 'dpadDown'
  | 'dpadLeft'
  | 'dpadRight';

export type GamepadNavDirection = 'up' | 'down' | 'left' | 'right';

export interface GamepadEvent {
  type: 'button' | 'nav' | 'rightStickNav';
  action?: GamepadButtonAction;
  direction?: GamepadNavDirection;
  family: ControllerFamily;
}

export interface StickVector {
  x: number;
  y: number;
}

export interface GamepadSnapshot {
  connected: boolean;
  family: ControllerFamily;
  leftStick: StickVector;
  rightStick: StickVector;
  ltValue: number;
  rtValue: number;
  held: Record<GamepadButtonAction, boolean>;
}

/**
 * Priority layers (highest runs first; returning `true` consumes the event).
 */
export const GAMEPAD_PRIORITY = {
  GAMEPLAY: 10,
  CHAPTER_SELECT: 45,
  TITLE: 50,
  LEVEL_COMPLETE: 60,
  PAUSE: 65,
  SHOP: 70,
  DIALOGUE: 75,
  INVENTORY: 80,
  SETTINGS: 95,
  ITEM_INSPECT: 100,
} as const;

type GamepadEventHandler = (event: GamepadEvent) => boolean | void;

interface RegisteredLayer {
  id: number;
  priority: number;
  handler: GamepadEventHandler;
}

const LEFT_STICK_DEADZONE = 0.18;
const RIGHT_STICK_DEADZONE = 0.22;
const NAV_AXIS_THRESHOLD = 0.52;
const TRIGGER_THRESHOLD = 0.45;
const NAV_INITIAL_REPEAT_DELAY = 0.34;
const NAV_REPEAT_INTERVAL = 0.14;

const ALL_ACTIONS: GamepadButtonAction[] = [
  'confirm',
  'cancel',
  'secondary',
  'inventory',
  'pause',
  'lb',
  'rb',
  'lt',
  'rt',
  'l3',
  'r3',
  'dpadUp',
  'dpadDown',
  'dpadLeft',
  'dpadRight',
];

function createEmptyHeld(): Record<GamepadButtonAction, boolean> {
  return {
    confirm: false,
    cancel: false,
    secondary: false,
    inventory: false,
    pause: false,
    lb: false,
    rb: false,
    lt: false,
    rt: false,
    l3: false,
    r3: false,
    dpadUp: false,
    dpadDown: false,
    dpadLeft: false,
    dpadRight: false,
  };
}

/**
 * Automatically detects the controller family from the Web Gamepad API id string
 * (covers Bluetooth and USB vendor/product IDs across Xbox, PlayStation, and Nintendo).
 */
export function detectControllerFamily(id: string): ControllerFamily {
  const lower = id.toLowerCase();

  // Nintendo Switch Pro Controller, Joy-Con (L/R/Pair), NSO controllers (USB/BT Vendor 057e)
  if (
    lower.includes('057e') ||
    lower.includes('nintendo') ||
    lower.includes('joy-con') ||
    lower.includes('joycon') ||
    lower.includes('pro controller') ||
    lower.includes('switch')
  ) {
    return 'nintendo';
  }

  // Sony DualSense (PS5), DualShock 4 (PS4), DualShock 3 (USB/BT Vendor 054c)
  if (
    lower.includes('054c') ||
    lower.includes('sony') ||
    lower.includes('playstation') ||
    lower.includes('dualshock') ||
    lower.includes('dualsense') ||
    lower.includes('wireless controller')
  ) {
    return 'playstation';
  }

  // Microsoft Xbox 360 / One / Series X|S / Adaptive / XInput (USB/BT Vendor 045e)
  if (
    lower.includes('045e') ||
    lower.includes('xbox') ||
    lower.includes('xinput') ||
    lower.includes('microsoft')
  ) {
    return 'xbox';
  }

  return 'standard';
}

function applyRadialDeadzone(rawX: number, rawY: number, deadzone: number): StickVector {
  if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) {
    return { x: 0, y: 0 };
  }
  const mag = Math.hypot(rawX, rawY);
  if (mag <= deadzone) {
    return { x: 0, y: 0 };
  }
  const clampedMag = Math.min(1, mag);
  const scaled = (clampedMag - deadzone) / (1 - deadzone);
  const nx = rawX / mag;
  const ny = rawY / mag;
  return {
    x: nx * scaled,
    y: ny * scaled,
  };
}

function isBtnPressed(gp: Gamepad, index: number, threshold = 0.5): boolean {
  const btn = gp.buttons[index];
  if (!btn) return false;
  return btn.pressed || btn.value >= threshold;
}

function getBtnValue(gp: Gamepad, index: number): number {
  const btn = gp.buttons[index];
  if (!btn) return 0;
  return btn.pressed ? Math.max(btn.value, 1) : Math.max(0, Math.min(1, btn.value));
}

/**
 * Fallback D-Pad hat decoder for Bluetooth/USB controllers that report a raw
 * HID hat-switch on axis 9 instead of standard buttons[12..15].
 */
function readHatDpad(gp: Gamepad): { up: boolean; down: boolean; left: boolean; right: boolean } {
  const hat = gp.axes[9];
  if (hat === undefined || !Number.isFinite(hat) || hat > 1.1) {
    return { up: false, down: false, left: false, right: false };
  }
  // Standard Linux/Chrome HID hat encoding: -1=N, -0.714=NE, -0.429=E, -0.143=SE,
  // 0.143=S, 0.429=SW, 0.714=W, 1.0=NW
  const up = hat <= -0.65 || hat >= 0.92;
  const right = hat >= -0.8 && hat <= -0.05;
  const down = hat >= -0.22 && hat <= 0.52;
  const left = hat >= 0.35 && hat <= 1.05;
  return { up, down, left, right };
}

function readControllerState(gp: Gamepad): {
  family: ControllerFamily;
  leftStick: StickVector;
  rightStick: StickVector;
  ltValue: number;
  rtValue: number;
  held: Record<GamepadButtonAction, boolean>;
} {
  const family = detectControllerFamily(gp.id);
  const isStandard = gp.mapping === 'standard';

  const leftStick = applyRadialDeadzone(gp.axes[0] ?? 0, gp.axes[1] ?? 0, LEFT_STICK_DEADZONE);
  const rightAxisX = isStandard ? (gp.axes[2] ?? 0) : (gp.axes[2] ?? gp.axes[3] ?? 0);
  const rightAxisY = isStandard ? (gp.axes[3] ?? 0) : (gp.axes[5] ?? gp.axes[4] ?? 0);
  const rightStick = applyRadialDeadzone(rightAxisX, rightAxisY, RIGHT_STICK_DEADZONE);

  const held = createEmptyHeld();

  if (family === 'nintendo') {
    // Nintendo Switch Pro / Joy-Con standard Gamepad API layout:
    // buttons[0]=B (bottom), buttons[1]=A (right), buttons[2]=Y (left), buttons[3]=X (top)
    // Map printed A -> confirm, B -> cancel, X -> secondary, Y / Minus -> inventory, Plus -> pause
    held.confirm = isBtnPressed(gp, 1);
    held.cancel = isBtnPressed(gp, 0);
    held.secondary = isBtnPressed(gp, 3);
    held.inventory = isBtnPressed(gp, 2) || isBtnPressed(gp, 8);
    held.pause = isBtnPressed(gp, 9);
  } else if (family === 'playstation') {
    // PlayStation DualShock 4 / DualSense standard layout:
    // buttons[0]=Cross, buttons[1]=Circle, buttons[2]=Square, buttons[3]=Triangle
    // buttons[8]=Share/Create, buttons[9]=Options, buttons[17]=Touchpad click
    if (isStandard) {
      held.confirm = isBtnPressed(gp, 0);
      held.cancel = isBtnPressed(gp, 1);
      held.secondary = isBtnPressed(gp, 2);
      held.inventory = isBtnPressed(gp, 3) || isBtnPressed(gp, 8) || isBtnPressed(gp, 17);
      held.pause = isBtnPressed(gp, 9);
    } else {
      // Raw Bluetooth HID fallback for DualShock 4 (0=Square, 1=Cross, 2=Circle, 3=Triangle)
      held.secondary = isBtnPressed(gp, 0);
      held.confirm = isBtnPressed(gp, 1);
      held.cancel = isBtnPressed(gp, 2);
      held.inventory = isBtnPressed(gp, 3) || isBtnPressed(gp, 8) || isBtnPressed(gp, 13);
      held.pause = isBtnPressed(gp, 9);
    }
  } else {
    // Xbox / XInput / Standard layout:
    // buttons[0]=A, buttons[1]=B, buttons[2]=X, buttons[3]=Y
    // buttons[8]=View/Back, buttons[9]=Menu/Start
    held.confirm = isBtnPressed(gp, 0);
    held.cancel = isBtnPressed(gp, 1);
    held.secondary = isBtnPressed(gp, 2);
    held.inventory = isBtnPressed(gp, 3) || isBtnPressed(gp, 8);
    held.pause = isBtnPressed(gp, 9);
  }

  held.lb = isBtnPressed(gp, 4);
  held.rb = isBtnPressed(gp, 5);

  const ltValue = getBtnValue(gp, 6);
  const rtValue = getBtnValue(gp, 7);
  held.lt = ltValue >= TRIGGER_THRESHOLD;
  held.rt = rtValue >= TRIGGER_THRESHOLD;

  held.l3 = isBtnPressed(gp, 10);
  held.r3 = isBtnPressed(gp, 11);

  if (gp.buttons.length >= 16) {
    held.dpadUp = isBtnPressed(gp, 12);
    held.dpadDown = isBtnPressed(gp, 13);
    held.dpadLeft = isBtnPressed(gp, 14);
    held.dpadRight = isBtnPressed(gp, 15);
  } else {
    const hat = readHatDpad(gp);
    held.dpadUp = hat.up;
    held.dpadDown = hat.down;
    held.dpadLeft = hat.left;
    held.dpadRight = hat.right;
  }

  return {
    family,
    leftStick,
    rightStick,
    ltValue,
    rtValue,
    held,
  };
}

class GamepadManager {
  private rafId: number | null = null;
  private lastTickTime = 0;
  private nextLayerId = 1;
  private layers: RegisteredLayer[] = [];
  private activeListeners = new Set<() => void>();
  private inputContextListeners = new Set<() => void>();

  private inputContext: InputPromptContext = {
    mode:
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches &&
      !window.matchMedia?.('(pointer: fine)').matches
        ? 'touch'
        : 'keyboard',
    family: 'standard',
  };
  private lastMouseX: number | null = null;
  private lastMouseY: number | null = null;

  private snapshot: GamepadSnapshot = {
    connected: false,
    family: 'standard',
    leftStick: { x: 0, y: 0 },
    rightStick: { x: 0, y: 0 },
    ltValue: 0,
    rtValue: 0,
    held: createEmptyHeld(),
  };

  private prevHeld: Record<GamepadButtonAction, boolean> = createEmptyHeld();
  private navHeldDir: GamepadNavDirection | null = null;
  private navRepeatTimer = 0;
  private rightNavHeldDir: GamepadNavDirection | null = null;
  private rightNavRepeatTimer = 0;
  private lastActivityAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('gamepadconnected', this.handleGamepadConnected);
      window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
      window.addEventListener('keydown', this.handleKeyboardInput, { passive: true });
      window.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
      window.addEventListener('mousemove', this.handleMouseMove, { passive: true });
      this.startPolling();
    }
  }

  private setInputContext(mode: ActiveInputMode, family: ControllerFamily): void {
    if (this.inputContext.mode === mode && this.inputContext.family === family) {
      return;
    }
    this.inputContext = { mode, family };
    for (const cb of this.inputContextListeners) {
      cb();
    }
  }

  private getFallbackMode(): ActiveInputMode {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches &&
      !window.matchMedia?.('(pointer: fine)').matches
    ) {
      return 'touch';
    }
    return 'keyboard';
  }

  private handleGamepadConnected = (ev: GamepadEvent & { gamepad?: Gamepad } | Event): void => {
    this.startPolling();
    const gp = (ev as unknown as { gamepad?: Gamepad }).gamepad ?? this.getActiveGamepad();
    if (gp && gp.connected) {
      const family = detectControllerFamily(gp.id);
      this.lastActivityAt = performance.now();
      this.setInputContext('gamepad', family);
    }
  };

  private handleGamepadDisconnected = (): void => {
    const remaining = this.getActiveGamepad();
    if (remaining) {
      this.setInputContext(this.inputContext.mode, detectControllerFamily(remaining.id));
    } else if (this.inputContext.mode === 'gamepad') {
      this.setInputContext(this.getFallbackMode(), 'standard');
    }
  };

  private handleKeyboardInput = (): void => {
    this.setInputContext('keyboard', this.inputContext.family);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') {
      this.setInputContext('touch', this.inputContext.family);
    } else if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.setInputContext('keyboard', this.inputContext.family);
    }
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (this.lastMouseX === null || this.lastMouseY === null) {
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      return;
    }
    const dist = Math.hypot(e.clientX - this.lastMouseX, e.clientY - this.lastMouseY);
    // Ignore tiny optical jitter when in gamepad mode; require deliberate mouse movement to wake cursor
    const threshold = this.inputContext.mode === 'gamepad' ? 12 : 4;
    if (dist < threshold) return;
    if (this.inputContext.mode === 'gamepad' && performance.now() - this.lastActivityAt < 280) {
      return;
    }
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    this.setInputContext('keyboard', this.inputContext.family);
  };

  private startPolling(): void {
    if (this.rafId !== null || typeof window === 'undefined') return;
    this.lastTickTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - this.lastTickTime) / 1000));
      this.lastTickTime = now;
      this.poll(dt, now);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private getActiveGamepad(): Gamepad | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    const pads = navigator.getGamepads();
    if (!pads) return null;

    let fallback: Gamepad | null = null;
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) continue;
      if (!fallback) fallback = gp;
      // Prefer whichever connected controller has active input right now
      const hasButton = gp.buttons.some((b) => b && (b.pressed || b.value > 0.35));
      const hasAxis = gp.axes.some((a) => Math.abs(a) > 0.25);
      if (hasButton || hasAxis) {
        return gp;
      }
    }
    return fallback;
  }

  private poll(dt: number, now: number): void {
    const gp = this.getActiveGamepad();
    if (!gp) {
      if (this.snapshot.connected) {
        this.snapshot = {
          connected: false,
          family: 'standard',
          leftStick: { x: 0, y: 0 },
          rightStick: { x: 0, y: 0 },
          ltValue: 0,
          rtValue: 0,
          held: createEmptyHeld(),
        };
        this.prevHeld = createEmptyHeld();
        this.navHeldDir = null;
        this.rightNavHeldDir = null;
      }
      return;
    }

    const state = readControllerState(gp);
    this.snapshot = {
      connected: true,
      family: state.family,
      leftStick: state.leftStick,
      rightStick: state.rightStick,
      ltValue: state.ltValue,
      rtValue: state.rtValue,
      held: state.held,
    };

    let hadActivity =
      Math.hypot(state.leftStick.x, state.leftStick.y) > 0.05 ||
      Math.hypot(state.rightStick.x, state.rightStick.y) > 0.05;

    // 1. Dispatch rising-edge discrete button presses
    for (const action of ALL_ACTIONS) {
      const isNow = state.held[action];
      const wasBefore = this.prevHeld[action];
      if (isNow) hadActivity = true;
      if (isNow && !wasBefore) {
        this.dispatch({ type: 'button', action, family: state.family });
      }
      this.prevHeld[action] = isNow;
    }

    // 2. Unified UI/Inventory directional navigation (D-Pad + Left Stick + Right Stick)
    const navDir = this.computeNavDirection(state.held, state.leftStick, state.rightStick);
    if (navDir !== this.navHeldDir) {
      this.navHeldDir = navDir;
      this.navRepeatTimer = NAV_INITIAL_REPEAT_DELAY;
      if (navDir) {
        this.dispatch({ type: 'nav', direction: navDir, family: state.family });
      }
    } else if (navDir) {
      this.navRepeatTimer -= dt;
      if (this.navRepeatTimer <= 0) {
        this.navRepeatTimer = NAV_REPEAT_INTERVAL;
        this.dispatch({ type: 'nav', direction: navDir, family: state.family });
      }
    }

    // 3. Dedicated Right Stick impulse navigation (used in gameplay for hand-slot/inventory interaction)
    const rightDir = this.computeStickDirection(state.rightStick);
    if (rightDir !== this.rightNavHeldDir) {
      this.rightNavHeldDir = rightDir;
      this.rightNavRepeatTimer = NAV_INITIAL_REPEAT_DELAY;
      if (rightDir) {
        this.dispatch({ type: 'rightStickNav', direction: rightDir, family: state.family });
      }
    } else if (rightDir) {
      this.rightNavRepeatTimer -= dt;
      if (this.rightNavRepeatTimer <= 0) {
        this.rightNavRepeatTimer = NAV_REPEAT_INTERVAL;
        this.dispatch({ type: 'rightStickNav', direction: rightDir, family: state.family });
      }
    }

    if (hadActivity) {
      const prev = this.lastActivityAt;
      this.lastActivityAt = now;
      this.setInputContext('gamepad', state.family);
      if (now - prev > 120) {
        for (const cb of this.activeListeners) {
          cb();
        }
      }
    } else if (this.inputContext.mode === 'gamepad' && this.inputContext.family !== state.family) {
      this.setInputContext('gamepad', state.family);
    }
  }

  private computeStickDirection(stick: StickVector): GamepadNavDirection | null {
    const ax = Math.abs(stick.x);
    const ay = Math.abs(stick.y);
    if (ax < NAV_AXIS_THRESHOLD && ay < NAV_AXIS_THRESHOLD) {
      return null;
    }
    if (ax >= ay) {
      return stick.x < 0 ? 'left' : 'right';
    }
    return stick.y < 0 ? 'up' : 'down';
  }

  private computeNavDirection(
    held: Record<GamepadButtonAction, boolean>,
    leftStick: StickVector,
    rightStick: StickVector
  ): GamepadNavDirection | null {
    if (held.dpadUp) return 'up';
    if (held.dpadDown) return 'down';
    if (held.dpadLeft) return 'left';
    if (held.dpadRight) return 'right';

    const leftDir = this.computeStickDirection(leftStick);
    if (leftDir) return leftDir;

    return this.computeStickDirection(rightStick);
  }

  private dispatch(event: GamepadEvent): void {
    // Snapshot layer order in case a handler mounts/unmounts layers during dispatch
    const ordered = [...this.layers].sort((a, b) => b.priority - a.priority);
    for (const layer of ordered) {
      const consumed = layer.handler(event);
      if (consumed === true) {
        return;
      }
    }
  }

  public subscribe(priority: number, handler: GamepadEventHandler): () => void {
    const id = this.nextLayerId++;
    this.layers.push({ id, priority, handler });
    return () => {
      this.layers = this.layers.filter((l) => l.id !== id);
    };
  }

  public onActivity(cb: () => void): () => void {
    this.activeListeners.add(cb);
    return () => {
      this.activeListeners.delete(cb);
    };
  }

  public subscribeInputContext = (cb: () => void): (() => void) => {
    this.inputContextListeners.add(cb);
    return () => {
      this.inputContextListeners.delete(cb);
    };
  };

  public getInputContext = (): InputPromptContext => {
    return this.inputContext;
  };

  public getSnapshot(): GamepadSnapshot {
    return this.snapshot;
  }

  public isHeld(action: GamepadButtonAction): boolean {
    return this.snapshot.connected && this.snapshot.held[action];
  }

  public getLastActivityAt(): number {
    return this.lastActivityAt;
  }
}

export const gamepadManager = new GamepadManager();

/**
 * React hook returning the active input mode ('keyboard' | 'gamepad' | 'touch')
 * and detected controller family ('xbox' | 'playstation' | 'nintendo' | 'standard').
 */
export function useInputPromptContext(): InputPromptContext {
  return useSyncExternalStore(
    gamepadManager.subscribeInputContext,
    gamepadManager.getInputContext,
    gamepadManager.getInputContext
  );
}

/**
 * React hook for registering a priority-layered gamepad handler.
 * Always keeps the latest handler closure without resubscribing on every render.
 */
export function useGamepadLayer(
  priority: number,
  enabled: boolean,
  handler: GamepadEventHandler
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    return gamepadManager.subscribe(priority, (ev) => handlerRef.current(ev));
  }, [priority, enabled]);
}
