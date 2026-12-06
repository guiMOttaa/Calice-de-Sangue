export type GamePhase =
  | 'CHAPTERS'
  | 'TITLE'
  | 'OPENING_CUTSCENE'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE';

export type StreetHouseId =
  | 'house_west_1'
  | 'house_west_2'
  | 'house_west_3'
  | 'house_west_4'
  | 'house_east_1'
  | 'house_east_manor_f1';

export type HouseInteriorId =
  | StreetHouseId
  | 'house_west_1_f2'
  | 'house_west_3_f2'
  | 'house_east_manor_f2'
  | 'house_east_manor_basement';

export type ZoneId =
  | 'study'
  | 'corridor'
  | 'plaza'
  | 'west_street'
  | 'west_street_2'
  | 'east_street'
  | 'castle_bridge'
  | 'castle_courtyard'
  | 'castle_hall'
  | 'castle_mausoleum'
  | 'castle_west_corridor'
  | HouseInteriorId;

export type KeySpotId =
  | 'desk_drawer'
  | 'examine_corner_books'
  | 'examine_north_shelf_left'
  | 'examine_north_shelf_right'
  | 'examine_west_shelf'
  | 'examine_divider_shelf'
  | 'examine_tv';

export type InteractAnimKind =
  | 'none'
  | 'talk'
  | 'drawer'
  | 'shelf'
  | 'floor_books'
  | 'tv_crouch';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  id?: string;
}

export interface FloorRegion {
  id: string;
  zone: ZoneId;
  x: number;
  y: number;
  w: number;
  h: number;
  material: 'wood' | 'stone' | 'cobble';
}

export interface WallBlock {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Whether the southern face is visible in 2.5D projection */
  showSouthFace?: boolean;
  /** Material tone */
  style: 'study_slate' | 'corridor_stone';
}

export type PropKind =
  | 'rug'
  | 'bookshelf_h'
  | 'bookshelf_v'
  | 'corner_desk'
  | 'desk_chair'
  | 'tv_stand'
  | 'side_table'
  | 'book_pile'
  | 'loose_papers'
  | 'crate'
  | 'wall_sconce'
  | 'study_door'
  | 'large_gate'
  | 'npc_watcher'
  | 'backpack_pickup'
  | 'plaza_fountain'
  | 'plaza_shop'
  | 'plaza_tent'
  | 'plaza_house'
  | 'plaza_amphora'
  | 'plaza_lamp'
  | 'plaza_bench'
  | 'plaza_tree'
  | 'plaza_banner'
  | 'plaza_balustrade'
  | 'plaza_planter'
  | 'arrival_gate';

export interface PropEntity {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Y coordinate used for 2.5D depth sorting (typically base bottom y) */
  sortY: number;
  /** Whether the prop blocks player movement */
  solid: boolean;
  /** Optional collision inset so 2.5D tops don't block awkwardly */
  collider?: Rect;
  /** Optional visual metadata */
  variant?: number;
  /** Optional interactable ID linked to this prop */
  interactableId?: string;
  /** Whether this prop blocks light/sightlines when closed */
  blocksSight?: boolean;
}

export interface Interactable {
  id: string;
  label: string;
  /** World center for proximity and click detection */
  x: number;
  y: number;
  /** Interaction radius in world pixels */
  radius: number;
  /** Click hit box */
  hitBox: Rect;
  kind:
    | 'desk_drawer'
    | 'desk_drawer_left'
    | 'study_door'
    | 'large_gate'
    | 'examine'
    | 'npc_watcher'
    | 'backpack_pickup'
    | 'plaza_shop'
    | 'plaza_fountain'
    | 'plaza_overlook'
    | 'plaza_alley'
    | 'plaza_gateway'
    | 'house_door'
    | 'house_exit'
    | 'house_stairs'
    | 'castle_guard'
    | 'castle_hall_exit'
    | 'mausoleum_prisoner'
    | 'mausoleum_exit'
    | 'west_corridor_door'
    | 'west_corridor_exit'
    | 'tape_player_pickup';
  /** Optional world coordinates for the floating interaction button so it never obstructs NPC faces */
  cueX?: number;
  cueY?: number;
  /** Default examine message if kind === 'examine' */
  examineText?: string;
}

export interface SecondaryInteractTarget {
  id: 'tv_power' | 'desk_lamp';
  triggerX: number;
  triggerY: number;
  radius: number;
  cueX: number;
  cueY: number;
}

export interface LightSource {
  id: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  flicker?: boolean;
  zone: ZoneId;
}

export type InventoryItemId =
  | 'flashlight'
  | 'brass_key'
  | 'backpack_3'
  | 'secret_code_note'
  | 'tape_player';
export type InventoryZone = 'hands' | 'bag';

