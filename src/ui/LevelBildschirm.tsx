import { useEffect, useMemo, useState } from 'react';
import {
  befehl,
  BEWEGUNGEN,
  istBewegung,
  istHuepfen,
  zaehleKarten,
  type Ausruestung,
  type BefehlId,
  type Knoten,
} from '../core';
import { angebotFuer, faehigkeitenFuer, palette, type SpielLevel } from '../content/level';
import { brauchtWerkstatt } from '../content/meldungen';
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
import { Werkstatt } from './Werkstatt';

export interface LevelBildschirmProps {
  level: SpielLevel;
  nummer: number;
  farbe: string;
  name: string | undefined;
  onName: (name: string) => void;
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

function WerkzeugSymbol() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M20.5 4.5 a7 7 0 0 0 -6.6 9.3 L5 22.7 a2.8 2.8 0 0 0 4 4 l8.9 -8.9 a7 7 0 0 0 9.3 -6.6 l-4.2 4.2 -3.9 -0.8 -0.8 -3.9 z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Hüpf-Karten in der Reihenfolge der Pfeiltasten. */
const HUEPF_REIHE: readonly BefehlId[] = [
  'huepf_links',
  'huepf_hoch',
  'huepf_runter',
  'huepf_rechts',
];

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
  name,
  onName,
  tempo,
  onTempo,
  onErgebnis,
  onWeiter,
  onAuswahl,
}: LevelBildschirmProps) {
  const [ausruestung, setAusruestung] = useState<Ausruestung>(level.ausruestung);
  const faehigkeiten = useMemo(() => faehigkeitenFuer(ausruestung), [ausruestung]);
  const karten = useMemo(
    // Wiederhole-Karten kommen mit Etappe 4 auf den Bildschirm.
    () => palette(level, faehigkeiten).filter((k): k is BefehlId => k !== 'wiederhole'),
    [level, faehigkeiten],
  );
  const hatWerkstatt = useMemo(() => angebotFuer(level).length > 0, [level]);
  const [werkstattOffen, setWerkstattOffen] = useState(false);
  const [werkstattBesucht, setWerkstattBesucht] = useState(false);
  const [programm, setProgramm] = useState<Knoten[]>(() => level.startprogramm ?? []);
  const [anzeige, setAnzeige] = useState<Anzeige>(() => grundAnzeige(level.geladen.start, 0));
  const [abspieler] = useState(
    () =>
      new Abspieler(
        level,
        level.ausruestung,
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
  const huepfer = HUEPF_REIHE.filter((k) => karten.includes(k));
  const andere = karten.filter((k) => !istBewegung(k) && !istHuepfen(k));
  const dicht = huepfer.length > 0;
  // Der Knopf ruft, wenn ein Teil helfen würde oder das Werkzeug für die Aufgabe fehlt.
  const werkstattRuft =
    hatWerkstatt &&
    (anzeige.tipp !== null || (!werkstattBesucht && brauchtWerkstatt(level, ausruestung)));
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

  function oeffneWerkstatt() {
    klang.tippen();
    vorlesenAbbrechen();
    abspieler.zuruecksetzen();
    setWerkstattBesucht(true);
    setWerkstattOffen(true);
  }

  function baueUm(neu: Ausruestung) {
    setAusruestung(neu);
    abspieler.setzeAusruestung(neu);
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
        {hatWerkstatt && (
          <button
            type="button"
            className={`knopf werkstatt-knopf${werkstattRuft ? ' ruft' : ''}`}
            disabled={laeuft}
            onClick={oeffneWerkstatt}
          >
            <WerkzeugSymbol />
            {TEXTE.werkstatt.knopf}
          </button>
        )}
        <div className="level-marke" aria-hidden="true">
          {nummer}
        </div>
      </header>

      <section className="level-feld" aria-label={TEXTE.level.spielfeld}>
        <Spielfeld
          level={level.geladen}
          zustand={anzeige.zustand}
          roboter={{
            ...roboterAussehen(ausruestung, farbe),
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
            <VorlesenKnopf
              text={anzeige.tipp ? [anzeige.meldung, anzeige.tipp.text] : anzeige.meldung}
            />
            <span>
              {anzeige.meldung}
              {anzeige.tipp && <strong className="meldung-tipp"> {anzeige.tipp.text}</strong>}
            </span>
          </p>
        )}
      </section>

      <section
        className={`level-karten${dicht ? ' level-karten-dicht' : ''}`}
        aria-label={TEXTE.level.karten}
      >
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
        {huepfer.length > 0 && (
          <div className="huepfer">
            {huepfer.map((id) => (
              <Karte key={id} id={id} gross disabled={laeuft} onClick={() => lege(id)} />
            ))}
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
        <section
          className={`leiste${level.kartenplaetze > 10 ? ' leiste-lang' : ''}`}
          aria-label={TEXTE.level.programm}
        >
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
                  className={faehigkeiten.karten.has(knoten.befehl) ? '' : 'karte-ohne-teil'}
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

      {werkstattOffen && (
        <Werkstatt
          level={level}
          ausruestung={ausruestung}
          farbe={farbe}
          name={name}
          onAusruestung={baueUm}
          onName={onName}
          onFertig={() => {
            klang.tippen();
            setWerkstattOffen(false);
          }}
        />
      )}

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
