import { useState } from 'react';
import { audioStarten } from '../audio/kontext';
import { testmelodie } from '../audio/klang';
import { TEXTE } from '../content/texte.de';
import { StartSzene } from '../render/szenen/StartSzene';
import { SchlossSymbol } from '../render/sprites/Symbole';
import { VorlesenKnopf } from './VorlesenKnopf';

export function Startbildschirm({ onEltern }: { onEltern: () => void }) {
  const [begruesst, setBegruesst] = useState(false);

  function los() {
    // Der erste Tipp schaltet den Ton frei (Pflicht auf iPad und Fire).
    audioStarten();
    testmelodie();
    setBegruesst(true);
  }

  return (
    <main className="start">
      <div className="start-bild">
        <StartSzene laune={begruesst ? 'staunend' : 'froh'} />
      </div>
      <div className="start-text">
        <h1 className="start-titel">{TEXTE.start.titel}</h1>
        <p className="start-unter">{TEXTE.start.unterzeile}</p>
        {begruesst ? (
          <p className="sprechblase" aria-live="polite">
            <VorlesenKnopf text={TEXTE.start.hallo} />
            <span>{TEXTE.start.hallo}</span>
          </p>
        ) : (
          <button type="button" className="knopf knopf-los" onClick={los}>
            {TEXTE.start.los}
          </button>
        )}
      </div>
      <button type="button" className="eltern-knopf" onClick={onEltern}>
        <SchlossSymbol />
        {TEXTE.allgemein.eltern}
      </button>
    </main>
  );
}
