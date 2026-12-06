import { Interactable, Rect } from './types';

/**
 * Scales the 960x540 base artwork down to 0.60x (576x324) so the arched dungeon
 * cells (~84px tall), staircase, and corridor match the protagonist's 44px pixel height
 * in true human proportion (matching indoor doors across the rest of the game).
 */
export const CASTLE_MAUSOLEUM_ART_SCALE = 0.6;
export const CASTLE_MAUSOLEUM_MAP_W = Math.round(960 * CASTLE_MAUSOLEUM_ART_SCALE); // 576
export const CASTLE_MAUSOLEUM_MAP_H = Math.round(540 * CASTLE_MAUSOLEUM_ART_SCALE); // 324
export const CASTLE_MAUSOLEUM_CENTER_X = 25600;
export const CASTLE_MAUSOLEUM_CENTER_Y = 270;
export const CASTLE_MAUSOLEUM_MAP_X = CASTLE_MAUSOLEUM_CENTER_X - CASTLE_MAUSOLEUM_MAP_W / 2; // 25312
export const CASTLE_MAUSOLEUM_MAP_Y = CASTLE_MAUSOLEUM_CENTER_Y - CASTLE_MAUSOLEUM_MAP_H / 2; // 108

const S = CASTLE_MAUSOLEUM_ART_SCALE;
const sc = (v: number): number => Math.round(v * S * 10) / 10;

// Boot anchor offset in drawPixelPlayer (boots rest at player.y + 10)
export const MAUSOLEUM_PLAYER_BOOT_OFFSET = 10;

// Exact measured stone step treads from image_bdd55c90.png (scaled 0.60x to 576x324)
export interface MausoleumStairStep {
  xStart: number;
  xEnd: number;
  treadFootY: number;
}

export const MAUSOLEUM_STAIR_STEPS: MausoleumStairStep[] = [
  { xStart: 0, xEnd: 38, treadFootY: 147.0 },    // Top stone landing outside archway
  { xStart: 38, xEnd: 49, treadFootY: 157.5 },   // Step 1
  { xStart: 49, xEnd: 60, treadFootY: 169.0 },   // Step 2
  { xStart: 60, xEnd: 72, treadFootY: 181.0 },   // Step 3
  { xStart: 72, xEnd: 84, treadFootY: 192.0 },   // Step 4
  { xStart: 84, xEnd: 96, treadFootY: 202.5 },   // Step 5
  { xStart: 96, xEnd: 108, treadFootY: 213.5 },  // Step 6
  { xStart: 108, xEnd: 126, treadFootY: 224.5 }, // Step 7 (bottom stone step)
  { xStart: 126, xEnd: 142, treadFootY: 234.5 }, // Transition onto dungeon corridor floor
];

export const MAUSOLEUM_STAIR_TOP_X = 38;
export const MAUSOLEUM_STAIR_TOP_Y = 147.0 - MAUSOLEUM_PLAYER_BOOT_OFFSET; // 137.0
export const MAUSOLEUM_STAIR_BOTTOM_X = 132;
export const MAUSOLEUM_STAIR_BOTTOM_Y = 234.5 - MAUSOLEUM_PLAYER_BOOT_OFFSET; // 224.5
export const MAUSOLEUM_CORRIDOR_MIN_Y = 225.5;
export const MAUSOLEUM_CORRIDOR_MAX_Y = sc(516);

/**
 * Returns the exact stone tread foot Y (where boots touch) at local X,
 * blending smoothly with a cubic S-curve across each step edge so walking
 * up/down feels genuinely stepped yet silky smooth.
 */
export function getMausoleumStairFootY(lx: number): number {
  const steps = MAUSOLEUM_STAIR_STEPS;
  if (lx <= steps[0].xEnd - 2) return steps[0].treadFootY;
  const last = steps[steps.length - 1];
  if (lx >= last.xEnd) return last.treadFootY;

  for (let i = 0; i < steps.length - 1; i++) {
    const cur = steps[i];
    const next = steps[i + 1];
    const edge = cur.xEnd;
    const blendHalf = 3.6;
    if (lx < edge - blendHalf) {
      return cur.treadFootY;
    }
    if (lx <= edge + blendHalf) {
      const t = (lx - (edge - blendHalf)) / (blendHalf * 2);
      const s = t * t * (3 - 2 * t);
      return cur.treadFootY + (next.treadFootY - cur.treadFootY) * s;
    }
  }
  return last.treadFootY;
}

