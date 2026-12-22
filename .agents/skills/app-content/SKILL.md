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
4. `strahlenschutz` (Strahlenschutz und Medizin): `biologische-wirkung`, `medizinische-nutzung` (Urteil zur Röntgenaufnahme)
5. `kernenergie` (Kernspaltung, Kernfusion und Endlager): recap `energieumwandlung` (`recap-energie`), `kernspaltung`, `kernfusion`, `lagerung-radioaktiver-abfaelle` (Urteil zur Kernenergie)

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

- Zu jedem `generated`-Block gehören naive Löser in `test/naiv/<kapitel>.ts` (Standardexport: Block-ID → Löser oder Liste von Lösern, je mit der Alltagsregel als Kommentar). Ein naiver Löser antwortet ohne die Seite: Alltag, erste oder größte Zahl, geratene Richtung, eine Vorsilbe. `test/naiv.test.ts` verlangt für jeden Löser einzeln mindestens 70 % falsche Antworten auf den Seeds 1 bis 67, dass keine feste Antwort und nicht die größte Zahl des Aufgabentexts auf mehr als 30 % trifft, und schlägt fehl, wenn ein Block keinen Löser hat. Aufgabenkomponenten exportieren `naive(task)` (Liste) und `naiv(task)` (die erste) und testen dasselbe in ihrer Testdatei.
- Jede Falle lehrt die Seite vorher: Braucht eine Übung einen Gedanken, steht er in `erklaerung` (zum Beispiel die Bilanz der Massenzahlen 235 + 1 = 141 + 92 + 3, die Wege der freien Neutronen, der Moderator in wassermoderierten Kraftwerken). Ein Tabellenwert allein ist keine Physik: Er ist Zutat einer Überlegung der Seite.
- Übungs-IDs bleiben, auch wenn die Art einer Übung wechselt.

| Muster | Form | Fest | Variabel |
|---|---|---|---|
| Prognose Würfel | `WuerfelAufgabe` art `prognose` | Würfelkurve, Regel „gleicher Anteil“, drei Würfe weiter | Zahl der Würfel (80 bis 400), Seiten, Würfe |
| Halbwertszeit ablesen | `WuerfelAufgabe` art `ablesen` | glatte Kurve, Start nie 100 | Start, Halbwertszeit, Zeiteinheit |
| Proben vergleichen | `WuerfelAufgabe` art `vergleich` | zwei Kurven mit deutlich verschiedenem Startwert (mindestens doppelt); Antwort: Halbwertszeit von B ist ein Drittel, halb, gleich, doppelt oder dreimal die von A | Verhältnis (wechselt mit der Nummer), Paar der Halbwertszeiten, Startwerte, Zeiteinheit |
| Ablesung prüfen | `WuerfelAufgabe` art `fehler` | Kreuz auf der Kurve | Lage des Kreuzes |
| Quelle bestimmen | `ZaehlrohrAufgabe` art `quelle` | Versuch mit Schirm, Abstand, Messbereich | verborgene Strahlungsart, Stärke |
| Messreihe deuten | `ZaehlrohrAufgabe` art `messreihe` | vier Zeiger: ohne, Papier, Aluminium, Blei | Strahlungsart, Stärke |
| Nettozählrate | `ZaehlrohrAufgabe` art `netto` | Zeiger ohne und mit Quelle, Bereich 0 bis 3 | Nullrate 0,3 bis 0,5, Nettowert 0,6 bis 2,4 |
| Abstand vorhersagen | `ZaehlrohrAufgabe` art `abstand` | Zeiger ohne Quelle (Bereich 3) und mit Quelle im ersten Abstand (Bereich 30), Lineal mit zwei Abständen; Toleranz 0,15 oder 6 % | Abstände, Nullrate, Nettowert 4 bis 16; nur Fälle, in denen „halber Wert“ und „Nullrate mit geteilt“ falsch sind; fest gemischt, 67 verschiedene |
| Tochterkern | `KernAufgabe` art `tochter` | Kasten mit Protonen und Neutronen, Zerfallsart auf dem Pfeil | echter Zerfall aus `Kern.ts` |
| Zerfallsart erkennen | `KernAufgabe` art `zerfallsart` | Kerne vorher und nachher | Alpha, Beta, Gamma oder keiner |
| Dasselbe Element | `KernAufgabe` art `element` | vier Atome als Kugelbild: ein Isotopenpaar, eine Falle mit gleicher Massenzahl, eine mit gleicher Neutronenzahl; vier Paare zur Wahl | Familie von Isotopen |
| Teilchenbilanz | `KernAufgabe` art `bilanz` | Kästen mit Massenzahlen: Uran-235 und 1 Neutron von außen, zwei Bruchstücke, freie Neutronen | gefragt: Massenzahl des zweiten Bruchstücks, freie Neutronen oder Neutronen des zweiten Kerns (mit Protonenzahl, N = A − Z); 24 echte Spaltungen aus `Kern.ts` in beiden Reihenfolgen, 144 verschiedene Aufgaben |
| Neutronenzahl | `generated` `neutronenzahl` | N = A − Z aus `src/data/isotope.yaml` | Nuklid |
| Elektronenzahl | `generated` `elektronenzahl` | neutral: Elektronen gleich Protonen, `src/data/isotope.yaml` | Nuklid |
| Neutronen verteilen | `generated` `kettenreaktion` | frei werdende Neutronen = Neutronen je Spaltung mal Spaltungen; sie verlassen den Reaktor, werden von Regelstäben aufgenommen oder spalten je einen Kern | Spaltungen, Neutronen je Spaltung (2,4 oder 2,5), Verlust, Ziel der nächsten Generation |
| Dauerbetrieb | `single-choice` `dauerbetrieb` mit Tabelle als `material` | drei Reaktoren, Spaltungen je Generation | – |
| Fusionsbilanz | `generated` `fusion-bilanz` | Aufbau der Kerne nur in der Tabelle „Kerne für die Fusion“ der Seite; Reaktion nennt nur Namen; mal der Zahl der Fusionen | Reaktion und Frage aus `src/data/fusionen.yaml`, Zahl der Fusionen |
| Halbwertszeit zurückrechnen | `generated` `abklingzeit` | Zeit und übriger Bruchteil gegeben, Halbwertszeit gesucht (Zahl der Halbierungen zählen), `src/data/abklingfaelle.yaml` (Stoff der Tabelle × Bruchteil) | Stoff, Bruchteil |
| Kreuzfeuer umverteilen | `generated` `kreuzfeuer-strahlen` | gleiche Tumordosis aus einer anderen Zahl von Strahlen: Dosis auf einem Weg umgekehrt verhältnisgleich | Strahlen vorher und nachher, Dosis je Weg |
| Auswertung mit Fehler | `single-choice` mit Tabelle als `material` (`lenas-fehler`, `dauerbetrieb`) | Tabelle eines Lernenden oder einer Messung; gefragt ist die erste falsche Zeile oder die Deutung | – |
| Fehlvorstellung als Fall | `single-choice` (`was-im-kern`: bestrahlter Apfel; `ein-neutron-mehr`: Mias Angaben zu Cobalt-60; `regelstaebe`: dichteres Wasser) | ein neuer Fall statt des Satzes der Seite | – |
| Urteil | `open-task` | Kriterien offen, mehr als ein Ergebnis | Fall |
| Fehlvorstellung | `single-choice`, `multiple-choice`, `true-false`, `matching`, `ordering` | Frage der Stufe | Optionen mit `info` |

