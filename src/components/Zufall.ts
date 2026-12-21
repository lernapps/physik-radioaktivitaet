// Kleine Helfer, die alle Komponenten teilen: eine feste Zufallsfolge je Seed, Zahlen mit Komma, Toleranz.

/** Eine einfache Zufallsfolge aus einem Seed (mulberry32): dieselbe Aufgabe je Seed. */
export function zufall(seed: number): () => number {
  // den Seed mischen, damit benachbarte Nummern verschiedene Folgen geben
  let state = Math.imul(seed >>> 0, 0x9e3779b1) >>> 0;
  const folge = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  folge();
  folge();
  return folge;
}

/** Ein Element aus einer Liste nach der Zufallsfolge. */
export const wahl = <T>(next: () => number, liste: readonly T[]): T => liste[Math.floor(next() * liste.length)] as T;

/** Eine Zahl mit Dezimalkomma, auf `stellen` Stellen gerundet, ohne überflüssige Nullen. */
export function zahl(wert: number, stellen = 1): string {
  const f = 10 ** stellen;
  const gerundet = Math.round(wert * f) / f;
  return String(Object.is(gerundet, -0) ? 0 : gerundet).replace(".", ",");
}

/** Ob zwei Zahlen innerhalb der Toleranz liegen: relativ oder absolut, das größere zählt. */
export const nahe = (a: number, b: number, relativ = 0.05, absolut = 0.5): boolean =>
  Math.abs(a - b) <= Math.max(absolut, Math.abs(b) * relativ);

/**
 * Eine Zahl aus einem Text, sonst NaN. Versteht Komma und Punkt, „+6“, das Minuszeichen „−“, Leerzeichen als
 * Tausendertrennung („1 000“) und ein Wort danach als Einheit („6 Neutronen“, „6 e“).
 */
export function lesen(text: string): number {
  const t = text
    .trim()
    .replace(/\u2212/g, "-")
    .replace(/^([+-]?[\d\s\u00a0\u202f]*[\d][.,]?\d*)\s*[A-Za-zÄÖÜäöüß/ ]*$/u, "$1")
    .replace(/(\d)[\s\u00a0\u202f]+(?=\d{3}\b)/g, "$1")
    .replace(",", ".");
  return t === "" ? Number.NaN : Number(t);
}

/** Ein Element der Liste, das nicht `nicht` ist, nach der Zufallsfolge. */
export function andere<T>(next: () => number, liste: readonly T[], nicht: T): T {
  const rest = liste.filter((x) => x !== nicht);
  return wahl(next, rest);
}

/** Die Liste gemischt nach der Zufallsfolge (Fisher-Yates). */
export function mische<T>(next: () => number, liste: readonly T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}
