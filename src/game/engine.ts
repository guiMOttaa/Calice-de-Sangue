import {
  BLACKSMITH_GREETING_CLIP,
  BLACKSMITH_IDLE_CLIPS,
  BLACKSMITH_PURCHASE_CLIPS,
  DUNGEON_CAPTAIN_CLIPS,
  DungeonDialogueClipKey,
  KING_DIALOGUE_CLIPS,
  KING_DIALOGUE_SEQUENCE,
  KNIGHT_CAPTURE_CLIPS,
  NPC_VOICE_CLIPS,
  SCRIBE_GREETING_CLIP,
  SCRIBE_IDLE_CLIPS,
  SCRIBE_PURCHASE_CLIPS,
  SCRIBE_SECRET_REVEAL_CLIP,
  SCRIBE_SECRET_WHISPER_CLIP,
  STUDY_LOCKED_DOOR_VOICE_CLIP,
  soundEngine,
} from './audio';
import { createTapePlayerItem, getTapeDefinition } from './tapeData';
import { GAMEPAD_PRIORITY, GamepadEvent, gamepadManager } from './gamepad';
import {
  clampHouseInteriorPlayerPosition,
  createStreetHouseDoorInteractables,
  getHouseCenter,
  getHouseIdFromDoorInteractable,
  getHouseInteriorColliders,
  getHouseInteriorInteractables,
  getHouseSize,
  getHouseStairLinks,
  HOUSE_INTERIOR_DEFS,
  HOUSE_MAP_H,
  HOUSE_MAP_W,
  HOUSE_WORLD_ORIGINS,
  houseArtToWorldX,
  houseArtToWorldY,
  houseWorldToArtX,
  houseWorldToArtY,
  isAbandonedManorZone,
  isHouseInteriorZone,
  isStreetHouseId,
  STREET_HOUSE_DOORS,
} from './houseData';
import { createLevelOne, KEY_HIDING_SPOTS, LevelDefinition } from './levelData';
import {
  buildCastleHallInteractables,
  CASTLE_HALL_CENTER_X,
  CASTLE_HALL_CENTER_Y,
  CASTLE_HALL_COLLIDERS,
  CASTLE_HALL_MAP_H,
  CASTLE_HALL_MAP_W,
  CASTLE_HALL_MAP_X,
  CASTLE_HALL_MAP_Y,
  CASTLE_HALL_SPAWN_SOUTH_X,
  CASTLE_HALL_SPAWN_SOUTH_Y,
  CASTLE_HALL_WING_EXITS,
  CASTLE_PATROL_TALK_LINES,
  CASTLE_STAIR_BLOCK_LINES,
  CastleHallRuntimeState,
  clampCastleHallPlayerPosition,
  createInitialCastleHallState,
} from './castleHallData';
import {
  buildCastleMausoleumInteractables,
  CASTLE_MAUSOLEUM_CENTER_X,
  CASTLE_MAUSOLEUM_CENTER_Y,
  CASTLE_MAUSOLEUM_ENTRY_X,
  CASTLE_MAUSOLEUM_ENTRY_Y,
  CASTLE_MAUSOLEUM_MAP_H,
  CASTLE_MAUSOLEUM_MAP_W,
  CASTLE_MAUSOLEUM_MAP_X,
  CASTLE_MAUSOLEUM_MAP_Y,
  CASTLE_MAUSOLEUM_SPAWN_X,
  CASTLE_MAUSOLEUM_SPAWN_Y,
  CastleMausoleumRuntimeState,
  clampCastleMausoleumPlayerPosition,
  createInitialCastleMausoleumState,
  getCastleMausoleumColliders,
  getMausoleumStairCenterY,
  getMausoleumStairFootY,
  MAUSOLEUM_PLAYER_CELL,
  setMausoleumPlayerCellDoor,
  setMausoleumPlayerImprisoned,
  stepPlayerOnMausoleumStairs,
  updateCastleMausoleumState,
} from './castleMausoleumData';
import { preloadCastleMausoleumAssets } from './castleMausoleumRenderer';
import {
  buildCastleWestCorridorInteractables,
  CASTLE_WEST_CORRIDOR_CENTER_X,
  CASTLE_WEST_CORRIDOR_CENTER_Y,
  CASTLE_WEST_CORRIDOR_ENTRY_X,
  CASTLE_WEST_CORRIDOR_ENTRY_Y,
  CASTLE_WEST_CORRIDOR_MAP_H,
  CASTLE_WEST_CORRIDOR_MAP_W,
  CASTLE_WEST_CORRIDOR_MAP_X,
  CASTLE_WEST_CORRIDOR_MAP_Y,
  CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_X,
  CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_Y,
  CASTLE_WEST_CORRIDOR_ROYAL_GATE_SPAWN_X,
  CASTLE_WEST_CORRIDOR_ROYAL_GATE_SPAWN_Y,
  CASTLE_WEST_CORRIDOR_SPAWN_X,
  CASTLE_WEST_CORRIDOR_SPAWN_Y,
  CastleWestCorridorRuntimeState,
  clampCastleWestCorridorPlayerPosition,
  createInitialCastleWestCorridorState,
  getCastleWestCorridorColliders,
  isWestCorridorDoorId,
  setWestCorridorRoyalGateOpen,
  triggerWestCorridorDoorRattle,
  updateCastleWestCorridorState,
  WEST_CORRIDOR_DOORS,
  WEST_CORRIDOR_MIN_LY,
  WEST_CORRIDOR_ROYAL_DOOR,
} from './castleWestCorridorData';
import { preloadCastleWestCorridorAssets } from './castleWestCorridorRenderer';
import {
  buildCastleThroneRoomInteractables,
  CASTLE_THRONE_ROOM_CENTER_X,
  CASTLE_THRONE_ROOM_CENTER_Y,
  CASTLE_THRONE_ROOM_ENTRY_X,
  CASTLE_THRONE_ROOM_ENTRY_Y,
  CASTLE_THRONE_ROOM_MAP_H,
  CASTLE_THRONE_ROOM_MAP_W,
  CASTLE_THRONE_ROOM_MAP_X,
  CASTLE_THRONE_ROOM_MAP_Y,
  CASTLE_THRONE_ROOM_SPAWN_X,
  CASTLE_THRONE_ROOM_SPAWN_Y,
  CastleThroneRoomRuntimeState,
  clampCastleThroneRoomPlayerPosition,
  createInitialCastleThroneRoomState,
  getCastleThroneRoomColliders,
  setThronePostAudienceState,
  startThroneGuardsDismissal,
  THRONE_CHAMPION_LINES,
  THRONE_CHAMPION_LOCAL_X,
  THRONE_CHAMPION_LOCAL_Y,
  THRONE_CHAMPION_NAME,
  THRONE_GUARD_LINES,
  THRONE_KING_LINES,
  THRONE_PRINCE_ENTRANCE_LOCAL_Y,
  THRONE_PRINCE_LINES,
  THRONE_PRINCE_LOCAL_X,
  THRONE_PRINCE_LOCAL_Y,
  THRONE_PRINCE_NAME,
  THRONE_ROOM_GUARDS,
  updateCastleThroneRoomState,
} from './castleThroneRoomData';
import { preloadCastleThroneRoomAssets } from './castleThroneRoomRenderer';
import {
  CASTLE_BRIDGE_CENTER_X,
  CASTLE_BRIDGE_CENTER_Y,
  CASTLE_BRIDGE_MAP_H,
  CASTLE_BRIDGE_MAP_W,
  CASTLE_BRIDGE_MAP_X,
  CASTLE_BRIDGE_MAP_Y,
  CASTLE_BRIDGE_SPAWN_NORTH_X,
  CASTLE_BRIDGE_SPAWN_NORTH_Y,
  CASTLE_BRIDGE_SPAWN_SOUTH_X,
  CASTLE_BRIDGE_SPAWN_SOUTH_Y,
  CASTLE_COURTYARD_CENTER_X,
  CASTLE_COURTYARD_CENTER_Y,
  CASTLE_COURTYARD_COLLIDERS,
  CASTLE_COURTYARD_MAP_H,
  CASTLE_COURTYARD_MAP_W,
  CASTLE_COURTYARD_MAP_X,
  CASTLE_COURTYARD_MAP_Y,
  CASTLE_COURTYARD_SPAWN_NORTH_X,
  CASTLE_COURTYARD_SPAWN_NORTH_Y,
  CASTLE_COURTYARD_SPAWN_SOUTH_X,
  CASTLE_COURTYARD_SPAWN_SOUTH_Y,
  clampCastleBridgePlayerPosition,
  clampCastleCourtyardPlayerPosition,
  clampEastStreetPlayerPosition,
  clampPlazaPlayerPosition,
  clampWestStreet2PlayerPosition,
  clampWestStreetPlayerPosition,
  createInitialPlazaNpcs,
  EAST_STREET_CENTER_X,
  EAST_STREET_CENTER_Y,
  EAST_STREET_MAP_H,
  EAST_STREET_MAP_W,
  EAST_STREET_MAP_X,
  EAST_STREET_MAP_Y,
  EAST_STREET_SPAWN_WEST_X,
  EAST_STREET_SPAWN_Y,
  PLAZA_ARRIVAL_START_Y,
  PLAZA_CENTER_X,
  PLAZA_CENTER_Y,
  PLAZA_MAP_H,
  PLAZA_MAP_W,
  PLAZA_MAP_X,
  PLAZA_MAP_Y,
  PLAZA_SHOPS,
  PLAZA_SPAWN_X,
  PLAZA_SPAWN_Y,
  WEST_STREET_2_CENTER_X,
  WEST_STREET_2_CENTER_Y,
  WEST_STREET_2_MAP_H,
  WEST_STREET_2_MAP_W,
  WEST_STREET_2_MAP_X,
  WEST_STREET_2_MAP_Y,
  WEST_STREET_2_SPAWN_EAST_X,
  WEST_STREET_2_SPAWN_EAST_Y,
  WEST_STREET_2_SPAWN_NORTH_X,
  WEST_STREET_2_SPAWN_NORTH_Y,
  WEST_STREET_CENTER_X,
  WEST_STREET_CENTER_Y,
  WEST_STREET_MAP_H,
  WEST_STREET_MAP_W,
  WEST_STREET_MAP_X,
  WEST_STREET_MAP_Y,
  WEST_STREET_SPAWN_WEST_X,
  WEST_STREET_SPAWN_X,
  WEST_STREET_SPAWN_Y,
} from './plazaData';
import { preloadPlazaAssets } from './plazaRenderer';
import {
  loadBlacksmithPortraitFrames,
  loadScribePortraitFrames,
  preloadKnightPortraits,
  preloadProtagonistEmotionPortraits,
} from './portraits';
import { renderScene } from './renderer';
import { DEFAULT_KEY_BINDINGS } from './settings';
import {
  ActiveShopState,
  CaptureKnightActor,
  DialogueChoiceOption,
  DialogueState,
  DungeonCaptainCutsceneState,
  DustMote,
  GamePhase,
  GameSaveData,
  GATE_FLASH_IN_DURATION,
  GATE_FLASH_OUT_DURATION,
  HouseDoorTransitionState,
  HouseInteriorId,
  Interactable,
  StreetHouseId,
  INTRO_SLEEP_END,
  INTRO_STARTLE_END,
  INTRO_TOTAL_DURATION,
  INTRO_WAKE_VOICE_START,
  IntroCutsceneState,
  InventoryItem,
  InventorySlotRef,
  KeyBindings,
  KeySpotId,
  LevelProgress,
  PlazaArrivalCutsceneState,
  PlazaExitDestination,
  PlazaExitSide,
  PlazaExitTransitionState,
  PlazaNpc,
  PlazaShopId,
  PlayerState,
  ProtagonistEmotion,
  Rect,
  SecondaryInteractTarget,
  Segment,
  SubtitleCue,
  Vec2,
  WestStreetCaptureCutsceneState,
  ZoneId,
} from './types';
import { computeVisibilityPolygon } from './visibility';

export const HAND_SLOT_COUNT = 3;
export const MAX_BAG_SLOTS = 6;

const DESK_SEAT_X = 140;
const DESK_SEAT_Y = 152;
const DESK_STAND_X = 176;
const DESK_STAND_Y = 164;

export interface HudSnapshot {
  zoneName: string;
  objectiveText: string;
  currentZone: ZoneId;
  plazaCoins: number;
  hands: (InventoryItem | null)[];
  bag: (InventoryItem | null)[];
  activeHandIndex: number;
  bagCapacity: number;
  equippedBackpack: InventoryItem | null;
  hasTapePlayer: boolean;
  collectedTapes: string[];
  listenedTapes: string[];
  inventoryOpen: boolean;
  flashlightOn: boolean;
  nearestId: string | null;
  hasPrimaryTarget: boolean;
  hasSecondaryTarget: boolean;
  cutsceneActive: boolean;
  showPresentDayTitle: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onSubtitle: (cue: SubtitleCue | null) => void;
  onDialogueChange: (dialogue: DialogueState | null) => void;
  onActiveShopChange?: (shop: ActiveShopState | null) => void;
  onOpenTapePlayer?: (initialTapeId?: string | null, autoPlay?: boolean) => void;
  onLevelComplete: () => void;
  onPauseRequest: () => void;
  onToggleMute: () => void;
}

const TV_NEWS_DURATION = 31.85;
const TV_NEWS_SCARE_START = 28.55;
const TV_BLACKOUT_DURATION = 1.75;
const TV_RECOVERY_DURATION = 3.25;
const TV_STATIC_DURATION = 2.45;

