import { Interactable, Rect, Vec2 } from './types';

/**
 * Scales the 960x540 base artwork to 0.64x (614x346) so the three arched
 * wooden doors (~81px tall) and grand royal double doors (~114px tall) match
 * the protagonist's 44px pixel height in true human proportion.
 */
export const CASTLE_WEST_CORRIDOR_ART_SCALE = 0.64;
export const CASTLE_WEST_CORRIDOR_MAP_W = Math.round(960 * CASTLE_WEST_CORRIDOR_ART_SCALE); // 614
export const CASTLE_WEST_CORRIDOR_MAP_H = Math.round(540 * CASTLE_WEST_CORRIDOR_ART_SCALE); // 346
export const CASTLE_WEST_CORRIDOR_CENTER_X = 22400;
export const CASTLE_WEST_CORRIDOR_CENTER_Y = 270;
export const CASTLE_WEST_CORRIDOR_MAP_X =
  CASTLE_WEST_CORRIDOR_CENTER_X - CASTLE_WEST_CORRIDOR_MAP_W / 2; // 22093
export const CASTLE_WEST_CORRIDOR_MAP_Y =
  CASTLE_WEST_CORRIDOR_CENTER_Y - CASTLE_WEST_CORRIDOR_MAP_H / 2; // 97

const S = CASTLE_WEST_CORRIDOR_ART_SCALE;
const sc = (v: number): number => Math.round(v * S * 10) / 10;

// East corridor opening aligned directly with the royal blue carpet leading back to Castle Hall
export const WEST_CORRIDOR_CARPET_CENTER_LY = sc(348); // ~222.7
export const CASTLE_WEST_CORRIDOR_ENTRY_X =
  CASTLE_WEST_CORRIDOR_MAP_X + CASTLE_WEST_CORRIDOR_MAP_W - 8;
export const CASTLE_WEST_CORRIDOR_ENTRY_Y =
  CASTLE_WEST_CORRIDOR_MAP_Y + WEST_CORRIDOR_CARPET_CENTER_LY;
export const CASTLE_WEST_CORRIDOR_SPAWN_X =
  CASTLE_WEST_CORRIDOR_MAP_X + CASTLE_WEST_CORRIDOR_MAP_W - 44;
export const CASTLE_WEST_CORRIDOR_SPAWN_Y =
  CASTLE_WEST_CORRIDOR_MAP_Y + WEST_CORRIDOR_CARPET_CENTER_LY;

// Return spawn coordinates when stepping south out of the King's Throne Room through the open blue gate
export const CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_X = CASTLE_WEST_CORRIDOR_MAP_X + sc(148);
export const CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_Y = CASTLE_WEST_CORRIDOR_MAP_Y + sc(274);
export const CASTLE_WEST_CORRIDOR_ROYAL_GATE_SPAWN_X = CASTLE_WEST_CORRIDOR_MAP_X + sc(148);
export const CASTLE_WEST_CORRIDOR_ROYAL_GATE_SPAWN_Y = CASTLE_WEST_CORRIDOR_MAP_Y + sc(316);

export type WestCorridorDoorId =
  | 'west_corridor_door_royal'
  | 'west_corridor_door_1'
  | 'west_corridor_door_2'
  | 'west_corridor_door_3';

export interface WestCorridorDoorDef {
  id: WestCorridorDoorId;
  label: string;
  /** Local scaled coordinates (inside 614x346) of the inner door leaf */
  leftX: number;
  rightX: number;
  centerX: number;
  topY: number;
  shoulderY: number;
  bottomY: number;
  /** Brass ring / knocker handle position in scaled local space */
  handleX: number;
  handleY: number;
  /** True for the grand royal blue double doors on the far left */
  isRoyalDouble: boolean;
  /** Primary door unlocked for entering the King's Throne Room */
  storyUnlockable: boolean;
}

/**
 * Pixel-measured exact arch contour of the Royal Blue Double Gate on image_690215bb.png
 * (normalized 960x540 -> scaled by CASTLE_WEST_CORRIDOR_ART_SCALE).
 * Captures the true broad segmental Romanesque arch inside the stone molding,
 * with exact vertical jambs at 83.0..213.6 and exact center seam at 148.0.
 */
