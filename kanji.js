// Kotodama · Kanji como WaniKani + Remembering the Kanji (pedido de Mario, 2026-12-19). Vive en la Escuela de Idiomas (gramatica.js).
// - Radicales → kanji → vocabulario por niveles (kanji-datos.js). Un kanji se abre cuando sus radicales llegan a Gurú;
//   una palabra, cuando sus kanji llegan a Gurú. Se sube de nivel con el 90 % de los kanji del nivel en Gurú.
// - Etapas: Aprendiz 1-4, Gurú 1-2, Maestro, Iluminado, Quemado. Esperas: 4 h, 8 h, 1 d, 2 d, 1 sem, 2 sem, 1 mes, 4 meses.
//   Error: baja 1 etapa por cada 2 fallos (2 si ya era Gurú o más).
// - Lecciones de 5 con quiz; repasos escritos (significado en español y lectura en kana; el teclado convierte romaji a kana).
// - Escritura (RTK): con la palabra clave escribes el kanji con el dedo, lo comparas y te calificas. Tiene su propia repetición.
// Guardado: P.kj = { lv, it: { id: { s, n } }, w: { kanji: { s, n } } }  (id = r口, k口, v口)
(function () {
  const K = window.K; if (!K || !window.KANJI || !K.gram) return;
  const U = K.gram._ui, esc = U.esc, S = U.S, IC = U.IC;
  const $ = (s) => U.q(s), $$ = (s) => U.qa(s);
  const H = 3600e3, INT = { 1: 4, 2: 8, 3: 23, 4: 47, 5: 167, 6: 335, 7: 719, 8: 2879 };
  const STN = ['Por aprender', 'Aprendiz', 'Aprendiz', 'Aprendiz', 'Aprendiz', 'Gurú', 'Gurú', 'Maestro', 'Iluminado', 'Quemado'];
  const GRP = [['apr', 'Aprendiz', 1, 4, '#ff5d9e'], ['guru', 'Gurú', 5, 6, '#9b4dff'], ['mae', 'Maestro', 7, 7, '#3d6be0'], ['ilu', 'Iluminado', 8, 8, '#1fb6e6'], ['que', 'Quemado', 9, 9, '#4a4458']];
  const TY = { r: { n: 'Radical', c: '#1f8fe0' }, k: { n: 'Kanji', c: '#e8364a' }, v: { n: 'Vocabulario', c: '#8a3ee0' } };

  // ---------- datos ----------
  // Niveles 1-6 en kanji-datos.js (window.KANJI). Niveles 7-60 en kanji-t01…t18.js: cada archivo hace
  // (window.KANJI_T = window.KANJI_T || []).push({ n: 7, r: [...], k: [...], v: [...] }, …) y pone sus dibujos en window.KANJI_SVG.
  // Las tandas se cargan al abrir la Escuela (K.kanji.ready()).
  const TANDAS = Array.from({ length: 18 }, (_, i) => 'kanji-t' + String(i + 1).padStart(2, '0') + '.js').concat(['kanji-dibujos-base.js']);
  const ITEMS = {}, ORDER = []; let MAXLV = 1;
  const build = () => {
    for (const id in ITEMS) delete ITEMS[id]; ORDER.length = 0;
    const LV = window.KANJI.map((L, i) => Object.assign({ n: i + 1 }, L)).concat((window.KANJI_T || []).filter(L => L && L.n > 0)).sort((a, b) => a.n - b.n);
    const add = (it) => { if (ITEMS[it.id]) return; ITEMS[it.id] = it; ORDER.push(it); };
    LV.forEach(L => { const lv = L.n;
      (L.r || []).forEach(s => { const [c, m, st] = s.split('|'); add({ id: 'r' + c, t: 'r', c, lv, m: [m], st }); });
      (L.k || []).forEach(s => { const [c, m, rad, r, o, st, rs] = s.split('|'); add({ id: 'k' + c, t: 'k', c, lv, m: m.split(','), rad: [...(rad || '')], r: r ? r.split(',') : [], o: o ? o.split(',') : [], st, rs }); });
      (L.v || []).forEach(s => { const [c, m, r] = s.split('|'); add({ id: 'v' + c, t: 'v', c, lv, m: m.split(','), r: (r || '').split(',') }); });
    });
    // piezas: radical de cualquier tanda, o un kanji de un nivel anterior (estilo RTK)
    ORDER.forEach(it => { if (it.t === 'v') it.kj = [...it.c].filter(ch => ITEMS['k' + ch]);
      if (it.t === 'k') it.radIds = [...new Set(it.rad.map(ch => ITEMS['r' + ch] ? 'r' + ch : ITEMS['k' + ch] && ITEMS['k' + ch].lv < it.lv ? 'k' + ch : null).filter(Boolean))]; });
    // un radical se enseña a más tardar en el nivel del primer kanji que lo usa
    ORDER.forEach(it => { if (it.t === 'k') it.radIds.forEach(id => { const r = ITEMS[id]; if (r.t === 'r' && r.lv > it.lv) r.lv = it.lv; }); });
    MAXLV = LV.reduce((m, L) => Math.max(m, L.n), 1);
  };
  build();
  let loading = null;
  const ready = () => loading || (loading = Promise.all(TANDAS.map(f => new Promise(res => { const s = document.createElement('script'); s.src = f; s.onload = s.onerror = res; document.head.appendChild(s); }))).then(build));

  // ---------- dibujos ----------
  // window.KANJI_SVG['字'] = contenido de un <svg viewBox="0 0 100 100"> (sin <svg>), con los degradados comunes de abajo.
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    [['gold', '#ffe7a3', '#d79a2b'], ['ink', '#4a4458', '#16131c'], ['red', '#ff6b5e', '#b3242e'], ['jade', '#7fe0b0', '#1f8a5e'], ['sky', '#9fdcff', '#2f7fd6'],
     ['wood', '#d9a46a', '#7a4a22'], ['rose', '#ffc1d6', '#e0557f'], ['violet', '#c9a4ff', '#6a35c9'], ['paper', '#fffaf0', '#efe2c8'], ['stone', '#d7d3cc', '#8d867c']]
      .map(([n, a, b]) => `<linearGradient id="kjg-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('') +
    '<filter id="kjf-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".28"/></filter></defs></svg>';
  const defs = () => { if (!document.getElementById('kj-defs')) { const d = document.createElement('div'); d.id = 'kj-defs'; d.innerHTML = DEFS; document.body.appendChild(d); } };
  const svg = (c) => { const x = (window.KANJI_SVG || {})[c]; return x ? `<svg viewBox="0 0 100 100" class="kj-svg" aria-hidden="true">${x}</svg>` : ''; };
  const drawing = (it) => { defs(); const own = svg(it.c); if (own || it.t === 'r') return own ? `<div class="kj-art">${own}</div>` : '';
    const ps = (it.t === 'k' ? it.radIds : (it.kj || []).map(c => 'k' + c)).map(id => svg(ITEMS[id].c)).filter(Boolean).slice(0, 3);
    return ps.length ? `<div class="kj-art kj-mix n${ps.length}">${ps.join('')}</div>` : ''; };

  // ---------- estado y desbloqueo ----------
  const st = (P) => { const k = P.kj = P.kj || {}; k.lv = k.lv || 1; k.it = k.it || {}; k.w = k.w || {}; return k; };
  const stage = (P, id) => { const x = st(P).it[id]; return x ? x.s : -1; };
  const refresh = (P) => {
    const k = st(P); let changed = false;
    for (let guard = 0; guard < MAXLV; guard++) {
      for (const it of ORDER) { if (it.lv > k.lv || k.it[it.id]) continue;
        const ok = it.t === 'r' || (it.t === 'k' && it.radIds.every(r => stage(P, r) >= 5)) || (it.t === 'v' && it.kj.every(c => stage(P, 'k' + c) >= 5));
        if (ok) { k.it[it.id] = { s: 0, n: 0 }; changed = true; } }
      const lvK = ORDER.filter(it => it.t === 'k' && it.lv === k.lv);
      if (k.lv < MAXLV && (!lvK.length || lvK.filter(it => stage(P, it.id) >= 5).length / lvK.length >= .9)) { k.lv++; k.up = k.lv; changed = true; continue; }
      break;
    }
    return changed;
  };
  const now = () => Date.now();
  const lessonsOf = (P) => ORDER.filter(it => { const x = st(P).it[it.id]; return x && x.s === 0; }).sort((a, b) => a.lv - b.lv || 'rkv'.indexOf(a.t) - 'rkv'.indexOf(b.t));
  const reviewsOf = (P) => { const k = st(P), t = now(); const a = ORDER.filter(it => { const x = k.it[it.id]; return x && x.s >= 1 && x.s < 9 && x.n <= t; }).map(it => ({ it, w: false }));
    const w = Object.entries(k.w).filter(([c, x]) => x.s >= 1 && x.s < 9 && x.n <= t && ITEMS['k' + c]).map(([c]) => ({ it: ITEMS['k' + c], w: true })); return a.concat(w); };
  const stats = (P) => { refresh(P); const k = st(P); const g = {}; GRP.forEach(([id, , a, b]) => g[id] = ORDER.filter(it => { const s = stage(P, it.id); return s >= a && s <= b; }).length);
    return { lv: k.lv, les: lessonsOf(P).length, rev: reviewsOf(P).length, guru: ORDER.filter(it => it.t === 'k' && stage(P, it.id) >= 5).length, g }; };
  const nextReview = (P) => { const k = st(P); let m = Infinity; Object.values(k.it).forEach(x => { if (x.s >= 1 && x.s < 9) m = Math.min(m, x.n); }); Object.values(k.w).forEach(x => { if (x.s >= 1 && x.s < 9) m = Math.min(m, x.n); }); return m; };
  const when = (t) => { const d = t - now(); if (!isFinite(t)) return 'sin repasos pendientes'; if (d <= 0) return '¡ya!'; const h = d / H; return h < 1 ? `en ${Math.max(1, Math.round(d / 60e3))} min` : h < 24 ? `en ${Math.round(h)} h` : `en ${Math.round(h / 24)} días`; };
  const srs = (x, wrong) => { if (!wrong) x.s = Math.min(9, x.s + 1); else { const pen = x.s >= 5 ? 2 : 1; x.s = Math.max(1, x.s - Math.ceil(wrong / 2) * pen); } x.n = x.s >= 9 ? 0 : now() + INT[x.s] * H; };

  // ---------- teclado: romaji → kana ----------
  const RK = {}; (() => {
    const base = 'a あ i い u う e え o お ka か ki き ku く ke け ko こ sa さ si し shi し su す se せ so そ ta た ti ち chi ち tu つ tsu つ te て to と na な ni に nu ぬ ne ね no の ha は hi ひ hu ふ fu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ yo よ ra ら ri り ru る re れ ro ろ wa わ wo を ga が gi ぎ gu ぐ ge げ go ご za ざ zi じ ji じ zu ず ze ぜ zo ぞ da だ di ぢ du づ de で do ど ba ば bi び bu ぶ be べ bo ぼ pa ぱ pi ぴ pu ぷ pe ぺ po ぽ kya きゃ kyu きゅ kyo きょ sha しゃ shu しゅ sho しょ sya しゃ syu しゅ syo しょ cha ちゃ chu ちゅ cho ちょ tya ちゃ tyu ちゅ tyo ちょ nya にゃ nyu にゅ nyo にょ hya ひゃ hyu ひゅ hyo ひょ mya みゃ myu みゅ myo みょ rya りゃ ryu りゅ ryo りょ gya ぎゃ gyu ぎゅ gyo ぎょ ja じゃ ju じゅ jo じょ jya じゃ jyu じゅ jyo じょ zya じゃ zyu じゅ zyo じょ bya びゃ byu びゅ byo びょ pya ぴゃ pyu ぴゅ pyo ぴょ xa ぁ xi ぃ xu ぅ xe ぇ xo ぉ la ぁ li ぃ lu ぅ le ぇ lo ぉ xtu っ ltu っ xya ゃ xyu ゅ xyo ょ nn ん n\' ん - ー fa ふぁ fi ふぃ fe ふぇ fo ふぉ je じぇ she しぇ che ちぇ ti てぃ di でぃ';
    const p = base.split(' '); for (let i = 0; i < p.length; i += 2) RK[p[i]] = p[i + 1]; RK.ti = 'ち'; })();
  const toKana = (s, final) => { s = String(s).toLowerCase(); let out = '', i = 0;
    while (i < s.length) { const c = s[i];
      if (/[ぁ-んァ-ヶー]/.test(c)) { out += c; i++; continue; }
      if (c === s[i + 1] && /[bcdfghjklmpqrstvwxyz]/.test(c) && c !== 'n') { out += 'っ'; i++; continue; }
      if (c === 'n' && s[i + 1] === 'n') { const z = s[i + 2]; if (z === undefined && !final) { out += 'nn'; i += 2; continue; } out += 'ん'; i += /[aiueoy]/.test(z || '') ? 1 : 2; continue; }
      let hit = false; for (const L of [4, 3, 2, 1]) { const ch = s.substr(i, L); if (RK[ch]) { out += RK[ch]; i += L; hit = true; break; } }
      if (hit) continue;
      if (c === 'n' && s[i + 1] && !/[aiueoy]/.test(s[i + 1])) { out += 'ん'; i++; continue; }
      if (c === 'n' && final && !s[i + 1]) { out += 'ん'; i++; continue; }
      out += c; i++; }
    return out; };
  const hira = (s) => String(s).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const isKana = (s) => /^[ぁ-んァ-ヶー]+$/.test(s);
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').replace(/[^a-zñ0-9 ]/g, ' ').replace(/\b(el|la|los|las|un|una|de|del)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const lev = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
  const tol = (n) => n <= 3 ? 0 : n <= 5 ? 1 : n <= 8 ? 2 : 3;
  const checkMeaning = (it, ans) => { if (isKana(String(ans).replace(/\s/g, ''))) return 'kana'; const a = norm(ans); if (!a) return 'empty';
    for (const m of it.m) { const b = norm(m); if (!b) continue; const d = lev(a, b); if (d === 0) return 'ok'; if (d <= tol(b.length)) return 'close'; } return 'bad'; };
  const checkReading = (it, ans) => { const a = hira(toKana(ans.trim(), true)).replace(/\s/g, ''); if (!a) return 'empty'; if (!isKana(a)) return 'latin';
    const clean = (r) => hira(r).replace(/[.\-\s]/g, '');
    if (it.r.some(r => clean(r) === a)) return 'ok';
    if ((it.o || []).some(r => clean(r) === a || clean(r.split('.')[0]) === a)) return 'other';
    return 'bad'; };

  // ---------- pantallas ----------
  let P = null, R = null;
  const tile = (it, big) => { const s = stage(P, it.id), lock = s < 0; return `<button class="kj-tile t-${it.t} ${lock ? 'lock' : ''} ${big ? 'big' : ''}" data-it="${esc(it.id)}" title="${esc(it.m[0])}">
    <b>${esc(it.c)}</b>${big ? `<small>${esc(it.m[0])}</small>` : ''}<i class="kj-sb" style="--p:${lock ? 0 : Math.max(.08, s / 9)}"></i></button>`; };
  const home = () => {
    refresh(P); try { K.save(P.id); } catch (e) { }
    const k = st(P), s = stats(P), up = k.up; if (up) { delete k.up; }
    const lvIt = ORDER.filter(it => it.lv === k.lv), kk = lvIt.filter(it => it.t === 'k'), kg = kk.filter(it => stage(P, it.id) >= 5).length;
    const need = Math.ceil(kk.length * .9);
    U.mount('gm-kj', `<div class="gm-bg kj"></div>${U.topbar('Kanji', 'Radicales · kanji · vocabulario', true)}
      <div class="gm-wrap">
        ${up ? `<div class="kj-up"><b>¡Subiste al nivel ${up}!</b><small>Se abrieron radicales nuevos.</small></div>` : ''}
        <div class="kj-hero"><div class="kj-lv"><small>Nivel</small><b>${k.lv}</b><i>de ${MAXLV}</i></div>
          <div class="kj-hb"><button class="kj-btn kj-les" data-g="les" ${s.les ? '' : 'disabled'}><b>${s.les}</b><span>Lecciones</span></button>
          <button class="kj-btn kj-rev" data-g="rev" ${s.rev ? '' : 'disabled'}><b>${s.rev}</b><span>Repasos</span></button></div>
          <p class="kj-next">Próximo repaso: <b>${s.rev ? '¡ya!' : when(nextReview(P))}</b></p></div>
        <div class="kj-grp">${GRP.map(([id, n, , , c]) => `<span style="--c:${c}"><b>${s.g[id]}</b><small>${n}</small></span>`).join('')}</div>
        <div class="kj-card"><h3>Nivel ${k.lv}: kanji para subir <em>${kg}/${need}</em></h3><div class="kj-bar"><i style="width:${Math.min(100, kg / Math.max(1, need) * 100)}%"></i></div>
          <h4>Radicales</h4><div class="kj-tiles">${lvIt.filter(it => it.t === 'r').map(it => tile(it)).join('')}</div>
          <h4>Kanji</h4><div class="kj-tiles">${kk.map(it => tile(it)).join('')}</div>
          <h4>Vocabulario</h4><div class="kj-tiles voc">${lvIt.filter(it => it.t === 'v').map(it => tile(it)).join('')}</div></div>
        <div class="kj-how"><b>Cómo funciona</b><p>Primero aprendes las piezas (radicales). Cuando una pieza llega a <b>Gurú</b>, se abren los kanji que la usan; cuando un kanji llega a Gurú, se abren sus palabras. Cada repaso bien hecho espera más tiempo (4 h, 8 h, 1 día, 2 días, 1 semana… hasta 4 meses) hasta que el kanji queda <b>Quemado</b> en tu memoria. En la <b>Escritura</b> ves la palabra clave y escribes el kanji con el dedo.</p></div>
      </div>`);
    $('[data-g=back]').onclick = () => K.gram.escuela();
    const bl = $('[data-g=les]'); if (bl) bl.onclick = () => { S('bell'); lessons(); };
    const br = $('[data-g=rev]'); if (br) br.onclick = () => { S('bell'); reviews(); };
    $$('[data-it]').forEach(b => b.onclick = () => { S('tap'); info(ITEMS[b.dataset.it]); });
  };
  const hl = (txt, it) => esc(txt).replace(new RegExp('(' + it.m.map(m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), '<b class="kj-hl">$1</b>');
  const readHtml = (it) => it.t === 'k' ? `<div class="kj-rd"><span><small>Se pregunta</small><b>${esc(it.r.join('、'))}</b></span>${it.o.length ? `<span><small>Otras lecturas</small><b>${esc(it.o.join('、'))}</b></span>` : ''}</div>` : `<div class="kj-rd"><span><small>Lectura</small><b>${esc(it.r.join('、'))}</b></span></div>`;
  const parts = (it) => it.t === 'k' ? it.radIds.map(id => tile(ITEMS[id], true)).join('<i class="kj-plus">+</i>') : it.t === 'v' ? it.kj.map(c => tile(ITEMS['k' + c], true)).join('<i class="kj-plus">+</i>') : '';
  const sheet = (it) => {
    const T = TY[it.t]; const s = stage(P, it.id);
    return `<div class="kj-sheet t-${it.t}"><div class="kj-big" style="--tc:${T.c}">${drawing(it)}<small>${T.n} · nivel ${it.lv}</small><b>${esc(it.c)}</b><em>${esc(it.m[0])}</em></div>
      ${it.t !== 'r' ? `<div class="kj-sec"><h4>${it.t === 'k' ? 'Radicales' : 'Kanji'}</h4><div class="kj-parts">${parts(it)}</div></div>` : ''}
      <div class="kj-sec"><h4>Significado</h4><p class="kj-mm">${esc(it.m.join(', '))}</p>${it.st ? `<p class="kj-story">${hl(it.st, it)}</p>` : ''}</div>
      ${it.t !== 'r' ? `<div class="kj-sec"><h4>Lectura <button class="gm-spk" data-say="${esc(it.t === 'v' ? it.c : it.r[0])}" aria-label="Escuchar">${IC.spk}</button></h4>${readHtml(it)}${it.rs ? `<p class="kj-story">${esc(it.rs)}</p>` : ''}
        ${it.t === 'k' ? (() => { const vs = ORDER.filter(v => v.t === 'v' && v.kj.includes(it.c)).slice(0, 4); return vs.length ? `<div class="kj-ex">${vs.map(v => `<button data-say="${esc(v.c)}"><b>${esc(v.c)}</b><small>${esc(v.r[0])} · ${esc(v.m[0])}</small></button>`).join('')}</div>` : ''; })() : ''}</div>` : ''}
      ${s >= 0 ? `<p class="kj-stg">Etapa: <b>${STN[s]}</b>${s >= 1 && s < 9 ? ` · próximo repaso ${when(st(P).it[it.id].n)}` : ''}</p>` : '<p class="kj-stg">Todavía bloqueado: aprende antes sus piezas.</p>'}</div>`;
  };
  const bindSheet = () => { $$('[data-say]').forEach(b => b.onclick = () => { S('tap'); U.say(b.dataset.say, 'ja'); }); $$('.kj-parts [data-it]').forEach(b => b.onclick = () => { S('tap'); info(ITEMS[b.dataset.it]); }); };
  const info = (it) => { U.mount('gm-kj', `<div class="gm-bg kj"></div>${U.topbar(TY[it.t].n + ': ' + esc(it.c), esc(it.m[0]), true)}<div class="gm-wrap">${sheet(it)}</div>`); $('[data-g=back]').onclick = home; bindSheet(); };

  // ---------- lecciones (de 5 en 5) ----------
  const lessons = () => {
    const batch = lessonsOf(P).slice(0, 5); if (!batch.length) return home(); let i = 0; const t0 = now();
    const show = () => { const it = batch[i];
      U.mount('gm-kj gm-kjl', `<div class="gm-bg kj"></div>${U.topbar('Lección ' + (i + 1) + ' de ' + batch.length, TY[it.t].n, true)}<div class="gm-wrap">${sheet(it)}
        <div class="kj-nav"><button class="gm-btn ghost" data-g="prev" ${i ? '' : 'disabled'}>Anterior</button><button class="gm-btn" data-g="next">${i < batch.length - 1 ? 'Siguiente' : '¡Al quiz!'}</button></div></div>`);
      $('[data-g=back]').onclick = home; bindSheet();
      if (it.t !== 'r') setTimeout(() => U.say(it.t === 'v' ? it.c : it.r[0], 'ja'), 350);
      $('[data-g=prev]').onclick = () => { if (i) { i--; S('tap'); show(); } };
      $('[data-g=next]').onclick = () => { S('flip'); if (i < batch.length - 1) { i++; show(); } else quiz(batch, Math.min(240, (now() - t0) / 1000)); }; };
    show();
  };
  // preguntas: radical = significado; kanji y vocabulario = significado + lectura (orden al azar, como WaniKani)
  const qsOf = (list) => { const q = []; list.forEach(e => { q.push({ e, k: 'm' }); if (e.it.t !== 'r' && !e.w) q.push({ e, k: 'r' }); if (e.w) q[q.length - 1].k = 'w'; }); return q.sort(() => Math.random() - .5); };
  const quiz = (batch, read) => { R = { mode: 'quiz', list: batch.map(it => ({ it, w: false, wrong: 0, left: it.t === 'r' ? 1 : 2 })), ok: 0, tot: 0, eff: read || 0, fast: 0, xp: 0, coins: 0, done: [] }; R.q = qsOf(R.list); ask(); };
  const reviews = () => { const list = reviewsOf(P).sort(() => Math.random() - .5).slice(0, 60).map(x => ({ it: x.it, w: x.w, wrong: 0, left: x.w ? 1 : x.it.t === 'r' ? 1 : 2 }));
    R = { mode: 'rev', list, ok: 0, tot: 0, eff: 0, fast: 0, xp: 0, coins: 0, done: [] }; R.q = qsOf(list); ask(); };

  const ask = () => {
    const Q = R.q.shift(); if (!Q) return finish();
    R.cur = Q; R.qs = now(); R.lock = false; const it = Q.e.it, T = TY[it.t];
    const left = R.list.filter(e => e.left > 0).length, tot = R.list.length;
    const head = `<div class="gm-hud"><button class="gm-x" data-g="back" aria-label="Salir">${IC.back}</button><div class="gm-prog"><i style="width:${Math.round((tot - left) / Math.max(1, tot) * 100)}%"></i></div><span class="kj-cnt">${R.done.length}/${tot}</span></div>`;
    if (Q.k === 'w') {
      U.mount('gm-kj gm-kjq kjw', `<div class="gm-bg kj"></div>${head}<div class="gm-wrap"><div class="kj-q" style="--tc:${T.c}"><small>Escritura · palabra clave</small><b class="kj-kw">${esc(it.m[0])}</b></div>
        <p class="kj-hint">Escribe el kanji con el dedo y luego compáralo.</p><div class="kj-pad"><canvas width="600" height="600"></canvas><span class="kj-ghost">${esc(it.c)}</span></div>
        <div class="kj-nav"><button class="gm-btn ghost" data-g="clr">Borrar</button><button class="gm-btn ghost" data-g="story">Ver historia</button><button class="gm-btn" data-g="show">Comparar</button></div>
        <p class="kj-story" hidden>${hl(it.st || '', it)}</p><div class="kj-self" hidden><button class="gm-btn red" data-g="no">Me equivoqué</button><button class="gm-btn" data-g="yes">¡Lo escribí bien!</button></div></div>`);
      pad($('.kj-pad canvas'));
      $('[data-g=clr]').onclick = () => { S('tap'); pad($('.kj-pad canvas'), true); };
      $('[data-g=story]').onclick = () => { S('tap'); $('.kj-story').hidden = false; };
      $('[data-g=show]').onclick = () => { S('flip'); $('.kj-pad').classList.add('show'); $('.kj-self').hidden = false; $('[data-g=show]').disabled = true; };
      $('[data-g=yes]').onclick = () => grade(true); $('[data-g=no]').onclick = () => grade(false);
    } else {
      const isR = Q.k === 'r';
      U.mount('gm-kj gm-kjq ' + (isR ? 'kjr' : 'kjm'), `<div class="gm-bg kj"></div>${head}<div class="gm-wrap"><div class="kj-q" style="--tc:${T.c}"><small>${T.n}</small><b class="kj-ch">${esc(it.c)}</b></div>
        <div class="kj-ask ${isR ? 'r' : 'm'}">${T.n} · <b>${isR ? 'Lectura' : 'Significado'}</b>${isR ? ' (en kana)' : ' (en español)'}</div>
        <form class="kj-form" autocomplete="off"><input class="kj-in" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" lang="${isR ? 'ja' : 'es'}" placeholder="${isR ? 'escribe en romaji: ka, shi…' : 'tu respuesta'}"><button class="kj-go" aria-label="Responder">${IC.play}</button></form>
        <div class="kj-msg"></div><div class="kj-after"></div></div>`);
      const inp = $('.kj-in'); setTimeout(() => inp.focus(), 60);
      if (isR) inp.addEventListener('input', () => { const v = inp.value, k = toKana(v, false); if (k !== v) inp.value = k; });
      $('.kj-form').onsubmit = (e) => { e.preventDefault(); if (R.lock) { next(); return; } submit(inp.value); };
    }
    $('[data-g=back]').onclick = () => { S('tap'); R = null; save(); home(); }; // lo ya terminado quedó guardado
  };
  const msg = (t, cls) => { const m = $('.kj-msg'); m.className = 'kj-msg ' + (cls || ''); m.innerHTML = t; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); };
  const submit = (val) => {
    const Q = R.cur, it = Q.e.it, isR = Q.k === 'r';
    if (isR) { const v = toKana(val, true); $('.kj-in').value = v; }
    const r = isR ? checkReading(it, val) : checkMeaning(it, val);
    if (r === 'empty') return;
    if (r === 'kana') { S('wrong'); return msg('Aquí buscamos el <b>significado</b> en español, no la lectura.', 'warn'); }
    if (r === 'latin') { S('wrong'); return msg('Escríbelo en kana: con el teclado normal, teclea en romaji y se convierte solo.', 'warn'); }
    if (r === 'other') { S('wrong'); return msg(`Esa lectura también existe, pero aquí te pedimos la que enseñamos para este ${TY[it.t].n.toLowerCase()}.`, 'warn'); }
    const ok = r === 'ok' || r === 'close'; answer(ok, r === 'close' ? 'Casi: revisa cómo se escribe.' : '');
  };
  const answer = (ok, note) => {
    const Q = R.cur, e = Q.e, it = e.it; R.lock = true; const dt = (now() - R.qs) / 1000;
    if (dt < .9) R.fast++; else R.eff += Math.min(dt, 45);
    R.tot++; if (ok) { R.ok++; e.left--; R.xp += 5; if (P.kid) R.coins += 2; S('correct'); } else { e.wrong++; S('wrong'); R.q.splice(Math.min(R.q.length, 2 + Math.floor(Math.random() * 4)), 0, Q); }
    const f = $('.kj-form'); if (f) f.classList.add(ok ? 'ok' : 'bad');
    const ans = Q.k === 'r' ? it.r.join('、') : it.m.join(', ');
    msg(ok ? `${note ? note + ' ' : ''}<b>¡Bien!</b> ${esc(ans)}` : `La respuesta era: <b>${esc(ans)}</b>`, ok ? 'ok' : 'bad');
    if (Q.k === 'r' && it.t !== 'r') U.say(it.t === 'v' ? it.c : it.r[0], 'ja');
    $('.kj-after').innerHTML = `<button class="gm-btn ghost" data-g="info">Ver ficha</button><button class="gm-btn ${ok ? '' : 'red'}" data-g="nx">Seguir</button>`;
    $('[data-g=info]').onclick = () => { S('tap'); const a = $('.kj-after'); a.insertAdjacentHTML('afterend', sheet(it)); $('[data-g=info]').remove(); bindSheet(); };
    $('[data-g=nx]').onclick = next;
    if (e.left <= 0) done(e);
  };
  const grade = (ok) => { const Q = R.cur, e = Q.e; R.tot++; R.eff += Math.min(45, (now() - R.qs) / 1000); if (ok) { R.ok++; R.xp += 5; e.left = 0; S('correct'); } else { e.wrong++; e.left = 0; S('wrong'); } done(e); next(); };
  const next = () => { S('tap'); ask(); };
  // un elemento terminó: aplicar repetición espaciada
  const done = (e) => {
    if (R.done.includes(e)) return; R.done.push(e);
    const k = st(P);
    if (R.mode === 'quiz') { const x = k.it[e.it.id]; if (x && x.s === 0) { x.s = 1; x.n = now() + INT[1] * H; } if (e.it.t === 'k' && !k.w[e.it.c]) k.w[e.it.c] = { s: 1, n: now() + INT[1] * H }; }
    else if (e.w) srs(k.w[e.it.c], e.wrong);
    else srs(k.it[e.it.id], e.wrong);
    save();
  };
  const save = () => { refresh(P); try { K.save(P.id); } catch (e) { } };
  const finish = () => {
    const r = R; R = null; const lv0 = st(P).lv; save();
    const g = U.reward({ ok: r.ok, tot: r.tot, eff: r.eff, fast: r.fast, xp: r.xp, coins: r.coins, bonus: r.mode === 'quiz' ? 10 : Math.min(30, r.done.length * 2), les: false, replay: false });
    const perf = r.done.filter(e => !e.wrong).length;
    U.mount('gm-kj gm-end', `<div class="gm-bg kj"></div><div class="gm-wrap gm-res kj-res">
      <h2>${r.mode === 'quiz' ? '¡Lección aprendida!' : '¡Repasos listos!'}</h2><p class="gm-kn">${r.mode === 'quiz' ? 'Estos elementos entran a Aprendiz. Vuelve en 4 horas para su primer repaso.' : `${perf} de ${r.done.length} sin errores`}</p>
      <div class="kj-tiles kj-resl">${r.done.map(e => `<span class="kj-tile t-${e.it.t} ${e.wrong ? 'miss' : ''}"><b>${esc(e.it.c)}</b><small>${e.w ? 'escritura' : STN[e.w ? 0 : stage(P, e.it.id)]}</small></span>`).join('')}</div>
      <div class="gm-sum"><span><b>${r.ok}/${r.tot}</b><small>aciertos</small></span><span><b>${g.mins}</b><small>min de práctica</small></span>${g.coins ? `<span><b>+${g.coins}</b><small>monedas</small></span>` : ''}</div>
      ${st(P).lv > lv0 ? `<div class="kj-up"><b>¡Subiste al nivel ${st(P).lv}!</b></div>` : ''}
      <div class="gm-endb">${lessonsOf(P).length ? `<button class="gm-big" data-g="les">${IC.play}<span><b>Más lecciones</b><small>${lessonsOf(P).length} esperando</small></span></button>` : ''}<button class="gm-btn ghost" data-g="home">Volver a Kanji</button></div></div>`);
    S('fanfare'); const b = $('[data-g=les]'); if (b) b.onclick = () => { S('bell'); lessons(); }; $('[data-g=home]').onclick = home;
  };
  // pizarra para escribir con el dedo
  const pad = (cv, clear) => { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 3; c.setLineDash([12, 12]);
    c.beginPath(); c.moveTo(300, 0); c.lineTo(300, 600); c.moveTo(0, 300); c.lineTo(600, 300); c.stroke(); c.setLineDash([]); if (clear) return;
    let draw = false, lx = 0, ly = 0; const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 600]; };
    cv.onpointerdown = (e) => { e.preventDefault(); draw = true; [lx, ly] = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { } };
    cv.onpointermove = (e) => { if (!draw) return; const [x, y] = pos(e); c.strokeStyle = '#1a1428'; c.lineWidth = 26; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(lx, ly); c.lineTo(x, y); c.stroke(); lx = x; ly = y; };
    cv.onpointerup = cv.onpointercancel = () => { draw = false; }; };

  K.kanji = { open(prof) { P = prof || K.cur(); if (!P) return; ready().then(home); }, ready, stats, drawing, ITEMS_ALL: () => ORDER, toKana, checkMeaning, checkReading, _R: () => R, ITEMS };
})();
