<script setup lang="ts">
// Ein Bild aus Kugeln: Proton (gefüllt, mit +), Neutron (offen), Elektron (kleiner Ring mit −). Es ist nur eine
// Anzeige für Kernmodell und KernAufgabe. Form, Strich und Beschriftung, keine eigenen Farben. Die Rechnung steht in
// Kern.ts.
import { KUGEL } from "./Kern.ts";
import type { Kugel } from "./Kern.ts";

defineProps<{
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
      <circle cx="14" cy="0" :r="KUGEL" class="proton" />
      <path d="M 10.4 0 H 17.6 M 14 -3.6 V 3.6" class="plus" />
      <text x="26" y="4" class="text">Proton</text>
      <circle cx="104" cy="0" :r="KUGEL" class="neutron" />
      <text x="116" y="4" class="text">Neutron</text>
      <circle cx="200" cy="0" r="5.5" class="elektron" />
      <path d="M 197.4 0 H 202.6" class="minus" />
      <text x="210" y="4" class="text">Elektron</text>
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
