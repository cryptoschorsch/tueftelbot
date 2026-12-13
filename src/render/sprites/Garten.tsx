import { FARBE, KONTUR, KONTUR_DUENN, TINTE } from '../farben';

/*
 * Gelände und Gegenstände des Zaubergartens. Jede Form zeichnet in eine Kachel
 * mit der viewBox 0 0 100 100.
 */

const GRAS_HELL = '#B5E29C';
const GRAS = '#A9DC8F';
const STEIN = '#B8BFCC';
const HECKE = '#4E9A5B';
const MATSCH = '#A47551';
const ERDE = '#B0805A';

export function GrasKachel({ hell }: { hell: boolean }) {
  return <rect x={3} y={3} width={94} height={94} rx={14} fill={hell ? GRAS_HELL : GRAS} />;
}

export function WasserKachel() {
  return (
    <g>
      <rect x={3} y={3} width={94} height={94} rx={14} fill={FARBE.tau} />
      <path
        d="M16 38 q9 -8 18 0 t18 0 t18 0 M28 66 q9 -8 18 0 t18 0 t18 0"
        fill="none"
        stroke="#fff"
        strokeWidth={5}
        strokeLinecap="round"
      />
    </g>
  );
}

export function Stein() {
  return (
    <g>
      <path
        d="M20 76 Q14 48 36 36 Q56 22 74 38 Q88 52 82 72 Q76 84 50 84 Q26 84 20 76Z"
        fill={STEIN}
        {...KONTUR}
      />
      <path
        d="M34 48 Q44 38 56 40"
        fill="none"
        stroke="#fff"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.7}
      />
    </g>
  );
}

export function Hecke() {
  return (
    <g>
      <path
        d="M14 82 Q8 62 22 54 Q20 32 40 30 Q50 14 64 28 Q84 26 82 48 Q94 60 86 82 Z"
        fill={HECKE}
        {...KONTUR}
      />
      <circle cx={38} cy={52} r={5} fill="#6CC070" />
      <circle cx={62} cy={44} r={5} fill="#6CC070" />
      <circle cx={56} cy={68} r={5} fill="#6CC070" />
    </g>
  );
}

export function Matsch() {
  return (
    <g>
      <path
        d="M14 62 Q14 40 40 42 Q58 30 78 42 Q92 52 84 70 Q72 84 46 80 Q16 82 14 62Z"
        fill={MATSCH}
        {...KONTUR_DUENN}
      />
      <ellipse cx={40} cy={58} rx={8} ry={4} fill="#C49A74" />
      <ellipse cx={64} cy={66} rx={6} ry={3} fill="#C49A74" />
    </g>
  );
}

const BLUETEN_WINKEL = [0, 72, 144, 216, 288];

/** Blühende Blume, wie auf dem Startbild. */
export function BluehendeBlume() {
  return (
    <g>
      <path d="M50 88 V50" stroke={FARBE.moos} strokeWidth={5} />
      <path d="M50 72 q14 -14 22 -6 q-10 12 -22 6" fill="#6CC070" {...KONTUR_DUENN} />
      {BLUETEN_WINKEL.map((winkel) => (
        <ellipse
          key={winkel}
          cx={50}
          cy={26}
          rx={10}
          ry={15}
          transform={`rotate(${winkel} 50 40)`}
          fill={FARBE.bluete}
          {...KONTUR_DUENN}
        />
      ))}
      <circle cx={50} cy={40} r={9} fill={FARBE.sonne} {...KONTUR_DUENN} />
    </g>
  );
}

/** Durstige Blume: gebogener Stiel, hängender blasser Kopf, ein Blatt am Boden. */
export function DurstigeBlume() {
  return (
    <g>
      <path d="M44 88 Q42 56 58 44 Q70 38 70 52" fill="none" stroke="#8A9F6A" strokeWidth={5} />
      <path d="M44 74 q-16 0 -18 12 q14 0 18 -12" fill="#B9C99A" {...KONTUR_DUENN} />
      <path
        d="M60 52 Q70 46 80 52 L80 70 Q75 65 70 72 Q65 65 60 70 Z"
        fill="#DDBFCA"
        {...KONTUR_DUENN}
      />
      <ellipse cx={24} cy={90} rx={7} ry={3.5} fill="#DDBFCA" transform="rotate(-15 24 90)" />
    </g>
  );
}

export function Blume({ durstig }: { durstig: boolean }) {
  return durstig ? <DurstigeBlume /> : <BluehendeBlume />;
}

export function Pilz() {
  return (
    <g>
      <rect x={40} y={52} width={20} height={34} rx={8} fill={FARBE.sonneHell} {...KONTUR_DUENN} />
      <path d="M16 58 Q18 20 50 18 Q82 20 84 58 Z" fill={FARBE.fehler} {...KONTUR} />
      <circle cx={36} cy={40} r={6} fill="#fff" />
      <circle cx={58} cy={32} r={5} fill="#fff" />
      <circle cx={68} cy={48} r={4} fill="#fff" />
    </g>
  );
}

