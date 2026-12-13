# Tüftelbot – Spielkonzept

Ein Roboter, den ein Kind selbst baut und mit Befehlskarten programmiert. In der Werkstatt
steckt es ihm Räder, eine Greifzange oder Libellenflügel an. Dann legt es Karten in eine Reihe
und tippt auf „Los“. Erst jetzt führt der Roboter das Programm aus und hilft im verwilderten
Zaubergarten.

Quelle: docs/umsetzungsplan.html (ursprünglicher Plan mit interaktiver Demo und Design-Studien).
Dieses Dokument ist die gepflegte Fassung. Wo es vom Plan abweicht, gilt dieses Dokument.

|             |                                                                   |
| ----------- | ----------------------------------------------------------------- |
| Für         | Tochter, 7 Jahre, 1. Klasse                                       |
| Gerät       | Kindle Fire HD 10, Amazon-Kids-Profil; außerdem Laptop im Browser |
| Welten      | Garten & Tiere, Fantasie & Magie                                  |
| Erklärungen | kurze Lesetexte, jede Zeile mit Vorlesen-Knopf                    |
| Gebaut mit  | Claude Code, GitHub, Vercel                                       |
| Termin      | keiner – gründlich statt schnell                                  |

„Tüftelbot“ ist ein Arbeitstitel. Den richtigen Namen gibt das Kind seinem Roboter beim ersten Start.

## Entscheidungen gegenüber dem Plan (Stand 9.12.2026)

| Thema               | Entscheidung                                                                 | Grund                                                                       |
| ------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Zielgerät           | Fire HD 10 mit Amazon-Kids-Profil, Hauptgröße 1280 × 672 CSS-Pixel           | Gerät der Tochter. Breit und niedrig, schwacher Prozessor.                  |
| Wo Aktionen wirken  | Auf einem **Nachbarfeld**. Blumen, Pilze, Hasenbaue sind Hindernisse.        | „Fahr zur Blume“ heißt: davor anhalten. Gießen wirkt hinüber.               |
| Hüpfen              | **Vier Hüpf-Pfeile** mit fester Richtung statt einer Hüpf-Karte              | Der Kern braucht keine Blickrichtung; passt zur Regel „Richtungen absolut“. |
| Ton in Etappe 1     | Grundversion: Vorlesen-Knopf und wenige Geräusche                            | Spieltest mit einer Erstklässlerin braucht Ton und Vorlesen.                |
| Level 1-5, 1-6      | 1-5 in Etappe 1, 1-6 in Etappe 4 (braucht Mira)                              | Fehlten im Fahrplan.                                                        |
| Kartenplätze        | pro Level festgelegt, bis 14; die Leiste bricht in zwei Reihen um            | Level 2-6 braucht etwa 12 Karten.                                           |
| Sterne              | zwei: einer fürs Lösen, ein Bonus-Stern für ein kurzes Programm              | Die Bildschirm-Skizze zeigte drei.                                          |
| Werkstatt in Welt 1 | Level legen die Startausrüstung fest; die Werkstatt öffnet ab 2-1            | 1-4 braucht die Gießkanne vor der Werkstatt.                                |
| Akku (Welt 3)       | nicht in Version 1                                                           | Schleifen werden über begrenzte Kartenplätze spannend.                      |
| Löser               | probiert alle Teile-Kombinationen; für Schleifen sucht er über Programmbäume | Breitensuche über Zustände findet sonst nicht das kürzeste Programm.        |
| Code-Bezeichner     | Deutsch ohne Umlaute                                                         | Passt zu Level-Dateien, Doku, Commits.                                      |

## Worum es geht

Programmieren heißt: einer Maschine vorher genau sagen, was sie tun soll – und dann zuschauen,
ob sie es richtig verstanden hat. Das Kind plant erst und sieht dann, was passiert. Klappt es
nicht, sucht es mit dem Marienkäfer Mira den Fehler. Ein Fehler ist nie ein Verlieren, sondern
der spannendste Teil.

