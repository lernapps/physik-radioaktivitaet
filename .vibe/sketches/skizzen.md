# Skizzen der Komponenten (Zustände)

## WuerfelZerfall
1. Start: Raster 10 × 10 Würfel, Kurve leer außer Startpunkt (100), Knopf „Wurf“.
2. Wurf läuft (2 s): 0 bis 1 s rollen die Würfel (Zahlen wechseln), bei 1 s steht jede Augenzahl; 1 bis 2 s: Zerfallene (Zahl = Zerfallszahl) bekommen einen Rahmen und blenden aus.
3. Danach steht alles still: Raster mit den übrigen Würfeln, Kurve um einen Punkt länger. Der Knopf „Nächster Wurf“ wartet.
4. Hilfslinie „Hälfte“ und Zahlenlinie an der Kurve (zuschaltbar), „Neuer Versuch“ setzt zurück.
5. `prefers-reduced-motion`: der Wurf zeigt sofort das Ergebnis.

## Zaehlrohr
1. Quelle (Probe), Abschirmung, Abstand einstellen. Zeigerinstrument (Impulse je Sekunde, Skala), darunter Klickstreifen der letzten 10 s.
2. Zeiger folgt in Echtzeit dem Mittel der letzten Sekunden; ohne Quelle steht er bei der Nullrate.

## Kernmodell
1. aufbau: Kern aus Kugeln, Hülle als Ringe mit Elektronen.
2. alpha / beta / gamma: Kern vorher, Vorgang (2 s), Kern nachher bleibt stehen.
3. spaltung: Neutron trifft Kern, zwei Kerne und Neutronen; fusion: zwei Kerne vereinen sich.
