/**
 * Runas do Quarto Plano & Ruined Study Props Renderer
 *
 * 1. Extracts the authentic A–Z sigils directly from Gabriel Valdrek's rune chart
 *    (/assets/aistudio/image_8a5d2600.png), recolors them into weathered occult purple,
 *    and renders decipherable Portuguese phrases onto completely bare stone slabs.
 * 2. Renders the 4 pixel-exact transparent furniture sprites of the ruined 4th-dimension
 *    researcher's study at hero-proportional scale, Y-sorted seamlessly with the protagonist,
 *    with the uncollected cassette tape resting directly on top of the broken research desk.
 */

import studyCrateUrl from '../assets/images/basement_study_crate.png';
import studyCrateDebrisUrl from '../assets/images/basement_study_crate_debris.png';
import studyDeskClusterUrl from '../assets/images/basement_study_desk_cluster.png';
import studyNorthShelvesUrl from '../assets/images/basement_study_north_shelves.png';
import studyWestCabinetUrl from '../assets/images/basement_study_west_cabinet.png';
import { HOUSE_WORLD_SCALE } from './houseData';

const RUNE_CHART_URL = '/assets/aistudio/image_8a5d2600.png';

/**
 * Exact pixel bounding boxes [x, y, w, h] of each A–Z sigil in image_8a5d2600.png (2184x1586),
 * strictly cropped inside each octagonal frame and above the horizontal bar + Latin letter.
 */
const RUNE_GLYPH_RECTS: Record<string, readonly [number, number, number, number]> = {
  A: [153, 386, 139, 134],
  B: [455, 390, 127, 144],
  C: [737, 391, 133, 141],
  D: [1026, 381, 135, 153],
  E: [1305, 393, 143, 136],
  F: [1592, 394, 130, 135],
  G: [1884, 392, 138, 136],
  H: [158, 674, 134, 122],
  I: [457, 666, 118, 132],
  J: [733, 660, 139, 143],
  K: [1033, 662, 124, 138],
  L: [1313, 657, 132, 149],
  M: [1594, 655, 138, 144],
  N: [1882, 667, 141, 133],
  O: [160, 932, 134, 144],
  P: [450, 944, 128, 121],
  Q: [741, 942, 132, 138],
  R: [1026, 935, 135, 143],
  S: [1311, 938, 129, 139],
  T: [1596, 934, 129, 135],
  U: [1893, 947, 125, 128],
  V: [161, 1211, 125, 137],
  W: [450, 1211, 133, 134],
  X: [742, 1210, 126, 133],
  Y: [1022, 1214, 135, 133],
  Z: [1317, 1210, 123, 137],
};

interface FloorInscriptionLine {
  text: string;
  /** Center X in 1920x1080 basement local coordinates */
  centerLocalX: number;
  /** Center Y in 1920x1080 basement local coordinates */
  centerLocalY: number;
  /** Rendered rune height in local pixels */
  glyphSize: number;
  /** Horizontal step between consecutive letters */
  letterStep: number;
  /** Extra horizontal gap for spaces between words */
  wordGap: number;
  /** Slight hand-scrawled slant in radians */
  lineTilt: number;
  /** Deterministic seed for subtle organic hand-written variation */
  seed: number;
}

/**
 * Decipherable Portuguese messages inscribed in purple chalk/pigment strictly on BARE stone
 * floor slabs of the ruined 4th-dimension researcher's study (zero overlap with furniture):
 *   1. "ELE VEIO"
 *   2. "ELE PEGOU / O MEU IRMAO"
 *   3. "EU VOU ME / VINGAR DELE"
 */
const BASEMENT_FLOOR_INSCRIPTIONS: readonly FloorInscriptionLine[] = [
  // Upper-left open bare stone strip well below the north-west bookshelf & above the west cabinet
  {
    text: 'ELE VEIO',
    centerLocalX: 298,
    centerLocalY: 382,
    glyphSize: 22,
    letterStep: 19,
    wordGap: 14,
    lineTilt: -0.022,
    seed: 11,
  },
  // Wide central open stone clearing below the west cabinet/desk & above the smashed crate
  {
    text: 'ELE PEGOU',
    centerLocalX: 392,
    centerLocalY: 600,
    glyphSize: 21,
    letterStep: 18,
    wordGap: 13,
    lineTilt: 0.016,
    seed: 29,
  },
  {
    text: 'O MEU IRMAO',
    centerLocalX: 392,
    centerLocalY: 634,
    glyphSize: 21,
    letterStep: 17.5,
    wordGap: 12,
    lineTilt: -0.012,
    seed: 47,
  },
  // Lower-right entrance flagstones right inside the doorway from the 4-pillar hall
  {
    text: 'EU VOU ME',
    centerLocalX: 564,
    centerLocalY: 722,
    glyphSize: 22,
    letterStep: 19,
    wordGap: 14,
    lineTilt: -0.018,
    seed: 73,
  },
  {
    text: 'VINGAR DELE',
    centerLocalX: 564,
    centerLocalY: 758,
    glyphSize: 22,
    letterStep: 18.5,
    wordGap: 14,
    lineTilt: 0.012,
    seed: 97,
  },
];

