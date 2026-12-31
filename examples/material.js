import { Midi } from "@tonejs/midi";
import { zipSync, strToU8 } from "fflate";
import guitar from "./formas.gp5?url&inline";

// Duas tríades isoladas, quatro tempos por acorde a 120 BPM.
const chords = [
  [60, 64, 67],
  [57, 60, 64],
];
function midi(notesByChord = chords) {
  const m = new Midi();
  m.header.setTempo(120);
  const track = m.addTrack();
  notesByChord.forEach((notes, i) =>
    notes.forEach((n) => track.addNote({ midi: n, time: i * 2, duration: 2 })),
  );
  return m.toArray();
}
function wave() {
  const rate = 22050,
    length = 4 * rate;
  const bytes = new Uint8Array(44 + length * 2),
    data = new DataView(bytes.buffer);
  bytes.set(strToU8("RIFF"));
  bytes.set(strToU8("WAVEfmt "), 8);
  bytes.set(strToU8("data"), 36);
  for (const [at, value] of [
    [4, bytes.length - 8],
    [16, 16],
    [24, rate],
    [28, rate * 2],
    [40, length * 2],
  ])
    data.setUint32(at, value, true);
  for (const [at, value] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    data.setUint16(at, value, true);
  chords.forEach((notes, j) => {
    const omega = notes.map((n) => 2 * Math.PI * 440 * 2 ** ((n - 69) / 12));
    for (let i = 0; i < 2 * rate; i++) {
      const t = i / rate,
        env = Math.min(1, t * 40, (2 - t) * 10);
      const x = omega.reduce(
        (sum, w) => sum + Math.sin(w * t) + 0.2 * Math.sin(2 * w * t),
        0,
      );
      data.setInt16(44 + 2 * (j * 2 * rate + i), 6500 * env * x, true);
    }
  });
  return bytes;
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">
${chords
  .map(
    (
      notes,
      i,
    ) => `<measure number="${i + 1}">${i ? "" : '<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes><direction><sound tempo="120"/></direction>'}
${notes.map((n, k) => `<note>${k ? "<chord/>" : ""}<pitch><step>${{ 57: "A", 60: "C", 64: "E", 67: "G" }[n]}</step><octave>${n === 57 ? 3 : 4}</octave></pitch><duration>4</duration><type>whole</type></note>`).join("")}</measure>`,
  )
  .join("")}</part></score-partwise>`;
const files = {
  mid: midi,
  wav: wave,
  cho: () => "{title: Duas formas}\n{key: C}\n[C]Dó maior  [Am]Lá menor",
  musicxml: () => xml,
  mxl: () =>
    zipSync({
      "META-INF/container.xml": strToU8(
        '<container><rootfiles><rootfile full-path="estudo.musicxml"/></rootfiles></container>',
      ),
      "estudo.musicxml": strToU8(xml),
    }),
  gp5: () =>
    Uint8Array.from(atob(guitar.split(",")[1]), (c) => c.charCodeAt(0)),
};
export function material(ext, tool) {
  if (tool === "triads")
    return new File([midi([chords[0], [60, 63, 67]])], "Do maior e menor.mid", {
      type: "audio/midi",
    });
  return new File([files[ext]()], "Duas formas." + ext, {
    type: ext === "wav" ? "audio/wav" : "application/octet-stream",
  });
}
