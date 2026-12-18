// Kotodama: lecciones con sensación de juego (golpe al acertar, combos, mascota que reacciona).
// app.js llama K.lesHit(...) dentro de answer() y K.lesCombo(n) al dibujar la barra.
// El combo solo crece con aciertos pensados (primer intento, sin contestar a la carrera): no premia el azar.
(() => {
  const K = window.K; if (!K) return;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // niveles del combo: a partir de cuántos aciertos seguidos, nombre y color
  const TIERS = [
    { n: 3, t: 'Combo', c: '#ff8a3d', d: '#c4461e' },
    { n: 5, t: 'Súper combo', c: '#ff4f9a', d: '#b0215f' },
    { n: 10, t: 'Imparable', c: '#9a5cff', d: '#5b2bb5' },
    { n: 15, t: 'Legendario', c: '#ffc83d', d: '#b07a00' }
  ];
  const tierOf = (n) => { let t = null; TIERS.forEach(x => { if (n >= x.n) t = x; }); return t; };
  const MILES = [3, 5, 10, 15, 20, 25, 30, 40, 50];
  // melodía alegre en pentatónica (semitonos desde Do)
  const MEL = [0, 2, 4, 7, 4, 7, 9, 12, 9, 7, 9, 12, 14, 16, 14, 12, 9, 12, 16, 19];

  // ---------- dibujos (SVG, sin emojis) ----------
  const STAR4 = (c) => `<svg viewBox="0 0 20 20"><path d="M10 0C11 6 14 9 20 10C14 11 11 14 10 20C9 14 6 11 0 10C6 9 9 6 10 0Z" fill="${c}"/></svg>`;
  const FLAME = (c, d) => `<svg viewBox="0 0 24 28" class="lj-fl"><path d="M12 1C14 7 20 9 20 17A8 8 0 0 1 4 17C4 12 7 10 8 6C9 9 10 10 11 10C11 7 11 4 12 1Z" fill="${c}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 13C13 16 16 17 16 20A4 4 0 0 1 8 20C8 18 9 17 10 15C10.5 16.5 11.5 16 12 13Z" fill="#fff6c8"/></svg>`;
  const SWEAT = `<svg viewBox="0 0 16 22"><path d="M8 1C10 7 15 11 15 15A7 7 0 0 1 1 15C1 11 6 7 8 1Z" fill="#8fd3ff" stroke="#3a8fd0" stroke-width="1.5"/><ellipse cx="5.5" cy="14" rx="1.8" ry="3" fill="#fff" opacity=".8"/></svg>`;
  const HEART = `<svg viewBox="0 0 20 18"><path d="M10 17C4 12 0 9 0 5A5 5 0 0 1 10 3A5 5 0 0 1 20 5C20 9 16 12 10 17Z" fill="#ff5f8f" stroke="#c22d5b" stroke-width="1.4"/><ellipse cx="5" cy="5" rx="2" ry="1.4" fill="#fff" opacity=".7"/></svg>`;

  // ---------- llamas de combo coleccionables: se ganan rompiendo tu récord ----------
  const SAKURA = (c, d) => `<svg viewBox="0 0 24 24" class="lj-fl"><g transform="translate(12 12)">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 -1C-4 -4 -4.5 -9 -1.6 -10.8L0 -9.4L1.6 -10.8C4.5 -9 4 -4 0 -1Z" fill="#ffc2d6" stroke="#e0628f" stroke-width="1.1" stroke-linejoin="round"/>`).join('')}<circle r="2.6" fill="#ffd34d" stroke="#d99a00" stroke-width=".8"/></g></svg>`;
  const KITSU = () => `<svg viewBox="0 0 24 28" class="lj-fl"><path d="M12 1C13 6 19 9 19 17A7 7 0 0 1 5 17C5 13 7 11 8 8C8.5 10 9.5 11 10.5 11C10 7 10.5 4 12 1Z" fill="#7fd7ff" stroke="#2a78c8" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 12C13 15 16 16 16 19.5A4 4 0 0 1 8 19.5C8 17.5 9.5 16.5 10 15C10.5 16 11.5 15.5 12 12Z" fill="#eafaff"/><path d="M19 17C22 16 23 13 22 10" fill="none" stroke="#7fd7ff" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const RAYO = () => `<svg viewBox="0 0 24 28" class="lj-fl"><path d="M14 1L4 16H11L9 27L20 10H13L14 1Z" fill="#ffe066" stroke="#c98a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 5L8 13H12" fill="none" stroke="#fff8c8" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  const SKINS = [
    { id: 'fuego', n: 'Fuego', at: 0, d: (c, dd) => FLAME(c, dd) },
    { id: 'sakura', n: 'Sakura', at: 8, d: SAKURA },
    { id: 'kitsune', n: 'Kitsunebi', at: 15, d: KITSU },
    { id: 'rayo', n: 'Rayo dorado', at: 25, d: RAYO }
  ];
  const recOf = (P) => (P && P.stats && P.stats.bestCombo) || 0;
  const skinOf = (rec) => { let k = SKINS[0]; SKINS.forEach(x => { if (rec >= x.at) k = x; }); return k; };
  let rec0 = 0, recShown = false, almost = false, skin = SKINS[0];
  K.lesStart = (P) => { rec0 = recOf(P); recShown = false; almost = false; skin = skinOf(rec0); };
  const ICON = (t) => skin.d(t.c, t.d);

  // barra superior: contador de combo con llama y nombre del nivel (+ tu récord como meta)
  K.lesCombo = (n) => {
    setTimeout(() => fever(n), 0);
    const t = tierOf(n);
    const ghost = rec0 >= 3 && n < rec0 && n >= 1 ? `<span class="lj-rec" title="Tu récord">Récord x${rec0}</span>` : '';
    if (!t) return ghost;
    return `<span class="lj-cb" style="--c:${t.c};--d:${t.d}">${ICON(t)}<b>x${n}</b><small>${t.t}</small></span>${ghost}`;
  };
  // color de la barra de progreso y borde brillante según el combo
  const fever = (n) => {
    const les = document.querySelector('.les'); if (!les) return; const t = tierOf(n);
    les.classList.toggle('lj-fever', n >= 5); les.classList.toggle('lj-tier', !!t);
    if (t) { les.style.setProperty('--fever', t.c); les.style.setProperty('--fd', t.d); }
  };
  K.lesCheer = (n) => {
    const t = tierOf(n);
    const opts = n >= 15 ? ['¡Leyenda viviente!', '¡Nadie te para!', '¡Combo legendario!'] : n >= 10 ? ['¡Imparable!', '¡Estás en llamas!', '¡Qué racha!'] : n >= 5 ? ['¡Súper combo!', '¡Sigue así!', '¡Increíble!'] : ['¡Combo!', '¡Vas muy bien!', '¡Otra más!'];
    return `<span style="color:${t ? t.d : 'inherit'}">${opts[Math.floor(Math.random() * opts.length)]}</span>`;
  };

  // ---------- sonido: golpe con cuerpo + campanita que sube con el combo ----------
  const snd = {
    // cada acierto seguido toca la siguiente nota de una melodía pentatónica: el combo «compone» una canción
    hit(n) {
      if (!K.sfx.on || !K.tone) return;
      K.noise(0, .06, .26, 1100);                 // chasquido del impacto
      K.tone(150, 0, .14, 'sine', .3, 60);        // golpe grave
      const st = MEL[(Math.max(1, n) - 1) % MEL.length] + 12 * Math.min(1, Math.floor((Math.max(1, n) - 1) / MEL.length));
      const f = 523.25 * Math.pow(2, st / 12);
      K.tone(f, .02, .32, 'triangle', .16); K.tone(f * 2, .02, .18, 'sine', .05); K.tone(f * 1.5, .1, .25, 'sine', .04);
      if (n >= 5) K.tone(f / 2, .02, .4, 'sine', .07); // bajo que acompaña desde el súper combo
    },
    rec() {
      if (!K.sfx.on || !K.tone) return;
      [0, 4, 7, 12, 7, 12, 16].forEach((st, i) => K.tone(523.25 * Math.pow(2, st / 12), i * .085, .3, 'triangle', .12));
      K.tone(1046.5 * Math.pow(2, 7 / 12), .62, .8, 'sine', .08); K.noise(.6, .5, .05, 6000);
    },
    almost() { if (!K.sfx.on || !K.tone) return; K.tone(784, 0, .12, 'triangle', .07); K.tone(1175, .08, .2, 'triangle', .07); },
    tier() {
      if (!K.sfx.on || !K.tone) return;
      [784, 988, 1175, 1568].forEach((f, i) => K.tone(f, .12 + i * .07, .22, 'triangle', .1));
      K.noise(.12, .35, .06, 5200);
    },
    brk() { if (!K.sfx.on || !K.tone) return; K.tone(520, 0, .22, 'triangle', .07, 300); K.tone(330, .14, .3, 'sine', .07, 220); },
    soft() { if (!K.sfx.on || !K.tone) return; K.tone(300, 0, .08, 'sine', .12, 200); }
  };
  const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

  // ---------- dónde fue el toque ----------
  let lastEl = null, lastT = 0;
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('.les .opt,.les .btn,.les button,.les .tile,.les .inp');
    if (el) { lastEl = el; lastT = Date.now(); }
  }, true);
  const target = () => {
    const ch = document.querySelector('.les .opt.ok,.les .opt.bad');
    if (lastEl && document.contains(lastEl) && Date.now() - lastT < 4000 && !lastEl.matches('[data-act=quit]')) return lastEl;
    return ch || document.querySelector('#chk') || document.querySelector('.les #in') || document.querySelector('#foot');
  };

  // ---------- capa de efectos ----------
  const layer = () => { let l = document.getElementById('ljfx'); if (!l) { l = document.createElement('div'); l.id = 'ljfx'; document.body.appendChild(l); } return l; };
  const add = (cls, x, y, html) => { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; if (html) d.innerHTML = html; layer().appendChild(d); return d; };
  const anim = (el, kf, o) => { const a = el.animate(kf, o); a.onfinish = () => el.remove(); return a; };

  const impact = (x, y, n, t) => {
    const col = t ? t.c : '#ffd34d', big = 1 + Math.min(n, 15) * .05;
    // destello y aros
    anim(add('lj-flash', x, y), [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .95 }, { transform: `translate(-50%,-50%) scale(${1.6 * big})`, opacity: 0 }], { duration: 300, easing: 'ease-out' });
    const r = add('lj-ring', x, y); r.style.borderColor = col;
    anim(r, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1, borderWidth: '10px' }, { transform: `translate(-50%,-50%) scale(${2.4 * big})`, opacity: 0, borderWidth: '1px' }], { duration: 420, easing: 'cubic-bezier(.1,.7,.3,1)' });
    if (n >= 5) { const r2 = add('lj-ring', x, y); r2.style.borderColor = '#fff'; anim(r2, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: .9 }, { transform: `translate(-50%,-50%) scale(${3 * big})`, opacity: 0 }], { duration: 560, delay: 60, easing: 'ease-out', fill: 'backwards' }); }
    // rayos de chispa
    const k = 10 + Math.min(8, n);
    for (let i = 0; i < k; i++) {
      const a = (i / k) * 360 + Math.random() * 14, d = (70 + Math.random() * 60) * big;
      const s = add('lj-spark', x, y); s.style.background = `linear-gradient(90deg,rgba(255,255,255,0),#fff 40%,${col})`;
      anim(s, [{ transform: `rotate(${a}deg) translateX(8px) scaleX(.2)`, opacity: 1 }, { transform: `rotate(${a}deg) translateX(${d * .55}px) scaleX(1)`, opacity: 1, offset: .4 }, { transform: `rotate(${a}deg) translateX(${d}px) scaleX(.1)`, opacity: 0 }], { duration: 380 + Math.random() * 120, easing: 'cubic-bezier(.15,.8,.3,1)' });
    }
    // estrellitas que caen
    const m = 5 + Math.min(7, n);
    for (let i = 0; i < m; i++) {
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 90, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 50;
      const st = add('lj-star', x, y, STAR4(i % 3 === 0 ? '#fff' : col)); const sz = 10 + Math.random() * 12; st.style.width = st.style.height = sz + 'px';
      anim(st, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(90deg)`, opacity: 1, offset: .5 }, { transform: `translate(calc(-50% + ${dx * 1.3}px),calc(-50% + ${dy + 90}px)) scale(.5) rotate(200deg)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.5,1)' });
    }
  };
  const floatTxt = (x, y, html, cls = '') => anim(add('lj-pop ' + cls, x, y, html), [{ transform: 'translate(-50%,-30%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-110%) scale(1.15)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-150%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-190%) scale(.9)', opacity: 0 }], { duration: 1000, easing: 'ease-out' });

  // golpe sobre el botón tocado y temblor leve de la pantalla
  const punch = (el, ok) => {
    if (!el || !el.animate) return;
    if (ok) el.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.13)', filter: 'brightness(1.35)', offset: .25 }, { transform: 'scale(.96)', offset: .6 }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 300, easing: 'ease-out' });
    else el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 300 });
  };
  const shake = (amt) => {
    if (RM()) return; const q = document.querySelector('.les .q'); if (!q) return;
    const a = amt, kf = [0, 1, 2, 3, 4].map(i => ({ transform: i === 4 ? 'translate(0,0)' : `translate(${(Math.random() * 2 - 1) * a}px,${(Math.random() * 2 - 1) * a}px)` }));
    q.animate(kf, { duration: 200, easing: 'linear' });
  };

  // ---------- la mascota reacciona ----------
  const react = (kind, n) => {
    const mm = document.querySelector('.les .qhead .masc'); if (!mm) return;
    const cls = kind === 'tier' ? 'rx-spin' : kind === 'ok' ? 'rx-hit' : 'rx-oops';
    mm.classList.remove('rx-hit', 'rx-spin', 'rx-oops'); void mm.offsetWidth; mm.classList.add(cls);
    // la mascota del cuadro de abajo también festeja (se ve aunque la pregunta quede arriba)
    setTimeout(() => { const fm = document.querySelector('.les .fb .masc'); if (fm) { fm.classList.add(cls); if (n >= 5) { fm.style.setProperty('--aura', (tierOf(n) || {}).c || '#ffd34d'); fm.classList.add('rx-aura'); } } }, 0);
    const r = mm.getBoundingClientRect(), cx = r.left + r.width / 2, top = r.top + r.height * .12;
    if (kind === 'bad') {
      const s = add('lj-mark', r.right - r.width * .18, top, SWEAT); s.style.width = '20px'; s.style.height = '28px';
      anim(s, [{ transform: 'translate(-50%,-50%) scale(0)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-10%) scale(1)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,20%) scale(.9)', opacity: 0 }], { duration: 1300, easing: 'ease-in' });
      return;
    }
    const t = tierOf(n), col = t ? t.c : '#ffd34d';
    const k = kind === 'tier' ? 3 : n >= 3 ? 2 : 1;
    for (let i = 0; i < k; i++) {
      const ox = (i - (k - 1) / 2) * r.width * .4 + (Math.random() * 10 - 5);
      const h = add('lj-mark', cx + ox, top, kind === 'tier' && i === 1 ? HEART : STAR4(i % 2 ? '#fff' : col)); h.style.width = h.style.height = (kind === 'tier' ? 26 : 18) + 'px';
      anim(h, [{ transform: 'translate(-50%,-50%) scale(0) rotate(-30deg)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.25) rotate(10deg)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-160%) scale(1) rotate(0deg)', opacity: 0 }], { duration: 900, delay: i * 90, easing: 'ease-out', fill: 'backwards' });
    }
    mm.style.setProperty('--aura', col);
    mm.classList.toggle('rx-aura', n >= 5);
  };

  // cartel grande al llegar a un nivel de combo
  const banner = (n, t, label) => {
    const old = document.querySelector('.lj-ban'); if (old) old.remove();
    const b = document.createElement('div'); b.className = 'lj-ban' + (label ? ' lj-ban-rec' : ''); b.style.setProperty('--c', t.c); b.style.setProperty('--d', t.d);
    b.innerHTML = `<div class="lj-ban-in">${ICON(t)}<span><b>x${n}</b><em>${label || t.t}</em></span>${ICON(t)}</div>`;
    document.body.appendChild(b);
    anim(b, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .82 }, { opacity: 0 }], { duration: 1250 });
  };

  // contador de combo en la barra
  const hud = (n, broke) => {
    const c = document.querySelector('.les .lbar .combo'); if (!c) return;
    if (broke) {
      const old = c.querySelector('.lj-cb');
      if (old) { const r = old.getBoundingClientRect(); const g = old.cloneNode(true); g.classList.add('lj-cb-gone'); g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; layer().appendChild(g); anim(g, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(10px,40px) rotate(18deg)', opacity: 0 }], { duration: 650, easing: 'ease-in' }); }
    }
    c.innerHTML = K.lesCombo(n); fever(n);
    const cb = c.querySelector('.lj-cb'); if (cb && !broke) cb.animate([{ transform: 'scale(1.6)' }, { transform: 'scale(.9)', offset: .5 }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  };

  // ---------- resultados: récord, llama nueva, plan de hoy y «Otra lección» ----------
  K.lesResults = (P, r, o, x) => {
    const res = document.querySelector('.res'); if (!res) return;
    const best = r.best || 0, old = recOf(P), isRec = best > old && best >= 3;
    if (isRec) { P.stats.bestCombo = best; try { K.save(P.id); } catch (e) { } }
    const rec = Math.max(old, best), sk0 = skinOf(old), sk = skinOf(rec), nxt = SKINS.find(k => k.at > rec);
    const t = tierOf(Math.max(3, best)) || TIERS[0];
    const cards = [];
    if (isRec) cards.push(`<div class="card lj-rc lj-rc-rec" style="--c:${t.c};--d:${t.d}"><div class="lj-rc-ic">${sk.d(t.c, t.d)}</div><div><b>¡Nuevo récord de combo: x${best}!</b><small>${old >= 3 ? `Antes era x${old}.` : 'Ahora es tu meta para la próxima.'}</small></div></div>`);
    if (sk.id !== sk0.id) cards.push(`<div class="card lj-rc lj-rc-skin"><div class="lj-rc-ic big">${sk.d('#ff8a3d', '#c4461e')}</div><div><b>¡Nueva llama de combo: ${sk.n}!</b><small>Ahora tus combos se ven así.</small></div></div>`);
    if (nxt) { const pc = Math.min(100, Math.round(rec / nxt.at * 100)); cards.push(`<div class="card lj-rc lj-rc-next"><div class="lj-rc-ic dim">${nxt.d('#ff8a3d', '#c4461e')}</div><div style="flex:1"><b>Llega a x${nxt.at} para ganar la llama ${nxt.n}</b><div class="lj-bar"><i style="--w:${pc}%"></i></div><small>Tu récord: x${rec}</small></div></div>`); }
    try {
      const ps = K.planStatus(P), pl = ps.pl, falta = Math.max(0, pl.les - ps.les), pc = Math.min(100, Math.round(ps.les / Math.max(1, pl.les) * 100));
      if (!ps.met) cards.push(`<div class="card lj-rc lj-rc-plan"><div style="flex:1"><b>${falta > 0 ? `¡Te ${falta === 1 ? 'falta 1 lección' : `faltan ${falta} lecciones`} para tu plan de hoy!` : 'Lecciones de hoy listas: termina tus minutos y repasos'}</b><div class="lj-bar plan"><i style="--w:${pc}%"></i></div><small>${ps.les} de ${pl.les} lecciones · ${ps.min} de ${pl.min} min</small></div></div>`);
    } catch (e) { }
    const cont = res.querySelector('#cont');
    if (cards.length && cont) cont.insertAdjacentHTML('beforebegin', `<div class="lj-rcs">${cards.join('')}</div>`);
    if (x && x.again && cont) {
      cont.insertAdjacentHTML('beforebegin', `<button class="btn wide lj-again" id="ljAgain">${FLAME('#fff6c8', '#c4461e')}<span>Siguiente lección</span></button>`);
      cont.classList.add('ghost'); cont.textContent = 'Volver al mapa';
      res.querySelector('#ljAgain').onclick = () => { K.sfx.tap && K.sfx.tap(); x.again(); };
    }
    if (isRec) setTimeout(() => { const c = res.querySelector('.lj-rc-rec'); if (!c) return; const b = c.getBoundingClientRect(); impact(b.left + 36, b.top + b.height / 2, 10, t); snd.rec(); }, 1700);
    else if (sk.id !== sk0.id) setTimeout(() => snd.tier(), 1700);
  };

  K.lesHit = (o) => {
    const el = target(); const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 40);
    if (o.ok) {
      const n = o.combo, t = tierOf(n);
      punch(el, true);
      if (o.grew) {
        impact(x, y, n, t); snd.hit(n); buzz(n >= 5 ? [12, 30, 18] : 12); shake(2 + Math.min(n, 12) * .45);
        floatTxt(x, y, `+${o.xp}<small>XP</small>`);
        const mile = MILES.includes(n) || (n > 50 && n % 10 === 0);
        const newRec = rec0 >= 3 && n === rec0 + 1 && !recShown;
        if (newRec && t) { recShown = true; setTimeout(() => { banner(n, t, '¡Nuevo récord!'); snd.rec(); }, 140); react('tier', n); }
        else if (mile && t) { setTimeout(() => { banner(n, t); snd.tier(); }, 140); react('tier', n); } else react('ok', n);
      } else {
        // acierto en segundo intento, autoevaluado o muy rápido: suave y sin combo
        impact(x, y, 0, null); snd.soft(); react('ok', n);
        if (o.fast) floatTxt(x, r.top, 'Piensa con calma', 'lj-pop-calm');
      }
      hud(n, false);
      if (o.pct >= .75 && o.pct < 1 && !almost) { almost = true; setTimeout(() => { const pb = document.querySelector('.les .prog'); if (!pb) return; const b = pb.getBoundingClientRect(); floatTxt(b.left + b.width * .8, b.bottom + 78, '¡Ya casi!', 'lj-pop-almost'); snd.almost(); }, 650); }
    } else {
      punch(el, false); buzz(30); react('bad', 0);
      if (o.prev >= 3) { snd.brk(); hud(0, true); } else hud(0, false);
    }
  };
})();
