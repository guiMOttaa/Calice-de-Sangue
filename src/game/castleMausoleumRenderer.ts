import {
  CASTLE_MAUSOLEUM_ART_SCALE,
  CASTLE_MAUSOLEUM_MAP_H,
  CASTLE_MAUSOLEUM_MAP_W,
  CASTLE_MAUSOLEUM_MAP_X,
  CASTLE_MAUSOLEUM_MAP_Y,
  CastleMausoleumRuntimeState,
  MAUSOLEUM_CELLS,
  MAUSOLEUM_PLAYER_CELL,
  MAUSOLEUM_PUDDLES,
  MAUSOLEUM_STAIR_TOP_X,
  MAUSOLEUM_TORCHES,
  MausoleumCellDef,
  MausoleumPrisonerState,
  isPlayerOnMausoleumStairs,
} from './castleMausoleumData';
import { drawRoyalChampionGuard } from './courtyardSprites';
import { PlazaRenderParams } from './plazaRenderer';
import { DungeonCaptainCutsceneState } from './types';

const S = CASTLE_MAUSOLEUM_ART_SCALE;
const sc = (v: number): number => v * S;

let mausoleumBgImage: HTMLImageElement | null = null;
let mausoleumBgLoaded = false;

function getMausoleumBgImage(): HTMLImageElement | null {
  if (!mausoleumBgImage && typeof window !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      mausoleumBgLoaded = true;
    };
    img.src = '/assets/aistudio/image_bdd55c90.png';
    mausoleumBgImage = img;
  }
  return mausoleumBgLoaded ? mausoleumBgImage : null;
}

export function preloadCastleMausoleumAssets(): void {
  getMausoleumBgImage();
}

/** Traces the exact rounded-arch inner doorway silhouette of a dungeon cell */
function traceCellArchPath(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cell: MausoleumCellDef
): void {
  const left = ox + cell.leftX;
  const right = ox + cell.rightX;
  const bottom = oy + cell.bottomY;
  const shoulder = oy + cell.shoulderY;
  const top = oy + cell.archTopY;
  const cx = (left + right) / 2;
  const rx = (right - left) / 2;
  const ry = shoulder - top;

  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, shoulder);
  ctx.ellipse(cx, shoulder, rx, ry, 0, Math.PI, 0, false);
  ctx.lineTo(right, bottom);
  ctx.closePath();
}

