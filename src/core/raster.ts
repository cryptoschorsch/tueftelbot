import type { Feld } from './geometrie';
import { LevelFehler } from './level';
import type { Gelaende, ObjektStart, Welt } from './welt';

/**
 * Liest ein Level-Raster wie
 *
 *   ". . . . ."
 *   "R . s B ."
 *
 * Feste Zeichen (klein) sind Gelände, `R` ist der Start. Großbuchstaben sind Objekte und
 * müssen in der Legende des Levels erklärt sein. So fällt ein Tippfehler sofort auf.
 */

export const GELAENDE_ZEICHEN: Readonly<Record<string, Gelaende>> = {
  '.': 'gras',
  s: 'stein',
  h: 'hecke',
  w: 'wasser',
  m: 'matsch',
};

export const START_ZEICHEN = 'R';

export type ObjektLegende = Readonly<Record<string, Omit<ObjektStart, 'feld'>>>;

export function leseRaster(
  zeilen: readonly string[],
  legende: ObjektLegende,
): { welt: Welt; objekte: ObjektStart[] } {
  if (zeilen.length === 0) throw new LevelFehler('Das Raster ist leer.');

  for (const zeichen of Object.keys(legende)) {
    if (!/^[A-Z]$/.test(zeichen) || zeichen === START_ZEICHEN) {
      throw new LevelFehler(
        `Objekt-Zeichen „${zeichen}“: erlaubt sind einzelne Großbuchstaben außer R.`,
      );
    }
  }

  const tabelle = zeilen.map((zeile) => zeile.trim().split(/\s+/));
  const breite = tabelle[0]?.length ?? 0;
  const gelaende: Gelaende[] = [];
  const objekte: ObjektStart[] = [];
  const benutzt = new Set<string>();
  let start: Feld | null = null;

  for (const [y, zeile] of tabelle.entries()) {
    if (zeile.length !== breite) {
      throw new LevelFehler(
        `Rasterzeile ${y + 1} hat ${zeile.length} Felder, die erste hat ${breite}.`,
      );
    }
    for (const [x, zeichen] of zeile.entries()) {
      const wo = `Zeile ${y + 1}, Spalte ${x + 1}`;
      if (zeichen.length !== 1) {
        throw new LevelFehler(`${wo}: „${zeichen}“ ist kein einzelnes Zeichen.`);
      }
      if (zeichen === START_ZEICHEN) {
        if (start) throw new LevelFehler(`${wo}: Es gibt mehr als einen Start (R).`);
        start = { x, y };
        gelaende.push('gras');
        continue;
      }
      const g = GELAENDE_ZEICHEN[zeichen];
      if (g) {
        gelaende.push(g);
        continue;
      }
      const objekt = legende[zeichen];
      if (!objekt) {
        throw new LevelFehler(
          `${wo}: Unbekanntes Zeichen „${zeichen}“. Gelände: . s h w m, Start: R, Objekte stehen unter „objekte“.`,
        );
      }
      benutzt.add(zeichen);
      gelaende.push('gras');
      objekte.push({ ...objekt, feld: { x, y } });
    }
  }

  if (!start) throw new LevelFehler('Das Raster hat keinen Start (R).');
  for (const zeichen of Object.keys(legende)) {
    if (!benutzt.has(zeichen)) {
      throw new LevelFehler(`Objekt „${zeichen}“ ist erklärt, steht aber nicht im Raster.`);
    }
  }

  return {
    welt: { breite, hoehe: tabelle.length, gelaende, start },
    objekte,
  };
}
