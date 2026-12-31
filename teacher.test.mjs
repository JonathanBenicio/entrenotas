import test from "node:test";
import assert from "node:assert/strict";
import { questions, lesson } from "./teacher.js";
import { triad } from "./music.js";
test("Sete respostas locais com demonstração e tratamento de pausas", () => {
  const current = triad(9, "m"),
    before = triad(0, "").notes;
  const expected = [
    /terça menor/,
    /vi/,
    /semitom/,
    /C · E/,
    /Mantém/,
    /C maior/,
    /Menor custo/,
  ];
  assert.equal(questions.length, 7);
  questions.forEach((q, i) => {
    const { text, demo } = lesson(current, before, 0, i === 2 ? 1 : 0, i);
    assert.match(text, expected[i]);
    assert.ok(demo.length && demo.every(Number.isFinite));
    assert.match(lesson({ notes: [] }, [], 0, 0, i).text, /pausa/);
  });
});
