import type { Naive } from "./typ.ts";

const naiv: Record<string, Naive> = {
  kettenreaktion: [
    // „Die Regelstäbe nehmen alles auf, was übrig ist“: die Neutronen für die nächste Generation vergessen
    (w) => Number(w["f"]) * Number(w["N"]) - Number(w["L"]),
    // „Frei minus was gebraucht wird“: die Neutronen vergessen, die den Reaktor verlassen
    (w) => Number(w["f"]) * Number(w["N"]) - Number(w["Z"]),
    // „Die Regelstäbe nehmen die Hälfte“: geschätzt
    (w) => (Number(w["f"]) * Number(w["N"])) / 2,
    // „Gleich viele wie Spaltungen“: die erste Zahl
    (w) => Number(w["N"]),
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
  // „Jede Halbwertszeit nimmt ein Stück weg“: die Halbwertszeit mal dem Nenner des Bruchs statt mal der Zahl der Halbierungen
  abklingzeit: (w) =>
    Number((w["s"] as Record<string, number>)["t"]) * Number((w["b"] as Record<string, number>)["nenner"]),
};
export default naiv;
