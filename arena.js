// Kotodama Arena: colección, evolución con goshuin, dojo y batallas por turnos
(function () {
const A = window.ARENA, { $, $$, esc, sfx } = K;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const app = () => $('#app');
const TY = A.TYPES;
// íconos dibujados (arena-data.js): nunca emojis en pantalla; los datos guardan lo mismo de siempre
const ic = (n, c) => window.KICO ? KICO.svg(n, c) : '';
const tyBadge = (t) => t === 'neutro' ? `<span class="ar-ty" style="--c:#d9a400">${ic('brillo')} Secreta</span>` : `<span class="ar-ty" style="--c:${TY[t].c}">${ic(t)} ${TY[t].n}</span>`;
const stars = (f) => (f = Math.max(0, Math.min(5, f | 0)), f === 5) ? '<span class="ar-leg">LEGENDARIO</span>' : '★'.repeat(f + 1) + '<span style="opacity:.25">' + '★'.repeat(4 - f) + '</span>';
const nameOf = (c) => c.nick || A.sp(c.sp).forms[c.f];
const imgTag = (c, cls = '') => { const src = A.img(c); return `<div class="ar-pic ${c.f === 5 ? 'leg' : ''} ${cls}" style="--c:${TY[A.sp(c.sp).t].c}"><img src="${src}" alt="" loading="lazy">${c.f === 5 ? `<i class="shine" style="-webkit-mask-image:url(${src});mask-image:url(${src})"></i>` : ''}</div>`; };
const SPECIAL = { exam: 's_exam', talk: 's_talk', ach: 's_ach' };
const SEASON = 50;
const dexOf = (P) => { const a = A.st(P), d = Object.assign({}, a.dex || {}); Object.values(a.coll).forEach(c => { d[c.sp] = Math.max(d[c.sp] ?? -1, c.f); }); return d; };
const dexNo = (sp) => String(A.SPECIES.findIndex(s => s.id === sp) + 1).padStart(3, '0');
// frases originales del anunciador (en inglés, con subtítulo en español para aprender)
const CALLS = { start: ['Kotodama Arena! Ready... go!', '¡Arena Kotodama! ¿Listos? ¡Ya!'], super: ['Super effective!', '¡Súper eficaz!'], crit: ['Critical hit!', '¡Golpe crítico!'], max: ['Maximum damage!', '¡Daño máximo!'],
  combo: ['Triple combo!', '¡Combo triple!'], miss: ['So close!', '¡Casi!'], ko: ['Knockout!', '¡Fuera de combate!'], ready: ['Final strike ready!', '¡Golpe final listo!'], fin: ['Kotodama finish!', '¡Golpe final Kotodama!'],
  win: ['Victory!', '¡Victoria!'], perfect: ['Perfect victory!', '¡Victoria perfecta!'], lose: ['Good fight! Train and come back!', '¡Buena pelea! Entrena y vuelve'] };
const call = (k) => { const [en, es] = CALLS[k]; K.announce && K.announce(en); const host = $('.ar-bt'); if (!host) return; $$('.ar-call', host).forEach(x => x.remove()); const e = document.createElement('div'); e.className = 'ar-call c-' + k; e.innerHTML = `<b>${esc(en.toUpperCase())}</b><small>${esc(es)}</small>`; host.appendChild(e); if (K.noise && K.sfx.on) K.noise(0, .25, .35, 200); setTimeout(() => e.remove(), 1800); };
// cut-in tipo anime para técnicas especiales
const cutIn = (m, mv, si) => new Promise(res => {
  const host = $('.ar-bt'); if (!host) return res(); const col = mv.t === 'neutro' ? '#ffd45a' : TY[mv.t].c;
  const e = document.createElement('div'); e.className = 'ar-cut' + (si ? ' foe' : ''); e.style.setProperty('--c', col);
  e.innerHTML = `<div class="ar-cutb"><i class="ln"></i><img src="${A.face(m.c, 'atk')}" onerror="this.onerror=null;this.src='${A.img(m.c)}'" alt=""><div class="ar-cutt"><small>${esc(m.name)}</small><b>${esc(mv.n)}</b></div></div>`;
  host.appendChild(e); if (K.tone && K.sfx.on) { K.tone(220, 0, .5, 'sawtooth', .05, 1400); K.noise(0, .45, .22, 2600); }
  setTimeout(() => e.classList.add('out'), 1000); setTimeout(() => { e.remove(); res(); }, 1300);
});
const faceIn = (i, m, e, ms = 1500) => {
  const host = $('.ar-bt'); if (!host || !m || !m.c) return; const old = host.querySelector('.ar-face.s' + i); if (old) old.remove();
  const col = TY[A.sp(m.c.sp).t].c, f = document.createElement('div'); f.className = `ar-face s${i} ${e}`; f.style.setProperty('--c', col);
  f.innerHTML = `<img src="${A.face(m.c, e)}" alt="">`; const im = f.querySelector('img'); im.onerror = () => f.remove();
  const slot = host.querySelector('#pl' + i + ' .ar-owner');
  (slot || host).appendChild(f); setTimeout(() => f.classList.add('out'), ms); setTimeout(() => f.remove(), ms + 400);
};
const kdxHTML = (P) => {
  const d = dexOf(P), got = Object.keys(d).length, forms = Object.values(d).reduce((x, y) => x + y + 1, 0);
  const rows = A.SPECIES.map((s) => { const f = d[s.id], has = f !== undefined;
    return `<div class="kdx-row ${has ? '' : 'unk'}" style="--c:${TY[s.t].c}"><div class="kdx-h"><b>#${dexNo(s.id)}</b> ${has ? esc(s.forms[0]) + ' ' + tyBadge(s.t) : '???'}</div>
      <div class="kdx-forms">${s.forms.map((n, i) => { const ok = has && i <= f; return `<div class="kdx-f ${ok ? '' : 'lock'}" ${ok ? `data-sp="${s.id}" data-f="${i}"` : ''}>${ok ? imgTag({ sp: s.id, f: i }) : `<div class="ar-pic"><img src="${A.imgOf(s.id, i)}" class="sil" alt="" loading="lazy"></div>`}<small>${ok ? esc(n) : i === 5 ? 'Legendaria' : 'Forma ' + (i + 1)}</small></div>`; }).join('')}</div>
      <p class="small muted" style="margin:6px 0 0">${has ? esc(s.passive[0]) + ': ' + esc(s.passive[1]) : typeof s.zone === 'number' || typeof s.unit === 'number' ? 'Se descubre practicando: 1 criatura nueva cada ' + A.LPC + ' lecciones bien hechas' : s.tower ? 'Guardián: se gana al superar el piso ' + s.tower + ' de la Torre del Desafío' : 'Compañero inicial: se desbloquea ganando batallas (5 y 15 victorias)'}</p></div>`; }).join('');
  const soon = Array.from({ length: SEASON - A.SPECIES.length }, (_, k) => `<div class="kdx-soon">#${String(A.SPECIES.length + k + 1).padStart(3, '0')}<b>?</b></div>`).join('');
  return `<p class="muted">Temporada 1 · <b>${got}</b> de ${SEASON} criaturas · <b>${forms}</b> formas descubiertas</p>${rows}<h3 class="ar-h">Llegan con los países del Camino</h3><div class="kdx-soons">${soon}</div>`;
};
// ---------- girar criaturas con el dedo (vuelta en 3D de la imagen) ----------
const spinState = new WeakMap();
const spinSet = (pic, deg) => { if (pic._fig) { pic._fig.setRot(deg); return; } const img = pic.querySelector('img'); if (!img) return; const r = ((deg % 360) + 360) % 360; const back = r > 90 && r < 270;
  img.style.transform = `perspective(900px) rotateY(${deg}deg)`; img.style.filter = back ? 'brightness(.82) saturate(1.1)' : ''; const sh = pic.querySelector('.shine'); if (sh) sh.style.transform = img.style.transform; };
const spinAnim = (pic, from, to, ms) => new Promise(res => { const t0 = performance.now(); const st = spinState.get(pic) || {}; st.anim = true; spinState.set(pic, st);
  const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); st.deg = from + (to - from) * e; spinSet(pic, st.deg); if (k < 1 && st.anim) requestAnimationFrame(step); else { st.anim = false; res(); } }; requestAnimationFrame(step); });
K.spinIntro = (root) => { $$('.ar-pic.spin', root).forEach(async pic => { spinSet(pic, 0); const f = K.figure3D ? await K.figure3D(pic).catch(() => null) : null; if (f) pic._fig = f; setTimeout(() => spinAnim(pic, 0, 720, 1800), 250); }); };
if (!window.__spinBound) { window.__spinBound = true;
  document.addEventListener('pointerdown', (e) => { const pic = e.target.closest && e.target.closest('.ar-pic.spin'); if (!pic) return;
    const st = spinState.get(pic) || { deg: 0 }; st.anim = false; spinState.set(pic, st); let x0 = e.clientX, last = e.clientX, lt = performance.now(), v = 0; pic.setPointerCapture && pic.setPointerCapture(e.pointerId); e.preventDefault();
    const mv = (ev) => { const dx = ev.clientX - last, now = performance.now(); v = dx / Math.max(1, now - lt); last = ev.clientX; lt = now; st.deg += dx * .9; spinSet(pic, st.deg); };
    const up = () => { pic.removeEventListener('pointermove', mv); pic.removeEventListener('pointerup', up); pic.removeEventListener('pointercancel', up);
      const fling = Math.max(-1500, Math.min(1500, v * 600)); const target = Math.round((st.deg + fling) / 360) * 360; spinAnim(pic, st.deg, target, 900 + Math.abs(fling)); };
    pic.addEventListener('pointermove', mv); pic.addEventListener('pointerup', up); pic.addEventListener('pointercancel', up); });
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('.kdx-f[data-sp]'); if (!t || t.classList.contains('lock')) return;
    const c = { sp: t.dataset.sp, f: +t.dataset.f }, sp = A.sp(c.sp); if (!sp) return;
    const ov = overlay(`<div class="ar-rev"><div class="raysW"><div class="rays" style="--c:${TY[sp.t].c}"></div></div>${imgTag(c, 'big spin')}<h2>${esc(sp.forms[c.f])}</h2><p>${tyBadge(sp.t)} ${A.FORM_NAMES[c.f]}</p><p class="small muted">↔ Desliza el dedo para girarla</p><button class="btn" id="ok">Cerrar</button></div>`, 'dark');
    K.spinIntro(ov); $('#ok', ov).onclick = () => ov.remove(); });
}
const kotodex = (P, onBack) => {
  const ov = overlay(`<div class="ar-sheet kdx"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">📕 Kotodex</h2></div>${kdxHTML(P)}</div>`, 'sheet');
  $('#bk', ov).onclick = () => { ov.remove(); onBack && onBack(); };
};
// ver la colección de otra persona de la familia (solo mirar)
K.viewFamily = (Q) => {
  if (!Q) return; const a = A.st(Q);
  const ov = overlay(`<div class="ar-sheet"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">Colección de ${esc(Q.name)}</h2></div>
    <div class="ar-tabs"><button class="on" data-t="g">🎴 Goshuin (${Q.stamps.length})</button><button data-t="k">📕 Kotodex</button><button data-t="e">⚔️ Equipo</button></div><div id="fv"></div></div>`, 'sheet');
  const show = (t) => {
    $$('[data-t]', ov).forEach(b => b.classList.toggle('on', b.dataset.t === t)); const box = $('#fv', ov);
    if (t === 'g') box.innerHTML = Q.stamps.length ? `<div class="book">${Q.stamps.map(st => `<div><div class="gpage">${K.goshuinSVG(st, false)}</div><div class="gcap">${esc(st.t)}</div>${st.used ? '<div class="gused">🎴 Ofrecido</div>' : ''}</div>`).reverse().join('')}</div>` : '<p class="muted">Todavía no tiene sellos.</p>';
    else if (t === 'k') box.innerHTML = kdxHTML(Q);
    else { const team = (a.team || []).map(u => a.coll[u]).filter(Boolean); box.innerHTML = `<p class="muted">🏆 ${a.wins} victorias · 🏅 ${Object.keys(a.badges || {}).length} medallas</p><div class="ar-team">${team.map(c => `<div class="ar-card" style="--c:${TY[A.sp(c.sp).t].c}">${imgTag(c)}<b>${esc(nameOf(c))}</b><small>Nv ${c.lv}</small><span class="ar-st">${stars(c.f)}</span></div>`).join('') || '<p class="muted">Sin equipo todavía.</p>'}</div>`; }
  };
  $$('[data-t]', ov).forEach(b => b.onclick = () => { sfx.tap(); show(b.dataset.t); }); show('g');
  $('#bk', ov).onclick = () => ov.remove();
};
const REGIONS = ['Asia Oriental', 'América', 'Europa', 'África y Medio Oriente', 'Oceanía', 'Asia del Sur', 'La cima del mundo'];
const TRAINERS = [
  [['Aprendiz Hana', '🌸'], ['Monje Taro', '🧘'], ['Ninja Ren', '🥷'], ['Samurái Aiko', '⚔️'], ['Maestra Sakura', '🏯']],
  [['Exploradora Luna', '🧭'], ['Guía Inti', '🦙'], ['Capitán Río', '🛶'], ['Guardiana Ixchel', '🌽'], ['Gran Jaguar Tlaloc', '🐆']],
  [['Escudero Leo', '🛡️'], ['Arquera Elena', '🏹'], ['Caballero Hugo', '🐴'], ['Hechicera Morgana', '🔮'], ['Rey Arturo del Valle', '👑']],
  [['Nómada Amir', '🐪'], ['Cazadora Zuri', '🦁'], ['Escriba Nefer', '📜'], ['Chamán Kofi', '🥁'], ['Faraona Nefertari', '🔱']],
  [['Surfista Kai', '🏄'], ['Buzo Mere', '🤿'], ['Navegante Moana', '⛵'], ['Anciano Tama', '🪃'], ['Reina del Arrecife', '🐚']],
  [['Yogui Ravi', '🧘'], ['Bailarina Priya', '💃'], ['Sherpa Tenzin', '🏔️'], ['Sabio Arjun', '📿'], ['Maharajá Vikram', '🐘']],
  [['Inuk Siku', '🧊'], ['Vigía Freya', '🌌'], ['Lobo Gris Odín', '🐺'], ['Chamana Aurora', '✨'], ['Guardián de la Cima', '🌠']]
];

// ---------- estado ----------
A.st = (P) => {
  const a = P.arena = P.arena || {};
  if (P.id === 'mario' && !((a.rs || 0) >= 1)) { for (const k of Object.keys(a)) delete a[k]; a.rs = 1; a.base = A.prac(P); P.ess = 0; if (K.save) setTimeout(() => K.save(P.id), 0); }
  if (a.base === undefined) a.base = 0;
  a.coll = a.coll || {}; a.team = a.team || []; a.wins = a.wins || 0; a.beaten = a.beaten || {}; a.n = a.n || 0; a.fought = a.fought || {}; a.badges = a.badges || {}; a.dojo = a.dojo || { days: {}, spent: 0 }; a.seen = a.seen || {};
  for (const u in a.coll) { const c = a.coll[u]; if (!c || typeof c !== 'object') { delete a.coll[u]; continue; } if (!A.sp(c.sp)) continue; if (!c.gid) c.gid = u;
    // reparar datos fuera de rango (p. ej. forma 6 por tocar varias veces «¡Puede evolucionar!»)
    c.f = Math.max(0, Math.min(5, Math.floor(+c.f || 0))); c.lv = Math.max(1, Math.min(60, Math.floor(+c.lv || 1))); c.evo = Math.max(0, Math.floor(+c.evo || 0)); c.xp = Math.max(0, +c.xp || 0); c.ranks = c.ranks || {}; }
  a.team = a.team.filter((u, i, t) => a.coll[u] && t.indexOf(u) === i).slice(0, 5); if (!a.team.length) { const f = Object.keys(a.coll)[0]; if (f) a.team.push(f); }
  return a;
};
const give = (P, sp, lv = 5, premio) => { const a = A.st(P); const uid = premio || 'c' + (++a.n) + Math.random().toString(36).slice(2, 5); a.coll[uid] = { sp, f: 0, lv, xp: 0, evo: 0, secret: null, ranks: {}, got: K.today(), gid: uid }; if (a.team.length < 5) a.team.push(uid); return uid; };
// Un premio único usa la misma clave al sincronizar dos dispositivos.
A.giveBonus = (P, sp, premio) => {
  const a = A.st(P);
  if (premio && a.coll[premio]) return premio;
  return give(P, sp, 5 + Math.min(20, Object.keys(a.coll).length), premio);
};
const owns = (P, sp) => Object.values(A.st(P).coll).some(c => c.sp === sp);
// países (unidades) completados del Camino: 1 criatura por país; después del Camino, 1 cada 3 lecciones infinitas
A.unitsDone = (P) => Math.max(0, ...K.langsOf(P).map(l => A.unitsDone1({ lang: l, node: K.courseOf(P, l).node })));
A.unitsDone1 = (P) => { const p = K.path(P.lang); let n = 0; p.forEach((nd, i) => { if (nd.kind === 'lesson' && nd.step === 2 && i < P.node) n++; }); return n + Math.floor(Math.max(0, P.node - p.length) / 3); };
A.unitEnd = (P, u) => { const p = K.path(P.lang), ends = []; p.forEach((nd, i) => { if (nd.kind === 'lesson' && nd.step === 2) ends.push(i); }); return u < ends.length ? ends[u] : p.length + 3 * (u - ends.length) + 2; };
A.unitBand = (u) => { const p = K.path('en'); let k = 0; for (const nd of p) if (nd.kind === 'lesson' && nd.step === 2) { if (k === u) return nd.b; k++; } return 6; };
A.homeBg = (s) => typeof s.zone === 'number' ? s.zone : typeof s.unit === 'number' ? A.unitBand(s.unit) : 7;
const originOf = (s) => typeof s.zone === 'number' ? '¡Te la ganaste practicando! Viene de <b>' + esc(REGIONS[s.zone]) + '</b>.' : typeof s.unit === 'number' ? '¡Te la ganaste practicando! Viene de <b>' + esc(s.from) + '</b>.' : s.tower ? 'Te la ganaste en el <b>piso ' + s.tower + ' de la Torre</b>.' : '';
A.prac = (P) => { const st = P.stats || {}; return st.prac !== undefined ? st.prac : (st.lessons || 0); };
A.LPC = 3;
A.unlockOrder = () => { const us = A.SPECIES.filter(x => typeof x.unit === 'number').sort((x, y) => x.unit - y.unit), zs = A.SPECIES.filter(x => typeof x.zone === 'number').sort((x, y) => x.zone - y.zone), out = [];
  us.forEach((x, i) => { out.push(x); if (i % 5 === 4 && zs.length) out.push(zs.shift()); }); return out.concat(zs); };
