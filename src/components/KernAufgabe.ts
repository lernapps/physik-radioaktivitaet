// Die Logik von KernAufgabe.vue: Aufgaben am Kernmodell. Rein und deterministisch: gleicher Seed, gleiche Aufgabe.
// Anzeige und Prüfung rechnen mit Kern.ts. Die Zahlen einer Aufgabe stehen in der Zeichnung (Kästen mit
// Teilchenzahlen, Kugelbilder), nicht im Aufgabentext.
import { SPALTUNGEN, ZERFAELLE, nuklidName, tochter } from "./Kern.ts";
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
  /** Bei `element`: die drei Atome mit Protonen und Neutronen. */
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
      { titel: "Vorher: " + nuklidName(z.p, z.n), p: z.p, n: z.n },
      { titel: "Nachher", p: tp, n: tn },
    ],
    pfeil: "Zerfall",
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Element: Welche zwei Atome sind dasselbe Element?

/** Je Familie: zwei Isotope desselben Elements und ein Atom mit gleicher Massenzahl, aber anderem Element. */
const FAMILIEN: { gleich: [[number, number], [number, number]]; falle: [number, number] }[] = [
  {
    gleich: [
      [6, 6],
      [6, 8],
    ],
    falle: [7, 7],
  },
  {
    gleich: [
      [8, 8],
      [8, 10],
    ],
    falle: [7, 9],
  },
  {
    gleich: [
      [3, 3],
      [3, 4],
    ],
    falle: [2, 4],
  },
  {
    gleich: [
      [5, 5],
      [5, 6],
    ],
    falle: [4, 6],
  },
  {
    gleich: [
      [10, 10],
      [10, 12],
    ],
    falle: [9, 11],
  },
  {
    gleich: [
      [4, 5],
      [4, 6],
    ],
    falle: [5, 5],
  },
  {
    gleich: [
      [1, 0],
      [1, 2],
    ],
    falle: [2, 1],
  },
  {
    gleich: [
      [7, 7],
      [7, 8],
    ],
    falle: [6, 8],
  },
];

