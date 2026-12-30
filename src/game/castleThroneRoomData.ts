import { Interactable, Rect, Vec2 } from './types';

/**
 * Throne Room ("Sala do Rei") behind the Royal Blue Double Gate of the West Corridor.
 * Artwork image_74761ece.png is 1322x1190 (normalized 960x864), scaled by 0.64x -> 614x553
 * to match the exact human proportion of the West Corridor (614x346), protagonist (~44px),
 * throne chair (~70px), and Royal Guards (~46px).
 */
export const CASTLE_THRONE_ROOM_ART_SCALE = 0.64;
export const CASTLE_THRONE_ROOM_BASE_W = 960;
export const CASTLE_THRONE_ROOM_BASE_H = 864;
export const CASTLE_THRONE_ROOM_MAP_W = Math.round(
  CASTLE_THRONE_ROOM_BASE_W * CASTLE_THRONE_ROOM_ART_SCALE
); // 614
export const CASTLE_THRONE_ROOM_MAP_H = Math.round(
  CASTLE_THRONE_ROOM_BASE_H * CASTLE_THRONE_ROOM_ART_SCALE
); // 553

export const CASTLE_THRONE_ROOM_CENTER_X = 22400;
export const CASTLE_THRONE_ROOM_CENTER_Y = -900;
export const CASTLE_THRONE_ROOM_MAP_X =
  CASTLE_THRONE_ROOM_CENTER_X - CASTLE_THRONE_ROOM_MAP_W / 2; // 22093
export const CASTLE_THRONE_ROOM_MAP_Y =
  CASTLE_THRONE_ROOM_CENTER_Y - CASTLE_THRONE_ROOM_MAP_H / 2; // -1176.5

const S = CASTLE_THRONE_ROOM_ART_SCALE;
const sc = (v: number): number => Math.round(v * S * 10) / 10;

// South grand carpet entrance / exit aligned directly with the central royal blue carpet
export const THRONE_ROOM_CARPET_CENTER_LX = sc(479.5);
export const CASTLE_THRONE_ROOM_ENTRY_X = CASTLE_THRONE_ROOM_MAP_X + THRONE_ROOM_CARPET_CENTER_LX;
export const CASTLE_THRONE_ROOM_ENTRY_Y =
  CASTLE_THRONE_ROOM_MAP_Y + CASTLE_THRONE_ROOM_MAP_H - 10;
export const CASTLE_THRONE_ROOM_SPAWN_X = CASTLE_THRONE_ROOM_MAP_X + THRONE_ROOM_CARPET_CENTER_LX;
export const CASTLE_THRONE_ROOM_SPAWN_Y =
  CASTLE_THRONE_ROOM_MAP_Y + CASTLE_THRONE_ROOM_MAP_H - 44;

// Seated King anchor coordinates directly centered on the ornate golden throne cushion
export const THRONE_KING_LOCAL_X = sc(479.5);
export const THRONE_KING_SEAT_LOCAL_Y = sc(154);
export const THRONE_KING_FOOT_LOCAL_Y = sc(178);

// Elite Royal Champion / Supreme Commander standing prominently on the right side of the King's throne
export const THRONE_CHAMPION_LOCAL_X = sc(554);
export const THRONE_CHAMPION_LOCAL_Y = sc(212);
export const THRONE_CHAMPION_NAME = 'Comandante da Guarda Real';

// Prince Arthur standing symmetrically on the opposite (left) side of the King's throne
export const THRONE_PRINCE_LOCAL_X = sc(405);
export const THRONE_PRINCE_LOCAL_Y = sc(212);
export const THRONE_PRINCE_ENTRANCE_LOCAL_Y = sc(410);
export const THRONE_PRINCE_NAME = 'Príncipe Arthur';

export interface ThroneGuardDef {
  id: string;
  name: string;
  /** Local scaled coordinates (inside 614x553) for the guard's standing boots */
  lx: number;
  ly: number;
  facing: 'left' | 'right';
  officer: boolean;
}

