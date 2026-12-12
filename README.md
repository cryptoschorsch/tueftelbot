# Tüftelbot

Ein Lernspiel für Erstklässler: Einen Roboter mit Befehlskarten programmieren und Rätsel im
Zaubergarten lösen. Alles läuft im Browser, ohne Tracking, ohne Werbung, ohne Konto.

Konzept: [docs/spielkonzept.md](docs/spielkonzept.md) · Stil: [docs/stil.md](docs/stil.md) ·
Architektur: [docs/architektur.md](docs/architektur.md)

## Lokal starten

```bash
npm install
npm run dev        # http://localhost:5173
npm run dev:lan    # im WLAN erreichbar, z. B. zum Testen auf dem Tablet
```

## Prüfen

```bash
npm run check      # Typen, Lint, Format, Unit-Tests (inkl. Löser für jedes Level)
npm run test:e2e   # Browser-Tests auf drei Bildschirmgrößen, Screenshots in screenshots/
```

`npm run build` prüft vor dem Bauen alle Level. Ein unlösbares Level wird nie ausgeliefert.

## Veröffentlichen mit Vercel

1. Auf vercel.com das GitHub-Repo importieren. Vercel erkennt Vite von selbst
   (Build: `npm run build`, Ausgabe: `dist`).
2. Jeder Push auf `main` geht live. Pull Requests bekommen eine Vorschau-Adresse.

## Auf dem Fire HD 10 mit Amazon-Kids-Profil

- Im Amazon-Elternportal die **Produktions-Adresse** von Vercel als Website freigeben.
  Vorschau-Adressen sind passwortgeschützt und funktionieren im Kids-Profil nicht.
- Geräte-Check: Startseite → „Eltern“ → Rechenaufgabe, oder direkt `…/#geraete-check`.
  Er zeigt Bildschirmgröße und Ton und testet die Spielstimme. Den Bericht kann man kopieren.
- Das Bild der Kachel im Kids-Profil kommt aus den Symbolen der Seite (`apple-touch-icon.png`,
  Manifest, Vorschaubild). Nach einer Änderung die Website im Elternportal einmal entfernen und
  neu hinzufügen, damit Amazon das Bild neu lädt.
- Die eingebaute Browser-Stimme ist im Kids-Profil gesperrt. Deshalb liest das Spiel aus
  mitgelieferten Sprachdateien vor (siehe unten).

## Texte vertonen

Jeder Spieltext liegt als MP3 in `public/stimme`. Nach neuen oder geänderten Texten:

```bash
npm run vertonen   # nur auf dem Mac: Stimme „Anna (Premium)“ und lame (brew install lame)
```

Das Skript erzeugt nur fehlende Dateien und löscht alte. Danach `public/stimme` und
`src/content/sprachdateien.json` committen. Solange eine Datei fehlt, schlagen Test und Build fehl.
Spricht Anna ein Wort falsch, hilft ein Eintrag in `AUSSPRACHE` in `scripts/vertonen.ts`.

## App-Symbole

Symbol und Vorschaubild entstehen aus den SVG-Komponenten in `src/render/szenen/AppBild.tsx`:

```bash
npm run icons      # schreibt favicon.ico, apple-touch-icon.png und public/icons/*.png
```

## Neues Level anlegen

Eine JSON-Datei in `src/content/welten/<welt>/`, Eintrag in deren `welt.json`, fertig.
Der Test prüft Format, Lösbarkeit, Referenzlösung, Bonus-Grenze und Satzlänge der Texte.
Danach `npm run vertonen`, damit Titel und Auftrag vorgelesen werden können.
