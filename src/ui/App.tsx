import { useCallback, useEffect, useState } from 'react';
import { vorlesen } from '../audio/stimme';
import { TEXTE } from '../content/texte.de';
import {
  ALLE_LEVEL,
  findeLevel,
  naechstesLevel,
  vorgaenger,
  WELTEN,
  weltVon,
} from '../content/welten';
import {
  ergebnisEintragen,
  istFreigeschaltet,
  LokalerSaveService,
  neuerSpielstand,
  OnlineSpeicher,
  verschmelze,
  type Bildercode,
  type Spielstand,
} from '../save';
import { DrehenSymbol } from '../render/sprites/Symbole';
import type { Tempo } from './abspieler';
import { Anmelden, type OnlineZustand } from './Anmelden';
import { Elternbereich, type Abgleich } from './Elternbereich';
import { Elterntor } from './Elterntor';
import { GeraeteCheck } from './GeraeteCheck';
import { LevelBildschirm } from './LevelBildschirm';
import { Levelauswahl } from './Levelauswahl';
import { Startbildschirm } from './Startbildschirm';

type Bildschirm =
  | { art: 'start' }
  | { art: 'anmelden' }
  | { art: 'auswahl' }
  | { art: 'level'; id: string }
  | { art: 'elterntor' }
  | { art: 'eltern' }
  | { art: 'geraete-check'; zurueck: 'start' | 'eltern' };

const CHECK_ANKER = '#geraete-check';
/** Kurz warten, damit mehrere Änderungen in einem Rutsch gesendet werden. */
const SENDE_VERZOEGERUNG_MS = 600;

const speicher = new LokalerSaveService();
const online = new OnlineSpeicher();

/** Die Welt mit dem nächsten offenen Level, sonst die letzte. */
function aktuelleWelt(stand: Spielstand): number {
  const offen = ALLE_LEVEL.find(
    (l) => !l.knobel && !stand.level[l.id] && istFreigeschaltet(stand, vorgaenger(l.id)),
  );
  return offen?.weltNummer ?? WELTEN[WELTEN.length - 1]!.nummer;
}

function bildschirmAusAdresse(): Bildschirm {
  return window.location.hash === CHECK_ANKER
    ? { art: 'geraete-check', zurueck: 'start' }
    : { art: 'start' };
}

