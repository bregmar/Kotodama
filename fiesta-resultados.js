// fiesta-resultados.js — pantalla de «Resultados» después de cada minijuego de grupo de la Fiesta (todos los minijuegos, todos los mapas).
// Pedido de Mario (2026-12-19): «se ven poco premium, con emoji. Pon un círculo con los personajes en zoom 3D sobre la parte superior,
// con números más estilizados de los puestos y los puntos, sin ese cuadrado ni emojis, algo premium estilo Nintendo».
// Cada jugador es un medallón redondo (aro de oro, plata, bronce o acero) con el busto de su personaje que sale por arriba del círculo,
// el puesto en números grandes con contorno (SVG, se ve igual en iPad e iPhone), su nombre en una cinta de su color y los puntos con
// una moneda dibujada que suben contando. Aparecen del último al primero; el primero lleva rayos de luz, corona y destellos.
// G.FZ_RES.show({ rows:[{name,c,color,rank,pts}], skip, dbl }) → overlay (.ar-ov) con botón #ok «Seguir». La hoja está en fiesta-resultados.css.
// localStorage.kFzRes = '0' la apaga (vuelve la lista de antes).
(() => {
const G = K.games = K.games || {};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tone = (...a) => { try { K.sfx && K.sfx.on && K.tone && K.tone(...a); } catch (e) { } };
// miniRound y teamRound ya tocan la fanfarria. Solo un acento corto por puesto.
const accent = rank => tone([784, 523, 392, 330][rank] || 330, 0, rank ? .11 : .19, 'sine', rank ? .036 : .052);
const img = (c) => G._fzImg ? G._fzImg(c) : '';
const cut = (c) => c && c.pj ? 'img/fiesta/pj-cut/' + c.pj + '.webp' : null;
// colores del número: oro, plata, bronce, acero
const MED = [['#fff6c8', '#ffd23a', '#c27a0a'], ['#ffffff', '#cfd8e6', '#7d8aa0'], ['#ffe2c4', '#e39a5a', '#8e4a1c'], ['#e9e4f2', '#a49cb8', '#5c5472']];
let uid = 0;
const num = (n, k) => { const id = 'fzrg' + (++uid), m = MED[Math.min(3, k)];
  return `<svg class="fzr-num" viewBox="0 0 120 96" aria-label="${n}.º puesto"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".05" stop-color="${m[0]}"/><stop offset=".55" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></linearGradient></defs>
    <g font-family="'Baloo 2',system-ui,sans-serif" font-weight="800" font-style="italic" transform="skewX(-8)">
      <text x="58" y="80" text-anchor="end" font-size="96" fill="none" stroke="#1a1030" stroke-width="16" stroke-linejoin="round">${n}</text>
      <text x="58" y="80" text-anchor="end" font-size="96" fill="url(#${id})" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${n}</text>
      <text x="62" y="46" font-size="34" fill="none" stroke="#1a1030" stroke-width="10" stroke-linejoin="round">º</text>
      <text x="62" y="46" font-size="34" fill="url(#${id})" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">º</text>
    </g></svg>`; };
const CROWN = `<svg class="fzr-crown" viewBox="0 0 64 40"><defs><linearGradient id="fzrcw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffcf33"/><stop offset="1" stop-color="#c07a0a"/></linearGradient></defs><path d="M6 34 L3 10 L18 22 L32 4 L46 22 L61 10 L58 34 Z" fill="url(#fzrcw)" stroke="#5a3200" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="31" width="52" height="6" rx="2" fill="url(#fzrcw)" stroke="#5a3200" stroke-width="2.5"/><circle cx="32" cy="22" r="4" fill="#ff3d5a" stroke="#5a3200" stroke-width="1.5"/><circle cx="17" cy="27" r="2.6" fill="#3dbcff" stroke="#5a3200" stroke-width="1.2"/><circle cx="47" cy="27" r="2.6" fill="#3dbcff" stroke="#5a3200" stroke-width="1.2"/></svg>`;
const SPARK = `<svg viewBox="0 0 20 20"><path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="#fff8d0"/></svg>`;
const off = () => { try { return localStorage.kFzRes === '0'; } catch (e) { return false; } };
const show = ({ rows, skip, dbl, head }) => {
  const o = document.createElement('div'); o.className = 'ar-ov fzr-ov';
  const n = rows.length, ord = rows.map((r, k) => k);
  const places = [...new Set(rows.map(r => r.rank))].sort((a, b) => b - a);
  const reduced = skip || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = rank => reduced ? 0 : 200 + 380 * places.indexOf(rank) + (rank === 0 && places.length > 1 ? 240 : 0);
  const shared = rows.filter(r => r.rank === 0).length > 1;
  const tied = shared && (!head || rows.every(r => r.rank === 0));
  const title = tied ? '¡EMPATE!' : '¡VICTORIA!';
  const stamp = tied ? '同点' : '勝利';
  const reveal = () => {
    o.querySelector('.fzr-kj').textContent = stamp;
    o.querySelector('h2').textContent = title;
    o.classList.add('fzr-final');
  };
  o.innerHTML = `<div style="--result:${delay(0)}ms" class="modal fzr n${n}${shared ? ' shared' : ''}"><div class="fzr-hd"><i class="fzr-ln"></i><span class="fzr-kj">結果</span><h2 aria-live="polite">RESULTADOS</h2><i class="fzr-ln r"></i></div>${skip ? '<div class="fzr-skip">Minijuego saltado</div>' : ''}${head ? `<div class="fzr-team" style="--c:${esc(head.c)}">${esc(head.t)}</div>` : ''}
    <div class="fzr-row">${ord.map(k => { const r = rows[k], ct = cut(r.c), rk = Math.min(3, r.rank);
      return `<div class="fzr-p r${r.rank + 1}${ct ? '' : ' flat'}" style="--c:${r.color};--d:${delay(r.rank)}ms">
        ${r.rank === 0 ? `<div class="fzr-rays"></div>` : ''}
        <div class="fzr-med m${rk}"><div class="fzr-disc"></div><div class="fzr-pop"><img src="${esc(ct || img(r.c))}" alt=""></div>${r.rank === 0 ? CROWN + `<i class="fzr-sp s1">${SPARK}</i><i class="fzr-sp s2">${SPARK}</i><i class="fzr-sp s3">${SPARK}</i>` : ''}${num(r.rank + 1, rk)}</div>
        <div class="fzr-nm">${esc(r.name)}</div>
        <div class="fzr-pt"><i class="fzr-coin"></i><b data-v="${r.pts}" aria-label="+${r.pts}">+${reduced ? r.pts : 0}</b>${dbl ? '<small>×2</small>' : ''}</div></div>`; }).join('')}</div>
    <button class="fzr-ok" id="ok">Seguir</button></div>`;
  document.body.appendChild(o);
  // Una sola línea de tiempo para todos los contadores. Al volver de otra
  // pestaña se muestran los totales sin reproducir de golpe los sonidos atrasados.
  const labels = o.querySelectorAll('.fzr-pt b'), start = performance.now();
  const beats = places.map(rank => delay(rank) + 220);
  const showTitle = !skip && places.includes(0);
  let next = 0, pending = showTitle;
  if (reduced && pending) reveal();
  const tick = now => {
    if (!o.isConnected) return;
    const elapsed = now - start;
    if (pending && elapsed >= delay(0)) { reveal(); pending = false; }
    while (next < beats.length && elapsed >= beats[next]) {
      if (!document.hidden && elapsed - beats[next] < 150) accent(places[next]);
      next++;
    }
    let counting = false;
    rows.forEach(({ rank, pts }, i) => {
      const age = elapsed - delay(rank) - 220;
      if (age < 0) { counting = true; return; }
      const t = Math.min(1, age / 360);
      const amount = '+' + Math.round(pts * t * (2 - t));
      if (labels[i].textContent !== amount) labels[i].textContent = amount;
      if (t < 1) counting = true;
    });
    if (counting) requestAnimationFrame(tick);
  };
  if (!reduced) requestAnimationFrame(tick);
  return o;
};
G.FZ_RES = { show, off };
})();