A.pracLeft = (P) => Math.max(0, A.prac(P) - (A.st(P).base || 0));
A.zonesDone = (P) => Math.max(0, ...K.langsOf(P).map(l => A.zonesDone1({ lang: l, node: K.courseOf(P, l).node })));
A.zonesDone1 = (P) => { const p = K.path(P.lang); let n = 0; p.forEach((nd, i) => { if (nd.kind === 'exam' && i < P.node) n++; }); if (P.node >= p.length) n = 7; return Math.min(7, n); };
// Modo pruebas: Mario papá (perfil 'mario') tiene todas las batallas abiertas para probar y mejorar las peleas.
// Se apaga en este aparato con localStorage.kPruebasOff='1' (botón en la Arena).
A.tester = (P) => K.tester(P);
A.energy = (P) => { if (A.tester(P)) return { max: 99, used: 0, left: 99, free: true }; const a = A.st(P), D = K.day(P), max = Math.min(20, 3 + 3 * (D.les || 0)), used = a.fought[K.today()] || 0; return { max, used, left: Math.max(0, max - used) }; };
A.dojoPts = (P) => {
  const a = A.st(P), pl = K.plan(P);
  for (const [d, D] of Object.entries(P.days || {})) { const extra = Math.max(0, Math.floor((D.eff || 0) / 60) - pl.min); if (extra > (a.dojo.days[d] || 0)) a.dojo.days[d] = extra; }
  const earned = Object.values(a.dojo.days).reduce((x, y) => x + y, 0);
  return { earned, left: earned - (a.dojo.spent || 0) };
};
const freeStamps = (P) => P.stamps.map((s, i) => ({ s, i })).filter(o => !o.s.used);
// criaturas nuevas por zona superada; segundo y tercer compañero inicial por victorias
const syncNew = (P) => {
  const a = A.st(P), out = [];
  if (!Object.keys(a.coll).length) return out;
  const ord = A.unlockOrderFor(P), allowed = Math.floor(A.pracLeft(P) / A.LPC) + (a.bonus || 0); let have = ord.filter(x => owns(P, x.id)).length;
  for (const x of ord) { if (have >= allowed) break; if (owns(P, x.id)) continue; out.push(give(P, x.id, 5 + Math.min(25, have))); have++; }
  const tb = (a.tower || {}).best || 0;
  A.SPECIES.filter(s => s.tower && tb >= s.tower && !owns(P, s.id)).forEach(s => out.push(give(P, s.id, s.tower === 10 ? 30 : 50)));
  return out;
};
// si dos aparatos dieron el mismo huevo inicial antes de sincronizar, el repetido se vuelve el inicial que falta (siempre igual en todos los aparatos)
const fixDupStarters = (P) => { const a = A.st(P), st = A.SPECIES.filter(s => s.zone === 'starter').map(s => s.id); let changed = false;
  const missing = st.filter(id => !Object.values(a.coll).some(c => c.sp === id));
  for (const id of st) { const us = Object.keys(a.coll).filter(u => a.coll[u].sp === id).sort(); us.slice(1).forEach(u => { const m = missing.shift(); if (m && a.coll[u].f === 0 && !a.coll[u].nick) { a.coll[u].sp = m; changed = true; } }); }
  return changed; };
const startersOwned = (P) => A.SPECIES.filter(s => s.zone === 'starter' && owns(P, s.id)).length;
const startersAllowed = (P) => 1 + (A.st(P).wins >= 5 ? 1 : 0) + (A.st(P).wins >= 15 ? 1 : 0);

// ---------- experiencia ----------
const gainXP = (c, xp) => {
  const before = c.lv; let capped = false;
  if (c.lv >= A.CAPS[c.f]) return { up: 0, capped: true };
  c.xp += xp;
  while (c.xp >= A.xpNext(c.lv)) { c.xp -= A.xpNext(c.lv); c.lv++; if (c.lv >= A.CAPS[c.f]) { c.xp = 0; capped = true; break; } }
  return { up: c.lv - before, capped };
};

// ---------- Esencia ✨: se gana practicando el idioma (sin tope) y sube de nivel a la criatura que elijas ----------
K.essGain = (P, n) => { n = Math.max(0, Math.round(n)); P.ess = (P.ess || 0) + n; P.essTot = (P.essTot || 0) + n; return n; };
A.trainCost = (lv) => Math.round(15 * Math.pow(1.09, lv));
// progreso hacia la próxima criatura: se desbloquea al aprobar el examen de cada zona del Camino
K.nextUnlock = (P) => {
  const z = A.zonesDone(P); const sp = A.SPECIES.find(s => s.zone === z); if (!sp) return null;
  const p = K.path(P.lang), ex = []; p.forEach((nd, i) => { if (nd.kind === 'exam') ex.push(i); });
  const to = ex[z]; if (to === undefined) return null; const from = z ? ex[z - 1] + 1 : 0;
  const frac = Math.max(0, Math.min(1, (P.node - from) / Math.max(1, to + 1 - from)));
  return { sp: sp.id, z, frac, left: Math.max(0, to + 1 - P.node), label: REGIONS[z], kind: 'zone' };
};
K.nextUnlock = (P) => {
  if (!Object.keys(A.st(P).coll).length) return null;
  const ord = A.unlockOrderFor(P), nx = ord.find(x => !owns(P, x.id)); if (!nx) return null;
  const have = ord.filter(x => owns(P, x.id)).length - (A.st(P).bonus || 0), pr = A.pracLeft(P), need = A.LPC * (have + 1);
  return { sp: nx.id, frac: Math.max(0, Math.min(1, 1 - (need - pr) / A.LPC)), left: Math.max(0, need - pr), label: nx.from || REGIONS[nx.zone] || '', kind: 'prac' };
};
K.unlockCard = (P, before, ess) => {
  const now = K.nextUnlock(P); const got = before && (!now || now.sp !== before.sp);
  const cur = got ? before : now; if (!cur && !ess) return '';
  const s = cur && A.sp(cur.sp), f0 = before && !got ? before.frac : 0, f1 = got ? 1 : cur ? cur.frac : 0;
  return `<div class="card nu ${got ? 'got' : ''}" style="width:100%;--c:${s ? TY[s.t].c : '#ffd45a'}">
    ${cur ? `<div class="nu-row"><div class="nu-pic"><div class="nu-rays"></div><img src="${A.imgOf(cur.sp, 0)}" class="${got ? 'pop' : 'sil'}" alt=""></div>
      <div class="nu-txt"><small>${got ? '¡NUEVA CRIATURA DESBLOQUEADA!' : 'PRÓXIMA CRIATURA · ' + esc(cur.label || '')}</small><b>${got ? esc(s.forms[0]) + ' te espera en la Arena' : '???'}</b>
      <div class="nu-bar"><i data-f0="${f0}" data-f1="${f1}" style="width:${f0 * 100}%"></i></div><span>${got ? '¡Ve a la pestaña Arena!' : `Faltan ${cur.left} ${cur.left === 1 ? 'lección bien hecha' : 'lecciones bien hechas'} para descubrirla`}</span></div></div>` : ''}
    ${ess ? `<div class="nu-ess">✨ +<b data-ess="${ess}">0</b> Esencia <small>para entrenar a tus criaturas · tienes ${P.ess || 0}</small></div>` : ''}</div>`;
};
K.animUnlock = () => {
  const i = document.querySelector('.nu-bar i'); if (i) setTimeout(() => { i.style.width = (+i.dataset.f1 * 100) + '%'; if (K.tone && K.sfx.on) K.tone(400, 0, .9, 'triangle', .05, 900); }, 900);
  const card = document.querySelector('.nu.got'); if (card) setTimeout(() => { card.classList.add('boom'); sfx.fanfare(); K.announce && K.announce('New creature unlocked!'); }, 1900);
  const e = document.querySelector('[data-ess]'); if (e) { const tot = +e.dataset.ess; let v = 0; setTimeout(() => { const t = setInterval(() => { v = Math.min(tot, v + Math.ceil(tot / 20)); e.textContent = v; if (v >= tot) clearInterval(t); }, 45); }, 1200); }
};
// rivales: solo criaturas que este jugador ya desbloqueó, más los enemigos genéricos, para no revelar criaturas que aún no conoce
const rivalPool = (P) => { const a = A.st(P), mine = [...new Set(Object.values(a.coll || {}).map(c => c.sp))].filter(id => A.SPECIES.some(s => s.id === id)); return mine.concat(A.MINIONS.filter(m => !m.boss).map(m => m.id)); };
// y nunca en una forma que el jugador aún no ha visto
const capForms = (P, team) => { const a = A.st(P), mx = {}; Object.values(a.coll || {}).forEach(c => { mx[c.sp] = Math.max(mx[c.sp] ?? 0, c.f); }); team.forEach(c => { if (mx[c.sp] !== undefined) { c.f = Math.min(c.f, mx[c.sp]); } }); return team; };
const rivalSp = (P) => { const p = rivalPool(P); return p[Math.floor(rnd() * p.length)]; };
const towerSetup = (P) => {
  const a = A.st(P), tw = a.tower = a.tower || { floor: 1, best: 0 }, f = tw.floor; seed = 4243 + f * 97;
  const boss = f % 5 === 0, size = Math.min(5, 2 + Math.floor(f / 3)), lv = Math.min(70, 6 + f * 3 + (boss ? 4 : 0));
  const team = []; for (let k = 0; k < size; k++) team.push(foe(rivalSp(P), Math.max(3, lv - (size - 1 - k))));
  capForms(P, team); return { kind: 'tower', floor: f, boss, theme: f % 8, foeName: `Torre · Piso ${f}${boss ? ' 👑' : ''}`, foeEmoji: '🗼', team, ai: f >= 8 || boss ? 2 : 1 };
};

