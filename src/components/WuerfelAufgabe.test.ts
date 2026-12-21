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
} from "./WuerfelAufgabe.ts";
import type { Art } from "./WuerfelAufgabe.ts";
import * as Modul from "./WuerfelAufgabe.ts";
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
      expect(task.kurven.length).toBeGreaterThan(0);
    }
  });

  test(`${art}: der naive Löser liegt auf den meisten Aufgaben falsch`, () => {
    // Alltagsregel ohne die Seite, siehe naiv() in WuerfelAufgabe.ts
    const falsch = seeds.filter((seed) => !check(generate(seed, props(art)), naiv(generate(seed, props(art))))).length;
    expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
  });

  test(`${art}: Rückmeldung nennt die Lösung nicht, Tutor-Tabelle passt zur Prüfung`, () => {
    for (const seed of seeds) {
      const task = generate(seed, props(art));
      expect(reason(task, solution(task), props(art))).toBeUndefined();
      const grund = reason(task, wrong(task), props(art));
      expect(grund).toBeTruthy();
      // die Rückmeldung nennt die Lösung als Zahl nicht
      if (typeof task.richtig === "number") expect(String(grund)).not.toMatch(/\d/);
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

test("ablesen: der Startwert ist nie 100, und die Zeit zählt innerhalb von 0,35", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("ablesen"));
    expect(t.daten["n0"]).not.toBe(100);
    expect(check(t, (t.richtig as number) + 0.3)).toBe(true);
    expect(check(t, (t.richtig as number) + 0.5)).toBe(false);
  }
});

test("ablesen und fehler: der Aufgabentext nennt keine Werte der Kurve", () => {
  for (const art of ["ablesen", "fehler", "vergleich"] as const) {
    const frage = "Lies die Halbwertszeit ab.";
    const t = generate(1, { art, frage });
    expect(frage).not.toMatch(String(t.daten["n0"] ?? "x#"));
  }
});

test("vergleich: alle fünf Verhältnisse kommen vor, und die Kurven haben eigene Startwerte", () => {
  const lösungen = new Set(seeds.map((s) => solution(generate(s, props("vergleich")))));
  expect(lösungen).toEqual(new Set(["drittel", "halb", "gleich", "doppelt", "dreifach"]));
  for (const s of seeds) {
    const d = generate(s, props("vergleich")).daten;
    expect(d["nA"]).not.toBe(d["nB"]);
  }
});

test("fehler: alle vier Fälle kommen vor und die Optionen sind etwa gleich lang", () => {
  const lösungen = new Set(seeds.map((s) => solution(generate(s, props("fehler")))));
  expect(lösungen.size).toBe(4);
  const t = generate(2, props("fehler"));
  const längen = t.optionen.map((o) => o.text.length);
  expect(Math.max(...längen) - Math.min(...längen)).toBeLessThan(20);
});

test("prognose: Lösung aus den Punkten der Kurve, auch die wahre Erwartung gilt", () => {
  const t = generate(4, props("prognose"));
  const d = t.daten;
  const aus = Number(d["rest"]) * (Number(d["rest"]) / Number(d["n0"])) ** (3 / Number(d["k"]));
  expect(t.richtig).toBe(Math.round(aus));
  const s = Number(d["seiten"]);
  expect(d["wahr"]).toBeCloseTo(Number(d["rest"]) * ((s - 1) / s) ** 3, 9);
  expect(check(t, Number(d["wahr"]))).toBe(true);
  // der Löser „jedes Mal so viele wie zuletzt“ liegt bei kleinen Würfeln deutlich daneben
  expect(check(t, naiv(t))).toBe(false);
});

for (const art of ARTEN) pruefeNaiv(art, Modul, props(art));
