// Kotodama: trabajador para jugar sin internet.
// - Código (js/css/html/json): primero la red (con espera máxima), si no hay red, lo guardado. Se guarda por versión (kotodama-vNNN).
//   Al instalar se lee index.html y se guardan TODOS sus scripts/estilos, así no hay que mantener una lista a mano.
// - Imágenes, modelos 3D, sonidos y fuentes: primero lo guardado (caché kotodama-media, que NO se borra al cambiar de versión).
//   offline.js descarga todo lo que falta en segundo plano y vuelve a bajar solo los archivos que cambiaron.
// Al publicar: sube C aquí y "v" en version.json (no hace falta tocar ninguna lista).
const C = 'kotodama-v212', M = 'kotodama-media', FNT = 'kotodama-fonts';
const EXTRA = ['./', 'index.html', 'manifest.json', 'icon-512.png', 'vendor/speech.sdk.js', 'vendor/peerjs.min.js', 'vendor/anthropic.js', 'vendor/speech-processor.js', 'speech-processor.js', 'fonts/baloo2.woff2', 'fonts/potta-digits.woff2', 'snd/termino.mp3'];
const CODE = /\.(js|css|html|json|webmanifest)$/i;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C);
    const html = await (await fetch('index.html', { cache: 'reload' })).text();
    const refs = [...html.matchAll(/(?:src|href)="([^"#:?]+)"/g)].map(m => m[1]).filter(u => !/^\/\//.test(u));
    await c.addAll([...new Set(refs)].map(u => new Request(u, { cache: 'reload' })));
    await Promise.allSettled(EXTRA.map(u => c.add(new Request(u, { cache: 'reload' }))));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => /^kotodama-v/.test(k) && k !== C).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const fromCache = async (req) => {
  // primero la versión actual, luego cualquier caché (ignora ?t=...)
  return (await caches.open(C).then(c => c.match(req, { ignoreSearch: true }))) || caches.match(req, { ignoreSearch: true });
};

// Safari pide sonidos por partes (Range): se responde 206 con el trozo pedido
const ranged = async (req, res) => {
  const h = req.headers.get('range'); if (!h || !res || res.status !== 200) return res;
  const m = /bytes=(\d*)-(\d*)/.exec(h); if (!m) return res;
  const buf = await res.arrayBuffer(), n = buf.byteLength;
  let a = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], b = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
};

const codeFirstNet = (e, req, url) => new Promise(resolve => {
  let done = false;
  const fin = r => { if (!done && r) { done = true; resolve(r); } };
  const net = fetch(url.href, { cache: 'no-cache' }).then(r => {
    if (r && r.ok) { const cp = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(req.mode === 'navigate' ? './' : req, cp))); }
    return r;
  });
  const back = () => fromCache(req.mode === 'navigate' ? new Request('./') : req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html', { ignoreSearch: true }) : null));
  // con internet lento: a los 4 s se usa lo guardado, si existe
  const t = setTimeout(() => back().then(fin), 4000);
  net.then(r => { clearTimeout(t); if (r.ok || r.status === 304) fin(r); else back().then(c => fin(c || r)); })
    .catch(() => { clearTimeout(t); back().then(c => fin(c || Response.error())); });
});

const mediaFirstCache = async (e, req) => {
  const hit = await caches.match(req.url, { ignoreSearch: true });
  if (hit) return ranged(req, hit);
  const r = await fetch(req.url);
  if (r && r.ok && r.status === 200) { const cp = r.clone(); e.waitUntil(caches.open(M).then(c => c.put(req.url.split('?')[0], cp))); return ranged(req, r.clone()); }
  return r;
};

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Fuentes de Google: guardadas para siempre
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.host)) {
    e.respondWith(caches.match(req).then(h => h || fetch(req).then(r => { const cp = r.clone(); caches.open(FNT).then(c => c.put(req, cp)); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  const p = url.pathname;
  if (/\/version\.json$/.test(p) || /offline-mapa/.test(p)) return; // siempre a la red (avisos de versión)
  if (req.mode === 'navigate' || CODE.test(p) || p.endsWith('/')) { e.respondWith(codeFirstNet(e, req, url)); return; }
  e.respondWith(mediaFirstCache(e, req).catch(() => fromCache(req).then(r => r || Response.error())));
});