// ---------- pantalla principal de la arena ----------
let ctx = null;
K.renderArena = (P, ui) => {
  ctx = ui; hook = null; collDone = null; const a = A.st(P);
  if (!Object.keys(a.coll).length) return pickStarter(P, true);
  const news = syncNew(P); if (news.length) { K.save(P.id); return reveal(P, news, () => K.renderArena(P, ui)); }
  if (fixDupStarters(P)) { K.save(P.id); K.toast('Tu huevo repetido ahora es otra criatura inicial'); }
  if (startersOwned(P) < startersAllowed(P)) return pickStarter(P, false);
  { const g = claimGold(P); if (g.length) { K.save(P.id); return goldReveal(g, () => K.renderArena(P, ui)); } }
  { const d = dexOf(P); if (JSON.stringify(d) !== JSON.stringify(a.dex || {})) { a.dex = d; K.save(P.id); } }
  const en = A.energy(P), dj = A.dojoPts(P), z = A.zonesDone(P), fs = freeStamps(P).length;
  const team = a.team.map(u => [u, a.coll[u]]).filter(x => x[1]);
  const regs = REGIONS.map((r, ri) => {
    const T = A.tester(P), open = T || ri <= z; const done = TRAINERS[ri].map((_, ti) => !!a.beaten[ri + '-' + ti]);
    return `<div class="ar-reg ${open ? '' : 'lock'}" style="background-image:linear-gradient(90deg,#000a,#0003 60%,#0000),url(${A.bgUrl(ri)})">
      <div class="ar-regh"><b>${a.badges[ri] ? '🏅 ' : ''}${esc(r)}</b><small>${open ? `Nivel ${4 + ri * 8}–${12 + ri * 8}` : '🔒 Completa la zona ' + (ri + 1) + ' del Camino'}</small></div>
      ${open ? `<div class="ar-trs">${TRAINERS[ri].map(([n, e], ti) => { const can = T || ti === 0 || done[ti - 1]; const sn = (a.stars || {})[ri + '-' + ti] || 0; return `<button class="ar-tr ${done[ti] ? 'won' : ''} ${done[ti] && sn && A.tiempo ? 'st' : ''} ${ti === 4 ? 'boss' : ''}" ${can ? `data-fight="${ri}-${ti}"` : 'disabled'}>${done[ti] && sn && A.tiempo ? A.tiempo.trStars(sn) : ''}<span>${ic(can ? (KICO.nameOf(e) || 'brillo') : 'candado')}</span><small>${esc(n.split(' ')[0])}${ti === 4 ? ic('corona', 'ar-boss') : ''}</small>${done[ti] ? '<i>✓</i>' : ''}</button>`; }).join('')}</div>` : ''}
    </div>`;
  }).join('');
  const others = K.order().filter(id => id !== P.id && K.state.profiles[id] && K.state.profiles[id].arena && (K.state.profiles[id].arena.team || []).length);
  const body = `<div class="page ar-home kp">
    <div class="ar-hero"><div><h2 style="margin:0">Arena Kotodama</h2><p class="muted" style="margin:4px 0 0">Tus criaturas suben de nivel peleando y evolucionan con tus goshuin.</p></div>
      <div class="ar-meters"><div class="ar-meter" title="Batallas de hoy">${ic('rayo', 'ar-mi')}${en.free ? '<b>∞</b><small>modo pruebas</small>' : `<b>${en.left}</b>/${en.max}<small>batallas hoy</small>`}</div><div class="ar-meter">${ic('sello', 'ar-mi')}<b>${fs}</b><small>goshuin libres</small></div><div class="ar-meter">${ic('dojo', 'ar-mi')}<b>${dj.left}</b><small>puntos dojo</small></div></div></div>
    ${P.id === 'mario' ? `<div class="ar-test ${A.tester(P) ? 'on' : ''}">${ic('dojo', 'ar-mi')}<span><b>Modo pruebas ${A.tester(P) ? 'activado' : 'apagado'}</b><small>${A.tester(P) ? 'Todo abierto: batallas, Torre, Hordas, villano sin límite, niveles del Camino, mapas y personajes secretos de la Fiesta.' : 'Juegas con las reglas normales de la familia.'}</small></span><button class="btn sm ghost" data-ptest>${A.tester(P) ? 'Apagar' : 'Activar'}</button></div>` : ''}
    ${en.left === 0 ? `<div class="card tip">Se acabaron las batallas de hoy. Cada lección bien hecha te da <b>3 batallas más</b>. ¡Aprende y vuelve más fuerte!</div>` : ''}
    ${vilCard(P)}
    <h3 class="ar-h">Mi equipo <small class="muted">(hasta 5)</small></h3>
    <div class="ar-team">${team.map(([u, c]) => card(u, c)).join('')}${team.length < 5 ? `<button class="ar-card add" data-coll>＋<small>Agregar</small></button>` : ''}</div>
    <div class="ar-syns"><small>Sinergias:</small> ${A.synHTML(team.map(x => x[1]))}</div>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin:8px 0 2px"><button class="btn ghost" data-coll>${ic('libro')} Colección (${Object.keys(a.coll).length})</button><button class="btn ghost" data-kdx>${ic('rollo')} Kotodex (${Object.keys(dexOf(P)).length}/${SEASON})</button><button class="btn ghost" data-help>${ic('pregunta')} Cómo se juega</button></div>
    <h3 class="ar-h">Viaje de batallas</h3>
    <div class="ar-regs">${regs}</div>
    <div class="ar-essbar">${ic('brillo', 'ar-mi')}<b>${P.ess || 0}</b> Esencia <small>Se gana con cada lección y repaso bien hecho (sin límite). Úsala en la ficha de la criatura que quieras hacer más fuerte.</small></div>
    <h3 class="ar-h">Más batallas</h3>
    ${Object.keys(a.coll).length >= 5 || A.tester(P) ? `<button class="ar-big ar-tower" data-tower style="background-image:linear-gradient(90deg,#1b0f3add,#1b0f3a55),url(${A.bgUrl(7)})">${ic('torre', 'ar-bigi')}<b>Torre del Desafío · Piso ${(a.tower || {}).floor || 1}</b><small>Contra la computadora: cada piso es más difícil. Récord: piso ${(a.tower || {}).best || 0}. Premio en Esencia ✨</small></button>` : `<div class="ar-big lock">${ic('candado', 'ar-bigi')}<b>Torre del Desafío</b><small>Se abre cuando tengas 5 criaturas (tienes ${Object.keys(a.coll).length})</small></div>`}
    <button class="ar-big" data-horde style="background-image:linear-gradient(90deg,#0d2f4add,#0d2f4a55),url(${A.bgUrl(5)})">${ic('ola', 'ar-bigi')}<b>Hordas</b><small>Cada oleada trae más enemigos y más fuertes. ¿Cuántas aguantas? Récord: ${(a.horde || {}).best || 0} oleadas</small></button>
    <div class="grid2"><button class="ar-big" data-train style="background-image:linear-gradient(90deg,#2b1d58dd,#2b1d5866),url(${A.bgUrl(Math.min(6, z))})">${ic('hoja', 'ar-bigi')}<b>Criaturas salvajes</b><small>Batalla de entrenamiento a tu nivel</small></button>
    <button class="ar-big" data-solo style="background-image:linear-gradient(90deg,#1d3a2edd,#1d3a2e66),url(${A.bgUrl(3)})">${ic('guante', 'ar-bigi')}<b>Uno contra uno</b><small>Elige una criatura y pelea contra la compu o alguien de tu familia</small></button>
    <button class="ar-big" data-live style="background-image:linear-gradient(90deg,#0d3a4add,#0d3a4a66),url(${A.bgUrl(6)})">${ic('envivo', 'ar-bigi')}<b>Pelea en vivo</b><small>Cada quien en su aparato: crea una sala o únete con un código</small></button>
    <button class="ar-big" data-duels style="background-image:linear-gradient(90deg,#3a1d1ddd,#3a1d1d66),url(${A.bgUrl(7)})">${ic('espadas', 'ar-bigi')}<b>Duelo familiar</b><small>${others.length ? 'Reta al equipo de alguien de tu familia' : 'Cuando otra persona tenga equipo, podrás retarla'}</small></button></div>
  </div>`;
  app().innerHTML = ui.header(P) + body + ui.tabsBar(); ui.bindChrome();
  $$('[data-uid]').forEach(b => b.onclick = () => { sfx.tap(); creature(P, b.dataset.uid); });
  $$('[data-coll]').forEach(b => b.onclick = () => { sfx.tap(); collection(P); });
  $('[data-help]').onclick = () => help();
  $('[data-kdx]').onclick = () => { sfx.tap(); kotodex(P); };
  $$('[data-fight]').forEach(b => b.onclick = () => { const [r, t] = b.dataset.fight.split('-').map(Number); startBattle(P, trainerSetup(r, t, P)); });
  $('[data-train]').onclick = () => startBattle(P, wildSetup(P));
  $('[data-horde]').onclick = () => startBattle(P, hordeSetup());
  const vb = $('[data-vil]'); if (vb) vb.onclick = () => startBattle(P, villainSetup(P));
  const tw = $('[data-tower]'); if (tw) tw.onclick = () => startBattle(P, towerSetup(P));
  const pt = $('[data-ptest]'); if (pt) pt.onclick = () => { sfx.tap(); K.setTester(!A.tester(P)); K.renderArena(P, ui); };
  $('[data-solo]').onclick = () => { sfx.tap(); soloPick(P, others); };
  $('[data-live]').onclick = () => { sfx.tap(); livePick(P); };
  $('[data-duels]').onclick = () => { if (!others.length) { K.toast('Todavía nadie más tiene equipo'); return; } duelPick(P, others); };
};
// ---------- villano de la semana ----------
const vilCard = (P) => {
  const wk = A.weekKey(), V = A.villainOf(wk), HP = A.raidHP(wk), tot = A.raidTotal(wk), left = Math.max(0, HP - tot), dead = left <= 0;
  const mine = A.raidOf(P, wk), today = (mine.days || {})[K.today()] || 0, ms = Math.max(0, A.weekEnd(wk) - Date.now());
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
  const fam = K.order().map(id => K.state.profiles[id]).filter(Q => Q && A.raidOf(Q, wk).pts).map(Q => [Q, A.raidOf(Q, wk).pts]).sort((x, y) => y[1] - x[1]);
  const can = !dead && (today < A.RAID_DAY || A.tester(P));
  return `<div class="ar-vil ${dead ? 'dead' : ''}" style="--vc:${TY[V.t].c}"><div class="ar-vpic"><img src="img/arena/${V.id}0.webp" alt="">${dead ? '<i>✖</i>' : ''}</div><div class="ar-vin">
    <small class="ar-vtag">👹 VILLANO DE LA SEMANA · ${dead ? 'otro llega el lunes' : `quedan ${d} d ${h} h`}</small><b>${esc(V.forms[0])}</b><small>${esc(V.desc)} ¡Vénzanlo entre todos antes del domingo!</small>
    <div class="ar-vhp"><i style="width:${left / HP * 100}%"></i><span>${dead ? '¡DERROTADO!' : `❤️ ${left.toLocaleString('es')} / ${HP.toLocaleString('es')}`}</span></div>
    <div class="ar-vfam">${fam.length ? fam.map(([Q, p]) => `<span>${Q.photo ? `<img src="${Q.photo}" alt="">` : '⚔️'} ${esc(Q.name)} <b>${p.toLocaleString('es')}</b></span>`).join('') : '<span>Nadie lo ha golpeado todavía. ¡Sé el primero!</span>'}</div>
    ${dead ? `<p class="ar-vwin">🥇 ¡La familia lo venció! ${mine.pts ? 'Tu goshuin dorado ya está en tu colección.' : 'El goshuin dorado es para quien le dio al menos un golpe.'}</p>`
      : `<button class="btn ar-vgo" data-vil ${can ? '' : 'disabled'}>⚔️ ${can ? '¡Atacar!' : 'Vuelve mañana'} <small>${A.tester(P) ? 'Sin límite (modo pruebas)' : `${A.RAID_DAY - today} de ${A.RAID_DAY} ataques hoy`}</small></button>`}
    <small class="ar-vprize">Premio: 🥇 goshuin dorado para cada quien que le pegue. Hace evolucionar una criatura al instante.</small></div></div>`;
};
const villainSetup = (P) => {
  const a = A.st(P), wk = A.weekKey(), V = A.villainOf(wk), ts = a.team.map(u => a.coll[u]).filter(Boolean);
  const lv = Math.max(3, Math.round(ts.reduce((s, c) => s + c.lv, 0) / Math.max(1, ts.length)) + 2), f = Math.min(5, Math.round(ts.reduce((s, c) => s + c.f, 0) / Math.max(1, ts.length)));
  const c = { sp: V.id, f, lv, xp: 0, ranks: {}, big: true };
  const unit = A.stats(c).hp, HP = A.raidHP(wk), left = Math.max(1, HP - A.raidTotal(wk));
  return { kind: 'villain', wk, theme: 7, foeName: V.forms[0].split(',')[0], foeEmoji: '👹', team: [c], ai: 2, unit, max: Math.round(HP / 100 * unit), hp0: Math.round(left / 100 * unit), turns: A.RAID_TURNS };
};
// goshuin dorado: uno por semana para cada quien que golpeó al villano, cuando la familia lo vence
const claimGold = (P) => {
  const a = A.st(P), out = [];
  for (const [wk, r] of Object.entries(a.raid || {})) {
    if (!r.pts || r.gold || A.raidTotal(wk) < A.raidHP(wk)) continue; r.gold = 1;
    if (P.stamps.some(s => s.kind === 'gold' && s.date === wk)) continue;
    const V = A.villainOf(wk), s = { k: '金', t: `Goshuin dorado · ${V.forms[0].split(',')[0]}`, d: `La familia venció a ${V.forms[0]} (semana del ${wk})`, kind: 'gold', gold: true, special: true, date: wk };
    P.stamps.push(s); out.push(s);
  }
  return out;
};
const goldReveal = (list, done) => {
  const o = overlay(`<div class="ar-goldR"><div class="raysW"><div class="rays"></div></div><div class="gst">金</div><h1>¡Goshuin dorado!</h1><p>${list.map(s => esc(s.d)).join('<br>')}</p><p class="small">Úsalo en la ficha de una criatura: <b>evoluciona al instante</b> a su forma siguiente.</p><button class="btn" id="ok">¡Genial!</button></div>`, 'dark');
  sfx.fanfare(); K.announce && K.announce('Villain defeated!');
  $('#ok', o).onclick = () => { o.remove(); done(); };
};
// música épica del villano: usa snd/villano.mp3 si existe; si no, tambores taiko sintetizados
const vMusic = {
  on: false,
  start() { if (this.on || !K.sfx.on) return; this.on = true; const au = new Audio('snd/villano.mp3'); au.loop = true; au.volume = .4;
    au.play().then(() => { if (this.on) this.au = au; else au.pause(); }).catch(() => { if (this.on) this.bar(0); }); },
  bar(n) { if (!this.on) return; const b = .6, T = K.tone, N = K.noise; // 100 bpm, re menor
    [0, 1.5, 2, 3].forEach((x, k) => { N(x * b, .5, k ? .35 : .55, 150); T(68, x * b, .45, 'sine', k ? .16 : .24, 38); });
    if (n % 2) [3.5, 3.75].forEach(x => N(x * b, .2, .25, 400));
    T(73.4, 0, 4 * b, 'sawtooth', .025); T(110, 0, 4 * b, 'sawtooth', .018);
    const mel = [[293.7, 349.2, 440, 415.3], [440, 392, 349.2, 293.7], [293.7, 349.2, 440, 523.3], [466.2, 440, 392, 440]][n % 4];
    if (n >= 2) mel.forEach((f, k) => T(f, k * b, b * .9, 'square', .022));
    this.t = setTimeout(() => this.bar(n + 1), 4 * b * 1000); },
  stop() { this.on = false; clearTimeout(this.t); if (this.au) { this.au.pause(); this.au = null; } }
};
const card = (u, c) => `<button class="ar-card" data-uid="${u}" style="--c:${TY[A.sp(c.sp).t].c}">${imgTag(c)}<b>${esc(nameOf(c))}</b><small>Nv ${c.lv} ${ic(A.sp(c.sp).t, 'ar-cty')}</small><span class="ar-st">${stars(c.f)}</span>${c.lv >= A.CAPS[c.f] && c.f < 5 ? (c.evo >= A.COST[c.f] ? `<em data-jump="evo">${ic('brillo')} ¡Puede evolucionar!</em>` : `<em data-jump="gos">${ic('sello')} Dale goshuin</em>`) : ''}</button>`;
// atajos: tocar el aviso lleva directo a evolucionar o a dar goshuin
document.addEventListener('click', (e) => { const j = e.target.closest && e.target.closest('[data-jump]'); if (!j) return; const b = j.closest('[data-uid]'); if (!b) return; e.stopPropagation(); e.preventDefault();
  const P = K.cur(), uid = b.dataset.uid; if (!P || !A.st(P).coll[uid]) return; document.querySelectorAll('.ar-ov').forEach(o => o.remove());
  if (j.dataset.jump === 'evo') { const c = A.st(P).coll[uid]; if (c.f < 5 && c.lv >= A.CAPS[c.f] && c.evo >= A.COST[c.f]) evolve(P, uid); else creature(P, uid); } else if (freeStamps(P).length) offer(P, uid); else K.goGoshuin(); }, true);
// desde la pestaña «Criaturas» del Inicio (consola.js): Volver regresa a la colección y de ahí al Inicio
let hook = null, collDone = null;
const back = (P) => hook ? hook(P) : K.renderArena(P, ctx);
K.arenaUI = { coll(P, done) { hook = (Q) => collection(Q); collDone = done || (() => { }); collection(P); } };
const overlay = (html, cls = '') => { const ov = document.createElement('div'); ov.className = 'ar-ov kp ' + cls; ov.innerHTML = html; document.body.appendChild(ov); return ov; };

const help = () => {
  const ov = overlay(`<div class="modal ar-help"><h3>Cómo se juega</h3>
  <p>🎴 <b>Goshuin</b>: los ganas aprendiendo (unidades, conversaciones, exámenes, logros). Cada uno se ofrece <b>una sola vez</b> para que tu criatura evolucione.</p>
  <p>⬆️ <b>Niveles</b>: solo se suben peleando. Cada forma tiene un nivel máximo; para pasarlo hay que evolucionar.</p>
  <p>🌟 <b>6 formas</b>: Cría → Joven → Guerrero → Campeón → Maestro → <b>Legendario</b> metálico con aura. Evolucionar cuesta 3, 5, 8, 12 y 20 goshuin (48 en total).</p>
  <p>✦ <b>Goshuin especiales</b> (examen 合, conversación 話, logro) pueden enseñar una <b>técnica secreta</b>.</p>
  <p>💎 <b>Ki</b>: tu equipo empieza con 3 y gana 2 por turno (máx. 10). Los ataques fuertes cuestan más Ki: ¡ahorra para el definitivo!</p>
  <p>🔥 <b>Tipos</b>: ${Object.entries(TY).map(([k, t]) => `${t.e} ${t.n} gana a ${t.strong.map(s => TY[s].e).join('')}`).join(' · ')}. Un ataque súper eficaz hace el doble.</p>
  <p>🛡️ <b>Banca</b>: las criaturas que esperan en tu equipo dan su habilidad pasiva a la que pelea.</p>
  <p>🥋 <b>Dojo</b>: cada minuto extra de práctica, después de cumplir tu plan del día, da 1 punto para subir el rango de un ataque.</p>
  <p>⚡ <b>Energía</b>: 3 batallas al día, +3 por cada lección bien hecha.</p>
  <p>🌊 <b>Hordas</b>: oleadas cada vez más grandes y fuertes. Tu equipo solo recupera un poco de vida entre oleadas. Gana XP y Esencia por cada oleada; tu récord aparece en Ranking.</p>
  <button class="btn" id="ok">¡Entendido!</button></div>`);
  $('#ok', ov).onclick = () => ov.remove();
};

// ---------- elegir compañero inicial ----------
const EGGS = [['#ffd6e7', '#ff9cc4'], ['#d6f0ff', '#8fd0ff'], ['#e6ffd6', '#a6e88f'], ['#fff2c2', '#ffd45a'], ['#eadcff', '#b99cff']];
const pickStarter = (P, first) => {
  const opts = A.SPECIES.filter(s => s.zone === 'starter' && !owns(P, s.id)).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const cols = EGGS.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const ov = overlay(`<div class="ar-pick"><h2>${first ? '¡Elige un huevo misterioso!' : '¡Ganaste otro huevo misterioso!'}</h2><p class="muted">${first ? 'Dentro hay un compañero que te acompañará en todo el viaje. ¿Cuál será? ¡Es sorpresa!' : `Ganaste ${A.st(P).wins} batallas. Elige un huevo: alguien nuevo se une a tu equipo.`}</p>
  <div class="ar-picks">${opts.map((sp, k) => `<button class="ar-egg" data-k="${k}" style="--e1:${cols[k][0]};--e2:${cols[k][1]};animation-delay:${k * .35}s"><i class="shell"><b>?</b></i><span class="egg-shadow"></span></button>`).join('')}</div></div>`, 'dark pick');
  let busyEgg = false;
  $$('[data-k]', ov).forEach(b => b.onclick = async () => {
    if (busyEgg) return; busyEgg = true; const sp = opts[+b.dataset.k];
    $$('.ar-egg', ov).forEach(x => { if (x !== b) x.classList.add('gone'); });
    b.classList.add('hatch'); if (K.tone && K.sfx.on) { [0, .35, .7, 1.05].forEach((t, i) => K.noise(t, .12, .25 + i * .1, 2200)); K.tone(300, 0, 1.4, 'triangle', .06, 1200); }
    await sleep(1500); b.classList.add('pop'); sfx.fanfare();
    const uid = give(P, sp.id, 5); K.save(P.id); await sleep(450); ov.remove(); reveal(P, [uid], () => back(P), true);
  });
};
// poner un nombre propio a una criatura
const nameIt = (P, uid, then) => {
  const c = A.st(P).coll[uid]; if (!c) return then && then(); const sp = A.sp(c.sp).forms[c.f];
  const o = overlay(`<div class="modal center"><h3>✏️ ¿Cómo se va a llamar?</h3>${imgTag(c)}<p class="muted">Ponle un nombre solo tuyo. Su especie seguirá siendo ${esc(sp)}.</p>
    <input id="nk" maxlength="14" autocomplete="off" placeholder="${esc(sp)}" value="${esc(c.nick || '')}" style="width:100%;font-size:22px;text-align:center;padding:10px;border-radius:14px;border:2px solid #d8cdf5;margin:6px 0 12px">
    <div class="grid2"><button class="btn ghost" id="nx">Dejar «${esc(sp)}»</button><button class="btn" id="ny">¡Listo!</button></div></div>`);
  const inp = $('#nk', o); setTimeout(() => inp.focus(), 100);
  const fin = (v) => { v = (v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); if (v && v !== sp) c.nick = v; else delete c.nick; K.save(P.id); o.remove(); if (v && v !== sp) { sfx.correct(); K.toast(`¡Hola, ${v}!`); } then && then(); };
  $('#ny', o).onclick = () => fin(inp.value); $('#nx', o).onclick = () => fin(''); inp.onkeydown = (e) => { if (e.key === 'Enter') fin(inp.value); };
};
const reveal = (P, uids, done, isStarter) => {
  const q = uids.slice();
  const next = () => {
    const u = q.shift(); if (!u) { done && done(); return; }
    const c = A.st(P).coll[u], s = A.sp(c.sp);
    const ov = overlay(`<div class="ar-rev"><div class="raysW"><div class="rays" style="--c:${TY[s.t].c}"></div></div>${imgTag(c, 'big pop spin')}<div class="kdx-new">📕 KOTODEX #${dexNo(s.id)} · NUEVA ENTRADA</div><h2>${isStarter ? '¡' + esc(s.forms[0]) + ' es tu compañero!' : '¡Nueva criatura: ' + esc(s.forms[0]) + '!'}</h2>
      <p>${tyBadge(s.t)} ${originOf(s)}</p><p class="muted">${esc(s.passive[0])}: ${esc(s.passive[1])}</p><p class="small muted">↔ Desliza el dedo para girarla</p><button class="btn" id="ok">¡Genial!</button></div>`, 'dark'); setTimeout(() => K.spinIntro(ov), 500);
    sfx.levelup(); K.announce && K.announce(isStarter ? 'Your partner is ready!' : 'New creature discovered!'); $('#ok', ov).onclick = () => { ov.remove(); nameIt(P, u, next); };
  };
  next();
};

// ---------- colección ----------
const collection = (P) => {
  const a = A.st(P);
  const all = Object.entries(a.coll).sort((x, y) => y[1].lv - x[1].lv);
  const missing = A.SPECIES.filter(s => !owns(P, s.id));
  const ov = overlay(`<div class="ar-sheet"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">${collDone ? 'Mis criaturas' : 'Colección'}</h2><span class="sp"></span><button class="btn ghost sm" id="kdx">${ic('rollo')} Kotodex</button></div>
    <p class="muted">Toca una criatura para verla, ponerla en tu equipo o evolucionarla.</p>
    <div class="ar-team">${all.map(([u, c]) => card(u, c).replace('class="ar-card"', `class="ar-card ${a.team.includes(u) ? 'inteam' : ''}"`)).join('')}
    ${missing.map(s => `<div class="ar-card unk">${`<div class="ar-pic"><img src="${A.imgOf(s.id, 0)}" class="sil" alt=""></div>`}<b>???</b><small>${typeof s.zone === 'number' || typeof s.unit === 'number' ? 'Se gana practicando' : s.tower ? 'Torre · piso ' + s.tower : 'Compañero inicial'}</small></div>`).join('')}</div></div>`, 'sheet');
  $('#bk', ov).onclick = () => { ov.remove(); if (collDone) { const f = collDone; collDone = null; hook = null; return f(); } back(P); };
  $('#kdx', ov).onclick = () => { sfx.tap(); ov.remove(); kotodex(P, () => collection(P)); };
  $$('[data-uid]', ov).forEach(b => b.onclick = () => { ov.remove(); creature(P, b.dataset.uid); });
};

