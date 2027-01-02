import React, { useState, useEffect, useRef } from "react";
import { chordNotes, transpose } from "./charts";
import {
  preserve,
  type AlignmentRequest,
  type AlignmentResponse,
  type Marks,
} from "./alignment.ts";
interface AlignmentProps {
  song: Pick<AlignmentRequest, "duration" | "events"> & {
    chart: { shift: number; follow?: boolean };
  };
  sync: {
    marks: Marks;
    symbols: string[];
    edit: (change: { times: Marks; follow?: boolean }) => void;
  };
  seek: (seconds: number) => void;
  reset: () => void;
}
type Suggestion =
  | { busy: true; times?: never; error?: never }
  | (AlignmentResponse & { busy?: false });

export function Alignment({ song, sync, seek, reset }: AlignmentProps) {
  const { marks, symbols, edit } = sync;
  const [result, setResult] = useState<Suggestion | null>(null),
    [undo, setUndo] = useState<{
      before: Marks;
      after: number[];
      follow?: boolean;
    } | null>(null);
  const worker = useRef<Worker | null>(null);
  function stop() {
    worker.current?.terminate();
    worker.current = null;
  }
  useEffect(() => stop, []);
  function suggest() {
    setResult({ busy: true });
    try {
      const w = new Worker(new URL("./alignment.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.current = w;
      w.onmessage = ({ data }: MessageEvent<AlignmentResponse>) => {
        if (worker.current !== w) return;
        setResult(data);
        stop();
      };
      w.onerror = () => {
        if (worker.current !== w) return;
        setResult({ error: "Falha ao alinhar." });
        stop();
      };
      w.postMessage({
        duration: song.duration,
        events: song.events,
        chords: symbols.map((s) => chordNotes(transpose(s, song.chart.shift))),
      } satisfies AlignmentRequest);
    } catch {
      stop();
      setResult({ error: "Não foi possível iniciar o alinhamento." });
    }
  }
  const times = result?.times;
  const merged = times && preserve(times, marks);
  return (
    <div>
      <button disabled={result?.busy} onClick={suggest}>
        Sugerir tempos (DTW)
      </button>
      {result?.busy && (
        <button
          onClick={() => {
            stop();
            setResult(null);
          }}
        >
          Cancelar alinhamento
        </button>
      )}
      {result?.error && <p role="alert">{result.error}</p>}
      {times && (
        <>
          <p>
            Estimativa para a cifra completa. Toque para ouvir. O desvio compara
            a sugestão com a marca existente.
          </p>
          <div
            className="chartOptions"
            style={{ maxHeight: 180, overflow: "auto" }}
          >
            {times.map((t, i) => (
              <button key={i} onClick={() => seek(t)}>
                {i + 1}. {symbols[i]} · {t.toFixed(2)} s{" "}
                {Number.isFinite(marks[i]) &&
                  "· Δ " + Math.round((t - (marks[i] ?? t)) * 1000) + " ms"}
              </button>
            ))}
          </div>
          {!merged && (
            <p>
              Há conflito com a ordem das marcas existentes. Ajuste os pontos
              antes de aplicar.
            </p>
          )}
          <button
            disabled={
              !merged || times.every((_, i) => Number.isFinite(marks[i]))
            }
            onClick={() => {
              if (!merged) return;
              setUndo({
                before: marks,
                after: merged,
                follow: song.chart.follow,
              });
              edit({ times: merged, follow: true });
              reset();
              setResult(null);
            }}
          >
            Preencher lacunas
          </button>
          <button onClick={() => setResult(null)}>Descartar sugestões</button>
        </>
      )}
      {undo && (
        <button
          onClick={() => {
            const changed = marks !== undo.after;
            edit({
              times: marks.map((t, i) =>
                t === undo.after[i] ? (undo.before[i] ?? null) : t,
              ),
              follow: changed ? song.chart.follow : undo.follow,
            });
            reset();
            setUndo(null);
          }}
        >
          Desfazer alinhamento
        </button>
      )}
    </div>
  );
}
