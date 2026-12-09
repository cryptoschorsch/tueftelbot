/** Raster-Geometrie: x nach rechts, y nach unten, Ursprung oben links. */

export type Richtung = 'hoch' | 'runter' | 'links' | 'rechts';

export interface Feld {
  readonly x: number;
  readonly y: number;
}

export const VERSATZ: Readonly<Record<Richtung, Feld>> = {
  hoch: { x: 0, y: -1 },
  runter: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

/** Feste Reihenfolge, wenn eine Aktion zwischen mehreren Nachbarn wählen muss. */
export const NACHBAR_REIHENFOLGE: readonly Richtung[] = ['hoch', 'rechts', 'runter', 'links'];

export function verschiebe(feld: Feld, richtung: Richtung, weite = 1): Feld {
  const v = VERSATZ[richtung];
  return { x: feld.x + v.x * weite, y: feld.y + v.y * weite };
}

export function gleichesFeld(a: Feld, b: Feld): boolean {
  return a.x === b.x && a.y === b.y;
}

export function sindNachbarn(a: Feld, b: Feld): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

/** Die vier Nachbarfelder in der festen Reihenfolge hoch, rechts, runter, links. */
export function nachbarn(feld: Feld): Feld[] {
  return NACHBAR_REIHENFOLGE.map((r) => verschiebe(feld, r));
}
