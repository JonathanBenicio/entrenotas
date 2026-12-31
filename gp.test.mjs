import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
p.setDefaultTimeout(8000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await click("Tablatura");
  for (const n of [3, 4, 5]) {
    await click("Guitar Pro");
    await p
      .locator('input[accept*=".gp3"]')
      .setInputFiles((process.env.GPDIR || ".") + "/test.gp" + n);
    await p.locator(".gpBars").waitFor();
    assert.equal(await p.locator(".gpBars>div>div").last().textContent(), "D2");
    const beat = p.locator(".gpBars button").first();
    assert.equal(await beat.locator("span").last().textContent(), "3");
    await beat.click();
    assert.equal(await p.locator(".chord strong").textContent(), "F");
    await click("Guitar Pro");
    await click("Remover tablatura");
    console.log("GP" + n + " OK");
  }
} finally {
  await b.close();
}
