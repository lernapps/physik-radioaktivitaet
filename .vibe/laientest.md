# Laientest und Fachprüfung

Prüfer: frische Sub-Agenten, die den Code nicht geschrieben haben. Sie spielen Lernende der Klasse 9: Sie kennen den Alltag und die Voraussetzungen der Karte (Kern-Hülle-Modell, Spektrum, Energieumwandlung, Dreisatz, Prozent), sonst nichts. Sie lesen zuerst nur den Abschnitt „Übung“, lösen ohne die Seite (5 Nummern je Generator und Aufgabenkomponente), lesen danach die ganze Seite bei 360 und 1280 px und bedienen jedes Gerät. Jede ohne die Seite gelöste Übung ist ein Fund. Die Prüfer sind Sprachmodelle: Sie wissen mehr, als Lernende wissen, und sollen so tun, als wüssten sie es nicht. Ihre Urteile „mittel“ sind darum eher streng.

Eigene Prüfung bei 360 px: Skript prüft alle 23 Komponentenblöcke mit den Nummern 1 bis 5 und den Zuständen der Anzeigen (jeder Schirm und drei Abstände am Zählrohr, ein Wurf, vier Zeitpunkte jedes Ablaufs) auf überlappende Beschriftungen, Schrift unter 11 px und waagerechtes Scrollen: keine Funde.

## Runde 1: Kapitel 1 bis 3 (8 Lernseiten, 38 Übungen, 23 ohne Seite lösbar)

Rohbericht: Laientest 1 (10 Seiten). Funde und was daraus wurde:

| Fund | Behoben |
|---|---|
| Die richtige Option steht in 12 von 14 Einfachauswahlen an erster Stelle | Alle Optionen aller Fragen deterministisch umgeordnet: die richtige Option steht nirgends mehr an erster Stelle |
| Die richtige Option ist in 11 von 14 Fragen die längste | Optionstexte angeglichen (Skript `optionen.py` zeigt Länge und Platz je Frage; die richtige ist nirgends mehr deutlich die längste) |
| `neutrales-atom`, `bestrahlt`, `quelle-ursache`, `natuerliche-quellen`: aus dem Modell, dem Alltag oder dem Wort „natürlich“ lösbar | ersetzt durch `elektronenzahl` (Protonenzahl aus der Tabelle der Seite), `radon-anteil` (BfS: größter Anteil), `kalium-anteil` (eines von 10 000), neue Mehrfachauswahl mit natürlichen Dingen, die nicht radioaktiv sind (Sonnenlicht, Blitz) |
| `netto-aus-impulsen`, `ohne-quelle`: Dreisatz und Alltagslogik | beide entfernt; dafür Mehrfachauswahl `mias-fehler` (Nullrate nicht abgezogen, Zählrate mit Aktivität gleichgesetzt) |
| `drei-wuerfe`: aus der Seitenzahl des Würfels und Prozentrechnung lösbar | Die Seitenzahl steht nicht mehr da. Die Lernenden schließen aus den Punkten der Kurve auf den gleichbleibenden Anteil. Eine Schätzung dieser Art trifft in 84 % der Fälle, „jedes Mal so viele wie zuletzt“ in 6 % |
| Aufgabe verriet die Definition (`nach-zwei-halbwertszeiten`) und damit die anderen Aufgaben der Seite | Satz mit der Definition aus dem Aufgabentext gestrichen |
| Grammatik: „beträgt 30 Jahren“, „Zeit in Jahre“, „Antwort in Jahre“, „Nach 1 Würfen“ | Daten (`hwz` im Nominativ, `t` im Dativ), Achse „Zeit (Jahre)“, „Einheit: …“, Status der Würfel ohne Fehler |
| Beschriftungen abgeschnitten: Endwert der Kurve, „Lara“ am rechten Rand | Beschriftung wechselt am rechten Rand auf die linke Seite des Punkts |
| Zeiger deckt die Skalenzahlen zu | Zahlen liegen außen an der Skala, der Zeiger läuft nur über die Striche |
| Cobalt-60 im Kasten, aber erfundener Tochterkern | In `zerfallsart` stehen keine Namen mehr, nur „Vorher“ und „Nachher“ |
| Legende nennt „Elektron“ ohne Elektron im Bild | Die Legende nennt nur, was im Bild vorkommt |
| „Alpha-Teilchen“, „Tochterkern“, „Nuklid“, „Millisievert“, „Impuls“, „N, A, Z“ vor der Erklärung benutzt | an der ersten Stelle erklärt |
| Rückmeldungen mit der Lösung (`toms-messung`, `gamma-ist`, `proben-vergleichen`, `art-erkennen`) | auf Fehler und Weg gekürzt |
| Einstiegsfrage der Seite zum Rechnen blieb unbeantwortet; Beispiel gleich der ersten Aufgabe; Formelbuchstaben unerklärt | Frage gestrichen, Beispiel mit Cobalt-60 und anderen Zahlen, Buchstaben erklärt |
| Zeiger „ohne Quelle“ zeigte zeitweise etwa 1,0 bei Nullrate 0,4 | Der Zeiger mittelt über 5 s statt 3 s |
| Meldung am Anschlag „Der Bereich ist zu klein“ löste `messbereich` | Die Meldung sagt nur noch „Der Zeiger steht am Anschlag.“ |
| Kurve endet bei 0, der Text sagt „bricht nie ab“ | Text sagt: Bei wenigen Würfeln ist irgendwann keiner mehr übrig, bei sehr vielen Kernen bleibt ein Rest sehr lange |
