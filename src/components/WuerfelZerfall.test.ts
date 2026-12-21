import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { TAKT_MS } from "./Zerfall.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./WuerfelZerfall" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: W } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(W, props));
};

test("die Anzeige rendert auf dem Server: 100 Würfel liegen bereit, noch nichts geworfen", async () => {
  const html = await render({ name: "100 Würfel zerfallen", zeigen: ["haelfte"] });
  expect(html).toContain("100 Würfel liegen bereit");
  expect(html).toContain("Werfen");
  expect(html).toContain("Neuer Versuch");
  expect(html).toContain("Hälfte");
  // zehn mal zehn Plätze
  expect(html.match(/class="wuerfel ruhend"/g)?.length).toBe(100);
});

test("stellbar bestimmt die Regler", async () => {
  const mit = await render({ name: "Würfel", stellbar: ["n0", "seiten"] });
  expect(mit).toContain("Anzahl der Würfel");
  expect(mit).toContain("12 Seiten");
  const ohne = await render({ name: "Würfel" });
  expect(ohne).not.toContain("Würfelart");
});

test("Echtzeit: die Zeit eines Wurfs kommt von der Uhr und die Dauer ist TAKT_MS", () => {
  const dateien = import.meta.glob("./WuerfelZerfall.vue", { query: "?raw", import: "default", eager: true }) as Record<
    string,
    string
  >;
  const quelle = Object.values(dateien)[0] as string;
  expect(quelle).toContain("performance.now()");
  expect(quelle).toContain("TAKT_MS");
  expect(quelle).toContain("prefers-reduced-motion");
  expect(TAKT_MS).toBe(2000);
});
