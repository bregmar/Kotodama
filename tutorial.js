// Kotodama: tutorial sin texto (pedido de Mario 2026-12-18, «como un juego de Nintendo»).
// La primera vez que alguien juega cada juego o minijuego, una manita de guante (y Tanuki que se asoma) muestra qué tocar:
// toca, mantén apretado o mueve la palanca, encima del botón de verdad. Se quita en cuanto el jugador lo toca.
// Se guarda por perfil en localStorage.kTuto = { pid: { 'm:clave': 1, 'pz-dado': 1, ... } }. localStorage.kTutoOff = '1' lo apaga.
(function () {
const G = K.games = K.games || {};
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = 'kTuto';
const db = () => { try { return JSON.parse(localStorage[LS] || '{}') || {}; } catch (e) { return {}; } };
const seen = (pid, id) => !!((db()[pid] || {})[id]);
const mark = (pids, id) => { const d = db(); pids.forEach(p => { (d[p] = d[p] || {})[id] = 1; }); try { localStorage[LS] = JSON.stringify(d); } catch (e) { } };
const off = () => localStorage.kTutoOff === '1';
const curPid = () => { try { const P = K.cur && K.cur(); return (P && P.id) || 'anon'; } catch (e) { return 'anon'; } };

// ---------- la manita (guante blanco con puño dorado, dibujado: sin emojis) ----------
const SH = '<rect x="25" y="4" width="20" height="62" rx="10"/><rect x="22" y="44" width="58" height="52" rx="20"/><rect x="42" y="42" width="17" height="26" rx="8.5"/><rect x="55" y="46" width="16" height="25" rx="8"/><rect x="66" y="52" width="15" height="23" rx="7.5"/><ellipse cx="22" cy="70" rx="9" ry="15" transform="rotate(-28 22 70)"/>';
let gid = 0;
const handSVG = () => { const k = ++gid; return `<svg viewBox="0 0 100 120" aria-hidden="true"><defs><linearGradient id="ktg${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe5f4"/></linearGradient><linearGradient id="ktc${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#f0b43a"/><stop offset="1" stop-color="#c98a1c"/></linearGradient></defs>
<g stroke="#1d2340" stroke-width="7" stroke-linejoin="round" fill="#1d2340">${SH}<rect x="27" y="90" width="50" height="22" rx="6"/></g><g fill="url(#ktg${k})">${SH}</g>
<g fill="none" stroke="#1d2340" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M45.5 47v8"/><path d="M58 51v8"/><path d="M68.5 57v7"/><path d="M28 64q6 10 14 10"/></g>
<path d="M30 12q-1 14 0 26" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".9"/><rect x="27" y="90" width="50" height="22" rx="6" fill="url(#ktc${k})"/><path d="M31 97h42" stroke="#fff8" stroke-width="3" stroke-linecap="round"/></svg>`; };
const TANU = 'img/fiesta/pj-cut/tanuki-luz.webp';

const layer = () => { let l = document.getElementById('ktu'); if (!l) { l = document.createElement('div'); l.id = 'ktu'; document.body.appendChild(l); } return l; };
const rectOf = (el) => { if (!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return null; return r; };
const inView = (r) => r && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
// ¿se ve de verdad? (no tapado por un aviso o ventana encima)
const onTop = (el, r) => { const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2)); const t = document.elementFromPoint(x, y); /* #ktu no recibe toques (pointer-events: none), así que no tapa la prueba; esconderlo reiniciaba la animación de Tanuki */ return !!t && (t === el || el.contains(t) || t.contains(el)); };

// gestos: tap (toca), hold (mantén), stick (palanca), tap2 (toca aquí y luego allá)
const DUR = { tap: 2000, hold: 2400, stick: 2600, tap2: 2600, swipe: 2000 };
// una manita que repite un gesto sobre una lista de pasos [{el|pt, g, to}] y sigue al botón si se mueve
const Hand = (steps, o = {}) => {
  const L = layer(), w = document.createElement('div'); w.className = 'ktu-w' + (o.big ? ' big' : ''); w.innerHTML = `<i class="ktu-rip"></i><i class="ktu-ring"></i><i class="ktu-ghost"></i><i class="ktu-pt"></i><div class="ktu-f"><div class="ktu-h">${handSVG()}</div></div>`; L.appendChild(w);
  let k = -1, t0 = 0, raf = 0, dead = false, cur = null, fr = 0, cov = false, vis = 0, lt = 0; const pt = w.querySelector('.ktu-pt');
  // Medir obliga a rehacer la página: solo cada 6 cuadros, y en todos mientras el botón cambie de sitio (latir en el mismo lugar no cuenta).
  let med = null, medDe = null, movido = 0;
  const pos = (s) => { if (!s.pt && s === medDe && fr % 6 && fr > movido) return med; const p = pos0(s); if (medDe !== s || !p !== !med || (p && Math.abs(p.x - med.x) + Math.abs(p.y - med.y) > 1.5)) movido = fr + 6; medDe = s; med = p; return p; };
  const puesto = {}, pon = (k, v) => { if (puesto[k] === v) return; puesto[k] = v; if (k === 'transform') w.style.transform = v; else w.style.setProperty(k, v); };
  const pos0 = (s) => { if (s.pt) { const p = s.pt(); return p ? { x: p[0], y: p[1], w: 60, h: 60, to: p[2] ? { x: p[2][0], y: p[2][1] } : null } : null; } const r = rectOf(s.el); if (!r) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const next = () => { k = (k + 1) % steps.length; cur = steps[k]; t0 = performance.now(); w.className = 'ktu-w g-' + cur.g + (o.big ? ' big' : '') + (w.classList.contains('dn') ? ' dn' : ''); void w.offsetWidth; w.classList.add('run'); };
  const loop = () => { if (dead) return; raf = requestAnimationFrame(loop); if (!cur || performance.now() - t0 > (DUR[cur.g] || 2000) * (cur.rep || 1)) next();
    const p = pos(cur); fr++; if (cur.el && fr % 6 === 0) { const r = rectOf(cur.el); cov = !r || !onTop(cur.el, r); }
    if (!p || cov || !inView(p.w ? { left: p.x - 1, top: p.y - 1, right: p.x + 1, bottom: p.y + 1 } : null)) { w.style.opacity = 0; lt = 0; return; } w.style.opacity = '';
    { const n = performance.now(); if (lt) vis += n - lt; lt = n; if (o.maxVis && vis > o.maxVis) { api.stop(); return; } }
    const s = Math.max(30, Math.min(110, Math.min(p.w, p.h) * .62)); pon('--rs', s + 'px'); pon('transform', `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`); w.classList.toggle('dn', p.y > innerHeight - (o.big ? 110 : 96) && !(cur.g === 'tap2'));
    if (cur.g === 'stick') pon('--sr', Math.max(14, Math.min(40, p.w * .22)) + 'px'); if (cur.g === 'swipe') pon('--sr', Math.max(30, Math.min(150, p.w * .34)) + 'px');
    if (cur.g === 'tap2' && p.to) { pt.style.setProperty('--dx', (p.to.x - p.x).toFixed(1) + 'px'); pt.style.setProperty('--dy', (p.to.y - p.y).toFixed(1) + 'px'); pon('--dx', (p.to.x - p.x).toFixed(1) + 'px'); pon('--dy', (p.to.y - p.y).toFixed(1) + 'px'); } };
  const api = { stop: () => { if (dead) return; dead = true; cancelAnimationFrame(raf); w.classList.add('bye'); setTimeout(() => w.remove(), 350); }, get el() { return w; }, get dead() { return dead; } };
  next(); loop(); return api;
};

// Tanuki se asoma por la orilla con un globito que muestra el gesto (sin texto)
let tanuT = -1e9;
const tanuki = (g = 'tap', side = 'l') => { if (performance.now() - tanuT < 30000 || document.querySelector('#ktu .ktu-tanu')) return; tanuT = performance.now(); const L = layer(), t = document.createElement('div'); t.className = 'ktu-tanu ' + side;
  t.innerHTML = `<img src="${TANU}" alt="" draggable="false"><div class="ktu-bub">${mock(g)}</div>`; L.appendChild(t);
  blip();
  setTimeout(() => t.classList.add('bye'), 3400); setTimeout(() => t.remove(), 4000); };
// sonidito suave al asomarse (WebAudio corto, sin archivos)
let AC = null; const blip = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') return; const t = AC.currentTime; [[660, 0], [990, .09]].forEach(([f, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.05, t + d + .015); g.gain.exponentialRampToValueAtTime(.0005, t + d + .22); o.connect(g).connect(AC.destination); o.start(t + d); o.stop(t + d + .25); }); } catch (e) { } };
// control de muestra (botón koban, palanca, flechas…) con su manita: para el globo de Tanuki y la pantalla de antes del minijuego
const mock = (g) => `<span class="ktu-mk m-${g}">${g === 'stick' ? '<i class="mk-base"><i class="mk-knob"></i></i>' : g === 'arrows' ? '<i class="mk-btn a l"></i><i class="mk-btn a r"></i>' : g === 'draw' || g === 'swipe' ? '<svg class="mk-path" viewBox="0 0 80 50"><path d="M8 40C20 6 40 6 46 24S70 44 74 10" /></svg>' : '<i class="mk-btn"><i class="mk-fill"></i></i>'}<i class="mk-hand">${handSVG()}</i></span>`;

// ---------- minijuegos de la Fiesta ----------
const keyOf = (M) => { for (const [t, R] of [['g', G.FZ_MINI], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]]) { if (!R) continue; const k = Object.keys(R).find(q => R[q] === M); if (k) return t + ':' + k; } return M && M.n ? 'n:' + M.n : null; };
const humansNow = () => (G.FZ_CURPL || []).filter(p => p && p.kind === 'human').map(p => p.pid || p.name || 'anon');
const gest = (el) => { const c = (el.className && el.className.baseVal == null ? el.className : '') + ''; if (/\bstick\b/.test(c) || el.querySelector('.knob')) return 'stick'; if (/hold/.test(c) || el.closest('[class*="hold"]')) return 'hold'; if (/fzs-zone|swipe|slide/.test(c) || /desliza/i.test(el.textContent || '')) return 'swipe'; return 'tap'; };
// los botones de un jugador, sin repetir contenedores: palanca primero, luego botones; máx. 3
const ctrls = (g) => { const out = []; $$('.fz-pad, button, [data-d], [class*="hold"]', g).forEach(el => { const st = el.closest('.fz-pad.stick'); if (st && st !== el) return; if (el !== st && el.querySelector('button, .fz-pad, [data-d]')) return; if (out.includes(el) || !rectOf(el)) return; if (out.some(o => o.contains(el) || el.contains(o))) return; out.push(el); });
  out.sort((a, b) => (gest(b) === 'stick') - (gest(a) === 'stick')); const d = out.filter(e => e.matches('[data-d]')); return (d.length > 2 ? out.filter(e => !d.includes(e) || e === d[0] || e === d[d.length - 1]) : out).slice(0, 3); };
let mg = null; // { M, id, pids, hands:[], t0, shown }
const mgEnd = () => { if (!mg) return; if (mg.shown && mg.pids.length) mark(mg.pids, mg.id); (mg.hands || []).forEach(h => h.h.stop()); if (mg.un) mg.un(); mg = null; };
const mgTick = () => {
  const M = G.FZ_CURM; if (!M) { mgEnd(); return; }
  if (mg && mg.M !== M) mgEnd();
  if (!mg) { const id = 'm:' + keyOf(M), pids = humansNow(); mg = { M, id, pids, hands: [], t0: performance.now(), need: !off() && pids.length && pids.some(p => !seen(p, id)) }; }
  if (!mg.need) return;
  const now = performance.now();
  // primera vez: en cuanto salen los controles, una manita por jugador encima de SUS botones
  if (!mg.shown) { const box = document.querySelector('#fzov .fz-pads, #fzov .fzp-box');
    // juegos que se tocan directo en la pantalla (pintar, tocar objetos): Tanuki enseña el gesto al centro
    if (!box) { if (!mg.cd && now - mg.t0 > 6000) { mg.cd = 1; let how = ''; try { how = String(M.how(0, G.FZ_CURPL || []) || ''); } catch (e) { } centerDemo(gOfTxt(how)); } return; } let gs = $$('.fz-ew', box); if (!gs.length) gs = [box];
    const list = gs.map(g => { const cs = ctrls(g); return { g, cs: cs.length ? cs : rectOf(g) && $$('*', g).length < 40 ? [g] : [] }; }).filter(x => x.cs.length); if (!list.length) { if (now - mg.t0 > 15000) mg.need = false; return; }
    mg.shown = true; mg.t1 = now;
    list.forEach(({ g, cs }) => { const h = Hand(cs.map(el => ({ el, g: gest(el), rep: gest(el) === 'tap' && cs.length === 1 ? 2 : 1 })), { maxVis: 8000 }); const it = { g, h, done: false }; mg.hands.push(it); });
    const dn = (e) => { if (!mg) return; mg.hands.forEach(it => { if (!it.done && it.g.contains(e.target)) { it.done = true; it.h.stop(); } }); };
    document.addEventListener('pointerdown', dn, true); mg.un = () => document.removeEventListener('pointerdown', dn, true);
    const g0 = list[0] && list[0].cs[0] ? gest(list[0].cs[0]) : 'tap'; const r = rectOf(list[0].g); tanuki(g0, r && r.left + r.width / 2 < innerWidth / 2 ? 'r' : 'l'); return; }
  // se quita sola tras 8 s a la vista (por si juegan con control de consola y nunca tocan la pantalla); tope total 40 s
  if (now - mg.t1 > 40000) mg.hands.forEach(it => { if (!it.done) { it.done = true; it.h.stop(); } });
};

const centerDemo = (g) => { const L = layer(), d = document.createElement('div'); d.className = 'ktu-cdemo'; d.innerHTML = `<img src="${TANU}" alt="" draggable="false"><div class="ktu-cb">${mock(g)}</div>`; L.appendChild(d); blip(); setTimeout(() => d.classList.add('bye'), 4200); setTimeout(() => d.remove(), 4800); };
// pantalla de antes del minijuego: en vez del párrafo de reglas, Tanuki enseña los gestos (el texto queda en «?»)
const GLYPH = [[/🕹|palanca|mueve|muévete|camina|corre/i, 'stick'], [/mant[eé]n|aprieta y suelta|suelta/i, 'hold'], [/◀|▶|⬅|➡|izquierda|derecha|flecha/i, 'arrows'], [/pinta|dibuja|traza|desliza|arrastra/i, 'draw']];
const gOfTxt = (s) => { for (const [re, g] of GLYPH) if (re.test(s)) return g; return 'tap'; };
const introDemo = (o) => {
  if (o.dataset.ktu) return; o.dataset.ktu = 1; const M = G.FZ_CURM_INTRO || null; const smalls = $$('.fz-ctl > div > small', o).map(s => s.textContent || '').filter(t => t && !/compu/i.test(t)); const how = smalls[0] || '';
  const gs = []; how.split(/·|\||,| y /).map(s => s.trim()).filter(Boolean).forEach(s => { const g = gOfTxt(s); if (!gs.includes(g)) gs.push(g); }); if (!gs.length) gs.push('tap');
  const p = o.querySelector(':scope > p'); if (!p) return;
  const d = document.createElement('div'); d.className = 'ktu-intro'; d.innerHTML = `<img class="ktu-it" src="${TANU}" alt="" draggable="false"><div class="ktu-ib">${gs.slice(0, 3).map(mock).join('')}</div><button class="ktu-q" type="button" aria-label="Leer las reglas">?</button>`;
  p.classList.add('ktu-rules'); p.parentNode.insertBefore(d, p);
  d.querySelector('.ktu-q').onclick = (e) => { e.stopPropagation(); p.classList.toggle('open'); d.querySelector('.ktu-q').classList.toggle('on', p.classList.contains('open')); };
};

// ---------- otros juegos: la primera vez, la manita señala qué tocar ----------
// id: lo que se guarda; sel: qué señalar (el primero que se vea); g: gesto; after: solo cuando ya aprendió otro paso; pt: posición calculada (ajedrez 3D)
const RULES = [
  { id: 'fz-dado', sel: '#fzov .fz-hit', g: 'tap', tanu: 1, pid: () => { const S = G._fz && G._fz(), p = S && S.pl && S.pl[S.who != null ? S.who : S.cur]; return p && p.kind === 'human' && p.pid; } },
  { id: 'pz-dado', sel: '#pzov #pzd.tap', g: 'tap', tanu: 1 },
  { id: 'pz-ficha', sel: '#pzov .pz-pc.can', g: 'tap', after: 'pz-dado' },
  { id: 'dm-tapa', sel: '#dmcov', g: 'tap' },
  { id: 'dm-ficha', sel: '#dmhand .dm-t.dm-sug, #dmhand .dm-t.can', g: 'tap', tanu: 1 },
  { id: 'dm-lado', sel: '.dm-ghost', g: 'tap' },
  { id: 'dm-pozo', sel: '#dmdraw', g: 'tap' },
  { id: 'ld-marca', pt: () => G.LD_TUTO && G.LD_TUTO(), on: '#ldst', g: 'tap', tanu: 1 },
  { id: 'ld-tira', sel: '#ldre', g: 'tap', after: 'ld-marca' },
  { id: 'ld-ver', sel: '#ldpeek', g: 'tap' },
  { id: 'ld-cara', sel: '.ld-faces button:not(.no):not(.on)', g: 'tap', after: 'ld-ver' },
  { id: 'ld-apuesta', sel: '#ldgo:not([disabled])', g: 'tap', after: 'ld-cara' },
  { id: 'ar-ataque', sel: '#ctrl:not(.wait) .ar-mb:not(.no)', g: 'tap', tanu: 1 },
  { id: 'ar-final', sel: '#ctrl:not(.wait) .ar-fin', g: 'tap' },
  { id: 'lec-mic', sel: '#mic', g: 'tap' },
  { id: 'ch-mover', pt: () => G.CH_TUTO && G.CH_TUTO(), on: '#chst', g: 'tap2', tanu: 1 },
];
let cur = null; // { R, h, el, t }
const tanuDone = new Set(); // Tanuki se asoma una sola vez por paso en cada sesión
const visEl = (sel) => { for (const el of $$(sel)) { const r = rectOf(el); if (r && inView(r) && onTop(el, r)) return el; } return null; };
const ruleTarget = (R) => { if (R.pt) { const p = R.pt(); if (!p) return null; const host = document.querySelector(R.on); const r = host && rectOf(host); if (!r || !p[0] || !onTop(host, { left: p[0][0] - 1, top: p[0][1] - 1, width: 2, height: 2 })) return null; return host; } return visEl(R.sel); };
let cand = null;
const ruleTick = () => {
  if (off() || G.FZ_CURM) { if (cur) { cur.h.stop(); cur = null; } cand = null; return; }
  const pid = curPid(), now = performance.now();
  if (cur) { const el = ruleTarget(cur.R); if (!el) { if (!cur.lost) cur.lost = now; if (now - cur.lost > 3000) { cur.h.stop(); cur = null; } } else { cur.lost = 0; if (cur.st && cur.st.el !== el) cur.st.el = el; } return; } // si el botón se tapa un momento (animaciones de la batalla), la manita solo se esconde; no entra y sale
  const pidOf = (R) => (R.pid && R.pid()) || pid; const R = RULES.find(R => !seen(pidOf(R), R.id) && (!R.after || seen(pidOf(R), R.after)) && ruleTarget(R)); if (!R) { cand = null; return; }
  // espera un momento con el botón quieto en pantalla: si el niño ya sabe y lo toca, nunca sale la manita
  if (!cand || cand.R !== R) { cand = { R, t: now }; return; } if (now - cand.t < 1100) return; cand = null;
  const el = ruleTarget(R); if (!el) return;
  const st = R.pt ? null : { el, g: R.g }; const h = R.pt ? Hand([{ pt: () => { const p = R.pt(); return p && [p[0][0], p[0][1], p[1]]; }, g: R.g }], { big: 1 }) : Hand([st], { big: 1 });
  cur = { R, h, el, st, pid: pidOf(R), t: now, n: 0 };
  // la manita sale como mucho 2 veces por paso y jugador (Mario 2026-12-19: «la manito no tiene que salir todo el tiempo»)
  { const d = db(), q = (d[cur.pid] = d[cur.pid] || {}), k = R.id + '#n'; q[k] = (q[k] || 0) + 1; if (q[k] >= 2) q[R.id] = 1; try { localStorage[LS] = JSON.stringify(d); } catch (e) { } }
  if (R.tanu && !tanuDone.has(R.id)) { tanuDone.add(R.id); const r = rectOf(el); tanuki(R.g === 'tap2' ? 'tap' : R.g, r && r.left + r.width / 2 < innerWidth / 2 ? 'r' : 'l'); } };
// toque del jugador: si tocó lo que señalaba la manita, ya aprendió ese paso
const learned = (e) => { cand = null; if (!cur) return; const R = cur.R, hit = R.pt ? e.target.closest(R.on) : e.target.closest(R.sel); if (!hit) return;
  if (R.g === 'tap2' && ++cur.n < 2) return; mark([cur.pid], R.id); cur.h.stop(); cur = null; };
document.addEventListener('pointerdown', learned, true);
// con control de consola el botón se aprieta con click() (sin pointerdown): también cuenta como aprendido
document.addEventListener('click', (e) => { if (!e.isTrusted || e.detail === 0) learned(e); }, true);

// ---------- reloj: un solo ciclo ligero ----------
let tq = 0; const tick = () => { tq = 0; try { mgTick(); } catch (e) { console.warn('tuto mg', e); } try { ruleTick(); } catch (e) { console.warn('tuto', e); } try { $$('.fz-mi .fz-ctl').forEach(c => introDemo(c.closest('.fz-mi'))); } catch (e) { console.warn('tuto intro', e); } };
setInterval(() => { if (!tq) tq = requestAnimationFrame(tick); }, 250);

G.KTUTO = { ctrls, gest, RULES, ruleTarget, reset: (pid) => { const d = db(); if (pid) delete d[pid]; else Object.keys(d).forEach(k => delete d[k]); localStorage[LS] = JSON.stringify(d); }, seen, mark, Hand, tanuki, mock, db };
})();

