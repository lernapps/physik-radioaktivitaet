import type { Naiv } from "./typ.ts";

const naiv: Record<string, Naiv> = {
  // „Doppelt so weit weg, halb so viel“: der Abstand geht nur einfach ein, nicht mit dem Quadrat
  "dosis-abstand-zeit": (w) => (Number(w["P"]) / Number(w["r"])) * Number(w["t"]),
  // „Die größere Zahl ist die größere Dosis“: sortiert nach der Zahl und übersieht µSv und mSv
  "dosen-ordnen": (w) =>
    [...(w["es"] as Record<string, number | string>[])]
      .sort((a, b) => Number(a["zahl"]) - Number(b["zahl"]))
      .map((e) => String(e["anzeige"])),
  // „Zahl durch Zahl“: teilt die Zahl in mSv durch die Tagesdosis in µSv, ohne in µSv umzurechnen
  "untersuchung-in-tagen": (w) => Math.round(Number((w["u"] as Record<string, number>)["msv"]) / Number(w["d"])),
};
export default naiv;
