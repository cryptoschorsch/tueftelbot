import type { BefehlId, KartenId } from './karten';
import { ALLE_BEFEHLE } from './karten';
import type { GeladenesLevel } from './level';
import { befehl, type Knoten } from './programm';
import { schritt } from './regeln';
import type { Roboterfaehigkeiten } from './teile';
import { alleErfuellt } from './ziele';
import { zustandsSchluessel, type Zustand } from './zustand';

/*
 * Level-Prüfer. Nutzt dieselbe Funktion `schritt` wie das Spiel, kann also nicht
 * anderer Meinung sein als der Interpreter.
 *
 * Etappe 1: Breitensuche über Zustände für Programme ohne Schleifen. Dort ist jede Karte
 * genau ein Befehl, also findet die Breitensuche das Programm mit den wenigsten Karten.
 * Etappe 4 ergänzt die Suche mit Wiederhole-Blöcken (siehe docs/architektur.md).
 */

export interface Loesung {
  /** Zahl der gelegten Karten. */
  readonly karten: number;
  readonly programm: readonly Knoten[];
}

export class RechengrenzeErreicht extends Error {
  constructor(grenze: number) {
    super(`Der Löser hat mehr als ${grenze} Zustände besucht und bricht ab.`);
    this.name = 'RechengrenzeErreicht';
  }
}

/** Befehle, die in diesem Level auf der Palette liegen und die der Roboter kann. */
export function verfuegbareBefehle(
  faehigkeiten: Roboterfaehigkeiten,
  kartenFilter?: readonly KartenId[],
): BefehlId[] {
  return ALLE_BEFEHLE.filter(
    (b) => faehigkeiten.karten.has(b) && (!kartenFilter || kartenFilter.includes(b)),
  );
}

interface Eintrag {
  readonly zustand: Zustand;
  readonly vorher: number;
  readonly befehl: BefehlId | null;
}

export function loeseOhneSchleifen(
  level: GeladenesLevel,
  faehigkeiten: Roboterfaehigkeiten,
  befehle: readonly BefehlId[],
  optionen: { maxZustaende?: number } = {},
): Loesung | null {
  const grenze = optionen.maxZustaende ?? 200_000;
  const eintraege: Eintrag[] = [{ zustand: level.start, vorher: -1, befehl: null }];
  const besucht = new Set<string>([zustandsSchluessel(level.start)]);

  for (let kopf = 0; kopf < eintraege.length; kopf++) {
    const aktuell = eintraege[kopf]!;
    for (const b of befehle) {
      const ergebnis = schritt(level, aktuell.zustand, faehigkeiten, b);
      if (!ergebnis.ok) continue;
      const schluessel = zustandsSchluessel(ergebnis.zustand);
      if (besucht.has(schluessel)) continue;
      besucht.add(schluessel);
      eintraege.push({ zustand: ergebnis.zustand, vorher: kopf, befehl: b });
      if (alleErfuellt(level, ergebnis.zustand)) return rueckweg(eintraege, eintraege.length - 1);
      if (besucht.size > grenze) throw new RechengrenzeErreicht(grenze);
    }
  }
  return null;
}

function rueckweg(eintraege: readonly Eintrag[], ende: number): Loesung {
  const befehle: BefehlId[] = [];
  for (let i = ende; i > 0;) {
    const e = eintraege[i]!;
    if (e.befehl) befehle.unshift(e.befehl);
    i = e.vorher;
  }
  return { karten: befehle.length, programm: befehle.map(befehl) };
}
