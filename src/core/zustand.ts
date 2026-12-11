import type { Feld } from './geometrie';
import type { ObjektStart } from './welt';

/** Veränderlicher Teil eines Objekts. Felder, die für eine Art nicht gelten, bleiben neutral. */
export interface ObjektZustand {
  /** Aufgehobene Möhre: Das Feld ist danach frei. */
  readonly weg: boolean;
  /** Blume. */
  readonly gegossen: boolean;
  /** Hasenbau: wie viele Möhren noch fehlen. */
  readonly hunger: number;
  /** Laterne. */
  readonly an: boolean;
}

/**
 * Alles, was sich während eines Laufs ändert. Klein und unveränderlich:
 * Jeder Schritt erzeugt einen neuen Zustand.
 */
export interface Zustand {
  readonly roboter: Feld;
  /** Getragene Möhren. */
  readonly traegt: number;
  /** Gleiche Reihenfolge wie die Objektliste des Levels. */
  readonly objekte: readonly ObjektZustand[];
}

export function startZustand(start: Feld, objekte: readonly ObjektStart[]): Zustand {
  return {
    roboter: start,
    traegt: 0,
    objekte: objekte.map((o) => ({
      weg: false,
      gegossen: false,
      hunger: o.art === 'hasenbau' ? (o.hunger ?? 1) : 0,
      an: o.art === 'laterne' ? (o.an ?? false) : false,
    })),
  };
}

/** Eindeutiger Schlüssel über alle Felder des Zustands, für die Besucht-Menge des Lösers. */
export function zustandsSchluessel(z: Zustand): string {
  let s = `${z.roboter.x},${z.roboter.y}|${z.traegt}|`;
  for (const o of z.objekte) {
    s += `${o.weg ? 'w' : ''}${o.gegossen ? 'g' : ''}${o.an ? 'a' : ''}${o.hunger};`;
  }
  return s;
}

export function aendereObjekt(
  z: Zustand,
  index: number,
  aenderung: Partial<ObjektZustand>,
): readonly ObjektZustand[] {
  return z.objekte.map((o, i) => (i === index ? { ...o, ...aenderung } : o));
}
