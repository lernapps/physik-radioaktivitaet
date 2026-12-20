import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Die Zählrate ist die Zählrate der Quelle“: Impulse mit Quelle durch die Zeit, ohne die Nullrate abzuziehen
  "netto-aus-impulsen": (w) => Math.round((Number(w["n1"]) / Number(w["t"])) * 100) / 100,
};
export default naiv;
