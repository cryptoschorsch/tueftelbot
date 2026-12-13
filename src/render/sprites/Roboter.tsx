import { KONTUR, KONTUR_DUENN, KOERPERFARBEN, METALL, TINTE, type Koerperfarbe } from '../farben';
import { MiniMoehre } from './Garten';

/*
 * Der Roboter im Bilderbuch-Stil, übertragen aus der Design-Studie in
 * docs/umsetzungsplan.html. Alle Teile sind auf dieselbe viewBox ausgerichtet,
 * damit man sie wie Bausteine übereinanderlegen kann.
 */

export const ROBOTER_VIEWBOX = '-4 -32 212 242';

export type AntriebAussehen = 'raeder' | 'ketten' | 'federn';
export type WerkzeugAussehen = 'keins' | 'giesskanne' | 'greifzange' | 'schaufel' | 'magnet';
export type RueckenAussehen = 'keins' | 'fluegel' | 'laterne' | 'rucksack';
export type KopfAussehen = 'keins' | 'farbauge';
export type Laune = 'froh' | 'verwirrt' | 'staunend';

export interface RoboterAussehen {
  antrieb?: AntriebAussehen;
  werkzeug?: WerkzeugAussehen;
  ruecken?: RueckenAussehen;
  kopf?: KopfAussehen;
  farbe?: Koerperfarbe;
  laune?: Laune;
  /** Blickrichtung der Augen, etwa -4 bis 4. */
  blickX?: number;
  blickY?: number;
  /** Hält eine Möhre in der Greifzange. */
  traegt?: boolean;
}

function Rohr({ d, breite = 13 }: { d: string; breite?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={TINTE} strokeWidth={breite} strokeLinecap="round" />
      <path d={d} fill="none" stroke={METALL} strokeWidth={breite - 6} strokeLinecap="round" />
    </>
  );
}

export function Antrieb({ art }: { art: AntriebAussehen }) {
  switch (art) {
    case 'ketten':
      return (
        <g>
          <rect x={44} y={162} width={112} height={40} rx={20} fill="#3A3F58" {...KONTUR} />
          <rect
            x={50}
            y={167}
            width={100}
            height={30}
            rx={15}
            fill="none"
            stroke="#7A819E"
            strokeWidth={3}
            strokeDasharray="5 6"
          />
          {[66, 100, 134].map((cx) => (
            <circle key={cx} cx={cx} cy={182} r={9} fill="#D5DBE6" {...KONTUR_DUENN} />
          ))}
        </g>
      );
    case 'federn':
      return (
        <g>
          <rect x={60} y={156} width={80} height={10} rx={5} fill={METALL} {...KONTUR_DUENN} />
          {[78, 122].map((x) => (
            <g key={x}>
              <polyline
                points={`${x},166 ${x - 9},172 ${x + 9},178 ${x - 9},184 ${x + 9},190 ${x},195`}
                fill="none"
                stroke={TINTE}
                strokeWidth={4}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <ellipse cx={x} cy={200} rx={17} ry={6} fill={METALL} {...KONTUR_DUENN} />
            </g>
          ))}
        </g>
      );
    case 'raeder':
      return (
        <g>
          <rect x={62} y={156} width={76} height={12} rx={6} fill={METALL} {...KONTUR_DUENN} />
          {[72, 128].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={182} r={20} fill="#3A3F58" {...KONTUR} />
              <circle cx={cx} cy={182} r={8} fill="#D5DBE6" {...KONTUR_DUENN} />
            </g>
          ))}
        </g>
      );
  }
}

