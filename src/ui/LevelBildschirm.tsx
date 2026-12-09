import { useEffect, useMemo, useState } from 'react';
import { befehl, BEWEGUNGEN, istBewegung, zaehleKarten, type BefehlId, type Knoten } from '../core';
import { faehigkeitenFuer, palette, type SpielLevel } from '../content/level';
import { TEXTE } from '../content/texte.de';
import * as klang from '../audio/effekte';
import { vorlesen, vorlesenAbbrechen } from '../audio/stimme';
import { Spielfeld } from '../render/szene/Spielfeld';
import { Stern, ZurueckSymbol } from '../render/sprites/Symbole';
import { Abspieler, grundAnzeige, type Anzeige, type Tempo } from './abspieler';
import { Geschafft } from './Geschafft';
import { Karte } from './Karte';
import { roboterAussehen } from './roboterAussehen';
import { VorlesenKnopf } from './VorlesenKnopf';

export interface LevelBildschirmProps {
  level: SpielLevel;
  nummer: number;
  farbe: string;
  tempo: Tempo;
  onTempo: (tempo: Tempo) => void;
  onErgebnis: (karten: number) => void;
  onWeiter: (() => void) | null;
  onAuswahl: () => void;
}

function LosSymbol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4 L20 12 L7 20 Z" fill="currentColor" strokeLinejoin="round" />
    </svg>
  );
}

function SchrittSymbol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5 L14 12 L4 19 Z" fill="currentColor" />
      <rect x={16} y={5} width={4} height={14} rx={1.5} fill="currentColor" />
    </svg>
  );
}

function NeustartSymbol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 13 a7 7 0 1 0 2.5 -6.2 M5 3 v5 h5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SchneckeSymbol() {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true">
      <path d="M3 20 H27 Q30 20 29 17 L25 14" fill="none" stroke="currentColor" strokeWidth={2.5} />
      <circle cx={13} cy={13} r={7} fill="none" stroke="currentColor" strokeWidth={2.5} />
      <path d="M13 13 m-3 0 a3 3 0 1 0 3 -3" fill="none" stroke="currentColor" strokeWidth={2} />
    </svg>
  );
}

/** Doppelpfeil wie beim Vorspulen. */
function SchnellSymbol() {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true">
      <path d="M4 5 L15 12 L4 19 Z M16 5 L27 12 L16 19 Z" fill="currentColor" />
    </svg>
  );
}

