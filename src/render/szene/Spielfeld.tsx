import type { Ref } from 'react';
import {
  imRaster,
  type Feld,
  type GeladenesLevel,
  type ObjektStart,
  type Zustand,
} from '../../core';
import { FARBE } from '../farben';
import {
  Blume,
  FehlerRahmen,
  GrasKachel,
  Hasenbau,
  Hecke,
  Kiste,
  Matsch,
  MoehreImBeet,
  Pilz,
  Stein,
  Tropfen,
  WasserKachel,
} from '../sprites/Garten';
import { Roboter, type RoboterAussehen } from '../sprites/Roboter';
import { KACHEL, ROBOTER_INNEN, fussPunkt, poseTransform } from './masse';

export interface SpielfeldProps {
  level: GeladenesLevel;
  zustand: Zustand;
  roboter: RoboterAussehen;
  /** Die Gruppe, die die Zeitleiste bewegt. */
  roboterRef?: Ref<SVGGElement>;
  /** Neuer Wert setzt den Roboter hart zurück (nach Neustart mitten in einer Bewegung). */
  roboterSchluessel?: number;
  markiert?: Feld | null;
  wasser?: { felder: readonly Feld[]; nr: number } | null;
  beschreibung: string;
}

function Objekt({
  objekt,
  durstig,
  hunger,
}: {
  objekt: ObjektStart;
  durstig: boolean;
  hunger: number;
}) {
  const aussehen = objekt.aussehen ?? objekt.art;
  switch (aussehen) {
    case 'blume':
      return <Blume durstig={durstig} />;
    case 'pilz':
      return <Pilz />;
    case 'moehre':
      return <MoehreImBeet />;
    case 'hasenbau':
      return <Hasenbau hunger={hunger} />;
    default:
      return <Kiste />;
  }
}

function bei(feld: Feld) {
  return `translate(${feld.x * KACHEL} ${feld.y * KACHEL})`;
}

const RAND = 14;

/** Das Spielfeld als SVG. Skaliert mit seinem Behälter. */
export function Spielfeld({
  level,
  zustand,
  roboter,
  roboterRef,
  roboterSchluessel = 0,
  markiert,
  wasser,
  beschreibung,
}: SpielfeldProps) {
  const { welt } = level;
  // Blumen sehen nur durstig aus, wenn das Level Gießen verlangt.
  const durstZeigen = level.ziele.some((z) => z.typ === 'alleGegossen');
  const breite = welt.breite * KACHEL;
  const hoehe = welt.hoehe * KACHEL;

  return (
    <svg
      viewBox={`${-RAND} ${-RAND} ${breite + 2 * RAND} ${hoehe + 2 * RAND}`}
      role="img"
      aria-label={beschreibung}
    >
      <rect
        x={-RAND / 2}
        y={-RAND / 2}
        width={breite + RAND}
        height={hoehe + RAND}
        rx={22}
        fill="#7DBE68"
        stroke={FARBE.tinte}
        strokeWidth={4}
      />
      {welt.gelaende.map((gelaende, i) => {
        const feld = { x: i % welt.breite, y: Math.floor(i / welt.breite) };
        const hell = (feld.x + feld.y) % 2 === 0;
        return (
          <g key={i} transform={bei(feld)}>
            {gelaende === 'wasser' ? <WasserKachel /> : <GrasKachel hell={hell} />}
            {gelaende === 'stein' && <Stein />}
            {gelaende === 'hecke' && <Hecke />}
            {gelaende === 'matsch' && <Matsch />}
          </g>
        );
      })}
      <ellipse
        cx={welt.start.x * KACHEL + KACHEL / 2}
        cy={welt.start.y * KACHEL + KACHEL - 16}
        rx={30}
        ry={8}
        fill="#fff"
        opacity={0.45}
      />
      {level.objekte.map((objekt, i) => {
        const z = zustand.objekte[i];
        if (!z || z.weg) return null;
        return (
          <g key={i} transform={bei(objekt.feld)}>
            <Objekt objekt={objekt} durstig={durstZeigen && !z.gegossen} hunger={z.hunger} />
          </g>
        );
      })}
      {markiert && imRaster(welt, markiert) && (
        <g transform={bei(markiert)}>
          <FehlerRahmen />
        </g>
      )}
      <g
        key={roboterSchluessel}
        ref={roboterRef}
        transform={poseTransform(fussPunkt(zustand.roboter))}
      >
        <ellipse cx={0} cy={2} rx={34} ry={7} fill={FARBE.tinte} opacity={0.15} />
        <g transform={ROBOTER_INNEN}>
          <Roboter {...roboter} traegt={zustand.traegt > 0} />
        </g>
      </g>
      {wasser?.felder.map((feld) => (
        <g key={`${wasser.nr}-${feld.x}-${feld.y}`} transform={bei(feld)}>
          <Tropfen />
        </g>
      ))}
    </svg>
  );
}
