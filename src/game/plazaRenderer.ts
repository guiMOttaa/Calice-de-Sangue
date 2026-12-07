import {
  CASTLE_BRIDGE_MAP_H,
  CASTLE_BRIDGE_MAP_W,
  CASTLE_BRIDGE_MAP_X,
  CASTLE_BRIDGE_MAP_Y,
  EAST_STREET_MAP_H,
  EAST_STREET_MAP_W,
  EAST_STREET_MAP_X,
  EAST_STREET_MAP_Y,
  PLAZA_GATE_LIGHT_X,
  PLAZA_GATE_LIGHT_Y,
  PLAZA_MAP_H,
  PLAZA_MAP_W,
  PLAZA_MAP_X,
  PLAZA_MAP_Y,
  WEST_STREET_MAP_H,
  WEST_STREET_MAP_W,
  WEST_STREET_MAP_X,
  WEST_STREET_MAP_Y,
  WEST_STREET_2_MAP_H,
  WEST_STREET_2_MAP_W,
  WEST_STREET_2_MAP_X,
  WEST_STREET_2_MAP_Y,
} from './plazaData';
import { preloadCourtyardAssets } from './courtyardRenderer';
import { preloadCastleHallAssets } from './castleHallRenderer';
import {
  EAST_STREET_CHIMNEYS,
  WEST_STREET_2_CHIMNEYS,
  WEST_STREET_CHIMNEYS,
} from './houseData';
import {
  drawStreetChimneySmokes,
  drawStreetDoorOverheadArch,
  drawStreetHouseDoorsLayer,
  preloadHouseInteriorAssets,
} from './houseRenderer';
import { getPlazaVendorSprites, VendorFacing } from './plazaSprites';
import {
  DungeonCaptainCutsceneState,
  GATE_FLASH_IN_DURATION,
  GATE_FLASH_OUT_DURATION,
  HouseDoorTransitionState,
  Interactable,
  IntroCutsceneState,
  KeyBindings,
  LevelProgress,
  PlazaArrivalCutsceneState,
  PlazaExitTransitionState,
  PlazaNpc,
  PlazaShopId,
  PlayerState,
  PropEntity,
  WestStreetCaptureCutsceneState,
} from './types';
import {
  drawAmbushShockCue,
  drawCaptureDustPuffs,
  drawCaptureKnight,
  drawDraggedProtagonist,
} from './westStreetCaptureRenderer';

export interface PlazaRenderDeps {
  drawPixelPlayer: (
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    time: number,
    introCutscene?: IntroCutsceneState,
    activeHandItemId?: LevelProgress['activeHandItemId'],
    plazaArrival?: PlazaArrivalCutsceneState
  ) => void;
  drawInteractCue: (
    ctx: CanvasRenderingContext2D,
    target: Interactable | null,
    secondaryTarget: null,
    time: number,
    keyBindings: KeyBindings
  ) => void;
  drawNpcSpeechBubble: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    alpha: number,
    maxWidth?: number
  ) => void;
}

export interface PlazaRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
  time: number;
  player: PlayerState;
  progress: LevelProgress;
  plazaProps: PropEntity[];
  plazaNpcs: PlazaNpc[];
  nearestInteractable: Interactable | null;
  activeShopId?: PlazaShopId | null;
  plazaArrival?: PlazaArrivalCutsceneState;
  plazaExit?: PlazaExitTransitionState;
  houseTransition?: HouseDoorTransitionState;
  westStreetCapture?: WestStreetCaptureCutsceneState;
  dungeonCaptain?: DungeonCaptainCutsceneState;
  keyBindings: KeyBindings;
  deps: PlazaRenderDeps;
}

const MARKET_SQUARE_URL = '/assets/aistudio/praca_do_mercado_16x9_ca09766f.png';
const GATEWAY_FIELD_URL = '/assets/aistudio/image_25ab1da9.png';
const WEST_STREET_URL = '/assets/aistudio/Rua_Medieval_com_Portal_de_Pedra_Aprimorado_2605ee70.png';
const WEST_STREET_2_URL = '/assets/aistudio/rua_medieval_curva_final_4c12a883.png';
const EAST_STREET_URL = '/assets/aistudio/Rua_Medieval_com_Telhados_Vermelhos_8ce56d0d.png';
const CASTLE_BRIDGE_URL = '/assets/aistudio/Ponte_do_Castelo_com_Estandartes_Azuis_dae21ac4.png';

let cachedMarketImage: HTMLImageElement | null = null;
let marketImageReady = false;
let cachedCleanMarketCanvas: HTMLCanvasElement | null = null;

let cachedGatewayFieldImage: HTMLImageElement | null = null;
let gatewayFieldReady = false;
let cachedStyledFieldCanvas: HTMLCanvasElement | null = null;

let cachedWestStreetImage: HTMLImageElement | null = null;
let westStreetImageReady = false;

let cachedWestStreet2Image: HTMLImageElement | null = null;
let westStreet2ImageReady = false;

let cachedEastStreetImage: HTMLImageElement | null = null;
let eastStreetImageReady = false;

let cachedCastleBridgeImage: HTMLImageElement | null = null;
let castleBridgeImageReady = false;

function getWestStreetImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedWestStreetImage) {
    const img = new Image();
    img.onload = () => {
      westStreetImageReady = true;
    };
    img.src = WEST_STREET_URL;
    cachedWestStreetImage = img;
    if (img.complete && img.naturalWidth > 0) {
      westStreetImageReady = true;
    }
  }
  return westStreetImageReady ? cachedWestStreetImage : null;
}

function getWestStreet2Image(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedWestStreet2Image) {
    const img = new Image();
    img.onload = () => {
      westStreet2ImageReady = true;
    };
    img.src = WEST_STREET_2_URL;
    cachedWestStreet2Image = img;
    if (img.complete && img.naturalWidth > 0) {
      westStreet2ImageReady = true;
    }
  }
  return westStreet2ImageReady ? cachedWestStreet2Image : null;
}

function getEastStreetImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedEastStreetImage) {
    const img = new Image();
    img.onload = () => {
      eastStreetImageReady = true;
    };
    img.src = EAST_STREET_URL;
    cachedEastStreetImage = img;
    if (img.complete && img.naturalWidth > 0) {
      eastStreetImageReady = true;
    }
  }
  return eastStreetImageReady ? cachedEastStreetImage : null;
}

function getCastleBridgeImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedCastleBridgeImage) {
    const img = new Image();
    img.onload = () => {
      castleBridgeImageReady = true;
    };
    img.src = CASTLE_BRIDGE_URL;
    cachedCastleBridgeImage = img;
    if (img.complete && img.naturalWidth > 0) {
      castleBridgeImageReady = true;
    }
  }
  return castleBridgeImageReady ? cachedCastleBridgeImage : null;
}

/** Eagerly preload and build the plaza base plate, countryside vista, medieval streets, castle bridge, and vendor sprites at game boot */
export function preloadPlazaAssets(): void {
  if (typeof Image === 'undefined') return;
  getCleanMarketSquarePlate();
  getStyledGatewayFieldCanvas();
  getWestStreetImage();
  getWestStreet2Image();
  getEastStreetImage();
  getCastleBridgeImage();
  preloadCourtyardAssets();
  preloadCastleHallAssets();
  preloadHouseInteriorAssets();
  if (typeof document !== 'undefined') {
    getPlazaVendorSprites();
  }
}

function buildStyledGatewayFieldCanvas(img: HTMLImageElement): HTMLCanvasElement {
  // Full panoramic width at 2x resolution matching the crisp 1920x1080 upgraded plaza
  // Arch opening is 94x92 world px -> 188x184 native px; 360x200 gives generous doorway parallax slack.
  const w = 360;
  const h = 200;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 16, img.naturalWidth || 1345, (img.naturalHeight || 784) - 16, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const clampByte = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const isSkyPixel = b > r + 24 && b > 145 && ny < 0.46;
      if (isSkyPixel) {
        // Match the bright sunny blue-to-pale-cyan sky of the updated plaza archway
        const skyT = Math.min(1, ny / 0.36);
        const targetR = 88 + 96 * skyT;
        const targetG = 178 + 52 * skyT;
        const targetB = 236 + 10 * skyT;
        data[idx] = clampByte(r * 0.55 + targetR * 0.45);
        data[idx + 1] = clampByte(g * 0.55 + targetG * 0.45);
        data[idx + 2] = clampByte(b * 0.55 + targetB * 0.45);
        continue;
      }

      // Warm sunny pixel-art vibrancy matching the golden sandstone & lush greenery of the new plaza
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = 1.08;
      let nr = lum + (r - lum) * sat;
      let ng = lum + (g - lum) * sat;
      let nb = lum + (b - lum) * sat;

      nr = nr * 1.06 + 5;
      ng = ng * 1.04 + 3;
      nb = nb * 0.91;

      data[idx] = clampByte(nr);
      data[idx + 1] = clampByte(ng);
      data[idx + 2] = clampByte(nb);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function getStyledGatewayFieldCanvas(): HTMLCanvasElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedGatewayFieldImage) {
    const img = new Image();
    img.onload = () => {
      gatewayFieldReady = true;
      cachedStyledFieldCanvas = buildStyledGatewayFieldCanvas(img);
    };
    img.src = GATEWAY_FIELD_URL;
    cachedGatewayFieldImage = img;
    if (img.complete && img.naturalWidth > 0) {
      gatewayFieldReady = true;
      cachedStyledFieldCanvas = buildStyledGatewayFieldCanvas(img);
    }
  } else if (gatewayFieldReady && !cachedStyledFieldCanvas) {
    cachedStyledFieldCanvas = buildStyledGatewayFieldCanvas(cachedGatewayFieldImage);
  }
  return cachedStyledFieldCanvas;
}

/** Exact symmetrical inner arch opening test in 960x540 plate coordinates */
function isInsideArchOpening(px: number, py: number): boolean {
  if (py < 24 || py > 111.5 || px < 434 || px > 526) return false;
  if (py >= 66) return true;
  const dx = (px - 480) / 46.2;
  const dy = (66 - py) / 42.2;
  return dx * dx + dy * dy <= 1.0;
}

/**
 * Copy a rectangular region (specified in 960x540 logical units) on a high-res canvas,
 * optionally applying a vertical pixel slope (useful for perspective-angled booth counters).
 */
function cloneLogicalPatch(
  ctx: CanvasRenderingContext2D,
  srcCanvas: HTMLCanvasElement,
  scaleX: number,
  scaleY: number,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  slopeY = 0
): void {
  if (Math.abs(slopeY) < 1e-4) {
    ctx.drawImage(
      srcCanvas,
      Math.round(sx * scaleX),
      Math.round(sy * scaleY),
      Math.round(sw * scaleX),
      Math.round(sh * scaleY),
      Math.round(dx * scaleX),
      Math.round(dy * scaleY),
      Math.round(sw * scaleX),
      Math.round(sh * scaleY)
    );
    return;
  }

  // Column-wise blit follows angled wooden booth counters without smearing pixel crispness
  const cols = Math.max(1, Math.round(sw * scaleX));
  const srcH = Math.round(sh * scaleY);
  const sx0 = Math.round(sx * scaleX);
  const sy0 = Math.round(sy * scaleY);
  const dx0 = Math.round(dx * scaleX);
  const dy0 = Math.round(dy * scaleY);
  for (let c = 0; c < cols; c++) {
    const yShift = Math.round(c * slopeY * (scaleY / scaleX));
    ctx.drawImage(srcCanvas, sx0 + c, sy0, 1, srcH, dx0 + c, dy0 + yShift, 1, srcH);
  }
}

