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
  await click("Ferramentas");
  const panel = p.locator("details").filter({ hasText: "Revisar evento" });
  const open = async () => {
    if (!(await panel.evaluate((el) => el.open)))
      await panel.locator("summary").click();
  };
  await open();
  await p.getByLabel("Notas (C4").fill("=D7");
  await p.getByLabel("Início em segundos").fill("11");
  await click("Aplicar correção");
  await panel.getByText(/Corrigido/).waitFor();
  assert.equal(await p.locator(".chord strong").textContent(), "D7");
  await click("Minha biblioteca");
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.reload();
  await click("Minha biblioteca");
  await p.locator(".library .item").last().click();
  await click("Ferramentas");
  await panel.getByText(/Corrigido/).waitFor();
  assert.equal(await p.locator(".chord strong").textContent(), "D7");
  await open();
  await click("Restaurar evento");
  assert.notEqual(await p.locator(".chord strong").textContent(), "D7");
  assert.deepEqual(errors, []);
  console.log("Correções persistidas e restauradas");
} finally {
  await b.close();
}
