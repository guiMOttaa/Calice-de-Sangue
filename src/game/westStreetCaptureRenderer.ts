import {
  CaptureDustPuff,
  CaptureKnightActor,
  PlayerState,
  WestStreetCaptureCutsceneState,
} from './types';

function px(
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

function drawSpear(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angle);

  // Dark wood haft with crisp umber outline
  ctx.fillStyle = '#18120e';
  ctx.fillRect(-1, -2, len + 2, 4);
  ctx.fillStyle = '#5c3c22';
  ctx.fillRect(0, -1, len, 2);
  ctx.fillStyle = '#805734';
  ctx.fillRect(2, -1, Math.max(2, len - 6), 1);

  // Brass collar + sharp diamond steel spearhead
  ctx.fillStyle = '#d6a63f';
  ctx.fillRect(len - 3, -2, 3, 4);

  ctx.fillStyle = '#18120e';
  ctx.beginPath();
  ctx.moveTo(len - 1, -3.5);
  ctx.lineTo(len + 10.5, 0);
  ctx.lineTo(len - 1, 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d8e0ea';
  ctx.beginPath();
  ctx.moveTo(len, -2.2);
  ctx.lineTo(len + 8.5, 0);
  ctx.lineTo(len, 2.2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(len + 1, -1.3);
  ctx.lineTo(len + 7.2, 0);
  ctx.lineTo(len + 1, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx = 12,
  ry = 5
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 13, 10, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws one of the 5 Royal Knights participating in the West Street ambush:
 * - 'captain': Older veteran knight with grey-streaked hair, full beard, royal blue cape & gilded pauldrons
 * - 'young': Younger knight with wavy brown hair, steel pauldrons, leather straps & spear
 * - 'soldier': Helmeted royal guard with steel helm, blue plume, tabard, spear & grab-arm poses
 */
export function drawCaptureKnight(
  ctx: CanvasRenderingContext2D,
  knight: CaptureKnightActor,
  time: number
): void {
  const dir = knight.facing === 'right' ? 1 : -1;
  const stride = knight.isMoving ? Math.sin(knight.walkCycle * 9.5) : 0;
  const bob = knight.isMoving ? Math.abs(Math.sin(knight.walkCycle * 9.5)) * 1.8 : Math.sin(time * 2.2 + knight.x * 0.03) * 0.45;
  const isGrabbing = knight.pose === 'grab_north' || knight.pose === 'grab_south';

  drawGroundShadow(ctx, knight.x, knight.y, knight.role === 'captain' ? 13 : 11.5, 5);

  ctx.save();
  ctx.translate(Math.round(knight.x), Math.round(knight.y + 10));
  ctx.scale(dir, 1);

  const outline = '#171110';
  const steelHi = knight.role === 'captain' ? '#e8dfd1' : '#eef2f6';
  const steelMid = knight.role === 'captain' ? '#8c837c' : '#b2bcc8';
  const steelDark = knight.role === 'captain' ? '#5c5550' : '#6c7585';
  const blueHi = '#3f6bc2';
  const blueMid = '#28458a';
  const blueDark = '#182b59';
  const goldHi = '#f6d46b';
  const goldMid = '#cfa03c';
  const leather = '#5c3b22';

  const bodyY = -Math.round(bob);

  // --- Back slung spear for grabbing soldiers ---
  if (knight.role === 'soldier' && isGrabbing) {
    drawSpear(ctx, -10, bodyY - 8, 12, bodyY - 40);
  }

  // --- Flowing Royal Cape (Captain has a wider, deeper royal sapphire cloak) ---
  if (knight.role === 'captain' || knight.role === 'young') {
    const capeSway = knight.isMoving ? Math.sin(knight.walkCycle * 9.5) * 2.4 : Math.sin(time * 2.5) * 0.8;
    const capeBack = knight.role === 'captain' ? -13 : -10;
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.moveTo(-5, bodyY - 30);
    ctx.lineTo(4, bodyY - 29);
    ctx.lineTo(1, bodyY - 6);
    ctx.lineTo(capeBack - capeSway - 1, bodyY - 7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = blueDark;
    ctx.beginPath();
    ctx.moveTo(-4, bodyY - 29);
    ctx.lineTo(3, bodyY - 28);
    ctx.lineTo(0, bodyY - 7);
    ctx.lineTo(capeBack - capeSway, bodyY - 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = blueMid;
    ctx.beginPath();
    ctx.moveTo(-4, bodyY - 28);
    ctx.lineTo(-1, bodyY - 28);
    ctx.lineTo(capeBack * 0.4 - capeSway * 0.5, bodyY - 9);
    ctx.lineTo(capeBack + 2 - capeSway, bodyY - 9);
    ctx.closePath();
    ctx.fill();
  }

  // --- Animated Armored Legs & Boots ---
  const leftFootX = -4 - stride * 4.5;
  const rightFootX = 4 + stride * 4.5;
  const leftLift = knight.isMoving ? Math.max(0, -stride) * 2.5 : 0;
  const rightLift = knight.isMoving ? Math.max(0, stride) * 2.5 : 0;

  // Back leg
  px(ctx, leftFootX - 3, bodyY - 12 - leftLift, 6, 10, outline);
  px(ctx, leftFootX - 2, bodyY - 11 - leftLift, 4, 7, steelDark);
  px(ctx, leftFootX - 2, bodyY - 4 - leftLift, 5, 4, leather);

  // Front leg
  px(ctx, rightFootX - 3, bodyY - 12 - rightLift, 6, 10, outline);
  px(ctx, rightFootX - 2, bodyY - 11 - rightLift, 4, 7, steelMid);
  px(ctx, rightFootX - 1, bodyY - 10 - rightLift, 2, 5, steelHi);
  px(ctx, rightFootX - 2, bodyY - 4 - rightLift, 6, 4, leather);

  // --- Armored Torso & Royal Blue Lion Tabard ---
  const torsoW = knight.role === 'captain' ? 16 : 14;
  const tx = -torsoW / 2;
  px(ctx, tx - 1, bodyY - 30, torsoW + 2, 20, outline);
  px(ctx, tx, bodyY - 29, torsoW, 18, blueMid);
  px(ctx, tx, bodyY - 29, 3, 18, blueDark);
  px(ctx, tx + torsoW - 3, bodyY - 29, 3, 18, blueHi);

  // Gold tabard border trim & mini golden lion emblem
  px(ctx, tx + 1, bodyY - 13, torsoW - 2, 2, goldMid);
  px(ctx, tx + 3, bodyY - 24, 2, 5, goldHi);
  px(ctx, tx + 5, bodyY - 25, 3, 2, goldHi);
  px(ctx, tx + 5, bodyY - 21, 3, 2, goldMid);

  // Leather belt & brass buckle
  px(ctx, tx, bodyY - 16, torsoW, 3, leather);
  px(ctx, 0, bodyY - 16, 3, 3, goldHi);

  // Shoulder pauldrons & collar
  if (knight.role === 'captain') {
    // Draped royal blue mantle over collar + round gold cloak clasp + heavy gilded pauldrons
    px(ctx, -9, bodyY - 31, 18, 5, outline);
    px(ctx, -8, bodyY - 30, 16, 4, blueMid);
    px(ctx, -10, bodyY - 29, 6, 9, outline);
    px(ctx, -9, bodyY - 28, 4, 7, steelMid);
    px(ctx, -9, bodyY - 28, 4, 2, goldMid);
    px(ctx, 4, bodyY - 29, 6, 9, outline);
    px(ctx, 5, bodyY - 28, 4, 7, steelMid);
    px(ctx, 5, bodyY - 28, 4, 2, goldHi);
    // Signature round gold cape brooch
    px(ctx, -4, bodyY - 29, 4, 4, outline);
    px(ctx, -3, bodyY - 28, 2, 2, goldHi);
  } else if (knight.role === 'young') {
    // Steel pauldrons + brown leather buckle straps matching image_4c64eb97.png
    px(ctx, -9, bodyY - 29, 5, 8, outline);
    px(ctx, -8, bodyY - 28, 3, 6, steelMid);
    px(ctx, -8, bodyY - 28, 3, 2, steelHi);
    px(ctx, 4, bodyY - 29, 5, 8, outline);
    px(ctx, 5, bodyY - 28, 3, 6, steelMid);
    px(ctx, 5, bodyY - 28, 3, 2, steelHi);
    // Leather shoulder straps with gold buckles
    px(ctx, -4, bodyY - 29, 2, 6, leather);
    px(ctx, 2, bodyY - 29, 2, 6, leather);
    px(ctx, -4, bodyY - 26, 2, 2, goldHi);
    px(ctx, 2, bodyY - 26, 2, 2, goldHi);
  } else {
    // Standard Royal Guard steel pauldrons
    px(ctx, -9, bodyY - 29, 5, 7, outline);
    px(ctx, -8, bodyY - 28, 3, 5, steelMid);
    px(ctx, 4, bodyY - 29, 5, 7, outline);
    px(ctx, 5, bodyY - 28, 3, 5, steelMid);
    px(ctx, 5, bodyY - 28, 3, 2, steelHi);
  }

  // --- Head (Unhelmeted Captain / Young Knight OR Helmeted Soldier) ---
  if (knight.role === 'captain') {
    // Weathered older veteran face + grey-streaked hair + full grey-brown beard
    px(ctx, -6, bodyY - 43, 13, 14, outline);
    // Skin
    px(ctx, -4, bodyY - 40, 10, 9, '#d8a682');
    px(ctx, -4, bodyY - 40, 3, 9, '#b58260');
    // Grey-streaked hair crown & sideburns
    px(ctx, -6, bodyY - 43, 12, 4, '#5a5049');
    px(ctx, -4, bodyY - 43, 8, 2, '#9a938b');
    px(ctx, -6, bodyY - 40, 3, 6, '#766e67');
    px(ctx, -5, bodyY - 38, 2, 3, '#b0a9a0');
    // Stern brow & eyes looking forward
    px(ctx, 0, bodyY - 38, 6, 1, '#3a302b');
    px(ctx, 1, bodyY - 37, 2, 2, '#1d1715');
    px(ctx, 4, bodyY - 37, 2, 2, '#1d1715');
    // Full grey-brown mustache & beard
    px(ctx, -4, bodyY - 34, 10, 5, '#6a625c');
    px(ctx, -2, bodyY - 34, 8, 2, '#9c958d');
    px(ctx, -1, bodyY - 32, 7, 3, '#888078');
    // Animated subtle jaw movement when speaking in-world
    if (knight.pose === 'speak' || knight.pose === 'command') {
      const talkOpen = Math.sin(time * 16) > 0.1;
      if (talkOpen) {
        px(ctx, 2, bodyY - 33, 3, 2, '#241110');
      }
    }
  } else if (knight.role === 'young') {
    // Clean-shaven young knight + wavy chestnut brown hair
    px(ctx, -6, bodyY - 43, 13, 14, outline);
    px(ctx, -4, bodyY - 40, 10, 10, '#e2b492');
    px(ctx, -4, bodyY - 40, 3, 10, '#bf906e');
    // Wavy brown hair
    px(ctx, -6, bodyY - 43, 12, 5, '#6a4326');
    px(ctx, -4, bodyY - 43, 8, 2, '#915f38');
    px(ctx, -6, bodyY - 39, 3, 6, '#5a371e');
    px(ctx, 4, bodyY - 41, 2, 2, '#7d4f2e');
    // Expressive eyes
    px(ctx, 0, bodyY - 38, 6, 1, '#3d2515');
    px(ctx, 1, bodyY - 37, 2, 2, '#231712');
    px(ctx, 4, bodyY - 37, 2, 2, '#231712');
    // Chin shadow & animated mouth when speaking
    px(ctx, 1, bodyY - 33, 4, 1, '#a9795a');
    if (knight.pose === 'speak' && Math.sin(time * 17) > 0.1) {
      px(ctx, 2, bodyY - 33, 3, 2, '#2a1312');
    }
  } else {
    // Helmeted Royal Guard with royal blue crest plume & dark steel visor
    // Crest plume
    px(ctx, -5, bodyY - 46, 9, 4, outline);
    px(ctx, -4, bodyY - 45, 7, 3, blueHi);
    px(ctx, -2, bodyY - 45, 4, 1, '#79a8ff');
    // Steel helmet bowl
    px(ctx, -6, bodyY - 42, 13, 13, outline);
    px(ctx, -5, bodyY - 41, 11, 11, steelMid);
    px(ctx, -5, bodyY - 41, 3, 11, steelDark);
    px(ctx, 0, bodyY - 41, 5, 4, steelHi);
    // Gold brow band
    px(ctx, -5, bodyY - 38, 11, 2, goldMid);
    // Visor slit
    px(ctx, 0, bodyY - 36, 6, 4, outline);
    px(ctx, 1, bodyY - 35, 5, 2, '#0d1016');
  }

  // --- Front Armored Arm & Weapon / Commanding Gesture / Grabbing Arm ---
  if (knight.role === 'captain') {
    // Sheathed sword at hip
    px(ctx, -11, bodyY - 14, 10, 3, outline);
    px(ctx, -10, bodyY - 13, 8, 1, leather);
    px(ctx, -3, bodyY - 16, 2, 5, goldHi);

    if (knight.pose === 'command') {
      // Authoritative raised pointing gauntlet arm ordering capture!
      px(ctx, 4, bodyY - 27, 13, 5, outline);
      px(ctx, 5, bodyY - 26, 11, 3, steelMid);
      px(ctx, 13, bodyY - 26, 3, 3, goldHi);
    } else if (knight.pose === 'speak') {
      const gest = Math.sin(time * 7.5) * 1.5;
      px(ctx, 4, bodyY - 24 + gest, 9, 5, outline);
      px(ctx, 5, bodyY - 23 + gest, 7, 3, steelMid);
    } else {
      px(ctx, 4, bodyY - 24, 5, 9, outline);
      px(ctx, 5, bodyY - 23, 3, 7, steelMid);
    }
  } else if (knight.role === 'young') {
    // Young knight holds an upright royal spear in outer hand
    const tilt = knight.pose === 'speak' ? 2 : knight.isMoving ? Math.sin(knight.walkCycle * 9.5) * 2 : 0;
    drawSpear(ctx, 8, bodyY - 2, 10 + tilt, bodyY - 46);
    if (knight.pose === 'speak') {
      // Free hand gesturing toward protagonist
      const gest = Math.sin(time * 8.5) * 1.6;
      px(ctx, 4, bodyY - 25 + gest, 9, 4, outline);
      px(ctx, 5, bodyY - 24 + gest, 7, 2, steelHi);
    } else {
      px(ctx, 5, bodyY - 22, 5, 6, outline);
      px(ctx, 6, bodyY - 21, 3, 4, steelMid);
    }
  } else {
    // Silent Royal Soldiers
    if (knight.pose === 'grab_north') {
      // Guard walks left just ahead-north of Lucas: inner armored arm reaches BACK (+world X = -local X)
      // firmly gripping Lucas's upper shoulder/coat sleeve!
      px(ctx, -14, bodyY - 22, 11, 5, outline);
      px(ctx, -13, bodyY - 21, 9, 3, steelMid);
      px(ctx, -14, bodyY - 21, 4, 4, steelHi); // Gripping steel gauntlet on Lucas's arm
      // Outer balancing arm swinging naturally
      px(ctx, 4, bodyY - 23 + stride * 1.4, 5, 7, outline);
      px(ctx, 5, bodyY - 22 + stride * 1.4, 3, 5, steelMid);
    } else if (knight.pose === 'grab_south') {
      // Guard walks left just ahead-south of Lucas: inner armored arm reaches BACK-UP onto Lucas's lower arm!
      px(ctx, -14, bodyY - 27, 11, 5, outline);
      px(ctx, -13, bodyY - 26, 9, 3, steelMid);
      px(ctx, -14, bodyY - 27, 4, 4, steelHi); // Gripping steel gauntlet on Lucas's sleeve
      // Outer balancing arm
      px(ctx, 4, bodyY - 23 - stride * 1.4, 5, 7, outline);
      px(ctx, 5, bodyY - 22 - stride * 1.4, 3, 5, steelMid);
    } else if (knight.pose === 'escort_rear') {
      // Marching guard behind Lucas with spear angled forward-upward — herding clearly without poking through his body
      const sway = knight.isMoving ? Math.sin(knight.walkCycle * 8.5) * 1.2 : 0;
      drawSpear(ctx, -6, bodyY - 12, 17 + sway, bodyY - 34);
      px(ctx, 4, bodyY - 23, 6, 5, outline);
      px(ctx, 5, bodyY - 22, 4, 3, steelMid);
    } else if (knight.pose === 'lunge') {
      drawSpear(ctx, -4, bodyY - 12, 19, bodyY - 28);
      px(ctx, 5, bodyY - 24, 7, 5, outline);
      px(ctx, 6, bodyY - 23, 5, 3, steelMid);
    } else {
      // Guard ready stance with upright/slightly angled spear
      const sway = knight.isMoving ? Math.sin(knight.walkCycle * 8.5) * 2.0 : 0;
      drawSpear(ctx, 7, bodyY - 2, 11 + sway, bodyY - 46);
      px(ctx, 5, bodyY - 22, 5, 6, outline);
      px(ctx, 6, bodyY - 21, 3, 4, steelMid);
    }
  }

  ctx.restore();
}

/**
 * Draws the protagonist physically held by both arms and resisting smoothly as the royal guards
 * haul him westward. Uses real-second timing (no strobing/flickering) and matches Lucas's exact outfit.
 */
export function drawDraggedProtagonist(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  strugglePhase: number
): void {
  // Smooth, readable human cadence synced with the guards' march (zero high-frequency strobing!)
  const stridePhase = strugglePhase * 7.2;
  const resistSway = Math.sin(strugglePhase * 3.4);
  const stepCycle = Math.sin(stridePhase);
  const bounceY = Math.abs(Math.sin(stridePhase)) * 1.4;
  const headSway = Math.sin(strugglePhase * 2.6) * 0.7;

  drawGroundShadow(ctx, player.x + 2, player.y, 12.5, 5.0);

  ctx.save();
  ctx.translate(player.x, player.y + 9 - bounceY);
  // Subtle backward resistance tilt as Lucas digs his heels in while pulled westward (-x)
  ctx.rotate(0.13 + resistSway * 0.035);

  const outline = '#120f13';
  const coatDark = '#211c20';
  const coatMid = '#2d272c';
  const coatHi = '#3c343a';
  const lapel = '#4c5667';
  const shirt = '#d3c2a6';
  const pants = '#222632';
  const pantsDark = '#171a24';
  const boot = '#1a1516';
  const skin = '#d8a682';
  const skinShadow = '#b88664';
  const hair = '#1f1a1d';
  const hairHi = '#332b31';

  const r = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // Resisting / stumbling legs dragging slightly behind toward the east (+x)
  const backLegX = 2.5 - stepCycle * 3.4;
  const frontLegX = -1.5 + stepCycle * 3.4;
  const backLift = Math.max(0, -stepCycle) * 1.6;
  const frontLift = Math.max(0, stepCycle) * 1.6;

  // Back leg
  r(backLegX - 2, -11.5 - backLift, 5, 10, outline);
  r(backLegX - 1, -10.5 - backLift, 3, 6.5, pantsDark);
  r(backLegX - 1, -4.5 - backLift, 4.5, 3, boot);

  // Front leg
  r(frontLegX - 2, -11.5 - frontLift, 5, 10, outline);
  r(frontLegX - 1, -10.5 - frontLift, 3, 6.5, pants);
  r(frontLegX - 1, -4.5 - frontLift, 4.5, 3, boot);

  // Arms pulled forward/outward into the grips of the flanking royal guards (-x)
  const armPull = resistSway * 0.6;
  // Upper/back arm held by north guard
  r(-10.5, -26.5 + armPull, 6, 4.2, outline);
  r(-9.5, -25.5 + armPull, 4.5, 2.2, coatDark);
  // Lower/front arm held by south guard
  r(-9.5, -21.5 - armPull, 6, 4.4, outline);
  r(-8.5, -20.5 - armPull, 4.5, 2.4, coatHi);

  // Tailored charcoal-brown coat, slate lapels & beige shirt (matches Lucas's live sprite)
  r(-6.5, -28.5, 13.5, 18, outline);
  r(-5.5, -27.5, 11.5, 16, coatMid);
  r(-5.5, -27.5, 3, 15.5, coatHi);
  r(3.2, -27.5, 2.8, 15.5, coatDark);
  // Slate lapels & warm beige inner shirt
  r(-3.2, -27.5, 5.2, 11, lapel);
  r(-1.8, -27.5, 2.4, 10, shirt);

  // Head straining & glancing toward the guards in alarm (smooth slow sway, zero jitter)
  const hx = headSway;
  r(-5.8 + hx, -40.5, 11.8, 12.8, outline);
  r(-4.8 + hx, -37.5, 9.8, 8.8, skin);
  r(2.6 + hx, -37.5, 2.4, 8.8, skinShadow);
  // Tousled dark hair crown & side locks
  r(-6.2 + hx, -41.5, 12.6, 5.6, hair);
  r(-4.5 + hx, -42.2, 7.2, 2.2, hairHi);
  r(-6.0 + hx, -37.5, 1.8, 4.4, hair);
  r(4.4 + hx, -37.5, 1.8, 4.8, hair);
  // Alarmed eyes looking toward the guards pulling him left
  r(-4.2 + hx, -34.4, 2, 2.1, '#141115');
  r(-0.6 + hx, -34.4, 2, 2.1, '#141115');
  // Subtle tense mouth
  r(-2.6 + hx, -30.5, 2.8, 1.6, '#4a2322');

  ctx.restore();
}

/** Crisp "!" startle burst above the protagonist when the 5 knights step out to block the street */
export function drawAmbushShockCue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elapsed: number
): void {
  if (elapsed <= 0 || elapsed >= 0.9) return;
  const pop = elapsed < 0.14 ? elapsed / 0.14 : 1;
  const alpha = elapsed > 0.65 ? Math.max(0, (0.9 - elapsed) / 0.25) : 1;
  const lift = Math.sin(pop * Math.PI * 0.5) * 6;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y - 46 - lift));

  // Sharp dark-framed golden exclamation mark
  px(ctx, -3, -11, 6, 11, '#120e0c');
  px(ctx, -2, -10, 4, 9, '#f7cf6a');
  px(ctx, -1, -9, 2, 7, '#fff4cf');

  px(ctx, -3, 2, 6, 5, '#120e0c');
  px(ctx, -2, 3, 4, 3, '#f7cf6a');

  // Little radial alert ticks
  ctx.strokeStyle = 'rgba(255, 232, 156, 0.88)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-7, -9);
  ctx.lineTo(-10, -12);
  ctx.moveTo(7, -9);
  ctx.lineTo(10, -12);
  ctx.stroke();

  ctx.restore();
}

/** Cobblestone dust puffs kicked up under armored boots & dragging heels */
export function drawCaptureDustPuffs(
  ctx: CanvasRenderingContext2D,
  puffs: CaptureDustPuff[]
): void {
  if (puffs.length === 0) return;
  ctx.save();
  for (const puff of puffs) {
    const t = Math.max(0, Math.min(1, puff.age / puff.maxAge));
    const alpha = (1 - t) * 0.45;
    const r = puff.size * (0.65 + t * 0.85);
    ctx.fillStyle = `rgba(218, 202, 174, ${alpha})`;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Full-screen black transition curtain for capture fade-out -> castle dungeon fade-in */
export function drawWestStreetCaptureFadeOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  capture?: WestStreetCaptureCutsceneState
): void {
  if (!capture?.active || capture.fadeAlpha <= 0.004) return;
  ctx.save();
  ctx.fillStyle = `rgba(5, 6, 9, ${Math.max(0, Math.min(1, capture.fadeAlpha))})`;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
