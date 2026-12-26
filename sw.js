// English for Kazakh speakers: service worker (from the Lernbegleiter engine).
// The app page opens from the saved copy at once and is refreshed in the background (a new version shows on the next visit).
// Lessons (…/data/*.js?v=<hash>) and fonts never change under the same address: saved copy first ("ek-data", filled by the app).
// Everything else (exam pages, teacher, exam sets …): network first, but a slow network falls back to the saved copy after 4 s.
// Audio is only cached when the learner saves it in Баптаулар › Офлайн (mobile data!); then it is served from the cache.
const V = "b1f8f6ccf1";
const SHELL = "ek-shell-" + V, DATA = "ek-data";
const PRE = ["books/en-a1/data/lessons.js?v=8d49716d5a", "books/en-a2/data/lessons.js?v=24a316a735", "books/en-b1/data/lessons.js?v=e12bef01ff", "index.html", "manifest.webmanifest", "icons/icon-192.png", "img/logo-light.png", "img/logo-dark.png", "img/word-light.png", "img/word-dark.png", "icons/favicon.png", "fonts/inter-cyrillic-ext.woff2", "fonts/inter-cyrillic.woff2", "fonts/inter-latin-ext.woff2", "fonts/inter-latin.woff2", "fonts/nunito-cyrillic-ext.woff2", "fonts/nunito-cyrillic.woff2", "fonts/nunito-latin-ext.woff2", "fonts/nunito-latin.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRE.map(u => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ek-shell-") && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function audio(r) {
  const u = r.url.split("?")[0];
  const hit = await caches.match(u);
  if (!hit) { try { return await fetch(r); } catch (e) { return new Response("", { status: 503 }); } }
  const range = r.headers.get("range");
  if (!range) return hit;
  const buf = await hit.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(range) || [0, 0, ""];
  const s = +m[1], end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(s, end + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": `bytes ${s}-${end}/${buf.byteLength}`, "Content-Length": String(end - s + 1), "Accept-Ranges": "bytes" } });
}
const put = (name, r, res) => { if (res.status === 200) { const cp = res.clone(); caches.open(name).then(c => c.put(r, cp)).catch(() => {}); } return res; };
async function cacheFirst(name, r) {
  const hit = await caches.match(r);
  if (hit) return hit;
  try { return put(name, r, await fetch(r)); } catch (e) { return (await caches.match(r, { ignoreSearch: true })) || Response.error(); }
}
async function appPage(e) {
  const c = await caches.open(SHELL), fresh = fetch("index.html", { cache: "no-cache" }).then(res => put(SHELL, "index.html", res));
  const hit = await c.match("index.html");
  if (!hit) return fresh;
  e.waitUntil(fresh.catch(() => {}));
  return hit;
}
async function networkFirst(r) {
  const net = fetch(r).then(res => put(SHELL, r, res));
  const saved = async () => (await caches.match(r)) || (await caches.match(r, { ignoreSearch: true }));
  net.catch(() => {});
  const slow = new Promise(f => setTimeout(async () => { const h = await saved(); if (h) f(h); }, 4000));
  try { return await Promise.race([net, slow]); }
  catch (e) { return (await saved()) || (r.mode === "navigate" ? caches.match("index.html") : Response.error()); }
}
const ROOT = new URL("./", self.location).pathname;
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) {
    return;
  }
  if (url.pathname.endsWith(".mp3")) { e.respondWith(audio(r)); return; }
  if (r.headers.has("range")) return;
  if (r.mode === "navigate" && (url.pathname === ROOT || url.pathname === ROOT + "index.html")) { e.respondWith(appPage(e)); return; }
  if ((url.pathname.includes("/data/") && url.searchParams.get("v")) || url.pathname.endsWith(".woff2")) { e.respondWith(cacheFirst(DATA, r)); return; }
  e.respondWith(networkFirst(r));
});
