import test from "node:test";
import assert from "node:assert/strict";
import { Note } from "tonal";
import { triad, tuning, names } from "./music.js";
import { formation, identifyTriad } from "./triads.ts";

for (const [quality, expected] of Object.entries({
  "": [0, 4, 7],
  m: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
})) {
  names.forEach((name, root) =>
    test(name + quality, () => {
      const chord = triad(root, quality);
      const notes = formation({ root, quality });
      const pcs = expected.map((n) => (root + n) % 12);
      assert.deepEqual(
        notes.map((n) => n.step),
        expected,
      );
      assert.deepEqual(
        notes.map((n) => Note.chroma(n.note)),
        pcs,
      );
      assert.deepEqual(new Set(chord.notes.map((n) => n % 12)), new Set(pcs));
      for (const n of notes)
        assert.equal(tuning[n.string - 1] + n.fret, n.midi);
      const inversion = { notes: [pcs[1] + 48, pcs[2] + 60, pcs[0] + 72] };
      if (quality === "aug") assert.equal(identifyTriad(inversion), null);
      else assert.equal(identifyTriad(inversion).root, root);
      const result = identifyTriad({
        ...inversion,
        label: chord.label + "/" + names[pcs[1]],
      });
      assert.equal(result.root, root);
      assert.equal(result.quality, quality);
    }),
  );
}
test("Grafia funcional e casos sem tríade", () => {
  assert.deepEqual(
    formation({ root: 0, quality: "dim" }).map((n) => n.name),
    ["Dó", "Mi♭", "Sol♭"],
  );
  assert.deepEqual(
    formation({ root: 1, quality: "" }).map((n) => n.name),
    ["Dó♯", "Mi♯", "Sol♯"],
  );
  assert.deepEqual(
    formation(identifyTriad({ label: "Db/F", notes: [53, 56, 61] })).map(
      (n) => n.note,
    ),
    ["Db", "F", "Ab"],
  );
  assert.equal(identifyTriad({ notes: [] }), null);
  assert.equal(identifyTriad({ notes: [60, 64, 67, 70] }), null);
});
