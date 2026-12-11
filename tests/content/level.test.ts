import { describe, expect, it } from 'vitest';
import {
  ganzerLauf,
  loeseOhneSchleifen,
  verfuegbareBefehle,
  zaehleKarten,
  type Knoten,
} from '../../src/core';
import { baueWelten, faehigkeitenFuer, ladeLevel, palette } from '../../src/content/level';
import { pruefeLesetext } from '../../src/content/lesetext';
import { ALLE_LEVEL, WELTEN } from '../../src/content/welten';

function alleKarten(programm: readonly Knoten[]): string[] {
  return programm.flatMap((k) =>
    k.typ === 'befehl' ? [k.befehl] : ['wiederhole', ...alleKarten(k.inhalt)],
  );
}

describe('Welten', () => {
  it('Welt 1 hat die Level 1-1 bis 1-5 in dieser Reihenfolge', () => {
    expect(WELTEN[0]?.name).toBe('Wiesengarten');
    expect(WELTEN[0]?.level.map((l) => l.id)).toEqual(['1-1', '1-2', '1-3', '1-4', '1-5']);
  });
});

describe.each(ALLE_LEVEL.map((l) => [l.id, l] as const))('Level %s', (_id, level) => {
  const f = faehigkeitenFuer(level.ausruestung);
  const karten = palette(level, f);

  it('Titel und Auftrag sind leicht zu lesen', () => {
    expect(pruefeLesetext(level.titel)).toEqual([]);
    expect(pruefeLesetext(level.auftrag)).toEqual([]);
  });

  it('die Referenzlösung schafft das Level und passt in die Leiste', () => {
    const ref = level.referenzloesung;
    const ereignisse = ganzerLauf(ref.programm, level.geladen, faehigkeitenFuer(ref.ausruestung));
    expect(ereignisse[ereignisse.length - 1]?.art).toBe('geschafft');
    expect(zaehleKarten(ref.programm)).toBeLessThanOrEqual(level.kartenplaetze);
    for (const k of alleKarten(ref.programm)) expect(karten).toContain(k);
  });

  it('ist lösbar, und der Bonus-Stern liegt zwischen kürzester Lösung und Leiste', () => {
    const loesung = loeseOhneSchleifen(level.geladen, f, verfuegbareBefehle(f, karten));
    expect(loesung, 'Level ist mit diesen Karten nicht lösbar').not.toBeNull();
    const kuerzeste = loesung!.karten;
    expect(
      level.bonus,
      `kürzeste Lösung hat ${kuerzeste} Karten: ${alleKarten(loesung!.programm).join(' ')}`,
    ).toBeGreaterThanOrEqual(kuerzeste);
    expect(level.bonus).toBeLessThanOrEqual(level.kartenplaetze);
  });

  it('die Palette ist nicht leer', () => {
    expect(karten.length).toBeGreaterThan(0);
  });
});

describe('Level laden', () => {
  const gut = {
    id: '9-1',
    titel: 'Test',
    auftrag: 'Gieß die Blume.',
    raster: ['R . B'],
    objekte: { B: { art: 'blume' } },
    ziele: [{ typ: 'alleGegossen' }],
    ausruestung: { antrieb: 'raeder', werkzeug: 'giesskanne' },
    kartenplaetze: 4,
    bonus: 2,
    referenzloesung: ['rechts', 'giessen'],
  };

  it('lädt eine gültige Datei', () => {
    expect(ladeLevel(gut, 9).id).toBe('9-1');
  });

  it.each([
    [{ ...gut, kartenplaetze: 20 }, 'kartenplaetze'],
    [{ ...gut, extra: 1 }, 'extra'],
    [{ ...gut, ausruestung: { antrieb: 'turbo' } }, 'Unbekanntes Teil'],
    [{ ...gut, bonus: 5 }, 'größer als kartenplaetze'],
    [{ ...gut, raster: ['R . X'] }, 'Unbekanntes Zeichen „X“'],
    [{ ...gut, karten: ['fliegen'] }, 'karten'],
  ])('meldet Fehler verständlich (%#)', (datei, meldung) => {
    expect(() => ladeLevel(datei, 9, 'test.json')).toThrowError(meldung);
  });

  it('prüft, dass die Id zum Dateinamen passt', () => {
    expect(() =>
      baueWelten(
        { './9-test/welt.json': { nummer: 9, name: 'Test', level: ['9-2'] } },
        { './9-test/9-2.json': gut },
      ),
    ).toThrowError('passt nicht zum Dateinamen');
  });
});