// ============================================================================
// Pixel-Exact Transparent Y-Sorted Ruined Study Furniture Sprites
// ============================================================================
type StudyPropId = 'north_shelves' | 'west_cabinet' | 'desk_cluster' | 'crate';

interface StudyPropPlacement {
  id: StudyPropId;
  url: string;
  localX: number;
  localY: number;
  localW: number;
  localH: number;
  sortLocalY: number;
  hasCassetteOnTop?: boolean;
}

const STUDY_PROP_PLACEMENTS: readonly StudyPropPlacement[] = [
  {
    id: 'north_shelves',
    url: studyNorthShelvesUrl,
    localX: 204,
    localY: 168,
    localW: 416,
    localH: 194,
    sortLocalY: 312,
  },
  {
    id: 'west_cabinet',
    url: studyWestCabinetUrl,
    localX: 168,
    localY: 420,
    localW: 124,
    localH: 138,
    sortLocalY: 552,
  },
  {
    id: 'desk_cluster',
    url: studyDeskClusterUrl,
    localX: 466,
    localY: 422,
    localW: 194,
    localH: 202,
    sortLocalY: 556,
    hasCassetteOnTop: true,
  },
  {
    id: 'crate',
    url: studyCrateUrl,
    localX: 162,
    localY: 690,
    localW: 204,
    localH: 120,
    sortLocalY: 798,
  },
];

let crateDebrisImg: HTMLImageElement | null = null;
let crateDebrisReady = false;

function getCrateDebrisImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!crateDebrisImg) {
    const img = new Image();
    img.onload = () => {
      crateDebrisReady = true;
    };
    img.src = studyCrateDebrisUrl;
    crateDebrisImg = img;
  }
  return crateDebrisReady || (crateDebrisImg.complete && crateDebrisImg.naturalWidth > 0)
    ? crateDebrisImg
    : null;
}

const studyPropImgCache: Partial<Record<StudyPropId, HTMLImageElement>> = {};
const studyPropImgReady: Partial<Record<StudyPropId, boolean>> = {};

function getStudyPropImage(prop: StudyPropPlacement): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const existing = studyPropImgCache[prop.id];
  if (!existing) {
    const img = new Image();
    img.onload = () => {
      studyPropImgReady[prop.id] = true;
    };
    img.src = prop.url;
    studyPropImgCache[prop.id] = img;
    if (img.complete && img.naturalWidth > 0) {
      studyPropImgReady[prop.id] = true;
    }
    return studyPropImgReady[prop.id] ? img : null;
  }
  return studyPropImgReady[prop.id] || (existing.complete && existing.naturalWidth > 0)
    ? existing
    : null;
}

let chartImg: HTMLImageElement | null = null;
let chartLoaded = false;
let purpleGlyphCache: Record<string, HTMLCanvasElement> | null = null;

function buildPurpleGlyphSprite(
  src: HTMLImageElement,
  rect: readonly [number, number, number, number]
): HTMLCanvasElement {
  const [sx, sy, sw, sh] = rect;
  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return out;

  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);

  try {
    const imgData = ctx.getImageData(0, 0, sw, sh);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const warmDelta = r - b;
      const isDiacritic = warmDelta > 28 && r > 94 && lum < 142;

      let strength = (lum - 74) / 74;
      if (isDiacritic) {
        const diaStrength = (r - 84) / 56;
        strength = Math.max(strength, diaStrength);
      }

      if (strength <= 0.04) {
        data[i + 3] = 0;
        continue;
      }

      const clamped = Math.min(1, strength);
      const alpha = Math.min(1, Math.pow(clamped, 0.78));
      const bright = Math.max(0, Math.min(1, (lum - 110) / 105));

      if (isDiacritic) {
        data[i] = Math.round(196 + bright * 28);
        data[i + 1] = Math.round(92 + bright * 34);
        data[i + 2] = Math.round(245 + bright * 10);
      } else {
        data[i] = Math.round(146 + bright * 46);
        data[i + 1] = Math.round(62 + bright * 44);
        data[i + 2] = Math.round(230 + bright * 25);
      }
      data[i + 3] = Math.round(alpha * 255);
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Fallback if canvas pixel access is unavailable
  }

  return out;
}

