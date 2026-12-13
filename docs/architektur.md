# Architektur

Status: **freigegeben am 9.12.2026** (nach Review durch Fable 5.2). Umsetzung ab Etappe 1.

## Grundsatz

Der Kern (`src/core`) kennt keinen Bildschirm. Er rechnet aus, was passiert, und meldet es als
Ereignisse. Die Darstellung macht daraus Animationen, der Klang Geräusche. Dadurch lässt sich
jedes Level ohne Browser testen, und der Level-Prüfer nutzt exakt dieselben Regeln wie das Spiel.

```
 content (Level-JSON, Teile, Texte)
        │ lädt, prüft mit Zod
        ▼
 core ── Welt, Zustand, Regeln, Interpreter, Löser ── Ereignisse ──► render (Animation)
        ▲                                                       └──► audio (Klang, Stimme)
        │ Programm (Baum aus Karten)
 ui (Bildschirme) ── save (Fortschritt, localStorage)
```

Abhängigkeiten zeigen nur in eine Richtung: `core` importiert nichts aus anderen Ordnern
(ESLint prüft das). `content` importiert Typen aus `core`. `render`, `audio`, `ui` und `save`
dürfen `core` und `content` nutzen.

## Spielregeln, die der Kern umsetzt

- Raster mit Koordinaten `x` (nach rechts) und `y` (nach unten), Ursprung oben links.
- Richtungen sind absolut: `hoch`, `runter`, `links`, `rechts`. Der Kern speichert **keine
  Blickrichtung**. Die Augen des Roboters schauen nur in der Darstellung in Fahrtrichtung.
- Ein Feld hat ein **Gelände** und höchstens ein **Objekt**.
- **Objekte sind Hindernisse.** Blume, Pilz, Möhre, Hasenbau, Laterne betritt man nicht.
  Eine aufgehobene Möhre ist weg, ihr Feld ist danach frei.
- **Aktionen wirken auf die vier Nachbarfelder** (oben, rechts, unten, links; nicht diagonal).
  Wo eine Wahl nötig ist, gilt die feste Reihenfolge **hoch, rechts, runter, links**.
  - Gießen gießt _alle_ durstigen Blumen nebenan.
  - Aufheben nimmt _eine_ Möhre von nebenan (Reihenfolge s. o.).
  - Ablegen gibt die getragene Möhre _einem_ hungrigen Hasenbau nebenan. Ein Hasenbau kann
    mehrere Möhren brauchen (`hunger`).
  - Leuchten (Welt 3) zündet alle Laternen nebenan an.
  - Der Level-Prüfer warnt, wenn ein Level auf die Reihenfolge angewiesen ist.
- **Eine Aktion ohne Wirkung stoppt**: „Hier ist keine durstige
  Blume.“ So leuchtet genau die Karte rot, an der es hakt.
- **Hüpf-Pfeile** springen genau zwei Felder in ihre Richtung. Das übersprungene Feld darf alles
  sein (Hecke, Stein, Wasser, Objekt), muss aber im Raster liegen. Das Landefeld muss befahrbar
  sein. Ein misslungener Sprung meldet denselben Grund wie eine Bewegung aufs Landefeld.
- **Wann ist ein Level geschafft?** Es gibt zwei Sorten Ziele:
  - _Sofort-Ziele_ (alle Blumen gegossen, alle Hasen satt, alle Laternen an) bleiben erfüllt,
    wenn sie einmal erfüllt sind. Sind alle Ziele Sofort-Ziele, ist das Level geschafft, sobald
    sie erfüllt sind; übrige Karten werden nicht mehr ausgeführt.
  - _End-Ziele_ („Fahr zur Blume“: neben einem bestimmten Objekt stehen) zählen nur, wenn das
    Programm dort **endet**. Vorbeifahren reicht nicht.
- **Stopp statt Strafe:** Geht ein Schritt nicht, bleibt der Roboter stehen, das Programm endet,
  und der Kern meldet den Grund. Die Oberfläche macht daraus einen freundlichen Satz.
