import type { BildId } from '../../save/bildercode';
import { FARBE, KONTUR, KONTUR_DUENN, TINTE } from '../farben';
import { BluehendeBlume, Pilz } from './Garten';
import { Stern } from './Symbole';

/*
 * Die neun Bilder des Bildercodes, je in viewBox 0 0 100 100.
 * Gut unterscheidbar in Form und Farbe, damit sie auch klein erkennbar sind.
 */

function Sonne() {
  const strahlen = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g>
      {strahlen.map((w) => (
        <path
          key={w}
          d="M50 8 L56 22 H44 Z"
          transform={`rotate(${w} 50 50)`}
          fill={FARBE.sonne}
          {...KONTUR_DUENN}
        />
      ))}
      <circle cx={50} cy={50} r={24} fill={FARBE.sonne} {...KONTUR} />
      <circle cx={42} cy={47} r={3} fill={TINTE} />
      <circle cx={58} cy={47} r={3} fill={TINTE} />
      <path
        d="M42 57 Q50 64 58 57"
        stroke={TINTE}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Herz() {
  return (
    <path
      d="M50 84 C20 64 12 46 18 32 C24 18 42 16 50 32 C58 16 76 18 82 32 C88 46 80 64 50 84 Z"
      fill={FARBE.bluete}
      {...KONTUR}
    />
  );
}

function Mond() {
  return (
    <g>
      <path d="M62 14 A36 36 0 1 0 84 70 A30 30 0 1 1 62 14 Z" fill="#FFE48A" {...KONTUR} />
      <circle cx={44} cy={52} r={3} fill={TINTE} />
    </g>
  );
}

export function Moehre() {
  return (
    <g>
      <path
        d="M50 30 Q40 14 30 12 M50 30 Q50 12 54 6 M50 30 Q62 14 72 14"
        stroke="#4FA85A"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M36 32 Q50 24 64 32 L52 90 Q50 94 48 90 Z" fill="#FF9A3C" {...KONTUR} />
      <path
        d="M42 46 H50 M46 60 H54 M46 74 H52"
        stroke={TINTE}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </g>
  );
}

function Wassertropfen() {
  return (
    <g>
      <path
        d="M50 10 C64 32 78 48 78 64 A28 28 0 0 1 22 64 C22 48 36 32 50 10 Z"
        fill={FARBE.tau}
        {...KONTUR}
      />
      <path
        d="M36 62 Q36 74 46 78"
        stroke="#fff"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Apfel() {
  return (
    <g>
      <path
        d="M50 28 Q50 16 56 10"
        stroke="#7A4E2D"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M54 22 Q66 10 76 18 Q66 28 54 22 Z" fill="#6CC070" {...KONTUR_DUENN} />
      <path
        d="M50 30 C34 20 14 30 16 54 C18 76 34 90 50 84 C66 90 82 76 84 54 C86 30 66 20 50 30 Z"
        fill={FARBE.fehler}
        {...KONTUR}
      />
      <path
        d="M30 46 Q28 56 32 64"
        stroke="#fff"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        opacity={0.7}
      />
    </g>
  );
}

/** Ein Bild des Bildercodes als SVG-Gruppe. */
export function BildInhalt({ id }: { id: BildId }) {
  switch (id) {
    case 'blume':
      return <BluehendeBlume />;
    case 'pilz':
      return <Pilz />;
    case 'stern':
      return <Stern cx={50} cy={52} r={40} farbe="#FFCB47" />;
    case 'sonne':
      return <Sonne />;
    case 'herz':
      return <Herz />;
    case 'mond':
      return <Mond />;
    case 'moehre':
      return <Moehre />;
    case 'tropfen':
      return <Wassertropfen />;
    case 'apfel':
      return <Apfel />;
  }
}

/** Ein Bild des Bildercodes als eigenständiges, dekoratives SVG. */
export function Bild({ id }: { id: BildId }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <BildInhalt id={id} />
    </svg>
  );
}
