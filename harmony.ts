import type { TimedNoteEvent } from "./types/analysis.ts";
import { triad } from "./music.js";

// Pool short note frames so arpeggios can imply the same chord as a strum.
export function chordTrack(
  events: readonly TimedNoteEvent[],
  duration: number,
) {
  const output: (TimedNoteEvent & { shape?: number[] })[] = [];
  let index = 0;
  for (let time = 0; time < duration; time += 0.5) {
    const end = Math.min(duration, time + 0.5),
      weight = new Float32Array(12);
    while (index < events.length && events[index].end <= time - 0.25) index++;
    let active = false;
    for (let i = index; i < events.length && events[i].time < end + 0.25; i++) {
      const event = events[i];
      const overlap =
        Math.min(event.end, end + 0.25) - Math.max(time - 0.25, event.time);
      if (event.notes.length && event.end > time && event.time < end)
        active = true;
      event.notes.forEach(
        (n, k) =>
          (weight[n % 12] +=
            overlap * (event.strength?.[k] ?? 1) * (n < 48 ? 1.2 : 1)),
      );
    }
    const total = weight.reduce((s, x) => s + x, 0);
    let best = null,
      score = 0;
    if (active && total > 0)
      for (let r = 0; r < 12; r++)
        for (const quality of ["", "m", "dim"]) {
          const root = weight[r],
            third = weight[(r + (quality ? 3 : 4)) % 12],
            fifth = weight[(r + (quality === "dim" ? 6 : 7)) % 12];
          const support = root + third + fifth;
          if (
            Math.min(root, third, fifth) < total * 0.065 ||
            support < 0.7 * total
          )
            continue;
          const value = support + 0.08 * root + 0.04 * third;
          if (value > score) {
            score = value;
            best = triad(r, quality);
          }
        }
    const previous = output[output.length - 1];
    if (previous && previous.label === best?.label) previous.end = end;
    else output.push({ time, end, ...(best || { notes: [] }) });
  }
  return output;
}
