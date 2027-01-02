import React, { useEffect, useState } from "react";

export function RuntimeStatus() {
  const [features, setFeatures] = useState<string[] | null>(null);
  useEffect(() => {
    let request: AbortController | undefined;
    async function check() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      const timeout = setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch("/api/capabilities", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw Error();
        const { features }: { features?: unknown } = await response.json();
        if (
          !features ||
          Array.isArray(features) ||
          typeof features !== "object"
        )
          throw Error();
        if (request === controller)
          setFeatures(
            Object.entries(features)
              .filter(([, enabled]) => enabled === true)
              .map(([name]) => name),
          );
      } catch {
        if (request === controller) setFeatures(null);
      } finally {
        clearTimeout(timeout);
      }
    }
    check();
    const timer = setInterval(check, 10000);
    return () => {
      clearInterval(timer);
      request?.abort();
      request = undefined;
    };
  }, []);
  return (
    <small role="status" style={{ color: "var(--muted)" }}>
      {features
        ? "Servidor local conectado" +
          (features.length ? " · " + features.join(" · ") : "")
        : "Modo navegador"}
    </small>
  );
}