/** Eine Möhre, auch Bild im Bildercode. */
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

/** Eine Möhre, die im Beet liegt und darauf wartet, abgeholt zu werden. */
export function MoehreImBeet() {
  return (
    <g>
      <ellipse cx={50} cy={84} rx={30} ry={9} fill={ERDE} opacity={0.55} />
      <g transform="rotate(-28 50 52) translate(10 6) scale(0.8)">
        <Moehre />
      </g>
    </g>
  );
}

/** Kleine Möhre für die Hunger-Blase und die Greifzange, Spitze unten, viewBox 0 0 20 30. */
export function MiniMoehre() {
  return (
    <g>
      <path
        d="M10 8 Q6 2 3 1 M10 8 Q10 2 12 0 M10 8 Q14 3 17 3"
        stroke="#4FA85A"
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M4 9 Q10 6 16 9 L11 29 Q10 30 9 29 Z" fill="#FF9A3C" {...KONTUR_DUENN} />
    </g>
  );
}

/** Ein Hasenbau mit Hase. Die Blase zeigt, wie viele Möhren er noch möchte. */
export function Hasenbau({ hunger }: { hunger: number }) {
  const satt = hunger === 0;
  const fell = '#F4F1EC';
  return (
    <g>
      <path d="M6 94 Q8 60 50 56 Q92 60 94 94 Z" fill={ERDE} {...KONTUR} />
      <ellipse cx={50} cy={80} rx={24} ry={11} fill="#4A3426" />
      {[-1, 1].map((seite) => (
        <g key={seite} transform={`rotate(${seite * 12} ${50 + seite * 9} 50)`}>
          <ellipse cx={50 + seite * 9} cy={34} rx={7} ry={18} fill={fell} {...KONTUR_DUENN} />
          <ellipse cx={50 + seite * 9} cy={34} rx={3} ry={12} fill={FARBE.bluete} />
        </g>
      ))}
      <ellipse cx={50} cy={64} rx={19} ry={16} fill={fell} {...KONTUR_DUENN} />
      {satt ? (
        <path
          d="M38 62 q4 -5 8 0 M54 62 q4 -5 8 0"
          stroke={TINTE}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <>
          <circle cx={43} cy={61} r={3.2} fill={TINTE} />
          <circle cx={57} cy={61} r={3.2} fill={TINTE} />
        </>
      )}
      <ellipse cx={50} cy={68} rx={3.5} ry={2.5} fill={FARBE.bluete} />
      <path d="M24 82 Q50 96 76 82 L80 92 H20 Z" fill={ERDE} />
      <path d="M24 82 Q50 96 76 82" stroke={TINTE} strokeWidth={3} fill="none" />
      {satt ? (
        <path
          d="M84 26 C72 18 70 10 74 6 C78 2 83 4 84 9 C85 4 90 2 94 6 C98 10 96 18 84 26 Z"
          fill={FARBE.bluete}
          {...KONTUR_DUENN}
        />
      ) : (
        <g>
          <rect
            x={hunger > 1 ? 62 : 72}
            y={2}
            width={hunger > 1 ? 36 : 26}
            height={30}
            rx={9}
            fill="#fff"
            {...KONTUR_DUENN}
          />
          {Array.from({ length: Math.min(hunger, 2) }, (_, i) => (
            <g key={i} transform={`translate(${hunger > 1 ? 66 + i * 14 : 77} 4) scale(0.8)`}>
              <MiniMoehre />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** Platzhalter für Dinge ohne eigenes Bild. */
export function Kiste() {
  return (
    <g>
      <rect x={24} y={36} width={52} height={48} rx={8} fill="#E8C48E" {...KONTUR} />
      <path d="M24 52 H76" stroke={TINTE} strokeWidth={3} />
    </g>
  );
}

/** Wassertropfen, die auf eine Blume fallen. Bewegt per CSS-Klasse `tropfen`. */
export function Tropfen() {
  return (
    <g className="tropfen">
      {[
        [38, 8],
        [54, 0],
        [66, 12],
      ].map(([x, y]) => (
        <path
          key={x}
          d={`M${x} ${y} q-6 9 0 12 q6 -3 0 -12z`}
          fill={FARBE.tau}
          stroke={TINTE}
          strokeWidth={2}
        />
      ))}
    </g>
  );
}

/** Rote, gestrichelte Markierung: Hier ging es nicht weiter. */
export function FehlerRahmen() {
  return (
    <rect
      x={5}
      y={5}
      width={90}
      height={90}
      rx={14}
      fill="none"
      stroke={FARBE.fehler}
      strokeWidth={6}
      strokeDasharray="14 9"
    />
  );
}