function buildCleanMarketSquarePlate(img: HTMLImageElement): HTMLCanvasElement {
  const natW = img.naturalWidth || PLAZA_MAP_W * 2;
  const natH = img.naturalHeight || PLAZA_MAP_H * 2;
  const scaleX = natW / PLAZA_MAP_W;
  const scaleY = natH / PLAZA_MAP_H;

  // Snapshot original plate so source patches are never contaminated by prior draws
  const srcSnap = document.createElement('canvas');
  srcSnap.width = natW;
  srcSnap.height = natH;
  const sctx = srcSnap.getContext('2d');
  if (sctx) {
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(img, 0, 0, natW, natH);
  }

  const canvas = document.createElement('canvas');
  canvas.width = natW;
  canvas.height = natH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(srcSnap, 0, 0);

  const patch = (
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    slopeY = 0
  ) => cloneLogicalPatch(ctx, srcSnap, scaleX, scaleY, sx, sy, sw, sh, dx, dy, slopeY);

  // 1. Erase drawn Tailor NPC in upper-right red/white stall (px=630..664, py=108..141)
  patch(614, 108, 17, 22, 630, 108);
  patch(664, 108, 18, 22, 646, 108);
  patch(615, 125, 17, 16, 630, 127, 0.11);
  patch(664, 132, 18, 15, 646, 130, 0.11);

  // 2. Erase drawn Green Merchant NPC in lower-left green stall (px=200..236, py=362..396)
  patch(181, 362, 19, 34, 200, 362);
  patch(236, 362, 18, 34, 218, 362);

  // Feathered brick clone helper so cobblestone erasures blend invisibly with zero rectangular seam
  const blendPatch = (
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    featherPx = 4
  ) => {
    const pw = Math.round(sw * scaleX);
    const ph = Math.round(sh * scaleY);
    const sImg = sctx?.getImageData(
      Math.round(sx * scaleX),
      Math.round(sy * scaleY),
      pw,
      ph
    );
    if (!sImg) return;
    const dImg = ctx.getImageData(Math.round(dx * scaleX), Math.round(dy * scaleY), pw, ph);
    const sd = sImg.data;
    const dd = dImg.data;
    const f = Math.max(1, Math.round(featherPx * scaleX));
    for (let y = 0; y < ph; y++) {
      const wy = Math.min(1, Math.min(y + 1, ph - y) / f);
      for (let x = 0; x < pw; x++) {
        const wx = Math.min(1, Math.min(x + 1, pw - x) / f);
        const w = Math.min(wx, wy);
        const idx = (y * pw + x) * 4;
        dd[idx] = Math.round(dd[idx] * (1 - w) + sd[idx] * w);
        dd[idx + 1] = Math.round(dd[idx + 1] * (1 - w) + sd[idx + 1] * w);
        dd[idx + 2] = Math.round(dd[idx + 2] * (1 - w) + sd[idx + 2] * w);
      }
    }
    ctx.putImageData(dImg, Math.round(dx * scaleX), Math.round(dy * scaleY));
  };

  // 3. Erase drawn Potion Mage on cobblestones (px=299..352, py=290..353) with feathered brick blending
  // Use matching horizontal cobblestone rows immediately to the right (px=354..394) & below (py=356..384)
  blendPatch(354, 303, 30, 52, 297, 303, 3);
  blendPatch(356, 303, 30, 52, 324, 303, 4);
  // Softly blend upper hat tip area near right edge of potion shelf
  blendPatch(354, 290, 20, 16, 330, 290, 3);
  blendPatch(354, 290, 18, 13, 315, 291, 3);
  // Subtle lower cobble continuity pass so mortar lines stay completely natural around cauldron
  blendPatch(304, 357, 46, 12, 302, 344, 3);

  // 4. Erase drawn Scribe NPC in lower-right striped stall (px=630..665, py=368..404)
  patch(616, 368, 16, 26, 630, 368);
  patch(665, 368, 18, 26, 646, 368);
  patch(617, 391, 17, 14, 630, 393, 0.12);
  patch(617, 391, 18, 14, 647, 395, 0.12);

  // 5. Erase drawn Blacksmith & Anvil (px=725..805, py=382..442)
  // Extend hanging sword rack & forge dark interior behind blacksmith head/torso
  patch(732, 382, 36, 18, 768, 382);
  // Extend lower dark wooden shelf edge cleanly behind anvil & blacksmith waist
  patch(730, 395, 16, 10, 746, 395);
  patch(730, 395, 16, 10, 762, 395);
  patch(730, 395, 16, 10, 778, 395);
  patch(730, 395, 11, 10, 794, 395);
  // Clean cobblestones behind anvil base & blacksmith feet
  patch(725, 442, 80, 19, 725, 405);
  patch(725, 442, 80, 19, 725, 424);

  // 6. Cut out ONLY the exact inner archway opening so our parallax countryside vista sits seamlessly behind it
  const roiX = Math.floor(432 * scaleX);
  const roiY = Math.floor(22 * scaleY);
  const roiW = Math.ceil(96 * scaleX);
  const roiH = Math.ceil(92 * scaleY);
  const roiImg = ctx.getImageData(roiX, roiY, roiW, roiH);
  const data = roiImg.data;

  for (let y = 0; y < roiH; y++) {
    const py = (roiY + y) / scaleY;
    for (let x = 0; x < roiW; x++) {
      const px = (roiX + x) / scaleX;
      if (isInsideArchOpening(px, py)) {
        data[(y * roiW + x) * 4 + 3] = 0;
      }
    }
  }
  ctx.putImageData(roiImg, roiX, roiY);

  return canvas;
}

function getCleanMarketSquarePlate(): HTMLCanvasElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedMarketImage) {
    const img = new Image();
    img.onload = () => {
      marketImageReady = true;
      cachedCleanMarketCanvas = buildCleanMarketSquarePlate(img);
    };
    img.src = MARKET_SQUARE_URL;
    cachedMarketImage = img;
    if (img.complete && img.naturalWidth > 0) {
      marketImageReady = true;
      cachedCleanMarketCanvas = buildCleanMarketSquarePlate(img);
    }
  } else if (marketImageReady && !cachedCleanMarketCanvas) {
    cachedCleanMarketCanvas = buildCleanMarketSquarePlate(cachedMarketImage);
  }
  return cachedCleanMarketCanvas;
}

interface DepthSliceSpec {
  sortY: number;
  poly: Array<[number, number]>;
}

/** Split upper tent roofs vs lower wooden counters so stall merchants stand cleanly behind counters */
const STATIC_OCCLUDER_SLICES: Array<{ id: string; spec: DepthSliceSpec }> = [
  {
    id: 'plaza_fountain',
    spec: {
      sortY: 192,
      // Pixel-tight 31-vertex contour hugging finial, narrow neck, upper bowl, inward indent & lower circular stone basin
      poly: [
        [2798, 74],
        [2805, 77],
        [2809, 86],
        [2805, 90],
        [2820, 93],
        [2830, 102],
        [2829, 111],
        [2820, 118],
        [2832, 119],
        [2847, 126],
        [2860, 136],
        [2870, 149],
        [2870, 168],
        [2858, 182],
        [2842, 192],
        [2822, 199],
        [2798, 202],
        [2774, 199],
        [2754, 192],
        [2738, 182],
        [2726, 168],
        [2726, 149],
        [2736, 136],
        [2749, 126],
        [2764, 119],
        [2776, 118],
        [2767, 111],
        [2766, 102],
        [2776, 93],
        [2791, 90],
        [2787, 86],
        [2791, 77],
      ],
    },
  },
  {
    id: 'plaza_fountain_jars',
    spec: {
      sortY: 206,
      // Tight contour following the twin terracotta amphoras without boxy cobblestone margins
      poly: [
        [2865, 168],
        [2885, 168],
        [2889, 179],
        [2888, 194],
        [2879, 200],
        [2869, 200],
        [2864, 206],
        [2845, 206],
        [2839, 198],
        [2839, 183],
        [2846, 175],
        [2861, 175],
      ],
    },
  },
  {
    id: 'left_blue_tent_roof',
    spec: {
      sortY: 210,
      // Tight conical silhouette following the blue-and-yellow tent canvas edges
      poly: [
        [2508, 74],
        [2516, 86],
        [2534, 104],
        [2555, 123],
        [2556, 154],
        [2564, 212],
        [2441, 214],
        [2438, 184],
        [2448, 156],
        [2456, 126],
        [2466, 110],
        [2490, 92],
      ],
    },
  },
  {
    id: 'plaza_left_barrels',
    spec: {
      sortY: 214,
      // Curved stepped silhouette hugging the 3 wooden barrels beside the blue tent (zero square padding)
      poly: [
        [2424, 153],
        [2445, 153],
        [2448, 165],
        [2441, 186],
        [2441, 210],
        [2432, 215],
        [2422, 213],
        [2418, 208],
        [2410, 204],
        [2408, 180],
        [2415, 173],
        [2420, 166],
      ],
    },
  },
  {
    id: 'shop_alchemy',
    spec: {
      sortY: 178,
      // Tight wooden shelf contour stopping cleanly at right post (x=2661) and hugging ONLY the right-side barrel
      poly: [
        [2556, 92],
        [2624, 75],
        [2664, 87],
        [2664, 98],
        [2661, 99],
        [2661, 122],
        [2674, 122],
        [2683, 130],
        [2683, 150],
        [2674, 158],
        [2661, 158],
        [2661, 162],
        [2590, 182],
        [2564, 174],
        [2561, 102],
        [2556, 100],
      ],
    },
  },
  {
    id: 'shop_bakery_counter',
    spec: {
      // Lower wooden counter & fruit baskets cleanly framing Mercador Téo's torso at y=251
      sortY: 286,
      poly: [
        [2478, 251],
        [2634, 251],
        [2636, 288],
        [2476, 288],
      ],
    },
  },
  {
    id: 'plaza_right_tents',
    spec: {
      sortY: 190,
      poly: [
        [2914, 98],
        [2998, 72],
        [3054, 92],
        [3114, 92],
        [3138, 138],
        [3154, 166],
        [3174, 168],
        [3174, 192],
        [2914, 192],
      ],
    },
  },
  {
    id: 'shop_books_counter',
    spec: {
      // Slanted lower wooden counter cleanly framing Escriba Otávio's torso
      sortY: 296,
      poly: [
        [2902, 250],
        [2968, 256],
        [3010, 261],
        [3012, 298],
        [2900, 292],
      ],
    },
  },
  {
    id: 'shop_tailor_counter',
    spec: {
      // Upper-right red/white tent wooden counter covering Costureira Helena's lower torso
      sortY: 24,
      poly: [
        [2908, -11],
        [2968, -6],
        [3032, -1],
        [3034, 26],
        [2906, 20],
      ],
    },
  },
  {
    id: 'shop_blacksmith',
    spec: {
      // Orange blacksmith tent roof & rear rack behind Ferreiro Breno (sortY=280) & Anvil (sortY=292)
      sortY: 262,
      poly: [
        [3098, 148],
        [3172, 210],
        [3178, 262],
        [3036, 262],
        [3038, 206],
      ],
    },
  },
];

function computeVendorFacing(
  npcX: number,
  npcY: number,
  player: PlayerState,
  defaultFacing: VendorFacing,
  forceTrack = false
): VendorFacing {
  const dx = player.x - npcX;
  const dy = player.y - npcY;
  const dist = Math.hypot(dx, dy);
  if (!forceTrack && dist > 92) {
    return defaultFacing;
  }
  if (Math.abs(dx) > Math.abs(dy) * 1.15) {
    return dx < 0 ? 'left' : 'right';
  }
  return 'down';
}

