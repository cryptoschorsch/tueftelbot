import { rauschStoss, ton } from './klang';

/*
 * Die Geräusche des Spiels. Kurz, freundlich, nie schrill.
 * Fehler klingen nach „Hoppla“, nicht nach Strafe.
 */

/** Karte gelegt oder Knopf gedrückt. */
export function tippen(): void {
  ton(660, 0, 0.05, { typ: 'triangle', lautstaerke: 0.1, bis: 880 });
}

/** Karte aus dem Programm genommen. */
export function karteWeg(): void {
  ton(560, 0, 0.09, { typ: 'triangle', lautstaerke: 0.09, bis: 280 });
}

let schritte = 0;

/** Ein Schritt auf dem Feld, abwechselnd zwei Tonhöhen wie Tippelschritte. */
export function schritt(): void {
  const f = schritte++ % 2 === 0 ? 440 : 392;
  ton(f, 0, 0.07, { typ: 'sine', lautstaerke: 0.14 });
  ton(f * 1.5, 0.02, 0.05, { typ: 'sine', lautstaerke: 0.05 });
}

export function huepfer(): void {
  ton(280, 0, 0.24, { typ: 'sine', lautstaerke: 0.14, bis: 880 });
  ton(560, 0.02, 0.2, { typ: 'triangle', lautstaerke: 0.04, bis: 1400 });
}

/** Gegen ein Hindernis gefahren. */
export function boing(): void {
  ton(340, 0, 0.32, { typ: 'square', lautstaerke: 0.06, bis: 110 });
  ton(170, 0, 0.32, { typ: 'sine', lautstaerke: 0.14, bis: 70 });
}

/** Freundliches „Hmm?“, wenn etwas nicht klappt. */
export function hmm(): void {
  ton(440, 0, 0.13, { typ: 'triangle', lautstaerke: 0.09 });
  ton(370, 0.16, 0.22, { typ: 'triangle', lautstaerke: 0.09 });
}

export function wasser(): void {
  rauschStoss(0, 0.7, { frequenz: 1700, guete: 0.9, lautstaerke: 0.16 });
  [1300, 1650, 1150, 1500].forEach((f, i) =>
    ton(f, 0.1 + i * 0.13, 0.05, { typ: 'sine', lautstaerke: 0.06, bis: f * 1.4 }),
  );
}

/** Die Greifzange packt zu: ein kurzes „Plopp“ nach oben. */
export function aufheben(): void {
  ton(420, 0, 0.12, { typ: 'sine', lautstaerke: 0.14, bis: 980 });
  ton(1300, 0.1, 0.05, { typ: 'triangle', lautstaerke: 0.04 });
}

/** Der Hase knabbert die Möhre. */
export function mampf(): void {
  [0, 0.11, 0.22].forEach((t) =>
    rauschStoss(t, 0.06, { frequenz: 2600, guete: 1.4, lautstaerke: 0.14 }),
  );
  ton(784, 0.36, 0.1, { typ: 'triangle', lautstaerke: 0.07 });
  ton(1047, 0.46, 0.16, { typ: 'triangle', lautstaerke: 0.07 });
}

/** Ein Teil rastet in der Werkstatt ein. */
export function einrasten(): void {
  ton(220, 0, 0.06, { typ: 'square', lautstaerke: 0.06, bis: 160 });
  rauschStoss(0.01, 0.05, { frequenz: 3200, guete: 2, lautstaerke: 0.1 });
  ton(880, 0.07, 0.08, { typ: 'triangle', lautstaerke: 0.07 });
}

/** Kleine Fanfare für ein geschafftes Level. */
export function geschafft(): void {
  [523, 659, 784].forEach((f, i) => ton(f, i * 0.12, 0.12, { typ: 'square', lautstaerke: 0.07 }));
  [523, 659, 784, 1047].forEach((f) =>
    ton(f, 0.38, 0.55, { typ: 'triangle', lautstaerke: 0.08, ausklang: 0.3 }),
  );
}

/** Funkeln, wenn ein Stern erscheint. */
export function stern(verzoegerung = 0): void {
  [1568, 2093, 2637].forEach((f, i) =>
    ton(f, verzoegerung + i * 0.06, 0.08, { typ: 'sine', lautstaerke: 0.06 }),
  );
}
