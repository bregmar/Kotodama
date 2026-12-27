// Kotodama: núcleo (utilidades, sonido, voz, datos, repetición espaciada, camino, monedas, sellos)
(function () {
const K = window.K = {};
const DAY = 864e5;
K.DAY = DAY;
K.$ = (s, r = document) => r.querySelector(s);
K.$$ = (s, r = document) => [...r.querySelectorAll(s)];
K.esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
K.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
K.pick = (a) => a[Math.random() * a.length | 0];
// Modo pruebas (pedido de Mario 2026-12-19): el perfil 'mario' ve todo abierto (Camino, Fiesta, Arena, escuela de ajedrez, personajes secretos)
// para probar y pulir, sin regalar avance. Se apaga con localStorage.kPruebasOff='1' (tarjeta «Modo pruebas» en Yo y en la Arena).
K.tester = (P) => !!P && P.id === 'mario' && (() => { try { return localStorage.kPruebasOff !== '1'; } catch (e) { return true; } })();
K.setTester = (on) => { try { if (on) localStorage.removeItem('kPruebasOff'); else localStorage.kPruebasOff = '1'; } catch (e) {} };
K.today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
K.weekKey = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
K.toast = (t, ms = 2200) => { const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), ms); };

// ---------- iconos ----------
K.ic = {
  flame: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#ff7a1a"/><path d="M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5z" fill="#ffd23d"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc83d"/><circle cx="12" cy="12" r="7.4" fill="#ffdb6e" stroke="#e9a515" stroke-width="1.4"/><rect x="10" y="8" width="4" height="8" rx="1" fill="#e9a515"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z" fill="#ffc83d" stroke="#e9a515" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  stargrey: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z" fill="#e4dfeb"/></svg>',
  gem: '<svg viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z" fill="#5fb8ff"/><path d="M2 9h20L12 21z" fill="#3d8bff"/><path d="M8 9l4-6 4 6z" fill="#a8dcff"/></svg>',
  path: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 21V8l8-5 8 5v13"/><path d="M2 8h20M7 8v13M17 8v13"/></svg>',
  cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="6" width="13" height="15" rx="3"/><path d="M8 3h10a3 3 0 0 1 3 3v12"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 4 5M17 6h3a3 3 0 0 1-4 5M12 14v4M8 21h8"/></svg>',
  stamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="M9 10h6M12 7v6M5 21h14"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a9 9 0 0 1 0 13" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  turtle: '<svg viewBox="0 0 24 24" fill="#fff"><ellipse cx="11" cy="13" rx="7" ry="5"/><circle cx="19.5" cy="12" r="2.5"/><rect x="5" y="16" width="3" height="4" rx="1.5"/><rect x="13" y="16" width="3" height="4" rx="1.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="#fff"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  lock: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>',
  torii: '<svg class="ic" viewBox="0 0 24 24" fill="#fff"><path d="M2 5q10 -3 20 0v2.5q-10-2.5-20 0z"/><rect x="4" y="9" width="16" height="2.2" rx="1"/><rect x="6" y="7" width="2.4" height="15"/><rect x="15.6" y="7" width="2.4" height="15"/><rect x="11" y="9" width="2" height="3"/></svg>',
  crown: '<svg viewBox="0 0 24 24"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="#ffc83d" stroke="#e9a515" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  inf: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M7 8a4 4 0 1 0 0 8c3 0 7-8 10-8a4 4 0 1 1 0 8c-3 0-7-8-10-8z"/></svg>'
};

// ---------- sonido (sintetizado, sin archivos) ----------
let AC = null;
const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume(); } catch (e) { } return AC; };
// iOS deja el audio «interrumpido» al volver de otra app: se reanuda con el siguiente toque
['touchend', 'click'].forEach(ev => document.addEventListener(ev, () => { try { if (AC && AC.state !== 'running') AC.resume(); } catch (e) { } }, true));
const tone = (f, t0, dur, type = 'sine', vol = .18, f2) => {
  const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type;
  o.frequency.setValueAtTime(f, a.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + .012); g.gain.exponentialRampToValueAtTime(.0008, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05);
};
const noise = (t0, dur, vol = .3, freq = 120) => {
  const a = ac(); if (!a) return; const len = a.sampleRate * dur, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; const g = a.createGain(); g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0);
};
K.tone = (...a) => tone(...a); K.noise = (...a) => noise(...a); K.ac = () => ac();
K.sfx = {
  on: true,
  tap() { if (this.on) tone(660, 0, .06, 'triangle', .08); },
  correct() { if (!this.on) return; tone(880, 0, .12, 'triangle', .16); tone(1320, .09, .22, 'triangle', .16); tone(2640, .12, .25, 'sine', .05); },
  wrong() { if (!this.on) return; tone(220, 0, .18, 'square', .06, 180); tone(196, .12, .25, 'triangle', .1, 150); },
  coin() { if (!this.on) return; tone(988, 0, .07, 'square', .07); tone(1319, .06, .22, 'square', .07); },
  combo(n) { if (!this.on) return; const base = 523 * Math.pow(2, Math.min(n, 12) / 12); tone(base, 0, .1, 'triangle', .12); tone(base * 1.5, .07, .18, 'triangle', .1); },
  flip() { if (this.on) noise(0, .12, .12, 2400); },
  levelup() { if (!this.on) return;[523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .35, 'triangle', .14)); tone(1568, .5, .7, 'sine', .08); },
  fanfare() { if (!this.on) return;[392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .3, 'triangle', .13)); },
  stamp() { if (!this.on) return; noise(0, .35, .9, 140); tone(70, 0, .4, 'sine', .5, 40); noise(.02, .15, .15, 3000); },
  brush() { if (this.on) noise(0, .5, .05, 5000); },
  bell() { if (!this.on) return; tone(1568, 0, 1.2, 'sine', .1); tone(2093, .02, 1, 'sine', .05); tone(3136, .04, .6, 'sine', .03); }
};

// ---------- capacidades del entorno ----------
K.cap = { db: null, tts: null, dict: null, sample: null };
K.loadCaps = async () => {
  if (!window.claude || !window.claude.use) return;
  const get = async (n) => { try { return await window.claude.use(n); } catch (e) { return null; } };
  [K.cap.tts, K.cap.dict, K.cap.sample] = await Promise.all([get('tts'), get('dictation'), get('sample')]);
  K.cap.db = await get('db');
  if (K.cap.db) K.startSync();
};

