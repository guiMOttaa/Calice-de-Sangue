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
import { HouseDoorTransitionState, HouseInteriorId, Interactable } from './types';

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

export function preloadHouseInteriorAssets(): void {
  if (typeof Image === 'undefined') return;
  getChimneySmokeFrames();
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

  // 3. Y-Sorted Live Protagonist & Tight Form-Fitting 2.5D Furniture/Doorway Silhouette Occluders
  type DrawItem = { sortY: number; draw: () => void };
  const items: DrawItem[] = [];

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

  // 4b. Atmospheric Drifting Dust Motes inside the Massive Abandoned Manor & Cellar
  if (def.ambientMood === 'abandoned' || def.ambientMood === 'basement') {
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

  // 5. Native World-Space Interact Cue (keyboard key or controller button symbol)
  if (nearestInteractable && !houseTransition?.active) {
    deps.drawInteractCue(ctx, nearestInteractable, null, time, keyBindings);
  }

  ctx.restore();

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
