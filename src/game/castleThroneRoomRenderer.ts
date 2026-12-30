import {
  CASTLE_THRONE_ROOM_ART_SCALE,
  CASTLE_THRONE_ROOM_MAP_H,
  CASTLE_THRONE_ROOM_MAP_W,
  CASTLE_THRONE_ROOM_MAP_X,
  CASTLE_THRONE_ROOM_MAP_Y,
  CastleThroneRoomRuntimeState,
  THRONE_CHAMPION_LOCAL_X,
  THRONE_CHAMPION_LOCAL_Y,
  THRONE_CHAMPION_NAME,
  THRONE_KING_FOOT_LOCAL_Y,
  THRONE_KING_LOCAL_X,
  THRONE_KING_SEAT_LOCAL_Y,
  THRONE_PRINCE_NAME,
  THRONE_ROOM_CARPET_CENTER_LX,
  THRONE_ROOM_FLAMES,
  THRONE_ROOM_GUARDS,
} from './castleThroneRoomData';
import {
  drawDetailedPatrolGuard,
  drawDetailedStairSentinelGuard,
  drawRoyalChampionGuard,
} from './courtyardSprites';
import { PlazaRenderParams } from './plazaRenderer';

const S = CASTLE_THRONE_ROOM_ART_SCALE;
const sc = (v: number): number => v * S;

let throneRoomBgImage: HTMLImageElement | null = null;
let throneRoomBgLoaded = false;

function getThroneRoomBgImage(): HTMLImageElement | null {
  if (!throneRoomBgImage && typeof window !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      throneRoomBgLoaded = true;
    };
    img.src = '/assets/aistudio/image_74761ece.png';
    throneRoomBgImage = img;
  }
  return throneRoomBgLoaded ? throneRoomBgImage : null;
}

export function preloadCastleThroneRoomAssets(): void {
  getThroneRoomBgImage();
}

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

function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the majestic medieval pixel-art King seated permanently on the ornate golden throne.
 * Crafted to sit naturally inside the throne's blue velvet seat and between both gilded armrests,
 * with foreshortened seated knees, royal crimson-and-ermine mantle, golden crown, bearded face,
 * and upright royal scepter resting in his right hand.
 */
