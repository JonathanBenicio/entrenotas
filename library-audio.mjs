import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await browser.newPage();
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const open = () => click("Minha biblioteca");
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.locator('input[accept*=".mp3"]').setInputFiles(process.env.MP);
  await p.locator(".trackSettings").waitFor({ timeout: 180000 });
  await p.locator(".wave").click();
  const pos = () => p.locator(".wave input").inputValue();
  const t = await pos();
  await open();
  await p.locator(".library input[type=checkbox]").check();
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.reload();
  await open();
  await p.locator(".library .item").last().click();
  await p.locator(".trackSettings select").first().waitFor();
  assert.equal(await pos(), t);
  assert.equal(await p.locator(".trackSettings select").count(), 2);
  await open();
  await p.locator(".library input[type=checkbox]").uncheck();
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.reload();
  await open();
  await p.locator(".library .item").last().click();
  await p.getByText(/Sem áudio/).waitFor();
  await open();
  await p
    .locator(".library input[accept='audio/*']")
    .setInputFiles(process.env.MP);
  await p.locator(".overlay").waitFor({ state: "hidden" });
  await p.locator(".play").click();
  await p.waitForTimeout(1200);
  assert(+(await pos()) > +t);
  console.log("Com áudio, sem áudio, reassociação e reprodução OK");
} finally {
  await browser.close();
}
