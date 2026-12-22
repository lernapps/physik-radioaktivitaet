// Rechenkern der Würfel-Komponenten: der Zerfall von Würfeln, die Kurve und die Echtzeit eines Wurfs. Anzeige und
// Prüfung rechnen mit diesem Code. Die Würfel sind ein Modell des Zufalls, keine Messung: Jeder Würfel zerfällt in
// jedem Wurf mit derselben Wahrscheinlichkeit, unabhängig von seinem Alter und von den anderen Würfeln.
import { zufall } from "./Zufall.ts";

/** Ein Wurf dauert in Echtzeit 2 s: erst rollen die Würfel, dann werden die Zerfallenen markiert und aussortiert. */
export const ROLLEN_MS = 1000;
export const MARKIEREN_MS = 1000;
export const TAKT_MS = ROLLEN_MS + MARKIEREN_MS;

export type Phase = "rollen" | "markieren" | "fertig";

/** Wo ein Wurf nach `ms` Millisekunden steht. Nie schneller als die Uhr: vor 2000 ms ist der Wurf nicht fertig. */
export function phaseBei(ms: number): { phase: Phase; anteil: number } {
  if (ms < ROLLEN_MS) return { phase: "rollen", anteil: Math.max(0, ms) / ROLLEN_MS };
  if (ms < TAKT_MS) return { phase: "markieren", anteil: (ms - ROLLEN_MS) / MARKIEREN_MS };
  return { phase: "fertig", anteil: 1 };
}

/** Ein ganzer Versuch: `augen[w][i]` ist die Augenzahl des Würfels i im Wurf w, 0 wenn er schon zerfallen war. */
export interface Versuch {
  n0: number;
  seiten: number;
  augen: number[][];
  /** Die Zahl der übrigen Würfel nach 0, 1, 2 … Würfen. */
  uebrig: number[];
}

/** Der Zerfall von `n0` Würfeln mit `seiten` Seiten über `wuerfe` Würfe. Zerfallen ist, wer die höchste Zahl würfelt. */
export function versuch(seed: number, n0: number, seiten: number, wuerfe: number): Versuch {
  const next = zufall(seed);
  const lebt = Array.from({ length: n0 }, () => true);
  const augen: number[][] = [];
  const uebrig = [n0];
  for (let w = 0; w < wuerfe; w++) {
    const zeile = Array.from({ length: n0 }, () => 0);
    let rest = 0;
    for (let i = 0; i < n0; i++) {
      if (!lebt[i]) continue;
      const a = 1 + Math.floor(next() * seiten);
      zeile[i] = a;
      if (a === seiten) lebt[i] = false;
      else rest++;
    }
    augen.push(zeile);
    uebrig.push(rest);
  }
  return { n0, seiten, augen, uebrig };
}

/** Der Anteil, der in einem Wurf übrig bleibt. */
export const bleibt = (seiten: number): number => (seiten - 1) / seiten;

/** Die Zahl der übrigen Würfel, die man im Mittel nach `t` Würfen erwartet. */
export const erwartet = (n0: number, seiten: number, t: number): number => n0 * bleibt(seiten) ** t;

/** Die Halbwertszeit eines Würfels in Würfen: nach dieser Zeit ist im Mittel die Hälfte übrig. */
export const halbwertszeit = (seiten: number): number => Math.log(2) / Math.log(seiten / (seiten - 1));

/** Die Zeit, zu der eine Kurve zum ersten Mal höchstens `ziel` erreicht, linear zwischen den Würfen, sonst undefined. */
export function ersteZeitUnter(werte: readonly number[], ziel: number): number | undefined {
  for (let i = 1; i < werte.length; i++) {
    const a = werte[i - 1] as number;
    const b = werte[i] as number;
    if (b <= ziel) return a === b ? i : i - 1 + (a - ziel) / (a - b);
  }
  return undefined;
}

/** Gleichmäßige Teilung einer Achse: Marken bei Vielfachen von `schritt` bis `max`. */
export function marken(max: number, schritt: number): number[] {
  const m: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += schritt) m.push(Math.round(v * 1000) / 1000);
  return m;
}

/** Ein Schritt, der etwa `ziel` Marken auf die Achse bringt: 1, 2, 5 mal Zehnerpotenz. */
export function schrittFuer(max: number, ziel = 5): number {
  const roh = max / ziel;
  const p = 10 ** Math.floor(Math.log10(roh));
  const r = roh / p;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p;
}

/** Die Daten einer Kurve für die Anzeige: Punkte, Achsen, Marke. Alles in Zahlen, ohne Pixel. */
export interface Kurve {
  /** Name für Bildschirmleser und Beschriftung. */
  name: string;
  punkte: { x: number; y: number }[];
  /** Zeigt Punkte (Würfel) statt einer glatten Linie. */
  gezaehlt: boolean;
  xMax: number;
  yMax: number;
  xSchritt: number;
  ySchritt: number;
  xEinheit: string;
  yEinheit: string;
  /** Ein Kreuz, das jemand gesetzt hat. */
  kreuz?: { x: number; y: number; name?: string };
  /** Eine waagerechte Hilfslinie, zum Beispiel die Hälfte. */
  linieY?: number;
  /** Nur den letzten Punkt mit seinem Wert beschriften. */
  letzterWert: boolean;
  /** Jeden Punkt mit seinem Wert beschriften (gezählte Würfel). */
  alleWerte?: boolean;
}

/** Die glatte Kurve N0 · 2^(−t/T) als Punkte. */
export function glatteKurve(n0: number, halbwert: number, xMax: number, schritte = 48): { x: number; y: number }[] {
  return Array.from({ length: schritte + 1 }, (_, i) => {
    const x = (xMax * i) / schritte;
    return { x, y: n0 * 2 ** (-x / halbwert) };
  });
}
