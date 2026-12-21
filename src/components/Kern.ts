// Rechenkern der Kernmodell-Komponenten: Kugeln für Protonen und Neutronen, die Regeln der Zerfälle und die
// Szenen der Vorgänge. Anzeige und Prüfung rechnen mit diesem Code. Das Kugelmodell ist vereinfacht: Es zeigt die
// Teilchenzahlen und was wohin geht, nicht die Kräfte und nicht, wie ein Neutron zum Proton wird.

export type Teilchen = "p" | "n" | "e";
export type Zerfallsart = "alpha" | "beta" | "gamma";

/** Der Radius einer Kugel im Bild. */
export const KUGEL = 7;
/** Wie lange ein Vorgang dauert, in ms: ein Takt von 3 s dauert 3 s. */
export const DAUER_MS = 3000;

export interface Kugel {
  x: number;
  y: number;
  art: Teilchen;
  /** Ein Ring um die Kugel: sie ist gerade die, um die es geht. */
  halo?: boolean;
}

/** Die Elemente, die in Aufgaben und Bildern vorkommen: Name und Symbol nach der Protonenzahl. */
export const ELEMENTE: Record<number, { symbol: string; name: string }> = {
  1: { symbol: "H", name: "Wasserstoff" },
  2: { symbol: "He", name: "Helium" },
  3: { symbol: "Li", name: "Lithium" },
  4: { symbol: "Be", name: "Beryllium" },
  5: { symbol: "B", name: "Bor" },
  6: { symbol: "C", name: "Kohlenstoff" },
  7: { symbol: "N", name: "Stickstoff" },
  8: { symbol: "O", name: "Sauerstoff" },
  9: { symbol: "F", name: "Fluor" },
  10: { symbol: "Ne", name: "Neon" },
  11: { symbol: "Na", name: "Natrium" },
  12: { symbol: "Mg", name: "Magnesium" },
  19: { symbol: "K", name: "Kalium" },
  20: { symbol: "Ca", name: "Calcium" },
  27: { symbol: "Co", name: "Cobalt" },
  28: { symbol: "Ni", name: "Nickel" },
  33: { symbol: "As", name: "Arsen" },
  34: { symbol: "Se", name: "Selen" },
  35: { symbol: "Br", name: "Brom" },
  36: { symbol: "Kr", name: "Krypton" },
  37: { symbol: "Rb", name: "Rubidium" },
  38: { symbol: "Sr", name: "Strontium" },
  39: { symbol: "Y", name: "Yttrium" },
  40: { symbol: "Zr", name: "Zirconium" },
  41: { symbol: "Nb", name: "Niob" },
  42: { symbol: "Mo", name: "Molybdän" },
  50: { symbol: "Sn", name: "Zinn" },
  51: { symbol: "Sb", name: "Antimon" },
  52: { symbol: "Te", name: "Tellur" },
  53: { symbol: "I", name: "Iod" },
  54: { symbol: "Xe", name: "Xenon" },
  55: { symbol: "Cs", name: "Cäsium" },
  56: { symbol: "Ba", name: "Barium" },
  57: { symbol: "La", name: "Lanthan" },
  58: { symbol: "Ce", name: "Cer" },
  59: { symbol: "Pr", name: "Praseodym" },
  82: { symbol: "Pb", name: "Blei" },
  83: { symbol: "Bi", name: "Bismut" },
  84: { symbol: "Po", name: "Polonium" },
  86: { symbol: "Rn", name: "Radon" },
  88: { symbol: "Ra", name: "Radium" },
  89: { symbol: "Ac", name: "Actinium" },
  90: { symbol: "Th", name: "Thorium" },
  91: { symbol: "Pa", name: "Protactinium" },
  92: { symbol: "U", name: "Uran" },
  93: { symbol: "Np", name: "Neptunium" },
  94: { symbol: "Pu", name: "Plutonium" },
  95: { symbol: "Am", name: "Americium" },
};