/** Returns the target player.y (center coord, 10px above boots) for standing on the stairs at lx */
export function getMausoleumStairCenterY(lx: number): number {
  return getMausoleumStairFootY(lx) - MAUSOLEUM_PLAYER_BOOT_OFFSET;
}

/** True when the player is currently positioned on the left stone staircase (above the corridor floor) */
export function isPlayerOnMausoleumStairs(lx: number, ly: number): boolean {
  return lx <= MAUSOLEUM_STAIR_BOTTOM_X + 2 && ly < MAUSOLEUM_CORRIDOR_MIN_Y - 0.5;
}

// Spawn coordinates when entering from Castle Hall East Wing (top-left archway -> stepping cleanly onto upper stairs)
export const CASTLE_MAUSOLEUM_ENTRY_X = CASTLE_MAUSOLEUM_MAP_X + 18;
export const CASTLE_MAUSOLEUM_ENTRY_Y = CASTLE_MAUSOLEUM_MAP_Y + getMausoleumStairCenterY(18);
export const CASTLE_MAUSOLEUM_SPAWN_X = CASTLE_MAUSOLEUM_MAP_X + 54;
export const CASTLE_MAUSOLEUM_SPAWN_Y = CASTLE_MAUSOLEUM_MAP_Y + getMausoleumStairCenterY(54);

export interface MausoleumCellDef {
  index: number;
  id: string;
  /** Local 576x324 inner doorway bounds */
  leftX: number;
  rightX: number;
  centerX: number;
  archTopY: number;
  shoulderY: number;
  bottomY: number;
  /** Exact x-positions of the 7 vertical iron bars in local 576x324 space */
  vBars: number[];
  /** Horizontal crossbar y-positions in local 576x324 space */
  hBars: number[];
  role: 'prisoner' | 'empty_closed' | 'player_cell';
}

const RAW_CELLS: Array<{
  index: number;
  id: string;
  leftX: number;
  rightX: number;
  centerX: number;
  vBars: number[];
  role: 'prisoner' | 'empty_closed' | 'player_cell';
}> = [
  {
    index: 0,
    id: 'mausoleum_cell_0',
    leftX: 272,
    rightX: 362,
    centerX: 317,
    vBars: [279, 292, 304, 317, 330, 342, 355],
    role: 'prisoner',
  },
  {
    index: 1,
    id: 'mausoleum_cell_1',
    leftX: 413,
    rightX: 505,
    centerX: 459,
    vBars: [420, 433, 446, 459, 472, 485, 497],
    role: 'prisoner',
  },
  {
    index: 2,
    id: 'mausoleum_cell_2',
    leftX: 555,
    rightX: 646,
    centerX: 601,
    vBars: [564, 576, 588, 601, 614, 626, 639],
    role: 'empty_closed',
  },
  {
    index: 3,
    id: 'mausoleum_cell_3',
    leftX: 697,
    rightX: 788,
    centerX: 743,
    vBars: [705, 717, 730, 743, 756, 768, 781],
    role: 'player_cell',
  },
  {
    index: 4,
    id: 'mausoleum_cell_4',
    leftX: 838,
    rightX: 929,
    centerX: 883,
    vBars: [846, 858, 870, 883, 895, 908, 920],
    role: 'prisoner',
  },
];

export const MAUSOLEUM_CELLS: MausoleumCellDef[] = RAW_CELLS.map((c) => ({
  index: c.index,
  id: c.id,
  leftX: sc(c.leftX),
  rightX: sc(c.rightX),
  centerX: sc(c.centerX),
  archTopY: sc(232),
  shoulderY: sc(274),
  bottomY: sc(371),
  vBars: c.vBars.map(sc),
  hBars: [256, 305, 351].map(sc),
  role: c.role,
}));

export const MAUSOLEUM_PLAYER_CELL = MAUSOLEUM_CELLS[3];

export const MAUSOLEUM_TORCHES: Array<{ lx: number; ly: number; phase: number }> = [
  { lx: sc(82), ly: sc(176), phase: 0.2 },
  { lx: sc(385), ly: sc(254), phase: 1.4 },
  { lx: sc(526), ly: sc(248), phase: 2.7 },
  { lx: sc(668), ly: sc(253), phase: 4.1 },
  { lx: sc(812), ly: sc(251), phase: 5.3 },
];