// ---------- voz: hablar ----------
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch (e) { } };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const bestVoice = (lang) => {
  const L = lang.slice(0, 2);
  const vs = voices.filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(L));
  const pref = L === 'en' ? ['Samantha (Enhanced)', 'Ava', 'Samantha', 'Google US English', 'Microsoft Aria', 'Allison', 'Karen', 'Daniel'] : ['Kyoko (Enhanced)', 'O-Ren', 'Kyoko', 'Google 日本語', 'Microsoft Nanami', 'Hattori'];
  for (const p of pref) { const v = vs.find(v => v.name.includes(p)); if (v) return v; }
  return vs.find(v => /premium|enhanced|natural/i.test(v.name)) || vs.find(v => v.lang.replace('_', '-') === lang) || vs[0];
};
// japonés: las palabras sueltas en kanji se leen con su lectura en kana (si no, la voz dice 頭 = "tō" en vez de "atama")
let jaRd = null;
K.jaSay = (text) => {
  if (!jaRd) { jaRd = new Map(); try { const c = K.catalog('ja'); for (const it of Object.values(c.items || {})) if (it.kana && it.ty !== 's' && it.tgt && it.tgt !== it.kana) jaRd.set(it.tgt, it.kana); } catch (e) { } }
  const t = String(text || '').trim(); return jaRd.get(t) || text;
};
K.speak = async (text, lang, slow, male) => {
  if (lang && lang.startsWith('ja')) text = K.jaSay(text);
  const P = K.cur(); const rate0 = P && P.kid ? .88 : 1; const rate = slow ? .62 : rate0;
  const st = K.state.settings;
  if (K.cap.tts && st.voice !== 'device') {
    try { await K.cap.tts.speak(text, { language: lang.slice(0, 2), rate: Math.max(.7, rate), voice: lang.startsWith('ja') ? 'airy' : 'buttery' }); return; } catch (e) { if (e && e.code === 'not_granted') K.cap.tts = null; }
  }
  if (K.azureReady && K.azureReady() && st.voice !== 'device' && !(K.azOff > Date.now())) { try { if (await K.azSpeak(text, lang, slow, P && P.kid, male)) return; } catch (e) { K.azOff = Date.now() + 120000; console.warn('azure tts', e); } }
  if (!('speechSynthesis' in window)) return;
  return new Promise(res => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = lang; const v = (male && K.maleVoice && K.maleVoice(lang)) || bestVoice(lang); if (v) u.voice = v;
      u.rate = slow ? .6 : (P && P.kid ? .85 : .95); u.pitch = male ? (v && K.maleVoice && v === K.maleVoice(lang) ? 1 : .72) : P && P.kid ? 1.1 : 1;
      u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 8000);
    } catch (e) { res(); }
  });
};

// ---------- voz: escuchar ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
K.canListen = () => !!(K.cap.dict || (SR && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches));
// devuelve un objeto con stop() y una promesa con lo escuchado
K.listen = (lang, onPartial, opt = {}) => {
  const hold = !!opt.hold; // modo «mantén presionado»: escucha hasta que suelten el botón
  let stopFn = () => { }, done;
  const p = new Promise((resolve, reject) => {
    done = resolve;
    if (K.cap.dict) {
      const d = K.cap.dict; let text = '';
      d.onPartial(({ text: t }) => onPartial && onPartial(text + ' ' + t));
      d.onFinal(({ text: t }) => { text += ' ' + t; onPartial && onPartial(text); });
      d.onState(({ state }) => { if (state === 'idle') resolve([text.trim()]); });
      d.start().catch(e => reject(e));
      stopFn = () => d.stop().then(() => resolve([text.trim()])).catch(() => resolve([text.trim()]));
      return;
    }
    if (!SR) return reject({ code: 'no_sr' });
    // iPhone/iPad: Safari casi nunca marca el resultado como "final" y corta en cuanto hay una pausa, así que
    // escuchamos de corrido, guardamos siempre lo último que oyó y terminamos nosotros al detectar silencio
    const t0 = Date.now(); let last = [], finals = [], heardAt = 0, mine = false, over = false, restarts = 0, r = null, tm = null, prev = '';
    const finish = () => { if (over) return; over = true; clearInterval(tm); try { r && r.abort && r.stop(); } catch (e) { } resolve(finals.length ? finals : last.length ? last : ['']); };
    const make = () => {
      r = new SR(); r.lang = lang; r.interimResults = true; r.maxAlternatives = 4; r.continuous = true;
      r.onresult = (ev) => {
        const rs = [...ev.results]; if (!rs.length) return;
        const full = (prev + ' ' + rs.map(x => x[0].transcript).join(' ')).replace(/\s+/g, ' ').trim();
        const alts = rs.length === 1 ? [...rs[0]].map(a => (prev + ' ' + a.transcript).trim()) : [full];
        if (full) { last = alts; heardAt = Date.now(); onPartial && onPartial(full); }
        if (rs.every(x => x.isFinal) && full) finals = alts;
      };
      r.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return; // onend decide si seguimos escuchando
        if (over) return; over = true; clearInterval(tm);
        if (last.length) return resolve(last);
        reject({ code: e.error });
      };
      r.onend = () => {
        if (over) return;
        // si se cortó solo antes de que hablaran (pasa mucho en iPad), vuelve a escuchar sin que tengan que tocar otra vez
        if (hold && !mine && Date.now() - t0 < 30000 && restarts < 12) { prev = last[0] || prev; finals = []; restarts++; try { make(); r.start(); return; } catch (e) { } }
        if (!hold && !mine && !heardAt && Date.now() - t0 < 9000 && restarts < 3) { restarts++; try { make(); r.start(); return; } catch (e) { } }
        // si se cortó a media frase (una pausa del niño), sigue escuchando y junta lo que diga después
        if (!hold && !mine && heardAt && Date.now() - heardAt < 1200 && Date.now() - t0 < 15000 && restarts < 4) { prev = last[0] || prev; finals = []; restarts++; try { make(); r.start(); return; } catch (e) { } }
        finish();
      };
    };
    make();
    try { r.start(); } catch (e) { return reject({ code: 'start' }); }
    tm = setInterval(() => {
      const now = Date.now();
      if (hold) { if (now - t0 > 30000) { mine = true; finish(); } return; }
      if (heardAt && now - heardAt > 1500) { mine = true; finish(); }       // ya habló y se quedó callado
      else if (!heardAt && now - t0 > 10000) { mine = true; finish(); }    // nunca habló
      else if (now - t0 > 20000) { mine = true; finish(); }                // tope
    }, 250);
    stopFn = () => { mine = true; setTimeout(finish, hold ? 700 : 350); try { r.stop(); } catch (e) { } };
  });
  const ocultar = () => { if (document.hidden) stopFn(); };
  const salir = () => stopFn();
  const limpiar = () => {
    document.removeEventListener('visibilitychange', ocultar);
    window.removeEventListener('pagehide', salir);
  };
  document.addEventListener('visibilitychange', ocultar);
  window.addEventListener('pagehide', salir);
  p.then(limpiar, limpiar);
  return { promise: p, stop: salir };
};

