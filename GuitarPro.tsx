import React, { useState } from "react";
import { names } from "./music";
import type { NoteEvent } from "./types/music";

interface TabNote {
  fret: number;
  pitch: number;
}

type Column = (TabNote | null)[];

interface TabTrack {
  name: string;
  capo: number;
  tuning: number[];
  bars: Column[][];
}

function valid(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 127
  );
}

function isCell(note: unknown): note is TabNote | null {
  return (
    note === null ||
    (typeof note === "object" &&
      "fret" in note &&
      valid(note.fret) &&
      "pitch" in note &&
      valid(note.pitch))
  );
}

function isTrack(track: unknown): track is TabTrack {
  if (
    !track ||
    typeof track !== "object" ||
    !("name" in track) ||
    typeof track.name !== "string" ||
    !("capo" in track) ||
    !valid(track.capo) ||
    !("tuning" in track) ||
    !Array.isArray(track.tuning) ||
    !("bars" in track) ||
    !Array.isArray(track.bars)
  )
    return false;
  const { tuning, bars } = track;
  return (
    tuning.length > 0 &&
    tuning.length <= 16 &&
    tuning.every(valid) &&
    bars.length > 0 &&
    bars.length <= 5000 &&
    bars.every(
      (bar: unknown) =>
        Array.isArray(bar) &&
        bar.length <= 512 &&
        bar.every(
          (col: unknown) =>
            Array.isArray(col) &&
            col.length === tuning.length &&
            col.every(isCell),
        ),
    )
  );
}

export function validateTabs(tabs: unknown): TabTrack[] | undefined {
  if (tabs == null) return;
  if (
    !Array.isArray(tabs) ||
    !tabs.length ||
    tabs.length > 128 ||
    !tabs.every(isTrack)
  )
    throw Error();
  return tabs;
}
export async function readTabs(file: File) {
  if (file.size > 5 * 1024 * 1024) throw Error();
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (
    !/FICHIER GUITAR PRO v[345]\./.test(
      new TextDecoder().decode(bytes.slice(0, 32)),
    )
  )
    throw Error();

  const { importer } = await import("@coderline/alphatab/core");
  const score = importer.ScoreLoader.loadScoreFromBytes(bytes);
  const tracks = score.tracks.flatMap((track) =>
    track.staves
      .filter((s) => s.tuning?.length && !s.isPercussion)
      .map((staff) => {
        const tuning = staff.tuning;
        const bars = staff.bars.map((bar) => {
          const times = new Map<number, Column>();
          for (const voice of bar.voices)
            for (const beat of voice.beats) {
              const tick = beat.displayStart;
              let column = times.get(tick);
              if (!column) {
                column = tuning.map(() => null);
                times.set(tick, column);
              }
              for (const n of beat.notes)
                if (n.string > 0 && n.string <= tuning.length)
                  column[tuning.length - n.string] = {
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
  return validateTabs(tracks);
}
export function TabPicker({
  song,
  close,
}: {
  song: { tabs?: TabTrack[] };
  close: () => void;
}) {
  const [status, set] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    try {
      set("Lendo tablatura…");
      song.tabs = await readTabs(file);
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
        onChange={(e) => upload(e.target.files?.[0])}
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
export function GuitarPro({
  tabs,
  preview,
}: {
  tabs: TabTrack[];
  preview: (event: NoteEvent) => void;
}) {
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
                  .filter((n) => n !== null)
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