function drawDarkCellBackdrop(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cell: MausoleumCellDef,
  isOpenCell: boolean,
  openAmount: number,
  time: number
): void {
  const left = ox + cell.leftX;
  const right = ox + cell.rightX;
  const w = right - left;
  const top = oy + cell.archTopY;
  const bottom = oy + cell.bottomY;

  ctx.save();
  traceCellArchPath(ctx, ox, oy, cell);
  ctx.clip();

  // Deep recessed dungeon stone back wall
  const wallGrad = ctx.createLinearGradient(left, top, left, bottom);
  if (isOpenCell) {
    wallGrad.addColorStop(0, '#090910');
    wallGrad.addColorStop(0.55, '#13121c');
    wallGrad.addColorStop(0.75, '#1a1824');
    wallGrad.addColorStop(1, '#201b24');
  } else {
    wallGrad.addColorStop(0, '#050509');
    wallGrad.addColorStop(0.62, '#0c0b13');
    wallGrad.addColorStop(1, '#12101a');
  }
  ctx.fillStyle = wallGrad;
  ctx.fillRect(left - 2, top - 2, w + 4, bottom - top + 4);

  // Recessed stone brick courses on the cell back wall
  const backFloorY = oy + sc(334);
  ctx.fillStyle = isOpenCell ? 'rgba(42, 38, 56, 0.45)' : 'rgba(28, 25, 38, 0.32)';
  const rowStep = sc(13);
  const brickW = sc(19);
  const brickH = sc(10);
  const brickStep = sc(22);
  for (let row = 0; row < 7; row++) {
    const by = oy + sc(244) + row * rowStep;
    if (by >= backFloorY) break;
    const offset = (row % 2) * sc(11);
    for (let bx = left + sc(4) - offset; bx < right - sc(4); bx += brickStep) {
      ctx.fillRect(Math.round(bx), Math.round(by), Math.ceil(brickW), Math.ceil(brickH));
    }
  }

  // Dark recessed perspective side reveals
  const revealW = sc(16);
  const leftReveal = ctx.createLinearGradient(left, 0, left + revealW, 0);
  leftReveal.addColorStop(0, 'rgba(3, 3, 7, 0.88)');
  leftReveal.addColorStop(1, 'rgba(3, 3, 7, 0)');
  ctx.fillStyle = leftReveal;
  ctx.fillRect(left, top, revealW, bottom - top);

  const rightReveal = ctx.createLinearGradient(right - revealW, 0, right, 0);
  rightReveal.addColorStop(0, 'rgba(3, 3, 7, 0)');
  rightReveal.addColorStop(1, 'rgba(3, 3, 7, 0.88)');
  ctx.fillStyle = rightReveal;
  ctx.fillRect(right - revealW, top, revealW, bottom - top);

  // Recessed stone floor slabs inside the cell
  ctx.fillStyle = isOpenCell ? '#1d1924' : '#110f18';
  ctx.fillRect(left, backFloorY, w, bottom - backFloorY + 2);

  // Back wall base shadow line
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fillRect(left, backFloorY - 1, w, 3);

  // Subtle floor slab seams inside cell
  ctx.strokeStyle = isOpenCell ? 'rgba(9, 8, 14, 0.78)' : 'rgba(6, 5, 10, 0.65)';
  ctx.lineWidth = 0.8;
  for (let fy = backFloorY + sc(11); fy < bottom; fy += sc(12)) {
    ctx.beginPath();
    ctx.moveTo(left, fy);
    ctx.lineTo(right, fy);
    ctx.stroke();
  }
  for (let fx = left + sc(18); fx < right; fx += sc(22)) {
    ctx.beginPath();
    ctx.moveTo(fx, backFloorY);
    ctx.lineTo(fx, bottom);
    ctx.stroke();
  }

  // Environmental details inside the protagonist's open cell
  if (isOpenCell) {
    const chainX = left + sc(26);
    const chainY = oy + sc(286);
    ctx.fillStyle = '#2d2834';
    ctx.fillRect(chainX - 2, chainY - 2, 4, 4);
    ctx.strokeStyle = '#524b5c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(chainX, chainY + 1.5, 2.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#433d4b';
    for (let link = 0; link < 4; link++) {
      ctx.fillRect(chainX - 0.6, chainY + 4 + link * 2.5, 1.4, 2);
    }

    // Damp straw bundle in the back-right corner
    const strawX = right - sc(26);
    const strawY = backFloorY + sc(5);
    ctx.fillStyle = '#473a22';
    ctx.fillRect(strawX - 6, strawY + 1, 12, 4);
    ctx.fillStyle = '#63512e';
    ctx.fillRect(strawX - 5, strawY, 10, 2.5);
    ctx.fillStyle = '#7d683b';
    ctx.fillRect(strawX - 3, strawY - 0.8, 6, 1.4);

    // Warm corridor torchlight spilling gently into the open cell floor
    if (openAmount > 0.05) {
      const flicker = 0.88 + Math.sin(time * 7.2 + 1.5) * 0.12;
      const spillGrad = ctx.createRadialGradient(
        (left + right) / 2,
        bottom + 2,
        2,
        (left + right) / 2,
        bottom - 6,
        sc(52)
      );
      spillGrad.addColorStop(0, `rgba(255, 162, 64, ${0.22 * openAmount * flicker})`);
      spillGrad.addColorStop(0.6, `rgba(235, 118, 38, ${0.1 * openAmount * flicker})`);
      spillGrad.addColorStop(1, 'rgba(235, 118, 38, 0)');
      ctx.fillStyle = spillGrad;
      ctx.fillRect(left, backFloorY - 10, w, bottom - backFloorY + 12);
    }
  }

  // Soft interior arch-top shadow
  const topShadowH = sc(34);
  const topShadow = ctx.createLinearGradient(0, top, 0, top + topShadowH);
  topShadow.addColorStop(0, 'rgba(2, 2, 6, 0.92)');
  topShadow.addColorStop(1, 'rgba(2, 2, 6, 0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(left, top, w, topShadowH);

  ctx.restore();
}

/**
 * Draws a crisp medieval pixel-art prisoner scaled to match the protagonist's
 * ~44px human height cleanly behind their cell's iron bars.
 */
function drawPrisonerBody(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cell: MausoleumCellDef,
  prisoner: MausoleumPrisonerState,
  time: number
): { handY: number; shoulderCenterX: number } {
  const depth = prisoner.depth;
  const rattle =
    prisoner.rattleTimer > 0 ? Math.sin(time * 44 + prisoner.cellIndex * 2) * 0.85 : 0;
  const isWalking =
    prisoner.phase === 'walking_to_bars' ||
    prisoner.phase === 'walking_back' ||
    (prisoner.phase === 'deep_inside' && Math.abs(prisoner.targetOffsetX - prisoner.offsetX) > 1.0);

  const scale = 1 - depth * 0.1;
  const cx = Math.round(ox + cell.centerX + prisoner.offsetX + rattle);
  const footY = Math.round(oy + sc(368) - depth * sc(18));
  const bob = isWalking
    ? Math.abs(Math.sin(prisoner.walkCycle)) * 1.2
    : Math.sin(time * 2.1 + prisoner.cellIndex * 1.7) * 0.45;
  const stride = isWalking ? Math.sin(prisoner.walkCycle) * 1.8 : 0;

  const a = prisoner.appearance;
  // 32 units * 1.34 ≈ 43px tall — exact human proportion matching the 44px protagonist!
  const p = 1.34 * scale;

  ctx.save();
  ctx.translate(cx, footY - bob);

  // Ground contact shadow inside cell
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 0.8, 6.5 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const px = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(gx * p), Math.round(gy * p), Math.ceil(gw * p), Math.ceil(gh * p));
  };

  // Legs & worn boots
  px(-4, -8 + stride * 0.35, 3, 7, a.pants);
  px(1, -8 - stride * 0.35, 3, 7, a.pants);
  px(-4.5, -2 + stride * 0.35, 3.5, 2, '#171413');
  px(1, -2 - stride * 0.35, 3.5, 2, '#171413');

  // Tattered prisoner tunic torso + dark outline
  px(-6, -20, 12, 13, '#100e12');
  px(-5, -19, 10, 11, a.tunic);
  px(-5, -19, 3, 11, a.tunicShade);
  px(2, -19, 3, 11, a.tunicShade);
  px(-5, -11, 10, 1.5, '#6a563c');
  px(1, -16, 3, 3, a.raggedPatch);

  // Arms
  if (prisoner.grippingBars) {
    px(-7, -18, 2.5, 7, a.tunicShade);
    px(4.5, -18, 2.5, 7, a.tunicShade);
  } else {
    px(-7, -18 - stride * 0.2, 2, 8, a.tunicShade);
    px(5, -18 + stride * 0.2, 2, 8, a.tunicShade);
    px(-7, -11 - stride * 0.2, 2, 2, a.skinShade);
    px(5, -11 + stride * 0.2, 2, 2, a.skinShade);
  }

  // Head & neck
  px(-2, -21, 4, 2, a.skinShade);
  px(-5, -31, 10, 11, '#100e12');
  px(-4, -30, 8, 9, a.skin);
  px(-4, -24, 8, 3, a.skinShade);

  // Hair style variation
  if (a.hairStyle === 'messy') {
    px(-5, -32, 10, 3.5, a.hair);
    px(-5, -29, 2, 4, a.hair);
    px(3, -29, 2, 3, a.hair);
    px(-2, -33, 3, 1.5, a.hair);
  } else if (a.hairStyle === 'receding') {
    px(-4.5, -31.5, 9, 2.5, a.hair);
    px(-5, -29.5, 1.8, 3.5, a.hair);
    px(3.2, -29.5, 1.8, 3.5, a.hair);
  } else {
    px(-5.5, -32, 11, 3.5, a.hair);
    px(-5.5, -29, 2, 7, a.hair);
    px(3.5, -29, 2, 7, a.hair);
  }

  // Beard / stubble
  if (a.beard) {
    px(-4, -24, 8, 3.5, a.beard);
    px(-2.5, -21, 5, 1.5, a.beard);
  }

  // Eyes (glancing slightly toward protagonist)
  const lookShift = prisoner.facingX > 0 ? 0.55 : -0.55;
  px(-2.6 + lookShift, -27.2, 1.5, 1.5, '#131015');
  px(1.2 + lookShift, -27.2, 1.5, 1.5, '#131015');
  if (prisoner.speechTimer > 0 && Math.sin(time * 16 + prisoner.cellIndex) > -0.1) {
    px(-1, -23.4, 2, 1.4, '#241313');
  }

  // Deep cell shadow dimming when retreated inside the dark cell
  if (depth > 0.04) {
    ctx.fillStyle = `rgba(6, 5, 12, ${Math.min(0.62, depth * 0.62)})`;
    ctx.fillRect(-12, -48, 24, 52);
  }

  ctx.restore();

  return {
    handY: Math.round(footY - bob - 14.5 * p),
    shoulderCenterX: cx,
  };
}

