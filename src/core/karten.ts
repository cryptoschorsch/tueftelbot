import type { Richtung } from './geometrie';

export type Bewegung = Richtung;
export type HuepfBefehl = 'huepf_hoch' | 'huepf_runter' | 'huepf_links' | 'huepf_rechts';
export type AktionsBefehl = 'giessen' | 'aufheben' | 'ablegen' | 'leuchten';

/** Ein Befehl, den der Roboter ausführt. */
export type BefehlId = Bewegung | HuepfBefehl | AktionsBefehl;

/** Eine Karte in der Palette: ein Befehl oder ein Behälter. */
export type KartenId = BefehlId | 'wiederhole';

export type Kartenart = 'bewegung' | 'aktion' | 'wiederhole';

export const BEWEGUNGEN: readonly Bewegung[] = ['hoch', 'runter', 'links', 'rechts'];

export const HUEPF_RICHTUNG: Readonly<Record<HuepfBefehl, Richtung>> = {
  huepf_hoch: 'hoch',
  huepf_runter: 'runter',
  huepf_links: 'links',
  huepf_rechts: 'rechts',
};

export const ALLE_BEFEHLE: readonly BefehlId[] = [
  'hoch',
  'runter',
  'links',
  'rechts',
  'huepf_hoch',
  'huepf_runter',
  'huepf_links',
  'huepf_rechts',
  'giessen',
  'aufheben',
  'ablegen',
  'leuchten',
];

export const ALLE_KARTEN: readonly KartenId[] = [...ALLE_BEFEHLE, 'wiederhole'];

export function istBewegung(id: KartenId): id is Bewegung {
  return (BEWEGUNGEN as readonly string[]).includes(id);
}

export function istHuepfen(id: KartenId): id is HuepfBefehl {
  return id in HUEPF_RICHTUNG;
}

export function kartenart(id: KartenId): Kartenart {
  if (id === 'wiederhole') return 'wiederhole';
  if (istBewegung(id) || istHuepfen(id)) return 'bewegung';
  return 'aktion';
}
