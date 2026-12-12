import { useEffect, useState } from 'react';
import { audioStarten, audioVerfuegbar } from '../audio/kontext';
import { testmelodie } from '../audio/klang';
import {
  alleStimmen,
  beiStimmenAenderung,
  besteDeutscheStimme,
  browserVorlesen,
  vorlesenMoeglich,
} from '../audio/browserStimme';
import { vorlesen } from '../audio/stimme';
import { SPRACHVERZEICHNIS } from '../content/sprachdateien';
import { TEXTE } from '../content/texte.de';
import { ZurueckSymbol } from '../render/sprites/Symbole';

/*
 * Geräte-Check für Eltern: Zeigt, was das Tablet kann. Erreichbar über
 * den Eltern-Knopf auf der Startseite oder direkt über #geraete-check.
 * Texte hier richten sich an Erwachsene, nicht an das Kind.
 */

interface Masse {
  breite: number;
  hoehe: number;
  pixelVerhaeltnis: number;
  bildschirm: string;
  ausrichtung: string;
}

function messen(): Masse {
  return {
    breite: window.innerWidth,
    hoehe: window.innerHeight,
    pixelVerhaeltnis: window.devicePixelRatio || 1,
    bildschirm: `${window.screen.width} × ${window.screen.height}`,
    ausrichtung:
      (typeof screen !== 'undefined' && screen.orientation?.type) ||
      (window.innerWidth >= window.innerHeight ? 'quer' : 'hoch'),
  };
}

function useMasse(): Masse {
  const [masse, setMasse] = useState(messen);
  useEffect(() => {
    const neu = () => setMasse(messen());
    window.addEventListener('resize', neu);
    window.addEventListener('orientationchange', neu);
    return () => {
      window.removeEventListener('resize', neu);
      window.removeEventListener('orientationchange', neu);
    };
  }, []);
  return masse;
}

function useStimmen(): SpeechSynthesisVoice[] {
  const [stimmen, setStimmen] = useState<SpeechSynthesisVoice[]>(alleStimmen);
  useEffect(() => {
    const neu = () => setStimmen(alleStimmen());
    const abmelden = beiStimmenAenderung(neu);
    // Manche Browser liefern die Liste erst nach einer Weile.
    const spaeter = window.setTimeout(neu, 800);
    return () => {
      abmelden();
      window.clearTimeout(spaeter);
    };
  }, []);
  return stimmen;
}

function speicherFunktioniert(): boolean {
  try {
    localStorage.setItem('tueftelbot-test', '1');
    localStorage.removeItem('tueftelbot-test');
    return true;
  } catch {
    return false;
  }
}

const BESUCH_SCHLUESSEL = 'tueftelbot.check.zuletzt';
const BESUCH_COOKIE = 'tueftelbot_check';

function zeitText(ms: number): string {
  return Number.isFinite(ms) ? new Date(ms).toLocaleString('de-DE') : 'unlesbar';
}

interface Besuch {
  lokal: string;
  cookie: string;
}

let besuch: Besuch | null = null;

/**
 * Wann wurde der Geräte-Check zuletzt geöffnet, laut localStorage und laut Cookie?
 * Zeigt, ob der Browser etwas über einen Neustart hinweg behält. Einmal je Seitenaufruf.
 */
function letzterBesuch(): Besuch {
  if (besuch) return besuch;
  const jetzt = String(Date.now());
  let lokal = 'nicht lesbar';
  try {
    const alt = localStorage.getItem(BESUCH_SCHLUESSEL);
    lokal = alt ? zeitText(Number(alt)) : 'kein früherer Besuch';
    localStorage.setItem(BESUCH_SCHLUESSEL, jetzt);
  } catch {
    // Gesperrt: bleibt „nicht lesbar“.
  }
  const treffer = document.cookie.match(new RegExp(`(?:^|; )${BESUCH_COOKIE}=(\\d+)`));
  const cookie = treffer?.[1] ? zeitText(Number(treffer[1])) : 'kein früherer Besuch';
  document.cookie = `${BESUCH_COOKIE}=${jetzt}; max-age=31536000; path=/; SameSite=Lax`;
  besuch = { lokal, cookie };
  return besuch;
}

