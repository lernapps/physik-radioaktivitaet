import type { Naive } from "./typ.ts";

const feld = (w: Record<string, unknown>, k: string): number => Number((w["f"] as Record<string, number>)[k]);

const naiv: Record<string, Naive> = {
  kettenreaktion: [
    // „Die Regelstäbe nehmen alles auf, was übrig ist“: die Neutronen für die nächste Generation vergessen
    (w) => Number(w["N"]) * (2.4 - Number(w["v"])),
    // „Frei minus was gebraucht wird“: die verlorenen Neutronen vergessen
    (w) => Number(w["N"]) * 1.4,
    // „Gleich viele wie Spaltungen“: die erste Zahl
    (w) => Number(w["N"]),
    // „Die Verlorenen nehmen die Regelstäbe“: die Zahl der Verluste
    (w) => Math.round(Number(w["N"]) * Number(w["v"])),
  ],
  "fusion-bilanz": [
    // „Alles bleibt im neuen Kern“ oder „nur ein Teil gezählt“: die typische Fehlrechnung der Daten
    (w) => Number(w["m"]) * Number((w["r"] as Record<string, number>)["falsch"]),
    // „Helium heißt 2“: die bekannte Zahl aus dem Alltag (Helium hat 2 Protonen), mal der Zahl der Fusionen
    (w) => 2 * Number(w["m"]),
    // „Deuterium = 2, Tritium = 3 Teilchen“ aus der Vorsilbe, und gefragt seien immer die Teilchen zusammen
    (w) => {
      const r = w["r"] as Record<string, string>;
      const teile = (r["links"] ?? "").match(/Deuterium|Tritium|Helium-3|Lithium-6|Neutron/g) ?? [];
      const zwei = (r["links"] ?? "").startsWith("Zwei") ? 2 : 1;
      const wert: Record<string, number> = { Deuterium: 2, Tritium: 3, "Helium-3": 3, "Lithium-6": 6, Neutron: 1 };
      return Number(w["m"]) * teile.reduce((s, t) => s + (wert[t] ?? 0), 0) * (teile.length === 1 ? zwei : 1);
    },
  ],
  abklingzeit: [
    // „Zeit durch den Nenner“: so oft geteilt, wie der Bruch klein ist
    (w) => feld(w, "jahre") / feld(w, "nenner"),
    // „einmal halbiert“: die Zeit durch zwei
    (w) => feld(w, "jahre") / 2,
    // „die Zahl im Text“
    (w) => feld(w, "jahre"),
  ],
};
export default naiv;
