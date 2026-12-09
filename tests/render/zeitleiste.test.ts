import { describe, expect, it } from 'vitest';
import { FEDERND, SANFT, kubischeBezier } from '../../src/render/zeitleiste';
import { fussPunkt, poseTransform } from '../../src/render/szene/masse';

describe('Kurven', () => {
  it('beginnen bei 0 und enden bei 1', () => {
    for (const kurve of [FEDERND, SANFT]) {
      expect(kurve(0)).toBe(0);
      expect(kurve(1)).toBe(1);
    }
  });

  it('linear bleibt linear', () => {
    const linear = kubischeBezier(0.25, 0.25, 0.75, 0.75);
    for (const t of [0.1, 0.33, 0.5, 0.9]) expect(linear(t)).toBeCloseTo(t, 4);
  });

  it('federnd schwingt leicht über das Ziel hinaus', () => {
    const werte = Array.from({ length: 101 }, (_, i) => FEDERND(i / 100));
    const hoechster = Math.max(...werte);
    expect(hoechster).toBeGreaterThan(1.02);
    expect(hoechster).toBeLessThan(1.2);
  });

  it('sanft steigt immer', () => {
    let vorher = 0;
    for (let i = 1; i <= 100; i++) {
      const wert = SANFT(i / 100);
      expect(wert).toBeGreaterThanOrEqual(vorher);
      vorher = wert;
    }
  });
});

describe('Posen', () => {
  it('stellt den Roboter unten in die Mitte der Kachel', () => {
    expect(fussPunkt({ x: 2, y: 1 })).toEqual({ x: 250, y: 190 });
    expect(poseTransform({ x: 250, y: 190 })).toBe('translate(250 190) rotate(0) scale(1 1)');
  });
});
