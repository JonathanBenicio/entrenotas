import { Alignment } from "./Alignment.jsx";
import React, { useMemo, useState } from "react";
import { parseChart, transpose, chordNotes, voicings } from "./charts";

export function useSync(song, time) {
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
    if (Number.isFinite(t) && t <= time && t >= prior && i < symbols.length) {
      index = i;
      prior = t;
    }
  });
  const label = index < 0 ? null : transpose(symbols[index], chart.shift);
  const event = useMemo(
    () =>
      label && chart.follow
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
    edit(patch) {
      Object.assign(chart, patch);
      update((n) => n + 1);
    },
  };
}
export function Sync({ sync, song, time, seek, reset }) {
  const { symbols, marks, index, edit } = sync;
  const [pos, select] = useState(0),
    [msg, report] = useState("");
  function mark(value) {
    const next = [...marks];
    next[pos] = value;
    const valid = next.filter(Number.isFinite);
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
              {Number.isFinite(marks[i])
                ? marks[i].toFixed(2) + " s"
                : "sem marca"}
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
        {Number.isFinite(marks[pos]) && (
          <>
            <button onClick={() => seek(marks[pos])}>Ouvir posição</button>
            <button onClick={() => mark(marks[pos] - 0.05)}>−50 ms</button>
            <button onClick={() => mark(marks[pos] + 0.05)}>+50 ms</button>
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
export function Range({ song, time, seek }) {
  const [, update] = useState(0);
  const { a, b } = song.range || {};
  function set(range) {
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
