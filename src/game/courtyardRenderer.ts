import {
  drawDetailedArcherGuard,
  drawDetailedChatGuard,
  drawDetailedSwordGuard,
  SwordFighterPose,
} from './courtyardSprites';
import {
  CASTLE_COURTYARD_MAP_H,
  CASTLE_COURTYARD_MAP_W,
  CASTLE_COURTYARD_MAP_X,
  CASTLE_COURTYARD_MAP_Y,
} from './plazaData';
import type { PlazaRenderParams } from './plazaRenderer';

const CASTLE_COURTYARD_URL = '/assets/aistudio/Sal_o_de_Treinamento_do_Castelo_fp_6274d50e.png';

const MX = CASTLE_COURTYARD_MAP_X;
const MY = CASTLE_COURTYARD_MAP_Y;

type Poly2D = Array<[number, number]>;

/** Shift a local (0..960, 0..540) polygon into world coordinates */
function toWorldPoly(localPoly: Poly2D): Poly2D {
  return localPoly.map(([x, y]) => [MX + x, MY + y]);
}

function tracePolyPath(ctx: CanvasRenderingContext2D, poly: Poly2D, scaleX = 1, scaleY = 1): void {
  ctx.beginPath();
  ctx.moveTo(poly[0][0] * scaleX, poly[0][1] * scaleY);
  for (let i = 1; i < poly.length; i++) {
    ctx.lineTo(poly[i][0] * scaleX, poly[i][1] * scaleY);
  }
  ctx.closePath();
}

function clipPoly(ctx: CanvasRenderingContext2D, poly: Poly2D): void {
  tracePolyPath(ctx, poly, 1, 1);
  ctx.clip();
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

// ============================================================================
// Pixel-exact local silhouettes (960x540 space) for the 4 animated training props
// Extracted cleanly onto transparent sprites so recoil animation & player depth
// occlusion follow the exact drawing contours with ZERO rectangular margins.
// ============================================================================
const LEFT_DUMMY_LOCAL_POLY: Poly2D = [
  [171, 238],
  [178, 238],
  [182, 241],
  [183, 246],
  [182, 251],
  [179, 254],
  [188, 254],
  [192, 257],
  [192, 261],
  [188, 263],
  [184, 263],
  [184, 275],
  [180, 278],
  [177, 279],
  [177, 285],
  [182, 287],
  [183, 291],
  [179, 293],
  [175, 291],
  [173, 291],
  [169, 293],
  [166, 290],
  [168, 286],
  [171, 285],
  [171, 279],
  [167, 277],
  [165, 274],
  [164, 263],
  [159, 263],
  [156, 261],
  [156, 257],
  [159, 254],
  [169, 254],
  [166, 251],
  [165, 246],
  [166, 241],
];

const RIGHT_DUMMY_LOCAL_POLY: Poly2D = [
  [715, 226],
  [722, 226],
  [726, 229],
  [727, 235],
  [725, 239],
  [723, 241],
  [733, 241],
  [737, 244],
  [737, 248],
  [733, 250],
  [728, 250],
  [728, 261],
  [724, 264],
  [721, 265],
  [721, 272],
  [727, 274],
  [728, 278],
  [724, 280],
  [719, 277],
  [716, 277],
  [711, 280],
  [708, 277],
  [710, 273],
  [715, 272],
  [715, 265],
  [712, 263],
  [709, 260],
  [709, 250],
  [704, 250],
  [700, 247],
  [700, 243],
  [704, 240],
  [713, 240],
  [711, 238],
  [710, 233],
  [711, 229],
];

const LEFT_TARGET_LOCAL_POLY: Poly2D = [
  [240, 225],
  [246, 225],
  [247, 232],
  [252, 233],
  [257, 229],
  [260, 232],
  [256, 237],
  [259, 242],
  [260, 248],
  [259, 254],
  [255, 259],
  [252, 262],
  [258, 273],
  [255, 277],
  [251, 276],
  [246, 264],
  [245, 270],
  [240, 270],
  [239, 264],
  [234, 264],
  [231, 275],
  [226, 275],
  [225, 271],
  [231, 261],
  [228, 258],
  [226, 252],
  [226, 245],
  [228, 239],
  [230, 236],
  [226, 232],
  [229, 229],
  [234, 233],
  [239, 232],
];

const RIGHT_TARGET_LOCAL_POLY: Poly2D = [
  [787, 240],
  [793, 240],
  [794, 248],
  [799, 250],
  [804, 248],
  [807, 252],
  [803, 256],
  [806, 261],
  [807, 267],
  [805, 273],
  [802, 278],
  [799, 280],
  [804, 289],
  [801, 293],
  [797, 292],
  [793, 281],
  [792, 287],
  [787, 287],
  [786, 281],
  [781, 281],
  [778, 291],
  [773, 291],
  [772, 287],
  [777, 278],
  [774, 273],
  [773, 266],
  [773, 260],
  [776, 255],
  [773, 251],
  [776, 248],
  [781, 250],
  [786, 248],
];

interface ExtractedPropSprite {
  canvas: HTMLCanvasElement;
  worldX: number;
  worldY: number;
  worldW: number;
  worldH: number;
  pivotX: number;
  pivotY: number;
  sortY: number;
}

interface CourtyardCleanAssets {
  cleanPlate: HTMLCanvasElement;
  leftDummy: ExtractedPropSprite;
  rightDummy: ExtractedPropSprite;
  leftTarget: ExtractedPropSprite;
  rightTarget: ExtractedPropSprite;
}

let cachedCourtyardImage: HTMLImageElement | null = null;
let courtyardImageReady = false;
let cachedCleanAssets: CourtyardCleanAssets | null = null;

function extractMaskedPropSprite(
  srcImg: HTMLImageElement,
  scaleX: number,
  scaleY: number,
  localPoly: Poly2D,
  pivotLocalX: number,
  pivotLocalY: number,
  sortLocalY: number
): ExtractedPropSprite {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of localPoly) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const pad = 1;
  const lx = Math.floor(minX - pad);
  const ly = Math.floor(minY - pad);
  const lw = Math.ceil(maxX - minX + pad * 2);
  const lh = Math.ceil(maxY - minY + pad * 2);

  const cw = Math.max(1, Math.round(lw * scaleX));
  const ch = Math.max(1, Math.round(lh * scaleY));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo((localPoly[0][0] - lx) * scaleX, (localPoly[0][1] - ly) * scaleY);
    for (let i = 1; i < localPoly.length; i++) {
      ctx.lineTo((localPoly[i][0] - lx) * scaleX, (localPoly[i][1] - ly) * scaleY);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      srcImg,
      lx * scaleX,
      ly * scaleY,
      lw * scaleX,
      lh * scaleY,
      0,
      0,
      cw,
      ch
    );
    ctx.restore();
  }

  return {
    canvas,
    worldX: MX + lx,
    worldY: MY + ly,
    worldW: lw,
    worldH: lh,
    pivotX: MX + pivotLocalX,
    pivotY: MY + pivotLocalY,
    sortY: MY + sortLocalY,
  };
}

/** Expand a local silhouette slightly outward by `px` pixels to remove any 1px anti-aliased dark outline fringe on the clean base plate */
function expandPolyOutward(poly: Poly2D, px: number): Poly2D {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of poly) {
    cx += x;
    cy += y;
  }
  cx /= poly.length;
  cy /= poly.length;
  return poly.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return [x + (dx / len) * px, y + (dy / len) * px];
  });
}

/**
 * Erase ONLY the exact silhouette of an animated prop from the base plate by cloning clean
 * horizontal-matched dirt/stone strips from immediately beside the prop (preserving the crisp
 * brick-to-dirt seam at y=238 and the painted ground contact shadow around the base).
 */
