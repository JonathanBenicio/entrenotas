import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await b.newPage();
p.setDefaultTimeout(8000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const open = () => click("Minha biblioteca");
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await open();
  await click("+ Marcar posição");
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    click("Exportar JSON sem áudio"),
  ]);
  await p.reload();
  await open();
  await p.locator(".library .item").last().click();
  assert.equal(await p.locator(".wave input").inputValue(), "11.45");
  await open();
  await p.getByText(/Ir para/).waitFor();
  p.on("dialog", (d) => d.accept());
  await click("Excluir Horizonte");
  await p.locator(".overlay").waitFor({ state: "hidden" });
  await open();
  await p.getByText("Nenhum estudo salvo neste navegador.").waitFor();
  await p.locator('input[accept=".json"]').setInputFiles(await file.path());
  await p.locator(".overlay").waitFor({ state: "hidden" });
  await open();
  await p.getByText(/Ir para/).waitFor();
  await p.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await click("Salvar estudo");
  await p.getByText(/Confira o espaço/).waitFor();
  assert.deepEqual(errors, []);
  console.log("Armazenamento, posição, marcadores, remoção, backup e cota OK");
} finally {
  await b.close();
}
