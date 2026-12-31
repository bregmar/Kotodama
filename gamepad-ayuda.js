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
  const pos = (P, fam) => one((IDX[fam] || IDX.xb)[P] ?? 0, fam);
  // Sin marca reconocible mostramos el lugar físico, sin inventar letras.
  const diamond = j => [[25,34],[36,23],[14,23],[25,12]].map(([x,y], i) =>
    `<circle cx="${x}" cy="${y}" r="${i === j ? 6.5 : 4}" fill="${i === j ? '#ffda71' : '#8f9aad'}" stroke="#161826"/>`).join('');
  const one = (j, fam) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">${DEF}${fam === 'ns' ? bigB(j, 25, 23, 21) : darkB(25, 23, 21, fam === 'ps' ? psShape(j, 25, 23, 21) : fam === 'gen' ? diamond(j) : xbLetter(j, 25, 23, 21))}</svg>`;
  const famOf = gp => G.GP ? G.GP.famOf(gp) : 'gen';
  const active = () => G.GP ? G.GP.activePad(pads()) : pads()[0];
  const actFam = () => { const p = active(); return p ? famOf(p) : ''; };
  G.FZ_GPFAM = actFam;
  G.FZ_GPSVG = { trio, stickSvg, dpadSvg, one, pos, famOf, actFam, actId: () => active()?.id || '' };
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
    'g:sumo': { s: 'Muévete', b: ['Empuja (mantén y suelta)', 'Esquiva'], p: ['U', 'D'] },
    'g:matcha': { b: ['Calienta, para el agua y echa té'], a: 'Bate con las flechas' },
    'g:omikuji': { b: ['Atrapa solo el 大吉'] },
    'g:ojos': { s: 'Mueve el pincel (también la cruceta)', b: ['Mantén para pintar'] },
    'd:hata': { b: ['Bandera roja', 'Bandera blanca'], a: 'Izquierda = bandera roja · derecha = bandera blanca' },
    'd:janken': { b: ['Piedra', 'Papel', 'Tijera'], p: ['L', 'D', 'R'] },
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
  const keyOf = (M) => { for (const [t, R] of [['g', G.FZ_MINI], ['e', G.FZ_TEAM], ['d', G.FZ_DUEL], ['s', G.FZ_SOLO]]) { const k = R && Object.keys(R).find(q => R[q] === M); if (k) return t + ':' + k; } return ''; };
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
  const live = () => { const M = G.FZ_CURM, n = M && G.GP ? pads().length : 0; const keep = new Set(), hidden = new Set();
    if (n) for (let k = 0; k < n; k++) { let i = null, T = null; try { i = G.GP.playerOf(k); T = i != null ? G.GP.targetsOf(i) : null; } catch (e) { } if (!T) continue;
      // Opacidad en vez de display:none. El mando sigue usando la geometría
      // de los botones para enviar toques, incluso con los controles girados.
      if (K.tv?.hidePads) for (const el of T.controls) {
        // Conservamos las opciones que forman parte del tablero (p. ej., cartas).
        if (el.matches('.fz-pad,.fz-pad2,.fzv-pad,.stick') && !el.matches('.hn-pad,.jk-pad') &&
            !el.querySelector('[data-rd],canvas')) {
          hidden.add(el);
          if (!el.classList.contains('ktv-physical')) el.classList.add('ktv-physical');
        }
      }
      const bs = T.btns.filter((b, q, a) => a.indexOf(b) === q && !b.matches('[data-rd]')); if (T.pos && T.pos.length === 3 && T.pos.includes('D') && !T.pos.includes('U')) bs.row3 = 1; // «¿Listo?» no lleva sello
      const PO = (b) => T.pos ? T.pos[T.btns.indexOf(b)] : null; // lugar del control de ese botón (gamepad.js)
      // si hay otro botón justo encima o debajo (cuadrícula de cartas, botones apilados), el sello va por dentro del botón para no tapar al vecino
      const R = bs.map(b => b.getBoundingClientRect()), stacked = (q) => !bs.row3 && R.some((r, w) => w !== q && Math.abs((r.top + r.bottom) / 2 - (R[q].top + R[q].bottom) / 2) > R[q].height * .5 && Math.min(r.right, R[q].right) - Math.max(r.left, R[q].left) > R[q].width * .3);
      const f = famOf(pads()[k]); if (bs.length <= 4) bs.slice(0, 4).forEach((b, j) => { const P = PO(b), key = P ? 'p' + f + P : 'o' + f + j; keep.add(tag(b, 'b' + key + (stacked(j) ? 'i' : ''), img(key, () => P ? pos(P, f) : one(j, f)), (stacked(j) ? 'gph-b gph-in' : 'gph-b') + ' gph-one')); });
      if (T.stick) keep.add(tag(T.stick, 'st', img('st', stickSvg), 'gph-s'));
      Object.keys(T.arw).forEach(d => keep.add(tag(T.arw[d], 'a' + d, img('dp' + d, () => dpadSvg(d)), 'gph-a'))); }
    $$('.ktv-physical').forEach(el => { if (!hidden.has(el)) el.classList.remove('ktv-physical'); });
    $$('.gph-on').forEach(t => { if (!keep.has(t)) t.remove(); }); };
  const loop = () => { requestAnimationFrame(loop); const t = performance.now(); if (t - last < 300) return; last = t;
    try { $$('.fz-mi').forEach(mi => { if (mi.querySelector('.fz-ctl')) fillIntro(mi); }); if (G.FZ_CURM || document.querySelector('.gph-on')) live(); } catch (e) { console.warn('gph', e); } };
  addEventListener('kotodama-pad', () => { if (G.FZ_CURM) live(); });
  requestAnimationFrame(loop);
})();