Die Seiten zu Halbwertszeit (Kapitel 3) und zu Strahlenschutz und Medizin (Kapitel 4) haben weitere `generated`-Blöcke; ihre Löser stehen in `test/naiv/zerfall.ts` und `test/naiv/strahlenschutz.ts`, die Daten in `src/data/zerfallsfaelle.yaml`, `dosen.yaml` und `untersuchungen.yaml`. Die gemeinsamen Prüfungen der Aufgabenkomponenten stehen in `test/aufgaben.ts` (`pruefeNaiv`).

## Figures

- Alle Figuren sind Komponenten aus `src/components/` (SVG mit den Farbvariablen des Explainers, keine eigenen Farben; Bedeutung durch Form, Strich und Beschriftung). Ohne JavaScript stehen `nojs` und `describe`. Schrift im Bild mindestens 12 (Zeigerinstrument 16), bei 360 px mindestens 11 px.
- Kugeln (`Kugelbild.vue`): Proton = gefüllte Kugel mit Pluszeichen, Neutron = offene Kugel, Elektron = kleiner Ring mit Minus; Halo gestrichelt = „um diese Kugel geht es“; dicker gestrichelter Ring um den Kern = angeregt (Gamma); Welle = Gamma-Strahlung.
- `Kernmodell` (Anzeige): `art` aufbau (Atom mit Hülle, `atome` zur Wahl), alpha, beta, gamma, spaltung, fusion. Ein Vorgang dauert 3 s in Echtzeit (`performance.now()`), das Ergebnis bleibt stehen; Knöpfe „Ablauf zeigen“, „Zurück zum Anfang“. Der Kern im Bild hat 24 Kugeln und ist vereinfacht. Beim Betazerfall sagt der Text, dass das Modell nur das Ergebnis zeigt. Test `Kern.test.ts` (Teilchenzahlen, echte Zerfälle, echte Spaltungen).
- `Zaehlrohr` (Anzeige): Aufbau mit Lineal, Zeigerinstrument (`Zeiger.vue`, Messbereich 3, 30, 300 Impulse je Sekunde), Streifen der Impulse der letzten 10 s. Zeiger mittelt 3 s und braucht Zeit. Props `quellen`, `beschriftung`, `verdeckt`, `stellbar`, `schirme`. Modell in `Zaehlen.ts`: Quadratgesetz, Alpha-Reichweite 4 cm, Durchlass je Schirm, Nullrate 0,4 je s; Werte vereinfacht.
- `WuerfelZerfall` (Anzeige): 100 Würfel (oder 50) im Raster zu 10 Spalten, ein Wurf dauert 2 s (1 s rollen, 1 s markieren), bleibt stehen; Kurve „Übrige Würfel“ (`Kurve.vue`) wächst mit. Zerfallen = höchste Zahl: gestrichelter dicker Rahmen mit Kreuz, danach leerer Platz.
- Echtzeit: Animationen laufen mit der Uhr (`performance.now()`), nie schneller als die Wirklichkeit. `prefers-reduced-motion`: Standbild. Tests: `Zerfall.test.ts` (`phaseBei`), `WuerfelZerfall.test.ts`, `Zaehlrohr.test.ts`, `Kernmodell.test.ts`.
- Rechenkerne: `Zerfall.ts` (Würfel, Kurve), `Zaehlen.ts` (Zählrate), `Kern.ts` (Kugeln, Zerfälle, Szenen), `Zufall.ts` (Zufall je Seed, mischt den Seed). Anzeige und Prüfung rechnen mit demselben Code.
- Jede Auswahlgruppe hat einen Namen je Komponente (`useId`), sonst stören sich mehrere Aufgaben auf einer Seite.
- Jede Komponente bleibt unter 20 kB gzip.

