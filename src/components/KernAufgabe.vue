<script setup lang="ts">
// Aufgaben am Kernmodell. Die Logik steht in KernAufgabe.ts. Die Komponente ist nur die Eingabe der Aufgabe: sie zeigt
// Kästen mit Teilchenzahlen oder Atome aus Kugeln und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und
// „Neue Aufgabe“ kommen vom Explainer. Sie zeigt nach „Prüfen“ nichts, was die Lösung verrät.
import { computed, ref, watch, useId } from "vue";
import Kugelbild from "./Kugelbild.vue";
import { haufen } from "./Kern.ts";
import { generate } from "./KernAufgabe.ts";
import type { Answer, Kasten } from "./KernAufgabe.ts";
import { lesen } from "./Zufall.ts";

// jede Gruppe von Auswahlknöpfen hat einen Namen je Komponente, damit mehrere Aufgaben auf einer Seite sich nicht stören
const gruppe = useId();
const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "tochter" | "zerfallsart" | "element" | "bilanz";
  /** Die Frage über der Zeichnung. */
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

// Nur die Kerne, ohne Hülle: Das Element liest man an den Protonen ab, nicht an den Elektronen
const atome = computed(() =>
  task.value.atome.map((a) => ({
    ...a,
    bild: haufen(a.p, a.n).map((k) => ({ ...k, x: 50 + k.x, y: 50 + k.y })),
  })),
);
const zeilen = (k: Kasten): string[] => {
  const z: string[] = [];
  if (k.a !== undefined) z.push(`Massenzahl ${k.a}`);
  if (k.p !== undefined) z.push(`${k.p} Protonen`);
  if (k.n !== undefined) z.push(`${k.n} Neutronen`);
  if (k.zeile) z.push(k.zeile);
  return z;
};
const beschreibung = computed(
  () =>
    task.value.kaesten.map((k) => `${k.titel}: ${zeilen(k).join(", ")}`).join("; ") + `. Pfeil: ${task.value.pfeil}.`,
);
</script>

<template>
  <div class="kern-aufgabe">
    <p>{{ frage }}</p>

    <div v-if="task.art === 'element'" class="atome">
      <figure v-for="a in atome" :key="a.name" class="atom">
        <figcaption>Kern {{ a.name }}</figcaption>
        <Kugelbild
          :kugeln="a.bild"
          :breite="100"
          :hoehe="100"
          :beschreibung="`Kern ${a.name} aus Kugeln: ${a.p} Kugeln mit Pluszeichen und ${a.n} offene Kugeln.`"
        />
      </figure>
      <p class="legende">Kugel mit + ist ein Proton, offene Kugel ein Neutron.</p>
    </div>

    <ul v-else class="kaesten" :aria-label="beschreibung">
      <template v-for="(k, i) in task.kaesten" :key="i">
        <li class="kasten">
          <strong>{{ k.titel }}</strong>
          <span v-for="z in zeilen(k)" :key="z">{{ z }}</span>
        </li>
        <li v-if="i === 0" class="pfeil" aria-hidden="true">{{ task.pfeil }}</li>
      </template>
    </ul>

    <fieldset v-if="task.eingabe === 'wahl'" class="wahl">
      <legend>Deine Antwort</legend>
      <label v-for="o in task.optionen" :key="o.wert">
        <input type="radio" :name="gruppe + '-kern-wahl'" :checked="wahl === o.wert" @change="auswahl(o.wert)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <label v-else class="zahl">
      <span>Deine Antwort{{ task.einheit ? ` (Einheit: ${task.einheit})` : "" }}</span>
      <input type="text" inputmode="numeric" autocomplete="off" :value="text" @input="eingabe" />
    </label>
  </div>
</template>

<style scoped>
.kern-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.atome {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.5rem;
}
.atom {
  margin: 0;
}
figcaption {
  font-size: 0.9rem;
}
.legende {
  grid-column: 1 / -1;
  margin: 0;
  font-size: 0.9rem;
}
.kaesten {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: stretch;
}
.kasten {
  display: grid;
  gap: 0.15rem;
  border: 2px solid var(--page-text);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  min-width: 8rem;
}
.pfeil {
  flex-basis: 100%;
  margin: 0;
  font-weight: 700;
}
.pfeil::before {
  content: "↓ ";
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
