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
import {
  names,
  sol,
  scale,
  degrees,
  tuning,
  triad,
  studies,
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
    [tab, switchTab] = state("Cifras"),
    [lesson, study] = state(0),
    [root, setRoot] = state(0),
    [quality, setQuality] = state(""),
    [live, listen] = state(null),
    [heard, hear] = state(null),
    [msg, message] = state("");
  const { events, duration, key, audio } = song;
  const idx = Math.max(
    0,
    events.findLastIndex((e) => e.time <= time),
  );
  const current = events[idx],
    event = picked || current;
  const info = describe(event.notes, key, event.label);
  const { sorted, d, symbol, title, why, role } = info;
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
    run(false);
    audio?.pause();
    stopSound();
    clearInterval(timer.current);
    last.current = -1;
  }
  function seek(t) {
    pick(null);
    last.current = -1;
    stopSound();
    setTime(t);
    if (audio) audio.currentTime = t;
  }
  function toggle() {
    if (running) return pause();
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
    pause();
    live?.stop();
    listen(null);
    hear(null);
    message("");
    show(m);
  }
  function load(s) {
    pause();
    setSong(s);
    pick(null);
    setTime(0);
    show("");
    if (s.audio) s.audio.currentTime = 0;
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
      const i = events.findLastIndex((e) => e.time <= t);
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
  }, [running, speed, loop, song, vol]);
  useEffect(() => {
    function keydown(e) {
      if (e.key === "Escape") open("");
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
    try {
      const s = await readFile(f);
      setLibrary((l) => [s, ...l]);
      load(s);
    } catch (err) {
      console.error(err);
      show("Falha na leitura");
      message("Escolha um MIDI com notas ou um áudio válido em MP3 ou WAV.");
    }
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
  }, [idx, song]);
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
              {song.bpm ? song.bpm + " BPM" : "Melodia estimada"}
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
        <div className="layout">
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
                      sorted.includes(i) ? "active" : inScale(i) ? "scale" : ""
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
                            title={sol[(n + j + 1) % 12] + " · casa " + (j + 1)}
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
          <section className="analysis">
            <h2>
              <Lightbulb />
              Análise harmônica
            </h2>
            <div className="chord">
              <strong>{symbol || "–"}</strong>
              <div>
                <h3>{title}</h3>
                <small>
                  {d >= 0 && sorted.length ? degrees[d] + " grau · " : ""}
                  {sorted.length ? role : "Silêncio"}
                </small>
              </div>
              <Icon
                icon={Volume2}
                title="Ouvir notas"
                action={() => {
                  pause();
                  sound(event.notes);
                }}
              />
            </div>
            <h4>
              {sorted.length === 1 ? "Nota selecionada" : "Notas do acorde"}
            </h4>
            <div className="parts">
              {sorted.map((n) => (
                <button key={n} onClick={() => sound([60 + n])}>
                  <b>{names[n]}</b>
                  <span>{sol[n]}</span>
                  <small>{intervals[(n - info.root + 12) % 12]}</small>
                </button>
              ))}
            </div>
            <hr />
            <h3>Por que funciona?</h3>
            <p>{why}</p>
            <button className="link" onClick={() => open("Entenda a harmonia")}>
              Ver explicação completa <ChevronRight size={16} />
            </button>
          </section>
        </div>
        <section className="timeline">
          <div className="heading">
            <div className="tabs">
              {["Cifras", "Tablatura", "Partitura"].map((t) => (
                <button
                  className={tab === t ? "selected" : ""}
                  key={t}
                  onClick={() => switchTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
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
        {song.imported && (
          <p>
            * Tonalidade maior estimada. As posições são sugestões.{" "}
            {audio &&
              "A análise procura uma nota por vez e pode falhar com vários instrumentos."}
          </p>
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
            {modal === "Importar música" && (
              <>
                <p>
                  Abra um arquivo MIDI para visualizar notas simultâneas ou um
                  áudio para estimar uma melodia de cada vez. Prefira gravações
                  de um único instrumento.
                </p>
                <button
                  className="primary"
                  onClick={() => file.current.click()}
                >
                  <Upload size={17} />
                  Selecionar arquivo
                </button>
                <p>
                  O processamento acontece neste navegador. Os arquivos ficam
                  disponíveis até recarregar a página.
                </p>
              </>
            )}
            {modal === "Escolher música" &&
              library.map((s, i) => (
                <button className="item" key={i} onClick={() => load(s)}>
                  <Music2 size={17} />
                  {s.title} · {clock(s.duration)}
                  {s === song && <Check />}
                </button>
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
                <h3>{title}</h3>
                <p>{why}</p>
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
