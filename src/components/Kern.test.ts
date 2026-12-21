import { expect, test } from "vite-plus/test";
import { DAUER_MS, SPALTUNGEN, ZERFAELLE, atomBild, haufen, nuklidKurz, szene, tochter } from "./Kern.ts";

test("Alpha nimmt zwei Protonen und zwei Neutronen mit, Beta macht ein Neutron zum Proton, Gamma ändert nichts", () => {
  expect(tochter(88, 138, "alpha")).toEqual({ p: 86, n: 136 });
  expect(tochter(6, 8, "beta")).toEqual({ p: 7, n: 7 });
  expect(tochter(56, 81, "gamma")).toEqual({ p: 56, n: 81 });
});

test("die echten Zerfälle ergeben die genannten Tochterkerne", () => {
  for (const z of ZERFAELLE) {
    const t = tochter(z.p, z.n, z.art);
    expect(nuklidKurz(t.p, t.n)).toBe(z.tochter);
  }
});

test("die echten Spaltungen erhalten Protonen und Neutronen", () => {
  for (const s of SPALTUNGEN) {
    expect(s.a.p + s.b.p).toBe(92);
    expect(s.a.n + s.b.n + s.k).toBe(144);
  }
});

test("der Haufen hat so viele Kugeln wie Teilchen, mit der richtigen Zahl Protonen", () => {
  const h = haufen(6, 8);
  expect(h).toHaveLength(14);
  expect(h.filter((k) => k.art === "p")).toHaveLength(6);
  const atom = atomBild(10, 10, { x: 100, y: 100 });
  expect(atom.kugeln.filter((k) => k.art === "e")).toHaveLength(10);
  expect(atom.ringe).toHaveLength(2);
});

const zaehle = (art: "alpha" | "beta" | "gamma" | "spaltung" | "fusion", t: number) => {
  const s = szene(art, t);
  const alle = s.kugeln;
  return {
    p: alle.filter((k) => k.art === "p").length,
    n: alle.filter((k) => k.art === "n").length,
    e: alle.filter((k) => k.art === "e").length,
  };
};

test("Vorgänge: Teilchenzahlen am Anfang und am Ende stimmen mit der Regel", () => {
  expect(zaehle("alpha", 0)).toEqual({ p: 10, n: 14, e: 0 });
  expect(zaehle("alpha", 1)).toEqual({ p: 10, n: 14, e: 0 });
  expect(zaehle("beta", 0)).toEqual({ p: 10, n: 14, e: 0 });
  // nach dem Betazerfall: ein Proton mehr, ein Neutron weniger, ein Elektron
  expect(zaehle("beta", 1)).toEqual({ p: 11, n: 13, e: 1 });
  expect(zaehle("gamma", 1)).toEqual({ p: 10, n: 14, e: 0 });
  expect(zaehle("fusion", 0)).toEqual({ p: 2, n: 3, e: 0 });
  expect(zaehle("fusion", 1)).toEqual({ p: 2, n: 3, e: 0 });
  // Spaltung: vor dem Einfangen 24 Kugeln und das einfallende Neutron, danach 25 Kugeln
  expect(szene("spaltung", 0).kugeln).toHaveLength(25);
  expect(szene("spaltung", 1).kugeln).toHaveLength(25);
});

test("Alpha: nach dem Vorgang ist der Kern um 2 Protonen und 2 Neutronen kleiner (im Haufen)", () => {
  const s = szene("alpha", 1);
  const links = s.kugeln.filter((k) => k.x < 200);
  expect(links.filter((k) => k.art === "p")).toHaveLength(8);
  expect(links.filter((k) => k.art === "n")).toHaveLength(12);
});

test("Echtzeit: ein Vorgang dauert 3 s", () => {
  expect(DAUER_MS).toBe(3000);
});
