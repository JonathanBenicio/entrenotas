import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await b.newPage();
  const url = process.env.URL || "http://localhost:5173";
  const local = process.env.TEST_LOCAL === "1";
  let online = false;
  const unexpected = [];
  await p.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (local && u.pathname === "/api/capabilities")
      return route.fulfill({
        status: online ? 200 : 503,
        json: { features: { audio: true, llm: false } },
      });
    if (
      u.protocol.startsWith("http") &&
      (u.origin !== new URL(url).origin || u.pathname.startsWith("/api/"))
    )
      unexpected.push(u.href);
    return route.continue();
  });
  await p.clock.install();
  await p.goto(url, { waitUntil: "networkidle" });
  assert.equal(await p.locator(".notes button").count(), 12);
  if (local) {
    await p.getByText("Modo navegador").waitFor();
    online = true;
    await p.clock.fastForward(11000);
    await p
      .getByText("Servidor local conectado · audio", { exact: true })
      .waitFor();
    online = false;
    await p.clock.fastForward(11000);
    await p.getByText("Modo navegador").waitFor();
  } else {
    await p.clock.fastForward(30000);
    assert.equal(await p.locator("main > [role=status]").count(), 0);
  }
  assert.deepEqual(unexpected, []);
  console.log(local ? "API simulada e recuperação OK" : "Isolamento OK");
} finally {
  await b.close();
}
