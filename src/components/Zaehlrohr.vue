<script setup lang="ts">
import { zahl } from "./Zufall.ts";
// Zählrohr: ein virtueller Versuch mit Quelle, Abschirmung und Abstand. Ein Zeigerinstrument zeigt die Zählrate in
// Impulsen je Sekunde (gemittelt über etwa 5 s, der Zeiger braucht Zeit), ein Streifen zeigt jeden Impuls der letzten
// 10 s an der Stelle, an der er kam. Die Impulse kommen zufällig, in Echtzeit nach der Uhr. Unter
// `prefers-reduced-motion` steht ein Standbild mit dem Mittelwert. Die Rechnung steht in Zaehlen.ts.
//
// Beispiel: { name: "Messung", quellen: [gamma], stellbar: [abstand, schirm] }
import { computed, onBeforeUnmount, onMounted, ref, watch, useId } from "vue";
import Zeiger from "./Zeiger.vue";
import {
  BEREICHE,
  FENSTER,
  MITTEL_FENSTER,
  SCHIRMNAME,
  STRAHLNAME,
  impulse,
  impulsLage,
  zaehlrate,
} from "./Zaehlen.ts";
import type { Schirm, Strahlung } from "./Zaehlen.ts";

type Stell = "quelle" | "schirm" | "abstand" | "bereich";

// jede Gruppe von Auswahlknöpfen hat einen Namen je Komponente, damit mehrere Aufgaben auf einer Seite sich nicht stören
const gruppe = useId();
const props = defineProps<{
  /** Was der Versuch zeigt, für Bildschirmleser. */
  name: string;
  /** Die Proben, die zur Wahl stehen. */
  quellen: Strahlung[];
  /** Ob die Proben ihre Strahlungsart verbergen: Sie heißen dann „Probe 1“, „Probe 2“ … */
  verdeckt?: boolean;
  /** Eigene Namen der Proben, in der Reihenfolge von `quellen`. */
  beschriftung?: string[];
  /** Was Lernende ändern dürfen. */
  stellbar?: Stell[];
  /** Die Schirme, die zur Wahl stehen (Standard: alle). */
  schirme?: Schirm[];
  abstand?: number;
  schirm?: Schirm;
  bereich?: number;
  /** Die Stärke der Probe, 1 ist Normal. */
  staerke?: number;
  /** Der Zufall des Versuchs. */
  seed?: number;
}>();

const st = (k: Stell) => (props.stellbar ?? []).includes(k);
const alleSchirme: Schirm[] = ["ohne", "papier", "alu", "blei1", "blei2"];
const schirmListe = computed(() => props.schirme ?? alleSchirme);

const probe = ref(0);
const schirm = ref<Schirm>(props.schirm ?? "ohne");
const abstand = ref(props.abstand ?? 4);
const bereich = ref(props.bereich ?? 30);
const art = computed<Strahlung>(() => props.quellen[probe.value] ?? "keine");
const seed = computed(() => props.seed ?? 3);
const staerke = computed(() => props.staerke ?? 1);
const mittel = computed(() => zaehlrate(art.value, schirm.value, abstand.value, staerke.value));

// Die Impulse je Zeitfenster der letzten 10 s. Der Anfang ist so gefüllt, als liefe der Versuch schon.
const ANZAHL = 100;
const fenster = ref<number[]>([]);
let nr = 0;
function fuellen(): void {
  nr = 0;
  fenster.value = Array.from({ length: ANZAHL }, (_, i) => impulse(seed.value, i - ANZAHL, mittel.value));
}
fuellen();
const ruhig = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;
let start = 0;
onMounted(() => {
  ruhig.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ruhig.value) return;
  start = performance.now();
  // das Fenster kommt von der Uhr: Der Zeiger folgt der Zeit, nicht der Zahl der Bilder
  uhr = setInterval(() => {
    const soll = Math.floor((performance.now() - start) / (FENSTER * 1000));
    while (nr < soll) {
      fenster.value = [...fenster.value.slice(1), impulse(seed.value, nr, mittel.value)];
      nr += 1;
    }
  }, 50);
});
onBeforeUnmount(() => {
  if (uhr !== undefined) clearInterval(uhr);
});
watch([probe, schirm, abstand], () => {
  if (ruhig.value) fuellen();
});

const wert = computed(() =>
  ruhig.value
    ? mittel.value
    : fenster.value.slice(-MITTEL_FENSTER).reduce((a, b) => a + b, 0) / (MITTEL_FENSTER * FENSTER),
);
const anschlag = computed(() => wert.value > bereich.value);

// Der Streifen der letzten 10 s: jeder Impuls ein Strich, höchstens 300
const BREITE = 320;
const striche = computed(() => {
  const liste: number[] = [];
  fenster.value.forEach((n, i) => {
    for (let j = 0; j < Math.min(n, 6); j++)
      liste.push(((i + impulsLage(seed.value, nr - ANZAHL + i, j)) / ANZAHL) * BREITE);
  });
  return liste.slice(-300);
});

// Der Aufbau: Quelle links, Zählrohr im Abstand, dazwischen der Schirm
const X0 = 34;
const PRO_CM = 13;
const xRohr = computed(() => X0 + abstand.value * PRO_CM);
const beschreibung = computed(
  () =>
    `Zählrohr im Abstand von ${abstand.value} cm von der Quelle, Schirm: ${SCHIRMNAME[schirm.value]}. Das Zeigerinstrument zeigt die Zählrate in Impulsen je Sekunde.`,
);
const probenName = (a: Strahlung, i: number) =>
  props.beschriftung?.[i] ?? (props.verdeckt ? `Probe ${i + 1}` : STRAHLNAME[a]);
