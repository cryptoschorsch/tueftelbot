import { describe, expect, it } from 'vitest';
import {
  SPRACH_ORDNER,
  SPRACHVERZEICHNIS,
  sprachDatei,
  sprachSchluessel,
} from '../../src/content/sprachdateien';
import { vorlesetexte } from '../../src/content/vorlesetexte';

// Nur die Dateinamen, die Dateien selbst werden nicht geladen.
const vorhanden = new Set(
  Object.keys(import.meta.glob('../../public/stimme/*.mp3')).map((p) => p.split('/').pop()),
);

const HINWEIS = 'Bitte `npm run vertonen` auf dem Mac ausführen und die Dateien committen.';

describe('Sprachdateien', () => {
  const texte = vorlesetexte();

  it('sammelt die Texte aus allen Quellen', () => {
    expect(texte).toContain('Fahr zur Blume.');
    expect(texte).toContain('Autsch, ein Stein!');
    expect(texte).toContain('Wiesengarten');
    expect(new Set(texte).size).toBe(texte.length);
  });

  it('findet Texte auch mit überzähligen Leerzeichen', () => {
    expect(sprachSchluessel('  Fahr  zur\nBlume. ')).toBe('Fahr zur Blume.');
    expect(sprachDatei('  Fahr  zur Blume. ')).toBe(sprachDatei('Fahr zur Blume.'));
    expect(sprachDatei('Diesen Satz gibt es nicht.')).toBeNull();
  });

  it('jeder Spieltext hat eine Sprachdatei', () => {
    const ohneDatei = texte.filter((t) => {
      const adresse = sprachDatei(t);
      return !adresse || !vorhanden.has(adresse.split('/').pop());
    });
    expect(ohneDatei, HINWEIS).toEqual([]);
  });

  it('das Verzeichnis kennt nur aktuelle Texte und keine verwaisten Dateien', () => {
    const aktuell = new Set(texte);
    const veraltet = Object.keys(SPRACHVERZEICHNIS.dateien).filter((t) => !aktuell.has(t));
    expect(veraltet, HINWEIS).toEqual([]);

    const genutzt = new Set(Object.values(SPRACHVERZEICHNIS.dateien).map((n) => `${n}.mp3`));
    const verwaist = [...vorhanden].filter((n) => !genutzt.has(n ?? ''));
    expect(verwaist, HINWEIS).toEqual([]);
  });

  it('liegt im öffentlichen Ordner', () => {
    expect(sprachDatei('Fahr zur Blume.')).toMatch(
      new RegExp(`^/${SPRACH_ORDNER}/[0-9a-f]{12}\\.mp3$`),
    );
  });
});
