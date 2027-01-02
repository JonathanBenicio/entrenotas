import type { Notes, NoteEvent } from "./types/music";
import { names, scale, describe, triad } from "./music.js";
import { movement, pcs, pitchNames, degree } from "./relations.ts";
import { shortest, formatShape } from "./frets.ts";
export const questions = [
  "Por que essa nota combina com o acorde?",
  "Qual é a função desse acorde?",
  "Por que essa nota está fora da escala?",
  "Quais notas permanecem entre os dois acordes?",
  "Como substituir esse acorde e que efeito isso produz?",
  "Qual escala posso experimentar para improvisar?",
  "Qual caminho exige menos deslocamento entre duas digitações?",
];
const intervals = [
  "fundamental",
  "segunda menor",
  "segunda maior",
  "terça menor",
  "terça maior",
  "quarta justa",
  "trítono",
  "quinta justa",
  "sexta menor",
  "sexta maior",
  "sétima menor",
  "sétima maior",
];
export function lesson(
  event: NoteEvent,
  previous: Notes,
  key: number,
  note: number,
  q: number,
) {
  const { notes, label } = event;
  const { root, symbol, role } = describe(notes, key, label);
  const pitches = pcs(notes),
    major = scale.map((n) => (n + key) % 12);
  const outside = pitches.filter((n) => !major.includes(n));
  const example = notes.length ? notes : [60 + key];
  const reply = (text: string, demo: Notes = example) => ({ text, demo });
  if (!notes.length)
    return reply(
      "Há uma pausa. Avance até uma nota ou ouça a tônica de referência.",
    );
  switch (q) {
    case 0:
      return reply(
        names[note] +
          " é " +
          intervals[(note - root + 12) % 12] +
          " em relação a " +
          names[root] +
          ". " +
          (pitches.includes(note)
            ? "Ela já faz parte do evento selecionado."
            : "Ela acrescenta uma cor ao evento. Compare o resultado com o original."),
        [...notes, 60 + note],
      );
    case 1:
      return reply(
        pitches.length < 3
          ? "Uma nota ou intervalo isolado não define a função de um acorde."
          : outside.length
            ? "Há notas fora do campo maior. Compare a resolução com o acorde seguinte antes de atribuir uma função."
            : symbol +
              " tem fundamental no grau " +
              degree(root, key) +
              " de " +
              names[key] +
              " maior. Função possível · " +
              role +
              ". A confirmação depende da resolução.",
      );
    case 2: {
      const index = major.indexOf(note);
      if (index >= 0)
        return reply(
          names[note] +
            " está no " +
            (index + 1) +
            "º grau da escala maior de " +
            names[key] +
            ".",
          [60 + note],
        );
      const target = (note + 1) % 12;
      return reply(
        names[note] +
          " está fora de " +
          names[key] +
          " maior. Experimente subir um semitom até " +
          names[target] +
          ". Pode ser uma passagem cromática.",
        [60 + note, 61 + note],
      );
    }
    case 3: {
      const { common } = movement(previous, notes);
      return reply(
        previous.length
          ? "Notas em comum · " +
              pitchNames(common) +
              ". Manter essas alturas pode suavizar a troca."
          : "Selecione um evento com notas no instante anterior.",
        common.length ? common.map((n) => 60 + n) : example,
      );
    }
    case 4: {
      const alt = major
        .map((n, i) => triad(n, ["", "m", "m", "", "", "m", "dim"][i]))
        .filter((t) => pcs(t.notes).some((n) => !pitches.includes(n)))
        .map((t) => ({
          ...t,
          shared: pcs(t.notes).filter((n) => pitches.includes(n)),
        }))
        .sort((a, b) => b.shared.length - a.shared.length)[0];
      return alt?.shared.length
        ? reply(
            "Experimente " +
              alt.label +
              ". Mantém " +
              pitchNames(alt.shared) +
              " e muda a cor harmônica. Confira se a melodia aceita a troca.",
            alt.notes,
          )
        : reply(
            "Nenhuma alternativa diatônica simples com notas em comum. Compare com a tônica.",
            triad(key, "").notes,
          );
    }
    case 5:
      return outside.length
        ? reply(
            "Comece pelas notas do evento · " +
              pitchNames(pitches) +
              ". A escala de " +
              names[key] +
              " maior não inclui " +
              pitchNames(outside) +
              ".",
          )
        : reply(
            "Experimente " +
              names[key] +
              " maior · " +
              pitchNames(major) +
              ". Repouse em " +
              pitchNames(pitches) +
              ".",
            major.map((n, i) => 60 + key + scale[i]),
          );
    case 6: {
      const from = describe(previous, key, undefined).symbol;
      const path =
        pcs(previous).length >= 3 &&
        pitches.length >= 3 &&
        shortest(from, symbol);
      return path
        ? reply(
            from +
              " → " +
              symbol +
              " · " +
              formatShape(path.a.shape) +
              " → " +
              formatShape(path.b.shape) +
              ". Menor custo entre as formas comparadas · " +
              path.cost +
              ". Conte casas por corda e 2 por mudança entre ativa e muda.",
            path.b.notes,
          )
        : reply(
            "Escolha duas tríades consecutivas com digitações disponíveis. O mapa CAGED também permite comparar destinos.",
          );
    }
  }
}