export interface InventoryItem {
  id: InventoryItemId;
  name: string;
  description: string;
  inspectDetail?: string;
  backpackSlots?: number;
  secretCode?: string;
  /** When true, the item can be rearranged freely between hands and backpack but never deleted or removed */
  permanent?: boolean;
}

export interface InventorySlotRef {
  zone: InventoryZone;
  index: number;
}

export interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export interface NarrativeMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'discovery' | 'locked' | 'ominous';
  timestamp: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  facingX: number;
  facingY: number;
  walkCycle: number;
  isMoving: boolean;
  interactAnim: number;
  interactDuration: number;
  interactKind: InteractAnimKind;
  footstepTimer: number;
}

export type GateFlashPhase = 'none' | 'flash_in' | 'flash_out';
export type ArrivalGatePhase = 'none' | 'closing' | 'vanishing' | 'gone';
export type PlazaArrivalPhase = 'none' | 'stumble' | 'fallen' | 'rising' | 'confused';

export const GATE_FLASH_IN_DURATION = 1.55;
export const GATE_FLASH_OUT_DURATION = 1.35;

export interface PlazaArrivalCutsceneState {
  active: boolean;
  phase: PlazaArrivalPhase;
  timer: number;
  impactTriggered: boolean;
  riseDustTriggered: boolean;
}

export type PlazaExitSide = 'west' | 'east' | 'north' | 'south';

export type PlazaExitDestination =
  | 'west_street'
  | 'west_street_2'
  | 'east_street'
  | 'castle_bridge'
  | 'castle_courtyard'
  | 'castle_hall'
  | 'castle_mausoleum'
  | 'castle_west_corridor'
  | 'plaza'
  | 'preview_east';

export interface PlazaExitTransitionState {
  active: boolean;
  side: PlazaExitSide;
  destination: PlazaExitDestination;
  swapped: boolean;
  phase: 'none' | 'walk_out' | 'hold' | 'return_walk';
  timer: number;
  startX: number;
  startY: number;
  stepAccum: number;
}

export interface HouseDoorTransitionState {
  active: boolean;
  direction: 'enter' | 'exit' | 'stairs';
  houseId: HouseInteriorId;
  targetHouseId?: HouseInteriorId;
  streetZone: 'west_street' | 'west_street_2' | 'east_street';
  phase: 'none' | 'opening_door' | 'walk_in' | 'step_out' | 'closing_door';
  timer: number;
  doorOpenAmount: number;
  startX: number;
  startY: number;
  swapped: boolean;
}

export type PlazaShopId =
  | 'shop_bakery'
  | 'shop_blacksmith'
  | 'shop_alchemy'
  | 'shop_tailor'
  | 'shop_market'
  | 'shop_books';

export interface PlazaShopWare {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  reaction: string;
}

export interface PlazaShopDef {
  id: PlazaShopId;
  name: string;
  subtitle: string;
  merchantName: string;
  merchantRole: string;
  greeting: string;
  accentHex: string;
  wares: PlazaShopWare[];
}

export interface ActiveShopState {
  shop: PlazaShopDef;
  coins: number;
  purchasedIds: string[];
  merchantNote: string | null;
  isSpeaking: boolean;
  speechDuration: number;
  speechToken: number;
}

export type PlazaNpcAppearance =
  | 'townsman'
  | 'townswoman'
  | 'noble'
  | 'merchant'
  | 'guard'
  | 'child'
  | 'elder';

export type PlazaNpcBehavior =
  | 'stroll_circle'
  | 'chat_pair'
  | 'shop_browser'
  | 'family_walk'
  | 'family_child'
  | 'vendor_tend';

export interface PlazaNpc {
  id: string;
  name: string;
  appearance: PlazaNpcAppearance;
  behavior: PlazaNpcBehavior;
  tunicColor: string;
  cloakColor: string;
  hairColor: string;
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  walkCycle: number;
  isMoving: boolean;
  /** Circular orbit or waypoint route parameters */
  anchorX: number;
  anchorY: number;
  orbitRx?: number;
  orbitRy?: number;
  orbitAngle?: number;
  orbitSpeed?: number;
  /** Optional parent ID so a child walks cleanly beside a parent */
  followNpcId?: string;
  followOffsetX?: number;
  followOffsetY?: number;
  /** Pause timer for chatting / browsing */
  pauseTimer: number;
  /** Ambient chatter bubble */
  speechText: string | null;
  speechTimer: number;
  chatterLines: string[];
  nextChatterCooldown: number;
}

