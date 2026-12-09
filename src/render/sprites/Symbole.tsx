import { KONTUR, KONTUR_DUENN, TINTE } from '../farben';
import { sternPfad } from '../geometrie';

export function Stern({
  cx,
  cy,
  r,
  farbe = '#FFCB47',
  kontur = true,
}: {
  cx: number;
  cy: number;
  r: number;
  farbe?: string;
  kontur?: boolean;
}) {
  return (
    <path
      d={sternPfad(cx, cy, r)}
      fill={farbe}
      {...(kontur ? { stroke: TINTE, strokeWidth: 2, strokeLinejoin: 'round' as const } : {})}
    />
  );
}

export function LautsprecherSymbol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9 h4 l5 -4 v14 l-5 -4 h-4 z" fill={TINTE} />
      <path
        d="M15.5 8.5 a5 5 0 0 1 0 7 M18 6 a8.5 8.5 0 0 1 0 12"
        stroke={TINTE}
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SchlossSymbol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x={4} y={10} width={16} height={11} rx={3} fill="currentColor" />
      <path d="M8 10 V7 a4 4 0 0 1 8 0 v3" stroke="currentColor" strokeWidth={2.4} fill="none" />
    </svg>
  );
}

export function ZurueckSymbol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M15 5 L8 12 L15 19"
        stroke={TINTE}
        strokeWidth={3.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Tablet, das sich ins Querformat dreht. */
export function DrehenSymbol() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <rect x={62} y={30} width={76} height={120} rx={12} fill="#fff" {...KONTUR} opacity={0.5} />
      <rect x={40} y={70} width={120} height={76} rx={12} fill="#BFE6F5" {...KONTUR} />
      <circle cx={150} cy={108} r={4} fill={TINTE} />
      <path
        d="M150 40 A56 56 0 0 1 172 84"
        stroke={TINTE}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M162 80 L173 88 L180 75"
        stroke={TINTE}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={100} cy={170} r={8} fill="#FFCB47" {...KONTUR_DUENN} />
    </svg>
  );
}