function erasePropSilhouetteOnPlate(
  ctx: CanvasRenderingContext2D,
  srcImg: HTMLImageElement,
  scaleX: number,
  scaleY: number,
  localPoly: Poly2D,
  donorLocalX: number
): void {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of localPoly) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const expandedPoly = expandPolyOutward(localPoly, 1.35);
  const lw = Math.ceil(maxX - minX) + 6;
  const lh = Math.ceil(maxY - minY) + 6;
  const dx = Math.floor(minX) - 3;
  const dy = Math.floor(minY) - 3;

  ctx.save();
  tracePolyPath(ctx, expandedPoly, scaleX, scaleY);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  // Tile narrow 24px clean adjacent strip horizontally across the exact masked silhouette
  const stripW = 24;
  for (let ox = 0; ox < lw; ox += stripW) {
    const wPart = Math.min(stripW, lw - ox);
    ctx.drawImage(
      srcImg,
      donorLocalX * scaleX,
      dy * scaleY,
      wPart * scaleX,
      lh * scaleY,
      (dx + ox) * scaleX,
      dy * scaleY,
      wPart * scaleX,
      lh * scaleY
    );
  }
  ctx.restore();
}

function buildCourtyardCleanAssets(img: HTMLImageElement): CourtyardCleanAssets {
  const natW = img.naturalWidth || 1672;
  const natH = img.naturalHeight || 941;
  const scaleX = natW / CASTLE_COURTYARD_MAP_W;
  const scaleY = natH / CASTLE_COURTYARD_MAP_H;

  // 1. Extract pixel-exact transparent cutouts for all 4 animated training props
  const leftDummy = extractMaskedPropSprite(img, scaleX, scaleY, LEFT_DUMMY_LOCAL_POLY, 174, 289, 288);
  const rightDummy = extractMaskedPropSprite(img, scaleX, scaleY, RIGHT_DUMMY_LOCAL_POLY, 718, 276, 276);
  const leftTarget = extractMaskedPropSprite(img, scaleX, scaleY, LEFT_TARGET_LOCAL_POLY, 242, 272, 274);
  const rightTarget = extractMaskedPropSprite(img, scaleX, scaleY, RIGHT_TARGET_LOCAL_POLY, 789, 288, 290);

  // 2. Build clean base plate where the 4 animated props are cleanly patched with matching dirt/bricks
  const cleanPlate = document.createElement('canvas');
  cleanPlate.width = natW;
  cleanPlate.height = natH;
  const ctx = cleanPlate.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, natW, natH);

    // Donor strips sit at the exact same Y coordinates in open dirt/stone immediately adjacent to each prop
    erasePropSilhouetteOnPlate(ctx, img, scaleX, scaleY, LEFT_DUMMY_LOCAL_POLY, 196);
    erasePropSilhouetteOnPlate(ctx, img, scaleX, scaleY, LEFT_TARGET_LOCAL_POLY, 196);
    erasePropSilhouetteOnPlate(ctx, img, scaleX, scaleY, RIGHT_DUMMY_LOCAL_POLY, 740);
    erasePropSilhouetteOnPlate(ctx, img, scaleX, scaleY, RIGHT_TARGET_LOCAL_POLY, 740);
  }

  return {
    cleanPlate,
    leftDummy,
    rightDummy,
    leftTarget,
    rightTarget,
  };
}

function getCourtyardAssets(): { img: HTMLImageElement; clean: CourtyardCleanAssets | null } | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedCourtyardImage) {
    const img = new Image();
    img.onload = () => {
      courtyardImageReady = true;
      if (typeof document !== 'undefined') {
        cachedCleanAssets = buildCourtyardCleanAssets(img);
      }
    };
    img.src = CASTLE_COURTYARD_URL;
    cachedCourtyardImage = img;
    if (img.complete && img.naturalWidth > 0) {
      courtyardImageReady = true;
      if (typeof document !== 'undefined') {
        cachedCleanAssets = buildCourtyardCleanAssets(img);
      }
    }
  } else if (courtyardImageReady && !cachedCleanAssets && typeof document !== 'undefined') {
    cachedCleanAssets = buildCourtyardCleanAssets(cachedCourtyardImage);
  }
  return courtyardImageReady && cachedCourtyardImage
    ? { img: cachedCourtyardImage, clean: cachedCleanAssets }
    : null;
}

export function preloadCourtyardAssets(): void {
  if (typeof Image === 'undefined') return;
  getCourtyardAssets();
}

// Lower moat arch water polygons (keeps bridge stone piers & parapet walls crisp)
const COURTYARD_MOAT_LEFT_POLYS: Poly2D[] = [
  toWorldPoly([
    [0, 510],
    [74, 510],
    [86, 486],
    [118, 474],
    [150, 486],
    [162, 510],
    [368, 510],
    [368, 540],
    [0, 540],
  ]),
];

const COURTYARD_MOAT_RIGHT_POLYS: Poly2D[] = [
  toWorldPoly([
    [592, 510],
    [798, 510],
    [810, 486],
    [842, 474],
    [874, 486],
    [886, 510],
    [960, 510],
    [960, 540],
    [592, 540],
  ]),
];

// ============================================================================
// Form-fitting 2.5D static prop silhouettes (zero square margins anywhere!)
// ============================================================================
interface CourtyardOccluder {
  id: string;
  sortY: number;
  poly: Poly2D;
}

const COURTYARD_STATIC_OCCLUDERS: CourtyardOccluder[] = [
  {
    id: 'left_weapon_rack',
    sortY: MY + 266,
    poly: toWorldPoly([
      [104, 211],
      [108, 211],
      [110, 223],
      [115, 223],
      [116, 211],
      [120, 211],
      [121, 223],
      [126, 223],
      [127, 211],
      [131, 211],
      [132, 223],
      [142, 224],
      [142, 266],
      [134, 266],
      [134, 260],
      [99, 260],
      [99, 266],
      [91, 266],
      [91, 224],
      [103, 223],
    ]),
  },
  {
    id: 'left_barrel',
    sortY: MY + 365,
    poly: toWorldPoly([
      [96, 319],
      [108, 319],
      [115, 324],
      [119, 336],
      [119, 350],
      [114, 361],
      [107, 367],
      [96, 367],
      [89, 361],
      [84, 350],
      [84, 336],
      [88, 324],
    ]),
  },
  {
    id: 'left_tent',
    sortY: MY + 396,
    poly: toWorldPoly([
      [42, 275],
      [47, 278],
      [53, 294],
      [72, 305],
      [86, 316],
      [87, 336],
      [82, 344],
      [82, 398],
      [28, 398],
      [28, 294],
      [38, 286],
    ]),
  },
  {
    id: 'right_weapon_rack',
    sortY: MY + 266,
    poly: toWorldPoly([
      [836, 211],
      [840, 211],
      [841, 223],
      [846, 223],
      [847, 211],
      [851, 211],
      [852, 223],
      [857, 223],
      [858, 211],
      [862, 211],
      [863, 223],
      [873, 224],
      [873, 266],
      [865, 266],
      [865, 260],
      [831, 260],
      [831, 266],
      [823, 266],
      [823, 224],
      [835, 223],
    ]),
  },
  {
    id: 'right_barrel',
    sortY: MY + 365,
    poly: toWorldPoly([
      [854, 320],
      [866, 320],
      [873, 325],
      [877, 337],
      [877, 351],
      [872, 362],
      [865, 367],
      [854, 367],
      [847, 362],
      [842, 351],
      [842, 337],
      [846, 325],
    ]),
  },
  {
    id: 'right_tent',
    sortY: MY + 396,
    poly: toWorldPoly([
      [917, 275],
      [923, 286],
      [932, 294],
      [932, 398],
      [878, 398],
      [878, 344],
      [873, 336],
      [874, 316],
      [888, 305],
      [907, 294],
      [913, 278],
    ]),
  },
  // Split lower bridgehead banner vs stone lantern so open bricks between them NEVER clip the player!
  {
    id: 'south_left_banner',
    sortY: MY + 446,
    poly: toWorldPoly([
      [323, 369],
      [329, 369],
      [330, 387],
      [357, 388],
      [357, 395],
      [345, 396],
      [345, 444],
      [326, 453],
      [307, 444],
      [307, 396],
      [295, 395],
      [295, 388],
      [322, 387],
    ]),
  },
  {
    id: 'south_left_lantern',
    sortY: MY + 446,
    poly: toWorldPoly([
      [383, 405],
      [391, 405],
      [399, 415],
      [402, 434],
      [405, 448],
      [369, 448],
      [372, 434],
      [375, 415],
    ]),
  },
  {
    id: 'south_right_lantern',
    sortY: MY + 446,
    poly: toWorldPoly([
      [568, 405],
      [576, 405],
      [584, 415],
      [587, 434],
      [590, 448],
      [554, 448],
      [557, 434],
      [560, 415],
    ]),
  },
  {
    id: 'south_right_banner',
    sortY: MY + 446,
    poly: toWorldPoly([
      [631, 369],
      [637, 369],
      [638, 387],
      [665, 388],
      [665, 395],
      [653, 396],
      [653, 444],
      [634, 453],
      [615, 444],
      [615, 396],
      [603, 395],
      [603, 388],
      [630, 387],
    ]),
  },
];

