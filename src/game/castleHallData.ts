import { Interactable, PlazaExitDestination, Rect, Vec2 } from './types';

// ============================================================================
// Castle Grand Hall ("Salão Principal do Castelo") inside Castle Courtyard
// ============================================================================
export const CASTLE_HALL_MAP_W = 960;
export const CASTLE_HALL_MAP_H = 540;
export const CASTLE_HALL_CENTER_X = 24000;
export const CASTLE_HALL_CENTER_Y = 270;
export const CASTLE_HALL_MAP_X = CASTLE_HALL_CENTER_X - CASTLE_HALL_MAP_W / 2; // 23520
export const CASTLE_HALL_MAP_Y = CASTLE_HALL_CENTER_Y - CASTLE_HALL_MAP_H / 2; // 0

export const CASTLE_HALL_SPAWN_SOUTH_X = CASTLE_HALL_CENTER_X; // 24000 (center of royal lion carpet)
export const CASTLE_HALL_SPAWN_SOUTH_Y = CASTLE_HALL_MAP_Y + 476;

/** Grand staircase sentinel guards stationed flanking each side of the staircase pillars */
export interface CastleStairSentinelDef {
  id: 'hall_stair_guard_left' | 'hall_stair_guard_right';
  /** World foot position */
  x: number;
  y: number;
  defaultFacing: 'left' | 'right';
  officer: boolean;
  name: string;
}

export const CASTLE_HALL_STAIR_SENTINELS: CastleStairSentinelDef[] = [
  {
    id: 'hall_stair_guard_left',
    x: CASTLE_HALL_MAP_X + 384,
    y: CASTLE_HALL_MAP_Y + 206,
    defaultFacing: 'right',
    officer: true,
    name: 'Guarda da Escadaria',
  },
  {
    id: 'hall_stair_guard_right',
    x: CASTLE_HALL_MAP_X + 576,
    y: CASTLE_HALL_MAP_Y + 206,
    defaultFacing: 'left',
    officer: false,
    name: 'Guarda da Escadaria',
  },
];

export const CASTLE_STAIR_BLOCK_LINES: string[] = [
  'Alto lá! O andar superior do castelo está bloqueado por enquanto.',
  'Você ainda não tem permissão para subir esta escadaria, viajante.',
  'Ordens da Guarda Real: ninguém passa desta escada sem autorização.',
  'Recue, forasteiro. O piso superior permanece restrito por ora.',
];

export const CASTLE_PATROL_TALK_LINES: string[] = [
  'Mantenha a ordem no Salão Principal, viajante.',
  'As alas laterais serão abertas assim que a ronda terminar.',
  'A Guarda Real vigia cada corredor deste castelo dia e noite.',
  'Se precisar de audiência no andar superior, precisará de permissão oficial.',
];

/** Structured side-wing exits (West & East corridors) ready for future Castle Hall rooms */
export interface CastleHallWingExitDef {
  id: 'castle_hall_exit_west' | 'castle_hall_exit_east';
  dir: 'west' | 'east';
  label: string;
  /** Local coordinates inside 960x540 Castle Hall for the pulsing exit chevron */
  chevronLx: number;
  chevronLy: number;
  /** Walkable threshold trigger bounds in local coordinates */
  triggerMinLx: number;
  triggerMaxLx: number;
  triggerMinLy: number;
  triggerMaxLy: number;
  /** Future destination zone ID (null while wing room is awaiting implementation) */
  targetZone: PlazaExitDestination | null;
  /** Feedback shown when attempting to enter before the wing room is unlocked/implemented */
  lockedNotice: string;
}

