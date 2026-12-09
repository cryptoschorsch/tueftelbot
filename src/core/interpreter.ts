import type { Ereignis } from './ereignisse';
import type { GeladenesLevel } from './level';
import { zaehleKarten, type KartenPfad, type Knoten } from './programm';
import { schritt } from './regeln';
import type { Roboterfaehigkeiten } from './teile';
import { alleErfuellt, istEndZiel, offeneZiele } from './ziele';
import type { Zustand } from './zustand';

export const MAX_SCHRITTE = 200;

/**
 * Führt ein Programm aus und liefert Schritt für Schritt Ereignisse.
 * Der Lauf endet immer mit genau einem Ende-Ereignis.
 */
export function* ausfuehren(
  programm: readonly Knoten[],
  level: GeladenesLevel,
  faehigkeiten: Roboterfaehigkeiten,
  optionen: { maxSchritte?: number } = {},
): Generator<Ereignis, void> {
  const maxSchritte = optionen.maxSchritte ?? MAX_SCHRITTE;
  // Nur wenn alle Ziele Sofort-Ziele sind, endet ein Lauf, sobald sie erfüllt sind.
  const sofortFertig = level.ziele.every((z) => !istEndZiel(z));
  const karten = zaehleKarten(programm);
  let zustand: Zustand = level.start;
  let schritte = 0;

  // Liefert true, wenn der Lauf beendet ist.
  function* lauf(knoten: readonly Knoten[], vorne: KartenPfad): Generator<Ereignis, boolean> {
    for (const [i, k] of knoten.entries()) {
      const pfad = [...vorne, i];
      if (k.typ === 'wiederhole') {
        for (let runde = 1; runde <= k.mal; runde++) {
          yield { art: 'runde', pfad, runde, von: k.mal, nachher: zustand };
          if (yield* lauf(k.inhalt, pfad)) return true;
        }
        continue;
      }
      if (schritte >= maxSchritte) {
        yield { art: 'schrittgrenze', nachher: zustand };
        return true;
      }
      schritte++;
      const ergebnis = schritt(level, zustand, faehigkeiten, k.befehl);
      if (!ergebnis.ok) {
        yield {
          art: 'gestoppt',
          pfad,
          befehl: k.befehl,
          grund: ergebnis.grund,
          ...(ergebnis.objekt !== undefined ? { objekt: ergebnis.objekt } : {}),
          ...(ergebnis.bei ? { bei: ergebnis.bei } : {}),
          nachher: zustand,
        };
        return true;
      }
      zustand = ergebnis.zustand;
      yield { ...ergebnis.folge, pfad, befehl: k.befehl, nachher: zustand };
      if (sofortFertig && alleErfuellt(level, zustand)) {
        yield { art: 'geschafft', karten, nachher: zustand };
        return true;
      }
    }
    return false;
  }

  if (yield* lauf(programm, [])) return;
  if (alleErfuellt(level, zustand)) {
    yield { art: 'geschafft', karten, nachher: zustand };
  } else {
    yield { art: 'programmEnde', offeneZiele: offeneZiele(level, zustand), nachher: zustand };
  }
}

/** Sammelt den ganzen Lauf. Höchstens gut 200 Ereignisse, also billig. */
export function ganzerLauf(
  programm: readonly Knoten[],
  level: GeladenesLevel,
  faehigkeiten: Roboterfaehigkeiten,
): Ereignis[] {
  return [...ausfuehren(programm, level, faehigkeiten)];
}
