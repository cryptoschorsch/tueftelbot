/**
 * Zeigt für jedes Level, mit welcher Ausrüstung es geht und wie kurz die Lösung ist.
 * Hilft beim Bauen neuer Level: `npm run level` oder `npm run level -- 2-3 2-4`.
 */
import { mitVite } from './vite-laden.ts';

interface Bericht {
  id: string;
  titel: string;
  groesse: string;
  kartenplaetze: number;
  bonus: number;
  zeilen: string[];
}

const gesucht = process.argv.slice(2);

const berichte = await mitVite(async (lade) => {
  const welten = await lade('/src/content/welten/index.ts');
  const pruefer = await lade('/src/content/levelpruefer.ts');
  // Die Module kommen untypisiert aus Vite; die Formen stehen in src/content.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const alle = welten.ALLE_LEVEL as any[];
  const pruefe = pruefer.pruefeLevel as (l: unknown) => any;
  const ausruestungText = pruefer.ausruestungText as (a: unknown) => string;
  const programmText = pruefer.programmText as (p: unknown) => string;
  /* eslint-enable @typescript-eslint/no-explicit-any */
  return alle
    .filter((l) => gesucht.length === 0 || gesucht.includes(l.id))
    .map((l): Bericht => {
      const bericht = pruefe(l);
      const zeilen = (
        bericht.ergebnisse as {
          ausruestung: unknown;
          loesung: { karten: number; programm: unknown } | null;
          passt: boolean;
        }[]
      ).map((e) => {
        const name = ausruestungText(e.ausruestung).padEnd(34);
        if (!e.loesung) return `  ${name} –`;
        const marke = e.passt ? (e.loesung.karten <= l.bonus ? '★★' : '★ ') : '  ';
        return `  ${name} ${marke} ${String(e.loesung.karten).padStart(2)}: ${programmText(e.loesung.programm)}`;
      });
      const welt = l.geladen.welt;
      return {
        id: l.id,
        titel: l.titel,
        groesse: `${welt.breite}×${welt.hoehe}`,
        kartenplaetze: l.kartenplaetze,
        bonus: l.bonus,
        zeilen,
      };
    });
});

for (const b of berichte) {
  console.log(`${b.id} ${b.titel} (${b.groesse}, ${b.kartenplaetze} Plätze, Bonus bis ${b.bonus})`);
  for (const z of b.zeilen) console.log(z);
}