export function renderPlazaScene(params: PlazaRenderParams): void {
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
    nearestInteractable,
    activeShopId = null,
    plazaArrival,
    plazaExit,
    keyBindings,
    deps,
  } = params;

  // 1. Dark border slate backdrop behind camera framing
  ctx.fillStyle = '#090a0e';
  ctx.fillRect(0, 0, width, height);

  // 2. World-space Camera Transform
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 2a. Cropped Pixel-Art Countryside Vista sitting behind the open castle stone archway (with doorway parallax)
  drawGatewayCountrysideVista(ctx, player.x, player.y);

  // 2b. Clean Upgraded Pixel-Art Market Square Base Plate (drawn NPCs removed, arch opening cut out)
  const plate = getCleanMarketSquarePlate();
  if (plate) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(plate, PLAZA_MAP_X, PLAZA_MAP_Y, PLAZA_MAP_W, PLAZA_MAP_H);
    ctx.restore();
  } else {
    drawFallbackPlazaGround(ctx);
  }

  // Subtle recessed inner-arch rim shadow so the vista reads deeply beyond the castle gate
  drawArchwayRecessShadow(ctx);

  // 2c. Subtle Shadowed Alley Threshold Cues along the golden-emblem perimeter exits
  drawShadowedAlleyAccents(ctx, player, time, Boolean(plazaExit?.active));

  // 2d. Compact Natural Daylight Cast Shadows beneath characters
  drawSharpGateCastShadow(ctx, 2650, 207, 9.5, 11, 0.42); // Potion Mage
  drawSharpGateCastShadow(ctx, 3098, 287, 10.5, 11, 0.42); // Blacksmith
  if (!(plazaArrival?.active && plazaArrival.phase === 'fallen')) {
    drawSharpGateCastShadow(ctx, player.x, player.y + 10, 10, 12, 0.42); // Player
  }

  // 2e. Y-Sorted Protagonist, Static Booth Vendors, Brewing Mage + Cauldron, Blacksmith + Anvil, and 2.5D Occluders
  type PlazaDrawItem =
    | { kind: 'slice'; sortY: number; id: string; spec: DepthSliceSpec }
    | { kind: 'vendor_green'; sortY: number }
    | { kind: 'vendor_striped'; sortY: number }
    | { kind: 'vendor_tailor'; sortY: number }
    | { kind: 'mage_cauldron'; sortY: number }
    | { kind: 'vendor_mage'; sortY: number }
    | { kind: 'anvil_brazier'; sortY: number }
    | { kind: 'vendor_blacksmith'; sortY: number }
    | { kind: 'player'; sortY: number };

  const drawItems: PlazaDrawItem[] = [];

  for (const s of STATIC_OCCLUDER_SLICES) {
    drawItems.push({ kind: 'slice', sortY: s.spec.sortY, id: s.id, spec: s.spec });
  }

  // Static booth vendors standing neatly inside their stalls behind the wooden counters
  drawItems.push({ kind: 'vendor_tailor', sortY: -2 }); // Front counter occludes at 24
  drawItems.push({ kind: 'vendor_green', sortY: 258 }); // Front counter occludes at 286
  drawItems.push({ kind: 'vendor_striped', sortY: 262 }); // Front counter occludes at 296

  // Potion Mage stirring his bubbling cauldron cleanly forward of the glowing potion shelf
  drawItems.push({ kind: 'vendor_mage', sortY: 199 });
  drawItems.push({ kind: 'mage_cauldron', sortY: 207 });
  drawItems.push({ kind: 'anvil_brazier', sortY: 292 });
  drawItems.push({ kind: 'vendor_blacksmith', sortY: 280 });

  // Live Player Sprite
  drawItems.push({ kind: 'player', sortY: player.y + 8 });
  drawItems.sort((a, b) => a.sortY - b.sortY);

  const vendorSprites = getPlazaVendorSprites();
  const isInteractingSmith = activeShopId === 'shop_blacksmith';
  const smithBeatProgress = (time * 1.15) % 1;
  const smithHammerFrame =
    smithBeatProgress < 0.24
      ? 0
      : smithBeatProgress < 0.56
        ? 1
        : smithBeatProgress < 0.74
          ? 2
          : 3;

  const isInteractingMage = activeShopId === 'shop_alchemy';
  const mageStirProgress = (time * 1.05) % 1;
  const mageBrewFrame =
    mageStirProgress < 0.25
      ? 0
      : mageStirProgress < 0.5
        ? 1
        : mageStirProgress < 0.75
          ? 2
          : 3;

  for (const item of drawItems) {
    if (item.kind === 'slice') {
      if (plate) {
        drawOccludingPolygonSlice(ctx, plate, item.spec.poly);
      }
      if (item.id === 'plaza_fountain') {
        drawAnimatedFountainDetails(ctx, time);
      }
    } else if (item.kind === 'vendor_green') {
      const facing: VendorFacing =
        activeShopId === 'shop_bakery'
          ? computeVendorFacing(2538, 258, player, 'down', true)
          : 'down';
      drawStandardVendorSprite(ctx, vendorSprites.greenMerchant[facing], 2538, 258);
    } else if (item.kind === 'vendor_striped') {
      const facing: VendorFacing =
        activeShopId === 'shop_books'
          ? computeVendorFacing(2968, 262, player, 'down', true)
          : 'down';
      drawStandardVendorSprite(ctx, vendorSprites.stripedMerchant[facing], 2968, 262);
    } else if (item.kind === 'vendor_tailor') {
      const facing: VendorFacing =
        activeShopId === 'shop_tailor'
          ? computeVendorFacing(2966, -2, player, 'down', true)
          : 'down';
      drawStandardVendorSprite(ctx, vendorSprites.tailorMerchant[facing], 2966, -2);
    } else if (item.kind === 'mage_cauldron') {
      drawMageCauldronAndBrew(
        ctx,
        vendorSprites.cauldron,
        2624,
        206,
        time,
        !isInteractingMage,
        mageBrewFrame
      );
    } else if (item.kind === 'vendor_mage') {
      if (isInteractingMage) {
        const facing = computeVendorFacing(2650, 198, player, 'down', true);
        drawStandardVendorSprite(ctx, vendorSprites.potionMage.idle[facing], 2650, 198);
      } else {
        drawBrewingMageSprite(ctx, vendorSprites.potionMage.brew[mageBrewFrame], 2650, 198);
      }
    } else if (item.kind === 'anvil_brazier') {
      drawForgeAnvilAndSparks(
        ctx,
        vendorSprites.anvil,
        3070,
        286,
        time,
        !isInteractingSmith,
        smithHammerFrame === 2
      );
    } else if (item.kind === 'vendor_blacksmith') {
      if (isInteractingSmith) {
        const facing = computeVendorFacing(3098, 280, player, 'left', true);
        drawBlacksmithSprite(ctx, vendorSprites.blacksmith.idle[facing], 3098, 280);
      } else {
        drawBlacksmithSprite(
          ctx,
          vendorSprites.blacksmith.forge[smithHammerFrame],
          3098,
          280
        );
      }
    } else {
      deps.drawPixelPlayer(
        ctx,
        player,
        time,
        undefined,
        progress.activeHandItemId,
        plazaArrival
      );
    }
  }

  // 2g. Lit Wall Torches flanking the massive arched gateway & side gatepost lanterns
  drawGatewayWallTorches(ctx, time);

  // 2h. World-space primary interact cue
  if (
    nearestInteractable &&
    progress.gateFlashPhase !== 'flash_in' &&
    !plazaArrival?.active &&
    !plazaExit?.active
  ) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  // 2i. Compact world-space ambient speech bubble above Plaza merchants
  if (
    progress.npcSpeechBubble &&
    progress.npcSpeechTimer > 0 &&
    !activeShopId &&
    !plazaArrival?.active &&
    !plazaExit?.active
  ) {
    const ax = progress.npcSpeechAnchor?.x ?? 3098;
    const ay = progress.npcSpeechAnchor?.y ?? 226;
    deps.drawNpcSpeechBubble(
      ctx,
      ax,
      ay,
      progress.npcSpeechBubble,
      Math.min(1, progress.npcSpeechTimer * 2),
      176
    );
  }

  ctx.restore();

  // 3. Subtle cinematic edge framing keeping center cobblestones crisp
  ctx.fillStyle = getPlazaEdgeVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}

let cachedGradCtx: CanvasRenderingContext2D | null = null;
let cachedVigW = 0;
let cachedVigH = 0;
let cachedVigGrad: CanvasGradient | null = null;

function getPlazaEdgeVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): CanvasGradient {
  if (!cachedVigGrad || cachedGradCtx !== ctx || cachedVigW !== width || cachedVigH !== height) {
    cachedGradCtx = ctx;
    cachedVigW = width;
    cachedVigH = height;
    const g = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.42,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.84
    );
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, 'rgba(8, 7, 10, 0.24)');
    cachedVigGrad = g;
  }
  return cachedVigGrad;
}

function drawStandardVendorSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number
): void {
  // Exact 2x pixel scale of 22x27 -> 44x54 world px (matches 20x25 -> 40x50 hero 1:1)
  const drawW = 44;
  const drawH = 54;
  const drawX = Math.round(x - drawW / 2);
  const drawY = Math.round(y - drawH + 14);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawBlacksmithSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number
): void {
  // Exact 2x pixel scale of 24x28 -> 48x56 world px (extra headroom for overhead hammer swing)
  const drawW = 48;
  const drawH = 56;
  const drawX = Math.round(x - drawW / 2);
  const drawY = Math.round(y - drawH + 14);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawBrewingMageSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number
): void {
  // Exact 2x pixel scale of 24x28 -> 48x56 world px (gives reach for stirring ladle into cauldron)
  const drawW = 48;
  const drawH = 56;
  const drawX = Math.round(x - drawW / 2);
  const drawY = Math.round(y - drawH + 14);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function drawMageCauldronAndBrew(
  ctx: CanvasRenderingContext2D,
  cauldronSprite: HTMLCanvasElement,
  cx: number,
  cy: number,
  time: number,
  stirringActive: boolean,
  stirFrame: number
): void {
  const x = Math.round(cx);
  const y = Math.round(cy);
  const pulse = 0.72 + 0.28 * Math.sin(time * 5.2);
  const emberPulse = 0.68 + 0.32 * Math.sin(time * 8.4);

  ctx.save();

  // Soft ground shadow beneath the 3 iron cauldron feet
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 7, 17, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm glowing hearth embers flickering underneath the cauldron belly
  ctx.globalCompositeOperation = 'screen';
  const emberGlow = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 15);
  emberGlow.addColorStop(0, `rgba(255, 138, 48, ${0.46 * emberPulse})`);
  emberGlow.addColorStop(1, 'rgba(255, 92, 24, 0)');
  ctx.fillStyle = emberGlow;
  ctx.beginPath();
  ctx.arc(x, y + 6, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Sculpted 2x pixel-art cast-iron cauldron sprite (20x18 -> 40x36)
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cauldronSprite, x - 20, y - 24, 40, 36);

  // Swirling animated glowing potion surface inside the open cauldron rim (y - 17)
  const swirlOffset = stirringActive ? Math.round(Math.sin(time * 6.6) * 4) : 0;
  ctx.fillStyle = `rgba(116, 242, 236, ${0.72 + 0.22 * pulse})`;
  ctx.fillRect(x - 6 + swirlOffset, y - 17, 8, 2);
  ctx.fillStyle = `rgba(196, 114, 248, ${0.75 * pulse})`;
  ctx.fillRect(x - 9 - Math.round(swirlOffset * 0.5), y - 15, 6, 2);
  ctx.fillStyle = '#e8ffff';
  ctx.fillRect(x - 3 + swirlOffset, y - 17, 3, 1);

  // Arcane cyan-violet glow illuminating the cauldron mouth & cobblestones
  ctx.globalCompositeOperation = 'screen';
  const arcaneRadius = stirringActive ? (stirFrame === 1 || stirFrame === 3 ? 28 : 23) : 18;
  const brewGlow = ctx.createRadialGradient(x, y - 16, 2, x, y - 16, arcaneRadius);
  brewGlow.addColorStop(0, `rgba(110, 244, 238, ${stirringActive ? 0.36 * pulse : 0.2 * pulse})`);
  brewGlow.addColorStop(0.55, `rgba(156, 98, 242, ${stirringActive ? 0.22 * pulse : 0.12 * pulse})`);
  brewGlow.addColorStop(1, 'rgba(120, 70, 220, 0)');
  ctx.fillStyle = brewGlow;
  ctx.beginPath();
  ctx.arc(x, y - 16, arcaneRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Staggered rising & popping pixel potion bubbles
  const bubbleCount = stirringActive ? 4 : 2;
  for (let i = 0; i < bubbleCount; i++) {
    const cycle = (time * (0.95 + i * 0.14) + i * 0.27) % 1;
    const bx = Math.round(x - 8 + ((i * 5.3 + Math.sin(time * 2.4 + i) * 3) % 16));
    const by = Math.round(y - 16 - cycle * (stirringActive ? 14 : 9));
    const alpha = cycle < 0.78 ? 0.88 : (1 - cycle) / 0.22;
    const size = cycle < 0.35 ? 2 : cycle < 0.78 ? 3 : 2;
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(116, 246, 240, ${alpha})`
        : `rgba(202, 126, 250, ${alpha})`;
    ctx.fillRect(bx, by, size, size);
    if (size === 3) {
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
      ctx.fillRect(bx, by, 1, 1);
    }
  }

  // Soft rising wispy magical steam & floating arcane dust motes
  for (let i = 0; i < 3; i++) {
    const wisp = (time * 0.55 + i * 0.33) % 1;
    const wx = Math.round(x - 5 + i * 5 + Math.sin(time * 2.2 + i * 2.1) * 4);
    const wy = Math.round(y - 19 - wisp * 22);
    const wAlpha = Math.sin(wisp * Math.PI) * (stirringActive ? 0.34 : 0.2);
    ctx.fillStyle = `rgba(210, 245, 255, ${wAlpha})`;
    ctx.fillRect(wx, wy, 3, 2);
  }

  ctx.restore();
}

function drawForgeAnvilAndSparks(
  ctx: CanvasRenderingContext2D,
  anvilSprite: HTMLCanvasElement,
  ax: number,
  ay: number,
  time: number,
  forgingActive: boolean,
  isStrikeBeat: boolean
): void {
  const x = Math.round(ax);
  const y = Math.round(ay);
  const emberPulse = 0.72 + 0.28 * Math.sin(time * 9.5);

  ctx.save();

  // Ground contact shadow beneath oak stump
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(x - 16, y + 6, 32, 5);

  // Sculpted 2x pixel-art anvil sprite (20x18 -> 40x36, striking face at y - 18)
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(anvilSprite, x - 20, y - 24, 40, 36);

  // Glowing hot steel blade ingot resting on top of the anvil striking face while forging
  if (forgingActive) {
    ctx.fillStyle = `rgba(255, 138, 42, ${emberPulse})`;
    ctx.fillRect(x - 6, y - 20, 14, 3);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(x - 3, y - 20, 8, 2);

    // Subtle warm forge glow over anvil face
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(x + 2, y - 18, 2, x + 2, y - 18, isStrikeBeat ? 26 : 16);
    glow.addColorStop(0, `rgba(255, 178, 74, ${isStrikeBeat ? 0.45 : 0.2})`);
    glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + 2, y - 18, isStrikeBeat ? 26 : 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // Pixel spark burst flying from hammer impact on the glowing blade
    const burstCycle = (time * 1.15) % 1;
    if (burstCycle >= 0.56 && burstCycle <= 0.94) {
      const age = (burstCycle - 0.56) / 0.38;
      const sparkAlpha = Math.max(0, 1 - age);
      for (let i = 0; i < 6; i++) {
        const angle = -2.65 + i * 0.46 + Math.sin(time * 3 + i) * 0.14;
        const speed = 13 + (i % 3) * 8;
        const sx = Math.round(x + 2 + Math.cos(angle) * speed * age);
        const sy = Math.round(y - 20 + Math.sin(angle) * speed * age + age * age * 13);
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(255, 240, 150, ${sparkAlpha})`
            : `rgba(255, 148, 52, ${sparkAlpha})`;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
  }

  ctx.restore();
}

function drawFallbackPlazaGround(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#4e4437';
  ctx.fillRect(PLAZA_MAP_X, PLAZA_MAP_Y, PLAZA_MAP_W, PLAZA_MAP_H);
  ctx.fillStyle = '#8b7961';
  ctx.fillRect(PLAZA_MAP_X + 36, PLAZA_MAP_Y + 96, PLAZA_MAP_W - 72, PLAZA_MAP_H - 160);
}

function drawOccludingPolygonSlice(
  ctx: CanvasRenderingContext2D,
  plate: HTMLCanvasElement,
  poly: Array<[number, number]>
): void {
  if (poly.length < 3) return;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) {
    ctx.lineTo(poly[i][0], poly[i][1]);
  }
  ctx.closePath();
  ctx.clip();

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(plate, PLAZA_MAP_X, PLAZA_MAP_Y, PLAZA_MAP_W, PLAZA_MAP_H);
  ctx.restore();
}

