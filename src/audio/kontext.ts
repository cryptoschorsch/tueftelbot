/**
 * Gemeinsamer Audio-Kontext mit getrennten Reglern für Effekte, Musik und Sprache.
 *
 * Browser (iPad, Silk auf dem Fire) erlauben Ton erst nach einem Tipp.
 * Deshalb wird der Kontext erst in `audioStarten()` angelegt, das aus einem
 * Klick-Handler heraus aufgerufen werden muss.
 */

export interface AudioWege {
  kontext: AudioContext;
  effekte: GainNode;
  musik: GainNode;
  sprache: GainNode;
}

let wege: AudioWege | null = null;

type AudioContextKlasse = typeof AudioContext;

function audioKlasse(): AudioContextKlasse | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as {
    AudioContext?: AudioContextKlasse;
    webkitAudioContext?: AudioContextKlasse;
  };
  return w.AudioContext ?? w.webkitAudioContext;
}

export function audioVerfuegbar(): boolean {
  return audioKlasse() !== undefined;
}

/** Legt den Kontext an bzw. weckt ihn auf. Nur aus einem Tipp heraus aufrufen. */
export function audioStarten(): AudioWege | null {
  if (!wege) {
    const Klasse = audioKlasse();
    if (!Klasse) return null;
    const kontext = new Klasse();
    const haupt = kontext.createGain();
    haupt.gain.value = 0.8;
    haupt.connect(kontext.destination);
    const effekte = kontext.createGain();
    effekte.gain.value = 0.9;
    effekte.connect(haupt);
    const musik = kontext.createGain();
    musik.gain.value = 0.35;
    musik.connect(haupt);
    const sprache = kontext.createGain();
    sprache.gain.value = 1;
    sprache.connect(haupt);
    wege = { kontext, effekte, musik, sprache };
  }
  if (wege.kontext.state === 'suspended') void wege.kontext.resume();
  return wege;
}

/** Der Kontext, falls er schon gestartet wurde. Startet ihn nicht. */
export function audioWege(): AudioWege | null {
  return wege;
}