function elementAufgabe(seed: number): Task {
  const next = zufall(seed);
  const f = wahl(next, FAMILIEN);
  // der Fall hat die Massenzahl eines der beiden Isotope: der Reiz, nach der Zahl der Kugeln zu urteilen
  const mitA = f.gleich.findIndex(([p, n]) => p + n === f.falle[0] + f.falle[1]);
  const rollA = mitA === 1 ? "g2" : "g1";
  const rollB = mitA === 1 ? "g1" : "g2";
  const reihe = mische(next, [
    { p: f.gleich[0][0], n: f.gleich[0][1], rolle: "g1" },
    { p: f.gleich[1][0], n: f.gleich[1][1], rolle: "g2" },
    { p: f.falle[0], n: f.falle[1], rolle: "falle" },
  ]);
  const namen = ["A", "B", "C"];
  const atome = reihe.map((a, i) => ({ name: namen[i] as string, p: a.p, n: a.n }));
  const paar = (rollen: string[]) =>
    reihe
      .map((a, i) => (rollen.includes(a.rolle) ? namen[i] : ""))
      .filter(Boolean)
      .join(" und ");
  const richtig = paar(["g1", "g2"]);
  const aehnlich = paar(["falle", rollA]);
  const dritte = paar(["falle", rollB]);
  return {
    ...leer,
    art: "element",
    richtig,
    eingabe: "wahl",
    optionen: [richtig, aehnlich, dritte]
      .sort()
      .map((w) => ({ wert: w, text: `Die Atome ${w} gehören zum selben Element.` })),
    einheit: "",
    daten: { richtig, aehnlich },
    atome,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Bilanz: Bei der Spaltung bleiben Protonen und Neutronen erhalten

const URAN = { p: 92, n: 143 };
const BILANZ_FRAGEN = ["frei", "protonen", "neutronen"] as const;

function bilanzAufgabe(seed: number): Task {
  const next = zufall(seed);
  const s = wahl(next, SPALTUNGEN);
  const frage = BILANZ_FRAGEN[(seed - 1) % BILANZ_FRAGEN.length] as (typeof BILANZ_FRAGEN)[number];
  const rechts = (zeigeK: boolean, zeigeP: boolean, zeigeN: boolean): Kasten[] => [
    { titel: nuklidName(s.a.p, s.a.n), p: s.a.p, n: s.a.n },
    {
      titel: zeigeP || zeigeN ? "zweiter Kern" : nuklidName(s.b.p, s.b.n),
      p: zeigeP ? "?" : s.b.p,
      n: zeigeN ? "?" : s.b.n,
    },
    { titel: "freie Neutronen", zeile: zeigeK ? "?" : String(s.k) },
  ];
  const einheit = frage === "frei" ? "Neutronen" : frage === "protonen" ? "Protonen" : "Neutronen";
  return {
    ...leer,
    art: "bilanz",
    richtig: frage === "frei" ? s.k : frage === "protonen" ? s.b.p : s.b.n,
    eingabe: "zahl",
    optionen: [],
    einheit,
    daten: { frage, pA: s.a.p, nA: s.a.n, pB: s.b.p, nB: s.b.n, k: s.k },
    kaesten: [
      { titel: "Uran-235", p: URAN.p, n: URAN.n, zeile: "dazu 1 Neutron von außen" },
      ...rechts(frage === "frei", frage === "protonen", frage === "neutronen"),
    ],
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
 * Die Antwort, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite: Alpha ist „vier“ und nimmt vier von
 * beiden Zahlen weg, das Elektron hat fast keine Masse und ändert nichts; dasselbe Element hat dieselbe Massenzahl;
 * ein Neutron hinein heißt ein Neutron heraus, und ein Bruchstück hat die Hälfte der Protonen.
 */
export function naiv(task: Task): Answer {
  const d = task.daten;
  switch (task.art) {
    case "tochter": {
      const p = Number(d["p"]);
      const n = Number(d["n"]);
      return d["zerfall"] === "alpha" ? pn(p - 4, n - 4) : pn(p, n);
    }
    case "zerfallsart":
      return "gamma";
    case "element":
      return String(d["aehnlich"]);
    default:
      return d["frage"] === "frei" ? 1 : d["frage"] === "protonen" ? URAN.p / 2 : URAN.n - Number(d["nA"]);
  }
}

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
        ? "Gamma-Zerfall ändert die Zahlen der Protonen und Neutronen nicht. Vergleiche vorher und nachher: Hat sich etwas geändert?"
        : "Vergleiche die Protonen und die Neutronen vorher und nachher. Welche Zerfallsart verändert die Zahlen so? Eine Änderung, die keiner Art passt, ist auch möglich.";
    case "element":
      return answer === task.daten["aehnlich"]
        ? "Du hast Atome mit gleich vielen Kugeln im Kern genommen. Das Element bestimmt aber nur die Zahl der Protonen."
        : "Zähle in jedem Atom nur die Protonen, die Kugeln mit dem Pluszeichen. Das Element hängt allein von dieser Zahl ab.";
    default:
      return falsch
        ? "Du hast die Teilchen nicht vollständig gezählt. Bei der Spaltung bleiben die Protonen und die Neutronen insgesamt erhalten: Zähle links alles zusammen, auch das einfallende Neutron."
        : "Zähle links alle Protonen und alle Neutronen zusammen, auch das einfallende Neutron. Rechts muss von jeder Sorte dieselbe Zahl stehen.";
  }
}

const kastenText = (k: Kasten): string =>
  `${k.titel}${k.p !== undefined ? `, ${k.p} Protonen` : ""}${k.n !== undefined ? `, ${k.n} Neutronen` : ""}${k.zeile ? `, ${k.zeile}` : ""}`;

const lang = (task: Task): string => {
  if (task.art === "element")
    return task.atome.map((a) => `Atom ${a.name}: ${pnText(a.p, a.n)}, ${a.p} Elektronen`).join("; ") + ".";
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
    task: "Drei Atome als Kugelbild. Das Kind wählt, welche zwei zum selben Element gehören.",
    mistake: "Nach der Gesamtzahl der Kugeln im Kern entschieden, nicht nach der Zahl der Protonen.",
  },
  bilanz: {
    task: "Eine Spaltung von Uran-235 mit einem Neutron, mit Teilchenzahlen. Das Kind gibt eine fehlende Zahl an: freie Neutronen, Protonen oder Neutronen eines Kerns.",
    mistake:
      "Das einfallende Neutron nicht mitgezählt oder angenommen, dass für ein Neutron hinein eines heraus kommt.",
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
