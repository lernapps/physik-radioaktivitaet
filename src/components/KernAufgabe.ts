// Die Logik von KernAufgabe.vue: Aufgaben am Kernmodell. Rein und deterministisch: gleicher Seed, gleiche Aufgabe.
// Anzeige und Prüfung rechnen mit Kern.ts. Die Zahlen einer Aufgabe stehen in der Zeichnung (Kästen mit
// Teilchenzahlen, Kugelbilder), nicht im Aufgabentext.
import { ELEMENTE, SPALTUNGEN, ZERFAELLE, nuklidName, tochter } from "./Kern.ts";
import type { Zerfallsart } from "./Kern.ts";
import { mische, wahl, zahl, zufall } from "./Zufall.ts";

export type Art = "tochter" | "zerfallsart" | "element" | "bilanz";
export const ARTEN: Art[] = ["tochter", "zerfallsart", "element", "bilanz"];

export interface Props {
  art: Art;
  /** Die Frage über der Zeichnung. */
  frage: string;
}

export type Answer = string | number;

/** Ein Kasten der Zeichnung: ein Kern mit seinen Teilchenzahlen. `p` und `n` fehlen, wenn sie gesucht sind. */
export interface Kasten {
  titel: string;
  p?: number | "?";
  n?: number | "?";
  /** Die Massenzahl, wenn der Kasten sie nennt. */
  a?: number | "?";
  /** Eine Zeile statt der Zahlen, zum Beispiel „? freie Neutronen“. */
  zeile?: string;
}

export interface Task {
  art: Art;
  richtig: Answer;
  eingabe: "wahl" | "zahl";
  optionen: { wert: string; text: string }[];
  einheit: string;
  daten: Record<string, number | string>;
  /** Die Kästen von links nach rechts (oder oben nach unten). */
  kaesten: Kasten[];
  /** Was auf dem Pfeil steht. */
  pfeil: string;
  /** Bei `element`: die vier Kerne mit Protonen und Neutronen. */
  atome: { name: string; p: number; n: number }[];
}

const leer: Pick<Task, "kaesten" | "pfeil" | "atome"> = { kaesten: [], pfeil: "", atome: [] };
const ZERFALLSNAME: Record<Zerfallsart, string> = {
  alpha: "Alpha-Zerfall",
  beta: "Beta-Zerfall",
  gamma: "Gamma-Zerfall",
};

const pn = (p: number, n: number): string => `${p}-${n}`;
const pnText = (p: number, n: number): string => `${p} Protonen und ${n} Neutronen`;

// ---------------------------------------------------------------------------------------------------------------
// Tochter: Welcher Kern entsteht?

/** Die falschen Kerne nach einem Zerfall: Fehlvorstellungen, in Protonen und Neutronen. */
function falsche(p: number, n: number, art: Zerfallsart): [number, number][] {
  if (art === "alpha")
    return [
      [p - 4, n - 4],
      [p - 2, n],
      [p - 2, n - 4],
    ];
  if (art === "beta")
    return [
      [p, n],
      [p - 1, n],
      [p + 1, n],
    ];
  return [
    [p - 2, n - 2],
    [p + 1, n - 1],
    [p - 1, n],
  ];
}

