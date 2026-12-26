// Kotodama: deja todo guardado en el aparato para jugar sin internet (sobre todo al abrirla desde la pantalla de inicio).
// La lista de archivos sale del repositorio público (API de GitHub, árbol con el "sha" de cada archivo), así que no hay
// que mantener ninguna lista: cuando un archivo cambia, su sha cambia y solo ese se vuelve a bajar.
// Las imágenes/modelos/sonidos van a la caché 'kotodama-media' (sw.js la usa primero). El código lo guarda sw.js por versión.
// Estado: K.offline.st  ({state:'listo'|'bajando'|'pendiente'|'sin-soporte', done, total, mb, totalMb})
(() => {
  const REPO = 'bregmar/Kotodama', M = 'kotodama-media', MAPA = 'offline-mapa.json';
  // Las comparativas de los PR se consultan en GitHub. El juego no las usa.
  const SKIP = /^(docs\/revision\/|tools\/|\.github\/)|\.(md|py|tmp|txt)$|^\.|\/\./i;
  const CODE = /^[^/]+\.(js|css)$|^(index\.html|version\.json)$/i; // eso lo guarda sw.js por versión
  const O = (window.K = window.K || {}).offline = { st: { state: 'pendiente', done: 0, total: 0, mb: 0, totalMb: 0 } };
  const ok = location.protocol === 'https:' && 'caches' in window && 'serviceWorker' in navigator && !/claude|claudeusercontent/.test(location.host) && window.crypto && crypto.subtle;
  if (!ok) { O.st.state = 'sin-soporte'; return; }
  const base = new URL('./', location.href);
  const abs = p => new URL(p, base).href;
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  // mismo "sha" que usa git para un archivo: sha1("blob <tamaño>\0" + contenido)
  const gitSha = async buf => { const h = new TextEncoder().encode('blob ' + buf.byteLength + '\0'); const a = new Uint8Array(h.length + buf.byteLength); a.set(h); a.set(new Uint8Array(buf), h.length); return hex(await crypto.subtle.digest('SHA-1', a)); };
  const emit = () => { try { window.dispatchEvent(new CustomEvent('k-offline', { detail: O.st })); } catch (_) { } };
  // durante la Fiesta, la Arena o los juegos de mesa se pausa para no quitarles memoria ni red
  const busy = () => !!document.querySelector('#fzov,#fzctl,.ar-ov') || document.body.classList.contains('pz-on') || document.visibilityState !== 'visible';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let running = false;

  O.sync = async () => {
    if (running || !navigator.onLine) return; running = true;
    try {
      const cache = await caches.open(M);
      const mapRes = await cache.match(abs(MAPA));
      const map = mapRes ? await mapRes.json() : {};
      const vr = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      const vBuf = await vr.arrayBuffer(), v = JSON.parse(new TextDecoder().decode(vBuf)).v;
      if (localStorage.kOffVer == v && map.__v == v) { O.st = { state: 'listo', done: 1, total: 1, mb: 0, totalMb: 0 }; emit(); return; }
      const tr = await fetch(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`);
      if (!tr.ok) { O.st.state = 'pendiente'; emit(); setTimeout(O.sync, 20 * 60e3); return; } // límite de la API: se reintenta luego
      const tree = (await tr.json()).tree || [];
      // ¿la página publicada ya es la misma versión que el repositorio? (si no, GitHub Pages aún publica: se espera)
      const tv = tree.find(f => f.path === 'version.json');
      if (tv && tv.sha !== await gitSha(vBuf)) { O.st.state = 'pendiente'; emit(); setTimeout(O.sync, 3 * 60e3); return; }
      const want = tree.filter(f => f.type === 'blob' && !SKIP.test(f.path) && !CODE.test(f.path));
      const have = new Set((await cache.keys()).map(r => r.url));
      const need = want.filter(f => map[f.path] !== f.sha || !have.has(abs(f.path)));
      // lo que cambió se borra YA (aunque estén jugando): si no, sw.js seguiría dando la copia vieja primero y nunca se vería el cambio
      for (const f of need) { const u = abs(f.path); if (have.has(u) && map[f.path] && map[f.path] !== f.sha) { await cache.delete(u); have.delete(u); } }
      // lo que ya no existe en el repositorio se borra del aparato
      const keep = new Set(want.map(f => abs(f.path))); keep.add(abs(MAPA));
      for (const u of have) if (!keep.has(u)) { await cache.delete(u); }
      for (const k in map) if (k !== '__v' && !keep.has(abs(k))) delete map[k];
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) { }
      const totalB = need.reduce((s, f) => s + (f.size || 0), 0);
      O.st = { state: need.length ? 'bajando' : 'listo', done: 0, total: need.length, mb: 0, totalMb: Math.round(totalB / 1e6) }; emit();
      let doneB = 0, i = 0, fails = 0, sinceSave = 0;
      const saveMap = () => cache.put(abs(MAPA), new Response(JSON.stringify(map), { headers: { 'Content-Type': 'application/json' } }));
      const worker = async () => {
        while (i < need.length) {
          while (busy()) await sleep(5000);
          if (!navigator.onLine) throw new Error('offline');
          const f = need[i++], u = abs(f.path);
          try {
            if (have.has(u)) { // guardado por sw.js al usarlo, sin sha conocido: se revisa la copia y, si es vieja, se borra
              const h = await cache.match(u), s = h ? await gitSha(await h.arrayBuffer()) : '';
              if (s === f.sha) { map[f.path] = s; O.st.done++; continue; }
              await cache.delete(u);
            }
            const r = await fetch(u + '?kv=' + v, { cache: 'reload' });
            if (!r.ok) throw new Error(r.status);
            const buf = await r.arrayBuffer();
            await cache.put(abs(f.path), new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }));
            map[f.path] = await gitSha(buf); // si Pages aún tenía otra copia, el sha no coincide y se vuelve a bajar la próxima vez
            doneB += buf.byteLength;
          } catch (err) { fails++; if (err && err.name === 'QuotaExceededError') throw err; }
          O.st.done++; O.st.mb = Math.round(doneB / 1e6);
          if (++sinceSave >= 25) { sinceSave = 0; await saveMap(); }
          if (O.st.done % 5 === 0 || O.st.done === O.st.total) emit();
        }
      };
      try { await Promise.all([worker(), worker(), worker()]); }
      finally { await saveMap(); }
      if (fails) { O.st.state = 'pendiente'; emit(); setTimeout(O.sync, 5 * 60e3); return; }
      map.__v = v; await saveMap(); localStorage.kOffVer = v;
      const first = !localStorage.kOffListo; localStorage.kOffListo = 1;
      O.st.state = 'listo'; emit();
      if (first && need.length > 20 && window.K && K.toast) K.toast('Kotodama ya se puede jugar sin internet', 3500);
    } catch (e) {
      O.st.state = 'pendiente'; emit(); setTimeout(O.sync, 5 * 60e3);
    } finally { running = false; }
  };
  O.label = () => {
    const s = O.st;
    if (s.state === 'sin-soporte') return 'Para jugar sin internet, abre Kotodama desde bregmar.github.io y agrégala a la pantalla de inicio.';
    if (!navigator.onLine) return localStorage.kOffListo ? 'Sin internet: jugando con lo guardado en este aparato.' : 'Sin internet. Conéctate una vez para guardar todo en este aparato.';
    if (s.state === 'listo') return 'Todo guardado en este aparato: se puede jugar sin internet.';
    if (s.state === 'bajando') return `Guardando para jugar sin internet: ${Math.floor(100 * s.done / Math.max(1, s.total))} % (${s.mb} de ${s.totalMb} MB).`;
    return 'Preparando el modo sin internet…';
  };
  window.addEventListener('online', () => setTimeout(O.sync, 3000));
  // espera a que la app termine de arrancar
  const start = () => setTimeout(O.sync, 6000);
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
