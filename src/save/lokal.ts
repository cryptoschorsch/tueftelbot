import { istBildercode, type Bildercode } from './bildercode';
import { migriere, neuerSpielstand, type Spielstand } from './spielstand';

export interface SaveService {
  lade(): Spielstand;
  speichere(stand: Spielstand): void;
}

/** Das Nötigste von localStorage, damit Tests einen Ersatz geben können. */
export type Speicher = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const SCHLUESSEL = 'tueftelbot.spielstand';
export const SICHERUNG = 'tueftelbot.spielstand.sicherung';
/** Zu welchem Bildercode der lokale Stand gehört. Fehlt er, gehört der Stand noch niemandem. */
export const CODE_SCHLUESSEL = 'tueftelbot.bildercode';

/**
 * Speichert im Browser. Nie Fortschritt verlieren: Ist ein Stand kaputt,
 * bleibt der Rohtext unter SICHERUNG erhalten, bevor ein neuer Stand beginnt.
 * Fehlt der Speicher ganz (privater Modus), läuft das Spiel trotzdem.
 */
export class LokalerSaveService implements SaveService {
  private readonly speicher: Speicher | null;

  constructor(speicher?: Speicher | null) {
    this.speicher = speicher === undefined ? standardSpeicher() : speicher;
  }

  lade(): Spielstand {
    const roh = this.lies(SCHLUESSEL);
    if (roh === null) return neuerSpielstand();
    try {
      return migriere(JSON.parse(roh));
    } catch {
      this.schreib(SICHERUNG, roh);
      return neuerSpielstand();
    }
  }

  speichere(stand: Spielstand): void {
    this.schreib(SCHLUESSEL, JSON.stringify(stand));
  }

  /** Der Bildercode, zu dem der lokale Stand gehört, falls das Gerät ihn behalten hat. */
  ladeCode(): Bildercode | null {
    const code = this.lies(CODE_SCHLUESSEL);
    return istBildercode(code) ? code : null;
  }

  speichereCode(code: Bildercode | null): void {
    if (code) {
      this.schreib(CODE_SCHLUESSEL, code);
      return;
    }
    try {
      this.speicher?.removeItem(CODE_SCHLUESSEL);
    } catch {
      // Wie beim Schreiben: Ohne Speicher läuft das Spiel trotzdem.
    }
  }

  private lies(schluessel: string): string | null {
    try {
      return this.speicher?.getItem(schluessel) ?? null;
    } catch {
      return null;
    }
  }

  private schreib(schluessel: string, wert: string): void {
    try {
      this.speicher?.setItem(schluessel, wert);
    } catch {
      // Speicher voll oder gesperrt: Das Spiel läuft weiter, nur ohne Sichern.
    }
  }
}

function standardSpeicher(): Speicher | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