export function Werkzeugspitze({ art }: { art: WerkzeugAussehen }) {
  switch (art) {
    case 'greifzange':
      return (
        <>
          {['M158 140 q-11 12 0 25', 'M170 140 q11 12 0 25'].map((d) => (
            <g key={d}>
              <path d={d} fill="none" stroke={TINTE} strokeWidth={8} strokeLinecap="round" />
              <path d={d} fill="none" stroke={METALL} strokeWidth={3} strokeLinecap="round" />
            </g>
          ))}
          <circle cx={164} cy={138} r={7} fill={METALL} {...KONTUR_DUENN} />
        </>
      );
    case 'giesskanne':
      return (
        <>
          <path d="M156 141 q10 -15 20 0" fill="none" stroke={TINTE} strokeWidth={4} />
          <path d="M178 152 L194 137" stroke={TINTE} strokeWidth={7} strokeLinecap="round" />
          <path d="M178 152 L194 137" stroke="#7CCBEA" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={196} cy={135} r={5} fill="#7CCBEA" {...KONTUR_DUENN} />
          <rect x={150} y={140} width={30} height={27} rx={7} fill="#7CCBEA" {...KONTUR} />
          <path
            d="M156 150 h17"
            stroke="#fff"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.75}
          />
        </>
      );
    case 'schaufel':
      return (
        <>
          <path d="M164 138 L177 168" stroke={TINTE} strokeWidth={10} strokeLinecap="round" />
          <path d="M164 138 L177 168" stroke="#C8925F" strokeWidth={4} strokeLinecap="round" />
          <path
            d="M166 166 L188 158 L194 178 Q184 190 172 184 Z"
            fill="#D5DBE6"
            {...KONTUR_DUENN}
          />
        </>
      );
    case 'magnet':
      return (
        <>
          <path d="M152 141 v9 a12 12 0 0 0 24 0 v-9" fill="none" stroke={TINTE} strokeWidth={14} />
          <path
            d="M152 141 v9 a12 12 0 0 0 24 0 v-9"
            fill="none"
            stroke="#E5484D"
            strokeWidth={8}
          />
          <rect x={146} y={134} width={12} height={8} fill="#EEF1F6" {...KONTUR_DUENN} />
          <rect x={170} y={134} width={12} height={8} fill="#EEF1F6" {...KONTUR_DUENN} />
        </>
      );
    case 'keins':
      return <circle cx={164} cy={140} r={9} fill={METALL} {...KONTUR_DUENN} />;
  }
}

export function Werkzeug({ art, traegt = false }: { art: WerkzeugAussehen; traegt?: boolean }) {
  return (
    <g>
      <Rohr d="M140 112 Q160 116 164 136" />
      {traegt && (
        <g transform="translate(146 136) scale(1.9)">
          <MiniMoehre />
        </g>
      )}
      <Werkzeugspitze art={art} />
    </g>
  );
}

export function Ruecken({ art }: { art: RueckenAussehen }) {
  switch (art) {
    case 'fluegel': {
      const fluegel: [number, number, number, number, number][] = [
        [46, 96, 40, 15, -22],
        [154, 96, 40, 15, 22],
        [52, 125, 30, 11, 14],
        [148, 125, 30, 11, -14],
      ];
      return (
        <g>
          {fluegel.map(([cx, cy, rx, ry, drehung]) => (
            <ellipse
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              transform={`rotate(${drehung} ${cx} ${cy})`}
              fill="#CDEFFF"
              fillOpacity={0.88}
              {...KONTUR_DUENN}
            />
          ))}
          <path
            d="M18 108 Q46 96 74 92 M182 108 Q154 96 126 92"
            stroke="#7CCBEA"
            strokeWidth={2}
            fill="none"
          />
        </g>
      );
    }
    case 'laterne':
      return (
        <g>
          <circle cx={176} cy={84} r={25} fill="#FFE48A" opacity={0.45} />
          <Rohr d="M132 102 L176 58" breite={9} />
          <path d="M176 58 v8" stroke={TINTE} strokeWidth={3} />
          <path d="M165 70 h22 l-4 -6 h-14 z" fill={TINTE} />
          <rect x={166} y={70} width={20} height={26} rx={6} fill="#FFE48A" {...KONTUR_DUENN} />
          <ellipse cx={176} cy={84} rx={4} ry={6} fill="#FF9F43" />
        </g>
      );
    case 'rucksack':
      return (
        <g>
          <rect x={38} y={100} width={36} height={56} rx={11} fill="#6CC070" {...KONTUR} />
          <rect x={42} y={122} width={22} height={17} rx={5} fill="#57A85C" {...KONTUR_DUENN} />
        </g>
      );
    case 'keins':
      return null;
  }
}

function Antenne() {
  return (
    <>
      <line x1={100} y1={27} x2={100} y2={10} stroke={TINTE} strokeWidth={4} />
      <circle cx={100} cy={9} r={7} fill="#FFCB47" {...KONTUR_DUENN} />
    </>
  );
}

function Farbauge() {
  return (
    <>
      <line x1={100} y1={27} x2={100} y2={8} stroke={TINTE} strokeWidth={4} />
      <circle cx={100} cy={0} r={12} fill="#fff" {...KONTUR_DUENN} />
      <circle cx={100} cy={0} r={7} fill="#FF86B0" />
      <circle cx={100} cy={0} r={4.5} fill="#7CCBEA" />
      <circle cx={100} cy={0} r={2} fill={TINTE} />
    </>
  );
}

