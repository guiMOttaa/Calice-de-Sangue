import {
  CASTLE_WEST_CORRIDOR_ART_SCALE,
  CASTLE_WEST_CORRIDOR_MAP_H,
  CASTLE_WEST_CORRIDOR_MAP_W,
  CASTLE_WEST_CORRIDOR_MAP_X,
  CASTLE_WEST_CORRIDOR_MAP_Y,
  CastleWestCorridorRuntimeState,
  WEST_CORRIDOR_CARPET_CENTER_LY,
  WEST_CORRIDOR_DOORS,
  WEST_CORRIDOR_TORCHES,
  WestCorridorDoorDef,
  WestCorridorDoorRuntime,
} from './castleWestCorridorData';
import { PlazaRenderParams } from './plazaRenderer';

const S = CASTLE_WEST_CORRIDOR_ART_SCALE;
const sc = (v: number): number => v * S;

let westCorridorBgImage: HTMLImageElement | null = null;
let westCorridorBgLoaded = false;

function getWestCorridorBgImage(): HTMLImageElement | null {
  if (!westCorridorBgImage && typeof window !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      westCorridorBgLoaded = true;
    };
    img.src = '/assets/aistudio/image_690215bb.png';
    westCorridorBgImage = img;
  }
  return westCorridorBgLoaded ? westCorridorBgImage : null;
}

export function preloadCastleWestCorridorAssets(): void {
  getWestCorridorBgImage();
}

/** Traces the exact rounded-arch inner doorway silhouette of a West Corridor door */
function traceDoorArchPath(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  door: WestCorridorDoorDef
): void {
  const left = ox + door.leftX;
  const right = ox + door.rightX;
  const bottom = oy + door.bottomY;
  const shoulder = oy + door.shoulderY;
  const top = oy + door.topY;
  const cx = (left + right) / 2;
  const rx = (right - left) / 2;
  const ry = Math.max(4, shoulder - top);

  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, shoulder);
  ctx.ellipse(cx, shoulder, rx, ry, 0, Math.PI, 0, false);
  ctx.lineTo(right, bottom);
  ctx.closePath();
}

/**
 * Renders the diegetic locked-door rattle animation directly on the interacted door:
 * damped door-leaf shudder inside the stone arch, brass ring handle jiggle,
 * subtle dust motes from the lintel, and a brief pulsing padlock emblem.
 */