Die Robotik steckt in der Werkstatt: Ein Roboter kann nur das, wofür er gebaut ist. Ohne
Gießkanne kein Gießen, ohne Flügel kein Weg über den Teich.

### Was sie dabei lernt

| Grundidee                   | So erlebt sie es im Spiel                                                                       | Ab Welt |
| --------------------------- | ----------------------------------------------------------------------------------------------- | ------- |
| Reihenfolge                 | Pfeilkarten in der richtigen Reihenfolge legen, damit der Roboter zur Blume findet.             | 1       |
| Fehler finden               | Der Roboter bleibt stehen, die falsche Karte leuchtet rot. Sie tauscht sie aus und startet neu. | 1       |
| Zerlegen                    | Große Aufgabe in Teile teilen: erst zur Möhre, dann zum Hasen.                                  | 2       |
| Das passende Werkzeug       | Für Matsch braucht es Ketten, für den Teich Flügel.                                             | 2       |
| Wiederholung                | „Wiederhole 3×“ spart Karten, wenn der Weg ein Muster hat.                                      | 3       |
| Sensoren und Entscheidungen | Das Farbauge sieht rote Seerosen: „Wenn rot, dann hüpfen“.                                      | 4       |
| Eigene Befehle              | Mehrere Karten werden zu einem Zauberspruch.                                                    | 5       |

### Leitplanken

- **Tablet und Laptop:** Alles geht per Tippen. Ziehen ist ein Zusatz. Querformat, jede
  Schaltfläche mindestens 64 × 64 Pixel.
- **Browser-Stimme plus kurze Lesetexte:** Jeder Satz hat höchstens acht Wörter und daneben
  einen Vorlesen-Knopf. Schrift: Andika, für Leseanfänger entworfen.
- **Garten und Fantasie:** Der Roboter hilft der Eule Ottilie in ihrem verwilderten Zaubergarten.
- **Kein fester Termin:** Nach jeder Etappe ist das Spiel spielbar, und die Tochter testet mit.

## So läuft eine Runde

Jedes Level folgt derselben Schleife. Sie dauert zwei bis fünf Minuten und endet mit einem Erfolg.

1. **Auftrag hören.** Eule Ottilie sagt in einem Satz, was zu tun ist. Der Satz steht auch da.
2. **Roboter bauen.** In der Werkstatt wählt sie Antrieb, Werkzeug und Rückenteil (ab Welt 2).
3. **Programmieren.** Karten antippen oder in die Leiste ziehen. Die Leiste hat eine begrenzte
   Zahl Plätze.
4. **Ausprobieren.** „Los“ spielt alles ab, „Schritt“ eine Karte nach der anderen. Die aktive
   Karte hebt sich an.
5. **Fehler finden.** Stoppt der Roboter, leuchtet die Karte rot, und der Roboter sagt, was los
   ist. Mira hilft nach Bedarf.
6. **Belohnung.** Die Blume blüht, der Hase hüpft. Es gibt Zahnräder und manchmal ein neues Teil.

### Regeln, damit es nicht frustriert

- Keine Zeitlimits, keine Leben, kein Game Over. Ein Fehlversuch kostet nichts.
- Hilfe in Stufen: Nach zwei Fehlversuchen zeigt Mira, wo es hakt. Nach vier legt sie die
  erste richtige Karte hin.
- Ein Stern fürs Lösen. Ein Bonus-Stern für ein besonders kurzes Programm, freiwillig.
- Richtungen sind absolut: Der Pfeil nach rechts heißt „nach rechts“, egal wohin der Roboter
  schaut. Drehen aus Sicht des Roboters kommt höchstens später als Profi-Karte.
- Jeder Tipp bekommt sofort eine Antwort: ein kleines Geräusch und ein Wackeln.
- Farbe nie allein: Jede Kartenart hat auch ein eigenes Symbol und eine eigene Eckform.
- Nach drei Leveln eine natürliche Pause: Ottilie gähnt, der Garten geht schlafen.
- Ein Elternbereich hinter einer kleinen Rechenaufgabe. Keine Werbung, keine Käufe, kein Tracking.

