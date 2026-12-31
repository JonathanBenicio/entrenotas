import { chromium } from "playwright";
import assert from "node:assert/strict";
import midi from "@tonejs/midi";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
const p = await browser.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e));
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
p.setDefaultTimeout(4500);
const click = (s) => p.getByRole("button", { name: s, exact: true }).click();
try {
  await p.goto(process.env.URL || "http://localhost:5173", {
    waitUntil: "networkidle",
  });
  for (const w of [1366, 390, 1024, 768, 360]) {
    await p.setViewportSize({ width: w, height: 980 });
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth),
      String(w),
    );
  }
  assert.equal(await p.locator(".notes button").count(), 12);
  await click("Próximo");
  assert.equal(await p.locator(".chord strong").innerText(), "Em");
  await click("Reproduzir");
  await p.waitForTimeout(300);
  await click("Pausar");
  assert(+(await p.locator(".wave input").inputValue()) > 13.5);
  await p.locator("h2 select").selectOption("Piano");
  assert.equal(await p.locator(".piano button").count(), 36);
  await click("Aprender");
  await click("Ouvir exemplo");
  await click("Fechar");
  await click("Praticar");
  await click("Ativar microfone");
  await click("Desligar");
  await click("Fechar");
  await click("Laboratório");
  await p.locator("[role=dialog] select").last().selectOption("Menor");
  await click("Ouvir e visualizar");
  assert.equal(await p.locator(".chord strong").innerText(), "Cm");
  const m = new midi.Midi(),
    track = m.addTrack();
  for (let n of [60, 64, 67]) track.addNote({ midi: n, time: 0, duration: 2 });
  await p
    .locator("input[type=file]")
    .setInputFiles({
      name: "triade.mid",
      mimeType: "audio/midi",
      buffer: Buffer.from(m.toArray()),
    });
  await p.locator(".meta button").filter({ hasText: "triade" }).waitFor();
  assert.equal(await p.locator(".notes .active").count(), 3);
  const wav = Buffer.alloc(44100 * 2 + 44);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(44100, 24);
  wav.writeUInt32LE(88200, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  for (let j = 0; j < 44100; j++)
    wav.writeInt16LE(
      Math.sin((j * 440 * 2 * Math.PI) / 44100) * 28000,
      44 + j * 2,
    );
  await p
    .locator("input[type=file]")
    .setInputFiles({ name: "teste.wav", mimeType: "audio/wav", buffer: wav });
  await p.locator(".meta button").filter({ hasText: "teste" }).waitFor();
  assert.equal(await p.locator(".chord strong").innerText(), "A");
  await click("Reproduzir");
  await p.waitForTimeout(350);
  assert(+(await p.locator(".wave input").inputValue()) > 0.1);
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  console.log(errors);
  await browser.close();
}
