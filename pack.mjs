import { readFileSync, writeFileSync } from "node:fs";
const read = (f) => readFileSync("dist/" + f, "utf8");
const data = (f, mime) =>
  "data:" + mime + ";base64," + readFileSync("dist/" + f).toString("base64");
const art = data("cover.svg", "image/svg+xml");
// Worker assets (model and WASM) are inlined by Vite inside the worker bundle.
function embedWorker(source) {
  return source.replace(
    /"\/(assets\/(?:analysis|alignment)\.worker-[^"]+\.js)"/g,
    (_, file) =>
      'URL.createObjectURL(new Blob([Uint8Array.from(atob("' +
      readFileSync("dist/" + file).toString("base64") +
      '"),c=>c.charCodeAt(0))],{type:"text/javascript"}))',
  );
}
const html = read("index.html")
  .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g, "")
  .replace("/cover.svg", art)
  .replace(
    "</body>",
    () =>
      "<template>" +
      read("THIRD-PARTY.txt").replaceAll("<", "&lt;") +
      "</template></body>",
  )
  .replace(
    /<script[^>]*src="\/([^"]+)"[^>]*><\/script>/,
    (_, src) =>
      '<script type="module">' +
      embedWorker(read(src))
        .replaceAll("./cover.svg", art)
        .replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/,
    (_, href) =>
      "<style>" +
      read(href).replace(
        /url\(\/?(assets\/[^)]+\.woff2)\)/g,
        (_, font) => "url(" + data(font, "font/woff2") + ")",
      ) +
      "</style>",
  );
writeFileSync("dist/EntreNotas.html", html);
