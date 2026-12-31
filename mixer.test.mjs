import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.locator('input[accept*=".mp3"]').setInputFiles(process.env.MP);
  await p.locator(".trackSettings").waitFor({timeout:180000});
  await p.getByRole("button",{name:"Ferramentas"}).click();
  await p.locator(".mixer summary").click({ timeout: 120000 });
  await p
    .getByLabel("Pistas ZIP")
    .setInputFiles({
      name: "inválido.zip",
      mimeType: "application/zip",
      buffer: Buffer.from("x"),
    });
  await p.getByText(/ZIP inválido/).waitFor();
  await p.getByLabel("Pistas ZIP").setInputFiles(process.env.PACK);
  await p.getByText("Baixar pistas").waitFor();
  assert.equal(await p.locator(".mixRow").count(), 4);
  await p.getByText("Ativar mixagem").click();
  await p.getByLabel("Solo Voz").click();
  await p.locator(".play").click();
  await p.waitForTimeout(700);
  await p.getByText("Ouvir original", { exact: true }).click();
  assert.ok(+(await p.locator(".wave input").inputValue()) > 0.2);
  assert.deepEqual(errors, []);
  console.log("Pacote com 4 pistas OK");
} finally {
  await browser.close();
}
