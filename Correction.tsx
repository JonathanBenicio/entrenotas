import { Tool } from "./Tool";
import React, { useState } from "react";
import { Note } from "tonal";
import { hypotheses, type Changes, type ReviewedEvent } from "./corrections";
interface CorrectionProps {
  current: ReviewedEvent;
  source: readonly ReviewedEvent[];
  changes?: Changes;
  index: number;
  apply: (changes: Changes, time: number) => void;
  detected: boolean;
}

export function Correction({
  current,
  source,
  changes,
  index,
  apply,
  detected,
}: CorrectionProps) {
  const [error, setError] = useState("");
  const [value, setValue] = useState(
    changes?.[index]?.value ??
      (current.label
        ? "=" + current.label
        : current.notes.map((n) => Note.fromMidi(n)).join(" ") || "-"),
  );
  const [start, setStart] = useState(String(current.time));
  const original = source[index];
  function save(remove: boolean) {
    try {
      const next = { ...changes };
      if (remove) delete next[index];
      else next[index] = { value: value.trim(), time: Number(start) };
      apply(next, remove ? original.time : Number(start));
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível aplicar a correção.",
      );
    }
  }
  return (
    <Tool
      id="review"
      state={
        current.manual ? "Corrigido" : detected ? "Detectado" : "Referência"
      }
    >
      <p>
        Compare o trecho com a estimativa. Se ouvir Ré com sétima, digite =D7,
        aplique e escute novamente. Restaure o evento para desfazer.
      </p>
      <p>
        Original em {original.time.toFixed(3)} s ·{" "}
        {original.label ||
          original.notes.map((n) => Note.fromMidi(n)).join(" ") ||
          "Pausa"}
      </p>
      <p>
        Hipóteses por notas em comum. A contagem indica coincidências com a
        formação, sem estimar probabilidades.
      </p>
      <div className="chartOptions">
        {hypotheses(original.notes).map((h) => (
          <button key={h.symbol} onClick={() => setValue("=" + h.symbol)}>
            {h.symbol} · {h.hits}/{h.size}
          </button>
        ))}
      </div>
      <div className="chartOptions">
        <label>
          Notas (C4 E4), cifra (=C7) ou pausa (-){" "}
          <input
            maxLength={128}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <label>
          Início em segundos{" "}
          <input
            type="number"
            step="any"
            min="0"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <button disabled={!start} onClick={() => save(false)}>
          Aplicar correção
        </button>
        {current.manual && (
          <button onClick={() => save(true)}>Restaurar evento</button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      <small>
        Pause para editar. Salve o estudo na biblioteca para manter as correções
        desta visualização.
      </small>
    </Tool>
  );
}
