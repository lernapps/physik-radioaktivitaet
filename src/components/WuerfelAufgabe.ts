// Die Logik von WuerfelAufgabe.vue: Aufgaben auf der Zerfallskurve von Würfeln und Proben. Rein und deterministisch:
// gleicher Seed, gleiche Aufgabe. Anzeige und Prüfung rechnen mit Zerfall.ts. Die Zahlen einer Aufgabe stehen an den
// Achsen der Kurve, nicht im Aufgabentext.
import { bleibt, glatteKurve, halbwertszeit, marken, schrittFuer, versuch } from "./Zerfall.ts";
import type { Kurve } from "./Zerfall.ts";
import { mische, nahe, wahl, zahl, zufall } from "./Zufall.ts";

export type Art = "prognose" | "ablesen" | "vergleich" | "fehler";
export const ARTEN: Art[] = ["prognose", "ablesen", "vergleich", "fehler"];

export interface Props {
  art: Art;
  /** Die Frage über der Kurve. */
  frage: string;
}

export type Answer = string | number;

export interface Task {
  art: Art;
  kurven: Kurve[];
  richtig: Answer;
  eingabe: "wahl" | "zahl";
  optionen: { wert: string; text: string }[];
  einheit: string;
  /** Die Zahlen der Aufgabe für den Tutor und die Rückmeldung. */
  daten: Record<string, number | string>;
}

const EINHEITEN = ["Tage", "Stunden", "Minuten", "Jahre"] as const;

/** Eine Kurve mit passenden Achsen. */
/** Ein Schritt der senkrechten Achse, der im Startwert aufgeht: Der Startwert steht dann beschriftet an der Achse. */
function schrittMitStart(n0: number): number {
  return (
    [10, 20, 25, 40, 50, 60, 80, 100].find((t) => n0 % t === 0 && n0 / t >= 3 && n0 / t <= 6) ?? schrittFuer(n0, 5)
  );
}

