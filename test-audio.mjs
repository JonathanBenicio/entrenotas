import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
const ios = process.env.ENGINE === "webkit";
const b = ios
  ? await webkit.launch({ executablePath: webkit.executablePath() })
  : await chromium.launch({
      executablePath: process.env.CHROME || "/usr/bin/chromium",
    });
const p = await b.newPage(devices[ios ? "iPhone 13" : "Pixel 5"]);
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on("console", (m) => {
  if (["error", "warning"].includes(m.type()))
    console.log(m.text().slice(0, 200));
});
try {
  await p.goto(process.env.URL || "http://localhost:5173", {
    waitUntil: "networkidle",
  });
  const upload = async () => {
    await p.locator("input[type=file]").setInputFiles(process.env.MP);
  };
  await upload();
  await p.getByText("Cancelar análise").click();
  await upload();
  await p
    .locator(
      '.trackSettings, .overlay:has-text("Falha na leitura"), .meta:has-text("Melodia estimada")',
    )
    .waitFor({ timeout: 240000 });
  assert(
    await p.locator(".trackSettings").isVisible(),
    "Análise polifônica indisponível",
  );
  console.log("Análise concluída");
  const position = () => p.locator(".wave input").inputValue().then(Number);
  await p.locator(".wave").tap();
  await p.locator(".play").tap();
  for (const layer of ["Graves", "Percussão", "Harmônicos", "Original"]) {
    await p.locator(".trackSettings select").first().selectOption(layer);
    const before = await position();
    await p.waitForTimeout(1200);
    assert((await position()) > before + 0.3, layer);
  }
  await p.locator(".play").tap();
  await p.locator(".trackSettings select").last().selectOption("Acordes");
  assert((await p.locator(".sequence button").count()) > 1);
  console.log(
    "Acordes identificados na janela",
    await p
      .locator(".sequence button")
      .evaluateAll(
        (nodes) => nodes.filter((n) => !n.textContent.includes("–")).length,
      ),
  );
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await b.close();
}
