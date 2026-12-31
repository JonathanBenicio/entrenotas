import { analyze } from "./analyze.js";
import { Midi } from "@tonejs/midi";
import { PitchDetector } from "pitchy";
import { estimateKey } from "./music";
let ctx, master;
export function init(vol) {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  ctx.resume();
  master.gain.value = vol;
}
export function stopSound() {
  if (master) {
    master.disconnect();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
}
export function play(notes, length = 2, spacing) {
  notes.forEach((n, i) => {
    const t =
      ctx.currentTime +
      (spacing == null ? Math.min(i * 0.022, 0.16) : i * spacing);
    for (const [h, p] of [
      [1, 1],
      [2, 0.3],
      [3, 0.13],
      [4, 0.07],
    ]) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = 440 * 2 ** ((n - 69) / 12) * h;
      o.connect(g).connect(master);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(
        (0.22 * p) / Math.sqrt(notes.length),
        t + 0.007,
      );
      g.gain.exponentialRampToValueAtTime(
        0.0001,
        t + Math.max(0.06, Math.min(length, 4)),
      );
      o.start(t);
      o.stop(t + Math.max(0.07, Math.min(length, 4)) + 0.01);
    }
  });
}
export function detect(detector, data, rate) {
  const [hz, confidence] = detector.findPitch(data, rate);
  return confidence > 0.88 && hz > 55 && hz < 2000
    ? Math.round(69 + 12 * Math.log2(hz / 440))
    : null;
}
export async function microphone(callback) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const analyser = ctx.createAnalyser();
  ctx.createMediaStreamSource(stream).connect(analyser);
  const detector = PitchDetector.forFloat32Array(2048),
    data = new Float32Array(2048);
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(data);
    callback(detect(detector, data, ctx.sampleRate));
  }, 100);
  return () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
  };
}
export async function readFile(file, signal, progress) {
  const title = file.name.replace(/\.[^.]+$/, "");
  const bytes = await file.arrayBuffer();
  let events = [],
    audio,
    bpm,
    meter,
    duration,
    wave,
    analysis;
  if (/\.midi?$/i.test(file.name)) {
    const m = new Midi(bytes);
    bpm = Math.round(m.header.tempos[0]?.bpm || 120);
    meter = m.header.timeSignatures[0]?.timeSignature.join("/") || "4/4";
    const changes = m.tracks
      .filter((t) => !t.instrument.percussion)
      .flatMap((t) =>
        t.notes.flatMap((n) => [
          { t: n.time, n: n.midi, v: 1 },
          { t: n.time + n.duration, n: n.midi, v: -1 },
        ]),
      )
      .sort((a, b) => a.t - b.t);
    const active = new Map();
    let prev = 0;
    for (const { t, n, v } of changes) {
      if (t > prev)
        events.push({
          time: prev,
          end: t,
          notes: [...active.keys()].sort((a, b) => a - b),
        });
      active.set(n, (active.get(n) || 0) + v);
      if (!active.get(n)) active.delete(n);
      prev = t;
    }
    duration = prev;
  } else {
    const buffer = await ctx.decodeAudioData(bytes);
    duration = buffer.duration;
    const data = buffer.getChannelData(0),
      rate = buffer.sampleRate,
      detector = PitchDetector.forFloat32Array(4096);
    wave = Array.from({ length: 180 }, (_, i) => {
      let peak = 0;
      for (
        let j = Math.floor((i * data.length) / 180);
        j < ((i + 1) * data.length) / 180;
        j += 10
      )
        peak = Math.max(peak, Math.abs(data[j]));
      return peak;
    });
    try {
      analysis = await analyze(buffer, signal, progress);
      events = analysis.events;
    } catch (error) {
      if (signal.aborted) throw error;
      console.warn("Basic Pitch indisponível", error);
    }
    if (!analysis || (duration < 3 && !events.some((e) => e.notes.length))) {
      events = [];
      for (let i = 0; i + 4096 <= data.length; i += Math.round(rate * 0.08)) {
        const note = detect(detector, data.subarray(i, i + 4096), rate);
        if (
          !events.length ||
          events[events.length - 1].notes[0] !== (note ?? undefined)
        ) {
          if (events.length) events[events.length - 1].end = i / rate;
          events.push({
            time: i / rate,
            end: duration,
            notes: note ? [note] : [],
          });
        }
        if (signal.aborted) throw new DOMException("Cancelado", "AbortError");
        if (i % (Math.round(rate * 0.08) * 100) === 0)
          await new Promise((r) => setTimeout(r, 0));
      }
      analysis = null;
    }
    audio = new Audio(URL.createObjectURL(file));
  }
  if (!events.length) throw Error();
  return {
    events,
    duration,
    title,
    audio,
    bpm,
    meter,
    wave,
    key: estimateKey(events),
    analysis,
    imported: true,
  };
}
