import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const click = (name) => p.getByRole("button", { name, exact: true }).click();
p.setDefaultTimeout(20000);
try {
  await p.goto(process.env.LOCAL || "http://127.0.0.1:4519");
  await click("Partitura");
  await click("Importar partitura");
  await p.getByText("Digitalizar com Audiveris local").click();
  await p.getByLabel("Digitalizar partitura").setInputFiles(process.env.SCAN);
  const field = p.getByLabel("Revisar MusicXML");
  await p
    .locator(".library")
    .getByText(/parte\(s\)|Não foi possível/)
    .waitFor({ timeout: 180000 });
  console.log(await p.locator(".library").innerText());
  const xml = await field.inputValue();
  await field.fill("<broken>");
  assert.ok(await p.getByText("Associar após revisão").isDisabled());
  await field.fill(xml.replace(/<part-name>[^<]*/, "<part-name>Revisão"));
  const download = p.waitForEvent("download");
  await click("Baixar MusicXML");
  const file = await download;
  await click("Associar após revisão");
  await p.locator(".sheet svg").first().waitFor();
  await p.goto(process.env.URL || "http://127.0.0.1:4390/entrenotas/");
  await click("Partitura");
  await click("Importar partitura");
  assert.equal(await p.getByLabel("Digitalizar partitura").count(), 0);
  await p.getByLabel("Selecionar partitura").setInputFiles(await file.path());
  await p.locator(".sheet svg").first().waitFor();
  console.log("Revisão e importação no Pages OK");
} finally {
  await b.close();
}
