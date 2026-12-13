import {
  ganzerLauf,
  istEnde,
  type Ausruestung,
  type EndeEreignis,
  type Ereignis,
  type Feld,
  type KartenPfad,
  type Knoten,
  type Roboterfaehigkeiten,
  type Zustand,
} from '../core';
import { hilfreichesTeil, meldungZumEnde } from '../content/meldungen';
import { TEXTE } from '../content/texte.de';
import { faehigkeitenFuer, type SpielLevel } from '../content/level';
import * as klang from '../audio/effekte';
import { vorlesen } from '../audio/stimme';
import { fahre, freue, huepfe, neige, stosse, wackle } from '../render/szene/bewegungen';
import type { Laune } from '../render/sprites/Roboter';
import { Zeitleiste } from '../render/zeitleiste';

export type Tempo = 'langsam' | 'schnell';

/**
 * bearbeiten: Programm wird gebaut. laeuft: Roboter bewegt sich.
 * pausiert: im Schritt-Modus zwischen zwei Karten. ende: Lauf ist vorbei.
 */
export type Phase = 'bearbeiten' | 'laeuft' | 'pausiert' | 'ende';

export interface Anzeige {
  phase: Phase;
  zustand: Zustand;
  aktiv: KartenPfad | null;
  fehler: KartenPfad | null;
  meldung: string | null;
  /** Ein Teil aus der Werkstatt, das geholfen hätte, mit dem Satz dazu. */
  tipp: { teil: string; text: string } | null;
  laune: Laune;
  blick: { x: number; y: number };
  markiert: Feld | null;
  wasser: { felder: readonly Feld[]; nr: number } | null;
  geschafft: { karten: number } | null;
  laufNummer: number;
}

export function grundAnzeige(zustand: Zustand, laufNummer: number): Anzeige {
  return {
    phase: 'bearbeiten',
    zustand,
    aktiv: null,
    fehler: null,
    meldung: null,
    tipp: null,
    laune: 'froh',
    blick: { x: 2, y: 1 },
    markiert: null,
    wasser: null,
    geschafft: null,
    laufNummer,
  };
}

const DAUERN = {
  langsam: { fahren: 520, huepfen: 640, wirken: 800, stoss: 620, pause: 220, freude: 900 },
  schnell: { fahren: 230, huepfen: 300, wirken: 420, stoss: 380, pause: 50, freude: 700 },
} as const;

/** Bei reduzierter Bewegung springt der Roboter, hält aber kurz, damit man folgen kann. */
const PAUSE_OHNE_BEWEGUNG = { langsam: 420, schnell: 140 } as const;

function blickNach(von: Feld, nach: Feld) {
  return { x: Math.sign(nach.x - von.x) * 4, y: Math.sign(nach.y - von.y) * 3 };
}

const BEWEGUNGS_STOPPS = new Set(['rand', 'stein', 'hecke', 'wasser', 'matsch', 'objekt']);

