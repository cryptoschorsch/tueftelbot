import { describe, expect, it } from 'vitest';
import {
  bilderAus,
  bildercodeAus,
  CODE_SCHLUESSEL,
  ergebnisEintragen,
  istBildercode,
  istFreigeschaltet,
  LokalerSaveService,
  migriere,
  neuerSpielstand,
  SCHLUESSEL,
  SICHERUNG,
  type Speicher,
  type Spielstand,
  verschmelze,
} from '../../src/save';

function fakeSpeicher(
  start: Record<string, string> = {},
): Speicher & { daten: Map<string, string> } {
  const daten = new Map(Object.entries(start));
  return {
    daten,
    getItem: (k) => daten.get(k) ?? null,
    setItem: (k, v) => void daten.set(k, v),
    removeItem: (k) => void daten.delete(k),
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
      removeItem: () => {
        throw new Error('gesperrt');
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

describe('Migration', () => {
  it('hebt einen Stand aus Version 1 auf Version 2', () => {
    const v1 = {
      version: 1,
      level: { '1-1': { sterne: 2, besteKarten: 2 } },
      roboter: { farbe: 'minze' },
    };
    expect(migriere(v1)).toEqual({
      version: 2,
      level: { '1-1': { sterne: 2, besteKarten: 2 } },
      roboter: { farbe: 'minze', geaendert: 0 },
    });
  });

  it('lädt einen gespeicherten Stand aus Version 1', () => {
    const v1 = JSON.stringify({ version: 1, level: {}, roboter: { farbe: 'rosa' } });
    const stand = new LokalerSaveService(fakeSpeicher({ [SCHLUESSEL]: v1 })).lade();
    expect(stand.roboter).toEqual({ farbe: 'rosa', geaendert: 0 });
  });
});

describe('Zusammenführen', () => {
  const tablet: Spielstand = {
    ...neuerSpielstand(),
    level: { '1-1': { sterne: 1, besteKarten: 4 }, '1-2': { sterne: 2, besteKarten: 3 } },
  };
  const server: Spielstand = {
    ...neuerSpielstand(),
    level: { '1-1': { sterne: 2, besteKarten: 2 }, '1-3': { sterne: 1, besteKarten: 6 } },
  };

  it('verliert nie ein Level und behält je Level das Beste', () => {
    expect(verschmelze(tablet, server).level).toEqual({
      '1-1': { sterne: 2, besteKarten: 2 },
      '1-2': { sterne: 2, besteKarten: 3 },
      '1-3': { sterne: 1, besteKarten: 6 },
    });
    expect(verschmelze(server, tablet).level).toEqual(verschmelze(tablet, server).level);
  });

  it('nimmt den zuletzt geänderten Roboter', () => {
    const alt = { ...tablet, roboter: { name: 'Pixel', farbe: 'minze', geaendert: 10 } };
    const neu = { ...server, roboter: { name: 'Bolzen', farbe: 'minze', geaendert: 20 } };
    expect(verschmelze(alt, neu).roboter.name).toBe('Bolzen');
    expect(verschmelze(neu, alt).roboter.name).toBe('Bolzen');
  });

  it('gibt denselben Stand zurück, wenn sich nichts ändert', () => {
    const gesamt = verschmelze(tablet, server);
    expect(verschmelze(gesamt, server)).toBe(gesamt);
    expect(verschmelze(gesamt, neuerSpielstand())).toBe(gesamt);
  });
});

describe('Bildercode', () => {
  it('erkennt gültige Codes', () => {
    expect(istBildercode('blume-stern-pilz')).toBe(true);
    expect(istBildercode('blume-stern')).toBe(false);
    expect(istBildercode('blume-stern-hund')).toBe(false);
    expect(istBildercode('blume-stern-pilz-mond')).toBe(false);
    expect(istBildercode(null)).toBe(false);
  });

  it('wandelt Bilder in Code und zurück', () => {
    const code = bildercodeAus(['herz', 'herz', 'apfel']);
    expect(code).toBe('herz-herz-apfel');
    expect(bilderAus(code)).toEqual(['herz', 'herz', 'apfel']);
  });

  it('merkt sich den Code lokal und vergisst ihn wieder', () => {
    const speicher = fakeSpeicher();
    const dienst = new LokalerSaveService(speicher);
    expect(dienst.ladeCode()).toBeNull();
    dienst.speichereCode('sonne-mond-stern');
    expect(new LokalerSaveService(speicher).ladeCode()).toBe('sonne-mond-stern');
    dienst.speichereCode(null);
    expect(speicher.daten.has(CODE_SCHLUESSEL)).toBe(false);
  });

  it('ignoriert einen ungültigen gemerkten Code', () => {
    const speicher = fakeSpeicher({ [CODE_SCHLUESSEL]: 'quatsch' });
    expect(new LokalerSaveService(speicher).ladeCode()).toBeNull();
  });
});
