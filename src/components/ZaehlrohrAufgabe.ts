// Die Logik von ZaehlrohrAufgabe.vue: Aufgaben mit dem Zählrohr. Rein und deterministisch: gleicher Seed, gleiche
// Aufgabe. Anzeige und Prüfung rechnen mit Zaehlen.ts. Die Zahlen einer Aufgabe stehen am Zeigerinstrument und am
// Aufbau, nicht im Aufgabentext. Die Geräte zeigen Zeiger und Skala, keine Zahl.
import { SCHIRMNAME, zaehlrate } from "./Zaehlen.ts";
import type { Schirm, Strahlung } from "./Zaehlen.ts";
import { mische, nahe, wahl, zahl, zufall } from "./Zufall.ts";

export type Art = "quelle" | "messreihe" | "netto" | "abstand";
export const ARTEN: Art[] = ["quelle", "messreihe", "netto", "abstand"];

export interface Props {
  art: Art;
  /** Die Frage über dem Aufbau. */
  frage: string;
}

export type Answer = string | number;

/** Ein Zeigerinstrument der Aufgabe. */
export interface Anzeige {
  /** Unter welchen Umständen es misst, zum Beispiel „ohne Quelle“. */
  titel: string;
  wert: number;
  bereich: number;
}

export interface Task {
  art: Art;
  richtig: Answer;
  eingabe: "wahl" | "zahl";
  optionen: { wert: string; text: string }[];
  einheit: string;
  /** Die Zahlen der Aufgabe für den Tutor und die Rückmeldung. */
  daten: Record<string, number | string>;
  /** Die festen Zeigerinstrumente (ohne den Versuch). */
  anzeigen: Anzeige[];
  /** Die verborgene Strahlungsart des Versuchs (nur `quelle`) und ihre Stärke. */
  strahlung?: Strahlung;
  staerke: number;
  /** Der Aufbau, den die Aufgabe zeigt: Abstände in cm. */
  aufbau?: { d1: number; d2?: number };
}

const OPTIONEN: { wert: string; text: string }[] = [
  { wert: "alpha", text: "Die Probe sendet nur Alpha-Strahlung aus." },
  { wert: "beta", text: "Die Probe sendet nur Beta-Strahlung aus." },
  { wert: "gamma", text: "Die Probe sendet nur Gamma-Strahlung aus." },
  { wert: "betagamma", text: "Die Probe sendet Beta- und Gamma-Strahlung aus." },
];
const ARTEN_STRAHLUNG = ["alpha", "beta", "gamma", "betagamma"] as const;

// ---------------------------------------------------------------------------------------------------------------
// Quelle: die Strahlungsart einer unbekannten Probe durch Messen bestimmen

