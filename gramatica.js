// Kotodama · Dojo de Gramática «Palabras con alma» y Frases Omamori (pedido de Mario, 2026-12-19).
// Idea: cada tipo de palabra es un espíritu (kotodama) con forma y color propios (símbolos de gramática Montessori):
// la gramática se VE. Clase corta con Sensei Tanu → 8 retos (Caldero, Puente, Ojo del Espíritu, Caza del Oni, Jefe)
// → los espíritus se fusionan en el Kotodama de la regla, que queda en el Libro de Kotodama (tu cuaderno de gramática).
// Frases: bolsitas omamori por situación; cada frase se borda (3 hilos) jugando «¿Qué dirías?», «¿Qué oíste?» y «Arma la frase».
// Datos: gramatica-datos.js (KGRAM, KFRASES). Guardado: P.gram[lang][clase] = estrellas, P.frs[lang]['cat.i'] = hilos (0-3).
(function () {
  const K = window.K; if (!K || !window.KGRAM) return;
  const GD = window.KGRAM, FD = window.KFRASES;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = (n, ...a) => { try { K.sfx && K.sfx[n] && K.sfx[n](...a); } catch (e) { } };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const VOICE = { en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', fr: 'fr-FR', it: 'it-IT', pt: 'pt-BR' };
  const voice = (l) => { try { return (window.CONTENT && window.CONTENT[l] && window.CONTENT[l].voice) || VOICE[l] || 'en-US'; } catch (e) { return VOICE[l] || 'en-US'; } };
  const say = (t, l, slow) => { try { K.speak(t, voice(l), slow); } catch (e) { } };
  const cjk = (l) => l === 'ja' || l === 'zh';
  const mascot = (id, mood, size) => window.mascot ? window.mascot(id, mood, size) : '';

  // ---------- espíritus: forma y color por tipo de palabra ----------
  const TAG = {
    n: { t: 'Cosa', d: 'sustantivo', c: '#2b2d42', sh: 'M20 3 L38 36 L2 36 Z' },
    p: { t: 'Persona', d: 'pronombre', c: '#7b3fbf', sh: 'M20 6 L35 35 L5 35 Z' },
    v: { t: 'Acción', d: 'verbo', c: '#e63946', sh: 'C' },
    a: { t: 'Cómo es', d: 'adjetivo', c: '#1d5be0', sh: 'M20 9 L33 35 L7 35 Z' },
    d: { t: 'Señalador', d: 'artículo, número', c: '#4aa8ec', sh: 'M20 14 L31 35 L9 35 Z' },
    x: { t: 'Pegamento', d: 'partícula', c: '#eaa800', sh: 'M20 3 L37 20 L20 37 L3 20 Z' },
    r: { t: 'Puente', d: 'preposición', c: '#22a08f', sh: 'M27 5 A16 16 0 1 0 27 35 A12.5 12.5 0 1 1 27 5 Z' },
    b: { t: 'Cómo lo hace', d: 'adverbio', c: '#f77f00', sh: 'c' },
    q: { t: 'Pregunta o «no»', d: 'interrogación, negación', c: '#ff4f9a', sh: 'M20 3 L24.7 14.5 L37 15.3 L27.6 23.4 L30.6 35.5 L20 28.8 L9.4 35.5 L12.4 23.4 L3 15.3 L15.3 14.5 Z' }
  };
  const spirit = (tag, size = 34, mood = '') => {
    const T = TAG[tag] || TAG.n, sh = T.sh;
    const body = sh === 'C' ? `<circle cx="20" cy="21" r="16" fill="${T.c}"/>` : sh === 'c' ? `<circle cx="20" cy="24" r="12" fill="${T.c}"/>` : `<path d="${sh}" fill="${T.c}" stroke-linejoin="round"/>`;
    const ey = tag === 'q' ? 21 : tag === 'x' ? 20 : tag === 'b' ? 24 : 25, ex = tag === 'b' ? 4.4 : 5;
    const sad = mood === 'sad';
    return `<svg class="gs-sp gsp-${tag} ${mood ? 'gsp-' + mood : ''}" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">
      <g class="gs-bod">${body}
      <ellipse cx="14" cy="${ey - 6}" rx="3" ry="1.6" fill="#fff" opacity=".35"/>
      <g class="gs-eyes"><ellipse cx="${20 - ex}" cy="${ey}" rx="2.6" ry="${sad ? 1.2 : 3}" fill="#fff"/><ellipse cx="${20 + ex}" cy="${ey}" rx="2.6" ry="${sad ? 1.2 : 3}" fill="#fff"/>
      <circle cx="${20 - ex + .5}" cy="${ey + .6}" r="1.4" fill="#1a1428"/><circle cx="${20 + ex + .5}" cy="${ey + .6}" r="1.4" fill="#1a1428"/></g>
      <ellipse cx="${20 - ex - 3}" cy="${ey + 4}" rx="2" ry="1.1" fill="#ff9fb8" opacity=".75"/><ellipse cx="${20 + ex + 3}" cy="${ey + 4}" rx="2" ry="1.1" fill="#ff9fb8" opacity=".75"/>
      ${sad ? `<path d="M${18} ${ey + 6} q2 -1.6 4 0" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>` : `<path d="M${18} ${ey + 4.6} q2 2 4 0" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>`}</g></svg>`;
  };
  // emblema grande de una regla (el Kotodama que se gana)
  const orb = (k, c0 = '#ffd36b', c1 = '#ff7a59', size = 120) => `<svg class="gm-orb" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><defs>
    <radialGradient id="go${k.charCodeAt(0)}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient></defs>
    <path d="M60 10 C88 10 108 30 106 60 C104 92 84 110 60 110 C30 110 12 90 14 60 C16 34 30 14 50 12 C44 4 56 0 60 10Z" fill="url(#go${k.charCodeAt(0)})" stroke="#fff" stroke-width="3"/>
    <path d="M18 70 C10 82 16 96 4 104 C22 104 30 94 30 84" fill="${c1}" opacity=".85"/>
    <ellipse cx="42" cy="34" rx="12" ry="7" fill="#fff" opacity=".5"/>
    <ellipse cx="46" cy="72" rx="5" ry="6.5" fill="#2b1d3a"/><ellipse cx="74" cy="72" rx="5" ry="6.5" fill="#2b1d3a"/><circle cx="48" cy="69.5" r="2" fill="#fff"/><circle cx="76" cy="69.5" r="2" fill="#fff"/>
    <ellipse cx="36" cy="82" rx="6" ry="3.4" fill="#ff8fb0" opacity=".7"/><ellipse cx="84" cy="82" rx="6" ry="3.4" fill="#ff8fb0" opacity=".7"/>
    <path d="M54 84 q6 6 12 0" stroke="#2b1d3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <text x="60" y="52" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" stroke="#2b1d3a" stroke-width="1.2" paint-order="stroke" font-family="'Hiragino Mincho ProN','Noto Serif JP',serif">${esc(k)}</text></svg>`;
  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5" fill="rgba(255,255,255,.3)"/><path d="M10 20v-5h4v5"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
    star: (on) => `<svg viewBox="0 0 24 24" class="gm-st ${on ? 'on' : ''}"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`,
    heart: (on) => `<svg viewBox="0 0 30 36" class="gm-lan ${on ? 'on' : ''}"><path d="M15 2v4" stroke="#5a3a1a" stroke-width="2"/><rect x="8" y="5" width="14" height="3" rx="1.5" fill="#3a2614"/><ellipse cx="15" cy="19" rx="11" ry="11.5" class="gm-lanb"/><path d="M6 15h18M5 20h20M6 25h18" stroke="rgba(90,30,10,.35)" stroke-width="1.2"/><rect x="9" y="29.5" width="12" height="3" rx="1.5" fill="#3a2614"/></svg>`,
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4z" fill="rgba(255,255,255,.25)"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H20z" fill="rgba(255,255,255,.25)"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>'
  };

  // ---------- datos ----------
  const tok = (s) => { const m = String(s).match(/^(.*?)(?:=(.*?))?:([a-z])(\*)?$/); if (!m) return { w: s, ro: '', tag: 'n', star: false }; return { w: m[1].replace(/_/g, ' '), ro: (m[2] || '').replace(/_/g, ' '), tag: m[3], star: !!m[4] }; };
  const alt = (s) => { const [w, ro] = s.split('='); return { w: w.replace(/_/g, ' '), ro: (ro || '').replace(/_/g, ' ') }; };
  const sent = (row) => { const toks = row[0].split(' ').map(tok); return { toks, alts: (row[1] || '').split('|').filter(Boolean).map(alt), es: row[2], si: Math.max(0, toks.findIndex(t => t.star)) }; };
  const joinW = (lang, ws) => cjk(lang) ? ws.join('') : ws.reduce((a, b) => !a ? b : /['’]$/.test(a) ? a + b : a + ' ' + b, '');
  const textOf = (lang, toks) => joinW(lang, toks.map(t => t.w));
  const roOf = (toks) => toks.map(t => t.ro).filter(Boolean).join(' ');
  const lessons = (lang) => GD[lang] || GD.en;
  const LI = { en: 2, ja: 3, zh: 4, fr: 5, it: 6, pt: 7 };
  const phrases = (lang, cat) => (FD.f[cat] || []).map((r, i) => { const [w, ro] = String(r[LI[lang] || 2]).split('|'); return { key: cat + '.' + i, sit: r[0], es: r[1], w, ro: ro || '' }; });
  const store = (P, k) => { P[k] = P[k] || {}; return P[k][P.lang] = P[k][P.lang] || {}; };

  // ---------- capa a pantalla completa ----------
  let ov = null, P = null, onKey = null;
  let FROM = null; const back = () => FROM === 'path' ? close() : escuela();
  const close = () => { if (!ov) return; ov.remove(); ov = null; K.inLesson = false; document.body.classList.remove('kx-game', 'gm-on'); if (onKey) window.removeEventListener('keydown', onKey); onKey = null; try { speechSynthesis.cancel(); } catch (e) { } if (FROM === 'path' && K._tab) { FROM = null; K._tab('path'); } else if (K.toHome) K.toHome(); else if (K._tab) K._tab('hub'); };
  const mount = (cls, html) => {
    if (!ov) { ov = document.createElement('div'); document.body.appendChild(ov); document.body.classList.add('kx-game', 'gm-on'); K.inLesson = true;
      onKey = (e) => { if (e.key === 'Escape' && ov) { e.preventDefault(); const b = ov.querySelector('[data-g=back]'); if (b) b.click(); } }; window.addEventListener('keydown', onKey); }
    ov.className = 'gm ' + cls; ov.innerHTML = html; ov.scrollTop = 0; return ov;
  };
  const $ = (s) => ov && ov.querySelector(s), $$ = (s) => ov ? [...ov.querySelectorAll(s)] : [];
  const topbar = (title, sub, backTo) => `<div class="gm-top"><button class="gm-home" data-g="back" aria-label="${backTo ? 'Volver' : 'Inicio'}">${backTo ? IC.back : IC.home}<small>${backTo ? 'Volver' : 'Inicio'}</small></button>
    <div class="gm-tt"><b>${title}</b><small>${sub}</small></div><span class="gm-chip">${K.lang(P.lang).sub ? esc(K.lang(P.lang).name) : ''}</span></div>`;

  // ficha de palabra con su espíritu
  const chip = (lang, t, extra = '', attrs = '') => `<button class="gm-w gw-${t.tag} ${extra}" ${attrs} style="--tc:${(TAG[t.tag] || TAG.n).c}"><span class="gm-ws">${spirit(t.tag, 34)}</span><span class="gm-wt"><b>${esc(t.w)}</b>${cjk(lang) && t.ro ? `<small>${esc(t.ro)}</small>` : ''}</span></button>`;
  const sentRow = (lang, toks, opt = {}) => `<div class="gm-sent ${cjk(lang) ? 'cjk' : ''}">${toks.map((t, i) => opt.gap === i ? `<span class="gm-gap" style="--tc:${(TAG[t.tag] || TAG.n).c}">${spirit(t.tag, 30, 'sleep')}<i>?</i></span>` : chip(lang, t, opt.cls || '', `data-i="${i}"`)).join('')}</div>`;

  // ================= DOJO DE GRAMÁTICA =================
  const dojo = () => {
    const ls = lessons(P.lang), st = store(P, 'gram');
    let open = true; const cards = ls.map((l, i) => { const s = st[l.id] || 0, lock = !open; if (!s) open = false;
      return `<button class="gm-ema ${lock ? 'lock' : ''} ${s ? 'done' : ''} ${!lock && !s ? 'cur' : ''}" data-l="${i}" style="--k:${i}">
        <span class="gm-emk">${lock ? IC.lock : esc(l.k)}</span><span class="gm-emt"><small>Clase ${i + 1}</small><b>${esc(l.t)}</b><i>${esc(l.sub)}</i></span>
        <span class="gm-ems">${[1, 2, 3].map(n => IC.star(s >= n)).join('')}</span>${!lock && !s ? '<span class="gm-go">¡Entra!</span>' : ''}</button>`; }).join('');
    const got = ls.filter(l => st[l.id]).length;
    mount('gm-dojo', `<div class="gm-bg dojo"></div>${topbar('Dojo de Gramática', 'Palabras con alma · ' + esc(K.lang(P.lang).name), true)}
      <div class="gm-wrap">
        <div class="gm-hello">${mascot('tanu', 'happy', 92)}<div class="gm-bub">Aquí las palabras tienen <b>alma</b>. Cada tipo es un espíritu con su forma: aprende cómo se juntan y ganarás su <b>Kotodama</b>.</div></div>
        <div class="gm-tabs"><button class="on" data-tb="c">Clases</button><button data-tb="b">${IC.book} Libro de Kotodama <em>${got}/${ls.length}</em></button><button data-tb="e">Los espíritus</button></div>
        <div class="gm-pane" data-p="c"><div class="gm-path">${cards}</div></div>
        <div class="gm-pane" data-p="b" hidden>${book(ls, st)}</div>
        <div class="gm-pane" data-p="e" hidden>${legend()}</div>
      </div>`);
    $('[data-g=back]').onclick = () => { back(); };
    $$('[data-tb]').forEach(b => b.onclick = () => { S('tap'); $$('[data-tb]').forEach(x => x.classList.toggle('on', x === b)); $$('[data-p]').forEach(p => p.hidden = p.dataset.p !== b.dataset.tb); });
    $$('.gm-ema').forEach(b => b.onclick = () => { if (b.classList.contains('lock')) { S('wrong'); K.toast && K.toast('Gana al menos 1 estrella en la clase anterior'); return; } S('flip'); clase(+b.dataset.l); });
    $$('[data-say]').forEach(b => b.onclick = (e) => { e.stopPropagation(); say(b.dataset.say, P.lang); });
    const cur = $('.gm-ema.cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
  };
  const book = (ls, st) => `<p class="gm-note">Cada Kotodama que ganas guarda su regla. Este libro es tu cuaderno de gramática: vuelve cuando lo necesites.</p><div class="gm-book">${ls.map(l => { const s = st[l.id] || 0;
    if (!s) return `<div class="gm-kc off"><div class="gm-kco">${orb('?', '#d8d2e6', '#8f86a6', 78)}</div><div><b>???</b><small>Gana la clase «${esc(l.t)}»</small></div></div>`;
    const ex = sent(l.s[0]), tx = textOf(P.lang, ex.toks);
    return `<div class="gm-kc s${s}"><div class="gm-kco">${orb(l.k, s >= 3 ? '#ffe27a' : '#ffd0a0', s >= 3 ? '#ff8a1e' : '#e07a5f', 78)}</div><div><b>${esc(l.t)} <span class="gm-kst">${[1, 2, 3].map(n => IC.star(s >= n)).join('')}</span></b>
      <p>${l.r}</p><button class="gm-ex" data-say="${esc(tx)}">${IC.spk}<span>${esc(tx)}</span><small>${esc(ex.es)}</small></button></div></div>`; }).join('')}</div>`;
  const legend = () => `<p class="gm-note">Así se ve cada tipo de palabra (son los símbolos de gramática Montessori, con cara). Si sabes qué espíritu es una palabra, sabes dónde va.</p>
    <div class="gm-leg">${Object.entries(TAG).map(([k, T]) => `<div class="gm-lg">${spirit(k, 54)}<b style="color:${T.c}">${esc(T.t)}</b><small>${esc(T.d)}</small></div>`).join('')}</div>`;

  // ---------- clase: explicación corta con Sensei Tanu ----------
  const clase = (li) => {
    const L = lessons(P.lang)[li], ss = L.s.map(sent), t0 = Date.now();
    const tags = [...new Set(ss.flatMap(s => s.toks.map(t => t.tag)))];
    const ex = ss.slice(0, 2).map(s => { const tx = textOf(P.lang, s.toks); return `<div class="gm-exs">${sentRow(P.lang, s.toks.map(t => Object.assign({}, t)), { cls: 'still' })}
      <div class="gm-exf"><button class="gm-spk" data-say="${esc(tx)}" aria-label="Escuchar">${IC.spk}</button><span>${esc(s.es)}</span></div></div>`; }).join('');
    mount('gm-clase', `<div class="gm-bg dojo"></div>${topbar('Clase ' + (li + 1) + ': ' + esc(L.t), esc(L.sub), true)}
      <div class="gm-wrap"><div class="gm-board">
        <div class="gm-sensei">${mascot('tanu', 'wow', 110)}<span class="gm-kan">${esc(L.k)}</span></div>
        <div class="gm-rule"><small>Sensei Tanu explica</small><p>${L.r}</p></div>
        ${ex}
        <div class="gm-tip"><b>Truco del dojo</b> ${esc(L.tip)}</div>
        <div class="gm-legmini">${tags.map(k => `<span>${spirit(k, 26)}<small>${esc(TAG[k].t)}</small></span>`).join('')}</div>
        <button class="gm-big" data-g="go">${IC.play}<span><b>¡A entrenar!</b><small>8 retos · 3 faroles de vida</small></span></button>
      </div></div>`);
    $('[data-g=back]').onclick = () => { dojo(); };
    $$('[data-say]').forEach(b => b.onclick = () => { S('tap'); say(b.dataset.say, P.lang); });
    $$('.gm-exs .gm-w').forEach(b => b.onclick = () => { S('tap'); const t = b.querySelector('b').textContent; say(t, P.lang); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
    $('[data-g=go]').onclick = () => { S('bell'); run(li, Math.min(60, (Date.now() - t0) / 1000)); };
    setTimeout(() => { const b = $('[data-say]'); if (b && ov && ov.classList.contains('gm-clase')) say(b.dataset.say, P.lang); }, 700);
  };

  // ---------- partida de retos ----------
  let R = null;
  const plan = (L) => {
    const ss = shuffle(L.s.map(sent)); const long = ss.slice().sort((a, b) => b.toks.length - a.toks.length);
    const boss = long.find(s => s !== ss[5]) || long[0];
    return [['cal', ss[0]], ['pte', ss[1]], ['ojo', ss[2]], ['cal', ss[3]], ['oni', ss[4]], ['pte', ss[5]], ['oni', ss[1]], ['jefe', boss]].map(([t, s]) => ({ t, s }));
  };
  const run = (li, readSecs) => {
    const L = lessons(P.lang)[li];
    R = { kind: 'gram', li, L, q: plan(L), i: 0, hearts: 3, ok: 0, tot: 0, eff: readSecs || 0, fast: 0, xp: 0, coins: 0, combo: 0, best: 0, retried: new Set(), qs: 0 };
    round();
  };
  const hud = () => `<div class="gm-hud"><button class="gm-x" data-g="back" aria-label="Salir">${IC.back}</button>
    <div class="gm-prog"><i style="width:${Math.round(R.i / R.q.length * 100)}%"></i></div>
    ${R.kind === 'gram' ? `<div class="gm-lans">${[0, 1, 2].map(n => IC.heart(n < R.hearts)).join('')}</div>` : `<div class="gm-omi">${omamori(R.cat, 34)}</div>`}
    ${R.combo >= 3 ? `<span class="gm-combo">×${R.combo}</span>` : ''}</div>`;
  const quitAsk = () => { S('tap'); const m = document.createElement('div'); m.className = 'gm-ask'; m.innerHTML = `<div><b>¿Salir del reto?</b><p>Lo que llevas no se guarda.</p><button class="gm-btn" data-a="n">Seguir jugando</button><button class="gm-btn red" data-a="y">Salir</button></div>`;
    ov.appendChild(m); m.querySelector('[data-a=n]').onclick = () => m.remove(); m.querySelector('[data-a=y]').onclick = () => { R = null; m.remove(); (ov.dataset.from === 'fr' ? frasesHome : dojo)(); }; };

  const round = () => {
    const Q = R.q[R.i]; if (!Q) return end();
    R.qs = Date.now(); R.lock = false;
    const fn = { cal: rCal, pte: rPte, jefe: rPte, ojo: rOjo, oni: rOni, sit: rSit, oido: rOido, arma: rPte }[Q.t];
    fn(Q);
    ov.dataset.from = R.kind === 'gram' ? 'gr' : 'fr';
    const x = $('[data-g=back]'); if (x) x.onclick = quitAsk;
  };
  const frame = (cls, title, body) => mount('gm-play k-' + R.kind + ' ' + cls.split(' ').map(c => 'r-' + c).join(' '), `<div class="gm-bg ${R.kind === 'gram' ? 'play' : 'play omip'}"></div>${hud()}<div class="gm-wrap gm-stage"><div class="gm-ask-t">${title}</div>${body}<div class="gm-foot" id="gmf"></div></div>`);

  // resultado de un reto
  const judge = (ok, Q, opt = {}) => {
    if (R.lock) return; R.lock = true; clearInterval(R.tmr);
    const dt = (Date.now() - R.qs) / 1000, fastA = dt < .9 && !opt.timed, first = !R.retried.has(Q);
    if (fastA) R.fast++; else R.eff += Math.min(dt, 45);
    R.tot++; if (ok) R.ok++;
    if (ok) { if (first && !fastA) { R.combo++; R.best = Math.max(R.best, R.combo); } R.xp += 10 + Math.min(10, R.combo >= 3 ? R.combo : 0); if (P.kid && !fastA) R.coins += first ? 5 : 2;
      S('correct'); if (R.combo >= 3) setTimeout(() => S('combo', R.combo), 160);
      if (R.kind === 'fr' && first && Q.ph) { const st = store(P, 'frs'); st[Q.ph.key] = Math.min(3, (st[Q.ph.key] || 0) + 1); R.up.add(Q.ph.key); }
    } else { R.combo = 0; S('wrong'); if (R.kind === 'gram') R.hearts = Math.max(0, R.hearts - 1); if (!R.retried.has(Q)) { R.retried.add(Q); R.q.push(Q); } ov.classList.remove('shake'); void ov.offsetWidth; ov.classList.add('shake');
      if (R.kind === 'gram') { const l = $$('.gm-lan')[R.hearts]; if (l) { l.classList.remove('on'); l.classList.add('out'); } } }
    const f = $('#gmf'); const tx = opt.say || '', l = P.lang;
    const head = ok ? pick(R.kind === 'gram' ? ['¡El espíritu despertó!', '¡Perfecto!', '¡Así se habla!', '¡Muy bien!'] : ['¡Eso es!', '¡Muy bien!', '¡Perfecto!']) : (opt.badT || pick(['¡Uy! Casi', 'Así no va', '¡Puf!']));
    f.className = 'gm-foot show ' + (ok ? 'ok' : 'bad');
    f.innerHTML = `<div class="gm-fb">${mascot(ok ? 'tanu' : 'kitsu', ok ? 'happy' : 'sad', 64)}<div><b>${head}</b>${opt.show ? `<div class="gm-fs">${opt.show}</div>` : ''}${opt.note ? `<small>${opt.note}</small>` : ''}</div>
      ${tx ? `<button class="gm-spk" data-say="${esc(tx)}" aria-label="Escuchar">${IC.spk}</button>` : ''}</div><button class="gm-btn ${ok ? '' : 'red'}" id="gmn">Seguir</button>`;
    const sp = f.querySelector('[data-say]'); if (sp) sp.onclick = () => say(sp.dataset.say, l);
    if (tx) setTimeout(() => say(tx, l), ok ? 250 : 500);
    if (ok) { const r = (opt.at || f).getBoundingClientRect(); K.burst && K.burst(r.left + r.width / 2, r.top + r.height / 2, 14); }
    const nx = f.querySelector('#gmn'); nx.onclick = () => { S('tap'); R.i++; round(); }; setTimeout(() => nx.focus(), 50);
  };
  const fullShow = (s) => `${esc(textOf(P.lang, s.toks))}${cjk(P.lang) ? `<small>${esc(roOf(s.toks))}</small>` : ''}<em>${esc(s.es)}</em>`;
  const optsOf = (s) => shuffle([s.toks[s.si], ...s.alts.slice(0, 2)].map((o, k) => ({ w: o.w, ro: o.ro, ok: k === 0 })));

  // 1) Caldero: elige la poción (forma) que despierta al espíritu dormido
  const rCal = (Q) => {
    const s = Q.s, o = optsOf(s), T = s.toks[s.si];
    frame('cal', `<small>Caldero de formas</small>¿Qué poción despierta al espíritu de <b style="color:${TAG[T.tag].c}">${esc(TAG[T.tag].t)}</b>?`,
      `<div class="gm-es">${esc(s.es)}</div>${sentRow(P.lang, s.toks, { gap: s.si })}
      <div class="gm-cald"><div class="gm-pot"><svg viewBox="0 0 160 110"><ellipse cx="80" cy="30" rx="66" ry="14" fill="#3b2a52"/><ellipse cx="80" cy="30" rx="58" ry="9" class="gm-brew"/><path d="M14 30c0 46 20 68 66 68s66-22 66-68" fill="#2a1f3d"/><path d="M28 98l-8 10M132 98l8 10" stroke="#2a1f3d" stroke-width="8" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="10" ry="18" fill="#fff" opacity=".07"/></svg><i class="gm-bub1"></i><i class="gm-bub2"></i><i class="gm-bub3"></i></div>
      <div class="gm-bots">${o.map((x, k) => `<button class="gm-bot" data-k="${k}" style="--h:${[350, 200, 120][k]}"><svg viewBox="0 0 60 80"><rect x="22" y="2" width="16" height="10" rx="3" fill="#b78a5a"/><path d="M24 12h12v12c12 5 18 15 18 28 0 16-11 26-24 26S6 68 6 52c0-13 6-23 18-28z" class="gm-glass"/><path d="M9 50c6-4 12 4 21 0s15-4 21 0c1 12-8 24-21 24S8 62 9 50z" class="gm-liq"/><ellipse cx="18" cy="44" rx="4" ry="9" fill="#fff" opacity=".45"/></svg><b>${esc(x.w)}</b>${cjk(P.lang) && x.ro ? `<small>${esc(x.ro)}</small>` : ''}</button>`).join('')}</div></div>`);
    $$('.gm-bot').forEach(b => b.onclick = () => { if (R.lock) return; const x = o[+b.dataset.k];
      const gap = $('.gm-gap'); if (x.ok) { b.classList.add('pour'); gap.outerHTML = chip(P.lang, T, 'pop'); $('.gm-pot').classList.add('glow'); }
      else { b.classList.add('boom'); $('.gm-pot').classList.add('smoke'); }
      judge(x.ok, Q, { at: b, say: textOf(P.lang, s.toks), show: x.ok ? '' : fullShow(s), note: x.ok ? esc(s.es) : esc(R.L.tip) });
      if (!x.ok) { $$('.gm-bot').forEach(z => { if (o[+z.dataset.k].ok) z.classList.add('right'); }); } });
  };

  // 2) Puente de almas: ordena los espíritus como tablones; si el orden es correcto, Tanu cruza
  const rPte = (Q) => {
    const s = Q.s || Q.ph.s, boss = Q.t === 'jefe';
    const pieces = s.toks.map((t, i) => Object.assign({}, t, { id: i }));
    if (boss && s.alts && s.alts[0]) pieces.push(Object.assign({}, s.toks[s.si], { w: s.alts[0].w, ro: s.alts[0].ro, id: 'x' }));
    let tray = shuffle(pieces); if (tray.map(p => p.id).join() === pieces.map(p => p.id).join()) tray = tray.reverse();
    const slots = new Array(s.toks.length).fill(null);
    const tl = boss ? (P.kid ? 40 : 30) : 0;
    frame('pte' + (boss ? ' boss' : ''), boss ? `<small>Jefe: el Oni del Desorden</small>¡Arma el puente antes de que se acabe el tiempo! <span class="gm-sub">Ojo: hay un espíritu tramposo.</span>` : `<small>${R.kind === 'gram' ? 'Puente de almas' : 'Arma la frase'}</small>Pon los espíritus en orden para que Tanu cruce`,
      `<div class="gm-es">${esc(s.es)}</div>${boss ? '<div class="gm-tbar"><i></i></div><div class="gm-onib">' + oniMask(64) + '</div>' : ''}
      <div class="gm-gorge"><div class="gm-cliff l"><span class="gm-runner">${mascot('tanu', 'idle', 58)}</span></div><div class="gm-bridge ${cjk(P.lang) ? 'cjk' : ''}">${slots.map((_, i) => `<span class="gm-slot" data-s="${i}"></span>`).join('')}</div><div class="gm-cliff r"></div><div class="gm-river"></div></div>
      <div class="gm-tray">${tray.map(p => chip(P.lang, p, '', `data-p="${p.id}"`)).join('')}</div>`);
    const fill = () => { $$('.gm-slot').forEach((el, i) => { const p = slots[i]; el.innerHTML = p ? chip(P.lang, p, 'plank', `data-b="${i}"`) : ''; el.classList.toggle('full', !!p); });
      $$('.gm-tray .gm-w').forEach(b => b.classList.toggle('used', slots.some(p => p && String(p.id) === b.dataset.p)));
      $$('[data-b]').forEach(b => b.onclick = () => { if (R.lock) return; S('tap'); slots[+b.dataset.b] = null; fill(); }); };
    $$('.gm-tray .gm-w').forEach(b => b.onclick = () => { if (R.lock || b.classList.contains('used')) return; const p = pieces.find(x => String(x.id) === b.dataset.p), k = slots.indexOf(null); if (k < 0) return;
      S('tap'); slots[k] = p; say(p.w, P.lang); fill(); if (slots.indexOf(null) < 0) setTimeout(check, 260); });
    const check = () => { if (R.lock) return; const ok = slots.every((p, i) => p && p.w === s.toks[i].w);
      const br = $('.gm-bridge'), rn = $('.gm-runner');
      if (ok) { br.classList.add('lit'); rn.classList.add('cross'); } else { br.classList.add('fall'); rn.classList.add('fall'); setTimeout(() => { const rv = $('.gm-river'); if (rv) rv.classList.add('splash'); }, 450); }
      judge(ok, Q, { at: br, say: textOf(P.lang, s.toks), show: ok ? '' : fullShow(s), note: ok ? esc(s.es) : R.kind === 'gram' ? esc(R.L.tip) : '', badT: ok ? '' : '¡Splash! El puente se cayó' }); };
    if (boss) { const t0 = Date.now(), bar = $('.gm-tbar i'); R.tmr = setInterval(() => { if (!ov || !bar.isConnected) return clearInterval(R.tmr); const f = 1 - (Date.now() - t0) / (tl * 1000); bar.style.width = Math.max(0, f * 100) + '%';
      if (f <= 0) { clearInterval(R.tmr); const br = $('.gm-bridge'); if (br) br.classList.add('fall'); judge(false, Q, { timed: true, say: textOf(P.lang, s.toks), show: fullShow(s), badT: '¡Se acabó el tiempo!' }); } }, 100); }
  };

  // 3) Ojo del espíritu: ¿cuál palabra es la Acción (verbo)?
  const rOjo = (Q) => {
    const s = Q.s, cnt = {}; s.toks.forEach(t => cnt[t.tag] = (cnt[t.tag] || 0) + 1);
    const want = ['v', 'n', 'x', 'a', 'p', 'q', 'd', 'r', 'b'].find(k => cnt[k] === 1); if (!want) { Q.t = 'cal'; return rCal(Q); }
    const T = TAG[want];
    frame('ojo', `<small>Ojo del espíritu</small>Los espíritus se escondieron. ¿Quién es <b style="color:${T.c}">${esc(T.t)}</b> (${esc(T.d)})?`,
      `<div class="gm-es">${esc(s.es)}</div><div class="gm-want">${spirit(want, 64)}</div>${sentRow(P.lang, s.toks, { cls: 'hide' })}`);
    $$('.gm-sent .gm-w').forEach(b => b.onclick = () => { if (R.lock) return; const t = s.toks[+b.dataset.i], ok = t.tag === want;
      $$('.gm-sent .gm-w').forEach(z => z.classList.remove('hide')); b.classList.add(ok ? 'pop' : 'nope');
      judge(ok, Q, { at: b, say: textOf(P.lang, s.toks), show: ok ? '' : `<span style="color:${T.c}">${esc(s.toks.find(x => x.tag === want).w)}</span> es ${esc(T.t)}. «${esc(t.w)}» es ${esc(TAG[t.tag].t)}.`, note: ok ? `${esc(T.t)} = ${esc(T.d)}` : '' }); });
  };

  // 4) Caza del Oni: un oni se metió en una palabra; tócala antes de que escape
  const oniMask = (n = 46) => `<svg class="gm-oni" viewBox="0 0 64 64" width="${n}" height="${n}" aria-hidden="true"><path d="M14 18l-6-14 14 8M50 18l6-14-14 8" fill="#f4e7c6" stroke="#3a1414" stroke-width="2"/><circle cx="32" cy="34" r="24" fill="#d8342c" stroke="#3a1414" stroke-width="2.5"/><path d="M16 28l10 4M48 28l-10 4" stroke="#3a1414" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="35" r="4" fill="#ffe14d"/><circle cx="40" cy="35" r="4" fill="#ffe14d"/><path d="M20 46q12 8 24 0" fill="#fff" stroke="#3a1414" stroke-width="2"/><path d="M24 46l2 5 2-4M38 46l-2 5-2-4" fill="#fff"/></svg>`;
  const rOni = (Q) => {
    const s = Q.s; const a = s.alts.length ? pick(s.alts) : null; if (!a) { Q.t = 'cal'; return rCal(Q); }
    const toks = s.toks.map((t, i) => i === s.si ? Object.assign({}, t, { w: a.w, ro: a.ro }) : t);
    const tl = P.kid ? 16 : 12;
    frame('oni', `<small>Caza del Oni</small>Un oni se escondió en UNA palabra y la echó a perder. ¡Tócala antes de que escape!`,
      `<div class="gm-es">${esc(s.es)}</div><div class="gm-tbar"><i></i></div>${sentRow(P.lang, toks)}<div class="gm-ofuda" hidden></div>`);
    const t0 = Date.now(), bar = $('.gm-tbar i');
    R.tmr = setInterval(() => { if (!ov || !bar.isConnected) return clearInterval(R.tmr); const f = 1 - (Date.now() - t0) / (tl * 1000); bar.style.width = Math.max(0, f * 100) + '%';
      if (f <= 0) { clearInterval(R.tmr); reveal(false, null); } }, 100);
    const reveal = (ok, b) => { const bad = $(`.gm-sent [data-i="${s.si}"]`);
      if (bad) { bad.insertAdjacentHTML('beforeend', `<span class="gm-onis">${oniMask(40)}</span>`); bad.classList.add(ok ? 'caught' : 'flee'); setTimeout(() => { if (bad.isConnected) bad.outerHTML = chip(P.lang, s.toks[s.si], 'pop'); }, 900); }
      judge(ok, Q, { at: b || bad, timed: !b, say: textOf(P.lang, s.toks), show: ok ? `«${esc(a.w)}» → «${esc(s.toks[s.si].w)}»` : fullShow(s), note: ok ? esc(s.es) : esc(R.L.tip), badT: b ? '¡Ese no era!' : '¡El oni escapó!' }); };
    $$('.gm-sent .gm-w').forEach(b => b.onclick = () => { if (R.lock) return; const ok = +b.dataset.i === s.si; if (!ok) b.classList.add('nope'); reveal(ok, b); });
  };

  // ---------- final de la clase: los espíritus se fusionan en el Kotodama ----------
  const reward = (r) => {
    const D = K.day(P), eff = r.tot && r.ok / r.tot >= .6 && r.fast / r.tot < .3;
    if (eff) { K.addTime(P, Math.round(r.eff)); D.ok += r.ok; D.tot += r.tot; if (r.les) D.les++; } else D.lazy = (D.lazy || 0) + 1;
    let streak = ''; try { streak = K.addXP(P, eff ? r.xp : Math.round(r.xp / 3)); } catch (e) { }
    let coins = 0; if (P.kid && eff && !r.replay) { const before = P.coins || 0; K.addCoins(P, r.coins + r.bonus); coins = (P.coins || 0) - before; }
    try { K.save(P.id); } catch (e) { }
    return { eff, coins, streak, mins: Math.round(r.eff / 60) };
  };
  const end = () => {
    clearInterval(R.tmr);
    if (R.kind === 'fr') return endFr();
    const L = R.L, st = store(P, 'gram'), before = st[L.id] || 0, stars = R.hearts, replay = before >= 3;
    if (stars > before) st[L.id] = stars;
    const g = reward({ ok: R.ok, tot: R.tot, eff: R.eff, fast: R.fast, xp: R.xp + (stars ? 15 : 0), coins: R.coins, bonus: stars ? 30 : 10, les: stars >= 1, replay });
    const nw = stars && !before, next = lessons(P.lang)[R.li + 1];
    const chips = R.q.slice(0, 6).flatMap(q => q.s.toks.slice(0, 2)).slice(0, 10);
    mount('gm-end', `<div class="gm-bg dojo"></div><div class="gm-wrap gm-res">
      ${stars ? `<div class="gm-fuse">${chips.map((t, i) => `<span class="gm-fz" style="--i:${i};--a:${(i * 36) % 360}deg">${spirit(t.tag, 36)}</span>`).join('')}<div class="gm-fzo">${orb(L.k, stars >= 3 ? '#ffe27a' : '#ffd0a0', stars >= 3 ? '#ff8a1e' : '#e07a5f', 150)}</div></div>
        <h2>${nw ? '¡Nuevo Kotodama!' : stars > before ? '¡Tu Kotodama creció!' : '¡Clase superada!'}</h2><p class="gm-kn">Kotodama de «${esc(L.t)}»</p>`
      : `<div class="gm-lost">${oniMask(120)}</div><h2>¡El oni ganó esta vez!</h2><p class="gm-kn">Se apagaron tus 3 faroles. Repite la clase para ganar el Kotodama.</p>`}
      <div class="gm-stars">${[1, 2, 3].map(n => IC.star(stars >= n)).join('')}</div>
      <div class="gm-sum"><span><b>${R.ok}/${R.tot}</b><small>aciertos</small></span>${R.best >= 3 ? `<span><b>×${R.best}</b><small>mejor combo</small></span>` : ''}<span><b>${g.mins}</b><small>min de práctica</small></span>${g.coins ? `<span><b>+${g.coins}</b><small>monedas</small></span>` : ''}</div>
      ${!g.eff ? '<p class="gm-warn">Contestaste muy rápido o con muchos errores: esta vez no cuenta como práctica. ¡Lee con calma!</p>' : ''}
      ${stars ? `<div class="gm-kc s${stars} big"><div><b>Lo que guarda tu Kotodama</b><p>${L.r}</p></div></div>` : ''}
      <div class="gm-endb">${stars && next ? `<button class="gm-big" data-g="next">${IC.play}<span><b>Siguiente clase</b><small>${esc(next.t)}</small></span></button>` : `<button class="gm-big" data-g="again">${IC.play}<span><b>${stars ? 'Repetir' : 'Intentar otra vez'}</b><small>${esc(L.t)}</small></span></button>`}
        <button class="gm-btn ghost" data-g="dojo">Volver al Dojo</button></div></div>`);
    S(stars ? 'fanfare' : 'wrong'); if (stars) setTimeout(() => { const o = $('.gm-fzo'); if (o) { const r = o.getBoundingClientRect(); K.burst && K.burst(r.left + r.width / 2, r.top + r.height / 2, 30); } S('correct'); }, 1300);
    const li = R.li; R = null;
    const b1 = $('[data-g=next]'); if (b1) b1.onclick = () => { S('flip'); clase(li + 1); };
    const b2 = $('[data-g=again]'); if (b2) b2.onclick = () => { S('flip'); clase(li); };
    $('[data-g=dojo]').onclick = () => { dojo(); };
  };

  // ================= FRASES OMAMORI =================
  const omamori = (c, size = 90, fill = 0, k = '') => { const C = FD.cats.find(x => x.id === c) || FD.cats[0]; const id = 'om' + C.id + Math.round(fill * 100);
    return `<svg class="gm-om" viewBox="0 0 80 110" width="${size * .73}" height="${size}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.c[0]}"/><stop offset="1" stop-color="${C.c[1]}"/></linearGradient></defs>
      <path d="M40 4c-6 0-9 4-9 8 0 5 4 7 9 7s9-2 9-7c0-4-3-8-9-8z" fill="none" stroke="#e8c15a" stroke-width="3"/><path d="M33 18l-6 12M47 18l6 12" stroke="#e8c15a" stroke-width="3" stroke-linecap="round"/>
      <path d="M14 34 Q40 22 66 34 L70 100 Q40 108 10 100 Z" fill="url(#${id})" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
      <path d="M14 34 Q40 22 66 34 L66.6 44 Q40 32 13.4 44 Z" fill="rgba(255,255,255,.25)"/>
      <rect x="22" y="48" width="36" height="44" rx="4" fill="rgba(255,250,235,.92)" stroke="#e8c15a" stroke-width="2"/>
      <text x="40" y="79" text-anchor="middle" font-size="24" font-weight="800" fill="${C.c[1]}" font-family="'Hiragino Mincho ProN','Noto Serif JP',serif">${esc(k || C.k)}</text>
      <path d="M16 96 Q40 103 64 96" stroke="#e8c15a" stroke-width="2" fill="none" stroke-dasharray="${fill * 52} 60"/></svg>`; };
  const catProg = (c) => { const st = store(P, 'frs'), ps = phrases(P.lang, c); const pts = ps.reduce((a, p) => a + (st[p.key] || 0), 0); return { got: ps.filter(p => (st[p.key] || 0) >= 2).length, n: ps.length, f: pts / (ps.length * 3) }; };
  const frasesHome = () => {
    const all = FD.cats.map(c => Object.assign({ p: catProg(c.id) }, c));
    const tot = all.reduce((a, c) => a + c.p.got, 0), max = all.reduce((a, c) => a + c.p.n, 0);
    mount('gm-fr', `<div class="gm-bg omi"></div>${topbar('Frases Omamori', 'Frases que te salvan · ' + esc(K.lang(P.lang).name), true)}
      <div class="gm-wrap"><div class="gm-hello">${mascot('kitsu', 'happy', 92)}<div class="gm-bub">Cada bolsita <b>omamori</b> guarda frases para una situación. Juega para <b>bordarlas</b> (3 hilos por frase). Ya dominas <b>${tot}</b> de ${max}.</div></div>
      <div class="gm-oms">${all.map((c, i) => `<button class="gm-omb ${c.p.got === c.p.n ? 'full' : ''}" data-c="${c.id}" style="--k:${i}">${omamori(c.id, 104, c.p.f)}<b>${esc(c.t)}</b><small>${c.p.got}/${c.p.n} frases</small></button>`).join('')}</div>
      <button class="gm-big" data-g="mix">${IC.play}<span><b>Reto sorpresa</b><small>Frases de todas las bolsitas</small></span></button></div>`);
    $('[data-g=back]').onclick = () => { back(); };
    $$('[data-c]').forEach(b => b.onclick = () => { S('flip'); frCat(b.dataset.c); });
    $('[data-g=mix]').onclick = () => { S('bell'); frRun(null); };
  };
  const frCat = (c) => {
    const C = FD.cats.find(x => x.id === c), ps = phrases(P.lang, c), st = store(P, 'frs');
    mount('gm-fr gm-frc', `<div class="gm-bg omi"></div>${topbar(esc(C.t), 'Toca una frase para oírla', true)}
      <div class="gm-wrap"><div class="gm-frh" style="--c0:${C.c[0]};--c1:${C.c[1]}">${omamori(c, 120, catProg(c).f)}<button class="gm-big" data-g="play">${IC.play}<span><b>¡Jugar!</b><small>7 retos con estas frases</small></span></button></div>
      <div class="gm-fl">${ps.map(p => `<button class="gm-fi" data-say="${esc(p.w)}"><span class="gm-fit"><b>${esc(p.w)}</b>${p.ro ? `<small>${esc(p.ro)}</small>` : ''}<em>${esc(p.es)}</em></span>
        <span class="gm-th">${[1, 2, 3].map(n => `<i class="${(st[p.key] || 0) >= n ? 'on' : ''}"></i>`).join('')}</span><span class="gm-spk">${IC.spk}</span></button>`).join('')}</div></div>`);
    $('[data-g=back]').onclick = () => { frasesHome(); };
    $$('[data-say]').forEach(b => b.onclick = () => { S('tap'); say(b.dataset.say, P.lang); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
    $('[data-g=play]').onclick = () => { S('bell'); frRun(c); };
  };
  // frase como «oración» de fichas para armarla (solo idiomas con espacios y 3+ palabras)
  const phSent = (p) => { if (cjk(P.lang)) return null; const ws = p.w.replace(/…/g, '').trim().split(/\s+/).filter(Boolean); if (ws.length < 3) return null; return { toks: ws.map(w => ({ w, ro: '', tag: 'n' })), alts: [], es: p.es, si: 0 }; };
  const frRun = (c) => {
    const pool = c ? phrases(P.lang, c) : shuffle(FD.cats.flatMap(x => phrases(P.lang, x.id))).slice(0, 7);
    const st = store(P, 'frs'); const order = shuffle(pool).sort((a, b) => (st[a.key] || 0) - (st[b.key] || 0));
    const q = order.map((ph, i) => { let t = ['sit', 'oido', 'sit', 'arma', 'oido', 'sit', 'arma'][i % 7]; const s = t === 'arma' ? phSent(ph) : null; if (t === 'arma' && !s) t = 'sit'; return { t, ph: Object.assign({ s }, ph), cat: ph.key.split('.')[0] }; });
    R = { kind: 'fr', cat: c || 'hola', q, i: 0, ok: 0, tot: 0, eff: 0, fast: 0, xp: 0, coins: 0, combo: 0, best: 0, retried: new Set(), up: new Set(), qs: 0 };
    round();
  };
  const others = (ph, n) => { const same = phrases(P.lang, ph.key.split('.')[0]).filter(p => p.key !== ph.key && p.w !== ph.w); const rest = FD.cats.flatMap(x => phrases(P.lang, x.id)).filter(p => p.key !== ph.key && p.w !== ph.w && !same.includes(p));
    return shuffle(same).slice(0, n).concat(shuffle(rest)).slice(0, n); };
  const rSit = (Q) => {
    const ph = Q.ph, o = shuffle([ph, ...others(ph, 2)]);
    frame('sit', `<small>¿Qué dirías?</small>Elige lo que dirías en esta situación`, `<div class="gm-scene">${omamori(Q.cat, 70)}<span>${esc(ph.sit)}</span></div>
      <div class="gm-ops">${o.map((p, k) => `<div class="gm-op" data-k="${k}"><button class="gm-opb"><b>${esc(p.w)}</b>${p.ro ? `<small>${esc(p.ro)}</small>` : ''}</button><button class="gm-spk" data-say="${esc(p.w)}" aria-label="Escuchar">${IC.spk}</button></div>`).join('')}</div>`);
    $$('[data-say]').forEach(b => b.onclick = () => { S('tap'); say(b.dataset.say, P.lang); });
    $$('.gm-opb').forEach(b => b.onclick = () => { if (R.lock) return; const k = +b.parentElement.dataset.k, ok = o[k] === ph; b.parentElement.classList.add(ok ? 'right' : 'nope'); if (!ok) $$('.gm-op')[o.indexOf(ph)].classList.add('right');
      judge(ok, Q, { at: b, say: ph.w, show: ok ? '' : `${esc(ph.w)}${ph.ro ? `<small>${esc(ph.ro)}</small>` : ''}`, note: esc(ph.es) }); });
  };
  const rOido = (Q) => {
    const ph = Q.ph, o = shuffle([ph, ...others(ph, 2)]);
    frame('oido', `<small>¿Qué oíste?</small>Escucha y elige qué significa`, `<button class="gm-ear" data-g="ear">${IC.spk}<span>Escuchar otra vez</span></button><button class="gm-slow" data-g="slow">Más lento</button>
      <div class="gm-ops">${o.map((p, k) => `<div class="gm-op" data-k="${k}"><button class="gm-opb"><b>${esc(p.es)}</b></button></div>`).join('')}</div>`);
    $('[data-g=ear]').onclick = () => { S('tap'); say(ph.w, P.lang); }; $('[data-g=slow]').onclick = () => { S('tap'); say(ph.w, P.lang, true); };
    setTimeout(() => { if (R && R.q[R.i] === Q) say(ph.w, P.lang); }, 400);
    $$('.gm-opb').forEach(b => b.onclick = () => { if (R.lock) return; const k = +b.parentElement.dataset.k, ok = o[k] === ph; b.parentElement.classList.add(ok ? 'right' : 'nope'); if (!ok) $$('.gm-op')[o.indexOf(ph)].classList.add('right');
      judge(ok, Q, { at: b, say: ph.w, show: `${esc(ph.w)}${ph.ro ? `<small>${esc(ph.ro)}</small>` : ''}`, note: esc(ph.es) }); });
  };
  const endFr = () => {
    const up = [...R.up], st = store(P, 'frs');
    const g = reward({ ok: R.ok, tot: R.tot, eff: R.eff, fast: R.fast, xp: R.xp, coins: R.coins, bonus: 15, les: false, replay: false });
    const all = FD.cats.flatMap(x => phrases(P.lang, x.id)), cat = R.cat, single = R.q.every(q => q.cat === R.q[0].cat);
    mount('gm-end gm-fr', `<div class="gm-bg omi"></div><div class="gm-wrap gm-res">
      <div class="gm-omwin">${omamori(single ? R.q[0].cat : cat, 150, single ? catProg(R.q[0].cat).f : 1)}</div>
      <h2>${R.ok >= R.tot - 1 ? '¡Omamori bordado!' : '¡Buen trabajo!'}</h2><p class="gm-kn">${up.length ? `Bordaste un hilo en ${up.length} frase${up.length > 1 ? 's' : ''}` : 'Sigue practicando para bordar tus frases'}</p>
      <div class="gm-sum"><span><b>${R.ok}/${R.tot}</b><small>aciertos</small></span>${R.best >= 3 ? `<span><b>×${R.best}</b><small>mejor combo</small></span>` : ''}<span><b>${g.mins}</b><small>min de práctica</small></span>${g.coins ? `<span><b>+${g.coins}</b><small>monedas</small></span>` : ''}</div>
      ${!g.eff ? '<p class="gm-warn">Contestaste muy rápido o con muchos errores: esta vez no cuenta como práctica.</p>' : ''}
      <div class="gm-fl small">${up.map(k => all.find(p => p.key === k)).filter(Boolean).map(p => `<button class="gm-fi" data-say="${esc(p.w)}"><span class="gm-fit"><b>${esc(p.w)}</b><em>${esc(p.es)}</em></span><span class="gm-th">${[1, 2, 3].map(n => `<i class="${(st[p.key] || 0) >= n ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</div>
      <div class="gm-endb"><button class="gm-big" data-g="again">${IC.play}<span><b>Otra ronda</b><small>Más frases</small></span></button><button class="gm-btn ghost" data-g="home">Volver a las bolsitas</button></div></div>`);
    S('fanfare'); const c0 = single ? R.q[0].cat : null; R = null;
    $$('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say, P.lang));
    $('[data-g=again]').onclick = () => { S('bell'); frRun(c0); }; $('[data-g=home]').onclick = () => { frasesHome(); };
  };

  // ================= ESCUELA: Gramática, Frases y Kanji juntos (pedido de Mario: «todo en un solo complemento») =================
  const escuela = () => {
    const ls = lessons(P.lang), gs = store(P, 'gram'), gst = ls.reduce((a, l) => a + (gs[l.id] || 0), 0);
    const fr = FD.cats.reduce((a, c) => a + catProg(c.id).got, 0), frN = FD.cats.reduce((a, c) => a + catProg(c.id).n, 0);
    if (P.lang === 'ja') { if (K.kanji && K.kanji.ready) K.kanji.ready(); if (K.kana) K.kana.ready(); }
    const ja = P.lang === 'ja';
    const kj = ja && K.kanji ? K.kanji.stats(P) : null, kn = ja && K.kana ? K.kana.stats(P) : null;
    const door = (k, t, sub, info, c0, c1, ico, badge = '') => `<button class="gm-door" data-d="${k}" style="--c0:${c0};--c1:${c1}"><span class="gm-dico">${ico}</span><span class="gm-dt"><b>${t}</b><small>${sub}</small><em>${info}</em></span>${badge}</button>`;
    mount('gm-esc', `<div class="gm-bg dojo"></div>${topbar('Escuela de Idiomas', P.lang === 'ja' ? 'Gramática · Frases · Kana · Kanji' : 'Gramática · Frases')}
      <div class="gm-wrap"><div class="gm-hello">${mascot('tanu', 'happy', 92)}<div class="gm-bub">Todo para dominar el idioma en un solo lugar. ¿Qué entrenamos hoy, <b>${esc(P.name)}</b>?</div></div>
      <div class="gm-doors">
        ${door('gram', 'Dojo de Gramática', 'Palabras con alma · ' + esc(K.lang(P.lang).name), `${gst} de ${ls.length * 3} estrellas`, '#ff9a3d', '#b4361d', `<span class="gm-dsp">${spirit('n', 46)}${spirit('v', 46)}${spirit('x', 40)}</span>`)}
        ${door('frases', 'Frases Omamori', 'Frases que te salvan · ' + esc(K.lang(P.lang).name), `${fr} de ${frN} frases dominadas`, '#ff7aa0', '#b0204f', omamori('hola', 74))}
        ${kj ? door('kanji', 'Kanji', 'Radicales, kanji y vocabulario · japonés', `Nivel ${kj.lv} · ${kj.guru} kanji dominados`, '#6a5cff', '#2a1f7a', `<span class="gm-kji">字</span>`,
          (kj.rev || kj.les) ? `<span class="gm-dbad">${kj.rev ? `<i>${kj.rev}</i> repasos` : ''}${kj.les ? `<i class="l">${kj.les}</i> lecciones` : ''}</span>` : '') : ''}
        ${kn ? door('kana', 'Kana', 'Hiragana y katakana con imágenes', `${kn.guru} de ${kn.tot} kana dominados`, '#ff5d9e', '#8a1f5c', `<span class="gm-kji">あ</span>`,
          (kn.rev || kn.les) ? `<span class="gm-dbad">${kn.rev ? `<i>${kn.rev}</i> repasos` : ''}${kn.les ? `<i class="l">${kn.les}</i> lecciones` : ''}</span>` : '') : ''}
      </div></div>`);
    $('[data-g=back]').onclick = () => { close(); };
    $$('[data-d]').forEach(b => b.onclick = () => { S('flip'); const d = b.dataset.d; if (d === 'gram') dojo(); else if (d === 'frases') frasesHome(); else if (d === 'kana') K.kana.open(P); else K.kanji.open(P); });
  };

  // ---------- entrada ----------

  // ---------- Escuela dentro del Camino (Mi aventura) ----------
  const strip = (p) => { P = p; if (!P) return ''; const ja = P.lang === 'ja';
    const ls = lessons(P.lang), gs = store(P, 'gram'), gst = ls.reduce((a, l) => a + (gs[l.id] || 0), 0);
    const fr = FD.cats.reduce((a, c) => a + catProg(c.id).got, 0), frN = FD.cats.reduce((a, c) => a + catProg(c.id).n, 0);
    if (ja) { if (K.kanji && K.kanji.ready) K.kanji.ready(); if (K.kana) K.kana.ready(); }
    const kj = ja && K.kanji ? K.kanji.stats(P) : null, kn = ja && K.kana ? K.kana.stats(P) : null;
    const bad = (s) => s && (s.rev || s.les) ? `<i class="es-bad">${s.rev || s.les}</i>` : '';
    const b = (k, t, sub, ico, c0, c1, extra = '') => `<button class="es-door" data-esc="${k}" style="--c0:${c0};--c1:${c1}"><span class="es-ico">${ico}</span><span class="es-t"><b>${t}</b><small>${sub}</small></span>${extra}</button>`;
    return `<section class="es-strip"><header><b>Escuela de Idiomas</b><small>Practica por tu cuenta junto a tus niveles</small></header><div class="es-doors">
      ${b('gram', 'Gramática', `${gst}/${ls.length * 3} estrellas`, `<span class="es-sp">${spirit('n', 30)}${spirit('v', 30)}</span>`, '#ff9a3d', '#b4361d')}
      ${b('frases', 'Frases', `${fr}/${frN} dominadas`, omamori('hola', 40), '#ff7aa0', '#b0204f')}
      ${kn ? b('kana', 'Kana', `${kn.guru}/${kn.tot} dominados`, '<span class="es-kj">あ</span>', '#ff5d9e', '#8a1f5c', bad(kn)) : ''}
      ${kj ? b('kanji', 'Kanji', `Nivel ${kj.lv} · ${kj.guru} dominados`, '<span class="es-kj">字</span>', '#6a5cff', '#2a1f7a', bad(kj)) : ''}
    </div></section>`; };
  const bindStrip = (root, p) => (root || document).querySelectorAll('[data-esc]').forEach(btn => btn.onclick = () => { S('flip'); K.gram.open(btn.dataset.esc, p || K.cur(), 'path'); });
  K.gram = {
    open(k, prof, from) { P = prof || K.cur(); if (!P) return; FROM = from || null; ({ frases: frasesHome, gram: dojo, kanji: () => K.kanji.open(P), kana: () => K.kana.open(P) }[k] || escuela)(); },
    escuela: () => back(),
    strip, bindStrip,
    _ui: { mount: (c, h) => mount(c, h), close: () => close(), topbar: (a, b, c) => topbar(a, b, c), q: (s) => $(s), qa: (s) => $$(s), IC, esc, S, say, reward: (r) => reward(r), mascot, ov: () => ov },
    spirit, TAG, lessons, phrases, sent, textOf, _R: () => R
  };
})();
