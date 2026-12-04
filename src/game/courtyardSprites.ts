/**
 * High-detail fine-pixel Royal Guard character renderer for the Castle Training Courtyard.
 * Crafted at 1:1 courtyard pixel resolution with warm golden-hour rim lighting,
 * warm umber outlines (#1b1311), articulated combat stances, billowing royal capes,
 * kite shields, full-length longswords, recurve bows, and slender halberds so guards
 * integrate seamlessly alongside the castle's stonework, dummies, and armor statues.
 */

export type GuardFacing = 'left' | 'right';

export interface GuardPalette {
  outline: string;
  steelHi: string;
  steelMid: string;
  steelDark: string;
  steelDeep: string;
  blueHi: string;
  blueMid: string;
  blueDark: string;
  goldHi: string;
  goldMid: string;
  goldDark: string;
  plumeHi: string;
  plumeMid: string;
  plumeDark: string;
  leatherHi: string;
  leatherMid: string;
  leatherDark: string;
  skinHi: string;
  skinDark: string;
  bladeHi: string;
  bladeMid: string;
  bladeDark: string;
}

const ROYAL_GUARD_PALETTE: GuardPalette = {
  outline: '#1a1210',
  steelHi: '#f6ebd6', // Warm courtyard sunlight highlight on polished steel
  steelMid: '#bfc6d0',
  steelDark: '#737b8a',
  steelDeep: '#404552',
  blueHi: '#4276d1',
  blueMid: '#254fa0',
  blueDark: '#163168',
  goldHi: '#f7d56b',
  goldMid: '#d6a438',
  goldDark: '#8c611c',
  plumeHi: '#5a94f0',
  plumeMid: '#2a5cc2',
  plumeDark: '#173678',
  leatherHi: '#8c5d37',
  leatherMid: '#5e3b21',
  leatherDark: '#382213',
  skinHi: '#e3bfa0',
  skinDark: '#ad8464',
  bladeHi: '#fffdf4',
  bladeMid: '#d5dde8',
  bladeDark: '#7f8a9c',
};

const OFFICER_GUARD_PALETTE: GuardPalette = {
  ...ROYAL_GUARD_PALETTE,
  plumeHi: '#e85d63',
  plumeMid: '#b5303a',
  plumeDark: '#6e1922',
  blueHi: '#3968bf',
  blueMid: '#21458c',
  blueDark: '#132a59',
};

function pxRect(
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

/** Outlined pixel-crisp segment for swords, halberds, and bows */
function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  fillColor: string,
  outlineColor?: string,
  highlightColor?: string
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angle);

  if (outlineColor) {
    ctx.fillStyle = outlineColor;
    ctx.fillRect(-1, -thickness / 2 - 1, len + 2, thickness + 2);
  }
  ctx.fillStyle = fillColor;
  ctx.fillRect(0, -thickness / 2, len, thickness);

  if (highlightColor && thickness >= 2) {
    ctx.fillStyle = highlightColor;
    ctx.fillRect(0.5, -thickness / 2, Math.max(1, len - 1), 1);
  }
  ctx.restore();
}

