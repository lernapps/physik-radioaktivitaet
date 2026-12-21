import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { expect, test } from "vite-plus/test";
import { haufen } from "./Kern.ts";

// vp check kennt keine .vue-Dateien: die Komponente wird über einen berechneten Pfad geladen
const datei = "./Kugelbild" + ".vue";
const render = async (props: Record<string, unknown>) => {
  const { default: K } = await import(/* @vite-ignore */ datei);
  return renderToString(createSSRApp(K, props));
};

test("Protonen sind gefüllt mit Pluszeichen, Neutronen offen, Elektronen kleine Ringe", async () => {
  const kugeln = [...haufen(2, 3), { x: 50, y: 50, art: "e" as const }];
  const html = await render({ kugeln, breite: 200, hoehe: 200, beschreibung: "Atom" });
  expect(html.match(/class="proton"/g)?.length).toBe(2);
  expect(html.match(/class="neutron"/g)?.length).toBe(3);
  expect(html.match(/class="elektron"/g)?.length).toBe(1);
  expect(html).toContain('aria-label="Atom"');
});

test("die Legende steht nur auf Verlangen und nennt nur, was im Bild vorkommt", async () => {
  const kugeln = [
    { x: 5, y: 5, art: "p" as const },
    { x: 20, y: 5, art: "n" as const },
  ];
  const mit = await render({ kugeln, breite: 100, hoehe: 100, beschreibung: "x", legende: true });
  expect(mit).toContain("Proton");
  expect(mit).toContain("Neutron");
  expect(mit).not.toContain("Elektron");
  const ohne = await render({ kugeln, breite: 100, hoehe: 100, beschreibung: "x" });
  expect(ohne).not.toContain("Neutron<");
});

test("ein angeregter Kern hat einen gestrichelten dicken Rahmen, eine Welle erscheint als Linie", async () => {
  const html = await render({
    kugeln: [],
    breite: 100,
    hoehe: 100,
    beschreibung: "x",
    hulle: { x: 50, y: 50, r: 30, angeregt: true },
    welle: { x: 60, y: 50, laenge: 40 },
  });
  expect(html).toContain("hulle angeregt");
  expect(html).toContain('class="welle"');
});
