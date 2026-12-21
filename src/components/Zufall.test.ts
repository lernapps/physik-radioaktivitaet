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
});

test("nahe, wahl, andere und mische", () => {
  expect(nahe(10.4, 10, 0.05, 0.5)).toBe(true);
  expect(nahe(12, 10, 0.05, 0.5)).toBe(false);
  expect(wahl(() => 0.99, [1, 2, 3])).toBe(3);
  expect(andere(() => 0, [1, 2, 3], 1)).toBe(2);
  expect(mische(zufall(3), [1, 2, 3, 4]).sort((a, b) => a - b)).toEqual([1, 2, 3, 4]);
});
