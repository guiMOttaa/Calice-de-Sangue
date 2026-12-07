import { PlazaShopId, ProtagonistEmotion } from './types';

export const PROTAGONIST_DIALOGUE_FRAMES: NpcPortraitFrames = {
  closed: '/assets/aistudio/image_055c54f6.png',
  halfOpen: '/assets/aistudio/image_01227af5.png',
  open: '/assets/aistudio/image_853e0d01.png',
};

export const PROTAGONIST_EMOTION_PORTRAITS: Record<ProtagonistEmotion, string> = {
  neutral: PROTAGONIST_DIALOGUE_FRAMES.closed,
  annoyed: PROTAGONIST_DIALOGUE_FRAMES.closed,
  worried: PROTAGONIST_DIALOGUE_FRAMES.closed,
  angry: PROTAGONIST_DIALOGUE_FRAMES.closed,
};

let protagonistPortraitPreloaded = false;

export function preloadProtagonistEmotionPortraits(): void {
  if (protagonistPortraitPreloaded || typeof Image === 'undefined') return;
  protagonistPortraitPreloaded = true;
  for (const url of Object.values(PROTAGONIST_DIALOGUE_FRAMES)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    if (typeof img.decode === 'function') {
      void img.decode().catch(() => {});
    }
  }
}

export function loadProtagonistEmotionFrames(): Promise<Record<
  ProtagonistEmotion,
  NpcPortraitFrames
> | null> {
  preloadProtagonistEmotionPortraits();
  return Promise.resolve({
    neutral: PROTAGONIST_DIALOGUE_FRAMES,
    annoyed: PROTAGONIST_DIALOGUE_FRAMES,
    worried: PROTAGONIST_DIALOGUE_FRAMES,
    angry: PROTAGONIST_DIALOGUE_FRAMES,
  });
}

export function getProtagonistDialogueFrames(): NpcPortraitFrames {
  return PROTAGONIST_DIALOGUE_FRAMES;
}

export function getProtagonistEmotionFrames(
  _emotion: ProtagonistEmotion = 'neutral'
): NpcPortraitFrames {
  return PROTAGONIST_DIALOGUE_FRAMES;
}

export function getProtagonistEmotionPortrait(
  _emotion: ProtagonistEmotion = 'neutral'
): string {
  return PROTAGONIST_DIALOGUE_FRAMES.closed;
}

export function inferProtagonistEmotion(
  _text: string,
  _reaction?: string
): ProtagonistEmotion {
  return 'neutral';
}

export interface NpcPortraitFrames {
  closed: string;
  halfOpen: string;
  open: string;
}

export interface MerchantPortraitData {
  frames: NpcPortraitFrames;
  isPixelArt: boolean;
}

export interface ProtagonistPortraitFrames {
  idle: string;
  blink: string;
}

export interface ProtagonistSpeechPortraits extends NpcPortraitFrames {
  blink: string;
}

const W = 48;
const H = 56;

function makeCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function hSpan(ctx: CanvasRenderingContext2D, y: number, x1: number, x2: number, color: string): void {
  if (x2 < x1) return;
  rect(ctx, x1, y, x2 - x1 + 1, 1, color);
}

function applyDarkOutline(ctx: CanvasRenderingContext2D, outlineColor = '#0a0c11'): void {
  const img = ctx.getImageData(0, 0, W, H);
  const src = new Uint8ClampedArray(img.data);
  const isOpaque = (x: number, y: number) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return false;
    return src[(y * W + x) * 4 + 3] > 20;
  };

  ctx.fillStyle = outlineColor;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (isOpaque(x, y)) continue;
      if (
        isOpaque(x - 1, y) ||
        isOpaque(x + 1, y) ||
        isOpaque(x, y - 1) ||
        isOpaque(x, y + 1)
      ) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

function drawNpcWatcherFrame(mouthState: 'closed' | 'halfOpen' | 'open'): string {
  const [c, ctx] = makeCanvas();

  // Palette for Cloaked Watcher (3/4 facing RIGHT)
  const hoodDark = '#12161e';
  const hoodMid = '#1d2330';
  const hoodLight = '#2b3446';
  const hoodRim = '#3d4961';
  const voidShadow = '#07090d';
  const skinDark = '#6a6056';
  const skinMid = '#8a7c6e';
  const eyeGlow = '#e9dec6';
  const eyeMid = '#b7ab94';
  const brass = '#9c8254';
  const brassHi = '#cbb079';
  const strap = '#2c221b';

  // --- Shoulders & Cloak Bust (rows 33..55) ---
  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(5, Math.round(13 - t * 8));
    const rightX = Math.min(41, Math.round(33 + t * 8));
    hSpan(ctx, y, leftX, rightX, hoodDark);
    hSpan(ctx, y, leftX + 2, rightX - 3, hoodMid);
  }

  // Cloak folds & worn shoulder highlights
  rect(ctx, 9, 38, 7, 15, hoodLight);
  rect(ctx, 11, 41, 4, 13, hoodDark);
  rect(ctx, 29, 37, 8, 16, hoodLight);
  rect(ctx, 33, 39, 4, 12, hoodRim);
  rect(ctx, 20, 42, 6, 14, voidShadow);

  // Leather chest strap & tarnished brass clasp
  for (let i = 0; i < 16; i++) {
    rect(ctx, 14 + i, 37 + Math.floor(i * 0.7), 3, 2, strap);
  }
  rect(ctx, 22, 41, 5, 4, brass);
  rect(ctx, 23, 42, 2, 2, brassHi);
  px(ctx, 24, 43, voidShadow);

  // --- Hooded Cowl (rows 5..36) ---
  const hoodRows: Array<[number, number, number]> = [
    [6, 19, 28],
    [7, 17, 30],
    [8, 15, 32],
    [9, 14, 33],
    [10, 13, 34],
    [11, 12, 35],
    [12, 11, 35],
    [13, 11, 36],
    [14, 10, 36],
    [15, 10, 36],
    [16, 10, 36],
    [17, 10, 36],
    [18, 10, 35],
    [19, 10, 35],
    [20, 10, 35],
    [21, 10, 35],
    [22, 11, 35],
    [23, 11, 35],
    [24, 11, 34],
    [25, 12, 34],
    [26, 12, 34],
    [27, 12, 34],
    [28, 13, 33],
    [29, 13, 33],
    [30, 13, 33],
    [31, 14, 32],
    [32, 14, 32],
    [33, 15, 31],
    [34, 16, 30],
  ];

  for (const [y, x1, x2] of hoodRows) {
    hSpan(ctx, y, x1, x2, hoodMid);
    // Rim highlight on top & front edge
    if (y <= 13) hSpan(ctx, y, x1 + 2, x2 - 2, hoodLight);
    if (y <= 9) hSpan(ctx, y, x1 + 4, x2 - 4, hoodRim);
    // Deep fold shading on back
    hSpan(ctx, y, x1, Math.min(x2, x1 + 4), hoodDark);
  }

  // Hood overhang peak & draped folds
  rect(ctx, 18, 10, 12, 3, hoodRim);
  rect(ctx, 12, 19, 4, 11, hoodDark);
  rect(ctx, 16, 27, 4, 8, hoodLight);
  rect(ctx, 28, 11, 5, 4, hoodRim);

  // Deep dark interior recess of the hood
  for (let y = 14; y <= 32; y++) {
    const rx1 = y < 18 ? 19 - (y - 14) : 16;
    const rx2 = y < 20 ? 34 : 33 - Math.floor((y - 20) * 0.2);
    hSpan(ctx, y, rx1, rx2, voidShadow);
  }

  // Subtle lower face / weathered jaw emerging from shadow
  hSpan(ctx, 25, 22, 30, skinDark);
  hSpan(ctx, 26, 21, 31, skinDark);
  hSpan(ctx, 27, 21, 31, skinMid);
  hSpan(ctx, 28, 22, 31, skinMid);
  hSpan(ctx, 29, 22, 30, skinMid);
  hSpan(ctx, 30, 23, 29, skinDark);
  hSpan(ctx, 31, 24, 28, skinDark);

  // Subtle nose bridge in shadow
  rect(ctx, 27, 21, 2, 5, skinDark);
  px(ctx, 28, 24, skinMid);

  // Piercing pale eerie eyes inside hood shadow
  // Left eye (further)
  px(ctx, 21, 20, eyeMid);
  px(ctx, 22, 20, eyeGlow);
  px(ctx, 22, 21, eyeMid);
  // Right eye (closer)
  px(ctx, 29, 20, eyeGlow);
  px(ctx, 30, 20, eyeGlow);
  px(ctx, 29, 21, eyeMid);
  px(ctx, 30, 21, eyeMid);

  // Hood cloth rim framing the face edge on the right
  rect(ctx, 32, 14, 3, 14, hoodLight);
  rect(ctx, 33, 15, 2, 11, hoodRim);

  // Mouth animation frames
  if (mouthState === 'closed') {
    hSpan(ctx, 28, 25, 28, voidShadow);
  } else if (mouthState === 'halfOpen') {
    hSpan(ctx, 28, 25, 28, voidShadow);
    hSpan(ctx, 29, 25, 28, '#2b1918');
  } else {
    hSpan(ctx, 28, 24, 29, voidShadow);
    hSpan(ctx, 29, 24, 29, '#2a1616');
    hSpan(ctx, 30, 25, 28, voidShadow);
    hSpan(ctx, 31, 25, 28, skinDark);
  }

  applyDarkOutline(ctx, '#090b10');
  return c.toDataURL();
}