export const CASTLE_HALL_WING_EXITS: CastleHallWingExitDef[] = [
  {
    id: 'castle_hall_exit_west',
    dir: 'west',
    label: 'Ala Oeste do Castelo',
    chevronLx: 20,
    chevronLy: 298,
    triggerMinLx: 0,
    triggerMaxLx: 30,
    triggerMinLy: 220,
    triggerMaxLy: 376,
    targetZone: null,
    lockedNotice:
      'Corredor da Ala Oeste do Castelo — esta passagem levará às salas da ala oeste em breve.',
  },
  {
    id: 'castle_hall_exit_east',
    dir: 'east',
    label: 'Ala Leste do Castelo',
    chevronLx: 940,
    chevronLy: 298,
    triggerMinLx: 930,
    triggerMaxLx: 960,
    triggerMinLy: 220,
    triggerMaxLy: 376,
    targetZone: null,
    lockedNotice:
      'Corredor da Ala Leste do Castelo — esta passagem levará às salas da ala leste em breve.',
  },
];

export interface PatrolWaypoint {
  /** Local coordinates inside 960x540 Castle Hall */
  lx: number;
  ly: number;
  /** Seconds to pause & survey at this waypoint */
  pauseSec: number;
  /** Optional facing during pause */
  lookFacing?: 'left' | 'right' | 'up' | 'down';
}

export interface CastleHallPatrolGuard {
  id: string;
  name: string;
  officer: boolean;
  weapon: 'halberd' | 'sword_shield';
  x: number;
  y: number;
  facing: 'left' | 'right' | 'up' | 'down';
  walkCycle: number;
  isMoving: boolean;
  speed: number;
  waypoints: PatrolWaypoint[];
  waypointIndex: number;
  pauseTimer: number;
  /** Temporary halt timer when player steps in front or talks to this guard */
  yieldTimer: number;
  speechText: string | null;
  speechTimer: number;
}

export interface CastleHallRuntimeState {
  patrolGuards: CastleHallPatrolGuard[];
  /** >0 when staircase sentinels actively raise halberds to halt the protagonist */
  stairAlertTimer: number;
  /** Cooldown preventing repeated automatic stair-block triggers every frame */
  stairWarningCooldown: number;
  /** Which stair sentinel spoke last ('left' | 'right') */
  stairSpeakerSide: 'left' | 'right';
  /** Active warning text over the speaking stair sentinel */
  stairSpeechText: string | null;
  stairSpeechTimer: number;
  stairLineIndex: number;
  patrolLineIndex: number;
  /** Cooldown preventing repeated automatic west/east wing exit notices every frame */
  wingExitCooldown: number;
}

