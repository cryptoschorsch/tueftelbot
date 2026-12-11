import { useEffect, useState } from 'react';
import { TEXTE } from '../content/texte.de';
import { findeLevel, naechstesLevel, WELTEN } from '../content/welten';
import { ergebnisEintragen, LokalerSaveService, type Spielstand } from '../save';
import { DrehenSymbol } from '../render/sprites/Symbole';
import type { Tempo } from './abspieler';
import { Elterntor } from './Elterntor';
import { GeraeteCheck } from './GeraeteCheck';
import { LevelBildschirm } from './LevelBildschirm';
import { Levelauswahl } from './Levelauswahl';
import { Startbildschirm } from './Startbildschirm';

type Bildschirm =
  | { art: 'start' }
  | { art: 'auswahl' }
  | { art: 'level'; id: string }
  | { art: 'elterntor' }
  | { art: 'geraete-check' };

const CHECK_ANKER = '#geraete-check';
const speicher = new LokalerSaveService();

function bildschirmAusAdresse(): Bildschirm {
  return window.location.hash === CHECK_ANKER ? { art: 'geraete-check' } : { art: 'start' };
}

export function App() {
  const [bildschirm, setBildschirm] = useState<Bildschirm>(bildschirmAusAdresse);
  const [stand, setStand] = useState<Spielstand>(() => speicher.lade());
  const [tempo, setTempo] = useState<Tempo>('langsam');

  useEffect(() => {
    const neu = () => setBildschirm(bildschirmAusAdresse());
    window.addEventListener('hashchange', neu);
    return () => window.removeEventListener('hashchange', neu);
  }, []);

  function zurStartseite() {
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    setBildschirm({ art: 'start' });
  }

  useEffect(() => speicher.speichere(stand), [stand]);

  // Funktional, weil der Rückruf im Level länger lebt als ein einzelner Stand.
  function ergebnis(levelId: string, karten: number, bonus: number) {
    setStand((alt) => ergebnisEintragen(alt, levelId, karten, bonus));
  }

  // Version 1 hat eine Welt; die Weltkarte folgt mit Welt 2.
  const welt = WELTEN[0]!;

  function zeigeLevel(id: string) {
    const level = findeLevel(id);
    if (!level) return null;
    const naechstes = naechstesLevel(id);
    return (
      <LevelBildschirm
        key={id}
        level={level}
        nummer={welt.level.findIndex((l) => l.id === id) + 1}
        farbe={stand.roboter.farbe}
        tempo={tempo}
        onTempo={setTempo}
        onErgebnis={(karten) => ergebnis(id, karten, level.bonus)}
        onWeiter={naechstes ? () => setBildschirm({ art: 'level', id: naechstes.id }) : null}
        onAuswahl={() => setBildschirm({ art: 'auswahl' })}
      />
    );
  }

  return (
    <>
      {bildschirm.art === 'start' && (
        <Startbildschirm
          onLos={() => setBildschirm({ art: 'auswahl' })}
          onEltern={() => setBildschirm({ art: 'elterntor' })}
        />
      )}
      {bildschirm.art === 'auswahl' && (
        <Levelauswahl
          welt={welt}
          stand={stand}
          onLevel={(id) => setBildschirm({ art: 'level', id })}
          onZurueck={() => setBildschirm({ art: 'start' })}
        />
      )}
      {bildschirm.art === 'level' && zeigeLevel(bildschirm.id)}
      {bildschirm.art === 'elterntor' && (
        <Elterntor
          onRichtig={() => setBildschirm({ art: 'geraete-check' })}
          onZurueck={zurStartseite}
        />
      )}
      {bildschirm.art === 'geraete-check' && <GeraeteCheck onZurueck={zurStartseite} />}
      <div className="dreh-hinweis">
        <DrehenSymbol />
        <p>{TEXTE.drehen}</p>
      </div>
    </>
  );
}