// ---------- comparación de pronunciación ----------
const lev = (a, b) => { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let prev = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
K.lev = lev;
K.sim = (a, b) => { if (!a && !b) return 1; return 1 - lev(a, b) / Math.max(a.length, b.length); };
// idiomas disponibles
K.LANGS = {
  en: { name: 'Inglés', low: 'inglés', flag: '🇺🇸', exam: 'CEFR', sub: '英語', top: 'C2+', start: 'Pre-A1', hi: "Hello! Let's learn together.", en: 'English' },
  ja: { name: 'Japonés', low: 'japonés', flag: '🇯🇵', exam: 'JLPT', sub: '日本語', top: 'N1+', start: 'antes de N5', cjk: true, rom: 'Romaji', hi: 'こんにちは！いっしょにべんきょうしましょう。', en: 'Japanese' },
  zh: { name: 'Mandarín', low: 'mandarín', flag: '🇨🇳', exam: 'HSK', sub: '中文', top: 'HSK 7–9+', start: 'antes de HSK 1', cjk: true, rom: 'Pinyin', hi: '你好！我们一起学习吧。', en: 'Mandarin Chinese' },
  fr: { name: 'Francés', low: 'francés', flag: '🇫🇷', exam: 'CEFR', sub: 'Français', top: 'C2+', start: 'Pre-A1', hi: 'Bonjour ! On apprend ensemble ?', en: 'French' },
  it: { name: 'Italiano', low: 'italiano', flag: '🇮🇹', exam: 'CEFR', sub: 'Italiano', top: 'C2+', start: 'Pre-A1', hi: 'Ciao! Impariamo insieme?', en: 'Italian' },
  pt: { name: 'Portugués', low: 'portugués', flag: '🇧🇷', exam: 'CEFR', sub: 'Português', top: 'C2+', start: 'Pre-A1', hi: 'Olá! Vamos aprender juntos?', en: 'Brazilian Portuguese' }
};
K.lang = (l) => K.LANGS[l] || K.LANGS.en;
K.isCJK = (l) => !!K.lang(l).cjk;
K.strip = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
// lo que cambia por idioma: cada curso guarda su propio avance
K.COURSE = ['node', 'srs', 'stars', 'level', 'placed', 'placeRun', 'aiUnits', 'phon', 'adapt', 'stories', 'fixes', 'crs'];
const blankCourse = () => ({ node: 0, srs: {}, stars: {}, level: '', placed: false, aiUnits: [], phon: {}, adapt: .8, stories: {}, fixes: [] });
K.snapCourse = (P) => { const c = {}; K.COURSE.forEach(k => { if (P[k] !== undefined) c[k] = P[k]; }); return JSON.parse(JSON.stringify(c)); };
K.langsOf = (P) => { const l = new Set([P.lang, ...(P.langs || []), ...Object.keys(P.courses || {})]); return [...l].filter(x => window.CONTENT[x]); };
K.courseOf = (P, lang) => lang === P.lang ? K.snapCourse(P) : Object.assign(blankCourse(), (P.courses || {})[lang] || {});
K.switchLang = (P, lang) => {
  if (!window.CONTENT[lang] || lang === P.lang) return;
  P.courses = P.courses || {}; P.courses[P.lang] = K.snapCourse(P);
  const c = Object.assign(blankCourse(), P.courses[lang] || {}); delete P.courses[lang];
  K.COURSE.forEach(k => { delete P[k]; }); Object.assign(P, c);
  P.lang = lang; P.langs = [...new Set([...(P.langs || []), lang])];
};
// pone un perfil (copia) en el idioma activo de otro, para poder unirlos
K.alignLang = (o, lang) => { const c = JSON.parse(JSON.stringify(o)); if (c.lang && c.lang !== lang && window.CONTENT[lang]) K.switchLang(c, lang); return c; };
const mergeCourse = (a, b) => {
  if (!a) return b; if (!b) return a;
  const [x, y] = (a.crs || 0) !== (b.crs || 0) ? ((a.crs || 0) > (b.crs || 0) ? [a, b] : [b, a]) : (a.node || 0) >= (b.node || 0) ? [a, b] : [b, a]; const m = JSON.parse(JSON.stringify(x));
  m.placed = (x.crs || 0) !== (y.crs || 0) ? !!x.placed : !!(x.placed || y.placed); if (m.placed) delete m.placeRun;
  if ((x.crs || 0) === (y.crs || 0)) { m.stars = m.stars || {}; for (const [k, v] of Object.entries(y.stars || {})) m.stars[k] = Math.max(m.stars[k] || 0, v); }
  m.srs = m.srs || {}; for (const [id, c] of Object.entries(y.srs || {})) if (!m.srs[id] || (c.s || 0) > (m.srs[id].s || 0)) m.srs[id] = c;
  if ((y.aiUnits || []).length > (m.aiUnits || []).length) m.aiUnits = y.aiUnits;
  m.stories = Object.assign({}, y.stories || {}, m.stories || {}); m.fixes = K.unionFixes(m.fixes, y.fixes); return m;
};
K.mergeCourses = (a, b) => { const out = {}; for (const l of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) out[l] = mergeCourse((a || {})[l], (b || {})[l]); return out; };
const numWords = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
K.normEn = (s) => K.strip(s).toLowerCase().replace(/’/g, "'").replace(/\b(\d+)\b/g, (m) => numWords[m] || m).replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
K.kata2hira = (s) => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
K.normJa = (s) => K.kata2hira(String(s).replace(/[\s、。！？!?.,「」・ー]/g, ''));
// target: {text, kana} ; heard: [alternativas]
K.scoreSpeech = (lang, target, heardAlts) => {
  if (lang === 'zh') {
    const nz = (x) => String(x || '').replace(/[\s，。！？、,.!?“”"']/g, '');
    let best = { score: 0, heard: heardAlts[0] || '' };
    for (const h of heardAlts) { const s = K.sim(nz(h), nz(target.text)); if (s > best.score) best = { score: s, heard: h }; }
    const hk = nz(best.heard);
    const marks = [...nz(target.text)].map(c => ({ w: c, s: hk.includes(c) ? 1 : (best.score > .85 ? .7 : 0) }));
    return { score: Math.round(best.score * 100), heard: best.heard, marks };
  }
  if (lang === 'ja') {
    let best = { score: 0, heard: heardAlts[0] || '' };
    for (const h of heardAlts) {
      const hn = K.normJa(h);
      const s = Math.max(K.sim(hn, K.normJa(target.text)), target.kana ? K.sim(hn, K.normJa(target.kana)) : 0);
      if (s > best.score) best = { score: s, heard: h };
    }
    const chars = [...(target.kana || target.text)].filter(c => !/[、。！？\s]/.test(c));
    const hk = K.normJa(best.heard);
    const marks = chars.map(c => ({ w: c, s: hk.includes(K.kata2hira(c)) ? 1 : (best.score > .85 ? .7 : 0) }));
    return { score: Math.round(best.score * 100), heard: best.heard, marks };
  }
  const tw = K.normEn(target.text).split(' ');
  let best = null;
  for (const h of heardAlts) {
    const hw = K.normEn(h).split(' ').filter(Boolean);
    const used = new Set();
    const marks = tw.map((w, i) => {
      let bs = 0, bj = -1;
      hw.forEach((x, j) => { if (used.has(j)) return; const s = K.sim(w.replace(/'/g, ''), x.replace(/'/g, '')) - Math.abs(j - i) * .02; if (s > bs) { bs = s; bj = j; } });
      if (bs >= .55 && bj >= 0) used.add(bj);
      return { w, s: bs >= .99 ? 1 : bs >= .7 ? .7 : 0 };
    });
    const extra = Math.max(0, hw.length - used.size) * .05;
    const score = Math.max(0, Math.round((marks.reduce((a, m) => a + m.s, 0) / tw.length - extra) * 100));
    if (!best || score > best.score) best = { score, heard: h, marks };
  }
  return best || { score: 0, heard: '', marks: tw.map(w => ({ w, s: 0 })) };
};
// consejos para hispanohablantes
K.tips = (lang, text) => {
  const t = []; const s = text.toLowerCase();
  if (lang === 'en') {
    if (/th/.test(s)) t.push(['th', 'Pon la punta de la lengua entre los dientes y sopla suave: "think", "this". No es "t" ni "d".']);
    if (/\bs[ptkcmnlw]/.test(s)) t.push(['s + consonante', 'No agregues "e" al inicio: di "sschool", no "eschool".']);
    if (/v/.test(s)) t.push(['v', 'La "v" inglesa vibra: dientes de arriba sobre el labio de abajo. Distinta de la "b".']);
    if (/\bh/.test(s)) t.push(['h', 'La "h" suena como un suspiro suave (como una "j" muy ligera).']);
    if (/[a-z]{3}[^e]ed\b|[a-z]{2}[^aeiou]ed\b/.test(s) && !/\b(red|bed|need|speed|seed|feed)\b/.test(s)) t.push(['-ed', 'El pasado "-ed" casi nunca es "ed": "played" = pleid, "worked" = workt.']);
    if (/(ee|ea)/.test(s) || /\bi[^aeiou]/.test(s)) t.push(['i corta / ii larga', '"ship" es corta y relajada; "sheep" es larga y sonriente.']);
    if (/[^aeiou]\b/.test(s) && /[dtkg]\b/.test(s)) t.push(['final', 'Pronuncia la consonante final: "dog", "cat". En español solemos comerla.']);
    if (/\by|j/.test(s)) t.push(['j / y', '"j" en inglés es como "ch" sonora ("jam"); "y" es como "i" ("yes").']);
    if (/w/.test(s)) t.push(['w', 'Empieza con labios redondos, como "u": "water" = uóter.']);
  } else if (lang === 'fr') {
    if (/r/.test(s)) t.push(['r francesa', 'Suena al fondo de la garganta, casi como una "j" suave: "rouge".']);
    if (/u/.test(s.replace(/ou|eu|au|œu/g, ''))) t.push(['u', 'Di "i" con los labios redondos como para silbar: "tu", "une".']);
    if (/ou/.test(s)) t.push(['ou', '"ou" suena como nuestra "u": "nous" = nu.']);
    if (/(an|en|on|in|un)\b|(an|en|on|in)[^aeiouyn]/.test(s)) t.push(['nasales', '"an", "on", "in" salen por la nariz y la "n" casi no se oye.']);
    if (/[a-z][st]\b|[a-z]x\b|ent\b/.test(s)) t.push(['final muda', 'Casi nunca se pronuncian la s, t o x del final: "petit" = petí.']);
    if (/eu|œu/.test(s)) t.push(['eu', 'Como una "e" con labios redondos: "deux", "bleu".']);
  } else if (lang === 'it') {
    if (/([bcdfglmnprstvz])\1/.test(s)) t.push(['dobles', 'Las consonantes dobles se sostienen un poquito: "gatto" = gat-to, "nonno" = non-no.']);
    if (/c[ei]|ci[aou]/.test(s)) t.push(['ci / ce', 'Suenan como "ch": "ciao" = chao, "cena" = chena.']);
    if (/ch[ei]/.test(s)) t.push(['chi / che', 'Suenan como "qui / que": "chiave" = kiave.']);
    if (/g[ei]/.test(s)) t.push(['gi / ge', 'Suenan como una "y" fuerte: "gelato" = yelato.']);
    if (/gli/.test(s)) t.push(['gli', 'Parecida a "ll" en "calle": "figlio".']);
    if (/gn/.test(s)) t.push(['gn', 'Suena como nuestra "ñ": "bagno" = baño.']);
    if (/sc[ei]/.test(s)) t.push(['sce / sci', 'Suena como "sh": "pesce" = peshe.']);
  } else if (lang === 'pt') {
    if (/ão|õe|ãe/.test(s)) t.push(['ão', 'Vocal nasal: sale por la nariz, como "aun" sin cerrar: "mão".']);
    if (/lh/.test(s)) t.push(['lh', 'Como la "ll" de "calle" bien suave: "olho".']);
    if (/nh/.test(s)) t.push(['nh', 'Suena como nuestra "ñ": "banho" = baño.']);
    if (/t[ie]\b|ti|d[ie]\b|di/.test(s)) t.push(['ti / di', 'En Brasil "ti" suena "chi" y "di" suena "yi": "dia" = yía.']);
    if (/^r|rr/.test(s)) t.push(['r fuerte', 'La "r" del inicio o "rr" suena como una "j" suave: "rio" = jío.']);
    if (/o\b/.test(s)) t.push(['o final', 'La "o" final suena casi como "u": "obrigado" = obrigadu.']);
  } else if (lang === 'zh') {
    t.push(['tonos', 'Cada sílaba tiene su tono: ā plano y alto, á sube, ǎ baja y sube, à baja fuerte. Cambiar el tono cambia la palabra.']);
    if (/[shzc]h|x|q/.test(text.ro || '')) t.push(['zh, ch, sh, x, q', 'zh/ch/sh con la lengua hacia atrás; x suena entre "s" y "sh"; q como "ch" con sonrisa.']);
  } else if (lang === 'ja') {
    if (/[ーうおう]{1}/.test(s) && /(ou|uu|oo|ō|ū|ー)/.test(s + (text.ro || ''))) t.push(['vocal larga', 'Las vocales largas duran el doble: おばさん (tía) ≠ おばあさん (abuela).']);
    if (/っ/.test(s)) t.push(['っ pequeña', 'Haz una pausita antes de la consonante: きって = kit·te.']);
    if (/[らりるれろ]/.test(s)) t.push(['r japonesa', 'Es un golpecito suave de lengua, entre "r" y "l", nunca la "rr".']);
    if (/(です|ます)/.test(s)) t.push(['です・ます', 'La "u" final casi no suena: "des", "mas".']);
    if (/ん/.test(s)) t.push(['ん', 'ん es una sílaba completa: dale su propio tiempo.']);
  }
  return t.slice(0, 2);
};

// ---------- datos ----------
const KEY = 'kotodama_v1';
const PEOPLE = [
  { id: 'mario', name: 'Mario papá', kid: false, lang: 'ja', masc: 'kitsu' },
  { id: 'brenda', name: 'Brenda', kid: false, lang: 'en', masc: 'oka' },
  { id: 'mario2', name: 'Mario', kid: true, lang: 'en', masc: 'tanu' },
  { id: 'daniel', name: 'Daniel', kid: true, lang: 'en', masc: 'ryu' },
  { id: 'ian', name: 'Ian', kid: true, lang: 'en', masc: 'capi' }
];
const blankProfile = (p) => ({
  id: p.id, name: p.name, kid: p.kid, lang: p.lang, masc: p.masc, photo: '',
  placed: false, node: 0, stars: {}, srs: {}, xp: 0, coins: 0, coinsTotal: 0, stamps: [], ach: {},
  streak: { n: 0, last: '' }, daily: { d: '', xp: 0, coins: 0, secs: 0 }, week: { k: '', xp: 0, secs: 0, yen: 0 },
  stats: { ok: 0, tot: 0, speakN: 0, speakHi: 0, lessons: 0, cards: 0, secs: 0, perfect: 0 },
  adapt: .8, aiUnits: [], langs: [p.lang], courses: {}, level: '', days: {}, paid: 0, earned: {}, phon: {}, stories: {}, t: 0
});
K.defaultSettings = () => ({ pin: '1234', ages: {}, born: { mario2: '2014-11-15', daniel: '2017-02-02', ian: '2018-08-20' }, goalXP: 50, voice: 'auto', requests: [], ledger: [], azKey: '', azRegion: 'japaneast', t: 0 });
K.load = () => {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (!s || !s.profiles) s = { profiles: {}, settings: K.defaultSettings(), current: '' };
  for (const p of PEOPLE) { s.profiles[p.id] = Object.assign(blankProfile(p), s.profiles[p.id] || {}, { name: p.name, kid: p.kid }); if (!window.CONTENT[s.profiles[p.id].lang]) s.profiles[p.id].lang = p.lang; }
  s.settings = Object.assign(K.defaultSettings(), s.settings || {}); s.settings.ages = s.settings.ages || {}; s.settings.born = Object.assign(K.defaultSettings().born, s.settings.born || {});
  K.state = s;
};
K.order = () => PEOPLE.map(p => p.id);
K.blankProfile = (id) => blankProfile(PEOPLE.find(p => p.id === id));
K.cur = () => K.state && K.state.profiles[K.state.current];
let saveT = null; const dirty = new Set();
// guarda en localStorage; si el aparato se quedó sin espacio, borra primero lo que se puede rehacer
// (registro de errores, autoguardados de partidas y luego ranuras viejas) para que el avance nunca se pierda
K.lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { }
  try { const ks = Object.keys(localStorage), t = (x) => { try { return JSON.parse(localStorage.getItem(x)).t || 0; } catch (_) { return 0; } };
    const drop = ['kErrLog'].concat(ks.filter(x => /^kSave_.*_auto$/.test(x)).sort((a, b) => t(a) - t(b)), ks.filter(x => /^kSave_/.test(x) && !/_auto$/.test(x) && x !== 'kSave_run').sort((a, b) => t(a) - t(b)));
    for (const x of drop) { if (x === k) continue; localStorage.removeItem(x); try { localStorage.setItem(k, v); console.warn('espacio liberado: ' + x); return true; } catch (_) { } } } catch (e) { }
  return false; };
K.save = (id) => {
  const now = Date.now();
  if (id === '_settings') K.state.settings.t = now; else if (id) K.state.profiles[id].t = now;
  if (id) dirty.add(id);
  try { K.lsSet(KEY, JSON.stringify(K.state)); } catch (e) { }
  clearTimeout(saveT); saveT = setTimeout(K.push, 1200);
};
// ---------- sincronización entre dispositivos (db del artifact) ----------
let pushing = false; const lastPush = {};
// al salir de la app se sube enseguida lo pendiente
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty.size) { K._pushNow = true; K.push().finally(() => { K._pushNow = false; }); } });
K.push = async () => {
  const db = K.cap.db; for (let i = 0; pushing && i < 60; i++) await new Promise(r => setTimeout(r, 250)); if (pushing) return; if (!db && !(K.ghReady && K.ghReady())) return; pushing = true;
  try {
    let err = null;
    for (const id of [...dirty]) {
      dirty.delete(id);
      // GitHub limita las escrituras (unas 500 por hora para toda la familia): como mucho una subida cada 20 s por perfil
      if (!db) { const now = Date.now(); if (!K._pushNow && now - (lastPush[id] || 0) < 20000) { dirty.add(id); clearTimeout(saveT); saveT = setTimeout(K.push, 20000 - (now - (lastPush[id] || 0)) + 200); continue; }
        lastPush[id] = now; await K.ghPush(id).catch(e => { dirty.add(id); err = (e && e.code) || 'red'; console.warn('gh push', e); }); continue; }
      const obj = id === '_settings' ? K.state.settings : K.state.profiles[id];
      await db.doc('fam/' + (id === '_settings' ? 'ajustes' : id)).set({ json: JSON.stringify(obj), t: obj.t || Date.now() });
    }
    if (!db) { const was = K.syncErr; K.syncErr = err; if (!err) K.syncOk = Date.now(); if (!was !== !err && K.onRemote) K.onRemote(); }
    K.synced = true;
  } catch (e) { console.warn('sync', e); } finally { pushing = false; }
};
K.startSync = () => {
  const db = K.cap.db;
  try {
    db.collection('fam').onSnapshot((snap) => {
      let changed = false;
      for (const d of snap.docs) {
        const v = d.data(); if (!v || !v.json) continue;
        let o; try { o = JSON.parse(v.json); } catch (e) { continue; }
        const id = d.id || (d.ref && d.ref.id) || (d.path || '').split('/').pop();
        if (id === 'ajustes') { if ((o.t || 0) > (K.state.settings.t || 0)) { K.state.settings = Object.assign(K.defaultSettings(), o); changed = true; } }
        else if (K.state.profiles[id] && JSON.stringify(o) !== JSON.stringify(K.state.profiles[id])) {
          if (K.inLesson && K.state.current === id) continue;
          const pp = PEOPLE.find(p => p.id === id), local = K.state.profiles[id];
          const merged = K.mergeP ? Object.assign(blankProfile(pp), K.mergeP(local, Object.assign(blankProfile(pp), o)), { name: pp.name, kid: pp.kid, lang: local.lang }) : ((o.t || 0) > (local.t || 0) ? Object.assign(blankProfile(pp), K.alignLang(o, local.lang), { name: pp.name, kid: pp.kid, lang: local.lang }) : local);
          if (JSON.stringify(merged) !== JSON.stringify(local)) { K.state.profiles[id] = merged; changed = true; }
          if (JSON.stringify(Object.assign({}, merged, { t: 0 })) !== JSON.stringify(Object.assign({}, o, { t: 0 }))) dirty.add(id);
        }
      }
      // lo local más nuevo sube
      if (!snap.metadata || !snap.metadata.fromCache) {
        const remote = new Set(snap.docs.map(d => d.id || (d.path || '').split('/').pop()));
        for (const id of K.order()) if (K.state.profiles[id].t && !remote.has(id)) dirty.add(id);
        if (K.state.settings.t && !remote.has('ajustes')) dirty.add('_settings');
        if (dirty.size) K.push();
      }
      if (changed) { try { K.lsSet(KEY, JSON.stringify(K.state)); } catch (e) { } K.synced = true; K.onRemote && K.onRemote(); }
    }, (e) => console.warn('sync err', e));
  } catch (e) { console.warn(e); }
};

