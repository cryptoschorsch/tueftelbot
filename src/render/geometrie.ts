/* Kleine Geometrie-Helfer für SVG-Pfade. */

/** Pfad eines fünfzackigen Sterns. */
export function sternPfad(cx: number, cy: number, r: number): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const winkel = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(cx + radius * Math.cos(winkel)).toFixed(1)} ${(cy + radius * Math.sin(winkel)).toFixed(1)}`;
  }
  return `${d}Z`;
}
