import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { FENSTER } from "./Zaehlen.ts";
import { zaehlrate } from "./Zaehlen.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Zaehlrohr" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Z } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Z, props));
};
const quelle = async () => {
  const dateien = import.meta.glob("./Zaehlrohr.vue", { query: "?raw", import: "default", eager: true }) as Record<
    string,
    string
  >;
  return Object.values(dateien)[0] as string;
};

test("der Versuch rendert auf dem Server mit Zeiger, Streifen und Reglern", async () => {
  const html = await render({ name: "Messung", quellen: ["gamma"], stellbar: ["schirm", "abstand", "bereich"] });
  expect(html).toContain("Zählratenmesser");
  expect(html).toContain("Aluminium 3 mm");
  expect(html).toContain("Abstand Quelle–Zählrohr: 4 cm");
  expect(html).toContain("Messbereich");
  expect(html).not.toContain("Probe</legend>");
});

test("mit mehreren Proben und ohne Namen heißen sie Probe 1 und Probe 2", async () => {
  const html = await render({ name: "Messung", quellen: ["alpha", "beta"], verdeckt: true, stellbar: ["quelle"] });
  expect(html).toContain("Probe 1");
  expect(html).toContain("Probe 2");
  expect(html).not.toContain("Alpha-Strahler");
  const mit = await render({ name: "Messung", quellen: ["alpha", "beta"], stellbar: ["quelle"] });
  expect(mit).toContain("Alpha-Strahler");
});

test("der Zeiger zeigt am Anfang den Mittelwert: Zählrate der Probe und Nullrate", async () => {
  const html = await render({ name: "Messung", quellen: ["keine"], bereich: 3 });
  // ohne Quelle liegt der Mittelwert bei der Nullrate und der Zeiger nicht am Anschlag
  expect(zaehlrate("keine", "ohne", 4)).toBeLessThan(1);
  expect(html).not.toContain("Der Zeiger steht am Anschlag");
});

test("Echtzeit: das Fenster kommt von der Uhr, 0,1 s je Fenster", async () => {
  expect(FENSTER).toBe(0.1);
  const text = await quelle();
  expect(text).toContain("performance.now()");
  expect(text).toContain("prefers-reduced-motion");
});
