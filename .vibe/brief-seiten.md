# Auftrag: Seiten für den Explainer „Radioaktivität und Kernenergie“ schreiben

Explainer für Physik, Klassen 9-10, Strang `physik/ionisierende-strahlung` (Issue lernapps/apps#373). Nur Deutsch. Du schreibst Seiten (YAML) und, wo nötig, Daten und Tests in einem eigenen Git-Worktree. Du pushst nichts, öffnest keinen PR, änderst nie `main`, `work` oder fremde Dateien, rufst `lernapps plan` nicht auf und änderst `src/components/` nur, wenn dein Auftrag es sagt.

## Zuerst lesen (ganz)
1. `AGENTS.md` im Worktree, `.agents/skills/app-content/SKILL.md` (Inhaltsleitfaden dieser App), `.agents/skills/lernapps-explainer/SKILL.md` und dessen `references/blocks.md`, `exercises.md`, `structure.md`; `.agents/skills/lernapps-content-questions/references/question-types.md`; `.agents/skills/lernapps-explainer-design/references/rules.md`; `.agents/skills/lernapps-exercise-patterns/SKILL.md`.
2. Die Musterseite `src/zerfall/spontanzerfall.yaml` (Aufbau, Ton, Abschnitte `einstieg`, `erklaerung`, `uebung`, `scope`, Komponentenblock mit `examples`).
3. Aus dem Vorbild `/Users/oliverjaegle/projects/privat/lernapps/physik-bewegung-kraft/`: `.vibe/laientest.md` (die Fehler, die du vermeidest), eine Seite wie `src/fall-wurf/*.yaml` (generated mit Datendatei) und `test/naiv/*.ts`.
4. Die Karte: `https://lernapps.net/apps/map/physik.json` (iCan und requires deiner Bausteine). Du änderst die Karte nicht.

## Harte Bedingungen (Regel `exercise-needs-the-page` wie ein Fehler)
- Keine Übung, auch nicht die erste, ist aus Alltag, Titel oder absurden Optionen lösbar. Prüfe jede Übung selbst: Kann ein Mensch der Klasse 9 ohne die Seite sie richtig lösen? Dann ersetze sie.
- Werte nah beieinander: Schätzen entscheidet nicht, erst die Regel der Seite.
- Falsche Optionen sind echte Fehlvorstellungen, alle Optionen gleich lang und gleich gebaut, die richtige steht nicht immer an derselben Stelle und ist nicht die längste. Jede Option hat `info`, jede Frage `explanation`.
- Die Rückmeldung nach falscher Antwort nennt den Fehler und den Weg, nie das Ergebnis (`mistakes` bei `generated`, `info` bei Optionen).
- Wo eine Zeichnung ist, stehen die Werte nicht im Aufgabentext.
- Ist der Baustein selbst Ablesen, Einsetzen oder Dreisatz, prüft die Aufgabe, was nur die Seite lehrt: Fehler in einer Auswertung finden, Gerät oder Messbereich wählen, Ablesefehler erklären, Vorhersage mit Begründung.
- Zu jedem `generated`-Block zuerst einen Eintrag in `test/naiv/<kapitel>.ts` (siehe `test/naiv/_beispiel.ts`, Standardexport: Block-ID → Löser nach Alltagsregel, die Regel als Kommentar). `test/naiv.test.ts` verlangt: auf den Seeds 1 bis 67 liegt der naive Löser auf mindestens 70 % falsch. Sonst ist der Bereich zu leicht: ändere Werte, nicht die Schwelle.
- Keine eigenen Farben, kein Punktestand, kein Zeitdruck. Pro Seite mindestens vier Übungen verschiedener Art (nicht fast nur Auswahlfragen), von Wiedererkennen über Anwenden zu einer neuen Lage; mindestens eine Frage oder ein `generated`.
- Jede Seite: `competencies: [<baustein-id>]`, `scope` (Prosa, was die Seite lehrt, wie in der Musterseite), eine Zeile Ziel am Anfang („Nach dieser Seite kannst du …“), unbekannte Wörter erklärt, wo sie zuerst vorkommen. Höchstens 350 Wörter Text je Seite, höchstens vier Textblöcke hintereinander, Figur oder Übung unter den ersten vier Blöcken. Du-Form, kurze Sätze (höchstens 20 Wörter), konkrete Wörter, kein Füllwerk.
- Fachlich: Gamma ist Strahlung ohne Masse (nicht „ohne Teilchen“). Würfel sind ein Modell des Zufalls, keine Messung. Dosiswerte und Endlager mit Quelle (Bundesamt für Strahlenschutz, bfs.de) und Unsicherheit („etwa“, Spanne, Stand), nie als genaue Zahl. Urteile: Kriterien offenlegen, mehr als ein Ergebnis zulassen. Prüfe jeden Fakt gegen eine Quelle (nutze die Websuche) und nenne unsichere Stellen im Bericht.
- Formeln nur mit den erlaubten LaTeX-Befehlen (`references/blocks.md`). Texte mit „: “ oder Komma in YAML in Anführungszeichen.

## Arbeitsweise
- Du arbeitest im Worktree, den dein Auftrag nennt. `node_modules` ist dorthin verlinkt. Baue nach jeder Seite mit `npx vp build` (eine Meldung `Datei:Zeile: …` sagt, was zu tun ist), vor dem Commit `npx vp check --fix`, dann `npx vp test run`. Am Ende `npx --no -- lernapps check` (ein Hinweis `prerequisites-in-order` zu Bausteinen anderer Kapitel ist erwartet).
- Commit mit `git -c commit.gpgsign=false commit` (nie `--no-verify`), nur Dateien, die dir gehören, mit `git add <Pfad>`.
- Beispiele (`examples`) einer Komponente mit `seed` binden an die Aufgabe des Seeds: Lösung per `node -e 'import("./src/components/X.ts").then(...)'` bestimmen (Node führt .ts direkt aus).
- Deine Registrierung: Kapitel in `src/app.yaml` unter `chapters` und `chapter.yaml`. Ich führe die Zweige zusammen und löse Konflikte in `app.yaml` selbst.
- Bericht am Ende (kurz): Dateien, Zahl der Übungen je Seite und Art, je Seite die Übungen, von denen du meinst, ein Laie löse sie ohne die Seite, offene Faktenfragen mit Quelle, Ergebnis von build, check und test.

## Komponenten, die es gibt (nicht ändern)
- `WuerfelZerfall` (Anzeige): Props `name`, `n0` (50 oder 100), `seiten` (3, 6, 12), `wuerfe` (Standard 20), `seed`, `stellbar: [n0, seiten]`, `zeigen: [haelfte, halbwertszeit]`, dazu `nojs`.
- `WuerfelAufgabe` (Übung, braucht `examples` mit accepted und rejected, Beispiel in der Musterseite): `art` ∈ `prognose` (nach drei weiteren Würfen), `ablesen` (Halbwertszeit an glatter Kurve, Start nie 100, Zahl in der Einheit der Kurve), `vergleich` (zwei Proben; Antworten `A`, `B`, `gleich`), `fehler` (Kreuz auf der Kurve; Antworten `richtig`, `fuenfzig`, `viertel`, `ende`), `frage` (Text über der Kurve). Die Antworten der Beispiele per Seed bestimmst du mit Node aus `src/components/WuerfelAufgabe.ts` (`generate`, `solution`).
- Weitere Komponenten (Zählrohr, Kernmodell) baut jemand anderes; nutze sie nicht.