export const MAUSOLEUM_PUDDLES: Array<{ lx: number; ly: number; rx: number; ry: number }> = [
  { lx: sc(188), ly: sc(413), rx: sc(38), ry: sc(8) },
  { lx: sc(848), ly: sc(417), rx: sc(34), ry: sc(7) },
];

export type MausoleumPrisonerPhase =
  | 'deep_inside'
  | 'walking_to_bars'
  | 'at_bars'
  | 'walking_back';

export interface MausoleumPrisonerAppearance {
  skin: string;
  skinShade: string;
  hair: string;
  beard: string | null;
  tunic: string;
  tunicShade: string;
  pants: string;
  raggedPatch: string;
  hairStyle: 'messy' | 'receding' | 'long_wild';
}

export interface MausoleumPrisonerState {
  id: string;
  cellIndex: number;
  name: string;
  crimeNote: string;
  appearance: MausoleumPrisonerAppearance;
  phase: MausoleumPrisonerPhase;
  phaseTimer: number;
  /** 0 = right up against the iron bars, 1 = deep inside the dark cell */
  depth: number;
  /** Horizontal offset inside cell (-10..+10 in scaled local coords) */
  offsetX: number;
  targetOffsetX: number;
  facingX: number;
  walkCycle: number;
  /** Gripping iron bars with both hands */
  grippingBars: boolean;
  /** Brief bar-rattle animation when calling out */
  rattleTimer: number;
  /** Speech bubble currently shown above this cell */
  speechText: string | null;
  speechTimer: number;
  /** Queued speech when walking up to bars to shout */
  pendingAmbientShout: boolean;
  ambientLines: string[];
  ambientLineIndex: number;
  talkLines: string[];
  talkLineIndex: number;
}

export interface CastleMausoleumRuntimeState {
  prisoners: MausoleumPrisonerState[];
  /** Shared cooldown so prisoners speak periodically, never overlapping or spamming */
  ambientSpeechCooldown: number;
  lastAmbientSpeakerIdx: number;
  /** Protagonist cell (Cell #3) open/close door animation state — cutscene-ready */
  playerCellDoorOpen: boolean;
  /** Smooth 0 (closed) .. 1 (open) door leaf progress */
  playerCellDoorOpenAmount: number;
  /** True once the player is thrown inside during the upcoming cutscene — locks door interaction */
  playerImprisoned: boolean;
}

