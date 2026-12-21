<script setup lang="ts">
// Ein Zeigerinstrument mit Skala: Impulse je Sekunde. Es zeigt nur den Zeiger an der Skala, keine Digitalanzeige. Form,
// Strich und Beschriftung, keine eigenen Farben; Schrift 16 im Bild (bei zwei Geräten nebeneinander mindestens 11 px).
import { computed } from "vue";
import { skala, zeigerWinkel } from "./Zaehlen.ts";

const props = defineProps<{
  /** Der Wert, auf den der Zeiger zeigt, in Impulsen je Sekunde. */
  wert: number;
  /** Der Endausschlag der Skala. */
  bereich: number;
  /** Was das Gerät misst, für die Beschriftung unter der Skala. */
  titel: string;
  /** Ein Satz für Bildschirmleser. */
  beschreibung: string;
}>();

const CX = 100;
const CY = 102;
const R = 70;
const punkt = (grad: number, radius: number) => {
  const w = (grad * Math.PI) / 180;
  return { x: CX - radius * Math.cos(w), y: CY - radius * Math.sin(w) };
};
const marken = computed(() => {
  const s = skala(props.bereich);
  const n = Math.round(props.bereich / s.klein);
  const proGross = Math.round(s.gross / s.klein);
  return Array.from({ length: n + 1 }, (_, i) => {
    const grad = (i / n) * 180;
    const gross = i % proGross === 0;
    const mittel = !gross && proGross % 2 === 0 && i % (proGross / 2) === 0;
    const aussen = punkt(grad, R);
    const innen = punkt(grad, R - (gross ? 12 : mittel ? 9 : 6));
    const text = gross ? punkt(grad, R + 16) : undefined;
    const zahl = String(Math.round(i * s.klein * 100) / 100).replace(".", ",");
    return { grad, gross, aussen, innen, text, zahl };
  });
});
const spitze = computed(() => punkt(zeigerWinkel(props.wert, props.bereich), R - 3));
</script>

<template>
  <figure class="zeiger">
    <svg viewBox="0 0 200 146" role="img" :aria-label="beschreibung">
      <path :d="`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`" class="bogen" />
      <g v-for="m in marken" :key="m.grad">
        <line :x1="m.aussen.x" :y1="m.aussen.y" :x2="m.innen.x" :y2="m.innen.y" :class="m.gross ? 'gross' : 'klein'" />
        <text
          v-if="m.text"
          :x="m.grad === 0 ? 3 : m.grad === 180 ? 197 : m.text.x"
          :y="m.text.y + 5"
          :text-anchor="m.grad === 0 ? 'start' : m.grad === 180 ? 'end' : 'middle'"
          class="zahl"
        >
          {{ m.zahl }}
        </text>
      </g>
      <line :x1="CX" :y1="CY" :x2="spitze.x" :y2="spitze.y" class="nadel" />
      <circle :cx="CX" :cy="CY" r="5" class="nabe" />
      <text :x="CX" :y="CY + 38" text-anchor="middle" class="titel">{{ titel }}</text>
    </svg>
  </figure>
</template>

<style scoped>
.zeiger {
  margin: 0;
}
svg {
  width: 100%;
  max-width: 20rem;
  height: auto;
  display: block;
}
.bogen {
  fill: none;
  stroke: var(--page-text);
  stroke-width: 2;
}
.gross {
  stroke: var(--page-text);
  stroke-width: 2.4;
}
.klein {
  stroke: var(--page-text);
  stroke-width: 1;
}
.zahl,
.titel {
  font-size: 16px;
  fill: var(--page-text);
}
.nadel {
  stroke: var(--page-text);
  stroke-width: 3;
  stroke-linecap: round;
}
.nabe {
  fill: var(--page-text);
}
</style>