interface GuardSpeechBubble {
  x: number;
  y: number;
  text: string;
  alpha: number;
}

interface DialogueLineSpec {
  speaker: 'left' | 'right';
  start: number;
  end: number;
  text: string;
}

const UPPER_LEFT_CHAT_CYCLE = 16.0;
const UPPER_LEFT_CHAT_LINES: DialogueLineSpec[] = [
  { speaker: 'left', start: 0.6, end: 3.3, text: 'O capitão passa hoje?' },
  { speaker: 'right', start: 3.8, end: 6.5, text: 'Antes do anoitecer.' },
  { speaker: 'left', start: 7.1, end: 9.7, text: 'Melhor manter a postura.' },
  { speaker: 'right', start: 10.2, end: 12.4, text: 'Firme na guarda!' },
];

const LOWER_RIGHT_CHAT_CYCLE = 17.5;
const LOWER_RIGHT_CHAT_LINES: DialogueLineSpec[] = [
  { speaker: 'left', start: 0.8, end: 3.5, text: 'Boa mira do arqueiro.' },
  { speaker: 'right', start: 4.1, end: 6.8, text: 'Quase acertou o centro!' },
  { speaker: 'left', start: 7.5, end: 10.2, text: 'Tudo calmo na ponte?' },
  { speaker: 'right', start: 10.7, end: 13.3, text: 'Só um viajante entrou.' },
];

const SPARRING_CALLOUT_CYCLE = 12.5;
const SPARRING_CALLOUT_LINES: DialogueLineSpec[] = [
  { speaker: 'left', start: 1.4, end: 3.1, text: 'Guarda alta!' },
  { speaker: 'right', start: 7.4, end: 9.1, text: 'Boa defesa!' },
];

function evaluateDialogueLine(
  time: number,
  offset: number,
  cycle: number,
  lines: DialogueLineSpec[]
): { speaker: 'left' | 'right'; text: string; alpha: number } | null {
  const t = (time + offset) % cycle;
  for (const line of lines) {
    if (t >= line.start && t <= line.end) {
      const fadeIn = Math.min(1, (t - line.start) / 0.28);
      const fadeOut = Math.min(1, (line.end - t) / 0.28);
      return {
        speaker: line.speaker,
        text: line.text,
        alpha: Math.min(fadeIn, fadeOut),
      };
    }
  }
  return null;
}

