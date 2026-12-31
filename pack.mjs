import { readFileSync, writeFileSync } from "node:fs";
const read = (f) => readFileSync("dist/" + f, "utf8");
const data = (f, mime) =>
  "data:" + mime + ";base64," + readFileSync("dist/" + f).toString("base64");
const art = data("cover.svg", "image/svg+xml");
const html = read("index.html")
  .replace("/cover.svg", art)
  .replace(
    /<script[^>]*src="\/([^"]+)"[^>]*><\/script>/,
    (_, src) =>
      '<script type="module">' +
      read(src)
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
