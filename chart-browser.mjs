import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(6000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await click("Cifra");
  await click("Editar cifra");
  const content =
    "{title: Estudo de teste}\n{artist: EntreNotas}\n{key: D}\nD/F#\n[Am7]texto\n{extra: teste}";
  await p.locator('input[accept*=".cho"]').setInputFiles({
    name: "teste.cho",
    mimeType: "text/plain",
    buffer: Buffer.from(content),
  });
  await p.getByText(/2 acordes/).waitFor();
  await p.getByLabel("Referência HTTPS").fill("javascript:test");
  await click("Aplicar ao estudo");
  await p.getByRole("alert").waitFor();
  await p.getByLabel("Referência HTTPS").fill("https://example.org/");
  await click("Aplicar ao estudo");
  assert.equal(await p.locator(".chartLines button").count(), 2);
  await p.locator(".chartLines button").first().click();
  assert.equal(await p.locator(".chord strong").textContent(), "D/F#");
  await p.getByLabel("Capotraste").selectOption("2");
  assert.equal(
    await p.locator(".chartLines button").first().textContent(),
    "C/E",
  );
  await p.locator(".chartLines button").first().click();
  assert.equal(await p.locator(".chord strong").textContent(), "D/F#");
  await p.getByLabel("Semitons").selectOption("2");
  await p.locator(".chartLines button").first().click();
  assert.equal(await p.locator(".chord strong").textContent(), "E/G#");
  await click("Tom original");
  await click("Editar cifra");
  await p.getByLabel("Texto da cifra").fill("C");
  await click("Restaurar texto original");
  assert.equal(await p.getByLabel("Texto da cifra").inputValue(), content);
  await click("Aplicar ao estudo");
  await click("Minha biblioteca");
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.reload();
  await click("Minha biblioteca");
  await p.locator(".library .item").last().click();
  await p.locator(".chartLines button").first().waitFor();
  assert.equal(await p.locator(".chartLines button").count(), 2);
  assert.deepEqual(errors, []);
  console.log(
    "Editor, TXT/ChordPro, referência, restauração e persistência OK",
  );
} finally {
  await b.close();
}
