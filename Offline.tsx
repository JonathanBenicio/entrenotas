import React, { useEffect, useState } from "react";
interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

function canPrompt(event: Event): event is InstallPrompt {
  return "prompt" in event && typeof event.prompt === "function";
}

const scope = new URL(import.meta.env.BASE_URL, document.baseURI).href;
export function Offline() {
  const [state, report] = useState("Preparando arquivos para uso offline…");
  const [ready, confirm] = useState(false);
  const [install, save] = useState<InstallPrompt | null>(null);
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) {
      report(
        "Para instalar, use HTTPS ou localhost em um navegador compatível.",
      );
      return;
    }
    const capture = (e: Event) => {
      if (!canPrompt(e)) return;
      e.preventDefault();
      save(e);
    };
    window.addEventListener("beforeinstallprompt", capture);
    navigator.serviceWorker
      .register(scope + "sw.js", { scope, updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        confirm(true);
        report("Pronto para uso offline.");
      })
      .catch(() =>
        report(
          "Não foi possível preparar o modo offline. Verifique a rede e o espaço disponível.",
        ),
      );
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);
  async function clear() {
    try {
      const registration = await navigator.serviceWorker.getRegistration(scope);
      if (registration?.scope === scope) await registration.unregister();
      for (const name of await caches.keys())
        if (name.startsWith("entrenotas:" + scope + ":"))
          await caches.delete(name);
      confirm(false);
      report(
        "Cache do aplicativo removido. Os estudos foram mantidos. Recarregue com rede para reativar.",
      );
    } catch {
      report("Não foi possível limpar o cache.");
    }
  }
  return (
    <details className="sync offline">
      <summary>Instalação e modo offline</summary>
      <p role="status">{state}</p>
      <p>
        Para instalar, use o menu do navegador ou Compartilhar → Adicionar à
        Tela de Início. Salve o áudio na biblioteca para ouvi-lo sem conexão.
        Serviços externos e servidor local exigem conexão ao respectivo serviço.
      </p>
      <div className="chartOptions">
        {install && (
          <button
            onClick={async () => {
              save(null);
              try {
                await install.prompt();
              } catch {
                report("Use o menu do navegador para instalar o EntreNotas.");
              }
            }}
          >
            Instalar EntreNotas
          </button>
        )}
        {ready && <button onClick={clear}>Limpar cache do aplicativo</button>}
      </div>
    </details>
  );
}