/** Smooth continuous sword duel choreography where both blades genuinely cross & clang steel-to-steel */
function computeDuelChoreography(c: number): {
  leftPose: SwordFighterPose;
  rightPose: SwordFighterPose;
  leftShiftX: number;
  rightShiftX: number;
  clashAge: number;
  clashDir: 1 | -1;
  dustSide: 'none' | 'left' | 'right';
  dustAge: number;
} {
  const bob = Math.sin(c * Math.PI * 12) * 0.12;
  // Base en-garde stance
  const makeGuard = (phaseShift: number): SwordFighterPose => ({
    lunge: Math.sin(c * Math.PI * 8 + phaseShift) * 0.14,
    crouch: 0.22 + bob * 0.3,
    swordAngle: -0.58 + Math.sin(c * Math.PI * 6 + phaseShift) * 0.08,
    handX: 6.5,
    handY: -20,
    shieldRaise: 0.15,
    shieldTilt: 0.06,
    capeBillow: 0.16,
  });

  const leftPose = makeGuard(0);
  const rightPose = makeGuard(1.9);
  let leftShiftX = 0;
  let rightShiftX = 0;
  let clashAge = -1;
  let clashDir: 1 | -1 = 1;
  let dustSide: 'none' | 'left' | 'right' = 'none';
  let dustAge = 0;

  if (c >= 0.1 && c < 0.24) {
    // 1. Left knight coils back, raising longsword overhead for an aggressive strike
    const p = smoothstep((c - 0.1) / 0.14);
    leftPose.lunge = lerp(0, -0.45, p);
    leftPose.crouch = lerp(0.22, 0.45, p);
    leftPose.swordAngle = lerp(-0.58, -1.95, p);
    leftPose.handX = lerp(6.5, 2.5, p);
    leftPose.handY = lerp(-20, -29, p);
    leftPose.capeBillow = lerp(0.16, 0.55, p);
    leftShiftX = lerp(0, -2.5, p);

    // Right knight tenses shield up anticipating the strike
    rightPose.crouch = lerp(0.22, 0.36, p);
    rightPose.shieldRaise = lerp(0.15, 0.65, p);
    rightPose.swordAngle = lerp(-0.58, -0.85, p);
  } else if (c >= 0.24 && c < 0.42) {
    // 2. Left knight lunges forward + slashes hard across; Right knight snaps high steel parry!
    const raw = (c - 0.24) / 0.18;
    const strikeP = Math.min(1, raw / 0.32);
    const s = smoothstep(strikeP);

    leftPose.lunge = lerp(-0.45, 0.95, s);
    leftPose.crouch = lerp(0.45, 0.65, s);
    leftPose.swordAngle = lerp(-1.95, 0.14, s);
    leftPose.handX = lerp(2.5, 9.5, s);
    leftPose.handY = lerp(-29, -19, s);
    leftPose.capeBillow = lerp(0.55, 0.95, s);
    leftShiftX = lerp(-2.5, 5.5, s);

    if (raw < 0.42) {
      leftPose.slashSmearAlpha = Math.sin((raw / 0.42) * Math.PI);
      leftPose.slashSmearFrom = -1.65;
      leftPose.slashSmearTo = 0.16;
    }

    // Right knight absorbs clash on shield & angled steel blade
    const impactP = Math.max(0, (raw - 0.18) / 0.82);
    const recoil = Math.sin(Math.min(1, impactP * 2.2) * Math.PI);
    rightPose.lunge = -0.35 * recoil;
    rightPose.crouch = 0.52;
    rightPose.swordAngle = -1.05 + recoil * 0.24;
    rightPose.handX = 6.5 - recoil * 1.5;
    rightPose.handY = -23.5;
    rightPose.shieldRaise = 0.85;
    rightPose.shieldTilt = -0.18;
    rightPose.capeBillow = 0.45 + recoil * 0.35;
    rightShiftX = recoil * 2.5;

    if (raw >= 0.22) {
      clashAge = (raw - 0.22) / 0.78;
      clashDir = 1;
    }
    dustSide = 'left';
    dustAge = raw;
  } else if (c >= 0.42 && c < 0.54) {
    // 3. Rebound reset to guard
    const p = smoothstep((c - 0.42) / 0.12);
    leftPose.lunge = lerp(0.95, 0, p);
    leftPose.crouch = lerp(0.65, 0.24, p);
    leftPose.swordAngle = lerp(0.14, -0.58, p);
    leftPose.handX = lerp(9.5, 6.5, p);
    leftPose.handY = lerp(-19, -20, p);
    leftPose.capeBillow = lerp(0.95, 0.2, p);
    leftShiftX = lerp(5.5, 0, p);

    rightPose.shieldRaise = lerp(0.85, 0.2, p);
    rightPose.swordAngle = lerp(-1.05, -0.58, p);
  } else if (c >= 0.58 && c < 0.72) {
    // 4. Right knight coils up for counter-slash riposte!
    const p = smoothstep((c - 0.58) / 0.14);
    rightPose.lunge = lerp(0, -0.45, p);
    rightPose.crouch = lerp(0.22, 0.45, p);
    rightPose.swordAngle = lerp(-0.58, -1.9, p);
    rightPose.handX = lerp(6.5, 2.5, p);
    rightPose.handY = lerp(-20, -29, p);
    rightPose.capeBillow = lerp(0.16, 0.55, p);
    rightShiftX = lerp(0, 2.5, p);

    leftPose.crouch = lerp(0.22, 0.38, p);
    leftPose.shieldRaise = lerp(0.15, 0.65, p);
    leftPose.swordAngle = lerp(-0.58, -0.85, p);
  } else if (c >= 0.72 && c < 0.9) {
    // 5. Right knight lunges in with steel riposte; Left knight parries hard!
    const raw = (c - 0.72) / 0.18;
    const strikeP = Math.min(1, raw / 0.32);
    const s = smoothstep(strikeP);

    rightPose.lunge = lerp(-0.45, 0.95, s);
    rightPose.crouch = lerp(0.45, 0.65, s);
    rightPose.swordAngle = lerp(-1.9, 0.14, s);
    rightPose.handX = lerp(2.5, 9.5, s);
    rightPose.handY = lerp(-29, -19, s);
    rightPose.capeBillow = lerp(0.55, 0.95, s);
    rightShiftX = lerp(2.5, -5.5, s);

    if (raw < 0.42) {
      rightPose.slashSmearAlpha = Math.sin((raw / 0.42) * Math.PI);
      rightPose.slashSmearFrom = -1.65;
      rightPose.slashSmearTo = 0.16;
    }

    const impactP = Math.max(0, (raw - 0.18) / 0.82);
    const recoil = Math.sin(Math.min(1, impactP * 2.2) * Math.PI);
    leftPose.lunge = -0.35 * recoil;
    leftPose.crouch = 0.52;
    leftPose.swordAngle = -1.05 + recoil * 0.24;
    leftPose.handX = 6.5 - recoil * 1.5;
    leftPose.handY = -23.5;
    leftPose.shieldRaise = 0.85;
    leftPose.shieldTilt = -0.18;
    leftPose.capeBillow = 0.45 + recoil * 0.35;
    leftShiftX = -recoil * 2.5;

    if (raw >= 0.22) {
      clashAge = (raw - 0.22) / 0.78;
      clashDir = -1;
    }
    dustSide = 'right';
    dustAge = raw;
  } else if (c >= 0.9) {
    // 6. Smooth settle back to guard
    const p = smoothstep((c - 0.9) / 0.1);
    rightPose.lunge = lerp(0.95, 0, p);
    rightPose.crouch = lerp(0.65, 0.22, p);
    rightPose.swordAngle = lerp(0.14, -0.58, p);
    rightPose.handX = lerp(9.5, 6.5, p);
    rightPose.handY = lerp(-19, -20, p);
    rightPose.capeBillow = lerp(0.95, 0.18, p);
    rightShiftX = lerp(-5.5, 0, p);

    leftPose.shieldRaise = lerp(0.85, 0.15, p);
    leftPose.swordAngle = lerp(-1.05, -0.58, p);
  }

  return {
    leftPose,
    rightPose,
    leftShiftX,
    rightShiftX,
    clashAge,
    clashDir,
    dustSide,
    dustAge,
  };
}

/** Smooth continuous sword-strike pose against a wooden training dummy */
function computeDummyStrikePose(c: number): {
  pose: SwordFighterPose;
  shiftX: number;
  impactAge: number;
} {
  const pose: SwordFighterPose = {
    lunge: 0,
    crouch: 0.22,
    swordAngle: -0.62,
    handX: 6.5,
    handY: -20,
    shieldRaise: 0.18,
    shieldTilt: 0.05,
    capeBillow: 0.15,
  };
  let shiftX = 0;
  let impactAge = -1;

  if (c < 0.22) {
    // Breathing ready stance
    const p = Math.sin((c / 0.22) * Math.PI);
    pose.crouch = 0.2 + p * 0.08;
    pose.swordAngle = -0.62 - p * 0.08;
  } else if (c < 0.42) {
    // High overhead windup
    const p = smoothstep((c - 0.22) / 0.2);
    pose.lunge = lerp(0, -0.42, p);
    pose.crouch = lerp(0.22, 0.45, p);
    pose.swordAngle = lerp(-0.62, -2.05, p);
    pose.handX = lerp(6.5, 2, p);
    pose.handY = lerp(-20, -29.5, p);
    pose.capeBillow = lerp(0.15, 0.55, p);
    shiftX = lerp(0, -2, p);
  } else if (c < 0.68) {
    // Explosive cleave right into the dummy torso!
    const raw = (c - 0.42) / 0.26;
    const s = smoothstep(Math.min(1, raw / 0.28));
    pose.lunge = lerp(-0.42, 0.92, s);
    pose.crouch = lerp(0.45, 0.66, s);
    pose.swordAngle = lerp(-2.05, 0.22, s);
    pose.handX = lerp(2, 9.5, s);
    pose.handY = lerp(-29.5, -18.5, s);
    pose.capeBillow = lerp(0.55, 0.9, s);
    shiftX = lerp(-2, 4.5, s);

    if (raw < 0.36) {
      pose.slashSmearAlpha = Math.sin((raw / 0.36) * Math.PI);
      pose.slashSmearFrom = -1.8;
      pose.slashSmearTo = 0.24;
    }
    if (raw >= 0.18) {
      impactAge = (raw - 0.18) / 0.82;
    }
  } else {
    // Follow-through recovery
    const p = smoothstep((c - 0.68) / 0.32);
    pose.lunge = lerp(0.92, 0, p);
    pose.crouch = lerp(0.66, 0.22, p);
    pose.swordAngle = lerp(0.22, -0.62, p);
    pose.handX = lerp(9.5, 6.5, p);
    pose.handY = lerp(-18.5, -20, p);
    pose.capeBillow = lerp(0.9, 0.15, p);
    shiftX = lerp(4.5, 0, p);
  }

  return { pose, shiftX, impactAge };
}