function drawShadowedAlleyAccents(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  time: number,
  transitionActive: boolean
): void {
  ctx.save();

  // 1. West Golden-Gatepost Exit Passage (directly below left fleur-de-lis stone pillar, y=136..186)
  const westGrad = ctx.createLinearGradient(2320, 0, 2364, 0);
  westGrad.addColorStop(0, 'rgba(8, 8, 12, 0.52)');
  westGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.18)');
  westGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = westGrad;
  ctx.fillRect(2320, 136, 44, 52);

  // 2. East Golden-Gatepost Exit Passage (directly below right fleur-de-lis stone pillar, y=136..186)
  const eastGrad = ctx.createLinearGradient(3280, 0, 3236, 0);
  eastGrad.addColorStop(0, 'rgba(8, 8, 12, 0.52)');
  eastGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.18)');
  eastGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = eastGrad;
  ctx.fillRect(3236, 136, 44, 52);

  // Subtle proximity golden chevron (no interact button / no box border)
  if (!transitionActive) {
    const distWest = Math.hypot(player.x - 2344, player.y - 161);
    const distEast = Math.hypot(player.x - 3256, player.y - 161);
    const nearWest = distWest < 96;
    const nearEast = distEast < 96;
    if (nearWest || nearEast) {
      const dist = nearWest ? distWest : distEast;
      const prox = Math.max(0, Math.min(1, 1 - dist / 96));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = nearWest ? 2338 - drift : 3262 + drift;
      const cy = 161;

      ctx.beginPath();
      if (nearWest) {
        ctx.moveTo(cx + 5, cy - 6);
        ctx.lineTo(cx - 2, cy);
        ctx.lineTo(cx + 5, cy + 6);
      } else {
        ctx.moveTo(cx - 5, cy - 6);
        ctx.lineTo(cx + 2, cy);
        ctx.lineTo(cx - 5, cy + 6);
      }
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawGatewayCountrysideVista(
  ctx: CanvasRenderingContext2D,
  playerX: number,
  playerY: number
): void {
  const destX = 2753;
  const destY = -120;
  const destW = 94;
  const destH = 92;

  ctx.save();
  ctx.beginPath();
  ctx.rect(destX, destY, destW, destH);
  ctx.clip();

  // Sunny medieval sky + meadow fallback matching the updated plaza arch
  const skyGrad = ctx.createLinearGradient(0, destY, 0, destY + 38);
  skyGrad.addColorStop(0, '#5bb5ec');
  skyGrad.addColorStop(1, '#bce5f5');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(destX, destY, destW, 40);
  ctx.fillStyle = '#899a44';
  ctx.fillRect(destX, destY + 40, destW, destH - 40);

  const styledField = getStyledGatewayFieldCanvas();
  if (styledField) {
    // Native 2x source dimensions mapped cleanly onto 94x92 world px
    const srcW = destW * 2;
    const srcH = destH * 2;
    const maxSlackX = Math.max(0, (styledField.width - srcW) / 2 - 4);
    const maxSlackY = Math.max(0, (styledField.height - srcH) / 2 - 1);
    const centerSrcX = (styledField.width - srcW) / 2;
    const centerSrcY = (styledField.height - srcH) / 2;

    // Physical doorway parallax: moving right looks leftward through the arch, revealing the left horizon
    const dx = playerX - 2800;
    const dy = playerY - 140;
    const horizonOffsetX = Math.max(-maxSlackX, Math.min(maxSlackX, dx * 0.23));
    const offsetY = Math.max(-maxSlackY, Math.min(maxSlackY, dy * 0.032));
    const srcY = centerSrcY - offsetY;

    ctx.imageSmoothingEnabled = false;

    // Upper sky & distant grove plane: full far-horizon parallax shift
    const horizonSplitWorldY = 38;
    const horizonSplitSrcY = horizonSplitWorldY * 2;
    const farSrcX = centerSrcX - horizonOffsetX;
    ctx.drawImage(
      styledField,
      farSrcX,
      srcY,
      srcW,
      horizonSplitSrcY,
      destX,
      destY,
      destW,
      horizonSplitWorldY
    );

    // Ground meadow & winding cobblestone road: smooth perspective depth taper
    const stripWorldH = 2;
    const groundSpan = destH - horizonSplitWorldY;
    for (let rowY = horizonSplitWorldY; rowY < destH; rowY += stripWorldH) {
      const hSlice = Math.min(stripWorldH, destH - rowY);
      const t = (rowY - horizonSplitWorldY) / groundSpan;
      const depthScale = 1.0 - 0.62 * t;
      const stripSrcX = centerSrcX - horizonOffsetX * depthScale;
      ctx.drawImage(
        styledField,
        stripSrcX,
        srcY + rowY * 2,
        srcW,
        hSlice * 2,
        destX,
        destY + rowY,
        destW,
        hSlice
      );
    }
  }

  ctx.restore();
}

function drawArchwayRecessShadow(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(2754, -30);
  ctx.lineTo(2754, -76);
  ctx.ellipse(2800, -76, 46, 42, 0, Math.PI, 0, false);
  ctx.lineTo(2846, -30);
  ctx.closePath();
  ctx.clip();

  // Soft interior arch shadow grounding the vista deeply behind the castle wall
  ctx.strokeStyle = 'rgba(28, 22, 16, 0.22)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(2754, -30);
  ctx.lineTo(2754, -76);
  ctx.ellipse(2800, -76, 46, 42, 0, Math.PI, 0, false);
  ctx.lineTo(2846, -30);
  ctx.stroke();

  const thresholdGrad = ctx.createLinearGradient(0, -37, 0, -29);
  thresholdGrad.addColorStop(0, 'rgba(32, 24, 16, 0)');
  thresholdGrad.addColorStop(1, 'rgba(32, 24, 16, 0.22)');
  ctx.fillStyle = thresholdGrad;
  ctx.fillRect(2754, -37, 92, 8);
  ctx.restore();
}

function drawSharpGateCastShadow(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  halfWidth: number,
  shadowLen: number,
  strength = 1
): void {
  const dx = footX - PLAZA_GATE_LIGHT_X;
  const dy = Math.max(40, footY - PLAZA_GATE_LIGHT_Y);
  const len = Math.hypot(dx, dy) || 1;
  const dirX = dx / len;
  const dirY = dy / len;
  const perpX = -dirY;
  const perpY = dirX;

  const centerDist = Math.abs(footX - PLAZA_GATE_LIGHT_X);
  const baseAlpha = centerDist < 190 ? 0.52 : 0.38;
  const alpha = baseAlpha * (0.45 + 0.55 * Math.max(0, Math.min(1, strength)));

  const p1x = Math.round(footX - perpX * halfWidth);
  const p1y = Math.round(footY - perpY * (halfWidth * 0.45));
  const p2x = Math.round(footX + perpX * halfWidth);
  const p2y = Math.round(footY + perpY * (halfWidth * 0.45));
  const tipX = Math.round(footX + dirX * shadowLen);
  const tipY = Math.round(footY + dirY * (shadowLen * 0.72));
  const p3x = Math.round(tipX + perpX * (halfWidth * 0.62));
  const p3y = Math.round(tipY + perpY * (halfWidth * 0.3));
  const p4x = Math.round(tipX - perpX * (halfWidth * 0.62));
  const p4y = Math.round(tipY - perpY * (halfWidth * 0.3));

  ctx.save();
  ctx.fillStyle = `rgba(18, 14, 12, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.lineTo(p3x, p3y);
  ctx.lineTo(p4x, p4y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAnimatedFountainDetails(ctx: CanvasRenderingContext2D, time: number): void {
  const cx = 2798;
  const upperY = 104;
  const poolY = 146;

  ctx.save();

  // 1. Subtle shimmer on the upper finial dome & upper turquoise bowl (world y=74..108)
  const tipGlow = 0.35 + 0.35 * Math.sin(time * 5.2);
  ctx.fillStyle = `rgba(235, 252, 255, ${tipGlow})`;
  ctx.fillRect(cx - 1, 74, 2, 2);

  const upperGlints = [
    [cx - 11, upperY + 1],
    [cx + 9, upperY + 1],
    [cx - 5, upperY + 3],
    [cx + 5, upperY + 2],
  ];
  for (let i = 0; i < upperGlints.length; i++) {
    const a = Math.max(0, Math.sin(time * 3.8 + i * 1.7)) * 0.52;
    if (a > 0.08) {
      ctx.fillStyle = `rgba(232, 252, 255, ${a})`;
      ctx.fillRect(upperGlints[i][0], upperGlints[i][1], 2, 1);
    }
  }

  // 2. Falling water stream highlights strictly along the left (x=2770.5) & right (x=2825.5) cascades
  for (let i = 0; i < 6; i++) {
    const isLeft = i < 3;
    const streamX = isLeft ? 2770 : 2825;
    const dropT = (time * 1.95 + (i % 3) * 0.333 + (isLeft ? 0 : 0.17)) % 1;
    const dy = Math.round(110 + dropT * 29);
    const alpha = Math.sin(dropT * Math.PI) * 0.72;
    ctx.fillStyle = `rgba(226, 250, 255, ${alpha})`;
    ctx.fillRect(streamX, dy, 2, 3);
  }

  // 3. Lower turquoise basin ripples & glints strictly clipped inside the water ellipse
  ctx.beginPath();
  ctx.ellipse(cx, poolY, 53, 17.5, 0, 0, Math.PI * 2);
  ctx.clip();

  // Expanding concentric ripples around left (2770.5, 140) & right (2825.5, 140) splash points
  for (let s = 0; s < 2; s++) {
    const impactX = s === 0 ? 2770.5 : 2825.5;
    const impactY = 140;
    for (let r = 0; r < 2; r++) {
      const phase = (time * 0.78 + s * 0.35 + r * 0.5) % 1;
      const rx = 3.5 + phase * 14.5;
      const ry = 1.6 + phase * 5.8;
      ctx.strokeStyle = `rgba(224, 250, 255, ${(1 - phase) * 0.5})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(impactX, impactY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Soft splash foam highlight where stream meets basin water
    const splashPulse = 0.38 + 0.25 * Math.sin(time * 9.0 + s * 2.2);
    ctx.fillStyle = `rgba(235, 253, 255, ${splashPulse})`;
    ctx.fillRect(Math.round(impactX - 3), impactY - 1, 6, 2);
  }

  // Shimmering surface glints around the lower turquoise pool (clear of the central stone pedestal)
  const glints = [
    [cx - 38, poolY + 2],
    [cx - 24, poolY + 8],
    [cx - 10, poolY + 12],
    [cx + 12, poolY + 12],
    [cx + 26, poolY + 7],
    [cx + 38, poolY + 1],
    [cx - 34, poolY - 6],
    [cx + 34, poolY - 6],
  ];
  for (let i = 0; i < glints.length; i++) {
    const a = Math.max(0, Math.sin(time * 3.4 + i * 1.45)) * 0.52;
    if (a > 0.08) {
      ctx.fillStyle = `rgba(234, 252, 255, ${a})`;
      ctx.fillRect(glints[i][0], glints[i][1], 2.5, 1.2);
    }
  }

  ctx.restore();
}

function drawGatewayWallTorches(ctx: CanvasRenderingContext2D, time: number): void {
  // Archway stone pillar torches + flanking courtyard gatepost lanterns
  const lights = [
    { x: 2739, y: -80, radius: 28, isTorch: true },
    { x: 2861, y: -80, radius: 28, isTorch: true },
    { x: 2385, y: 98, radius: 24, isTorch: false },
    { x: 3216, y: 98, radius: 24, isTorch: false },
  ];

  ctx.save();
  for (let i = 0; i < lights.length; i++) {
    const l = lights[i];
    const flicker = 0.84 + 0.16 * Math.sin(time * 12.5 + i * 2.1);

    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.radius * flicker);
    glow.addColorStop(0, l.isTorch ? 'rgba(255, 224, 132, 0.34)' : 'rgba(255, 212, 120, 0.24)');
    glow.addColorStop(1, 'rgba(255, 152, 48, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.radius * flicker, 0, Math.PI * 2);
    ctx.fill();

    if (l.isTorch) {
      ctx.globalCompositeOperation = 'source-over';
      const tipOffset = Math.round(Math.sin(time * 16 + i) * 1.2);
      ctx.fillStyle = 'rgba(255, 246, 198, 0.78)';
      ctx.fillRect(l.x - 1, l.y - 5 + tipOffset, 2, 4);
    }
  }
  ctx.restore();
}

export function drawGateFlashOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: LevelProgress
): void {
  if (progress.gateFlashPhase === 'none') return;

  let alpha = 0;
  if (progress.gateFlashPhase === 'flash_in') {
    // Keep view clear during the initial 0.42s so the twin oak gate doors swinging open are visible
    const delay = 0.42;
    const span = Math.max(0.2, GATE_FLASH_IN_DURATION - delay);
    const t = Math.max(0, Math.min(1, (progress.gateFlashTimer - delay) / span));
    alpha = t * t * (1.25 - 0.25 * t);
  } else if (progress.gateFlashPhase === 'flash_out') {
    const t = Math.min(1, progress.gateFlashTimer / GATE_FLASH_OUT_DURATION);
    alpha = Math.pow(1 - t, 1.55);
  }

  alpha = Math.max(0, Math.min(1, alpha));
  if (alpha <= 0.005) return;

  ctx.save();
  const rad = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.08,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.78
  );
  rad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
  rad.addColorStop(0.55, `rgba(255, 252, 240, ${alpha})`);
  rad.addColorStop(1, `rgba(255, 242, 208, ${alpha})`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export function drawPlazaExitOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  plazaExit?: PlazaExitTransitionState
): void {
  if (!plazaExit?.active) return;

  const t = plazaExit.timer;
  const isRealTransition = plazaExit.destination !== 'preview_east';
  let fadeAlpha = 0;
  let textAlpha = 0;

  if (isRealTransition) {
    // Ultra-snappy cross-zone transition: 0..0.17s fade-out, instant swap at 0.17s, 0.17..0.38s fade-in
    if (t < 0.17) {
      const p = Math.max(0, Math.min(1, t / 0.17));
      fadeAlpha = p * p * (3 - 2 * p);
    } else {
      const p = Math.max(0, Math.min(1, (t - 0.17) / 0.21));
      fadeAlpha = 1 - p * p * (3 - 2 * p);
    }
  } else {
    // Quick East exit preview: 0..0.20s fade-out, 0.20..0.85s hold, 0.85..1.07s fade-in
    if (t < 0.2) {
      const p = Math.max(0, Math.min(1, t / 0.2));
      fadeAlpha = p * p * (3 - 2 * p);
    } else if (t < 0.85) {
      fadeAlpha = 1;
      const holdP = (t - 0.2) / 0.65;
      textAlpha =
        holdP < 0.2
          ? holdP / 0.2
          : holdP > 0.78
            ? Math.max(0, (1 - holdP) / 0.22)
            : 1;
    } else {
      const p = Math.max(0, Math.min(1, (t - 0.85) / 0.22));
      fadeAlpha = 1 - p * p * (3 - 2 * p);
    }
  }

  if (fadeAlpha <= 0.005) return;

  ctx.save();
  ctx.fillStyle = `rgba(7, 7, 10, ${fadeAlpha})`;
  ctx.fillRect(0, 0, width, height);

  if (textAlpha > 0.01) {
    const title = 'PASSAGEM LESTE — ALÉM DA PRAÇA';
    const sub = 'As vielas do lado leste ainda estão sendo preparadas...';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = `rgba(218, 172, 84, ${textAlpha * 0.65})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 120, height / 2 - 22);
    ctx.lineTo(width / 2 + 120, height / 2 - 22);
    ctx.stroke();

    ctx.font = '600 15px Georgia, "Times New Roman", serif';
    ctx.fillStyle = `rgba(244, 212, 138, ${textAlpha})`;
    ctx.fillText(title, width / 2, height / 2 - 2);

    ctx.font = '400 12px Inter, system-ui, sans-serif';
    ctx.fillStyle = `rgba(212, 206, 194, ${textAlpha * 0.82})`;
    ctx.fillText(sub, width / 2, height / 2 + 22);
  }

  ctx.restore();
}

// ============================================================================
// West Medieval Street ("Rua Medieval — Ala Oeste") Renderer
// ============================================================================
const WEST_STREET_FOREGROUND_POLYS: Array<Array<[number, number]>> = [
  // Far-left golden roof gable & stone chimney (px=0..146)
  [
    [WEST_STREET_MAP_X + 0, 384],
    [WEST_STREET_MAP_X + 52, 340],
    [WEST_STREET_MAP_X + 114, 384],
    [WEST_STREET_MAP_X + 114, 360],
    [WEST_STREET_MAP_X + 144, 360],
    [WEST_STREET_MAP_X + 146, 540],
    [WEST_STREET_MAP_X + 0, 540],
  ],
  // South-left hanging lantern post & gable (px=152..406)
  [
    [WEST_STREET_MAP_X + 154, 334],
    [WEST_STREET_MAP_X + 218, 334],
    [WEST_STREET_MAP_X + 218, 398],
    [WEST_STREET_MAP_X + 262, 398],
    [WEST_STREET_MAP_X + 328, 354],
    [WEST_STREET_MAP_X + 370, 388],
    [WEST_STREET_MAP_X + 406, 388],
    [WEST_STREET_MAP_X + 406, 540],
    [WEST_STREET_MAP_X + 154, 540],
  ],
  // South-center bush & red gable roof (px=384..638)
  [
    [WEST_STREET_MAP_X + 388, 376],
    [WEST_STREET_MAP_X + 418, 354],
    [WEST_STREET_MAP_X + 450, 364],
    [WEST_STREET_MAP_X + 492, 388],
    [WEST_STREET_MAP_X + 564, 356],
    [WEST_STREET_MAP_X + 638, 408],
    [WEST_STREET_MAP_X + 638, 540],
    [WEST_STREET_MAP_X + 388, 540],
  ],
  // South-right hanging lantern post & far-right golden roof gable (px=714..960)
  [
    [WEST_STREET_MAP_X + 714, 334],
    [WEST_STREET_MAP_X + 782, 334],
    [WEST_STREET_MAP_X + 782, 392],
    [WEST_STREET_MAP_X + 856, 340],
    [WEST_STREET_MAP_X + 914, 384],
    [WEST_STREET_MAP_X + 914, 360],
    [WEST_STREET_MAP_X + 960, 360],
    [WEST_STREET_MAP_X + 960, 540],
    [WEST_STREET_MAP_X + 714, 540],
  ],
];

export function renderWestStreetScene(params: PlazaRenderParams): void {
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
    nearestInteractable,
    plazaExit,
    houseTransition,
    westStreetCapture,
    keyBindings,
    deps,
  } = params;

  ctx.fillStyle = '#090a0e';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 1. Crisp Medieval Street Base Artwork
  const streetImg = getWestStreetImage();
  if (streetImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      streetImg,
      WEST_STREET_MAP_X,
      WEST_STREET_MAP_Y,
      WEST_STREET_MAP_W,
      WEST_STREET_MAP_H
    );
    ctx.restore();
  } else {
    ctx.fillStyle = '#5c4c3c';
    ctx.fillRect(WEST_STREET_MAP_X, WEST_STREET_MAP_Y, WEST_STREET_MAP_W, WEST_STREET_MAP_H);
  }

  // 2. Subtle East Return & West Continuation Threshold Shadows + Pulsing Golden Chevrons
  const eastX = WEST_STREET_MAP_X + WEST_STREET_MAP_W;
  const eastGrad = ctx.createLinearGradient(eastX, 0, eastX - 46, 0);
  eastGrad.addColorStop(0, 'rgba(8, 8, 12, 0.54)');
  eastGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.18)');
  eastGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = eastGrad;
  ctx.fillRect(eastX - 46, 212, 46, 134);

  const westX = WEST_STREET_MAP_X;
  const westGrad = ctx.createLinearGradient(westX, 0, westX + 46, 0);
  westGrad.addColorStop(0, 'rgba(8, 8, 12, 0.54)');
  westGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.18)');
  westGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = westGrad;
  ctx.fillRect(westX, 212, 46, 134);

  if (!plazaExit?.active) {
    const distToEast = eastX - player.x;
    const distToWest = player.x - westX;
    if (distToEast < 110) {
      const prox = Math.max(0, Math.min(1, 1 - distToEast / 110));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = eastX - 20 + drift;
      const cy = Math.max(228, Math.min(328, player.y));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 7);
      ctx.lineTo(cx + 3, cy);
      ctx.lineTo(cx - 5, cy + 7);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    } else if (distToWest < 110) {
      const prox = Math.max(0, Math.min(1, 1 - distToWest / 110));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = westX + 20 - drift;
      const cy = Math.max(228, Math.min(328, player.y));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx + 5, cy - 7);
      ctx.lineTo(cx - 3, cy);
      ctx.lineTo(cx + 5, cy + 7);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2b. Exact Arched Street House Doors (subtle highlight + inward swinging door leaves + warm firelight)
  drawStreetHouseDoorsLayer(ctx, 'west_street', streetImg, houseTransition, nearestInteractable, time);

  // 3. Grounded Daylight Shadow + Y-Sorted Live Player & Cutscene Knights
  const steppingIntoHouse =
    houseTransition?.active &&
    houseTransition.streetZone === 'west_street' &&
    (houseTransition.phase === 'walk_in' || houseTransition.phase === 'step_out');
  const doorStepAlpha =
    steppingIntoHouse && houseTransition.direction === 'enter'
      ? Math.max(0.18, 1 - Math.max(0, (houseTransition.timer - 0.48) / 0.24) * 0.82)
      : 1;

  const captureActive = Boolean(westStreetCapture?.active);
  if (captureActive && westStreetCapture) {
    drawCaptureDustPuffs(ctx, westStreetCapture.dustPuffs);

    type CaptureDrawEntry =
      | { kind: 'player'; sortY: number }
      | { kind: 'knight'; sortY: number; knight: (typeof westStreetCapture.knights)[number] };

    const entries: CaptureDrawEntry[] = [{ kind: 'player', sortY: player.y + 8 }];
    for (const k of westStreetCapture.knights) {
      entries.push({ kind: 'knight', sortY: k.y + 8, knight: k });
    }
    entries.sort((a, b) => a.sortY - b.sortY);

    for (const entry of entries) {
      if (entry.kind === 'knight') {
        drawCaptureKnight(ctx, entry.knight, time);
      } else if (westStreetCapture.playerSeized || westStreetCapture.playerDragged) {
        drawDraggedProtagonist(ctx, player, westStreetCapture.strugglePhase);
      } else {
        ctx.save();
        ctx.fillStyle = 'rgba(16, 13, 10, 0.42)';
        ctx.beginPath();
        ctx.ellipse(player.x, player.y + 10, 11, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
        ctx.restore();
      }
    }

    if (westStreetCapture.shockTimer > 0) {
      drawAmbushShockCue(ctx, player.x, player.y, westStreetCapture.shockTimer);
    }
  } else {
    ctx.save();
    ctx.globalAlpha = doorStepAlpha;
    ctx.fillStyle = 'rgba(16, 13, 10, 0.42)';
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 10, 11, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
    ctx.restore();
  }

  // 3b. Curved Stone Archway Overhead Lintel masking protagonist cleanly as they enter/exit the door
  drawStreetDoorOverheadArch(ctx, 'west_street', streetImg, houseTransition);

  // 4. 2.5D Foreground South Gable Roofs & Hanging Lantern Posts occluding player along south curb
  if (streetImg) {
    for (const poly of WEST_STREET_FOREGROUND_POLYS) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i][0], poly[i][1]);
      }
      ctx.closePath();
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        streetImg,
        WEST_STREET_MAP_X,
        WEST_STREET_MAP_Y,
        WEST_STREET_MAP_W,
        WEST_STREET_MAP_H
      );
      ctx.restore();
    }
  }

  // 4b. Continuous Looping Pixel-Art Chimney Smoke Plumes
  drawStreetChimneySmokes(ctx, WEST_STREET_CHIMNEYS, time);

  // 5. Warm Flickering Hanging Street Lantern & Lit Window Halos
  const lanterns = [
    { x: WEST_STREET_MAP_X + 478, y: 110, radius: 42, alpha: 0.34 },
    { x: WEST_STREET_MAP_X + 202, y: 378, radius: 40, alpha: 0.34 },
    { x: WEST_STREET_MAP_X + 730, y: 378, radius: 40, alpha: 0.34 },
    // Warm lit house windows
    { x: WEST_STREET_MAP_X + 46, y: 140, radius: 30, alpha: 0.24 },
    { x: WEST_STREET_MAP_X + 168, y: 120, radius: 32, alpha: 0.24 },
    { x: WEST_STREET_MAP_X + 284, y: 142, radius: 30, alpha: 0.24 },
    { x: WEST_STREET_MAP_X + 902, y: 140, radius: 30, alpha: 0.24 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i];
    const flicker = 0.88 + 0.12 * Math.sin(time * (i < 3 ? 11.2 : 5.4) + i * 2.3);
    const glow = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.radius * flicker);
    glow.addColorStop(0, `rgba(255, 224, 132, ${l.alpha})`);
    glow.addColorStop(1, 'rgba(255, 148, 42, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.radius * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. World-space Interact Cue (House Doors)
  if (nearestInteractable && !plazaExit?.active && !houseTransition?.active && !captureActive) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  ctx.restore();

  // 7. Subtle Cinematic Edge Framing
  ctx.fillStyle = getPlazaEdgeVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}

// ============================================================================
// West Medieval Street Segment 2 ("Rua Medieval — Curva do Mercado") Renderer
// ============================================================================
const WEST_STREET_2_FOREGROUND_POLYS: Array<Array<[number, number]>> = [
  // Far-left golden gable roof & stone chimney along outer bend (px=0..172)
  [
    [WEST_STREET_2_MAP_X + 0, 360],
    [WEST_STREET_2_MAP_X + 40, 360],
    [WEST_STREET_2_MAP_X + 42, 382],
    [WEST_STREET_2_MAP_X + 94, 338],
    [WEST_STREET_2_MAP_X + 172, 404],
    [WEST_STREET_2_MAP_X + 172, 540],
    [WEST_STREET_2_MAP_X + 0, 540],
  ],
  // South-left hanging wooden lantern post (px=174..242)
  [
    [WEST_STREET_2_MAP_X + 174, 332],
    [WEST_STREET_2_MAP_X + 242, 332],
    [WEST_STREET_2_MAP_X + 242, 420],
    [WEST_STREET_2_MAP_X + 202, 420],
    [WEST_STREET_2_MAP_X + 202, 540],
    [WEST_STREET_2_MAP_X + 174, 540],
  ],
  // South-mid-left red gable roof (px=318..472)
  [
    [WEST_STREET_2_MAP_X + 318, 412],
    [WEST_STREET_2_MAP_X + 396, 352],
    [WEST_STREET_2_MAP_X + 472, 412],
    [WEST_STREET_2_MAP_X + 472, 540],
    [WEST_STREET_2_MAP_X + 318, 540],
  ],
  // South-center leafy bushes & red gable roof (px=450..706)
  [
    [WEST_STREET_2_MAP_X + 450, 396],
    [WEST_STREET_2_MAP_X + 480, 376],
    [WEST_STREET_2_MAP_X + 500, 382],
    [WEST_STREET_2_MAP_X + 538, 352],
    [WEST_STREET_2_MAP_X + 582, 366],
    [WEST_STREET_2_MAP_X + 586, 396],
    [WEST_STREET_2_MAP_X + 634, 352],
    [WEST_STREET_2_MAP_X + 706, 410],
    [WEST_STREET_2_MAP_X + 706, 540],
    [WEST_STREET_2_MAP_X + 450, 540],
  ],
  // South-right bush, hanging lantern post, chimney & far-right golden gable roof (px=706..960)
  [
    [WEST_STREET_2_MAP_X + 706, 404],
    [WEST_STREET_2_MAP_X + 736, 390],
    [WEST_STREET_2_MAP_X + 738, 332],
    [WEST_STREET_2_MAP_X + 804, 332],
    [WEST_STREET_2_MAP_X + 806, 360],
    [WEST_STREET_2_MAP_X + 848, 360],
    [WEST_STREET_2_MAP_X + 894, 338],
    [WEST_STREET_2_MAP_X + 960, 392],
    [WEST_STREET_2_MAP_X + 960, 540],
    [WEST_STREET_2_MAP_X + 706, 540],
  ],
];

export function renderWestStreet2Scene(params: PlazaRenderParams): void {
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
    nearestInteractable,
    plazaExit,
    houseTransition,
    keyBindings,
    deps,
  } = params;

  ctx.fillStyle = '#090a0e';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 1. Crisp Pixel-Art Curved Medieval Market Street Artwork
  const streetImg = getWestStreet2Image();
  if (streetImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      streetImg,
      WEST_STREET_2_MAP_X,
      WEST_STREET_2_MAP_Y,
      WEST_STREET_2_MAP_W,
      WEST_STREET_2_MAP_H
    );
    ctx.restore();
  } else {
    ctx.fillStyle = '#5c4c3c';
    ctx.fillRect(
      WEST_STREET_2_MAP_X,
      WEST_STREET_2_MAP_Y,
      WEST_STREET_2_MAP_W,
      WEST_STREET_2_MAP_H
    );
  }

  // 2. Subtle East Return Passage Shadow + Pulsing Golden Chevron & Subtle North Road Edge Gradient
  const eastX = WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W;
  const eastGrad = ctx.createLinearGradient(eastX, 0, eastX - 46, 0);
  eastGrad.addColorStop(0, 'rgba(8, 8, 12, 0.54)');
  eastGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.18)');
  eastGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = eastGrad;
  ctx.fillRect(eastX - 46, 212, 46, 134);

  const northGrad = ctx.createLinearGradient(0, WEST_STREET_2_MAP_Y, 0, WEST_STREET_2_MAP_Y + 42);
  northGrad.addColorStop(0, 'rgba(8, 8, 12, 0.44)');
  northGrad.addColorStop(0.6, 'rgba(12, 10, 14, 0.14)');
  northGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = northGrad;
  ctx.fillRect(WEST_STREET_2_MAP_X + 64, WEST_STREET_2_MAP_Y, 138, 42);

  if (!plazaExit?.active) {
    const distToEast = eastX - player.x;
    const distToNorth = player.y - WEST_STREET_2_MAP_Y;
    if (distToEast < 110 && player.y >= 198) {
      const prox = Math.max(0, Math.min(1, 1 - distToEast / 110));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = eastX - 20 + drift;
      const cy = Math.max(228, Math.min(328, player.y));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy - 7);
      ctx.lineTo(cx + 3, cy);
      ctx.lineTo(cx - 5, cy + 7);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    } else if (distToNorth < 115 && player.x <= WEST_STREET_2_MAP_X + 206) {
      const prox = Math.max(0, Math.min(1, 1 - distToNorth / 115));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = Math.max(WEST_STREET_2_MAP_X + 86, Math.min(WEST_STREET_2_MAP_X + 178, player.x));
      const cy = WEST_STREET_2_MAP_Y + 20 - drift;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy + 5);
      ctx.lineTo(cx, cy - 3);
      ctx.lineTo(cx + 7, cy + 5);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2b. Exact Arched Street House Doors (subtle highlight + inward swinging door leaves + warm firelight)
  drawStreetHouseDoorsLayer(ctx, 'west_street_2', streetImg, houseTransition, nearestInteractable, time);

  // 3. Grounded Daylight Shadow + Live Player Sprite
  const steppingIntoHouse =
    houseTransition?.active &&
    houseTransition.streetZone === 'west_street_2' &&
    (houseTransition.phase === 'walk_in' || houseTransition.phase === 'step_out');
  const doorStepAlpha =
    steppingIntoHouse && houseTransition.direction === 'enter'
      ? Math.max(0.18, 1 - Math.max(0, (houseTransition.timer - 0.48) / 0.24) * 0.82)
      : 1;

  ctx.save();
  ctx.globalAlpha = doorStepAlpha;
  ctx.fillStyle = 'rgba(16, 13, 10, 0.42)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 10, 11, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
  ctx.restore();

  // 3b. Curved Stone Archway Overhead Lintel masking protagonist cleanly as they enter/exit the door
  drawStreetDoorOverheadArch(ctx, 'west_street_2', streetImg, houseTransition);

  // 4. 2.5D Foreground South Roofs, Bushes & Hanging Lantern Posts
  if (streetImg) {
    for (const poly of WEST_STREET_2_FOREGROUND_POLYS) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i][0], poly[i][1]);
      }
      ctx.closePath();
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        streetImg,
        WEST_STREET_2_MAP_X,
        WEST_STREET_2_MAP_Y,
        WEST_STREET_2_MAP_W,
        WEST_STREET_2_MAP_H
      );
      ctx.restore();
    }
  }

  // 4b. Continuous Looping Pixel-Art Chimney Smoke Plumes
  drawStreetChimneySmokes(ctx, WEST_STREET_2_CHIMNEYS, time);

  // 5. Warm Flickering Hanging Street Lantern & Window Light Halos
  const lanterns = [
    { x: WEST_STREET_2_MAP_X + 40, y: 184, radius: 40, alpha: 0.34 },
    { x: WEST_STREET_2_MAP_X + 516, y: 108, radius: 44, alpha: 0.34 },
    { x: WEST_STREET_2_MAP_X + 222, y: 378, radius: 42, alpha: 0.34 },
    { x: WEST_STREET_2_MAP_X + 756, y: 378, radius: 42, alpha: 0.34 },
    // Warm lit house windows
    { x: WEST_STREET_2_MAP_X + 648, y: 122, radius: 34, alpha: 0.24 },
    { x: WEST_STREET_2_MAP_X + 762, y: 146, radius: 30, alpha: 0.24 },
    { x: WEST_STREET_2_MAP_X + 920, y: 146, radius: 30, alpha: 0.24 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i];
    const flicker = 0.88 + 0.12 * Math.sin(time * (i < 4 ? 11.2 : 5.4) + i * 2.1);
    const glow = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.radius * flicker);
    glow.addColorStop(0, `rgba(255, 224, 132, ${l.alpha})`);
    glow.addColorStop(1, 'rgba(255, 148, 42, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.radius * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 5b. World-space Interact Cue (House Doors)
  if (nearestInteractable && !plazaExit?.active && !houseTransition?.active) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  ctx.restore();

  // 6. Subtle Cinematic Edge Framing
  ctx.fillStyle = getPlazaEdgeVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}

// ============================================================================
// Castle Bridge ("Ponte do Castelo") Renderer — Animated Moat Water & Lighting
// ============================================================================
const CASTLE_MOAT_LEFT_POLY: Array<[number, number]> = [
  [CASTLE_BRIDGE_MAP_X + 0, 362],
  [CASTLE_BRIDGE_MAP_X + 66, 366],
  [CASTLE_BRIDGE_MAP_X + 114, 354],
  [CASTLE_BRIDGE_MAP_X + 150, 326],
  [CASTLE_BRIDGE_MAP_X + 190, 304],
  [CASTLE_BRIDGE_MAP_X + 336, 304],
  [CASTLE_BRIDGE_MAP_X + 316, 396],
  [CASTLE_BRIDGE_MAP_X + 298, 464],
  [CASTLE_BRIDGE_MAP_X + 278, 492],
  [CASTLE_BRIDGE_MAP_X + 278, 540],
  [CASTLE_BRIDGE_MAP_X + 112, 540],
  [CASTLE_BRIDGE_MAP_X + 82, 514],
  [CASTLE_BRIDGE_MAP_X + 36, 486],
  [CASTLE_BRIDGE_MAP_X + 0, 480],
];

const CASTLE_MOAT_RIGHT_POLY: Array<[number, number]> = [
  [CASTLE_BRIDGE_MAP_X + 624, 304],
  [CASTLE_BRIDGE_MAP_X + 764, 304],
  [CASTLE_BRIDGE_MAP_X + 802, 326],
  [CASTLE_BRIDGE_MAP_X + 848, 354],
  [CASTLE_BRIDGE_MAP_X + 904, 364],
  [CASTLE_BRIDGE_MAP_X + 960, 364],
  [CASTLE_BRIDGE_MAP_X + 960, 474],
  [CASTLE_BRIDGE_MAP_X + 914, 482],
  [CASTLE_BRIDGE_MAP_X + 870, 508],
  [CASTLE_BRIDGE_MAP_X + 844, 540],
  [CASTLE_BRIDGE_MAP_X + 682, 540],
  [CASTLE_BRIDGE_MAP_X + 682, 492],
  [CASTLE_BRIDGE_MAP_X + 662, 464],
  [CASTLE_BRIDGE_MAP_X + 644, 396],
];

// Keep the two lower hanging bridge banners & brass poles razor-sharp over the animated moat water
const CASTLE_BANNER_STATIC_MASKS: Array<Array<[number, number]>> = [
  [
    [CASTLE_BRIDGE_MAP_X + 254, 294],
    [CASTLE_BRIDGE_MAP_X + 320, 294],
    [CASTLE_BRIDGE_MAP_X + 318, 412],
    [CASTLE_BRIDGE_MAP_X + 306, 496],
    [CASTLE_BRIDGE_MAP_X + 272, 496],
    [CASTLE_BRIDGE_MAP_X + 258, 416],
  ],
  [
    [CASTLE_BRIDGE_MAP_X + 640, 294],
    [CASTLE_BRIDGE_MAP_X + 706, 294],
    [CASTLE_BRIDGE_MAP_X + 702, 416],
    [CASTLE_BRIDGE_MAP_X + 688, 496],
    [CASTLE_BRIDGE_MAP_X + 654, 496],
    [CASTLE_BRIDGE_MAP_X + 642, 412],
  ],
];

// Upper castle archway lintel & iron portcullis tips framing overhead in 2.5D
const CASTLE_GATE_ARCH_OCCLUDER: Array<[number, number]> = [
  [CASTLE_BRIDGE_MAP_X + 408, 48],
  [CASTLE_BRIDGE_MAP_X + 552, 48],
  [CASTLE_BRIDGE_MAP_X + 552, 134],
  [CASTLE_BRIDGE_MAP_X + 532, 126],
  [CASTLE_BRIDGE_MAP_X + 428, 126],
  [CASTLE_BRIDGE_MAP_X + 408, 134],
];

function clipPolygonPath(ctx: CanvasRenderingContext2D, poly: Array<[number, number]>): void {
  ctx.beginPath();
  ctx.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) {
    ctx.lineTo(poly[i][0], poly[i][1]);
  }
  ctx.closePath();
  ctx.clip();
}

function drawAnimatedCastleMoatWater(
  ctx: CanvasRenderingContext2D,
  bridgeImg: HTMLImageElement,
  time: number
): void {
  const natW = bridgeImg.naturalWidth || 1672;
  const natH = bridgeImg.naturalHeight || 941;
  const scaleX = natW / CASTLE_BRIDGE_MAP_W;
  const scaleY = natH / CASTLE_BRIDGE_MAP_H;

  const drawMoatRegion = (
    poly: Array<[number, number]>,
    xStart: number,
    xEnd: number,
    phaseOffset: number,
    reflectWindowX: number,
    reflectLanternX: number
  ): void => {
    ctx.save();
    clipPolygonPath(ctx, poly);

    // 1. Real-time horizontal wave-slice distortion directly from the painted moat water & reflections
    const stripH = 3;
    ctx.imageSmoothingEnabled = false;
    for (let ly = 302; ly < 540; ly += stripH) {
      const depthFactor = 0.72 + ((ly - 302) / 238) * 0.55;
      const waveDx =
        (Math.sin(ly * 0.145 - time * 2.25 + phaseOffset) * 1.35 +
          Math.cos(ly * 0.29 + time * 1.55 - phaseOffset) * 0.65) *
        depthFactor;
      const sy = Math.floor(ly * scaleY);
      const sh = Math.max(1, Math.ceil((stripH + 0.5) * scaleY));
      const sx = Math.max(0, Math.floor(xStart * scaleX));
      const sw = Math.min(natW - sx, Math.ceil((xEnd - xStart) * scaleX));

      ctx.drawImage(
        bridgeImg,
        sx,
        sy,
        sw,
        sh,
        CASTLE_BRIDGE_MAP_X + xStart + waveDx,
        CASTLE_BRIDGE_MAP_Y + ly,
        xEnd - xStart,
        stripH + 0.4
      );
    }

    // 2. Subtle drifting pixel water ripples & surface glints across the deep blue moat
    for (let i = 0; i < 16; i++) {
      const ry = 314 + i * 14 + Math.sin(time * 1.4 + i * 1.3 + phaseOffset) * 1.4;
      const span = xEnd - xStart - 36;
      const rawX = ((i * 59 + time * (6.5 + (i % 3) * 2.6) + phaseOffset * 40) % span) + xStart + 14;
      const len = 10 + (i % 4) * 5;
      const alpha = (0.09 + 0.08 * Math.sin(time * 2.6 + i * 1.9)) * (0.75 + 0.25 * Math.cos(i));
      ctx.fillStyle = `rgba(132, 224, 240, ${alpha})`;
      ctx.fillRect(Math.round(CASTLE_BRIDGE_MAP_X + rawX), Math.round(ry), len, 1.5);
    }

    // 3. Soft shimmering golden reflections dancing on the water beneath the tower window & bridge lantern
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 10; i++) {
      const wy = 368 + i * 11;
      const sway = Math.sin(time * 3.1 + i * 0.85 + phaseOffset) * 3.2;
      const rw = 10 + Math.sin(time * 2.4 + i * 1.4) * 4;
      const rAlpha = (0.16 + 0.1 * Math.sin(time * 4.2 + i * 1.1)) * (1 - i * 0.055);
      ctx.fillStyle = `rgba(255, 198, 96, ${Math.max(0.03, rAlpha)})`;
      ctx.fillRect(
        Math.round(CASTLE_BRIDGE_MAP_X + reflectWindowX - rw / 2 + sway),
        Math.round(wy),
        Math.max(4, Math.round(rw)),
        2
      );
    }

    const lanternRefPulse = 0.82 + 0.18 * Math.sin(time * 6.4 + phaseOffset);
    const lGlow = ctx.createRadialGradient(
      CASTLE_BRIDGE_MAP_X + reflectLanternX,
      374,
      3,
      CASTLE_BRIDGE_MAP_X + reflectLanternX,
      374,
      46 * lanternRefPulse
    );
    lGlow.addColorStop(0, 'rgba(255, 192, 86, 0.22)');
    lGlow.addColorStop(0.55, 'rgba(255, 148, 48, 0.09)');
    lGlow.addColorStop(1, 'rgba(255, 130, 36, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.ellipse(
      CASTLE_BRIDGE_MAP_X + reflectLanternX,
      374,
      34 * lanternRefPulse,
      48 * lanternRefPulse,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // 4. Gentle shoreline water-lap shimmer hugging the top stone/moss waterline
    const lapAlpha = 0.14 + 0.08 * Math.sin(time * 2.8 + phaseOffset);
    ctx.strokeStyle = `rgba(168, 236, 246, ${lapAlpha})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1] + 2);
    for (let i = 1; i <= 5; i++) {
      ctx.lineTo(poly[i][0], poly[i][1] + 2 + Math.sin(time * 2.4 + i) * 0.8);
    }
    ctx.stroke();

    ctx.restore();
  };

  drawMoatRegion(CASTLE_MOAT_LEFT_POLY, 0, 338, 0, 102, 268);
  drawMoatRegion(CASTLE_MOAT_RIGHT_POLY, 622, 960, 2.35, 858, 692);

  // Restore crisp static hanging bridge banners & brass poles over the animated water edge
  for (const mask of CASTLE_BANNER_STATIC_MASKS) {
    ctx.save();
    clipPolygonPath(ctx, mask);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      bridgeImg,
      CASTLE_BRIDGE_MAP_X,
      CASTLE_BRIDGE_MAP_Y,
      CASTLE_BRIDGE_MAP_W,
      CASTLE_BRIDGE_MAP_H
    );
    ctx.restore();
  }
}

