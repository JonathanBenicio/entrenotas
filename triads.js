import { Note } from "tonal";
import { names, sol, triadTypes, tuning } from "./music.js";
import { pcs } from "./relations.js";

export function identifyTriad(event) {
  const notes = pcs(event.notes);
  if (notes.length === 1) return { root: notes[0], quality: "", manual: true };
  if (notes.length !== 3) return null;
  const spelling = event.label?.match(/^[A-G][#b]*/)?.[0];
  const roots = spelling ? [Note.chroma(spelling)] : notes;
  const matches = [];
  for (const root of roots) {
    for (const [quality, type] of Object.entries(triadTypes)) {
      if (type.steps.every((n) => notes.includes((n + root) % 12)))
        matches.push({ root, quality, spelling });
    }
  }
  return matches.length === 1 ? matches[0] : null;
}

export function formation({ root, quality, spelling = names[root] }) {
  const { steps, intervals } = triadTypes[quality];
  // Três cordas mais agudas. A quinta precisa de até três casas abaixo da fundamental.
  const firstFret = 3 + ((root - (tuning[2] % 12) - 3 + 12) % 12);
  return steps.map((step, i) => {
    const note = Note.transpose(spelling, intervals[i]);
    const name =
      sol[names.indexOf(note[0])] +
      note.slice(1).replace(/#/g, "♯").replace(/b/g, "♭");
    const midi = tuning[2] + firstFret + step;
    return {
      note,
      name,
      step,
      midi,
      pc: midi % 12,
      string: 3 - i,
      fret: midi - tuning[2 - i],
    };
  });
}