export function createInitialCastleMausoleumState(): CastleMausoleumRuntimeState {
  return {
    prisoners: [
      {
        id: 'mausoleum_prisoner_aldo',
        cellIndex: 0,
        name: 'Aldo, o Ladrão',
        crimeNote: 'Preso por furtar a bolsa de um cobrador real na praça.',
        appearance: {
          skin: '#d9a77e',
          skinShade: '#b3805a',
          hair: '#3e291c',
          beard: '#3e291c',
          tunic: '#4b553b',
          tunicShade: '#313825',
          pants: '#282522',
          raggedPatch: '#645840',
          hairStyle: 'messy',
        },
        phase: 'at_bars',
        phaseTimer: 5.4,
        depth: 0,
        offsetX: -3,
        targetOffsetX: -3,
        facingX: 1,
        walkCycle: 0.4,
        grippingBars: true,
        rattleTimer: 0,
        speechText: null,
        speechTimer: 0,
        pendingAmbientShout: false,
        ambientLines: [
          'Me tira daqui! Eu não fiz nada!',
          'Ei! Guarda! Isso aqui é um engano, eu juro!',
          'Só encostei na bolsa do cobrador... me solta!',
          'Psiu! Você aí fora... consegue uma chave?',
        ],
        ambientLineIndex: 0,
        talkLines: [
          'Ei, você não é da Guarda! Me tira daqui, eu não fiz nada — a bolsa caiu bem no meu pé!',
          'Estou nessa jaula há quatro dias. O guarda só desce aqui pra rir e bater na grade.',
          'Se você for esperto, dá meia-volta antes que arrumem uma desculpa pra te trancar também.',
        ],
        talkLineIndex: 0,
      },
      {
        id: 'mausoleum_prisoner_breno',
        cellIndex: 1,
        name: 'Breno, o Desertor',
        crimeNote: 'Preso por abandonar a torre de vigia no meio da noite.',
        appearance: {
          skin: '#cfa07c',
          skinShade: '#a47755',
          hair: '#2d2b30',
          beard: '#4b4950',
          tunic: '#3c4b5c',
          tunicShade: '#26313d',
          pants: '#23242b',
          raggedPatch: '#546170',
          hairStyle: 'receding',
        },
        phase: 'deep_inside',
        phaseTimer: 3.8,
        depth: 0.85,
        offsetX: 5,
        targetOffsetX: -3,
        facingX: -1,
        walkCycle: 1.7,
        grippingBars: false,
        rattleTimer: 0,
        speechText: null,
        speechTimer: 0,
        pendingAmbientShout: false,
        ambientLines: [
          'Guarda! Eu já pedi água duas vezes hoje!',
          'Quanto tempo mais vou apodrecer nesse buraco?',
          'Eu juro que vi algo na névoa... não mereço estar aqui!',
          'Ei! Alguém aí? Não me deixem nesse escuro!',
        ],
        ambientLineIndex: 0,
        talkLines: [
          'Tome cuidado aqui dentro. Servi na guarda por seis anos, e olha onde fui parar por falar demais.',
          'Essas celas nunca ficam vazias por muito tempo... ainda mais aquela ali com a grade aberta.',
          'Quando a tranca fecha atrás de você, ninguém lá no salão lembra que você existe.',
        ],
        talkLineIndex: 0,
      },
      {
        id: 'mausoleum_prisoner_tome',
        cellIndex: 4,
        name: 'Tomé, o Contrabandista',
        crimeNote: 'Preso por tentar atravessar mapas antigos e relíquias pelo portão leste.',
        appearance: {
          skin: '#d3ad8d',
          skinShade: '#aa8466',
          hair: '#78726d',
          beard: '#8b847e',
          tunic: '#5a3d35',
          tunicShade: '#3d2822',
          pants: '#292320',
          raggedPatch: '#73574a',
          hairStyle: 'long_wild',
        },
        phase: 'deep_inside',
        phaseTimer: 6.2,
        depth: 0.72,
        offsetX: -6,
        targetOffsetX: 3,
        facingX: 1,
        walkCycle: 3.1,
        grippingBars: false,
        rattleTimer: 0,
        speechText: null,
        speechTimer: 0,
        pendingAmbientShout: false,
        ambientLines: [
          'Me tira daqui! Eu só estava guardando umas caixas!',
          'Ei! Psst! Encosta aqui na grade um segundo!',
          'Deixaram aquela cela do meu lado aberta... não é bom sinal.',
          'Maldita grade enferrujada... ninguém ouve a gente aqui embaixo!',
        ],
        ambientLineIndex: 0,
        talkLines: [
          'Viu aquela cela aberta do meu lado? Eles varreram lá dentro hoje cedo... estão esperando alguém.',
          'Eu só trouxe uns mapas velhos pelo portão leste e já me jogaram direto no mausoléu!',
          'Se ouvir botas descendo aquela escada, sai da frente. Quando o capitão desce, alguém perde a liberdade.',
        ],
        talkLineIndex: 0,
      },
    ],
    ambientSpeechCooldown: 3.4,
    lastAmbientSpeakerIdx: -1,
    // Protagonist cell starts OPEN so the map shows the open cell ready for the future cutscene
    playerCellDoorOpen: true,
    playerCellDoorOpenAmount: 1,
    playerImprisoned: false,
  };
}

/** Cutscene-ready helper: smoothly opens or closes the protagonist's dungeon cell door */
export function setMausoleumPlayerCellDoor(
  state: CastleMausoleumRuntimeState,
  open: boolean,
  instant = false
): void {
  state.playerCellDoorOpen = open;
  if (instant) {
    state.playerCellDoorOpenAmount = open ? 1 : 0;
  }
}

/** Cutscene-ready helper: locks/unlocks player imprisonment flag */
export function setMausoleumPlayerImprisoned(
  state: CastleMausoleumRuntimeState,
  imprisoned: boolean
): void {
  state.playerImprisoned = imprisoned;
}