function ensurePurpleGlyphs(): Record<string, HTMLCanvasElement> | null {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
  if (purpleGlyphCache) return purpleGlyphCache;

  if (!chartImg) {
    const img = new Image();
    img.onload = () => {
      chartLoaded = true;
    };
    img.src = RUNE_CHART_URL;
    chartImg = img;
  }

  if (!chartLoaded && !(chartImg.complete && chartImg.naturalWidth > 0)) {
    return null;
  }

  chartLoaded = true;
  const cache: Record<string, HTMLCanvasElement> = {};
  for (const [letter, rect] of Object.entries(RUNE_GLYPH_RECTS)) {
    cache[letter] = buildPurpleGlyphSprite(chartImg, rect);
  }
  purpleGlyphCache = cache;
  return purpleGlyphCache;
}

export function preloadBasementRuneAssets(): void {
  ensurePurpleGlyphs();
  getCrateDebrisImage();
  for (const prop of STUDY_PROP_PLACEMENTS) {
    getStudyPropImage(prop);
  }
}

function hashDeterministic(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Draw decipherable purple rune sentences strictly on bare stone floor slabs of the
 * ruined 4th-dimension researcher's study in the basement's west wing.
 */
export function drawBasementFloorRunes(
  ctx: CanvasRenderingContext2D,
  mapX: number,
  mapY: number,
  time: number
): void {
  // Draw flat scattered parchment pages & floor splinters beside the smashed crate UNDER the player's feet
  const debris = getCrateDebrisImage();
  if (debris) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      debris,
      Math.round(mapX + 162 * HOUSE_WORLD_SCALE),
      Math.round(mapY + 690 * HOUSE_WORLD_SCALE),
      Math.round(204 * HOUSE_WORLD_SCALE),
      Math.round(120 * HOUSE_WORLD_SCALE)
    );
    ctx.restore();
  }

  const glyphs = ensurePurpleGlyphs();
  if (!glyphs) return;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const subtleBreath = 0.5 + 0.5 * Math.sin(time * 1.9);

  for (let lineIdx = 0; lineIdx < BASEMENT_FLOOR_INSCRIPTIONS.length; lineIdx++) {
    const line = BASEMENT_FLOOR_INSCRIPTIONS[lineIdx];
    const chars = line.text.toUpperCase().split('');

    let totalW = 0;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      totalW += ch === ' ' ? line.wordGap : line.letterStep;
    }
    totalW = Math.max(0, totalW - (line.letterStep - line.glyphSize));

    const cx = mapX + line.centerLocalX * HOUSE_WORLD_SCALE;
    const cy = mapY + line.centerLocalY * HOUSE_WORLD_SCALE;
    const drawSize = line.glyphSize * HOUSE_WORLD_SCALE;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(line.lineTilt);

    let cursorX = -totalW * 0.5 * HOUSE_WORLD_SCALE;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === ' ') {
        cursorX += line.wordGap * HOUSE_WORLD_SCALE;
        continue;
      }

      const sprite = glyphs[ch];
      if (!sprite) {
        cursorX += line.letterStep * HOUSE_WORLD_SCALE;
        continue;
      }

      const h1 = hashDeterministic(line.seed + i * 17.3);
      const h2 = hashDeterministic(line.seed + i * 31.7 + 9.1);
      const jitterY = (h1 - 0.5) * 2.2 * HOUSE_WORLD_SCALE;
      const jitterRot = (h2 - 0.5) * 0.085;
      const aspect = sprite.width / Math.max(1, sprite.height);
      const drawW = drawSize * aspect;
      const drawH = drawSize;
      const gx = cursorX + drawW * 0.5;
      const gy = jitterY;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(jitterRot);

      // 1. Etched dark stone recess shadow so the purple chalk sits naturally on the flagstones
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.48;
      ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5 + 1.2, drawW, drawH);

      // 2. Crisp weathered purple rune pigment
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.88;
      ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

      // 3. Subtle mystical violet sheen
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.11 + subtleBreath * 0.07;
      ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

      ctx.restore();

      cursorX += line.letterStep * HOUSE_WORLD_SCALE;
    }

    ctx.restore();
  }

  ctx.restore();
}

