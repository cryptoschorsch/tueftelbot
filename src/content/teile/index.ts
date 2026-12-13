import type { TeilDef, TeilKatalog } from '../../core';
import { federn } from './federn';
import { fluegel } from './fluegel';
import { giesskanne } from './giesskanne';
import { greifzange } from './greifzange';
import { ketten } from './ketten';
import { raeder } from './raeder';

/** Ein Teil mit allem, was die Oberfläche braucht. Der Kern sieht nur `TeilDef`. */
export interface TeilInhalt extends TeilDef {
  readonly name: string;
  /** Was der Roboter sagt, wenn man das Teil anbaut. */
  readonly spruch: string;
  /** Was der Roboter sagt, wenn ihm genau dieses Teil fehlt. */
  readonly hilfe?: string;
}

/** Alle Teile. Ein neues Teil ist eine neue Datei plus ein Eintrag hier. */
export const TEILE: readonly TeilInhalt[] = [
  raeder,
  ketten,
  federn,
  giesskanne,
  greifzange,
  fluegel,
];

export const TEIL_KATALOG: TeilKatalog = Object.fromEntries(TEILE.map((t) => [t.id, t]));

export function teilInhalt(id: string): TeilInhalt | undefined {
  return TEILE.find((t) => t.id === id);
}
