import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await b.newPage();
p.setDefaultTimeout(8000);
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.getByRole("button",{name:"Minha biblioteca"}).click();
  await p.getByLabel("Título do estudo").fill("Estudo especial");
  await p.getByLabel("Artista",{exact:true}).fill("Autor");
  await p.getByText("Salvar estudo").click();
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  const q = p.getByPlaceholder("Filtrar por título ou artista");
  await q.fill("inexistente");
  assert.equal(await p.locator(".library .item").count(), 0);
  await q.fill("autor");
  assert.equal(await p.locator(".library .item").count(), 1);
  assert.equal(await p.getByText(/MusicBrainz/).count(), 0);
  console.log("Filtro local OK");
} finally {
  await b.close();
}