- **Schrittgrenze:** Nach 200 ausgeführten Befehlen hält der Interpreter freundlich an.
- **Deterministisch:** gleiche Eingabe, gleiches Ergebnis. Kein Zufall, keine Uhrzeit im Kern.
- **Bonus-Stern:** zählt die gelegten Karten inklusive Wiederhole-Karten, nicht die
  ausgeführten Schritte.

### Gelände und Antriebe

| Gelände | Räder | Ketten | Sprungfedern      | mit Libellenflügeln |
| ------- | ----- | ------ | ----------------- | ------------------- |
| Gras    | ✓     | ✓      | ✓                 | ✓                   |
| Matsch  | –     | ✓      | –                 | wie Antrieb         |
| Wasser  | –     | –      | –                 | ✓                   |
| Hecke   | –     | –      | – (drüber hüpfen) | –                   |
| Stein   | –     | –      | – (drüber hüpfen) | –                   |

Flügel (Rücken) erlauben zusätzlich Wasser, ändern sonst nichts. Hüpf-Pfeile gibt es nur mit
Sprungfedern.

## Datenmodell (`src/core`)

```ts
// geometrie.ts
type Richtung = 'hoch' | 'runter' | 'links' | 'rechts';
interface Feld {
  x: number;
  y: number;
}
const NACHBAR_REIHENFOLGE: readonly Richtung[] = ['hoch', 'rechts', 'runter', 'links'];

// welt.ts – unveränderlicher Teil eines Levels
type Gelaende = 'gras' | 'stein' | 'hecke' | 'wasser' | 'matsch';
interface Welt {
  breite: number;
  hoehe: number;
  gelaende: readonly Gelaende[]; // Zeile für Zeile, Index = y * breite + x
  start: Feld;
}

// Objekte: Die Regel-Rolle (art) kennt der Kern, das Aussehen gehört den Inhalten.
type ObjektArt = 'blume' | 'moehre' | 'hasenbau' | 'laterne' | 'ding';
interface ObjektStart {
  art: ObjektArt;
  feld: Feld;
  id?: string; // für Ziele wie „neben dem Pilz“
  aussehen?: string; // z. B. 'pilz', 'gluehwuermchen' bei art 'ding'; Standard = art
  hunger?: number; // Hasenbau, Standard 1
  an?: boolean; // Laterne, Standard aus
}

// zustand.ts – klein und unveränderlich; jeder Schritt erzeugt einen neuen
interface ObjektZustand {
  weg: boolean; // aufgehobene Möhre; Feld ist dann frei
  gegossen: boolean; // Blume
  hunger: number; // Hasenbau: wie viele Möhren noch fehlen
  an: boolean; // Laterne
}
interface Zustand {
  roboter: Feld;
  traegt: number; // getragene Möhren, ≤ Tragkraft (1, mit Rucksack 2)
  objekte: readonly ObjektZustand[]; // gleiche Reihenfolge wie die ObjektStart-Liste
}
function zustandsSchluessel(z: Zustand): string; // für den Löser; deckt alle Felder ab
```

Der Schrittzähler gehört nicht in den Zustand, sondern in den Interpreter. So bleibt der
Schlüssel eindeutig und die Breitensuche erkennt besuchte Zustände wieder.

```ts
// teile.ts – Fähigkeiten des Roboters ergeben sich aus den angebauten Teilen
type Steckplatz = 'antrieb' | 'werkzeug' | 'ruecken' | 'kopf';
type Faehigkeit = 'faehrtDurchMatsch' | 'fliegtUeberWasser' | 'traegtZwei';
interface TeilDef {
  id: string;
  steckplatz: Steckplatz;
  bringtKarten: readonly KartenId[];
  faehigkeiten: readonly Faehigkeit[];
}
type Ausruestung = Partial<Record<Steckplatz, string>>; // Steckplatz → Teil-Id
interface Roboterfaehigkeiten {
  karten: ReadonlySet<KartenId>;
  befahrbar: ReadonlySet<Gelaende>;
  tragkraft: number;
}
function faehigkeitenAus(ausruestung: Ausruestung, katalog: TeilKatalog): Roboterfaehigkeiten;
```

Name, Spruch, Freischalt-Bedingung und das SVG-Sprite eines Teils liegen in `src/content/teile`
und erweitern `TeilDef`. Der Kern sieht nur, was er zum Rechnen braucht.