/** Der Name eines Nuklids mit Massenzahl, zum Beispiel „Kohlenstoff-14“. */
export const nuklidName = (p: number, n: number): string => `${ELEMENTE[p]?.name ?? `Element ${p}`}-${p + n}`;
/** Die Kurzschreibweise, zum Beispiel „C-14“. */
export const nuklidKurz = (p: number, n: number): string => `${ELEMENTE[p]?.symbol ?? "?"}-${p + n}`;

/** Der Tochterkern nach einem Zerfall: die Zahlen der Protonen und Neutronen. */
export function tochter(p: number, n: number, art: Zerfallsart): { p: number; n: number } {
  if (art === "alpha") return { p: p - 2, n: n - 2 };
  if (art === "beta") return { p: p + 1, n: n - 1 };
  return { p, n };
}

/** Echte Zerfälle für Aufgaben: Mutterkern (Protonen, Neutronen), Art, Tochter (Symbol zur Kontrolle). */
export const ZERFAELLE: { p: number; n: number; art: Zerfallsart; tochter: string }[] = [
  { p: 88, n: 138, art: "alpha", tochter: "Rn-222" },
  { p: 86, n: 136, art: "alpha", tochter: "Po-218" },
  { p: 84, n: 134, art: "alpha", tochter: "Pb-214" },
  { p: 92, n: 146, art: "alpha", tochter: "Th-234" },
  { p: 92, n: 142, art: "alpha", tochter: "Th-230" },
  { p: 90, n: 140, art: "alpha", tochter: "Ra-226" },
  { p: 95, n: 146, art: "alpha", tochter: "Np-237" },
  { p: 94, n: 145, art: "alpha", tochter: "U-235" },
  { p: 84, n: 126, art: "alpha", tochter: "Pb-206" },
  { p: 82, n: 132, art: "beta", tochter: "Bi-214" },
  { p: 83, n: 131, art: "beta", tochter: "Po-214" },
  { p: 6, n: 8, art: "beta", tochter: "N-14" },
  { p: 27, n: 33, art: "beta", tochter: "Ni-60" },
  { p: 55, n: 82, art: "beta", tochter: "Ba-137" },
  { p: 38, n: 52, art: "beta", tochter: "Y-90" },
  { p: 53, n: 78, art: "beta", tochter: "Xe-131" },
  { p: 90, n: 144, art: "beta", tochter: "Pa-234" },
  { p: 91, n: 143, art: "beta", tochter: "U-234" },
  { p: 56, n: 81, art: "gamma", tochter: "Ba-137" },
  { p: 28, n: 32, art: "gamma", tochter: "Ni-60" },
];