// ---------- ficha de criatura: evolución, goshuin, dojo ----------
const creature = (P, uid) => {
  const a = A.st(P), c = a.coll[uid]; if (!c) return back(P);
  const s = A.sp(c.sp), st = A.stats(c), cap = A.CAPS[c.f], cost = A.COST[c.f], dj = A.dojoPts(P), fs = freeStamps(P);
  const lvlOk = c.lv >= cap, evoOk = c.f < 5 && c.evo >= cost;
  const mv = A.movesFor(c);
  const nextMoves = c.f < 4 ? A.POOLS[s.t][[2, 3, 4, 5][c.f]] : null;
  const bar = (v, m, col) => `<div class="ar-bar"><i style="width:${Math.min(100, v / m * 100)}%;background:${col}"></i></div>`;
  const ov = overlay(`<div class="ar-sheet ar-cr" style="--c:${TY[s.t].c}">
    <div class="row"><button class="btn ghost sm" id="bk">← Volver</button><span class="sp"></span>${a.team.includes(uid) ? `<button class="btn ghost sm" id="tm">Quitar del equipo</button>` : `<button class="btn sm" id="tm" ${a.team.length >= 5 ? 'disabled' : ''}>＋ Al equipo</button>`}</div>
    <div class="ar-crtop"><div class="ar-stage" style="background-image:linear-gradient(#0000,#0008),url(${A.bgUrl(A.homeBg(s))})">${imgTag(c, 'big spin')}</div>
    <div class="ar-info"><h2>${esc(nameOf(c))} <button class="btn ghost sm" id="rn" title="Cambiar nombre">✏️</button></h2>${c.nick ? `<p class="small muted" style="margin:-4px 0 4px">Especie: ${esc(s.forms[c.f])}</p>` : ''}<div>${tyBadge(s.t)} <span class="ar-form">${A.FORM_NAMES[c.f]}</span></div><div class="ar-st big">${stars(c.f)}</div>
      <div class="ar-stats">${[['❤️ Vida', st.hp, 900], ['⚔️ Ataque', st.atk, 380], ['🛡️ Defensa', st.def, 380], ['💨 Velocidad', st.spd, 380]].map(([n, v, m]) => `<div><small>${n}</small>${bar(v, m, 'var(--c)')}<b>${v}</b></div>`).join('')}</div>
      ${(() => { const g = A.genes(c), T = A.TRAITS[g.tr], R = A.MOVES[g.rm], pb = A.passiveOf(c); return `<div class="ar-genes"><div><small>RASGO ÚNICO</small><b>${T.e} ${esc(T.n)}</b><span>${esc(T.d)}</span></div><div><small>PODER RARO</small><b>${esc(R.n)}</b><span>${esc(R.d || '')}</span></div><div><small>HABILIDAD DE BANCA</small><b>${esc(pb[0])}</b><span>${esc(pb[1])}</span></div></div>`; })()}
      <div class="ar-train">${c.lv >= cap ? `<small>${c.f < 5 ? `Nivel máximo de esta forma (${cap}). Evoluciona con goshuin para seguir subiendo.` : 'Nivel máximo alcanzado. ¡Es una leyenda!'}</small>` : `<button class="btn glow" id="trn">✨ Entrenar: nivel ${c.lv} → ${c.lv + 1} · ${A.trainCost(c.lv)} Esencia</button><small>Tienes ${P.ess || 0} ✨ · cada nivel cuesta un poco más (máximo ${cap} en esta forma)</small>`}</div></div></div>
    <div class="card ar-evo"><h3>Evolución ${c.f < 5 ? `→ <span class="muted">${c.f + 1 < 5 ? '???' : '¿Legendario?'}</span>` : '· ¡forma legendaria!'}</h3>
      <div class="ar-line big">${s.forms.map((n, f) => `<div class="${f === c.f ? 'cur' : ''}"><img src="${A.imgOf(s.id, f)}" class="${f > c.f ? 'sil' : ''}" alt=""><small>${f <= c.f ? esc(n) : '???'}</small></div>`).join('')}</div>
      ${c.f < 5 ? `<div class="ar-prog"><div><small>⬆️ Nivel ${c.lv} / ${cap} ${lvlOk ? '✅' : '(solo peleando)'}</small>${bar(c.lv, cap, '#5bc0ff')}${!lvlOk ? `<small class="muted">XP ${c.xp}/${A.xpNext(c.lv)}</small>` : ''}</div>
        <div><small>🎴 Goshuin ${c.evo} / ${cost} ${evoOk ? '✅' : ''}</small>${bar(c.evo, cost, '#e8453c')}<small class="muted">Te quedan ${fs.length} goshuin libres</small></div></div>
        <div class="grid2">${!fs.length && c.evo < cost ? '<button class="btn" id="gget">🎴 Conseguir goshuin</button>' : `<button class="btn ghost" id="off" ${c.evo >= cost || !fs.length ? 'disabled' : ''}>🎴 Ofrecer goshuin</button>`}<button class="btn ${lvlOk && evoOk ? 'glow' : ''}" id="evo" ${lvlOk && evoOk ? '' : 'disabled'}>✨ ¡Evolucionar!</button></div>
        ${fs.some(o => o.s.kind === 'gold') ? `<button class="btn ar-goldb" id="gold">🥇 Usar goshuin dorado: ¡evoluciona ya! <small>(tienes ${fs.filter(o => o.s.kind === 'gold').length})</small></button>` : ''}
        <p class="small muted">${!lvlOk ? `Necesita llegar al nivel ${cap} peleando` : ''}${!lvlOk && !evoOk ? ' y ' : ''}${!evoOk ? `${!lvlOk ? 'reunir' : 'Necesita'} ${cost - c.evo} goshuin más` : ''}${lvlOk && evoOk ? '¡Todo listo para evolucionar!' : '.'} Cada goshuin se usa una sola vez.</p>`
      : `<p>Tu criatura llegó a su forma final. Ahora puede subir hasta el nivel 60.</p>`}
    </div>
    <div class="card"><h3>Ataques <small class="muted">· 🥋 ${dj.left} puntos de dojo</small></h3>
      ${mv.map(id => { const m = A.MOVES[id], r = (c.ranks || {})[id] || 0, rc = A.RANK_COST[r]; return `<div class="ar-mv" style="--c:${m.t === 'neutro' ? '#d9a400' : TY[m.t].c}"><div><b>${esc(m.n)}</b> ${tyBadge(m.t)} <span class="ar-rk">${A.RANKS[r]}/X</span><span class="ar-rkbar"><i style="width:${(r + 1) * 10}%"></i></span><br><small>${m.pow ? `Poder ${Math.round(m.pow * A.rankPow(r))}` : m.heal ? `Cura ${Math.round(m.heal * 100 * A.rankPow(r))}%` : 'Mejora'} · 💎 ${m.ki} Ki · Precisión ${m.acc}%${m.d ? ' · ' + esc(m.d) : ''}${m.st ? ` · ${m.st}% de ${A.STATUS[TY[m.t].status].e} ${A.STATUS[TY[m.t].status].n.toLowerCase()}` : ''}</small></div>
        ${rc ? `<button class="btn sm ghost" data-rank="${id}" ${dj.left >= rc ? '' : 'disabled'}>🥋 Rango ${A.RANKS[r + 1]} · ${rc} min</button>` : '<small class="muted">Rango máximo (X)</small>'}</div>`; }).join('')}
      ${A.POOLS[s.t].slice([2, 3, 4, 5, 5, 5][c.f], 5).map((m, k) => { const f = [2, 3, 4, 5, 5, 5].findIndex(n => n > [2, 3, 4, 5, 5, 5][c.f] + k); return `<div class="ar-mv lock"><div><b>❓ ???</b> <span class="ar-q">${m.ki >= 7 ? 'ataque definitivo' : 'poder oculto'}</span><br><small>Se revela cuando evolucione a su forma ${f + 1}.</small></div><span class="ar-lk">🔒</span></div>`; }).join('')}
      <p class="small muted">🥋 Los puntos de dojo salen de los minutos extra que practicas después de cumplir tu plan del día.</p></div>
    <div class="card"><h3>🥋 Técnica de dojo</h3>${c.dojo ? `<p>Domina <b>${esc(A.MOVES[c.dojo].n)}</b> ${tyBadge(s.t)}.</p>` : `<div class="ar-mv lock"><div><b>❓ ???</b> <span class="ar-q">técnica de dojo</span><br><small>Con <b>${A.DOJO_COST} minutos</b> de práctica extra la aprende y se revela.</small></div><span class="ar-lk">🔒</span></div><button class="btn sm" id="dj" ${dj.left >= A.DOJO_COST ? '' : 'disabled'}>🥋 Entrenar (${A.DOJO_COST} min)</button>`}</div>
    <div class="card"><h3>✦ Técnica secreta</h3>${c.secret ? `<p>Conoce <b>${esc(A.MOVES[c.secret].n)}</b>: ${esc(A.MOVES[c.secret].d)}</p>` : '<p class="muted">Ofrece un goshuin especial para enseñarle una técnica secreta (solo una a la vez).</p>'}
      <div class="ar-secrets">${Object.entries(SPECIAL).map(([k, id]) => { const n = fs.filter(o => o.s.kind === k).length; const m = A.MOVES[id]; const seen = n || c.secret === id; return `<button class="btn sm ${n ? '' : 'ghost'} ${seen ? '' : 'ar-sil'}" data-secret="${k}" ${n && c.secret !== id ? '' : 'disabled'}>${k === 'exam' ? '合' : k === 'talk' ? '話' : '★'} ${seen ? esc(m.n) : '???'} <small>(${n})</small></button>`; }).join('')}</div>
      <p class="small muted">Sello de examen 合, de conversación 話 o de logro ★: cada uno revela una técnica secreta distinta.</p></div>
  </div>`, 'sheet');
  const reopen = () => { ov.remove(); creature(P, uid); };
  $('#bk', ov).onclick = () => { ov.remove(); back(P); };
  const tr = $('#trn', ov); if (tr) tr.onclick = () => { const cost = A.trainCost(c.lv); if ((P.ess || 0) < cost) { K.toast(`Te faltan ${cost - (P.ess || 0)} de Esencia. ¡Haz una lección!`); return; } P.ess -= cost; c.lv++; c.xp = 0; K.save(P.id); sfx.levelup(); K.announce && K.announce('Level up!'); const st = $('.ar-stage', ov); if (st) { st.classList.add('trainfx'); } setTimeout(() => { ov.remove(); creature(P, uid); }, 900); };
  K.spinIntro(ov);
  $('#rn', ov).onclick = () => { sfx.tap(); nameIt(P, uid, () => { ov.remove(); creature(P, uid); }); };
  $('#tm', ov).onclick = () => { sfx.tap(); if (a.team.includes(uid)) { if (a.team.length <= 1) { K.toast('Tu equipo necesita al menos una criatura'); return; } a.team = a.team.filter(x => x !== uid); } else if (a.team.length < 5) a.team.push(uid); K.save(P.id); reopen(); };
  const off = $('#off', ov); if (off) off.onclick = () => { ov.remove(); offer(P, uid); };
  const gg = $('#gget', ov); if (gg) gg.onclick = () => K.goGoshuin();
  const evo = $('#evo', ov); if (evo) evo.onclick = () => { ov.remove(); evolve(P, uid); };
  const gb = $('#gold', ov); if (gb) gb.onclick = () => { const q = overlay(`<div class="modal center"><div class="ar-gst">金</div><h3>¿Usar tu goshuin dorado?</h3><p>${esc(nameOf(c))} evolucionará <b>ahora mismo</b> a su forma siguiente, sin importar su nivel. Los goshuin que ya le diste se guardan.</p><div class="grid2"><button class="btn ghost" id="n">Todavía no</button><button class="btn" id="y">🥇 ¡Sí, evoluciona!</button></div></div>`);
    $('#n', q).onclick = () => q.remove(); $('#y', q).onclick = () => { const o = freeStamps(P).find(o => o.s.kind === 'gold'); if (!o) return; q.remove(); ov.remove(); o.s.used = uid; if (c.f >= 5 || Date.now() - evolving < 8000) return; const keep = c.evo || 0; evolve(P, uid, true); c.evo = Math.min(keep, A.COST[c.f] || 0); K.save(P.id); }; };
  const djb = $('#dj', ov); if (djb) djb.onclick = () => { if (A.dojoPts(P).left < A.DOJO_COST) return; c.dojo = A.DOJO[s.t].id; a.dojo.spent = (a.dojo.spent || 0) + A.DOJO_COST; K.save(P.id); sfx.levelup(); K.toast(`¡${nameOf(c)} aprendió ${A.DOJO[s.t].n}!`); reopen(); };
  $$('[data-rank]', ov).forEach(b => b.onclick = () => { const id = b.dataset.rank, r = (c.ranks || {})[id] || 0, rc = A.RANK_COST[r]; if (A.dojoPts(P).left < rc) return; c.ranks = c.ranks || {}; c.ranks[id] = r + 1; a.dojo.spent = (a.dojo.spent || 0) + rc; K.save(P.id); sfx.levelup(); K.toast(`¡${A.MOVES[id].n} sube a rango ${A.RANKS[r + 1]}!`); reopen(); });
  $$('[data-secret]', ov).forEach(b => b.onclick = () => { const k = b.dataset.secret; const o = freeStamps(P).find(o => o.s.kind === k); if (!o) return; o.s.used = uid; c.secret = SPECIAL[k]; K.save(P.id); sfx.stamp(); K.toast(`¡${nameOf(c)} aprendió ${A.MOVES[c.secret].n}!`); reopen(); });
};

// ---------- ofrecer goshuin ----------
const offer = (P, uid) => {
  const a = A.st(P), c = a.coll[uid], need = A.COST[c.f] - c.evo;
  const fs = freeStamps(P).filter(o => o.s.kind !== 'gold').reverse(); const sel = new Set();
  const ov = overlay(`<div class="ar-sheet"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">Ofrecer goshuin</h2></div>
    <p>Elige hasta <b>${need}</b> goshuin para ${esc(nameOf(c))}. <b>Cada goshuin solo se puede usar una vez.</b> Los especiales ✦ también pueden enseñar técnicas secretas, ¡piénsalo bien!</p>
    <div class="ar-stamps">${fs.map(o => `<button class="ar-stp ${o.s.kind === 'exam' || o.s.kind === 'talk' || o.s.kind === 'ach' ? 'sp' : ''}" data-i="${o.i}"><span>${esc(o.s.k || '印')}</span><small>${esc((o.s.t || '').slice(0, 22))}</small></button>`).join('')}</div>
    <div class="ar-offbar"><span id="cnt">0 / ${need}</span><button class="btn" id="go" disabled>🎴 Ofrecer</button></div></div>`, 'sheet');
  $('#bk', ov).onclick = () => { ov.remove(); creature(P, uid); };
  $$('[data-i]', ov).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (sel.has(i)) sel.delete(i); else if (sel.size < need) sel.add(i); else { K.toast('Ya elegiste los que necesita'); return; } sfx.tap(); b.classList.toggle('on', sel.has(i)); $('#cnt', ov).textContent = `${sel.size} / ${need}`; $('#go', ov).disabled = !sel.size; });
  $('#go', ov).onclick = async () => {
    const list = [...sel]; ov.remove();
    const anim = overlay(`<div class="ar-offer">${imgTag(c, 'big')}<div class="ar-fly" id="fly"></div><h2 id="ot">Ofreciendo goshuin…</h2></div>`, 'dark');
    for (const i of list) { const st = P.stamps[i]; st.used = uid; c.evo++; const f = document.createElement('div'); f.className = 'ar-flys'; f.textContent = st.k || '印'; $('#fly', anim).appendChild(f); sfx.stamp(); await sleep(520); }
    K.save(P.id); $('#ot', anim).textContent = `Progreso de evolución: ${c.evo} / ${A.COST[c.f]}`; sfx.bell(); await sleep(1300); anim.remove(); creature(P, uid);
  };
};

