import { istBewegung, istHuepfen, kartenart, type KartenId } from '../core';
import { KARTEN_NAMEN } from '../content/texte.de';
import { FARBE, TINTE } from '../render/farben';
import { MiniMoehre } from '../render/sprites/Garten';

const DREHUNG = { rechts: 0, runter: 90, links: 180, hoch: 270 } as const;

function richtungVon(id: KartenId): keyof typeof DREHUNG | null {
  if (istBewegung(id)) return id;
  if (istHuepfen(id)) return id.replace('huepf_', '') as keyof typeof DREHUNG;
  return null;
}

const STRICH = {
  stroke: TINTE,
  strokeWidth: 6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
} as const;

function Giesskanne() {
  return (
    <g>
      <path d="M29 33 L41 19" {...STRICH} strokeWidth={4} />
      <ellipse
        cx={42}
        cy={18}
        rx={3}
        ry={5}
        transform="rotate(45 42 18)"
        fill="#8FD0F0"
        stroke={TINTE}
        strokeWidth={2.5}
      />
      <path d="M13 24 Q5 24 6 31 Q7 37 13 36" {...STRICH} strokeWidth={3.5} />
      <path d="M12 20 H30 L28 41 H14 Z" {...STRICH} fill="#8FD0F0" strokeWidth={3.5} />
      <path d="M15 14 Q21 6 27 14" {...STRICH} strokeWidth={3.5} />
      <path
        d="M45 26 q-2.5 4 0 5 q2.5 -1 0 -5z"
        fill={FARBE.tau}
        stroke={TINTE}
        strokeWidth={1.5}
      />
      <path
        d="M40 30 q-2.5 4 0 5 q2.5 -1 0 -5z"
        fill={FARBE.tau}
        stroke={TINTE}
        strokeWidth={1.5}
      />
    </g>
  );
}

/** Bild einer Karte in der viewBox 0 0 48 48. */
export function KartenSymbol({ id }: { id: KartenId }) {
  const richtung = richtungVon(id);
  let inhalt;
  if (richtung && istBewegung(id)) {
    inhalt = <path d="M9 24 H37 M27 13 L38 24 L27 35" {...STRICH} />;
  } else if (richtung) {
    // Ein Pfeil mit Buckel über einen kleinen Busch: hüpfen statt fahren.
    // Die Spitze zeigt genau in die Richtung, wie beim normalen Pfeil.
    inhalt = (
      <g>
        <path
          d="M16 34 Q24 19 32 34 Z"
          fill="#4E9A5B"
          stroke={TINTE}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path d="M5 32 H10 C13 4 35 4 37 32 H42 M35 25 L42 32 L35 39" {...STRICH} />
      </g>
    );
  } else if (id === 'giessen') {
    inhalt = <Giesskanne />;
  } else if (id === 'aufheben' || id === 'ablegen') {
    // Eine Möhre und ein Pfeil: hoch in die Zange oder runter zum Hasen.
    const pfeil =
      id === 'aufheben' ? 'M37 40 V11 M30 18 L37 11 L44 18' : 'M37 7 V32 M30 25 L37 32 L44 25';
    inhalt = (
      <g>
        <g transform="translate(5 9) scale(1.15)">
          <MiniMoehre />
        </g>
        <path d={pfeil} {...STRICH} strokeWidth={5} />
        {id === 'ablegen' && (
          <path d="M27 45 Q37 35 47 45 Z" fill="#B0805A" stroke={TINTE} strokeWidth={2.5} />
        )}
      </g>
    );
  } else if (id === 'leuchten') {
    inhalt = (
      <g>
        <circle cx={24} cy={20} r={10} fill={FARBE.sonne} stroke={TINTE} strokeWidth={3.5} />
        <path d="M20 34 H28 M21 39 H27" {...STRICH} strokeWidth={3.5} />
      </g>
    );
  } else {
    inhalt = <path d="M12 26 a12 12 0 1 0 6 -11 M12 8 v8 h8" {...STRICH} strokeWidth={5} />;
  }
  // Nach links wird gespiegelt statt gedreht, damit der Hüpf-Buckel oben bleibt.
  const lage =
    richtung === 'links'
      ? 'matrix(-1 0 0 1 48 0)'
      : `rotate(${richtung ? DREHUNG[richtung] : 0} 24 24)`;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <g transform={lage}>{inhalt}</g>
    </svg>
  );
}

export interface KarteProps {
  id: KartenId;
  onClick?: () => void;
  zustand?: 'aktiv' | 'fehler' | null;
  disabled?: boolean;
  gross?: boolean;
  className?: string;
}

/** Eine Befehlskarte als Knopf. Der Name steht im Vorleser-Text. */
export function Karte({ id, onClick, zustand, disabled, gross, className }: KarteProps) {
  const klassen = [
    'karte',
    `karte-${kartenart(id)}`,
    gross ? 'karte-gross' : '',
    zustand ? `karte-${zustand}` : '',
    className ?? '',
  ];
  return (
    <button
      type="button"
      className={klassen.filter(Boolean).join(' ')}
      aria-label={KARTEN_NAMEN[id]}
      onClick={onClick}
      disabled={disabled}
    >
      <KartenSymbol id={id} />
    </button>
  );
}
