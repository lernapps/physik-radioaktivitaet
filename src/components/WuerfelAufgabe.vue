<script setup lang="ts">
// Aufgaben auf der Zerfallskurve. Die Logik steht in WuerfelAufgabe.ts. Die Komponente ist nur die Eingabe der Aufgabe:
// sie zeigt die Kurven und sendet die Antwort mit `answer`; „Prüfen“, die Rückmeldung und „Neue Aufgabe“ kommen vom
// Explainer. Nach einer richtigen Antwort zeigt die Kurve die Lösung: bei der Prognose in Echtzeit den nächsten Wurf
// (2 s), sonst die Hälfte des Startwerts. Nach einer falschen Antwort bleibt die Kurve, wie sie ist.
import { computed, onBeforeUnmount, onMounted, ref, watch, useId } from "vue";
import Kurve from "./Kurve.vue";
import { VORAUS, check, generate } from "./WuerfelAufgabe.ts";
import type { Answer } from "./WuerfelAufgabe.ts";
import { TAKT_MS, versuch } from "./Zerfall.ts";
import type { Kurve as KurveDaten } from "./Zerfall.ts";
import { lesen, zahl } from "./Zufall.ts";

// jede Gruppe von Auswahlknöpfen hat einen Namen je Komponente, damit mehrere Aufgaben auf einer Seite sich nicht stören
const gruppe = useId();
const props = defineProps<{
  /** Die Art der Aufgabe. */
  art: "prognose" | "ablesen" | "vergleich" | "fehler";
  /** Die Frage über den Kurven. */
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
    gezeigt.value = 0;
    if (uhr !== undefined) clearInterval(uhr);
  },
);

const richtig = computed(() => props.checked && wahl.value !== undefined && check(task.value, wahl.value));

// Prognose: nach einer richtigen Antwort fällt der nächste Wurf in Echtzeit, dann bleibt er stehen
const gezeigt = ref(0);
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhig = false;
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(() => {
  if (uhr !== undefined) clearInterval(uhr);
});
watch(richtig, (ja) => {
  if (!ja || task.value.art !== "prognose") return;
  if (ruhig) {
    gezeigt.value = VORAUS;
    return;
  }
  // ein Wurf je Takt von 2 s, nach der Uhr
  uhr = setInterval(() => {
    gezeigt.value += 1;
    if (gezeigt.value >= VORAUS && uhr !== undefined) clearInterval(uhr);
  }, TAKT_MS);
});
const spaeter = computed(() => {
  const d = task.value.daten;
  const v = versuch(Number(props.seed) * 7919 + 13, Number(d["n0"]), Number(d["seiten"]), Number(d["k"]) + VORAUS);
  return v.uebrig.slice(Number(d["k"]) + 1);
});

const kurven = computed<KurveDaten[]>(() =>
  task.value.kurven.map((k) => {
    const daten: KurveDaten = { ...k };
    if (task.value.art === "prognose" && gezeigt.value > 0) {
      daten.punkte = [
        ...k.punkte,
        ...spaeter.value.slice(0, gezeigt.value).map((y, i) => ({ x: k.punkte.length + i, y })),
      ];
    }
    if (
      richtig.value &&
      (task.value.art === "ablesen" || task.value.art === "vergleich" || task.value.art === "fehler")
    ) {
      daten.linieY = (k.punkte[0]?.y ?? 0) / 2;
    }
    return daten;
  }),
);
// Für Bildschirmleser: die Werte der Kurve an den ganzen Zeitpunkten, und wo das Kreuz liegt
const beschreibung = (k: KurveDaten): string => {
  const werte = k.punkte
    .filter((p) => Number.isInteger(p.x))
    .map((p) => `bei ${p.x}: ${Math.round(p.y)}`)
    .join("; ");
  const kreuz = k.kreuz
    ? ` Ein Kreuz liegt bei ${zahl(k.kreuz.x, 1)} ${k.xEinheit} und ${Math.round(k.kreuz.y)} ${k.yEinheit}.`
    : "";
  return `${k.name}. Waagerecht: ${k.xEinheit}, senkrecht: ${k.yEinheit}. Werte der Kurve, gerundet: ${werte}.${kreuz}`;
};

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
const einheit = computed(() => (task.value.einheit ? task.value.einheit : ""));
</script>

<template>
  <div class="wuerfel-aufgabe">
    <p>{{ frage }}</p>
    <Kurve v-for="(k, i) in kurven" :key="i" :kurve="k" :beschreibung="beschreibung(k)" />
    <p v-if="art === 'prognose' && richtig && gezeigt < VORAUS" class="hinweis" aria-live="polite">
      Die Würfel werden geworfen: {{ gezeigt }} von {{ VORAUS }} Würfen.
    </p>
    <p v-else-if="art === 'prognose' && gezeigt >= VORAUS" class="hinweis" aria-live="polite">
      In diesem Versuch bleiben nach {{ VORAUS }} weiteren Würfen {{ spaeter[VORAUS - 1] }} Würfel übrig. Der Zufall
      weicht vom Mittel ab.
    </p>
    <fieldset v-if="task.eingabe === 'wahl'" class="wahl">
      <legend>Deine Antwort</legend>
      <label v-for="o in task.optionen" :key="o.wert">
        <input type="radio" :name="gruppe + '-wuerfel-wahl'" :checked="wahl === o.wert" @change="auswahl(o.wert)" />
        <span>{{ o.text }}</span>
      </label>
    </fieldset>
    <label v-else class="zahl">
      <span>Deine Antwort{{ einheit ? ` (Einheit: ${einheit})` : "" }}</span>
      <input type="text" inputmode="decimal" autocomplete="off" :value="text" @input="eingabe" />
    </label>
  </div>
</template>

<style scoped>
.wuerfel-aufgabe {
  display: grid;
  gap: 0.75rem;
}
.hinweis {
  margin: 0;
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