/** Draws the crisp scaled iron bars & lock plate OVER the prisoner inside an occupied cell */
function drawClosedCellIronBars(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cell: MausoleumCellDef,
  rattleOffset = 0
): void {
  const left = ox + cell.leftX;
  const right = ox + cell.rightX;
  const top = oy + cell.archTopY;
  const bottom = oy + cell.bottomY;

  ctx.save();
  traceCellArchPath(ctx, ox, oy, cell);
  ctx.clip();

  // Horizontal crossbars
  for (const hy of cell.hBars) {
    const y = Math.round(oy + hy);
    ctx.fillStyle = '#15141c';
    ctx.fillRect(left, y - 1.5, right - left, 3.2);
    ctx.fillStyle = '#3b3948';
    ctx.fillRect(left, y - 0.8, right - left, 1.5);
    ctx.fillStyle = 'rgba(210, 155, 110, 0.22)';
    ctx.fillRect(left, y - 0.8, right - left, 0.7);
  }

  // Bottom iron sill rail
  ctx.fillStyle = '#14131a';
  ctx.fillRect(left, bottom - 2.6, right - left, 3.2);
  ctx.fillStyle = '#3d3948';
  ctx.fillRect(left, bottom - 2, right - left, 1.4);

  // Vertical iron bars
  for (const bx of cell.vBars) {
    const x = Math.round(ox + bx + rattleOffset);
    ctx.fillStyle = '#0e0d14';
    ctx.fillRect(x - 1.4, top, 3.2, bottom - top);
    ctx.fillStyle = '#363444';
    ctx.fillRect(x - 0.7, top, 1.8, bottom - top);
    ctx.fillStyle = 'rgba(220, 158, 98, 0.26)';
    ctx.fillRect(x, top, 0.7, bottom - top);
  }

  // Right-side iron lock plate & keyhole matching base art
  const lockX = Math.round(right - sc(19) + rattleOffset * 0.5);
  const lockY = Math.round(oy + sc(294));
  const lockW = Math.round(sc(14));
  const lockH = Math.round(sc(19));
  ctx.fillStyle = '#121018';
  ctx.fillRect(lockX - 1, lockY - 1, lockW + 2, lockH + 2);
  ctx.fillStyle = '#474252';
  ctx.fillRect(lockX, lockY, lockW, lockH);
  ctx.fillStyle = '#625a6c';
  ctx.fillRect(lockX + 1, lockY + 1, lockW - 2, 1.5);
  // Keyhole slot
  ctx.fillStyle = '#141016';
  ctx.fillRect(lockX + Math.round(lockW * 0.36), lockY + Math.round(lockH * 0.32), 2.5, 2.5);
  ctx.fillRect(lockX + Math.round(lockW * 0.42), lockY + Math.round(lockH * 0.48), 1.4, 3);

  ctx.restore();
}

