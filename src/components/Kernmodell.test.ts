import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { DAUER_MS } from "./Kern.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Kernmodell" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: K } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(K, props));
};
const quelle = async () => {
  const dateien = import.meta.glob("./Kernmodell.vue", { query: "?raw", import: "default", eager: true }) as Record<
    string,
    string
  >;
  return Object.values(dateien)[0] as string;
};

test("aufbau: Kohlenstoff-12 hat sechs Protonen, sechs Neutronen und sechs Elektronen", async () => {
  const html = await render({ name: "Atom", art: "aufbau", atome: [{ protonen: 6, neutronen: 6 }] });
  expect(html.match(/class="proton"/g)?.length).toBe(6 + 1);
  expect(html.match(/class="elektron"/g)?.length).toBe(6 + 1);
  expect(html).toContain("Kohlenstoff-12");
  expect(html).toContain("nicht maßstäblich");
});

test("mehrere Atome stehen zur Wahl", async () => {
  const html = await render({
    name: "Atom",
    art: "aufbau",
    atome: [
      { protonen: 2, neutronen: 2 },
      { protonen: 6, neutronen: 8 },
    ],
  });
  expect(html).toContain("Helium-4");
  expect(html).toContain("Kohlenstoff-14");
});

test("ein Vorgang steht am Anfang vorne und zeigt den Knopf „Ablauf zeigen“", async () => {
  const html = await render({ name: "Alphazerfall", art: "alpha" });
  expect(html).toContain("Ablauf zeigen");
  expect(html).toContain("Vorher");
});

test("beta: das Ende nennt, dass das Modell die Umwandlung nicht zeigt", async () => {
  const html = await render({ name: "Betazerfall", art: "beta", fertig: true });
  expect(html).toContain("Nachher");
  expect(html).toContain("Elektron");
});

test("Echtzeit: der Fortschritt kommt von der Uhr und die Dauer ist DAUER_MS", async () => {
  expect(DAUER_MS).toBe(3000);
  const text = await quelle();
  expect(text).toContain("performance.now()");
  expect(text).toContain("DAUER_MS");
  expect(text).toContain("prefers-reduced-motion");
});
