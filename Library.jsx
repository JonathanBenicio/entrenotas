import { corrected } from "./corrections";
import Search from "./Search.jsx";
import { validateTabs } from "./GuitarPro.jsx";
import { validateSheet } from "./Sheet.jsx";
import { readChart } from "./charts.js";
import React, { useState, useEffect, useRef } from "react";
import Dexie from "dexie";
import { chordTrack } from "./harmony";
const db = new Dexie("EntreNotas");
db.version(1).stores({ studies: "id", media: "id" });
const id = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
const validTime = (x, max) => Number.isFinite(x) && x >= 0 && x <= max;
function record(song, time, marks) {
  const { title, events, duration, key, bpm, meter, wave } = song;
  return {
    version: 1,
    range: song.range,
    corrections: song.corrections,
    tabs: song.tabs,
    sheet: song.sheet,
    offset: song.offset,
    chart: song.chart,
    title,
    events,
    duration,
    key,
    bpm,
    meter,
    wave,
    position: time,
    marks,
    poly: !!song.analysis,
    recording: !!song.recording,
  };
}
export function decode(data) {
  const {
    title,
    duration,
    key,
    position,
    marks,
    events,
    meter,
    bpm,
    wave,
    poly,
    recording,
  } = data;
  if (
    data.version !== 1 ||
    typeof title !== "string" ||
    !validTime(duration, 86400) ||
    !duration ||
    !Number.isInteger(key) ||
    key < 0 ||
    key > 11 ||
    !validTime(position, duration) ||
    !Array.isArray(marks) ||
    !marks.every((t) => validTime(t, duration)) ||
    !Array.isArray(events) ||
    !events.length ||
    events.length > 200000
  )
    throw Error();
  if (data.sheet) validateSheet(data.sheet);
  const clean = events.map(({ time, end, notes, strength }, i) => {
    if (
      !validTime(time, duration) ||
      !validTime(end, duration + 0.001) ||
      end < time ||
      time < (events[i - 1]?.time || 0) ||
      !Array.isArray(notes) ||
      notes.length > 128 ||
      notes.some((n) => !Number.isInteger(n) || n < 0 || n > 127)
    )
      throw Error();
    return {
      time,
      end,
      notes,
      strength:
        Array.isArray(strength) && strength.every((x) => validTime(x, 1))
          ? strength
          : undefined,
    };
  });
  const chords = poly ? chordTrack(clean, duration) : [];
  corrected(clean, data.corrections?.Notas, duration);
  corrected(chords, data.corrections?.Acordes, duration);
  return {
    corrections: data.corrections,
    id: id(),
    range:
      validTime(data.range?.a, duration) &&
      validTime(data.range?.b, duration) &&
      data.range.b >= data.range.a + 0.25
        ? { a: data.range.a, b: data.range.b }
        : undefined,
    tabs: validateTabs(data.tabs),
    sheet: data.sheet || undefined,
    offset: Number.isFinite(data.offset) ? data.offset : 0,
    chart: readChart(data.chart),
    title: title.slice(0, 250),
    artist: typeof data.artist === "string" ? data.artist.slice(0, 250) : "",
    duration,
    key,
    position,
    marks,
    events: clean,
    recording: !!recording,
    imported: true,
    bpm: Number.isFinite(bpm) ? bpm : undefined,
    meter: typeof meter === "string" ? meter : undefined,
    wave:
      Array.isArray(wave) &&
      wave.length === 180 &&
      wave.every((n) => validTime(n, 2))
        ? wave
        : undefined,
    analysis: poly ? { events: clean, chords, parts: [] } : null,
  };
}
function download(data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  a.download = data.title + ".entrenotas.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export default function Library({
  song,
  time,
  load,
  seek,
  pause,
  add,
  remove,
  close,
}) {
  const [items, list] = useState([]),
    [error, report] = useState(""),
    [keep, setKeep] = useState(!!song.storedAudio),
    [space, setSpace] = useState(null);
  const [title, setTitle] = useState(song.title),
    [artist, setArtist] = useState(song.artist || ""),
    [query, filter] = useState("");
  const [marks, setMarks] = useState(song.marks || []);
  const input = useRef(),
    attach = useRef();
  const refresh = () =>
    db.studies
      .toArray()
      .then(list)
      .catch(() =>
        report(
          "Armazenamento local indisponível. Você ainda pode exportar o estudo.",
        ),
      );
  useEffect(() => {
    refresh();
    navigator.storage
      ?.estimate?.()
      .then(({ quota, usage }) => setSpace(quota - usage))
      .catch(() => {});
  }, []);
  const data = () => ({
    ...record(song, time, marks),
    title: title.trim() || song.title,
    artist,
  });
  async function save() {
    const sid = song.id || id();
    try {
      const media =
        keep && song.file
          ? { id: sid, file: song.file, parts: song.analysis?.parts }
          : null;
      await db.transaction("rw", db.studies, db.media, async () => {
        await db.studies.put({ ...data(), id: sid, storedAudio: !!media });
        if (media) await db.media.put(media);
        else await db.media.delete(sid);
      });
      Object.assign(song, {
        title: data().title,
        artist,
        id: sid,
        marks,
        storedAudio: !!media,
      });
      await refresh();
      report("Estudo salvo neste navegador.");
    } catch {
      report(
        "Não foi possível salvar. Confira o espaço livre ou exporte o estudo.",
      );
    }
  }
  async function restore(row) {
    try {
      const s = decode(row);
      const media = await db.media.get(row.id);
      s.id = row.id;
      s.storedAudio = !!media;
      if (media) {
        s.file = media.file;
        s.audio = new Audio(URL.createObjectURL(s.file));
        if (s.analysis) s.analysis.parts = media.parts || [];
      }
      add(s);
    } catch {
      report("Não foi possível restaurar o estudo.");
    }
  }
  async function erase(row) {
    if (!confirm("Excluir o estudo salvo e seu áudio deste navegador?")) return;
    try {
      await db.transaction("rw", db.studies, db.media, async () => {
        await db.studies.delete(row.id);
        await db.media.delete(row.id);
      });
      if (row.id === song.id) remove(song);
      await refresh();
    } catch {
      report("Falha ao excluir o estudo.");
    }
  }
  async function reconnect(file) {
    if (!file) return;
    const url = URL.createObjectURL(file),
      track = new Audio(url);
    try {
      await new Promise((ok, fail) => {
        track.onloadedmetadata = ok;
        track.onerror = fail;
      });
      if (Math.abs(track.duration - song.duration) > 0.5) throw Error();
      add({ ...song, audio: track, file, position: time, marks });
    } catch {
      URL.revokeObjectURL(url);
      report("Selecione o áudio original com a mesma duração.");
    }
  }
  async function upload(file) {
    if (!file) return;
    try {
      if (file.size > 32 * 1024 * 1024) throw Error();
      add(decode(JSON.parse(await file.text())));
    } catch {
      report("Arquivo de estudo inválido ou maior que 32 MB.");
    }
  }
  return (
    <div className="library">
      <input
        className="studyInput"
        maxLength={250}
        aria-label="Título do estudo"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        className="studyInput"
        maxLength={250}
        placeholder="Artista"
        aria-label="Artista"
        value={artist}
        onChange={(e) => setArtist(e.target.value)}
      />
      {__LOCAL__ && (
        <Search {...{ song, title, setTitle, artist, setArtist }} />
      )}
      <p>
        Posição atual · {time.toFixed(1)} s{" "}
        {space !== null && " · " + Math.floor(space / 1048576) + " MB livres"}
      </p>
      <button
        className="link"
        onClick={() =>
          setMarks([...new Set([...marks, time])].sort((a, b) => a - b))
        }
      >
        + Marcar posição
      </button>
      {marks.map((t) => (
        <div className="row" key={t}>
          <button
            className="item"
            onClick={() => {
              close();
              seek(t);
            }}
          >
            Ir para {t.toFixed(1)} s
          </button>
          <button
            aria-label="Excluir marca"
            onClick={() => setMarks(marks.filter((x) => x !== t))}
          >
            ×
          </button>
        </div>
      ))}
      {song.file && (
        <label>
          <input
            type="checkbox"
            checked={keep}
            onChange={(e) => setKeep(e.target.checked)}
          />{" "}
          Guardar também áudio e camadas
        </label>
      )}
      {song.recording && !song.audio && (
        <button className="link" onClick={() => attach.current.click()}>
          Associar áudio original
        </button>
      )}
      <input
        ref={attach}
        type="file"
        hidden
        accept="audio/*"
        onChange={(e) => reconnect(e.target.files[0])}
      />
      <button className="primary" onClick={save}>
        Salvar estudo
      </button>
      <button className="link" onClick={() => download(data())}>
        Exportar JSON sem áudio
      </button>
      <button className="link" onClick={() => input.current.click()}>
        Restaurar JSON
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept=".json"
        onChange={(e) => upload(e.target.files[0])}
      />
      {error && <div role="status">{error}</div>}
      <h3>Estudos salvos</h3>
      {!items.length && <small>Nenhum estudo salvo neste navegador.</small>}
      <input
        className="studyInput"
        type="search"
        placeholder="Filtrar por título ou artista"
        value={query}
        onChange={(e) => filter(e.target.value)}
      />
      {items
        .filter((r) =>
          (r.title + " " + (r.artist || ""))
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .map((r) => (
          <div className="row" key={r.id}>
            <button className="item" onClick={() => restore(r)}>
              {r.title} {r.artist} · {r.position.toFixed(1)} s
            </button>
            <button aria-label={"Excluir " + r.title} onClick={() => erase(r)}>
              Excluir
            </button>
          </div>
        ))}
    </div>
  );
}