export function LevelBildschirm({
  level,
  nummer,
  farbe,
  tempo,
  onTempo,
  onErgebnis,
  onWeiter,
  onAuswahl,
}: LevelBildschirmProps) {
  const faehigkeiten = useMemo(() => faehigkeitenFuer(level.ausruestung), [level]);
  const karten = useMemo(
    // Wiederhole-Karten kommen mit Etappe 4 auf den Bildschirm.
    () => palette(level, faehigkeiten).filter((k): k is BefehlId => k !== 'wiederhole'),
    [level, faehigkeiten],
  );
  const [programm, setProgramm] = useState<Knoten[]>(() => level.startprogramm ?? []);
  const [anzeige, setAnzeige] = useState<Anzeige>(() => grundAnzeige(level.geladen.start, 0));
  const [abspieler] = useState(
    () =>
      new Abspieler(
        level,
        faehigkeiten,
        (teil) => setAnzeige((alt) => ({ ...alt, ...teil })),
        onErgebnis,
      ),
  );

  useEffect(() => abspieler.setzeTempo(tempo), [abspieler, tempo]);
  useEffect(() => () => abspieler.beenden(), [abspieler]);
  useEffect(() => {
    void vorlesen(level.auftrag);
    return () => vorlesenAbbrechen();
  }, [level.auftrag]);

  const laeuft = anzeige.phase === 'laeuft';
  const anzahl = zaehleKarten(programm);
  const hatPfeile = karten.some(istBewegung);
  const andere = karten.filter((k) => !istBewegung(k));
  // Die Blase soll weder Roboter noch markiertes Feld verdecken.
  const untersteReihe = Math.max(anzeige.zustand.roboter.y, anzeige.markiert?.y ?? 0);
  const blaseOben = untersteReihe >= level.geladen.welt.hoehe / 2;

  function lege(id: BefehlId) {
    abspieler.vorBearbeiten();
    if (anzahl >= level.kartenplaetze) {
      klang.hmm();
      setAnzeige((alt) => ({ ...alt, meldung: TEXTE.level.voll }));
      void vorlesen(TEXTE.level.voll);
      return;
    }
    klang.tippen();
    setAnzeige((alt) => ({ ...alt, meldung: null }));
    setProgramm((alt) => [...alt, befehl(id)]);
  }

  function entferne(index: number) {
    abspieler.vorBearbeiten();
    klang.karteWeg();
    setAnzeige((alt) => ({ ...alt, meldung: null }));
    setProgramm((alt) => alt.filter((_, i) => i !== index));
  }

  function nochmal() {
    abspieler.zuruecksetzen();
  }

  const sterneZiel = level.bonus;
  const plaetze = Array.from({ length: level.kartenplaetze }, (_, i) => i);

  return (
    <main className="level">
      <header className="level-kopf">
        <button
          type="button"
          className="knopf knopf-rund"
          aria-label={TEXTE.level.auswahl}
          onClick={onAuswahl}
        >
          <ZurueckSymbol />
        </button>
        <div className="auftrag">
          <VorlesenKnopf text={level.auftrag} />
          <h1>{level.auftrag}</h1>
        </div>
        <div className="level-marke" aria-hidden="true">
          {nummer}
        </div>
      </header>

      <section className="level-feld" aria-label={TEXTE.level.spielfeld}>
        <Spielfeld
          level={level.geladen}
          zustand={anzeige.zustand}
          roboter={{
            ...roboterAussehen(level.ausruestung, farbe),
            laune: anzeige.laune,
            blickX: anzeige.blick.x,
            blickY: anzeige.blick.y,
          }}
          roboterRef={abspieler.setzeRoboter}
          roboterSchluessel={anzeige.laufNummer}
          markiert={anzeige.markiert}
          wasser={anzeige.wasser}
          beschreibung={TEXTE.level.spielfeld}
        />
        {anzeige.meldung && (
          <p className={`sprechblase meldung${blaseOben ? ' meldung-oben' : ''}`} role="status">
            <VorlesenKnopf text={anzeige.meldung} />
            <span>{anzeige.meldung}</span>
          </p>
        )}
      </section>

      <section className="level-karten" aria-label={TEXTE.level.karten}>
        {hatPfeile && (
          <div className="steuerkreuz">
            {BEWEGUNGEN.map((id) =>
              karten.includes(id) ? (
                <Karte
                  key={id}
                  id={id}
                  gross
                  className={`kreuz-${id}`}
                  disabled={laeuft}
                  onClick={() => lege(id)}
                />
              ) : (
                <span key={id} className={`kreuz-leer kreuz-${id}`} aria-hidden="true" />
              ),
            )}
          </div>
        )}
        {andere.length > 0 && (
          <div className="aktionen">
            {andere.map((id) => (
              <Karte key={id} id={id} gross disabled={laeuft} onClick={() => lege(id)} />
            ))}
          </div>
        )}
        <div className="tempo" role="group" aria-label={TEXTE.level.tempo}>
          <button
            type="button"
            className={tempo === 'langsam' ? 'gewaehlt' : ''}
            aria-pressed={tempo === 'langsam'}
            onClick={() => onTempo('langsam')}
          >
            <SchneckeSymbol />
            {TEXTE.level.langsam}
          </button>
          <button
            type="button"
            className={tempo === 'schnell' ? 'gewaehlt' : ''}
            aria-pressed={tempo === 'schnell'}
            onClick={() => onTempo('schnell')}
          >
            <SchnellSymbol />
            {TEXTE.level.schnell}
          </button>
        </div>
      </section>

      <footer className="level-fuss">
        <section className="leiste" aria-label={TEXTE.level.programm}>
          {plaetze.map((i) => {
            const knoten = programm[i];
            const bonusGrenze = i === sterneZiel - 1 && sterneZiel < level.kartenplaetze;
            const inhalt =
              knoten?.typ === 'befehl' ? (
                <Karte
                  id={knoten.befehl}
                  disabled={laeuft}
                  zustand={
                    anzeige.fehler?.[0] === i ? 'fehler' : anzeige.aktiv?.[0] === i ? 'aktiv' : null
                  }
                  onClick={() => entferne(i)}
                />
              ) : (
                <span className={`platz${i >= sterneZiel ? ' platz-extra' : ''}`} />
              );
            return (
              <span key={i} className="platz-rahmen">
                {inhalt}
                {bonusGrenze && (
                  <svg className="bonus-marke" viewBox="0 0 24 24" aria-hidden="true">
                    <Stern cx={12} cy={12} r={10} />
                  </svg>
                )}
              </span>
            );
          })}
        </section>
        <div className="steuerung">
          <button
            type="button"
            className="knopf steuer-knopf"
            onClick={() => abspieler.zuruecksetzen()}
          >
            <NeustartSymbol />
            {TEXTE.level.neustart}
          </button>
          <button
            type="button"
            className="knopf steuer-knopf"
            disabled={laeuft}
            onClick={() => abspieler.schritt(programm)}
          >
            <SchrittSymbol />
            {TEXTE.level.schritt}
          </button>
          <button
            type="button"
            className="knopf knopf-los steuer-los"
            disabled={laeuft}
            onClick={() => abspieler.los(programm)}
          >
            <LosSymbol />
            {TEXTE.level.los}
          </button>
        </div>
      </footer>

      {anzeige.geschafft && (
        <Geschafft
          sterne={anzeige.geschafft.karten <= level.bonus ? 2 : 1}
          onWeiter={onWeiter}
          onNochmal={nochmal}
          onAuswahl={onAuswahl}
        />
      )}
    </main>
  );
}
