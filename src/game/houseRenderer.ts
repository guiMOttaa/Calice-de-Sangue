import basementRitualSigilUrl from '../assets/images/basement_ritual_sigil.png';
import basementRitualSigilPurpleUrl from '../assets/images/basement_ritual_sigil_purple.png';
import { soundEngine } from './audio';
import {
  drawBasementFloorRunes,
  getBasementStudyYSortedProps,
  preloadBasementRuneAssets,
} from './basementRunes';
import {
  ChimneySpec,
  getHouseSize,
  getHouseStairLinks,
  HOUSE_INTERIOR_DEFS,
  HOUSE_WORLD_ORIGINS,
  HOUSE_WORLD_SCALE,
  isStreetHouseId,
  STREET_HOUSE_DOORS,
  StreetDoorZoneId,
  StreetHouseDoorSpec,
} from './houseData';
import type { PlazaRenderParams } from './plazaRenderer';
import {
  EAST_STREET_MAP_H,
  EAST_STREET_MAP_W,
  EAST_STREET_MAP_X,
  EAST_STREET_MAP_Y,
  WEST_STREET_2_MAP_H,
  WEST_STREET_2_MAP_W,
  WEST_STREET_2_MAP_X,
  WEST_STREET_2_MAP_Y,
  WEST_STREET_MAP_H,
  WEST_STREET_MAP_W,
  WEST_STREET_MAP_X,
  WEST_STREET_MAP_Y,
} from './plazaData';
import { getFlashlightPose } from './renderer';
import { HouseDoorTransitionState, HouseInteriorId, Interactable, PlayerState } from './types';

// ============================================================================
// Seamless 16-Frame Looping Pixel-Art Chimney Smoke Sprite Sheet (GIF-like loop)
// ============================================================================
const SMOKE_FRAME_COUNT = 16;
const SMOKE_NATIVE_W = 30;
const SMOKE_NATIVE_H = 44;
let cachedSmokeFrames: HTMLCanvasElement[] | null = null;

function stampPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string
): void {
  const r = Math.max(1, Math.round(radius));
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  ctx.fillStyle = fill;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r + 0.35) {
        ctx.fillRect(ix + dx, iy + dy, 1, 1);
      }
    }
  }
}

function buildChimneySmokeFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  const puffCount = 5;

  for (let f = 0; f < SMOKE_FRAME_COUNT; f++) {
    const canvas = document.createElement('canvas');
    canvas.width = SMOKE_NATIVE_W;
    canvas.height = SMOKE_NATIVE_H;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      const baseT = f / SMOKE_FRAME_COUNT;

      // Collect puffs back-to-front (oldest/highest drawn first, fresh chimney puffs in front)
      const puffs: Array<{
        p: number;
        x: number;
        y: number;
        r: number;
        alpha: number;
        seed: number;
      }> = [];

      for (let i = 0; i < puffCount; i++) {
        const p = (baseT + i / puffCount) % 1;
        // Rise gracefully from chimney mouth (y=41) up to top (y=4) with gentle breeze to the right
        const rise = Math.pow(p, 0.92);
        const y = 41 - rise * 36;
        const breeze = Math.pow(p, 1.15) * 9.5;
        const sway = Math.sin(p * Math.PI * 2 + i * 1.35) * (1.2 + p * 1.4);
        const x = 10.5 + breeze + sway;
        // Organic billow: compact at flue, blooms mid-air, breaks into wisps at top
        const r =
          p < 0.22
            ? 2.2 + (p / 0.22) * 2.1
            : p < 0.72
              ? 4.3 + ((p - 0.22) / 0.5) * 1.6
              : Math.max(1.4, 5.9 - ((p - 0.72) / 0.28) * 3.8);
        const fadeIn = Math.min(1, p / 0.14);
        const fadeOut = p > 0.62 ? Math.max(0, (1 - p) / 0.38) : 1;
        const alpha = fadeIn * fadeOut * 0.76;
        puffs.push({ p, x, y, r, alpha, seed: i });
      }

      puffs.sort((a, b) => b.p - a.p);

      for (const puff of puffs) {
        if (puff.alpha <= 0.04) continue;
        ctx.save();
        ctx.globalAlpha = puff.alpha;
        // Subtle warm charcoal underside shadow for crisp pixel depth
        stampPixelCircle(ctx, puff.x + 0.6, puff.y + 0.9, puff.r, '#78736c');
        // Main warm medieval wood-smoke body
        stampPixelCircle(ctx, puff.x, puff.y, puff.r * 0.94, '#c7c2b7');
        // Sunlit cream-ivory top-left billow highlight
        if (puff.r >= 2.4) {
          stampPixelCircle(
            ctx,
            puff.x - puff.r * 0.28,
            puff.y - puff.r * 0.28,
            Math.max(1, puff.r * 0.52),
            '#ece7dc'
          );
        }
        // Small secondary curled wisp pixel lobe for organic silhouette
        if (puff.p > 0.25 && puff.p < 0.88) {
          const side = puff.seed % 2 === 0 ? 1 : -1;
          stampPixelCircle(
            ctx,
            puff.x + side * (puff.r * 0.65),
            puff.y + 0.5,
            Math.max(1.1, puff.r * 0.48),
            '#dcd6ca'
          );
        }
        ctx.restore();
      }
    }
    frames.push(canvas);
  }
  return frames;
}

function getChimneySmokeFrames(): HTMLCanvasElement[] | null {
  if (typeof document === 'undefined') return null;
  if (!cachedSmokeFrames) {
    cachedSmokeFrames = buildChimneySmokeFrames();
  }
  return cachedSmokeFrames;
}

/** Render seamless looping pixel-art smoke rising continuously from every medieval roof chimney */
export function drawStreetChimneySmokes(
  ctx: CanvasRenderingContext2D,
  chimneys: ChimneySpec[],
  time: number
): void {
  const frames = getChimneySmokeFrames();
  if (!frames || frames.length === 0) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const tick = Math.floor(time * 8.5);
  for (const ch of chimneys) {
    const frameIdx = (tick + ch.phaseOffset) % SMOKE_FRAME_COUNT;
    const sprite = frames[frameIdx];
    const drawW = Math.round(SMOKE_NATIVE_W * 1.48 * ch.scale);
    const drawH = Math.round(SMOKE_NATIVE_H * 1.48 * ch.scale);
    // Anchor smoke base directly inside the stone chimney flue mouth (native x=10.5, y=41)
    const anchorX = Math.round(ch.x - drawW * (10.5 / SMOKE_NATIVE_W));
    const anchorY = Math.round(ch.y - drawH * (41 / SMOKE_NATIVE_H));
    ctx.drawImage(sprite, anchorX, anchorY, drawW, drawH);
  }
  ctx.restore();
}

// ============================================================================
// Exact Arched Stone Doorway Opening Animation (ZERO rectangular cutouts!)
// ============================================================================
function traceDoorArchPath(
  ctx: CanvasRenderingContext2D,
  mapX: number,
  mapY: number,
  door: StreetHouseDoorSpec,
  inset = 0
): void {
  const left = mapX + door.leftX + inset;
  const right = mapX + door.rightX - inset;
  const bottom = mapY + door.bottomY;
  const springY = mapY + door.springY;
  const topY = mapY + door.topY + inset;
  const cx = (left + right) / 2;
  const rx = Math.max(2, (right - left) / 2);
  const ry = Math.max(2, springY - topY);

  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, springY);
  ctx.ellipse(cx, springY, rx, ry, 0, Math.PI, 0, false);
  ctx.lineTo(right, bottom);
  ctx.closePath();
}