function drawSeatedKing(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number,
  isSpeaking: boolean
): void {
  const cx = Math.round(ox + THRONE_KING_LOCAL_X);
  const footY = Math.round(oy + THRONE_KING_FOOT_LOCAL_Y);
  const seatY = Math.round(oy + THRONE_KING_SEAT_LOCAL_Y);

  const breath = Math.sin(time * 1.9) * 0.42;
  const speakNod = isSpeaking ? Math.sin(time * 7.2) * 0.55 : 0;
  // Natural periodic eye blink (~every 4.6 seconds)
  const blinkCycle = time % 4.6;
  const isBlinking = blinkCycle > 4.44;

  const outline = '#1a1110';
  const crimsonHi = '#c82b3a';
  const crimsonMid = '#981b2a';
  const crimsonDark = '#5d101b';
  const royalBlueHi = '#3260b8';
  const royalBlueMid = '#1f428a';
  const royalBlueDark = '#12285a';
  const ermineHi = '#f7f1e3';
  const ermineShade = '#d6cab4';
  const goldHi = '#ffe27a';
  const goldMid = '#d9a132';
  const goldDark = '#8d5d18';
  const skinHi = '#e8c19e';
  const skinMid = '#d4a680';
  const skinShade = '#a67956';
  const beardHi = '#9c8c80';
  const beardMid = '#6b5c52';
  const beardDark = '#40342d';

  ctx.save();

  // 1. Soft seated shadow cast onto the blue throne cushion & front dais carpet
  ctx.fillStyle = 'rgba(10, 6, 12, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, footY + 1.5, 13.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(10, 6, 14, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, seatY + 1.5, 15.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Flowing crimson velvet royal mantle draped behind shoulders onto the throne backrest
  const robeTopY = seatY - 19 + breath;
  pxRect(ctx, cx - 12, robeTopY, 24, 21, outline);
  pxRect(ctx, cx - 11, robeTopY + 1, 22, 19, crimsonDark);
  pxRect(ctx, cx - 10, robeTopY + 1, 5, 18, crimsonMid);
  pxRect(ctx, cx + 5, robeTopY + 1, 5, 18, crimsonMid);
  pxRect(ctx, cx - 9, robeTopY + 2, 2.5, 14, crimsonHi);

  // 3. Seated lower robe, bent knees (foreshortened sitting silhouette!) & royal boots on dais step
  // Boots resting cleanly on the front throne carpet
  pxRect(ctx, cx - 9.5, footY - 4.5, 6.5, 5, outline);
  pxRect(ctx, cx - 8.5, footY - 3.5, 4.5, 3, '#3b2016');
  pxRect(ctx, cx - 7.5, footY - 3.2, 2.5, 1.3, goldMid);

  pxRect(ctx, cx + 3, footY - 4.5, 6.5, 5, outline);
  pxRect(ctx, cx + 4, footY - 3.5, 4.5, 3, '#3b2016');
  pxRect(ctx, cx + 5, footY - 3.2, 2.5, 1.3, goldMid);

  // Seated draped royal tunic & crimson lap folds falling from knees down to ankles
  const kneeY = seatY - 2;
  pxRect(ctx, cx - 11.5, kneeY, 23, footY - kneeY - 2, outline);
  pxRect(ctx, cx - 10.5, kneeY + 1, 21, footY - kneeY - 4, crimsonMid);
  // Central sapphire & gold royal apron panel hanging cleanly between the King's seated knees
  pxRect(ctx, cx - 4.5, kneeY + 1, 9, footY - kneeY - 3.5, royalBlueMid);
  pxRect(ctx, cx - 3.5, kneeY + 1, 2.5, footY - kneeY - 4, royalBlueHi);
  pxRect(ctx, cx - 4.5, kneeY + 1, 1.2, footY - kneeY - 3.5, goldMid);
  pxRect(ctx, cx + 3.3, kneeY + 1, 1.2, footY - kneeY - 3.5, goldMid);
  // Gold embroidered bottom hem above boots
  pxRect(ctx, cx - 10.5, footY - 5, 21, 1.6, goldMid);
  pxRect(ctx, cx - 4, footY - 5, 8, 1.4, goldHi);

  // Rounded highlighted seated knees (gives unmistakable 3D "sitting on the cushion" read!)
  pxRect(ctx, cx - 10, kneeY - 1.5, 6.5, 4.5, crimsonHi);
  pxRect(ctx, cx + 3.5, kneeY - 1.5, 6.5, 4.5, crimsonHi);
  pxRect(ctx, cx - 9, kneeY - 0.8, 4.5, 1.6, '#e04856');
  pxRect(ctx, cx + 4.5, kneeY - 0.8, 4.5, 1.6, '#e04856');
  // Subtle knee shadow fold underneath both thighs
  pxRect(ctx, cx - 10, kneeY + 3, 6, 1.8, crimsonDark);
  pxRect(ctx, cx + 4, kneeY + 3, 6, 1.8, crimsonDark);

  // 4. Regal Royal Torso (sapphire velvet doublet, ornate gold belt, crimson & ermine mantle)
  const torsoY = seatY - 18 + breath;
  pxRect(ctx, cx - 9.5, torsoY, 19, 17, outline);
  pxRect(ctx, cx - 8.5, torsoY + 1, 17, 15, royalBlueMid);
  pxRect(ctx, cx - 8.5, torsoY + 1, 3.5, 14, royalBlueDark);
  pxRect(ctx, cx + 4.5, torsoY + 1, 4, 14, royalBlueHi);

  // Crimson velvet mantle lapels framing the royal blue doublet
  pxRect(ctx, cx - 10.5, torsoY + 2, 4.2, 13.5, crimsonMid);
  pxRect(ctx, cx - 9.8, torsoY + 2.5, 2.2, 12, crimsonHi);
  pxRect(ctx, cx + 6.3, torsoY + 2, 4.2, 13.5, crimsonMid);
  pxRect(ctx, cx + 7.5, torsoY + 2.5, 2.2, 12, crimsonHi);

  // White ermine fur royal cape collar draped across shoulders with tiny dark ermine flecks
  pxRect(ctx, cx - 11.5, torsoY - 1.5, 23, 5.5, outline);
  pxRect(ctx, cx - 10.5, torsoY - 0.5, 21, 3.8, ermineHi);
  pxRect(ctx, cx - 10.5, torsoY + 2.1, 21, 1.4, ermineShade);
  // Ermine spots
  pxRect(ctx, cx - 8.5, torsoY + 0.5, 1.3, 1.3, outline);
  pxRect(ctx, cx - 4.5, torsoY + 1.2, 1.3, 1.3, outline);
  pxRect(ctx, cx + 3.5, torsoY + 1.2, 1.3, 1.3, outline);
  pxRect(ctx, cx + 7.5, torsoY + 0.5, 1.3, 1.3, outline);

  // Heavy golden royal chain of office & lion medallion across chest
  pxRect(ctx, cx - 5.5, torsoY + 3.5, 11, 1.5, goldDark);
  pxRect(ctx, cx - 4.5, torsoY + 4.5, 9, 1.5, goldMid);
  pxRect(ctx, cx - 2.2, torsoY + 5.5, 4.4, 4.2, goldDark);
  pxRect(ctx, cx - 1.5, torsoY + 6.0, 3.0, 3.0, goldHi);
  pxRect(ctx, cx - 0.6, torsoY + 6.8, 1.4, 1.4, '#2a6ef0'); // Royal sapphire centerpiece

  // Gilded royal belt & buckle at waist
  pxRect(ctx, cx - 8.5, torsoY + 12.2, 17, 2.8, outline);
  pxRect(ctx, cx - 7.5, torsoY + 12.8, 15, 1.6, goldDark);
  pxRect(ctx, cx - 2.2, torsoY + 12.2, 4.4, 2.8, goldHi);
  pxRect(ctx, cx - 1.0, torsoY + 13.0, 2.0, 1.2, crimsonHi);

  // 5. Seated Arms resting regally on BOTH golden throne armrests!
  const armY = torsoY + 4;
  // Viewer-left arm (King's right arm) resting on the left golden armrest, holding the royal scepter!
  pxRect(ctx, cx - 14.5, armY, 5.5, 9, outline);
  pxRect(ctx, cx - 13.5, armY + 1, 3.5, 7, crimsonMid);
  pxRect(ctx, cx - 13.5, armY + 1, 1.8, 5, crimsonHi);
  // Ermine sleeve cuff + resting hand gripping scepter
  pxRect(ctx, cx - 14.5, armY + 6.5, 5.2, 2.4, ermineHi);
  pxRect(ctx, cx - 14.2, armY + 8.5, 4.2, 3.2, outline);
  pxRect(ctx, cx - 13.4, armY + 9.0, 2.8, 2.0, skinMid);

  // Viewer-right arm (King's left arm) resting calmly on the right golden armrest
  pxRect(ctx, cx + 9, armY, 5.5, 9, outline);
  pxRect(ctx, cx + 10, armY + 1, 3.5, 7, crimsonMid);
  pxRect(ctx, cx + 11.4, armY + 1, 1.8, 5, crimsonHi);
  pxRect(ctx, cx + 9.3, armY + 6.5, 5.2, 2.4, ermineHi);
  pxRect(ctx, cx + 10.0, armY + 8.5, 4.2, 3.2, outline);
  pxRect(ctx, cx + 10.6, armY + 9.0, 2.8, 2.0, skinHi);

  // 6. Upright Golden Royal Scepter held cleanly in the King's right hand
  const scepX = cx - 12.5;
  const scepTopY = torsoY - 12.5 + breath * 0.5;
  const scepBotY = armY + 15.5;
  pxRect(ctx, scepX - 1.4, scepTopY + 3, 2.8, scepBotY - scepTopY - 3, outline);
  pxRect(ctx, scepX - 0.7, scepTopY + 3.5, 1.5, scepBotY - scepTopY - 4, goldMid);
  pxRect(ctx, scepX - 0.6, scepTopY + 3.5, 0.8, scepBotY - scepTopY - 5, goldHi);
  // Ornate orb & fleur-de-lis finial at top of scepter
  pxRect(ctx, scepX - 2.6, scepTopY - 0.5, 5.2, 5.2, outline);
  pxRect(ctx, scepX - 1.8, scepTopY + 0.3, 3.6, 3.6, goldMid);
  pxRect(ctx, scepX - 1.0, scepTopY + 1.0, 2.0, 2.0, '#3a84ff'); // Glowing sapphire jewel
  pxRect(ctx, scepX - 1.0, scepTopY - 2.4, 2.0, 2.4, goldHi);
  // Subtle periodic glint on the scepter jewel
  const scepGlint = Math.max(0, Math.sin(time * 2.6) - 0.55) * 2.2;
  if (scepGlint > 0.05) {
    ctx.fillStyle = `rgba(255, 248, 210, ${Math.min(0.85, scepGlint)})`;
    ctx.fillRect(Math.round(scepX - 0.8), Math.round(scepTopY + 0.4), 1.6, 1.6);
  }

  // 7. Noble Bearded Head & Regal Golden Crown
  const headY = torsoY - 11.5 + speakNod;
  // Flowing royal hair framing cheeks
  pxRect(ctx, cx - 7, headY + 1, 14, 10, outline);
  pxRect(ctx, cx - 6, headY + 2, 12, 8, beardDark);
  pxRect(ctx, cx - 6, headY + 2, 2.5, 7, beardMid);
  pxRect(ctx, cx + 3.5, headY + 2, 2.5, 7, beardMid);

  // Face
  pxRect(ctx, cx - 4.5, headY + 1, 9, 9.5, skinMid);
  pxRect(ctx, cx - 3.5, headY + 1.5, 7, 4.5, skinHi);
  pxRect(ctx, cx - 4.5, headY + 5.5, 9, 2.2, skinShade);

  // Noble eyebrows & steady regal eyes (with subtle periodic blink)
  pxRect(ctx, cx - 3.4, headY + 3.2, 2.4, 1.0, beardMid);
  pxRect(ctx, cx + 1.0, headY + 3.2, 2.4, 1.0, beardMid);
  if (isBlinking) {
    pxRect(ctx, cx - 3.2, headY + 4.8, 2.0, 0.9, outline);
    pxRect(ctx, cx + 1.2, headY + 4.8, 2.0, 0.9, outline);
  } else {
    pxRect(ctx, cx - 3.0, headY + 4.4, 1.6, 1.6, outline);
    pxRect(ctx, cx + 1.4, headY + 4.4, 1.6, 1.6, outline);
  }

  // Full dignified silver-streaked royal beard & mustache
  pxRect(ctx, cx - 5, headY + 6.6, 10, 5.2, outline);
  pxRect(ctx, cx - 4.2, headY + 7.2, 8.4, 3.8, beardMid);
  pxRect(ctx, cx - 2.6, headY + 8.6, 5.2, 3.4, beardMid);
  pxRect(ctx, cx - 3.5, headY + 7.2, 7, 1.5, beardHi); // Distinguished silver-touched mustache
  pxRect(ctx, cx - 1.5, headY + 10.2, 3, 1.6, beardHi);
  if (isSpeaking && Math.sin(time * 16) > 0) {
    pxRect(ctx, cx - 1.2, headY + 8.2, 2.4, 1.2, '#2d1414');
  }

  // Ornate 3-peaked Golden Royal Crown with sapphire & crimson jewel inlays!
  const crownY = headY - 5.5;
  // Dark crown silhouette
  pxRect(ctx, cx - 6.5, crownY + 2, 13, 5.5, outline);
  pxRect(ctx, cx - 6.2, crownY, 2.8, 3.5, outline);
  pxRect(ctx, cx - 1.8, crownY - 1.8, 3.6, 5.2, outline);
  pxRect(ctx, cx + 3.4, crownY, 2.8, 3.5, outline);

  // Crimson velvet inner crown cap peeking behind gold spikes
  pxRect(ctx, cx - 4.5, crownY + 1.2, 9, 3, crimsonMid);

  // Golden crown circlet & 3 ornate peaks
  pxRect(ctx, cx - 5.5, crownY + 3, 11, 3.5, goldMid);
  pxRect(ctx, cx - 5.5, crownY + 3, 11, 1.3, goldHi);
  pxRect(ctx, cx - 5.5, crownY + 5.5, 11, 1.1, goldDark);
  // Left, Center, Right peaks
  pxRect(ctx, cx - 5.4, crownY + 0.8, 1.6, 3.2, goldHi);
  pxRect(ctx, cx - 1.0, crownY - 1.0, 2.0, 4.8, goldHi);
  pxRect(ctx, cx + 3.8, crownY + 0.8, 1.6, 3.2, goldHi);
  // Crown jewels (central sapphire + flanking rubies)
  pxRect(ctx, cx - 0.9, crownY + 3.8, 1.8, 1.6, '#3b82f6');
  pxRect(ctx, cx - 4.0, crownY + 4.0, 1.3, 1.3, crimsonHi);
  pxRect(ctx, cx + 2.7, crownY + 4.0, 1.3, 1.3, crimsonHi);

  ctx.restore();
}

