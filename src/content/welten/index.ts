import { baueWelten, type SpielLevel, type SpielWelt } from '../level';

// Vite sammelt alle Welt- und Level-Dateien beim Bauen ein.
const weltDateien = import.meta.glob<unknown>('./*/welt.json', { eager: true, import: 'default' });
const levelDateien = import.meta.glob<unknown>('./*/*-*.json', { eager: true, import: 'default' });

export const WELTEN: readonly SpielWelt[] = baueWelten(weltDateien, levelDateien);

export const ALLE_LEVEL: readonly SpielLevel[] = WELTEN.flatMap((w) => w.level);

export function findeLevel(id: string): SpielLevel | undefined {
  return ALLE_LEVEL.find((l) => l.id === id);
}

/** Das Level nach diesem, über Weltgrenzen hinweg. */
export function naechstesLevel(id: string): SpielLevel | undefined {
  const i = ALLE_LEVEL.findIndex((l) => l.id === id);
  return i >= 0 ? ALLE_LEVEL[i + 1] : undefined;
}