/** Draws the prisoner's two pixel-art hands gripping AROUND the front of two iron bars */
function drawPrisonerGrippingHands(
  ctx: CanvasRenderingContext2D,
  ox: number,
  cell: MausoleumCellDef,
  prisoner: MausoleumPrisonerState,
  shoulderCenterX: number,
  handY: number,
  rattleOffset: number
): void {
  if (!prisoner.grippingBars) return;

  const targetLeft = shoulderCenterX - 6;
  const targetRight = shoulderCenterX + 6;
  let leftBarX = ox + cell.vBars[2];
  let rightBarX = ox + cell.vBars[4];
  let bestL = Infinity;
  let bestR = Infinity;

  for (const bx of cell.vBars) {
    const wx = ox + bx;
    const dl = Math.abs(wx - targetLeft);
    if (dl < bestL) {
      bestL = dl;
      leftBarX = wx;
    }
    const dr = Math.abs(wx - targetRight);
    if (dr < bestR) {
      bestR = dr;
      rightBarX = wx;
    }
  }
  if (Math.abs(leftBarX - rightBarX) < 4) {
    const idx = cell.vBars.findIndex((b) => Math.abs(ox + b - leftBarX) < 1.5);
    if (idx > 0 && idx < cell.vBars.length - 1) {
      leftBarX = ox + cell.vBars[idx - 1];
      rightBarX = ox + cell.vBars[idx + 1];
    }
  }

  const drawHandOnBar = (barX: number, y: number, side: -1 | 1) => {
    const x = Math.round(barX + rattleOffset);
    const hy = Math.round(y);
    ctx.fillStyle = '#120e12';
    ctx.fillRect(x - 2.2, hy - 2.2, 5, 5);
    ctx.fillStyle = prisoner.appearance.skin;
    ctx.fillRect(x - 1.5, hy - 1.5, 3.6, 3.6);
    ctx.fillStyle = prisoner.appearance.skinShade;
    ctx.fillRect(x - 1.5, hy + 0.6, 3.6, 1.5);
    ctx.fillRect(x + (side < 0 ? 0.8 : -1.5), hy - 1.5, 1.4, 3.6);
    ctx.fillStyle = 'rgba(255, 210, 155, 0.35)';
    ctx.fillRect(x - 1, hy - 1.5, 2.2, 0.8);
  };

  drawHandOnBar(leftBarX, handY, -1);
  drawHandOnBar(rightBarX, handY + 0.8, 1);
}

/**
 * Renders the protagonist's animated iron cell gate (Cell #3).
 * Smoothly swings on its left hinges between closed (0) and wide open (1),
 * ready for the upcoming imprisonment cutscene.
 */