// ---------- animación de evolución ----------
let evolving = 0; // evita evolucionar dos veces mientras corre la animación
const evolve = async (P, uid, gold = false) => {
  if (Date.now() - evolving < 8000) return;
  const a = A.st(P), c = a.coll[uid]; if (!c || c.f >= 5 || (!gold && (c.lv < A.CAPS[c.f] || c.evo < A.COST[c.f]))) return c ? creature(P, uid) : back(P);
  evolving = Date.now();
  const s = A.sp(c.sp), from = { ...c };
  c.f++; c.evo = 0; c.xp = 0; a.dex = dexOf(P); K.save(P.id);
  const leg = c.f === 5;
  const ov = overlay(`<div class="ar-evoA ${leg ? 'leg' : ''}" style="--c:${TY[s.t].c}"><div class="raysW"><div class="rays"></div></div><div class="ar-evoS">${imgTag(from, 'big a')}${imgTag(c, 'big b')}</div><h2 id="et">¿Qué está pasando?</h2><p id="ep" class="muted"></p><button class="btn" id="ok" style="visibility:hidden">¡Increíble!</button></div>`, 'dark');
  const box = $('.ar-evoA', ov); sfx.bell(); await sleep(900);
  box.classList.add('evGo'); for (let i = 0; i < 10; i++) { K.tone && K.tone(300 + i * 90, 0, .18, 'triangle', .07); await sleep(260 - i * 18); }
  box.classList.add('evFlash'); sfx.fanfare(); await sleep(450);
  box.classList.add('evDone'); { const bi = $('.ar-evoS .b img', ov); if (bi) { const src0 = bi.src; const j = new Image(); j.onload = () => { bi.src = j.src; setTimeout(() => { bi.src = src0; }, 2600); }; j.src = A.face(c, 'joy'); } } K.announce && K.announce(leg ? 'Legendary form!' : 'Evolution complete!');
  $('.ar-evoS', ov).insertAdjacentHTML('afterend', `<div class="kdx-new">📕 KOTODEX #${dexNo(s.id)} · ${leg ? 'FORMA LEGENDARIA' : 'NUEVA FORMA ' + (c.f + 1) + ' de 6'}</div>`);
  $('#et', ov).innerHTML = leg ? `¡${esc(c.nick || s.forms[from.f])} alcanzó su forma <span class="ar-leg">LEGENDARIA</span>!` : `¡${esc(c.nick || s.forms[from.f])} evolucionó en ${esc(s.forms[c.f])}!`;
  const nm = A.POOLS[s.t][[2, 3, 4, 5, 5][from.f]];
  $('#ep', ov).textContent = from.f < 3 ? `Aprendió ${nm.n}. Ahora puede subir hasta el nivel ${A.CAPS[c.f]}.` : `Ahora puede subir hasta el nivel ${A.CAPS[c.f]}.`;
  $('#ok', ov).style.visibility = 'visible'; $('#ok', ov).onclick = () => { evolving = 0; ov.remove(); creature(P, uid); };
};

// ---------- rivales ----------
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const foe = (sp, lv) => { const c = { sp, f: A.formFor(lv), lv, xp: 0, ranks: {} }; if (lv >= 30 && rnd() < .3) c.secret = ['s_exam', 's_talk', 's_ach'][Math.floor(rnd() * 3)]; return c; };
const trainerSetup = (r, t, P) => {
  seed = 977 + r * 131 + t * 17;
  const boss = t === 4, lv = boss ? 12 + r * 8 : 4 + r * 8 + t * 2;
  const size = boss ? Math.min(5, 3 + r) : Math.min(5, 1 + Math.floor((t + r * 2) / 2));
  const home = A.SPECIES.find(s => s.zone === r);
  const pool = rivalPool(P);
  const team = []; for (let k = 0; k < size; k++) { const sp = (boss && k === size - 1 && home && owns(P, home.id)) ? home.id : pool[Math.floor(rnd() * pool.length)]; team.push(foe(sp, Math.max(3, lv - (size - 1 - k)))); }
  const [n, e] = TRAINERS[r][t];
  capForms(P, team); return { kind: 'trainer', r, t, boss, theme: r, foeName: n, foeEmoji: e, team, ai: boss ? 2 : t >= 2 ? 1 : 0 };
};
const wildSetup = (P) => {
  const a = A.st(P); seed = (Date.now() % 100000) + 7;
  const lvs = a.team.map(u => a.coll[u]).filter(Boolean).map(c => c.lv); const avg = Math.round(lvs.reduce((x, y) => x + y, 0) / Math.max(1, lvs.length));
  const n = 1 + Math.floor(rnd() * Math.min(3, a.team.length)); const team = [];
  for (let k = 0; k < n; k++) team.push(foe(rivalSp(P), Math.max(3, avg - 1 + Math.floor(rnd() * 3))));
  capForms(P, team); return { kind: 'wild', theme: Math.min(6, A.zonesDone(P)), foeName: 'Criaturas salvajes', foeEmoji: '🌿', team, ai: 0 };
};
// Hordas: oleadas cada vez más grandes y fuertes; tu equipo no se cura del todo entre oleadas
const hordeFoes = (n) => { seed = 7001 + n * 53 + (Date.now() % 997); const size = Math.min(8, 1 + Math.floor((n + 1) / 2)), lv = Math.min(80, 2 + Math.round(n * 2.2));
  const grunts = A.MINIONS.filter(m => !m.boss), team = [];
  for (let k = 0; k < size; k++) team.push(foe(grunts[Math.floor(rnd() * grunts.length)].id, Math.max(2, lv - Math.floor(rnd() * 3))));
  if (n % 5 === 0) team[team.length - 1] = foe('reybrote', lv + 4); // cada 5 oleadas llega el jefe
  team.forEach(c => { c.secret = null; }); return team; };
const hordeSetup = () => ({ kind: 'horde', wave: 1, theme: 5, foeName: 'Horda · Oleada 1', foeEmoji: '🌊', team: hordeFoes(1), ai: 1 });
const nextWave = async () => {
  const st = B.setup, foes = B.sides[1].mons; B.hKO = (B.hKO || 0) + foes.length; B.hXP = (B.hXP || 0) + foes.reduce((x, m) => x + 10 + m.c.lv * 4, 0);
  B.wave = (B.wave || 1) + 1; call('win'); if (sfx.fanfare) sfx.fanfare();
  const S = B.sides[0]; S.mons.forEach(m => { if (m.hp > 0) m.hp = Math.min(m.max, m.hp + Math.round(m.max * .2)); }); S.ki = Math.max(S.ki, 5); hud();
  const nf = hordeFoes(B.wave);
  const o = overlay(`<div class="modal center ar-wave"><div style="font-size:54px">🌊</div><h2>¡Oleada ${B.wave - 1} superada!</h2><p class="muted">Llevas <b>${B.hKO}</b> enemigos vencidos. Tu equipo recupera un poco de vida.</p><p><b>Oleada ${B.wave}</b>: llegan ${nf.length} enemigos de nivel ${Math.max(2, nf[0].lv - 2)} a ${Math.max(...nf.map(c => c.lv))}</p><button class="btn" id="go">¡A pelear!</button></div>`);
  await new Promise(r => { $('#go', o).onclick = () => { o.remove(); r(); }; });
  st.foeName = 'Horda · Oleada ' + B.wave; B.sides[1].name = st.foeName;
  B.sides[1].mons = nf.map((c, k) => mk(c, 'h' + B.wave + '-' + k)); B.sides[1].act = 0; B.sides[1].ki = 3 + Math.min(4, Math.floor(B.wave / 4)); B.sides[1].finCalled = false; B.sides[0].finCalled = false;
  msg(`🌊 ¡Llega la oleada ${B.wave}!`); await SC.setMon(1, B.sides[1].mons[0].c); B.sides[1].mons[0].seen = true; hud();
};
// 1 contra 1: una sola criatura por lado
const pickOne = (title, Q, then, back) => {
  const a = Q.arena || {}, list = Object.entries(a.coll || {});
  const ov = overlay(`<div class="ar-sheet"><div class="row"><button class="btn ghost sm" id="bk">← Volver</button><h2 style="margin:0 0 0 8px">${esc(title)}</h2></div>
    <div class="ar-team">${list.map(([u, c]) => card(u, c)).join('')}</div></div>`, 'sheet');
  $('#bk', ov).onclick = () => { ov.remove(); back && back(); };
  $$('[data-uid]', ov).forEach(b => b.onclick = () => { sfx.tap(); ov.remove(); then(b.dataset.uid); });
};
const soloPick = (P, others) => {
  const a = A.st(P);
  pickOne('¿Quién pelea?', P, (mine) => {
    const c = a.coll[mine];
    const ov = overlay(`<div class="modal"><h3>🥊 ${esc(nameOf(c))} contra…</h3>
      <button class="btn" id="pc" style="width:100%;margin:6px 0">🤖 La computadora</button>
      ${others.map(id => { const O = K.state.profiles[id]; return `<div class="ar-duel"><b>${esc(O.name)}</b><div class="grid2"><button class="btn sm" data-hot="${id}">🤝 Juntos en este aparato</button><button class="btn sm ghost" data-o="${id}">🤖 La compu maneja su criatura</button></div></div>`; }).join('')}
      <button class="btn ghost" id="x">Cancelar</button></div>`);
    $('#x', ov).onclick = () => ov.remove();
    $('#pc', ov).onclick = () => { ov.remove(); seed = (Date.now() % 100000) + 11; const sp = rivalSp(P); const f = foe(sp, c.lv); f.f = Math.min(5, c.f); capForms(P, [f]);
      startBattle(P, { kind: 'wild', solo: true, mine: [mine], theme: Math.floor(rnd() * 7), foeName: 'La computadora', foeEmoji: '🤖', team: [f], ai: 1 }); };
    $$('[data-o]', ov).forEach(b => b.onclick = () => { ov.remove(); const O = K.state.profiles[b.dataset.o];
      pickOne(`Criatura de ${O.name}`, O, (u) => startBattle(P, { kind: 'duel', solo: true, mine: [mine], theme: 7, foeName: O.name, foeEmoji: '🏠', team: [JSON.parse(JSON.stringify(O.arena.coll[u]))], ai: 1, oid: O.id }), () => soloPick(P, others)); });
    $$('[data-hot]', ov).forEach(b => b.onclick = () => { const O = K.state.profiles[b.dataset.hot];
      const go = () => { ov.remove(); pickOne(`${O.name}: elige tu criatura`, O, (u) => startBattle(P, { kind: 'duel', solo: true, hot: true, mine: [mine], theme: 7, foeName: O.name, foeEmoji: '🤝', team: [O.arena.coll[u]], uids: [u], ai: 0, oid: O.id }), () => soloPick(P, others)); };
      if (O.pin && K.askPin) K.askPin(go, { title: `Clave de ${O.name}`, sub: `${O.name} debe escribir su clave para aceptar el duelo`, ok: (v) => v === O.pin || v === K.state.settings.pin }); else go(); });
  });
};
// ---------- pelea en vivo entre dos aparatos ----------
const livePick = (P) => {
  const a = A.st(P), en = A.energy(P);
  if (en.left <= 0) { K.toast('Ya no tienes batallas hoy. ¡Haz una lección para ganar 3 más!'); return; }
  if (!a.team.filter(u => a.coll[u]).length) { K.toast('Arma tu equipo primero'); return; }
  const ov = overlay(`<div class="modal center ar-live"><h3>📡 Pelea en vivo</h3><p class="muted">Cada quien pelea desde su propio iPad o iPhone, al mismo tiempo.</p>
    <button class="btn" id="mk" style="width:100%;margin:6px 0">🏠 Crear sala</button>
    <div class="row" style="gap:8px;margin:6px 0"><input id="cd" maxlength="4" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters" style="flex:1;font-size:24px;letter-spacing:.3em;text-align:center;text-transform:uppercase;padding:10px;border-radius:14px;border:2px solid #d9cbb5"><button class="btn" id="jn">Unirme</button></div>
    <p class="small muted" id="lst">${K.live.relayReady() ? '✅ Relevo activado: funciona también con datos o en otra casa.' : 'Funciona mejor en el mismo Wi‑Fi. Para pelear desde otra casa, activa el relevo en Panel de padres.'}</p>
    <button class="btn ghost" id="x">Cancelar</button></div>`);
  let cancel = null; const st = (t) => { const e = $('#lst', ov); if (e) e.innerHTML = t; };
  $('#x', ov).onclick = () => { cancel && cancel(); ov.remove(); };
  const go = async (LV) => {
    cancel = () => LV.close(); st('📡 ¡Conectados! Preparando la pelea…');
    const team = a.team.filter(u => a.coll[u]).map(u => ({ u, c: JSON.parse(JSON.stringify(a.coll[u])) }));
    LV.send({ t: 'hello', v: K.VER, name: P.name, team });
    const h = await LV.recv('hello'); if (h.gone) { st('Se cortó la conexión.'); return; }
    if (h.v !== K.VER) st(`⚠️ Los aparatos tienen versiones distintas (${K.VER} y ${h.v}). Ciérrenla y ábranla otra vez si algo falla.`);
    let seed; if (LV.host) { seed = Math.floor(Math.random() * 1e9); LV.send({ t: 'go', seed }); } else { const g = await LV.recv('go'); if (g.gone) { st('Se cortó la conexión.'); return; } seed = g.seed; }
    ov.remove();
    startBattle(P, { kind: 'duel', live: LV, seed, theme: 6, foeName: h.name, foeEmoji: '📡', team: h.team.map(x => x.c), uids: h.team.map(x => 'r' + x.u), ai: 0 });
  };
  $('#mk', ov).onclick = async () => { $('#mk', ov).disabled = true; $('#jn', ov).disabled = true; st('Creando sala…');
    try { const LV = await K.live.host((code, stop) => { cancel = stop; $('#mk', ov).outerHTML = `<div class="ar-code">${code}</div><p>Dile este código a quien va a pelear contigo. Esperando…</p>`; }); await go(LV); }
    catch (e) { st('❌ ' + K.live.errText(e)); } };
  $('#jn', ov).onclick = async () => { const code = $('#cd', ov).value.trim().toUpperCase(); if (code.length !== 4) { K.toast('El código tiene 4 letras'); return; }
    $('#mk', ov).disabled = true; $('#jn', ov).disabled = true; st('Conectando…');
    try { const LV = await K.live.join(code); await go(LV); } catch (e) { st('❌ ' + K.live.errText(e)); $('#mk', ov).disabled = false; $('#jn', ov).disabled = false; } };
};
const duelPick = (P, others) => {
  const ov = overlay(`<div class="modal"><h3>⚔️ Duelo familiar</h3><p class="muted">Elige a quién retar y cómo pelear.</p>${others.map(id => { const O = K.state.profiles[id]; return `<div class="ar-duel"><b>${esc(O.name)}</b> <small class="muted">${(O.arena.team || []).length} criaturas</small><div class="grid2"><button class="btn sm" data-hot="${id}">🤝 Juntos en este aparato</button><button class="btn sm ghost" data-o="${id}">🤖 Contra su equipo</button></div></div>`; }).join('')}
    <p class="small muted">«Juntos»: cada quien elige su ataque en secreto y se pasan el aparato. «Contra su equipo»: la computadora maneja sus criaturas.</p><button class="btn ghost" id="x">Cancelar</button></div>`);
  $('#x', ov).onclick = () => ov.remove();
  $$('[data-o]', ov).forEach(b => b.onclick = () => { ov.remove(); const O = K.state.profiles[b.dataset.o]; const team = O.arena.team.map(u => O.arena.coll[u]).filter(Boolean).map(c => JSON.parse(JSON.stringify(c))); startBattle(P, { kind: 'duel', theme: 7, foeName: O.name, foeEmoji: '🏠', team, ai: 1, oid: O.id }); });
  $$('[data-hot]', ov).forEach(b => b.onclick = () => { const O = K.state.profiles[b.dataset.hot]; const go = () => { ov.remove(); const uids = O.arena.team.filter(u => O.arena.coll[u]); startBattle(P, { kind: 'duel', hot: true, theme: 7, foeName: O.name, foeEmoji: '🤝', team: uids.map(u => O.arena.coll[u]), uids, ai: 0, oid: O.id }); }; if (O.pin && K.askPin) K.askPin(go, { title: `Clave de ${O.name}`, sub: `${O.name} debe escribir su clave para aceptar el duelo`, ok: (v) => v === O.pin || v === K.state.settings.pin }); else go(); });
};

// ---------- motor de batalla ----------
const mk = (c, uid) => { const s = A.stats(c); return { uid, c, t: A.sp(c.sp).t, tr: A.trait(c), name: nameOf(c), ...s, max: s.hp, hp: s.hp, st: null, stT: 0, buf: { atk: 0, def: 0, acc: 0 }, moves: A.movesFor(c), seen: false, first: true }; };
const trK = (S, m, t) => m && m.tr === t ? (S.syn && S.syn.hermanos && S.syn.hermanos.includes(t) ? 1.5 : 1) : 0;
const WX = () => (B && B.wx) || {};
const act = (S) => S.mons[S.act];
const RR = (S) => (S && S.rng) ? S.rng() : Math.random();
const PKOF = { puri: 'heal', gobi: 'atk', seti: 'st:enraizado', rai: 'spd', quetzi: 'ki', drako: 'st:quemado', khepri: 'def', koral: 'enter', loto: 'calm', aurora: 'st:paralizado' };
const bench = (S, id) => { const pk = PKOF[id] || id; const n = S.mons.filter((m, k) => k !== S.act && m.hp > 0 && A.bk(m.c) === pk).length; return n >= 2 && S.syn && S.syn.eco ? 2 : n ? 1 : 0; };
const lider = (S) => S.mons.some((m, k) => k !== S.act && m.hp > 0 && m.tr === 'lider') ? 1.06 : 1;
const spdOf = (S) => { const m = act(S); return m.spd * (m.st === 'empapado' ? .5 : 1) * (1 + .1 * bench(S, 'rai')) * (1 + .15 * trK(S, m, 'veloz')); };
const tierOf = (mv) => 'sd'.includes(mv.id[0]) ? 3 : mv.ki >= 7 ? 4 : mv.ki >= 4 ? 3 : mv.ki >= 2 ? 2 : 1;
const calc = (S, O, mv, rand = true) => {
  const a = act(S), d = act(O), kD = A.kOf(d.c);
  const ref = 60 * 1.6 * kD + 15;
  const atk = a.atk * (1 + .25 * a.buf.atk) * (a.st === 'maldito' ? .7 : 1) * (1 + .1 * bench(S, 'gobi')) * lider(S) * (S.syn && S.syn.arcoiris ? 1.08 : 1) * (a.hp / a.max < .4 ? 1 + .25 * trK(S, a, 'furia') : 1);
  const def = d.def * (1 + .25 * d.buf.def) * (1 + .1 * bench(O, 'khepri')) * lider(O) * (O.syn && O.syn.arcoiris ? 1.08 : 1) * (1 + .12 * trK(O, d, 'coraza'));
  let type = mv.t === 'neutro' ? 1 : A.mult(mv.t, d.t); if (mv.sure) type = Math.max(1, type);
  const W = WX(), wx = mv.t === W.up ? 1.2 : mv.t === W.down ? .85 : 1, pack = S.syn && S.syn.manada && S.syn.manada.includes(mv.t) ? 1.15 : 1;
  const stab = (mv.t === a.t ? 1.15 : 1) * wx * pack * (mv.desp && a.hp / a.max < .4 ? 2 : 1) * (a.first ? 1 + .3 * trK(S, a, 'primer') : 1);
  const crit = rand && RR(S) < (mv.crit || .06) + .12 * trK(S, a, 'suerte') + (S.syn && S.syn.volcan ? .1 : 0) + (W.crit || 0);
  const rank = A.rankPow(((a.c.ranks || {})[mv.id]) || 0);
  const x = .15 * mv.pow / 40 * ref * Math.pow(atk / def, 1.1) * type * stab * (crit ? 1.5 : 1) * rank * (rand ? .88 + RR(S) * .12 : .94);
  return { n: Math.max(1, Math.round(x)), type, crit };
};
const aiPick = (B, si) => {
  const S = B.sides[si], O = B.sides[1 - si], me = act(S), op = act(O);
  if (S.ai >= 1 && me.hp / me.max > .3 && A.mult(op.t, me.t) === 2 && !((S.swT || 0) > B.turn)) {
    const k = S.mons.findIndex((m, k) => k !== S.act && m.hp > 0 && A.mult(op.t, m.t) < 1);
    if (k >= 0 && Math.random() < (S.ai === 2 ? .65 : .3)) { S.swT = B.turn + 3; return { kind: 'switch', to: k }; }
  }
  if (S.ai >= 1 && !((S.swT || 0) > B.turn) && me.moves.every(id => { const m = A.MOVES[id]; return !m.pow || m.t === 'neutro' || A.mult(m.t, op.t) < 1; })) {
    const k = S.mons.findIndex((m, k) => k !== S.act && m.hp > m.max * .3 && A.POOLS[m.t] && A.mult(m.t, op.t) >= 1);
    if (k >= 0 && Math.random() < .7) { S.swT = B.turn + 3; return { kind: 'switch', to: k }; }
  }
  let best = me.moves[0], bv = -1;
  const hasUlt = me.moves.some(id => A.MOVES[id].ki >= 7);
  for (const id of me.moves) {
    const mv = A.MOVES[id]; if (mv.ki > S.ki) continue; let v;
    if (mv.pow > 0) { const d = calc(S, O, mv, false).n; v = Math.min(d, op.hp) * (mv.sure ? 1 : mv.acc / 100); if (d >= op.hp) v += 40; if (mv.st && !op.st) v += 6; }
    else if (mv.heal) v = me.hp / me.max < .45 ? me.max * mv.heal * .9 * Math.pow(.6, me.healN || 0) : 2;
    else v = me.hp / me.max > .6 && !me.buf[mv.buff] ? 14 : 1;
    if (S.ai === 2 && hasUlt && mv.ki > 0 && mv.ki < 7 && S.ki + 2 >= 7 && op.hp > (me.vunit || me.max) * .25) v *= .6;
    v *= S.ai === 0 ? (.55 + Math.random() * .9) : S.ai === 1 ? (.85 + Math.random() * .3) : 1;
    if (v > bv) { bv = v; best = id; }
  }
  return { kind: 'move', id: best };
};

