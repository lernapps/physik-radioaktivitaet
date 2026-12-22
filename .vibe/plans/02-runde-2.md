---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 1 }
---

# Increment: runde-2

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-21. Explore, Plan, Code, Commit.*

## Goal

Lernende lösen keine Übung mehr ohne die Seite: Die Übungen aus Issue #2 (Laientest der ersten Version) werden schwerer, jede interaktive Komponente wird beim ersten Einsatz mit einer kleinen Geschichte eingeführt, Bedienung und Begriffe der Komponenten sind in der ganzen App gleich, und nichts Ungenutztes bleibt stehen. Keine neuen Bausteine.

## Key decisions

- Auftrag: Orchestrator-Session für den Owner (Epic lernapps/apps#376, Issue lernapps/physik-radioaktivitaet#2), autonomes Arbeiten erteilt. Checkpoints gehen als Nachricht an den Orchestrator.
- Branch `runde-2` ab `origin/main` statt `increment/02-runde-2`: Der Auftrag nennt diesen Branch ausdrücklich; gepusht wird nur `runde-2`, nie `main`, nicht gemergt.
- Keine neuen Bausteine, keine neuen Seiten; Seiten-IDs, URLs und Tutorregeln bleiben gleich.
- Hebel für „braucht die Seite“: Werte, die die Seite lehrt (Halbwertszeiten, Aufbau von Deuterium und Tritium, Dosen), stehen nur noch in Tabelle oder Text der Seite, nicht in der Aufgabe; Aufgaben fragen nach Auswertungsfehlern, Vorhersagen und gemischten Fällen statt nach einer Rechnung, die man aus dem Alltag kennt. Dieser Hebel hat in Runde 2 der ersten Version gewirkt (`untersuchung-in-tagen`: nicht lösbar). (guess)
- Naive Löser: für `generated`-Blöcke weiter in `test/naiv/<kapitel>.ts` (Gegenstück zu `naiv(task)` des Auftrags, Test über die Seeds 1 bis 67, Schwelle 70 %); für die Aufgabenkomponenten `naiv(task)` im Modul mit Test über 67 Seeds. Jeder Löser rechnet „ohne die Seite“ (Alltag, erste oder größte Zahl, geratene Richtung), nicht nach einer eigens ausgedachten Fehlrechnung. (guess)
- Nachtrag des Orchestrators: Übungs-IDs bleiben, auch wenn die Art einer Übung wechselt; ein gespeicherter Stand der alten Art darf die Seite nicht brechen (Test oder Browser-Check mit altem localStorage).
- Nachtrag des Orchestrators: Jede Falle lehrt die Seite vorher. Fehlt der Gedanke auf der Seite, kommt ein kurzer Block dazu, oder die Falle fliegt raus. Mehrere naive Löser je Generator sind erlaubt; jeder liegt einzeln bei mindestens 70 % falsch.
- Nachtrag des Orchestrators: Zusatztest je Generator: Keine konstante Antwort und nicht „die größte Zahl“ trifft bei mehr als 30 % der 67 Seeds. Aufgaben mit nur zwei Antworten möglichst vermeiden; bleibt eine, Begründung im Bericht.
- Nachtrag des Orchestrators: Generierte Auswahl braucht mindestens 4 etwa gleich oft richtige Antworten. Bei 2 oder 3 möglichen Antworten wird die Aufgabe eine Zahl, eine Reihenfolge oder eine Auswahl aus mehreren Teilen. Betrifft hier `ZaehlrohrAufgabe` (`quelle`, `messreihe`: Alpha, Beta, Gamma) und `WuerfelAufgabe` (`vergleich`: A, B, gleich); sie werden in ihren Kapiteln umgebaut.
- Nachtrag des Orchestrators: Die Rückmeldung verrät das Ergebnis auch verdeckt nicht (bei wenigen Antworten nicht die Gegenantwort nennen); sie nennt den Gedanken der Seite.
- Keine Selbsteinschätzung in Runde 2: Auftrag sind schwerere Übungen und Komponenten; die Entscheidung aus Plan 01 (Folgeversion) bleibt. (guess)
- `scope`: bleibt (Entscheidung aus Plan 01, wegen `open-task`); jede geänderte Seite passt ihr `scope` an.
- Bericht: `.vibe/laientest.md` hat schon Abschnitte „Runde 1“ bis „Runde 3“ der ersten Version. Sie werden unter „Erste Version“ zusammengefasst; der neue Abschnitt heißt „Runde 2“. (guess)

## Notes

Keine neuen Bausteine: Strang `physik/ionisierende-strahlung`, Kapitel und Seiten wie in Plan 01 und im Inhaltsleitfaden. Recherche nur für neue Fakten in den überarbeiteten Übungen (Aufbau von Deuterium und Tritium, echte Spaltungen aus `Kern.ts`, Halbwertszeiten aus `abfallstoffe.yaml`): alle schon in der ersten Version gegen Nuklidtabellen und BfS geprüft (Fachprüfung in `.vibe/laientest.md`). Neue Fakten prüft der Fach-Sub-Agent gegen eine Quelle.

### Übungen aus Issue #2 und der Weg, sie schwerer zu machen

| Übung (Seite) | Warum ohne Seite lösbar | Ansatz |
|---|---|---|
| `bilanz` (kernspaltung, KernAufgabe) | Subtraktion | gemischte Unbekannte (Massenzahl eines Bruchstücks, freie Neutronen, Protonen) mit echten Spaltungen; das einfallende Neutron und die freien Neutronen zählen mit, die Protonenzahl von Uran steht nur auf der Seite |
| `kettenreaktion` (kernspaltung, generated) | Potenz aus der Frage | gemischte Fälle: Wachstum je Generation und Dauerbetrieb (wie viele freie Neutronen müssen Regelstäbe je Spaltung aufnehmen) |
| `dauerbetrieb`, `regelstaebe` (kernspaltung) | Alltagslogik „stabil = gleich“ | Messreihe der Spaltungen je Generation als Material; Lernende bestimmen den Faktor und die Stellung der Regelstäbe; Optionen als Fehlvorstellungen der Stufe |
| `bauteile` (kernspaltung, matching) | Grammatik der Optionen | rechte Seiten gleich gebaut; Aufgabe als Ablauf im Kraftwerk mit Folgen („Was geschieht, wenn …“) |
| `fusion-bilanz` (kernfusion, generated) | Teilchenzahlen standen in der Aufgabe | nur noch „Deuterium“, „Tritium“; der Aufbau steht auf der Seite; Frage gemischt (Neutronen, Teilchen, freie Neutronen) |
| `spaltung-oder-fusion` (kernfusion) | Weltwissen | Aussagen, die die Seite belegt (Brennstoff, Bedingungen, Abfall), gleich gebaut, mit Fehlvorstellungen |
| `abklingzeit` (lagerung, generated) | Halbwertszeit stand in der Aufgabe | Halbwertszeit nur in der Tabelle der Seite; Bruchteile gemischt, auch „unter …“ |
| `lenas-fehler` (lagerung) | bekannte Fehlvorstellung | Lenas Auswertungstabelle mit einem Stoff der Seite ohne Halbwertszeit im Text; welche Zeile ist falsch |
| `nach-1000-jahren` (lagerung) | „längste Halbwertszeit“ | Frage nach einem mittleren Rest (zum Beispiel „noch etwa ein Fünftel“), Halbwertszeiten nur in der Tabelle der Seite |
| `kreuzfeuer-strahlen` (medizinische-nutzung) | Division | Kreuzfeuer mit Zeichnung oder Fall: Dosis im Tumor und auf einem Weg; Grenze nur aus dem Abschnitt der Seite |
| `roentgen-urteil` (medizinische-nutzung) | teils, Alltagsabwägung | Fall mit Werten, die nur die Tabelle der Seite einordnet (Tage natürlicher Strahlung), Kriterien aus dem Abschnitt |
| `strahlung-art` (biologische-wirkung) | Wörter aus den Nachrichten | Lagen, in denen Strahlungsart und Ort zusammen entscheiden, mit Schutzmaßnahme der Seite |

Dazu jede Übung, die der neue fremde Laientest als „ohne die Seite lösbar“ meldet.

### Komponenten

| Komponente | Erster Einsatz | Geschichte (Entwurf) |
|---|---|---|
| `Kernmodell`, `KernAufgabe` | `atom-kern/atomaufbau` | Stell dir vor, ein Atom wäre so groß wie ein Fußballstadion: Der Kern wäre eine Erbse am Anstoßpunkt. Wir holen den Kern ganz nah heran. |
| `Zaehlrohr`, `ZaehlrohrAufgabe` | `messen/aktivitaet-zaehlrate` | Stell dir vor, du stehst mit einem Zählrohr im Keller. Es knackt ab und zu, obwohl keine Quelle da ist. |
| `WuerfelZerfall`, `WuerfelAufgabe` | `zerfall/spontanzerfall` | Stell dir vor, 100 Leute würfeln gleichzeitig. Wer die höchste Zahl würfelt, setzt sich hin. |

Danach erst: was man sieht, was man bedient. Je Komponente eine Liste im Leitfaden (Name, Bedienung, Begriffe, Beschriftung, Seite der Einführung). Prüfung je Seite: kein Regler, keine Legende, keine Größe und kein Begriff, den die Seite nicht nutzt (zum Beispiel Messbereich 300, Würfelarten, Legende „Elektron“).

### Didaktik und Umfang

- Didaktik: Die Seite liefert, was man braucht (Tabellenwert, Regel, Modell); die Übung verlangt, es dort zu holen und anzuwenden, eine Auswertung zu prüfen oder vorherzusagen. Falsche Optionen sind Fehlvorstellungen der Klasse 9 (Halbieren heißt abziehen, Bremsen senkt die Leistung, Bestrahlt heißt strahlend).
- Drin: alle 13 Seiten, die Übungen aus Issue #2, die Funde des neuen Laientests, die drei Einführungsgeschichten, Komponentenlisten, Aufräumen ungenutzter Teile, naive Löser.
- Nicht drin: neue Bausteine, neue Seiten, Selbsteinschätzung (Plan 01), Englisch.
- Prüfen: naive Löser zuerst, dann je Kapitel nach der ersten überarbeiteten Seite ein fremder Laientest (Skill `lernapps-learner-check`, nur Adresse, Klassenstufe, Brief), ein Fach-Sub-Agent; Funde in `.vibe/laientest.md`, Abschnitt „Runde 2“. Jede geänderte Komponente bei 360 px mit 5 Seeds.

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Ja, weiter zum Plan. Wert nur auf der Seite reicht nicht: die Übung braucht einen Gedanken der Seite (zwei Halbwertszeiten verrechnen, Auswertungsfehler finden, aus dem Diagramm ablesen); der Tabellenwert ist Zutat, nicht Lösung. Branch runde-2 richtig. laientest.md: alte Runden unter Erste Version bündeln, Inhalt unverändert; neuer Abschnitt Runde 2. Geschichten gut. (Orchestrator)

### Answers

Antworten aus dem Auftrag des Orchestrators (für den Owner, 2026-12-21), gekürzt:

- Umfang: Issue #2 — `kreuzfeuer-strahlen`, `fusion-bilanz`, `nach-1000-jahren`, `lenas-fehler`, `abklingzeit`, `spaltung-oder-fusion`, `dauerbetrieb`, `bauteile` (Grammatik), teils `regelstaebe`, `roentgen-urteil`, aus Runde 1/2 `strahlung-art`, `kettenreaktion`, `bilanz` sollen schwerer werden.
- Dazu fünf Punkte für alle Physik-Apps: schwerere Übungen; jede interaktive Komponente beim ersten Einsatz mit einer kleinen Geschichte einführen; Komponenten gleich nutzen, mit einer Liste je Komponente im Leitfaden; nichts Ungenutztes; fremder Laientest und Fachprüfung, Funde in `.vibe/laientest.md`, Abschnitt „Runde 2“.
- Übungen: naiver Löser je Generator, mindestens 70 % falsch über 67 Seeds; Werte nicht im Text, wenn eine Zeichnung sie zeigt; Zeiger statt Digitalanzeige; Optionen gleich gebaut, richtige an wechselnden Stellen; Rückmeldung ohne Ergebnis; keine Pools unter 67, wo mehr geht; keine trivialen Übungen; Animationen in Echtzeit.
- Musterseite (Orchestrator, nach Laientest und Fachprüfung): „Ja, die anderen Seiten folgen diesem Muster.“ Dazu: Doppelung „Ein Neutron fliegt …“ weg, Moderator-Aufgabe nicht wiedererkennen lassen (Umkehrung oder anderer Fall), „92 Protonen“ nur, wenn gebraucht.
- Klassenstufe, Begriffe, Aussehen: unverändert (Klassen 9 und 10, Begriffe des Leitfadens, Aussehen des Explainers).

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Plan: Ja, bau so. Musterseite kernspaltung; nach Laientest und Fachprüfung Checkpoint Musterseite mit Screenshots (360 px, Desktop) und Bericht. regelstaebe: nur für wassermoderierte Leichtwasserreaktoren richtig, der Satz auf der Seite nennt das; Tschernobyl-Hinweis erlaubt, nicht nötig; Fachprüfung bestätigt den Satz. (Orchestrator)

### Content method

Muster des Leitfadens bleiben (Abschnitte `einstieg`, `erklaerung`, `ausprobieren`, `uebung`; Komponenten wie gebaut). Neu ist nur, was eine Übung den Gedanken der Seite verlangen lässt. Jede Falle lehrt die Seite vorher; fehlt der Gedanke, kommt ein kurzer Block in `erklaerung`.

**Slice 1, Musterseite `kernspaltung`** (Gedanke der Seite: Protonen und Neutronen bleiben erhalten, das einfallende Neutron zählt mit; Dauerbetrieb = genau eine Folgespaltung; Moderator bremst, langsame Neutronen spalten besser):
- `bilanz` (KernAufgabe, Art `bilanz` bleibt): Kästen zeigen Massenzahlen statt Teilchenzahlen (Uran-235, 1 Neutron, Bruchstück, freie Neutronen). Gefragt, gemischt je Seed: Massenzahl des zweiten Bruchstücks, Zahl der freien Neutronen, Neutronen im zweiten Kern (mit Protonenzahl, N = A − Z aus Kapitel 1). Mehr echte Spaltungen von Uran-235 in `Kern.ts` (bisher 8, Ziel mindestens 22, beide Reihenfolgen), damit 67 Nummern verschieden sind. Naive Löser: „235 minus Bruchstück“ (ohne Neutronen), „ohne das einfallende Neutron“, „ohne die freien Neutronen“.
- `kettenreaktion` (generated bleibt): Neutronen einer Generation verteilen: Bei N Spaltungen werden f · N Neutronen frei, ein Teil verlässt den Reaktor; gemischt gefragt: wie viele müssen die Regelstäbe aufnehmen, damit die nächste Generation wieder N Spaltungen hat, oder wie viele Spaltungen hat die nächste Generation. Naive Löser: „alle übrigen aufnehmen“, „die frei werdenden sind die nächsten Spaltungen“, „Verlust vergessen“.
- `dauerbetrieb` (single-choice): Material: Spaltungen je Generation von drei Reaktoren (wachsend, gleich, fallend), Frage nach dem Dauerbetrieb und dem Faktor; Optionen gleich gebaut, Fehlvorstellungen „nur wachsend liefert Strom“, „fallend ist sicher und üblich“.
- `regelstaebe` (single-choice): Ein Teil des Wassers verdampft, die Regelstäbe bleiben: Was geschieht mit den Spaltungen? Richtig: weniger, weil weniger Neutronen gebremst werden. Fehlvorstellungen: „mehr, weil heißer“, „mehr, weil schnelle Neutronen härter treffen“, „gleich, Wasser kühlt nur“. Gedanke steht in `erklaerung` (Moderator, langsame Neutronen spalten besser); ein Satz dazu, was ohne Moderator geschieht, kommt dazu.
- `bauteile` (matching): „Was geschieht, wenn … ausfällt?“ Rechte Seiten gleich gebaut, je zwei Satzteile mit Komma, ohne Verb im Plural: zu viele Neutronen bleiben übrig; Neutronen bleiben schnell, weniger Spaltungen; Dampf ohne Drehung; Drehung ohne Strom; Ablenker als Fehlvorstellung.
- `atomaufbau`: Geschichte vor dem Kernmodell (Stadion und Erbse), dann was man sieht und bedient; Geschichte vor der ersten KernAufgabe (drei Atome, eines gehört nicht zur Familie).

**Slice 3–5, Kapitel 1–3**: Geschichten für Zählrohr (Keller, es knackt ohne Quelle) und Würfel (100 Leute würfeln, wer die höchste Zahl hat, setzt sich), Komponentenlisten, Ungenutztes entfernen, Funde des Laientests nach demselben Muster.

**Slice 6, `strahlenschutz`**: `kreuzfeuer-strahlen` wird `generated` mit gemischten Fragen (Dosis im Tumor aus n Strahlen, Dosis auf einem Weg, kleinste Zahl Strahlen bei einer Grenze); Gedanke der Seite: Im Tumor addieren sich die Strahlen, auf jedem Weg wirkt nur einer. `roentgen-urteil`: Werte nur in der Tabelle der Seite einzuordnen, Punkte verlangen die Umrechnung in Tage. `strahlung-art`: Lagen, in denen Strahlungsart und Ort zusammen die Gefahr und die Schutzmaßnahme bestimmen (Alpha außen harmlos, innen gefährlich).

**Slice 7, `kernfusion` und `lagerung`**: `fusion-bilanz` nennt nur „Deuterium“ und „Tritium“, gemischt gefragt (Neutronen im Heliumkern, freie Neutronen, Teilchen); `spaltung-oder-fusion` mit Aussagen, die die Seite belegt. `abklingzeit`: zwei Stoffe der Tabelle mit verschiedener Halbwertszeit verrechnen (wann ist der kurzlebige auf den gleichen Rest gefallen wie …) oder Bruchteil nach einer Zeit; `lenas-fehler`: Lenas Tabelle mit einem Fehler (Halbieren als Abziehen); `nach-1000-jahren`: „noch etwa ein Fünftel“ (Americium), zwei Halbwertszeiten verrechnen. Der Tabellenwert ist Zutat, nicht Lösung.

**Naive Löser**: je `generated`-Block mehrere in `test/naiv/<kapitel>.ts` (Datei exportiert je ID einen Löser oder eine Liste), je Aufgabenkomponente `naiv` (Liste) im Modul, Test über 67 Seeds, jeder Löser einzeln mindestens 70 % falsch. Alter Stand: Test, dass ein gespeicherter Stand einer anderen Art die Seite nicht bricht.

**Skizze**: `.vibe/sketches/runde-2.md` (Kästen der neuen Bilanz, Material von `dauerbetrieb`, Ablauf der Geschichten).

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] (skipped: Branch runde-2 ab origin/main schon angelegt, Auftrag des Orchestrators) `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Musterseite kernenergie/kernspaltung: bilanz, kettenreaktion, dauerbetrieb, bauteile, regelstaebe schwerer, je mit naivem Löser (67 Seeds, mehrere Löser je mindestens 70 % falsch) und fehlendem Gedanken als kurzer Block; dazu atom-kern/atomaufbau: Geschichte für Kernmodell und KernAufgabe, Komponentenliste im Leitfaden. Selbst, kein Sub-Agent.
- [x] Laientest (fremder Sub-Agent, nur Adresse, Klasse, Brief) und Fachprüfung (zweiter Sub-Agent) auf kernspaltung und atomaufbau; Funde beheben, in .vibe/laientest.md Abschnitt Runde 2 (alte Runden unter Erste Version gebündelt).
- [x] Kapitel atom-kern: Rest der Laientest-Funde (radioaktivitaet), Kernmodell ohne Ungenutztes (Legende, Arten), Begriffe gleich. Selbst.
- [x] Kapitel messen: Geschichte für Zaehlrohr und ZaehlrohrAufgabe auf aktivitaet-zaehlrate, Liste im Leitfaden, Ungenutztes entfernen (Messbereiche, Schirme, Quellen je Seite), Laientest Kapitel 2 nach der ersten Seite, Funde beheben. Selbst, Laientest als Sub-Agent.
- [x] Kapitel zerfall: Geschichte für WuerfelZerfall und WuerfelAufgabe auf spontanzerfall, Liste im Leitfaden, Ungenutztes entfernen (Würfelarten, Anzeigen), Laientest Kapitel 3 nach der ersten Seite, Funde beheben. Selbst, Laientest als Sub-Agent.
- [x] Kapitel strahlenschutz: kreuzfeuer-strahlen, roentgen-urteil, strahlung-art schwerer (Gedanke der Seite nötig), naive Löser, Laientest nach medizinische-nutzung, Funde beheben. Selbst, Laientest als Sub-Agent.
- [x] Kapitel kernenergie Rest: kernfusion (fusion-bilanz, spaltung-oder-fusion) und lagerung (abklingzeit, lenas-fehler, nach-1000-jahren) schwerer, naive Löser, Laientest, Funde beheben. Selbst, Laientest als Sub-Agent.
- [x] Alle naiven Löser ohne Seite (Alltag, erste/größte Zahl, geratene Richtung), mehrere je Generator; alter gespeicherter Stand (localStorage) bricht keine Seite mit geänderter Übungsart; 360 px mit 5 Seeds je geänderter Komponente.
<!-- tasks: slices (8 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Musterseite: Ja, die anderen Seiten folgen diesem Muster. Doppelung im Einstieg weg, Moderator-Aufgabe als anderer Fall, Uran-Protonen nur wenn gebraucht. (Orchestrator)
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] (skipped: Keine Selbsteinschätzung in der App (Plan 01), Runde 2 ändert das nicht; Grund unter Key decisions) If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [ ] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [ ] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [ ] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [ ] The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [ ] The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, content guide, messages or answers, and your choice. "None" if none. -->
