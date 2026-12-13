import { describe, expect, it } from 'vitest';
import { beantworte, speicherAblage, upstashAblage } from '../../api/_spielstand';
import { ergebnisEintragen, neuerSpielstand, type Spielstand } from '../../src/save';

const BASIS = 'http://localhost/api/spielstand';

function hole(code?: string) {
  return new Request(code ? `${BASIS}?code=${code}` : BASIS);
}

function lege(code: string, stand: unknown) {
  return new Request(`${BASIS}?code=${code}`, { method: 'PUT', body: JSON.stringify(stand) });
}

async function standAus(antwort: Response): Promise<Spielstand | null> {
  return ((await antwort.json()) as { stand: Spielstand | null }).stand;
}

describe('Online-Speicher', () => {
  it('meldet, ob er eingerichtet ist', async () => {
    expect(await (await beantworte(hole(), speicherAblage())).json()).toEqual({ bereit: true });
    expect(await (await beantworte(hole(), null)).json()).toEqual({ bereit: false });
    expect((await beantworte(hole('blume-stern-pilz'), null)).status).toBe(503);
  });

  it('kennt einen neuen Code noch nicht', async () => {
    const antwort = await beantworte(hole('blume-stern-pilz'), speicherAblage());
    expect(antwort.status).toBe(200);
    expect(await standAus(antwort)).toBeNull();
  });

  it('lehnt ungültige Codes und Stände ab', async () => {
    const ablage = speicherAblage();
    expect((await beantworte(hole('hund-katze-maus'), ablage)).status).toBe(400);
    expect((await beantworte(lege('blume-stern-pilz', { version: 2 }), ablage)).status).toBe(400);
    const riesig = { ...neuerSpielstand(), roboter: { farbe: 'x'.repeat(40_000), geaendert: 0 } };
    expect((await beantworte(lege('blume-stern-pilz', riesig), ablage)).status).toBe(413);
    expect(ablage.daten.size).toBe(0);
  });

  it('speichert und führt zusammen, ohne etwas zu verlieren', async () => {
    const ablage = speicherAblage();
    const tablet = ergebnisEintragen(neuerSpielstand(), '1-1', 3, 2);
    const laptop = ergebnisEintragen(neuerSpielstand(), '1-2', 2, 2);
    await beantworte(lege('sonne-mond-stern', tablet), ablage);
    const gesamt = await standAus(await beantworte(lege('sonne-mond-stern', laptop), ablage));
    expect(Object.keys(gesamt?.level ?? {})).toEqual(['1-1', '1-2']);
    expect(await standAus(await beantworte(hole('sonne-mond-stern'), ablage))).toEqual(gesamt);
    // Ein leerer Stand löscht nichts.
    await beantworte(lege('sonne-mond-stern', neuerSpielstand()), ablage);
    expect(await standAus(await beantworte(hole('sonne-mond-stern'), ablage))).toEqual(gesamt);
  });

  it('hält verschiedene Codes auseinander', async () => {
    const ablage = speicherAblage();
    await beantworte(
      lege('herz-herz-herz', ergebnisEintragen(neuerSpielstand(), '1-1', 2, 2)),
      ablage,
    );
    expect(await standAus(await beantworte(hole('herz-herz-apfel'), ablage))).toBeNull();
  });

  it('sichert einen kaputten gespeicherten Stand und beginnt neu', async () => {
    const ablage = speicherAblage();
    ablage.daten.set('tueftelbot:spielstand:mond-mond-mond', '{kaputt');
    expect(await standAus(await beantworte(hole('mond-mond-mond'), ablage))).toBeNull();
    const sicherung = [...ablage.daten.keys()].find((k) => k.includes(':sicherung:'));
    expect(sicherung && ablage.daten.get(sicherung)).toBe('{kaputt');
  });

  it('meldet einen nicht erreichbaren Speicher', async () => {
    const kaputt = {
      lies: () => Promise.reject(new Error('weg')),
      schreibe: () => Promise.reject(new Error('weg')),
    };
    const fehler = console.error;
    console.error = () => {};
    try {
      expect((await beantworte(hole('blume-stern-pilz'), kaputt)).status).toBe(502);
    } finally {
      console.error = fehler;
    }
  });

  it('nutzt Upstash nur mit vollständigen Zugangsdaten', () => {
    expect(upstashAblage({})).toBeNull();
    expect(upstashAblage({ KV_REST_API_URL: 'https://x' })).toBeNull();
    expect(upstashAblage({ KV_REST_API_URL: 'https://x', KV_REST_API_TOKEN: 't' })).not.toBeNull();
    expect(
      upstashAblage({ UPSTASH_REDIS_REST_URL: 'https://x', UPSTASH_REDIS_REST_TOKEN: 't' }),
    ).not.toBeNull();
  });
});
