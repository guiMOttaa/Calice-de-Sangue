import {
  CASTLE_HALL_MAP_H,
  CASTLE_HALL_MAP_W,
  CASTLE_HALL_MAP_X,
  CASTLE_HALL_MAP_Y,
  CASTLE_HALL_STAIR_SENTINELS,
  CASTLE_HALL_WING_EXITS,
  CastleHallRuntimeState,
} from './castleHallData';
import {
  drawDetailedPatrolGuard,
  drawDetailedStairSentinelGuard,
  drawRoyalChampionGuard,
} from './courtyardSprites';
import { PlazaRenderParams } from './plazaRenderer';

const CASTLE_HALL_URL = '/assets/aistudio/Sal_o_Medieval_com_Tapete_do_Le_o_1334fefe.png';

let cachedHallImage: HTMLImageElement | null = null;
let hallImageReady = false;
let cachedCleanHallCanvas: HTMLCanvasElement | null = null;

/**
 * Cleanly erase ONLY the two standing golden candelabras on the far-left and far-right edges
 * so both wings open naturally as future castle corridors, keeping 100% of the user's exact
 * pixel-art stonework, rugs, banners, armor statues, and grand staircase untouched!
 */
function buildCleanCastleHallPlate(img: HTMLImageElement): HTMLCanvasElement {
  const w = CASTLE_HALL_MAP_W;
  const h = CASTLE_HALL_MAP_H;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  // Tile pitch across the stone floor is ~14.9px per square tile; shifting by 4 tiles (60px)
  // clones clean adjacent stone floor tiles with exact grout-line alignment!
  const patchCandelabra = (
    dstX: number,
    dstY: number,
    patchW: number,
    patchH: number,
    srcX: number,
    srcY: number
  ) => {
    const tmp = document.createElement('canvas');
    tmp.width = patchW;
    tmp.height = patchH;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;

    // Copy pristine adjacent stone floor region
    tctx.drawImage(canvas, srcX, srcY, patchW, patchH, 0, 0, patchW, patchH);

    // Soft elliptical feather around edges so patch merges invisibly with surrounding stonework
    tctx.globalCompositeOperation = 'destination-in';
    const maskGrad = tctx.createRadialGradient(
      patchW * 0.5,
      patchH * 0.5,
      Math.min(patchW, patchH) * 0.28,
      patchW * 0.5,
      patchH * 0.5,
      Math.max(patchW, patchH) * 0.56
    );
    maskGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    maskGrad.addColorStop(0.76, 'rgba(255, 255, 255, 1)');
    maskGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    tctx.fillStyle = maskGrad;
    tctx.fillRect(0, 0, patchW, patchH);

    ctx.drawImage(tmp, dstX, dstY);
  };

  // Left standing floor candelabra + cast shadow (lx ~ 6..62, ly ~ 260..374) -> sample 60px right
  patchCandelabra(2, 256, 66, 122, 62, 256);

  // Right standing floor candelabra + cast shadow (lx ~ 898..954, ly ~ 260..374) -> sample 60px left
  patchCandelabra(892, 256, 66, 122, 832, 256);

  // Subtle ambient corridor wall shadow fade at the very far-left & far-right mid-edges (open wing hint)
  const leftEdge = ctx.createLinearGradient(0, 0, 26, 0);
  leftEdge.addColorStop(0, 'rgba(14, 10, 14, 0.36)');
  leftEdge.addColorStop(1, 'rgba(14, 10, 14, 0)');
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 186, 26, 224);

  const rightEdge = ctx.createLinearGradient(w, 0, w - 26, 0);
  rightEdge.addColorStop(0, 'rgba(14, 10, 14, 0.36)');
  rightEdge.addColorStop(1, 'rgba(14, 10, 14, 0)');
  ctx.fillStyle = rightEdge;
  ctx.fillRect(w - 26, 186, 26, 224);

  return canvas;
}

function getCastleHallPlate(): HTMLCanvasElement | HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!cachedHallImage) {
    const img = new Image();
    img.onload = () => {
      hallImageReady = true;
      cachedCleanHallCanvas = buildCleanCastleHallPlate(img);
    };
    img.src = CASTLE_HALL_URL;
    cachedHallImage = img;
  }
  if (!hallImageReady) return null;
  return cachedCleanHallCanvas ?? cachedHallImage;
}

