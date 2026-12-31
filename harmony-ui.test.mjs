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
  await p.getByText("Círculo das quintas", { exact: true }).click();
  assert.equal(await p.locator(".fifths button").count(), 12);
  await click("Explorar G maior");
  await p
    .locator(".harmonic")
    .getByText(/Relativa menor · Em/)
    .waitFor();
  await click("Voltar ao tom do estudo");
  const slider = p.locator(".wave input");
  await slider.fill("3");
  await p.getByText("Permanecem · C · E").waitFor();
  await click("G → A · +2 semitons");
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.getByText("Mapa do violão · CAGED").click();
  assert.equal(await p.locator(".fretGrid button").count(), 96);
  await p.getByLabel("Escala ou acorde").selectOption("Tétrade m7");
  await p.getByLabel("Forma maior").selectOption("E");
  await p.getByLabel("Intervalos", { exact: true }).check();
  await click("Corda 6, casa 8, C");
  assert.equal(await p.locator(".fretGrid [data-grip=true]").count(), 6);
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.deepEqual(errors, []);
  console.log("Círculo das quintas OK");
} finally {
  await b.close();
}