## Karten und Befehle

```ts
type Bewegung = 'hoch' | 'runter' | 'links' | 'rechts';
type BefehlId =
  | Bewegung
  | 'huepf_hoch'
  | 'huepf_runter'
  | 'huepf_links'
  | 'huepf_rechts'
  | 'giessen'
  | 'aufheben'
  | 'ablegen'
  | 'leuchten';
type KartenId = BefehlId | 'wiederhole';
```

Jeder Befehl ist eine reine Funktion `(welt, zustand, faehigkeiten) → Schrittergebnis`. Die
Tabelle `BEFEHLE` ordnet jeder `BefehlId` ihre Kartenart (`bewegung` oder `aktion`) und ihre
Funktion zu. Neue Teile, neue Objekt-Aussehen und neue Level brauchen keine Änderung im Kern;
ein neuer Befehl (z. B. Graben) schon.

## Programm als Baum

```ts
type Knoten =
  | { typ: 'befehl'; befehl: BefehlId }
  | { typ: 'wiederhole'; mal: number; inhalt: readonly Knoten[] }; // Inhalt nur Befehle
// später: { typ: 'wenn'; … } und { typ: 'zauberspruch'; … }

type KartenPfad = readonly number[]; // [2] = dritte Karte; [2, 0] = erste Karte in der dritten
```

- Etappe 1 nutzt in der Oberfläche nur `befehl`. `wiederhole` setzt der Kern schon in Etappe 1
  um und testet es; die Oberfläche dafür kommt in Etappe 4.
- In Version 1 gibt es **keine verschachtelten Schleifen**. Das hält Oberfläche und Löser einfach.
- `wenn` und `zauberspruch` kommen erst in Etappe 6 in den Typ. Für Zaubersprüche werden die
  Knoten dann stabile `id`s bekommen, weil Index-Pfade zwischen Aufruf und Inhalt mehrdeutig
  werden.

## Ereignisse

```ts
type StoppGrund =
  | 'rand'
  | 'stein'
  | 'hecke'
  | 'wasser'
  | 'matsch'
  | 'objekt' // Bewegung/Landung geht nicht
  | 'nichtsZuGiessen'
  | 'nichtsZumAufheben'
  | 'haendeVoll'
  | 'nichtsInDerHand'
  | 'keinHungrigerHase'
  | 'nichtsZumLeuchten'
  | 'karteBrauchtTeil'; // Karte passt nicht zum Roboter

type Ereignis =
  | {
      art: 'bewegt';
      pfad: KartenPfad;
      befehl: BefehlId;
      von: Feld;
      nach: Feld;
      sprung: boolean;
      nachher: Zustand;
    }
  | {
      art: 'gewirkt';
      pfad: KartenPfad;
      befehl: BefehlId;
      wirkung: 'gegossen' | 'aufgehoben' | 'abgelegt' | 'angezuendet';
      objekte: readonly number[];
      nachher: Zustand;
    }
  | { art: 'runde'; pfad: KartenPfad; runde: number; von: number } // Wiederhole-Durchlauf
  // Ende-Ereignisse – genau eines beendet jeden Lauf:
  | {
      art: 'gestoppt';
      pfad: KartenPfad;
      befehl: BefehlId;
      grund: StoppGrund;
      objekt?: number;
      bei?: Feld;
      nachher: Zustand;
    }
  | { art: 'geschafft'; karten: number; nachher: Zustand }
  | { art: 'programmEnde'; offeneZiele: readonly Ziel[]; nachher: Zustand }
  | { art: 'schrittgrenze'; nachher: Zustand };
```

- Jedes Ereignis trägt den **Pfad zur auslösenden Karte**, auch innerhalb einer Schleife.
- Jedes Ereignis trägt den **Zustand danach**. Die Darstellung animiert vom alten zum neuen
  Zustand und kann jederzeit verlässlich neu zeichnen.
- Betroffene Objekte stehen als Index in den Ereignissen. So kann der Roboter sagen „Vorsicht,
  nicht auf die Blume!“ statt nur „da ist etwas“.
