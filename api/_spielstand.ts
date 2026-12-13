/**
 * Online-Speicher für Spielstände, gefunden über den Bildercode.
 *
 * Läuft als Vercel-Funktion (api/spielstand.ts) und lokal im Vite-Server (vite.config.ts).
 * Dateien in api/, die mit _ beginnen, macht Vercel nicht zu eigenen Adressen.
 *
 *   GET /api/spielstand              → { bereit }   Ist ein Speicher eingerichtet?
 *   GET /api/spielstand?code=…       → { stand }    null, wenn es den Code noch nicht gibt
 *   PUT /api/spielstand?code=…       → { stand }    führt zusammen und liefert das Ergebnis
 *
 * Der Server löscht nie etwas: Ein neuer Stand wird mit dem gespeicherten zusammengeführt.
 * Gespeichert werden nur Level-Ergebnisse und der Roboter, keine Namen von Personen.
 *
 * Importe mit .js-Endung, weil Vercel die Funktion als ES-Modul ohne Bundler ausführt.
 */
import { istBildercode } from '../src/save/bildercode.js';
import { migriere, verschmelze, type Spielstand } from '../src/save/spielstand.js';

export interface Ablage {
  lies(schluessel: string): Promise<string | null>;
  schreibe(schluessel: string, wert: string): Promise<void>;
}

const PRAEFIX = 'tueftelbot:spielstand:';
const MAX_ZEICHEN = 32_000;

function antwort(daten: unknown, status = 200): Response {
  return new Response(JSON.stringify(daten), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

/** Liest den gespeicherten Stand. Ist er kaputt, wird er gesichert und gilt als leer. */
async function gespeichert(ablage: Ablage, schluessel: string): Promise<Spielstand | null> {
  const roh = await ablage.lies(schluessel);
  if (roh === null) return null;
  try {
    return migriere(JSON.parse(roh));
  } catch {
    await ablage.schreibe(`${schluessel}:sicherung:${Date.now()}`, roh);
    return null;
  }
}

export async function beantworte(anfrage: Request, ablage: Ablage | null): Promise<Response> {
  const code = new URL(anfrage.url).searchParams.get('code');
  if (anfrage.method === 'GET' && code === null) return antwort({ bereit: ablage !== null });
  if (!ablage) return antwort({ fehler: 'Der Online-Speicher ist nicht eingerichtet.' }, 503);
  if (!istBildercode(code)) return antwort({ fehler: 'Ungültiger Bildercode.' }, 400);
  const schluessel = PRAEFIX + code;

  try {
    if (anfrage.method === 'GET') {
      return antwort({ stand: await gespeichert(ablage, schluessel) });
    }
    if (anfrage.method === 'PUT') {
      const text = await anfrage.text();
      if (text.length > MAX_ZEICHEN) return antwort({ fehler: 'Spielstand zu groß.' }, 413);
      let neu: Spielstand;
      try {
        neu = migriere(JSON.parse(text));
      } catch {
        return antwort({ fehler: 'Ungültiger Spielstand.' }, 400);
      }
      const alt = await gespeichert(ablage, schluessel);
      const gesamt = alt ? verschmelze(alt, neu) : neu;
      if (gesamt !== alt) await ablage.schreibe(schluessel, JSON.stringify(gesamt));
      return antwort({ stand: gesamt });
    }
    return antwort({ fehler: 'Methode nicht erlaubt.' }, 405);
  } catch (fehler) {
    console.error('Spielstand-Speicher:', fehler);
    return antwort({ fehler: 'Der Speicher ist gerade nicht erreichbar.' }, 502);
  }
}

/**
 * Upstash Redis über die REST-Schnittstelle, ohne zusätzliche Bibliothek. Vercel trägt die
 * Zugangsdaten beim Verbinden der Datenbank als KV_REST_API_URL und KV_REST_API_TOKEN ein.
 */
export function upstashAblage(env: Record<string, string | undefined>): Ablage | null {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  async function befehl(...teile: string[]): Promise<unknown> {
    const ergebnis = await fetch(url!, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify(teile),
      signal: AbortSignal.timeout(5000),
    });
    if (!ergebnis.ok) throw new Error(`Upstash antwortet mit ${ergebnis.status}`);
    return ((await ergebnis.json()) as { result?: unknown }).result;
  }

  return {
    lies: async (schluessel) => {
      const wert = await befehl('GET', schluessel);
      return typeof wert === 'string' ? wert : null;
    },
    schreibe: async (schluessel, wert) => {
      await befehl('SET', schluessel, wert);
    },
  };
}

/** Speicher im Arbeitsspeicher, für den lokalen Entwicklungsserver und Tests. */
export function speicherAblage(): Ablage & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return {
    daten,
    lies: async (schluessel) => daten.get(schluessel) ?? null,
    schreibe: async (schluessel, wert) => {
      daten.set(schluessel, wert);
    },
  };
}