function kurve(teil: Partial<Kurve> & Pick<Kurve, "name" | "punkte" | "xMax" | "yMax">): Kurve {
  return {
    gezaehlt: false,
    xSchritt: teil.xMax > 12 ? 2 : 1,
    ySchritt: schrittMitStart(teil.yMax),
    xEinheit: "Zeit",
    yEinheit: "Anzahl",
    letzterWert: false,
    ...teil,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Prognose: Wie viele zerfallen im nächsten Wurf?

/** Wie viele Würfe die Prognose voraussagt. */
export const VORAUS = 3;

function prognose(seed: number): Task {
  const next = zufall(seed);
  const n0 = wahl(next, [80, 100, 150, 200, 300, 400]);
  const seiten = wahl(next, [3, 4, 5]);
  const t = halbwertszeit(seiten);
  const k = Math.max(3, Math.round(t * (0.9 + 0.9 * next())));
  const v = versuch(seed * 7919 + 13, n0, seiten, k);
  const rest = v.uebrig[k] as number;
  const davor = v.uebrig[k - 1] as number;
  return {
    art: "prognose",
    kurven: [
      kurve({
        name: `${n0} Würfel zerfallen Wurf für Wurf, die Zahl ihrer Seiten ist unbekannt`,
        punkte: v.uebrig.map((y, x) => ({ x, y })),
        gezaehlt: true,
        xMax: k + VORAUS,
        yMax: n0,
        xSchritt: 1,
        xEinheit: "Würfe",
        yEinheit: "übrige Würfel",
        letzterWert: true,
        alleWerte: true,
      }),
    ],
    // die Lösung folgt den Punkten der Kurve (gleichbleibender Anteil, aus Start und Stand nach k Würfen); die wahre Erwartung gilt auch
    richtig: Math.round(rest * (rest / n0) ** (VORAUS / k)),
    eingabe: "zahl",
    optionen: [],
    einheit: "Würfel",
    daten: {
      n0,
      seiten,
      k,
      rest,
      davor,
      wahr: rest * bleibt(seiten) ** VORAUS,
      letzter: rest * (rest / davor) ** VORAUS,
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Ablesen: die Halbwertszeit an der Kurve, Start nicht bei 100

const T_ABLESEN = [2, 2.5, 3, 3.5, 4, 4.5, 5] as const;
const START_ABLESEN = [60, 80, 120, 160, 200, 240] as const;

function ablesen(seed: number): Task {
  const next = zufall(seed);
  const n0 = wahl(next, START_ABLESEN);
  const t = wahl(next, T_ABLESEN);
  const einheit = wahl(next, EINHEITEN);
  const xMax = Math.ceil(4 * t);
  return {
    art: "ablesen",
    kurven: [
      kurve({
        name: "Eine Probe zerfällt",
        punkte: glatteKurve(n0, t, xMax),
        xMax,
        yMax: n0,
        xSchritt: 1,
        xEinheit: einheit,
        yEinheit: "Kerne",
      }),
    ],
    richtig: t,
    eingabe: "zahl",
    optionen: [],
    einheit,
    daten: { n0, t, einheit },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Vergleich: zwei Proben, welche hat die größere Halbwertszeit

/** Das Verhältnis der Halbwertszeiten, Probe B zu Probe A, als Antwort. */
type Verhaeltnis = "drittel" | "halb" | "gleich" | "doppelt" | "dreifach";
const VERHAELTNISSE: Verhaeltnis[] = ["drittel", "halb", "gleich", "doppelt", "dreifach"];
const FAKTOR_V: Record<Verhaeltnis, number> = { drittel: 1 / 3, halb: 1 / 2, gleich: 1, doppelt: 2, dreifach: 3 };
const TEXT_V: Record<Verhaeltnis, string> = {
  drittel: "Die Halbwertszeit von B ist ein Drittel der von A.",
  halb: "Die Halbwertszeit von B ist halb so groß wie die von A.",
  gleich: "Die Halbwertszeit von B ist so groß wie die von A.",
  doppelt: "Die Halbwertszeit von B ist doppelt so groß wie die von A.",
  dreifach: "Die Halbwertszeit von B ist dreimal so groß wie die von A.",
};
/** [T A, T B] in ganzen Zeiteinheiten je Verhältnis. */
const PAARE: Record<Verhaeltnis, readonly (readonly [number, number])[]> = {
  drittel: [
    [3, 1],
    [6, 2],
  ],
  halb: [
    [2, 1],
    [4, 2],
    [6, 3],
  ],
  gleich: [
    [2, 2],
    [3, 3],
    [4, 4],
  ],
  doppelt: [
    [1, 2],
    [2, 4],
    [3, 6],
  ],
  dreifach: [
    [1, 3],
    [2, 6],
  ],
};
const STARTS = [60, 80, 100, 160, 200, 240] as const;

/** Das Verhältnis, das zu einem Zahlenverhältnis am nächsten liegt (auf der Skala der Faktoren). */
const naechstes = (faktor: number): Verhaeltnis =>
  VERHAELTNISSE.reduce((a, b) =>
    Math.abs(Math.log(FAKTOR_V[b] / faktor)) < Math.abs(Math.log(FAKTOR_V[a] / faktor)) ? b : a,
  );

function vergleich(seed: number): Task {
  const next = zufall(seed);
  // die Verhältnisse wechseln mit der Nummer: jedes kommt gleich oft vor
  const v = VERHAELTNISSE[(seed - 1) % VERHAELTNISSE.length] as Verhaeltnis;
  const [ta, tb] = wahl(next, PAARE[v]);
  // die Startwerte verschieden, und die größere Probe ist nicht immer die mit der größeren Halbwertszeit
  const na = wahl(next, STARTS);
  // deutlich verschieden: mindestens doppelt so groß
  const nb = wahl(
    next,
    STARTS.filter((n) => n >= 2 * na || 2 * n <= na),
  );
  const einheit = wahl(next, EINHEITEN);
  const xMax = Math.ceil(3.2 * Math.max(ta, tb));
  const mach = (name: string, n: number, t: number) =>
    kurve({
      name: `Probe ${name}`,
      punkte: glatteKurve(n, t, xMax),
      xMax,
      yMax: n,
      xSchritt: 1,
      xEinheit: einheit,
      yEinheit: "Kerne",
    });
  return {
    art: "vergleich",
    kurven: [mach("A", na, ta), mach("B", nb, tb)],
    richtig: v,
    eingabe: "wahl",
    optionen: VERHAELTNISSE.map((w) => ({ wert: w, text: TEXT_V[w] })),
    einheit: "",
    daten: { nA: na, tA: ta, nB: nb, tB: tb, einheit },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Fehler: Wo hat jemand die Halbwertszeit abgelesen, und was ist daran falsch?

type Ablesepunkt = "richtig" | "fuenfzig" | "viertel" | "ende";
const PUNKTE: Ablesepunkt[] = ["richtig", "fuenfzig", "viertel", "ende"];
const TEXT_FEHLER: Record<Ablesepunkt, string> = {
  richtig: "Das Kreuz liegt auf der Hälfte des Startwerts, die Ablesung stimmt.",
  fuenfzig: "Das Kreuz liegt bei dem Wert 50, nicht bei der Hälfte des Startwerts.",
  viertel: "Das Kreuz liegt bei einem Viertel des Startwerts, das sind zwei Halbierungen.",
  ende: "Das Kreuz liegt dort, wo fast nichts mehr übrig ist, nicht bei der Hälfte.",
};

function fehler(seed: number): Task {
  const next = zufall(seed);
  const n0 = wahl(next, START_ABLESEN);
  const t = wahl(next, T_ABLESEN);
  const einheit = wahl(next, EINHEITEN);
  const xMax = Math.ceil(4 * t);
  const punkt = PUNKTE[(seed - 1) % PUNKTE.length] as Ablesepunkt;
  const y = { richtig: n0 / 2, fuenfzig: 50, viertel: n0 / 4, ende: n0 * 2 ** (-xMax / t) }[punkt];
  const x = t * Math.log2(n0 / y);
  const reihenfolge = mische(next, PUNKTE);
  return {
    art: "fehler",
    kurven: [
      kurve({
        name: "Eine Probe zerfällt; Lara hat die Halbwertszeit am Kreuz abgelesen",
        punkte: glatteKurve(n0, t, xMax),
        xMax,
        yMax: n0,
        xSchritt: 1,
        xEinheit: einheit,
        yEinheit: "Kerne",
        kreuz: { x, y },
      }),
    ],
    richtig: punkt,
    eingabe: "wahl",
    optionen: reihenfolge.map((p) => ({ wert: p, text: TEXT_FEHLER[p] })),
    einheit: "",
    daten: { n0, t, einheit, punkt },
  };
}

// ---------------------------------------------------------------------------------------------------------------

/** Die Aufgabe zu einer Nummer. */
export function generate(seed: number, props?: Props): Task {
  switch (props?.art ?? "prognose") {
    case "ablesen":
      return ablesen(seed);
    case "vergleich":
      return vergleich(seed);
    case "fehler":
      return fehler(seed);
    default:
      return prognose(seed);
  }
}

/** Ob die Antwort richtig ist. Zahlen: innerhalb der Toleranz der Art. */
export function check(task: Task, answer: Answer): boolean {
  if (typeof task.richtig === "string") return answer === task.richtig;
  if (typeof answer !== "number" || !Number.isFinite(answer)) return false;
  if (task.art === "ablesen") return Math.abs(answer - task.richtig) <= 0.35;
  if (task.art === "prognose")
    // der Anteil aus allen Würfen, der wahre Anteil und der Anteil des letzten Wurfs zählen
    return (
      ["wahr", "letzter"].some((k) => nahe(answer, Number(task.daten[k]), 0.12, 2)) ||
      nahe(answer, task.richtig, 0.12, 2)
    );
  return nahe(answer, task.richtig, 0.12, 2);
}

export const solution = (task: Task): Answer => task.richtig;

export function wrong(task: Task): Answer {
  if (typeof task.richtig === "number")
    return Math.round(Math.max(task.richtig, Number(task.daten["wahr"] ?? 0)) * 1.5 + 8);
  return (task.optionen.map((o) => o.wert).find((w) => w !== task.richtig) ?? "A") as Answer;
}

/**
 * Die Antwort, die ein Mensch nach einer Alltagsregel gibt, ohne die Seite: Es zerfallen jedes Mal so viele wie
 * zuletzt; die Hälfte ist die Zahl 50; die steilere Kurve zerfällt schneller und hat die kleinere Halbwertszeit; wer
 * das Kreuz auf die Kurve setzt, hat richtig abgelesen.
 */
export function naive(task: Task): Answer[] {
  const d = task.daten;
  switch (task.art) {
    case "prognose":
      return [Math.max(0, Number(d["rest"]) - VORAUS * (Number(d["davor"]) - Number(d["rest"])))];
    case "ablesen":
      return [Math.log2(Number(d["n0"]) / 50) * Number(d["t"])];
    case "vergleich": {
      const nA = Number(d["nA"]);
      const nB = Number(d["nB"]);
      const tA = Number(d["tA"]);
      const tB = Number(d["tB"]);
      // bis zur Zahl 50 abgelesen statt bis zur Hälfte des eigenen Startwerts
      const bis50 = (n: number, t: number) => Math.max(0.1, t * Math.log2(n / 50));
      return [
        // „die größere Probe hält länger“: das Verhältnis der Startwerte
        naechstes(nB / nA),
        naechstes(bis50(nB, tB) / bis50(nA, tA)),
        // „die steilere Kurve hat die kleinere Halbwertszeit“: Abfall am Anfang verglichen
        naechstes(nA / tA / (nB / tB)),
      ];
    }
    default:
      return ["richtig"];
  }
}

/** Die Antwort nach der ersten Alltagsregel. */
export const naiv = (task: Task): Answer => naive(task)[0] as Answer;

export function reason(task: Task, answer: Answer, _props?: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const falsch = answer === naiv(task);
  switch (task.art) {
    case "prognose":
      return falsch
        ? "Du hast jedes Mal gleich viele zerfallen lassen wie im letzten Wurf. Die Zahl der Zerfälle bleibt nicht gleich: Es zerfällt derselbe Anteil der Würfel, die noch übrig sind, und das sind jedes Mal weniger."
        : "Lies zuerst ab, wie viele Würfel übrig sind. In jedem Wurf bleibt von ihnen derselbe Anteil übrig. Rechne Wurf für Wurf weiter.";
    case "ablesen":
      return falsch
        ? "Du hast bei der Zahl 50 abgelesen. Die Halbwertszeit ist die Zeit, in der der Startwert auf die Hälfte sinkt, und die Hälfte hängt vom Startwert ab."
        : "Such zuerst den Startwert an der senkrechten Achse und halbiere ihn. Lies dann an der Kurve ab, nach welcher Zeit dieser halbe Wert erreicht ist.";
    case "vergleich":
      if (answer === naive(task)[0] && answer !== naive(task)[2])
        return "Du hast nach den Startwerten entschieden. Wie viele Kerne eine Probe hat, sagt nichts über ihre Halbwertszeit. Entscheidend ist, wie lange die Halbierung dauert.";
      if (answer === naive(task)[2])
        return "Du hast nach der Steilheit der Kurve entschieden. Eine größere Probe fällt am Anfang steiler, auch bei gleicher Halbwertszeit. Entscheidend ist, wie lange die Halbierung dauert.";
      return "Halbiere für jede Probe ihren eigenen Startwert und lies ab, wie lange das dauert. Dann vergleiche die beiden Zeiten.";
    default:
      return answer === "richtig"
        ? "Prüfe, wo das Kreuz an der senkrechten Achse steht, und vergleiche das mit der Hälfte des Startwerts."
        : "Lies an der senkrechten Achse ab, bei welchem Wert das Kreuz liegt, und vergleiche ihn mit dem Startwert.";
  }
}

const KURZ: Record<Art, (d: Task["daten"]) => string> = {
  prognose: (d) =>
    `${String(d["n0"])} Würfel, nach ${String(d["k"])} Würfen sind ${String(d["rest"])} übrig. Gesucht (ganze Zahl): die Zahl nach ${VORAUS} weiteren Würfen.`,
  ablesen: (d) => `Eine Probe mit dem Startwert ${String(d["n0"])} Kernen; die Zeit steht in ${String(d["einheit"])}.`,
  vergleich: (d) =>
    `Probe A startet bei ${String(d["nA"])} Kernen, Probe B bei ${String(d["nB"])}; die Zeit steht in ${String(d["einheit"])}.`,
  fehler: (d) =>
    `Eine Probe mit dem Startwert ${String(d["n0"])} Kernen; Lara hat ihre Halbwertszeit an einem Kreuz abgelesen.`,
};

const lang = (task: Task): string => KURZ[task.art](task.daten);

export const show = (answer: Answer, task?: Task, _props?: Props, _lang?: string): string => {
  if (typeof answer === "number") return `${zahl(answer, 2)} ${task?.einheit ?? ""}`.trim();
  const option = task?.optionen.find((o) => o.wert === answer);
  return option ? option.text : String(answer);
};

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  const werte = task.kurven
    .map((k) => {
      const xs = marken(k.xMax, k.xSchritt)
        .map((x) => {
          const p = k.punkte.reduce((best, q) => (Math.abs(q.x - x) < Math.abs(best.x - x) ? q : best));
          return `${zahl(x, 1)}: ${zahl(p.y, 0)}`;
        })
        .join("; ");
      return `${k.name}. Werte (Zeit: Anzahl): ${xs}.`;
    })
    .join(" ");
  const kreuz = task.kurven[0]?.kreuz;
  const mark = kreuz ? ` Das Kreuz liegt bei Zeit ${zahl(kreuz.x, 1)} und dem Wert ${zahl(kreuz.y, 0)}.` : "";
  return { task: `${props.frage} ${lang(task)} ${werte}${mark}`, solution: show(task.richtig, task) };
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
  prognose: {
    task: "Eine Kurve zeigt, wie viele von mehreren Würfeln nach jedem Wurf übrig sind. Das Kind sagt voraus, wie viele nach drei weiteren Würfen übrig sind.",
    mistake:
      "In jedem Wurf so viele zerfallen lassen wie im letzten: Es zerfällt aber derselbe Anteil der übrigen Würfel.",
  },
  ablesen: {
    task: "Eine glatte Zerfallskurve mit Achsen. Das Kind liest die Halbwertszeit ab. Der Startwert ist nicht 100.",
    mistake: "Bei der Zahl 50 statt bei der Hälfte des Startwerts abgelesen.",
  },
  vergleich: {
    task: "Zwei Zerfallskurven mit verschiedenen Startwerten. Das Kind wählt, wie groß die Halbwertszeit von Probe B im Vergleich zu der von A ist: ein Drittel, halb so groß, gleich, doppelt oder dreimal so groß.",
    mistake:
      "Nach der Steilheit entschieden: Die größere Probe fällt am Anfang steiler, ohne dass die Halbwertszeit kleiner ist.",
  },
  fehler: {
    task: "Eine Zerfallskurve mit einem Kreuz, an dem jemand die Halbwertszeit abgelesen hat. Das Kind wählt, was an der Ablesung stimmt oder falsch ist.",
    mistake:
      "Das Kreuz für richtig gehalten, weil es auf der Kurve liegt, ohne seinen Wert mit der Hälfte des Startwerts zu vergleichen.",
  },
};

export const about = {
  task: Object.values(ABOUT)
    .map((a) => a.task)
    .join(" Oder: "),
  answer: "Eine Zahl oder eine Auswahl; danach „Prüfen“.",
  correct:
    "Richtig ist, was die Rechnung aus Zerfall.ts ergibt: der Anteil der übrigen Würfel, die Zeit bis zur Hälfte des Startwerts, der Vergleich der Zeiten bis zur Hälfte, die Lage des Kreuzes.",
  mistakes: ARTEN.map((a) => ABOUT[a].mistake),
};

/** Die Meldung, wenn die Antwort fehlt oder keine Zahl ist. */
export const unanswered = (props: Props, _lang: string): string =>
  (["prognose", "ablesen"] as string[]).includes(props.art)
    ? "Tippe eine Zahl mit Ziffern ein, zum Beispiel 12 oder 2,5."
    : "Wähle eine der Antworten aus.";
