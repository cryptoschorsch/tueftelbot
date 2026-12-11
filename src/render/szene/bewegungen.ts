import type { Feld } from '../../core';
import { FEDERND, SANFT, zwischen, type Zeitleiste } from '../zeitleiste';
import { fussPunkt, poseTransform, type Pose } from './masse';

/*
 * Bewegungen des Roboters auf dem Spielfeld. Jede schreibt nur das transform-Attribut
 * einer Gruppe und endet genau in der Ruhe-Pose, damit React danach nahtlos übernimmt.
 */

type Element = SVGGElement | null;

function setze(el: Element, pose: Pose) {
  el?.setAttribute('transform', poseTransform(pose));
}

const HUEPF_HOEHE = 70;
const STOSS_WEITE = 24;

export function fahre(zl: Zeitleiste, el: Element, von: Feld, nach: Feld, dauer: number) {
  const a = fussPunkt(von);
  const b = fussPunkt(nach);
  return zl.spiele(dauer, (t) => {
    const k = FEDERND(t);
    const wippen = Math.sin(Math.PI * t) * 0.05;
    setze(el, {
      x: zwischen(a.x, b.x, k),
      y: zwischen(a.y, b.y, k),
      sx: 1 + wippen,
      sy: 1 - wippen,
    });
  });
}

export function huepfe(zl: Zeitleiste, el: Element, von: Feld, nach: Feld, dauer: number) {
  const a = fussPunkt(von);
  const b = fussPunkt(nach);
  return zl.spiele(dauer, (t) => {
    const k = SANFT(t);
    const bogen = 4 * t * (1 - t);
    const streck = Math.sin(Math.PI * t) * 0.1;
    setze(el, {
      x: zwischen(a.x, b.x, k),
      y: zwischen(a.y, b.y, k) - HUEPF_HOEHE * bogen,
      sx: 1 - streck / 2,
      sy: 1 + streck,
    });
  });
}

/** Fährt kurz gegen ein Hindernis, prallt ab und wackelt verwirrt. */
export function stosse(zl: Zeitleiste, el: Element, feld: Feld, richtung: Feld, dauer: number) {
  const p = fussPunkt(feld);
  const dx = Math.sign(richtung.x - feld.x);
  const dy = Math.sign(richtung.y - feld.y);
  return zl.spiele(dauer, (t) => {
    const hin = t < 0.35 ? Math.sin((t / 0.35) * Math.PI) : 0;
    const wackel = t < 0.35 ? 0 : Math.sin(((t - 0.35) / 0.65) * Math.PI * 3) * (1 - t) * 14;
    setze(el, {
      x: p.x + dx * STOSS_WEITE * hin,
      y: p.y + dy * STOSS_WEITE * hin,
      dreh: wackel,
      sx: 1 - hin * 0.08,
      sy: 1 + hin * 0.04,
    });
  });
}

/** Schüttelt sich auf der Stelle, etwa wenn eine Aktion nichts bewirkt. */
export function wackle(zl: Zeitleiste, el: Element, feld: Feld, dauer: number) {
  const p = fussPunkt(feld);
  return zl.spiele(dauer, (t) => {
    setze(el, { ...p, dreh: Math.sin(t * Math.PI * 4) * (1 - t) * 12 });
  });
}

/** Neigt sich zum Ziel hin, etwa zum Gießen. */
export function neige(zl: Zeitleiste, el: Element, feld: Feld, ziel: Feld, dauer: number) {
  const p = fussPunkt(feld);
  const seite = ziel.x < feld.x ? -1 : 1;
  return zl.spiele(dauer, (t) => {
    const k = Math.sin(Math.PI * Math.min(1, t * 1.2));
    setze(el, { ...p, dreh: seite * 14 * k });
  });
}

/** Zwei fröhliche Hüpfer. */
export function freue(zl: Zeitleiste, el: Element, feld: Feld, dauer: number) {
  const p = fussPunkt(feld);
  return zl.spiele(dauer, (t) => {
    const hops = Math.abs(Math.sin(t * Math.PI * 2));
    setze(el, { x: p.x, y: p.y - 30 * hops, sx: 1 - hops * 0.04, sy: 1 + hops * 0.06 });
  });
}
