/**
 * Farben und Konturen des Bilderbuch-Stils. Quelle: docs/stil.md.
 * Alle Grafiken nutzen diese Werte, damit das Spiel wie aus einem Guss wirkt.
 */

export const TINTE = '#2B2D42';
export const METALL = '#A7B0C2';

export const FARBE = {
  hintergrund: '#EEF5EA',
  papier: '#FFFFFF',
  tinte: TINTE,
  gedaempft: '#5A6078',
  linie: '#D2E2CB',
  moos: '#3E7D5A',
  wiese: '#A9DC8F',
  wieseDunkel: '#8CCB6E',
  zauber: '#6A4FD0',
  zauberHell: '#EFEAFF',
  sonne: '#FFCB47',
  sonneHell: '#FFF4D1',
  bluete: '#FF86B0',
  tau: '#7CCBEA',
  nacht: '#24304F',
  los: '#7DD07A',
  fehler: '#E5484D',
  karteBewegung: '#9AD7F5',
  karteAktion: '#FFD866',
  karteWiederhole: '#8EDB8A',
  karteWenn: '#FFB3CD',
  karteZauber: '#C9B6F7',
} as const;

/** Körperfarben, die man in der Werkstatt wählen kann. */
export const KOERPERFARBEN = {
  minze: '#7FD8C8',
  himmel: '#8FD0F0',
  flieder: '#C9B6F7',
  sonne: '#FFD866',
  rosa: '#FFA9C9',
} as const;

export type Koerperfarbe = keyof typeof KOERPERFARBEN;

/** Dicke Kontur für große Formen. */
export const KONTUR = { stroke: TINTE, strokeWidth: 4, strokeLinejoin: 'round' } as const;
/** Dünnere Kontur für kleine Formen und Details. */
export const KONTUR_DUENN = { stroke: TINTE, strokeWidth: 3, strokeLinejoin: 'round' } as const;
