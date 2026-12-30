export interface VoiceClipSpec {
  start: number;
  duration: number;
  text: string;
}

export const NPC_VOICE_CLIPS: VoiceClipSpec[] = [
  {
    start: 0.68,
    duration: 2.55,
    text: 'Ei, garoto. Tome cuidado.',
  },
  {
    start: 4.08,
    duration: 4.82,
    text: 'As coisas depois desse portão... vão ficar diferentes.',
  },
  {
    start: 10.32,
    duration: 3.46,
    text: 'Um amigo meu foi pra lá... e nunca mais voltou.',
  },
  {
    start: 15.1,
    duration: 3.85,
    text: 'Tenho medo de continuar aqui dentro.',
  },
];

const USER_VOICE_URL = '/assets/aistudio/Grava__o_97704bb7.m4a';
const WAKE_AUDIO_URL = '/assets/aistudio/1127__1__45f89282.MP3';
const TV_NEWS_AUDIO_URL = '/assets/aistudio/tv_fa2ac788.MP3';
const ABANDONED_MANOR_MUSIC_URL = '/assets/aistudio/som_da_casa_abandonada_d6dcabf8.mpeg';

export const STUDY_LOCKED_DOOR_VOICE_CLIP = {
  url: '/assets/aistudio/Porta_sema_chave_bdbc265a.m4a',
  start: 1.62,
  duration: 3.45,
  text: 'Droga... tá trancada. Preciso encontrar a chave.',
} as const;

export interface MerchantVoiceClip {
  url: string;
  duration: number;
  text: string;
}

export const BLACKSMITH_IDLE_CLIPS: MerchantVoiceClip[] = [
  {
    url: '/assets/aistudio/Que_tal_a_gente_fazer_uma_espada_09a954c9.mp3',
    duration: 6.27,
    text: 'Que tal a gente fazer uma espada? Mas avisa antes se for pra cortar coisa dura... Hahaha!',
  },
  {
    url: '/assets/aistudio/Se_for_pra_encarar_c2841341.mp3',
    duration: 3.97,
    text: 'Se for pra encarar o que anda por aí, melhor vir bem armado.',
  },
  {
    url: '/assets/aistudio/Antigamente_essa_oficina_n_o_ficava_t_o_silenciosa_46b46835.mp3',
    duration: 4.05,
    text: 'Antigamente essa oficina não ficava tão silenciosa assim.',
  },
  {
    url: '/assets/aistudio/aqui_t__no_precinho_9bbc54ec.mp3',
    duration: 4.21,
    text: 'Opa! Aqui tá no precinho, meu jovem. Dá uma olhada sem compromisso.',
  },
];

export const BLACKSMITH_GREETING_CLIP: MerchantVoiceClip = {
  url: '/assets/aistudio/Opa_como_posso_te_ajudar_hoje_aac2fd12.mp3',
  duration: 2.27,
  text: 'Opa, como é que eu posso te ajudar hoje?',
};

export const BLACKSMITH_PURCHASE_CLIPS: MerchantVoiceClip[] = [
  {
    url: '/assets/aistudio/_tima_compra__voc__n_o_vai_se_arrepender._c49573f1.mp3',
    duration: 3.0,
    text: 'Ótima compra! Você não vai se arrepender.',
  },
  {
    url: '/assets/aistudio/Excelente._d1548b8a.mp3',
    duration: 4.68,
    text: 'Excelente! Que isso te sirva bem mais do que serviu aqui na bancada.',
  },
];

export const SCRIBE_GREETING_CLIP: MerchantVoiceClip = {
  url: '/assets/aistudio/apresenta__o_abd64ce3.mp3',
  duration: 6.43,
  text: 'Pois não, viajante. Aproxima-se. Tenho comigo registros que não se acham fácil por aí.',
};

export const SCRIBE_IDLE_CLIPS: MerchantVoiceClip[] = [
  {
    url: '/assets/aistudio/Esse_mapa___bom..._4bbae3a9.mp3',
    duration: 7.47,
    text: 'Esse mapa é bom, mas segue o traço com atenção. Nem tudo que tá marcado aí quer ser encontrado.',
  },
  {
    url: '/assets/aistudio/Tinta_fresca__mapa_dobrado_ba4f46ed.mp3',
    duration: 6.03,
    text: 'Tinta fresca, mapa dobrado, e uns relatos que tiram o sono. Quer dar uma olhada?',
  },
  {
    url: '/assets/aistudio/Uma_boa_hist_ria_3a349473.mp3',
    duration: 5.33,
    text: 'Uma boa história custa menos que uma espada, e às vezes salva mais.',
  },
];

export const SCRIBE_PURCHASE_CLIPS: MerchantVoiceClip[] = [
  {
    url: '/assets/aistudio/Boa_troca._5285bc5c.mp3',
    duration: 4.68,
    text: 'Boa troca. Que isso te leve aonde você precisa ir, rapaz.',
  },
  {
    url: '/assets/aistudio/Fechado_ent_o_ef923e00.mp3',
    duration: 3.24,
    text: 'Fechado então. Espero que isso te sirva bem.',
  },
];

export const SCRIBE_SECRET_WHISPER_CLIP: MerchantVoiceClip = {
  url: '/assets/aistudio/fala_secreta_29a0e9bd.mp3',
  duration: 6.92,
  text: 'Ei, você aí! Não passa reto não. Acabei de pôr no papel algo que ninguém devia saber.',
};

export const SCRIBE_SECRET_REVEAL_CLIP: MerchantVoiceClip = {
  url: '/assets/aistudio/codigo_da_sala_secreta_86e07624.mp3',
  duration: 14.29,
  text: 'Eu acabei ouvindo os guardas dizendo sobre a nova sala secreta do rei. Parece que para entrar ela precisa de um código. Eu consegui esse código e eu vou te passar. Dá uma olhada lá e depois me conta o que tem lá dentro.',
};

export interface KnightCaptureVoiceClip {
  url: string;
  duration: number;
  speakerId: 'knight_captain' | 'knight_young';
  speakerName: string;
  text: string;
}

export const KNIGHT_CAPTURE_CLIPS: KnightCaptureVoiceClip[] = [
  {
    url: '/assets/aistudio/guarda_1_fala1_070eb138.mp3',
    duration: 7.89,
    speakerId: 'knight_captain',
    speakerName: 'Capitão da Guarda',
    text: 'Alto lá, forasteiro! Declara teu nome e teu intento. Essas vestes não são de mercador nem de romeiro.',
  },
  {
    url: '/assets/aistudio/guarda2_fala1_843ba2f5.mp3',
    duration: 8.36,
    speakerId: 'knight_young',
    speakerName: 'Cavaleiro Jovem',
    text: 'Meu senhor, veja! Há rumor de espiões do reino além-rio. Esse passo contido e esse olhar esquivo não me cheiram a boa-fé.',
  },
  {
    url: '/assets/aistudio/guarda1_fala2_a8ccbce0.mp3',
    duration: 7.47,
    speakerId: 'knight_captain',
    speakerName: 'Capitão da Guarda',
    text: 'Basta! Guardas, capturem ele e levem-no ao calabouço! Vamos descobrir de onde veio e o que faz aqui.',
  },
];

export type DungeonDialogueClipKey =
  | 'intro'
  | 'lucas_cautious'
  | 'captain_cautious'
  | 'lucas_rude'
  | 'captain_rude'
  | 'captain_castle_name'
  | 'lucas_story'
  | 'lucas_doubt'
  | 'captain_interrupt'
  | 'captain_summon';

export interface DungeonDialogueClip {
  key: DungeonDialogueClipKey;
  url: string;
  duration: number;
  speakerId: 'royal_commander' | 'protagonist';
  speakerName: string;
  text: string;
}

export const DUNGEON_CAPTAIN_CLIPS: Record<DungeonDialogueClipKey, DungeonDialogueClip> = {
  intro: {
    key: 'intro',
    url: '/assets/aistudio/Primera_fala_co_capitao_dos_gardas__1_5673422f.mp3',
    duration: 12.51,
    speakerId: 'royal_commander',
    speakerName: 'Comandante da Guarda Real',
    text: 'Meus homens acham que você é um espião. Eu prefiro ouvir a sua versão. Qual é o seu nome, forasteiro? De onde você veio? Está a serviço de alguém?',
  },
  lucas_cautious: {
    key: 'lucas_cautious',
    url: '/assets/aistudio/Op__o_1___Responder_com_cautela_lucas_6774bd0c.m4a',
    duration: 14.21,
    speakerId: 'protagonist',
    speakerName: 'Lucas',
    text: 'Meu nome é Lucas Whitmore. Na verdade, eu não tô a serviço de nenhum reino ou de alguém. Sendo bem sincero, eu não sei nem aonde eu tô... Cara, que lugar é esse?!',
  },
  captain_cautious: {
    key: 'captain_cautious',
    url: '/assets/aistudio/respodta_do_capitao_da_primeira_vesao_97e83e14.mp3',
    duration: 5.49,
    speakerId: 'royal_commander',
    speakerName: 'Comandante da Guarda Real',
    text: 'Calma, Lucas. Ninguém vai encostar em você enquanto estivermos conversando.',
  },
  lucas_rude: {
    key: 'lucas_rude',
    url: '/assets/aistudio/Op__o_2___Responder_com_grosseria_112dc6ff.m4a',
    duration: 11.52,
    speakerId: 'protagonist',
    speakerName: 'Lucas',
    text: 'Eu não sirvo a porra de reino nenhum! A porcaria dos seus homens me jogou aqui sem motivo algum. Que que você acha de interrogar eles primeiro? Isso faria mais sentido pra mim!',
  },
  captain_rude: {
    key: 'captain_rude',
    url: '/assets/aistudio/resposta_do_capitao_para_a_versao_Op__o_2___Responder_com_grosseria_b99de626.mp3',
    duration: 6.77,
    speakerId: 'royal_commander',
    speakerName: 'Comandante da Guarda Real',
    text: 'Já falei com eles. Agora estou falando com você. Não confunda uma coisa com a outra.',
  },
  captain_castle_name: {
    key: 'captain_castle_name',
    url: '/assets/aistudio/fala_do_capitao_depos_do_dialogo_intenso_e81f60c8.mp3',
    duration: 6.92,
    speakerId: 'royal_commander',
    speakerName: 'Comandante da Guarda Real',
    text: 'Você está no Castelo de Whitmore. Qual é a última coisa de que você se lembra antes de chegar aqui?',
  },
  lucas_story: {
    key: 'lucas_story',
    url: '/assets/aistudio/fala_do_lucas_que_n_o_faz_sentido_edb4b95b.m4a',
    duration: 24.43,
    speakerId: 'protagonist',
    speakerName: 'Lucas',
    text: 'Bom, eu tava no meu escritório, eu tinha tirado um cochilo. Eu levantei pra pegar minhas coisas e ia voltar pro meu quarto. Mas aí eu abri a porta do meu escritório e tava num corredor absurdo, todo bizarro, não fazia sentido com a minha casa, e no final dele tinha um portão gigantesco. Eu abri esse portão e alguma coisa me jogou aqui pra dentro. Eu caí dentro de uma praça cheia de pessoas que eu nunca vi na vida! Isso não faz sentido!',
  },
  lucas_doubt: {
    key: 'lucas_doubt',
    url: '/assets/aistudio/duvida_de_lucas_780bcba9.m4a',
    duration: 6.95,
    speakerId: 'protagonist',
    speakerName: 'Lucas',
    text: 'Mas espera aí... Você disse Castelo de Whitmore? Mas esse nome... fui eu que—',
  },
  captain_interrupt: {
    key: 'captain_interrupt',
    url: '/assets/aistudio/interupusao_do_guarda_e9fd7d72.mp3',
    duration: 5.88,
    speakerId: 'royal_commander',
    speakerName: 'Comandante da Guarda Real',
    text: 'Espere aqui, garoto. Vou falar com o rei. Daqui a pouco eu volto para conversar com você.',
  },
  captain_summon: {
    key: 'captain_summon',
    url: '/assets/aistudio/ElevenLabs_2026-12-29T02_17_07_Victor_-_Deep__Malevolent_and_Ancient_pvc_s84_sim75_v4_d4f8b231.mp3',
    duration: 5.88,
    speakerId: 'royal_commander',
    speakerName: 'Comandante da Guarda Real',
    text: 'Forasteiro, venha comigo. Sua Majestade ordenou sua presença.',
  },
};

