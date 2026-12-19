// Kotodama · Kana: hiragana y katakana con imágenes (estilo Dr. Moku, dibujos e historias propios).
// Datos: kana-h1/h2/k1/k2.js → window.KANA_D['あ'] = ['a', 'historia', 'dibujo SVG (viewBox 0 0 100 100) pensado alrededor del kana'].
// Lecciones por filas (あいうえお…), luego dakuten (が, ぱ…) y combinaciones (きゃ…). Repasos con las esperas de WaniKani.
(() => {
  const K = window.K; if (!K || !K.gram) return;
  const U = K.gram._ui, esc = U.esc, S = U.S, IC = U.IC;
  const $ = (s) => U.q(s), $$ = (s) => U.qa(s);
  const FILES = ['kana-h1.js', 'kana-h2.js', 'kana-k1.js', 'kana-k2.js'];
  let loading = null;
  const ready = () => loading || (loading = Promise.all(FILES.map(f => new Promise(res => { const s = document.createElement('script'); s.src = f; s.onload = s.onerror = res; document.head.appendChild(s); }))));
  const H = 3600e3, INT = { 1: 4, 2: 8, 3: 23, 4: 47, 5: 167, 6: 335, 7: 719, 8: 2879 };
  const STN = ['Por aprender', 'Aprendiz', 'Aprendiz', 'Aprendiz', 'Aprendiz', 'Gurú', 'Gurú', 'Maestro', 'Iluminado', 'Quemado'];
  const SC = { h: { n: 'Hiragana', c: '#ff5d9e' }, k: { n: 'Katakana', c: '#1f8fe0' } };

  // ---------- tabla ----------
  const ROWS = [['あいうえお', 'a i u e o'], ['かきくけこ', 'ka ki ku ke ko'], ['さしすせそ', 'sa shi su se so'], ['たちつてと', 'ta chi tsu te to'], ['なにぬねの', 'na ni nu ne no'],
    ['はひふへほ', 'ha hi fu he ho'], ['まみむめも', 'ma mi mu me mo'], ['やゆよ', 'ya yu yo'], ['らりるれろ', 'ra ri ru re ro'], ['わをん', 'wa wo n'],
    ['がぎぐげご', 'ga gi gu ge go'], ['ざじずぜぞ', 'za ji zu ze zo'], ['だぢづでど', 'da ji zu de do'], ['ばびぶべぼ', 'ba bi bu be bo'], ['ぱぴぷぺぽ', 'pa pi pu pe po'],
    ['きゃきゅきょしゃしゅしょちゃちゅちょ', 'kya kyu kyo sha shu sho cha chu cho'], ['にゃにゅにょひゃひゅひょみゃみゅみょりゃりゅりょ', 'nya nyu nyo hya hyu hyo mya myu myo rya ryu ryo'],
    ['ぎゃぎゅぎょじゃじゅじょびゃびゅびょぴゃぴゅぴょ', 'gya gyu gyo ja ju jo bya byu byo pya pyu pyo']];
  const toKata = (s) => s.replace(/[\u3041-\u3096]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60));
  const split = (s) => { const o = []; for (let i = 0; i < s.length; i++) { const n = s[i + 1]; if (n && 'ゃゅょ'.includes(n)) { o.push(s[i] + n); i++; } else o.push(s[i]); } return o; };
  const ALT = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi', 'di'], zu: ['du'], wo: ['o'], n: ['nn'], sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'], ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'] };
  const GROUPS = { h: [], k: [] }, ITEMS = {};
  ['h', 'k'].forEach(sc => ROWS.forEach(([ks, rs], gi) => {
    const rr = rs.split(' '), g = split(sc === 'h' ? ks : toKata(ks)).map((c, i) => { const it = { id: sc + c, sc, c, r: rr[i], g: gi, kind: gi < 10 ? 'base' : gi < 15 ? 'dak' : 'yo' }; ITEMS[it.id] = it; return it; });
    GROUPS[sc].push(g);
  }));
  const D = (c) => (window.KANA_D || {})[c];
  const baseOf = (it) => { if (it.kind === 'base') return null; const c = it.c[0]; const b = c.normalize('NFD')[0]; return b !== c ? b : c; };
  const story = (it) => { const d = D(it.c); if (d && d[1]) return d[1];
    if (it.kind === 'dak') { const b = baseOf(it), bi = ITEMS[it.sc + b]; const p = /[ぱぴぷぺぽパピプペポ]/.test(it.c);
      return p ? `Es ${b} (${bi ? bi.r : ''}) con un circulito ゜: el circulito la vuelve explosiva, una P. Suena ${it.r.toUpperCase()}.` : `Es ${b} (${bi ? bi.r : ''}) con dos rayitas ゛: las rayitas le dan voz y el sonido se vuelve fuerte. Suena ${it.r.toUpperCase()}.`; }
    if (it.kind === 'yo') { const a = ITEMS[it.sc + it.c[0]], y = it.c[1]; return `Es ${it.c[0]} (${a ? a.r : ''}) con una ${y} pequeñita pegada: las dos se dicen juntas, rápido, en una sola sílaba. Suena ${it.r.toUpperCase()}.`; }
    return ''; };
  const GLYPH = (ch, col) => `<text x="50" y="52" font-family="'M PLUS Rounded 1c',sans-serif" font-weight="800" font-size="${ch.length > 1 ? 48 : 76}" text-anchor="middle" dominant-baseline="central" fill="${col || '#1b1530'}" fill-opacity=".86">${ch}</text>`;
  const art = (it) => { if (K.kanji && K.kanji.drawing) K.kanji.drawing({ t: 'r', c: '' }); // pone los degradados comunes
    const src = D(it.c) ? it.c : baseOf(it) && D(baseOf(it)) && it.kind === 'dak' ? baseOf(it) : null; const d = src ? D(src)[2] : '';
    return `<svg viewBox="0 0 100 100" class="kn-svg" aria-hidden="true">${d || '<rect width="100" height="100" rx="14" fill="url(#kjg-paper)"/>'}${GLYPH(it.c)}</svg>`; };

  // ---------- estado ----------
  let P = null, R = null, TAB = 'h';
  const st = (p) => { const k = p.kana = p.kana || {}; k.it = k.it || {}; return k; };
  const stage = (id) => { const x = st(P).it[id]; return x ? x.s : -1; };
  const now = () => Date.now();
  const unlockedGroups = (sc) => { let n = 1; const G = GROUPS[sc]; for (let i = 0; i < G.length - 1; i++) { if (G[i].every(it => stage(it.id) >= 2)) n = i + 2; else break; } return n; };
  const lessonsOf = (sc) => { const G = GROUPS[sc], n = unlockedGroups(sc); for (let i = 0; i < n; i++) { const g = G[i].filter(it => stage(it.id) < 1); if (g.length) return g; } return []; };
  const reviewsOf = () => Object.values(ITEMS).filter(it => { const x = st(P).it[it.id]; return x && x.s >= 1 && x.s < 9 && x.n <= now(); });
  const srs = (x, wrong) => { if (!wrong) x.s = Math.min(9, x.s + 1); else x.s = Math.max(1, x.s - Math.ceil(wrong / 2) * (x.s >= 5 ? 2 : 1)); x.n = x.s >= 9 ? 0 : now() + INT[x.s] * H; };
  const stats = (p) => { P = p; const all = Object.values(ITEMS); return { rev: reviewsOf().length, les: lessonsOf('h').length + lessonsOf('k').length, guru: all.filter(it => stage(it.id) >= 5).length, tot: all.length }; };
  const save = () => { try { K.save && K.save(P.id); } catch (e) {} };
  const when = (t) => { if (!t || !isFinite(t)) return '—'; const m = Math.max(0, t - now()) / 6e4; return m < 1 ? '¡ya!' : m < 60 ? `en ${Math.ceil(m)} min` : m < 1440 ? `en ${Math.round(m / 60)} h` : `en ${Math.round(m / 1440)} días`; };
  const nextReview = () => Object.values(st(P).it).filter(x => x.s >= 1 && x.s < 9).reduce((a, x) => Math.min(a, x.n), Infinity);
  const norm = (s) => (s || '').toLowerCase().replace(/[^a-z]/g, '');
  const check = (it, v) => { v = norm(v); return v === it.r || (ALT[it.r] || []).includes(v) || (it.kind === 'yo' && ALT[it.r] === undefined && v === it.r); };

  // ---------- pantallas ----------
  const cell = (it) => { const s = stage(it.id); return `<button class="kn-cell s${s < 0 ? 'x' : s >= 9 ? 9 : s >= 7 ? 7 : s >= 5 ? 5 : s >= 1 ? 1 : 0}" data-it="${esc(it.id)}"><b>${esc(it.c)}</b><small>${esc(it.r)}</small></button>`; };
  const home = () => {
    const s = stats(P), G = GROUPS[TAB], nU = unlockedGroups(TAB), les = lessonsOf(TAB), T = SC[TAB];
    U.mount('gm-kj gm-kn', `<div class="gm-bg kj"></div>${U.topbar('Kana', 'Hiragana y katakana con imágenes', true)}
      <div class="gm-wrap"><div class="kn-tabs">${['h', 'k'].map(k => `<button data-tab="${k}" class="${k === TAB ? 'on' : ''}" style="--tc:${SC[k].c}"><b>${k === 'h' ? 'あ' : 'ア'}</b>${SC[k].n}</button>`).join('')}</div>
        <div class="kj-hero"><div class="kj-hb"><button class="kj-btn kj-les" data-g="les" ${les.length ? '' : 'disabled'}><b>${les.length}</b><span>Lección de ${T.n.toLowerCase()}</span></button>
          <button class="kj-btn kj-rev" data-g="rev" ${s.rev ? '' : 'disabled'}><b>${s.rev}</b><span>Repasos</span></button></div>
          <p class="kj-next">Próximo repaso: <b>${s.rev ? '¡ya!' : when(nextReview())}</b> · ${s.guru} de ${s.tot} dominados</p></div>
        ${G.map((g, i) => `<div class="kn-row ${i >= nU ? 'lock' : ''} ${g[0].kind}">${i === 10 ? '<h4>Con rayitas y circulito</h4>' : i === 15 ? '<h4>Combinaciones</h4>' : ''}<div class="kn-cells">${g.map(cell).join('')}</div></div>`).join('')}
        <div class="kj-how"><b>Cómo funciona</b><p>Cada kana tiene un dibujo que esconde su forma y una frase que te dice cómo suena. Aprendes una fila a la vez; cuando la fila ya no se te olvida, se abre la siguiente. Los repasos vuelven a las 4 h, 8 h, 1 día, 2 días, 1 semana… hasta que el kana queda <b>Quemado</b> en tu memoria.</p></div></div>`);
    $('[data-g=back]').onclick = () => K.gram.escuela();
    $$('[data-tab]').forEach(b => b.onclick = () => { S('flip'); TAB = b.dataset.tab; home(); });
    const bl = $('[data-g=les]'); if (bl) bl.onclick = () => { S('bell'); lesson(les); };
    const br = $('[data-g=rev]'); if (br) br.onclick = () => { S('bell'); reviews(); };
    $$('[data-it]').forEach(b => b.onclick = () => { S('tap'); info(ITEMS[b.dataset.it]); });
  };
  const card = (it) => { const T = SC[it.sc], s = stage(it.id);
    return `<div class="kj-sheet kn-sheet"><div class="kj-big" style="--tc:${T.c}"><div class="kj-art kn-art">${art(it)}</div><small>${T.n}</small><b>${esc(it.c)}</b><em>${esc(it.r)}</em></div>
      <div class="kj-sec"><h4>Cómo recordarlo <button class="gm-spk" data-say="${esc(it.c)}" aria-label="Escuchar">${IC.spk}</button></h4><p class="kj-story">${esc(story(it))}</p></div>
      ${s >= 1 ? `<p class="kj-stg">Etapa: <b>${STN[s]}</b>${s < 9 ? ` · próximo repaso ${when(st(P).it[it.id].n)}` : ''}</p>` : ''}</div>`; };
  const bindSay = () => $$('[data-say]').forEach(b => b.onclick = () => { S('tap'); U.say(b.dataset.say, 'ja'); });
  const info = (it) => { U.mount('gm-kj gm-kn', `<div class="gm-bg kj"></div>${U.topbar(SC[it.sc].n + ': ' + esc(it.c), esc(it.r), true)}<div class="gm-wrap">${card(it)}</div>`); $('[data-g=back]').onclick = home; bindSay(); U.say(it.c, 'ja'); };
  const lesson = (g) => { let i = 0;
    const show = () => { const it = g[i];
      U.mount('gm-kj gm-kn', `<div class="gm-bg kj"></div>${U.topbar('Lección · ' + SC[it.sc].n, `${i + 1} de ${g.length}`, true)}<div class="gm-wrap">${card(it)}
        <div class="kj-nav">${i ? '<button class="gm-btn ghost" data-g="prev">Anterior</button>' : ''}<button class="gm-btn" data-g="next">${i < g.length - 1 ? 'Siguiente' : '¡A practicar!'}</button></div></div>`);
      bindSay(); U.say(it.c, 'ja'); $('[data-g=back]').onclick = home;
      const pv = $('[data-g=prev]'); if (pv) pv.onclick = () => { S('tap'); i--; show(); };
      $('[data-g=next]').onclick = () => { S('flip'); if (i < g.length - 1) { i++; show(); } else start(g, 'quiz'); }; };
    show(); };
  const reviews = () => { const a = reviewsOf().sort(() => Math.random() - .5).slice(0, 60); if (a.length) start(a, 'rev'); };
  const start = (list, mode) => { const E = list.map(it => ({ it, wrong: 0, left: 1 }));
    R = { mode, list: E, q: E.map(e => ({ e, k: mode === 'quiz' || stage(e.it.id) % 2 ? 't' : 'c' })).sort(() => Math.random() - .5), done: [], ok: 0, tot: 0, eff: 0, fast: 0, xp: 0, coins: 0 }; ask(); };
  const ask = () => {
    const Q = R.q.shift(); if (!Q) return finish(); R.cur = Q; R.qs = now(); R.lock = false; const it = Q.e.it, T = SC[it.sc];
    const tot = R.list.length, head = `<div class="gm-hud"><button class="gm-x" data-g="back" aria-label="Salir">${IC.back}</button><div class="gm-prog"><i style="width:${Math.round(R.done.length / Math.max(1, tot) * 100)}%"></i></div><span class="kj-cnt">${R.done.length}/${tot}</span></div>`;
    if (Q.k === 't') {
      U.mount('gm-kj gm-kjq kjr gm-kn', `<div class="gm-bg kj"></div>${head}<div class="gm-wrap"><div class="kj-q" style="--tc:${T.c}"><small>${T.n}</small><b class="kj-ch">${esc(it.c)}</b></div>
        <div class="kj-ask r">¿Cómo suena? <b>Escríbelo en romaji</b></div>
        <form class="kj-form" autocomplete="off"><input class="kj-in" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" placeholder="ka, shi, tsu…"><button class="kj-go" aria-label="Responder">${IC.play}</button></form>
        <div class="kj-msg"></div><div class="kj-after"></div></div>`);
      const inp = $('.kj-in'); setTimeout(() => inp.focus(), 60);
      $('.kj-form').onsubmit = (e) => { e.preventDefault(); if (R.lock) return next(); if (!norm(inp.value)) return; answer(check(it, inp.value)); };
    } else {
      const pool = Object.values(ITEMS).filter(x => x.sc === it.sc && x.kind === it.kind && x.id !== it.id).sort(() => Math.random() - .5).slice(0, 3);
      const ops = pool.concat([it]).sort(() => Math.random() - .5);
      U.mount('gm-kj gm-kjq kjm gm-kn', `<div class="gm-bg kj"></div>${head}<div class="gm-wrap"><div class="kj-q" style="--tc:${T.c}"><small>${T.n}</small><b class="kj-kw">${esc(it.r)}</b><button class="gm-spk" data-say="${esc(it.c)}" aria-label="Escuchar">${IC.spk}</button></div>
        <div class="kj-ask m">¿Cuál es? <b>Toca el ${T.n.toLowerCase()}</b></div><div class="kn-ops">${ops.map(o => `<button class="kn-op" data-o="${esc(o.id)}">${esc(o.c)}</button>`).join('')}</div>
        <div class="kj-msg"></div><div class="kj-after"></div></div>`);
      bindSay(); U.say(it.c, 'ja');
      $$('[data-o]').forEach(b => b.onclick = () => { if (R.lock) return; const ok = b.dataset.o === it.id; b.classList.add(ok ? 'ok' : 'bad'); if (!ok) { const c = $(`[data-o="${it.id}"]`); if (c) c.classList.add('ok'); } answer(ok); });
    }
    $('[data-g=back]').onclick = () => { S('tap'); R = null; save(); home(); };
  };
  const msg = (t, cls) => { const m = $('.kj-msg'); m.className = 'kj-msg pop ' + (cls || ''); m.innerHTML = t; };
  const answer = (ok) => {
    const Q = R.cur, e = Q.e, it = e.it; R.lock = true; const dt = (now() - R.qs) / 1000;
    if (dt < .9) R.fast++; else R.eff += Math.min(dt, 30);
    R.tot++; if (ok) { R.ok++; e.left = 0; R.xp += 3; if (P.kid) R.coins += 1; S('correct'); } else { e.wrong++; S('wrong'); R.q.splice(Math.min(R.q.length, 2 + Math.floor(Math.random() * 4)), 0, Q); }
    const f = $('.kj-form'); if (f) f.classList.add(ok ? 'ok' : 'bad');
    msg(ok ? `<b>¡Bien!</b> ${esc(it.c)} = ${esc(it.r)}` : `Era <b>${esc(it.c)} = ${esc(it.r)}</b>. ${esc(story(it))}`, ok ? 'ok' : 'bad');
    if (Q.k === 't') U.say(it.c, 'ja');
    $('.kj-after').innerHTML = `<div class="kn-mini">${art(it)}</div><button class="gm-btn ${ok ? '' : 'red'}" data-g="nx">Seguir</button>`;
    $('[data-g=nx]').onclick = next;
    if (ok) done(e);
  };
  const next = () => { S('tap'); ask(); };
  const done = (e) => { if (R.done.includes(e)) return; R.done.push(e); const k = st(P);
    if (R.mode === 'quiz') { k.it[e.it.id] = { s: 1, n: now() + INT[1] * H }; } else srs(k.it[e.it.id], e.wrong); save(); };
  const finish = () => {
    const r = R; R = null; save();
    const g = U.reward({ ok: r.ok, tot: r.tot, eff: r.eff, fast: r.fast, xp: r.xp, coins: r.coins, bonus: r.mode === 'quiz' ? 6 : Math.min(20, r.done.length), les: false, replay: false });
    const perf = r.done.filter(e => !e.wrong).length;
    U.mount('gm-kj gm-end gm-kn', `<div class="gm-bg kj"></div><div class="gm-wrap gm-res kj-res">
      <h2>${r.mode === 'quiz' ? '¡Fila aprendida!' : '¡Repasos listos!'}</h2><p class="gm-kn">${r.mode === 'quiz' ? 'Estos kana entran a Aprendiz. Vuelve en 4 horas para su primer repaso.' : `${perf} de ${r.done.length} sin errores`}</p>
      <div class="kj-tiles kj-resl">${r.done.map(e => `<span class="kj-tile t-r ${e.wrong ? 'miss' : ''}"><b>${esc(e.it.c)}</b><small>${STN[stage(e.it.id)]}</small></span>`).join('')}</div>
      <div class="gm-sum"><span><b>${r.ok}/${r.tot}</b><small>aciertos</small></span><span><b>${g.mins}</b><small>min de práctica</small></span>${g.coins ? `<span><b>+${g.coins}</b><small>monedas</small></span>` : ''}</div>
      <div class="kj-nav"><button class="gm-btn" data-g="home">Volver a Kana</button></div></div>`);
    S('fanfare'); $('[data-g=home]').onclick = () => { S('tap'); home(); };
  };

  K.kana = { open(prof) { P = prof || K.cur(); if (!P) return; ready().then(home); }, ready, stats: (p) => stats(p), check, ITEMS, GROUPS, art, _R: () => R };
})();
