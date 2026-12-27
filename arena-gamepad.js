// arena-gamepad.js — batallas de la Arena con control de consola (pedido de Mario 2026-12-18: «que se pueda jugar con el control,
// cada poder se debe poner con algún botón del control»).
// Cada poder tiene su propio botón y lo lleva dibujado encima (mismo dibujo que en los minijuegos, gamepad-ayuda.js):
//   poderes 1-4 = A / B / X / Y (por posición: abajo, derecha, izquierda, arriba; ✕ ○ □ △ en PS5)
//   poder 5 = R (R1, RB) · poder 6 = L (L1, LB) · poder 7 = ZR (R2, RT) · poder 8 = ZL (L2, LT)
//   Golpe Final = ZL (L2, LT) o + (Options, Menu), solo + con 8 poderes
//   cambiar de criatura = cruceta (◀ ▶ ▲ ▼, una dirección por criatura)
//   reto del Golpe Final = A / B / X para la 1.ª, 2.ª y 3.ª respuesta
// Lo demás de la Arena (menús, «¿Rendirte?», resultados) sigue con el cuadro amarillo de gamepad.js.
// gamepad.js llama a G.GP_HOOK(gp, k) en cada cuadro; si devuelve true, el control queda tomado por la batalla.
(() => {
  const G = K.games = K.games || {};
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pressed = (b) => !!b && (b.pressed || b.value > .5);
  const visible = (el) => { if (!el || !document.body.contains(el)) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden'; };
  const onTop = (el) => { const r = el.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === el || el.contains(h)); };
  const MODAL = '.ar-ov:not(.bt), .modal, [role=dialog], #fzov, .kc-ov, .ar-quiz';
  const blocked = (bt, el) => { const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
    const h = document.elementFromPoint(x, y); if (!h || bt.contains(h)) return false;
    if (h.closest(MODAL)) return true;
    // algo de la batalla abierto después (overlay de la Arena) tapa todo: también cuenta como ventana
    const ov = h.closest('.ar-ov'); return !!ov && !ov.contains(bt); };
  const pads = () => (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);

  // botón físico (índice estándar) → qué poder toca
  const MOVE_BTN = [0, 1, 2, 3, 5, 4, 7, 6]; // A B X Y R L ZR ZL
  const finButton = sc => sc.moves.length === MOVE_BTN.length ? 9 : 6;
  const DIRS = ['L', 'R', 'U', 'D'], DIR_BTN = { L: 14, R: 15, U: 12, D: 13 };

  // ---------- dibujos de los gatillos (Switch / PS5 / Xbox), en la misma línea que el trío de gamepad-ayuda ----------
  const SH = { 4: ['L', 'L1', 'LB'], 5: ['R', 'R1', 'RB'], 6: ['ZL', 'L2', 'LT'], 7: ['ZR', 'R2', 'RT'], 9: ['+', 'OPT', 'MENU'] };
  const FONT = `font-family="'Arial Rounded MT Bold','Arial Black',system-ui,sans-serif" font-weight="900"`;
  const DEF = `<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bd"/><stop offset=".45" stop-color="#e4ab3c"/><stop offset="1" stop-color="#7c4c0f"/></linearGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6ccb8"/></linearGradient>
<linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#535a68"/><stop offset="1" stop-color="#14161c"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#8d93a0"/></linearGradient></defs>`;
  const pill = (x, w, t, big) => big
    ? `<rect x="${x}" y="9" width="${w}" height="32" rx="14" fill="#2a1506"/><rect x="${x}" y="6" width="${w}" height="32" rx="14" fill="url(#r)" stroke="#2a1506" stroke-width="2.2"/><rect x="${x + 4}" y="10" width="${w - 8}" height="24" rx="11" fill="url(#f)"/><text x="${x + w / 2}" y="${t.length > 1 ? 28.5 : 30}" text-anchor="middle" ${FONT} font-size="${t.length > 1 ? 17 : 21}" fill="#3a2410">${t}</text>`
    : `<rect x="${x}" y="11" width="${w}" height="26" rx="11" fill="#05060a"/><rect x="${x}" y="9" width="${w}" height="26" rx="11" fill="url(#d)" stroke="url(#s)" stroke-width="1.8"/><text x="${x + w / 2}" y="${t.length > 3 ? 26.5 : 27.5}" text-anchor="middle" ${FONT} font-size="${t.length > 3 ? 10.5 : 13}" fill="#e8ecf4">${t}</text>`;
  const shoulder = (j) => { const [n, p, x] = SH[j]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 50">${DEF}${pill(2, 46, n, 1)}${pill(52, 38, p)}${pill(93, 37, x)}</svg>`; };
  const url = (svg) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
  const C = {}; const img = (k, f) => C[k] || (C[k] = url(f()));
  // solo el botón del control conectado (antes salían Switch + PS5 + Xbox juntos y confundía: B de Switch = A de Xbox)
  const fam = () => { const S = G.FZ_GPSVG; return S && S.actFam ? S.actFam() : ''; };
  const shoulder1 = (j, f) => { const [n, p, x] = SH[j], t = f === 'gen' ? String(j + 1) : f === 'ns' ? n : f === 'ps' ? p : x; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 50">${DEF}${pill(3, 50, t, f === 'ns')}</svg>`; };
  const glyph = (j) => { const S = G.FZ_GPSVG; if (!S) return ''; const f = fam();
    if (f && S.one) return j <= 3 ? img('o' + f + j, () => S.one(j, f)) : img('h' + f + j, () => shoulder1(j, f));
    return j <= 3 ? img('t' + j, () => S.trio(j, false)) : img('s' + j, () => shoulder(j)); };
  const one = () => !!(fam() && G.FZ_GPSVG && G.FZ_GPSVG.one);
  const dglyph = (d) => { const S = G.FZ_GPSVG; return S ? img('d' + d, () => S.dpadSvg(d)) : ''; };

  // sello dentro del botón (los botones de poder tienen overflow oculto)
  const tag = (el, key, bg, cls) => { let t = el.querySelector(':scope > .agp'); if (t && t.dataset.k === key) return t; if (t) t.remove();
    t = document.createElement('span'); t.className = 'agp ' + cls; t.dataset.k = key; t.style.backgroundImage = bg; t.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.appendChild(t); el.classList.add('agp-has'); return t; };
  const untag = (keep) => $$('.agp').forEach(t => { if (!keep.has(t)) { const p = t.parentElement; t.remove(); if (p && !p.querySelector(':scope > .agp')) p.classList.remove('agp-has'); } });

  // ---------- qué hay en pantalla ----------
  const scene = () => {
    const bt = $('.ar-bt'); if (!bt || !visible(bt)) return null;
    const qz = $('.ar-quiz'); if (qz && visible(qz)) { const opts = $$('.ar-qo [data-q]', qz).filter(b => !b.disabled); return { kind: 'quiz', opts }; }
    const ctrl = $('#ctrl', bt); if (!ctrl) return null;
    const moves = $$('.ar-mb', ctrl).filter(visible), sws = $$('.ar-sw [data-sw]', ctrl).filter(visible), fin = $('[data-fin]', ctrl);
    // algo encima de la batalla (¿Rendirte?, «Pásale el aparato», resultados, evolución): eso lo maneja el cuadro amarillo
    // solo cuenta lo que de verdad es una ventana encima; capas de efectos, cortinillas o la manita del tutorial no apagan el control
    const probe = moves[0] || sws[0] || (fin && visible(fin) ? fin : null);
    if (probe ? !onTop(probe) && blocked(bt, probe) : blocked(bt, null)) return null;
    const wait = ctrl.classList.contains('wait') || bt.classList.contains('cine');
    return { kind: 'battle', ctrl, moves, sws, fin: fin && visible(fin) ? fin : null, wait };
  };

  // ---------- sellos ----------
  let lastT = 0, lastOn = false;
  addEventListener('kotodama-pad', () => { lastT = -Infinity; if (!fam()) untag(new Set()); });
  const paint = (sc) => { const keep = new Set();
    if (sc && sc.kind === 'battle') {
      sc.moves.forEach((b, q) => { const j = MOVE_BTN[q]; if (j == null) return; const o = one(); keep.add(tag(b, 'm' + j + (o ? fam() : ''), glyph(j), (j <= 3 ? 'agp-mv' : 'agp-mv agp-sh') + (o ? ' agp-one' : ''))); });
      sc.sws.forEach((b, q) => { const d = DIRS[q]; if (d) keep.add(tag(b, 'w' + d, dglyph(d), 'agp-sw')); });
      if (sc.fin) keep.add(tag(sc.fin, 'f' + finButton(sc) + fam(), glyph(finButton(sc)), 'agp-fin' + (one() ? ' agp-one' : '')));
    } else if (sc && sc.kind === 'quiz') sc.opts.slice(0, 3).forEach((b, q) => keep.add(tag(b, 'q' + q + fam(), glyph(q), 'agp-q' + (one() ? ' agp-one' : ''))));
    untag(keep); };

  // ---------- un control ----------
  const held = [];
  const flash = (b) => { b.classList.add('gp-hit'); setTimeout(() => b.classList.remove('gp-hit'), 160); };
  const tap = (b) => { if (!b || b.disabled || !document.body.contains(b)) return; flash(b); b.click(); };
  G.GP_HOOK = (gp, k) => {
    const sc = scene(); const now = performance.now();
    if (now - lastT > 250 || !sc !== !lastOn) { lastT = now; lastOn = !!sc; paint(sc); }
    const h = held[k] || (held[k] = {}), B = gp.buttons || [];
    const edge = (j) => { const p = pressed(B[j]), was = h[j]; h[j] = p; return p && !was; };
    // palanca como cruceta (empujón fuerte), para cambiar de criatura
    const ax = (gp.axes || [])[0] || 0, ay = (gp.axes || [])[1] || 0;
    const sd = Math.hypot(ax, ay) > .85 ? (Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 'L' : 'R') : (ay < 0 ? 'U' : 'D')) : null;
    const sEdge = sd && h.sd !== sd; h.sd = sd;
    const E = {}; for (let j = 0; j < 17; j++) E[j] = edge(j); // siempre se leen todos, para que nada quede «apretado» al cambiar de pantalla
    if (!sc) return false;
    if (sc.kind === 'quiz') { const o = sc.opts, qz = o[0] && o[0].closest('.ar-quiz');
      if (h.qEl !== qz) { h.qEl = qz; h.qi = null; }
      // cruceta o palanca: un cuadro amarillo recorre las respuestas y cualquier botón (A, B, X, Y, +) elige la marcada (Mario: «salieron los botones pero no funcionaron»)
      const dir = ['L', 'U'].some(d => E[DIR_BTN[d]] || (sEdge && sd === d)) ? -1 : ['R', 'D'].some(d => E[DIR_BTN[d]] || (sEdge && sd === d)) ? 1 : 0;
      if (dir && o.length) { h.qi = h.qi == null ? (dir > 0 ? 0 : o.length - 1) : Math.max(0, Math.min(o.length - 1, h.qi + dir)); o.forEach((b, q) => b.classList.toggle('gp-focus', q === h.qi)); if (K.sfx && K.sfx.tap) try { K.sfx.tap(); } catch (e) { } }
      const any = [0, 1, 2, 3, 9].some(j => E[j]);
      if (h.qi != null && o[h.qi]) { if (any) tap(o[h.qi]); }
      else { [0, 1, 2].forEach(q => { if (E[q] && o[q]) tap(o[q]); }); if (E[3] || E[9]) { h.qi = 0; o.forEach((b, q) => b.classList.toggle('gp-focus', q === 0)); } } /* Y / +: si el botón no tiene sello, aparece el cuadro para elegir con la cruceta */
      return true; }
    if (sc.wait) return true;
    MOVE_BTN.forEach((j, q) => { if (E[j] && sc.moves[q]) { const b = sc.moves[q]; if (b.disabled) { b.classList.add('agp-no'); setTimeout(() => b.classList.remove('agp-no'), 380); if (K.sfx && K.sfx.wrong) try { K.sfx.wrong(); } catch (e) { } } else tap(b); } });
    if (sc.fin && (E[finButton(sc)] || E[9])) tap(sc.fin);
    DIRS.forEach((d, q) => { if ((E[DIR_BTN[d]] || (sEdge && sd === d)) && sc.sws[q]) tap(sc.sws[q]); });
    return true;
  };
  // sin control: quitar los sellos
  setInterval(() => { if (!pads().length && document.querySelector('.agp')) untag(new Set()); }, 600);
})();
