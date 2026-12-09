import { BEWEGUNGEN, type KartenId } from './karten';
import type { Gelaende } from './welt';

export type Steckplatz = 'antrieb' | 'werkzeug' | 'ruecken' | 'kopf';

export const STECKPLAETZE: readonly Steckplatz[] = ['antrieb', 'werkzeug', 'ruecken', 'kopf'];

export type Faehigkeit = 'faehrtDurchMatsch' | 'fliegtUeberWasser' | 'traegtZwei';

/** Was der Kern über ein Teil wissen muss. Name, Spruch und Bild ergänzen die Inhalte. */
export interface TeilDef {
  readonly id: string;
  readonly steckplatz: Steckplatz;
  readonly bringtKarten: readonly KartenId[];
  readonly faehigkeiten: readonly Faehigkeit[];
}

/** Steckplatz → Teil-Id. */
export type Ausruestung = Partial<Record<Steckplatz, string>>;

export type TeilKatalog = Readonly<Record<string, TeilDef>>;

export interface Roboterfaehigkeiten {
  /** Karten, die der Roboter ausführen kann. Pfeile kann jeder Roboter. */
  readonly karten: ReadonlySet<KartenId>;
  readonly befahrbar: ReadonlySet<Gelaende>;
  readonly tragkraft: number;
}

export function faehigkeitenAus(
  ausruestung: Ausruestung,
  katalog: TeilKatalog,
): Roboterfaehigkeiten {
  const karten = new Set<KartenId>(BEWEGUNGEN);
  const befahrbar = new Set<Gelaende>(['gras']);
  let tragkraft = 1;
  for (const [steckplatz, id] of Object.entries(ausruestung)) {
    if (!id) continue;
    const teil = katalog[id];
    if (!teil) throw new Error(`Unbekanntes Teil „${id}“`);
    if (teil.steckplatz !== steckplatz) {
      throw new Error(`Teil „${id}“ gehört an ${teil.steckplatz}, nicht an ${steckplatz}`);
    }
    teil.bringtKarten.forEach((k) => karten.add(k));
    for (const f of teil.faehigkeiten) {
      if (f === 'faehrtDurchMatsch') befahrbar.add('matsch');
      if (f === 'fliegtUeberWasser') befahrbar.add('wasser');
      if (f === 'traegtZwei') tragkraft = 2;
    }
  }
  return { karten, befahrbar, tragkraft };
}
