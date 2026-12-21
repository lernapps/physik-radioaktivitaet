<script setup lang="ts">
// Ein Bild aus Kugeln: Proton (gefüllt, mit +), Neutron (offen), Elektron (kleiner Ring mit −). Es ist nur eine
// Anzeige für Kernmodell und KernAufgabe. Form, Strich und Beschriftung, keine eigenen Farben. Die Legende nennt nur,
// was im Bild vorkommt. Die Rechnung steht in Kern.ts.
import { computed } from "vue";
import { KUGEL } from "./Kern.ts";
import type { Kugel } from "./Kern.ts";

const props = defineProps<{
  /** Die Kugeln mit ihrer Lage im Bild. */
  kugeln: Kugel[];
  /** Breite und Höhe des Bildes. */
  breite: number;
  hoehe: number;
  /** Ein Satz für Bildschirmleser. */
  beschreibung: string;
  /** Ein Ring um den Kern. */
  hulle?: { x: number; y: number; r: number; angeregt: boolean };
  /** Ringe der Elektronenhülle. */
  ringe?: { x: number; y: number; r: number }[];
  /** Eine Welle (Gamma-Strahlung): Anfang und Länge. */
  welle?: { x: number; y: number; laenge: number };
  /** Eine Legende unter dem Bild. */
  legende?: boolean;
}>();

const legendeArten = computed(() => (["p", "n", "e"] as const).filter((a) => props.kugeln.some((k) => k.art === a)));
const NAMEN = { p: "Proton", n: "Neutron", e: "Elektron" } as const;

const wellenPfad = (x: number, y: number, laenge: number): string => {
  const teile = Math.max(2, Math.round(laenge / 10));
  let d = `M ${x} ${y}`;
  for (let i = 1; i <= teile; i++)
    d += ` Q ${x + ((i - 0.5) * laenge) / teile} ${y + (i % 2 ? -9 : 9)} ${x + (i * laenge) / teile} ${y}`;
  return d;
};
</script>

<template>
  <svg :viewBox="`0 0 ${breite} ${hoehe + (legende ? 26 : 0)}`" role="img" :aria-label="beschreibung" class="bild">
    <circle v-for="(ring, i) in ringe" :key="'ring' + i" :cx="ring.x" :cy="ring.y" :r="ring.r" class="ring" />
    <circle
      v-if="hulle"
      :cx="hulle.x"
      :cy="hulle.y"
      :r="hulle.r"
      :class="['hulle', hulle.angeregt ? 'angeregt' : '']"
    />
    <path v-if="welle" :d="wellenPfad(welle.x, welle.y, welle.laenge)" class="welle" />
    <g v-for="(k, i) in kugeln" :key="i" :transform="`translate(${k.x} ${k.y})`">
      <circle v-if="k.halo" r="12" class="halo" />
      <template v-if="k.art === 'p'">
        <circle :r="KUGEL" class="proton" />
        <path d="M -3.6 0 H 3.6 M 0 -3.6 V 3.6" class="plus" />
      </template>
      <circle v-else-if="k.art === 'n'" :r="KUGEL" class="neutron" />
      <template v-else>
        <circle r="5.5" class="elektron" />
        <path d="M -2.6 0 H 2.6" class="minus" />
      </template>
    </g>
    <g v-if="legende" :transform="`translate(0 ${hoehe + 14})`">
      <g v-for="(art, i) in legendeArten" :key="art" :transform="`translate(${14 + i * 96} 0)`">
        <template v-if="art === 'p'">
          <circle :r="KUGEL" class="proton" />
          <path d="M -3.6 0 H 3.6 M 0 -3.6 V 3.6" class="plus" />
        </template>
        <circle v-else-if="art === 'n'" :r="KUGEL" class="neutron" />
        <template v-else>
          <circle r="5.5" class="elektron" />
          <path d="M -2.6 0 H 2.6" class="minus" />
        </template>
        <text x="14" y="4" class="text">{{ NAMEN[art] }}</text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.bild {
  width: 100%;
  max-width: 26rem;
  height: auto;
  display: block;
}
.proton {
  fill: var(--page-text);
  stroke: var(--page-text);
  stroke-width: 1.5;
}
.plus {
  stroke: var(--page-background);
  stroke-width: 1.8;
  fill: none;
}
.neutron {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 2;
}
.elektron {
  fill: var(--page-surface);
  stroke: var(--page-text);
  stroke-width: 1.6;
}
.minus {
  stroke: var(--page-text);
  stroke-width: 1.6;
  fill: none;
}
.halo {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1.6;
  stroke-dasharray: 3 3;
}
.ring {
  fill: none;
  stroke: var(--page-border);
  stroke-width: 1.2;
}
.hulle {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 1;
}
.hulle.angeregt {
  stroke-width: 3;
  stroke-dasharray: 6 4;
}
.welle {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.text {
  font-size: 12px;
  fill: var(--page-text);
}
</style>
