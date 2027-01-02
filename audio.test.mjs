import { test } from "node:test";
import assert from "node:assert/strict";
import { chordTrack } from "./harmony.ts";
import { separate, RATE } from "./separation.ts";
test("Estima tríades e respeita pausas e notas isoladas", () => {
  const rows = [[60, 64, 67], [57, 60, 64], [], [69]].map((notes, i) => ({
    time: i,
    end: i + 1,
    notes,
  }));
  const chords = chordTrack(rows, 4);
  assert.deepEqual(
    chords.map((e) => e.label),
    ["C", "Am", undefined],
  );
  assert.equal(chords[2].time, 2);
});
test("Soma das camadas recupera o sinal e o grave fica separado", () => {
  const input = Float32Array.from(
    { length: RATE },
    (_, i) =>
      0.25 * Math.sin((2 * Math.PI * 80 * i) / RATE) +
      0.25 * Math.sin((2 * Math.PI * 550 * i) / RATE),
  );
  const [low, drums, high] = separate(input, () => {});
  function component(data, f) {
    return Math.abs(
      data.reduce(
        (s, v, i) => s + v * Math.sin((2 * Math.PI * f * i) / RATE),
        0,
      ),
    );
  }
  assert(component(low, 80) > 5 * component(low, 550));
  assert(component(high, 550) > 5 * component(high, 80));
  assert(
    input.every((x, i) => Math.abs(x - low[i] - drums[i] - high[i]) < 1e-6),
  );
});