function getStreetMapBounds(streetZone: StreetDoorZoneId): {
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
} {
  if (streetZone === 'west_street') {
    return {
      mapX: WEST_STREET_MAP_X,
      mapY: WEST_STREET_MAP_Y,
      mapW: WEST_STREET_MAP_W,
      mapH: WEST_STREET_MAP_H,
    };
  }
  if (streetZone === 'west_street_2') {
    return {
      mapX: WEST_STREET_2_MAP_X,
      mapY: WEST_STREET_2_MAP_Y,
      mapW: WEST_STREET_2_MAP_W,
      mapH: WEST_STREET_2_MAP_H,
    };
  }
  return {
    mapX: EAST_STREET_MAP_X,
    mapY: EAST_STREET_MAP_Y,
    mapW: EAST_STREET_MAP_W,
    mapH: EAST_STREET_MAP_H,
  };
}

/**
 * Draw subtle inviting rim highlight on the nearest street house door, AND animate
 * the exact arched wooden double doors swinging inward with interior depth spilling out!
 */
export function drawStreetHouseDoorsLayer(
  ctx: CanvasRenderingContext2D,
  streetZone: StreetDoorZoneId,
  streetImg: HTMLImageElement | null,
  houseTransition: HouseDoorTransitionState | undefined,
  nearestInteractable: Interactable | null,
  time: number
): void {
  const { mapX, mapY, mapW, mapH } = getStreetMapBounds(streetZone);
  const doors = Object.values(STREET_HOUSE_DOORS).filter((d) => d.streetZone === streetZone);

  void nearestInteractable;

  for (const door of doors) {
    const isAnimatingThisDoor =
      houseTransition?.active &&
      houseTransition.houseId === door.houseId &&
      houseTransition.doorOpenAmount > 0.005;

    if (!isAnimatingThisDoor || !streetImg) continue;

    const open = Math.max(0, Math.min(1, houseTransition.doorOpenAmount));
    const isAbandoned = door.doorMood === 'abandoned';
    const left = mapX + door.leftX;
    const right = mapX + door.rightX;
    const top = mapY + door.topY;
    const bottom = mapY + door.bottomY;
    const doorW = right - left;
    const doorH = bottom - top;
    const halfW = doorW / 2;
    const cx = left + halfW;

    const natW = streetImg.naturalWidth || 1672;
    const natH = streetImg.naturalHeight || 941;
    const sxScale = natW / mapW;
    const syScale = natH / mapH;

    // 2. Interior light spill cast onto the cobblestone sidewalk / steps in front of the opening door
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const spillFlicker = 0.88 + 0.12 * Math.sin(time * 12.4);
    const spillGrad = ctx.createLinearGradient(0, bottom - 2, 0, bottom + 36);
    if (isAbandoned) {
      spillGrad.addColorStop(0, `rgba(146, 178, 224, ${0.22 * open})`);
      spillGrad.addColorStop(0.6, `rgba(92, 118, 166, ${0.1 * open})`);
      spillGrad.addColorStop(1, 'rgba(64, 82, 120, 0)');
    } else {
      spillGrad.addColorStop(0, `rgba(255, 198, 92, ${0.42 * open * spillFlicker})`);
      spillGrad.addColorStop(0.6, `rgba(255, 152, 52, ${0.18 * open * spillFlicker})`);
      spillGrad.addColorStop(1, 'rgba(255, 128, 36, 0)');
    }
    ctx.fillStyle = spillGrad;
    ctx.beginPath();
    ctx.moveTo(left + 3, bottom - 1);
    ctx.lineTo(right - 3, bottom - 1);
    ctx.lineTo(right + 14 * open, bottom + 34);
    ctx.lineTo(left - 14 * open, bottom + 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Inside the EXACT curved stone arch silhouette: interior depth + swinging oak leaves
    ctx.save();
    traceDoorArchPath(ctx, mapX, mapY, door, 0.5);
    ctx.clip();

    // 3a. Interior depth revealed behind the opening double doors
    const intGrad = ctx.createLinearGradient(0, top, 0, bottom);
    if (isAbandoned) {
      intGrad.addColorStop(0, '#07080f');
      intGrad.addColorStop(0.5, '#121624');
      intGrad.addColorStop(0.85, '#1e2538');
      intGrad.addColorStop(1, '#2b344a');
    } else {
      intGrad.addColorStop(0, '#180d07');
      intGrad.addColorStop(0.45, '#3b1f0d');
      intGrad.addColorStop(0.82, '#8c4c1b');
      intGrad.addColorStop(1, '#c97c2f');
    }
    ctx.fillStyle = intGrad;
    ctx.fillRect(left - 2, top - 2, doorW + 4, doorH + 4);

    // Subtle interior shimmer pulsing inside the dark archway
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const hearthPulse = 0.82 + 0.18 * Math.sin(time * 13.8);
    const innerGlow = ctx.createRadialGradient(cx, bottom - 10, 2, cx, bottom - 12, doorW * 0.72);
    if (isAbandoned) {
      innerGlow.addColorStop(0, `rgba(148, 184, 232, ${0.24 * open})`);
      innerGlow.addColorStop(1, 'rgba(84, 112, 162, 0)');
    } else {
      innerGlow.addColorStop(0, `rgba(255, 208, 112, ${0.52 * open * hearthPulse})`);
      innerGlow.addColorStop(1, 'rgba(255, 140, 42, 0)');
    }
    ctx.fillStyle = innerGlow;
    ctx.fillRect(left, top, doorW, doorH);
    ctx.restore();

    // 3b. Left & Right painted oak door leaves physically swinging inward on their hinges!
    const swingAngle = open * 1.32; // up to ~75 deg open inward
    const visibleFrac = Math.max(0.14, Math.cos(swingAngle));
    const leafW = halfW * visibleFrac;
    const innerLift = Math.sin(swingAngle) * 3.0;
    const shadeAlpha = Math.min(0.42, open * 0.4);
    const localSpringY = Math.max(4, door.springY - door.topY);

    ctx.imageSmoothingEnabled = false;

    // Left leaf (hinged at `left`), clipped tightly to its own left half-arch so zero gray stone corners smear in
    ctx.save();
    ctx.translate(left, top);
    ctx.transform(1, -innerLift / Math.max(6, leafW), 0, 1, 0, 0);
    ctx.beginPath();
    ctx.moveTo(0, doorH);
    ctx.lineTo(0, localSpringY);
    ctx.ellipse(leafW, localSpringY, leafW, localSpringY, 0, Math.PI, Math.PI * 1.5, false);
    ctx.lineTo(leafW, doorH);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      streetImg,
      door.leftX * sxScale,
      door.topY * syScale,
      halfW * sxScale,
      doorH * syScale,
      0,
      0,
      leafW,
      doorH
    );
    ctx.fillStyle = `rgba(18, 10, 5, ${shadeAlpha})`;
    ctx.fillRect(0, 0, leafW, doorH);
    ctx.fillStyle = '#24140a';
    ctx.fillRect(Math.max(0, leafW - 1.5), 0, 1.6, doorH);
    ctx.restore();

    // Right leaf (hinged at `right`), clipped tightly to its own right half-arch
    ctx.save();
    ctx.translate(right, top);
    ctx.transform(1, innerLift / Math.max(6, leafW), 0, 1, 0, 0);
    ctx.beginPath();
    ctx.moveTo(0, doorH);
    ctx.lineTo(0, localSpringY);
    ctx.ellipse(-leafW, localSpringY, leafW, localSpringY, 0, 0, -Math.PI * 0.5, true);
    ctx.lineTo(-leafW, doorH);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      streetImg,
      (door.leftX + halfW) * sxScale,
      door.topY * syScale,
      halfW * sxScale,
      doorH * syScale,
      -leafW,
      0,
      leafW,
      doorH
    );
    ctx.fillStyle = `rgba(18, 10, 5, ${shadeAlpha})`;
    ctx.fillRect(-leafW, 0, leafW, doorH);
    ctx.fillStyle = '#24140a';
    ctx.fillRect(-leafW, 0, 1.6, doorH);
    ctx.restore();

    ctx.restore();
  }
}

