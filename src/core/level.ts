import { gleichesFeld } from './geometrie';
import { alleErfuellt, type Ziel } from './ziele';
import { startZustand, type Zustand } from './zustand';
import { feldIndex, gelaendeAn, imRaster, type ObjektStart, type Welt } from './welt';

/** Fehler in Level-Daten, mit einer Meldung, die sagt, was genau nicht stimmt. */
export class LevelFehler extends Error {
  constructor(meldung: string) {
    super(meldung);
    this.name = 'LevelFehler';
  }
}

/** Ein Level in der Form, mit der der Kern rechnet. */
export interface GeladenesLevel {
  readonly welt: Welt;
  readonly objekte: readonly ObjektStart[];
  readonly ziele: readonly Ziel[];
  readonly start: Zustand;
  /** Feldindex → Index in `objekte`. */
  readonly objektAnFeld: ReadonlyMap<number, number>;
}

export function baueLevel(
  welt: Welt,
  objekte: readonly ObjektStart[],
  ziele: readonly Ziel[],
): GeladenesLevel {
  if (!imRaster(welt, welt.start)) throw new LevelFehler('Der Start liegt außerhalb des Rasters.');
  if (gelaendeAn(welt, welt.start) !== 'gras')
    throw new LevelFehler('Der Start muss auf Gras liegen.');
  if (ziele.length === 0) throw new LevelFehler('Das Level hat kein Ziel.');

  const objektAnFeld = new Map<number, number>();
  const ids = new Set<string>();
  objekte.forEach((o, i) => {
    const wo = `Objekt ${i + 1} (${o.art}) bei ${o.feld.x},${o.feld.y}`;
    if (!imRaster(welt, o.feld)) throw new LevelFehler(`${wo} liegt außerhalb des Rasters.`);
    if (gelaendeAn(welt, o.feld) !== 'gras') throw new LevelFehler(`${wo} steht nicht auf Gras.`);
    if (gleichesFeld(o.feld, welt.start)) throw new LevelFehler(`${wo} steht auf dem Start.`);
    const index = feldIndex(welt, o.feld);
    if (objektAnFeld.has(index)) throw new LevelFehler(`${wo}: Dort steht schon ein Objekt.`);
    objektAnFeld.set(index, i);
    if (o.id !== undefined) {
      if (ids.has(o.id)) throw new LevelFehler(`Die Objekt-Id „${o.id}“ gibt es doppelt.`);
      ids.add(o.id);
    }
    if (o.hunger !== undefined && (o.art !== 'hasenbau' || o.hunger < 1)) {
      throw new LevelFehler(`${wo}: hunger gibt es nur bei Hasenbauen, mindestens 1.`);
    }
  });

  for (const ziel of ziele) {
    if (ziel.typ === 'neben' && !ids.has(ziel.objekt)) {
      throw new LevelFehler(`Ziel „neben ${ziel.objekt}“: Kein Objekt hat diese Id.`);
    }
    const art = { alleGegossen: 'blume', alleSatt: 'hasenbau', alleAn: 'laterne' } as const;
    if (ziel.typ !== 'neben' && !objekte.some((o) => o.art === art[ziel.typ])) {
      throw new LevelFehler(`Ziel „${ziel.typ}“: Im Level gibt es kein passendes Objekt.`);
    }
  }

  const level: GeladenesLevel = {
    welt,
    objekte,
    ziele,
    start: startZustand(welt.start, objekte),
    objektAnFeld,
  };
  if (alleErfuellt(level, level.start)) {
    throw new LevelFehler('Die Ziele sind schon am Start erfüllt.');
  }
  return level;
}
