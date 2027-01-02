import type { HarmonyProps } from "./types/music";
import { Tool } from "./Tool";
import { AI } from "./AI";
import React, { useState } from "react";
import { lesson, questions } from "./teacher.ts";
import { names } from "./music";
export function Teacher({
  event,
  previous,
  tonic,
  sound,
  time,
  initialQuestion = 0,
}: HarmonyProps & { time: number; initialQuestion?: number }) {
  const [q, ask] = useState(initialQuestion),
    [manual, set] = useState<number | null>(null),
    [open, show] = useState(false);
  const note = manual ?? (event.notes[0] ?? tonic) % 12;
  const answer = React.useMemo(
    () => (open ? lesson(event, previous, tonic, note, q) : null),
    [open, event, previous, tonic, note, q],
  );
  return (
    <Tool
      id="teacher"
      className="teacher"
      onToggle={(e) => show(e.currentTarget.open)}
    >
      <p>
        Escolha uma pergunta e uma nota. Em Dó maior, selecione F♯ para
        investigar uma nota fora da escala. Compare a explicação local com a
        resposta da IA opcional.
      </p>
      {answer && (
        <>
          <p>
            Regras locais · {time.toFixed(2)} s · {names[tonic]} maior
          </p>
          <div className="chartOptions">
            <label>
              Pergunta{" "}
              <select value={q} onChange={(e) => ask(+e.target.value)}>
                {questions.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            {(q === 0 || q === 2) && (
              <label>
                Nota em foco{" "}
                <select
                  value={manual ?? ""}
                  onChange={(e) =>
                    set(e.target.value === "" ? null : +e.target.value)
                  }
                >
                  <option value="">Seguir evento</option>
                  {names.map((n, i) => (
                    <option key={n} value={i}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <p>
            <strong>{questions[q]}</strong>
          </p>
          <p className="answer">{answer.text}</p>
          <AI
            question={questions[q]}
            answer={answer}
            note={note}
            tonic={tonic}
            event={event}
            previous={previous}
          />
          <div className="chartOptions">
            <button
              disabled={!event.notes.length}
              onClick={() => sound(event.notes)}
            >
              Ouvir evento
            </button>
            <button onClick={() => sound(answer.demo)}>Ouvir exemplo</button>
          </div>
        </>
      )}
    </Tool>
  );
}
