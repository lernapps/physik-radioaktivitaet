<script setup lang="ts">
// Das Kernmodell: Protonen und Neutronen als Kugeln. `aufbau` zeigt ein Atom mit Kern und Hülle. Die anderen Arten
// spielen einen Vorgang in Echtzeit ab (3 s) und lassen das Ergebnis stehen, bis Lernende „Zurück zum Anfang“
// drücken: Alpha-, Beta- und Gammazerfall, Spaltung, Fusion. Unter `prefers-reduced-motion` springt „Ablauf zeigen“
// zum Ergebnis. Das Modell ist vereinfacht: Es zeigt Teilchenzahlen und wohin sie gehen, nicht Kräfte, und beim
// Betazerfall nicht, wie das Neutron zum Proton wird. Die Rechnung steht in Kern.ts.
//
// Beispiel: { name: "Alphazerfall", art: alpha }, { name: "Kohlenstoff", art: aufbau, atome: [{ protonen: 6, neutronen: 6 }] }
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import Kugelbild from "./Kugelbild.vue";
import { DAUER_MS, ELEMENTE, atomBild as atomZeichnung, nuklidKurz, nuklidName, szene } from "./Kern.ts";

// jede Gruppe von Auswahlknöpfen hat einen Namen je Komponente, damit mehrere Aufgaben auf einer Seite sich nicht stören
const gruppe = useId();
const props = defineProps<{
  /** Was das Bild zeigt, für Bildschirmleser. */
  name: string;
  /** Was das Modell zeigt. */
  art: "aufbau" | "alpha" | "beta" | "gamma" | "spaltung" | "fusion";
  /** Bei `aufbau`: die Atome zur Wahl, mit Zahl der Protonen und Neutronen. */
  atome?: { protonen: number; neutronen: number }[];
  /** Der Ablauf steht am Ende, wenn die Seite lädt. */
  fertig?: boolean;
}>();

const wahl = ref(0);
const atom = computed(() => props.atome?.[wahl.value] ?? { protonen: 6, neutronen: 6 });

// Echtzeit: `t` ist der Fortschritt von 0 bis 1 und kommt von der Uhr, nicht vom Zählen der Bilder
const t = ref(props.fertig ? 1 : 0);
const laeuft = ref(false);
let uhr: ReturnType<typeof setInterval> | undefined;
let ruhig = false;
function stopp(): void {
  if (uhr !== undefined) clearInterval(uhr);
  uhr = undefined;
  laeuft.value = false;
}
function los(): void {
  stopp();
  if (ruhig) {
    t.value = 1;
    return;
  }
  t.value = 0;
  laeuft.value = true;
  const start = performance.now();
  uhr = setInterval(() => {
    t.value = Math.min(1, (performance.now() - start) / DAUER_MS);
    if (t.value >= 1) stopp();
  }, 30);
}
function zurueck(): void {
  stopp();
  t.value = 0;
}
onMounted(() => {
  ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
});
onBeforeUnmount(stopp);

// Das Atom: Kern in der Mitte, Elektronen auf Schalen (2, dann bis 8)
const atomBild = computed(() => atomZeichnung(atom.value.protonen, atom.value.neutronen, { x: 150, y: 96 }));
const aufbauText = computed(
  () =>
    `${nuklidName(atom.value.protonen, atom.value.neutronen)} (${nuklidKurz(atom.value.protonen, atom.value.neutronen)}): Der Kern hat ${atom.value.protonen} Protonen und ${atom.value.neutronen} Neutronen, die Hülle ${atom.value.protonen} Elektronen. Das Bild ist nicht maßstäblich: In Wirklichkeit ist die Hülle etwa 10 000-mal weiter als der Kern.`,
);
const vorgang = computed(() => (props.art === "aufbau" ? undefined : szene(props.art, t.value)));
const symbol = (p: number) => ELEMENTE[p]?.symbol ?? "?";
</script>

<template>
  <div class="kernmodell">
    <template v-if="art === 'aufbau'">
      <fieldset v-if="(atome?.length ?? 0) > 1">
        <legend>Atom</legend>
        <label v-for="(a, i) in atome" :key="i">
          <input v-model.number="wahl" type="radio" :name="gruppe + '-km-atom'" :value="i" />
          <span>{{ nuklidName(a.protonen, a.neutronen) }}</span>
        </label>
      </fieldset>
      <Kugelbild
        :kugeln="atomBild.kugeln"
        :ringe="atomBild.ringe"
        :breite="300"
        :hoehe="192"
        :beschreibung="`${name}. ${aufbauText}`"
        legende
      />
      <p class="text" aria-live="polite">{{ aufbauText }}</p>
      <p class="zahl">Symbol: {{ symbol(atom.protonen) }}</p>
    </template>
    <template v-else-if="vorgang">
      <Kugelbild
        :kugeln="vorgang.kugeln"
        v-bind="{
          ...(vorgang.hulle ? { hulle: vorgang.hulle } : {}),
          ...(vorgang.welle ? { welle: vorgang.welle } : {}),
        }"
        :breite="300"
        :hoehe="170"
        :beschreibung="`${name}. ${vorgang.text}`"
        legende
      />
      <p class="text" aria-live="polite">{{ vorgang.text }}</p>
      <div class="knoepfe">
        <button type="button" :disabled="laeuft" @click="los">
          {{ t >= 1 ? "Noch einmal ablaufen" : "Ablauf zeigen" }}
        </button>
        <button type="button" :disabled="t === 0 && !laeuft" @click="zurueck">Zurück zum Anfang</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.kernmodell {
  display: grid;
  gap: 0.5rem;
}
.text,
.zahl {
  margin: 0;
}
fieldset {
  border: 1px solid var(--page-border);
  border-radius: 0.25rem;
  padding: 0.25rem 0.75rem 0.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
}
fieldset label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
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
</style>
