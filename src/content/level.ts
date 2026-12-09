import {
  ALLE_KARTEN,
  baueLevel,
  faehigkeitenAus,
  leseRaster,
  LevelFehler,
  programmAus,
  type Ausruestung,
  type GeladenesLevel,
  type KartenId,
  type Knoten,
  type Roboterfaehigkeiten,
} from '../core';
import { levelSchema, weltSchema, type LevelDatei } from './schema';
import { TEIL_KATALOG } from './teile';

/** Ein spielfertiges Level: geprüft, geladen und mit allem, was die Oberfläche braucht. */
export interface SpielLevel {
  readonly id: string;
  readonly weltNummer: number;
  readonly titel: string;
  readonly auftrag: string;
  readonly geladen: GeladenesLevel;
  readonly ausruestung: Ausruestung;
  /** Karten, die das Level erlaubt (ohne Angabe: alle). */
  readonly kartenFilter?: readonly KartenId[];
  readonly kartenplaetze: number;
  readonly bonus: number;
  readonly referenzloesung: { readonly ausruestung: Ausruestung; readonly programm: Knoten[] };
  readonly startprogramm?: Knoten[];
  readonly teile?: readonly string[];
  readonly datei: LevelDatei;
}

export interface SpielWelt {
  readonly nummer: number;
  readonly name: string;
  readonly level: readonly SpielLevel[];
}

function fehlerText(error: {
  issues: readonly { path: readonly PropertyKey[]; message: string }[];
}) {
  return error.issues
    .map((i) => `${i.path.map(String).join('.') || '(Datei)'}: ${i.message}`)
    .join('; ');
}

/** Prüft und lädt eine Level-Datei. Wirft `LevelFehler` mit genauer Meldung. */
export function ladeLevel(roh: unknown, weltNummer: number, quelle = 'Level'): SpielLevel {
  const ergebnis = levelSchema.safeParse(roh);
  if (!ergebnis.success) throw new LevelFehler(`${quelle}: ${fehlerText(ergebnis.error)}`);
  const d = ergebnis.data;
  try {
    const { welt, objekte } = leseRaster(d.raster, d.objekte);
    const geladen = baueLevel(welt, objekte, d.ziele);
    faehigkeitenAus(d.ausruestung, TEIL_KATALOG);
    const ref = Array.isArray(d.referenzloesung)
      ? { ausruestung: d.ausruestung, programm: d.referenzloesung }
      : d.referenzloesung;
    if (d.bonus > d.kartenplaetze) {
      throw new LevelFehler(
        `bonus (${d.bonus}) ist größer als kartenplaetze (${d.kartenplaetze}).`,
      );
    }
    return {
      id: d.id,
      weltNummer,
      titel: d.titel,
      auftrag: d.auftrag,
      geladen,
      ausruestung: d.ausruestung,
      ...(d.karten ? { kartenFilter: d.karten } : {}),
      kartenplaetze: d.kartenplaetze,
      bonus: d.bonus,
      referenzloesung: { ausruestung: ref.ausruestung, programm: programmAus(ref.programm) },
      ...(d.startprogramm ? { startprogramm: programmAus(d.startprogramm) } : {}),
      ...(d.teile ? { teile: d.teile } : {}),
      datei: d,
    };
  } catch (e) {
    const meldung = e instanceof Error ? e.message : String(e);
    throw new LevelFehler(`${quelle} (${d.id}): ${meldung}`);
  }
}

/** Karten auf der Palette: was das Level erlaubt und der Roboter kann, in fester Reihenfolge. */
export function palette(level: SpielLevel, faehigkeiten: Roboterfaehigkeiten): KartenId[] {
  const erlaubt = level.kartenFilter;
  if (erlaubt) return erlaubt.filter((k) => k === 'wiederhole' || faehigkeiten.karten.has(k));
  return ALLE_KARTEN.filter((k) => k !== 'wiederhole' && faehigkeiten.karten.has(k));
}

export function faehigkeitenFuer(ausruestung: Ausruestung): Roboterfaehigkeiten {
  return faehigkeitenAus(ausruestung, TEIL_KATALOG);
}

/** Baut die Welten aus Welt-Manifesten und Level-Dateien. Dateinamen müssen zur Id passen. */
export function baueWelten(
  weltDateien: Record<string, unknown>,
  levelDateien: Record<string, unknown>,
): SpielWelt[] {
  const welten = Object.entries(weltDateien).map(([pfad, roh]) => {
    const ordner = pfad.replace(/\/welt\.json$/, '');
    const w = weltSchema.safeParse(roh);
    if (!w.success) throw new LevelFehler(`${pfad}: ${fehlerText(w.error)}`);
    const level = w.data.level.map((id) => {
      const dateiPfad = `${ordner}/${id}.json`;
      const datei = levelDateien[dateiPfad];
      if (datei === undefined) throw new LevelFehler(`${pfad}: Level ${id} fehlt (${dateiPfad}).`);
      const geladen = ladeLevel(datei, w.data.nummer, dateiPfad);
      if (geladen.id !== id) {
        throw new LevelFehler(`${dateiPfad}: Die id „${geladen.id}“ passt nicht zum Dateinamen.`);
      }
      return geladen;
    });
    return { nummer: w.data.nummer, name: w.data.name, level };
  });
  return welten.sort((a, b) => a.nummer - b.nummer);
}
