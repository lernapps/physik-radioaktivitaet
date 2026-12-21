import { expect, test } from "vite-plus/test";
import {
  MARKIEREN_MS,
  ROLLEN_MS,
  TAKT_MS,
  bleibt,
  erwartet,
  ersteZeitUnter,
  glatteKurve,
  halbwertszeit,
  marken,
  phaseBei,
  schrittFuer,
  versuch,
} from "./Zerfall.ts";

test("Echtzeit: ein Wurf dauert 2 s, nie weniger", () => {
  expect(TAKT_MS).toBe(2000);
  expect(ROLLEN_MS + MARKIEREN_MS).toBe(2000);
  expect(phaseBei(0).phase).toBe("rollen");
  expect(phaseBei(999).phase).toBe("rollen");
  expect(phaseBei(1000).phase).toBe("markieren");
  expect(phaseBei(1999).phase).toBe("markieren");
  expect(phaseBei(2000).phase).toBe("fertig");
  // der Anteil wächst mit der Uhr: nach einer halben Sekunde ist das Rollen zur Hälfte vorbei
  expect(phaseBei(500).anteil).toBeCloseTo(0.5, 5);
  expect(phaseBei(1500).anteil).toBeCloseTo(0.5, 5);
});

test("der Versuch steht je Seed fest und zählt die Übrigen richtig", () => {
  const a = versuch(3, 100, 6, 10);
  expect(versuch(3, 100, 6, 10)).toEqual(a);
  expect(a.uebrig).toHaveLength(11);
  expect(a.uebrig[0]).toBe(100);
  for (let w = 1; w <= 10; w++) {
    const zeile = a.augen[w - 1] as number[];
    const zerfallen = zeile.filter((x) => x === 6).length;
    expect((a.uebrig[w - 1] as number) - zerfallen).toBe(a.uebrig[w]);
    // wer zerfallen ist, wird nicht mehr geworfen
    if (w > 1) {
      const davor = a.augen[w - 2] as number[];
      zeile.forEach((x, i) => {
        if (davor[i] === 6 || davor[i] === 0) expect(x).toBe(0);
      });
    }
  }
});

test("im Mittel zerfällt jedes Mal derselbe Anteil: die Menge nimmt glatt ab", () => {
  // über viele Versuche liegt der Mittelwert nahe am Erwartungswert
  let summe = 0;
  const n = 60;
  for (let s = 1; s <= n; s++) summe += versuch(s, 100, 6, 4).uebrig[4] as number;
  expect(summe / n).toBeGreaterThan(erwartet(100, 6, 4) - 3);
  expect(summe / n).toBeLessThan(erwartet(100, 6, 4) + 3);
});

test("Halbwertszeit: Münze 1 Wurf, Sechserwürfel etwa 3,8 Würfe", () => {
  expect(halbwertszeit(2)).toBeCloseTo(1, 5);
  expect(halbwertszeit(6)).toBeCloseTo(3.8, 1);
  expect(erwartet(100, 6, halbwertszeit(6))).toBeCloseTo(50, 3);
  expect(bleibt(6)).toBeCloseTo(5 / 6, 6);
});

test("Kurve, Marken und Achsenschritt", () => {
  expect(ersteZeitUnter([100, 80, 40, 20], 50)).toBeCloseTo(1.75, 5);
  expect(ersteZeitUnter([100, 90], 10)).toBeUndefined();
  expect(marken(3, 1)).toEqual([0, 1, 2, 3]);
  expect(schrittFuer(100)).toBe(20);
  expect(schrittFuer(240)).toBe(50);
  const k = glatteKurve(80, 3, 12);
  expect(k[0]).toEqual({ x: 0, y: 80 });
  expect(k[48]?.y).toBeCloseTo(5, 5);
});
