// Check the frozen selection, even when playback has moved on.
export function checkCommon(text, expected) {
  if (!expected) return true;
  if (!expected.length) return /nenhuma|não há notas em comum/i.test(text);
  const start = "Notas em comum · " + expected.join(" · ") + ".";
  return text.trim().startsWith(start);
}
