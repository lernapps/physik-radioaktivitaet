# Laientest und Fachprüfung

## Erste Version

Prüfer: frische Sub-Agenten, die den Code nicht geschrieben haben. Sie spielen Lernende der Klasse 9: Sie kennen den Alltag und die Voraussetzungen der Karte (Kern-Hülle-Modell, Spektrum, Energieumwandlung, Dreisatz, Prozent), sonst nichts. Sie lesen zuerst nur den Abschnitt „Übung“, lösen ohne die Seite (5 Nummern je Generator und Aufgabenkomponente), lesen danach die ganze Seite bei 360 und 1280 px und bedienen jedes Gerät. Jede ohne die Seite gelöste Übung ist ein Fund. Die Prüfer sind Sprachmodelle: Sie wissen mehr, als Lernende wissen, und sollen so tun, als wüssten sie es nicht. Ihre Urteile „mittel“ sind darum eher streng.

Eigene Prüfung bei 360 px: Skript prüft alle 23 Komponentenblöcke mit den Nummern 1 bis 5 und den Zuständen der Anzeigen (jeder Schirm und drei Abstände am Zählrohr, ein Wurf, vier Zeitpunkte jedes Ablaufs) auf überlappende Beschriftungen, Schrift unter 11 px und waagerechtes Scrollen: keine Funde.

### Runde 1: Kapitel 1 bis 3 (8 Lernseiten, 38 Übungen, 23 ohne Seite lösbar)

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

### Runde 2: Kapitel 4 und 5 und Nachprüfung (6 Lernseiten und 1 Recap, 34 Übungen, 17 ohne Seite lösbar, 4 teils)

Optionen: Die richtige Option steht in den 13 Einfachauswahlen dieser Seiten nie an erster Stelle und ist nirgends die längste (gleich lang in 3). Das Muster aus Runde 1 ist verschwunden.

| Fund | Behoben |
|---|---|
| `untersuchung-in-tagen` (mSv in µSv umrechnen und teilen, Tagesdosis stand in der Aufgabe) | Die Tagesdosis steht nur noch in der Tabelle der Seite (6 µSv, Abschnitt „Nutzen und Risiko abwägen“); die Aufgabe verlangt, sie dort nachzuschlagen |
| `auswertung-fehler` (Inas Tabelle) war rechnerisch lösbar, die richtige Option nannte die Regel | Inas Werte folgen jetzt der falschen Regel (18 und 12 statt 9 und 4); wer das Quadratgesetz nicht kennt, hält sie für richtig |
| `kreuzfeuer-strahlen`: 60 : 10 | 60 : 8, abrunden führt zu einer falschen Zahl (7), Rückmeldung nennt die Regel |
| `energiekette` (Ordnung aus Logik) | ersetzt durch Zuordnung `bauteile` (Regelstäbe, Moderator, Turbine, Generator), die ersten beiden Wörter sind neu |
| `spaltung-oder-fusion`: richtige Optionen die kürzesten | Texte angeglichen |
| `fusion-bilanz` hatte nur 3 verschiedene Aufgaben | 6 Aufgaben (Neutronen oder Teilchen des Heliumkerns, drei Reaktionen); Satzanfang groß |
| Rückmeldungen mit der Lösung (`regelstaebe`, `lenas-fehler`, `strahlt-danach`, `warum-heiss`) | auf Fehler und Weg gekürzt |
| Tabelle „weiter oben“ steht im Übungsreiter nicht da | Aufgaben nennen den Abschnitt; `nach-1000-jahren` legt die Tabelle als `material` in die Frage |
| `dosen-ordnen` benutzt Werte, die nicht in der Tabelle der Seite standen | Tabelle der Seite hat alle zehn Werte |
| `mias-fehler` rechnet mit 1,4 Impulsen je Sekunde, die Seite nennt 0,3 bis 0,5; beide Mia-Aufgaben nannten 3,8 | Zahlen angepasst (4 Impulse in 10 s, netto 4,8) |
| `abklingzeit`: „2.150“ wurde nicht gelesen | Aufgabe sagt: Zahl ohne Punkte und Leerzeichen schreiben |
| Zahlen brechen mitten in der Zahl um („1 / 000“) | geschützte schmale Leerzeichen in allen Seiten |
| „1 Elektronen“, „Zeit (Würfen)“, „Antwort in Jahre“ | umformuliert, Achse „Zeit (Würfe)“ |
| Hochzahlen in Fließtext und Formeln unter 11 px | bei den Seiten zu Abstand und Halbwertszeit ersetzt (r mal r, „durch 2 teilen“); die Formel N = N₀ / 2ⁿ bleibt, ihre Hochzahl setzt die Laufzeit des Explainers |
| Seite nimmt die Lösung vorweg (Merke und Option bei `dauerbetrieb`) | Merke umformuliert |
| `drei-wuerfe`: Antwort „ganze Zahl“, Lösung hat Nachkommastellen | Aufgabe sagt „ganze Zahl“, die Prüfung nimmt eine Spanne von 12 % oder 2 Würfeln |

