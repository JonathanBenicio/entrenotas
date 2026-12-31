import React, { useEffect, useState } from "react";

export function RuntimeStatus() {
  const [features, setFeatures] = useState(null);
  useEffect(() => {
    let active = true,
      request;
    async function check() {
      request = new AbortController();
      const timeout = setTimeout(() => request.abort(), 4000);
      try {
        const response = await fetch("/api/capabilities", {
          signal: request.signal,
          cache: "no-store",
        });
        if (!response.ok) throw Error();
        const { features } = await response.json();
        if (
          !features ||
          Array.isArray(features) ||
          typeof features !== "object"
        )
          throw Error();
        if (active)
          setFeatures(
            Object.keys(features).filter((k) => features[k] === true),
          );
      } catch {
        if (active) setFeatures(null);
      } finally {
        clearTimeout(timeout);
      }
    }
    check();
    const timer = setInterval(check, 10000);
    return () => {
      active = false;
      clearInterval(timer);
      request?.abort();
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
