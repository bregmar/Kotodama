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
  // Repartir todas las tomas por personaje, momento e idioma. Una frase que
  // se descarta por prioridad o falta de red no consume su turno.
  const takes = new Map();
  const choose = (k, e) => {
    const key = lang() + '/' + k + '/' + e;
    let bag = takes.get(key);
    if (!bag) { bag = { left: [], last: 0 }; takes.set(key, bag); }
    if (!bag.left.length) {
      for (let i = 1; i <= (NV[e] || 3); i++) bag.left.push(i);
    }
    const choices = bag.left.filter(i => i !== bag.last);
    const take = choices[Math.floor(Math.random() * choices.length)];
    return { id: key + take, bag, take };
  };
  // Acentos discretos alrededor de la voz grabada, con el mismo reloj que la boca.
  const pace = {
    kitsune: 1.012, komaa: 1.009, komaun: .986, kappa: 1.014, tengu: 1.005,
    raijin: 1.015, neko: .997, ryu: 1.006, inoshishi: .993, zumian: 1.004,
    samurai: 1, geisha: .992, grulla: .993, fenix: 1.004, kodama: .994,
    buda: .99, monje: .983, hakuryu: .981
  };
  // El tempo sigue la intención, con un único valor por frase. La boca,
  // la cola de respuestas y el final de la toma leen esa misma velocidad.
  const accent = {
    elige: 0, turno: .006, gana: .014, festeja: .022, feliz: .009,
    pierde: -.019, enojo: -.007, auch: .016, wow: .011, objeto: .005, goshuin: -.01
  };
  const last = {}, pend = {};
  let live = [];
  // El inicio y el final de una frase se mezclan en el reloj de render.
  // La corrección de latencia de salida solo corresponde a la imagen.
  const hablando = () => live.some(v => {
    const a = v.src.context;
    return a.state === 'running' && v.start <= a.currentTime + .08 && a.currentTime < v.end;
  });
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
  // currentTime marca lo que ya se mezcló. La salida Bluetooth puede estar
  // reproduciendo otra sílaba. Proyectar su marca al instante de dibujar.
  const audible = a => {
    const render = a.currentTime;
    try {
      const stamp = a.getOutputTimestamp?.();
      if (stamp && stamp.contextTime > 0 && stamp.performanceTime > 0) {
        const age = (performance.now() - stamp.performanceTime) / 1000;
        const t = stamp.contextTime + age;
        if (Math.abs(age) < .25 && t >= 0 && t <= render) return t;
      }
    } catch (err) { /* WebKit puede carecer de datos al cambiar de salida. */ }
    if (Number.isFinite(a.outputLatency) && a.outputLatency > 0) return render - a.outputLatency;
    return render;
  };
  // onended puede llegar antes de oír la cola. Conservar solo los datos de
  // amplitud de las últimas frases, sin retener nodos de audio ni temporizadores.
  let labios = [];
  // null deja el gesto original. Cero devuelve la mandíbula a su posición de reposo.
  const mouth = k => {
    const tail = labios[labios.length - 1];
    if (!tail) return null;
    if (tail.a.state === 'closed') { labios = []; return null; }
    for (const v of labios) {
      if (v.k !== k || v.a.state !== 'running' || v.a.currentTime < v.start) continue;
      const heard = audible(v.a);
      if (heard >= tail.end) { labios = []; return null; }
      if (heard >= v.end) continue;
      const elapsed = heard - v.start;
      if (elapsed < 0) continue;
      const { levels, hz } = v.env;
      const pos = elapsed * v.rate * hz;
      const i = Math.floor(pos);
      if (i + 1 < levels.length) return levels[i] + (levels[i + 1] - levels[i]) * (pos - i);
    }
    return null;
  };
  const ATTACK = .008, RELEASE = .024;
  let selection = 0, quietUntil = 0;
  const fade = ({ src, gain, start, level, undo }) => {
    const t = src.context.currentTime;
    if (t <= start) { src.stop(); undo(); return; }
    // Safari también admite la rampa básica sin cancelAndHoldAtTime.
    const current = level * Math.min(1, (t - start) / ATTACK);
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(current, t);
    gain.linearRampToValueAtTime(0, t + RELEASE);
    quietUntil = t + RELEASE;
    src.stop(quietUntil);
  };
  const play = async (k, e, o, token) => {
    if (token !== selection) return;
    const { id, bag, take } = choose(k, e);
    const b = await get(id), a = ac();
    if (!a || off() || token !== selection || !bag.left.includes(take)) return;
    // Una toma ausente sin conexión no debe bloquear el resto del repertorio.
    if (!b) { bag.left = []; return; }
    const t = now(), clock = a.currentTime;
    live = live.filter(v => v.end > clock);
    // Un solo hablante y, como máximo, una respuesta próxima. Si quedan pocas
    // sílabas, se deja terminar la frase. Las reacciones tardías se omiten.
    let start = Math.max(clock, quietUntil);
    const current = live[0];
    if (current) {
      const wait = current.end - clock;
      const important = PRI[e] >= 4;
      if (o.cut || (important && PRI[e] > PRI[current.e] && wait > .52)) {
        live.forEach(fade); live = []; labios = []; start = Math.max(clock, quietUntil);
      } else {
        const queued = live[1];
        if (wait > (important ? .52 : .23) || (queued && PRI[queued.e] >= PRI[e])) return;
        if (queued) { fade(live.pop()); labios.pop(); }
        start = current.end + .075;
      }
    }
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = b;
    src.playbackRate.value = o.rate || pace[k] + (accent[e] || 0) + (Math.random() - .5) * .012;
    src.connect(g).connect(a.destination);
    const env = envelope(b);
    const level = (o.vol ?? .95) * env.trim;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + ATTACK);
    src.onended = () => {
      live = live.filter(v => v.src !== src);
      K.MUS?.frase?.();
    };
    src.start(start);
    const heard = audible(a);
    if (o.cut) labios = [];
    labios = labios.filter(v => v.a === a && v.end > heard).slice(-2);
    labios.push({ k, a, start, end: start + b.duration / src.playbackRate.value, env, rate: src.playbackRate.value });
    const previous = bag.last;
    const undo = () => {
      if (bag.last !== take) return;
      bag.last = previous;
      if (!bag.left.includes(take)) bag.left.push(take);
      if (last[k + e] === t) delete last[k + e];
      if (last[k]?.t === t) delete last[k];
    };
    live.push({ k, e, src, start, end: start + b.duration / src.playbackRate.value, env, gain: g.gain, level, undo });
    K.MUS?.frase?.();
    bag.left = bag.left.filter(i => i !== take);
    bag.last = take;
    last[k + e] = t;
    last[k] = { e, t };
  };
  const resetPending = () => {
    selection++;
    for (const key in pend) { clearTimeout(pend[key].id); delete pend[key]; }
  };
  const say = (k, e, o = {}) => { if (!k || off() || !PJS.includes(k) || !PRI[e]) return; const t = now();
    if (last[k + e] && t - last[k + e] < (CD[e] || .9)) return;
    const lk = last[k]; if (lk && t - lk.t < 1.1 && PRI[lk.e] >= PRI[e] && !o.cut) return;
    // lo pequeño espera un instante: si en el mismo momento llega algo más importante (ganar, objeto…), gana eso
    const p = pend[k]; if (p) { if (PRI[p.e] >= PRI[e] && !o.cut) return; clearTimeout(p.id); }
    // Una descarga anterior no debe volver a hablar tras cambiar la selección.
    if (o.cut) resetPending();
    const token = selection;
    const d = PRI[e] >= 4 ? 0 : 140; pend[k] = { e, id: setTimeout(() => { delete pend[k]; play(k, e, o, token); }, d) }; };
  const onScene = (g) => { if (!g) return true; let o = g; while (o.parent) o = o.parent; return o.isScene && g.visible !== false; };
  K.VOZ = {
    PJS, EV, say, lang, mouth, hablando,
    setLang: (l) => {
      const next = l === 'es' ? 'es' : 'en';
      if (next === lang()) return;
      try { localStorage.kVozLang = next; } catch (e) { return; }
      resetPending();
      for (const key in last) delete last[key];
      live.forEach(fade); live = []; labios = [];
      K.MUS?.frase?.();
    },
    mood: (k, n, g) => { const e = MOOD[n]; if (e && onScene(g)) say(k, e); },
    act: (k, n, g) => { const e = ACT[n]; if (e && onScene(g)) say(k, e); },
    pl: (p, e, o) => { const k = p && p.c && p.c.pj; if (k) say(k, e, o); },
    // precarga: primero lo que suena enseguida (elegir, turno, ganar/perder), luego lo demás
    pre: (k) => { if (!PJS.includes(k)) return; const ord = ['elige', 'turno', 'gana', 'pierde', 'feliz', 'festeja', 'auch', 'wow', 'enojo', 'objeto', 'goshuin'];
      ord.forEach((e, j) => setTimeout(() => { for (let v = 1; v <= (NV[e] || 3); v++) get(lang() + '/' + k + '/' + e + v); }, j * 120)); },
  };
})();