// ---------- catálogo de ítems ----------
const cache = {};
K.catalog = (lang) => {
  if (cache[lang]) return cache[lang];
  const L = Object.assign({}, window.CONTENT[lang], { cjk: K.isCJK(lang) }); const items = {}; const units = [];
  L.bands.forEach((band, b) => band.units.forEach((u, ui) => {
    const ids = [], sids = [];
    const base = `${lang}:${band.id}:${ui}`;
    (u.w || []).forEach((w, i) => {
      const f = w.split('|'); const id = `${base}:w${i}`;
      items[id] = !L.cjk ? { id, ty: 'w', tgt: f[0], es: f[1], pic: f[2] || '' } : { id, ty: 'w', tgt: f[0], kana: f[1] || undefined, ro: f[2], es: f[3], pic: f[4] || '' };
      ids.push(id);
    });
    (u.k || []).forEach((w, i) => { const f = w.split('|'); const id = `${base}:k${i}`; items[id] = { id, ty: 'k', tgt: f[0], kana: f[0], ro: f[1], es: f[1] }; ids.push(id); });
    (u.v || []).forEach((w, i) => { const f = w.split('|'); const id = `${base}:v${i}`; items[id] = { id, ty: 'v', tgt: f[0], past: f[1], pp: f[2], es: f[3] }; ids.push(id); });
    (u.jv || []).forEach((w, i) => { const f = w.split('|'); const id = `${base}:j${i}`; items[id] = { id, ty: 'jv', tgt: f[0], kana: f[1], ro: f[2], es: f[3], masu: f[4], te: f[5] }; ids.push(id); });
    (u.s || []).forEach((w, i) => {
      const f = w.split('|'); const id = `${base}:s${i}`;
      items[id] = !L.cjk ? { id, ty: 's', tgt: f[0], es: f[1] } : { id, ty: 's', tgt: f[0], kana: f[1] || undefined, ro: f[2], es: f[3] };
      sids.push(id);
    });
    units.push({ b, ui, band, t: u.t, m: u.m, ids, sids });
  }));
  return (cache[lang] = { items, units, bands: L.bands, voice: L.voice, name: L.name });
};
// unidades generadas por IA (niveles infinitos) se agregan al catálogo del perfil
// crs sube cada vez que hay que corregir un avance: en el merge gana el crs mayor
// mario2: B2 (crs 2 corrige un aparato que volvía a C2; conserva hasta el nodo 106). daniel: repite el examen de nivel nuevo
K.RESETS = [{ id: 'mario2', lang: 'en', crs: 2, band: 4, node: 106, level: 'B1' }, { id: 'daniel', lang: 'en', crs: 1, exam: true }, { id: 'ian', lang: 'en', crs: 1, exam: true }];
K.applyResets = (P) => {
  if (!P) return false; let ch = false;
  for (const r of K.RESETS) {
    if (r.id !== P.id) continue;
    const reset = (o) => { if (r.exam) { o.node = 0; o.stars = {}; o.level = ''; o.aiUnits = []; o.placed = false; delete o.placeRun; o.crs = r.crs; ch = true; return; } const b0 = K.path(r.lang).findIndex(n => n.b === r.band); if (b0 < 0) return; const idx = r.node || b0; o.node = Math.min(o.node || 0, idx); for (const k of Object.keys(o.stars || {})) if (+k >= idx) delete o.stars[k]; o.level = r.level; o.aiUnits = []; o.placed = true; delete o.placeRun; o.crs = r.crs; ch = true; };
    if (P.lang === r.lang) { if ((P.crs || 0) < r.crs) reset(P); }
    else if (P.courses && P.courses[r.lang] && (P.courses[r.lang].crs || 0) < r.crs) reset(P.courses[r.lang]);
  }
  return ch;
};
K.unionFixes = (a, b) => { const out = [...(a || [])]; const ids = new Set(out.map(f => f.id)); (b || []).forEach(f => { if (f && !ids.has(f.id)) { out.push(f); ids.add(f.id); } }); return out.slice(-80); };
K.items = (P) => {
  const c = K.catalog(P.lang); if ((!P.aiUnits || !P.aiUnits.length) && !(P.fixes || []).length) return c.items;
  const all = Object.assign({}, c.items);
  (P.aiUnits || []).forEach((u) => { (u.items || []).forEach(it => { all[it.id] = it; }); });
  (P.fixes || []).forEach(it => { all[it.id] = it; });
  return all;
};
// frase corregida en una conversación → tarjeta de repaso (vence en 10 min)
K.addFix = (P, tgt, es) => {
  tgt = String(tgt || '').trim(); es = String(es || '').trim(); if (!tgt || !es || tgt.length > 140) return;
  let h = 0; for (const ch of tgt) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  const id = `${P.lang}:FIX:${h.toString(36)}`; P.fixes = P.fixes || [];
  if (!P.fixes.some(f => f.id === id)) { P.fixes.push({ id, ty: 's', tgt, es, fix: 1, kana: K.isCJK(P.lang) ? tgt : undefined }); if (P.fixes.length > 80) P.fixes.shift(); }
  K.grade(P, id, 0);
};