## Fünf Welten, ein Lernpfad

Jede Welt bringt genau eine neue Programmier-Idee und ein neues Robotik-Thema. Version 1
umfasst Welt 1 und 2 sowie drei Level aus Welt 3 als Ausblick auf Schleifen.

| Welt               | Geschichte                                                    | Programmier-Idee           | Robotik-Idee                            | Neue Teile                                       | Neue Karten                    |
| ------------------ | ------------------------------------------------------------- | -------------------------- | --------------------------------------- | ------------------------------------------------ | ------------------------------ |
| 1 Wiesengarten     | Die Blumen sind durstig, der Weg ist voller Steine.           | Reihenfolge, Fehler finden | Ein Antrieb bewegt den Roboter          | Räder, Gießkanne                                 | Pfeile, Gießen                 |
| 2 Gemüsebeet       | Die Hasen haben Hunger, Matsch und Hecken versperren den Weg. | Aufgaben zerlegen          | Jedes Gelände braucht das passende Teil | Greifzange, Ketten, Sprungfedern, Libellenflügel | Aufheben, Ablegen, Hüpf-Pfeile |
| 3 Glühwürmchenwald | Im dunklen Wald müssen die Laternen wieder leuchten.          | Schleifen                  | (Akku später)                           | Laterne, Rucksack, Schaufel                      | Wiederhole, Leuchten, Graben   |
| 4 Feenteich        | Bunte Seerosen zeigen, wo es sicher langgeht.                 | Wenn … dann                | Sensoren: sehen, entscheiden, handeln   | Farbauge                                         | Wenn rot / blau / gelb         |
| 5 Drachenschloss   | Ein verschlafener Drache bewacht das Tor.                     | Eigene Befehle             | Alle Teile arbeiten zusammen            | Magnet, zweiter Werkzeugplatz                    | Zauberspruch                   |

## Die ersten Level

Kürzel: Pfeile sind Bewegungskarten, ⤳→ usw. sind Hüpf-Pfeile, G = Gießen, A = Aufheben,
L = Ablegen, W3(…) = Wiederhole 3×. Die genauen Karten, Lösungen und Bonus-Grenzen legt der
Level-Prüfer fest. Aktionen wirken aufs Nachbarfeld.

| Level | Name                        | Spieltext                               | Neu dabei                           | Lösungsidee                             | Etappe |
| ----- | --------------------------- | --------------------------------------- | ----------------------------------- | --------------------------------------- | ------ |
| 1-1   | Hallo, Roboter!             | „Fahr zur Blume.“                       | Pfeilkarte, Los-Knopf               | → → (bis vor die Blume)                 | 1      |
| 1-2   | Um die Ecke                 | „Fahr zum Pilz.“                        | Zwei Richtungen                     | → → ↓                                   | 1      |
| 1-3   | Steine im Weg               | „Fahr um die Steine.“                   | Umweg planen                        | ↓ → → → ↑                               | 1      |
| 1-4   | Durstige Blume              | „Gieß die Blume.“                       | Gießkanne, Karte Gießen             | → → G                                   | 1      |
| 1-5   | Drei Blumen                 | „Gieß alle Blumen.“                     | Mehrere Ziele                       | → G → → G ↓ G                           | 1      |
| 1-6   | Mira hilft                  | „Hier stimmt was nicht.“                | Fertiges Programm reparieren        | eine Karte tauschen                     | 4      |
| 2-1   | Die Werkstatt               | „Bring die Möhre zum Hasen.“            | Werkstatt, Greifzange, Name         | Zange anbauen, dann ↓ → → A → → → L (8) | 2      |
| 2-2   | Matschweg                   | „Bring die Möhre durch den Matsch.“     | Ketten statt Räder                  | hin durch den Matsch und zurück (9)     | 2      |
| 2-3   | Die Hecke                   | „Spring über die Hecken.“               | Sprungfedern, Hüpf-Pfeile           | → ⤳→ G ⤳↓ → ⤳→ G (7)                    | 2      |
| 2-4   | Der Teich                   | „Flieg zur Möhre. Bring sie zum Hasen.“ | Flügel, Möhre auf einer Insel       | 9 Karten                                | 2      |
| 2-5   | Welches Teil?               | „Gieß die zwei Blumen.“                 | Teil selbst wählen, beide gehen     | Federn 6 Karten, Flügel 9               | 2      |
| 2-6   | Großer Erntetag             | „Bring beide Möhren zum Hasen.“         | Zwei Teile tauschen, Hase will zwei | 10 Karten                               | 2      |
| 2-7   | Matsch oder Hecke? (Knobel) | „Gieß die zwei Blumen.“                 | Welcher Antrieb ist kürzer?         | Federn 8 Karten, Ketten 12              | 2      |
| 2-8   | Alles zusammen (Knobel)     | „Bring beide Möhren zum Hasen.“         | Alle drei Steckplätze               | Federn, Zange, Flügel: 10               | 2      |
| 3-1   | Immer geradeaus             | „Fahr zur Laterne.“                     | Wiederhole, nur 3 Kartenplätze      | W3(→ →)                                 | 4      |
| 3-2   | Die Treppe                  | „Klettere zum Glühwürmchen.“            | Muster erkennen                     | W3(→ ↑)                                 | 4      |
| 3-3   | Laternenweg                 | „Mach alle Laternen an.“                | Laterne, Leuchten in der Schleife   | W4(→ Leuchten)                          | 4      |