/**
 * Draw ONLY the curved stone arch crown strictly above the arch spring line while the player
 * steps inside/out of an open street door so their head passes naturally UNDER the stone arch!
 */
export function drawStreetDoorOverheadArch(
  ctx: CanvasRenderingContext2D,
  streetZone: StreetDoorZoneId,
  streetImg: HTMLImageElement | null,
  houseTransition: HouseDoorTransitionState | undefined
): void {
  if (!streetImg || !houseTransition?.active) return;
  if (houseTransition.direction === 'stairs') return;
  if (houseTransition.streetZone !== streetZone) return;
  if (houseTransition.phase !== 'walk_in' && houseTransition.phase !== 'step_out') return;
  if (!isStreetHouseId(houseTransition.houseId)) return;

  const door = STREET_HOUSE_DOORS[houseTransition.houseId];
  const { mapX, mapY, mapW, mapH } = getStreetMapBounds(streetZone);

  const left = mapX + door.leftX;
  const right = mapX + door.rightX;
  const springY = mapY + door.springY;
  const topY = mapY + door.topY;
  const cx = (left + right) / 2;
  const rx = (right - left) / 2;
  const ry = Math.max(2, springY - topY);

  // Outer stone-arch crown box ends strictly at springY, and inner semi-ellipse arch cutout
  // is strictly contained inside it — never overlaps the lower open doorway!
  ctx.save();
  ctx.beginPath();
  ctx.rect(left - 16, topY - 24, right - left + 32, springY - (topY - 24));
  ctx.moveTo(left, springY);
  ctx.ellipse(cx, springY, rx, ry, 0, Math.PI, 0, false);
  ctx.closePath();
  ctx.clip('evenodd');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(streetImg, mapX, mapY, mapW, mapH);
  ctx.restore();
}

// ============================================================================
// Medieval House Interior Artwork Cache & Scene Renderer
// ============================================================================
const houseImageCache: Partial<Record<HouseInteriorId, HTMLImageElement>> = {};
const houseImageReady: Partial<Record<HouseInteriorId, boolean>> = {};

function getHouseInteriorImage(houseId: HouseInteriorId): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const existing = houseImageCache[houseId];
  if (!existing) {
    const img = new Image();
    img.onload = () => {
      houseImageReady[houseId] = true;
    };
    img.src = HOUSE_INTERIOR_DEFS[houseId].imageUrl;
    houseImageCache[houseId] = img;
    if (img.complete && img.naturalWidth > 0) {
      houseImageReady[houseId] = true;
    }
    return houseImageReady[houseId] ? img : null;
  }
  return houseImageReady[houseId] ? existing : null;
}

// Exact symmetrical center between the 4 subterranean stone pillars
// (cx_img=690, cy_img=362, diameter_img=136 in 1376x768 => flush inside the 4 pillar gaps with crisp margins)
const BASEMENT_SIGIL_CENTER_LOCAL_X = 963;
const BASEMENT_SIGIL_CENTER_LOCAL_Y = 509;
const BASEMENT_SIGIL_DIAMETER_LOCAL = 190;
const BASEMENT_SIGIL_ENTER_RADIUS = 58;
const BASEMENT_SIGIL_EXIT_RADIUS = 68;

let basementSigilRedImg: HTMLImageElement | null = null;
let basementSigilRedReady = false;
let basementSigilPurpleImg: HTMLImageElement | null = null;
let basementSigilPurpleReady = false;

let ritualPurpleBlend = 0;
let ritualStandTimer = 0;
let ritualActive = false;
let ritualLastTime = -1;
let ritualGlitchTimer = 0;
let ritualGlitchPrevLow = false;
let ritualGlitchSoundCooldown = 0;

let houseLightCanvas: HTMLCanvasElement | null = null;
let houseLightCtx: CanvasRenderingContext2D | null = null;

function getHouseLightSurface(
  width: number,
  height: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  if (!houseLightCanvas) {
    houseLightCanvas = document.createElement('canvas');
    houseLightCtx = houseLightCanvas.getContext('2d');
  }
  if (!houseLightCanvas || !houseLightCtx) return null;
  const targetW = Math.max(1, Math.ceil(width));
  const targetH = Math.max(1, Math.ceil(height));
  if (houseLightCanvas.width !== targetW || houseLightCanvas.height !== targetH) {
    houseLightCanvas.width = targetW;
    houseLightCanvas.height = targetH;
  }
  return { canvas: houseLightCanvas, ctx: houseLightCtx };
}

function getBasementRitualSigilRedImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!basementSigilRedImg) {
    const img = new Image();
    img.onload = () => {
      basementSigilRedReady = true;
    };
    img.src = basementRitualSigilUrl;
    basementSigilRedImg = img;
  }
  return basementSigilRedReady ||
    (basementSigilRedImg.complete && basementSigilRedImg.naturalWidth > 0)
    ? basementSigilRedImg
    : null;
}

function getBasementRitualSigilPurpleImage(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!basementSigilPurpleImg) {
    const img = new Image();
    img.onload = () => {
      basementSigilPurpleReady = true;
    };
    img.src = basementRitualSigilPurpleUrl;
    basementSigilPurpleImg = img;
  }
  return basementSigilPurpleReady ||
    (basementSigilPurpleImg.complete && basementSigilPurpleImg.naturalWidth > 0)
    ? basementSigilPurpleImg
    : null;
}

