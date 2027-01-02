import type { Notes, VoiceMovement } from "./types/music.ts";
import { names, scale, degrees } from "./music.js";
export const pcs = (notes: Notes) =>
  Array.from(new Set(notes.map((n) => n % 12)));
export const circle = Array.from({ length: 12 }, (_, i) => (i * 7) % 12);
export const degree = (note: number, key: number) =>
  degrees[scale.indexOf((note - key + 12) % 12)] || "fora do campo";
export const steps = (a: number, b: number) => ((b - a + 18) % 12) - 6;
// Preserva as classes comuns e busca pares distintos com distância mínima.
export function movement(before: Notes, after: Notes) {
  const left = pcs(before),
    right = pcs(after);
  const common = left.filter((n) => right.includes(n));
  let a = left.filter((n) => !common.includes(n)),
    b = right.filter((n) => !common.includes(n));
  const reversed = a.length > b.length;
  if (reversed) [a, b] = [b, a];
  let best = Infinity,
    pairs: VoiceMovement[] = [];
  function visit(
    i: number,
    available: Notes,
    total: number,
    path: VoiceMovement[],
  ) {
    if (total >= best) return;
    if (i === a.length) {
      best = total;
      pairs = path;
      return;
    }
    for (const n of available) {
      const [from, to] = reversed ? [n, a[i]] : [a[i], n];
      visit(
        i + 1,
        available.filter((x) => x !== n),
        total + Math.abs(steps(from, to)),
        [...path, { from, to, delta: steps(from, to) }],
      );
    }
  }
  visit(0, b, 0, []);
  return {
    common,
    pairs,
    entered: right.filter(
      (n) => !common.includes(n) && !pairs.some((p) => p.to === n),
    ),
    left: left.filter(
      (n) => !common.includes(n) && !pairs.some((p) => p.from === n),
    ),
  };
}
export const pitchNames = (notes: Notes) =>
  notes.map((n) => names[n]).join(" · ") || "nenhuma";