## Der Roboter-Baukasten

Der Roboter hat vier Steckplätze: Antrieb, Werkzeug, Rücken und Kopf. Jedes Teil bringt neue
Karten mit oder erlaubt neues Gelände. Kostüme und Farben sind eine eigene Ebene, reine
Verzierung. Wer den Roboter stärker machen will, baut Teile an; wer ihn hübsch machen will,
geht in den Kostümschrank.

| Teil           | Steckplatz | Kann                                          | Ab        |
| -------------- | ---------- | --------------------------------------------- | --------- |
| Räder          | Antrieb    | Fährt auf Gras und Wegen                      | Anfang    |
| Ketten         | Antrieb    | Fährt auch durch Matsch                       | Level 2-2 |
| Sprungfedern   | Antrieb    | Bringt die Hüpf-Pfeile: springt über ein Feld | Level 2-3 |
| Gießkanne      | Werkzeug   | Bringt Gießen                                 | Level 1-4 |
| Greifzange     | Werkzeug   | Bringt Aufheben und Ablegen                   | Level 2-1 |
| Libellenflügel | Rücken     | Fliegt über Wasser                            | Level 2-4 |
| Laterne        | Rücken     | Bringt Leuchten                               | Welt 3    |
| Rucksack       | Rücken     | Trägt zwei Dinge auf einmal                   | Welt 3    |
| Schaufel       | Werkzeug   | Bringt Graben: findet vergrabene Samen        | Welt 3    |
| Farbauge       | Kopf       | Sieht Farben, bringt die Wenn-Karte           | Welt 4    |
| Magnet         | Werkzeug   | Zieht Metallteile heran                       | Welt 5    |

Belohnung für Welt 5: ein zweiter Werkzeugplatz.

## Befehlskarten

Jede Kartenart hat eine Farbe, eine Eckform und ein Symbol. Wiederhole- und Wenn-Karten sind
Behälter, in die man andere Karten legt.

| Kartenart    | Farbe      | Ecke     | Beispiele                                | Ab Welt |
| ------------ | ---------- | -------- | ---------------------------------------- | ------- |
| Bewegung     | Himmelblau | Kreis    | hoch, runter, links, rechts, Hüpf-Pfeile | 1       |
| Aktion       | Sonnengelb | Quadrat  | gießen, aufheben, ablegen, leuchten      | 1       |
| Wiederhole   | Blattgrün  | Schleife | Wiederhole 2× bis 5×                     | 3       |
| Wenn         | Blütenrosa | Raute    | wenn rot, wenn blau, wenn gelb           | 4       |
| Zauberspruch | Flieder    | Stern    | eigene Karte aus mehreren Karten         | 5       |