// ---------- camino de niveles ----------
// nodos: lecciones (3 por unidad), repaso cada 2 unidades, examen al final de cada banda, luego infinito
const pathCache = {};
K.path = (lang) => {
  if (pathCache[lang]) return pathCache[lang];
  const c = K.catalog(lang); const nodes = [];
  c.bands.forEach((band, b) => {
    const us = c.units.filter(u => u.b === b);
    us.forEach((u, k) => {
      for (let s = 0; s < 3; s++) nodes.push({ kind: 'lesson', b, unit: c.units.indexOf(u), step: s });
      if (k % 2 === 1 && k < us.length - 1) nodes.push({ kind: 'review', b, unit: c.units.indexOf(u) });
    });
    nodes.push({ kind: 'exam', b });
  });
  return (pathCache[lang] = nodes);
};
K.node = (lang, i) => { const p = K.path(lang); return i < p.length ? p[i] : { kind: 'inf', b: K.catalog(lang).bands.length - 1, n: i - p.length + 1 }; };
K.bandOfNode = (P) => K.node(P.lang, P.node).b;
// Maestría infinita: 3 lecciones = 1 unidad de Claude; 10 unidades = 1 rango (cada rango sube la dificultad)
K.infUnit = (n) => Math.ceil(n / 3);
K.infRank = (n) => 1 + Math.floor((K.infUnit(n) - 1) / 10);
K.roman = (x) => { const r = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, l] of r) while (x >= v) { s += l; x -= v; } return s; };
K.levelLabel = (P) => {
  const c = K.catalog(P.lang); const n = K.node(P.lang, P.node); const band = c.bands[n.b];
  return n.kind === 'inf' ? `${K.lang(P.lang).top} · Maestría ${K.roman(K.infRank(n.n))}` : band.label;
};
K.bandProgress = (P) => {
  const p = K.path(P.lang); const n = K.node(P.lang, P.node); if (n.kind === 'inf') return 1;
  const idx = p.map((x, i) => [x, i]).filter(([x]) => x.b === n.b).map(([, i]) => i);
  return Math.max(0, (P.node - idx[0]) / idx.length);
};

