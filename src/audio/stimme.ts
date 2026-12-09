/**
 * Vorlese-Dienst auf der Web Speech API.
 *
 * Die Qualität hängt stark vom Gerät ab. Auf dem Fire HD 10 ist noch offen,
 * ob der Browser überhaupt eine deutsche Stimme anbietet; das zeigt der
 * Geräte-Check (#geraete-check).
 */

const BEVORZUGTE_NAMEN = /Anna|Petra|Katja|Hedda|Helena|Marlene|Vicki|Google/i;

export function vorlesenMoeglich(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  );
}

export function alleStimmen(): SpeechSynthesisVoice[] {
  return vorlesenMoeglich() ? window.speechSynthesis.getVoices() : [];
}

export function deutscheStimmen(): SpeechSynthesisVoice[] {
  return alleStimmen().filter((v) => /^de([-_]|$)/i.test(v.lang));
}

export function besteDeutscheStimme(): SpeechSynthesisVoice | null {
  const de = deutscheStimmen();
  const ausDeutschland = de.filter((v) => /^de[-_]DE/i.test(v.lang));
  return (
    ausDeutschland.find((v) => BEVORZUGTE_NAMEN.test(v.name)) ?? ausDeutschland[0] ?? de[0] ?? null
  );
}

/** Ruft `rueckruf` auf, sobald der Browser seine Stimmenliste (neu) geladen hat. */
export function beiStimmenAenderung(rueckruf: () => void): () => void {
  if (!vorlesenMoeglich()) return () => {};
  const synth = window.speechSynthesis;
  // Ältere Android-WebViews kennen addEventListener hier nicht.
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', rueckruf);
    return () => synth.removeEventListener('voiceschanged', rueckruf);
  }
  const vorher = synth.onvoiceschanged;
  synth.onvoiceschanged = rueckruf;
  return () => {
    synth.onvoiceschanged = vorher;
  };
}

export interface VorleseOptionen {
  /** `null` heißt: Standardstimme des Browsers. Weggelassen: beste deutsche Stimme. */
  stimme?: SpeechSynthesisVoice | null;
  tempo?: number;
  tonhoehe?: number;
}

/** Liest einen Text vor. Bricht vorher laufendes Vorlesen ab. */
export function vorlesen(text: string, o: VorleseOptionen = {}): Promise<void> {
  return new Promise((fertig) => {
    if (!vorlesenMoeglich()) {
      fertig();
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const satz = new SpeechSynthesisUtterance(text);
    satz.lang = 'de-DE';
    const stimme = o.stimme === undefined ? besteDeutscheStimme() : o.stimme;
    if (stimme) satz.voice = stimme;
    satz.rate = o.tempo ?? 0.92;
    satz.pitch = o.tonhoehe ?? 1.1;
    satz.onend = () => fertig();
    satz.onerror = () => fertig();
    synth.speak(satz);
  });
}

export function vorlesenAbbrechen(): void {
  if (vorlesenMoeglich()) window.speechSynthesis.cancel();
}