function bewegungReduziert(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Spielt einen vorab berechneten Lauf ab. Kennt React nicht; meldet jede Änderung
 * über `aendere`. Jeder Neustart erhöht `generation`, damit alte Abläufe still enden.
 */
export class Abspieler {
  private readonly zeitleiste = new Zeitleiste();
  private ereignisse: Ereignis[] = [];
  private index = 0;
  private generation = 0;
  private laufNummer = 0;
  private effektNummer = 0;
  private phase: Phase = 'bearbeiten';
  private tempo: Tempo = 'langsam';
  private roboter: SVGGElement | null = null;

  private readonly level: SpielLevel;
  private ausruestung: Ausruestung;
  private faehigkeiten: Roboterfaehigkeiten;
  private readonly aendere: (teil: Partial<Anzeige>) => void;
  private readonly beiGeschafft: (karten: number) => void;

  constructor(
    level: SpielLevel,
    ausruestung: Ausruestung,
    aendere: (teil: Partial<Anzeige>) => void,
    beiGeschafft: (karten: number) => void,
  ) {
    this.level = level;
    this.ausruestung = ausruestung;
    this.faehigkeiten = faehigkeitenFuer(ausruestung);
    this.aendere = aendere;
    this.beiGeschafft = beiGeschafft;
  }

  /** Nach der Werkstatt: Der Roboter kann jetzt anderes. Der Lauf beginnt von vorn. */
  setzeAusruestung(ausruestung: Ausruestung): void {
    this.ausruestung = ausruestung;
    this.faehigkeiten = faehigkeitenFuer(ausruestung);
    this.zuruecksetzen();
  }

  setzeRoboter = (el: SVGGElement | null): void => {
    this.roboter = el;
  };

  setzeTempo(tempo: Tempo): void {
    this.tempo = tempo;
  }

  /** Zurück zum Start, das Programm bleibt. */
  zuruecksetzen(): void {
    this.generation++;
    this.zeitleiste.stoppeAlles();
    this.laufNummer++;
    this.ereignisse = [];
    this.index = 0;
    this.phase = 'bearbeiten';
    this.aendere(grundAnzeige(this.level.geladen.start, this.laufNummer));
  }

  /** Vor jeder Änderung am Programm: Ein beendeter Lauf wird zurückgesetzt. */
  vorBearbeiten(): void {
    if (this.phase !== 'bearbeiten') this.zuruecksetzen();
  }

  beenden(): void {
    this.generation++;
    this.zeitleiste.stoppeAlles();
  }

  los(programm: readonly Knoten[]): void {
    if (this.phase === 'laeuft') return;
    if (this.phase !== 'pausiert' && !this.beginne(programm)) return;
    void this.spiele(true);
  }

  schritt(programm: readonly Knoten[]): void {
    if (this.phase === 'laeuft') return;
    if (this.phase !== 'pausiert' && !this.beginne(programm)) return;
    void this.spiele(false);
  }

  private beginne(programm: readonly Knoten[]): boolean {
    if (programm.length === 0) {
      klang.hmm();
      this.aendere({ meldung: TEXTE.level.leer });
      void vorlesen(TEXTE.level.leer);
      return false;
    }
    this.zuruecksetzen();
    this.ereignisse = ganzerLauf(programm, this.level.geladen, this.faehigkeiten);
    return true;
  }

  private setzePhase(phase: Phase) {
    this.phase = phase;
    this.aendere({ phase });
  }

  private async spiele(bisEnde: boolean) {
    const generation = this.generation;
    this.setzePhase('laeuft');
    while (this.index < this.ereignisse.length) {
      const e = this.ereignisse[this.index++]!;
      if (e.art === 'runde') continue;
      await this.zeige(e, generation);
      if (generation !== this.generation) return;
      if (istEnde(e)) {
        this.setzePhase('ende');
        return;
      }
      // Im Schritt-Modus: Das Ende ohne eigene Karte gleich mit anzeigen.
      const naechstes = this.ereignisse[this.index];
      const endeOhneKarte = naechstes && istEnde(naechstes) && naechstes.art !== 'gestoppt';
      if (!bisEnde && !endeOhneKarte) {
        this.setzePhase('pausiert');
        return;
      }
    }
  }

  private dauern() {
    const d = DAUERN[this.tempo];
    if (!bewegungReduziert()) return d;
    const pause = PAUSE_OHNE_BEWEGUNG[this.tempo];
    return { fahren: 0, huepfen: 0, wirken: pause, stoss: 0, pause, freude: 0 };
  }

  private async zeige(e: Ereignis, generation: number): Promise<void> {
    const d = this.dauern();
    const zl = this.zeitleiste;
    const el = this.roboter;
    const vorher = (this.ereignisse[this.index - 2]?.nachher ?? this.level.geladen.start).roboter;
    const gilt = () => generation === this.generation;

    switch (e.art) {
      case 'bewegt': {
        this.aendere({ aktiv: e.pfad, blick: blickNach(e.von, e.nach) });
        if (e.sprung) {
          klang.huepfer();
          await huepfe(zl, el, e.von, e.nach, d.huepfen);
        } else {
          klang.schritt();
          await fahre(zl, el, e.von, e.nach, d.fahren);
        }
        if (!gilt()) return;
        this.aendere({ zustand: e.nachher });
        await zl.warte(d.pause);
        return;
      }
      case 'gewirkt': {
        const felder = e.objekte.map((i) => this.level.geladen.objekte[i]!.feld);
        const ziel = felder[0] ?? vorher;
        this.aendere({
          aktiv: e.pfad,
          blick: blickNach(vorher, ziel),
          wasser: e.wirkung === 'gegossen' ? { felder, nr: ++this.effektNummer } : null,
        });
        if (e.wirkung === 'gegossen') klang.wasser();
        else if (e.wirkung === 'aufgehoben') klang.aufheben();
        else if (e.wirkung === 'abgelegt') klang.mampf();
        else klang.tippen();
        await neige(zl, el, vorher, ziel, d.wirken);
        if (!gilt()) return;
        this.aendere({ zustand: e.nachher, wasser: null });
        await zl.warte(d.pause);
        return;
      }
      case 'gestoppt': {
        const meldung = meldungZumEnde(e, this.level.geladen);
        const anstoss = BEWEGUNGS_STOPPS.has(e.grund) && e.bei;
        this.aendere({
          aktiv: null,
          fehler: e.pfad,
          laune: 'verwirrt',
          markiert: e.bei ?? null,
          ...(e.bei ? { blick: blickNach(vorher, e.bei) } : {}),
        });
        if (anstoss) {
          klang.boing();
          await stosse(zl, el, vorher, e.bei!, d.stoss);
        } else {
          klang.hmm();
          await wackle(zl, el, vorher, d.stoss);
        }
        if (!gilt()) return;
        this.sage(meldung, e);
        return;
      }
      case 'programmEnde':
      case 'schrittgrenze': {
        this.aendere({ aktiv: null, laune: 'verwirrt' });
        klang.hmm();
        await wackle(zl, el, e.nachher.roboter, d.stoss);
        if (!gilt()) return;
        this.sage(meldungZumEnde(e, this.level.geladen), e);
        return;
      }
      case 'geschafft': {
        this.aendere({ aktiv: null, laune: 'staunend', blick: { x: 0, y: 2 } });
        klang.geschafft();
        await freue(zl, el, e.nachher.roboter, d.freude);
        await zl.warte(d.pause);
        if (!gilt()) return;
        this.beiGeschafft(e.karten);
        this.aendere({ geschafft: { karten: e.karten } });
        return;
      }
      case 'runde':
        return;
    }
  }

  private sage(meldung: string | null, ende: EndeEreignis) {
    const teil = hilfreichesTeil(ende, this.level, this.ausruestung);
    const tipp = teil?.hilfe ? { teil: teil.id, text: teil.hilfe } : null;
    this.aendere({ meldung, tipp });
    if (meldung) void vorlesen(tipp ? [meldung, tipp.text] : meldung);
  }
}
