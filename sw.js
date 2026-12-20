// Kotodama: trabajador para jugar sin internet.
// - Código (js/css/html/json): primero la red (con espera máxima), si no hay red, lo guardado. Se guarda por versión (kotodama-vNNN).
//   Al instalar se lee index.html y se guardan TODOS sus scripts/estilos, así no hay que mantener una lista a mano.
// - Imágenes, modelos 3D, sonidos y fuentes: primero lo guardado (caché kotodama-media, que NO se borra al cambiar de versión).
//   offline.js descarga todo lo que falta en segundo plano y vuelve a bajar solo los archivos que cambiaron.
// Al publicar: sube C aquí y "v" en version.json (no hace falta tocar ninguna lista).
// Para que GitHub Pages (su caché de 10 min) nunca entregue código viejo, cada archivo se pide con ?kv=<versión más nueva>
// (lee version.json) y en index.html se escribe <meta name="kv"> con la versión que de verdad se cargó (app.js la usa como K.VER).
const C = 'kotodama-v383', M = 'kotodama-media', FNT = 'kotodama-fonts';
const VN = +C.replace(/\D/g, '') || 0;
let LV = VN, lvAt = 0, lvP = null;
// la versión publicada más nueva (al abrir la página se pregunta siempre; luego como mucho cada 30 s; sin red, la propia)
const latest = (fresh) => {
  if (!fresh && Date.now() - lvAt < 30e3) return Promise.resolve(LV);
  if (!lvP) lvP = Promise.race([
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => { if (+j.v) LV = Math.max(VN, +j.v); lvAt = Date.now(); }),
    new Promise((_, no) => setTimeout(() => no(0), 2500))
  ]).catch(() => { lvAt = Date.now() - 20e3; }).then(() => { lvP = null; return LV; });
  return lvP;
};
const bust = (href, v) => href + (href.includes('?') ? '&' : '?') + 'kv=' + v;
const inject = (html, v) => html.replace(/<head>/i, `<head><meta name="kv" content="${v}">`);
const isPage = p => /\/(index\.html)?$/.test(p);
const EXTRA = ['./', 'index.html', 'manifest.json', 'icon-v2-512.png', 'icon-v2-192.png', 'apple-touch-icon.png', 'vendor/speech.sdk.js', 'vendor/peerjs.min.js', 'vendor/anthropic.js', 'vendor/speech-processor.js', 'speech-processor.js', 'fonts/baloo2.woff2', 'fonts/potta-digits.woff2', 'snd/termino.mp3'];
const CODE = /\.(js|css|html|json|webmanifest)$/i;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(C), v = await latest();
    const html = await (await fetch(bust('index.html', v), { cache: 'reload' })).text();
    const refs = [...html.matchAll(/(?:src|href)="([^"#:?]+)"/g)].map(m => m[1]).filter(u => !/^\/\//.test(u));
    const page = () => new Response(inject(html, v), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    const get = async u => { const r = await fetch(bust(u, v), { cache: 'reload' }); if (!r.ok) throw new Error(u + ' ' + r.status); await c.put(u, r); };
    await Promise.all([...new Set(refs)].filter(u => u !== 'index.html').map(get));
    await Promise.all([c.put('./', page()), c.put('index.html', page())]);
    await Promise.allSettled(EXTRA.filter(u => u !== './' && u !== 'index.html').map(get));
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
  const page = req.mode === 'navigate' || isPage(url.pathname);
  const net = latest(page).then(v => fetch(bust(url.href, v), { cache: 'no-cache' }).then(async r => {
    if (r && r.ok && page) r = new Response(inject(await r.text(), v), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    if (r && r.ok) { const cp = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(req.mode === 'navigate' ? './' : req, cp))); }
    return r;
  }));
  const back = () => fromCache(req.mode === 'navigate' ? new Request('./') : req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html', { ignoreSearch: true }) : null));
  // con internet lento se usa lo guardado, pero se espera bastante: mezclar código viejo y nuevo rompe más que esperar
  const t = setTimeout(() => back().then(fin), self.navigator && navigator.onLine === false ? 1500 : 8000);
  net.then(r => { clearTimeout(t); if (r.ok || r.status === 304) fin(r); else back().then(c => fin(c || r)); })
    .catch(() => { clearTimeout(t); back().then(c => fin(c || Response.error())); });
});

// Rapidez (2026-12-19): si lo publicado es justo esta versión, el código guardado al instalar ES el código nuevo: se entrega al
// instante, sin preguntar a la red archivo por archivo (antes eran ~180 consultas en cada arranque, y con wifi lenta hasta 8 s).
// Solo se usa la caché de ESTA versión (nunca otra), así que no se mezcla código viejo y nuevo. Si hay versión más nueva, igual que antes.
const codeSameVer = async (e, req, url) => { try {
  const page = isPage(url.pathname); if (req.mode === 'navigate' && !page) return null; // otras páginas (criaturas.html…): como antes
  if (url.search && !/^\?(kv=\d+)?$/.test(url.search)) return null; // pedidos con ?t=… quieren lo más nuevo: a la red
  const v = await latest(page); if (v > VN) return null;
  const c = await caches.open(C); return (await c.match(page ? './' : req, { ignoreSearch: true })) || null; } catch (_) { return null; } };

const mediaFirstCache = async (e, req) => {
  const hit = await caches.match(req.url, { ignoreSearch: true });
  if (hit) return ranged(req, hit);
  const r = await fetch(bust(req.url, await latest()), { cache: 'no-cache' });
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
  if (req.mode === 'navigate' || CODE.test(p) || p.endsWith('/')) { e.respondWith(codeSameVer(e, req, url).then(r => r || codeFirstNet(e, req, url))); return; }
  e.respondWith(mediaFirstCache(e, req).catch(() => fromCache(req).then(r => r || Response.error())));
});
