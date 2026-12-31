import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import assert from "node:assert/strict";
let update = false;
const server = createServer((req, res) => {
  const file = req.url === "/entrenotas/" ? "/entrenotas/index.html" : req.url;
  if (!/^\/entrenotas\/[a-zA-Z0-9._/-]+$/.test(file) || file.includes("..")) {
    res.writeHead(404).end();
    return;
  }
  try {
    const types = {
      ".woff2": "font/woff2",
      ".html": "text/html",
      ".js": "text/javascript",
      ".css": "text/css",
      ".png": "image/png",
      ".svg": "image/svg+xml",
      ".webmanifest": "application/manifest+json",
    };
    // Vite changes the worker URL when the model bytes change.
    let data = readFileSync(
      file
        .replace("/entrenotas/", "docs/")
        .replace("worker-updated-", "worker-"),
    );
    if (update && file.endsWith("/sw.js"))
      data = data
        .toString()
        .replaceAll("analysis.worker-", "analysis.worker-updated-")
        .replace(
          "const version = prefix + ",
          "const version = prefix + 'test-' + ",
        );
    if (update && file.includes("analysis.worker-updated-"))
      data = Buffer.concat([data, Buffer.from("\n//updated model fixture")]);
    res
      .writeHead(200, {
        "Content-Type": types[extname(file)] || "text/plain",
        "Cache-Control": "no-cache",
      })
      .end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const url = "http://127.0.0.1:" + server.address().port + "/entrenotas/";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const keys = () => p.evaluate(() => caches.keys());
p.setDefaultTimeout(20000);
try {
  await p.goto(url);
  await p.locator(".offline summary").click();
  await p.getByText("Pronto para uso offline.").waitFor();
  const before = await keys();
  assert.equal(before.length, 1);
  const manifest = await p.evaluate(() =>
    fetch(document.querySelector("link[rel=manifest]").href).then((r) =>
      r.json(),
    ),
  );
  assert.deepEqual(
    manifest.icons.map((i) => i.sizes),
    ["192x192", "512x512"],
  );
  await click("Minha biblioteca");
  await click("Salvar estudo");
  await p.getByText("Estudo salvo neste navegador.").waitFor();
  await p.context().setOffline(true);
  await p.reload();
  await click("Minha biblioteca");
  await p.locator(".library .item").last().click();
  await p.getByRole("button", {name:"Professor musical",exact:true}).click();
  await p.locator(".answer").waitFor();
  if (process.env.MP) {
    await p.locator('input[accept*=".mp3"]').setInputFiles(process.env.MP);
    await p.locator(".mixer summary").waitFor({ state: "attached", timeout: 180000 });
  }
  await p.context().setOffline(false);
  update = true;
  await p.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const active = new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => reject(Error("Falha na ativação do novo cache")),
        15000,
      );
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {
          clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
    });
    await registration.update();
    await active;
    const worker = navigator.serviceWorker.controller;
    if (worker.state !== "activated")
      await new Promise((resolve) =>
        worker.addEventListener("statechange", () => {
          if (worker.state === "activated") resolve();
        }),
      );
  });
  const after = await keys();
  assert.equal(after.length, 1);
  assert.ok(after[0].includes(":test-") && !after.includes(before[0]));
  const info = await p.evaluate(async () => {
    const cache = await caches.open(
      (await caches.keys()).find((key) => key.includes(":test-")),
    );
    const urls = (await cache.keys()).map((r) => r.url);
    const worker = urls.find((u) => u.includes("analysis.worker-"));
    return {
      updated: (await (await cache.match(worker)).text()).includes(
        "updated model fixture",
      ),
      urls,
    };
  });
  assert.ok(info.updated);
  assert.ok(
    info.urls.every(
      (u) =>
        u.startsWith(url) &&
        !u.includes("/api/") &&
        !u.includes("openrouter") &&
        !u.includes(".mp3"),
    ),
  );
  await p.locator(".offline summary").click();
  await click("Limpar cache do aplicativo");
  await p.getByText(/Cache do aplicativo removido/).waitFor();
  assert.deepEqual(await keys(), []);
  await click("Minha biblioteca");
  await p.locator(".library .item").last().waitFor();
  assert.deepEqual(errors, []);
  console.log("Modo avião, atualização e limpeza preservando a biblioteca OK");
} finally {
  await browser.close();
  server.close();
}