/**
 * 8 Ceremonial Royal Guards (4 nicely spaced pairs) lined up along both sides
 * of the central blue royal carpet — dignified royal honor guard formation
 * without overcrowding the audience chamber.
 */
const RAW_THRONE_GUARDS: Array<{
  id: string;
  name: string;
  lx: number;
  ly: number;
  facing: 'left' | 'right';
  officer: boolean;
}> = [
  // Row 1 — Upper Dais Honor Officers (crimson pennants & gilded officer armor) flanking the royal steps
  {
    id: 'throne_guard_l0',
    name: 'Capitão da Guarda Real',
    lx: 368,
    ly: 296,
    facing: 'right',
    officer: true,
  },
  {
    id: 'throne_guard_r0',
    name: 'Oficial da Guarda Real',
    lx: 592,
    ly: 296,
    facing: 'left',
    officer: true,
  },
  // Row 2 — Upper-Mid Royal Carpet (flanking the central golden lion medallion)
  {
    id: 'throne_guard_l1',
    name: 'Guarda Real do Trono',
    lx: 368,
    ly: 434,
    facing: 'right',
    officer: false,
  },
  {
    id: 'throne_guard_r1',
    name: 'Guarda Real do Trono',
    lx: 592,
    ly: 434,
    facing: 'left',
    officer: false,
  },
  // Row 3 — Lower-Mid Royal Carpet
  {
    id: 'throne_guard_l2',
    name: 'Guarda Real do Trono',
    lx: 368,
    ly: 572,
    facing: 'right',
    officer: false,
  },
  {
    id: 'throne_guard_r2',
    name: 'Guarda Real do Trono',
    lx: 592,
    ly: 572,
    facing: 'left',
    officer: false,
  },
  // Row 4 — Southern Carpet Entrance Honor Guard
  {
    id: 'throne_guard_l3',
    name: 'Guarda Real da Entrada',
    lx: 368,
    ly: 710,
    facing: 'right',
    officer: false,
  },
  {
    id: 'throne_guard_r3',
    name: 'Guarda Real da Entrada',
    lx: 592,
    ly: 710,
    facing: 'left',
    officer: false,
  },
];

export const THRONE_ROOM_GUARDS: ThroneGuardDef[] = RAW_THRONE_GUARDS.map((g) => ({
  id: g.id,
  name: g.name,
  lx: sc(g.lx),
  ly: sc(g.ly),
  facing: g.facing,
  officer: g.officer,
}));

export const THRONE_KING_LINES: string[] = [
  'Aproxime-se, viajante. Poucos chegam até a Sala do Trono sob a escolta da minha guarda.',
  'O reino atravessa tempos inquietos... mas diante deste trono, a verdade sempre prevalece.',
  'Caminhe com cautela pelos corredores do castelo. Em breve terei um assunto importante a tratar com você.',
];

export const THRONE_CHAMPION_LINES: string[] = [
  'Nenhuma lâmina toca Sua Majestade enquanto eu respirar ao lado deste trono.',
  'Fale com clareza diante do Rei. Minha lança não tolera desrespeito nesta câmara.',
  'Comando a Guarda Real há vinte invernos. Se o Rei confiou em deixá-lo entrar, faça por merecer.',
];

export const THRONE_PRINCE_LINES: string[] = [
  'As profecias falam pouco... mas suas roupas e seu jeito lembram muito os irmãos Valdrek.',
  'Meu pai costuma ser duro, forasteiro. Mas se ele dispensou a guarda, é porque decidiu ouvi-lo.',
  'Permaneça atento nesta corte. Nem todo silêncio no castelo significa paz.',
];

export const THRONE_GUARD_LINES: string[] = [
  'Silêncio e respeito diante de Sua Majestade.',
  'Mantenha-se sobre o tapete real ao se aproximar do trono.',
  'A Guarda Real protege esta sala dia e noite.',
  'Sua Majestade observa cada passo dado nesta câmara.',
];

