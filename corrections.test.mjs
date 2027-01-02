import test from "node:test";
import assert from "node:assert/strict";
import { corrected, hypotheses } from "./corrections.ts";
const base = [
  { time: 0, end: 1, notes: [60] },
  { time: 1, end: 3, notes: [62] },
];
test("Corrige sem alterar a análise, valida limites e distingue nota de cifra", () => {
  const fix = (value, time = 1.2) => corrected(base, { 1: { value, time } }, 3);
  assert.deepEqual(fix("C7")[1].notes, [96]);
  assert.equal(fix("=C7")[1].notes.length, 4);
  assert.equal(fix("-")[0].end, 1.2);
  assert.equal(base[0].end, 1);
  assert.throws(() => fix("D4", 3));
  assert.throws(() => fix("xyz"));
  assert.equal(hypotheses([60, 64, 67])[0].symbol, "C");
});

test("Rejeita correções vizinhas que se cruzam sem alterar a análise", () => {
  const changes = {
    0: { value: "C4", time: 0.9 },
    1: { value: "D4", time: 0.8 },
  };
  assert.throws(() => corrected(base, changes, 3), /em ordem/);
  assert.deepEqual(
    base.map((entry) => entry.time),
    [0, 1],
  );
});
