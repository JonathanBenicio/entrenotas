import { Chord, Note } from "tonal";
import { chordNotes } from "./charts.ts";
import { names } from "./music.js";

import type { TimedNoteEvent } from "./types/analysis.ts";
import type { Notes } from "./types/music.ts";

export type Changes = Record<number, { value: string; time: number }>;
export type ReviewedEvent = TimedNoteEvent & { manual?: boolean };

export function corrected(
  source: ReviewedEvent[],
  changes: Changes | undefined,
  duration: number,
) {
  if (!changes || !Object.keys(changes).length) return source;
  const out = source.slice();
  for (const [id, patch] of Object.entries(changes)) {
    const i = Number(id);
    if (!Number.isInteger(i) || i < 0 || i >= source.length || String(i) !== id)
      throw Error("Evento inválido");
    const { value, time } = patch;
    if (
      !Number.isFinite(time) ||
      time < 0 ||
      time >= duration ||
      time <= (source[i - 1]?.time ?? -1) ||
      time >= (source[i + 1]?.time ?? duration) ||
      time >= source[i].end
    )
      throw Error(
        "O início deve ficar entre os pontos vizinhos e antes do fim do evento.",
      );
    if (typeof value !== "string" || !value.trim() || value.length > 128)
      throw Error("Informe uma cifra ou notas com oitava.");
    const label = value.startsWith("=") ? value.slice(1) : undefined;
    if (
      label !== undefined &&
      (!/^[A-G]/.test(label) || Chord.get(label).empty)
    )
      throw Error("Cifra inválida.");
    const notes =
      value === "-"
        ? []
        : label
          ? chordNotes(label)
          : value.split(/\s+/).map((n) => Note.midi(n));
    if (
      !notes.every(
        (n): n is number =>
          n !== null && Number.isInteger(n) && n >= 0 && n <= 127,
      ) ||
      (!notes.length && value !== "-")
    )
      throw Error("Use uma cifra, notas com oitava ou – para pausa.");
    out[i] = { time, end: source[i].end, notes, label, manual: true };
  }
  for (let i = 1; i < out.length; i++) {
    if (out[i].time <= out[i - 1].time && (out[i].manual || out[i - 1].manual))
      throw Error("Os pontos devem estar em ordem.");
    if (out[i].manual && Math.abs(source[i - 1].end - source[i].time) < 0.001)
      out[i - 1] = { ...out[i - 1], end: out[i].time };
  }
  return out;
}
export function hypotheses(notes: Notes) {
  const pc = new Set(notes.map((n) => n % 12));
  if (!pc.size) return [];
  return names
    .flatMap((root) =>
      ["", "m", "dim", "7", "maj7", "m7"].map((type) => {
        const symbol = root + type,
          pitches = chordNotes(symbol),
          hits = pitches.filter((n) => pc.has(n % 12)).length;
        return {
          symbol,
          hits,
          size: pitches.length,
          score: (2 * hits) / (pc.size + pitches.length),
        };
      }),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
