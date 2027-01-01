import type {
  AnalysisRequest,
  AnalysisMessage,
  TimedNoteEvent,
} from "./types/analysis.ts";
import * as tf from "@tensorflow/tfjs";
import { setWasmPaths } from "@tensorflow/tfjs-backend-wasm";
import plain from "@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm.wasm?url&inline";
import simd from "@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-simd.wasm?url&inline";
import { BasicPitch } from "@spotify/basic-pitch";
import graph from "@spotify/basic-pitch/model/model.json";
import weights from "@spotify/basic-pitch/model/group1-shard1of1.bin?url&inline";
import { RATE, separate, wav } from "./separation.ts";

const send = (message: AnalysisMessage) => self.postMessage(message);
const report = (stage: string, fraction: number) =>
  send({ type: "progress", stage, percent: Math.floor(fraction * 100) });
async function transcribe(samples: Float32Array, duration: number) {
  tf.env().set("WASM_HAS_MULTITHREAD_SUPPORT", false);
  setWasmPaths(
    {
      "tfjs-backend-wasm.wasm": plain,
      "tfjs-backend-wasm-simd.wasm": simd,
      "tfjs-backend-wasm-threaded-simd.wasm": simd,
    },
    true,
  );
  if (!(await tf.setBackend("wasm"))) await tf.setBackend("cpu");
  const weightData = await (await fetch(weights)).arrayBuffer();
  const model = await tf.loadGraphModel(
    tf.io.fromMemory({
      modelTopology: graph.modelTopology,
      weightSpecs: graph.weightsManifest[0].weights,
      weightData,
    }),
  );
  const pitch = new BasicPitch(Promise.resolve(model));
  // Use one Basic Pitch window at a time to bound tensor memory on mobile.
  const size = 43844,
    pad = 15 * 256,
    stride = size - 2 * pad;
  const block = new Float32Array(size),
    events: TimedNoteEvent[] = [];
  for (let offset = 0; offset < samples.length; offset += stride) {
    report("Reconhecendo notas", 0.02 + (0.72 * offset) / samples.length);
    block.fill(0);
    block.set(
      samples.subarray(Math.max(0, offset - pad), offset + stride + pad),
      Math.max(0, pad - offset),
    );
    const { values, count } = tf.tidy(() => {
      const input = tf.tensor3d(block, [1, size, 1]);
      const output = model.execute(input, "Identity_1");
      if (Array.isArray(output) || output.rank !== 3)
        throw new Error("Saída inválida do Basic Pitch");
      const frames = pitch.unwrapOutput(output as tf.Tensor3D);
      return { values: frames.dataSync().slice(), count: frames.shape[0] };
    });
    for (let j = 0; j < count; j += 10) {
      const next = Math.min(count, j + 10);
      const start = Math.round(offset + (stride * j) / count),
        stop = Math.min(
          samples.length,
          Math.round(offset + (stride * next) / count),
        );
      if (start >= stop) break;
      let power = 0;
      for (let k = start; k < stop; k++) power += samples[k] ** 2;
      const candidates: { midi: number; score: number }[] = [];
      if (power / (stop - start) > 1e-7) {
        for (let n = 0; n < 88; n++) {
          let score = 0;
          for (let k = j; k < next; k++) score += values[k * 88 + n];
          score /= next - j;
          if (score >= 0.22) candidates.push({ midi: n + 21, score });
        }
      }
      candidates.sort((a, b) => b.score - a.score);
      const selected = candidates
        .slice(0, 6)
        .filter((c) => c.score >= candidates[0].score * 0.38)
        .sort((a, b) => a.midi - b.midi);
      const notes = selected.map((c) => c.midi);
      const prev = events[events.length - 1];
      if (prev && prev.notes.join() === notes.join()) prev.end = stop / RATE;
      else
        events.push({
          time: start / RATE,
          end: stop / RATE,
          notes,
          strength: selected.map((c) => c.score),
        });
    }
  }
  model.dispose();
  events[events.length - 1].end = duration;
  return events;
}
self.onmessage = async ({
  data: { samples, duration },
}: MessageEvent<AnalysisRequest>) => {
  try {
    const events = await transcribe(samples, duration);
    const parts = separate(samples, (p) =>
      report("Separando camadas", 0.74 + 0.25 * p),
    );
    send({ type: "result", events, parts: parts.map(wav) });
  } catch (error) {
    send({ type: "error", error: String(error) });
  }
};
