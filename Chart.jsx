import React, { useState, useMemo, useRef } from "react";
import { parseChart, readChart, chordNotes } from "./charts";
export function ChartEditor({ song, close }) {
  const [text, set] = useState(song.chart?.text || ""),
    [original, remember] = useState(song.chart?.original),
    [link, url] = useState(song.chart?.link || ""),
    [error, report] = useState("");
  const file = useRef();
  const parsed = useMemo(() => parseChart(text), [text]);
  async function importText(f) {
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
    const chart = readChart({ text, link, original });
    if (!chart) return report("Use um endereço HTTPS válido.");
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
        onChange={(e) => importText(e.target.files[0])}
      />
      <button className="link" onClick={() => file.current.click()}>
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
export function Chart({ song, preview }) {
  const chart = song.chart;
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
      <div className="chartLines">
        {lines.map((line, i) => (
          <div key={i}>
            {line.map((t, j) =>
              typeof t === "string" ? (
                t
              ) : (
                <button
                  key={j}
                  onClick={() =>
                    preview({ label: t.name, notes: chordNotes(t.name) })
                  }
                >
                  {t.name}
                </button>
              ),
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
