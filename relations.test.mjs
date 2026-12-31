import test from "node:test";
import assert from "node:assert/strict";
import { circle, degree, movement } from "./relations.js";
test("Círculo, notas comuns e distância de voz mínima", () => {
  assert.equal(new Set(circle).size, 12);
  assert.equal(degree(7, 0), "V");
  const m = movement([48, 52, 55, 60], [57, 60, 64]);
  assert.deepEqual(m.common, [0, 4]);
  assert.deepEqual(m.pairs, [{ from: 7, to: 9, delta: 2 }]);
  assert.equal(movement([59], [60]).pairs[0].delta, 1);
  assert.deepEqual(movement([60, 64], [64]).left, [0]);
});
