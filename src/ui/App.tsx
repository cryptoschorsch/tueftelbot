import { useEffect, useState } from 'react';
import { TEXTE } from '../content/texte.de';
import { DrehenSymbol } from '../render/sprites/Symbole';
import { Elterntor } from './Elterntor';
import { GeraeteCheck } from './GeraeteCheck';
import { Startbildschirm } from './Startbildschirm';

type Bildschirm = 'start' | 'elterntor' | 'geraete-check';

const CHECK_ANKER = '#geraete-check';

function bildschirmAusAdresse(): Bildschirm {
  return window.location.hash === CHECK_ANKER ? 'geraete-check' : 'start';
}

export function App() {
  const [bildschirm, setBildschirm] = useState<Bildschirm>(bildschirmAusAdresse);

  useEffect(() => {
    const neu = () => setBildschirm(bildschirmAusAdresse());
    window.addEventListener('hashchange', neu);
    return () => window.removeEventListener('hashchange', neu);
  }, []);

  function zurStartseite() {
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    setBildschirm('start');
  }

  return (
    <>
      {bildschirm === 'start' && <Startbildschirm onEltern={() => setBildschirm('elterntor')} />}
      {bildschirm === 'elterntor' && (
        <Elterntor onRichtig={() => setBildschirm('geraete-check')} onZurueck={zurStartseite} />
      )}
      {bildschirm === 'geraete-check' && <GeraeteCheck onZurueck={zurStartseite} />}
      <div className="dreh-hinweis">
        <DrehenSymbol />
        <p>{TEXTE.drehen}</p>
      </div>
    </>
  );
}
