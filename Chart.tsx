import { Sync, type SyncProps } from "./Sync.tsx";
import type { NoteEvent } from "./types/music";
import React, { useState, useMemo, useRef } from "react";
import {
  parseChart,
  readChart,
  chordNotes,
  transpose,
  voicings,
  type ChartData,
} from "./charts";
export function ChartEditor({
  song,
  close,
}: {
  song: { chart?: ChartData };
  close: () => void;
}) {
  const [text, set] = useState(song.chart?.text || ""),
    [original, remember] = useState(song.chart?.original),
    [link, url] = useState(song.chart?.link || ""),
    [error, report] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => parseChart(text), [text]);
  async function importText(f?: File) {
    if (!f) return;
    try {
      if (f.size > 100000) throw Error();
      const data = await f.text();
      set(data);
      remember(data);
      report("");
    } catch {
      report(
        "Não foi possível abrir o arquivo. Escolha texto UTF-8 de até 100 kB.",
      );
    }
  }
  function save() {
    const chart = readChart({ ...song.chart, text, link, original });
    if (!chart) return report("Use um endereço HTTPS válido.");
    if (song.chart?.text !== text) {
      chart.times = [];
      chart.follow = false;
    }
    song.chart = text || link ? chart : undefined;
    close();
  }
  return (
    <div className="library">
      <input
        hidden
        ref={file}
        type="file"
        accept=".txt,.cho,.chopro,.chordpro,.crd"
        onChange={(e) => importText(e.target.files?.[0])}
      />
      <button className="link" onClick={() => file.current?.click()}>
        Abrir TXT ou ChordPro
      </button>
      <textarea
        maxLength={100000}
        aria-label="Texto da cifra"
        placeholder="Digite acordes separados por espaços ou entre colchetes."
        rows={8}
        value={text}
        onChange={(e) => set(e.target.value)}
      />
      <input
        aria-label="Referência HTTPS"
        placeholder="Link de referência HTTPS (opcional)"
        type="url"
        value={link}
        onChange={(e) => url(e.target.value)}
      />
      <small>
        {parsed.symbols.length} acordes · {parsed.unknown.length} marcações
        entre colchetes sem reconhecimento
      </small>
      <div className="chartPreview">
        {parsed.symbols.slice(0, 18).join("  ")}
      </div>
      {original !== undefined && (
        <button className="link" onClick={() => set(original)}>
          Restaurar texto original
        </button>
      )}
      {error && <span role="alert">{error}</span>}
      <button className="primary" onClick={save}>
        Aplicar ao estudo
      </button>
      <small>
        Salve em Minha biblioteca para manter as alterações ao sair.
      </small>
    </div>
  );
}
interface ChartProps extends Omit<SyncProps, "reset"> {
  preview: (event: (NoteEvent & { shape?: number[] }) | null) => void;
}

export function Chart({ song, preview, sync, time, seek }: ChartProps) {
  const chart = song.chart;
  const [prefs, change] = useState({ shift: chart.shift, capo: chart.capo });
  const [active, setActive] = useState<string | null>(null);
  const { shift, capo } = prefs;
  function adjust(patch: Partial<typeof prefs>) {
    const next = { ...prefs, ...patch };
    Object.assign(chart, next);
    change(next);
    setActive(null);
    preview(null);
  }
  const positions = useMemo(
    () => (active ? voicings(active, capo) : []),
    [active, capo],
  );
  function select(name: string) {
    const label = transpose(name, shift);
    setActive(label);
    preview({
      label,
      ...(voicings(label, capo)[0] || { notes: chordNotes(label) }),
    });
  }

  const { metadata: m, lines } = useMemo(() => parseChart(chart.text), [chart]);
  return (
    <section className="chart">
      <div className="heading">
        <h2>{m.title || m.t || "Minha cifra"}</h2>
        {chart.link && (
          <a
            className="link"
            href={chart.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Referência ↗
          </a>
        )}
      </div>
      <p>{[m.artist, m.key].filter(Boolean).join(" · ")}</p>
      <div className="chartOptions">
        <label>
          Semitons{" "}
          <select
            value={shift}
            onChange={(e) => adjust({ shift: +e.target.value })}
          >
            {Array.from({ length: 23 }, (_, i) => (
              <option key={i} value={i - 11}>
                {i - 11}
              </option>
            ))}
          </select>
        </label>
        <label>
          Capotraste{" "}
          <select
            value={capo}
            onChange={(e) => adjust({ capo: +e.target.value })}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        <button className="link" onClick={() => adjust({ shift: 0, capo: 0 })}>
          Tom original
        </button>
      </div>
      <p>
        Forma exibida · Áudio original inalterado
        {active && " · Som do acorde " + active}
      </p>
      {active && (
        <div className="chartOptions">
          {positions.length
            ? positions.map((v) => (
                <button
                  title="Casas físicas da corda grave à aguda"
                  key={v.key}
                  onClick={() => preview({ ...v, label: active })}
                >
                  {v.shape
                    .slice()
                    .reverse()
                    .map((f) => (f < 0 ? "×" : f))
                    .join(" ")}
                </button>
              ))
            : "Sem digitação completa nesta região."}
        </div>
      )}
      <Sync
        key={song.chart.text}
        sync={sync}
        song={song}
        time={time}
        seek={seek}
        reset={() => preview(null)}
      />
      <div className="chartLines">
        {lines.map((line, i) => (
          <div key={i}>
            {line.map((t, j) =>
              typeof t === "string" ? (
                t
              ) : (
                <button
                  aria-current={sync.index === t.index}
                  key={j}
                  onClick={() => select(t.name)}
                >
                  {transpose(t.name, shift - capo)}
                </button>
              ),
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
