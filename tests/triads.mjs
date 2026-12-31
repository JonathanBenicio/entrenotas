// Isolated test tones for recognition, with two seconds of silence per sample.
import { names } from "../music.js";
import { chordTrack } from "../harmony.js";
const rate = 22050,
  block = 5;
const examples = ["", "m", "dim"].flatMap((kind) =>
  names.map((name, pc) => ({
    label: name + kind,
    notes: [0, kind ? 3 : 4, kind === "dim" ? 6 : 7].map((n) => 48 + pc + n),
  })),
);

export function exerciseWav() {
  const length = examples.length * block * rate;
  const wav = Buffer.alloc(44 + 2 * length);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(length * 2, 40);
  examples.forEach(({ notes }, j) => {
    const omega = notes.map((n) => 2 * Math.PI * 440 * 2 ** ((n - 69) / 12));
    for (let i = 0; i < rate * 3; i++) {
      const t = i / rate;
      const amp =
        6000 * Math.min(1, t * 40, (3 - t) * 20) * Math.exp(-t * 0.35);
      let signal = 0;
      for (const w of omega)
        signal +=
          Math.sin(t * w) +
          0.2 * Math.sin(2 * t * w) +
          0.1 * Math.sin(3 * t * w);
      wav.writeInt16LE(
        Math.round(amp * signal),
        44 + 2 * (j * rate * block + i),
      );
    }
  });
  return wav;
}
export function measure(events, duration) {
  const track = chordTrack(events, duration);
  const errors = [];
  examples.forEach(({ label }, i) => {
    const time = i * block + 1.5;
    const actual = track.find((e) => e.time <= time && time < e.end)?.label;
    if (label !== actual)
      errors.push({ time, expected: label, actual: actual || "sem acorde" });
  });
  return {
    samples: examples.length,
    correct: examples.length - errors.length,
    errors,
  };
}
