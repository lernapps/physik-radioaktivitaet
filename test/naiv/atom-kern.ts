import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Die Zahl im Namen ist die Zahl der Neutronen“: die Massenzahl als Neutronenzahl
  neutronenzahl: (w) => Number((w["e"] as Record<string, number>)["a"]),
};
export default naiv;