export function updateCastleMausoleumState(
  state: CastleMausoleumRuntimeState,
  dt: number,
  playerWorldX: number,
  playerWorldY: number
): void {
  // Smooth door open/close animation for the protagonist's cell
  const targetDoor = state.playerCellDoorOpen ? 1 : 0;
  if (state.playerCellDoorOpenAmount < targetDoor) {
    state.playerCellDoorOpenAmount = Math.min(1, state.playerCellDoorOpenAmount + dt * 2.2);
  } else if (state.playerCellDoorOpenAmount > targetDoor) {
    state.playerCellDoorOpenAmount = Math.max(0, state.playerCellDoorOpenAmount - dt * 2.6);
  }

  const playerLx = playerWorldX - CASTLE_MAUSOLEUM_MAP_X;
  const playerLy = playerWorldY - CASTLE_MAUSOLEUM_MAP_Y;

  let anySpeaking = false;

  for (let i = 0; i < state.prisoners.length; i++) {
    const p = state.prisoners[i];
    const cell = MAUSOLEUM_CELLS[p.cellIndex];

    if (p.rattleTimer > 0) {
      p.rattleTimer = Math.max(0, p.rattleTimer - dt);
    }
    if (p.speechTimer > 0) {
      p.speechTimer = Math.max(0, p.speechTimer - dt);
      if (p.speechTimer === 0) {
        p.speechText = null;
      } else {
        anySpeaking = true;
      }
    }

    const playerNearCell =
      Math.abs(playerLx - cell.centerX) < 46 && playerLy >= sc(358) && playerLy <= sc(470);

    p.phaseTimer -= dt;

    if (p.phase === 'deep_inside') {
      p.grippingBars = false;
      const dx = p.targetOffsetX - p.offsetX;
      if (Math.abs(dx) > 0.8) {
        const step = Math.sign(dx) * Math.min(Math.abs(dx), 9 * dt);
        p.offsetX += step;
        p.facingX = Math.sign(dx);
        p.walkCycle += dt * 3.4;
      } else if (Math.random() < dt * 0.35) {
        p.targetOffsetX = -9 + Math.random() * 18;
      }

      if (p.phaseTimer <= 0 || (playerNearCell && p.phaseTimer < 5.0)) {
        p.phase = 'walking_to_bars';
        p.phaseTimer = 2.0;
        p.targetOffsetX = -6 + Math.random() * 12;
      }
    } else if (p.phase === 'walking_to_bars') {
      p.grippingBars = false;
      p.depth = Math.max(0, p.depth - dt * 0.72);
      const dx = p.targetOffsetX - p.offsetX;
      if (Math.abs(dx) > 0.5) {
        p.offsetX += Math.sign(dx) * Math.min(Math.abs(dx), 14 * dt);
      }
      p.walkCycle += dt * 5.2;
      p.facingX = playerLx < cell.centerX ? -1 : 1;

      if (p.depth <= 0.01) {
        p.depth = 0;
        p.phase = 'at_bars';
        p.grippingBars = true;
        p.phaseTimer = 4.6 + Math.random() * 3.8;
        if (p.pendingAmbientShout && !anySpeaking) {
          p.pendingAmbientShout = false;
          triggerPrisonerAmbientShout(state, i);
          anySpeaking = true;
        }
      }
    } else if (p.phase === 'at_bars') {
      p.depth = 0;
      p.grippingBars = true;
      p.facingX = playerLx < cell.centerX ? -1 : 1;

      if (p.phaseTimer <= 0 && !playerNearCell && p.speechTimer <= 0) {
        p.phase = 'walking_back';
        p.grippingBars = false;
        p.phaseTimer = 2.0;
        p.targetOffsetX = -10 + Math.random() * 20;
      }
    } else if (p.phase === 'walking_back') {
      p.grippingBars = false;
      p.depth = Math.min(0.9, p.depth + dt * 0.62);
      const dx = p.targetOffsetX - p.offsetX;
      if (Math.abs(dx) > 0.5) {
        p.offsetX += Math.sign(dx) * Math.min(Math.abs(dx), 12 * dt);
        p.facingX = Math.sign(dx);
      }
      p.walkCycle += dt * 4.4;

      if (p.depth >= 0.88) {
        p.depth = 0.88;
        p.phase = 'deep_inside';
        p.phaseTimer = 5.0 + Math.random() * 5.5;
      }
    }
  }

  // Periodic, non-repetitive ambient prisoner shouts (every ~7.5 to 13.5 seconds)
  if (!anySpeaking) {
    state.ambientSpeechCooldown -= dt;
    if (state.ambientSpeechCooldown <= 0) {
      const atBarsIndices: number[] = [];
      for (let i = 0; i < state.prisoners.length; i++) {
        if (state.prisoners[i].phase === 'at_bars' && i !== state.lastAmbientSpeakerIdx) {
          atBarsIndices.push(i);
        }
      }

      if (atBarsIndices.length > 0) {
        const chosen = atBarsIndices[Math.floor(Math.random() * atBarsIndices.length)];
        triggerPrisonerAmbientShout(state, chosen);
      } else {
        const candidates = state.prisoners
          .map((_, idx) => idx)
          .filter((idx) => idx !== state.lastAmbientSpeakerIdx);
        const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
        const p = state.prisoners[chosen];
        if (p.phase === 'at_bars') {
          triggerPrisonerAmbientShout(state, chosen);
        } else {
          p.phase = 'walking_to_bars';
          p.pendingAmbientShout = true;
          p.targetOffsetX = -5 + Math.random() * 10;
          state.ambientSpeechCooldown = 5.5;
        }
      }
    }
  }
}