function drawAnimatedPlayerCellGate(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  cell: MausoleumCellDef,
  openAmount: number
): void {
  const fullW = cell.rightX - cell.leftX;
  const topY = oy + cell.archTopY;
  const shoulderY = oy + cell.shoulderY;
  const bottomY = oy + cell.bottomY;
  const hingeX = ox + cell.leftX;

  if (openAmount <= 0.02) {
    drawClosedCellIronBars(ctx, ox, oy, cell, 0);
    return;
  }

  const swingAngle = openAmount * (Math.PI * 0.6); // 108 degrees outward-left
  const cosA = Math.cos(swingAngle);
  const sinA = Math.sin(swingAngle);
  const freeEdgeX = hingeX + fullW * cosA;
  const perspDrop = sinA * sc(14);

  ctx.save();
  // Cast floor shadow under swung-out gate
  ctx.fillStyle = `rgba(4, 3, 8, ${0.34 * Math.min(1, sinA * 1.15)})`;
  ctx.beginPath();
  ctx.moveTo(hingeX, bottomY + 1);
  ctx.lineTo(freeEdgeX, bottomY + perspDrop + 3);
  ctx.lineTo(freeEdgeX - 5, bottomY + perspDrop + 8);
  ctx.lineTo(hingeX - 3, bottomY + 4);
  ctx.closePath();
  ctx.fill();

  const archTopAt = (u: number): number => {
    const dx = (u - 0.5) * 2;
    const sq = Math.max(0, 1 - dx * dx);
    return shoulderY - Math.sqrt(sq) * (shoulderY - topY);
  };

  const edgeThickness = Math.max(2, Math.round(sinA * 3));

  // Horizontal iron rails
  for (const hy of cell.hBars) {
    const y0 = oy + hy;
    const y1 = oy + hy + perspDrop;
    ctx.strokeStyle = '#111018';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hingeX, y0);
    ctx.lineTo(freeEdgeX, y1);
    ctx.stroke();

    ctx.strokeStyle = '#403c4e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hingeX, y0);
    ctx.lineTo(freeEdgeX, y1);
    ctx.stroke();
  }

  // Bottom gate rail
  ctx.strokeStyle = '#111018';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(hingeX, bottomY - 1.2);
  ctx.lineTo(freeEdgeX, bottomY - 1.2 + perspDrop);
  ctx.stroke();
  ctx.strokeStyle = '#433f52';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(hingeX, bottomY - 1.2);
  ctx.lineTo(freeEdgeX, bottomY - 1.2 + perspDrop);
  ctx.stroke();

  // Top arched iron rim
  ctx.strokeStyle = '#111018';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let s = 0; s <= 12; s++) {
    const u = s / 12;
    const gx = hingeX + (freeEdgeX - hingeX) * u;
    const gy = archTopAt(u) + perspDrop * u;
    if (s === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  }
  ctx.stroke();
  ctx.strokeStyle = '#464154';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 7 vertical iron bars foreshortened along the gate leaf
  for (let i = 0; i < cell.vBars.length; i++) {
    const u = (cell.vBars[i] - cell.leftX) / fullW;
    const bx = hingeX + (freeEdgeX - hingeX) * u;
    const barTop = archTopAt(u) + perspDrop * u;
    const barBot = bottomY + perspDrop * u;

    ctx.fillStyle = '#0f0e15';
    ctx.fillRect(Math.round(bx - 1.2), Math.round(barTop), 2.6, Math.ceil(barBot - barTop));
    ctx.fillStyle = '#3d394a';
    ctx.fillRect(Math.round(bx - 0.5), Math.round(barTop), 1.3, Math.ceil(barBot - barTop));
    ctx.fillStyle = 'rgba(232, 165, 96, 0.28)';
    ctx.fillRect(Math.round(bx), Math.round(barTop), 0.7, Math.ceil(barBot - barTop));
  }

  // Outer free-edge vertical iron frame post
  const freeTop = archTopAt(1) + perspDrop;
  const freeBot = bottomY + perspDrop;
  ctx.fillStyle = '#121018';
  ctx.fillRect(
    Math.round(freeEdgeX - edgeThickness * 0.5 - 0.8),
    Math.round(freeTop),
    edgeThickness + 1.6,
    Math.ceil(freeBot - freeTop)
  );
  ctx.fillStyle = '#4e485c';
  ctx.fillRect(
    Math.round(freeEdgeX - edgeThickness * 0.5),
    Math.round(freeTop),
    edgeThickness,
    Math.ceil(freeBot - freeTop)
  );

  // Lock plate on the swinging gate
  const lockU = 0.84;
  const lockX = hingeX + (freeEdgeX - hingeX) * lockU;
  const lockW = Math.max(2.5, Math.round(sc(13) * Math.abs(cosA) + 2));
  const lockY = oy + sc(294) + perspDrop * lockU;
  const lockH = Math.round(sc(19));
  ctx.fillStyle = '#121018';
  ctx.fillRect(Math.round(lockX - lockW / 2 - 0.8), Math.round(lockY - 0.8), lockW + 1.6, lockH + 1.6);
  ctx.fillStyle = '#4b4557';
  ctx.fillRect(Math.round(lockX - lockW / 2), Math.round(lockY), lockW, lockH);
  ctx.fillStyle = '#17131c';
  ctx.fillRect(Math.round(lockX - 0.6), Math.round(lockY + lockH * 0.32), 1.4, 4);

  // Left-jamb hinges
  for (const hy of [282, 344]) {
    ctx.fillStyle = '#121018';
    ctx.fillRect(hingeX - 2, oy + sc(hy) - 2, 4, 5);
    ctx.fillStyle = '#5a5368';
    ctx.fillRect(hingeX - 1.2, oy + sc(hy) - 1.2, 2.5, 3.6);
  }

  ctx.restore();
}

/**
 * Draws Lucas seated/slumped exhausted on the cold stone floor inside Cell #3
 * during the dungeon timelapse while waiting for the Royal Commander to return.
 */
function drawTiredSittingPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pose: 'slumping' | 'sitting',
  poseTimer: number,
  time: number
): void {
  const slumpProgress = pose === 'sitting' ? 1 : Math.min(1, poseTimer / 0.75);
  const breath = Math.sin(time * 1.45) * 0.45;
  const headDroop = pose === 'sitting' ? 0.6 + Math.max(0, Math.sin(time * 0.7)) * 1.1 : 0;
  const cx = Math.round(x);
  const floorY = Math.round(y + 10);

  ctx.save();
  // Ground shadow under seated body
  ctx.fillStyle = 'rgba(8, 6, 12, 0.56)';
  ctx.beginPath();
  ctx.ellipse(cx, floorY, 10.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const p = 1.28;
  const px = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(cx + gx * p),
      Math.round(floorY + gy * p),
      Math.ceil(gw * p),
      Math.ceil(gh * p)
    );
  };

  // Smooth drop height while slumping down onto the floor
  const dropOffset = (1 - slumpProgress) * -6;

  // Seated bent legs & worn boots drawn up on the cold stone floor
  px(-6.5, -5.5 + dropOffset * 0.3, 13, 5.5, '#121015');
  px(-5.5, -4.5 + dropOffset * 0.3, 4.5, 3.8, '#232631'); // Left bent knee
  px(1.2, -4.5 + dropOffset * 0.3, 4.5, 3.8, '#2b2f3d'); // Right bent knee
  px(-6.2, -1.8 + dropOffset * 0.2, 4.2, 2.2, '#171314'); // Left boot
  px(2.4, -1.8 + dropOffset * 0.2, 4.2, 2.2, '#171314'); // Right boot

  // Slouched charcoal investigator coat + slate lapels + beige shirt
  const torsoY = -14.5 + dropOffset + breath * 0.6;
  px(-6.2, torsoY, 12.4, 10.2, '#100d12');
  px(-5.2, torsoY + 1, 10.4, 8.4, '#2d272c');
  px(-2.4, torsoY + 1, 4.8, 7.8, '#4c5667'); // Slate lapels
  px(-1.2, torsoY + 1.2, 2.4, 7.2, '#cbbba0'); // Shirt center

  // Arms draped wearily over raised knees
  px(-6.4, torsoY + 3.2, 2.8, 5.4, '#252025');
  px(3.6, torsoY + 3.2, 2.8, 5.4, '#252025');
  px(-5.2, torsoY + 7.2, 2.6, 2.0, '#c89774'); // Tired resting hands
  px(2.6, torsoY + 7.2, 2.6, 2.0, '#c89774');

  // Bowed head with messy dark hair & weary downcast expression
  const headY = torsoY - 8.6 + headDroop;
  px(-4.8, headY, 9.6, 9.2, '#100d12');
  px(-3.8, headY + 1.2, 7.6, 7.2, '#d5a480');
  px(-3.8, headY + 5.6, 7.6, 2.8, '#b58462');
  // Tousled dark hair crown
  px(-5.2, headY - 1.2, 10.4, 4.2, '#1f1a1d');
  px(-4.2, headY - 1.8, 8.2, 2.2, '#2d262b');
  px(-5.0, headY + 1.6, 1.8, 3.8, '#1f1a1d');
  px(3.2, headY + 1.6, 1.8, 3.8, '#1f1a1d');
  // Tired half-closed eyes looking down at the stone floor
  px(-2.4, headY + 4.4, 1.7, 1.0, '#191316');
  px(0.9, headY + 4.4, 1.7, 1.0, '#191316');

  ctx.restore();
}

