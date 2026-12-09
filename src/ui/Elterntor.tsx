import { useState, type FormEvent } from 'react';
import { ZurueckSymbol } from '../render/sprites/Symbole';

function neueAufgabe(): [number, number] {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 3 + Math.floor(Math.random() * 7);
  return [a, b];
}

/**
 * Kleine Rechenaufgabe vor dem Elternbereich. Für Erwachsene leicht,
 * für eine Erstklässlerin noch zu schwer.
 */
export function Elterntor({
  onRichtig,
  onZurueck,
}: {
  onRichtig: () => void;
  onZurueck: () => void;
}) {
  const [[a, b], setAufgabe] = useState(neueAufgabe);
  const [eingabe, setEingabe] = useState('');
  const [falsch, setFalsch] = useState(false);

  function pruefen(e: FormEvent) {
    e.preventDefault();
    if (Number(eingabe) === a * b) {
      onRichtig();
      return;
    }
    setFalsch(true);
    setEingabe('');
    setAufgabe(neueAufgabe());
  }

  return (
    <main className="eltern-tor">
      <h1>Nur für Eltern</h1>
      <p className="frage" aria-label={`${a} mal ${b}`}>
        {a} × {b} = ?
      </p>
      <form className="zeile" onSubmit={pruefen}>
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label="Ergebnis"
          value={eingabe}
          onChange={(e) => setEingabe(e.target.value.replace(/\D/g, ''))}
        />
        <button type="submit" className="knopf">
          Weiter
        </button>
      </form>
      <p className="hinweis-fehler" role="alert">
        {falsch ? 'Das stimmt nicht. Hier ist eine neue Aufgabe.' : ''}
      </p>
      <button type="button" className="knopf knopf-klein" onClick={onZurueck}>
        <ZurueckSymbol />
        Zurück
      </button>
    </main>
  );
}
