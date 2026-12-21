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
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('parchisMenu', 'vsc') }, { t: 'En familia', s: 'Pasando el turno', i: BI.fam, go: via('parchisMenu', 'loc'), c: 'blue' }, { t: 'Invitar a la familia', s: 'Cada quien en su aparato', i: BI.live, go: (P) => G.pzHost ? G.pzHost(P) : via('parchisMenu', 'liv')(P), c: 'gold' }], more: via('parchisMenu') },
    { k: 'domino', n: 'Dominó', c: ['#c98a4b', '#5a3317'], ico: () => I.domino(), sub: 'Doble seis',
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('dominoMenu', 'vsc') }, { t: 'En familia', s: 'Pasando el turno', i: BI.fam, go: via('dominoMenu', 'loc'), c: 'blue' }, { t: 'Invitar a la familia', s: 'Cada quien en su aparato', i: BI.live, go: (P) => G.dmHost ? G.dmHost(P) : via('dominoMenu', 'liv')(P), c: 'gold' }, { t: 'Aprender', i: BI.cap, go: via('dominoMenu', 'aca'), c: 'green' }], more: via('dominoMenu') },
    { k: 'chess', n: 'Ajedrez', c: ['#5d6a9c', '#1b2038'], ico: () => I.chess(), sub: 'Piensa tu jugada',
      btns: () => [{ t: 'Contra la compu', i: BI.bot, go: via('chessMenu', 'vsc') }, { t: 'En familia', s: 'Dos en este aparato', i: BI.fam, go: via('chessMenu', 'loc'), c: 'blue' }, { t: 'Invitar a la familia', s: 'Cada quien en su aparato', i: BI.live, go: (P) => G.chHost ? G.chHost(P) : via('chessMenu', 'liv')(P), c: 'gold' }, { t: 'Aprender', i: BI.cap, go: via('chessMenu', 'aca'), c: 'green' }], more: via('chessMenu') },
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

  // ---------- Inicio (v366, pedido de Mario 2026-12-20) ----------
  // Arriba al centro, el idioma como lo principal; debajo, los juegos libres (sin cuadros) con su imagen de entrada.
  // Criaturas, Repaso, Logros, Vitrina, Sellos y lo demás viven solo en la barra de abajo (dock).
  const ART = (k) => `img/inicio/${k}-v1.webp`;
  const GLIST = [
    { k: 'arena', n: 'Arena', art: 'arena', c: '#3523a8' },
    { k: 'rpg', n: 'El Nombre del Silencio', art: 'rpg', c: '#3a0a2a', need: () => !!(K.rpgJ || K.rpg) },
    { k: 'fiesta', n: 'Fiesta Kotodama', art: 'fiesta', c: '#8f3bff' },
    { k: 'parchis', n: 'Parchís', art: 'parchis', c: '#c4232f' },
    { k: 'domino', n: 'Dominó', art: 'domino', c: '#5a3317' },
    { k: 'chess', n: 'Ajedrez', art: 'ajedrez', c: '#1b2038' },
    { k: 'liar', n: 'Dados mentirosos', art: 'dados', c: '#4a1a0c' }
  ];
  const chev = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  T.hubHTML = (P) => {
    P0 = P; let ps = null; try { ps = K.planStatus(P); } catch (e) { }
    const pct = ps ? (Math.min(1, ps.min / ps.pl.min) + Math.min(1, ps.les / ps.pl.les) + (ps.revNeed ? Math.min(1, ps.rev / ps.revNeed) : 1)) / 3 : 0;
    const L = K.lang(P.lang), lv = (() => { try { const t = K.levelLabel(P); return t.startsWith(L.exam) ? t : L.exam + ' ' + t; } catch (e) { return ''; } })();
    const av = P.photo ? `<img src="${esc(P.photo)}" alt="">` : (window.mascot ? window.mascot(P.masc || 'capi', 'happy', 40) : '');
    const games = GLIST.filter(g => !g.need || g.need()).map((g, i) => `<button class="kh-g" data-kx="${g.k}" style="--k:${i};--gc:${g.c}" aria-label="${esc(g.n)}"><span class="kh-gi"><i class="kh-sh"></i><img src="${ART(g.art)}" alt="" draggable="false"></span><b>${esc(g.n)}</b></button>`).join('');
    return `<div class="kx-hub kh">
      <div class="kx-bar"><button class="kx-me" data-kx="who" aria-label="Cambiar de jugador"><span class="kx-av">${av}</span><b>${esc(P.name)}</b></button>
        <div class="kx-chips">${P.streak && P.streak.n ? `<span class="kx-chip">${I.flame()}<b>${P.streak.n}</b></span>` : ''}<span class="kx-chip">${BI.coin}<b>${P.coins || 0}</b></span></div></div>
      <section class="kh-hero">
        <button class="kh-art" data-kx="path" aria-label="Mi aventura"><i class="kh-rays"></i><img src="${ART('idioma')}" alt="" draggable="false"></button>
        <div class="kh-info">
          <button class="kh-lang" data-kx="lang" aria-label="Cambiar de idioma">${L.flag}<b>${esc(L.name)}</b>${chev}</button>
          <div class="kh-lvl"><span>${esc(lv)}</span></div>
          <div class="kh-plan"><div class="kh-bar"><i style="width:${Math.round(pct * 100)}%"></i></div><small>${ps && ps.met ? 'Plan de hoy cumplido' : `${Math.round(pct * 100)}% del plan de hoy`}</small></div>
          <button class="kh-go" data-kx="path"><span class="kh-goi">${BI.play}</span><b>${P.node || P.placed ? 'Continuar' : 'Empezar'}</b></button>
        </div>
      </section>
      <div class="kh-sec"><i></i><span>Juegos</span><i></i></div>
      <div class="kh-gwrap"><div class="kh-games">${games}</div></div>
    </div>`;
  };

  T.bindHub = (P, tab) => {
    P0 = P; document.body.classList.add('kx-hubon');
    const root = document.querySelector('.kx-hub'); if (!root) return;
    const row = root.querySelector('.kh-games'), gs = [...row.querySelectorAll('.kh-g')], go = root.querySelector('.kh-go');
    const items = [go, ...gs]; // 0 = idioma, 1.. = juegos
    let at = Math.max(0, Math.min(items.length - 1, +(sessionStorage.kxAt || 0)));
    const sel = (i, quiet) => { i = Math.max(0, Math.min(items.length - 1, i)); const ch = i !== at; at = i; sessionStorage.kxAt = i;
      items.forEach((c, k) => c.classList.toggle('on', k === i));
      if (i > 0) { const c = items[i]; row.scrollTo({ left: c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); }
      if (ch && !quiet) S('move'); };
    const launch = (el) => { const k = el.dataset.kx, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (k === 'who') { S('back'); return tab('who'); }
      if (k === 'lang') { S('tap'); return K.pickLang ? K.pickLang(P) : tab('path'); }
      el.classList.add('kx-go'); S('select'); K.burst && K.burst(x, r.top + r.height * .35, 18);
      const g = GLIST.find(q => q.k === k);
      setTimeout(() => { el.classList.remove('kx-go');
        if (GM[k]) return T.iris(x, y, GM[k].c[1], () => openTitle(k, P));
        if (k === 'rpg' && (K.rpgJ || K.rpg)) return T.iris(x, y, '#3a0a2a', () => (K.rpgJ ? K.rpgJ.open(P) : K.rpg.open(P)));
        T.iris(x, y, g ? g.c : '#13814a', () => tab(k)); }, 260); };
    root.querySelectorAll('[data-kx]').forEach(b => b.addEventListener('click', (e) => { e.preventDefault(); const i = items.indexOf(b); if (i >= 0 && i !== at) sel(i, true); launch(b); }));
    const key = (e) => { if (!document.body.contains(root)) return window.removeEventListener('keydown', key);
      if (document.querySelector('.ov,.ar-ov,.kx-title,.modal,.gm,.vt,.lg-ov,.kd-sheet')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); sel(at === 0 ? 1 : at + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); sel(Math.max(at === 1 ? 1 : 0, at - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel(0); } else if (e.key === 'ArrowDown') { e.preventDefault(); if (at === 0) sel(+(sessionStorage.kxG || 1)); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); launch(items[at]); }
      if (at > 0) sessionStorage.kxG = at; };
    window.addEventListener('keydown', key);
    requestAnimationFrame(() => { sel(at, true); if (at > 0) { const c = items[at]; row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; } });
    dock.show('hub');
  };

  // ---------- barra de abajo (dock): Inicio, Criaturas, Repaso, Logros, Vitrina, Sellos, Más ----------
  const DI = {
    home: I.home(),
    crit: '<svg viewBox="0 0 48 48"><g stroke="#2b2340" stroke-width="2.6" stroke-linejoin="round"><ellipse cx="24" cy="29" rx="12" ry="11" fill="#ff8a3d"/><ellipse cx="11" cy="17" rx="5" ry="6" fill="#ff8a3d" transform="rotate(-18 11 17)"/><ellipse cx="19.5" cy="10.5" rx="5" ry="6.2" fill="#ff8a3d"/><ellipse cx="28.5" cy="10.5" rx="5" ry="6.2" fill="#ff8a3d"/><ellipse cx="37" cy="17" rx="5" ry="6" fill="#ff8a3d" transform="rotate(18 37 17)"/></g><ellipse cx="20" cy="25" rx="4" ry="2.4" fill="#fff" opacity=".55"/></svg>',
    cards: I.cards(),
    logros: '<svg viewBox="0 0 48 48"><g stroke="#2b2340" stroke-width="2.4" stroke-linejoin="round"><path d="M14 3h8l4 14h-8z" fill="#3d8bff"/><path d="M34 3h-8l-4 14h8z" fill="#e8453c"/><circle cx="24" cy="29" r="14" fill="#ffcf3a"/><circle cx="24" cy="29" r="9.5" fill="#ffe07a" stroke-width="1.8"/></g><path d="M24 22.5l2 4.3 4.6.5-3.4 3.1.9 4.6-4.1-2.4-4.1 2.4.9-4.6-3.4-3.1 4.6-.5z" fill="#e0a100"/></svg>',
    vit: '<svg viewBox="0 0 48 48"><g stroke="#2b2340" stroke-width="2.4" stroke-linejoin="round"><rect x="6" y="4" width="36" height="40" rx="5" fill="#8a2433"/><rect x="10" y="8" width="28" height="32" rx="2.5" fill="#e9f3ff"/><path d="M10 24h28" fill="none"/><path d="M17 12h8v5c0 3-2 4.5-4 4.5s-4-1.5-4-4.5z" fill="#ffcf3a" stroke-width="1.8"/><circle cx="31" cy="16.5" r="4" fill="#c0c7d6" stroke-width="1.8"/><path d="M15 36l3-8 3 8zM27 36h7l-3.5-7z" fill="#e8a25a" stroke-width="1.8"/></g></svg>',
    stamp: I.stamp(),
    more: '<svg viewBox="0 0 48 48"><g stroke="#2b2340" stroke-width="2.4"><rect x="6" y="6" width="15" height="15" rx="5" fill="#3fd27e"/><rect x="27" y="6" width="15" height="15" rx="5" fill="#3d8bff"/><rect x="6" y="27" width="15" height="15" rx="5" fill="#ffcf3a"/><rect x="27" y="27" width="15" height="15" rx="5" fill="#ff5d9e"/></g></svg>'
  };
  const DOCK = [['hub', 'Inicio', 'home'], ['crit', 'Criaturas', 'crit'], ['cards', 'Repaso', 'cards'], ['logros', 'Logros', 'logros'], ['vit', 'Vitrina', 'vit'], ['book', 'Sellos', 'stamp'], ['more', 'Más', 'more']];
  K.LOGROS_TAB = true; // el hilo de logros quita su botón temporal cuando existe esta pestaña
  const closeAll = () => { document.querySelectorAll('.kx-title,.ar-ov,.vt,.lg-ov,.kd-sheet').forEach(o => o.remove()); document.body.classList.remove('kx-game'); };
  const dock = {
    el: null, cur: 'hub',
    make() { if (this.el && document.body.contains(this.el)) return this.el;
      const d = document.createElement('nav'); d.className = 'kd-dock'; d.setAttribute('aria-label', 'Menú');
      d.innerHTML = DOCK.map(([k, t, ic]) => `<button class="kd-b" data-kd="${k}" aria-label="${t}"><span class="kd-i">${DI[ic]}<i class="kd-badge"></i></span><small>${t}</small></button>`).join('');
      d.querySelectorAll('.kd-b').forEach(b => b.onclick = () => this.go(b.dataset.kd, b));
      document.body.appendChild(d); this.el = d; return d; },
    show(k) { const d = this.make(); this.cur = k; document.body.classList.add('kd-on'); d.querySelectorAll('.kd-b').forEach(b => b.classList.toggle('on', b.dataset.kd === k)); this.badges(); },
    hide() { document.body.classList.remove('kd-on'); },
    badges() { const P = K.cur(); if (!P || !this.el) return; const set = (k, n) => { const i = this.el.querySelector(`[data-kd="${k}"] .kd-badge`); if (i) { i.textContent = n > 99 ? '99+' : n || ''; i.classList.toggle('on', !!n); } };
      try { set('cards', K.due(P).length); } catch (e) { }
      try { set('logros', K.LOGROS && K.LOGROS.ready ? K.LOGROS.ready(P) : 0); } catch (e) { }
      try { set('vit', ((P.vit || {}).nw || []).length); } catch (e) { }
      try { set('more', K.VIT && K.VIT.giftReady && K.VIT.giftReady(P) ? 1 : 0); } catch (e) { } },
    go(k, b) { const P = K.cur(); if (!P) return; if (b) { b.classList.remove('kd-pop'); void b.offsetWidth; b.classList.add('kd-pop'); }
      if (k === 'more') { S('tap'); return more(P); }
      S(k === 'hub' ? 'back' : 'select'); closeAll();
      if (k === 'hub' || k === 'cards' || k === 'book') { toTab(k); return; }
      if (k === 'crit') { if (!Object.keys((P.arena || {}).coll || {}).length || !K.arenaUI) return toTab('arena'); if (this.cur !== 'hub') toTab('hub'); this.show('crit'); return K.arenaUI.coll(P, () => { this.show('hub'); }); }
      if (k === 'logros') { if (K.LOGROS && K.LOGROS.open) { this.show('logros'); return K.LOGROS.open(P); } return K.toast && K.toast('Los logros llegan muy pronto'); }
      if (k === 'vit') { if (K.VIT) { this.show('vit'); return K.VIT.open(P, 'tr'); } }
    }
  };
  K.dock = dock;
  const more = (P) => { document.querySelectorAll('.kd-sheet').forEach(o => o.remove());
    const gift = K.VIT && K.VIT.giftReady && K.VIT.giftReady(P);
    const it = [['rank', 'Ranking', I.trophy()], ['me', 'Perfil', I.user()], ['gift', gift ? '¡Regalo del día!' : 'Regalo del día', DI.logros.replace(/#ffcf3a/g, '#ff6b8a')], ['who', 'Cambiar de jugador', PLAYERS]];
    const o = document.createElement('div'); o.className = 'kd-sheet';
    o.innerHTML = `<div class="kd-sbg"></div><div class="kd-card">${it.map(([k, t, ic], i) => `<button class="kd-sb ${k === 'gift' && gift ? 'hot' : ''}" data-m="${k}" style="--k:${i}"><span class="kd-i">${ic}</span><b>${t}</b></button>`).join('')}</div>`;
    document.body.appendChild(o);
    const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 200); };
    o.querySelector('.kd-sbg').onclick = () => { S('back'); close(); };
    o.querySelectorAll('.kd-sb').forEach(b => b.onclick = () => { const k = b.dataset.m; S('select'); o.remove();
      if (k === 'gift') { if (!K.VIT) return; return gift ? K.VIT.gift(P, () => dock.badges()) : K.VIT.open(P, 'gf'); }
      if (k === 'who') { closeAll(); dock.hide(); return K.renderWho ? K.renderWho() : toTab('hub'); }
      toTab(k); }); };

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
      b.onclick = () => { S('back'); const r = b.getBoundingClientRect(); T.iris(r.left + r.width / 2, r.top + r.height / 2, '#2b2340', () => toTab('hub')); }; app.appendChild(b); }
    // la barra de abajo se ve en el Inicio y en sus pestañas (Repaso, Sellos, Ranking, Perfil); en juegos y lecciones no
    const on = tabs && tabs.querySelector('button.on'), kt = app.querySelector('[data-ktab]'), tk = hub ? 'hub' : on ? on.dataset.tab : kt && kt.dataset.ktab;
    if (tabs && ['hub', 'cards', 'book', 'rank', 'me'].includes(tk)) dock.show(tk === 'rank' || tk === 'me' ? 'more' : tk); else dock.hide(); };
  if (app) new MutationObserver(fix).observe(app, { childList: true });
  // al cerrar Criaturas, Logros o Vitrina encima del Inicio, la barra vuelve a marcar «Inicio»
  new MutationObserver(() => { if (['crit', 'logros', 'vit'].includes(dock.cur) && !document.querySelector('.ar-ov,.vt,.lg-ov') && document.querySelector('.kx-hub')) dock.show('hub'); }).observe(document.body, { childList: true });
  // si la app se recarga dentro de un juego, la portada no debe quedarse sola encima de otra pestaña
  window.addEventListener('pageshow', () => { if (!document.querySelector('.kx-hub')) document.querySelectorAll('.kx-title').forEach(o => o.remove()); });
})();