/**
 * Draws Prince Arthur based directly on Pricipe_053dee40.png:
 * noble golden wavy hair, indigo-blue velvet doublet with gold trim & twin shoulder cords,
 * round gilded lion brooch, dark leather belt, and a large flowing royal-blue cape
 * bearing a crisp golden heraldic royal crest that sways gently like a breeze passes through it.
 */
function drawPrinceArthur(
  ctx: CanvasRenderingContext2D,
  footX: number,
  footY: number,
  facing: 'left' | 'right',
  isMoving: boolean,
  walkCycle: number,
  isSpeaking: boolean,
  time: number
): void {
  const dir = facing === 'right' ? 1 : -1;
  const scale = 1.07;
  const breath = Math.sin(time * 2.1 + 0.9) * 0.42;
  const stepPhase = walkCycle * Math.PI * 2;
  const walkBob = isMoving ? -Math.abs(Math.sin(stepPhase)) * 1.45 : breath;
  const stride = isMoving ? Math.sin(stepPhase) * 3.8 : 0;
  const nod = isSpeaking ? Math.sin(time * 6.8) * 0.52 : 0;
  const blinkCycle = (time + 1.9) % 4.4;
  const isBlinking = blinkCycle > 4.24;

  // Palette matching Pricipe_053dee40.png
  const outline = '#17111a';
  const capeHi = '#434eb8';
  const capeMid = '#283082';
  const capeFold = '#1d2263';
  const capeDark = '#121542';
  const doubletHi = '#3a347d';
  const doubletMid = '#27225a';
  const doubletDark = '#17143b';
  const goldHi = '#ffe588';
  const goldMid = '#d8a232';
  const goldDark = '#8b5e18';
  const leatherMid = '#4c3021';
  const leatherDark = '#2d1c13';
  const skinHi = '#f0cba8';
  const skinMid = '#ddb18a';
  const skinShade = '#b5845d';
  const hairHi = '#f7d26e';
  const hairMid = '#d69d34';
  const hairDark = '#8e5d18';

  ctx.save();
  // Grounded elliptical shadow
  ctx.fillStyle = 'rgba(10, 6, 14, 0.48)';
  ctx.beginPath();
  ctx.ellipse(footX, footY + 1, 12.2, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(Math.round(footX), Math.round(footY));
  ctx.scale(dir * scale, scale);

  // 1. LARGE FLOWING ROYAL-BLUE CAPE with gentle multi-segment breeze ripple + crisp gold border & crest
  const windAmp = isMoving ? 2.9 : 1.75;
  const capeTopY = -28.5 + walkBob;
  const capeBotY = -1.5 + walkBob * 0.25;
  const capeHeight = capeBotY - capeTopY;
  const segments = 9;

  const waveAt = (t: number): number => {
    const baseBillow = (isMoving ? 6.2 : 3.2) * t;
    const ripple =
      Math.sin(time * (isMoving ? 6.4 : 2.9) - t * 3.1) * windAmp * Math.pow(t, 1.15) +
      Math.sin(time * (isMoving ? 9.8 : 4.5) - t * 5.0) * (windAmp * 0.32) * t;
    return baseBillow + ripple;
  };

  // Cape outer silhouette (dark navy outline -> rich blue body -> inner fold shading -> gold trim)
  const drawCapeShape = (inset: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    // Anchor at right side of collar / left shoulder brooch sweeping down and far behind
    const startFrontX = 2.0 - inset;
    const startBackX = -7.5 + inset;
    ctx.moveTo(startBackX, capeTopY + inset * 0.6);
    ctx.lineTo(startFrontX, capeTopY + inset * 0.6);

    // Front inner flowing edge drifting behind the shoulder
    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const y = capeTopY + t * capeHeight - inset * 0.5;
      const wv = waveAt(t) * 0.32;
      const x = 1.5 - t * 5.8 - wv - inset * 0.7;
      ctx.lineTo(x, y);
    }

    // Bottom scalloped hem with gentle wind curve
    const endW = waveAt(1);
    const botFrontX = -4.3 - endW * 0.32 - inset * 0.6;
    const botBackX = -15.8 - endW + inset * 0.8;
    const midBotX = (botFrontX + botBackX) * 0.5;
    const midBotY = capeBotY + Math.sin(time * 3.2) * 0.65 - inset;
    ctx.quadraticCurveTo(midBotX, midBotY + 1.2, botBackX, capeBotY - 0.6 - inset * 0.6);

    // Rear billowing silhouette sweeping back up to the shoulder
    for (let i = segments - 1; i >= 0; i--) {
      const t = i / segments;
      const y = capeTopY + t * capeHeight;
      const wv = waveAt(t);
      const x = -7.5 - t * 8.3 - wv + inset;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };

  drawCapeShape(0, outline);
  drawCapeShape(0.85, capeDark);
  drawCapeShape(1.45, capeMid);

  // Sculpted velvet fabric fold highlights sweeping with the breeze
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = capeTopY + t * capeHeight + 1.5;
    const wv = waveAt(t);
    const x = -7.0 - t * 5.8 - wv * 0.72;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = capeHi;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = capeTopY + t * capeHeight + 2.2;
    const wv = waveAt(t);
    const x = -4.2 - t * 5.6 - wv * 0.56;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = capeFold;
  ctx.stroke();

  // Crisp royal gold embroidered border along the outer billowing edge & bottom hem
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = capeTopY + t * capeHeight + (i === 0 ? 1.1 : 0);
    const wv = waveAt(t);
    const x = -6.7 - t * 8.3 - wv + 1.65;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  const hemEndW = waveAt(1);
  ctx.lineTo(-4.8 - hemEndW * 0.32 - 0.8, capeBotY - 1.35);
  ctx.lineWidth = 1.35;
  ctx.strokeStyle = goldMid;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-14.6 - hemEndW + 1.7, capeBotY - 1.7);
  ctx.lineTo(-5.0 - hemEndW * 0.32 - 0.9, capeBotY - 1.6);
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = goldHi;
  ctx.stroke();
  ctx.restore();

  // Crisp Golden Heraldic Royal Lion & Crown Emblem centered cleanly on the blue cape!
  const crestT = 0.44;
  const crestWave = waveAt(crestT);
  const crestX = Math.round((-8.2 - crestT * 5.6 - crestWave * 0.72) * 2) / 2;
  const crestY = Math.round((capeTopY + crestT * capeHeight) * 2) / 2;
  ctx.save();
  ctx.translate(crestX, crestY);
  // Slight organic tilt matching cloth breeze sway
  ctx.rotate((isMoving ? 0.14 : 0.06) + Math.sin(time * 2.9 - 1.2) * (isMoving ? 0.08 : 0.04));
  // Subtle dark royal-blue backing medallion for crystal-clear silhouette contrast
  ctx.fillStyle = capeDark;
  ctx.beginPath();
  ctx.moveTo(-3.4, -3.8);
  ctx.lineTo(3.4, -3.8);
  ctx.lineTo(3.4, 1.0);
  ctx.lineTo(0, 4.4);
  ctx.lineTo(-3.4, 1.0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = goldDark;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // Crisp symmetric golden royal crown above shield
  ctx.fillStyle = goldHi;
  ctx.fillRect(-2.0, -5.2, 4.0, 1.0);
  ctx.fillRect(-2.0, -6.1, 0.9, 1.0);
  ctx.fillRect(-0.45, -6.5, 0.9, 1.4);
  ctx.fillRect(1.1, -6.1, 0.9, 1.0);
  // Clean sculpted rampant golden lion icon (crisp geometric pixel silhouette — never blobby!)
  ctx.fillStyle = goldHi;
  ctx.fillRect(-0.4, -2.6, 1.9, 1.6); // Lion head
  ctx.fillRect(-0.2, -1.0, 1.6, 2.2); // Chest / torso
  ctx.fillRect(1.1, -1.2, 1.3, 0.8); // Raised front paw
  ctx.fillRect(-0.9, 1.0, 1.0, 1.8); // Rear standing leg
  ctx.fillRect(0.6, 1.1, 1.2, 1.2); // Forward stepped leg
  // Swept golden lion tail
  ctx.fillStyle = goldMid;
  ctx.fillRect(-1.8, -0.4, 1.0, 1.5);
  ctx.fillRect(-2.2, -1.5, 0.9, 1.2);
  // Bright crest jewel accent
  ctx.fillStyle = '#fff3bf';
  ctx.fillRect(0.1, -2.1, 0.8, 0.7);
  ctx.restore();

  // 2. Boots & Noble Riding Trousers
  const drawBoot = (x: number, yOff: number, shade: boolean) => {
    pxRect(ctx, x - 2.6, -12 + yOff, 5.2, 9.5, shade ? doubletDark : doubletMid);
    pxRect(ctx, x - 3.0, -4.8 + yOff, 6.2, 5.4, outline);
    pxRect(ctx, x - 2.1, -3.8 + yOff, 4.4, 3.4, shade ? leatherDark : leatherMid);
    pxRect(ctx, x - 1.6, -3.9 + yOff, 3.2, 1.0, goldMid); // Gold boot cuff trim
  };
  drawBoot(-2.6 - stride * 0.65, isMoving ? -Math.max(0, -Math.sin(stepPhase)) * 1.4 : 0, true);
  drawBoot(2.6 + stride * 0.65, isMoving ? -Math.max(0, Math.sin(stepPhase)) * 1.4 : 0, false);

  // 3. Indigo-Blue Royal Velvet Doublet & Ornate Gold Trim
  const torsoY = -28.5 + walkBob;
  pxRect(ctx, -6.5, torsoY, 13, 17, outline);
  pxRect(ctx, -5.5, torsoY + 1, 11, 15, doubletMid);
  pxRect(ctx, -5.5, torsoY + 1, 2.5, 14, doubletDark);
  pxRect(ctx, 2.8, torsoY + 1, 2.7, 14, doubletHi);

  // Ornate standing royal collar with gold braid
  pxRect(ctx, -4.2, torsoY - 2.2, 8.4, 3.4, outline);
  pxRect(ctx, -3.2, torsoY - 1.4, 6.4, 2.2, doubletMid);
  pxRect(ctx, -3.2, torsoY - 1.5, 6.4, 0.9, goldHi);

  // Vertical gold front trim & royal frog clasps
  pxRect(ctx, -0.7, torsoY + 1.2, 1.4, 14.5, goldMid);
  for (let cy = 0; cy < 4; cy++) {
    pxRect(ctx, -1.7, torsoY + 3.0 + cy * 3.0, 3.4, 1.1, goldHi);
  }

  // Small crisp golden royal lion pin on left chest
  pxRect(ctx, 2.0, torsoY + 5.2, 2.2, 2.6, goldHi);
  pxRect(ctx, 2.4, torsoY + 4.4, 1.2, 1.0, goldMid);

  // Dark leather belt with square ornate golden buckle
  pxRect(ctx, -5.8, torsoY + 12.2, 11.6, 2.8, outline);
  pxRect(ctx, -4.9, torsoY + 12.8, 9.8, 1.6, leatherMid);
  pxRect(ctx, -1.8, torsoY + 12.1, 3.6, 3.0, goldHi);
  pxRect(ctx, -0.9, torsoY + 12.8, 1.8, 1.5, leatherDark);

  // Lower indigo tunic skirt tails with gold embroidered hem below belt
  pxRect(ctx, -6.2, torsoY + 15.0, 12.4, 4.4, outline);
  pxRect(ctx, -5.2, torsoY + 15.2, 10.4, 3.2, doubletMid);
  pxRect(ctx, -5.2, torsoY + 17.5, 10.4, 1.0, goldMid);

  // 4. Cape Drape Collar across Front Shoulder, Twin Braided Gold Cords & Round Lion Brooch!
  pxRect(ctx, -7.2, torsoY + 0.2, 8.2, 4.2, outline);
  pxRect(ctx, -6.3, torsoY + 0.9, 6.6, 2.8, capeMid);
  pxRect(ctx, -6.2, torsoY + 1.0, 6.0, 1.0, capeHi);
  // Twin braided golden shoulder cords curving elegantly across the chest
  drawPixelLine(ctx, -2.5, torsoY + 2.6, 4.4, torsoY + 3.2, 1.1, goldHi);
  drawPixelLine(ctx, -2.0, torsoY + 3.8, 4.2, torsoY + 4.0, 0.9, goldMid);
  // Prominent round golden lion shoulder brooch clasping the blue cape
  pxRect(ctx, -4.8, torsoY + 0.8, 3.8, 3.8, outline);
  pxRect(ctx, -4.0, torsoY + 1.5, 2.2, 2.4, goldHi);
  pxRect(ctx, -3.4, torsoY + 2.1, 1.0, 1.2, goldDark);

  // 5. Noble Arms (swing subtly when walking)
  const armSwing = isMoving ? Math.sin(stepPhase) * 2.2 : 0;
  // Front sleeve with gold cuff
  pxRect(ctx, -1.6 + armSwing * 0.4, torsoY + 3.0, 4.4, 9.6, outline);
  pxRect(ctx, -0.7 + armSwing * 0.4, torsoY + 3.8, 2.6, 7.6, doubletMid);
  pxRect(ctx, -0.7 + armSwing * 0.4, torsoY + 9.4, 2.6, 1.6, goldHi);
  pxRect(ctx, -0.2 + armSwing * 0.4, torsoY + 11.2, 2.2, 2.2, skinMid);

  // 6. Noble Head & Wavy Golden-Blond Hair (matching Pricipe_053dee40.png)
  const headY = torsoY - 12.2 + nod;
  // Hair back silhouette
  pxRect(ctx, -6.8, headY - 1.5, 12.8, 10.5, outline);
  pxRect(ctx, -5.8, headY - 0.6, 10.8, 8.6, hairDark);
  pxRect(ctx, -5.6, headY - 0.4, 6.4, 7.6, hairMid);

  // Face
  pxRect(ctx, -1.8, headY + 1.2, 6.8, 8.6, skinMid);
  pxRect(ctx, -0.6, headY + 1.6, 5.2, 4.6, skinHi);
  pxRect(ctx, -1.8, headY + 7.2, 6.4, 1.8, skinShade);

  // Wavy golden hair crown & swept-back side locks
  pxRect(ctx, -5.6, headY - 2.6, 11.8, 4.4, outline);
  pxRect(ctx, -4.6, headY - 1.8, 9.8, 3.0, hairMid);
  pxRect(ctx, -3.6, headY - 2.0, 8.0, 1.6, hairHi);
  pxRect(ctx, 2.6, headY - 0.8, 3.0, 2.2, hairHi); // Swept golden forelock
  pxRect(ctx, -5.2, headY + 1.8, 3.6, 4.8, hairMid);
  pxRect(ctx, -4.8, headY + 2.2, 1.8, 3.4, hairHi);

  // Expressive brow & eyes (with periodic blink)
  pxRect(ctx, 0.4, headY + 3.0, 3.6, 1.0, '#5a3a18');
  if (isBlinking) {
    pxRect(ctx, 1.2, headY + 4.8, 2.2, 0.8, outline);
  } else {
    pxRect(ctx, 1.4, headY + 4.2, 1.6, 1.8, outline);
    pxRect(ctx, 1.9, headY + 4.2, 0.7, 0.7, '#fff7e6');
  }

  // Mouth (gentle speaking animation when Prince speaks)
  if (isSpeaking && Math.sin(time * 16) > 0) {
    pxRect(ctx, 1.6, headY + 7.4, 2.0, 1.2, '#4a1c1c');
  } else {
    pxRect(ctx, 1.5, headY + 7.6, 2.1, 0.8, '#8a553e');
  }

  ctx.restore();
}

function drawThronePlayerWithShadow(params: PlazaRenderParams): void {
  const { ctx, player, progress, time, deps } = params;

  ctx.save();
  ctx.fillStyle = 'rgba(14, 9, 12, 0.46)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 10, 10.5, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  deps.drawPixelPlayer(ctx, player, time, undefined, progress.activeHandItemId);
}

/** Warm flickering glow & rising embers across all 4 wall torches & 2 standing floor braziers */
function drawThroneFlameAtmosphere(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const flame of THRONE_ROOM_FLAMES) {
    const fx = ox + flame.lx;
    const fy = oy + flame.ly;
    const flicker =
      0.86 +
      Math.sin(time * 7.8 + flame.phase) * 0.08 +
      Math.sin(time * 14.3 + flame.phase * 1.7) * 0.06;

    const r = flame.radius * flicker;
    const grad = ctx.createRadialGradient(fx, fy, 2, fx, fy, r);
    grad.addColorStop(
      0,
      `rgba(255, 212, 120, ${(flame.isBrazier ? 0.3 : 0.24) * flicker})`
    );
    grad.addColorStop(
      0.38,
      `rgba(255, 138, 44, ${(flame.isBrazier ? 0.16 : 0.13) * flicker})`
    );
    grad.addColorStop(1, 'rgba(210, 82, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();

    // Rising golden embers
    const emberCount = flame.isBrazier ? 3 : 2;
    for (let e = 0; e < emberCount; e++) {
      const cycle = (time * (flame.isBrazier ? 0.56 : 0.65) + flame.phase * 0.4 + e * 0.34) % 1;
      const ex = fx + Math.sin(cycle * Math.PI * 3 + e * 2.1 + flame.phase) * (flame.isBrazier ? 4.2 : 2.5);
      const ey = fy - 3 - cycle * (flame.isBrazier ? 19 : 13);
      const alpha = Math.sin(cycle * Math.PI) * 0.62;
      ctx.fillStyle = `rgba(255, 206, 108, ${alpha})`;
      ctx.fillRect(Math.round(ex), Math.round(ey), 1.4, 1.4);
    }
  }

  ctx.restore();
}

function drawSouthReturnChevron(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  time: number
): void {
  const cx = ox + THRONE_ROOM_CARPET_CENTER_LX;
  const cy = oy + CASTLE_THRONE_ROOM_MAP_H - 13;
  const pulse = 0.58 + Math.sin(time * 3.8) * 0.24;
  const shift = Math.sin(time * 3.8) * 2.0;

  ctx.save();
  ctx.translate(cx, cy + shift);
  ctx.strokeStyle = `rgba(255, 224, 152, ${pulse})`;
  ctx.lineWidth = 1.75;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.2, -2.4);
  ctx.lineTo(0, 2.4);
  ctx.lineTo(4.2, -2.4);
  ctx.stroke();
  ctx.restore();
}

function drawThroneSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  speakerName: string,
  text: string,
  timer: number,
  viewMinX: number,
  viewMaxX: number,
  isRoyalKing = false
): void {
  const alpha = Math.min(1, timer / 0.42);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '500 7.1px "Inter", system-ui, sans-serif';

  const maxWidth = isRoyalKing ? 156 : 126;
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

  ctx.font = '700 5.8px "Inter", system-ui, sans-serif';
  let textW = ctx.measureText(speakerName.toUpperCase()).width;
  ctx.font = '500 7.1px "Inter", system-ui, sans-serif';
  for (const line of lines) {
    textW = Math.max(textW, ctx.measureText(line).width);
  }

  const lineH = 8.8;
  const padX = 7;
  const boxW = Math.ceil(textW) + padX * 2;
  const boxH = 10.5 + lines.length * lineH + 5;

  const minCenterX = Math.max(CASTLE_THRONE_ROOM_MAP_X + boxW / 2 + 6, viewMinX + boxW / 2 + 6);
  const maxCenterX = Math.min(
    CASTLE_THRONE_ROOM_MAP_X + CASTLE_THRONE_ROOM_MAP_W - boxW / 2 - 6,
    viewMaxX - boxW / 2 - 6
  );
  const clampedX = Math.max(minCenterX, Math.min(maxCenterX, x));
  const bx = Math.round(clampedX - boxW / 2);
  const by = Math.round(Math.max(CASTLE_THRONE_ROOM_MAP_Y + 6, y - boxH));

  ctx.fillStyle = isRoyalKing ? 'rgba(18, 13, 26, 0.95)' : 'rgba(15, 13, 20, 0.93)';
  ctx.strokeStyle = isRoyalKing ? 'rgba(246, 204, 102, 0.95)' : 'rgba(218, 174, 98, 0.85)';
  ctx.lineWidth = isRoyalKing ? 1.15 : 0.95;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 3.8);
  ctx.fill();
  ctx.stroke();

  const tailX = Math.max(bx + 8, Math.min(bx + boxW - 8, x));
  ctx.fillStyle = isRoyalKing ? 'rgba(18, 13, 26, 0.95)' : 'rgba(15, 13, 20, 0.93)';
  ctx.beginPath();
  ctx.moveTo(tailX - 3.6, by + boxH - 0.4);
  ctx.lineTo(tailX + 3.6, by + boxH - 0.4);
  ctx.lineTo(tailX, by + boxH + 4.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isRoyalKing ? 'rgba(246, 204, 102, 0.95)' : 'rgba(218, 174, 98, 0.85)';
  ctx.beginPath();
  ctx.moveTo(tailX - 3.6, by + boxH);
  ctx.lineTo(tailX, by + boxH + 4.4);
  ctx.lineTo(tailX + 3.6, by + boxH);
  ctx.stroke();

  ctx.font = '700 5.8px "Inter", system-ui, sans-serif';
  ctx.fillStyle = isRoyalKing ? '#f8d26e' : '#e4b96a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(speakerName.toUpperCase(), bx + boxW / 2, by + 3);

  ctx.font = '500 7.1px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#f6f1e8';
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], bx + boxW / 2, by + 10.8 + i * lineH);
  }

  ctx.restore();
}

