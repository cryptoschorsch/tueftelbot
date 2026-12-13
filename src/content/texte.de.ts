import type { KartenId, StoppGrund } from '../core';
import type { BildId } from '../save/bildercode';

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
  },
  allgemein: {
    zurueck: 'Zurück',
    eltern: 'Eltern',
    vorlesen: 'Vorlesen',
  },
  drehen: 'Bitte dreh das Tablet.',
  anmelden: {
    frage: 'Wer spielt? Tippe deine drei Bilder.',
    loeschen: 'Bild weg',
    suche: 'Ich suche deinen Roboter.',
    hallo: 'Da bist du ja wieder!',
    unbekannt: 'Diese Bilder kenne ich noch nicht.',
    neuFrage: 'Bist du neu hier?',
    neu: 'Neu anfangen',
    nochmal: 'Nochmal',
    merken: 'Merk dir deine drei Bilder gut!',
    keinNetz: 'Ich finde den Speicher gerade nicht.',
    ohne: 'Ohne Speichern spielen',
  },
  auswahl: {
    frage: 'Wohin fährt dein Roboter?',
    gesperrt: 'Erst das Level davor schaffen.',
    level: 'Level',
    knobel: 'Knobel-Level',
    zu: 'noch zu',
    weltDavor: 'Welt davor',
    weltDanach: 'Nächste Welt',
  },
  werkstatt: {
    knopf: 'Werkstatt',
    frage: 'Welche Teile soll ich anbauen?',
    fertig: 'Fertig',
    nichts: 'Nichts',
    nameFrage: 'Wie soll ich heißen?',
    nameAendern: 'Namen ändern',
    antrieb: 'Antrieb',
    werkzeug: 'Werkzeug',
    ruecken: 'Rücken',
    kopf: 'Kopf',
  },
  level: {
    los: 'Los',
    schritt: 'Schritt',
    neustart: 'Neustart',
    langsam: 'Langsam',
    schnell: 'Schnell',
    karten: 'Karten',
    spielfeld: 'Spielfeld',
    tempo: 'Tempo',
    programm: 'Dein Programm',
    leer: 'Leg zuerst Karten in dein Programm.',
    voll: 'Die Leiste ist voll.',
    entfernen: 'Antippen zum Entfernen',
    geschafft: 'Geschafft! Super programmiert!',
    bonus: 'Bonus-Stern! So wenige Karten!',
    bonusTipp: 'Geht es mit weniger Karten?',
    weiter: 'Weiter',
    nochmal: 'Nochmal',
    auswahl: 'Alle Level',
    alleGeschafft: 'Du hast alle Level geschafft!',
  },
} as const;

export const KARTEN_NAMEN: Readonly<Record<KartenId, string>> = {
  hoch: 'Hoch',
  runter: 'Runter',
  links: 'Links',
  rechts: 'Rechts',
  huepf_hoch: 'Hüpf hoch',
  huepf_runter: 'Hüpf runter',
  huepf_links: 'Hüpf links',
  huepf_rechts: 'Hüpf rechts',
  giessen: 'Gießen',
  aufheben: 'Aufheben',
  ablegen: 'Ablegen',
  leuchten: 'Leuchten',
  wiederhole: 'Wiederhole',
};

/** Was der Roboter sagt, wenn er stehen bleibt. Ich-Form, freundlich, ohne Schuld. */
export const STOPP_TEXTE: Readonly<Record<StoppGrund, string>> = {
  rand: 'Hier ist der Rand.',
  stein: 'Autsch, ein Stein!',
  hecke: 'Die Hecke ist zu hoch.',
  wasser: 'Ich kann nicht schwimmen!',
  matsch: 'Hier bleibe ich im Matsch stecken.',
  objekt: 'Da ist etwas im Weg.',
  nichtsZuGiessen: 'Hier ist keine durstige Blume.',
  nichtsZumAufheben: 'Hier liegt nichts zum Aufheben.',
  haendeVoll: 'Ich trage schon eine Möhre.',
  nichtsInDerHand: 'Ich trage gerade nichts.',
  keinHungrigerHase: 'Hier wartet kein hungriger Hase.',
  nichtsZumLeuchten: 'Hier ist keine Laterne aus.',
  karteBrauchtTeil: 'Dafür fehlt mir ein Teil.',
};

export const SONSTIGE_MELDUNGEN = {
  landung: 'Da kann ich nicht landen.',
  schrittgrenze: 'Puh, so viele Schritte! Ich brauche Pause.',
  nichtFertig: 'Ich bin fertig. Aber das Ziel fehlt noch.',
} as const;

/** Texte je Aussehen eines Objekts. */
export const OBJEKT_TEXTE: Readonly<Record<string, { imWeg: string; nichtDa?: string }>> = {
  blume: { imWeg: 'Vorsicht, nicht auf die Blume!', nichtDa: 'Ich bin noch nicht bei der Blume.' },
  pilz: { imWeg: 'Den Pilz will ich nicht umfahren.', nichtDa: 'Ich bin noch nicht beim Pilz.' },
  moehre: { imWeg: 'Da liegt eine Möhre.' },
  hasenbau: { imWeg: 'Da wohnt ein Hase.' },
  laterne: { imWeg: 'Da steht eine Laterne.' },
};

export const OFFENE_ZIEL_TEXTE = {
  alleGegossen: 'Eine Blume hat noch Durst.',
  alleSatt: 'Ein Hase hat noch Hunger.',
  alleAn: 'Eine Laterne ist noch aus.',
} as const;

/** Namen zum Aussuchen. Zu jedem gibt es den Satz aus `hurraSatz` als Sprachdatei. */
export const ROBOTER_NAMEN: readonly string[] = [
  'Pixel',
  'Funki',
  'Flitzi',
  'Blinki',
  'Piepsi',
  'Schraubi',
  'Robbi',
  'Bolzen',
  'Momo',
  'Kiki',
  'Luna',
  'Tüftel',
];

export function hurraSatz(name: string): string {
  return `Hurra, ich heiße ${name}!`;
}

/** Namen der Bilder im Bildercode. */
export const BILD_NAMEN: Readonly<Record<BildId, string>> = {
  blume: 'Blume',
  pilz: 'Pilz',
  stern: 'Stern',
  sonne: 'Sonne',
  herz: 'Herz',
  mond: 'Mond',
  moehre: 'Möhre',
  tropfen: 'Tropfen',
  apfel: 'Apfel',
};
