// Controles de consola (PS5 DualSense, Xbox, Switch Pro/Joy-Con) por Bluetooth en un solo aparato.
// Cada control maneja a un jugador de la Fiesta: la palanca mueve su palanca en pantalla y los botones tocan sus botones.
// Fuera de los minijuegos (menús, tablero, selección de personaje) la cruceta/palanca mueve un cuadro amarillo y el botón de abajo lo toca.
(() => {
  const G = K.games = K.games || {};
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const S = () => G._fz && G._fz();
  const st = []; // estado de cada control: {held:{}, stick:{el, on, id}, act:{btn:el}, nav:t}
  let raf = 0, focus = null, lastNav = 0;
  const RAF = (f) => (window.kPause ? kPause.raf : requestAnimationFrame)(f); // sigue andando aunque el juego esté en pausa (pausa.js)
  // botones estándar: 0 abajo (✕ en PS5, B en Switch), 1 derecha, 2 izquierda, 3 arriba, 4/5 L1/R1, 6/7 L2/R2, 9 Options/+, 12-15 cruceta
  const pressed = (b) => !!b && (b.pressed || b.value > .5);
  const toast = (t) => { if (window.K && K.toast) K.toast(t, 2600); };
  const visible = (el) => { if (!el || !document.body.contains(el)) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]'); };
  const ptr = (el, ty, x, y, id) => el.dispatchEvent(new PointerEvent(ty, { bubbles: true, cancelable: true, composed: true, pointerId: id, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: ty === 'pointerup' || ty === 'pointercancel' ? 0 : 1 }));
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };

  // jugadores de este aparato (los que juegan con su propio iPhone no cuentan)
  const locals = (s) => s ? s.pl.map((p, i) => i).filter(i => s.pl[i].kind === 'human' && !s.pl[i].dev) : [];
  // Safari compacta la lista al desconectar un mando. La plaza se asigna
  // al índice físico, no al lugar que ocupa en la lista de este fotograma.
  const plazas = new WeakMap();
  const seatOf = k => plazas.get(S())?.orden[k] ?? k;
  const playerOf = k => locals(S())[seatOf(k)] ?? null;
  const routeTV = gps => {
    const s = S();
    if (!s) return;
    const prev = plazas.get(s) || { indices: [], orden: [], libres: new Map() };
    if (gps.length === prev.indices.length && gps.every((g,k) => g.index === prev.indices[k])) return;
    const indices = gps.map(g => g.index), libres = prev.libres;
    const orden = indices.map(id => prev.orden[prev.indices.indexOf(id)] ?? -1);
    const perdidas = [];
    prev.indices.forEach((id,k) => {
      if (indices.includes(id)) return;
      libres.set(id, prev.orden[k]);
      if (locals(s)[prev.orden[k]] != null) perdidas.push(prev.orden[k]);
    });
    // Reservar primero las reconexiones conocidas, luego los mandos de recambio.
    indices.forEach((id,k) => {
      if (orden[k] < 0 && libres.has(id) && !orden.includes(libres.get(id))) orden[k] = libres.get(id);
    });
    for (let k = 0; k < orden.length; k++) if (orden[k] < 0) {
      let plaza = 0;
      while (orden.includes(plaza)) plaza++;
      orden[k] = plaza;
    }
    for (const [id, plaza] of libres) if (orden.includes(plaza)) libres.delete(id);
    plazas.set(s, { indices, orden, libres });
    if (s.st?.dead || s.pl.some(p => p.dev) || G.FZ_NET?.code?.()) return;
    const faltan = [...libres.values()].filter(j => locals(s)[j] != null);
    if (perdidas.length && faltan.length && !G.FZ_MANDO?.busy() && !window.kPause?.paused) G.FZ_MANDO?.pause();
    const panel = document.querySelector('#kmdpz');
    if (!panel) return;
    G.FZ_MANDO?.sincronizar?.();
    const texto = faltan.length ? 'Sin mando · ' + faltan.map(j => 'J' + (j + 1)).join(' y ') + '. Reconecta o sigue con la pantalla.' : 'Mandos listos. Cada jugador conserva su plaza.';
    const aviso = document.createElement('div');
    aviso.className = 'gp-reconectar';
    aviso.setAttribute('role', 'status');
    aviso.textContent = texto;
    panel._avisoMando = aviso;
    mostrarAviso();
  };
  const mostrarAviso = () => {
    const menu = document.querySelector('#kmdpz');
    if (!menu?._avisoMando) return;
    menu.querySelector('.gp-reconectar')?.remove();
    menu.querySelector('h2')?.after(menu._avisoMando);
  };

  // palancas y botones en pantalla de ese jugador (misma regla que el modo «cada quien en su aparato»)
  const padsOf = (i,p) => {
    const src = G._fzImg && G._fzImg(p.c), col = G._fzCOLS && G._fzCOLS[i]; const out = [];
    $$('#fzov .fz-pads > *').forEach(el => { if (!visible(el)) return; const color = (el.firstElementChild?.style.getPropertyValue('--c') || el.style.getPropertyValue('--c')).trim();
      // Si dos personas usan el mismo retrato, manda el color de su plaza.
      if (color && G._fzCOLS?.includes(color)) { if (color === col) out.push(el); return; }
      const im = $$('img:not(.fz-gl)', el); /* los símbolos dibujados (fiesta-glifos) no son la cara del jugador */ if (im.some(x => x.getAttribute('src') === src) || (!im.length && [el, el.firstElementChild].some(x => x && (x.style.getPropertyValue('--c') || '').trim() === col))) out.push(el); });
    return out; };
  const ARW = { L: /[◀⬅←◁]/, R: /[▶➡→▷]/, U: /[▲⬆↑🔼]/, D: /[▼⬇↓🔽]/ };
  // dentro de los minijuegos las flechas ◀▶▲▼ se cambian por dibujos (fiesta-glifos.js): también se reconocen por su dibujo
  const GLD = { L: 'left', R: 'right', U: 'up', D: 'down' };
  const dirOf = (b) => { if (b.matches('.fz-jmp, .fz-jump, .fz-spush, .fz-sdodge')) return null; /* saltar ⤴ va con A, no con la cruceta */ const t = b.textContent.trim(); if (t === '−' || t === '-') return 'L'; if (t === '+') return 'R'; /* Cuenta Hanabi: − + */ if (t.length <= 3) { const d = Object.keys(ARW).find(k => ARW[k].test(t)); if (d) return d; }
    if (t.length > 2 || !G.FZ_GLYPH) return null; const ims = $$('img', b); if (ims.length !== 1) return null; const src = ims[0].getAttribute('src'); return Object.keys(GLD).find(k => G.FZ_GLYPH(GLD[k]) === src) || null; };
  // ---------- el botón del control que está en el MISMO LUGAR que el botón en pantalla (Mario 2026-12-20) ----------
  // «En el que se le pega al oni y hay 3 ventanas: izquierda Y, centro B, derecha A. Debe seguir esa lógica siempre.»
  // Lugar de cada índice estándar según la consola: en el iPad el Switch llega POR LETRA (0 = A derecha, 1 = B abajo, 2 = X arriba, 3 = Y izquierda);
  // PS5 y Xbox llegan por posición (0 abajo ✕/A, 1 derecha ○/B, 2 izquierda □/X, 3 arriba △/Y).
  const POS = { ns: ['R', 'D', 'U', 'L'], ps: ['D', 'R', 'L', 'U'], xb: ['D', 'R', 'L', 'U'], gen: ['D', 'R', 'L', 'U'] };
  const posOf = (gp, j) => (POS[famOf(gp)] || POS.xb)[j];
  // Centro del botón en el grupo del jugador.
  const lc = (el) => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let p = el; p; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; } return [x, y]; };
  // lugar de cada botón: '*' = uno solo (cualquier botón lo toca); en fila = Y B A (2: Y A); en columna = X B; rombo o rejilla 2×2 = por su lado
  const slots = (bs) => { const n = bs.length; if (!n) return []; if (n === 1) return ['*']; if (n > 4) return null;
    const P = bs.map(lc), xs = P.map(p => p[0]), ys = P.map(p => p[1]), sx = Math.max(...xs) - Math.min(...xs), sy = Math.max(...ys) - Math.min(...ys);
    const hh = Math.max(12, ...bs.map(b => b.offsetHeight * .4)), ww = Math.max(12, ...bs.map(b => b.offsetWidth * .4));
    const put = (ax, L) => { const out = []; bs.map((b, q) => q).sort((p, q) => P[p][ax] - P[q][ax]).forEach((q, r) => { out[q] = L[r]; }); return out; };
    if (sy < hh) return put(0, n === 2 ? ['L', 'R'] : n === 3 ? ['L', 'D', 'R'] : ['L', 'D', 'U', 'R']);
    if (sx < ww) return put(1, n === 2 ? ['U', 'D'] : n === 3 ? ['U', 'R', 'D'] : ['U', 'L', 'R', 'D']);
    // rombo / rejilla: el ángulo desde el centro decide (en 2×2: arriba-izq. = izquierda, arriba-der. = arriba, abajo-der. = derecha, abajo-izq. = abajo)
    const cx = xs.reduce((a, b) => a + b) / n, cy = ys.reduce((a, b) => a + b) / n, DEG = { R: 0, D: 90, L: 180, U: -90 };
    const ang = P.map(([x, y]) => Math.atan2((y - cy) / (sy || 1), (x - cx) / (sx || 1)) * 180 / Math.PI - 8), da = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
    let best = null, bc = 1e9; const perm = (pre, rest) => { if (pre.length === n) { const c = pre.reduce((s, k, q) => s + da(ang[q], DEG[k]), 0); if (c < bc) { bc = c; best = pre.slice(); } return; } rest.forEach((k, r) => perm(pre.concat(k), rest.filter((_, w) => w !== r))); };
    perm([], ['L', 'D', 'R', 'U']); return best; };
  // qué botón en pantalla toca el botón físico j (0-3) de este control
  const btnFor = (T, gp, j) => { if (!T.pos) return T.btns[j] || null; if (T.pos[0] === '*') return T.btns[0]; const q = T.pos.indexOf(posOf(gp, j)); return q >= 0 ? T.btns[q] : null; };
  const targetsOf = (i) => {
    // Una última lectura al cambiar de pantalla puede llegar tras leave().
    const p = S()?.pl?.[i];
    if (!p) return { stick:null, btns:[], arw:{}, pos:null, controls:[] };
    const els = padsOf(i,p).map(el => el.classList.contains('fz-ew') && el.firstElementChild ? el.firstElementChild : el); let stick = null; const btns = [], arw = {};
    els.forEach(el => { const sk = el.matches('.stick') ? el : el.querySelector('.stick'); if (sk && !stick) stick = sk; const bs = $$('button', el).filter(b => !b.disabled && visible(b)); bs.forEach(b => { const d = dirOf(b); if (d && !arw[d]) arw[d] = b; else { btns.push(b); if (b.dataset.d && !arw[b.dataset.d]) arw[b.dataset.d] = b; } }); /* data-d: botón de cara que también va con la cruceta (Farolitos Gemelos) */ if (!bs.length && !sk) btns.push(el); });
    // premios de un jugador (fiesta-minis-premio.js): sus flechas ◀▶▲▼ van en .fzp-box, sin dueño; la cruceta las toca directo
    if (!els.length) $$('#fzov .fzp-box').forEach(bx => { if (!visible(bx)) return; const bs = $$('button', bx).filter(b => !b.disabled && visible(b)); if (!bs.some(dirOf)) return; bs.forEach(b => { const d = dirOf(b); if (d && !arw[d]) arw[d] = b; else btns.push(b); }); });
    // 3 en fila que no son ◀ ⤴ ▶: los tres son opciones (¡Fuera, Oni!, ¿Dónde está Tanuki?), aunque alguno lleve flecha
    if (els.length === 1 && !stick) { const row = $$('button', els[0]).filter(b => !b.disabled && visible(b)); const tops = row.map(b => b.offsetTop);
      // ◀ ⤴ ▶ (Galope Loco) no son 3 opciones: ◀▶ van con la palanca/cruceta y L/R, y el del centro con A
      // (¡Fuera, Oni! también dibuja ◀ ● ▶, pero son 3 ventanas: solo es «Galope» si el del centro es un botón de saltar)
      const lr = !!arw.L && !!arw.R && row.includes(arw.L) && row.includes(arw.R) && row[1].matches('.fz-jmp, .fz-jump');
      if (row.length === 3 && !lr && Math.max(...tops) - Math.min(...tops) < 12) { Object.keys(arw).forEach(d => { if (row.includes(arw[d])) delete arw[d]; }); btns.length = 0; btns.push(...row); } }
    // cada botón en pantalla va con el botón del control que está en el mismo lugar (izquierda = Y, abajo/centro = B, derecha = A, arriba = X en Switch)
    const pos = els.length===1 && els[0].classList.contains('fq-rueda') && btns.length===4
      ? ['L','U','R','D'] : els.length ? slots(btns) : null;
    // «¿Listo?» antes de cada minijuego
    if (!els.length && G._fzImg) { const src = G._fzImg(p.c); $$('.fz-mi .fz-ctl > div').forEach(d => { if ($$('img', d).some(x => x.getAttribute('src') === src)) { const b = d.querySelector('[data-rd]'); if (b) btns.push(b); } }); }
    return { stick, btns, arw, pos, controls: els }; };

  // ---------- cuadro de enfoque para menús y tablero ----------
  const SEL = 'button:not([disabled]), a[href], .fz-card, [data-sl], [data-tab], [data-u], .fz-hb';
  // Reservas del tablero y salidas que tienen su propio atajo.
  const SKIP = '#kmdpzb, .pz-x, .fz-cs-x, .fz-say2, #fzrc, #fztx, #fzsx, #fzbk, #fzcx, #fzcok, #bk, #out, #ftb, .fz-cs-who, .fz-cs-lv, .fz-cs-chip, .fz-test-c, [data-ft], [data-r]:not(.fz-el-rc), .fz-hskip';
  // capas que tapan lo de atrás: lo que queda fuera de la pantalla solo cuenta si es de la misma capa que se ve ahora
  const LAYER = '.vt-gift, .vt-rev, .vt-pjv, .vt, .lg-ov, .kd-sheet, .fz-cs, #fzov, .ar-ov, .kx-title, .kt, .modal, [role=dialog], #chov, #dmov, #ldov, #fzctl, .kc-ov, .gs-ov, .ov, .kr, .rj-root, .pm-root';  /* .rj-root (pausa y menús del RPG) y .pm-root (tienda, encargos y diálogos del RPG): sin esto el cuadro amarillo se iba al «¿Quién va a jugar hoy?» de atrás (Mario: «en pausa no puedo desplazarme con el control») */ /* .gs-ov («Partida interrumpida» al abrir), .ov (avisos) y .kr (foto de recuerdo) tapan lo de abajo: sin esto la A entraba con el jugador de atrás */
  const topLayer = () => { const h = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return h ? h.closest(LAYER) : null; };
  // fuera de la pantalla (abajo de la Arena, de la Colección…): se puede llegar bajando, y la pantalla se desplaza sola
  const offscreen = (r, frame = K.tv?.frame()) => {
    return r.bottom < (frame?.top || 0) + 2 || r.top > (frame?.bottom || innerHeight) - 2 ||
      r.right < (frame?.left || 0) + 2 || r.left > (frame?.right || innerWidth) - 2;
  };
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflowY === 'hidden' && cs.overflowX === 'hidden') { const r = el.getBoundingClientRect(), q = p.getBoundingClientRect(); if (r.bottom < q.top || r.top > q.bottom || r.right < q.left || r.left > q.right) return true; } } return false; };
  const reachable = () => { let top;
    const frame = K.tv?.frame() || null;
    const sheet = document.querySelector('.kd-sheet');
    // La sala es desplazable. Las tarjetas fuera del recorte siguen siendo elegibles.
    const sala = document.querySelector('.fz-testov .fz-test');
    if (!sheet && sala && topLayer() === sala) return $$('button:not(:disabled):not(#fztx)', sala).filter(visible);
    const taller = document.querySelector('.k-vestir .modal');
    if (!sheet && taller && topLayer() === taller) return $$('button:not(:disabled)', taller).filter(visible);
    return $$(SEL).filter(el => {
      if (sheet && !sheet.contains(el)) return false;
      if (el.closest('[inert]') || el.matches('.kh-art, [aria-disabled="true"]')) return false;
      if (el.closest('.fz-el')) {
        if (top === undefined) top = topLayer();
        if (el.closest(LAYER) !== top) return false;
        if (el.matches('.fz-el-th, .fz-el-rc, [data-hc], [data-vl]')) return visible(el);
      } /* listas de «Elige el tablero» y rondas: también los que están fuera de la lista visible (Mario: no bajaba a otros mapas); reveal() desplaza la lista */ if (!visible(el) || el.closest('.fz-pads') || (el.matches(SKIP) && !(el.id === 'bk' && el.closest('.ar-ov')))) return false; /* en la Arena (Colección, Kotodex…) «Volver» sí se elige: es la única salida */ const [x, y, r] = mid(el);
    if (offscreen(r, frame) || x < (frame?.left || 0) + 1 || y < (frame?.top || 0) + 1 || x > (frame?.right || innerWidth) - 1 || y > (frame?.bottom || innerHeight) - 1) { /* medio fuera: su centro no se puede probar */ if (top === undefined) top = topLayer(); return el.closest(LAYER) === top && !(top && top.id === 'fzov') && !fixedEl(el) && !clipped(el); }
    const h = document.elementFromPoint(x, y); if (!h) return false; if (h === el || el.contains(h) || h.contains(el)) return true;
    /* tapado solo por la barra fija de arriba o el botón Inicio: al llegar ahí la pantalla se desplaza */
    if (top === undefined) top = topLayer(); return !el.closest('#fzov') && fixedEl(h) && !fixedEl(el) && el.closest(LAYER) === top; }); };
  // botones fijos en la pantalla (Inicio abajo a la izquierda): no le ganan a lo que sigue al bajar
  const fixedEl = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'sticky') return !p.matches(LAYER); } return false; };
  // lo principal de la pantalla: dado / golpe, diálogo del Tanuki, «¡A jugar!», «Seguir», etc.
  const MAIN = ['.ktv-main', '.lg-cer #lgOk', '.lg-ov .lg-get', '.fz-test [data-ft].on', '.pm-opt.a', '.rj-ok', '.rj-big', '#gsgo', '.fzb-go', '.kc-go', '.fz-roll.fz-hit', '.fz-hb', '.fz-el-rc.on', '.fz-el-th.on', '#go', '#ok', '#yes', '#si', '.fz-peekbk', '.pl.gp-last', '.pl', '.kh-g.on', '.kh-go', '.kx-cart.on', '.kx-big.hot', '.kx-big', '.btn:not(.ghost)']; /* «¿Quién va a jugar hoy?»: A entra con el último jugador (Mario), no «Enlazar este aparato» */
  const primary = () => { const all = reachable(); const cur = window.K && K.state && K.state.current; all.forEach(b => { if (b.classList.contains('pl')) b.classList.toggle('gp-last', b.dataset.who === cur); }); for (const q of MAIN) { const el = all.find(b => b.matches(q)); if (el) return el; } return null; };
  // dentro de la selección (.fz-cs, overflow oculto) scrollIntoView corre toda la pantalla: ahí solo se desplaza la lista que lo contiene
  const reveal = (el) => { if (!el.closest('.fz-cs')) { const r = el.getBoundingClientRect(), frame = K.tv?.frame(), far = !el.closest('#fzov') && (r.top < (frame?.top || 0) + 70 || r.bottom > (frame?.bottom || innerHeight) - 70); /* al bajar por una pantalla larga se centra, para ver lo que sigue */ try { el.scrollIntoView({ block: far ? 'center' : 'nearest', inline: 'nearest' }); } catch (e) { } return; }
    for (let p = el.parentElement; p && !p.classList.contains('fz-cs'); p = p.parentElement) { const cs = getComputedStyle(p); if (!/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) continue; const r = el.getBoundingClientRect(), q = p.getBoundingClientRect();
      if (r.top < q.top) p.scrollTop -= q.top - r.top + 8; else if (r.bottom > q.bottom) p.scrollTop += r.bottom - q.bottom + 8; if (r.left < q.left) p.scrollLeft -= q.left - r.left + 8; else if (r.right > q.right) p.scrollLeft += r.right - q.right + 8; return; } };
  const scrollerOf = (el) => { for (let p = el && el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 4) return p; } return null; };
  const setFocus = (el) => { if (focus) focus.classList.remove('gp-focus'); focus = el; if (el) {
      el.classList.add('gp-focus');
      // Inicio conserva el último juego para el teclado y el regreso al carrusel.
      if (el.matches('.kh-g,.kh-go')) {
        const items = $$('.kh-go,.kh-g', el.closest('.kx-hub'));
        items.forEach(item => item.classList.toggle('on', item === el));
        try { sessionStorage.kxAt = items.indexOf(el); if (el.matches('.kh-g')) sessionStorage.kxG = sessionStorage.kxAt; } catch (e) { }
      }
      reveal(el);
    } };
  // Las tarjetas crecen al elegirlas. Su orden en la lista y en la rejilla
  // no cambia durante el rebote, incluso cuando hay que desplazar la pantalla.
  const setupMove = (panel, dx, dy, all) => {
    const group = sel => all.filter(b => panel.contains(b) && b.matches(sel));
    const maps = group('.fz-el-th'), rounds = group('.fz-el-rc');
    const go = group('.fz-el-go')[0];
    const select = el => {
      if (!el) return;
      setFocus(el);
      if (el.matches('.fz-el-th,.fz-el-rc') && !el.classList.contains('on')) el.click();
    };
    const current = arr => arr.find(b => b.classList.contains('on')) || arr[0];
    if (maps.length) {
      if (focus === go) return select(current(maps));
      const horizontal = getComputedStyle(maps[0].parentElement).flexDirection === 'row';
      const delta = horizontal ? dx : dy;
      if (delta) return select(maps[maps.indexOf(focus) + delta]);
      if (horizontal ? dy > 0 : dx < 0) select(go);
      return;
    }
    if (!rounds.length) return;
    const cols = getComputedStyle(rounds[0].parentElement).gridTemplateColumns.split(' ').length;
    const lines = [];
    for (let i = 0; i < rounds.length; i += cols) lines.push(rounds.slice(i, i + cols));
    const hc = group('[data-hc]'), voices = group('[data-vl]');
    if (hc.length) lines.push(hc);
    if (voices.length) lines.push(voices);
    if (go) lines.push([go]);
    const row = lines.findIndex(line => line.includes(focus));
    if (row < 0) return select(current(rounds));
    const col = lines[row].indexOf(focus);
    if (dx) return select(lines[row][col + dx]);
    const dest = lines[row + dy];
    if (!dest) return;
    const inGrid = rounds.includes(focus) && rounds.includes(dest[0]);
    select(inGrid ? dest[col] : current(dest));
  };
  const move = (dx, dy, pool) => { const all = pool || reachable(); if (!all.length) return setFocus(null); if (!focus || !all.includes(focus)) {
      const first = primary();
      setFocus(all.includes(first) ? first : all[0]);
      if (!focus.closest('.fz-el')) return;
    }
    const panel = focus.closest('.fz-el');
    if (panel && !pool) return setupMove(panel, dx, dy, all);
    // El botón Volver está fijo, aunque por debajo aún haya trajes.
    // Saltar las filas bloqueadas y conservar columna tras el desplazamiento.
    if (!pool && focus.closest('.k-vestir')) {
      const prendas = all.filter(el => el.hasAttribute('data-prenda'));
      const i = prendas.indexOf(focus);
      if (i < 0) return dy < 0 && setFocus(prendas[prendas.length - 1]);
      if (dx) return setFocus(prendas[i + dx] || focus);
      if (!dy) return;
      const cols = getComputedStyle(focus.parentElement).gridTemplateColumns.split(' ').length;
      const row = b => Math.floor(+b.dataset.prenda / cols);
      const next = (dy > 0 ? prendas : prendas.slice().reverse()).find(b => dy * (row(b) - row(focus)) > 0);
      if (!next) return dy > 0 && setFocus(all.find(el => el.id === 'bk'));
      const same = prendas.find(b => row(b) === row(next) && b.dataset.prenda % cols === focus.dataset.prenda % cols);
      return setFocus(same || next);
    }
    if (focus.closest('.fz-test')) {
      const tabs = all.filter(el => el.hasAttribute('data-ft'));
      const cards = all.filter(el => el.hasAttribute('data-tk'));
      const dice = all.find(el => el.id === 'fz-surprise');
      const current = tabs.find(el => el.classList.contains('on'));
      const first = cards[0] || all.find(el => el.closest('.fz-empty'));
      if (focus === dice) return setFocus(current);
      if (tabs.includes(focus)) {
        const next = dy > 0 ? first : dy < 0 ? dice : tabs[tabs.indexOf(focus) + dx];
        return setFocus(next || focus);
      }
      if (!cards.length) return setFocus(current);
      const i = cards.indexOf(focus);
      const cols = getComputedStyle(focus.parentElement).gridTemplateColumns.split(' ').length;
      if (dy < 0 && i < cols) return setFocus(current);
      const j = i + dx + dy * cols;
      if (j >= 0 && j < cards.length) return setFocus(cards[j]);
      return;
    }
    // El alto de las carátulas depende de su texto y no debe cambiar el orden.
    if (focus.matches('.kh-g') && dx) {
      const games = all.filter(el => el.matches('.kh-g'));
      return setFocus(games[games.indexOf(focus) + dx] || focus);
    }
    if (focus.matches('.kh-go') && dy > 0) {
      const games = all.filter(el => el.matches('.kh-g'));
      let index = 0;
      try { index = Number(sessionStorage.kxG) - 1; } catch (e) { }
      if (games.length) return setFocus(games[index] || games[0]);
    }
    const [fx, fy] = mid(focus); let best = null, bd = 1e9;
    // fuera de la Fiesta (Arena, Colección, menús largos): se mide de borde a borde, para ir fila por fila al bajar y no saltarse nada
    const rows = !focus.closest('#fzov'), fr = focus.getBoundingClientRect(), fF = fixedEl(focus);
    const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);
    all.forEach(el => { if (el === focus) return; const [x, y, r] = mid(el), vx = x - fx, vy = y - fy, along = vx * dx + vy * dy; if (along <= 4) return; let d;
      if (rows) { const ed = dy ? (dy > 0 ? r.top - fr.bottom : fr.top - r.bottom) : (dx > 0 ? r.left - fr.right : fr.left - r.right), sg = dy ? gap(fr.left, fr.right, r.left, r.right) : gap(fr.top, fr.bottom, r.top, r.bottom);
        d = Math.max(0, ed) + sg * 1.5 + Math.abs(dy ? vx : vy) * .35 + along * .05; }
      else d = along + Math.abs(vx * dy - vy * dx) * 2.2;
      if (rows && fixedEl(el) && !fF) d += 1e6; /* Inicio y la barra de arriba: solo si no hay nada más en esa dirección */
      if (d < bd) { bd = d; best = el; } });
    // nada más abajo/arriba (o solo Inicio / la barra fija): si la pantalla todavía se puede desplazar, se desplaza (Mario: «debo poder ir bajando»)
    if (rows && dy && (!best || (fixedEl(best) && !fF))) { const sc = scrollerOf(focus) || document.scrollingElement || document.documentElement;
      const room = dy > 0 ? sc.scrollHeight - sc.clientHeight - sc.scrollTop : sc.scrollTop;
      if (room > 6) { const v = dy * Math.min(room, innerHeight * .45); try { sc.scrollBy({ top: v, behavior: 'smooth' }); } catch (e) { sc.scrollTop += v; } return; } }
    if (best) { setFocus(best); if (best.matches('.fz-el-rc, .fz-el-th') && !best.classList.contains('on')) best.click(); } };
  // El turno de la previa puede tener otro orden que el tablero (duelos y equipos).
  // Usar la plaza, no el retrato, que puede repetirse entre dos jugadores.
  const introReady = (mi, i) => {
    const player = S()?.pl[i], k = G.FZ_CURPL?.indexOf(player) ?? -1;
    if (k >= 0) return mi.querySelector(`[data-rd="${k}"]`);
    if (!player || !G._fzImg) return null;
    const src = G._fzImg(player.c);
    const row = $$('.fz-ctl > div', mi).find(d => $$('img', d).some(x => x.getAttribute('src') === src));
    return row?.querySelector('[data-rd]');
  };
  const introPool = (mi, ready) => {
    const helper = ready?.closest('.fz-mp-p')?.querySelector('[data-ay]');
    return [ready, helper, ...$$('#pr,#go,#sk,.fz-mp-retry,[data-film]', mi)]
      .filter(el => el && !el.disabled && visible(el));
  };
  const previewPad = (mi, gp, k, i, c, ax, ay, now) => {
    const B = gp.buttons;
    let hit = false;
    // Un solo flanco para los botones de acción aunque se pulsen varios juntos.
    const held = [0, 1, 2, 9].some(j => c.held[j]);
    for (let j = 0; j < B.length; j++) {
      c.held[j] = pressed(B[j]);
      if (!held && (j < 3 || j === 9) && c.held[j]) hit = true;
    }
    if (mi.classList.contains('fz-mp-out')) return;
    const ready = i == null ? null : introReady(mi, i);
    // Los demás mandos solo confirman su plaza. Un control sin plaza no lanza la partida.
    if (k) { if (hit && ready && visible(ready)) ready.click(); return; }
    const pool = introPool(mi, ready);
    if (!pool.includes(focus)) setFocus(pool[0] || null);
    const dir = Math.max(Math.abs(ax), Math.abs(ay)) > .55
      ? (Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax), 0] : [0, Math.sign(ay)]) : null;
    if (!dir) c.nav = null;
    else if (c.nav !== dir.join() || now - c.navT > 260) {
      const last = focus;
      c.navT = c.nav === dir.join() ? now : now + 140;
      c.nav = dir.join();
      move(dir[0], dir[1], pool);
      if (!hit && last && focus && last !== focus) K.tacto?.play('tab');
    }
    const ry = gp.axes[3] || 0;
    if (Math.abs(ry) > .35) {
      const how = mi.querySelector('.fz-mp-how');
      if (how) how.scrollTop += ry * 10;
    }
    // tacto.js ya genera el rebote y el sonido en click. No simular dos toques.
    if (hit && focus && pool.includes(focus)) focus.click();
  };
  const press = () => { if (!focus || !reachable().includes(focus)) return move(0, 0); const el = focus, [x, y] = mid(el); ptr(el, 'pointerdown', x, y, 90); ptr(el, 'pointerup', x, y, 90); if (typeof el.click === 'function') el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true })); if (el.matches('.fz-el-rc, .fz-el-th')) { const go = document.querySelector('.fz-el #go'); if (go && !go.disabled && visible(go)) setFocus(go); } };
  // en el tablero solo el control de quien tiene el turno mueve el cuadro (si ese jugador tiene control)
  const navAllowed = (k, n) => { const s = S(); if (!document.querySelector('#fzov')) return true; /* fuera de la Fiesta (Arena, ajedrez…) cualquier control navega */ if (!s || s.who == null) return true; const seat = locals(s).indexOf(s.who), w = plazas.get(s)?.orden.indexOf(seat) ?? seat; return w < 0 || w >= n || w === k || !(st[w] && performance.now() - (st[w].used || -1e9) < 90000); }; /* si el control de quien tiene el turno no se ha usado (el iPad a veces lista un control fantasma o el orden no es el de los jugadores), cualquier control que sí se use puede seguir: Mario «no avanza si pongo A» */

  // ---------- B = volver (pedido de Mario 2026-12-19: «siempre debe haber un botón para volver al menú anterior, B en Nintendo») ----------
  // Como en cada consola: Switch = B, PS5 = ○, Xbox = B. El cuadro amarillo no llega a «Volver»: lo hace este botón.
  // Probado por Mario en el iPad (v316 y v327, portada de juego): el Switch llega POR LETRA (0 = A, 1 = B, 2 = X, 3 = Y),
  // igual que Xbox (0 = A, 1 = B) y PS5 (0 = ✕, 1 = ○). Por eso volver es siempre el índice 1 y seguir el 0.
  // (La queja de v323 era otra cosa: en «¿Quién va a jugar hoy?» A abría «Enlazar este aparato»; arreglado en v327.)
  // Los fabricantes pueden aparecer por nombre o por el identificador USB.
  const famOf = gp => {
    const id = String(gp && gp.id || '');
    if (/054c|dualsense|dualshock|playstation|ps[345]/i.test(id)) return 'ps';
    if (/045e|xbox|xinput/i.test(id)) return 'xb';
    if (/057e|nintendo|switch|joy[ -]?con|pro controller/i.test(id)) return 'ns';
    return 'gen';
  };
  const familyName = { ns: 'Nintendo', ps: 'PlayStation', xb: 'Xbox', gen: 'Genérico' };
  // Dos mandos del mismo modelo comparten id. El índice distingue los puertos.
  // Solo un nuevo gesto cambia las ayudas, nunca una palanca mantenida.
  const gestures = new Map();
  let activeIndex = -1, activeFamily = '', padCount = 0;
  const updatePads = gps => {
    let selected = null;
    for (const gp of gps) {
      let mask = 0;
      for (let j = 0; j < Math.min(gp.buttons.length, 20); j++) if (pressed(gp.buttons[j])) mask |= 1 << j;
      for (let j = 0; j < Math.min(gp.axes.length, 4); j++) {
        if (Math.abs(gp.axes[j]) > .6) mask |= 1 << (20 + 2 * j + (gp.axes[j] > 0 ? 1 : 0));
      }
      if ((mask & ~gestures.get(gp.index)) || !gestures.has(gp.index)) selected = gp;
      gestures.set(gp.index, mask);
    }
    for (const i of gestures.keys()) if (!gps.some(p => p.index === i)) gestures.delete(i);
    const active = selected || gps.find(p => p.index === activeIndex) || gps[0];
    const index = active ? active.index : -1, family = active ? famOf(active) : '';
    if (activeIndex === index && activeFamily === family && padCount === gps.length) return;
    activeIndex = index; activeFamily = family; padCount = gps.length;
    window.dispatchEvent(new Event('kotodama-pad'));
    mostrarAviso();
  };
  const activePad = gps => gps.find(p => p.index === activeIndex) || gps[gps.length - 1];
  const backIdx = () => 1;
  // salidas «seguras» (nunca abandonan una partida a medias): de la más concreta a la más general
  const BACK = ['.ktv-close', '.rj-card [data-v="0"]', '.rj-title [data-k=salir]', '.rj-pause [data-k=back]', '.fz-peekbk', '#no', '#out', '#fzbk', '#fzsx', '#fztx', '#ftb', '.fz-el-bk', '.fz-cs-x', '.ar-ov #bk', '.kx-home'];
  const NEVER = '.pz-x, #fzcx, #fzcok, #chx, #dmx, .fz-pads *, .fz-roll:not(.fz-peekbk)';
  const backWord = (el) => { const t = el.textContent.replace(/\s+/g, ' ').trim().toLowerCase(), lab = (el.className + ' ' + el.id + ' ' + (el.getAttribute('aria-label') || '')).toLowerCase();
    return /^[←‹<]?\s*volver\b/.test(t) || /^[←‹<]?\s*(cancelar|cerrar|atrás|atras|ahora no|no)$/.test(t) || (/^[✕×]?$/.test(t) && /(^|[-\s])(x|close|bk)(\s|$)|cerrar|volver/.test(lab)); };
  const backOk = (el, top) => { if (!visible(el) || el.disabled || el.matches(NEVER) || (top && !top.contains(el))) return false; const [x, y, r] = mid(el);
    if (offscreen(r) || x < 1 || y < 1 || x > innerWidth - 1 || y > innerHeight - 1) return !!top; const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h) || h.contains(el)); };
  const backTarget = () => { const top = topLayer();
    for (const q of BACK) { const el = $$(q).find(e => backOk(e, top)); if (el) return el; }
    if (top) return $$('button, a[href]', top).find(e => backOk(e, top) && backWord(e)) || null;
    const h = document.querySelector('.kx-fhome, .kd-dock .kd-b[data-kd=hub]:not(.on)'); return h && backOk(h, null) ? h : null; /* pestañas (Repaso, Sellos…): B = Inicio */ };
  const goBack = (el) => { const [x, y] = mid(el); setFocus(null); ptr(el, 'pointerdown', x, y, 95); ptr(el, 'pointerup', x, y, 95); if (typeof el.click === 'function') el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
  // sellos del control en los menús: B junto a la salida («volver») y A junto a lo que se toca al seguir (Mario: «dice B para atrás, no dice A para seguir»)
  let hT = 0; const hints = {}; let acceptEl = null;
  const acceptHint = (el, family, V) => {
    if (acceptEl && acceptEl !== el) {
      acceptEl.style.removeProperty('--gp-accept');
      acceptEl.removeAttribute('data-gp-accept');
    }
    acceptEl = el;
    if (!el || el.dataset.gpAccept === family) return;
    el.dataset.gpAccept = family;
    el.style.setProperty('--gp-accept', 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(V.one(0, family)) + '")');
  };
  const hideHints = () => {
    acceptHint(null);
    Object.values(hints).forEach(h => { h.hidden = true; });
  };
  const putHint = (name, el, j, f, V, side) => { let h = hints[name]; if (!el) { if (h) h.hidden = true; return; }
    if (!h) { h = hints[name] = document.createElement('i'); h.className = 'gp-bkh gp-h-' + name; h.setAttribute('aria-hidden', 'true'); document.body.appendChild(h); }
    const key = f + j; if (h.dataset.k !== key) { h.dataset.k = key; h.style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(V.one(j, f))}")`; }
    const r = el.getBoundingClientRect(), frame = K.tv?.frame();
    const x = (side ? r.right - 18 : r.left - 12) - (frame?.left || 0);
    h.hidden = false;
    h.style.left = Math.max(2, Math.min((frame?.width || innerWidth) - 32, x)) + 'px';
    h.style.top = Math.max(2, Math.min((frame?.height || innerHeight) - 32, r.top - (frame?.top || 0) - 12)) + 'px';
  };
  // El botón superior abre los premios de la tarjeta enfocada. Confirmar
  // conserva la acción original de entrar a jugar.
  const premioEnFoco = () => {
    if (!focus?.matches('.kx-hub .kh-g,.kx-hub .kh-go') || topLayer()) return null;
    const tile = focus.matches('.kh-go') ? focus.closest('.kh-hero') : focus.closest('.lg-tile');
    return tile?.querySelector('.lg-gift');
  };
  const backHint = (gps) => { const t = performance.now(); if (t - hT < 150) return; hT = t;
    const V = G.FZ_GPSVG, busy = !gps.length || !V || $$('#fzov .fz-pads > *').some(visible) || (G.GP_SELON && G.GP_SELON()); /* en pleno minijuego A y B son botones del juego */
    if (busy) return hideHints();
    const gp = activePad(gps), f = famOf(gp);
    const hub = focus?.matches('.kx-hub .kh-g,.kx-hub .kh-go');
    putHint('premio', hub && premioEnFoco(), 3, f, V, 0);
    const main = hub ? focus : document.querySelector('.fzr-ok,.fz-el-go');
    // Solo se marca la acción real. Ventajas e idioma tienen su propio foco.
    const onMain = focus === main || (!focus && main?.matches('.fzr-ok'));
    acceptHint(main && !main.disabled && onMain && main.closest(LAYER) === topLayer() && visible(main) ? main : null, f, V);
    const bk = topLayer() || document.querySelector('.kd-dock .kd-b[data-kd=hub]:not(.on)') ? backTarget() : null; putHint('b', bk, backIdx(gp), f, V, 0); /* sin sello «A»: Mario lo veía flotando en todas partes */ };

  // Cada toque del mando conserva su pointerId hasta soltarse. Si Safari
  // pierde el mando, avisar también a los juegos que escuchan en window.
  const cancelarToque = (el, pid) => {
    el.classList.remove('gp-hit');
    const target = el.isConnected ? el : window;
    const [x,y] = el.isConnected ? mid(el) : [0,0];
    ptr(target, 'pointercancel', x, y, pid);
  };
  // La pausa puede consumir el evento de soltar un botón. Cancelar entonces
  // su toque virtual antes de entregar el control al panel de pausa o al mapa.
  const soltarPad = (c, k) => {
    if (c.stick) {
      const el = c.stick.el;
      c.stick = null;
      cancelarToque(el, 70 + k);
    }
    for (const key in c.act) {
      const { el, pid } = c.act[key];
      delete c.act[key];
      cancelarToque(el, pid);
    }
  };
  const cancelPad = k => {
    const c = st[k];
    if (!c) return;
    delete st[k];
    soltarPad(c, k);
  };
  const clearPads = () => {
    st.forEach((_, k) => cancelPad(k));
    st.length = 0;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearPads();
    else start();
  });

  // ---------- un control ----------
  const run = (gp, k, n, now) => { let B = gp.buttons; const A = gp.axes; const c = st[k] || (st[k] = { index: gp.index, held: Object.fromEntries(Array.from(B, (b, j) => [j, pressed(b)])), stick: null, act: {} }); /* lo que ya venía apretado al aparecer el control (p. ej. la A que empezó la portada) no cuenta como pulsación nueva */
    // No volver a enviar una confirmación durante el cambio de pantalla.
    if (document.querySelector('.fz-cs,.fzr-ov') && document.querySelector('.kc-wipe,.fz-wipe')) {
      B.forEach((b, j) => { c.held[j] = pressed(b); });
      c.nav = null;
      c.center = true;
      return;
    }
    if (c.center) {
      c.center = Math.max(Math.abs(A[0] || 0), Math.abs(A[1] || 0)) > .55 || [12,13,14,15].some(j => pressed(B[j]));
      if (c.center && document.querySelector('.fz-cs')) {
        B.forEach((b,j) => { c.held[j] = pressed(b); });
        return;
      }
    }
    // «Elige tu personaje» de la Fiesta tiene su propio manejo del control (fiesta-sel-pad.js)
    if (G.GP_SEL && G.GP_SEL(gp, k, now)) { B.forEach((b, j) => { c.held[j] = pressed(b); }); if (focus && !focus.closest('.fz-cs')) setFocus(null); return; }
    // batallas de la Arena (arena-gamepad.js): cada poder va en su propio botón; ahí no hay cuadro amarillo
    if (G.GP_HOOK && !document.querySelector('#fzov') && G.GP_HOOK(gp, k)) { B.forEach((b, j) => { c.held[j] = pressed(b); }); if (c.stick) c.stick = null; if (focus) setFocus(null); return; }
    if (B.some(pressed)) c.used = performance.now(); /* para navAllowed: este control está en uso */
    const edge = (j) => { const p = pressed(B[j]), was = c.held[j]; c.held[j] = p; return p && !was ? 1 : !p && was ? -1 : 0; };
    // Fiesta: − (Create, panel táctil de PS5, Vista) = recorrer el mapa; + (Options, Menú) = pausa. Mientras están abiertos, fiesta-mando.js lee el control.
    if (G.FZ_MANDO && document.querySelector('#fzov') && (G.FZ_MANDO.busy() || G.FZ_MANDO.pad(gp, k))) {
      soltarPad(c, k);
      c.nav = null;
      c.ejePausa = Math.abs(A[0] || 0) > .5 || Math.abs(A[1] || 0) > .5;
      c.ignorar = 0;
      for (let j = 0; j < Math.min(B.length, 16); j++) if (pressed(B[j])) c.ignorar |= 1 << j;
      for (let j = 0; j < B.length; j++) c.held[j] = pressed(B[j]);
      if (focus) setFocus(null);
      return;
    }
    // Al volver de la práctica, la palanca o la cruceta que aún se empuja no mueve el cuadro de «¿Listo?»: cuenta otra vez al soltarla.
    const ficha = document.querySelector('.fz-mi.fz-mp');
    if (ficha !== c.ficha) {
      c.ficha = ficha;
      if (ficha) {
        c.ejePausa = Math.abs(A[0] || 0) > .5 || Math.abs(A[1] || 0) > .5;
        for (let j = 12; j < 16; j++) if (pressed(B[j])) c.ignorar |= 1 << j;
      }
    }
    // Retener sólo el botón o el eje que cerró el panel hasta soltarlo.
    // El resto de los controles responde desde el primer cuadro.
    if (c.ignorar) {
      B = Array.from(B, (b,j) => {
        if (j >= 16 || !(c.ignorar & (1 << j))) return b;
        if (!pressed(b)) c.ignorar &= ~(1 << j);
        return null;
      });
    }
    if (c.ejePausa && Math.abs(A[0] || 0) <= .5 && Math.abs(A[1] || 0) <= .5) c.ejePausa = false;
    let ax = c.ejePausa ? 0 : A[0] || 0, ay = c.ejePausa ? 0 : A[1] || 0; if (pressed(B[14])) ax = -1; if (pressed(B[15])) ax = 1; if (pressed(B[12])) ay = -1; if (pressed(B[13])) ay = 1;
    const m = Math.hypot(ax, ay); if (m < .18) { ax = 0; ay = 0; } else if (m > 1) { ax /= m; ay /= m; }
    const s = S(), i = s ? playerOf(k) : null;
    const preview = document.querySelector('.fz-mi.fz-mp');
    if (preview) {
      // Una confirmación o un aviso por encima conserva el control.
      const top = topLayer();
      if (top === preview || preview.classList.contains('fz-mp-out')) {
        soltarPad(c, k);
        return previewPad(preview, gp, k, i, c, ax, ay, now);
      }
    }
    const T = !preview && i != null ? targetsOf(i) : { stick: null, btns: [], arw: {} };
    // minijuegos que leen el control ellos mismos (Ojito de Daruma: la palanca mueve el pincel): aquí no se toca nada
    if (i != null && G._gpOwn && G._gpOwn(i)) { soltarPad(c, k); for (let j = 0; j < 16; j++) edge(j); return; }
    const legacyIntro = k === 0 && i != null && !T.stick && !Object.keys(T.arw).length && document.querySelector('.fz-mi:not(.fz-mp) #pr')?.closest('.fz-mi');
    const pool = legacyIntro ? introPool(legacyIntro, introReady(legacyIntro, i)) : null;
    if (pool && pool.length) { const e0 = edge(0), e1 = edge(1), e2 = edge(2), e9 = edge(9); [3, 4, 5, 6, 7].forEach(edge);
      if (!pool.includes(focus)) setFocus(pool[0]);
      const dir = Math.abs(ax) > .55 || Math.abs(ay) > .55 ? (Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax), 0] : [0, Math.sign(ay)]) : null;
      if (dir) { const key = dir.join(); if (c.nav !== key || now - (c.navT || 0) > 260) { if (c.nav !== key) c.navT = now + 140; else c.navT = now; c.nav = key; move(dir[0], dir[1], pool); } } else c.nav = null;
      if ((e0 === 1 || e1 === 1 || e2 === 1 || e9 === 1) && focus && !focus.disabled) press();
      return; }
    const mine = T.stick || T.btns.length || Object.keys(T.arw).length;
    // Si una fase sustituye los mandos táctiles, no arrastrar una pulsación
    // al botón nuevo ni lanzar un click sobre un control de la fase anterior.
    for (const key in c.act) {
      const { el, pid } = c.act[key];
      if (!T.btns.includes(el) && !Object.values(T.arw).includes(el)) {
        delete c.act[key];
        cancelarToque(el, pid);
      }
    }
    // palanca del jugador
    const sk = T.stick, id = 70 + k;
    if (c.stick && c.stick.el !== sk) {
      cancelarToque(c.stick.el, id);
      c.stick = null;
    }
    if (c.stick && !ax && !ay) { const [x, y] = mid(c.stick.el); if (document.body.contains(c.stick.el)) ptr(c.stick.el, 'pointerup', x, y, id); c.stick = null; }
    if (sk && (ax || ay)) { const [x, y, r] = mid(sk), R = Math.max(60, r.width * .6); if (!c.stick) { c.stick = { el: sk }; ptr(sk, 'pointerdown', x, y, id); } ptr(sk, 'pointermove', x + ax * R, y + ay * R, id); }
    // botones del jugador: A/B/X/Y = el botón en pantalla del mismo lugar (btnFor); R/ZR y L/ZL solo si hay un único botón
    const map = [[0, 0], [7, 0], [5, 0], [1, 1], [2, 2], [3, 3], [6, 1], [4, 1]];
    const hold = (key, on, b, pid) => { if (on && !c.act[key] && b) { const [x, y] = mid(b); c.act[key] = { el: b, pid }; ptr(b, 'pointerdown', x, y, pid); b.classList.add('gp-hit'); }
      else if (!on && c.act[key]) { const { el } = c.act[key]; delete c.act[key]; el.classList.remove('gp-hit'); if (document.body.contains(el)) { const [x, y] = mid(el); ptr(el, 'pointerup', x, y, pid); if (typeof el.onclick === 'function' && !el.disabled) el.click(); } } };
    // flechas en pantalla (◀ ▶ ▲ ▼): con la palanca o la cruceta
    // L/R (y ZL/ZR) = ◀/▶ cuando no hay otros botones, o cuando solo hay uno aparte de ◀▶ (Galope Loco: alternar L y R para galopar, A para saltar)
    const dz = .5, sh = !T.btns.length || (!!T.arw.L && !!T.arw.R && T.btns.length === 1 && !T.stick); [['L', ax < -dz || (sh && (pressed(B[4]) || pressed(B[6])))], ['R', ax > dz || (sh && (pressed(B[5]) || pressed(B[7])))], ['U', ay < -dz], ['D', ay > dz]].forEach(([d, on], q) => hold('a' + d, on && !!T.arw[d], T.arw[d], 120 + k * 4 + q));
    // solo flechas en pantalla (◀ ▶ de Bote rojo/azul, Matcha, Tronco…): además de la cruceta, el botón del mismo lado (Y = ◀, A = ▶; X = ▲, B = ▼)
    if (!T.btns.length) for (let j = 0; j < 4; j++) { const d = posOf(gp, j); hold('f' + j, pressed(B[j]) && !!T.arw[d], T.arw[d], 140 + k * 4 + j); }
    if (mine) { map.forEach(([j, t]) => { if (sh && j >= 4 && j <= 7) return; const e = edge(j); if (!e) return; const one = T.btns.length === 1;
        const b = j <= 3 ? btnFor(T, gp, j) : (one || !T.pos ? T.btns[t] || (one ? T.btns[0] : null) : null); /* un solo botón: cualquiera lo toca; si no, el del mismo lugar (lo que se ve en los sellos es lo que vale) */
        hold('b' + j, e === 1, b, 80 + k * 8 + j % 8); });
      // Options / + = tocar el botón principal de la pantalla (p. ej. «¡A jugar!» cuando todos están listos)
      if (edge(9) === 1 && navAllowed(k, n)) { if (!focus || !reachable().includes(focus)) move(0, 0); press(); }
      return; }
    soltarPad(c, k);
    // menús y tablero (simple): palanca/cruceta = mover el cuadro amarillo; B (Switch, abajo) / ○ (PS5) / B (Xbox) = volver si hay a dónde; los demás = aceptar/golpear; Y o △ = ver el mapa. Gatillos no hacen nada.
    const e0 = edge(0), e1 = edge(1), e2 = edge(2), e3 = edge(3), e9 = edge(9); [4, 5, 6, 7].forEach(edge);
    const a = e0 === 1 || e1 === 1 || e2 === 1 ? 1 : 0, plus = e9;
    if (!navAllowed(k, n)) return;
    // El regalo se abre sobre Inicio. No enviar sus tres pulsaciones al
    // carrusel ni activar «Después» con el botón de aceptar.
    const gift = document.querySelector('.vt-gift');
    if (gift && topLayer() === gift) {
      if (focus) setFocus(null);
      if (gift.classList.contains('out')) return;
      const ok = gift.querySelector('.vt-grew.on #vtOk');
      if (e1 === 1) (ok || gift.querySelector('.vt-later'))?.click();
      else if (e0 === 1 || plus === 1) (ok || gift.querySelector('.vt-g3d'))?.click();
      return;
    }
    // La ruleta tiene una sola acción por fase. Centrar el botón con
    // scrollIntoView desplazaría la rueda y el primer toque solo daría foco.
    if (G.FZ_RULETA?.control) {
      if (focus) setFocus(null);
      if (e0 === 1) G.FZ_RULETA.control();
      return;
    }
    // Mientras se crea o retira el minijuego aún no hay botones para
    // esta plaza. Una pulsación de juego no debe llegar a Salir o Guardar.
    // La pausa, los avisos y los botones propios conservan su manejo.
    if (s && G.FZ_CURM && (a || plus===1 || e3===1 || ax || ay) && !window.kPause?.paused && document.querySelector('#fzov') &&
        !reachable().some(b=>!b.closest('.fz-top'))) {
      if (focus) setFocus(null);
      c.nav=null;
      return;
    }
    if ([e0, e1, e2][backIdx(gp)] === 1) { const top = topLayer();
      if (top && top.matches('.kd-sheet')) { setFocus(null); top.querySelector('.kd-sbg')?.click(); return; }
      const bk = backTarget(); if (bk) return goBack(bk);
      // En el inicio o una decisión del RPG volver nunca confirma la acción principal.
      if (top ? top.matches('.rj-root,.pm-root,.fzr,.fzr-ov') : document.querySelector('.kx-hub')) return; }
    if (e3 === 1) {
      const premio = premioEnFoco();
      if (premio) { premio.click(); return; }
      const pk = reachable().find(b => b.matches('.fz-peek, .fz-peekbk, .btn:has(.fz-mapb)')) || reachable().find(b => b.id === 'bk' && b.closest('.ar-ov')); /* Arena: Y / △ = Volver */ if (pk) { setFocus(pk); press(); } return; }
    const dir = Math.abs(ax) > .55 || Math.abs(ay) > .55 ? (Math.abs(ax) > Math.abs(ay) ? [Math.sign(ax), 0] : [0, Math.sign(ay)]) : null;
    if (dir) {
      const key = dir.join();
      if (c.nav !== key || now - (c.navT || 0) > 260) {
        c.navT = c.nav !== key ? now + 140 : now;
        c.nav = key;
        const prev = focus;
        move(dir[0], dir[1]);
        // Un toque de madera al cambiar de opción, nunca contra el borde ni
        // sobre las tarjetas que se pulsan automáticamente al elegirlas.
        if (focus && prev !== focus && !a && plus !== 1 && now - lastNav > 80 &&
            !focus.matches('.fz-el-rc,.fz-el-th') && K.sfx?.on && K.tacto?.SND?.nav) {
          K.tacto.play('nav');
        }
        lastNav = now;
      }
    } else c.nav = null;
    // palanca derecha (arriba/abajo): desplaza la pantalla sin mover el cuadro, como en las consolas
    const ry = document.querySelector('#fzov') ? 0 : A[3] || 0; if (Math.abs(ry) > .3) { const sc = scrollerOf(focus); const v = Math.sign(ry) * (Math.abs(ry) - .3) * 34; if (sc) sc.scrollTop += v; else scrollBy(0, v); }
    if (a === 1 || plus === 1) { const sg = reachable().find(b => b.matches('.fzb-go, .kc-go')); if (sg) { setFocus(sg); return press(); } /* avisos con «Seguir»: A siempre sigue (Mario: «aquí no me deja seguir apretando A») */ if (!focus || !reachable().includes(focus)) { const pm = primary(); if (pm) setFocus(pm); else { move(0, 0); if (plus !== 1) return; } } press(); } };

  const loop = (now) => {
    raf = 0;
    if (document.hidden) return;
    const gps = (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);
    // Reordenar por plaza puede desplazar un mando a otro jugador. No
    // transferir la antigua pulsación, ni cancelar los mandos no afectados.
    st.forEach((c,k) => { if (gps[k]?.index !== c.index) cancelPad(k); });
    routeTV(gps);
    updatePads(gps); if (!gps.length) { setFocus(null); hideHints(); bT = -Infinity; badges(0); return; }
    if (window.K && gps.some(g => g.buttons.some(pressed))) K._lastIn = Date.now(); /* app.js no se recarga sola (versión nueva) justo cuando alguien está usando el control */
    gps.forEach((gp, k) => { try { run(gp, k, gps.length, now); } catch (e) { console.error(e); } });
    if (focus && !reachable().includes(focus)) setFocus(null);
    try { backHint(gps); } catch (e) { }
    badges(gps.length); raf = RAF(loop); };
  const start = () => { if (!raf) raf = RAF(loop); };
  // en la selección de personaje se ve qué control es de cada jugador (1º control = 1er jugador de este aparato, etc.)
  let bT = 0; const badges = (n) => { const t = performance.now(); if (t - bT < 400) return; bT = t; let k = 0;
    $$('.fz-cs-sl').forEach(el => { const loc = el.classList.contains('human') && !el.dataset.dev && !/📱/.test(el.textContent); const v = loc && k < n ? String(++k) : ''; if (el.dataset.gp !== v) { if (v) el.dataset.gp = v; else delete el.dataset.gp; } }); };
  addEventListener('gamepadconnected', (e) => { const gps = [...navigator.getGamepads()].filter(Boolean); routeTV(gps); const k = gps.findIndex(p => p.index === e.gamepad.index), s = S(), i = s && k >= 0 ? playerOf(k) : null; toast(`Control${k >= 0 ? ' ' + (k + 1) : ''} conectado · ${familyName[famOf(e.gamepad)]}${i != null ? ' · ' + s.pl[i].name : ''}`); start(); });
  addEventListener('gamepaddisconnected', (e) => {
    gestures.delete(e.gamepad.index);
    st.forEach((c,k) => { if (c.index === e.gamepad.index) cancelPad(k); });
    if (!S()) toast('Se desconectó un control');
  });
  // Safari solo muestra los controles después de tocar un botón: revisar de vez en cuando
  setInterval(() => { if (!raf && navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)) start(); }, 1500);
  G.GP = { setFocus, POS, posOf, slots, btnFor, playerOf, seatOf, targetsOf, move, press, reachable, backTarget, goBack, backIdx, famOf, familyName, activePad, focus: () => focus };
})();
