import { audioStarten } from '../audio/kontext';
import { testmelodie } from '../audio/klang';
import { TEXTE } from '../content/texte.de';
import { StartSzene } from '../render/szenen/StartSzene';
import { SchlossSymbol } from '../render/sprites/Symbole';

export function Startbildschirm({ onLos, onEltern }: { onLos: () => void; onEltern: () => void }) {
  function los() {
    // Der erste Tipp schaltet den Ton frei (Pflicht auf iPad und Fire).
    audioStarten();
    testmelodie();
    onLos();
  }

  return (
    <main className="start">
      <div className="start-bild">
        <StartSzene />
      </div>
      <div className="start-text">
        <h1 className="start-titel">{TEXTE.start.titel}</h1>
        <p className="start-unter">{TEXTE.start.unterzeile}</p>
        <button type="button" className="knopf knopf-los" onClick={los}>
          {TEXTE.start.los}
        </button>
      </div>
      <button type="button" className="eltern-knopf" onClick={onEltern}>
        <SchlossSymbol />
        {TEXTE.allgemein.eltern}
      </button>
    </main>
  );
}