### Bewusst gelassen (je mit Grund)

Die Prüfer sind Sprachmodelle mit Fachwissen. Sie lösen vieles durch Überlegen, was Lernende der Klasse 9 so nicht tun. Diese Aufgaben bleiben, weil die Seite das Vorgehen lehrt und die Alternative nur ein schlechterer Text wäre:

| Aufgabe | Grund |
|---|---|
| `strahlung-art` (Zuordnung Bestrahlung, Kontamination, Aufnahme) | Die Seite lehrt diese drei Wörter. Wer sie aus den Nachrichten kennt, hat sie gelernt. |
| `kettenreaktion` (k hoch g minus 1) | Die Seite lehrt das Vervielfachen je Generation. Der Fehlschluss „je Generation dasselbe dazu“ ist der Fehler, den die Rückmeldung fängt, 100 % der naiven Löser liegen falsch. |
| `bilanz` (Spaltung) | Die Seite lehrt die Erhaltung der Teilchen. Die Rechnung selbst ist Subtraktion; das einfallende Neutron muss man mitzählen (der Kasten sagt es in einer Zeile). |
| `fusion-bilanz`, `abklingzeit`, `rest-nach-zeit`, `zaehlrate-mit-nullrate` | Baustein ist das Rechnen mit der Halbwertszeit. Die Aufgaben prüfen, ob man die Zahl der Halbierungen aus der Zeit bestimmt und die Nullrate nicht mit halbiert. Reines Halbieren kann man, wenn man das Wort „Halbwertszeit“ versteht. |
| `warum-heiss`, `fusion-strom` | Fusion ist ein Vergleich und eine Anwendung der Voraussetzung (Ladungen stoßen sich ab); das ist der Zweck der Wiederholung davor. |
| `netto-ablesen`, `mias-messung`, `messbereich` | Baustein ist Ablesen und Deuten von Zählraten; der Baustein selbst ist die Fähigkeit (Zeiger lesen, Nullrate abziehen, Bereich wählen). `abstand-vorhersagen` und die Quellenaufgaben sind ohne die Seite nicht lösbar. |
| `alpha-innen-aussen`, `nuklid-waehlen`, `strahlt-danach` | Fehlvorstellungen als Optionen; die Prüfer rieten und trafen nur mit Begründung aus Wortlaut oder Ausschluss. |
| `kalium-anteil`, `radon-anteil` | Tatsachen der Seite. Ohne sie ist nur zu raten; mit Wortlaut-Suche löst man sie nach dem Lesen. |

Nicht geprüft: der KI-Tutor, die Bedienung nur mit der Tastatur, Übungen jenseits der Nummern 1 bis 5 (außer durch die 67-Seeds-Tests der naiven Löser).

### Fachprüfung (ein weiterer Sub-Agent, Quelltext und Rechenkerne, mit Quellen)

Geprüft und in Ordnung: Gamma überall „ohne Masse und ohne Ladung“; Grenze des Kugelmodells beim Betazerfall; alle 20 echten Zerfälle und 8 echten Spaltungen in `Kern.ts` (Massenzahl, Protonenzahl, Tochterkern); Teilchenzählung in allen Abläufen; Halbwertszeiten; Abklingrechnungen; Dosiswerte gegen die BfS-Seiten; Kalium-40; Endlager-Zahlen (BASE, BGE); 12 g CO₂ je kWh (Median, IPCC AR5).