/** Exact flickering light sources: 4 wall torches + 2 standing golden floor braziers */
export const THRONE_ROOM_FLAMES: Array<{
  lx: number;
  ly: number;
  radius: number;
  phase: number;
  isBrazier: boolean;
}> = [
  // 4 wall torches along the north masonry wall
  { lx: sc(23), ly: sc(96), radius: sc(54), phase: 0.3, isBrazier: false },
  { lx: sc(368), ly: sc(90), radius: sc(58), phase: 1.5, isBrazier: false },
  { lx: sc(590), ly: sc(90), radius: sc(58), phase: 2.8, isBrazier: false },
  { lx: sc(935), ly: sc(96), radius: sc(54), phase: 4.1, isBrazier: false },
  // 2 standing golden floor fire braziers
  { lx: sc(205), ly: sc(344), radius: sc(74), phase: 2.1, isBrazier: true },
  { lx: sc(754), ly: sc(343), radius: sc(74), phase: 5.2, isBrazier: true },
];

export type ThroneGuardMotionState =
  | 'standing'
  | 'kneeling'
  | 'rising'
  | 'exiting'
  | 'gone';

export interface ThroneGuardRuntimeState {
  id: string;
  lx: number;
  ly: number;
  facing: 'left' | 'right' | 'down';
  kneelAmount: number;
  state: ThroneGuardMotionState;
  stateTimer: number;
  walkCycle: number;
  exitDelay: number;
}

export interface CastleThroneRoomRuntimeState {
  kingSpeechText: string | null;
  kingSpeechTimer: number;
  kingLineIndex: number;
  championSpeechText: string | null;
  championSpeechTimer: number;
  championLineIndex: number;
  princeVisible: boolean;
  princeLx: number;
  princeLy: number;
  princeFacing: 'left' | 'right';
  princeWalkCycle: number;
  princeIsMoving: boolean;
  princeIsSpeaking: boolean;
  princeSpeechText: string | null;
  princeSpeechTimer: number;
  princeLineIndex: number;
  activeGuardSpeakerId: string | null;
  guardSpeechText: string | null;
  guardSpeechTimer: number;
  guardLineIndex: number;
  guardsDismissed: boolean;
  guardDismissSeqActive: boolean;
  guardRuntime: ThroneGuardRuntimeState[];
}

function createInitialGuardRuntime(): ThroneGuardRuntimeState[] {
  // Bottom row (index 6,7) exits first, then moving cleanly up to the dais officers (index 0,1)
  return THRONE_ROOM_GUARDS.map((g, idx) => {
    const rowFromNorth = Math.floor(idx / 2); // 0..3
    const rowFromSouth = 3 - rowFromNorth; // 3..0
    return {
      id: g.id,
      lx: g.lx,
      ly: g.ly,
      facing: g.facing,
      kneelAmount: 0,
      state: 'standing',
      stateTimer: 0,
      walkCycle: 0,
      exitDelay: rowFromSouth * 0.22,
    };
  });
}

export function createInitialCastleThroneRoomState(): CastleThroneRoomRuntimeState {
  return {
    kingSpeechText: null,
    kingSpeechTimer: 0,
    kingLineIndex: 0,
    championSpeechText: null,
    championSpeechTimer: 0,
    championLineIndex: 0,
    princeVisible: false,
    princeLx: THRONE_PRINCE_LOCAL_X,
    princeLy: THRONE_PRINCE_ENTRANCE_LOCAL_Y,
    princeFacing: 'right',
    princeWalkCycle: 0,
    princeIsMoving: false,
    princeIsSpeaking: false,
    princeSpeechText: null,
    princeSpeechTimer: 0,
    princeLineIndex: 0,
    activeGuardSpeakerId: null,
    guardSpeechText: null,
    guardSpeechTimer: 0,
    guardLineIndex: 0,
    guardsDismissed: false,
    guardDismissSeqActive: false,
    guardRuntime: createInitialGuardRuntime(),
  };
}

