import { expect, test } from "vite-plus/test";
import {
  ARTEN,
  about,
  check,
  describe,
  generate,
  mistakes,
  naiv,
  naive,
  params,
  reason,
  show,
  solution,
  template,
  wrong,
} from "./KernAufgabe.ts";
import type { Art } from "./KernAufgabe.ts";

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
    // Alltagsregel ohne die Seite, siehe naiv() in KernAufgabe.ts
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

test("tochter: vier verschiedene Optionen, alle Zerfallsarten kommen vor", () => {
  const arten = new Set<string>();
  for (const seed of seeds) {
    const t = generate(seed, props("tochter"));
    expect(new Set(t.optionen.map((o) => o.wert)).size).toBe(4);
    arten.add(String(t.daten["zerfall"]));
    const [p, n] = String(t.richtig).split("-").map(Number) as [number, number];
    expect(p).toBeGreaterThan(0);
    expect(n).toBeGreaterThanOrEqual(0);
  }
  expect(arten).toEqual(new Set(["alpha", "beta", "gamma"]));
});

test("tochter: Optionen etwa gleich lang", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("tochter"));
    const l = t.optionen.map((o) => o.text.length);
    expect(Math.max(...l) - Math.min(...l)).toBeLessThan(6);
  }
});

test("zerfallsart: alle vier Antworten kommen vor und die Tochter passt zur Antwort", () => {
  const lösungen = new Set(seeds.map((s) => solution(generate(s, props("zerfallsart")))));
  expect(lösungen).toEqual(new Set(["alpha", "beta", "gamma", "keine"]));
  for (const seed of seeds) {
    const t = generate(seed, props("zerfallsart"));
    const d = t.daten;
    const dp = Number(d["tp"]) - Number(d["p"]);
    const dn = Number(d["tn"]) - Number(d["n"]);
    if (t.richtig === "alpha") expect([dp, dn]).toEqual([-2, -2]);
    if (t.richtig === "beta") expect([dp, dn]).toEqual([1, -1]);
    if (t.richtig === "gamma") expect([dp, dn]).toEqual([0, 0]);
    if (t.richtig === "keine")
      expect([
        [-2, -2],
        [1, -1],
        [0, 0],
      ]).not.toContainEqual([dp, dn]);
  }
});

test("element: das Paar hat dieselbe Protonenzahl, das ähnliche dieselbe Massenzahl", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("element"));
    const [x, y] = String(t.richtig).split(" und ");
    const a = t.atome.find((q) => q.name === x)!;
    const b = t.atome.find((q) => q.name === y)!;
    expect(a.p).toBe(b.p);
    expect(a.n).not.toBe(b.n);
    expect(t.richtig).not.toBe(t.daten["aehnlich"]);
    expect(t.richtig).not.toBe(t.daten["gleicheN"]);
    expect(new Set(t.atome.map((q) => `${q.p}-${q.n}`)).size).toBe(4);
    expect(new Set(t.optionen.map((o) => o.wert)).size).toBe(4);
  }
});

for (const art of ARTEN)
  test(`${art}: jeder naive Löser liegt einzeln auf mindestens 70 % falsch`, () => {
    const anzahl = naive(generate(1, props(art))).length;
    for (let i = 0; i < anzahl; i++) {
      const falsch = seeds.filter((seed) => {
        const t = generate(seed, props(art));
        return !check(t, naive(t)[i] as string | number);
      }).length;
      expect(falsch / seeds.length).toBeGreaterThanOrEqual(0.7);
    }
  });

for (const art of ARTEN)
  test(`${art}: keine feste Antwort und nicht die größte Zahl trifft auf mehr als 30 %`, () => {
    const loesungen = seeds.map((seed) => String(solution(generate(seed, props(art)))));
    const haeufigste = Math.max(...[...new Set(loesungen)].map((l) => loesungen.filter((x) => x === l).length));
    expect(haeufigste / seeds.length).toBeLessThanOrEqual(0.3);
    const groesste = seeds.filter((seed) => {
      const t = generate(seed, props(art));
      const zahlen = describe(t, props(art), "de").task.match(/\d+/g)?.map(Number);
      return typeof t.richtig === "number" && zahlen !== undefined && Math.max(...zahlen) === t.richtig;
    }).length;
    expect(groesste / seeds.length).toBeLessThanOrEqual(0.3);
  });

test("bilanz: Massenzahlen, Protonen und Neutronen bleiben erhalten, alle drei Fragen kommen vor", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("bilanz"));
    const d = t.daten;
    expect(Number(d["aA"]) + Number(d["aB"]) + Number(d["k"])).toBe(236);
  }
  const verschieden = new Set(seeds.map((s) => JSON.stringify(generate(s, props("bilanz")).kaesten)));
  expect(verschieden.size).toBeGreaterThanOrEqual(60);
});

test("bilanz: Protonen und Neutronen bleiben erhalten", () => {
  for (const seed of seeds) {
    const t = generate(seed, props("bilanz"));
    const d = t.daten;
    expect(Number(d["pA"]) + Number(d["pB"])).toBe(92);
    expect(Number(d["nA"]) + Number(d["nB"]) + Number(d["k"])).toBe(144);
  }
  const fragen = new Set(seeds.map((s) => generate(s, props("bilanz")).daten["frage"]));
  expect(fragen).toEqual(new Set(["masse", "frei", "neutronen"]));
});