function drawProtagonistFrame(
  blink: boolean,
  mouthState: 'closed' | 'halfOpen' | 'open' = 'closed',
  faceRight = false
): string {
  const [c, ctx] = makeCanvas();

  // Palette for Casual-Elegant Writer Protagonist (3/4 facing LEFT toward NPC)
  const hairDeep = '#0f1219';
  const hairBase = '#191d27';
  const hairMid = '#282f3e';
  const hairHi = '#3d475c';
  const skinLight = '#dec6ad';
  const skinMid = '#c9ad91';
  const skinShadow = '#9e8269';
  const eyeDark = '#12161f';
  const eyeWhite = '#ebeef3';
  const shirtHi = '#cfc8ba';
  const shirtMid = '#aba496';
  const shirtDark = '#7d776b';
  const coatHi = '#343b4a';
  const coatMid = '#20252f';
  const coatDark = '#14171e';

  // --- Tailored Blazer & Shoulders Bust (rows 33..55) ---
  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(6, Math.round(14 - t * 8));
    const rightX = Math.min(42, Math.round(34 + t * 8));
    hSpan(ctx, y, leftX, rightX, coatMid);
    hSpan(ctx, y, rightX - 5, rightX, coatDark);
  }

  // Open-collar muted ash-gray writer shirt V-placket (rows 31..55)
  for (let y = 32; y < H; y++) {
    const halfW = Math.max(2, Math.round(6 - (y - 32) * 0.2));
    hSpan(ctx, y, 22 - halfW, 22 + halfW, shirtMid);
  }
  rect(ctx, 21, 37, 2, 18, shirtDark);
  px(ctx, 22, 41, shirtHi);
  px(ctx, 22, 46, shirtHi);
  px(ctx, 22, 51, shirtHi);

  // Crisp folded shirt collar points
  rect(ctx, 17, 31, 4, 6, shirtHi);
  rect(ctx, 18, 35, 3, 2, shirtMid);
  rect(ctx, 25, 31, 5, 6, shirtHi);
  rect(ctx, 25, 35, 3, 2, shirtDark);

  // Tailored blazer notched lapels & shoulder tailoring
  rect(ctx, 14, 34, 4, 20, coatHi);
  rect(ctx, 12, 37, 3, 17, coatDark);
  rect(ctx, 26, 34, 5, 20, coatHi);
  rect(ctx, 24, 39, 3, 16, coatDark);
  rect(ctx, 17, 38, 3, 17, coatDark);

  // Neck
  rect(ctx, 20, 29, 7, 4, skinShadow);
  rect(ctx, 21, 29, 4, 3, skinMid);

  // --- Head & Face (rows 11..30) ---
  const faceRows: Array<[number, number, number]> = [
    [13, 16, 30],
    [14, 15, 31],
    [15, 14, 32],
    [16, 14, 32],
    [17, 14, 32],
    [18, 14, 32],
    [19, 14, 32],
    [20, 14, 32],
    [21, 14, 32],
    [22, 15, 31],
    [23, 15, 31],
    [24, 15, 30],
    [25, 16, 30],
    [26, 17, 29],
    [27, 18, 28],
    [28, 19, 27],
  ];
  for (const [y, x1, x2] of faceRows) {
    hSpan(ctx, y, x1, x2, skinMid);
    if (x2 - x1 > 4) {
      hSpan(ctx, y, x1 + 1, x2 - 4, skinLight);
    }
    if (y >= 26) hSpan(ctx, y, x1, x2, skinShadow);
  }
  // Cheek & jaw shadow on right side
  rect(ctx, 27, 19, 4, 7, skinShadow);

  // Ear on right side of head
  rect(ctx, 30, 20, 3, 5, skinMid);
  rect(ctx, 31, 21, 1, 3, skinShadow);

  // Expressive eyes facing left (rows 19..22)
  if (!blink) {
    // Left eye (closer to front edge)
    rect(ctx, 16, 19, 3, 3, eyeWhite);
    rect(ctx, 16, 19, 2, 3, eyeDark);
    px(ctx, 16, 20, '#3a4a66');
    // Right eye
    rect(ctx, 22, 19, 3, 3, eyeWhite);
    rect(ctx, 22, 19, 2, 3, eyeDark);
    px(ctx, 22, 20, '#3a4a66');
  } else {
    hSpan(ctx, 21, 16, 18, eyeDark);
    hSpan(ctx, 21, 22, 24, eyeDark);
  }

  // Serious brow & nose + animated mouth
  hSpan(ctx, 18, 15, 18, hairDeep);
  hSpan(ctx, 18, 22, 25, hairDeep);
  px(ctx, 18, 22, skinShadow);
  px(ctx, 18, 23, skinShadow);
  if (mouthState === 'closed') {
    hSpan(ctx, 26, 19, 22, skinShadow);
  } else if (mouthState === 'halfOpen') {
    rect(ctx, 19, 25, 4, 2, '#2a1819');
    hSpan(ctx, 27, 19, 22, skinShadow);
  } else {
    rect(ctx, 18, 25, 5, 3, '#1e1012');
    hSpan(ctx, 25, 19, 22, '#d8cfc3');
    hSpan(ctx, 28, 19, 22, skinShadow);
  }

  // --- Tousled Dark Hair Crown & Bangs (rows 4..24) ---
  const hairMass: Array<[number, number, number]> = [
    [6, 19, 29],
    [7, 16, 31],
    [8, 15, 32],
    [9, 14, 33],
    [10, 13, 34],
    [11, 12, 34],
    [12, 12, 35],
    [13, 12, 35],
    [14, 12, 35],
    [15, 12, 35],
    [16, 28, 35],
    [17, 29, 35],
    [18, 30, 35],
    [19, 31, 34],
    [20, 32, 34],
    [21, 32, 34],
    [22, 31, 33],
  ];
  for (const [y, x1, x2] of hairMass) {
    hSpan(ctx, y, x1, x2, hairBase);
  }

  // Hair spikes on top
  rect(ctx, 22, 4, 3, 3, hairMid);
  rect(ctx, 25, 5, 3, 2, hairHi);
  rect(ctx, 16, 5, 3, 3, hairMid);
  px(ctx, 23, 3, hairHi);
  px(ctx, 17, 4, hairHi);

  // Hair bangs overlapping forehead cleanly
  rect(ctx, 14, 14, 4, 3, hairBase);
  rect(ctx, 18, 14, 4, 4, hairMid);
  rect(ctx, 23, 14, 4, 3, hairBase);
  rect(ctx, 27, 14, 4, 5, hairDeep);

  // Hair highlights & shading bands
  hSpan(ctx, 8, 18, 28, hairMid);
  hSpan(ctx, 9, 19, 27, hairHi);
  hSpan(ctx, 10, 17, 25, hairMid);
  rect(ctx, 31, 12, 3, 9, hairDeep);

  applyDarkOutline(ctx, '#090b10');
  if (faceRight) {
    const [flipped, fctx] = makeCanvas();
    fctx.translate(W, 0);
    fctx.scale(-1, 1);
    fctx.drawImage(c, 0, 0);
    return flipped.toDataURL();
  }
  return c.toDataURL();
}

function drawGreenMerchantFrame(mouthState: 'closed' | 'halfOpen' | 'open'): string {
  const [c, ctx] = makeCanvas();
  const capDark = '#293e20';
  const capMid = '#3f5f31';
  const capHi = '#5b8248';
  const vestDark = '#324b26';
  const vestMid = '#4c703a';
  const vestHi = '#679352';
  const apronHi = '#e8decb';
  const apronMid = '#cbc0aa';
  const apronDark = '#998f7c';
  const hairDark = '#3d2819';
  const hairMid = '#5e3f28';
  const hairHi = '#7d5639';
  const skinHi = '#e0c5aa';
  const skinMid = '#c7a78a';
  const skinDark = '#98795f';
  const eyeDark = '#151922';
  const eyeWhite = '#ebeef3';
  const brass = '#cca04e';

  // Shoulders & vest + linen apron (rows 33..55)
  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(6, Math.round(13 - t * 7));
    const rightX = Math.min(41, Math.round(34 + t * 7));
    hSpan(ctx, y, leftX, rightX, vestMid);
    hSpan(ctx, y, leftX, leftX + 4, vestDark);
    hSpan(ctx, y, rightX - 3, rightX, vestHi);
  }
  // Cream apron bib
  for (let y = 35; y < H; y++) {
    hSpan(ctx, y, 17, 33, apronMid);
    hSpan(ctx, y, 22, 32, apronHi);
    hSpan(ctx, y, 17, 19, apronDark);
  }
  // Suspenders & brass clasps
  rect(ctx, 16, 34, 3, 21, vestDark);
  rect(ctx, 31, 34, 3, 21, vestHi);
  rect(ctx, 16, 39, 3, 2, brass);
  rect(ctx, 31, 39, 3, 2, brass);

  // Neck
  rect(ctx, 19, 29, 9, 5, skinDark);
  rect(ctx, 21, 29, 6, 4, skinMid);

  // Rounded face (rows 13..30)
  for (let y = 14; y <= 29; y++) {
    const x1 = y < 17 ? 16 : y > 26 ? 18 : 15;
    const x2 = y < 17 ? 31 : y > 26 ? 29 : 32;
    hSpan(ctx, y, x1, x2, skinMid);
    hSpan(ctx, y, x1 + 3, x2 - 2, skinHi);
    hSpan(ctx, y, x1, x1 + 2, skinDark);
  }
  // Ear on left side
  rect(ctx, 13, 20, 3, 5, skinMid);
  rect(ctx, 14, 21, 1, 3, skinDark);

  // Warm brown beard & mustache
  hSpan(ctx, 24, 17, 31, hairMid);
  hSpan(ctx, 25, 16, 32, hairDark);
  hSpan(ctx, 26, 17, 31, hairMid);
  hSpan(ctx, 27, 18, 30, hairMid);
  hSpan(ctx, 28, 19, 29, hairDark);
  hSpan(ctx, 29, 21, 28, hairDark);

  // Eyes facing right (rows 19..21)
  rect(ctx, 21, 19, 3, 3, eyeWhite);
  rect(ctx, 22, 19, 2, 3, eyeDark);
  rect(ctx, 28, 19, 3, 3, eyeWhite);
  rect(ctx, 29, 19, 2, 3, eyeDark);
  hSpan(ctx, 18, 20, 24, hairDark);
  hSpan(ctx, 18, 27, 31, hairDark);
  // Nose
  rect(ctx, 25, 21, 3, 3, skinHi);
  px(ctx, 27, 23, skinDark);

  // Baker's green cloth cap (rows 7..16)
  hSpan(ctx, 8, 17, 29, capHi);
  hSpan(ctx, 9, 15, 31, capMid);
  hSpan(ctx, 10, 14, 32, capMid);
  hSpan(ctx, 11, 14, 33, capHi);
  hSpan(ctx, 12, 14, 35, capDark);
  hSpan(ctx, 13, 14, 36, capMid);
  hSpan(ctx, 14, 15, 34, capDark);
  // Hair sideburns under cap
  rect(ctx, 14, 15, 3, 5, hairMid);
  px(ctx, 15, 16, hairHi);

  // Mouth animation inside mustache/beard
  if (mouthState === 'closed') {
    hSpan(ctx, 26, 23, 27, '#291512');
  } else if (mouthState === 'halfOpen') {
    hSpan(ctx, 26, 23, 27, '#240f0e');
    hSpan(ctx, 27, 23, 27, '#e2d2be');
  } else {
    hSpan(ctx, 25, 23, 28, '#240f0e');
    hSpan(ctx, 26, 23, 28, '#e2d2be');
    hSpan(ctx, 27, 23, 27, '#8c4440');
    hSpan(ctx, 28, 23, 27, hairMid);
  }

  applyDarkOutline(ctx, '#090b10');
  return c.toDataURL();
}

