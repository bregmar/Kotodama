// Música del RPG en pixel art (pedido de Mario 2026-12-20: «la música por zona»).
// Temas propios estilo RPG japonés clásico de 16 bits con instrumentos japoneses, hechos con Eleven Music (vía fal),
// con licencia de uso comercial. Archivos en snd/musica/rpg-*.mp3 y jingles en snd/musica/j-rpg-*.mp3.
//
// Funciona solo: si el mapa (rpg-mapa.js) o una pelea (rpg-pixel-pelea.js) están abiertos, elige el tema de la zona,
// de la ciudad, de la mazmorra o santuario, de la pelea o del jefe, y toca la fanfarria al ganar.
// Ganchos para el juego unido (todos opcionales):
//   K.rpgMus.tema(k)        fija un tema y apaga el piloto automático (escenas, créditos). tema(null) lo devuelve al automático.
//   K.rpgMus.lugar(id)      tema del lugar del mapa: hoshimura, bosque, kurama, rio, inari, gion, asakusa, ryugu, zojoji, aokigahara, fuji, cielo
//   K.rpgMus.jingle(k)      'victoria' | 'derrota' | 'nivel' | 'don'
//   K.rpgMus.parar()        silencio (con fundido); K.rpgMus.estado() para depurar
//   K.rpgMus.escena(place,t) tema de una escena de historia (o evento 'kotodama:rpg-escena'); escena(null) la termina
//   K.rpgMus.CAP[n]         tema de las escenas del capítulo n (1-12)
//   Con el juego unido (rpg-juego.js) se cuelga solo de K.rpgJ.on: portada, mapa, zona, capitulo, pelea, fin-pelea, cerrar.
// Temas: mapa, hoshimura, bosque, kurama, rio, inari, gion, asakusa, ryugu, zojoji, aokigahara, fuji, cielo,
//        mazmorra, santuario, pelea, jefe, jefe-final, triste, misterio, creditos.
// Usa su propio Web Audio (el volumen de <audio> no se puede cambiar en iPhone/iPad), un solo tema decodificado a la vez
// y cruce suave de 2.5 s en cada vuelta. Respeta el ajuste «Música» de la app (localStorage kotodama_mus).
(function () {
  const K = window.K = window.K || {};
  const DIR = 'snd/musica/';
  // ls = segundo donde vuelve a empezar la vuelta, d = duración del archivo, v = volumen
  const TR = {
    mapa: { ls: 0, d: 67.37, v: .5 }, hoshimura: { ls: 0, d: 64.24, v: .48 }, bosque: { ls: 0, d: 61.68, v: .48 }, kurama: { ls: 0, d: 61.47, v: .48 },
    rio: { ls: 0, d: 57.6, v: .48 }, inari: { ls: 0, d: 64.34, v: .48 }, gion: { ls: 0, d: 68.13, v: .46 }, asakusa: { ls: 0, d: 66.93, v: .44 },
    ryugu: { ls: 0, d: 69.04, v: .5 }, zojoji: { ls: 0, d: 64.97, v: .5 }, aokigahara: { ls: 0, d: 64.31, v: .52 }, fuji: { ls: 0, d: 66.98, v: .48 },
    cielo: { ls: 0, d: 71.03, v: .5 }, mazmorra: { ls: 0, d: 64.71, v: .48 }, santuario: { ls: 0, d: 63.5, v: .48 },
    pelea: { ls: 0, d: 56.08, v: .42 }, jefe: { ls: 0, d: 68.28, v: .44 }, 'jefe-final': { ls: 0, d: 78.52, v: .46 },
    triste: { ls: 0, d: 59.9, v: .5 }, misterio: { ls: 0, d: 53.92, v: .5 }, creditos: { ls: 0, d: 143.36, v: .55, once: 1 }
  };
  // lugar del mapa → tema (los que no están aquí usan el suyo propio)
  const LUGAR = { llanura: 'mapa', bambu: 'bosque', izumo: 'santuario' };
  // jefes por zona: el del Silencio y Mugon del final usan el tema final
  const FINAL = /silencio|mugon/i;
  // escenas de la historia por capítulo (sugerencia para el hilo de la historia)
  const CAP = { 1: 'hoshimura', 2: 'kurama', 3: 'misterio', 4: 'rio', 5: 'zojoji', 6: 'triste', 7: 'ryugu', 8: 'misterio', 9: 'fuji', 10: 'triste', 11: 'cielo', 12: 'cielo' };
  const XF = 2.5, FADE = 1.2;

  let AC = null;
  const ac = () => { if (K.ac) try { const a = K.ac(); if (a) return a; } catch (e) { } if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } return AC; };
  const allowed = () => { try { if (localStorage.getItem('kotodama_mus') === '0') return false; } catch (e) { } return !(K.sfx && K.sfx.on === false); };
  const bufs = new Map(), loading = new Map();
  let want = null, cur = null, gen = 0, duck = 1, hidden = false, forced = null;
  const load = (k) => {
    if (bufs.has(k)) return Promise.resolve(bufs.get(k)); if (loading.has(k)) return loading.get(k);
    const a = ac(); if (!a) return Promise.resolve(null);
    const p = fetch(DIR + k + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)))
      .then(b => { bufs.set(k, b); loading.delete(k); trim(); return b; })
      .catch(e => { loading.delete(k); console.warn('rpg-musica', k, e); return null; });
    loading.set(k, p); return p;
  };
  // en memoria solo el tema que suena, el que viene y los jingles (cada tema decodificado pesa ~25 MB)
  const trim = () => { for (const k of [...bufs.keys()]) if (k !== 'rpg-' + want && !(cur && cur.f === k) && !k.startsWith('j-')) bufs.delete(k); };
  const level = () => (hidden ? 0 : K.rpgPausa?.pausada ? .2 : 1) * duck;
  const stopCur = (t = FADE) => {
    const c = cur; cur = null; if (!c) { trim(); return; } c.dead = true; clearTimeout(c.tm); const a = ac();
    try { const now = a.currentTime; c.g.gain.cancelScheduledValues(now); c.g.gain.setValueAtTime(c.g.gain.value, now); c.g.gain.linearRampToValueAtTime(0, now + t); } catch (e) { }
    setTimeout(() => { c.srcs.forEach(s => { try { s.stop(); } catch (e) { } }); try { c.g.disconnect(); } catch (e) { } }, t * 1000 + 150); trim();
  };
  const lap = (c, off, fadeIn) => {
    if (c.dead) return; const a = ac(), b = c.b, now = a.currentTime, s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.connect(g).connect(c.g);
    g.gain.setValueAtTime(fadeIn ? 0 : 1, now); if (fadeIn) g.gain.linearRampToValueAtTime(1, now + fadeIn);
    const len = b.duration - off; s.start(now, off); c.srcs = c.srcs.filter(x => x.alive).concat(s); s.alive = true; s.onended = () => { s.alive = false; };
    if (TR[c.k].once) return; // los créditos suenan una vez y terminan solos
    const tEnd = now + len; g.gain.setValueAtTime(1, Math.max(now + .05, tEnd - XF)); g.gain.linearRampToValueAtTime(0, tEnd);
    c.tm = setTimeout(() => lap(c, TR[c.k].ls || 0, XF), Math.max(500, (len - XF) * 1000));
  };
  const start = async (k) => {
    const my = ++gen, f = 'rpg-' + k; const b = await load(f); if (my !== gen || want !== k || !b || !allowed()) return;
    const a = ac(); if (!a) return; if (a.state !== 'running') { try { a.resume(); } catch (e) { } setTimeout(() => { if (my === gen && want === k && (!cur || cur.k !== k)) start(k); }, 900); return; }
    stopCur(); const g = a.createGain(), vol = TR[k].v || .46; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(vol * level(), a.currentTime + FADE); g.connect(a.destination);
    cur = { k, f, b, g, vol, srcs: [], dead: false }; lap(cur, 0, 0);
  };
  const apply = () => { const a = ac(); if (!cur || !a) return; const now = a.currentTime; cur.g.gain.cancelScheduledValues(now); cur.g.gain.setValueAtTime(cur.g.gain.value, now); cur.g.gain.linearRampToValueAtTime(cur.vol * level(), now + .35); };
  // cambia de tema (null = silencio). Mientras suene algo del RPG, la música de la app (musica.js) se calla.
  const set = (k) => {
    if (k && !TR[k]) k = null; if (k === want) return !!k;
    want = k; if (k) { try { K.MUS && K.MUS.actual && K.MUS.actual() && K.MUS.zona(null); } catch (e) { } }
    if (!k) { gen++; stopCur(); return false; } if (allowed()) start(k); return true;
  };
  const jingle = async (k, vol = .85) => {
    if (!allowed()) return; const a = ac(); if (!a) return; const b = await load('j-rpg-' + k); if (!b) return;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(a.destination); s.start();
    duck = .12; apply(); clearTimeout(R._dt); R._dt = setTimeout(() => { duck = 1; apply(); }, Math.max(800, b.duration * 1000 - 300));
  };

  // ---- piloto automático: mira qué pantalla del RPG está abierta
  let fight = null, dg = null, near = null, ended = 0, escena = null, portada = false; // fight: 'pelea'|'jefe'|'jefe-final'|'fin'
  const placeTheme = (id) => { if (!id) return null; id = LUGAR[id] || id; return TR[id] ? id : null; };
  const auto = () => {
    if (fight && fight !== 'fin') return fight; // la pelea manda aunque la escena de historia haya fijado un tema
    if (forced) return forced;
    if (fight === 'fin' && !document.querySelector('.px-root')) fight = null; // muestra sin K.rpgPx.battle: se cerró la pelea
    if (fight) return fight === 'fin' ? null : fight;
    if (escena) return escena; // escena de capítulo del juego unido (rpg-juego.js)
    if (portada) return 'mapa';
    if (document.querySelector('.px-root') && Date.now() - ended > 5000) return 'pelea'; // pelea abierta sin pasar por K.rpgPx.battle (muestra)
    const M = K.rpgMapa, D = M && M._dbg, map = document.querySelector('.pm-root .pm-cv');
    if (!map || !D) return null;
    if (dg) return dg;
    const sc = D.scene; if (sc && M.towns && M.towns[sc.id]) return placeTheme(sc.id) || 'gion';
    const h = D.hero; if (!h || !M.PLACES) return 'mapa';
    if (h.ride === 'nube' && h.alt > 20) return near === 'cielo' ? 'cielo' : 'mapa';
    // lugar más cercano con histéresis (entra a 150 px, sale a 210) para que no cambie a cada paso
    let best = null, bd = 1e9; for (const [k, p] of Object.entries(M.PLACES)) { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < bd) { bd = d; best = k; } }
    if (near && M.PLACES[near] && Math.hypot(M.PLACES[near].x - h.x, M.PLACES[near].y - h.y) < 210) return placeTheme(near) || 'mapa';
    near = bd < 150 ? best : null; return placeTheme(near) || 'mapa';
  };
  const tick = () => { try { hook(); const k = auto(); if (k !== want || (k && !cur && !loading.has('rpg-' + k))) { if (k !== want) set(k); else if (allowed()) start(k); } if (cur && !allowed()) stopCur(.4); } catch (e) { } };

  // envuelve las funciones del RPG en cuanto existen (se cargan antes o después que este archivo)
  const hook = () => {
    const P = K.rpgPx;
    const wrap = (ob) => Object.assign(async (o = {}) => {
      const boss = o.boss, bn = typeof boss === 'string' ? boss : (o.foes || []).join(' ');
      fight = boss ? (FINAL.test(bn) || o.final ? 'jefe-final' : 'jefe') : 'pelea'; tick();
      let r; try { r = await ob(o); } finally { fight = null; ended = Date.now(); }
      if (r && r.win === false) jingle('derrota'); tick(); return r;
    }, { _mus: 1 });
    if (P && P.battle && !P.battle._mus) P.battle = wrap(P.battle);
    if (P && P.demo && !P.demo._mus) P.demo = wrap(P.demo); // las páginas de prueba usan demo()
    if (P && P.SX && P.SX.win && !P.SX.win._mus) {
      // «¡Victoria!» en la pelea: se apaga el tema de pelea y suena la fanfarria
      const ow = P.SX.win; P.SX.win = Object.assign((...a) => { if (fight || document.querySelector('.px-root')) { fight = 'fin'; set(null); jingle('victoria', .9); return; } return ow(...a); }, { _mus: 1 });
    }
    // juego unido (rpg-juego.js, PR #269): eventos K.rpgJ.on(evento, fn)
    const J = K.rpgJ;
    if (J && J.on && !J._mus) {
      J._mus = 1;
      J.on('portada', () => { portada = true; tick(); });
      J.on('mapa', () => { portada = false; escena = null; tick(); });
      J.on('zona', () => { portada = false; tick(); });
      J.on('capitulo', (e) => { portada = false; escena = (e && CAP[e.i]) || null; tick(); });
      J.on('fin-capitulo', () => { escena = null; tick(); });
      J.on('pelea', (e) => { if (!fight) { const bn = e && typeof e.boss === 'string' ? e.boss : ''; fight = e && e.boss ? (FINAL.test(bn) ? 'jefe-final' : 'jefe') : 'pelea'; tick(); } });
      J.on('fin-pelea', (e) => { const solo = Date.now() - ended > 1500; fight = null; if (solo && e && e.win === false) jingle('derrota'); tick(); }); // si la pelea no pasó por K.rpgPx.battle
      J.on('cerrar', () => { portada = false; escena = null; R.parar(); });
    }
    const RM = K.rpgM;
    if (RM && RM.enter && !RM.enter._mus) {
      const oe = RM.enter; RM.enter = Object.assign(async (id, ...a) => {
        dg = /^s_/.test(String(id)) ? 'santuario' : 'mazmorra'; if (/cielo/.test(String(id))) dg = 'cielo'; else if (/ryugu/.test(String(id))) dg = 'ryugu'; tick();
        try { return await oe(id, ...a); } finally { dg = null; tick(); }
      }, { _mus: 1 });
    }
  };

  // escenas de la historia (rpg-escenas.js): window 'kotodama:rpg-escena' {place, t, ch}; place null = terminó la escena
  const ESC = { templo: 'zojoji', costa: 'rio', cima: 'fuji', estrellas: 'cielo', jardin: 'hoshimura' };
  const escenaDe = (place, t) => { if (!place) return null; if (t === 'tormenta') return 'misterio'; const k = ESC[place] || place; return TR[k] ? k : 'mapa'; };
  addEventListener('kotodama:rpg-escena', (e) => { const d = (e && e.detail) || {}; portada = false; escena = escenaDe(d.place, d.t); tick(); });
  const R = K.rpgMus = {
    TR, CAP, LUGAR, volumenPausa: apply,
    tema(k) { forced = k && TR[k] ? k : null; tick(); if (!forced) return false; set(forced); return true; },
    lugar(id) { return R.tema(placeTheme(id)); },
    escena(place, t) { portada = false; escena = escenaDe(place, t); tick(); return !!escena; }, // escena(null) la termina
    jingle, parar() { forced = null; fight = null; dg = null; escena = null; portada = false; set(null); },
    activo: () => !!want,
    estado: () => ({ want, suena: cur && cur.k, forzado: forced, pelea: fight, mazmorra: dg, cerca: near, ac: (ac() || {}).state, buffers: [...bufs.keys()] }),
    precarga() { ['victoria', 'derrota', 'nivel', 'don'].forEach(j => load('j-rpg-' + j)); }
  };
  document.addEventListener('visibilitychange', () => { hidden = document.hidden; apply(); });
  ['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { const a = ac(); if (a && a.state !== 'running') try { a.resume(); } catch (e) { } if (want && !cur && allowed()) setTimeout(() => start(want), 60); }, { passive: true }));
  setInterval(tick, 600); hook();
})();
