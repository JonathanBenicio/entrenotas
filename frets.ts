import { tuning, names, scale } from "./music.js";
import { voicings } from "./charts.ts";
export const patterns = {
  Maior: scale,
  "Menor natural": [0, 2, 3, 5, 7, 8, 10],
  "Pentatônica maior": [0, 2, 4, 7, 9],
  "Pentatônica menor": [0, 3, 5, 7, 10],
  "Tríade maior": [0, 4, 7],
  "Tríade menor": [0, 3, 7],
  "Tétrade maj7": [0, 4, 7, 11],
  "Tétrade m7": [0, 3, 7, 10],
  "Tétrade dominante": [0, 4, 7, 10],
};
export const forms = {
  C: [0, 1, 0, 2, 3, -1],
  A: [0, 2, 2, 2, 0, -1],
  G: [3, 0, 0, 0, 2, 3],
  E: [0, 0, 1, 2, 2, 0],
  D: [2, 3, 2, 0, -1, -1],
};
export function caged(root: number, form: keyof typeof forms) {
  const offset = (root - names.indexOf(form) + 12) % 12;
  return forms[form].map((n) => (n < 0 ? -1 : n + offset));
}
export function position(string: number, fret: number, root: number) {
  const midi = tuning[string] + fret;
  return { midi, pc: midi % 12, interval: (midi - root + 12) % 12 };
}
export function travel(a: readonly number[], b: readonly number[]) {
  return a.reduce(
    (s, f, i) =>
      s + (f < 0 || b[i] < 0 ? (f === b[i] ? 0 : 2) : Math.abs(f - b[i])),
    0,
  );
}
export function shortest(from: string, to: string) {
  let best = null;
  const end = voicings(to, 0);
  for (const a of voicings(from, 0))
    for (const b of end) {
      const cost = travel(a.shape, b.shape);
      if (!best || cost < best.cost) best = { a, b, cost };
    }
  return best;
}
export const formatShape = (shape: readonly number[]) =>
  [...shape]
    .reverse()
    .map((f) => (f < 0 ? "×" : f))
    .join(" ");
