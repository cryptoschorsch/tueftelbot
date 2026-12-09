import { describe, expect, it } from 'vitest';
import { alleTexte, pruefeLesetext, saetze, woerter } from '../../src/content/lesetext';
import { TEXTE } from '../../src/content/texte.de';

describe('Lesetext-Regeln', () => {
  it('zerlegt Text in Sätze und Wörter', () => {
    expect(saetze('Hallo! Gleich geht es los.')).toEqual(['Hallo!', 'Gleich geht es los.']);
    expect(woerter('Gieß die Blume.')).toEqual(['Gieß', 'die', 'Blume']);
  });

  it('meldet zu lange Sätze', () => {
    expect(pruefeLesetext('Eins zwei drei vier fünf sechs sieben acht.')).toEqual([]);
    expect(pruefeLesetext('Eins zwei drei vier fünf sechs sieben acht neun.')).toHaveLength(1);
  });

  it('meldet sehr lange Wörter', () => {
    expect(pruefeLesetext('Libellenflügel!')).toEqual([]);
    expect(pruefeLesetext('Donaudampfschifffahrt!')).toHaveLength(1);
  });
});

describe('Spieltexte in texte.de.ts', () => {
  for (const { pfad, text } of alleTexte(TEXTE)) {
    it(`${pfad} ist leicht zu lesen`, () => {
      expect(pruefeLesetext(text)).toEqual([]);
    });
  }
});
