import React, { useEffect, useRef, useState } from "react";
import {
  PanelsTopLeft,
  Activity,
  Music2,
  Piano,
  Guitar,
  Repeat,
  SlidersHorizontal,
  ChevronDown,
  BookOpen,
  Lightbulb,
  X,
  Footprints,
  ArrowRight,
  ArrowLeft,
  Volume2,
  CircleDotDashed,
  Grid2X2,
  MessagesSquare,
  ChevronRight,
} from "lucide-react";
import "./study.css";

const formats = [
  ["Notas", Activity],
  [
    "Cifra",
    Music2,
    "Editar cifra",
    "Editor de cifras",
    "Cole uma cifra e toque em um acorde para ouvir sua formação. Com capotraste na casa 2, a forma de Dó soa como Ré. Use Sincronizar cifra para marcar a entrada de cada acorde.",
  ],
  [
    "Partitura",
    Piano,
    "Importar partitura",
    "Importar partitura",
    "A sequência mostra alturas em clave de sol. Para estudar durações, abra um MusicXML. Em 4/4, conte dois tempos para uma mínima.",
  ],
  [
    "Tablatura",
    Guitar,
    "Guitar Pro",
    "Guitar Pro",
    "Leia cada linha como uma corda. Na primeira corda do violão, 0 indica Mi solta e 1 indica Fá na primeira casa. Importe um arquivo Guitar Pro para ver as pistas.",
  ],
];
export function Toolbar({
  format,
  change,
  tools,
  toggleTools,
  range,
  toggleRange,
  openGuide,
  tryFormat,
  open,
}) {
  const [, , label, modal, hint] = formats.find(([name]) => name === format);
  return (
    <>
      <div className="toolbar">
        <div className="views">
          {formats.map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={format === name}
              className={format === name ? "currentView" : ""}
              onClick={() => change(name)}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </div>
        <div className="quick">
          <button
            className="galleryButton"
            aria-label="Experimentar exemplo"
            title="Experimentar exemplo"
            onClick={() => open("Experimentar exemplo")}
          >
            <PanelsTopLeft size={17} />
            <span>Exemplos</span>
          </button>
          <button aria-expanded={range} onClick={toggleRange}>
            <Repeat size={17} />
            Repetir A–B
          </button>
          <button
            className="toolBtn"
            aria-expanded={tools}
            onClick={toggleTools}
          >
            <SlidersHorizontal size={17} />
            Ferramentas
            <ChevronDown size={14} />
          </button>
          <button className="mobileGuide" onClick={openGuide}>
            <BookOpen size={17} />
            Guia
          </button>
        </div>
      </div>
      {hint && (
        <section className="formatTip">
          <p>{hint}</p>
          <button className="link" onClick={tryFormat}>
            Testar {format.toLowerCase()}
          </button>
          <button className="primary" onClick={() => open(modal)}>
            {label}
          </button>
        </section>
      )}
    </>
  );
}
export function Shortcuts({ reveal }) {
  return (
    <div className="quickLinks">
      {[
        ["Círculo das quintas", CircleDotDashed, "circle"],
        ["Mapa CAGED", Grid2X2, "map"],
        ["Professor musical", MessagesSquare, "teacher"],
      ].map(([name, Icon, id]) => (
        <button key={id} onClick={() => reveal(id)}>
          <Icon size={17} />
          {name}
          <ChevronRight size={16} />
        </button>
      ))}
    </div>
  );
}

const steps = [
  [
    "O que muda de C para Am?",
    "Dó e Mi ficam nos dois acordes. Nesta comparação, Sol sobe um tom e vira Lá. Ouça a troca e acompanhe as três notas.",
    "Ouvir a troca",
  ],
  [
    "Experimente no violão",
    "Mantenha os dedos nas cordas 2 e 4. Tire o dedo da 5ª corda e pressione a 3ª na casa 2. Toque a partir da 5ª corda.",
    "Ver no braço",
  ],
  [
    "Agora é sua vez",
    "Alterne entre C e Am em um pulso regular. Mantenha dois dedos no lugar e compare o som com o exemplo.",
    "Ouvir de novo",
  ],
];
export function StudyRail({ children, shown, close, playExample, reset }) {
  const [guide, setGuide] = useState(true),
    [step, move] = useState(0);
  const panel = useRef(null);
  const [title, explanation, action] = steps[step];
  useEffect(() => {
    const narrow = matchMedia("(max-width:980px)"),
      el = panel.current;
    function adapt() {
      if (!el.showModal) {
        el.toggleAttribute("open", !narrow.matches || shown);
        return;
      }
      el.close();
      if (!narrow.matches) el.setAttribute("open", "");
      else if (shown) el.showModal();
    }
    adapt();
    if (!narrow.addEventListener) {
      narrow.addListener(adapt);
      return () => narrow.removeListener(adapt);
    }
    narrow.addEventListener("change", adapt);
    return () => narrow.removeEventListener("change", adapt);
  }, [shown]);
  useEffect(() => {
    panel.current.scrollTop = 0;
  }, [guide, step, shown]);
  return (
    <dialog
      ref={panel}
      className="studyRail"
      aria-label="Estudo musical"
      onCancel={close}
      onClick={(e) => {
        if (
          e.target === panel.current &&
          e.clientY < e.currentTarget.getBoundingClientRect().top
        )
          close();
      }}
    >
      <div className="railTabs">
        <button
          className={!guide ? "chosen" : ""}
          aria-pressed={!guide}
          onClick={() => setGuide(false)}
        >
          <Lightbulb size={17} />
          Análise
        </button>
        <button
          className={"guideBtn " + (guide ? "chosen" : "")}
          aria-pressed={guide}
          onClick={() => setGuide(true)}
        >
          <BookOpen size={17} />
          Guia de estudo
        </button>
        <button
          className="closeGuide"
          aria-label="Fechar painel"
          onClick={close}
        >
          <X size={17} />
        </button>
      </div>
      <div hidden={!guide} className="guidedLesson">
        <div className="kicker">
          <span>
            <Footprints size={15} /> EXERCÍCIO GUIADO
          </span>
          <span id="count">{step + 1} de 3</span>
        </div>
        <div className="meter">
          {steps.map(([name], i) => (
            <b key={name} className={i <= step ? "passed" : ""} />
          ))}
        </div>
        <h3 aria-live="polite">{title}</h3>
        <p>{explanation}</p>
        <div className="diagram">
          <div className="chords">
            <b>
              C <small>Dó maior</small>
            </b>
            <ArrowRight size={17} />
            <b>
              Am <small>Lá menor</small>
            </b>
          </div>
          {[
            ["C", "Dó", "C", "Dó"],
            ["E", "Mi", "E", "Mi"],
            ["G", "Sol", "A", "Lá"],
          ].map(([a, x, b, y]) => (
            <div key={a} className={"noteFlow " + (a !== b ? "move" : "")}>
              <b>{a}</b>
              <span>{x}</span>
              <div className="bridge">
                <em>{a === b ? "mantém" : "+ 1 tom"}</em>
              </div>
              <span>{y}</span>
              <b>{b}</b>
            </div>
          ))}
        </div>
        {step === 2 && (
          <div className="guidePractice">
            {["C", "Am"].map((c) => (
              <button key={c} onClick={() => playExample(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
        <button
          id="hear"
          onClick={() => {
            if (step === 1) {
              close();
              playExample("Am", true);
            } else playExample();
          }}
        >
          {step === 1 ? <Guitar size={19} /> : <Volume2 size={19} />}
          {action}
        </button>
        <div className="guideActions">
          <button
            id="back"
            aria-label="Passo anterior"
            disabled={!step}
            onClick={() => move(step - 1)}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            id="next"
            onClick={() => {
              if (step === 2) reset();
              move((step + 1) % 3);
            }}
          >
            {step === 2 ? "Recomeçar" : "Próximo passo"}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      <div id="analysisPane" hidden={guide}>
        {children}
      </div>
    </dialog>
  );
}
