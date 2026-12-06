import houseEastManorBasementImgUrl from '../assets/images/abandoned_manor_basement_v6_empty_left.jpg';
import houseEastManorF1ImgUrl from '../assets/images/abandoned_manor_f1_v8_scaled.jpg';
import houseEastManorF2ImgUrl from '../assets/images/abandoned_manor_f2_v3_scaled.jpg';
import houseEastSimpleImgUrl from '../assets/images/east_simple_house_1796307418715.jpg';
import houseCottageImgUrl from '../assets/images/house_west_1_open_door_1796308576426.jpg';
import houseCottageUpstairsImgUrl from '../assets/images/medieval_cottage_upstairs_1796274473539.jpg';
import houseHerbalistImgUrl from '../assets/images/house_west_4_open_door_1796308580395.jpg';
import houseKnightImgUrl from '../assets/images/house_west_2_open_door_1796308579117.jpg';
import houseMerchantImgUrl from '../assets/images/house_west_3_open_door_1796308579046.jpg';
import houseMerchantUpstairsImgUrl from '../assets/images/medieval_merchant_upstairs_1796274473969.jpg';
import {
  EAST_STREET_MAP_X,
  EAST_STREET_MAP_Y,
  WEST_STREET_2_MAP_X,
  WEST_STREET_2_MAP_Y,
  WEST_STREET_MAP_X,
  WEST_STREET_MAP_Y,
} from './plazaData';
import { HouseInteriorId, Interactable, Rect, StreetHouseId, Vec2, ZoneId } from './types';

export const HOUSE_ART_W = 960;
export const HOUSE_ART_H = 540;
/**
 * Locked 1:1 with the 960x540 (exact 16:9) world coordinate space shared by the Plaza,
 * medieval streets, castle bridge, and courtyard so the map never changes scale, zoom,
 * or aspect ratio on any transition. Larger interiors (like the Abandoned Manor at
 * 1920x1080) keep the exact same 1:1 world pixel density and scroll smoothly.
 */
export const HOUSE_WORLD_SCALE = 1;
export const HOUSE_MAP_W = HOUSE_ART_W;
export const HOUSE_MAP_H = HOUSE_ART_H;

export const HOUSE_WORLD_ORIGINS: Record<HouseInteriorId, { mapX: number; mapY: number }> = {
  house_west_1: { mapX: 11200, mapY: 0 },
  house_west_1_f2: { mapX: 11200, mapY: 900 },
  house_west_2: { mapX: 12800, mapY: 0 },
  house_west_3: { mapX: 14400, mapY: 0 },
  house_west_3_f2: { mapX: 14400, mapY: 900 },
  house_west_4: { mapX: 16000, mapY: 0 },
  house_east_1: { mapX: 19600, mapY: 0 },
  house_east_manor_f1: { mapX: 21200, mapY: 0 },
  house_east_manor_f2: { mapX: 21200, mapY: 1600 },
  house_east_manor_basement: { mapX: 21200, mapY: 3200 },
};

export function houseArtToWorldX(houseId: HouseInteriorId, artX: number): number {
  return HOUSE_WORLD_ORIGINS[houseId].mapX + artX * HOUSE_WORLD_SCALE;
}

export function houseArtToWorldY(houseId: HouseInteriorId, artY: number): number {
  return HOUSE_WORLD_ORIGINS[houseId].mapY + artY * HOUSE_WORLD_SCALE;
}

export function houseWorldToArtX(houseId: HouseInteriorId, worldX: number): number {
  return (worldX - HOUSE_WORLD_ORIGINS[houseId].mapX) / HOUSE_WORLD_SCALE;
}

export function houseWorldToArtY(houseId: HouseInteriorId, worldY: number): number {
  return (worldY - HOUSE_WORLD_ORIGINS[houseId].mapY) / HOUSE_WORLD_SCALE;
}

export function isStreetHouseId(zone: ZoneId): zone is StreetHouseId {
  return (
    zone === 'house_west_1' ||
    zone === 'house_west_2' ||
    zone === 'house_west_3' ||
    zone === 'house_west_4' ||
    zone === 'house_east_1' ||
    zone === 'house_east_manor_f1'
  );
}

export function isHouseInteriorZone(zone: ZoneId): zone is HouseInteriorId {
  return (
    zone === 'house_west_1' ||
    zone === 'house_west_1_f2' ||
    zone === 'house_west_2' ||
    zone === 'house_west_3' ||
    zone === 'house_west_3_f2' ||
    zone === 'house_west_4' ||
    zone === 'house_east_1' ||
    zone === 'house_east_manor_f1' ||
    zone === 'house_east_manor_f2' ||
    zone === 'house_east_manor_basement'
  );
}

export function isAbandonedManorZone(zone: ZoneId): boolean {
  return (
    zone === 'house_east_manor_f1' ||
    zone === 'house_east_manor_f2' ||
    zone === 'house_east_manor_basement'
  );
}

export function getHouseSize(houseId: HouseInteriorId): { w: number; h: number } {
  const def = HOUSE_INTERIOR_DEFS[houseId];
  return {
    w: def.mapW ?? HOUSE_MAP_W,
    h: def.mapH ?? HOUSE_MAP_H,
  };
}

export function getHouseCenter(houseId: HouseInteriorId): Vec2 {
  const origin = HOUSE_WORLD_ORIGINS[houseId];
  const { w, h } = getHouseSize(houseId);
  return {
    x: origin.mapX + w / 2,
    y: origin.mapY + h / 2,
  };
}

export function getHouseStairLinks(houseId: HouseInteriorId): HouseStairLink[] {
  return HOUSE_INTERIOR_DEFS[houseId].stairs ?? [];
}

// ============================================================================
// Exact Arched Wooden Doors on the Medieval City Streets (960x540 local coords)
// ============================================================================
export type StreetDoorZoneId = 'west_street' | 'west_street_2' | 'east_street';

export interface StreetHouseDoorSpec {
  houseId: StreetHouseId;
  streetZone: StreetDoorZoneId;
  zoneTitle: string;
  doorLabel: string;
  /** Controls interior light spill tone when swinging open on the street */
  doorMood?: 'cozy' | 'abandoned';
  /** Exact inner arched doorway coordinates in 960x540 street space */
  leftX: number;
  rightX: number;
  topY: number;
  springY: number;
  bottomY: number;
  /** World-space doorstep coordinates where the player stands outside the door */
  doorstepX: number;
  doorstepY: number;
  /** World-space center of the arched doorway */
  worldCenterX: number;
  worldArchTopY: number;
  worldBottomY: number;
}

export const STREET_HOUSE_DOORS: Record<StreetHouseId, StreetHouseDoorSpec> = {
  house_west_1: {
    houseId: 'house_west_1',
    streetZone: 'west_street',
    zoneTitle: 'Casa da Lareira',
    doorLabel: 'Entrar na Casa da Lareira',
    leftX: 338,
    rightX: 386,
    topY: 128,
    springY: 152,
    bottomY: 188,
    doorstepX: WEST_STREET_MAP_X + 362,
    doorstepY: WEST_STREET_MAP_Y + 208,
    worldCenterX: WEST_STREET_MAP_X + 362,
    worldArchTopY: WEST_STREET_MAP_Y + 128,
    worldBottomY: WEST_STREET_MAP_Y + 188,
  },
  house_west_2: {
    houseId: 'house_west_2',
    streetZone: 'west_street',
    zoneTitle: 'Morada do Estandarte',
    doorLabel: 'Entrar na Morada do Estandarte',
    leftX: 732,
    rightX: 778,
    topY: 136,
    springY: 158,
    bottomY: 188,
    doorstepX: WEST_STREET_MAP_X + 755,
    doorstepY: WEST_STREET_MAP_Y + 208,
    worldCenterX: WEST_STREET_MAP_X + 755,
    worldArchTopY: WEST_STREET_MAP_Y + 136,
    worldBottomY: WEST_STREET_MAP_Y + 188,
  },
  house_west_3: {
    houseId: 'house_west_3',
    streetZone: 'west_street_2',
    zoneTitle: 'Casa do Mercador',
    doorLabel: 'Entrar na Casa do Mercador',
    leftX: 258,
    rightX: 302,
    topY: 138,
    springY: 158,
    bottomY: 188,
    doorstepX: WEST_STREET_2_MAP_X + 280,
    doorstepY: WEST_STREET_2_MAP_Y + 208,
    worldCenterX: WEST_STREET_2_MAP_X + 280,
    worldArchTopY: WEST_STREET_2_MAP_Y + 138,
    worldBottomY: WEST_STREET_2_MAP_Y + 188,
  },
  house_west_4: {
    houseId: 'house_west_4',
    streetZone: 'west_street_2',
    zoneTitle: 'Chalé da Chaminé',
    doorLabel: 'Entrar no Chalé da Chaminé',
    leftX: 808,
    rightX: 854,
    topY: 130,
    springY: 152,
    bottomY: 188,
    doorstepX: WEST_STREET_2_MAP_X + 831,
    doorstepY: WEST_STREET_2_MAP_Y + 208,
    worldCenterX: WEST_STREET_2_MAP_X + 831,
    worldArchTopY: WEST_STREET_2_MAP_Y + 130,
    worldBottomY: WEST_STREET_2_MAP_Y + 188,
  },
  house_east_1: {
    houseId: 'house_east_1',
    streetZone: 'east_street',
    zoneTitle: 'Casa da Ala Leste',
    doorLabel: 'Entrar na Casa Simples',
    doorMood: 'cozy',
    leftX: 162,
    rightX: 200,
    topY: 164,
    springY: 184,
    bottomY: 224,
    doorstepX: EAST_STREET_MAP_X + 181,
    doorstepY: EAST_STREET_MAP_Y + 250,
    worldCenterX: EAST_STREET_MAP_X + 181,
    worldArchTopY: EAST_STREET_MAP_Y + 164,
    worldBottomY: EAST_STREET_MAP_Y + 224,
  },
  house_east_manor_f1: {
    houseId: 'house_east_manor_f1',
    streetZone: 'east_street',
    zoneTitle: 'Mansão Abandonada',
    doorLabel: 'Entrar na Mansão Abandonada',
    doorMood: 'abandoned',
    leftX: 516,
    rightX: 574,
    topY: 138,
    springY: 164,
    bottomY: 206,
    doorstepX: EAST_STREET_MAP_X + 545,
    doorstepY: EAST_STREET_MAP_Y + 252,
    worldCenterX: EAST_STREET_MAP_X + 545,
    worldArchTopY: EAST_STREET_MAP_Y + 138,
    worldBottomY: EAST_STREET_MAP_Y + 206,
  },
};

