import { test } from "node:test";
import assert from "node:assert/strict";
import { align, preserve } from "./alignment.ts";
test("DTW acompanha durações variáveis sem substituir marcas", () => {
  const chords = [[60], [62], [64]];
  const times = align({
    duration: 5,
    chords,
    events: chords.map((notes, i) => ({
      notes,
      time: [0, 1, 4][i],
      end: [1, 4, 5][i],
    })),
  });
  assert.deepEqual(times, [0, 1, 4]);
  assert.deepEqual(preserve(times, [null, 1.05]), [0, 1.05, 4]);
  assert.equal(preserve(times, [2]), null);
  assert.throws(() => align({ duration: 5, chords, events: [] }));
});
