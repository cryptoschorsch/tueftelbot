/**
 * Alle Spieltexte an einem Ort. Regeln (siehe docs/stil.md):
 * höchstens acht Wörter pro Satz, einfache Wörter, du-Form, freundlich.
 * Ein Test prüft die Satzlänge automatisch.
 */
export const TEXTE = {
  start: {
    titel: 'Tüftelbot',
    unterzeile: 'Bau und programmier deinen Roboter.',
    los: 'Los geht’s',
    hallo: 'Hallo! Gleich geht es los.',
  },
  allgemein: {
    zurueck: 'Zurück',
    eltern: 'Eltern',
  },
  drehen: 'Bitte dreh das Tablet.',
} as const;