## Komponenten: Bedienung, Begriffe, Beschriftung

Jede Komponente wird beim ersten Einsatz mit einer kleinen Geschichte eingeführt („Stell dir vor, …“), danach steht, was man sieht und was man bedient. Spätere Seiten nutzen dieselben Wörter.

| Komponente | Eingeführt auf | Geschichte | Bedienung | Begriffe und Beschriftung |
|---|---|---|---|---|
| `Kernmodell` | `atom-kern/atomaufbau` | Atom so groß wie ein Fußballstadion, Kern eine Erbse am Anstoßpunkt | `aufbau`: Auswahl „Atom“ mit Nuklidnamen; Vorgänge: Knöpfe „Ablauf zeigen“ (danach „Noch einmal ablaufen“), „Zurück zum Anfang“ | Kugel mit + = Proton, offene Kugel = Neutron, kleiner Ring mit − = Elektron; Legende nennt nur, was im Bild ist; Text unter dem Bild zählt die Teilchen |
| `WuerfelZerfall` | `zerfall/spontanzerfall` | 100 Leute würfeln auf dem Schulhof, wer eine 6 hat, setzt sich | Knöpfe „Werfen“ (ein Wurf, 2 s), „Automatisch weiterwerfen“/„Anhalten“, „Neuer Versuch“; mit `stellbar` Auswahl der Zahl der Würfel (50, 100) und der Seiten (3, 6, 12), nur auf `halbwertszeit` | Raster der Würfel, Zerfallene mit gestricheltem Rahmen und Kreuz, danach leerer Platz; Kurve „übrige Würfel“ über „Würfe“; mit `zeigen` gestrichelte Linie „Hälfte“ und die abgelesene Halbwertszeit |
| `WuerfelAufgabe` | `zerfall/spontanzerfall` (art `prognose`) | jemand hat nur die Kurve aufgeschrieben, nicht die Seitenzahl | Feld „Deine Antwort (Einheit: …)“ oder Auswahl; „Prüfen“, „Neue Aufgabe“ vom Explainer | Kurven mit Achsen „Würfe“/Zeiteinheit und „übrige Würfel“/„Kerne“, „Probe A“, „Probe B“, Kreuz bei `fehler` |
| `Zaehlrohr` | `messen/aktivitaet-zaehlrate` | im Keller knackt das Zählrohr auch ohne Quelle | Auswahl „Probe“ (Namen aus `beschriftung` oder „Probe 1“ …), Auswahl „Schirm zwischen Quelle und Zählrohr“, Regler „Abstand Quelle–Zählrohr“, Auswahl „Messbereich (Endausschlag in Impulsen je Sekunde)“ 3, 30, 300; je Seite nur, was sie in `stellbar` nennt | Quelle, Rohr, Lineal in cm, Schirmname am Schirm; Zeigerinstrument „Impulse je Sekunde“; Streifen „vor 10 s“ bis „jetzt“, ein Strich je Impuls; Zählrate, Nullrate, Impuls |
| `ZaehlrohrAufgabe` | `messen/aktivitaet-zaehlrate` (art `netto`) | nur Fotos der Zeiger, keine notierten Werte | Zeigerinstrumente mit Titel („ohne Quelle“, „mit Quelle im ersten Abstand“, Schirmnamen); Feld „Deine Antwort (Einheit: Impulse je Sekunde)“ oder Auswahl der Strahlungsart; bei `quelle` ein Zaehlrohr mit verborgener Probe | Zählrate, Nullrate, Impulse je Sekunde; Strahlungsarten „nur Alpha“, „nur Beta“, „nur Gamma“, „Beta und Gamma“ |
| `KernAufgabe` | `atom-kern/atomaufbau` (art `element`) | vier nachgebaute Atome ohne Namensschild | Auswahl „Deine Antwort“ oder Feld „Deine Antwort (Einheit: …)“; „Prüfen“ und „Neue Aufgabe“ vom Explainer | Kästen mit Nuklidnamen, „Massenzahl“, „Protonen“, „Neutronen“, „freie Neutronen“, „dazu 1 Neutron von außen“; Pfeil mit Vorgang („Spaltung“, Zerfallsart) |