function browserInfo() {
  const ua = navigator.userAgent;
  return {
    ua,
    chrome: ua.match(/Chrome\/(\d+)/)?.[1] ?? '–',
    silk: ua.match(/Silk\/([\d.]+)/)?.[1] ?? '–',
    webview: /; wv\)/.test(ua) ? 'ja' : 'nein',
  };
}

type Status = { text: string; gut: boolean | null };

const UNGETESTET: Status = { text: 'noch nicht getestet', gut: null };

function StatusText({ status }: { status: Status }) {
  const klasse = status.gut === null ? '' : status.gut ? 'status-gut' : 'status-schlecht';
  return <span className={klasse}>{status.text}</span>;
}

export function GeraeteCheck({ onZurueck }: { onZurueck: () => void }) {
  const masse = useMasse();
  const stimmen = useStimmen();
  const [browser] = useState(browserInfo);
  const [speicher] = useState(speicherFunktioniert);
  const [vorher] = useState(letzterBesuch);
  const deutsche = stimmen.filter((v) => /^de([-_]|$)/i.test(v.lang));

  const [stimmenName, setStimmenName] = useState('');
  const [tempo, setTempo] = useState(0.92);
  const [satz, setSatz] = useState('Hallo! Ich bin dein Roboter. Gieß die Blume.');
  const [vorleseStatus, setVorleseStatus] = useState<Status>(UNGETESTET);
  const [dateiStatus, setDateiStatus] = useState<Status>(UNGETESTET);
  const anzahlDateien = Object.keys(SPRACHVERZEICHNIS.dateien).length;
  const [tonStatus, setTonStatus] = useState<Status>(UNGETESTET);
  const [kopiert, setKopiert] = useState('');

  const gewaehlteStimme =
    deutsche.find((v) => v.name === stimmenName) ?? besteDeutscheStimme() ?? null;

  function tonTesten() {
    const audio = audioStarten();
    if (!audio) {
      setTonStatus({ text: 'Web Audio fehlt', gut: false });
      return;
    }
    testmelodie();
    setTonStatus({
      text: `gespielt (Zustand: ${audio.kontext.state}, ${audio.kontext.sampleRate} Hz). Hörst du vier Töne?`,
      gut: true,
    });
  }

  function vorlesenTesten() {
    if (!vorlesenMoeglich()) {
      setVorleseStatus({ text: 'Dieser Browser kann nicht vorlesen.', gut: false });
      return;
    }
    setVorleseStatus({ text: 'liest vor …', gut: null });
    let beendet = false;
    const wartezeit = window.setTimeout(() => {
      if (!beendet) setVorleseStatus({ text: 'keine Rückmeldung nach 10 Sekunden', gut: false });
    }, 10_000);
    void browserVorlesen(satz, { stimme: gewaehlteStimme, tempo }).then((ok) => {
      beendet = true;
      window.clearTimeout(wartezeit);
      setVorleseStatus(
        ok
          ? { text: 'fertig vorgelesen. Klang es gut?', gut: true }
          : { text: 'Fehler beim Vorlesen', gut: false },
      );
    });
  }

  function spielstimmeTesten() {
    setDateiStatus({ text: 'spielt …', gut: null });
    void vorlesen(TEXTE.start.unterzeile).then((art) => {
      const ergebnis: Record<typeof art, Status> = {
        datei: { text: 'abgespielt. Hast du die Stimme gehört?', gut: true },
        browser: { text: 'Datei fehlt, die Browser-Stimme sprang ein.', gut: false },
        stumm: { text: 'nichts abgespielt: keine Datei, keine Browser-Stimme', gut: false },
        abgebrochen: { text: 'abgebrochen', gut: null },
      };
      setDateiStatus(ergebnis[art]);
    });
  }

  const bericht = [
    `Tüftelbot Geräte-Check, ${new Date().toLocaleString('de-DE')}`,
    `Fenster: ${masse.breite} × ${masse.hoehe} CSS-Pixel, Pixelverhältnis ${masse.pixelVerhaeltnis}`,
    `Bildschirm: ${masse.bildschirm}, Ausrichtung: ${masse.ausrichtung}`,
    `Touchpunkte: ${navigator.maxTouchPoints}, grober Zeiger: ${matchMedia('(pointer: coarse)').matches ? 'ja' : 'nein'}`,
    `Chrome-Version: ${browser.chrome}, Silk: ${browser.silk}, WebView: ${browser.webview}`,
    `User-Agent: ${browser.ua}`,
    `Spielstimme: ${SPRACHVERZEICHNIS.stimme}, ${anzahlDateien} Sprachdateien, Test: ${dateiStatus.text}`,
    `Browser-Stimme möglich: ${vorlesenMoeglich() ? 'ja' : 'nein'}, Stimmen gesamt: ${stimmen.length}, deutsch: ${deutsche.length}`,
    ...deutsche.map((v) => `  - ${v.name} (${v.lang})${v.localService ? ', offline' : ', online'}`),
    `Browser-Stimme-Test: ${vorleseStatus.text}`,
    `Web Audio: ${audioVerfuegbar() ? 'ja' : 'nein'}, Ton-Test: ${tonStatus.text}`,
    `Speicher (localStorage): ${speicher ? 'ja' : 'nein'}, letzter Besuch laut localStorage: ${vorher.lokal}, laut Cookie: ${vorher.cookie}`,
    `Service Worker: ${'serviceWorker' in navigator ? 'ja' : 'nein'}, als App gestartet: ${matchMedia('(display-mode: standalone)').matches ? 'ja' : 'nein'}`,
    `Vollbild möglich: ${document.fullscreenEnabled ? 'ja' : 'nein'}`,
    `Prozessorkerne: ${navigator.hardwareConcurrency ?? '–'}, Arbeitsspeicher: ${(navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? '–'} GB`,
  ].join('\n');

  async function berichtKopieren() {
    try {
      await navigator.clipboard.writeText(bericht);
      setKopiert('Kopiert.');
    } catch {
      setKopiert('Kopieren ging nicht. Bitte den Text unten markieren.');
    }
  }

  return (
    <main className="eltern-seite">
      <div className="eltern-kopf">
        <button type="button" className="knopf knopf-rund" aria-label="Zurück" onClick={onZurueck}>
          <ZurueckSymbol />
        </button>
        <h1>Geräte-Check</h1>
      </div>
      <p>
        Diese Seite zeigt, was dieses Gerät kann. Bitte einmal auf dem Tablet deiner Tochter öffnen,
        die Tests antippen und den Bericht unten an Claude schicken.
      </p>

      <div className="pruef-raster">
        <section className="pruef-karte">
          <h2>Bildschirm</h2>
          <dl>
            <dt>Spielfläche</dt>
            <dd>
              {masse.breite} × {masse.hoehe} Pixel
            </dd>
            <dt>Pixelverhältnis</dt>
            <dd>{masse.pixelVerhaeltnis}</dd>
            <dt>Bildschirm</dt>
            <dd>{masse.bildschirm}</dd>
            <dt>Ausrichtung</dt>
            <dd>{masse.ausrichtung}</dd>
          </dl>
        </section>

        <section className="pruef-karte">
          <h2>Ton</h2>
          <dl>
            <dt>Web Audio</dt>
            <dd>{audioVerfuegbar() ? 'vorhanden' : 'fehlt'}</dd>
            <dt>Test</dt>
            <dd>
              <StatusText status={tonStatus} />
            </dd>
          </dl>
          <button type="button" className="knopf knopf-klein" onClick={tonTesten}>
            Ton testen
          </button>
        </section>

        <section className="pruef-karte">
          <h2>Spielstimme</h2>
          <dl>
            <dt>Stimme</dt>
            <dd>{SPRACHVERZEICHNIS.stimme}</dd>
            <dt>Sprachdateien</dt>
            <dd>{anzahlDateien}</dd>
            <dt>Test</dt>
            <dd>
              <StatusText status={dateiStatus} />
            </dd>
          </dl>
          <button type="button" className="knopf knopf-klein" onClick={spielstimmeTesten}>
            Spielstimme testen
          </button>
        </section>

        <section className="pruef-karte">
          <h2>Browser-Stimme</h2>
          <dl>
            <dt>Sprachausgabe</dt>
            <dd>{vorlesenMoeglich() ? 'vorhanden' : 'fehlt'}</dd>
            <dt>Stimmen</dt>
            <dd>
              {stimmen.length} gesamt, {deutsche.length} deutsch
            </dd>
            <dt>Test</dt>
            <dd>
              <StatusText status={vorleseStatus} />
            </dd>
          </dl>
          {deutsche.length > 0 && (
            <ul className="stimmen-liste">
              {deutsche.map((v) => (
                <li key={v.voiceURI}>
                  {v.name} ({v.lang}
                  {v.localService ? ', offline' : ', braucht Internet'})
                </li>
              ))}
            </ul>
          )}
          <div className="pruef-zeile">
            {deutsche.length > 0 && (
              <select
                aria-label="Stimme"
                value={gewaehlteStimme?.name ?? ''}
                onChange={(e) => setStimmenName(e.target.value)}
              >
                {deutsche.map((v) => (
                  <option key={v.voiceURI} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            )}
            <label>
              Tempo{' '}
              <select
                aria-label="Tempo"
                value={tempo}
                onChange={(e) => setTempo(Number(e.target.value))}
              >
                <option value={0.75}>langsam</option>
                <option value={0.92}>normal</option>
                <option value={1.05}>flott</option>
              </select>
            </label>
          </div>
          <div className="pruef-zeile">
            <input
              aria-label="Satz zum Vorlesen"
              value={satz}
              onChange={(e) => setSatz(e.target.value)}
              style={{ flex: '1 1 240px', minHeight: 52, padding: '0 10px' }}
            />
            <button type="button" className="knopf knopf-klein" onClick={vorlesenTesten}>
              Vorlesen
            </button>
          </div>
        </section>

        <section className="pruef-karte">
          <h2>Browser</h2>
          <dl>
            <dt>Chrome</dt>
            <dd>{browser.chrome}</dd>
            <dt>Silk</dt>
            <dd>{browser.silk}</dd>
            <dt>WebView</dt>
            <dd>{browser.webview}</dd>
            <dt>Speichern</dt>
            <dd>{speicher ? 'geht' : 'geht nicht'}</dd>
            <dt>Letzter Besuch</dt>
            <dd>
              localStorage: {vorher.lokal}
              <br />
              Cookie: {vorher.cookie}
            </dd>
            <dt>Offline-fähig</dt>
            <dd>{'serviceWorker' in navigator ? 'ja' : 'nein'}</dd>
          </dl>
          <p className="pruef-hinweis">
            Browser schließen und den Geräte-Check neu öffnen. Steht beim letzten Besuch dann kein
            Zeitpunkt, vergisst der Browser alles. Dann hilft nur der Online-Speicher.
          </p>
        </section>
      </div>

      <h2>Bericht</h2>
      <div className="pruef-zeile">
        <button type="button" className="knopf knopf-klein" onClick={() => void berichtKopieren()}>
          Bericht kopieren
        </button>
        <span>{kopiert}</span>
      </div>
      <textarea className="bericht" readOnly value={bericht} aria-label="Bericht" />
    </main>
  );
}