// ---------- repetición espaciada (SM-2 simplificado) ----------
// q: 0 = fallé, 1 = difícil, 2 = bien, 3 = fácil
K.grade = (P, id, q) => {
  const now = Date.now(); const c = P.srs[id] || { n: 0, i: 0, e: 2.5, d: 0, l: 0, s: 0 };
  if (q === 0) { c.n = 0; c.i = 0; c.l++; c.e = Math.max(1.3, c.e - .2); c.d = now + 10 * 60e3; }
  else {
    c.n++; c.i = c.n === 1 ? 1 : c.n === 2 ? (q === 3 ? 4 : 3) : Math.round(c.i * c.e * (q === 1 ? .7 : q === 3 ? 1.3 : 1));
    c.e = Math.min(3, Math.max(1.3, c.e + (q === 1 ? -.15 : q === 3 ? .1 : 0)));
    c.d = now + c.i * DAY - 3 * 3600e3;
  }
  c.s = now; P.srs[id] = c;
};
K.due = (P) => { const now = Date.now(); return Object.entries(P.srs).filter(([, c]) => c.d <= now).map(([id]) => id); };
K.difficulty = (c) => (c.l * 2) + (2.5 - c.e) * 4 + (c.d <= Date.now() ? 3 : 0) - Math.min(c.n, 6) * .5;
K.weakest = (P, n) => Object.entries(P.srs).sort((a, b) => K.difficulty(b[1]) - K.difficulty(a[1])).slice(0, n).map(([id]) => id);
K.mastery = (P) => { const v = Object.values(P.srs); return { seen: v.length, strong: v.filter(c => c.i >= 7).length }; };