- Die Texte stehen nicht im Kern, sondern in `src/content/texte.de.ts`, zugeordnet nach
  `StoppGrund` (und bei Hüpf-Pfeilen mit eigener Formulierung: „Da kann ich nicht landen.“).

## Interpreter

```ts
function* ausfuehren(
  programm: readonly Knoten[],
  level: GeladenesLevel,
  faehigkeiten: Roboterfaehigkeiten,
  optionen?: { maxSchritte?: number },   // Standard 200
): Generator<Ereignis, void>;
```

- Läuft den Baum rekursiv ab und liefert nach jedem Befehl ein Ereignis; der Lauf endet immer mit
  genau einem Ende-Ereignis.
- Intern ruft er für jeden Befehl dieselbe reine Funktion `schritt(...)` auf, die auch der Löser
  nutzt. Spiel und Prüfer können sich also nicht widersprechen.
- Weil ein Lauf höchstens 200 Ereignisse hat, sammelt die Oberfläche beim Tippen auf „Los“ oder
  „Schritt“ **den ganzen Lauf vorab** (`[...ausfuehren(...)]`) und spielt ihn dann Ereignis für
  Ereignis ab. Das ergibt Schritt-Modus, Tempo, einen späteren „Schritt zurück“ und lässt Mira
  vorher wissen, wo es hakt.

## Ziele

```ts
type Ziel =
  | { typ: 'neben'; objekt: string } // End-Ziel: Programm endet neben dem Objekt mit dieser id
  | { typ: 'alleGegossen' } // Sofort-Ziele
  | { typ: 'alleSatt' }
  | { typ: 'alleAn' };
function erfuellt(ziel: Ziel, level: GeladenesLevel, zustand: Zustand): boolean;
```

Ein Level, dessen Ziele schon am Start erfüllt sind, wird beim Laden abgelehnt.

## Level-Dateien

Ordner `src/content/welten/<nr>-<name>/`, je Welt eine `welt.json` mit Name und Reihenfolge der
Level, je Level eine Datei `<id>.json`. Ein Test prüft, dass `id` und Dateiname übereinstimmen.

```json
{
  "id": "1-4",
  "titel": "Durstige Blume",
  "auftrag": "Gieß die Blume.",
  "raster": [". . . . .", "R . . B .", ". s . . ."],
  "objekte": {
    "B": { "art": "blume" }
  },
  "ziele": [{ "typ": "alleGegossen" }],
  "ausruestung": { "antrieb": "raeder", "werkzeug": "giesskanne" },
  "karten": ["hoch", "runter", "links", "rechts", "giessen"],
  "kartenplaetze": 6,
  "bonus": 3,
  "referenzloesung": ["rechts", "rechts", "giessen"]
}
```

**Raster:** ein Zeichen pro Feld, durch Leerzeichen getrennt.

- Feste Zeichen für das Gelände, in allen Leveln gleich, nur Kleinbuchstaben:
  `.` Gras, `s` Stein, `h` Hecke, `w` Wasser, `m` Matsch, dazu `R` für den Start (auf Gras).
- **Objekte** sind Großbuchstaben, die jedes Level unter `objekte` selbst erklärt, mit allen
  Eigenschaften: `{ "art": "ding", "aussehen": "pilz", "id": "pilz" }`,
  `{ "art": "hasenbau", "hunger": 2 }`. Ein Großbuchstabe ohne Erklärung ist ein Fehler. So fällt
  ein Tippfehler wie `M` statt `m` sofort auf.
- Ein Objekt steht immer auf Gras. Objekte auf anderem Gelände kommen, falls nötig, später als
  Liste mit Koordinaten dazu.

**Weitere Felder:**

- `ausruestung`: Teile, mit denen der Roboter startet.
- `teile` (ab Welt 2): Teile, die die Werkstatt in diesem Level anbietet. Fehlt das Feld, ist die
  Werkstatt zu. Die Liste steht im Level selbst, damit der Löser nicht vom Spielstand abhängt.
- `karten` (optional): schränkt die Palette ein, damit die ersten Level nicht überfordern.
  `"wiederhole"` ist hier eine erlaubte Karte; `wiederholeMal` (z. B. `[2, 3, 4]`) legt die
  wählbaren Zahlen fest.
