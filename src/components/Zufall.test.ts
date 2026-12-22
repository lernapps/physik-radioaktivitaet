import { expect, test } from "vite-plus/test";
import { andere, lesen, mische, nahe, wahl, zahl, zufall } from "./Zufall.ts";

test("dieselbe Zufallsfolge je Seed, verschiedene je anderem Seed", () => {
  const a = zufall(5);
  const b = zufall(5);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  expect(zufall(5)()).not.toBe(zufall(6)());
});

test("zahl schreibt mit Komma und rundet", () => {
  expect(zahl(2.5)).toBe("2,5");
  expect(zahl(3, 2)).toBe("3");
  expect(zahl(-0.001, 1)).toBe("0");
});

test("lesen versteht Komma und Punkt, sonst NaN", () => {
  expect(lesen(" 2,5 ")).toBe(2.5);
  expect(Number.isNaN(lesen("abc"))).toBe(true);
  expect(lesen("+6")).toBe(6);
  expect(lesen("\u22122")).toBe(-2);
  expect(lesen("6 e")).toBe(6);
  expect(lesen("137 Neutronen")).toBe(137);
  expect(lesen("1 000")).toBe(1000);
  expect(lesen("2,5 Jahre")).toBe(2.5);
  expect(Number.isNaN(lesen("1 2"))).toBe(true);
  expect(Number.isNaN(lesen(""))).toBe(true);
});

test("nahe, wahl, andere und mische", () => {
  expect(nahe(10.4, 10, 0.05, 0.5)).toBe(true);
  expect(nahe(12, 10, 0.05, 0.5)).toBe(false);
  expect(wahl(() => 0.99, [1, 2, 3])).toBe(3);
  expect(andere(() => 0, [1, 2, 3], 1)).toBe(2);
  expect(mische(zufall(3), [1, 2, 3, 4]).sort((a, b) => a - b)).toEqual([1, 2, 3, 4]);
});
