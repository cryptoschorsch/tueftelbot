import { describe, expect, it } from 'vitest';
import {
  alleAusruestungen,
  gleicheAusruestung,
  passtZu,
  tausche,
  werkstattAngebot,
} from '../../src/core';
import { TEST_KATALOG } from './hilfen';

const START = { antrieb: 'raeder', werkzeug: 'giesskanne' };

describe('Werkstatt-Angebot', () => {
  it('bietet je Steckplatz das Startteil und die neuen Teile', () => {
    expect(werkstattAngebot(START, ['ketten', 'federn', 'fluegel'], TEST_KATALOG)).toEqual([
      { steckplatz: 'antrieb', teile: ['raeder', 'ketten', 'federn'] },
      { steckplatz: 'ruecken', teile: [null, 'fluegel'] },
    ]);
  });

  it('nennt kein Teil doppelt und lässt leere Steckplätze weg', () => {
    expect(werkstattAngebot(START, ['raeder', 'greifzange'], TEST_KATALOG)).toEqual([
      { steckplatz: 'antrieb', teile: ['raeder'] },
      { steckplatz: 'werkzeug', teile: ['giesskanne', 'greifzange'] },
    ]);
    expect(werkstattAngebot(START, [], TEST_KATALOG)).toEqual([]);
  });

  it('lehnt unbekannte Teile ab', () => {
    expect(() => werkstattAngebot(START, ['turbo'], TEST_KATALOG)).toThrowError('turbo');
  });
});

describe('Alle Ausrüstungen', () => {
  it('ohne Teile gibt es nur die Startausrüstung', () => {
    expect(alleAusruestungen(START, [], TEST_KATALOG)).toEqual([START]);
  });

  it('zählt alle Kombinationen auf, die Startausrüstung zuerst', () => {
    const alle = alleAusruestungen(START, ['ketten', 'greifzange', 'fluegel'], TEST_KATALOG);
    expect(alle).toHaveLength(2 * 2 * 2);
    expect(alle[0]).toEqual(START);
    expect(alle).toContainEqual({ antrieb: 'ketten', werkzeug: 'greifzange', ruecken: 'fluegel' });
    expect(alle).toContainEqual({ antrieb: 'raeder', werkzeug: 'giesskanne' });
  });
});

describe('Ausrüstung vergleichen', () => {
  it('tauscht ein Teil oder nimmt es ab', () => {
    const mit = tausche(START, 'ruecken', 'fluegel');
    expect(mit).toEqual({ ...START, ruecken: 'fluegel' });
    expect(tausche(mit, 'ruecken', null)).toEqual(START);
    expect(START).toEqual({ antrieb: 'raeder', werkzeug: 'giesskanne' });
  });

  it('Muster prüfen nur die genannten Steckplätze', () => {
    expect(passtZu(START, { antrieb: 'raeder' })).toBe(true);
    expect(passtZu(START, { antrieb: 'ketten' })).toBe(false);
    expect(passtZu(START, {})).toBe(true);
  });

  it('gleiche Ausrüstung braucht dieselben Teile an allen Steckplätzen', () => {
    expect(gleicheAusruestung(START, { werkzeug: 'giesskanne', antrieb: 'raeder' })).toBe(true);
    expect(gleicheAusruestung(START, { ...START, ruecken: 'fluegel' })).toBe(false);
  });
});
