<script setup lang="ts">
// Würfel-Zerfall: Wurf für Wurf zerfallen Würfel. Wer die höchste Zahl würfelt, ist zerfallen und wird aussortiert. Die
// Kurve „übrige Würfel“ wächst mit. Ein Wurf dauert in Echtzeit 2 s (1 s rollen, 1 s Zerfallene markieren), und das
// Ergebnis bleibt stehen, bis Lernende weiterwerfen. Unter `prefers-reduced-motion` erscheint das Ergebnis sofort.
// Die Würfel sind ein Modell des Zufalls, keine Messung. Die Rechnung steht in Zerfall.ts.
//
// Beispiel: { name: "100 Würfel zerfallen", n0: 100, seiten: 6, wuerfe: 20, zeigen: [haelfte] }
import { computed, onBeforeUnmount, onMounted, ref, watch, useId } from "vue";
import Kurve from "./Kurve.vue";
import { TAKT_MS, ersteZeitUnter, phaseBei, versuch } from "./Zerfall.ts";
import type { Kurve as KurveDaten } from "./Zerfall.ts";

type Stell = "n0" | "seiten";
type Zeige = "haelfte" | "halbwertszeit";

// jede Gruppe von Auswahlknöpfen hat einen Namen je Komponente, damit mehrere Aufgaben auf einer Seite sich nicht stören
const gruppe = useId();
const props = defineProps<{
  /** Was die Anzeige zeigt, für Bildschirmleser: zum Beispiel „100 Würfel zerfallen Wurf für Wurf“. */
  name: string;
  /** Anzahl der Würfel zu Beginn (50 oder 100). */
  n0?: number;
  /** Seiten des Würfels; zerfallen ist, wer die höchste Zahl würfelt. */
  seiten?: number;
  /** Die größte Zahl der Würfe, die die Zeitachse zeigt. */
  wuerfe?: number;
  /** Der Zufall dieses Versuchs; „Neuer Versuch“ nimmt einen anderen. */
  seed?: number;
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Hilfslinie „Hälfte“ und die abgelesene Halbwertszeit. */
  zeigen?: Zeige[];
}>();

const st = (k: Stell) => (props.stellbar ?? []).includes(k);
const zg = (k: Zeige) => (props.zeigen ?? []).includes(k);

const anzahl = ref(props.n0 ?? 100);
const seiten = ref(props.seiten ?? 6);
const maxWuerfe = computed(() => props.wuerfe ?? 20);
const versuchNr = ref(0);
const seedEff = computed(() => (props.seed ?? 7) + versuchNr.value * 977 + anzahl.value * 3 + seiten.value * 11);
const v = computed(() => versuch(seedEff.value, anzahl.value, seiten.value, maxWuerfe.value));

/** Wie viele Würfe fertig sind. */
const k = ref(0);
/** Zeit seit dem Start des laufenden Wurfs in ms, sonst undefined. */
const ms = ref<number | undefined>(undefined);
const auto = ref(false);
const ruhig = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;
let start = 0;
const rollen = ref<number[]>([]);

const laeuft = computed(() => ms.value !== undefined);
const phase = computed(() => (ms.value === undefined ? undefined : phaseBei(ms.value)));
const fertigGanz = computed(() => k.value >= maxWuerfe.value);

