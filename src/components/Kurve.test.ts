import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { glatteKurve } from "./Zerfall.ts";
import type { Kurve } from "./Zerfall.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Kurve" + ".vue";
const render = async (kurve: Kurve) => {
  const { default: K } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(K, { kurve, beschreibung: "Eine Kurve" }));
};
const basis: Kurve = {
  name: "Probe",
  punkte: glatteKurve(80, 3, 12),
  gezaehlt: false,
  xMax: 12,
  yMax: 80,
  xSchritt: 1,
  ySchritt: 20,
  xEinheit: "Tage",
  yEinheit: "Kerne",
  letzterWert: false,
};

test("die Kurve zeigt Skala, Achsentexte und Beschreibung", async () => {
  const html = await render(basis);
  expect(html).toContain("<svg");
  expect(html).toContain("Zeit in Tage");
  expect(html).toContain("Kerne");
  expect(html).toContain('aria-label="Eine Kurve"');
  expect(html).not.toContain('class="hilfe"');
});

test("Hilfslinie, Kreuz und Wert des letzten Punkts nur auf Verlangen", async () => {
  const html = await render({ ...basis, linieY: 40, kreuz: { x: 3, y: 40, name: "Mia" }, letzterWert: true });
  expect(html).toContain('class="hilfe"');
  expect(html).toContain("Mia");
  expect(html).toContain("fett");
});
