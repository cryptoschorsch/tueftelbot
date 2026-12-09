import type { Feld } from './geometrie';
import type { BefehlId } from './karten';
import type { KartenPfad } from './programm';
import type { StoppGrund, Wirkung } from './regeln';
import type { Ziel } from './ziele';
import type { Zustand } from './zustand';

/**
 * Was beim Ausführen passiert. Jedes Ereignis kennt die auslösende Karte (`pfad`) und den
 * Zustand danach (`nachher`). Genau ein Ende-Ereignis beendet jeden Lauf.
 */
export type Ereignis =
  | {
      readonly art: 'bewegt';
      readonly pfad: KartenPfad;
      readonly befehl: BefehlId;
      readonly von: Feld;
      readonly nach: Feld;
      readonly sprung: boolean;
      readonly nachher: Zustand;
    }
  | {
      readonly art: 'gewirkt';
      readonly pfad: KartenPfad;
      readonly befehl: BefehlId;
      readonly wirkung: Wirkung;
      readonly objekte: readonly number[];
      readonly nachher: Zustand;
    }
  | {
      readonly art: 'runde';
      readonly pfad: KartenPfad;
      readonly runde: number;
      readonly von: number;
      readonly nachher: Zustand;
    }
  | EndeEreignis;

export type EndeEreignis =
  | {
      readonly art: 'gestoppt';
      readonly pfad: KartenPfad;
      readonly befehl: BefehlId;
      readonly grund: StoppGrund;
      readonly objekt?: number;
      readonly bei?: Feld;
      readonly nachher: Zustand;
    }
  | { readonly art: 'geschafft'; readonly karten: number; readonly nachher: Zustand }
  | {
      readonly art: 'programmEnde';
      readonly offeneZiele: readonly Ziel[];
      readonly nachher: Zustand;
    }
  | { readonly art: 'schrittgrenze'; readonly nachher: Zustand };

export function istEnde(e: Ereignis): e is EndeEreignis {
  return (
    e.art === 'gestoppt' ||
    e.art === 'geschafft' ||
    e.art === 'programmEnde' ||
    e.art === 'schrittgrenze'
  );
}
