import React, { useEffect, useMemo, useRef, useState } from "react";
const labels = {
  vocals: "Voz",
  bass: "Baixo",
  drums: "Bateria",
  other: "Outros",
};
export default function Mixer({ song, layer, changeLayer, volume, pause }) {
  const [tracks, setTracks] = useState(null),
    [enabled, mix] = useState(false),
    [status, message] = useState(""),
    [settings, set] = useState({});
  const controller = useRef();
  const original = song.audio;
  const channels = useMemo(
    () =>
      tracks ??
      Object.fromEntries(
        Object.entries(song.layers)
          .filter(([k]) => k !== "Original")
          .map(([name, a]) => [name, new Audio(a.src)]),
      ),
    [tracks, song.layers],
  );
  const on = enabled && layer === "Original";
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (layer !== "Original") mix(false);
  }, [layer]);
  useEffect(
    () => () => {
      for (const a of Object.values(channels)) {
        a.pause();
        if (tracks) URL.revokeObjectURL(a.src);
      }
    },
    [channels, tracks],
  );
  useEffect(() => {
    if (!on) return;
    const players = Object.values(channels);
    const stop = () => players.forEach((a) => a.pause());
    function sync() {
      for (const a of players) {
        a.playbackRate = original.playbackRate;
        if (Math.abs(a.currentTime - original.currentTime) > 0.09)
          a.currentTime = original.currentTime;
        if (
          !original.paused &&
          !original.seeking &&
          a.paused &&
          !original.ended
        )
          a.play().catch((e) => {
            if (e.name !== "AbortError") {
              mix(false);
              message("Falha ao tocar as pistas. Retomamos o áudio original.");
            }
          });
      }
    }
    original.muted = true;
    const events = {
      playing: sync,
      seeked: sync,
      ratechange: sync,
      timeupdate: sync,
      pause: stop,
      seeking: stop,
      ended: stop,
      waiting: stop,
    };
    for (const [k, f] of Object.entries(events))
      original.addEventListener(k, f);
    sync();
    return () => {
      stop();
      original.muted = false;
      for (const [k, f] of Object.entries(events))
        original.removeEventListener(k, f);
    };
  }, [on, channels, original]);
  useEffect(() => {
    const solo = Object.values(settings).some((r) => r.solo);
    for (const [name, a] of Object.entries(channels)) {
      const row = settings[name] || {};
      a.volume =
        row.mute || (solo && !row.solo) ? 0 : volume * (row.level ?? 0.75);
    }
  }, [volume, settings, channels]);
  const [busy, loading] = useState(false);
  const [pack, savePack] = useState(null);
  async function separate(file) {
    pause();
    mix(false);
    loading(true);
    message("Separando no computador…");
    const c = (controller.current = new AbortController());
    try {
      if (file && file.size > 50e6) throw Error();
      const response = file
        ? new Response(file)
        : await fetch("/api/audio/process", {
            method: "POST",
            headers: { "Content-Type": "application/octet-stream" },
            body: song.file,
            signal: c.signal,
            cache: "no-store",
          });
      if (!response.ok) throw Error();
      const { unzipSync } = await import("fflate");
      const bytes = new Uint8Array(await response.arrayBuffer());
      let total = 0;
      const data = unzipSync(bytes, {
        filter: (e) =>
          /^(vocals|bass|drums|other)\.mp3$/.test(e.name) &&
          e.compression === 0 &&
          e.originalSize === e.size &&
          (total += e.size) <= 50e6,
      });
      if (c.signal.aborted) return;
      const next = {};
      for (const [key, name] of Object.entries(labels))
        if (data[key + ".mp3"])
          next[name] = new Audio(
            URL.createObjectURL(
              new Blob([data[key + ".mp3"]], { type: "audio/mpeg" }),
            ),
          );
      if (!Object.keys(next).length) throw Error();
      savePack(bytes);
      setTracks(next);
      set({});
      message("Demucs · pistas temporárias prontas.");
    } catch {
      if (!c.signal.aborted)
        message(
          file
            ? "ZIP inválido. Selecione um pacote do EntreNotas."
            : "Demucs indisponível. Confira o perfil audio e os limites do arquivo.",
        );
    } finally {
      loading(false);
    }
  }
  return (
    <details data-tool="mixer" className="sync mixer">
      <summary>Mesa de mixagem{on ? " · ativa" : ""}</summary>
      <p>
        Ative a mixagem e use Solo em Graves para acompanhar o baixo. Volte ao
        original para comparar. As camadas podem conter outros instrumentos.
      </p>
      <p>
        {tracks
          ? "Separação por modelo."
          : "Camadas aproximadas por frequência e ataque."}{" "}
        Use o player principal para ouvir.
      </p>
      <div className="chartOptions">
        {!!Object.keys(channels).length && (
          <button
            aria-pressed={on}
            onClick={() => {
              if (layer !== "Original") changeLayer("Original");
              mix(!on);
            }}
          >
            {on ? "Ouvir original" : "Ativar mixagem"}
          </button>
        )}
        {__LOCAL__ &&
          song.file &&
          !tracks &&
          (busy ? (
            <button
              onClick={() => {
                controller.current?.abort();
                message(
                  "Espera cancelada. O servidor pode terminar o processamento.",
                );
              }}
            >
              Cancelar espera
            </button>
          ) : (
            <button
              onClick={() => separate()}
              disabled={song.file.size > 32 * 1024 ** 2 || song.duration > 600}
            >
              Separar com Demucs local · até 32 MB e 10 min
            </button>
          ))}
      </div>
      {!busy && !tracks && (
        <label>
          Importar pistas do mesmo áudio (.zip){" "}
          <input
            aria-label="Pistas ZIP"
            type="file"
            accept=".zip"
            onChange={(e) => {
              if (e.target.files[0]) separate(e.target.files[0]);
            }}
          />
        </label>
      )}
      {pack && (
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.download = "pistas.zip";
            a.href = URL.createObjectURL(
              new Blob([pack], { type: "application/zip" }),
            );
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
          }}
        >
          Baixar pistas
        </button>
      )}
      {status && <p role="status">{status}</p>}
      {Object.keys(channels).map((name) => {
        const row = settings[name] || {};
        const edit = (patch) =>
          set({ ...settings, [name]: { ...row, ...patch } });
        return (
          <div key={name} className="mixRow chartOptions">
            <span>{name}</span>
            <input
              aria-label={"Volume de " + name}
              type="range"
              min="0"
              max="100"
              value={Math.round((row.level ?? 0.75) * 100)}
              onChange={(e) => edit({ level: +e.target.value / 100 })}
            />
            <button
              aria-label={"Silenciar " + name}
              aria-pressed={!!row.mute}
              onClick={() => edit({ mute: !row.mute })}
            >
              M
            </button>
            <button
              aria-label={"Solo " + name}
              aria-pressed={!!row.solo}
              onClick={() => edit({ solo: !row.solo })}
            >
              S
            </button>
          </div>
        );
      })}
    </details>
  );
}
