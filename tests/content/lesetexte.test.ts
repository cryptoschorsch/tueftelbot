import { describe, expect, it } from 'vitest';
import { alleTexte, pruefeLesetext, saetze, woerter } from '../../src/content/lesetext';
import { SPIELTEXT_QUELLEN } from '../../src/content/vorlesetexte';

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

describe('Alle Spieltexte sind leicht zu lesen', () => {
  for (const { pfad, text } of alleTexte(SPIELTEXT_QUELLEN)) {
    it(pfad, () => {
      expect(pruefeLesetext(text)).toEqual([]);
    });
  }
});