export function startThroneGuardsDismissal(state: CastleThroneRoomRuntimeState): void {
  if (state.guardsDismissed || state.guardDismissSeqActive) return;
  state.guardDismissSeqActive = true;
  state.activeGuardSpeakerId = null;
  state.guardSpeechText = null;
  state.guardSpeechTimer = 0;
  for (const gr of state.guardRuntime) {
    if (gr.state === 'standing') {
      gr.state = 'kneeling';
      gr.stateTimer = 0;
    }
  }
}

export function setThronePostAudienceState(state: CastleThroneRoomRuntimeState): void {
  state.princeVisible = true;
  state.princeLx = THRONE_PRINCE_LOCAL_X;
  state.princeLy = THRONE_PRINCE_LOCAL_Y;
  state.princeFacing = 'right';
  state.princeIsMoving = false;
  state.princeIsSpeaking = false;
  state.guardsDismissed = true;
  state.guardDismissSeqActive = false;
  for (const gr of state.guardRuntime) {
    gr.state = 'gone';
    gr.kneelAmount = 0;
  }
}

export function updateCastleThroneRoomState(
  state: CastleThroneRoomRuntimeState,
  dt: number
): void {
  if (state.kingSpeechTimer > 0) {
    state.kingSpeechTimer = Math.max(0, state.kingSpeechTimer - dt);
    if (state.kingSpeechTimer === 0) {
      state.kingSpeechText = null;
    }
  }
  if (state.championSpeechTimer > 0) {
    state.championSpeechTimer = Math.max(0, state.championSpeechTimer - dt);
    if (state.championSpeechTimer === 0) {
      state.championSpeechText = null;
    }
  }
  if (state.princeSpeechTimer > 0) {
    state.princeSpeechTimer = Math.max(0, state.princeSpeechTimer - dt);
    if (state.princeSpeechTimer === 0) {
      state.princeSpeechText = null;
    }
  }
  if (state.guardSpeechTimer > 0) {
    state.guardSpeechTimer = Math.max(0, state.guardSpeechTimer - dt);
    if (state.guardSpeechTimer === 0) {
      state.guardSpeechText = null;
      state.activeGuardSpeakerId = null;
    }
  }

  // Update lined-up Royal Guards kneeling in veneration, rising, and marching out of the hall
  if (state.guardDismissSeqActive) {
    let anyActive = false;
    const exitBottomY = CASTLE_THRONE_ROOM_MAP_H + 34;

    for (const gr of state.guardRuntime) {
      if (gr.state === 'gone') continue;
      anyActive = true;
      gr.stateTimer += dt;

      if (gr.state === 'kneeling') {
        gr.kneelAmount = Math.min(1, gr.stateTimer / 0.46);
        if (gr.stateTimer >= 1.65 + gr.exitDelay) {
          gr.state = 'rising';
          gr.stateTimer = 0;
        }
      } else if (gr.state === 'rising') {
        gr.kneelAmount = Math.max(0, 1 - gr.stateTimer / 0.34);
        if (gr.stateTimer >= 0.38) {
          gr.kneelAmount = 0;
          gr.state = 'exiting';
          gr.stateTimer = 0;
          gr.facing = 'down';
        }
      } else if (gr.state === 'exiting') {
        gr.facing = 'down';
        gr.walkCycle += dt * 1.48;
        gr.ly += 108 * dt;
        // Guide gently onto the outer lanes of the royal blue carpet exit without clipping Lucas
        const targetExitX =
          gr.lx < THRONE_ROOM_CARPET_CENTER_LX
            ? THRONE_ROOM_CARPET_CENTER_LX - 26
            : THRONE_ROOM_CARPET_CENTER_LX + 26;
        gr.lx += (targetExitX - gr.lx) * Math.min(1, dt * 1.4);
        if (gr.ly >= exitBottomY) {
          gr.state = 'gone';
        }
      }
    }

    if (!anyActive) {
      state.guardDismissSeqActive = false;
      state.guardsDismissed = true;
    }
  }
}

