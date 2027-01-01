import type { InstrumentProps } from "./types/music";
import { Tool } from "./Tool";
import React, { useState } from "react";
import { names, tuning } from "./music";
import {
  patterns,
  forms,
  caged,
  position,
  shortest,
  formatShape,
} from "./frets.ts";
const labels = [
  "1",
  "♭2",
  "2",
  "♭3",
  "3",
  "4",
  "♯4",
  "5",
  "♭6",
  "6",
  "♭7",
  "7",
];
export function Frets({ tonic, sound }: InstrumentProps) {
  const [root, change] = useState(tonic),
    [form, shape] = useState<keyof typeof forms>("C"),
    [type, select] = useState<keyof typeof patterns>("Maior"),
    [intervals, toggle] = useState(false),
    [target, go] = useState("G");
  const grip = caged(root, form);
  const path = React.useMemo(
    () => shortest(names[root], target),
    [root, target],
  );
  return (
    <Tool id="map">
      <p>
        Escolha a forma E em Dó maior. Procure o Dó na 6ª corda, casa 8. Alterne
        para intervalos e encontre as outras fundamentais.
      </p>
      <div className="chartOptions">
        <label>
          Raiz do mapa{" "}
          <select value={root} onChange={(e) => change(+e.target.value)}>
            {names.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Escala ou acorde{" "}
          <select
            value={type}
            onChange={(e) => select(e.target.value as keyof typeof patterns)}
          >
            {Object.keys(patterns).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Forma maior{" "}
          <select
            value={form}
            onChange={(e) => shape(e.target.value as keyof typeof forms)}
          >
            {Object.keys(forms).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={intervals}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Intervalos
        </label>
      </div>
      <p>
        Verde marca a seleção. O contorno mostra a tríade maior de {names[root]}{" "}
        na forma de {form}. A primeira linha é a corda mais aguda. Deslize para
        explorar as casas.
      </p>
      <div className="fretScroll">
        <div className="fretGrid">
          {Array.from({ length: 16 }, (_, f) => (
            <small key={f}>{f || "Solta"}</small>
          ))}
          {tuning.map((_, s) =>
            Array.from({ length: 16 }, (_, f) => {
              const { pc, interval, midi } = position(s, f, root);
              return (
                <button
                  key={s + "." + f}
                  aria-label={`Corda ${s + 1}, casa ${f}, ${names[pc]}`}
                  data-grip={grip[s] === f}
                  data-on={patterns[type].includes(interval)}
                  onClick={() => sound([midi])}
                >
                  {intervals ? labels[interval] : names[pc]}
                </button>
              );
            }),
          )}
        </div>
      </div>
      <div className="chartOptions">
        <button
          onClick={() =>
            sound(
              grip.flatMap((f, i) => (f < 0 ? [] : [tuning[i] + f])).reverse(),
            )
          }
        >
          Ouvir forma · {formatShape(grip)}
        </button>
        <label>
          Ir de {names[root]} para{" "}
          <select
            aria-label="Acorde de chegada"
            value={target}
            onChange={(e) => go(e.target.value)}
          >
            {names
              .flatMap((n) => [n, n + "m"])
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
          </select>
        </label>
        {path && (
          <>
            <button onClick={() => sound(path.a.notes)}>
              {formatShape(path.a.shape)}
            </button>
            →
            <button onClick={() => sound(path.b.notes)}>
              {formatShape(path.b.shape)}
            </button>
          </>
        )}
      </div>
      {path && (
        <small>
          Menor custo entre as posições comparadas · {path.cost}. Somamos casas
          percorridas por corda e 2 por corda ativada ou silenciada. Leia da
          grave à aguda. × indica corda muda.
        </small>
      )}
    </Tool>
  );
}