export interface LevelProgress {
  keyLocationId: KeySpotId;
  flashlightLocationId: 'desk_drawer_left' | 'desk_drawer';
  leftDrawerSearched: boolean;
  drawerSearched: boolean;
  leftDrawerOpen: boolean;
  rightDrawerOpen: boolean;
  hasFlashlight: boolean;
  flashlightOn: boolean;
  activeHandItemId: InventoryItemId | null;
  hasBackpack: boolean;
  equippedBackpack: InventoryItem | null;
  bagCapacity: number;
  hasTapePlayer: boolean;
  collectedTapes: string[];
  listenedTapes: string[];
  hasKey: boolean;
  doorUnlocked: boolean;
  doorOpen: boolean;
  doorOpenAmount: number; // 0 (closed) -> 1 (fully open)
  doorShakeTimer: number;
  tvOn: boolean;
  tvMode: 'off' | 'news' | 'static';
  tvNewsCompleted: boolean;
  tvLightSurgePhase: TvLightSurgePhase;
  tvLightSurgeTimer: number;
  deskLampOn: boolean;
  gateTriggered: boolean;
  gateTransitionTimer: number;
  gateFlashPhase: GateFlashPhase;
  gateFlashTimer: number;
  arrivalGatePhase: ArrivalGatePhase;
  arrivalGateTimer: number;
  arrivalGateOpenAmount: number;
  plazaGatewayLightAlpha: number;
  plazaCoins: number;
  purchasedWares: Set<string>;
  visitedShops: Set<string>;
  currentZone: ZoneId;
  inspectedIds: Set<string>;
  npcSpokenOnce: boolean;
  npcTalkCount: number;
  npcSpeechBubble: string | null;
  npcSpeechTimer: number;
  npcSpeechAnchor?: Vec2 | null;
  secretRoomCode: string;
  scribeSecretCompleted: boolean;
}

export type ProtagonistEmotion = 'neutral' | 'annoyed' | 'worried' | 'angry';

export interface DialogueState {
  active: boolean;
  speakerId: 'npc_watcher' | 'shop_books' | 'protagonist';
  speakerName: string;
  clipIndex: number;
  totalClips: number;
  text: string;
  isSpeaking: boolean;
  protagonistReaction: string;
  protagonistEmotion?: ProtagonistEmotion;
}

export type TvLightSurgePhase = 'none' | 'flickering' | 'blackout' | 'recovering';

export type IntroCutscenePhase = 'none' | 'sleeping' | 'startled' | 'standing';

export const INTRO_WAKE_VOICE_START = 3.65;
export const INTRO_SLEEP_END = 5.37;
export const INTRO_STARTLE_END = 7.0;
export const INTRO_TOTAL_DURATION = 7.95;

export interface IntroCutsceneState {
  active: boolean;
  phase: IntroCutscenePhase;
  timer: number;
  wakeAudioTriggered: boolean;
  wakeSubtitleTriggered: boolean;
}

export type AudioLanguageMode = 'dubbed' | 'subtitled';
export type SubtitleSize = 'small' | 'medium' | 'large';
export type ColorblindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export type ControlAction =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'interact'
  | 'secondaryInteract'
  | 'inventory'
  | 'mute'
  | 'pause';

export type KeyBindings = Record<ControlAction, string>;

export interface GameSettings {
  musicVolume: number;
  speechVolume: number;
  mode: AudioLanguageMode;
  subtitleSize: SubtitleSize;
  subtitleBgOpacity: number;
  monoAudio: boolean;
  colorblindMode: ColorblindMode;
  controls: KeyBindings;
}

export interface SubtitleCue {
  id: number;
  speaker?: string;
  text: string;
  duration: number;
}

export interface GameSaveData {
  version: 1;
  chapter: number;
  savedAt: number;
  zoneName: string;
  objectiveText: string;
  player: {
    x: number;
    y: number;
    facingX: number;
    facingY: number;
  };
  camera: {
    x: number;
    y: number;
  };
  progress: {
    keyLocationId: KeySpotId;
    flashlightLocationId: 'desk_drawer_left' | 'desk_drawer';
    leftDrawerSearched: boolean;
    drawerSearched: boolean;
    leftDrawerOpen: boolean;
    rightDrawerOpen: boolean;
    hasFlashlight: boolean;
    flashlightOn: boolean;
    activeHandItemId: InventoryItemId | null;
    hasBackpack: boolean;
    equippedBackpack: InventoryItem | null;
    bagCapacity: number;
    hasTapePlayer?: boolean;
    collectedTapes?: string[];
    listenedTapes?: string[];
    hasKey: boolean;
    doorUnlocked: boolean;
    doorOpen: boolean;
    doorOpenAmount: number;
    tvOn: boolean;
    tvNewsCompleted?: boolean;
    deskLampOn: boolean;
    currentZone: ZoneId;
    inspectedIds: string[];
    npcSpokenOnce: boolean;
    npcTalkCount: number;
    arrivalGatePhase?: ArrivalGatePhase;
    plazaGatewayLightAlpha?: number;
    plazaCoins?: number;
    purchasedWares?: string[];
    visitedShops?: string[];
    secretRoomCode?: string;
    scribeSecretCompleted?: boolean;
  };
  hands: (InventoryItem | null)[];
  bag: (InventoryItem | null)[];
  activeHandIndex: number;
}