| Befund | Behoben |
|---|---|
| Radon „etwa 40 Prozent“, BfS: 1,1 von 2,1 mSv, also etwa die Hälfte | an drei Stellen geändert |
| Text „3 mm Aluminium: nur noch die Nullrate“, Modell ließ 3 % durch | Modell: Aluminium hält Beta ganz auf (vereinfacht, genannt) |
| „ab etwa 500 mSv sofort“, BfS-Seiten nennen 500 bis 1000 und Stunden bis Tage | „ab einigen hundert mSv (je nach Quelle 500 bis 1000), innerhalb von Stunden bis Tagen“ |
| Sonne „einige Millionen Grad“ | „etwa 15 Millionen Grad“; Hinweis, dass die Sonne einen anderen Weg als im Bild nimmt |
| Fusion: Brennstoff „Wasserstoff“, Tritium radioaktiv und aus Lithium | Deuterium und Tritium genannt, Tritium schwach radioaktiv, aus Lithium hergestellt |
| „Würfel sind ein Modell“ steht erst nach der Komponente | steht im Einstieg vor den Würfeln (beide Seiten) |
| Betazerfall: Antineutrino, Beta-minus | in „Merke“ und Tabelle ergänzt |
| Tc-99m: „m“ nicht erklärt; Quellen BBC Bitesize | „metastabil“, Quelle jetzt „Nuklidtabellen und BfS“ |
| Zählrohr: Vereinfachungen nur im Feld `scope` | sichtbarer Satz auf der Seite (Alpha bis 4 cm, nicht näher als 2 cm) |
| Röntgen-Urteil: Fall macht Röntgen fast zwingend, nur ein Musterurteil | neuer Fall (Nackenschmerzen, 0,2 mSv, Ultraschall morgen), Musterlösung mit zwei Urteilen |
| Kernenergie: nur ein Kriterium mit Zahl | CO₂: Median, Spanne und Vergleich Kohle |
| Endlager: „nichts sicher vorhersagen“ stärker als die Rechtslage; Stand fehlt | „nur mit großer Unsicherheit“; „Stand Oktober 2026“ |

Offen gelassen (Vereinfachung, im Bericht genannt): Brachytherapie (Quelle im Körper) und Iod-131 in der Therapie stehen nicht auf der Seite, die Seite beschreibt nur Bildgebung und Bestrahlung von außen; die effektive Halbwertszeit von Tc-99m (Ausscheidung) ist nicht erwähnt; schwach- und mittelradioaktive Abfälle kommen nicht vor (die Seite sagt „hochradioaktive“).

### Runde 3: Nachprüfung der geänderten Übungen (15 Übungen, 8 ohne Seite gelöst, 2 teils, 5 nicht)

Der Prüfer kannte den Bericht der Runde 2; seine Urteile „ohne Seite lösbar“ sind darum eher streng. Gelöst ohne die Seite: `kreuzfeuer-strahlen`, `fusion-bilanz`, `nach-1000-jahren`, `lenas-fehler`, `abklingzeit`, `spaltung-oder-fusion`, `dauerbetrieb`, `bauteile` (über die Grammatik der Optionen). Teils: `regelstaebe`, `roentgen-urteil`. Nicht lösbar oder geraten: `untersuchung-in-tagen`, `elektronenzahl`, `auswertung-fehler`, `natuerliche-quellen`, `drei-wuerfe`.

| Fund | Behoben |
|---|---|
| `drei-wuerfe` bestrafte genaues Ablesen: Die Lösung rechnete mit dem festen Anteil der Würfelart, die Kurve streut | Die Lösung folgt den Punkten der Kurve (Anteil aus Start und Stand nach k Würfen); auch der wahre Anteil zählt. Ein Schätzer, der den Anteil aus der Kurve rechnet, trifft jetzt in 100 % der Fälle, „so viele wie zuletzt“ in 6 % |
| `bauteile` ließ sich über die Grammatik lösen („Sie nehmen“ = Plural = Regelstäbe) | Rechte Seiten ohne Verb und ohne Geschlecht („Aufnahme von Neutronen“, „Abbremsen der Neutronen“, …) |
| `untersuchung-in-tagen` Nr. 4 war das Rechenbeispiel der Seite | Beispiel der Seite ist jetzt der Flug Frankfurt–New York (nicht in den Aufgaben) |
| Rückmeldung zu `auswertung-fehler` widersprach Inas Zahlen („Das tut sie nicht“) | „Bei doppeltem Abstand ist nicht die Hälfte zu erwarten, sondern weniger.“ |
| Tabelle in `nach-1000-jahren` bricht bei 360 px mitten im Wort | Die Frage zeigt die Halbwertszeiten als Satz statt als Tabelle |

Bewusst gelassen aus Runde 3 (Gründe wie oben): `kreuzfeuer-strahlen`, `fusion-bilanz`, `abklingzeit`, `lenas-fehler`, `dauerbetrieb`, `spaltung-oder-fusion` (Anwendung der Regel der Seite; die Alltagsregel „gleich viel mehr“ löst sie nicht), `regelstaebe` (rät man nur allein).