const GESICHT_LEUCHTEN = '#7FF0E0';

export function Gesicht({
  laune,
  blickX,
  blickY,
}: {
  laune: Laune;
  blickX: number;
  blickY: number;
}) {
  const C = GESICHT_LEUCHTEN;
  let augen;
  let mund;
  if (laune === 'verwirrt') {
    augen = (
      <path
        d={`M${77 + blickX} ${58 + blickY} h14 M${110 + blickX} ${55 + blickY} l14 6`}
        stroke={C}
        strokeWidth={5}
        strokeLinecap="round"
      />
    );
    mund = (
      <path
        d="M86 74 q5 -5 10 0 t10 0 t10 0"
        stroke={C}
        strokeWidth={3.5}
        fill="none"
        strokeLinecap="round"
      />
    );
  } else if (laune === 'staunend') {
    augen = [84, 116].map((x) => (
      <g key={x}>
        <circle cx={x + blickX} cy={57 + blickY} r={9} fill={C} />
        <circle cx={x + blickX + 3} cy={54 + blickY} r={3} fill="#fff" />
      </g>
    ));
    mund = <ellipse cx={100} cy={75} rx={6} ry={5} fill={C} />;
  } else {
    augen = [78, 110].map((x) => (
      <g key={x}>
        <rect x={x + blickX} y={49 + blickY} width={12} height={17} rx={6} fill={C} />
        <circle cx={x + blickX + 8} cy={53 + blickY} r={2.4} fill="#fff" />
      </g>
    ));
    mund = (
      <path
        d="M88 71 Q100 80 112 71"
        stroke={C}
        strokeWidth={3.5}
        fill="none"
        strokeLinecap="round"
      />
    );
  }
  return (
    <g>
      <rect x={62} y={38} width={76} height={46} rx={14} fill="#24304F" />
      {augen}
      {mund}
    </g>
  );
}

/** Der Roboter als SVG-Gruppe, zum Einbetten in eine Szene. */
export function Roboter({
  antrieb = 'raeder',
  werkzeug = 'keins',
  ruecken = 'keins',
  kopf = 'keins',
  farbe = 'minze',
  laune = 'froh',
  blickX = 0,
  blickY = 0,
  traegt = false,
}: RoboterAussehen) {
  const koerper = KOERPERFARBEN[farbe];
  return (
    <g>
      <Ruecken art={ruecken} />
      <Antrieb art={antrieb} />
      <Rohr d="M60 112 Q40 116 36 136" />
      <circle cx={36} cy={140} r={9} fill={METALL} {...KONTUR_DUENN} />
      <rect x={90} y={86} width={20} height={14} fill={METALL} {...KONTUR_DUENN} />
      <rect x={58} y={96} width={84} height={66} rx={18} fill={koerper} {...KONTUR} />
      <rect
        x={80}
        y={110}
        width={40}
        height={30}
        rx={9}
        fill="#fff"
        fillOpacity={0.55}
        {...KONTUR_DUENN}
      />
      <circle cx={100} cy={125} r={7} fill="#FFCB47" {...KONTUR_DUENN} />
      <Werkzeug art={werkzeug} traegt={traegt} />
      {kopf === 'farbauge' ? <Farbauge /> : <Antenne />}
      <circle cx={47} cy={60} r={8} fill={METALL} {...KONTUR_DUENN} />
      <circle cx={153} cy={60} r={8} fill={METALL} {...KONTUR_DUENN} />
      <rect x={48} y={26} width={104} height={68} rx={24} fill={koerper} {...KONTUR} />
      <Gesicht laune={laune} blickX={blickX} blickY={blickY} />
      <circle cx={71} cy={77} r={4} fill="#FF86B0" opacity={0.85} />
      <circle cx={129} cy={77} r={4} fill="#FF86B0" opacity={0.85} />
    </g>
  );
}

/** Der Roboter als eigenständiges SVG-Bild. Ohne Titel ist er rein dekorativ. */
export function RoboterBild({ titel, ...aussehen }: RoboterAussehen & { titel?: string }) {
  return (
    <svg
      viewBox={ROBOTER_VIEWBOX}
      role={titel ? 'img' : undefined}
      aria-label={titel}
      aria-hidden={titel ? undefined : true}
    >
      <Roboter {...aussehen} />
    </svg>
  );
}
