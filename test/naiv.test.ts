// Naiver Löser je generated-Block: rechnet nach Alltagsregeln, ohne die Seite zu kennen. Auf den meisten Aufgaben
// muss er falsch liegen, sonst ist der Bereich der Werte zu leicht (Regel exercise-needs-the-page).
// Jeder generated-Block der App braucht hier einen Eintrag; ein Block ohne Eintrag lässt den Test fehlschlagen.
import { parse } from "yaml";
import { expect, test } from "vite-plus/test";
import { generate } from "../node_modules/@lernapps/app-templates/runtime/explainer/generated/values.ts";
import { Fraction } from "../node_modules/@lernapps/app-templates/runtime/explainer/fraction.ts";

import type { Naive, Wert } from "./naiv/typ.ts";

// Der naive Löser je Block steht in `test/naiv/<kapitel>.ts` (Standardexport: Block-ID → Löser; Dateien mit `_` am
// Anfang zählen nicht). Die Alltagsregel, die er anwendet, steht als Kommentar daneben.
// @ts-expect-error -- vp check kennt import.meta.glob nicht; Vite ersetzt den Aufruf beim Testlauf
const dateien = import.meta.glob(["./naiv/*.ts", "!./naiv/_*.ts", "!./naiv/typ.ts"], {
  eager: true,
  import: "default",
}) as Record<string, Record<string, Naive>>;
const NAIV: Record<string, Naive> = Object.assign({}, ...Object.values(dateien));

const SCHWELLE = 0.7;
const SEEDS = Array.from({ length: 67 }, (_, i) => i + 1);

// @ts-expect-error -- vp check kennt import.meta.glob nicht; Vite ersetzt den Aufruf beim Testlauf
const yamlDateien = import.meta.glob("../src/**/*.yaml", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

function einfach(w: unknown): Wert {
  if (w instanceof Fraction) return w.toNumber();
  if (Array.isArray(w)) return w.map(einfach);
  if (w !== null && typeof w === "object")
    return Object.fromEntries(Object.entries(w).map(([k, x]) => [k, einfach(x)]));
  return w as Wert;
}
function bloecke(knoten: unknown, into: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(knoten)) knoten.forEach((k) => bloecke(k, into));
  else if (knoten !== null && typeof knoten === "object") {
    const o = knoten as Record<string, unknown>;
    if (o.type === "generated") into.push(o);
    Object.values(o).forEach((k) => bloecke(k, into));
  }
  return into;
}

const daten: Record<string, Record<string, unknown>[]> = {};
const seiten: unknown[] = [];
for (const [pfad, text] of Object.entries(yamlDateien)) {
  if (pfad.includes("/src/data/")) daten[pfad.replace(/^.*\//, "").replace(".yaml", "")] = parse(text);
  else seiten.push(parse(text));
}
const alle = bloecke(seiten);

test("jeder generated-Block hat einen naiven Löser", () => {
  expect(alle.map((b) => b.id as string).filter((id) => !(id in NAIV))).toEqual([]);
});

for (const block of alle) {
  const eintrag = NAIV[block.id as string];
  if (eintrag === undefined) continue;
  const aufgaben = SEEDS.map((seed) => {
    const task = generate(
      block as unknown as Parameters<typeof generate>[0],
      seed,
      daten as unknown as Parameters<typeof generate>[2],
    );
    const werte = einfach(task.values) as Record<string, Wert>;
    // der Aufgabentext mit den gezogenen Werten: nur die Zahlen, die Lernende sehen
    const text = String((block.task as { text: string }).text).replace(/\{\{([\w.]+)\}\}/g, (_, pfad: string) => {
      const wert = pfad
        .split(".")
        .reduce<Wert | undefined>((w, k) => (w as Record<string, Wert> | undefined)?.[k], werte);
      return typeof wert === "number" || typeof wert === "string" ? String(wert) : "";
    });
    return { richtig: einfach(task.answer), werte, text };
  });
  const loeser = Array.isArray(eintrag) ? eintrag : [eintrag];
  loeser.forEach((naiv, i) => {
    test(`naiver Löser ${i + 1} liegt bei ${String(block.id)} meistens falsch`, () => {
      const falsch = aufgaben.filter((a) => JSON.stringify(naiv(a.werte)) !== JSON.stringify(a.richtig)).length;
      expect(falsch / SEEDS.length).toBeGreaterThanOrEqual(SCHWELLE);
    });
  });
  test(`bei ${String(block.id)} trifft keine feste Antwort und nicht die größte Zahl auf mehr als 30 %`, () => {
    const texte = aufgaben.map((a) => JSON.stringify(a.richtig));
    const haeufigste = Math.max(...[...new Set(texte)].map((t) => texte.filter((x) => x === t).length));
    expect(haeufigste / SEEDS.length).toBeLessThanOrEqual(0.3);
    const groesste = aufgaben.filter((a) => {
      const z = (a.text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(",", ".")));
      return z.length > 0 && Math.max(...z) === a.richtig;
    }).length;
    expect(groesste / SEEDS.length).toBeLessThanOrEqual(0.3);
  });
}
