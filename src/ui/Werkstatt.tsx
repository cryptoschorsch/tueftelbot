import { useEffect, useMemo, useState } from 'react';
import { tausche, type Ausruestung, type Steckplatz } from '../core';
import { angebotFuer, type SpielLevel } from '../content/level';
import { teilInhalt } from '../content/teile';
import { hurraSatz, ROBOTER_NAMEN, TEXTE } from '../content/texte.de';
import * as klang from '../audio/effekte';
import { vorlesen } from '../audio/stimme';
import { Antrieb, RoboterBild, Ruecken, Werkzeugspitze } from '../render/sprites/Roboter';
import { roboterAussehen } from './roboterAussehen';
import { VorlesenKnopf } from './VorlesenKnopf';

export interface WerkstattProps {
  level: SpielLevel;
  ausruestung: Ausruestung;
  farbe: string;
  name: string | undefined;
  onAusruestung: (ausruestung: Ausruestung) => void;
  onName: (name: string) => void;
  onFertig: () => void;
}

/** Ausschnitte der Roboter-Zeichnung, in denen das Teil eines Steckplatzes liegt. */
const AUSSCHNITT: Record<Steckplatz, string> = {
  antrieb: '38 152 124 56',
  werkzeug: '142 122 64 52',
  ruecken: '2 72 196 74',
  kopf: '76 -16 48 48',
};

/** Ein einzelnes Teil, so wie es am Roboter sitzt. Ohne Teil ein leerer Platz. */
function TeilBild({ steckplatz, id }: { steckplatz: Steckplatz; id: string | null }) {
  const a = roboterAussehen(id ? { [steckplatz]: id } : {}, 'minze');
  let bild = null;
  if (id && steckplatz === 'antrieb') bild = <Antrieb art={a.antrieb ?? 'raeder'} />;
  if (id && steckplatz === 'werkzeug') bild = <Werkzeugspitze art={a.werkzeug ?? 'keins'} />;
  if (id && steckplatz === 'ruecken') bild = <Ruecken art={a.ruecken ?? 'keins'} />;
  if (!bild) {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx={50}
          cy={50}
          r={30}
          fill="none"
          stroke="#B9C7B2"
          strokeWidth={6}
          strokeDasharray="10 9"
        />
      </svg>
    );
  }
  return (
    <svg viewBox={AUSSCHNITT[steckplatz]} aria-hidden="true">
      {bild}
    </svg>
  );
}

/**
 * Die Werkstatt: Hier baut das Kind andere Teile an. Beim ersten Besuch sucht es dem
 * Roboter einen Namen aus.
 */
export function Werkstatt({
  level,
  ausruestung,
  farbe,
  name,
  onAusruestung,
  onName,
  onFertig,
}: WerkstattProps) {
  const angebot = useMemo(() => angebotFuer(level), [level]);
  const [schritt, setSchritt] = useState<'teile' | 'name'>(name ? 'teile' : 'name');
  // Beim Öffnen sagt der Roboter, was hier zu tun ist.
  const [ersterSatz] = useState(name ? TEXTE.werkstatt.frage : TEXTE.werkstatt.nameFrage);
  const [blase, setBlase] = useState<string>(ersterSatz);
  useEffect(() => {
    void vorlesen(ersterSatz);
  }, [ersterSatz]);

  function sage(text: string) {
    setBlase(text);
    void vorlesen(text);
  }

  function baueAn(steckplatz: Steckplatz, id: string | null) {
    if ((ausruestung[steckplatz] ?? null) === id) {
      klang.tippen();
      return;
    }
    klang.einrasten();
    onAusruestung(tausche(ausruestung, steckplatz, id));
    const teil = id ? teilInhalt(id) : undefined;
    if (teil) sage(teil.spruch);
  }

  function nenne(neu: string) {
    klang.tippen();
    onName(neu);
    setSchritt('teile');
    sage(hurraSatz(neu));
  }

  function namenAendern() {
    klang.tippen();
    setSchritt('name');
    sage(TEXTE.werkstatt.nameFrage);
  }

  return (
    <div className="werkstatt-hintergrund">
      <div className="werkstatt" role="dialog" aria-modal="true" aria-labelledby="werkstatt-titel">
        <header className="werkstatt-kopf">
          <h2 id="werkstatt-titel">{TEXTE.werkstatt.knopf}</h2>
          <p className="sprechblase werkstatt-blase" role="status">
            <VorlesenKnopf text={blase} />
            <span>{blase}</span>
          </p>
          <button type="button" className="knopf knopf-los werkstatt-fertig" onClick={onFertig}>
            {TEXTE.werkstatt.fertig}
          </button>
        </header>

        <div className="werkstatt-inhalt">
          <div className="werkstatt-roboter">
            <RoboterBild {...roboterAussehen(ausruestung, farbe)} laune="staunend" />
            <button
              type="button"
              className="namensschild"
              aria-label={TEXTE.werkstatt.nameAendern}
              onClick={namenAendern}
            >
              {name ?? '?'}
            </button>
          </div>

          {schritt === 'name' ? (
            <div className="namen-raster" role="group" aria-label={TEXTE.werkstatt.nameFrage}>
              {ROBOTER_NAMEN.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`name-knopf${n === name ? ' gewaehlt' : ''}`}
                  aria-pressed={n === name}
                  onClick={() => nenne(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          ) : (
            <div className="werkstatt-regal">
              {angebot.map(({ steckplatz, teile }) => (
                <section
                  key={steckplatz}
                  className="regal-reihe"
                  aria-label={TEXTE.werkstatt[steckplatz]}
                >
                  {teile.map((id) => {
                    const gewaehlt = (ausruestung[steckplatz] ?? null) === id;
                    const teil = id ? teilInhalt(id) : undefined;
                    return (
                      <button
                        key={id ?? 'nichts'}
                        type="button"
                        className={`teil-knopf${gewaehlt ? ' gewaehlt' : ''}`}
                        aria-pressed={gewaehlt}
                        onClick={() => baueAn(steckplatz, id)}
                      >
                        <TeilBild steckplatz={steckplatz} id={id} />
                        <span>{teil?.name ?? TEXTE.werkstatt.nichts}</span>
                      </button>
                    );
                  })}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