/** Echte Spaltungen von Uran-235 mit einem Neutron: Bruchstück 1, Bruchstück 2, freie Neutronen. */
export const SPALTUNGEN: { a: { p: number; n: number }; b: { p: number; n: number }; k: number }[] = [
  { a: { p: 56, n: 85 }, b: { p: 36, n: 56 }, k: 3 },
  { a: { p: 54, n: 86 }, b: { p: 38, n: 56 }, k: 2 },
  { a: { p: 55, n: 85 }, b: { p: 37, n: 56 }, k: 3 },
  { a: { p: 52, n: 82 }, b: { p: 40, n: 60 }, k: 2 },
  { a: { p: 56, n: 88 }, b: { p: 36, n: 53 }, k: 3 },
  { a: { p: 54, n: 90 }, b: { p: 38, n: 52 }, k: 2 },
  { a: { p: 53, n: 85 }, b: { p: 39, n: 56 }, k: 3 },
  { a: { p: 55, n: 88 }, b: { p: 37, n: 53 }, k: 3 },
  // Runde 2: weitere Spaltungen mit Bruchstücken aus den beiden Häufungen der Spaltausbeute (Massenzahl um 90 und um 140)
  { a: { p: 57, n: 90 }, b: { p: 35, n: 52 }, k: 2 }, // La-147, Br-87
  { a: { p: 50, n: 82 }, b: { p: 42, n: 59 }, k: 3 }, // Sn-132, Mo-101
  { a: { p: 51, n: 82 }, b: { p: 41, n: 60 }, k: 2 }, // Sb-133, Nb-101
  { a: { p: 58, n: 88 }, b: { p: 34, n: 54 }, k: 2 }, // Ce-146, Se-88
  { a: { p: 54, n: 85 }, b: { p: 38, n: 57 }, k: 2 }, // Xe-139, Sr-95
  { a: { p: 56, n: 83 }, b: { p: 36, n: 58 }, k: 3 }, // Ba-139, Kr-94
  { a: { p: 55, n: 82 }, b: { p: 37, n: 59 }, k: 3 }, // Cs-137, Rb-96
  { a: { p: 53, n: 84 }, b: { p: 39, n: 58 }, k: 2 }, // I-137, Y-97
  { a: { p: 52, n: 83 }, b: { p: 40, n: 59 }, k: 2 }, // Te-135, Zr-99
  { a: { p: 57, n: 88 }, b: { p: 35, n: 53 }, k: 3 }, // La-145, Br-88
  { a: { p: 50, n: 81 }, b: { p: 42, n: 60 }, k: 3 }, // Sn-131, Mo-102
  { a: { p: 54, n: 83 }, b: { p: 38, n: 58 }, k: 3 }, // Xe-137, Sr-96
  { a: { p: 59, n: 89 }, b: { p: 33, n: 53 }, k: 2 }, // Pr-148, As-86
  { a: { p: 56, n: 86 }, b: { p: 36, n: 55 }, k: 3 }, // Ba-142, Kr-91
  { a: { p: 55, n: 86 }, b: { p: 37, n: 55 }, k: 3 }, // Cs-141, Rb-92
  { a: { p: 54, n: 88 }, b: { p: 38, n: 54 }, k: 2 }, // Xe-142, Sr-92
];

/** Die Kugeln eines Kerns als Haufen um den Mittelpunkt (0, 0): Protonen und Neutronen gleichmäßig gemischt. */
export function haufen(p: number, n: number, b = KUGEL): Kugel[] {
  const gesamt = p + n;
  const c = ((2 * b + 1.5) / 1.9) * 1.18;
  const winkel = Math.PI * (3 - Math.sqrt(5));
  const liste: Kugel[] = [];
  let protonen = 0;
  for (let i = 0; i < gesamt; i++) {
    const r = c * Math.sqrt(i + 0.5);
    // gleichmäßig verteilt: ein Proton, wenn der Anteil der Protonen bis hier die Zahl erreicht
    const istProton = Math.floor(((i + 1) * p) / gesamt) > protonen;
    if (istProton) protonen += 1;
    liste.push({ x: r * Math.cos(i * winkel), y: r * Math.sin(i * winkel), art: istProton ? "p" : "n" });
  }
  return liste;
}

/** Der Radius eines Haufens. */
export const haufenRadius = (gesamt: number, b = KUGEL): number => ((2 * b + 1.5) / 1.9) * 1.18 * Math.sqrt(gesamt) + b;

/** Verschiebt Kugeln. */
const schiebe = (liste: Kugel[], dx: number, dy: number): Kugel[] =>
  liste.map((k) => ({ ...k, x: k.x + dx, y: k.y + dy }));
const zwischen = (a: number, b: number, t: number): number => a + (b - a) * Math.min(1, Math.max(0, t));
const glatt = (t: number): number => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};

export type Vorgang = "alpha" | "beta" | "gamma" | "spaltung" | "fusion";

export interface Szene {
  kugeln: Kugel[];
  /** Ein Ring um den Kern: gestrichelt dick = angeregt (zu viel Energie), dünn = Ruhe. */
  hulle?: { x: number; y: number; r: number; angeregt: boolean } | undefined;
  /** Eine Welle, die den Kern verlässt (Gamma): Anfangs-x und Länge. */
  welle?: { x: number; y: number; laenge: number } | undefined;
  /** Was das Bild gerade sagt, in einem Satz. */
  text: string;
}

