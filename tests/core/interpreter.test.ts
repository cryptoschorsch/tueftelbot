import { describe, expect, it } from 'vitest';
import {
  ausfuehren,
  ganzerLauf,
  istEnde,
  programmAus,
  zaehleKarten,
  type Ereignis,
  type ProgrammNotation,
} from '../../src/core';
import { level, roboter } from './hilfen';

const MIT_KANNE = roboter({ antrieb: 'raeder', werkzeug: 'giesskanne' });

function lauf(
  raster: string[],
  ziele: Parameters<typeof level>[1],
  notation: ProgrammNotation,
  f = MIT_KANNE,
) {
  return ganzerLauf(programmAus(notation), level(raster, ziele), f);
}

const arten = (ereignisse: Ereignis[]) => ereignisse.map((e) => e.art);
const letztes = (ereignisse: Ereignis[]) => ereignisse[ereignisse.length - 1]!;

describe('Interpreter', () => {
  it('liefert pro Karte ein Ereignis mit Pfad und Zustand danach', () => {
    const e = lauf(['R . . B'], [{ typ: 'alleGegossen' }], ['rechts', 'rechts', 'giessen']);
    expect(arten(e)).toEqual(['bewegt', 'bewegt', 'gewirkt', 'geschafft']);
    expect(e[0]).toMatchObject({
      pfad: [0],
      befehl: 'rechts',
      nachher: { roboter: { x: 1, y: 0 } },
    });
    expect(e[2]).toMatchObject({ pfad: [2], wirkung: 'gegossen', objekte: [0] });
    expect(letztes(e)).toMatchObject({ art: 'geschafft', karten: 3 });
  });

  it('endet immer mit genau einem Ende-Ereignis', () => {
    for (const notation of [
      [],
      ['hoch'],
      ['rechts'],
      ['rechts', 'rechts', 'giessen'],
    ] as ProgrammNotation[]) {
      const e = lauf(['R . . B'], [{ typ: 'alleGegossen' }], notation);
      expect(e.filter(istEnde)).toHaveLength(1);
      expect(istEnde(letztes(e))).toBe(true);
    }
  });

  it('stoppt an der Karte, die nicht geht, und nennt sie', () => {
    const e = lauf(['R s B'], [{ typ: 'alleGegossen' }], ['runter', 'rechts', 'giessen']);
    expect(letztes(e)).toMatchObject({
      art: 'gestoppt',
      pfad: [0],
      grund: 'rand',
      befehl: 'runter',
    });
    expect(e).toHaveLength(1);
  });

  it('Sofort-Ziele beenden den Lauf, sobald sie erfüllt sind', () => {
    const e = lauf(['R . B'], [{ typ: 'alleGegossen' }], ['rechts', 'giessen', 'links', 'links']);
    expect(arten(e)).toEqual(['bewegt', 'gewirkt', 'geschafft']);
    expect(letztes(e)).toMatchObject({ karten: 4 });
  });

  it('End-Ziele zählen nur am Programmende: Vorbeifahren reicht nicht', () => {
    const ziel = [{ typ: 'neben' as const, objekt: 'pilz' }];
    const vorbei = lauf(['R . . .', '. P . .'], ziel, ['rechts', 'rechts', 'rechts']);
    expect(letztes(vorbei)).toMatchObject({ art: 'programmEnde', offeneZiele: ziel });

    const dort = lauf(['R . . .', '. P . .'], ziel, [
      'rechts',
      'rechts',
      'rechts',
      'links',
      'links',
    ]);
    expect(letztes(dort)).toMatchObject({ art: 'geschafft' });
  });

  it('meldet offene Ziele am Programmende', () => {
    const e = lauf(['R . B'], [{ typ: 'alleGegossen' }], ['rechts']);
    expect(letztes(e)).toMatchObject({
      art: 'programmEnde',
      offeneZiele: [{ typ: 'alleGegossen' }],
    });
  });

  it('führt Wiederhole aus und kennt den Pfad in der Schleife', () => {
    const e = lauf(
      ['R . . . . . . B'],
      [{ typ: 'alleGegossen' }],
      [{ wiederhole: 3, inhalt: ['rechts', 'rechts'] }, 'giessen'],
    );
    expect(arten(e)).toEqual([
      'runde',
      'bewegt',
      'bewegt',
      'runde',
      'bewegt',
      'bewegt',
      'runde',
      'bewegt',
      'bewegt',
      'gewirkt',
      'geschafft',
    ]);
    expect(e[0]).toMatchObject({ art: 'runde', pfad: [0], runde: 1, von: 3 });
    expect(e[5]).toMatchObject({
      art: 'bewegt',
      pfad: [0, 1],
      nachher: { roboter: { x: 4, y: 0 } },
    });
    expect(e[9]).toMatchObject({ pfad: [1] });
    expect(letztes(e)).toMatchObject({ karten: 4 });
  });

  it('stoppt innerhalb einer Schleife mit dem Pfad der Karte darin', () => {
    const e = lauf(
      ['R . . s B'],
      [{ typ: 'alleGegossen' }],
      [{ wiederhole: 3, inhalt: ['rechts'] }],
    );
    expect(letztes(e)).toMatchObject({ art: 'gestoppt', pfad: [0, 0], grund: 'stein' });
  });

  it('hält nach der Schrittgrenze freundlich an', () => {
    const l = level(['R . B'], [{ typ: 'alleGegossen' }]);
    const programm = programmAus([{ wiederhole: 5, inhalt: ['rechts', 'links'] }]);
    const e = [...ausfuehren(programm, l, MIT_KANNE, { maxSchritte: 3 })];
    expect(letztes(e)).toMatchObject({ art: 'schrittgrenze' });
    expect(e.filter((x) => x.art === 'bewegt')).toHaveLength(3);
  });

  it('ist deterministisch', () => {
    const a = lauf(['R . . B'], [{ typ: 'alleGegossen' }], ['rechts', 'rechts', 'giessen']);
    const b = lauf(['R . . B'], [{ typ: 'alleGegossen' }], ['rechts', 'rechts', 'giessen']);
    expect(a).toEqual(b);
  });

  it('stoppt bei Karten, die der Roboter nicht kann', () => {
    const e = lauf(['R . B'], [{ typ: 'alleGegossen' }], ['rechts', 'giessen'], roboter());
    expect(letztes(e)).toMatchObject({ art: 'gestoppt', pfad: [1], grund: 'karteBrauchtTeil' });
  });
});

describe('Programm', () => {
  it('zählt gelegte Karten inklusive Wiederhole-Karten', () => {
    expect(
      zaehleKarten(programmAus(['rechts', { wiederhole: 3, inhalt: ['rechts', 'hoch'] }])),
    ).toBe(4);
  });

  it('lehnt unerlaubte Wiederholungszahlen und Befehle ab', () => {
    expect(() => programmAus([{ wiederhole: 1, inhalt: ['rechts'] }])).toThrowError('2 bis 5');
    expect(() => programmAus(['fliegen' as 'rechts'])).toThrowError('Unbekannter Befehl');
  });
});
