import { Tool, ToolExamples, ActionCard } from "./Tool";
import { Triads } from "./Triads.tsx";
import {
  toolExample,
  Gallery,
  SampleBar,
  sampleSong,
  formatExample,
} from "./Gallery";
import { Offline } from "./Offline.jsx";
import Mixer from "./Mixer.jsx";
import { Teacher } from "./Teacher.jsx";
import { Frets } from "./Frets.jsx";
import { Circle } from "./Circle.jsx";
import { chordNotes, transpose } from "./charts";
import { Correction } from "./Correction.jsx";
import { corrected } from "./corrections";
import { useSync, Range } from "./Sync.jsx";
import { GuitarPro, TabPicker } from "./GuitarPro.jsx";
import { Sheet, SheetPicker } from "./Sheet.jsx";
import { Chart, ChartEditor } from "./Chart.jsx";
import { BookOpen } from "lucide-react";
import Library from "./Library.jsx";
import { RuntimeStatus } from "./RuntimeStatus.jsx";
import React, { useState as state, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  Compass,
  GraduationCap,
  Target,
  FlaskConical,
  Upload,
  CircleHelp,
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Volume2,
  VolumeX,
  Guitar,
  Piano,
  Music2,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  X,
  Mic,
  Headphones,
  Activity,
  Check,
  Maximize2,
  Minimize2,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import { Toolbar, StudyRail, Shortcuts } from "./Study";
import { ListMusic, LibraryBig } from "lucide-react";
import {
  names,
  sol,
  scale,
  degrees,
  tuning,
  triad,
  studies,
  eventIndex,
  describe,
  fingering,
} from "./music";
import { init, play, stopSound, readFile, microphone } from "./sound";
const nav = ["Explorar", "Aprender", "Praticar", "Laboratório"];
const topics = [
  "Notas e semitons",
  "A escala maior",
  "Formação de acordes",
  "Tensão e repouso",
  "Ritmo e partitura",
];
const lessons = [
  "Cada passo entre duas teclas vizinhas, brancas ou pretas, vale um semitom. Entre Mi e Fá há um semitom. De Dó até Ré há dois, ou seja, um tom.",
  "A partir da tônica, siga os passos em semitons 2, 2, 1, 2, 2, 2, 1. Em Dó maior, passamos pelas sete teclas brancas e voltamos ao Dó uma oitava acima.",
  "Uma tríade maior reúne a fundamental, a terça maior e a quinta justa. Conte 4 e 7 semitons a partir da fundamental. Abaixe a terça em um semitom para ouvir a tríade menor.",
  "Em Dó maior, o acorde de Sol maior contém Si, que fica apenas um semitom abaixo de Dó. Ao passar de Sol para Dó, perceba a sensação de chegada.",
  "Em 4/4, cada compasso contém quatro tempos de semínima. A 90 BPM, cada tempo dura dois terços de segundo. No estudo Horizonte, cada acorde ocupa um compasso.",
];
const demos = [
  [[64], [65]],
  [[60], [62], [64], [65], [67], [69], [71], [72]],
  [
    [60, 64, 67],
    [60, 63, 67],
  ],
  [
    [55, 59, 62],
    [60, 64, 67],
  ],
  [[60], [60], [60], [60]],
];
const clock = (t) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const wave = Array.from(
  { length: 180 },
  (_, i) =>
    0.12 +
    (0.45 + 0.42 * Math.abs(Math.cos(i * 1.22))) *
      (0.22 + 0.78 * Math.abs(Math.sin(i * 0.115) * Math.cos(i * 0.052))),
);
const intervals = [
  "Fundamental",
  "2ª menor",
  "2ª maior",
  "3ª menor",
  "3ª maior",
  "4ª justa",
  "5ª diminuta",
  "5ª justa",
  "6ª menor",
  "6ª maior",
  "7ª menor",
  "7ª maior",
];
function Icon({ icon: I, title, action, active, fill, size = 19 }) {
  return (
    <button
      className={"icon " + (active ? "on" : "")}
      title={title}
      aria-label={title}
      onClick={action}
    >
      <I size={size} fill={fill ? "currentColor" : "none"} />
    </button>
  );
}
function Select({ children, value, change, options }) {
  return (
    <label className="select">
      {children}
      {value}
      <ChevronDown size={15} />
      <select
        aria-label={value}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
function release(s) {
  for (const track of Object.values(
    s.layers || (s.audio ? { original: s.audio } : {}),
  )) {
    track.pause();
    URL.revokeObjectURL(track.src);
    track.removeAttribute("src");
    track.load();
  }
}
function App() {
  const [library, setLibrary] = state(studies),
    [song, setSong] = state(studies[0]),
    [time, setTime] = state(11.45),
    [running, run] = state(false),
    [speed, rate] = state("1x"),
    [loop, repeat] = state(false),
    [vol, volume] = state(0.7),
    [instrument, choose] = state("Violão"),
    [modal, show] = state(""),
    [picked, pick] = state(null),
    [dots, setDots] = state(true),
    [large, expand] = state(false),
    [format, changeFormat] = state("Notas"),
    [tools, setTools] = state(false),
    [guide, setGuide] = state(false),
    [range, setRange] = state(false),
    [example, setExample] = state(false),
    [lesson, study] = state(0),
    [root, setRoot] = state(0),
    [quality, setQuality] = state(""),
    [live, listen] = state(null),
    [heard, hear] = state(null),
    [msg, message] = state("");
  const [view, setView] = state("Notas"),
    [layer, setLayer] = state("Original"),
    [progress, setProgress] = state(null);
  const [sample, setSample] = state(null);
  const savedStudy = useRef(null);
  async function startSample(item) {
    init(vol);
    open("Analisando arquivo…");
    setProgress({ stage: "Preparando exemplo", percent: 0 });
    const controller = new AbortController();
    job.current = controller;
    try {
      const study = await sampleSong(
        item,
        controller.signal,
        (stage, percent) => setProgress({ stage, percent }),
      );
      if (controller.signal.aborted) {
        release(study);
        return;
      }
      if (!savedStudy.current)
        savedStudy.current = {
          song,
          time,
          format,
          instrument,
          view,
          layer,
          tools,
          range,
          speed,
          loop,
        };
      if (sample) release(song);
      addSong(study, item);
      choose("Violão");
      rate("1x");
      repeat(false);
      const tool = item[3];
      if (tool === "range") setRange(true);
      setTools(!!tool && !!toolExample(tool));
      window.scrollTo(0, 0);
    } catch {
      if (!controller.signal.aborted) {
        show("Falha na leitura");
        message("Não foi possível preparar o exemplo. Tente novamente.");
      }
    } finally {
      if (job.current === controller) job.current = null;
    }
  }
  function resumeStudy() {
    const old = savedStudy.current;
    if (!old) return;
    load(old.song);
    setTime(old.time);
    const track = old.song.layers?.[old.layer] || old.song.audio;
    if (track) track.currentTime = old.time;
    setLayer(old.layer);
    choose(old.instrument);
    changeFormat(old.format);
    setView(old.view);
    setTools(old.tools);
    setRange(old.range);
    rate(old.speed);
    repeat(old.loop);
    window.scrollTo(0, 0);
  }
  const tab = ["Tablatura", "Partitura"].includes(format) ? format : "Cifras";
  const toolbox = useRef(null);
  useEffect(() => {
    const tool = sample?.item[3];
    if (!tool) return;
    const node =
      tool === "sync"
        ? document.querySelector(".chart details.sync")
        : toolbox.current?.querySelector('[data-tool="' + tool + '"]');
    if (node) node.open = true;
  }, [sample]);
  function reveal(id) {
    setTools(true);
    requestAnimationFrame(() => {
      const panel = toolbox.current?.querySelector('[data-tool="' + id + '"]');
      if (!panel) return;
      panel.open = true;
      panel.querySelector("summary").focus({ preventScroll: true });
      panel.scrollIntoView({ block: "start" });
    });
  }
  function playExample(chord, showGuitar = false) {
    pause();
    setExample(true);
    if (showGuitar) {
      choose("Violão");
      changeFormat("Notas");
      requestAnimationFrame(() =>
        document.querySelector(".neck")?.scrollIntoView({ block: "center" }),
      );
    }
    function hearChord(c) {
      const demo = c === "Am" ? triad(9, "m") : triad(0, "");
      pick(demo);
      sound(demo.notes, 1.2);
    }
    hearChord(chord);
    if (!chord) timer.current = setTimeout(() => hearChord("Am"), 1300);
  }
  function finishExample() {
    if (example) {
      pause();
      pick(null);
    }
  }
  const job = useRef(null);
  const { duration, key, analysis } = song;
  const chords = analysis && view === "Acordes";
  const source = chords ? analysis.chords : song.events;
  const changes = song.corrections?.[view];
  const events = React.useMemo(
    () => corrected(source, changes, duration),
    [source, changes, duration],
  );
  const audio = song.layers?.[layer] || song.audio;
  function changeLayer(value) {
    const next = song.layers[value];
    audio.pause();
    if (next.readyState === 0) next.load();
    next.currentTime = time;
    setLayer(value);
  }
  const idx = Math.max(0, eventIndex(events, time));
  const sync = useSync(song, time);
  const requestedTime = useRef(null);
  const current = events[idx],
    backing = current.manual ? current : sync.event || current,
    event = picked || backing;
  const previous =
    sync.event && !picked && !current.manual
      ? sync.index > 0
        ? chordNotes(transpose(sync.symbols[sync.index - 1], song.chart.shift))
        : []
      : events[idx - 1]?.notes || [];
  const info = React.useMemo(
    () => describe(event.notes, key, event.label),
    [event, key],
  );
  const { sorted, d, symbol, title, why, role } = info;
  const single = sorted.length === 1;
  const reference =
    single && picked && backing.notes.length > 1
      ? describe(backing.notes, key, backing.label)
      : null;
  const fromChord =
    reference?.sorted.length === 3 &&
    !reference.symbol.includes(" ") &&
    reference.sorted.includes(info.root);
  const interval = single
    ? intervals[(info.root - (fromChord ? reference.root : key) + 12) % 12]
    : "";
  const relation = single
    ? interval +
      (fromChord ? " de " + reference.symbol : " a partir de " + sol[key])
    : "";
  const estimated = analysis && !picked && !event.manual && !sync.event;
  const eventTitle =
    estimated && !sorted.length
      ? chords
        ? "Sem acorde definido"
        : "Sem nota detectada"
      : title;
  const status =
    event.manual === true
      ? "Correção manual"
      : estimated
        ? sorted.length
          ? "Estimativa"
          : "Detecção inconclusiva"
        : "";
  const explanation =
    single && fromChord
      ? relation + ". " + why
      : estimated && !sorted.length
        ? "O detector não encontrou alturas suficientes. Pode haver som neste trecho."
        : why;
  const tune = instrument === "Baixo" ? [43, 38, 33, 28] : tuning;
  const fretted =
    instrument === "Baixo"
      ? sorted.map(
          (n) => 33 + ((info.root + 3) % 12) + ((n - info.root + 12) % 12),
        )
      : event.notes;
  const shape =
    event.manual?.instrument === instrument
      ? event.manual.shape
      : (tune === tuning && event.shape) || fingering(fretted, tune);
  function press(i, f) {
    preview({
      notes: [tune[i] + f],
      manual: { instrument, shape: tune.map((_, j) => (i === j ? f : -1)) },
    });
  }
  const percent = (time / duration) * 100;
  const file = useRef(),
    timer = useRef(),
    last = useRef(-1);
  const inScale = (n) => scale.includes((n - key + 12) % 12);
  function sound(notes, len) {
    init(vol);
    play(notes, len);
  }
  function pause() {
    if (example) pick(null);
    setExample(false);
    requestedTime.current = null;
    run(false);
    audio?.pause();
    stopSound();
    clearInterval(timer.current);
    last.current = -1;
  }
  function seek(t) {
    if (example) pause();
    if (running) requestedTime.current = t;
    pick(null);
    last.current = -1;
    stopSound();
    setTime(t);
    if (audio) audio.currentTime = t;
  }
  function toggle() {
    if (running) return pause();
    if (example) pause();
    init(vol);
    pick(null);
    if (time >= duration - 0.01) seek(0);
    run(true);
  }
  function go(i) {
    seek(events[(i + events.length) % events.length].time);
  }
  function preview(e) {
    pause();
    pick(e);
    sound(e.notes);
  }
  function open(m) {
    job.current?.abort();
    job.current = null;
    pause();
    live?.stop();
    listen(null);
    hear(null);
    message("");
    show(m);
  }
  function load(s, item = null) {
    if (!item && sample) {
      release(song);
      savedStudy.current = null;
    }
    setSample(item ? { item, id: (sample?.id || 0) + 1 } : null);
    setTools(false);
    setRange(false);
    changeFormat(
      s.chart
        ? "Cifra"
        : s.sheet
          ? "Partitura"
          : s.tabs
            ? "Tablatura"
            : "Notas",
    );
    pause();
    setLayer("Original");
    setView("Notas");
    setSong(s);
    pick(null);
    setTime(s.position || 0);
    show("");
    if (s.audio) s.audio.currentTime = s.position || 0;
  }
  useEffect(() => {
    if (!running) return;
    let frame,
      t = time,
      then = performance.now(),
      draw = 0;
    if (audio) {
      audio.volume = vol;
      audio.playbackRate = parseFloat(speed);
      audio.play().catch(() => run(false));
    }
    function tick(now) {
      t = audio
        ? audio.currentTime
        : t + ((now - then) * parseFloat(speed)) / 1000;
      then = now;
      if (requestedTime.current != null) {
        t = requestedTime.current;
        requestedTime.current = null;
      }
      if (song.range?.b != null && (t >= song.range.b || audio?.ended)) {
        t = song.range.a;
        last.current = -1;
        stopSound();
        if (audio) {
          audio.currentTime = t;
          if (audio.paused) audio.play();
        }
      }
      if (t >= duration || audio?.ended) {
        t = 0;
        last.current = -1;
        if (!loop) {
          pause();
          setTime(0);
          if (audio) audio.currentTime = 0;
          return;
        }
        if (audio) {
          audio.currentTime = 0;
          audio.play();
        }
      }
      const i = eventIndex(events, t);
      if (!audio && i >= 0 && last.current !== i) {
        last.current = i;
        sound(events[i].notes, (events[i].end - t) / parseFloat(speed));
      }
      if (now - draw > 42) {
        setTime(t);
        draw = now;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, speed, loop, song, vol, audio, events]);
  useEffect(() => {
    function keydown(e) {
      if (e.key === "Escape" && modal) open("");
      if (e.key === "Escape" && guide) setGuide(false);
      if (!modal && e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });
  async function upload(e) {
    const f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    init(vol);
    open("Analisando arquivo…");
    const controller = new AbortController();
    job.current = controller;
    setProgress({ stage: "Preparando o áudio", percent: 0 });
    try {
      const s = await readFile(f, controller.signal, (stage, percent) =>
        setProgress({ stage, percent }),
      );
      if (controller.signal.aborted) return;
      if (s.audio) {
        s.file = f;
        s.recording = true;
      }
      addSong(s);
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error(err);
      show("Falha na leitura");
      message("Escolha um MIDI com notas ou um áudio válido em MP3 ou WAV.");
    } finally {
      if (job.current === controller) job.current = null;
    }
  }
  function addSong(s, item = null) {
    if (s.analysis && s.audio) {
      s.layers = { Original: s.audio };
      const names = ["Graves", "Percussão", "Harmônicos"];
      s.analysis.parts.forEach((part, i) => {
        const track = new Audio();
        track.preload = "metadata";
        track.src = URL.createObjectURL(part);
        s.layers[names[i]] = track;
      });
    }
    if (item) {
      load(s, item);
      return;
    }
    const existing = library.find(
      (item) => item === s || (s.id && item.id === s.id),
    );
    if (existing && existing !== s) removeSong(existing);
    setLibrary((l) => [s, ...l.filter((item) => item !== existing)]);
    load(s);
  }
  function removeSong(s) {
    if (song === s) load(studies[0]);
    release(s);
    setLibrary((items) => items.filter((item) => item !== s));
  }
  function demo() {
    pause();
    let i = 0;
    const step = () => {
      sound(demos[lesson][i++], 0.65);
      if (i >= demos[lesson].length) clearInterval(timer.current);
    };
    timer.current = setInterval(step, 667);
    step();
  }
  const start = Math.floor(idx / 8) * 8;
  useEffect(() => {
    const el = document.querySelector(".sequence .now");
    if (el) {
      const box = el.parentElement;
      box.scrollLeft =
        el.offsetLeft - box.offsetLeft - (box.clientWidth - el.clientWidth) / 2;
    }
  }, [idx, song, view]);
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => open("")}>
            <AudioLines size={32} strokeWidth={2.8} />
            EntreNotas
          </button>
          <nav>
            {nav.map((n, i) => {
              const I = [Compass, GraduationCap, Target, FlaskConical][i];
              return (
                <button
                  key={n}
                  className={(modal || nav[0]) === n ? "selected" : ""}
                  onClick={() => open(i ? n : "")}
                >
                  <I size={18} />
                  {n}
                </button>
              );
            })}
          </nav>
          <div className="row">
            <button
              className="libraryBtn"
              aria-label="Minha biblioteca"
              onClick={() => open("Minha biblioteca")}
            >
              <LibraryBig size={19} />
              <span>Biblioteca</span>
            </button>
            <button className="primary" onClick={() => open("Importar música")}>
              <Upload size={17} />
              Importar música
            </button>
            <Icon
              icon={CircleHelp}
              size={21}
              title="Ajuda"
              action={() => open("Ajuda")}
            />
          </div>
        </div>
      </header>
      <main className="wrap">
        {__LOCAL__ && <RuntimeStatus />}
        <section className="player">
          <img src="./cover.svg" alt="" />
          <div className="meta">
            <button onClick={() => open("Escolher música")}>
              {song.title}
              <ChevronDown size={17} />
            </button>
            <div>
              <Music2 size={14} />
              {sol[key]} maior{song.imported ? "*" : ""} <i />{" "}
              {song.bpm
                ? song.bpm + " BPM"
                : analysis
                  ? "Basic Pitch"
                  : "Melodia estimada"}
              {song.meter && (
                <>
                  <i />
                  {song.meter}
                </>
              )}
            </div>
          </div>
          <div className="transport">
            <Icon
              icon={SkipBack}
              title="Anterior"
              action={() => go(idx - 1)}
              fill
            />
            <button
              aria-label={running ? "Pausar" : "Reproduzir"}
              className="play"
              onClick={toggle}
            >
              {running ? (
                <Pause fill="currentColor" />
              ) : (
                <Play fill="currentColor" size={21} />
              )}
            </button>
            <Icon
              icon={SkipForward}
              title="Próximo"
              action={() => go(idx + 1)}
              fill
            />
          </div>
          <div className="track">
            <div className="wave">
              {(song.wave || wave).map((h, i) => (
                <b
                  key={i}
                  style={{
                    height: Math.max(6, h * 100) + "%",
                    background: i / 1.8 <= percent ? "var(--green)" : "",
                  }}
                />
              ))}
              <em style={{ left: percent + "%" }} />
              <input
                aria-label="Posição"
                type="range"
                min="0"
                max={duration}
                step=".01"
                value={time}
                onChange={(e) => seek(+e.target.value)}
              />
            </div>
            <div className="times">
              <span>{clock(time)}</span>
              {clock(duration)}
            </div>
          </div>
          <div className="tools">
            <Icon
              icon={Repeat}
              title="Repetir música"
              active={loop}
              action={() => repeat(!loop)}
            />
            <Select
              value={speed}
              options={["0.5x", "0.75x", "1x", "1.25x", "1.5x", "2x"]}
              change={rate}
            />
            <Icon
              icon={vol ? Volume2 : VolumeX}
              title={vol ? "Silenciar" : "Ativar som"}
              action={() => {
                volume(vol ? 0 : 0.7);
                init(vol ? 0 : 0.7);
              }}
            />
          </div>
        </section>
        {sample && (
          <SampleBar
            item={sample.item}
            start={startSample}
            exit={resumeStudy}
            open={open}
          />
        )}
        <Toolbar
          format={format}
          change={changeFormat}
          open={open}
          tools={tools}
          toggleTools={() => setTools(!tools)}
          range={range}
          toggleRange={() => setRange(!range)}
          openGuide={() => setGuide(true)}
          tryFormat={() => startSample(formatExample(format))}
        />
        <div hidden={!range}>
          <Range song={song} time={time} seek={seek} />
        </div>
        <div
          key={sample?.id || 0}
          className="toolPanel"
          ref={toolbox}
          hidden={!tools}
        >
          <div className="row">
            <button className="link" onClick={() => open("Ajuda")}>
              Ajuda
            </button>
            <button className="link" onClick={() => open("Minha biblioteca")}>
              Pesquisar música
            </button>
          </div>
          <ToolExamples.Provider value={(id) => startSample(toolExample(id))}>
            {song.audio && song.layers ? (
              <Mixer
                key={song.audio.src}
                song={song}
                layer={layer}
                changeLayer={changeLayer}
                volume={vol}
                pause={pause}
              />
            ) : (
              <Tool id="mixer" />
            )}
            {running ? (
              <ActionCard
                id="review"
                action="Pausar e revisar"
                run={() => {
                  pause();
                  reveal("review");
                }}
              />
            ) : (
              <Correction
                key={[song.title, view, idx, current.manual, current.time].join(
                  ":",
                )}
                current={current}
                source={source}
                changes={changes}
                index={idx}
                detected={!!analysis}
                apply={(next, t) => {
                  corrected(source, next, duration);
                  setSong({
                    ...song,
                    corrections: { ...song.corrections, [view]: next },
                  });
                  seek(t);
                }}
              />
            )}
            <Teacher
              initialQuestion={sample?.item[3] === "teacher" ? 3 : 0}
              key={song.title + "-lesson"}
              tonic={key}
              event={event}
              previous={previous}
              time={time}
              sound={sound}
            />
            <Circle
              key={song.title}
              tonic={key}
              event={event}
              previous={previous}
              sound={sound}
            />
            <Triads
              key={song.title + "-triads"}
              event={event}
              guided={sample?.item[3] === "triads"}
              resume={resumeStudy}
              hear={(notes, spread) => {
                pause();
                init(vol);
                play(notes, 1.35, spread);
              }}
            />
            <Frets key={song.title + key} tonic={key} sound={sound} />
          </ToolExamples.Provider>
        </div>
        {analysis && (
          <section className="trackSettings">
            {song.layers ? (
              <div className="row">
                <Headphones size={18} />
                Ouvir{" "}
                <Select
                  options={Object.keys(song.layers)}
                  value={layer}
                  change={changeLayer}
                />
              </div>
            ) : (
              <span>Sem áudio · Reprodução sintetizada</span>
            )}
            <div className="row">
              Visualizar{" "}
              <Select
                options={["Notas", "Acordes"]}
                value={view}
                change={(v) => {
                  pick(null);
                  setView(v);
                }}
              />
            </div>
            <small>
              {chords
                ? "Tríades estimadas em janelas de meio segundo."
                : "Notas simultâneas detectadas na gravação."}{" "}
              A camada de áudio altera apenas o que você ouve.
            </small>
          </section>
        )}
        {format === "Tablatura" && song.tabs && (
          <GuitarPro
            key={
              (sample?.id || 0) +
              song.tabs.map((t) => t.name + t.bars.length).join()
            }
            tabs={song.tabs}
            preview={preview}
          />
        )}
        {format === "Partitura" && song.sheet && (
          <Sheet
            key={song.title + song.sheet.length + (sample?.id || 0)}
            song={song}
            time={time}
            seek={seek}
          />
        )}
        {format === "Cifra" && song.chart && (
          <Chart
            sync={sync}
            time={time}
            seek={seek}
            key={song.title + song.chart.text + (sample?.id || 0)}
            song={song}
            preview={(v) => (v ? preview(v) : pick(null))}
          />
        )}
        <div className="workspace">
          <div className="stage">
            {example && (
              <div className="row exampleBanner">
                Exemplo C → Am
                <button className="link" onClick={finishExample}>
                  Voltar ao estudo
                </button>
              </div>
            )}
            <div className="left">
              <section>
                <div className="heading">
                  <h2>
                    <Activity />
                    Fluxo de notas
                  </h2>
                  <div className="legend">
                    <span>Em execução</span>
                    <span>Na escala</span>
                    <span>Fora da escala</span>
                  </div>
                </div>
                <div className="notes">
                  {names.map((n, i) => (
                    <button
                      key={n}
                      onClick={() => preview({ notes: [60 + i] })}
                      className={
                        sorted.includes(i)
                          ? "active"
                          : inScale(i)
                            ? "scale"
                            : ""
                      }
                    >
                      {n}
                      <small>{sol[i]}</small>
                    </button>
                  ))}
                </div>
              </section>
              <section className={large ? "large" : ""}>
                <div className="heading">
                  <h2>
                    {instrument === "Piano" ? <Piano /> : <Guitar />}
                    <Select
                      value={instrument}
                      change={choose}
                      options={["Violão", "Guitarra", "Baixo", "Piano"]}
                    />
                  </h2>
                  <div className="row">
                    <button
                      className="toggle"
                      aria-pressed={dots}
                      onClick={() => setDots(!dots)}
                    >
                      <b />
                      Mostrar escala
                    </button>
                    <Icon
                      icon={large ? Minimize2 : Maximize2}
                      title={large ? "Reduzir" : "Ampliar"}
                      action={() => expand(!large)}
                    />
                  </div>
                </div>
                {instrument === "Piano" ? (
                  <div className="piano">
                    {Array.from({ length: 36 }, (_, i) => i + 36).map((n) => (
                      <button
                        key={n}
                        className={
                          (names[n % 12].length > 1 ? "black " : "") +
                          (event.notes.some(
                            (v) =>
                              v === n ||
                              ((v < 36 || v > 71) && n === 48 + (v % 12)),
                          )
                            ? "active"
                            : dots && inScale(n)
                              ? "hint"
                              : "")
                        }
                        onClick={() => preview({ notes: [n] })}
                      >
                        {names[n % 12]}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="scroll">
                    <div className="neck">
                      {tune.map((n, i) => (
                        <div
                          className="string"
                          key={n}
                          style={{ "--weight": 1 + i * 0.55 + "px" }}
                        >
                          <button className="open" onClick={() => press(i, 0)}>
                            {names[n % 12]}
                            <strong className={shape[i] === 0 ? "ring" : ""}>
                              {shape[i] < 0 ? "×" : ""}
                            </strong>
                          </button>
                          {Array.from({ length: 12 }, (_, j) => (
                            <button
                              title={
                                sol[(n + j + 1) % 12] + " · casa " + (j + 1)
                              }
                              key={j}
                              onClick={() => press(i, j + 1)}
                            >
                              {shape[i] === j + 1 ? (
                                <b>{names[(n + j + 1) % 12]}</b>
                              ) : dots && inScale(n + j + 1) ? (
                                <u />
                              ) : null}
                            </button>
                          ))}
                        </div>
                      ))}
                      <div className="numbers">
                        {names.map((_, i) => (
                          <span key={i}>{i + 1}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {instrument !== "Piano" && (
                  <div className="legend guitar">
                    <span>Pressionada</span>
                    <span>Solta</span>
                    <span>Não tocar</span>
                    {dots && <span>Na escala</span>}
                  </div>
                )}
                {shape.filter((f) => f >= 0).length < fretted.length &&
                  instrument !== "Piano" && (
                    <small>Posição parcial para esta afinação.</small>
                  )}
              </section>
            </div>
            <section className="timeline">
              <div className="heading">
                <h2>
                  <ListMusic />
                  {format === "Notas"
                    ? analysis && !chords
                      ? "Sequência de notas"
                      : "Sequência de acordes"
                    : format}
                </h2>{" "}
                <div className="row">
                  <Icon
                    icon={ChevronLeft}
                    title="Voltar trecho"
                    action={() => go(Math.max(0, idx - 8))}
                  />
                  <Icon
                    icon={ChevronRight}
                    title="Avançar trecho"
                    action={() => go(Math.min(events.length - 1, idx + 8))}
                  />
                </div>
              </div>
              <div className="sequence">
                {events.slice(start, start + 8).map((e, i) => (
                  <button
                    key={i}
                    onClick={() => go(i + start)}
                    className={idx === i + start ? "now" : ""}
                  >
                    <small>{clock(e.time)}</small>
                    {tab === "Cifras" ? (
                      describe(e.notes, key, e.label).symbol || "–"
                    ) : tab === "Tablatura" ? (
                      <code>
                        {(e.shape || fingering(e.notes, tuning)).map((f, j) => (
                          <div key={j}>
                            {names[tuning[j] % 12]}──{f < 0 ? "─" : f}──
                          </div>
                        ))}
                      </code>
                    ) : (
                      <Staff notes={e.notes} />
                    )}
                  </button>
                ))}
              </div>
              {tab !== "Cifras" && (
                <p>
                  {tab === "Partitura"
                    ? "Clave de sol · Alturas sem duração rítmica"
                    : "Violão em afinação padrão · Posições sugeridas"}
                </p>
              )}
            </section>
          </div>
          <section className="analysis">
            <div className="heading">
              <h2>
                <Lightbulb />
                Análise
              </h2>
              <button className="desktopGuide" onClick={() => setGuide(true)}>
                <BookOpen size={17} />
                Guia de estudo
              </button>
            </div>
            <div className="chord">
              <strong>{symbol || "–"}</strong>
              <div>
                <h3>{eventTitle}</h3>
                <small>
                  {status && <span className="analysisStatus">{status}</span>}
                  {single
                    ? relation
                    : sorted.length
                      ? [d >= 0 && degrees[d] + " grau", role]
                          .filter(Boolean)
                          .join(" · ")
                      : !estimated && "Silêncio"}
                </small>
              </div>
              {sorted.length > 0 && (
                <Icon
                  icon={Volume2}
                  title="Ouvir notas"
                  action={() => {
                    pause();
                    sound(event.notes);
                  }}
                />
              )}
            </div>
            <div className="analysisDetails">
              {sorted.length > 1 && <h4>Notas do acorde</h4>}
              <div className="parts">
                {!single &&
                  sorted.map((n) => (
                    <button key={n} onClick={() => sound([60 + n])}>
                      <b>{names[n]}</b>
                      <span>{sol[n]}</span>
                      <small>{intervals[(n - info.root + 12) % 12]}</small>
                    </button>
                  ))}
              </div>
              <hr />
              <h3>Por que funciona?</h3>
              <p>{explanation}</p>
            </div>
            <button
              className="link"
              onClick={() => {
                setGuide(false);
                open("Entenda a harmonia");
              }}
            >
              Ver explicação completa <ChevronRight size={16} />
            </button>
          </section>
        </div>
        <StudyRail
          shown={guide}
          close={() => setGuide(false)}
          playExample={playExample}
          reset={finishExample}
        />
        <Shortcuts reveal={reveal} />
        {song.imported && (
          <p>
            * Tonalidade maior estimada. As posições são sugestões.{" "}
            {analysis
              ? "As camadas são aproximações por frequência e ataques. Podem conter sons de vários instrumentos. As notas e cifras são estimativas da mistura original."
              : audio && "Análise simplificada de uma nota por vez."}
          </p>
        )}
        {import.meta.env.PROD && import.meta.env.MODE !== "standalone" && (
          <Offline />
        )}
      </main>
      <input
        hidden
        ref={file}
        type="file"
        accept=".mid,.midi,.wav,.mp3,.m4a,.ogg"
        onChange={upload}
      />
      {modal && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) open("");
          }}
        >
          <section role="dialog" aria-modal="true">
            <div className="heading">
              <h2>{modal}</h2>
              <Icon icon={X} title="Fechar" action={() => open("")} />
            </div>
            {modal === "Experimentar exemplo" && (
              <Gallery start={startSample} />
            )}
            {modal === "Guitar Pro" && (
              <TabPicker song={song} close={() => open("")} />
            )}
            {modal === "Importar partitura" && (
              <SheetPicker song={song} close={() => open("")} />
            )}
            {modal === "Editor de cifras" && (
              <ChartEditor song={song} close={() => open("")} />
            )}
            {modal === "Analisando arquivo…" && progress && (
              <div aria-live="polite">
                <p>
                  {progress.stage} · {progress.percent}%
                </p>
                <progress max="100" value={progress.percent} />
                <p>
                  Mantenha a página aberta. O tempo de análise depende do
                  aparelho e da duração do arquivo.
                </p>
                <button className="link" onClick={() => open("")}>
                  Cancelar análise
                </button>
              </div>
            )}
            {modal === "Importar música" && (
              <>
                <p>
                  Abra um MIDI ou escolha um áudio. O Basic Pitch estima notas
                  simultâneas. Você poderá explorar acordes e ouvir graves,
                  percussão e harmônicos separadamente.
                </p>
                <button
                  className="primary"
                  onClick={() => file.current.click()}
                >
                  <Upload size={17} />
                  Selecionar arquivo
                </button>
                <p>
                  O processamento acontece neste navegador. Use Minha biblioteca
                  para salvar o estudo antes de recarregar a página.
                </p>
              </>
            )}
            {modal === "Minha biblioteca" && (
              <Library
                song={song}
                time={time}
                seek={seek}
                add={addSong}
                remove={removeSong}
                close={() => open("")}
              />
            )}
            {modal === "Escolher música" &&
              library.map((s, i) => (
                <div className="row" key={i}>
                  <button className="item" onClick={() => load(s)}>
                    <Music2 size={17} />
                    {s.title} · {clock(s.duration)}
                    {s === song && <Check />}
                  </button>
                  {s.imported && s !== savedStudy.current?.song && (
                    <Icon
                      icon={X}
                      title={"Remover " + s.title}
                      action={() => removeSong(s)}
                    />
                  )}
                </div>
              ))}
            {modal === "Ajuda" && (
              <>
                <p>
                  Use a barra de espaço para tocar ou pausar. Clique na onda
                  para navegar e no título da música para trocar de estudo.
                </p>
                <p>
                  Clique em qualquer nota, tecla ou casa para ouvir e analisar.
                  A reprodução retoma a sequência original.
                </p>
                <p>
                  No violão, a linha superior é a corda mais aguda. O círculo
                  vazio indica uma corda solta e o × indica uma corda que fica
                  em silêncio.
                </p>
                <button className="primary" onClick={() => open(nav[1])}>
                  Começar a aprender
                </button>
              </>
            )}
            {modal === "Entenda a harmonia" && (
              <>
                <h3>{eventTitle}</h3>
                <p>{explanation}</p>
                {sorted.length > 1 && (
                  <p>
                    {sorted
                      .map(
                        (n) =>
                          sol[n] + " · " + intervals[(n - info.root + 12) % 12],
                      )
                      .join(" / ")}
                  </p>
                )}
                <h4>Escala de {sol[key]} maior</h4>
                <p>{scale.map((n) => sol[(n + key) % 12]).join(" · ")}</p>
                <p>
                  {sorted.length === 3
                    ? "Uma tríade usa graus alternados. A fundamental dá nome ao acorde, a terça define a qualidade maior ou menor e a quinta completa a estrutura. "
                    : ""}
                  As outras notas podem aparecer na melodia ou como extensões.
                  Experimente acrescentar uma nota e escute a diferença.
                </p>
                <div className="tabs">
                  {names
                    .filter((n, i) => !sorted.includes(i) && inScale(i))
                    .map((n) => (
                      <button
                        key={n}
                        onClick={() =>
                          sound([...event.notes, 60 + names.indexOf(n)])
                        }
                      >
                        + {n}
                      </button>
                    ))}
                </div>
              </>
            )}
            {modal === nav[1] && (
              <>
                <Select
                  options={topics}
                  value={topics[lesson]}
                  change={(v) => {
                    pause();
                    study(topics.indexOf(v));
                  }}
                />
                <p>{lessons[lesson]}</p>
                <div className="row">
                  <button className="primary" onClick={demo}>
                    <Headphones size={16} />
                    Ouvir exemplo
                  </button>
                  <button
                    className="link"
                    onClick={() => {
                      pause();
                      study((lesson + 1) % topics.length);
                    }}
                  >
                    Próxima aula
                  </button>
                </div>
              </>
            )}
            {modal === nav[2] && (
              <>
                <p>
                  Toque a nota indicada em qualquer oitava. O microfone escuta
                  uma nota por vez.
                </p>
                <h2>
                  {sol[root]} ({names[root]})
                </h2>
                <p>
                  {heard == null
                    ? "Aguardando som…"
                    : heard % 12 === root
                      ? "Acertou!"
                      : "Você tocou " + sol[heard % 12]}
                </p>
                <div className="row">
                  <button
                    className="primary"
                    onClick={async () => {
                      if (live) {
                        live.stop();
                        listen(null);
                        return;
                      }
                      try {
                        init(vol);
                        const stop = await microphone(hear);
                        if (
                          !document
                            .querySelector("[role=dialog] h2")
                            ?.textContent.includes("Praticar")
                        )
                          stop();
                        else listen({ stop });
                      } catch {
                        message(
                          "Microfone indisponível. Confira a permissão do navegador.",
                        );
                      }
                    }}
                  >
                    <Mic size={16} />
                    {live ? "Desligar" : "Ativar microfone"}
                  </button>
                  <button className="link" onClick={() => sound([60 + root])}>
                    Ouvir
                  </button>
                  <button
                    className="link"
                    onClick={() => {
                      setRoot((root + 7) % 12);
                      hear(null);
                    }}
                  >
                    Próxima
                  </button>
                </div>
              </>
            )}
            {modal === nav[3] && (
              <>
                <p>Escolha a fundamental e a formação da tríade.</p>
                <div className="row">
                  <Select
                    value={names[root]}
                    options={names}
                    change={(v) => setRoot(names.indexOf(v))}
                  />
                  <Select
                    value={
                      quality === "m" ? "Menor" : quality ? "Diminuta" : "Maior"
                    }
                    options={["Maior", "Menor", "Diminuta"]}
                    change={(v) =>
                      setQuality({ Maior: "", Menor: "m", Diminuta: "dim" }[v])
                    }
                  />
                </div>
                <p>
                  {describe(
                    triad(root, quality).notes,
                    key,
                    triad(root, quality).label,
                  )
                    .sorted.map((i) => sol[i])
                    .join(" + ")}
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    show("");
                    preview(triad(root, quality));
                  }}
                >
                  Ouvir e visualizar
                </button>
              </>
            )}
            {msg && <p>{msg}</p>}
          </section>
        </div>
      )}
    </>
  );
}
function Staff({ notes }) {
  const positions = notes.map(
    (n) =>
      72 -
      (Math.floor(n / 12) * 7 +
        [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][n % 12] -
        37) *
        4,
  );
  return (
    <svg
      viewBox={`0 ${Math.min(0, ...positions.map((y) => y - 8))} 100 ${Math.max(118, ...positions.map((y) => y + 9)) - Math.min(0, ...positions.map((y) => y - 8))}`}
    >
      {[40, 48, 56, 64, 72].map((y) => (
        <path key={y} d={"M0 " + y + "h100"} stroke="currentColor" />
      ))}
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        d="M9 67 C3 58 23 50 17 64 C9 78 -4 57 9 48 Q24 31 14 27 Q7 34 13 57 L16 76 Q15 86 8 81"
      />
      {positions.map((y, i) => (
        <g key={i} fill="currentColor">
          {Array.from(
            { length: Math.floor(Math.max(0, 40 - y, y - 72) / 8) },
            (_, j) => (
              <path
                key={j}
                stroke="currentColor"
                d={"M47 " + (y > 72 ? 80 + j * 8 : 32 - j * 8) + "h17"}
              />
            ),
          )}
          <ellipse cx="55" cy={y} rx="5" ry="3.5" />
          {names[notes[i] % 12].includes("#") && (
            <text x="39" y={y + 4}>
              ♯
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