function drawBasementRitualCircle(
  ctx: CanvasRenderingContext2D,
  mapX: number,
  mapY: number,
  player: PlayerState,
  time: number
): number {
  const redImg = getBasementRitualSigilRedImage();
  const purpleImg = getBasementRitualSigilPurpleImage();

  const cx = mapX + BASEMENT_SIGIL_CENTER_LOCAL_X * HOUSE_WORLD_SCALE;
  const cy = mapY + BASEMENT_SIGIL_CENTER_LOCAL_Y * HOUSE_WORLD_SCALE;
  const size = BASEMENT_SIGIL_DIAMETER_LOCAL * HOUSE_WORLD_SCALE;
  const dx = cx - size / 2;
  const dy = cy - size / 2;

  const rawDt = ritualLastTime < 0 ? 0.016 : time - ritualLastTime;
  const dt = rawDt > 0 && rawDt < 0.25 ? rawDt : 0.016;
  ritualLastTime = time;

  // Detect protagonist standing still in the middle of the ritual circle
  const distToCenter = Math.hypot(player.x - cx, player.y + 8 - cy);
  if (ritualActive) {
    if (distToCenter > BASEMENT_SIGIL_EXIT_RADIUS) {
      ritualActive = false;
      ritualStandTimer = 0;
    }
  } else if (distToCenter <= BASEMENT_SIGIL_ENTER_RADIUS) {
    if (!player.isMoving) {
      ritualStandTimer += dt;
      if (ritualStandTimer >= 0.14) {
        ritualActive = true;
      }
    } else {
      ritualStandTimer = Math.max(0, ritualStandTimer - dt * 0.6);
    }
  } else {
    ritualStandTimer = 0;
  }

  // Smooth red <-> purple transition
  if (ritualActive) {
    ritualPurpleBlend = Math.min(1, ritualPurpleBlend + dt / 0.85);
  } else {
    ritualPurpleBlend = Math.max(0, ritualPurpleBlend - dt / 0.95);
  }

  const eased = ritualPurpleBlend * ritualPurpleBlend * (3 - 2 * ritualPurpleBlend);
  const redWeight = 1 - eased;
  const purplePulse = 0.5 + 0.5 * Math.sin(time * 2.75);
  const redPulse = 0.5 + 0.5 * Math.sin(time * 1.4);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Subtle ground aura beneath the ritual circle (shifts smoothly from dark crimson to violet)
  const auraR = size * (0.58 + eased * (0.06 + purplePulse * 0.05));
  const aura = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, auraR);
  if (eased < 0.99) {
    aura.addColorStop(0, `rgba(68, 12, 16, ${0.24 * redWeight})`);
    aura.addColorStop(0.68, `rgba(42, 8, 12, ${0.14 * redWeight})`);
    aura.addColorStop(1, 'rgba(24, 6, 10, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Crimson Red Sigil Pass (fades out cleanly to 0 when fully purple)
  if (redImg && redWeight > 0.005) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.45 * redWeight;
    ctx.drawImage(redImg, dx, dy + 1, size, size);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.92 * redWeight;
    ctx.drawImage(redImg, dx, dy, size, size);

    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = (0.06 + redPulse * 0.05) * redWeight;
    ctx.drawImage(redImg, dx, dy, size, size);
    ctx.restore();
  }

  // 3. Mystic Purple Sigil Pass with smooth pulsing violet line glow
  if (purpleImg && eased > 0.005) {
    ctx.save();

    // Soft ambient violet floor bloom pulsing beneath the lines
    ctx.globalCompositeOperation = 'screen';
    const violetFloor = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.62);
    violetFloor.addColorStop(0, `rgba(168, 76, 255, ${(0.22 + purplePulse * 0.16) * eased})`);
    violetFloor.addColorStop(0.55, `rgba(124, 42, 224, ${(0.12 + purplePulse * 0.1) * eased})`);
    violetFloor.addColorStop(1, 'rgba(84, 22, 172, 0)');
    ctx.fillStyle = violetFloor;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Crisp dark ground definition so every purple rune reads sharply over the grey stone
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.36 * eased;
    ctx.drawImage(purpleImg, dx, dy + 1, size, size);

    // Primary sharp purple lines & runes
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.96 * eased;
    ctx.shadowColor = `rgba(166, 78, 255, ${(0.55 + purplePulse * 0.4) * eased})`;
    ctx.shadowBlur = (6 + purplePulse * 10) * eased;
    ctx.drawImage(purpleImg, dx, dy, size, size);

    // Pulsing violet glow directly along every rune, ring, spoke, hexagon & central spiral
    ctx.globalCompositeOperation = 'screen';
    ctx.shadowColor = `rgba(196, 120, 255, ${(0.72 + purplePulse * 0.28) * eased})`;
    ctx.shadowBlur = (9 + purplePulse * 11) * eased;
    ctx.globalAlpha = (0.24 + purplePulse * 0.34) * eased;
    ctx.drawImage(purpleImg, dx, dy, size, size);

    ctx.restore();
  }

  ctx.restore();
  return eased;
}

/**
 * Computes TV-scare-style erratic flashlight interference & abrupt power blackouts
 * whenever the protagonist stands on the basement ritual circle while it glows purple.
 */
function computeRitualFlashlightFactor(
  ritualPurpleIntensity: number,
  dt: number,
  isFlashlightOn: boolean
): number {
  if (ritualPurpleIntensity <= 0.16) {
    ritualGlitchTimer = 0;
    ritualGlitchPrevLow = false;
    ritualGlitchSoundCooldown = 0;
    return 1;
  }

  ritualGlitchTimer += dt;
  ritualGlitchSoundCooldown = Math.max(0, ritualGlitchSoundCooldown - dt);

  const t = ritualGlitchTimer;
  const cycle = t % 5.4;
  let rawFactor = 1;

  if (cycle < 1.35) {
    // Phase 1: Rapid chaotic TV-surge flicker wave
    const flashWave =
      Math.sin(t * 37.0 + 0.7) * 0.48 +
      Math.cos(t * 64.0 + 2.3) * 0.32 +
      Math.sin(t * 103.0) * 0.2;
    rawFactor = flashWave > 0.18 ? 0.95 : flashWave > -0.2 ? 0.14 : 0.0;
  } else if (cycle < 2.45) {
    // Phase 2: Complete dead cutoff ("parar de pegar"), with one faint desperate spark
    rawFactor = cycle > 1.92 && cycle < 2.02 ? 0.2 : 0.0;
  } else if (cycle < 3.45) {
    // Phase 3: Erratic sputtering comeback ("do nada começar a falhar")
    const surgeWave =
      Math.sin(t * 44.0) * 0.45 +
      Math.sin(t * 73.5 + 1.1) * 0.35 +
      Math.cos(t * 119.0) * 0.2;
    rawFactor = surgeWave > 0.14 ? 0.94 : surgeWave > -0.24 ? 0.16 : 0.0;
  } else if (cycle < 4.15) {
    // Phase 4: Brief tense false stability with strained tremor
    rawFactor = 0.84 + Math.sin(t * 29.0) * 0.08;
  } else if (cycle < 4.75) {
    // Phase 5: Sudden sharp stutter burst
    const stutter = Math.sin(t * 58.0 + 0.4) * 0.55 + Math.cos(t * 97.0) * 0.45;
    rawFactor = stutter > 0.12 ? 0.92 : stutter > -0.2 ? 0.1 : 0.0;
  } else {
    // Phase 6: Abrupt blackout drop before repeating
    rawFactor = 0.0;
  }

  // Ramp interference smoothly from normal -> full malfunction as pentagram turns purple
  const strength = Math.min(1, (ritualPurpleIntensity - 0.16) / 0.34);
  const factor = 1 - strength + rawFactor * strength;

  const isLowNow = factor <= 0.18;
  if (isFlashlightOn && isLowNow !== ritualGlitchPrevLow && ritualGlitchSoundCooldown <= 0) {
    soundEngine.playFlashlightGlitch(isLowNow);
    ritualGlitchSoundCooldown = isLowNow ? 0.32 : 0.28;
  }
  ritualGlitchPrevLow = isLowNow;

  return Math.max(0, Math.min(1, factor));
}

