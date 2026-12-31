import { Chord, Note } from "tonal";
export const names = "C C# D D# E F F# G G# A A# B".split(" ");
export const sol = "Dó Dó♯ Ré Ré♯ Mi Fá Fá♯ Sol Sol♯ Lá Lá♯ Si".split(" ");
export const scale = [0, 2, 4, 5, 7, 9, 11];
export const degrees = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
export const tuning = [64, 59, 55, 50, 45, 40];
const shapes = {
  C: [0, 1, 0, 2, 3, -1],
  Dm: [1, 3, 2, 0, -1, -1],
  Em: [0, 0, 0, 2, 2, 0],
  F: [1, 1, 2, 3, 3, 1],
  G: [3, 0, 0, 0, 2, 3],
  Am: [0, 1, 2, 2, 0, -1],
  Bdim: [1, 0, -1, 0, 2, -1],
};
export const triadTypes = {
  "": { name: "Maior", steps: [0, 4, 7], intervals: ["1P", "3M", "5P"] },
  m: { name: "Menor", steps: [0, 3, 7], intervals: ["1P", "3m", "5P"] },
  dim: { name: "Diminuta", steps: [0, 3, 6], intervals: ["1P", "3m", "5d"] },
  aug: { name: "Aumentada", steps: [0, 4, 8], intervals: ["1P", "3M", "5A"] },
};
export function triad(root, quality = "") {
  const label = names[root] + quality;
  const notes = triadTypes[quality].steps.map((step) => root + step);
  const shape = shapes[label];
  return {
    label,
    shape,
    notes: shape
      ? shape.flatMap((f, i) => (f < 0 ? [] : [tuning[i] + f])).reverse()
      : notes.map((n) => n + 48),
  };
}
export function exercise(title, pattern, bpm) {
  const step = 240 / bpm;
  const events = pattern.split(" ").map((s, i) => ({
    ...triad(names.indexOf(s[0]), s.slice(1)),
    time: i * step,
    end: (i + 1) * step,
  }));
  return {
    title,
    bpm,
    events,
    duration: events[events.length - 1].end,
    key: 0,
    meter: "4/4",
  };
}
export const studies = [
  exercise("Horizonte", "C Am F G C Em Dm G C F Am G C Dm G C", 90),
  exercise("Caminho em terças", "C Em Am F Dm G C C", 72),
  exercise("Ciclo em Dó", "C F Bdim Em Am Dm G C", 100),
];
export const unique = (notes) => [...new Set(notes.map((n) => n % 12))];
export function estimateKey(events) {
  const hist = names.map((_, i) =>
    events.reduce(
      (v, e) => v + (e.notes.some((n) => n % 12 === i) ? e.end - e.time : 0),
      0,
    ),
  );
  const scores = names.map((_, k) =>
    scale.reduce((sum, n) => sum + hist[(k + n) % 12], hist[k] * 0.08),
  );
  return scores.indexOf(Math.max(...scores));
}
export function describe(notes, key, label) {
  const pcs = unique(notes);
  const symbol =
    label ||
    (Chord.detect(pcs.map((n) => names[n]))[0] || "").replace(/M$/, "");
  const tonic = symbol.match(/^[A-G][#b]*/)?.[0];
  const root = tonic ? Note.chroma(tonic) : (pcs[0] ?? 0);
  const sorted = pcs.sort(
    (a, b) => ((a - root + 12) % 12) - ((b - root + 12) % 12),
  );
  const d = scale.indexOf((root - key + 12) % 12);
  const outside = sorted.filter((p) => !scale.includes((p - key + 12) % 12));
  const quality = symbol ? Chord.get(symbol).type : "";
  const simple = {
    major: "maior",
    minor: "menor",
    diminished: "diminuto",
    augmented: "aumentado",
  };
  const title = !pcs.length
    ? "Pausa"
    : symbol
      ? sol[root] + " " + (simple[quality] || symbol)
      : pcs.length === 1
        ? sol[root]
        : "Notas simultâneas";
  const role = [
    "Tônica",
    "Subdominante",
    "Tônica",
    "Subdominante",
    "Dominante",
    "Tônica",
    "Dominante",
  ][d];
  const logic = [
    "É o ponto de repouso da tonalidade. O ouvido tende a perceber a volta a esse acorde como uma conclusão.",
    "O segundo grau prepara a dominante. Experimente tocar o quinto grau em seguida.",
    "O terceiro grau compartilha duas notas com a tríade da tônica e pode prolongar a sensação de repouso.",
    "O quarto grau afasta a harmonia do repouso e pode preparar a dominante.",
    "O quinto grau cria uma expectativa de retorno à tônica. A terça do acorde fica a um semitom dela.",
    "O sexto grau é a relativa menor da tonalidade e compartilha duas notas com a tríade da tônica.",
    "O sétimo grau contém um trítono, intervalo que cria tensão e favorece a volta à tônica.",
  ];
  const why = !pcs.length
    ? "Não há notas detectadas neste instante."
    : outside.length
      ? outside.map((n) => sol[n]).join(", ") +
        " fora da escala maior de referência. Uma alteração pode criar contraste ou conectar duas notas por semitom."
      : symbol && pcs.length === 3
        ? title +
          " é o " +
          [
            "primeiro",
            "segundo",
            "terceiro",
            "quarto",
            "quinto",
            "sexto",
            "sétimo",
          ][d] +
          " grau de " +
          sol[key] +
          " maior. " +
          logic[d]
        : sorted
            .map(
              (n) =>
                sol[n] +
                " é o " +
                (scale.indexOf((n - key + 12) % 12) + 1) +
                "º grau",
            )
            .join(". ") +
          " na escala de " +
          sol[key] +
          " maior.";
  return {
    root,
    sorted,
    d,
    title,
    symbol: symbol || pcs.map((i) => names[i]).join(" "),
    why,
    role: outside.length ? "Cromatismo" : role,
  };
}
export function fingering(notes, tune) {
  const frets = tune.map(() => -1);
  for (const n of [...notes].sort((a, b) => b - a)) {
    let i = tune.findIndex((t, i) => frets[i] < 0 && n >= t && n - t <= 12);
    if (i >= 0) frets[i] = n - tune[i];
  }
  return frets;
}

// Eventos estão em ordem cronológica. Localiza o último já iniciado.
export function eventIndex(events, time) {
  let lo = 0,
    hi = events.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (events[mid].time <= time) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
}
