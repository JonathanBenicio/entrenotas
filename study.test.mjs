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
      path: process.env.SCREENSHOTS + "/EntreNotas-73-" + name + ".png",
    });
};
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.locator(".notes").waitFor();
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1366, 1024, 981, 768, 320, 390]) {
    await p.setViewportSize({ width, height: width > 980 ? 1020 : 890 });
    await rail.waitFor({ state: "hidden" });
    await p.locator(".analysis").waitFor();
    const analysis = await p.locator(".analysis").boundingBox();
    const notes = await p.locator(".notes").boundingBox();
    assert(
      width > 980
        ? analysis.x > notes.x + notes.width
        : analysis.y > notes.y + notes.height &&
            analysis.y < (await p.locator(".neck").boundingBox()).y,
    );
    await p.locator(".notes button").nth(4).click();
    assert.match(await p.locator(".chord").innerText(), /3ª maior de C/);
    await p.locator(".wave input").fill("11.45");
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "largura " + width,
    );
    assert.equal(await p.locator(".notes button").count(), 12);
    if (width === 1366) {
      await shot("desktop");
      await click("Guia de estudo");
      await click("Fechar painel");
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
  await click("Explorador de tríades");
  const tool = p.locator('[data-tool="triads"]');
  await tool.locator(".chromatic").waitFor();
  for (const width of [320, 390, 768, 1366]) {
    await p.setViewportSize({ width, height: 900 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "tríades " + width,
    );
    assert.equal(await tool.locator(".chromatic button").count(), 12);
    assert(
      await tool
        .locator(".chromatic button")
        .first()
        .evaluate((el) => el.offsetWidth >= 44),
    );
  }
  await click("Diminuta");
  assert.match(await tool.innerText(), /Sol♭/);
  await click("Aumentada");
  assert.match(await tool.innerText(), /Sol♯/);
  await click("Praticar Dó maior e menor");
  await tool.locator(".practiceBox").waitFor();
  await tool.getByRole("button", { name: "Mi · Terça" }).click();
  await tool.getByRole("button", { name: "Mi♭", exact: true }).click();
  assert.match(await tool.innerText(), /Acertou/);
  assert.equal(await tool.locator(".chromatic strong").innerText(), "Cm");
  await click("Repetir exercício");
  await click("Voltar ao estudo");
  assert.equal(await p.locator(".wave input").inputValue(), pos);
  await p.locator('[data-tool="circle"] > summary').focus();
  await p.keyboard.press("Enter");
  await p.locator(".fifths").first().waitFor();
  await p.keyboard.press("Space");
  assert(
    await p
      .locator('[data-tool="circle"] > summary')
      .evaluate(
        (el) => el === document.activeElement && !el.parentElement.open,
      ),
  );
  await click("Professor musical");
  const question = p.locator(".teacher select").first();
  await question.selectOption("3");
  const teacherCard = p.locator(".teacher > summary");
  await teacherCard.click();
  await teacherCard.click();
  assert.equal(await question.inputValue(), "3");
  await teacherCard.click();
  await click("Reproduzir");
  await p.getByText("Pausar e revisar").click();
  await p.locator('[data-tool="review"][open]').waitFor();
  assert(
    await p
      .getByRole("button", { name: "Reproduzir", exact: true })
      .isVisible(),
  );
  assert.deepEqual(errors, []);
  console.log("Área de estudo, guia e atalhos OK");
} finally {
  console.log(errors);
  await browser.close();
}
