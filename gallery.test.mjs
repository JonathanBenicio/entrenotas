import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const b =
  process.env.ENGINE === "webkit"
    ? await webkit.launch({ executablePath: webkit.executablePath() })
    : await chromium.launch({
        executablePath: process.env.CHROME || "/usr/bin/chromium",
      });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (error) => errors.push(error.message));
p.setDefaultTimeout(20000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const gallery = () => click("Experimentar exemplo");
const width = async () =>
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.locator(".wave input").fill("6");
  await gallery();
  await width();
  if (process.env.SHOTS)
    await p.screenshot({ path: process.env.SHOTS + "/galeria72.png" });
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    click("Baixar Guitar Pro"),
  ]);
  assert.ok(download.suggestedFilename().endsWith(".gp5"));
  for (const [group, name, selector] of [
    ["Importar", "Áudio WAV", ".trackSettings"],
    ["Importar", "Digitalização", ".sheet svg"],
    ["Importar", "Guitar Pro", ".gpBars button"],
    ["Importar", "Partitura MusicXML", ".sheet svg"],
    ["Importar", "Partitura compactada", ".sheet svg"],
    ["Importar", "Cifra e capotraste", ".chartLines button"],
    ["Importar", "Arquivo MIDI", ".notes .active"],
    ["Praticar", "Repetição A–B", ".sync[open] .chartOptions"],
    ["Praticar", "Revisar notas", '[data-tool="review"][open]'],
    ["Praticar", "Sincronização", ".chart details[open]"],
    ["Praticar", "Professor com IA", ".teacher .answer"],
    ["Praticar", "Mapa CAGED", ".fretGrid"],
    ["Praticar", "Círculo das quintas", ".fifths"],
    ["Praticar", "Instrumentos", ".neck"],
    ["Praticar", "Professor musical", ".teacher .answer"],
    ["Praticar", "Mixagem", ".mixer[open]"],
    ["Organizar", "Identificação musical", ".trackSettings"],
    ["Organizar", "Estudo offline", ".notes"],
    ["Organizar", "Teoria e prática", ".notes"],
    ["Organizar", "Biblioteca e busca", ".sampleBar"],
  ]) {
    if (!(await p.locator(".gallery").isVisible())) await gallery();
    await p.locator(".galleryNav").getByText(group, { exact: true }).click();
    await p.locator(".startSample").getByText(name, { exact: true }).click();
    await p.locator(".sampleBar").getByText(name, { exact: true }).waitFor();
    await p.locator(selector).first().waitFor();
    if (name === "Arquivo MIDI")
      assert.equal(await p.locator(".notes .active").count(), 3);
    await width();
    console.log(name, "OK");
  }
  await click("Reiniciar");
  await click("Retomar estudo");
  assert.equal(await p.locator(".wave input").inputValue(), "6");
  assert.equal(await p.locator(".meta button").innerText(), "Horizonte");
  await click("Tablatura");
  await click("Testar tablatura");
  await p.locator(".gpBars button").first().waitFor();
  await click("Retomar estudo");
  assert.equal(await p.locator(".wave input").inputValue(), "6");
  assert.equal(
    await p
      .getByRole("button", { name: "Tablatura", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  assert.deepEqual(errors, []);
} finally {
  console.log(errors);
  await b.close();
}