export function getStreetHouseDoorsForZone(zone: StreetDoorZoneId): StreetHouseDoorSpec[] {
  return Object.values(STREET_HOUSE_DOORS).filter((d) => d.streetZone === zone);
}

export function createStreetHouseDoorInteractables(zone: StreetDoorZoneId): Interactable[] {
  const mapX =
    zone === 'west_street'
      ? WEST_STREET_MAP_X
      : zone === 'west_street_2'
        ? WEST_STREET_2_MAP_X
        : EAST_STREET_MAP_X;
  const mapY =
    zone === 'west_street'
      ? WEST_STREET_MAP_Y
      : zone === 'west_street_2'
        ? WEST_STREET_2_MAP_Y
        : EAST_STREET_MAP_Y;
  return getStreetHouseDoorsForZone(zone).map((d) => ({
    id: `door_${d.houseId}`,
    label: d.doorLabel,
    x: d.doorstepX,
    y: d.doorstepY - 6,
    cueX: d.worldCenterX,
    cueY: d.worldArchTopY - 8,
    radius: d.houseId === 'house_east_manor_f1' ? 62 : 54,
    hitBox: {
      x: mapX + d.leftX - 8,
      y: mapY + d.topY - 6,
      w: d.rightX - d.leftX + 16,
      h: d.bottomY - d.topY + 46,
    },
    kind: 'house_door',
  }));
}

export function getHouseIdFromDoorInteractable(id: string): StreetHouseId | null {
  if (id === 'door_house_west_1') return 'house_west_1';
  if (id === 'door_house_west_2') return 'house_west_2';
  if (id === 'door_house_west_3') return 'house_west_3';
  if (id === 'door_house_west_4') return 'house_west_4';
  if (id === 'door_house_east_1') return 'house_east_1';
  if (id === 'door_house_east_manor_f1') return 'house_east_manor_f1';
  return null;
}

// ============================================================================
// Exact Stone Chimney Flue Positions on west_street & west_street_2
// ============================================================================
export interface ChimneySpec {
  /** World X center of the chimney flue mouth */
  x: number;
  /** World Y center of the chimney flue mouth */
  y: number;
  /** Visual scale of the looping pixel smoke plume */
  scale: number;
  /** Frame phase offset so every chimney drifts organically */
  phaseOffset: number;
}

export const WEST_STREET_CHIMNEYS: ChimneySpec[] = [
  // Top-left red-roofed house stone chimney
  { x: WEST_STREET_MAP_X + 47, y: WEST_STREET_MAP_Y + 30, scale: 1.0, phaseOffset: 0 },
  // North-left yellow-roofed cottage chimney (Casa da Lareira)
  { x: WEST_STREET_MAP_X + 405, y: WEST_STREET_MAP_Y + 21, scale: 1.08, phaseOffset: 5 },
  // South-left yellow-roofed house stone chimney
  { x: WEST_STREET_MAP_X + 128, y: WEST_STREET_MAP_Y + 372, scale: 1.05, phaseOffset: 11 },
  // South-right yellow-roofed house stone chimney
  { x: WEST_STREET_MAP_X + 931, y: WEST_STREET_MAP_Y + 372, scale: 1.05, phaseOffset: 2 },
];

export const WEST_STREET_2_CHIMNEYS: ChimneySpec[] = [
  // North-right yellow-roofed cottage chimney (Chalé da Chaminé)
  { x: WEST_STREET_2_MAP_X + 800, y: WEST_STREET_2_MAP_Y + 25, scale: 1.1, phaseOffset: 3 },
  // South-left yellow-roofed house stone chimney on the curve
  { x: WEST_STREET_2_MAP_X + 25, y: WEST_STREET_2_MAP_Y + 376, scale: 0.98, phaseOffset: 8 },
  // South-right yellow-roofed house stone chimney
  { x: WEST_STREET_2_MAP_X + 830, y: WEST_STREET_2_MAP_Y + 374, scale: 1.04, phaseOffset: 13 },
];

export const EAST_STREET_CHIMNEYS: ChimneySpec[] = [
  // Top-left red-roofed house stone chimney
  { x: EAST_STREET_MAP_X + 91, y: EAST_STREET_MAP_Y + 30, scale: 1.04, phaseOffset: 1 },
  // Top-right red-roofed house stone chimney
  { x: EAST_STREET_MAP_X + 823, y: EAST_STREET_MAP_Y + 24, scale: 1.06, phaseOffset: 6 },
  // Bottom-left red-roofed house stone chimney
  { x: EAST_STREET_MAP_X + 109, y: EAST_STREET_MAP_Y + 475, scale: 1.02, phaseOffset: 10 },
  // Bottom-middle stone chimney between yellow and red gables
  { x: EAST_STREET_MAP_X + 475, y: EAST_STREET_MAP_Y + 475, scale: 1.04, phaseOffset: 14 },
];

// ============================================================================
// 4 Bespoke Medieval House Interior Definitions (960x540 local space)
// ============================================================================
export interface InteriorOccluderSpec {
  id: string;
  sortLocalY: number;
  /** Form-fitting silhouette vertices in 960x540 local coordinates */
  localPoly: Array<[number, number]>;
}

export interface InteriorLightSpec {
  localX: number;
  localY: number;
  radius: number;
  alpha: number;
  kind: 'torch' | 'candle' | 'lantern' | 'vials' | 'moonlight';
}

export interface HouseStairLink {
  /** Optional interactable ID that maps to this exact staircase when a floor has multiple stairs */
  interactableId?: string;
  /** Target interior zone (ground floor <-> 2nd floor / basement) */
  targetHouseId: HouseInteriorId;
  direction: 'up' | 'down';
  /** Footstep sound material on these steps */
  stepMaterial?: 'wood' | 'stone';
  /** Local proximity rectangle — stepping in triggers a seamless stair transition */
  triggerRect: Rect;
  /** Local target point the player walks toward while climbing/descending before swap */
  walkIntoLocalX: number;
  walkIntoLocalY: number;
  walkFacingX: number;
  walkFacingY: number;
  /** Local spawn & landing positions on the destination floor */
  destStartLocalX: number;
  destStartLocalY: number;
  destLandLocalX: number;
  destLandLocalY: number;
  destFacingX: number;
  destFacingY: number;
  /** Subtle golden directional chevron beside the staircase */
  chevronLocalX: number;
  chevronLocalY: number;
  chevronDir: 'up' | 'down' | 'left' | 'right';
}

export interface HouseInteriorDef {
  id: HouseInteriorId;
  title: string;
  subtitle: string;
  streetZone: StreetDoorZoneId;
  imageUrl: string;
  /** Optional custom world dimensions (exact 16:9 ratio; defaults to 960x540) */
  mapW?: number;
  mapH?: number;
  /** Optional atmospheric tone (affects vignette & drifting dust motes) */
  ambientMood?: 'cozy' | 'abandoned' | 'basement';
  /** Optional footstep material override (defaults to wood) */
  floorMaterial?: 'wood' | 'stone';
  /** Optional local X center of the south exit chevron (defaults to mapW / 2) */
  exitDoorLocalX?: number;
  /** Walkable room interior floor limits in local coords */
  walkBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    doorMinX: number;
    doorMaxX: number;
    doorMaxY: number;
  };
  /** Spawn position inside the house */
  spawnLocalX: number;
  spawnLocalY: number;
  /** Entry doorway start position for step-in walk animation */
  entryLocalX: number;
  entryLocalY: number;
  /** Optional local Y threshold inside the south doorway that triggers stepping back out to street */
  exitTriggerLocalY?: number;
  /** Optional staircases connecting floors (ground floor <-> 2nd floor <-> basement) */
  stairs?: HouseStairLink[];
  /** Optional fireplace hearth lighting position */
  hearth?: {
    localX: number;
    localY: number;
    width: number;
    glowRadius: number;
    hasKettle?: boolean;
  };
  lights: InteriorLightSpec[];
  /** Solid wall/furniture colliders in local space */
  localColliders: Rect[];
  /** Tight form-fitting 2.5D silhouette occluders in local space */
  occluders: InteriorOccluderSpec[];
  /** Interactive elements inside this house (local coords converted at lookup time) */
  localInteractables: Array<{
    id: string;
    label: string;
    localX: number;
    localY: number;
    radius: number;
    hitBox: Rect;
    kind: 'house_exit' | 'house_stairs' | 'examine';
    examineText?: string;
  }>;
}

