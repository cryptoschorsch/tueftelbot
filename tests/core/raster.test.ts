import { describe, expect, it } from 'vitest';
import { baueLevel, leseRaster, LevelFehler } from '../../src/core';
import { level } from './hilfen';

describe('Raster lesen', () => {
  it('liest Gelände, Start und Objekte', () => {
    const { welt, objekte } = leseRaster(['R . s', 'm w B'], { B: { art: 'blume' } });
    expect(welt.breite).toBe(3);
    expect(welt.hoehe).toBe(2);
    expect(welt.start).toEqual({ x: 0, y: 0 });
    expect(welt.gelaende).toEqual(['gras', 'gras', 'stein', 'matsch', 'wasser', 'gras']);
    expect(objekte).toEqual([{ art: 'blume', feld: { x: 2, y: 1 } }]);
  });

  it.each([
    [['. . .'], {}, 'keinen Start'],
    [['R . R'], {}, 'mehr als einen Start'],
    [['R . .', '. .'], {}, 'Rasterzeile 2 hat 2 Felder'],
    [['R . x'], {}, 'Unbekanntes Zeichen „x“'],
    [['R . M'], {}, 'Unbekanntes Zeichen „M“'],
    [['R . .'], { B: { art: 'blume' as const } }, 'steht aber nicht im Raster'],
    [['R . b'], { b: { art: 'blume' as const } }, 'Großbuchstaben'],
    [['R .. .'], {}, 'kein einzelnes Zeichen'],
  ])('lehnt %j ab', (raster, legende, meldung) => {
    expect(() => leseRaster(raster, legende)).toThrowError(LevelFehler);
    expect(() => leseRaster(raster, legende)).toThrowError(meldung);
  });
});

describe('Level bauen', () => {
  it('lehnt ein Ziel ohne passendes Objekt ab', () => {
    expect(() => level(['R . .'], [{ typ: 'alleGegossen' }])).toThrowError('kein passendes Objekt');
    expect(() => level(['R . B'], [{ typ: 'neben', objekt: 'pilz' }])).toThrowError(
      'Kein Objekt hat diese Id',
    );
  });

  it('lehnt Ziele ab, die schon am Start erfüllt sind', () => {
    expect(() => level(['R P .'], [{ typ: 'neben', objekt: 'pilz' }])).toThrowError(
      'schon am Start erfüllt',
    );
  });

  it('lehnt hunger bei anderen Objekten ab', () => {
    const { welt, objekte } = leseRaster(['R . B'], { B: { art: 'blume', hunger: 2 } });
    expect(() => baueLevel(welt, objekte, [{ typ: 'alleGegossen' }])).toThrowError('hunger');
  });

  it('lehnt doppelte Objekt-Ids ab', () => {
    const { welt, objekte } = leseRaster(['R P Q'], {
      P: { art: 'ding', id: 'x' },
      Q: { art: 'ding', id: 'x' },
    });
    expect(() => baueLevel(welt, objekte, [{ typ: 'neben', objekt: 'x' }])).toThrowError('doppelt');
  });

  it('baut den Startzustand', () => {
    const l = level(['R . H', '. B L'], [{ typ: 'alleSatt' }], {
      H: { art: 'hasenbau', hunger: 2 },
    });
    expect(l.start.roboter).toEqual({ x: 0, y: 0 });
    expect(l.start.traegt).toBe(0);
    expect(l.start.objekte.map((o) => o.hunger)).toEqual([2, 0, 0]);
  });
});
