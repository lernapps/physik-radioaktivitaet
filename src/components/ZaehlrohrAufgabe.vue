<script setup lang="ts">
// Aufgaben mit dem Zählrohr. Die Logik steht in ZaehlrohrAufgabe.ts. Die Komponente ist nur die Eingabe der Aufgabe:
// sie zeigt Versuch oder Zeigerinstrumente und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue
// Aufgabe“ kommen vom Explainer. Die Geräte zeigen Zeiger und Skala, keine Zahl; nach „Prüfen“ zeigt die Komponente
// nichts, was die Lösung verrät.
import { computed, ref, watch, useId } from "vue";
import Zaehlrohr from "./Zaehlrohr.vue";
import Zeiger from "./Zeiger.vue";
import { generate } from "./ZaehlrohrAufgabe.ts";
import type { Answer } from "./ZaehlrohrAufgabe.ts";
import { lesen, zahl } from "./Zufall.ts";

// jede Gruppe von Auswahlknöpfen hat einen Namen je Komponente, damit mehrere Aufgaben auf einer Seite sich nicht stören
const gruppe = useId();
const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "quelle" | "messreihe" | "netto" | "abstand";
  /** Die Frage über dem Aufbau. */
  frage: string;
  /** Die Nummer der Aufgabe, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const wahl = ref<Answer | undefined>(undefined);
const text = ref("");
watch(
  () => props.seed,
  () => {
    wahl.value = undefined;
    text.value = "";
  },
);
const auswahl = (a: string) => {
  wahl.value = a;
  emit("answer", a);
};
function eingabe(e: Event): void {
  text.value = (e.target as HTMLInputElement).value;
  const n = lesen(text.value);
  wahl.value = text.value.trim() === "" || Number.isNaN(n) ? undefined : n;
  emit("answer", wahl.value);
}

// Der Aufbau mit den Abständen: Quelle links, Zählrohr im ersten Abstand, gestrichelt im zweiten
const X0 = 34;
const PRO_CM = 20;
const xAufbau = (d: number) => X0 + d * PRO_CM;
</script>

<template>
  <div class="zaehlrohr-aufgabe">
    <p>{{ frage }}</p>

    <Zaehlrohr
      v-if="task.art === 'quelle' && task.strahlung"
      name="Eine unbekannte Probe wird gemessen"
      :quellen="[task.strahlung]"
      verdeckt
      :stellbar="['schirm', 'abstand', 'bereich']"
      :abstand="4"
      :bereich="30"
      :staerke="task.staerke"
      :seed="seed"
    />

    <div v-else class="geraete">
      <figure v-for="a in task.anzeigen" :key="a.titel" class="geraet">
        <figcaption>{{ a.titel }}</figcaption>
        <Zeiger
          :wert="a.wert"
          :bereich="a.bereich"
          titel="Impulse je Sekunde"
          :beschreibung="`Zählratenmesser, Endausschlag ${a.bereich} Impulse je Sekunde, ${a.titel}. Der Zeiger steht bei etwa ${zahl(a.wert, 1)}.`"
        />
      </figure>
    </div>

    <svg
      v-if="task.art === 'abstand' && task.aufbau"
      viewBox="0 0 320 96"
      role="img"
      :aria-label="`Aufbau mit der Quelle links bei 0 cm, dem Zählrohr im ersten Abstand bei ${task.aufbau.d1} cm und gestrichelt im zweiten Abstand bei ${task.aufbau.d2} cm, mit Lineal in Zentimetern`"
      class="aufbau"
    >
      <line :x1="X0" :x2="X0 + 12 * PRO_CM" y1="76" y2="76" class="achse" />
      <g v-for="c in 13" :key="c">
        <line :x1="xAufbau(c - 1)" :x2="xAufbau(c - 1)" :y1="(c - 1) % 2 ? 74 : 72" y2="80" class="achse" />
        <text v-if="(c - 1) % 2 === 0" :x="xAufbau(c - 1)" y="94" text-anchor="middle" class="skala">{{ c - 1 }}</text>
      </g>
      <text x="2" y="94" text-anchor="start" class="skala">cm</text>
      <circle :cx="X0" cy="46" r="9" class="quelle" />
      <text x="2" y="22" class="skala">Quelle</text>
      <!-- das Fenster des Rohrs (linke Kante) steht genau über dem Abstand, wie im Versuch -->
      <rect :x="xAufbau(task.aufbau.d1)" y="32" width="26" height="28" rx="8" class="rohr" />
      <line :x1="xAufbau(task.aufbau.d1)" :x2="xAufbau(task.aufbau.d1)" y1="60" y2="76" class="achse" />
      <text :x="xAufbau(task.aufbau.d1) + 13" y="51" text-anchor="middle" class="skala">1</text>
      <template v-if="task.aufbau.d2">
        <rect :x="xAufbau(task.aufbau.d2)" y="32" width="26" height="28" rx="8" class="rohr gestrichelt" />
        <line :x1="xAufbau(task.aufbau.d2)" :x2="xAufbau(task.aufbau.d2)" y1="60" y2="76" class="achse" />
        <text :x="xAufbau(task.aufbau.d2) + 13" y="51" text-anchor="middle" class="skala">2</text>
      </template>
    </svg>

    <fieldset v-if="task.eingabe === 'wahl'" class="wahl">
      <legend>Deine Antwort</legend>
      <label v-for="o in task.optionen" :key="o.wert">
        <input type="radio" :name="gruppe + '-zaehlrohr-wahl'" :checked="wahl === o.wert" @change="auswahl(o.wert)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <label v-else class="zahl">
      <span>Deine Antwort (Einheit: {{ task.einheit }})</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" @input="eingabe" />
    </label>
  </div>
</template>

<style scoped>
.zaehlrohr-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.geraete {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.5rem;
}
.geraet {
  margin: 0;
}
figcaption {
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}
.aufbau {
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
.gestrichelt {
  stroke-dasharray: 5 3;
}
.wahl {
  display: grid;
  gap: 0.25rem;
  border: 1px solid var(--page-border);
  border-radius: 0.25rem;
  padding: 0.5rem 0.75rem;
}
.wahl label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
}
.zahl {
  display: grid;
  gap: 0.25rem;
  max-width: 16rem;
}
.zahl input {
  min-height: 2.75rem;
}
</style>
