import { test } from "node:test";
import assert from "node:assert/strict";
import { readChart, parseChart, chordNotes } from "./charts.ts";
test("Preserva diretivas e reconhece baixos, acidentes e acordes inline", () => {
  const text =
    "{title: Exemplo}\n{author: teste}\n F#m7 | Bbmaj7  D/F#\n[Am]texto [inválido]";
  const p = parseChart(text);
  assert.deepEqual(p.symbols, ["F#m7", "Bbmaj7", "D/F#", "Am"]);
  assert.equal(p.metadata.title, "Exemplo");
  assert.equal(p.lines[1][0], "{author: teste}");
  assert.deepEqual(p.unknown, ["[inválido]"]);
  assert.equal(chordNotes("D/F#")[0] % 12, 6);
  assert.equal(readChart({ text, link: "javascript:alert(1)" }), undefined);
  assert.equal(readChart({ text }).original, text);
});
import { transpose, voicings } from "./charts.ts";
test("Capotraste, baixo invertido, retorno ao original e alturas reais", () => {
  assert.equal(transpose("D/F#", -2), "C/E");
  assert.equal(transpose("Bbmaj7", 0), "Bbmaj7");
  assert.equal(transpose("F#m7/C#", 1), "Gm7/D");
  const positions = voicings("D/F#", 2);
  assert(positions.length >= 2);
  for (const { shape, notes } of positions) {
    assert(shape.every((f) => f === -1 || f >= 2));
    assert.equal(notes[0] % 12, 6);
    assert.deepEqual(new Set(notes.map((n) => n % 12)), new Set([2, 6, 9]));
  }
});

test("Importar cifra preserva o tempo zero e as lacunas entre marcações", () => {
  const chart = readChart({
    text: "C G Am F",
    times: [0, null, "2", 3],
    capo: 10,
    shift: -12,
    follow: true,
  });
  assert.deepEqual(chart.times, [0, null, null, 3]);
  assert.equal(chart.capo, 0);
  assert.equal(chart.shift, 0);
  assert.equal(chart.follow, true);
  assert.equal(readChart(null), undefined);
});
