import { expect, test } from "vite-plus/test";
import {
  BEREICHE,
  FENSTER,
  MITTEL_FENSTER,
  NULLRATE,
  REICHWEITE_ALPHA,
  bereichFuer,
  durchlass,
  impulse,
  poisson,
  quellrate,
  skala,
  zaehlrate,
  zeigerWinkel,
} from "./Zaehlen.ts";
import { zufall } from "./Zufall.ts";

test("ohne Quelle zählt das Zählrohr die Nullrate", () => {
  expect(zaehlrate("keine", "ohne", 4)).toBe(NULLRATE);
  expect(quellrate("keine", "ohne", 4)).toBe(0);
});

test("Abstand: im doppelten Abstand ein Viertel, im dreifachen ein Neuntel", () => {
  expect(quellrate("gamma", "ohne", 4)).toBeCloseTo(quellrate("gamma", "ohne", 2) / 4, 9);
  expect(quellrate("beta", "ohne", 6)).toBeCloseTo(quellrate("beta", "ohne", 2) / 9, 9);
});

test("Alpha: Papier und Luft halten es auf", () => {
  expect(quellrate("alpha", "papier", 2)).toBe(0);
  expect(quellrate("alpha", "ohne", REICHWEITE_ALPHA + 1)).toBe(0);
  expect(quellrate("alpha", "ohne", REICHWEITE_ALPHA)).toBeGreaterThan(0);
});

test("Beta: Papier kaum, Aluminium fast ganz; Gamma: Blei schwächt, hält nicht auf", () => {
  expect(durchlass("beta", "papier")).toBeGreaterThan(0.8);
  expect(durchlass("beta", "alu")).toBeLessThan(0.05);
  expect(durchlass("gamma", "alu")).toBeGreaterThan(0.9);
  expect(durchlass("gamma", "blei1")).toBeLessThan(0.5);
  expect(durchlass("gamma", "blei2")).toBeGreaterThan(0);
  expect(durchlass("gamma", "blei2")).toBeLessThan(durchlass("gamma", "blei1"));
});

test("Beta und Gamma zusammen: Aluminium hält nur den Beta-Teil auf", () => {
  const d = durchlass("betagamma", "alu");
  expect(d).toBeGreaterThan(durchlass("beta", "alu"));
  expect(d).toBeLessThan(0.5);
});

test("Zeiger, Skala und Bereich", () => {
  expect(zeigerWinkel(15, 30)).toBe(90);
  expect(zeigerWinkel(99, 30)).toBe(180);
  expect(zeigerWinkel(-1, 30)).toBe(0);
  expect(bereichFuer(2.5)).toBe(3);
  expect(bereichFuer(12)).toBe(30);
  expect(bereichFuer(100)).toBe(300);
  for (const b of BEREICHE) expect(skala(b).gross / skala(b).klein).toBe(10);
});

test("Impulse sind je Seed fest und folgen im Mittel der Rate", () => {
  expect(impulse(3, 5, 20)).toBe(impulse(3, 5, 20));
  let summe = 0;
  const n = 4000;
  for (let i = 0; i < n; i++) summe += impulse(7, i, 20);
  expect(summe / (n * FENSTER)).toBeGreaterThan(18.5);
  expect(summe / (n * FENSTER)).toBeLessThan(21.5);
  expect(poisson(zufall(1), 0)).toBe(0);
});

test("Echtzeit: der Zeiger mittelt 5 s, ein Fenster dauert 0,1 s", () => {
  expect(FENSTER * MITTEL_FENSTER).toBeCloseTo(5, 9);
});
