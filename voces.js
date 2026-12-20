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
  // Envolvente RMS de 25 ms por toma. Se calcula una vez, sin analizar la mezcla
  // (la música o el turno de otra figura nunca deben mover esta boca).
  const envelopes = new WeakMap();
  const envelope = b => {
    if (envelopes.has(b)) return envelopes.get(b);
    const step = Math.max(1, Math.round(b.sampleRate / 40));
    const levels = new Float32Array(Math.ceil(b.length / step) + 1);
    let peak = .01;
    for (let c = 0; c < b.numberOfChannels; c++) {
      const data = b.getChannelData(c);
      for (let i = 0, j = 0; i < data.length; i += step, j++) {
        const end = Math.min(i + step, data.length);
        let sum = 0;
        for (let n = i; n < end; n += 4) sum += data[n] * data[n];
        levels[j] = Math.max(levels[j], Math.sqrt(sum / Math.ceil((end - i) / 4)));
        peak = Math.max(peak, levels[j]);
      }
    }
    let energy = 0, active = 0;
    for (let j = 0; j < levels.length; j++) {
      if (levels[j] > peak * .05) { energy += levels[j] ** 2; active++; }
      const power = Math.max(0, (levels[j] / peak - .05) / .95);
      levels[j] = .86 * Math.sqrt(power);
    }
    // Ajuste fijo por frase. Se excluyen pausas y se atenúan hasta 2,5 dB las
    // tomas fuertes sin amplificar el ruido ni comprimir el fraseo.
    const rms = active ? Math.sqrt(energy / active) : 0;
    const trim = rms > .145 ? Math.max(.75, .145 / rms) : 1;
    const env = { levels, hz: b.sampleRate / step, trim };
    envelopes.set(b, env);
    return env;
  };
  // null deja el gesto original. Cero devuelve la mandíbula a su posición de reposo.
  const mouth = k => {
    for (const v of live) {
      if (v.k !== k || v.src.context.state !== 'running') continue;
      const elapsed = v.src.context.currentTime - v.start;
      if (elapsed < 0) continue;
      const { levels, hz } = v.env;
      const pos = elapsed * v.src.playbackRate.value * hz;
      const i = Math.floor(pos);
      if (i + 1 < levels.length) return levels[i] + (levels[i + 1] - levels[i]) * (pos - i);
    }
    return null;
  };
  const ATTACK = .008, RELEASE = .024;
  let selection = 0;
  const fade = ({ src, gain, start, level }) => {
    const t = src.context.currentTime;
    if (t <= start) { src.stop(); return; }
    // Safari también admite la rampa básica sin cancelAndHoldAtTime.
    const current = level * Math.min(1, (t - start) / ATTACK);
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(current, t);
    gain.linearRampToValueAtTime(0, t + RELEASE);
    src.stop(t + RELEASE);
  };
  const play = async (k, e, o, token) => {
    if (token !== selection) return;
    const b = await get(pick(k, e)), a = ac();
    if (!b || !a || off() || token !== selection) return;
    const t = now();
    if (o.cut) { live.forEach(fade); live = []; }
    // dos voces a la vez como mucho (si hay más, solo pasan las importantes) y un poquito escalonadas
    if (live.length >= 2 && PRI[e] < 5) return; if (live.length >= 3) return;
    const mine = live.find(v => v.k === k); if (mine) { if (PRI[mine.e] >= PRI[e]) return; live = live.filter(v => v !== mine); fade(mine); }
    const lag = o.cut ? 0 : Math.max(0, lastStart + .22 - t); lastStart = t + lag;
    const src = a.createBufferSource(), g = a.createGain(); src.buffer = b; src.playbackRate.value = o.rate || (.98 + Math.random() * .04);
    src.connect(g).connect(a.destination);
    const env = envelope(b), start = a.currentTime + lag;
    const level = (o.vol ?? .95) * (live.length ? .7 : 1) * env.trim;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + ATTACK);
    src.onended = () => { live = live.filter(v => v.src !== src); };
    src.start(start);
    live.push({ k, e, src, start, env, gain: g.gain, level }); last[k + e] = t; last[k] = { e, t }; };
  const say = (k, e, o = {}) => { if (!k || off() || !PJS.includes(k) || !PRI[e]) return; const t = now();
    if (last[k + e] && t - last[k + e] < (CD[e] || .9)) return;
    const lk = last[k]; if (lk && t - lk.t < 1.1 && PRI[lk.e] >= PRI[e] && !o.cut) return;
    // lo pequeño espera un instante: si en el mismo momento llega algo más importante (ganar, objeto…), gana eso
    const p = pend[k]; if (p) { if (PRI[p.e] >= PRI[e]) return; clearTimeout(p.id); }
    // Una descarga anterior no debe volver a hablar tras cambiar la selección.
    if (o.cut) selection++;
    const token = selection;
    const d = PRI[e] >= 4 ? 0 : 140; pend[k] = { e, id: setTimeout(() => { delete pend[k]; play(k, e, o, token); }, d) }; };
  const onScene = (g) => { if (!g) return true; let o = g; while (o.parent) o = o.parent; return o.isScene && g.visible !== false; };
  K.VOZ = {
    PJS, EV, say, lang, mouth,
    setLang: (l) => { try { localStorage.kVozLang = l === 'es' ? 'es' : 'en'; } catch (e) { } },
    mood: (k, n, g) => { const e = MOOD[n]; if (e && onScene(g)) say(k, e); },
    act: (k, n, g) => { const e = ACT[n]; if (e && onScene(g)) say(k, e); },
    pl: (p, e, o) => { const k = p && p.c && p.c.pj; if (k) say(k, e, o); },
    // precarga: primero lo que suena enseguida (elegir, turno, ganar/perder), luego lo demás
    pre: (k) => { if (!PJS.includes(k)) return; const ord = ['elige', 'turno', 'gana', 'pierde', 'feliz', 'festeja', 'auch', 'wow', 'enojo', 'objeto', 'goshuin'];
      ord.forEach((e, j) => setTimeout(() => { for (let v = 1; v <= (NV[e] || 3); v++) get(lang() + '/' + k + '/' + e + v); }, j * 120)); },
  };
})();
