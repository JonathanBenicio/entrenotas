import React, { useState } from "react";
interface Match {
  title: string;
  artist: string;
}

interface SearchProps {
  song: { duration: number; file?: Blob | null };
  title: string;
  setTitle: (title: string) => void;
  setArtist: (artist: string) => void;
}

function isMatch(value: unknown): value is Match {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    typeof value.title === "string" &&
    "artist" in value &&
    typeof value.artist === "string"
  );
}

export default function Search({
  song,
  title,
  setTitle,
  setArtist,
}: SearchProps) {
  const [results, list] = useState<Match[]>([]),
    [status, report] = useState("");
  async function search(audio: boolean) {
    if (audio && !song.file) return;
    const question = audio
      ? "Enviar o arquivo à API local para calcular a impressão digital? Só a impressão e a duração serão enviadas ao AcoustID."
      : "Enviar o título digitado ao MusicBrainz?";
    if (!confirm(question)) return;
    report("Consultando…");
    list([]);
    try {
      const response = await fetch(
        audio
          ? "/api/identify?duration=" + Math.round(song.duration)
          : "/api/search",
        {
          method: "POST",
          headers: {
            "Content-Type": audio
              ? "application/octet-stream"
              : "application/json",
          },
          body: audio ? song.file : JSON.stringify({ query: title }),
        },
      );
      const data: unknown = await response.json();
      if (!response.ok)
        throw Error(
          data &&
            typeof data === "object" &&
            "detail" in data &&
            typeof data.detail === "string"
            ? data.detail
            : "Verifique os dados.",
        );
      if (!Array.isArray(data) || !data.every(isMatch))
        throw Error("Resposta inválida.");
      list(data);
      report(data.length ? "Escolha uma correspondência" : "Sem resultados.");
    } catch (e) {
      report(
        "Consulta indisponível. " +
          (e instanceof Error ? e.message : "Tente novamente."),
      );
    }
  }
  return (
    <>
      <div className="row">
        <button disabled={title.length < 2} onClick={() => search(false)}>
          Buscar título no MusicBrainz
        </button>
        {song.file && (
          <button onClick={() => search(true)}>Identificar no AcoustID</button>
        )}
      </div>
      {status && <small>{status}</small>}
      {results.map((r, i) => (
        <button
          key={i}
          onClick={() => {
            setTitle(r.title);
            setArtist(r.artist);
            list([]);
            report("");
          }}
        >
          {r.title} · {r.artist}
        </button>
      ))}
    </>
  );
}
