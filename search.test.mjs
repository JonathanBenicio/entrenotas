import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await b.newPage();
p.setDefaultTimeout(8000);
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.getByRole("button", { name: "Minha biblioteca" }).click();
  await p.getByLabel("Título do estudo").fill("Estudo especial");
  await p.getByLabel("Artista", { exact: true }).fill("Autor");
  await p.getByText("Salvar estudo").click();
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  const q = p.getByPlaceholder("Filtrar por título ou artista");
  await q.fill("inexistente");
  assert.equal(await p.locator(".library .item").count(), 0);
  await q.fill("autor");
  assert.equal(await p.locator(".library .item").count(), 1);
  const search = p.getByRole("button", { name: /MusicBrainz/ });
  if (process.env.TEST_LOCAL === "1") {
    const queries = [];
    await p.route("**/api/search", (route) => {
      queries.push(route.request().postDataJSON());
      return route.fulfill({
        json:
          queries.length === 1
            ? [{ title: "Incompleto" }]
            : [{ title: "Resultado", artist: "Compositor" }],
      });
    });
    p.once("dialog", (dialog) => dialog.dismiss());
    await search.click();
    assert.equal(queries.length, 0);
    p.on("dialog", (dialog) => dialog.accept());
    await search.click();
    await p.getByText(/Resposta inválida/).waitFor();
    await search.click();
    await p.getByText("Resultado · Compositor").click();
    assert.equal(
      await p.getByLabel("Título do estudo").inputValue(),
      "Resultado",
    );
    assert.equal(
      await p.getByLabel("Artista", { exact: true }).inputValue(),
      "Compositor",
    );
    assert.deepEqual(queries, [
      { query: "Estudo especial" },
      { query: "Estudo especial" },
    ]);
  } else {
    assert.equal(await search.count(), 0);
  }
  console.log("Filtro local OK");
} finally {
  await b.close();
}
