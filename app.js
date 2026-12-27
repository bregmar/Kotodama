// Kotodama: pantallas y motor de lecciones
{
const { $, $$, esc, shuffle, pick, ic, sfx } = K;
const app = $('#app');
let tab = 'hub';
const M = window.MASCOTS;
const L = (P) => K.catalog(P.lang);
const isJa = (P) => K.isCJK(P.lang); // japonés o mandarín: escritura propia + romaji/pinyin
const isJp = (P) => P.lang === 'ja';
const LG = (P) => K.lang(P.lang);
const voiceOf = (P) => L(P).voice;
const showRomaji = (P) => isJa(P) && (K.state.settings.romaji !== false);

// ---------- piezas visuales ----------
const avatar = (P) => `<div class="av">${P.photo && P.photo.startsWith('data:image/') ? `<img src="${esc(P.photo)}" alt="">` : mascot(P.masc, 'idle', 80)}</div>`;
K.avatar = avatar;
const starRow = (n) => [0, 1, 2].map(i => i < n ? ic.star : ic.stargrey).join('');
const jpText = (it, size) => {
  if (!it.kana || it.kana === it.tgt) return `<span>${esc(it.tgt)}</span>`;
  return `<ruby style="ruby-position:over">${esc(it.tgt)}<rt style="font-size:${size || .42}em;color:#6b6282">${esc(it.kana)}</rt></ruby>`;
};
const say = (P, it) => K.speak(isJa(P) ? (it.kana && it.ty !== 's' ? it.tgt : it.tgt) : it.tgt, voiceOf(P));
const catName = Object.fromEntries(Object.entries(window.MASCOTS).map(([k, v]) => [k, v.cat]));
// mascota según el tipo de ejercicio
const EXM = { intro: 'capi', mc: 'capi', rev: 'capi', match: 'capi', listen: 'oka', klisten: 'oka', speak: 'kitsu', type: 'wombi', ktype: 'kappa', vtype: 'tanu', verb: 'tanu', order: 'baku', fill: 'baku', smc: 'baku', kmc: 'kappa' };
const lvlOf2 = (P) => { const b = K.bandOfNode(P); return { b, label: K.levelLabel(P) }; };
const rankOf = (P) => (window.RANKS[K.bandOfNode(P) % window.RANKS.length] || {}).t || '';

// ---------- efectos ----------
const fx = $('#fx');
K.petals = (n = 40) => {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'); p.className = 'petal';
    const x = Math.random() * innerWidth, dx = (Math.random() - .5) * 300, rot = Math.random() * 720;
    p.style.left = x + 'px'; p.style.top = '-20px'; p.style.background = pick(['#ffb7c9', '#ffd1dc', '#ff9db5', '#ffe08a', '#fff']);
    fx.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${dx}px,${innerHeight + 60}px) rotate(${rot}deg)` }], { duration: 2200 + Math.random() * 1800, delay: Math.random() * 600, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = () => p.remove();
  }
};
K.burst = (x, y, n = 14) => {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'); p.className = 'petal'; p.style.left = x + 'px'; p.style.top = y + 'px';
    p.style.background = pick(['#ffc83d', '#3cc47c', '#ff9db5', '#5fb8ff']); fx.appendChild(p);
    const a = Math.random() * 6.28, d = 60 + Math.random() * 90;
    p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.4) rotate(${d * 4}deg)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => p.remove();
  }
};
const coinFly = (fromEl, n) => {
  const target = $('#coinStat') || $('.combo'); if (!fromEl) return;
  const r = fromEl.getBoundingClientRect(), t = target ? target.getBoundingClientRect() : { left: innerWidth - 40, top: 10 };
  for (let i = 0; i < Math.min(n, 8); i++) {
    const c = document.createElement('div'); c.className = 'coinfly'; c.innerHTML = ic.coin; document.body.appendChild(c);
    c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + 'px';
    c.animate([{ transform: 'translate(0,0) scale(.6)' }, { transform: `translate(${(t.left - r.left - r.width / 2) / 2}px,-80px) scale(1.2)`, offset: .4 }, { transform: `translate(${t.left - r.left - r.width / 2}px,${t.top - r.top}px) scale(.7)` }], { duration: 750, delay: i * 70, easing: 'ease-in' }).onfinish = () => { c.remove(); sfx.coin(); };
  }
};

// ---------- 1. ¿Quién juega? ----------
const renderWho = () => {
  K.inLesson = false; document.body.classList.remove('kid');
  const S = K.state, T = K.ini, first = T.needsStart();
  const syncHTML = K.cap.db ? '<span class="ti-sync"><i></i>Progreso sincronizado entre tus aparatos</span>' : K.ghReady() && !K.syncErr ? '<span class="ti-sync"><i></i>Progreso sincronizado con la familia</span>' : `<div class="ti-bubble"><b>${K.syncErr ? 'Este aparato no logra sincronizar.' : 'Este aparato todavía no comparte el progreso.'}</b><br><span class="small">Enlázalo para que el avance y el examen de nivel sean los mismos en todos los iPad y iPhone.</span><div class="row" style="justify-content:center;margin-top:8px"><button class="btn" id="lnk">Enlazar este aparato</button></div></div>`;
  app.innerHTML = (T.whoScene || T.scene)() + T.speakerBtn() + `<div class="who ti${T.whoScene ? ' kt-who' : ''}${first ? ' ti-wait' : ''}">
    ${(T.whoLogo || T.logo)()}
    <div class="ti-ribbon">¿Quién va a jugar hoy?</div>
    <div class="players">${K.order().map((id, k) => { const P = S.profiles[id]; return `<button class="pl" data-who="${id}" style="--k:${k};--c:${T.COLS[k % T.COLS.length]}">${avatar(P)}<span class="nm">${esc(P.name)}</span>
      <span class="tag">${LG(P).flag} ${LG(P).name} · ${P.placed ? esc(K.levelLabel(P)) : 'nuevo'}${K.langsOf(P).length > 1 ? ` <small>+${K.langsOf(P).length - 1}</small>` : ''}</span>
      <span class="ti-meta">${P.pin ? `<span>${T.ICON.lock()}</span>` : ''}${P.streak.n ? `<span>${T.ICON.flame()} ${P.streak.n} días</span>` : ''}</span></button>`; }).join('')}</div>
    <div class="ti-btm"><button class="btn ghost" data-act="parents">Panel de padres</button>${K.VER ? `<div style="font-size:11px;opacity:.55;margin-top:6px;text-align:center">versión ${K.verName ? K.verName(K.VER) : K.VER}</div>` : ''}</div>
    ${syncHTML}
  </div>`;
  T.bindMute();
  K.tv?.mount($('.ti-btm'));
  const lk = $('#lnk'); if (lk) lk.onclick = () => { K.sfx.select(); linkDevice(''); };
  const enter = (id, el) => { S.current = id; K.save(); const P = K.cur(); K.rollDay(P); const r = el.getBoundingClientRect();
    T.iris(r.left + r.width / 2, r.top + r.height / 2, getComputedStyle(el).getPropertyValue('--c').trim(), () => { window.scrollTo(0, 0); if (!P.placed) renderPlacementIntro(); else { tab = 'hub'; renderHome(); } }); };
  T.bindCards($('.who'), '[data-who]', (b) => { const P = S.profiles[b.dataset.who]; if (P.pin) askPin(() => enter(P.id, b), { title: `Hola, ${P.name}`, sub: 'Escribe tu clave secreta de 4 números', ok: (v) => v === P.pin || v === K.state.settings.pin }); else enter(P.id, b); });
  $('[data-act=parents]').onclick = () => { K.sfx.select(); askPin(renderParents); };
  if (first) T.press($('.who'), () => { const w = $('.who'); if (w) w.classList.remove('ti-wait'); });
};

// ---------- cabecera y pestañas ----------
const header = (P) => `<div class="top">
  <button class="me" data-act="who" aria-label="Cambiar de jugador">${avatar(P)}<span>${esc(P.name)}</span></button>
  <button class="pill" data-act="lang" title="Cambiar de idioma" style="border:0;cursor:pointer;font:inherit">${LG(P).flag} ${K.levelLabel(P).startsWith(LG(P).exam) ? '' : LG(P).exam + ' '}${esc(K.levelLabel(P))} ▾</button>
  <span class="sp"></span>
  <span class="stat" title="Racha">${ic.flame}${P.streak.n}</span>
  <span class="stat" title="Experiencia">${ic.gem}${P.xp}</span>
  ${P.kid ? `<span class="stat" id="coinStat" title="Monedas">${ic.coin}${P.coins}<small class="usd">${K.usd(P.coins)}</small></span>` : ''}
</div>`;
const tabsBar = () => `<nav class="tabs">${[['hub', 'Inicio', K.ini.ICON.home()], ['path', 'Camino', ic.path], ['arena', 'Arena', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 4 4"/><path d="m7 17-3 3"/><path d="m3 19 2 2"/></svg>'], ['rank', 'Ranking', ic.trophy], ['book', 'Sellos', ic.stamp], ['me', 'Perfil', ic.user]].map(([k, t, i]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${i}${t}</button>`).join('')}</nav>`;
const bindChrome = () => {
  $$('[data-tab]').forEach(b => b.onclick = () => { sfx.tap(); tab = b.dataset.tab; renderHome(); });
  const w = $('[data-act=who]'); if (w) w.onclick = () => { K.sfx.back(); renderWho(); };
  const lg = $('[data-act=lang]'); if (lg) lg.onclick = () => { sfx.tap(); pickLang(K.cur()); };
};
// ---------- idiomas: cada perfil puede estudiar varios ----------
const pickLang = (P) => {
  const ov = document.createElement('div'); ov.className = 'ov';
  const row = (l) => { const m = K.lang(l), c = K.courseOf(P, l), on = l === P.lang, has = K.langsOf(P).includes(l) && (c.placed || c.node);
    return `<button class="opt" data-l="${l}" style="display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:10px;text-align:left;min-height:0;padding:10px 12px;${on ? 'outline:3px solid #8e7cff;' : ''}"><span style="font-size:30px">${m.flag}</span><span style="flex:1"><b>${esc(m.name)}</b><br><span class="small muted">${on ? 'Estudiando ahora · ' : ''}${has ? `${K.levelLabel({ lang: l, node: c.node }).startsWith(m.exam) ? '' : m.exam + ' '}${esc(K.levelLabel({ lang: l, node: c.node }))}` : 'Empezar'}</span></span></button>`; };
  ov.innerHTML = `<div class="modal" style="max-height:90vh;overflow:auto"><h3>¿Qué idioma quieres practicar?</h3><p class="muted small">Puedes estudiar varios. Cada idioma guarda su propio avance; tu racha, gemas, monedas y criaturas son las mismas.</p>
    <div class="opts" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${Object.keys(K.LANGS).filter(l => window.CONTENT[l]).map(row).join('')}</div>
    <button class="btn ghost wide" id="lx" style="margin-top:10px">Cerrar</button></div>`;
  document.body.appendChild(ov);
  $('#lx', ov).onclick = () => ov.remove();
  $$('[data-l]', ov).forEach(b => b.onclick = () => { sfx.tap(); const l = b.dataset.l; ov.remove(); if (l === P.lang) return;
    K.switchLang(P, l); K.save(P.id); K.toast(`Ahora practicas ${K.lang(l).low}`);
    if (!P.placed) renderPlacementIntro(); else { tab = 'hub'; renderHome(); } });
};

// ---------- 2. Camino ----------
const nodeColor = (P, n) => {
  if (n.kind === 'exam') return '#e8453c'; if (n.kind === 'review') return M.ryu.color; if (n.kind === 'inf') return '#8e7cff';
  return M[L(P).units[n.unit].m].color;
};
// adornos del Camino dibujados (antes eran emojis): flor, farolito, hoja, nube, ola, copo y destello
const DS = (b) => `<svg viewBox="0 0 40 40" width="1em" height="1em">${b}</svg>`;
const DART = {
  sakura: DS('<g transform="translate(20 20)">' + [0, 72, 144, 216, 288].map(a => `<ellipse rx="6.5" ry="9" cy="-9" fill="#ffc2d6" stroke="#e97fa4" stroke-width="1.4" transform="rotate(${a})"/>`).join('') + '<circle r="4" fill="#ffe08a" stroke="#e9a515"/></g>'),
  lantern: DS('<path d="M20 3v4" stroke="#5a3a2a" stroke-width="2"/><rect x="14" y="6" width="12" height="3" rx="1" fill="#3b2a22"/><ellipse cx="20" cy="21" rx="11" ry="12" fill="#e8453c" stroke="#8f1f1a" stroke-width="1.6"/><path d="M10 17h20M9.5 21h21M10 25h20" stroke="#b8302a" stroke-width="1.2"/><ellipse cx="16" cy="16" rx="3" ry="5" fill="#fff" opacity=".35"/><rect x="14" y="32" width="12" height="3" rx="1" fill="#3b2a22"/><path d="M20 35v4" stroke="#ffc83d" stroke-width="2"/>'),
  leaf: DS('<path d="M20 4l3 7 6-3-1 7 7 1-5 5 4 5-7-1 0 7-7-5-7 5 0-7-7 1 4-5-5-5 7-1-1-7 6 3z" fill="#ff9b3d" stroke="#c4561a" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 12v24" stroke="#c4561a" stroke-width="1.4"/>'),
  cloud: DS('<path d="M8 28h24a6 6 0 0 0 0-12 8 8 0 0 0-15-3 6 6 0 0 0-9 4 5.5 5.5 0 0 0 0 11z" fill="#fff" stroke="#c9d8ee" stroke-width="1.4"/><path d="M9 26h22" stroke="#e3ecf8" stroke-width="2"/>'),
  wave: DS('<path d="M3 26c5-12 15-14 20-6-6-1-8 5-3 7 6 2 12-2 17-1v8H3z" fill="#3d8bff" stroke="#1f5bb8" stroke-width="1.4"/><path d="M7 24c3-6 9-8 13-5" stroke="#fff" stroke-width="1.6" fill="none"/>'),
  snow: DS('<g stroke="#9fd3ff" stroke-width="2.4" stroke-linecap="round">' + [0, 60, 120].map(a => `<path d="M20 5v30M15 9l5 4 5-4M15 31l5-4 5 4" transform="rotate(${a} 20 20)"/>`).join('') + '</g>'),
  spark: DS('<path d="M20 3l4 13 13 4-13 4-4 13-4-13-13-4 13-4z" fill="#ffe36b" stroke="#e9a515" stroke-width="1.2" stroke-linejoin="round"/>'),
  fan: DS('<path d="M20 34L5 16a21 21 0 0 1 30 0z" fill="#ff6f91" stroke="#a8304f" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 34L12 11M20 34V9M20 34l8-23" stroke="#a8304f" stroke-width="1"/><circle cx="20" cy="34" r="2" fill="#3b2a22"/>')
};
const DECO = [['sakura', 'lantern', 'fan', 'cloud'], ['leaf', 'cloud', 'spark', 'sakura'], ['cloud', 'leaf', 'spark', 'lantern'], ['spark', 'cloud', 'leaf', 'fan'], ['wave', 'sakura', 'cloud', 'spark'], ['lantern', 'sakura', 'spark', 'fan'], ['snow', 'spark', 'cloud', 'wave']].map(a => a.map(k => DART[k]));
const renderPathList = (P) => {
  const TST = K.tester(P);
  const c = L(P), path = K.path(P.lang); const total = path.length + Math.max(6, P.node - path.length + 6);
  const zones = []; let z = null, lastU = -1, prevOff = null, stopN = 0;
  const open = (b, head) => { z = { b, html: head, n: 0 }; zones.push(z); prevOff = null; };
  for (let i = 0; i < total; i++) {
    const n = K.node(P.lang, i);
    if (n.kind !== 'inf' && (!z || z.b !== n.b)) {
      const band = c.bands[n.b], w = worldOf(n.b);
      open(n.b, `<div class="band" style="background:linear-gradient(120deg,${w.hills[2]},${w.hills[1]})"><b>${esc(band.label)}</b><div style="flex:1"><h3>${esc(band.title)}</h3><small>${esc(w.region)} · rango ${esc(window.RANKS[n.b % window.RANKS.length].t)}</small></div><button class="pill" data-story="${n.b}">Historia</button></div>`);
    }
    if (n.kind === 'inf' && (!z || z.b !== 'inf')) open('inf', `<div class="band" style="background:linear-gradient(90deg,#8e7cff,#ff5fa2)"><b>∞</b><div><h3>Maestría infinita</h3><small>Lecciones nuevas sin fin y repaso de lo que más te cuesta</small></div></div>`);
    if (n.kind === 'lesson' && n.unit !== lastU) {
      lastU = n.unit; const u = c.units[n.unit];
      const us = unitStars(P, n.unit), cd = catDone(P, u.t), nx = P.stamps.filter(x => x.cat === u.t).length;
      z.html += countryStop(u.b, u.ui, i > P.node && !TST, stopN++) + `<div class="unit-t" id="unit${n.unit}">${esc(u.t)} ${i > P.node && !TST ? '' : cd ? `<span class="small" style="background:#d93a2f;color:#fff;border-radius:99px;padding:1px 8px">${ic.torii} goshuin ✓${nx > 1 ? ' ×' + nx : ''}</span>` : `<span class="small" style="background:#fff;border-radius:99px;padding:1px 8px;color:#8a5a00">${ic.torii} ★${us}/9</span>`}</div>`; prevOff = null;
    }
    const done = i < P.node, cur = i === P.node, lock = i > P.node && !TST;
    const off = Math.round(Math.sin(i * .85) * 80);
    if (prevOff !== null) z.html += `<svg class="trail ${lock ? 'lk' : ''}" viewBox="-130 0 260 34" aria-hidden="true"><path d="M${prevOff} 0C${prevOff} 18 ${off} 16 ${off} 34"/></svg>`;
    prevOff = off; z.n++;
    const icon = lock ? ic.lock : done ? ic.check : n.kind === 'exam' ? ic.torii : n.kind === 'inf' ? ic.inf : n.kind === 'review' ? `<span style="font-size:13px;line-height:1.05">${(P.talkPend || {})[P.lang + ':' + i] ? 'Solo' : 'Repaso'}</span>` : `<span>${(n.step || 0) + 1}</span>`;
    const m = n.kind === 'lesson' ? (isJa(P) && c.units[n.unit].ids.some(id => id.includes(':k')) ? 'kappa' : c.units[n.unit].m) : n.kind === 'review' ? 'ryu' : n.kind === 'exam' ? 'koma' : 'kitsu';
    z.html += `<div style="transform:translateX(${off}px);position:relative">
      <button class="node ${lock ? 'lock' : ''} ${cur ? 'cur' : ''} ${n.kind === 'exam' ? 'exam' : ''}" style="background:${nodeColor(P, n)}" data-node="${i}" aria-label="Nivel ${i + 1}">
      ${icon}${done && P.stars[i] ? `<span class="stars">${starRow(P.stars[i])}</span>` : ''}
      ${cur ? `<span class="go">${n.kind === 'exam' ? 'Examen' : '¡Empieza!'}</span>` : ''}</button>
      ${cur ? `<div class="here ${off > 20 ? 'l' : ''}">${mascot(m, 'idle', 92, lvlOf2(P))}</div>` : ''}</div>`;
  }
  return `<div style="max-width:620px;margin:0 auto 6px;padding:0 12px">${catCard(P)}${K.unlockCard ? K.unlockCard(P, null, 0) : ''}</div><div class="path">${zones.map(q => {
    const w = q.b === 'inf' ? { sky: ['#2a2250', '#5b3f8f'], hills: ['#8e7cff', '#6b57d6', '#4b3aa8'] } : worldOf(q.b);
    const deco = q.b === 'inf' ? [DART.spark, DART.cloud, DART.spark, DART.snow] : DECO[Math.min(q.b, DECO.length - 1)];
    return `<section class="zone ${q.b === 'inf' || w.night ? 'night' : ''}" style="--s0:${w.sky[0]};--s1:${w.sky[1]};--h1:${w.hills[0]};--h2:${w.hills[1]}">
      <div class="zdeco" aria-hidden="true">${Array.from({ length: Math.max(6, Math.round(q.n * 1.3)) }, (_, k, nn = Math.max(6, Math.round(q.n * 1.3))) => `<span style="left:${k % 2 ? 72 + (k * 13) % 20 : 2 + (k * 11) % 18}%;top:${((k + .5) / nn * 96).toFixed(1)}%;font-size:${26 + (k * 7) % 18}px;animation-delay:${(k % 5) * .9}s">${deco[k % deco.length]}</span>`).join('')}</div>
      <div class="nodes">${q.html}</div></section>`;
  }).join('')}</div>`;
};
// Camino 3D: el sendero sube en espiral alrededor del Monte Fuji (camino-fuji.js); la lista de antes queda como opción
const fujiOn = () => !!(K.fuji && K.fuji.ok()) && localStorage.getItem('kCamino') !== 'lista';
const renderPath = (P) => fujiOn()
  ? `<div class="fj" id="fuji"></div><div class="fj-top">${K.gram && K.gram.strip ? K.gram.strip(P) : ''}${catCard(P)}${K.unlockCard ? K.unlockCard(P, null, 0) : ''}</div>`
  : `${K.gram && K.gram.strip ? K.gram.strip(P) : ''}${K.fuji && K.fuji.ok() ? `<div class="fj-back"><button class="btn" data-act="fuji">${ic.path} Ver el camino del Monte Fuji</button></div>` : ''}${renderPathList(P)}`;
const fujiData = (P) => {
  const TST = K.tester(P);
  const c = L(P), path = K.path(P.lang), total = path.length + Math.max(6, P.node - path.length + 6);
  const nodes = [];
  for (let i = 0; i < total; i++) {
    const n = K.node(P.lang, i), o = { i, kind: n.kind, b: n.b, done: i < P.node, cur: i === P.node, lock: i > P.node && !TST, color: nodeColor(P, n), stars: Math.min(3, P.stars[i] || 0) };
    if (n.kind === 'lesson') { const u = c.units[n.unit], m = isJa(P) && u.ids.some(id => id.includes(':k')) ? 'kappa' : u.m; const w = worldOf(u.b), ct = w.countries[u.ui % w.countries.length];
      Object.assign(o, { unit: n.unit, step: n.step, title: u.t, stepName: ['Aprender', 'Practicar', 'Dominar'][n.step], cat: (M[m] ? M[m].name + ' · ' : '') + (catName[m] || ''), unitStars: unitStars(P, n.unit), goshuin: catDone(P, u.t), goshuinN: P.stamps.filter(x => x.cat === u.t).length,
        country: n.step === 0 ? ct.n : '', hi: ct.hi, hl: ct.hl, fact: n.step === 0 ? ct.fact : '' }); }
    else if (n.kind === 'review') o.talk = !!(P.talkPend || {})[P.lang + ':' + i];
    else if (n.kind === 'inf') o.n = n.n;
    nodes.push(o);
  }
  const n = K.node(P.lang, P.node), m = n.kind === 'lesson' ? (isJa(P) && c.units[n.unit].ids.some(id => id.includes(':k')) ? 'kappa' : c.units[n.unit].m) : n.kind === 'review' ? 'ryu' : n.kind === 'exam' ? 'koma' : 'kitsu';
  return { id: P.id, lang: P.lang, main: path.length, cur: P.node, nodes, bands: c.bands.map(bd => ({ label: bd.label, title: bd.title })), pet: mascot(m, 'idle', 92, lvlOf2(P)) };
};
const planCard = (P) => {
  const ps = K.planStatus(P); const pl = ps.pl;
  const parts = [Math.min(1, ps.min / pl.min), Math.min(1, ps.les / pl.les), ps.revNeed ? Math.min(1, ps.rev / ps.revNeed) : 1];
  const pct = parts.reduce((a, b) => a + b, 0) / 3; const row = (ok, t) => `<div class="pr ${ok ? 'ok' : ''}">${ok ? '✓' : '<i class="pr-o"></i>'} ${t}</div>`;
  const we = P.kid ? K.weekEarn(P) : null;
  return `<div class="card goal"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" stroke="#f0eaf7" stroke-width="12" fill="none"/><circle cx="50" cy="50" r="42" stroke="${ps.met ? '#3cc47c' : '#ff8a3d'}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${pct * 264} 264" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" font-weight="800" fill="#2b2340">${Math.round(pct * 100)}%</text></svg>
    <div style="flex:1"><h3>Plan de hoy</h3>
    ${row(ps.min >= pl.min, `${ps.min} de ${pl.min} min de práctica real`)}${row(ps.les >= pl.les, `${ps.les} de ${pl.les} lecciones`)}${row(ps.rev >= ps.revNeed, ps.revNeed ? `${Math.min(ps.rev, ps.revNeed)} de ${ps.revNeed} repasos` : 'Sin repasos pendientes')}
    ${ps.met ? '<b style="color:#27a362">¡Plan cumplido!</b>' : ''}</div></div>
  ${P.kid ? `<div class="card"><h3 style="margin-bottom:6px">Mesada de la semana</h3><div class="money">${K.usd(we.total)} <small>de $25.00</small></div>
    <div class="small muted">${we.planDays} de 5 días cumplidos${pl.behind ? ` · meta para su edad: ${esc(pl.targetLabel)}` : ''}</div>
    ${[['Plan', we.plan, K.CAP.plan, '#3cc47c'], ['Calidad', we.quality, K.CAP.quality, '#3d8bff'], ['Tiempo extra', we.extra, K.CAP.extra, '#ff8a3d']].map(([t, v, m, c]) => `<div class="mbar"><span>${t}</span><div class="bar"><i style="width:${v / m * 100}%;background:${c}"></i></div><b>${K.usd(v)}</b></div>`).join('')}</div>` : ''}`;
};
const sidePanel = (P) => {
  const due = K.due(P).length; const ms = K.mastery(P);
  return `<div class="side">
  ${planCard(P)}
  <div class="card"><h3 style="margin-bottom:8px">Repaso inteligente</h3><p class="muted small" style="margin:0 0 10px">${due ? `${due} tarjetas listas para repasar. Ryu eligió las que más te cuestan.` : 'Nada pendiente por ahora. Ryu te avisará cuando toque repasar.'}</p>
    <button class="btn blue wide" data-act="cards">${ic.cards.replace('currentColor', '#fff')} Flashcards${due ? ` (${due})` : ''}</button></div>
  <div class="card"><h3 style="margin-bottom:8px">Tu progreso</h3><p class="small muted" style="margin:0 0 6px">${esc(K.levelLabel(P))} · ${Math.round(K.bandProgress(P) * 100)}% del nivel</p><div class="bar"><i style="width:${Math.round(K.bandProgress(P) * 100)}%"></i></div>
    <p class="small muted" style="margin:10px 0 0">${ms.seen} palabras vistas · ${ms.strong} dominadas</p></div>
  <div class="card"><h3 style="margin-bottom:8px">Tus guías · ${esc(rankOf(P))} ${esc(K.levelLabel(P))}</h3><div class="mrow">${Object.keys(M).filter(k => isJp(P) || k !== 'kappa').map(k => `<div>${mascot(k, 'idle', 64, lvlOf2(P))}<br>${M[k].name}<br><span style="font-weight:700">${catName[k]}</span></div>`).join('')}</div></div>
  </div>`;
};
const renderHome = () => {
  { const P0 = K.cur(); if (P0 && K.prefetchExtra && K.aiReady() && !K.inLesson) setTimeout(() => K.prefetchExtra(P0), 1500); }
  K.inLesson = false;
  const P = K.cur(); if (!P) return renderWho(); K.rollDay(P);
  document.body.classList.toggle('kid', !!P.kid);
  let body = '';
  if (tab === 'hub') { app.innerHTML = K.ini.scene() + header(P) + `<div class="ti-hubwrap">${K.ini.hubHTML(P)}</div>` + tabsBar(); bindChrome(); K.tv?.mount($('.kx-bar') || $('.ti-hubwrap')); K.ini.bindHub(P, (k) => { if (k === 'who') return renderWho(); tab = k; renderHome(); window.scrollTo(0, 0); }); return; }
  if (tab === 'path') body = fujiOn() ? `<div class="home fjhome"><div>${renderPath(P)}<div class="mobplan" style="margin-top:12px">${planCard(P)}</div></div>${sidePanel(P)}</div>` : `<div class="home"><div><div class="mobplan">${planCard(P)}</div>${renderPath(P)}</div>${sidePanel(P)}</div>`;
  else if (tab === 'cards') return renderCardsIntro(P);
  else if (tab === 'arena') { if (K.renderArena) return K.renderArena(P, { header, tabsBar, bindChrome }); }
  else if (tab === 'rank') body = renderRank();
  else if (tab === 'book') body = renderBook(P);
  else if (tab === 'me') body = renderMe(P);
  app.innerHTML = header(P) + body + tabsBar();
  bindChrome();
  if (tab === 'path') {
    $$('[data-node]').forEach(b => b.onclick = () => {
      const i = +b.dataset.node; if (i > P.node && !K.tester(P)) { sfx.wrong(); K.toast('Completa primero los niveles anteriores'); return; }
      sfx.tap(); startNode(P, i);
    });
    const ca = $('[data-act=cards]'); if (ca) ca.onclick = () => { tab = 'cards'; renderHome(); };
    if (K.gram && K.gram.bindStrip) K.gram.bindStrip(document, P);
    $$('[data-story]').forEach(b => b.onclick = (e) => { e.stopPropagation(); showStory(P, +b.dataset.story); });
    $$('[data-hi]').forEach(b => b.onclick = (e) => { e.stopPropagation(); sfx.tap(); if (b.dataset.hl) K.speak(b.dataset.hi, b.dataset.hl); else K.toast('Así se saluda allí: ' + b.dataset.hi); });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
    $$('.stop').forEach(s => io ? io.observe(s) : s.classList.add('in'));
    const fj = $('#fuji');
    if (fj) { const go = K._goto; K._goto = null;
      K.fuji.mount(fj, fujiData(P), { goto: go, tap: () => sfx.tap(), start: (i) => { sfx.tap(); startNode(P, i); }, locked: () => { sfx.wrong(); K.toast('Completa primero los niveles anteriores'); },
        story: (b) => { sfx.tap(); showStory(P, b); }, hi: (t, l) => { sfx.tap(); if (l) K.speak(t, l); else K.toast('Así se saluda allí: ' + t); },
        list: () => { sfx.tap(); localStorage.setItem('kCamino', 'lista'); renderHome(); } }); }
    const fb = $('[data-act=fuji]'); if (fb) fb.onclick = () => { sfx.tap(); localStorage.removeItem('kCamino'); renderHome(); window.scrollTo(0, 0); };
    const cur = fj ? null : K._goto != null ? $(`[data-node="${K._goto}"]`) : $('.node.cur'); const pulse = K._goto != null; K._goto = null;
    if (cur) setTimeout(() => { cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (pulse) { cur.classList.add('pulse'); setTimeout(() => cur.classList.remove('pulse'), 2400); } }, 60);
    $$('[data-goto]').forEach(b => b.onclick = () => { if (fj) { K.fuji.go(+b.dataset.goto); fj.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; } sfx.tap(); const el = $(`[data-node="${b.dataset.goto}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 2400); } });
  }
  if (tab === 'me') bindMe(P);
  if (tab === 'book') { $$('[data-stamp]').forEach(b => b.onclick = () => showGoshuin(P.stamps[+b.dataset.stamp], false)); $$('[data-gonode]').forEach(b => b.onclick = () => { sfx.tap(); K._goto = +b.dataset.gonode; tab = 'path'; renderHome(); }); }
  if (tab === 'rank') { $$('[data-rk]').forEach(b => b.onclick = () => { rankMode = b.dataset.rk; renderHome(); }); $$('[data-fam]').forEach(b => b.onclick = () => { sfx.tap(); K.viewFamily && K.viewFamily(K.state.profiles[b.dataset.fam]); }); }
};
K.onRemote = () => { if (!K.inLesson && K.state.current) { if ($('.top')) renderHome(); } else if (!K.inLesson && $('.who')) renderWho(); };

// ---------- 3. Construcción de lecciones ----------
const distract = (P, it, n, field = 'es') => {
  const c = L(P), all = K.items(P); const [lang, band] = it.id.split(':');
  let pool = Object.values(all).filter(x => x.id !== it.id && x.ty === it.ty && x[field] && x[field] !== it[field]);
  const same = pool.filter(x => x.id.split(':')[1] === band); if (same.length >= n) pool = same;
  return shuffle(pool).slice(0, n);
};
const exFor = (P, it, level) => {
  const kid = P.kid;
  if (it.ty === 'k') return level <= 0 ? 'kmc' : level === 1 ? 'klisten' : pick(['ktype', 'klisten']);
  if (it.ty === 's') return level <= 0 ? pick(['order', 'smc']) : level === 1 ? pick(['order', 'fill', 'speak']) : pick(['speak', 'order', 'speak']);
  if (it.ty === 'v' || it.ty === 'jv') return level <= 0 ? 'mc' : level === 1 ? 'verb' : pick(['verb', kid ? 'verb' : 'vtype', 'speak']);
  if (level <= 0) return pick(['mc', 'listen']);
  if (level === 1) return pick(['rev', 'listen', 'mc']);
  return pick(kid ? ['rev', 'type', 'speak', 'listen'] : ['type', 'speak', 'rev', 'type']);
};
const lvlOf = (P, id, bonus = 0) => { const s = P.srs[id]; const base = !s ? 0 : s.n <= 0 ? 1 : s.n === 1 ? 1 : 2; return Math.min(2, base + bonus + (P.adapt > .92 ? 1 : 0) - (P.adapt < .65 ? 1 : 0)); };

const buildLesson = (P, i) => {
  const n = K.node(P.lang, i), c = L(P), all = K.items(P); const kid = P.kid;
  const q = []; const len = kid ? 10 : 12;
  const reviews = (k) => shuffle(K.due(P).filter(id => all[id])).sort((a, b) => K.difficulty(P.srs[b]) - K.difficulty(P.srs[a])).slice(0, k);
  let title = '', masc = 'capi', kind = n.kind;
  if (n.kind === 'lesson') {
    const u = c.units[n.unit]; title = `${u.t} · ${['Aprender', 'Practicar', 'Dominar'][n.step]}`; masc = u.m;
    const ids = u.ids; const half = Math.ceil(ids.length / 2);
    const nNew = kid ? 4 : (P.adapt > .9 ? 7 : P.adapt < .7 ? 4 : 5);
    let newIds = [], prac = [];
    if (n.step === 0) { newIds = ids.slice(0, half).filter(id => !P.srs[id]).slice(0, nNew); prac = ids.slice(0, half); }
    else if (n.step === 1) { newIds = ids.slice(half).filter(id => !P.srs[id]).slice(0, nNew + 2); prac = ids; }
    else { newIds = ids.filter(id => !P.srs[id]).slice(0, 3); prac = ids.concat(u.sids); }
    newIds.forEach(id => q.push({ t: 'intro', it: all[id] }));
    const sents = n.step >= 1 ? shuffle(u.sids).slice(0, n.step === 2 ? 3 : 1) : [];
    const pr = shuffle(prac.filter(id => !u.sids.includes(id))).slice(0, len - newIds.length - sents.length - 2);
    // primero reconocer, luego producir
    const exs = [];
    newIds.forEach(id => exs.push({ t: exFor(P, all[id], 0), it: all[id] }));
    pr.filter(id => !newIds.includes(id)).forEach(id => exs.push({ t: exFor(P, all[id], lvlOf(P, id, n.step === 2 ? 1 : 0)), it: all[id] }));
    sents.forEach(id => exs.push({ t: exFor(P, all[id], n.step), it: all[id] }));
    reviews(n.step === 0 ? 2 : 3).forEach(id => exs.push({ t: exFor(P, all[id], lvlOf(P, id)), it: all[id] }));
    // intercalar: introducciones repartidas entre ejercicios
    const intros = q.splice(0); const ordered = [];
    const early = exs.slice(0, newIds.length), rest = shuffle(exs.slice(newIds.length));
    intros.forEach((x, k) => { ordered.push(x); if (k % 2 === 1 || k === intros.length - 1) { early.splice(0, 2).forEach(e => ordered.push(e)); } });
    early.forEach(e => ordered.push(e));
    if (prac.length >= 4 && !u.k) ordered.push({ t: 'match', its: shuffle(prac.filter(id => all[id].ty !== 's')).slice(0, 4).map(id => all[id]) });
    rest.forEach(e => ordered.push(e));
    const xt = K.getExtra && K.getExtra(P, n.unit);
    if (xt && n.step === 0) ordered.unshift({ t: 'gram', g: xt.grammar, its: [] });
    if (xt && n.step === 2) ordered.splice(Math.max(0, ordered.length - 2), 0, { t: 'dlg', d: xt.dialogue, its: [] });
    q.push(...ordered);
  } else if (n.kind === 'review' || n.kind === 'inf') {
    masc = 'ryu'; title = n.kind === 'review' ? 'Repaso del dragón' : `Maestría ${n.n}`;
    let pool = K.weakest(P, 14).filter(id => all[id]);
    if (n.kind === 'inf' && P.aiUnits && P.aiUnits.length) { const au = P.aiUnits[P.aiUnits.length - 1]; title = au.t; masc = 'kitsu'; const fresh = au.items.filter(x => !P.srs[x.id]); fresh.slice(0, 5).forEach(x => q.push({ t: 'intro', it: x })); fresh.slice(0, 5).forEach(x => q.push({ t: exFor(P, x, 0), it: x })); au.items.filter(x => x.ty === 's').forEach(x => q.push({ t: 'speak', it: x })); pool = pool.slice(0, 6); }
    if (!pool.length) pool = c.units.filter(u => u.b <= n.b).flatMap(u => u.ids).slice(0, 12);
    shuffle(pool).slice(0, len).forEach(id => q.push({ t: exFor(P, all[id], lvlOf(P, id, 1)), it: all[id] }));
    const sl = Object.keys(P.srs).filter(id => all[id] && all[id].ty === 's'); if (sl.length) q.push({ t: 'speak', it: all[pick(sl)] });
  } else if (n.kind === 'exam') {
    masc = 'koma'; title = `Examen ${c.bands[n.b].label}`;
    const us = c.units.filter(u => u.b === n.b);
    const pool = shuffle(us.flatMap(u => u.ids)).slice(0, 10); const ss = shuffle(us.flatMap(u => u.sids)).slice(0, 3);
    pool.forEach(id => q.push({ t: exFor(P, all[id], 1 + (Math.random() < .5 ? 1 : 0)), it: all[id], noSpeak: true }));
    ss.forEach(id => q.push({ t: pick(['order', 'fill', 'smc']), it: all[id] }));
    q.forEach(x => { if (x.t === 'speak') x.t = 'rev'; });
  }
  // asegurar práctica de pronunciación (énfasis pedido)
  if (n.kind !== 'exam' && !q.some(x => x.t === 'speak')) { const cand = q.filter(x => x.it && x.t !== 'intro' && x.it.ty !== 'k'); if (cand.length) q.push({ t: 'speak', it: pick(cand).it }); }
  return { title, masc, kind, q: q.filter(x => x.it || x.its), node: i };
};

// ---------- 4. Motor de ejercicios ----------
let S = null; // sesión activa
const showStory = (P, b, onDone) => {
  const st = K.STORY[Math.min(b, K.STORY.length - 1)]; let k = 0; const band = L(P).bands[Math.min(b, L(P).bands.length - 1)];
  const ov = document.createElement('div'); ov.className = 'story'; document.body.appendChild(ov);
  const draw = () => {
    const sc = st.scenes[k]; if (!sc) { ov.parentNode && ov.parentNode.removeChild(ov); P.stories[b] = 1; K.save(P.id); onDone && onDone(); return; }
    ov.style.background = `linear-gradient(180deg,${st.sky[0]},${st.sky[1]})`;
    ov.innerHTML = `<div class="st-top"><span class="pill">Capítulo ${b + 1} · ${esc(band.label)}</span><button class="pill" id="stx">Saltar</button></div>
      <h2 class="st-place">${esc(st.place)}</h2>
      <div class="st-stage"><div class="st-hill"></div>${mascot(sc.m, 'wow', Math.min(260, innerWidth * .55), { b, label: band.label })}</div>
      <div class="st-box"><b>${esc(M[sc.m].name)}</b><p id="stt"></p><div class="row" style="justify-content:space-between"><span class="small muted">${k + 1} / ${st.scenes.length}</span><button class="btn" id="stn">${k === st.scenes.length - 1 ? '¡A jugar!' : 'Siguiente'}</button></div></div>`;
    const p = $('#stt', ov); let n = 0; const full = sc.t; const ty = setInterval(() => { n += 2; p.textContent = full.slice(0, n); if (n >= full.length) clearInterval(ty); }, 22);
    K.speak(full, 'es-MX'); sfx.tap();
    $('#stn', ov).onclick = () => { clearInterval(ty); try { speechSynthesis.cancel(); } catch (e) { } k++; draw(); };
    $('#stx', ov).onclick = () => { clearInterval(ty); try { speechSynthesis.cancel(); } catch (e) { } k = st.scenes.length; draw(); };
  };
  draw();
};
K.showStory = showStory;
const startNode = async (P, i) => {
  const n = K.node(P.lang, i);
  const first = K.path(P.lang).findIndex(x => x.b === n.b);
  if (n.kind !== 'inf' && i === first && !(P.stories || {})[n.b]) { P.stories = P.stories || {}; return showStory(P, n.b, () => startNode(P, i)); }
  if (n.kind === 'inf' && K.aiReady() && i === P.node) { await genAIUnit(P); }
  if (n.kind === 'lesson' && n.step !== 1 && K.aiReady() && K.getExtra && !K.getExtra(P, n.unit)) {
    const ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = `<div class="modal center">${mascot(n.step === 0 ? 'wombi' : 'oka', 'wow', 110)}<h3>${n.step === 0 ? 'Wombi prepara la gramática de esta unidad…' : 'Oka prepara un diálogo para escuchar…'}</h3><p class="muted small">Solo la primera vez; luego queda guardado.</p></div>`; document.body.appendChild(ov);
    await Promise.race([K.fetchExtra(P, n.unit), new Promise(r => setTimeout(r, 30000))]); ov.remove();
  }
  const les = buildLesson(P, i);
  if (!les.q.length) { K.toast('No hay ejercicios todavía'); return; }
  if (n.kind === 'review' || (n.kind === 'inf' && n.n % 3 === 0)) {
    // si ya hizo los ejercicios y solo le faltó la conversación, va directo a ella
    const pk = P.lang + ':' + i, pend = (P.talkPend || {})[pk];
    if (pend && i === P.node) { K.inLesson = true; return K.runTalk(P, i, (t) => { K.inLesson = false; finishLesson(P, les, Object.assign({}, pend, { first: {}, talk: t, retryTalk: true })); }); }
    return runSession(P, les, (r) => K.runTalk(P, i, (t) => { r.talk = t; finishLesson(P, les, r); }));
  }
  runSession(P, les, (r) => finishLesson(P, les, r));
};
const runSession = (P, les, onEnd) => {
  K.inLesson = true;
  S = { P, les, i: 0, queue: les.q.slice(), ok: 0, tot: 0, combo: 0, best: 0, first: {}, xp: 0, coins: 0, last: Date.now(), secs: 0, eff: 0, fast: 0, qStart: Date.now(), onEnd, retried: new Set(), speakScores: [] };
  if (K.lesStart) K.lesStart(P);
  renderQ();
};
const tick = () => { const now = Date.now(); const d = Math.min(30, (now - S.last) / 1000); S.secs += d; S.last = now; };
const renderQ = () => {
  const { P, les } = S; const ex = S.queue[S.i];
  if (!ex) return endSession();
  const pct = Math.round(S.i / S.queue.length * 100);
  const m = les.kind === 'exam' ? 'koma' : (ex.t === 'intro' ? (ex.it.ty === 'k' ? 'kappa' : ex.it.ty === 'v' || ex.it.ty === 'jv' ? 'tanu' : ex.it.ty === 's' ? 'baku' : 'capi') : (EXM[ex.t] || les.masc)); S.qStart = Date.now(); S.m = m;
  app.innerHTML = `<div class="les ${P.kid ? 'kid' : ''}">
    <div class="lbar"><button class="x" data-act="quit" aria-label="Salir">✕</button><div class="prog"><i style="width:${pct}%"></i></div><span class="combo">${K.lesCombo ? K.lesCombo(S.combo) : S.combo >= 3 ? `x${S.combo}` : ''}</span>${P.kid ? `<span class="stat" id="coinStat">${ic.coin}${P.coins}</span>` : ''}</div>
    <div class="q" id="q"></div>
    <div class="foot" id="foot"></div></div>`;
  $('[data-act=quit]').onclick = () => confirmBox('¿Salir de la lección?', 'Perderás el progreso de esta lección.', 'Salir', () => { K.inLesson = false; renderHome(); });
  const R = EX[ex.t] || EX.mc;
  R(ex, $('#q'), $('#foot'), m);
  requestAnimationFrame(() => { const p = $('.prog i'); if (p) p.style.width = pct + '%'; });
};
const qhead = (m, cat, text, mood = 'idle') => { const P = K.cur(); const L2 = P ? lvlOf2(P) : null; return `<div class="qhead">${mascot(m, mood, 104, L2)}<div class="say"><span class="cat">${esc(M[m].name)} ${P ? '· ' + esc(rankOf(P)) + ' ' : ''}· ${esc(M[m].cat)}</span>${text}</div></div>`; };
const checkBtn = (label = 'Comprobar', dis = true) => `<button class="btn wide" id="chk" ${dis ? 'disabled' : ''}>${label}</button>`;

// muestra resultado y avanza
const answer = (ok, opts = {}) => {
  tick(); const { P } = S; const ex = S.queue[S.i]; const foot = $('#foot'); const it = ex.it;
  const dt = (Date.now() - S.qStart) / 1000; const fastAns = ex.t !== 'match' && ex.t !== 'speak' && dt < .9; if (fastAns) S.fast++; else S.eff += Math.min(dt, 45);
  const key = (ex.its ? 'match' : it.id) + ':' + S.i;
  const firstTry = !S.retried.has(ex);
  S.tot++; if (ok) S.ok++;
  if (it && firstTry && ex.t !== 'intro') { S.first[it.id] = S.first[it.id] === undefined ? (ok ? (opts.q ?? 2) : 0) : Math.min(S.first[it.id], ok ? 2 : 0); }
  if (ex.its && firstTry) ex.its.forEach(x => { if (S.first[x.id] === undefined) S.first[x.id] = ok ? 2 : 1; });
  // combo: solo crece con aciertos pensados (primer intento y sin contestar a la carrera); así adivinar no da combo
  const prevCombo = S.combo, grew = ok && firstTry && !fastAns && !opts.self && ex.t !== 'intro';
  let xp = 0;
  if (ok) {
    if (grew) { S.combo++; S.best = Math.max(S.best, S.combo); } if (!(K.lesHit && grew)) sfx.correct(); if (!K.lesHit && S.combo >= 3) setTimeout(() => sfx.combo(S.combo), 180);
    xp = 10 + Math.min(10, S.combo >= 3 ? S.combo : 0); S.xp += xp;
    if (P.kid && !fastAns) { const g = firstTry ? 5 : 2; S.coins += g; coinFly($('#chk') || foot, firstTry ? 2 : 1); const cs = $('#coinStat'); if (cs) cs.innerHTML = `${ic.coin}+${S.coins}`; }
    if (!K.lesHit) { const r = ($('#chk') || foot).getBoundingClientRect(); K.burst(r.left + r.width / 2, r.top, 10); }
  } else { S.combo = 0; sfx.wrong(); if (!S.retried.has(ex)) { S.retried.add(ex); S.queue.push(ex); } }
  if (K.lesHit) K.lesHit({ ok, grew, combo: S.combo, prev: prevCombo, xp, fast: fastAns, firstTry, pct: (S.i + 1) / S.queue.length });
  const correct = opts.correct || '';
  foot.className = 'foot ' + (ok ? 'ok' : 'bad');
  foot.innerHTML = `<div class="fb">${mascot(S.m && M[S.m] ? S.m : ok ? pick(['capi', 'kitsu', 'oka', 'wombi', 'tanu', 'ryu']) : 'kitsu', ok ? 'happy' : 'sad', 70)}<div><div class="t">${ok ? (grew && S.combo >= 3 && K.lesCheer ? K.lesCheer(S.combo) : pick(['¡Excelente!', '¡Muy bien!', '¡Perfecto!', '¡Sugoi!', '¡Así se hace!', '¡Bravo!'])) : prevCombo >= 3 ? `Se acabó el combo x${prevCombo}. La respuesta es:` : 'Casi… la respuesta es:'}</div>
    ${correct ? `<div style="font-size:19px">${correct}</div>` : ''}${opts.note ? `<div class="small muted">${opts.note}</div>` : ''}</div>
    ${it && it.ty !== 'k' ? `<button class="spk sm" data-act="re" aria-label="Escuchar">${ic.speaker}</button>` : ''}</div>
    <button class="btn wide ${ok ? '' : 'red'}" id="next">Continuar</button>`;
  const re = $('[data-act=re]', foot); if (re) re.onclick = () => say(P, it);
  if (!ok && it) say(P, it);
  $('#next').onclick = () => { sfx.tap(); S.i++; renderQ(); };
  $('#next').focus();
};

const optBtn = (val, label, e) => `<button class="opt" data-v="${esc(val)}">${e ? `<span class="e">${esc(e)}</span>` : ''}<span>${label}</span></button>`;
const bindOpts = (root, good, correctHTML) => {
  $$('.opt', root).forEach(b => b.onclick = () => {
    if (root.dataset.done) return; root.dataset.done = 1;
    const ok = b.dataset.v === good; b.classList.add(ok ? 'ok' : 'bad');
    if (!ok) $$('.opt', root).forEach(x => { if (x.dataset.v === good) x.classList.add('ok'); });
    answer(ok, { correct: ok ? '' : correctHTML });
  });
};
const tgtHTML = (P, it) => it.ty === 'k' ? `<span style="font-size:1.8em">${esc(it.tgt)}</span>` : isJa(P) ? `${jpText(it)}${showRomaji(P) && it.ro ? `<div class="ro">${esc(it.ro)}</div>` : ''}` : esc(it.tgt);

const EX = {
  gram(ex, q, foot) {
    const P = S.P, g = ex.g, cjk = isJa(P);
    q.innerHTML = qhead('wombi', 'Gramática corta', g.title, 'wow') + `<div class="card" style="display:flex;flex-direction:column;gap:12px">${g.points.map((p, k) => `<div class="tip" style="margin:0"><div>${esc(p.es)}</div>
      <div class="row" style="margin-top:6px;gap:8px;flex-wrap:nowrap"><button class="spk sm" data-gx="${k}" aria-label="Escuchar">${ic.speaker}</button><div><b style="font-size:18px">${esc(p.ex)}</b>${cjk && p.ro && showRomaji(P) ? `<div class="ro">${esc(p.ro)}</div>` : ''}<div class="small muted">${esc(p.ex_es)}</div></div></div></div>`).join('')}</div>`;
    $$('[data-gx]', q).forEach(b => b.onclick = () => K.speak(g.points[+b.dataset.gx].ex, voiceOf(P)));
    foot.innerHTML = `<button class="btn wide" id="chk">¡Entendido!</button>`;
    $('#chk').onclick = () => { tick(); sfx.tap(); S.eff += Math.min(60, (Date.now() - S.qStart) / 1000); S.i++; renderQ(); };
  },
  dlg(ex, q, foot) {
    const P = S.P, d = ex.d, cjk = isJa(P); let k = 0, good = 0, playing = false; K.dlgSex(d);
    const lines = () => d.lines.map((l, j) => `<div data-l="${j}" style="max-width:86%;padding:8px 12px;border-radius:16px;cursor:pointer;font-size:17px;font-weight:700;${l.who === 'A' ? 'background:#fff4d6;align-self:flex-start' : 'background:#dff0ff;align-self:flex-end;text-align:right'}"><small class="muted">${esc(l.name)}</small><div>${esc(l.tgt)}</div>${cjk && l.ro && showRomaji(P) ? `<div class="ro">${esc(l.ro)}</div>` : ''}<div class="small muted es" hidden>${esc(l.es)}</div></div>`).join('');
    const play = async () => { if (playing) return; playing = true; for (let j = 0; j < d.lines.length; j++) { if (!document.body.contains(q) || !$('#dplay', q)) break; const el = $(`[data-l="${j}"]`, q); if (el) el.style.outline = '3px solid #8ad'; try { await K.speak(d.lines[j].tgt, voiceOf(P), false, d.lines[j].g === 'm'); } catch (e) { } await new Promise(r => setTimeout(r, 350)); if (el) el.style.outline = ''; } playing = false; };
    const stage1 = () => {
      q.innerHTML = qhead('oka', 'Escucha el diálogo', d.title, 'wow') + `<div class="card"><div class="row" style="gap:8px;margin-bottom:8px"><button class="btn ghost" id="dplay">▶️ Escuchar</button><button class="btn ghost" id="dtx">Ver texto</button><button class="btn ghost" id="des" hidden>Ver en español</button></div><div id="dlines" hidden style="flex-direction:column;gap:6px">${lines()}</div></div>`;
      $('#dplay', q).onclick = play; $('#dtx', q).onclick = () => { const dl = $('#dlines', q); dl.hidden = false; dl.style.display = 'flex'; $('#des', q).hidden = false; };
      $('#des', q).onclick = () => $$('.es', q).forEach(e => e.hidden = false);
      $$('[data-l]', q).forEach(e => e.onclick = () => K.speak(d.lines[+e.dataset.l].tgt, voiceOf(P), false, d.lines[+e.dataset.l].g === 'm'));
      setTimeout(play, 400);
      foot.innerHTML = `<button class="btn wide" id="chk">Responder preguntas</button>`;
      $('#chk').onclick = () => { try { speechSynthesis.cancel(); } catch (e) { } sfx.tap(); stage2(); };
    };
    const stage2 = () => {
      const qq = d.questions[k];
      q.innerHTML = qhead('oka', `Pregunta ${k + 1} de ${d.questions.length}`, qq.q) + `<div class="opts">${qq.options.map((o, j) => `<button class="opt" data-v="${j}"><span>${esc(o)}</span></button>`).join('')}</div><div class="center" style="margin-top:8px"><button class="btn ghost" id="dback">${ic.speaker} Escuchar otra vez</button></div>`;
      $('#dback', q).onclick = () => stage1();
      foot.innerHTML = '';
      $$('.opt', q).forEach(b => b.onclick = () => {
        if (q.dataset.done) return; q.dataset.done = 1; const ok = +b.dataset.v === qq.answer; if (ok) good++;
        b.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opt', q).forEach(x => { if (+x.dataset.v === qq.answer) x.classList.add('ok'); });
        if (ok) sfx.correct(); else sfx.wrong();
        setTimeout(() => { delete q.dataset.done; k++; if (k < d.questions.length) return stage2(); answer(good >= Math.ceil(d.questions.length * 2 / 3), { correct: `Acertaste ${good} de ${d.questions.length}`, note: 'Puedes repasar el diálogo cuando quieras.' }); }, 900);
      });
    };
    stage1();
  },
  intro(ex, q, foot) {
    const P = S.P, it = ex.it;
    const label = it.ty === 'k' ? 'Nuevo carácter' : it.ty === 'v' ? 'Verbo irregular' : it.ty === 'jv' ? 'Verbo nuevo' : 'Palabra nueva';
    q.innerHTML = qhead(it.ty === 'v' || it.ty === 'jv' ? 'tanu' : it.ty === 'k' ? 'kappa' : it.ty === 's' ? 'baku' : 'capi', label, '¡Mira, escucha y repite en voz alta!', 'wow') +
      `<div class="card center" style="display:flex;flex-direction:column;gap:10px;align-items:center">${it.pic ? `<div class="pic">${esc(it.pic)}</div>` : ''}
      <div class="big">${tgtHTML(P, it)}</div>
      ${it.ty === 'v' ? `<div class="row" style="justify-content:center;font-size:20px;font-weight:800"><span class="pill">${esc(it.tgt)}</span>→<span class="pill">${esc(it.past)}</span>→<span class="pill">${esc(it.pp)}</span></div>` : ''}
      ${it.ty === 'jv' ? `<div class="row" style="justify-content:center;font-weight:800"><span class="pill">ます: ${esc(it.masu)}</span><span class="pill">て: ${esc(it.te)}</span></div>` : ''}
      <div style="font-size:22px;font-weight:800;color:#6b6282">${esc(it.ty === 'k' ? 'Se lee: ' + it.ro : it.es)}</div>
      <div class="row" style="justify-content:center"><button class="spk" data-a="n" aria-label="Escuchar">${ic.speaker}</button><button class="spk slow" data-a="s" aria-label="Escuchar lento">${ic.turtle}</button></div>
      ${K.tips(P.lang, it.kana || it.tgt).slice(0, 1).map(([h, t]) => `<div class="tip"><b>${esc(h)}:</b> ${esc(t)}</div>`).join('')}</div>`;
    const speakIt = (slow) => K.speak(it.ty === 'v' ? `${it.tgt}, ${it.past}, ${it.pp}` : it.ty === 'jv' ? `${it.tgt}、${it.masu}` : it.tgt, voiceOf(P), slow);
    $('[data-a=n]', q).onclick = () => speakIt(false); $('[data-a=s]', q).onclick = () => speakIt(true);
    setTimeout(() => speakIt(false), 350);
    foot.innerHTML = `<button class="btn wide" id="chk">Continuar</button>`;
    $('#chk').onclick = () => { tick(); sfx.tap(); S.i++; renderQ(); };
  },
  mc(ex, q, foot, m) {
    const P = S.P, it = ex.it; const ds = distract(P, it, 3);
    q.innerHTML = qhead(m, catName[m] || 'Vocabulario', '¿Qué significa?') + `<div class="row" style="justify-content:center;gap:16px"><button class="spk" data-a="n">${ic.speaker}</button><div class="big">${tgtHTML(P, it)}</div></div>
      <div class="opts" id="o">${shuffle([it, ...ds]).map(x => optBtn(x.es, esc(x.es), P.kid ? x.pic : '')).join('')}</div>`;
    $('[data-a=n]', q).onclick = () => say(P, it); setTimeout(() => say(P, it), 300);
    bindOpts($('#o'), it.es, esc(it.es));
  },
  smc(ex, q, foot) {
    const P = S.P, it = ex.it; const ds = distract(P, it, 2);
    q.innerHTML = qhead('baku', 'Oraciones', '¿Cuál es la traducción correcta?') + `<div class="card row" style="gap:12px"><button class="spk sm" data-a="n">${ic.speaker}</button><div style="font-size:22px;font-weight:800">${tgtHTML(P, it)}</div></div>
      <div class="opts" id="o" style="grid-template-columns:1fr">${shuffle([it, ...ds]).map(x => optBtn(x.es, esc(x.es))).join('')}</div>`;
    $('[data-a=n]', q).onclick = () => say(P, it); setTimeout(() => say(P, it), 300);
    bindOpts($('#o'), it.es, esc(it.es));
  },
  rev(ex, q, foot, m) {
    const P = S.P, it = ex.it; const ds = distract(P, it, 3, 'tgt');
    q.innerHTML = qhead(m, catName[m] || 'Vocabulario', `¿Cómo se dice <b>“${esc(it.es)}”</b>?`) + (it.pic ? `<div class="pic">${esc(it.pic)}</div>` : '') +
      `<div class="opts" id="o">${shuffle([it, ...ds]).map(x => optBtn(x.tgt, isJa(P) ? jpText(x) : esc(x.tgt))).join('')}</div>`;
    bindOpts($('#o'), it.tgt, tgtHTML(P, it));
  },
  listen(ex, q, foot) {
    const P = S.P, it = ex.it; const ds = distract(P, it, 3, 'tgt');
    q.innerHTML = qhead('oka', 'Escuchar', 'Escucha y elige lo que oíste') + `<div class="row" style="justify-content:center;gap:14px"><button class="spk" data-a="n" style="width:96px;height:96px">${ic.speaker}</button><button class="spk slow" data-a="s">${ic.turtle}</button></div>
      <div class="opts" id="o">${shuffle([it, ...ds]).map(x => optBtn(x.tgt, isJa(P) ? jpText(x) : esc(x.tgt), P.kid ? x.pic : '')).join('')}</div>`;
    $('[data-a=n]', q).onclick = () => say(P, it); $('[data-a=s]', q).onclick = () => K.speak(it.tgt, voiceOf(P), true); setTimeout(() => say(P, it), 300);
    bindOpts($('#o'), it.tgt, `${tgtHTML(P, it)} = ${esc(it.es)}`);
  },
  kmc(ex, q) {
    const P = S.P, it = ex.it; const ds = distract(P, it, 3, 'ro');
    q.innerHTML = qhead('kappa', 'Kana', '¿Cómo se lee?') + `<div class="big" style="font-size:96px">${esc(it.tgt)}</div><div class="opts" id="o">${shuffle([it, ...ds]).map(x => optBtn(x.ro, esc(x.ro))).join('')}</div>`;
    bindOpts($('#o'), it.ro, `${esc(it.tgt)} = ${esc(it.ro)}`);
  },
  klisten(ex, q) {
    const P = S.P, it = ex.it; const ds = distract(P, it, 3, 'tgt');
    q.innerHTML = qhead('oka', 'Kana', 'Escucha y toca el carácter') + `<div class="row" style="justify-content:center"><button class="spk" data-a="n" style="width:96px;height:96px">${ic.speaker}</button></div><div class="opts" id="o">${shuffle([it, ...ds]).map(x => optBtn(x.tgt, `<span style="font-size:40px">${esc(x.tgt)}</span>`)).join('')}</div>`;
    $('[data-a=n]', q).onclick = () => K.speak(it.tgt, 'ja-JP'); setTimeout(() => K.speak(it.tgt, 'ja-JP'), 300);
    bindOpts($('#o'), it.tgt, `${esc(it.tgt)} (${esc(it.ro)})`);
  },
  ktype(ex, q, foot) { EX.type(ex, q, foot, 'wombi', true); },
  type(ex, q, foot, m, kana) {
    const P = S.P, it = ex.it;
    const prompt = kana ? `Escribe en romaji cómo se lee <b style="font-size:34px">${esc(it.tgt)}</b>` : `Escribe en ${isJp(P) ? 'japonés (romaji o kana)' : P.lang === 'zh' ? 'mandarín (pinyin, sin tonos está bien)' : LG(P).low}: <b>“${esc(it.es)}”</b>`;
    q.innerHTML = qhead(kana ? 'kappa' : 'wombi', kana ? 'Kana' : 'Escritura', prompt) + (it.pic && !kana ? `<div class="pic">${esc(it.pic)}</div>` : '') +
      `<input class="inp" id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escribe aquí…">
      <div class="hint"><button class="pill" id="hint">Pista</button> <span id="hs"></span></div>`;
    foot.innerHTML = checkBtn();
    const inp = $('#in'), chk = $('#chk'); setTimeout(() => inp.focus(), 200);
    let hints = 0; const goal = kana ? it.ro : isJa(P) ? (it.ro || it.kana) : it.tgt;
    $('#hint').onclick = () => { hints++; $('#hs').textContent = goal.slice(0, hints + 1) + '…'; };
    inp.oninput = () => { chk.disabled = !inp.value.trim(); };
    const go = () => {
      if (!inp.value.trim()) return; const v = inp.value.trim().toLowerCase().replace(/’/g, "'").replace(/[.!?¿¡,。，！？]/g, '');
      let ok = false, close = false;
      if (kana) ok = v === it.ro;
      else if (isJa(P)) { const r = K.strip(it.ro || '').toLowerCase().replace(/[\s.'’?!,-]/g, ''); const vv = K.strip(v).replace(/[\s'’-]/g, ''); ok = vv === r || K.normJa(v) === K.normJa(it.kana || '') || v === it.tgt; if (!ok && r.length > 4 && K.lev(vv, r) <= 1) { ok = true; close = true; } if (!ok && K.lev(vv.replace(/ou/g, 'o').replace(/uu/g, 'u'), r.replace(/ou/g, 'o').replace(/uu/g, 'u')) === 0) ok = true; }
      else { const t = it.tgt.toLowerCase().replace(/’/g, "'").replace(/[.!?¿¡,]/g, ''); ok = v === t; if (!ok && K.strip(v) === K.strip(t)) { ok = true; close = true; } if (!ok && t.length > 4 && K.lev(K.strip(v), K.strip(t)) <= 1) { ok = true; close = true; } }
      inp.disabled = true;
      answer(ok, { q: hints ? 1 : close ? 2 : 3, correct: ok && !close ? '' : tgtHTML(P, it), note: close ? `Cuidado con la ortografía y los acentos: <b>${esc(goal)}</b>` : '' });
    };
    chk.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  },
  vtype(ex, q, foot) {
    const P = S.P, it = ex.it;
    if (it.ty === 'jv') return EX.verb(ex, q, foot);
    q.innerHTML = qhead('tanu', 'Verbos', `Escribe el <b>pasado</b> de <b>“${esc(it.tgt)}”</b> (${esc(it.es)})`) + `<input class="inp" id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="pasado…">`;
    foot.innerHTML = checkBtn(); const inp = $('#in'), chk = $('#chk'); setTimeout(() => inp.focus(), 200);
    inp.oninput = () => { chk.disabled = !inp.value.trim(); };
    const go = () => { const v = inp.value.trim().toLowerCase(); const ok = it.past.split('/').includes(v); inp.disabled = true; answer(ok, { correct: `${esc(it.tgt)} → <b>${esc(it.past)}</b> → ${esc(it.pp)}` }); };
    chk.onclick = go; inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
  },
  verb(ex, q) {
    const P = S.P, it = ex.it; const all = Object.values(K.items(P)).filter(x => x.ty === it.ty && x.id !== it.id);
    let prompt, good, opts;
    if (it.ty === 'v') {
      const which = Math.random() < .6 ? 'past' : 'pp';
      prompt = which === 'past' ? `¿Cuál es el <b>pasado</b> de “${esc(it.tgt)}”?` : `¿Cuál es el <b>participio</b> de “${esc(it.tgt)}”? (I have …)`;
      good = it[which]; const fake = it.tgt.replace(/e$/, '') + 'ed';
      opts = shuffle([good, fake, ...shuffle(all).slice(0, 2).map(x => x[which])].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 4);
      if (!opts.includes(good)) opts[0] = good;
    } else {
      const which = Math.random() < .5 ? 'masu' : 'te';
      prompt = `Forma <b>${which === 'masu' ? 'ます (cortés)' : 'て (unir / pedir)'}</b> de ${jpText(it)} (${esc(it.es)})`;
      good = it[which]; opts = shuffle([good, ...shuffle(all).slice(0, 3).map(x => x[which])]);
    }
    q.innerHTML = qhead('tanu', 'Verbos', prompt) + `<div class="opts" id="o">${shuffle(opts).map(v => optBtn(v, esc(v))).join('')}</div>`;
    bindOpts($('#o'), good, esc(good));
  },
  order(ex, q, foot) {
    const P = S.P, it = ex.it; const words = isJa(P) ? (it.ro || it.tgt).replace(/[.。]/g, '').split(/\s+/) : it.tgt.replace(/[.?!]$/, '').split(' ');
    const extra = distract(P, it, 1, 'tgt').flatMap(x => (isJa(P) ? (x.ro || '') : x.tgt).replace(/[.?!。]/g, '').split(' ')).filter(w => w && !words.includes(w)).slice(0, P.kid ? 1 : 2);
    const tiles = shuffle(words.concat(extra)).map((w, i) => ({ w, i }));
    q.innerHTML = qhead('baku', 'Oraciones', `Ordena: <b>“${esc(it.es)}”</b>`) + (isJa(P) ? `<div class="hint">${jpText(it, .5)}</div>` : '') +
      `<div class="tiles ans" id="ans"></div><div class="tiles" id="bank">${tiles.map(t => `<button class="tile" data-i="${t.i}">${esc(t.w)}</button>`).join('')}</div>`;
    foot.innerHTML = checkBtn(); const chk = $('#chk'); const chosen = [];
    const draw = () => { $('#ans').innerHTML = chosen.map((t, k) => `<button class="tile" data-k="${k}">${esc(t.w)}</button>`).join(''); $$('#bank .tile').forEach(b => b.classList.toggle('used', chosen.some(c => c.i === +b.dataset.i))); chk.disabled = !chosen.length; $$('#ans .tile').forEach(b => b.onclick = () => { sfx.tap(); chosen.splice(+b.dataset.k, 1); draw(); }); };
    $$('#bank .tile').forEach(b => b.onclick = () => { if (b.classList.contains('used')) return; sfx.tap(); chosen.push(tiles.find(t => t.i === +b.dataset.i)); draw(); if (!isJa(P)) K.speak(b.textContent, voiceOf(P)); });
    chk.onclick = () => { const ok = chosen.map(t => t.w).join(' ').toLowerCase() === words.join(' ').toLowerCase(); answer(ok, { correct: tgtHTML(P, it) }); };
  },
  fill(ex, q, foot) {
    const P = S.P, it = ex.it; const all = K.items(P);
    let blank = null;
    if (isJa(P)) { const cands = Object.values(all).filter(x => x.ty === 'w' && x.tgt.length >= 1 && it.tgt.includes(x.tgt) && x.tgt.length < it.tgt.length - 2); if (cands.length) blank = cands.sort((a, b) => b.tgt.length - a.tgt.length)[0].tgt; }
    else { const ws = it.tgt.replace(/[.?!,]/g, '').split(' ').filter(w => w.length >= 3); blank = ws.sort((a, b) => b.length - a.length)[0]; }
    if (!blank) return EX.order(ex, q, foot);
    const pool = isJa(P) ? Object.values(all).filter(x => x.ty === 'w' && x.tgt !== blank).map(x => x.tgt) : Object.values(all).filter(x => x.ty === 's' && x.id !== it.id).flatMap(x => x.tgt.replace(/[.?!,]/g, '').split(' ')).filter(w => w.length >= 3 && w.toLowerCase() !== blank.toLowerCase());
    const opts = shuffle([blank, ...shuffle([...new Set(pool)]).slice(0, 3)]);
    const shown = esc(it.tgt).replace(esc(blank), '<span style="display:inline-block;min-width:80px;border-bottom:4px solid #3d8bff">&nbsp;</span>');
    q.innerHTML = qhead('baku', 'Oraciones', `Completa la oración<div class="small muted">${esc(it.es)}</div>`) + `<div class="card" style="font-size:24px;font-weight:800;text-align:center">${shown}</div><div class="opts" id="o">${opts.map(v => optBtn(v, esc(v))).join('')}</div>`;
    bindOpts($('#o'), blank, tgtHTML(P, it));
  },
  match(ex, q, foot) {
    const P = S.P, its = ex.its; const left = shuffle(its), right = shuffle(its); let sel = null, done = 0, miss = 0;
    q.innerHTML = qhead('capi', 'Vocabulario', 'Toca las parejas') + `<div class="pairs"><div style="display:flex;flex-direction:column;gap:10px">${left.map(x => `<button class="opt" data-l="${esc(x.id)}">${isJa(P) ? jpText(x) : esc(x.tgt)}</button>`).join('')}</div>
      <div style="display:flex;flex-direction:column;gap:10px">${right.map(x => `<button class="opt" data-r="${esc(x.id)}">${P.kid && x.pic ? `<span class="e" style="font-size:26px">${esc(x.pic)}</span>` : ''}${esc(x.es)}</button>`).join('')}</div></div>`;
    const finish = () => { S.queue[S.i].it = its[0]; answer(miss <= 1, { correct: miss > 1 ? 'Repasa estas parejas en tus flashcards' : '' }); };
    $$('[data-l]', q).forEach(b => b.onclick = () => { if (b.classList.contains('done')) return; $$('[data-l]', q).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b.dataset.l; const it = its.find(x => x.id === sel); say(P, it); });
    $$('[data-r]', q).forEach(b => b.onclick = () => {
      if (!sel || b.classList.contains('done')) return; const l = $(`[data-l="${CSS.escape(sel)}"]`, q);
      if (b.dataset.r === sel) { sfx.coin(); l.classList.add('ok'); b.classList.add('ok'); setTimeout(() => { l.classList.add('done'); b.classList.add('done'); }, 300); done++; sel = null; if (done === its.length) setTimeout(finish, 350); }
      else { miss++; sfx.wrong(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 400); }
    });
  },
  speak(ex, q, foot) {
    const P = S.P, it = ex.it; const tries = { n: 0 }; const pass = P.kid ? 60 : 70; const lang = voiceOf(P);
    const text = it.tgt; const ref = isJa(P) ? it.tgt : it.tgt;
    let mode = K.azureReady() && !K.micSR ? 'azure' : K.canListen() ? 'sr' : K.azureReady() ? 'azure' : 'self';
    const tips = K.tips(P.lang, it.kana || it.tgt);
    q.innerHTML = qhead('kitsu', 'Pronunciación', mode === 'self' ? 'Escucha, repite en voz alta y califícate' : 'Escucha y luego lee en voz alta') +
      `<div class="card center" style="display:flex;flex-direction:column;gap:12px">${it.pic ? `<div class="pic" style="font-size:60px">${esc(it.pic)}</div>` : ''}
      <div class="words" id="wd">${isJa(P) ? `<span>${jpText(it, .45)}</span>` : esc(text).split(' ').map(w => `<span>${w}</span>`).join(' ')}</div>
      ${isJa(P) && it.ro ? `<div class="ro">${esc(it.ro)}</div>` : ''}<div class="small muted">${esc(it.es)}</div>
      <div class="row" style="justify-content:center"><button class="spk" data-a="n">${ic.speaker}</button><button class="spk slow" data-a="s">${ic.turtle}</button></div></div>
      <button class="mic" id="mic" aria-label="Mantén pulsado para hablar" aria-describedby="heard mic-info">${ic.mic}</button>
      <div class="center small muted" id="heard" role="status">${mode === 'self' ? 'Repite en voz alta y elige cómo te salió.' : 'Mantén pulsado para hablar. Suelta al terminar.'}</div>
      ${mode === 'self' ? '' : '<div class="mic-info" id="mic-info">' + K.micInfo(mode === 'azure') + '</div>'}
      <div id="sc"></div><div id="ph"></div>${tips.map(([h, t]) => `<div class="tip"><b>${esc(h)}:</b> ${esc(t)}</div>`).join('')}`;
    const talk = (slow) => { const m = $('.qhead .masc'); if (m) m.classList.add('talk'); Promise.resolve(K.speak(text, lang, slow)).finally(() => { const m2 = $('.qhead .masc'); if (m2) m2.classList.remove('talk'); }); };
    $('[data-a=n]', q).onclick = () => talk(false); $('[data-a=s]', q).onclick = () => talk(true);
    setTimeout(() => talk(false), 300);
    const mic = $('#mic');
    if (mode === 'self') {
      mic.style.display = 'none';
      foot.innerHTML = `<div class="grades" style="grid-template-columns:repeat(3,minmax(0,1fr))"><button class="btn red" data-g="0">Otra vez</button><button class="btn gold" data-g="1">Más o menos</button><button class="btn" data-g="2">¡Me salió bien!</button></div>`;
      $$('[data-g]', foot).forEach(b => b.onclick = () => { const g = +b.dataset.g; if (g === 0) { talk(true); return; } answer(true, { q: g === 2 ? 2 : 1, self: 1 }); });
      return;
    }
    foot.innerHTML = `<button class="btn ghost wide" id="skip">Seguir sin micrófono</button>`;
    let rec = null, busy = false;
    $('#skip').onclick = () => {
      if (busy) K.capStop();
      rec?.stop();
      S.i++; renderQ();
    };
    const show = (r) => {
      tries.n++; S.speakScores.push(r.score); P.stats.speakN++; if (r.score >= 85) P.stats.speakHi++;
      const D = K.day(P); D.sp += r.score; D.spN++; if (r.words && r.words.some(w => w.ph && w.ph.length)) K.trackPhon(P, r.words);
      $('#heard').innerHTML = r.heard ? `Escuché: “${esc(r.heard)}”` : 'No te escuché bien. Acércate al micrófono e inténtalo de nuevo.';
      if (r.words && r.words.length) $('#wd').innerHTML = r.words.map((w, k) => `<button class="${w.err === 'Omission' ? 'bad' : w.s >= 85 ? 'ok' : w.s >= 60 ? 'mid' : 'bad'}" data-w="${k}">${esc(w.w)}</button>`).join(isJa(P) ? '' : ' ');
      else if (r.marks) $('#wd').innerHTML = r.marks.map(m => `<span class="${m.s >= 1 ? 'ok' : m.s > 0 ? 'mid' : 'bad'}">${esc(m.w)}</span>`).join(isJa(P) ? '' : ' ');
      const col = r.score >= 85 ? '#3cc47c' : r.score >= pass ? '#ffc83d' : '#e8453c';
      const sub = r.sub || {}; const bar = (t, v) => v == null ? '' : `<div class="mbar"><span>${t}</span><div class="bar"><i style="width:${Math.round(v)}%;background:${v >= 80 ? '#3cc47c' : v >= 60 ? '#ffc83d' : '#e8453c'}"></i></div><b>${Math.round(v)}</b></div>`;
      $('#sc').innerHTML = `<div class="row"><b style="font-size:30px;color:${col}">${r.score}</b><div class="meter" style="flex:1"><i style="width:${r.score}%;background:${col}"></i></div></div>
        ${bar('Precisión', sub.acc)}${bar('Fluidez', sub.flu)}${bar('Completo', sub.comp)}${bar('Entonación', sub.pros)}
        <p class="small" style="margin:6px 0 0">${r.score >= 85 ? '¡Pronunciación excelente!' : r.score >= pass ? 'Bien. Toca las palabras en amarillo o rojo para ver qué sonido mejorar.' : 'Escucha en modo tortuga y repite despacio. Toca las palabras en rojo.'}</p>`;
      const m = $('.qhead .masc'); if (m) { m.className = 'masc masc-' + (r.score >= pass ? 'happy' : 'sad'); }
      $$('[data-w]', q).forEach(b => b.onclick = () => {
        const w = r.words[+b.dataset.w]; K.speak(w.w, lang, true);
        const worst = (w.ph || []).filter(p => p.s < 80).sort((a, b) => a.s - b.s).slice(0, 3);
        $('#ph').innerHTML = `<div class="tip"><b>${esc(w.w)}: ${w.s} puntos</b>${w.err && w.err !== 'None' ? ` · ${w.err === 'Omission' ? 'no se escuchó' : w.err === 'Mispronunciation' ? 'mal pronunciada' : w.err === 'Insertion' ? 'palabra de más' : esc(w.err)}` : ''}
          <div class="row" style="margin-top:6px">${(w.ph || []).map(p => `<span class="phon ${p.s >= 80 ? 'ok' : p.s >= 60 ? 'mid' : 'bad'}">/${esc(p.p)}/ ${p.s}</span>`).join('')}</div>
          ${worst.map(p => K.PH[p.p] ? `<div style="margin-top:6px"><b>/${esc(p.p)}/</b> ${esc(K.PH[p.p])}</div>` : '').join('')}</div>`;
      });
      if (r.score >= pass || tries.n >= 3) {
        foot.innerHTML = `<button class="btn wide" id="chk">Continuar</button>`;
        $('#chk').onclick = () => answer(r.score >= pass, { q: r.score >= 90 ? 3 : 2, correct: r.score >= pass ? '' : tgtHTML(P, it), note: `Pronunciación: ${r.score}` });
        if (r.score >= pass) { sfx.correct(); if (P.kid && r.score >= 80) S.coins += 5; }
      } else { sfx.wrong(); foot.innerHTML = `<button class="btn ghost wide" id="skip">Saltar</button>`; $('#skip').onclick = () => answer(false, { correct: tgtHTML(P, it) }); }
    };
    const why = (e) => { const c = e && e.code;
      if (c === 'aborted') return 'Cuando estés listo, mantén pulsado para hablar.';
      if (c === 'not_granted' || c === 'not-allowed') return 'Permite el micrófono: Ajustes > Safari > Micrófono > Permitir (y recarga la página).';
      if (c === 'service-not-allowed') return 'Activa el dictado del iPad/iPhone: Ajustes > General > Teclado > Activar dictado. Luego vuelve a tocar el micrófono.';
      if (c === 'audio-capture') return 'Otra app está usando el micrófono. Ciérrala y vuelve a intentar.';
      if (c === 'network') return 'Para escuchar necesitas internet. Revisa la conexión.';
      if (c === 'azure') return 'No pude conectar con el calificador. Revisa internet o la clave en el Panel de padres.';
      return 'No se pudo usar el micrófono. Toca otra vez.'; };
    const fail = (e) => { if (!mic.isConnected) return; if (e && e.code === 'deadmic' && K.canListen()) { mode = 'sr'; if ($('#mic-info')) $('#mic-info').innerHTML = K.micInfo(false); mic.classList.remove('on'); mic.style.removeProperty('--lv'); rec = null; busy = false; $('#heard').innerHTML = 'El micrófono se trabó y lo reinicié. <b>Mantén presionado y habla otra vez.</b>'; return; } mic.classList.remove('on'); mic.style.removeProperty('--lv'); rec = null; busy = false; $('#heard').textContent = why(e); };
    const deaf = () => { mic.classList.remove('on'); mic.style.removeProperty('--lv'); rec = null; busy = false; $('#heard').innerHTML = '<b>No te escuché.</b> Mantén presionado el micrófono, acerca el aparato y habla fuerte y claro. (No cuenta como intento.)'; };
    const lvl = (v) => mic.style.setProperty('--lv', v.toFixed(2));
    // mantener presionado mientras hablas (como walkie-talkie): al soltar, se califica
    let downAt = 0, held = false;
    const press = (ev) => {
      ev.preventDefault(); if (held || busy || rec) return; held = true; downAt = Date.now(); tick(); try { speechSynthesis.cancel(); } catch (e) { }
      try { mic.setPointerCapture && mic.setPointerCapture(ev.pointerId); } catch (e) { }
      mic.classList.add('on'); $('#heard').textContent = 'Te escucho… habla y suelta el botón al terminar';
      if (mode === 'azure') {
        busy = true;
        K.assess(lang, ref, lvl, true).then(r => { if (!mic.isConnected) return; mic.classList.remove('on'); mic.style.removeProperty('--lv'); busy = false; if (!r.spoke && !r.heard) return deaf(); if (!r.heard && !(r.words || []).length) return deaf(); show(r); }).catch(fail);
        return;
      }
      rec = K.listen(lang, (t) => { if (mic.isConnected) $('#heard').textContent = '“' + t + '”'; }, { hold: true });
      rec.promise.then((alts) => { if (!mic.isConnected) return; if (!alts.some(a => a && a.trim())) return deaf(); mic.classList.remove('on'); rec = null; show(K.scoreSpeech(P.lang, { text: it.tgt, kana: it.kana }, alts)); }).catch(fail);
    };
    const release = (ev) => {
      if (!held) return; held = false; ev && ev.preventDefault && ev.preventDefault();
      const quick = Date.now() - downAt < 450;
      if (mode === 'azure') K.capStop(); else if (rec) rec.stop();
      if (quick) setTimeout(() => { if (mic.isConnected && !held && !busy && !rec) $('#heard').innerHTML = '<b>Mantén presionado</b> el micrófono mientras hablas y suéltalo al terminar.'; }, 900);
      else if (mic.isConnected) $('#heard').textContent = 'Calificando…';
    };
    mic.addEventListener('pointerdown', press); mic.addEventListener('pointerup', release); mic.addEventListener('pointercancel', release); mic.addEventListener('lostpointercapture', release);
    mic.addEventListener('contextmenu', (e) => e.preventDefault());
  }
};

const endSession = () => { tick(); const r = { ok: S.ok, tot: S.tot, xp: S.xp, coins: S.coins, secs: S.secs, eff: S.eff, fast: S.fast, first: S.first, best: S.best, speak: S.speakScores }; const f = S.onEnd; S = null; K.inLesson = false; f(r); };

// ---------- goshuin de categoría: 3 estrellas en las 3 lecciones de una unidad ----------
const unitNodes = (P, ui) => K.path(P.lang).map((n, i) => [n, i]).filter(([n]) => n.kind === 'lesson' && n.unit === ui).map(([, i]) => i);
const unitStars = (P, ui) => unitNodes(P, ui).reduce((a, i) => a + Math.min(3, P.stars[i] || 0), 0);
const catDone = (P, t, lang = P.lang) => P.stamps.some(s => s.cat === t && (s.lang || lang) === lang);
const catOther = (P, t) => P.stamps.filter(s => s.cat === t && s.lang && s.lang !== P.lang);
const unitFirstOpen = (P, ui) => { const ns = unitNodes(P, ui); return ns.find(i => i <= P.node && (P.stars[i] || 0) < 3) ?? ns[0]; };
K.goGoshuin = () => { document.querySelectorAll('.ar-ov').forEach(o => o.remove()); tab = 'book'; renderHome(); setTimeout(() => { const m = $('#missing'); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); K.toast('Toca un goshuin que te falte para ir a conseguirlo'); };
const catCard = (P) => {
  const c = L(P); const us = c.units.map((u, ui) => ({ u, ui, s: unitStars(P, ui), done: catDone(P, u.t), open: unitNodes(P, ui)[0] <= P.node }));
  const got = us.filter(x => x.done).length, miss = us.filter(x => x.open && !x.done).slice(0, 5);
  return `<div class="card" style="margin:0 0 10px"><b>${ic.torii} Goshuin de categorías: ${got} de ${us.length}</b> <small class="muted">· 3 estrellas en las 3 lecciones de una categoría = 1 goshuin</small>
    ${miss.length ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${miss.map(x => `<button class="pill" data-goto="${unitFirstOpen(P, x.ui)}" style="border:0;cursor:pointer;font:inherit">${esc(x.u.t)} · ★${x.s}/9</button>`).join('')}</div>` : `<p class="small muted" style="margin:6px 0 0">${got ? '¡Tienes todos los de las categorías abiertas! Avanza para abrir más.' : 'Termina lecciones con 3 estrellas para ganar el primero.'}</p>`}</div>`;
};

// ---------- 5. Final de lección ----------
const finishLesson = (P, les, r) => {
  const i = les.node, n = K.node(P.lang, i); const nu0 = K.nextUnlock ? K.nextUnlock(P) : null;
  // repetición espaciada
  for (const [id, q] of Object.entries(r.first)) K.grade(P, id, q);
  les.q.filter(x => x.t === 'intro' && !(x.it.id in r.first)).forEach(x => K.grade(P, x.it.id, 1));
  const acc = r.tot ? r.ok / r.tot : 0; const firstAcc = Object.values(r.first).length ? Object.values(r.first).filter(v => v > 0).length / Object.values(r.first).length : acc;
  P.adapt = P.adapt * .7 + firstAcc * .3;
  const stars = firstAcc >= .95 ? 3 : firstAcc >= .8 ? 2 : 1;
  const replay = i < P.node && (P.stars[i] || 0) >= 3;
  let passed = true;
  if (n.kind === 'exam') passed = firstAcc >= .8;
  if (r.talk) passed = r.talk.pass;
  if (r.talk) { const pk = P.lang + ':' + i; P.talkPend = P.talkPend || {}; if (passed) delete P.talkPend[pk]; else if (i === P.node) { const { talk, ...rest } = r; P.talkPend[pk] = { ok: rest.ok, tot: rest.tot, coins: 0, xp: 0, eff: 0, secs: 0, fast: 0, speak: [] }; } }
  const stamps = [];
  if (passed) {
    if (i === P.node) {
      P.node++;
      if (r.talk && r.talk.pass) stamps.push({ k: '話', t: 'Conversación superada', d: `Conversación: ${r.talk.avg}/100`, kind: 'talk', special: true });
      if (n.kind === 'inf' && n.n % 3 === 0) {
        const ui = K.infUnit(n.n), au = (P.aiUnits || []).find(u => u.n === ui), t = au ? au.t : `Unidad ${ui}`;
        stamps.push({ k: '極', t: `Maestría: ${t}`, d: `Unidad ${ui} de Maestría infinita (${LG(P).name})`, kind: 'unit', cat: '∞ ' + t, lang: P.lang, n: 1 });
        if (ui % 10 === 0) { const rk = K.infRank(n.n) + 1; P.level = `${LG(P).top} · Maestría ${K.roman(rk)}`; stamps.push({ k: '極', t: `¡Maestría ${K.roman(rk)}!`, d: `Rango ${rk} de Maestría en ${LG(P).name}: las lecciones serán aún más avanzadas`, kind: 'exam', special: true }); }
      }
      if (n.kind === 'exam') { const band = L(P).bands[n.b]; stamps.push({ k: '合', t: `¡Nivel ${band.label} aprobado!`, d: `Examen ${band.label} superado`, kind: 'exam' }); P.level = band.label; }
    }
    P.stars[i] = Math.max(P.stars[i] || 0, stars);
  }
  // goshuin de categoría y reglas de repetir
  let note = '', noPrac = replay;
  if (n.kind === 'lesson') {
    const u = L(P).units[n.unit], us = unitStars(P, n.unit), oth = catOther(P, u.t);
    if (oth.length && !replay) noPrac = true;
    if (passed && us >= 9 && !catDone(P, u.t)) {
      const nth = P.stamps.filter(x => x.cat === u.t).length + 1;
      stamps.push({ k: unitKanji(u), t: `Categoría: ${u.t}${nth > 1 ? ' ×' + nth : ''}`, d: `3 estrellas en «${u.t}» (${LG(P).name})`, kind: 'unit', cat: u.t, lang: P.lang, n: nth });
      if (nth > 1) note = `${ic.torii} Ya tenías el goshuin de «${esc(u.t)}» en otro idioma: ahora tienes <b>${nth}</b> (×${nth}). Sirven para evolucionar, pero no desbloquean una criatura nueva.`;
    } else if (replay) note = `Ya tenías 3 estrellas en esta lección: repetirla da solo un poco de experiencia y no cuenta para la próxima criatura.`;
    else if (!catDone(P, u.t)) note = `${ic.torii} Goshuin de «${esc(u.t)}»: ★ ${us}/9. Consigue 3 estrellas en sus 3 lecciones para ganarlo.${oth.length ? ' Como ya lo tienes en otro idioma, aquí ganas experiencia y un goshuin repetido, sin criatura nueva.' : ''}`;
  } else if (replay) note = `Ya tenías 3 estrellas aquí: repetir da solo un poco de experiencia.`;
  P.stats.ok += r.ok; P.stats.tot += r.tot; P.stats.lessons++; if (stars === 3) P.stats.perfect++;
  // práctica efectiva: sin adivinar ni contestar a toda prisa
  const effective = firstAcc >= .6 && r.fast / Math.max(1, r.tot) < .3;
  const D = K.day(P); const wasMet = K.planMet(P, D);
  if (effective) { if (r.talk && r.talk.turns >= 4) r.eff += Math.min(600, r.talk.secs); K.addTime(P, Math.round(r.eff)); D.les++; if (!noPrac) P.stats.prac = (P.stats.prac !== undefined ? P.stats.prac : (P.stats.lessons || 1) - 1) + 1; D.ok += r.ok; D.tot += r.tot; if (n.kind === 'lesson' && n.step === 2 && passed) D.units++; if (n.kind === 'exam' && passed) D.exam++; if (n.kind === 'review') D.rev += r.tot; }
  else D.lazy++;
  const xpGot = replay ? Math.max(2, Math.round(r.xp * .15)) : effective ? r.xp + (passed ? 15 : 0) : Math.round(r.xp / 3); const streak = K.addXP(P, xpGot);
  let bonus = 0, earned = 0;
  if (P.kid && effective) {
    let b = r.coins + 40; if (stars === 3) b += 20; if (r.talk && r.talk.pass) b += 30; if (replay) b = 0;
    const before = P.coins; K.addCoins(P, b); bonus = b; earned = P.coins - before;
  }
  const nowMet = K.planMet(P, D);
  const ess = effective && !replay && K.essGain ? K.essGain(P, r.xp + (passed ? 15 : 0) + (stars === 3 ? 10 : 0)) : 0;
  const chest = effective && !replay && K.rollChest ? K.rollChest(P, stars) : null;
  stamps.push(...K.checkAch(P));
  stamps.forEach(s => { s.date = K.today(); s.sub = LG(P).sub; P.stamps.push(s); });
  K.save(P.id);
  renderResults(P, les, r, { stars, acc: firstAcc, passed, bonus, earned, effective, planJust: nowMet && !wasMet, streak, stamps, exam: n.kind === 'exam', talk: r.talk, nu0, ess, note, xpGot, chest });
};
K._build = (P, i) => buildLesson(P, i); K._run = (P, les) => runSession(P, les, () => {});
K._finish = (...a) => finishLesson(...a); K._tab = (t) => { tab = t; renderHome(); }; K.pickLang = (P) => pickLang(P); K.renderWho = () => renderWho();
const unitKanji = (u) => ({ Colores: '色', Números: '数', Animales: '獣', Familia: '家', Cuerpo: '体', Comida: '食', Escuela: '学', Saludos: '礼', 'La casa': '宅', Ropa: '衣', 'Días y tiempo': '暦', 'Verbos básicos': '動', Lugares: '所', Describir: '形', Viajes: '旅', 'De compras': '買', Salud: '健', Clima: '天', Trabajos: '職', Emociones: '心', Experiencias: '験', Opiniones: '論', 'Medio ambiente': '森', Tecnología: '技', Tiempo: '時', Adjetivos: '形', 'En el médico': '医', 'Forma て': '繋', 'Viaje en Japón': '旅', Sentimientos: '情', Trabajo: '業', 'Keigo básico': '敬', Sociedad: '社', Noticias: '報', Medicina: '療', Conectores: '繋', Expresiones: '句' }[u.t] || (u.t.startsWith('Hiragana') ? 'ひ' : u.t.startsWith('Katakana') ? 'カ' : u.t.includes('erbos') ? '動' : u.t.includes('hrasal') ? '句' : '学'));

const renderResults = (P, les, r, o) => {
  const m = o.passed ? 'happy' : 'sad';
  app.innerHTML = `<div class="res">${mascot(o.exam ? 'koma' : o.passed ? les.masc : 'kitsu', m, 170, lvlOf2(P))}
    <h2 style="font-size:34px">${o.exam ? (o.passed ? '¡Examen aprobado!' : 'Casi lo logras') : o.stars === 3 ? '¡Lección perfecta!' : '¡Lección completada!'}</h2>
    ${o.talk ? `<div class="card" style="width:100%"><b>Conversación: ${o.talk.avg}/100</b> ${o.talk.pass ? '· ¡superada!' : '· necesitas 60 para avanzar. Al volver a tocar este nodo irás directo a la conversación, sin repetir los ejercicios.'}</div>` : ''}
    ${o.exam && !o.passed ? `<p class="muted">Necesitas 80% para aprobar. Obtuviste ${Math.round(o.acc * 100)}%. Repasa con flashcards y vuelve a intentarlo.</p>` : ''}
    <div class="bigstars">${[0, 1, 2].map(i => i < o.stars ? ic.star : ic.stargrey).join('')}</div>
    ${o.note ? `<div class="card tip" style="width:100%;text-align:left">${o.note}</div>` : ''}
    <div class="kpis"><div class="kpi" style="background:#3d8bff"><small>XP</small><b id="kx">0</b></div><div class="kpi" style="background:#3cc47c"><small>Precisión</small><b>${Math.round(o.acc * 100)}%</b></div><div class="kpi" style="background:#ff8a3d"><small>Tiempo</small><b>${Math.max(1, Math.round(r.secs / 60))}m</b></div>${r.best >= 3 ? `<div class="kpi kpi-combo"><small>Mejor combo</small><b>x${r.best}</b></div>` : ''}</div>
    ${!o.effective ? `<div class="card tip" style="width:100%">Esta lección no cuenta para tu plan ni tu mesada: parece que respondiste muy rápido o al azar. Tómate tu tiempo y piensa cada respuesta.</div>` : ''}
    ${P.kid && o.effective ? `<div class="card" style="width:100%" id="coinStat"><div class="row" style="justify-content:center;font-size:20px;font-weight:800">${ic.coin.replace('<svg', '<svg width="34" height="34"')} +${o.bonus} monedas</div><div class="small muted center">Tu alcancía: ${P.coins} monedas = <b>${K.usd(P.coins)}</b>${o.earned < o.bonus ? ' · llegaste al máximo de hoy' : ''}</div></div>` : ''}
    ${o.planJust ? `<div class="card" style="width:100%;font-weight:800;background:#e6f9ee">¡Plan de hoy cumplido! ${P.kid ? '+50 monedas de bono' : ''}</div>` : ''}
    ${r.speak.length ? `<div class="card" style="width:100%"><b>Pronunciación promedio: ${Math.round(r.speak.reduce((a, b) => a + b, 0) / r.speak.length)}%</b></div>` : ''}
    ${o.streak ? `<div class="card" style="width:100%;font-weight:800">${ic.flame.replace('<svg', '<svg width="28" height="28" style="vertical-align:middle"')} ¡Racha de ${P.streak.n} ${P.streak.n === 1 ? 'día' : 'días'}! Meta diaria cumplida.</div>` : ''}
    ${K.unlockCard ? K.unlockCard(P, o.nu0, o.ess) : ''}
    ${K.chestCard ? K.chestCard(o.chest) : ''}
    <button class="btn wide" id="cont">Continuar</button></div>`;
  K.animUnlock && K.animUnlock(); K.chestWire && K.chestWire(o.chest, P);
  $$('.bigstars svg').forEach((s, k) => setTimeout(() => { s.classList.add('in'); if (k < o.stars) { sfx.combo(k * 4); const b = s.getBoundingClientRect(); K.burst(b.left + b.width / 2, b.top + b.height / 2, 12); } }, 400 + k * 350));
  if (o.passed) { setTimeout(() => sfx.levelup(), 200); K.petals(30); }
  const kx = $('#kx'); const total = r.xp + (o.passed ? 15 : 0); let v = 0; const st = setInterval(() => { v = Math.min(total, v + Math.ceil(total / 25)); kx.textContent = '+' + v; if (v >= total) clearInterval(st); }, 40);
  if (P.kid && o.bonus) setTimeout(() => coinFly($('#coinStat'), 8), 1300);
  const queue = o.stamps.slice();
  const go = (then) => { const next = () => { const s = queue.shift(); if (s) showGoshuin(s, true, next); else then(); }; next(); };
  $('#cont').onclick = () => go(() => { tab = 'path'; renderHome(); });
  // «Otra lección»: seguir jugando sin volver al mapa (lecciones-juego.js pone el botón)
  if (K.lesResults) K.lesResults(P, r, o, { again: o.passed && !o.exam && !r.talk && K.node(P.lang, P.node) ? () => go(() => startNode(P, P.node)) : null });
};

// ---------- 6. Animación del sello goshuin ----------
K.showGoshuin = (...a) => showGoshuin(...a);
const showGoshuin = (st, animated, onClose) => {
  const ov = document.createElement('div'); ov.className = 'ov'; ov.style.background = 'radial-gradient(circle at 50% 40%,#5b2a2a,#1d1220)'; ov.style.zIndex = 400; // encima de la Fiesta (z-index 150): antes el goshuin de campeón quedaba escondido detrás del tablero
  ov.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center"><div class="goshu" id="gs"><div class="washi"></div>${K.goshuinSVG(st, animated)}</div>
    <div class="gtitle" style="${animated ? '' : 'opacity:1;animation:none'}">${esc(st.d || st.t)}<div class="small" style="opacity:.8;margin-top:4px">${animated ? 'Toca para guardarlo en tu libro de sellos' : esc(st.date || '')}</div></div></div>`;
  document.body.appendChild(ov);
  if (!animated) { $('.washi', ov).style.animation = 'none'; $('.washi', ov).style.transform = 'none'; }
  else {
    setTimeout(() => sfx.brush(), 300); setTimeout(() => sfx.brush(), 1200);
    setTimeout(() => { const s = $('.seal', ov); s.classList.add('hit'); setTimeout(() => { sfx.stamp(); $('#gs').classList.add('shake'); K.petals(50); }, 300); setTimeout(() => sfx.bell(), 900); }, 1900);
  }
  let can = !animated; setTimeout(() => can = true, 2600);
  ov.onclick = () => { if (!can) return; ov.remove(); onClose && onClose(); };
};

// ---------- 7. Flashcards dinámicas ----------
const renderCardsIntro = (P) => {
  const due = K.due(P), seen = Object.keys(P.srs).length;
  app.innerHTML = header(P) + `<div class="page" data-ktab="cards"><div class="card row" style="flex-wrap:nowrap;gap:14px">${mascot('ryu', 'happy', 110)}<div><h2>Flashcards de Ryu</h2><p class="muted" style="margin:6px 0 0">Ryu arma tu mazo con lo que te toca repasar hoy y lo que más te cuesta. Cuanto mejor lo recuerdes, más tarde volverá.</p></div></div>
    ${seen ? `<div class="grid2"><button class="btn blue" data-m="f">Idioma → español</button><button class="btn gold" data-m="r">Español → idioma</button></div>
    <div class="card row" style="flex-wrap:nowrap;gap:12px">${mascot('baku', 'happy', 64)}<div style="flex:1"><b>Conversación libre con Baku</b><div class="small muted">${K.talkMode() === 'claude' ? 'Claude conversa contigo con lo que estás aprendiendo y repasa tus palabras difíciles.' : 'Práctica guiada con lo que estás aprendiendo.'}</div></div><button class="btn" id="ftalk">${ic.mic} Conversar</button></div>
    <div class="card"><b>${due.length}</b> para hoy · <b>${seen}</b> en tu colección · <b>${K.mastery(P).strong}</b> dominadas</div>` : `<div class="card center">Primero completa una lección del camino para crear tus tarjetas.</div>`}
    </div>` + tabsBar();
  bindChrome();
  $$('[data-m]').forEach(b => b.onclick = () => runCards(P, b.dataset.m === 'r'));
  const tk = $('#ftalk'); if (tk) tk.onclick = () => { sfx.tap(); K.inLesson = true; K.runTalk(P, P.node, (t) => { K.inLesson = false; if (t.turns >= 4) { K.addTime(P, Math.round(Math.min(600, t.secs))); P.stats.talks = (P.stats.talks || 0) + 1; K.save(P.id); K.toast(`Conversación: ${t.avg}/100 · ${Math.round(Math.min(600, t.secs) / 60)} min de práctica`); } renderCardsIntro(P); }); };
};
const runCards = (P, reverse) => {
  K.inLesson = true; const all = K.items(P);
  const due = K.due(P).filter(id => all[id]).sort((a, b) => K.difficulty(P.srs[b]) - K.difficulty(P.srs[a]));
  const deck = [...new Set(due.concat(K.weakest(P, 20)))].filter(id => all[id]).slice(0, P.kid ? 10 : 15).map(id => all[id]);
  let k = 0, good = 0, eff = 0, fastN = 0, coins = 0; const t0 = Date.now(); let shown = Date.now();
  const draw = () => {
    const it = deck[k]; if (!it) return done(); shown = Date.now();
    app.innerHTML = `<div class="les"><div class="lbar"><button class="x" data-act="quit">✕</button><div class="prog"><i style="width:${k / deck.length * 100}%"></i></div><span class="combo">${k + 1}/${deck.length}</span></div>
      <div class="fc" id="fc"><div class="fci">
        <div class="fcs">${reverse ? `${it.pic ? `<div class="pic">${esc(it.pic)}</div>` : ''}<div class="big" style="font-size:34px">${esc(it.es)}</div><p class="muted">¿Cómo se dice? Piénsalo y toca para voltear</p>` : `<div class="big">${isJa(P) ? jpText(it) : esc(it.tgt)}</div><button class="spk" data-a="n">${ic.speaker}</button><p class="muted">¿Qué significa? Toca para voltear</p>`}</div>
        <div class="fcs back">${it.pic ? `<div class="pic" style="font-size:64px">${esc(it.pic)}</div>` : ''}<div class="big" style="font-size:32px">${isJa(P) ? jpText(it) : esc(it.tgt)}</div>${it.ro ? `<div class="ro">${esc(it.ro)}</div>` : ''}<div style="font-size:22px;font-weight:800;color:#6b6282">${esc(it.es)}</div>${it.past ? `<div>${esc(it.tgt)} · ${esc(it.past)} · ${esc(it.pp)}</div>` : ''}${it.masu ? `<div>${esc(it.masu)} · ${esc(it.te)}</div>` : ''}<button class="spk sm" data-a="n2">${ic.speaker}</button></div>
      </div></div>
      <div class="foot" id="foot"><button class="btn blue wide" id="flip">Voltear</button></div></div>`;
    $('[data-act=quit]').onclick = () => { K.inLesson = false; renderHome(); };
    const sp = () => K.speak(it.tgt, voiceOf(P)); const a = $('[data-a=n]'); if (a) a.onclick = (e) => { e.stopPropagation(); sp(); };
    if (!reverse) setTimeout(sp, 250);
    const flip = () => {
      if ($('#fc').classList.contains('flip')) return; sfx.flip(); $('#fc').classList.add('flip'); sp();
      $('#foot').innerHTML = `<div class="grades"><button class="btn red" data-g="0">Otra vez<small>&lt;10 min</small></button><button class="btn gold" data-g="1">Difícil</button><button class="btn" data-g="2">Bien</button><button class="btn blue" data-g="3">Fácil</button></div>`;
      $$('[data-g]').forEach(b => b.onclick = () => { const g = +b.dataset.g; const dt = (Date.now() - shown) / 1000; if (dt < 1.5) fastN++; else { eff += Math.min(dt, 40); if (g >= 2) coins += 3; } K.grade(P, it.id, g); if (g >= 2) { good++; sfx.correct(); } else sfx.tap(); P.stats.cards++; k++; draw(); });
      const n2 = $('[data-a=n2]'); if (n2) n2.onclick = (e) => { e.stopPropagation(); sp(); };
    };
    $('#fc').onclick = flip; $('#flip').onclick = flip;
  };
  const done = () => {
    K.inLesson = false; const okRun = fastN / deck.length < .3; const D = K.day(P);
    if (okRun) { K.addTime(P, Math.round(eff)); D.rev += deck.length; if (P.kid) K.addCoins(P, coins); } else { coins = 0; D.lazy++; }
    const streak = K.addXP(P, okRun ? deck.length * 3 : deck.length);
    const ess = okRun && K.essGain ? K.essGain(P, deck.length * 3) : 0;
    const st = K.checkAch(P); st.forEach(s => { s.date = K.today(); s.sub = LG(P).sub; P.stamps.push(s); }); K.save(P.id);
    app.innerHTML = `<div class="res">${mascot('ryu', 'happy', 150)}<h2>¡Mazo terminado!</h2><div class="kpis"><div class="kpi" style="background:#3d8bff"><small>XP</small><b>+${deck.length * 3}</b></div><div class="kpi" style="background:#3cc47c"><small>Recordadas</small><b>${good}/${deck.length}</b></div><div class="kpi" style="background:#ffc83d;color:#5b3b00"><small>${P.kid ? 'Monedas' : 'Racha'}</small><b>${P.kid ? '+' + coins : P.streak.n}</b></div></div>${okRun ? '' : '<div class="card tip">Volteaste las tarjetas muy rápido. Para que cuenten, intenta recordar la respuesta antes de voltear.</div>'}${K.unlockCard ? K.unlockCard(P, null, ess) : ''}<button class="btn wide" id="cont">Continuar</button></div>`;
    sfx.levelup(); K.petals(20); K.animUnlock && K.animUnlock();
    $('#cont').onclick = () => { const next = () => { const s = st.shift(); if (s) showGoshuin(s, true, next); else { tab = 'path'; renderHome(); } }; next(); };
  };
  if (!deck.length) { K.inLesson = false; K.toast('No hay tarjetas todavía'); return; }
  draw();
};

// ---------- 8. Ranking ----------
let rankMode = 'week';
const renderRank = () => {
  const ps = K.order().map(id => K.state.profiles[id]); ps.forEach(K.rollDay);
  const val = (P) => rankMode === 'week' ? P.week.xp : P.xp;
  const sorted = ps.slice().sort((a, b) => val(b) - val(a)); const max = Math.max(1, ...ps.map(val));
  return `<div class="page"><h2>Tabla de posiciones</h2><div class="seg"><button data-rk="week" class="${rankMode === 'week' ? 'on' : ''}">Esta semana</button><button data-rk="all" class="${rankMode === 'all' ? 'on' : ''}">Total</button></div>
  <div class="lb">${sorted.map((P, i) => `<div class="lbr ${i === 0 && val(P) ? 'top1' : ''}"><span class="pos">${i === 0 && val(P) ? ic.crown.replace('<svg', '<svg width="30" height="30"') : i + 1}</span>${avatar(P)}
    <div class="info"><div class="row" style="gap:6px"><span class="nm">${esc(P.name)}</span><span class="tag ${P.kid ? 'kid' : ''}">${LG(P).flag} ${K.levelLabel(P).startsWith(LG(P).exam) ? '' : LG(P).exam + ' '}${esc(K.levelLabel(P))}</span></div>
    <div class="small muted">${ic.flame.replace('<svg', '<svg width="16" height="16" style="vertical-align:-3px"')} ${P.streak.n} · ${Math.round((rankMode === 'week' ? P.week.secs : P.stats.secs) / 60)} min · ${P.stamps.length} sellos${P.kid ? ` · ${P.coins} monedas` : ''}</div>
    <div class="bar"><i style="width:${Math.round(val(P) / max * 100)}%"></i></div></div><b style="font-size:20px">${val(P)}<span class="small muted"> XP</span></b></div>`).join('')}</div>
  ${(() => { const hs = ps.map(P => ({ P, h: (P.arena || {}).horde || {} })).sort((x, y) => (y.h.best || 0) - (x.h.best || 0) || (y.h.ko || 0) - (x.h.ko || 0)); const mx = Math.max(1, ...hs.map(x => x.h.best || 0));
    return `<div class="card"><h3 style="margin-bottom:8px">${ic.trophy} Récord de Hordas</h3><p class="small muted" style="margin:0 0 8px">Oleadas superadas en la Arena. Mientras más nivel tengan tus criaturas, más lejos llegas.</p><div class="lb">${hs.map((x, i) => `<div class="lbr ${i === 0 && x.h.best ? 'top1' : ''}"><span class="pos">${i + 1}</span>${avatar(x.P)}<div class="info"><span class="nm">${esc(x.P.name)}</span><div class="small muted">${x.h.runs ? `${x.h.ko || 0} enemigos en su mejor horda · ${x.h.runs} ${x.h.runs === 1 ? 'intento' : 'intentos'}` : 'Todavía no juega Hordas'}</div><div class="bar"><i style="width:${Math.round((x.h.best || 0) / mx * 100)}%"></i></div></div><b style="font-size:20px">${x.h.best || 0}<span class="small muted"> oleadas</span></b></div>`).join('')}</div></div>`; })()}
  <div class="card"><h3 style="margin-bottom:8px">${ic.user} Colecciones de la familia</h3><div class="fam">${ps.map(P => { const a = P.arena || {}; const n = Object.keys(a.coll || {}).length; return `<button class="famb" data-fam="${P.id}">${avatar(P)}<b>${esc(P.name)}</b><small>${P.stamps.length} goshuin · ${n} criaturas${a.dex ? ' · Kotodex ' + Object.values(a.dex).reduce((x, y) => x + y + 1, 0) + ' formas' : ''}</small></button>`; }).join('')}</div></div>
  <div class="card"><h3 style="margin-bottom:8px">Avance hacia el siguiente nivel oficial</h3>${ps.map(P => `<div style="margin:10px 0"><div class="row" style="justify-content:space-between"><b>${esc(P.name)}</b><span class="small muted">${isJa(P) ? 'Japonés' : 'Inglés'} · ${esc(K.levelLabel(P))} · ${Math.round(K.bandProgress(P) * 100)}%</span></div><div class="bar"><i style="width:${Math.round(K.bandProgress(P) * 100)}%"></i></div></div>`).join('')}</div></div>`;
};

// ---------- 9. Libro de sellos ----------
const gbar = (cur, goal) => { const p = Math.max(0, Math.min(1, cur / goal)); return `<div class="gbar"><i style="width:${Math.round(p * 100)}%"></i></div><div class="gnum">${Math.min(cur, goal).toLocaleString()} / ${goal.toLocaleString()}</div>`; };
const ACHP = { first: ['lessons', 1], l10: ['lessons', 10], l50: ['lessons', 50], w25: ['srs', 25], w100: ['srs', 100], w300: ['srs', 300], s10: ['speakHi', 10], s50: ['speakHi', 50], p5: ['perfect', 5], c50: ['cards', 50], c300: ['cards', 300], st3: ['streak', 3], st7: ['streak', 7], st30: ['streak', 30], h1: ['min', 60], h10: ['min', 600] };
const achCur = (P, k) => k === 'srs' ? Object.keys(P.srs || {}).length : k === 'streak' ? (P.streak || {}).n || 0 : k === 'min' ? Math.floor((P.stats.secs || 0) / 60) : P.stats[k] || 0;
const achMissing = (P) => K.ACH.filter(x => !P.ach[x.id]).map(x => { const g = ACHP[x.id]; return `<div><div class="gpage empty">${esc(x.k)}</div><div class="gcap muted">${esc(x.d)}</div>${g ? gbar(achCur(P, g[0]), g[1]) : ''}</div>`; }).join('');
const infMissing = (P) => { const n = K.node(P.lang, P.node); if (n.kind !== 'inf') return ''; const done = (n.n - 1) % 3, ui = K.infUnit(n.n), au = (P.aiUnits || []).find(u => u.n === ui); const toRank = 10 - ((ui - 1) % 10);
  return `<button data-gonode="${P.node}"><div class="gpage empty">極</div><div class="gcap">Maestría: ${esc(au ? au.t : 'unidad ' + ui)}</div>${gbar(done, 3)}</button><div><div class="gpage empty">極</div><div class="gcap muted">Maestría ${K.roman(K.infRank(n.n) + 1)}</div>${gbar(10 - toRank, 10)}</div>`; };
const missingGos = (P) => { const c = L(P); return c.units.map((u, ui) => ({ u, ui })).filter(x => !catDone(P, x.u.t)).map(x => { const open = unitNodes(P, x.ui)[0] <= P.node; return `<button ${open ? `data-gonode="${unitFirstOpen(P, x.ui)}"` : 'disabled'} style="${open ? '' : 'opacity:.45'}"><div class="gpage empty">${esc(unitKanji(x.u))}</div><div class="gcap ${open ? '' : 'muted'}">${esc(x.u.t)} · ★${unitStars(P, x.ui)}/9${open ? '<br><b>Ir a conseguirlo →</b>' : '<br>Aún cerrado'}</div>${gbar(unitStars(P, x.ui), 9)}</button>`; }).join(''); };
const renderBook = (P) => `<div class="page"><h2>Libro de sellos</h2><p class="muted" style="margin:-6px 0 0">Ganas un goshuin con 3 estrellas en las 3 lecciones de una categoría, al aprobar un examen o con un logro especial.</p>
  <div class="book">${P.stamps.map((s, i) => `<button data-stamp="${i}"><div class="gpage">${K.goshuinSVG(s, false)}</div><div class="gcap">${esc(s.t)}</div>${s.used ? '<div class="gused">Ofrecido</div>' : ''}</button>`).reverse().join('')}
</div>
  <h3 id="missing" style="margin-top:18px">${ic.torii} Goshuin por conseguir · ${LG(P).flag} ${esc(LG(P).name)}</h3><p class="muted small" style="margin-top:-4px">Toca uno para ir a la lección donde te faltan estrellas.</p>
  <div class="book">${infMissing(P)}${missingGos(P)}</div>
  <h3 style="margin-top:18px">${ic.trophy} Logros por conseguir</h3><div class="book">${achMissing(P)}</div></div>`;

// ---------- 10. Perfil ----------
const renderMe = (P) => {
  const st = K.state.settings; K.refreshEarn(P); const pend = st.requests.filter(r => r.id === P.id && r.st === 'p'); const weak = K.weakSounds(P);
  return `<div class="page"><div class="card row" style="gap:16px">${avatar(P).replace('class="av"', 'class="av" style="width:110px;height:110px"')}<div style="flex:1"><h2>${esc(P.name)}</h2><p class="muted" style="margin:4px 0 10px">${LG(P).flag} ${LG(P).name} · ${K.levelLabel(P).startsWith(LG(P).exam) ? '' : LG(P).exam + ' '}${esc(K.levelLabel(P))} · ${P.kid ? 'Modo niños' : 'Modo adultos'}</p>
    <label class="btn ghost" style="min-height:46px;font-size:16px">Subir foto<input type="file" accept="image/*" id="photo" hidden></label></div></div>
  ${P.kid ? `<div class="card"><div class="row" style="flex-wrap:nowrap;gap:14px">${mascot('capi', 'happy', 96)}<div><h3>Mi alcancía</h3><p style="margin:6px 0;font-size:22px;font-weight:800">${ic.coin.replace('<svg', '<svg width="26" height="26" style="vertical-align:-6px"')} ${P.coins} monedas = <span style="color:#27a362">${K.usd(P.coins)}</span></p><p class="small muted" style="margin:0">Cada moneda vale 1 centavo de dólar. Papá o mamá aprueban el pago.</p></div></div>
    ${planCard(P)}
    <details class="small" style="margin-top:8px"><summary><b>¿Cómo gano mi mesada?</b></summary><ul style="padding-left:18px;margin:6px 0">
      <li><b>Hasta $15:</b> cumple tu plan de hoy (minutos de práctica real, lecciones y repasos) 5 días de la semana.</li>
      <li><b>Hasta $20:</b> además, acierta 80% o más, pronuncia con 80 puntos o más, o termina unidades.</li>
      <li><b>Hasta $25:</b> practica tiempo extra de verdad, con buena precisión.</li>
      <li>Responder al azar o muy rápido no cuenta.</li></ul></details>
    ${pend.length ? `<p class="tip">Tienes una solicitud de ${K.usd(pend[0].coins)} esperando aprobación.</p>` : `<button class="btn gold wide" id="ask" ${P.coins < 100 ? 'disabled' : ''} style="margin-top:12px">Pedir mi mesada (${K.usd(P.coins)})</button>`}</div>` : `<div class="card">${planCard(P)}</div>`}
  ${weak.length ? `<div class="card"><h3 style="margin-bottom:8px">Sonidos para mejorar</h3>${weak.map(w => `<div class="tip" style="margin:6px 0"><b>/${esc(w.p)}/ · ${w.avg} puntos</b> ${esc(K.PH[w.p] || '')}</div>`).join('')}</div>` : ''}
  ${P.id === 'mario' ? `<div class="card" id="ptestc"><h3>Modo pruebas ${K.tester(P) ? 'activado' : 'apagado'}</h3><p class="small muted" style="margin:4px 0 10px">${K.tester(P) ? 'Todo abierto para probar y pulir: niveles del Camino, mapas secretos y personajes de la Fiesta, batallas de la Arena y escuela de ajedrez. Tu avance real no cambia.' : 'Juegas con las reglas normales de la familia.'}</p><button class="btn ${K.tester(P) ? 'ghost' : ''}" id="ptest">${K.tester(P) ? 'Apagar modo pruebas' : 'Activar modo pruebas'}</button></div>` : ''}
  <div class="card"><h3>${ic.lock} Mi clave secreta</h3><p class="small muted" style="margin:4px 0 10px">${P.pin ? 'Tu perfil tiene clave: nadie más puede entrar a tu entrenamiento. Funciona en cualquier aparato de la familia que esté sincronizado.' : 'Pon una clave de 4 números para que nadie más entre a tu entrenamiento. Podrás entrar desde cualquier aparato de la familia.'}</p>
    <div class="row"><button class="btn ${P.pin ? 'ghost' : ''}" id="setpin">${P.pin ? 'Cambiar clave' : 'Poner clave'}</button>${P.pin ? '<button class="btn ghost" id="delpin">Quitar clave</button>' : ''}</div><p class="small muted">Si la olvidas, papá o mamá pueden entrar con el PIN de padres.</p></div>
  <div class="card"><h3 style="margin-bottom:10px">Ajustes</h3><div class="grid2">
    <label class="field">Sonidos<select id="snd"><option value="1">Activados</option><option value="0" ${sfx.on ? '' : 'selected'}>Silencio</option></select></label>
    <label class="field">Música<select id="mus"><option value="1">Activada</option><option value="0" ${K.MUS && !K.MUS.on ? 'selected' : ''}>Apagada</option></select></label>
    <label class="field">Voz<select id="vc"><option value="auto">Natural (recomendada)</option><option value="device" ${st.voice === 'device' ? 'selected' : ''}>Del dispositivo</option></select></label>
    ${isJa(P) ? `<label class="field">${LG(P).rom}<select id="rj"><option value="1">Mostrar</option><option value="0" ${st.romaji === false ? 'selected' : ''}>Ocultar</option></select></label>` : ''}
  </div><div class="row" style="margin-top:14px"><button class="btn ghost" id="retest">Repetir examen de nivel</button><button class="btn ghost" id="who">Cambiar de jugador</button><button class="btn ghost" id="par">Panel de padres</button></div></div>
  <div class="card"><h3>Cómo aprendes aquí</h3><ul class="small" style="margin:8px 0 0;padding-left:18px">
    <li><b>Repetición espaciada:</b> cada palabra vuelve justo antes de que la olvides (1, 3, 7, 15… días).</li>
    <li><b>Primero reconocer, luego producir:</b> eliges, escuchas, luego escribes y hablas.</li>
    <li><b>Práctica intercalada:</b> se mezclan temas y repasos en cada lección.</li>
    <li><b>Pronunciación con modelo:</b> escuchas normal y en tortuga, y lees en voz alta.</li>
    <li><b>Niveles oficiales:</b> inglés por CEFR (Pre-A1 a C2) y japonés por JLPT (N5 a N1).</li>
    <li><b>Se adapta:</b> si aciertas mucho, menos ayudas y más palabras nuevas; si fallas, más repaso.</li></ul></div></div>`;
};
const bindMe = (P) => {
  $('#photo').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const url = await resizeImg(f, 256); P.photo = url; K.save(P.id); sfx.correct(); renderHome(); } catch (err) { K.toast('No se pudo leer la foto'); }
  };
  { const m = $('#mus'); if (m) m.onchange = (e) => { K.MUS && K.MUS.set(e.target.value === '1'); }; }
  $('#snd').onchange = (e) => { sfx.on = e.target.value === '1'; try { localStorage.setItem('kotodama_snd', sfx.on ? '1' : '0'); } catch (x) { } };
  $('#vc').onchange = (e) => { K.state.settings.voice = e.target.value; K.save('_settings'); K.speak(LG(P).hi, voiceOf(P)); };
  const rj = $('#rj'); if (rj) rj.onchange = (e) => { K.state.settings.romaji = e.target.value === '1'; K.save('_settings'); };
  $('#retest').onclick = () => confirmBox('¿Repetir el examen de nivel?', 'Tu progreso y tus sellos se conservan; solo se ajusta el punto de partida si subes de nivel.', 'Hacer examen', () => renderPlacementIntro(true));
  const setNew = () => askPin((a) => askPin(() => { P.pin = a; K.save(P.id); sfx.correct(); K.toast('¡Clave guardada!'); renderHome(); }, { title: 'Repite tu clave', sub: 'Escríbela otra vez para confirmar', ok: (b) => b === a }), { title: 'Nueva clave', sub: 'Elige 4 números que recuerdes', ok: () => true });
  { const pt = $('#ptest'); if (pt) pt.onclick = () => { sfx.tap(); K.setTester(!K.tester(P)); renderHome(); K.toast(K.tester(P) ? 'Modo pruebas activado: todo abierto' : 'Modo pruebas apagado'); }; }
  $('#setpin').onclick = () => P.pin ? askPin(setNew, { title: 'Clave actual', sub: 'Escribe tu clave actual', ok: (v) => v === P.pin || v === K.state.settings.pin }) : setNew();
  const dp = $('#delpin'); if (dp) dp.onclick = () => askPin(() => { P.pin = ''; K.save(P.id); K.toast('Clave quitada'); renderHome(); }, { title: 'Quitar clave', sub: 'Escribe tu clave actual', ok: (v) => v === P.pin || v === K.state.settings.pin });
  $('#who').onclick = renderWho; $('#par').onclick = () => askPin(renderParents);
  const ask = $('#ask'); if (ask) ask.onclick = () => {
    const st = K.state.settings;
    st.requests.push({ id: P.id, coins: P.coins, date: K.today(), st: 'p' }); K.save('_settings'); sfx.coin(); K.toast('¡Solicitud enviada a papá y mamá!'); renderHome();
  };
};
const resizeImg = (file, size) => new Promise((res, rej) => {
  const img = new Image(); const url = URL.createObjectURL(file);
  img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; const s = Math.min(img.width, img.height); const g = c.getContext('2d'); g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .82)); };
  img.onerror = rej; img.src = url;
});

// ---------- 11. Examen de nivel (inicial) ----------
const renderPlacementIntro = (again) => {
  const P = K.cur(); const off = !P.kid;
  app.innerHTML = `<div class="res">${mascot('koma', 'wow', 170)}<h2>¡Hola, ${esc(P.name)}!</h2>
    <p style="font-size:19px">Vamos a ver en qué nivel de <b>${LG(P).flag} ${LG(P).low}</b> estás con un examen corto. Las preguntas suben de dificultad hasta encontrar tu nivel ${LG(P).exam} (${esc(L(P).bands[0].label)} a ${esc(L(P).bands[Math.min(K.PLACE_MAX, L(P).bands.length - 1)].label)}). Los niveles más altos se ganan con lecciones.</p>
    <p class="muted small">Si no sabes una respuesta, toca “No lo sé”. No pasa nada.</p>
    ${P.placeRun ? `<button class="btn wide" id="cont">Continuar examen (pregunta ${P.placeRun.qn + 1})</button>` : ''}<button class="btn ${P.placeRun ? 'ghost ' : ''}wide" id="go">${P.placeRun ? 'Empezar de nuevo' : 'Empezar examen'}</button><button class="btn ghost wide" id="zero">Empezar desde el principio</button>${again ? '<button class="btn ghost wide" id="back">Volver</button>' : ''}</div>`;
  $('#go').onclick = () => { delete P.placeRun; runPlacement(P); };
  const cn = $('#cont'); if (cn) cn.onclick = () => runPlacement(P, P.placeRun);
  $('#zero').onclick = () => { if (!again) { P.placed = true; P.node = 0; K.save(P.id); } tab = 'path'; renderHome(); };
  const b = $('#back'); if (b) b.onclick = renderHome;
};
K.PLACE_MAX = 3; // el examen de nivel puede dar por aprobado hasta la 4.ª banda (B1 en inglés); lo demás se gana con lecciones
const runPlacement = (P, run) => {
  K.inLesson = true; const c = L(P); const all = K.catalog(P.lang).items;
  let b = P.kid ? 0 : (isJa(P) ? 0 : 1); let passedTo = b - 1; let qn = 0;
  const bandQs = (bi) => {
    const us = c.units.filter(u => u.b === bi); const ids = shuffle(us.flatMap(u => u.ids)).slice(0, 5); const ss = shuffle(us.flatMap(u => u.sids)).slice(0, 2);
    return ids.map(id => ({ it: all[id], t: all[id].ty === 'k' ? 'kmc' : bi >= 2 ? 'rev' : pick(['mc', 'rev']) })).concat(ss.map(id => ({ it: all[id], t: 'smc' }))).slice(0, 7);
  };
  let qs = bandQs(b), k = 0, right = 0;
  if (run && run.qs && run.qs.every(x => all[x.id])) { b = run.b; passedTo = run.passedTo; qn = run.qn; k = run.k; right = run.right; qs = run.qs.map(x => ({ it: all[x.id], t: x.t })); }
  // se guarda después de cada respuesta: si la app se cierra, el examen sigue donde iba (también en otro aparato)
  const keep = () => { P.placeRun = { b, passedTo, qn, k, right, qs: qs.map(x => ({ id: x.it.id, t: x.t })) }; K.save(P.id); };
  const step = () => {
    if (k > 0 || qn > 0) keep();
    if (k >= qs.length) {
      if (right >= Math.ceil(qs.length * .8)) { passedTo = b; b++; if (b >= Math.min(c.bands.length, K.PLACE_MAX + 1)) return done(); qs = bandQs(b); k = 0; right = 0; }
      else return done();
    }
    const ex = qs[k]; const it = ex.it; qn = Math.max(qn, 0);
    let opts, good, prompt;
    if (ex.t === 'kmc') { prompt = `¿Cómo se lee <b style="font-size:40px">${esc(it.tgt)}</b>?`; good = it.ro; opts = shuffle([it.ro, ...distract(P, it, 3, 'ro').map(x => x.ro)]); }
    else if (ex.t === 'rev') { prompt = `¿Cómo se dice <b>“${esc(it.es)}”</b>?`; good = it.tgt; opts = shuffle([it.tgt, ...distract(P, it, 3, 'tgt').map(x => x.tgt)]); }
    else { prompt = `¿Qué significa <b>${isJa(P) ? jpText(it) : esc(it.tgt)}</b>?`; good = it.es; opts = shuffle([it.es, ...distract(P, it, ex.t === 'smc' ? 2 : 3).map(x => x.es)]); }
    app.innerHTML = `<div class="les ${P.kid ? 'kid' : ''}"><div class="lbar"><span class="pill">Examen de nivel</span><div class="prog"><i style="width:${Math.min(100, qn * 4)}%"></i></div><span class="pill">${esc(c.bands[b].label)}</span></div>
      <div class="q">${qhead('koma', 'Examen de nivel', prompt)}<div class="opts" id="o" ${ex.t === 'smc' ? 'style="grid-template-columns:1fr"' : ''}>${opts.map(v => optBtn(v, esc(v))).join('')}</div>
      <button class="btn ghost wide" id="idk">No lo sé</button></div></div>`;
    if (!isJa(P) || ex.t !== 'kmc') setTimeout(() => { if (ex.t !== 'rev') say(P, it); }, 300);
    let ans = false;
    $$('.opt').forEach(o => o.onclick = () => { if (ans) return; ans = true; const ok = o.dataset.v === good; o.classList.add(ok ? 'ok' : 'bad'); ok ? sfx.correct() : sfx.wrong(); if (ok) right++; k++; qn++; setTimeout(step, 450); });
    $('#idk').onclick = () => { if (ans) return; ans = true; k++; qn++; step(); };
  };
  const done = () => {
    K.inLesson = false;
    const startBand = Math.min(passedTo + 1, c.bands.length - 1);
    const p = K.path(P.lang); let idx = p.findIndex(n => n.b === startBand); if (passedTo >= c.bands.length - 1) idx = p.length;
    const prevNode = P.node; P.node = Math.max(P.node, idx); P.placed = true; delete P.placeRun;
    // lo de niveles superados entra al repaso con intervalos largos
    if (passedTo >= 0) c.units.filter(u => u.b <= passedTo).forEach(u => u.ids.forEach(id => { if (!P.srs[id]) P.srs[id] = { n: 2, i: 10, e: 2.5, d: Date.now() + (3 + Math.random() * 25) * K.DAY, l: 0, s: Date.now() }; }));
    for (let i = prevNode; i < P.node; i++) P.stars[i] = P.stars[i] || 2;
    const label = passedTo >= 0 ? c.bands[passedTo].label : LG(P).start;
    P.level = label; const s = { k: '始', t: `Nivel inicial: ${label}`, d: `Examen de nivel: ${label}`, kind: 'exam', date: K.today(), sub: LG(P).sub };
    P.stamps.push(s); K.save(P.id);
    app.innerHTML = `<div class="res">${mascot('kitsu', 'happy', 150)}<h2>Tu nivel: ${esc(label)}</h2>
      <p style="font-size:18px">${passedTo >= 0 ? `Dominas lo básico de <b>${esc(label)}</b> (${LG(P).exam}). Empezarás en <b>${esc(c.bands[startBand].label)} · ${esc(c.bands[startBand].title)}</b>.` : `Empezaremos desde el principio, paso a paso.`}</p>
      <p class="muted small">Lo que ya sabes entrará a tus repasos para no olvidarlo.</p><button class="btn wide" id="cont">¡Vamos al camino!</button></div>`;
    sfx.fanfare(); K.petals(40);
    $('#cont').onclick = () => showGoshuin(s, true, () => { tab = 'path'; renderHome(); });
  };
  step();
};

// ---------- 12. Niveles infinitos con IA (si está disponible) ----------
const THEMES_EN = ['the airport', 'a job interview', 'cooking', 'the doctor', 'feelings', 'science', 'sports', 'movies', 'nature', 'money', 'school life', 'travel stories', 'technology', 'friendship', 'the city', 'music', 'history', 'the ocean', 'space', 'shopping'];
const THEMES_JA = ['駅で', 'レストラン', '病院', '会社', '旅行', '季節', '趣味', '天気', '買い物', '家族', 'ニュース', '温泉', '祭り', '電話', '自然', '料理'];
const genAIUnit = async (P) => {
  const n = K.node(P.lang, P.node), ui = K.infUnit(n.n), rk = K.infRank(n.n); if (P.aiUnits.some(u => u.n === ui)) return;
  const LV = isJp(P) ? ['JLPT N2', 'JLPT N1', 'beyond JLPT N1: near-native Japanese (keigo nuance, idioms, yojijukugo, literature, news)'] : P.lang === 'zh' ? ['HSK 5', 'HSK 6', 'beyond HSK 6: near-native Chinese (chengyu, formal writing, news, literature)'] : P.lang === 'en' ? ['CEFR C1', 'CEFR C2', 'beyond C2: near-native English (idioms, nuanced phrasal verbs, literary, academic and professional register, debate)'] : ['CEFR B2', 'CEFR C1', 'CEFR C2 near-native'];
  const lvl = LV[Math.min(rk - 1, LV.length - 1)] + (rk > LV.length ? ` (mastery rank ${rk}: rarer, more sophisticated words each time)` : ''); const theme = pick(isJp(P) ? THEMES_JA : THEMES_EN);
  const ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = `<div class="modal center">${mascot('kitsu', 'wow', 110)}<h3>Kitsu está creando una lección nueva…</h3><p class="muted small">Tema: ${esc(theme)}</p></div>`; document.body.appendChild(ov);
  try {
    const prompt = P.lang === 'zh'
      ? `Create a Mandarin Chinese (simplified characters) vocabulary lesson for a Spanish-speaking adult at ${lvl} level about "${theme}". Return JSON {"title": "short Spanish title", "words": [8 items {"tgt": word in simplified Chinese characters, "ro": pinyin with tone marks, "es": Spanish meaning}], "sentences": [3 items {"tgt": natural sentence in simplified Chinese, "ro": pinyin with tone marks and spaces between words, "es": Spanish translation}]}. Be accurate and natural.`
      : P.lang !== 'en' && P.lang !== 'ja' ? `Create a ${LG(P).en} vocabulary lesson for a Spanish-speaking adult at ${lvl} level about "${theme}". Return JSON {"title": "short Spanish title", "words": [8 items {"tgt": ${LG(P).en} word or collocation, "es": Spanish meaning}], "sentences": [3 items {"tgt": natural ${LG(P).en} sentence using one of the words, "es": Spanish translation}]}. Be accurate and natural.`
      : isJp(P)
      ? `Create a Japanese vocabulary lesson for a Spanish-speaking adult at ${lvl} level about "${theme}". Return JSON {"title": "short Spanish title", "words": [8 items {"tgt": kanji word, "kana": reading in hiragana, "ro": hepburn romaji, "es": Spanish meaning}], "sentences": [3 items {"tgt": natural Japanese sentence, "kana": full hiragana reading, "ro": romaji with spaces between words, "es": Spanish translation}]}. Words must be accurate and useful; no duplicates of basic N5 words.`
      : `Create an English vocabulary lesson for a Spanish-speaking adult at ${lvl} level about "${theme}". Return JSON {"title": "short Spanish title", "words": [8 items {"tgt": English word or collocation, "es": Spanish meaning}], "sentences": [3 items {"tgt": natural English sentence using one of the words, "es": Spanish translation}]}. Be accurate, advanced and natural.`;
    const v = await K.aiJson(prompt);
    const base = `${P.lang}:AI:${ui}`; const items = [];
    (v.words || []).slice(0, 10).forEach((w, i) => { if (w && w.tgt && w.es) items.push({ id: `${base}:w${i}`, ty: 'w', tgt: String(w.tgt), kana: w.kana ? String(w.kana) : undefined, ro: w.ro ? String(w.ro) : undefined, es: String(w.es), pic: '' }); });
    (v.sentences || []).slice(0, 4).forEach((w, i) => { if (w && w.tgt && w.es) items.push({ id: `${base}:s${i}`, ty: 's', tgt: String(w.tgt), kana: w.kana ? String(w.kana) : undefined, ro: w.ro ? String(w.ro) : undefined, es: String(w.es) }); });
    if (items.length >= 4) { P.aiUnits.push({ n: ui, rk, t: String(v.title || theme).slice(0, 40), items }); if (P.aiUnits.length > 40) P.aiUnits.shift(); K.save(P.id); }
  } catch (e) { if (e && e.code === 'not_granted') K.cap.sample = null; }
  ov.remove();
};

// ---------- 13. Panel de padres ----------
const askPin = (then, o = {}) => {
  const ov = document.createElement('div'); ov.className = 'ov'; let v = ''; const ok = o.ok || ((x) => x === K.state.settings.pin);
  ov.innerHTML = `<div class="modal center"><h3>${esc(o.title || 'Panel de padres')}</h3><p class="muted small">${esc(o.sub || 'Escribe el PIN (al inicio es 1234)')}</p><div id="pd" style="font-size:34px;letter-spacing:12px;min-height:46px">····</div>
    <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '✕', 0, '←'].map(d => `<button class="opt" data-d="${d}">${d}</button>`).join('')}</div></div>`;
  document.body.appendChild(ov);
  $$('[data-d]', ov).forEach(b => b.onclick = () => {
    const d = b.dataset.d; sfx.tap();
    if (d === '✕') return ov.remove(); if (d === '←') v = v.slice(0, -1); else v += d;
    $('#pd', ov).textContent = '•'.repeat(v.length).padEnd(4, '·');
    if (v.length >= 4) { if (ok(v)) { ov.remove(); then(v); } else { sfx.wrong(); $('.modal', ov).classList.add('shake'); setTimeout(() => { v = ''; $('#pd', ov).textContent = '····'; $('.modal', ov).classList.remove('shake'); }, 400); } }
  });
};
K.askPin = (then, o) => askPin(then, o);
const renderParents = () => {
  const st = K.state.settings; const all = K.order().map(id => K.state.profiles[id]); all.forEach(P => { K.rollDay(P); K.refreshEarn(P); });
  const g = K.ghCfg();
  app.innerHTML = `<div class="page" style="padding-bottom:30px"><div class="row"><button class="btn ghost" id="bk">← Volver</button><h2 style="flex:1">Panel de padres</h2></div>
  <div class="card"><h3 style="margin-bottom:10px">Esta semana</h3><div class="scroll"><table><tr><th>Jugador</th><th>Días plan</th><th>Min reales</th><th>Precisión</th><th>Pronunc.</th><th>Mesada</th></tr>
    ${all.map(P => { const w = K.weekEarn(P); const mins = K.weekDates(K.weekKey()).reduce((a, d) => a + ((P.days || {})[d] ? P.days[d].eff : 0), 0) / 60; return `<tr><td><b>${esc(P.name)}</b><br><span class="small muted">${isJa(P) ? 'JLPT' : 'CEFR'} ${esc(K.levelLabel(P))}</span></td><td>${w.planDays}/5</td><td>${Math.round(mins)}</td><td>${Math.round(w.acc * 100)}%</td><td>${w.spN ? Math.round(w.spAvg) : '—'}</td><td>${P.kid ? `<b>${K.usd(w.total)}</b><br><span class="small muted">saldo ${K.usd(P.coins)}</span>` : '—'}</td></tr>`; }).join('')}</table></div>
    <p class="small muted">“Min reales” cuenta solo el tiempo contestando con calma y precisión; lecciones al azar o a toda prisa no suman.</p></div>
  <div class="card"><h3 style="margin-bottom:10px">Cumpleaños y plan diario</h3><div class="grid2">
    ${all.filter(P => P.kid).map(P => `<label class="field">Cumpleaños de ${esc(P.name)} <span class="muted">(${K.age(P) || '?'} años)</span><input type="date" data-born="${P.id}" value="${esc((st.born || {})[P.id] || '')}"></label>`).join('')}</div>
    ${all.filter(P => P.kid).map(P => { const pl = K.plan(P); return `<p class="small" style="margin:8px 0 0"><b>${esc(P.name)}:</b> ${pl.min} min y ${pl.les} ${pl.les === 1 ? 'lección' : 'lecciones'} al día, más repasos pendientes. Meta para su edad: ${esc(pl.targetLabel)}${pl.behind ? ' (va atrás, así que el plan sube una lección)' : ''}.</p>`; }).join('')}
    <p class="small muted">Sesiones cortas todos los días funcionan mejor que sesiones largas de vez en cuando. Las metas por edad siguen los exámenes Cambridge para niños: Pre-A1 Starters, A1 Movers y A2 Flyers.</p></div>
  <div class="card"><h3 style="margin-bottom:10px">Solicitudes de mesada</h3>${st.requests.map((r, i) => [r, i]).filter(([r]) => r.st === 'p').map(([r, i]) => { const P = K.state.profiles[r.id]; const pay = Math.min(r.coins, P.coins); return `<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid #eadfce"><div><b>${esc(P.name)}</b> pide ${K.usd(r.coins)} <span class="small muted">(${esc(r.date)})</span></div><div class="row"><button class="btn" data-ok="${i}" style="min-height:44px">Pagar ${K.usd(pay)}</button><button class="btn red" data-no="${i}" style="min-height:44px">Rechazar</button></div></div>`; }).join('') || '<p class="muted small">No hay solicitudes.</p>'}
    ${st.ledger.length ? `<details style="margin-top:10px"><summary class="small">Historial de pagos</summary><table>${st.ledger.slice(-20).reverse().map(l => `<tr><td>${esc(l.date)}</td><td>${esc(K.state.profiles[l.id].name)}</td><td>${K.usd(l.coins)}</td></tr>`).join('')}</table></details>` : ''}
    <p class="small muted">Reglas: hasta $15 por cumplir el plan 5 días, hasta $20 con calidad (80% de aciertos, 80 de pronunciación o unidades terminadas) y hasta $25 con tiempo extra efectivo. Un día sin plan cumplido vale máximo $1.50.</p></div>
  <div class="card"><h3 style="margin-bottom:10px">Pronunciación profesional (Azure)</h3>
    <p class="small muted">${K.inArtifact() ? 'Disponible en la versión instalada desde GitHub; aquí dentro de claude.ai el micrófono está bloqueado.' : K.azureReady() ? 'Activa: califica cada sonido, la fluidez y la entonación.' : 'Pega la clave y la región de tu recurso Speech de Azure.'}</p>
    <div class="grid2"><label class="field">Clave<input id="azk" type="password" autocomplete="off" value="${esc(st.azKey || '')}"></label><label class="field">Región<input id="azr" value="${esc(st.azRegion || 'japaneast')}"></label></div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="azt">Probar micrófono</button><span class="small" id="azo"></span></div></div>
  <div class="card"><h3 style="margin-bottom:10px">📡 Peleas en vivo (relevo)</h3>
    <p class="small muted">Opcional. Sin esto, las peleas en vivo funcionan en el mismo Wi‑Fi. Con el relevo gratis de Metered también funcionan con datos o desde otra casa. Copia el «Username» y el «Password» de tu credencial TURN de Metered. Se pasan solos a los demás aparatos.</p>
    <div class="grid2"><label class="field">Usuario TURN<input id="tua" autocomplete="off" value="${esc(st.turnUser || '')}"></label><label class="field">Contraseña TURN<input id="tuk" type="password" autocomplete="off" value="${esc(st.turnPass || '')}"></label></div>
    <p class="small" id="tuo">${st.turnUser && st.turnPass ? '✅ Relevo guardado.' : ''}</p></div>
  <div class="card"><h3 style="margin-bottom:10px">Conversaciones con Claude</h3>
    <p class="small muted">${K.inArtifact() ? 'Dentro de claude.ai las conversaciones ya usan a Claude.' : st.anKey ? 'Activas: Claude conversa a su nivel y corrige cada frase.' : 'Sin clave, las conversaciones siguen un guion. Crea una clave en console.anthropic.com y pégala aquí.'}</p>
    <label class="field">Clave de Anthropic<input id="ank" type="password" autocomplete="off" placeholder="sk-ant-…" value="${esc(st.anKey || '')}"></label></div>
  <div class="card"><h3 style="margin-bottom:10px">Monedas, meta y PIN</h3><div class="grid2">
    <label class="field">Meta diaria de XP<input id="gx" type="number" min="10" step="10" value="${st.goalXP}"></label>
    <label class="field">Nuevo PIN (4 dígitos)<input id="pin" inputmode="numeric" maxlength="4" placeholder="••••"></label></div>
    <button class="btn" id="sv" style="margin-top:12px">Guardar</button></div>
  <div class="card"><h3 style="margin-bottom:10px">Jugar sin internet</h3>
    <p class="small muted" id="offst">${K.offline && K.offline.label ? K.offline.label() : ''}</p>
    <p class="small muted" style="margin-top:6px">Agrega Kotodama a la pantalla de inicio (Compartir, «Agregar a inicio») y ábrela una vez con wifi. Sin internet funcionan las lecciones, la Arena, la Fiesta en un solo aparato y los juegos de mesa. Necesitan internet: salas en vivo entre aparatos, sincronizar avance y conversaciones con Claude (sin internet siguen un guion).</p>
    <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="offgo">Revisar ahora</button><button class="btn ghost" id="updgo">Actualizar Kotodama ahora</button><span class="small muted" id="updst">Versión ${K.VER || '?'}</span></div></div>
  <div class="card"><h3 style="margin-bottom:10px">Sincronizar dispositivos <span class="small muted">· versión ${K.VER}</span></h3>
    ${K.cap.db ? '<p class="small muted">Aquí en claude.ai se sincroniza solo con tu sesión.</p>' : `<p class="small muted">Pega el token de GitHub y el repositorio de datos en cada iPad y iPhone (se guarda solo en este dispositivo).</p>
    <div class="grid2"><label class="field">Repositorio<input id="ghr" placeholder="bregmar/Kotodam-datos" value="${esc(g.repo || '')}"></label><label class="field">Token<input id="ght" type="password" autocomplete="off" value="${esc(g.token || '')}"></label></div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="ghs">Guardar y sincronizar</button><span class="small" id="gho">${K.ghReady() ? (K.syncErr ? K.syncWhy(K.syncErr) : K.syncOk ? '✅ Sincronizado a las ' + new Date(K.syncOk).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '') : ''}</span><button class="btn ghost" id="usel" style="margin-top:8px">🔗 Pegar código de enlace de otro aparato</button></div>
    ${K.ghReady() || st.azKey || st.anKey ? `<div style="margin-top:12px;padding-top:12px;border-top:2px dashed #eadfce"><b>📲 Enlazar otro iPad o iPhone</b><p class="small muted" style="margin:4px 0 8px">Crea un código y mándalo por AirDrop o Mensajes a tu otro aparato. Allí, en «¿Quién va a jugar hoy?», toca «Enlazar este aparato», pega el código y escribe el PIN de padres. Así no hay que copiar el token.</p><button class="btn ghost" id="mkl">Crear código de enlace</button></div>` : ''}`}
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="cp">Copiar respaldo</button><button class="btn ghost" id="ld">Pegar respaldo</button></div><textarea id="ta" style="width:100%;height:90px;margin-top:10px;display:none;border-radius:12px;border:2px solid #eadfce;padding:8px"></textarea></div>
  <div class="card"><h3 style="margin-bottom:10px">Reiniciar a un jugador</h3><div class="row">${all.map(P => `<button class="btn ghost" data-reset="${P.id}">${esc(P.name)}</button>`).join('')}</div></div></div>`;
  $('#bk').onclick = () => (K.cur() ? (tab = 'me', renderHome()) : renderWho());
  $('#updgo').onclick = () => { const u = $('#updst'); u.textContent = 'Buscando…'; fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => { u.textContent = `Esta: ${K.VER ? K.verName(K.VER) : '?'} · publicada: ${K.verName(j.v)}. Actualizando…`; setTimeout(() => K.forceUpdate(j.v), 600); }).catch(() => { u.textContent = 'Sin internet: no se puede actualizar ahora.'; }); };
  { const o = $('#offst'), upd = () => { if (!document.body.contains(o)) return window.removeEventListener('k-offline', upd); o.textContent = K.offline.label(); }; if (o && K.offline) { window.addEventListener('k-offline', upd); $('#offgo').onclick = () => { localStorage.kOffVer = ''; K.offline.sync(); upd(); }; } }
  $$('[data-born]').forEach(i => i.onchange = () => { st.born = st.born || {}; st.born[i.dataset.born] = /^\d{4}-\d{2}-\d{2}$/.test(i.value) ? i.value : ''; K.save('_settings'); renderParents(); });
  $$('[data-ok]').forEach(b => b.onclick = () => { const r = st.requests[+b.dataset.ok]; const P = K.state.profiles[r.id]; K.refreshEarn(P); const pay = Math.min(r.coins, P.coins); P.paid = (P.paid || 0) + pay; K.refreshEarn(P); r.st = 'a'; st.ledger.push({ id: P.id, coins: pay, date: K.today() }); K.save(P.id); K.save('_settings'); sfx.coin(); renderParents(); });
  $$('[data-no]').forEach(b => b.onclick = () => { st.requests[+b.dataset.no].st = 'r'; K.save('_settings'); renderParents(); });
  $('#sv').onclick = () => { st.goalXP = Math.max(10, +$('#gx').value || 50); const p = $('#pin').value.trim(); if (/^\d{4}$/.test(p)) st.pin = p; K.save('_settings'); sfx.correct(); K.toast('Guardado'); };
  const saveAz = () => { st.azKey = $('#azk').value.trim(); st.azRegion = $('#azr').value.trim().toLowerCase(); K.save('_settings'); };
  $('#ank').onchange = () => { st.anKey = $('#ank').value.trim(); K.save('_settings'); renderParents(); };
  $('#azk').onchange = saveAz; $('#azr').onchange = saveAz;
  const saveTu = () => { st.turnUser = $('#tua').value.trim(); st.turnPass = $('#tuk').value.trim(); K.save('_settings'); const o = $('#tuo'); if (o) o.textContent = st.turnUser && st.turnPass ? '✅ Relevo guardado.' : ''; };
  $('#tua').onchange = saveTu; $('#tuk').onchange = saveTu;
  $('#azt').onclick = async () => { saveAz(); const o = $('#azo'); if (!K.azureReady()) { o.textContent = K.inArtifact() ? 'Solo en la versión instalada.' : 'Falta la clave.'; return; } o.textContent = 'Di: “Hello, my name is Mario”…'; try { const r = await K.assess('en-US', 'Hello, my name is Mario'); o.textContent = `Funciona: ${r.score} puntos (escuché “${r.heard}”)`; } catch (e) { o.textContent = 'No funcionó: ' + (e.code === 'not-allowed' ? 'permite el micrófono' : (e.msg || e.code || 'revisa clave y región')); } };
  const ghs = $('#ghs'); if (ghs) ghs.onclick = async () => { K.ghSet({ repo: $('#ghr').value.trim(), token: $('#ght').value.trim() }); const o = $('#gho'); o.textContent = 'Sincronizando…'; if (!K.ghReady()) { o.textContent = '❌ Falta el token de GitHub.'; return; } try { const r0 = await fetch(`https://api.github.com/repos/${K.ghCfg().repo}`, { headers: { Authorization: 'Bearer ' + K.ghCfg().token, Accept: 'application/vnd.github+json' }, cache: 'no-store' }); if (!r0.ok) throw { code: r0.status }; $('#ghr').value = K.ghCfg().repo; await K.ghPull(); for (const id of K.order()) K.save(id); K.save('_settings'); clearTimeout(K._st); await K.push(); if (K.syncErr) throw { code: K.syncErr }; o.textContent = '✅ Listo, sincronizado. Ya se ve en los demás aparatos enlazados.'; K.ghStart(); } catch (e) { o.textContent = K.syncWhy(e.code); } };
  const ul = $('#usel'); if (ul) ul.onclick = () => linkDevice('');
  const mk = $('#mkl'); if (mk) mk.onclick = async () => { try { const code = await K.linkCode(st.pin); const ta = $('#ta'); ta.style.display = 'block'; ta.value = code; if (navigator.share) { try { await navigator.share({ text: code }); return; } catch (e) { } } try { await navigator.clipboard.writeText(code); K.toast('Código copiado'); } catch (e) { ta.select(); K.toast('Selecciona y copia el código'); } } catch (e) { K.toast('No se pudo crear el código'); } };
  $('#cp').onclick = async () => { const t = JSON.stringify(K.state); const ta = $('#ta'); ta.style.display = 'block'; ta.value = t; try { await navigator.clipboard.writeText(t); K.toast('Respaldo copiado'); } catch (e) { ta.select(); K.toast('Selecciona y copia el texto'); } };
  $('#ld').onclick = () => { const ta = $('#ta'); if (ta.style.display !== 'block') { ta.style.display = 'block'; ta.value = ''; ta.placeholder = 'Pega aquí el respaldo y vuelve a tocar “Pegar respaldo”'; return; } try { const o = JSON.parse(ta.value); if (!o.profiles) throw 0; const now = Date.now(); for (const id of K.order()) if (o.profiles[id]) { K.state.profiles[id] = Object.assign(K.blankProfile(id), o.profiles[id], { t: now }); K.save(id); } if (o.settings) { K.state.settings = Object.assign(K.defaultSettings(), o.settings); K.save('_settings'); } K.toast('Respaldo cargado'); renderParents(); } catch (e) { K.toast('El texto no es un respaldo válido'); } };
  $$('[data-reset]').forEach(b => b.onclick = () => { const P = K.state.profiles[b.dataset.reset]; confirmBox(`¿Reiniciar a ${P.name}?`, 'Se borra su progreso, monedas y sellos. No se puede deshacer.', 'Reiniciar', () => { const fresh = Object.assign(K.blankProfile(P.id), { photo: P.photo }); K.state.profiles[P.id] = fresh; K.save(P.id); renderParents(); }); });
};
// enlazar este aparato con el código que se creó en otro
const linkDevice = (code) => {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="modal"><h3>🔗 Enlazar este aparato</h3><p class="small muted">En un aparato que ya sincroniza, abre Panel de padres → Sincronizar → «Crear código de enlace» y mándalo aquí (AirDrop o Mensajes). Pega el código y escribe el PIN de padres.</p>
    <textarea id="lc" style="width:100%;height:80px;border-radius:12px;border:2px solid #eadfce;padding:8px" placeholder="KTD1.…">${esc(code || '')}</textarea>
    <label class="field">PIN de padres<input id="lp" inputmode="numeric" maxlength="4" type="password" placeholder="••••"></label>
    <p class="small" id="lo"></p><div class="grid2"><button class="btn ghost" id="lx">Cancelar</button><button class="btn" id="ly">Enlazar</button></div>
    <p class="small muted" style="margin-top:8px">¿Es el primer aparato? Entra a Panel de padres → Sincronizar y pega el repositorio y el token de GitHub una sola vez.</p></div>`;
  document.body.appendChild(ov);
  $('#lx', ov).onclick = () => ov.remove();
  $('#ly', ov).onclick = async () => { const o = $('#lo', ov); o.textContent = 'Enlazando…';
    try { const lk = await K.useLinkCode($('#lc', ov).value, $('#lp', ov).value.trim()); if (lk.r && lk.k) { await K.ghPull(); await K.push(); K.ghStart(); } ov.remove(); sfx.correct(); K.toast(lk.r ? '¡Listo! Este aparato ya comparte el progreso y la voz' : '¡Listo! Este aparato ya tiene la voz natural y las claves'); renderWho(); }
    catch (e) { o.textContent = e.code === 'pin' ? 'El PIN no coincide con el código.' : e.code === 'format' ? 'Eso no parece un código de enlace (empieza con KTD1.).' : 'No se pudo conectar: ' + (e.code || 'revisa internet'); } };
};
const confirmBox = (title, text, yes, fn) => {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="modal center">${mascot('oka', 'sad', 90)}<h3>${esc(title)}</h3><p class="muted">${esc(text)}</p><div class="grid2"><button class="btn ghost" id="n">Cancelar</button><button class="btn red" id="y">${esc(yes)}</button></div></div>`;
  document.body.appendChild(ov); $('#n', ov).onclick = () => ov.remove(); $('#y', ov).onclick = () => { ov.remove(); fn(); };
};

// ---------- arranque ----------
K.load();
try { sfx.on = localStorage.getItem('kotodama_snd') !== '0'; } catch (e) { }
document.addEventListener('pointerdown', () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(); a.close(); } catch (e) { } }, { once: true });
// versión que de verdad se cargó: sw.js la escribe en index.html (<meta name="kv">). 0 = no se sabe (primera vez o sin sw.js nuevo).
K.VER = +((document.querySelector('meta[name=kv]') || {}).content) || 0;
// Nombre visible: la v404 (primera versión conjunta con Codex) es la 2.0 y cada publicación suma 0.1 en la enumeración (2.1, 2.2… 2.10). El número interno sigue para la caché.
K.verName = (v) => { v = +v || 0; return v >= 404 ? '2.' + (v - 404) : String(v || ''); };
for (const id of Object.keys(K.state.profiles || {})) if (K.applyResets(K.state.profiles[id])) { K.state.profiles[id].t = Date.now(); K.save(id); }
K.state.current = '';
renderWho();
K.loadCaps().then(() => { if ($('.who')) renderWho(); });
if (K.ghReady && K.ghReady()) K.ghStart();
// enlace por dirección (#enlace=KTD1...)
if (/#enlace=/.test(location.hash)) { const code = decodeURIComponent(location.hash.split('#enlace=')[1]); history.replaceState(null, '', location.pathname); setTimeout(() => linkDevice(code), 400); }
// actualizaciones: solo se recarga en un menú (selección de jugador o Inicio), nunca a mitad de un juego o lección
// no recargar si alguien acaba de tocar o pulsar el control (Mario: «A no avanza» en la portada: la versión nueva recargaba la app justo después de su A y volvía a la portada)
K._lastIn = 0; ['pointerdown', 'keydown'].forEach(t => addEventListener(t, (e) => { if (e.isTrusted) K._lastIn = Date.now(); }, true));
K.safeToReload = () => Date.now() - (K._lastIn || 0) > 20000 && !K.inLesson && !document.body.classList.contains('pz-on') && !document.querySelector('#fzov,#fzctl,.ar-ov,.modal,.ov') && !!document.querySelector('.who,.ti-hubwrap');
// Revisa al abrir, al volver a la app y cada 3 min. Si hay versión nueva: se recarga sola en un menú; en un juego sale un aviso
// pequeño con «Actualizar» (la Fiesta sigue desde el inicio del turno con «Continuar»). Máximo 3 intentos por versión (separados 1 min) para no quedar en un ciclo.
K.updTry = (v) => { try { const t = JSON.parse(localStorage.kUpdTry || '{}'); return t.v === v ? t : { v, n: 0, t: 0 }; } catch (_) { return { v, n: 0, t: 0 }; } };
K.forceUpdate = async (v, auto) => {
  try { if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.filter(k => !/^kotodama-(media|fonts)$/.test(k)).map(k => caches.delete(k))); } } catch (_) { }
  try { // espera (máx. 8 s) a que el sw.js nuevo quede activo
    const g = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (g) { await g.update().catch(() => { }); const w = g.installing || g.waiting; if (w) await new Promise(res => { const tm = setTimeout(res, 8000); w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') { clearTimeout(tm); res(); } }); }); }
  } catch (_) { }
  if (auto && !K.safeToReload()) { K._upd = 0; return; } /* mientras esperaba, alguien empezó a jugar: se intenta en la próxima revisión */
  try { const t = K.updTry(v || 0); t.n++; t.t = Date.now(); localStorage.kUpdTry = JSON.stringify(t); if (v) localStorage.kVer = v; } catch (_) { }
  location.reload();
};
K.updPill = (v) => {
  let e = document.getElementById('kupd'); if (!v) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement('div'); e.id = 'kupd'; document.body.appendChild(e); }
  e.style.cssText = 'position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:10px;padding:7px 8px 7px 16px;border-radius:999px;background:rgba(22,18,34,.88);border:2px solid #e8c25a;box-shadow:0 6px 20px rgba(0,0,0,.35);color:#fff6dc;font:700 14px/1.2 inherit;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)';
  e.innerHTML = `<span>Versión nueva lista</span><button style="border:0;border-radius:999px;padding:7px 14px;background:linear-gradient(#ffe08a,#e0a92e);color:#3a2408;font:800 14px inherit;cursor:pointer">Actualizar</button><button aria-label="Cerrar" style="border:0;background:none;color:#fff6dc;font:700 18px inherit;padding:2px 6px;cursor:pointer">×</button>`;
  const [ok, no] = e.querySelectorAll('button');
  ok.onclick = () => { K.sfx && K.sfx.select && K.sfx.select(); e.querySelector('span').textContent = 'Actualizando…'; K.forceUpdate(v); };
  no.onclick = () => { e.remove(); K._pillOff = v; };
  clearTimeout(K._pillT); K._pillT = setTimeout(() => { const x = document.getElementById('kupd'); if (x) x.remove(); }, 15000);
};
K.checkUpdate = () => { if (location.protocol !== 'https:' || K.inArtifact() || K._chk) return; K._chk = 1;
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => { const v = +j.v || 0; if (!v) return;
    if (!K.VER) { // sin <meta kv>: primera vez (sin sw.js todavía) o sw.js viejo. Primera vez = archivos recién bajados.
      if (!(navigator.serviceWorker && navigator.serviceWorker.controller)) { K.VER = v; return; }
      if (localStorage.kVer == v) return; }
    else if (v <= K.VER) { K._upd = 0; K.updPill(0); return; }
    const t = K.updTry(v); if (t.n >= 3 || Date.now() - t.t < 60e3) return;
    if (K._upd === v) return; K._upd = v;
    const go = () => { if (K._upd !== v) return; if (K.safeToReload()) return K.forceUpdate(v, 1);
      if (K._pillOff !== v && Date.now() - (K._pillAt || 0) > 3 * 60e3) { K._pillAt = Date.now(); K.updPill(v); } setTimeout(go, 4000); };
    go(); }).catch(() => { }).then(() => { K._chk = 0; }); };
K.checkUpdate(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') K.checkUpdate(); });
setInterval(() => { if (document.visibilityState === 'visible') K.checkUpdate(); }, 3 * 60e3);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.host)) { navigator.serviceWorker.register('sw.js').catch(() => { }); }
}
