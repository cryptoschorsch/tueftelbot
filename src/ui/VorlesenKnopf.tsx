import { vorlesen } from '../audio/stimme';
import { LautsprecherSymbol } from '../render/sprites/Symbole';

/** Runder Knopf neben jedem Spieltext. Liest den Text mit der Browser-Stimme vor. */
export function VorlesenKnopf({ text }: { text: string }) {
  return (
    <button
      type="button"
      className="vorlesen"
      aria-label={`Vorlesen: ${text}`}
      onClick={() => void vorlesen(text)}
    >
      <LautsprecherSymbol />
    </button>
  );
}
