import type { Feld } from '../../core';

/** Kantenlänge einer Kachel in SVG-Einheiten. */
export const KACHEL = 100;
/** Wo die Räder des Roboters auf der Kachel stehen (von oben). */
export const FUSS_HOEHE = 90;
/** Der Roboter ist etwa so breit wie eine Kachel. */
export const ROBOTER_MASSSTAB = 0.42;
/** Mitte der Räder im Koordinatensystem des Roboters. */
export const ROBOTER_FUSS = { x: 102, y: 204 } as const;

export interface Pose {
  x: number;
  y: number;
  dreh?: number;
  sx?: number;
  sy?: number;
}

export function fussPunkt(feld: Feld): Pose {
  return { x: feld.x * KACHEL + KACHEL / 2, y: feld.y * KACHEL + FUSS_HOEHE };
}

export function poseTransform({ x, y, dreh = 0, sx = 1, sy = 1 }: Pose): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  return `translate(${r(x)} ${r(y)}) rotate(${r(dreh)}) scale(${r(sx)} ${r(sy)})`;
}

/** Setzt die Räder des Roboters auf den Ursprung. */
export const ROBOTER_INNEN = `translate(${-ROBOTER_FUSS.x * ROBOTER_MASSSTAB} ${
  -ROBOTER_FUSS.y * ROBOTER_MASSSTAB
}) scale(${ROBOTER_MASSSTAB})`;
