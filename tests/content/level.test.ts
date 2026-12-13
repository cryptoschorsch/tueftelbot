import { describe, expect, it } from 'vitest';
import { ganzerLauf, passtZu, zaehleKarten, type Knoten } from '../../src/core';
import { baueWelten, faehigkeitenFuer, ladeLevel, palette } from '../../src/content/level';
import { ausruestungText, programmText, pruefeLevel } from '../../src/content/levelpruefer';
import { pruefeLesetext } from '../../src/content/lesetext';
import { ALLE_LEVEL, vorgaenger, WELTEN } from '../../src/content/welten';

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

  it('Welt 2 hat sechs Level und zwei Knobel-Level', () => {
    const welt = WELTEN[1]!;
    expect(welt.name).toBe('Gemüsebeet');
    expect(welt.level.filter((l) => !l.knobel).map((l) => l.id)).toEqual([
      '2-1',
      '2-2',
      '2-3',
      '2-4',
      '2-5',
      '2-6',
    ]);
    expect(welt.level.filter((l) => l.knobel).map((l) => l.id)).toEqual(['2-7', '2-8']);
  });

  it('schaltet über Weltgrenzen frei, Knobel-Level halten nicht auf', () => {
    expect(vorgaenger('1-1')).toBeNull();
    expect(vorgaenger('1-2')).toBe('1-1');
    expect(vorgaenger('2-1')).toBe('1-5');
    expect(vorgaenger('2-7')).toBe('2-6');
    expect(vorgaenger('2-8')).toBe('2-7');
  });

  it('Knobel-Level stehen am Ende ihrer Welt', () => {
    for (const welt of WELTEN) {
      const erstesKnobel = welt.level.findIndex((l) => l.knobel);
      if (erstesKnobel < 0) continue;
      expect(welt.level.slice(erstesKnobel).every((l) => l.knobel)).toBe(true);
    }
  });
});

describe.each(ALLE_LEVEL.map((l) => [l.id, l] as const))('Level %s', (_id, level) => {
  const bericht = pruefeLevel(level);
  const uebersicht = bericht.ergebnisse
    .map((e) => `${ausruestungText(e.ausruestung)}: ${e.loesung?.karten ?? '–'}`)
    .join(', ');

  it('Titel und Auftrag sind leicht zu lesen', () => {
    expect(pruefeLesetext(level.titel)).toEqual([]);
    expect(pruefeLesetext(level.auftrag)).toEqual([]);
  });

  it('die Referenzlösung schafft das Level und passt in die Leiste', () => {
    const ref = level.referenzloesung;
    const f = faehigkeitenFuer(ref.ausruestung);
    const ereignisse = ganzerLauf(ref.programm, level.geladen, f);
    expect(ereignisse[ereignisse.length - 1]?.art).toBe('geschafft');
    expect(zaehleKarten(ref.programm)).toBeLessThanOrEqual(level.kartenplaetze);
    const karten = palette(level, f);
    for (const k of alleKarten(ref.programm)) expect(karten).toContain(k);
  });

  it('ist lösbar, und der Bonus-Stern liegt zwischen kürzester Lösung und Leiste', () => {
    const k = bericht.kuerzeste;
    expect(k, `Level ist mit keiner Ausrüstung lösbar (${uebersicht})`).not.toBeNull();
    expect(
      level.bonus,
      `kürzeste Lösung hat ${k!.loesung!.karten} Karten: ${programmText(k!.loesung!.programm)}`,
    ).toBeGreaterThanOrEqual(k!.loesung!.karten);
    expect(level.bonus).toBeLessThanOrEqual(level.kartenplaetze);
  });

  it('geht genau mit den erwarteten Ausrüstungen', () => {
    const muster = level.datei.erwartung?.loesbarMit;
    if (!level.teile) {
      expect(muster, 'erwartung.loesbarMit gibt es nur mit Werkstatt').toBeUndefined();
      return;
    }
    expect(muster, 'Werkstatt-Level brauchen erwartung.loesbarMit').toBeDefined();
    const loesbar = bericht.ergebnisse.filter((e) => e.passt).map((e) => e.ausruestung);
    for (const a of loesbar) {
      expect(
        muster!.some((m) => passtZu(a, m)),
        `geht auch mit ${ausruestungText(a)} (${uebersicht})`,
      ).toBe(true);
    }
    for (const m of muster!) {
      expect(
        loesbar.some((a) => passtZu(a, m)),
        `geht nicht mit ${JSON.stringify(m)} (${uebersicht})`,
      ).toBe(true);
    }
  });

  it('die Palette ist nicht leer', () => {
    expect(palette(level, faehigkeitenFuer(level.ausruestung)).length).toBeGreaterThan(0);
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
    [{ ...gut, teile: ['turbo'] }, 'Unbekanntes Teil'],
    [
      { ...gut, referenzloesung: { ausruestung: { antrieb: 'ketten' }, programm: ['rechts'] } },
      'kann man nicht bauen',
    ],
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