- `kartenplaetze`: Länge der Programmleiste (bis 14).
- `bonus`: höchstens so viele Karten für den Bonus-Stern. Der Test prüft
  `kürzeste Lösung ≤ bonus ≤ kartenplaetze` und nennt die kürzeste Lösung.
- `referenzloesung`: ein Programm, das das Level schafft. Schleifen als
  `{ "wiederhole": 3, "inhalt": ["rechts", "rechts"] }`. In Werkstatt-Leveln als
  `{ "ausruestung": { … }, "programm": [ … ] }`.
- `erwartung` (ab Welt 2): was der Prüfer zusätzlich sicherstellen soll, z. B.
  `{ "loesbarMit": [{ "antrieb": "ketten" }] }` (2-2 geht nur mit Ketten) oder
  `{ "brauchtSchleife": true }` (3-x geht ohne Wiederhole nicht in die Kartenplätze).
  Werkstatt-Level brauchen `loesbarMit`: Genau die Ausrüstungen, die zu einem der Muster passen,
  dürfen in die Leiste passen. So fällt auf, wenn ein Level aus Versehen ohne Werkstatt geht.
- `knobel` (optional): freiwilliges Knobel-Level am Ende einer Welt. Es wartet auf das Level
  davor, hält aber den Weg in die nächste Welt nicht auf.
- `startprogramm` (optional, ab 1-6): vorgelegte Karten zum Reparieren.

Zod prüft jede Datei. `ladeLevel()` baut daraus Welt, Objektliste, Startzustand und Ziele und
lehnt fehlerhafte Raster mit genauer Meldung ab (kein oder zwei `R`, ungleiche Zeilen, unbekannte
Zeichen, Ziel-Id ohne Objekt, Ziele schon am Start erfüllt).

## Level-Prüfer (Löser)

Er beantwortet: Ist das Level lösbar? Mit wie wenigen Karten? Mit welcher Ausrüstung?

1. **Ausrüstungen aufzählen** (ab Etappe 2): ohne `teile` nur die Startausrüstung, sonst alle
   Kombinationen (pro Steckplatz ein Teil, wenige Dutzend).
2. **Ohne Schleifen** (Etappe 1): Breitensuche über Zustände; jede Karte ist ein Befehl. Die
   erste gefundene Lösung hat die wenigsten Karten.
3. **Mit Schleifen** (Etappe 4): Suche mit Kosten über Zustände. Eine Kante ist ein Element der
   obersten Ebene: eine einzelne Karte (Kosten 1) oder ein Wiederhole-Block (Kosten 1 + Zahl der
   Karten darin; Inhalte bis zur Zahl der freien Plätze, simuliert vom aktuellen Zustand aus).
   Ein Block, der stoppt, ist keine Kante; ein Block, der mittendrin das Ziel erreicht, ist eine
   Lösung zum vollen Blockpreis. Das ist exakt, nutzt die Besucht-Menge und bleibt im
   Millisekundenbereich. Eine Rechengrenze sorgt für eine klare Fehlermeldung statt Hängen.
4. **Ergebnis:** lösbar ja/nein, kürzeste Kartenzahl, eine Musterlösung, Ausrüstungen, mit denen
   es geht; dazu Warnungen (z. B. Lösung hängt an der Nachbar-Reihenfolge).

Umgesetzt in `src/content/levelpruefer.ts` (Ausrüstungen aus `alleAusruestungen` im Kern).
`npm run level` zeigt für jedes Level und jede Ausrüstung die kürzeste Lösung, praktisch beim
Bauen neuer Level (`npm run level -- 2-3` für ein einzelnes).

Die Level-Tests laufen in `npm run check`, in der GitHub Action und vor jedem Vercel-Build
(`npm run build` startet sie zuerst). Ein unlösbares Level verhindert also jede Veröffentlichung.

## Darstellung (`src/render`)

- `Szene`: ein SVG für das Spielfeld. Kacheln, Objekte und Roboter sind Komponenten. Objekte
  zeichnet die Darstellung nach `aussehen` (Pilz, Glühwürmchen …), nicht nach Regel-Rolle.