export function App() {
  const [bildschirm, setBildschirm] = useState<Bildschirm>(bildschirmAusAdresse);
  const [stand, setStand] = useState<Spielstand>(() => speicher.lade());
  const [code, setCode] = useState<Bildercode | null>(() => speicher.ladeCode());
  const [onlineZustand, setOnlineZustand] = useState<OnlineZustand>('pruefe');
  const [abgleich, setAbgleich] = useState<Abgleich>({ art: 'ruhe' });
  const [tempo, setTempo] = useState<Tempo>('langsam');
  const [weltNummer, setWeltNummer] = useState<number | null>(null);

  useEffect(() => {
    const neu = () => setBildschirm(bildschirmAusAdresse());
    window.addEventListener('hashchange', neu);
    return () => window.removeEventListener('hashchange', neu);
  }, []);

  // Gibt es einen Online-Speicher? Ohne ihn läuft alles nur auf diesem Gerät.
  useEffect(() => {
    let aktiv = true;
    void online.bereit().then((bereit) => {
      if (aktiv) setOnlineZustand(bereit ? 'bereit' : 'aus');
    });
    return () => {
      aktiv = false;
    };
  }, []);

  // Kennt das Gerät schon einen Code (etwa am Laptop), den Stand vom Server dazuholen.
  useEffect(() => {
    if (onlineZustand !== 'bereit' || !code) return;
    let aktiv = true;
    online.hole(code).then(
      (vomServer) => {
        if (aktiv && vomServer) setStand((alt) => verschmelze(alt, vomServer));
      },
      () => {},
    );
    return () => {
      aktiv = false;
    };
  }, [onlineZustand, code]);

  useEffect(() => speicher.speichere(stand), [stand]);

  // Jede Änderung auch online sichern. Der Server führt zusammen und schickt das Ergebnis.
  useEffect(() => {
    if (onlineZustand !== 'bereit' || !code) return;
    let aktiv = true;
    const uhr = window.setTimeout(() => {
      setAbgleich({ art: 'sendet' });
      online.sende(code, stand).then(
        (gesamt) => {
          if (!aktiv) return;
          setAbgleich({ art: 'gesichert', zeit: Date.now() });
          setStand((alt) => verschmelze(alt, gesamt));
        },
        () => {
          if (aktiv) setAbgleich({ art: 'fehler', zeit: Date.now() });
        },
      );
    }, SENDE_VERZOEGERUNG_MS);
    return () => {
      aktiv = false;
      window.clearTimeout(uhr);
    };
  }, [stand, code, onlineZustand]);

  const angemeldet = useCallback(
    (neuerCode: Bildercode, vomServer: Spielstand | null) => {
      // Gehört der Stand auf dem Gerät noch niemandem, wird er übernommen (etwa alter
      // Fortschritt am Laptop). Gehört er einem anderen Code, beginnt ein frischer.
      const gleicherBesitzer = code === null || code === neuerCode;
      setStand((alt) => {
        const basis = gleicherBesitzer ? alt : neuerSpielstand();
        return vomServer ? verschmelze(basis, vomServer) : basis;
      });
      setCode(neuerCode);
      speicher.speichereCode(neuerCode);
      void vorlesen(vomServer ? TEXTE.anmelden.hallo : TEXTE.anmelden.merken);
      setBildschirm({ art: 'auswahl' });
    },
    [code],
  );

  const ohneSpeichern = useCallback(() => setBildschirm({ art: 'auswahl' }), []);

  function abmelden() {
    setCode(null);
    speicher.speichereCode(null);
    setStand(neuerSpielstand());
    setAbgleich({ art: 'ruhe' });
    setWeltNummer(null);
  }

  function zurStartseite() {
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setBildschirm({ art: 'start' });
  }

  function los() {
    const anmelden = onlineZustand !== 'aus' && !code;
    setBildschirm(anmelden ? { art: 'anmelden' } : { art: 'auswahl' });
  }

  // Funktional, weil der Rückruf im Level länger lebt als ein einzelner Stand.
  function ergebnis(levelId: string, karten: number, bonus: number) {
    setStand((alt) => ergebnisEintragen(alt, levelId, karten, bonus));
  }

  const benenne = useCallback((name: string) => {
    setStand((alt) => ({ ...alt, roboter: { ...alt.roboter, name, geaendert: Date.now() } }));
  }, []);

  function spiele(id: string) {
    const welt = weltVon(id);
    if (welt) setWeltNummer(welt.nummer);
    setBildschirm({ art: 'level', id });
  }

  // Ohne Wahl zeigt die Auswahl die Welt, in der es gerade weitergeht.
  const welt = WELTEN.find((w) => w.nummer === (weltNummer ?? aktuelleWelt(stand))) ?? WELTEN[0]!;

  function zeigeLevel(id: string) {
    const level = findeLevel(id);
    if (!level) return null;
    const naechstes = naechstesLevel(id);
    const seineWelt = weltVon(id) ?? welt;
    return (
      <LevelBildschirm
        key={id}
        level={level}
        nummer={seineWelt.level.findIndex((l) => l.id === id) + 1}
        farbe={stand.roboter.farbe}
        name={stand.roboter.name}
        onName={benenne}
        tempo={tempo}
        onTempo={setTempo}
        onErgebnis={(karten) => ergebnis(id, karten, level.bonus)}
        onWeiter={naechstes ? () => spiele(naechstes.id) : null}
        onAuswahl={() => setBildschirm({ art: 'auswahl' })}
      />
    );
  }

  return (
    <>
      {bildschirm.art === 'start' && (
        <Startbildschirm onLos={los} onEltern={() => setBildschirm({ art: 'elterntor' })} />
      )}
      {bildschirm.art === 'anmelden' && (
        <Anmelden
          online={online}
          onlineZustand={onlineZustand}
          onAngemeldet={angemeldet}
          onOhne={ohneSpeichern}
          onZurueck={() => setBildschirm({ art: 'start' })}
        />
      )}
      {bildschirm.art === 'auswahl' && (
        <Levelauswahl
          welten={WELTEN}
          welt={welt}
          stand={stand}
          onWelt={setWeltNummer}
          onLevel={spiele}
          onZurueck={() => setBildschirm({ art: 'start' })}
        />
      )}
      {bildschirm.art === 'level' && zeigeLevel(bildschirm.id)}
      {bildschirm.art === 'elterntor' && (
        <Elterntor onRichtig={() => setBildschirm({ art: 'eltern' })} onZurueck={zurStartseite} />
      )}
      {bildschirm.art === 'eltern' && (
        <Elternbereich
          welten={WELTEN}
          stand={stand}
          code={code}
          onlineZustand={onlineZustand}
          abgleich={abgleich}
          onAbmelden={abmelden}
          onGeraeteCheck={() => setBildschirm({ art: 'geraete-check', zurueck: 'eltern' })}
          onZurueck={zurStartseite}
        />
      )}
      {bildschirm.art === 'geraete-check' && (
        <GeraeteCheck
          onZurueck={
            bildschirm.zurueck === 'eltern' ? () => setBildschirm({ art: 'eltern' }) : zurStartseite
          }
        />
      )}
      <div className="dreh-hinweis">
        <DrehenSymbol />
        <p>{TEXTE.drehen}</p>
      </div>
    </>
  );
}
