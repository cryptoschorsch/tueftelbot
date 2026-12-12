import type { Bildercode } from './bildercode';
import { migriere, type Spielstand } from './spielstand';

/*
 * Verbindung zum Online-Speicher (api/spielstand). Der Kids-Browser auf dem Fire vergisst
 * bei jedem Start alles; dort hält nur der Online-Speicher den Fortschritt fest.
 */

export type Abruf = (adresse: string, optionen?: RequestInit) => Promise<Response>;

const ADRESSE = '/api/spielstand';
const WARTEZEIT_MS = 8000;

export class OnlineSpeicher {
  private readonly abruf: Abruf;

  constructor(abruf?: Abruf) {
    // Nicht `fetch` selbst speichern: ohne `window` als this wirft Chrome „Illegal invocation“.
    this.abruf = abruf ?? ((adresse, optionen) => fetch(adresse, optionen));
  }

  /** Ist ein Speicher eingerichtet und erreichbar? Wirft nie. */
  async bereit(): Promise<boolean> {
    try {
      const antwort = await this.anfrage(ADRESSE);
      return antwort.ok && ((await antwort.json()) as { bereit?: unknown }).bereit === true;
    } catch {
      return false;
    }
  }

  /** Der gespeicherte Stand zu einem Code, oder null, wenn es den Code noch nicht gibt. */
  async hole(code: Bildercode): Promise<Spielstand | null> {
    const antwort = await this.anfrage(`${ADRESSE}?code=${encodeURIComponent(code)}`);
    if (!antwort.ok) throw new Error(`Online-Speicher antwortet mit ${antwort.status}`);
    const { stand } = (await antwort.json()) as { stand: unknown };
    return stand === null ? null : migriere(stand);
  }

  /** Sendet den Stand. Zurück kommt der zusammengeführte Stand vom Server. */
  async sende(code: Bildercode, stand: Spielstand): Promise<Spielstand> {
    const antwort = await this.anfrage(`${ADRESSE}?code=${encodeURIComponent(code)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(stand),
    });
    if (!antwort.ok) throw new Error(`Online-Speicher antwortet mit ${antwort.status}`);
    return migriere(((await antwort.json()) as { stand: unknown }).stand);
  }

  private async anfrage(adresse: string, optionen: RequestInit = {}): Promise<Response> {
    // AbortSignal.timeout fehlt in älteren WebViews, deshalb von Hand.
    const abbruch = new AbortController();
    const uhr = setTimeout(() => abbruch.abort(), WARTEZEIT_MS);
    try {
      return await this.abruf(adresse, { ...optionen, signal: abbruch.signal });
    } finally {
      clearTimeout(uhr);
    }
  }
}
