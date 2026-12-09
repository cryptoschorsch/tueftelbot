import { describe, expect, it } from 'vitest';
import { ganzerLauf, programmAus, type EndeEreignis, type ProgrammNotation } from '../../src/core';
import { faehigkeitenFuer, ladeLevel } from '../../src/content/level';
import { meldungZumEnde } from '../../src/content/meldungen';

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
