import React, { useState } from "react";
import { names } from "./music";
export function validateTabs(tabs) {
  if (!tabs) return;
  const valid = (val) => Number.isInteger(val) && val >= 0 && val <= 127;
  if (
    !Array.isArray(tabs) ||
    !tabs.length ||
    tabs.length > 128 ||
    !tabs.every(
      (t) =>
        typeof t.name === "string" &&
        valid(t.capo) &&
        Array.isArray(t.tuning) &&
        t.tuning.length &&
        t.tuning.length <= 16 &&
        t.tuning.every(valid) &&
        Array.isArray(t.bars) &&
        t.bars.length &&
        t.bars.length <= 5000 &&
        t.bars.every(
          (b) =>
            Array.isArray(b) &&
            b.length <= 512 &&
            b.every(
              (col) =>
                Array.isArray(col) &&
                col.length === t.tuning.length &&
                col.every(
                  (n) => n === null || (valid(n.fret) && valid(n.pitch)),
                ),
            ),
        ),
    )
  )
    throw Error();
  return tabs;
}
export function TabPicker({ song, close }) {
  const [status, set] = useState("");
  async function upload(file) {
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw Error();
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (
        !/FICHIER GUITAR PRO v[345]\./.test(
          new TextDecoder().decode(bytes.slice(0, 32)),
        )
      )
        throw Error();
      set("Lendo tablatura…");
      const { importer } = await import("@coderline/alphatab/core");
      const score = importer.ScoreLoader.loadScoreFromBytes(bytes);
      const tracks = score.tracks.flatMap((track) =>
        track.staves
          .filter((s) => s.tuning?.length && !s.isPercussion)
          .map((staff) => {
            const tuning = staff.tuning;
            const bars = staff.bars.map((bar) => {
              const times = new Map();
              for (const voice of bar.voices)
                for (const beat of voice.beats) {
                  const tick = beat.displayStart;
                  if (!times.has(tick))
                    times.set(
                      tick,
                      tuning.map(() => null),
                    );
                  for (const n of beat.notes)
                    if (n.string > 0)
                      times.get(tick)[tuning.length - n.string] = {
                        fret: n.fret,
                        pitch: n.realValue,
                      };
                }
              return [...times.entries()]
                .sort(([a], [b]) => a - b)
                .map(([, notes]) => notes);
            });
            return {
              name: track.name || "Cordas",
              capo: staff.capo,
              tuning,
              bars,
            };
          }),
      );
      song.tabs = validateTabs(tracks);
      close();
    } catch {
      set("Escolha um arquivo GP3, GP4 ou GP5 com parte de cordas, até 5 MB.");
    }
  }
  return (
    <div className="library">
      <p>
        As cordas e casas seguem a afinação do arquivo. Salve na biblioteca para
        manter a tablatura no estudo.
      </p>
      <input
        type="file"
        accept=".gp3,.gp4,.gp5"
        onChange={(e) => upload(e.target.files[0])}
      />
      {status && <p role="status">{status}</p>}
      {song.tabs && (
        <button
          className="link"
          onClick={() => {
            delete song.tabs;
            close();
          }}
        >
          Remover tablatura
        </button>
      )}
    </div>
  );
}
export function GuitarPro({ tabs, preview }) {
  const [track, select] = useState(0),
    [bar, go] = useState(0);
  const { name, tuning, capo, bars } = tabs[track];
  return (
    <section className="gp">
      <h2>Tablatura · {name}</h2>
      <div className="chartOptions">
        <select
          aria-label="Pista GP"
          value={track}
          onChange={(e) => {
            select(+e.target.value);
            go(0);
          }}
        >
          {tabs.map((t, i) => (
            <option key={i} value={i}>
              {i + 1} · {t.name}
            </option>
          ))}
        </select>
        <button disabled={!bar} onClick={() => go(bar - 1)}>
          Anterior
        </button>
        <span>
          Compasso {bar + 1} de {bars.length}
        </span>
        <button disabled={bar + 1 >= bars.length} onClick={() => go(bar + 1)}>
          Seguinte
        </button>
      </div>
      <p>
        Capotraste {capo} · Toque em uma coluna para ouvir as notas da pista. O
        braço virtual usa a afinação padrão.
      </p>
      <div className="gpBars">
        <div>
          {tuning.map((n, i) => (
            <div key={i}>
              {names[n % 12]}
              {Math.floor(n / 12) - 1}
            </div>
          ))}
        </div>
        {bars[bar].map((col, i) => (
          <button
            key={i}
            disabled={!col.some(Boolean)}
            onClick={() =>
              preview({
                notes: col
                  .filter(Boolean)
                  .map((n) => n.pitch)
                  .reverse(),
              })
            }
          >
            {col.map((n, j) => (
              <span key={j}>{n?.fret ?? "─"}</span>
            ))}
          </button>
        ))}
      </div>
    </section>
  );
}
