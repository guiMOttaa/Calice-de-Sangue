import { InventoryItem } from './types';

export interface TapeTranscriptLine {
  /** Playback timestamp in seconds when this subtitle appears */
  at: number;
  /** Optional timestamp in seconds when this subtitle clears (e.g. during tape beeps/pauses) */
  end?: number;
  speaker?: string;
  text: string;
}

export interface CassetteTapeDef {
  id: string;
  /** Short archival stamp printed on the cassette label (e.g. "FITA 01") */
  code: string;
  title: string;
  characterName: string;
  /** Main plastic shell hue of this character's cassette */
  shellColor: string;
  /** Secondary darker bevel shade for the cassette shell */
  shellDarkColor: string;
  /** Character-specific color stripe on the top label */
  accentColor: string;
  /** Paper label tint */
  labelColor: string;
  /** Total runtime in seconds */
  durationSec: number;
  /** Optional real audio file URL under /assets/... */
  audioUrl?: string;
  /** Timed subtitles/transcript lines shown while playing */
  transcript: TapeTranscriptLine[];
  /** When true, the tape player displays its title/code as flickering corrupted glitch text */
  glitchTitle?: boolean;
}

export interface WorldCassettePalette {
  outline: string;
  shell: string;
  topBevel: string;
  label: string;
  stripe: string;
  window: string;
  reels: string;
  ridge: string;
  ridgeHighlight: string;
  glowInnerRgb: string;
  glowOuterRgb: string;
  sparkleRgb: string;
}

/** Original weathered purple palette used by the abandoned house basement tape */
export const PURPLE_TAPE_PALETTE: WorldCassettePalette = {
  outline: '#0e0c14',
  shell: '#2b2836',
  topBevel: '#4a455c',
  label: '#d8ceb8',
  stripe: '#9248e8',
  window: '#181620',
  reels: '#b4aac4',
  ridge: '#1e1b28',
  ridgeHighlight: '#3f3950',
  glowInnerRgb: '188, 138, 255',
  glowOuterRgb: '120, 72, 200',
  sparkleRgb: '238, 224, 255',
};

/** Reddish recolor of the same cassette model for Official Tape 01 */
export const RED_TAPE_PALETTE: WorldCassettePalette = {
  outline: '#14090b',
  shell: '#4a1d22',
  topBevel: '#7c343b',
  label: '#dfd2be',
  stripe: '#d9383a',
  window: '#1c1012',
  reels: '#c9b4b4',
  ridge: '#2c1215',
  ridgeHighlight: '#61262c',
  glowInnerRgb: '232, 82, 84',
  glowOuterRgb: '160, 32, 36',
  sparkleRgb: '255, 214, 214',
};

/** Worn pitch-black palette used for the secret headstone cassette tape */
export const BLACK_WORN_TAPE_PALETTE: WorldCassettePalette = {
  outline: '#040406',
  shell: '#141519',
  topBevel: '#2a2c33',
  label: '#4a4742',
  stripe: '#1f2024',
  window: '#090a0d',
  reels: '#686b73',
  ridge: '#0d0e11',
  ridgeHighlight: '#272930',
  glowInnerRgb: '190, 194, 208',
  glowOuterRgb: '70, 74, 88',
  sparkleRgb: '226, 228, 236',
};

/**
 * Shared compact pixel-art cassette prop renderer used in-world on tables/desks.
 * Keeps every collectible tape visually consistent with the original abandoned-house model.
 */