// Modo TV para la pantalla que se comparte por AirPlay o HDMI.
// La preferencia pertenece a este dispositivo, no al perfil de la familia.
(() => {
  const G = K.games, root = document.documentElement;
  const read = key => { try { return localStorage.getItem(key) === '1'; } catch (_) { return false; } };
  const save = (key, on) => { try { localStorage.setItem(key, on ? '1' : '0'); } catch (_) {} };
  let enabled = read('kModoTV'), touch = read('kTVTactil'), panel = null;
  // El marco ajusta el diseño antes de dibujar, sin reescalar el lienzo.
  // Hasta un 6 % por borde. Una preferencia dañada no puede ocultar el menú.
  const fit = (full, size) => ({ full: full === true,
    size: Number.isInteger(size) ? Math.max(88, Math.min(100, size)) : 100 });
  let saved = fit(false, 100), draft = null;
  try {
    const data = JSON.parse(localStorage.getItem('kTVMarco'));
    if (data) saved = fit(data.full, data.size);
  } catch (_) {}
  const frameOn = () => enabled || !!draft;
  const format = p => (p.full ? 'Pantalla' : '16:9') + ' · ' + p.size + ' %';
  const pads = () => {
    try { return Array.from(navigator.getGamepads?.() || []).filter(p => p && p.connected !== false).slice(0, 4); }
    catch (_) { return []; }
  };
  const icon = '<svg viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7 20H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-2"/><path d="m16 15 8 10H8Z" fill="currentColor"/></svg>';
  const controller = '<svg viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M11 4h18q6 0 8 13t-11 1H14Q1 30 3 17T11 4Z"/><path d="M9 11h6m-3-3v6m14-2h.1m4-3h.1"/></svg>';
  const screen = `<div class="ktv-land" aria-hidden="true"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
    <circle cx="222" cy="66" r="55" fill="#ffe59a" opacity=".19"/><circle cx="222" cy="66" r="41" fill="#fff4be"/>
    <path fill="#ffc695" d="M0 81h45l8-4h41l10 4h31v3H0zm190-5h96l6-4h28v8H190z"/>
    <path fill="#7460aa" d="M0 112Q65 101 110 50l23 1q43 50 113 66H0Z"/><path fill="#fff1d8" d="m85 75 25-25 23 1 25 25-18-8 1 10-16-14-8 10-4-6-15 13 5-12Z"/>
    <path fill="#453c81" d="M0 87q16-2 36 7 34 18 74 17l51-8q22-3 35 4 34 13 66-6t58-9v37H0Z"/>
    <path fill="#405ca7" d="M0 121h320v59H0z"/><path stroke="#ffc274" stroke-width="3" stroke-linecap="round" d="M173 123h101m-79 6h66m-27 6h13m-46 0h23m-17 6h34m-24 6h11"/>
    <path fill="#202252" d="M0 111q34 0 58 10l35 4-49 5-44 1zm320-1q-36-1-48 16l-15 3 63 4Z"/>
    <path fill="#161837" d="M0 142q58-8 93 6t80 12l-24 20H0zm320-3q-34 5-51 13l-110 25v3h161Z"/>
    <path stroke="#bd3744" stroke-width="7" d="m58 95-4 58m53-58 4 58M40 108h84M49 94h68"/><path stroke="#261940" stroke-width="6" d="M32 87q48 9 100 0M46 153h16m41 0h16"/>
    <path stroke="#ffb659" stroke-width="2" d="M44 106h76M51 94h62"/><path fill="#ffe890" d="M56 116h5v8h-5zm48 0h5v8h-5z"/>
  </svg></div>`;
  const sync = () => {
    const list = pads();
    root.classList.toggle('ktv-on', frameOn());
    const view = draft || saved;
    root.classList.toggle('ktv-full', frameOn() && view.full);
    if (frameOn() && view.size !== 100) root.style.setProperty('--tv-scale', String(view.size / 100));
    else root.style.removeProperty('--tv-scale');
    root.classList.toggle('ktv-pad', enabled && !touch && !!list.length);
    document.querySelectorAll('.ktv-open').forEach(b => {
      if (b.getAttribute('aria-pressed') === String(enabled)) return;
      b.setAttribute('aria-pressed', String(enabled));
      b.innerHTML = icon + '<span>' + (enabled ? 'TV activa' : 'Modo TV') + '</span>';
    });
    if (!panel) return;
    const row = panel.querySelector('.ktv-ports');
    const signature = list.map(G.GP.famOf).join(',');
    if (row.dataset.signature === signature) return;
    row.dataset.signature = signature;
    row.innerHTML = Array.from({length:4}, (_, i) => {
      const family = list[i] && G.GP.famOf(list[i]);
      return `<div class="${family ? 'on' : ''}"><b>J${i+1}</b>${controller}<span>${family ? G.GP.familyName[family] : 'Libre'}</span></div>`;
    }).join('');
    panel.querySelector('.ktv-tip').textContent = !list.length ? 'Pulsa un botón de cada mando para conectarlo.' :
      list.length === 4 ? 'Cuatro mandos listos para Fiesta.' : 'En Fiesta, los demás pueden jugar con la pantalla.';
  };
  const open = opener => {
    if (panel) return;
    const el = panel = document.createElement('div');
    el.className = 'ktv-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'ktv-title');
    el.innerHTML = `<section class="ktv-panel">
      <button class="ktv-close" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14m0-14L5 19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/></svg></button>
      <div class="ktv-head">${screen}<div><h2 id="ktv-title">Modo TV</h2>
      <p>Gira el dispositivo en horizontal. En el Centro de control, elige <b>Duplicar pantalla</b> y tu Apple TV, o conecta un cable HDMI.</p>
      <p>Enlaza los mandos al iPad o iPhone por Bluetooth.</p></div></div>
      <div class="ktv-ports" aria-live="polite"></div><p class="ktv-tip"></p>
      <button class="ktv-touch" role="switch" aria-checked="${touch}">Mantener los botones táctiles con mando<i></i></button>
      <div class="ktv-actions">
        <button class="ktv-fit"><svg viewBox="0 0 32 26" aria-hidden="true"><path d="M10 2H2v7m20-7h8v7M2 17v7h8m12 0h8v-7M8 8h16v10H8z"/></svg><span>Ajustar imagen<small>${format(saved)}</small></span></button>
        <button class="ktv-main btn">${enabled ? 'Desactivar modo TV' : 'Activar modo TV'}</button>
      </div>
    </section>
    <section class="ktv-check" hidden>
      ${screen}
      <div class="ktv-border" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="ktv-guide">
        <h2 id="ktv-tune">Ajustar imagen</h2>
        <p class="ktv-side">Reduce el tamaño hasta ver las cuatro esquinas doradas en la tele.</p>
        <p class="ktv-up">Gira el dispositivo en horizontal para ver las cuatro esquinas.</p>
      </div>
      <div class="ktv-adjust">
        <div class="ktv-modes" role="group" aria-label="Proporción">
          <button data-fit="wide">TV 16:9</button>
          <button data-fit="full">Usar pantalla</button>
        </div>
        <p id="ktv-about"></p>
        <div class="ktv-scale">
          <button data-fit="minus" aria-label="Reducir tamaño">−</button>
          <div><output aria-live="polite"></output><div class="ktv-meter" aria-hidden="true"></div></div>
          <button data-fit="plus" aria-label="Aumentar tamaño">+</button>
        </div>
        <div class="ktv-last">
          <button data-fit="cancel">Cancelar</button>
          <button data-fit="reset">Restablecer</button>
          <button data-fit="apply">${enabled ? 'Guardar' : 'Activar y guardar'}</button>
        </div>
      </div>
    </section>`;
    document.body.appendChild(el);
    sync();
    const main = el.querySelector('.ktv-main'), option = el.querySelector('.ktv-touch');
    const setup = el.querySelector('.ktv-panel'), tune = el.querySelector('.ktv-check');
    const start = el.querySelector('.ktv-fit'), cancel = tune.querySelector('[data-fit=cancel]');
    const focus = b => {
      b.focus({preventScroll:true});
      if (pads().length) G.GP.setFocus(b);
      else b.scrollIntoView({block:'nearest'});
    };
    const close = () => {
      removeEventListener('keydown', keys, true);
      el.remove(); panel = null;
      if (opener.isConnected) focus(opener);
    };
    const apply = on => {
      enabled = on; save('kModoTV', enabled);
      sync(); close();
      window.dispatchEvent(new Event('resize'));
      K.toast?.(enabled ? (innerWidth > innerHeight ? 'Modo TV · ' + format(saved) : 'Gira el dispositivo para ver el modo TV') : 'Modo TV desactivado');
    };
    const show = () => {
      sync();
      for (const b of tune.querySelectorAll('.ktv-modes button')) {
        b.setAttribute('aria-pressed', String((b.dataset.fit === 'full') === draft.full));
      }
      tune.querySelector('#ktv-about').textContent = draft.full
        ? 'El juego se adapta a tu pantalla. AirPlay puede añadir franjas en la TV.'
        : 'Formato panorámico de TV. Para aprovechar todo el móvil, elige Usar pantalla.';
      tune.querySelector('output').value = draft.size + ' %';
      tune.style.setProperty('--ktv-level', ((draft.size - 88) / 12 * 100) + '%');
      for (const b of tune.querySelectorAll('.ktv-scale button')) {
        b.classList.toggle('at-limit', draft.size === (b.dataset.fit === 'minus' ? 88 : 100));
      }
    };
    // Volver descarta el ensayo sin modificar la preferencia del dispositivo.
    const page = editing => {
      setup.hidden = editing;
      tune.hidden = !editing;
      el.classList.toggle('ktv-preview', editing);
      el.setAttribute('aria-labelledby', editing ? 'ktv-tune' : 'ktv-title');
      el.scrollTop = 0;
      if (editing) {
        draft = {...saved}; show();
        focus(tune.querySelector('[aria-pressed=true]'));
      } else {
        draft = null; sync(); focus(start);
      }
    };
    start.onclick = () => page(true);
    const adjust = delta => {
      draft = fit(draft.full, draft.size + delta); show();
    };
    tune.onclick = e => {
      switch (e.target.closest('button')?.dataset.fit) {
        case 'wide': draft.full = false; show(); break;
        case 'full': draft.full = true; show(); break;
        case 'minus': adjust(-1); break;
        case 'plus': adjust(1); break;
        case 'reset': draft = fit(false, 100); show(); break;
        case 'cancel': page(false); break;
        case 'apply':
          saved = draft; draft = null;
          try { localStorage.setItem('kTVMarco', JSON.stringify(saved)); } catch (_) {}
          apply(true); break;
      }
    };
    const keys = e => {
      const k = e.key;
      if (k === 'Escape') { e.preventDefault(); if (!e.repeat) (draft ? cancel.click() : close()); }
      else if (draft && ['+', '=', '-'].includes(k)) { e.preventDefault(); adjust(k === '-' ? -1 : 1); }
      else if (k === 'Tab' || k.startsWith('Arrow')) {
        e.preventDefault();
        const controls = [...(draft ? tune : setup).querySelectorAll('button')];
        if (k === 'Tab') {
          const i = controls.indexOf(document.activeElement);
          focus(controls[(i + (e.shiftKey ? -1 : 1) + controls.length) % controls.length]);
        } else {
          const gp = G.GP;
          if (!controls.includes(gp.focus()) && controls.includes(document.activeElement)) gp.setFocus(document.activeElement);
          gp.move(Number(k === 'ArrowRight') - Number(k === 'ArrowLeft'), Number(k === 'ArrowDown') - Number(k === 'ArrowUp'), controls);
          const next = gp.focus();
          if (controls.includes(next)) next.focus({preventScroll:true});
          if (!pads().length) gp.setFocus(null);
        }
      }
      e.stopPropagation();
    };
    addEventListener('keydown', keys, true);
    el.querySelector('.ktv-close').onclick = close;
    el.onclick = e => { if (!draft && e.target === el) close(); };
    option.onclick = () => {
      touch = !touch; save('kTVTactil', touch);
      option.setAttribute('aria-checked', String(touch));
      sync();
    };
    main.onclick = () => apply(!enabled);
    focus(main);
  };
  K.tv = {
    frame() { return frameOn() && innerWidth > innerHeight ? document.body.getBoundingClientRect() : null; },
    // Las capas sobre el juego usan el origen del marco. Los eventos del
    // puntero siguen en coordenadas de la ventana, sin esta conversión.
    rect(el, frame = this.frame()) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (!frame) return r;
      return { left: r.left - frame.left, top: r.top - frame.top,
        right: r.right - frame.left, bottom: r.bottom - frame.top,
        width: r.width, height: r.height };
    },
    get enabled() { return enabled; },
    get hidePads() { return enabled && !touch && innerWidth > innerHeight; },
    mount(host) {
      if (!host || host.querySelector('.ktv-open')) return;
      const b = document.createElement('button');
      b.className = 'ktv-open'; b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-label', 'Modo TV');
      b.onclick = () => open(b);
      host.appendChild(b); sync();
      if (enabled) document.getElementById('app').scrollTop = 0;
    }
  };
  addEventListener('kotodama-pad', sync);
  sync();
})();
