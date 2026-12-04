import { InventoryItem } from './types';

export interface TapeTranscriptLine {
  /** Playback timestamp in seconds when this subtitle appears */
  at: number;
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
}

/**
 * Registry of collectible story cassette tapes.
 * Intentionally empty until the player-defined tape locations and character colors are added.
 */
export const CASSETTE_TAPES: Record<string, CassetteTapeDef> = {};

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
