---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

Explainer „Radioaktivität und Kernenergie“ (Physik, Strang `physik/ionisierende-strahlung`), Issue lernapps/apps#373, Epic #376. Deutsch, nur ein Sprachbaum. Erste Version: alle 13 Bausteine der Karte, fünf Kapitel, dazu drei Sammel-Wiederholungen (recap).

## Curriculum

- Deutschland, Sekundarstufe I, Klassen 9 und 10. Die Karte `https://lernapps.net/apps/map/physik.json` gibt Stufe, `iCan` und Reihenfolge; ein Lehrplan wird nicht gebraucht (`map/physik.yaml` nennt KMK, HE, BY, NW je Baustein).
- Ohne Dosisrechnung in Sievert und ohne Zerfallsgesetz mit e-Funktion: nur Halbieren, nur Größenordnungen der Dosis.

## Competencies

Eine Seite je Baustein, Ordner = Kapitel, Seiten-ID = Baustein-ID. Reihenfolge in `src/app.yaml`: atom-kern, messen, zerfall, strahlenschutz, kernenergie.

1. `atom-kern` (Atom und Kern): recap `kern-huelle-modell` (Seite `recap-kern-huelle`), `atomaufbau`, `radioaktivitaet`
2. `messen` (Strahlung messen und abschirmen): `aktivitaet-zaehlrate`, recap `elektromagnetisches-spektrum` (`recap-spektrum`), `strahlungsarten`, `absorption-ionisierender-strahlung`
3. `zerfall` (Zerfall ist Zufall): `spontanzerfall`, `halbwertszeit`, `halbwertszeit-rechnen`
4. `strahlenschutz` (Strahlenschutz und Medizin): `biologische-wirkung`, `medizinische-nutzung`
5. `kernenergie` (Kernspaltung, Kernfusion und Endlager): recap `energieumwandlung` (`recap-energie`), `kernspaltung`, `kernfusion`, `lagerung-radioaktiver-abfaelle`

Die Karte verlangt `aktivitaet-zaehlrate` nur nach `radioaktivitaet`; sie steht vor den Strahlungsarten, weil Strahlungsarten und Abschirmung am Zählrohr erfahren werden. Die Kerne zählt das Zählrohr unregelmäßig; das führt in Kapitel 3 zu „Zerfall ist Zufall“.

## Content structure

- Eine Seite hat die Abschnitte `einstieg` (etwas tun, vor der Erklärung), `erklaerung` (Text, Figur, „Merke“-Hinweis), bei Bedienkomponenten `ausprobieren`, und `uebung`. Jede Seite hat `scope` (Prosa für den KI-Tutor), weil die App `open-task` für die Urteile hat.
- `uebung` hat mindestens vier Übungen verschiedener Art, vom Wiedererkennen über das Anwenden zu einer neuen Lage; mindestens eine Frage mit Optionen oder einen `generated`-Block.
- Kein Text über 350 Wörter, höchstens vier Textblöcke hintereinander, Figur oder Übung unter den ersten vier Blöcken.
- Du-Form, kurze Sätze, Alltag der Klasse. Sätze höchstens 20 Wörter.

## Terminology

- Kernmodell (Kugeln: Proton gefüllt mit „+“, Neutron offen mit „0“, Elektron kleiner Ring mit „−“), Protonenzahl Z, Massenzahl A, Neutronenzahl N = A − Z, Nuklid, Isotop.
- Zerfall (Alpha, Beta, Gamma), Strahlung, Halbwertszeit, Aktivität in Becquerel (Zerfälle je Sekunde), Zählrate in Impulsen je Sekunde, Nullrate (Zählrate ohne Quelle), Nettozählrate = Zählrate minus Nullrate.
- Gamma ist Strahlung ohne Masse (nicht „ohne Teilchen“). Betazerfall: ein Neutron wird zu einem Proton, und ein Elektron verlässt den Kern; das Kugelmodell zeigt das Ergebnis, nicht den Vorgang, und sagt das.
- Die Würfel sind ein Modell des Zufalls, keine Messung.
- Gemieden: „verstrahlt“ als Fachwort, „Atomkraft“ (statt Kernenergie), „Gewicht“ für Masse.

## Exercise patterns

Harte Bedingung des Owners (Regel `exercise-needs-the-page` wie ein Fehler): Keine Übung, auch nicht die erste, ist aus Alltag, Titel oder absurden Optionen lösbar; falsche Optionen sind echte Fehlvorstellungen und gleich lang; Werte liegen nah beieinander; bei einer Zeichnung stehen die Werte nicht im Aufgabentext; die Rückmeldung nennt Fehler und Weg, nie das Ergebnis; Messgeräte zeigen Zeiger und Skala; ist der Baustein selbst Ablesen oder Einsetzen, prüft die Aufgabe, was nur die Seite lehrt (Fehler in einer Auswertung finden, Gerät wählen, Vorhersage mit Begründung).