const schirmBreite = (s: Schirm) => ({ ohne: 0, papier: 2, alu: 6, blei1: 10, blei2: 18 })[s];
</script>

<template>
  <div class="zaehlrohr">
    <svg :viewBox="`0 0 ${BREITE} 120`" role="img" :aria-label="beschreibung" class="aufbau">
      <!-- Lineal -->
      <line :x1="X0" :x2="X0 + 20 * PRO_CM" y1="92" y2="92" class="achse" />
      <g v-for="c in [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]" :key="c">
        <line :x1="X0 + c * PRO_CM" :x2="X0 + c * PRO_CM" y1="88" y2="96" class="achse" />
        <text
          :x="X0 + c * PRO_CM"
          y="112"
          text-anchor="middle"
          class="skala"
          :style="{ display: c % 4 === 0 ? 'inline' : 'none' }"
        >
          {{ c }}
        </text>
      </g>
      <text x="2" y="112" text-anchor="start" class="skala">cm</text>
      <!-- Quelle -->
      <circle :cx="X0" cy="60" r="9" class="quelle" />
      <text x="2" y="30" text-anchor="start" class="skala">Quelle</text>
      <!-- Schirm -->
      <g v-if="schirm !== 'ohne'">
        <rect
          :x="X0 + PRO_CM - schirmBreite(schirm) / 2"
          y="44"
          :width="schirmBreite(schirm)"
          height="40"
          :class="['schirm', schirm]"
        />
        <text :x="X0 + PRO_CM - 8" y="14" class="skala" text-anchor="start">{{ SCHIRMNAME[schirm] }}</text>
      </g>
      <!-- Zählrohr -->
      <rect :x="xRohr - 4" y="46" width="30" height="28" rx="8" class="rohr" />
      <text :x="xRohr + 11" y="66" text-anchor="middle" class="skala">Z</text>
      <text :x="Math.max(72, Math.min(xRohr + 11, BREITE - 32))" y="38" text-anchor="middle" class="skala">
        Zählrohr
      </text>
    </svg>

    <Zeiger
      :wert="wert"
      :bereich="bereich"
      titel="Impulse je Sekunde"
      :beschreibung="`Zählratenmesser, Endausschlag ${bereich} Impulse je Sekunde. ${anschlag ? 'Der Zeiger steht am Anschlag.' : `Der Zeiger steht jetzt bei etwa ${zahl(wert, 1)}.`}`"
    />
    <p v-if="anschlag" class="hinweis" aria-live="polite">Der Zeiger steht am Anschlag.</p>

    <svg
      :viewBox="`0 0 ${BREITE} 44`"
      role="img"
      aria-label="Impulse der letzten 10 Sekunden, jeder als Strich"
      class="streifen"
    >
      <rect x="0.5" y="4" :width="BREITE - 1" height="26" class="rahmen" />
      <line v-for="(x, i) in striche" :key="i" :x1="x" :x2="x" y1="8" y2="26" class="klick" />
      <text x="2" y="42" class="skala">vor 10 s</text>
      <text :x="BREITE - 2" y="42" text-anchor="end" class="skala">jetzt</text>
    </svg>
    <p class="hinweis">Jeder Strich ist ein Impuls. Der Zeiger mittelt über etwa 5 Sekunden und braucht darum Zeit.</p>

    <div class="stell">
      <fieldset v-if="st('quelle') && quellen.length > 1">
        <legend>Probe</legend>
        <label v-for="(q, i) in quellen" :key="i">
          <input v-model.number="probe" type="radio" :name="gruppe + '-zr-probe'" :value="i" />
          <span>{{ probenName(q, i) }}</span>
        </label>
      </fieldset>
      <fieldset v-if="st('schirm')">
        <legend>Schirm zwischen Quelle und Zählrohr</legend>
        <label v-for="s in schirmListe" :key="s">
          <input v-model="schirm" type="radio" :name="gruppe + '-zr-schirm'" :value="s" />
          <span>{{ SCHIRMNAME[s] }}</span>
        </label>
      </fieldset>
      <label v-if="st('abstand')" class="regler">
        <span>Abstand Quelle–Zählrohr: {{ abstand }} cm</span>
        <input v-model.number="abstand" type="range" min="2" max="20" step="1" />
      </label>
      <fieldset v-if="st('bereich')">
        <legend>Messbereich (Endausschlag in Impulsen je Sekunde)</legend>
        <label v-for="b in BEREICHE" :key="b">
          <input v-model.number="bereich" type="radio" :name="gruppe + '-zr-bereich'" :value="b" />
          <span>{{ b }}</span>
        </label>
      </fieldset>
    </div>
  </div>
</template>

<style scoped>
.zaehlrohr {
  display: grid;
  gap: 0.75rem;
}
.aufbau,
.streifen {
  width: 100%;
  max-width: 24rem;
  height: auto;
}
.achse {
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.skala {
  font-size: 12px;
  fill: var(--page-text);
}
.quelle {
  fill: var(--page-text);
}
.rohr {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.schirm {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.schirm.papier {
  stroke-dasharray: 3 2;
}
.schirm.alu {
  stroke-dasharray: 6 3;
}
.schirm.blei1,
.schirm.blei2 {
  fill: var(--page-text);
}
.rahmen {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.klick {
  stroke: var(--page-text);
  stroke-width: 1.4;
}
.hinweis {
  margin: 0;
  font-size: 0.9rem;
}
.stell {
  display: grid;
  gap: 0.5rem;
}
fieldset {
  border: 1px solid var(--page-border);
  border-radius: 0.25rem;
  padding: 0.25rem 0.75rem 0.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
}
fieldset label,
.regler {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
}
.regler {
  flex-wrap: wrap;
}
.regler input {
  min-width: 10rem;
  flex: 1;
}
</style>
