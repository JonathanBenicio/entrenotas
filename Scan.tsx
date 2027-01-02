import React, { useRef, useState, useEffect } from "react";
interface ScanProps {
  readSheet: (file: File) => Promise<string>;
  validateSheet: (text: string) => readonly { id: string; name: string }[];
  apply: (text: string) => void;
}

export function Scan({ readSheet, validateSheet, apply }: ScanProps) {
  const [text, setText] = useState<string | null>(null),
    [msg, report] = useState(""),
    [busy, start] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function scan(file?: File) {
    if (!file) return;
    if (file.size > 32 * 1024 ** 2) {
      report("Limite de 32 MB.");
      return;
    }
    const controller = (request.current = new AbortController());
    start(true);
    report("Lendo no computador…");
    setText(null);
    try {
      const res = await fetch("/api/omr/process", {
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/octet-stream" },
        signal: controller.signal,
        cache: "no-store",
      });
      if (!res.ok) throw Error();
      const value = await readSheet(new File([await res.blob()], "scan.mxl"));
      validateSheet(value);
      setText(value);
      report("");
    } catch {
      report(
        "Não foi possível digitalizar. Confira o perfil omr e a nitidez da página.",
      );
    } finally {
      start(false);
    }
  }
  function review(text: string) {
    try {
      const parts = validateSheet(text);
      const measures = new DOMParser()
        .parseFromString(text, "application/xml")
        .querySelectorAll("part:first-of-type measure");
      return { parts, count: measures.length };
    } catch {
      return null;
    }
  }
  const info = React.useMemo(() => (text ? review(text) : null), [text]);
  return (
    <details className="sync">
      <summary>Digitalizar com Audiveris local</summary>
      <p>
        Selecione uma partitura impressa em PDF, PNG ou JPEG de até 32 MB.
        Revise as notas e os compassos antes de aplicar.
      </p>
      <input
        aria-label="Digitalizar partitura"
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        disabled={busy}
        onChange={(e) => {
          scan(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {msg && <p role="status">{msg}</p>}
      {text !== null && (
        <>
          <p>
            {info
              ? info.parts.length +
                " parte(s) · " +
                info.count +
                " compasso(s) na primeira parte"
              : "MusicXML inválido. Confira as alterações."}
          </p>
          <textarea
            aria-label="Revisar MusicXML"
            rows={10}
            className="studyInput"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="chartOptions">
            <button disabled={!info} onClick={() => apply(text)}>
              Associar após revisão
            </button>
            <button
              disabled={!info}
              onClick={() => {
                const a = document.createElement("a");
                a.download = "revisao.musicxml";
                a.href = URL.createObjectURL(
                  new Blob([text], { type: "application/xml" }),
                );
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 10000);
              }}
            >
              Baixar MusicXML
            </button>
          </div>
        </>
      )}
    </details>
  );
}