/** Local position of the uncollected cassette tape resting directly on top of the broken research desk */
export const BASEMENT_TAPE_PROP_LOCAL_X = 514;
export const BASEMENT_TAPE_PROP_LOCAL_Y = 488;

/**
 * Draw the researcher's weathered pixel-art cassette tape resting directly on top of
 * the broken wooden research desk (between the stacked rune tome and the open grimoire).
 */
export function drawBasementCassetteProp(
  ctx: CanvasRenderingContext2D,
  mapX: number,
  mapY: number,
  time: number
): void {
  const x = mapX + BASEMENT_TAPE_PROP_LOCAL_X * HOUSE_WORLD_SCALE;
  const y = mapY + BASEMENT_TAPE_PROP_LOCAL_Y * HOUSE_WORLD_SCALE;
  const glint = 0.5 + 0.5 * Math.sin(time * 2.6 + 0.8);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(-0.18);
  ctx.imageSmoothingEnabled = false;

  // Tight wood-surface contact shadow beneath the cassette shell
  ctx.fillStyle = 'rgba(10, 7, 12, 0.54)';
  ctx.beginPath();
  ctx.ellipse(1, 4.5, 11.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle ambient violet dust glint so attentive players spot it on the desk
  const halo = ctx.createRadialGradient(0, 0, 1.5, 0, 0, 17);
  halo.addColorStop(0, `rgba(188, 138, 255, ${0.15 + glint * 0.1})`);
  halo.addColorStop(1, 'rgba(120, 72, 200, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  // Crisp compact pixel-art cassette shell (20x12 px — scaled cleanly to the desk books)
  ctx.fillStyle = '#0e0c14';
  ctx.fillRect(-10, -6, 20, 12);

  // Dark charcoal-slate plastic casing body
  ctx.fillStyle = '#2b2836';
  ctx.fillRect(-9, -5, 18, 10);

  // Top bevel highlight
  ctx.fillStyle = '#4a455c';
  ctx.fillRect(-9, -5, 18, 1);

  // Aged cream paper archival label
  ctx.fillStyle = '#d8ceb8';
  ctx.fillRect(-7, -3, 14, 5);

  // Purple ink stripe across the top of the cassette label
  ctx.fillStyle = '#9248e8';
  ctx.fillRect(-7, -3, 14, 2);

  // Central dark glass tape window + twin reels
  ctx.fillStyle = '#181620';
  ctx.fillRect(-5, -1, 10, 3);
  ctx.fillStyle = '#b4aac4';
  ctx.fillRect(-4, 0, 2, 2);
  ctx.fillRect(2, 0, 2, 2);

  // Bottom tape-head ridge
  ctx.fillStyle = '#1e1b28';
  ctx.fillRect(-5, 2, 10, 3);
  ctx.fillStyle = '#3f3950';
  ctx.fillRect(-4, 3, 2, 1);
  ctx.fillRect(2, 3, 2, 1);

  if (glint > 0.65) {
    ctx.fillStyle = `rgba(238, 224, 255, ${(glint - 0.65) * 1.9})`;
    ctx.fillRect(6, -4, 2, 1);
  }

  ctx.restore();
}

/**
 * Return Y-sorted draw items for all 4 pixel-exact transparent ruined study furniture pieces
 * (with the cassette tape rendered cleanly on top of the broken wooden desk).
 */
export function getBasementStudyYSortedProps(
  ctx: CanvasRenderingContext2D,
  mapX: number,
  mapY: number,
  time: number
): Array<{ sortY: number; draw: () => void }> {
  const out: Array<{ sortY: number; draw: () => void }> = [];
  for (const prop of STUDY_PROP_PLACEMENTS) {
    const img = getStudyPropImage(prop);
    if (!img) continue;
    out.push({
      sortY: mapY + prop.sortLocalY * HOUSE_WORLD_SCALE,
      draw: () => {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          img,
          Math.round(mapX + prop.localX * HOUSE_WORLD_SCALE),
          Math.round(mapY + prop.localY * HOUSE_WORLD_SCALE),
          Math.round(prop.localW * HOUSE_WORLD_SCALE),
          Math.round(prop.localH * HOUSE_WORLD_SCALE)
        );
        ctx.restore();
        if (prop.hasCassetteOnTop) {
          drawBasementCassetteProp(ctx, mapX, mapY, time);
        }
      },
    });
  }
  return out;
}
