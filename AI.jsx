import { checkCommon } from "./tutor-check";
import { questions } from "./teacher";
import React, { useState, useRef, useEffect } from "react";
import { pitchNames, pcs } from "./relations";
import { names } from "./music";
const endpoint = "https://openrouter.ai/api/v1/chat/completions";
const fallback = "IA indisponível. A explicação por regras continua acima.";
export function AI({ question, answer, tonic, note, event, previous }) {
  const [provider, set] = useState("rules"),
    [remote, allow] = useState(null),
    [level, change] = useState("iniciante");
  const [connected, connect] = useState(false),
    [preview, show] = useState(null),
    [result, reply] = useState(""),
    [busy, wait] = useState(false);
  const input = useRef(),
    key = useRef(""),
    request = useRef(),
    engine = useRef();
  useEffect(() => {
    const c = new AbortController();
    if (__LOCAL__)
      fetch("/api/tutor", { cache: "no-store", signal: c.signal })
        .then((r) => r.json())
        .then(({ provider }) => allow(provider))
        .catch(() => {});
    return () => {
      c.abort();
      request.current?.abort();
      key.current = "";
      engine.current?.unload();
    };
  }, []);
  const expected =
    question === questions[3] && previous.length && event.notes.length
      ? pcs(previous)
          .filter((n) => pcs(event.notes).includes(n))
          .map((n) => names[n])
      : null;
  const context = [
    "Explique em português para nível " +
      level +
      ". Use só os fatos fornecidos, sinalize incertezas e não escreva trechos de músicas.",
    question,
    "Tom de referência: " +
      names[tonic] +
      " maior. Nota em foco: " +
      names[note] +
      ".",
    "Classes de altura: " +
      pitchNames(pcs(event.notes)) +
      ". Anteriores: " +
      pitchNames(pcs(previous)) +
      ".",
    "Regra local: " + answer.text,
    expected
      ? "Comece copiando exatamente a primeira frase da regra, inclusive cifras e pontuação. Depois explique o movimento em uma frase."
      : "",
  ]
    .filter(Boolean)
    .join("\n");
  const label =
    provider === "openrouter"
      ? "OpenRouter"
      : provider === "ollama"
        ? "Ollama"
        : "WebLLM";
  function clear() {
    key.current = "";
    if (input.current) input.current.value = "";
    connect(false);
    show(null);
    reply("");
    wait(false);
    request.current?.abort();
    request.current = null;
    engine.current?.unload();
    engine.current = null;
  }
  async function send() {
    if (!preview || busy) return;
    const c = (request.current = new AbortController());
    const timer = setTimeout(
      () => c.abort(),
      provider === "browser" ? 180000 : 50000,
    );
    wait(true);
    reply("");
    try {
      const messages = [{ role: "user", content: preview.context }];
      let text;
      if (provider === "browser") {
        if (!navigator.gpu) throw Error();
        const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
        const base = new URL(
          import.meta.env.BASE_URL + "models/",
          location.origin,
        );
        const id = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
        const model =
          engine.current ||
          (await CreateMLCEngine(id, {
            appConfig: {
              model_list: [
                {
                  model_id: id,
                  model: base.href,
                  model_lib: new URL("model.wasm", base).href,
                },
              ],
            },
          }));
        if (c.signal.aborted) {
          await model.unload();
          throw Error();
        }
        engine.current = model;
        c.signal.addEventListener("abort", () => model.interruptGenerate(), {
          once: true,
        });
        const output = await model.chat.completions.create({
          messages,
          max_tokens: 250,
        });
        text = output.choices[0].message.content;
      } else {
        if (!__LOCAL__ && (!key.current || provider !== "openrouter"))
          throw Error();
        const res = await fetch(__LOCAL__ ? "/api/tutor" : endpoint, {
          method: "POST",
          signal: c.signal,
          redirect: "error",
          cache: "no-store",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          headers: {
            "Content-Type": "application/json",
            ...(__LOCAL__ ? {} : { Authorization: "Bearer " + key.current }),
          },
          body: JSON.stringify(
            __LOCAL__
              ? { provider, context: preview.context }
              : { model: "openrouter/free", messages, max_tokens: 300 },
          ),
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        text = __LOCAL__ ? data.answer : data.choices[0].message.content;
      }
      if (
        typeof text !== "string" ||
        !text.trim() ||
        c.signal.aborted ||
        (key.current && text.includes(key.current))
      )
        throw Error();
      if (request.current === c)
        reply(
          checkCommon(text, preview.expected)
            ? text.slice(0, 4000)
            : "As notas da resposta não foram confirmadas. Regra do trecho selecionado · " +
                preview.rule,
        );
    } catch {
      if (request.current === c) reply(fallback);
    } finally {
      clearTimeout(timer);
      if (request.current === c) {
        wait(false);
        request.current = null;
      }
    }
  }
  return (
    <details className="sync ai">
      <summary>Configurações de IA</summary>
      <div className="chartOptions">
        <label>
          Provedor{" "}
          <select
            value={provider}
            onChange={(e) => {
              clear();
              set(e.target.value);
            }}
          >
            <option value="rules">Regras locais</option>
            <option value="browser">WebLLM no navegador</option>
            {(!__LOCAL__ || remote === "openrouter") && (
              <option value="openrouter">OpenRouter</option>
            )}
            {__LOCAL__ && remote === "ollama" && (
              <option value="ollama">Ollama</option>
            )}
          </select>
        </label>
        <label>
          Nível{" "}
          <select
            value={level}
            onChange={(e) => {
              show(null);
              change(e.target.value);
            }}
            disabled={busy}
          >
            <option>iniciante</option>
            <option>intermediário</option>
            <option>avançado</option>
          </select>
        </label>
      </div>
      {provider === "browser" && (
        <p>
          Requer WebGPU, memória disponível e modelo Qwen de centenas de MB
          preparado na própria hospedagem. Pode demorar na primeira execução.
        </p>
      )}
      {provider === "openrouter" && (
        <p>
          O OpenRouter e o provedor selecionado por ele recebem o texto da
          prévia. Cada envio consome a cota de openrouter/free.{" "}
          {__LOCAL__
            ? "A chave fica no servidor."
            : "Use uma chave exclusiva e revogável. Ela fica acessível ao código da aba até desconectar ou recarregar."}
        </p>
      )}
      {!__LOCAL__ && provider === "openrouter" && !connected && (
        <div className="chartOptions">
          <input
            type="password"
            autoComplete="off"
            aria-label="Chave OpenRouter"
            ref={input}
          />
          <button
            onClick={() => {
              key.current = input.current.value.trim();
              input.current.value = "";
              connect(!!key.current);
            }}
          >
            Conectar
          </button>
        </div>
      )}
      {provider !== "rules" && (
        <div className="chartOptions">
          <button
            disabled={
              busy || (!__LOCAL__ && provider === "openrouter" && !connected)
            }
            onClick={() => {
              show({ context, expected, rule: answer.text });
              reply("");
            }}
          >
            Preparar prévia
          </button>
          <button
            onClick={() => {
              clear();
              set("rules");
            }}
          >
            Desconectar
          </button>
        </div>
      )}
      {preview && (
        <>
          <p>Trecho selecionado ao preparar a prévia</p>
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {preview.context}
          </pre>
          <div className="chartOptions">
            <button disabled={busy} onClick={send}>
              {provider === "browser"
                ? "Executar no navegador"
                : "Enviar ao " + label}
            </button>
            <button
              onClick={() => {
                request.current?.abort();
                request.current = null;
                show(null);
                reply("");
                wait(false);
              }}
            >
              Cancelar prévia
            </button>
          </div>
          {busy && <p>Preparando resposta…</p>}
          {result && (
            <>
              <small>
                Confira a interpretação da IA com a regra da prévia. O modelo
                pode cometer erros.
              </small>
              <p role="status">{result}</p>
            </>
          )}
        </>
      )}
    </details>
  );
}
