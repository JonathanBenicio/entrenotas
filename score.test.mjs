import { chromium } from "playwright";
import { zipSync, strToU8 } from "fflate";
import assert from "node:assert/strict";
const part = (id) =>
  `<part id="${id}"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes><barline location="left"><repeat direction="forward"/></barline><direction><sound tempo="120"/></direction><note><pitch><step>C</step><alter>1</alter><octave>4</octave></pitch><duration>2</duration><type>half</type><accidental>sharp</accidental></note><note><rest/><duration>2</duration><type>half</type></note></measure><measure number="2"><direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>90</per-minute></metronome></direction-type><sound tempo="90"/></direction><note><rest/><duration>4</duration><type>whole</type></note><barline location="right"><repeat direction="backward"/></barline></measure></part>`;
const xml = `<score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part><score-part id="P2"><part-name>Baixo</part-name></score-part></part-list>${part("P1")}${part("P2")}</score-partwise>`;
const mxl = (content) =>
  Buffer.from(
    zipSync({
      "META-INF/container.xml": strToU8(
        '<container><rootfiles><rootfile full-path="a.xml"/></rootfiles></container>',
      ),
      "a.xml": strToU8(content),
    }),
  );
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 150));
});
p.setDefaultTimeout(8000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const upload = async (name, buffer) => {
  await click("Importar partitura");
  await p
    .getByLabel("Selecionar partitura")
    .setInputFiles({ name, buffer, mimeType: "application/octet-stream" });
};
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await click("Partitura");
  await upload("big.mxl", mxl("a".repeat(9 * 1024 * 1024)));
  await p.getByRole("alert").waitFor();
  await click("Fechar");
  for (const [name, buffer] of [
    ["test.musicxml", Buffer.from(xml)],
    ["test.mxl", mxl(xml)],
  ]) {
    await p.locator(".wave input").fill("11.45");
    await upload(name, buffer);
    await p.locator(".sheet svg").first().waitFor();
    await p.locator("section:has(.sheet) .chartOptions select").first().selectOption("P2");
    await p.locator("section:has(.sheet) .chartOptions select").last().selectOption("1.25");
    await p.locator(".sheet svg").first().waitFor();
    await p.locator("section:has(.sheet) .chartOptions input").fill("11.45");
    await p.getByText(/Compasso 1 ·/).waitFor();
    await click("Próximo compasso");
    await p.getByText(/Compasso 2 ·/).waitFor();
    assert.match(await p.locator("section:has(.sheet) .chartOptions span").innerText(), /90 BPM/);
    console.log(name, await p.locator("section:has(.sheet) .chartOptions span").innerText());
    await click("Próximo compasso");
    await p.getByText(/Compasso 1 ·/).waitFor();
    await click("Importar partitura");
    await click("Remover partitura");
  }
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await b.close();
}