function triggerPrisonerAmbientShout(
  state: CastleMausoleumRuntimeState,
  prisonerIndex: number
): void {
  const p = state.prisoners[prisonerIndex];
  if (!p) return;
  const line = p.ambientLines[p.ambientLineIndex % p.ambientLines.length];
  p.ambientLineIndex = (p.ambientLineIndex + 1) % p.ambientLines.length;
  p.speechText = line;
  p.speechTimer = 3.8;
  p.rattleTimer = 0.55;
  state.lastAmbientSpeakerIdx = prisonerIndex;
  state.ambientSpeechCooldown = 7.5 + Math.random() * 6.0;
}

export function getCastleMausoleumColliders(state: CastleMausoleumRuntimeState): Rect[] {
  const ox = CASTLE_MAUSOLEUM_MAP_X;
  const oy = CASTLE_MAUSOLEUM_MAP_Y;
  const doorPassable = state.playerCellDoorOpenAmount > 0.72 && !state.playerImprisoned;
  const wallBottom = sc(380);
  const cellBackY = sc(332);

  const rects: Rect[] = [
    // South & side outer dungeon boundaries
    { x: ox, y: oy + sc(522), w: CASTLE_MAUSOLEUM_MAP_W, h: 24 },
    { x: ox - 14, y: oy, w: 18, h: CASTLE_MAUSOLEUM_MAP_H },
    { x: ox + CASTLE_MAUSOLEUM_MAP_W - 6, y: oy, w: 20, h: CASTLE_MAUSOLEUM_MAP_H },
    // North dungeon wall from past the stair landing apron to left edge of Cell 3
    { x: ox + sc(244), y: oy, w: MAUSOLEUM_PLAYER_CELL.leftX + 4 - sc(244), h: wallBottom },
    // North dungeon wall from right edge of Cell 3 to east end (covers Cell 4 bars)
    {
      x: ox + MAUSOLEUM_PLAYER_CELL.rightX - 4,
      y: oy,
      w: CASTLE_MAUSOLEUM_MAP_W - (MAUSOLEUM_PLAYER_CELL.rightX - 4),
      h: wallBottom,
    },
    // Back wall of the protagonist's open cell interior
    {
      x: ox + MAUSOLEUM_PLAYER_CELL.leftX,
      y: oy,
      w: MAUSOLEUM_PLAYER_CELL.rightX - MAUSOLEUM_PLAYER_CELL.leftX,
      h: cellBackY,
    },
  ];

  // When the protagonist's cell door is closed (or player is locked inside), seal the iron bars
  if (!doorPassable) {
    rects.push({
      x: ox + MAUSOLEUM_PLAYER_CELL.leftX,
      y: oy + sc(366),
      w: MAUSOLEUM_PLAYER_CELL.rightX - MAUSOLEUM_PLAYER_CELL.leftX,
      h: 12,
    });
  }

  return rects;
}

export interface MausoleumStairStepResult {
  handled: boolean;
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  walkCycleRate: number;
  footstepInterval: number;
}

