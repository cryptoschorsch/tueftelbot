import { istBewegung, istHuepfen, kartenart, type KartenId } from '../core';
import { KARTEN_NAMEN } from '../content/texte.de';
import { FARBE, TINTE } from '../render/farben';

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
    inhalt = (
      <g>
        <path d="M8 34 Q22 4 38 30" {...STRICH} strokeWidth={5} strokeDasharray="1 8" />
        <path d="M30 30 L39 32 L41 23" {...STRICH} strokeWidth={5} />
      </g>
    );
  } else if (id === 'giessen') {
    inhalt = <Giesskanne />;
  } else if (id === 'aufheben' || id === 'ablegen') {
    const pfeil =
      id === 'aufheben' ? 'M24 30 V8 M15 17 L24 8 L33 17' : 'M24 8 V30 M15 21 L24 30 L33 21';
    inhalt = (
      <g>
        <path d={pfeil} {...STRICH} />
        <path d="M10 40 H38" {...STRICH} />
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
  const drehung = richtung ? DREHUNG[richtung] : 0;
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <g transform={`rotate(${drehung} 24 24)`}>{inhalt}</g>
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
