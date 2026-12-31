import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";

const safari = process.env.ENGINE === "webkit";
const device = safari ? "iPhone 13" : "Pixel 5";
const browser = safari
  ? await webkit.launch({ executablePath: webkit.executablePath() })
  : await chromium.launch({
      executablePath: process.env.CHROME || "/usr/bin/chromium",
    });
try {
  const page = await browser.newPage(devices[device]);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Simula navegadores anteriores ao suporte a Array.at e findLastIndex.
  await page.addInitScript(() => {
    delete Array.prototype.at;
    delete Array.prototype.findLastIndex;
  });
  await page.goto(process.env.URL || "http://localhost:5173", {
    waitUntil: "networkidle",
  });
  assert.deepEqual(errors, []);
  assert.equal(await page.locator(".notes button").count(), 12);
  assert.equal(await page.locator(".string").count(), 6);
  assert(await page.locator("#startup").isHidden());
  await page.locator(".play").tap();
  await page.waitForFunction(
    () => Number(document.querySelector(".wave input").value) > 11.6,
    null,
    { timeout: 5000 },
  );
  await page.locator(".play").tap();
  assert.deepEqual(errors, []);
  console.log(device, "OK");
} finally {
  await browser.close();
}