export function getCastleThroneRoomColliders(state?: CastleThroneRoomRuntimeState): Rect[] {
  const ox = CASTLE_THRONE_ROOM_MAP_X;
  const oy = CASTLE_THRONE_ROOM_MAP_Y;

  const rects: Rect[] = [
    // Throne dais front stone steps (keeps player right in front of the royal dais)
    { x: ox + sc(356), y: oy + sc(184), w: sc(248), h: sc(34) },
    // North wall potted flower barrels
    { x: ox + sc(48), y: oy + sc(172), w: sc(44), h: sc(26) },
    { x: ox + sc(218), y: oy + sc(172), w: sc(44), h: sc(26) },
    { x: ox + sc(696), y: oy + sc(172), w: sc(44), h: sc(26) },
    { x: ox + sc(868), y: oy + sc(172), w: sc(44), h: sc(26) },
    // Left & right golden lion statue stone pedestals
    { x: ox + sc(76), y: oy + sc(262), w: sc(86), h: sc(124) },
    { x: ox + sc(798), y: oy + sc(262), w: sc(86), h: sc(124) },
    // Left & right standing golden floor braziers
    { x: ox + sc(184), y: oy + sc(354), w: sc(44), h: sc(50) },
    { x: ox + sc(732), y: oy + sc(354), w: sc(44), h: sc(50) },
    // Left & right ornate wooden side cabinets
    { x: ox + sc(32), y: oy + sc(464), w: sc(190), h: sc(90) },
    { x: ox + sc(738), y: oy + sc(464), w: sc(190), h: sc(90) },
  ];

  // Solid standing footprint for the Royal Champion on the right side of the King's dais
  rects.push({
    x: ox + THRONE_CHAMPION_LOCAL_X - 11,
    y: oy + THRONE_CHAMPION_LOCAL_Y - 10,
    w: 22,
    h: 13,
  });

  // Solid standing footprint for Prince Arthur on the opposite (left) side of the King's dais
  if (state?.princeVisible) {
    rects.push({
      x: ox + state.princeLx - 10,
      y: oy + state.princeLy - 9,
      w: 20,
      h: 12,
    });
  }

  // Solid standing footprints for ceremonial Royal Guards still standing in the chamber
  if (!state?.guardsDismissed && !state?.guardDismissSeqActive) {
    for (let i = 0; i < THRONE_ROOM_GUARDS.length; i++) {
      const g = THRONE_ROOM_GUARDS[i];
      const gr = state?.guardRuntime[i];
      if (gr && gr.state !== 'standing') continue;
      rects.push({
        x: ox + g.lx - 9,
        y: oy + g.ly - 8,
        w: 18,
        h: 11,
      });
    }
  }

  return rects;
}

export function clampCastleThroneRoomPlayerPosition(worldX: number, worldY: number): Vec2 {
  let lx = worldX - CASTLE_THRONE_ROOM_MAP_X;
  let ly = worldY - CASTLE_THRONE_ROOM_MAP_Y;

  const minX = sc(28);
  const maxX = CASTLE_THRONE_ROOM_MAP_W - sc(28);
  const minY = sc(198);
  const maxMainY = CASTLE_THRONE_ROOM_MAP_H - 18;
  // Allow walking onto the bottom carpet exit threshold
  const inSouthCarpetExit = lx >= sc(426) && lx <= sc(532);
  const maxY = inSouthCarpetExit ? CASTLE_THRONE_ROOM_MAP_H - 6 : maxMainY;

  lx = Math.max(minX, Math.min(maxX, lx));
  ly = Math.max(minY, Math.min(maxY, ly));

  if (ly > maxMainY) {
    lx = Math.max(sc(426), Math.min(sc(532), lx));
  }

  return {
    x: CASTLE_THRONE_ROOM_MAP_X + lx,
    y: CASTLE_THRONE_ROOM_MAP_Y + ly,
  };
}

