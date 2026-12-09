# Stil: Farben, Formen, Schrift, Tonfall

Stilrichtung: **Bilderbuch**. Dicke dunkle Konturen, weiche Formen, klare Farben. Alle Grafiken
sind SVG-Komponenten im Code. Vorlage: Design-Studien in docs/umsetzungsplan.html.
Die Werte stehen im Code in `src/render/farben.ts` und als CSS-Variablen in `src/ui/stil.css`.

## Farben

| Name                     | Wert      | Einsatz                                    |
| ------------------------ | --------- | ------------------------------------------ |
| Tinte                    | `#2B2D42` | Konturen, Text                             |
| Gedämpft                 | `#5A6078` | Nebentext                                  |
| Hintergrund              | `#EEF5EA` | Seitenhintergrund                          |
| Wiese                    | `#A9DC8F` | Spielfeld                                  |
| Himmel (Karte Bewegung)  | `#9AD7F5` | Bewegungskarten                            |
| Sonne (Karte Aktion)     | `#FFD866` | Aktionskarten                              |
| Blatt (Karte Wiederhole) | `#8EDB8A` | Wiederhole-Karten                          |
| Blüte (Karte Wenn)       | `#FFB3CD` | Wenn-Karten                                |
| Flieder (Karte Zauber)   | `#C9B6F7` | Zaubersprüche                              |
| Blüte (Akzent)           | `#FF86B0` | Akzente, Wangen, Blumen                    |
| Zauber                   | `#6A4FD0` | Hervorhebung, aktive Karte, Fokus          |
| Tau                      | `#7CCBEA` | Wasser, Vorlesen-Knopf                     |
| Los                      | `#7DD07A` | Los-Knopf                                  |
| Fehler                   | `#E5484D` | Fehler-Rahmen (nie allein, immer mit Text) |
| Nacht                    | `#24304F` | Roboter-Gesicht, Wald                      |

Roboter-Körperfarben: Minze `#7FD8C8`, Himmel `#8FD0F0`, Flieder `#C9B6F7`, Sonne `#FFD866`,
Rosa `#FFA9C9`. Metallteile `#A7B0C2`. Gesicht leuchtet `#7FF0E0`.

## Formen

- Konturen: 4 px für große Formen, 3 px für kleine (in der jeweiligen viewBox).
- Linien enden rund (`stroke-linecap: round`, `stroke-linejoin: round`).
- Kacheln: viewBox `0 0 100 100`, leicht schachbrettartig getönt (`#AEDF94` / `#A2D688`),
  damit man Schritte abzählen kann.
- Roboter: viewBox `-4 -32 212 242`, alle Teile sind darauf ausgerichtet.
- Karten-Eckform: Bewegung rund (Radius groß), Aktion fast eckig, dazu ein Eck-Symbol
  (Kreis, Quadrat, Schleife, Raute, Stern). Farbe nie allein.
- Knöpfe: 3 px Kontur, runde Ecken, harter Schatten nach unten (0 5px 0 Tinte); beim Drücken
  sinkt der Knopf ein.

## Schrift

**Andika** (SIL, OFL-Lizenz), selbst gehostet über `@fontsource/andika`, Schnitte 400 und 700.
Einstöckiges a, klar unterscheidbare I, l und 1. Grundgröße 20 px, Spieltexte 26 px und größer.

## Bewegung

- Federnde Bewegung: `cubic-bezier(0.34, 1.45, 0.55, 1)`, etwa 0,4 s pro Schritt.
- Fehler: kurzes Wackeln (0,4 s), nie Blinken.
- `prefers-reduced-motion` schaltet Animationen ab.
- Leistung (Fire HD 10): nur `transform` und `opacity` animieren, keine SVG-Filter.

## Größen

- Jede Schaltfläche mindestens 64 × 64 CSS-Pixel. Los-Knopf deutlich größer.
- Ziel-Bildschirm 1280 × 672 CSS-Pixel: Alles Wichtige ohne Scrollen sichtbar.

## Tonfall

- Du-Form, freundlich, kurz. Höchstens acht Wörter pro Satz.
- Einfache, bekannte Wörter. Lange Zusammensetzungen vermeiden (höchstens 14 Buchstaben).
- Der Roboter spricht in der Ich-Form: „Autsch, ein Stein!“, „Ich kann nicht schwimmen!“
- Fehler sind Hinweise: was passiert ist und was helfen könnte, nie Schuld.
- Ottilie gibt Aufträge im Imperativ: „Gieß die Blume.“