function drawPotionMageFrame(mouthState: 'closed' | 'halfOpen' | 'open'): string {
  const [c, ctx] = makeCanvas();
  const robeDark = '#21183d';
  const robeMid = '#382a63';
  const robeHi = '#55418e';
  const robeTrim = '#7c5fc4';
  const gold = '#d8ae58';
  const goldDark = '#946d2d';
  const beardHi = '#ece7dc';
  const beardMid = '#c5bfb3';
  const beardDark = '#8d887d';
  const skinHi = '#dec2a5';
  const skinMid = '#c1a284';
  const skinDark = '#93755a';
  const eyeGlow = '#7ff7ef';
  const eyeDark = '#151824';

  // Flowing wizard robes & shoulders (rows 33..55)
  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(5, Math.round(12 - t * 7));
    const rightX = Math.min(42, Math.round(35 + t * 7));
    hSpan(ctx, y, leftX, rightX, robeMid);
    hSpan(ctx, y, leftX, leftX + 4, robeDark);
    hSpan(ctx, y, rightX - 4, rightX, robeHi);
  }
  // Ornate violet & gold arcane stole
  rect(ctx, 18, 35, 3, 20, robeTrim);
  rect(ctx, 29, 35, 3, 20, robeTrim);
  rect(ctx, 19, 36, 1, 19, gold);
  rect(ctx, 30, 36, 1, 19, gold);
  // Glowing cyan potion flask tucked on shoulder sash
  rect(ctx, 12, 42, 4, 5, '#19353c');
  rect(ctx, 13, 44, 2, 2, '#64f0e8');
  px(ctx, 13, 41, '#a99060');

  // Face inside wizard hat & beard (rows 17..28)
  for (let y = 18; y <= 27; y++) {
    hSpan(ctx, y, 16, 31, skinMid);
    hSpan(ctx, y, 20, 30, skinHi);
    hSpan(ctx, y, 16, 18, skinDark);
  }

  // Expressive silver eyebrows & bright eyes facing right
  hSpan(ctx, 19, 20, 24, beardHi);
  hSpan(ctx, 19, 27, 31, beardHi);
  rect(ctx, 21, 20, 3, 2, eyeDark);
  px(ctx, 22, 20, eyeGlow);
  rect(ctx, 28, 20, 3, 2, eyeDark);
  px(ctx, 29, 20, eyeGlow);
  // Aquiline nose
  rect(ctx, 25, 21, 3, 4, skinHi);
  px(ctx, 27, 24, skinDark);

  // Flowing long silver-white wizard beard (rows 25..47)
  for (let y = 25; y <= 46; y++) {
    const narrow = Math.max(0, Math.floor((y - 31) * 0.48));
    const x1 = 17 + Math.floor(narrow * 0.7);
    const x2 = 32 - narrow;
    if (x2 >= x1) {
      hSpan(ctx, y, x1, x2, beardMid);
      hSpan(ctx, y, x1 + 2, x2 - 1, beardHi);
      hSpan(ctx, y, x1, x1 + 1, beardDark);
    }
  }
  // Full mustache
  hSpan(ctx, 25, 19, 30, beardHi);
  hSpan(ctx, 26, 18, 31, beardHi);

  // Tall pointed wizard hat (rows 2..18)
  const hatCrown: Array<[number, number, number]> = [
    [2, 20, 22],
    [3, 19, 23],
    [4, 18, 24],
    [5, 18, 25],
    [6, 17, 26],
    [7, 17, 27],
    [8, 16, 28],
    [9, 16, 29],
    [10, 15, 30],
    [11, 15, 30],
    [12, 14, 31],
    [13, 14, 31],
  ];
  for (const [y, x1, x2] of hatCrown) {
    hSpan(ctx, y, x1, x2, robeMid);
    hSpan(ctx, y, x1, x1 + 2, robeDark);
    if (x2 - x1 > 4) hSpan(ctx, y, x2 - 3, x2 - 1, robeHi);
  }
  // Gold hat band + wide brim
  hSpan(ctx, 13, 14, 31, goldDark);
  hSpan(ctx, 14, 13, 32, gold);
  hSpan(ctx, 15, 10, 36, robeDark);
  hSpan(ctx, 16, 8, 38, robeMid);
  hSpan(ctx, 17, 9, 37, robeHi);

  // Mouth animation inside white beard
  if (mouthState === 'closed') {
    hSpan(ctx, 27, 23, 27, beardDark);
  } else if (mouthState === 'halfOpen') {
    hSpan(ctx, 27, 23, 27, '#221226');
    hSpan(ctx, 28, 24, 26, '#e5dfd4');
  } else {
    hSpan(ctx, 27, 22, 28, '#1a0c20');
    hSpan(ctx, 28, 23, 27, '#e5dfd4');
    hSpan(ctx, 29, 23, 27, '#874452');
    hSpan(ctx, 30, 23, 27, beardHi);
  }

  applyDarkOutline(ctx, '#090b10');
  return c.toDataURL();
}

function drawTailorMerchantFrame(mouthState: 'closed' | 'halfOpen' | 'open'): string {
  const [c, ctx] = makeCanvas();
  const hairDark = '#4a291a';
  const hairMid = '#734229';
  const hairHi = '#9c5c39';
  const clothDark = '#6a2028';
  const clothMid = '#9e3440';
  const clothHi = '#c9505e';
  const creamHi = '#eee4d3';
  const creamMid = '#cfc2ad';
  const gold = '#d6ac56';
  const skinHi = '#e4cbb3';
  const skinMid = '#cca98d';
  const skinDark = '#9d7c63';
  const eyeDark = '#151922';
  const eyeWhite = '#ebeef3';

  // Tailored crimson-and-cream bodice & shoulders (rows 33..55)
  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(7, Math.round(14 - t * 7));
    const rightX = Math.min(41, Math.round(33 + t * 8));
    hSpan(ctx, y, leftX, rightX, clothMid);
    hSpan(ctx, y, leftX, leftX + 4, clothDark);
    hSpan(ctx, y, rightX - 4, rightX, clothHi);
  }
  // Cream silk blouse & gold brocade collar
  for (let y = 33; y <= 55; y++) {
    const half = Math.max(2, Math.round(6 - (y - 33) * 0.18));
    hSpan(ctx, y, 25 - half, 25 + half, creamHi);
  }
  hSpan(ctx, 34, 18, 31, gold);
  hSpan(ctx, 35, 19, 30, creamMid);
  // Gold thread spool pin on bodice
  rect(ctx, 30, 41, 3, 5, gold);
  px(ctx, 31, 40, '#dce4ef');

  // Neck
  rect(ctx, 20, 29, 7, 5, skinDark);
  rect(ctx, 21, 29, 5, 4, skinMid);

  // Coiffed auburn hair back bun & crown (rows 7..25)
  rect(ctx, 10, 14, 6, 9, hairDark);
  rect(ctx, 11, 15, 4, 6, hairMid);
  rect(ctx, 15, 13, 2, 4, clothHi); // Crimson hair ribbon
  for (let y = 8; y <= 18; y++) {
    const x1 = y < 11 ? 18 - (y - 8) : 14;
    const x2 = y < 11 ? 28 + (y - 8) : 31;
    hSpan(ctx, y, x1, x2, hairMid);
    hSpan(ctx, y, x1 + 2, x2 - 2, hairHi);
  }

  // Face (rows 13..30)
  for (let y = 14; y <= 29; y++) {
    const x1 = y > 26 ? 18 : 16;
    const x2 = y > 26 ? 29 : 31;
    hSpan(ctx, y, x1, x2, skinMid);
    hSpan(ctx, y, x1 + 2, x2 - 1, skinHi);
    hSpan(ctx, y, x1, x1 + 1, skinDark);
  }
  // Bangs framing forehead
  rect(ctx, 15, 13, 6, 5, hairDark);
  rect(ctx, 20, 12, 7, 4, hairMid);
  rect(ctx, 27, 13, 4, 3, hairHi);
  rect(ctx, 14, 18, 3, 6, hairMid);

  // Eyes facing right
  rect(ctx, 21, 19, 3, 3, eyeWhite);
  rect(ctx, 22, 19, 2, 3, eyeDark);
  rect(ctx, 28, 19, 3, 3, eyeWhite);
  rect(ctx, 29, 19, 2, 3, eyeDark);
  hSpan(ctx, 18, 21, 24, hairDark);
  hSpan(ctx, 18, 28, 31, hairDark);
  px(ctx, 26, 22, skinDark);
  px(ctx, 27, 23, skinDark);

  // Mouth animation
  if (mouthState === 'closed') {
    hSpan(ctx, 26, 24, 27, '#8b4947');
  } else if (mouthState === 'halfOpen') {
    hSpan(ctx, 26, 24, 27, '#2d1416');
    hSpan(ctx, 27, 24, 27, '#c77a78');
  } else {
    hSpan(ctx, 25, 24, 28, '#261012');
    hSpan(ctx, 26, 24, 27, '#efe2d2');
    hSpan(ctx, 27, 24, 27, '#994749');
  }

  applyDarkOutline(ctx, '#090b10');
  return c.toDataURL();
}