let B = null, SC = null, busy = false; K._dbgB = () => B; K._trainer = (r, t) => startBattle(K.cur(), trainerSetup(r, t, K.cur()));
const startBattle = async (P, setup) => {
  const a = A.st(P), en = A.energy(P);
  if (en.left <= 0) { K.toast('Ya no tienes batallas hoy. ¡Haz una lección para ganar 3 más!'); return; }
  const team = (setup.mine || a.team).filter(u => a.coll[u]); if (!team.length) { K.toast('Arma tu equipo primero'); return; }
  if (setup.kind === 'villain') { const r = A.raidMine(P, setup.wk); r.days = r.days || {}; if ((r.days[K.today()] || 0) >= A.RAID_DAY && !A.tester(P)) { K.toast('Ya atacaste 3 veces hoy. ¡Vuelve mañana!'); return; } r.days[K.today()] = (r.days[K.today()] || 0) + 1; }
  a.fought[K.today()] = (a.fought[K.today()] || 0) + 1; const ks = Object.keys(a.fought).sort(); while (ks.length > 8) delete a.fought[ks.shift()]; K.save(P.id);
  const me = { name: P.name, mons: team.map(u => mk(a.coll[u], u)), act: 0, ki: 3, ai: 0, player: true };
  const op = { name: setup.foeName, mons: setup.team.map((c, k) => mk(c, setup.uids ? setup.uids[k] : 'f' + k)), act: 0, ki: 3, ai: setup.ai };
  [me, op].forEach(S => { S.syn = A.synOf(S.mons.map(m => m.c)); if (S.mons.some(m => A.bk(m.c) === 'ki')) S.ki = 4; if (S.mons.some(m => m.tr === 'sabio')) S.ki += 1; });
  if (setup.kind === 'villain') { const v = op.mons[0]; v.max = setup.max; v.hp = setup.hp0; v.vunit = setup.unit; }
  B = { P, setup, sides: [me, op], turn: 1, over: false }; if (A.tiempo) A.tiempo.reset();
  if (setup.live) { const h = K.live.rng(setup.seed + 1), g = K.live.rng(setup.seed + 2); me.rng = setup.live.host ? h : g; op.rng = setup.live.host ? g : h; B.shared = K.live.rng(setup.seed + 3); me.ai = op.ai = 0;
    B.wxr = B.shared();
    setup.live.onGone = () => { if (B && !B.over && setup.live === (B.setup || {}).live) { msg(`📡 ${esc(setup.foeName)} se desconectó`); } }; }
  B.wx = setup.kind === 'villain' ? A.WEATHER[A.WEATHER.length - 1] : (window.KOTO_WX && A.WEATHER.find(w => w.id === window.KOTO_WX)) || A.weatherFor(B.wxr != null ? B.wxr : Math.random());
  K.inLesson = true;
  const ov = overlay(`<div class="ar-bt"><div id="ar3d" class="ar-3d"></div><div class="ar-vig"></div>
    <div class="ar-head"><div class="ar-round"></div><div class="ar-plate me" id="pl0"></div><div class="ar-plate foe" id="pl1"></div></div>
    <div class="ar-msg" id="msg"></div><div class="ar-ban" id="ban"></div><div class="ar-lbox"><i></i><i></i></div>
    <div class="ar-ctrl" id="ctrl"></div><button class="ar-x" id="flee" aria-label="Rendirse">✕</button></div>`, 'bt');
  const host = $('#ar3d', ov);
  try { if (!A.webgl) throw 0; SC = new A.Scene(host, setup.theme); } catch (e) { SC = new Flat(host, setup.theme); }
  $('#flee', ov).onclick = () => { if (busy) return; confirmFlee(); };
  if (setup.kind === 'villain') { $('.ar-bt', ov).classList.add('vil'); vMusic.start(); }
  hud(); msg(setup.kind === 'villain' ? `👹 ¡${esc(setup.foeName)} aparece! Tienes ${setup.turns} turnos para hacerle todo el daño que puedas` : `${setup.foeEmoji} ${esc(setup.foeName)} te reta a una batalla`);
  busy = true; K.announcePreload && K.announcePreload(Object.values(CALLS).map(c => c[0]).concat(['Ultimate power!', 'Final strike!']));
  if (window.KCINE && !window.KCINE.off()) { const KJ = { duel: ['決闘', 'Duelo familiar'], villain: ['討伐', 'Jefe de la semana'], tower: ['塔', 'Torre del Desafío'], horde: ['群', 'Horda'], wild: ['野生', 'Criaturas salvajes'], trainer: ['対戦', '¡Batalla!'] }[setup.kind] || ['対戦', '¡Batalla!'];
    await window.KCINE.versus({ l: { img: A.img(me.mons[0].c), name: P.name, sub: me.mons[0].name, color: TY[me.mons[0].t].c }, r: { img: A.img(op.mons[0].c), name: setup.foeName, sub: op.mons[0].name, color: TY[op.mons[0].t].c, flip: true }, kanji: KJ[0], title: KJ[1], ms: 2200 }, null); await sleep(120);
  } else {
    const vs = document.createElement('div'); vs.className = 'ar-vs';
    vs.innerHTML = `<div class="l" style="--c:${TY[me.mons[0].t].c}"><img src="${A.img(me.mons[0].c)}" alt=""><b>${esc(P.name)}</b></div><div class="v">VS</div><div class="r" style="--c:${TY[op.mons[0].t].c}"><img src="${A.img(op.mons[0].c)}" alt=""><b>${setup.foeEmoji || ''} ${esc(setup.foeName)}</b></div>`;
    $('.ar-bt', ov).appendChild(vs); if (K.noise && K.sfx.on) { K.noise(0, .5, .4, 160); K.tone(80, 0, .6, 'sine', .4, 40); K.tone(1200, .35, .25, 'square', .04, 300); }
    await sleep(1700); vs.classList.add('out'); setTimeout(() => vs.remove(), 500);
    await sleep(500);
  } await SC.setMon(1, op.mons[0].c); op.mons[0].seen = true; hud();
  await sleep(250); await SC.setMon(0, me.mons[0].c); me.mons[0].seen = true; enterHeal(me); hud();
  msg(`¡Adelante, ${esc(me.mons[0].name)}!`); call('start');
  await A.battleIntro(ov, B); busy = false; loop();
};
const confirmFlee = () => { const o = overlay(`<div class="modal center"><h3>¿Rendirte?</h3><p class="muted">Tus criaturas no ganarán experiencia en esta batalla.</p><div class="grid2"><button class="btn ghost" id="n">Seguir peleando</button><button class="btn red" id="y">Rendirme</button></div></div>`); $('#n', o).onclick = () => o.remove(); $('#y', o).onclick = () => { o.remove(); if (B && B.setup.live) B.setup.live.send({ t: 'act', n: B.turn, a: { kind: 'flee' } }); endBattle(false, true); }; };
const msg = (t) => { const m = $('#msg'); if (m) { m.innerHTML = t; m.classList.remove('in'); void m.offsetWidth; m.classList.add('in'); } };
// Un único cálculo para la vista previa y la curación real. Se presenta
// solo la vida recuperable, aunque la técnica supere el máximo.
const healAmount = (S, m, mv, rank) => Math.round((m.vunit || m.max) * mv.heal * rank *
  Math.pow(.6, m.healN || 0) * (S.syn && S.syn.santuario ? 1.3 : 1));
const aimOf = (m, mv) => mv.acc + (WX().acc || 0) - 10 * (m.buf.acc || 0);
const plate = (S, i) => {
  const m = act(S); const pct = Math.max(0, m.hp / m.max * 100); const col = pct > 50 ? '#3ddc84' : pct > 20 ? '#ffc21a' : '#ff4d4d';
  return `<div class="ar-owner" style="--element:${TY[m.t].c}"><img src="${A.img(m.c)}" alt=""><strong>${B.setup.hot || i ? esc(S.name) : 'Tú'}</strong></div>
  <div class="ar-info"><div class="ar-pn"><b>${esc(m.name)}</b> <small>Nv ${m.c.lv}</small> ${tyBadge(m.t)} ${m.st ? `<span class="ar-stt" title="${A.STATUS[m.st].d}">${A.STATUS[m.st].n}</span>` : ''}${m.buf.atk ? ' <span class="ar-stt">Atq ' + (m.buf.atk > 0 ? '+' : '') + m.buf.atk + '</span>' : ''}${m.buf.def ? ' <span class="ar-stt">Def +' + m.buf.def + '</span>' : ''}</div>
  <div class="ar-hp" style="--life:${pct}%;--ink:${col}"><i></i></div><div class="ar-pf"><span>${S.mons.map((x, k) => `<em class="${x.hp <= 0 ? 'ko' : k === S.act ? 'on' : ''}"></em>`).join('')}</span><span>Vida <b>${Math.ceil(m.hp)}</b> / ${m.max}</span></div>
  <div class="ar-ki">${Array.from({ length: 10 }, (_, k) => `<i class="${k < S.ki ? 'on' : ''}"></i>`).join('')}<small>Ki ${S.ki}</small></div></div>`;
};
const hud = () => {
  if (!B) return;
  const round = $('.ar-head .ar-round');
  if (round) round.innerHTML = 'Turno<b>' + (B.setup.kind === 'villain' ? Math.min(B.turn, B.setup.turns) + '/' + B.setup.turns : B.turn) + '</b>';
  for (let i = 0; i < 2; i++) {
    const card = $('#pl' + i), side = B.sides[i];
    if (!card) continue;
    // La posición también se reutiliza entre oleadas. La identidad evita
    // animar del último punto de un rival a la vida completa del siguiente.
    card.dataset.slot = side.act;
    if (card._activeMon !== act(side)) {
      card._activeMon = act(side);
      card.innerHTML = plate(side, i);
    } else {
      // No separar la barra ni el retrato del DOM. Así siguen activos el
      // rastro de vida perdida y la expresión incluso ante varios hud().
      const fresh = document.createElement('div');
      fresh.innerHTML = plate(side, i);
      for (const sel of ['.ar-pn', '.ar-pf', '.ar-ki']) {
        const prev = card.querySelector(sel), next = fresh.querySelector(sel);
        if (!prev.isEqualNode(next)) prev.replaceWith(next);
      }
      card.querySelector('.ar-hp').style.cssText = fresh.querySelector('.ar-hp').style.cssText;
    }
  }
  if (SC && SC.setMood) [0, 1].forEach(i => { const s = B.sides[i], m = s && s.mons[s.act]; if (m) SC.setMood(i, m.hp / m.max); }); [0, 1].forEach(i => { const s = B.sides[i], m = s && s.mons[s.act]; if (m && m.c && !m._pre) { m._pre = ['atk', 'hurt', 'joy', 'tired'].map(e => { const im = new Image(); im.src = A.face(m.c, e); return im; }); } }); };
