import test from "node:test";
import assert from "node:assert/strict";
import { forms, caged, shortest, position, travel } from "./frets.ts";
import { voicings } from "./charts.js";
test("60 formas CAGED contêm apenas a tríade maior, com as três notas", () => {
  for (let r = 0; r < 12; r++)
    for (const f in forms) {
      const notes = caged(r, f).flatMap((n, s) =>
        n < 0 ? [] : [position(s, n, r).interval],
      );
      assert.deepEqual(new Set(notes), new Set([0, 4, 7]));
    }
  for (const [s, n] of [64, 59, 55, 50, 45, 40].entries())
    for (let f = 0; f <= 15; f++) assert.equal(position(s, f, 0).midi, n + f);
});
test("Caminho mínimo entre posições candidatas", () => {
  assert.equal(travel([0, -1, 2], [2, 3, 1]), 5);
  const path = shortest("C", "Am");
  for (const a of voicings("C", 0))
    for (const b of voicings("Am", 0))
      assert.ok(path.cost <= travel(a.shape, b.shape));
});
