import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Halbwertszeit heißt halbiert“: nur einmal halbieren, egal wie viele Halbwertszeiten vergangen sind
  "rest-nach-zeit": (w) => Number(w["A"]) / 2,
  // „Quelle halbiert, Nullrate kommt dazu“: ebenfalls nur einmal halbiert
  "zaehlrate-mit-nullrate": (w) => Math.round((Number(w["Z"]) / 2 + Number(w["nr"])) * 10) / 10,
};
export default naiv;
