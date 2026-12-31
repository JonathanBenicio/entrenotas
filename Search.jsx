import React, { useState } from "react";
export default function Search({ song, title, setTitle, artist, setArtist }) {
  const [results, list] = useState([]),
    [status, report] = useState("");
  async function search(audio) {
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
      const data = await response.json();
      if (!response.ok)
        throw Error(
          typeof data.detail === "string" ? data.detail : "Verifique os dados.",
        );
      list(data);
      report(data.length ? "Escolha uma correspondência" : "Sem resultados.");
    } catch (e) {
      report("Consulta indisponível. " + e.message);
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
