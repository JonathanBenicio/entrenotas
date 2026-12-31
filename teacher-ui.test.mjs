import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(6000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.context().setOffline(true);
  await p.locator(".wave input").fill("3");
  await p.getByRole("button", {name:"Professor musical",exact:true}).click();
  const select = p.locator(".teacher select").first();
  for (let i = 0; i < 7; i++) {
    await select.selectOption(String(i));
    assert.ok((await p.locator(".answer").innerText()).length > 12);
    await click("Ouvir exemplo");
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  assert.deepEqual(errors, []);
  console.log("7 perguntas em modo offline OK");
} finally {
  await b.close();
}
