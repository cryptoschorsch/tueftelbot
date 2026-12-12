import { z } from 'zod';
import rohesVerzeichnis from './sprachdateien.json';

/*
 * Vorlesen mit Sprachdateien statt Browser-Stimme: Im Kinderprofil des Fire HD 10 ist die
 * Web Speech API gesperrt. Jeder Spieltext wird deshalb vorab auf einem Mac mit der Stimme
 * „Anna (Premium)“ als MP3 erzeugt (`npm run vertonen`, siehe scripts/vertonen.ts).
 */

const verzeichnisSchema = z.object({
  /** Die macOS-Stimme, mit der die Dateien erzeugt wurden. */
  stimme: z.string(),
  /** Sprechtempo für `say -r` in Wörtern pro Minute. */
  tempo: z.number(),
  /** Text → Dateiname ohne Endung im Sprach-Ordner. */
  dateien: z.record(z.string(), z.string()),
});

export type Sprachverzeichnis = z.infer<typeof verzeichnisSchema>;

export const SPRACHVERZEICHNIS: Sprachverzeichnis = verzeichnisSchema.parse(rohesVerzeichnis);

/** Ordner der Sprachdateien unter public/ bzw. auf dem Server. */
export const SPRACH_ORDNER = 'stimme';

/** So wird ein Text im Verzeichnis nachgeschlagen: ohne doppelte Leerzeichen. */
export function sprachSchluessel(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/** Adresse der Sprachdatei zu einem Text, oder null, wenn es keine gibt. */
export function sprachDatei(text: string): string | null {
  const name = SPRACHVERZEICHNIS.dateien[sprachSchluessel(text)];
  return name ? `/${SPRACH_ORDNER}/${name}.mp3` : null;
}
