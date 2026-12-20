// Kotodama: voces de cada personaje de la Fiesta (K.VOZ), estilo «party game» de consola.
// Mario 2026-12-20: «más estilo Mario Party, murmurar en su voz algo que simule "yes!", "yeah!", "come on", "oh no!", "mhm"…
// expresiones compatibles con lo que está pasando, incluido cuando son escogidos ("here we go!", "good choice!")».
// Cada personaje tiene su propia voz (diseñada con minimax voice-design en fal) y varias tomas por momento, que se
// eligen al azar sin repetir la anterior. Guion y receta: tools/voces2/ (personajes.py, generar.py).
// Archivos: snd/voces2/<personaje>/<momento><n>.mp3 (inglés) y snd/voces2-es/… (español). Si se rehacen, cambiar el nombre de la carpeta (voces3…):
// la caché de media no se borra.
// Momentos: elige, turno, gana, feliz, pierde, enojo, auch, wow, objeto, goshuin, festeja.
// Ganchos (fiesta.js): gesto de la cara (userData.mood), festejos (userData.act), turno (turnOf), itemFx,
// sealCine/stampCine y la selección. Apagar: localStorage.kVoces = '0'.
(function () {
  // idioma de las voces: 'en' (como pidió Mario) o 'es' (Mario 2026-12-20: «también en español para quien hable español»).
  // Se elige en la pantalla de rondas de la Fiesta y se guarda en el aparato (localStorage.kVozLang).
  const DIRS = { en: 'snd/voces2/', es: 'snd/voces2-es/' };
  const lang = () => { try { return localStorage.kVozLang === 'es' ? 'es' : 'en'; } catch (e) { return 'en'; } };
  const PJS = ['kitsune', 'komaa', 'komaun', 'kappa', 'tengu', 'raijin', 'neko', 'ryu', 'inoshishi', 'zumian', 'samurai', 'geisha', 'grulla', 'fenix', 'kodama', 'buda', 'monje', 'hakuryu'];
  const EV = ['elige', 'turno', 'gana', 'feliz', 'pierde', 'enojo', 'auch', 'wow', 'objeto', 'goshuin', 'festeja'];
  const NV = { objeto: 2, goshuin: 2 }; // tomas por momento (las demás, 3)
  const PRI = { elige: 6, gana: 5, goshuin: 5, objeto: 4, pierde: 4, turno: 3, festeja: 3, auch: 3, enojo: 2, wow: 2, feliz: 1 };
  // cada cuánto puede repetir el mismo momento un personaje (s): los pequeños no cansan
  const CD = { feliz: 3, auch: 1.6, enojo: 2.2, wow: 2.2, festeja: 2, pierde: 1.8, turno: 4 };
  const MOOD = { win: 'gana', happy: 'feliz', sad: 'pierde', cry: 'pierde', angry: 'enojo', hurt: 'auch', shock: 'auch', dizzy: 'auch', wow: 'wow' };
  const ACT = { cheer: 'festeja', banzai: 'festeja', dance: 'festeja', fist: 'festeja', fall: 'auch' };
  const off = () => { try { return localStorage.kVoces === '0'; } catch (e) { return false; } };
  const ac = () => (K.sfx && K.sfx.on && K.ac ? K.ac() : null);
  const buf = {}, load = {};
  const get = (id) => { if (buf[id]) return Promise.resolve(buf[id]); const a = ac(); if (!a) return Promise.resolve(null);
    return load[id] || (load[id] = fetch(DIRS[id.slice(0, 2)] + id.slice(3) + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))).then(b => (buf[id] = b)).catch(() => { load[id] = null; return null; })); };
  // toma al azar, nunca la misma dos veces seguidas
  const lastV = {};
  const pick = (k, e) => { const n = NV[e] || 3, l = lastV[k + e]; let v = 1 + Math.floor(Math.random() * n); if (n > 1 && v === l) v = v % n + 1; lastV[k + e] = v; return lang() + '/' + k + '/' + e + v; };
  const last = {}, pend = {}; let live = [], lastStart = 0;
  const now = () => performance.now() / 1000;
  const play = async (k, e, o) => { const b = await get(pick(k, e)), a = ac(); if (!b || !a || off()) return;
    const t = now(); live = live.filter(v => v.end > t);
    if (o.cut) live.forEach(v => { try { v.src.stop(); } catch (x) { } }), live = [];
    // dos voces a la vez como mucho (si hay más, solo pasan las importantes) y un poquito escalonadas
    if (live.length >= 2 && PRI[e] < 5) return; if (live.length >= 3) return;
    const mine = live.find(v => v.k === k); if (mine) { if (PRI[mine.e] >= PRI[e]) return; try { mine.src.stop(); } catch (x) { } }
    const lag = Math.max(0, lastStart + .22 - t); lastStart = t + lag;
    const src = a.createBufferSource(), g = a.createGain(); src.buffer = b; src.playbackRate.value = o.rate || (.98 + Math.random() * .04);
    g.gain.value = (o.vol || .95) * (live.length ? .7 : 1); src.connect(g).connect(a.destination); src.start(a.currentTime + lag);
    live.push({ k, e, src, end: t + lag + b.duration / src.playbackRate.value }); last[k + e] = t; last[k] = { e, t }; };
  const say = (k, e, o = {}) => { if (!k || off() || !PJS.includes(k) || !PRI[e]) return; const t = now();
    if (last[k + e] && t - last[k + e] < (CD[e] || .9)) return;
    const lk = last[k]; if (lk && t - lk.t < 1.1 && PRI[lk.e] >= PRI[e] && !o.cut) return;
    // lo pequeño espera un instante: si en el mismo momento llega algo más importante (ganar, objeto…), gana eso
    const p = pend[k]; if (p) { if (PRI[p.e] >= PRI[e]) return; clearTimeout(p.id); }
    const d = PRI[e] >= 4 ? 0 : 140; pend[k] = { e, id: setTimeout(() => { delete pend[k]; play(k, e, o); }, d) }; };
  const onScene = (g) => { if (!g) return true; let o = g; while (o.parent) o = o.parent; return o.isScene && g.visible !== false; };
  K.VOZ = {
    PJS, EV, say, lang,
    setLang: (l) => { try { localStorage.kVozLang = l === 'es' ? 'es' : 'en'; } catch (e) { } },
    mood: (k, n, g) => { const e = MOOD[n]; if (e && onScene(g)) say(k, e); },
    act: (k, n, g) => { const e = ACT[n]; if (e && onScene(g)) say(k, e); },
    pl: (p, e, o) => { const k = p && p.c && p.c.pj; if (k) say(k, e, o); },
    // precarga: primero lo que suena enseguida (elegir, turno, ganar/perder), luego lo demás
    pre: (k) => { if (!PJS.includes(k)) return; const ord = ['elige', 'turno', 'gana', 'pierde', 'feliz', 'festeja', 'auch', 'wow', 'enojo', 'objeto', 'goshuin'];
      ord.forEach((e, j) => setTimeout(() => { for (let v = 1; v <= (NV[e] || 3); v++) get(lang() + '/' + k + '/' + e + v); }, j * 120)); },
  };
})();