function drawMausoleumPlayerWithShadow(params: PlazaRenderParams): void {
  const { ctx, player, progress, time, deps, dungeonCaptain } = params;
  if (
    dungeonCaptain?.active &&
    (dungeonCaptain.playerCellPose === 'slumping' || dungeonCaptain.playerCellPose === 'sitting')
  ) {
    drawTiredSittingPlayer(
      ctx,
      player.x,
      player.y,
      dungeonCaptain.playerCellPose,
      dungeonCaptain.playerPoseTimer,
      time
    );
    return;
  }

  const lx = player.x - CASTLE_MAUSOLEUM_MAP_X;
  const ly = player.y - CASTLE_MAUSOLEUM_MAP_Y;
  const onStairs = isPlayerOnMausoleumStairs(lx, ly);
  const onSlope = onStairs && lx > MAUSOLEUM_STAIR_TOP_X - 3;

  // Compact tread-hugging shadow when on stone steps vs normal corridor shadow
  ctx.save();
  if (onStairs) {
    ctx.fillStyle = 'rgba(10, 7, 12, 0.56)';
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 10.2, onSlope ? 6.8 : 8.5, onSlope ? 2.2 : 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(12, 8, 10, 0.48)';
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 10, 10.5, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Natural stair-climbing / descending motion: rhythmic step-lift bounce + subtle body lean around boots
  if (onSlope && player.isMoving) {
    const climbing = player.facingX < 0;
    const stepWave = Math.abs(Math.sin(player.walkCycle * Math.PI * 1.45));
    const liftY = climbing ? -stepWave * 2.5 : -stepWave * 1.45;
    const leanRad = climbing ? -0.068 : 0.036;
    const pivotX = player.x;
    const pivotY = player.y + 10;

    ctx.save();
    ctx.translate(pivotX, pivotY + liftY);
    ctx.rotate(leanRad);
    ctx.translate(-pivotX, -pivotY);
    deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
    ctx.restore();
  } else {
    // Subtle dark-archway emergence veil when stepping out of / into the shadowed top doorway
    if (onStairs && lx < 27) {
      const dimAlpha = Math.max(0, Math.min(0.62, (27 - lx) / 18));
      ctx.save();
      ctx.globalAlpha = 1 - dimAlpha * 0.55;
      deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
      ctx.restore();
    } else {
      deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
    }
  }
}

function drawMausoleumCaptain(
  ctx: CanvasRenderingContext2D,
  captain: DungeonCaptainCutsceneState,
  time: number
): void {
  const cx = captain.captainX;
  const cy = captain.captainY;
  const lx = cx - CASTLE_MAUSOLEUM_MAP_X;
  const ly = cy - CASTLE_MAUSOLEUM_MAP_Y;
  const onStairs = isPlayerOnMausoleumStairs(lx, ly);
  const onSlope = onStairs && lx > MAUSOLEUM_STAIR_TOP_X - 3;

  ctx.save();
  // Smooth shadowed emergence from the top staircase archway
  if (onStairs && lx < 30) {
    const dimAlpha = Math.max(0, Math.min(0.85, (30 - lx) / 20));
    ctx.globalAlpha = Math.max(0.08, 1 - dimAlpha * 0.85);
  }
  if (onSlope && captain.captainIsMoving) {
    const climbing = captain.captainFacing === 'left';
    const stepWave = Math.abs(Math.sin(captain.captainWalkCycle * 0.85));
    const liftY = climbing ? -stepWave * 2.2 : -stepWave * 1.4;
    const leanRad = climbing ? -0.055 : 0.032;
    ctx.translate(cx, cy + liftY);
    ctx.rotate(leanRad);
    ctx.translate(-cx, -cy);
  }
  drawRoyalChampionGuard(
    ctx,
    cx,
    cy,
    captain.captainFacing,
    captain.captainIsSpeaking,
    time,
    {
      walkCycle: captain.captainWalkCycle,
      isMoving: captain.captainIsMoving,
      hideSpear: captain.captainHideSpear,
      scale: 0.96,
    }
  );
  ctx.restore();
}

function drawTorchAtmosphere(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const torch of MAUSOLEUM_TORCHES) {
    const tx = ox + torch.lx;
    const ty = oy + torch.ly;
    const flicker =
      0.86 +
      Math.sin(time * 8.4 + torch.phase) * 0.08 +
      Math.sin(time * 15.1 + torch.phase * 1.9) * 0.06;

    const r = sc(68) * flicker;
    const grad = ctx.createRadialGradient(tx, ty, 2, tx, ty, r);
    grad.addColorStop(0, `rgba(255, 200, 105, ${0.26 * flicker})`);
    grad.addColorStop(0.35, `rgba(255, 130, 42, ${0.15 * flicker})`);
    grad.addColorStop(1, 'rgba(210, 80, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rising embers
    for (let e = 0; e < 2; e++) {
      const cycle = (time * 0.68 + torch.phase * 0.4 + e * 0.52) % 1;
      const ex = tx + Math.sin(cycle * Math.PI * 3 + e * 2.1 + torch.phase) * 2.8;
      const ey = ty - 3.5 - cycle * 15;
      const alpha = Math.sin(cycle * Math.PI) * 0.65;
      ctx.fillStyle = `rgba(255, 195, 90, ${alpha})`;
      ctx.fillRect(Math.round(ex), Math.round(ey), 1.4, 1.4);
    }
  }

  // Subtle wet puddle shimmer
  for (let i = 0; i < MAUSOLEUM_PUDDLES.length; i++) {
    const p = MAUSOLEUM_PUDDLES[i];
    const pulse = 0.08 + Math.sin(time * 2.4 + i * 2.1) * 0.04;
    ctx.fillStyle = `rgba(145, 185, 240, ${pulse})`;
    ctx.beginPath();
    ctx.ellipse(ox + p.lx, oy + p.ly, p.rx * 0.65, p.ry * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawStaircaseExitChevron(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number,
  hidden: boolean
): void {
  if (hidden) return;
  const cx = ox + sc(35);
  const cy = oy + sc(194);
  const pulse = 0.55 + Math.sin(time * 3.8) * 0.25;
  const shift = Math.sin(time * 3.8) * 2;

  ctx.save();
  ctx.translate(cx - shift, cy);
  ctx.strokeStyle = `rgba(255, 224, 152, ${pulse})`;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(3, -3.5);
  ctx.lineTo(-2, 0);
  ctx.lineTo(3, 3.5);
  ctx.stroke();
  ctx.restore();
}

function drawPrisonerSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  speakerName: string,
  text: string,
  timer: number,
  viewMinX: number,
  viewMaxX: number
): void {
  const alpha = Math.min(1, timer / 0.45);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '500 6.8px "Inter", system-ui, sans-serif';

  const maxWidth = 112;
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  ctx.font = '700 5.6px "Inter", system-ui, sans-serif';
  let textW = ctx.measureText(speakerName.toUpperCase()).width;
  ctx.font = '500 6.8px "Inter", system-ui, sans-serif';
  for (const line of lines) {
    textW = Math.max(textW, ctx.measureText(line).width);
  }

  const lineH = 8.4;
  const padX = 6.5;
  const boxW = Math.ceil(textW) + padX * 2;
  const boxH = 10 + lines.length * lineH + 4.5;

  // Clamp strictly inside BOTH map bounds and visible camera viewport so text is never clipped!
  const minCenterX = Math.max(CASTLE_MAUSOLEUM_MAP_X + boxW / 2 + 5, viewMinX + boxW / 2 + 6);
  const maxCenterX = Math.min(
    CASTLE_MAUSOLEUM_MAP_X + CASTLE_MAUSOLEUM_MAP_W - boxW / 2 - 5,
    viewMaxX - boxW / 2 - 6
  );
  const clampedX = Math.max(minCenterX, Math.min(maxCenterX, x));
  const bx = Math.round(clampedX - boxW / 2);
  const by = Math.round(y - boxH);

  ctx.fillStyle = 'rgba(13, 12, 20, 0.94)';
  ctx.strokeStyle = 'rgba(218, 174, 98, 0.85)';
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 3.5);
  ctx.fill();
  ctx.stroke();

  // Pointer tail aimed at the speaking cell
  const tailX = Math.max(bx + 8, Math.min(bx + boxW - 8, x));
  ctx.fillStyle = 'rgba(13, 12, 20, 0.94)';
  ctx.beginPath();
  ctx.moveTo(tailX - 3.5, by + boxH - 0.4);
  ctx.lineTo(tailX + 3.5, by + boxH - 0.4);
  ctx.lineTo(tailX, by + boxH + 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 174, 98, 0.85)';
  ctx.beginPath();
  ctx.moveTo(tailX - 3.5, by + boxH);
  ctx.lineTo(tailX, by + boxH + 4.2);
  ctx.lineTo(tailX + 3.5, by + boxH);
  ctx.stroke();

  // Speaker header
  ctx.font = '700 5.6px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#e4b96a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(speakerName.toUpperCase(), bx + boxW / 2, by + 2.8);

  // Speech body
  ctx.font = '500 6.8px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#f4efe6';
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], bx + boxW / 2, by + 10.4 + i * lineH);
  }

  ctx.restore();
}

