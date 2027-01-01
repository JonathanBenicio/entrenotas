import React, { useState } from "react";
import { Volume2, AudioLines } from "lucide-react";
import { Tool } from "./Tool";
import { names, sol, triadTypes } from "./music";
import { identifyTriad, formation } from "./triads.ts";
import type { NoteEvent, Triad } from "./types/music.ts";

const roles = ["Fundamental", "Terça", "Quinta"];
const distances: Record<number, string> = {
  3: "Menor",
  4: "Maior",
  6: "Diminuta",
  7: "Justa",
  8: "Aumentada",
};
const points = names.map((_, i) => [
  50 + 41 * Math.sin((i * Math.PI) / 6),
  50 - 41 * Math.cos((i * Math.PI) / 6),
]);
const major: Triad = { root: 0, quality: "" };
const qualities = Object.entries(triadTypes) as [
  Triad["quality"],
  (typeof triadTypes)[Triad["quality"]],
][];

type TriadNotes = ReturnType<typeof formation>;

interface TriadsProps {
  event: NoteEvent;
  hear: (notes: number[], spread?: number) => void;
  guided: boolean;
  resume: () => void;
}

export function Triads({ event, hear, guided, resume }: TriadsProps) {
  const [choice, setChoice] = useState<Triad | null>(guided ? major : null);
  const [before, compare] = useState<TriadNotes | null>(null);
  const [step, advance] = useState(guided ? 1 : 0);
  const [hint, explain] = useState("");
  const detected = React.useMemo(() => identifyTriad(event), [event]);
  const selected = choice || detected || major;
  const { root, quality } = selected;
  const notes = React.useMemo(() => formation(selected), [selected]);
  const practicing = step === 1 || step === 2;
  const label = notes[0].note + quality;
  const midi = notes.map((n) => n.midi);
  function change(next: Triad) {
    compare(notes);
    setChoice(next);
    hear(
      formation(next).map((n) => n.midi),
      0,
    );
  }
  function pick(pc: number) {
    if (!practicing) {
      advance(0);
      change({ root: pc, quality });
      return;
    }
    if (step === 1 && pc === 4) {
      advance(2);
      explain("");
      hear([notes[1].midi]);
    } else if (step === 2 && pc === 3) {
      advance(3);
      explain("");
      change({ root: 0, quality: "m" });
    } else
      explain(
        step === 1
          ? "Tente a terça, entre Dó e Sol."
          : "Volte uma casa a partir de Mi no sentido anti-horário.",
      );
  }
  function follow() {
    setChoice(null);
    compare(null);
    advance(0);
    explain("");
  }
  const lowestFret = Math.min(...notes.map((n) => n.fret));
  return (
    <Tool id="triads">
      <p>
        Cada passo no círculo cromático vale um semitom. Escolha a fundamental e
        compare os tipos de tríade.
      </p>
      {step > 0 && (
        <div className="practiceBox" aria-live="polite">
          {step === 1
            ? "Qual nota precisa descer um semitom para formar Dó menor? Selecione a nota no círculo."
            : step === 2
              ? "Agora mova Mi para Mi♭. Selecione Mi♭ no círculo."
              : "Acertou! Mi desceu para Mi♭. A terça passou de quatro para três semitons. Dó e Sol ficaram no lugar."}
          {hint && <p>{hint}</p>}
          <div className="triadActions">
            <button onClick={() => hear(midi, 0.42)}>
              Ouvir as três notas
            </button>
            {step === 3 && (
              <button
                onClick={() => {
                  setChoice(major);
                  compare(null);
                  advance(1);
                }}
              >
                Repetir exercício
              </button>
            )}
            <button onClick={follow}>Explorar livremente</button>
            <button onClick={resume}>Voltar ao estudo</button>
          </div>
        </div>
      )}
      {!choice && (!detected || detected.manual) && (
        <p>
          {detected
            ? "Nota isolada. Experimente uma tríade maior a partir dela."
            : "Sem tríade inequívoca. Dó maior é um exemplo. Escolha outra fundamental no círculo."}
        </p>
      )}
      <div className="harmonic triadLayout">
        <div
          className="noteCircle chromatic"
          role="group"
          aria-label="Círculo cromático"
        >
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <polygon
              points={notes.map((n) => points[n.pc].join(",")).join(" ")}
            />
          </svg>
          {points.map(([x, y], pc) => {
            const index = notes.findIndex((n) => n.pc === pc);
            const name =
              notes[index]?.name || (pc === 3 && practicing ? "Mi♭" : sol[pc]);
            return (
              <button
                key={pc}
                style={{ left: x + "%", top: y + "%" }}
                aria-pressed={pc === root}
                data-degree={index}
                aria-label={name + (index < 0 ? "" : " · " + roles[index])}
                onClick={() => pick(pc)}
              >
                {name}
              </button>
            );
          })}
          <div>
            <strong>{label}</strong>
            <br />
            {notes[0].name} · {triadTypes[quality].name}
          </div>
        </div>
        <div className="triadInfo">
          <div className="triadActions">
            {qualities.map(([q, type]) => (
              <button
                key={q}
                disabled={practicing}
                aria-pressed={q === quality}
                onClick={() => {
                  advance(0);
                  change({ ...selected, quality: q });
                }}
              >
                {type.name}
              </button>
            ))}
          </div>
          <p>Semitons a partir da fundamental</p>
          <div className="degreeList">
            {notes.map((n, i) => {
              const old = before?.[i];
              const delta = old ? n.step - old.step : 0;
              return (
                <button
                  key={i}
                  onClick={() => (practicing ? pick(n.pc) : hear([n.midi]))}
                >
                  <b>{n.name}</b>
                  <span>
                    {roles[i]} {i > 0 && distances[n.step].toLowerCase()}
                  </span>
                  <strong>{n.step}</strong>
                  <Volume2 size={17} />
                  {old && before[0].pc === root && (
                    <small>
                      {delta === 0
                        ? "Mantém " + n.name
                        : old.name +
                          " → " +
                          n.name +
                          " (" +
                          (delta > 0 ? "+" : "") +
                          delta +
                          ")"}
                    </small>
                  )}
                </button>
              );
            })}
          </div>
          <div className="triadActions">
            <button onClick={() => hear(midi, 0)}>
              <Volume2 size={17} />
              Ouvir acorde
            </button>
            <button onClick={() => hear(midi, 0.42)}>
              <AudioLines size={17} />
              Arpejar
            </button>
            {choice && !step && <button onClick={follow}>Seguir estudo</button>}
          </div>
        </div>
      </div>
      <div className="positions">
        <div>
          <h3>Piano</h3>
          <div className="keyMap" aria-label="Notas no piano" role="img">
            {names.map((key, pc) => {
              const n = notes.find((n) => n.pc === pc);
              return (
                <span
                  key={key}
                  className={
                    (key.length > 1 ? "accidental " : "") + (n ? "marked" : "")
                  }
                >
                  {n?.note}
                </span>
              );
            })}
          </div>
        </div>
        <div>
          <h3>Violão · cordas agudas</h3>
          {notes
            .slice()
            .reverse()
            .map((n) => (
              <div className="stringPosition" key={n.string}>
                <span>
                  {n.string}ª · casa {n.fret}
                </span>
                <div className="miniString">
                  {Array.from({ length: 4 }, (_, i) => (
                    <span key={i}>
                      {lowestFret + i === n.fret && <b>{n.name}</b>}
                    </span>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </Tool>
  );
}
