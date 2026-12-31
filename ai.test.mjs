import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const fake = "test-only-openrouter";
const dest = "https://openrouter.ai/api/v1/chat/completions";
let model = "openrouter/free",
  truncated = 0,
  status = 200,
  calls = 0;
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(8500);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const setup = async () => {
  await p
    .getByRole("button", { name: "Professor musical", exact: true })
    .click();
  await p.locator(".ai summary").click();
  await p.getByLabel("Provedor").selectOption("openrouter");
};
try {
  await p.route("https://openrouter.ai/**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS")
      return route.fulfill({
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
          "Access-Control-Allow-Methods": "POST",
        },
      });
    calls++;
    assert.equal(req.url(), dest);
    assert.equal(req.headers().authorization, "Bearer " + fake);
    const body = req.postDataJSON();
    assert.equal(body.model, model);
    assert.equal(body.reasoning.enabled, false);
    assert.equal(body.max_tokens, 1536);
    if (truncated > 0) {
      truncated--;
      return route.fulfill({
        json: {
          choices: [
            { finish_reason: "length", message: { content: "incompleta" } },
          ],
        },
      });
    }
    if (model !== "openrouter/free")
      return route.fulfill({
        json: {
          model,
          choices: [
            {
              finish_reason: "stop",
              message: {
                content:
                  "**Dó maior** ![x](https://example.com/x) [link](https://example.com)",
              },
            },
          ],
        },
      });
    assert.ok(
      !req.postData().includes(fake) && !req.postData().includes("Horizonte"),
    );
    assert.equal(
      body.messages[0].content,
      await p.locator(".ai pre").innerText(),
    );
    if (!status) return route.abort();
    if (status === 302)
      return route.fulfill({
        status,
        headers: { location: "https://example.org/" },
      });
    return route.fulfill({
      status,
      json: {
        choices: [{ message: { content: "<em>Resposta simulada</em>" } }],
      },
    });
  });
  await p.goto(process.env.URL || "http://localhost:5173");
  await setup();
  const input = p.getByLabel("Chave OpenRouter");
  assert.equal(await input.getAttribute("type"), "password");
  await click("Conectar");
  assert.ok(await p.getByText("Preparar prévia").isDisabled());
  await input.fill(fake);
  await click("Conectar");
  await click("Preparar prévia");
  await click("Cancelar prévia");
  assert.equal(calls, 0);
  for (status of [200, 401, 429, 0, 302]) {
    await click("Preparar prévia");
    await click("Enviar ao OpenRouter");
    await p
      .locator(".ai [role=status]")
      .filter({
        hasText:
          status === 200 ? "<em>Resposta simulada</em>" : "IA indisponível",
      })
      .waitFor();
    assert.ok(await p.locator(".answer").isVisible());
  }
  assert.equal(calls, 5);
  status = 200;
  model = "google/gemma-4-26b-a4b-it:free";
  await p.getByLabel("Modelo gratuito").selectOption(model);
  truncated = 1;
  await click("Preparar prévia");
  await click("Enviar ao OpenRouter");
  await p.locator(".aiReply strong").filter({ hasText: "Dó maior" }).waitFor();
  assert.equal(await p.locator(".aiReply img,.aiReply a").count(), 0);
  assert.match(
    await p.locator(".aiMeta").innerText(),
    /gemma.*s · 2 tentativas/,
  );
  assert.equal(calls, 7);
  truncated = 2;
  await click("Preparar prévia");
  await click("Enviar ao OpenRouter");
  await p
    .locator(".aiReply")
    .filter({ hasText: "incompleta após duas" })
    .waitFor();
  assert.equal(calls, 9);
  model = "openrouter/free";
  await p.getByLabel("Modelo gratuito").selectOption(model);
  await p.locator(".wave input").fill("3");
  await p.getByLabel("Pergunta").selectOption("3");
  await click("Preparar prévia");
  await click("Enviar ao OpenRouter");
  await p
    .locator(".ai [role=status]")
    .filter({
      hasText: "Regra do trecho selecionado · Notas em comum · C · E.",
    })
    .waitFor();
  await p.evaluate(() => {
    const native = window.fetch;
    window.fetch = (url, options) =>
      String(url).includes("openrouter.ai")
        ? new Promise((_, reject) =>
            options.signal.addEventListener("abort", () => reject(Error())),
          )
        : native(url, options);
    const schedule = window.setTimeout;
    window.setTimeout = (fn, ms, ...args) =>
      schedule(fn, ms === 50000 ? 80 : ms, ...args);
  });
  await click("Preparar prévia");
  await click("Enviar ao OpenRouter");
  await p
    .locator(".ai [role=status]")
    .filter({ hasText: "IA indisponível" })
    .waitFor();
  await click("Preparar prévia");
  await click("Enviar ao OpenRouter");
  await click("Desconectar");
  assert.equal(await p.getByLabel("Provedor").inputValue(), "rules");
  assert.ok(
    !(
      await p.evaluate(() =>
        JSON.stringify([localStorage, sessionStorage, document.cookie]),
      )
    ).includes(fake),
  );
  await p.reload();
  await setup();
  assert.equal(await input.inputValue(), "");
  await p.context().setOffline(true);
  await p.evaluate(() =>
    Object.defineProperty(navigator, "gpu", { value: undefined }),
  );
  await p.getByLabel("Provedor").selectOption("browser");
  await click("Preparar prévia");
  await click("Executar no navegador");
  await p
    .locator(".ai [role=status]")
    .filter({ hasText: "IA indisponível" })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log("Chave, prévia, modelo, falhas, redirecionamento e descarte OK");
} finally {
  await b.close();
}