function drawFootDustPuff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  age: number,
  isDirt: boolean
): void {
  const c = Math.max(0, Math.min(1, age));
  const alpha = Math.sin(c * Math.PI) * 0.48;
  if (alpha <= 0.02) return;

  ctx.save();
  for (let i = 0; i < 3; i++) {
    const px = x + (i - 1) * 5 * c + (i - 1) * 2;
    const py = y + 1 - c * (4 + i * 1.5);
    const r = 1.8 + c * 2.2;
    ctx.fillStyle = isDirt
      ? `rgba(216, 174, 114, ${alpha})`
      : `rgba(208, 194, 174, ${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCourtyardMoatWater(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  time: number
): void {
  const natW = img.naturalWidth || 1672;
  const natH = img.naturalHeight || 941;
  const scaleX = natW / CASTLE_COURTYARD_MAP_W;
  const scaleY = natH / CASTLE_COURTYARD_MAP_H;

  const drawCanal = (
    polys: Array<Array<[number, number]>>,
    xStart: number,
    xEnd: number,
    phase: number,
    lanternReflectX: number
  ): void => {
    for (const poly of polys) {
      ctx.save();
      clipPoly(ctx, poly);

      const stripH = 2.5;
      ctx.imageSmoothingEnabled = false;
      for (let ly = 474; ly < 540; ly += stripH) {
        const waveDx =
          Math.sin(ly * 0.19 - time * 2.3 + phase) * 1.15 +
          Math.cos(ly * 0.34 + time * 1.6 - phase) * 0.45;
        const sy = Math.floor(ly * scaleY);
        const sh = Math.max(1, Math.ceil((stripH + 0.5) * scaleY));
        const sx = Math.max(0, Math.floor(xStart * scaleX));
        const sw = Math.min(natW - sx, Math.ceil((xEnd - xStart) * scaleX));

        ctx.drawImage(
          img,
          sx,
          sy,
          sw,
          sh,
          MX + xStart + waveDx,
          MY + ly,
          xEnd - xStart,
          stripH + 0.4
        );
      }

      for (let i = 0; i < 8; i++) {
        const ry = 492 + (i % 4) * 11 + Math.sin(time * 1.6 + i * 1.4 + phase) * 1.1;
        const span = xEnd - xStart - 24;
        const rx = ((i * 53 + time * (6 + (i % 3) * 2.2) + phase * 32) % span) + xStart + 10;
        const alpha = 0.08 + 0.07 * Math.sin(time * 2.7 + i * 1.8);
        ctx.fillStyle = `rgba(138, 224, 240, ${alpha})`;
        ctx.fillRect(Math.round(MX + rx), Math.round(ry), 8 + (i % 3) * 4, 1.3);
      }

      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.8 + 0.2 * Math.sin(time * 6.4 + phase);
      const glow = ctx.createRadialGradient(
        MX + lanternReflectX,
        MY + 528,
        2,
        MX + lanternReflectX,
        MY + 528,
        42 * pulse
      );
      glow.addColorStop(0, 'rgba(255, 194, 88, 0.2)');
      glow.addColorStop(1, 'rgba(255, 138, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(MX + lanternReflectX, MY + 528, 38 * pulse, 18 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  };

  drawCanal(COURTYARD_MOAT_LEFT_POLYS, 0, 370, 0, 344);
  drawCanal(COURTYARD_MOAT_RIGHT_POLYS, 590, 960, 2.2, 616);
}

/**
 * Draw an extracted silhouette-masked prop sprite (transparent outside its exact drawn contour)
 * with smooth damped recoil around its wooden base pivot when struck.
 */
function drawExtractedAnimatedProp(
  ctx: CanvasRenderingContext2D,
  prop: ExtractedPropSprite,
  shakeAge: number,
  maxTiltRad: number
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (shakeAge >= 0) {
    const damping = Math.max(0, 1 - shakeAge);
    const tilt = Math.sin(shakeAge * Math.PI * 5) * maxTiltRad * damping;
    if (Math.abs(tilt) >= 0.0015) {
      ctx.translate(prop.pivotX, prop.pivotY);
      ctx.rotate(tilt);
      ctx.translate(-prop.pivotX, -prop.pivotY);
    }
  }
  ctx.drawImage(prop.canvas, prop.worldX, prop.worldY, prop.worldW, prop.worldH);
  ctx.restore();
}

function drawSwordClashEffect(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  age: number,
  direction: 1 | -1
): void {
  const clamped = Math.max(0, Math.min(1, age));
  const alpha = Math.max(0, 1 - clamped);
  if (alpha <= 0.02) return;

  ctx.save();

  // Sharp steel star-glint at exact point of blade contact
  if (clamped < 0.32) {
    const starA = (1 - clamped / 0.32) * 0.95;
    const arm = 4 + (1 - clamped / 0.32) * 5;
    ctx.strokeStyle = `rgba(255, 252, 224, ${starA})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy);
    ctx.lineTo(cx + arm, cy);
    ctx.moveTo(cx, cy - arm);
    ctx.lineTo(cx, cy + arm);
    ctx.stroke();
  }

  // Warm metallic flash bloom
  ctx.globalCompositeOperation = 'screen';
  const r = 15 * (1 - clamped * 0.45);
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
  g.addColorStop(0, `rgba(255, 248, 204, ${alpha * 0.78})`);
  g.addColorStop(0.5, `rgba(255, 190, 78, ${alpha * 0.36})`);
  g.addColorStop(1, 'rgba(255, 136, 36, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Directional hot steel spark shower
  for (let i = 0; i < 8; i++) {
    const angle = -2.6 + i * 0.72 + direction * 0.2;
    const speed = 12 + (i % 3) * 7;
    const sx = Math.round(cx + Math.cos(angle) * speed * clamped);
    const sy = Math.round(cy + Math.sin(angle) * speed * clamped + clamped * clamped * 14);
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(255, 250, 206, ${alpha})`
        : `rgba(255, 174, 62, ${alpha})`;
    ctx.fillRect(sx, sy, 1.8, 1.8);
  }

  ctx.restore();
}

function drawDummyImpactEffect(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  age: number
): void {
  const clamped = Math.max(0, Math.min(1, age));
  const alpha = Math.max(0, 1 - clamped);
  if (alpha <= 0.02) return;

  ctx.save();

  // Crisp bright impact hit flash on the dummy torso
  if (clamped < 0.3) {
    const slashA = (1 - clamped / 0.3) * 0.85;
    ctx.strokeStyle = `rgba(255, 248, 214, ${slashA})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx - 8, dy - 7);
    ctx.lineTo(dx + 8, dy + 6);
    ctx.stroke();
  }

  // Straw / wood-chip particles bursting outward with gravity
  for (let i = 0; i < 7; i++) {
    const angle = -2.0 + i * 0.44;
    const speed = 11 + (i % 3) * 6;
    const px = Math.round(dx + Math.cos(angle) * speed * clamped);
    const py = Math.round(dy + Math.sin(angle) * speed * clamped + clamped * clamped * 14);
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(240, 204, 132, ${alpha})`
        : `rgba(194, 138, 72, ${alpha})`;
    ctx.fillRect(px, py, 2, 1.6);
  }

  ctx.restore();
}

function drawPixelArrow(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  angle: number,
  length: number,
  alpha = 1
): void {
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  // Air streak behind fletching while in flight
  if (length >= 13) {
    ctx.fillStyle = 'rgba(255, 248, 224, 0.34)';
    ctx.fillRect(-length - 9, -0.5, 9, 1);
  }

  // Warm dark outline
  ctx.fillStyle = 'rgba(24, 16, 12, 0.85)';
  ctx.fillRect(-length - 1, -1.4, length + 2, 2.8);

  // Oak wooden arrow shaft
  ctx.fillStyle = '#ad7947';
  ctx.fillRect(-length, -0.55, length - 2, 1.2);

  // White & crimson tail fletching feathers
  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(-length, -2, 3.6, 1.2);
  ctx.fillRect(-length, 0.8, 3.6, 1.2);
  ctx.fillStyle = '#c43e46';
  ctx.fillRect(-length + 1.5, -1.1, 2, 2.2);

  // Gleaming steel arrowhead tip
  ctx.fillStyle = '#fffdf5';
  ctx.fillRect(-2.5, -1.1, 3, 2.2);

  ctx.restore();
}

function drawTargetLodgedArrows(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  pivotX: number,
  pivotY: number,
  targetHitAge: number,
  cycle: number,
  seed: number
): void {
  const baseAngle = Math.atan2(targetY - startY, targetX - startX);

  ctx.save();
  if (targetHitAge >= 0) {
    const damping = Math.max(0, 1 - targetHitAge);
    const tilt = Math.sin(targetHitAge * Math.PI * 5) * 0.065 * damping;
    if (Math.abs(tilt) >= 0.0015) {
      ctx.translate(pivotX, pivotY);
      ctx.rotate(tilt);
      ctx.translate(-pivotX, -pivotY);
    }
  }

  // 1. Pre-existing practice arrow lodged cleanly in the target rings
  drawPixelArrow(
    ctx,
    targetX + (seed === 0 ? -4.5 : 4.2),
    targetY + (seed === 0 ? 3.5 : -3.5),
    baseAngle - 0.05,
    9,
    0.92
  );

  // 2. Newly landed arrow quivering right in the bullseye
  if (cycle >= 0.67 && cycle < 0.96) {
    const impactAge = (cycle - 0.67) / 0.29;
    const quiver =
      impactAge < 0.28
        ? Math.sin(impactAge * 72) * (1 - impactAge / 0.28) * 0.12
        : 0;
    const fadeOut = cycle > 0.9 ? Math.max(0, (0.96 - cycle) / 0.06) : 1;
    drawPixelArrow(ctx, targetX, targetY, baseAngle + quiver, 10, fadeOut);

    if (impactAge < 0.24) {
      const p = impactAge / 0.24;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 246, 206, ${(1 - p) * 0.85})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 2 + p * 7.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawFlyingArrow(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  cycle: number
): void {
  if (cycle < 0.56 || cycle >= 0.67) return;
  const dx = targetX - startX;
  const dy = targetY - startY;
  const baseAngle = Math.atan2(dy, dx);
  const t = (cycle - 0.56) / 0.11;
  const arcLift = Math.sin(t * Math.PI) * 7.5;
  const ax = startX + dx * t;
  const ay = startY + dy * t - arcLift;
  const arcSlope = -Math.cos(t * Math.PI) * 0.12;
  drawPixelArrow(ctx, ax, ay, baseAngle + arcSlope, 14, 1);
}

/** Compact, uncluttered mini speech bubble tailored for selected courtyard guards */
function drawMiniCourtyardBubble(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  text: string,
  alpha: number
): void {
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '500 8.5px Inter, system-ui, -apple-system, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 6.5;
  const boxW = Math.min(138, Math.ceil(metrics.width) + padX * 2);
  const boxH = 17;

  const clampedX = Math.max(
    MX + 16 + boxW / 2,
    Math.min(MX + CASTLE_COURTYARD_MAP_W - 16 - boxW / 2, anchorX)
  );
  const left = Math.round(clampedX - boxW / 2);
  const top = Math.round(anchorY - boxH - 5);
  const r = 4.5;

  ctx.fillStyle = 'rgba(6, 8, 12, 0.34)';
  ctx.beginPath();
  ctx.roundRect(left, top + 1.5, boxW, boxH, r);
  ctx.fill();

  ctx.fillStyle = 'rgba(15, 18, 25, 0.86)';
  ctx.strokeStyle = 'rgba(218, 184, 110, 0.56)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left, top, boxW, boxH, r);
  ctx.fill();
  ctx.stroke();

  const tailX = Math.max(left + 7, Math.min(left + boxW - 7, Math.round(anchorX)));
  ctx.fillStyle = 'rgba(15, 18, 25, 0.88)';
  ctx.beginPath();
  ctx.moveTo(tailX - 3.2, top + boxH - 0.5);
  ctx.lineTo(tailX + 3.2, top + boxH - 0.5);
  ctx.lineTo(tailX, top + boxH + 3.8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(218, 184, 110, 0.56)';
  ctx.beginPath();
  ctx.moveTo(tailX - 3.2, top + boxH);
  ctx.lineTo(tailX, top + boxH + 3.8);
  ctx.lineTo(tailX + 3.2, top + boxH);
  ctx.stroke();

  ctx.fillStyle = '#f3ebd8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + boxW / 2, top + boxH / 2 + 0.3, boxW - padX * 1.5);

  ctx.restore();
}

function drawCourtyardLighting(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();

  const wallTorches = [
    { x: MX + 21, y: MY + 118, radius: 52 },
    { x: MX + 941, y: MY + 118, radius: 52 },
    { x: MX + 398, y: MY + 72, radius: 54 },
    { x: MX + 561, y: MY + 72, radius: 54 },
  ];

  for (let i = 0; i < wallTorches.length; i++) {
    const tr = wallTorches[i];
    const flicker = 0.86 + 0.14 * Math.sin(time * 13.4 + i * 2.3) + 0.04 * Math.sin(time * 24 + i);

    ctx.globalCompositeOperation = 'screen';
    const fireHalo = ctx.createRadialGradient(tr.x, tr.y, 2, tr.x, tr.y, tr.radius * flicker);
    fireHalo.addColorStop(0, 'rgba(255, 236, 154, 0.46)');
    fireHalo.addColorStop(0.45, 'rgba(255, 166, 52, 0.22)');
    fireHalo.addColorStop(1, 'rgba(255, 112, 24, 0)');
    ctx.fillStyle = fireHalo;
    ctx.beginPath();
    ctx.arc(tr.x, tr.y, tr.radius * flicker, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    const sway = Math.round(Math.sin(time * 17.5 + i * 1.9) * 1.1);
    const tipH = 3 + Math.round((Math.sin(time * 21.5 + i * 3.1) + 1) * 1.2);
    ctx.fillStyle = 'rgba(255, 248, 206, 0.84)';
    ctx.fillRect(tr.x - 1 + sway, tr.y - 7 - tipH, 2, tipH);

    const emberCycle = (time * 1.05 + i * 0.37) % 1;
    const ex = Math.round(tr.x + Math.sin(time * 5.2 + i * 3.8) * 3.4);
    const ey = Math.round(tr.y - 10 - emberCycle * 18);
    const eAlpha = Math.sin(emberCycle * Math.PI) * 0.82;
    ctx.fillStyle = `rgba(255, 206, 102, ${eAlpha})`;
    ctx.fillRect(ex, ey, 1.8, 1.8);
  }

  const lanterns = [
    { x: MX + 387, y: MY + 428, spillX: MX + 424, spillY: MY + 448 },
    { x: MX + 572, y: MY + 428, spillX: MX + 536, spillY: MY + 448 },
  ];

  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i];
    const flicker = 0.88 + 0.12 * Math.sin(time * 10.2 + i * 2.6);
    const halo = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, 50 * flicker);
    halo.addColorStop(0, 'rgba(255, 232, 148, 0.44)');
    halo.addColorStop(0.45, 'rgba(255, 178, 66, 0.2)');
    halo.addColorStop(1, 'rgba(255, 138, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 50 * flicker, 0, Math.PI * 2);
    ctx.fill();

    const spill = ctx.createRadialGradient(l.spillX, l.spillY, 2, l.spillX, l.spillY, 42 * flicker);
    spill.addColorStop(0, 'rgba(255, 198, 98, 0.14)');
    spill.addColorStop(1, 'rgba(255, 152, 48, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.arc(l.spillX, l.spillY, 42 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

let cachedVigCtx: CanvasRenderingContext2D | null = null;
let cachedVigW = 0;
let cachedVigH = 0;
let cachedVigGrad: CanvasGradient | null = null;

function getCourtyardVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): CanvasGradient {
  if (!cachedVigGrad || cachedVigCtx !== ctx || cachedVigW !== width || cachedVigH !== height) {
    cachedVigCtx = ctx;
    cachedVigW = width;
    cachedVigH = height;
    const g = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.44,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.85
    );
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, 'rgba(8, 7, 10, 0.24)');
    cachedVigGrad = g;
  }
  return cachedVigGrad;
}

export function renderCastleCourtyardScene(params: PlazaRenderParams): void {
  const {
    ctx,
    width,
    height,
    cameraX,
    cameraY,
    zoom,
    time,
    player,
    progress,
    plazaExit,
    deps,
  } = params;

  ctx.fillStyle = '#090a0e';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 1. Crisp Pixel-Art Castle Training Courtyard Clean Base Plate + Animated Moat Water
  const assets = getCourtyardAssets();
  const basePlate: CanvasImageSource | null = assets ? assets.clean?.cleanPlate ?? assets.img : null;
  if (assets && basePlate) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(basePlate, MX, MY, CASTLE_COURTYARD_MAP_W, CASTLE_COURTYARD_MAP_H);
    ctx.restore();

    drawCourtyardMoatWater(ctx, assets.img, time);
  } else {
    ctx.fillStyle = '#5a4e42';
    ctx.fillRect(MX, MY, CASTLE_COURTYARD_MAP_W, CASTLE_COURTYARD_MAP_H);
  }

  // 2. Subtle South Bridge Return Passage Shadow & Pulsing Golden Chevron
  const southY = MY + CASTLE_COURTYARD_MAP_H;
  const southGrad = ctx.createLinearGradient(0, southY, 0, southY - 42);
  southGrad.addColorStop(0, 'rgba(8, 8, 12, 0.56)');
  southGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.2)');
  southGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = southGrad;
  ctx.fillRect(MX + 402, southY - 42, 156, 42);

  if (!plazaExit?.active) {
    const distToSouth = southY - player.y;
    if (distToSouth < 115 && player.x >= MX + 390 && player.x <= MX + 570) {
      const prox = Math.max(0, Math.min(1, 1 - distToSouth / 115));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = Math.max(MX + 428, Math.min(MX + 532, player.x));
      const cy = southY - 18 + drift;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 5);
      ctx.lineTo(cx, cy + 3);
      ctx.lineTo(cx + 7, cy - 5);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Subtle North Castle Hall Archway Entrance Cue
    const distToNorth = player.y - (MY + 148);
    if (distToNorth < 130 && player.x >= MX + 408 && player.x <= MX + 552) {
      const prox = Math.max(0, Math.min(1, 1 - distToNorth / 130));
      const drift = -Math.sin(time * 5.2) * 2.4;
      const cx = MX + 480;
      const cy = MY + 152 + drift;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy + 4);
      ctx.lineTo(cx, cy - 4);
      ctx.lineTo(cx + 7, cy + 4);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.0))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  // Pre-evaluate dummy & target strike ages so the painted wooden props physically shudder on hit!
  const leftDummyCycle = (time * 0.48 + 0.1) % 1;
  const rightDummyCycle = (time * 0.44 + 0.58) % 1;
  const leftDummyState = computeDummyStrikePose(leftDummyCycle);
  const rightDummyState = computeDummyStrikePose(rightDummyCycle);

  const leftArcherCycle = (time / 3.9) % 1;
  const rightArcherCycle = (time / 4.2 + 0.52) % 1;
  const leftTargetHitAge =
    leftArcherCycle >= 0.67 && leftArcherCycle < 0.78 ? (leftArcherCycle - 0.67) / 0.11 : -1;
  const rightTargetHitAge =
    rightArcherCycle >= 0.67 && rightArcherCycle < 0.78 ? (rightArcherCycle - 0.67) / 0.11 : -1;

  // 3. Prepare Y-Sorted Actors, Courtyard Props, Weapons & Effects
  const speechBubbles: GuardSpeechBubble[] = [];
  type DrawItem = {
    sortY: number;
    draw: () => void;
  };
  const items: DrawItem[] = [];

  // 3a. Form-Fitting Static 2.5D Prop Occluders (zero square margins anywhere!)
  if (assets && basePlate) {
    for (const occ of COURTYARD_STATIC_OCCLUDERS) {
      items.push({
        sortY: occ.sortY,
        draw: () => {
          ctx.save();
          clipPoly(ctx, occ.poly);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(basePlate, MX, MY, CASTLE_COURTYARD_MAP_W, CASTLE_COURTYARD_MAP_H);
          ctx.restore();
        },
      });
    }

    // 3a-ii. Extracted Transparent Silhouette Sprites for the 4 Animated Dummies & Targets
    if (assets.clean) {
      const { leftDummy, rightDummy, leftTarget, rightTarget } = assets.clean;
      items.push({
        sortY: leftDummy.sortY,
        draw: () => drawExtractedAnimatedProp(ctx, leftDummy, leftDummyState.impactAge, 0.09),
      });
      items.push({
        sortY: rightDummy.sortY,
        draw: () => drawExtractedAnimatedProp(ctx, rightDummy, rightDummyState.impactAge, 0.09),
      });
      items.push({
        sortY: leftTarget.sortY,
        draw: () => drawExtractedAnimatedProp(ctx, leftTarget, leftTargetHitAge, 0.065),
      });
      items.push({
        sortY: rightTarget.sortY,
        draw: () => drawExtractedAnimatedProp(ctx, rightTarget, rightTargetHitAge, 0.065),
      });
    }
  }

  // 3b. Active Sword Sparring Duels (tight 36px fighting distance + slight diagonal stagger so blades genuinely cross!)
  const sparringPairs = [
    {
      lx: MX + 332,
      ly: MY + 314,
      rx: MX + 368,
      ry: MY + 319,
      speed: 0.34,
      phase: 0.0,
      hasCallouts: true,
    },
    {
      lx: MX + 574,
      ly: MY + 220,
      rx: MX + 610,
      ry: MY + 225,
      speed: 0.31,
      phase: 0.48,
      hasCallouts: false,
    },
  ];

  for (const pair of sparringPairs) {
    const c = (time * pair.speed + pair.phase) % 1;
    const duel = computeDuelChoreography(c);

    const leftX = pair.lx + duel.leftShiftX;
    const rightX = pair.rx + duel.rightShiftX;

    if (duel.dustSide !== 'none') {
      const dx = duel.dustSide === 'left' ? leftX - 4 : rightX + 4;
      const dy = duel.dustSide === 'left' ? pair.ly : pair.ry;
      items.push({
        sortY: dy - 1,
        draw: () => drawFootDustPuff(ctx, dx, dy, duel.dustAge, false),
      });
    }

    items.push({
      sortY: pair.ly,
      draw: () =>
        drawDetailedSwordGuard(ctx, leftX, pair.ly, 'right', false, duel.leftPose, true),
    });

    items.push({
      sortY: pair.ry,
      draw: () =>
        drawDetailedSwordGuard(ctx, rightX, pair.ry, 'left', true, duel.rightPose, true),
    });

    if (duel.clashAge >= 0) {
      const clashX = (leftX + rightX) / 2 + (duel.clashDir === 1 ? 2 : -2);
      const clashY = (pair.ly + pair.ry) / 2 - 22;
      items.push({
        sortY: Math.max(pair.ly, pair.ry) + 3,
        draw: () => drawSwordClashEffect(ctx, clashX, clashY, duel.clashAge, duel.clashDir),
      });
    }

    if (pair.hasCallouts) {
      const callout = evaluateDialogueLine(time, 3.2, SPARRING_CALLOUT_CYCLE, SPARRING_CALLOUT_LINES);
      if (callout) {
        speechBubbles.push({
          x: callout.speaker === 'left' ? leftX : rightX,
          y: (callout.speaker === 'left' ? pair.ly : pair.ry) - 47,
          text: callout.text,
          alpha: callout.alpha,
        });
      }
    }
  }

  // 3c. Wooden Dummy Combat Trainers (cleaving right into the wooden dummies with physical recoil!)
  const dummyTrainers = [
    {
      gx: MX + 146,
      gy: MY + 290,
      dummyX: MX + 174,
      dummyY: MY + 258,
      state: leftDummyState,
      officer: false,
    },
    {
      gx: MX + 689,
      gy: MY + 278,
      dummyX: MX + 717,
      dummyY: MY + 246,
      state: rightDummyState,
      officer: true,
    },
  ];

  for (const dt of dummyTrainers) {
    const gx = dt.gx + dt.state.shiftX;
    const gy = dt.gy;

    if (dt.state.impactAge >= 0) {
      items.push({
        sortY: gy - 1,
        draw: () => drawFootDustPuff(ctx, gx - 5, gy, dt.state.impactAge, true),
      });
    }

    items.push({
      sortY: gy,
      draw: () =>
        drawDetailedSwordGuard(ctx, gx, gy, 'right', dt.officer, dt.state.pose, true),
    });

    if (dt.state.impactAge >= 0) {
      items.push({
        sortY: gy + 5,
        draw: () => drawDummyImpactEffect(ctx, dt.dummyX, dt.dummyY, dt.state.impactAge),
      });
    }
  }

  // 3d. Archery Practice Guards (exact bow-angle aim + seamless launch straight into targets!)
  const archers = [
    {
      gx: MX + 148,
      gy: MY + 344,
      targetX: MX + 242,
      targetY: MY + 246,
      pivotX: MX + 242,
      pivotY: MY + 272,
      targetSortY: MY + 274,
      targetHitAge: leftTargetHitAge,
      cycle: leftArcherCycle,
      seed: 0,
    },
    {
      gx: MX + 704,
      gy: MY + 342,
      targetX: MX + 789,
      targetY: MY + 263,
      pivotX: MX + 789,
      pivotY: MY + 288,
      targetSortY: MY + 290,
      targetHitAge: rightTargetHitAge,
      cycle: rightArcherCycle,
      seed: 1,
    },
  ];

  for (const ar of archers) {
    const aimAngle = Math.atan2(ar.targetY - (ar.gy - 24), ar.targetX - (ar.gx + 2));
    let drawPhase = 0;
    let hasArrowNocked = false;
    if (ar.cycle < 0.16) {
      drawPhase = 0;
      hasArrowNocked = false;
    } else if (ar.cycle < 0.42) {
      drawPhase = smoothstep((ar.cycle - 0.16) / 0.26);
      hasArrowNocked = true;
    } else if (ar.cycle < 0.56) {
      drawPhase = 1;
      hasArrowNocked = true;
    } else if (ar.cycle < 0.72) {
      drawPhase = 1.25;
      hasArrowNocked = false;
    } else {
      drawPhase = 0;
      hasArrowNocked = false;
    }

    const approxLaunchX = ar.gx + 2 + Math.cos(aimAngle) * 17.5;
    const approxLaunchY = ar.gy - 24 + Math.sin(aimAngle) * 17.5;

    items.push({
      sortY: ar.gy,
      draw: () => {
        drawDetailedArcherGuard(
          ctx,
          ar.gx,
          ar.gy,
          aimAngle,
          drawPhase,
          hasArrowNocked,
          time + ar.seed * 1.3
        );
      },
    });

    items.push({
      sortY: ar.targetSortY + 0.5,
      draw: () =>
        drawTargetLodgedArrows(
          ctx,
          approxLaunchX,
          approxLaunchY,
          ar.targetX,
          ar.targetY,
          ar.pivotX,
          ar.pivotY,
          ar.targetHitAge,
          ar.cycle,
          ar.seed
        ),
    });

    if (ar.cycle >= 0.56 && ar.cycle < 0.67) {
      items.push({
        sortY: ar.gy + 8,
        draw: () =>
          drawFlyingArrow(
            ctx,
            approxLaunchX,
            approxLaunchY,
            ar.targetX,
            ar.targetY,
            ar.cycle
          ),
      });
    }
  }

  // 3e. Conversing Royal Guards (relaxed natural stances, slender halberd on outer shoulder, animated talk gestures)
  const chatPairs: Array<{
    lx: number;
    ly: number;
    rx: number;
    ry: number;
    leftOfficer: boolean;
    rightOfficer: boolean;
    leftHalberd: boolean;
    rightHalberd: boolean;
    offset: number;
    cycle: number;
    lines: DialogueLineSpec[];
  }> = [
    {
      lx: MX + 304,
      ly: MY + 198,
      rx: MX + 342,
      ry: MY + 203,
      leftOfficer: true,
      rightOfficer: false,
      leftHalberd: true,
      rightHalberd: false,
      offset: 0.0,
      cycle: UPPER_LEFT_CHAT_CYCLE,
      lines: UPPER_LEFT_CHAT_LINES,
    },
    {
      lx: MX + 586,
      ly: MY + 362,
      rx: MX + 624,
      ry: MY + 367,
      leftOfficer: false,
      rightOfficer: true,
      leftHalberd: false,
      rightHalberd: true,
      offset: 7.4,
      cycle: LOWER_RIGHT_CHAT_CYCLE,
      lines: LOWER_RIGHT_CHAT_LINES,
    },
  ];

  for (const cp of chatPairs) {
    const activeLine = evaluateDialogueLine(time, cp.offset, cp.cycle, cp.lines);
    const leftSpeaking = activeLine?.speaker === 'left';
    const rightSpeaking = activeLine?.speaker === 'right';

    items.push({
      sortY: cp.ly,
      draw: () =>
        drawDetailedChatGuard(
          ctx,
          cp.lx,
          cp.ly,
          'right',
          cp.leftOfficer,
          leftSpeaking,
          cp.leftHalberd,
          time
        ),
    });

    items.push({
      sortY: cp.ry,
      draw: () =>
        drawDetailedChatGuard(
          ctx,
          cp.rx,
          cp.ry,
          'left',
          cp.rightOfficer,
          rightSpeaking,
          cp.rightHalberd,
          time + 1.1
        ),
    });

    if (activeLine) {
      speechBubbles.push({
        x: leftSpeaking ? cp.lx : cp.rx,
        y: (leftSpeaking ? cp.ly : cp.ry) - 47,
        text: activeLine.text,
        alpha: activeLine.alpha,
      });
    }
  }

  // 3f. Live Player Character (with grounded warm shadow matching courtyard lighting)
  items.push({
    sortY: player.y + 8,
    draw: () => {
      ctx.save();
      ctx.fillStyle = 'rgba(26, 16, 10, 0.44)';
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 10, 10.5, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
    },
  });

  // Sort & render all courtyard entities cleanly back-to-front
  items.sort((a, b) => a.sortY - b.sortY);
  for (const item of items) {
    item.draw();
  }

  // 4. Warm Flickering Atmospheric Lighting Filter on 4 Wall Torches & 2 Bridgehead Lanterns
  drawCourtyardLighting(ctx, time);

  // 5. Compact Overhead Speech Bubbles (drawn cleanly above lighting, never cluttered)
  if (!plazaExit?.active) {
    for (const bubble of speechBubbles) {
      drawMiniCourtyardBubble(ctx, bubble.x, bubble.y, bubble.text, bubble.alpha);
    }
  }

  ctx.restore();

  // 6. Subtle Cinematic Edge Framing
  ctx.fillStyle = getCourtyardVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}
