import { useState } from 'react';
import type { SpielWelt } from '../content/level';
import { TEXTE } from '../content/texte.de';
import * as klang from '../audio/effekte';
import { vorlesen } from '../audio/stimme';
import { vorgaenger } from '../content/welten';
import { istFreigeschaltet, type Spielstand } from '../save';
import { RoboterBild } from '../render/sprites/Roboter';
import { SchlossSymbol, Stern, ZurueckSymbol } from '../render/sprites/Symbole';
import { roboterAussehen } from './roboterAussehen';
import { VorlesenKnopf } from './VorlesenKnopf';

export interface LevelauswahlProps {
  welten: readonly SpielWelt[];
  welt: SpielWelt;
  stand: Spielstand;
  onWelt: (nummer: number) => void;
  onLevel: (id: string) => void;
  onZurueck: () => void;
}

function WeiterSymbol({ zurueck = false }: { zurueck?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={zurueck ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19'}
        fill="none"
        stroke="currentColor"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Geschwungener Weg durch die Mitten der Steine, abwechselnd oben und unten. */
function wegPfad(anzahl: number): string {
  const punkt = (i: number) => [((2 * i + 1) / (2 * anzahl)) * 1000, i % 2 === 0 ? 64 : 136];
  const [x0, y0] = punkt(0);
  let d = `M${x0} ${y0}`;
  for (let i = 1; i < anzahl; i++) {
    const [xa, ya] = punkt(i - 1);
    const [xb, yb] = punkt(i);
    const mitte = (xa! + xb!) / 2;
    d += ` C${mitte} ${ya} ${mitte} ${yb} ${xb} ${yb}`;
  }
  return d;
}

export function Levelauswahl({
  welten,
  welt,
  stand,
  onWelt,
  onLevel,
  onZurueck,
}: LevelauswahlProps) {
  const [hinweis, setHinweis] = useState<string | null>(null);
  const offen = (id: string) => istFreigeschaltet(stand, vorgaenger(id));
  const naechstes = welt.level.find((l) => !stand.level[l.id] && offen(l.id))?.id;
  const index = welten.indexOf(welt);
  const davor = welten[index - 1];
  const danach = welten[index + 1];

  function blaettern(nummer: number) {
    klang.tippen();
    setHinweis(null);
    onWelt(nummer);
  }

  function waehle(id: string, frei: boolean) {
    if (!frei) {
      klang.hmm();
      setHinweis(TEXTE.auswahl.gesperrt);
      void vorlesen(TEXTE.auswahl.gesperrt);
      return;
    }
    klang.tippen();
    onLevel(id);
  }

  return (
    <main className="auswahl">
      <header className="auswahl-kopf">
        <button
          type="button"
          className="knopf knopf-rund"
          aria-label={TEXTE.allgemein.zurueck}
          onClick={onZurueck}
        >
          <ZurueckSymbol />
        </button>
        <h1>{welt.name}</h1>
        <p className="sprechblase">
          <VorlesenKnopf text={TEXTE.auswahl.frage} />
          <span>{TEXTE.auswahl.frage}</span>
        </p>
      </header>

      <div className="auswahl-weg">
        <svg
          className="weg-linie"
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={wegPfad(welt.level.length)}
            fill="none"
            stroke="#DCCBA6"
            strokeWidth={40}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ol>
          {welt.level.map((level, i) => {
            const frei = offen(level.id);
            const sterne = stand.level[level.id]?.sterne ?? 0;
            const nummer = i + 1;
            const art = level.knobel ? TEXTE.auswahl.knobel : TEXTE.auswahl.level;
            return (
              <li key={level.id} className={i % 2 === 0 ? 'oben' : 'unten'}>
                {level.id === naechstes && (
                  <div className="auswahl-roboter">
                    <RoboterBild {...roboterAussehen({}, stand.roboter.farbe)} />
                  </div>
                )}
                <button
                  type="button"
                  className={`level-stein${frei ? '' : ' gesperrt'}${sterne ? ' fertig' : ''}${level.knobel ? ' knobel' : ''}`}
                  aria-label={`${art} ${nummer}: ${frei ? level.titel : TEXTE.auswahl.zu}`}
                  onClick={() => waehle(level.id, frei)}
                >
                  {frei ? <span className="level-zahl">{nummer}</span> : <SchlossSymbol />}
                </button>
                <div className="level-unter">
                  <svg className="level-sterne" viewBox="0 0 64 28" aria-hidden="true">
                    <Stern cx={16} cy={14} r={12} farbe={sterne >= 1 ? '#FFCB47' : '#E4E7EE'} />
                    <Stern cx={48} cy={14} r={12} farbe={sterne >= 2 ? '#FFCB47' : '#E4E7EE'} />
                  </svg>
                  <span className="level-titel">{level.titel}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <nav className="welt-wahl">
        {davor && (
          <button
            type="button"
            className="knopf welt-knopf"
            aria-label={`${TEXTE.auswahl.weltDavor}: ${davor.name}`}
            onClick={() => blaettern(davor.nummer)}
          >
            <WeiterSymbol zurueck />
            {davor.name}
          </button>
        )}
        {danach && (
          <button
            type="button"
            className="knopf welt-knopf welt-knopf-danach"
            aria-label={`${TEXTE.auswahl.weltDanach}: ${danach.name}`}
            onClick={() => blaettern(danach.nummer)}
          >
            {danach.name}
            <WeiterSymbol />
          </button>
        )}
      </nav>

      {hinweis && (
        <p className="sprechblase auswahl-hinweis" role="status">
          <VorlesenKnopf text={hinweis} />
          <span>{hinweis}</span>
        </p>
      )}
    </main>
  );
}