function quelle(seed: number): Task {
  const next = zufall(seed);
  const strahlung = ARTEN_STRAHLUNG[(seed + Math.floor(next() * 4)) % 4] as Strahlung;
  return {
    art: "quelle",
    richtig: strahlung,
    eingabe: "wahl",
    optionen: OPTIONEN,
    einheit: "",
    daten: { strahlung },
    anzeigen: [],
    strahlung,
    staerke: wahl(next, [0.7, 1, 1.3]),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Messreihe: vier Messungen mit verschiedenen Schirmen, welche Strahlung

const REIHE_SCHIRME: Schirm[] = ["ohne", "papier", "alu", "blei1"];

function messreihe(seed: number): Task {
  const next = zufall(seed);
  const strahlung = ARTEN_STRAHLUNG[(seed + Math.floor(next() * 4)) % 4] as Strahlung;
  const staerke = wahl(next, [0.7, 1, 1.3]);
  const abstand = 4;
  return {
    art: "messreihe",
    richtig: strahlung,
    eingabe: "wahl",
    optionen: OPTIONEN,
    einheit: "",
    daten: { strahlung, abstand },
    anzeigen: REIHE_SCHIRME.map((s) => ({
      titel: SCHIRMNAME[s],
      wert: Math.round(zaehlrate(strahlung, s, abstand, staerke) * 10) / 10,
      bereich: 30,
    })),
    staerke,
    aufbau: { d1: abstand },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Netto: die Zählrate der Quelle allein, mit der Nullrate gemessen

const NULL_WERTE = [0.3, 0.4, 0.5] as const;
const NETTO_WERTE = [0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4] as const;

function netto(seed: number): Task {
  const next = zufall(seed);
  const nullrate = wahl(next, NULL_WERTE);
  const net = wahl(next, NETTO_WERTE);
  const brutto = Math.round((nullrate + net) * 10) / 10;
  return {
    art: "netto",
    richtig: Math.round((brutto - nullrate) * 10) / 10,
    eingabe: "zahl",
    optionen: [],
    einheit: "Impulse je Sekunde",
    daten: { nullrate, brutto },
    anzeigen: [
      { titel: "ohne Quelle", wert: nullrate, bereich: 3 },
      { titel: "mit Quelle", wert: brutto, bereich: 3 },
    ],
    staerke: 1,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Abstand: die Zählrate bei anderem Abstand vorhersagen

const D1 = [2, 3, 4] as const;
const FAKTOR = [2, 3] as const;
/** Die Zählrate der Quelle allein im ersten Abstand: am Messbereich 30 abzulesen. */
const NET1 = [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16] as const;

/** Wie genau eine Vorhersage aus abgelesenen Zeigern sein muss: 0,15 oder 6 % (der Messbereich 30 ist grob). */
const abstandNahe = (a: number, b: number): boolean => nahe(a, b, 0.06, 0.15);

interface AbstandFall {
  d1: number;
  d2: number;
  nullrate: number;
  brutto1: number;
  antwort: number;
}
/** Alle Fälle, in denen die Alltagsregeln (halber Wert, Nullrate mit geteilt) deutlich danebenliegen. */
function abstandFaelle(): AbstandFall[] {
  const liste: AbstandFall[] = [];
  for (const d1 of D1)
    for (const f of FAKTOR)
      for (const nullrate of NULL_WERTE)
        for (const net of NET1) {
          const brutto1 = Math.round((nullrate + net) * 10) / 10;
          const antwort = Math.round((nullrate + net / f ** 2) * 100) / 100;
          if (abstandNahe(brutto1 / f, antwort) || abstandNahe(brutto1 / f ** 2, antwort)) continue;
          liste.push({ d1, d2: d1 * f, nullrate, brutto1, antwort });
        }
  return liste;
}
// fest gemischt: die Nummern 1 bis 67 sind lauter verschiedene Fälle
const ABSTAND_FAELLE = mische(zufall(42), abstandFaelle());

function abstand(seed: number): Task {
  const f = ABSTAND_FAELLE[(seed - 1) % ABSTAND_FAELLE.length] as AbstandFall;
  return {
    art: "abstand",
    richtig: f.antwort,
    eingabe: "zahl",
    optionen: [],
    einheit: "Impulse je Sekunde",
    daten: { d1: f.d1, d2: f.d2, nullrate: f.nullrate, brutto1: f.brutto1 },
    anzeigen: [
      { titel: "ohne Quelle", wert: f.nullrate, bereich: 3 },
      { titel: "mit Quelle im ersten Abstand", wert: f.brutto1, bereich: 30 },
    ],
    staerke: 1,
    aufbau: { d1: f.d1, d2: f.d2 },
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "quelle") {
    case "messreihe":
      return messreihe(seed);
    case "netto":
      return netto(seed);
    case "abstand":
      return abstand(seed);
    default:
      return quelle(seed);
  }
}

/** Ob die Antwort richtig ist. Zahlen: innerhalb von 0,12 Impulsen je Sekunde (Ablesen am Zeiger), beim Abstand 0,15 oder 6 %. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  if (task.art === "abstand") return abstandNahe(answer, task.richtig);
  return nahe(answer, task.richtig, 0, 0.12);
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return Math.round((task.richtig + 1.5) * 10) / 10;
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "alpha") as Answer;
}

/**
 * Die Antworten, die ein Mensch nach Alltagsregeln gibt, ohne die Seite. Die erste ist `naiv`.
 * - quelle, messreihe: „die gefährlichste Strahlung ist Gamma“; „die bekannteste ist Alpha“.
 * - netto: „die Anzeige mit Quelle ist die Zählrate der Quelle“; „der Unterschied geschätzt als halbe Anzeige“.
 * - abstand: „doppelter Abstand, halber Wert“; „ein Viertel, aber die Nullrate mit geviertelt“.
 */
export function naive(task: Task): Answer[] {
  const d = task.daten;
  switch (task.art) {
    case "quelle":
    case "messreihe":
      return ["gamma", "alpha"];
    case "netto":
      return [Number(d["brutto"]), Math.round(Number(d["brutto"]) * 5) / 10];
    default: {
      const f = Number(d["d2"]) / Number(d["d1"]);
      return [Number(d["brutto1"]) / f, Number(d["brutto1"]) / (f * f)];
    }
  }
}

/** Die Antwort nach der ersten Alltagsregel. */
export const naiv = (task: Task): Answer => naive(task)[0] as Answer;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  switch (task.art) {
    case "quelle":
    case "messreihe":
      if (answer === "alpha")
        return "Alpha-Strahlung hält schon ein Blatt Papier oder wenige Zentimeter Luft auf. Prüfe, ob die Zählrate beim Papier auf die Nullrate fällt.";
      if (answer === "beta")
        return "Beta-Strahlung hält eine dünne Aluminiumplatte auf. Prüfe, ob die Zählrate beim Aluminium ganz auf die Nullrate fällt, oder ob noch etwas übrig bleibt.";
      if (answer === "gamma")
        return "Gamma-Strahlung geht durch Papier und Aluminium fast ungeschwächt und wird von Blei nur geschwächt. Vergleiche, welcher Schirm die Zählrate wie stark senkt.";
      return "Bei Beta- und Gamma-Strahlung hält Aluminium den Beta-Teil auf, der Gamma-Teil bleibt. Prüfe, ob hinter dem Aluminium noch etwas ankommt und was Blei dann tut.";
    case "netto":
      return answer === Number(task.daten["brutto"])
        ? "Das ist die Zählrate mit Quelle. Sie enthält die Nullrate, denn das Zählrohr zählt auch ohne Quelle. Lies erst die Messung ohne Quelle ab."
        : "Lies beide Zeiger ab und rechne mit der Nullrate: Das Zählrohr zeigt die Quelle und die Nullrate zusammen.";
    default:
      return abstandNahe(Number(answer), Number(naiv(task)))
        ? "Die Zählrate sinkt nicht gleichmäßig mit dem Abstand. Im doppelten Abstand verteilt sich die Strahlung auf die vierfache Fläche. Und die Nullrate bleibt gleich."
        : "Zieh zuerst die Nullrate ab. Rechne dann mit dem Abstand: Die Quelle allein sinkt mit dem Quadrat des Abstandsverhältnisses. Zähle am Ende die Nullrate wieder dazu.";
  }
}

const lang = (task: Task): string => {
  const d = task.daten;
  switch (task.art) {
    case "quelle":
      return "Ein virtueller Versuch: Du stellst Schirm, Abstand und Messbereich ein und liest den Zeiger.";
    case "messreihe":
      return `Der Abstand beträgt ${String(d["abstand"])} cm. Die vier Zeiger zeigen: ${task.anzeigen.map((a) => `${a.titel} ${zahl(a.wert, 1)}`).join("; ")} Impulse je Sekunde.`;
    case "netto":
      return `Ohne Quelle zeigt das Zählrohr ${zahl(Number(d["nullrate"]), 1)}, mit Quelle ${zahl(Number(d["brutto"]), 1)} Impulse je Sekunde.`;
    default:
      return `Ohne Quelle ${zahl(Number(d["nullrate"]), 1)}, im Abstand ${String(d["d1"])} cm ${zahl(Number(d["brutto1"]), 1)} Impulse je Sekunde; gefragt ist der Abstand ${String(d["d2"])} cm.`;
  }
};

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 2)} ${task?.einheit ?? ""}`.trim();
  const option = task?.optionen.find((o) => o.wert === answer);
  return option ? option.text : String(answer);
};

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  return { task: `${props.frage} ${lang(task)}`, solution: show(task.richtig, task) };
}

export const template = (props: Props, _l: string): string => `${props.frage} {angaben}`;

export function params(task: Task, _props: Props, _l: string): Record<string, string | number> {
  return { angaben: lang(task) };
}

/** Je Eintrag von about.mistakes die Antwort, die dieser Fehler gibt: nur der Eintrag der Art dieser Aufgabe. */
export function mistakes(task: Task, _props?: Props): (Answer | undefined)[] {
  const n = naiv(task);
  const gilt = !check(task, n);
  return ARTEN.map((art) => (art === task.art && gilt ? n : undefined));
}

const ABOUT: Record<Art, { task: string; mistake: string }> = {
  quelle: {
    task: "Ein virtueller Versuch mit einer unbekannten Probe: Das Kind stellt Schirm, Abstand und Messbereich ein, liest den Zeiger und wählt die Strahlungsart.",
    mistake: "Immer „Gamma“ gewählt, ohne mit Papier, Aluminium und Blei zu prüfen, was die Strahlung aufhält.",
  },
  messreihe: {
    task: "Vier Zeigerinstrumente zeigen die Messung ohne Schirm, mit Papier, Aluminium und Blei. Das Kind wählt die Strahlungsart.",
    mistake: "Immer „Gamma“ gewählt, ohne zu vergleichen, welcher Schirm die Zählrate wie stark senkt.",
  },
  netto: {
    task: "Zwei Zeigerinstrumente: ohne Quelle und mit Quelle. Das Kind gibt die Zählrate der Quelle allein an.",
    mistake: "Die Zählrate mit Quelle als Zählrate der Quelle genommen: Die Nullrate wurde nicht abgezogen.",
  },
  abstand: {
    task: "Ohne Quelle und im ersten Abstand zeigt das Zählrohr je einen Wert. Das Kind sagt voraus, was es im größeren Abstand zeigt.",
    mistake:
      "Die Zählrate mit Quelle linear mit dem Abstand verkleinert, statt die Quelle allein mit dem Quadrat zu verkleinern.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Eine Auswahl oder eine Zahl in Impulsen je Sekunde; danach „Prüfen“.",
  correct:
    "Richtig ist, was die Rechnung aus Zaehlen.ts ergibt: welche Schirme die Strahlungsart aufhalten, die Zählrate ohne Nullrate, die Abnahme mit dem Quadrat des Abstands.",
  mistakes: ARTEN.map((a) => ABOUT[a].mistake),
};

/** Die Meldung, wenn die Antwort fehlt oder keine Zahl ist. */
export const unanswered = (props: Props, _lang: string): string =>
  (["netto", "abstand"] as string[]).includes(props.art)
    ? "Tippe eine Zahl mit Ziffern ein, zum Beispiel 12 oder 2,5."
    : "Wähle eine der Antworten aus.";
