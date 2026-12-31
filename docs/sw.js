const base = self.registration.scope;
const prefix = "entrenotas:" + base + ":";
const version = prefix + "1897e385ab65fe00e086";
const files = new Set((["index.html","app.webmanifest","icon-192.png","icon-512.png","cover.svg","THIRD-PARTY.txt","assets/alignment.worker-Bai3UXHp.js","assets/alphaTab.core-CCnjv0ER.js","assets/analysis.worker-B22vzD2-.js","assets/browser-_UCOGylI.js","assets/index-BBF706mk.js","assets/index-DD3v1iSe.css","assets/inter-cyrillic-ext-wght-normal-BG0jYTdU.woff2","assets/inter-cyrillic-wght-normal-D0yUc97B.woff2","assets/inter-extra-wght-normal-dNoCuWtW.woff2","assets/inter-greek-ext-wght-normal-C3crNfvN.woff2","assets/inter-greek-wght-normal-BtSaepdR.woff2","assets/inter-latin-ext-wght-normal-CF-CbOKD.woff2","assets/inter-latin-wght-normal-CKz6SPC4.woff2","assets/inter-vietnamese-wght-normal-BnELliOh.woff2","assets/lib-CPmJhqWG.js","assets/manrope-cyrillic-wght-normal-CxyjsQmI.woff2","assets/manrope-extra-wght-normal-3zZWPSWo.woff2","assets/manrope-greek-wght-normal-v5EedjdI.woff2","assets/manrope-latin-ext-wght-normal-pZew50i2.woff2","assets/manrope-latin-wght-normal-DJf-PKTH.woff2","assets/manrope-vietnamese-wght-normal-DbIfQeFN.woff2","assets/opensheetmusicdisplay.min-CgSI1WKc.js"]).map(path => new URL(path, base).href));
self.addEventListener("install", event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(version);
    await cache.addAll([...files].map(url => new Request(url, {cache:"reload",credentials:"omit",redirect:"error"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async()=>{
    for (const name of await caches.keys())
      if (name.startsWith(prefix) && name!==version) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const {request}=event;
  if(request.method!=="GET" || request.headers.has("Authorization") || request.headers.has("Range"))return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const key=url.href===base ? new URL("index.html",base).href : url.href;
  if(!files.has(key))return;
  event.respondWith(caches.match(key,{cacheName:version}).then(cached=>cached||fetch(request)));
});