// ---------- racha, tiempo, XP, monedas ----------
K.rollDay = (P) => {
  const t = K.today(); if (P.daily.d !== t) P.daily = { d: t, xp: 0, coins: 0, secs: 0, goal: false };
  const w = K.weekKey(); if (P.week.k !== w) P.week = { k: w, xp: 0, secs: 0, yen: 0 };
  if (P.streak.last) { const gap = Math.round((new Date(t) - new Date(P.streak.last)) / DAY); if (gap > 1) P.streak.n = 0; }
};
K.addXP = (P, n) => {
  K.rollDay(P); P.xp += n; P.daily.xp += n; P.week.xp += n;
  const goal = P.kid ? K.state.settings.goalXP : Math.round(K.state.settings.goalXP * .8);
  if (!P.daily.goal && P.daily.xp >= goal) {
    P.daily.goal = true; if (P.streak.last !== P.daily.d) { P.streak.n++; P.streak.last = P.daily.d; return 'streak'; }
  }
  return '';
};
// devuelve monedas efectivamente dadas (respeta el tope diario)
K.addCoins = (P, n) => { if (!P.kid || n <= 0) return 0; const D = K.day(P); D.raw += n; K.refreshEarn(P); return n; };
K.addTime = (P, secs) => { K.rollDay(P); P.daily.secs += secs; P.week.secs += secs; P.stats.secs += secs; K.day(P).eff += secs; };

// ---------- logros (cada uno da un sello) ----------
K.ACH = [
  { id: 'first', k: '始', t: 'Primera lección', d: 'Completaste tu primera lección', test: P => P.stats.lessons >= 1 },
  { id: 'l10', k: '進', t: '10 lecciones', d: 'Diez lecciones completadas', test: P => P.stats.lessons >= 10 },
  { id: 'l50', k: '道', t: '50 lecciones', d: 'Cincuenta lecciones en el camino', test: P => P.stats.lessons >= 50 },
  { id: 'w25', k: '語', t: '25 palabras', d: 'Capi: 25 palabras aprendidas', test: P => Object.keys(P.srs).length >= 25, m: 'capi' },
  { id: 'w100', k: '辞', t: '100 palabras', d: 'Capi: 100 palabras aprendidas', test: P => Object.keys(P.srs).length >= 100, m: 'capi' },
  { id: 'w300', k: '博', t: '300 palabras', d: 'Capi: 300 palabras', test: P => Object.keys(P.srs).length >= 300, m: 'capi' },
  { id: 's10', k: '声', t: 'Voz clara', d: 'Kitsu: 10 pronunciaciones de 85% o más', test: P => P.stats.speakHi >= 10, m: 'kitsu' },
  { id: 's50', k: '響', t: 'Voz de templo', d: 'Kitsu: 50 pronunciaciones de 85% o más', test: P => P.stats.speakHi >= 50, m: 'kitsu' },
  { id: 'p5', k: '完', t: 'Perfección', d: '5 lecciones perfectas', test: P => P.stats.perfect >= 5 },
  { id: 'c50', k: '覚', t: 'Memoria de dragón', d: 'Ryu: 50 flashcards repasadas', test: P => P.stats.cards >= 50, m: 'ryu' },
  { id: 'c300', k: '龍', t: 'Gran dragón', d: 'Ryu: 300 flashcards repasadas', test: P => P.stats.cards >= 300, m: 'ryu' },
  { id: 'st3', k: '火', t: 'Racha de 3 días', d: 'Practicaste 3 días seguidos', test: P => P.streak.n >= 3 },
  { id: 'st7', k: '継', t: 'Racha de 7 días', d: 'Una semana completa', test: P => P.streak.n >= 7 },
  { id: 'st30', k: '鉄', t: 'Racha de 30 días', d: 'Un mes sin fallar', test: P => P.streak.n >= 30 },
  { id: 'h1', k: '時', t: '1 hora', d: 'Una hora de práctica total', test: P => P.stats.secs >= 3600 },
  { id: 'h10', k: '刻', t: '10 horas', d: 'Diez horas de práctica', test: P => P.stats.secs >= 36000 }
];
K.checkAch = (P) => { const got = []; for (const a of K.ACH) if (!P.ach[a.id] && a.test(P)) { P.ach[a.id] = K.today(); got.push({ k: a.k, t: a.t, d: a.d, kind: 'ach' }); } return got; };

