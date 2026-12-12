import { sprachDatei } from '../content/sprachdateien';
import { browserVorlesen, browserVorlesenAbbrechen } from './browserStimme';
import { audioStarten, type AudioWege } from './kontext';

/**
 * Vorlese-Dienst des Spiels.
 *
 * Jeder Spieltext liegt als MP3 vor (public/stimme, erzeugt mit `npm run vertonen`) und wird
 * über den gemeinsamen Audio-Kontext abgespielt. So klingt die Stimme auf jedem Gerät gleich,
 * auch auf dem Fire HD 10, wo die Web Speech API gesperrt ist. Fehlt zu einem Text die Datei,
 * springt die Browser-Stimme ein, falls es eine gibt.
 */

/** Wie ein Text vorgelesen wurde. */
export type Vorgelesen = 'datei' | 'browser' | 'stumm' | 'abgebrochen';

/** Zählt Vorlese-Aufträge. Ein neuer Auftrag macht alle älteren ungültig. */
let auftrag = 0;
let quelle: AudioBufferSourceNode | null = null;
const puffer = new Map<string, Promise<AudioBuffer | null>>();

function dekodiere(kontext: BaseAudioContext, daten: ArrayBuffer): Promise<AudioBuffer> {
  // Die Rückruf-Form läuft auch in älteren Android-WebViews.
  return new Promise((ok, fehler) => {
    void kontext.decodeAudioData(daten, ok, fehler);
  });
}

function lade(kontext: BaseAudioContext, adresse: string): Promise<AudioBuffer | null> {
  let geladen = puffer.get(adresse);
  if (!geladen) {
    geladen = fetch(adresse)
      .then((antwort) => {
        if (!antwort.ok) throw new Error(`${adresse}: ${antwort.status}`);
        return antwort.arrayBuffer();
      })
      .then((daten) => dekodiere(kontext, daten))
      .catch(() => {
        // Beim nächsten Mal neu versuchen, etwa nach einem kurzen Netz-Aussetzer.
        puffer.delete(adresse);
        return null;
      });
    puffer.set(adresse, geladen);
  }
  return geladen;
}

function spiele(wege: AudioWege, daten: AudioBuffer): Promise<void> {
  return new Promise((fertig) => {
    const q = wege.kontext.createBufferSource();
    q.buffer = daten;
    q.connect(wege.sprache);
    let vorbei = false;
    const ende = () => {
      if (vorbei) return;
      vorbei = true;
      window.clearTimeout(notfall);
      q.disconnect();
      if (quelle === q) quelle = null;
      fertig();
    };
    // Falls `ended` ausbleibt (etwa bei schlafendem Kontext), nicht ewig warten.
    const notfall = window.setTimeout(ende, (daten.duration + 1.5) * 1000);
    q.onended = ende;
    quelle = q;
    q.start();
  });
}

/**
 * Liest einen Text vor, bei einer Liste die Sätze nacheinander. Bricht vorher laufendes
 * Vorlesen ab. Aus einem Tipp heraus aufrufen, damit der Ton starten darf.
 */
export async function vorlesen(text: string | readonly string[]): Promise<Vorgelesen> {
  vorlesenAbbrechen();
  const meinAuftrag = auftrag;
  const saetze = typeof text === 'string' ? [text] : text;
  let ergebnis: Vorgelesen = 'stumm';

  for (const satz of saetze) {
    const adresse = sprachDatei(satz);
    // audioStarten läuft für den ersten Satz noch synchron im Tipp, so darf der Ton starten.
    const wege = adresse ? audioStarten() : null;
    const daten = adresse && wege ? await lade(wege.kontext, adresse) : null;
    if (meinAuftrag !== auftrag) return 'abgebrochen';

    if (wege && daten) {
      await spiele(wege, daten);
      ergebnis = 'datei';
    } else {
      if (!adresse && import.meta.env.DEV) {
        console.warn(`Keine Sprachdatei für „${satz}“. Bitte \`npm run vertonen\` ausführen.`);
      }
      if ((await browserVorlesen(satz)) && ergebnis === 'stumm') ergebnis = 'browser';
    }
    if (meinAuftrag !== auftrag) return 'abgebrochen';
  }
  return ergebnis;
}

export function vorlesenAbbrechen(): void {
  auftrag += 1;
  if (quelle) {
    try {
      quelle.stop();
    } catch {
      // Schon zu Ende: nichts zu tun.
    }
    quelle = null;
  }
  browserVorlesenAbbrechen();
}
