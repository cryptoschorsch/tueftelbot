import type { TeilDef, TeilKatalog } from '../../core';
import { giesskanne } from './giesskanne';
import { raeder } from './raeder';

/** Ein Teil mit allem, was die Oberfläche braucht. Der Kern sieht nur `TeilDef`. */
export interface TeilInhalt extends TeilDef {
  readonly name: string;
  /** Was der Roboter sagt, wenn man das Teil anbaut. */
  readonly spruch: string;
}

/** Alle Teile. Ein neues Teil ist eine neue Datei plus ein Eintrag hier. */
export const TEILE: readonly TeilInhalt[] = [raeder, giesskanne];

export const TEIL_KATALOG: TeilKatalog = Object.fromEntries(TEILE.map((t) => [t.id, t]));
