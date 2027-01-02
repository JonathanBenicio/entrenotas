import FFT from "fft.js";
export const RATE = 22050;

// Phase-preserving soft masks, Hann windows with 75% overlap.
// Stable spectral peaks go to the harmonic layer, short broadband attacks to percussion.
export function separate(
  samples: Float32Array,
  progress: (fraction: number) => void,
) {
  const N = 2048,
    hop = N / 4,
    bins = N / 2 + 1,
    fft = new FFT(N);
  const win = Float32Array.from(
    { length: N },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N),
  );
  const input = new Float32Array(N),
    output = new Float32Array(2 * N);
  const layers = Array.from(
    { length: 3 },
    () => new Float32Array(samples.length),
  );
  const frames: { start: number; spec: Float32Array; mag: Float32Array }[] = [],
    avg = new Float64Array(bins),
    prefix = new Float64Array(bins + 1);
  const masked = new Float32Array(2 * N);
  for (
    let start = -N - 4 * hop;
    start < samples.length + 4 * hop;
    start += hop
  ) {
    const spec = new Float32Array(2 * N),
      mag = new Float32Array(bins);
    for (let i = 0; i < N; i++) input[i] = (samples[start + i] || 0) * win[i];
    fft.realTransform(spec, input);
    for (let i = 0; i < bins; i++) {
      mag[i] = Math.sqrt(spec[2 * i] ** 2 + spec[2 * i + 1] ** 2);
      avg[i] += mag[i];
    }
    frames.push({ start, spec, mag });
    if (frames.length < 9) continue;
    const center = frames[4];
    for (let i = 0; i < bins; i++) prefix[i + 1] = prefix[i] + center.mag[i];
    for (let part = 0; part < 2; part++) {
      for (let i = 0; i < bins; i++) {
        const lo = Math.max(0, i - 9),
          hi = Math.min(bins, i + 10);
        const transient = (prefix[hi] - prefix[lo]) / (hi - lo);
        const stable = avg[i] / 9;
        const harmonic = stable ** 2 / (stable ** 2 + transient ** 2 + 1e-12);
        const bass = 1 / (1 + ((i * RATE) / N / 160) ** 8);
        const mask = part === 0 ? harmonic * bass : 1 - harmonic;
        masked[i * 2] = center.spec[i * 2] * mask;
        masked[i * 2 + 1] = center.spec[i * 2 + 1] * mask;
      }
      fft.completeSpectrum(masked);
      fft.inverseTransform(output, masked);
      for (
        let i = Math.max(0, -center.start);
        i < Math.min(N, samples.length - center.start);
        i++
      )
        layers[part][center.start + i] += (output[i * 2] * win[i]) / 1.5;
    }
    const old = frames.shift()!;
    for (let i = 0; i < bins; i++) avg[i] -= old.mag[i];
    if (start % (hop * 128) === 0) progress(start / samples.length);
  }
  for (let i = 0; i < samples.length; i++)
    layers[2][i] = samples[i] - layers[0][i] - layers[1][i];
  return layers;
}
export function wav(data: Float32Array) {
  const buffer = new ArrayBuffer(44 + data.length * 2),
    view = new DataView(buffer);
  function write(offset: number, text: string) {
    for (let i = 0; i < text.length; i++)
      view.setUint8(offset + i, text.charCodeAt(i));
  }
  write(0, "RIFF");
  write(8, "WAVEfmt ");
  write(36, "data");
  for (const [offset, v] of [
    [4, buffer.byteLength - 8],
    [16, 16],
    [24, RATE],
    [28, RATE * 2],
    [40, buffer.byteLength - 44],
  ])
    view.setUint32(offset, v, true);
  for (const [offset, v] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    view.setUint16(offset, v, true);
  for (let i = 0; i < data.length; i++)
    view.setInt16(44 + 2 * i, 32767 * Math.max(-1, Math.min(1, data[i])), true);
  return new Blob([buffer], { type: "audio/wav" });
}
