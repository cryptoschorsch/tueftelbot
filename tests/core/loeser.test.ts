import { describe, expect, it } from 'vitest';
import {
  ganzerLauf,
  loeseOhneSchleifen,
  RechengrenzeErreicht,
  verfuegbareBefehle,
  type Roboterfaehigkeiten,
} from '../../src/core';
import { level, roboter } from './hilfen';

const MIT_KANNE = roboter({ antrieb: 'raeder', werkzeug: 'giesskanne' });

function loese(
  raster: string[],
  ziele: Parameters<typeof level>[1],
  f: Roboterfaehigkeiten = MIT_KANNE,
) {
  const l = level(raster, ziele);
  return { l, loesung: loeseOhneSchleifen(l, f, verfuegbareBefehle(f)) };
}

describe('Löser ohne Schleifen', () => {
  it('findet die kürzeste Lösung', () => {
    const { loesung } = loese(['R . . B'], [{ typ: 'alleGegossen' }]);
    expect(loesung?.karten).toBe(3);
  });

  it('findet Umwege', () => {
    const { loesung } = loese(
      ['. . . . . .', 'R s s . B .', '. . . . . .'],
      [{ typ: 'alleGegossen' }],
    );
    expect(loesung?.karten).toBe(6);
  });

  it('jede gefundene Lösung schafft das Level auch im Interpreter', () => {
    const { l, loesung } = loese(
      ['. B . . . .', 'R . . . B .', '. . . . B .'],
      [{ typ: 'alleGegossen' }],
    );
    expect(loesung).not.toBeNull();
    const ereignisse = ganzerLauf(loesung!.programm, l, MIT_KANNE);
    expect(ereignisse[ereignisse.length - 1]).toMatchObject({
      art: 'geschafft',
      karten: loesung!.karten,
    });
  });

  it('meldet unlösbare Level mit null', () => {
    expect(loese(['R s B'], [{ typ: 'alleGegossen' }], roboter()).loesung).toBeNull();
    expect(loese(['R h . B'], [{ typ: 'alleGegossen' }]).loesung).toBeNull();
  });

  it('berücksichtigt End-Ziele', () => {
    const { loesung } = loese(['R . . .', '. . . P'], [{ typ: 'neben', objekt: 'pilz' }]);
    expect(loesung?.karten).toBe(3);
  });

  it('nutzt nur Karten, die im Level liegen', () => {
    const l = level(['. . .', 'R s .', '. . B'], [{ typ: 'alleGegossen' }]);
    const alle = loeseOhneSchleifen(l, MIT_KANNE, verfuegbareBefehle(MIT_KANNE));
    expect(alle?.karten).toBe(3);
    const ohneRunter = loeseOhneSchleifen(
      l,
      MIT_KANNE,
      verfuegbareBefehle(MIT_KANNE, ['hoch', 'rechts', 'giessen']),
    );
    expect(ohneRunter).toBeNull();
  });

  it('bricht mit klarer Meldung ab, wenn die Rechengrenze erreicht ist', () => {
    const l = level(['R . . . .', '. . . . .', '. . . . B'], [{ typ: 'alleGegossen' }]);
    expect(() =>
      loeseOhneSchleifen(l, MIT_KANNE, verfuegbareBefehle(MIT_KANNE), { maxZustaende: 3 }),
    ).toThrowError(RechengrenzeErreicht);
  });
});