function drawHouseFlashlightBeam(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  facingX: number,
  facingY: number,
  isDarkInterior: boolean,
  intensityFactor = 1
): void {
  if (intensityFactor <= 0.015) return;

  const dirLen = Math.hypot(facingX, facingY) || 1;
  const fx = facingX / dirLen;
  const fy = facingY / dirLen;
  const angle = Math.atan2(fy, fx);
  const beamLen = (isDarkInterior ? 250 : 165) * (0.72 + 0.28 * intensityFactor);
  const spread = isDarkInterior ? 0.39 : 0.34;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Bright warm focal glow right at the handheld flashlight lens
  const tipR = isDarkInterior ? 18 : 13;
  const tipGlow = ctx.createRadialGradient(tipX, tipY, 0.5, tipX, tipY, tipR);
  tipGlow.addColorStop(
    0,
    `rgba(255, 244, 208, ${(isDarkInterior ? 0.88 : 0.62) * intensityFactor})`
  );
  tipGlow.addColorStop(
    0.48,
    `rgba(242, 214, 152, ${(isDarkInterior ? 0.36 : 0.22) * intensityFactor})`
  );
  tipGlow.addColorStop(1, 'rgba(210, 180, 120, 0)');
  ctx.fillStyle = tipGlow;
  ctx.beginPath();
  ctx.arc(tipX, tipY, tipR, 0, Math.PI * 2);
  ctx.fill();

  // Directional volumetric flashlight cone
  const beamGrad = ctx.createRadialGradient(tipX, tipY, 3, tipX, tipY, beamLen);
  beamGrad.addColorStop(
    0,
    `rgba(248, 226, 174, ${(isDarkInterior ? 0.44 : 0.24) * intensityFactor})`
  );
  beamGrad.addColorStop(
    0.45,
    `rgba(228, 202, 148, ${(isDarkInterior ? 0.2 : 0.1) * intensityFactor})`
  );
  beamGrad.addColorStop(1, 'rgba(200, 175, 130, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.arc(tipX, tipY, beamLen, angle - spread, angle + spread);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function preloadHouseInteriorAssets(): void {
  if (typeof Image === 'undefined') return;
  getChimneySmokeFrames();
  getBasementRitualSigilRedImage();
  getBasementRitualSigilPurpleImage();
  preloadBasementRuneAssets();
  const ids: HouseInteriorId[] = [
    'house_west_1',
    'house_west_1_f2',
    'house_west_2',
    'house_west_3',
    'house_west_3_f2',
    'house_west_4',
    'house_east_1',
    'house_east_manor_f1',
    'house_east_manor_f2',
    'house_east_manor_basement',
  ];
  for (const id of ids) {
    getHouseInteriorImage(id);
  }
}

function drawHearthLighting(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  width: number,
  glowRadius: number,
  hasKettle: boolean,
  time: number
): void {
  ctx.save();

  const flicker =
    0.88 +
    0.08 * Math.sin(time * 9.8) +
    0.04 * Math.sin(time * 21.4 + 1.1) +
    0.025 * Math.sin(time * 33.7 + 0.4);

  // 1. Soft inner firebox glow pulsing naturally over the painted pixel-art flames (no harsh overlays)
  ctx.globalCompositeOperation = 'screen';
  const coreX = fx + Math.sin(time * 12.6) * 1.1;
  const coreY = fy - (hasKettle ? 1 : 3) + Math.sin(time * 16.2 + 0.7) * 0.9;
  const coreR = Math.max(18, width * 0.48) * flicker;
  const coreGrad = ctx.createRadialGradient(coreX, coreY, 1, coreX, coreY, coreR);
  coreGrad.addColorStop(0, `rgba(255, 232, 152, ${0.34 * flicker})`);
  coreGrad.addColorStop(0.45, `rgba(255, 162, 58, ${0.2 * flicker})`);
  coreGrad.addColorStop(1, 'rgba(220, 88, 18, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(coreX, coreY, coreR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Warm flickering hearth firelight spill across the stone hearth and wooden floorboards
  const r = glowRadius * flicker;
  const g = ctx.createRadialGradient(fx, fy + 18, 6, fx, fy + 26, r);
  g.addColorStop(0, 'rgba(255, 214, 122, 0.36)');
  g.addColorStop(0.38, 'rgba(255, 146, 48, 0.21)');
  g.addColorStop(0.75, 'rgba(218, 92, 22, 0.08)');
  g.addColorStop(1, 'rgba(180, 66, 14, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 28, r * 1.08, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Delicate simmering steam wisps rising softly from the hanging kettle (Chalé da Chaminé)
  if (hasKettle) {
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) {
      const s = (time * 0.44 + i * 0.33) % 1;
      const sx = fx - 2 + i * 2 + Math.sin(time * 2.4 + i * 2.1) * 2.8;
      const sy = fy - 12 - s * 14;
      const sAlpha = Math.sin(s * Math.PI) * 0.22;
      const steamGrad = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, 4.5);
      steamGrad.addColorStop(0, `rgba(236, 240, 236, ${sAlpha})`);
      steamGrad.addColorStop(1, 'rgba(236, 240, 236, 0)');
      ctx.fillStyle = steamGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawInteriorLights(
  ctx: CanvasRenderingContext2D,
  mapX: number,
  mapY: number,
  houseId: HouseInteriorId,
  time: number
): void {
  const def = HOUSE_INTERIOR_DEFS[houseId];
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (let i = 0; i < def.lights.length; i++) {
    const l = def.lights[i];
    const wx = mapX + l.localX * HOUSE_WORLD_SCALE;
    const wy = mapY + l.localY * HOUSE_WORLD_SCALE;
    const speed =
      l.kind === 'torch'
        ? 12.2
        : l.kind === 'candle'
          ? 9.2
          : l.kind === 'moonlight'
            ? 2.2
            : 5.2;
    const flicker =
      l.kind === 'moonlight'
        ? 0.96 + 0.04 * Math.sin(time * speed + i * 1.7)
        : 0.88 +
          0.09 * Math.sin(time * speed + i * 2.3) +
          0.03 * Math.sin(time * speed * 1.9 + i * 1.1);

    const r = l.radius * HOUSE_WORLD_SCALE * flicker;
    const halo = ctx.createRadialGradient(wx, wy, 2, wx, wy, r);
    if (l.kind === 'moonlight') {
      halo.addColorStop(0, `rgba(164, 204, 255, ${l.alpha})`);
      halo.addColorStop(0.5, `rgba(116, 162, 224, ${l.alpha * 0.48})`);
      halo.addColorStop(1, 'rgba(84, 122, 184, 0)');
    } else if (l.kind === 'vials') {
      halo.addColorStop(0, `rgba(255, 232, 134, ${l.alpha})`);
      halo.addColorStop(0.5, `rgba(255, 184, 68, ${l.alpha * 0.55})`);
      halo.addColorStop(1, 'rgba(255, 148, 36, 0)');
    } else {
      halo.addColorStop(0, `rgba(255, 236, 154, ${l.alpha})`);
      halo.addColorStop(0.45, `rgba(255, 168, 56, ${l.alpha * 0.5})`);
      halo.addColorStop(1, 'rgba(255, 114, 24, 0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(wx, wy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

let cachedHouseVigCtx: CanvasRenderingContext2D | null = null;
let cachedHouseVigW = 0;
let cachedHouseVigH = 0;
let cachedHouseVigGrad: CanvasGradient | null = null;

function getHouseVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): CanvasGradient {
  if (
    !cachedHouseVigGrad ||
    cachedHouseVigCtx !== ctx ||
    cachedHouseVigW !== width ||
    cachedHouseVigH !== height
  ) {
    cachedHouseVigCtx = ctx;
    cachedHouseVigW = width;
    cachedHouseVigH = height;
    const g = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.42,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.86
    );
    g.addColorStop(0, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1, 'rgba(6, 5, 8, 0.34)');
    cachedHouseVigGrad = g;
  }
  return cachedHouseVigGrad;
}

export function renderHouseInteriorScene(
  houseId: HouseInteriorId,
  params: PlazaRenderParams,
  houseTransition?: HouseDoorTransitionState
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
    keyBindings,
    deps,
  } = params;

  const def = HOUSE_INTERIOR_DEFS[houseId];
  const origin = HOUSE_WORLD_ORIGINS[houseId];
  const { w: mapW, h: mapH } = getHouseSize(houseId);
  const mapX = origin.mapX;
  const mapY = origin.mapY;

  ctx.fillStyle = '#070609';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  // 1. Crisp Pixel-Art Medieval House Interior Plate
  const houseImg = getHouseInteriorImage(houseId);
  if (houseImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(houseImg, mapX, mapY, mapW, mapH);
    ctx.restore();
  } else {
    ctx.fillStyle = '#3d2a1c';
    ctx.fillRect(mapX + 88, mapY + 72, mapW - 176, mapH - 144);
  }

  // 1b. Interactive Runic Ritual Circle, Decipherable Purple Floor Runes & Researcher's Cassette Prop
  let ritualPurpleIntensity = 0;
  let flashlightFlickerFactor = 1;
  if (houseId === 'house_east_manor_basement') {
    const prevRitualTime = ritualLastTime;
    ritualPurpleIntensity = drawBasementRitualCircle(ctx, mapX, mapY, player, time);
    const rawStep = prevRitualTime < 0 ? 0.016 : time - prevRitualTime;
    const stepDt = rawStep > 0 && rawStep < 0.25 ? rawStep : 0.016;
    flashlightFlickerFactor = computeRitualFlashlightFactor(
      ritualPurpleIntensity,
      stepDt,
      progress.flashlightOn
    );
    drawBasementFloorRunes(ctx, mapX, mapY, time);
  } else {
    ritualActive = false;
    ritualStandTimer = 0;
    ritualPurpleBlend = 0;
    ritualLastTime = -1;
    ritualGlitchTimer = 0;
    ritualGlitchPrevLow = false;
    ritualGlitchSoundCooldown = 0;
  }

  // 2. Subtle Pulsing Golden Exit Chevron near the South Exit Doorway (ground floors only)
  if (!houseTransition?.active && def.exitTriggerLocalY !== undefined) {
    const doorCenterX = mapX + (def.exitDoorLocalX ?? mapW / 2) * HOUSE_WORLD_SCALE;
    const doorThresholdY = mapY + def.walkBounds.maxY * HOUSE_WORLD_SCALE + 10;
    const distToExit = Math.hypot(player.x - doorCenterX, player.y - doorThresholdY);
    if (distToExit < 104) {
      const prox = Math.max(0, Math.min(1, 1 - distToExit / 104));
      const drift = Math.sin(time * 5.6) * 2.2;
      const cx = doorCenterX;
      const cy = doorThresholdY + 6 + drift;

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
  }

  // 2b. Subtle Pulsing Golden Directional Chevrons beside Staircases (2nd floor & basement)
  const stairLinks = getHouseStairLinks(houseId);
  if (!houseTransition?.active && stairLinks.length > 0) {
    for (const stair of stairLinks) {
      const stairX = mapX + stair.chevronLocalX * HOUSE_WORLD_SCALE;
      const stairY = mapY + stair.chevronLocalY * HOUSE_WORLD_SCALE;
      const distToStairs = Math.hypot(player.x - stairX, player.y - stairY);
      if (distToStairs < 136) {
        const prox = Math.max(0, Math.min(1, 1 - distToStairs / 136));
        const drift = Math.sin(time * 5.6) * 2.4;
        const dir = stair.chevronDir;
        const cx = stairX + (dir === 'right' ? drift : dir === 'left' ? -drift : 0);
        const cy = stairY + (dir === 'down' ? drift : dir === 'up' ? -drift : 0);

        ctx.save();
        ctx.beginPath();
        if (dir === 'up') {
          ctx.moveTo(cx - 7, cy + 4);
          ctx.lineTo(cx, cy - 4);
          ctx.lineTo(cx + 7, cy + 4);
        } else if (dir === 'down') {
          ctx.moveTo(cx - 7, cy - 4);
          ctx.lineTo(cx, cy + 4);
          ctx.lineTo(cx + 7, cy - 4);
        } else if (dir === 'right') {
          ctx.moveTo(cx - 4, cy - 7);
          ctx.lineTo(cx + 4, cy);
          ctx.lineTo(cx - 4, cy + 7);
        } else {
          ctx.moveTo(cx + 4, cy - 7);
          ctx.lineTo(cx - 4, cy);
          ctx.lineTo(cx + 4, cy + 7);
        }
        ctx.strokeStyle = `rgba(255, 224, 136, ${(0.38 + 0.54 * prox) * (0.76 + 0.24 * Math.sin(time * 5.2))})`;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 3. Y-Sorted Live Protagonist, Pixel-Exact Ruined Study Props & 2.5D Pillar/Wall Occluders
  type DrawItem = { sortY: number; draw: () => void };
  const items: DrawItem[] = [];

  if (houseId === 'house_east_manor_basement') {
    items.push(...getBasementStudyYSortedProps(ctx, mapX, mapY, time));
  }

  if (houseImg) {
    for (const occ of def.occluders) {
      items.push({
        sortY: mapY + occ.sortLocalY * HOUSE_WORLD_SCALE,
        draw: () => {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(
            mapX + occ.localPoly[0][0] * HOUSE_WORLD_SCALE,
            mapY + occ.localPoly[0][1] * HOUSE_WORLD_SCALE
          );
          for (let i = 1; i < occ.localPoly.length; i++) {
            ctx.lineTo(
              mapX + occ.localPoly[i][0] * HOUSE_WORLD_SCALE,
              mapY + occ.localPoly[i][1] * HOUSE_WORLD_SCALE
            );
          }
          ctx.closePath();
          ctx.clip();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(houseImg, mapX, mapY, mapW, mapH);
          ctx.restore();
        },
      });
    }
  }

  // Protagonist scaled uniformly at 1.5x anchored at feet so hero stays proportional across every house
  // without ever altering map scale, aspect ratio, or camera zoom.
  const HERO_INTERIOR_SCALE = 1.5;
  let stairHeroAlpha = 1;
  let stairStepOffsetY = 0;
  let stairShadowAlpha = 0.44;
  if (houseTransition?.active && houseTransition.direction === 'stairs') {
    const st = houseTransition.timer;
    const fromStairs = getHouseStairLinks(houseTransition.houseId);
    const activeStair =
      (houseTransition.targetHouseId
        ? fromStairs.find((s) => s.targetHouseId === houseTransition.targetHouseId)
        : undefined) ?? fromStairs[0];
    const isDescending = activeStair?.direction === 'down';
    const isHorizontalFlight = Math.abs(activeStair?.walkFacingX ?? 0) > 0.5;

    if (st < 1.05) {
      const p = Math.max(0, Math.min(1, st / 1.05));
      const smoothP = p * p * (3 - 2 * p);
      // 5 deliberate stair treads with gentle knee-dip rhythm
      const treadBob = Math.abs(Math.sin(p * Math.PI * 5));
      if (isDescending) {
        stairStepOffsetY = (isHorizontalFlight ? smoothP * 22 : smoothP * 6) + treadBob * 2.1;
        stairShadowAlpha = Math.max(0.14, 0.44 * (1 - smoothP * 0.65));
      } else {
        stairStepOffsetY = -(isHorizontalFlight ? smoothP * 10 : smoothP * 5) - treadBob * 1.8;
      }
      if (st >= 0.56) {
        const fadeU = Math.min(1, (st - 0.56) / 0.49);
        stairHeroAlpha = Math.max(0.22, 1 - fadeU * fadeU * 0.78);
      }
    } else if (st < 1.15) {
      stairHeroAlpha = 0.22;
    } else if (st < 2.0) {
      const p = Math.max(0, Math.min(1, (st - 1.15) / 0.85));
      const rem = 1 - (1 - Math.pow(1 - p, 2.1));
      const treadBob = Math.abs(Math.sin(p * Math.PI * 3)) * rem;
      if (isDescending) {
        // Gently finishes stepping off the final lower treads onto flat floor
        stairStepOffsetY = -rem * (isHorizontalFlight ? 6 : 3) + treadBob * 1.8;
      } else {
        // Gently rises up off the top step onto the destination floor
        stairStepOffsetY = rem * (isHorizontalFlight ? 10 : 4) - treadBob * 1.6;
      }
      stairHeroAlpha = Math.min(1, 0.34 + (p / 0.38) * 0.66);
      stairShadowAlpha = 0.24 + 0.2 * Math.min(1, p * 1.6);
    }
  }
  items.push({
    sortY: player.y + 10,
    draw: () => {
      const footY = player.y + 10 + stairStepOffsetY;
      ctx.save();
      ctx.globalAlpha = stairHeroAlpha;
      ctx.translate(player.x, footY);
      ctx.scale(HERO_INTERIOR_SCALE, HERO_INTERIOR_SCALE);
      ctx.translate(-player.x, -(player.y + 10));
      ctx.fillStyle = `rgba(18, 11, 7, ${stairShadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 10, 10.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
      ctx.restore();
    },
  });

  items.sort((a, b) => a.sortY - b.sortY);
  for (const item of items) {
    item.draw();
  }

  // 4. Warm Flickering Hearth Firelight, Subtle Kettle Steam & Interior Torch/Candle/Moonlight Glows
  if (def.hearth) {
    drawHearthLighting(
      ctx,
      mapX + def.hearth.localX * HOUSE_WORLD_SCALE,
      mapY + def.hearth.localY * HOUSE_WORLD_SCALE,
      def.hearth.width * HOUSE_WORLD_SCALE,
      def.hearth.glowRadius * HOUSE_WORLD_SCALE,
      Boolean(def.hearth.hasKettle),
      time
    );
  }
  drawInteriorLights(ctx, mapX, mapY, houseId, time);

  // 4b. Functional Handheld Flashlight Beam (100% active in Haunted Manor & dark interiors, and visible whenever switched on)
  const isDarkInterior = def.ambientMood === 'abandoned' || def.ambientMood === 'basement';
  const heroFootY = player.y + 10 + stairStepOffsetY;
  const flashPose = getFlashlightPose(player, time);
  const flashTipX = player.x + (flashPose.tipX - player.x) * HERO_INTERIOR_SCALE;
  const flashTipY = heroFootY + (flashPose.tipY - (player.y + 10)) * HERO_INTERIOR_SCALE;

  if (progress.flashlightOn && flashlightFlickerFactor > 0.015) {
    drawHouseFlashlightBeam(
      ctx,
      flashTipX,
      flashTipY,
      player.facingX,
      player.facingY,
      isDarkInterior,
      flashlightFlickerFactor
    );
  }

  // 4c. Atmospheric Drifting Dust Motes inside the Massive Abandoned Manor & Cellar
  if (isDarkInterior) {
    ctx.save();
    const moteCount = mapW > 1200 ? 34 : 14;
    for (let i = 0; i < moteCount; i++) {
      const mx =
        mapX +
        140 +
        ((i * 137 + time * (4.5 + (i % 4) * 1.4)) % Math.max(120, mapW - 280));
      const my =
        mapY +
        190 +
        ((i * 89) % Math.max(120, mapH - 340)) +
        Math.sin(time * 0.95 + i * 1.9) * 11;
      const alpha = 0.12 + 0.14 * Math.sin(time * 1.6 + i * 2.1);
      ctx.fillStyle =
        def.ambientMood === 'basement'
          ? `rgba(214, 198, 168, ${Math.max(0.04, alpha)})`
          : `rgba(188, 210, 238, ${Math.max(0.04, alpha)})`;
      ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
    }
    ctx.restore();
  }

  // 5. Native World-Space Interact Cue (drawn before darkness in cozy rooms; after darkness in dark rooms)
  if (!isDarkInterior && nearestInteractable && !houseTransition?.active) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  ctx.restore();

  // 5b. Atmospheric Dark-Room Shadow Overlay & Dynamic Flashlight Carve (Haunted Manor F1, F2, Basement & dark rooms)
  if (isDarkInterior) {
    const surface = getHouseLightSurface(width, height);
    if (surface) {
      const { canvas: lCanvas, ctx: lCtx } = surface;
      lCtx.setTransform(1, 0, 0, 1, 0, 0);
      lCtx.clearRect(0, 0, width, height);
      lCtx.fillStyle =
        def.ambientMood === 'basement' ? 'rgba(4, 5, 11, 0.68)' : 'rgba(5, 7, 13, 0.54)';
      lCtx.fillRect(0, 0, width, height);

      lCtx.save();
      lCtx.translate(width / 2, height / 2);
      lCtx.scale(zoom, zoom);
      lCtx.translate(-cameraX, -cameraY);
      lCtx.globalCompositeOperation = 'destination-out';

      const effectiveFlash = progress.flashlightOn ? flashlightFlickerFactor : 0;

      // Soft personal awareness aura around the protagonist (contracts when flashlight dies or flickers)
      const sightR = 165 + 70 * effectiveFlash;
      const sightGrad = lCtx.createRadialGradient(
        player.x,
        player.y - 6,
        16,
        player.x,
        player.y - 6,
        sightR
      );
      sightGrad.addColorStop(0, `rgba(0, 0, 0, ${0.78 + 0.16 * effectiveFlash})`);
      sightGrad.addColorStop(0.5, `rgba(0, 0, 0, ${0.42 + 0.2 * effectiveFlash})`);
      sightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lCtx.fillStyle = sightGrad;
      lCtx.beginPath();
      lCtx.arc(player.x, player.y - 6, sightR, 0, Math.PI * 2);
      lCtx.fill();

      // Directional flashlight cone carving straight through haunted-manor darkness
      if (effectiveFlash > 0.015) {
        const dirLen = Math.hypot(player.facingX, player.facingY) || 1;
        const fx = player.facingX / dirLen;
        const fy = player.facingY / dirLen;
        const angle = Math.atan2(fy, fx);
        const coneLen = 325 * (0.7 + 0.3 * effectiveFlash);
        const spread = 0.43;

        const coneCarve = lCtx.createRadialGradient(
          flashTipX,
          flashTipY,
          4,
          flashTipX,
          flashTipY,
          coneLen
        );
        coneCarve.addColorStop(0, `rgba(0, 0, 0, ${0.98 * effectiveFlash})`);
        coneCarve.addColorStop(0.55, `rgba(0, 0, 0, ${0.78 * effectiveFlash})`);
        coneCarve.addColorStop(0.85, `rgba(0, 0, 0, ${0.32 * effectiveFlash})`);
        coneCarve.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lCtx.fillStyle = coneCarve;
        lCtx.beginPath();
        lCtx.moveTo(flashTipX, flashTipY);
        lCtx.arc(flashTipX, flashTipY, coneLen, angle - spread, angle + spread);
        lCtx.closePath();
        lCtx.fill();
      }

      // Interior torches & moonlight windows naturally illuminate surrounding stone/wood
      for (const l of def.lights) {
        const lx = mapX + l.localX * HOUSE_WORLD_SCALE;
        const ly = mapY + l.localY * HOUSE_WORLD_SCALE;
        const lr = l.radius * HOUSE_WORLD_SCALE * 1.18;
        const lGrad = lCtx.createRadialGradient(lx, ly, 8, lx, ly, lr);
        lGrad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
        lGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.44)');
        lGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lCtx.fillStyle = lGrad;
        lCtx.beginPath();
        lCtx.arc(lx, ly, lr, 0, Math.PI * 2);
        lCtx.fill();
      }

      // Basement ritual circle softly carves visibility around the 4 pillars (brighter when pulsing purple)
      if (houseId === 'house_east_manor_basement') {
        const scx = mapX + BASEMENT_SIGIL_CENTER_LOCAL_X * HOUSE_WORLD_SCALE;
        const scy = mapY + BASEMENT_SIGIL_CENTER_LOCAL_Y * HOUSE_WORLD_SCALE;
        const sigilCarveR =
          (135 + ritualPurpleIntensity * (45 + 16 * Math.sin(time * 2.75))) * HOUSE_WORLD_SCALE;
        const sGrad = lCtx.createRadialGradient(scx, scy, 12, scx, scy, sigilCarveR);
        sGrad.addColorStop(0, `rgba(0, 0, 0, ${0.58 + ritualPurpleIntensity * 0.36})`);
        sGrad.addColorStop(0.65, `rgba(0, 0, 0, ${0.26 + ritualPurpleIntensity * 0.24})`);
        sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lCtx.fillStyle = sGrad;
        lCtx.beginPath();
        lCtx.arc(scx, scy, sigilCarveR, 0, Math.PI * 2);
        lCtx.fill();

        // Subtle ambient readability over the purple floor inscriptions in the ruined west study
        const runePools: ReadonlyArray<readonly [number, number, number]> = [
          [298, 382, 92],
          [392, 617, 118],
          [564, 740, 122],
        ];
        for (const [rx, ry, rr] of runePools) {
          const rwx = mapX + rx * HOUSE_WORLD_SCALE;
          const rwy = mapY + ry * HOUSE_WORLD_SCALE;
          const rrad = rr * HOUSE_WORLD_SCALE;
          const rGrad = lCtx.createRadialGradient(rwx, rwy, 6, rwx, rwy, rrad);
          rGrad.addColorStop(0, 'rgba(0, 0, 0, 0.36)');
          rGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.16)');
          rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          lCtx.fillStyle = rGrad;
          lCtx.beginPath();
          lCtx.arc(rwx, rwy, rrad, 0, Math.PI * 2);
          lCtx.fill();
        }
      }

      lCtx.restore();
      if (lCanvas.width > 0 && lCanvas.height > 0) {
        ctx.drawImage(lCanvas, 0, 0);
      }
    }

    // Draw crisp interact cue above dark-room shadow overlay so prompts always remain clear
    if (nearestInteractable && !houseTransition?.active) {
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-cameraX, -cameraY);
      deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
      ctx.restore();
    }
  }

  // 6. Interior Vignette
  ctx.fillStyle = getHouseVignette(ctx, width, height);
  ctx.fillRect(0, 0, width, height);
}

/** Smooth warm-dark screen fade synchronized with stepping through an open medieval house door or stairs */
export function drawHouseDoorTransitionOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  houseTransition?: HouseDoorTransitionState
): void {
  if (!houseTransition?.active) return;

  let alpha = 0;
  const t = houseTransition.timer;

  if (houseTransition.direction === 'stairs') {
    // Unhurried smoothstep crossfade: clear visible stair descent/climb (0..0.56), silky fade (0.56..1.05),
    // brief calm breath at floor swap (1.05..1.15), gentle lift while stepping onto destination floor (1.15..1.68)
    if (t >= 0.56 && t < 1.05) {
      const u = Math.min(1, (t - 0.56) / 0.49);
      alpha = u * u * (3 - 2 * u);
    } else if (t >= 1.05 && t < 1.15) {
      alpha = 1;
    } else if (t >= 1.15 && t < 1.68) {
      const u = Math.min(1, (t - 1.15) / 0.53);
      alpha = 1 - u * u * (3 - 2 * u);
    }
  } else if (houseTransition.direction === 'enter') {
    // 0..0.42: opening door clearly visible (alpha=0)
    // 0.42..0.72: walking inside & fading to warm dark
    // 0.72..0.98: stepping into interior & lifting fade
    if (t >= 0.48 && t < 0.72) {
      alpha = Math.min(1, (t - 0.48) / 0.24);
    } else if (t >= 0.72 && t < 0.98) {
      alpha = Math.max(0, 1 - (t - 0.72) / 0.22);
    }
  } else {
    // Exit: 0..0.22 step into door & fade; 0.22..0.48 step onto street & lift fade
    if (t < 0.22) {
      alpha = Math.min(1, t / 0.2);
    } else if (t < 0.48) {
      alpha = Math.max(0, 1 - (t - 0.22) / 0.2);
    }
  }

  if (alpha <= 0.005) return;
  ctx.save();
  ctx.fillStyle = `rgba(9, 7, 10, ${alpha})`;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