export function buildCastleThroneRoomInteractables(
  state?: CastleThroneRoomRuntimeState
): Interactable[] {
  const ox = CASTLE_THRONE_ROOM_MAP_X;
  const oy = CASTLE_THRONE_ROOM_MAP_Y;
  const list: Interactable[] = [];

  // Seated King on the Throne (interactable from the base of the royal dais steps)
  list.push({
    id: 'throne_king',
    label: 'Falar com o Rei',
    kind: 'throne_king',
    x: ox + THRONE_KING_LOCAL_X,
    y: oy + sc(226),
    radius: 48,
    hitBox: {
      x: ox + sc(434),
      y: oy + sc(76),
      w: sc(92),
      h: sc(126),
    },
    cueX: ox + THRONE_KING_LOCAL_X,
    cueY: oy + sc(90),
  });

  // Elite Royal Champion standing right beside the King's right side
  const champX = ox + THRONE_CHAMPION_LOCAL_X;
  const champY = oy + THRONE_CHAMPION_LOCAL_Y;
  list.push({
    id: 'throne_champion',
    label: `Falar com ${THRONE_CHAMPION_NAME}`,
    kind: 'throne_champion',
    x: champX + 4,
    y: champY + 8,
    radius: 36,
    hitBox: {
      x: champX - 18,
      y: champY - 56,
      w: 36,
      h: 60,
    },
    cueX: champX + 6,
    cueY: champY - 58,
  });

  // Prince Arthur standing on the opposite (left) side of the King's throne
  if (state?.princeVisible) {
    const princeX = ox + state.princeLx;
    const princeY = oy + state.princeLy;
    list.push({
      id: 'throne_prince',
      label: `Falar com ${THRONE_PRINCE_NAME}`,
      kind: 'throne_prince',
      x: princeX - 4,
      y: princeY + 8,
      radius: 36,
      hitBox: {
        x: princeX - 18,
        y: princeY - 54,
        w: 36,
        h: 58,
      },
      cueX: princeX - 4,
      cueY: princeY - 56,
    });
  }

  // Ceremonial Royal Guards flanking the carpet (removed once dismissed by the King)
  if (!state?.guardsDismissed && !state?.guardDismissSeqActive) {
    for (let i = 0; i < THRONE_ROOM_GUARDS.length; i++) {
      const g = THRONE_ROOM_GUARDS[i];
      const gr = state?.guardRuntime[i];
      if (gr && gr.state !== 'standing') continue;
      const gx = ox + g.lx;
      const gy = oy + g.ly;
      list.push({
        id: g.id,
        label: `Falar com ${g.name}`,
        kind: 'throne_guard',
        x: gx,
        y: gy - 4,
        radius: 34,
        hitBox: { x: gx - 14, y: gy - 42, w: 28, h: 46 },
        cueX: gx + (g.facing === 'right' ? -10 : 10),
        cueY: gy - 46,
      });
    }
  }

  // South exit along the royal blue carpet back to the West Corridor
  list.push({
    id: 'throne_room_exit_south',
    label: 'Voltar ao Corredor Oeste',
    kind: 'throne_room_exit',
    x: ox + THRONE_ROOM_CARPET_CENTER_LX,
    y: oy + CASTLE_THRONE_ROOM_MAP_H - 14,
    radius: 36,
    hitBox: {
      x: ox + sc(432),
      y: oy + CASTLE_THRONE_ROOM_MAP_H - 28,
      w: sc(96),
      h: 28,
    },
    cueX: ox + THRONE_ROOM_CARPET_CENTER_LX,
    cueY: oy + CASTLE_THRONE_ROOM_MAP_H - 36,
  });

  return list;
}
