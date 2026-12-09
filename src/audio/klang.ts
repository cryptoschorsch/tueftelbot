import { audioStarten } from './kontext';

/*
 * Kleine Bausteine für Klänge, alles aus Oszillatoren erzeugt.
 * Der volle Synthesizer mit Rauschen und Filtern folgt in Etappe 3.
 */

export interface TonOptionen {
  typ?: OscillatorType;
  lautstaerke?: number;
  /** Zielfrequenz für ein Gleiten während des Tons. */
  bis?: number;
  anschlag?: number;
  ausklang?: number;
}

/** Spielt einen Ton auf dem Effekt-Weg. `start` ist Sekunden ab jetzt. */
export function ton(frequenz: number, start: number, dauer: number, o: TonOptionen = {}): void {
  const audio = audioStarten();
  if (!audio) return;
  const { kontext, effekte } = audio;
  const { typ = 'square', lautstaerke = 0.12, bis, anschlag = 0.005, ausklang = 0.08 } = o;
  const t = kontext.currentTime + start;
  const osc = kontext.createOscillator();
  const huelle = kontext.createGain();
  osc.type = typ;
  osc.frequency.setValueAtTime(frequenz, t);
  if (bis) osc.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  huelle.gain.setValueAtTime(0.0001, t);
  huelle.gain.exponentialRampToValueAtTime(lautstaerke, t + anschlag);
  huelle.gain.setValueAtTime(lautstaerke, t + Math.max(anschlag, dauer * 0.6));
  huelle.gain.exponentialRampToValueAtTime(0.0001, t + dauer + ausklang);
  osc.connect(huelle);
  huelle.connect(effekte);
  osc.start(t);
  osc.stop(t + dauer + ausklang + 0.03);
}

/** Kurze, freundliche Tonfolge zum Prüfen, ob Ton ankommt. */
export function testmelodie(): void {
  [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.11, 0.13, { lautstaerke: 0.09 }));
  ton(1047, 0.44, 0.5, { typ: 'triangle', lautstaerke: 0.14 });
}

let rauschPuffer: { kontext: BaseAudioContext; puffer: AudioBuffer } | null = null;

function rauschen(kontext: BaseAudioContext): AudioBuffer {
  if (rauschPuffer?.kontext !== kontext) {
    const laenge = Math.floor(kontext.sampleRate * 0.8);
    const puffer = kontext.createBuffer(1, laenge, kontext.sampleRate);
    const daten = puffer.getChannelData(0);
    for (let i = 0; i < laenge; i++) daten[i] = Math.random() * 2 - 1;
    rauschPuffer = { kontext, puffer };
  }
  return rauschPuffer.puffer;
}

export interface RauschOptionen {
  /** Mittenfrequenz des Bandpasses. */
  frequenz?: number;
  guete?: number;
  lautstaerke?: number;
}

/** Gefiltertes Rauschen, etwa für Wasser oder Wind. */
export function rauschStoss(start: number, dauer: number, o: RauschOptionen = {}): void {
  const audio = audioStarten();
  if (!audio) return;
  const { kontext, effekte } = audio;
  const { frequenz = 1500, guete = 1.2, lautstaerke = 0.2 } = o;
  const t = kontext.currentTime + start;
  const quelle = kontext.createBufferSource();
  quelle.buffer = rauschen(kontext);
  const filter = kontext.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequenz;
  filter.Q.value = guete;
  const huelle = kontext.createGain();
  huelle.gain.setValueAtTime(0.0001, t);
  huelle.gain.exponentialRampToValueAtTime(lautstaerke, t + 0.06);
  huelle.gain.setValueAtTime(lautstaerke, t + dauer * 0.6);
  huelle.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  quelle.connect(filter);
  filter.connect(huelle);
  huelle.connect(effekte);
  quelle.start(t);
  quelle.stop(t + dauer + 0.05);
}