### Stand
Wortzahl, Optionen (nie erste, nie längste), 360-px-Prüfung (23 Komponentenblöcke mit den Nummern 1 bis 5 und allen Zuständen, keine Funde), `lernapps check` und die naiven Löser (je Block mindestens 70 % falsch) sind grün. Offen bleiben nur die oben begründeten Aufgaben, die eine fachkundige Prüferin allein durch Nachdenken löst. Ein Test mit echten Lernenden steht aus.

## Runde 2

Auftrag: Issue #2 (Übungen aus dem Laientest der ersten Version schwerer), Komponenten mit Geschichte einführen, gleich nutzen, nichts Ungenutztes. Prüfer: frische Sub-Agenten ohne Kontext (Laientest: nur Adresse, Klassenstufe, Brief aus `lernapps-learner-check`; Fachprüfung: zweiter Sub-Agent). Je Kapitel nach der ersten überarbeiteten Seite.

### Musterseiten: `kernenergie/kernspaltung` und `atom-kern/atomaufbau`

Laientest je Seite (Klasse 9, erst die Übungen ohne die Seite, dann die Seite bei 360 und 1280 px), Fachprüfung beider Seiten mit Quellen. Während des Laientests zur Kernspaltung lief schon die Korrektur nach der Fachprüfung; der Prüfer hat den neuen Stand getestet.

| Fund | Behoben |
|---|---|
| Fach: Neutronenbilanz falsch, Regelstäbe nahmen über eine Neutron je Spaltung auf; Uran-238 fängt die meisten ein | Seite und `kettenreaktion`: 2,4 Neutronen je Spaltung, Verluste durch andere Kerne (vor allem Uran-238) und Austritt, Regelstäbe nur der kleine Rest |
| Fach: Merke „wächst sie, gerät sie außer Kontrolle“ zu pauschal | „Wächst sie, steigt die Leistung. Dann müssen die Regelstäbe gegensteuern …“ |
| Fach: Rückmeldung „Temperatur des Urans entscheidet nicht“ falsch | „Heißes Uran spaltet sich nicht leichter, eher gibt es dann etwas weniger Spaltungen.“ |
| Fach: „in unseren Kraftwerken“ veraltet | „In den meisten Kernkraftwerken, auch in den früheren deutschen“; Einschränkung auf wassermoderierte Reaktoren |
| Fach: zwei seltene Spaltungen (Pr-148/As-86, Ce-146/Se-88) | ersetzt durch Xe-139/Sr-94 und I-137/Y-96 |
| Fach: „Helium-2“ (2 Protonen, 0 Neutronen) und Be-8 in `gleiches-element` | Fallen je Familie fest aus echten Kernen |
| Fach und Laie: `dauerbetrieb` trivial, Faktoren in den Optionen, „Reaktor C“ in zwei Optionen | Optionen paaren B und C je zweimal mit „tiefer hinein“ und „heraus“; die Seite lehrt, was Regelstäbe tiefer und herausgezogen tun; Tabelle gedreht (passt bei 360 px) |
| Laie: `gleiches-element` über die Elektronen der Hülle lösbar | Aufgabe zeigt nur die Kerne, größer gezeichnet; Bildschirmleser bekommen die Zahl der Kugeln je Sorte |
| Laie: `ein-neutron-mehr` durch Ausschluss lösbar | ersetzt (ID bleibt) durch Fehler finden: Mias Angaben zu Cobalt-60, Optionen mit Fehlvorstellungen „Zahl im Namen“, „Kernteilchen = Elektronen“, „Massenzahl plus Protonen“ |
| Laie: „Symbol: C“, „(C-14)“ und „Nuklid“ auf der Seite nie gebraucht | entfernt (Nuklid wird auf der Seite zur Halbwertszeit eingeführt, wo die Tabelle es braucht) |
| Laie: „zähle“, obwohl der Text unter dem Bild die Zahlen nennt; „zähle die freien Neutronen“, obwohl die Bildunterschrift sie nennt | Auftrag: vergleichen, was gleich bleibt und was sich ändert; beobachten, wie viele Kerne es danach gibt |
| Laie: „10 000-mal weiter“ unklar, Umbruch in der Zahl | „etwa 10 000-mal so groß wie der Kern“ mit geschütztem Leerzeichen; „Kohlenstoff‑14“ mit geschütztem Bindestrich |
| Laie: Generation, Dauerbetrieb, „läuft aus“, Regelstäbe tiefer und heraus, Energieformen im Kraftwerk, warum Uran-238 nicht erklärt | je ein Satz in „Spaltung, Kettenreaktion und Kraftwerk“ |
| Laie: gestrichelter Ring im Spaltungsbild unerklärt | Bildtext „schwingt (gestrichelter Ring)“ |
| Laie: „86 Neutronen“ wurde nicht als Zahl gelesen; „Einheit: Massenzahl“ | Zahlenfelder der Komponenten lesen „+6“, „−2“, „6 e“, „137 Neutronen“, „1 000“; bei der Massenzahl keine Einheit |
| Laie: Rückmeldungen in `bilanz` passten nicht zur Antwort (Protonen statt Neutronen, „ein Neutron hinein“ bei jeder Zahl) | eigene Rückmeldung für die Protonenzahl und für „1“; sonst der Gedanke der Seite |
| Laie: Auswahl in `bauteile` bei 360 px abgeschnitten | kurze rechte Seiten („zu viele Neutronen“, „Drehung ohne Strom“ …) |

