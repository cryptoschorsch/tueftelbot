import { z } from 'zod';
import {
  ALLE_BEFEHLE,
  ALLE_KARTEN,
  ALLE_OBJEKTARTEN,
  WIEDERHOLE_MAX,
  WIEDERHOLE_MIN,
  type BefehlId,
  type KartenId,
  type ObjektArt,
} from '../core';

/* Zod-Schemas für Level- und Welt-Dateien. Siehe docs/architektur.md, „Level-Dateien“. */

const befehlId = z.enum(ALLE_BEFEHLE as unknown as [BefehlId, ...BefehlId[]]);
const kartenId = z.enum(ALLE_KARTEN as unknown as [KartenId, ...KartenId[]]);
const objektArt = z.enum(ALLE_OBJEKTARTEN as unknown as [ObjektArt, ...ObjektArt[]]);
const mal = z.number().int().min(WIEDERHOLE_MIN).max(WIEDERHOLE_MAX);

export const programmSchema = z.array(
  z.union([befehlId, z.strictObject({ wiederhole: mal, inhalt: z.array(befehlId).min(1) })]),
);

export const ausruestungSchema = z.strictObject({
  antrieb: z.string().optional(),
  werkzeug: z.string().optional(),
  ruecken: z.string().optional(),
  kopf: z.string().optional(),
});

const objektSchema = z.strictObject({
  art: objektArt,
  id: z.string().min(1).optional(),
  aussehen: z.string().min(1).optional(),
  hunger: z.number().int().min(1).optional(),
  an: z.boolean().optional(),
});

const zielSchema = z.discriminatedUnion('typ', [
  z.strictObject({ typ: z.literal('neben'), objekt: z.string().min(1) }),
  z.strictObject({ typ: z.literal('alleGegossen') }),
  z.strictObject({ typ: z.literal('alleSatt') }),
  z.strictObject({ typ: z.literal('alleAn') }),
]);

export const MAX_KARTENPLAETZE = 14;

export const levelSchema = z.strictObject({
  id: z.string().regex(/^\d+-\d+$/, 'Level-Id wie „1-4“'),
  titel: z.string().min(1),
  auftrag: z.string().min(1),
  raster: z.array(z.string().min(1)).min(1),
  objekte: z.record(z.string().regex(/^[A-Z]$/), objektSchema).default({}),
  ziele: z.array(zielSchema).min(1),
  ausruestung: ausruestungSchema,
  teile: z.array(z.string()).min(1).optional(),
  /** Freiwilliges Knobel-Level: Es hält den Weg in die nächste Welt nicht auf. */
  knobel: z.boolean().optional(),
  karten: z.array(kartenId).min(1).optional(),
  wiederholeMal: z.array(mal).min(1).optional(),
  kartenplaetze: z.number().int().min(1).max(MAX_KARTENPLAETZE),
  bonus: z.number().int().min(1),
  referenzloesung: z.union([
    programmSchema,
    z.strictObject({ ausruestung: ausruestungSchema, programm: programmSchema }),
  ]),
  startprogramm: programmSchema.optional(),
  erwartung: z
    .strictObject({
      loesbarMit: z.array(ausruestungSchema).optional(),
      brauchtSchleife: z.boolean().optional(),
    })
    .optional(),
});

export type LevelDatei = z.infer<typeof levelSchema>;

export const weltSchema = z.strictObject({
  nummer: z.number().int().min(1),
  name: z.string().min(1),
  level: z.array(z.string()).min(1),
});

export type WeltDatei = z.infer<typeof weltSchema>;
