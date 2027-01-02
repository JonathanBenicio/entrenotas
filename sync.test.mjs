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
  const chords = ["C", "Dm", "Em", "F", "G", "Am", "G", "C"];
  await p.getByLabel("Texto da cifra").fill(chords.join(" "));
  await click("Aplicar ao estudo");
  await p.getByText("Sincronizar cifra", { exact: true }).click();
  const slider = p.locator(".wave input");
  const seek = (t) => slider.fill(String(t));
  const verify = async (i) => {
    assert.equal(
      await p.locator(".chartLines [aria-current=true]").textContent(),
      chords[i],
    );
    assert.equal(await p.locator(".chord strong").textContent(), chords[i]);
  };
  const options = p.getByLabel("Acorde a marcar");
  await options.selectOption("2");
  await seek(4);
  await click("Marcar agora");
  await options.selectOption("1");
  await seek(5);
  await click("Marcar agora");
  await p.getByText(/Mantenha as marcações/).waitFor();
  await options.selectOption("2");
  await click("Limpar marca");
  await options.selectOption("0");
  await seek(0.05);
  await click("Marcar agora");
  await click("Sugerir tempos (DTW)");
  await p.getByText(/Δ -50 ms/).waitFor();
  await click("Preencher lacunas");
  assert.ok(!(await options.textContent()).includes("sem marca"));
  assert.ok((await options.textContent()).includes("0.05 s"));
  await click("Desfazer alinhamento");
  assert.equal((await options.textContent()).split("sem marca").length, 8);
  await options.selectOption("0");
  for (let i = 0; i < 8; i++) {
    await seek(i * 2);
    await click("Marcar agora");
    await verify(i);
  }
  await click("+50 ms");
  await seek(14);
  await verify(6);
  await p.getByText("Repetir A–B").click();
  await seek(4);
  await click("Marcar A");
  await seek(5);
  await click("Marcar B");
  for (const rate of ["0.75x", "1x"]) {
    await p.locator(".tools select").selectOption(rate);
    await click("Reproduzir");
    await p.waitForTimeout(1600);
    await click("Pausar");
    assert.ok(
      +(await slider.inputValue()) >= 4 && +(await slider.inputValue()) < 5,
    );
    await verify(2);
  }
  await click("Minha biblioteca");
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.reload();
  await click("Minha biblioteca");
  await p.locator(".library .item").last().click();
  await p.getByText("Repetição ativa").waitFor({ state: "attached" });
  await seek(14.06);
  await verify(7);
  assert.deepEqual(errors, []);
  console.log("Sincronização OK");
} finally {
  await b.close();
}
