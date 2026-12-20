// gamepad-ayuda.js — qué botón del control hace qué, en las instrucciones y durante cada minijuego (pedido de Mario 2026-12-18).
// Cada botón se dibuja aquí mismo (SVG propio, sin logos ni emojis): el botón grande con su letra (A, B, X, Y; igual en Switch),
// y al lado su homólogo de PS5 (✕ ○ □ △ dibujados) y de Xbox (letra de color).
// Cada botón en pantalla va con el botón del control que está en el MISMO LUGAR (gamepad.js slots/POS, Mario 2026-12-20):
// izquierda = Y (□ en PS5, X en Xbox), abajo/centro = B (✕, A), derecha = A (○, B), arriba = X (△, Y). Palanca y cruceta mueven palanca y flechas.
// - Instrucciones (.fz-mi): una fila «Con control» con cada botón y lo que hace (tabla FZ_GPMAP o, si falta, lo que dice M.how).
// - Durante el juego: un sello pequeño encima de cada botón en pantalla de quien tiene control conectado.
(() => {
  const G = K.games = K.games || {};
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pads = () => (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);

  // ---------- dibujos ----------
  const LET = ['A', 'B', 'X', 'Y']; // Xbox, por posición: abajo, derecha, izquierda, arriba
  const STD = ['D', 'R', 'L', 'U']; // lugar de los índices estándar 0-3 (PS5 y Xbox)
  const NSL = { L: 'Y', D: 'B', R: 'A', U: 'X', '*': 'A' }; // letra de Switch en cada lugar
  const IDX = { ns: { R: 0, D: 1, U: 2, L: 3, '*': 0 }, ps: { D: 0, R: 1, L: 2, U: 3, '*': 0 }, xb: { D: 0, R: 1, L: 2, U: 3, '*': 0 } }; // índice que entrega el iPad para cada lugar
  const NIN = ['A', 'B', 'X', 'Y']; // Switch: el iPad lo entrega POR LETRA (índice 0 = A); comprobado por Mario en v316 y v327
  const PSC = ['#8cc4ff', '#ff8d9c', '#f5a8e2', '#71e3c2']; // ✕ ○ □ △ (colores propios, pastel)
  const XBC = ['#7fe07a', '#ff6f6f', '#6fb4ff', '#ffd451'];
  const url = (svg) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
  const DEF = `<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bd"/><stop offset=".45" stop-color="#e4ab3c"/><stop offset="1" stop-color="#7c4c0f"/></linearGradient>
<radialGradient id="f" cx=".42" cy=".32" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#efe8da"/><stop offset="1" stop-color="#b5a892"/></radialGradient>
<radialGradient id="d" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#535a68"/><stop offset=".6" stop-color="#262a33"/><stop offset="1" stop-color="#101217"/></radialGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#8d93a0"/></linearGradient></defs>`;
  const FONT = `font-family="'Arial Rounded MT Bold','Arial Black',system-ui,sans-serif" font-weight="900"`;
  // botón grande: canto dorado + cara de marfil + letra
  const bigB = (j, cx, cy, r, L = NIN[j]) => `<circle cx="${cx}" cy="${cy + 3}" r="${r}" fill="#2a1506"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#r)" stroke="#2a1506" stroke-width="2.4"/>
<circle cx="${cx}" cy="${cy}" r="${r * .76}" fill="url(#f)" stroke="#6b4a1a" stroke-width="1"/><ellipse cx="${cx - r * .08}" cy="${cy - r * .42}" rx="${r * .5}" ry="${r * .2}" fill="#fff" opacity=".75"/>
<text x="${cx}" y="${cy + r * .36}" text-anchor="middle" ${FONT} font-size="${r * 1.02}" fill="#3a2410">${L}</text>`;
  // botón oscuro pequeño (base de PS5 y Xbox)
  const darkB = (cx, cy, r, inner) => `<circle cx="${cx}" cy="${cy + 2.4}" r="${r}" fill="#05060a"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#d)" stroke="url(#s)" stroke-width="2"/>
<ellipse cx="${cx - r * .1}" cy="${cy - r * .5}" rx="${r * .55}" ry="${r * .2}" fill="#fff" opacity=".22"/>${inner}`;
  const psShape = (j, cx, cy, r) => { const c = PSC[j], w = Math.max(2.2, r * .2), a = r * .42;
    const sh = j === 0 ? `<path d="M${cx - a} ${cy - a}L${cx + a} ${cy + a}M${cx + a} ${cy - a}L${cx - a} ${cy + a}"/>`
      : j === 1 ? `<circle cx="${cx}" cy="${cy}" r="${a * 1.02}"/>`
      : j === 2 ? `<rect x="${cx - a * .9}" y="${cy - a * .9}" width="${a * 1.8}" height="${a * 1.8}" rx="1"/>`
      : `<path d="M${cx} ${cy - a * 1.05}L${cx + a * 1.05} ${cy + a * .75}L${cx - a * 1.05} ${cy + a * .75}Z"/>`;
    return `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 1.5px ${c})">${sh}</g>`; };
  const xbLetter = (j, cx, cy, r) => `<text x="${cx}" y="${cy + r * .38}" text-anchor="middle" ${FONT} font-size="${r * 1.08}" fill="${XBC[j]}">${LET[j]}</text>`;
  const cap = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="9.5" fill="#fff" stroke="#2a1506" stroke-width="2.6" paint-order="stroke">${t}</text>`;
  // el trío: botón A grande + PS5 + Xbox (con nombres abajo si caps)
  // j = lugar ('L','D','R','U','*') o índice estándar 0-3 (abajo, derecha, izquierda, arriba): los tres dibujos son del MISMO LUGAR del control
  const trio = (j, caps) => { const H = caps ? 62 : 50, P = typeof j === 'number' ? STD[j] : j, q = P === '*' ? 0 : STD.indexOf(P); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 ${H}">${DEF}${bigB(0, 25, 24, 21, NSL[P])}
${darkB(72, 24, 15, psShape(q, 72, 24, 15))}${darkB(110, 24, 15, xbLetter(q, 110, 24, 15))}${caps ? cap(25, 57, 'Switch') + cap(72, 57, 'PS5') + cap(110, 57, 'Xbox') : ''}</svg>`; };
  // palanca vista desde arriba
  const stickSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 62">${DEF}<circle cx="30" cy="33" r="26" fill="#05060a"/><circle cx="30" cy="30" r="26" fill="url(#d)" stroke="url(#s)" stroke-width="2.2"/>
${[0, 1, 2, 3].map(q => { const a = q * Math.PI / 2, x = 30 + Math.cos(a) * 20, y = 30 + Math.sin(a) * 20; return `<path d="M${x + Math.cos(a) * 3} ${y + Math.sin(a) * 3}L${x + Math.cos(a + 2.3) * 4} ${y + Math.sin(a + 2.3) * 4}L${x + Math.cos(a - 2.3) * 4} ${y + Math.sin(a - 2.3) * 4}Z" fill="#ffd451"/>`; }).join('')}
<circle cx="30" cy="33" r="13" fill="#05060a" opacity=".6"/><circle cx="30" cy="30" r="13" fill="url(#r)" stroke="#2a1506" stroke-width="2"/><circle cx="30" cy="30" r="9" fill="url(#f)"/><circle cx="30" cy="30" r="5.5" fill="none" stroke="#b5a892" stroke-width="1.3"/></svg>`;
  // cruceta (+ con el lado que toca encendido)
  const dpadSvg = (on) => { const arm = (d, x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${on && on.includes(d) ? '#ffd451' : 'url(#d)'}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 62">${DEF}<path d="M21 6h18v15h15v18H39v15H21V39H6V21h15z" transform="translate(0 3)" fill="#05060a"/><path d="M21 6h18v15h15v18H39v15H21V39H6V21h15z" fill="url(#d)" stroke="url(#s)" stroke-width="2.2" stroke-linejoin="round"/>
${arm('U', 23.5, 8.5, 13, 12)}${arm('D', 23.5, 39.5, 13, 12)}${arm('L', 8.5, 23.5, 12, 13)}${arm('R', 39.5, 23.5, 12, 13)}<circle cx="30" cy="30" r="4" fill="#0a0c10"/>
${[['U', 30, 12, 0], ['D', 30, 48, 180], ['L', 12, 30, 270], ['R', 48, 30, 90]].map(([d, x, y, r]) => `<path d="M${x} ${y - 3}l3.5 5h-7z" transform="rotate(${r} ${x} ${y})" fill="${on && on.includes(d) ? '#3a2410' : '#c9ced8'}"/>`).join('')}</svg>`; };
  const C = {}; const img = (k, f) => C[k] || (C[k] = url(f()));
  const span = (cls, bg) => `<span class="${cls}" style='background-image:${bg}'></span>`;
  // un solo botón del control que está conectado (Mario 2026-12-19: «que sea claro cuál es, para Nintendo, etc.»)
  // el botón del lugar P ('L','D','R','U' o '*' = el principal) en el control de esa familia
  const pos = (P, fam) => one(IDX[fam] ? IDX[fam][P] ?? 0 : 0, fam);
  const one = (j, fam) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">${DEF}${fam === 'ns' ? bigB(j, 25, 23, 21) : darkB(25, 23, 21, fam === 'ps' ? psShape(j, 25, 23, 21) : xbLetter(j, 25, 23, 21))}</svg>`;
  // familia del control por su nombre: ns (Switch), ps (PlayStation), xb (Xbox y los demás)
  const famOf = (gp) => { const id = String((gp && gp.id) || ''); return /054c|dualsense|dualshock|playstation|ps[345]/i.test(id) ? 'ps' : /045e|xbox|xinput/i.test(id) ? 'xb' : 'ns'; }; /* el Switch de Mario no se reconocía por su nombre: lo que no dice PlayStation ni Xbox se trata como Switch */
  // control activo = el último que se conectó o con el que se apretó un botón (así al cambiar de Switch a PS5 los dibujos cambian solos)
  let actId = '';
  addEventListener('gamepadconnected', (e) => { actId = e.gamepad && e.gamepad.id || actId; });
  setInterval(() => { for (const p of pads()) if (p.buttons.some(b => b && (b.pressed || b.value > .5)) || p.axes.some(a => Math.abs(a) > .6)) { actId = p.id; break; } }, 120);
  const actFam = () => { const ps = pads(); if (!ps.length) return ''; const p = ps.find(p => p.id === actId) || ps[ps.length - 1]; return famOf(p); };
  G.FZ_GPFAM = actFam;
  G.FZ_GPSVG = { trio, stickSvg, dpadSvg, one, pos, famOf, actFam, actId: () => actId };
  G.FZ_GPON = () => pads().length > 0;
  // el trío como sprite 3D (p. ej. debajo de los números de los sombreros de Tanuki)
  G.FZ_GPSPRITE = (j, w = 1) => { const TH = window.THREE, c = document.createElement('canvas'); c.width = 528; c.height = 200; const tex = new TH.CanvasTexture(c);
    const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 528, 200); tex.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(trio(j, false)).replace(/'/g, '%27');
    const s = new TH.Sprite(new TH.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.scale.set(w, w * 200 / 528, 1); s.renderOrder = 5; return s; };

  // ---------- qué hace cada botón en cada minijuego ----------
  const RXE = /(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:\uFE0F|\u200D|\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu;
  const ARW = /[◀▶◁▷⬅➡←→▲▼⬆⬇↑↓]/;
  const clean = (s) => { const t = String(s).replace(/<[^>]*>/g, '').replace(RXE, ' ').replace(/[◀▶◁▷⬅➡←→▲▼⬆⬇↑↓△○✕□●🟥⬜]/g, ' ').replace(/\s+/g, ' ').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
  // tabla escrita a mano (revisada jugando cada minijuego con el control simulado): manda sobre lo que se adivina de M.how
  // s = palanca, a = flechas (palanca o cruceta), b = [A, B, X, Y], t = solo con el dedo, nav = cuadro amarillo + A
  const MAP = G.FZ_GPMAP = Object.assign({
    'g:yukigassen': { b: ['Agáchate detrás del muro', 'Mantén para apuntar, suelta para lanzar'] },
    'g:kasa': { b: ['Sombrero 2 (centro)', 'Sombrero 3 (derecha)', 'Sombrero 1 (izquierda)'], p: ['D', 'R', 'L'], o: [2, 0, 1] },
    'g:gomi': { b: ['Bote rojo (se quema)', 'Bote azul (se recicla)'] },
    'g:hanabi': { a: 'Elige cuántos contaste (menos / más; mantén para ir rápido)', b: ['Listo'] },
    'g:caballitos': { a: 'Alterna izquierda y derecha (o L y R) para galopar', b: ['Salta las vallas'] },
    'g:buda': { b: ['Camina (mientras tiene los ojos cerrados)', 'Frena'], p: ['R', 'L'], o: [1, 0] }, // en pantalla: ✋ frena a la izquierda, 🏃 camina a la derecha
    'g:incienso': { s: 'Sigue el humo', b: ['Salta (en el aire: aplasta)', 'Pega'], p: ['U', 'D'] },
    'g:sumo': { s: 'Muévete', b: ['Embiste (mantén = carga)', 'Esquiva'], p: ['U', 'D'] },
    'g:matcha': { b: ['Toca'], a: 'Bate' },
    'g:omikuji': { b: ['Atrapa solo el 大吉'] },
    'g:ojos': { s: 'Mueve el pincel (también la cruceta)', b: ['Mantén para pintar'] },
    'd:hata': { b: ['Bandera roja', 'Bandera blanca'], a: 'Izquierda = bandera roja · derecha = bandera blanca' },
    'd:mame': { b: ['Ventana del centro', 'Ventana de la derecha', 'Ventana de la izquierda'], p: ['D', 'R', 'L'], o: [2, 0, 1] },
    'd:karuta': { b: ['Carta de arriba a la izquierda', 'Carta de arriba a la derecha', 'Carta de abajo a la izquierda', 'Carta de abajo a la derecha'], p: ['L', 'U', 'D', 'R'] },
    'd:maneki': { t: 'Toca el distinto' },
    's:omikuji': { nav: 'Abre el cajón' },
    's:bonsai': { t: 'Toca los brotes' },
    's:grulla': { a: 'Repite las flechas' },
  }, G.FZ_GPMAP || {});
  const guess = (M) => { const m = { b: [] }; let raw = ''; try { raw = String(M.how(0, [{ kind: 'human' }, { kind: 'human' }]) || ''); } catch (e) { }
    raw = raw.replace(/<[^>]*>/g, ''); let li = '';
    raw.split(/\s*·\s*/).forEach(seg => { if (!seg.trim()) return; const t = clean(seg), l = (String(seg).match(RXE) || [''])[0];
      if (/🕹|palanca/i.test(seg)) m.s = t || 'Muévete';
      else if (/[△○✕□]/.test(seg)) m.p4 = t || 'Repite el orden';
      else if (ARW.test(seg)) m.a = m.a ? (t ? m.a + ' · ' + t : m.a) : (t || 'Izquierda o derecha');
      else if (/dedo|pinta|desliza|✍|☝/i.test(seg)) m.t = t || 'Con el dedo';
      else if (m.b.length && (!l || l === li)) m.b[m.b.length - 1] += ' · ' + t;
      else { m.b.push(t || 'Toca'); li = l; } });
    return m; };
  const keyOf = (M) => { for (const [t, R] of [['g', G.FZ_MINI], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]]) { const k = R && Object.keys(R).find(q => R[q] === M); if (k) return t + ':' + k; } return ''; };
  const model = (M) => { const k = keyOf(M), o = MAP[k]; if (o) return Object.assign({ b: [] }, o); return guess(M); };
  G.FZ_GPMODEL = model;
  // lugar del control de cada botón de model(M).b (mismo orden): p escrito a mano o, si no, en fila de izquierda a derecha (1 = cualquiera, 2 = Y A, 3 = Y B A)
  const posList = (m) => { const n = (m.b || []).length; return m.p || (n === 1 ? ['*'] : n === 2 ? ['L', 'R'] : n === 3 ? ['L', 'D', 'R'] : n === 4 ? ['L', 'D', 'U', 'R'] : (m.b || []).map((t, q) => STD[q])); };
  G.FZ_GPPOS = (M) => posList(model(M));

  // ---------- instrucciones ----------
  const item = (g, t) => `<span class="gph-it">${g}<em>${esc(t)}</em></span>`;
  const btnG = (P) => { const f = actFam(); return f ? span('gph gph-tr gph-one', img('p' + f + P, () => pos(P, f))) : span('gph gph-tr', img('t' + P + 'c', () => trio(P, true))); };
  const legend = (M) => { const m = model(M), out = [];
    if (m.s) out.push(item(span('gph gph-st', img('st', stickSvg)), m.s));
    if (m.a) out.push(item(span('gph gph-st', img('dp', () => dpadSvg('LR'))), m.a + (m.s ? '' : ' (palanca o cruceta)')));
    const P = posList(m); (m.o || (m.b || []).slice(0, 4).map((t, j) => j)).forEach(j => { const t = (m.b || [])[j]; if (t) out.push(item(btnG(P[j] || '*'), t)); });
    if (m.p4) out.push(`<span class="gph-it gph-p4">${['U', 'R', 'D', 'L'].map(P => btnG(P)).join('')}<em>${esc(m.p4)}: cada farol es el botón en el mismo lugar</em></span>`);
    if (m.nav) out.push(item(span('gph gph-st', img('dp0', () => dpadSvg(''))), 'Mueve el cuadro amarillo'), item(btnG('*'), m.nav));
    if (m.t && !out.length) out.push(`<span class="gph-it gph-touch"><em>${esc(m.t)}: este se juega tocando la pantalla</em></span>`);
    if (!out.length) return '';
    return `<div class="gph-leg"><b class="gph-tt">Con control</b><div class="gph-row">${out.join('')}</div></div>`; };
  G.FZ_GPLEGEND = legend;
  const allM = () => [G.FZ_MINI, G.FZ_DUEL, G.FZ_SOLO].flatMap(R => R ? Object.values(R) : []);
  const curIntroM = (mi) => { const s = G._fz && G._fz(), t = s && s.miInfo && s.miInfo.t; let M = t && allM().find(M => `${M.e} ${M.n}` === t);
    if (!M) { const h = mi.querySelector('h2'), tx = h ? h.textContent.trim() : ''; M = allM().find(M => tx.endsWith(M.n)); } return M; };
  const fillIntro = (mi) => { if (mi.classList.contains('fz-mp')) return; /* la pantalla nueva (fiesta-previa.js) ya dibuja los botones en «Cómo se juega» */ const f = actFam() || '-'; if (mi.dataset.gph === f) return; mi.dataset.gph = f; mi.querySelectorAll('.gph-leg').forEach(x => x.remove()); const M = curIntroM(mi); if (!M) return; const h = legend(M); if (!h) return;
    const ctl = mi.querySelector('.fz-ctl'); if (ctl) ctl.insertAdjacentHTML('beforebegin', h); };

  // ---------- durante el juego: sello encima de cada botón ----------
  let last = 0;
  const tag = (el, key, bg, cls) => { if (!el || !document.body.contains(el)) return; let t = el.querySelector(':scope > .gph-on'); if (t && t.dataset.k === key) return t;
    if (t) t.remove(); t = document.createElement('span'); t.className = 'gph-on ' + cls; t.dataset.k = key; t.style.backgroundImage = bg; t.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.appendChild(t); return t; };
  const live = () => { const M = G.FZ_CURM, n = M && G.GP ? pads().length : 0; const keep = new Set();
    if (n) for (let k = 0; k < n; k++) { let i = null, T = null; try { i = G.GP.playerOf(k); T = i != null ? G.GP.targetsOf(i) : null; } catch (e) { } if (!T) continue;
      const bs = T.btns.filter((b, q, a) => a.indexOf(b) === q && !b.matches('[data-rd]')); if (T.pos && T.pos.length === 3 && T.pos.includes('D') && !T.pos.includes('U')) bs.row3 = 1; // «¿Listo?» no lleva sello
      const PO = (b) => T.pos ? T.pos[T.btns.indexOf(b)] : null; // lugar del control de ese botón (gamepad.js)
      // si hay otro botón justo encima o debajo (cuadrícula de cartas, botones apilados), el sello va por dentro del botón para no tapar al vecino
      const R = bs.map(b => b.getBoundingClientRect()), stacked = (q) => !bs.row3 && R.some((r, w) => w !== q && Math.abs((r.top + r.bottom) / 2 - (R[q].top + R[q].bottom) / 2) > R[q].height * .5 && Math.min(r.right, R[q].right) - Math.max(r.left, R[q].left) > R[q].width * .3);
      const f = famOf(pads()[k]); if (bs.length <= 4) bs.slice(0, 4).forEach((b, j) => { const P = PO(b), key = P ? 'p' + f + P : 'o' + f + j; keep.add(tag(b, 'b' + key + (stacked(j) ? 'i' : ''), img(key, () => P ? pos(P, f) : one(j, f)), (stacked(j) ? 'gph-b gph-in' : 'gph-b') + ' gph-one')); });
      if (T.stick) keep.add(tag(T.stick, 'st', img('st', stickSvg), 'gph-s'));
      Object.keys(T.arw).forEach(d => keep.add(tag(T.arw[d], 'a' + d, img('dp' + d, () => dpadSvg(d)), 'gph-a'))); }
    $$('.gph-on').forEach(t => { if (!keep.has(t)) t.remove(); }); };
  const loop = () => { requestAnimationFrame(loop); const t = performance.now(); if (t - last < 300) return; last = t;
    try { $$('.fz-mi').forEach(mi => { if (mi.querySelector('.fz-ctl')) fillIntro(mi); }); if (G.FZ_CURM || document.querySelector('.gph-on')) live(); } catch (e) { console.warn('gph', e); } };
  requestAnimationFrame(loop);
})();
