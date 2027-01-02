import type { HarmonyProps } from "./types/music";
import { Tool } from "./Tool";
import React, { useState } from "react";
import { names, scale, triad, describe } from "./music";
import { circle, degree, movement, pitchNames, pcs } from "./relations";
export function Circle({ tonic, event, previous, sound }: HarmonyProps) {
  const [chosen, choose] = useState<number | null>(null);
  const key = chosen ?? tonic;
  const info = describe(event.notes, key, event.label);
  const root = event.notes.length ? info.root : null;
  const { common, pairs, entered, left } = movement(previous, event.notes);
  const outside = pcs(event.notes).filter(
    (n) => !scale.includes((n - key + 12) % 12),
  );
  return (
    <Tool id="circle">
      <p>
        Explore Sol maior e compare com Dó maior. A mudança de Fá para Fá
        sustenido explica a diferença entre as duas escalas.
      </p>
      <div className="harmonic">
        <div className="noteCircle fifths">
          {circle.map((n, i) => {
            const angle = (i * Math.PI) / 6;
            return (
              <button
                key={n}
                aria-label={"Explorar " + names[n] + " maior"}
                aria-pressed={key === n}
                aria-current={root === n}
                style={{
                  left: 50 + 41 * Math.sin(angle) + "%",
                  top: 50 - 41 * Math.cos(angle) + "%",
                }}
                onClick={() => {
                  choose(n);
                  sound(triad(n, "").notes);
                }}
              >
                {names[n]}
                <small>{names[(n + 9) % 12]}m</small>
              </button>
            );
          })}
          <div>
            <strong>{names[key]} maior</strong>
            <br />
            {root == null ? "Pausa" : names[root] + " · " + degree(root, key)}
          </div>
        </div>
        <div>
          <p>
            Toque numa tonalidade para comparar. O contorno segue a fundamental
            do evento. Os graus descrevem posições no campo maior.
          </p>
          <p>
            Relativa menor · {names[(key + 9) % 12]}m<br />
            Dominante · {names[(key + 7) % 12]}
            <br />
            Subdominante · {names[(key + 5) % 12]}
          </p>
          <button onClick={() => choose(null)}>Voltar ao tom do estudo</button>
          <p>
            Fora da escala · {pitchNames(outside)}.{" "}
            {outside.length > 0 &&
              "Compare os tons vizinhos. Uma alteração isolada pode ser cromatismo e não confirma modulação."}
          </p>
          {previous.length > 0 && (
            <>
              <strong>Movimento desde o evento anterior</strong>
              <p>Permanecem · {pitchNames(common)}</p>
              <div className="chartOptions">
                {pairs.map(({ from, to, delta }) => (
                  <button
                    key={from}
                    onClick={() => sound([60 + from, 60 + from + delta])}
                  >
                    {names[from]} → {names[to]} · {delta > 0 ? "+" : ""}
                    {delta} {Math.abs(delta) === 1 ? "semitom" : "semitons"}
                  </button>
                ))}
              </div>
              {entered.length > 0 && <p>Entram · {pitchNames(entered)}</p>}
              {left.length > 0 && <p>Saem · {pitchNames(left)}</p>}
              <small>
                Menor distância entre classes de altura, sem fixar oitavas.
              </small>
            </>
          )}
        </div>
      </div>
    </Tool>
  );
}