- `Zeitleiste`: kleine eigene Animations-Engine auf `requestAnimationFrame` mit Easing. Sie
  verändert pro Bild nur das `transform` des Roboters über eine Ref, ohne React neu rendern zu
  lassen. Das hält den Fire HD 10 flüssig.
- Eine Animation pro Ereignis: Schritt federnd (0,4 s), Hüpfen im Bogen, Stopp als Wackeln,
  Gießen mit Tropfen, Geschafft mit Sternen. Tempo „Schnecke“ und „Hase“ skalieren die Dauer.
- `prefers-reduced-motion`: Sprünge statt Bewegung.

## Ablauf eines Levels (`src/ui`)

`Ablaufsteuerung` sammelt beim Start den ganzen Lauf und spielt ihn ab: Ereignis animieren und
vertonen, warten, nächstes. Bei „Schritt“ wartet sie auf den nächsten Tipp. Stopp-Ereignisse
markieren die Karte rot, zeigen eine Sprechblase mit Vorlesen-Knopf und lassen den Roboter
verwirrt schauen.

## Klang und Stimme (`src/audio`)

- Ereignis → Geräusch ist eine Tabelle (`bewegt` → Schritt, Sprung → Hüpfer, `gestoppt` → Boing,
  `gegossen` → Wasser, `geschafft` → Fanfare). Etappe 1 bringt diese Grundgeräusche plus
  Tippen; Synthesizer, Musik und Sequencer folgen in Etappe 3.
- Der Vorlese-Dienst (`stimme.ts`) spielt vorab erzeugte Sprachdateien ab, über einen eigenen
  Regler im gemeinsamen Audio-Kontext. Grund: Im Kinderprofil des Fire HD 10 ist die
  Web Speech API gesperrt. Die Browser-Stimme (`browserStimme.ts`) springt nur ein, wenn zu einem
  Text keine Datei existiert.
- Sprachdateien: `npm run vertonen` (scripts/vertonen.ts) sammelt alle Spieltexte über
  `vorlesetexte()` (feste Texte, Welt-Namen, Level-Titel, Aufträge), erzeugt fehlende MP3s mit
  `say -v "Anna (Premium)"` und `lame` und schreibt `src/content/sprachdateien.json`
  (Text → Dateiname). Der Dateiname ist ein Hash aus Stimme, Tempo und Text. Ein Inhaltstest
  prüft, dass zu jedem Text eine Datei da ist und keine verwaist ist.
- Mehrere Sätze (etwa im Geschafft-Fenster) werden als Liste übergeben und nacheinander
  abgespielt, damit jeder Satz einzeln vertont bleibt.
- Der Auftrag wird beim Levelstart einmal automatisch vorgelesen, Hinweise des Roboters
  ebenfalls. Jeder Text hat zusätzlich einen Vorlesen-Knopf. Automatisches Vorlesen wird später
  im Elternbereich abschaltbar.

## Speichern (`src/save`)

```ts
interface SaveService {
  lade(): Spielstand;
  speichere(stand: Spielstand): void;
}
interface Spielstand {
  version: 2;
  level: Record<string, { sterne: 1 | 2; besteKarten: number }>;
  roboter: { name?: string; farbe: string; geaendert: number };
}
```

- `LokalerSaveService` nutzt localStorage und prüft mit Zod. Er merkt sich auch, zu welchem
  Bildercode der lokale Stand gehört.
- **Online-Speicher (Bildercode):** Der Kids-Browser auf dem Fire vergisst bei jedem Start den
  localStorage (ob auch Cookies, zeigt der Geräte-Check). Deshalb meldet sich das Kind nach „Los geht’s“ mit drei von neun
  Bildern an (`src/save/bildercode.ts`, 729 Codes). `OnlineSpeicher` (`src/save/online.ts`)
  spricht mit `/api/spielstand` (GET Status, GET Stand, PUT Stand). Die Vercel-Funktion
  (`api/spielstand.ts`, Logik in `api/_spielstand.ts`) speichert in Upstash Redis
  (Region Frankfurt) und führt jeden eingehenden Stand mit dem gespeicherten zusammen.
- **Zusammenführen ohne Verlust:** `verschmelze(a, b)` nimmt je Level die meisten Sterne und die
  wenigsten Karten; beim Roboter gewinnt der mit dem neueren `geaendert`. Ändert sich nichts,
  kommt `a` selbst zurück, damit React nicht endlos neu sendet.
