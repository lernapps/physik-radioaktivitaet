<script setup lang="ts">
// Eine Kurve mit Achsen und Skala: übrige Würfel nach jedem Wurf, oder die glatte Zerfallskurve einer Probe. Sie ist
// nur eine Anzeige. Alles ist Form, Strich und Beschriftung, keine eigenen Farben. Schrift mindestens 12 im Bild
// (bei 360 px etwa 11 px und mehr). Die Daten rechnet Zerfall.ts.
import { computed } from "vue";
import { marken } from "./Zerfall.ts";
import type { Kurve } from "./Zerfall.ts";

const props = defineProps<{
  /** Die Kurve mit ihren Achsen. */
  kurve: Kurve;
  /** Ein Satz für Bildschirmleser. */
  beschreibung: string;
}>();

const B = 320;
const H = 226;
const L = 46;
const R = 14;
const O = 32;
const U = 52;
const bw = B - L - R;
const bh = H - O - U;

const px = (x: number) => L + (x / props.kurve.xMax) * bw;
const py = (y: number) => O + bh - (y / props.kurve.yMax) * bh;

const xs = computed(() => marken(props.kurve.xMax, props.kurve.xSchritt));
const ys = computed(() => marken(props.kurve.yMax, props.kurve.ySchritt));
// Beschriftung nur an jeder zweiten Marke, wenn es zu viele sind (mindestens 24 Einheiten Abstand)
const xJede = computed(() => Math.max(1, Math.ceil(24 / ((props.kurve.xSchritt / props.kurve.xMax) * bw))));
const linie = computed(() => props.kurve.punkte.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(" "));
const letzter = computed(() => props.kurve.punkte[props.kurve.punkte.length - 1]);
const wert = (v: number) => String(Math.round(v)).replace(".", ",");
const zeit = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
</script>

<template>
  <figure class="kurve">
    <figcaption>{{ kurve.name }}</figcaption>
    <svg :viewBox="`0 0 ${B} ${H}`" role="img" :aria-label="beschreibung" preserveAspectRatio="xMidYMid meet">
      <!-- Gitter und Skala -->
      <g class="gitter">
        <line v-for="y in ys" :key="'y' + y" :x1="L" :x2="B - R" :y1="py(y)" :y2="py(y)" />
        <line v-for="x in xs" :key="'x' + x" :x1="px(x)" :x2="px(x)" :y1="O" :y2="O + bh" />
      </g>
      <line class="achse" :x1="L" :x2="B - R" :y1="O + bh" :y2="O + bh" />
      <line class="achse" :x1="L" :x2="L" :y1="O" :y2="O + bh" />
      <text v-for="y in ys" :key="'ty' + y" class="skala" :x="L - 5" :y="py(y) + 4" text-anchor="end">
        {{ wert(y) }}
      </text>
      <text
        v-for="(x, i) in xs"
        :key="'tx' + x"
        class="skala"
        :x="px(x)"
        :y="O + bh + 16"
        text-anchor="middle"
        :style="{ display: i % xJede === 0 ? 'inline' : 'none' }"
      >
        {{ zeit(x) }}
      </text>
      <text class="achsentext" :x="L" :y="14" text-anchor="start">{{ kurve.yEinheit }}</text>
      <text class="achsentext" :x="B - R" :y="H - 8" text-anchor="end">Zeit ({{ kurve.xEinheit }})</text>

      <!-- Hilfslinie, zum Beispiel die Hälfte -->
      <g v-if="kurve.linieY !== undefined">
        <line class="hilfe" :x1="L" :x2="B - R" :y1="py(kurve.linieY)" :y2="py(kurve.linieY)" />
        <text class="skala" :x="B - R - 2" :y="py(kurve.linieY) - 4" text-anchor="end">Hälfte</text>
      </g>

      <!-- die Kurve -->
      <polyline class="kurve-linie" :points="linie" fill="none" />
      <g v-if="kurve.gezaehlt">
        <circle v-for="p in kurve.punkte" :key="p.x" class="punkt" :cx="px(p.x)" :cy="py(p.y)" r="3.4" />
      </g>
      <g v-if="kurve.alleWerte">
        <text
          v-for="p in kurve.punkte.slice(1, -1)"
          :key="'w' + p.x"
          class="skala"
          :x="px(p.x) + 4"
          :y="py(p.y) - 7"
          text-anchor="start"
        >
          {{ wert(p.y) }}
        </text>
      </g>
      <text
        v-if="kurve.letzterWert && letzter"
        class="skala fett"
        :x="px(letzter.x) + (px(letzter.x) > B - 50 ? -9 : 9)"
        :y="py(letzter.y) + (px(letzter.x) > B - 50 ? -9 : 5)"
        :text-anchor="px(letzter.x) > B - 50 ? 'end' : 'start'"
      >
        {{ wert(letzter.y) }}
      </text>

      <!-- ein Kreuz, das jemand gesetzt hat -->
      <g v-if="kurve.kreuz" class="kreuz">
        <line
          :x1="px(kurve.kreuz.x) - 6"
          :x2="px(kurve.kreuz.x) + 6"
          :y1="py(kurve.kreuz.y) - 6"
          :y2="py(kurve.kreuz.y) + 6"
        />
        <line
          :x1="px(kurve.kreuz.x) - 6"
          :x2="px(kurve.kreuz.x) + 6"
          :y1="py(kurve.kreuz.y) + 6"
          :y2="py(kurve.kreuz.y) - 6"
        />
        <text
          class="skala fett"
          :x="px(kurve.kreuz.x) + (px(kurve.kreuz.x) > B - 60 ? -10 : 10)"
          :y="py(kurve.kreuz.y) - 8"
          :text-anchor="px(kurve.kreuz.x) > B - 60 ? 'end' : 'start'"
        >
          {{ kurve.kreuz.name ?? "Lara" }}
        </text>
      </g>
    </svg>
  </figure>
</template>

<style scoped>
.kurve {
  margin: 0;
  display: grid;
  gap: 0.25rem;
}
figcaption {
  font-size: 0.9rem;
  color: var(--page-muted);
}
svg {
  width: 100%;
  max-width: 28rem;
  height: auto;
  display: block;
}
.gitter line {
  stroke: var(--page-border);
  stroke-width: 1;
}
.achse {
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.skala {
  font-size: 12px;
  fill: var(--page-text);
}
.achsentext {
  font-size: 12px;
  fill: var(--page-muted);
}
.fett {
  font-weight: 700;
}
.hilfe {
  stroke: var(--page-text);
  stroke-width: 1.5;
  stroke-dasharray: 5 4;
}
.kurve-linie {
  stroke: var(--page-text);
  stroke-width: 2;
  stroke-linejoin: round;
}
.punkt {
  fill: var(--page-background);
  stroke: var(--page-text);
  stroke-width: 2;
}
.kreuz line {
  stroke: var(--page-text);
  stroke-width: 3;
  stroke-linecap: round;
}
</style>
