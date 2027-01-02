import type { TimedNoteEvent } from "./types/analysis.ts";
import type { Notes } from "./types/music.ts";

export interface AlignmentRequest {
  events: readonly TimedNoteEvent[];
  duration: number;
  chords: Notes[];
}
export type AlignmentResponse =
  { times: number[]; error?: never } | { error: string; times?: never };
export type Marks = (number | null)[];

// DTW assimétrico. Cada quadro permanece no acorde ou avança um símbolo.
export function align({ events, duration, chords }: AlignmentRequest) {
  const n = chords.length,
    frames = Math.min(12000, Math.ceil(duration * 10));
  if (!n || n > 512 || n > frames || !Number.isFinite(frames))
    throw Error("Use até 512 acordes e pelo menos 0,1 s por acorde.");
  const step = duration / frames;
  const mask = (notes: Notes) => notes.reduce((m, k) => m | (1 << (k % 12)), 0);
  const target = chords.map(mask);
  const audio = new Uint16Array(frames);
  for (const { time, end, notes } of events) {
    const bits = mask(notes);
    for (
      let i = Math.max(0, Math.floor(time / step));
      i < Math.min(frames, Math.ceil(end / step));
      i++
    )
      audio[i] |= bits;
  }
  if (!audio.some(Boolean) || target.includes(0))
    throw Error("Verifique as notas e os acordes da referência.");
  const count = new Uint8Array(4096);
  for (let i = 1; i < count.length; i++) count[i] = count[i >> 1] + (i & 1);
  const cost = new Float64Array(n).fill(Infinity);
  const path = new Uint8Array(n * frames);
  cost[0] = 0;
  for (let i = 0; i < frames; i++) {
    for (let j = Math.min(i, n - 1); j >= 0; j--) {
      const advance = j > 0 && cost[j - 1] < cost[j];
      if (advance) path[i * n + j] = 1;
      const similarity =
        (2 * count[audio[i] & target[j]]) /
        (count[audio[i]] + count[target[j]]);
      const drift = Math.abs((i + 0.5) / frames - (j + 0.5) / n);
      cost[j] = cost[advance ? j - 1 : j] + 1 - similarity + 0.15 * drift;
    }
  }
  const times = Array<number>(n).fill(0);
  for (let i = frames - 1, j = n - 1; i > 0 && j; i--) {
    if (path[i * n + j]) times[j--] = Number((i * step).toFixed(3));
  }
  return times;
}
export function preserve(times: number[], marks: Marks) {
  const merged = times.map((t, i) =>
    Number.isFinite(marks[i]) ? (marks[i] ?? t) : t,
  );
  return merged.every((t, i) => !i || t > merged[i - 1]) ? merged : null;
}