const TV_NEWS_SUBTITLES: Array<{ at: number; duration: number; speaker: string; text: string }> = [
  { at: 0.0, duration: 1.2, speaker: 'Jornal', text: 'E na cultura.' },
  {
    at: 1.15,
    duration: 3.85,
    speaker: 'Jornal',
    text: 'O fenômeno literário do ano segue batendo recordes históricos.',
  },
  {
    at: 4.95,
    duration: 7.2,
    speaker: 'Jornal',
    text: 'Sem qualquer divulgação prévia, a obra atingiu a marca impressionante de 100 milhões de cópias comercializadas em todo mundo.',
  },
  {
    at: 12.1,
    duration: 7.25,
    speaker: 'Jornal',
    text: 'Críticos afirmam ser quase impossível que um único escritor tenha concebido algo dessa magnitude em tão pouco tempo.',
  },
  {
    at: 19.35,
    duration: 5.7,
    speaker: 'Jornal',
    text: 'Enquanto o público aguarda por um segundo volume, a identidade do autor permanece um mistério.',
  },
  {
    at: 25.0,
    duration: 3.85,
    speaker: 'Jornal',
    text: 'O jornal termina aqui. Tenham uma boa noite. E lembrem-se...',
  },
  {
    at: 28.8,
    duration: 3.1,
    speaker: '???',
    text: 'Cabeça vazia é oficina do...',
  },
];

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private shadowCanvas: HTMLCanvasElement;
  private shadowCtx: CanvasRenderingContext2D;

  private level: LevelDefinition;
  private player: PlayerState;
  private progress: LevelProgress;
  private hands: (InventoryItem | null)[] = Array(HAND_SLOT_COUNT).fill(null);
  private bag: (InventoryItem | null)[] = Array(MAX_BAG_SLOTS).fill(null);
  private activeHandIndex = 0;
  private inventoryOpen = false;
  private tapePlayerOpen = false;
  private dustMotes: DustMote[] = [];
  private lastKeyLocationId: KeySpotId | null = null;

  private cameraX: number;
  private cameraY: number;
  private zoom = 1.32;
  private shakeTimer = 0;
  private shakeIntensity = 0;

  private heldKeys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveY = 0;
  private flashlightManualOff = false;
  private unsubscribeGamepad: (() => void) | null = null;
  private phase: GamePhase = 'TITLE';
  private rafId: number | null = null;
  private lastTime = 0;
  private elapsedTime = 0;
  private messageCounter = 0;
  private gateWalkTimer = 0;

  private nearestInteractable: Interactable | null = null;
  private nearestSecondaryTarget: SecondaryInteractTarget | null = null;
  private lastHudSignature = '';
  private callbacks: EngineCallbacks;
  private keyBindings: KeyBindings = { ...DEFAULT_KEY_BINDINGS };
  private dialogue: DialogueState | null = null;
  private dialogueVoiceTimer = 0;
  private lockedDoorAttempts = 0;
  private lockedDoorNextVoiceAt = 1;
  private lockedDoorGapStep = 0;
  private tvPlaybackTimer = 0;
  private tvSubtitleIndex = -1;
  private plazaNpcs: PlazaNpc[] = createInitialPlazaNpcs();
  private activeShop: ActiveShopState | null = null;
  private shopSpeechTimer = 0;
  private shopSpeechCounter = 0;
  private plazaAmbientCooldown = 3.2;
  private plazaNpcNearTimer = 0;
  private plazaNpcIdleTimer = 0;
  private lastPlazaAmbientSpeaker: 'blacksmith' | 'scribe' | null = null;
  private lastBlacksmithIdleClip = -1;
  private lastBlacksmithPurchaseClip = -1;
  private lastScribeIdleClip = -1;
  private lastScribePurchaseClip = -1;
  private scribeTurnCount = 0;
  private scribeSecretWindowTimer = 0;
  private introCutscene: IntroCutsceneState = {
    active: false,
    phase: 'none',
    timer: 0,
    wakeAudioTriggered: false,
    wakeSubtitleTriggered: false,
  };
  private plazaArrival: PlazaArrivalCutsceneState = {
    active: false,
    phase: 'none',
    timer: 0,
    impactTriggered: false,
    riseDustTriggered: false,
  };
  private plazaExit: PlazaExitTransitionState = {
    active: false,
    side: 'west',
    destination: 'west_street',
    swapped: false,
    phase: 'none',
    timer: 0,
    startX: PLAZA_SPAWN_X,
    startY: PLAZA_SPAWN_Y,
    stepAccum: 0,
  };
  private houseTransition: HouseDoorTransitionState = {
    active: false,
    direction: 'enter',
    houseId: 'house_west_1',
    streetZone: 'west_street',
    phase: 'none',
    timer: 0,
    doorOpenAmount: 0,
    startX: 0,
    startY: 0,
    swapped: false,
  };
  private westStreetCapture: WestStreetCaptureCutsceneState =
    this.createEmptyWestStreetCapture();
  private dungeonCaptain: DungeonCaptainCutsceneState = this.createEmptyDungeonCaptain();
  private zoneTransitionCooldown = 0;
  private castleHallState: CastleHallRuntimeState = createInitialCastleHallState();
  private castleMausoleumState: CastleMausoleumRuntimeState =
    createInitialCastleMausoleumState();
  private castleWestCorridorState: CastleWestCorridorRuntimeState =
    createInitialCastleWestCorridorState();
  private castleThroneRoomState: CastleThroneRoomRuntimeState =
    createInitialCastleThroneRoomState();

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;

    this.lightCanvas = document.createElement('canvas');
    const lCtx = this.lightCanvas.getContext('2d');
    if (!lCtx) {
      throw new Error('Could not acquire offscreen light canvas context');
    }
    this.lightCtx = lCtx;

    this.shadowCanvas = document.createElement('canvas');
    const sCtx = this.shadowCanvas.getContext('2d');
    if (!sCtx) {
      throw new Error('Could not acquire offscreen shadow canvas context');
    }
    this.shadowCtx = sCtx;

    this.callbacks = callbacks;
    this.level = createLevelOne();
    this.player = this.createInitialPlayer();
    this.progress = this.createInitialProgress();
    this.cameraX = this.player.x;
    this.cameraY = this.player.y;
    this.initDustMotes();
    soundEngine.prefetchWakeAudioBytes();
    preloadPlazaAssets();
    preloadCastleMausoleumAssets();
    preloadCastleWestCorridorAssets();
    preloadCastleThroneRoomAssets();
    void loadBlacksmithPortraitFrames();
    void loadScribePortraitFrames();
    preloadProtagonistEmotionPortraits();
    soundEngine.prefetchKnightCaptureVoices();
    soundEngine.prefetchDungeonCaptainVoices();
    preloadKnightPortraits();
    this.unsubscribeGamepad = gamepadManager.subscribe(GAMEPAD_PRIORITY.GAMEPLAY, (ev) =>
      this.handleGamepadEvent(ev)
    );
  }

  private pickDifferentKeySpot(): KeySpotId {
    const candidates = this.lastKeyLocationId
      ? KEY_HIDING_SPOTS.filter((id) => id !== this.lastKeyLocationId)
      : KEY_HIDING_SPOTS;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.lastKeyLocationId = chosen;
    return chosen;
  }

  private createInitialPlayer(): PlayerState {
    return {
      x: this.level.playerStart.x,
      y: this.level.playerStart.y,
      vx: 0,
      vy: 0,
      radius: 13,
      facingX: 0,
      facingY: 1,
      walkCycle: 0,
      isMoving: false,
      interactAnim: 0,
      interactDuration: 0.6,
      interactKind: 'none',
      footstepTimer: 0,
    };
  }

  private pickFlashlightDrawer(keySpot: KeySpotId): 'desk_drawer_left' | 'desk_drawer' {
    if (keySpot === 'desk_drawer') {
      return 'desk_drawer_left';
    }
    return Math.random() < 0.5 ? 'desk_drawer_left' : 'desk_drawer';
  }

  private createInitialProgress(): LevelProgress {
    const keyLocationId = this.pickDifferentKeySpot();
    return {
      keyLocationId,
      flashlightLocationId: this.pickFlashlightDrawer(keyLocationId),
      leftDrawerSearched: false,
      drawerSearched: false,
      leftDrawerOpen: false,
      rightDrawerOpen: false,
      hasFlashlight: false,
      flashlightOn: false,
      activeHandItemId: null,
      hasBackpack: false,
      equippedBackpack: null,
      bagCapacity: 0,
      hasTapePlayer: false,
      collectedTapes: [],
      listenedTapes: [],
      hasKey: false,
      doorUnlocked: false,
      doorOpen: false,
      doorOpenAmount: 0,
      doorShakeTimer: 0,
      tvOn: false,
      tvMode: 'off',
      tvNewsCompleted: false,
      tvStaticTurnOffCount: 0,
      tvLightSurgePhase: 'none',
      tvLightSurgeTimer: 0,
      secretWallOpen: false,
      secretWallOpenAmount: 0,
      secretHeadstoneBroken: false,
      secretHeadstoneBreakTimer: 0,
      deskLampOn: true,
      gateTriggered: false,
      gateTransitionTimer: 0,
      gateFlashPhase: 'none',
      gateFlashTimer: 0,
      arrivalGatePhase: 'none',
      arrivalGateTimer: 0,
      arrivalGateOpenAmount: 0,
      plazaGatewayLightAlpha: 0,
      plazaCoins: 35,
      purchasedWares: new Set<string>(),
      visitedShops: new Set<string>(),
      secretRoomCode: String(1000 + Math.floor(Math.random() * 9000)),
      scribeSecretCompleted: false,
      currentZone: 'study',
      inspectedIds: new Set<string>(),
      npcSpokenOnce: false,
      npcTalkCount: 0,
      npcSpeechBubble: null,
      npcSpeechTimer: 0,
      npcSpeechAnchor: null,
      westStreetCaptureCompleted: false,
      dungeonCaptainCutsceneCompleted: false,
      interrogationBranch: null,
    };
  }

  public setKeyBindings(bindings: KeyBindings): void {
    this.keyBindings = { ...bindings };
  }

  private isCodeAssigned(code: string): boolean {
    return Object.values(this.keyBindings).includes(code);
  }

  private initDustMotes(): void {
    this.dustMotes = [];
    for (let i = 0; i < 36; i++) {
      this.dustMotes.push({
        x: 75 + Math.random() * 565,
        y: 75 + Math.random() * 410,
        vx: (Math.random() - 0.5) * 6,
        vy: -2 - Math.random() * 5,
        size: Math.random() > 0.65 ? 2 : 1.4,
        alpha: 0.14 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: 856 + Math.random() * 124,
        y: -290 + Math.random() * 580,
        vx: (Math.random() - 0.5) * 4,
        vy: -1.5 - Math.random() * 4,
        size: 1.5,
        alpha: 0.16 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public setPhase(phase: GamePhase): void {
    const prevPhase = this.phase;
    this.phase = phase;
    if (phase === 'PLAYING' && prevPhase === 'PAUSED') {
      if (this.progress.tvOn && this.progress.tvMode === 'news') {
        soundEngine.resumeTvNews();
      } else if (this.progress.tvOn && this.progress.tvMode === 'static') {
        const remaining = Math.max(0.25, TV_STATIC_DURATION - this.tvPlaybackTimer);
        soundEngine.startTvStatic(remaining);
      }
      return;
    }
    if (phase !== 'PLAYING') {
      this.heldKeys.clear();
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.inventoryOpen = false;
      this.tapePlayerOpen = false;
      soundEngine.stopWakeVoice();
      soundEngine.stopMerchantVoice();
      if (phase === 'PAUSED') {
        soundEngine.pauseTvAudio();
      } else {
        soundEngine.stopTvAudio();
        this.progress.tvOn = false;
        this.progress.tvMode = 'off';
        this.progress.tvLightSurgePhase = 'none';
        this.progress.tvLightSurgeTimer = 0;
        this.tvPlaybackTimer = 0;
        this.tvSubtitleIndex = -1;
      }
      this.callbacks.onSubtitle(null);
      if (this.dialogue?.active) {
        this.closeDialogue();
      }
      if (this.activeShop) {
        this.closeShop(true);
      }
      this.emitHudSnapshot();
    }
  }

  public resetLevel(): void {
    this.level = createLevelOne();
    this.player = this.createInitialPlayer();
    this.player.x = DESK_SEAT_X;
    this.player.y = DESK_SEAT_Y;
    this.player.facingX = 0;
    this.player.facingY = -1;
    this.progress = this.createInitialProgress();
    this.plazaNpcs = createInitialPlazaNpcs();
    this.hands = Array(HAND_SLOT_COUNT).fill(null);
    this.bag = Array(MAX_BAG_SLOTS).fill(null);
    this.activeHandIndex = 0;
    this.flashlightManualOff = false;
    this.inventoryOpen = false;
    this.tapePlayerOpen = false;
    this.introCutscene = {
      active: true,
      phase: 'sleeping',
      timer: 0,
      wakeAudioTriggered: false,
      wakeSubtitleTriggered: false,
    };
    this.plazaArrival = {
      active: false,
      phase: 'none',
      timer: 0,
      impactTriggered: false,
      riseDustTriggered: false,
    };
    this.plazaExit = {
      active: false,
      side: 'west',
      destination: 'west_street',
      swapped: false,
      phase: 'none',
      timer: 0,
      startX: PLAZA_SPAWN_X,
      startY: PLAZA_SPAWN_Y,
      stepAccum: 0,
    };
    this.houseTransition = {
      active: false,
      direction: 'enter',
      houseId: 'house_west_1',
      streetZone: 'west_street',
      phase: 'none',
      timer: 0,
      doorOpenAmount: 0,
      startX: 0,
      startY: 0,
      swapped: false,
    };
    this.westStreetCapture = this.createEmptyWestStreetCapture();
    this.dungeonCaptain = this.createEmptyDungeonCaptain();
    this.cameraX = 136;
    this.cameraY = 128;
    this.shakeTimer = 0;
    this.gateWalkTimer = 0;
    this.zoneTransitionCooldown = 0;
    this.castleHallState = createInitialCastleHallState();
    this.castleMausoleumState = createInitialCastleMausoleumState();
    this.castleWestCorridorState = createInitialCastleWestCorridorState();
    this.castleThroneRoomState = createInitialCastleThroneRoomState();
    this.nearestInteractable = null;
    this.nearestSecondaryTarget = null;
    this.lastHudSignature = '';
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.tvPlaybackTimer = 0;
    this.tvSubtitleIndex = -1;
    this.shopSpeechTimer = 0;
    this.plazaAmbientCooldown = 3.2;
    this.plazaNpcNearTimer = 0;
    this.plazaNpcIdleTimer = 0;
    this.lastPlazaAmbientSpeaker = null;
    this.lastBlacksmithIdleClip = -1;
    this.lastBlacksmithPurchaseClip = -1;
    this.lastScribeIdleClip = -1;
    this.lastScribePurchaseClip = -1;
    this.scribeTurnCount = 0;
    this.scribeSecretWindowTimer = 0;
    this.lockedDoorAttempts = 0;
    this.lockedDoorNextVoiceAt = 1;
    this.lockedDoorGapStep = 0;
    soundEngine.stopTvAudio();
    soundEngine.stopMerchantVoice();
    soundEngine.stopStudyLockedDoorVoice();
    soundEngine.stopPlazaAmbience();
    soundEngine.stopAbandonedManorMusic();
    this.callbacks.onSubtitle(null);
    this.closeDialogue();
    this.closeShop(true);
    this.emitHudSnapshot();
  }

  public exportSaveData(): GameSaveData {
    const safeX = this.introCutscene.active
      ? DESK_STAND_X
      : this.westStreetCapture.active
        ? this.westStreetCapture.dungeonSwapped
          ? CASTLE_MAUSOLEUM_MAP_X + MAUSOLEUM_PLAYER_CELL.centerX
          : WEST_STREET_SPAWN_X
        : this.dungeonCaptain.active
          ? this.castleMausoleumState.playerImprisoned
            ? CASTLE_MAUSOLEUM_MAP_X + MAUSOLEUM_PLAYER_CELL.centerX
            : CASTLE_THRONE_ROOM_CENTER_X
          : this.plazaArrival.active || this.plazaExit.active || this.isHouseTransitionBlockingInput()
            ? PLAZA_SPAWN_X
            : this.player.x;
    const safeY = this.introCutscene.active
      ? DESK_STAND_Y
      : this.westStreetCapture.active
        ? this.westStreetCapture.dungeonSwapped
          ? CASTLE_MAUSOLEUM_MAP_Y + 213
          : WEST_STREET_SPAWN_Y
        : this.dungeonCaptain.active
          ? this.castleMausoleumState.playerImprisoned
            ? CASTLE_MAUSOLEUM_MAP_Y + 213
            : CASTLE_THRONE_ROOM_MAP_Y + 236
          : this.plazaArrival.active || this.plazaExit.active || this.isHouseTransitionBlockingInput()
            ? PLAZA_SPAWN_Y
            : this.player.y;
    const zoneName =
      this.progress.currentZone === 'study'
        ? 'Estudo Fechado'
        : this.progress.currentZone === 'corridor'
          ? 'Corredor Sombrio'
          : this.progress.currentZone === 'west_street'
            ? 'Rua Medieval'
            : this.progress.currentZone === 'west_street_2'
              ? 'Rua Medieval — Curva'
              : this.progress.currentZone === 'east_street'
                ? 'Rua Medieval — Ala Leste'
                : this.progress.currentZone === 'castle_bridge'
                ? 'Ponte do Castelo'
                : this.progress.currentZone === 'castle_courtyard'
                  ? 'Pátio de Treinamento'
                  : this.progress.currentZone === 'castle_hall'
                    ? 'Salão Principal do Castelo'
                    : this.progress.currentZone === 'castle_mausoleum'
                      ? 'Mausoléu do Castelo'
                      : this.progress.currentZone === 'castle_west_corridor'
                        ? 'Corredor Oeste do Castelo'
                        : this.progress.currentZone === 'castle_throne_room'
                          ? 'Sala do Rei'
                          : isHouseInteriorZone(this.progress.currentZone)
                            ? HOUSE_INTERIOR_DEFS[this.progress.currentZone].title
                            : 'Praça do Mercado';

    return {
      version: 1,
      chapter: 1,
      savedAt: Date.now(),
      zoneName,
      objectiveText: this.getObjectiveText(),
      player: {
        x: safeX,
        y: safeY,
        facingX: this.player.facingX,
        facingY: this.player.facingY,
      },
      camera: {
        x: this.cameraX,
        y: this.cameraY,
      },
      progress: {
        keyLocationId: this.progress.keyLocationId,
        flashlightLocationId: this.progress.flashlightLocationId,
        leftDrawerSearched: this.progress.leftDrawerSearched,
        drawerSearched: this.progress.drawerSearched,
        leftDrawerOpen: this.progress.leftDrawerOpen,
        rightDrawerOpen: this.progress.rightDrawerOpen,
        hasFlashlight: this.progress.hasFlashlight,
        flashlightOn: this.progress.flashlightOn,
        activeHandItemId: this.progress.activeHandItemId,
        hasBackpack: this.progress.hasBackpack,
        equippedBackpack: this.progress.equippedBackpack
          ? { ...this.progress.equippedBackpack }
          : null,
        bagCapacity: this.progress.bagCapacity,
        hasTapePlayer: this.progress.hasTapePlayer,
        collectedTapes: [...this.progress.collectedTapes],
        listenedTapes: [...this.progress.listenedTapes],
        hasKey: this.progress.hasKey,
        doorUnlocked: this.progress.doorUnlocked,
        doorOpen: this.progress.doorOpen,
        doorOpenAmount: this.progress.doorOpenAmount,
        tvOn: false,
        tvNewsCompleted: this.progress.tvNewsCompleted,
        tvStaticTurnOffCount: this.progress.tvStaticTurnOffCount,
        secretWallOpen: this.progress.secretWallOpen,
        secretWallOpenAmount: this.progress.secretWallOpenAmount,
        secretHeadstoneBroken: this.progress.secretHeadstoneBroken,
        deskLampOn: this.progress.deskLampOn,
        currentZone: this.progress.currentZone,
        inspectedIds: Array.from(this.progress.inspectedIds),
        npcSpokenOnce: this.progress.npcSpokenOnce,
        npcTalkCount: this.progress.npcTalkCount,
        arrivalGatePhase: this.progress.arrivalGatePhase,
        plazaGatewayLightAlpha: 0,
        plazaCoins: this.progress.plazaCoins,
        purchasedWares: Array.from(this.progress.purchasedWares),
        visitedShops: Array.from(this.progress.visitedShops),
        secretRoomCode: this.progress.secretRoomCode,
        scribeSecretCompleted: this.progress.scribeSecretCompleted,
        westStreetCaptureCompleted: this.progress.westStreetCaptureCompleted,
        mausoleumPlayerImprisoned: this.castleMausoleumState.playerImprisoned,
        dungeonCaptainCutsceneCompleted: this.progress.dungeonCaptainCutsceneCompleted,
        interrogationBranch: this.progress.interrogationBranch,
      },
      hands: this.hands.map((item) => (item ? { ...item } : null)),
      bag: this.bag.map((item) => (item ? { ...item } : null)),
      activeHandIndex: this.activeHandIndex,
    };
  }

  public loadSaveData(save: GameSaveData): void {
    this.level = createLevelOne();
    this.player = this.createInitialPlayer();
    this.player.x = save.player.x;
    this.player.y = save.player.y;
    this.player.facingX = save.player.facingX;
    this.player.facingY = save.player.facingY;

    this.hands = Array.from({ length: HAND_SLOT_COUNT }, (_, idx) => {
      const item = save.hands[idx];
      return item ? { ...item } : null;
    });
    this.bag = Array.from({ length: MAX_BAG_SLOTS }, (_, idx) => {
      const item = save.bag[idx];
      return item ? { ...item } : null;
    });
    this.activeHandIndex = Math.max(0, Math.min(HAND_SLOT_COUNT - 1, save.activeHandIndex || 0));

    const activeItem = this.hands[this.activeHandIndex] ?? null;
    const restoredZone: ZoneId =
      save.progress.currentZone === 'plaza'
        ? 'plaza'
        : save.progress.currentZone === 'west_street'
          ? 'west_street'
          : save.progress.currentZone === 'west_street_2'
            ? 'west_street_2'
            : save.progress.currentZone === 'east_street'
              ? 'east_street'
              : save.progress.currentZone === 'castle_bridge'
              ? 'castle_bridge'
              : save.progress.currentZone === 'castle_courtyard'
                ? 'castle_courtyard'
                : save.progress.currentZone === 'castle_hall'
                  ? 'castle_hall'
                  : save.progress.currentZone === 'castle_mausoleum'
                    ? 'castle_mausoleum'
                    : save.progress.currentZone === 'castle_west_corridor'
                      ? 'castle_west_corridor'
                      : save.progress.currentZone === 'castle_throne_room'
                        ? 'castle_throne_room'
                        : isHouseInteriorZone(save.progress.currentZone)
                          ? save.progress.currentZone
                          : save.progress.currentZone === 'corridor'
                            ? 'corridor'
                            : 'study';
    this.castleHallState = createInitialCastleHallState();
    this.castleMausoleumState = createInitialCastleMausoleumState();
    if (save.progress.mausoleumPlayerImprisoned) {
      setMausoleumPlayerCellDoor(this.castleMausoleumState, false, true);
      setMausoleumPlayerImprisoned(this.castleMausoleumState, true);
    }
    this.castleWestCorridorState = createInitialCastleWestCorridorState();
    this.castleThroneRoomState = createInitialCastleThroneRoomState();
    this.lockedDoorAttempts = 0;
    this.lockedDoorNextVoiceAt = 1;
    this.lockedDoorGapStep = 0;
    soundEngine.stopStudyLockedDoorVoice();

    const rawSavedKeySpot = save.progress.keyLocationId as string;
    const restoredKeyLocationId: KeySpotId =
      rawSavedKeySpot === 'examine_north_shelves'
        ? 'examine_north_shelf_left'
        : KEY_HIDING_SPOTS.includes(rawSavedKeySpot as KeySpotId)
          ? (rawSavedKeySpot as KeySpotId)
          : 'desk_drawer';

    this.progress = {
      keyLocationId: restoredKeyLocationId,
      flashlightLocationId: save.progress.flashlightLocationId,
      leftDrawerSearched: Boolean(save.progress.leftDrawerSearched),
      drawerSearched: Boolean(save.progress.drawerSearched),
      leftDrawerOpen: Boolean(save.progress.leftDrawerOpen),
      rightDrawerOpen: Boolean(save.progress.rightDrawerOpen),
      hasFlashlight: Boolean(save.progress.hasFlashlight),
      flashlightOn: activeItem?.id === 'flashlight',
      activeHandItemId: activeItem?.id ?? null,
      hasBackpack: Boolean(save.progress.hasBackpack),
      equippedBackpack: save.progress.equippedBackpack
        ? { ...save.progress.equippedBackpack }
        : null,
      bagCapacity: save.progress.bagCapacity ?? 0,
      hasTapePlayer: Boolean(
        save.progress.hasTapePlayer ||
          this.hands.some((i) => i?.id === 'tape_player') ||
          this.bag.some((i) => i?.id === 'tape_player')
      ),
      collectedTapes: Array.isArray(save.progress.collectedTapes)
        ? [...save.progress.collectedTapes]
        : [],
      listenedTapes: Array.isArray(save.progress.listenedTapes)
        ? [...save.progress.listenedTapes]
        : [],
      hasKey: Boolean(save.progress.hasKey),
      doorUnlocked: Boolean(save.progress.doorUnlocked),
      doorOpen: Boolean(save.progress.doorOpen),
      doorOpenAmount: save.progress.doorOpenAmount ?? (save.progress.doorOpen ? 1 : 0),
      doorShakeTimer: 0,
      tvOn: false,
      tvMode: 'off',
      tvNewsCompleted: Boolean(save.progress.tvNewsCompleted),
      tvStaticTurnOffCount: save.progress.tvStaticTurnOffCount ?? 0,
      tvLightSurgePhase: 'none',
      tvLightSurgeTimer: 0,
      secretWallOpen: Boolean(save.progress.secretWallOpen),
      secretWallOpenAmount:
        save.progress.secretWallOpenAmount ?? (save.progress.secretWallOpen ? 1 : 0),
      secretHeadstoneBroken: Boolean(save.progress.secretHeadstoneBroken),
      secretHeadstoneBreakTimer: save.progress.secretHeadstoneBroken ? 2 : 0,
      deskLampOn: save.progress.deskLampOn ?? true,
      gateTriggered: false,
      gateTransitionTimer: 0,
      gateFlashPhase: 'none',
      gateFlashTimer: 0,
      arrivalGatePhase:
        save.progress.arrivalGatePhase ?? (restoredZone === 'plaza' ? 'gone' : 'none'),
      arrivalGateTimer: 0,
      arrivalGateOpenAmount: 0,
      plazaGatewayLightAlpha: 0,
      plazaCoins: save.progress.plazaCoins ?? 35,
      purchasedWares: new Set(save.progress.purchasedWares ?? []),
      visitedShops: new Set(save.progress.visitedShops ?? []),
      secretRoomCode:
        save.progress.secretRoomCode ?? String(1000 + Math.floor(Math.random() * 9000)),
      scribeSecretCompleted: Boolean(save.progress.scribeSecretCompleted),
      currentZone: restoredZone,
      inspectedIds: new Set(save.progress.inspectedIds ?? []),
      npcSpokenOnce: Boolean(save.progress.npcSpokenOnce),
      npcTalkCount: save.progress.npcTalkCount ?? 0,
      npcSpeechBubble: null,
      npcSpeechTimer: 0,
      npcSpeechAnchor: null,
      westStreetCaptureCompleted: Boolean(save.progress.westStreetCaptureCompleted),
      dungeonCaptainCutsceneCompleted: Boolean(save.progress.dungeonCaptainCutsceneCompleted),
      interrogationBranch: save.progress.interrogationBranch ?? null,
    };

    this.introCutscene = {
      active: false,
      phase: 'none',
      timer: 0,
      wakeAudioTriggered: true,
      wakeSubtitleTriggered: true,
    };
    this.plazaArrival = {
      active: false,
      phase: 'none',
      timer: 0,
      impactTriggered: true,
      riseDustTriggered: true,
    };
    this.plazaExit = {
      active: false,
      side: 'west',
      destination: 'west_street',
      swapped: false,
      phase: 'none',
      timer: 0,
      startX: PLAZA_SPAWN_X,
      startY: PLAZA_SPAWN_Y,
      stepAccum: 0,
    };
    this.houseTransition = {
      active: false,
      direction: 'enter',
      houseId: 'house_west_1',
      streetZone: 'west_street',
      phase: 'none',
      timer: 0,
      doorOpenAmount: 0,
      startX: 0,
      startY: 0,
      swapped: false,
    };
    this.westStreetCapture = this.createEmptyWestStreetCapture();
    this.dungeonCaptain = this.createEmptyDungeonCaptain();
    if (this.progress.dungeonCaptainCutsceneCompleted) {
      setThronePostAudienceState(this.castleThroneRoomState);
    }
    if (
      restoredZone === 'castle_mausoleum' &&
      this.castleMausoleumState.playerImprisoned &&
      !this.progress.dungeonCaptainCutsceneCompleted
    ) {
      this.startDungeonCaptainCutscene();
    }

    this.plazaNpcs = createInitialPlazaNpcs();
    this.flashlightManualOff = false;
    this.inventoryOpen = false;
    this.tapePlayerOpen = false;
    this.cameraX = save.camera?.x ?? this.player.x;
    this.cameraY = save.camera?.y ?? this.player.y;
    this.shakeTimer = 0;
    this.gateWalkTimer = 0;
    this.zoneTransitionCooldown = 0;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.tvPlaybackTimer = 0;
    this.tvSubtitleIndex = -1;
    this.shopSpeechTimer = 0;
    this.plazaAmbientCooldown = 3.2;
    this.plazaNpcNearTimer = 0;
    this.plazaNpcIdleTimer = 0;
    this.lastPlazaAmbientSpeaker = null;
    this.scribeTurnCount = 0;
    this.scribeSecretWindowTimer = 0;
    if (restoredZone === 'plaza') {
      soundEngine.prefetchPlazaMerchantVoices();
      void loadBlacksmithPortraitFrames();
      void loadScribePortraitFrames();
    }
    soundEngine.stopTvAudio();
    soundEngine.stopMerchantVoice();
    this.callbacks.onSubtitle(null);
    this.closeDialogue();
    this.closeShop(true);
    this.updateNearestInteractable();
    this.lastHudSignature = '';
    this.emitHudSnapshot();
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unsubscribeGamepad?.();
    this.unsubscribeGamepad = null;
    soundEngine.stopTvAudio();
    this.closeShop(true);
    this.heldKeys.clear();
  }

  private handleGamepadEvent(ev: GamepadEvent): boolean {
    if (this.phase !== 'PLAYING') return false;
    if (this.dialogue?.active || this.activeShop || this.inventoryOpen || this.tapePlayerOpen) {
      return false;
    }

    if (ev.type === 'button' && ev.action === 'pause') {
      this.callbacks.onPauseRequest();
      return true;
    }

    if (
      this.introCutscene.active ||
      this.plazaArrival.active ||
      this.plazaExit.active ||
      this.westStreetCapture.active ||
      this.dungeonCaptain.active ||
      this.isHouseTransitionBlockingInput() ||
      this.progress.gateFlashPhase === 'flash_in' ||
      this.progress.gateTriggered
    ) {
      return false;
    }

    if (ev.type === 'button') {
      switch (ev.action) {
        case 'confirm':
          this.triggerPrimaryAction();
          return true;
        case 'secondary':
          this.trySecondaryInteractNearest();
          return true;
        case 'rb':
          this.toggleFlashlight();
          return true;
        case 'inventory':
        case 'dpadUp':
        case 'r3':
          this.toggleInventory();
          return true;
        case 'dpadLeft':
          this.cycleHandSlot(-1);
          return true;
        case 'dpadRight':
          this.cycleHandSlot(1);
          return true;
        default:
          return false;
      }
    }

    if (ev.type === 'rightStickNav') {
      if (ev.direction === 'left') {
        this.cycleHandSlot(-1);
        return true;
      }
      if (ev.direction === 'right') {
        this.cycleHandSlot(1);
        return true;
      }
    }

    return false;
  }

  public handleKeyDown(e: KeyboardEvent): void {
    const code = e.code;
    const kb = this.keyBindings;
    const isMoveKey =
      code === kb.moveUp ||
      code === kb.moveDown ||
      code === kb.moveLeft ||
      code === kb.moveRight ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight';
    const isInteractKey =
      code === kb.interact || (code === 'Space' && !this.isCodeAssigned('Space'));
    const isSecondaryKey = code === kb.secondaryInteract;
    const isInventoryKey = code === kb.inventory;
    const isMuteKey = code === kb.mute;
    const isPauseKey = code === 'Escape' || code === kb.pause;

    if (this.phase !== 'PLAYING') return;

    if (this.activeShop) {
      if (isInteractKey || code === 'Enter' || code === 'Escape' || isMoveKey || code === 'Space') {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (code === 'Escape') {
          this.closeShop();
        } else if (isMuteKey) {
          this.callbacks.onToggleMute();
        }
      }
      return;
    }

    if (this.dialogue?.active) {
      if (isInteractKey || code === 'Enter' || code === 'Escape' || isMoveKey || code === 'Space') {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (
          this.dialogue.autoControlled ||
          this.westStreetCapture.active ||
          this.dungeonCaptain.active
        ) {
          if (isMuteKey) {
            this.callbacks.onToggleMute();
          }
          return;
        }
        if (isInteractKey || code === 'Enter' || code === 'Space') {
          this.advanceDialogue();
        } else if (code === 'Escape') {
          this.closeDialogue();
        } else if (isMuteKey) {
          this.callbacks.onToggleMute();
        }
      }
      return;
    }

    if (this.tapePlayerOpen) {
      if (isMoveKey || code === 'Space' || isInteractKey || isInventoryKey) {
        e.preventDefault();
      }
      if (!e.repeat && isMuteKey) {
        this.callbacks.onToggleMute();
      }
      return;
    }

    if (this.inventoryOpen) {
      if (isInventoryKey || code === 'Escape' || isMoveKey || code === 'Space') {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (isInventoryKey || code === 'Escape') {
          this.setInventoryOpen(false);
        } else if (isMuteKey) {
          this.callbacks.onToggleMute();
        }
      }
      return;
    }

    if (isMoveKey || code === 'Space') {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (isPauseKey) {
        this.callbacks.onPauseRequest();
        return;
      }
      if (isMuteKey) {
        this.callbacks.onToggleMute();
        return;
      }
      if (
        this.introCutscene.active ||
        this.plazaArrival.active ||
        this.plazaExit.active ||
        this.westStreetCapture.active ||
        this.dungeonCaptain.active ||
        this.isHouseTransitionBlockingInput() ||
        this.progress.gateFlashPhase === 'flash_in'
      ) {
        return;
      }
      if (isInventoryKey && !this.progress.gateTriggered) {
        this.toggleInventory();
        return;
      }
      if (
        (code === 'Digit1' || code === 'Numpad1') &&
        !this.isCodeAssigned(code)
      ) {
        this.selectHandSlot(0);
        return;
      }
      if (
        (code === 'Digit2' || code === 'Numpad2') &&
        !this.isCodeAssigned(code)
      ) {
        this.selectHandSlot(1);
        return;
      }
      if (
        (code === 'Digit3' || code === 'Numpad3') &&
        !this.isCodeAssigned(code)
      ) {
        this.selectHandSlot(2);
        return;
      }
      if (isInteractKey) {
        this.tryInteractNearest(code === kb.interact);
        return;
      }
      if (isSecondaryKey) {
        this.trySecondaryInteractNearest();
        return;
      }
    }

    if (
      this.introCutscene.active ||
      this.plazaArrival.active ||
      this.plazaExit.active ||
      this.westStreetCapture.active ||
      this.dungeonCaptain.active ||
      this.isHouseTransitionBlockingInput()
    ) {
      return;
    }

    this.heldKeys.add(code);
  }

  public handleKeyUp(e: KeyboardEvent): void {
    this.heldKeys.delete(e.code);
  }

  public setTouchMove(vx: number, vy: number): void {
    const mag = Math.hypot(vx, vy);
    if (mag > 1) {
      this.touchMoveX = vx / mag;
      this.touchMoveY = vy / mag;
    } else {
      this.touchMoveX = vx;
      this.touchMoveY = vy;
    }
  }

  public clearInputs(): void {
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
  }

  public handleCanvasClick(
    clientX: number,
    clientY: number,
    allowFlashlightToggle = true
  ): void {
    if (
      this.phase !== 'PLAYING' ||
      this.introCutscene.active ||
      this.plazaArrival.active ||
      this.plazaExit.active ||
      this.westStreetCapture.active ||
      this.dungeonCaptain.active ||
      this.isHouseTransitionBlockingInput() ||
      this.progress.gateTriggered ||
      this.progress.gateFlashPhase === 'flash_in' ||
      this.dialogue?.active ||
      this.activeShop ||
      this.inventoryOpen ||
      this.tapePlayerOpen
    ) {
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    const worldX = (sx - rect.width / 2) / this.zoom + this.cameraX;
    const worldY = (sy - rect.height / 2) / this.zoom + this.cameraY;

    const activeList = this.getActiveZoneInteractables();

    for (const item of activeList) {
      if (
        this.progress.currentZone !== 'plaza' &&
        this.progress.currentZone !== 'west_street' &&
        this.progress.currentZone !== 'west_street_2' &&
        this.progress.currentZone !== 'east_street' &&
        this.progress.currentZone !== 'castle_bridge' &&
        this.progress.currentZone !== 'castle_courtyard' &&
        this.progress.currentZone !== 'castle_hall' &&
        this.progress.currentZone !== 'castle_mausoleum' &&
        this.progress.currentZone !== 'castle_west_corridor' &&
        this.progress.currentZone !== 'castle_throne_room' &&
        !isHouseInteriorZone(this.progress.currentZone) &&
        (item.id === 'large_gate' || item.id === 'npc_watcher') &&
        !this.progress.doorUnlocked
      ) {
        continue;
      }
      if (item.id === 'study_backpack' && this.progress.hasBackpack) {
        continue;
      }
      if (item.id === 'study_tape_player' && this.progress.hasTapePlayer) {
        continue;
      }
      if (
        item.id === 'secret_headstone_interact' &&
        (!this.progress.secretWallOpen || this.progress.secretHeadstoneBroken)
      ) {
        continue;
      }
      if (
        item.id === 'secret_tape_pickup' &&
        (!this.progress.secretWallOpen || !this.progress.secretHeadstoneBroken)
      ) {
        continue;
      }
      if (
        item.kind === 'tape_pickup' &&
        item.tapeId &&
        this.progress.collectedTapes.includes(item.tapeId)
      ) {
        continue;
      }
      const box = item.hitBox;
      const inBox =
        worldX >= box.x - 10 &&
        worldX <= box.x + box.w + 10 &&
        worldY >= box.y - 10 &&
        worldY <= box.y + box.h + 10;

      if (inBox) {
        const dist = Math.hypot(this.player.x - item.x, this.player.y - item.y);
        if (dist <= item.radius + 22) {
          this.interactWith(item);
          return;
        }
      }
    }

    if (this.nearestInteractable) {
      const distToNearest = Math.hypot(
        worldX - this.nearestInteractable.x,
        worldY - this.nearestInteractable.y
      );
      if (distToNearest < 56) {
        this.interactWith(this.nearestInteractable);
        return;
      }
    }

    if (
      allowFlashlightToggle &&
      this.hands[this.activeHandIndex]?.id === 'flashlight'
    ) {
      this.toggleFlashlight();
    }
  }

  private update(dt: number): void {
    this.elapsedTime += dt;

    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < 70) m.x = 635;
      if (m.x > 985) m.x = 855;
      if (m.y < -300) m.y = 480;
    }

    if (this.phase !== 'PLAYING') return;

    const targetDoorAmount = this.progress.doorOpen ? 1 : 0;
    if (this.progress.doorOpenAmount < targetDoorAmount) {
      this.progress.doorOpenAmount = Math.min(1, this.progress.doorOpenAmount + dt * 2.5);
    } else if (this.progress.doorOpenAmount > targetDoorAmount) {
      this.progress.doorOpenAmount = Math.max(0, this.progress.doorOpenAmount - dt * 2.8);
    }
    if (this.progress.doorShakeTimer > 0) {
      this.progress.doorShakeTimer = Math.max(0, this.progress.doorShakeTimer - dt);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.player.interactAnim > 0) {
      const step = dt / Math.max(0.1, this.player.interactDuration);
      this.player.interactAnim = Math.max(0, this.player.interactAnim - step);
      if (this.player.interactAnim === 0) {
        this.player.interactKind = 'none';
      }
    }
    if (this.progress.npcSpeechTimer > 0) {
      this.progress.npcSpeechTimer = Math.max(0, this.progress.npcSpeechTimer - dt);
      if (this.progress.npcSpeechTimer === 0) {
        this.progress.npcSpeechBubble = null;
        this.progress.npcSpeechAnchor = null;
      }
    }

    if (this.dialogue?.active && this.dialogue.isSpeaking) {
      this.dialogueVoiceTimer -= dt;
      if (this.dialogueVoiceTimer <= 0) {
        this.dialogue = { ...this.dialogue, isSpeaking: false };
        this.callbacks.onDialogueChange(this.dialogue);
      }
    }

    if (this.activeShop?.isSpeaking) {
      this.shopSpeechTimer -= dt;
      if (this.shopSpeechTimer <= 0) {
        this.shopSpeechTimer = 0;
        this.activeShop = { ...this.activeShop, isSpeaking: false };
        this.callbacks.onActiveShopChange?.(this.activeShop);
      }
    }

    if (this.progress.gateFlashPhase === 'flash_in') {
      if (this.progress.tvOn) {
        this.turnOffTv(false);
      }
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.facingX = 0;
      this.player.facingY = -1;
      this.heldKeys.clear();
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.progress.gateFlashTimer += dt;
      this.progress.gateTransitionTimer += dt;

      // After reaching to open the heavy oak doors, step slightly toward the blinding portal
      if (this.progress.gateFlashTimer > 0.34 && this.progress.gateFlashTimer < 1.38) {
        this.player.y = Math.max(-308, this.player.y - dt * 18);
        this.player.isMoving = true;
        this.player.walkCycle += dt * 0.72;
      } else {
        this.player.isMoving = false;
      }

      if (this.progress.gateFlashTimer >= GATE_FLASH_IN_DURATION) {
        this.enterMedievalPlaza(false);
      } else {
        this.emitHudSnapshot();
      }
      return;
    }

    if (this.progress.gateFlashPhase === 'flash_out') {
      this.progress.gateFlashTimer += dt;
      if (this.progress.gateFlashTimer >= GATE_FLASH_OUT_DURATION) {
        this.progress.gateFlashPhase = 'none';
        this.progress.gateFlashTimer = 0;
      }
    }

    if (this.zoneTransitionCooldown > 0) {
      this.zoneTransitionCooldown = Math.max(0, this.zoneTransitionCooldown - dt);
    }

    if (this.progress.currentZone === 'plaza') {
      this.updateArrivalGate(dt);
      this.updatePlazaNpcs(dt);
      if (this.plazaArrival.active) {
        this.updatePlazaArrival(dt);
        return;
      }
      if (this.plazaExit.active) {
        this.updatePlazaExit(dt);
        return;
      }
    } else if (
      this.progress.currentZone === 'west_street' ||
      this.progress.currentZone === 'west_street_2' ||
      this.progress.currentZone === 'east_street' ||
      this.progress.currentZone === 'castle_bridge' ||
      this.progress.currentZone === 'castle_courtyard' ||
      this.progress.currentZone === 'castle_hall' ||
      this.progress.currentZone === 'castle_mausoleum' ||
      this.progress.currentZone === 'castle_west_corridor' ||
      this.progress.currentZone === 'castle_throne_room' ||
      isHouseInteriorZone(this.progress.currentZone)
    ) {
      if (this.progress.currentZone === 'castle_hall') {
        this.updateCastleHallGuards(dt);
      } else if (this.progress.currentZone === 'castle_mausoleum') {
        updateCastleMausoleumState(this.castleMausoleumState, dt, this.player.x, this.player.y);
      } else if (this.progress.currentZone === 'castle_west_corridor') {
        updateCastleWestCorridorState(this.castleWestCorridorState, dt);
      } else if (this.progress.currentZone === 'castle_throne_room') {
        updateCastleThroneRoomState(this.castleThroneRoomState, dt);
      }
      if (this.westStreetCapture.active) {
        this.updateWestStreetCapture(dt);
        return;
      }
      if (this.dungeonCaptain.active) {
        this.updateDungeonCaptain(dt);
        return;
      }
      if (this.plazaExit.active) {
        this.updatePlazaExit(dt);
        return;
      }
      if (this.houseTransition.active) {
        this.updateHouseDoorTransition(dt);
        if (this.isHouseTransitionBlockingInput()) {
          return;
        }
      }
    }

    if (this.westStreetCapture.active) {
      this.updateWestStreetCapture(dt);
      return;
    }

    if (this.dungeonCaptain.active) {
      this.updateDungeonCaptain(dt);
      return;
    }

    if (this.introCutscene.active) {
      this.updateIntroCutscene(dt);
      return;
    }

    this.updateTvState(dt);

    if (this.dialogue?.active || this.inventoryOpen || this.activeShop || this.tapePlayerOpen) {
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.isMoving = false;
      this.heldKeys.clear();
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      return;
    }

    const kb = this.keyBindings;
    let moveX = 0;
    let moveY = 0;
    if (
      this.heldKeys.has(kb.moveUp) ||
      (!this.isCodeAssigned('ArrowUp') && this.heldKeys.has('ArrowUp'))
    ) {
      moveY -= 1;
    }
    if (
      this.heldKeys.has(kb.moveDown) ||
      (!this.isCodeAssigned('ArrowDown') && this.heldKeys.has('ArrowDown'))
    ) {
      moveY += 1;
    }
    if (
      this.heldKeys.has(kb.moveLeft) ||
      (!this.isCodeAssigned('ArrowLeft') && this.heldKeys.has('ArrowLeft'))
    ) {
      moveX -= 1;
    }
    if (
      this.heldKeys.has(kb.moveRight) ||
      (!this.isCodeAssigned('ArrowRight') && this.heldKeys.has('ArrowRight'))
    ) {
      moveX += 1;
    }

    const keyboardLen = Math.hypot(moveX, moveY);
    let moveDirX = 0;
    let moveDirY = 0;
    let moveStrength = 0;

    if (keyboardLen > 0) {
      moveDirX = moveX / keyboardLen;
      moveDirY = moveY / keyboardLen;
      moveStrength = 1;
    } else {
      const touchMag = Math.hypot(this.touchMoveX, this.touchMoveY);
      if (touchMag > 0.08) {
        moveDirX = this.touchMoveX / touchMag;
        moveDirY = this.touchMoveY / touchMag;
        moveStrength = Math.min(1, touchMag);
      } else {
        const gp = gamepadManager.getSnapshot();
        if (gp.connected) {
          const gpMag = Math.hypot(gp.leftStick.x, gp.leftStick.y);
          if (gpMag > 0.05) {
            moveDirX = gp.leftStick.x / gpMag;
            moveDirY = gp.leftStick.y / gpMag;
            moveStrength = Math.min(1, gpMag);
          }
        }
      }
    }

    const speed = 152 * moveStrength;

    if (moveStrength > 0) {
      const stairStep =
        this.progress.currentZone === 'castle_mausoleum'
          ? stepPlayerOnMausoleumStairs(
              this.player.x,
              this.player.y,
              moveDirX,
              moveDirY,
              speed,
              dt,
              this.castleMausoleumState
            )
          : null;

      if (stairStep?.handled) {
        this.player.vx = (stairStep.x - this.player.x) / Math.max(dt, 1e-4);
        this.player.vy = (stairStep.y - this.player.y) / Math.max(dt, 1e-4);
        this.player.x = stairStep.x;
        this.player.y = stairStep.y;
        this.player.facingX = stairStep.facingX;
        this.player.facingY = stairStep.facingY;
        this.player.isMoving = true;
        this.player.walkCycle += dt * stairStep.walkCycleRate * (0.45 + 0.55 * moveStrength);
        if (this.player.interactAnim > 0) {
          this.player.interactAnim = 0;
          this.player.interactKind = 'none';
        }
        this.player.footstepTimer -= dt;
        if (this.player.footstepTimer <= 0) {
          soundEngine.playFootstep('stone');
          this.player.footstepTimer = stairStep.footstepInterval;
        }
      } else {
        const nx = moveDirX;
        const ny = moveDirY;
        this.player.vx = nx * speed;
        this.player.vy = ny * speed;
        this.player.facingX = nx;
        this.player.facingY = ny;
        this.player.isMoving = true;
        this.player.walkCycle += dt * (0.45 + 0.55 * moveStrength);
        if (this.player.interactAnim > 0) {
          this.player.interactAnim = 0;
          this.player.interactKind = 'none';
        }

        this.player.footstepTimer -= dt;
        if (this.player.footstepTimer <= 0) {
          const surface =
            this.progress.currentZone === 'plaza' ||
            this.progress.currentZone === 'west_street' ||
            this.progress.currentZone === 'west_street_2' ||
            this.progress.currentZone === 'east_street' ||
            this.progress.currentZone === 'castle_bridge' ||
            this.progress.currentZone === 'castle_courtyard'
              ? 'cobble'
              : isHouseInteriorZone(this.progress.currentZone)
                ? (HOUSE_INTERIOR_DEFS[this.progress.currentZone].floorMaterial ?? 'wood')
                : this.progress.currentZone === 'study'
                  ? 'wood'
                  : 'stone';
          soundEngine.playFootstep(surface);
          this.player.footstepTimer = 0.34;
        }

        this.moveWithCollisions(this.player.vx * dt, this.player.vy * dt);
      }
    } else {
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.isMoving = false;
      this.player.footstepTimer = 0.05;
    }

    // Automatic walk-through map transitions (no interact button required!)
    if (this.zoneTransitionCooldown <= 0 && !this.plazaExit.active && !this.plazaArrival.active) {
      if (this.progress.currentZone === 'plaza') {
        if (this.player.y >= 134 && this.player.y <= 186) {
          if (
            this.player.x <= PLAZA_MAP_X + 26 &&
            (moveDirX < -0.1 || this.player.x <= PLAZA_MAP_X + 18)
          ) {
            this.startPlazaExitTransition('west', 'west_street');
            return;
          }
          if (
            this.player.x >= PLAZA_MAP_X + PLAZA_MAP_W - 26 &&
            (moveDirX > 0.1 || this.player.x >= PLAZA_MAP_X + PLAZA_MAP_W - 18)
          ) {
            this.startPlazaExitTransition('east', 'east_street');
            return;
          }
        }
      } else if (this.progress.currentZone === 'east_street') {
        if (
          this.player.x <= EAST_STREET_MAP_X + 26 &&
          (moveDirX < -0.1 || this.player.x <= EAST_STREET_MAP_X + 16)
        ) {
          this.startPlazaExitTransition('west', 'plaza');
          return;
        }
      } else if (this.progress.currentZone === 'west_street') {
        if (
          !this.progress.westStreetCaptureCompleted &&
          !this.westStreetCapture.active &&
          !this.houseTransition.active &&
          this.player.x <= WEST_STREET_MAP_X + 660
        ) {
          this.startWestStreetCapture();
          return;
        }
        if (
          this.player.x >= WEST_STREET_MAP_X + WEST_STREET_MAP_W - 26 &&
          (moveDirX > 0.1 || this.player.x >= WEST_STREET_MAP_X + WEST_STREET_MAP_W - 16)
        ) {
          this.startPlazaExitTransition('east', 'plaza');
          return;
        }
        if (
          this.player.x <= WEST_STREET_MAP_X + 26 &&
          (moveDirX < -0.1 || this.player.x <= WEST_STREET_MAP_X + 16)
        ) {
          this.startPlazaExitTransition('west', 'west_street_2');
          return;
        }
      } else if (this.progress.currentZone === 'west_street_2') {
        if (
          this.player.x >= WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W - 26 &&
          (moveDirX > 0.1 || this.player.x >= WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W - 16)
        ) {
          this.startPlazaExitTransition('east', 'west_street');
          return;
        }
        if (
          this.player.y <= WEST_STREET_2_MAP_Y + 26 &&
          this.player.x <= WEST_STREET_2_MAP_X + 206 &&
          (moveDirY < -0.1 || this.player.y <= WEST_STREET_2_MAP_Y + 16)
        ) {
          this.startPlazaExitTransition('north', 'castle_bridge');
          return;
        }
      } else if (this.progress.currentZone === 'castle_bridge') {
        if (
          this.player.y >= CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H - 24 &&
          (moveDirY > 0.1 || this.player.y >= CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H - 14)
        ) {
          this.startPlazaExitTransition('south', 'west_street_2');
          return;
        }
        if (
          this.player.y <= CASTLE_BRIDGE_MAP_Y + 170 &&
          this.player.x >= CASTLE_BRIDGE_MAP_X + 432 &&
          this.player.x <= CASTLE_BRIDGE_MAP_X + 528 &&
          (moveDirY < -0.1 || this.player.y <= CASTLE_BRIDGE_MAP_Y + 158)
        ) {
          this.startPlazaExitTransition('north', 'castle_courtyard');
          return;
        }
      } else if (this.progress.currentZone === 'castle_courtyard') {
        if (
          this.player.y >= CASTLE_COURTYARD_MAP_Y + CASTLE_COURTYARD_MAP_H - 24 &&
          this.player.x >= CASTLE_COURTYARD_MAP_X + 412 &&
          this.player.x <= CASTLE_COURTYARD_MAP_X + 548 &&
          (moveDirY > 0.1 ||
            this.player.y >= CASTLE_COURTYARD_MAP_Y + CASTLE_COURTYARD_MAP_H - 14)
        ) {
          this.startPlazaExitTransition('south', 'castle_bridge');
          return;
        }
        if (
          this.player.y <= CASTLE_COURTYARD_MAP_Y + 154 &&
          this.player.x >= CASTLE_COURTYARD_MAP_X + 446 &&
          this.player.x <= CASTLE_COURTYARD_MAP_X + 514 &&
          (moveDirY < -0.1 || this.player.y <= CASTLE_COURTYARD_MAP_Y + 146)
        ) {
          this.startPlazaExitTransition('north', 'castle_hall');
          return;
        }
      } else if (this.progress.currentZone === 'castle_hall') {
        // South exit down the royal blue lion carpet back to the Training Courtyard
        if (
          this.player.y >= CASTLE_HALL_MAP_Y + CASTLE_HALL_MAP_H - 18 &&
          this.player.x >= CASTLE_HALL_MAP_X + 426 &&
          this.player.x <= CASTLE_HALL_MAP_X + 534 &&
          (moveDirY > 0.1 || this.player.y >= CASTLE_HALL_MAP_Y + CASTLE_HALL_MAP_H - 10)
        ) {
          this.startPlazaExitTransition('south', 'castle_courtyard');
          return;
        }
        // Grand Staircase blocked by the two flanking Royal Sentinel Guards
        if (
          this.player.y <= CASTLE_HALL_MAP_Y + 194 &&
          this.player.x >= CASTLE_HALL_MAP_X + 398 &&
          this.player.x <= CASTLE_HALL_MAP_X + 562 &&
          moveDirY < -0.15 &&
          this.castleHallState.stairWarningCooldown <= 0
        ) {
          const side = this.player.x <= CASTLE_HALL_CENTER_X ? 'left' : 'right';
          this.triggerCastleStairGuardBlock(side, false);
        }
        // West & East Castle Wing Exits (ready to transition once future wing rooms are added)
        const hallLx = this.player.x - CASTLE_HALL_MAP_X;
        const hallLy = this.player.y - CASTLE_HALL_MAP_Y;
        for (const wingExit of CASTLE_HALL_WING_EXITS) {
          const pushingOut =
            wingExit.dir === 'west' ? moveDirX < -0.15 : moveDirX > 0.15;
          if (
            pushingOut &&
            hallLx >= wingExit.triggerMinLx &&
            hallLx <= wingExit.triggerMaxLx &&
            hallLy >= wingExit.triggerMinLy &&
            hallLy <= wingExit.triggerMaxLy
          ) {
            if (wingExit.targetZone) {
              this.startPlazaExitTransition(wingExit.dir, wingExit.targetZone);
              return;
            }
            if (this.castleHallState.wingExitCooldown <= 0) {
              this.triggerCastleHallWingExit(wingExit.dir, false);
            }
            break;
          }
        }
      } else if (
        this.progress.currentZone === 'castle_mausoleum' &&
        !this.castleMausoleumState.playerImprisoned
      ) {
        // Climbing up the far-left stone staircase archway returns to Castle Hall East Wing
        const mausLx = this.player.x - CASTLE_MAUSOLEUM_MAP_X;
        const mausLy = this.player.y - CASTLE_MAUSOLEUM_MAP_Y;
        if (
          mausLx <= 28 &&
          mausLy <= 146 &&
          (moveDirX < -0.15 || moveDirY < -0.15 || mausLx <= 20)
        ) {
          this.startPlazaExitTransition('west', 'castle_hall');
          return;
        }
      } else if (this.progress.currentZone === 'castle_west_corridor') {
        const westLx = this.player.x - CASTLE_WEST_CORRIDOR_MAP_X;
        const westLy = this.player.y - CASTLE_WEST_CORRIDOR_MAP_Y;
        // Walking north through the open Royal Blue Double Gate enters the King's Throne Room
        if (
          this.castleWestCorridorState.royalGateOpenAmount > 0.65 &&
          westLx >= 71 &&
          westLx <= 119 &&
          westLy <= 176 &&
          (moveDirY < -0.15 || westLy <= 172)
        ) {
          this.startPlazaExitTransition('north', 'castle_throne_room');
          return;
        }
        // Walking right along the east corridor edge returns smoothly to Castle Hall West Wing
        if (
          westLx >= CASTLE_WEST_CORRIDOR_MAP_W - 18 &&
          (moveDirX > 0.15 || westLx >= CASTLE_WEST_CORRIDOR_MAP_W - 12)
        ) {
          this.startPlazaExitTransition('east', 'castle_hall');
          return;
        }
      } else if (this.progress.currentZone === 'castle_throne_room') {
        // Walking south down the royal blue carpet returns cleanly to the West Corridor
        const throneLx = this.player.x - CASTLE_THRONE_ROOM_MAP_X;
        const throneLy = this.player.y - CASTLE_THRONE_ROOM_MAP_Y;
        if (
          throneLy >= CASTLE_THRONE_ROOM_MAP_H - 16 &&
          throneLx >= 272 &&
          throneLx <= 342 &&
          (moveDirY > 0.15 || throneLy >= CASTLE_THRONE_ROOM_MAP_H - 10)
        ) {
          this.startPlazaExitTransition('south', 'castle_west_corridor');
          return;
        }
      } else if (isHouseInteriorZone(this.progress.currentZone) && !this.houseTransition.active) {
        const houseId = this.progress.currentZone;
        const def = HOUSE_INTERIOR_DEFS[houseId];
        const lx = houseWorldToArtX(houseId, this.player.x);
        const ly = houseWorldToArtY(houseId, this.player.y);

        // Ground-floor south doorway automatic walk-out to street
        if (
          def.exitTriggerLocalY !== undefined &&
          isStreetHouseId(houseId) &&
          lx >= def.walkBounds.doorMinX - 8 &&
          lx <= def.walkBounds.doorMaxX + 8 &&
          ly >= def.exitTriggerLocalY &&
          (moveDirY > 0.12 || ly >= def.walkBounds.doorMaxY - 4)
        ) {
          this.startHouseExitTransition(houseId);
          return;
        }

        // Seamless automatic staircase climb / descent between floors (2nd floor & basement)
        const stairLinks = getHouseStairLinks(houseId);
        for (const stair of stairLinks) {
          const sr = stair.triggerRect;
          if (lx >= sr.x && lx <= sr.x + sr.w && ly >= sr.y && ly <= sr.y + sr.h) {
            this.startHouseStairTransition(houseId, stair.targetHouseId);
            return;
          }
        }
      }
    }

    if (
      this.progress.currentZone !== 'plaza' &&
      this.progress.currentZone !== 'west_street' &&
      this.progress.currentZone !== 'west_street_2' &&
      this.progress.currentZone !== 'east_street' &&
      this.progress.currentZone !== 'castle_bridge' &&
      this.progress.currentZone !== 'castle_courtyard' &&
      this.progress.currentZone !== 'castle_hall' &&
      this.progress.currentZone !== 'castle_mausoleum' &&
      this.progress.currentZone !== 'castle_west_corridor' &&
      this.progress.currentZone !== 'castle_throne_room' &&
      !isHouseInteriorZone(this.progress.currentZone)
    ) {
      const nextZone = this.player.x > 690 ? 'corridor' : 'study';
      if (nextZone !== this.progress.currentZone) {
        this.progress.currentZone = nextZone;
      }

      if (this.player.y <= -266 && this.player.x >= 860 && this.player.x <= 976 && moveDirY < -0.25) {
        this.gateWalkTimer += dt;
        if (this.gateWalkTimer > 0.16) {
          const gate = this.level.interactables.find((i) => i.id === 'large_gate');
          if (gate) this.interactWith(gate);
        }
      } else {
        this.gateWalkTimer = 0;
      }
    }

    const activeHouseId = isHouseInteriorZone(this.progress.currentZone)
      ? this.progress.currentZone
      : null;
    const houseCenter = activeHouseId ? getHouseCenter(activeHouseId) : null;
    const houseSize = activeHouseId ? getHouseSize(activeHouseId) : null;
    const isLargeHouse =
      houseSize !== null && (houseSize.w > HOUSE_MAP_W || houseSize.h > HOUSE_MAP_H);

    const targetCamX =
      this.progress.currentZone === 'plaza'
        ? PLAZA_CENTER_X + (this.player.x - PLAZA_CENTER_X) * 0.45
        : this.progress.currentZone === 'west_street'
          ? WEST_STREET_CENTER_X + (this.player.x - WEST_STREET_CENTER_X) * 0.65
          : this.progress.currentZone === 'west_street_2'
            ? WEST_STREET_2_CENTER_X + (this.player.x - WEST_STREET_2_CENTER_X) * 0.65
            : this.progress.currentZone === 'east_street'
              ? EAST_STREET_CENTER_X + (this.player.x - EAST_STREET_CENTER_X) * 0.65
              : this.progress.currentZone === 'castle_bridge'
                ? CASTLE_BRIDGE_CENTER_X + (this.player.x - CASTLE_BRIDGE_CENTER_X) * 0.45
                : this.progress.currentZone === 'castle_courtyard'
                  ? CASTLE_COURTYARD_CENTER_X + (this.player.x - CASTLE_COURTYARD_CENTER_X) * 0.45
                  : this.progress.currentZone === 'castle_hall'
                    ? CASTLE_HALL_CENTER_X + (this.player.x - CASTLE_HALL_CENTER_X) * 0.45
                    : this.progress.currentZone === 'castle_mausoleum'
                      ? CASTLE_MAUSOLEUM_CENTER_X +
                        (this.player.x - CASTLE_MAUSOLEUM_CENTER_X) * 0.45
                      : this.progress.currentZone === 'castle_west_corridor'
                        ? CASTLE_WEST_CORRIDOR_CENTER_X +
                          (this.player.x - CASTLE_WEST_CORRIDOR_CENTER_X) * 0.45
                        : this.progress.currentZone === 'castle_throne_room'
                          ? CASTLE_THRONE_ROOM_CENTER_X
                          : houseCenter
                            ? isLargeHouse
                              ? this.player.x
                              : houseCenter.x + (this.player.x - houseCenter.x) * 0.42
                            : this.player.x + this.player.facingX * 26;
    const targetCamY =
      this.progress.currentZone === 'plaza'
        ? PLAZA_CENTER_Y + (this.player.y - PLAZA_CENTER_Y) * 0.45
        : this.progress.currentZone === 'west_street'
          ? WEST_STREET_CENTER_Y + (this.player.y - WEST_STREET_CENTER_Y) * 0.45
          : this.progress.currentZone === 'west_street_2'
            ? WEST_STREET_2_CENTER_Y + (this.player.y - WEST_STREET_2_CENTER_Y) * 0.6
            : this.progress.currentZone === 'east_street'
              ? EAST_STREET_CENTER_Y + (this.player.y - EAST_STREET_CENTER_Y) * 0.45
              : this.progress.currentZone === 'castle_bridge'
                ? CASTLE_BRIDGE_CENTER_Y + (this.player.y - CASTLE_BRIDGE_CENTER_Y) * 0.6
                : this.progress.currentZone === 'castle_courtyard'
                  ? CASTLE_COURTYARD_CENTER_Y + (this.player.y - CASTLE_COURTYARD_CENTER_Y) * 0.45
                  : this.progress.currentZone === 'castle_hall'
                    ? CASTLE_HALL_CENTER_Y + (this.player.y - CASTLE_HALL_CENTER_Y) * 0.45
                    : this.progress.currentZone === 'castle_mausoleum'
                      ? CASTLE_MAUSOLEUM_CENTER_Y +
                        (this.player.y - CASTLE_MAUSOLEUM_CENTER_Y) * 0.45
                      : this.progress.currentZone === 'castle_west_corridor'
                        ? CASTLE_WEST_CORRIDOR_CENTER_Y +
                          (this.player.y - CASTLE_WEST_CORRIDOR_CENTER_Y) * 0.45
                        : this.progress.currentZone === 'castle_throne_room'
                          ? this.player.y
                          : houseCenter
                            ? isLargeHouse
                              ? this.player.y
                              : houseCenter.y + (this.player.y - houseCenter.y) * 0.42
                            : this.player.y + this.player.facingY * 20;
    const lerpFactor = 1 - Math.exp(-6.5 * dt);
    this.cameraX =
      Math.abs(targetCamX - this.cameraX) < 0.05
        ? targetCamX
        : this.cameraX + (targetCamX - this.cameraX) * lerpFactor;
    this.cameraY =
      Math.abs(targetCamY - this.cameraY) < 0.05
        ? targetCamY
        : this.cameraY + (targetCamY - this.cameraY) * lerpFactor;

    if (this.progress.currentZone === 'plaza') {
      this.clampPlazaCamera();
    } else if (this.progress.currentZone === 'west_street') {
      this.clampWestStreetCamera();
    } else if (this.progress.currentZone === 'west_street_2') {
      this.clampWestStreet2Camera();
    } else if (this.progress.currentZone === 'east_street') {
      this.clampEastStreetCamera();
    } else if (this.progress.currentZone === 'castle_bridge') {
      this.clampCastleBridgeCamera();
    } else if (this.progress.currentZone === 'castle_courtyard') {
      this.clampCastleCourtyardCamera();
    } else if (this.progress.currentZone === 'castle_hall') {
      this.clampCastleHallCamera();
    } else if (this.progress.currentZone === 'castle_mausoleum') {
      this.clampCastleMausoleumCamera();
    } else if (this.progress.currentZone === 'castle_west_corridor') {
      this.clampCastleWestCorridorCamera();
    } else if (this.progress.currentZone === 'castle_throne_room') {
      this.clampCastleThroneRoomCamera();
    } else if (isHouseInteriorZone(this.progress.currentZone)) {
      this.clampHouseInteriorCamera(this.progress.currentZone);
    }

    this.updateNearestInteractable();
    this.emitHudSnapshot();
  }

  private clampPlazaCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= PLAZA_MAP_W) {
      this.cameraX = PLAZA_CENTER_X;
    } else {
      this.cameraX = Math.max(
        PLAZA_MAP_X + halfViewW,
        Math.min(PLAZA_MAP_X + PLAZA_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= PLAZA_MAP_H) {
      this.cameraY = PLAZA_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        PLAZA_MAP_Y + halfViewH,
        Math.min(PLAZA_MAP_Y + PLAZA_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampWestStreetCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= WEST_STREET_MAP_W) {
      this.cameraX = WEST_STREET_CENTER_X;
    } else {
      this.cameraX = Math.max(
        WEST_STREET_MAP_X + halfViewW,
        Math.min(WEST_STREET_MAP_X + WEST_STREET_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= WEST_STREET_MAP_H) {
      this.cameraY = WEST_STREET_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        WEST_STREET_MAP_Y + halfViewH,
        Math.min(WEST_STREET_MAP_Y + WEST_STREET_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampWestStreet2Camera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= WEST_STREET_2_MAP_W) {
      this.cameraX = WEST_STREET_2_CENTER_X;
    } else {
      this.cameraX = Math.max(
        WEST_STREET_2_MAP_X + halfViewW,
        Math.min(WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= WEST_STREET_2_MAP_H) {
      this.cameraY = WEST_STREET_2_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        WEST_STREET_2_MAP_Y + halfViewH,
        Math.min(WEST_STREET_2_MAP_Y + WEST_STREET_2_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampEastStreetCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= EAST_STREET_MAP_W) {
      this.cameraX = EAST_STREET_CENTER_X;
    } else {
      this.cameraX = Math.max(
        EAST_STREET_MAP_X + halfViewW,
        Math.min(EAST_STREET_MAP_X + EAST_STREET_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= EAST_STREET_MAP_H) {
      this.cameraY = EAST_STREET_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        EAST_STREET_MAP_Y + halfViewH,
        Math.min(EAST_STREET_MAP_Y + EAST_STREET_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampCastleBridgeCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= CASTLE_BRIDGE_MAP_W) {
      this.cameraX = CASTLE_BRIDGE_CENTER_X;
    } else {
      this.cameraX = Math.max(
        CASTLE_BRIDGE_MAP_X + halfViewW,
        Math.min(CASTLE_BRIDGE_MAP_X + CASTLE_BRIDGE_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= CASTLE_BRIDGE_MAP_H) {
      this.cameraY = CASTLE_BRIDGE_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        CASTLE_BRIDGE_MAP_Y + halfViewH,
        Math.min(CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampCastleCourtyardCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= CASTLE_COURTYARD_MAP_W) {
      this.cameraX = CASTLE_COURTYARD_CENTER_X;
    } else {
      this.cameraX = Math.max(
        CASTLE_COURTYARD_MAP_X + halfViewW,
        Math.min(CASTLE_COURTYARD_MAP_X + CASTLE_COURTYARD_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= CASTLE_COURTYARD_MAP_H) {
      this.cameraY = CASTLE_COURTYARD_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        CASTLE_COURTYARD_MAP_Y + halfViewH,
        Math.min(CASTLE_COURTYARD_MAP_Y + CASTLE_COURTYARD_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampCastleHallCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= CASTLE_HALL_MAP_W) {
      this.cameraX = CASTLE_HALL_CENTER_X;
    } else {
      this.cameraX = Math.max(
        CASTLE_HALL_MAP_X + halfViewW,
        Math.min(CASTLE_HALL_MAP_X + CASTLE_HALL_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= CASTLE_HALL_MAP_H) {
      this.cameraY = CASTLE_HALL_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        CASTLE_HALL_MAP_Y + halfViewH,
        Math.min(CASTLE_HALL_MAP_Y + CASTLE_HALL_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampCastleMausoleumCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= CASTLE_MAUSOLEUM_MAP_W) {
      this.cameraX = CASTLE_MAUSOLEUM_CENTER_X;
    } else {
      this.cameraX = Math.max(
        CASTLE_MAUSOLEUM_MAP_X + halfViewW,
        Math.min(CASTLE_MAUSOLEUM_MAP_X + CASTLE_MAUSOLEUM_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= CASTLE_MAUSOLEUM_MAP_H) {
      this.cameraY = CASTLE_MAUSOLEUM_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        CASTLE_MAUSOLEUM_MAP_Y + halfViewH,
        Math.min(CASTLE_MAUSOLEUM_MAP_Y + CASTLE_MAUSOLEUM_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampCastleWestCorridorCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= CASTLE_WEST_CORRIDOR_MAP_W) {
      this.cameraX = CASTLE_WEST_CORRIDOR_CENTER_X;
    } else {
      this.cameraX = Math.max(
        CASTLE_WEST_CORRIDOR_MAP_X + halfViewW,
        Math.min(CASTLE_WEST_CORRIDOR_MAP_X + CASTLE_WEST_CORRIDOR_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= CASTLE_WEST_CORRIDOR_MAP_H) {
      this.cameraY = CASTLE_WEST_CORRIDOR_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        CASTLE_WEST_CORRIDOR_MAP_Y + halfViewH,
        Math.min(CASTLE_WEST_CORRIDOR_MAP_Y + CASTLE_WEST_CORRIDOR_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private clampCastleThroneRoomCamera(): void {
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= CASTLE_THRONE_ROOM_MAP_W) {
      this.cameraX = CASTLE_THRONE_ROOM_CENTER_X;
    } else {
      this.cameraX = Math.max(
        CASTLE_THRONE_ROOM_MAP_X + halfViewW,
        Math.min(CASTLE_THRONE_ROOM_MAP_X + CASTLE_THRONE_ROOM_MAP_W - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= CASTLE_THRONE_ROOM_MAP_H) {
      this.cameraY = CASTLE_THRONE_ROOM_CENTER_Y;
    } else {
      this.cameraY = Math.max(
        CASTLE_THRONE_ROOM_MAP_Y + halfViewH,
        Math.min(CASTLE_THRONE_ROOM_MAP_Y + CASTLE_THRONE_ROOM_MAP_H - halfViewH, this.cameraY)
      );
    }
  }

  private triggerCastleStairGuardBlock(preferredSide: 'left' | 'right', fromInteract: boolean): void {
    const ch = this.castleHallState;
    const line = CASTLE_STAIR_BLOCK_LINES[ch.stairLineIndex % CASTLE_STAIR_BLOCK_LINES.length];
    ch.stairLineIndex = (ch.stairLineIndex + 1) % CASTLE_STAIR_BLOCK_LINES.length;
    ch.stairSpeakerSide = preferredSide;
    ch.stairAlertTimer = 2.6;
    ch.stairSpeechText = line;
    ch.stairSpeechTimer = 3.8;
    ch.stairWarningCooldown = fromInteract ? 1.0 : 2.8;
    soundEngine.playFootstep('stone');
    this.pushSubtitle(line, 3.8, 'Guarda Real');
  }

  private triggerCastleHallWingExit(dir: 'west' | 'east', fromInteract: boolean): void {
    const exit = CASTLE_HALL_WING_EXITS.find((e) => e.dir === dir);
    if (!exit) return;
    if (exit.targetZone) {
      this.startPlazaExitTransition(exit.dir, exit.targetZone);
      return;
    }
    this.castleHallState.wingExitCooldown = fromInteract ? 1.0 : 2.6;
    soundEngine.playUiClick();
    this.pushSubtitle(exit.lockedNotice, 3.6);
  }

  private updateCastleHallGuards(dt: number): void {
    const ch = this.castleHallState;
    if (ch.stairAlertTimer > 0) {
      ch.stairAlertTimer = Math.max(0, ch.stairAlertTimer - dt);
    }
    if (ch.stairWarningCooldown > 0) {
      ch.stairWarningCooldown = Math.max(0, ch.stairWarningCooldown - dt);
    }
    if (ch.wingExitCooldown > 0) {
      ch.wingExitCooldown = Math.max(0, ch.wingExitCooldown - dt);
    }
    if (ch.stairSpeechTimer > 0) {
      ch.stairSpeechTimer = Math.max(0, ch.stairSpeechTimer - dt);
      if (ch.stairSpeechTimer === 0) {
        ch.stairSpeechText = null;
      }
    }

    for (const guard of ch.patrolGuards) {
      if (guard.speechTimer > 0) {
        guard.speechTimer = Math.max(0, guard.speechTimer - dt);
        if (guard.speechTimer === 0) {
          guard.speechText = null;
        }
      }
      if (guard.yieldTimer > 0) {
        guard.yieldTimer = Math.max(0, guard.yieldTimer - dt);
        guard.isMoving = false;
        const dxP = this.player.x - guard.x;
        const dyP = this.player.y - guard.y;
        guard.facing =
          Math.abs(dxP) >= Math.abs(dyP)
            ? dxP >= 0
              ? 'right'
              : 'left'
            : dyP >= 0
              ? 'down'
              : 'up';
        continue;
      }

      // Gracefully pause and face the protagonist when standing directly in the patrol path
      const distToPlayer = Math.hypot(this.player.x - guard.x, this.player.y - guard.y);
      if (distToPlayer < 36) {
        guard.isMoving = false;
        const dxP = this.player.x - guard.x;
        const dyP = this.player.y - guard.y;
        guard.facing =
          Math.abs(dxP) >= Math.abs(dyP)
            ? dxP >= 0
              ? 'right'
              : 'left'
            : dyP >= 0
              ? 'down'
              : 'up';
        continue;
      }

      if (guard.pauseTimer > 0) {
        guard.pauseTimer = Math.max(0, guard.pauseTimer - dt);
        guard.isMoving = false;
        continue;
      }

      const wp = guard.waypoints[guard.waypointIndex];
      const tx = CASTLE_HALL_MAP_X + wp.lx;
      const ty = CASTLE_HALL_MAP_Y + wp.ly;
      const dx = tx - guard.x;
      const dy = ty - guard.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 2.5) {
        guard.x = tx;
        guard.y = ty;
        guard.isMoving = false;
        guard.pauseTimer = wp.pauseSec;
        if (wp.lookFacing) {
          guard.facing = wp.lookFacing;
        }
        guard.waypointIndex = (guard.waypointIndex + 1) % guard.waypoints.length;
      } else {
        const step = Math.min(dist, guard.speed * dt);
        guard.x += (dx / dist) * step;
        guard.y += (dy / dist) * step;
        guard.isMoving = true;
        guard.walkCycle = (guard.walkCycle + dt * 1.15) % 1;
        guard.facing =
          Math.abs(dx) >= Math.abs(dy)
            ? dx >= 0
              ? 'right'
              : 'left'
            : dy >= 0
              ? 'down'
              : 'up';
      }
    }
  }

  private clampHouseInteriorCamera(houseId: HouseInteriorId): void {
    const origin = HOUSE_WORLD_ORIGINS[houseId];
    const center = getHouseCenter(houseId);
    const { w: houseW, h: houseH } = getHouseSize(houseId);
    const rect = this.canvas.getBoundingClientRect();
    const halfViewW = rect.width / (2 * Math.max(0.5, this.zoom));
    const halfViewH = rect.height / (2 * Math.max(0.5, this.zoom));
    if (halfViewW * 2 >= houseW) {
      this.cameraX = center.x;
    } else {
      this.cameraX = Math.max(
        origin.mapX + halfViewW,
        Math.min(origin.mapX + houseW - halfViewW, this.cameraX)
      );
    }
    if (halfViewH * 2 >= houseH) {
      this.cameraY = center.y;
    } else {
      this.cameraY = Math.max(
        origin.mapY + halfViewH,
        Math.min(origin.mapY + houseH - halfViewH, this.cameraY)
      );
    }
  }

  private isHouseTransitionBlockingInput(): boolean {
    return this.houseTransition.active && this.houseTransition.phase !== 'closing_door';
  }

  private startHouseEnterTransition(houseId: StreetHouseId): void {
    if (this.plazaExit.active || this.plazaArrival.active || this.isHouseTransitionBlockingInput()) {
      return;
    }
    const door = STREET_HOUSE_DOORS[houseId];
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.nearestInteractable = null;
    this.player.facingX = 0;
    this.player.facingY = -1;
    this.player.interactKind = 'drawer';
    this.player.interactDuration = 0.36;
    this.player.interactAnim = 1;
    soundEngine.playDoorUnlock();
    this.houseTransition = {
      active: true,
      direction: 'enter',
      houseId,
      streetZone: door.streetZone,
      phase: 'opening_door',
      timer: 0,
      doorOpenAmount: 0,
      startX: this.player.x,
      startY: this.player.y,
      swapped: false,
    };
    this.emitHudSnapshot();
  }

  private startHouseExitTransition(houseId: StreetHouseId): void {
    if (this.plazaExit.active || this.plazaArrival.active || this.isHouseTransitionBlockingInput()) {
      return;
    }
    const door = STREET_HOUSE_DOORS[houseId];
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.nearestInteractable = null;
    soundEngine.playDoorUnlock();
    this.houseTransition = {
      active: true,
      direction: 'exit',
      houseId,
      streetZone: door.streetZone,
      phase: 'walk_in',
      timer: 0,
      doorOpenAmount: 1,
      startX: this.player.x,
      startY: this.player.y,
      swapped: false,
    };
    this.emitHudSnapshot();
  }

  private startHouseStairTransition(
    fromHouseId: HouseInteriorId,
    targetHouseId?: HouseInteriorId
  ): void {
    if (this.plazaExit.active || this.plazaArrival.active || this.isHouseTransitionBlockingInput()) {
      return;
    }
    const def = HOUSE_INTERIOR_DEFS[fromHouseId];
    const stairLinks = getHouseStairLinks(fromHouseId);
    const stair =
      (targetHouseId ? stairLinks.find((s) => s.targetHouseId === targetHouseId) : undefined) ??
      stairLinks[0];
    if (!stair) return;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.nearestInteractable = null;
    soundEngine.playFootstep(stair.stepMaterial ?? 'wood');
    this.houseTransition = {
      active: true,
      direction: 'stairs',
      houseId: fromHouseId,
      targetHouseId: stair.targetHouseId,
      streetZone: def.streetZone,
      phase: 'walk_in',
      timer: 0,
      doorOpenAmount: 0,
      startX: this.player.x,
      startY: this.player.y,
      swapped: false,
    };
    this.emitHudSnapshot();
  }

  private updateHouseDoorTransition(dt: number): void {
    const ht = this.houseTransition;
    ht.timer += dt;
    const t = ht.timer;

    // Smooth, unhurried staircase climb/descent between floors (2nd floor & basement)
    if (ht.direction === 'stairs') {
      const stairLinks = getHouseStairLinks(ht.houseId);
      const stair =
        (ht.targetHouseId
          ? stairLinks.find((s) => s.targetHouseId === ht.targetHouseId)
          : undefined) ?? stairLinks[0];
      if (!stair) {
        ht.active = false;
        ht.phase = 'none';
        return;
      }
      const destId = stair.targetHouseId;
      const stepMat = stair.stepMaterial ?? 'wood';
      const prevT = t - dt;

      this.player.vx = 0;
      this.player.vy = 0;

      const WALK_IN_END = 1.05;
      const SWAP_HOLD_END = 1.15;
      const STEP_OUT_END = 2.0;

      if (t < WALK_IN_END) {
        ht.phase = 'walk_in';
        if ((prevT < 0.35 && t >= 0.35) || (prevT < 0.7 && t >= 0.7)) {
          soundEngine.playFootstep(stepMat);
        }
        const p = Math.min(1, t / WALK_IN_END);
        // Gentle smoothstep motion with subtle step-by-step cadence
        const eased = p * p * (3 - 2 * p);
        const targetX = houseArtToWorldX(ht.houseId, stair.walkIntoLocalX);
        const targetY = houseArtToWorldY(ht.houseId, stair.walkIntoLocalY);
        this.player.x = ht.startX + (targetX - ht.startX) * eased;
        this.player.y = ht.startY + (targetY - ht.startY) * eased;
        this.player.facingX = stair.walkFacingX;
        this.player.facingY = stair.walkFacingY;
        this.player.isMoving = true;
        // Measured, calm stair leg cadence (zero frantic leg fluttering)
        this.player.walkCycle += dt * 0.4;
      } else {
        if (!ht.swapped) {
          ht.swapped = true;
          this.progress.currentZone = destId;
          this.player.x = houseArtToWorldX(destId, stair.destStartLocalX);
          this.player.y = houseArtToWorldY(destId, stair.destStartLocalY);
          this.player.facingX = stair.destFacingX;
          this.player.facingY = stair.destFacingY;
          const destSize = getHouseSize(destId);
          if (destSize.w > HOUSE_MAP_W || destSize.h > HOUSE_MAP_H) {
            this.cameraX = this.player.x;
            this.cameraY = this.player.y;
          } else {
            const center = getHouseCenter(destId);
            this.cameraX = center.x + (this.player.x - center.x) * 0.55;
            this.cameraY = center.y + (this.player.y - center.y) * 0.42;
          }
          this.clampHouseInteriorCamera(destId);
          this.emitHudSnapshot();
        }

        if (t < SWAP_HOLD_END) {
          ht.phase = 'step_out';
          this.player.isMoving = false;
        } else if (t < STEP_OUT_END) {
          ht.phase = 'step_out';
          if (
            (prevT < SWAP_HOLD_END && t >= SWAP_HOLD_END) ||
            (prevT < 1.46 && t >= 1.46) ||
            (prevT < 1.76 && t >= 1.76)
          ) {
            soundEngine.playFootstep(stepMat);
          }
          const p = Math.min(1, (t - SWAP_HOLD_END) / (STEP_OUT_END - SWAP_HOLD_END));
          const eased = 1 - Math.pow(1 - p, 2.1);
          const sx = houseArtToWorldX(destId, stair.destStartLocalX);
          const sy = houseArtToWorldY(destId, stair.destStartLocalY);
          const lx = houseArtToWorldX(destId, stair.destLandLocalX);
          const ly = houseArtToWorldY(destId, stair.destLandLocalY);
          this.player.x = sx + (lx - sx) * eased;
          this.player.y = sy + (ly - sy) * eased;
          this.player.facingX = stair.destFacingX;
          this.player.facingY = stair.destFacingY;
          this.player.isMoving = true;
          this.player.walkCycle += dt * 0.42;
        } else {
          ht.active = false;
          ht.phase = 'none';
          ht.doorOpenAmount = 0;
          this.zoneTransitionCooldown = 0.28;
          this.player.x = houseArtToWorldX(destId, stair.destLandLocalX);
          this.player.y = houseArtToWorldY(destId, stair.destLandLocalY);
          this.player.facingX = stair.destFacingX;
          this.player.facingY = stair.destFacingY;
          this.player.isMoving = false;
          this.updateNearestInteractable();
          this.emitHudSnapshot();
        }
      }
      return;
    }

    if (!isStreetHouseId(ht.houseId)) {
      ht.active = false;
      ht.phase = 'none';
      return;
    }
    const door = STREET_HOUSE_DOORS[ht.houseId];
    const def = HOUSE_INTERIOR_DEFS[ht.houseId];

    if (ht.direction === 'enter') {
      this.player.vx = 0;
      this.player.vy = 0;

      if (t < 0.42) {
        // Phase 1: Wooden arched double door swings inward cleanly while hero steps squarely onto doorstep
        ht.phase = 'opening_door';
        const p = Math.min(1, t / 0.42);
        const eased = 1 - Math.pow(1 - p, 3);
        ht.doorOpenAmount = eased;
        this.player.x = ht.startX + (door.doorstepX - ht.startX) * Math.min(1, p * 1.4);
        this.player.y = ht.startY + (door.doorstepY - ht.startY) * Math.min(1, p * 1.4);
        this.player.facingX = 0;
        this.player.facingY = -1;
        this.player.isMoving = false;
      } else if (t < 0.72) {
        // Phase 2: Hero walks straight inside through the open arched doorway!
        ht.phase = 'walk_in';
        ht.doorOpenAmount = 1;
        const p = Math.min(1, (t - 0.42) / 0.3);
        const targetInY = door.worldBottomY - 12;
        this.player.x = door.doorstepX;
        this.player.y = door.doorstepY + (targetInY - door.doorstepY) * p;
        this.player.facingX = 0;
        this.player.facingY = -1;
        this.player.isMoving = true;
        this.player.walkCycle += dt * 0.9;
      } else {
        if (!ht.swapped) {
          ht.swapped = true;
          this.progress.currentZone = ht.houseId;
          this.player.x = houseArtToWorldX(ht.houseId, def.entryLocalX);
          this.player.y = houseArtToWorldY(ht.houseId, def.entryLocalY);
          this.player.facingX = 0;
          this.player.facingY = -1;
          const enterSize = getHouseSize(ht.houseId);
          if (enterSize.w > HOUSE_MAP_W || enterSize.h > HOUSE_MAP_H) {
            this.cameraX = this.player.x;
            this.cameraY = this.player.y;
          } else {
            const center = getHouseCenter(ht.houseId);
            this.cameraX = center.x + (this.player.x - center.x) * 0.55;
            this.cameraY = center.y + (this.player.y - center.y) * 0.42;
          }
          this.clampHouseInteriorCamera(ht.houseId);
          if (isAbandonedManorZone(ht.houseId)) {
            soundEngine.startAbandonedManorMusic();
          }
          soundEngine.playFootstep(def.floorMaterial ?? 'wood');
          this.emitHudSnapshot();
        }

        if (t < 0.98) {
          ht.phase = 'step_out';
          const p = Math.min(1, (t - 0.72) / 0.26);
          const eased = 1 - Math.pow(1 - p, 2);
          const startY = houseArtToWorldY(ht.houseId, def.entryLocalY);
          const landY = houseArtToWorldY(ht.houseId, def.spawnLocalY);
          this.player.x = houseArtToWorldX(ht.houseId, def.spawnLocalX);
          this.player.y = startY + (landY - startY) * eased;
          this.player.facingX = 0;
          this.player.facingY = -1;
          this.player.isMoving = true;
          this.player.walkCycle += dt * 0.85;
        } else {
          ht.active = false;
          ht.phase = 'none';
          ht.doorOpenAmount = 0;
          this.zoneTransitionCooldown = 0.28;
          this.player.x = houseArtToWorldX(ht.houseId, def.spawnLocalX);
          this.player.y = houseArtToWorldY(ht.houseId, def.spawnLocalY);
          this.player.facingX = 0;
          this.player.facingY = -1;
          this.player.isMoving = false;
          this.updateNearestInteractable();
          this.emitHudSnapshot();
        }
      }
      return;
    }

    // Exit transition: step into house exit -> swap to open street door -> step onto street -> swing door shut
    if (t < 0.22) {
      this.player.vx = 0;
      this.player.vy = 0;
      ht.phase = 'walk_in';
      const p = Math.min(1, t / 0.22);
      const targetX = houseArtToWorldX(ht.houseId, def.entryLocalX);
      const targetY = houseArtToWorldY(ht.houseId, def.walkBounds.doorMaxY + 6);
      this.player.x = ht.startX + (targetX - ht.startX) * p;
      this.player.y = ht.startY + (targetY - ht.startY) * p;
      this.player.facingX = 0;
      this.player.facingY = 1;
      this.player.isMoving = true;
      this.player.walkCycle += dt * 0.9;
    } else if (t < 0.48) {
      this.player.vx = 0;
      this.player.vy = 0;
      if (!ht.swapped) {
        ht.swapped = true;
        this.progress.currentZone = ht.streetZone;
        this.player.x = door.doorstepX;
        this.player.y = door.worldBottomY - 6;
        this.player.facingX = 0;
        this.player.facingY = 1;
        if (ht.streetZone === 'west_street') {
          this.cameraX = WEST_STREET_CENTER_X + (door.doorstepX - WEST_STREET_CENTER_X) * 0.65;
          this.cameraY = WEST_STREET_CENTER_Y + (door.doorstepY - WEST_STREET_CENTER_Y) * 0.45;
          this.clampWestStreetCamera();
        } else if (ht.streetZone === 'west_street_2') {
          this.cameraX = WEST_STREET_2_CENTER_X + (door.doorstepX - WEST_STREET_2_CENTER_X) * 0.65;
          this.cameraY = WEST_STREET_2_CENTER_Y + (door.doorstepY - WEST_STREET_2_CENTER_Y) * 0.6;
          this.clampWestStreet2Camera();
        } else {
          this.cameraX = EAST_STREET_CENTER_X + (door.doorstepX - EAST_STREET_CENTER_X) * 0.65;
          this.cameraY = EAST_STREET_CENTER_Y + (door.doorstepY - EAST_STREET_CENTER_Y) * 0.45;
          this.clampEastStreetCamera();
        }
        if (isAbandonedManorZone(ht.houseId)) {
          soundEngine.stopAbandonedManorMusic();
          soundEngine.startPlazaAmbience();
        }
        soundEngine.playFootstep('cobble');
        this.emitHudSnapshot();
      }
      ht.phase = 'step_out';
      ht.doorOpenAmount = 1;
      const p = Math.min(1, (t - 0.22) / 0.26);
      const eased = 1 - Math.pow(1 - p, 2);
      const outStartY = door.worldBottomY - 6;
      this.player.x = door.doorstepX;
      this.player.y = outStartY + (door.doorstepY + 4 - outStartY) * eased;
      this.player.facingX = 0;
      this.player.facingY = 1;
      this.player.isMoving = true;
      this.player.walkCycle += dt * 0.85;
    } else if (t < 0.78) {
      // Player already has immediate control on the street while the arched wooden door closes behind them!
      if (ht.phase !== 'closing_door') {
        ht.phase = 'closing_door';
        this.player.isMoving = false;
        this.zoneTransitionCooldown = 0.25;
        soundEngine.playDoorClose();
        this.updateNearestInteractable();
        this.emitHudSnapshot();
      }
      const p = Math.min(1, (t - 0.48) / 0.3);
      ht.doorOpenAmount = Math.max(0, 1 - p * p);
    } else {
      ht.active = false;
      ht.phase = 'none';
      ht.doorOpenAmount = 0;
    }
  }

  private updateIntroCutscene(dt: number): void {
    const ic = this.introCutscene;
    ic.timer += dt;

    if (!ic.wakeAudioTriggered && ic.timer >= INTRO_WAKE_VOICE_START) {
      ic.wakeAudioTriggered = true;
      void soundEngine.playWakeUpVoice(() =>
        Math.max(0, this.introCutscene.timer - INTRO_WAKE_VOICE_START)
      );
    }

    if (!ic.wakeSubtitleTriggered && ic.timer >= INTRO_WAKE_VOICE_START + 1.16) {
      ic.wakeSubtitleTriggered = true;
      this.pushSubtitle('Acorda...', 2.35, 'Voz Desconhecida');
    }

    this.player.vx = 0;
    this.player.vy = 0;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;

    if (ic.timer < INTRO_SLEEP_END) {
      ic.phase = 'sleeping';
      this.player.x = DESK_SEAT_X;
      this.player.y = DESK_SEAT_Y;
      this.player.facingX = 0;
      this.player.facingY = -1;
      this.player.isMoving = false;
      this.cameraX = 136;
      this.cameraY = 128;
    } else if (ic.timer < INTRO_STARTLE_END) {
      if (ic.phase !== 'startled') {
        ic.phase = 'startled';
        this.triggerCameraShake(0.24, 2.5);
      }
      this.player.x = DESK_SEAT_X;
      this.player.y = DESK_SEAT_Y;
      this.player.facingX = 0;
      this.player.facingY = 1;
      this.player.isMoving = false;
      this.cameraX = 138;
      this.cameraY = 132;
    } else if (ic.timer < INTRO_TOTAL_DURATION) {
      ic.phase = 'standing';
      const standSpan = INTRO_TOTAL_DURATION - INTRO_STARTLE_END;
      const p = Math.min(1, (ic.timer - INTRO_STARTLE_END) / standSpan);

      // Step out from chair (0 -> 0.65) then settle facing into the study (0.65 -> 1)
      const moveT = Math.min(1, p / 0.68);
      const smoothMove = moveT * moveT * (3 - 2 * moveT);

      this.player.x = DESK_SEAT_X + (DESK_STAND_X - DESK_SEAT_X) * smoothMove;
      this.player.y = DESK_SEAT_Y + (DESK_STAND_Y - DESK_SEAT_Y) * smoothMove;

      if (p < 0.68) {
        this.player.isMoving = true;
        this.player.walkCycle += dt;
        this.player.facingX = 0.94;
        this.player.facingY = 0.34;
      } else {
        this.player.isMoving = false;
        this.player.facingX = 0.32;
        this.player.facingY = 0.95;
      }

      const lookX = this.player.facingX * 26;
      const lookY = this.player.facingY * 20;
      const targetCamX = this.player.x + lookX;
      const targetCamY = this.player.y + lookY;
      const camLerp = 1 - Math.exp(-5.2 * dt);
      this.cameraX += (targetCamX - this.cameraX) * camLerp;
      this.cameraY += (targetCamY - this.cameraY) * camLerp;
    } else {
      ic.active = false;
      ic.phase = 'none';
      this.player.x = DESK_STAND_X;
      this.player.y = DESK_STAND_Y;
      this.player.facingX = 0.32;
      this.player.facingY = 0.95;
      this.player.isMoving = false;
      this.updateNearestInteractable();
      this.emitHudSnapshot();
      return;
    }

    this.emitHudSnapshot();
  }

  public skipActiveCutscene(): void {
    if (this.phase !== 'PLAYING') return;

    if (this.introCutscene.active) {
      this.introCutscene.active = false;
      this.introCutscene.phase = 'none';
      this.introCutscene.timer = INTRO_TOTAL_DURATION;
      this.introCutscene.wakeAudioTriggered = true;
      this.introCutscene.wakeSubtitleTriggered = true;

      soundEngine.stopWakeVoice();
      this.callbacks.onSubtitle(null);

      this.player.x = DESK_STAND_X;
      this.player.y = DESK_STAND_Y;
      this.player.facingX = 0.32;
      this.player.facingY = 0.95;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.isMoving = false;

      this.cameraX = this.player.x + this.player.facingX * 26;
      this.cameraY = this.player.y + this.player.facingY * 20;

      this.updateNearestInteractable();
      this.emitHudSnapshot();
      return;
    }

    if (this.progress.gateTriggered || this.progress.gateFlashPhase === 'flash_in') {
      this.enterMedievalPlaza(true);
      return;
    }

    if (this.plazaArrival.active) {
      this.plazaArrival = {
        active: false,
        phase: 'none',
        timer: 0,
        impactTriggered: true,
        riseDustTriggered: true,
      };
      this.progress.gateFlashPhase = 'none';
      this.progress.gateFlashTimer = 0;
      this.progress.plazaGatewayLightAlpha = 0;
      this.player.x = PLAZA_SPAWN_X;
      this.player.y = PLAZA_SPAWN_Y;
      this.player.facingX = 0;
      this.player.facingY = 1;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.isMoving = false;
      this.cameraX = PLAZA_CENTER_X + (this.player.x - PLAZA_CENTER_X) * 0.45;
      this.cameraY = PLAZA_CENTER_Y + (this.player.y - PLAZA_CENTER_Y) * 0.45;
      this.clampPlazaCamera();
      this.updateNearestInteractable();
      this.emitHudSnapshot();
      return;
    }

    if (this.westStreetCapture.active) {
      soundEngine.stopMerchantVoice();
      soundEngine.stopActiveVoice();
      this.closeDialogue();
      this.completeWestStreetCaptureToDungeon();
      this.westStreetCapture = this.createEmptyWestStreetCapture();
      if (!this.progress.dungeonCaptainCutsceneCompleted) {
        this.startDungeonCaptainCutscene();
      } else {
        this.updateNearestInteractable();
        this.emitHudSnapshot();
      }
      return;
    }

    if (this.dungeonCaptain.active) {
      soundEngine.stopMerchantVoice();
      soundEngine.stopActiveVoice();
      this.closeDialogue();
      this.callbacks.onSubtitle(null);
      this.finishDungeonCaptainAtThroneRoom();
    }
  }

  private enterMedievalPlaza(instant = false): void {
    if (this.progress.tvOn) {
      this.turnOffTv(false);
    }
    this.progress.currentZone = 'plaza';
    this.progress.gateTriggered = false;
    this.progress.gateTransitionTimer = 0;
    this.progress.gateFlashPhase = instant ? 'none' : 'flash_out';
    this.progress.gateFlashTimer = 0;
    this.progress.arrivalGatePhase = 'gone';
    this.progress.arrivalGateTimer = 0;
    this.progress.arrivalGateOpenAmount = 0;
    this.progress.plazaGatewayLightAlpha = 0;

    this.plazaArrival = instant
      ? {
          active: false,
          phase: 'none',
          timer: 0,
          impactTriggered: true,
          riseDustTriggered: true,
        }
      : {
          active: true,
          phase: 'stumble',
          timer: 0,
          impactTriggered: false,
          riseDustTriggered: false,
        };
    this.plazaExit = {
      active: false,
      side: 'west',
      destination: 'west_street',
      swapped: false,
      phase: 'none',
      timer: 0,
      startX: PLAZA_SPAWN_X,
      startY: PLAZA_SPAWN_Y,
      stepAccum: 0,
    };
    this.zoneTransitionCooldown = 0;

    this.player.x = PLAZA_SPAWN_X;
    this.player.y = instant ? PLAZA_SPAWN_Y : PLAZA_ARRIVAL_START_Y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facingX = 0;
    this.player.facingY = 1;
    this.player.isMoving = false;
    this.player.interactAnim = 0;
    this.player.interactKind = 'none';
    this.cameraX = PLAZA_CENTER_X;
    this.cameraY = PLAZA_CENTER_Y;
    this.gateWalkTimer = 0;

    this.plazaNpcs = createInitialPlazaNpcs();
    this.plazaAmbientCooldown = 3.2;
    this.plazaNpcNearTimer = 0;
    this.plazaNpcIdleTimer = 0;
    this.lastPlazaAmbientSpeaker = null;
    this.scribeTurnCount = 0;
    this.scribeSecretWindowTimer = 0;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;

    soundEngine.stopAmbience();
    soundEngine.startPlazaAmbience();
    soundEngine.prefetchPlazaMerchantVoices();
    soundEngine.prefetchKnightCaptureVoices();
    preloadPlazaAssets();
    void loadBlacksmithPortraitFrames();
    void loadScribePortraitFrames();
    preloadKnightPortraits();
    this.callbacks.onSubtitle(null);
    this.updateNearestInteractable();
    this.emitHudSnapshot();
  }

  private updatePlazaArrival(dt: number): void {
    const pa = this.plazaArrival;
    pa.timer += dt;
    const t = pa.timer;

    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isMoving = false;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;

    this.progress.plazaGatewayLightAlpha = 0;

    if (t < 0.72) {
      pa.phase = 'stumble';
      const p = Math.min(1, t / 0.72);
      const eased = 1 - Math.pow(1 - p, 2);
      this.player.y = PLAZA_ARRIVAL_START_Y + (PLAZA_SPAWN_Y - PLAZA_ARRIVAL_START_Y) * eased;
      this.player.x = PLAZA_SPAWN_X + Math.sin(t * 15) * 3.5 * (1 - p * 0.5);
      this.player.facingX = 0;
      this.player.facingY = 1;
    } else if (t < 2.05) {
      pa.phase = 'fallen';
      this.player.x = PLAZA_SPAWN_X;
      this.player.y = PLAZA_SPAWN_Y;
      this.player.facingX = 0;
      this.player.facingY = 1;
      if (!pa.impactTriggered) {
        pa.impactTriggered = true;
        this.triggerCameraShake(0.28, 3.6);
        soundEngine.playBodyFallThud();
      }
    } else if (t < 3.15) {
      pa.phase = 'rising';
      this.player.x = PLAZA_SPAWN_X;
      this.player.y = PLAZA_SPAWN_Y;
      this.player.facingX = 0;
      this.player.facingY = 1;
      if (!pa.riseDustTriggered && t >= 2.15) {
        pa.riseDustTriggered = true;
        soundEngine.playFootstep('cobble');
      }
    } else if (t < 5.3) {
      pa.phase = 'confused';
      this.player.x = PLAZA_SPAWN_X;
      this.player.y = PLAZA_SPAWN_Y;
      if (t < 3.68) {
        this.player.facingX = -1;
        this.player.facingY = 0;
      } else if (t < 4.2) {
        this.player.facingX = 1;
        this.player.facingY = 0;
      } else if (t < 4.78) {
        this.player.facingX = 0;
        this.player.facingY = -1;
      } else {
        this.player.facingX = 0;
        this.player.facingY = 1;
      }
    } else {
      pa.active = false;
      pa.phase = 'none';
      this.progress.plazaGatewayLightAlpha = 0;
      this.player.x = PLAZA_SPAWN_X;
      this.player.y = PLAZA_SPAWN_Y;
      this.player.facingX = 0;
      this.player.facingY = 1;
      this.updateNearestInteractable();
      this.emitHudSnapshot();
      return;
    }

    const targetCamX = PLAZA_CENTER_X + (this.player.x - PLAZA_CENTER_X) * 0.45;
    const targetCamY = PLAZA_CENTER_Y + (this.player.y - PLAZA_CENTER_Y) * 0.45;
    const lerpFactor = 1 - Math.exp(-5.5 * dt);
    this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
    this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
    this.clampPlazaCamera();

    this.emitHudSnapshot();
  }

  private createEmptyWestStreetCapture(): WestStreetCaptureCutsceneState {
    return {
      active: false,
      phase: 'none',
      phaseTimer: 0,
      totalTimer: 0,
      fadeAlpha: 0,
      interceptX: WEST_STREET_CENTER_X,
      interceptY: WEST_STREET_SPAWN_Y,
      knights: [],
      shockTimer: 0,
      playerSeized: false,
      playerDragged: false,
      strugglePhase: 0,
      stepAccum: 0,
      dustTimer: 0,
      dustPuffs: [],
      lineAudioDone: false,
      linePostDelay: 0,
      dungeonSwapped: false,
      cellSlamPlayed: false,
    };
  }

  private startWestStreetCapture(): void {
    if (this.westStreetCapture.active || this.progress.westStreetCaptureCompleted) return;

    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isMoving = false;
    this.player.facingX = -1;
    this.player.facingY = 0;
    this.nearestInteractable = null;
    this.nearestSecondaryTarget = null;
    this.closeDialogue();
    this.closeShop(true);
    this.setInventoryOpen(false);
    this.setTapePlayerOpen(false);
    soundEngine.stopMerchantVoice();
    soundEngine.prefetchKnightCaptureVoices();
    preloadKnightPortraits();

    const interceptX = Math.max(
      WEST_STREET_MAP_X + 460,
      Math.min(WEST_STREET_MAP_X + 680, this.player.x)
    );
    const interceptY = Math.max(246, Math.min(312, this.player.y));
    this.player.x = interceptX;
    this.player.y = interceptY;

    const knights: CaptureKnightActor[] = [
      {
        id: 'knight_captain',
        role: 'captain',
        x: interceptX - 245,
        y: interceptY - 10,
        startX: interceptX - 245,
        startY: interceptY - 10,
        targetX: interceptX - 64,
        targetY: interceptY - 8,
        facing: 'right',
        walkCycle: 0,
        isMoving: true,
        pose: 'march',
      },
      {
        id: 'knight_young',
        role: 'young',
        x: interceptX - 285,
        y: interceptY + 28,
        startX: interceptX - 285,
        startY: interceptY + 28,
        targetX: interceptX - 96,
        targetY: interceptY + 24,
        facing: 'right',
        walkCycle: 0.35,
        isMoving: true,
        pose: 'march',
      },
      {
        id: 'knight_soldier_west',
        role: 'soldier',
        x: interceptX - 220,
        y: interceptY - 38,
        startX: interceptX - 220,
        startY: interceptY - 38,
        targetX: interceptX - 38,
        targetY: interceptY - 35,
        facing: 'right',
        walkCycle: 0.7,
        isMoving: true,
        pose: 'march',
      },
      {
        id: 'knight_soldier_east_south',
        role: 'soldier',
        x: interceptX + 195,
        y: interceptY + 34,
        startX: interceptX + 195,
        startY: interceptY + 34,
        targetX: interceptX + 44,
        targetY: interceptY + 30,
        facing: 'left',
        walkCycle: 0.2,
        isMoving: true,
        pose: 'march',
      },
      {
        id: 'knight_soldier_east_rear',
        role: 'soldier',
        x: interceptX + 225,
        y: interceptY - 20,
        startX: interceptX + 225,
        startY: interceptY - 20,
        targetX: interceptX + 64,
        targetY: interceptY - 15,
        facing: 'left',
        walkCycle: 0.55,
        isMoving: true,
        pose: 'march',
      },
    ];

    this.westStreetCapture = {
      active: true,
      phase: 'ambush_enter',
      phaseTimer: 0,
      totalTimer: 0,
      fadeAlpha: 0,
      interceptX,
      interceptY,
      knights,
      shockTimer: 0.001,
      playerSeized: false,
      playerDragged: false,
      strugglePhase: 0,
      stepAccum: 0,
      dustTimer: 0,
      dustPuffs: [],
      lineAudioDone: false,
      linePostDelay: 0,
      dungeonSwapped: false,
      cellSlamPlayed: false,
    };

    soundEngine.playArmorMarchStep(true);
    this.emitHudSnapshot();
  }

  private startWestStreetCaptureLine(clipIndex: 0 | 1 | 2): void {
    const ws = this.westStreetCapture;
    const clip = KNIGHT_CAPTURE_CLIPS[clipIndex];
    ws.phase = clipIndex === 0 ? 'line_1' : clipIndex === 1 ? 'line_2' : 'line_3';
    ws.phaseTimer = 0;
    ws.lineAudioDone = false;
    ws.linePostDelay = 0;

    // Update knight stances: speaking knight steps slightly forward, captain points on command line
    const [captain, young, s1, s2, s3] = ws.knights;
    if (captain && young && s1 && s2 && s3) {
      captain.isMoving = false;
      young.isMoving = false;
      s1.isMoving = false;
      s2.isMoving = false;
      s3.isMoving = false;
      s1.pose = 'stand';
      s2.pose = 'stand';
      s3.pose = 'stand';

      if (clipIndex === 0) {
        captain.pose = 'speak';
        captain.x = captain.targetX + 8;
        young.pose = 'stand';
        young.x = young.targetX;
        this.player.facingX = -1;
        this.player.facingY = 0;
      } else if (clipIndex === 1) {
        captain.pose = 'stand';
        captain.x = captain.targetX + 2;
        young.pose = 'speak';
        young.x = young.targetX + 12;
        this.player.facingX = -1;
        this.player.facingY = 0.25;
      } else {
        captain.pose = 'command';
        captain.x = captain.targetX + 11;
        young.pose = 'stand';
        young.x = young.targetX + 4;
        this.player.facingX = -1;
        this.player.facingY = 0;
      }
    }

    this.dialogueVoiceTimer = clip.duration + 0.25;
    this.dialogue = {
      active: true,
      speakerId: clip.speakerId,
      speakerName: clip.speakerName,
      clipIndex,
      totalClips: KNIGHT_CAPTURE_CLIPS.length,
      text: clip.text,
      isSpeaking: true,
      protagonistReaction: '',
      hideProtagonist: true,
      autoControlled: true,
      durationSec: clip.duration,
    };
    this.callbacks.onDialogueChange(this.dialogue);

    soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
      if (this.westStreetCapture.active && this.westStreetCapture.phase === ws.phase) {
        this.westStreetCapture.lineAudioDone = true;
      }
    });
  }

  private completeWestStreetCaptureToDungeon(): void {
    const ws = this.westStreetCapture;
    ws.dungeonSwapped = true;
    this.progress.westStreetCaptureCompleted = true;
    this.progress.currentZone = 'castle_mausoleum';

    setMausoleumPlayerCellDoor(this.castleMausoleumState, false, true);
    setMausoleumPlayerImprisoned(this.castleMausoleumState, true);

    this.player.x = CASTLE_MAUSOLEUM_MAP_X + MAUSOLEUM_PLAYER_CELL.centerX;
    this.player.y = CASTLE_MAUSOLEUM_MAP_Y + 213;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facingX = 0;
    this.player.facingY = 1;
    this.player.isMoving = false;
    this.player.interactAnim = 0;
    this.player.interactKind = 'none';

    this.cameraX = CASTLE_MAUSOLEUM_CENTER_X;
    this.cameraY = CASTLE_MAUSOLEUM_CENTER_Y;
    this.clampCastleMausoleumCamera();

    soundEngine.stopPlazaAmbience();
    soundEngine.stopAbandonedManorMusic();
    soundEngine.startAmbience();
    this.callbacks.onSubtitle(null);
    this.emitHudSnapshot();
  }

  private updateWestStreetCapture(dt: number): void {
    const ws = this.westStreetCapture;
    ws.phaseTimer += dt;
    ws.totalTimer += dt;

    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isMoving = false;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;

    // Update ambient cobblestone dust puffs
    for (let i = ws.dustPuffs.length - 1; i >= 0; i--) {
      const p = ws.dustPuffs[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      if (p.age >= p.maxAge) {
        ws.dustPuffs.splice(i, 1);
      }
    }

    const spawnDust = (x: number, y: number, vx = 0, size = 4): void => {
      if (ws.dustPuffs.length > 36) return;
      ws.dustPuffs.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 4,
        vx: vx + (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 10,
        age: 0,
        maxAge: 0.45 + Math.random() * 0.28,
        size: size + Math.random() * 2.5,
      });
    };

    const [captain, young, s1, s2, s3] = ws.knights;

    if (ws.phase === 'ambush_enter') {
      const duration = 1.75;
      const t = Math.min(1, ws.phaseTimer / duration);
      // Crisp ease-out arrival so armored boots plant firmly into formation
      const eased = 1 - Math.pow(1 - t, 2.35);

      if (ws.shockTimer > 0) {
        ws.shockTimer += dt;
      }

      // Protagonist glances right briefly when rear soldiers close in, then snaps back west to the Captain
      if (ws.phaseTimer > 0.72 && ws.phaseTimer < 1.24) {
        this.player.facingX = 1;
        this.player.facingY = 0;
      } else {
        this.player.facingX = -1;
        this.player.facingY = 0;
      }

      for (const k of ws.knights) {
        k.x = k.startX + (k.targetX - k.startX) * eased;
        k.y = k.startY + (k.targetY - k.startY) * eased;
        k.isMoving = t < 0.96;
        k.pose = t < 0.96 ? 'march' : 'stand';
        if (k.isMoving) {
          k.walkCycle += dt * 1.45;
        }
      }

      ws.stepAccum += dt;
      if (t < 0.92 && ws.stepAccum >= 0.28) {
        ws.stepAccum = 0;
        soundEngine.playArmorMarchStep(true);
        if (captain) spawnDust(captain.x, captain.y + 12, -14, 3.8);
        if (s2) spawnDust(s2.x, s2.y + 12, 12, 3.5);
      }

      // Frame camera cleanly centered between Captain & Protagonist
      const targetCamX = WEST_STREET_CENTER_X + (ws.interceptX - 24 - WEST_STREET_CENTER_X) * 0.65;
      const targetCamY = WEST_STREET_CENTER_Y + (ws.interceptY - WEST_STREET_CENTER_Y) * 0.45;
      const lerp = 1 - Math.exp(-5.2 * dt);
      this.cameraX += (targetCamX - this.cameraX) * lerp;
      this.cameraY += (targetCamY - this.cameraY) * lerp;
      this.clampWestStreetCamera();

      if (ws.phaseTimer >= duration) {
        ws.shockTimer = 0;
        this.startWestStreetCaptureLine(0);
      }
      return;
    }

    if (ws.phase === 'line_1' || ws.phase === 'line_2' || ws.phase === 'line_3') {
      const clipIdx = ws.phase === 'line_1' ? 0 : ws.phase === 'line_2' ? 1 : 2;
      const clip = KNIGHT_CAPTURE_CLIPS[clipIdx];

      // Subtle camera focus nudges toward whoever is speaking
      const focusX =
        clipIdx === 1
          ? ws.interceptX - 48
          : ws.interceptX - 34;
      const targetCamX = WEST_STREET_CENTER_X + (focusX - WEST_STREET_CENTER_X) * 0.65;
      const targetCamY = WEST_STREET_CENTER_Y + (ws.interceptY - WEST_STREET_CENTER_Y) * 0.45;
      const lerp = 1 - Math.exp(-3.4 * dt);
      this.cameraX += (targetCamX - this.cameraX) * lerp;
      this.cameraY += (targetCamY - this.cameraY) * lerp;
      this.clampWestStreetCamera();

      // Guarantee progression both when MP3 finishes AND in muted/subtitled mode
      if (!ws.lineAudioDone && ws.phaseTimer >= clip.duration + 0.15) {
        ws.lineAudioDone = true;
      }

      if (ws.lineAudioDone) {
        ws.linePostDelay += dt;
        const beat = clipIdx === 2 ? 0.35 : 0.45;
        if (ws.linePostDelay >= beat) {
          if (clipIdx === 0) {
            this.startWestStreetCaptureLine(1);
          } else if (clipIdx === 1) {
            this.startWestStreetCaptureLine(2);
          } else {
            // Command given: close dialogue and launch physical capture
            this.closeDialogue();
            ws.phase = 'seize';
            ws.phaseTimer = 0;
            ws.stepAccum = 0;
            if (s1 && s2 && s3) {
              s1.startX = s1.x;
              s1.startY = s1.y;
              s2.startX = s2.x;
              s2.startY = s2.y;
              s3.startX = s3.x;
              s3.startY = s3.y;
              s1.pose = 'lunge';
              s2.pose = 'lunge';
              s3.pose = 'lunge';
              s1.isMoving = true;
              s2.isMoving = true;
              s3.isMoving = true;
            }
            if (captain) {
              captain.pose = 'command';
            }
            soundEngine.playArmorMarchStep(true);
          }
        }
      }
      return;
    }

    if (ws.phase === 'seize') {
      const seizeContactT = 0.42;
      const seizeEndT = 0.88;
      const grabNorthX = this.player.x - 12;
      const grabNorthY = this.player.y - 11;
      const grabSouthX = this.player.x - 12;
      const grabSouthY = this.player.y + 11;
      const escortRearX = this.player.x + 34;
      const escortRearY = this.player.y + 2;

      if (ws.phaseTimer < seizeContactT) {
        const p = Math.min(1, ws.phaseTimer / seizeContactT);
        const eased = p * p * (3 - 2 * p);
        if (s1) {
          s1.x = s1.startX + (grabNorthX - s1.startX) * eased;
          s1.y = s1.startY + (grabNorthY - s1.startY) * eased;
          s1.facing = 'right';
          s1.walkCycle += dt * 1.45;
        }
        if (s2) {
          s2.x = s2.startX + (grabSouthX - s2.startX) * eased;
          s2.y = s2.startY + (grabSouthY - s2.startY) * eased;
          s2.facing = 'left';
          s2.walkCycle += dt * 1.45;
        }
        if (s3) {
          s3.x = s3.startX + (escortRearX - s3.startX) * eased;
          s3.y = s3.startY + (escortRearY - s3.startY) * eased;
          s3.facing = 'left';
          s3.walkCycle += dt * 1.45;
        }
      } else {
        if (!ws.playerSeized) {
          ws.playerSeized = true;
          ws.strugglePhase = 0;
          soundEngine.playGrabStruggle();
          this.triggerCameraShake(0.24, 2.8);
          spawnDust(this.player.x, this.player.y + 10, 18, 4.8);
          spawnDust(this.player.x - 8, this.player.y + 12, -16, 4.2);
          if (captain) {
            captain.pose = 'march';
            captain.facing = 'left';
            captain.isMoving = true;
          }
          if (young) {
            young.pose = 'march';
            young.facing = 'left';
            young.isMoving = true;
          }
        }
        // Real-second struggle timing (smooth human cadence, zero frame-strobing)
        ws.strugglePhase += dt;
        const holdElapsed = ws.phaseTimer - seizeContactT;
        // Brief gentle heave leftward as the guards secure their grip before marching
        const heaveOffset = Math.min(1, holdElapsed / 0.45) * 4;

        if (s1) {
          s1.x = grabNorthX - heaveOffset * 0.25;
          s1.y = grabNorthY;
          s1.facing = 'left';
          s1.pose = 'grab_north';
          s1.isMoving = false;
        }
        if (s2) {
          s2.x = grabSouthX - heaveOffset * 0.25;
          s2.y = grabSouthY;
          s2.facing = 'left';
          s2.pose = 'grab_south';
          s2.isMoving = false;
        }
        if (s3) {
          s3.x = escortRearX;
          s3.y = escortRearY;
          s3.facing = 'left';
          s3.pose = 'escort_rear';
          s3.isMoving = false;
        }
        // Captain & young knight begin striding smoothly ahead to lead the escort
        if (captain) {
          captain.x -= 48 * dt;
          captain.walkCycle += dt * 0.85;
        }
        if (young) {
          young.x -= 48 * dt;
          young.walkCycle += dt * 0.85;
        }
      }

      if (ws.phaseTimer >= seizeEndT) {
        ws.phase = 'drag';
        ws.phaseTimer = 0;
        ws.playerDragged = true;
        ws.stepAccum = 0;
        ws.dustTimer = 0;
      }
      return;
    }

    if (ws.phase === 'drag' || ws.phase === 'fade_black') {
      const isFading = ws.phase === 'fade_black';
      const stillDragging = !isFading || ws.phaseTimer < 0.82;

      if (stillDragging && !ws.dungeonSwapped) {
        // Smooth ease-in heave acceleration from 0 -> 92 px/s so the drag starts heavy & fluid
        const accel = isFading ? 1 : Math.min(1, ws.phaseTimer / 0.28);
        const dragSpeed = 92 * (0.35 + 0.65 * accel * accel * (3 - 2 * accel));
        this.player.x = Math.max(WEST_STREET_MAP_X + 14, this.player.x - dragSpeed * dt);
        this.player.facingX = -1;
        this.player.facingY = 0;
        ws.strugglePhase += dt;

        const leadLerp = 1 - Math.exp(-4.2 * dt);
        const marchRate = (dragSpeed / 92) * 0.96;

        if (captain) {
          captain.x += (this.player.x - 66 - captain.x) * leadLerp;
          captain.y += (this.player.y - 10 - captain.y) * leadLerp;
          captain.facing = 'left';
          captain.pose = 'march';
          captain.isMoving = true;
          captain.walkCycle += dt * marchRate;
        }
        if (young) {
          young.x += (this.player.x - 98 - young.x) * leadLerp;
          young.y += (this.player.y + 22 - young.y) * leadLerp;
          young.facing = 'left';
          young.pose = 'march';
          young.isMoving = true;
          young.walkCycle += dt * marchRate;
        }
        if (s1) {
          s1.x = this.player.x - 12;
          s1.y = this.player.y - 11;
          s1.facing = 'left';
          s1.pose = 'grab_north';
          s1.isMoving = true;
          s1.walkCycle += dt * marchRate;
        }
        if (s2) {
          s2.x = this.player.x - 12;
          s2.y = this.player.y + 11;
          s2.facing = 'left';
          s2.pose = 'grab_south';
          s2.isMoving = true;
          // Half-stride phase match so the two flanking guards march in natural lockstep
          s2.walkCycle = s1 ? s1.walkCycle : s2.walkCycle + dt * marchRate;
        }
        if (s3) {
          s3.x = this.player.x + 34;
          s3.y = this.player.y + 2;
          s3.facing = 'left';
          s3.pose = 'escort_rear';
          s3.isMoving = true;
          s3.walkCycle += dt * marchRate;
        }

        ws.stepAccum += dt;
        if (ws.stepAccum >= 0.36) {
          ws.stepAccum = 0;
          soundEngine.playArmorMarchStep(false);
        }

        ws.dustTimer += dt;
        if (ws.dustTimer >= 0.16) {
          ws.dustTimer = 0;
          spawnDust(this.player.x + 6, this.player.y + 11, 20, 3.8);
          if (captain) spawnDust(captain.x + 6, captain.y + 12, 14, 3.0);
        }

        const targetCamX = WEST_STREET_CENTER_X + (this.player.x - 24 - WEST_STREET_CENTER_X) * 0.65;
        const targetCamY = WEST_STREET_CENTER_Y + (this.player.y - WEST_STREET_CENTER_Y) * 0.45;
        const lerp = 1 - Math.exp(-5.0 * dt);
        this.cameraX += (targetCamX - this.cameraX) * lerp;
        this.cameraY += (targetCamY - this.cameraY) * lerp;
        this.clampWestStreetCamera();
      }

      if (!isFading) {
        if (ws.phaseTimer >= 2.25 || this.player.x <= WEST_STREET_MAP_X + 115) {
          ws.phase = 'fade_black';
          ws.phaseTimer = 0;
        }
      } else {
        const fadeOutDur = 0.78;
        ws.fadeAlpha = Math.min(1, ws.phaseTimer / fadeOutDur);

        if (ws.phaseTimer >= 0.92 && !ws.cellSlamPlayed) {
          ws.cellSlamPlayed = true;
          soundEngine.playIronCellGateSlam();
          this.triggerCameraShake(0.24, 2.8);
          if (!ws.dungeonSwapped) {
            this.completeWestStreetCaptureToDungeon();
          }
        }

        if (ws.phaseTimer >= 1.62) {
          ws.phase = 'dungeon_fade_in';
          ws.phaseTimer = 0;
          ws.fadeAlpha = 1;
        }
      }
      return;
    }

    if (ws.phase === 'dungeon_fade_in') {
      const fadeInDur = 1.15;
      const p = Math.min(1, ws.phaseTimer / fadeInDur);
      ws.fadeAlpha = 1 - p * p * (3 - 2 * p);

      if (ws.phaseTimer >= fadeInDur) {
        this.westStreetCapture = this.createEmptyWestStreetCapture();
        if (!this.progress.dungeonCaptainCutsceneCompleted) {
          this.startDungeonCaptainCutscene();
        } else {
          this.updateNearestInteractable();
          this.emitHudSnapshot();
        }
      }
    }
  }

  private createEmptyDungeonCaptain(): DungeonCaptainCutsceneState {
    return {
      active: false,
      phase: 'none',
      phaseTimer: 0,
      branch: null,
      dialogueStep: 0,
      lineAudioDone: false,
      lineDuration: 0,
      awaitingChoice: false,
      captainVisible: false,
      captainZone: 'castle_mausoleum',
      captainX: 0,
      captainY: 0,
      captainFacing: 'right',
      captainWalkCycle: 0,
      captainIsMoving: false,
      captainIsSpeaking: false,
      captainHideSpear: true,
      playerCellPose: 'standing',
      playerPoseTimer: 0,
      timelapseText: null,
      timelapseAlpha: 0,
      timelapseHourIndex: 0,
      timelapseTotalHours: 1,
      fadeAlpha: 0,
      stepAccum: 0,
      escortSubPhase: 0,
    };
  }

  private startDungeonCaptainCutscene(): void {
    if (this.dungeonCaptain.active || this.progress.dungeonCaptainCutsceneCompleted) return;
    soundEngine.prefetchDungeonCaptainVoices();
    preloadKnightPortraits();

    const ox = CASTLE_MAUSOLEUM_MAP_X;
    const oy = CASTLE_MAUSOLEUM_MAP_Y;
    this.progress.currentZone = 'castle_mausoleum';
    setMausoleumPlayerCellDoor(this.castleMausoleumState, false, true);
    setMausoleumPlayerImprisoned(this.castleMausoleumState, true);

    this.player.x = ox + MAUSOLEUM_PLAYER_CELL.centerX;
    this.player.y = oy + 213;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isMoving = false;
    this.player.facingX = 0;
    this.player.facingY = 1;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.nearestInteractable = null;

    this.cameraX = this.player.x;
    this.cameraY = this.player.y;
    this.clampCastleMausoleumCamera();

    this.dungeonCaptain = {
      active: true,
      phase: 'captain_descend',
      phaseTimer: 0,
      branch: null,
      dialogueStep: 0,
      lineAudioDone: false,
      lineDuration: 0,
      awaitingChoice: false,
      captainVisible: false,
      captainZone: 'castle_mausoleum',
      captainX: ox + 18,
      captainY: oy + getMausoleumStairFootY(18),
      captainFacing: 'right',
      captainWalkCycle: 0,
      captainIsMoving: false,
      captainIsSpeaking: false,
      captainHideSpear: true,
      playerCellPose: 'standing',
      playerPoseTimer: 0,
      timelapseText: null,
      timelapseAlpha: 0,
      timelapseHourIndex: 0,
      timelapseTotalHours: 1,
      fadeAlpha: 0,
      stepAccum: 0,
      escortSubPhase: 0,
    };
    this.emitHudSnapshot();
  }

  private startDungeonCaptainLine(clipKey: DungeonDialogueClipKey): void {
    const dc = this.dungeonCaptain;
    const clip = DUNGEON_CAPTAIN_CLIPS[clipKey];
    const stepAtLaunch = dc.dialogueStep;
    dc.lineAudioDone = false;
    dc.lineDuration = clip.duration;
    dc.phaseTimer = 0;
    dc.awaitingChoice = false;
    dc.captainIsSpeaking = clip.speakerId === 'royal_commander';

    this.dialogue = {
      active: true,
      speakerId: clip.speakerId,
      partnerSpeakerId: clip.speakerId === 'protagonist' ? 'royal_commander' : undefined,
      speakerName: clip.speakerName,
      clipIndex: stepAtLaunch,
      totalClips: 7,
      text: clip.text,
      isSpeaking: true,
      protagonistReaction: '',
      autoControlled: true,
      hideProtagonist: false,
      durationSec: clip.duration,
      choices: undefined,
    };
    this.callbacks.onDialogueChange({ ...this.dialogue });

    void soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
      if (
        this.dungeonCaptain.active &&
        this.dungeonCaptain.phase === 'interrogation' &&
        this.dungeonCaptain.dialogueStep === stepAtLaunch
      ) {
        this.dungeonCaptain.lineAudioDone = true;
      }
    });
  }

  private startThroneKingLine(stepIndex: number): void {
    const dc = this.dungeonCaptain;
    const key = KING_DIALOGUE_SEQUENCE[stepIndex];
    if (!key) {
      this.closeDialogue();
      this.finishDungeonCaptainAtThroneRoom();
      return;
    }

    const clip = KING_DIALOGUE_CLIPS[key];
    const tr = this.castleThroneRoomState;
    dc.escortSubPhase = 2;
    dc.phaseTimer = 0;
    dc.dialogueStep = stepIndex;
    dc.lineAudioDone = false;
    dc.lineDuration = clip.duration;
    dc.captainIsSpeaking = false;

    // Prince Arthur enters smoothly up the left side of the carpet right when his first voice line plays!
    if (key === 'arthur_speech_3' && !tr.princeVisible) {
      tr.princeVisible = true;
      tr.princeLx = THRONE_PRINCE_LOCAL_X;
      tr.princeLy = THRONE_PRINCE_ENTRANCE_LOCAL_Y;
      tr.princeFacing = 'right';
      tr.princeIsMoving = true;
      tr.princeWalkCycle = 0;
    }
    tr.princeIsSpeaking = clip.speakerId === 'prince_arthur';

    this.dialogue = {
      active: true,
      speakerId: clip.speakerId,
      speakerName: clip.speakerName,
      clipIndex: stepIndex,
      totalClips: KING_DIALOGUE_SEQUENCE.length,
      text: clip.text,
      isSpeaking: true,
      protagonistReaction: '',
      autoControlled: true,
      hideProtagonist: false,
      partnerSpeakerId: clip.speakerId === 'protagonist' ? 'king' : undefined,
      durationSec: clip.duration,
      choices: undefined,
    };
    this.callbacks.onDialogueChange({ ...this.dialogue });

    void soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
      if (
        this.dungeonCaptain.active &&
        this.dungeonCaptain.phase === 'escort_throne_room' &&
        this.dungeonCaptain.escortSubPhase === 2 &&
        this.dungeonCaptain.dialogueStep === stepIndex
      ) {
        this.dungeonCaptain.lineAudioDone = true;
      }
    });
  }

  public selectDialogueChoice(choiceId: string): void {
    const dc = this.dungeonCaptain;
    if (!dc.active || dc.phase !== 'interrogation' || !dc.awaitingChoice) return;

    const branch = choiceId === 'rude' ? 'rude' : 'cautious';
    dc.branch = branch;
    this.progress.interrogationBranch = branch;
    dc.awaitingChoice = false;
    dc.dialogueStep = 1;
    this.startDungeonCaptainLine(branch === 'rude' ? 'lucas_rude' : 'lucas_cautious');
  }

  private triggerTimelapsePrisonerRattle(prisonerIndex: number): void {
    const prisoner = this.castleMausoleumState.prisoners[prisonerIndex];
    if (!prisoner) return;
    prisoner.phase = 'at_bars';
    prisoner.phaseTimer = 4.2;
    prisoner.depth = 0;
    prisoner.grippingBars = true;
    prisoner.rattleTimer = 0.72;
    const line = prisoner.ambientLines[prisoner.ambientLineIndex % prisoner.ambientLines.length];
    prisoner.ambientLineIndex = (prisoner.ambientLineIndex + 1) % prisoner.ambientLines.length;
    prisoner.speechText = line;
    prisoner.speechTimer = 3.1;
  }

  private finishDungeonCaptainAtThroneRoom(): void {
    this.progress.dungeonCaptainCutsceneCompleted = true;
    this.progress.currentZone = 'castle_throne_room';
    setMausoleumPlayerCellDoor(this.castleMausoleumState, true, true);
    setMausoleumPlayerImprisoned(this.castleMausoleumState, false);
    setWestCorridorRoyalGateOpen(this.castleWestCorridorState, true, true);

    this.player.x = CASTLE_THRONE_ROOM_CENTER_X;
    this.player.y = CASTLE_THRONE_ROOM_MAP_Y + 236;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isMoving = false;
    this.player.facingX = 0;
    this.player.facingY = -1;

    const tr = this.castleThroneRoomState;
    tr.princeVisible = true;
    tr.princeLx = THRONE_PRINCE_LOCAL_X;
    tr.princeLy = THRONE_PRINCE_LOCAL_Y;
    tr.princeFacing = 'right';
    tr.princeIsMoving = false;
    tr.princeIsSpeaking = false;

    this.dungeonCaptain = this.createEmptyDungeonCaptain();
    this.cameraX = this.player.x;
    this.cameraY = this.player.y - 34;
    this.clampCastleThroneRoomCamera();
    this.updateNearestInteractable();
    this.emitHudSnapshot();
  }

  private updateDungeonCaptain(dt: number): void {
    const dc = this.dungeonCaptain;
    if (!dc.active) return;

    dc.phaseTimer += dt;
    dc.playerPoseTimer += dt;
    this.player.vx = 0;
    this.player.vy = 0;
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;

    const ox = CASTLE_MAUSOLEUM_MAP_X;
    const oy = CASTLE_MAUSOLEUM_MAP_Y;
    const cellStopLx = MAUSOLEUM_PLAYER_CELL.centerX - 18;
    const corridorFootY = oy + 246;

    // ------------------------------------------------------------------
    // 1. Royal Commander descends the dungeon stone stairs to Cell #3
    // ------------------------------------------------------------------
    if (dc.phase === 'captain_descend') {
      this.player.isMoving = false;
      this.player.facingX = -0.35;
      this.player.facingY = 0.94;

      if (dc.phaseTimer < 0.55) {
        const camLerp = 1 - Math.exp(-3.5 * dt);
        this.cameraX += (ox + 260 - this.cameraX) * camLerp;
        this.cameraY += (oy + 190 - this.cameraY) * camLerp;
        this.clampCastleMausoleumCamera();
        return;
      }

      if (!dc.captainVisible) {
        dc.captainVisible = true;
        dc.captainZone = 'castle_mausoleum';
        dc.captainX = ox + 18;
        dc.captainY = oy + getMausoleumStairFootY(18);
        dc.captainFacing = 'right';
        dc.captainHideSpear = true;
      }

      const lx = dc.captainX - ox;
      const walkSpeed = lx < 134 ? 68 : 84;
      const nextLx = Math.min(cellStopLx, lx + walkSpeed * dt);
      dc.captainX = ox + nextLx;
      if (nextLx < 136) {
        dc.captainY = oy + getMausoleumStairFootY(nextLx);
      } else {
        const dy = corridorFootY - dc.captainY;
        dc.captainY += Math.sign(dy) * Math.min(Math.abs(dy), 70 * dt);
      }
      dc.captainFacing = 'right';
      dc.captainIsMoving = true;
      dc.captainWalkCycle += dt * 7.8;

      dc.stepAccum += dt;
      if (dc.stepAccum >= 0.34) {
        dc.stepAccum = 0;
        soundEngine.playArmorMarchStep(true);
      }

      // Smoothly pan camera alongside the approaching Commander toward Cell #3
      const camTargetX = (dc.captainX + this.player.x) * 0.5;
      const camLerp = 1 - Math.exp(-4.2 * dt);
      this.cameraX += (camTargetX - this.cameraX) * camLerp;
      this.cameraY += (oy + 195 - this.cameraY) * camLerp;
      this.clampCastleMausoleumCamera();

      if (nextLx >= cellStopLx - 0.5 && Math.abs(dc.captainY - corridorFootY) < 1.2) {
        dc.captainX = ox + cellStopLx;
        dc.captainY = corridorFootY;
        dc.captainIsMoving = false;
        dc.phase = 'interrogation';
        dc.phaseTimer = 0;
        dc.dialogueStep = 0;
        this.startDungeonCaptainLine('intro');
      }
      return;
    }

    // ------------------------------------------------------------------
    // 2. Branching Voiced Interrogation outside locked Cell #3
    // ------------------------------------------------------------------
    if (dc.phase === 'interrogation') {
      dc.captainIsMoving = false;
      this.player.isMoving = false;

      const camTargetX = (dc.captainX + this.player.x) * 0.5;
      const camLerp = 1 - Math.exp(-4.5 * dt);
      this.cameraX += (camTargetX - this.cameraX) * camLerp;
      this.cameraY += (oy + 198 - this.cameraY) * camLerp;
      this.clampCastleMausoleumCamera();

      if (dc.awaitingChoice) {
        return;
      }

      // Tight interruption on lucas_doubt so the Commander cuts Lucas off right on cue
      const fallbackMargin = dc.dialogueStep === 5 ? 0.02 : 0.22;
      const lineFinished = dc.lineAudioDone || dc.phaseTimer >= dc.lineDuration + fallbackMargin;
      if (!lineFinished) return;

      if (dc.dialogueStep === 0) {
        // Intro question ended -> present the 2 player response choices at TOP of dialogue box
        dc.awaitingChoice = true;
        dc.captainIsSpeaking = false;
        const choices: DialogueChoiceOption[] = [
          { id: 'cautious', label: 'Responder com cautela', tone: 'cautious' },
          { id: 'rude', label: 'Responder com grosseria', tone: 'rude' },
        ];
        if (this.dialogue) {
          this.dialogue = {
            ...this.dialogue,
            isSpeaking: false,
            choices,
          };
          this.callbacks.onDialogueChange({ ...this.dialogue });
        }
        return;
      }

      if (dc.dialogueStep === 1) {
        dc.dialogueStep = 2;
        this.startDungeonCaptainLine(dc.branch === 'rude' ? 'captain_rude' : 'captain_cautious');
        return;
      }

      if (dc.dialogueStep === 2) {
        dc.dialogueStep = 3;
        this.startDungeonCaptainLine('captain_castle_name');
        return;
      }

      if (dc.dialogueStep === 3) {
        dc.dialogueStep = 4;
        this.startDungeonCaptainLine('lucas_story');
        return;
      }

      if (dc.dialogueStep === 4) {
        dc.dialogueStep = 5;
        this.startDungeonCaptainLine('lucas_doubt');
        return;
      }

      if (dc.dialogueStep === 5) {
        dc.dialogueStep = 6;
        this.startDungeonCaptainLine('captain_interrupt');
        return;
      }

      // Final interrogation clip finished -> close box & Commander departs up the stairs
      this.closeDialogue();
      dc.captainIsSpeaking = false;
      dc.phase = 'captain_leave';
      dc.phaseTimer = 0;
      dc.stepAccum = 0;
      return;
    }

    // ------------------------------------------------------------------
    // 3. Commander leaves back up the dungeon stone staircase
    // ------------------------------------------------------------------
    if (dc.phase === 'captain_leave') {
      this.player.isMoving = false;
      this.player.facingX = -0.8;
      this.player.facingY = 0.6;

      if (dc.phaseTimer < 0.25) return;

      const lx = dc.captainX - ox;
      const walkSpeed = lx < 134 ? 72 : 88;
      const nextLx = Math.max(16, lx - walkSpeed * dt);
      dc.captainX = ox + nextLx;
      if (nextLx < 136) {
        dc.captainY = oy + getMausoleumStairFootY(nextLx);
      } else {
        const dy = corridorFootY - dc.captainY;
        dc.captainY += Math.sign(dy) * Math.min(Math.abs(dy), 70 * dt);
      }
      dc.captainFacing = 'left';
      dc.captainIsMoving = true;
      dc.captainWalkCycle += dt * 7.8;

      dc.stepAccum += dt;
      if (dc.stepAccum >= 0.34) {
        dc.stepAccum = 0;
        soundEngine.playArmorMarchStep(true);
      }

      const camTargetX = ox + MAUSOLEUM_PLAYER_CELL.centerX - 64;
      const camLerp = 1 - Math.exp(-3.0 * dt);
      this.cameraX += (camTargetX - this.cameraX) * camLerp;
      this.clampCastleMausoleumCamera();

      if (nextLx <= 18) {
        dc.captainVisible = false;
        dc.captainIsMoving = false;
        dc.phase = 'timelapse';
        dc.phaseTimer = 0;
        dc.timelapseHourIndex = 0;
        dc.timelapseTotalHours = dc.branch === 'rude' ? 3 : 1;
        dc.timelapseText = null;
        dc.timelapseAlpha = 0;
        dc.playerCellPose = dc.branch === 'rude' ? 'pacing' : 'slumping';
        dc.playerPoseTimer = 0;
      }
      return;
    }

    // ------------------------------------------------------------------
    // 4. Branch-Dependent Timelapse inside Cell #3 (3h rude vs 1h cautious)
    // ------------------------------------------------------------------
    if (dc.phase === 'timelapse') {
      const camLerp = 1 - Math.exp(-3.2 * dt);
      this.cameraX += (ox + MAUSOLEUM_PLAYER_CELL.centerX - 30 - this.cameraX) * camLerp;
      this.cameraY += (oy + 194 - this.cameraY) * camLerp;
      this.clampCastleMausoleumCamera();

      const totalHours = dc.timelapseTotalHours;
      const hourDur = totalHours === 3 ? 3.55 : 4.6;
      const totalDur = totalHours * hourDur;

      const curHour = Math.min(totalHours, Math.floor(dc.phaseTimer / hourDur) + 1);
      const localT = dc.phaseTimer - (curHour - 1) * hourDur;

      // Trigger bell chime & neighboring prisoner bar-rattle at the start of each hour
      if (curHour > dc.timelapseHourIndex) {
        dc.timelapseHourIndex = curHour;
        dc.timelapseText = curHour === 1 ? '1 hora depois...' : `${curHour} horas depois...`;
        soundEngine.playTimeChime();
        const prisonerIdx = (curHour - 1) % Math.max(1, this.castleMausoleumState.prisoners.length);
        this.triggerTimelapsePrisonerRattle(prisonerIdx);
      }

      // Smooth fade-in -> hold -> fade-out on each hour title card
      const fadeIn = 0.55;
      const fadeOut = 0.65;
      if (localT < fadeIn) {
        dc.timelapseAlpha = localT / fadeIn;
      } else if (localT > hourDur - fadeOut) {
        dc.timelapseAlpha = Math.max(0, (hourDur - localT) / fadeOut);
      } else {
        dc.timelapseAlpha = 1;
      }

      // Animate Lucas inside Cell #3: pacing nervously -> slumping -> sitting exhausted on stone floor
      if (totalHours === 3) {
        if (dc.phaseTimer < 2.2) {
          dc.playerCellPose = 'pacing';
          const paceCenter = ox + MAUSOLEUM_PLAYER_CELL.centerX;
          const paceOffset = Math.sin(dc.phaseTimer * 2.4) * 11;
          const nextX = paceCenter + paceOffset;
          this.player.facingX = nextX >= this.player.x ? 1 : -1;
          this.player.facingY = 0;
          this.player.x = nextX;
          this.player.y = oy + 213;
          this.player.isMoving = true;
          this.player.walkCycle += dt * 1.15;
        } else if (dc.phaseTimer < 3.0) {
          if (dc.playerCellPose !== 'slumping') {
            dc.playerCellPose = 'slumping';
            dc.playerPoseTimer = 0;
          }
          this.player.x = ox + MAUSOLEUM_PLAYER_CELL.centerX;
          this.player.y = oy + 212;
          this.player.isMoving = false;
        } else {
          dc.playerCellPose = 'sitting';
          this.player.x = ox + MAUSOLEUM_PLAYER_CELL.centerX;
          this.player.y = oy + 212;
          this.player.isMoving = false;
        }
      } else {
        // Gentle 1-hour wait: Lucas slumps down tiredly and sits inside the cell
        if (dc.phaseTimer < 0.85) {
          dc.playerCellPose = 'slumping';
        } else {
          dc.playerCellPose = 'sitting';
        }
        this.player.x = ox + MAUSOLEUM_PLAYER_CELL.centerX;
        this.player.y = oy + 212;
        this.player.isMoving = false;
      }

      if (dc.phaseTimer >= totalDur) {
        dc.timelapseText = null;
        dc.timelapseAlpha = 0;
        dc.phase = 'captain_return';
        dc.phaseTimer = 0;
        dc.stepAccum = 0;
        dc.captainVisible = true;
        dc.captainZone = 'castle_mausoleum';
        dc.captainX = ox + 18;
        dc.captainY = oy + getMausoleumStairFootY(18);
        dc.captainFacing = 'right';
        dc.captainIsMoving = true;
        dc.captainHideSpear = true;
      }
      return;
    }

    // ------------------------------------------------------------------
    // 5. Commander returns down the dungeon stairs to fetch Lucas
    // ------------------------------------------------------------------
    if (dc.phase === 'captain_return') {
      const lx = dc.captainX - ox;
      const walkSpeed = lx < 134 ? 72 : 88;
      const nextLx = Math.min(cellStopLx, lx + walkSpeed * dt);
      dc.captainX = ox + nextLx;
      if (nextLx < 136) {
        dc.captainY = oy + getMausoleumStairFootY(nextLx);
      } else {
        const dy = corridorFootY - dc.captainY;
        dc.captainY += Math.sign(dy) * Math.min(Math.abs(dy), 70 * dt);
      }
      dc.captainFacing = 'right';
      dc.captainIsMoving = true;
      dc.captainWalkCycle += dt * 7.8;

      dc.stepAccum += dt;
      if (dc.stepAccum >= 0.34) {
        dc.stepAccum = 0;
        soundEngine.playArmorMarchStep(true);
      }

      // Lucas hears the approaching armor footsteps and rises to his feet
      if (nextLx >= cellStopLx - 125 && dc.playerCellPose !== 'standing') {
        dc.playerCellPose = 'standing';
        dc.playerPoseTimer = 0;
        this.player.x = ox + MAUSOLEUM_PLAYER_CELL.centerX;
        this.player.y = oy + 213;
        this.player.facingX = -0.35;
        this.player.facingY = 0.94;
        this.player.isMoving = false;
      }

      const camTargetX = (dc.captainX + this.player.x) * 0.5;
      const camLerp = 1 - Math.exp(-4.2 * dt);
      this.cameraX += (camTargetX - this.cameraX) * camLerp;
      this.clampCastleMausoleumCamera();

      if (nextLx >= cellStopLx - 0.5 && Math.abs(dc.captainY - corridorFootY) < 1.2) {
        dc.captainX = ox + cellStopLx;
        dc.captainY = corridorFootY;
        dc.captainIsMoving = false;
        dc.playerCellPose = 'standing';
        dc.phase = 'unlock_cell';
        dc.phaseTimer = 0;
        dc.escortSubPhase = 0;
      }
      return;
    }

    // ------------------------------------------------------------------
    // 6. Unlock Cell #3, swing iron bars open, Lucas steps into corridor
    // ------------------------------------------------------------------
    if (dc.phase === 'unlock_cell') {
      if (dc.escortSubPhase === 0 && dc.phaseTimer >= 0.55) {
        dc.escortSubPhase = 1;
        soundEngine.playIronCellGateUnlock();
        setMausoleumPlayerCellDoor(this.castleMausoleumState, true, false);
        setMausoleumPlayerImprisoned(this.castleMausoleumState, false);
      }

      // Commander steps back slightly to the left to clear the swinging iron cell gate
      if (dc.escortSubPhase >= 1) {
        const clearX = ox + MAUSOLEUM_PLAYER_CELL.centerX - 42;
        if (dc.captainX > clearX + 0.5) {
          dc.captainX = Math.max(clearX, dc.captainX - 58 * dt);
          dc.captainFacing = 'left';
          dc.captainIsMoving = true;
          dc.captainWalkCycle += dt * 7.2;
        } else {
          dc.captainIsMoving = false;
          dc.captainFacing = 'right';
        }
      }

      // Once gate opens sufficiently, Lucas walks south out of Cell #3 into the dungeon corridor
      if (dc.escortSubPhase === 1 && this.castleMausoleumState.playerCellDoorOpenAmount >= 0.72) {
        dc.escortSubPhase = 2;
      }

      if (dc.escortSubPhase === 2) {
        const targetY = oy + 236;
        const dy = targetY - this.player.y;
        if (dy > 0.6) {
          const step = Math.min(dy, 62 * dt);
          this.player.y += step;
          this.player.facingX = 0;
          this.player.facingY = 1;
          this.player.isMoving = true;
          this.player.walkCycle += dt * 1.15;
        } else {
          this.player.y = targetY;
          this.player.isMoving = false;
          this.player.facingX = -1;
          this.player.facingY = 0;

          const clip = DUNGEON_CAPTAIN_CLIPS.captain_summon;
          dc.escortSubPhase = 3;
          dc.phaseTimer = 0;
          dc.lineAudioDone = false;
          dc.lineDuration = clip.duration;
          dc.captainIsMoving = false;
          dc.captainFacing = 'right';
          dc.captainIsSpeaking = true;

          this.dialogue = {
            active: true,
            speakerId: clip.speakerId,
            speakerName: clip.speakerName,
            clipIndex: 0,
            totalClips: 1,
            text: clip.text,
            isSpeaking: true,
            protagonistReaction: '',
            autoControlled: true,
            hideProtagonist: true,
            durationSec: clip.duration,
            choices: undefined,
          };
          this.callbacks.onDialogueChange({ ...this.dialogue });

          void soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
            if (
              this.dungeonCaptain.active &&
              this.dungeonCaptain.phase === 'unlock_cell' &&
              this.dungeonCaptain.escortSubPhase === 3
            ) {
              this.dungeonCaptain.lineAudioDone = true;
            }
          });
        }
        return;
      }

      if (dc.escortSubPhase === 3) {
        this.player.isMoving = false;
        this.player.facingX = -1;
        this.player.facingY = 0;
        dc.captainIsMoving = false;
        dc.captainFacing = 'right';
        dc.captainIsSpeaking = true;

        const camTargetX = (dc.captainX + this.player.x) * 0.5;
        const camLerp = 1 - Math.exp(-4.5 * dt);
        this.cameraX += (camTargetX - this.cameraX) * camLerp;
        this.cameraY += (oy + 198 - this.cameraY) * camLerp;
        this.clampCastleMausoleumCamera();

        if (dc.lineAudioDone || dc.phaseTimer >= dc.lineDuration + 0.35) {
          this.closeDialogue();
          dc.captainIsSpeaking = false;
          dc.phase = 'escort_mausoleum';
          dc.phaseTimer = 0;
          dc.escortSubPhase = 0;
          dc.stepAccum = 0;
        }
      }
      return;
    }

    // ------------------------------------------------------------------
    // 7. Escort Leg 1 — Mausoleum corridor & stone stairs up to Castle Hall
    // ------------------------------------------------------------------
    if (dc.phase === 'escort_mausoleum') {
      const capLx = dc.captainX - ox;
      const capSpeed = capLx < 134 ? 72 : 86;
      const nextCapLx = Math.max(12, capLx - capSpeed * dt);
      dc.captainX = ox + nextCapLx;
      if (nextCapLx < 136) {
        dc.captainY = oy + getMausoleumStairFootY(nextCapLx);
      } else {
        dc.captainY = corridorFootY;
      }
      dc.captainFacing = 'left';
      dc.captainIsMoving = nextCapLx > 13;
      if (dc.captainIsMoving) dc.captainWalkCycle += dt * 8.0;

      // Lucas trails ~34px behind the Commander up the stairs
      const playerTargetLx = Math.max(18, nextCapLx + 34);
      const plLx = this.player.x - ox;
      if (plLx > playerTargetLx + 0.5) {
        const nextPlLx = Math.max(playerTargetLx, plLx - 86 * dt);
        this.player.x = ox + nextPlLx;
        if (nextPlLx < 136) {
          this.player.y = oy + getMausoleumStairCenterY(nextPlLx);
        } else {
          this.player.y = oy + 236;
        }
        this.player.facingX = -1;
        this.player.facingY = 0;
        this.player.isMoving = true;
        this.player.walkCycle += dt * 1.28;
      } else {
        this.player.isMoving = false;
      }

      dc.stepAccum += dt;
      if (dc.stepAccum >= 0.34) {
        dc.stepAccum = 0;
        soundEngine.playArmorMarchStep(false);
      }

      const camTargetX = (dc.captainX + this.player.x) * 0.5;
      const camLerp = 1 - Math.exp(-5.0 * dt);
      this.cameraX += (camTargetX - this.cameraX) * camLerp;
      this.cameraY += (this.player.y - 14 - this.cameraY) * camLerp;
      this.clampCastleMausoleumCamera();

      if (dc.escortSubPhase === 0 && (nextCapLx <= 24 || plLx <= 58)) {
        dc.escortSubPhase = 1;
        dc.phaseTimer = 0;
      }
      if (dc.escortSubPhase === 1) {
        dc.fadeAlpha = Math.min(1, dc.phaseTimer / 0.55);
        if (dc.fadeAlpha >= 1) {
          // Transition seamlessly into Castle Hall East Wing
          this.progress.currentZone = 'castle_hall';
          dc.captainZone = 'castle_hall';
          dc.captainX = CASTLE_HALL_MAP_X + CASTLE_HALL_MAP_W - 72;
          dc.captainY = CASTLE_HALL_MAP_Y + 306;
          dc.captainFacing = 'left';
          dc.captainVisible = true;
          this.player.x = CASTLE_HALL_MAP_X + CASTLE_HALL_MAP_W - 28;
          this.player.y = CASTLE_HALL_MAP_Y + 298;
          this.player.facingX = -1;
          this.player.facingY = 0;
          this.cameraX = this.player.x;
          this.cameraY = CASTLE_HALL_CENTER_Y;
          this.clampCastleHallCamera();
          dc.phase = 'escort_hall';
          dc.phaseTimer = 0;
          dc.escortSubPhase = 0;
          this.emitHudSnapshot();
        }
      }
      return;
    }

    // ------------------------------------------------------------------
    // 8. Escort Leg 2 — East-to-West march across the Castle Grand Hall
    // ------------------------------------------------------------------
    if (dc.phase === 'escort_hall') {
      const marchSpeed = 108;
      dc.captainX = Math.max(CASTLE_HALL_MAP_X + 10, dc.captainX - marchSpeed * dt);
      dc.captainY = CASTLE_HALL_MAP_Y + 306;
      dc.captainFacing = 'left';
      dc.captainIsMoving = true;
      dc.captainWalkCycle += dt * 8.2;

      this.player.x = Math.max(dc.captainX + 42, this.player.x - marchSpeed * dt);
      this.player.y = CASTLE_HALL_MAP_Y + 298;
      this.player.facingX = -1;
      this.player.facingY = 0;
      this.player.isMoving = true;
      this.player.walkCycle += dt * 1.35;

      dc.stepAccum += dt;
      if (dc.stepAccum >= 0.34) {
        dc.stepAccum = 0;
        soundEngine.playArmorMarchStep(false);
      }

      const camLerp = 1 - Math.exp(-5.0 * dt);
      this.cameraX += ((dc.captainX + this.player.x) * 0.5 - this.cameraX) * camLerp;
      this.cameraY += (CASTLE_HALL_CENTER_Y - this.cameraY) * camLerp;
      this.clampCastleHallCamera();

      if (dc.escortSubPhase === 0) {
        dc.fadeAlpha = Math.max(0, 1 - dc.phaseTimer / 0.5);
        if (dc.captainX <= CASTLE_HALL_MAP_X + 48) {
          dc.escortSubPhase = 1;
          dc.phaseTimer = 0;
        }
      } else {
        dc.fadeAlpha = Math.min(1, dc.phaseTimer / 0.52);
        if (dc.fadeAlpha >= 1) {
          // Transition seamlessly into Castle West Corridor (Blue Royal Double Gate closed so Commander opens it!)
          this.progress.currentZone = 'castle_west_corridor';
          setWestCorridorRoyalGateOpen(this.castleWestCorridorState, false, true);
          dc.captainZone = 'castle_west_corridor';
          dc.captainX = CASTLE_WEST_CORRIDOR_ENTRY_X - 46;
          dc.captainY = CASTLE_WEST_CORRIDOR_ENTRY_Y + 6;
          dc.captainFacing = 'left';
          dc.captainVisible = true;
          this.player.x = CASTLE_WEST_CORRIDOR_ENTRY_X - 10;
          this.player.y = CASTLE_WEST_CORRIDOR_ENTRY_Y;
          this.player.facingX = -1;
          this.player.facingY = 0;
          this.cameraX = this.player.x;
          this.cameraY = CASTLE_WEST_CORRIDOR_CENTER_Y;
          this.clampCastleWestCorridorCamera();
          dc.phase = 'escort_west_corridor';
          dc.phaseTimer = 0;
          dc.escortSubPhase = 0;
          this.emitHudSnapshot();
        }
      }
      return;
    }

    // ------------------------------------------------------------------
    // 9. Escort Leg 3 — Castle West Corridor & opening the Blue Royal Gate
    // ------------------------------------------------------------------
    if (dc.phase === 'escort_west_corridor') {
      const gateX = CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_X;
      const gateThresholdY = CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_Y;

      if (dc.escortSubPhase === 0) {
        dc.fadeAlpha = Math.max(0, 1 - dc.phaseTimer / 0.5);
        const speed = 94;
        const nextCapX = Math.max(gateX, dc.captainX - speed * dt);
        dc.captainX = nextCapX;
        dc.captainFacing = 'left';
        dc.captainIsMoving = nextCapX > gateX + 0.5;
        if (dc.captainIsMoving) dc.captainWalkCycle += dt * 8.0;

        const targetPlayerX = Math.max(gateX + 34, nextCapX + 36);
        if (this.player.x > targetPlayerX + 0.5) {
          this.player.x = Math.max(targetPlayerX, this.player.x - speed * dt);
          this.player.facingX = -1;
          this.player.facingY = 0;
          this.player.isMoving = true;
          this.player.walkCycle += dt * 1.3;
        } else {
          this.player.isMoving = false;
        }

        dc.stepAccum += dt;
        if (dc.stepAccum >= 0.34) {
          dc.stepAccum = 0;
          soundEngine.playArmorMarchStep(false);
        }

        if (nextCapX <= gateX + 0.5) {
          dc.escortSubPhase = 1;
          dc.phaseTimer = 0;
          dc.captainIsMoving = true;
        }
      } else if (dc.escortSubPhase === 1) {
        // Commander steps up to the Royal Blue Double Gate and swings it open
        const stopBeforeGateY = gateThresholdY + 20;
        if (dc.captainY > stopBeforeGateY + 0.5) {
          dc.captainY = Math.max(stopBeforeGateY, dc.captainY - 68 * dt);
          dc.captainIsMoving = true;
          dc.captainWalkCycle += dt * 7.6;
        } else {
          dc.captainIsMoving = false;
          if (!this.castleWestCorridorState.royalGateOpen) {
            soundEngine.playDoorUnlock();
            soundEngine.playGateDoorOpen();
            setWestCorridorRoyalGateOpen(this.castleWestCorridorState, true, false);
          }
        }
        // Lucas walks up to center carpet directly behind the Commander
        if (this.player.x > gateX + 0.8) {
          this.player.x = Math.max(gateX, this.player.x - 76 * dt);
          this.player.facingX = -1;
          this.player.facingY = 0;
          this.player.isMoving = true;
          this.player.walkCycle += dt * 1.22;
        } else {
          this.player.x = gateX;
          this.player.facingX = 0;
          this.player.facingY = -1;
          this.player.isMoving = false;
        }

        if (this.castleWestCorridorState.royalGateOpenAmount >= 0.72) {
          dc.escortSubPhase = 2;
          dc.phaseTimer = 0;
        }
      } else {
        // Both march north through the open Royal Blue Double Gate into the Throne Room
        dc.captainY = Math.max(gateThresholdY - 12, dc.captainY - 68 * dt);
        dc.captainIsMoving = true;
        dc.captainWalkCycle += dt * 7.8;

        this.player.y = Math.max(gateThresholdY + 4, this.player.y - 68 * dt);
        this.player.facingX = 0;
        this.player.facingY = -1;
        this.player.isMoving = true;
        this.player.walkCycle += dt * 1.25;

        if (dc.phaseTimer >= 0.45) {
          dc.fadeAlpha = Math.min(1, (dc.phaseTimer - 0.45) / 0.55);
        }

        if (dc.fadeAlpha >= 1) {
          // Transition seamlessly into the King's Throne Room ("Sala do Rei")!
          this.progress.currentZone = 'castle_throne_room';
          dc.captainZone = 'castle_throne_room';
          dc.captainX = CASTLE_THRONE_ROOM_ENTRY_X;
          dc.captainY = CASTLE_THRONE_ROOM_ENTRY_Y - 36;
          dc.captainFacing = 'right';
          dc.captainVisible = true;
          dc.captainHideSpear = true;
          this.player.x = CASTLE_THRONE_ROOM_ENTRY_X;
          this.player.y = CASTLE_THRONE_ROOM_ENTRY_Y - 6;
          this.player.facingX = 0;
          this.player.facingY = -1;
          this.cameraX = CASTLE_THRONE_ROOM_CENTER_X;
          this.cameraY = this.player.y - 40;
          this.clampCastleThroneRoomCamera();
          dc.phase = 'escort_throne_room';
          dc.phaseTimer = 0;
          dc.escortSubPhase = 0;
          this.emitHudSnapshot();
        }
      }

      const camLerp = 1 - Math.exp(-5.0 * dt);
      this.cameraX += ((dc.captainX + this.player.x) * 0.5 - this.cameraX) * camLerp;
      this.cameraY += (CASTLE_WEST_CORRIDOR_CENTER_Y - this.cameraY) * camLerp;
      this.clampCastleWestCorridorCamera();
      return;
    }

    // ------------------------------------------------------------------
    // 10. Escort Leg 4 — Grand march up the Throne Room carpet before the King
    //     (Stops cleanly once Lucas stands before the King & Commander takes his post)
    // ------------------------------------------------------------------
    if (dc.phase === 'escort_throne_room') {
      const throneOx = CASTLE_THRONE_ROOM_MAP_X;
      const throneOy = CASTLE_THRONE_ROOM_MAP_Y;
      const lucasStopY = throneOy + 236;
      const champPostX = throneOx + THRONE_CHAMPION_LOCAL_X;
      const champPostY = throneOy + THRONE_CHAMPION_LOCAL_Y;

      if (dc.escortSubPhase === 0) {
        dc.fadeAlpha = Math.max(0, 1 - dc.phaseTimer / 0.58);
      }

      // Move Lucas straight north up the central blue-gold carpet to halt respectfully before the King
      const playerArrived = this.player.y <= lucasStopY + 0.6;
      if (!playerArrived) {
        this.player.x = CASTLE_THRONE_ROOM_CENTER_X;
        this.player.y = Math.max(lucasStopY, this.player.y - 74 * dt);
        this.player.facingX = 0;
        this.player.facingY = -1;
        this.player.isMoving = true;
        this.player.walkCycle += dt * 1.24;
      } else {
        this.player.x = CASTLE_THRONE_ROOM_CENTER_X;
        this.player.y = lucasStopY;
        this.player.facingX = 0;
        this.player.facingY = -1;
        this.player.isMoving = false;
      }

      // Commander marches ahead along the carpet, then peels smoothly right onto his Throne Champion post
      const captainNearDais = dc.captainY <= throneOy + 224;
      const capTargetX = captainNearDais ? champPostX : CASTLE_THRONE_ROOM_CENTER_X + 6;
      const capTargetY = captainNearDais ? champPostY : throneOy + 216;
      const cdx = capTargetX - dc.captainX;
      const cdy = capTargetY - dc.captainY;
      const cdist = Math.hypot(cdx, cdy);
      const captainArrived = captainNearDais && cdist <= 1.2;

      if (!captainArrived) {
        const capSpeed = 80;
        const step = Math.min(cdist, capSpeed * dt);
        dc.captainX += (cdx / Math.max(0.001, cdist)) * step;
        dc.captainY += (cdy / Math.max(0.001, cdist)) * step;
        dc.captainFacing = cdx >= -0.5 ? 'right' : 'left';
        dc.captainIsMoving = true;
        dc.captainWalkCycle += dt * 7.8;

        dc.stepAccum += dt;
        if (dc.stepAccum >= 0.36) {
          dc.stepAccum = 0;
          soundEngine.playArmorMarchStep(false);
        }
      } else {
        dc.captainX = champPostX;
        dc.captainY = champPostY;
        dc.captainFacing = 'left';
        dc.captainIsMoving = false;
        dc.captainHideSpear = false;
      }

      const camLerp = 1 - Math.exp(-3.8 * dt);
      const camTargetY = Math.min(this.player.y - 36, throneOy + 210);
      this.cameraX += (CASTLE_THRONE_ROOM_CENTER_X - this.cameraX) * camLerp;
      this.cameraY += (camTargetY - this.cameraY) * camLerp;
      this.clampCastleThroneRoomCamera();

      // Animate Prince Arthur gliding north up the left flank of the carpet to his throne post opposite the Captain
      const tr = this.castleThroneRoomState;
      if (tr.princeVisible) {
        const dyPrince = tr.princeLy - THRONE_PRINCE_LOCAL_Y;
        if (dyPrince > 0.6) {
          const princeSpeed = 62;
          tr.princeLy = Math.max(THRONE_PRINCE_LOCAL_Y, tr.princeLy - princeSpeed * dt);
          tr.princeFacing = 'right';
          tr.princeIsMoving = true;
          tr.princeWalkCycle += dt * 1.25;
        } else {
          tr.princeLx = THRONE_PRINCE_LOCAL_X;
          tr.princeLy = THRONE_PRINCE_LOCAL_Y;
          tr.princeFacing = 'right';
          tr.princeIsMoving = false;
        }
      }

      if (playerArrived && captainArrived) {
        if (dc.escortSubPhase === 0) {
          dc.escortSubPhase = 1;
          dc.phaseTimer = 0;
        } else if (dc.escortSubPhase === 1 && dc.phaseTimer >= 0.65) {
          // Kick off the King's opening voiced dialogue sequence
          this.startThroneKingLine(0);
        } else if (dc.escortSubPhase === 2) {
          const activeKey = KING_DIALOGUE_SEQUENCE[dc.dialogueStep];
          // Trigger lined-up guards kneeling in reverence and exiting right when King says "Guardas, retirem-se do salão!"
          if (activeKey === 'king_speech_6' && dc.phaseTimer >= 4.85) {
            startThroneGuardsDismissal(tr);
          }

          if (dc.lineAudioDone || dc.phaseTimer >= dc.lineDuration + 0.35) {
            const nextStep = dc.dialogueStep + 1;
            if (nextStep < KING_DIALOGUE_SEQUENCE.length) {
              this.startThroneKingLine(nextStep);
            } else {
              // Ensure guards have started leaving cleanly before handing back control
              startThroneGuardsDismissal(tr);
              this.closeDialogue();
              this.finishDungeonCaptainAtThroneRoom();
            }
          }
        }
      }
    }
  }

  private startPlazaExitTransition(
    side: PlazaExitSide,
    destination: PlazaExitDestination
  ): void {
    if (this.plazaExit.active || this.plazaArrival.active) return;
    if (destination === 'preview_east') {
      this.heldKeys.clear();
      this.touchMoveX = 0;
      this.touchMoveY = 0;
    }
    this.nearestInteractable = null;
    this.progress.npcSpeechBubble = null;
    this.progress.npcSpeechTimer = 0;
    soundEngine.stopMerchantVoice();
    soundEngine.playFootstep('cobble');
    this.plazaExit = {
      active: true,
      side,
      destination,
      swapped: false,
      phase: 'walk_out',
      timer: 0,
      startX: this.player.x,
      startY: this.player.y,
      stepAccum: 0,
    };
    this.emitHudSnapshot();
  }

  private updatePlazaExit(dt: number): void {
    const pe = this.plazaExit;
    pe.timer += dt;
    const t = pe.timer;

    this.player.vx = 0;
    this.player.vy = 0;

    // Ultra-snappy cross-zone transition: 0..0.17s stride out + fade, instant swap at 0.17s, 0.17..0.38s stride in
    if (
      pe.destination === 'west_street' ||
      pe.destination === 'west_street_2' ||
      pe.destination === 'east_street' ||
      pe.destination === 'castle_bridge' ||
      pe.destination === 'castle_courtyard' ||
      pe.destination === 'castle_hall' ||
      pe.destination === 'castle_mausoleum' ||
      pe.destination === 'castle_west_corridor' ||
      pe.destination === 'castle_throne_room' ||
      pe.destination === 'plaza'
    ) {
      const movingWest = pe.side === 'west';
      const movingNorth = pe.side === 'north';
      const movingSouth = pe.side === 'south';

      const computeTargetSpawn = (): {
        entryX: number;
        entryY: number;
        landX: number;
        landY: number;
        faceX: number;
        faceY: number;
      } => {
        if (pe.destination === 'plaza') {
          if (movingWest) {
            return {
              entryX: PLAZA_MAP_X + PLAZA_MAP_W - 26,
              entryY: 161,
              landX: 3220,
              landY: 161,
              faceX: -1,
              faceY: 0,
            };
          }
          return {
            entryX: PLAZA_MAP_X + 26,
            entryY: 161,
            landX: 2380,
            landY: 161,
            faceX: 1,
            faceY: 0,
          };
        }
        if (pe.destination === 'east_street') {
          return {
            entryX: EAST_STREET_MAP_X + 22,
            entryY: EAST_STREET_SPAWN_Y,
            landX: EAST_STREET_SPAWN_WEST_X,
            landY: EAST_STREET_SPAWN_Y,
            faceX: 1,
            faceY: 0,
          };
        }
        if (pe.destination === 'castle_hall') {
          if (movingWest) {
            return {
              entryX: CASTLE_HALL_MAP_X + CASTLE_HALL_MAP_W - 14,
              entryY: CASTLE_HALL_MAP_Y + 298,
              landX: CASTLE_HALL_MAP_X + 908,
              landY: CASTLE_HALL_MAP_Y + 298,
              faceX: -1,
              faceY: 0,
            };
          }
          if (pe.side === 'east') {
            return {
              entryX: CASTLE_HALL_MAP_X + 14,
              entryY: CASTLE_HALL_MAP_Y + 298,
              landX: CASTLE_HALL_MAP_X + 52,
              landY: CASTLE_HALL_MAP_Y + 298,
              faceX: 1,
              faceY: 0,
            };
          }
          return {
            entryX: CASTLE_HALL_SPAWN_SOUTH_X,
            entryY: CASTLE_HALL_MAP_Y + CASTLE_HALL_MAP_H - 14,
            landX: CASTLE_HALL_SPAWN_SOUTH_X,
            landY: CASTLE_HALL_SPAWN_SOUTH_Y,
            faceX: 0,
            faceY: -1,
          };
        }
        if (pe.destination === 'castle_mausoleum') {
          return {
            entryX: CASTLE_MAUSOLEUM_ENTRY_X,
            entryY: CASTLE_MAUSOLEUM_ENTRY_Y,
            landX: CASTLE_MAUSOLEUM_SPAWN_X,
            landY: CASTLE_MAUSOLEUM_SPAWN_Y,
            faceX: 1,
            faceY: 0,
          };
        }
        if (pe.destination === 'castle_west_corridor') {
          if (movingSouth) {
            return {
              entryX: CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_X,
              entryY: CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_Y,
              landX: CASTLE_WEST_CORRIDOR_ROYAL_GATE_SPAWN_X,
              landY: CASTLE_WEST_CORRIDOR_ROYAL_GATE_SPAWN_Y,
              faceX: 0,
              faceY: 1,
            };
          }
          return {
            entryX: CASTLE_WEST_CORRIDOR_ENTRY_X,
            entryY: CASTLE_WEST_CORRIDOR_ENTRY_Y,
            landX: CASTLE_WEST_CORRIDOR_SPAWN_X,
            landY: CASTLE_WEST_CORRIDOR_SPAWN_Y,
            faceX: -1,
            faceY: 0,
          };
        }
        if (pe.destination === 'castle_throne_room') {
          return {
            entryX: CASTLE_THRONE_ROOM_ENTRY_X,
            entryY: CASTLE_THRONE_ROOM_ENTRY_Y,
            landX: CASTLE_THRONE_ROOM_SPAWN_X,
            landY: CASTLE_THRONE_ROOM_SPAWN_Y,
            faceX: 0,
            faceY: -1,
          };
        }
        if (pe.destination === 'castle_courtyard') {
          if (movingSouth) {
            return {
              entryX: CASTLE_COURTYARD_SPAWN_NORTH_X,
              entryY: CASTLE_COURTYARD_MAP_Y + 152,
              landX: CASTLE_COURTYARD_SPAWN_NORTH_X,
              landY: CASTLE_COURTYARD_SPAWN_NORTH_Y,
              faceX: 0,
              faceY: 1,
            };
          }
          return {
            entryX: CASTLE_COURTYARD_SPAWN_SOUTH_X,
            entryY: CASTLE_COURTYARD_MAP_Y + CASTLE_COURTYARD_MAP_H - 18,
            landX: CASTLE_COURTYARD_SPAWN_SOUTH_X,
            landY: CASTLE_COURTYARD_SPAWN_SOUTH_Y,
            faceX: 0,
            faceY: -1,
          };
        }
        if (pe.destination === 'castle_bridge') {
          if (movingSouth) {
            return {
              entryX: CASTLE_BRIDGE_SPAWN_NORTH_X,
              entryY: CASTLE_BRIDGE_MAP_Y + 162,
              landX: CASTLE_BRIDGE_SPAWN_NORTH_X,
              landY: CASTLE_BRIDGE_SPAWN_NORTH_Y,
              faceX: 0,
              faceY: 1,
            };
          }
          return {
            entryX: CASTLE_BRIDGE_SPAWN_SOUTH_X,
            entryY: CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H - 18,
            landX: CASTLE_BRIDGE_SPAWN_SOUTH_X,
            landY: CASTLE_BRIDGE_SPAWN_SOUTH_Y,
            faceX: 0,
            faceY: -1,
          };
        }
        if (pe.destination === 'west_street_2') {
          if (movingSouth) {
            return {
              entryX: WEST_STREET_2_SPAWN_NORTH_X,
              entryY: WEST_STREET_2_MAP_Y + 20,
              landX: WEST_STREET_2_SPAWN_NORTH_X,
              landY: WEST_STREET_2_SPAWN_NORTH_Y,
              faceX: 0,
              faceY: 1,
            };
          }
          const matchedY = Math.max(216, Math.min(346, Math.round(pe.startY)));
          const y = Number.isFinite(matchedY) ? matchedY : WEST_STREET_2_SPAWN_EAST_Y;
          return {
            entryX: WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W - 22,
            entryY: y,
            landX: WEST_STREET_2_SPAWN_EAST_X,
            landY: y,
            faceX: -1,
            faceY: 0,
          };
        }
        // Destination is west_street (entering from Plaza on East edge, or returning from west_street_2 on West edge)
        if (movingWest) {
          return {
            entryX: WEST_STREET_MAP_X + WEST_STREET_MAP_W - 22,
            entryY: WEST_STREET_SPAWN_Y,
            landX: WEST_STREET_SPAWN_X,
            landY: WEST_STREET_SPAWN_Y,
            faceX: -1,
            faceY: 0,
          };
        }
        const matchedY = Math.max(216, Math.min(346, Math.round(pe.startY)));
        const y = Number.isFinite(matchedY) ? matchedY : WEST_STREET_SPAWN_Y;
        return {
          entryX: WEST_STREET_MAP_X + 22,
          entryY: y,
          landX: WEST_STREET_SPAWN_WEST_X,
          landY: y,
          faceX: 1,
          faceY: 0,
        };
      };

      const target = computeTargetSpawn();

      if (t < 0.17) {
        pe.phase = 'walk_out';
        const p = Math.min(1, t / 0.17);
        if (movingNorth) {
          const isBridgeGate = this.progress.currentZone === 'castle_bridge';
          const isCourtyardArch = this.progress.currentZone === 'castle_courtyard';
          const isWestRoyalGate = this.progress.currentZone === 'castle_west_corridor';
          const outY = isBridgeGate
            ? CASTLE_BRIDGE_MAP_Y + 132
            : isCourtyardArch
              ? CASTLE_COURTYARD_MAP_Y + 128
              : isWestRoyalGate
                ? CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_Y - 12
                : WEST_STREET_2_MAP_Y - 10;
          const laneX = isBridgeGate
            ? CASTLE_BRIDGE_CENTER_X
            : isCourtyardArch
              ? CASTLE_COURTYARD_CENTER_X
              : isWestRoyalGate
                ? CASTLE_WEST_CORRIDOR_ROYAL_GATE_ENTRY_X
                : Math.max(
                    WEST_STREET_2_MAP_X + 86,
                    Math.min(WEST_STREET_2_MAP_X + 178, pe.startX)
                  );
          this.player.x = pe.startX + (laneX - pe.startX) * p;
          this.player.y = pe.startY + (outY - pe.startY) * p;
          this.player.facingX = 0;
          this.player.facingY = -1;
        } else if (movingSouth) {
          const isCourtyard = this.progress.currentZone === 'castle_courtyard';
          const isCastleHall = this.progress.currentZone === 'castle_hall';
          const isThroneRoom = this.progress.currentZone === 'castle_throne_room';
          const outY = isCourtyard
            ? CASTLE_COURTYARD_MAP_Y + CASTLE_COURTYARD_MAP_H + 12
            : isCastleHall
              ? CASTLE_HALL_MAP_Y + CASTLE_HALL_MAP_H + 14
              : isThroneRoom
                ? CASTLE_THRONE_ROOM_MAP_Y + CASTLE_THRONE_ROOM_MAP_H + 12
                : CASTLE_BRIDGE_MAP_Y + CASTLE_BRIDGE_MAP_H + 12;
          const laneX = isCourtyard
            ? Math.max(
                CASTLE_COURTYARD_MAP_X + 432,
                Math.min(CASTLE_COURTYARD_MAP_X + 528, pe.startX)
              )
            : isCastleHall
              ? Math.max(
                  CASTLE_HALL_MAP_X + 444,
                  Math.min(CASTLE_HALL_MAP_X + 516, pe.startX)
                )
              : isThroneRoom
                ? CASTLE_THRONE_ROOM_ENTRY_X
                : Math.max(
                    CASTLE_BRIDGE_MAP_X + 372,
                    Math.min(CASTLE_BRIDGE_MAP_X + 588, pe.startX)
                  );
          this.player.x = pe.startX + (laneX - pe.startX) * p;
          this.player.y = pe.startY + (outY - pe.startY) * p;
          this.player.facingX = 0;
          this.player.facingY = 1;
        } else {
          const outX =
            this.progress.currentZone === 'plaza'
              ? movingWest
                ? PLAZA_MAP_X - 8
                : PLAZA_MAP_X + PLAZA_MAP_W + 8
              : this.progress.currentZone === 'east_street'
                ? EAST_STREET_MAP_X - 12
                : this.progress.currentZone === 'castle_hall'
                  ? movingWest
                    ? CASTLE_HALL_MAP_X - 12
                    : CASTLE_HALL_MAP_X + CASTLE_HALL_MAP_W + 12
                  : this.progress.currentZone === 'castle_mausoleum'
                    ? CASTLE_MAUSOLEUM_ENTRY_X - 8
                    : this.progress.currentZone === 'castle_west_corridor'
                      ? CASTLE_WEST_CORRIDOR_MAP_X + CASTLE_WEST_CORRIDOR_MAP_W + 10
                      : this.progress.currentZone === 'west_street'
                        ? movingWest
                          ? WEST_STREET_MAP_X - 12
                          : WEST_STREET_MAP_X + WEST_STREET_MAP_W + 12
                        : WEST_STREET_2_MAP_X + WEST_STREET_2_MAP_W + 12;
          const laneY =
            this.progress.currentZone === 'plaza'
              ? 161
              : this.progress.currentZone === 'east_street'
                ? Math.max(256, Math.min(416, pe.startY))
                : this.progress.currentZone === 'castle_hall'
                  ? Math.max(230, Math.min(368, pe.startY))
                  : this.progress.currentZone === 'castle_mausoleum'
                    ? CASTLE_MAUSOLEUM_ENTRY_Y
                    : this.progress.currentZone === 'castle_west_corridor'
                      ? CASTLE_WEST_CORRIDOR_ENTRY_Y
                      : Math.max(216, Math.min(346, pe.startY));
          this.player.x = pe.startX + (outX - pe.startX) * p;
          this.player.y = pe.startY + (laneY - pe.startY) * p;
          this.player.facingX = movingWest ? -1 : 1;
          this.player.facingY = 0;
        }
        this.player.isMoving = true;
        this.player.walkCycle += dt * 0.95;
      } else {
        if (!pe.swapped) {
          pe.swapped = true;
          this.progress.currentZone = pe.destination;
          this.player.x = target.entryX;
          this.player.y = target.entryY;
          this.player.facingX = target.faceX;
          this.player.facingY = target.faceY;
          if (pe.destination === 'west_street') {
            this.cameraX = WEST_STREET_CENTER_X + (target.landX - WEST_STREET_CENTER_X) * 0.65;
            this.cameraY = WEST_STREET_CENTER_Y + (target.landY - WEST_STREET_CENTER_Y) * 0.45;
            this.clampWestStreetCamera();
          } else if (pe.destination === 'west_street_2') {
            this.cameraX = WEST_STREET_2_CENTER_X + (target.landX - WEST_STREET_2_CENTER_X) * 0.65;
            this.cameraY = WEST_STREET_2_CENTER_Y + (target.landY - WEST_STREET_2_CENTER_Y) * 0.6;
            this.clampWestStreet2Camera();
          } else if (pe.destination === 'east_street') {
            this.cameraX = EAST_STREET_CENTER_X + (target.landX - EAST_STREET_CENTER_X) * 0.65;
            this.cameraY = EAST_STREET_CENTER_Y + (target.landY - EAST_STREET_CENTER_Y) * 0.45;
            this.clampEastStreetCamera();
          } else if (pe.destination === 'castle_bridge') {
            this.cameraX = CASTLE_BRIDGE_CENTER_X + (target.landX - CASTLE_BRIDGE_CENTER_X) * 0.45;
            this.cameraY = CASTLE_BRIDGE_CENTER_Y + (target.landY - CASTLE_BRIDGE_CENTER_Y) * 0.6;
            this.clampCastleBridgeCamera();
          } else if (pe.destination === 'castle_courtyard') {
            this.cameraX =
              CASTLE_COURTYARD_CENTER_X + (target.landX - CASTLE_COURTYARD_CENTER_X) * 0.45;
            this.cameraY =
              CASTLE_COURTYARD_CENTER_Y + (target.landY - CASTLE_COURTYARD_CENTER_Y) * 0.45;
            this.clampCastleCourtyardCamera();
          } else if (pe.destination === 'castle_hall') {
            this.cameraX = CASTLE_HALL_CENTER_X + (target.landX - CASTLE_HALL_CENTER_X) * 0.45;
            this.cameraY = CASTLE_HALL_CENTER_Y + (target.landY - CASTLE_HALL_CENTER_Y) * 0.45;
            this.clampCastleHallCamera();
          } else if (pe.destination === 'castle_mausoleum') {
            this.cameraX =
              CASTLE_MAUSOLEUM_CENTER_X + (target.landX - CASTLE_MAUSOLEUM_CENTER_X) * 0.45;
            this.cameraY =
              CASTLE_MAUSOLEUM_CENTER_Y + (target.landY - CASTLE_MAUSOLEUM_CENTER_Y) * 0.45;
            this.clampCastleMausoleumCamera();
          } else if (pe.destination === 'castle_west_corridor') {
            if (movingSouth) {
              setWestCorridorRoyalGateOpen(this.castleWestCorridorState, true, true);
            }
            this.cameraX =
              CASTLE_WEST_CORRIDOR_CENTER_X +
              (target.landX - CASTLE_WEST_CORRIDOR_CENTER_X) * 0.45;
            this.cameraY =
              CASTLE_WEST_CORRIDOR_CENTER_Y +
              (target.landY - CASTLE_WEST_CORRIDOR_CENTER_Y) * 0.45;
            this.clampCastleWestCorridorCamera();
          } else if (pe.destination === 'castle_throne_room') {
            this.cameraX = CASTLE_THRONE_ROOM_CENTER_X;
            this.cameraY = target.landY;
            this.clampCastleThroneRoomCamera();
          } else {
            this.cameraX = PLAZA_CENTER_X + (target.landX - PLAZA_CENTER_X) * 0.45;
            this.cameraY = PLAZA_CENTER_Y + (target.landY - PLAZA_CENTER_Y) * 0.45;
            this.clampPlazaCamera();
          }
          soundEngine.playFootstep('cobble');
          this.emitHudSnapshot();
        }

        const returnDuration = pe.destination === 'castle_mausoleum' ? 0.46 : 0.38;
        if (t < returnDuration) {
          pe.phase = 'return_walk';
          const p = Math.min(1, (t - 0.17) / (returnDuration - 0.17));
          const eased = 1 - Math.pow(1 - p, 2);
          this.player.x = target.entryX + (target.landX - target.entryX) * eased;
          if (pe.destination === 'castle_mausoleum') {
            const mausLx = this.player.x - CASTLE_MAUSOLEUM_MAP_X;
            this.player.y = CASTLE_MAUSOLEUM_MAP_Y + getMausoleumStairCenterY(mausLx);
            this.player.walkCycle += dt * 1.1;
          } else {
            this.player.y = target.entryY + (target.landY - target.entryY) * eased;
            this.player.walkCycle += dt * 0.9;
          }
          this.player.facingX = target.faceX;
          this.player.facingY = target.faceY;
          this.player.isMoving = true;
        } else {
          pe.active = false;
          pe.phase = 'none';
          this.zoneTransitionCooldown = 0.28;
          this.player.x = target.landX;
          this.player.y = target.landY;
          this.player.facingX = target.faceX;
          this.player.facingY = target.faceY;
          this.player.isMoving = false;
          this.updateNearestInteractable();
          this.emitHudSnapshot();
          return;
        }
      }

      const lerpFactor = 1 - Math.exp(-8 * dt);
      if (this.progress.currentZone === 'west_street') {
        const targetCamX = WEST_STREET_CENTER_X + (this.player.x - WEST_STREET_CENTER_X) * 0.65;
        const targetCamY = WEST_STREET_CENTER_Y + (this.player.y - WEST_STREET_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampWestStreetCamera();
      } else if (this.progress.currentZone === 'west_street_2') {
        const targetCamX = WEST_STREET_2_CENTER_X + (this.player.x - WEST_STREET_2_CENTER_X) * 0.65;
        const targetCamY = WEST_STREET_2_CENTER_Y + (this.player.y - WEST_STREET_2_CENTER_Y) * 0.6;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampWestStreet2Camera();
      } else if (this.progress.currentZone === 'east_street') {
        const targetCamX = EAST_STREET_CENTER_X + (this.player.x - EAST_STREET_CENTER_X) * 0.65;
        const targetCamY = EAST_STREET_CENTER_Y + (this.player.y - EAST_STREET_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampEastStreetCamera();
      } else if (this.progress.currentZone === 'castle_bridge') {
        const targetCamX = CASTLE_BRIDGE_CENTER_X + (this.player.x - CASTLE_BRIDGE_CENTER_X) * 0.45;
        const targetCamY = CASTLE_BRIDGE_CENTER_Y + (this.player.y - CASTLE_BRIDGE_CENTER_Y) * 0.6;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampCastleBridgeCamera();
      } else if (this.progress.currentZone === 'castle_courtyard') {
        const targetCamX =
          CASTLE_COURTYARD_CENTER_X + (this.player.x - CASTLE_COURTYARD_CENTER_X) * 0.45;
        const targetCamY =
          CASTLE_COURTYARD_CENTER_Y + (this.player.y - CASTLE_COURTYARD_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampCastleCourtyardCamera();
      } else if (this.progress.currentZone === 'castle_hall') {
        const targetCamX = CASTLE_HALL_CENTER_X + (this.player.x - CASTLE_HALL_CENTER_X) * 0.45;
        const targetCamY = CASTLE_HALL_CENTER_Y + (this.player.y - CASTLE_HALL_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampCastleHallCamera();
      } else if (this.progress.currentZone === 'castle_mausoleum') {
        const targetCamX =
          CASTLE_MAUSOLEUM_CENTER_X + (this.player.x - CASTLE_MAUSOLEUM_CENTER_X) * 0.45;
        const targetCamY =
          CASTLE_MAUSOLEUM_CENTER_Y + (this.player.y - CASTLE_MAUSOLEUM_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampCastleMausoleumCamera();
      } else if (this.progress.currentZone === 'castle_west_corridor') {
        const targetCamX =
          CASTLE_WEST_CORRIDOR_CENTER_X + (this.player.x - CASTLE_WEST_CORRIDOR_CENTER_X) * 0.45;
        const targetCamY =
          CASTLE_WEST_CORRIDOR_CENTER_Y + (this.player.y - CASTLE_WEST_CORRIDOR_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampCastleWestCorridorCamera();
      } else if (this.progress.currentZone === 'castle_throne_room') {
        const targetCamX = CASTLE_THRONE_ROOM_CENTER_X;
        const targetCamY = this.player.y;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampCastleThroneRoomCamera();
      } else {
        const targetCamX = PLAZA_CENTER_X + (this.player.x - PLAZA_CENTER_X) * 0.45;
        const targetCamY = PLAZA_CENTER_Y + (this.player.y - PLAZA_CENTER_Y) * 0.45;
        this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
        this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
        this.clampPlazaCamera();
      }
      return;
    }

    // Quick East golden exit preview (until East map is added)
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    const laneY = 161;
    if (t < 0.2) {
      pe.phase = 'walk_out';
      const p = Math.min(1, t / 0.2);
      this.player.x = pe.startX + (3292 - pe.startX) * p;
      this.player.y = pe.startY + (laneY - pe.startY) * p;
      this.player.facingX = 1;
      this.player.facingY = 0;
      this.player.isMoving = true;
      this.player.walkCycle += dt * 0.9;
    } else if (t < 0.85) {
      pe.phase = 'hold';
      this.player.isMoving = false;
      this.player.x = 3288;
      this.player.y = laneY;
    } else if (t < 1.07) {
      pe.phase = 'return_walk';
      const p = Math.min(1, (t - 0.85) / 0.22);
      const eased = 1 - Math.pow(1 - p, 2);
      this.player.x = 3272 + (3220 - 3272) * eased;
      this.player.y = laneY;
      this.player.facingX = -1;
      this.player.facingY = 0;
      this.player.isMoving = p < 0.94;
      this.player.walkCycle += dt * 0.85;
    } else {
      pe.active = false;
      pe.phase = 'none';
      this.zoneTransitionCooldown = 0.35;
      this.player.x = 3220;
      this.player.y = laneY;
      this.player.facingX = -1;
      this.player.facingY = 0;
      this.player.isMoving = false;
      this.updateNearestInteractable();
      this.emitHudSnapshot();
      return;
    }

    const targetCamX = PLAZA_CENTER_X + (this.player.x - PLAZA_CENTER_X) * 0.45;
    const targetCamY = PLAZA_CENTER_Y + (this.player.y - PLAZA_CENTER_Y) * 0.45;
    const lerpFactor = 1 - Math.exp(-7 * dt);
    this.cameraX += (targetCamX - this.cameraX) * lerpFactor;
    this.cameraY += (targetCamY - this.cameraY) * lerpFactor;
    this.clampPlazaCamera();
  }

  private updateArrivalGate(dt: number): void {
    const p = this.progress;
    if (p.arrivalGatePhase === 'closing') {
      // Hold slightly while flash dims so player sees the portal closing right behind them
      if (p.gateFlashPhase === 'flash_out' && p.gateFlashTimer < 0.45) {
        return;
      }
      p.arrivalGateOpenAmount = Math.max(0, p.arrivalGateOpenAmount - dt * 1.05);
      if (p.arrivalGateOpenAmount <= 0) {
        soundEngine.playDoorClose();
        this.triggerCameraShake(0.18, 2.2);
        p.arrivalGatePhase = 'vanishing';
        p.arrivalGateTimer = 0;
        soundEngine.playGateVanish();
      }
    } else if (p.arrivalGatePhase === 'vanishing') {
      p.arrivalGateTimer += dt;
      if (p.arrivalGateTimer >= 1.35) {
        p.arrivalGatePhase = 'gone';
        p.arrivalGateTimer = 0;
      }
    }
  }

  private updatePlazaNpcs(dt: number): void {
    const npcById = new Map<string, PlazaNpc>();
    for (const npc of this.plazaNpcs) {
      npcById.set(npc.id, npc);
    }

    for (const npc of this.plazaNpcs) {
      if (npc.speechTimer > 0) {
        npc.speechTimer = Math.max(0, npc.speechTimer - dt);
        if (npc.speechTimer === 0) {
          npc.speechText = null;
        }
      }

      if (npc.chatterLines.length > 0) {
        npc.nextChatterCooldown -= dt;
        if (npc.nextChatterCooldown <= 0) {
          const line = npc.chatterLines[Math.floor(Math.random() * npc.chatterLines.length)];
          npc.speechText = line;
          npc.speechTimer = 3.8;
          npc.nextChatterCooldown = 9 + Math.random() * 11;
        }
      }

      if (
        npc.behavior === 'stroll_circle' ||
        npc.behavior === 'family_walk' ||
        npc.behavior === 'shop_browser'
      ) {
        if (npc.behavior === 'shop_browser' && npc.pauseTimer > 0) {
          npc.pauseTimer = Math.max(0, npc.pauseTimer - dt);
          npc.isMoving = false;
          continue;
        }

        const rx = npc.orbitRx ?? 80;
        const ry = npc.orbitRy ?? 48;
        const speed = npc.orbitSpeed ?? 0.22;
        const nextAngle = (npc.orbitAngle ?? 0) + speed * dt;
        npc.orbitAngle = nextAngle;

        const targetX = npc.anchorX + Math.cos(nextAngle) * rx;
        const targetY = npc.anchorY + Math.sin(nextAngle) * ry;
        const dx = targetX - npc.x;
        const dy = targetY - npc.y;
        const dist = Math.hypot(dx, dy);

        npc.x = targetX;
        npc.y = targetY;

        if (dist > 0.001) {
          npc.facingX = dx / dist;
          npc.facingY = dy / dist;
          npc.isMoving = true;
          npc.walkCycle += dt;
        }

        if (npc.behavior === 'shop_browser' && Math.random() < dt * 0.28) {
          npc.pauseTimer = 2.0 + Math.random() * 2.5;
          npc.isMoving = false;
        }
      } else if (npc.behavior === 'family_child' && npc.followNpcId) {
        const parent = npcById.get(npc.followNpcId);
        if (parent) {
          const targetX = parent.x + (npc.followOffsetX ?? -14);
          const targetY = parent.y + (npc.followOffsetY ?? 6);
          const blend = Math.min(1, dt * 5.2);
          const dx = targetX - npc.x;
          const dy = targetY - npc.y;
          npc.x += dx * blend;
          npc.y += dy * blend;
          npc.facingX = parent.facingX;
          npc.facingY = parent.facingY;
          npc.isMoving = parent.isMoving || Math.hypot(dx, dy) > 1.5;
          if (npc.isMoving) {
            npc.walkCycle += dt * 1.1;
          }
        }
      } else {
        npc.isMoving = false;
      }
    }

    // Global plaza NPC turn-taking rotation ("rodízio"): Ferreiro Breno & Escriba Otávio never overlap
    if (this.progress.currentZone === 'plaza') {
      if (
        this.scribeSecretWindowTimer > 0 &&
        !this.activeShop &&
        !this.dialogue?.active &&
        !this.inventoryOpen &&
        !this.tapePlayerOpen
      ) {
        this.scribeSecretWindowTimer = Math.max(0, this.scribeSecretWindowTimer - dt);
      }

      if (
        !this.plazaArrival.active &&
        !this.plazaExit.active &&
        !this.activeShop &&
        !this.dialogue?.active &&
        !this.inventoryOpen &&
        !this.tapePlayerOpen &&
        this.progress.gateFlashPhase !== 'flash_in'
      ) {
        const distToSmith = Math.hypot(this.player.x - 3098, this.player.y - 280);
        const distToScribe = Math.hypot(this.player.x - 2968, this.player.y - 286);
        const nearSmith = distToSmith <= 152;
        const nearScribe = distToScribe <= 152;

        if (nearSmith || nearScribe) {
          this.plazaNpcNearTimer += dt;
          if (!this.player.isMoving) {
            this.plazaNpcIdleTimer += dt;
          } else {
            this.plazaNpcIdleTimer = Math.max(0, this.plazaNpcIdleTimer - dt * 0.6);
          }

          if (!this.progress.npcSpeechBubble && this.progress.npcSpeechTimer <= 0) {
            this.plazaAmbientCooldown = Math.max(0, this.plazaAmbientCooldown - dt);

            if (
              this.plazaAmbientCooldown <= 0 &&
              (this.plazaNpcIdleTimer >= 2.4 || this.plazaNpcNearTimer >= 5.2)
            ) {
              let speaker: 'blacksmith' | 'scribe';
              if (nearSmith && nearScribe) {
                if (this.lastPlazaAmbientSpeaker === 'blacksmith') {
                  speaker = 'scribe';
                } else if (this.lastPlazaAmbientSpeaker === 'scribe') {
                  speaker = 'blacksmith';
                } else {
                  speaker = distToScribe <= distToSmith ? 'scribe' : 'blacksmith';
                }
              } else {
                speaker = nearScribe ? 'scribe' : 'blacksmith';
              }

              this.lastPlazaAmbientSpeaker = speaker;

              if (speaker === 'scribe') {
                const triggerSecretWhisper =
                  !this.progress.scribeSecretCompleted &&
                  (this.scribeTurnCount === 0 || this.scribeTurnCount % 2 === 0);

                if (triggerSecretWhisper) {
                  const clip = SCRIBE_SECRET_WHISPER_CLIP;
                  this.scribeSecretWindowTimer = clip.duration + 6.0;
                  this.progress.npcSpeechBubble = clip.text;
                  this.progress.npcSpeechAnchor = { x: 2968, y: 214 };
                  this.progress.npcSpeechTimer = clip.duration + 0.65;
                  void soundEngine.playMerchantVoice(clip.url, clip.duration);
                } else {
                  const candidates = SCRIBE_IDLE_CLIPS.map((_, i) => i).filter(
                    (i) => i !== this.lastScribeIdleClip
                  );
                  const pickIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
                  const clip = SCRIBE_IDLE_CLIPS[pickIdx];
                  this.lastScribeIdleClip = pickIdx;
                  this.progress.npcSpeechBubble = clip.text;
                  this.progress.npcSpeechAnchor = { x: 2968, y: 214 };
                  this.progress.npcSpeechTimer = clip.duration + 0.65;
                  void soundEngine.playMerchantVoice(clip.url, clip.duration);
                }
                this.scribeTurnCount += 1;
              } else {
                const candidates = BLACKSMITH_IDLE_CLIPS.map((_, i) => i).filter(
                  (i) => i !== this.lastBlacksmithIdleClip
                );
                const pickIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
                const clip = BLACKSMITH_IDLE_CLIPS[pickIdx];
                this.lastBlacksmithIdleClip = pickIdx;

                this.progress.npcSpeechBubble = clip.text;
                this.progress.npcSpeechAnchor = { x: 3098, y: 226 };
                this.progress.npcSpeechTimer = clip.duration + 0.65;
                void soundEngine.playMerchantVoice(clip.url, clip.duration);
              }

              this.plazaAmbientCooldown = 9.5 + Math.random() * 5.0;
              this.plazaNpcIdleTimer = 0;
              this.plazaNpcNearTimer = 0;
            }
          }
        } else {
          this.plazaNpcNearTimer = Math.max(0, this.plazaNpcNearTimer - dt * 1.4);
          this.plazaNpcIdleTimer = Math.max(0, this.plazaNpcIdleTimer - dt * 1.8);
          this.plazaAmbientCooldown = Math.max(1.8, Math.min(this.plazaAmbientCooldown, 4.2));
        }
      }
    }
  }

  private startDialogueClip(clipIndex: number): void {
    const reactions = [
      '[observa em silêncio]',
      '[ouve com atenção]',
      '[permanece calado]',
      '[assente em silêncio]',
    ];
    const emotions: ProtagonistEmotion[] = ['neutral', 'annoyed', 'worried', 'worried'];
    const idx = clipIndex % NPC_VOICE_CLIPS.length;
    const clip = NPC_VOICE_CLIPS[idx];
    this.progress.npcSpeechBubble = null;
    this.progress.npcSpeechTimer = 0;
    this.dialogueVoiceTimer = clip.duration / 0.94;
    this.dialogue = {
      active: true,
      speakerId: 'npc_watcher',
      speakerName: 'Figura Encapuzada',
      clipIndex: idx,
      totalClips: NPC_VOICE_CLIPS.length,
      text: clip.text,
      isSpeaking: true,
      protagonistReaction: reactions[idx % reactions.length],
      protagonistEmotion: emotions[idx % emotions.length],
    };
    this.heldKeys.clear();
    void soundEngine.playNpcVoiceClip(idx);
    this.callbacks.onDialogueChange(this.dialogue);
  }

  public advanceDialogue(): void {
    if (!this.dialogue?.active || this.dialogue.autoControlled) return;
    soundEngine.playUiClick();
    if (this.dialogue.speakerId === 'shop_books' || this.dialogue.speakerId === 'protagonist') {
      this.closeDialogue();
      return;
    }
    const nextIdx = this.dialogue.clipIndex + 1;
    if (nextIdx < NPC_VOICE_CLIPS.length) {
      this.startDialogueClip(nextIdx);
    } else {
      this.closeDialogue();
    }
  }

  public closeDialogue(): void {
    if (!this.dialogue) return;
    this.dialogue = null;
    this.dialogueVoiceTimer = 0;
    soundEngine.stopActiveVoice();
    soundEngine.stopMerchantVoice();
    soundEngine.stopStudyLockedDoorVoice();
    this.callbacks.onDialogueChange(null);
  }

  private getActiveColliders(): Rect[] {
    if (
      this.progress.currentZone === 'west_street' ||
      this.progress.currentZone === 'west_street_2' ||
      this.progress.currentZone === 'east_street' ||
      this.progress.currentZone === 'castle_bridge'
    ) {
      return [];
    }
    if (this.progress.currentZone === 'castle_courtyard') {
      return CASTLE_COURTYARD_COLLIDERS;
    }
    if (this.progress.currentZone === 'castle_hall') {
      const patrolBoxes: Rect[] = this.castleHallState.patrolGuards.map((g) => ({
        x: g.x - 10,
        y: g.y - 8,
        w: 20,
        h: 14,
      }));
      return [...CASTLE_HALL_COLLIDERS, ...patrolBoxes];
    }
    if (this.progress.currentZone === 'castle_mausoleum') {
      return getCastleMausoleumColliders(this.castleMausoleumState);
    }
    if (this.progress.currentZone === 'castle_west_corridor') {
      return getCastleWestCorridorColliders();
    }
    if (this.progress.currentZone === 'castle_throne_room') {
      return getCastleThroneRoomColliders(this.castleThroneRoomState);
    }
    if (isHouseInteriorZone(this.progress.currentZone)) {
      return getHouseInteriorColliders(this.progress.currentZone);
    }
    if (this.progress.currentZone === 'plaza') {
      const rects: Rect[] = [];
      for (const p of this.level.plazaProps) {
        const isClosingGate =
          p.kind === 'arrival_gate' && this.progress.arrivalGatePhase === 'closing';
        if (!p.solid && !isClosingGate) continue;
        rects.push(p.collider ?? { x: p.x, y: p.y, w: p.w, h: p.h });
      }
      return rects;
    }

    const rects: Rect[] = [];
    for (const w of this.level.walls) {
      rects.push({ x: w.x, y: w.y, w: w.w, h: w.h });
    }
    if (!this.progress.secretWallOpen || this.progress.secretWallOpenAmount < 0.72) {
      rects.push({ x: 372, y: 12, w: 38, h: 48 });
    }
    for (const p of this.level.props) {
      if (!p.solid) continue;
      if (p.id === 'study_door' && this.progress.doorOpen) continue;
      if (p.id === 'npc_watcher' && !this.progress.doorUnlocked) continue;
      if (p.id === 'secret_headstone' && this.progress.secretHeadstoneBroken) continue;
      rects.push(p.collider ?? { x: p.x, y: p.y, w: p.w, h: p.h });
    }
    return rects;
  }

  private moveWithCollisions(dx: number, dy: number): void {
    const colliders = this.getActiveColliders();
    const isPlaza = this.progress.currentZone === 'plaza';
    const isWestStreet = this.progress.currentZone === 'west_street';
    const isWestStreet2 = this.progress.currentZone === 'west_street_2';
    const isEastStreet = this.progress.currentZone === 'east_street';
    const isCastleBridge = this.progress.currentZone === 'castle_bridge';
    const isCastleCourtyard = this.progress.currentZone === 'castle_courtyard';
    const isCastleHall = this.progress.currentZone === 'castle_hall';
    const isCastleMausoleum = this.progress.currentZone === 'castle_mausoleum';
    const isCastleWestCorridor = this.progress.currentZone === 'castle_west_corridor';
    const isCastleThroneRoom = this.progress.currentZone === 'castle_throne_room';
    const isHouse = isHouseInteriorZone(this.progress.currentZone);
    const r =
      isCastleMausoleum || isCastleWestCorridor || isCastleThroneRoom
        ? 9
        : isPlaza ||
            isWestStreet ||
            isWestStreet2 ||
            isEastStreet ||
            isCastleBridge ||
            isCastleCourtyard ||
            isCastleHall ||
            isHouse
          ? 11
          : this.player.radius;

    this.player.x += dx;
    for (const box of colliders) {
      const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
      this.player.x = resolved.x;
      this.player.y = resolved.y;
    }

    this.player.y += dy;
    for (const box of colliders) {
      const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
      this.player.x = resolved.x;
      this.player.y = resolved.y;
    }

    if (isPlaza) {
      // Second relaxation pass eliminates corner-catching across adjacent stall colliders
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampPlazaPlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isWestStreet) {
      const clamped = clampWestStreetPlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isWestStreet2) {
      const clamped = clampWestStreet2PlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isEastStreet) {
      const clamped = clampEastStreetPlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isCastleBridge) {
      const clamped = clampCastleBridgePlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isCastleCourtyard) {
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampCastleCourtyardPlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isCastleHall) {
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampCastleHallPlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isCastleMausoleum) {
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampCastleMausoleumPlayerPosition(
        this.player.x,
        this.player.y,
        Math.sign(dx),
        Math.sign(dy),
        this.castleMausoleumState
      );
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isCastleWestCorridor) {
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampCastleWestCorridorPlayerPosition(
        this.player.x,
        this.player.y,
        this.castleWestCorridorState
      );
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isCastleThroneRoom) {
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampCastleThroneRoomPlayerPosition(this.player.x, this.player.y);
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    } else if (isHouse && isHouseInteriorZone(this.progress.currentZone)) {
      for (const box of colliders) {
        const resolved = resolveCircleRect(this.player.x, this.player.y, r, box);
        this.player.x = resolved.x;
        this.player.y = resolved.y;
      }
      const clamped = clampHouseInteriorPlayerPosition(
        this.progress.currentZone,
        this.player.x,
        this.player.y
      );
      this.player.x = clamped.x;
      this.player.y = clamped.y;
    }
  }

  private getActiveZoneInteractables(): Interactable[] {
    if (this.progress.currentZone === 'plaza') {
      return this.level.plazaInteractables;
    }
    if (this.progress.currentZone === 'west_street') {
      return [
        ...this.level.westStreetInteractables,
        ...createStreetHouseDoorInteractables('west_street'),
      ];
    }
    if (this.progress.currentZone === 'west_street_2') {
      return createStreetHouseDoorInteractables('west_street_2');
    }
    if (this.progress.currentZone === 'east_street') {
      return createStreetHouseDoorInteractables('east_street');
    }
    if (this.progress.currentZone === 'castle_hall') {
      return buildCastleHallInteractables(this.castleHallState);
    }
    if (this.progress.currentZone === 'castle_mausoleum') {
      return buildCastleMausoleumInteractables(this.castleMausoleumState);
    }
    if (this.progress.currentZone === 'castle_west_corridor') {
      return buildCastleWestCorridorInteractables(this.castleWestCorridorState);
    }
    if (this.progress.currentZone === 'castle_throne_room') {
      return buildCastleThroneRoomInteractables(this.castleThroneRoomState);
    }
    if (isHouseInteriorZone(this.progress.currentZone)) {
      return getHouseInteriorInteractables(this.progress.currentZone);
    }
    if (
      this.progress.currentZone === 'castle_bridge' ||
      this.progress.currentZone === 'castle_courtyard'
    ) {
      return [];
    }
    return this.level.interactables;
  }

  private updateNearestInteractable(): void {
    let best: Interactable | null = null;
    let bestDist = Infinity;

    if (
      this.progress.currentZone === 'plaza' ||
      this.progress.currentZone === 'west_street' ||
      this.progress.currentZone === 'west_street_2' ||
      this.progress.currentZone === 'east_street' ||
      this.progress.currentZone === 'castle_bridge' ||
      this.progress.currentZone === 'castle_courtyard' ||
      this.progress.currentZone === 'castle_hall' ||
      this.progress.currentZone === 'castle_mausoleum' ||
      this.progress.currentZone === 'castle_west_corridor' ||
      this.progress.currentZone === 'castle_throne_room' ||
      isHouseInteriorZone(this.progress.currentZone)
    ) {
      const list = this.getActiveZoneInteractables();
      for (const item of list) {
        const dist = Math.hypot(this.player.x - item.x, this.player.y - item.y);
        if (dist <= item.radius && dist < bestDist) {
          best = item;
          bestDist = dist;
        }
      }
      this.nearestInteractable = best;
      if (
        this.progress.currentZone === 'castle_west_corridor' &&
        best?.id === 'west_corridor_door_royal'
      ) {
        this.nearestSecondaryTarget = {
          id: 'royal_gate_toggle',
          triggerX: CASTLE_WEST_CORRIDOR_MAP_X + WEST_CORRIDOR_ROYAL_DOOR.centerX,
          triggerY: CASTLE_WEST_CORRIDOR_MAP_Y + WEST_CORRIDOR_ROYAL_DOOR.bottomY + 8,
          radius: 52,
          cueX: CASTLE_WEST_CORRIDOR_MAP_X + WEST_CORRIDOR_ROYAL_DOOR.centerX,
          cueY: CASTLE_WEST_CORRIDOR_MAP_Y + WEST_CORRIDOR_ROYAL_DOOR.topY + 20,
        };
      } else {
        this.nearestSecondaryTarget = null;
      }
      return;
    }

    for (const item of this.level.interactables) {
      if ((item.id === 'large_gate' || item.id === 'npc_watcher') && !this.progress.doorUnlocked) {
        continue;
      }
      if (item.id === 'study_backpack' && this.progress.hasBackpack) {
        continue;
      }
      if (item.id === 'study_tape_player' && this.progress.hasTapePlayer) {
        continue;
      }
      if (
        item.id === 'secret_headstone_interact' &&
        (!this.progress.secretWallOpen || this.progress.secretHeadstoneBroken)
      ) {
        continue;
      }
      if (
        item.id === 'secret_tape_pickup' &&
        (!this.progress.secretWallOpen || !this.progress.secretHeadstoneBroken)
      ) {
        continue;
      }
      if (
        item.kind === 'tape_pickup' &&
        item.tapeId &&
        this.progress.collectedTapes.includes(item.tapeId)
      ) {
        continue;
      }
      const dist = Math.hypot(this.player.x - item.x, this.player.y - item.y);
      if (dist <= item.radius && dist < bestDist) {
        best = item;
        bestDist = dist;
      }
    }

    this.nearestInteractable = best;

    const secondaryTargets: SecondaryInteractTarget[] = [
      {
        id: 'desk_lamp',
        triggerX: 100,
        triggerY: 136,
        radius: 34,
        cueX: 98,
        cueY: 66,
      },
      {
        id: 'tv_power',
        triggerX: 248,
        triggerY: 404,
        radius: 44,
        cueX: 248,
        cueY: 376,
      },
    ];

    let bestSecondary: SecondaryInteractTarget | null = null;
    let bestSecondaryDist = Infinity;
    for (const target of secondaryTargets) {
      const dist = Math.hypot(this.player.x - target.triggerX, this.player.y - target.triggerY);
      if (dist <= target.radius && dist < bestSecondaryDist) {
        bestSecondary = target;
        bestSecondaryDist = dist;
      }
    }
    this.nearestSecondaryTarget = bestSecondary;
  }

  /**
   * Unified primary action hook (Confirm / Interact / Doors / future combat attacks).
   */
  public triggerPrimaryAction(): void {
    this.tryInteractNearest();
  }

  public tryInteractNearest(allowFlashlightToggle = false): void {
    if (
      this.phase !== 'PLAYING' ||
      this.introCutscene.active ||
      this.progress.gateTriggered ||
      this.progress.gateFlashPhase === 'flash_in' ||
      this.dialogue?.active ||
      this.activeShop ||
      this.inventoryOpen ||
      this.tapePlayerOpen
    ) {
      return;
    }
    if (this.nearestInteractable) {
      this.interactWith(this.nearestInteractable);
      return;
    }
    if (this.hands[this.activeHandIndex]?.id === 'tape_player') {
      this.openTapePlayer();
      return;
    }
    if (
      allowFlashlightToggle &&
      this.hands[this.activeHandIndex]?.id === 'flashlight'
    ) {
      this.toggleFlashlight();
    }
  }

  public trySecondaryInteractNearest(): void {
    if (
      this.phase !== 'PLAYING' ||
      this.introCutscene.active ||
      this.progress.gateTriggered ||
      this.progress.gateFlashPhase === 'flash_in' ||
      this.dialogue?.active ||
      this.activeShop ||
      this.inventoryOpen ||
      this.tapePlayerOpen
    ) {
      return;
    }
    if (this.nearestSecondaryTarget) {
      this.secondaryInteractWith(this.nearestSecondaryTarget);
      return;
    }
    if (this.hands[this.activeHandIndex]?.id === 'tape_player') {
      this.openTapePlayer();
    }
  }

  private updateTvState(dt: number): void {
    // Animate secret sliding wall opening & headstone fracture particles
    if (this.progress.secretWallOpen && this.progress.secretWallOpenAmount < 1) {
      this.progress.secretWallOpenAmount = Math.min(
        1,
        this.progress.secretWallOpenAmount + dt / 1.85
      );
    }
    if (this.progress.secretHeadstoneBroken && this.progress.secretHeadstoneBreakTimer < 2) {
      this.progress.secretHeadstoneBreakTimer = Math.min(
        2,
        this.progress.secretHeadstoneBreakTimer + dt
      );
    }

    if (this.progress.tvLightSurgePhase === 'blackout') {
      this.progress.tvLightSurgeTimer += dt;
      if (this.progress.tvLightSurgeTimer >= TV_BLACKOUT_DURATION) {
        this.progress.tvLightSurgePhase = 'recovering';
        this.progress.tvLightSurgeTimer = 0;
        soundEngine.playPowerRestore();
      }
    } else if (this.progress.tvLightSurgePhase === 'recovering') {
      this.progress.tvLightSurgeTimer += dt;
      if (this.progress.tvLightSurgeTimer >= TV_RECOVERY_DURATION) {
        this.progress.tvLightSurgePhase = 'none';
        this.progress.tvLightSurgeTimer = 0;
      }
    } else if (this.progress.tvLightSurgePhase === 'flickering') {
      this.progress.tvLightSurgeTimer += dt;
    }

    if (!this.progress.tvOn) return;

    if (this.progress.tvMode === 'news') {
      const mediaTime = soundEngine.getTvNewsCurrentTime();
      if (mediaTime !== null && mediaTime >= this.tvPlaybackTimer) {
        this.tvPlaybackTimer = mediaTime;
      } else {
        this.tvPlaybackTimer += dt;
      }

      if (
        this.tvPlaybackTimer >= TV_NEWS_SCARE_START &&
        this.progress.tvLightSurgePhase !== 'flickering'
      ) {
        this.progress.tvLightSurgePhase = 'flickering';
        this.progress.tvLightSurgeTimer = 0;
      }

      while (
        this.tvSubtitleIndex + 1 < TV_NEWS_SUBTITLES.length &&
        this.tvPlaybackTimer >= TV_NEWS_SUBTITLES[this.tvSubtitleIndex + 1].at
      ) {
        this.tvSubtitleIndex += 1;
        const cue = TV_NEWS_SUBTITLES[this.tvSubtitleIndex];
        if (!this.dialogue?.active) {
          this.pushSubtitle(cue.text, cue.duration, cue.speaker);
        }
      }

      if (soundEngine.isTvNewsEnded() || this.tvPlaybackTimer >= TV_NEWS_DURATION + 0.15) {
        this.finishTvNewsBroadcast();
      }
      return;
    }

    if (this.progress.tvMode === 'static') {
      this.tvPlaybackTimer += dt;
      if (this.tvPlaybackTimer >= TV_STATIC_DURATION) {
        this.turnOffTv(false);
      }
    }
  }

  private openSecretStudyWall(): void {
    if (this.progress.secretWallOpen) return;
    this.progress.secretWallOpen = true;
    this.progress.secretWallOpenAmount = 0;
    soundEngine.playSecretWallSlide();
    this.shakeTimer = 1.65;
    this.shakeIntensity = 3.2;
    this.pushSubtitle('Um rangido pesado ecoa entre as estantes ao norte...', 4.2);
    this.emitHudSnapshot();
  }

  private finishTvNewsBroadcast(): void {
    if (!this.progress.tvOn || this.progress.tvMode !== 'news') return;
    this.progress.tvOn = false;
    this.progress.tvMode = 'off';
    this.progress.tvNewsCompleted = true;
    this.progress.tvLightSurgePhase = 'blackout';
    this.progress.tvLightSurgeTimer = 0;
    this.tvPlaybackTimer = 0;
    this.tvSubtitleIndex = -1;
    soundEngine.stopTvAudio();
    soundEngine.playTvToggle(false);
    soundEngine.playPowerBlackout();
    this.emitHudSnapshot();
  }

  private turnOffTv(clearSubtitle = false): void {
    const wasStatic = this.progress.tvOn && this.progress.tvMode === 'static';
    this.progress.tvOn = false;
    this.progress.tvMode = 'off';
    if (this.progress.tvLightSurgePhase === 'flickering') {
      this.progress.tvLightSurgePhase = 'none';
      this.progress.tvLightSurgeTimer = 0;
    }
    this.tvPlaybackTimer = 0;
    this.tvSubtitleIndex = -1;
    soundEngine.stopTvAudio();
    soundEngine.playTvToggle(false);
    if (clearSubtitle) {
      this.callbacks.onSubtitle(null);
    }

    if (wasStatic && this.progress.tvNewsCompleted && !this.progress.secretWallOpen) {
      this.progress.tvStaticTurnOffCount += 1;
      if (this.progress.tvStaticTurnOffCount >= 4) {
        this.openSecretStudyWall();
        return;
      } else if (this.progress.tvStaticTurnOffCount >= 2) {
        this.shakeTimer = 0.16;
        this.shakeIntensity = 1.1;
      }
    }

    this.emitHudSnapshot();
  }

  private secondaryInteractWith(target: SecondaryInteractTarget): void {
    if (target.id === 'tv_power') {
      this.orientToward(248, 404, 'talk');
      this.player.interactKind = 'talk';
      this.player.interactDuration = 0.45;
      this.player.interactAnim = 1;

      if (this.progress.tvOn) {
        this.turnOffTv(true);
        return;
      }

      this.progress.tvOn = true;
      this.tvPlaybackTimer = 0;
      this.tvSubtitleIndex = -1;
      soundEngine.playTvToggle(true);

      if (!this.progress.tvNewsCompleted) {
        this.progress.tvMode = 'news';
        soundEngine.startTvNews(() => this.finishTvNewsBroadcast());
      } else {
        this.progress.tvMode = 'static';
        soundEngine.startTvStatic(TV_STATIC_DURATION);
      }

      this.emitHudSnapshot();
      return;
    }

    if (target.id === 'desk_lamp') {
      this.orientToward(100, 100, 'talk');
      this.player.interactKind = 'talk';
      this.player.interactDuration = 0.42;
      this.player.interactAnim = 1;
      this.progress.deskLampOn = !this.progress.deskLampOn;
      soundEngine.playSwitchClick();
      this.emitHudSnapshot();
      return;
    }

    if (target.id === 'royal_gate_toggle') {
      const nextOpen = !this.castleWestCorridorState.royalGateOpen;
      this.player.facingX = 0;
      this.player.facingY = -1;
      this.player.interactKind = 'drawer';
      this.player.interactDuration = 0.36;
      this.player.interactAnim = 1;
      setWestCorridorRoyalGateOpen(this.castleWestCorridorState, nextOpen);
      if (!nextOpen) {
        const minSafeY = CASTLE_WEST_CORRIDOR_MAP_Y + WEST_CORRIDOR_MIN_LY + 2;
        if (this.player.y < minSafeY) {
          this.player.y = minSafeY;
        }
        soundEngine.playDoorClose();
      } else {
        soundEngine.playDoorUnlock();
      }
      this.emitHudSnapshot();
    }
  }

  private orientToward(targetX: number, targetY: number, kind: PlayerState['interactKind']): void {
    const dx = targetX - this.player.x;
    const dy = targetY - this.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      const wouldFaceUp = dy < 0 && Math.abs(dy) >= Math.abs(dx) * 0.75;
      if (wouldFaceUp && kind !== 'talk') {
        const sideSign = dx < -6 ? -1 : 1;
        this.player.facingX = sideSign * 0.94;
        this.player.facingY = -0.34;
      } else {
        this.player.facingX = dx / dist;
        this.player.facingY = dy / dist;
      }
    }
  }

  public selectHandSlot(index: number): void {
    if (this.phase !== 'PLAYING' || this.introCutscene.active || this.progress.gateTriggered) return;
    if (index < 0 || index >= HAND_SLOT_COUNT) return;
    if (this.activeHandIndex !== index) {
      this.activeHandIndex = index;
      if (this.hands[index]?.id === 'flashlight') {
        this.flashlightManualOff = false;
      }
      soundEngine.playUiClick();
      this.syncFlashlightState();
      this.emitHudSnapshot();
    }
  }

  public cycleHandSlot(delta: number): void {
    if (
      this.phase !== 'PLAYING' ||
      this.introCutscene.active ||
      this.progress.gateTriggered ||
      this.dialogue?.active ||
      this.inventoryOpen ||
      this.tapePlayerOpen
    ) {
      return;
    }
    const step = delta >= 0 ? 1 : -1;
    const next = (this.activeHandIndex + step + HAND_SLOT_COUNT) % HAND_SLOT_COUNT;
    this.selectHandSlot(next);
  }

  public toggleFlashlight(): void {
    if (
      this.phase !== 'PLAYING' ||
      this.introCutscene.active ||
      this.plazaArrival.active ||
      this.plazaExit.active ||
      this.isHouseTransitionBlockingInput() ||
      this.progress.gateTriggered ||
      this.dialogue?.active ||
      this.activeShop ||
      this.inventoryOpen ||
      this.tapePlayerOpen
    ) {
      return;
    }

    const activeItem = this.hands[this.activeHandIndex] ?? null;
    if (activeItem?.id === 'tape_player') {
      this.openTapePlayer();
      return;
    }
    if (activeItem?.id === 'flashlight') {
      this.flashlightManualOff = this.progress.flashlightOn;
      this.progress.flashlightOn = !this.flashlightManualOff;
      soundEngine.playSwitchClick();
      this.emitHudSnapshot();
      return;
    }

    const handIdx = this.hands.findIndex((item) => item?.id === 'flashlight');
    if (handIdx !== -1) {
      this.activeHandIndex = handIdx;
      this.flashlightManualOff = false;
      this.syncFlashlightState();
      soundEngine.playSwitchClick();
      this.emitHudSnapshot();
      return;
    }

    const bagIdx = this.bag.findIndex((item) => item?.id === 'flashlight');
    if (bagIdx !== -1) {
      const emptyHandIdx = this.hands.findIndex((slot) => slot === null);
      const targetHandIdx = emptyHandIdx !== -1 ? emptyHandIdx : this.activeHandIndex;
      const displaced = this.hands[targetHandIdx];
      this.hands[targetHandIdx] = this.bag[bagIdx];
      this.bag[bagIdx] = displaced;
      this.activeHandIndex = targetHandIdx;
      this.flashlightManualOff = false;
      this.syncFlashlightState();
      soundEngine.playSwitchClick();
      this.emitHudSnapshot();
    }
  }

  private syncFlashlightState(): void {
    const activeItem = this.hands[this.activeHandIndex] ?? null;
    this.progress.activeHandItemId = activeItem?.id ?? null;
    if (activeItem?.id !== 'flashlight') {
      this.progress.flashlightOn = false;
    } else {
      this.progress.flashlightOn = !this.flashlightManualOff;
    }
  }

  private addCollectedItem(item: InventoryItem): void {
    // Prefer the currently selected empty hand slot, otherwise fill the first open hand slot
    if (this.hands[this.activeHandIndex] === null) {
      this.hands[this.activeHandIndex] = item;
      this.syncFlashlightState();
      return;
    }

    const emptyHandIdx = this.hands.findIndex((slot) => slot === null);
    if (emptyHandIdx !== -1) {
      this.hands[emptyHandIdx] = item;
      this.syncFlashlightState();
      return;
    }

    // Overflow into unlocked backpack slots only if all 3 hand slots are full
    if (this.progress.bagCapacity > 0) {
      for (let i = 0; i < this.progress.bagCapacity; i++) {
        if (this.bag[i] === null) {
          this.bag[i] = item;
          break;
        }
      }
    }
    this.syncFlashlightState();
  }

  private consumeInventoryItem(itemId: InventoryItem['id']): boolean {
    if (
      this.hands[this.activeHandIndex]?.id === itemId &&
      !this.hands[this.activeHandIndex]?.permanent
    ) {
      this.hands[this.activeHandIndex] = null;
      this.syncFlashlightState();
      return true;
    }

    const handIdx = this.hands.findIndex((slot) => slot?.id === itemId && !slot.permanent);
    if (handIdx !== -1) {
      this.hands[handIdx] = null;
      this.syncFlashlightState();
      return true;
    }

    const bagIdx = this.bag.findIndex((slot) => slot?.id === itemId && !slot.permanent);
    if (bagIdx !== -1) {
      this.bag[bagIdx] = null;
      this.syncFlashlightState();
      return true;
    }

    return false;
  }

  public toggleInventory(): void {
    if (
      this.phase !== 'PLAYING' ||
      this.dialogue?.active ||
      this.progress.gateTriggered ||
      this.tapePlayerOpen
    ) {
      return;
    }
    this.setInventoryOpen(!this.inventoryOpen);
  }

  public setInventoryOpen(open: boolean): void {
    if (this.inventoryOpen === open) return;
    this.inventoryOpen = open;
    this.heldKeys.clear();
    soundEngine.playUiClick();
    this.emitHudSnapshot();
  }

  public setTapePlayerOpen(open: boolean): void {
    if (this.tapePlayerOpen === open) return;
    this.tapePlayerOpen = open;
    if (open) {
      this.inventoryOpen = false;
      this.heldKeys.clear();
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.emitHudSnapshot();
    }
  }

  public openTapePlayer(initialTapeId: string | null = null, autoPlay = false): void {
    if (!this.progress.hasTapePlayer) return;
    soundEngine.playTapeButtonClick('play');
    this.setTapePlayerOpen(true);
    this.callbacks.onOpenTapePlayer?.(initialTapeId, autoPlay);
  }

  /**
   * Collects a story cassette tape by ID and persists it permanently.
   * By default it does NOT auto-open the Tape Player — the player selects and plays it manually.
   */
  public collectTape(tapeId: string, options?: { autoOpen?: boolean }): boolean {
    const def = getTapeDefinition(tapeId);
    if (!def) return false;
    if (!this.progress.collectedTapes.includes(tapeId)) {
      this.progress.collectedTapes = [...this.progress.collectedTapes, tapeId];
    }
    soundEngine.playKeyPickup();
    this.emitHudSnapshot();
    if (options?.autoOpen && this.progress.hasTapePlayer) {
      this.openTapePlayer(tapeId, true);
    } else if (this.progress.hasTapePlayer) {
      this.pushSubtitle(`Fita "${def.title}" coletada. Abra o Tocador de Fita para ouvi-la.`, 4.0);
    } else {
      this.pushSubtitle(`Fita "${def.title}" guardada. Você precisa do Tocador de Fita para ouvi-la.`, 4.0);
    }
    return true;
  }

  public markTapeListened(tapeId: string): void {
    if (!tapeId) return;
    if (!this.progress.listenedTapes.includes(tapeId)) {
      this.progress.listenedTapes = [...this.progress.listenedTapes, tapeId];
      this.emitHudSnapshot();
    }
  }

  public moveInventorySlot(from: InventorySlotRef, to: InventorySlotRef): void {
    if (from.zone === to.zone && from.index === to.index) return;
    const fromArr = from.zone === 'hands' ? this.hands : this.bag;
    const toArr = to.zone === 'hands' ? this.hands : this.bag;
    if (
      from.index < 0 ||
      from.index >= fromArr.length ||
      to.index < 0 ||
      to.index >= toArr.length
    ) {
      return;
    }
    if (to.zone === 'bag' && to.index >= this.progress.bagCapacity) {
      return;
    }
    const sourceItem = fromArr[from.index];
    if (!sourceItem) return;

    const targetItem = toArr[to.index];
    toArr[to.index] = sourceItem;
    fromArr[from.index] = targetItem;

    soundEngine.playUiClick();
    this.syncFlashlightState();
    this.emitHudSnapshot();
  }

  public quickTransferSlot(from: InventorySlotRef): void {
    const fromArr = from.zone === 'hands' ? this.hands : this.bag;
    const item = fromArr[from.index];
    if (!item) return;

    if (from.zone === 'hands') {
      if (this.progress.bagCapacity <= 0) {
        return;
      }
      let emptyIdx = -1;
      for (let i = 0; i < this.progress.bagCapacity; i++) {
        if (this.bag[i] === null) {
          emptyIdx = i;
          break;
        }
      }
      if (emptyIdx === -1) {
        return;
      }
      this.bag[emptyIdx] = item;
      this.hands[from.index] = null;
    } else {
      const emptyHandIdx = this.hands.findIndex((slot) => slot === null);
      if (emptyHandIdx === -1) {
        return;
      }
      this.hands[emptyHandIdx] = item;
      this.bag[from.index] = null;
    }

    soundEngine.playUiClick();
    this.syncFlashlightState();
    this.emitHudSnapshot();
  }

  public equipBackpackSlot(ref: InventorySlotRef): void {
    const arr = ref.zone === 'hands' ? this.hands : this.bag;
    const item = arr[ref.index];
    if (!item || !item.backpackSlots) return;

    const prevBackpack = this.progress.equippedBackpack;
    this.progress.equippedBackpack = item;
    this.progress.bagCapacity = Math.min(
      MAX_BAG_SLOTS,
      Math.max(this.progress.bagCapacity, item.backpackSlots)
    );
    arr[ref.index] = prevBackpack ?? null;

    soundEngine.playFabricSearch();
    this.syncFlashlightState();
    this.emitHudSnapshot();
  }

  private awardBackpack(): void {
    this.progress.hasBackpack = true;
    const backpackItem: InventoryItem = {
      id: 'backpack_3',
      name: 'Mochila de Lona',
      description: 'Mochila resistente com fivelas de latão. Libera 3 espaços no inventário.',
      inspectDetail:
        'Tecido grosso encerado com costura reforçada e compartimento interno para até três objetos de campo.',
      backpackSlots: 3,
    };

    // Automatically equip the backpack on pickup without taking up a hand slot
    this.progress.equippedBackpack = backpackItem;
    this.progress.bagCapacity = Math.min(
      MAX_BAG_SLOTS,
      Math.max(this.progress.bagCapacity, backpackItem.backpackSlots ?? 3)
    );
    setTimeout(() => soundEngine.playKeyPickup(), 130);
  }

  private awardFlashlight(): void {
    this.progress.hasFlashlight = true;
    this.addCollectedItem({
      id: 'flashlight',
      name: 'Lanterna de Bolso',
      description:
        'Lanterna metálica com interruptor de latão. Segure em uma das mãos para iluminar.',
      inspectDetail:
        'Corpo de aço escovado riscado pelo tempo. O vidro espesso ainda preserva o filamento quente quando empunhada.',
    });
    setTimeout(() => soundEngine.playKeyPickup(), 140);
  }

  private awardTapePlayer(): void {
    if (this.progress.hasTapePlayer) return;
    this.progress.hasTapePlayer = true;
    this.addCollectedItem(createTapePlayerItem());
    soundEngine.playTapeButtonClick('play');
    setTimeout(() => soundEngine.playKeyPickup(), 110);
    this.pushSubtitle('Tocador de Fita Portátil coletado.', 3.2);
  }

  private awardKeyFromSpot(_spotId: KeySpotId): void {
    this.progress.hasKey = true;
    this.addCollectedItem({
      id: 'brass_key',
      name: 'Chave de Latão',
      description: 'Uma chave pesada de latão encontrada escondida no estudo.',
      inspectDetail:
        'Dentes duplos marcados por desgaste recente e o numeral romano "VII" gravado discretamente próximo ao aro.',
    });
    setTimeout(() => soundEngine.playKeyPickup(), 150);
  }

  private interactWith(item: Interactable): void {
    if (
      item.id === 'desk_drawer' ||
      item.id === 'desk_drawer_left' ||
      item.id === 'study_tape_player' ||
      item.kind === 'tape_pickup'
    ) {
      this.player.interactKind = 'drawer';
      this.player.interactDuration = 0.65;
    } else if (item.id === 'examine_corner_books' || item.id === 'study_backpack') {
      this.player.interactKind = 'floor_books';
      this.player.interactDuration = 0.7;
    } else if (
      item.id === 'examine_north_shelf_left' ||
      item.id === 'examine_north_shelf_right' ||
      item.id === 'examine_west_shelf' ||
      item.id === 'examine_divider_shelf'
    ) {
      this.player.interactKind = 'shelf';
      this.player.interactDuration = 0.72;
    } else if (item.id === 'examine_tv') {
      this.player.interactKind = 'tv_crouch';
      this.player.interactDuration = 1.25;
    } else {
      this.player.interactKind = 'talk';
      this.player.interactDuration = 0.62;
    }

    this.orientToward(item.x, item.y, this.player.interactKind);
    this.player.interactAnim = 1;

    switch (item.kind) {
      case 'tape_player_pickup': {
        if (!this.progress.hasTapePlayer) {
          this.awardTapePlayer();
        }
        break;
      }

      case 'tape_pickup': {
        if (item.tapeId && !this.progress.collectedTapes.includes(item.tapeId)) {
          this.collectTape(item.tapeId);
        }
        break;
      }

      case 'secret_headstone': {
        if (!this.progress.secretHeadstoneBroken) {
          this.progress.secretHeadstoneBroken = true;
          this.progress.secretHeadstoneBreakTimer = 0.001;
          soundEngine.playHeadstoneCrack();
          this.shakeTimer = 0.36;
          this.shakeIntensity = 4.2;
          this.pushSubtitle(
            'A lápide racha ao meio... algo escuro está preso entre as pedras.',
            3.8
          );
          this.emitHudSnapshot();
        }
        break;
      }

      case 'backpack_pickup': {
        if (!this.progress.hasBackpack) {
          soundEngine.playFabricSearch();
          this.awardBackpack();
        }
        break;
      }

      case 'desk_drawer_left': {
        this.progress.leftDrawerOpen = !this.progress.leftDrawerOpen;
        if (this.progress.leftDrawerOpen) {
          soundEngine.playDrawerOpen();
          if (!this.progress.leftDrawerSearched) {
            this.progress.leftDrawerSearched = true;
            if (!this.progress.hasFlashlight && this.progress.flashlightLocationId === 'desk_drawer_left') {
              this.awardFlashlight();
            }
          }
        } else {
          soundEngine.playDrawerClose();
        }
        break;
      }

      case 'desk_drawer': {
        this.progress.rightDrawerOpen = !this.progress.rightDrawerOpen;
        if (this.progress.rightDrawerOpen) {
          soundEngine.playDrawerOpen();
          if (!this.progress.drawerSearched) {
            this.progress.drawerSearched = true;
            if (!this.progress.hasFlashlight && this.progress.flashlightLocationId === 'desk_drawer') {
              this.awardFlashlight();
            } else if (
              !this.progress.hasKey &&
              !this.progress.doorUnlocked &&
              this.progress.keyLocationId === 'desk_drawer'
            ) {
              this.awardKeyFromSpot('desk_drawer');
            }
          }
        } else {
          soundEngine.playDrawerClose();
        }
        break;
      }

      case 'study_door': {
        if (this.progress.doorUnlocked) {
          this.progress.doorOpen = !this.progress.doorOpen;
          if (this.progress.doorOpen) {
            soundEngine.playDoorUnlock();
          } else {
            soundEngine.playDoorClose();
            if (Math.abs(this.player.x - 684) < 30 && this.player.y >= 210 && this.player.y <= 330) {
              this.player.x = this.player.x < 684 ? 654 : 714;
            }
          }
          break;
        }
        if (this.progress.hasKey) {
          this.consumeInventoryItem('brass_key');
          this.progress.hasKey = false;
          this.progress.doorUnlocked = true;
          this.progress.doorOpen = true;
          soundEngine.stopStudyLockedDoorVoice();
          soundEngine.playDoorUnlock();
        } else {
          this.progress.doorShakeTimer = 0.24;
          this.triggerCameraShake(0.18, 2.5);
          soundEngine.playDoorLocked();

          if (!soundEngine.isStudyLockedDoorVoicePlaying() && !this.dialogue?.active) {
            this.lockedDoorAttempts += 1;
            if (this.lockedDoorAttempts >= this.lockedDoorNextVoiceAt) {
              const gap =
                this.lockedDoorGapStep === 0
                  ? 5
                  : this.lockedDoorGapStep === 1
                    ? 3
                    : this.lockedDoorGapStep === 2
                      ? 6
                      : 6 + (this.lockedDoorGapStep - 2) * 3;
              this.lockedDoorNextVoiceAt = this.lockedDoorAttempts + gap;
              this.lockedDoorGapStep += 1;

              this.dialogueVoiceTimer = STUDY_LOCKED_DOOR_VOICE_CLIP.duration;
              this.dialogue = {
                active: true,
                speakerId: 'protagonist',
                speakerName: 'Investigador',
                clipIndex: 0,
                totalClips: 1,
                text: STUDY_LOCKED_DOOR_VOICE_CLIP.text,
                isSpeaking: true,
                protagonistReaction: '',
                protagonistEmotion: this.lockedDoorGapStep <= 1 ? 'annoyed' : 'angry',
              };
              this.heldKeys.clear();
              this.touchMoveX = 0;
              this.touchMoveY = 0;
              void soundEngine.playStudyLockedDoorVoice(() => {
                if (
                  this.dialogue?.active &&
                  this.dialogue.speakerId === 'protagonist' &&
                  this.dialogue.isSpeaking
                ) {
                  this.dialogueVoiceTimer = 0;
                  this.dialogue = { ...this.dialogue, isSpeaking: false };
                  this.callbacks.onDialogueChange(this.dialogue);
                }
              });
              this.callbacks.onDialogueChange(this.dialogue);
            }
          }
        }
        break;
      }

      case 'npc_watcher': {
        this.progress.npcSpokenOnce = true;
        this.progress.npcTalkCount += 1;
        this.startDialogueClip(0);
        break;
      }

      case 'large_gate': {
        if (this.progress.gateTriggered || this.progress.gateFlashPhase === 'flash_in') return;
        this.progress.gateTriggered = true;
        this.progress.gateTransitionTimer = 0;
        this.progress.gateFlashPhase = 'flash_in';
        this.progress.gateFlashTimer = 0;
        this.player.facingX = 0;
        this.player.facingY = -1;
        this.player.interactKind = 'drawer';
        this.player.interactDuration = 0.55;
        this.player.interactAnim = 1;
        this.triggerCameraShake(0.75, 3.6);
        soundEngine.playGateDoorOpen();
        soundEngine.playGateEncounter();
        soundEngine.playGateFlashTransition();
        this.emitHudSnapshot();
        break;
      }

      case 'plaza_shop': {
        if (
          item.id === 'shop_books' &&
          !this.progress.scribeSecretCompleted &&
          this.scribeSecretWindowTimer > 0
        ) {
          this.triggerScribeSecretReward();
          break;
        }
        this.openShop(item.id as PlazaShopId);
        break;
      }

      case 'plaza_alley': {
        if (item.id === 'plaza_alley_west') {
          this.startPlazaExitTransition('west', 'west_street');
          break;
        }
        if (item.id === 'west_street_return_plaza') {
          this.startPlazaExitTransition('east', 'plaza');
          break;
        }
        if (item.id === 'plaza_alley_east') {
          this.startPlazaExitTransition('east', 'east_street');
          break;
        }
        soundEngine.playUiClick();
        if (item.examineText) {
          this.pushSubtitle(item.examineText, 4.8);
        }
        break;
      }

      case 'house_door': {
        const houseId = getHouseIdFromDoorInteractable(item.id);
        if (houseId) {
          this.startHouseEnterTransition(houseId);
        }
        break;
      }

      case 'house_exit': {
        if (isStreetHouseId(this.progress.currentZone)) {
          this.startHouseExitTransition(this.progress.currentZone);
        }
        break;
      }

      case 'house_stairs': {
        if (isHouseInteriorZone(this.progress.currentZone)) {
          const matched = getHouseStairLinks(this.progress.currentZone).find(
            (s) => s.interactableId === item.id
          );
          this.startHouseStairTransition(this.progress.currentZone, matched?.targetHouseId);
        }
        break;
      }

      case 'castle_guard': {
        if (item.id === 'hall_stair_guard_left' || item.id === 'hall_stair_guard_right') {
          const side = item.id === 'hall_stair_guard_left' ? 'left' : 'right';
          this.triggerCastleStairGuardBlock(side, true);
          break;
        }
        const patrol = this.castleHallState.patrolGuards.find((g) => g.id === item.id);
        if (patrol) {
          const ch = this.castleHallState;
          const line =
            CASTLE_PATROL_TALK_LINES[ch.patrolLineIndex % CASTLE_PATROL_TALK_LINES.length];
          ch.patrolLineIndex = (ch.patrolLineIndex + 1) % CASTLE_PATROL_TALK_LINES.length;
          patrol.yieldTimer = 3.5;
          patrol.speechText = line;
          patrol.speechTimer = 3.6;
          soundEngine.playUiClick();
          this.pushSubtitle(line, 3.6, patrol.name);
        }
        break;
      }

      case 'castle_hall_exit': {
        const dir = item.id === 'castle_hall_exit_west' ? 'west' : 'east';
        this.triggerCastleHallWingExit(dir, true);
        break;
      }

      case 'mausoleum_exit': {
        if (!this.castleMausoleumState.playerImprisoned) {
          this.startPlazaExitTransition('west', 'castle_hall');
        }
        break;
      }

      case 'mausoleum_prisoner': {
        const prisoner = this.castleMausoleumState.prisoners.find((p) => p.id === item.id);
        if (prisoner) {
          const line = prisoner.talkLines[prisoner.talkLineIndex % prisoner.talkLines.length];
          prisoner.talkLineIndex = (prisoner.talkLineIndex + 1) % prisoner.talkLines.length;
          prisoner.depth = 0;
          prisoner.phase = 'at_bars';
          prisoner.grippingBars = true;
          prisoner.phaseTimer = 6.2;
          prisoner.rattleTimer = 0.45;
          prisoner.speechText = line;
          prisoner.speechTimer = 4.2;
          this.castleMausoleumState.ambientSpeechCooldown = Math.max(
            this.castleMausoleumState.ambientSpeechCooldown,
            7.5
          );
          soundEngine.playUiClick();
          this.pushSubtitle(line, 4.2, prisoner.name);
        }
        break;
      }

      case 'west_corridor_door': {
        this.player.facingX = 0;
        this.player.facingY = -1;
        if (isWestCorridorDoorId(item.id)) {
          const doorDef = WEST_CORRIDOR_DOORS.find((d) => d.id === item.id);
          const doorRuntime = this.castleWestCorridorState.doors[item.id];
          if (item.id === 'west_corridor_door_royal') {
            if (
              this.castleWestCorridorState.royalGateOpen &&
              this.castleWestCorridorState.royalGateOpenAmount > 0.55
            ) {
              this.startPlazaExitTransition('north', 'castle_throne_room');
            } else {
              this.player.interactAnim = 1;
              this.player.interactDuration = 0.36;
              this.player.interactKind = 'drawer';
              setWestCorridorRoyalGateOpen(this.castleWestCorridorState, true);
              soundEngine.playDoorUnlock();
            }
          } else if (doorRuntime && !doorRuntime.unlocked) {
            // Diegetic locked-door rattle animation + metallic latch sound only (NO dialogue box!)
            this.player.interactAnim = 1;
            this.player.interactDuration = 0.34;
            this.player.interactKind = 'drawer';
            triggerWestCorridorDoorRattle(this.castleWestCorridorState, item.id);
            soundEngine.playCastleDoorLockedRattle(Boolean(doorDef?.isRoyalDouble));
          } else if (doorRuntime?.unlocked) {
            soundEngine.playDoorUnlock();
          }
        }
        break;
      }

      case 'west_corridor_exit': {
        this.startPlazaExitTransition('east', 'castle_hall');
        break;
      }

      case 'throne_king': {
        this.player.facingX = 0;
        this.player.facingY = -1;
        const tr = this.castleThroneRoomState;
        const line = THRONE_KING_LINES[tr.kingLineIndex % THRONE_KING_LINES.length];
        tr.kingLineIndex = (tr.kingLineIndex + 1) % THRONE_KING_LINES.length;
        tr.kingSpeechText = line;
        tr.kingSpeechTimer = 4.6;
        soundEngine.playUiClick();
        this.pushSubtitle(line, 4.6, 'Rei');
        break;
      }

      case 'throne_champion': {
        this.orientToward(item.x, item.y, 'talk');
        const tr = this.castleThroneRoomState;
        const line = THRONE_CHAMPION_LINES[tr.championLineIndex % THRONE_CHAMPION_LINES.length];
        tr.championLineIndex = (tr.championLineIndex + 1) % THRONE_CHAMPION_LINES.length;
        tr.championSpeechText = line;
        tr.championSpeechTimer = 4.2;
        soundEngine.playUiClick();
        this.pushSubtitle(line, 4.2, THRONE_CHAMPION_NAME);
        break;
      }

      case 'throne_prince': {
        this.orientToward(item.x, item.y, 'talk');
        const tr = this.castleThroneRoomState;
        const line = THRONE_PRINCE_LINES[tr.princeLineIndex % THRONE_PRINCE_LINES.length];
        tr.princeLineIndex = (tr.princeLineIndex + 1) % THRONE_PRINCE_LINES.length;
        tr.princeSpeechText = line;
        tr.princeSpeechTimer = 4.4;
        soundEngine.playUiClick();
        this.pushSubtitle(line, 4.4, THRONE_PRINCE_NAME);
        break;
      }

      case 'throne_guard': {
        const guard = THRONE_ROOM_GUARDS.find((g) => g.id === item.id);
        this.orientToward(item.x, item.y, 'talk');
        const tr = this.castleThroneRoomState;
        const line = THRONE_GUARD_LINES[tr.guardLineIndex % THRONE_GUARD_LINES.length];
        tr.guardLineIndex = (tr.guardLineIndex + 1) % THRONE_GUARD_LINES.length;
        tr.activeGuardSpeakerId = item.id;
        tr.guardSpeechText = line;
        tr.guardSpeechTimer = 3.6;
        soundEngine.playUiClick();
        this.pushSubtitle(line, 3.6, guard?.name ?? 'Guarda Real');
        break;
      }

      case 'throne_room_exit': {
        this.startPlazaExitTransition('south', 'castle_west_corridor');
        break;
      }

      case 'plaza_fountain':
      case 'plaza_overlook':
      case 'plaza_gateway': {
        soundEngine.playUiClick();
        if (item.examineText) {
          this.pushSubtitle(item.examineText, 4.8);
        }
        break;
      }

      case 'examine': {
        if (item.id === 'examine_corner_books') {
          soundEngine.playBooksInspect();
        } else if (
          item.id === 'examine_north_shelf_left' ||
          item.id === 'examine_north_shelf_right' ||
          item.id === 'examine_west_shelf' ||
          item.id === 'examine_divider_shelf'
        ) {
          soundEngine.playShelfSearch();
        } else if (item.id === 'examine_tv') {
          soundEngine.playFabricSearch();
        } else {
          soundEngine.playBooksInspect();
        }

        if (
          !this.progress.hasKey &&
          !this.progress.doorUnlocked &&
          item.id === this.progress.keyLocationId
        ) {
          this.awardKeyFromSpot(item.id as KeySpotId);
        }
        break;
      }
    }

    this.emitHudSnapshot();
  }

  private addGuaranteedStoryItem(item: InventoryItem): void {
    const emptyHandIdx = this.hands.findIndex((slot) => slot === null);
    if (emptyHandIdx !== -1) {
      this.hands[emptyHandIdx] = item;
      this.syncFlashlightState();
      return;
    }

    if (this.progress.bagCapacity <= 0) {
      this.progress.bagCapacity = 1;
    }

    for (let i = 0; i < this.progress.bagCapacity; i++) {
      if (this.bag[i] === null) {
        this.bag[i] = item;
        this.syncFlashlightState();
        return;
      }
    }

    if (this.progress.bagCapacity < MAX_BAG_SLOTS) {
      this.bag[this.progress.bagCapacity] = item;
      this.progress.bagCapacity += 1;
    } else {
      this.bag[MAX_BAG_SLOTS - 1] = item;
    }
    this.syncFlashlightState();
  }

  private triggerScribeSecretReward(): void {
    this.progress.scribeSecretCompleted = true;
    this.scribeSecretWindowTimer = 0;
    this.progress.visitedShops.add('shop_books');
    this.progress.npcSpeechBubble = null;
    this.progress.npcSpeechTimer = 0;
    this.progress.npcSpeechAnchor = null;
    soundEngine.stopMerchantVoice();
    void loadScribePortraitFrames();

    const code = this.progress.secretRoomCode;
    this.addGuaranteedStoryItem({
      id: 'secret_code_note',
      name: 'Pergaminho da Sala Secreta',
      description: `Folha rasgada entregue pelo Escriba Otávio com o código da sala secreta: ${code}.`,
      inspectDetail: `Um pedaço antigo de pergaminho rasgado às pressas. Em tinta nanquim vê-se o código da sala secreta do rei: ${code}.`,
      secretCode: code,
    });
    setTimeout(() => soundEngine.playKeyPickup(), 180);

    const clip = SCRIBE_SECRET_REVEAL_CLIP;
    this.dialogueVoiceTimer = clip.duration;
    this.dialogue = {
      active: true,
      speakerId: 'shop_books',
      speakerName: 'Escriba Otávio',
      clipIndex: 0,
      totalClips: 1,
      text: clip.text,
      isSpeaking: true,
      protagonistReaction: '[guarda o pergaminho em silêncio]',
      protagonistEmotion: 'worried',
    };
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    void soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
      if (
        this.dialogue?.active &&
        this.dialogue.speakerId === 'shop_books' &&
        this.dialogue.isSpeaking
      ) {
        this.dialogueVoiceTimer = 0;
        this.dialogue = { ...this.dialogue, isSpeaking: false };
        this.callbacks.onDialogueChange(this.dialogue);
      }
    });
    this.callbacks.onDialogueChange(this.dialogue);
  }

  private openShop(shopId: PlazaShopId): void {
    const shop = PLAZA_SHOPS[shopId];
    if (!shop) return;
    this.progress.visitedShops.add(shopId);
    this.progress.npcSpeechBubble = null;
    this.progress.npcSpeechTimer = 0;
    this.progress.npcSpeechAnchor = null;
    soundEngine.stopMerchantVoice();
    this.heldKeys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    soundEngine.playShopChime();
    if (shopId === 'shop_blacksmith') {
      void loadBlacksmithPortraitFrames();
    } else if (shopId === 'shop_books') {
      void loadScribePortraitFrames();
    }
    const greetingClip =
      shopId === 'shop_blacksmith'
        ? BLACKSMITH_GREETING_CLIP
        : shopId === 'shop_books'
          ? SCRIBE_GREETING_CLIP
          : null;
    const greetingDur = greetingClip ? greetingClip.duration : 2.3;
    this.shopSpeechTimer = greetingDur;
    this.shopSpeechCounter += 1;
    const token = this.shopSpeechCounter;
    this.activeShop = {
      shop,
      coins: this.progress.plazaCoins,
      purchasedIds: Array.from(this.progress.purchasedWares),
      merchantNote: null,
      isSpeaking: true,
      speechDuration: greetingDur,
      speechToken: token,
    };
    if (greetingClip) {
      void soundEngine.playMerchantVoice(
        greetingClip.url,
        greetingClip.duration,
        () => {
          if (this.activeShop && this.activeShop.speechToken === token && this.activeShop.isSpeaking) {
            this.shopSpeechTimer = 0;
            this.activeShop = { ...this.activeShop, isSpeaking: false };
            this.callbacks.onActiveShopChange?.(this.activeShop);
          }
        }
      );
    }
    this.callbacks.onActiveShopChange?.(this.activeShop);
    this.emitHudSnapshot();
  }

  public buyShopWare(wareId: string): void {
    if (!this.activeShop) return;
    const ware = this.activeShop.shop.wares.find((w) => w.id === wareId);
    if (!ware) return;

    const isVoicedMerchant =
      this.activeShop.shop.id === 'shop_blacksmith' || this.activeShop.shop.id === 'shop_books';

    if (this.progress.purchasedWares.has(ware.id)) {
      this.shopSpeechCounter += 1;
      this.shopSpeechTimer = isVoicedMerchant ? 0 : 1.6;
      this.activeShop = {
        ...this.activeShop,
        merchantNote: 'Você já adquiriu este artigo hoje.',
        isSpeaking: !isVoicedMerchant,
        speechDuration: this.shopSpeechTimer,
        speechToken: this.shopSpeechCounter,
      };
      this.callbacks.onActiveShopChange?.(this.activeShop);
      return;
    }

    if (this.progress.plazaCoins < ware.price) {
      soundEngine.playDoorLocked();
      this.shopSpeechCounter += 1;
      this.shopSpeechTimer = isVoicedMerchant ? 0 : 1.6;
      this.activeShop = {
        ...this.activeShop,
        merchantNote: 'Moedas insuficientes na sua algibeira.',
        isSpeaking: !isVoicedMerchant,
        speechDuration: this.shopSpeechTimer,
        speechToken: this.shopSpeechCounter,
      };
      this.callbacks.onActiveShopChange?.(this.activeShop);
      return;
    }

    this.progress.plazaCoins -= ware.price;
    this.progress.purchasedWares.add(ware.id);
    soundEngine.playCoinChime();

    this.shopSpeechCounter += 1;
    const token = this.shopSpeechCounter;

    if (this.activeShop.shop.id === 'shop_blacksmith') {
      const candidates = BLACKSMITH_PURCHASE_CLIPS.map((_, i) => i).filter(
        (i) => i !== this.lastBlacksmithPurchaseClip
      );
      const pickIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
      const clip = BLACKSMITH_PURCHASE_CLIPS[pickIdx];
      this.lastBlacksmithPurchaseClip = pickIdx;
      this.shopSpeechTimer = clip.duration;
      this.activeShop = {
        ...this.activeShop,
        coins: this.progress.plazaCoins,
        purchasedIds: Array.from(this.progress.purchasedWares),
        merchantNote: clip.text,
        isSpeaking: true,
        speechDuration: clip.duration,
        speechToken: token,
      };
      void soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
        if (this.activeShop && this.activeShop.speechToken === token && this.activeShop.isSpeaking) {
          this.shopSpeechTimer = 0;
          this.activeShop = { ...this.activeShop, isSpeaking: false };
          this.callbacks.onActiveShopChange?.(this.activeShop);
        }
      });
    } else if (this.activeShop.shop.id === 'shop_books') {
      const candidates = SCRIBE_PURCHASE_CLIPS.map((_, i) => i).filter(
        (i) => i !== this.lastScribePurchaseClip
      );
      const pickIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
      const clip = SCRIBE_PURCHASE_CLIPS[pickIdx];
      this.lastScribePurchaseClip = pickIdx;
      this.shopSpeechTimer = clip.duration;
      this.activeShop = {
        ...this.activeShop,
        coins: this.progress.plazaCoins,
        purchasedIds: Array.from(this.progress.purchasedWares),
        merchantNote: clip.text,
        isSpeaking: true,
        speechDuration: clip.duration,
        speechToken: token,
      };
      void soundEngine.playMerchantVoice(clip.url, clip.duration, () => {
        if (this.activeShop && this.activeShop.speechToken === token && this.activeShop.isSpeaking) {
          this.shopSpeechTimer = 0;
          this.activeShop = { ...this.activeShop, isSpeaking: false };
          this.callbacks.onActiveShopChange?.(this.activeShop);
        }
      });
    } else {
      this.shopSpeechTimer = 2.25;
      this.activeShop = {
        ...this.activeShop,
        coins: this.progress.plazaCoins,
        purchasedIds: Array.from(this.progress.purchasedWares),
        merchantNote: ware.reaction,
        isSpeaking: true,
        speechDuration: 2.25,
        speechToken: token,
      };
    }

    this.callbacks.onActiveShopChange?.(this.activeShop);
    this.emitHudSnapshot();
  }

  public closeShop(silent = false): void {
    if (!this.activeShop) return;
    this.activeShop = null;
    this.shopSpeechTimer = 0;
    soundEngine.stopMerchantVoice();
    if (!silent) {
      soundEngine.playUiClick();
    }
    this.callbacks.onActiveShopChange?.(null);
    this.emitHudSnapshot();
  }

  private triggerCameraShake(duration: number, intensity: number): void {
    this.shakeTimer = duration;
    this.shakeIntensity = intensity;
  }

  private getObjectiveText(): string {
    if (this.progress.gateTriggered || this.progress.gateFlashPhase === 'flash_in') {
      return 'Limiar alcançado';
    }
    if (this.progress.currentZone === 'plaza') {
      return 'Explore a Praça do Mercado, converse nas barracas e observe os becos ao redor';
    }
    if (
      this.progress.currentZone === 'west_street' ||
      this.progress.currentZone === 'west_street_2'
    ) {
      return 'Explore a rua medieval da ala oeste ou siga em direção à ponte do castelo';
    }
    if (this.progress.currentZone === 'east_street') {
      return 'Explore a rua medieval da ala leste além da Praça do Mercado';
    }
    if (this.progress.currentZone === 'castle_bridge') {
      return 'Atravesse a ponte sobre o fosso e entre pelo portão do castelo';
    }
    if (this.progress.currentZone === 'castle_courtyard') {
      return 'Explore o pátio de treinamento da guarda real dentro do castelo';
    }
    if (this.progress.currentZone === 'castle_hall') {
      return 'Explore o Salão Principal do castelo sob os olhos da Guarda Real';
    }
    if (this.progress.currentZone === 'castle_mausoleum') {
      if (this.castleMausoleumState.playerImprisoned) {
        return 'Você foi trancado em uma cela do calabouço do castelo';
      }
      return 'Explore o Mausoléu do Castelo abaixo da Ala Leste';
    }
    if (this.progress.currentZone === 'castle_west_corridor') {
      return 'Explore o Corredor Oeste do Castelo';
    }
    if (this.progress.currentZone === 'castle_throne_room') {
      return 'Apresente-se diante do Rei na Sala do Trono';
    }
    if (isHouseInteriorZone(this.progress.currentZone)) {
      return HOUSE_INTERIOR_DEFS[this.progress.currentZone].subtitle;
    }
    if (!this.progress.doorUnlocked && !this.progress.hasKey) {
      return 'Procure a chave escondida no estudo';
    }
    if (!this.progress.doorUnlocked) return 'Destranque a porta do estudo';
    if (this.progress.currentZone === 'study') return 'Atravesse a porta para o corredor';
    return 'Siga pelo corredor até o grande portão';
  }

  private emitHudSnapshot(): void {
    const zoneName =
      this.progress.currentZone === 'study'
        ? 'Estudo Fechado'
        : this.progress.currentZone === 'corridor'
          ? 'Corredor Sombrio'
          : this.progress.currentZone === 'west_street'
            ? 'Rua Medieval'
            : this.progress.currentZone === 'west_street_2'
              ? 'Rua Medieval — Curva'
              : this.progress.currentZone === 'east_street'
                ? 'Rua Medieval — Ala Leste'
                : this.progress.currentZone === 'castle_bridge'
                  ? 'Ponte do Castelo'
                  : this.progress.currentZone === 'castle_courtyard'
                    ? 'Pátio de Treinamento'
                    : this.progress.currentZone === 'castle_hall'
                      ? 'Salão Principal do Castelo'
                      : this.progress.currentZone === 'castle_mausoleum'
                        ? 'Mausoléu do Castelo'
                        : this.progress.currentZone === 'castle_west_corridor'
                          ? 'Corredor Oeste do Castelo'
                          : this.progress.currentZone === 'castle_throne_room'
                            ? 'Sala do Rei'
                            : isHouseInteriorZone(this.progress.currentZone)
                              ? HOUSE_INTERIOR_DEFS[this.progress.currentZone].title
                              : 'Praça do Mercado';
    const objectiveText = this.getObjectiveText();
    const nearestId = this.nearestInteractable?.id ?? null;

    const handsSig = this.hands.map((i) => i?.id ?? '-').join(',');
    const bagSig = this.bag.map((i) => i?.id ?? '-').join(',');
    const bpSig = this.progress.equippedBackpack?.id ?? 'none';
    const cutsceneActive =
      this.introCutscene.active ||
      this.plazaArrival.active ||
      this.plazaExit.active ||
      this.westStreetCapture.active ||
      this.dungeonCaptain.active ||
      this.isHouseTransitionBlockingInput() ||
      this.progress.gateTriggered ||
      this.progress.gateFlashPhase === 'flash_in';
    const showPresentDayTitle =
      this.introCutscene.active &&
      this.introCutscene.timer >= 0.45 &&
      this.introCutscene.timer < 3.15;
    const hasPrimaryTarget = this.nearestInteractable !== null;
    const hasSecondaryTarget = this.nearestSecondaryTarget !== null;
    const tapesSig = `${this.progress.collectedTapes.join(',')}#${this.progress.listenedTapes.join(',')}`;
    const sig = `${this.progress.currentZone}|${this.progress.plazaCoins}|${zoneName}|${objectiveText}|${handsSig}|${this.activeHandIndex}|${bagSig}|${bpSig}|${this.progress.bagCapacity}|${this.progress.hasTapePlayer}|${tapesSig}|${this.inventoryOpen}|${this.progress.flashlightOn}|${nearestId}|${hasPrimaryTarget}|${hasSecondaryTarget}|${cutsceneActive}|${showPresentDayTitle}`;
    if (sig === this.lastHudSignature) return;
    this.lastHudSignature = sig;

    this.callbacks.onHudUpdate({
      zoneName,
      objectiveText,
      currentZone: this.progress.currentZone,
      plazaCoins: this.progress.plazaCoins,
      hands: [...this.hands],
      bag: [...this.bag],
      activeHandIndex: this.activeHandIndex,
      bagCapacity: this.progress.bagCapacity,
      equippedBackpack: this.progress.equippedBackpack,
      hasTapePlayer: this.progress.hasTapePlayer,
      collectedTapes: [...this.progress.collectedTapes],
      listenedTapes: [...this.progress.listenedTapes],
      inventoryOpen: this.inventoryOpen,
      flashlightOn: this.progress.flashlightOn,
      nearestId,
      hasPrimaryTarget,
      hasSecondaryTarget,
      cutsceneActive,
      showPresentDayTitle,
    });
  }

  private pushSubtitle(text: string, duration: number, speaker?: string): void {
    this.messageCounter += 1;
    this.callbacks.onSubtitle({
      id: this.messageCounter,
      speaker,
      text,
      duration,
    });
  }

  private render(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.floor(rect.width * dpr));
    const targetH = Math.max(1, Math.floor(rect.height * dpr));

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const minDim = Math.min(rect.width, rect.height);
    const isPlaza =
      this.progress.currentZone === 'plaza' ||
      this.progress.currentZone === 'west_street' ||
      this.progress.currentZone === 'west_street_2' ||
      this.progress.currentZone === 'east_street' ||
      this.progress.currentZone === 'castle_bridge' ||
      this.progress.currentZone === 'castle_courtyard' ||
      this.progress.currentZone === 'castle_hall' ||
      this.progress.currentZone === 'castle_mausoleum' ||
      this.progress.currentZone === 'castle_west_corridor' ||
      this.progress.currentZone === 'castle_throne_room' ||
      isHouseInteriorZone(this.progress.currentZone);
    const minPlazaCoverZoom = Math.max(rect.width / PLAZA_MAP_W, rect.height / PLAZA_MAP_H);
    const isMausoleum = this.progress.currentZone === 'castle_mausoleum';
    const minMausoleumCoverZoom = Math.max(
      rect.width / CASTLE_MAUSOLEUM_MAP_W,
      rect.height / CASTLE_MAUSOLEUM_MAP_H
    );
    const isWestCorridor = this.progress.currentZone === 'castle_west_corridor';
    const minWestCorridorCoverZoom = Math.max(
      rect.width / CASTLE_WEST_CORRIDOR_MAP_W,
      rect.height / CASTLE_WEST_CORRIDOR_MAP_H
    );
    const isThroneRoom = this.progress.currentZone === 'castle_throne_room';
    const minThroneRoomCoverZoom = Math.max(
      rect.width / CASTLE_THRONE_ROOM_MAP_W,
      rect.height / CASTLE_THRONE_ROOM_MAP_H
    );
    // Keep locked 16:9 cover zoom across Plaza, Streets, Bridge, Courtyard, Hall, Mausoleum, West Corridor, Throne Room, and Houses
    const baseZoom = isMausoleum
      ? minMausoleumCoverZoom
      : isWestCorridor
        ? minWestCorridorCoverZoom
        : isThroneRoom
          ? minThroneRoomCoverZoom
          : isPlaza
            ? Math.max(minPlazaCoverZoom, Math.min(1.42, (minDim / 540) * 1.18))
            : Math.max(1.05, Math.min(1.55, minDim / 520));
    let zoomBoost = 1;
    if (this.introCutscene.active && !isPlaza) {
      if (this.introCutscene.timer < INTRO_STARTLE_END) {
        zoomBoost = 1.18;
      } else {
        const t = Math.min(
          1,
          (this.introCutscene.timer - INTRO_STARTLE_END) /
            (INTRO_TOTAL_DURATION - INTRO_STARTLE_END)
        );
        const s = t * t * (3 - 2 * t);
        zoomBoost = 1.18 - 0.18 * s;
      }
    }
    this.zoom = baseZoom * zoomBoost;

    let wallVisibilityPoly: Vec2[] = [];
    let interiorVisibilityPoly: Vec2[] = [];

    if (!isPlaza) {
      const wallSegments: Segment[] = [...this.level.wallSightSegments];
      if (!this.progress.doorOpen && this.progress.doorOpenAmount < 0.2) {
        wallSegments.push(this.level.doorSightSegment);
      }
      if (!this.progress.secretWallOpen || this.progress.secretWallOpenAmount < 0.12) {
        wallSegments.push(this.level.secretWallSightSegment);
      }
      const allSegments: Segment[] = [...wallSegments, ...this.level.propSightSegments];

      const origin = { x: this.player.x, y: this.player.y - 6 };
      wallVisibilityPoly = computeVisibilityPolygon(origin, wallSegments, 620);
      interiorVisibilityPoly = computeVisibilityPolygon(origin, allSegments, 620);
    }

    const shakeX =
      this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeIntensity : 0;
    const shakeY =
      this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeIntensity : 0;

    this.ctx.save();
    this.ctx.scale(dpr, dpr);

    renderScene({
      ctx: this.ctx,
      lightCanvas: this.lightCanvas,
      lightCtx: this.lightCtx,
      shadowCanvas: this.shadowCanvas,
      shadowCtx: this.shadowCtx,
      width: rect.width,
      height: rect.height,
      cameraX: this.cameraX + shakeX,
      cameraY: this.cameraY + shakeY,
      zoom: this.zoom,
      time: this.elapsedTime,
      level: this.level,
      player: this.player,
      progress: this.progress,
      wallVisibilityPoly,
      interiorVisibilityPoly,
      nearestInteractable:
        this.introCutscene.active ||
        this.plazaArrival.active ||
        this.plazaExit.active ||
        this.westStreetCapture.active ||
        this.dungeonCaptain.active ||
        this.isHouseTransitionBlockingInput() ||
        this.progress.gateFlashPhase === 'flash_in'
          ? null
          : this.nearestInteractable,
      nearestSecondaryTarget:
        this.introCutscene.active || isPlaza ? null : this.nearestSecondaryTarget,
      dustMotes: this.dustMotes,
      plazaNpcs: this.plazaNpcs,
      activeShopId: this.activeShop?.shop.id ?? null,
      introCutscene: this.introCutscene,
      plazaArrival: this.plazaArrival,
      plazaExit: this.plazaExit,
      westStreetCapture: this.westStreetCapture,
      dungeonCaptain: this.dungeonCaptain,
      houseTransition: this.houseTransition,
      castleHallState: this.castleHallState,
      castleMausoleumState: this.castleMausoleumState,
      castleWestCorridorState: this.castleWestCorridorState,
      castleThroneRoomState: this.castleThroneRoomState,
      keyBindings: this.keyBindings,
    });

    this.ctx.restore();
  }
}

function resolveCircleRect(cx: number, cy: number, r: number, rect: Rect): Vec2 {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));

  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= r * r) {
    return { x: cx, y: cy };
  }

  if (distSq > 1e-6) {
    const dist = Math.sqrt(distSq);
    const overlap = r - dist;
    return {
      x: cx + (dx / dist) * overlap,
      y: cy + (dy / dist) * overlap,
    };
  }

  const leftPen = cx - rect.x;
  const rightPen = rect.x + rect.w - cx;
  const topPen = cy - rect.y;
  const botPen = rect.y + rect.h - cy;
  const minPen = Math.min(leftPen, rightPen, topPen, botPen);

  if (minPen === leftPen) return { x: rect.x - r, y: cy };
  if (minPen === rightPen) return { x: rect.x + rect.w + r, y: cy };
  if (minPen === topPen) return { x: cx, y: rect.y - r };
  return { x: cx, y: rect.y + rect.h + r };
}
