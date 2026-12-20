---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: code
prePushFailures: 0
failedChecks: { accessible: 1, checks-pass: 1 }
---

# Plan: physik-radioaktivitaet, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-20. Explore, Plan, Code, Commit.*

## Goal

Lernende der Klassen 9 und 10 würfeln den Zufall des Kernzerfalls, messen Strahlung mit einem virtuellen Zählrohr, sehen am Kernmodell, was bei Alpha- und Betazerfall, Spaltung und Fusion im Kern geschieht, und fällen am Ende begründete Urteile über Strahlung in der Medizin und über Kernenergie und Endlager. Der Explainer übt 13 Bausteine des Strangs `physik/ionisierende-strahlung` (Issue lernapps/apps#373, Epic #376).

## Key decisions

- Archetyp `explainer`, Format 2, `strand: physik/ionisierende-strahlung`: Erklärseiten mit Übungen; Komponenten nur für das, was kein Block kann (Würfel werfen in Echtzeit, Zählrohr bedienen, Kernmodell). Vorbild: lernapps/physik-bewegung-kraft.
- Nur Deutsch (Auftrag des Owners).
- Kapitel anders geschnitten als im Issue (erlaubt, alle 13 Bausteine bleiben): Das Zählrohr kommt vor den Strahlungsarten, weil die Strahlungsarten und die Abschirmung am Zählrohr erfahren werden. `aktivitaet-zaehlrate` steht darum in Kapitel 2 statt 3; sie verlangt nur `radioaktivitaet`. Das Zufallsrauschen der Klicks führt dann in Kapitel 3 zur Frage „Warum zählt es unregelmäßig?“. (guess)
- Recap statt „kennt ihr aus …“: je eine Sammel-Wiederholung für `kern-huelle-modell` (#345 Teil B, vor Kapitel 1), `elektromagnetisches-spektrum` (#371, vor „Strahlungsarten“) und `energieumwandlung` (#364, vor Kapitel 5). Kurz, ohne neuen Stoff, mit `self-test`.
- Das Urteil über Röntgen in der Arztpraxis und Kernenergie liegt hier (`open-task`); darum `scope` in `src/app.yaml` und auf jeder Seite (Entscheidung zu „Decide whether the app needs scope“: ja).
- Kernmodell aus Kugeln, aber: Es zeigt Alpha, Spaltung und Fusion als Vorgang, den Betazerfall (n → p + e⁻) nur als Ergebnis. Die Seite nennt die Grenze des Modells.
- Würfel sind ein Modell des Zufalls, keine Messung: die Seite sagt es, bevor die Kurve gelesen wird.
- Gamma: „Strahlung ohne Masse“ (elektromagnetisch, aus dem Kern), nicht „ohne Teilchen“.
- Keine Selbsteinschätzung (`selfAssessment`) in der ersten Version: Prüfauftrag des Owners ist Laientest und Komponenten; sie kommt in einer Folgeversion. (guess)
- Rechenkerne: `Kern.ts` (Nuklide, Zerfallsregeln, Zufall), `Zaehlen.ts` (Zählrate), `Zerfall.ts` (Würfel und Kurve). Anzeige und Prüfung rechnen mit demselben Code; deterministisch je Seed.

## Notes

Strang `physik/ionisierende-strahlung`, Karte von origin/main (Stand 2026-12-20, nach lernapps/apps#1734). Alle 13 Bausteine Stufe 9-10.

Kapitel und Seiten (Seiten-ID = Baustein-ID):

1. Atom und Kern: recap (kern-huelle-modell), atomaufbau, radioaktivitaet
2. Strahlung messen und abschirmen: aktivitaet-zaehlrate, recap (elektromagnetisches-spektrum), strahlungsarten, absorption-ionisierender-strahlung
3. Zerfall ist Zufall: spontanzerfall, halbwertszeit, halbwertszeit-rechnen
4. Strahlenschutz und Medizin: biologische-wirkung, medizinische-nutzung
5. Kernspaltung, Kernfusion und Endlager: recap (energieumwandlung), kernspaltung, kernfusion, lagerung-radioaktiver-abfaelle

Voraussetzungen von außen (Recap): atomaufbau ← kern-huelle-modell (#345 Teil B); strahlungsarten ← elektromagnetisches-spektrum (#371); kernspaltung ← energieumwandlung (#364). Die Karte nennt bei `strahlungsarten` auch Röntgenstrahlung; das Issue nennt nur Alpha, Beta, Gamma. Röntgenstrahlung kommt hier vor, soweit sie Vergleich zu Gamma ist (Entstehung: Hülle statt Kern); Urteil zur Röntgenaufnahme in Kapitel 4. Hinweis dazu an #679.

Didaktik: Die Kugel aus Protonen und Neutronen wächst durch den Explainer: erst Atom (Kern, Hülle), dann Zerfall als Änderung des Kerns, dann Spaltung und Fusion. Zufall und Halbwertszeit erlebt man erst mit Würfeln (Wurf für Wurf, in Echtzeit), dann am Zählrohr. Kapitel 4 und 5 enden in Fall und Urteil: Kriterien stehen offen da, mehr als ein Ergebnis ist zulässig.

Komponenten (Anzeige und je eine Aufgabenkomponente): `Kernmodell` / `KernAufgabe`, `Zaehlrohr` / `ZaehlrohrAufgabe`, `WuerfelZerfall` / `WuerfelAufgabe`. Grenzen: 20 kB gzip je Komponente, keine eigenen Farben (Form, Strich, Beschriftung), kein Punktestand, kein Zeitdruck, `describe` für den Text ohne JavaScript. Echtzeit: ein Takt von 2 s dauert 2 s; Standbild unter `prefers-reduced-motion`; Test.

Qualität (harte Bedingung des Owners): `exercise-needs-the-page` wie ein Fehler; Test mit naivem Löser zuerst; Optionen gleich lang, falsche Optionen sind Fehlvorstellungen; Werte nah beieinander; bei Zeichnungen stehen die Werte nicht im Text; Messgeräte mit Zeiger und Skala; Rückmeldung nennt Fehler und Weg, nie das Ergebnis; Laientest durch frische Sub-Agenten, Bericht `.vibe/laientest.md`.

Fachliche Grenzen: Gamma ist Strahlung ohne Masse; Würfel sind Modell, keine Messung; Zählrohr-Werte sind ein vereinfachtes Modell (Halbwertsdicken gerundet); Dosiswerte und Endlager mit Quelle (BfS) und Unsicherheit; ohne Dosisrechnung in Sv (nur Größenordnungen, mSv), ohne Zerfallsgesetz mit e-Funktion (nur Halbieren).

Quellen: Karte (iCan, requires), BfS (bfs.de: natürliche und zivilisatorische Strahlenexposition, Endlagersuche, Röntgendiagnostik), Kernlehrpläne wie in der Karte genannt. Keine Fremdbilder, keine Zitate.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Auftrag des Owners (work item #373): selbständig arbeiten, Kapitel und Komponenten wie im Auftrag; Bestätigung steht im Auftrag

### Answers

Der Owner hat im Auftrag vom 2026-12-20 (Issue lernapps/apps#373, Epic #376) geantwortet. Seine Worte, gekürzt:

- Goal: „Ich verstehe, dass manche Atomkerne zufällig zerfallen und dabei Strahlung aussenden, wie man sich davor schützt und wie Strahlung und Kernenergie genutzt werden, mit ihrem Nutzen und ihren Risiken.“
- Learners: Klassen 9-10. Vorwissen: nur die Voraussetzungen der Karte und der Alltag.
- Model and focus: Vorbild lernapps/physik-bewegung-kraft. Wichtig sind Komponenten: Würfel-Zerfall (100 Würfel, Zerfallene aussortieren, Kurve wächst mit, Halbwertszeit ablesen, in Echtzeit, Wurf für Wurf), Zählrohr (Quelle, Abschirmung Papier, Alu, Blei, Abstand, Zählrate mit Zeiger oder Klicks, unbekannte Quelle, Nullrate), Kernmodell (Protonen, Neutronen, Alpha und Beta als Änderung im Kern).
- Hurdles: Übungen nur lösbar durch die Seite; nahe Werte; falsche Optionen sind echte Fehlvorstellungen; keine Werte im Text bei Zeichnungen; Rückmeldung nennt Fehler und Weg, nie das Ergebnis; Zeiger statt Digitalanzeige; Fehler finden, Gerät wählen, Ablesefehler erklären, Vorhersage mit Begründung statt reinem Ablesen und Einsetzen.
- Content: der Assistent schreibt aus der Karte und eigenem Fachwissen; Dosiswerte und Endlager mit Quellen (BfS) und Unsicherheit.
- Amount: alle 13 Bausteine in der ersten Version, fünf Kapitel.
- Languages: nur Deutsch.
- Look and feel: fixed by the archetype; ruhig wie ein Arbeitsblatt, keine eigenen Farben, kein Punktestand, kein Zeitdruck; Dunkelmodus folgt dem Gerät.
- Terms: Kernmodell, Proton, Neutron, Zerfall, Halbwertszeit, Zählrate (Impulse je Sekunde), Nullrate, Aktivität (Becquerel). Gamma: Strahlung ohne Masse.
- Finding the app: Radioaktivität, Kernzerfall, Halbwertszeit, Alpha Beta Gamma, Strahlenschutz, Kernspaltung, Kernenergie, Endlager, Physik Klasse 9 und 10.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Auftrag des Owners: autonom, Plan gilt als bestätigt

### Content method

Muster nach lernapps/physik-bewegung-kraft. Jede Seite: Abschnitte `einstieg` (etwas tun, vor der Erklärung), `erklaerung` (Text, Figur, „Merke“), bei Bedienkomponenten `ausprobieren`, `uebung` (mindestens vier Übungen verschiedener Art, vom Wiedererkennen zum Anwenden zu einer neuen Lage).

**Komponenten (Lernhandlung):**
- `WuerfelZerfall`: 100 Würfel liegen im Raster. Lernende werfen Wurf für Wurf (ein Wurf dauert in Echtzeit 2 s: 1 s rollen, 1 s Zerfallene markieren); wer die Zerfallszahl würfelt, wird aussortiert. Die Kurve „Übrige Würfel“ wächst Wurf für Wurf mit; eine Hilfslinie „Hälfte“ ist zuschaltbar. Das Ergebnis bleibt stehen, bis die Lernenden weiterwerfen. Unter `prefers-reduced-motion` erscheint das Ergebnis sofort als Standbild. Sie sehen, dass ein einzelner Würfel unvorhersehbar zerfällt, die Menge aber glatt abnimmt. Grenze: Würfel sind ein Modell des Zufalls, keine Messung.
- `WuerfelAufgabe`: Aufgaben auf der Würfel-Kurve: `prognose` (Zerfälle des nächsten Wurfs aus dem Stand vorhersagen), `ablesen` (Halbwertszeit am Diagramm ablesen, Start nicht bei 100), `vergleich` (zwei Proben: welche hat die größere Halbwertszeit), `fehler` (Auswertung mit Fehler: welcher?).
- `Zaehlrohr`: Quelle wählen (Probe 1 bis 4 oder „unbekannt“), Abschirmung (ohne, Papier, Alu 3 mm, Blei 1 cm, Blei 2 cm), Abstand (2 bis 20 cm). Anzeige: Zeigerinstrument mit Skala (Impulse je Sekunde) und ein Klickstreifen, in dem jeder Impuls in Echtzeit erscheint (Poisson-Prozess, deterministisch je Seed). Ohne Quelle zeigt es die Nullrate. Keine Digitalanzeige. Grenze: vereinfachtes Modell (Halbwertsdicken gerundet, Punktquelle, Zählrohr ohne Tot- und Ansprechzeit).
- `ZaehlrohrAufgabe`: `quelle` (Strahlungsart der unbekannten Quelle durch Messen bestimmen), `netto` (Zählrate ohne Nullrate vom Zeiger), `abstand` (Zählrate bei anderem Abstand vorhersagen), `schirm` (welche Abschirmung genügt).
- `Kernmodell`: Kugeln: Proton gefüllt mit „+“, Neutron offen mit „0“, Elektron kleiner Ring mit „−“; Formen und Beschriftung, keine Farben. Arten: `aufbau` (Atom mit Kern und Hülle), `alpha`, `beta`, `gamma` (Zerfall als Vorgang in Echtzeit), `spaltung`, `fusion`. Betazerfall: Kern vorher, Kern nachher, das Elektron fliegt weg; das Modell zeigt nicht, wie das Neutron sich umwandelt, und sagt das.
- `KernAufgabe`: `tochter` (Tochterkern nach Zerfallsart: Z und A), `element` (welche zwei Atome sind dasselbe Element), `bilanz` (fehlende Neutronen bei Spaltung und Fusion aus der Teilchenzahl), `zerfallsart` (aus Mutter und Tochter die Zerfallsart).

**Muster je Kompetenz:**
- atomaufbau: Atome aus Kugeln zählen und einordnen; `KernAufgabe element`, `generated` Neutronenzahl aus Nuklidschreibweise (Datei `elemente`); Fehlvorstellung: Massenzahl legt das Element fest.
- radioaktivitaet: Quellen zuordnen (`matching`), Fehlvorstellung „bestrahlt heißt strahlend“ (single-choice), `generated` Quellen der natürlichen Strahlung aus Datei `strahlenquellen`.
- aktivitaet-zaehlrate: `ZaehlrohrAufgabe netto` und `abstand`, `generated` Nettozählrate aus Impulsen, Auswertungsfehler finden (Nullrate vergessen).
- strahlungsarten: `KernAufgabe tochter` und `zerfallsart`, Gamma als Strahlung ohne Masse (single-choice), Grenze des Kugelmodells (single-choice).
- absorption: `ZaehlrohrAufgabe quelle` und `schirm`, `matching` Strahlungsart und Abschirmung, Fehler finden bei Messung hinter Blei.
- spontanzerfall: `WuerfelAufgabe prognose`, Einzelkern gegen Menge (single-choice), „Zerfall hat kein Gedächtnis“.
- halbwertszeit: `WuerfelAufgabe ablesen` und `vergleich`, Fehlvorstellung „nach zwei Halbwertszeiten ist alles weg“, Tabelle der Halbwertszeiten (Datei `nuklide`).
- halbwertszeit-rechnen: `generated` Rest nach n Halbwertszeiten, Zeit bis zu einem Bruchteil, Zählrate mit Nullrate; Auswertungsfehler finden.
- biologische-wirkung: `generated` Dosis aus Abstand und Zeit, Alpha innen und außen, `ordering` der Dosisgrößen (Datei `dosen`).
- medizinische-nutzung: Fall und Urteil (`open-task`), Wahl des Nuklids für die Szintigrafie mit Begründung, Dosis in Tagen natürlicher Strahlung (`generated`, Datei `untersuchungen`).
- kernspaltung: `KernAufgabe bilanz`, `generated` Kettenreaktion, `ordering` der Energiekette im Kernkraftwerk.
- kernfusion: `KernAufgabe bilanz`, Vergleich Spaltung und Fusion (`matching`), Fehlvorstellungen zur Fusion.
- lagerung: `generated` Zeit bis zum Abklingen auf einen Bruchteil, Auswertungsfehler finden, Urteil Endlager und Kernenergie (`open-task`, mehr als ein Ergebnis).

**Daten:** `src/data/elemente.yaml` (Symbol, Name, Z), `nuklide.yaml` (Nuklid, Halbwertszeit, Zerfallsart), `strahlenquellen.yaml`, `dosen.yaml`, `untersuchungen.yaml` (BfS, gerundet, mit Spanne).

**Naive Löser:** Je `generated`-Block ein Eintrag in `test/naiv/<kapitel>.ts`; je Aufgabenart ein `naiv` in der Komponentendatei. Schwelle: mindestens 70 % falsch auf den Seeds 1 bis 67.

**Seiten (Engagement, je Seite eine Zeile):** Einstieg = tun vor der Erklärung (werfen, messen, Kern ansehen); Wechsel = ausprobieren, lesen, vorhersagen; Belohnung = Lernende können selbst eine Kurve lesen, eine Quelle bestimmen, einen Kern umwandeln; Kapitel 4 und 5 enden mit einem Urteil. Keine Geschichte: Kernmodell und Versuche tragen die Seiten.

**Skizzen:** `.vibe/sketches/skizzen.md` beschreibt die Zustände der drei Komponenten.

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Pattern page: chapter 3, page spontanzerfall with WuerfelZerfall and WuerfelAufgabe (prognose), tests with naive solver, real-time test
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Auftrag des Owners (work item #373): selbständig; das Muster der Musterseite gilt als bestätigt; Laientest der ersten Seiten folgt in der Runde über die ganze App
- [x] Components Zaehlrohr and ZaehlrohrAufgabe with chapter 2 pages (aktivitaet-zaehlrate, strahlungsarten, absorption) and recap
- [x] Components Kernmodell and KernAufgabe with chapter 1 pages and recap
- [x] Chapter 3 pages halbwertszeit and halbwertszeit-rechnen
- [x] Chapters 4 and 5 pages with verdicts (open-task) and recap energieumwandlung
- [ ] Learner check, subject check, fixes, report .vibe/laientest.md
<!-- tasks: pages (5 added): the other pages or screens, after the pattern -->
- [ ] Update the content guide so that it describes the app as built (`app-content-matches`).
- [ ] Run `npx --no -- lernapps check` until it passes.
- [ ] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [ ] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [ ] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [ ] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [ ] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [ ] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [ ] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
- [ ] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [ ] Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [ ] Fill the retrospective.
- [ ] Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

<!-- Last phase completed, checkpoints passed. E.g. "commit; confirmed, published". -->

### Creator turns after the plan

<!-- Number of creator messages after the confirmation, topic of each. Target: at most 3. -->

### Where I had to guess

<!-- Each gap in plan, skills, messages or answers, and your choice. "None" if none. -->
