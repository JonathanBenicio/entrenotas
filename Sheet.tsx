import { Scan } from "./Scan";
import React, { useRef, useState, useEffect } from "react";
import { eventIndex } from "./music";
import type { OpenSheetMusicDisplay } from "opensheetmusicdisplay";
import type { PlaybackProps } from "./Sync";

interface SheetData {
  sheet?: string;
  offset?: number;
}

const limit = 8 * 1024 * 1024;
function xml(text: unknown) {
  if (typeof text !== "string" || text.length > limit || /<!ENTITY/i.test(text))
    throw Error();
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror,image,script,iframe,link")) throw Error();
  return doc;
}
export function validateSheet(text: unknown) {
  const doc = xml(text);
  if (
    doc.documentElement.localName !== "score-partwise" ||
    !doc.querySelector("part measure") ||
    doc.querySelectorAll("measure").length > 5000
  )
    throw Error();
  return [...doc.querySelectorAll("score-part")].map((p) => ({
    id: p.id,
    name: p.querySelector("part-name")?.textContent || p.id,
  }));
}
export async function readSheet(file: File) {
  if (file.size > limit) throw Error();
  if (!/\.mxl$/i.test(file.name)) return file.text();
  const { Unzip, UnzipInflate } = await import("fflate");
  const entries = new Map<string, Blob>();
  let size = 0,
    count = 0;
  const unzip = new Unzip((entry) => {
    if (++count > 128) throw Error();
    const chunks: BlobPart[] = [];
    entry.ondata = (err, data, last) => {
      if (err) throw err;
      size += data.length;
      if (size > limit) throw Error();
      chunks.push(new Uint8Array(data));
      if (last) entries.set(entry.name, new Blob(chunks));
    };
    entry.start();
  });
  unzip.register(UnzipInflate);
  const raw = new Uint8Array(await file.arrayBuffer());
  for (let i = 0; i < raw.length; i += 1024)
    unzip.push(raw.subarray(i, i + 1024), i + 1024 >= raw.length);
  const manifest = entries.get("META-INF/container.xml");
  if (!manifest) throw Error("Manifesto MXL ausente.");
  const root = xml(await manifest.text())
    .querySelector("rootfile")
    ?.getAttribute("full-path");
  const score = root && entries.get(root);
  if (!score) throw Error("Partitura ausente no MXL.");
  return score.text();
}
export function SheetPicker({
  song,
  close,
}: {
  song: SheetData & { title: string };
  close: () => void;
}) {
  const [error, setError] = useState("");
  async function pick(file?: File) {
    if (!file) return;
    try {
      const text = await readSheet(file);
      validateSheet(text);
      song.sheet = text;
      song.offset = 0;
      close();
    } catch {
      setError(
        "Use MusicXML partwise ou MXL válido de até 8 MB descompactado.",
      );
    }
  }
  return (
    <div className="library">
      <p>
        Associe uma partitura a {song.title}. O cursor acompanha o tempo do
        player. Salve o estudo na biblioteca para manter a associação.
      </p>
      <input
        aria-label="Selecionar partitura"
        type="file"
        accept=".xml,.musicxml,.mxl"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {__LOCAL__ && (
        <Scan
          readSheet={readSheet}
          validateSheet={validateSheet}
          apply={(text) => {
            song.sheet = text;
            song.offset = 0;
            close();
          }}
        />
      )}
      {error && <span role="alert">{error}</span>}
      {song.sheet && (
        <button
          className="link"
          onClick={() => {
            delete song.sheet;
            close();
          }}
        >
          Remover partitura
        </button>
      )}
    </div>
  );
}
function timeline(cursor: OpenSheetMusicDisplay["cursor"]) {
  const it = cursor.iterator;
  const entries = [];
  let seconds = 0,
    last = 0,
    tempo = 120;
  while (!it.EndReached && entries.length < 30000) {
    const beat = it.CurrentEnrolledTimestamp.RealValue * 4;
    seconds += (Math.max(0, beat - last) * 60) / tempo;
    last = beat;
    if (it.CurrentBpm > 0) tempo = it.CurrentBpm;
    entries.push({ time: seconds, measure: it.CurrentMeasureIndex + 1, tempo });
    it.moveToNext();
  }
  if (!it.EndReached || !entries.length) throw Error();
  cursor.reset();
  return entries;
}
interface SheetView {
  osmd: OpenSheetMusicDisplay;
  entries: ReturnType<typeof timeline>;
  index: number;
}