export function preloadCastleHallAssets(): void {
  getCastleHallPlate();
}

interface PolyOccluder {
  sortY: number;
  poly: Array<[number, number]>;
}

const MX = CASTLE_HALL_MAP_X;
const MY = CASTLE_HALL_MAP_Y;

/**
 * Form-fitting 2.5D static foreground occluders for the Castle Grand Hall's south props
 * so both the protagonist and patrolling Royal Guards naturally walk behind banners, braziers, and benches.
 */
const HALL_STATIC_OCCLUDERS: PolyOccluder[] = [
  // Bottom-left potted plant + wooden bench with chest & jar
  {
    sortY: MY + 506,
    poly: [
      [MX + 10, MY + 402],
      [MX + 64, MY + 402],
      [MX + 70, MY + 436],
      [MX + 150, MY + 436],
      [MX + 152, MY + 516],
      [MX + 10, MY + 516],
    ],
  },
  // Bottom-left standing heraldic blue banner
  {
    sortY: MY + 516,
    poly: [
      [MX + 258, MY + 412],
      [MX + 328, MY + 412],
      [MX + 328, MY + 528],
      [MX + 258, MY + 528],
    ],
  },
  // Bottom-left stone fire brazier pedestal
  {
    sortY: MY + 504,
    poly: [
      [MX + 348, MY + 382],
      [MX + 398, MY + 382],
      [MX + 398, MY + 510],
      [MX + 348, MY + 510],
    ],
  },
  // Bottom-right stone fire brazier pedestal
  {
    sortY: MY + 504,
    poly: [
      [MX + 562, MY + 382],
      [MX + 612, MY + 382],
      [MX + 612, MY + 510],
      [MX + 562, MY + 510],
    ],
  },
  // Bottom-right standing heraldic blue banner
  {
    sortY: MY + 516,
    poly: [
      [MX + 632, MY + 412],
      [MX + 702, MY + 412],
      [MX + 702, MY + 528],
      [MX + 632, MY + 528],
    ],
  },
  // Bottom-right wooden bench with lantern & chest + potted plant
  {
    sortY: MY + 506,
    poly: [
      [MX + 810, MY + 420],
      [MX + 892, MY + 420],
      [MX + 896, MY + 402],
      [MX + 950, MY + 402],
      [MX + 950, MY + 516],
      [MX + 810, MY + 516],
    ],
  },
];

function clipPoly(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>): void {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.clip();
}

/** Crisp royal guard overhead speech bubble (matches Courtyard speech style) */
function drawHallGuardBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  alpha: number
): void {
  if (alpha <= 0.02 || !text) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = '600 9.5px system-ui, -apple-system, sans-serif';

  // Wrap cleanly onto max 2 lines so guard warnings remain legible & compact
  const maxLineW = 176;
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxLineW && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineH = 12;
  const padX = 8;
  const padY = 5;
  let widest = 0;
  for (const line of lines) {
    widest = Math.max(widest, ctx.measureText(line).width);
  }
  const boxW = Math.ceil(widest + padX * 2);
  const boxH = lines.length * lineH + padY * 2;

  // Keep bubble safely inside the 960x540 castle hall viewport
  const clampedCenterX = Math.max(
    MX + boxW / 2 + 12,
    Math.min(MX + CASTLE_HALL_MAP_W - boxW / 2 - 12, x)
  );
  const bx = Math.round(clampedCenterX - boxW / 2);
  const by = Math.round(Math.max(MY + 10, y - boxH));
  const tailX = Math.max(bx + 10, Math.min(bx + boxW - 10, Math.round(x)));

  ctx.fillStyle = 'rgba(20, 15, 12, 0.90)';
  ctx.strokeStyle = 'rgba(228, 186, 102, 0.85)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 5);
  ctx.fill();
  ctx.stroke();

  // Pointer triangle toward speaking guard
  ctx.fillStyle = 'rgba(20, 15, 12, 0.90)';
  ctx.beginPath();
  ctx.moveTo(tailX - 4, by + boxH - 0.5);
  ctx.lineTo(tailX + 4, by + boxH - 0.5);
  ctx.lineTo(tailX, by + boxH + 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8eed8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], bx + boxW / 2, by + padY + lineH * (i + 0.5));
  }
  ctx.restore();
}

