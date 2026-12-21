import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Die Zahl im Namen ist die Zahl der Neutronen“: die Massenzahl als Neutronenzahl
  neutronenzahl: (w) => Number((w["e"] as Record<string, number>)["a"]),
  // „Die Zahl im Namen ist die Zahl der Elektronen“: die Massenzahl als Elektronenzahl
  elektronenzahl: (w) => Number((w["e"] as Record<string, number>)["a"]),
};
export default naiv;
