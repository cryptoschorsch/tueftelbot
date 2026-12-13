import { alleTexte } from './lesetext';
import { sprachSchluessel } from './sprachdateien';
import { TEILE } from './teile';
import {
  BILD_NAMEN,
  hurraSatz,
  KARTEN_NAMEN,
  OBJEKT_TEXTE,
  OFFENE_ZIEL_TEXTE,
  ROBOTER_NAMEN,
  SONSTIGE_MELDUNGEN,
  STOPP_TEXTE,
  TEXTE,
} from './texte.de';
import { WELTEN } from './welten';

/** Alle festen Spieltexte außerhalb der Level-Dateien. */
export const SPIELTEXT_QUELLEN = {
  TEXTE,
  KARTEN_NAMEN,
  STOPP_TEXTE,
  SONSTIGE_MELDUNGEN,
  OBJEKT_TEXTE,
  OFFENE_ZIEL_TEXTE,
  TEILE: TEILE.map((t) => ({ name: t.name, spruch: t.spruch, hilfe: t.hilfe })),
  NAMEN: ROBOTER_NAMEN.map(hurraSatz),
  BILD_NAMEN,
};

/**
 * Alle Texte, die das Spiel vorlesen kann: feste Texte, Welt-Namen, Level-Titel und Aufträge.
 * Zu jedem gehört eine Sprachdatei. `npm run vertonen` erzeugt die fehlenden.
 */
export function vorlesetexte(): string[] {
  const texte = [
    ...alleTexte(SPIELTEXT_QUELLEN).map((t) => t.text),
    ...WELTEN.flatMap((w) => [w.name, ...w.level.flatMap((l) => [l.titel, l.auftrag])]),
  ];
  return [...new Set(texte.map(sprachSchluessel))].sort((a, b) => a.localeCompare(b, 'de'));
}
