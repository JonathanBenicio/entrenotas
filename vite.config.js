export default {
  optimizeDeps: {
    include: [
      "@tensorflow/tfjs",
      "@tensorflow/tfjs-backend-wasm",
      "@spotify/basic-pitch",
      "fft.js",
    ],
  },
  build: { target: ["safari13", "chrome79", "firefox78"] },
};