export function renderCastleBridgeScene(params: PlazaRenderParams): void {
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

  // 1. Crisp Pixel-Art Castle Bridge Base Artwork + Animated Rippling Moat Water
  const bridgeImg = getCastleBridgeImage();
  if (bridgeImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      bridgeImg,
      CASTLE_BRIDGE_MAP_X,
      CASTLE_BRIDGE_MAP_Y,
      CASTLE_BRIDGE_MAP_W,
      CASTLE_BRIDGE_MAP_H
    );
    ctx.restore();

    drawAnimatedCastleMoatWater(ctx, bridgeImg, time);
  } else {
    ctx.fillStyle = '#2d3a46';
    ctx.fillRect(
      CASTLE_BRIDGE_MAP_X,
      CASTLE_BRIDGE_MAP_Y,
      CASTLE_BRIDGE_MAP_W,
      CASTLE_BRIDGE_MAP_H
    );
  }

  // 2. Subtle South Return Passage Threshold Shadow & Pulsing Golden Chevron
  const southY = CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H;
  const southGrad = ctx.createLinearGradient(0, southY, 0, southY - 46);
  southGrad.addColorStop(0, 'rgba(8, 8, 12, 0.56)');
  southGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.2)');
  southGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = southGrad;
  ctx.fillRect(CASTLE_BRIDGE_MAP_X + 340, southY - 46, 280, 46);

  if (!plazaExit?.active) {
    const distToSouth = southY - player.y;
    if (distToSouth < 115) {
      const prox = Math.max(0, Math.min(1, 1 - distToSouth / 115));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = Math.max(CASTLE_BRIDGE_MAP_X + 372, Math.min(CASTLE_BRIDGE_MAP_X + 588, player.x));
      const cy = southY - 20 + drift;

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
    } else if (
      player.y < CASTLE_BRIDGE_MAP_Y + 255 &&
      player.x >= CASTLE_BRIDGE_MAP_X + 410 &&
      player.x <= CASTLE_BRIDGE_MAP_X + 550
    ) {
      const distToGate = Math.max(0, player.y - (CASTLE_BRIDGE_MAP_Y + 162));
      const prox = Math.max(0, Math.min(1, 1 - distToGate / 95));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = CASTLE_BRIDGE_MAP_X + 480;
      const cy = CASTLE_BRIDGE_MAP_Y + 174 - drift;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy + 5);
      ctx.lineTo(cx, cy - 3);
      ctx.lineTo(cx + 7, cy + 5);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.32 + 0.58 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  // 3. Grounded Daylight Shadow + Live Player Sprite
  ctx.save();
  ctx.fillStyle = 'rgba(16, 13, 10, 0.44)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 10, 11, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);

  // Subtle ambient archway tunnel shade when stepping under the portcullis arch
  if (player.y < CASTLE_BRIDGE_MAP_Y + 202) {
    const depth = Math.max(0, Math.min(1, (CASTLE_BRIDGE_MAP_Y + 202 - player.y) / 50));
    ctx.save();
    ctx.fillStyle = `rgba(10, 11, 18, ${0.26 * depth})`;
    ctx.fillRect(CASTLE_BRIDGE_MAP_X + 424, CASTLE_BRIDGE_MAP_Y + 124, 112, 78);
    ctx.restore();
  }

  // 4. 2.5D Upper Gate Archway & Portcullis Framing Overhead
  if (bridgeImg) {
    ctx.save();
    clipPolygonPath(ctx, CASTLE_GATE_ARCH_OCCLUDER);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      bridgeImg,
      CASTLE_BRIDGE_MAP_X,
      CASTLE_BRIDGE_MAP_Y,
      CASTLE_BRIDGE_MAP_W,
      CASTLE_BRIDGE_MAP_H
    );
    ctx.restore();
  }

  // 5. Warm Flickering Atmospheric Lighting Filter on Lanterns, Wall Torches & Castle Tower Windows
  ctx.save();

  // 5a. Bridge Hanging Lantern Posts (warm outer halo + crisp bright core + cobblestone warm spill)
  const bridgeLanterns = [
    { x: CASTLE_BRIDGE_MAP_X + 311, y: 260, spillX: CASTLE_BRIDGE_MAP_X + 362, spillY: 288 },
    { x: CASTLE_BRIDGE_MAP_X + 649, y: 260, spillX: CASTLE_BRIDGE_MAP_X + 598, spillY: 288 },
  ];
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < bridgeLanterns.length; i++) {
    const l = bridgeLanterns[i];
    const flicker = 0.87 + 0.13 * Math.sin(time * 10.6 + i * 2.4) + 0.04 * Math.sin(time * 23 + i);
    const outer = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, 54 * flicker);
    outer.addColorStop(0, 'rgba(255, 232, 148, 0.44)');
    outer.addColorStop(0.45, 'rgba(255, 178, 66, 0.2)');
    outer.addColorStop(1, 'rgba(255, 138, 36, 0)');
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 54 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Soft warm glow cast onto the stone bridge cobblestones beside each lantern
    const spill = ctx.createRadialGradient(l.spillX, l.spillY, 2, l.spillX, l.spillY, 44 * flicker);
    spill.addColorStop(0, 'rgba(255, 196, 98, 0.14)');
    spill.addColorStop(1, 'rgba(255, 152, 48, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.arc(l.spillX, l.spillY, 44 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5b. Castle Tower Glowing Arched Windows (breathing warm candlelight filter + stone wall wash)
  const towerWindows = [
    { x: CASTLE_BRIDGE_MAP_X + 96, y: 126 },
    { x: CASTLE_BRIDGE_MAP_X + 864, y: 126 },
  ];
  for (let i = 0; i < towerWindows.length; i++) {
    const w = towerWindows[i];
    const breathe = 0.9 + 0.1 * Math.sin(time * 4.8 + i * 1.9);
    const winHalo = ctx.createRadialGradient(w.x, w.y, 3, w.x, w.y, 56 * breathe);
    winHalo.addColorStop(0, 'rgba(255, 232, 144, 0.42)');
    winHalo.addColorStop(0.42, 'rgba(255, 176, 62, 0.22)');
    winHalo.addColorStop(1, 'rgba(255, 132, 30, 0)');
    ctx.fillStyle = winHalo;
    ctx.beginPath();
    ctx.arc(w.x, w.y, 56 * breathe, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5c. Castle Gate Flanking Wall Torches (lively flickering firelight + live pixel flame tongues)
  const gateTorches = [
    { x: CASTLE_BRIDGE_MAP_X + 377, y: 118 },
    { x: CASTLE_BRIDGE_MAP_X + 583, y: 118 },
  ];
  for (let i = 0; i < gateTorches.length; i++) {
    const tr = gateTorches[i];
    const flicker = 0.84 + 0.16 * Math.sin(time * 13.8 + i * 2.7);
    ctx.globalCompositeOperation = 'screen';
    const fireHalo = ctx.createRadialGradient(tr.x, tr.y, 2, tr.x, tr.y, 46 * flicker);
    fireHalo.addColorStop(0, 'rgba(255, 236, 152, 0.48)');
    fireHalo.addColorStop(0.45, 'rgba(255, 166, 52, 0.22)');
    fireHalo.addColorStop(1, 'rgba(255, 112, 24, 0)');
    ctx.fillStyle = fireHalo;
    ctx.beginPath();
    ctx.arc(tr.x, tr.y, 46 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Animated crisp pixel flame tongue + tiny rising ember spark
    ctx.globalCompositeOperation = 'source-over';
    const sway = Math.round(Math.sin(time * 17 + i * 1.8) * 1.1);
    const tipH = 3 + Math.round((Math.sin(time * 21 + i * 3) + 1) * 1.2);
    ctx.fillStyle = 'rgba(255, 248, 204, 0.84)';
    ctx.fillRect(tr.x - 1 + sway, tr.y - 6 - tipH, 2, tipH);

    const emberCycle = (time * 1.1 + i * 0.47) % 1;
    const ex = Math.round(tr.x + Math.sin(time * 5 + i * 4) * 3.5);
    const ey = Math.round(tr.y - 10 - emberCycle * 18);
    const eAlpha = Math.sin(emberCycle * Math.PI) * 0.85;
    ctx.fillStyle = `rgba(255, 206, 102, ${eAlpha})`;
    ctx.fillRect(ex, ey, 1.8, 1.8);
  }

  ctx.restore();

  ctx.restore();

  // 6. Subtle Cinematic Edge Framing
  ctx.fillStyle = getPlazaEdgeVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}

// ============================================================================
// East Medieval Street ("Rua Medieval — Ala Leste") Renderer
// ============================================================================
const EAST_STREET_FOREGROUND_POLYS: Array<Array<[number, number]>> = [
  // Exact form-fitting silhouette of South-Left Wooden Lamppost + Crossbar + Hanging Lantern
  [
    [EAST_STREET_MAP_X + 248, 476],
    [EAST_STREET_MAP_X + 248, 388],
    [EAST_STREET_MAP_X + 242, 388],
    [EAST_STREET_MAP_X + 242, 374],
    [EAST_STREET_MAP_X + 248, 374],
    [EAST_STREET_MAP_X + 248, 368],
    [EAST_STREET_MAP_X + 261, 368],
    [EAST_STREET_MAP_X + 261, 374],
    [EAST_STREET_MAP_X + 303, 374],
    [EAST_STREET_MAP_X + 303, 388],
    [EAST_STREET_MAP_X + 297, 388],
    [EAST_STREET_MAP_X + 303, 404],
    [EAST_STREET_MAP_X + 301, 420],
    [EAST_STREET_MAP_X + 290, 431],
    [EAST_STREET_MAP_X + 279, 420],
    [EAST_STREET_MAP_X + 276, 404],
    [EAST_STREET_MAP_X + 283, 388],
    [EAST_STREET_MAP_X + 261, 388],
    [EAST_STREET_MAP_X + 261, 476],
  ],
  // Exact form-fitting silhouette of South-Right Wooden Lamppost + Crossbar + Hanging Lantern
  [
    [EAST_STREET_MAP_X + 642, 476],
    [EAST_STREET_MAP_X + 642, 386],
    [EAST_STREET_MAP_X + 636, 386],
    [EAST_STREET_MAP_X + 636, 372],
    [EAST_STREET_MAP_X + 642, 372],
    [EAST_STREET_MAP_X + 642, 366],
    [EAST_STREET_MAP_X + 655, 366],
    [EAST_STREET_MAP_X + 655, 372],
    [EAST_STREET_MAP_X + 696, 372],
    [EAST_STREET_MAP_X + 696, 386],
    [EAST_STREET_MAP_X + 690, 386],
    [EAST_STREET_MAP_X + 696, 402],
    [EAST_STREET_MAP_X + 694, 420],
    [EAST_STREET_MAP_X + 683, 431],
    [EAST_STREET_MAP_X + 672, 420],
    [EAST_STREET_MAP_X + 670, 402],
    [EAST_STREET_MAP_X + 676, 386],
    [EAST_STREET_MAP_X + 655, 386],
    [EAST_STREET_MAP_X + 655, 476],
  ],
  // Tight silhouette along South Bushes, Red/Yellow Gable Peaks, Stone Chimneys & SE Stone Pier
  [
    [EAST_STREET_MAP_X + 0, 478],
    [EAST_STREET_MAP_X + 38, 444],
    [EAST_STREET_MAP_X + 86, 480],
    [EAST_STREET_MAP_X + 98, 480],
    [EAST_STREET_MAP_X + 98, 466],
    [EAST_STREET_MAP_X + 120, 466],
    [EAST_STREET_MAP_X + 120, 478],
    [EAST_STREET_MAP_X + 130, 472],
    [EAST_STREET_MAP_X + 150, 444],
    [EAST_STREET_MAP_X + 180, 434],
    [EAST_STREET_MAP_X + 210, 446],
    [EAST_STREET_MAP_X + 226, 474],
    [EAST_STREET_MAP_X + 318, 478],
    [EAST_STREET_MAP_X + 369, 444],
    [EAST_STREET_MAP_X + 422, 482],
    [EAST_STREET_MAP_X + 465, 482],
    [EAST_STREET_MAP_X + 465, 466],
    [EAST_STREET_MAP_X + 486, 466],
    [EAST_STREET_MAP_X + 486, 476],
    [EAST_STREET_MAP_X + 500, 468],
    [EAST_STREET_MAP_X + 522, 442],
    [EAST_STREET_MAP_X + 552, 434],
    [EAST_STREET_MAP_X + 580, 446],
    [EAST_STREET_MAP_X + 595, 468],
    [EAST_STREET_MAP_X + 616, 450],
    [EAST_STREET_MAP_X + 670, 482],
    [EAST_STREET_MAP_X + 688, 468],
    [EAST_STREET_MAP_X + 714, 462],
    [EAST_STREET_MAP_X + 762, 444],
    [EAST_STREET_MAP_X + 812, 478],
    [EAST_STREET_MAP_X + 822, 466],
    [EAST_STREET_MAP_X + 822, 414],
    [EAST_STREET_MAP_X + 848, 414],
    [EAST_STREET_MAP_X + 848, 432],
    [EAST_STREET_MAP_X + 896, 428],
    [EAST_STREET_MAP_X + 940, 414],
    [EAST_STREET_MAP_X + 960, 410],
    [EAST_STREET_MAP_X + 960, 540],
    [EAST_STREET_MAP_X + 0, 540],
  ],
];

export function renderEastStreetScene(params: PlazaRenderParams): void {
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
    nearestInteractable,
    plazaExit,
    houseTransition,
    keyBindings,
    deps,
  } = params;

  ctx.fillStyle = '#090a0e';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 1. Crisp Pixel-Art East Medieval Street Base Artwork (exact locked 960x540 16:9 space)
  const streetImg = getEastStreetImage();
  if (streetImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      streetImg,
      EAST_STREET_MAP_X,
      EAST_STREET_MAP_Y,
      EAST_STREET_MAP_W,
      EAST_STREET_MAP_H
    );
    ctx.restore();
  } else {
    ctx.fillStyle = '#5c4c3c';
    ctx.fillRect(EAST_STREET_MAP_X, EAST_STREET_MAP_Y, EAST_STREET_MAP_W, EAST_STREET_MAP_H);
  }

  // 2. Subtle West Return Passage Threshold Shadow + Pulsing Golden Chevron back to Plaza
  const westX = EAST_STREET_MAP_X;
  const westGrad = ctx.createLinearGradient(westX, 0, westX + 46, 0);
  westGrad.addColorStop(0, 'rgba(8, 8, 12, 0.54)');
  westGrad.addColorStop(0.55, 'rgba(12, 10, 14, 0.18)');
  westGrad.addColorStop(1, 'rgba(12, 10, 14, 0)');
  ctx.fillStyle = westGrad;
  ctx.fillRect(westX, 244, 46, 190);

  if (!plazaExit?.active && !houseTransition?.active) {
    const distToWest = player.x - westX;
    if (distToWest < 110) {
      const prox = Math.max(0, Math.min(1, 1 - distToWest / 110));
      const drift = Math.sin(time * 5.6) * 2.5;
      const cx = westX + 20 - drift;
      const cy = Math.max(262, Math.min(416, player.y));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx + 5, cy - 7);
      ctx.lineTo(cx - 3, cy);
      ctx.lineTo(cx + 5, cy + 7);
      ctx.strokeStyle = `rgba(255, 224, 136, ${(0.35 + 0.55 * prox) * (0.75 + 0.25 * Math.sin(time * 5.2))})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2b. Animated Arched Wooden House Doors (Simple Neighbor House & Massive Abandoned Manor)
  drawStreetHouseDoorsLayer(
    ctx,
    'east_street',
    streetImg,
    houseTransition,
    nearestInteractable,
    time
  );

  // 3. Grounded Daylight Shadow + Live Player Sprite
  let doorStepAlpha = 1;
  if (
    houseTransition?.active &&
    houseTransition.streetZone === 'east_street' &&
    houseTransition.phase === 'walk_in'
  ) {
    const stepP = Math.max(0, Math.min(1, (houseTransition.timer - 0.42) / 0.3));
    doorStepAlpha = Math.max(0.14, 1 - stepP * 0.86);
  }
  ctx.save();
  ctx.globalAlpha = doorStepAlpha;
  ctx.fillStyle = 'rgba(16, 13, 10, 0.42)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 10, 11, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
  ctx.restore();

  // 3b. Curved Stone Archway Framing Overhead when stepping inside/out of an East Street door
  drawStreetDoorOverheadArch(ctx, 'east_street', streetImg, houseTransition);

  // 4. Form-Fitting 2.5D Foreground Occluders (Wooden Lampposts, Hanging Lanterns, South Bushes & Roofs)
  if (streetImg) {
    for (const poly of EAST_STREET_FOREGROUND_POLYS) {
      ctx.save();
      clipPolygonPath(ctx, poly);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        streetImg,
        EAST_STREET_MAP_X,
        EAST_STREET_MAP_Y,
        EAST_STREET_MAP_W,
        EAST_STREET_MAP_H
      );
      ctx.restore();
    }
  }

  // 5. Continuous Looping Pixel-Art Chimney Smoke Plumes on all 4 Chimneys
  drawStreetChimneySmokes(ctx, EAST_STREET_CHIMNEYS, time);

  // 6. Warm Flickering Atmospheric Lighting (Lit Wall Sconce, Garden Lantern, Lampposts & Lit Lattice Window)
  const eastLights = [
    // Far-left glowing lattice window + gentle sidewalk warmth
    { x: EAST_STREET_MAP_X + 54, y: 162, radius: 46, alpha: 0.3, speed: 5.2 },
    { x: EAST_STREET_MAP_X + 54, y: 218, radius: 36, alpha: 0.14, speed: 4.8 },
    // Central grand building lit right wall sconce (left sconce stays unlit) + arch spill
    { x: EAST_STREET_MAP_X + 617, y: 152, radius: 50, alpha: 0.38, speed: 10.6 },
    { x: EAST_STREET_MAP_X + 617, y: 200, radius: 38, alpha: 0.14, speed: 9.8 },
    // Far-right curved garden wall lantern + cobblestone curb spill
    { x: EAST_STREET_MAP_X + 913, y: 242, radius: 56, alpha: 0.4, speed: 11.4 },
    { x: EAST_STREET_MAP_X + 902, y: 276, radius: 46, alpha: 0.16, speed: 10.2 },
    // South-left hanging lamppost lantern + sidewalk light pool
    { x: EAST_STREET_MAP_X + 290, y: 415, radius: 54, alpha: 0.38, speed: 11.0 },
    { x: EAST_STREET_MAP_X + 290, y: 444, radius: 42, alpha: 0.18, speed: 10.4 },
    // South-right hanging lamppost lantern + sidewalk light pool
    { x: EAST_STREET_MAP_X + 683, y: 415, radius: 54, alpha: 0.38, speed: 11.6 },
    { x: EAST_STREET_MAP_X + 683, y: 444, radius: 42, alpha: 0.18, speed: 10.8 },
  ];

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < eastLights.length; i++) {
    const l = eastLights[i];
    const flicker =
      0.89 +
      0.09 * Math.sin(time * l.speed + i * 2.1) +
      0.03 * Math.sin(time * (l.speed * 1.9) + i * 1.3);
    const r = l.radius * flicker;
    const glow = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, r);
    glow.addColorStop(0, `rgba(255, 226, 138, ${l.alpha})`);
    glow.addColorStop(0.45, `rgba(255, 174, 64, ${l.alpha * 0.45})`);
    glow.addColorStop(1, 'rgba(255, 138, 36, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle sunlit golden dust motes drifting across the warm medieval avenue
  for (let i = 0; i < 14; i++) {
    const mx =
      EAST_STREET_MAP_X + ((i * 73 + time * (6 + (i % 3) * 2.4)) % (EAST_STREET_MAP_W - 40)) + 20;
    const my = 248 + ((i * 37) % 168) + Math.sin(time * 1.4 + i * 1.7) * 8;
    const alpha = 0.16 + 0.18 * Math.sin(time * 2.2 + i * 1.3);
    ctx.fillStyle = `rgba(255, 236, 176, ${Math.max(0.04, alpha)})`;
    ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
  }
  ctx.restore();

  // 7. World-space Interact Cue for East Street house doors
  if (
    nearestInteractable &&
    !plazaExit?.active &&
    (!houseTransition?.active || houseTransition.phase === 'closing_door')
  ) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  ctx.restore();

  // 8. Subtle Cinematic Edge Framing
  ctx.fillStyle = getPlazaEdgeVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}

