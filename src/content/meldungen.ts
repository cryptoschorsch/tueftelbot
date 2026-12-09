import { istHuepfen, type EndeEreignis, type GeladenesLevel } from '../core';
import { OBJEKT_TEXTE, OFFENE_ZIEL_TEXTE, SONSTIGE_MELDUNGEN, STOPP_TEXTE } from './texte.de';

function aussehenVon(level: GeladenesLevel, index: number | undefined): string | undefined {
  if (index === undefined) return undefined;
  const o = level.objekte[index];
  return o ? (o.aussehen ?? o.art) : undefined;
}

/** Der Satz, den der Roboter am Ende eines Laufs sagt. Null, wenn es geschafft ist. */
export function meldungZumEnde(ende: EndeEreignis, level: GeladenesLevel): string | null {
  switch (ende.art) {
    case 'geschafft':
      return null;
    case 'schrittgrenze':
      return SONSTIGE_MELDUNGEN.schrittgrenze;
    case 'gestoppt': {
      if (istHuepfen(ende.befehl) && ende.grund !== 'rand') return SONSTIGE_MELDUNGEN.landung;
      if (ende.grund === 'objekt') {
        const aussehen = aussehenVon(level, ende.objekt);
        return (aussehen && OBJEKT_TEXTE[aussehen]?.imWeg) ?? STOPP_TEXTE.objekt;
      }
      return STOPP_TEXTE[ende.grund];
    }
    case 'programmEnde': {
      const ziel = ende.offeneZiele[0];
      if (!ziel) return SONSTIGE_MELDUNGEN.nichtFertig;
      if (ziel.typ === 'neben') {
        const index = level.objekte.findIndex((o) => o.id === ziel.objekt);
        const aussehen = aussehenVon(level, index >= 0 ? index : undefined);
        return (aussehen && OBJEKT_TEXTE[aussehen]?.nichtDa) ?? SONSTIGE_MELDUNGEN.nichtFertig;
      }
      return OFFENE_ZIEL_TEXTE[ziel.typ];
    }
  }
}