export function Sheet({
  song,
  time,
  seek,
}: PlaybackProps & { song: SheetData & { sheet: string; duration: number } }) {
  const container = useRef<HTMLDivElement>(null);
  const [part, choose] = useState(""),
    [zoom, setZoom] = useState(1),
    [offset, setOffset] = useState(song.offset || 0);
  const [view, setView] = useState<SheetView | null>(null),
    [error, report] = useState("");
  const parts = React.useMemo(() => validateSheet(song.sheet), [song.sheet]);
  useEffect(() => {
    let active = true,
      osmd: OpenSheetMusicDisplay | undefined;
    const div = document.createElement("div");
    if (!container.current) return;
    container.current.replaceChildren(div);
    setView(null);
    report("");
    async function render() {
      const module = await import("opensheetmusicdisplay");
      if (!active) return;
      const Engine =
        module.OpenSheetMusicDisplay || module.default.OpenSheetMusicDisplay;
      const doc = xml(song.sheet);
      if (part) {
        doc.querySelectorAll("part,score-part").forEach((p) => {
          if (p.id !== part) p.remove();
        });
        doc.querySelectorAll("part-group").forEach((p) => p.remove());
      }
      osmd = new Engine(div, {
        backend: "svg",
        autoResize: false,
        drawTitle: false,
        followCursor: false,
      });
      await osmd.load(doc);
      if (!active) return;
      osmd.Zoom = zoom;
      osmd.render();
      const entries = timeline(osmd.cursor);
      osmd.cursor.show();
      setView({ osmd, entries, index: 0 });
    }
    render().catch(() => {
      if (active)
        report(
          "Não foi possível renderizar a partitura. Verifique o arquivo e a parte selecionada.",
        );
    });
    return () => {
      active = false;
      osmd?.clear();
      div.remove();
    };
  }, [song.sheet, part, zoom]);
  const index = view ? Math.max(0, eventIndex(view.entries, time - offset)) : 0;
  useEffect(() => {
    if (!view) return;
    const cursor = view.osmd.cursor;
    if (index < view.index) {
      cursor.reset();
      view.index = 0;
    }
    while (view.index < index) {
      cursor.iterator.moveToNext();
      view.index++;
    }
    cursor.update();
    const el = cursor.cursorElement;
    if (el && container.current) {
      const box = container.current,
        rect = el.getBoundingClientRect(),
        bounds = box.getBoundingClientRect();
      if (rect.top < bounds.top || rect.bottom > bounds.bottom)
        box.scrollTop += rect.top - bounds.top - 24;
      if (rect.left < bounds.left || rect.right > bounds.right)
        box.scrollLeft += rect.left - bounds.left - 24;
    }
  }, [index, view]);
  const entry = view?.entries[index];
  return (
    <section>
      <div className="chartOptions">
        <label>
          Parte{" "}
          <select value={part} onChange={(e) => choose(e.target.value)}>
            <option value="">Todas</option>
            {parts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Zoom{" "}
          <select value={zoom} onChange={(e) => setZoom(+e.target.value)}>
            {[0.6, 0.8, 1, 1.25, 1.5, 2].map((z) => (
              <option key={z} value={z}>
                {z * 100}%
              </option>
            ))}
          </select>
        </label>
        <label>
          Início (s){" "}
          <input
            type="number"
            step=".1"
            value={offset}
            onChange={(e) => {
              song.offset = +e.target.value;
              setOffset(song.offset);
            }}
          />
        </label>
        {view && entry && (
          <>
            <span>
              Compasso {entry.measure} · {entry.tempo} BPM
            </span>
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                onClick={() => {
                  let i = index + dir;
                  while (view.entries[i]?.measure === entry.measure) i += dir;
                  if (dir < 0) {
                    while (
                      i > 0 &&
                      view.entries[i - 1].measure === view.entries[i].measure
                    )
                      i--;
                  }
                  seek(
                    Math.max(
                      0,
                      Math.min(
                        song.duration,
                        (view.entries[i]?.time ??
                          (dir > 0 ? song.duration : 0)) + offset,
                      ),
                    ),
                  );
                }}
              >
                {dir === 1 ? "Próximo compasso" : "Compasso anterior"}
              </button>
            ))}
          </>
        )}
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        !view && <p>Preparando partitura…</p>
      )}
      <div className="sheet" ref={container} />
    </section>
  );
}
