import {
  CASTLE_WEST_CORRIDOR_ART_SCALE,
  CASTLE_WEST_CORRIDOR_MAP_H,
  CASTLE_WEST_CORRIDOR_MAP_W,
  CASTLE_WEST_CORRIDOR_MAP_X,
  CASTLE_WEST_CORRIDOR_MAP_Y,
  CastleWestCorridorRuntimeState,
  ROYAL_DOOR_ARCH_POINTS,
  ROYAL_DOOR_BOTTOM_Y,
  ROYAL_DOOR_LEFT_X,
  ROYAL_DOOR_RIGHT_X,
  ROYAL_DOOR_SEAM_X,
  sampleRoyalDoorArchTopY,
  WEST_CORRIDOR_CARPET_CENTER_LY,
  WEST_CORRIDOR_DOORS,
  WEST_CORRIDOR_ROYAL_DOOR,
  WEST_CORRIDOR_TORCHES,
  WestCorridorDoorDef,
  WestCorridorDoorRuntime,
} from './castleWestCorridorData';
import { drawRoyalChampionGuard } from './courtyardSprites';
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

/**
 * Traces the EXACT pixel-measured arch mold of the Royal Blue Double Gate
 * (or the arched silhouette of any of the 3 wooden corridor doors).
 */
function traceDoorArchPath(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  door: WestCorridorDoorDef
): void {
  if (door.isRoyalDouble) {
    const pts = ROYAL_DOOR_ARCH_POINTS;
    const bottom = oy + ROYAL_DOOR_BOTTOM_Y;
    ctx.beginPath();
    ctx.moveTo(ox + ROYAL_DOOR_LEFT_X, bottom);
    for (let i = 0; i < pts.length; i++) {
      ctx.lineTo(ox + pts[i][0], oy + pts[i][1]);
    }
    ctx.lineTo(ox + ROYAL_DOOR_RIGHT_X, bottom);
    ctx.closePath();
    return;
  }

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
 * Renders the Royal Blue Double Gate with its EXACT pixel-measured arch mold,
 * splitting cleanly down the center seam (ROYAL_DOOR_SEAM_X) into two hinged
 * royal-blue leaves that swing smoothly open and closed (openAmount 0..1),
 * revealing the recessed royal threshold & golden-lit Throne Room passage behind.
 */
function drawRoyalDoubleGate(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null,
  ox: number,
  oy: number,
  openAmount: number,
  time: number
): void {
  if (openAmount <= 0.005) return;

  const door = WEST_CORRIDOR_ROYAL_DOOR;
  const left = ox + ROYAL_DOOR_LEFT_X;
  const right = ox + ROYAL_DOOR_RIGHT_X;
  const seam = ox + ROYAL_DOOR_SEAM_X;
  const top = oy + door.topY;
  const bottom = oy + ROYAL_DOOR_BOTTOM_Y;
  const fullW = right - left;
  const fullH = bottom - top;

  ctx.save();
  traceDoorArchPath(ctx, ox, oy, door);
  ctx.clip();

  // 1. Recessed Royal Audience Hallway / Throne Room interior glow behind the open double doors
  const flicker = 0.92 + Math.sin(time * 6.4) * 0.05 + Math.sin(time * 11.2) * 0.03;
  const bgGrad = ctx.createLinearGradient(0, top, 0, bottom);
  bgGrad.addColorStop(0, '#120d18');
  bgGrad.addColorStop(0.28, '#231924');
  bgGrad.addColorStop(0.66, '#3a2928');
  bgGrad.addColorStop(1, '#583f36');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(left - 2, top - 2, fullW + 4, fullH + 4);

  // Subtle recessed stone brick arches inside the passage depth
  ctx.fillStyle = 'rgba(20, 14, 22, 0.34)';
  const brickH = sc(10);
  const brickW = sc(20);
  for (let row = 0; row < 8; row++) {
    const by = top + sc(16) + row * sc(13);
    if (by > bottom - sc(36)) break;
    const shift = (row % 2) * sc(10);
    for (let bx = left - sc(6) + shift; bx < right + sc(6); bx += sc(23)) {
      ctx.fillRect(Math.round(bx), Math.round(by), Math.ceil(brickW), Math.ceil(brickH));
    }
  }

  // Warm golden torchlight radiance spilling out from the King's Throne Room beyond
  const throneGlow = ctx.createRadialGradient(
    seam,
    bottom - sc(24),
    sc(4),
    seam,
    bottom - sc(46),
    sc(76)
  );
  throneGlow.addColorStop(0, `rgba(255, 208, 122, ${0.42 * openAmount * flicker})`);
  throneGlow.addColorStop(0.48, `rgba(232, 152, 64, ${0.2 * openAmount * flicker})`);
  throneGlow.addColorStop(1, 'rgba(180, 95, 36, 0)');
  ctx.fillStyle = throneGlow;
  ctx.fillRect(left, top, fullW, fullH);

  // Royal blue & gold-bordered carpet continuing straight north through the open threshold
  const carpetTopY = bottom - sc(46);
  const carpetHalfNear = sc(35);
  const carpetHalfFar = sc(21);
  // Stone floor visible flanking the carpet inside the doorway
  ctx.fillStyle = '#6c5044';
  ctx.fillRect(left, carpetTopY, fullW, bottom - carpetTopY + 2);
  ctx.fillStyle = 'rgba(22, 14, 18, 0.35)';
  ctx.fillRect(left, carpetTopY, fullW, sc(8));

  // Gold carpet outer border (perspective trapezoid receding into Throne Room)
  ctx.fillStyle = '#d99e2e';
  ctx.beginPath();
  ctx.moveTo(seam - carpetHalfNear, bottom + 1);
  ctx.lineTo(seam - carpetHalfFar, carpetTopY);
  ctx.lineTo(seam + carpetHalfFar, carpetTopY);
  ctx.lineTo(seam + carpetHalfNear, bottom + 1);
  ctx.closePath();
  ctx.fill();

  // Royal blue velvet carpet core
  ctx.fillStyle = '#1b3e82';
  ctx.beginPath();
  ctx.moveTo(seam - carpetHalfNear + sc(4.5), bottom + 1);
  ctx.lineTo(seam - carpetHalfFar + sc(3.2), carpetTopY);
  ctx.lineTo(seam + carpetHalfFar - sc(3.2), carpetTopY);
  ctx.lineTo(seam + carpetHalfNear - sc(4.5), bottom + 1);
  ctx.closePath();
  ctx.fill();

  // Subtle depth shadow gradient darkening the deep end of the passage
  const depthFade = ctx.createLinearGradient(0, carpetTopY, 0, bottom);
  depthFade.addColorStop(0, 'rgba(14, 10, 18, 0.72)');
  depthFade.addColorStop(0.45, 'rgba(14, 10, 18, 0.24)');
  depthFade.addColorStop(1, 'rgba(14, 10, 18, 0)');
  ctx.fillStyle = depthFade;
  ctx.fillRect(left, carpetTopY, fullW, bottom - carpetTopY + 2);

  // Inner archway top & side recessed stone reveals
  const topArchShadow = ctx.createLinearGradient(0, top, 0, top + sc(30));
  topArchShadow.addColorStop(0, 'rgba(6, 4, 10, 0.88)');
  topArchShadow.addColorStop(1, 'rgba(6, 4, 10, 0)');
  ctx.fillStyle = topArchShadow;
  ctx.fillRect(left, top, fullW, sc(30));

  // 2. Two Hinged Royal Blue Leaves (sliced from bgImg using the EXACT arch mold, opening from the center seam!)
  if (bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
    const scaleX = bgImg.naturalWidth / CASTLE_WEST_CORRIDOR_MAP_W;
    const scaleY = bgImg.naturalHeight / CASTLE_WEST_CORRIDOR_MAP_H;

    // Smooth ease-in-out swing angle (0 deg closed -> ~79 deg wide open inward along the stone jambs)
    const eased = openAmount * openAmount * (3 - 2 * openAmount);
    const swingAngle = eased * (Math.PI * 0.44);
    const cosA = Math.cos(swingAngle);
    const sinA = Math.sin(swingAngle);
    const depthShiftY = sinA * sc(12); // Perspective rise as leaves swing inward into the archway
    const leafEdgeThick = Math.max(1.4, sinA * sc(5.5));
    const STRIPS = 24;

    const drawSwingingLeaf = (side: 'left' | 'right') => {
      const hingeLx = side === 'left' ? ROYAL_DOOR_LEFT_X : ROYAL_DOOR_RIGHT_X;
      const seamLx = ROYAL_DOOR_SEAM_X;
      const leafSpan = Math.abs(seamLx - hingeLx);
      const dir = side === 'left' ? 1 : -1;
      const hingeWorldX = ox + hingeLx;
      const freeEdgeWorldX = hingeWorldX + dir * leafSpan * cosA;

      // Cast inner floor shadow behind the swinging leaf
      ctx.fillStyle = `rgba(6, 4, 10, ${0.42 * sinA})`;
      ctx.beginPath();
      ctx.moveTo(hingeWorldX, bottom);
      ctx.lineTo(freeEdgeWorldX, bottom - depthShiftY);
      ctx.lineTo(freeEdgeWorldX + dir * sc(5), bottom - depthShiftY - sc(5));
      ctx.lineTo(hingeWorldX, bottom - sc(4));
      ctx.closePath();
      ctx.fill();

      ctx.imageSmoothingEnabled = false;

      // Render exact arch-molded strips of this half-door with perspective foreshortening & inward taper
      for (let i = 0; i < STRIPS; i++) {
        const u0 = i / STRIPS; // 0 at outer hinge -> 1 at center seam
        const u1 = (i + 1) / STRIPS;
        const uMid = (u0 + u1) * 0.5;

        const srcLx0 = hingeLx + dir * leafSpan * u0;
        const srcLx1 = hingeLx + dir * leafSpan * u1;
        const srcMinLx = Math.min(srcLx0, srcLx1);
        const srcMaxLx = Math.max(srcLx0, srcLx1);
        const srcMidLx = (srcMinLx + srcMaxLx) * 0.5;

        const archTopLy = sampleRoyalDoorArchTopY(srcMidLx);
        const stripSrcH = Math.max(1, ROYAL_DOOR_BOTTOM_Y - archTopLy);

        const dstX0 = hingeWorldX + dir * leafSpan * cosA * u0;
        const dstX1 = hingeWorldX + dir * leafSpan * cosA * u1;
        const dstLeft = Math.min(dstX0, dstX1);
        const dstW = Math.max(0.75, Math.abs(dstX1 - dstX0) + 0.35);

        // Perspective inward compression: top shifts down slightly & bottom shifts up into the doorway
        const perspYTop = archTopLy + depthShiftY * uMid * 0.42;
        const perspYBot = ROYAL_DOOR_BOTTOM_Y - depthShiftY * uMid;
        const dstTop = oy + perspYTop;
        const dstH = Math.max(2, perspYBot - perspYTop);

        ctx.drawImage(
          bgImg,
          srcMinLx * scaleX,
          archTopLy * scaleY,
          Math.max(1, (srcMaxLx - srcMinLx) * scaleX),
          stripSrcH * scaleY,
          dstLeft,
          dstTop,
          dstW,
          dstH
        );

        // Subtle foreshortening depth shading as the leaf turns away from corridor light
        const shadeAlpha = sinA * (0.14 + uMid * 0.24);
        if (shadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(8, 6, 16, ${shadeAlpha})`;
          ctx.fillRect(dstLeft, dstTop, dstW, dstH);
        }
      }

      // 3D solid oak & gold-trimmed center meeting edge of the swung leaf
      const edgeTopY = oy + sampleRoyalDoorArchTopY(seamLx) + depthShiftY * 0.42;
      const edgeBotY = bottom - depthShiftY;
      const edgeH = Math.max(2, edgeBotY - edgeTopY);
      const edgeX = side === 'left' ? freeEdgeWorldX : freeEdgeWorldX - leafEdgeThick;

      ctx.fillStyle = '#0d1833';
      ctx.fillRect(edgeX, edgeTopY, leafEdgeThick, edgeH);
      // Warm gold-trim center molding catchlight along the inner edge
      ctx.fillStyle = `rgba(232, 178, 68, ${0.45 + 0.35 * sinA})`;
      ctx.fillRect(
        side === 'left' ? edgeX + leafEdgeThick - 1.1 : edgeX,
        edgeTopY + sc(2),
        1.1,
        Math.max(1, edgeH - sc(4))
      );
    };

    drawSwingingLeaf('left');
    drawSwingingLeaf('right');
  }

  // Subtle north-pointing golden chevron hovering inside the open archway threshold
  if (openAmount > 0.65) {
    const pulse = (0.48 + Math.sin(time * 3.6) * 0.22) * ((openAmount - 0.65) / 0.35);
    const lift = Math.sin(time * 3.6) * 1.8;
    const cy = bottom - sc(26) - lift;
    ctx.strokeStyle = `rgba(255, 224, 152, ${pulse})`;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(seam - 4.2, cy + 2.4);
    ctx.lineTo(seam, cy - 2.2);
    ctx.lineTo(seam + 4.2, cy + 2.4);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders the diegetic locked-door rattle animation directly on any locked door:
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

    ctx.fillStyle = '#120d10';
    ctx.fillRect(left - 2, top - 2, w + 4, h + 4);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, sx, sy, sw, sh, left + shakeX, top + shakeY, w, h);

    const seamAlpha = Math.min(0.48, Math.abs(shakeX) * 0.28);
    ctx.fillStyle = `rgba(8, 5, 10, ${seamAlpha})`;
    if (shakeX > 0) {
      ctx.fillRect(left, top, Math.ceil(shakeX) + 1.2, h);
    } else if (shakeX < 0) {
      ctx.fillRect(right + shakeX - 1.2, top, Math.ceil(-shakeX) + 1.2, h);
    }

    if (door.isRoyalDouble) {
      ctx.fillStyle = `rgba(10, 8, 16, ${0.42 * decay})`;
      ctx.fillRect(ox + door.centerX + shakeX * 0.7 - 0.6, top + sc(4), 1.3, h - sc(6));
    }

    ctx.restore();
  }

  const handleX = ox + door.handleX + shakeX * 1.25;
  const handleY = oy + door.handleY + shakeY * 0.8;
  const glintAlpha = Math.max(0, Math.sin(progress * Math.PI) * 0.65);

  ctx.save();
  ctx.strokeStyle = `rgba(255, 226, 138, ${glintAlpha})`;
  ctx.lineWidth = 1.15;
  if (door.isRoyalDouble) {
    const offset = sc(7.5);
    ctx.beginPath();
    ctx.arc(handleX - offset, handleY, sc(4.4), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(handleX + offset, handleY, sc(4.4), 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(handleX, handleY, sc(4.6), 0, Math.PI * 2);
    ctx.stroke();
  }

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
    ctx.fillStyle = 'rgba(10, 8, 15, 0.72)';
    ctx.beginPath();
    ctx.arc(lockX, lockY, 8.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#d9dee8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lockX, lockY - 2.6, 2.7, Math.PI, 0, false);
    ctx.stroke();

    ctx.fillStyle = '#181218';
    ctx.fillRect(lockX - 4.8, lockY - 2.2, 9.6, 7.6);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(lockX - 3.9, lockY - 1.4, 7.8, 6.0);
    ctx.fillStyle = '#f6d57a';
    ctx.fillRect(lockX - 3.9, lockY - 1.4, 7.8, 1.4);
    ctx.fillStyle = '#996b20';
    ctx.fillRect(lockX - 3.9, lockY + 3.2, 7.8, 1.4);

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

  // 2. Exact-molded center-splitting Royal Blue Double Gate (smooth open/close 0..1)
  const royalOpenAmount = westCorridorState?.royalGateOpenAmount ?? 0;
  drawRoyalDoubleGate(ctx, bgImg, ox, oy, royalOpenAmount, time);

  // 3. Active locked-door rattle animations on any locked door
  if (westCorridorState) {
    for (const door of WEST_CORRIDOR_DOORS) {
      const rt = westCorridorState.doors[door.id];
      if (rt && rt.rattleTimer > 0) {
        drawLockedDoorRattle(ctx, bgImg, ox, oy, door, rt);
      }
    }
  }

  // 4. Y-sorted Protagonist & Royal Commander (during escort cutscene to the Throne Room)
  const captain = params.dungeonCaptain;
  const captainInCorridor = Boolean(
    captain?.active && captain.captainVisible && captain.captainZone === 'castle_west_corridor'
  );
  const drawCorridorCaptain = () => {
    if (!captain) return;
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
        scale: 1.0,
      }
    );
  };
  if (captainInCorridor && captain) {
    if (captain.captainY < params.player.y + 10) {
      drawCorridorCaptain();
      drawWestCorridorPlayerWithShadow(params);
    } else {
      drawWestCorridorPlayerWithShadow(params);
      drawCorridorCaptain();
    }
  } else {
    drawWestCorridorPlayerWithShadow(params);
  }

  // 5. Warm flickering torchlight & embers across all 8 corridor torches
  drawWestCorridorTorchAtmosphere(ctx, ox, oy, time);

  // 6. East exit chevron along the royal blue carpet leading back to Castle Hall
  drawEastReturnChevron(ctx, ox, oy, time);

  // 7. Floating interaction cue (suppressed briefly while a locked door is actively rattling)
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

  // 8. Subtle warm-stone castle corridor vignette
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