function drawStripedMerchantFrame(mouthState: 'closed' | 'halfOpen' | 'open'): string {
  const [c, ctx] = makeCanvas();
  const beretDark = '#621f25';
  const beretMid = '#98333c';
  const beretHi = '#bd4752';
  const coatDark = '#5c1d23';
  const coatMid = '#8e2f38';
  const coatHi = '#b4424d';
  const cream = '#e5dac5';
  const creamDark = '#b8ad96';
  const gold = '#d8ae58';
  const beardDark = '#211b18';
  const beardMid = '#3b302a';
  const skinHi = '#dec3a8';
  const skinMid = '#c4a487';
  const skinDark = '#94765b';
  const eyeDark = '#151922';
  const eyeWhite = '#ebeef3';

  // Scholarly crimson doublet & cream collar (rows 33..55)
  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(6, Math.round(13 - t * 7));
    const rightX = Math.min(41, Math.round(34 + t * 7));
    hSpan(ctx, y, leftX, rightX, coatMid);
    hSpan(ctx, y, leftX, leftX + 4, coatDark);
    hSpan(ctx, y, rightX - 4, rightX, coatHi);
  }
  rect(ctx, 21, 34, 8, 21, cream);
  rect(ctx, 21, 34, 2, 21, creamDark);
  rect(ctx, 18, 34, 3, 6, gold);
  rect(ctx, 29, 34, 3, 6, gold);

  // Neck
  rect(ctx, 19, 29, 8, 5, skinDark);

  // Face (rows 13..30)
  for (let y = 14; y <= 29; y++) {
    const x1 = y > 26 ? 17 : 15;
    const x2 = y > 26 ? 29 : 31;
    hSpan(ctx, y, x1, x2, skinMid);
    hSpan(ctx, y, x1 + 3, x2 - 1, skinHi);
    hSpan(ctx, y, x1, x1 + 2, skinDark);
  }
  rect(ctx, 13, 20, 3, 5, skinMid);

  // Neat dark scholar beard & mustache
  hSpan(ctx, 24, 17, 30, beardMid);
  hSpan(ctx, 25, 17, 31, beardDark);
  hSpan(ctx, 26, 17, 30, beardMid);
  hSpan(ctx, 27, 18, 29, beardDark);
  hSpan(ctx, 28, 19, 28, beardDark);
  hSpan(ctx, 29, 21, 27, beardDark);

  // Eyes + signature Gold Monocle on front eye
  rect(ctx, 21, 19, 3, 3, eyeWhite);
  rect(ctx, 22, 19, 2, 3, eyeDark);
  rect(ctx, 28, 19, 3, 3, eyeWhite);
  rect(ctx, 29, 19, 2, 3, eyeDark);
  // Monocle gold frame + glint
  hSpan(ctx, 18, 27, 31, gold);
  hSpan(ctx, 22, 27, 31, gold);
  px(ctx, 27, 19, gold);
  px(ctx, 27, 20, gold);
  px(ctx, 27, 21, gold);
  px(ctx, 31, 19, gold);
  px(ctx, 31, 20, gold);
  px(ctx, 31, 21, gold);
  px(ctx, 30, 19, '#fff2c4');
  // Monocle chain
  px(ctx, 31, 23, gold);
  px(ctx, 32, 25, gold);
  px(ctx, 32, 28, gold);
  // Eyebrow + nose
  hSpan(ctx, 17, 20, 24, beardDark);
  rect(ctx, 25, 21, 2, 3, skinHi);

  // Crimson scholar beret with gold band (rows 7..15)
  hSpan(ctx, 8, 16, 29, beretHi);
  hSpan(ctx, 9, 14, 31, beretMid);
  hSpan(ctx, 10, 13, 32, beretMid);
  hSpan(ctx, 11, 13, 33, beretDark);
  hSpan(ctx, 12, 14, 33, gold);
  hSpan(ctx, 13, 15, 32, beretDark);
  rect(ctx, 14, 14, 3, 6, beardDark);

  // Mouth animation inside dark beard
  if (mouthState === 'closed') {
    hSpan(ctx, 26, 23, 27, '#120d0c');
  } else if (mouthState === 'halfOpen') {
    hSpan(ctx, 26, 23, 27, '#221010');
    hSpan(ctx, 27, 23, 27, '#dfd2c0');
  } else {
    hSpan(ctx, 25, 23, 28, '#1b0b0b');
    hSpan(ctx, 26, 23, 27, '#e5d9c7');
    hSpan(ctx, 27, 23, 27, '#8b4340');
    hSpan(ctx, 28, 23, 27, beardMid);
  }

  applyDarkOutline(ctx, '#090b10');
  return c.toDataURL();
}

function drawBlacksmithFallbackFrame(mouthState: 'closed' | 'halfOpen' | 'open'): string {
  const [c, ctx] = makeCanvas();
  const hairDark = '#4a433d';
  const hairMid = '#736a60';
  const band = '#7d3024';
  const shirt = '#a4432a';
  const apron = '#6f4b2f';
  const apronHi = '#8d6240';
  const skinHi = '#dec0a3';
  const skinMid = '#c19f82';
  const eyeDark = '#151820';

  for (let y = 34; y < H; y++) {
    const t = (y - 34) / (H - 34);
    const leftX = Math.max(5, Math.round(12 - t * 7));
    const rightX = Math.min(42, Math.round(35 + t * 7));
    hSpan(ctx, y, leftX, rightX, shirt);
  }
  for (let y = 36; y < H; y++) {
    hSpan(ctx, y, 16, 33, apron);
    hSpan(ctx, y, 19, 31, apronHi);
  }
  for (let y = 13; y <= 29; y++) {
    hSpan(ctx, y, 16, 32, skinMid);
    hSpan(ctx, y, 20, 31, skinHi);
  }
  hSpan(ctx, 9, 17, 29, hairMid);
  hSpan(ctx, 10, 15, 31, hairDark);
  hSpan(ctx, 12, 15, 32, band);
  hSpan(ctx, 13, 15, 32, band);
  rect(ctx, 21, 18, 3, 2, eyeDark);
  rect(ctx, 28, 18, 3, 2, eyeDark);
  for (let y = 24; y <= 31; y++) {
    hSpan(ctx, y, 17 + (y - 24), 31 - Math.floor((y - 24) * 0.5), hairMid);
  }
  if (mouthState === 'closed') {
    hSpan(ctx, 26, 23, 27, hairDark);
  } else if (mouthState === 'halfOpen') {
    hSpan(ctx, 26, 23, 27, '#281312');
  } else {
    hSpan(ctx, 25, 22, 28, '#220e0d');
    hSpan(ctx, 26, 23, 27, '#dfd0bf');
    hSpan(ctx, 27, 23, 27, '#8b4540');
  }
  applyDarkOutline(ctx, '#090b10');
  return c.toDataURL();
}

const BLACKSMITH_PORTRAIT_URL = '/assets/aistudio/image_d38445b0.png';
const SCRIBE_PORTRAIT_URL = '/assets/aistudio/Escritor_d4bb8158.jfif';
const KNIGHT_CAPTAIN_PORTRAIT_URL = '/assets/aistudio/image_7adb0994.png';
const KNIGHT_YOUNG_PORTRAIT_URL = '/assets/aistudio/image_4c64eb97.png';
const ROYAL_COMMANDER_PORTRAIT_URL = '/assets/aistudio/image_ff3c35ed.png';

function removeWhiteBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  extraSeeds: Array<[number, number]> = []
): void {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx: number): boolean => {
    const o = idx * 4;
    const r = d[o];
    const g = d[o + 1];
    const b = d[o + 2];
    const maxCh = Math.max(r, g, b);
    const minCh = Math.min(r, g, b);
    return minCh > 224 && maxCh - minCh < 24;
  };

  const pushIfWhite = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx] || !isBgWhite(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    pushIfWhite(x, 0);
    pushIfWhite(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfWhite(0, y);
    pushIfWhite(w - 1, y);
  }
  for (const [sx, sy] of extraSeeds) {
    pushIfWhite(sx, sy);
  }

  while (head < tail) {
    const idx = queue[head++];
    d[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x < w - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < h - 1) pushIfWhite(x, y + 1);
  }

  // Also clear any large enclosed neutral-white pockets (e.g. inside loops/chains)
  const compVisited = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (visited[i] || compVisited[i] || d[i * 4 + 3] === 0 || !isBgWhite(i)) continue;
    const comp: number[] = [i];
    compVisited[i] = 1;
    let cHead = 0;
    while (cHead < comp.length) {
      const idx = comp[cHead++];
      const x = idx % w;
      const y = (idx - x) / w;
      const neighbors = [
        x > 0 ? idx - 1 : -1,
        x < w - 1 ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y < h - 1 ? idx + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && !visited[n] && !compVisited[n] && d[n * 4 + 3] > 0 && isBgWhite(n)) {
          compVisited[n] = 1;
          comp.push(n);
        }
      }
    }
    if (comp.length >= 45) {
      for (const idx of comp) {
        visited[idx] = 1;
        d[idx * 4 + 3] = 0;
      }
    }
  }

  // Two-pass fringe cleanup + white-decontamination so contours sit cleanly over dark UI
  for (let pass = 0; pass < 2; pass++) {
    const alphaSnap = new Uint8Array(total);
    for (let i = 0; i < total; i++) alphaSnap[i] = d[i * 4 + 3];

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (alphaSnap[idx] === 0) continue;
        const touchesCleared =
          alphaSnap[idx - 1] < 24 ||
          alphaSnap[idx + 1] < 24 ||
          alphaSnap[idx - w] < 24 ||
          alphaSnap[idx + w] < 24;
        if (!touchesCleared) continue;

        const o = idx * 4;
        const r = d[o];
        const g = d[o + 1];
        const b = d[o + 2];
        const maxCh = Math.max(r, g, b);
        const minCh = Math.min(r, g, b);
        const avgCh = (r + g + b) / 3;
        const sat = maxCh - minCh;

        if (pass === 0 && minCh >= 145) {
          if (sat < 28) {
            const cov = Math.max(0.06, Math.min(1, (232 - avgCh) / (232 - 58)));
            d[o] = Math.max(0, Math.min(255, Math.round((r - (1 - cov) * 246) / cov)));
            d[o + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - cov) * 246) / cov)));
            d[o + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - cov) * 246) / cov)));
            d[o + 3] = Math.round(alphaSnap[idx] * cov);
          } else if (minCh >= 170) {
            const cov = Math.max(0.12, Math.min(1, (232 - minCh) / 62));
            d[o] = Math.max(0, Math.min(255, Math.round((r - (1 - cov) * 240) / cov)));
            d[o + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - cov) * 240) / cov)));
            d[o + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - cov) * 240) / cov)));
            d[o + 3] = Math.round(alphaSnap[idx] * cov);
          }
        } else if (pass === 1 && minCh >= 190 && sat < 26) {
          const cov = Math.max(0, Math.min(1, (228 - minCh) / 38));
          d[o + 3] = Math.round(alphaSnap[idx] * cov);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

function synthesizeBlacksmithMouthFrame(
  baseCanvas: HTMLCanvasElement,
  mouthState: 'closed' | 'halfOpen' | 'open'
): string {
  const w = baseCanvas.width; // 240
  const h = baseCanvas.height; // 220 (0.4x tight bust crop: sx=165, sy=104, sw=600, sh=550)
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d')!;
  wctx.drawImage(baseCanvas, 0, 0);

  if (mouthState !== 'closed') {
    const shift = mouthState === 'halfOpen' ? 3 : 6;
    const srcData = wctx.getImageData(0, 0, w, h);
    const outData = wctx.createImageData(w, h);
    outData.data.set(srcData.data);
    const sd = srcData.data;
    const od = outData.data;

    // Measured in original 880x1187: smile line y=328, lower lip y=332..340, jaw bottom y=452, span x=364..496.
    // Mapped to (x - 165) * 0.4, (y - 104) * 0.4 on 240x220 canvas:
    const jawLeft = 80;
    const jawRight = 132;
    const jawTop = 91;
    const jawBot = 139;

    for (let y = jawTop; y <= jawBot; y++) {
      for (let x = jawLeft; x <= jawRight; x++) {
        // Taper horizontally near outer corners so the jaw moves organically
        const edgeFade = Math.min(1, (x - jawLeft) / 8, (jawRight - x) / 8);
        const botFade = y > 128 ? Math.max(0, 1 - (y - 128) / 11) : 1;
        const localShift = Math.round(shift * edgeFade * botFade);
        if (localShift <= 0) continue;

        const sy = Math.max(jawTop, y - localShift);
        const sIdx = (sy * w + x) * 4;
        const dIdx = (y * w + x) * 4;
        if (sd[sIdx + 3] > 20) {
          od[dIdx] = sd[sIdx];
          od[dIdx + 1] = sd[sIdx + 1];
          od[dIdx + 2] = sd[sIdx + 2];
          od[dIdx + 3] = sd[sIdx + 3];
        }
      }
    }
    wctx.putImageData(outData, 0, 0);

    // Paint natural shadowed mouth opening + upper teeth beneath mustache
    const cavityH = mouthState === 'halfOpen' ? 3.4 : 6.8;
    const cx = 106.0;
    const cy = 89.6 + cavityH * 0.48;
    const rx = mouthState === 'halfOpen' ? 11.2 : 12.8;
    const ry = cavityH * 0.55;

    wctx.save();
    wctx.beginPath();
    wctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    wctx.clip();

    // Dark interior
    wctx.fillStyle = mouthState === 'halfOpen' ? '#2c1514' : '#210d0c';
    wctx.fillRect(cx - rx - 1, cy - ry - 1, rx * 2 + 2, ry * 2 + 2);

    // Subtle upper teeth highlight right below mustache
    wctx.fillStyle = '#ddd0bf';
    wctx.fillRect(cx - 7, 89.2, 14, 2.0);

    // Subtle warm tongue hint on wide-open vowel frames
    if (mouthState === 'open') {
      wctx.fillStyle = '#8b4642';
      wctx.beginPath();
      wctx.ellipse(cx, cy + 1.8, 7.6, 2.2, 0, 0, Math.PI * 2);
      wctx.fill();
    }
    wctx.restore();

    // Soft dark mouth rim outline
    wctx.strokeStyle = 'rgba(28, 14, 12, 0.72)';
    wctx.lineWidth = 1.2;
    wctx.beginPath();
    wctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    wctx.stroke();
  }

  // Mirror horizontally so Ferreiro Breno faces RIGHT toward the dialogue box & protagonist
  const mirrored = document.createElement('canvas');
  mirrored.width = w;
  mirrored.height = h;
  const mctx = mirrored.getContext('2d')!;
  mctx.translate(w, 0);
  mctx.scale(-1, 1);
  mctx.drawImage(work, 0, 0);
  return mirrored.toDataURL();
}

function synthesizeScribeMouthFrame(
  baseCanvas: HTMLCanvasElement,
  mouthState: 'closed' | 'halfOpen' | 'open'
): string {
  const w = baseCanvas.width; // 240
  const h = baseCanvas.height; // 220 (0.153846x crop: sx=200, sy=110, sw=1560, sh=1430)
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d')!;
  wctx.drawImage(baseCanvas, 0, 0);

  if (mouthState !== 'closed') {
    const shift = mouthState === 'halfOpen' ? 3 : 6;
    const srcData = wctx.getImageData(0, 0, w, h);
    const outData = wctx.createImageData(w, h);
    outData.data.set(srcData.data);
    const sd = srcData.data;
    const od = outData.data;

    // Measured on 1984x2118 right-facing bust: mouth slit at (1096, 828), jaw x=1015..1180, y=832..965
    // Mapped to 240x220 via (coord - offset) * (240 / 1560):
    const jawLeft = 125;
    const jawRight = 151;
    const jawTop = 111;
    const jawBot = 132;

    for (let y = jawTop; y <= jawBot; y++) {
      for (let x = jawLeft; x <= jawRight; x++) {
        const edgeFade = Math.min(1, (x - jawLeft) / 6, (jawRight - x) / 6);
        const botFade = y > 125 ? Math.max(0, 1 - (y - 125) / 7) : 1;
        const localShift = Math.round(shift * edgeFade * botFade);
        if (localShift <= 0) continue;

        const sy = Math.max(jawTop, y - localShift);
        const sIdx = (sy * w + x) * 4;
        const dIdx = (y * w + x) * 4;
        if (sd[sIdx + 3] > 20) {
          od[dIdx] = sd[sIdx];
          od[dIdx + 1] = sd[sIdx + 1];
          od[dIdx + 2] = sd[sIdx + 2];
          od[dIdx + 3] = sd[sIdx + 3];
        }
      }
    }
    wctx.putImageData(outData, 0, 0);

    const cavityH = mouthState === 'halfOpen' ? 3.0 : 6.0;
    const cx = 137.8;
    const cy = 110.5 + cavityH * 0.45;
    const rx = mouthState === 'halfOpen' ? 8.4 : 9.8;
    const ry = cavityH * 0.54;

    wctx.save();
    wctx.beginPath();
    wctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    wctx.clip();

    wctx.fillStyle = mouthState === 'halfOpen' ? '#2c1514' : '#200c0b';
    wctx.fillRect(cx - rx - 1, cy - ry - 1, rx * 2 + 2, ry * 2 + 2);

    wctx.fillStyle = '#ddd0bf';
    wctx.fillRect(cx - 5.2, 110.0, 10.4, 1.8);

    if (mouthState === 'open') {
      wctx.fillStyle = '#8b4642';
      wctx.beginPath();
      wctx.ellipse(cx, cy + 1.5, 6.0, 2.0, 0, 0, Math.PI * 2);
      wctx.fill();
    }
    wctx.restore();

    wctx.strokeStyle = 'rgba(28, 14, 12, 0.72)';
    wctx.lineWidth = 1.1;
    wctx.beginPath();
    wctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    wctx.stroke();
  }

  // Escritor_d4bb8158 already faces right toward the dialogue box & protagonist
  return work.toDataURL();
}

/**
 * Flood-fill removes solid pure-black border background from RGB portraits (such as
 * image_4c64eb97.png) while preserving dark character ink outlines cleanly.
 */
function removeBlackBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgBlack = (idx: number): boolean => {
    const o = idx * 4;
    return d[o + 3] === 0 || (d[o] <= 14 && d[o + 1] <= 14 && d[o + 2] <= 14);
  };

  const pushIfBlack = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx] || !isBgBlack(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    pushIfBlack(x, 0);
    pushIfBlack(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBlack(0, y);
    pushIfBlack(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    d[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) pushIfBlack(x - 1, y);
    if (x < w - 1) pushIfBlack(x + 1, y);
    if (y > 0) pushIfBlack(x, y - 1);
    if (y < h - 1) pushIfBlack(x, y + 1);
  }

  // Soft 1-pass anti-aliased edge feathering on near-black border pixels touching cleared backdrop
  const alphaSnap = new Uint8Array(total);
  for (let i = 0; i < total; i++) alphaSnap[i] = d[i * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (alphaSnap[idx] === 0) continue;
      const touchesCleared =
        alphaSnap[idx - 1] === 0 ||
        alphaSnap[idx + 1] === 0 ||
        alphaSnap[idx - w] === 0 ||
        alphaSnap[idx + w] === 0;
      if (!touchesCleared) continue;
      const o = idx * 4;
      const maxCh = Math.max(d[o], d[o + 1], d[o + 2]);
      if (maxCh <= 26) {
        d[o + 3] = Math.round(alphaSnap[idx] * Math.max(0.18, maxCh / 28));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

interface KnightMouthGeometry {
  cx: number;
  lipSlitY: number;
  jawLeft: number;
  jawRight: number;
  jawTop: number;
  jawBot: number;
  jawFadeBot: number;
  rxHalf: number;
  rxOpen: number;
  cavityHalfH: number;
  cavityOpenH: number;
  shiftHalf: number;
  shiftOpen: number;
  teethWidth: number;
  lowerLipTint: string;
}

function synthesizeKnightMouthFrame(
  baseCanvas: HTMLCanvasElement,
  mouthState: 'closed' | 'halfOpen' | 'open',
  geo: KnightMouthGeometry
): string {
  const w = baseCanvas.width;
  const h = baseCanvas.height;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d')!;
  wctx.drawImage(baseCanvas, 0, 0);

  if (mouthState !== 'closed') {
    const shift = mouthState === 'halfOpen' ? geo.shiftHalf : geo.shiftOpen;
    const srcData = wctx.getImageData(0, 0, w, h);
    const outData = wctx.createImageData(w, h);
    outData.data.set(srcData.data);
    const sd = srcData.data;
    const od = outData.data;

    // Smooth subpixel vertical jaw displacement preserving mustache/upper lip & chin silhouette
    for (let y = geo.jawTop; y <= geo.jawBot; y++) {
      const botFade =
        y > geo.jawFadeBot
          ? Math.max(0, 1 - (y - geo.jawFadeBot) / Math.max(1, geo.jawBot - geo.jawFadeBot))
          : 1;
      for (let x = geo.jawLeft; x <= geo.jawRight; x++) {
        const edgeFade = Math.min(1, (x - geo.jawLeft) / 10, (geo.jawRight - x) / 10);
        const smoothEdge = edgeFade * edgeFade * (3 - 2 * edgeFade);
        const localShift = shift * smoothEdge * botFade;
        if (localShift <= 0.15) continue;

        const syFloat = Math.max(geo.jawTop, y - localShift);
        const sy0 = Math.floor(syFloat);
        const sy1 = Math.min(h - 1, sy0 + 1);
        const fy = syFloat - sy0;

        const s0 = (sy0 * w + x) * 4;
        const s1 = (sy1 * w + x) * 4;
        const dIdx = (y * w + x) * 4;

        const a0 = sd[s0 + 3];
        const a1 = sd[s1 + 3];
        const aMix = a0 * (1 - fy) + a1 * fy;
        if (aMix > 20) {
          od[dIdx] = Math.round(sd[s0] * (1 - fy) + sd[s1] * fy);
          od[dIdx + 1] = Math.round(sd[s0 + 1] * (1 - fy) + sd[s1 + 1] * fy);
          od[dIdx + 2] = Math.round(sd[s0 + 2] * (1 - fy) + sd[s1 + 2] * fy);
          od[dIdx + 3] = Math.round(aMix);
        }
      }
    }
    wctx.putImageData(outData, 0, 0);

    // Draw natural painterly mouth opening, upper teeth edge & subtle tongue
    const cavityH = mouthState === 'halfOpen' ? geo.cavityHalfH : geo.cavityOpenH;
    const rx = mouthState === 'halfOpen' ? geo.rxHalf : geo.rxOpen;
    const ry = cavityH * 0.54;
    const cy = geo.lipSlitY + cavityH * 0.46;

    wctx.save();
    wctx.beginPath();
    wctx.ellipse(geo.cx, cy, rx, ry, -0.04, 0, Math.PI * 2);
    wctx.clip();

    const cavGrad = wctx.createLinearGradient(0, cy - ry, 0, cy + ry);
    cavGrad.addColorStop(0, '#1a0a0a');
    cavGrad.addColorStop(0.6, '#2e1413');
    cavGrad.addColorStop(1, '#3b1c1a');
    wctx.fillStyle = cavGrad;
    wctx.fillRect(geo.cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 + 4);

    // Subtle upper teeth band right below upper lip / mustache
    wctx.fillStyle = 'rgba(228, 214, 196, 0.9)';
    wctx.fillRect(geo.cx - geo.teethWidth * 0.5, geo.lipSlitY - 0.3, geo.teethWidth, 2.2);

    // Subtle tongue highlight on open vowels
    if (mouthState === 'open') {
      wctx.fillStyle = '#8b4642';
      wctx.beginPath();
      wctx.ellipse(geo.cx - 0.5, cy + ry * 0.42, rx * 0.58, ry * 0.36, 0, 0, Math.PI * 2);
      wctx.fill();
    }
    wctx.restore();

    // Soft ink mouth contour matching the hand-drawn illustration line weight
    // Draw lower rim crisp & upper rim gently tucked beneath the mustache shadow for a polished look
    wctx.strokeStyle = 'rgba(30, 17, 15, 0.72)';
    wctx.lineWidth = 1.2;
    wctx.beginPath();
    wctx.ellipse(geo.cx, cy, rx, ry, -0.04, 0.08 * Math.PI, 0.92 * Math.PI);
    wctx.stroke();

    wctx.strokeStyle = 'rgba(26, 15, 13, 0.45)';
    wctx.lineWidth = 1.0;
    wctx.beginPath();
    wctx.ellipse(geo.cx, cy, rx * 0.96, ry * 0.92, -0.04, 1.08 * Math.PI, 1.92 * Math.PI);
    wctx.stroke();

    // Subtle warm lower lip crease beneath the opening
    wctx.strokeStyle = geo.lowerLipTint;
    wctx.lineWidth = 1.05;
    wctx.beginPath();
    wctx.arc(geo.cx, cy + ry * 0.45, rx * 0.6, 0.22 * Math.PI, 0.78 * Math.PI);
    wctx.stroke();
  }

  return work.toDataURL();
}

/**
 * Dedicated clean-shaven mouth synthesis exclusively for the Young Knight (image_4c64eb97.png).
 * Uses pixel-measured level lip corners (left=174.4, right=199.8, both at y=114.5) and a
 * non-clamping lower-lip shift so the mouth opens straight, centered, and free of side smudges.
 */
function synthesizeYoungKnightMouthFrame(
  baseCanvas: HTMLCanvasElement,
  mouthState: 'closed' | 'halfOpen' | 'open'
): string {
  const w = baseCanvas.width;
  const h = baseCanvas.height;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d')!;
  wctx.drawImage(baseCanvas, 0, 0);

  if (mouthState === 'closed') {
    return work.toDataURL();
  }

  // Exact pixel-measured lip slit on 308x336 crop of image_4c64eb97.png:
  // Both left corner (174.4) and right corner (199.8) sit strictly level at y = 114.5,
  // while the flat center of the upper lip sits level at y = 112.7.
  const leftX = 174.4;
  const rightX = 199.8;
  const cx = (leftX + rightX) * 0.5; // 187.1
  const halfW = (rightX - leftX) * 0.5; // 12.7
  const cornerY = 114.5;
  const centerTopY = 112.8;
  const chinBotY = 141.5;
  const openAmt = mouthState === 'halfOpen' ? 4.4 : 8.2;

  // Symmetric, level upper lip curve (flat across the center, tapering evenly to both corners)
  const evalUpperY = (x: number): number => {
    const u = Math.max(-1, Math.min(1, (x - cx) / halfW));
    const uAbs = Math.abs(u);
    const cornerDrop = uAbs * uAbs * uAbs; // flat across center, crisp natural dip at both corners
    return centerTopY + (cornerY - centerTopY) * cornerDrop;
  };

  // Symmetric, level lower lip curve anchored strictly to the same level cornerY on both sides
  const evalLowerY = (x: number): number => {
    const u = Math.max(-1, Math.min(1, (x - cx) / halfW));
    const bell = Math.pow(Math.max(0, Math.cos(u * Math.PI * 0.5)), 1.25);
    const baseLine = evalUpperY(x);
    return baseLine + openAmt * bell;
  };

  // 1. Non-clamping monotonic lower-lip & chin remap (zero vertical pixel smearing)
  const srcData = wctx.getImageData(0, 0, w, h);
  const outData = wctx.createImageData(w, h);
  outData.data.set(srcData.data);
  const sd = srcData.data;
  const od = outData.data;

  const xStart = Math.max(1, Math.floor(leftX));
  const xEnd = Math.min(w - 2, Math.ceil(rightX));
  const yEnd = Math.min(h - 2, Math.ceil(chinBotY));

  for (let x = xStart; x <= xEnd; x++) {
    const upperY = evalUpperY(x);
    const lowerY = evalLowerY(x);
    const drop = lowerY - upperY;
    if (drop <= 0.08) continue;

    const destSpan = Math.max(1, yEnd - lowerY);
    const lipNudge = Math.min(1.1, drop * 0.3);
    const srcStart = upperY + lipNudge;
    const srcSpan = Math.max(1, yEnd - srcStart);

    const yStart = Math.max(0, Math.floor(lowerY));
    for (let y = yStart; y <= yEnd; y++) {
      const t = Math.max(0, Math.min(1, (y - lowerY) / destSpan));
      const syFloat = Math.max(0, Math.min(h - 1.001, srcStart + t * srcSpan));
      const sy0 = Math.floor(syFloat);
      const sy1 = Math.min(h - 1, sy0 + 1);
      const fy = syFloat - sy0;

      const s0 = (sy0 * w + x) * 4;
      const s1 = (sy1 * w + x) * 4;
      const dIdx = (y * w + x) * 4;

      const a0 = sd[s0 + 3];
      const a1 = sd[s1 + 3];
      const aMix = a0 * (1 - fy) + a1 * fy;
      if (aMix > 20) {
        od[dIdx] = Math.round(sd[s0] * (1 - fy) + sd[s1] * fy);
        od[dIdx + 1] = Math.round(sd[s0 + 1] * (1 - fy) + sd[s1 + 1] * fy);
        od[dIdx + 2] = Math.round(sd[s0 + 2] * (1 - fy) + sd[s1 + 2] * fy);
        od[dIdx + 3] = Math.round(aMix);
      }
    }
  }
  wctx.putImageData(outData, 0, 0);

  // 2. Sculpted level mouth interior matching his exact hand-drawn line art
  const samples = 28;
  const topY = centerTopY - 0.5;
  const botY = centerTopY + openAmt + 1.2;

  wctx.save();
  wctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = leftX + ((rightX - leftX) * i) / samples;
    const y = evalUpperY(x);
    if (i === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  for (let i = samples; i >= 0; i--) {
    const x = leftX + ((rightX - leftX) * i) / samples;
    const y = evalLowerY(x) + 0.25 * Math.sin((i / samples) * Math.PI);
    wctx.lineTo(x, y);
  }
  wctx.closePath();
  wctx.clip();

  // Dark shadowed interior gradient
  const cavGrad = wctx.createLinearGradient(0, topY, 0, botY);
  cavGrad.addColorStop(0, '#180809');
  cavGrad.addColorStop(0.55, '#2b1213');
  cavGrad.addColorStop(1, '#3d1c1b');
  wctx.fillStyle = cavGrad;
  wctx.fillRect(leftX - 2, topY - 2, rightX - leftX + 4, botY - topY + 6);

  // Level upper teeth row tucked right under the upper lip
  const teethHalfW = halfW * 0.64;
  const teethLeft = cx - teethHalfW;
  const teethRight = cx + teethHalfW;
  const teethH = mouthState === 'open' ? 2.4 : 1.8;
  const teethGrad = wctx.createLinearGradient(teethLeft, 0, teethRight, 0);
  teethGrad.addColorStop(0, 'rgba(176, 152, 134, 0.72)');
  teethGrad.addColorStop(0.24, 'rgba(232, 220, 204, 0.94)');
  teethGrad.addColorStop(0.76, 'rgba(232, 220, 204, 0.94)');
  teethGrad.addColorStop(1, 'rgba(176, 152, 134, 0.72)');
  wctx.fillStyle = teethGrad;
  wctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const x = teethLeft + ((teethRight - teethLeft) * i) / 14;
    const y = evalUpperY(x) + 0.1;
    if (i === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  for (let i = 14; i >= 0; i--) {
    const x = teethLeft + ((teethRight - teethLeft) * i) / 14;
    const arch = Math.sin((i / 14) * Math.PI);
    const y = evalUpperY(x) + 0.3 + teethH * (0.55 + 0.45 * arch);
    wctx.lineTo(x, y);
  }
  wctx.closePath();
  wctx.fill();

  // Warm tongue hint on wide-open vowel frames
  if (mouthState === 'open') {
    const tongueY = centerTopY + openAmt * 0.78;
    const tongueGrad = wctx.createRadialGradient(cx, tongueY, 1, cx, tongueY, halfW * 0.7);
    tongueGrad.addColorStop(0, '#9d514c');
    tongueGrad.addColorStop(0.75, '#7c3937');
    tongueGrad.addColorStop(1, 'rgba(72, 28, 28, 0)');
    wctx.fillStyle = tongueGrad;
    wctx.beginPath();
    wctx.ellipse(cx, tongueY, halfW * 0.6, Math.max(1.8, openAmt * 0.34), 0, 0, Math.PI * 2);
    wctx.fill();
  }

  // Subtle inner upper-lip cast shadow
  wctx.strokeStyle = 'rgba(20, 8, 8, 0.65)';
  wctx.lineWidth = 1.3;
  wctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = leftX + ((rightX - leftX) * i) / samples;
    const y = evalUpperY(x) + 0.15;
    if (i === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.stroke();
  wctx.restore();

  // 3. Clean level ink lip contours
  wctx.save();
  wctx.lineCap = 'round';
  wctx.lineJoin = 'round';

  wctx.strokeStyle = 'rgba(40, 21, 17, 0.78)';
  wctx.lineWidth = 1.1;
  wctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = leftX + 0.4 + ((rightX - leftX - 0.8) * i) / samples;
    const y = evalUpperY(x);
    if (i === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.stroke();

  wctx.strokeStyle = 'rgba(38, 19, 16, 0.74)';
  wctx.lineWidth = 1.1;
  wctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = leftX + 0.4 + ((rightX - leftX - 0.8) * i) / samples;
    const y = evalLowerY(x) + 0.15;
    if (i === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.stroke();

  wctx.strokeStyle = 'rgba(156, 102, 80, 0.44)';
  wctx.lineWidth = 1.1;
  wctx.beginPath();
  for (let i = 4; i <= samples - 4; i++) {
    const x = leftX + ((rightX - leftX) * i) / samples;
    const y = evalLowerY(x) + 1.8;
    if (i === 4) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.stroke();
  wctx.restore();

  return work.toDataURL();
}

let cachedNpcPortraits: NpcPortraitFrames | null = null;
let cachedProtagonistPortraits: ProtagonistPortraitFrames | null = null;
const cachedVendorPixelPortraits: Partial<Record<PlazaShopId, NpcPortraitFrames>> = {};
let cachedBlacksmithFallback: NpcPortraitFrames | null = null;
let cachedBlacksmithArt: NpcPortraitFrames | null = null;
let blacksmithLoadingPromise: Promise<NpcPortraitFrames | null> | null = null;
let cachedScribeArt: NpcPortraitFrames | null = null;
let scribeLoadingPromise: Promise<NpcPortraitFrames | null> | null = null;
let cachedKnightCaptainArt: NpcPortraitFrames | null = null;
let knightCaptainLoadingPromise: Promise<NpcPortraitFrames | null> | null = null;
let cachedKnightYoungArt: NpcPortraitFrames | null = null;
let knightYoungLoadingPromise: Promise<NpcPortraitFrames | null> | null = null;
let cachedRoyalCommanderArt: NpcPortraitFrames | null = null;
let royalCommanderLoadingPromise: Promise<NpcPortraitFrames | null> | null = null;

export function getNpcWatcherPortraits(): NpcPortraitFrames {
  if (cachedNpcPortraits) return cachedNpcPortraits;
  cachedNpcPortraits = {
    closed: drawNpcWatcherFrame('closed'),
    halfOpen: drawNpcWatcherFrame('halfOpen'),
    open: drawNpcWatcherFrame('open'),
  };
  return cachedNpcPortraits;
}

export function getProtagonistPortraits(): ProtagonistPortraitFrames {
  if (cachedProtagonistPortraits) return cachedProtagonistPortraits;
  cachedProtagonistPortraits = {
    idle: drawProtagonistFrame(false, 'closed', false),
    blink: drawProtagonistFrame(true, 'closed', false),
  };
  return cachedProtagonistPortraits;
}

let cachedProtagonistSpeechPortraits: ProtagonistSpeechPortraits | null = null;

export function getProtagonistSpeechPortraits(): ProtagonistSpeechPortraits {
  if (cachedProtagonistSpeechPortraits) return cachedProtagonistSpeechPortraits;
  cachedProtagonistSpeechPortraits = {
    closed: drawProtagonistFrame(false, 'closed', true),
    halfOpen: drawProtagonistFrame(false, 'halfOpen', true),
    open: drawProtagonistFrame(false, 'open', true),
    blink: drawProtagonistFrame(true, 'closed', true),
  };
  return cachedProtagonistSpeechPortraits;
}

export function loadBlacksmithPortraitFrames(): Promise<NpcPortraitFrames | null> {
  if (cachedBlacksmithArt) return Promise.resolve(cachedBlacksmithArt);
  if (blacksmithLoadingPromise) return blacksmithLoadingPromise;
  if (typeof Image === 'undefined') return Promise.resolve(null);

  blacksmithLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = 240;
        const h = 220;
        const base = document.createElement('canvas');
        base.width = w;
        base.height = h;
        const bctx = base.getContext('2d')!;
        bctx.imageSmoothingEnabled = true;
        bctx.imageSmoothingQuality = 'high';
        // Tight upper bust crop (head, bandana, beard, red shirt, apron straps) without excess whitespace
        bctx.drawImage(img, 165, 104, 600, 550, 0, 0, w, h);
        removeWhiteBackdrop(bctx, w, h);

        cachedBlacksmithArt = {
          closed: synthesizeBlacksmithMouthFrame(base, 'closed'),
          halfOpen: synthesizeBlacksmithMouthFrame(base, 'halfOpen'),
          open: synthesizeBlacksmithMouthFrame(base, 'open'),
        };
        resolve(cachedBlacksmithArt);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = BLACKSMITH_PORTRAIT_URL;
  });

  return blacksmithLoadingPromise;
}

export function loadScribePortraitFrames(): Promise<NpcPortraitFrames | null> {
  if (cachedScribeArt) return Promise.resolve(cachedScribeArt);
  if (scribeLoadingPromise) return scribeLoadingPromise;
  if (typeof Image === 'undefined') return Promise.resolve(null);

  scribeLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = 240;
        const h = 220;
        const base = document.createElement('canvas');
        base.width = w;
        base.height = h;
        const bctx = base.getContext('2d')!;
        bctx.imageSmoothingEnabled = true;
        bctx.imageSmoothingQuality = 'high';
        // Tight upper bust crop (fez hat, monocle, beard, crimson tunic collar & shoulders)
        bctx.drawImage(img, 200, 110, 1560, 1430, 0, 0, w, h);
        removeWhiteBackdrop(bctx, w, h, [[167, 110]]);

        cachedScribeArt = {
          closed: synthesizeScribeMouthFrame(base, 'closed'),
          halfOpen: synthesizeScribeMouthFrame(base, 'halfOpen'),
          open: synthesizeScribeMouthFrame(base, 'open'),
        };
        resolve(cachedScribeArt);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = SCRIBE_PORTRAIT_URL;
  });

  return scribeLoadingPromise;
}

export function loadKnightCaptainPortraitFrames(): Promise<NpcPortraitFrames | null> {
  if (cachedKnightCaptainArt) return Promise.resolve(cachedKnightCaptainArt);
  if (knightCaptainLoadingPromise) return knightCaptainLoadingPromise;
  if (typeof Image === 'undefined') return Promise.resolve(null);

  knightCaptainLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        // Original 1000x887 RGBA (already transparent); 0.40x tight bust crop (sx=90, sy=45, sw=820, sh=839)
        const w = 328;
        const h = 336;
        const base = document.createElement('canvas');
        base.width = w;
        base.height = h;
        const bctx = base.getContext('2d')!;
        bctx.imageSmoothingEnabled = true;
        bctx.imageSmoothingQuality = 'high';
        bctx.drawImage(img, 90, 45, 820, 839, 0, 0, w, h);

        // Measured on 1000x887: mouth slit x=542..610 (cx=576), y=315, chin bottom y=405
        const geo: KnightMouthGeometry = {
          cx: 194.4,
          lipSlitY: 108.0,
          jawLeft: 170,
          jawRight: 219,
          jawTop: 109,
          jawBot: 149,
          jawFadeBot: 136,
          rxHalf: 9.8,
          rxOpen: 11.8,
          cavityHalfH: 4.2,
          cavityOpenH: 8.6,
          shiftHalf: 4.2,
          shiftOpen: 8.6,
          teethWidth: 12.0,
          lowerLipTint: 'rgba(130, 86, 68, 0.45)',
        };

        cachedKnightCaptainArt = {
          closed: synthesizeKnightMouthFrame(base, 'closed', geo),
          halfOpen: synthesizeKnightMouthFrame(base, 'halfOpen', geo),
          open: synthesizeKnightMouthFrame(base, 'open', geo),
        };
        resolve(cachedKnightCaptainArt);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = KNIGHT_CAPTAIN_PORTRAIT_URL;
  });

  return knightCaptainLoadingPromise;
}

export function loadKnightYoungPortraitFrames(): Promise<NpcPortraitFrames | null> {
  if (cachedKnightYoungArt) return Promise.resolve(cachedKnightYoungArt);
  if (knightYoungLoadingPromise) return knightYoungLoadingPromise;
  if (typeof Image === 'undefined') return Promise.resolve(null);

  knightYoungLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        // Original 1000x887 RGB (solid black backdrop); 0.40x tight bust crop (sx=115, sy=45, sw=770, sh=839)
        const w = 308;
        const h = 336;
        const base = document.createElement('canvas');
        base.width = w;
        base.height = h;
        const bctx = base.getContext('2d')!;
        bctx.imageSmoothingEnabled = true;
        bctx.imageSmoothingQuality = 'high';
        bctx.drawImage(img, 115, 45, 770, 839, 0, 0, w, h);
        removeBlackBackdrop(bctx, w, h);

        cachedKnightYoungArt = {
          closed: synthesizeYoungKnightMouthFrame(base, 'closed'),
          halfOpen: synthesizeYoungKnightMouthFrame(base, 'halfOpen'),
          open: synthesizeYoungKnightMouthFrame(base, 'open'),
        };
        resolve(cachedKnightYoungArt);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = KNIGHT_YOUNG_PORTRAIT_URL;
  });

  return knightYoungLoadingPromise;
}

export function loadRoyalCommanderPortraitFrames(): Promise<NpcPortraitFrames | null> {
  if (cachedRoyalCommanderArt) return Promise.resolve(cachedRoyalCommanderArt);
  if (royalCommanderLoadingPromise) return royalCommanderLoadingPromise;
  if (typeof Image === 'undefined') return Promise.resolve(null);

  royalCommanderLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        // Original 1230x1278 RGBA (already clean transparent backdrop);
        // Tight bust crop (sx=60, sy=0, sw=1140, sh=1220) scaled 0.30x -> 342x366
        const w = 342;
        const h = 366;
        const base = document.createElement('canvas');
        base.width = w;
        base.height = h;
        const bctx = base.getContext('2d')!;
        bctx.imageSmoothingEnabled = true;
        bctx.imageSmoothingQuality = 'high';
        bctx.drawImage(img, 60, 0, 1140, 1220, 0, 0, w, h);

        // Pixel-measured on 1230x1278: mustache lower arch & mouth slit at x=702..778 (cx=740), y=435;
        // lower lip y=437..448, chin beard bottom y=565 -> mapped via (coord - offset) * 0.30
        const geo: KnightMouthGeometry = {
          cx: 204.0,
          lipSlitY: 130.5,
          jawLeft: 184,
          jawRight: 221,
          jawTop: 131,
          jawBot: 171,
          jawFadeBot: 158,
          rxHalf: 7.8,
          rxOpen: 9.8,
          cavityHalfH: 3.4,
          cavityOpenH: 7.0,
          shiftHalf: 3.4,
          shiftOpen: 6.8,
          teethWidth: 9.6,
          lowerLipTint: 'rgba(138, 92, 74, 0.44)',
        };

        cachedRoyalCommanderArt = {
          closed: synthesizeKnightMouthFrame(base, 'closed', geo),
          halfOpen: synthesizeKnightMouthFrame(base, 'halfOpen', geo),
          open: synthesizeKnightMouthFrame(base, 'open', geo),
        };
        resolve(cachedRoyalCommanderArt);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = ROYAL_COMMANDER_PORTRAIT_URL;
  });

  return royalCommanderLoadingPromise;
}