export type KingDialogueClipKey =
  | 'king_intro_1'
  | 'lucas_king_reply_1'
  | 'king_speech_2'
  | 'arthur_speech_3'
  | 'king_speech_4'
  | 'arthur_speech_5'
  | 'king_speech_6';

export interface KingDialogueClip {
  key: KingDialogueClipKey;
  url: string;
  duration: number;
  speakerId: 'king' | 'protagonist' | 'prince_arthur';
  speakerName: string;
  text: string;
}

export const KING_DIALOGUE_CLIPS: Record<KingDialogueClipKey, KingDialogueClip> = {
  king_intro_1: {
    key: 'king_intro_1',
    url: '/assets/aistudio/fala_do_rei_1_70209894.mp3',
    duration: 8.52,
    speakerId: 'king',
    speakerName: 'Rei de Whitmore',
    text: 'Então é você o forasteiro de quem meu capitão tanto falou. Diga-me, jovem: o que o trouxe às terras de Whitmore?',
  },
  lucas_king_reply_1: {
    key: 'lucas_king_reply_1',
    url: '/assets/aistudio/Resposta_do_lucas_para_o_rei_ddc4633a.m4a',
    duration: 10.41,
    speakerId: 'protagonist',
    speakerName: 'Lucas',
    text: 'Então, eu tava no meu quarto... Do nada apareceu um corredor estranho, uma porta, um portão esquisito... E aí eu caí aqui.',
  },
  king_speech_2: {
    key: 'king_speech_2',
    url: '/assets/aistudio/rei_fala_2_849dac40.mp3',
    duration: 12.04,
    speakerId: 'king',
    speakerName: 'Rei de Whitmore',
    text: 'Um portal, diz você? E espera que eu acredite que surgiu em minhas terras por obra do acaso? Se pensa que pode enganar a coroa com semelhantes histórias, então...',
  },
  arthur_speech_3: {
    key: 'arthur_speech_3',
    url: '/assets/aistudio/fala_3_principe_artur_b3ba364f.mp3',
    duration: 2.59,
    speakerId: 'prince_arthur',
    speakerName: 'Príncipe Arthur',
    text: 'Meu pai... o que está acontecendo aqui?',
  },
  king_speech_4: {
    key: 'king_speech_4',
    url: '/assets/aistudio/fala4_do_rei_fdf4f1ec.mp3',
    duration: 27.64,
    speakerId: 'king',
    speakerName: 'Rei de Whitmore',
    text: 'Ah, Arthur! Que bom que veio. Forasteiro, este é meu filho, o Príncipe Arthur, um jovem de grande coragem e honra, cujo nome está escrito nas antigas profecias. Um dia, será ele quem salvará estas terras. Arthur, este homem afirma ter chegado às terras de Whitmore através de um misterioso portal. Meu capitão o trouxe até mim para que eu julgue suas palavras.',
  },
  arthur_speech_5: {
    key: 'arthur_speech_5',
    url: '/assets/aistudio/fala5_arthur_d97c2a5b.mp3',
    duration: 6.35,
    speakerId: 'prince_arthur',
    speakerName: 'Príncipe Arthur',
    text: 'Meu pai! Repare em suas vestes e em seu modo de falar. Não lhe fazem lembrar os irmãos Valdrek?',
  },
  king_speech_6: {
    key: 'king_speech_6',
    url: '/assets/aistudio/fala6_do_rei_46d6e719.mp3',
    duration: 9.64,
    speakerId: 'king',
    speakerName: 'Rei de Whitmore',
    text: 'Este não é um assunto a ser discutido diante de tantos ouvidos. Guardas, retirem-se do salão! Capitão, permaneça ao meu lado.',
  },
};

