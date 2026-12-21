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
function kurve(teil: Partial<Kurve> & Pick<Kurve, "name" | "punkte" | "xMax" | "yMax">): Kurve {
  return {
    gezaehlt: false,
    xSchritt: teil.xMax > 12 ? 2 : 1,
    ySchritt: schrittFuer(teil.yMax, 5),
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
  const n0 = wahl(next, [100, 120, 150, 200, 240]);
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
      }),
    ],
    // die Lösung folgt den Punkten der Kurve (gleichbleibender Anteil, aus Start und Stand nach k Würfen); die wahre Erwartung gilt auch
    richtig: rest * (rest / n0) ** (VORAUS / k),
    eingabe: "zahl",
    optionen: [],
    einheit: "Würfel",
    daten: { n0, seiten, k, rest, davor, wahr: rest * bleibt(seiten) ** VORAUS },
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

const VERGLEICH_FAELLE = ["gleich", "umgekehrt", "gleich", "umgekehrt", "normal"] as const;
type VergleichFall = (typeof VERGLEICH_FAELLE)[number];

/** [Start A, T A, Start B, T B]: so, dass die steilere Kurve am Anfang nicht die mit der kleineren Halbwertszeit ist. */
const VERGLEICH: Record<VergleichFall, readonly (readonly [number, number, number, number])[]> = {
  gleich: [
    [200, 3, 60, 3],
    [160, 2, 80, 2],
    [240, 4, 100, 4],
    [120, 3, 40, 3],
    [180, 4, 60, 4],
    [100, 2, 40, 2],
  ],
  umgekehrt: [
    [200, 4, 80, 2],
    [240, 5, 100, 3],
    [160, 4, 60, 2],
    [180, 5, 80, 3],
    [200, 5, 60, 2],
    [240, 4, 120, 3],
  ],
  normal: [
    [100, 2, 100, 4],
    [120, 2, 120, 3],
    [160, 3, 160, 5],
    [80, 2, 80, 4],
  ],
};

function vergleich(seed: number): Task {
  const next = zufall(seed);
  const fall = VERGLEICH_FAELLE[(seed - 1) % VERGLEICH_FAELLE.length] as VergleichFall;
  const [a0, ta0, b0, tb0] = wahl(next, VERGLEICH[fall]);
  const tauschen = next() < 0.5;
  const [na, ta, nb, tb] = tauschen ? [b0, tb0, a0, ta0] : [a0, ta0, b0, tb0];
  const einheit = wahl(next, EINHEITEN);
  const xMax = Math.ceil(3.6 * Math.max(ta, tb));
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
    richtig: ta === tb ? "gleich" : ta > tb ? "A" : "B",
    eingabe: "wahl",
    optionen: [
      { wert: "A", text: "Probe A hat die größere Halbwertszeit." },
      { wert: "B", text: "Probe B hat die größere Halbwertszeit." },
      { wert: "gleich", text: "Beide Proben haben dieselbe Halbwertszeit." },
    ],
    einheit: "",
    daten: { nA: na, tA: ta, nB: nb, tB: tb, einheit, fall },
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
    return nahe(answer, task.richtig, 0.12, 2) || nahe(answer, Number(task.daten["wahr"]), 0.12, 2);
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
export function naiv(task: Task): Answer {
  const d = task.daten;
  switch (task.art) {
    case "prognose":
      return Math.max(0, Number(d["rest"]) - VORAUS * (Number(d["davor"]) - Number(d["rest"])));
    case "ablesen":
      return Math.log2(Number(d["n0"]) / 50) * Number(d["t"]);
    case "vergleich": {
      const sa = Number(d["nA"]) / Number(d["tA"]);
      const sb = Number(d["nB"]) / Number(d["tB"]);
      return sa > sb ? "B" : sa < sb ? "A" : "gleich";
    }
    default:
      return "richtig";
  }
}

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
      if (answer === "gleich")
        return "Prüfe es für jede Probe einzeln: Halbiere ihren eigenen Startwert und lies ab, wie lange das dauert.";
      return falsch
        ? "Du hast nach der Steilheit der Kurve entschieden. Eine größere Probe fällt am Anfang steiler, auch bei gleicher Halbwertszeit. Entscheidend ist, wie lange die Halbierung dauert."
        : "Halbiere für jede Probe ihren eigenen Startwert und lies ab, wie lange das dauert. Dann vergleiche die beiden Zeiten.";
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
    task: "Zwei Zerfallskurven mit verschiedenen Startwerten. Das Kind wählt, welche Probe die größere Halbwertszeit hat, oder „gleich“.",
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
