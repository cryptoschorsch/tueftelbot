import type { Feld } from './geometrie';

/** Gelände eines Feldes. Gras ist immer befahrbar, der Rest hängt von den Teilen ab. */
export type Gelaende = 'gras' | 'stein' | 'hecke' | 'wasser' | 'matsch';

export const ALLE_GELAENDE: readonly Gelaende[] = ['gras', 'stein', 'hecke', 'wasser', 'matsch'];

/**
 * Regel-Rolle eines Objekts. Wie es aussieht (Pilz, Glühwürmchen …), bestimmen die Inhalte
 * über `aussehen`. Ein `ding` hat keine eigenen Regeln: Es steht im Weg und kann Ziel sein.
 */
export type ObjektArt = 'blume' | 'moehre' | 'hasenbau' | 'laterne' | 'ding';

export const ALLE_OBJEKTARTEN: readonly ObjektArt[] = [
  'blume',
  'moehre',
  'hasenbau',
  'laterne',
  'ding',
];

export interface ObjektStart {
  readonly art: ObjektArt;
  readonly feld: Feld;
  /** Für Ziele wie „neben dem Pilz“. */
  readonly id?: string;
  /** Aussehen für die Darstellung; Standard ist die Art. */
  readonly aussehen?: string;
  /** Hasenbau: wie viele Möhren er braucht. Standard 1. */
  readonly hunger?: number;
  /** Laterne: ob sie schon brennt. Standard aus. */
  readonly an?: boolean;
}

/** Unveränderlicher Teil eines Levels. */
export interface Welt {
  readonly breite: number;
  readonly hoehe: number;
  /** Zeile für Zeile, Index = y * breite + x. */
  readonly gelaende: readonly Gelaende[];
  readonly start: Feld;
}

export function imRaster(welt: Welt, feld: Feld): boolean {
  return feld.x >= 0 && feld.y >= 0 && feld.x < welt.breite && feld.y < welt.hoehe;
}

export function feldIndex(welt: Welt, feld: Feld): number {
  return feld.y * welt.breite + feld.x;
}

/** Gelände an einem Feld. Nur für Felder im Raster aufrufen. */
export function gelaendeAn(welt: Welt, feld: Feld): Gelaende {
  const g = welt.gelaende[feldIndex(welt, feld)];
  if (g === undefined) throw new Error(`Feld ${feld.x},${feld.y} liegt nicht im Raster`);
  return g;
}
