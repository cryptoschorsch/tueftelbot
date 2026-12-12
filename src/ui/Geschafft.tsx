import { useEffect, useMemo } from 'react';
import { TEXTE } from '../content/texte.de';
import * as klang from '../audio/effekte';
import { vorlesen } from '../audio/stimme';
import { Stern } from '../render/sprites/Symbole';
import { VorlesenKnopf } from './VorlesenKnopf';

export interface GeschafftProps {
  sterne: 1 | 2;
  /** Null, wenn es kein nächstes Level gibt. */
  onWeiter: (() => void) | null;
  onNochmal: () => void;
  onAuswahl: () => void;
}

/** Fenster nach einem geschafften Level, mit einem oder zwei Sternen. */
export function Geschafft({ sterne, onWeiter, onNochmal, onAuswahl }: GeschafftProps) {
  const zusatz = sterne === 2 ? TEXTE.level.bonus : TEXTE.level.bonusTipp;
  const letztes = onWeiter === null;
  // Einzelne Sätze, denn zu jedem gibt es eine eigene Sprachdatei.
  const saetze = useMemo(
    () =>
      letztes
        ? [TEXTE.level.geschafft, zusatz, TEXTE.level.alleGeschafft]
        : [TEXTE.level.geschafft, zusatz],
    [zusatz, letztes],
  );

  useEffect(() => {
    klang.stern(0.1);
    if (sterne === 2) klang.stern(0.45);
    void vorlesen(saetze);
  }, [sterne, saetze]);

  return (
    <div className="geschafft-hintergrund">
      <div className="geschafft" role="dialog" aria-modal="true" aria-labelledby="geschafft-titel">
        <svg className="geschafft-sterne" viewBox="0 0 220 100" aria-hidden="true">
          <g className="stern-auf">
            <Stern cx={60} cy={50} r={42} />
          </g>
          <g className={sterne === 2 ? 'stern-auf stern-zwei' : ''}>
            <Stern cx={160} cy={50} r={42} farbe={sterne === 2 ? '#FFCB47' : '#E4E7EE'} />
          </g>
        </svg>
        <div className="geschafft-text">
          <VorlesenKnopf text={saetze} />
          <div>
            <h2 id="geschafft-titel">{TEXTE.level.geschafft}</h2>
            <p>{zusatz}</p>
            {!onWeiter && <p>{TEXTE.level.alleGeschafft}</p>}
          </div>
        </div>
        <div className="geschafft-knoepfe">
          <button type="button" className="knopf" onClick={onAuswahl}>
            {TEXTE.level.auswahl}
          </button>
          <button type="button" className="knopf" onClick={onNochmal}>
            {TEXTE.level.nochmal}
          </button>
          {onWeiter && (
            <button type="button" className="knopf knopf-los" onClick={onWeiter}>
              {TEXTE.level.weiter}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