## Kostümschrank

Für gelöste Level gibt es Zahnräder. Damit kauft sie Kostüme: Blumenkranz (5), Hasenohren (8),
Zauberhut (12), Krone (15), Einhorn-Horn (20) und eine Wichtelmütze (10), die nur im Dezember
erscheint.

## Figuren

- **Der Roboter:** bekommt vom Kind einen Namen. Sein Bildschirm-Gesicht zeigt Gefühle:
  fröhlich, verwirrt, staunend.
- **Eule Ottilie:** Gärtnerin des Zaubergartens. Gibt die Aufträge, immer in einem kurzen Satz.
- **Marienkäfer Mira:** findet Bugs – ganz wörtlich. Hilft beim Fehlersuchen.

## Bildschirme

- **Level-Bildschirm** (Querformat): oben der Auftrag mit Vorlesen-Knopf, links das Spielfeld,
  rechts Roboter und Karten, unten die Programmleiste und ein großer Los-Knopf.
- **Weltkarte:** ein Pfad durch den Zaubergarten. Gelöste Level tragen Sterne, gesperrte Welten
  liegen im Nebel.

## Klang, Musik und Stimme

Geräusche und Musik werden nicht aufgenommen oder heruntergeladen. Die Web Audio API erzeugt sie
aus Oszillatoren, Rauschen und Lautstärke-Kurven. Nur die Stimme kommt aus Dateien (siehe unten).

- Jeder Tipp hat einen leisen Klick, jede Aktion ihren eigenen Ton.
- Fehler klingen freundlich wie ein „Boing“, nie nach Alarm.
- Jede Welt hat eine leise Musikschleife in Pentatonik.
- Musik und Effekte sind getrennt regelbar. Beim Vorlesen wird die Musik leiser.
- Ton startet erst nach dem ersten Tippen („Los geht’s“).
- Stimme: Auf dem Fire HD 10 hat sich gezeigt, dass das Kinderprofil die Browser-Stimme sperrt.
  Deshalb wird jeder Spieltext einmalig auf dem Mac mit der Stimme „Anna (Premium)“ als MP3
  erzeugt und mitgeliefert (`npm run vertonen`, etwa 10 KB pro Satz). So klingt sie auf jedem
  Gerät gleich.

## Technik

| Baustein     | Wahl                                       | Warum                                                              |
| ------------ | ------------------------------------------ | ------------------------------------------------------------------ |
| Sprache      | TypeScript, streng                         | Typen fangen Fehler in Level-Daten früh ab.                        |
| Build        | Vite                                       | Schnell, statische Seite – ideal für Vercel.                       |
| Oberfläche   | React                                      | Menüs, Werkstatt, Programmleiste, Elternbereich.                   |
| Spielwelt    | Eigene Engine auf SVG                      | Scharf auf jedem Display. Teile und Kostüme sind Komponenten.      |
| Animation    | Eigene Zeitleiste mit Easing               | Ein Programmschritt ergibt eine Animation.                         |
| Klang        | Web Audio API, eigener Synth und Sequencer | Keine Audiodateien.                                                |
| Stimme       | Sprachdateien, vorab mit macOS „Anna“      | Fire-Kinderprofil sperrt die Web Speech API.                       |
| Daten prüfen | Zod                                        | Jede Level-Datei wird geprüft.                                     |
| Tests        | Vitest und Playwright                      | Logik-Tests plus Screenshots (Fire HD 10, 1024 × 768, 1440 × 900). |
| Offline      | PWA mit Service Worker (Etappe 5)          | Im Amazon-Kids-Profil vermutlich nicht nutzbar, noch zu klären.    |
| Speichern    | localStorage hinter einer Schnittstelle    | Später Cloud-Speicher ohne Umbau.                                  |
| Hosting      | GitHub und Vercel                          | Vorschau-Adresse je Pull Request.                                  |