export function createInitialCastleHallState(): CastleHallRuntimeState {
  const westWaypoints: PatrolWaypoint[] = [
    { lx: 106, ly: 214, pauseSec: 2.0, lookFacing: 'down' },
    { lx: 334, ly: 214, pauseSec: 1.6, lookFacing: 'right' },
    { lx: 334, ly: 368, pauseSec: 1.8, lookFacing: 'down' },
    { lx: 106, ly: 368, pauseSec: 2.2, lookFacing: 'left' },
  ];

  const eastWaypoints: PatrolWaypoint[] = [
    { lx: 854, ly: 368, pauseSec: 2.2, lookFacing: 'right' },
    { lx: 626, ly: 368, pauseSec: 1.8, lookFacing: 'down' },
    { lx: 626, ly: 214, pauseSec: 1.6, lookFacing: 'left' },
    { lx: 854, ly: 214, pauseSec: 2.0, lookFacing: 'down' },
  ];

  const lowerWaypoints: PatrolWaypoint[] = [
    { lx: 220, ly: 388, pauseSec: 1.7, lookFacing: 'up' },
    { lx: 480, ly: 388, pauseSec: 1.4, lookFacing: 'down' },
    { lx: 740, ly: 388, pauseSec: 1.7, lookFacing: 'up' },
    { lx: 480, ly: 388, pauseSec: 1.2, lookFacing: 'up' },
  ];

  return {
    patrolGuards: [
      {
        id: 'hall_patrol_west',
        name: 'Guarda Real da Ala Oeste',
        officer: false,
        weapon: 'halberd',
        x: CASTLE_HALL_MAP_X + westWaypoints[0].lx,
        y: CASTLE_HALL_MAP_Y + westWaypoints[0].ly,
        facing: 'right',
        walkCycle: 0,
        isMoving: false,
        speed: 44,
        waypoints: westWaypoints,
        waypointIndex: 1,
        pauseTimer: 0.6,
        yieldTimer: 0,
        speechText: null,
        speechTimer: 0,
      },
      {
        id: 'hall_patrol_east',
        name: 'Oficial da Ala Leste',
        officer: true,
        weapon: 'halberd',
        x: CASTLE_HALL_MAP_X + eastWaypoints[0].lx,
        y: CASTLE_HALL_MAP_Y + eastWaypoints[0].ly,
        facing: 'left',
        walkCycle: 0.4,
        isMoving: false,
        speed: 44,
        waypoints: eastWaypoints,
        waypointIndex: 1,
        pauseTimer: 1.1,
        yieldTimer: 0,
        speechText: null,
        speechTimer: 0,
      },
      {
        id: 'hall_patrol_center',
        name: 'Guarda Real em Ronda',
        officer: false,
        weapon: 'sword_shield',
        x: CASTLE_HALL_MAP_X + lowerWaypoints[0].lx,
        y: CASTLE_HALL_MAP_Y + lowerWaypoints[0].ly,
        facing: 'right',
        walkCycle: 0.2,
        isMoving: false,
        speed: 46,
        waypoints: lowerWaypoints,
        waypointIndex: 1,
        pauseTimer: 0.3,
        yieldTimer: 0,
        speechText: null,
        speechTimer: 0,
      },
    ],
    stairAlertTimer: 0,
    stairWarningCooldown: 0,
    stairSpeakerSide: 'left',
    stairSpeechText: null,
    stairSpeechTimer: 0,
    stairLineIndex: 0,
    patrolLineIndex: 0,
    wingExitCooldown: 0,
  };
}

/** Solid props & stair sentinel footprints inside the Castle Grand Hall (world coords) */
export const CASTLE_HALL_COLLIDERS: Rect[] = [
  // Staircase protruding front stone pillars flanking the royal blue lion carpet
  { x: CASTLE_HALL_MAP_X + 362, y: 154, w: 42, h: 36 },
  { x: CASTLE_HALL_MAP_X + 556, y: 154, w: 42, h: 36 },

  // Two Staircase Sentinel Guards standing right in front of each staircase pillar
  { x: CASTLE_HALL_MAP_X + 372, y: 194, w: 24, h: 16 },
  { x: CASTLE_HALL_MAP_X + 564, y: 194, w: 24, h: 16 },

  // North wall decorative props (pots, tables, armor statues) protruding slightly past y=178
  { x: CASTLE_HALL_MAP_X + 4, y: 154, w: 44, h: 28 },
  { x: CASTLE_HALL_MAP_X + 230, y: 152, w: 50, h: 28 },
  { x: CASTLE_HALL_MAP_X + 680, y: 152, w: 50, h: 28 },
  { x: CASTLE_HALL_MAP_X + 912, y: 154, w: 44, h: 28 },

  // Bottom-left flower pot & wooden bench with chest/jar
  { x: CASTLE_HALL_MAP_X + 16, y: 462, w: 132, h: 46 },
  // Bottom-left standing blue banner
  { x: CASTLE_HALL_MAP_X + 276, y: 486, w: 34, h: 28 },
  // Bottom-left stone fire brazier pedestal
  { x: CASTLE_HALL_MAP_X + 352, y: 464, w: 42, h: 42 },

  // Bottom-right stone fire brazier pedestal
  { x: CASTLE_HALL_MAP_X + 566, y: 464, w: 42, h: 42 },
  // Bottom-right standing blue banner
  { x: CASTLE_HALL_MAP_X + 650, y: 486, w: 34, h: 28 },
  // Bottom-right wooden bench with lantern/chest & flower pot
  { x: CASTLE_HALL_MAP_X + 812, y: 462, w: 132, h: 46 },
];