function tochterAufgabe(seed: number): Task {
  const next = zufall(seed);
  const z = wahl(next, ZERFAELLE);
  const t = tochter(z.p, z.n, z.art);
  const optionen = mische(next, [[t.p, t.n] as [number, number], ...falsche(z.p, z.n, z.art)]).map(([p, n]) => ({
    wert: pn(p, n),
    text: pnText(p, n),
  }));
  return {
    ...leer,
    art: "tochter",
    richtig: pn(t.p, t.n),
    eingabe: "wahl",
    optionen,
    einheit: "",
    daten: { p: z.p, n: z.n, zerfall: z.art },
    kaesten: [
      { titel: nuklidName(z.p, z.n), p: z.p, n: z.n },
      { titel: "Tochterkern", zeile: "?" },
    ],
    pfeil: ZERFALLSNAME[z.art],
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Zerfallsart: Aus Mutter und Tochter auf die Art schließen

const ART_OPTIONEN = [
  { wert: "alpha", text: "Es war ein Alpha-Zerfall." },
  { wert: "beta", text: "Es war ein Beta-Zerfall." },
  { wert: "gamma", text: "Es war ein Gamma-Zerfall." },
  { wert: "keine", text: "Es war keiner der drei Zerfälle." },
];
const FAELLE = ["alpha", "beta", "keine", "beta", "gamma", "alpha", "keine"] as const;

function zerfallsartAufgabe(seed: number): Task {
  const next = zufall(seed);
  const fall = FAELLE[(seed - 1) % FAELLE.length] as (typeof FAELLE)[number];
  const kandidaten = ZERFAELLE.filter((z) => (fall === "keine" ? z.art !== "gamma" : z.art === fall));
  const z = wahl(next, kandidaten);
  const unmoeglich: [number, number][] = [
    [z.p - 1, z.n - 1],
    [z.p + 2, z.n],
    [z.p, z.n - 1],
    [z.p - 3, z.n - 1],
  ];
  const [tp, tn] =
    fall === "keine" ? wahl(next, unmoeglich) : ((t) => [t.p, t.n] as [number, number])(tochter(z.p, z.n, z.art));
  return {
    ...leer,
    art: "zerfallsart",
    richtig: fall,
    eingabe: "wahl",
    optionen: ART_OPTIONEN,
    einheit: "",
    daten: { p: z.p, n: z.n, tp, tn },
    kaesten: [
      { titel: "Vorher", p: z.p, n: z.n },
      { titel: "Nachher", p: tp, n: tn },
    ],
    pfeil: "Zerfall",
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Element: Welche zwei Atome sind dasselbe Element?

/** Familien: zwei Isotope, eine Falle mit gleicher Massenzahl wie eines, eine mit gleicher Neutronenzahl wie eines (lauter echte Kerne). */
const FAMILIEN: {
  gleich: [[number, number], [number, number]];
  falle: [number, number];
  neutronen: [number, number];
}[] = [
  {
    gleich: [
      [6, 6],
      [6, 8],
    ],
    falle: [7, 7],
    neutronen: [5, 6],
  },
  {
    gleich: [
      [8, 8],
      [8, 10],
    ],
    falle: [7, 9],
    neutronen: [9, 10],
  },
  {
    gleich: [
      [3, 3],
      [3, 4],
    ],
    falle: [2, 4],
    neutronen: [4, 3],
  },
  {
    gleich: [
      [5, 5],
      [5, 6],
    ],
    falle: [4, 6],
    neutronen: [6, 6],
  },
  {
    gleich: [
      [10, 10],
      [10, 12],
    ],
    falle: [9, 11],
    neutronen: [11, 12],
  },
  {
    gleich: [
      [4, 5],
      [4, 6],
    ],
    falle: [5, 5],
    neutronen: [6, 6],
  },
  {
    gleich: [
      [1, 0],
      [1, 2],
    ],
    falle: [2, 1],
    neutronen: [2, 2],
  },
  {
    gleich: [
      [7, 7],
      [7, 8],
    ],
    falle: [6, 8],
    neutronen: [8, 8],
  },
];

function elementAufgabe(seed: number): Task {
  const next = zufall(seed);
  const f = wahl(next, FAMILIEN);
  // die erste Falle hat die Massenzahl eines der beiden Isotope: der Reiz, nach der Zahl der Kugeln zu urteilen
  const mitA = f.gleich.findIndex(([p, n]) => p + n === f.falle[0] + f.falle[1]);
  const rollA = mitA === 1 ? "g2" : "g1";
  const rollB = mitA === 1 ? "g1" : "g2";
  // die zweite Falle hat so viele Neutronen wie eines der Isotope: der Reiz, nach den offenen Kugeln zu urteilen
  const rollN = f.gleich[0][1] === f.neutronen[1] ? "g1" : "g2";
  const reihe = mische(next, [
    { p: f.gleich[0][0], n: f.gleich[0][1], rolle: "g1" },
    { p: f.gleich[1][0], n: f.gleich[1][1], rolle: "g2" },
    { p: f.falle[0], n: f.falle[1], rolle: "falle" },
    { p: f.neutronen[0], n: f.neutronen[1], rolle: "neutronen" },
  ]);
  const namen = ["A", "B", "C", "D"];
  const atome = reihe.map((a, i) => ({ name: namen[i] as string, p: a.p, n: a.n }));
  const paar = (rollen: string[]) =>
    reihe
      .map((a, i) => (rollen.includes(a.rolle) ? namen[i] : ""))
      .filter(Boolean)
      .join(" und ");
  const richtig = paar(["g1", "g2"]);
  const aehnlich = paar(["falle", rollA]);
  const gleicheN = paar(["neutronen", rollN]);
  const vierte = [
    paar(["falle", "neutronen"]),
    paar(["falle", rollB]),
    paar(["neutronen", rollN === "g1" ? "g2" : "g1"]),
  ].find((x) => ![richtig, aehnlich, gleicheN].includes(x)) as string;
  return {
    ...leer,
    art: "element",
    richtig,
    eingabe: "wahl",
    optionen: [richtig, aehnlich, gleicheN, vierte]
      .sort()
      .map((w) => ({ wert: w, text: `Die Kerne ${w} gehören zum selben Element.` })),
    einheit: "",
    daten: { richtig, aehnlich, gleicheN },
    atome,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Bilanz: Bei der Spaltung bleiben Protonen und Neutronen erhalten

const URAN = { p: 92, n: 143 };
/** Was gefragt ist: die Massenzahl des zweiten Bruchstücks, die Zahl der freien Neutronen, die Neutronen des zweiten Kerns. */
const BILANZ_FRAGEN = ["masse", "frei", "neutronen"] as const;
type BilanzFrage = (typeof BILANZ_FRAGEN)[number];

const elementName = (p: number): string => ELEMENTE[p]?.name ?? `Element ${p}`;

/**
 * Die Kästen zeigen Massenzahlen, wie die Seite die Spaltung schreibt (Uran-235 und ein Neutron werden zu
 * Barium-141, Krypton-92 und drei Neutronen). Gefragt ist abwechselnd eine Zahl, für die man die Erhaltung der
 * Teilchen samt dem einfallenden Neutron braucht; bei den Neutronen auch N = A − Z und die Erhaltung der Protonen.
 */
// Alle Aufgaben: jede Spaltung in beiden Reihenfolgen (mal steht das schwere, mal das leichte Bruchstück vorn), mit
// jeder Frage; fest gemischt, damit die Nummern 1 bis 67 lauter verschiedene Aufgaben sind und die Fragen wechseln.
const BILANZ_POOL = mische(
  zufall(235),
  SPALTUNGEN.flatMap((s0) =>
    [s0, { a: s0.b, b: s0.a, k: s0.k }].flatMap((s) => BILANZ_FRAGEN.map((frage) => ({ s, frage }))),
  ),
);

function bilanzAufgabe(seed: number): Task {
  const { s, frage } = BILANZ_POOL[(seed - 1) % BILANZ_POOL.length] as (typeof BILANZ_POOL)[number];
  const aA = s.a.p + s.a.n;
  const aB = s.b.p + s.b.n;
  const kaesten: Kasten[] = [
    frage === "neutronen"
      ? { titel: "Uran-235", p: URAN.p, a: URAN.p + URAN.n, zeile: "dazu 1 Neutron von außen" }
      : { titel: "Uran-235", a: URAN.p + URAN.n, zeile: "dazu 1 Neutron von außen" },
    frage === "neutronen"
      ? { titel: nuklidName(s.a.p, s.a.n), p: s.a.p, a: aA }
      : { titel: nuklidName(s.a.p, s.a.n), a: aA },
    frage === "masse"
      ? { titel: `${elementName(s.b.p)}-?`, a: "?" }
      : frage === "neutronen"
        ? { titel: nuklidName(s.b.p, s.b.n), a: aB, n: "?" }
        : { titel: nuklidName(s.b.p, s.b.n), a: aB },
    { titel: "freie Neutronen", zeile: frage === "frei" ? "Anzahl: ?" : `Anzahl: ${s.k}` },
  ];
  return {
    ...leer,
    art: "bilanz",
    richtig: frage === "masse" ? aB : frage === "frei" ? s.k : s.b.n,
    eingabe: "zahl",
    optionen: [],
    einheit: frage === "masse" ? "" : "Neutronen",
    daten: { frage, pA: s.a.p, nA: s.a.n, pB: s.b.p, nB: s.b.n, k: s.k, aA, aB },
    kaesten,
    pfeil: "Spaltung",
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "tochter") {
    case "zerfallsart":
      return zerfallsartAufgabe(seed);
    case "element":
      return elementAufgabe(seed);
    case "bilanz":
      return bilanzAufgabe(seed);
    default:
      return tochterAufgabe(seed);
  }
}

/** Ob die Antwort richtig ist. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  return typeof answer === "number" && Number.isFinite(answer) && answer === task.richtig;
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number") return task.richtig + 5;
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "") as Answer;
}

/**
 * Die Antworten, die ein Mensch ohne die Seite gibt, je eine Alltagsregel. Die erste ist `naiv`.
 * - tochter: Alpha ist „vier“ und nimmt vier von beiden Zahlen weg, das Elektron hat fast keine Masse und ändert nichts.
 * - zerfallsart: immer „Gamma“, weil Strahlung ohne Änderung vertraut klingt.
 * - element: (1) dasselbe Element hat gleich viele Kugeln im Kern; (2) es hat gleich viele Neutronen.
 * - bilanz: (1) das einfallende Neutron vergessen; (2) die freien Neutronen vergessen oder „ein Neutron hinein, eines
 *   heraus“; (3) mit der Uran-Zahl 235 rechnen, ohne Neutronen, und bei den Neutronen die Hälfte der Massenzahl nehmen.
 */
export function naive(task: Task): Answer[] {
  const d = task.daten;
  switch (task.art) {
    case "tochter": {
      const p = Number(d["p"]);
      const n = Number(d["n"]);
      return [d["zerfall"] === "alpha" ? pn(p - 4, n - 4) : pn(p, n)];
    }
    case "zerfallsart":
      return ["gamma"];
    case "element":
      return [String(d["aehnlich"]), String(d["gleicheN"])];
    default: {
      const aA = Number(d["aA"]);
      const aB = Number(d["aB"]);
      const k = Number(d["k"]);
      const nA = Number(d["nA"]);
      switch (d["frage"] as BilanzFrage) {
        case "masse":
          return [235 - aA - k, 236 - aA, 235 - aA];
        case "frei":
          return [235 - aA - aB, 1, 1];
        default:
          return [URAN.n - nA - k, URAN.n + 1 - nA, Math.round(aB / 2)];
      }
    }
  }
}

/** Die Antwort nach der ersten Alltagsregel. */
export const naiv = (task: Task): Answer => naive(task)[0] as Answer;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const falsch = answer === naiv(task);
  switch (task.art) {
    case "tochter":
      if (task.daten["zerfall"] === "alpha")
        return falsch
          ? "Du hast von den Protonen und den Neutronen je vier abgezogen. Das Alpha-Teilchen besteht aus vier Teilchen zusammen: zwei Protonen und zwei Neutronen."
          : "Das Alpha-Teilchen nimmt zwei Protonen und zwei Neutronen mit. Zähle beide Sorten getrennt.";
      if (task.daten["zerfall"] === "beta")
        return falsch
          ? "Du hast angenommen, dass sich nichts ändert. Beim Betazerfall wird ein Neutron zu einem Proton. Das Elektron ist dann fort."
          : "Beim Betazerfall wird ein Neutron zu einem Proton, und ein Elektron verlässt den Kern. Wie ändern sich die beiden Zahlen?";
      return "Beim Gamma-Zerfall gibt der Kern nur Energie ab. Er verliert keine Teilchen und wandelt keine um.";
    case "zerfallsart":
      return falsch
        ? "Dabei ändern sich die Zahlen der Protonen und Neutronen nicht. Vergleiche vorher und nachher: Hat sich etwas geändert?"
        : "Vergleiche die Protonen und die Neutronen vorher und nachher. Welche Zerfallsart verändert die Zahlen genau so?";
    case "element":
      if (answer === task.daten["gleicheN"])
        return "Du hast Kerne mit gleich vielen Neutronen genommen. Das Element bestimmt aber nur die Zahl der Protonen.";
      return answer === task.daten["aehnlich"]
        ? "Du hast Kerne mit gleich vielen Kugeln im Kern genommen. Das Element bestimmt aber nur die Zahl der Protonen."
        : "Zähle in jedem Kern nur die Protonen, die Kugeln mit dem Pluszeichen. Das Element hängt allein von dieser Zahl ab.";
    default: {
      const d = task.daten;
      const [ohneNeutron, ohneFreie] = naive(task);
      if (answer === ohneNeutron)
        return "Du hast das Neutron von außen nicht mitgezählt. Es steckt nach der Spaltung in einem der Bruchstücke oder fliegt frei weg.";
      if (answer === ohneFreie && d["frage"] !== "frei")
        return "Du hast die freien Neutronen nicht mitgezählt. Auch sie gehören zu den Teilchen nach der Spaltung.";
      if (d["frage"] === "neutronen" && answer === 92 - Number(d["pA"]))
        return "Das ist die Zahl der Protonen des zweiten Kerns. Gefragt sind seine Neutronen: Die Massenzahl zählt Protonen und Neutronen zusammen.";
      if (d["frage"] === "neutronen")
        return "Bestimme zuerst die Protonen des zweiten Kerns: Die Protonen bleiben erhalten. Die Massenzahl zählt Protonen und Neutronen zusammen.";
      if (d["frage"] === "frei" && answer === 1)
        return "Ein Neutron hinein heißt nicht ein Neutron heraus. Vergleiche die Massenzahlen vorher, mit dem Neutron von außen, und nachher.";
      if (d["frage"] === "frei")
        return "Vergleiche die Summe der Massenzahlen vorher, mit dem Neutron von außen, und nachher. Was fehlt, sind die freien Neutronen.";
      return "Die Massenzahl zählt alle Protonen und Neutronen. Vorher und nachher ist ihre Summe gleich, wenn du alle Teilchen mitzählst.";
    }
  }
}

const kastenText = (k: Kasten): string =>
  `${k.titel}${k.a !== undefined ? `, Massenzahl ${k.a}` : ""}${k.p !== undefined ? `, ${k.p} Protonen` : ""}${k.n !== undefined ? `, ${k.n} Neutronen` : ""}${k.zeile ? `, ${k.zeile}` : ""}`;

const lang = (task: Task): string => {
  if (task.art === "element") return task.atome.map((a) => `Kern ${a.name}: ${pnText(a.p, a.n)}`).join("; ") + ".";
  return `${task.kaesten.map(kastenText).join(" → ")} (${task.pfeil}).`;
};

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 0)} ${task?.einheit ?? ""}`.trim();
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
  tochter: {
    task: "Ein Kern mit seinen Teilchenzahlen und eine Zerfallsart auf dem Pfeil. Das Kind wählt die Zahlen von Protonen und Neutronen des Tochterkerns.",
    mistake:
      "Alpha als „vier“ gelesen und von Protonen und Neutronen je vier abgezogen; beim Betazerfall angenommen, dass sich nichts ändert.",
  },
  zerfallsart: {
    task: "Ein Kern vorher und nachher mit Teilchenzahlen. Das Kind wählt Alpha-, Beta-, Gamma-Zerfall oder keinen der drei.",
    mistake: "Immer „Gamma“ gewählt, ohne die Zahlen zu vergleichen.",
  },
  element: {
    task: "Vier Atomkerne als Kugelbild, ohne Hülle. Das Kind wählt, welche zwei zum selben Element gehören.",
    mistake: "Nach der Gesamtzahl der Kugeln im Kern entschieden, nicht nach der Zahl der Protonen.",
  },
  bilanz: {
    task: "Eine Spaltung von Uran-235 mit einem Neutron von außen, in Kästen mit Massenzahlen. Das Kind gibt eine fehlende Zahl an: die Massenzahl des zweiten Bruchstücks, die Zahl der freien Neutronen oder die Neutronen des zweiten Kerns.",
    mistake: "Das einfallende Neutron nicht mitgezählt.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Eine Auswahl oder eine ganze Zahl; danach „Prüfen“.",
  correct:
    "Richtig ist, was die Regeln aus Kern.ts ergeben: Alpha nimmt zwei Protonen und zwei Neutronen mit, Beta macht ein Neutron zum Proton, Gamma ändert die Zahlen nicht; das Element hängt an der Protonenzahl; bei der Spaltung bleiben beide Sorten erhalten.",
  mistakes: ARTEN.map((a) => ABOUT[a].mistake),
};

/** Die Meldung, wenn die Antwort fehlt oder keine Zahl ist. */
export const unanswered = (props: Props, _lang: string): string =>
  (["bilanz"] as string[]).includes(props.art)
    ? "Tippe eine Zahl mit Ziffern ein, zum Beispiel 12 oder 2,5."
    : "Wähle eine der Antworten aus.";
