import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const target = process.argv[2];
const path = (name) => target + "/" + name;
const assets = [
  "index.html",
  "app.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "cover.svg",
  "THIRD-PARTY.txt",
  ...readdirSync(path("assets"))
    .sort()
    .map((f) => "assets/" + f),
];
const hash = createHash("sha256");
for (const asset of assets)
  hash.update(asset).update(readFileSync(path(asset)));
const worker = readFileSync("offline-worker.js", "utf8")
  .replace("__VERSION__", hash.digest("hex").slice(0, 20))
  .replace("/*ASSETS*/[]", JSON.stringify(assets));
if (!worker.includes("analysis.worker-"))
  throw Error("Modelo ausente do cache");
writeFileSync(path("sw.js"), worker);
