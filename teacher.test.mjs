import test from "node:test";
import assert from "node:assert/strict";
import { questions, lesson } from "./teacher.ts";
import { triad, names, scale } from "./music.js";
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
import { checkCommon } from "./tutor-check.js";
test("Descarta explicação que omite notas comuns da prévia", () => {
  assert.equal(checkCommon("Dó é maior que Lá.", ["C", "E"]), false);
  assert.equal(
    checkCommon("Notas em comum · C · E. Mantenha essas notas.", ["C", "E"]),
    true,
  );
  assert.equal(checkCommon("Notas em comum · C · G.", ["C", "E"]), false);
});

test("Professor resolve notas cromáticas por semitom nas 12 tonalidades", () => {
  for (let key = 0; key < 12; key++) {
    const major = scale.map((n) => (n + key) % 12);
    for (let note = 0; note < 12; note++) {
      if (major.includes(note)) continue;
      const { text, demo } = lesson(triad(key, ""), [], key, note, 2);
      const target = (note + 1) % 12;
      assert.ok(major.includes(target));
      assert.ok(text.includes("até " + names[target] + "."));
      assert.deepEqual(demo, [60 + note, 61 + note]);
    }
  }
});