// Una ronda de práctica en el Fuji. Es una maqueta independiente de la mesa:
// ni se inicia una partida ni se escriben fichas, perfiles o premios.
(() => {
  const G = K.games;
  const ficha = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="17" fill="#bd6319" stroke="#763a18" stroke-width="2"/><circle cx="20" cy="18" r="16" fill="#ffdc4c" stroke="#fff19a" stroke-width="3"/><circle cx="20" cy="18" r="11" fill="#ffb829" stroke="#ce751d" stroke-width="2"/><rect x="15" y="13" width="10" height="10" rx="2" fill="#a24c15" stroke="#ffea88" stroke-width="2"/></svg>';
  const sello = '<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-9 20 20)" fill="none" stroke-linejoin="round"><rect x="3" y="3" width="34" height="34" rx="7" fill="#e13e43" stroke="#fff2d9" stroke-width="3"/><path d="M17 10l-7 3v13l7-2m-7-6h7m5 11V11h7v13h-3" stroke="#fffbec" stroke-linecap="round" stroke-width="3"/></g></svg>';
  const ruta = [[115,175],[158,231],[220,265],[293,265],[366,265],[439,265],[512,262],[565,225],[579,170]];
  const atajo = [ruta[0],[210,128],[307,115],[404,115],[501,128],ruta[8]];

  // Miniatura original del cruce. Las mismas coordenadas dibujan las casillas
  // y sirven de anclaje para cada paso de Tanuki.
  function jardin() {
    const camino = (pts, c) => `<polyline points="${pts.join(' ')}" fill="none" stroke="#b97735" stroke-width="43" stroke-linejoin="round"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="#ffde8a" stroke-width="39" stroke-linejoin="round"/>
      ${pts.slice(1,-1).map(([x,y]) => `<g transform="translate(${x} ${y})"><ellipse cy="5" rx="26" ry="19" fill="#734429"/><ellipse rx="26" ry="19" fill="${c}" stroke="#fffcdb" stroke-width="4"/><path d="M-4 -7L5 0 -4 7" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round" stroke-width="6"/></g>`).join('')}`;
    const cerezo = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="50" ry="11" fill="#2d833c" opacity=".43"/>
      <path d="M0 0l-4-54M-3-13l28-26m-29 9l-23-16" stroke="#8c4e48" stroke-width="10" stroke-linecap="round"/>
      <g fill="#e5638e"><circle cy="-77" r="43"/><circle cx="-32" cy="-51" r="34"/><circle cx="34" cy="-52" r="36"/></g>
      <g fill="#ffa3be"><circle cy="-84" r="40"/><circle cx="-30" cy="-61" r="34"/><circle cx="34" cy="-63" r="35"/></g>
      <path d="M-55-52q-19-33 21-40q18-50 61-23q-38-2-48 32q-24 0-34 31" fill="#ffdae1"/><path d="M22-84q13-14 30-1l-12 9z" fill="#ffced7"/></g>`;
    const piso = (y,k) => `<g transform="translate(651 ${y}) scale(${k})"><rect x="-47" y="-41" width="94" height="45" rx="2" fill="#a42835"/>
      <path d="M-40 -30h80v26h-80" fill="#ffe4a2"/><path d="M-28-33v30M28-33v30M-9-33v30M9-33v30" stroke="#cc4336" stroke-width="7"/>
      <path d="M-66-49Q-39-38 0-73Q39-38 66-49L55-35H-55Z" fill="#29365d" stroke="#281d40" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-58-41H58" stroke="#ffc65c" stroke-width="5" stroke-linecap="round"/></g>`;
    return `<svg viewBox="0 0 760 312" aria-hidden="true">
      <defs><linearGradient id="ktp-cielo" x2="0" y2="1"><stop stop-color="#4ab6fa"/><stop offset=".45" stop-color="#c2f8ff"/></linearGradient>
      <linearGradient id="ktp-hierba" x2="0" y2="1"><stop stop-color="#58b749"/><stop offset="1" stop-color="#aded59"/></linearGradient></defs>
      <path fill="url(#ktp-cielo)" d="M0 0H760V312H0Z"/><circle cx="450" cy="40" r="28" fill="#ffefae"/>
      <path fill="#699ed9" d="M118 124Q260 90 305 21L357 21Q390 76 560 121Z"/>
      <path fill="#fdffff" d="M254 68Q293 42 305 21H357Q370 42 401 63L358 47L363 58L329 40L304 60L301 48Z"/>
      <path d="M74 46q7-18 28-14q16-33 55-4q31-8 44 18M405 63q15-19 33-11q28-28 55-4q27-6 36 15" fill="#fff" opacity=".88"/>
      <path fill="#3c9977" d="M0 82Q100 44 171 80Q240 56 315 93Q399 71 434 83Q550 46 580 73Q665 38 760 69V161H0Z"/>
      <path fill="url(#ktp-hierba)" d="M0 94Q142 62 287 92T567 81T760 95V312H0Z"/>
      <path fill="#4bbcd8" stroke="#ffe199" stroke-width="6" d="M-15 297Q211 308 293 231T530 184Q438 185 381 242T241 329H-15Z"/>
      <path d="M244 312L357 240M351 215l60-13" stroke="#a1f6ed" stroke-width="5" stroke-linecap="round"/>
      ${cerezo(25,151,.94)}${cerezo(222,93,.65)}${cerezo(542,92,.75)}${cerezo(753,133,.91)}
      <path d="M651 81V8" stroke="#d09945" stroke-width="6"/>${piso(77,.66)}${piso(113,.82)}${piso(157,1.06)}
      <path d="M588 157H714L735 180H567Z" fill="#5c455a"/>
      ${camino(atajo,'#e87137')}${camino(ruta,'#047fa9')}
      ${[ruta[0],ruta[8]].map(([x,y]) => `<ellipse cx="${x}" cy="${y}" rx="49" ry="23" fill="#ffe05b" stroke="white" stroke-width="5"/>`).join('')}
      ${cerezo(5,286,1.04)}${cerezo(744,305,1.29)}
      ${[[55,296],[92,268],[204,194],[476,169],[511,198],[580,302],[654,272],[689,204],[146,83]].map(([x,y],i) => `<g transform="translate(${x} ${y})"><path d="M-13-4Q-2-3 0 8Q2-3 15-4Q11 13 0 11Q-11 13-13-4" fill="#25834e"/><circle cy="-5" r="9" fill="${i%2?'#ff859f':'#fff'}"/><circle cy="-5" r="4" fill="#ffbe22"/></g>`).join('')}
    </svg>`;
  }

  // Ejemplo ilustrado del Fuji. Las cifras no sustituyen a las del tablero
  // activo, que cambian con el mapa y las rondas.
  const pasos = {
    premio: [1,18,0,'¡Ganaste el minijuego!', 'Ayuda a Tanuki a conseguir su primer sello. Ya tienes 18 fichas. ¡Recoge las 9 que ganaste!',
      [['cruce','Recoger 9 fichas']]],
    cruce: [2,27,0,'¿Qué camino eliges?', 'El sello cuesta 25 fichas. Elige la ruta que te permita pagarlo.',
      [['peaje','Atajo','Peaje de 5 · Quedan 22'],['templo','Jardín','Gratis · Quedan 27']]],
    peaje: [2,22,0,'¡Faltan 3 fichas!', 'El atajo es más corto, pero el peaje te deja con 22. Vamos a recuperar esas 5 fichas y probar otra ruta.',
      [['cruce','Volver al cruce']]],
    templo: [3,27,0,'¡Llegaste al templo!', 'Guardaste tus 27 fichas. Pide un sello del templo, llamado goshuin. El precio cambia según el mapa.',
      [['duelo','Pedir sello · 25 fichas']]],
    duelo: [4,2,1,'¿Quién gana la Fiesta?', 'Compara los sellos de los dos jugadores. Las fichas solo desempatan.',
      [['ganaste','Tanuki','1 sello · 2 fichas'],['pista','Neko','0 sellos · 30 fichas']]],
    pista: [4,2,1,'Mira los sellos', 'Neko tiene más fichas, pero aún no tiene sellos. ¿Quién tiene uno?',
      [['ganaste','Tanuki','1 sello · 2 fichas'],['pista','Neko','0 sellos · 30 fichas']]],
    ganaste: [4,2,1,'¡Ganó Tanuki!', 'Un sello vale más que todas las fichas de Neko. Si hay empate en sellos, gana quien tenga más fichas.',
      [['salir','Terminar'],['premio','Repetir']]]
  };

  function practicar(origen) {
    if (document.querySelector('.ktp')) return;
    const panel = document.createElement('div');
    panel.className = 'ov ktp';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label','Cómo jugar a Fiesta');
    panel.innerHTML = `<div class="ktp-card">
      <div class="ktp-head"><button type="button" data-fase="salir" class="ktp-volver" aria-label="Volver">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>Volver</button>
        <b>Fiesta · Práctica</b><div class="ktp-contador"></div></div>
      <div class="ktp-postal"><div class="ktp-marcador"></div>
        <div class="ktp-mapa">${jardin()}
          <span class="ktp-peaje">Peaje de 5</span><span class="ktp-libre">Gratis</span>
          <span class="ktp-precio">${sello} <b>25</b> ${ficha}</span>
          <span class="ktp-ficha"><img alt="" src="img/fiesta/pj-cut/tanuki-luz.webp"></span>
          <div class="ktp-sello" aria-hidden="true">${sello}</div>
          <div class="ktp-neko"><img src="img/fiesta/pj-cut/neko-luz.webp" alt=""></div>
        </div>
      </div>
      <div class="ktp-guia"><div aria-live="polite" aria-atomic="true" class="ktp-texto"></div>
        <div class="ktp-acciones"></div><div class="ktp-mando"></div></div>
    </div>`;
    const el = q => panel.querySelector('.ktp-' + q);
    const enfocar = b => {
      b.focus({preventScroll:true});
      if (G.FZ_GPFAM?.()) G.GP?.setFocus(b);
    };
    const mando = () => {
      const fam = G.FZ_GPFAM?.(), pad = G.FZ_GPSVG;
      if (fam && !panel.contains(G.GP?.focus())) {
        const principal = el('acciones').firstElementChild;
        if (principal) G.GP?.setFocus(principal);
      }
      el('mando').innerHTML = fam && pad ? `${pad.one(0,fam)} Elegir ${pad.one(1,fam)} Volver` : 'Esta práctica no gasta tus fichas.';
    };
    const ubicar = ([x,y]) => `translate(${x / 7.6}%,${y / 3.12}%)`;
    const figura = el('ficha');
    const marcador = el('marcador');
    const cerrar = () => {
      removeEventListener('kotodama-pad', mando);
      panel.remove(); enfocar(origen);
    };
    function mostrar(fase) {
      const [paso,fichas,sellos,titulo,texto,opciones] = pasos[fase];
      panel.dataset.paso = paso;
      panel.dataset.fase = fase;
      el('contador').textContent = `${paso} / 4`;
      marcador.innerHTML = `<span>${ficha} ${fichas} fichas</span><span>${sello} ${sellos} ${sellos?'sello':'sellos'}</span>`;
      el('texto').innerHTML = `<h2>${titulo}</h2><p>${texto}</p>`;
      el('acciones').innerHTML = opciones.map(([destino,nombre,detalle]) =>
        `<button class="btn" type="button" data-fase="${destino}"><b>${nombre}</b>${detalle?`<small>${detalle}</small>`:''}</button>`).join('');
      figura.getAnimations?.().forEach(a => a.cancel());
      const puntos = fase === 'peaje' ? atajo.slice(0,2) : fase === 'templo' ? ruta : null;
      const pos = paso === 4 ? [212,235] : puntos ? puntos[puntos.length-1] : ruta[0];
      figura.style.transform = ubicar(pos);
      if (puntos && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // Se recorren todas las casillas con un arco corto, sin estirar la figura.
        const frames = [{transform:ubicar(puntos[0])}];
        puntos.slice(1).forEach(([x,y],i) => {
          const [px,py] = puntos[i];
          frames.push({transform:ubicar([(x+px)/2,(y+py)/2-22])},{transform:ubicar([x,y])});
        });
        figura.animate?.(frames,{duration:(frames.length-1)*86,easing:'ease-in-out'});
      }
      const efecto = fase === 'duelo' ? 'hanko' : fase === 'ganaste' ? 'start' : 'tap';
      K.sfx?.[efecto]?.();
      enfocar(el('acciones').firstElementChild);
    }
    panel.onclick = e => {
      const b = e.target.closest('button[data-fase]');
      if (b) b.dataset.fase === 'salir' ? cerrar() : mostrar(b.dataset.fase);
    };
    panel.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); cerrar(); return; }
      if (e.key !== 'Tab' && !e.key.startsWith('Arrow')) return;
      e.preventDefault();
      const botones = [...panel.querySelectorAll('button')], i = botones.indexOf(document.activeElement);
      const delta = e.shiftKey || e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
      enfocar(botones[(i + delta + botones.length) % botones.length]);
    };
    // Con una instalación aún sin estas imágenes, conserva un peón visible.
    panel.addEventListener('error', e => {
      if (e.target.tagName === 'IMG') {
        const f = e.target.parentNode;
        f.classList.add('ktp-sin-img');
        e.target.remove();
      }
    }, true);
    document.body.appendChild(panel);
    addEventListener('kotodama-pad', mando);
    mando(); mostrar('premio');
  }

  // La consola crea cada portada de forma síncrona. Solo se observa su alta,
  // sin sondeo periódico ni interceptar la selección o las partidas guardadas.
  function invitar(portada) {
    const mas = portada.querySelector('.kx-more');
    if (!mas || portada.querySelector('.ktp-abrir')) return;
    const fila = document.createElement('div');
    fila.className = 'ktp-fila';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'kx-more ktp-abrir';
    b.innerHTML = '<img alt="" src="img/fiesta/pj-cut/tanuki-luz.webp"><span>Cómo jugar</span>';
    b.querySelector('img').onerror = e => { e.target.remove(); b.classList.add('ktp-sin-img'); };
    b.onclick = () => practicar(b);
    mas.before(fila); fila.append(b, mas);
  }
  new MutationObserver(ms => {
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType === 1 && n.matches('.kx-t-fiesta') && n.isConnected) invitar(n);
    }
  }).observe(document.body,{childList:true});
})();