export const HOUSE_INTERIOR_DEFS: Record<HouseInteriorId, HouseInteriorDef> = {
  house_west_1: {
    id: 'house_west_1',
    title: 'Casa da Lareira',
    subtitle: 'Chalé acolhedor com lareira acesa e cheiro de pão assado',
    streetZone: 'west_street',
    imageUrl: houseCottageImgUrl,
    walkBounds: {
      minX: 126,
      maxX: 836,
      minY: 162,
      maxY: 414,
      doorMinX: 448,
      doorMaxX: 512,
      doorMaxY: 452,
    },
    spawnLocalX: 480,
    spawnLocalY: 382,
    entryLocalX: 480,
    entryLocalY: 424,
    exitTriggerLocalY: 432,
    stairs: [
      {
        interactableId: 'house_west_1_stairs_up',
        targetHouseId: 'house_west_1_f2',
        direction: 'up',
        triggerRect: { x: 374, y: 178, w: 50, h: 48 },
        walkIntoLocalX: 466,
        walkIntoLocalY: 152,
        walkFacingX: 1,
        walkFacingY: 0,
        destStartLocalX: 432,
        destStartLocalY: 194,
        destLandLocalX: 356,
        destLandLocalY: 204,
        destFacingX: -1,
        destFacingY: 0,
        chevronLocalX: 372,
        chevronLocalY: 206,
        chevronDir: 'right',
      },
    ],
    hearth: {
      localX: 247,
      localY: 170,
      width: 58,
      glowRadius: 152,
    },
    lights: [
      { localX: 350, localY: 112, radius: 52, alpha: 0.16, kind: 'lantern' },
    ],
    localColliders: [
      // Firewood pile + stone hearth fireplace
      { x: 120, y: 120, w: 204, h: 90 },
      // Wooden bucket beside hearth
      { x: 326, y: 142, w: 42, h: 48 },
      // Solid wooden under-stair wall & upper landing (leaves left stair steps open to climb!)
      { x: 430, y: 156, w: 94, h: 74 },
      // Spice cabinet right of staircase
      { x: 526, y: 132, w: 108, h: 52 },
      // Patchwork wooden bed (north-right)
      { x: 686, y: 126, w: 154, h: 106 },
      // West wall side bench & lower-left corner wall partition
      { x: 118, y: 210, w: 56, h: 158 },
      { x: 118, y: 344, w: 144, h: 80 },
      // Oak dining table with loaves & benches (mid-right)
      { x: 676, y: 256, w: 164, h: 102 },
      // Lower-right corner partition wall
      { x: 702, y: 348, w: 144, h: 80 },
    ],
    occluders: [
      // Tight diagonal wooden handrail silhouette on the front of the cottage staircase
      {
        id: 'cottage_stair_banister',
        sortLocalY: 230,
        localPoly: [
          [382, 198],
          [476, 118],
          [524, 118],
          [524, 232],
          [382, 232],
        ],
      },
      // Tight silhouette of oak dining table + bread loaves + mugs
      {
        id: 'cottage_dining_table',
        sortLocalY: 348,
        localPoly: [
          [682, 254],
          [834, 254],
          [834, 270],
          [840, 276],
          [840, 336],
          [824, 336],
          [824, 356],
          [702, 356],
          [702, 338],
          [676, 338],
          [676, 272],
          [682, 266],
        ],
      },
      // Tight curved stone arch over the southern exit door
      {
        id: 'cottage_south_arch',
        sortLocalY: 454,
        localPoly: [
          [428, 434],
          [428, 396],
          [436, 376],
          [452, 362],
          [480, 356],
          [508, 362],
          [524, 376],
          [532, 396],
          [532, 434],
          [518, 434],
          [518, 404],
          [508, 388],
          [492, 378],
          [468, 378],
          [452, 388],
          [442, 404],
          [442, 434],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_west_1_exit',
        label: 'Sair para a Rua Medieval',
        localX: 480,
        localY: 416,
        radius: 56,
        hitBox: { x: 438, y: 368, w: 84, h: 98 },
        kind: 'house_exit',
      },
      {
        id: 'house_west_1_stairs_up',
        label: 'Subir para o 2º Andar',
        localX: 396,
        localY: 204,
        radius: 54,
        hitBox: { x: 380, y: 120, w: 142, h: 112 },
        kind: 'house_stairs',
      },
      {
        id: 'house_west_1_hearth',
        label: 'Observar a Lareira Acesa',
        localX: 247,
        localY: 214,
        radius: 66,
        hitBox: { x: 180, y: 108, w: 138, h: 104 },
        kind: 'examine',
        examineText:
          'As brasas de carvalho estalam com força na lareira de pedra, mantendo a chaminé lá fora sempre fumegando.',
      },
      {
        id: 'house_west_1_table',
        label: 'Examinar a Mesa de Pães',
        localX: 758,
        localY: 318,
        radius: 78,
        hitBox: { x: 676, y: 256, w: 164, h: 102 },
        kind: 'examine',
        examineText:
          'Pães rústicos ainda mornos e canecas de barro descansam sobre a mesa — os moradores saíram há pouco.',
      },
      {
        id: 'house_west_1_shelves',
        label: 'Observar Ervas e Frascos',
        localX: 576,
        localY: 192,
        radius: 62,
        hitBox: { x: 526, y: 68, w: 108, h: 116 },
        kind: 'examine',
        examineText:
          'Potes de conservas, temperos secos e frascos de vidro enchem o chalé com um aroma caseiro acolhedor.',
      },
    ],
  },

  house_west_1_f2: {
    id: 'house_west_1_f2',
    title: 'Casa da Lareira — 2º Andar',
    subtitle: 'Sótão silencioso de madeira com escrivaninha, livros e janela para a rua',
    streetZone: 'west_street',
    imageUrl: houseCottageUpstairsImgUrl,
    walkBounds: {
      minX: 120,
      maxX: 840,
      minY: 164,
      maxY: 416,
      doorMinX: 480,
      doorMaxX: 480,
      doorMaxY: 416,
    },
    spawnLocalX: 356,
    spawnLocalY: 204,
    entryLocalX: 400,
    entryLocalY: 196,
    stairs: [
      {
        interactableId: 'house_west_1_f2_stairs_down',
        targetHouseId: 'house_west_1',
        direction: 'down',
        triggerRect: { x: 382, y: 164, w: 50, h: 52 },
        walkIntoLocalX: 454,
        walkIntoLocalY: 202,
        walkFacingX: 1,
        walkFacingY: 0,
        destStartLocalX: 444,
        destStartLocalY: 174,
        destLandLocalX: 358,
        destLandLocalY: 214,
        destFacingX: -1,
        destFacingY: 0,
        chevronLocalX: 374,
        chevronLocalY: 196,
        chevronDir: 'right',
      },
    ],
    lights: [
      { localX: 408, localY: 88, radius: 60, alpha: 0.34, kind: 'lantern' },
      { localX: 612, localY: 88, radius: 60, alpha: 0.34, kind: 'lantern' },
      { localX: 688, localY: 126, radius: 46, alpha: 0.32, kind: 'candle' },
    ],
    localColliders: [
      // Patchwork upstairs bed (upper-left)
      { x: 118, y: 132, w: 112, h: 152 },
      // Brick chimney flue rising through north-left wall
      { x: 236, y: 118, w: 86, h: 78 },
      // Stairwell wooden front banister & open stairwell drop on the right
      { x: 398, y: 218, w: 180, h: 58 },
      { x: 446, y: 156, w: 132, h: 66 },
      // Upstairs wooden writing desk with open journal & candle
      { x: 594, y: 134, w: 120, h: 74 },
      // Tall wooden bookshelf (upper-right)
      { x: 734, y: 116, w: 106, h: 100 },
      // Round wooden tea table & two stools (lower-left)
      { x: 128, y: 320, w: 174, h: 84 },
      // Iron-bound wooden chest along east wall
      { x: 782, y: 260, w: 58, h: 100 },
    ],
    occluders: [
      // Tight wooden stairwell front banister so protagonist steps naturally behind railing
      {
        id: 'cottage_f2_stair_banister',
        sortLocalY: 276,
        localPoly: [
          [382, 224],
          [578, 224],
          [578, 276],
          [382, 276],
        ],
      },
      // Tight silhouette of lower-left tea table & stools
      {
        id: 'cottage_f2_tea_table',
        sortLocalY: 394,
        localPoly: [
          [194, 316],
          [242, 316],
          [258, 338],
          [264, 354],
          [298, 354],
          [302, 398],
          [266, 398],
          [262, 376],
          [242, 386],
          [228, 404],
          [206, 404],
          [192, 386],
          [170, 374],
          [166, 398],
          [128, 398],
          [130, 352],
          [172, 350],
          [178, 330],
        ],
      },
      // Tight silhouette of east-wall iron-bound wooden chest
      {
        id: 'cottage_f2_chest',
        sortLocalY: 358,
        localPoly: [
          [794, 260],
          [826, 260],
          [838, 276],
          [838, 358],
          [784, 358],
          [784, 276],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_west_1_f2_stairs_down',
        label: 'Descer para o Térreo',
        localX: 398,
        localY: 194,
        radius: 54,
        hitBox: { x: 382, y: 156, w: 194, h: 118 },
        kind: 'house_stairs',
      },
      {
        id: 'house_west_1_f2_desk',
        label: 'Examinar o Diário na Escrivaninha',
        localX: 654,
        localY: 222,
        radius: 66,
        hitBox: { x: 592, y: 126, w: 124, h: 90 },
        kind: 'examine',
        examineText:
          'Um caderno aberto sob a luz da vela guarda anotações cotidianas e um espaço reservado para registros importantes.',
      },
      {
        id: 'house_west_1_f2_chest',
        label: 'Examinar o Baú do Sótão',
        localX: 778,
        localY: 312,
        radius: 62,
        hitBox: { x: 782, y: 258, w: 58, h: 102 },
        kind: 'examine',
        examineText:
          'Um baú firme com ferragens escuras encostado na parede leste, ainda trancado com cuidado.',
      },
      {
        id: 'house_west_1_f2_bookshelf',
        label: 'Observar a Estante do Sótão',
        localX: 784,
        localY: 222,
        radius: 64,
        hitBox: { x: 734, y: 102, w: 106, h: 114 },
        kind: 'examine',
        examineText:
          'Volumes antigos encadernados em couro e anotações da família preenchem as prateleiras deste segundo andar.',
      },
    ],
  },

  house_west_2: {
    id: 'house_west_2',
    title: 'Morada do Estandarte',
    subtitle: 'Alojamento nobre da guarda real com brasões do leão e mapas',
    streetZone: 'west_street',
    imageUrl: houseKnightImgUrl,
    walkBounds: {
      minX: 88,
      maxX: 872,
      minY: 186,
      maxY: 432,
      doorMinX: 446,
      doorMaxX: 514,
      doorMaxY: 472,
    },
    spawnLocalX: 480,
    spawnLocalY: 394,
    entryLocalX: 480,
    entryLocalY: 446,
    exitTriggerLocalY: 448,
    hearth: {
      localX: 480,
      localY: 176,
      width: 58,
      glowRadius: 158,
    },
    lights: [
      { localX: 248, localY: 100, radius: 58, alpha: 0.34, kind: 'torch' },
      { localX: 712, localY: 100, radius: 58, alpha: 0.34, kind: 'torch' },
      { localX: 82, localY: 288, radius: 54, alpha: 0.34, kind: 'torch' },
      { localX: 878, localY: 288, radius: 54, alpha: 0.34, kind: 'torch' },
      { localX: 824, localY: 312, radius: 34, alpha: 0.28, kind: 'candle' },
    ],
    localColliders: [
      // Steel armor stand + upper-left sword rack
      { x: 112, y: 148, w: 182, h: 58 },
      // Grand stone lion-crest fireplace
      { x: 398, y: 148, w: 164, h: 68 },
      // Knight's royal blue bed (upper-right)
      { x: 766, y: 142, w: 94, h: 120 },
      // West wall shield rack
      { x: 70, y: 214, w: 48, h: 168 },
      // Lower-left sword & kite shield rack
      { x: 140, y: 364, w: 154, h: 72 },
      // Oak war-map table & chairs (mid-right)
      { x: 696, y: 294, w: 156, h: 108 },
    ],
    occluders: [
      // Tight silhouette of the map study table + candle + chairs
      {
        id: 'knight_map_table',
        sortLocalY: 386,
        localPoly: [
          [720, 266],
          [754, 266],
          [756, 314],
          [820, 314],
          [822, 298],
          [832, 298],
          [834, 314],
          [848, 314],
          [848, 386],
          [836, 386],
          [834, 424],
          [792, 424],
          [792, 386],
          [696, 386],
          [696, 314],
          [720, 314],
        ],
      },
      // Tight silhouette of the south wooden doorway beam overhead
      {
        id: 'knight_south_door_beam',
        sortLocalY: 468,
        localPoly: [
          [416, 378],
          [544, 378],
          [544, 412],
          [542, 412],
          [542, 514],
          [526, 514],
          [526, 412],
          [438, 412],
          [438, 434],
          [416, 434],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_west_2_exit',
        label: 'Sair para a Rua Medieval',
        localX: 480,
        localY: 432,
        radius: 56,
        hitBox: { x: 430, y: 404, w: 100, h: 98 },
        kind: 'house_exit',
      },
      {
        id: 'house_west_2_hearth',
        label: 'Observar a Lareira do Leão',
        localX: 480,
        localY: 220,
        radius: 66,
        hitBox: { x: 406, y: 66, w: 148, h: 148 },
        kind: 'examine',
        examineText:
          'O brasão do leão dourado entalhado na pedra brilha ao calor das brasas — é a morada de um oficial da guarda.',
      },
      {
        id: 'house_west_2_maps',
        label: 'Examinar os Mapas de Patrulha',
        localX: 768,
        localY: 356,
        radius: 78,
        hitBox: { x: 696, y: 294, w: 156, h: 108 },
        kind: 'examine',
        examineText:
          'Pergaminhos abertos sob a luz da vela marcam as rotas entre a Praça do Mercado, a ponte do fosso e o pátio do castelo.',
      },
      {
        id: 'house_west_2_armor',
        label: 'Inspecionar Armadura e Espadas',
        localX: 204,
        localY: 210,
        radius: 68,
        hitBox: { x: 112, y: 118, w: 182, h: 92 },
        kind: 'examine',
        examineText:
          'Aço polido com cuidado e lâminas alinhadas no suporte. O dono desta casa leva o juramento da coroa a sério.',
      },
    ],
  },

  house_west_3: {
    id: 'house_west_3',
    title: 'Casa do Mercador',
    subtitle: 'Residência e despensa do mercador da curva do mercado',
    streetZone: 'west_street_2',
    imageUrl: houseMerchantImgUrl,
    walkBounds: {
      minX: 118,
      maxX: 842,
      minY: 178,
      maxY: 434,
      doorMinX: 446,
      doorMaxX: 514,
      doorMaxY: 472,
    },
    spawnLocalX: 480,
    spawnLocalY: 396,
    entryLocalX: 480,
    entryLocalY: 446,
    exitTriggerLocalY: 448,
    stairs: [
      {
        interactableId: 'house_west_3_stairs_up',
        targetHouseId: 'house_west_3_f2',
        direction: 'up',
        triggerRect: { x: 446, y: 176, w: 68, h: 38 },
        walkIntoLocalX: 480,
        walkIntoLocalY: 130,
        walkFacingX: 0,
        walkFacingY: -1,
        destStartLocalX: 534,
        destStartLocalY: 186,
        destLandLocalX: 602,
        destLandLocalY: 214,
        destFacingX: 1,
        destFacingY: 0,
        chevronLocalX: 480,
        chevronLocalY: 222,
        chevronDir: 'up',
      },
    ],
    hearth: {
      localX: 700,
      localY: 176,
      width: 68,
      glowRadius: 158,
    },
    lights: [
      { localX: 122, localY: 184, radius: 52, alpha: 0.34, kind: 'torch' },
      { localX: 401, localY: 84, radius: 54, alpha: 0.34, kind: 'torch' },
      { localX: 838, localY: 230, radius: 52, alpha: 0.34, kind: 'torch' },
      { localX: 348, localY: 122, radius: 34, alpha: 0.28, kind: 'candle' },
    ],
    localColliders: [
      // Merchant writing desk & wooden stool (north-left)
      { x: 206, y: 146, w: 168, h: 94 },
      // Left & right oak staircase newel posts flanking the open central stairs
      { x: 422, y: 156, w: 18, h: 78 },
      { x: 520, y: 156, w: 18, h: 78 },
      // Clay pot + brick fireplace + firewood (north-right)
      { x: 572, y: 152, w: 264, h: 66 },
      // Red & green apple crates + barrels along west wall
      { x: 114, y: 238, w: 118, h: 196 },
      // Spice sacks along lower-left wall
      { x: 224, y: 374, w: 118, h: 62 },
      // Round wooden fruit table & stools (mid-right)
      { x: 648, y: 274, w: 150, h: 122 },
    ],
    occluders: [
      // Tight circular silhouette of the fruit table & stools
      {
        id: 'merchant_round_table',
        sortLocalY: 368,
        localPoly: [
          [712, 270],
          [766, 270],
          [790, 286],
          [798, 314],
          [788, 342],
          [762, 358],
          [756, 404],
          [714, 404],
          [712, 358],
          [694, 346],
          [682, 352],
          [650, 352],
          [650, 304],
          [686, 304],
          [694, 282],
        ],
      },
      // Tight wooden south doorway lintel frame
      {
        id: 'merchant_south_door_beam',
        sortLocalY: 468,
        localPoly: [
          [416, 378],
          [544, 378],
          [544, 412],
          [542, 412],
          [542, 514],
          [526, 514],
          [526, 412],
          [438, 412],
          [438, 434],
          [416, 434],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_west_3_exit',
        label: 'Sair para a Rua da Curva',
        localX: 480,
        localY: 432,
        radius: 56,
        hitBox: { x: 432, y: 408, w: 96, h: 96 },
        kind: 'house_exit',
      },
      {
        id: 'house_west_3_stairs_up',
        label: 'Subir para o 2º Andar',
        localX: 480,
        localY: 204,
        radius: 58,
        hitBox: { x: 432, y: 92, w: 96, h: 140 },
        kind: 'house_stairs',
      },
      {
        id: 'house_west_3_desk',
        label: 'Ler o Livro-Razão do Mercador',
        localX: 290,
        localY: 244,
        radius: 68,
        hitBox: { x: 206, y: 120, w: 168, h: 118 },
        kind: 'examine',
        examineText:
          'Páginas repletas de contas de maçãs, especiarias e entregas destinadas à cozinha do castelo logo ao norte.',
      },
      {
        id: 'house_west_3_hearth',
        label: 'Observar a Lareira de Tijolos',
        localX: 700,
        localY: 222,
        radius: 68,
        hitBox: { x: 626, y: 80, w: 148, h: 138 },
        kind: 'examine',
        examineText:
          'Panelas de cobre brilham ao lado do fogo vivo enquanto um caldo temperado aquece no pote de barro.',
      },
      {
        id: 'house_west_3_crates',
        label: 'Examinar Maçãs e Especiarias',
        localX: 244,
        localY: 344,
        radius: 72,
        hitBox: { x: 118, y: 240, w: 220, h: 194 },
        kind: 'examine',
        examineText:
          'Os mesmos caixotes de maçãs vermelhas e verdes da banca lá fora, ao lado de sacos de açafrão e pimenta.',
      },
    ],
  },

  house_west_3_f2: {
    id: 'house_west_3_f2',
    title: 'Casa do Mercador — 2º Andar',
    subtitle: 'Aposentos privados e escritório superior do mercador',
    streetZone: 'west_street_2',
    imageUrl: houseMerchantUpstairsImgUrl,
    walkBounds: {
      minX: 114,
      maxX: 840,
      minY: 164,
      maxY: 432,
      doorMinX: 480,
      doorMaxX: 480,
      doorMaxY: 432,
    },
    spawnLocalX: 594,
    spawnLocalY: 204,
    entryLocalX: 554,
    entryLocalY: 186,
    stairs: [
      {
        interactableId: 'house_west_3_f2_stairs_down',
        targetHouseId: 'house_west_3',
        direction: 'down',
        triggerRect: { x: 538, y: 164, w: 46, h: 44 },
        walkIntoLocalX: 502,
        walkIntoLocalY: 188,
        walkFacingX: -1,
        walkFacingY: 0,
        destStartLocalX: 480,
        destStartLocalY: 152,
        destLandLocalX: 480,
        destLandLocalY: 242,
        destFacingX: 0,
        destFacingY: 1,
        chevronLocalX: 592,
        chevronLocalY: 186,
        chevronDir: 'left',
      },
    ],
    lights: [
      { localX: 122, localY: 186, radius: 56, alpha: 0.34, kind: 'torch' },
      { localX: 400, localY: 88, radius: 56, alpha: 0.34, kind: 'torch' },
      { localX: 560, localY: 88, radius: 56, alpha: 0.34, kind: 'torch' },
      { localX: 762, localY: 126, radius: 44, alpha: 0.3, kind: 'candle' },
    ],
    localColliders: [
      // Burgundy embroidered bed (upper-left)
      { x: 192, y: 114, w: 130, h: 146 },
      // Central stairwell front railing & left stairwell opening
      { x: 388, y: 190, w: 176, h: 54 },
      { x: 388, y: 146, w: 146, h: 48 },
      // Merchant private map desk with scales & candle (upper-right)
      { x: 626, y: 130, w: 158, h: 92 },
      // Tall bookshelves along east wall
      { x: 806, y: 104, w: 46, h: 248 },
      // Iron-banded locked strongbox chest (lower-right)
      { x: 786, y: 344, w: 60, h: 94 },
      // Storage chests (lower-left)
      { x: 118, y: 356, w: 128, h: 82 },
      // Cushioned armchair & small round side table (lower-left)
      { x: 266, y: 332, w: 108, h: 104 },
    ],
    occluders: [
      // Tight wooden stairwell front railing so hero passes behind railing on the steps
      {
        id: 'merchant_f2_stair_banister',
        sortLocalY: 244,
        localPoly: [
          [388, 190],
          [574, 190],
          [574, 244],
          [388, 244],
        ],
      },
      // Tight silhouette of lower-left armchair & round side table
      {
        id: 'merchant_f2_armchair',
        sortLocalY: 428,
        localPoly: [
          [290, 328],
          [326, 330],
          [340, 356],
          [338, 386],
          [368, 388],
          [372, 418],
          [362, 438],
          [336, 438],
          [330, 418],
          [314, 434],
          [282, 426],
          [264, 396],
          [272, 354],
        ],
      },
      // Tight silhouette of lower-right iron-banded strongbox
      {
        id: 'merchant_f2_strongbox',
        sortLocalY: 438,
        localPoly: [
          [792, 344],
          [840, 344],
          [846, 360],
          [846, 438],
          [786, 438],
          [786, 360],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_west_3_f2_stairs_down',
        label: 'Descer para o Térreo',
        localX: 562,
        localY: 186,
        radius: 56,
        hitBox: { x: 388, y: 136, w: 186, h: 108 },
        kind: 'house_stairs',
      },
      {
        id: 'house_west_3_f2_desk',
        label: 'Examinar os Mapas de Rotas',
        localX: 702,
        localY: 228,
        radius: 72,
        hitBox: { x: 622, y: 120, w: 162, h: 104 },
        kind: 'examine',
        examineText:
          'Mapas antigos de rotas comerciais e balanças de latão repousam sob a vela acesa no escritório do mercador.',
      },
      {
        id: 'house_west_3_f2_strongbox',
        label: 'Examinar o Cofre Reforçado',
        localX: 782,
        localY: 390,
        radius: 64,
        hitBox: { x: 786, y: 344, w: 60, h: 94 },
        kind: 'examine',
        examineText:
          'Um cofre pesado com cintas de ferro e fechadura maciça — o mercador guarda seus pertences mais valiosos aqui em cima.',
      },
      {
        id: 'house_west_3_f2_tapestry',
        label: 'Observar os Baús e a Tapeçaria',
        localX: 184,
        localY: 348,
        radius: 68,
        hitBox: { x: 118, y: 262, w: 146, h: 174 },
        kind: 'examine',
        examineText:
          'Tecidos finos e baús de viagem empilhados no canto deste segundo andar silencioso.',
      },
    ],
  },

  house_west_4: {
    id: 'house_west_4',
    title: 'Chalé da Chaminé',
    subtitle: 'Oficina de ervas, chás e poções caseiras sob a chaminé fumegante',
    streetZone: 'west_street_2',
    imageUrl: houseHerbalistImgUrl,
    walkBounds: {
      minX: 118,
      maxX: 842,
      minY: 214,
      maxY: 434,
      doorMinX: 448,
      doorMaxX: 512,
      doorMaxY: 472,
    },
    spawnLocalX: 480,
    spawnLocalY: 394,
    entryLocalX: 480,
    entryLocalY: 446,
    exitTriggerLocalY: 448,
    hearth: {
      localX: 358,
      localY: 186,
      width: 62,
      glowRadius: 156,
      hasKettle: true,
    },
    lights: [
      { localX: 274, localY: 100, radius: 48, alpha: 0.34, kind: 'lantern' },
      { localX: 444, localY: 100, radius: 48, alpha: 0.34, kind: 'lantern' },
      { localX: 100, localY: 256, radius: 46, alpha: 0.32, kind: 'lantern' },
      { localX: 860, localY: 252, radius: 46, alpha: 0.32, kind: 'lantern' },
      { localX: 690, localY: 146, radius: 44, alpha: 0.24, kind: 'vials' },
    ],
    localColliders: [
      // North-left herbalist workbench
      { x: 112, y: 158, w: 148, h: 74 },
      // Stone fireplace hearth + fire tools
      { x: 288, y: 156, w: 174, h: 66 },
      // North apothecary cabinets & tall corner shelf
      { x: 470, y: 152, w: 374, h: 68 },
      // West wall shelf + lower-left botanical desk + barrel
      { x: 88, y: 230, w: 48, h: 142 },
      { x: 140, y: 360, w: 178, h: 74 },
      // East reading nook (tea table, armchair & tall plants)
      { x: 728, y: 214, w: 120, h: 146 },
      // South-right potted plants
      { x: 660, y: 368, w: 184, h: 68 },
    ],
    occluders: [
      // Tight silhouette of the cushioned green armchair & round tea table
      {
        id: 'herbalist_armchair',
        sortLocalY: 344,
        localPoly: [
          [798, 240],
          [842, 246],
          [852, 274],
          [846, 336],
          [814, 354],
          [776, 338],
          [774, 304],
          [758, 324],
          [736, 320],
          [732, 272],
          [762, 260],
          [782, 270],
        ],
      },
      // Tight wooden south doorway lintel beam
      {
        id: 'herbalist_south_door_beam',
        sortLocalY: 468,
        localPoly: [
          [408, 380],
          [552, 380],
          [552, 414],
          [522, 414],
          [522, 434],
          [522, 412],
          [436, 412],
          [436, 514],
          [416, 514],
          [416, 412],
          [408, 412],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_west_4_exit',
        label: 'Sair para a Rua da Curva',
        localX: 480,
        localY: 432,
        radius: 56,
        hitBox: { x: 416, y: 388, w: 128, h: 108 },
        kind: 'house_exit',
      },
      {
        id: 'house_west_4_hearth',
        label: 'Observar a Chaleira na Lareira',
        localX: 358,
        localY: 224,
        radius: 66,
        hitBox: { x: 292, y: 112, w: 136, h: 108 },
        kind: 'examine',
        examineText:
          'Uma chaleira de ferro ferve lentamente sobre as brasas, soltando vapor aromático enquanto a fumaça sobe pela chaminé.',
      },
      {
        id: 'house_west_4_shelves',
        label: 'Examinar os Frascos Luminosos',
        localX: 640,
        localY: 222,
        radius: 76,
        hitBox: { x: 472, y: 66, w: 268, h: 148 },
        kind: 'examine',
        examineText:
          'Dezenas de vidros com elixires dourados, essências de flores e raízes secas iluminam a bancada do ervanário.',
      },
      {
        id: 'house_west_4_book',
        label: 'Folhear o Herbário Aberto',
        localX: 214,
        localY: 360,
        radius: 68,
        hitBox: { x: 142, y: 360, w: 138, h: 72 },
        kind: 'examine',
        examineText:
          'Páginas ilustradas à mão detalham plantas medicinais colhidas nos campos além do grande portão da cidade.',
      },
    ],
  },

  house_east_1: {
    id: 'house_east_1',
    title: 'Casa da Ala Leste',
    subtitle: 'Residência simples e acolhedora ao lado da banca de frutas',
    streetZone: 'east_street',
    imageUrl: houseEastSimpleImgUrl,
    ambientMood: 'cozy',
    walkBounds: {
      minX: 112,
      maxX: 848,
      minY: 184,
      maxY: 404,
      doorMinX: 454,
      doorMaxX: 508,
      doorMaxY: 478,
    },
    spawnLocalX: 480,
    spawnLocalY: 372,
    entryLocalX: 480,
    entryLocalY: 452,
    exitTriggerLocalY: 456,
    hearth: {
      localX: 226,
      localY: 174,
      width: 56,
      glowRadius: 158,
    },
    lights: [
      { localX: 702, localY: 132, radius: 56, alpha: 0.34, kind: 'lantern' },
      { localX: 618, localY: 100, radius: 48, alpha: 0.16, kind: 'lantern' },
    ],
    localColliders: [
      // Stone hearth fireplace, iron pot & firewood stack (upper-left)
      { x: 112, y: 120, w: 226, h: 104 },
      // Wooden wall shelf & stacked crates (north-center)
      { x: 350, y: 120, w: 214, h: 84 },
      // Bedside table with oil lamp & book (upper-right)
      { x: 672, y: 146, w: 54, h: 60 },
      // Wooden bed (upper-right)
      { x: 728, y: 128, w: 114, h: 158 },
      // Dining table & two chairs (lower-left)
      { x: 144, y: 248, w: 46, h: 46 },
      { x: 124, y: 292, w: 142, h: 98 },
      { x: 274, y: 314, w: 42, h: 64 },
      // Pair of wooden storage crates (lower-right)
      { x: 750, y: 320, w: 90, h: 56 },
    ],
    occluders: [
      // Tight silhouette of the wooden dining table, fruit bowl & right chair
      {
        id: 'east_simple_dining_table',
        sortLocalY: 382,
        localPoly: [
          [124, 290],
          [266, 290],
          [266, 314],
          [314, 314],
          [314, 378],
          [274, 378],
          [274, 366],
          [266, 366],
          [266, 392],
          [124, 392],
        ],
      },
      // Tight wooden bed footboard silhouette
      {
        id: 'east_simple_bed_foot',
        sortLocalY: 284,
        localPoly: [
          [728, 224],
          [842, 224],
          [842, 286],
          [728, 286],
        ],
      },
      // Tight south wooden doorway lintel beam & side frames
      {
        id: 'east_simple_south_door',
        sortLocalY: 472,
        localPoly: [
          [416, 376],
          [544, 376],
          [544, 408],
          [534, 408],
          [534, 514],
          [518, 514],
          [518, 408],
          [442, 408],
          [442, 514],
          [426, 514],
          [426, 408],
          [416, 408],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_east_1_exit',
        label: 'Sair para a Ala Leste',
        localX: 480,
        localY: 414,
        radius: 56,
        hitBox: { x: 424, y: 376, w: 112, h: 110 },
        kind: 'house_exit',
      },
      {
        id: 'house_east_1_hearth',
        label: 'Observar a Lareira',
        localX: 226,
        localY: 228,
        radius: 64,
        hitBox: { x: 162, y: 114, w: 132, h: 108 },
        kind: 'examine',
        examineText:
          'Um fogo tranquilo mantém esta casa simples aquecida e acolhedora.',
      },
      {
        id: 'house_east_1_table',
        label: 'Examinar a Mesa',
        localX: 196,
        localY: 336,
        radius: 74,
        hitBox: { x: 124, y: 288, w: 146, h: 102 },
        kind: 'examine',
        examineText:
          'Uma tigela com frutas frescas da banca vizinha e duas canecas sobre a mesa de madeira.',
      },
      {
        id: 'house_east_1_shelves',
        label: 'Observar as Prateleiras',
        localX: 430,
        localY: 210,
        radius: 66,
        hitBox: { x: 350, y: 80, w: 146, h: 126 },
        kind: 'examine',
        examineText:
          'Potes de cerâmica, garrafas e mantimentos organizados com simplicidade.',
      },
    ],
  },

  // ============================================================================
  // MASSIVE ABANDONED MANOR (1920x1080 per floor — 4x regular house area, 3 floors)
  // Built as a spacious, modular 3-wing foundation ready for future story elements
  // ============================================================================
  house_east_manor_f1: {
    id: 'house_east_manor_f1',
    title: 'Mansão Abandonada — Térreo',
    subtitle: 'Salões imensos e empoeirados com escadaria para o 2º andar e descida para o porão',
    streetZone: 'east_street',
    imageUrl: houseEastManorF1ImgUrl,
    mapW: 1920,
    mapH: 1080,
    ambientMood: 'abandoned',
    floorMaterial: 'wood',
    exitDoorLocalX: 960,
    walkBounds: {
      minX: 162,
      maxX: 1756,
      minY: 244,
      maxY: 960,
      doorMinX: 894,
      doorMaxX: 1026,
      doorMaxY: 1036,
    },
    spawnLocalX: 960,
    spawnLocalY: 882,
    entryLocalX: 960,
    entryLocalY: 996,
    exitTriggerLocalY: 994,
    stairs: [
      {
        interactableId: 'house_east_manor_f1_stairs_up',
        targetHouseId: 'house_east_manor_f2',
        direction: 'up',
        stepMaterial: 'wood',
        triggerRect: { x: 902, y: 374, w: 116, h: 72 },
        walkIntoLocalX: 960,
        walkIntoLocalY: 310,
        walkFacingX: 0,
        walkFacingY: -1,
        destStartLocalX: 960,
        destStartLocalY: 358,
        destLandLocalX: 960,
        destLandLocalY: 544,
        destFacingX: 0,
        destFacingY: 1,
        chevronLocalX: 960,
        chevronLocalY: 492,
        chevronDir: 'up',
      },
      {
        interactableId: 'house_east_manor_f1_stairs_basement',
        targetHouseId: 'house_east_manor_basement',
        direction: 'down',
        stepMaterial: 'stone',
        triggerRect: { x: 1456, y: 734, w: 96, h: 120 },
        walkIntoLocalX: 1624,
        walkIntoLocalY: 794,
        walkFacingX: 1,
        walkFacingY: 0,
        destStartLocalX: 1468,
        destStartLocalY: 274,
        destLandLocalX: 1636,
        destLandLocalY: 356,
        destFacingX: 1,
        destFacingY: 0,
        chevronLocalX: 1422,
        chevronLocalY: 794,
        chevronDir: 'right',
      },
    ],
    lights: [
      // Pale silver-blue moonlight spilling through tall dusty arched windows
      { localX: 816, localY: 166, radius: 130, alpha: 0.24, kind: 'moonlight' },
      { localX: 1104, localY: 166, radius: 130, alpha: 0.24, kind: 'moonlight' },
      { localX: 1492, localY: 256, radius: 120, alpha: 0.22, kind: 'moonlight' },
      { localX: 960, localY: 760, radius: 170, alpha: 0.14, kind: 'moonlight' },
    ],
    localColliders: [
      // Exterior cutaway walls defining the massive 3-wing footprint
      { x: 0, y: 0, w: 748, h: 356 },
      { x: 0, y: 806, w: 748, h: 274 },
      { x: 1174, y: 0, w: 746, h: 364 },
      { x: 1174, y: 866, w: 746, h: 214 },
      // Interior vertical partition walls (wide open doorways at south end of both walls!)
      { x: 688, y: 120, w: 60, h: 604 },
      { x: 1174, y: 120, w: 56, h: 604 },
      // Left Wing (Abandoned Banquet Dining Hall — balanced 0.80x hero-proportional furniture)
      { x: 336, y: 340, w: 192, h: 64 }, // Cold unlit stone fireplace hearth
      { x: 160, y: 444, w: 42, h: 123 }, // Far-left sideboard table
      { x: 383, y: 498, w: 96, h: 181 }, // Dusty oak banquet table
      { x: 332, y: 525, w: 45, h: 42 }, // Upper-left dining chair
      { x: 327, y: 613, w: 44, h: 40 }, // Lower-left dining chair
      { x: 492, y: 521, w: 47, h: 40 }, // Upper-right dining chair
      { x: 486, y: 621, w: 48, h: 39 }, // Lower-right broken dining chair
      // Center Grand Foyer (Grand Central Staircase railings + dark back arch)
      { x: 836, y: 236, w: 64, h: 266 },
      { x: 1020, y: 236, w: 64, h: 266 },
      { x: 890, y: 120, w: 140, h: 226 },
      // Right Wing (Neglected Library & Corner Sunken Basement Descent)
      { x: 1290, y: 323, w: 117, h: 63 }, // North-left bookshelf
      { x: 1447, y: 344, w: 70, h: 41 }, // Center iron chest under window
      { x: 1573, y: 323, w: 117, h: 63 }, // North-right bookshelf
      { x: 1303, y: 492, w: 113, h: 77 }, // Sheet-draped armchair
      { x: 1523, y: 458, w: 154, h: 84 }, // Sheet-draped sofa
      // Recessed corner stone basement stairwell north wooden railing & deep shadow drop (leaves left entry steps WIDE OPEN!)
      { x: 1436, y: 656, w: 324, h: 68 },
      { x: 1556, y: 724, w: 204, h: 142 },
    ],
    occluders: [
      // Far-left sideboard table
      {
        id: 'manor_f1_sideboard',
        sortLocalY: 572,
        localPoly: [
          [158, 421],
          [205, 421],
          [205, 572],
          [158, 572],
        ],
      },
      // Dusty oak banquet table & dining chairs silhouettes
      {
        id: 'manor_f1_banquet_table',
        sortLocalY: 684,
        localPoly: [
          [380, 468],
          [483, 468],
          [483, 687],
          [380, 687],
        ],
      },
      {
        id: 'manor_f1_chair_ul',
        sortLocalY: 568,
        localPoly: [
          [329, 485],
          [380, 485],
          [380, 570],
          [329, 570],
        ],
      },
      {
        id: 'manor_f1_chair_ll',
        sortLocalY: 655,
        localPoly: [
          [324, 577],
          [374, 577],
          [374, 657],
          [324, 657],
        ],
      },
      {
        id: 'manor_f1_chair_ur',
        sortLocalY: 562,
        localPoly: [
          [491, 479],
          [542, 479],
          [542, 564],
          [491, 564],
        ],
      },
      {
        id: 'manor_f1_chair_lr',
        sortLocalY: 661,
        localPoly: [
          [484, 599],
          [537, 599],
          [537, 663],
          [484, 663],
        ],
      },
      // Grand staircase front wooden banister posts
      {
        id: 'manor_f1_stair_left_rail',
        sortLocalY: 506,
        localPoly: [
          [836, 236],
          [900, 236],
          [900, 506],
          [836, 506],
        ],
      },
      {
        id: 'manor_f1_stair_right_rail',
        sortLocalY: 506,
        localPoly: [
          [1020, 236],
          [1084, 236],
          [1084, 506],
          [1020, 506],
        ],
      },
      // Sheet-draped armchair & sofa silhouettes
      {
        id: 'manor_f1_draped_chair',
        sortLocalY: 572,
        localPoly: [
          [1351, 438],
          [1381, 441],
          [1396, 481],
          [1423, 497],
          [1427, 544],
          [1396, 561],
          [1362, 576],
          [1326, 570],
          [1295, 555],
          [1296, 480],
          [1326, 458],
        ],
      },
      {
        id: 'manor_f1_draped_sofa',
        sortLocalY: 548,
        localPoly: [
          [1559, 402],
          [1585, 405],
          [1637, 432],
          [1682, 447],
          [1685, 528],
          [1642, 553],
          [1588, 536],
          [1545, 517],
          [1517, 503],
          [1521, 450],
        ],
      },
      // Recessed corner basement stairwell front wooden banister
      {
        id: 'manor_f1_basement_railing',
        sortLocalY: 722,
        localPoly: [
          [1430, 650],
          [1760, 650],
          [1760, 724],
          [1430, 724],
        ],
      },
      // South double-door overhead wooden lintel
      {
        id: 'manor_f1_south_door_lintel',
        sortLocalY: 1034,
        localPoly: [
          [872, 938],
          [1048, 938],
          [1048, 976],
          [1032, 976],
          [1032, 1080],
          [1014, 1080],
          [1014, 976],
          [906, 976],
          [906, 1080],
          [888, 1080],
          [888, 976],
          [872, 976],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_east_manor_f1_exit',
        label: 'Sair para a Ala Leste',
        localX: 960,
        localY: 944,
        radius: 68,
        hitBox: { x: 882, y: 938, w: 156, h: 120 },
        kind: 'house_exit',
      },
      {
        id: 'house_east_manor_f1_stairs_up',
        label: 'Subir para o 2º Andar',
        localX: 960,
        localY: 472,
        radius: 74,
        hitBox: { x: 892, y: 290, w: 136, h: 210 },
        kind: 'house_stairs',
      },
      {
        id: 'house_east_manor_f1_stairs_basement',
        label: 'Descer para o Porão',
        localX: 1474,
        localY: 786,
        radius: 78,
        hitBox: { x: 1434, y: 656, w: 326, h: 210 },
        kind: 'house_stairs',
      },
      {
        id: 'house_east_manor_f1_hearth',
        label: 'Examinar a Lareira Apagada',
        localX: 432,
        localY: 416,
        radius: 78,
        hitBox: { x: 336, y: 180, w: 192, h: 220 },
        kind: 'examine',
        examineText:
          'Cinzas frias e teias espessas cobrem a grande lareira de pedra. Há anos ninguém acende fogo nesta mansão.',
      },
    ],
  },

  house_east_manor_f2: {
    id: 'house_east_manor_f2',
    title: 'Mansão Abandonada — 2º Andar',
    subtitle: 'Ala superior silenciosa com quarto principal, galeria e arquivo antigo',
    streetZone: 'east_street',
    imageUrl: houseEastManorF2ImgUrl,
    mapW: 1920,
    mapH: 1080,
    ambientMood: 'abandoned',
    floorMaterial: 'wood',
    walkBounds: {
      minX: 162,
      maxX: 1756,
      minY: 244,
      maxY: 960,
      doorMinX: 960,
      doorMaxX: 960,
      doorMaxY: 960,
    },
    spawnLocalX: 960,
    spawnLocalY: 544,
    entryLocalX: 960,
    entryLocalY: 368,
    stairs: [
      {
        interactableId: 'house_east_manor_f2_stairs_down',
        targetHouseId: 'house_east_manor_f1',
        direction: 'down',
        stepMaterial: 'wood',
        triggerRect: { x: 902, y: 374, w: 116, h: 72 },
        walkIntoLocalX: 960,
        walkIntoLocalY: 312,
        walkFacingX: 0,
        walkFacingY: -1,
        destStartLocalX: 960,
        destStartLocalY: 356,
        destLandLocalX: 960,
        destLandLocalY: 544,
        destFacingX: 0,
        destFacingY: 1,
        chevronLocalX: 960,
        chevronLocalY: 492,
        chevronDir: 'up',
      },
    ],
    lights: [
      // Moonlight from upper gallery & wing windows
      { localX: 816, localY: 166, radius: 130, alpha: 0.24, kind: 'moonlight' },
      { localX: 1104, localY: 166, radius: 130, alpha: 0.24, kind: 'moonlight' },
      { localX: 506, localY: 244, radius: 120, alpha: 0.22, kind: 'moonlight' },
      { localX: 1492, localY: 244, radius: 120, alpha: 0.22, kind: 'moonlight' },
      // Subtle dim candle flickers aligned to balanced 0.80x bedroom furniture
      { localX: 192, localY: 425, radius: 52, alpha: 0.24, kind: 'candle' },
      { localX: 208, localY: 734, radius: 52, alpha: 0.22, kind: 'candle' },
      { localX: 673, localY: 448, radius: 48, alpha: 0.22, kind: 'candle' },
    ],
    localColliders: [
      // Exterior cutaway walls defining the massive 3-wing 2nd floor
      { x: 0, y: 0, w: 748, h: 360 },
      { x: 0, y: 806, w: 748, h: 274 },
      { x: 1174, y: 0, w: 746, h: 360 },
      { x: 1174, y: 866, w: 746, h: 214 },
      // Interior partition walls (wide open doorways at south end of both walls!)
      { x: 688, y: 120, w: 60, h: 604 },
      { x: 1174, y: 120, w: 56, h: 604 },
      // Left Wing (Abandoned Master Bedroom — balanced 0.78x hero-proportional furniture)
      { x: 163, y: 292, w: 224, h: 200 }, // Four-poster canopy bed body
      { x: 163, y: 447, w: 57, h: 57 }, // Bedside nightstand
      { x: 350, y: 423, w: 59, h: 61 }, // Bed footstool bench
      { x: 560, y: 324, w: 89, h: 64 }, // Dusty oak wardrobe
      { x: 650, y: 483, w: 41, h: 87 }, // East candle console table
      { x: 163, y: 747, w: 107, h: 59 }, // Lower-left candle bench
      // Center Gallery (Grand Staircase railings & upper alcove wall)
      { x: 836, y: 236, w: 64, h: 266 },
      { x: 1020, y: 236, w: 64, h: 266 },
      { x: 890, y: 120, w: 140, h: 224 },
      // Right Wing (Abandoned Archive & Study — balanced 0.80x hero-proportional furniture)
      { x: 1290, y: 323, w: 117, h: 63 }, // North-left bookcase
      { x: 1447, y: 344, w: 70, h: 41 }, // Center iron chest
      { x: 1573, y: 323, w: 117, h: 63 }, // North-right bookcase
      { x: 1303, y: 489, w: 113, h: 77 }, // Sheet-draped armchair
      { x: 1523, y: 455, w: 154, h: 84 }, // Sheet-draped sofa
      { x: 1625, y: 647, w: 53, h: 56 }, // Archive wooden chair
      { x: 1684, y: 628, w: 72, h: 107 }, // Archive writing desk
      { x: 1252, y: 806, w: 80, h: 62 }, // South chest 1
      { x: 1375, y: 812, w: 76, h: 56 }, // South chest 2
      { x: 1540, y: 816, w: 78, h: 52 }, // South chest 3
      { x: 1660, y: 798, w: 84, h: 70 }, // South chest 4
    ],
    occluders: [
      // Canopy bed draped front canopy, wooden posts, nightstand & footstool
      {
        id: 'manor_f2_canopy_bed',
        sortLocalY: 494,
        localPoly: [
          [169, 217],
          [393, 217],
          [393, 496],
          [169, 496],
        ],
      },
      {
        id: 'manor_f2_nightstand',
        sortLocalY: 505,
        localPoly: [
          [161, 417],
          [222, 417],
          [222, 507],
          [161, 507],
        ],
      },
      {
        id: 'manor_f2_bed_bench',
        sortLocalY: 485,
        localPoly: [
          [347, 404],
          [412, 404],
          [412, 487],
          [347, 487],
        ],
      },
      {
        id: 'manor_f2_wardrobe',
        sortLocalY: 388,
        localPoly: [
          [557, 245],
          [653, 245],
          [653, 390],
          [557, 390],
        ],
      },
      {
        id: 'manor_f2_east_console',
        sortLocalY: 571,
        localPoly: [
          [649, 445],
          [693, 445],
          [693, 573],
          [649, 573],
        ],
      },
      {
        id: 'manor_f2_lower_table',
        sortLocalY: 804,
        localPoly: [
          [163, 723],
          [274, 723],
          [274, 806],
          [163, 806],
        ],
      },
      // Grand staircase front banister railings
      {
        id: 'manor_f2_stair_left_rail',
        sortLocalY: 506,
        localPoly: [
          [836, 236],
          [900, 236],
          [900, 506],
          [836, 506],
        ],
      },
      {
        id: 'manor_f2_stair_right_rail',
        sortLocalY: 506,
        localPoly: [
          [1020, 236],
          [1084, 236],
          [1084, 506],
          [1020, 506],
        ],
      },
      // Sheet-draped armchair & sofa
      {
        id: 'manor_f2_draped_chair',
        sortLocalY: 569,
        localPoly: [
          [1351, 435],
          [1381, 438],
          [1396, 478],
          [1423, 494],
          [1427, 541],
          [1396, 558],
          [1362, 573],
          [1326, 567],
          [1295, 552],
          [1296, 477],
          [1326, 455],
        ],
      },
      {
        id: 'manor_f2_draped_sofa',
        sortLocalY: 545,
        localPoly: [
          [1559, 399],
          [1585, 402],
          [1637, 429],
          [1682, 444],
          [1685, 525],
          [1642, 550],
          [1588, 533],
          [1545, 514],
          [1517, 500],
          [1521, 447],
        ],
      },
      // Archive wooden chair & writing desk
      {
        id: 'manor_f2_archive_chair',
        sortLocalY: 704,
        localPoly: [
          [1622, 614],
          [1679, 614],
          [1679, 706],
          [1622, 706],
        ],
      },
      {
        id: 'manor_f2_archive_desk',
        sortLocalY: 736,
        localPoly: [
          [1683, 607],
          [1758, 607],
          [1758, 738],
          [1683, 738],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_east_manor_f2_stairs_down',
        label: 'Descer para o Térreo',
        localX: 960,
        localY: 472,
        radius: 74,
        hitBox: { x: 892, y: 290, w: 136, h: 210 },
        kind: 'house_stairs',
      },
      {
        id: 'house_east_manor_f2_bed',
        label: 'Examinar o Quarto Principal',
        localX: 304,
        localY: 512,
        radius: 90,
        hitBox: { x: 162, y: 217, w: 250, h: 290 },
        kind: 'examine',
        examineText:
          'Cortinas azuis rasgadas pendem do dossel empoeirado. Os antigos senhores desta mansão partiram às pressas.',
      },
      {
        id: 'house_east_manor_f2_archive_desk',
        label: 'Examinar os Papéis do Arquivo',
        localX: 1648,
        localY: 672,
        radius: 82,
        hitBox: { x: 1622, y: 607, w: 136, h: 131 },
        kind: 'examine',
        examineText:
          'Cartas antigas, baús trancados e móveis cobertos por lençóis aguardam no silêncio deste segundo andar.',
      },
    ],
  },

  house_east_manor_basement: {
    id: 'house_east_manor_basement',
    title: 'Mansão Abandonada — Porão',
    subtitle: 'Subsolo de pedra com escritório destruído de runas, pilares e câmara de baús',
    streetZone: 'east_street',
    imageUrl: houseEastManorBasementImgUrl,
    mapW: 1920,
    mapH: 1080,
    ambientMood: 'basement',
    floorMaterial: 'stone',
    walkBounds: {
      minX: 162,
      maxX: 1756,
      minY: 244,
      maxY: 960,
      doorMinX: 960,
      doorMaxX: 960,
      doorMaxY: 960,
    },
    spawnLocalX: 1636,
    spawnLocalY: 356,
    entryLocalX: 1468,
    entryLocalY: 274,
    stairs: [
      {
        interactableId: 'house_east_manor_basement_stairs_up',
        targetHouseId: 'house_east_manor_f1',
        direction: 'up',
        stepMaterial: 'stone',
        triggerRect: { x: 1548, y: 290, w: 56, h: 94 },
        walkIntoLocalX: 1396,
        walkIntoLocalY: 238,
        walkFacingX: -1,
        walkFacingY: 0,
        destStartLocalX: 1580,
        destStartLocalY: 792,
        destLandLocalX: 1404,
        destLandLocalY: 792,
        destFacingX: -1,
        destFacingY: 0,
        chevronLocalX: 1618,
        chevronLocalY: 340,
        chevronDir: 'left',
      },
    ],
    lights: [
      // Four flickering iron wall torches illuminating the massive stone cellar
      { localX: 838, localY: 128, radius: 158, alpha: 0.44, kind: 'torch' },
      { localX: 1082, localY: 128, radius: 158, alpha: 0.44, kind: 'torch' },
      { localX: 1702, localY: 224, radius: 152, alpha: 0.44, kind: 'torch' },
      { localX: 1628, localY: 576, radius: 154, alpha: 0.44, kind: 'torch' },
    ],
    localColliders: [
      // Exterior thick stone masonry cutouts for the 3-wing subterranean plan
      { x: 0, y: 0, w: 744, h: 254 },
      { x: 0, y: 814, w: 744, h: 266 },
      { x: 1172, y: 0, w: 748, h: 274 },
      { x: 1172, y: 868, w: 748, h: 212 },
      // Left vertical stone partition wall (leaves lower passage y:736..814 WIDE OPEN to wine cellar!)
      { x: 686, y: 120, w: 58, h: 616 },
      // Right vertical stone partition walls (leaves upper-middle hallway y:376..474 WIDE OPEN!)
      { x: 1172, y: 120, w: 62, h: 256 },
      { x: 1172, y: 474, w: 62, h: 420 },
      // Horizontal stone wall between Staircase Hall & Lower-Right Chest Vault (open doorway x:1456..1558!)
      { x: 1224, y: 474, w: 232, h: 122 },
      { x: 1558, y: 474, w: 212, h: 122 },
      // Center Subterranean Hall — 4 stone support columns (tight foot-base colliders)
      { x: 812, y: 392, w: 52, h: 58 },
      { x: 1058, y: 392, w: 52, h: 58 },
      { x: 812, y: 678, w: 52, h: 58 },
      { x: 1058, y: 678, w: 52, h: 58 },
      // Left Wing — Hero-Proportional Ruined Study Furniture (tight base-hugging colliders)
      { x: 206, y: 244, w: 132, h: 66 }, // North-west standing bookshelf
      { x: 338, y: 244, w: 134, h: 98 }, // Tilted/collapsed middle bookcase & top spilled books
      { x: 472, y: 244, w: 140, h: 66 }, // North-east standing bookshelf
      { x: 168, y: 468, w: 102, h: 86 }, // West archive cabinet body
      { x: 268, y: 486, w: 22, h: 68 }, // West archive cabinet open doors
      { x: 474, y: 462, w: 178, h: 90 }, // Broken wooden research desk base
      { x: 548, y: 552, w: 102, h: 68 }, // Overturned wooden chair beside desk
      { x: 164, y: 718, w: 92, h: 84 }, // Smashed bottom-left wooden crate (main body)
      { x: 248, y: 744, w: 46, h: 58 }, // Smashed bottom-left wooden crate (front corner & purple tome)
      // Single continuous stone staircase masonry support (leaves right foot steps x:1548..1604 & south hallway y:384..474 WIDE OPEN!)
      { x: 1234, y: 240, w: 314, h: 144 },
      // Lower-Right Vault antique iron-bound chests (rescaled proportional chests)
      { x: 1240, y: 642, w: 126, h: 46 },
      { x: 1238, y: 756, w: 38, h: 100 },
      { x: 1592, y: 642, w: 64, h: 46 },
      { x: 1712, y: 722, w: 44, h: 134 },
    ],
    occluders: [
      // Form-fitting 2.5D silhouettes of all 4 tall weathered stone columns
      {
        id: 'manor_b1_pillar_ul',
        sortLocalY: 448,
        localPoly: [
          [808, 282],
          [866, 282],
          [866, 450],
          [808, 450],
        ],
      },
      {
        id: 'manor_b1_pillar_ur',
        sortLocalY: 448,
        localPoly: [
          [1054, 282],
          [1112, 282],
          [1112, 450],
          [1054, 450],
        ],
      },
      {
        id: 'manor_b1_pillar_ll',
        sortLocalY: 734,
        localPoly: [
          [808, 566],
          [866, 566],
          [866, 736],
          [808, 736],
        ],
      },
      {
        id: 'manor_b1_pillar_lr',
        sortLocalY: 734,
        localPoly: [
          [1054, 566],
          [1112, 566],
          [1112, 736],
          [1054, 736],
        ],
      },
      // Horizontal vault stone wall lip overhead when standing behind it
      {
        id: 'manor_b1_vault_wall_left',
        sortLocalY: 590,
        localPoly: [
          [1224, 466],
          [1456, 466],
          [1456, 594],
          [1224, 594],
        ],
      },
      {
        id: 'manor_b1_vault_wall_right',
        sortLocalY: 590,
        localPoly: [
          [1558, 466],
          [1770, 466],
          [1770, 594],
          [1558, 594],
        ],
      },
    ],
    localInteractables: [
      {
        id: 'house_east_manor_basement_stairs_up',
        label: 'Subir para o Térreo',
        localX: 1590,
        localY: 344,
        radius: 78,
        hitBox: { x: 1272, y: 170, w: 326, h: 214 },
        kind: 'house_stairs',
      },
      {
        id: 'house_east_manor_basement_tape',
        label: 'Examinar a Fita Cassete',
        localX: 514,
        localY: 488,
        radius: 96,
        hitBox: { x: 496, y: 472, w: 36, h: 32 },
        kind: 'examine',
        examineText:
          'Uma fita cassete antiga deixada em cima da mesa quebrada, marcada com tinta roxa... Ainda não há áudio gravado para reproduzir no tocador portátil.',
      },
      {
        id: 'house_east_manor_basement_grate',
        label: 'Examinar a Grade de Ferro',
        localX: 1502,
        localY: 770,
        radius: 72,
        hitBox: { x: 1456, y: 730, w: 94, h: 78 },
        kind: 'examine',
        examineText:
          'Uma grade pesada de ferro enferrujado cobre um poço escuro sob a câmara de pedra do porão.',
      },
      {
        id: 'house_east_manor_basement_vault_chests',
        label: 'Examinar os Baús do Porão',
        localX: 1304,
        localY: 704,
        radius: 78,
        hitBox: { x: 1240, y: 642, w: 128, h: 50 },
        kind: 'examine',
        examineText:
          'Baús reforçados com cintas de ferro alinhados na câmara subterrânea — silenciosos e ainda lacrados.',
      },
    ],
  },
};

export function getHouseInteriorColliders(houseId: HouseInteriorId): Rect[] {
  const origin = HOUSE_WORLD_ORIGINS[houseId];
  return HOUSE_INTERIOR_DEFS[houseId].localColliders.map((r) => ({
    x: origin.mapX + r.x * HOUSE_WORLD_SCALE,
    y: origin.mapY + r.y * HOUSE_WORLD_SCALE,
    w: r.w * HOUSE_WORLD_SCALE,
    h: r.h * HOUSE_WORLD_SCALE,
  }));
}

export function getHouseInteriorInteractables(houseId: HouseInteriorId): Interactable[] {
  const origin = HOUSE_WORLD_ORIGINS[houseId];
  return HOUSE_INTERIOR_DEFS[houseId].localInteractables.map((item) => {
    const wx = origin.mapX + item.localX * HOUSE_WORLD_SCALE;
    const wy = origin.mapY + item.localY * HOUSE_WORLD_SCALE;
    const cueY =
      item.kind === 'house_exit'
        ? wy + 18
        : item.kind === 'house_stairs'
          ? wy - 44
          : wy - 34;
    return {
      id: item.id,
      label: item.label,
      x: wx,
      y: wy,
      cueX: wx,
      cueY,
      radius: Math.max(36, Math.round(item.radius * HOUSE_WORLD_SCALE)),
      hitBox: {
        x: origin.mapX + item.hitBox.x * HOUSE_WORLD_SCALE,
        y: origin.mapY + item.hitBox.y * HOUSE_WORLD_SCALE,
        w: item.hitBox.w * HOUSE_WORLD_SCALE,
        h: item.hitBox.h * HOUSE_WORLD_SCALE,
      },
      kind: item.kind,
      examineText: item.examineText,
    };
  });
}

export function clampHouseInteriorPlayerPosition(
  houseId: HouseInteriorId,
  x: number,
  y: number
): Vec2 {
  const origin = HOUSE_WORLD_ORIGINS[houseId];
  const wb = HOUSE_INTERIOR_DEFS[houseId].walkBounds;
  let lx = Math.max(wb.minX, Math.min(wb.maxX, (x - origin.mapX) / HOUSE_WORLD_SCALE));
  let ly = (y - origin.mapY) / HOUSE_WORLD_SCALE;

  const inExitDoor = lx >= wb.doorMinX && lx <= wb.doorMaxX;
  ly = Math.max(wb.minY, Math.min(inExitDoor ? wb.doorMaxY : wb.maxY, ly));

  // Keep player smoothly inside the south exit doorway jambs when stepping into the threshold
  if (ly > wb.maxY) {
    if (lx < wb.doorMinX) {
      const penX = wb.doorMinX - lx;
      const penY = ly - wb.maxY;
      if (penX < penY) lx = wb.doorMinX;
      else ly = wb.maxY;
    } else if (lx > wb.doorMaxX) {
      const penX = lx - wb.doorMaxX;
      const penY = ly - wb.maxY;
      if (penX < penY) lx = wb.doorMaxX;
      else ly = wb.maxY;
    }
  }

  return {
    x: origin.mapX + lx * HOUSE_WORLD_SCALE,
    y: origin.mapY + ly * HOUSE_WORLD_SCALE,
  };
}