export const MITTE = { x: 150, y: 85 };
/** Die Teilchenzahlen des vereinfachten großen Kerns, der in Zerfall und Spaltung gezeigt wird. */
export const GROSS = { p: 10, n: 14 };

/** Die Kugeln des großen Kerns mit den ausgewählten Kugeln: die äußersten rechts. */
function aussen(kern: Kugel[], art: Teilchen, anzahl: number, ausser: Set<number> = new Set()): number[] {
  return kern
    .map((k, i) => ({ k, i }))
    .filter(({ k, i }) => k.art === art && !ausser.has(i))
    .sort((a, b) => b.k.x - a.k.x)
    .slice(0, anzahl)
    .map(({ i }) => i);
}

/** Die Szene eines Vorgangs zum Fortschritt t von 0 bis 1. */
export function szene(vorgang: Vorgang, t: number): Szene {
  const kern = haufen(GROSS.p, GROSS.n);
  const m = MITTE;
  const r = haufenRadius(GROSS.p + GROSS.n);
  if (vorgang === "alpha") {
    const ps = aussen(kern, "p", 2);
    const ns = aussen(kern, "n", 2);
    const weg = new Set([...ps, ...ns]);
    const lauf = glatt((t - 0.25) / 0.75);
    // das Paket aus zwei Protonen und zwei Neutronen löst sich und fliegt als kompakter Haufen davon
    const paket = haufen(2, 2);
    const zaehler = { p: 0, n: 0 };
    const ziele = new Map<number, { x: number; y: number }>();
    for (const i of weg) {
      const k = kern[i] as Kugel;
      const ziel = paket.filter((q) => q.art === k.art)[zaehler[k.art === "p" ? "p" : "n"]++] ?? { x: 0, y: 0 };
      ziele.set(i, { x: r + 70 + ziel.x, y: ziel.y });
    }
    const kugeln = kern.map((k, i) => {
      const z = ziele.get(i);
      const x = z ? zwischen(k.x, z.x, lauf) : k.x;
      const y = z ? zwischen(k.y, z.y, lauf) : k.y;
      return { x: m.x - 30 + x, y: m.y + y, art: k.art, halo: weg.has(i) && t < 0.25 } as Kugel;
    });
    return {
      kugeln,
      hulle: { x: m.x - 30, y: m.y, r: r + 4, angeregt: false },
      text:
        t < 0.25
          ? `Vorher: Der Kern hat ${GROSS.p} Protonen und ${GROSS.n} Neutronen. Zwei Protonen und zwei Neutronen am Rand halten nicht mehr zusammen.`
          : t < 1
            ? "Ein Paket aus zwei Protonen und zwei Neutronen verlässt den Kern. Es heißt Alpha-Teilchen."
            : `Nachher: Der Kern hat ${GROSS.p - 2} Protonen und ${GROSS.n - 2} Neutronen. Das Alpha-Teilchen, ein Paket aus zwei Protonen und zwei Neutronen, fliegt weg.`,
    };
  }
  if (vorgang === "beta") {
    const [i] = aussen(kern, "n", 1);
    const idx = i ?? 0;
    const umgewandelt = t >= 0.35;
    const lauf = glatt((t - 0.35) / 0.65);
    const kugeln: Kugel[] = kern.map((k, j) => ({
      x: m.x - 30 + k.x,
      y: m.y + k.y,
      art: j === idx && umgewandelt ? "p" : k.art,
      ...(j === idx && t < 0.35 ? { halo: true } : {}),
    }));
    const stelle = kern[idx] ?? { x: 0, y: 0 };
    if (umgewandelt) kugeln.push({ x: m.x - 30 + stelle.x + 10 + lauf * 110, y: m.y + stelle.y, art: "e" });
    return {
      kugeln,
      hulle: { x: m.x - 30, y: m.y, r: r + 4, angeregt: false },
      text:
        t < 0.35
          ? `Vorher: Der Kern hat ${GROSS.p} Protonen und ${GROSS.n} Neutronen. Ein Neutron ist markiert.`
          : t < 1
            ? "Das Modell zeigt nur das Ergebnis: Das Neutron ist jetzt ein Proton, ein Elektron fliegt aus dem Kern. Wie das Neutron sich umwandelt, zeigen die Kugeln nicht."
            : `Nachher: Der Kern hat ${GROSS.p + 1} Protonen und ${GROSS.n - 1} Neutronen. Ein Elektron ist entstanden und weggeflogen.`,
    };
  }
  if (vorgang === "gamma") {
    const lauf = glatt((t - 0.3) / 0.7);
    return {
      kugeln: kern.map((k) => ({ x: m.x - 30 + k.x, y: m.y + k.y, art: k.art })),
      hulle: { x: m.x - 30, y: m.y, r: r + 4, angeregt: t < 0.3 },
      welle: t >= 0.3 ? { x: m.x - 30 + r + 8 + lauf * 90, y: m.y, laenge: 60 } : undefined,
      text:
        t < 0.3
          ? `Vorher: Der Kern hat ${GROSS.p} Protonen und ${GROSS.n} Neutronen, aber zu viel Energie (gestrichelter dicker Rahmen).`
          : t < 1
            ? "Der Kern gibt Energie als Gamma-Strahlung ab. Die Strahlung hat keine Masse und keine Ladung."
            : `Nachher: Derselbe Kern mit ${GROSS.p} Protonen und ${GROSS.n} Neutronen, nur mit weniger Energie.`,
    };
  }
  if (vorgang === "spaltung") {
    // Ein Neutron kommt von links und trifft den großen Kern, der sich in zwei Teile teilt und Neutronen freigibt
    const einLauf = glatt(t / 0.3);
    const auseinander = glatt((t - 0.55) / 0.45);
    const wackeln = t > 0.3 && t < 0.55 ? Math.sin(t * 90) * 2 : 0;
    // der Kern mit dem aufgenommenen Neutron: 25 Kugeln, das neue links am Rand
    const eingefangen: Kugel = { x: -(r + KUGEL), y: 0, art: "n" };
    const ganz = [...kern, eingefangen];
    const freie = ganz
      .map((k, i) => ({ k, i }))
      .filter(({ k, i }) => k.art === "n" && i !== ganz.length - 1)
      .sort((a, b) => Math.hypot(a.k.x, a.k.y) - Math.hypot(b.k.x, b.k.y))
      .slice(0, 3)
      .map(({ i }) => i);
    const rest = ganz
      .map((k, i) => ({ k, i }))
      .filter(({ i }) => !freie.includes(i))
      .sort((a, b) => a.k.y - b.k.y);
    const oben = new Set(rest.slice(0, Math.floor(rest.length / 2)).map(({ i }) => i));
    const kugeln: Kugel[] =
      t < 0.3
        ? [
            ...kern.map((k) => ({ x: m.x + k.x, y: m.y + k.y, art: k.art })),
            { x: zwischen(14, m.x + eingefangen.x, einLauf), y: m.y, art: "n" as const },
          ]
        : ganz.map((k, i) => {
            if (freie.includes(i)) {
              const richtung = [Math.PI + 0.25, -0.1, 0.55][freie.indexOf(i) % 3] as number;
              const weg = auseinander * 100;
              return {
                x: m.x + wackeln + k.x + Math.cos(richtung) * weg,
                y: m.y + k.y + Math.sin(richtung) * weg,
                art: "n" as const,
              };
            }
            const richtung = oben.has(i) ? -1 : 1;
            return {
              x: m.x + wackeln + k.x + richtung * auseinander * 40,
              y: m.y + k.y + richtung * auseinander * 32,
              art: k.art,
            };
          });
    return {
      kugeln,
      hulle: t >= 0.3 && t < 0.55 ? { x: m.x + wackeln, y: m.y, r: r + 2 * KUGEL + 2, angeregt: true } : undefined,
      text:
        t < 0.3
          ? `Ein Neutron fliegt auf einen großen Kern zu. Im Bild hat er ${kern.length} Kugeln, ein echter Uran-235-Kern hat 235.`
          : t < 0.55
            ? "Der Kern nimmt das Neutron auf und schwingt."
            : t < 1
              ? "Der Kern teilt sich in zwei kleinere Kerne. Dabei werden Neutronen frei und viel Energie."
              : `Nachher: zwei kleinere Kerne und ${freie.length} freie Neutronen. Es sind ${ganz.length} Kugeln wie vorher: ${kern.length} im Kern und das eingefangene Neutron.`,
    };
  }
  // Fusion: zwei kleine Kerne (Deuterium und Tritium) kommen zusammen, es entstehen ein Heliumkern und ein Neutron
  const nah = glatt(t / 0.5);
  const raus = glatt((t - 0.5) / 0.5);
  const links = schiebe(haufen(1, 1), m.x - zwischen(90, 14, nah), m.y);
  const rechts = schiebe(haufen(1, 2), m.x + zwischen(90, 14, nah), m.y);
  const alle = [...links, ...rechts];
  const aus = alle.findIndex((k, i) => k.art === "n" && i >= links.length + 1);
  // der Heliumkern: zwei Protonen und zwei Neutronen, dicht beieinander
  const ziele = {
    p: haufen(2, 2).filter((k) => k.art === "p"),
    n: haufen(2, 2).filter((k) => k.art === "n"),
  };
  const zaehler = { p: 0, n: 0 };
  const kugeln = alle.map((k, i) => {
    if (i === aus) return { x: k.x + raus * 100, y: k.y - raus * 50, art: "n" as const };
    const ziel = ziele[k.art === "p" ? "p" : "n"][zaehler[k.art === "p" ? "p" : "n"]++] ?? { x: 0, y: 0 };
    return { x: zwischen(k.x, m.x + ziel.x, raus), y: zwischen(k.y, m.y + ziel.y, raus), art: k.art };
  });
  return {
    kugeln,
    text:
      t < 0.5
        ? "Zwei kleine Kerne, Deuterium (1 Proton, 1 Neutron) und Tritium (1 Proton, 2 Neutronen), werden aufeinander zu bewegt. Beide sind positiv geladen und stoßen sich ab."
        : t < 1
          ? "Die Kerne verschmelzen zu einem Heliumkern. Dabei fliegt ein Neutron weg und Energie wird frei."
          : "Nachher: ein Heliumkern mit 2 Protonen und 2 Neutronen und ein freies Neutron.",
  };
}

/** Ein Atom als Kugelbild: der Kern in der Mitte, die Elektronen auf Schalen (zwei, dann bis zu acht). */
export function atomBild(
  p: number,
  n: number,
  mitte: { x: number; y: number },
  radien: [number, number] = [56, 86],
): { kugeln: Kugel[]; ringe: { x: number; y: number; r: number }[] } {
  const kern: Kugel[] = haufen(p, n).map((k) => ({ ...k, x: mitte.x + k.x, y: mitte.y + k.y }));
  const ringe: { x: number; y: number; r: number }[] = [];
  const elektronen: Kugel[] = [];
  let rest = p;
  [2, 8].forEach((platz, i) => {
    const hier = Math.min(rest, platz);
    if (hier <= 0) return;
    const r = radien[i] as number;
    ringe.push({ ...mitte, r });
    for (let j = 0; j < hier; j++) {
      const w = (j / hier) * Math.PI * 2 + i * 0.5;
      elektronen.push({ x: mitte.x + r * Math.cos(w), y: mitte.y + r * Math.sin(w), art: "e" });
    }
    rest -= hier;
  });
  return { kugeln: [...kern, ...elektronen], ringe };
}
