/**
 * Regeln für Spieltexte, damit eine Erstklässlerin sie mitlesen kann.
 * Wird von Tests und später vom Skill /lesetext-check genutzt.
 */

export const MAX_WOERTER_PRO_SATZ = 8;
/** Lange Zusammensetzungen sind für Leseanfänger schwer. */
export const MAX_BUCHSTABEN_PRO_WORT = 14;

export function saetze(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function woerter(satz: string): string[] {
  return satz
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}-]/gu, ''))
    .filter((w) => w.length > 0);
}

/** Liefert eine Liste von Problemen; leer heißt: Text ist in Ordnung. */
export function pruefeLesetext(text: string): string[] {
  const probleme: string[] = [];
  for (const satz of saetze(text)) {
    const w = woerter(satz);
    if (w.length > MAX_WOERTER_PRO_SATZ) {
      probleme.push(`Satz hat ${w.length} Wörter (höchstens ${MAX_WOERTER_PRO_SATZ}): „${satz}“`);
    }
    for (const wort of w) {
      const buchstaben = wort.replace(/-/g, '').length;
      if (buchstaben > MAX_BUCHSTABEN_PRO_WORT) {
        probleme.push(`Wort ist sehr lang (${buchstaben} Buchstaben): „${wort}“`);
      }
    }
  }
  return probleme;
}

/** Sammelt alle Zeichenketten aus einem verschachtelten Text-Objekt. */
export function alleTexte(objekt: unknown, pfad = ''): { pfad: string; text: string }[] {
  if (typeof objekt === 'string') return [{ pfad, text: objekt }];
  if (objekt && typeof objekt === 'object') {
    return Object.entries(objekt).flatMap(([schluessel, wert]) =>
      alleTexte(wert, pfad ? `${pfad}.${schluessel}` : schluessel),
    );
  }
  return [];
}
