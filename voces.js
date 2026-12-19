// Kotodama: voces propias de cada personaje de la Fiesta (K.VOZ), estilo videojuego de Nintendo.
// Mario 2026-12-19: «sonidos de voz de animales a cada personaje, tipo samurái, sumo o geisha, cuando pierden, ganan,
// obtienen objetos, goshuin, celebran… específicos y agradables para cada uno, incluidos los secretos».
// Archivos: snd/voces1/<personaje>/<momento>.mp3 (hechos con tools/voces/voces.py). Si se rehacen, cambiar el nombre
// de la carpeta (voces2…): la caché de media no se borra.
// Momentos: elige, gana, feliz, pierde, enojo, auch, wow, objeto, goshuin, festeja.
// Ganchos (fiesta.js): gesto de la cara (userData.mood), festejos (userData.act), itemFx, sealCine/stampCine y la selección.
// Apagar: localStorage.kVoces = '0'.
(function () {
  const DIR = 'snd/voces1/';
  const PJS = ['kitsune', 'komaa', 'komaun', 'kappa', 'tengu', 'raijin', 'neko', 'ryu', 'inoshishi', 'zumian', 'samurai', 'geisha', 'grulla', 'fenix', 'kodama', 'buda', 'monje'];
  const EV = ['elige', 'gana', 'feliz', 'pierde', 'enojo', 'auch', 'wow', 'objeto', 'goshuin', 'festeja'];
  const PRI = { elige: 6, gana: 5, goshuin: 5, objeto: 4, pierde: 4, festeja: 3, auch: 3, enojo: 2, wow: 2, feliz: 1 };
  // cada cuánto puede repetir el mismo momento un personaje (s): los pequeños no cansan
  const CD = { feliz: 2.5, auch: 1.6, enojo: 2, wow: 2, festeja: 1.8, pierde: 1.5 };
  const MOOD = { win: 'gana', happy: 'feliz', sad: 'pierde', cry: 'pierde', angry: 'enojo', hurt: 'auch', shock: 'auch', dizzy: 'auch', wow: 'wow' };
  const ACT = { cheer: 'festeja', banzai: 'festeja', dance: 'festeja', fist: 'festeja' };
  const off = () => { try { return localStorage.kVoces === '0'; } catch (e) { return false; } };
  const ac = () => (K.sfx && K.sfx.on && K.ac ? K.ac() : null);
  const buf = {}, load = {};
  const get = (k, e) => { const id = k + '/' + e; if (buf[id]) return Promise.resolve(buf[id]); const a = ac(); if (!a) return Promise.resolve(null);
    return load[id] || (load[id] = fetch(DIR + id + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))).then(b => (buf[id] = b)).catch(() => { load[id] = null; return null; })); };
  const last = {}, pend = {}; let live = [], lastStart = 0;
  const now = () => performance.now() / 1000;
  const play = async (k, e, o) => { const b = await get(k, e), a = ac(); if (!b || !a || off()) return;
    const t = now(); live = live.filter(v => v.end > t);
    if (o.cut) live.forEach(v => { try { v.src.stop(); } catch (x) { } }), live = [];
    // dos voces a la vez como mucho (si hay más, solo pasan las importantes) y un poquito escalonadas
    if (live.length >= 2 && PRI[e] < 5) return; if (live.length >= 3) return;
    const mine = live.find(v => v.k === k); if (mine) { if (PRI[mine.e] >= PRI[e]) return; try { mine.src.stop(); } catch (x) { } }
    const lag = Math.max(0, lastStart + .16 - t); lastStart = t + lag;
    const src = a.createBufferSource(), g = a.createGain(); src.buffer = b; src.playbackRate.value = o.rate || (.97 + Math.random() * .06);
    g.gain.value = (o.vol || .9) * (live.length ? .75 : 1); src.connect(g).connect(a.destination); src.start(a.currentTime + lag);
    live.push({ k, e, src, end: t + lag + b.duration / src.playbackRate.value }); last[k + e] = t; last[k] = { e, t }; };
  const say = (k, e, o = {}) => { if (!k || off() || !PJS.includes(k) || !PRI[e]) return; const t = now();
    if (last[k + e] && t - last[k + e] < (CD[e] || .9)) return;
    const lk = last[k]; if (lk && t - lk.t < .9 && PRI[lk.e] >= PRI[e] && !o.cut) return;
    // lo pequeño espera un instante: si en el mismo momento llega algo más importante (ganar, objeto…), gana eso
    const p = pend[k]; if (p) { if (PRI[p.e] >= PRI[e]) return; clearTimeout(p.id); }
    const d = PRI[e] >= 4 ? 0 : 130; pend[k] = { e, id: setTimeout(() => { delete pend[k]; play(k, e, o); }, d) }; };
  const onScene = (g) => { if (!g) return true; let o = g; while (o.parent) o = o.parent; return o.isScene && g.visible !== false; };
  K.VOZ = {
    PJS, EV, say,
    mood: (k, n, g) => { const e = MOOD[n]; if (e && onScene(g)) say(k, e); },
    act: (k, n, g) => { const e = ACT[n]; if (e && onScene(g)) say(k, e); },
    pl: (p, e, o) => { const k = p && p.c && p.c.pj; if (k) say(k, e, o); },
    pre: (k) => { if (PJS.includes(k)) EV.forEach(e => get(k, e)); },
  };
})();