/** Warm animated indoor firelight (torches, stair sconces, braziers, stained-glass sunbeams & embers) */
function drawCastleHallLighting(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 1. Soft golden sunbeams slanting from the 2 gothic stained-glass windows
  const sunPulse = 0.88 + Math.sin(time * 0.7) * 0.12;
  for (const wx of [MX + 98, MX + 862]) {
    const beam = ctx.createRadialGradient(wx, MY + 86, 6, wx, MY + 132, 92);
    beam.addColorStop(0, `rgba(255, 224, 138, ${0.18 * sunPulse})`);
    beam.addColorStop(0.55, `rgba(255, 196, 98, ${0.07 * sunPulse})`);
    beam.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(wx, MY + 114, 92, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Flickering flame halos on 2 upper wall torches, 2 stair pillar sconces, and 2 lower braziers
  const fireSources = [
    { x: MX + 216, y: MY + 62, r: 62, amp: 0.24, seed: 0.4 },
    { x: MX + 744, y: MY + 62, r: 62, amp: 0.24, seed: 2.1 },
    { x: MX + 384, y: MY + 104, r: 72, amp: 0.28, seed: 1.3 },
    { x: MX + 576, y: MY + 104, r: 72, amp: 0.28, seed: 3.7 },
    { x: MX + 373, y: MY + 410, r: 78, amp: 0.30, seed: 4.5 },
    { x: MX + 587, y: MY + 410, r: 78, amp: 0.30, seed: 5.9 },
    // Gentle candle & lantern glows
    { x: MX + 68, y: MY + 124, r: 30, amp: 0.14, seed: 1.1 },
    { x: MX + 892, y: MY + 124, r: 30, amp: 0.14, seed: 2.8 },
    { x: MX + 836, y: MY + 444, r: 36, amp: 0.16, seed: 3.4 },
  ];

  for (const fs of fireSources) {
    const flicker =
      0.86 +
      Math.sin(time * 7.8 + fs.seed) * 0.08 +
      Math.sin(time * 15.2 + fs.seed * 2.3) * 0.06;
    const rad = fs.r * (0.94 + flicker * 0.08);
    const g = ctx.createRadialGradient(fs.x, fs.y, 2, fs.x, fs.y, rad);
    g.addColorStop(0, `rgba(255, 214, 122, ${fs.amp * flicker})`);
    g.addColorStop(0.45, `rgba(255, 142, 48, ${fs.amp * 0.45 * flicker})`);
    g.addColorStop(1, 'rgba(255, 92, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fs.x, fs.y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Subtle rising golden embers drifting above the 2 stair sconces & 2 lower braziers
  const emberSources = [
    { x: MX + 384, y: MY + 98 },
    { x: MX + 576, y: MY + 98 },
    { x: MX + 373, y: MY + 404 },
    { x: MX + 587, y: MY + 404 },
  ];
  for (let s = 0; s < emberSources.length; s++) {
    const src = emberSources[s];
    for (let i = 0; i < 3; i++) {
      const life = ((time * 0.55 + s * 0.37 + i * 0.33) % 1);
      const ex = src.x + Math.sin(time * 3.1 + s * 2 + i * 4.2) * (3 + life * 4);
      const ey = src.y - life * 24;
      const alpha = Math.sin(life * Math.PI) * 0.72;
      ctx.fillStyle = `rgba(255, 218, 128, ${alpha})`;
      ctx.fillRect(ex - 0.8, ey - 0.8, 1.8, 1.8);
    }
  }

  ctx.restore();
}

/** Subtle south carpet directional cue pointing back out to the Courtyard */
function drawSouthExitChevron(ctx: CanvasRenderingContext2D, time: number): void {
  const pulse = 0.42 + Math.sin(time * 3.2) * 0.24;
  const cx = MX + 480;
  const cy = MY + 522 + Math.sin(time * 3.2) * 2.2;

  ctx.save();
  ctx.strokeStyle = `rgba(248, 212, 124, ${pulse})`;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 3);
  ctx.lineTo(cx, cy + 4);
  ctx.lineTo(cx + 8, cy - 3);
  ctx.stroke();
  ctx.restore();
}

/** Pulsing golden directional exit chevrons & subtle stone corridor glow for West & East Wings */
function drawWingExitChevrons(ctx: CanvasRenderingContext2D, time: number): void {
  const pulse = 0.48 + Math.sin(time * 3.2 + 0.9) * 0.26;
  const drift = Math.sin(time * 3.2 + 0.9) * 2.4;

  ctx.save();
  for (const exit of CASTLE_HALL_WING_EXITS) {
    const isWest = exit.dir === 'west';
    const cx = MX + exit.chevronLx + (isWest ? -drift : drift);
    const cy = MY + exit.chevronLy;

    // Soft warm archway threshold spill guiding the eye toward each wing corridor
    const grad = ctx.createLinearGradient(
      isWest ? MX : MX + CASTLE_HALL_MAP_W,
      cy,
      isWest ? MX + 44 : MX + CASTLE_HALL_MAP_W - 44,
      cy
    );
    grad.addColorStop(0, 'rgba(18, 12, 10, 0.42)');
    grad.addColorStop(0.45, 'rgba(248, 212, 124, 0.09)');
    grad.addColorStop(1, 'rgba(248, 212, 124, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(
      isWest ? MX : MX + CASTLE_HALL_MAP_W - 44,
      MY + exit.triggerMinLy + 8,
      44,
      exit.triggerMaxLy - exit.triggerMinLy - 16
    );

    // Double subtle golden chevrons pointing cleanly outward (< left / > right)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const ox = (isWest ? 1 : -1) * i * 6.5;
      const alpha = i === 0 ? pulse : pulse * 0.55;
      ctx.strokeStyle = `rgba(248, 212, 124, ${alpha})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      if (isWest) {
        ctx.moveTo(cx + ox + 4, cy - 7);
        ctx.lineTo(cx + ox - 3, cy);
        ctx.lineTo(cx + ox + 4, cy + 7);
      } else {
        ctx.moveTo(cx + ox - 4, cy - 7);
        ctx.lineTo(cx + ox + 3, cy);
        ctx.lineTo(cx + ox - 4, cy + 7);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

let cachedHallVignette: { w: number; h: number; grad: CanvasGradient } | null = null;
function getHallVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): CanvasGradient {
  if (cachedHallVignette && cachedHallVignette.w === width && cachedHallVignette.h === height) {
    return cachedHallVignette.grad;
  }
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.36,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.74
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(10, 7, 10, 0.34)');
  cachedHallVignette = { w: width, h: height, grad };
  return grad;
}

export function renderCastleHallScene(
  params: PlazaRenderParams,
  hallState?: CastleHallRuntimeState
): void {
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
    keyBindings,
    deps,
  } = params;

  ctx.fillStyle = '#110d0d';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 1. Base Castle Grand Hall artwork (with left & right standing candelabras cleanly removed)
  const plate = getCastleHallPlate();
  if (plate) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(plate, MX, MY, CASTLE_HALL_MAP_W, CASTLE_HALL_MAP_H);
  } else {
    ctx.fillStyle = '#3b2e28';
    ctx.fillRect(MX, MY, CASTLE_HALL_MAP_W, CASTLE_HALL_MAP_H);
  }

  // Subtle exit indicators for South Courtyard & Left/Right Castle Wings
  drawSouthExitChevron(ctx, time);
  drawWingExitChevrons(ctx, time);

  // 2. Y-Sorted Actors (Staircase Sentinels, Patrolling Royal Guards, Player) & Foreground 2.5D Props
  type DrawItem = { sortY: number; draw: () => void };
  const items: DrawItem[] = [];

  // 2a. Foreground South Prop Occluders
  if (plate) {
    for (const occ of HALL_STATIC_OCCLUDERS) {
      items.push({
        sortY: occ.sortY,
        draw: () => {
          ctx.save();
          clipPoly(ctx, occ.poly);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(plate, MX, MY, CASTLE_HALL_MAP_W, CASTLE_HALL_MAP_H);
          ctx.restore();
        },
      });
    }
  }

  // 2b. Two Staircase Sentinel Guards (flanking each side of the grand staircase pillars)
  const alertAmount = hallState
    ? Math.min(1, Math.max(0, hallState.stairAlertTimer / 0.35))
    : 0;
  for (const sentinel of CASTLE_HALL_STAIR_SENTINELS) {
    const isLeft = sentinel.id === 'hall_stair_guard_left';
    const isSpeaking = Boolean(
      hallState &&
        hallState.stairSpeechTimer > 0 &&
        hallState.stairSpeechText &&
        hallState.stairSpeakerSide === (isLeft ? 'left' : 'right')
    );

    items.push({
      sortY: sentinel.y,
      draw: () =>
        drawDetailedStairSentinelGuard(
          ctx,
          sentinel.x,
          sentinel.y,
          sentinel.defaultFacing,
          sentinel.officer,
          alertAmount,
          isSpeaking,
          time + (isLeft ? 0 : 1.2)
        ),
    });
  }

  // 2c. Indoor Patrolling Royal Guards (walking smoothly around left/right/central hall wings)
  if (hallState) {
    for (const guard of hallState.patrolGuards) {
      const isSpeaking = guard.speechTimer > 0 && Boolean(guard.speechText);
      items.push({
        sortY: guard.y,
        draw: () =>
          drawDetailedPatrolGuard(
            ctx,
            guard.x,
            guard.y,
            guard.facing,
            guard.officer,
            guard.weapon,
            guard.walkCycle,
            guard.isMoving,
            isSpeaking,
            time
          ),
      });
    }
  }

  // 2d. Royal Commander escorting Lucas across the Grand Hall during the dungeon escort cutscene
  const captain = params.dungeonCaptain;
  if (captain?.active && captain.captainVisible && captain.captainZone === 'castle_hall') {
    items.push({
      sortY: captain.captainY,
      draw: () =>
        drawRoyalChampionGuard(
          ctx,
          captain.captainX,
          captain.captainY,
          captain.captainFacing,
          captain.captainIsSpeaking,
          time,
          {
            walkCycle: captain.captainWalkCycle,
            isMoving: captain.captainIsMoving,
            hideSpear: captain.captainHideSpear,
            scale: 1.06,
          }
        ),
    });
  }

  // 2e. Protagonist with grounded warm indoor stone shadow
  items.push({
    sortY: player.y + 8,
    draw: () => {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 13, 10, 0.44)';
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 10, 10.5, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
    },
  });

  items.sort((a, b) => a.sortY - b.sortY);
  for (const item of items) {
    item.draw();
  }

  // 3. Warm Animated Indoor Firelight, Stained-Glass Sunbeams & Rising Embers
  drawCastleHallLighting(ctx, time);

  // 4. Clean Floating Interaction Button (E) positioned safely above helmets (never blocking faces!)
  if (!plazaExit?.active && nearestInteractable) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  // 5. Overhead Speech Bubbles (Staircase Sentinel warnings + Patrolling Guard responses)
  if (!plazaExit?.active && hallState) {
    if (hallState.stairSpeechTimer > 0 && hallState.stairSpeechText) {
      const speaker =
        hallState.stairSpeakerSide === 'left'
          ? CASTLE_HALL_STAIR_SENTINELS[0]
          : CASTLE_HALL_STAIR_SENTINELS[1];
      const alpha = Math.min(1, hallState.stairSpeechTimer * 2.2);
      drawHallGuardBubble(ctx, speaker.x, speaker.y - 52, hallState.stairSpeechText, alpha);
    }

    for (const guard of hallState.patrolGuards) {
      if (guard.speechTimer > 0 && guard.speechText) {
        const alpha = Math.min(1, guard.speechTimer * 2.2);
        drawHallGuardBubble(ctx, guard.x, guard.y - 52, guard.speechText, alpha);
      }
    }
  }

  ctx.restore();

  // 6. Subtle Royal Hall Vignette
  ctx.fillStyle = getHallVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}
