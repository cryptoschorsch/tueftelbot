import {
  loeseOhneSchleifen,
  STECKPLAETZE,
  verfuegbareBefehle,
  type Ausruestung,
  type Knoten,
  type Loesung,
} from '../core';
import { ausruestungenFuer, faehigkeitenFuer, palette, type SpielLevel } from './level';

/*
 * Der Level-Prüfer für Werkstatt-Level: Er probiert jede Ausrüstung, die man in der
 * Werkstatt bauen kann, und sucht dafür das kürzeste Programm. Tests und
 * `npm run level` nutzen ihn.
 */

export interface AusruestungsErgebnis {
  readonly ausruestung: Ausruestung;
  /** Kürzeste Lösung mit dieser Ausrüstung, egal wie lang. Null, wenn es gar nicht geht. */
  readonly loesung: Loesung | null;
  /** Ob die kürzeste Lösung in die Leiste passt. */
  readonly passt: boolean;
}

export interface Pruefbericht {
  readonly ergebnisse: readonly AusruestungsErgebnis[];
  /** Die kürzeste Lösung über alle Ausrüstungen. */
  readonly kuerzeste: AusruestungsErgebnis | null;
}

export function pruefeLevel(level: SpielLevel): Pruefbericht {
  const ergebnisse = ausruestungenFuer(level).map((ausruestung) => {
    const f = faehigkeitenFuer(ausruestung);
    const loesung = loeseOhneSchleifen(level.geladen, f, verfuegbareBefehle(f, palette(level, f)));
    return { ausruestung, loesung, passt: !!loesung && loesung.karten <= level.kartenplaetze };
  });
  let kuerzeste: AusruestungsErgebnis | null = null;
  for (const e of ergebnisse) {
    if (e.loesung && (!kuerzeste || e.loesung.karten < kuerzeste.loesung!.karten)) kuerzeste = e;
  }
  return { ergebnisse, kuerzeste };
}

export function ausruestungText(ausruestung: Ausruestung): string {
  return STECKPLAETZE.flatMap((s) => (ausruestung[s] ? [ausruestung[s]] : [])).join(' + ');
}

export function programmText(programm: readonly Knoten[]): string {
  return programm
    .map((k) =>
      k.typ === 'befehl' ? k.befehl : `${k.mal}×(${programmText(k.inhalt).replace(/ /g, ',')})`,
    )
    .join(' ');
}