- **Ablauf in der App:** Beim Start fragt sie, ob ein Online-Speicher bereit ist. Wenn ja und kein
  Code bekannt ist, kommt nach „Los geht’s“ der Bildercode. Jede Änderung geht nach 600 ms an den
  Server, die Antwort wird eingemischt. Ohne Speicher oder Netz läuft alles lokal weiter.
- Lokal und in Playwright ersetzt ein Speicher im Arbeitsspeicher die Datenbank (Vite-Plugin in
  `vite.config.ts`).
- **Migration von Anfang an:** `migriere(roh)` hebt jeden alten Stand Schritt für Schritt auf die
  aktuelle Version (Zahnräder und Kostüme kommen in Etappe 4 dazu).
- **Nie Fortschritt verlieren:** Lässt sich ein Stand nicht lesen, wird der Rohtext unter einem
  Sicherungsschlüssel aufbewahrt, bevor ein frischer Stand beginnt.

## Etappe 1 im Überblick

1. Kern: Geometrie, Welt, Zustand, Befehle (Pfeile, Gießen), Ziele, Interpreter mit Wiederhole,
   Löser als Breitensuche. Vitest für jeden Befehl, jeden Stopp-Grund, Ziele und Löser.
   Schnittstellen für Ausrüstungs-Aufzählung und Schleifen-Löser stehen, umgesetzt in Etappe 2/4.
2. Inhalte: Zod-Schema, Raster-Leser, Welt-Manifest, Teile Räder und Gießkanne, Level 1-1 bis
   1-5, Texte zu allen Stopp-Gründen.
3. Darstellung: Kacheln, Blume (durstig/blühend), Pilz, Stein, Roboter in der Szene, Zeitleiste.
4. Oberfläche: Level-Auswahl für Welt 1, Level-Bildschirm (Auftrag, Spielfeld, Palette,
   Programmleiste, Los/Schritt/Neustart, Tempo), Geschafft-Anzeige mit Sternen, Fortschritt.
5. Klang: Tippen, Schritt, Boing, Gießen, Geschafft; Auftrag automatisch vorlesen.
6. Prüfung: Playwright spielt jedes Level mit seiner Referenzlösung durch und macht Screenshots.

## Etappe 2 im Überblick

1. Kern: `werkstattAngebot` (je Steckplatz Startteil und Level-Teile), `alleAusruestungen`,
   `tausche`, `passtZu`. Die Regeln für Matsch, Hecke, Wasser, Hüpfen, Aufheben und Ablegen gab es
   schon; neue Teile brauchten keine Änderung am Kern.
2. Inhalte: Teile Ketten, Sprungfedern, Greifzange und Flügel (je eine Datei). Jedes Teil hat
   einen Spruch beim Anbauen und einen Hilfe-Satz, wenn es fehlt. `hilfreichesTeil()` sucht nach
   einem Stopp das passende Teil aus der Werkstatt des Levels. Welt 2 „Gemüsebeet“ mit 2-1 bis
   2-6 und den Knobel-Leveln 2-7 und 2-8. Zwölf Roboter-Namen mit „Hurra, ich heiße …“.
3. Darstellung: Möhre, Hasenbau mit Hunger-Blase, Möhre in der Greifzange, neue Kartenbilder
   für Hüpfen (Pfeil mit Buckel über einen Busch) sowie Aufheben und Ablegen (Möhre mit Pfeil).
4. Oberfläche: Werkstatt-Fenster aus dem Level heraus. Der Knopf ruft, wenn dem Roboter ein
   Werkzeug für die Aufgabe fehlt oder er nach einem Stopp ein Teil vorschlägt. Beim ersten Besuch
   sucht das Kind einen Namen aus. Die Level-Auswahl blättert zwischen den Welten, Level schalten
   über Weltgrenzen frei, Knobel-Level sind lila.
5. Prüfung: Playwright spielt Welt 2 mit Werkstatt durch und prüft Hinweise, Hüpf-Karten, die
   lange Leiste (bis 12 Karten in einer Reihe auf dem Fire) und Knopfgrößen.
