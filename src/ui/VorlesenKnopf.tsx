import { vorlesen } from '../audio/stimme';
import { LautsprecherSymbol } from '../render/sprites/Symbole';

/** Runder Knopf neben jedem Spieltext. Mehrere Sätze werden nacheinander vorgelesen. */
export function VorlesenKnopf({ text }: { text: string | readonly string[] }) {
  const ganz = typeof text === 'string' ? text : text.join(' ');
  return (
    <button
      type="button"
      className="vorlesen"
      aria-label={`Vorlesen: ${ganz}`}
      onClick={() => void vorlesen(text)}
    >
      <LautsprecherSymbol />
    </button>
  );
}