- Zu jedem `generated`-Block gehört ein naiver Löser in `test/naiv/<kapitel>.ts` (Standardexport: Block-ID → Löser, Alltagsregel als Kommentar); `test/naiv.test.ts` verlangt mindestens 70 % falsche Antworten auf den Seeds 1 bis 67 und schlägt fehl, wenn ein Block keinen Löser hat. Aufgabenkomponenten testen ihre `naiv`-Funktion in ihrer Testdatei.

| Muster | Form | Fest | Variabel |
|---|---|---|---|
| Prognose Würfel | `WuerfelAufgabe` art `prognose` | Würfelkurve, Regel „gleicher Anteil“ | Zahl der Würfel, Seiten, Würfe |
| Halbwertszeit ablesen | `WuerfelAufgabe` art `ablesen` | glatte Kurve, Start nicht 100 | Start, Halbwertszeit, Zeiteinheit |
| Proben vergleichen | `WuerfelAufgabe` art `vergleich` | zwei Kurven, eigener Startwert | Start, Halbwertszeit |
| Ablesung prüfen | `WuerfelAufgabe` art `fehler` | Kreuz auf der Kurve | Lage des Kreuzes |
| Fehlvorstellung | `single-choice`, `multiple-choice`, `true-false` | Frage der Stufe | Optionen mit `info` |

(Die Muster der übrigen Komponenten stehen unter „Figures“, sobald sie gebaut sind.)

## Figures

- Alle Figuren sind Komponenten aus `src/components/` (SVG mit den Farbvariablen des Explainers, keine eigenen Farben; Bedeutung durch Form, Strich und Beschriftung). Ohne JavaScript stehen `nojs` und `describe`.
- `Kurve.vue` (Hilfskomponente): Kurve mit Achsen, Skala, Hilfslinie, Kreuz; Schrift 12 im Bild.
- `WuerfelZerfall` (Anzeige): 100 Würfel im Raster zu 10 Spalten, Wurf für Wurf, ein Wurf dauert 2 s (1 s rollen, 1 s markieren), bleibt stehen; `prefers-reduced-motion`: sofort fertig. Zerfallen = höchste Zahl: gestrichelter dicker Rahmen mit Kreuz, danach leerer Platz.
- Echtzeit: Animationen laufen mit der Uhr (`performance.now()`), nie schneller als die Wirklichkeit. Test: `Zerfall.test.ts` (`phaseBei`) und `WuerfelZerfall.test.ts`.
- Rechenkern `Zerfall.ts` (Würfel, Kurve), `Zufall.ts` (Zufall je Seed). Anzeige und Prüfung rechnen mit demselben Code.
- Jede Komponente bleibt unter 20 kB gzip.

## Sources

Karte `map/physik.yaml`; Bundesamt für Strahlenschutz (BfS) für Dosiswerte und Endlager, mit Stand und Unsicherheit auf der Seite. Keine Fremdbilder, keine Zitate.

## Adding a chapter or round

1. Baustein-ID und „Ich kann“-Satz aus `https://lernapps.net/apps/map/physik.json` nehmen; ein Baustein, den die Karte nicht hat, geht als Vorschlag an `lernapps/apps`.
2. Ordner `src/<kapitel>/` mit `chapter.yaml` anlegen, in `src/app.yaml` unter `chapters` eintragen.
3. Seite nach dem Muster von `src/zerfall/spontanzerfall.yaml` anlegen, `competencies: [<id>]`, `scope` schreiben.
4. Fehlt eine Aufgabenart, die Komponente und ihren Test erweitern (mit `naiv`).
5. Test mit naivem Löser für jeden neuen `generated`-Block, dann `npx --no -- lernapps check`, Laientest, Commit.

## Rules learned from mistakes

- Rechenaufgaben aus Alltagsformeln löst ein Laie ohne die Seite. Prüfe Darstellung, Fehlvorstellungen und Auswertungsfehler.
- Ein Aufgabentext darf Zahlen nicht nennen, wenn sie in der Zeichnung stehen.
- Benachbarte Seeds geben bei einem einfachen Zufallsgenerator fast gleiche Aufgaben: `Zufall.ts` mischt den Seed vorher.
- Eine Vorhersage mit einem Schritt (nächster Wurf) löst „gleich viele wie zuletzt“ fast richtig: Frage drei Schritte weiter.
