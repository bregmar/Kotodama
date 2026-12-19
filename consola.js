// Kotodama: menú principal estilo consola (carrusel de juegos) y portada propia de cada juego.
// Pedido de Mario (2026-12-18): «más simple, estilo videojuego de Nintendo, que un niño pequeño entienda qué hacer,
// sin tantas opciones; que la Fiesta y los demás juegos no salgan dentro del menú principal».
// - Inicio: fila grande de juegos (tocar = jugar), abajo botones redondos (Repaso, Sellos, Ranking, Perfil, Jugadores).
// - Cada juego abre a pantalla completa su portada con 2 o 3 botones enormes; lo demás queda en «Más opciones».
// - Fuera del Inicio, la barra de pestañas se cambia por un botón redondo «Inicio».
// localStorage.kConsola = '0' vuelve al menú anterior.
(function () {
  const K = window.K, T = K && K.ini; if (!T || localStorage.kConsola === '0') return;
  const G = K.games || (K.games = {}), sfx = K.sfx || {}, I = T.ICON;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = (n) => { try { sfx[n] && sfx[n](); } catch (e) { } };
  document.body.classList.add('kx-on');

  // iconos de botón (dibujados, sin emojis)
  const BI = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="4" fill="rgba(255,255,255,.25)"/><path d="M12 8V4"/><circle cx="12" cy="3.4" r="1.4" fill="currentColor"/><circle cx="9" cy="14" r="1.6" fill="currentColor"/><circle cx="15" cy="14" r="1.6" fill="currentColor"/><path d="M2 13v3M22 13v3"/></svg>',
    fam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7" r="3" fill="rgba(255,255,255,.25)"/><circle cx="17" cy="9" r="2.4" fill="rgba(255,255,255,.25)"/><path d="M2.5 20c0-4 2.5-6 5.5-6s5.5 2 5.5 6M13.5 15.5c1-1 2-1.5 3.5-1.5 2.6 0 4.5 1.8 4.5 5.5"/></svg>',
    live: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="8" y="3" width="8" height="15" rx="2" fill="rgba(255,255,255,.25)"/><path d="M11 15h2M4.5 7a8 8 0 0 0 0 8M19.5 7a8 8 0 0 1 0 8M2 4.5a12 12 0 0 0 0 13M22 4.5a12 12 0 0 1 0 13"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M2 9l10-5 10 5-10 5z" fill="rgba(255,255,255,.25)"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2.3" fill="currentColor"/><circle cx="12" cy="12" r="2.3" fill="currentColor"/><circle cx="19" cy="12" r="2.3" fill="currentColor"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5" fill="rgba(255,255,255,.3)"/><path d="M10 20v-5h4v5"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ffcf3a" stroke="#b07800" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#e0a100" stroke-width="1.6"/><rect x="10" y="10" width="4" height="4" rx="1" fill="#b07800"/></svg>'
  };

  const PLAYERS = '<svg class="ti-ico" viewBox="0 0 100 100"><g stroke="#2b2340" stroke-width="5" stroke-linejoin="round"><circle cx="64" cy="34" r="14" fill="#7fc8ff"/><path d="M40 84c0-18 10-28 24-28s24 10 24 28z" fill="#7fc8ff"/><circle cx="36" cy="38" r="15" fill="#ffb347"/><path d="M10 88c0-20 11-30 26-30s26 10 26 30z" fill="#ffb347"/></g><path d="M30 30q5-5 11-3" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
  const hasCrit = () => K.order().some(id => { const Q = K.state.profiles[id]; return Q && Object.keys((Q.arena || {}).coll || {}).length; });
  // abre el menú original del juego y toca uno de sus botones (así el juego no cambia por dentro)
  const via = (menu, id) => (P) => { const fn = G[menu]; if (!fn) return K.toast && K.toast('Este juego llega muy pronto'); fn(P); if (!id) return;
    const ovs = document.querySelectorAll('.ar-ov'), o = ovs[ovs.length - 1], b = o && o.querySelector('#' + id); if (b && !b.disabled) b.click(); };

  // juegos de la consola: k, nombre, colores, icono, frase corta y botones grandes
  const GAMES = [
    { k: 'fiesta', n: 'Fiesta Kotodama', c: ['#ff5d9e', '#8f3bff'], ico: () => I.fiesta(), sub: 'Tablero y minijuegos',
      btns: () => hasCrit()
        ? [{ t: '¡A jugar!', s: 'Todos en este aparato', i: BI.play, go: via('fiestaMenu', 'fzs1') }, { t: 'Cada quien en su aparato', s: 'Pantalla grande y controles', i: BI.live, go: via('fiestaMenu', 'fzs2'), c: 'blue' }]
        : [{ t: 'Conseguir mi criatura', s: 'Primero ve a la Arena', i: BI.play, go: () => toTab('arena') }, { t: 'Unirme a una fiesta', s: 'Con el código de otro aparato', i: BI.live, go: via('fiestaMenu', 'fzs2'), c: 'blue' }],
      more: via('fiestaMenu') },
    { k: 'parchis', n: 'Parchís', c: ['#ff6a4d', '#c4232f'], ico: () => I.parchis(), sub: 'Saca tus fichas a casa',
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('parchisMenu', 'vsc') }, { t: 'En familia', s: 'Pasando el turno', i: BI.fam, go: via('parchisMenu', 'loc'), c: 'blue' }], more: via('parchisMenu') },
    { k: 'domino', n: 'Dominó', c: ['#c98a4b', '#5a3317'], ico: () => I.domino(), sub: 'Doble seis',
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('dominoMenu', 'vsc') }, { t: 'En familia', s: 'Pasando el turno', i: BI.fam, go: via('dominoMenu', 'loc'), c: 'blue' }, { t: 'Aprender', i: BI.cap, go: via('dominoMenu', 'aca'), c: 'green' }], more: via('dominoMenu') },
    { k: 'chess', n: 'Ajedrez', c: ['#5d6a9c', '#1b2038'], ico: () => I.chess(), sub: 'Piensa tu jugada',
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('chessMenu', 'vsc') }, { t: 'En familia', s: 'Dos en este aparato', i: BI.fam, go: via('chessMenu', 'loc'), c: 'blue' }, { t: 'Aprender', i: BI.cap, go: via('chessMenu', 'aca'), c: 'green' }], more: via('chessMenu') },
    { k: 'liar', n: 'Dados mentirosos', c: ['#c9622f', '#4a1a0c'], ico: () => I.dice(), sub: '¿Dice la verdad?',
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('liarMenu', 'vsc') }, { t: 'Cada quien en su aparato', i: BI.live, go: via('liarMenu', 'liv'), c: 'blue' }], more: via('liarMenu') }
  ];
  const GM = Object.fromEntries(GAMES.map(g => [g.k, g]));
  // íconos del Dojo de Gramática (espíritus de palabras) y de las Frases Omamori (gramatica.js)
  const GI = {
    rpg: '<svg class="ti-ico" viewBox="0 0 100 100"><circle cx="50" cy="52" r="34" fill="#1a0c1e" stroke="#e8c15a" stroke-width="4"/><path d="M50 26 L68 70 L32 70 Z" fill="#f4f0f8" opacity=".9"/><path d="M38 52 L62 52" stroke="#3a2a48" stroke-width="4"/><path d="M14 86 L80 14" stroke="#e8e4ee" stroke-width="7" stroke-linecap="round"/><path d="M14 86 L80 14" stroke="#9aa4b8" stroke-width="2"/><path d="M22 70 L34 82" stroke="#e8c15a" stroke-width="8" stroke-linecap="round"/><path d="M8 92 L20 80" stroke="#8a1420" stroke-width="7" stroke-linecap="round"/><text x="70" y="88" font-size="26" font-weight="900" fill="#ffcf4a" font-family="serif">言</text></svg>',
    gram: '<svg class="ti-ico" viewBox="0 0 100 100"><g stroke="#2b2340" stroke-width="4" stroke-linejoin="round"><path d="M28 14 L52 56 L4 56 Z" fill="#2b2d42"/><circle cx="72" cy="38" r="20" fill="#e63946"/><path d="M50 58 L68 76 L50 94 L32 76 Z" fill="#eaa800"/></g><g fill="#fff"><ellipse cx="22" cy="44" rx="3" ry="4"/><ellipse cx="33" cy="44" rx="3" ry="4"/><ellipse cx="66" cy="38" rx="3" ry="4"/><ellipse cx="78" cy="38" rx="3" ry="4"/><ellipse cx="45" cy="76" rx="2.6" ry="3.4"/><ellipse cx="55" cy="76" rx="2.6" ry="3.4"/></g><path d="M66 46q6 5 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="62" y="62" width="34" height="34" rx="8" fill="#fffaeb" stroke="#2b2340" stroke-width="4"/><text x="79" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#c92a2a" font-family="serif">字</text></svg>',
    frases: '<svg class="ti-ico" viewBox="0 0 80 110"><path d="M40 4c-6 0-9 4-9 8 0 5 4 7 9 7s9-2 9-7c0-4-3-8-9-8z" fill="none" stroke="#e8c15a" stroke-width="4"/><path d="M33 18l-6 12M47 18l6 12" stroke="#e8c15a" stroke-width="4" stroke-linecap="round"/><path d="M14 34 Q40 22 66 34 L70 100 Q40 108 10 100 Z" fill="#ff5d8a" stroke="#2b2340" stroke-width="4"/><rect x="22" y="48" width="36" height="44" rx="4" fill="#fffaeb" stroke="#e8c15a" stroke-width="3"/><text x="40" y="80" text-anchor="middle" font-size="26" font-weight="800" fill="#b0204f" font-family="serif">言</text></svg>'
  };

  let P0 = null;
  const toTab = (k) => { document.querySelectorAll('.kx-title,.ar-ov').forEach(o => o.remove()); document.body.classList.remove('kx-game'); K._tab && K._tab(k); window.scrollTo(0, 0); };

  // ---------- Inicio ----------
  T.hubHTML = (P) => {
    P0 = P; let ps = null; try { ps = K.planStatus(P); } catch (e) { }
    const pct = ps ? (Math.min(1, ps.min / ps.pl.min) + Math.min(1, ps.les / ps.pl.les) + (ps.revNeed ? Math.min(1, ps.rev / ps.revNeed) : 1)) / 3 : 0;
    const due = (() => { try { return K.due(P).length; } catch (e) { return 0; } })();
    const a = P.arena || {}, lead = (a.team || []).map(u => (a.coll || {})[u]).find(Boolean);
    const crit = lead && window.ARENA ? `<img class="kx-art" src="${window.ARENA.img(lead)}" alt="">` : I.arena();
    const ring = `<svg class="kx-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,.35)" stroke-width="10" fill="none"/><circle cx="50" cy="50" r="42" stroke="#fff27a" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${pct * 264} 264" transform="rotate(-90 50 50)"/></svg>`;
    const cart = (k, n, c, ico, sub, extra = '') => `<button class="kx-cart" data-kx="${k}" style="--c0:${c[0]};--c1:${c[1]}" aria-label="${esc(n)}"><span class="kx-shine"></span><span class="kx-ic">${ico}</span>${extra}<span class="kx-nm"><b>${esc(n)}</b><small>${esc(sub)}</small></span></button>`;
    const carts = [
      cart('path', 'Mi aventura', ['#3fd27e', '#13814a'], I.path(), `${Math.round(pct * 100)}% del plan de hoy`, `<span class="kx-pct">${ring}<b>${Math.round(pct * 100)}%</b></span>`),
      ...(K.gram ? [cart('escuela', 'Escuela de Idiomas', ['#ff9a3d', '#b4361d'], GI.gram, 'Gramática · Frases · Kanji', (() => { const s = K.kanji && K.kanji.stats(P); return s && s.rev ? `<span class="kx-pct" style="width:40px;height:40px;background:#e63946;border-radius:50%;box-shadow:0 0 0 3px #fff;color:#fff"><b style="font-size:15px">${s.rev > 99 ? '99+' : s.rev}</b></span>` : ''; })())] : []),
      ...(K.rpg ? [cart('rpg', 'El Nombre del Silencio', ['#d8324a', '#3a0a2a'], GI.rpg, (() => { const r = P.rpg; return r && (r.ch || r.st) ? `RPG · Capítulo ${Math.min(12, (r.ch || 0) + 1)}` : 'RPG · Historia épica'; })())] : []),
      cart('arena', 'Arena', ['#7a6bff', '#3523a8'], crit, Object.keys(a.coll || {}).length ? 'Batallas de criaturas' : 'Elige tu criatura'),
      ...GAMES.map(g => cart(g.k, g.n, g.c, g.ico(), g.sub))
    ].join('');
    const rb = (k, t, ico, badge = '') => `<button class="kx-rb" data-kx="${k}" aria-label="${esc(t)}"><span class="kx-rbi">${ico}${badge}</span><small>${esc(t)}</small></button>`;
    const av = P.photo ? `<img src="${esc(P.photo)}" alt="">` : (window.mascot ? window.mascot(P.masc || 'capi', 'happy', 40) : '');
    return `<div class="kx-hub">
      <div class="kx-bar"><button class="kx-me" data-kx="who" aria-label="Cambiar de jugador"><span class="kx-av">${av}</span><b>${esc(P.name)}</b></button>
        <div class="kx-chips">${P.streak && P.streak.n ? `<span class="kx-chip">${I.flame()}<b>${P.streak.n}</b></span>` : ''}<span class="kx-chip">${BI.coin}<b>${P.coins || 0}</b></span></div></div>
      <div class="kx-hello"><span class="kx-masc">${window.mascot ? window.mascot(P.masc || 'capi', 'happy', 70) : ''}</span><div class="kx-bub">¿A qué jugamos, <b>${esc(P.name)}</b>?</div></div>
      <div class="kx-rowwrap"><button class="kx-arr l" aria-label="Anterior">${BI.left}</button><div class="kx-row">${carts}</div><button class="kx-arr r" aria-label="Siguiente">${BI.right}</button></div>
      <div class="kx-rbs">${rb('cards', 'Repaso', I.cards(), due ? `<i class="kx-badge">${due > 99 ? '99+' : due}</i>` : '')}${rb('book', 'Sellos', I.stamp())}${rb('rank', 'Ranking', I.trophy())}${rb('me', 'Perfil', I.user())}${rb('who', 'Jugadores', PLAYERS)}</div>
    </div>`;
  };

  T.bindHub = (P, tab) => {
    P0 = P; document.body.classList.add('kx-hubon');
    const root = document.querySelector('.kx-hub'); if (!root) return;
    const row = root.querySelector('.kx-row'), carts = [...row.querySelectorAll('.kx-cart')], lbl = { textContent: '', parentElement: document.createElement('i') };
    let at = Math.max(0, Math.min(carts.length - 1, +(sessionStorage.kxAt || 0)));
    const sel = (i, quiet, smooth = true) => { i = Math.max(0, Math.min(carts.length - 1, i)); const ch = i !== at; at = i; sessionStorage.kxAt = i;
      carts.forEach((c, k) => c.classList.toggle('on', k === i)); lbl.textContent = carts[i].getAttribute('aria-label'); lbl.parentElement.classList.remove('pop'); void lbl.offsetWidth; lbl.parentElement.classList.add('pop');
      const c = carts[i], x = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; row.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'auto' }); if (ch && !quiet) S('move'); };
    const launch = (el) => { const k = el.dataset.kx, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (k === 'who') { S('back'); return tab('who'); }
      el.classList.add('kx-go'); S('select'); K.burst && K.burst(x, r.top + r.height * .35, 18);
      setTimeout(() => { el.classList.remove('kx-go');
        if (GM[k]) return T.iris(x, y, GM[k].c[1], () => openTitle(k, P));
        if (k === 'escuela' && K.gram) return T.iris(x, y, '#b4361d', () => K.gram.open('escuela', P));
        if (k === 'rpg' && K.rpg) return T.iris(x, y, '#3a0a2a', () => K.rpg.open(P));
        const col = getComputedStyle(el).getPropertyValue('--c1').trim() || '#3d8bff'; T.iris(x, y, col, () => tab(k)); }, 280); };
    carts.forEach((c, i) => c.addEventListener('click', (e) => { e.preventDefault(); if (i !== at) sel(i, true); launch(c); }));
    root.querySelectorAll('.kx-rb,.kx-me').forEach(b => b.addEventListener('click', () => launch(b)));
    root.querySelector('.kx-arr.l').onclick = () => sel(at - 1); root.querySelector('.kx-arr.r').onclick = () => sel(at + 1);
    // al deslizar con el dedo, se ilumina el que queda al centro
    let st = 0; row.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { const mid = row.scrollLeft + row.clientWidth / 2; let best = at, bd = 1e9;
      carts.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } }); if (best !== at) { at = best; sessionStorage.kxAt = at; carts.forEach((c, k) => c.classList.toggle('on', k === at)); lbl.textContent = carts[at].getAttribute('aria-label'); S('move'); } }, 120); }, { passive: true });
    const key = (e) => { if (!document.body.contains(root)) return window.removeEventListener('keydown', key);
      if (document.querySelector('.ov,.ar-ov,.kx-title,.modal,.gm')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); sel(at + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); sel(at - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); launch(carts[at]); } };
    window.addEventListener('keydown', key);
    requestAnimationFrame(() => sel(at, true, false));
  };

  // ---------- portada de cada juego (pantalla completa, fuera del menú principal) ----------
  const openTitle = (k, P) => {
    const g = GM[k]; if (!g) return; document.querySelectorAll('.kx-title').forEach(o => o.remove());
    const o = document.createElement('div'); o.className = 'kx-title kx-t-' + k; o.style.setProperty('--c0', g.c[0]); o.style.setProperty('--c1', g.c[1]);
    const btns = g.btns(); const pat = Array.from({ length: 14 }, (_, i) => `<span class="kx-pat" style="--i:${i};left:${(i * 37) % 100}%;top:${(i * 53) % 100}%">${g.ico()}</span>`).join('');
    o.innerHTML = `<div class="kx-rays"></div>${pat}
      <button class="kx-home" aria-label="Inicio">${BI.home}<small>Inicio</small></button>
      <div class="kx-tmain"><div class="kx-tico">${g.ico()}</div><h1 class="kx-tname">${esc(g.n)}</h1>
        <div class="kx-tbtns">${btns.map((b, i) => `<button class="kx-big ${b.c || ''}" data-i="${i}" style="--k:${i}"><span class="kx-bi">${b.i}</span><span class="kx-bt"><b>${esc(b.t)}</b>${b.s ? `<small>${esc(b.s)}</small>` : ''}</span></button>`).join('')}</div>
        <button class="kx-more">${BI.more}<span>Más opciones</span></button></div>`;
    document.body.appendChild(o); document.body.classList.add('kx-game'); S('start');
    o.querySelectorAll('.kx-big').forEach(b => b.onclick = () => { S('select'); b.classList.add('kx-go'); setTimeout(() => { b.classList.remove('kx-go'); btns[+b.dataset.i].go(P); }, 220); });
    o.querySelector('.kx-more').onclick = () => { S('tap'); g.more(P); };
    o.querySelector('.kx-home').onclick = () => { S('back'); const r = o.querySelector('.kx-home').getBoundingClientRect(); T.iris(r.left + r.width / 2, r.top + r.height / 2, '#2b2340', () => { o.remove(); document.body.classList.remove('kx-game'); K._tab && K._tab('hub'); }); };
    // mando o teclado: flechas arriba/abajo, Enter juega, Escape vuelve
    let f = 0; const bs = () => [...o.querySelectorAll('.kx-big,.kx-more')];
    const foc = (i) => { const l = bs(); f = (i + l.length) % l.length; l.forEach((b, j) => b.classList.toggle('hot', j === f)); };
    const key = (e) => { if (!document.body.contains(o)) return window.removeEventListener('keydown', key); if (document.querySelector('.ov,.ar-ov,.pz,.dm,.ch,.ld,.fz-cs,#fzov')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); foc(f + 1); S('move'); } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); foc(f - 1); S('move'); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bs()[f].click(); } else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); o.querySelector('.kx-home').click(); } };
    window.addEventListener('keydown', key); foc(0);
  };
  T.openTitle = openTitle;
  // al salir de un juego (Salir/terminar): directo al Inicio, sin la portada del juego (pedido de Mario)
  K.toHome = () => { document.querySelectorAll('.kx-title').forEach(o => o.remove()); document.body.classList.remove('kx-game'); K._tab && K._tab('hub'); window.scrollTo(0, 0); };

  // «Volver» de los menús de juego: regresa a la portada del juego (o al Inicio si no hay)
  G.menu = () => { if (!document.querySelector('.kx-title')) toTab('hub'); };

  // fuera del Inicio: sin barra de pestañas, solo un botón redondo «Inicio»
  const app = document.getElementById('app');
  const fix = () => { const tabs = app && app.querySelector('.tabs'), hub = !!(app && app.querySelector('.kx-hub'));
    document.body.classList.toggle('kx-hubon', hub);
    if (tabs && !hub) { document.querySelectorAll('.kx-title').forEach(o => o.remove()); document.body.classList.remove('kx-game'); }
    if (tabs && !hub && !app.querySelector('.kx-fhome')) { const b = document.createElement('button'); b.className = 'kx-fhome'; b.setAttribute('aria-label', 'Inicio'); b.innerHTML = BI.home + '<small>Inicio</small>';
      b.onclick = () => { S('back'); const r = b.getBoundingClientRect(); T.iris(r.left + r.width / 2, r.top + r.height / 2, '#2b2340', () => toTab('hub')); }; app.appendChild(b); } };
  if (app) new MutationObserver(fix).observe(app, { childList: true });
  // si la app se recarga dentro de un juego, la portada no debe quedarse sola encima de otra pestaña
  window.addEventListener('pageshow', () => { if (!document.querySelector('.kx-hub')) document.querySelectorAll('.kx-title').forEach(o => o.remove()); });
})();
