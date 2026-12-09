/**
 * Eigene, kleine Animations-Zeitleiste. Sie schreibt Werte direkt in SVG-Attribute,
 * ohne React neu zeichnen zu lassen. Das schont den schwachen Prozessor des Fire HD 10.
 */

export type Kurve = (t: number) => number;

/** Wie CSS `cubic-bezier(x1, y1, x2, y2)`. */
export function kubischeBezier(x1: number, y1: number, x2: number, y2: number): Kurve {
  const punkt = (t: number, a: number, b: number) =>
    3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  const steigung = (t: number, a: number, b: number) =>
    3 * (1 - t) * (1 - t) * a + 6 * (1 - t) * t * (b - a) + 3 * t * t * (1 - b);

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Newton-Verfahren, bei flacher Steigung Halbierung.
    let t = x;
    for (let i = 0; i < 8; i++) {
      const fehler = punkt(t, x1, x2) - x;
      if (Math.abs(fehler) < 1e-6) return punkt(t, y1, y2);
      const s = steigung(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= fehler / s;
    }
    let unten = 0;
    let oben = 1;
    t = x;
    for (let i = 0; i < 30; i++) {
      const wert = punkt(t, x1, x2);
      if (Math.abs(wert - x) < 1e-6) break;
      if (wert < x) unten = t;
      else oben = t;
      t = (unten + oben) / 2;
    }
    return punkt(t, y1, y2);
  };
}

/** Federnd mit leichtem Überschwingen, wie in docs/stil.md. */
export const FEDERND = kubischeBezier(0.34, 1.45, 0.55, 1);
export const SANFT = kubischeBezier(0.25, 0.1, 0.25, 1);

export function zwischen(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface Laufend {
  abbrechen(): void;
}

export class Zeitleiste {
  private readonly laufend = new Set<Laufend>();

  /**
   * Ruft `schritt` mit dem Fortschritt 0…1 auf, bis die Dauer um ist.
   * Ergebnis: `true`, wenn fertig; `false`, wenn abgebrochen.
   */
  spiele(dauer: number, schritt: (t: number) => void): Promise<boolean> {
    if (dauer <= 0) {
      schritt(1);
      return Promise.resolve(true);
    }
    return new Promise((fertig) => {
      let beginn: number | null = null;
      let id = 0;
      const eintrag: Laufend = {
        abbrechen: () => {
          cancelAnimationFrame(id);
          this.laufend.delete(eintrag);
          fertig(false);
        },
      };
      const tick = (jetzt: number) => {
        beginn ??= jetzt;
        const t = Math.min(1, (jetzt - beginn) / dauer);
        schritt(t);
        if (t < 1) {
          id = requestAnimationFrame(tick);
        } else {
          this.laufend.delete(eintrag);
          fertig(true);
        }
      };
      this.laufend.add(eintrag);
      id = requestAnimationFrame(tick);
    });
  }

  /** Wartet, lässt sich aber wie eine Animation abbrechen. */
  warte(ms: number): Promise<boolean> {
    if (ms <= 0) return Promise.resolve(true);
    return new Promise((fertig) => {
      const eintrag: Laufend = {
        abbrechen: () => {
          clearTimeout(id);
          this.laufend.delete(eintrag);
          fertig(false);
        },
      };
      const id = setTimeout(() => {
        this.laufend.delete(eintrag);
        fertig(true);
      }, ms);
      this.laufend.add(eintrag);
    });
  }

  stoppeAlles(): void {
    for (const l of [...this.laufend]) l.abbrechen();
  }
}