## Sources

Karte `map/physik.yaml`; Bundesamt für Strahlenschutz (BfS) für Dosiswerte und Endlager, mit Stand und Unsicherheit auf der Seite. Keine Fremdbilder, keine Zitate.

## Adding a chapter or round

1. Baustein-ID und „Ich kann“-Satz aus `https://lernapps.net/apps/map/physik.json` nehmen; ein Baustein, den die Karte nicht hat, geht als Vorschlag an `lernapps/apps`.
2. Ordner `src/<kapitel>/` mit `chapter.yaml` anlegen, in `src/app.yaml` unter `chapters` eintragen.
3. Seite nach dem Muster von `src/zerfall/spontanzerfall.yaml` anlegen, `competencies: [<id>]`, `scope` schreiben.
4. Fehlt eine Aufgabenart, die Komponente und ihren Test erweitern (mit `naiv`).
5. Test mit naivem Löser für jeden neuen `generated`-Block, dann `npx --no -- lernapps check`, Laientest, Commit.

## Rules learned from mistakes

- Runde 2 (Laientest durch fremde Sub-Agenten): Werte nur in einer Tabelle der Seite reichen nicht, die Aufgabe braucht einen Gedanken der Seite. Eine Aufgabe darf die Lösung einer anderen auf derselben Seite nicht zeigen (Lenas Tabelle, Haken-Punkte im Urteil). Optionen und Rückmeldungen nennen den Gedanken, nicht die Gegenantwort.
- Elektronen der Hülle verraten das Element: Bei „dasselbe Element“ nur Kerne zeigen.
- Achsen der Kurven: Die Schrittweite geht im Startwert auf, damit der Startwert beschriftet ist; gezählte Würfelpunkte tragen ihren Wert.
- Zeichnungen und Lineale: Das Fenster des Zählrohrs (linke Kante) steht über dem Abstand, Striche je Zentimeter.
- Bildschirmleser bekommen dieselben Werte wie Sehende: Zeigerstand, Abstände, Werte der Kurve, Zahl der Kugeln.
- Zahlenfelder der Komponenten lesen „+6“, „−2“, „6 e“, „1 000“ (`lesen` in `Zufall.ts`); `unanswered` sagt, was fehlt.
- Generierte Auswahl hat mindestens vier etwa gleich oft richtige Antworten; keine feste Zahl trifft (mit Toleranz) mehr als 30 %.

- Optionen: Die richtige steht nie an erster Stelle und ist nicht die längste (Skript im Laientest-Bericht); neue Fragen mischen die Optionen.
- Aufgaben nennen die Einheit des Antwortfeldes als „(Einheit: …)“, damit kein falscher Fall entsteht („in Jahre“). Daten tragen Nominativ und Dativ getrennt (`hwz`, `t`).
- Verweise wie „weiter oben“ gelten nicht: Die Übung steht auf einem eigenen Tab, die Quelle wird mit dem Abschnittstitel genannt oder als `material` in die Frage gelegt.
- Rechenaufgaben aus Alltagsformeln löst ein Laie ohne die Seite. Prüfe Darstellung, Fehlvorstellungen und Auswertungsfehler.
- Ein Aufgabentext darf Zahlen nicht nennen, wenn sie in der Zeichnung stehen.
- Benachbarte Seeds geben bei einem einfachen Zufallsgenerator fast gleiche Aufgaben: `Zufall.ts` mischt den Seed vorher.
- Eine Vorhersage mit einem Schritt (nächster Wurf) löst „gleich viele wie zuletzt“ fast richtig: Frage drei Schritte weiter.
