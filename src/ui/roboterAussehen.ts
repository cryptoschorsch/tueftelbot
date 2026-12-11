import type { Ausruestung } from '../core';
import { KOERPERFARBEN, type Koerperfarbe } from '../render/farben';
import type {
  AntriebAussehen,
  KopfAussehen,
  RoboterAussehen,
  RueckenAussehen,
  WerkzeugAussehen,
} from '../render/sprites/Roboter';

const ANTRIEBE: readonly AntriebAussehen[] = ['raeder', 'ketten', 'federn'];
const WERKZEUGE: readonly WerkzeugAussehen[] = ['giesskanne', 'greifzange', 'schaufel', 'magnet'];
const RUECKEN: readonly RueckenAussehen[] = ['fluegel', 'laterne', 'rucksack'];
const KOEPFE: readonly KopfAussehen[] = ['farbauge'];

function waehle<T extends string>(wert: string | undefined, erlaubt: readonly T[], sonst: T): T {
  return erlaubt.find((e) => e === wert) ?? sonst;
}

function istKoerperfarbe(farbe: string): farbe is Koerperfarbe {
  return farbe in KOERPERFARBEN;
}

/** Wie der Roboter mit dieser Ausrüstung aussieht. Teile-Ids sind zugleich Bildnamen. */
export function roboterAussehen(ausruestung: Ausruestung, farbe: string): RoboterAussehen {
  return {
    antrieb: waehle(ausruestung.antrieb, ANTRIEBE, 'raeder'),
    werkzeug: waehle(ausruestung.werkzeug, WERKZEUGE, 'keins'),
    ruecken: waehle(ausruestung.ruecken, RUECKEN, 'keins'),
    kopf: waehle(ausruestung.kopf, KOEPFE, 'keins'),
    farbe: istKoerperfarbe(farbe) ? farbe : 'minze',
  };
}
