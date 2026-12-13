import { BILD_NAMEN } from '../content/texte.de';
import type { SpielWelt } from '../content/level';
import { Bild } from '../render/sprites/Bilder';
import { ZurueckSymbol } from '../render/sprites/Symbole';
import { bilderAus, type Bildercode, type Spielstand } from '../save';
import type { OnlineZustand } from './Anmelden';

/*
 * Elternbereich hinter der Rechenaufgabe. Texte hier richten sich an Erwachsene.
 */

export type Abgleich =
  | { art: 'ruhe' }
  | { art: 'sendet' }
  | { art: 'gesichert'; zeit: number }
  | { art: 'fehler'; zeit: number };

export interface ElternbereichProps {
  welten: readonly SpielWelt[];
  stand: Spielstand;
  code: Bildercode | null;
  onlineZustand: OnlineZustand;
  abgleich: Abgleich;
  onAbmelden: () => void;
  onGeraeteCheck: () => void;
  onZurueck: () => void;
}

function uhrzeit(zeit: number): string {
  return new Date(zeit).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

function speicherText(online: OnlineZustand, code: Bildercode | null, abgleich: Abgleich): string {
  if (online === 'pruefe') return 'wird geprüft …';
  if (online === 'aus') {
    return 'nicht eingerichtet oder nicht erreichbar. Fortschritt bleibt nur auf diesem Gerät, und der Kids-Browser auf dem Fire vergisst ihn beim nächsten Start.';
  }
  if (!code) return 'eingerichtet.';
  switch (abgleich.art) {
    case 'ruhe':
      return 'eingerichtet, noch nichts gesendet.';
    case 'sendet':
      return 'sendet …';
    case 'gesichert':
      return `online gesichert um ${uhrzeit(abgleich.zeit)} Uhr.`;
    case 'fehler':
      return `Sichern um ${uhrzeit(abgleich.zeit)} Uhr fehlgeschlagen. Das Spiel versucht es beim nächsten Level erneut.`;
  }
}

export function Elternbereich({
  welten,
  stand,
  code,
  onlineZustand,
  abgleich,
  onAbmelden,
  onGeraeteCheck,
  onZurueck,
}: ElternbereichProps) {
  const alleLevel = welten.flatMap((w) => w.level);
  const geschafft = alleLevel.filter((l) => stand.level[l.id]).length;
  const sterne = alleLevel.reduce((summe, l) => summe + (stand.level[l.id]?.sterne ?? 0), 0);
  const nichtGesichert = abgleich.art === 'fehler' || abgleich.art === 'sendet';

  function abmelden() {
    if (
      nichtGesichert &&
      !window.confirm('Der letzte Stand ist noch nicht online gesichert. Trotzdem abmelden?')
    ) {
      return;
    }
    onAbmelden();
  }

  return (
    <main className="eltern-seite">
      <div className="eltern-kopf">
        <button
          type="button"
          className="knopf knopf-rund"
          aria-label="Zurück zur Startseite"
          onClick={onZurueck}
        >
          <ZurueckSymbol />
        </button>
        <h1>Elternbereich</h1>
      </div>

      <div className="pruef-raster">
        <section className="pruef-karte">
          <h2>Fortschritt</h2>
          <dl>
            <dt>Geschafft</dt>
            <dd>
              {geschafft} von {alleLevel.length} Leveln, {sterne} Sterne
            </dd>
            <dt>Roboter</dt>
            <dd>{stand.roboter.name ?? 'noch ohne Namen'}</dd>
            <dt>Online-Speicher</dt>
            <dd>{speicherText(onlineZustand, code, abgleich)}</dd>
            <dt>Bildercode</dt>
            <dd>
              {code ? (
                <span className="eltern-code">
                  {bilderAus(code).map((id, i) => (
                    <span key={i} className="eltern-code-bild">
                      {i + 1}.
                      <Bild id={id} />
                      {BILD_NAMEN[id]}
                    </span>
                  ))}
                </span>
              ) : (
                'niemand angemeldet'
              )}
            </dd>
          </dl>
          {code && (
            <button type="button" className="knopf knopf-klein" onClick={abmelden}>
              Abmelden
            </button>
          )}
        </section>

        <section className="pruef-karte">
          <h2>Level</h2>
          <ul className="eltern-level">
            {alleLevel.map((l) => {
              const ergebnis = stand.level[l.id];
              return (
                <li key={l.id}>
                  <span>
                    {l.id} {l.titel}
                    {l.knobel && ' (Knobel)'}
                  </span>
                  <span>
                    {ergebnis
                      ? `${'★'.repeat(ergebnis.sterne)} (${ergebnis.besteKarten} Karten)`
                      : '–'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="pruef-karte">
          <h2>Gerät</h2>
          <p>Bildschirm, Ton, Stimme und Speicher dieses Geräts prüfen.</p>
          <button type="button" className="knopf knopf-klein" onClick={onGeraeteCheck}>
            Geräte-Check öffnen
          </button>
        </section>
      </div>
    </main>
  );
}