Grundsatz: Der Kern kennt keinen Bildschirm. Er rechnet nur aus, was passiert, und meldet es als
Ereignisse. Die Darstellung macht daraus Animationen, der Klang Geräusche. Details in
docs/architektur.md.

## Fahrplan

Ein Abend sind etwa zwei Stunden mit Claude Code.

| Etappe                              | Inhalt                                                                                                  | Fertig, wenn                                                            | Testfrage                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 0 Fundament                         | Projekt, Tests, CI, Startseite, Geräte-Check, Architektur                                               | Startseite läuft, `npm run check` grün, docs/architektur.md freigegeben | –                                                                           |
| 1 Erster spielbarer Kern            | Kern, Interpreter, Level-Bildschirm, Level 1-1 bis 1-5, Vorlesen und Grundgeräusche                     | Level 1-1 bis 1-5 auf dem Tablet spielbar, jedes Level mit grünem Test  | Versteht sie ohne Erklärung, dass sie erst Karten legt und dann startet?    |
| 2 Werkstatt und Teile               | Teile-System, Werkstatt, Namensgebung, Level 2-1 bis 2-6 und 2 Knobel-Level                             | Ein neues Teil braucht nur eine Datei plus Listeneintrag                | Geht sie von selbst in die Werkstatt, wenn der Roboter sagt, was ihm fehlt? |
| 3 Klang und Stimme                  | Synthesizer, Sequencer, Musik je Welt, Vorlese-Warteschlange                                            | Keine Audiodatei im Repo, Musik läuft zehn Minuten ohne Knacken         | Welche Geräusche mag sie, welche nerven?                                    |
| 4 Weltkarte, Belohnungen, Schleifen | Weltkarte, Sterne, Zahnräder, Kostüme, Mira, Wiederhole, Löser für Schleifen, Level 1-6 und 3-1 bis 3-3 | 15 Level geprüft, Fortschritt bleibt nach Neuladen                      | Merkt sie, dass Wiederhole Arbeit spart?                                    |
| 5 Feinschliff                       | Elternbereich, Profile, Einstellungen, Leistung, Offline-Frage für Amazon Kids                          | Läuft stabil im Kids-Profil auf dem Fire                                | –                                                                           |
| 6 Mehr Welten, Editor               | Wenn-Karten, Zaubersprüche, Level-Editor                                                                | –                                                                       | „Bau ein Level für Papa.“                                                   |
| 7 Öffentlich                        | Eltern-Konten, Impressum, Datenschutz (Online-Speicher kam vorgezogen)                                  | –                                                                       | –                                                                           |

## Später öffentlich

- Konten nur für Eltern (DSGVO Art. 8). Kinder bekommen Profile ohne echte Namen.
- Datensparsam: kein Tracking, keine Werbung, keine extern geladenen Schriften.
- Pflichtseiten: Impressum, Datenschutzerklärung, Auftragsverarbeitung, Daten in der EU.
- Vercel Hobby ist für private Projekte; für öffentlich/kommerziell den Pro-Tarif prüfen.
- Geteilte Level nur aus vorgegebenen Bausteinen, ohne freien Text.
- Alle Texte liegen in einer Textdatei; Englisch ist eine Übersetzung, kein Umbau.

## Tipps

- Vorher „Roboter“ im Wohnzimmer spielen: Papa ist der Roboter, sie legt Pfeilkarten aus Papier.
- Früh testen, zuschauen, nicht helfen. Wo sie stockt, ist das Spiel noch nicht klar genug.
- Sie mitgestalten lassen: Name, Lieblingsfarbe, ein Level auf Karopapier.
- Stimme auf ihrem Gerät testen.
- Neue Ideen in docs/ideen.md sammeln. Erst wenn Version 1.0 läuft, kommen neue Welten.
- Kurze Sitzungen: drei Level und dann eine Pause.