export const KING_DIALOGUE_SEQUENCE: KingDialogueClipKey[] = [
  'king_intro_1',
  'lucas_king_reply_1',
  'king_speech_2',
  'arthur_speech_3',
  'king_speech_4',
  'arthur_speech_5',
  'king_speech_6',
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private ambienceGain: GainNode | null = null;
  private ambienceNodes: AudioNode[] = [];
  private ambienceTimers: number[] = [];
  private ambienceRunning = false;
  private plazaAmbienceGain: GainNode | null = null;
  private plazaAmbienceNodes: AudioNode[] = [];
  private plazaAmbienceTimers: number[] = [];
  private plazaAmbienceRunning = false;
  private abandonedManorAudioEl: HTMLAudioElement | null = null;
  private abandonedManorFadeTimer: number | null = null;
  private abandonedManorRunning = false;
  private stepToggle = false;

  private brownNoiseBuffer: AudioBuffer | null = null;
  private stoneReverbBuffer: AudioBuffer | null = null;
  private wakeReverbBuffer: AudioBuffer | null = null;
  private userVoiceBuffer: AudioBuffer | null = null;
  private voiceLoadingPromise: Promise<AudioBuffer | null> | null = null;
  private wakeRawBytesPromise: Promise<ArrayBuffer | null> | null = null;
  private wakeBuffer: AudioBuffer | null = null;
  private wakeLoadingPromise: Promise<AudioBuffer | null> | null = null;
  private activeVoiceSources: AudioBufferSourceNode[] = [];
  private activeWakeNodes: AudioNode[] = [];
  private wakeCleanupTimer: number | null = null;
  private cutsceneDroneNodes: AudioNode[] = [];
  private cutsceneDroneGain: GainNode | null = null;
  private tvAudioEl: HTMLAudioElement | null = null;
  private tvNewsEndedCb: (() => void) | null = null;
  private tvStaticNodes: AudioNode[] = [];
  private tvStaticGain: GainNode | null = null;
  private tvStaticTimer: number | null = null;

  private merchantRawBytes = new Map<string, Promise<ArrayBuffer | null>>();
  private merchantBuffers = new Map<string, AudioBuffer>();
  private merchantDecodePromises = new Map<string, Promise<AudioBuffer | null>>();
  private merchantActiveToken = 0;
  private merchantVoiceSource: AudioBufferSourceNode | null = null;
  private merchantVoiceGain: GainNode | null = null;
  private merchantAnalyser: AnalyserNode | null = null;
  private merchantAnalyserData: Uint8Array<ArrayBuffer> | null = null;
  private merchantVoiceEndTimer: number | null = null;

  private lockedDoorVoiceRawPromise: Promise<ArrayBuffer | null> | null = null;
  private lockedDoorVoiceBuffer: AudioBuffer | null = null;
  private lockedDoorVoiceLoadingPromise: Promise<AudioBuffer | null> | null = null;
  private lockedDoorVoiceSource: AudioBufferSourceNode | null = null;
  private lockedDoorVoiceGain: GainNode | null = null;
  private lockedDoorAnalyser: AnalyserNode | null = null;
  private lockedDoorAnalyserData: Uint8Array<ArrayBuffer> | null = null;
  private lockedDoorVoiceToken = 0;
  private lockedDoorVoiceEndTimer: number | null = null;

  private musicVolume = 0.75;
  private speechVolume = 0.9;
  private voiceEnabled = true;
  private monoAudio = false;
  private outputNode: GainNode | null = null;
  private mediaElementSources = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();

  private applyChannelRouting(ctx: AudioContext): void {
    if (!this.outputNode) return;
    if (this.monoAudio) {
      this.outputNode.channelCount = 1;
      this.outputNode.channelCountMode = 'explicit';
      this.outputNode.channelInterpretation = 'speakers';
    } else {
      const maxCh = Math.max(2, ctx.destination.maxChannelCount || 2);
      this.outputNode.channelCount = Math.min(2, maxCh);
      this.outputNode.channelCountMode = 'max';
      this.outputNode.channelInterpretation = 'speakers';
    }
  }

  private getOutputDestination(ctx: AudioContext): AudioNode {
    if (!this.outputNode) {
      this.outputNode = ctx.createGain();
      this.outputNode.gain.value = 1;
      this.applyChannelRouting(ctx);
      this.outputNode.connect(ctx.destination);
    }
    return this.outputNode;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      this.getOutputDestination(this.ctx);
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public applySettings(settings: {
    musicVolume: number;
    speechVolume: number;
    mode: 'dubbed' | 'subtitled';
    monoAudio?: boolean;
  }): void {
    this.musicVolume = Math.max(0, Math.min(1, settings.musicVolume));
    this.speechVolume = Math.max(0, Math.min(1, settings.speechVolume));
    this.voiceEnabled = settings.mode === 'dubbed';
    if (typeof settings.monoAudio === 'boolean') {
      this.monoAudio = settings.monoAudio;
      if (this.ctx) {
        this.applyChannelRouting(this.ctx);
      }
    }

    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.095 * this.musicVolume,
        this.ctx.currentTime,
        0.15
      );
    }
    if (this.plazaAmbienceGain && this.ctx) {
      this.plazaAmbienceGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.095 * this.musicVolume,
        this.ctx.currentTime,
        0.15
      );
    }
    if (!this.voiceEnabled || this.speechVolume <= 0.005) {
      this.stopActiveVoice();
      this.stopMerchantVoice();
      this.stopStudyLockedDoorVoice();
    } else {
      if (this.merchantVoiceGain && this.ctx) {
        this.merchantVoiceGain.gain.setTargetAtTime(
          this.muted ? 0 : Math.min(1.25, 1.05 * this.speechVolume),
          this.ctx.currentTime,
          0.04
        );
      }
      if (this.lockedDoorVoiceGain && this.ctx) {
        this.lockedDoorVoiceGain.gain.setTargetAtTime(
          this.muted ? 0 : Math.min(1.3, 1.1 * this.speechVolume),
          this.ctx.currentTime,
          0.04
        );
      }
    }
    this.updateTvAudioLevels();
    this.updateAbandonedManorAudioLevel();
  }

  public syncMediaElement(audio: HTMLAudioElement | null, forceMono = this.monoAudio): void {
    if (!audio || typeof window === 'undefined') return;
    const existingSource = this.mediaElementSources.get(audio);
    if (!forceMono && !existingSource) {
      return;
    }
    let ctx = this.ctx;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
      this.ctx = ctx;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const dest = this.getOutputDestination(ctx);
    if (!existingSource) {
      try {
        const source = ctx.createMediaElementSource(audio);
        source.connect(dest);
        this.mediaElementSources.set(audio, source);
      } catch {
        // Ignore if browser cannot capture media element
      }
    }
    this.applyChannelRouting(ctx);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        mute ? 0 : 0.095 * this.musicVolume,
        this.ctx.currentTime,
        0.2
      );
    }
    if (this.plazaAmbienceGain && this.ctx) {
      this.plazaAmbienceGain.gain.setTargetAtTime(
        mute ? 0 : 0.095 * this.musicVolume,
        this.ctx.currentTime,
        0.2
      );
    }
    if (mute) {
      this.stopActiveVoice();
      this.stopMerchantVoice();
      this.stopStudyLockedDoorVoice();
      this.stopCutsceneEntityDrone();
    }
    this.updateTvAudioLevels();
    this.updateAbandonedManorAudioLevel();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public prefetchWakeAudioBytes(): void {
    if (this.wakeRawBytesPromise || typeof fetch === 'undefined') return;
    this.wakeRawBytesPromise = fetch(WAKE_AUDIO_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch wake audio');
        return res.arrayBuffer();
      })
      .catch(() => null);
  }

  public preloadWakeAudio(): void {
    this.prefetchWakeAudioBytes();
    const ctx = this.ensureContext();
    if (!ctx || this.wakeBuffer || this.wakeLoadingPromise || !this.wakeRawBytesPromise) return;

    this.wakeLoadingPromise = this.wakeRawBytesPromise
      .then((bytes) => {
        if (!bytes) return null;
        return ctx.decodeAudioData(bytes.slice(0));
      })
      .then((decoded) => {
        this.wakeBuffer = decoded;
        return decoded;
      })
      .catch(() => null);
  }

  public preloadStudyLockedDoorVoice(): void {
    if (!this.lockedDoorVoiceRawPromise && typeof fetch !== 'undefined') {
      this.lockedDoorVoiceRawPromise = fetch(STUDY_LOCKED_DOOR_VOICE_CLIP.url)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch locked door voice');
          return res.arrayBuffer();
        })
        .catch(() => null);
    }
    const ctx = this.ensureContext();
    if (
      !ctx ||
      this.lockedDoorVoiceBuffer ||
      this.lockedDoorVoiceLoadingPromise ||
      !this.lockedDoorVoiceRawPromise
    ) {
      return;
    }
    this.lockedDoorVoiceLoadingPromise = this.lockedDoorVoiceRawPromise
      .then((bytes) => {
        if (!bytes) return null;
        return ctx.decodeAudioData(bytes.slice(0));
      })
      .then((decoded) => {
        this.lockedDoorVoiceBuffer = decoded;
        return decoded;
      })
      .catch(() => null);
  }

  public isStudyLockedDoorVoicePlaying(): boolean {
    return this.lockedDoorVoiceSource !== null;
  }

  public stopStudyLockedDoorVoice(): void {
    this.lockedDoorVoiceToken += 1;
    if (this.lockedDoorVoiceEndTimer !== null) {
      window.clearTimeout(this.lockedDoorVoiceEndTimer);
      this.lockedDoorVoiceEndTimer = null;
    }
    if (this.lockedDoorVoiceSource) {
      try {
        this.lockedDoorVoiceSource.onended = null;
        this.lockedDoorVoiceSource.stop();
        this.lockedDoorVoiceSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.lockedDoorVoiceSource = null;
    }
    if (this.lockedDoorVoiceGain) {
      try {
        this.lockedDoorVoiceGain.disconnect();
      } catch {
        // Ignore cleanup
      }
      this.lockedDoorVoiceGain = null;
    }
    if (this.lockedDoorAnalyser) {
      try {
        this.lockedDoorAnalyser.disconnect();
      } catch {
        // Ignore cleanup
      }
      this.lockedDoorAnalyser = null;
    }
    this.lockedDoorAnalyserData = null;
  }

  public getStudyLockedDoorMouthLevel(): number {
    if (!this.lockedDoorAnalyser || !this.lockedDoorAnalyserData || !this.lockedDoorVoiceSource) {
      return -1;
    }
    this.lockedDoorAnalyser.getByteTimeDomainData(this.lockedDoorAnalyserData);
    let sumSq = 0;
    const len = this.lockedDoorAnalyserData.length;
    for (let i = 0; i < len; i++) {
      const v = (this.lockedDoorAnalyserData[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, len));
    return Math.min(1, rms * 5.4);
  }

  public async playStudyLockedDoorVoice(onEnded?: () => void): Promise<void> {
    this.stopStudyLockedDoorVoice();
    if (this.muted || !this.voiceEnabled || this.speechVolume <= 0.005) {
      onEnded?.();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) {
      onEnded?.();
      return;
    }

    const token = this.lockedDoorVoiceToken;
    if (!this.lockedDoorVoiceBuffer) {
      this.preloadStudyLockedDoorVoice();
      if (this.lockedDoorVoiceLoadingPromise) {
        await this.lockedDoorVoiceLoadingPromise;
      }
    }
    if (
      !this.lockedDoorVoiceBuffer ||
      token !== this.lockedDoorVoiceToken ||
      this.muted ||
      !this.voiceEnabled ||
      this.speechVolume <= 0.005
    ) {
      return;
    }

    const now = ctx.currentTime;
    const offset = Math.min(
      Math.max(0, STUDY_LOCKED_DOOR_VOICE_CLIP.start),
      Math.max(0, this.lockedDoorVoiceBuffer.duration - 0.1)
    );
    const playDur = Math.min(
      STUDY_LOCKED_DOOR_VOICE_CLIP.duration,
      Math.max(0.1, this.lockedDoorVoiceBuffer.duration - offset)
    );

    const src = ctx.createBufferSource();
    src.buffer = this.lockedDoorVoiceBuffer;

    const gain = ctx.createGain();
    const targetGain = Math.min(1.3, 1.1 * this.speechVolume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.03);
    gain.gain.setValueAtTime(targetGain, now + Math.max(0.05, playDur - 0.08));
    gain.gain.linearRampToValueAtTime(0.001, now + playDur);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.42;

    src.connect(gain);
    gain.connect(analyser);
    analyser.connect(this.getOutputDestination(ctx));

    this.lockedDoorVoiceSource = src;
    this.lockedDoorVoiceGain = gain;
    this.lockedDoorAnalyser = analyser;
    this.lockedDoorAnalyserData = new Uint8Array(new ArrayBuffer(analyser.fftSize));

    const finish = () => {
      if (token !== this.lockedDoorVoiceToken) return;
      this.stopStudyLockedDoorVoice();
      onEnded?.();
    };
    src.onended = finish;
    src.start(now, offset, playDur + 0.02);
    this.lockedDoorVoiceEndTimer = window.setTimeout(finish, (playDur + 0.25) * 1000);
  }

  public preloadVoice(): void {
    this.preloadWakeAudio();
    this.preloadStudyLockedDoorVoice();
    const ctx = this.ensureContext();
    if (!ctx || this.userVoiceBuffer || this.voiceLoadingPromise) return;

    this.voiceLoadingPromise = fetch(USER_VOICE_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load voice asset');
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this.userVoiceBuffer = decoded;
        return decoded;
      })
      .catch(() => null);
  }

  private getBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.brownNoiseBuffer && this.brownNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.brownNoiseBuffer;
    }
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.06 * white) / 1.06;
      data[i] = last * 3.2;
    }
    this.brownNoiseBuffer = buffer;
    return buffer;
  }

  private getStoneReverbBuffer(ctx: AudioContext): AudioBuffer {
    if (this.stoneReverbBuffer && this.stoneReverbBuffer.sampleRate === ctx.sampleRate) {
      return this.stoneReverbBuffer;
    }
    const duration = 0.95;
    const len = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 3.1);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
    }
    this.stoneReverbBuffer = buffer;
    return buffer;
  }

  private getWakeReverbBuffer(ctx: AudioContext): AudioBuffer {
    if (this.wakeReverbBuffer && this.wakeReverbBuffer.sampleRate === ctx.sampleRate) {
      return this.wakeReverbBuffer;
    }
    const duration = 2.7;
    const len = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.45);
        const white = (Math.random() * 2 - 1) * decay;
        // Soften high frequencies across the reverb tail for a dark study atmosphere
        lp = lp * 0.62 + white * 0.38;
        data[i] = lp * 1.35;
      }
    }
    this.wakeReverbBuffer = buffer;
    return buffer;
  }

  public startAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.preloadVoice();
    if (this.ambienceRunning) return;

    try {
      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : 0.095 * this.musicVolume;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 185;
      lowpass.Q.value = 1.4;

      const oscSub = ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.value = 41.2;

      const oscDark = ctx.createOscillator();
      oscDark.type = 'triangle';
      oscDark.frequency.value = 61.74;
      const darkGain = ctx.createGain();
      darkGain.gain.value = 0.25;

      const oscDetune = ctx.createOscillator();
      oscDetune.type = 'sine';
      oscDetune.frequency.value = 41.7;
      const detuneGain = ctx.createGain();
      detuneGain.gain.value = 0.35;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.085;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 45;
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);

      const airNoise = ctx.createBufferSource();
      airNoise.buffer = this.getBrownNoiseBuffer(ctx);
      airNoise.loop = true;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'bandpass';
      airFilter.frequency.value = 260;
      airFilter.Q.value = 0.7;

      const airGain = ctx.createGain();
      airGain.gain.value = 0.08;

      oscSub.connect(lowpass);
      oscDark.connect(darkGain);
      darkGain.connect(lowpass);
      oscDetune.connect(detuneGain);
      detuneGain.connect(lowpass);
      lowpass.connect(masterGain);

      airNoise.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(masterGain);

      masterGain.connect(this.getOutputDestination(ctx));

      oscSub.start();
      oscDark.start();
      oscDetune.start();
      lfo.start();
      airNoise.start();

      this.ambienceGain = masterGain;
      this.ambienceNodes = [oscSub, oscDark, oscDetune, lfo, airNoise, masterGain];
      this.ambienceRunning = true;

      const timer = window.setInterval(() => {
        if (!this.ambienceRunning || this.muted) return;
        if (Math.random() < 0.4) {
          this.playDistantCreak();
        }
      }, 7000);
      this.ambienceTimers.push(timer);
    } catch {
      // Ignore audio blocks until gesture
    }
  }

  public stopAmbience(): void {
    this.stopActiveVoice();
    this.stopMerchantVoice();
    this.stopCutsceneEntityDrone();
    this.stopTvAudio();
    this.stopPlazaAmbience();
    this.stopAbandonedManorMusic();
    this.stopStudyAmbienceOnly();
  }

  private stopStudyAmbienceOnly(): void {
    if (!this.ambienceRunning) return;
    this.ambienceTimers.forEach((id) => window.clearInterval(id));
    this.ambienceTimers = [];
    for (const node of this.ambienceNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore cleanup
      }
    }
    this.ambienceNodes = [];
    this.ambienceGain = null;
    this.ambienceRunning = false;
  }

  private getAbandonedManorTargetVolume(): number {
    return this.muted ? 0 : Math.min(1, 0.065 * this.musicVolume);
  }

  private updateAbandonedManorAudioLevel(): void {
    if (!this.abandonedManorAudioEl) return;
    if (this.abandonedManorRunning) {
      this.syncMediaElement(this.abandonedManorAudioEl);
      if (this.abandonedManorFadeTimer === null) {
        this.abandonedManorAudioEl.volume = this.getAbandonedManorTargetVolume();
      }
    }
  }

  public startAbandonedManorMusic(): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    this.stopPlazaAmbience();
    this.stopStudyAmbienceOnly();

    if (this.abandonedManorRunning && this.abandonedManorAudioEl) {
      this.syncMediaElement(this.abandonedManorAudioEl);
      if (this.abandonedManorFadeTimer === null) {
        this.abandonedManorAudioEl.volume = this.getAbandonedManorTargetVolume();
      }
      if (this.abandonedManorAudioEl.paused) {
        void this.abandonedManorAudioEl.play().catch(() => {});
      }
      return;
    }

    if (this.abandonedManorFadeTimer !== null) {
      window.clearInterval(this.abandonedManorFadeTimer);
      this.abandonedManorFadeTimer = null;
    }

    let audio = this.abandonedManorAudioEl;
    if (!audio) {
      audio = new Audio(ABANDONED_MANOR_MUSIC_URL);
      audio.loop = true;
      audio.preload = 'auto';
      this.abandonedManorAudioEl = audio;
    }

    audio.loop = true;
    audio.currentTime = 0;
    audio.volume = 0;
    this.abandonedManorRunning = true;
    this.syncMediaElement(audio);

    void audio.play().catch(() => {});

    const fadeStart = performance.now();
    const fadeDurationMs = 1400;
    this.abandonedManorFadeTimer = window.setInterval(() => {
      if (!this.abandonedManorRunning || !this.abandonedManorAudioEl) {
        if (this.abandonedManorFadeTimer !== null) {
          window.clearInterval(this.abandonedManorFadeTimer);
          this.abandonedManorFadeTimer = null;
        }
        return;
      }
      const p = Math.min(1, (performance.now() - fadeStart) / fadeDurationMs);
      this.abandonedManorAudioEl.volume = this.getAbandonedManorTargetVolume() * p;
      if (p >= 1) {
        if (this.abandonedManorFadeTimer !== null) {
          window.clearInterval(this.abandonedManorFadeTimer);
          this.abandonedManorFadeTimer = null;
        }
      }
    }, 30);
  }

  public stopAbandonedManorMusic(): void {
    this.abandonedManorRunning = false;
    if (this.abandonedManorFadeTimer !== null) {
      window.clearInterval(this.abandonedManorFadeTimer);
      this.abandonedManorFadeTimer = null;
    }
    const audio = this.abandonedManorAudioEl;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  public startPlazaAmbience(): void {
    this.stopAbandonedManorMusic();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.plazaAmbienceRunning) return;

    try {
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.001;
      masterGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.095 * this.musicVolume,
        ctx.currentTime,
        0.7
      );

      // Gentle central stone fountain trickle (filtered noise with slow LFO shimmer)
      const waterSrc = ctx.createBufferSource();
      waterSrc.buffer = this.getBrownNoiseBuffer(ctx);
      waterSrc.loop = true;

      const waterBand = ctx.createBiquadFilter();
      waterBand.type = 'bandpass';
      waterBand.frequency.value = 1120;
      waterBand.Q.value = 0.85;

      const waterHi = ctx.createBiquadFilter();
      waterHi.type = 'highpass';
      waterHi.frequency.value = 520;

      const waterLfo = ctx.createOscillator();
      waterLfo.type = 'sine';
      waterLfo.frequency.value = 0.24;
      const waterLfoGain = ctx.createGain();
      waterLfoGain.gain.value = 210;
      waterLfo.connect(waterLfoGain);
      waterLfoGain.connect(waterBand.frequency);

      const waterGain = ctx.createGain();
      waterGain.gain.value = 0.34;

      waterSrc.connect(waterHi);
      waterHi.connect(waterBand);
      waterBand.connect(waterGain);
      waterGain.connect(masterGain);

      // Soft warm sunlit medieval harmonic drone
      const drone = ctx.createOscillator();
      drone.type = 'triangle';
      drone.frequency.value = 146.83; // D3
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 340;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.14;
      drone.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(masterGain);

      masterGain.connect(this.getOutputDestination(ctx));

      waterSrc.start();
      waterLfo.start();
      drone.start();

      this.plazaAmbienceGain = masterGain;
      this.plazaAmbienceNodes = [waterSrc, waterLfo, drone, masterGain];
      this.plazaAmbienceRunning = true;

      // Subtle medieval lute notes & distant birdsong in the sunny square
      const luteNotes = [293.66, 329.63, 349.23, 440.0, 523.25, 587.33];
      let noteStep = 0;
      const timer = window.setInterval(() => {
        if (!this.plazaAmbienceRunning || this.muted || this.musicVolume <= 0.01) return;
        const r = Math.random();
        if (r < 0.6) {
          this.playMedievalLutePluck(luteNotes[noteStep % luteNotes.length]);
          noteStep = (noteStep + 1 + Math.floor(Math.random() * 2)) % luteNotes.length;
        }
        if (Math.random() < 0.45) {
          this.playDistantBirdChirp();
        }
      }, 3600);
      this.plazaAmbienceTimers.push(timer);
    } catch {
      // Ignore audio blocks until gesture
    }
  }

  public stopPlazaAmbience(): void {
    if (!this.plazaAmbienceRunning) return;
    this.plazaAmbienceTimers.forEach((id) => window.clearInterval(id));
    this.plazaAmbienceTimers = [];
    for (const node of this.plazaAmbienceNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore cleanup
      }
    }
    this.plazaAmbienceNodes = [];
    this.plazaAmbienceGain = null;
    this.plazaAmbienceRunning = false;
  }

  private playMedievalLutePluck(freq: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = Math.max(0.15, this.musicVolume);

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.25;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 1.2);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.036 * scale, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.45);

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));

    osc.start(now);
    harm.start(now);
    osc.stop(now + 1.5);
    harm.stop(now + 1.5);
  }

  private playDistantBirdChirp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = Math.max(0.15, this.musicVolume);
    const base = 1850 + Math.random() * 650;

    [0, 0.14].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base + idx * 140, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + offset + 0.07);
      gain.gain.setValueAtTime(0.0004, now + offset);
      gain.gain.linearRampToValueAtTime(0.012 * scale, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + offset + 0.095);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now + offset);
      osc.stop(now + offset + 0.11);
    });
  }

  private playDistantCreak(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 175 + Math.random() * 110;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.7, now + 0.85);
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(0.014, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.9);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    osc.start(now);
    osc.stop(now + 0.95);
  }

  /**
   * Natural, organic footsteps using pre-filtered brown noise, smooth raised attack,
   * damped low-end boot weight, and stone corridor convolution echo.
   */
  public playFootstep(surface: 'wood' | 'stone' | 'cobble'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.stepToggle = !this.stepToggle;

    const pitchVar = (this.stepToggle ? 1 : 0.91) * (0.95 + Math.random() * 0.1);
    const brown = this.getBrownNoiseBuffer(ctx);
    const offset = Math.random() * 1.4;

    // 1. Soft leather-sole contact noise (warm lowpass, zero harsh ringing)
    const soleSrc = ctx.createBufferSource();
    soleSrc.buffer = brown;
    soleSrc.playbackRate.value = pitchVar;

    const soleFilter = ctx.createBiquadFilter();
    soleFilter.type = 'lowpass';
    soleFilter.frequency.value =
      surface === 'wood' ? 380 * pitchVar : surface === 'cobble' ? 880 * pitchVar : 680 * pitchVar;
    soleFilter.Q.value = 0.7;

    const soleGain = ctx.createGain();
    const dur = surface === 'wood' ? 0.095 : surface === 'cobble' ? 0.068 : 0.075;
    soleGain.gain.setValueAtTime(0.001, now);
    soleGain.gain.linearRampToValueAtTime(
      surface === 'wood' ? 0.14 : surface === 'cobble' ? 0.095 : 0.11,
      now + 0.011
    );
    soleGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    soleSrc.connect(soleFilter);
    soleFilter.connect(soleGain);
    soleGain.connect(this.getOutputDestination(ctx));

    // Subtle spatial stone corridor tail (skip indoor reverb outdoors on cobblestones)
    if (surface === 'stone') {
      const convolver = ctx.createConvolver();
      convolver.buffer = this.getStoneReverbBuffer(ctx);
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.18;
      soleGain.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(this.getOutputDestination(ctx));
    }

    soleSrc.start(now, offset, dur + 0.02);

    // 2. Damped sub-bass heel weight (smooth sine, no 8-bit click)
    const heel = ctx.createOscillator();
    const heelGain = ctx.createGain();
    heel.type = 'sine';
    heel.frequency.setValueAtTime(
      (surface === 'wood' ? 76 : surface === 'cobble' ? 112 : 98) * pitchVar,
      now
    );
    heel.frequency.exponentialRampToValueAtTime(
      surface === 'wood' ? 34 : surface === 'cobble' ? 54 : 46,
      now + 0.075
    );

    heelGain.gain.setValueAtTime(0.001, now);
    heelGain.gain.linearRampToValueAtTime(
      surface === 'wood' ? 0.095 : surface === 'cobble' ? 0.048 : 0.055,
      now + 0.008
    );
    heelGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    heel.connect(heelGain);
    heelGain.connect(this.getOutputDestination(ctx));
    heel.start(now);
    heel.stop(now + 0.095);
  }

  public playDrawerOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const knock = ctx.createOscillator();
    const knockGain = ctx.createGain();
    knock.type = 'sine';
    knock.frequency.setValueAtTime(145, now);
    knock.frequency.exponentialRampToValueAtTime(62, now + 0.045);
    knockGain.gain.setValueAtTime(0.09, now);
    knockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    knock.connect(knockGain);
    knockGain.connect(this.getOutputDestination(ctx));
    knock.start(now);
    knock.stop(now + 0.055);

    const slide = ctx.createBufferSource();
    slide.buffer = this.getBrownNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now + 0.03);
    filter.frequency.linearRampToValueAtTime(380, now + 0.28);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now + 0.03);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    slide.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    slide.start(now + 0.03, 0.2, 0.32);
  }

  public playShelfSearch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const wood = ctx.createOscillator();
    const woodFilter = ctx.createBiquadFilter();
    const woodGain = ctx.createGain();
    wood.type = 'triangle';
    wood.frequency.setValueAtTime(125, now);
    wood.frequency.linearRampToValueAtTime(98, now + 0.18);
    woodFilter.type = 'lowpass';
    woodFilter.frequency.value = 320;
    woodGain.gain.setValueAtTime(0.001, now);
    woodGain.gain.linearRampToValueAtTime(0.06, now + 0.03);
    woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    wood.connect(woodFilter);
    woodFilter.connect(woodGain);
    woodGain.connect(this.getOutputDestination(ctx));
    wood.start(now);
    wood.stop(now + 0.22);

    setTimeout(() => this.playBooksInspect(), 85);
  }

  public playBooksInspect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.07, 0.14].forEach((offset, idx) => {
      const len = Math.floor(ctx.sampleRate * 0.06);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1750 + idx * 280;
      filter.Q.value = 1.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.055, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.06);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.getOutputDestination(ctx));
      src.start(now + offset);
    });

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(105, now + 0.19);
    thump.frequency.exponentialRampToValueAtTime(44, now + 0.28);
    thumpGain.gain.setValueAtTime(0.075, now + 0.19);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
    thump.connect(thumpGain);
    thumpGain.connect(this.getOutputDestination(ctx));
    thump.start(now + 0.19);
    thump.stop(now + 0.3);
  }

  public playFabricSearch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.getBrownNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    src.start(now, 0.35, 0.25);
  }

  public playKeyPickup(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [1240, 1860, 2480];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      gain.gain.setValueAtTime(0.075, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.3);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.32);
    });
  }

  public playDoorLocked(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.1].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now + offset);
      osc.frequency.exponentialRampToValueAtTime(50, now + offset + 0.08);
      gain.gain.setValueAtTime(0.14, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });
  }

  /** Heavy wood shudder + metallic brass ring/deadbolt clank for locked castle doors (no voice) */
  public playCastleDoorLockedRattle(isHeavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputDestination(ctx);

    const offsets = [0, 0.13];
    offsets.forEach((offset, idx) => {
      // Dull heavy wood thud against the frame
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'sine';
      const startFreq = isHeavy ? (idx === 0 ? 96 : 86) : idx === 0 ? 124 : 112;
      const endFreq = isHeavy ? 36 : 46;
      thud.frequency.setValueAtTime(startFreq, now + offset);
      thud.frequency.exponentialRampToValueAtTime(endFreq, now + offset + 0.085);
      thudGain.gain.setValueAtTime(isHeavy ? 0.17 : 0.14, now + offset);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.095);
      thud.connect(thudGain);
      thudGain.connect(out);
      thud.start(now + offset);
      thud.stop(now + offset + 0.1);

      // Metallic brass ring / bolt clank
      const clank = ctx.createOscillator();
      const clankFilter = ctx.createBiquadFilter();
      const clankGain = ctx.createGain();
      clank.type = 'triangle';
      const baseMetal = isHeavy ? 640 : 760;
      clank.frequency.setValueAtTime(baseMetal + idx * 70, now + offset + 0.014);
      clank.frequency.exponentialRampToValueAtTime(baseMetal * 0.45, now + offset + 0.075);
      clankFilter.type = 'bandpass';
      clankFilter.frequency.value = isHeavy ? 980 : 1220;
      clankFilter.Q.value = 4.2;
      clankGain.gain.setValueAtTime(0.065, now + offset + 0.014);
      clankGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
      clank.connect(clankFilter);
      clankFilter.connect(clankGain);
      clankGain.connect(out);
      clank.start(now + offset + 0.014);
      clank.stop(now + offset + 0.09);
    });
  }

  public playDoorUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(480, now);
    click.frequency.exponentialRampToValueAtTime(180, now + 0.055);
    clickGain.gain.setValueAtTime(0.1, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    click.connect(clickGain);
    clickGain.connect(this.getOutputDestination(ctx));
    click.start(now);
    click.stop(now + 0.07);

    const creak = ctx.createOscillator();
    const creakFilter = ctx.createBiquadFilter();
    const creakGain = ctx.createGain();
    creak.type = 'triangle';
    creak.frequency.setValueAtTime(118, now + 0.08);
    creak.frequency.linearRampToValueAtTime(164, now + 0.52);
    creakFilter.type = 'bandpass';
    creakFilter.frequency.value = 340;
    creakFilter.Q.value = 3.5;
    creakGain.gain.setValueAtTime(0.001, now + 0.08);
    creakGain.gain.linearRampToValueAtTime(0.065, now + 0.18);
    creakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    creak.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(this.getOutputDestination(ctx));
    creak.start(now + 0.08);
    creak.stop(now + 0.6);
  }

  public playDrawerClose(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const slide = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    slide.type = 'triangle';
    slide.frequency.setValueAtTime(160, now);
    slide.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    slide.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    slide.start(now);
    slide.stop(now + 0.16);
  }

  public playDoorClose(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const creak = ctx.createOscillator();
    const creakFilter = ctx.createBiquadFilter();
    const creakGain = ctx.createGain();
    creak.type = 'triangle';
    creak.frequency.setValueAtTime(154, now);
    creak.frequency.linearRampToValueAtTime(102, now + 0.24);
    creakFilter.type = 'bandpass';
    creakFilter.frequency.value = 310;
    creakFilter.Q.value = 3.2;
    creakGain.gain.setValueAtTime(0.001, now);
    creakGain.gain.linearRampToValueAtTime(0.055, now + 0.05);
    creakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    creak.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(this.getOutputDestination(ctx));
    creak.start(now);
    creak.stop(now + 0.28);

    const latch = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latch.type = 'sine';
    latch.frequency.setValueAtTime(120, now + 0.23);
    latch.frequency.exponentialRampToValueAtTime(46, now + 0.34);
    latchGain.gain.setValueAtTime(0.11, now + 0.23);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    latch.connect(latchGain);
    latchGain.connect(this.getOutputDestination(ctx));
    latch.start(now + 0.23);
    latch.stop(now + 0.36);
  }

  public playSwitchClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.032);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playTvToggle(on: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Tactile Bakelite power button clack
    const clack = ctx.createOscillator();
    const clackGain = ctx.createGain();
    clack.type = 'triangle';
    clack.frequency.setValueAtTime(on ? 520 : 380, now);
    clack.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    clackGain.gain.setValueAtTime(0.09, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    clack.connect(clackGain);
    clackGain.connect(this.getOutputDestination(ctx));
    clack.start(now);
    clack.stop(now + 0.055);

    if (on) {
      // Brief CRT warm-up static hiss
      const len = Math.floor(ctx.sampleRate * 0.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2400;
      filter.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.055, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.getOutputDestination(ctx));
      src.start(now + 0.03);
    } else {
      // CRT tube discharge drop
      const drop = ctx.createOscillator();
      const dropGain = ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(680, now + 0.02);
      drop.frequency.exponentialRampToValueAtTime(75, now + 0.16);
      dropGain.gain.setValueAtTime(0.045, now + 0.02);
      dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      drop.connect(dropGain);
      dropGain.connect(this.getOutputDestination(ctx));
      drop.start(now + 0.02);
      drop.stop(now + 0.18);
    }
  }

  private updateTvAudioLevels(): void {
    if (this.tvAudioEl) {
      const audible = !this.muted && this.voiceEnabled && this.speechVolume > 0.005;
      this.tvAudioEl.volume = audible ? Math.max(0, Math.min(1, this.speechVolume)) : 0;
      this.syncMediaElement(this.tvAudioEl, this.monoAudio);
    }
    if (this.tvStaticGain && this.ctx) {
      this.tvStaticGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.16 * Math.max(0.2, this.musicVolume),
        this.ctx.currentTime,
        0.06
      );
    }
  }

  public startTvNews(onEnded: () => void): void {
    this.stopTvAudio();
    if (typeof Audio === 'undefined') return;

    const audio = new Audio(TV_NEWS_AUDIO_URL);
    audio.preload = 'auto';
    this.tvAudioEl = audio;
    this.tvNewsEndedCb = onEnded;
    this.updateTvAudioLevels();

    audio.addEventListener('ended', () => {
      if (this.tvAudioEl !== audio) return;
      const cb = this.tvNewsEndedCb;
      this.stopTvAudio();
      cb?.();
    });

    void audio.play().catch(() => {
      // Fallback timeline in GameEngine handles completion even if blocked
    });
  }

  public startTvStatic(durationSec = 2.45): void {
    this.stopTvAudio();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * Math.max(0.6, durationSec + 0.15));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.35 + white * 0.65;
      const pop = Math.random() < 0.0028 ? (Math.random() > 0.5 ? 0.9 : -0.9) : 0;
      data[i] = Math.max(-1, Math.min(1, last * 0.72 + pop * 0.45));
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1850;
    bandpass.Q.value = 0.65;

    const humOsc = ctx.createOscillator();
    humOsc.type = 'sawtooth';
    humOsc.frequency.value = 60;
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 180;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.14;

    const masterGain = ctx.createGain();
    const targetGain = this.muted ? 0 : 0.16 * Math.max(0.2, this.musicVolume);
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.08);
    masterGain.gain.setValueAtTime(targetGain, now + Math.max(0.15, durationSec - 0.14));
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    noiseSrc.connect(bandpass);
    bandpass.connect(masterGain);
    humOsc.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(masterGain);
    masterGain.connect(this.getOutputDestination(ctx));

    noiseSrc.start(now, 0, durationSec);
    humOsc.start(now);
    humOsc.stop(now + durationSec + 0.04);

    this.tvStaticGain = masterGain;
    this.tvStaticNodes = [noiseSrc, humOsc, masterGain];
    this.tvStaticTimer = window.setTimeout(() => {
      this.stopTvStaticNodes();
    }, (durationSec + 0.15) * 1000);
  }

  private stopTvStaticNodes(): void {
    if (this.tvStaticTimer !== null) {
      window.clearTimeout(this.tvStaticTimer);
      this.tvStaticTimer = null;
    }
    for (const node of this.tvStaticNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.tvStaticNodes = [];
    this.tvStaticGain = null;
  }

  public pauseTvAudio(): void {
    if (this.tvAudioEl && !this.tvAudioEl.paused && !this.tvAudioEl.ended) {
      this.tvAudioEl.pause();
    }
    this.stopTvStaticNodes();
  }

  public resumeTvNews(): void {
    if (this.tvAudioEl && this.tvAudioEl.paused && !this.tvAudioEl.ended) {
      this.updateTvAudioLevels();
      void this.tvAudioEl.play().catch(() => {});
    }
  }

  public stopTvAudio(): void {
    this.stopTvStaticNodes();
    this.tvNewsEndedCb = null;
    if (this.tvAudioEl) {
      try {
        this.tvAudioEl.pause();
        this.tvAudioEl.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      this.tvAudioEl = null;
    }
  }

  public getTvNewsCurrentTime(): number | null {
    if (!this.tvAudioEl) return null;
    return this.tvAudioEl.paused ? null : this.tvAudioEl.currentTime;
  }

  public isTvNewsEnded(): boolean {
    return Boolean(this.tvAudioEl?.ended);
  }

  public playPowerBlackout(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0.25, this.musicVolume);

    // Breaker relay clack
    const clack = ctx.createOscillator();
    const clackGain = ctx.createGain();
    clack.type = 'triangle';
    clack.frequency.setValueAtTime(310, now);
    clack.frequency.exponentialRampToValueAtTime(52, now + 0.09);
    clackGain.gain.setValueAtTime(0.11 * volScale, now);
    clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    clack.connect(clackGain);
    clackGain.connect(this.getOutputDestination(ctx));
    clack.start(now);
    clack.stop(now + 0.11);

    // Dying electrical hum drop
    const hum = ctx.createOscillator();
    const humFilter = ctx.createBiquadFilter();
    const humGain = ctx.createGain();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(120, now);
    hum.frequency.exponentialRampToValueAtTime(34, now + 0.55);
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 240;
    humGain.gain.setValueAtTime(0.065 * volScale, now);
    humGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.58);
    hum.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(this.getOutputDestination(ctx));
    hum.start(now);
    hum.stop(now + 0.6);
  }

  public playPowerRestore(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0.25, this.musicVolume);

    // Soft filament warm-up swell + gentle flicker pulse
    const hum = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(58, now);
    hum.frequency.linearRampToValueAtTime(60, now + 0.8);
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045 * volScale, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    hum.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    hum.start(now);
    hum.stop(now + 1.0);
  }

  /** Subtle electrical contact crackle/sputter when the flashlight glitches over the purple pentagram */
  public playFlashlightGlitch(isCutoff: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0.25, this.musicVolume);

    // Short filtered noise burst (loose battery / electrical interference static)
    const sampleCount = Math.floor(ctx.sampleRate * (isCutoff ? 0.055 : 0.038));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = 1 - i / sampleCount;
      channel[i] = (Math.random() * 2 - 1) * env * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = isCutoff ? 1450 : 2150;
    bandpass.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime((isCutoff ? 0.065 : 0.042) * volScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isCutoff ? 0.06 : 0.04));

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    noise.start(now);
    noise.stop(now + 0.065);

    // Faint eerie low-mid hum dip when the beam cuts out
    if (isCutoff) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.08);
      oscGain.gain.setValueAtTime(0.032 * volScale, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(oscGain);
      oscGain.connect(this.getOutputDestination(ctx));
      osc.start(now);
      osc.stop(now + 0.09);
    }
  }

  public stopWakeVoice(): void {
    if (this.wakeCleanupTimer !== null) {
      window.clearTimeout(this.wakeCleanupTimer);
      this.wakeCleanupTimer = null;
    }
    for (const node of this.activeWakeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioBufferSourceNode).stop === 'function') {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.activeWakeNodes = [];
  }

  public stopActiveVoice(): void {
    this.stopWakeVoice();
    for (const src of this.activeVoiceSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    }
    this.activeVoiceSources = [];
  }

  /**
   * Plays the opening "acorda" audio processed inside the game's dark study acoustics,
   * with a smooth tail crossfade & matching cavernous echo so it never cuts off abruptly.
   */
  public async playWakeUpVoice(getCutsceneElapsed?: () => number): Promise<void> {
    if (this.muted || !this.voiceEnabled || this.speechVolume <= 0.005) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.wakeBuffer) {
      this.preloadWakeAudio();
      if (this.wakeLoadingPromise) {
        await this.wakeLoadingPromise;
      }
    }

    if (!this.wakeBuffer || this.muted || !this.voiceEnabled || this.speechVolume <= 0.005) return;

    this.stopWakeVoice();

    const elapsed = getCutsceneElapsed ? getCutsceneElapsed() : 0;
    const startOffset = Math.max(0, Math.min(1.3, elapsed));
    const endClipTime = Math.min(this.wakeBuffer.duration - 0.14, 3.62);
    const playSpan = Math.max(0.25, endClipTime - startOffset);

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.wakeBuffer;

    // Shape tone so it sits inside the dim wooden study space
    const lowWarmth = ctx.createBiquadFilter();
    lowWarmth.type = 'lowshelf';
    lowWarmth.frequency.value = 185;
    lowWarmth.gain.value = 2.8;

    const roomRollOff = ctx.createBiquadFilter();
    roomRollOff.type = 'lowpass';
    roomRollOff.frequency.value = 3100;
    roomRollOff.Q.value = 0.7;

    // Smooth anti-cutoff envelope on the source before feeding the delay/reverb sends
    const srcEnv = ctx.createGain();
    const fadeOutStart = Math.max(0.18, 2.95 - startOffset);
    srcEnv.gain.setValueAtTime(0.001, now);
    srcEnv.gain.linearRampToValueAtTime(1.0, now + 0.06);
    if (fadeOutStart < playSpan - 0.05) {
      srcEnv.gain.setValueAtTime(1.0, now + fadeOutStart);
    }
    srcEnv.gain.exponentialRampToValueAtTime(0.0008, now + playSpan);

    // Master output with gentle final tail fade scaled by speechVolume
    const masterOut = ctx.createGain();
    const tailTotal = playSpan + 2.6;
    const vol = Math.max(0.001, 1.05 * this.speechVolume);
    masterOut.gain.setValueAtTime(vol, now);
    masterOut.gain.setValueAtTime(vol, now + playSpan + 1.4);
    masterOut.gain.linearRampToValueAtTime(0.0005, now + tailTotal);
    masterOut.connect(this.getOutputDestination(ctx));

    // Dry in-room path
    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.92;
    src.connect(lowWarmth);
    lowWarmth.connect(roomRollOff);
    roomRollOff.connect(srcEnv);
    srcEnv.connect(dryGain);
    dryGain.connect(masterOut);

    // Long dark cavernous reverb matching the eerie voice atmosphere
    const convolver = ctx.createConvolver();
    convolver.buffer = this.getWakeReverbBuffer(ctx);
    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.value = 1650;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.52;

    srcEnv.connect(convolver);
    convolver.connect(reverbFilter);
    reverbFilter.connect(reverbGain);
    reverbGain.connect(masterOut);

    // Primary eerie feedback echo tap (dissolves "acorda" smoothly into space)
    const delay1 = ctx.createDelay(2.0);
    delay1.delayTime.value = 0.36;
    const echo1Filter = ctx.createBiquadFilter();
    echo1Filter.type = 'lowpass';
    echo1Filter.frequency.value = 1280;
    const echo1Feedback = ctx.createGain();
    echo1Feedback.gain.value = 0.44;
    const echo1Out = ctx.createGain();
    echo1Out.gain.value = 0.34;

    srcEnv.connect(delay1);
    delay1.connect(echo1Filter);
    echo1Filter.connect(echo1Feedback);
    echo1Feedback.connect(delay1);
    echo1Filter.connect(echo1Out);
    echo1Out.connect(masterOut);
    echo1Out.connect(convolver);

    // Secondary spacious echo tap
    const delay2 = ctx.createDelay(2.0);
    delay2.delayTime.value = 0.61;
    const echo2Filter = ctx.createBiquadFilter();
    echo2Filter.type = 'lowpass';
    echo2Filter.frequency.value = 960;
    const echo2Out = ctx.createGain();
    echo2Out.gain.value = 0.22;

    srcEnv.connect(delay2);
    delay2.connect(echo2Filter);
    echo2Filter.connect(echo2Out);
    echo2Out.connect(masterOut);
    echo2Out.connect(convolver);

    src.start(now, startOffset, playSpan + 0.04);

    this.activeWakeNodes = [src, masterOut, delay1, delay2, convolver];
    this.wakeCleanupTimer = window.setTimeout(() => {
      this.stopWakeVoice();
    }, (tailTotal + 0.25) * 1000);
  }

  /**
   * Plays a sliced phrase from the user's uploaded voice recording through an
   * eerie dark stone-corridor reverb & subtle whisper-double effects chain.
   */
  public async playNpcVoiceClip(clipIndex: number): Promise<void> {
    if (this.muted || !this.voiceEnabled || this.speechVolume <= 0.005) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const clip = NPC_VOICE_CLIPS[clipIndex % NPC_VOICE_CLIPS.length];
    if (!this.userVoiceBuffer) {
      this.preloadVoice();
      if (this.voiceLoadingPromise) {
        await this.voiceLoadingPromise;
      }
    }

    if (!this.userVoiceBuffer || this.muted || !this.voiceEnabled || this.speechVolume <= 0.005) {
      return;
    }

    this.stopActiveVoice();

    const now = ctx.currentTime;
    const rate = 0.94;
    const playDur = clip.duration / rate;

    // Main deep processed voice
    const mainSrc = ctx.createBufferSource();
    mainSrc.buffer = this.userVoiceBuffer;
    mainSrc.playbackRate.value = rate;

    // Warm dark room EQ
    const lowWarmth = ctx.createBiquadFilter();
    lowWarmth.type = 'lowshelf';
    lowWarmth.frequency.value = 210;
    lowWarmth.gain.value = 3.5;

    const airCut = ctx.createBiquadFilter();
    airCut.type = 'lowpass';
    airCut.frequency.value = 3600;

    const speechOut = ctx.createGain();
    speechOut.gain.value = this.speechVolume;
    speechOut.connect(this.getOutputDestination(ctx));

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(0.001, now);
    dryGain.gain.linearRampToValueAtTime(1.15, now + 0.04);
    dryGain.gain.setValueAtTime(1.15, now + Math.max(0.06, playDur - 0.12));
    dryGain.gain.linearRampToValueAtTime(0.001, now + playDur);

    // Stone corridor echo tail
    const convolver = ctx.createConvolver();
    convolver.buffer = this.getStoneReverbBuffer(ctx);
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.34;

    mainSrc.connect(lowWarmth);
    lowWarmth.connect(airCut);
    airCut.connect(dryGain);
    dryGain.connect(speechOut);
    dryGain.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(speechOut);

    // Subtle eerie low ghost-whisper layer delayed slightly
    const ghostSrc = ctx.createBufferSource();
    ghostSrc.buffer = this.userVoiceBuffer;
    ghostSrc.playbackRate.value = 0.91;

    const ghostFilter = ctx.createBiquadFilter();
    ghostFilter.type = 'bandpass';
    ghostFilter.frequency.value = 520;
    ghostFilter.Q.value = 1.4;

    const ghostGain = ctx.createGain();
    ghostGain.gain.setValueAtTime(0.001, now + 0.04);
    ghostGain.gain.linearRampToValueAtTime(0.18, now + 0.12);
    ghostGain.gain.linearRampToValueAtTime(0.001, now + playDur + 0.04);

    ghostSrc.connect(ghostFilter);
    ghostFilter.connect(ghostGain);
    ghostGain.connect(convolver);

    mainSrc.start(now, clip.start, clip.duration);
    ghostSrc.start(now + 0.04, clip.start, clip.duration);

    this.activeVoiceSources = [mainSrc, ghostSrc];
  }

  public playGateEncounter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [55.0, 82.41, 130.81];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 1.9);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.07, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now);
      osc.stop(now + 2.1);
    });
  }

  public playCutsceneHeartbeat(intensity = 0.7, speed = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const amp = Math.max(0.1, Math.min(1.1, intensity));
    const lubDubGap = Math.max(0.13, 0.21 / Math.max(0.75, speed));

    const triggerThump = (offset: number, startHz: number, endHz: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + offset + 0.13);

      filter.type = 'lowpass';
      filter.frequency.value = 155;
      filter.Q.value = 1.2;

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(gainPeak * amp, now + offset + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.16);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputDestination(ctx));

      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    };

    triggerThump(0, 58, 31, 0.24);
    triggerThump(lubDubGap, 50, 27, 0.17);
  }

  public playCutsceneEntityEntrance(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.getWakeReverbBuffer(ctx);
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.45;
    reverb.connect(wetGain);
    wetGain.connect(this.getOutputDestination(ctx));

    // Deep sub-bass pressure closing in
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(42, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 2.3);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.24, now + 0.55);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
    sub.connect(subGain);
    subGain.connect(this.getOutputDestination(ctx));
    sub.start(now);
    sub.stop(now + 2.65);

    // Dark echoing dissonant swell
    [55, 77.78].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 1.06, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 1.8);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.linearRampToValueAtTime(460, now + 0.75);
      filter.frequency.exponentialRampToValueAtTime(135, now + 2.5);
      filter.Q.value = 2.4;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.055 : 0.045, now + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      gain.connect(reverb);
      osc.start(now);
      osc.stop(now + 2.65);
    });

    // Swirling gloom air materializing
    const air = ctx.createBufferSource();
    air.buffer = this.getBrownNoiseBuffer(ctx);
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.setValueAtTime(220, now);
    airFilter.frequency.linearRampToValueAtTime(620, now + 0.85);
    airFilter.frequency.exponentialRampToValueAtTime(180, now + 2.3);
    airFilter.Q.value = 1.6;
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.001, now);
    airGain.gain.linearRampToValueAtTime(0.14, now + 0.6);
    airGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(this.getOutputDestination(ctx));
    airGain.connect(reverb);
    air.start(now, 0.1, 2.45);
  }

  public playCutsceneEntitySigh(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const air = ctx.createBufferSource();
    air.buffer = this.getBrownNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(390, now);
    filter.frequency.exponentialRampToValueAtTime(145, now + 1.15);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.getWakeReverbBuffer(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;

    air.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    gain.connect(reverb);
    reverb.connect(wet);
    wet.connect(this.getOutputDestination(ctx));
    air.start(now, 0.35, 1.3);
  }

  public startCutsceneEntityDrone(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.cutsceneDroneGain) return;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0008, now);
    master.gain.linearRampToValueAtTime(0.048, now + 1.4);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 160;
    lowpass.Q.value = 1.2;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 46.2;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 46.9;

    const osc3 = ctx.createOscillator();
    osc3.type = 'triangle';
    osc3.frequency.value = 69.3;
    const osc3Gain = ctx.createGain();
    osc3Gain.gain.value = 0.22;

    osc1.connect(lowpass);
    osc2.connect(lowpass);
    osc3.connect(osc3Gain);
    osc3Gain.connect(lowpass);
    lowpass.connect(master);
    master.connect(this.getOutputDestination(ctx));

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    this.cutsceneDroneGain = master;
    this.cutsceneDroneNodes = [osc1, osc2, osc3, master];
  }

  public stopCutsceneEntityDrone(): void {
    const ctx = this.ctx;
    const nodes = this.cutsceneDroneNodes;
    const gain = this.cutsceneDroneGain;
    this.cutsceneDroneNodes = [];
    this.cutsceneDroneGain = null;

    if (!nodes.length) return;
    if (ctx && gain) {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.22);
      } catch {
        // Ignore ramp error
      }
    }

    window.setTimeout(() => {
      for (const node of nodes) {
        try {
          if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
            (node as OscillatorNode).stop();
          }
          node.disconnect();
        } catch {
          // Ignore cleanup
        }
      }
    }, 550);
  }

  public playCutscenePenScratch(strokeIndex = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const dur = strokeIndex === 2 ? 0.22 : 0.14;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);

    // Textured paper friction + pen nib micro-strokes
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.sin(t * Math.PI);
      const nibMod = 0.55 + 0.45 * Math.sin(t * Math.PI * (strokeIndex === 2 ? 11 : 7));
      data[i] = (Math.random() * 2 - 1) * env * nibMod;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const nibBand = ctx.createBiquadFilter();
    nibBand.type = 'bandpass';
    nibBand.frequency.setValueAtTime(2450 + strokeIndex * 220, now);
    nibBand.frequency.linearRampToValueAtTime(3200 + strokeIndex * 180, now + dur);
    nibBand.Q.value = 1.6;

    const nibGain = ctx.createGain();
    nibGain.gain.setValueAtTime(0.001, now);
    nibGain.gain.linearRampToValueAtTime(0.16, now + 0.018);
    nibGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const paperBody = ctx.createBiquadFilter();
    paperBody.type = 'bandpass';
    paperBody.frequency.value = 980;
    paperBody.Q.value = 1.1;

    const paperGain = ctx.createGain();
    paperGain.gain.setValueAtTime(0.08, now);
    paperGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(nibBand);
    nibBand.connect(nibGain);
    nibGain.connect(this.getOutputDestination(ctx));

    src.connect(paperBody);
    paperBody.connect(paperGain);
    paperGain.connect(this.getOutputDestination(ctx));

    src.start(now);
  }

  public playCutsceneEntityVanish(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.getWakeReverbBuffer(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.52;
    reverb.connect(wet);
    wet.connect(this.getOutputDestination(ctx));

    // Dissolving dark air sweeping down into muffled darkness
    const air = ctx.createBufferSource();
    air.buffer = this.getBrownNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(940, now);
    filter.frequency.exponentialRampToValueAtTime(85, now + 2.4);
    filter.Q.value = 1.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

    air.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    gain.connect(reverb);
    air.start(now, 0.15, 2.65);

    // Descending phantom resonance fading out
    const ghost = ctx.createOscillator();
    const ghostGain = ctx.createGain();
    ghost.type = 'sine';
    ghost.frequency.setValueAtTime(118, now);
    ghost.frequency.exponentialRampToValueAtTime(34, now + 2.4);
    ghostGain.gain.setValueAtTime(0.001, now);
    ghostGain.gain.linearRampToValueAtTime(0.085, now + 0.2);
    ghostGain.gain.exponentialRampToValueAtTime(0.0006, now + 2.5);

    ghost.connect(ghostGain);
    ghostGain.connect(this.getOutputDestination(ctx));
    ghostGain.connect(reverb);
    ghost.start(now);
    ghost.stop(now + 2.55);
  }

  public playGateFlashTransition(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Luminous radiant swell + golden wind rush
    const wind = ctx.createBufferSource();
    wind.buffer = this.getBrownNoiseBuffer(ctx);
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(220, now);
    windFilter.frequency.exponentialRampToValueAtTime(1650, now + 0.95);
    windFilter.frequency.exponentialRampToValueAtTime(420, now + 2.3);
    windFilter.Q.value = 1.1;
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.001, now);
    windGain.gain.linearRampToValueAtTime(0.22, now + 0.85);
    windGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.getOutputDestination(ctx));
    wind.start(now, 0, 2.45);

    [293.66, 440.0, 587.33, 880.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.96, now);
      osc.frequency.linearRampToValueAtTime(freq, now + 0.95);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.065 / (1 + idx * 0.25), now + 0.78);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 2.4);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now);
      osc.stop(now + 2.45);
    });
  }

  public playGateDoorOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0.25, this.musicVolume);

    // Heavy iron latch release click
    const latch = ctx.createOscillator();
    const latchGain = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(240, now);
    latch.frequency.exponentialRampToValueAtTime(75, now + 0.08);
    latchGain.gain.setValueAtTime(0.11 * volScale, now);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    latch.connect(latchGain);
    latchGain.connect(this.getOutputDestination(ctx));
    latch.start(now);
    latch.stop(now + 0.1);

    // Deep oak timber groan as twin doors swing open
    const groan = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    groan.type = 'sawtooth';
    groan.frequency.setValueAtTime(76, now + 0.04);
    groan.frequency.linearRampToValueAtTime(98, now + 0.28);
    groan.frequency.exponentialRampToValueAtTime(58, now + 0.62);
    filter.type = 'bandpass';
    filter.frequency.value = 185;
    filter.Q.value = 2.4;
    gain.gain.setValueAtTime(0.001, now + 0.04);
    gain.gain.linearRampToValueAtTime(0.08 * volScale, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

    groan.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    groan.start(now + 0.04);
    groan.stop(now + 0.68);
  }

  public playBodyFallThud(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0.25, this.musicVolume);

    // Heavy dull impact against cobblestones
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(108, now);
    thump.frequency.exponentialRampToValueAtTime(34, now + 0.19);
    thumpGain.gain.setValueAtTime(0.001, now);
    thumpGain.gain.linearRampToValueAtTime(0.24 * volScale, now + 0.012);
    thumpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    thump.connect(thumpGain);
    thumpGain.connect(this.getOutputDestination(ctx));
    thump.start(now);
    thump.stop(now + 0.24);

    // Coat & leather scrape on stone
    const scrape = ctx.createBufferSource();
    scrape.buffer = this.getBrownNoiseBuffer(ctx);
    const scrapeFilter = ctx.createBiquadFilter();
    scrapeFilter.type = 'lowpass';
    scrapeFilter.frequency.setValueAtTime(640, now);
    scrapeFilter.frequency.exponentialRampToValueAtTime(190, now + 0.18);
    const scrapeGain = ctx.createGain();
    scrapeGain.gain.setValueAtTime(0.001, now);
    scrapeGain.gain.linearRampToValueAtTime(0.16 * volScale, now + 0.014);
    scrapeGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
    scrape.connect(scrapeFilter);
    scrapeFilter.connect(scrapeGain);
    scrapeGain.connect(this.getOutputDestination(ctx));
    scrape.start(now, 0.05, 0.24);
  }

  public playGateVanish(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const chimeFreqs = [659.25, 523.25, 392.0];
    chimeFreqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.09);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + i * 0.09 + 0.65);
      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.linearRampToValueAtTime(0.045, now + i * 0.09 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.09 + 0.75);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.8);
    });
  }

  public playShopChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.055, now + i * 0.07 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + i * 0.07 + 0.42);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.45);
    });
  }

  public playCoinChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.001, now + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.065, now + i * 0.055 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + i * 0.055 + 0.28);
      osc.connect(gain);
      gain.connect(this.getOutputDestination(ctx));
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.3);
    });
  }

  public prefetchPlazaMerchantVoices(): void {
    if (typeof fetch === 'undefined') return;
    const allClips = [
      BLACKSMITH_GREETING_CLIP,
      ...BLACKSMITH_IDLE_CLIPS,
      ...BLACKSMITH_PURCHASE_CLIPS,
      SCRIBE_GREETING_CLIP,
      ...SCRIBE_IDLE_CLIPS,
      ...SCRIBE_PURCHASE_CLIPS,
      SCRIBE_SECRET_WHISPER_CLIP,
      SCRIBE_SECRET_REVEAL_CLIP,
      ...KNIGHT_CAPTURE_CLIPS,
    ];
    for (const clip of allClips) {
      if (!this.merchantRawBytes.has(clip.url)) {
        const p = fetch(clip.url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .catch(() => null);
        this.merchantRawBytes.set(clip.url, p);
      }
    }
  }

  public prefetchKnightCaptureVoices(): void {
    if (typeof fetch === 'undefined') return;
    for (const clip of KNIGHT_CAPTURE_CLIPS) {
      if (!this.merchantRawBytes.has(clip.url)) {
        const p = fetch(clip.url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .catch(() => null);
        this.merchantRawBytes.set(clip.url, p);
      }
    }
  }

  public prefetchDungeonCaptainVoices(): void {
    if (typeof fetch === 'undefined') return;
    const allClips = [
      ...Object.values(DUNGEON_CAPTAIN_CLIPS),
      ...Object.values(KING_DIALOGUE_CLIPS),
    ];
    for (const clip of allClips) {
      if (!this.merchantRawBytes.has(clip.url)) {
        const p = fetch(clip.url)
          .then((res) => (res.ok ? res.arrayBuffer() : null))
          .catch(() => null);
        this.merchantRawBytes.set(clip.url, p);
      }
    }
  }

  /** Iron dungeon key turn, heavy lock bolt clack, and slow rusty cell gate hinge creak */
  public playIronCellGateUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputDestination(ctx);

    // 1. Key teeth rattle + bolt slide
    [0, 0.14].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 1180 : 860, now + offset);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 640 : 410, now + offset + 0.08);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.095);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + offset);
      osc.stop(now + offset + 0.1);
    });

    // 2. Slow iron hinge groan as the heavy cell gate swings open
    const creak = ctx.createOscillator();
    const creakFilter = ctx.createBiquadFilter();
    const creakGain = ctx.createGain();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(215, now + 0.24);
    creak.frequency.linearRampToValueAtTime(290, now + 0.52);
    creak.frequency.linearRampToValueAtTime(175, now + 0.85);
    creakFilter.type = 'bandpass';
    creakFilter.frequency.value = 540;
    creakFilter.Q.value = 5.5;
    creakGain.gain.setValueAtTime(0.0008, now + 0.24);
    creakGain.gain.linearRampToValueAtTime(0.055, now + 0.34);
    creakGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.88);
    creak.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(out);
    creak.start(now + 0.24);
    creak.stop(now + 0.9);
  }

  /** Deep resonant castle tower bell toll for each hour passing during dungeon timelapse */
  public playTimeChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputDestination(ctx);

    const freqs = [196, 392, 587.3];
    const gains = [0.09, 0.04, 0.018];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.992, now + 1.5);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(gains[idx], now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + 1.55);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 1.6);
    });
  }

  /** Armored knight boot stomp on cobblestone + subtle steel plate clink */
  public playArmorMarchStep(heavy = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputDestination(ctx);
    const pitchVar = 0.92 + Math.random() * 0.16;

    // 1. Heavy leather/iron boot impact on stone
    const heel = ctx.createOscillator();
    const heelGain = ctx.createGain();
    heel.type = 'sine';
    heel.frequency.setValueAtTime((heavy ? 118 : 132) * pitchVar, now);
    heel.frequency.exponentialRampToValueAtTime(42, now + 0.085);
    heelGain.gain.setValueAtTime(0.001, now);
    heelGain.gain.linearRampToValueAtTime(heavy ? 0.13 : 0.085, now + 0.008);
    heelGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
    heel.connect(heelGain);
    heelGain.connect(out);
    heel.start(now);
    heel.stop(now + 0.105);

    // 2. Metallic armor plate / chainmail jingle
    const clink = ctx.createOscillator();
    const clinkFilter = ctx.createBiquadFilter();
    const clinkGain = ctx.createGain();
    clink.type = 'triangle';
    clink.frequency.setValueAtTime((heavy ? 1420 : 1680) * pitchVar, now + 0.012);
    clink.frequency.exponentialRampToValueAtTime(720 * pitchVar, now + 0.075);
    clinkFilter.type = 'bandpass';
    clinkFilter.frequency.value = 1850;
    clinkFilter.Q.value = 4.6;
    clinkGain.gain.setValueAtTime(0.0006, now + 0.012);
    clinkGain.gain.linearRampToValueAtTime(heavy ? 0.036 : 0.024, now + 0.018);
    clinkGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.082);
    clink.connect(clinkFilter);
    clinkFilter.connect(clinkGain);
    clinkGain.connect(out);
    clink.start(now + 0.012);
    clink.stop(now + 0.09);
  }

  /** Abrupt cloth & armor scuffle when the royal guards seize the protagonist */
  public playGrabStruggle(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputDestination(ctx);

    const rustle = ctx.createBufferSource();
    rustle.buffer = this.getBrownNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.linearRampToValueAtTime(340, now + 0.28);
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    rustle.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    rustle.start(now, 0.1, 0.34);

    // Gauntlet grip impact + armor clatter
    [0, 0.07].forEach((offset, i) => {
      const thud = ctx.createOscillator();
      const thudG = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(145 - i * 25, now + offset);
      thud.frequency.exponentialRampToValueAtTime(48, now + offset + 0.09);
      thudG.gain.setValueAtTime(0.14, now + offset);
      thudG.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
      thud.connect(thudG);
      thudG.connect(out);
      thud.start(now + offset);
      thud.stop(now + offset + 0.11);
    });
  }

  /** Heavy echoing iron prison cell gate slam + deadbolt lock inside the castle dungeon */
  public playIronCellGateSlam(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputDestination(ctx);

    const convolver = ctx.createConvolver();
    convolver.buffer = this.getStoneReverbBuffer(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    convolver.connect(wet);
    wet.connect(out);

    // Low iron-on-stone slam boom
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(112, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.28, now + 0.01);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    boom.connect(boomGain);
    boomGain.connect(out);
    boomGain.connect(convolver);
    boom.start(now);
    boom.stop(now + 0.36);

    // Resonant metallic iron bar clang harmonics
    const metalFreqs = [312, 548, 864, 1340];
    metalFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.48);
      g.gain.setValueAtTime(0.065 / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.42 - idx * 0.04);
      osc.connect(g);
      g.connect(out);
      g.connect(convolver);
      osc.start(now);
      osc.stop(now + 0.5);
    });

    // Heavy padlock / iron bolt turn 0.36s after the bars slam shut
    const boltT = now + 0.36;
    const bolt = ctx.createOscillator();
    const boltF = ctx.createBiquadFilter();
    const boltG = ctx.createGain();
    bolt.type = 'triangle';
    bolt.frequency.setValueAtTime(680, boltT);
    bolt.frequency.exponentialRampToValueAtTime(220, boltT + 0.09);
    boltF.type = 'bandpass';
    boltF.frequency.value = 960;
    boltF.Q.value = 3.6;
    boltG.gain.setValueAtTime(0.11, boltT);
    boltG.gain.exponentialRampToValueAtTime(0.0008, boltT + 0.11);
    bolt.connect(boltF);
    boltF.connect(boltG);
    boltG.connect(out);
    boltG.connect(convolver);
    bolt.start(boltT);
    bolt.stop(boltT + 0.12);
  }

  private async ensureMerchantBuffer(url: string, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.merchantBuffers.get(url);
    if (cached) return cached;

    const existingPromise = this.merchantDecodePromises.get(url);
    if (existingPromise) return existingPromise;

    this.prefetchPlazaMerchantVoices();
    let rawPromise = this.merchantRawBytes.get(url);
    if (!rawPromise && typeof fetch !== 'undefined') {
      rawPromise = fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .catch(() => null);
      this.merchantRawBytes.set(url, rawPromise);
    }
    if (!rawPromise) return null;

    const decodePromise = rawPromise
      .then((bytes) => (bytes ? ctx.decodeAudioData(bytes.slice(0)) : null))
      .then((buf) => {
        if (buf) this.merchantBuffers.set(url, buf);
        return buf;
      })
      .catch(() => null);

    this.merchantDecodePromises.set(url, decodePromise);
    return decodePromise;
  }

  public stopMerchantVoice(): void {
    this.merchantActiveToken += 1;
    if (this.merchantVoiceEndTimer !== null) {
      window.clearTimeout(this.merchantVoiceEndTimer);
      this.merchantVoiceEndTimer = null;
    }
    if (this.merchantVoiceSource) {
      try {
        this.merchantVoiceSource.onended = null;
        this.merchantVoiceSource.stop();
        this.merchantVoiceSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.merchantVoiceSource = null;
    }
    if (this.merchantVoiceGain) {
      try {
        this.merchantVoiceGain.disconnect();
      } catch {
        // Ignore cleanup
      }
      this.merchantVoiceGain = null;
    }
    if (this.merchantAnalyser) {
      try {
        this.merchantAnalyser.disconnect();
      } catch {
        // Ignore cleanup
      }
      this.merchantAnalyser = null;
    }
    this.merchantAnalyserData = null;
  }

  public async playMerchantVoice(
    url: string,
    durationSec: number,
    onEnded?: () => void
  ): Promise<void> {
    this.stopMerchantVoice();
    if (this.muted || !this.voiceEnabled || this.speechVolume <= 0.005) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    const token = this.merchantActiveToken;
    const buffer = await this.ensureMerchantBuffer(url, ctx);
    if (
      !buffer ||
      token !== this.merchantActiveToken ||
      this.muted ||
      !this.voiceEnabled ||
      this.speechVolume <= 0.005
    ) {
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.value = Math.min(1.25, 1.05 * this.speechVolume);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.42;

    src.connect(gain);
    gain.connect(analyser);
    analyser.connect(this.getOutputDestination(ctx));

    this.merchantVoiceSource = src;
    this.merchantVoiceGain = gain;
    this.merchantAnalyser = analyser;
    this.merchantAnalyserData = new Uint8Array(new ArrayBuffer(analyser.fftSize));

    const finish = () => {
      if (token !== this.merchantActiveToken) return;
      this.stopMerchantVoice();
      onEnded?.();
    };

    src.onended = finish;
    src.start(ctx.currentTime);

    const safeDur = Math.max(durationSec, buffer.duration) + 0.3;
    this.merchantVoiceEndTimer = window.setTimeout(finish, safeDur * 1000);
  }

  /**
   * Returns 0..1 normalized live vocal amplitude for audio-synced lip-sync,
   * or -1 if no merchant voice analyser is currently active.
   */
  public getMerchantMouthLevel(): number {
    if (!this.merchantAnalyser || !this.merchantAnalyserData || !this.merchantVoiceSource) {
      return -1;
    }
    this.merchantAnalyser.getByteTimeDomainData(this.merchantAnalyserData);
    let sumSq = 0;
    const len = this.merchantAnalyserData.length;
    for (let i = 0; i < len; i++) {
      const v = (this.merchantAnalyserData[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, len));
    return Math.min(1, rms * 5.2);
  }

  private tapeMotorNodes: AudioNode[] = [];
  private tapeMotorGain: GainNode | null = null;

  public playTapeButtonClick(kind: 'play' | 'stop' | 'seek' = 'play'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Tactile heavy plastic cassette-deck mechanical switch clunk
    const clunk = ctx.createOscillator();
    const clunkGain = ctx.createGain();
    clunk.type = 'triangle';
    const startHz = kind === 'play' ? 420 : kind === 'stop' ? 310 : 520;
    const endHz = kind === 'play' ? 118 : kind === 'stop' ? 84 : 165;
    clunk.frequency.setValueAtTime(startHz, now);
    clunk.frequency.exponentialRampToValueAtTime(endHz, now + 0.048);
    clunkGain.gain.setValueAtTime(0.11, now);
    clunkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.056);
    clunk.connect(clunkGain);
    clunkGain.connect(this.getOutputDestination(ctx));
    clunk.start(now);
    clunk.stop(now + 0.06);

    // Secondary metallic spring latch snap
    const snap = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snap.type = 'square';
    snap.frequency.setValueAtTime(kind === 'stop' ? 1150 : 1480, now + 0.022);
    snap.frequency.exponentialRampToValueAtTime(340, now + 0.05);
    snapGain.gain.setValueAtTime(0.036, now + 0.022);
    snapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.054);
    snap.connect(snapGain);
    snapGain.connect(this.getOutputDestination(ctx));
    snap.start(now + 0.022);
    snap.stop(now + 0.058);
  }

  public startTapeMotorHum(fastSeek = false): void {
    this.stopTapeMotorHum();
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    const targetVol = (fastSeek ? 0.065 : 0.034) * Math.max(0.25, this.musicVolume);
    master.gain.setValueAtTime(0.0008, now);
    master.gain.linearRampToValueAtTime(targetVol, now + 0.08);
    master.connect(this.getOutputDestination(ctx));

    // Gentle analog tape hiss filtered like a real compact cassette
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.getBrownNoiseBuffer(ctx);
    noiseSrc.loop = true;
    const hissBand = ctx.createBiquadFilter();
    hissBand.type = 'bandpass';
    hissBand.frequency.value = fastSeek ? 2400 : 1450;
    hissBand.Q.value = fastSeek ? 1.1 : 0.7;
    const hissGain = ctx.createGain();
    hissGain.gain.value = fastSeek ? 0.75 : 0.55;

    noiseSrc.connect(hissBand);
    hissBand.connect(hissGain);
    hissGain.connect(master);

    // Subtle DC capstan motor whir
    const motorOsc = ctx.createOscillator();
    motorOsc.type = 'triangle';
    motorOsc.frequency.value = fastSeek ? 215 : 88;
    const motorFilter = ctx.createBiquadFilter();
    motorFilter.type = 'lowpass';
    motorFilter.frequency.value = fastSeek ? 540 : 210;
    const motorGain = ctx.createGain();
    motorGain.gain.value = fastSeek ? 0.42 : 0.28;

    motorOsc.connect(motorFilter);
    motorFilter.connect(motorGain);
    motorGain.connect(master);

    noiseSrc.start(now);
    motorOsc.start(now);

    this.tapeMotorGain = master;
    this.tapeMotorNodes = [noiseSrc, motorOsc, master];
  }

  public stopTapeMotorHum(): void {
    const ctx = this.ctx;
    const nodes = this.tapeMotorNodes;
    const gain = this.tapeMotorGain;
    this.tapeMotorNodes = [];
    this.tapeMotorGain = null;
    if (!nodes.length) return;
    if (ctx && gain) {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.03);
      } catch {
        // Ignore ramp error
      }
    }
    window.setTimeout(() => {
      for (const node of nodes) {
        try {
          if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
            (node as OscillatorNode).stop();
          }
          node.disconnect();
        } catch {
          // Ignore cleanup
        }
      }
    }, 120);
  }

  public playSecretWallSlide(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = 1.85;

    // Deep low-pass grinding rumble (heavy wood & masonry sliding apart)
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.08 * white) / 1.08;
      data[i] = last * 2.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(115, now);
    filter.frequency.linearRampToValueAtTime(210, now + 0.45);
    filter.frequency.exponentialRampToValueAtTime(75, now + duration);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.28, now + 0.14);
    noiseGain.gain.setValueAtTime(0.22, now + 1.25);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.getOutputDestination(ctx));
    noise.start(now);
    noise.stop(now + duration);

    // Sub-bass resonant stone drag
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(52, now);
    sub.frequency.linearRampToValueAtTime(42, now + duration);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.16, now + 0.18);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    sub.connect(subGain);
    subGain.connect(this.getOutputDestination(ctx));
    sub.start(now);
    sub.stop(now + duration);

    // End latch thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(78, now + duration - 0.16);
    thud.frequency.exponentialRampToValueAtTime(28, now + duration + 0.08);
    thudGain.gain.setValueAtTime(0.001, now + duration - 0.16);
    thudGain.gain.linearRampToValueAtTime(0.22, now + duration - 0.13);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.09);
    thud.connect(thudGain);
    thudGain.connect(this.getOutputDestination(ctx));
    thud.start(now + duration - 0.16);
    thud.stop(now + duration + 0.1);
  }

  public playHeadstoneCrack(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sharp stone fracture crack + crumbling gravel rattle
    const dur = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const crack = t < 0.08 ? Math.pow(1 - t / 0.08, 1.5) * 1.4 : 0;
      const crumble =
        t > 0.06
          ? Math.exp(-(t - 0.06) * 4.5) * (0.4 + 0.6 * Math.sin(i * 0.03) * Math.sin(i * 0.007))
          : 0;
      d[i] = (Math.random() * 2 - 1) * (crack + crumble);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.frequency.exponentialRampToValueAtTime(340, now + dur);
    bp.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.getOutputDestination(ctx));
    src.start(now);
    src.stop(now + dur);

    // Heavy stone bass snap
    const bass = ctx.createOscillator();
    const bg = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(112, now);
    bass.frequency.exponentialRampToValueAtTime(32, now + 0.22);
    bg.gain.setValueAtTime(0.24, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    bass.connect(bg);
    bg.connect(this.getOutputDestination(ctx));
    bass.start(now);
    bass.stop(now + 0.25);
  }

  public playUiClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.getOutputDestination(ctx));
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const soundEngine = new SoundEngine();
