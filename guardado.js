// Kotodama: autoguardado y 5 partidas guardadas por jugador en cada juego (parchís, dominó, ajedrez, dados mentirosos y Fiesta).
// Cada juego se registra con K.partidas.reg(id, { n, ico, snap, meta, over, open, menu }) y llama K.partidas.auto(id, S) cada vez que la partida avanza.
// El autoguardado es una ranura aparte («Continuar»); las 5 ranuras las llena el jugador con el botón Guardar de la mesa.
// Si la app se cierra a media partida (se cayó, se actualizó, se acabó la batería), al volver a abrirla se ofrece continuar.
(() => {
  const NS = 5, VER = 1, PRE = 'kSave_', RUN = 'kSave_run';
  const GAMES = {}, OVID = {}, cur = {}; // cur[id] = último registro de la partida abierta
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const snd = (k) => { try { const f = K.sfx && (K.sfx[k] || K.sfx.tap); f && f.call(K.sfx); } catch (e) { } };
  const key = (pid, g, n) => `${PRE}${pid}_${g}_${n}`;
  const read = (k) => { try { const o = JSON.parse(localStorage.getItem(k) || 'null'); return o && o.v === VER ? o : null; } catch (e) { return null; } };
  const put = (k, text) => { try { localStorage.setItem(k, text); return localStorage.getItem(k) === text; } catch (e) { return false; } };
  const write = (k, o) => { try { return put(k, JSON.stringify(o)); } catch (e) { return false; } };
  const del = (k) => { try { localStorage.removeItem(k); } catch (e) { } };
  const P = {};
  P.get = (pid, g, n) => {
    const r = read(key(pid, g, n));
    return r && r.g === g && r.own === pid && r.data != null ? r : null;
  };
  P.list = (pid, g) => [...Array(NS)].map((_, i) => P.get(pid, g, i + 1));
  P.count = (pid, g) => P.list(pid, g).filter(Boolean).length;
  const ownerOf = (S) => (S && S.P && S.P.id) || (K.cur && K.cur() && K.cur().id) || 'anon';
  const nameOf = (pid) => { const Q = K.state && K.state.profiles && K.state.profiles[pid]; return Q ? Q.name : ''; };

  // registro de cada juego. ov = id del overlay de la mesa (para el botón Guardar)
  P.reg = (id, def) => { GAMES[id] = def; if (def.ov) OVID[def.ov] = id; };
  P.games = GAMES;

  // Un punto por mesa, no por juego. Reintentar conserva la fase exacta (p. ej.
  // antes del minijuego) aunque ya se hayan movido fichas o repartido monedas.
  const puntos = new WeakMap(), ultimo = {};
  const coincide = (a, b) => !!a && !!b && a.g === b.g && a.own === b.own && a.t === b.t;
  // Solo el autoguardado interrumpido al arrancar. Ni otra familia, ni
  // una carga manual ni una salida normal deben bajar la calidad de Fiesta.
  let corte = read(RUN);
  P.interrumpida = rec => rec?.g === 'fz' && coincide(corte,rec) &&
    coincide(P.get(rec.own,'fz','auto'),rec) && Date.now()-rec.t <= 7*864e5;
  const olvida = (rec) => { if (coincide(read(RUN), rec)) del(RUN); };
  P.inicio = (g, S, rec) => {
    cur[g] = null;
    ultimo[g] = null;
    if (GAMES[g]?.skip?.(S)) return;
    S._own = rec?.own || ownerOf(S);
    const auto = P.get(S._own, g, 'auto');
    if (!rec || rec.g !== g) { puntos.set(S, { inicio: true, base: auto }); return; }
    cur[g] = rec;
    const manual = !coincide(auto, rec);
    if (!manual) ultimo[g] = rec;
    puntos.set(S, { rec, texto: JSON.stringify(rec), manual, base: auto, anterior: manual ? null : rec });
  };
  const persistir = (p) => {
    const { rec, texto } = p, { own, g, t } = rec;
    if (!put(key(own, g, 'auto'), texto)) return false;
    // «Continuar» funciona incluso si solo falta espacio para el aviso al arrancar.
    write(RUN, { v: VER, own, g, t });
    ultimo[g] = p.base = p.anterior = rec;
    return true;
  };
  P.auto = (g, S, extra) => {
    const D = GAMES[g]; if (!D || !S || S.dead || D.skip?.(S)) return;
    const own = S._own || (S._own = ownerOf(S)), previo = puntos.get(S);
    if (previo?.fin && g === 'fz') return;
    const p = { anterior: previo?.anterior, base: previo?.base };
    try {
      if (D.over(S)) { P.end(g, S); return; }
      p.texto = JSON.stringify({ v: VER, g, own, t: Date.now(), data: D.snap(S, extra), meta: D.meta ? D.meta(S, extra) : {} });
      p.rec = JSON.parse(p.texto);
      p.fallo = !persistir(p);
    } catch (e) { p.fallo = true; console.warn('autoguardado ' + g, e); }
    puntos.set(S, p);
    cur[g] = p.rec || null;
    if (p.fallo && !previo?.fallo) K.toast?.(g === 'fz' ? 'No se guardó el último avance. Abre Pausa para revisarlo.' : 'No se guardó la última jugada. Revisa el espacio disponible.', 4600);
    return !p.fallo;
  };
  P.estado = (g, S) => {
    const p = puntos.get(S);
    if (!S || GAMES[g]?.skip?.(S)) return { tipo: 'practica' };
    if (p?.fin) return { tipo: 'fin' };
    if (!p || p.inicio) return { tipo: 'inicio' };
    const auto = P.get(S._own, g, 'auto');
    if (p.manual) return { tipo: P.list(S._own, g).some(r => coincide(r, p.rec)) ? 'manual' : 'pendiente' };
    if (p.rec && coincide(p.rec, auto) && JSON.stringify(auto) === p.texto) return { tipo: 'listo', auto };
    const anterior = coincide(p.anterior, auto) ? auto : null;
    return { tipo: 'pendiente', auto: anterior, reintento: !!p.rec && (!auto || coincide(p.base, auto)) };
  };
  P.reintentar = (g, S) => {
    if (!P.estado(g, S).reintento) return false;
    const p = puntos.get(S);
    p.fallo = !persistir(p);
    return !p.fallo;
  };
  // Las cinco ranuras manuales sobreviven al final de la partida.
  P.end = (g, S) => {
    const own = (S && S._own) || ownerOf(S);
    const auto = P.get(own, g, 'auto'), punto = puntos.get(S);
    // Una partida manual o una pestaña anterior no debe borrar una Fiesta ajena.
    if (g !== 'fz' || !punto || coincide(punto.anterior, auto)) {
      olvida(auto);
      del(key(own, g, 'auto'));
    }
    cur[g] = ultimo[g] = null;
    if (S) puntos.set(S, { fin: true });
  };
  P.closed = (g) => { if (corte?.g === g) corte = null; olvida(ultimo[g]); ultimo[g] = cur[g] = null; };

  const load = (Q, rec) => { const D = GAMES[rec.g]; if (!D) return; $$('.gs-ov').forEach(o => o.remove());
    try { cur[rec.g] = rec; D.open(JSON.parse(JSON.stringify(rec.data)), Q, rec); } catch (e) { console.error(e); K.toast && K.toast('No se pudo abrir esa partida'); } };

  // ---------- presentación ----------
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const when = (t) => { const d = new Date(t), n = new Date(), hh = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), dd = Math.round((day(n) - day(d)) / 864e5);
    return dd === 0 ? `Hoy · ${hh}` : dd === 1 ? `Ayer · ${hh}` : `${d.getDate()} ${MES[d.getMonth()]} · ${hh}`; };
  const icon = (D) => (K.ini && K.ini.ICON && K.ini.ICON[D.ico]) ? K.ini.ICON[D.ico]() : '';
  // miniatura: tablero de ajedrez real, foto del mapa de la Fiesta o icono del juego con las fichas de color de cada jugador
  const PCS = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const chessThumb = (fen) => { const rows = String(fen || '').split(' ')[0].split('/'); let h = '';
    rows.forEach((r, y) => { let x = 0; for (const ch of r) { if (/\d/.test(ch)) { x += +ch; continue; } const w = ch === ch.toUpperCase(); h += `<text x="${x * 10 + 5}" y="${y * 10 + 8.6}" class="${w ? 'w' : 'b'}">${PCS[ch.toLowerCase()] || ''}\uFE0E</text>`; x++; } });
    let sq = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) sq += `<rect x="${x * 10}" y="${y * 10}" width="10" height="10"/>`;
    return `<svg class="gs-chess" viewBox="0 0 80 80"><rect width="80" height="80" fill="#e9d3a9"/><g fill="#a8743f">${sq}</g>${h}</svg>`; };
  const thumb = (D, m) => {
    if (m.fen) return chessThumb(m.fen);
    if (m.map) return `<img src="${esc(m.map)}" alt="" onerror="this.remove()">`;
    return `<div class="gs-ico">${icon(D)}</div>`; };
  const chips = (m) => (m.pl || []).map(p => `<span class="gs-chip"><i style="background:${esc(p.c || '#888')}"></i>${esc(p.n)}${p.s != null && p.s !== '' ? `<b>${esc(p.s)}</b>` : ''}</span>`).join('');
  const card = (D, rec, n) => {
    const lab = n === 'auto' ? 'AUTO' : String(n).padStart(2, '0');
    if (!rec) return `<button class="gs-slot empty" data-n="${n}"><span class="gs-num">${lab}</span><div class="gs-th"><div class="gs-plus"></div></div><div class="gs-info"><b>Ranura libre</b><small>Sin partida guardada</small></div></button>`;
    const m = rec.meta || {};
    return `<button class="gs-slot" data-n="${n}"><span class="gs-num">${lab}</span><div class="gs-th">${thumb(D, m)}</div><div class="gs-info"><b>${esc(m.t || D.n)}</b><small>${esc(m.sub || '')}</small><div class="gs-chips">${chips(m)}</div></div><span class="gs-date">${when(rec.t)}</span></button>`; };

  // pantalla de partidas: mode 'load' (continuar) o 'save' (guardar la partida actual)
  P.screen = (Q, g, mode = 'load', onClose) => {
    const D = GAMES[g]; if (!D) return; const pid = Q ? Q.id : ownerOf(null);
    $$('.gs-ov').forEach(o => o.remove());
    const o = document.createElement('div'); o.className = 'gs-ov'; document.body.appendChild(o);
    const close = (fx = true) => { if (fx) snd('back'); o.classList.add('out'); setTimeout(() => o.remove(), 220); onClose && onClose(); };
    const draw = () => {
      const auto = P.get(pid, g, 'auto'), list = P.list(pid, g);
      o.innerHTML = `<div class="gs-box"><div class="gs-head"><div class="gs-hi">${icon(D)}</div><div><small>${mode === 'save' ? 'GUARDAR PARTIDA' : 'PARTIDAS GUARDADAS'}</small><h2>${esc(D.n)}</h2><span>${esc(nameOf(pid))} · ${list.filter(Boolean).length} de ${NS} ranuras</span></div><button class="gs-x" id="gsx" aria-label="Cerrar"></button></div>
        ${mode === 'load' && auto ? `<div class="gs-sec">Autoguardado</div>${card(D, auto, 'auto')}` : ''}
        <div class="gs-sec">${mode === 'save' ? 'Elige dónde guardar' : 'Ranuras'}</div><div class="gs-list">${list.map((r, i) => card(D, r, i + 1)).join('')}</div>
        <p class="gs-tip">${mode === 'save' ? 'Guardas una copia del último punto de la partida.' : 'Elige una partida para volver al último punto guardado.'}</p></div>`;
      $('#gsx', o).onclick = () => close();
      $$('.gs-slot', o).forEach((b, i) => { b.style.setProperty('--i', i); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') snd('move'); }); b.addEventListener('focus', () => snd('move'));
        b.onclick = () => { snd('select'); const n = b.dataset.n, rec = n === 'auto' ? P.get(pid, g, 'auto') : P.get(pid, g, +n); actions(n, rec); }; });
    };
    const actions = (n, rec) => {
      if (mode === 'save') {
        const now = cur[g]; if (!now || now.own !== pid) { K.toast && K.toast('Juega una jugada y luego guarda'); return; }
        const doit = () => { const r = Object.assign({}, now, { t: Date.now() }); if (write(key(pid, g, n), r)) { snd('hanko'); flash(n); setTimeout(() => close(false), 650); } else ask('No se pudo guardar', 'Revisa el espacio disponible y vuelve a intentarlo.', [['Volver', 'gold', null]]); };
        if (rec) ask(`¿Sobrescribir la ranura ${String(n).padStart(2, '0')}?`, `Se reemplaza la partida del ${when(rec.t)}.`, [['Sobrescribir', 'gold', doit], ['Cancelar', 'ghost', null]]); else doit();
        return; }
      if (!rec) { snd('back'); return; }
      const opts = [['Continuar', 'gold', () => { snd('start'); o.classList.add('out'); setTimeout(() => load(Q, rec), 200); }]];
      if (n !== 'auto') opts.push(['Borrar', 'red', () => ask('¿Borrar esta partida?', 'No se puede deshacer.', [['Borrar', 'red', () => { del(key(pid, g, n)); snd('back'); draw(); }], ['Cancelar', 'ghost', null]])]);
      opts.push(['Volver', 'ghost', null]);
      ask(rec.meta && rec.meta.t || D.n, `${when(rec.t)}${rec.meta && rec.meta.sub ? ' · ' + rec.meta.sub : ''}`, opts);
    };
    const flash = (n) => { const b = $(`.gs-slot[data-n="${n}"]`, o); if (b) b.classList.add('saved'); };
    const ask = (t, sub, opts) => { const a = document.createElement('div'); a.className = 'gs-ask'; a.innerHTML = `<div class="gs-askb"><b>${esc(t)}</b><small>${esc(sub)}</small><div class="gs-btns">${opts.map((x, i) => `<button class="gs-b ${x[1]}" data-k="${i}">${esc(x[0])}</button>`).join('')}</div></div>`;
      o.appendChild(a); $$('.gs-b', a).forEach(b => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') snd('move'); }); b.onclick = () => { const f = opts[+b.dataset.k][2]; a.remove(); if (f) f(); else snd('back'); }; }); };
    draw(); snd('whoosh');
  };

  // ---------- en los menús de cada juego: tarjeta «Continuar» y botón «Partidas guardadas» ----------
  const menuExtras = (Q, g) => {
    const D = GAMES[g]; if (!D || !Q) return; const box = [...$$('.ar-ov .modal')].pop(); if (!box || box.querySelector('.gs-menu')) return;
    const auto = P.get(Q.id, g, 'auto'), n = P.count(Q.id, g), m = auto && auto.meta || {};
    const el = document.createElement('div'); el.className = 'gs-menu';
    el.innerHTML = `${auto ? `<button class="gs-cont" data-gs="c"><div class="gs-th">${thumb(D, m)}</div><div class="gs-info"><small>CONTINUAR</small><b>${esc(m.t || D.n)}</b><span>${esc(m.sub || '')} · ${when(auto.t)}</span></div><i class="gs-play"></i></button>` : ''}
      <button class="gs-open" data-gs="l"><span class="gs-disk"></span><b>Partidas guardadas</b><em>${n}/${NS}</em></button>`;
    const h = box.querySelector('h2,h3'); if (h && h.nextSibling) h.parentNode.insertBefore(el, h.nextElementSibling && h.nextElementSibling.tagName === 'P' ? h.nextElementSibling.nextSibling : h.nextSibling); else box.prepend(el);
    const c = $('[data-gs="c"]', el); if (c) c.onclick = () => { snd('start'); box.closest('.ar-ov').remove(); load(Q, auto); };
    $('[data-gs="l"]', el).onclick = () => { snd('select'); P.screen(Q, g, 'load'); };
  };
  const wrapMenus = () => { const G = K.games || {}; Object.entries(GAMES).forEach(([g, D]) => { const f = D.menu; if (!f || !G[f] || G[f]._gs) return; const o = G[f];
    G[f] = function (Q, ...a) { const r = o.call(this, Q, ...a); try { menuExtras(Q, g); } catch (e) { console.warn(e); } return r; }; G[f]._gs = 1; }); };

  // ---------- botón Guardar dentro de la mesa ----------
  const saveBtn = (ov, g) => { const D = GAMES[g]; if (!D || ov.querySelector('.gs-save')) return;
    const top = ov.querySelector(D.bar || '.pz-top'); if (!top) return;
    const b = document.createElement('button'); b.className = 'pz-x gs-save'; b.title = 'Guardar partida'; b.setAttribute('aria-label', 'Guardar partida'); b.innerHTML = '<span class="gs-disk"></span>';
    const tgt = D.barIn ? top.querySelector(D.barIn) : null; if (tgt) tgt.prepend(b); else { const last = top.lastElementChild, grp = document.createElement('span'); grp.className = 'gs-grp'; top.insertBefore(grp, last); grp.append(b, last); }
    b.onclick = (e) => { e.stopPropagation(); const S = D.cur && D.cur(); if (S && D.skip && D.skip(S)) { K.toast && K.toast('En vivo, la mesa se guarda en el aparato de quien la creó'); return; }
      if (S && !D.keep) P.auto(g, S); const rec = cur[g]; if (!rec) { K.toast && K.toast('Juega una jugada y luego guarda'); return; } P.screen(K.state.profiles[rec.own] || K.cur(), g, 'save'); };
    if (D.cur) { const S = D.cur(); if (S && D.skip && D.skip(S)) b.hidden = true; }
  };
  const watch = () => { const mo = new MutationObserver((ms) => { for (const m of ms) { m.addedNodes.forEach(n => { if (n.nodeType === 1 && OVID[n.id]) setTimeout(() => saveBtn(n, OVID[n.id]), 60); });
      m.removedNodes.forEach(n => { if (n.nodeType === 1 && OVID[n.id] && !document.getElementById(n.id)) setTimeout(() => { if (!document.getElementById(n.id)) P.closed(OVID[n.id]); }, 400); }); } });
    mo.observe(document.body, { childList: true }); };

  // ---------- al abrir la app: si una partida se cortó, ofrecer seguir ----------
  const offer = () => { const r = read(RUN); if (!r) return; const rec = P.get(r.own, r.g, 'auto'), D = GAMES[r.g];
    if (!coincide(r, rec) || !D || Date.now() - rec.t > 7 * 864e5) { del(RUN); return; }
    let tries = 0; const t = setInterval(() => { tries++; if (tries > 240) return clearInterval(t);
      if (!K.state || !K.cur || !K.cur()) return; if (document.querySelector('.ar-ov,.gs-ov,.ti-press,.kt,#pzov,#dmov,#ldov,#chov,#fzov') || K.inLesson) return;
      clearInterval(t);
      if (!coincide(read(RUN), rec) || !coincide(P.get(rec.own, rec.g, 'auto'), rec)) return;
      const Q = K.state.profiles[rec.own], m = rec.meta || {};
      if (!Q || Q.id !== K.cur().id) return;
      // No perder la recuperación si el sistema vuelve a cerrar la app
      // entre este aviso y el primer turno de la partida restaurada.
      const fiesta = P.interrumpida(rec);
      if (!fiesta) del(RUN);
      const ligero = fiesta && localStorage.kFzMargen !== '0';
      const o = document.createElement('div'); o.className = 'gs-ov gs-resume'; document.body.appendChild(o);
      o.innerHTML = `<div class="gs-box"><div class="gs-head"><div class="gs-hi">${icon(D)}</div><div><small>PARTIDA INTERRUMPIDA</small><h2>${esc(D.n)}</h2><span>${esc(nameOf(rec.own))} · ${when(rec.t)}</span></div></div>
        <button class="gs-cont big" id="gsgo"><div class="gs-th">${thumb(D, m)}</div><div class="gs-info"><small>CONTINUAR DONDE QUEDÓ</small><b>${esc(m.t || D.n)}</b><span>${esc(m.sub || '')}</span><div class="gs-chips">${chips(m)}</div></div><i class="gs-play"></i></button>
        <div class="gs-btns"><button class="gs-b ghost" id="gsno">Ahora no</button></div><p class="gs-tip">${ligero ? 'Modo ligero para usar menos memoria. Tu partida sigue en «Continuar».' : 'La partida queda en «Continuar» dentro del juego.'}</p></div>`;
      snd('whoosh'); $('#gsgo', o).onclick = () => { snd('start'); o.remove(); load(Q, rec); }; $('#gsno', o).onclick = () => { if (fiesta) olvida(rec); snd('back'); o.classList.add('out'); setTimeout(() => o.remove(), 220); };
    }, 500); };

  const CSS = `
.gs-ov{position:fixed;inset:0;z-index:400;display:grid;place-items:center;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 14px);background:radial-gradient(120% 90% at 50% 0%,#3a2d6e 0%,#171130 60%,#0b0818 100%);overflow-y:auto;-webkit-overflow-scrolling:touch;animation:gsIn .28s ease both;color:#fff;font-family:inherit}
.gs-ov.out{animation:gsOut .22s ease both}
@keyframes gsIn{from{opacity:0;transform:scale(1.03)}}@keyframes gsOut{to{opacity:0;transform:scale(.98)}}
.gs-ov:before{content:"";position:fixed;inset:0;pointer-events:none;background-image:radial-gradient(circle,#ffffff14 1.5px,transparent 2px);background-size:26px 26px;mask-image:linear-gradient(#000,transparent 70%);-webkit-mask-image:linear-gradient(#000,transparent 70%)}
.gs-box{position:relative;width:min(720px,100%);display:flex;flex-direction:column;gap:10px}
.gs-head{display:flex;align-items:center;gap:14px;padding:6px 4px 8px}
.gs-head small{letter-spacing:.22em;font-weight:800;font-size:12px;color:#ffd23d}.gs-head h2{margin:0;font-size:clamp(24px,4.6vw,34px);line-height:1.05;text-shadow:0 3px 0 #0006}.gs-head span{font-size:14px;opacity:.75}
.gs-hi{width:64px;height:64px;flex:none;border-radius:18px;background:linear-gradient(160deg,#ffffff2a,#ffffff08);box-shadow:inset 0 0 0 2px #ffffff30,0 6px 18px #0005;display:grid;place-items:center}.gs-hi svg{width:48px;height:48px}
.gs-x{margin-left:auto;width:48px;height:48px;border-radius:16px;background:#ffffff1c;box-shadow:inset 0 0 0 2px #ffffff2a;position:relative;flex:none}
.gs-x:before,.gs-x:after{content:"";position:absolute;left:50%;top:50%;width:22px;height:4px;border-radius:3px;background:#fff;transform:translate(-50%,-50%) rotate(45deg)}.gs-x:after{transform:translate(-50%,-50%) rotate(-45deg)}
.gs-sec{font-size:12px;letter-spacing:.2em;font-weight:800;text-transform:uppercase;opacity:.6;margin:6px 6px -2px}
.gs-list{display:flex;flex-direction:column;gap:10px}
.gs-slot,.gs-cont{position:relative;display:flex;align-items:center;gap:14px;width:100%;text-align:left;color:#fff;padding:12px 16px 12px 12px;border-radius:20px;background:linear-gradient(180deg,#ffffff1f,#ffffff0a);box-shadow:inset 0 0 0 2px #ffffff22,0 8px 22px #0004;transition:transform .14s,box-shadow .14s,background .14s;animation:gsCard .36s calc(var(--i,0) * .05s) cubic-bezier(.3,1.4,.5,1) both}
@keyframes gsCard{from{opacity:0;transform:translateY(14px)}}
.gs-slot:hover,.gs-slot:focus-visible,.gs-cont:hover,.gs-cont:focus-visible{transform:translateY(-2px) scale(1.01);box-shadow:inset 0 0 0 3px #ffd23d,0 0 0 4px #ffd23d33,0 12px 26px #0006;outline:none;background:linear-gradient(180deg,#ffffff2a,#ffffff10)}
.gs-slot:active,.gs-cont:active{transform:scale(.98)}
.gs-slot.empty{opacity:.66}.gs-slot.empty .gs-info b{font-weight:700}
.gs-slot.saved{box-shadow:inset 0 0 0 3px #7ee08a,0 0 0 6px #7ee08a44;animation:gsSaved .5s ease}@keyframes gsSaved{40%{transform:scale(1.03)}}
.gs-num{flex:none;width:44px;font-weight:900;font-size:22px;text-align:center;color:#ffd23d;text-shadow:0 2px 0 #0007;font-variant-numeric:tabular-nums}
.gs-th{flex:none;width:96px;height:72px;border-radius:14px;overflow:hidden;background:#0004;box-shadow:inset 0 0 0 2px #ffffff22;display:grid;place-items:center}
.gs-th img{width:100%;height:100%;object-fit:cover}.gs-ico svg{width:56px;height:56px}
.gs-chess{width:72px;height:72px}.gs-chess text{font-size:9px;text-anchor:middle}.gs-chess .w{fill:#fff;stroke:#2b2340;stroke-width:.5}.gs-chess .b{fill:#1b1426}
.gs-plus{width:30px;height:30px;position:relative;opacity:.5}.gs-plus:before,.gs-plus:after{content:"";position:absolute;left:50%;top:50%;width:26px;height:5px;border-radius:3px;background:#fff;transform:translate(-50%,-50%)}.gs-plus:after{transform:translate(-50%,-50%) rotate(90deg)}
.gs-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.gs-info b{font-size:18px;line-height:1.15}.gs-info small,.gs-info span{font-size:13px;opacity:.8}
.gs-info>small:first-child{letter-spacing:.18em;font-weight:800;color:#ffd23d;opacity:1;font-size:11px}
.gs-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}
.gs-chip{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:3px 9px 3px 4px;border-radius:999px;background:#0005}
.gs-chip i{width:14px;height:14px;border-radius:50%;box-shadow:inset 0 -2px 0 #0004,0 0 0 2px #fff6}.gs-chip b{font-size:12px;color:#ffd23d;margin-left:2px}
.gs-date{position:absolute;right:14px;top:10px;font-size:12px;font-weight:700;opacity:.65}
.gs-tip{text-align:center;font-size:13px;opacity:.6;margin:6px 0 0}
.gs-ask{position:fixed;inset:0;z-index:2;display:grid;place-items:center;background:#0009;padding:20px;animation:gsIn .2s ease both}
.gs-askb{width:min(420px,100%);border-radius:24px;padding:22px 20px 18px;background:linear-gradient(180deg,#3b2f72,#211a45);box-shadow:inset 0 0 0 2px #ffffff2a,0 20px 50px #000a;text-align:center;display:flex;flex-direction:column;gap:6px;animation:gsCard .3s cubic-bezier(.3,1.5,.5,1) both}
.gs-askb b{font-size:21px}.gs-askb small{opacity:.75;font-size:14px}
.gs-btns{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.gs-b{border-radius:16px;padding:14px;font-weight:800;font-size:17px;color:#fff;background:#ffffff1f;box-shadow:inset 0 0 0 2px #ffffff26;transition:transform .12s}
.gs-b:hover,.gs-b:focus-visible{transform:scale(1.03);outline:none;box-shadow:inset 0 0 0 3px #ffd23d}.gs-b:active{transform:scale(.97)}
.gs-b.gold{background:linear-gradient(180deg,#ffd84d,#f0a21b);color:#3a2408;box-shadow:0 4px 0 #a86a06}.gs-b.red{background:linear-gradient(180deg,#ff6b6b,#d63a3a);box-shadow:0 4px 0 #8f1f1f}
.gs-menu{display:flex;flex-direction:column;gap:8px;margin:4px 0 12px}
.gs-menu .gs-cont{background:linear-gradient(135deg,#ffd84d,#f39a1b);color:#3a2408;box-shadow:0 5px 0 #a86a06,0 10px 20px #0003;padding:10px 14px 10px 10px}
.gs-menu .gs-cont .gs-info>small:first-child{color:#7a3d00}.gs-menu .gs-cont .gs-th{width:76px;height:58px;background:#fff6}
.gs-play{flex:none;width:0;height:0;border-left:16px solid currentColor;border-top:11px solid transparent;border-bottom:11px solid transparent;margin-right:4px}
.gs-open{display:flex;align-items:center;gap:10px;width:100%;border-radius:16px;padding:11px 14px;font-weight:800;font-size:16px;background:linear-gradient(180deg,#3b2f72,#2a2155);color:#fff;box-shadow:0 4px 0 #17112f}
.gs-open em{margin-left:auto;font-style:normal;font-size:13px;background:#ffffff26;padding:3px 9px;border-radius:999px}
.gs-disk{display:inline-block;width:22px;height:22px;flex:none;border-radius:5px;background:linear-gradient(#fff,#fff) 50% 3px/12px 7px no-repeat,linear-gradient(#ffffffcc,#ffffffcc) 50% 15px/14px 5px no-repeat,#ffd23d;box-shadow:inset 0 0 0 2px #2b2340;position:relative}
.pz-x.gs-save{display:grid;place-items:center}.gs-grp{display:flex;gap:8px;align-items:center}
.gs-resume .gs-cont.big{padding:16px}.gs-resume .gs-cont.big .gs-th{width:120px;height:90px}
@media (max-width:520px){.gs-th{width:70px;height:56px}.gs-chess{width:56px;height:56px}.gs-num{width:30px;font-size:18px}.gs-info b{font-size:16px}.gs-date{position:static;align-self:flex-start;display:none}}
`;
  const style = () => { if (document.getElementById('gs-css')) return; const s = document.createElement('style'); s.id = 'gs-css'; s.textContent = CSS; document.head.appendChild(s); };
  const boot = () => { style(); wrapMenus(); watch(); offer(); };
  if (document.readyState === 'complete') setTimeout(boot, 0); else window.addEventListener('load', boot);
  P._boot = boot; P._cur = cur;
  K.partidas = P;
})();
