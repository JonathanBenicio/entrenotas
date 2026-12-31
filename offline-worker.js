const base = self.registration.scope;
const prefix = "entrenotas:" + base + ":";
const version = prefix + "__VERSION__";
const files = new Set((/*ASSETS*/[]).map(path => new URL(path, base).href));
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
