/**
 * Die eingebaute Stimme des Browsers (Web Speech API).
 *
 * Nur noch Rückfallebene: Das Spiel liest mit Sprachdateien vor (siehe stimme.ts).
 * Auf dem Fire HD 10 im Kinderprofil ist die Web Speech API gesperrt.
 * Der Geräte-Check (#geraete-check) zeigt, was ein Gerät anbietet.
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

/**
 * Liest einen Text mit der Browser-Stimme vor. Bricht vorher laufendes Vorlesen ab.
 * Liefert `false`, wenn der Browser nicht vorlesen kann.
 */
export function browserVorlesen(text: string, o: VorleseOptionen = {}): Promise<boolean> {
  return new Promise((fertig) => {
    if (!vorlesenMoeglich()) {
      fertig(false);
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
    satz.onend = () => fertig(true);
    satz.onerror = () => fertig(false);
    synth.speak(satz);
  });
}

export function browserVorlesenAbbrechen(): void {
  if (vorlesenMoeglich()) window.speechSynthesis.cancel();
}
