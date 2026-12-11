import { ALLE_BEFEHLE, type BefehlId } from './karten';

/** Ein Programm ist ein Baum, damit Schleifen und später Wenn-Karten hineinpassen. */
export type Knoten =
  | { readonly typ: 'befehl'; readonly befehl: BefehlId }
  | { readonly typ: 'wiederhole'; readonly mal: number; readonly inhalt: readonly Knoten[] };

/** [2] = dritte Karte; [2, 0] = erste Karte in der dritten. */
export type KartenPfad = readonly number[];

/** Kurzschreibweise in Level-Dateien: ["rechts", {"wiederhole": 3, "inhalt": ["rechts"]}]. */
export type ProgrammNotation = readonly (
  BefehlId | { readonly wiederhole: number; readonly inhalt: readonly BefehlId[] }
)[];

export const WIEDERHOLE_MIN = 2;
export const WIEDERHOLE_MAX = 5;

export function befehl(id: BefehlId): Knoten {
  return { typ: 'befehl', befehl: id };
}

export function programmAus(notation: ProgrammNotation): Knoten[] {
  return notation.map((eintrag) => {
    if (typeof eintrag === 'string') {
      if (!ALLE_BEFEHLE.includes(eintrag)) throw new Error(`Unbekannter Befehl „${eintrag}“`);
      return befehl(eintrag);
    }
    if (eintrag.wiederhole < WIEDERHOLE_MIN || eintrag.wiederhole > WIEDERHOLE_MAX) {
      throw new Error(
        `Wiederhole ${eintrag.wiederhole}×: erlaubt sind ${WIEDERHOLE_MIN} bis ${WIEDERHOLE_MAX}.`,
      );
    }
    return { typ: 'wiederhole', mal: eintrag.wiederhole, inhalt: eintrag.inhalt.map(befehl) };
  });
}

function nurBefehl(k: Knoten): BefehlId {
  if (k.typ !== 'befehl') throw new Error('Verschachtelte Schleifen gibt es in Version 1 nicht.');
  return k.befehl;
}

export function alsNotation(programm: readonly Knoten[]): ProgrammNotation {
  return programm.map((k) =>
    k.typ === 'befehl' ? k.befehl : { wiederhole: k.mal, inhalt: k.inhalt.map(nurBefehl) },
  );
}

/** Gelegte Karten inklusive Wiederhole-Karten. Zählt für den Bonus-Stern. */
export function zaehleKarten(programm: readonly Knoten[]): number {
  return programm.reduce(
    (summe, k) => summe + 1 + (k.typ === 'wiederhole' ? zaehleKarten(k.inhalt) : 0),
    0,
  );
}

export function knotenAnPfad(programm: readonly Knoten[], pfad: KartenPfad): Knoten | undefined {
  let ebene: readonly Knoten[] = programm;
  let knoten: Knoten | undefined;
  for (const i of pfad) {
    knoten = ebene[i];
    if (!knoten) return undefined;
    ebene = knoten.typ === 'wiederhole' ? knoten.inhalt : [];
  }
  return knoten;
}