export function drawWorldCassetteProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  palette: WorldCassettePalette,
  scale = 1,
  rotation = -0.18
): void {
  const glint = 0.5 + 0.5 * Math.sin(time * 2.6 + 0.8);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(rotation);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }
  ctx.imageSmoothingEnabled = false;

  // Tight wood-surface contact shadow beneath the cassette shell
  ctx.fillStyle = 'rgba(10, 7, 12, 0.54)';
  ctx.beginPath();
  ctx.ellipse(1, 4.5, 11.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle ambient dust glint so attentive players spot it on the table/desk
  const halo = ctx.createRadialGradient(0, 0, 1.5, 0, 0, 17);
  halo.addColorStop(0, `rgba(${palette.glowInnerRgb}, ${0.15 + glint * 0.1})`);
  halo.addColorStop(1, `rgba(${palette.glowOuterRgb}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  // Crisp compact pixel-art cassette shell (20x12 px)
  ctx.fillStyle = palette.outline;
  ctx.fillRect(-10, -6, 20, 12);

  // Plastic casing body
  ctx.fillStyle = palette.shell;
  ctx.fillRect(-9, -5, 18, 10);

  // Top bevel highlight
  ctx.fillStyle = palette.topBevel;
  ctx.fillRect(-9, -5, 18, 1);

  // Aged cream paper archival label
  ctx.fillStyle = palette.label;
  ctx.fillRect(-7, -3, 14, 5);

  // Colored ink stripe across the top of the cassette label
  ctx.fillStyle = palette.stripe;
  ctx.fillRect(-7, -3, 14, 2);

  // Central dark glass tape window + twin reels
  ctx.fillStyle = palette.window;
  ctx.fillRect(-5, -1, 10, 3);
  ctx.fillStyle = palette.reels;
  ctx.fillRect(-4, 0, 2, 2);
  ctx.fillRect(2, 0, 2, 2);

  // Bottom tape-head ridge
  ctx.fillStyle = palette.ridge;
  ctx.fillRect(-5, 2, 10, 3);
  ctx.fillStyle = palette.ridgeHighlight;
  ctx.fillRect(-4, 3, 2, 1);
  ctx.fillRect(2, 3, 2, 1);

  if (glint > 0.65) {
    ctx.fillStyle = `rgba(${palette.sparkleRgb}, ${(glint - 0.65) * 1.9})`;
    ctx.fillRect(6, -4, 2, 1);
  }

  ctx.restore();
}

export const OFFICIAL_TAPE_01_ID = 'tape_01_historia';
export const SECRET_TAPE_ID = 'tape_secret_01';

/**
 * Registry of collectible story cassette tapes.
 */
export const CASSETTE_TAPES: Record<string, CassetteTapeDef> = {
  [OFFICIAL_TAPE_01_ID]: {
    id: OFFICIAL_TAPE_01_ID,
    code: 'FITA 01',
    title: 'Fita 01 — História',
    characterName: 'Lucas & Carrion',
    shellColor: '#6d2329',
    shellDarkColor: '#3d1014',
    accentColor: '#d9383a',
    labelColor: '#dfd2be',
    durationSec: 176.57,
    audioUrl: '/assets/aistudio/C_lice_de_Sangue_-_Fita_01_-_Hist_ria_b947d9d1.wav',
    transcript: [
      { at: 1.25, end: 2.85, speaker: 'Lucas', text: 'É... tá gravando?' },
      { at: 3.35, end: 4.55, speaker: 'Lucas', text: 'Eu espero que sim.' },
      {
        at: 5.5,
        end: 9.65,
        speaker: 'Lucas',
        text: 'Bom, eu sou Lucas Whitmore, sou escritor há doze anos',
      },
      {
        at: 9.75,
        end: 15.8,
        speaker: 'Lucas',
        text: 'e tô desenvolvendo o que pode ser um dos maiores livros já feitos da atualidade.',
      },
      {
        at: 16.05,
        end: 18.7,
        speaker: 'Carrion',
        text: 'Como assim "pode ser", moleque?!',
      },
      {
        at: 18.7,
        end: 23.6,
        speaker: 'Carrion',
        text: 'Nós vamos fazer o maior livro da história!',
      },
      {
        at: 23.75,
        end: 27.6,
        speaker: 'Lucas',
        text: 'Calma... esse é só o primeiro dia.',
      },
      {
        at: 27.6,
        end: 31.85,
        speaker: 'Lucas',
        text: 'E esse aqui comigo é o Carrion, é uma entidade da quarta dimensão.',
      },
      {
        at: 31.9,
        end: 35.15,
        speaker: 'Lucas',
        text: 'Nos tornamos parceiros e estamos seguindo esse projeto juntos.',
      },
      { at: 35.2, end: 37.9, speaker: 'Carrion', text: 'E aí!' },
      {
        at: 38.05,
        end: 40.1,
        speaker: 'Lucas',
        text: 'Quero guardar isso como registros,',
      },
      {
        at: 40.15,
        end: 43.9,
        speaker: 'Lucas',
        text: 'para que um dia as pessoas saibam como tudo isso começou.',
      },
      {
        at: 43.95,
        end: 48.95,
        speaker: 'Carrion',
        text: 'Ah, garoto! Você nem imagina o que nos espera!',
      },
      // Beep de transição ~49.0–50.4
      {
        at: 50.45,
        end: 53.05,
        speaker: 'Lucas',
        text: 'Tá... eu tô no segundo dia agora,',
      },
      {
        at: 53.15,
        end: 59.5,
        speaker: 'Lucas',
        text: 'e a gente já conseguiu avançar equivalente a dois meses meus sozinho de trabalho, em um dia apenas.',
      },
      {
        at: 59.6,
        end: 62.1,
        speaker: 'Lucas',
        text: 'Isso é muito doido.',
      },
      {
        at: 62.4,
        end: 67.15,
        speaker: 'Lucas',
        text: 'E acrescentamos personagens e lugares totalmente diferentes.',
      },
      {
        at: 67.35,
        end: 70.95,
        speaker: 'Lucas',
        text: 'Cara, o Carrion tá sendo incrível pra me ajudar a fazer isso.',
      },
      {
        at: 71.35,
        end: 75.25,
        speaker: 'Lucas',
        text: 'E algumas coisas que ele me mostrou é até difícil dizer em palavras,',
      },
      {
        at: 75.25,
        end: 77.2,
        speaker: 'Lucas',
        text: 'e até mesmo colocar no papel.',
      },
      {
        at: 77.45,
        end: 80.5,
        speaker: 'Lucas',
        text: 'Mas... eu acho que eu tô sendo esperançoso demais,',
      },
      {
        at: 80.55,
        end: 83.95,
        speaker: 'Lucas',
        text: 'mas eu acho que a gente vai conseguir finalizar esse livro no prazo.',
      },
      // Beep de transição ~84.0–85.5
      {
        at: 85.55,
        end: 88.8,
        speaker: 'Lucas',
        text: 'Eu acho que a gente tá no terceiro ou quarto dia.',
      },
      {
        at: 89.25,
        end: 91.15,
        speaker: 'Lucas',
        text: 'Eu já perdi as contas.',
      },
      {
        at: 91.4,
        end: 94.0,
        speaker: 'Lucas',
        text: 'O Carrion já me levou a tantos lugares...',
      },
      {
        at: 94.1,
        end: 99.85,
        speaker: 'Lucas',
        text: 'que eu não sei diferenciar do que é real e do que não é.',
      },
      {
        at: 100.3,
        end: 102.3,
        speaker: 'Lucas',
        text: 'É... é um pouco estranho.',
      },
      {
        at: 102.55,
        end: 105.0,
        speaker: 'Lucas',
        text: 'Parece que tem coisas faltando,',
      },
      {
        at: 105.25,
        end: 107.1,
        speaker: 'Lucas',
        text: 'peças que não se encaixam.',
      },
      {
        at: 108.25,
        end: 109.3,
        speaker: 'Lucas',
        text: 'Enfim...',
      },
      {
        at: 109.45,
        end: 112.4,
        speaker: 'Lucas',
        text: 'o livro já tá quase terminando.',
      },
      {
        at: 112.95,
        end: 115.4,
        speaker: 'Lucas',
        text: 'Eu só preciso...',
      },
      {
        at: 115.95,
        end: 117.25,
        speaker: 'Lucas',
        text: 'descansar um pouco.',
      },
      // Beep de transição ~117.3–118.8
      {
        at: 118.75,
        end: 121.6,
        speaker: 'Lucas',
        text: 'Hoje o Carrion ficou bem estranho.',
      },
      {
        at: 122.25,
        end: 128.65,
        speaker: 'Lucas',
        text: 'No meio de uma das nossas aventuras pra tentar pegar ideias pra história do livro...',
      },
      {
        at: 129.2,
        end: 134.85,
        speaker: 'Lucas',
        text: 'é um conceito que ele fala de multiverso, de dimensões, e eu não entendo isso direito,',
      },
      {
        at: 135.1,
        end: 138.1,
        speaker: 'Lucas',
        text: 'mas pra ele parece algo simples de explicar.',
      },
      {
        at: 138.6,
        end: 142.6,
        speaker: 'Lucas',
        text: 'Mas no meio disso, ele ficou estranho.',
      },
      {
        at: 143.4,
        end: 146.9,
        speaker: 'Lucas',
        text: 'Do nada, ele começou a falar com vozes diferentes,',
      },
      {
        at: 146.95,
        end: 150.4,
        speaker: 'Lucas',
        text: 'como se fosse pessoas diferentes dentro dele.',
      },
      {
        at: 150.6,
        end: 152.7,
        speaker: 'Lucas',
        text: 'Isso soou muito bizarro.',
      },
      {
        at: 153.05,
        end: 157.8,
        speaker: 'Lucas',
        text: 'E pra piorar, ele ficou todo preto, com os olhos todos amarelos,',
      },
      {
        at: 158.15,
        end: 160.55,
        speaker: 'Lucas',
        text: 'algo que eu nunca tinha visto ele desse jeito.',
      },
      {
        at: 160.85,
        end: 164.85,
        speaker: 'Lucas',
        text: 'E do nada ele volta ao normal, como se nada tivesse acontecido.',
      },
      {
        at: 165.55,
        end: 168.4,
        speaker: 'Lucas',
        text: 'Eu ainda tô bem assustado com isso.',
      },
      {
        at: 168.65,
        end: 171.65,
        speaker: 'Lucas',
        text: 'E... tô começando a pensar...',
      },
      {
        at: 172.2,
        end: 175.6,
        speaker: 'Lucas',
        text: 'que ter fechado esse contrato não foi uma boa ideia.',
      },
    ],
  },
  [SECRET_TAPE_ID]: {
    id: SECRET_TAPE_ID,
    code: 'ERR#0?',
    title: 'ERRO_0x00',
    characterName: 'Lucas & ???',
    shellColor: '#16171b',
    shellDarkColor: '#07080a',
    accentColor: '#363942',
    labelColor: '#57534d',
    durationSec: 69.9,
    audioUrl: '/assets/aistudio/fita_secreta_eaa6b65d.MP3',
    glitchTitle: true,
    transcript: [
      { at: 0.45, end: 2.6, speaker: 'Lucas', text: 'Ele mexe na minha cabeça.' },
      { at: 2.9, end: 4.75, speaker: 'Lucas', text: 'Eu sei que ele faz isso.' },
      { at: 5.35, end: 9.0, speaker: 'Lucas', text: 'Tem coisas que eu lembro de ter vivido...' },
      { at: 9.7, end: 11.65, speaker: 'Lucas', text: 'e às vezes só some.' },
      { at: 11.8, end: 13.9, speaker: 'Lucas', text: 'Aparece como se fosse flashes,' },
      {
        at: 14.2,
        end: 18.05,
        speaker: 'Lucas',
        text: 'mas eu não consigo ter certeza se isso realmente aconteceu.',
      },
      {
        at: 19.25,
        end: 21.15,
        speaker: 'Lucas',
        text: 'Se alguém estiver ouvindo essa fita...',
      },
      { at: 21.45, end: 23.05, speaker: 'Lucas', text: 'se for eu mesmo...' },
      { at: 23.5, end: 26.6, speaker: 'Lucas', text: 'não confie na entidade Carrion.' },
      { at: 27.15, end: 29.0, speaker: 'Lucas', text: 'Ele brinca com a gente.' },
      { at: 29.05, end: 31.45, speaker: 'Lucas', text: 'Eu não sei qual é o objetivo dele.' },
      { at: 31.8, end: 33.3, speaker: 'Lucas', text: 'Eu escondi um livro' },
      {
        at: 33.6,
        end: 37.85,
        speaker: 'Lucas',
        text: 'com algumas fotos e alguns relatos de tudo o que aconteceu com a gente.',
      },
      { at: 38.25, end: 40.3, speaker: 'Lucas', text: 'E eu nem sei...' },
      { at: 41.05, end: 43.05, speaker: 'Lucas', text: 'se ele já pegou isso ainda.' },
      {
        at: 43.15,
        end: 46.9,
        speaker: 'Lucas',
        text: 'Mas se não, eu tenho certeza que deve estar bem escondido.',
      },
      { at: 47.25, end: 49.45, speaker: 'Lucas', text: 'Se você já não se lembra disso,' },
      { at: 49.55, end: 51.35, speaker: 'Lucas', text: 'ele já apagou a sua memória.' },
      {
        at: 51.65,
        end: 54.35,
        speaker: 'Lucas',
        text: 'E eu não faço ideia de onde você tá agora.',
      },
      { at: 54.7, end: 56.3, speaker: 'Lucas', text: 'Só te digo uma coisa:' },
      { at: 57.1, end: 59.6, speaker: 'Lucas', text: 'tome muito cuidado.' },
      { at: 60.35, end: 61.8, speaker: 'Lucas', text: 'E mais uma coisa...' },
      { at: 61.95, end: 62.65, speaker: 'Lucas', text: 'você—' },
      { at: 62.65, end: 65.1, speaker: 'Carrion', text: 'Olá, amigão!' },
      { at: 65.15, end: 69.5, speaker: 'Carrion', text: 'Pronto para a sua última aventura?' },
    ],
  },
};

export function getTapeDefinition(id: string): CassetteTapeDef | null {
  return CASSETTE_TAPES[id] ?? null;
}

export function getCollectedTapeDefs(collectedIds: string[]): CassetteTapeDef[] {
  const result: CassetteTapeDef[] = [];
  for (const id of collectedIds) {
    const def = CASSETTE_TAPES[id];
    if (def) {
      result.push(def);
    }
  }
  return result;
}

export function createTapePlayerItem(): InventoryItem {
  return {
    id: 'tape_player',
    name: 'Tocador de Fita',
    description:
      'Gravador portátil de fita cassete com alto-falante metálico e alça azul. Permite reproduzir fitas encontradas pelo caminho.',
    inspectDetail:
      'Carcaça escura marcada pelo uso, grade frontal parafusada, contador mecânico de três dígitos e compartimento transparente para fitas cassete.',
    permanent: true,
  };
}