export function renderCastleMausoleumScene(
  params: PlazaRenderParams,
  mausoleumState?: CastleMausoleumRuntimeState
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
    nearestInteractable,
    plazaExit,
    keyBindings,
    deps,
  } = params;

  ctx.fillStyle = '#08070d';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  const ox = CASTLE_MAUSOLEUM_MAP_X;
  const oy = CASTLE_MAUSOLEUM_MAP_Y;
  const halfViewW = width / (2 * Math.max(0.5, zoom));
  const viewMinX = cameraX - halfViewW;
  const viewMaxX = cameraX + halfViewW;

  // 1. Base pixel-art dungeon map scaled to human-proportioned 576x324 world space
  const bgImg = getMausoleumBgImage();
  if (bgImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, ox, oy, CASTLE_MAUSOLEUM_MAP_W, CASTLE_MAUSOLEUM_MAP_H);
  } else {
    ctx.fillStyle = '#1b1824';
    ctx.fillRect(ox, oy, CASTLE_MAUSOLEUM_MAP_W, CASTLE_MAUSOLEUM_MAP_H);
  }

  // 2. Occupied prisoner cells: dark interior -> human-scale prisoner -> iron bars -> gripping hands
  if (mausoleumState) {
    for (const prisoner of mausoleumState.prisoners) {
      const cell = MAUSOLEUM_CELLS[prisoner.cellIndex];
      const rattleOffset =
        prisoner.rattleTimer > 0 ? Math.sin(time * 48 + prisoner.cellIndex) * 0.45 : 0;

      drawDarkCellBackdrop(ctx, ox, oy, cell, false, 0, time);
      const { handY, shoulderCenterX } = drawPrisonerBody(ctx, ox, oy, cell, prisoner, time);
      drawClosedCellIronBars(ctx, ox, oy, cell, rattleOffset);
      drawPrisonerGrippingHands(
        ctx,
        ox,
        cell,
        prisoner,
        shoulderCenterX,
        handY,
        rattleOffset
      );
    }
  }

  // 3. Protagonist cell (Cell #3): openable/closable iron gate with recessed interior
  const doorOpenAmount = mausoleumState?.playerCellDoorOpenAmount ?? 1;
  const playerImprisoned = mausoleumState?.playerImprisoned ?? false;
  const playerLx = player.x - ox;
  const playerLy = player.y - oy;
  const playerInsideCell =
    playerLx >= MAUSOLEUM_PLAYER_CELL.leftX - 3 &&
    playerLx <= MAUSOLEUM_PLAYER_CELL.rightX + 3 &&
    playerLy < sc(375);

  if (doorOpenAmount > 0.01 || playerInsideCell) {
    drawDarkCellBackdrop(
      ctx,
      ox,
      oy,
      MAUSOLEUM_PLAYER_CELL,
      true,
      doorOpenAmount,
      time
    );
  }

  // 4. Y-sorted protagonist, swinging protagonist cell gate, and Royal Commander (during dungeon cutscene)
  const captainInMausoleum = Boolean(
    params.dungeonCaptain?.active &&
      params.dungeonCaptain.captainVisible &&
      params.dungeonCaptain.captainZone === 'castle_mausoleum'
  );

  if (playerInsideCell) {
    drawMausoleumPlayerWithShadow(params);
    drawAnimatedPlayerCellGate(ctx, ox, oy, MAUSOLEUM_PLAYER_CELL, doorOpenAmount);
    if (captainInMausoleum && params.dungeonCaptain) {
      drawMausoleumCaptain(ctx, params.dungeonCaptain, time);
    }
  } else {
    if (doorOpenAmount > 0.01) {
      drawAnimatedPlayerCellGate(ctx, ox, oy, MAUSOLEUM_PLAYER_CELL, doorOpenAmount);
    }
    if (captainInMausoleum && params.dungeonCaptain) {
      if (params.dungeonCaptain.captainY < player.y + 10) {
        drawMausoleumCaptain(ctx, params.dungeonCaptain, time);
        drawMausoleumPlayerWithShadow(params);
      } else {
        drawMausoleumPlayerWithShadow(params);
        drawMausoleumCaptain(ctx, params.dungeonCaptain, time);
      }
    } else {
      drawMausoleumPlayerWithShadow(params);
    }
  }

  // 5. Flickering torchlight glows, rising embers, and puddle reflections
  drawTorchAtmosphere(ctx, ox, oy, time);

  // 6. Staircase exit chevron back up to Castle Hall East Wing
  drawStaircaseExitChevron(ctx, ox, oy, time, playerImprisoned);

  // 7. Periodic overhead prisoner speech bubbles (clamped strictly inside viewport)
  if (!plazaExit?.active && mausoleumState) {
    for (const prisoner of mausoleumState.prisoners) {
      if (prisoner.speechText && prisoner.speechTimer > 0) {
        const cell = MAUSOLEUM_CELLS[prisoner.cellIndex];
        drawPrisonerSpeechBubble(
          ctx,
          ox + cell.centerX,
          oy + cell.archTopY - 8,
          prisoner.name,
          prisoner.speechText,
          prisoner.speechTimer,
          viewMinX,
          viewMaxX
        );
      }
    }
  }

  // 8. Floating interaction prompt badge scaled nicely for the tighter room zoom
  if (!plazaExit?.active && nearestInteractable) {
    const cueX = nearestInteractable.cueX ?? nearestInteractable.x;
    const cueY = nearestInteractable.cueY ?? nearestInteractable.y - 26;
    ctx.save();
    ctx.translate(cueX, cueY);
    ctx.scale(0.68, 0.68);
    ctx.translate(-cueX, -cueY);
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
    ctx.restore();
  }

  ctx.restore();

  // 9. Atmospheric dungeon vignette
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.34,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.78
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(4, 3, 9, 0.56)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