Bewusst gelassen:

| Aufgabe | Grund |
|---|---|
| `bilanz` | Der Prüfer löste alle drei Fragen mit „Teilchen bleiben erhalten“ und N = A − Z. Genau das ist der Gedanke der Seite (Kapitel 1 und Kernspaltung). Die naiven Löser ohne die Seite (Neutron von außen vergessen, freie Neutronen vergessen, „235 minus Bruchstück“, Hälfte der Massenzahl) liegen auf 100 % falsch. |
| `kettenreaktion` | Nur lösbar, weil der Prüfer „Dauerbetrieb“ richtig erraten hat; „alle übrigen“ (der häufigste Fehler) fängt die Rückmeldung. |
| `bauteile` | Turbine und Generator folgen aus der Energieumwandlung, der Voraussetzung der Seite; Regelstäbe und Moderator brauchen die Seite (Moderator riet der Prüfer 50:50). |
| `regelstaebe` | Ohne die Seite falsch beantwortet („schnelle Neutronen treffen härter“). |

### Kapitel 1 bis 5: übrige Seiten

Laientests je Kapitel (fremde Sub-Agenten, Klasse 9/10, erst die Übungen ohne die Seite, dann die Seite bei 360 und 1280 px) und eine Fachprüfung der Kapitel 1 bis 3. Zwei frühe Läufe brachen am Nutzungslimit ab und wurden neu gestartet.

| Fund | Behoben |
|---|---|
| Fach: Höhenstrahlung in „Natürliche radioaktive Quellen“, kommt nicht aus instabilen Kernen | Tabelle „Natürliche Strahlungsquellen“, Satz zur Höhenstrahlung |
| Fach: „Wer bestrahlt wird, strahlt nicht“ stand nur im `scope` | Satz im Merke; `was-im-kern` (trivial) ersetzt durch den bestrahlten Apfel (ID bleibt) |
| Fach und Laie: `kalium-anteil` war Abschreiben aus der Tabelle | Anteil anwenden: Kalium-40 in 140 g Kalium des Körpers, in mg |
| Fach: Beta und Gamma „hinter Aluminium noch etwas, hinter Blei kaum“ gilt auch für reines Gamma | Aluminium senkt deutlich, aber nicht bis zur Nullrate; bei reinem Gamma kaum |
| Fach: Kugelmodell zeigt alle drei Zerfälle an einem Kern | „ausgedacht, ein echter Kern zerfällt nur auf eine Art“ |
| Fach: `beta-grenze` mehrdeutig | „Welche richtige Aussage … zeigt das Modell nicht?“ |
| Fach: Cobalt-60 „etwa 5 Jahre“ gegen 5,3 in der Tabelle; „tausend Halbwertszeiten“; „10²¹ Kerne je Gramm“ | Beispiel mit Strontium-90 (29 Jahre); „zehn Halbwertszeiten“; „10²¹ bis 10²³“ |
| Laie: Lineal der Abstandsaufgabe passte nicht zur Lösung (Kästen nicht über dem Abstand) | Fenster des Rohrs (linke Kante) über dem Abstand, Striche je cm, Lösung auf eine Nachkommastelle |
| Laie: Startwert der Kurven oft über der obersten Zahl der Achse, unbeschriftet | Schrittweite der Achse geht im Startwert auf |
| Laie: `drei-wuerfe` streut, Lösung nahm nur den mittleren Anteil, Werte schwer abzulesen | Würfelpunkte mit Wert; Anteil aus allen Würfen, aus dem letzten Wurf und der wahre Anteil zählen; Lösung ganzzahlig |
| Laie: Lenas Tabelle (Americium) verriet `nach-1000-jahren` | Lenas Tabelle mit Strontium-90 |
| Laie: Haken-Punkt im Röntgen-Urteil nannte „33 Tage“, die Lösung einer Rechenaufgabe | Zahl gestrichen |
| Laie: Rückmeldungen nannten das Ergebnis (`nach-zwei-halbwertszeiten`, `zwei-stoffe`, `zaehlrate-mit-nullrate`, `radon-anteil`, `mias-fehler` „Das ist richtig“) | auf den Gedanken der Seite gekürzt |
| Laie: Nullrate in der Rechnung nur als Satz | Beispiel 8 + 0,4 → 4 + 0,4 |
| Laie: „abc“ oder leeres Feld gab „Bearbeite zuerst die Aufgabe.“ | `unanswered` der Komponenten: „Tippe eine Zahl mit Ziffern ein …“ oder „Wähle eine der Antworten aus.“ |
| Laie: Technetium-99 (Abfall) gegen Technetium-99m (Medizin); „Bq“; „Nuklid“ vor der Erklärung; „wie oben“ im Übungsreiter | abgegrenzt; „Becquerel, Zerfälle je Sekunde“; „Nuklide (Atomsorten)“; Abschnitt beim Namen genannt |
| Orchestrator: Werte nur in der Zeichnung sperren Blinde aus | Bildschirmleser bekommen Zeigerstand, Abstände, Werte der Kurven, Zahl der Kugeln |

