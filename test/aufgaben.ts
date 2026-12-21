// Gemeinsame Prüfungen für die Aufgabenkomponenten (KernAufgabe, ZaehlrohrAufgabe, WuerfelAufgabe): jeder naive
// Löser liegt einzeln auf mindestens 70 % der Nummern 1 bis 67 falsch; keine feste Antwort und nicht die größte Zahl
// der Aufgabe trifft auf mehr als 30 %.
import { expect, test } from "vite-plus/test";

interface Modul<T, A, P> {
  generate: (seed: number, props: P) => T;
  check: (task: T, answer: A) => boolean;
  solution: (task: T) => A;
  naive: (task: T) => A[];
  describe: (task: T, props: P, lang: string) => { task: string };
}

export const SEEDS = Array.from({ length: 67 }, (_, i) => i + 1);

export function pruefeNaiv<T, A, P>(name: string, m: Modul<T, A, P>, props: P): void {
  test(`${name}: jeder naive Löser liegt einzeln auf mindestens 70 % falsch`, () => {
    const anzahl = m.naive(m.generate(1, props)).length;
    for (let i = 0; i < anzahl; i++) {
      const falsch = SEEDS.filter((seed) => {
        const t = m.generate(seed, props);
        return !m.check(t, m.naive(t)[i] as A);
      }).length;
      expect(falsch / SEEDS.length, `Löser ${i + 1}`).toBeGreaterThanOrEqual(0.7);
    }
  });
  test(`${name}: keine feste Antwort und nicht die größte Zahl trifft auf mehr als 30 %`, () => {
    // eine feste Antwort: jede vorkommende Lösung, durch die Prüfung der Aufgabe (mit ihrer Toleranz)
    const aufgaben = SEEDS.map((seed) => m.generate(seed, props));
    const kandidaten = [...new Map(aufgaben.map((t) => [JSON.stringify(m.solution(t)), m.solution(t)])).values()];
    const haeufigste = Math.max(...kandidaten.map((k) => aufgaben.filter((t) => m.check(t, k)).length));
    expect(haeufigste / SEEDS.length).toBeLessThanOrEqual(0.3);
    const groesste = SEEDS.filter((seed) => {
      const t = m.generate(seed, props);
      const richtig = m.solution(t);
      const zahlen = (m.describe(t, props, "de").task.match(/\d+(?:,\d+)?/g) ?? []).map((x) =>
        Number(x.replace(",", ".")),
      );
      return typeof richtig === "number" && zahlen.length > 0 && Math.max(...zahlen) === richtig;
    }).length;
    expect(groesste / SEEDS.length).toBeLessThanOrEqual(0.3);
  });
}
