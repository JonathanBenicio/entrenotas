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
  await click("Editar cifra");
  const chords = ["C","Dm","Em","F","G","Am","G","C"];
  await p.getByLabel("Texto da cifra").fill(chords.join(" "));
  await click("Aplicar ao estudo");
  await p.getByText("Sincronizar cifra").click();
  const slider = p.locator(".wave input");
  const seek = t => slider.fill(String(t));
  const verify = async i => {
    assert.equal(await p.locator(".chartLines [aria-current=true]").textContent(),chords[i]);
    assert.equal(await p.locator(".chord strong").textContent(),chords[i]);
  };
  for(let i=0;i<8;i++){
    await seek(i*2);
    await click("Marcar agora");
    await verify(i);
  }
  await click("+50 ms");
  await seek(14);
  await verify(6);
  await p.getByText("Repetir trecho A–B").click();
  await seek(4);
  await click("Marcar A");
  await seek(5);
  await click("Marcar B");
  for(const rate of ["0.75x","1x"]){
    await p.locator(".tools select").selectOption(rate);
    await click("Reproduzir");
    await p.waitForTimeout(1600);
    await click("Pausar");
    assert.ok(+await slider.inputValue()>=4 && +await slider.inputValue()<5);
    await verify(2);
  }
  await click("Minha biblioteca");
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.reload();
  await click("Minha biblioteca");
  await p.locator(".library .item").last().click();
  await p.getByText("Repetição ativa").waitFor({state:"attached"});
  await seek(14.06);
  await verify(7);
  assert.deepEqual(errors,[]);
  console.log("Sincronização OK");
}finally{await b.close()}
