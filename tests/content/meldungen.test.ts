import { describe, expect, it } from 'vitest';
import {
  ganzerLauf,
  programmAus,
  type Ausruestung,
  type EndeEreignis,
  type ProgrammNotation,
} from '../../src/core';
import { faehigkeitenFuer, ladeLevel, type SpielLevel } from '../../src/content/level';
import { brauchtWerkstatt, hilfreichesTeil, meldungZumEnde } from '../../src/content/meldungen';

const level = ladeLevel(
  {
    id: '9-1',
    titel: 'Test',
    auftrag: 'Fahr zum Pilz.',
    raster: ['R s P', '. B .'],
    objekte: { P: { art: 'ding', aussehen: 'pilz', id: 'pilz' }, B: { art: 'blume', id: 'blume' } },
    ziele: [{ typ: 'neben', objekt: 'pilz' }],
    ausruestung: { antrieb: 'raeder', werkzeug: 'giesskanne' },
    kartenplaetze: 6,
    bonus: 4,
    referenzloesung: ['runter', 'hoch'],
  },
  9,
);

function meldung(notation: ProgrammNotation): string | null {
  const e = ganzerLauf(programmAus(notation), level.geladen, faehigkeitenFuer(level.ausruestung));
  return meldungZumEnde(e[e.length - 1] as EndeEreignis, level.geladen);
}

describe('Meldungen des Roboters', () => {
  it('nennt Gelände und Rand', () => {
    expect(meldung(['rechts'])).toBe('Autsch, ein Stein!');
    expect(meldung(['links'])).toBe('Hier ist der Rand.');
  });

  it('nennt das Objekt, das im Weg steht', () => {
    expect(meldung(['runter', 'rechts'])).toBe('Vorsicht, nicht auf die Blume!');
  });

  it('sagt, was am Ende noch fehlt', () => {
    expect(meldung(['runter'])).toBe('Ich bin noch nicht beim Pilz.');
  });

  it('erklärt leere Aktionen', () => {
    expect(meldung(['giessen', 'giessen'])).toBe('Hier ist keine durstige Blume.');
  });
});

/** Ein Werkstatt-Level: Matsch, Hecke und Wasser, dahinter ein hungriger Hase. */
const garten = ladeLevel(
  {
    id: '9-2',
    titel: 'Test',
    auftrag: 'Bring die Möhre zum Hasen.',
    raster: ['R M m . H', '. . h . .', '. . w w .'],
    objekte: { M: { art: 'moehre' }, H: { art: 'hasenbau' } },
    ziele: [{ typ: 'alleSatt' }],
    ausruestung: { antrieb: 'raeder', werkzeug: 'giesskanne' },
    teile: ['ketten', 'federn', 'greifzange', 'fluegel'],
    kartenplaetze: 10,
    bonus: 8,
    referenzloesung: {
      ausruestung: { antrieb: 'ketten', werkzeug: 'greifzange' },
      programm: ['aufheben', 'rechts', 'rechts', 'rechts', 'ablegen'],
    },
    erwartung: { loesbarMit: [{ antrieb: 'ketten', werkzeug: 'greifzange' }] },
  },
  9,
);

function ende(l: SpielLevel, a: Ausruestung, notation: ProgrammNotation): EndeEreignis {
  const e = ganzerLauf(programmAus(notation), l.geladen, faehigkeitenFuer(a));
  return e[e.length - 1] as EndeEreignis;
}

function tipp(a: Ausruestung, notation: ProgrammNotation): string | null {
  return hilfreichesTeil(ende(garten, a, notation), garten, a)?.id ?? null;
}

describe('Welches Teil fehlt?', () => {
  const zange = { antrieb: 'raeder', werkzeug: 'greifzange' };

  it('schlägt das Teil für das Gelände vor', () => {
    expect(tipp(zange, ['aufheben', 'rechts', 'rechts'])).toBe('ketten');
    expect(tipp(zange, ['runter', 'rechts', 'rechts'])).toBe('federn');
    expect(tipp(zange, ['runter', 'runter', 'rechts', 'rechts'])).toBe('fluegel');
  });

  it('nennt die Greifzange, wenn Karten oder Werkzeug fehlen', () => {
    const start = garten.ausruestung;
    expect(tipp(start, ['runter'])).toBe('greifzange');
    expect(tipp(zange, ['runter'])).toBeNull();
  });

  it('schweigt, wenn das Teil schon dran ist oder die Werkstatt fehlt', () => {
    const ketten = { antrieb: 'ketten', werkzeug: 'greifzange' };
    expect(tipp(ketten, ['aufheben', 'rechts', 'rechts', 'rechts', 'rechts'])).toBeNull();
    const e = ende(level, level.ausruestung, ['rechts']);
    expect(hilfreichesTeil(e, level, level.ausruestung)).toBeNull();
  });

  it('ruft die Werkstatt, wenn das Werkzeug für das Ziel fehlt', () => {
    expect(brauchtWerkstatt(garten, garten.ausruestung)).toBe(true);
    expect(brauchtWerkstatt(garten, zange)).toBe(false);
    expect(brauchtWerkstatt(level, level.ausruestung)).toBe(false);
  });
});
