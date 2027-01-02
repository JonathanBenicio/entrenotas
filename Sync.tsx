import { Alignment } from "./Alignment.tsx";
import React, { useMemo, useState } from "react";
import { parseChart, transpose, chordNotes, voicings } from "./charts";

import type { ChartData } from "./charts";
import type { AlignmentRequest, Marks } from "./alignment";

export interface PlaybackProps {
  time: number;
  seek: (seconds: number) => void;
}

export interface SyncProps extends PlaybackProps {
  song: Pick<AlignmentRequest, "duration" | "events"> & { chart: ChartData };
  sync: ReturnType<typeof useSync>;
  reset: () => void;
}

function isTime(t: number | null | undefined): t is number {
  return typeof t === "number" && Number.isFinite(t);
}

export function useSync(song: { chart?: ChartData }, time: number) {
  const [, update] = useState(0);
  const chart = song.chart;
  const symbols = useMemo(
    () => (chart ? parseChart(chart.text).symbols : []),
    [chart],
  );
  const marks = chart?.times || [];
  let index = -1,
    prior = -1;
  marks.forEach((t, i) => {
    if (isTime(t) && t <= time && t >= prior && i < symbols.length) {
      index = i;
      prior = t;
    }
  });
  const label =
    !chart || index < 0 ? null : transpose(symbols[index], chart.shift);
  const event = useMemo(
    () =>
      label && chart?.follow
        ? {
            label,
            ...(voicings(label, chart.capo)[0] || { notes: chordNotes(label) }),
          }
        : null,
    [label, chart?.capo, chart?.follow],
  );
  return {
    symbols,
    marks,
    index,
    event,
    edit(patch: { times?: Marks; follow?: boolean }) {
      if (!chart) return;
      Object.assign(chart, patch);
      update((n) => n + 1);
    },
  };
}
export function Sync({ sync, song, time, seek, reset }: SyncProps) {
  const { symbols, marks, index, edit } = sync;
  const [pos, select] = useState(0),
    [msg, report] = useState("");
  const selected = marks[pos];
  function mark(value: number | null) {
    const next = Array.from(
      { length: Math.max(pos + 1, marks.length) },
      (_, i) => marks[i] ?? null,
    );
    next[pos] = value;
    const valid = next.filter(isTime);
    if (
      valid.some((t, i) => t < 0 || t >= song.duration || t <= valid[i - 1])
    ) {
      report("Mantenha as marcações em ordem e dentro da música.");
      return false;
    }
    report("");
    edit({ times: next, follow: true });
    reset();
  }
  if (!symbols.length) return null;
  return (
    <details className="sync">
      <summary>Sincronizar cifra</summary>
      <p>
        Selecione o primeiro acorde, posicione o player na entrada dele e use
        Marcar agora. Repita a cada mudança.
      </p>
      <Alignment
        key={JSON.stringify([song.chart.text, song.chart.shift])}
        song={song}
        sync={sync}
        seek={seek}
        reset={reset}
      />
      <div className="chartOptions">
        <select
          aria-label="Acorde a marcar"
          value={pos}
          onChange={(e) => select(+e.target.value)}
        >
          {symbols.map((s, i) => (
            <option key={i} value={i}>
              {i + 1}. {s} ·{" "}
              {isTime(marks[i]) ? marks[i].toFixed(2) + " s" : "sem marca"}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            if (mark(time) !== false)
              select(Math.min(pos + 1, symbols.length - 1));
          }}
        >
          Marcar agora
        </button>
        {isTime(selected) && (
          <>
            <button onClick={() => seek(selected)}>Ouvir posição</button>
            <button onClick={() => mark(selected - 0.05)}>−50 ms</button>
            <button onClick={() => mark(selected + 0.05)}>+50 ms</button>
            <button onClick={() => mark(null)}>Limpar marca</button>
          </>
        )}
        <label>
          <input
            type="checkbox"
            checked={!!song.chart.follow}
            onChange={(e) => {
              edit({ follow: e.target.checked });
              reset();
            }}
          />{" "}
          Usar cifra no instrumento
        </label>
      </div>
      {msg && <p role="alert">{msg}</p>}
      <small>
        {index >= 0 ? "Acorde " + (index + 1) + " · " : ""}Salve o estudo na
        biblioteca para guardar as marcações.
      </small>
    </details>
  );
}
type LoopRange = { a: number; b?: number };
export function Range({
  song,
  time,
  seek,
}: PlaybackProps & { song: { range?: LoopRange } }) {
  const [, update] = useState(0);
  const { a, b } = song.range || {};
  function set(range: LoopRange | undefined) {
    song.range = range;
    update((i) => i + 1);
  }
  return (
    <details className="sync" open>
      <summary>Repetir trecho A–B</summary>
      <p>
        Marque A no início da troca e B ao final. Experimente de 0 a 5 segundos
        em Horizonte e pressione Reproduzir.
      </p>
      <div className="chartOptions">
        <button onClick={() => set({ a: time })}>
          Marcar A {a?.toFixed(2)}
        </button>
        <button
          disabled={a == null || time < a + 0.25}
          onClick={() => {
            if (a == null) return;
            set({ a, b: time });
            seek(a);
          }}
        >
          Marcar B {b?.toFixed(2)}
        </button>
        <button onClick={() => set(undefined)}>Limpar trecho</button>
        {b != null && <span>Repetição ativa</span>}
      </div>
    </details>
  );
}
