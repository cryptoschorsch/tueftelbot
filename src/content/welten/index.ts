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

/**
 * Das Level, das man vorher geschafft haben muss. Null beim allerersten Level.
 * Ein Knobel-Level wartet auf das Level direkt davor. Ein normales Level wartet auf das
 * letzte normale davor, Knobel-Level halten den Weg also nicht auf.
 */
export function vorgaenger(id: string): string | null {
  const i = ALLE_LEVEL.findIndex((l) => l.id === id);
  if (i <= 0) return null;
  if (ALLE_LEVEL[i]!.knobel) return ALLE_LEVEL[i - 1]!.id;
  const davor = ALLE_LEVEL.slice(0, i).filter((l) => !l.knobel);
  return davor[davor.length - 1]?.id ?? null;
}

/** Die Welt, in der dieses Level liegt. */
export function weltVon(id: string): SpielWelt | undefined {
  return WELTEN.find((w) => w.level.some((l) => l.id === id));
}