Bewusst gelassen (Runde 2):

| Aufgabe | Grund |
|---|---|
| `kreuzfeuer-strahlen` | Löst der Prüfer mit Dreisatz, setzt dabei aber den Gedanken der Seite voraus (Anteile addieren sich im Tumor, je Weg ein Strahl). Naive Löser („mehr Strahlen, mehr Dosis“, „bleibt gleich“, „Tumordosis“) liegen auf 100 % falsch. |
| `abklingzeit`, `lenas-fehler`, `nach-1000-jahren`, `rest-nach-zeit`, `unter-ein-prozent` | Halbieren ist die Voraussetzung aus Kapitel 3; die Aufgaben verlangen, die Zahl der Halbierungen aus Zeit oder Bruchteil zu bestimmen. |
| `netto-ablesen` | Baustein ist das Ablesen; die Nullrate abzuziehen ist der Gedanke der Seite, „mit Quelle“ (naiv) liegt auf 100 % falsch. |
| `strahlung-art`, `alpha-innen-aussen`, `warum-heiss`, `fusion-strom`, `offene-fragen`, `spaltung-oder-fusion` | Fehlvorstellungen als Optionen; der Prüfer löste sie mit Weltwissen eines Sprachmodells oder durch Ausschluss. |
| `roentgen-urteil` | Urteil mit offenen Kriterien; mehr als ein Ergebnis ist richtig. |
| `verbraucht`, `zehn-halbierungen`, `fusion-strom` (richtig/falsch) | nur zwei Antworten; sie bleiben als kurze Prüfung eines Satzes der Seite neben den Aufgaben mit Zahlen. |
| `untersuchung-in-tagen` (weniger als 67 Aufgaben) | Der Vorrat ist die Liste der Untersuchungen mit BfS-Werten; mehr gibt die Quelle nicht her. |

Für alle Apps gemeldet (Vorlage): Wörter brechen im Kästchen einer Reihenfolge bei 360 px mitten im Wort; „210.000“ mit Tausenderpunkt gilt in Zahlenfeldern von `generated` als falsch ohne Hinweis; Nummern über dem Vorrat springen ohne Hinweis an den Anfang.

### Stand Runde 2

Naive Löser: je `generated`-Block und je Art der Aufgabenkomponenten mehrere, jeder einzeln mindestens 70 % falsch auf den Nummern 1 bis 67; keine feste Antwort und nicht die größte Zahl trifft mehr als 30 %. Alter gespeicherter Stand: Der Explainer speichert keine Antworten der Übungen (nur Tutor-Wahl, Videos, Selbsteinschätzung), Übungen mit neuer Art brechen also nichts. 360 px mit fünf Nummern je geänderter Aufgabenkomponente: keine Überlappung, kein waagerechtes Scrollen.
