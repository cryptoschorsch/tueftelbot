/*
 * Der Bildercode: drei Bilder in fester Reihenfolge, z. B. Blume, Stern, Pilz.
 * Damit findet der Online-Speicher den Stand eines Kindes, ohne Namen oder Konto.
 * Läuft im Browser und auf dem Server (api/), deshalb hier keine Importe.
 */

export const BILDER = [
  'blume',
  'pilz',
  'stern',
  'sonne',
  'herz',
  'mond',
  'moehre',
  'tropfen',
  'apfel',
] as const;

export type BildId = (typeof BILDER)[number];

export const CODE_LAENGE = 3;

/** Ein Code als Text, etwa `blume-stern-pilz`. */
export type Bildercode = string;

function istBild(wert: string): wert is BildId {
  return (BILDER as readonly string[]).includes(wert);
}

export function bildercodeAus(bilder: readonly BildId[]): Bildercode {
  return bilder.join('-');
}

export function bilderAus(code: Bildercode): BildId[] {
  return code.split('-').filter(istBild);
}

export function istBildercode(wert: unknown): wert is Bildercode {
  if (typeof wert !== 'string') return false;
  const teile = wert.split('-');
  return teile.length === CODE_LAENGE && teile.every(istBild);
}
