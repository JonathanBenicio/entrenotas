import AnalysisWorker from "./analysis.worker.js?worker";
import { chordTrack } from "./harmony.js";

export async function analyze(buffer, signal, progress) {
  if (signal.aborted) throw new DOMException("Cancelado", "AbortError");
  const offline = new (
    window.OfflineAudioContext || window.webkitOfflineAudioContext
  )(1, Math.ceil(buffer.duration * 22050), 22050);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0).slice();
  if (signal.aborted) throw new DOMException("Cancelado", "AbortError");
  const worker = new AnalysisWorker();
  try {
    const result = await new Promise((resolve, reject) => {
      signal.addEventListener(
        "abort",
        () => reject(new DOMException("Cancelado", "AbortError")),
        { once: true },
      );
      worker.onerror = (e) => reject(new Error(e.message));
      worker.onmessage = ({ data }) => {
        if (data.error) reject(new Error(data.error));
        else if (data.stage) progress(data.stage, data.percent);
        else resolve(data);
      };
      worker.postMessage({ samples, duration: buffer.duration }, [
        samples.buffer,
      ]);
    });
    return {
      events: result.events,
      chords: chordTrack(result.events, buffer.duration),
      parts: result.parts,
    };
  } finally {
    worker.terminate();
  }
}