export function getKnightCaptainPortraitFrames(): NpcPortraitFrames {
  if (cachedKnightCaptainArt) return cachedKnightCaptainArt;
  return {
    closed: KNIGHT_CAPTAIN_PORTRAIT_URL,
    halfOpen: KNIGHT_CAPTAIN_PORTRAIT_URL,
    open: KNIGHT_CAPTAIN_PORTRAIT_URL,
  };
}

export function getKnightYoungPortraitFrames(): NpcPortraitFrames {
  if (cachedKnightYoungArt) return cachedKnightYoungArt;
  return {
    closed: KNIGHT_YOUNG_PORTRAIT_URL,
    halfOpen: KNIGHT_YOUNG_PORTRAIT_URL,
    open: KNIGHT_YOUNG_PORTRAIT_URL,
  };
}

export function getRoyalCommanderPortraitFrames(): NpcPortraitFrames {
  if (cachedRoyalCommanderArt) return cachedRoyalCommanderArt;
  return {
    closed: ROYAL_COMMANDER_PORTRAIT_URL,
    halfOpen: ROYAL_COMMANDER_PORTRAIT_URL,
    open: ROYAL_COMMANDER_PORTRAIT_URL,
  };
}

export function preloadKnightPortraits(): void {
  void loadKnightCaptainPortraitFrames();
  void loadKnightYoungPortraitFrames();
  void loadRoyalCommanderPortraitFrames();
}

