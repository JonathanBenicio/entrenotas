import React, { createContext, useContext } from "react";
import {
  AudioLines,
  SlidersHorizontal,
  MessagesSquare,
  CircleDotDashed,
  Grid2X2,
  Triangle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

type ToolId = keyof typeof cards;
export const ToolExamples = createContext<((id: ToolId) => void) | null>(null);

interface ToolProps {
  id: ToolId;
  state?: React.ReactNode;
  className?: string;
  onToggle?: React.ReactEventHandler<HTMLDetailsElement>;
  children?: React.ReactNode;
}

const cards = {
  review: [
    AudioLines,
    "Revisar evento",
    "Corrija as notas ou o início de um trecho.",
    "Revisar",
  ],
  mixer: [
    SlidersHorizontal,
    "Mesa de mixagem",
    "Isole os graves para ouvir o baixo.",
    "Mixar áudio",
  ],
  teacher: [
    MessagesSquare,
    "Professor musical",
    "Descubra quais notas dois acordes têm em comum.",
    "Fazer uma pergunta",
  ],
  circle: [
    CircleDotDashed,
    "Círculo das quintas",
    "Compare dois tons e encontre a relativa menor.",
    "Comparar tons",
  ],
  map: [
    Grid2X2,
    "Mapa do violão · CAGED",
    "Localize o mesmo acorde em outras casas do violão.",
    "Abrir mapa",
  ],
  triads: [
    Triangle,
    "Explorador de tríades",
    "Mude a terça e ouça Dó maior virar Dó menor.",
    "Explorar tríades",
  ],
} as const;

export function Tool({
  id,
  state,
  className = "",
  onToggle,
  children,
}: ToolProps) {
  const [Icon, title, tip, action] = cards[id];
  const example = useContext(ToolExamples);
  if (!children)
    return (
      <ActionCard
        id={id}
        action="Abrir exemplo WAV"
        run={() => example?.(id)}
      />
    );
  function toggle(e: React.SyntheticEvent<HTMLDetailsElement>) {
    const panel = e.currentTarget;
    if (panel !== e.target) return;
    onToggle?.(e);
    if (panel.open || panel.contains(document.activeElement)) {
      const summary = panel.querySelector("summary");
      summary?.focus({ preventScroll: true });
      summary?.scrollIntoView({ block: panel.open ? "start" : "nearest" });
    }
  }
  return (
    <details
      className={"sync toolCard " + className}
      data-tool={id}
      name="studyTools"
      onToggle={toggle}
    >
      <summary>
        <span className="toolName">
          <Icon size={22} />
          {title}
        </span>
        {state && <small>{state}</small>}
        <span className="toolTip">{tip}</span>
        <span className="toolAction">
          {action} <ArrowRight size={18} />
        </span>
        <span className="toolBack">
          <ArrowLeft size={18} /> Voltar às ferramentas
        </span>
      </summary>
      <button className="link toolExample" onClick={() => example?.(id)}>
        {id === "triads"
          ? "Praticar Dó maior e menor"
          : "Abrir exemplo da galeria"}
      </button>
      {children}
    </details>
  );
}

export function ActionCard({
  id,
  action,
  run,
}: {
  id: ToolId;
  action: string;
  run: () => void;
}) {
  const [Icon, title, tip] = cards[id];
  return (
    <button className="toolCard" onClick={run}>
      <span className="toolName">
        <Icon size={22} />
        {title}
      </span>
      <span className="toolTip">{tip}</span>
      <span className="toolAction">
        {action}
        <ArrowRight size={18} />
      </span>
    </button>
  );
}
