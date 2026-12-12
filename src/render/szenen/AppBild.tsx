import { TEXTE } from '../../content/texte.de';
import { FARBE, KONTUR } from '../farben';
import { BluehendeBlume } from '../sprites/Garten';
import { Roboter, ROBOTER_VIEWBOX } from '../sprites/Roboter';
import { Stern } from '../sprites/Symbole';

/*
 * Bilder für außerhalb des Spiels: App-Symbol (Kachel im Kinderprofil, Startbildschirm)
 * und Vorschaubild für Links. `npm run icons` macht daraus PNG-Dateien in public/.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Quadratisch und randlos: Der Roboter auf der Wiese vor einer Sonne. Das Wichtige liegt im
 * inneren Kreis (80 %), damit es auch rund zugeschnitten vollständig zu sehen ist.
 */
export function AppSymbol() {
  return (
    <svg xmlns={SVG_NS} width={512} height={512} viewBox="0 0 512 512">
      <rect width={512} height={512} fill={FARBE.karteBewegung} />
      <circle cx={256} cy={226} r={200} fill={FARBE.sonneHell} />
      <path d="M-10 410 Q120 372 256 392 T522 380 V522 H-10Z" fill={FARBE.wiese} {...KONTUR} />
      <svg x={384} y={300} width={112} height={112} viewBox="0 0 100 100">
        <BluehendeBlume />
      </svg>
      <svg x={86} y={52} width={330} height={377} viewBox={ROBOTER_VIEWBOX}>
        <Roboter laune="froh" blickX={2} blickY={1} />
      </svg>
      <Stern cx={70} cy={104} r={22} farbe="#FFE48A" />
      <Stern cx={448} cy={90} r={15} farbe="#FFB3CD" />
    </svg>
  );
}

/** Teilt einen Satz an der Wortgrenze, die ihn am gleichmäßigsten halbiert. */
function zweiZeilen(satz: string): [string, string] {
  const woerter = satz.split(' ');
  let beste: [string, string] = [satz, ''];
  for (let i = 1; i < woerter.length; i++) {
    const kandidat: [string, string] = [woerter.slice(0, i).join(' '), woerter.slice(i).join(' ')];
    const unterschied = (k: [string, string]) => Math.abs(k[0].length - k[1].length);
    if (unterschied(kandidat) < unterschied(beste)) beste = kandidat;
  }
  return beste;
}

/** Breites Vorschaubild (1200 × 630) für Link-Vorschauen, mit Name und Unterzeile. */
export function Vorschaubild() {
  const schrift = { fontFamily: 'Andika, sans-serif', fill: FARBE.tinte };
  return (
    <svg xmlns={SVG_NS} width={1200} height={630} viewBox="0 0 1200 630">
      <rect width={1200} height={630} fill={FARBE.hintergrund} />
      <circle cx={330} cy={300} r={240} fill={FARBE.sonneHell} />
      <path
        d="M-10 500 Q180 440 380 466 T780 470 T1210 480 V640 H-10Z"
        fill={FARBE.wiese}
        {...KONTUR}
      />
      <svg x={470} y={350} width={130} height={130} viewBox="0 0 100 100">
        <BluehendeBlume />
      </svg>
      <svg x={170} y={128} width={300} height={342} viewBox={ROBOTER_VIEWBOX}>
        <Roboter laune="froh" blickX={3} blickY={1} />
      </svg>
      <Stern cx={120} cy={110} r={18} farbe="#FFE48A" />
      <Stern cx={560} cy={90} r={13} farbe="#FFB3CD" />
      <Stern cx={1110} cy={120} r={10} farbe="#C9B6F7" />
      <text x={640} y={262} fontSize={112} fontWeight={700} {...schrift}>
        {TEXTE.start.titel}
      </text>
      <text x={646} y={340} fontSize={44} {...schrift} fill={FARBE.gedaempft}>
        {zweiZeilen(TEXTE.start.unterzeile).map((zeile, i) => (
          <tspan key={zeile} x={646} dy={i === 0 ? 0 : 56}>
            {zeile}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
