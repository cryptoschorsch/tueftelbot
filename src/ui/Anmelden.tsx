import { useEffect, useRef, useState } from 'react';
import * as klang from '../audio/effekte';
import { vorlesen } from '../audio/stimme';
import { BILD_NAMEN, TEXTE } from '../content/texte.de';
import { Bild } from '../render/sprites/Bilder';
import { RoboterBild } from '../render/sprites/Roboter';
import { ZurueckSymbol } from '../render/sprites/Symbole';
import {
  BILDER,
  bildercodeAus,
  CODE_LAENGE,
  type BildId,
  type Bildercode,
  type OnlineSpeicher,
  type Spielstand,
} from '../save';
import { VorlesenKnopf } from './VorlesenKnopf';

export type OnlineZustand = 'pruefe' | 'bereit' | 'aus';

type Phase = 'eingabe' | 'sucht' | 'unbekannt' | 'fehler';

export interface AnmeldenProps {
  online: OnlineSpeicher;
  onlineZustand: OnlineZustand;
  /** `stand` ist null, wenn der Code neu ist und sie neu anfangen will. */
  onAngemeldet: (code: Bildercode, stand: Spielstand | null) => void;
  onOhne: () => void;
  onZurueck: () => void;
}

/**
 * „Wer spielt?“ Das Kind tippt drei Bilder an. Damit findet der Online-Speicher seinen Stand,
 * denn der Kids-Browser auf dem Fire vergisst bei jedem Start alles.
 */
export function Anmelden({
  online,
  onlineZustand,
  onAngemeldet,
  onOhne,
  onZurueck,
}: AnmeldenProps) {
  const [bilder, setBilder] = useState<BildId[]>([]);
  const [phase, setPhase] = useState<Phase>('eingabe');
  const suche = useRef(0);

  useEffect(() => {
    void vorlesen(TEXTE.anmelden.frage);
  }, []);

  // Ohne eingerichteten Speicher gibt es nichts anzumelden.
  useEffect(() => {
    if (onlineZustand === 'aus') onOhne();
  }, [onlineZustand, onOhne]);

  function finde(code: Bildercode) {
    const meine = ++suche.current;
    setPhase('sucht');
    online.hole(code).then(
      (stand) => {
        if (meine !== suche.current) return;
        if (stand) {
          onAngemeldet(code, stand);
          return;
        }
        klang.hmm();
        setPhase('unbekannt');
        void vorlesen([TEXTE.anmelden.unbekannt, TEXTE.anmelden.neuFrage]);
      },
      () => {
        if (meine !== suche.current) return;
        klang.hmm();
        setPhase('fehler');
        void vorlesen(TEXTE.anmelden.keinNetz);
      },
    );
  }

  function tippe(id: BildId) {
    if (phase !== 'eingabe' || bilder.length >= CODE_LAENGE) return;
    klang.tippen();
    void vorlesen(BILD_NAMEN[id]);
    const neu = [...bilder, id];
    setBilder(neu);
    if (neu.length === CODE_LAENGE) finde(bildercodeAus(neu));
  }

  function loesche() {
    if (phase !== 'eingabe' || bilder.length === 0) return;
    klang.karteWeg();
    setBilder(bilder.slice(0, -1));
  }

  function nochmal() {
    suche.current += 1;
    setBilder([]);
    setPhase('eingabe');
    void vorlesen(TEXTE.anmelden.frage);
  }

  const code = bilder.length === CODE_LAENGE ? bildercodeAus(bilder) : null;

  return (
    <main className="anmelden">
      <header className="auswahl-kopf">
        <button
          type="button"
          className="knopf knopf-rund"
          aria-label={TEXTE.allgemein.zurueck}
          onClick={onZurueck}
        >
          <ZurueckSymbol />
        </button>
        <p className="sprechblase">
          <VorlesenKnopf text={TEXTE.anmelden.frage} />
          <span>{TEXTE.anmelden.frage}</span>
        </p>
      </header>

      <div className="anmelden-mitte">
        <section className="code-feld" aria-label="Deine Bilder">
          <div className="code-plaetze">
            {Array.from({ length: CODE_LAENGE }, (_, i) => {
              const id = bilder[i];
              return (
                <div key={i} className={id ? 'code-platz code-platz-voll' : 'code-platz'}>
                  {id && <Bild id={id} />}
                  {id && <span className="nur-vorleser">{BILD_NAMEN[id]}</span>}
                </div>
              );
            })}
          </div>
          {phase === 'eingabe' && (
            <button
              type="button"
              className="knopf knopf-klein"
              onClick={loesche}
              disabled={bilder.length === 0}
            >
              <ZurueckSymbol />
              {TEXTE.anmelden.loeschen}
            </button>
          )}
        </section>

        {phase === 'eingabe' && (
          <section className="bilder-raster" aria-label="Bilder">
            {BILDER.map((id) => (
              <button
                key={id}
                type="button"
                className="bild-knopf"
                aria-label={BILD_NAMEN[id]}
                onClick={() => tippe(id)}
              >
                <Bild id={id} />
              </button>
            ))}
          </section>
        )}

        {phase !== 'eingabe' && (
          <section className="anmelden-antwort" aria-live="polite">
            <div className="anmelden-roboter">
              <RoboterBild laune={phase === 'sucht' ? 'staunend' : 'verwirrt'} />
            </div>
            {phase === 'sucht' && (
              <p className="sprechblase">
                <VorlesenKnopf text={TEXTE.anmelden.suche} />
                <span>{TEXTE.anmelden.suche}</span>
              </p>
            )}
            {phase === 'unbekannt' && code && (
              <>
                <p className="sprechblase">
                  <VorlesenKnopf text={[TEXTE.anmelden.unbekannt, TEXTE.anmelden.neuFrage]} />
                  <span>
                    {TEXTE.anmelden.unbekannt} {TEXTE.anmelden.neuFrage}
                  </span>
                </p>
                {/* Nochmal ist der große Knopf: Vertippen ist häufiger als neu anfangen. */}
                <div className="anmelden-knoepfe">
                  <button type="button" className="knopf" onClick={() => onAngemeldet(code, null)}>
                    {TEXTE.anmelden.neu}
                  </button>
                  <button type="button" className="knopf knopf-los" onClick={nochmal}>
                    {TEXTE.anmelden.nochmal}
                  </button>
                </div>
              </>
            )}
            {phase === 'fehler' && (
              <>
                <p className="sprechblase">
                  <VorlesenKnopf text={TEXTE.anmelden.keinNetz} />
                  <span>{TEXTE.anmelden.keinNetz}</span>
                </p>
                <div className="anmelden-knoepfe">
                  <button type="button" className="knopf" onClick={onOhne}>
                    {TEXTE.anmelden.ohne}
                  </button>
                  <button
                    type="button"
                    className="knopf knopf-los"
                    onClick={() => code && finde(code)}
                  >
                    {TEXTE.anmelden.nochmal}
                  </button>
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
