// Офлайн-кэш. При установке скачивается весь курс целиком — в поездке приложение работает без интернета.
// Приложение и course.json: сначала сеть, при отсутствии — кэш. Уроки и темы: сразу из кэша с тихим обновлением.
// Префикс ita- свой: на том же домене живёт LearnSpanish (esp-), чужие кэши не трогаем.
const C = 'ita-v1';
const CORE = ['./', 'index.html', 'manifest.json', 'icon.svg', 'icon-180.png', 'icon-512.png', 'data/course.json', 'data/verbs.json', 'data/gloss.json', 'data/phrases.json'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  const html = await (await fetch('index.html', { cache: 'no-cache' })).text();
  const js = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  const course = await (await fetch('data/course.json', { cache: 'no-cache' })).json();
  await Promise.all(CORE.concat(js, course.units.map(u => 'data/' + u.file)).map(async u => { try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(u, r); } catch (x) { } }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ita-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
const put = (req, r) => { if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/data\/(vocab|lessons)\//.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => c.match(e.request)).then(hit => {
      const net = fetch(e.request, { cache: 'no-cache' }).then(r => put(e.request, r));
      if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
      return net;
    }));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => put(e.request, r)).catch(() => caches.open(C).then(c => c.match(e.request))));
});
