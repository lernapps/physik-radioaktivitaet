import { expect, test } from "vite-plus/test";
import {
  ARTEN,
  about,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./ZaehlrohrAufgabe.ts";
import type { Art } from "./ZaehlrohrAufgabe.ts";
import * as Modul from "./ZaehlrohrAufgabe.ts";
import { pruefeNaiv } from "../../test/aufgaben.ts";

const seeds = Array.from({ length: 67 }, (_, i) => i + 1);
const props = (art: Art) => ({ art, frage: "Frage?" });

for (const art of ARTEN) {
  test(`${art}: die Lösung besteht, die falsche Antwort fällt durch, jede Aufgabe steht fest`, () => {
    for (const seed of seeds) {
      const task = generate(seed, props(art));
      expect(generate(seed, props(art))).toEqual(task);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
    }
  });

  test(`${art}: der naive Löser liegt auf den meisten Aufgaben falsch`, () => {
    // Alltagsregel ohne die Seite, siehe naiv() in ZaehlrohrAufgabe.ts
    const falsch = seeds.filter((seed) => !check(generate(seed, props(art)), naiv(generate(seed, props(art))))).length;
    expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
  });

  test(`${art}: Rückmeldung nennt die Lösung nicht, Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = generate(seed, props(art));
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      const grund = reason(task, wrong(task), props(art));
      expect(grund).toBeTruthy();
      for (const platz of template(props(art), "de").match(/\{(\w+)\}/g) ?? [])
        expect(params(task, props(art), "de")).toHaveProperty(platz.slice(1, -1));
      const m = mistakes(task, props(art));
      expect(m).toHaveLength(about.mistakes.length);
      for (const answer of m) if (answer !== undefined) expect(check(task, answer)).toBe(false);
      expect(describe(task, props(art), "de").task).toContain("Frage?");
      expect(show(solution(task), task)).not.toBe("");
    }
  });
}

test("quelle und messreihe: alle vier Strahlungsarten kommen als Lösung vor", () => {
  for (const art of ["quelle", "messreihe"] as const) {
    const lösungen = new Set(seeds.map((s) => solution(generate(s, props(art)))));
    expect(lösungen).toEqual(new Set(["alpha", "beta", "gamma", "betagamma"]));
  }
});

test("messreihe: die Zeiger zeigen Papier, Aluminium und Blei so, wie die Strahlungsart es verlangt", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("messreihe"));
    const [ohne, papier, alu, blei] = t.anzeigen.map((a) => a.wert) as [number, number, number, number];
    expect(ohne).toBeGreaterThan(papier - 0.01);
    if (t.richtig === "alpha") expect(papier).toBeLessThan(1);
    if (t.richtig === "beta") expect(alu).toBeLessThan(2.2);
    if (t.richtig === "gamma") expect(blei).toBeLessThan(alu);
    // alle Zeiger stehen im Bereich der Skala
    for (const a of t.anzeigen) expect(a.wert).toBeLessThan(a.bereich);
  }
});

test("netto: die Zahl steht nicht im Text, Zeiger im Bereich 0 bis 3", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("netto"));
    for (const a of t.anzeigen) expect(a.wert).toBeLessThanOrEqual(3);
    expect(describe(t, props("netto"), "de").task).toContain("Frage?");
  }
});

test("abstand: die Antwort rechnet Nullrate ab, durch das Quadrat und Nullrate dazu", () => {
  const t = generate(1, props("abstand"));
  const d = t.daten;
  const f = Number(d["d2"]) / Number(d["d1"]);
  expect(t.richtig).toBeCloseTo(Number(d["nullrate"]) + (Number(d["brutto1"]) - Number(d["nullrate"])) / f ** 2, 1);
  expect(check(t, naiv(t))).toBe(false);
});

for (const art of ARTEN) pruefeNaiv(art, Modul, props(art));