/**
 * Handles buttery-smooth 1D stepped traversal along the left stone staircase
 * when the player is on the steps or stepping onto the foot of the stairs.
 */
export function stepPlayerOnMausoleumStairs(
  worldX: number,
  worldY: number,
  moveDirX: number,
  moveDirY: number,
  baseSpeed: number,
  dt: number,
  state: CastleMausoleumRuntimeState
): MausoleumStairStepResult {
  if (state.playerImprisoned) {
    return {
      handled: false,
      x: worldX,
      y: worldY,
      facingX: moveDirX,
      facingY: moveDirY,
      walkCycleRate: 1,
      footstepInterval: 0.34,
    };
  }

  const lx = worldX - CASTLE_MAUSOLEUM_MAP_X;
  const ly = worldY - CASTLE_MAUSOLEUM_MAP_Y;

  const onStairs = isPlayerOnMausoleumStairs(lx, ly);
  const atFootEntering =
    !onStairs &&
    lx >= MAUSOLEUM_STAIR_BOTTOM_X - 18 &&
    lx <= MAUSOLEUM_STAIR_BOTTOM_X + 12 &&
    ly <= MAUSOLEUM_CORRIDOR_MIN_Y + 9 &&
    (moveDirY < -0.2 || (moveDirX < -0.35 && moveDirY <= 0.05 && ly <= MAUSOLEUM_CORRIDOR_MIN_Y + 3));

  if (!onStairs && !atFootEntering) {
    return {
      handled: false,
      x: worldX,
      y: worldY,
      facingX: moveDirX,
      facingY: moveDirY,
      walkCycleRate: 1,
      footstepInterval: 0.34,
    };
  }

  // Resolve intuitive directional intent along the staircase (-1 = climb up-left, +1 = descend down-right)
  let stairDir = 0;
  if (Math.abs(moveDirX) >= 0.15) {
    stairDir = moveDirX < 0 ? -1 : 1;
  } else if (Math.abs(moveDirY) >= 0.15) {
    stairDir = moveDirY < 0 ? -1 : 1;
  }

  // Deliberate, weighty stair pace (slightly slower climbing up than descending)
  const stairSpeed = baseSpeed * (stairDir < 0 ? 0.56 : 0.64);
  let nextLx = lx + stairDir * stairSpeed * dt;

  // Stepping cleanly off the bottom stone step onto the dungeon corridor floor
  if (nextLx > MAUSOLEUM_STAIR_BOTTOM_X + 2 && stairDir > 0) {
    const floorLx = nextLx;
    const floorLy = Math.max(MAUSOLEUM_CORRIDOR_MIN_Y, ly + stairSpeed * 0.45 * dt);
    return {
      handled: true,
      x: CASTLE_MAUSOLEUM_MAP_X + floorLx,
      y: CASTLE_MAUSOLEUM_MAP_Y + floorLy,
      facingX: 1,
      facingY: 0,
      walkCycleRate: 1.0,
      footstepInterval: 0.3,
    };
  }

  nextLx = Math.max(14, Math.min(MAUSOLEUM_STAIR_BOTTOM_X + 2, nextLx));
  const targetLy = getMausoleumStairCenterY(nextLx);
  // Smooth exponential elevation damping onto the exact stepped stone tread curve
  const damp = 1 - Math.exp(-28 * dt);
  const nextLy = ly + (targetLy - ly) * damp;

  return {
    handled: true,
    x: CASTLE_MAUSOLEUM_MAP_X + nextLx,
    y: CASTLE_MAUSOLEUM_MAP_Y + nextLy,
    facingX: stairDir !== 0 ? stairDir : -1,
    facingY: 0,
    // Slightly brisker step animation & rhythmic stone footfalls matching each tread
    walkCycleRate: stairDir < 0 ? 1.18 : 1.08,
    footstepInterval: stairDir < 0 ? 0.25 : 0.27,
  };
}

/**
 * Smoothly clamps the player within the Mausoleum's walkable stone floor,
 * diagonal stone staircase on the far left, and (when open) the protagonist's cell interior.
 */
