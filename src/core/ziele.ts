import { sindNachbarn } from './geometrie';
import type { GeladenesLevel } from './level';
import type { ObjektArt } from './welt';
import type { Zustand } from './zustand';

export type Ziel =
  /** End-Ziel: Das Programm endet neben dem Objekt mit dieser id. */
  | { readonly typ: 'neben'; readonly objekt: string }
  /** Sofort-Ziele: einmal erfüllt, bleiben sie erfüllt. */
  | { readonly typ: 'alleGegossen' }
  | { readonly typ: 'alleSatt' }
  | { readonly typ: 'alleAn' };

/** End-Ziele zählen nur am Programmende, Sofort-Ziele nach jedem Schritt. */
export function istEndZiel(ziel: Ziel): boolean {
  return ziel.typ === 'neben';
}

function alleVonArt(
  level: GeladenesLevel,
  art: ObjektArt,
  pruefe: (i: number) => boolean,
): boolean {
  return level.objekte.every((o, i) => o.art !== art || pruefe(i));
}

export function erfuellt(ziel: Ziel, level: GeladenesLevel, zustand: Zustand): boolean {
  switch (ziel.typ) {
    case 'neben': {
      const index = level.objekte.findIndex((o) => o.id === ziel.objekt);
      const objekt = level.objekte[index];
      if (!objekt || zustand.objekte[index]?.weg) return false;
      return sindNachbarn(zustand.roboter, objekt.feld);
    }
    case 'alleGegossen':
      return alleVonArt(level, 'blume', (i) => zustand.objekte[i]?.gegossen === true);
    case 'alleSatt':
      return alleVonArt(level, 'hasenbau', (i) => zustand.objekte[i]?.hunger === 0);
    case 'alleAn':
      return alleVonArt(level, 'laterne', (i) => zustand.objekte[i]?.an === true);
  }
}

export function alleErfuellt(level: GeladenesLevel, zustand: Zustand): boolean {
  return level.ziele.every((z) => erfuellt(z, level, zustand));
}

export function offeneZiele(level: GeladenesLevel, zustand: Zustand): Ziel[] {
  return level.ziele.filter((z) => !erfuellt(z, level, zustand));
}