const loop = async () => {
  while (B && !B.over) {
    if (B.setup.live) { const LV = B.setup.live, n = B.turn; if (window.KOTO_PEER) (K._liveLog = K._liveLog || []).push(JSON.stringify([n, B.sides.map(S => [S.act, S.ki, S.mons.map(m => [m.name, m.hp, m.st])])])); const a0 = await controls(0); if (!B || B.over) return;
      actor(-1); LV.send({ t: 'act', n, a: a0 }); const c = $('#ctrl'); if (c) { c.classList.add('wait'); } msg(`📡 Esperando a que ${esc(B.setup.foeName)} elija…`);
      const r = await LV.recv('act'); if (!B || B.over) return; if (r.gone) { await endBattle(true, false, 'gone'); return; }
      if (r.a && r.a.kind === 'flee') { msg(`🏳️ ${esc(B.setup.foeName)} se rindió`); await sleep(1200); await endBattle(true, false, 'flee'); return; }
      await turn(a0, r.a); continue; }
    if (B.setup.hot) await cover(0);
    const a0 = await controls(0); if (!B || B.over) return;
    let a1; if (B.setup.hot) { await cover(1); a1 = await controls(1); } else a1 = aiPick(B, 1);
    if (!B || B.over) return; await turn(a0, a1);
  }
};
const cover = (si) => new Promise(res => { const c = $('#ctrl'); if (c) c.innerHTML = ''; const o = overlay(`<div class="modal center"><h3>Turno de ${esc(B.sides[si].name)}</h3><p class="muted">Pásale el aparato. Que ${si ? 'el otro jugador' : 'tu rival'} no vea tu ataque.</p><button class="btn" id="go">¡Listo, elijo yo!</button></div>`); $('#go', o).onclick = () => { o.remove(); res(); }; });
// Se marca al jugador que elige y, al resolver, al que realmente actúa
// tras aplicar prioridad y velocidad. Los retratos se renuevan con hud().
const actor = (side, label = '') => {
  for (let i = 0; i < 2; i++) {
    const plate = $('#pl' + i);
    if (!plate) continue;
    plate.classList.toggle('acting', i === side);
    if (i === side) plate.dataset.action = label;
    else delete plate.dataset.action;
  }
};
const controls = (si = 0) => new Promise(res => {
  const c = $('#ctrl'); if (!c || !B || B.over) return res(null);
  c.classList.remove('wait'); actor(si, 'Elige un poder');
  const S = B.sides[si], O = B.sides[1 - si], me = act(S), op = act(O), fin = canFinish(si);
  if (fin && !S.finCalled) { S.finCalled = true; call('ready'); }
  c.innerHTML = `${fin ? (B.setup.kind === 'villain' ? '<button class="ar-fin" data-fin>GOLPE KOTODAMA<small>Una vez por ataque: responde bien y le quitas mucha vida</small></button>' : '<button class="ar-fin" data-fin>GOLPE FINAL KOTODAMA<small>Responde bien en inglés para rematar</small></button>') : ''}<div class="ar-moves">${me.moves.map(id => { const m = A.MOVES[id], ok = m.ki <= S.ki; const e = m.pow ? (m.t === 'neutro' ? 1 : m.sure ? Math.max(1, A.mult(m.t, op.t)) : A.mult(m.t, op.t)) : 0; const r = (me.c.ranks || {})[id] || 0;
    // Igual que la IA, sin gastar el azar sincronizado de los duelos.
    if (A.moveBtn) return A.moveBtn(m, id, { ok, e, r, ki: S.ki,
      damage: m.pow ? calc(S, O, m, false).n : 0,
      heal: !m.pow && m.heal ? Math.min(me.max - me.hp, healAmount(S, me, m, A.rankPow(r))) : 0,
      aim: Math.max(0, Math.min(100, aimOf(me, m))) });
    return `<button class="ar-mb ${ok ? '' : 'no'} ${m.ki >= 7 ? 'ult' : ''}" data-mv="${id}" style="--c:${m.t === 'neutro' ? '#d9a400' : TY[m.t].c}" ${ok ? '' : 'disabled'}><b>${esc(m.n)}${r ? ' ' + A.RANKS[r] : ''}</b><small>💎${m.ki} · ${m.pow ? 'Poder ' + Math.round(m.pow * A.rankPow(r)) : m.heal ? 'Cura' : 'Mejora'}</small>${e === 2 ? '<em class="good">¡Súper eficaz!</em>' : e === .5 ? '<em class="bad">Poco eficaz</em>' : ''}</button>`; }).join('')}</div>
    <div class="ar-sw">${S.mons.map((m, k) => k === S.act ? '' : `<button data-sw="${k}" ${m.hp > 0 ? '' : 'disabled'} aria-label="Cambiar a ${esc(m.name)}"><img src="${A.img(m.c)}" alt=""><i style="width:${m.hp / m.max * 100}%"></i></button>`).join('')}${S.mons.length > 1 ? '<small>Cambiar</small>' : ''}</div>`;
  SC?.frameChoices?.(c);
  const selected = () => { sfx.tap(); c.classList.add('wait'); SC?.frameChoices?.(null); };
  $$('[data-mv]', c).forEach(b => b.onclick = () => { if (busy || c.classList.contains('wait')) return; selected(); res({ kind: 'move', id: b.dataset.mv }); });
  $$('[data-sw]', c).forEach(b => b.onclick = () => { if (busy || c.classList.contains('wait')) return; selected(); res({ kind: 'switch', to: +b.dataset.sw }); });
  const fb = $('[data-fin]', c);
  // Con siete técnicas el remate ocupa la última celda sin añadir otra fila.
  if (fb && me.moves.length === 7) $('.ar-moves', c).appendChild(fb);
  if (fb) fb.onclick = () => { if (busy || c.classList.contains('wait')) return; selected(); quiz(si).then(ok => res({ kind: 'fin', ok })); };
});
const canFinish = (si) => { if (B.setup.kind === 'villain') { const S = B.sides[si]; return si === 0 && !S.vfin && B.turn >= 3 && act(S).hp > 0 && act(B.sides[1]).hp > 0; } const O = B.sides[1 - si], op = act(O); return op.hp > 0 && op.hp <= op.max * .22 && O.mons.filter(m => m.hp > 0).length === 1 && act(B.sides[si]).hp > 0; };
// reto de idioma para el Golpe Final: una palabra que ya practicaste
const quiz = (si) => new Promise(res => {
  const Q = si && B.setup.hot ? K.state.profiles[B.setup.oid] : B.P; if (!Q) return res(true);
  const all = K.items(Q), good = (id) => all[id] && all[id].es && all[id].tgt && all[id].ty !== 's' && all[id].tgt.length < 26;
  let ids = Object.keys(Q.srs || {}).filter(good); if (ids.length < 6) ids = ids.concat(Object.keys(all).filter(good).slice(0, 40));
  ids = [...new Set(ids)]; if (ids.length < 3) return res(true);
  const sh = (x) => x.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const pool = sh(ids), it = all[pool[0]], opts = [it];
  for (const id of pool.slice(1)) { const x = all[id]; if (opts.length < 3 && !opts.some(o => o.tgt === x.tgt || o.es === x.es)) opts.push(x); }
  const o3 = sh(opts), ja = Q.lang === 'ja', voice = (K.catalog(Q.lang) || {}).voice || 'en-US', T0 = Q.kid ? 10 : 8; let left = T0, done = false;
  const o = overlay(`<div class="modal center ar-quiz"><div class="ar-qh">⚡ GOLPE FINAL KOTODAMA</div><p class="muted" style="margin:6px 0">${esc(Q.name)}, ¿cómo se dice en ${K.lang(Q.lang).low}?</p><h2 style="margin:4px 0 10px">«${esc(it.es)}»</h2><div class="ar-qt"><i id="qt"></i></div><div class="ar-qo">${o3.map((x, k) => `<button class="btn" data-q="${k}">${esc(x.tgt)}</button>`).join('')}</div></div>`);
  const end = (k) => { if (done) return; done = true; clearInterval(iv); const ok = k >= 0 && o3[k] === it;
    $$('[data-q]', o).forEach((b, j) => { b.disabled = true; if (o3[j] === it) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); });
    if (ok) sfx.correct(); else sfx.wrong(); try { K.speak(it.tgt, voice); } catch (e) { }
    setTimeout(() => { o.remove(); res(ok); }, ok ? 1000 : 2000); };
  const iv = setInterval(() => { left -= .1; const b = $('#qt', o); if (b) b.style.width = Math.max(0, left / T0 * 100) + '%'; if (left <= 0) end(-1); }, 100);
  $$('[data-q]', o).forEach(b => b.onclick = () => end(+b.dataset.q));
});
const doFinisher = async (si, ok) => {
  const S = B.sides[si], O = B.sides[1 - si], me = act(S), op = act(O); if (op.hp <= 0) return;
  if (B.setup.kind === 'villain') S.vfin = true;
  if (!ok) { S.combo = 0; msg(`¡Respuesta equivocada! ${esc(op.name)} resiste el golpe final`); floatTxt(1 - si, '¡Resistió!', 'miss'); await SC.miss(1 - si); await sleep(500); return; }
  const bt = $('.ar-bt'); B.finFx = true; S.finished = true;
  msg(`${esc(me.name)} desata el <b>Golpe Final Kotodama</b>`);
  bt.classList.add('cine', 'fin'); const kj = document.createElement('div'); kj.className = 'ar-kanji'; kj.textContent = '言霊'; bt.appendChild(kj); K.announce && K.announce('Final strike!');
  await sleep(700);
  // El propio impacto 3D ilumina la escena sin tapar el combate con una pantalla blanca.
  if (SC.finisher && B.setup.kind !== 'villain') await SC.finisher(si, me.t); else { await SC.attack(si, me.t, 4); if (B.setup.kind === 'villain') { await SC.hitMon(1 - si, true); await SC.camHome(500); } }
  const vd = B.setup.kind === 'villain' ? Math.min(op.hp, Math.round(B.setup.unit * A.RAID_FIN)) : 0;
  op.hp = vd ? op.hp - vd : 0; hud(); kj.remove(); bt.classList.remove('cine', 'fin', 'wflash');
  call('fin'); floatTxt(1 - si, vd ? '-' + Math.round(vd / B.setup.unit * 100) + ' ❤️' : 'K.O.', 'super'); if (vd) faceIn(1 - si, op, 'hurt', 1600); await sleep(1500);
};
// Un solo sello por receptor, anclado a su barra para que siga legible
// incluso cuando un primer plano saca a la criatura del encuadre.
const resultStamp = (i, delta, r, guard, held) => {
  const card = $('#pl' + i);
  if (!card) return;
  const side = i ? 'foe' : 'me', host = card.parentNode;
  host.querySelector('.ar-impact.' + side)?.remove();
  const stamp = document.createElement('div');
  const details = [];
  if (r) {
    if (r.hits) details.push(r.hits + ' golpes');
    if (r.crit) details.push('¡Crítico!');
    if (guard) details.push(guard === 'p' ? 'Bloqueo perfecto' : 'Cubierto');
    if (held) details.push('Tenaz');
  }
  const title = !r ? 'Curación' : r.type === 2 ? '¡Súper eficaz!' : r.type < 1 ? 'Poco eficaz' : 'Daño';
  stamp.className = 'ar-impact ' + side + (!r ? ' heal' : r.crit || r.type === 2 ? ' strong' : '');
  stamp.setAttribute('role', 'status');
  stamp.innerHTML = `<b>${delta === 0 ? 'Vida llena' : delta > 0 ? '+' + delta : '−' + Math.abs(delta)}</b>
    <span>${title}${details.length ? '<small>' + details.join(' · ') + '</small>' : ''}</span>`;
  host.appendChild(stamp);
  setTimeout(() => stamp.remove(), 1550);
};
const floatTxt = (i, t, cls) => { if (!SC || !SC.monTop) return; const p = SC.monTop(i); const e = document.createElement('div'); e.className = 'ar-float kp ' + (cls || ''); e.innerHTML = t; e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1500); };
const banner = (mv, si, tier) => {
  const b = $('#ban'); if (!b) return; const col = mv.t === 'neutro' ? '#ffd45a' : TY[mv.t].c;
  b.className = 'ar-ban ' + (tier >= 4 ? 'ult' : 'on') + (si ? ' foe' : ''); b.style.setProperty('--c', col); b.innerHTML = `<span>${esc(act(B.sides[si]).name)}${tier >= 4 ? ' · Definitivo' : ''}</span><b>${esc(mv.n)}</b>`;
  if (tier >= 4) { $('.ar-bt').classList.add('cine'); K.announce && K.announce('Ultimate power!'); }
  setTimeout(() => { b.className = 'ar-ban'; $('.ar-bt') && $('.ar-bt').classList.remove('cine'); }, tier >= 4 ? 2300 : 1200);
};
const setStatus = (O, m, st) => {
  if (!st || m.st || m.hp <= 0) return false;
  if ((st === 'maldito' || st === 'aturdido') && bench(O, 'loto')) { msg(`La calma de la banca protege a ${esc(m.name)}`); return false; }
  m.st = st; m.stT = st === 'aturdido' ? 1 : 3; return true;
};
const doMove = async (si, id) => {
  const S = B.sides[si], O = B.sides[1 - si], me = act(S), op = act(O), mv = A.MOVES[id];
  if (mv.ki > S.ki) return; S.ki -= mv.ki; hud();
  if (SC) SC._mv = id; // arena-poderes.js: efecto y animación propios también en curas, mejoras y bajadas
  if (me.st === 'aturdido') { msg(`💫 ${esc(me.name)} está aturdido y pierde el turno`); me.st = null; await sleep(1000); hud(); return; }
  if (me.st === 'paralizado' && RR(S) < .25) { msg(`⚡ ${esc(me.name)} está paralizado y no puede moverse`); await sleep(1000); return; }
  const tier = tierOf(mv), rk = A.rankPow(((me.c.ranks || {})[id]) || 0);
  msg(`${esc(me.name)} usa <b>${esc(mv.n)}</b>`);
  if (mv.pow > 0) {
    const dodge = !mv.sure && RR(S) < .08 * trK(O, op, 'esquivo');
    let hit = !dodge && (mv.sure || RR(S) * 100 < aimOf(me, mv));
    if (tier >= 3) await cutIn(me, mv, si); else faceIn(si, me, 'atk', 1300);
    // arena-tiempo.js: golpe a tiempo (tu ataque) y «¡Cúbrete!» (ataque de la compu); nunca en peleas en vivo
    let tq = null, gq = null, foeP = false; const TM = A.tiempo;
    if (TM && TM.on() && !B.setup.live && SC && SC.monTop) {
      if (si === 0 || B.setup.hot) { tq = await TM.ring({ kind: 'atk', at: () => SC.monTop(si) }); if (!B || B.over) return; }
      else { gq = await TM.ring({ kind: 'grd', at: () => SC.monTop(0) }); if (!B || B.over) return; foeP = RR(S) < [.15, .25, .35][S.ai | 0]; }
      const tm = B.tm = B.tm || { p: 0, g: 0, n: 0 }; if (si === 0) { tm.n++; if (tq === 'p') tm.p++; else if (tq === 'g') tm.g++; } else { tm.n++; if (gq === 'p') tm.p++; else if (gq === 'g') tm.g++; }
      if (tq === 'p' && !dodge) hit = true;
    }
    const guard = gq === 'p' || gq === 'g' ? gq : null;
    const cue = { hit, guard, combo: (S.combo || 0) + 1 };
    await SC.attack(si, mv.t, tier, () => banner(mv, si, tier), mv.id, cue);
    if (!hit) {
      S.combo = 0; call('miss');
      floatTxt(1 - si, dodge ? '¡Esquiva!' : '¡Falló!', 'miss');
      if (!cue.evaded) await SC.miss(1 - si); // escena plana o sin animación
      msg(dodge ? '¡' + esc(op.name) + ' lo esquivó!' : '¡El ataque de ' + esc(me.name) + ' pasó de largo!');
      await sleep(500); await SC.camHome(); return;
    }
    const r = calc(S, O, mv); me.first = false;
    if (mv.hits) { const nh = mv.hits[0] + Math.floor(RR(S) * (mv.hits[1] - mv.hits[0] + 1)); r.n = Math.round(r.n * nh); r.hits = nh; }
    { const k = (tq === 'p' ? 1.25 : tq === 'g' ? 1.1 : 1) * (gq === 'p' ? .55 : gq === 'g' ? .8 : 1) * (foeP ? 1.2 : 1); if (k !== 1) r.n = Math.max(1, Math.round(r.n * k)); }
    if (tq === 'p') { S.ki = Math.min(10, S.ki + 1); setTimeout(() => floatTxt(si, '+1 Ki', 'heal'), 500); }
    if (foeP) setTimeout(() => floatTxt(si, '¡Golpe perfecto!', 'crit'), 150);
    const held = op.hp - r.n <= 0 && op.tr === 'tenaz' && !op.tenazUsed && op.hp > 1;
    if (held) { op.tenazUsed = true; r.n = op.hp - 1; setTimeout(() => msg(`¡${esc(op.name)} aguantó con su rasgo Tenaz!`), 500); }
    const before = op.hp;
    op.hp = Math.max(0, before - r.n);
    hud(); resultStamp(1 - si, op.hp - before, r, guard, held);
    A.sfxHit && A.sfxHit(mv.t, r.crit, r.type, r.hits);
    { const v = trK(S, me, 'vampiro'); if (v) { const h = Math.max(1, Math.round(r.n * .12 * v)); me.hp = Math.min(me.max, me.hp + h); setTimeout(() => floatTxt(si, '🦇 +' + h, 'heal'), 450); } }
    { const sp = trK(O, op, 'espinas'); if (sp && me.hp > 0) { const d = Math.max(1, Math.round(r.n * .15 * sp)); me.hp = Math.max(0, me.hp - d); setTimeout(() => floatTxt(si, '🌵 -' + d, 'weak'), 650); } }
    if (mv.recoil) { const d = Math.max(1, Math.round(r.n * mv.recoil)); me.hp = Math.max(0, me.hp - d); setTimeout(() => floatTxt(si, '💥 -' + d, 'weak'), 800); }
    S.combo = (S.combo || 0) + 1; O.combo = 0;
    if (r.n >= (op.vunit || op.max) * .4) call('max'); else if (r.crit) call('crit'); else if (r.type === 2) call('super'); else if (S.combo === 3) call('combo');
    faceIn(1 - si, op, op.hp > 0 && op.hp / op.max < .3 ? 'tired' : 'hurt', 1500);
    if (tq === 'p' && SC) SC.shake = Math.max(SC.shake || 0, .8);
    const emphatic = S.combo === 3 || tier >= 4 || op.hp === 0;
    const strong = r.crit || tq === 'p';
    await SC.hitMon(1 - si, strong, emphatic ? 155 : strong ? 105 : 50, guard);
    if (r.type === 2) msg(`¡Es <b>súper eficaz</b>! ${TY[mv.t].e} gana a ${TY[op.t].e}`); else if (r.type < 1) msg(`No es muy eficaz…`);
    if (mv.drain) {
      const hp = me.hp;
      me.hp = Math.min(me.max, hp + Math.round(r.n * mv.drain));
      if (me.hp > hp) { hud(); resultStamp(si, me.hp - hp); }
    }
    if (op.hp > 0) {
      const ts = mv.t !== 'neutro' && TY[mv.t].status;
      const stUp = 1 + .15 * trK(S, me, 'toxico') + (S.syn && S.syn.tormenta ? .15 : 0) + (WX().st || 0);
      let st = null; if (mv.stx && RR(S) * 100 < mv.stc * stUp) st = mv.stx; else if (mv.st && RR(S) * 100 < mv.st * stUp) st = ts;
      else { const bs = S.mons.filter((m, k) => k !== S.act && m.hp > 0 && (A.bk(m.c) || '').startsWith('st:')).map(m => A.bk(m.c).slice(3)); if (bs.length && RR(S) < .1 * stUp) st = bs[Math.floor(RR(S) * bs.length)]; }
      if (setStatus(O, op, st)) { await sleep(350); msg(`${A.STATUS[st].e} ¡${esc(op.name)} quedó ${A.STATUS[st].n.toLowerCase()}!`); floatTxt(1 - si, A.STATUS[st].e + ' ' + A.STATUS[st].n, 'st'); }
    }
    // Repartir la lectura del daño entre el plano de impacto y el plano
    // general. Dejar que la cámara se asiente antes de ceder la iniciativa.
    hud();
    await sleep(emphatic ? 420 : 260);
    await SC.camHome(emphatic ? 600 : 500);
    await sleep(180);
  } else {
    banner(mv, si, tier);
    if (mv.kig) { S.ki = Math.min(10, S.ki + mv.kig); floatTxt(si, '💎 +' + mv.kig + ' Ki', 'heal'); }
    if (mv.cleanse && me.st) { msg(`✨ ${esc(me.name)} se libera de ${A.STATUS[me.st].n.toLowerCase()}`); me.st = null; }
    if (mv.debuff) { op.buf[mv.debuff] = mv.debuff === 'acc' ? Math.min(2, (op.buf.acc || 0) + 1) : Math.max(-2, (op.buf[mv.debuff] || 0) - 1); await SC.buff(1 - si, '#8a7cff', null); msg(mv.debuff === 'acc' ? `🌫️ ¡${esc(op.name)} casi no ve! Fallará más` : `😨 ¡${esc(op.name)} se intimida! Baja su ataque`); }
    if (mv.heal) {
      const before = me.hp;
      me.hp = Math.min(me.max, before + healAmount(S, me, mv, rk));
      me.healN = (me.healN || 0) + 1;
      await SC.heal(si, undefined, mv.id);
      hud(); resultStamp(si, me.hp - before);
    }
    if (mv.buff === 'both') { me.buf.atk = Math.min(2, me.buf.atk + 1); me.buf.def = Math.min(2, me.buf.def + 1); await SC.buff(si, '#ff9a3d', null); msg(`💃 ${esc(me.name)} sube ataque ⚔️ y defensa 🛡️`); }
    else if (mv.buff) { me.buf[mv.buff] = Math.min(2, me.buf[mv.buff] + 1); await SC.buff(si, mv.buff === 'atk' ? '#ff9a3d' : '#5bc0ff', mv.heal ? null : mv.id); msg(`${esc(me.name)} sube su ${mv.buff === 'atk' ? 'ataque ⚔️' : 'defensa 🛡️'}`); }
    hud(); await sleep(500);
  }
};
const enterHeal = (S) => { act(S).first = true; if (bench(S, 'koral')) { const m = act(S); const h = Math.round(m.max * .1 * bench(S, 'koral')); if (m.hp < m.max) { m.hp = Math.min(m.max, m.hp + h); setTimeout(() => floatTxt(B.sides.indexOf(S), '+' + h + ' 🪸', 'heal'), 300); } } };
const doSwitch = async (si, to) => {
  const S = B.sides[si]; if (to === S.act || !S.mons[to] || S.mons[to].hp <= 0) return;
  const old = act(S); old.buf = { atk: 0, def: 0 }; if (old.st === 'aturdido') old.st = null;
  S.act = to; const m = act(S); m.seen = true;
  msg(si ? `${esc(S.name)} cambia a <b>${esc(m.name)}</b>` : `¡Vuelve, ${esc(old.name)}! ¡Adelante, <b>${esc(m.name)}</b>!`);
  await SC.setMon(si, m.c); enterHeal(S); hud();
};
const pickReplacement = (si = 0) => new Promise(res => {
  const S = B.sides[si], O = B.sides[1 - si];
  const o = overlay(`<div class="modal center"><h3>${B.setup.hot ? esc(S.name) + ': ' : ''}¿Quién sigue peleando?</h3><div class="ar-rep">${S.mons.map((m, k) => m.hp > 0 ? `<button data-k="${k}"><img src="${A.img(m.c)}" alt=""><b>${esc(m.name)}</b><small>${Math.ceil(m.hp)}/${m.max} ${TY[m.t].e} · vs ${TY[act(O).t].e} ×${A.mult(m.t, act(O).t)}</small></button>` : '').join('')}</div></div>`);
  $$('[data-k]', o).forEach(b => b.onclick = () => { o.remove(); res(+b.dataset.k); });
});
const checkFaints = async () => {
  for (const si of (B.setup.live && !B.setup.live.host) ? [0, 1] : [1, 0]) {
    const S = B.sides[si]; const m = act(S);
    if (m.hp > 0 || m.koDone) continue;
    m.koDone = true; msg(`${esc(m.name)} ya no puede pelear`); faceIn(si, m, 'tired', 1800); await SC.faint(si); await sleep(300);
    const alive = S.mons.map((x, k) => x.hp > 0 ? k : -1).filter(k => k >= 0);
    if (!alive.length) { if (si === 1 && B.setup.kind === 'horde') { await nextWave(); B.sides[1].replaced = true; continue; } await endBattle(si === 1); return true; }
    call('ko'); await sleep(500);
    let to; if (B.setup.live) { const LV = B.setup.live; if (si === 0) { to = await pickReplacement(0); LV.send({ t: 'rep', to }); } else { msg(`📡 ${esc(B.setup.foeName)} elige quién sigue…`); const r = await LV.recv('rep'); if (!B || B.over) return true; if (r.gone) { await endBattle(true, false, 'gone'); return true; } to = r.to; } }
    else if (si === 0 || B.setup.hot) to = await pickReplacement(si); else { const pm = act(B.sides[0]); to = alive.sort((x, y) => A.mult(S.mons[y].t, pm.t) - A.mult(S.mons[x].t, pm.t) || S.mons[y].c.lv - S.mons[x].c.lv)[0]; }
    S.act = to; S.mons[to].seen = true; S.replaced = true;
    msg(si ? `${esc(S.name)} envía a <b>${esc(S.mons[to].name)}</b>` : `¡Adelante, <b>${esc(S.mons[to].name)}</b>!`);
    await SC.setMon(si, S.mons[to].c); enterHeal(S); hud();
  }
  return false;
};
const endTurn = async () => {
  for (const si of (B.setup.live && !B.setup.live.host) ? [1, 0] : [0, 1]) {
    const S = B.sides[si], O = B.sides[1 - si], m = act(S); if (m.hp <= 0) continue;
    if (m.st === 'quemado') { const d = Math.max(1, Math.round((m.vunit || m.max) * .08)); m.hp = Math.max(0, m.hp - d); floatTxt(si, '🔥 -' + d, 'weak'); await sleep(350); }
    if (m.st === 'enraizado') { const d = Math.max(1, Math.round((m.vunit || m.max) * .06)); m.hp = Math.max(0, m.hp - d); const o = act(O); if (o.hp > 0) o.hp = Math.min(o.max, o.hp + d); floatTxt(si, '🌿 -' + d, 'weak'); await sleep(350); }
    if (bench(S, 'puri') && m.hp > 0 && m.hp < m.max) { const h = Math.max(1, Math.round(m.max * .04 * bench(S, 'puri') * (S.syn && S.syn.santuario ? 1.3 : 1))); m.hp = Math.min(m.max, m.hp + h); floatTxt(si, '💧 +' + h, 'heal'); }
    { const rg = .03 * trK(S, m, 'regen') + (WX().regen && m.t === 'planta' ? WX().regen : 0); if (rg && m.hp > 0 && m.hp < m.max) { const h = Math.max(1, Math.round(m.max * rg)); m.hp = Math.min(m.max, m.hp + h); setTimeout(() => floatTxt(si, '💚 +' + h, 'heal'), 250); } }
    if (m.st && m.st !== 'aturdido' && --m.stT <= 0) { msg(`${esc(m.name)} ya no está ${A.STATUS[m.st].n.toLowerCase()}`); m.st = null; }
    S.ki = Math.min(10, S.ki + 2 + (WX().ki || 0));
  }
  B.turn++; hud();
};
const turn = async (pAct, eAct) => {
  if (busy || !B || B.over) return; busy = true; $('#ctrl').classList.add('wait');
  B.sides.forEach(S => S.replaced = false);
  const acts = [[0, pAct], [1, eAct]]; const LV = B.setup.live, coin = LV ? B.shared() : 0, first = LV ? (coin < .5 ? (LV.host ? 0 : 1) : (LV.host ? 1 : 0)) : 0;
  const pri = (a) => a.kind === 'switch' ? 3 : a.kind === 'fin' ? 2 : a.kind === 'move' && A.MOVES[a.id] && A.MOVES[a.id].prio ? 1 : 0;
  acts.sort((x, y) => pri(y[1]) - pri(x[1]) || spdOf(B.sides[y[0]]) - spdOf(B.sides[x[0]]) || (LV ? (x[0] === first ? -1 : 1) : Math.random() - .5));
  for (const [si, ac] of acts) {
    if (B.over) break; const S = B.sides[si];
    if (S.replaced || (ac.kind !== 'switch' && act(S).hp <= 0)) continue;
    actor(si, ac.kind === 'switch' ? 'Cambio' : 'Actúa');
    if (ac.kind === 'switch') await doSwitch(si, ac.to);
    else if (ac.kind === 'fin') await doFinisher(si, ac.ok);
    else await doMove(si, ac.id);
    actor(-1);
    if (await checkFaints()) return;
  }
  if (B.over) return;
  await endTurn(); if (await checkFaints()) return;
  if (B.setup.kind === 'villain' && B.turn > B.setup.turns) { msg(`👹 ${esc(B.setup.foeName)} se retira… ¡por ahora!`); await sleep(1400); await endBattle(false); return; }
  busy = false;
};
const endBattle = async (win, fled, why) => {
  if (!B || B.over) return; B.over = true; busy = false; if (B.setup.live) { const LV = B.setup.live; setTimeout(() => LV.close(), 1500); }
  const P = B.P, a = A.st(P), setup = B.setup;
  const foes = B.sides[1].mons;
  let xp = Math.round(foes.reduce((s, m) => s + 10 + m.c.lv * 4, 0) * (setup.boss ? 1.5 : 1) * (setup.kind === 'duel' ? .6 : 1));
  if (!win) xp = fled ? 0 : Math.round(xp * .25);
  let hordeInfo = null;
  if (setup.kind === 'horde') { const waves = (B.wave || 1) - 1, ko = (B.hKO || 0) + foes.filter(m => m.hp <= 0).length; xp = Math.round((B.hXP || 0) * .5); const h = a.horde = a.horde || { best: 0, ko: 0 };
    const rec = waves > h.best || (waves === h.best && ko > (h.ko || 0)); if (rec) { h.best = waves; h.ko = ko; } h.last = K.today(); h.runs = (h.runs || 0) + 1;
    hordeInfo = { waves, ko, rec, ess: waves ? K.essGain(P, waves * 6) : 0 }; }
  let vInfo = null;
  if (setup.kind === 'villain') { const v = foes[0], dmg = Math.max(0, setup.hp0 - v.hp), pts = Math.round(dmg / setup.unit * 100), r = A.raidMine(P, setup.wk);
    r.pts = (r.pts || 0) + pts; r.hits = (r.hits || 0) + 1; r.best = Math.max(r.best || 0, pts); if (v.hp <= 0) r.kill = 1;
    xp = fled ? 0 : Math.round((10 + v.c.lv * 4) * Math.min(3, .6 + pts / 50)); const tot = A.raidTotal(setup.wk), HP = A.raidHP(setup.wk);
    vInfo = { pts, tot, HP, dead: tot >= HP, kill: v.hp <= 0, ess: pts ? K.essGain(P, Math.round(pts / 12)) : 0 }; win = vInfo.dead; }
  const key = setup.kind === 'trainer' ? setup.r + '-' + setup.t : null;
  const first = win && key && !a.beaten[key]; if (first) xp = Math.round(xp * 1.25);
  // arena-tiempo.js: 1 a 3 estrellas por batalla y +10 % de XP por cada estrella extra
  let stInfo = null; if (A.tiempo && !fled && !setup.live && !setup.hot && !vInfo && setup.kind !== 'horde' && B.tm) { const got = A.tiempo.starsOf(win, B), n = got.filter(Boolean).length; a.stars = a.stars || {}; const old = key ? a.stars[key] || 0 : 0; if (key && n > old) a.stars[key] = n; stInfo = { got, n, isNew: !!key && n > old && old > 0 }; if (n > 1) xp = Math.round(xp * (1 + .1 * (n - 1))); }
  const res = B.sides[0].mons.filter(m => m.seen).map(m => { const c = a.coll[m.uid]; if (!c) return null; const lv0 = c.lv; const g = gainXP(c, xp); return { c, lv0, ...g }; }).filter(Boolean);
  if (setup.hot) { const OP = K.state.profiles[setup.oid], oa = OP && A.st(OP); if (oa) { const oxp = Math.round(B.sides[0].mons.reduce((s, m) => s + 10 + m.c.lv * 4, 0) * .6 * (win ? .25 : 1)); B.sides[1].mons.filter(m => m.seen).forEach(m => { const c = oa.coll[m.uid]; if (c) gainXP(c, oxp); }); if (!win) oa.wins++; K.save(OP.id); } }
  let towerPrize = 0; if (setup.kind === 'tower' && win) { const tw = a.tower = a.tower || { floor: 1, best: 0 }; tw.best = Math.max(tw.best, tw.floor); tw.floor++; towerPrize = K.essGain(P, 20 + setup.floor * 10 + (setup.boss ? 50 : 0)); }
  if (win) { a.wins++; if (key) a.beaten[key] = a.beaten[key] || K.today(); if (setup.boss) a.badges[setup.r] = a.badges[setup.r] || K.today(); }
  K.save(P.id); K.inLesson = false;
  if (!fled) { const winner = B.sides[win ? 0 : 1]; if (SC && SC.cheer) SC.cheer(win ? 0 : 1); { const ws = B.sides[win ? 0 : 1], wm = ws && ws.mons[ws.act]; if (wm && wm.hp > 0) faceIn(win ? 0 : 1, wm, 'joy', 2600); } call(setup.hot ? 'win' : win ? (B.sides[0].mons.every(m => m.hp > 0) ? 'perfect' : 'win') : 'lose'); await sleep(1500); if (win || setup.hot || (vInfo && vInfo.pts)) sfx.fanfare(); else sfx.wrong(); B.finWin = winner.finished; }
  const o = overlay(`<div class="ar-res ${win || setup.kind === 'horde' || vInfo ? 'win' : 'lose'} ${vInfo ? 'vil' : ''}"><h1>${vInfo ? (vInfo.dead ? '¡VILLANO DERROTADO!' : vInfo.pts ? '¡Buen golpe!' : 'El villano resistió') : setup.kind === 'horde' ? '¡Fin de la horda!' : setup.hot && !fled ? (win ? '¡Gana ' + esc(P.name) + '!' : '¡Gana ' + esc(setup.foeName) + '!') : win ? '¡Victoria!' : fled ? 'Te retiraste' : 'Derrota'}</h1>
    ${stInfo ? A.tiempo.starsHTML(stInfo.got, 0, stInfo.isNew) : ''}
    ${hordeInfo ? `<p class="ar-finok">🌊 Superaste <b>${hordeInfo.waves}</b> ${hordeInfo.waves === 1 ? 'oleada' : 'oleadas'} · ${hordeInfo.ko} enemigos vencidos${hordeInfo.rec && hordeInfo.waves ? ' · <b>¡Nuevo récord!</b>' : ''}${hordeInfo.ess ? ` · +${hordeInfo.ess} ✨` : ''}</p><p class="small">Sube de nivel a tus criaturas para llegar más lejos. Compara tu récord en Ranking.</p>` : ''}
    ${vInfo ? `<p class="ar-finok">👹 Le quitaste <b>${vInfo.pts}</b> de vida${vInfo.ess ? ` · +${vInfo.ess} ✨` : ''}</p><div class="ar-vhp big"><i style="width:${Math.max(0, vInfo.HP - vInfo.tot) / vInfo.HP * 100}%"></i><span>${vInfo.dead ? '¡DERROTADO!' : `❤️ ${Math.max(0, vInfo.HP - vInfo.tot).toLocaleString('es')} / ${vInfo.HP.toLocaleString('es')}`}</span></div><p class="small">${vInfo.dead ? (vInfo.kill ? '¡Tú le diste el golpe final! ' : '') + '🥇 Cada quien que le pegó esta semana gana un goshuin dorado.' : 'Entre toda la familia lo vencerán. ¡Avísales que le peguen!'}</p>` : ''}
    ${towerPrize ? `<p class="ar-finok">🗼 ¡Piso ${setup.floor} superado! +${towerPrize} ✨ Esencia</p>` : ''}
    ${B.finWin ? '<p class="ar-finok">⚡ ¡Con Golpe Final Kotodama!</p>' : ''}
    ${why === 'gone' ? `<p class="small">📡 ${esc(setup.foeName)} se desconectó.</p>` : why === 'flee' ? `<p class="small">🏳️ ${esc(setup.foeName)} se rindió.</p>` : ''}
    ${win && setup.boss && first ? `<div class="ar-badge">🏅</div><p><b>¡Ganaste la medalla de ${esc(REGIONS[setup.r])}!</b></p>` : ''}
    ${!win && !fled && setup.kind !== 'horde' && !vInfo ? '<p>¡No te rindas! Entrena, evoluciona y prueba con tipos que ganen a los de tu rival.</p>' : ''}
    <div class="ar-xp">${res.map(r => `<div>${imgTag(r.c)}<b>${esc(nameOf(r.c))}</b><small>${xp ? '+' + xp + ' XP' : 'Sin XP'}${r.up ? ` · <span class="up">¡Nivel ${r.c.lv}!</span>` : ''}${r.capped && r.c.f < 5 ? '<br><span class="cap">Nivel máximo: ¡evoluciona con goshuin!</span>' : ''}</small></div>`).join('')}</div>
    <button class="btn" id="ok">Continuar</button></div>`, 'dark');
  if (stInfo && stInfo.n) A.tiempo.sfxStars(stInfo.n);
  if (res.some(r => r.up)) setTimeout(() => sfx.levelup(), 700);
  $('#ok', o).onclick = () => { o.remove(); closeBattle(); back(P); };
};
const closeBattle = () => { vMusic.stop(); if (SC) SC.dispose(); SC = null; B = null; const b = $('.ar-ov.bt'); if (b) b.remove(); };