export function clampCastleHallPlayerPosition(x: number, y: number): Vec2 {
  let lx = x - CASTLE_HALL_MAP_X;
  let ly = y - CASTLE_HALL_MAP_Y;

  // Left & right side walls leave wide-open east/west wings (candelabras removed for side exits)
  const inSideWingCorridor = ly >= 220 && ly <= 376;
  const minX = inSideWingCorridor ? 12 : 24;
  const maxX = inSideWingCorridor ? CASTLE_HALL_MAP_W - 12 : CASTLE_HALL_MAP_W - 24;
  // North stone wall & blocked grand staircase threshold (y = 186 stops player right at the bottom step)
  const minY = 186;
  const maxMainY = 516;

  // South exit doorway on the central royal blue lion carpet (lx in [430, 530], y down to 536)
  const inSouthDoor = lx >= 430 && lx <= 530;

  lx = Math.max(minX, Math.min(maxX, lx));
  ly = Math.max(minY, Math.min(inSouthDoor ? 536 : maxMainY, ly));

  // Keep player smoothly inside the central carpet exit threshold when stepping south past y = 516
  if (ly > maxMainY) {
    if (lx < 430) {
      const penX = 430 - lx;
      const penY = ly - maxMainY;
      if (penX < penY) {
        lx = 430;
      } else {
        ly = maxMainY;
      }
    } else if (lx > 530) {
      const penX = lx - 530;
      const penY = ly - maxMainY;
      if (penX < penY) {
        lx = 530;
      } else {
        ly = maxMainY;
      }
    }
  }

  return {
    x: CASTLE_HALL_MAP_X + lx,
    y: CASTLE_HALL_MAP_Y + ly,
  };
}

/** Build live Castle Hall interactables (2 stair sentinels + patrolling guards, with cue cleanly above helmets!) */
export function buildCastleHallInteractables(state: CastleHallRuntimeState): Interactable[] {
  const list: Interactable[] = [];

  for (const sentinel of CASTLE_HALL_STAIR_SENTINELS) {
    list.push({
      id: sentinel.id,
      label: 'Falar com Guarda',
      x: sentinel.x,
      y: sentinel.y - 6,
      radius: 50,
      hitBox: { x: sentinel.x - 16, y: sentinel.y - 44, w: 32, h: 48 },
      kind: 'castle_guard',
      cueX: sentinel.x + (sentinel.defaultFacing === 'right' ? -18 : 18),
      cueY: sentinel.y - 48,
    });
  }

  for (const guard of state.patrolGuards) {
    list.push({
      id: guard.id,
      label: 'Falar com Guarda',
      x: guard.x,
      y: guard.y - 6,
      radius: 46,
      hitBox: { x: guard.x - 16, y: guard.y - 44, w: 32, h: 48 },
      kind: 'castle_guard',
      cueX: guard.x,
      cueY: guard.y - 54,
    });
  }

  for (const exit of CASTLE_HALL_WING_EXITS) {
    const wx = CASTLE_HALL_MAP_X + exit.chevronLx;
    const wy = CASTLE_HALL_MAP_Y + exit.chevronLy;
    list.push({
      id: exit.id,
      label: exit.label,
      x: wx,
      y: wy,
      radius: 48,
      hitBox: {
        x: CASTLE_HALL_MAP_X + exit.triggerMinLx,
        y: CASTLE_HALL_MAP_Y + exit.triggerMinLy,
        w: Math.max(36, exit.triggerMaxLx - exit.triggerMinLx),
        h: exit.triggerMaxLy - exit.triggerMinLy,
      },
      kind: 'castle_hall_exit',
      cueX: wx + (exit.dir === 'west' ? 18 : -18),
      cueY: wy - 36,
    });
  }

  return list;
}