/** Grounded warm courtyard shadow matching the barrels & dummies in the artwork */
export function drawGroundedGuardShadow(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  spread = 1
): void {
  ctx.save();
  // Outer warm ambient occlusion
  ctx.fillStyle = 'rgba(34, 21, 12, 0.24)';
  ctx.beginPath();
  ctx.ellipse(footX - 1.5, footY + 2.5, 13.5 * spread, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tight crisp contact shadow right under boots
  ctx.fillStyle = 'rgba(20, 12, 8, 0.46)';
  ctx.beginPath();
  ctx.ellipse(footX, footY + 1.5, 9.8 * spread, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw the knight's flowing royal blue cape behind the body */
function drawRoyalCape(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  billow: number,
  leanX: number,
  bobY: number
): void {
  ctx.save();
  const topX = -4 + leanX * 0.5;
  const topY = -28 + bobY;
  const tailX = -11 - billow * 4.5 + leanX * 0.25;
  const tailY = -6 + bobY * 0.5 - billow * 1.4;

  // Outline silhouette
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.moveTo(topX - 1, topY - 1);
  ctx.lineTo(topX + 5, topY);
  ctx.lineTo(topX + 3, tailY + 2);
  ctx.lineTo(tailX - 2, tailY + 1);
  ctx.quadraticCurveTo(tailX - 1, (topY + tailY) / 2, topX - 1, topY - 1);
  ctx.closePath();
  ctx.fill();

  // Deep royal sapphire cape body
  ctx.fillStyle = p.blueDark;
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(topX + 4, topY + 1);
  ctx.lineTo(topX + 2, tailY + 1);
  ctx.lineTo(tailX, tailY);
  ctx.quadraticCurveTo(tailX + 1, (topY + tailY) / 2, topX, topY);
  ctx.closePath();
  ctx.fill();

  // Mid sapphire fold highlight
  ctx.fillStyle = p.blueMid;
  ctx.beginPath();
  ctx.moveTo(topX, topY + 1);
  ctx.lineTo(topX + 2.5, topY + 2);
  ctx.lineTo(tailX + 4.5, tailY - 1);
  ctx.lineTo(tailX + 1.5, tailY - 1.5);
  ctx.closePath();
  ctx.fill();

  // Gold embroidered cape hem
  ctx.strokeStyle = p.goldMid;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(tailX + 0.5, tailY - 0.5);
  ctx.lineTo(topX + 1.5, tailY + 0.5);
  ctx.stroke();

  ctx.restore();
}

/** Articulated armored legs + leather boots in stance or lunge */
function drawArmoredLegs(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  stanceSpread: number,
  kneeDip: number
): void {
  const backFootX = -4.5 - stanceSpread * 2.5;
  const frontFootX = 4.5 + stanceSpread * 3.0;
  const hipY = -13 + kneeDip;

  const drawLeg = (hipX: number, footX: number, isFront: boolean) => {
    const midX = (hipX + footX) * 0.5 + (isFront ? 1.2 : -0.5);
    const midY = (hipY - 1) * 0.5;

    // Upper armored cuisse / mail thigh
    drawPixelLine(
      ctx,
      hipX,
      hipY,
      midX,
      midY,
      4.5,
      isFront ? p.steelDark : p.steelDeep,
      p.outline
    );
    // Lower shin greave
    drawPixelLine(
      ctx,
      midX,
      midY,
      footX,
      -2.5,
      4.2,
      isFront ? p.steelMid : p.steelDark,
      p.outline,
      isFront ? p.steelHi : undefined
    );
    // Armored knee cop highlight
    pxRect(ctx, midX - 1.5, midY - 1.5, 3, 2.5, isFront ? p.steelHi : p.steelMid);

    // Armored sabaton / leather boot
    pxRect(ctx, footX - 3, -3.5, 7, 4.5, p.outline);
    pxRect(ctx, footX - 2, -2.5, 5, 2.5, isFront ? p.leatherHi : p.leatherMid);
    pxRect(ctx, footX + 1, -2.5, 2, 1.2, isFront ? p.steelMid : p.steelDark);
  };

  drawLeg(-2, backFootX, false);
  drawLeg(2, frontFootX, true);
}

/** Sculpted medieval knight torso: steel cuirass, royal blue surcoat with gold crest & leather belt */
function drawKnightTorso(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  leanX: number,
  bobY: number,
  isArcher = false
): void {
  const tx = leanX;
  const ty = -29 + bobY;

  // Lower split royal blue tabard skirt (tassets)
  pxRect(ctx, tx - 6.5, ty + 14, 13, 6.5, p.outline);
  pxRect(ctx, tx - 5.5, ty + 15, 11, 4.5, p.blueDark);
  pxRect(ctx, tx - 4.5, ty + 15, 5, 4, p.blueMid);
  pxRect(ctx, tx + 0.5, ty + 15, 4, 4, p.blueMid);
  // Gold bottom trim on tabard
  pxRect(ctx, tx - 5.5, ty + 18.5, 11, 1, p.goldMid);
  pxRect(ctx, tx - 2, ty + 18.5, 4, 1, p.goldHi);

  // Main breastplate + royal blue surcoat silhouette
  pxRect(ctx, tx - 7, ty + 1, 14, 14, p.outline);
  pxRect(ctx, tx - 6, ty + 2, 12, 12, p.blueMid);
  // Left shadow side & sunlit right side (3/4 profile facing right)
  pxRect(ctx, tx - 6, ty + 2, 3, 11, p.blueDark);
  pxRect(ctx, tx + 2, ty + 2, 4, 11, p.blueHi);

  // Armored steel neck / gorget collar connecting helmet solidly to shoulders
  pxRect(ctx, tx - 4, ty - 2.5, 8, 5, p.outline);
  pxRect(ctx, tx - 3, ty - 1.5, 6, 3.5, p.steelDark);
  pxRect(ctx, tx - 1.5, ty - 1.5, 3.8, 2.5, p.steelMid);

  // Upper steel gorget & breastplate yoke
  pxRect(ctx, tx - 6, ty + 1.5, 12, 4.5, p.steelDark);
  pxRect(ctx, tx - 4.5, ty + 1.5, 9, 3.5, p.steelMid);
  pxRect(ctx, tx - 1, ty + 1.5, 5.5, 2, p.steelHi);

  // Golden heraldic crest on chest (compact lion/fleur motif matching banners)
  if (!isArcher) {
    pxRect(ctx, tx - 0.5, ty + 6.5, 3, 4.5, p.goldMid);
    pxRect(ctx, tx + 0.5, ty + 6.5, 1.5, 3, p.goldHi);
    pxRect(ctx, tx - 1.5, ty + 7.5, 5, 1.5, p.goldHi);
  } else {
    // Leather diagonal quiver strap across chest for archers
    drawPixelLine(ctx, tx - 5, ty + 3, tx + 5, ty + 12, 2, p.leatherMid, p.outline, p.leatherHi);
  }

  // Leather belt with gleaming brass buckle
  pxRect(ctx, tx - 6.5, ty + 12, 13, 3, p.outline);
  pxRect(ctx, tx - 5.5, ty + 12.5, 11, 2, p.leatherMid);
  pxRect(ctx, tx + 0, ty + 12.2, 3.2, 2.5, p.goldHi);
  pxRect(ctx, tx + 1, ty + 13, 1.2, 1, p.leatherDark);

  // Back shoulder pauldron
  pxRect(ctx, tx - 8.5, ty + 1.5, 5, 5.5, p.outline);
  pxRect(ctx, tx - 7.5, ty + 2.5, 3.2, 3.5, p.steelDark);
  pxRect(ctx, tx - 7, ty + 2.5, 2, 1.5, p.steelMid);
}

/** Sculpted knight helmet with sunlit dome, angled visor slit, cheek guard & crested plume */
function drawKnightHelmet(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  leanX: number,
  bobY: number,
  headTilt = 0,
  isArcher = false
): void {
  ctx.save();
  ctx.translate(leanX + 0.5, -31 + bobY);
  if (headTilt !== 0) ctx.rotate(headTilt);

  if (isArcher) {
    // Open-face archer sallet / steel cap (clearly shows focused eye & face aiming!)
    // Plume tuft at back
    pxRect(ctx, -6, -9, 4, 4, p.outline);
    pxRect(ctx, -5, -8, 2.5, 2.5, p.blueHi);

    // Steel sallet dome
    pxRect(ctx, -6.5, -8.5, 13, 7, p.outline);
    pxRect(ctx, -5.5, -7.5, 11, 5, p.steelMid);
    pxRect(ctx, -5.5, -7.5, 3, 4.5, p.steelDark);
    pxRect(ctx, -1, -7.5, 5.5, 2.5, p.steelHi);
    // Gold brow rim
    pxRect(ctx, -5.5, -3, 11, 1.3, p.goldMid);

    // Lower face & focused eye looking right
    pxRect(ctx, -4.5, -2, 9.5, 6, p.outline);
    pxRect(ctx, -3.5, -1.5, 7.5, 4.5, p.skinHi);
    pxRect(ctx, -3.5, -1.5, 2.5, 4.5, p.skinDark);
    // Focused eye + brow
    pxRect(ctx, 1.5, -0.8, 2, 1.5, p.outline);
    // Chin strap
    pxRect(ctx, -4, 1.5, 4, 1.5, p.leatherDark);
    ctx.restore();
    return;
  }

  // Sweeping royal feathered crest plume curving gracefully back from helmet crown
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.moveTo(-2, -11.5);
  ctx.quadraticCurveTo(-8, -11.5, -9, -5);
  ctx.lineTo(-5.5, -5.5);
  ctx.quadraticCurveTo(-4, -8.5, 1.5, -9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.plumeMid;
  ctx.beginPath();
  ctx.moveTo(-1.5, -10.5);
  ctx.quadraticCurveTo(-6.5, -10.5, -7.5, -5.8);
  ctx.lineTo(-5.5, -6.2);
  ctx.quadraticCurveTo(-4, -8.8, 0.8, -9);
  ctx.closePath();
  ctx.fill();
  pxRect(ctx, -4.5, -10.2, 3.5, 1.4, p.plumeHi);

  // Main rounded knight bassinet helmet
  pxRect(ctx, -6, -9, 12.5, 12.5, p.outline);
  pxRect(ctx, -5, -8, 10.5, 10.5, p.steelMid);
  // Warm golden top highlight & shaded back
  pxRect(ctx, -5, -8, 3, 10, p.steelDark);
  pxRect(ctx, -1, -8, 5.5, 3, p.steelHi);
  pxRect(ctx, 2.5, -5.5, 2.5, 4, p.steelHi);

  // Pointed knight visor facing right with crisp dark eye slit
  pxRect(ctx, -1, -4.5, 7.5, 5, p.outline);
  pxRect(ctx, 0, -3.5, 5.5, 3.2, p.steelMid);
  pxRect(ctx, 1, -3.5, 3.8, 1.2, p.steelHi);
  // Dark shadowed visor eye slit
  pxRect(ctx, 0.8, -2.2, 4.2, 1.3, p.outline);
  // Subtle gold trim crest band on brow
  pxRect(ctx, -4.5, -5, 9, 1.2, p.goldMid);
  pxRect(ctx, 0.5, -5, 3.5, 1.2, p.goldHi);
  // Chin / bevor guard
  pxRect(ctx, -3.5, 0.5, 8, 2, p.steelDark);
  pxRect(ctx, 0.5, 0.5, 3.5, 1.5, p.steelMid);

  ctx.restore();
}

/** Detailed heraldic kite shield (royal blue with gleaming gold border & emblem) */
function drawKiteShield(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  sx: number,
  sy: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  // Shield outline
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.moveTo(-4.5, -8);
  ctx.lineTo(4.5, -8);
  ctx.lineTo(5, 1);
  ctx.lineTo(0, 9.5);
  ctx.lineTo(-5, 1);
  ctx.closePath();
  ctx.fill();

  // Gold metallic shield rim
  ctx.fillStyle = p.goldMid;
  ctx.beginPath();
  ctx.moveTo(-3.5, -7);
  ctx.lineTo(3.5, -7);
  ctx.lineTo(4, 0.5);
  ctx.lineTo(0, 8);
  ctx.lineTo(-4, 0.5);
  ctx.closePath();
  ctx.fill();

  // Royal blue painted face
  ctx.fillStyle = p.blueMid;
  ctx.beginPath();
  ctx.moveTo(-2.4, -5.8);
  ctx.lineTo(2.4, -5.8);
  ctx.lineTo(2.8, 0.2);
  ctx.lineTo(0, 6.4);
  ctx.lineTo(-2.8, 0.2);
  ctx.closePath();
  ctx.fill();

  // Sunlit edge & gold heraldic cross
  pxRect(ctx, 0.2, -5.5, 1.8, 6, p.blueHi);
  pxRect(ctx, -0.7, -4.5, 1.5, 8, p.goldHi);
  pxRect(ctx, -2.2, -1.5, 4.5, 1.4, p.goldHi);

  ctx.restore();
}

/** Real 23px medieval arming sword with brass crossguard, fuller gleam & leather grip */
function drawLongsword(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  handX: number,
  handY: number,
  angle: number,
  length = 23
): void {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(angle);

  // Pommel + leather grip behind hand
  pxRect(ctx, -5.5, -2, 6, 4, p.outline);
  pxRect(ctx, -4.5, -1, 4.5, 2, p.leatherDark);
  pxRect(ctx, -5, -1.5, 2, 3, p.goldMid);

  // Gleaming tempered steel blade extending forward
  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.moveTo(1, -2.8);
  ctx.lineTo(length - 3, -2.3);
  ctx.lineTo(length + 1.5, 0);
  ctx.lineTo(length - 3, 2.3);
  ctx.lineTo(1, 2.8);
  ctx.closePath();
  ctx.fill();

  // Upper sunlit razor edge
  ctx.fillStyle = p.bladeHi;
  ctx.beginPath();
  ctx.moveTo(1.5, -1.8);
  ctx.lineTo(length - 3, -1.3);
  ctx.lineTo(length, 0);
  ctx.lineTo(1.5, 0);
  ctx.closePath();
  ctx.fill();

  // Lower steel bevel
  ctx.fillStyle = p.bladeDark;
  ctx.beginPath();
  ctx.moveTo(1.5, 0);
  ctx.lineTo(length, 0);
  ctx.lineTo(length - 3, 1.4);
  ctx.lineTo(1.5, 1.8);
  ctx.closePath();
  ctx.fill();

  // Crossguard (brass-gold)
  pxRect(ctx, -1, -5, 3.2, 10, p.outline);
  pxRect(ctx, -0.2, -4, 1.8, 8, p.goldMid);
  pxRect(ctx, -0.2, -4, 1.8, 3, p.goldHi);

  ctx.restore();
}

/** Articulated armored sword arm + pauldron + gauntlet */
function drawSwordArm(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  shoulderX: number,
  shoulderY: number,
  handX: number,
  handY: number
): void {
  const elbowX = (shoulderX + handX) * 0.5 - 1.5;
  const elbowY = (shoulderY + handY) * 0.5 + 2.5;

  drawPixelLine(ctx, shoulderX, shoulderY, elbowX, elbowY, 4, p.steelMid, p.outline, p.steelHi);
  drawPixelLine(ctx, elbowX, elbowY, handX, handY, 3.8, p.steelMid, p.outline, p.steelHi);

  // Front sculpted shoulder pauldron with gold trim
  pxRect(ctx, shoulderX - 3.5, shoulderY - 3, 6.8, 6.2, p.outline);
  pxRect(ctx, shoulderX - 2.5, shoulderY - 2, 4.8, 4.2, p.steelMid);
  pxRect(ctx, shoulderX - 2, shoulderY - 2, 3.8, 1.8, p.steelHi);
  pxRect(ctx, shoulderX - 2.5, shoulderY + 1.2, 4.8, 1, p.goldMid);

  // Armored gauntlet gripping weapon
  pxRect(ctx, handX - 2.2, handY - 2.2, 4.4, 4.4, p.outline);
  pxRect(ctx, handX - 1.2, handY - 1.2, 2.4, 2.4, p.steelHi);
}

// ============================================================================
// PUBLIC POSED GUARD RENDERERS
// ============================================================================

export interface SwordFighterPose {
  /** -1..+1 horizontal lunge shift in facing direction */
  lunge: number;
  /** 0..1 knee crouch intensity */
  crouch: number;
  /** Sword angle in radians (in right-facing local space: 0 = straight ahead, -1.6 = overhead, +0.4 = low) */
  swordAngle: number;
  /** Hand position in local right-facing space relative to foot origin */
  handX: number;
  handY: number;
  /** Shield vertical offset & tilt */
  shieldRaise: number;
  shieldTilt: number;
  /** Cape billow intensity 0..1 */
  capeBillow: number;
  /** Optional glowing steel motion-smear trail behind fast slashes */
  slashSmearAlpha?: number;
  slashSmearFrom?: number;
  slashSmearTo?: number;
}

/**
 * Draw a fully detailed, articulated Sword Royal Guard (used for both sword duels and dummy fighters).
 * Origin (footX, footY) is the exact center point between the guard's armored boots on the ground.
 */
export function drawDetailedSwordGuard(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  facing: GuardFacing,
  officer: boolean,
  pose: SwordFighterPose,
  withShield = true
): void {
  const p = officer ? OFFICER_GUARD_PALETTE : ROYAL_GUARD_PALETTE;
  const dir = facing === 'right' ? 1 : -1;
  const leanX = pose.lunge * 3.2;
  const bobY = pose.crouch * 2.4;

  drawGroundedGuardShadow(ctx, footX + dir * pose.lunge * 1.5, footY, 1 + pose.crouch * 0.16);

  ctx.save();
  ctx.translate(Math.round(footX), Math.round(footY));
  if (dir === -1) ctx.scale(-1, 1);

  // 1. Flowing Royal Cape behind knight
  drawRoyalCape(ctx, p, pose.capeBillow, leanX, bobY);

  // 2. Back shield (if braced on off-hand side behind torso)
  if (withShield) {
    drawKiteShield(
      ctx,
      p,
      6.5 + leanX + pose.shieldRaise * 2.2,
      -20 + bobY - pose.shieldRaise * 3.5,
      pose.shieldTilt
    );
  }

  // 3. Articulated Armored Legs & Boots
  drawArmoredLegs(ctx, p, Math.abs(pose.lunge) * 0.75 + pose.crouch * 0.45, bobY);

  // 4. Sculpted Torso, Cuirass & Royal Surcoat
  drawKnightTorso(ctx, p, leanX, bobY, false);

  // 5. Crested Steel Helmet with Sunlit Visor
  drawKnightHelmet(ctx, p, leanX, bobY, pose.lunge * 0.08, false);

  // 6. Optional Crisp Steel Motion-Smear Arc on active slash swings
  const hx = pose.handX + leanX;
  const hy = pose.handY + bobY;
  if (
    pose.slashSmearAlpha &&
    pose.slashSmearAlpha > 0.04 &&
    pose.slashSmearFrom !== undefined &&
    pose.slashSmearTo !== undefined
  ) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.strokeStyle = `rgba(255, 250, 224, ${pose.slashSmearAlpha * 0.65})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 19, pose.slashSmearFrom, pose.slashSmearTo);
    ctx.stroke();

    ctx.strokeStyle = `rgba(198, 224, 255, ${pose.slashSmearAlpha * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, pose.slashSmearFrom, pose.slashSmearTo);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Full-Length Tempered Longsword + Front Armored Sword Arm
  drawLongsword(ctx, p, hx, hy, pose.swordAngle, 23);
  drawSwordArm(ctx, p, -1.5 + leanX, -25.5 + bobY, hx, hy);

  ctx.restore();
}

/**
 * Draw a detailed Royal Archer aiming a carved recurve longbow along the exact angle to the target.
 * Returns the exact world coordinates of the arrow release tip so arrows launch seamlessly from the bow!
 */
export function drawDetailedArcherGuard(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  aimAngle: number,
  /** 0 = relaxed idle, 0..1 = drawing back to full draw, >1 = recoil release */
  drawPhase: number,
  hasArrowNocked: boolean,
  time: number
): { launchX: number; launchY: number } {
  const p = ROYAL_GUARD_PALETTE;
  const isDrawing = drawPhase > 0.05 && drawPhase <= 1.05;
  const isRelease = drawPhase > 1.05;
  const pull = isDrawing ? Math.min(1, drawPhase) : 0;
  const breath = Math.sin(time * 2.6) * 0.6;
  const bobY = (isDrawing ? 1.2 : 0) + breath;
  const leanX = isDrawing ? -1.2 * pull : isRelease ? -2.0 : 0;

  drawGroundedGuardShadow(ctx, footX, footY, 1.02);

  ctx.save();
  ctx.translate(Math.round(footX), Math.round(footY));

  // 1. Back Quiver packed with feathered arrows
  ctx.save();
  ctx.translate(-5.5 + leanX, -25 + bobY);
  ctx.rotate(-0.34);
  pxRect(ctx, -2.8, -5, 5.5, 13, p.outline);
  pxRect(ctx, -1.8, -4, 3.5, 11, p.leatherMid);
  pxRect(ctx, -0.5, -4, 1.5, 10, p.leatherHi);
  // Protruding white/crimson arrow fletchings
  pxRect(ctx, -2, -8, 1.5, 3.5, '#f2ead8');
  pxRect(ctx, 0.5, -8.5, 1.5, 4, '#f2ead8');
  pxRect(ctx, -1, -7, 2.5, 1.5, '#c43e46');
  ctx.restore();

  // 2. Legs in planted archer stance
  drawArmoredLegs(ctx, p, isDrawing ? 0.55 : 0.25, bobY);

  // 3. Torso with leather archer quiver strap
  drawKnightTorso(ctx, p, leanX, bobY, true);

  // 4. Open-faced sallet helm focused directly toward target
  drawKnightHelmet(ctx, p, leanX, bobY, isDrawing ? -0.06 : 0, true);

  // 5. Aiming Bow Arm & Carved Recurve Longbow rotated to exact aimAngle
  const shoulderX = 1.5 + leanX;
  const shoulderY = -24.5 + bobY;
  const effAngle = drawPhase <= 0.05 ? 0.28 : aimAngle;

  const bowDist = 11.5;
  const bowHandX = shoulderX + Math.cos(effAngle) * bowDist;
  const bowHandY = shoulderY + Math.sin(effAngle) * bowDist;

  // Front bow-holding arm
  drawPixelLine(
    ctx,
    shoulderX + 2,
    shoulderY,
    bowHandX,
    bowHandY,
    3.6,
    p.steelMid,
    p.outline,
    p.steelHi
  );

  // Draw Recurve Bow + Pulling Bowstring + Nocked Arrow in exact aimed coordinates
  ctx.save();
  ctx.translate(bowHandX, bowHandY);
  ctx.rotate(effAngle);

  const bend = pull * 2.6;
  const stringPullX = -2.5 - pull * 7.5 + (isRelease ? Math.sin(time * 55) * 1.4 : 0);

  // Taut bowstring
  ctx.strokeStyle = '#efe6d0';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2 - bend * 0.45, -11.5);
  ctx.lineTo(stringPullX, 0);
  ctx.lineTo(-2 - bend * 0.45, 11.5);
  ctx.stroke();

  // Curved carved oak recurve bow limbs (dark outline + warm oak highlight)
  ctx.strokeStyle = p.outline;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2 - bend * 0.45, -11.5);
  ctx.quadraticCurveTo(3.5 - bend * 0.2, 0, -2 - bend * 0.45, 11.5);
  ctx.stroke();

  ctx.strokeStyle = p.leatherHi;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2 - bend * 0.45, -11.5);
  ctx.quadraticCurveTo(3.5 - bend * 0.2, 0, -2 - bend * 0.45, 11.5);
  ctx.stroke();

  // Gold bow grip wrap
  pxRect(ctx, 0, -2, 2.2, 4, p.goldMid);

  // Nocked arrow gleaming on the bowstring while aiming
  if (hasArrowNocked) {
    drawPixelLine(ctx, stringPullX, 0, stringPullX + 15.5, 0, 1.5, '#a87442', p.outline);
    // Steel arrowhead tip
    pxRect(ctx, stringPullX + 14.5, -1.3, 3, 2.6, p.bladeHi);
    // Crisp fletching feathers at string nock
    pxRect(ctx, stringPullX, -2, 3, 1.2, '#f2ead8');
    pxRect(ctx, stringPullX, 0.9, 3, 1.2, '#f2ead8');
  }

  ctx.restore();

  // Rear string-pulling arm
  const drawHandWorldX = bowHandX + Math.cos(effAngle) * stringPullX;
  const drawHandWorldY = bowHandY + Math.sin(effAngle) * stringPullX;
  drawSwordArm(
    ctx,
    p,
    -2 + leanX,
    -25 + bobY,
    drawPhase <= 0.05 ? 4 + leanX : drawHandWorldX,
    drawPhase <= 0.05 ? -18 + bobY : drawHandWorldY
  );

  ctx.restore();

  // Return exact world coordinates of the arrow tip at full draw for seamless launch!
  return {
    launchX: Math.round(footX) + bowHandX + Math.cos(effAngle) * 6,
    launchY: Math.round(footY) + bowHandY + Math.sin(effAngle) * 6,
  };
}

/**
 * Draw a relaxed Royal Guard conversing on patrol duty — natural posture,
 * slender 2px steel halberd with fluttering royal pennant (optional), and animated talking gesture.
 */
export function drawDetailedChatGuard(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  facing: GuardFacing,
  officer: boolean,
  isSpeaking: boolean,
  withHalberd: boolean,
  time: number
): void {
  const p = officer ? OFFICER_GUARD_PALETTE : ROYAL_GUARD_PALETTE;
  const dir = facing === 'right' ? 1 : -1;
  const breath = Math.sin(time * 2.4 + (officer ? 1.5 : 0)) * 0.55;
  const nod = isSpeaking ? Math.sin(time * 7.2) * 0.065 : Math.sin(time * 1.9) * 0.02;
  const gesture = isSpeaking ? (Math.sin(time * 6.5) + 1) * 0.5 : 0;

  drawGroundedGuardShadow(ctx, footX, footY, 0.98);

  ctx.save();
  ctx.translate(Math.round(footX), Math.round(footY));
  if (dir === -1) ctx.scale(-1, 1);

  // 1. Royal blue cloak draped calmly over back
  drawRoyalCape(ctx, p, 0.08 + Math.sin(time * 1.8) * 0.06, 0, breath);

  // 2. Slender Royal Halberd planted firmly at their side (2px oak shaft, NOT thick pillar!)
  if (withHalberd) {
    const shaftTopX = -8.5;
    const shaftTopY = -47 + breath * 0.2;
    const shaftBotX = -6.5;
    const shaftBotY = 1;

    // Slender oak polearm shaft (2px wide with 1px dark rim)
    drawPixelLine(ctx, shaftBotX, shaftBotY, shaftTopX, shaftTopY, 2, p.leatherMid, p.outline, p.leatherHi);

    // Small fluttering royal blue & gold pennant just below the steel halberd head
    const flutter = Math.sin(time * 4.8 + footX * 0.05) * 1.8;
    ctx.fillStyle = p.outline;
    ctx.beginPath();
    ctx.moveTo(shaftTopX - 1, shaftTopY + 7);
    ctx.lineTo(shaftTopX - 10, shaftTopY + 9 + flutter);
    ctx.lineTo(shaftTopX - 8, shaftTopY + 11.5 + flutter * 0.7);
    ctx.lineTo(shaftTopX - 10, shaftTopY + 14 + flutter);
    ctx.lineTo(shaftTopX - 1, shaftTopY + 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = officer ? p.plumeMid : p.blueHi;
    ctx.beginPath();
    ctx.moveTo(shaftTopX - 1.5, shaftTopY + 8);
    ctx.lineTo(shaftTopX - 8.8, shaftTopY + 9.5 + flutter);
    ctx.lineTo(shaftTopX - 7, shaftTopY + 11.5 + flutter * 0.7);
    ctx.lineTo(shaftTopX - 8.8, shaftTopY + 13 + flutter);
    ctx.lineTo(shaftTopX - 1.5, shaftTopY + 12.2);
    ctx.closePath();
    ctx.fill();

    // Brass socket collar
    pxRect(ctx, shaftTopX - 1.5, shaftTopY + 5, 3.2, 2.2, p.goldHi);

    // Gleaming steel halberd spear tip & crescent axe head
    ctx.fillStyle = p.outline;
    ctx.beginPath();
    ctx.moveTo(shaftTopX, shaftTopY - 6);
    ctx.lineTo(shaftTopX + 2.5, shaftTopY + 1);
    ctx.lineTo(shaftTopX + 6.5, shaftTopY + 2.5);
    ctx.lineTo(shaftTopX + 4.5, shaftTopY + 7.5);
    ctx.lineTo(shaftTopX - 2.5, shaftTopY + 5);
    ctx.lineTo(shaftTopX - 2.2, shaftTopY + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.bladeMid;
    ctx.beginPath();
    ctx.moveTo(shaftTopX, shaftTopY - 4.5);
    ctx.lineTo(shaftTopX + 1.5, shaftTopY + 1);
    ctx.lineTo(shaftTopX + 5.2, shaftTopY + 3);
    ctx.lineTo(shaftTopX + 3.8, shaftTopY + 6.3);
    ctx.lineTo(shaftTopX - 1.2, shaftTopY + 4.5);
    ctx.closePath();
    ctx.fill();

    // Razor highlight along crescent axe edge
    pxRect(ctx, shaftTopX, shaftTopY - 3.5, 1.2, 5, p.bladeHi);
    pxRect(ctx, shaftTopX + 3.6, shaftTopY + 3, 1.3, 3.2, p.bladeHi);
  }

  // 3. Relaxed standing legs
  drawArmoredLegs(ctx, p, 0.14, breath * 0.5);

  // 4. Torso + Sheathed sword scabbard at hip
  drawKnightTorso(ctx, p, 0, breath, false);
  drawPixelLine(ctx, -4, -14 + breath, -11, -6 + breath, 2.5, p.leatherDark, p.outline);
  pxRect(ctx, -4.5, -16 + breath, 3, 2, p.goldMid);

  // 5. Helmet with subtle conversational nod
  drawKnightHelmet(ctx, p, 0, breath, nod, false);

  // 6. Front arm: either resting calmly on sword pommel or gesturing mid-conversation!
  const handX = isSpeaking ? 6.5 + gesture * 2.4 : 4.5;
  const handY = isSpeaking ? -19 - gesture * 3.8 + breath : -16 + breath;
  drawSwordArm(ctx, p, -1, -25.5 + breath, handX, handY);

  ctx.restore();
}

/** Shared slender royal halberd helper (2px oak shaft, fluttering pennant, gleaming steel axe & spear tip) */
function drawRoyalHalberd(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  officer: boolean,
  botX: number,
  botY: number,
  topX: number,
  topY: number,
  flutter: number
): void {
  drawPixelLine(ctx, botX, botY, topX, topY, 2, p.leatherMid, p.outline, p.leatherHi);

  const dx = topX - botX;
  const dy = topY - botY;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  // Perpendicular vector pointing left of shaft direction (for pennant)
  const px = uy;
  const py = -ux;

  // Fluttering royal pennant just below the steel head
  const penBaseX = topX - ux * 7;
  const penBaseY = topY - uy * 7;
  const penBotX = topX - ux * 13;
  const penBotY = topY - uy * 13;
  const tip1X = penBaseX - px * 9.5 + ux * (flutter * 0.4);
  const tip1Y = penBaseY - py * 9.5 + flutter;
  const midX = (penBaseX + penBotX) * 0.5 - px * 7.5;
  const midY = (penBaseY + penBotY) * 0.5 - py * 7.5 + flutter * 0.65;
  const tip2X = penBotX - px * 9.5 + ux * (flutter * 0.4);
  const tip2Y = penBotY - py * 9.5 + flutter;

  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.moveTo(penBaseX, penBaseY - 1);
  ctx.lineTo(tip1X - 1, tip1Y);
  ctx.lineTo(midX, midY);
  ctx.lineTo(tip2X - 1, tip2Y + 1);
  ctx.lineTo(penBotX, penBotY + 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = officer ? p.plumeMid : p.blueHi;
  ctx.beginPath();
  ctx.moveTo(penBaseX - px * 0.6, penBaseY);
  ctx.lineTo(tip1X + px * 0.8, tip1Y + 0.5);
  ctx.lineTo(midX + px * 0.8, midY);
  ctx.lineTo(tip2X + px * 0.8, tip2Y - 0.5);
  ctx.lineTo(penBotX - px * 0.6, penBotY);
  ctx.closePath();
  ctx.fill();

  // Steel spearhead + crescent axe head aligned along the halberd shaft angle
  const angle = Math.atan2(dy, dx) + Math.PI / 2;
  ctx.save();
  ctx.translate(topX, topY);
  ctx.rotate(angle);

  pxRect(ctx, -1.6, 5, 3.2, 2.2, p.goldHi);

  ctx.fillStyle = p.outline;
  ctx.beginPath();
  ctx.moveTo(0, -6.5);
  ctx.lineTo(2.6, 1);
  ctx.lineTo(6.6, 2.6);
  ctx.lineTo(4.6, 7.6);
  ctx.lineTo(-2.5, 5);
  ctx.lineTo(-2.2, 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.bladeMid;
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(1.6, 1);
  ctx.lineTo(5.3, 3);
  ctx.lineTo(3.9, 6.4);
  ctx.lineTo(-1.3, 4.5);
  ctx.closePath();
  ctx.fill();

  pxRect(ctx, 0, -4, 1.2, 5, p.bladeHi);
  pxRect(ctx, 3.7, 3, 1.3, 3.2, p.bladeHi);
  ctx.restore();
}

/** Articulated walking legs for patrolling Royal Guards (calm, dignified stride) */
function drawWalkingArmoredLegs(
  ctx: CanvasRenderingContext2D,
  p: GuardPalette,
  stridePhase: number,
  isMoving: boolean,
  bobY: number
): void {
  const swing = isMoving ? Math.sin(stridePhase * Math.PI * 2) : 0;
  const backLift = isMoving ? Math.max(0, -Math.cos(stridePhase * Math.PI * 2)) * 2.1 : 0;
  const frontLift = isMoving ? Math.max(0, Math.cos(stridePhase * Math.PI * 2)) * 2.1 : 0;

  const backFootX = -2.2 - swing * 4.8;
  const frontFootX = 2.2 + swing * 4.8;
  const hipY = -13 + bobY;

  const drawLeg = (hipX: number, footX: number, lift: number, isFront: boolean) => {
    const fy = -2.2 - lift;
    const midX = (hipX + footX) * 0.5 + (isFront ? 1.1 : -0.4);
    const midY = (hipY + fy) * 0.5 - lift * 0.25;

    drawPixelLine(
      ctx,
      hipX,
      hipY,
      midX,
      midY,
      4.4,
      isFront ? p.steelDark : p.steelDeep,
      p.outline
    );
    drawPixelLine(
      ctx,
      midX,
      midY,
      footX,
      fy,
      4.1,
      isFront ? p.steelMid : p.steelDark,
      p.outline,
      isFront ? p.steelHi : undefined
    );
    pxRect(ctx, midX - 1.4, midY - 1.4, 2.8, 2.4, isFront ? p.steelHi : p.steelMid);

    pxRect(ctx, footX - 3, fy - 1.2, 7, 4.4, p.outline);
    pxRect(ctx, footX - 2, fy - 0.2, 5, 2.4, isFront ? p.leatherHi : p.leatherMid);
    pxRect(ctx, footX + 1, fy - 0.2, 2, 1.2, isFront ? p.steelMid : p.steelDark);
  };

  drawLeg(-1.8, backFootX, backLift, false);
  drawLeg(1.8, frontFootX, frontLift, true);
}

/**
 * Ceremonial Castle Hall Staircase Sentinel Guard stationed flanking the grand staircase pillars.
 * Same exact Royal Guard model as the Courtyard guards, with a live `alertAmount` (0..1) animation
 * that angles their royal halberd firmly across the steps when blocking unauthorized entry!
 */
export function drawDetailedStairSentinelGuard(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  facing: GuardFacing,
  officer: boolean,
  alertAmount: number,
  isSpeaking: boolean,
  time: number
): void {
  const p = officer ? OFFICER_GUARD_PALETTE : ROYAL_GUARD_PALETTE;
  const dir = facing === 'right' ? 1 : -1;
  const alert = Math.max(0, Math.min(1, alertAmount));
  const breath = Math.sin(time * 2.2 + (officer ? 1.4 : 0)) * 0.45;
  const leanX = alert * 1.8;
  const bobY = breath + alert * 0.7;
  const nod = isSpeaking ? Math.sin(time * 6.8) * 0.06 : alert * 0.04;

  drawGroundedGuardShadow(ctx, footX + dir * alert * 1.2, footY, 1.02 + alert * 0.12);

  ctx.save();
  ctx.translate(Math.round(footX), Math.round(footY));
  if (dir === -1) ctx.scale(-1, 1);

  // 1. Royal blue cape draped cleanly behind armor
  drawRoyalCape(ctx, p, 0.06 + alert * 0.16 + Math.sin(time * 1.6) * 0.04, leanX, bobY);

  // 2. Planted ceremonial armored legs (wider brace when halting the hero!)
  drawArmoredLegs(ctx, p, 0.18 + alert * 0.42, bobY * 0.6);

  // 3. Sculpted Torso, Cuirass, Royal Blue Surcoat & Sheathed Sword
  drawKnightTorso(ctx, p, leanX, bobY, false);
  drawPixelLine(ctx, -4 + leanX, -14 + bobY, -10.5 + leanX, -6 + bobY, 2.4, p.leatherDark, p.outline);
  pxRect(ctx, -4.5 + leanX, -16 + bobY, 3, 2, p.goldMid);

  // 4. Crested Bassinet Helmet
  drawKnightHelmet(ctx, p, leanX, bobY, nod, false);

  // 5. Tall Royal Halberd: upright at attention, smoothly angling diagonally across stairs when alert!
  const flutter = Math.sin(time * 3.9 + footX * 0.04) * 1.4;
  const botX = 7.5 - alert * 10.5 + leanX;
  const botY = 1 - alert * 11;
  const topX = 8.5 + alert * 22 + leanX;
  const topY = -47 + alert * 17 + breath * 0.2;
  drawRoyalHalberd(ctx, p, officer, botX, botY, topX, topY, flutter);

  // 6. Front Armored Arm gripping halberd firmly or gesturing halt while speaking
  const speakLift = isSpeaking ? (Math.sin(time * 6.2) + 1) * 1.5 : 0;
  const handX = 6.8 + leanX + alert * 3.2;
  const handY = -20.5 + bobY - alert * 2.4 - speakLift * 0.5;
  drawSwordArm(ctx, p, -1.2 + leanX, -25.5 + bobY, handX, handY);

  ctx.restore();
}

export type PatrolGuardFacing = 'left' | 'right' | 'up' | 'down';

/**
 * Indoor Patrolling Royal Guard for the Castle Grand Hall.
 * Exact same armor, surcoat, helmet plume, and weapon detail as the Courtyard guards,
 * supporting smooth 4-direction patrol walking and dignified idle pauses.
 */
export function drawDetailedPatrolGuard(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  facing: PatrolGuardFacing,
  officer: boolean,
  weapon: 'halberd' | 'sword_shield',
  walkCycle: number,
  isMoving: boolean,
  isSpeaking: boolean,
  time: number
): void {
  const p = officer ? OFFICER_GUARD_PALETTE : ROYAL_GUARD_PALETTE;
  const breath = Math.sin(time * 2.4 + footX * 0.02) * 0.4;
  const stepBob = isMoving ? -Math.abs(Math.sin(walkCycle * Math.PI * 2)) * 1.5 : breath;
  const flutter = Math.sin(time * 4.4 + footX * 0.05) * 1.4;

  drawGroundedGuardShadow(ctx, footX, footY, isMoving ? 1.04 : 0.96);

  ctx.save();
  ctx.translate(Math.round(footX), Math.round(footY));

  if (facing === 'left' || facing === 'right') {
    const dir = facing === 'right' ? 1 : -1;
    if (dir === -1) ctx.scale(-1, 1);

    const capeBillow = isMoving
      ? 0.22 + Math.abs(Math.sin(walkCycle * Math.PI * 2)) * 0.16
      : 0.06 + Math.sin(time * 1.7) * 0.04;
    const leanX = isMoving ? 0.9 : 0;

    // 1. Flowing Royal Cape
    drawRoyalCape(ctx, p, capeBillow, leanX, stepBob);

    // 2. Off-hand Kite Shield (for sword_shield patrol guard)
    if (weapon === 'sword_shield') {
      drawKiteShield(ctx, p, 5.5 + leanX, -18.5 + stepBob, isMoving ? 0.08 : 0.02);
    }

    // 3. Calm articulated walking legs
    drawWalkingArmoredLegs(ctx, p, walkCycle, isMoving, stepBob);

    // 4. Sculpted Torso, Cuirass & Royal Surcoat
    drawKnightTorso(ctx, p, leanX, stepBob, false);
    if (weapon === 'halberd') {
      drawPixelLine(ctx, -4 + leanX, -14 + stepBob, -10.5 + leanX, -6 + stepBob, 2.4, p.leatherDark, p.outline);
      pxRect(ctx, -4.5 + leanX, -16 + stepBob, 3, 2, p.goldMid);
    }

    // 5. Crested Bassinet Helmet
    const nod = isSpeaking ? Math.sin(time * 6.8) * 0.06 : 0;
    drawKnightHelmet(ctx, p, leanX, stepBob, nod, false);

    // 6. Weapon & Armored Front Arm
    if (weapon === 'halberd') {
      const sway = isMoving ? Math.sin(walkCycle * Math.PI * 2) * 1.6 : 0;
      drawRoyalHalberd(
        ctx,
        p,
        officer,
        5.5 + leanX - sway * 0.4,
        -2 + stepBob,
        9.5 + leanX + sway,
        -48 + stepBob,
        flutter
      );
      const handX = 6.2 + leanX + sway * 0.25;
      const handY = -19.5 + stepBob - (isSpeaking ? Math.abs(Math.sin(time * 6)) * 2.2 : 0);
      drawSwordArm(ctx, p, -1.2 + leanX, -25.5 + stepBob, handX, handY);
    } else {
      const armSwing = isMoving ? Math.sin(walkCycle * Math.PI * 2) * 2.2 : 0;
      const hx = 4.2 + leanX + armSwing;
      const hy = -17.5 + stepBob - (isSpeaking ? Math.abs(Math.sin(time * 6)) * 2.5 : 0);
      drawLongsword(ctx, p, hx, hy, -1.18 + armSwing * 0.04, 21);
      drawSwordArm(ctx, p, -1.2 + leanX, -25.5 + stepBob, hx, hy);
    }

    ctx.restore();
    return;
  }

  // Front ('down') & Back ('up') vertical patrol silhouettes in the exact same Royal Guard palette
  const isUp = facing === 'up';
  const stride = isMoving ? Math.sin(walkCycle * Math.PI * 2) : 0;
  const leftFootY = -2.2 - Math.max(0, stride) * 2.4;
  const rightFootY = -2.2 - Math.max(0, -stride) * 2.4;

  // Back cape when facing down (drawn behind body)
  if (!isUp) {
    ctx.fillStyle = p.outline;
    ctx.fillRect(-8.5, -28 + stepBob, 17, 21);
    ctx.fillStyle = p.blueDark;
    ctx.fillRect(-7.5, -27 + stepBob, 15, 19);
    ctx.fillStyle = p.goldMid;
    ctx.fillRect(-7.5, -9.5 + stepBob, 15, 1.2);
  }

  // Front/Back armored legs
  const drawVertLeg = (lx: number, fy: number, shaded: boolean) => {
    pxRect(ctx, lx - 2.6, -13 + stepBob, 5.2, Math.max(5, fy - (-13 + stepBob)), p.outline);
    pxRect(ctx, lx - 1.6, -12 + stepBob, 3.2, Math.max(4, fy - (-12 + stepBob)), shaded ? p.steelDark : p.steelMid);
    if (!shaded) pxRect(ctx, lx - 0.6, -10 + stepBob, 1.4, 3, p.steelHi);
    pxRect(ctx, lx - 3, fy - 1.5, 6, 4.2, p.outline);
    pxRect(ctx, lx - 2, fy - 0.5, 4, 2.2, shaded ? p.leatherMid : p.leatherHi);
  };
  drawVertLeg(-3.2, leftFootY, isUp);
  drawVertLeg(3.2, rightFootY, false);

  // Halberd behind torso if facing up
  if (weapon === 'halberd' && isUp) {
    drawRoyalHalberd(ctx, p, officer, 8.5, -2 + stepBob, 9.5, -48 + stepBob, flutter);
  }

  // Torso (cuirass + royal blue surcoat)
  const ty = -29 + stepBob;
  pxRect(ctx, -7.5, ty + 1, 15, 14.5, p.outline);
  pxRect(ctx, -6.5, ty + 2, 13, 12.5, p.blueMid);
  pxRect(ctx, -6.5, ty + 2, 3, 12, p.blueDark);
  pxRect(ctx, 2.5, ty + 2, 4, 12, p.blueHi);
  // Armored steel neck / gorget collar connecting helmet seamlessly to shoulders
  pxRect(ctx, -4.4, ty - 2.5, 8.8, 5.2, p.outline);
  pxRect(ctx, -3.4, ty - 1.5, 6.8, 3.6, p.steelDark);
  pxRect(ctx, -2, ty - 1.5, 4.4, 2.4, p.steelMid);
  // Steel gorget / yoke
  pxRect(ctx, -6.5, ty + 1.5, 13, 4.2, p.steelDark);
  pxRect(ctx, -5, ty + 1.5, 10, 3.2, p.steelMid);
  pxRect(ctx, -2, ty + 1.5, 5, 1.6, p.steelHi);
  // Tabard skirt
  pxRect(ctx, -6.5, ty + 14.5, 13, 5.5, p.outline);
  pxRect(ctx, -5.5, ty + 15.5, 11, 3.5, p.blueMid);
  pxRect(ctx, -5.5, ty + 18, 11, 1, p.goldMid);
  // Leather belt
  pxRect(ctx, -6.5, ty + 12, 13, 2.8, p.outline);
  pxRect(ctx, -5.5, ty + 12.5, 11, 1.8, p.leatherMid);

  if (!isUp) {
    // Golden heraldic chest emblem & brass belt buckle (front)
    pxRect(ctx, -1.5, ty + 6.5, 3, 4.5, p.goldMid);
    pxRect(ctx, -2.5, ty + 7.5, 5, 1.5, p.goldHi);
    pxRect(ctx, -1.5, ty + 12.2, 3, 2.4, p.goldHi);
  } else {
    // Flowing royal blue cloak covering the back when walking north!
    const sway = isMoving ? stride * 1.8 : 0;
    ctx.fillStyle = p.outline;
    ctx.beginPath();
    ctx.moveTo(-7.5, ty + 2);
    ctx.lineTo(7.5, ty + 2);
    ctx.lineTo(8.5 + sway, ty + 22);
    ctx.lineTo(-8.5 + sway, ty + 22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.blueDark;
    ctx.beginPath();
    ctx.moveTo(-6.5, ty + 3);
    ctx.lineTo(6.5, ty + 3);
    ctx.lineTo(7.2 + sway, ty + 20.5);
    ctx.lineTo(-7.2 + sway, ty + 20.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.blueMid;
    ctx.beginPath();
    ctx.moveTo(-2.5, ty + 3);
    ctx.lineTo(4.5, ty + 3);
    ctx.lineTo(5 + sway, ty + 19.5);
    ctx.lineTo(-1.5 + sway, ty + 19.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = p.goldMid;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6.8 + sway, ty + 20);
    ctx.lineTo(6.8 + sway, ty + 20);
    ctx.stroke();
  }

  // Armored Pauldrons & Arms
  pxRect(ctx, -10, ty + 1.5, 4.8, 5.8, p.outline);
  pxRect(ctx, -9, ty + 2.5, 2.8, 3.8, p.steelDark);
  pxRect(ctx, -9.2, ty + 7, 3.6, 8, p.outline);
  pxRect(ctx, -8.2, ty + 7.8, 1.8, 6.2, p.steelMid);

  pxRect(ctx, 5.2, ty + 1.5, 4.8, 5.8, p.outline);
  pxRect(ctx, 6.2, ty + 2.5, 2.8, 3.8, p.steelMid);
  pxRect(ctx, 6.2, ty + 2.5, 2.4, 1.6, p.steelHi);
  pxRect(ctx, 5.6, ty + 7, 3.6, 8, p.outline);
  pxRect(ctx, 6.4, ty + 7.8, 1.8, 6.2, p.steelMid);

  // Crested Knight Helmet (front visor or back steel dome + plume) — seated solidly onto gorget
  const hy = -30.5 + stepBob;
  // Plume crest rising cleanly atop helm
  pxRect(ctx, -2.2, hy - 12.5, 4.4, 5, p.outline);
  pxRect(ctx, -1.2, hy - 11.5, 2.4, 3.6, p.plumeMid);
  pxRect(ctx, -0.5, hy - 11.2, 1.2, 2.2, p.plumeHi);

  pxRect(ctx, -6, hy - 9, 12, 12, p.outline);
  pxRect(ctx, -5, hy - 8, 10, 10, p.steelMid);
  pxRect(ctx, -5, hy - 8, 2.8, 9.5, p.steelDark);
  pxRect(ctx, -1.5, hy - 8, 5.5, 3, p.steelHi);
  pxRect(ctx, -4.5, hy - 5, 9, 1.2, p.goldMid);

  if (!isUp) {
    // Symmetrical pointed front visor + dark eye slit
    pxRect(ctx, -4, hy - 3.4, 8, 4.4, p.outline);
    pxRect(ctx, -3, hy - 2.6, 6, 2.6, p.steelMid);
    pxRect(ctx, -2.5, hy - 2, 5, 1.3, p.outline);
    pxRect(ctx, -1, hy - 2.6, 2, 0.8, p.steelHi);
  } else {
    // Trailing feathered plume tail over back of helm
    pxRect(ctx, -2.4, hy - 7.5, 4.8, 7.5, p.outline);
    pxRect(ctx, -1.4, hy - 6.5, 2.8, 5.8, p.plumeMid);
    pxRect(ctx, -0.6, hy - 6, 1.4, 3.5, p.plumeHi);
  }

  // Front weapon
  if (weapon === 'halberd' && !isUp) {
    drawRoyalHalberd(ctx, p, officer, 8.5, -1 + stepBob, 9.5, -48 + stepBob, flutter);
  } else if (weapon === 'sword_shield') {
    drawKiteShield(ctx, p, isUp ? -7.5 : -6.5, -18 + stepBob, 0.04);
    if (!isUp) {
      drawLongsword(ctx, p, 8, -16 + stepBob, -1.45, 20);
    }
  }

  ctx.restore();
}