function stoppenUhr(): void {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
}
function abschluss(): void {
  stoppenUhr();
  ms.value = undefined;
  k.value += 1;
  if (auto.value && k.value < maxWuerfe.value) werfen();
  else auto.value = false;
}
function werfen(): void {
  if (laeuft.value || k.value >= maxWuerfe.value) return;
  if (ruhig.value) {
    k.value += 1;
    return;
  }
  ms.value = 0;
  start = performance.now();
  stoppenUhr();
  // die Zeit kommt von der Uhr, nicht vom Zählen der Bilder: ein Wurf von 2 s dauert 2 s
  uhr = setInterval(() => {
    const jetzt = performance.now() - start;
    if (jetzt >= TAKT_MS) {
      abschluss();
      return;
    }
    ms.value = jetzt;
    if (phaseBei(jetzt).phase === "rollen")
      rollen.value = Array.from({ length: anzahl.value }, () => 1 + Math.floor(Math.random() * seiten.value));
  }, 80);
}
function automatisch(): void {
  auto.value = !auto.value;
  if (auto.value) werfen();
}
function neu(): void {
  stoppenUhr();
  ms.value = undefined;
  auto.value = false;
  k.value = 0;
}
function neuerVersuch(): void {
  versuchNr.value += 1;
  neu();
}
watch([anzahl, seiten], neu);
onMounted(() => {
  ruhig.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stoppenUhr);

// Das Raster: zehn Würfel je Zeile
const SPALTEN = 10;
const Z = 30;
const zeilen = computed(() => Math.ceil(anzahl.value / SPALTEN));
const rasterH = computed(() => zeilen.value * Z + 4);
interface Zelle {
  i: number;
  /** Was die Zelle zeigt: der Würfel mit seiner Zahl, ein Würfel, der gerade zerfällt, oder ein leerer Platz. */
  art: "leer" | "wuerfel" | "zerfaellt" | "ruhend";
  zahl: string;
}
/** Ob Würfel i vor dem Wurf mit der Nummer `nummer` (1-basiert) noch dabei war. */
function lebteVorher(i: number, nummer: number): boolean {
  for (let j = 0; j < nummer - 1; j++) if ((v.value.augen[j] as number[])[i] === seiten.value) return false;
  return true;
}
const zellen = computed<Zelle[]>(() => {
  const w = k.value;
  const lauf = phase.value;
  return Array.from({ length: anzahl.value }, (_, i): Zelle => {
    if (!lebteVorher(i, w + 1)) return { i, art: "leer", zahl: "" };
    if (lauf === undefined)
      return { i, art: "ruhend", zahl: w === 0 ? "" : String((v.value.augen[w - 1] as number[])[i]) };
    if (lauf.phase === "rollen") return { i, art: "wuerfel", zahl: String(rollen.value[i] ?? "") };
    const a = (v.value.augen[w] as number[])[i] as number;
    return { i, art: a === seiten.value ? "zerfaellt" : "wuerfel", zahl: String(a) };
  });
});
const uebrigJetzt = computed(() => v.value.uebrig[k.value] as number);

const kurve = computed<KurveDaten>(() => {
  const punkte = v.value.uebrig.slice(0, k.value + 1).map((y, x) => ({ x, y }));
  const daten: KurveDaten = {
    name: "Übrige Würfel nach jedem Wurf",
    punkte,
    gezaehlt: true,
    xMax: maxWuerfe.value,
    yMax: anzahl.value,
    xSchritt: 1,
    ySchritt: anzahl.value > 50 ? 20 : 10,
    xEinheit: "Würfen",
    yEinheit: "übrige Würfel",
    letzterWert: true,
  };
  if (zg("haelfte")) daten.linieY = anzahl.value / 2;
  return daten;
});
const haelfteZeit = computed(() => ersteZeitUnter(v.value.uebrig.slice(0, k.value + 1), anzahl.value / 2));

const status = computed(() => {
  if (laeuft.value) return `Wurf ${k.value + 1} läuft.`;
  if (k.value === 0) return `${anzahl.value} Würfel liegen bereit. Es ist noch nicht geworfen.`;
  const zerfallen = (v.value.uebrig[k.value - 1] as number) - (v.value.uebrig[k.value] as number);
  const wurf = k.value === 1 ? "1 Wurf" : `${k.value} Würfen`;
  const zerfall = zerfallen === 1 ? "ist 1 Würfel" : `sind ${zerfallen} Würfel`;
  return `Nach ${wurf} sind ${uebrigJetzt.value} Würfel übrig. Im letzten Wurf ${zerfall} zerfallen.`;
});
const haelfteText = computed(() => {
  if (!zg("halbwertszeit")) return "";
  const z = haelfteZeit.value;
  return z === undefined
    ? "Die Hälfte ist noch nicht erreicht."
    : `Die Hälfte ist nach etwa ${(Math.round(z * 10) / 10).toString().replace(".", ",")} Würfen erreicht.`;
});
const beschreibung = computed(() => `${props.name}. ${status.value}`);
const wurfText = computed(() =>
  laeuft.value
    ? "Der Wurf läuft …"
    : fertigGanz.value
      ? "Alle Würfe gemacht"
      : k.value === 0
        ? "Werfen"
        : "Nächster Wurf",
);
</script>

<template>
  <div class="wuerfel-zerfall">
    <div v-if="st('n0') || st('seiten')" class="stell">
      <fieldset v-if="st('n0')">
        <legend>Anzahl der Würfel</legend>
        <label v-for="n in [50, 100]" :key="n">
          <input v-model.number="anzahl" type="radio" :name="gruppe + '-wz-anzahl'" :value="n" />
          <span>{{ n }}</span>
        </label>
      </fieldset>
      <fieldset v-if="st('seiten')">
        <legend>Würfelart</legend>
        <label v-for="s in [3, 6, 12]" :key="s">
          <input v-model.number="seiten" type="radio" :name="gruppe + '-wz-seiten'" :value="s" />
          <span>{{ s }} Seiten</span>
        </label>
      </fieldset>
    </div>

    <svg :viewBox="`0 0 304 ${rasterH}`" role="img" :aria-label="beschreibung" class="raster">
      <g
        v-for="z in zellen"
        :key="z.i"
        :transform="`translate(${(z.i % SPALTEN) * Z + 2} ${Math.floor(z.i / SPALTEN) * Z + 2})`"
      >
        <rect v-if="z.art === 'leer'" class="leer" x="3" y="3" width="24" height="24" rx="5" />
        <template v-else>
          <rect :class="['wuerfel', z.art]" x="1.5" y="1.5" width="27" height="27" rx="5" />
          <text class="zahl" x="15" y="20" text-anchor="middle">{{ z.zahl }}</text>
          <path v-if="z.art === 'zerfaellt'" class="streich" d="M4 4 L26 26 M26 4 L4 26" />
        </template>
      </g>
    </svg>

    <p class="status" aria-live="polite">{{ status }}</p>
    <p v-if="haelfteText" class="halb">{{ haelfteText }}</p>

    <div class="knoepfe">
      <button type="button" :disabled="laeuft || fertigGanz" @click="werfen">{{ wurfText }}</button>
      <button type="button" :aria-pressed="auto" :disabled="fertigGanz && !auto" @click="automatisch">
        {{ auto ? "Anhalten" : "Automatisch weiterwerfen" }}
      </button>
      <button type="button" @click="neuerVersuch">Neuer Versuch</button>
    </div>

    <Kurve :kurve="kurve" :beschreibung="`Übrige Würfel nach ${k} Würfen: ${uebrigJetzt}`" />
  </div>
</template>

<style scoped>
.wuerfel-zerfall {
  display: grid;
  gap: 0.75rem;
}
.stell {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
fieldset {
  border: 1px solid var(--page-border);
  border-radius: 0.25rem;
  padding: 0.25rem 0.75rem 0.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}
fieldset label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
}
.raster {
  width: 100%;
  max-width: 24rem;
  height: auto;
}
.wuerfel {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.ruhend {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.zerfaellt {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 3.5;
  stroke-dasharray: 5 3;
}
.leer {
  fill: none;
  stroke: var(--page-border);
  stroke-width: 1.2;
  stroke-dasharray: 2 4;
}
.zahl {
  font-size: 14px;
  font-weight: 700;
  fill: var(--page-text);
}
.streich {
  stroke: var(--page-text);
  stroke-width: 1.6;
  fill: none;
}
.status,
.halb {
  margin: 0;
}
.knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.knoepfe button {
  min-height: 2.75rem;
  padding: 0.25rem 0.9rem;
}
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
