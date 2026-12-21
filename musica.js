// Música propia por zona (pedido de Mario, 2026-12-18): un tema para el Inicio, uno para cada tablero de la Fiesta,
// uno para los minijuegos, otro para los duelos y jingles cortos al ganar / perder / campeón.
// Música original generada con ElevenLabs Eleven Music (vía fal), con licencia de uso comercial (incluye videojuegos).
// Se toca con Web Audio: buffer decodificado + volumen propio (en iPhone/iPad el volumen de <audio> no se puede cambiar)
// y cada vuelta se encadena con un cruce suave de 2.5 s, así nunca se oye el corte ni el silencio del MP3.
(function () {
  const K = window.K; if (!K) return;
  const DIR = 'snd/musica/';
  // ls = segundo donde empieza la vuelta (salta la entrada suave), d = duración del archivo
  const TR = {
    inicio: { ls: 0, d: 80.07 }, sensoji: { ls: 1.75, d: 86.25 }, chureito: { ls: 1, d: 85.25 }, katsuoji: { ls: 0, d: 89.25 },
    kinkakuji: { ls: 0, d: 90.04 }, ginkakuji: { ls: 0, d: 87.75 }, nara: { ls: 0, d: 88.5 }, yasaka: { ls: .75, d: 86.75 },
    minijuego: { ls: .75, d: 56.75 }, duelo: { ls: 0, d: 60 }
  };
  const VOL = { inicio: .5, minijuego: .42, duelo: .42 }; // los tableros van a .46; los minijuegos más bajito porque tienen muchos efectos
  const XF = 2.5, FADE = 1.1;
  let want = null, cur = null, gen = 0, duck = 1, hidden = false;
  const bufs = new Map(), loading = new Map();
  const ac = () => K.ac && K.ac();
  let on = true; try { on = localStorage.getItem('kotodama_mus') !== '0'; } catch (e) { }
  const allowed = () => on && K.sfx && K.sfx.on;
  const load = (k) => {
    if (bufs.has(k)) return Promise.resolve(bufs.get(k)); if (loading.has(k)) return loading.get(k);
    const a = ac(); if (!a) return Promise.resolve(null);
    const p = fetch(DIR + k + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)))
      .then(b => { bufs.set(k, b); loading.delete(k); trim(); return b; })
      .catch(e => { loading.delete(k); console.warn('musica', k, e); return null; });
    loading.set(k, p); return p;
  };
  // en memoria solo el tema que suena y el que viene (cada tema decodificado pesa ~30 MB)
  const trim = () => { for (const k of [...bufs.keys()]) if (k !== want && !(cur && cur.k === k) && !k.startsWith('j-')) bufs.delete(k); };
  const level = () => (hidden ? 0 : 1) * duck;
  const stopCur = (t = FADE) => {
    const c = cur; cur = null; if (!c) { trim(); return; } c.dead = true; clearTimeout(c.tm); const a = ac();
    try { const now = a.currentTime; c.g.gain.cancelScheduledValues(now); c.g.gain.setValueAtTime(c.g.gain.value, now); c.g.gain.linearRampToValueAtTime(0, now + t); } catch (e) { }
    setTimeout(() => { c.srcs.forEach(s => { try { s.stop(); } catch (e) { } }); try { c.g.disconnect(); if (c.eq) { c.eq.disconnect(); c.ambiente.disconnect(); } } catch (e) { } }, t * 1000 + 120); trim();
  };
  // una vuelta: arranca un BufferSource con su propio volumen y programa la siguiente antes de que termine
  const lap = (c, off, fadeIn) => {
    if (c.dead) return; const a = ac(), b = c.b, now = a.currentTime, s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.connect(g).connect(c.entrada);
    g.gain.setValueAtTime(fadeIn ? 0 : 1, now); if (fadeIn) g.gain.linearRampToValueAtTime(1, now + fadeIn);
    const len = b.duration - off; s.start(now, off); c.srcs = c.srcs.filter(x => x.alive).concat(s); s.alive = true; s.onended = () => { s.alive = false; };
    // cruce: al final esta vuelta se apaga mientras la siguiente entra
    const tEnd = now + len; g.gain.setValueAtTime(1, Math.max(now + .05, tEnd - XF)); g.gain.linearRampToValueAtTime(0, tEnd);
    c.tm = setTimeout(() => lap(c, TR[c.k].ls || 0, XF), Math.max(500, (len - XF) * 1000));
  };
  // La automatización vive antes del control de volumen: una fanfarria,
  // una voz o el silencio de la aplicación siguen teniendo prioridad.
  const mezclar = c => {
    if (!c || !c.eq) return;
    const S = G_fz(), ov = document.getElementById('fzov');
    const voz = ov && ov.querySelector('.fz-host, .fz-recuerdo');
    const prisa = ov && ov.querySelector('.fz-clock.hurry');
    const tabla = c.k !== 'duelo' && c.k !== 'minijuego';
    const modo = voz ? 'dialogo' : K.VOZ?.hablando?.() ? 'frase' : prisa ? 'reloj' :
      tabla && S && S.rounds - S.round < 3 ? 'final' : 'paseo';
    if (modo === c.modo) return;
    c.modo = modo;
    const t = c.g.context.currentTime;
    const realce = modo === 'final' ? 1.6 : modo === 'reloj' ? 1 : modo === 'dialogo' ? -4 : modo === 'frase' ? -2.5 : 0;
    c.eq.gain.setTargetAtTime(realce, t, .18);
    // Hacer sitio a la consonante inicial y recuperar el fondo gradualmente.
    // Esta ganancia es independiente de silencios y fundidos de las fanfarrias.
    const frase = modo === 'frase';
    c.ambiente.gain.setTargetAtTime(voz ? .42 : frase ? .58 : prisa ? .83 : 1, t, frase ? .025 : .12);
  };
  const start = async (k) => {
    const my = ++gen; const b = await load(k); if (my !== gen || want !== k || !b || !allowed()) return;
    const a = ac(); if (!a || a.state !== 'running') { if (my === gen) setTimeout(() => { if (my === gen && want === k && (!cur || cur.k !== k)) start(k); }, 900); return; }
    stopCur(); const g = a.createGain(), vol = VOL[k] || .46; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(vol * level(), a.currentTime + FADE); g.connect(a.destination);
    cur = { k, b, g, vol, srcs: [], dead: false, entrada: g };
    if (k !== 'inicio' && a.createBiquadFilter) {
      const eq = a.createBiquadFilter(), ambiente = a.createGain();
      eq.type = 'highshelf'; eq.frequency.value = 1800;
      eq.connect(ambiente).connect(g);
      Object.assign(cur, { entrada: eq, eq, ambiente });
      mezclar(cur);
    }
    lap(cur, 0, 0);
  };
  const apply = () => { const a = ac(); if (!cur || !a) return; const now = a.currentTime; cur.g.gain.cancelScheduledValues(now); cur.g.gain.setValueAtTime(cur.g.gain.value, now); cur.g.gain.linearRampToValueAtTime(cur.vol * level(), now + .35); };
  const M = K.MUS = {
    TR,
    frase: () => mezclar(cur),
    get on() { return on; },
    set(v) { on = !!v; try { localStorage.setItem('kotodama_mus', on ? '1' : '0'); } catch (e) { } if (!on) { stopCur(.4); } else if (want) start(want); },
    // zona(k): cambia a ese tema con fundido (o lo apaga con null). Devuelve true si hay tema para esa zona.
    zona(k) {
      if (k && !TR[k]) k = null; if (k === want && (cur && cur.k === k || loading.has(k))) return !!k;
      want = k; if (!k) { gen++; stopCur(); return false; } if (allowed()) start(k); return true;
    },
    actual: () => want,
    estado: () => ({ want, mezcla: cur && cur.modo, suena: cur && cur.k, vueltas: cur ? cur.srcs.length : 0, ac: (ac() || {}).state, buffers: [...bufs.keys()] }),
    // jingle corto encima de todo: baja la música un momento y la vuelve a subir
    async jingle(k, vol = .85) {
      if (!allowed()) return; const a = ac(); if (!a) return; const b = await load('j-' + k); if (!b) return;
      const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(a.destination); s.start();
      duck = .18; apply(); clearTimeout(M._dt); M._dt = setTimeout(() => { duck = 1; apply(); }, Math.max(800, b.duration * 1000 - 300));
    },
    // baja la música un rato (cinemáticas con su propia orquesta, p. ej. la estrella dorada)
    duck(ms = 3000, lvl = .2) { duck = lvl; apply(); clearTimeout(M._dt); M._dt = setTimeout(() => { duck = 1; apply(); }, ms); },
    precarga() { ['gana', 'pierde', 'final'].forEach(j => load('j-' + j)); }
  };
  document.addEventListener('visibilitychange', () => { hidden = document.hidden; apply(); });
  // Inicio: suena mientras estás en los menús (Inicio, Camino, Goshuin, Ranking, portadas de juegos).
  // Se calla en lecciones (micrófono y voz), en la Fiesta (allí manda el tablero), en los juegos de mesa y en las batallas.
  const zonaMenu = () => {
    const bd = document.body; if (!bd) return;
    if (G_fz()) return; // la Fiesta controla su música
    if (K.rpgOn) return; // el RPG (rpg.js) elige su música
    if (K.rpgMus && K.rpgMus.activo()) return; // el RPG en pixel (rpg-musica.js) toca la suya
    const game = bd.classList.contains('pz-on') || K.inLesson || document.querySelector('.ar-ov.bt, .lesson, .placement');
    const menu = !game && (document.querySelector('.tabs, .who, .kx-title, .ti-hubwrap'));
    const k = menu ? 'inicio' : null; if (k !== want) M.zona(k);
  };
  const G_fz = () => { try { const G = K.games; return G && G._fz && G._fz(); } catch (e) { return null; } };
  setInterval(() => { try { zonaMenu(); mezclar(cur); if (cur && !allowed()) stopCur(.4); else if (want && !cur && allowed() && !loading.has(want)) start(want); } catch (e) { } }, 700);
  // el primer toque desbloquea el audio en iPhone/iPad: arranca la zona que estaba pendiente
  ['touchend', 'click'].forEach(ev => document.addEventListener(ev, () => { if (want && !cur && allowed()) setTimeout(() => start(want), 60); }, { passive: true }));
})();