export function getMerchantPortraits(shopId: PlazaShopId): MerchantPortraitData {
  if (shopId === 'shop_blacksmith') {
    if (cachedBlacksmithArt) {
      return { frames: cachedBlacksmithArt, isPixelArt: false };
    }
    if (!cachedBlacksmithFallback) {
      cachedBlacksmithFallback = {
        closed: drawBlacksmithFallbackFrame('closed'),
        halfOpen: drawBlacksmithFallbackFrame('halfOpen'),
        open: drawBlacksmithFallbackFrame('open'),
      };
    }
    return { frames: cachedBlacksmithFallback, isPixelArt: true };
  }

  if (shopId === 'shop_books' && cachedScribeArt) {
    return { frames: cachedScribeArt, isPixelArt: false };
  }

  let frames = cachedVendorPixelPortraits[shopId];
  if (!frames) {
    if (shopId === 'shop_bakery') {
      frames = {
        closed: drawGreenMerchantFrame('closed'),
        halfOpen: drawGreenMerchantFrame('halfOpen'),
        open: drawGreenMerchantFrame('open'),
      };
    } else if (shopId === 'shop_alchemy') {
      frames = {
        closed: drawPotionMageFrame('closed'),
        halfOpen: drawPotionMageFrame('halfOpen'),
        open: drawPotionMageFrame('open'),
      };
    } else if (shopId === 'shop_tailor') {
      frames = {
        closed: drawTailorMerchantFrame('closed'),
        halfOpen: drawTailorMerchantFrame('halfOpen'),
        open: drawTailorMerchantFrame('open'),
      };
    } else {
      frames = {
        closed: drawStripedMerchantFrame('closed'),
        halfOpen: drawStripedMerchantFrame('halfOpen'),
        open: drawStripedMerchantFrame('open'),
      };
    }
    cachedVendorPixelPortraits[shopId] = frames;
  }

  return { frames, isPixelArt: true };
}

