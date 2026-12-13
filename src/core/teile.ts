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

/** Was die Werkstatt an einem Steckplatz anbietet. `null` heißt: nichts anbauen. */
export interface Angebot {
  readonly steckplatz: Steckplatz;
  readonly teile: readonly (string | null)[];
}

/**
 * Das Angebot der Werkstatt: je Steckplatz das Startteil (oder nichts) und die Teile des
 * Levels. Nur Steckplätze, an denen es wirklich etwas zu wählen gibt.
 */
export function werkstattAngebot(
  start: Ausruestung,
  teile: readonly string[],
  katalog: TeilKatalog,
): Angebot[] {
  for (const id of teile) {
    if (!katalog[id]) throw new Error(`Unbekanntes Teil „${id}“`);
  }
  const angebot: Angebot[] = [];
  for (const steckplatz of STECKPLAETZE) {
    const neu = teile.filter((id) => katalog[id]!.steckplatz === steckplatz);
    if (neu.length === 0) continue;
    const liste = [start[steckplatz] ?? null, ...neu];
    angebot.push({ steckplatz, teile: liste.filter((t, i) => liste.indexOf(t) === i) });
  }
  return angebot;
}

/** Die Ausrüstung mit einem anderen Teil an einem Steckplatz. */
export function tausche(
  ausruestung: Ausruestung,
  steckplatz: Steckplatz,
  teil: string | null,
): Ausruestung {
  const neu: Ausruestung = { ...ausruestung };
  if (teil === null) delete neu[steckplatz];
  else neu[steckplatz] = teil;
  return neu;
}

/** Alle Ausrüstungen, die man in der Werkstatt bauen kann. Die Startausrüstung kommt zuerst. */
export function alleAusruestungen(
  start: Ausruestung,
  teile: readonly string[],
  katalog: TeilKatalog,
): Ausruestung[] {
  let alle: Ausruestung[] = [start];
  for (const { steckplatz, teile: wahl } of werkstattAngebot(start, teile, katalog)) {
    alle = alle.flatMap((a) => wahl.map((teil) => tausche(a, steckplatz, teil)));
  }
  return alle;
}

/** Ob eine Ausrüstung zu einem Muster passt: Jeder genannte Steckplatz muss stimmen. */
export function passtZu(ausruestung: Ausruestung, muster: Ausruestung): boolean {
  return STECKPLAETZE.every((s) => muster[s] === undefined || muster[s] === ausruestung[s]);
}

export function gleicheAusruestung(a: Ausruestung, b: Ausruestung): boolean {
  return STECKPLAETZE.every((s) => (a[s] ?? null) === (b[s] ?? null));
}