// ---------- respaldo sin WebGL: escena plana con imágenes ----------
class Flat {
  constructor(host, theme) { this.host = host; host.classList.add('flat'); host.style.backgroundImage = `url(${A.bgUrl(theme)})`; this.el = [0, 1].map(i => { const d = document.createElement('div'); d.className = 'ar-fm s' + i; host.appendChild(d); return d; }); }
  frameChoices(panel) {
    this.layout?.disconnect();
    this.host.classList.toggle('choosing', !!panel);
    if (!panel) return;
    const measure = () => {
      const height = this.host.clientHeight;
      const top = this.host.parentNode.querySelector('.ar-head').getBoundingClientRect().bottom;
      const base = panel.offsetHeight + Math.max(0, (height - panel.offsetHeight - top) * .12);
      this.host.style.setProperty('--base', base + 'px');
      this.host.style.setProperty('--room', Math.max(44, height - base - top - height * .04) + 'px');
    };
    measure();
    if (window.ResizeObserver) {
      this.layout = new ResizeObserver(measure);
      this.layout.observe(panel); this.layout.observe(this.host);
    }
  }
  async setMon(i, c) { this.el[i].innerHTML = `<img src="${A.img(c)}" alt="">`; this.el[i].className = 'ar-fm s' + i + ' in'; await sleep(450); }
  monTop(i) { const r = K.tv?.rect(this.el[i]) || this.el[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 10 }; }
  async attack(i, type, tier, ban) { ban && ban(); this.el[i].classList.add('lunge'); await sleep(300); this.el[i].classList.remove('lunge'); this.host.style.setProperty('--fx', type === 'neutro' ? '#ffd45a' : TY[type].c); this.host.classList.add('fxon'); await sleep(350); this.host.classList.remove('fxon'); }
  async hitMon(i) { this.el[i].classList.add('hit'); await sleep(400); this.el[i].classList.remove('hit'); }
  async miss(i) { await sleep(300); }
  async heal() { await sleep(500); } async buff() { await sleep(400); } async camHome() { }
  async faint(i) { this.el[i].classList.add('ko'); await sleep(600); }
  dispose() { this.layout?.disconnect(); }
}
})();
