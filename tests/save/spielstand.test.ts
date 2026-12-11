import { describe, expect, it } from 'vitest';
import {
  ergebnisEintragen,
  istFreigeschaltet,
  LokalerSaveService,
  neuerSpielstand,
  SCHLUESSEL,
  SICHERUNG,
  type Speicher,
} from '../../src/save';

function fakeSpeicher(
  start: Record<string, string> = {},
): Speicher & { daten: Map<string, string> } {
  const daten = new Map(Object.entries(start));
  return {
    daten,
    getItem: (k) => daten.get(k) ?? null,
    setItem: (k, v) => void daten.set(k, v),
  };
}

describe('Spielstand', () => {
  it('beginnt leer', () => {
    expect(new LokalerSaveService(fakeSpeicher()).lade()).toEqual(neuerSpielstand());
  });

  it('speichert und lädt wieder', () => {
    const speicher = fakeSpeicher();
    const dienst = new LokalerSaveService(speicher);
    const stand = ergebnisEintragen(neuerSpielstand(), '1-1', 2, 2);
    dienst.speichere(stand);
    expect(new LokalerSaveService(speicher).lade()).toEqual(stand);
  });

  it('sichert einen kaputten Stand, statt ihn zu löschen', () => {
    const speicher = fakeSpeicher({ [SCHLUESSEL]: '{kaputt' });
    expect(new LokalerSaveService(speicher).lade()).toEqual(neuerSpielstand());
    expect(speicher.daten.get(SICHERUNG)).toBe('{kaputt');
  });

  it('sichert auch einen Stand mit falscher Form', () => {
    const alt = JSON.stringify({ version: 99, level: 'x' });
    const speicher = fakeSpeicher({ [SCHLUESSEL]: alt });
    new LokalerSaveService(speicher).lade();
    expect(speicher.daten.get(SICHERUNG)).toBe(alt);
  });

  it('läuft auch ohne Speicher', () => {
    const dienst = new LokalerSaveService(null);
    dienst.speichere(neuerSpielstand());
    expect(dienst.lade()).toEqual(neuerSpielstand());
  });

  it('läuft weiter, wenn der Speicher Fehler wirft', () => {
    const dienst = new LokalerSaveService({
      getItem: () => {
        throw new Error('gesperrt');
      },
      setItem: () => {
        throw new Error('voll');
      },
    });
    expect(() => dienst.speichere(neuerSpielstand())).not.toThrow();
    expect(dienst.lade()).toEqual(neuerSpielstand());
  });
});

describe('Ergebnisse', () => {
  it('gibt zwei Sterne bis zur Bonus-Grenze, sonst einen', () => {
    expect(ergebnisEintragen(neuerSpielstand(), '1-1', 3, 3).level['1-1']).toEqual({
      sterne: 2,
      besteKarten: 3,
    });
    expect(ergebnisEintragen(neuerSpielstand(), '1-1', 4, 3).level['1-1']?.sterne).toBe(1);
  });

  it('behält das bessere Ergebnis', () => {
    let stand = ergebnisEintragen(neuerSpielstand(), '1-1', 2, 2);
    stand = ergebnisEintragen(stand, '1-1', 5, 2);
    expect(stand.level['1-1']).toEqual({ sterne: 2, besteKarten: 2 });
  });

  it('schaltet Level der Reihe nach frei', () => {
    const reihe = ['1-1', '1-2', '1-3'];
    const stand = ergebnisEintragen(neuerSpielstand(), '1-1', 9, 2);
    expect(istFreigeschaltet(stand, reihe, '1-1')).toBe(true);
    expect(istFreigeschaltet(stand, reihe, '1-2')).toBe(true);
    expect(istFreigeschaltet(stand, reihe, '1-3')).toBe(false);
    expect(istFreigeschaltet(stand, reihe, '7-7')).toBe(false);
  });
});
