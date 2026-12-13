import { z } from 'zod';

/*
 * Der Spielstand. Läuft im Browser und auf dem Server (api/), deshalb hier
 * keine Importe außer zod.
 */

export const AKTUELLE_VERSION = 2;

const levelErgebnisSchema = z.object({
  sterne: z.union([z.literal(1), z.literal(2)]),
  besteKarten: z.number().int().min(1),
});

const roboterSchema = z.object({
  name: z.string().max(40).optional(),
  farbe: z.string().max(40),
  /** Zeitpunkt der letzten Änderung (ms). Beim Zusammenführen gewinnt der neuere Roboter. */
  geaendert: z.number().int().min(0),
});

export const spielstandSchema = z.object({
  version: z.literal(AKTUELLE_VERSION),
  level: z.record(z.string().max(20), levelErgebnisSchema),
  roboter: roboterSchema,
});

const spielstandV1Schema = z.object({
  version: z.literal(1),
  level: z.record(z.string(), levelErgebnisSchema),
  roboter: z.object({ name: z.string().optional(), farbe: z.string() }),
});

export type Spielstand = z.infer<typeof spielstandSchema>;
export type LevelErgebnis = z.infer<typeof levelErgebnisSchema>;

export function neuerSpielstand(): Spielstand {
  return { version: AKTUELLE_VERSION, level: {}, roboter: { farbe: 'minze', geaendert: 0 } };
}

/**
 * Hebt einen alten Stand Schritt für Schritt auf die aktuelle Version.
 * Neue Versionen hängen hier einen Schritt an (v1 → v2 → …).
 * Wirft, wenn der Stand nicht lesbar ist.
 */
export function migriere(roh: unknown): Spielstand {
  let stand = roh;
  if (spielstandV1Schema.safeParse(stand).success)
    stand = vonV1nachV2(spielstandV1Schema.parse(stand));
  return spielstandSchema.parse(stand);
}

/** v2 merkt sich, wann der Roboter zuletzt geändert wurde, fürs Zusammenführen. */
function vonV1nachV2(alt: z.infer<typeof spielstandV1Schema>): Spielstand {
  return { ...alt, version: 2, roboter: { ...alt.roboter, geaendert: 0 } };
}

/** Trägt ein geschafftes Level ein. Bessere Werte bleiben erhalten. */
export function ergebnisEintragen(
  stand: Spielstand,
  levelId: string,
  karten: number,
  bonus: number,
): Spielstand {
  const alt = stand.level[levelId];
  const sterne: 1 | 2 = karten <= bonus || alt?.sterne === 2 ? 2 : 1;
  const besteKarten = alt ? Math.min(alt.besteKarten, karten) : karten;
  return { ...stand, level: { ...stand.level, [levelId]: { sterne, besteKarten } } };
}

/** Ein Level ist offen, wenn es das erste ist oder das davor geschafft wurde. */
export function istFreigeschaltet(
  stand: Spielstand,
  reihenfolge: readonly string[],
  levelId: string,
): boolean {
  const i = reihenfolge.indexOf(levelId);
  if (i <= 0) return i === 0;
  return stand.level[reihenfolge[i - 1]!] !== undefined;
}

/**
 * Führt zwei Stände zusammen, etwa vom Tablet und vom Server. Es geht nie etwas verloren:
 * Je Level zählen die meisten Sterne und die wenigsten Karten. Beim Roboter gewinnt der
 * zuletzt geänderte. Ändert `b` nichts, kommt `a` selbst zurück (gleiche Referenz).
 */
export function verschmelze(a: Spielstand, b: Spielstand): Spielstand {
  let level = a.level;
  for (const [id, neu] of Object.entries(b.level)) {
    const alt = level[id];
    const sterne: 1 | 2 = alt?.sterne === 2 || neu.sterne === 2 ? 2 : 1;
    const besteKarten = alt ? Math.min(alt.besteKarten, neu.besteKarten) : neu.besteKarten;
    if (alt && alt.sterne === sterne && alt.besteKarten === besteKarten) continue;
    level = { ...level, [id]: { sterne, besteKarten } };
  }
  const roboter = b.roboter.geaendert > a.roboter.geaendert ? b.roboter : a.roboter;
  if (level === a.level && roboter === a.roboter) return a;
  return { ...a, level, roboter };
}
