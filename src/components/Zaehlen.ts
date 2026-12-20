// Rechenkern der Zählrohr-Komponenten: eine vereinfachte Messung mit Quelle, Abschirmung und Abstand. Anzeige und
// Prüfung rechnen mit diesem Code. Das Modell ist vereinfacht: Punktquelle, Zählrohr ohne Totzeit, Werte gerundet.
// Echte Werte hängen von Quelle, Energie, Zählrohr und Aufbau ab.
import { zufall } from "./Zufall.ts";

export type Strahlung = "alpha" | "beta" | "gamma" | "betagamma" | "keine";
export type Schirm = "ohne" | "papier" | "alu" | "blei1" | "blei2";

export const SCHIRME: Schirm[] = ["ohne", "papier", "alu", "blei1", "blei2"];
export const SCHIRMNAME: Record<Schirm, string> = {
  ohne: "ohne Schirm",
  papier: "Papier",
  alu: "Aluminium 3 mm",
  blei1: "Blei 1 cm",
  blei2: "Blei 2 cm",
};
export const STRAHLNAME: Record<Strahlung, string> = {
  alpha: "Alpha-Strahler",
  beta: "Beta-Strahler",
  gamma: "Gamma-Strahler",
  betagamma: "Beta- und Gamma-Strahler",
  keine: "keine Quelle",
};

/** Die Nullrate in Impulsen je Sekunde: das Zählrohr zählt auch ohne Quelle (Umgebung, Höhenstrahlung, Gestein). */
export const NULLRATE = 0.4;
/** Alpha-Teilchen kommen in Luft nur wenige Zentimeter weit. */
export const REICHWEITE_ALPHA = 4;
/** Die Zählrate im Abstand von 2 cm ohne Schirm, für Stärke 1, in Impulsen je Sekunde. */
export const BASIS: Record<Strahlung, number> = { alpha: 60, beta: 80, gamma: 25, betagamma: 70, keine: 0 };

/** Der Anteil, der durch den Schirm kommt, je Strahlungsart. Gerundete, vereinfachte Werte. */
const DURCH: Record<"alpha" | "beta" | "gamma", Record<Schirm, number>> = {
  alpha: { ohne: 1, papier: 0, alu: 0, blei1: 0, blei2: 0 },
  beta: { ohne: 1, papier: 0.9, alu: 0.03, blei1: 0.01, blei2: 0 },
  gamma: { ohne: 1, papier: 1, alu: 0.97, blei1: 0.35, blei2: 0.12 },
};
/** Bei Beta und Gamma gemeinsam kommen vier Fünftel der Impulse von Beta, ein Fünftel von Gamma. */
const BETA_ANTEIL = 0.8;

/** Der Anteil der Strahlung einer Art, der den Schirm durchdringt. */
export function durchlass(art: Strahlung, schirm: Schirm): number {
  if (art === "keine") return 0;
  if (art === "betagamma") return BETA_ANTEIL * DURCH.beta[schirm] + (1 - BETA_ANTEIL) * DURCH.gamma[schirm];
  return DURCH[art][schirm];
}

/**
 * Die Zählrate der Quelle allein (ohne Nullrate) in Impulsen je Sekunde im Abstand `abstand` cm. Sie sinkt mit dem
 * Quadrat des Abstands. Alpha-Teilchen kommen in Luft nur REICHWEITE_ALPHA cm weit.
 */
export function quellrate(art: Strahlung, schirm: Schirm, abstand: number, staerke = 1): number {
  if (art === "alpha" && abstand > REICHWEITE_ALPHA) return 0;
  const geometrie = (2 / Math.max(abstand, 2)) ** 2;
  return BASIS[art] * staerke * geometrie * durchlass(art, schirm);
}

/** Die Zählrate, die das Zählrohr im Mittel zeigt: Quelle plus Nullrate. */
export const zaehlrate = (art: Strahlung, schirm: Schirm, abstand: number, staerke = 1): number =>
  NULLRATE + quellrate(art, schirm, abstand, staerke);

/** Die Messbereiche des Zählratenmessers: Endausschlag in Impulsen je Sekunde. */
export const BEREICHE = [3, 30, 300] as const;
export type Bereich = (typeof BEREICHE)[number];

/** Der kleinste Bereich, in dem ein Wert nicht am Anschlag steht. */
export const bereichFuer = (wert: number): Bereich => BEREICHE.find((b) => wert <= b * 0.95) ?? 300;

/** Marken einer Skala: beschriftet alle `gross`, kleine Striche alle `klein`. */
export function skala(bereich: number): { gross: number; klein: number } {
  return bereich === 3
    ? { gross: 1, klein: 0.1 }
    : bereich === 30
      ? { gross: 10, klein: 1 }
      : { gross: 100, klein: 10 };
}

/** Der Winkel des Zeigers in Grad: 0 am linken Ende, 180 am rechten. */
export const zeigerWinkel = (wert: number, bereich: number): number => Math.min(1, Math.max(0, wert / bereich)) * 180;

/** Die Zahl der Impulse in einem Zeitfenster aus einer Poisson-Verteilung (Knuth). Für Mittelwerte bis etwa 30. */
export function poisson(next: () => number, mittel: number): number {
  const grenze = Math.exp(-mittel);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= next();
  } while (p > grenze && k < 200);
  return k - 1;
}

/** Ein Zeitfenster der Messung: so lang ist es in s. */
export const FENSTER = 0.1;
/** Wie viele Fenster der Zählratenmesser mittelt: 5 s. */
export const MITTEL_FENSTER = 50;

/** Die Impulse im Fenster `nr` bei der Rate `rate`: je Seed und Nummer fest. */
export function impulse(seed: number, nr: number, rate: number): number {
  return poisson(zufall(seed * 100003 + nr), rate * FENSTER);
}

/** Wann in einem Fenster ein Impuls kommt, als Anteil des Fensters (je Seed, Nummer und Zähler fest). */
export const impulsLage = (seed: number, nr: number, i: number): number => zufall(seed * 7919 + nr * 31 + i)();