export function clampCastleMausoleumPlayerPosition(
  worldX: number,
  worldY: number,
  _moveDirX: number,
  _moveDirY: number,
  state: CastleMausoleumRuntimeState
): { x: number; y: number } {
  let lx = worldX - CASTLE_MAUSOLEUM_MAP_X;
  let ly = worldY - CASTLE_MAUSOLEUM_MAP_Y;

  const doorOpen = state.playerCellDoorOpenAmount > 0.72;
  const inPlayerCellX =
    lx >= MAUSOLEUM_PLAYER_CELL.leftX + 8 && lx <= MAUSOLEUM_PLAYER_CELL.rightX - 8;

  // If the player is locked inside the cell (future cutscene state), confine strictly inside Cell 3
  if (state.playerImprisoned) {
    lx = Math.max(
      MAUSOLEUM_PLAYER_CELL.leftX + 10,
      Math.min(MAUSOLEUM_PLAYER_CELL.rightX - 10, lx)
    );
    ly = Math.max(sc(340), Math.min(sc(366), ly));
    return {
      x: CASTLE_MAUSOLEUM_MAP_X + lx,
      y: CASTLE_MAUSOLEUM_MAP_Y + ly,
    };
  }

  // Clamp outer horizontal & south limits
  lx = Math.max(14, Math.min(CASTLE_MAUSOLEUM_MAP_W - 15, lx));
  ly = Math.max(MAUSOLEUM_STAIR_TOP_Y - 2, Math.min(MAUSOLEUM_CORRIDOR_MAX_Y, ly));

  // Region A: Inside or stepping into the open protagonist cell (Cell 3)
  if (doorOpen && inPlayerCellX && ly < MAUSOLEUM_CORRIDOR_MIN_Y) {
    lx = Math.max(
      MAUSOLEUM_PLAYER_CELL.leftX + 10,
      Math.min(MAUSOLEUM_PLAYER_CELL.rightX - 10, lx)
    );
    ly = Math.max(sc(340), ly);
    return {
      x: CASTLE_MAUSOLEUM_MAP_X + lx,
      y: CASTLE_MAUSOLEUM_MAP_Y + ly,
    };
  }

  // Region B: On the left stone staircase -> lock cleanly to the exact stepped tread curve
  if (isPlayerOnMausoleumStairs(lx, ly)) {
    lx = Math.max(14, Math.min(MAUSOLEUM_STAIR_BOTTOM_X + 2, lx));
    ly = getMausoleumStairCenterY(lx);
    return {
      x: CASTLE_MAUSOLEUM_MAP_X + lx,
      y: CASTLE_MAUSOLEUM_MAP_Y + ly,
    };
  }

  // Region C: Main dungeon corridor stone floor
  ly = Math.max(MAUSOLEUM_CORRIDOR_MIN_Y, ly);
  return {
    x: CASTLE_MAUSOLEUM_MAP_X + lx,
    y: CASTLE_MAUSOLEUM_MAP_Y + ly,
  };
}

export function buildCastleMausoleumInteractables(
  state: CastleMausoleumRuntimeState
): Interactable[] {
  const ox = CASTLE_MAUSOLEUM_MAP_X;
  const oy = CASTLE_MAUSOLEUM_MAP_Y;
  const list: Interactable[] = [];

  // When imprisoned in the protagonist's cell, do NOT allow interacting with the cell door or outside exit
  if (state.playerImprisoned) {
    return list;
  }

  // Top-left stone archway staircase exit back up to Castle Hall East Wing
  list.push({
    id: 'mausoleum_exit_stairs',
    label: 'Subir ao Salão Principal',
    kind: 'mausoleum_exit',
    x: ox + 30,
    y: oy + MAUSOLEUM_STAIR_TOP_Y,
    radius: 28,
    hitBox: { x: ox + sc(8), y: oy + sc(145), w: sc(66), h: sc(118) },
    cueY: oy + sc(136),
  });

  // Interactable prompts for each of the 3 occupied prisoner cells
  for (const prisoner of state.prisoners) {
    const cell = MAUSOLEUM_CELLS[prisoner.cellIndex];
    list.push({
      id: prisoner.id,
      label: `Falar com ${prisoner.name}`,
      kind: 'mausoleum_prisoner',
      x: ox + cell.centerX,
      y: oy + sc(390),
      radius: 38,
      hitBox: {
        x: ox + cell.leftX,
        y: oy + cell.archTopY,
        w: cell.rightX - cell.leftX,
        h: cell.bottomY - cell.archTopY,
      },
      cueY: oy + cell.archTopY - 8,
    });
  }

  return list;
}
