import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
try {
  for (const provider of ["ollama", "openrouter"]) {
    const page = await browser.newPage();
    page.setDefaultTimeout(12000);
    const requests = [];
    await page.route("**/api/tutor", async (route) => {
      const req = route.request();
      if (req.method() === "GET") return route.fulfill({ json: { provider } });
      requests.push(req);
      if (provider === "openrouter" && requests.length === 1)
        return route.fulfill({ status: 502, json: { detail: "incomplete" } });
      return route.fulfill({
        json: { answer: "Exemplo da API", model: "modelo-teste" },
      });
    });
    await page.goto(process.env.LOCAL || "http://127.0.0.1:4519");
    await page
      .getByRole("button", { name: "Professor musical", exact: true })
      .click();
    await page.locator(".ai summary").click();
    await page.getByLabel("Provedor").selectOption(provider);
    assert.equal(await page.getByLabel("Chave OpenRouter").count(), 0);
    await page.getByText("Preparar prévia").click();
    await page.getByText(/Enviar ao /).click();
    await page.getByText("Exemplo da API").waitFor();
    assert.equal(requests.length, provider === "openrouter" ? 2 : 1);
    assert.match(await page.locator(".aiMeta").innerText(), /modelo-teste/);
    if (provider === "openrouter")
      assert.equal(requests[1].postDataJSON().model, "openrouter/free");
    assert.equal(requests[0].headers().authorization, undefined);
    assert.equal(requests[0].postDataJSON().provider, provider);
    await page.close();
  }
  console.log("Ollama e OpenRouter pelo proxy simulado OK");
} finally {
  await browser.close();
}