function drawLockedDoorRattle(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null,
  ox: number,
  oy: number,
  door: WestCorridorDoorDef,
  rt: WestCorridorDoorRuntime
): void {
  if (rt.rattleTimer <= 0) return;

  const progress = Math.max(0, Math.min(1, 1 - rt.rattleTimer / Math.max(0.01, rt.rattleDuration)));
  const decay = Math.pow(1 - progress, 1.3);
  // Crisp double-pull rattle envelope (two sharp tugs against the deadbolt)
  const wave = Math.sin(progress * Math.PI * 8.5);
  const amplitude = door.isRoyalDouble ? 1.85 : 1.55;
  const shakeX = wave * amplitude * decay;
  const shakeY = Math.abs(wave) * 0.48 * decay;

  const left = ox + door.leftX;
  const right = ox + door.rightX;
  const top = oy + door.topY;
  const bottom = oy + door.bottomY;
  const w = right - left;
  const h = bottom - top;

  // 1. Clipped arched door leaf shuddering inside its stationary stone frame
  if (bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
    const scaleX = bgImg.naturalWidth / CASTLE_WEST_CORRIDOR_MAP_W;
    const scaleY = bgImg.naturalHeight / CASTLE_WEST_CORRIDOR_MAP_H;
    const sx = door.leftX * scaleX;
    const sy = door.topY * scaleY;
    const sw = w * scaleX;
    const sh = h * scaleY;

    ctx.save();
    traceDoorArchPath(ctx, ox, oy, door);
    ctx.clip();

    // Recessed dark stone doorway shadow revealed along the rattling seam
    ctx.fillStyle = '#120d10';
    ctx.fillRect(left - 2, top - 2, w + 4, h + 4);

    // Draw shifted door leaf cleanly
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, sx, sy, sw, sh, left + shakeX, top + shakeY, w, h);

    // Subtle dark vertical seam shadow on the opposite edge of the shudder
    const seamAlpha = Math.min(0.48, Math.abs(shakeX) * 0.28);
    ctx.fillStyle = `rgba(8, 5, 10, ${seamAlpha})`;
    if (shakeX > 0) {
      ctx.fillRect(left, top, Math.ceil(shakeX) + 1.2, h);
    } else if (shakeX < 0) {
      ctx.fillRect(right + shakeX - 1.2, top, Math.ceil(-shakeX) + 1.2, h);
    }

    // Center seam shudder line on the grand royal double doors
    if (door.isRoyalDouble) {
      ctx.fillStyle = `rgba(10, 8, 16, ${0.42 * decay})`;
      ctx.fillRect(ox + door.centerX + shakeX * 0.7 - 0.6, top + sc(4), 1.3, h - sc(6));
    }

    ctx.restore();
  }

  // 2. Animated brass ring / handle glint & micro-jiggle
  const handleX = ox + door.handleX + shakeX * 1.25;
  const handleY = oy + door.handleY + shakeY * 0.8;
  const glintAlpha = Math.max(0, Math.sin(progress * Math.PI) * 0.65);

  ctx.save();
  ctx.strokeStyle = `rgba(255, 226, 138, ${glintAlpha})`;
  ctx.lineWidth = 1.15;
  if (door.isRoyalDouble) {
    // Twin brass knockers on the royal blue double doors
    const offset = sc(7.5);
    ctx.beginPath();
    ctx.arc(handleX - offset, handleY, sc(4.4), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(handleX + offset, handleY, sc(4.4), 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Single brass ring handle on each wooden door
    ctx.beginPath();
    ctx.arc(handleX, handleY, sc(4.6), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Tiny kinetic rattle marks beside the handle during peak tugs
  if (progress < 0.72) {
    const tickAlpha = (1 - progress / 0.72) * 0.78;
    const spread = 6 + progress * 4.5;
    ctx.strokeStyle = `rgba(255, 224, 148, ${tickAlpha})`;
    ctx.lineWidth = 1.05;
    ctx.lineCap = 'round';
    for (const side of [-1, 1] as const) {
      const tx = handleX + side * (door.isRoyalDouble ? 11 + spread * 0.5 : spread);
      ctx.beginPath();
      ctx.moveTo(tx, handleY - 3);
      ctx.lineTo(tx + side * 2.4, handleY - 4.5);
      ctx.moveTo(tx + side * 0.5, handleY + 2.6);
      ctx.lineTo(tx + side * 2.6, handleY + 3.8);
      ctx.stroke();
    }
  }

  // 3. Faint dust specks shaken loose from the upper arch lintel
  if (progress < 0.85) {
    const dustAlpha = Math.sin((progress / 0.85) * Math.PI) * 0.55;
    ctx.fillStyle = `rgba(226, 198, 158, ${dustAlpha})`;
    const seed = rt.rattleCount * 1.7;
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * 0.28 + Math.sin(seed + i * 2.1) * 0.08;
      const dx = ox + door.centerX + u * w;
      const dy = top + 3 + progress * (11 + i * 3.5);
      ctx.fillRect(Math.round(dx), Math.round(dy), 1.4, 1.4);
    }
  }

  // 4. Compact diegetic pixel-art padlock icon pulsing briefly over the door (NO dialogue box!)
  const fadeIn = Math.min(1, progress / 0.14);
  const fadeOut = Math.min(1, (1 - progress) / 0.28);
  const lockAlpha = fadeIn * fadeOut * 0.96;
  const lockLift = progress * 5.5;
  const lockX = Math.round(ox + door.centerX + shakeX * 1.15);
  const lockY = Math.round(
    oy + (door.isRoyalDouble ? sc(196) : sc(192)) - lockLift
  );

  if (lockAlpha > 0.02) {
    ctx.globalAlpha = lockAlpha;
    // Soft dark halo behind padlock for crisp contrast on both blue & dark wood doors
    ctx.fillStyle = 'rgba(10, 8, 15, 0.72)';
    ctx.beginPath();
    ctx.arc(lockX, lockY, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Padlock metallic shackle
    ctx.strokeStyle = '#d9dee8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lockX, lockY - 2.6, 2.7, Math.PI, 0, false);
    ctx.stroke();

    // Padlock body (warm brass / iron trim)
    ctx.fillStyle = '#181218';
    ctx.fillRect(lockX - 4.8, lockY - 2.2, 9.6, 7.6);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(lockX - 3.9, lockY - 1.4, 7.8, 6.0);
    ctx.fillStyle = '#f6d57a';
    ctx.fillRect(lockX - 3.9, lockY - 1.4, 7.8, 1.4);
    ctx.fillStyle = '#996b20';
    ctx.fillRect(lockX - 3.9, lockY + 3.2, 7.8, 1.4);

    // Tiny keyhole cutout
    ctx.fillStyle = '#1a1216';
    ctx.fillRect(lockX - 0.9, lockY + 0.1, 1.8, 1.8);
    ctx.fillRect(lockX - 0.5, lockY + 1.6, 1.0, 1.8);
  }

  ctx.restore();
}

function drawWestCorridorPlayerWithShadow(params: PlazaRenderParams): void {
  const { ctx, player, progress, time, deps } = params;

  ctx.save();
  ctx.fillStyle = 'rgba(12, 8, 12, 0.46)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 10, 10.5, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
}

function drawWestCorridorTorchAtmosphere(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const torch of WEST_CORRIDOR_TORCHES) {
    const tx = ox + torch.lx;
    const ty = oy + torch.ly;
    const flicker =
      0.86 +
      Math.sin(time * 8.2 + torch.phase) * 0.08 +
      Math.sin(time * 14.7 + torch.phase * 1.8) * 0.06;

    const r = sc(56) * flicker;
    const grad = ctx.createRadialGradient(tx, ty, 1.5, tx, ty, r);
    grad.addColorStop(0, `rgba(255, 206, 114, ${0.24 * flicker})`);
    grad.addColorStop(0.38, `rgba(255, 136, 46, ${0.13 * flicker})`);
    grad.addColorStop(1, 'rgba(210, 82, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rising golden embers
    for (let e = 0; e < 2; e++) {
      const cycle = (time * 0.64 + torch.phase * 0.37 + e * 0.5) % 1;
      const ex = tx + Math.sin(cycle * Math.PI * 3 + e * 2.0 + torch.phase) * 2.4;
      const ey = ty - 3 - cycle * 13;
      const alpha = Math.sin(cycle * Math.PI) * 0.58;
      ctx.fillStyle = `rgba(255, 204, 102, ${alpha})`;
      ctx.fillRect(Math.round(ex), Math.round(ey), 1.3, 1.3);
    }
  }

  ctx.restore();
}

function drawEastReturnChevron(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number
): void {
  const cx = ox + CASTLE_WEST_CORRIDOR_MAP_W - 14;
  const cy = oy + WEST_CORRIDOR_CARPET_CENTER_LY;
  const pulse = 0.58 + Math.sin(time * 3.8) * 0.24;
  const shift = Math.sin(time * 3.8) * 2.0;

  ctx.save();
  ctx.translate(cx + shift, cy);
  ctx.strokeStyle = `rgba(255, 224, 152, ${pulse})`;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-2.5, -4);
  ctx.lineTo(2.5, 0);
  ctx.lineTo(-2.5, 4);
  ctx.stroke();
  ctx.restore();
}

export function renderCastleWestCorridorScene(
  params: PlazaRenderParams,
  westCorridorState?: CastleWestCorridorRuntimeState
): void {
  const {
    ctx,
    width,
    height,
    cameraX,
    cameraY,
    zoom,
    time,
    nearestInteractable,
    plazaExit,
    keyBindings,
    deps,
  } = params;

  ctx.fillStyle = '#09070e';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  const ox = CASTLE_WEST_CORRIDOR_MAP_X;
  const oy = CASTLE_WEST_CORRIDOR_MAP_Y;

  // 1. Base pixel-art castle west corridor scaled to human-proportioned 614x346 world space
  const bgImg = getWestCorridorBgImage();
  if (bgImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, ox, oy, CASTLE_WEST_CORRIDOR_MAP_W, CASTLE_WEST_CORRIDOR_MAP_H);
  } else {
    ctx.fillStyle = '#241c24';
    ctx.fillRect(ox, oy, CASTLE_WEST_CORRIDOR_MAP_W, CASTLE_WEST_CORRIDOR_MAP_H);
  }

  // 2. Active locked-door rattle animations on any interacted door
  if (westCorridorState) {
    for (const door of WEST_CORRIDOR_DOORS) {
      const rt = westCorridorState.doors[door.id];
      if (rt && rt.rattleTimer > 0) {
        drawLockedDoorRattle(ctx, bgImg, ox, oy, door, rt);
      }
    }
  }

  // 3. Protagonist with grounded floor shadow
  drawWestCorridorPlayerWithShadow(params);

  // 4. Warm flickering torchlight & embers across all 8 corridor torches
  drawWestCorridorTorchAtmosphere(ctx, ox, oy, time);

  // 5. East exit chevron along the royal blue carpet leading back to Castle Hall
  drawEastReturnChevron(ctx, ox, oy, time);

  // 6. Floating interaction cue (suppressed briefly while the targeted door is actively rattling)
  const targetDoorRattling =
    nearestInteractable &&
    nearestInteractable.kind === 'west_corridor_door' &&
    westCorridorState &&
    (westCorridorState.doors[nearestInteractable.id as keyof typeof westCorridorState.doors]
      ?.rattleTimer ?? 0) > 0.08;

  if (!plazaExit?.active && nearestInteractable && !targetDoorRattling) {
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

  // 7. Subtle warm-stone castle corridor vignette
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.36,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.8
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(6, 4, 10, 0.44)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
