import { nachbarn, verschiebe, type Feld, type Richtung } from './geometrie';
import { HUEPF_RICHTUNG, istBewegung, istHuepfen, type BefehlId } from './karten';
import type { GeladenesLevel } from './level';
import type { Roboterfaehigkeiten } from './teile';
import { feldIndex, gelaendeAn, imRaster, type ObjektArt } from './welt';
import { aendereObjekt, type ObjektZustand, type Zustand } from './zustand';

/** Warum der Roboter stehen bleibt. Die Texte dazu stehen in den Inhalten. */
export type StoppGrund =
  | 'rand'
  | 'stein'
  | 'hecke'
  | 'wasser'
  | 'matsch'
  | 'objekt'
  | 'nichtsZuGiessen'
  | 'nichtsZumAufheben'
  | 'haendeVoll'
  | 'nichtsInDerHand'
  | 'keinHungrigerHase'
  | 'nichtsZumLeuchten'
  | 'karteBrauchtTeil';

export type Wirkung = 'gegossen' | 'aufgehoben' | 'abgelegt' | 'angezuendet';

export type Schrittergebnis =
  | {
      readonly ok: true;
      readonly zustand: Zustand;
      readonly folge:
        | {
            readonly art: 'bewegt';
            readonly von: Feld;
            readonly nach: Feld;
            readonly sprung: boolean;
          }
        | {
            readonly art: 'gewirkt';
            readonly wirkung: Wirkung;
            readonly objekte: readonly number[];
          };
    }
  | {
      readonly ok: false;
      readonly grund: StoppGrund;
      /** Objekt, das im Weg steht. */
      readonly objekt?: number;
      /** Feld, an dem es nicht weiterging. */
      readonly bei?: Feld;
    };

type Stopp = Extract<Schrittergebnis, { ok: false }>;

/** Index des Objekts auf einem Feld, falls dort eines steht und nicht weg ist. */
export function objektAuf(level: GeladenesLevel, zustand: Zustand, feld: Feld): number | undefined {
  if (!imRaster(level.welt, feld)) return undefined;
  const index = level.objektAnFeld.get(feldIndex(level.welt, feld));
  if (index === undefined || zustand.objekte[index]?.weg) return undefined;
  return index;
}

/** Kann der Roboter auf diesem Feld stehen? Gibt sonst den Grund zurück. */
function befahrbar(
  level: GeladenesLevel,
  zustand: Zustand,
  faehigkeiten: Roboterfaehigkeiten,
  feld: Feld,
): Stopp | null {
  if (!imRaster(level.welt, feld)) return { ok: false, grund: 'rand', bei: feld };
  const gelaende = gelaendeAn(level.welt, feld);
  if (!faehigkeiten.befahrbar.has(gelaende)) {
    // Gras ist immer befahrbar, also bleibt hier nur ein Hindernis-Gelände übrig.
    return { ok: false, grund: gelaende as Exclude<typeof gelaende, 'gras'>, bei: feld };
  }
  const objekt = objektAuf(level, zustand, feld);
  if (objekt !== undefined) return { ok: false, grund: 'objekt', objekt, bei: feld };
  return null;
}

function bewege(
  level: GeladenesLevel,
  zustand: Zustand,
  faehigkeiten: Roboterfaehigkeiten,
  richtung: Richtung,
  sprung: boolean,
): Schrittergebnis {
  const von = zustand.roboter;
  if (sprung) {
    // Das übersprungene Feld darf alles sein, muss aber im Raster liegen.
    const mitte = verschiebe(von, richtung);
    if (!imRaster(level.welt, mitte)) return { ok: false, grund: 'rand', bei: mitte };
  }
  const nach = verschiebe(von, richtung, sprung ? 2 : 1);
  const hindernis = befahrbar(level, zustand, faehigkeiten, nach);
  if (hindernis) return hindernis;
  return {
    ok: true,
    zustand: { ...zustand, roboter: nach },
    folge: { art: 'bewegt', von, nach, sprung },
  };
}

