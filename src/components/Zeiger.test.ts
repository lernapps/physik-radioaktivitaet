import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Zeiger" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: Z } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(Z, props));
};

test("das Zeigerinstrument zeigt Skala und Zeiger, keine Digitalanzeige", async () => {
  const html = await render({ wert: 1.5, bereich: 3, titel: "Impulse je Sekunde", beschreibung: "Messer" });
  expect(html).toContain("<svg");
  expect(html).toContain('class="nadel"');
  expect(html).toContain("Impulse je Sekunde");
  // Zahlen der Skala 0 bis 3, der Wert 1,5 steht nicht als Text da
  expect(html).toContain(">3<");
  expect(html).not.toContain("1,5");
});

test("der Zeiger steht bei der Hälfte des Bereichs senkrecht", async () => {
  const html = await render({ wert: 15, bereich: 30, titel: "t", beschreibung: "b" });
  expect(html).toMatch(/x2="100"/);
});
