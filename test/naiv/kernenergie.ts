import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Jede Generation kommen k Spaltungen dazu“: linear statt vervielfacht
  kettenreaktion: (w) => Number(w["k"]) * (Number(w["g"]) - 1),
  // „Alle Neutronen der Ausgangskerne bleiben im neuen Kern“: die freien Neutronen werden nicht abgezogen
  "fusion-bilanz": (w) => Number((w["r"] as Record<string, number>)["falsch"]),
  // „Jede Halbwertszeit nimmt ein Stück weg“: die Halbwertszeit mal dem Nenner des Bruchs statt mal der Zahl der Halbierungen
  abklingzeit: (w) =>
    Number((w["s"] as Record<string, number>)["t"]) * Number((w["b"] as Record<string, number>)["nenner"]),
};
export default naiv;
