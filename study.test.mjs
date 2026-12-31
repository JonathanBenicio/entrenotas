import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";

const browser =
  process.env.ENGINE === "webkit"
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROME || "/usr/bin/chromium",
      });
const p = await browser.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(12000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const rail = p.locator(".studyRail");
const shot = async (name) => {
  if (process.env.SCREENSHOTS)
    await p.screenshot({
      path: process.env.SCREENSHOTS + "/EntreNotas-71-" + name + ".png",
    });
};
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.locator(".notes").waitFor();
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1380, 1024, 981, 768, 320, 390]) {
    await p.setViewportSize({ width, height: width > 980 ? 1020 : 890 });
    await rail.waitFor({ state: width > 980 ? "visible" : "hidden" });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "largura " + width,
    );
    assert.equal(await p.locator(".notes button").count(), 12);
    if (width === 1380) {
      await shot("desktop");
      await click("Análise");
      await p.locator(".analysis").waitFor();
      await click("Guia de estudo");
    }
  }
  await shot("celular");
  const pos = await p.locator(".wave input").inputValue();
  await click("Guia");
  await shot("guia");
  await click("Ouvir a troca");
  await p.waitForFunction(
    () => document.querySelector(".chord strong").textContent === "Am",
  );
  await click("Próximo passo");
  await click("Ver no braço");
  await rail.waitFor({ state: "hidden" });
  assert.equal(await p.locator(".neck .ring").count(), 2);
  await click("Voltar ao estudo");
  assert.equal(await p.locator(".wave input").inputValue(), pos);
  await click("Guia");
  await click("Próximo passo");
  await rail.getByRole("button", { name: "C", exact: true }).click();
  assert.equal(await p.locator(".chord strong").textContent(), "C");
  await rail.getByRole("button", { name: "Am", exact: true }).click();
  await click("Recomeçar");
  await click("Análise");
  await p.locator(".analysis").waitFor();
  await p.keyboard.press("Escape");
  await rail.waitFor({ state: "hidden" });
  for (const name of ["Cifra", "Partitura", "Tablatura", "Notas"]) {
    await click(name);
    assert.equal(
      await p.locator(".formatTip").count(),
      name === "Notas" ? 0 : 1,
    );
  }
  await click("Mapa CAGED");
  await p.locator(".fretGrid").waitFor();
  assert.deepEqual(errors, []);
  console.log("Área de estudo, guia e atalhos OK");
} finally {
  console.log(errors);
  await browser.close();
}
