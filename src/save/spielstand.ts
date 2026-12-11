import { z } from 'zod';

export const AKTUELLE_VERSION = 1;

const levelErgebnisSchema = z.object({
  sterne: z.union([z.literal(1), z.literal(2)]),
  besteKarten: z.number().int().min(1),
});

export const spielstandSchema = z.object({
  version: z.literal(AKTUELLE_VERSION),
  level: z.record(z.string(), levelErgebnisSchema),
  roboter: z.object({
    name: z.string().optional(),
    farbe: z.string(),
  }),
});

export type Spielstand = z.infer<typeof spielstandSchema>;
export type LevelErgebnis = z.infer<typeof levelErgebnisSchema>;

export function neuerSpielstand(): Spielstand {
  return { version: AKTUELLE_VERSION, level: {}, roboter: { farbe: 'minze' } };
}

/**
 * Hebt einen alten Stand Schritt für Schritt auf die aktuelle Version.
 * Neue Versionen hängen hier einen Schritt an (v1 → v2 → …).
 * Wirft, wenn der Stand nicht lesbar ist.
 */
export function migriere(roh: unknown): Spielstand {
  const stand = roh;
  // Etappe 2: if (version === 1) stand = vonV1nachV2(stand);
  return spielstandSchema.parse(stand);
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
