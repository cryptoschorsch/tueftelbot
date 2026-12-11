import { KONTUR } from '../farben';
import { BluehendeBlume } from '../sprites/Garten';
import { Roboter, ROBOTER_VIEWBOX, type Laune } from '../sprites/Roboter';
import { Stern } from '../sprites/Symbole';

/** Titelbild: der Roboter auf einer sonnigen Wiese neben einer Blume. */
export function StartSzene({ laune = 'froh' }: { laune?: Laune }) {
  return (
    <svg viewBox="0 0 520 470" role="img" aria-label="Dein Roboter auf einer Wiese">
      <circle cx={300} cy={190} r={170} fill="#FFF4D1" />
      <path
        d="M30 330 Q160 270 300 300 T510 300 V360 Q260 384 30 360Z"
        fill="#A9DC8F"
        {...KONTUR}
      />
      <svg x={372} y={206} width={110} height={110} viewBox="0 0 100 100">
        <BluehendeBlume />
      </svg>
      <svg x={150} y={44} width={230} height={290} viewBox={ROBOTER_VIEWBOX}>
        <Roboter laune={laune} blickX={3} blickY={1} />
      </svg>
      <Stern cx={118} cy={92} r={12} farbe="#FFE48A" />
      <Stern cx={450} cy={70} r={9} farbe="#FFB3CD" />
      <Stern cx={470} cy={170} r={6} farbe="#C9B6F7" />
    </svg>
  );
}
