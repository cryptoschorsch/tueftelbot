import {
  istHuepfen,
  type Ausruestung,
  type EndeEreignis,
  type Faehigkeit,
  type GeladenesLevel,
  type KartenId,
} from '../core';
import { faehigkeitenFuer, type SpielLevel } from './level';
import { teilInhalt, type TeilInhalt } from './teile';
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

/** Welche Karte ein offenes Ziel braucht. */
const ZIEL_KARTE = { alleGegossen: 'giessen', alleSatt: 'aufheben', alleAn: 'leuchten' } as const;

/** Teile aus der Werkstatt dieses Levels, die gerade nicht angebaut sind. */
function freieTeile(level: SpielLevel, ausruestung: Ausruestung): TeilInhalt[] {
  return (level.teile ?? [])
    .map(teilInhalt)
    .filter((t): t is TeilInhalt => t !== undefined && ausruestung[t.steckplatz] !== t.id);
}

/**
 * Ein Teil aus der Werkstatt, das hier geholfen hätte. So sagt der Roboter, was ihm fehlt.
 * Null, wenn die Werkstatt zu ist oder kein Teil passt.
 */
export function hilfreichesTeil(
  ende: EndeEreignis,
  level: SpielLevel,
  ausruestung: Ausruestung,
): TeilInhalt | null {
  const frei = freieTeile(level, ausruestung);
  const bringt = (karte: KartenId) => frei.find((t) => t.bringtKarten.includes(karte));
  const kann = (f: Faehigkeit) => frei.find((t) => t.faehigkeiten.includes(f));
  let teil: TeilInhalt | undefined;
  if (ende.art === 'gestoppt') {
    if (ende.grund === 'matsch') teil = kann('faehrtDurchMatsch');
    if (ende.grund === 'wasser') teil = kann('fliegtUeberWasser') ?? bringt('huepf_rechts');
    if (ende.grund === 'hecke') teil = bringt('huepf_rechts');
    if (ende.grund === 'karteBrauchtTeil') teil = bringt(ende.befehl);
  } else if (ende.art === 'programmEnde') {
    const ziel = ende.offeneZiele[0];
    if (ziel && ziel.typ !== 'neben') {
      const karte = ZIEL_KARTE[ziel.typ];
      if (!faehigkeitenFuer(ausruestung).karten.has(karte)) teil = bringt(karte);
    }
  }
  return teil?.hilfe ? teil : null;
}

/** Ob dem Roboter für die Ziele des Levels eine Karte fehlt, die die Werkstatt hat. */
export function brauchtWerkstatt(level: SpielLevel, ausruestung: Ausruestung): boolean {
  const karten = faehigkeitenFuer(ausruestung).karten;
  const frei = freieTeile(level, ausruestung);
  return level.geladen.ziele.some((ziel) => {
    if (ziel.typ === 'neben') return false;
    const karte = ZIEL_KARTE[ziel.typ];
    return !karten.has(karte) && frei.some((t) => t.bringtKarten.includes(karte));
  });
}
