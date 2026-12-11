import { describe, expect, it } from 'vitest';
import {
  faehigkeitenAus,
  schritt,
  type BefehlId,
  type GeladenesLevel,
  type Zustand,
} from '../../src/core';
import { level, roboter, TEST_KATALOG } from './hilfen';

const MIT_KANNE = roboter({ antrieb: 'raeder', werkzeug: 'giesskanne' });
const MIT_ZANGE = roboter({ antrieb: 'raeder', werkzeug: 'greifzange' });

/** Führt Befehle nacheinander aus und gibt das letzte Ergebnis zurück. */
function fuehreAus(l: GeladenesLevel, befehle: BefehlId[], f = roboter()) {
  let zustand: Zustand = l.start;
  let ergebnis = schritt(l, zustand, f, befehle[0]!);
  for (const [i, b] of befehle.entries()) {
    ergebnis = schritt(l, zustand, f, b);
    if (!ergebnis.ok) {
      if (i < befehle.length - 1)
        throw new Error(`Befehl ${i + 1} (${b}) stoppt: ${ergebnis.grund}`);
      return ergebnis;
    }
    zustand = ergebnis.zustand;
  }
  return ergebnis;
}

const BLUMEN_ZIEL = [{ typ: 'alleGegossen' as const }];

describe('Bewegung', () => {
  it('fährt in alle vier Richtungen, unabhängig von der vorigen Richtung', () => {
    const l = level(['R . .', '. . B'], BLUMEN_ZIEL);
    const r = fuehreAus(l, ['rechts', 'links', 'runter', 'hoch']);
    expect(r.ok && r.zustand.roboter).toEqual({ x: 0, y: 0 });
  });

  it('meldet die Bewegung mit von und nach', () => {
    const l = level(['R . B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, roboter(), 'rechts')).toMatchObject({
      ok: true,
      folge: { art: 'bewegt', von: { x: 0, y: 0 }, nach: { x: 1, y: 0 }, sprung: false },
    });
  });

  it('stoppt am Rand', () => {
    const l = level(['R . B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, roboter(), 'hoch')).toMatchObject({ ok: false, grund: 'rand' });
    expect(schritt(l, l.start, roboter(), 'links')).toMatchObject({
      ok: false,
      grund: 'rand',
      bei: { x: -1, y: 0 },
    });
  });

  it.each([
    ['s', 'stein'],
    ['h', 'hecke'],
    ['w', 'wasser'],
    ['m', 'matsch'],
  ])('Gelände %s stoppt Räder mit Grund %s', (zeichen, grund) => {
    const l = level([`R ${zeichen} B`], BLUMEN_ZIEL);
    expect(schritt(l, l.start, roboter(), 'rechts')).toMatchObject({
      ok: false,
      grund,
      bei: { x: 1, y: 0 },
    });
  });

  it('Objekte sind Hindernisse und werden benannt', () => {
    const l = level(['R B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, roboter(), 'rechts')).toMatchObject({
      ok: false,
      grund: 'objekt',
      objekt: 0,
    });
  });

  it('Ketten fahren durch Matsch, Flügel fliegen über Wasser', () => {
    const matsch = level(['R m B'], BLUMEN_ZIEL);
    expect(schritt(matsch, matsch.start, roboter({ antrieb: 'ketten' }), 'rechts').ok).toBe(true);
    expect(schritt(matsch, matsch.start, roboter({ antrieb: 'federn' }), 'rechts').ok).toBe(false);
    const wasser = level(['R w B'], BLUMEN_ZIEL);
    const flieger = roboter({ antrieb: 'raeder', ruecken: 'fluegel' });
    expect(schritt(wasser, wasser.start, flieger, 'rechts').ok).toBe(true);
  });
});

describe('Hüpf-Pfeile', () => {
  const federn = roboter({ antrieb: 'federn' });

  it('springen zwei Felder über Hecke, Stein, Wasser und Objekte', () => {
    for (const mitte of ['h', 's', 'w', 'B']) {
      const l = level([`R ${mitte} . B`], BLUMEN_ZIEL);
      const r = schritt(l, l.start, federn, 'huepf_rechts');
      expect(r, mitte).toMatchObject({
        ok: true,
        folge: { art: 'bewegt', nach: { x: 2, y: 0 }, sprung: true },
      });
    }
  });

  it('brauchen ein befahrbares Landefeld', () => {
    const stein = level(['R h s B'], BLUMEN_ZIEL);
    expect(schritt(stein, stein.start, federn, 'huepf_rechts')).toMatchObject({
      ok: false,
      grund: 'stein',
    });
    const l = level(['R . B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, federn, 'huepf_rechts')).toMatchObject({
      ok: false,
      grund: 'objekt',
      objekt: 0,
    });
  });

  it('melden den Rand, wenn das übersprungene oder das Landefeld fehlt', () => {
    const l = level(['R B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, federn, 'huepf_rechts')).toMatchObject({ ok: false, grund: 'rand' });
    expect(schritt(l, l.start, federn, 'huepf_links')).toMatchObject({
      ok: false,
      grund: 'rand',
      bei: { x: -1, y: 0 },
    });
  });

  it('gibt es nur mit Sprungfedern', () => {
    const l = level(['R h . B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, roboter(), 'huepf_rechts')).toMatchObject({
      ok: false,
      grund: 'karteBrauchtTeil',
    });
  });
});

describe('Gießen', () => {
  it('gießt alle durstigen Blumen auf den Nachbarfeldern, nicht diagonal', () => {
    const l = level(['B B .', 'R . .', 'B . B'], BLUMEN_ZIEL);
    const r = schritt(l, l.start, MIT_KANNE, 'giessen');
    expect(r).toMatchObject({ ok: true, folge: { wirkung: 'gegossen', objekte: [0, 2] } });
    if (r.ok) expect(r.zustand.objekte.map((o) => o.gegossen)).toEqual([true, false, true, false]);
  });

  it('stoppt, wenn keine durstige Blume daneben ist', () => {
    const l = level(['R . B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, MIT_KANNE, 'giessen')).toMatchObject({
      ok: false,
      grund: 'nichtsZuGiessen',
    });
    expect(fuehreAus(l, ['rechts', 'giessen', 'giessen'], MIT_KANNE)).toMatchObject({
      ok: false,
      grund: 'nichtsZuGiessen',
    });
  });

  it('braucht die Gießkanne', () => {
    const l = level(['R B'], BLUMEN_ZIEL);
    expect(schritt(l, l.start, roboter(), 'giessen')).toMatchObject({
      ok: false,
      grund: 'karteBrauchtTeil',
    });
  });
});

describe('Möhren und Hasen', () => {
  const ziel = [{ typ: 'alleSatt' as const }];

  it('hebt eine Möhre vom Nachbarfeld auf; ihr Feld ist danach frei', () => {
    const l = level(['R M . H'], ziel);
    const r = fuehreAus(l, ['aufheben', 'rechts', 'rechts'], MIT_ZANGE);
    expect(r.ok && r.zustand).toMatchObject({ roboter: { x: 2, y: 0 }, traegt: 1 });
  });

  it('gibt die Möhre einem hungrigen Hasen nebenan', () => {
    const l = level(['R M . H'], ziel);
    const r = fuehreAus(l, ['aufheben', 'rechts', 'rechts', 'ablegen'], MIT_ZANGE);
    expect(r).toMatchObject({ ok: true, folge: { wirkung: 'abgelegt', objekte: [1] } });
    if (r.ok)
      expect(r.zustand).toMatchObject({ traegt: 0, objekte: [{ weg: true }, { hunger: 0 }] });
  });

  it('ein Hasenbau kann mehrere Möhren brauchen', () => {
    const l = level(['M R H', '. M .'], ziel, { H: { art: 'hasenbau', hunger: 2 } });
    const r = fuehreAus(l, ['aufheben', 'ablegen', 'aufheben', 'ablegen'], MIT_ZANGE);
    if (!r.ok) throw new Error(r.grund);
    expect(r.zustand.objekte[1]).toMatchObject({ hunger: 0 });
  });

  it('nimmt bei mehreren Möhren die in Reihenfolge hoch, rechts, runter, links', () => {
    const l = level(['. M .', 'M R M', '. M H'], ziel);
    const reihenfolge: number[] = [];
    let zustand = l.start;
    for (let i = 0; i < 4; i++) {
      const r = schritt(
        l,
        zustand,
        roboter({ antrieb: 'raeder', werkzeug: 'greifzange', ruecken: 'rucksack' }),
        'aufheben',
      );
      if (!r.ok) {
        expect(r.grund).toBe('haendeVoll');
        break;
      }
      reihenfolge.push(...(r.folge.art === 'gewirkt' ? r.folge.objekte : []));
      zustand = r.zustand;
    }
    // Objekte sind zeilenweise nummeriert: 0 oben, 1 links, 2 rechts, 3 unten.
    expect(reihenfolge).toEqual([0, 2]);
  });

  it.each([
    [['aufheben'], 'nichtsZumAufheben', ['R . M H']],
    [['ablegen'], 'nichtsInDerHand', ['R M . H']],
    [['aufheben', 'ablegen'], 'keinHungrigerHase', ['R M . H']],
    [['aufheben', 'rechts', 'aufheben'], 'haendeVoll', ['R M . H', '. M . .']],
  ] as [BefehlId[], string, string[]][])('%j stoppt mit %s', (befehle, grund, raster) => {
    expect(fuehreAus(level(raster, ziel), befehle, MIT_ZANGE)).toMatchObject({ ok: false, grund });
  });

  it('ein voller Hasenbau nimmt nichts mehr', () => {
    const l = level(['M R H', '. M .'], ziel);
    expect(fuehreAus(l, ['aufheben', 'ablegen', 'aufheben', 'ablegen'], MIT_ZANGE)).toMatchObject({
      ok: false,
      grund: 'keinHungrigerHase',
    });
  });
});

describe('Leuchten', () => {
  it('zündet Laternen nebenan an und stoppt, wenn keine aus ist', () => {
    const l = level(['R L'], [{ typ: 'alleAn' }]);
    const f = faehigkeitenAus({ antrieb: 'raeder', ruecken: 'laterne' }, TEST_KATALOG);
    expect(schritt(l, l.start, f, 'leuchten')).toMatchObject({
      ok: true,
      folge: { wirkung: 'angezuendet' },
    });
    const r = fuehreAus(l, ['leuchten', 'leuchten'], f);
    expect(r).toMatchObject({ ok: false, grund: 'nichtsZumLeuchten' });
  });
});

describe('Teile', () => {
  it('lehnt unbekannte Teile und falsche Steckplätze ab', () => {
    expect(() => faehigkeitenAus({ antrieb: 'turbo' }, TEST_KATALOG)).toThrowError(
      'Unbekanntes Teil',
    );
    expect(() => faehigkeitenAus({ antrieb: 'giesskanne' }, TEST_KATALOG)).toThrowError(
      'gehört an werkzeug',
    );
  });

  it('Pfeile kann jeder Roboter', () => {
    expect([...roboter({}).karten]).toEqual(['hoch', 'runter', 'links', 'rechts']);
  });
});
