import { Chord, Note } from "tonal";
import type { Marks } from "./alignment.ts";

export interface ChartData {
  text: string;
  original: string;
  link: string;
  shift: number;
  capo: number;
  times: Marks;
  follow: boolean;
}

interface Voicing {
  key: string;
  shape: number[];
  notes: number[];
}

export function readChart(value: unknown): ChartData | undefined {
  if (!value || typeof value !== "object") return;
  const {
    text,
    original,
    link: url,
    shift,
    capo,
    times,
    follow,
  } = value as Partial<Record<keyof ChartData, unknown>>;
  if (typeof text !== "string" || text.length > 100000) return;
  const link = typeof url === "string" ? url.trim() : "";
  if (link) {
    try {
      if (new URL(link).protocol !== "https:") return;
    } catch {
      return;
    }
  }
  return {
    text,
    follow: follow === true,
    times: Array.isArray(times)
      ? times
          .slice(0, 25000)
          .map((t) => (Number.isFinite(t) && t >= 0 ? t : null))
      : [],
    shift:
      typeof shift === "number" &&
      Number.isInteger(shift) &&
      Math.abs(shift) <= 11
        ? shift
        : 0,
    capo:
      typeof capo === "number" &&
      Number.isInteger(capo) &&
      capo >= 0 &&
      capo <= 9
        ? capo
        : 0,
    original: typeof original === "string" ? original.slice(0, 100000) : text,
    link,
  };
}
export function parseChart(text: string) {
  const metadata: Partial<Record<string, string>> = {},
    symbols: string[] = [],
    unknown: string[] = [];
  const lines = text.split(/\r?\n/).map((line) => {
    const directive = line.match(
      /^\s*\{(title|artist|key|t):\s*([^}]+)\}\s*$/i,
    );
    if (directive) {
      metadata[directive[1].toLowerCase()] = directive[2];
      return [];
    }
    const inline = line.includes("[");
    const tokens = line.split(inline ? /(\[[^\]]+\])/g : /([\s|]+)/);
    const isChord = (s: string) =>
      s.length <= 30 && /^[A-G]/.test(s) && !Chord.get(s).empty;
    if (!inline && tokens.some((t) => t && !/^[\s|]+$/.test(t) && !isChord(t)))
      return [line];
    return tokens.map((t) => {
      if (inline && !t.startsWith("[")) return t;
      const name = inline ? t.slice(1, -1) : t;
      if (!isChord(name)) {
        if (inline) unknown.push(t);
        return t;
      }
      return { name, index: symbols.push(name) - 1 };
    });
  });
  return { metadata, lines, symbols, unknown };
}
export function chordNotes(name: string) {
  let prev = 47;
  return Chord.get(name).notes.map((n) => {
    const pc = Note.chroma(n);
    prev = prev + 1 + ((pc - ((prev + 1) % 12) + 12) % 12);
    return prev;
  });
}
import { names, tuning } from "./music.js";

export function transpose(name: string, steps: number) {
  if (steps % 12 === 0) return name;
  return name.replace(/^([A-G][#b]?)|\/([A-G][#b]?)$/g, (_, root, bass) => {
    const pc = Note.chroma(root || bass);
    return (bass ? "/" : "") + names[(pc + steps + 120) % 12];
  });
}

// Return physical fret numbers. The lowest sounding note must match the requested bass.
export function voicings(symbol: string, capo: number) {
  const pitches = Chord.get(symbol).notes.map((n) => Note.chroma(n));
  if (!pitches.length || pitches.length > 6) return [];
  const options: Voicing[] = [];
  for (let base = capo; base <= 10; base++) {
    const frets = Array<number>(6).fill(-1);
    function choose(i: number, used: Set<number>, last: number) {
      if (used.size === pitches.length) {
        const key = frets.join(",");
        if (!options.some((o) => o.key === key))
          options.push({
            key,
            shape: [...frets],
            notes: frets
              .flatMap((f, k) => (f < 0 ? [] : [tuning[k] + f]))
              .reverse(),
          });
        return;
      }
      if (i < 0 || used.size + i + 1 < pitches.length) return;
      for (let f = base; f <= Math.min(12, base + 3); f++) {
        const note = tuning[i] + f,
          pc = note % 12;
        if (
          note <= last ||
          !pitches.includes(pc) ||
          (!used.size && pc !== pitches[0])
        )
          continue;
        frets[i] = f;
        choose(i - 1, new Set([...used, pc]), note);
        frets[i] = -1;
      }
      if (!used.size) choose(i - 1, used, last);
    }
    choose(5, new Set(), 0);
  }
  return options
    .sort((a, b) => Math.max(...a.shape) - Math.max(...b.shape))
    .slice(0, 4);
}
