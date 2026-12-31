import { Chord, Note } from "tonal";
export function readChart(value) {
  if (!value || typeof value.text !== "string" || value.text.length > 100000)
    return;
  const link = typeof value.link === "string" ? value.link.trim() : "";
  if (link) {
    try {
      if (new URL(link).protocol !== "https:") return;
    } catch {
      return;
    }
  }
  return {
    text: value.text,
    original:
      typeof value.original === "string"
        ? value.original.slice(0, 100000)
        : value.text,
    link,
  };
}
export function parseChart(text) {
  const metadata = {},
    symbols = [],
    unknown = [];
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
    const isChord = (s) =>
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
export function chordNotes(name) {
  let prev = 47;
  return Chord.get(name).notes.map((n) => {
    const pc = Note.chroma(n);
    prev = prev + 1 + ((pc - ((prev + 1) % 12) + 12) % 12);
    return prev;
  });
}
