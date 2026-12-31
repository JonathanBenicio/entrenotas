import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
const fixture =
  process.env.TRIADS === "1" ? await import("./tests/triads.mjs") : null;
const input = fixture
  ? {
      name: "triades.wav",
      mimeType: "audio/wav",
      buffer: fixture.exerciseWav(),
    }
  : process.env.MP;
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
  await p.addInitScript((testTones) => {
    window.Worker = class extends Worker {
      constructor(...args) {
        super(...args);
        this.addEventListener("message", ({ data }) => {
          if (!data.events) return;
          let previous = 0,
            detected = 0,
            poly = 0;
          for (const event of data.events) {
            if (
              Math.abs(event.time - previous) > 0.001 ||
              event.end < event.time
            )
              throw new Error("Linha do tempo inválida");
            previous = event.end;
            if (event.notes.length) detected += event.end - event.time;
            if (event.notes.length > 1) poly += event.end - event.time;
          }
          if (testTones) window.exerciseEvents = data.events;
          window.stats = { seconds: previous, detected, poly };
        });
      }
    };
  }, !!fixture);
  await p.goto(process.env.URL || "http://localhost:5173", {
    waitUntil: "networkidle",
  });
  const upload = async () => {
    await p.locator('input[accept*=".mp3"]').setInputFiles(input);
  };
  await upload();
  await p.getByText("Cancelar análise").click();
  const start = Date.now();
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
  const stats = await p.evaluate(() => window.stats);
  assert(stats.detected > 0 && stats.poly > 0);
  assert(
    Math.abs(
      stats.seconds -
        Number(await p.locator(".wave input").getAttribute("max")),
    ) < 0.01,
  );
  console.log(JSON.stringify({ ...stats, analysisMs: Date.now() - start }));

  if (fixture) {
    // AudioContext can resample the WAV and round the final frame.
    assert.ok(Math.abs(stats.seconds - 180) <= 1 / 22050);
    const result = fixture.measure(
      await p.evaluate(() => window.exerciseEvents),
      stats.seconds,
    );
    console.log(JSON.stringify(result));
    assert.ok(result.correct > 0, "Nenhuma tríade reconhecida");
  }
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
  await p.getByRole("button", { name: "Ferramentas" }).tap();
  await p.locator(".mixer summary").tap();
  const enable = p.getByRole("button", { name: "Ativar mixagem", exact: true });
  const disable = p.getByRole("button", {
    name: "Ouvir original",
    exact: true,
  });
  await enable.tap();
  await disable.waitFor();
  await p.getByLabel("Volume de Graves").fill("45");
  await p.getByLabel("Solo Graves").tap();
  await p.getByLabel("Silenciar Harmônicos").tap();
  await p.locator(".play").tap();
  await p.waitForTimeout(750);
  assert.ok(await disable.isVisible(), await p.locator(".mixer").innerText());
  await disable.tap();
  await enable.waitFor();
  await p.locator(".play").tap();
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await b.close();
}
