import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const runtime = ["pages", "standalone"].includes(mode)
    ? "browser"
    : (env.VITE_RUNTIME ?? "browser");
  if (!["browser", "local"].includes(runtime))
    throw new Error("VITE_RUNTIME deve ser browser ou local");
  return {
    define: { __LOCAL__: JSON.stringify(runtime === "local") },
    server:
      runtime === "local"
        ? {
            proxy: {
              "/api/omr/process": {
                target: process.env.OMR_TARGET || "http://127.0.0.1:8002",
              },
              "/api/audio/process": {
                target: process.env.AUDIO_TARGET || "http://127.0.0.1:8001",
              },
              "/api": process.env.API_TARGET || "http://127.0.0.1:8000",
            },
          }
        : {},

    optimizeDeps: {
      include: [
        "@tensorflow/tfjs",
        "@tensorflow/tfjs-backend-wasm",
        "@spotify/basic-pitch",
        "fft.js",
      ],
    },
    build: {
      rollupOptions: {
        output: { inlineDynamicImports: mode === "standalone" },
      },
      target: ["safari13", "chrome79", "firefox78"],
    },
  };
});
