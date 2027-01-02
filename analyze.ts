import type { AnalysisMessage, AnalysisRequest } from "./types/analysis.ts";
import AnalysisWorker from "./analysis.worker.ts?worker";
import { chordTrack } from "./harmony.ts";

export async function analyze(
  buffer: AudioBuffer,
  signal: AbortSignal,
  progress: (stage: string, percent: number) => void,
) {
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
  const request: AnalysisRequest = { samples, duration: buffer.duration };
  const controller = new AbortController();
  try {
    const result = await new Promise<
      Extract<AnalysisMessage, { type: "result" }>
    >((resolve, reject) => {
      signal.addEventListener(
        "abort",
        () => reject(new DOMException("Cancelado", "AbortError")),
        { once: true, signal: controller.signal },
      );
      worker.onerror = (e) => reject(new Error(e.message));
      worker.onmessage = ({ data }: MessageEvent<AnalysisMessage>) => {
        if (data.type === "error") reject(new Error(data.error));
        else if (data.type === "progress") progress(data.stage, data.percent);
        else resolve(data);
      };
      worker.postMessage(request, [samples.buffer]);
    });
    return {
      events: result.events,
      chords: chordTrack(result.events, buffer.duration),
      parts: result.parts,
    };
  } finally {
    controller.abort();
    worker.terminate();
  }
}