/** Objekte der Art auf den Nachbarfeldern, in der Reihenfolge hoch, rechts, runter, links. */
function nachbarObjekte(
  level: GeladenesLevel,
  zustand: Zustand,
  art: ObjektArt,
  passt: (o: ObjektZustand) => boolean,
): number[] {
  const treffer: number[] = [];
  for (const feld of nachbarn(zustand.roboter)) {
    const i = objektAuf(level, zustand, feld);
    const o = i === undefined ? undefined : zustand.objekte[i];
    if (i !== undefined && o && level.objekte[i]?.art === art && passt(o)) treffer.push(i);
  }
  return treffer;
}

function wirke(
  zustand: Zustand,
  wirkung: Wirkung,
  objekte: readonly ObjektZustand[],
  betroffen: number[],
  traegt = zustand.traegt,
): Schrittergebnis {
  return {
    ok: true,
    zustand: { ...zustand, objekte, traegt },
    folge: { art: 'gewirkt', wirkung, objekte: betroffen },
  };
}

/**
 * Führt einen einzelnen Befehl aus. Reine Funktion: gleiche Eingabe, gleiches Ergebnis.
 * Interpreter und Löser nutzen beide genau diese Funktion.
 */
export function schritt(
  level: GeladenesLevel,
  zustand: Zustand,
  faehigkeiten: Roboterfaehigkeiten,
  befehl: BefehlId,
): Schrittergebnis {
  if (!faehigkeiten.karten.has(befehl)) return { ok: false, grund: 'karteBrauchtTeil' };

  if (istBewegung(befehl)) return bewege(level, zustand, faehigkeiten, befehl, false);
  if (istHuepfen(befehl)) return bewege(level, zustand, faehigkeiten, HUEPF_RICHTUNG[befehl], true);

  switch (befehl) {
    case 'giessen': {
      const blumen = nachbarObjekte(level, zustand, 'blume', (o) => !o.gegossen);
      if (blumen.length === 0) return { ok: false, grund: 'nichtsZuGiessen' };
      const objekte = zustand.objekte.map((o, i) =>
        blumen.includes(i) ? { ...o, gegossen: true } : o,
      );
      return wirke(zustand, 'gegossen', objekte, blumen);
    }
    case 'aufheben': {
      const [moehre] = nachbarObjekte(level, zustand, 'moehre', () => true);
      if (moehre === undefined) return { ok: false, grund: 'nichtsZumAufheben' };
      if (zustand.traegt >= faehigkeiten.tragkraft) return { ok: false, grund: 'haendeVoll' };
      return wirke(
        zustand,
        'aufgehoben',
        aendereObjekt(zustand, moehre, { weg: true }),
        [moehre],
        zustand.traegt + 1,
      );
    }
    case 'ablegen': {
      if (zustand.traegt === 0) return { ok: false, grund: 'nichtsInDerHand' };
      const [bau] = nachbarObjekte(level, zustand, 'hasenbau', (o) => o.hunger > 0);
      if (bau === undefined) return { ok: false, grund: 'keinHungrigerHase' };
      const hunger = (zustand.objekte[bau]?.hunger ?? 1) - 1;
      return wirke(
        zustand,
        'abgelegt',
        aendereObjekt(zustand, bau, { hunger }),
        [bau],
        zustand.traegt - 1,
      );
    }
    case 'leuchten': {
      const laternen = nachbarObjekte(level, zustand, 'laterne', (o) => !o.an);
      if (laternen.length === 0) return { ok: false, grund: 'nichtsZumLeuchten' };
      const objekte = zustand.objekte.map((o, i) =>
        laternen.includes(i) ? { ...o, an: true } : o,
      );
      return wirke(zustand, 'angezuendet', objekte, laternen);
    }
  }
}