// ---------- sello goshuin (SVG) ----------
const KN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const kNum = (n) => n <= 10 ? KN[n] : n < 20 ? '十' + KN[n - 10] : (KN[Math.floor(n / 10)] + '十' + (n % 10 ? KN[n % 10] : ''));
K.reiwa = (dstr) => { const d = dstr ? new Date(dstr + 'T12:00:00') : new Date(); return '令和' + kNum(d.getFullYear() - 2018) + '年' + kNum(d.getMonth() + 1) + '月' + kNum(d.getDate()) + '日'; };
K.goshuinSVG = (st, animated) => {
  const big = K.esc(st.k || '合'); const date = K.reiwa(st.date); const top = st.kind === 'exam' ? '合格' : st.kind === 'unit' ? '修了' : '達成';
  const sub = st.sub || '言霊';
  const vt = (txt, x, y, size, cls, delay) => [...txt].map((c, i) => `<text class="cal ${animated ? 'w' : ''}" x="${x}" y="${y + i * size * 1.05}" font-size="${size}" text-anchor="middle" style="${animated ? `animation-delay:${delay + i * .12}s` : 'opacity:1'}">${K.esc(c)}</text>`).join('');
  // texto de abajo (p. ej. «Campeón: Santuario Arakurayama Sengen #1»): se parte en dos renglones y se ajusta al ancho del papel para que nunca se salga
  const foot = (txt) => {
    const W = 296, est = (t, fs) => [...t].length * fs * .6;
    let lines = [txt], fs = 17;
    if (est(txt, fs) > W) {
      fs = 15; const ci = txt.indexOf(': ');
      if (ci > 0) lines = [txt.slice(0, ci + 1), txt.slice(ci + 2)];
      else { const ws = txt.split(' '); let best = 1, bd = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(ws.slice(0, i).join(' ').length - ws.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } } lines = ws.length > 1 ? [ws.slice(0, best).join(' '), ws.slice(best).join(' ')] : [txt]; }
    }
    const y0 = lines.length > 1 ? 432 : 450;
    return lines.map((l, i) => `<text class="cal ${animated ? 'w' : ''}" x="170" y="${y0 + i * fs * 1.3}" font-size="${fs}" text-anchor="middle"${est(l, fs) > W ? ` textLength="${W}" lengthAdjust="spacingAndGlyphs"` : ''} style="${animated ? `animation-delay:${2 + i * .25}s` : 'opacity:1'};font-family:'M PLUS Rounded 1c',sans-serif;font-weight:800">${K.esc(l)}</text>`).join('');
  };
  return `<svg viewBox="0 0 340 476" xmlns="http://www.w3.org/2000/svg">
  <defs><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${(st.k || 'a').charCodeAt(0) % 50}"/><feDisplacementMap in="SourceGraphic" scale="3.5"/></filter>
  <filter id="inkb"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="2"/></filter></defs>
  ${animated ? '' : '<rect width="340" height="476" fill="#fbf4e6"/>'}
  <g filter="url(#inkb)">
  ${vt('奉拝', 290, 70, 30, '', .2)}
  ${vt(top, 290, 150, 26, '', .5)}
  ${vt(date, 52, 70, 19, '', 1.3)}
  ${vt(sub, 52, 300, 21, '', 1.7)}
  </g>
  <g class="seal ${animated ? '' : 'hit'}" filter="url(#rough)" style="${animated ? '' : 'opacity:.92;transform:rotate(-7deg)'}">
    <circle cx="170" cy="250" r="92" fill="none" stroke="#d93a2f" stroke-width="9"/>
    <circle cx="170" cy="250" r="78" fill="none" stroke="#d93a2f" stroke-width="2.5"/>
    <text x="170" y="285" text-anchor="middle" font-size="98" font-family="Yuji Syuku,serif" fill="#d93a2f">${big}</text>
    <text x="170" y="198" text-anchor="middle" font-size="16" font-family="Yuji Syuku,serif" fill="#d93a2f">言 霊</text>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${170 + Math.cos(i * .785) * 85}" cy="${250 + Math.sin(i * .785) * 85}" r="3.4" fill="#d93a2f"/>`).join('')}
  </g>
  ${foot(st.t || '')}
  </svg>`;
};
})();

// ---------- voz de hombre en diálogos ----------
K.maleVoice = (lang) => { try { const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  return vs.find(v => /\b(male|man)\b|daniel|alex|aaron|arthur|fred|thomas|jorge|diego|juan|reed|rocko|grandpa|eddy|otoya|hattori|luca|felipe|ricardo|li-mu|yunxi|henri|nicolas/i.test(v.name) && !/female/i.test(v.name)) || null; } catch (e) { return null; } };
const FEM = /^(mar[ií]a|ana|lucy|emma|emily|sarah|sara|anna|lisa|kate|amy|mia|olivia|sophie|sofia|sofía|laura|julia|marie|claire|chloé|chloe|giulia|francesca|beatriz|camila|yuki|sakura|hana|aiko|yumi|mei|li na|xiao ?mei|wang fang|jenny|mary|alice|lily|grace|rosa|carmen|lucía|lucia|elena|isabel|isabella|chiara|léa|lea|manon|ines|inès|fernanda|juliana|mariana|gabriela|ayaka|haruka|misaki)$/i;
const MAS = /^(john|tom|mike|david|james|paul|peter|mark|sam|ben|jack|max|leo|lucas|luca|marco|pierre|jean|louis|hugo|paulo|pedro|joão|joao|carlos|juan|diego|miguel|josé|jose|pablo|andrea|giovanni|matteo|ken|kenji|takashi|hiroshi|taro|tarō|yuto|haruto|daiki|sho|li ming|wang wei|zhang wei|xiao ming|li lei|tim|bob|alex|daniel|thomas|nick|ryan|kevin|luis|rafael|gabriel|antoine|lorenzo|tiago|rodrigo|bruno|ricardo|riku|sota|ren)$/i;
K.dlgSex = (d) => { if (!d || !d.lines || d.lines.every(l => l.g)) return d; const by = {};
  d.lines.forEach(l => { if (l.g) by[l.who] = l.g; });
  ['A', 'B'].forEach(w => { if (by[w]) return; const l = d.lines.find(x => x.who === w); const n = l ? String(l.name || '').trim() : '';
    by[w] = FEM.test(n) ? 'f' : MAS.test(n) ? 'm' : /(ko|mi|ka|na)$/i.test(n) && n.length > 2 && !/^(mike|steve|pierre|jorge)$/i.test(n) ? 'f' : /o$/i.test(n) ? 'm' : /a$/i.test(n) ? 'f' : ''; });
  if (!by.A && !by.B) { by.A = 'f'; by.B = 'm'; } else if (!by.A) by.A = by.B === 'm' ? 'f' : 'm'; else if (!by.B) by.B = by.A === 'm' ? 'f' : 'm';
  d.lines.forEach(l => { if (!l.g) l.g = by[l.who]; }); return d; };