/** Foreground static prop cutouts so the player naturally walks behind lion pedestals, braziers & side cabinets */
interface ThroneStaticOccluder {
  sortY: number;
  lx: number;
  ly: number;
  lw: number;
  lh: number;
}

const THRONE_STATIC_OCCLUDERS: ThroneStaticOccluder[] = [
  // Left & right golden lion statues on stone pedestals
  { sortY: sc(384), lx: sc(70), ly: sc(182), lw: sc(98), lh: sc(206) },
  { sortY: sc(384), lx: sc(792), ly: sc(182), lw: sc(98), lh: sc(206) },
  // Left & right standing golden floor braziers
  { sortY: sc(404), lx: sc(176), ly: sc(312), lw: sc(58), lh: sc(96) },
  { sortY: sc(404), lx: sc(726), ly: sc(312), lw: sc(58), lh: sc(96) },
  // Left & right ornate wooden side cabinets with chalices/scrolls/shields
  { sortY: sc(554), lx: sc(24), ly: sc(394), lw: sc(204), lh: sc(166) },
  { sortY: sc(554), lx: sc(732), ly: sc(394), lw: sc(204), lh: sc(166) },
];

export function renderCastleThroneRoomScene(
  params: PlazaRenderParams,
  throneState?: CastleThroneRoomRuntimeState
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

  ctx.fillStyle = '#09070e';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  const ox = CASTLE_THRONE_ROOM_MAP_X;
  const oy = CASTLE_THRONE_ROOM_MAP_Y;
  const halfViewW = width / (2 * Math.max(0.5, zoom));
  const viewMinX = cameraX - halfViewW;
  const viewMaxX = cameraX + halfViewW;

  // 1. Base pixel-art Throne Room map scaled cleanly to 614x553
  const bgImg = getThroneRoomBgImage();
  if (bgImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bgImg, ox, oy, CASTLE_THRONE_ROOM_MAP_W, CASTLE_THRONE_ROOM_MAP_H);
  } else {
    ctx.fillStyle = '#261d26';
    ctx.fillRect(ox, oy, CASTLE_THRONE_ROOM_MAP_W, CASTLE_THRONE_ROOM_MAP_H);
  }

  // 2. Seated King permanently enthroned on the golden dais chair
  const kingSpeaking = Boolean(throneState?.kingSpeechText && (throneState.kingSpeechTimer ?? 0) > 0);
  drawSeatedKing(ctx, ox, oy, time, kingSpeaking);

  // 3. Y-sorted entities: Elite Royal Champion beside the King (or marching escort Commander during cutscene), Prince Arthur on the opposite side, 8 Ceremonial Royal Guards flanking the carpet, protagonist, and foreground furniture
  type ThroneDrawItem =
    | { kind: 'player'; sortY: number }
    | { kind: 'champion'; sortY: number }
    | { kind: 'prince'; sortY: number }
    | { kind: 'escort_captain'; sortY: number }
    | { kind: 'guard'; sortY: number; guardIndex: number }
    | { kind: 'occluder'; sortY: number; occ: ThroneStaticOccluder };

  const escortCaptainInThrone = Boolean(
    params.dungeonCaptain?.active &&
      params.dungeonCaptain.captainVisible &&
      params.dungeonCaptain.captainZone === 'castle_throne_room'
  );

  const items: ThroneDrawItem[] = [{ kind: 'player', sortY: player.y + 10 }];
  if (escortCaptainInThrone && params.dungeonCaptain) {
    items.push({ kind: 'escort_captain', sortY: params.dungeonCaptain.captainY });
  } else {
    items.push({ kind: 'champion', sortY: oy + THRONE_CHAMPION_LOCAL_Y });
  }

  if (throneState?.princeVisible) {
    items.push({ kind: 'prince', sortY: oy + throneState.princeLy });
  }

  for (let i = 0; i < THRONE_ROOM_GUARDS.length; i++) {
    const gr = throneState?.guardRuntime[i];
    if (gr?.state === 'gone' || throneState?.guardsDismissed) continue;
    const ly = gr ? gr.ly : THRONE_ROOM_GUARDS[i].ly;
    items.push({ kind: 'guard', sortY: oy + ly, guardIndex: i });
  }
  if (bgImg && bgImg.naturalWidth > 0) {
    for (const occ of THRONE_STATIC_OCCLUDERS) {
      items.push({ kind: 'occluder', sortY: oy + occ.sortY, occ });
    }
  }

  items.sort((a, b) => a.sortY - b.sortY);

  const scaleX = bgImg && bgImg.naturalWidth > 0 ? bgImg.naturalWidth / CASTLE_THRONE_ROOM_MAP_W : 1;
  const scaleY = bgImg && bgImg.naturalHeight > 0 ? bgImg.naturalHeight / CASTLE_THRONE_ROOM_MAP_H : 1;

  for (const item of items) {
    if (item.kind === 'player') {
      drawThronePlayerWithShadow(params);
    } else if (item.kind === 'escort_captain' && params.dungeonCaptain) {
      drawRoyalChampionGuard(
        ctx,
        params.dungeonCaptain.captainX,
        params.dungeonCaptain.captainY,
        params.dungeonCaptain.captainFacing,
        params.dungeonCaptain.captainIsSpeaking,
        time,
        {
          walkCycle: params.dungeonCaptain.captainWalkCycle,
          isMoving: params.dungeonCaptain.captainIsMoving,
          hideSpear: params.dungeonCaptain.captainHideSpear,
          scale: 1.14,
        }
      );
    } else if (item.kind === 'champion') {
      const champSpeaking = Boolean(
        throneState?.championSpeechText && (throneState.championSpeechTimer ?? 0) > 0
      );
      drawRoyalChampionGuard(
        ctx,
        ox + THRONE_CHAMPION_LOCAL_X,
        oy + THRONE_CHAMPION_LOCAL_Y,
        'left',
        champSpeaking,
        time
      );
    } else if (item.kind === 'prince' && throneState) {
      const princeBubbleSpeaking = Boolean(
        throneState.princeSpeechText && throneState.princeSpeechTimer > 0
      );
      drawPrinceArthur(
        ctx,
        ox + throneState.princeLx,
        oy + throneState.princeLy,
        throneState.princeFacing,
        throneState.princeIsMoving,
        throneState.princeWalkCycle,
        throneState.princeIsSpeaking || princeBubbleSpeaking,
        time
      );
    } else if (item.kind === 'guard') {
      const g = THRONE_ROOM_GUARDS[item.guardIndex];
      const gr = throneState?.guardRuntime[item.guardIndex];
      const gx = ox + (gr ? gr.lx : g.lx);
      const gy = oy + (gr ? gr.ly : g.ly);
      const isSpeaking =
        throneState?.activeGuardSpeakerId === g.id && (throneState.guardSpeechTimer ?? 0) > 0;
      if (gr && gr.state === 'exiting') {
        drawDetailedPatrolGuard(
          ctx,
          gx,
          gy,
          gr.facing,
          g.officer,
          'halberd',
          gr.walkCycle,
          true,
          false,
          time
        );
      } else {
        drawDetailedStairSentinelGuard(
          ctx,
          gx,
          gy,
          gr && gr.facing !== 'down' ? gr.facing : g.facing,
          g.officer,
          0,
          isSpeaking,
          time,
          gr ? gr.kneelAmount : 0
        );
      }
    } else if (item.kind === 'occluder' && bgImg) {
      // Only re-draw foreground prop if the player is behind its sortY so we keep crisp pixel perfection
      if (player.y + 10 < item.sortY) {
        const o = item.occ;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          bgImg,
          o.lx * scaleX,
          o.ly * scaleY,
          o.lw * scaleX,
          o.lh * scaleY,
          ox + o.lx,
          oy + o.ly,
          o.lw,
          o.lh
        );
      }
    }
  }

  // 4. Warm flickering torchlight & standing floor brazier firelight + rising embers
  drawThroneFlameAtmosphere(ctx, ox, oy, time);

  // 5. Pulsing south carpet exit chevron back to the West Corridor
  drawSouthReturnChevron(ctx, ox, oy, time);

  // 6. Overhead speech bubbles for the King and ceremonial Royal Guards
  if (!plazaExit?.active && throneState) {
    if (throneState.kingSpeechText && throneState.kingSpeechTimer > 0) {
      drawThroneSpeechBubble(
        ctx,
        ox + THRONE_KING_LOCAL_X,
        oy + sc(78),
        'Sua Majestade, o Rei',
        throneState.kingSpeechText,
        throneState.kingSpeechTimer,
        viewMinX,
        viewMaxX,
        true
      );
    }
    if (throneState.championSpeechText && throneState.championSpeechTimer > 0) {
      drawThroneSpeechBubble(
        ctx,
        ox + THRONE_CHAMPION_LOCAL_X,
        oy + THRONE_CHAMPION_LOCAL_Y - 58,
        THRONE_CHAMPION_NAME,
        throneState.championSpeechText,
        throneState.championSpeechTimer,
        viewMinX,
        viewMaxX,
        true
      );
    }
    if (throneState.princeVisible && throneState.princeSpeechText && throneState.princeSpeechTimer > 0) {
      drawThroneSpeechBubble(
        ctx,
        ox + throneState.princeLx,
        oy + throneState.princeLy - 56,
        THRONE_PRINCE_NAME,
        throneState.princeSpeechText,
        throneState.princeSpeechTimer,
        viewMinX,
        viewMaxX,
        true
      );
    }
    if (
      throneState.activeGuardSpeakerId &&
      throneState.guardSpeechText &&
      throneState.guardSpeechTimer > 0
    ) {
      const g = THRONE_ROOM_GUARDS.find((item) => item.id === throneState.activeGuardSpeakerId);
      if (g) {
        drawThroneSpeechBubble(
          ctx,
          ox + g.lx,
          oy + g.ly - 48,
          g.name,
          throneState.guardSpeechText,
          throneState.guardSpeechTimer,
          viewMinX,
          viewMaxX,
          false
        );
      }
    }
  }

  // 7. Floating interaction cue scaled cleanly for the Throne Room zoom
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

  // 8. Regal golden-shadow audience chamber vignette
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.36,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.82
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(6, 4, 12, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
