/**
 * Erzeugt für jeden Spieltext eine Sprachdatei (MP3) mit einer macOS-Stimme.
 *
 *   npm run vertonen
 *
 * Läuft nur auf einem Mac mit installierter Stimme „Anna (Premium)“
 * (Systemeinstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen verwalten)
 * und mit `lame` (brew install lame).
 *
 * Schon vorhandene Dateien bleiben unverändert. Dateien zu Texten, die es nicht mehr gibt,
 * werden gelöscht. Danach die Dateien in public/stimme und src/content/sprachdateien.json
 * committen.
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readdir, rm, unlink, writeFile } from 'node:fs/promises';
import { platform, tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { mitVite } from './vite-laden.ts';

const STIMME = 'Anna (Premium)';
/** Wörter pro Minute. Etwas langsamer als normal, für eine Erstklässlerin. */
const TEMPO = 165;
/** MP3 in Mono mit 48 kbit/s: gut verständlich, etwa 6 KB pro Sekunde. */
const LAME_OPTIONEN = ['--quiet', '-m', 'm', '-b', '48', '-q', '2'];
/**
 * Aussprache-Hilfen, falls Anna ein Wort falsch betont: Wort im Text → gesprochene Form.
 * Beispiel: `{ Tüftelbot: 'Tüftel-Bot' }`. Eine Änderung hier erzeugt die Datei neu.
 */
const AUSSPRACHE: Record<string, string> = {};

const WURZEL = path.resolve(import.meta.dirname, '..');
const ORDNER = path.join(WURZEL, 'public', 'stimme');
const VERZEICHNIS = path.join(WURZEL, 'src', 'content', 'sprachdateien.json');

const ausfuehren = promisify(execFile);

function gesprochen(text: string): string {
  let ergebnis = text;
  for (const [wort, aussprache] of Object.entries(AUSSPRACHE)) {
    ergebnis = ergebnis.replace(new RegExp(`(?<![\\p{L}])${wort}(?![\\p{L}])`, 'gu'), aussprache);
  }
  return ergebnis;
}

/** Der Dateiname hängt an Stimme, Tempo und gesprochenem Text: ändert sich etwas, gibt es eine neue Datei. */
function dateiName(text: string): string {
  return createHash('sha1')
    .update(`${STIMME}|${TEMPO}|${gesprochen(text)}`)
    .digest('hex')
    .slice(0, 12);
}

async function pruefeWerkzeuge(): Promise<void> {
  if (platform() !== 'darwin') {
    throw new Error('Vertonen geht nur auf einem Mac (Befehl `say`).');
  }
  const { stdout } = await ausfuehren('say', ['-v', '?']);
  if (!stdout.split('\n').some((zeile) => zeile.startsWith(`${STIMME} `))) {
    throw new Error(
      `Die Stimme „${STIMME}“ fehlt. Installieren unter Systemeinstellungen → Bedienungshilfen → ` +
        'Gesprochene Inhalte → Systemstimme → Stimmen verwalten.',
    );
  }
  try {
    await ausfuehren('lame', ['--version']);
  } catch {
    throw new Error('`lame` fehlt. Installieren mit: brew install lame');
  }
}

async function vertone(text: string, ziel: string, arbeitsordner: string): Promise<void> {
  const basis = path.join(arbeitsordner, path.basename(ziel, '.mp3'));
  await writeFile(`${basis}.txt`, gesprochen(text), 'utf8');
  await ausfuehren('say', [
    '-v',
    STIMME,
    '-r',
    String(TEMPO),
    '-f',
    `${basis}.txt`,
    '-o',
    `${basis}.aiff`,
  ]);
  await ausfuehren('lame', [...LAME_OPTIONEN, `${basis}.aiff`, `${basis}.mp3`]);
  // Erst die fertige Datei kopieren, damit ein Abbruch keine halbe Datei hinterlässt.
  await copyFile(`${basis}.mp3`, ziel);
}

/** Führt die Aufgaben mit begrenzter Parallelität aus. */
async function nacheinander<T>(
  liste: readonly T[],
  gleichzeitig: number,
  aufgabe: (x: T) => Promise<void>,
) {
  let naechste = 0;
  const arbeiter = Array.from({ length: gleichzeitig }, async () => {
    while (naechste < liste.length) {
      const eintrag = liste[naechste++] as T;
      await aufgabe(eintrag);
    }
  });
  await Promise.all(arbeiter);
}

async function main(): Promise<void> {
  await pruefeWerkzeuge();
  const texte = await mitVite(async (lade) => {
    const modul = await lade('/src/content/vorlesetexte.ts');
    return (modul.vorlesetexte as () => string[])();
  });

  const dateien: Record<string, string> = {};
  for (const text of texte) dateien[text] = dateiName(text);

  await mkdir(ORDNER, { recursive: true });
  const fehlend = texte.filter((t) => !existsSync(path.join(ORDNER, `${dateien[t]}.mp3`)));
  const arbeitsordner = await mkdtemp(path.join(tmpdir(), 'tueftelbot-vertonen-'));
  try {
    let fertig = 0;
    await nacheinander(fehlend, 4, async (text) => {
      await vertone(text, path.join(ORDNER, `${dateien[text]}.mp3`), arbeitsordner);
      fertig += 1;
      console.log(`  ${fertig}/${fehlend.length}  ${text}`);
    });
  } finally {
    await rm(arbeitsordner, { recursive: true, force: true });
  }

  const gebraucht = new Set(Object.values(dateien).map((n) => `${n}.mp3`));
  const verwaist = (await readdir(ORDNER)).filter((n) => n.endsWith('.mp3') && !gebraucht.has(n));
  for (const name of verwaist) await unlink(path.join(ORDNER, name));

  const verzeichnis = { stimme: STIMME, tempo: TEMPO, dateien };
  await writeFile(VERZEICHNIS, `${JSON.stringify(verzeichnis, null, 2)}\n`, 'utf8');

  console.log(
    `Fertig: ${texte.length} Texte, ${fehlend.length} neu vertont, ${verwaist.length} alte Dateien entfernt.`,
  );
}

main().catch((fehler: unknown) => {
  console.error(fehler instanceof Error ? fehler.message : fehler);
  process.exitCode = 1;
});