const ROYAL_ARCH_CURVE_960: ReadonlyArray<readonly [number, number]> = [
  [80.0, 128.0],
  [82.0, 115.0],
  [86.0, 108.0],
  [90.0, 105.0],
  [96.0, 100.0],
  [104.0, 95.0],
  [112.0, 92.0],
  [120.0, 89.5],
  [128.0, 88.0],
  [136.0, 86.5],
  [149.0, 86.0],
  [162.0, 86.5],
  [170.0, 88.0],
  [178.0, 89.5],
  [186.0, 92.0],
  [194.0, 95.0],
  [202.0, 100.0],
  [208.0, 105.0],
  [212.0, 108.0],
  [216.0, 115.0],
  [218.5, 128.0],
];

export const ROYAL_DOOR_ARCH_POINTS: ReadonlyArray<readonly [number, number]> =
  ROYAL_ARCH_CURVE_960.map(([x, y]) => [sc(x), sc(y)] as const);

export const ROYAL_DOOR_LEFT_X = sc(80.0);
export const ROYAL_DOOR_RIGHT_X = sc(218.5);
export const ROYAL_DOOR_SEAM_X = sc(149.0);
export const ROYAL_DOOR_BOTTOM_Y = sc(276.5);

/** Samples the exact measured arch top Y (in scaled local coords) at any local X inside the royal gate */
export function sampleRoyalDoorArchTopY(lx: number): number {
  const pts = ROYAL_DOOR_ARCH_POINTS;
  if (lx <= pts[0][0]) return pts[0][1];
  const last = pts[pts.length - 1];
  if (lx >= last[0]) return last[1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (lx >= x0 && lx <= x1) {
      const t = (lx - x0) / Math.max(0.0001, x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return last[1];
}

const RAW_DOORS: Array<{
  id: WestCorridorDoorId;
  label: string;
  leftX: number;
  rightX: number;
  centerX: number;
  topY: number;
  shoulderY: number;
  bottomY: number;
  handleX: number;
  handleY: number;
  isRoyalDouble: boolean;
  storyUnlockable: boolean;
}> = [
  {
    id: 'west_corridor_door_royal',
    label: 'Sala do Rei',
    leftX: 80.0,
    rightX: 218.5,
    centerX: 149.0,
    topY: 86.0,
    shoulderY: 128.0,
    bottomY: 276.5,
    handleX: 149.0,
    handleY: 233.0,
    isRoyalDouble: true,
    storyUnlockable: true,
  },
  {
    id: 'west_corridor_door_1',
    label: 'Porta de Madeira',
    leftX: 410,
    rightX: 480,
    centerX: 445,
    topY: 150,
    shoulderY: 165,
    bottomY: 277,
    handleX: 468,
    handleY: 225,
    isRoyalDouble: false,
    storyUnlockable: false,
  },
  {
    id: 'west_corridor_door_2',
    label: 'Porta de Madeira',
    leftX: 610,
    rightX: 681,
    centerX: 645.5,
    topY: 150,
    shoulderY: 165,
    bottomY: 277,
    handleX: 669,
    handleY: 225,
    isRoyalDouble: false,
    storyUnlockable: false,
  },
  {
    id: 'west_corridor_door_3',
    label: 'Porta de Madeira',
    leftX: 810,
    rightX: 878,
    centerX: 844,
    topY: 150,
    shoulderY: 165,
    bottomY: 277,
    handleX: 867,
    handleY: 225,
    isRoyalDouble: false,
    storyUnlockable: false,
  },
];

export const WEST_CORRIDOR_DOORS: WestCorridorDoorDef[] = RAW_DOORS.map((d) => ({
  id: d.id,
  label: d.label,
  leftX: sc(d.leftX),
  rightX: sc(d.rightX),
  centerX: sc(d.centerX),
  topY: sc(d.topY),
  shoulderY: sc(d.shoulderY),
  bottomY: sc(d.bottomY),
  handleX: sc(d.handleX),
  handleY: sc(d.handleY),
  isRoyalDouble: d.isRoyalDouble,
  storyUnlockable: d.storyUnlockable,
}));

export const WEST_CORRIDOR_ROYAL_DOOR = WEST_CORRIDOR_DOORS[0];

/** Exact positions of the 8 wall torches flanking all 4 doors (scaled local coords) */
export const WEST_CORRIDOR_TORCHES: Array<{ lx: number; ly: number; phase: number }> = [
  { lx: sc(50), ly: sc(157), phase: 0.2 },
  { lx: sc(247.5), ly: sc(157), phase: 1.1 },
  { lx: sc(388), ly: sc(182), phase: 2.0 },
  { lx: sc(502), ly: sc(182), phase: 2.9 },
  { lx: sc(588), ly: sc(182), phase: 3.8 },
  { lx: sc(704), ly: sc(181), phase: 4.6 },
  { lx: sc(787), ly: sc(183), phase: 5.4 },
  { lx: sc(897), ly: sc(182), phase: 6.1 },
];

export const WEST_CORRIDOR_DOOR_RATTLE_DURATION = 0.56;

export interface WestCorridorDoorRuntime {
  id: WestCorridorDoorId;
  unlocked: boolean;
  /** > 0 while playing the locked-door rattle & padlock pulse animation */
  rattleTimer: number;
  rattleDuration: number;
  rattleCount: number;
}

export interface CastleWestCorridorRuntimeState {
  doors: Record<WestCorridorDoorId, WestCorridorDoorRuntime>;
  /** Target open/closed state of the center-splitting Royal Blue Double Gate */
  royalGateOpen: boolean;
  /** Smooth 0 (closed) .. 1 (fully open from the center seam) double-leaf animation progress */
  royalGateOpenAmount: number;
}

export function createInitialCastleWestCorridorState(): CastleWestCorridorRuntimeState {
  return {
    doors: {
      west_corridor_door_royal: {
        id: 'west_corridor_door_royal',
        unlocked: true,
        rattleTimer: 0,
        rattleDuration: WEST_CORRIDOR_DOOR_RATTLE_DURATION,
        rattleCount: 0,
      },
      west_corridor_door_1: {
        id: 'west_corridor_door_1',
        unlocked: false,
        rattleTimer: 0,
        rattleDuration: WEST_CORRIDOR_DOOR_RATTLE_DURATION,
        rattleCount: 0,
      },
      west_corridor_door_2: {
        id: 'west_corridor_door_2',
        unlocked: false,
        rattleTimer: 0,
        rattleDuration: WEST_CORRIDOR_DOOR_RATTLE_DURATION,
        rattleCount: 0,
      },
      west_corridor_door_3: {
        id: 'west_corridor_door_3',
        unlocked: false,
        rattleTimer: 0,
        rattleDuration: WEST_CORRIDOR_DOOR_RATTLE_DURATION,
        rattleCount: 0,
      },
    },
    // The Royal Blue Double Gate starts CLOSED and swings smoothly open when interacted with
    royalGateOpen: false,
    royalGateOpenAmount: 0,
  };
}

export function updateCastleWestCorridorState(
  state: CastleWestCorridorRuntimeState,
  dt: number
): void {
  for (const door of Object.values(state.doors)) {
    if (door.rattleTimer > 0) {
      door.rattleTimer = Math.max(0, door.rattleTimer - dt);
    }
  }

  // Smooth double-leaf open/close animation for the Royal Blue Gate
  const targetOpen = state.royalGateOpen ? 1 : 0;
  if (state.royalGateOpenAmount < targetOpen) {
    state.royalGateOpenAmount = Math.min(1, state.royalGateOpenAmount + dt * 2.15);
  } else if (state.royalGateOpenAmount > targetOpen) {
    state.royalGateOpenAmount = Math.max(0, state.royalGateOpenAmount - dt * 2.35);
  }
}

export function setWestCorridorRoyalGateOpen(
  state: CastleWestCorridorRuntimeState,
  open: boolean,
  instant = false
): void {
  state.royalGateOpen = open;
  if (instant) {
    state.royalGateOpenAmount = open ? 1 : 0;
  }
}

export function triggerWestCorridorDoorRattle(
  state: CastleWestCorridorRuntimeState,
  doorId: WestCorridorDoorId
): void {
  const door = state.doors[doorId];
  if (!door) return;
  door.rattleTimer = door.rattleDuration;
  door.rattleCount += 1;
}

/** Story-progression helper: unlocks or re-locks any West Corridor door cleanly */
export function setWestCorridorDoorUnlocked(
  state: CastleWestCorridorRuntimeState,
  doorId: WestCorridorDoorId,
  unlocked: boolean
): void {
  const door = state.doors[doorId];
  if (!door) return;
  door.unlocked = unlocked;
  if (unlocked) {
    door.rattleTimer = 0;
  }
}

export function isWestCorridorDoorId(id: string): id is WestCorridorDoorId {
  return (
    id === 'west_corridor_door_royal' ||
    id === 'west_corridor_door_1' ||
    id === 'west_corridor_door_2' ||
    id === 'west_corridor_door_3'
  );
}

/** Walkable corridor bounds in scaled local space (614x346) */
export const WEST_CORRIDOR_MIN_LX = sc(24);
export const WEST_CORRIDOR_MAX_LX = CASTLE_WEST_CORRIDOR_MAP_W - 10;
export const WEST_CORRIDOR_MIN_LY = sc(284);
export const WEST_CORRIDOR_MAX_LY = sc(456);

/** Solid colliders around the protruding potted flower barrels along the north wall */
export function getCastleWestCorridorColliders(): Rect[] {
  const ox = CASTLE_WEST_CORRIDOR_MAP_X;
  const oy = CASTLE_WEST_CORRIDOR_MAP_Y;
  // Six potted flower barrels flanking the three wooden doors protrude slightly into the walkway
  const northPlanterCenters = [382, 506, 584, 708, 784, 904];
  return northPlanterCenters.map((cx) => ({
    x: ox + sc(cx - 12),
    y: oy + sc(268),
    w: sc(24),
    h: sc(22),
  }));
}

export function clampCastleWestCorridorPlayerPosition(
  worldX: number,
  worldY: number,
  state?: CastleWestCorridorRuntimeState
): Vec2 {
  let lx = worldX - CASTLE_WEST_CORRIDOR_MAP_X;
  let ly = worldY - CASTLE_WEST_CORRIDOR_MAP_Y;

  const royalOpen = (state?.royalGateOpenAmount ?? 0) > 0.62;
  const inRoyalPortalX = lx >= sc(112) && lx <= sc(184);
  const minY = royalOpen && inRoyalPortalX ? sc(266) : WEST_CORRIDOR_MIN_LY;

  lx = Math.max(WEST_CORRIDOR_MIN_LX, Math.min(WEST_CORRIDOR_MAX_LX, lx));
  ly = Math.max(minY, Math.min(WEST_CORRIDOR_MAX_LY, ly));

  // Keep player smoothly inside the royal archway jambs when stepping into the open threshold
  if (ly < WEST_CORRIDOR_MIN_LY) {
    lx = Math.max(sc(112), Math.min(sc(184), lx));
  }

  return {
    x: CASTLE_WEST_CORRIDOR_MAP_X + lx,
    y: CASTLE_WEST_CORRIDOR_MAP_Y + ly,
  };
}

export function buildCastleWestCorridorInteractables(
  state: CastleWestCorridorRuntimeState
): Interactable[] {
  const ox = CASTLE_WEST_CORRIDOR_MAP_X;
  const oy = CASTLE_WEST_CORRIDOR_MAP_Y;
  const list: Interactable[] = [];

  for (const door of WEST_CORRIDOR_DOORS) {
    const rt = state.doors[door.id];
    const isRoyalOpen = door.isRoyalDouble && state.royalGateOpen && state.royalGateOpenAmount > 0.55;
    list.push({
      id: door.id,
      label: door.isRoyalDouble
        ? isRoyalOpen
          ? 'Entrar na Sala do Rei'
          : 'Abrir Portão Real'
        : rt?.unlocked
          ? `Abrir ${door.label}`
          : door.label,
      kind: 'west_corridor_door',
      x: ox + door.centerX,
      y: oy + (door.isRoyalDouble ? sc(286) : sc(292)),
      radius: door.isRoyalDouble ? 48 : 36,
      hitBox: {
        x: ox + door.leftX,
        y: oy + door.topY,
        w: door.rightX - door.leftX,
        h: door.bottomY - door.topY,
      },
      cueX: ox + door.centerX,
      cueY: oy + (door.isRoyalDouble ? sc(138) : door.topY - 6),
    });
  }

  // East exit along the royal blue carpet back to Castle Hall West Wing
  list.push({
    id: 'west_corridor_exit_east',
    label: 'Voltar ao Salão Principal',
    kind: 'west_corridor_exit',
    x: ox + CASTLE_WEST_CORRIDOR_MAP_W - 14,
    y: oy + WEST_CORRIDOR_CARPET_CENTER_LY,
    radius: 36,
    hitBox: {
      x: ox + CASTLE_WEST_CORRIDOR_MAP_W - 28,
      y: oy + sc(292),
      w: 28,
      h: sc(150),
    },
    cueX: ox + CASTLE_WEST_CORRIDOR_MAP_W - 22,
    cueY: oy + WEST_CORRIDOR_CARPET_CENTER_LY - 28,
  });

  return list;
}
