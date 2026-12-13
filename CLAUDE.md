# Tüftelbot – Projektregeln

## Was wir bauen

Ein Lernspiel für ein 7-jähriges Mädchen in der 1. Klasse. Sie baut in einer Werkstatt
einen Roboter, programmiert ihn mit Befehlskarten und löst Rätsel im Zaubergarten.
Ziel: Grundideen von Programmierung und Robotik spielerisch erleben.
Ausführliches Konzept: docs/spielkonzept.md. Stil: docs/stil.md. Architektur: docs/architektur.md.
Ursprünglicher Plan mit Design-Studien: docs/umsetzungsplan.html.

## Zielgeräte

- **Hauptgerät: Kindle Fire HD 10 mit Amazon-Kids-Profil** (Chromium-basierter Kids-Browser).
  Querformat, nutzbare Fläche etwa **1280 × 672 CSS-Pixel**, Pixelverhältnis 1,5, schwacher Prozessor.
  Der Kids-Browser öffnet nur freigegebene Seiten; Installation als App und Offline-Betrieb
  sind dort vermutlich nicht möglich.
- Außerdem: Tablets um 1024 × 768 und Laptops um 1440 × 900.
- Keine SVG-Filter, sparsame Schatten, bewegt wird nur, was sich bewegen muss.
- CSS ohne Nesting, ohne `:has()`, ohne Container Queries (ältere Engine möglich).

## Harte Regeln

- Alle Grafiken entstehen als Code (SVG-Komponenten). Keine fremden Bilder oder Sprites.
  App-Symbole und Vorschaubild (PNG) werden daraus erzeugt: `npm run icons`
  (src/render/szenen/AppBild.tsx).
- Alle Geräusche und Musik entstehen mit der Web Audio API. Keine Audiodateien für Klang.
  Einzige Ausnahme sind die Sprachdateien fürs Vorlesen (siehe nächster Punkt).
- Schrift: Andika, selbst gehostet über @fontsource. Keine externen CDNs zur Laufzeit.
- Oberfläche auf Deutsch. Höchstens 8 Wörter pro Satz, einfache Wörter.
  Jeder Spieltext hat einen Vorlesen-Knopf. Vorgelesen wird aus MP3-Dateien in public/stimme,
  denn das Fire-Kinderprofil sperrt die Web Speech API. Nach neuen oder geänderten Texten
  `npm run vertonen` ausführen (nur auf dem Mac, Stimme „Anna (Premium)“) und die Dateien
  committen. Ein Test schlägt fehl, solange eine Datei fehlt.
  Alle Spieltexte liegen in src/content/texte.de.ts oder in den Level-Dateien.
- Jede Schaltfläche mindestens 64 × 64 px. Alles per Tippen bedienbar, Ziehen ist optional.
- Keine Zeitlimits, keine Leben, kein Game Over. Fehler sind Hinweise, keine Strafen.
- Kein Tracking, keine Werbung, keine Analytics.
- Richtungskarten sind absolut (hoch/runter/links/rechts), nicht relativ zum Roboter.
  Auch Hüpfen gibt es als vier Hüpf-Pfeile mit fester Richtung.
- Aktionen (Gießen, Aufheben, Ablegen …) wirken auf ein Nachbarfeld. Blumen, Pilze und
  Hasenbaue sind Hindernisse, man hält davor an.

## Architektur

- src/core: reine Spiellogik ohne DOM und ohne React. Deterministisch, kein Zufall.
  Der Interpreter ist ein Generator und liefert Ereignisse. Alles mit Vitest getestet.
  ESLint verbietet dort Browser-Globals und Importe aus anderen Modulen.
- src/content: Level (JSON), Teile, Kostüme, Texte als Daten. Mit Zod geprüft.
- src/render: SVG-Szene, Sprites als Komponenten, eigene Animations-Zeitleiste.
- src/audio: Klang, Musik, Vorlese-Dienst.
- src/ui: Bildschirme. src/save: Spielstand, localStorage, Bildercode und Online-Speicher.
- api/: Vercel-Funktion für den Online-Speicher (Upstash Redis). Importe dort mit `.js`-Endung,
  und aus src/ nur Dateien ohne weitere Importe (src/save/spielstand.ts, bildercode.ts).
- Neue Teile, Kostüme und Level dürfen keine Änderung in src/core erfordern.
- Bezeichner im Code auf Deutsch ohne Umlaute (ae/oe/ue/ss), wie in den Level-Dateien.
  Technische Begriffe von Bibliotheken bleiben, wie sie sind.

## Arbeitsweise

- Vor größeren Änderungen erst einen Plan vorschlagen.
- Nach jeder Änderung: `npm run check` (Typecheck, Lint, Format, Unit-Tests) muss grün sein.
- Bei Änderungen an der Oberfläche: `npm run test:e2e` laufen lassen und die Screenshots in
  `screenshots/` ansehen (fire-hd-10, tablet-1024, laptop-1440) und selbst kritisch prüfen.
- Jedes Level hat eine Referenzlösung und wird vom Löser geprüft. Beim Bauen hilft
  `npm run level` (kürzeste Lösung je Ausrüstung).
- Spieltexte prüft `tests/content/lesetexte.test.ts` (höchstens 8 Wörter pro Satz).
- Unit-Tests heißen `*.test.ts`, Playwright-Tests `*.spec.ts` (in tests/e2e).
- Kleine Commits, deutsche Commit-Nachrichten.
