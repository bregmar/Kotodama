// Kotodama: Fiesta Kotodama — tablero de fiesta en 3D con tus criaturas, templos, artículos, fichas y minijuegos (diseño original)
(function () {
const G = K.games = K.games || {}; const AR = () => window.ARENA; const T = () => window.THREE;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ritmo (Mario 2026-12-18, «nada de esperas largas»): en el turno de la compu todo va más rápido (fiesta-ritmo.js); en los minijuegos nunca
const RIT = () => { try { return S && S.fastCpu && !G.FZ_CURM ? (G.FZ_RITMO ? G.FZ_RITMO.cpuK : .6) : 1; } catch (e) { return 1; } };
// Letreros: en el turno de la compu no bajan de seis décimas de su tiempo, para que se alcancen a leer.
const leer = (ms) => new Promise(r => setTimeout(r, ms * Math.max(.6, RIT())));
const sleep = (ms) => new Promise(r => setTimeout(r, ms * RIT()));
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n);
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, eOut = (t) => 1 - Math.pow(1 - t, 3), eBack = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const COLS = ['#ff4d6d', '#3d8bff', '#ffc21a', '#3cc47c'], CNAME = ['Rojo', 'Azul', 'Amarillo', 'Verde'];
const ovl = (html, cls = '') => { const o = document.createElement('div'); o.className = 'ar-ov fz-anim ' + cls; o.innerHTML = html; document.body.appendChild(o); return o; };

// Primer cuadro de una escena: pedir todos sus sombreadores de una vez para que la tarjeta gráfica los prepare
// a la vez. Sin esto cada material espera a que termine el anterior y la entrada se queda parada más tiempo.
// Mientras los prepara (como mucho 0,7 s) devuelve true: ese cuadro no se dibuja y el juego sigue atendiendo
// botones, sonido y reloj, en vez de quedarse esperando a la tarjeta con todo detenido.
const estrenadas = new WeakMap();
G.FZ_ESTRENO = (r, s, cam) => {
  let e = estrenadas.get(s);
  if (e?.r === r) { if (e.fin && performance.now() < e.fin) return true; e.fin = 0; return false; }
  estrenadas.set(s, e = { r, fin: 0 });
  try {
    if (localStorage.kFzEstreno === '0') return false;
    if (!r.compileAsync || !r.extensions?.get?.('KHR_parallel_shader_compile')) { r.compile(s, cam); return false; }
    e.fin = performance.now() + 700;
    const listo = () => { e.fin = 0; };
    r.compileAsync(s, cam).then(listo, listo);
    return true;
  } catch (x) { e.fin = 0; console.warn('estreno', x); return false; }
};
// ---------- sonido ----------
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
// Una única salida de efectos por contexto. Conserva el centro de las notas y
// redondea los agudos y las sumas de varios jugadores sin retrasar los golpes.
const fxOutputs = new WeakMap();
const fxOut = a => {
  if (fxOutputs.has(a)) return fxOutputs.get(a);
  const eq = a.createBiquadFilter(), level = a.createGain(), soft = a.createWaveShaper();
  eq.type = 'highshelf'; eq.frequency.value = 1800; eq.gain.value = -6;
  level.gain.value = .76;
  soft.curve = Float32Array.from({ length: 1025 }, (_, i) => .42 * Math.tanh((i / 512 - 1) / .42));
  eq.connect(level).connect(soft).connect(a.destination);
  fxOutputs.set(a, eq);
  return eq;
};
const fxNoise = (t0, d, v = .3, freq = 120) => {
  const a = ac(); if (!a) return;
  const b = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * d)), a.sampleRate);
  const samples = b.getChannelData(0), rise = Math.min(samples.length / 6, a.sampleRate * .004);
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.min(1, i / rise) * Math.pow(1 - i / samples.length, 3);
  const s = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; lp.type = 'lowpass'; lp.frequency.value = Math.min(2100, freq); g.gain.value = v;
  s.connect(lp).connect(g).connect(fxOut(a)); s.start(a.currentTime + t0);
};
// Mantener la música sintetizada en su salida y con su envolvente originales.
const synth = musicNote => (f, t0, d, ty = 'sine', v = .12, f2) => {
  const a = ac(); if (!a) return;
  const nivel = musicNote ? (K.MUS?.nivelFiesta?.() ?? 1) : 1;
  if (nivel <= 0) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = !musicNote && (ty === 'square' || ty === 'sawtooth') ? 'triangle' : ty;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(musicNote ? v * nivel : Math.min(v, .2), t + (musicNote ? .01 : Math.min(.014, d * .3)));
  g.gain.exponentialRampToValueAtTime(.0005, t + d);
  if (!musicNote) g.gain.linearRampToValueAtTime(0, t + d + .008);
  o.connect(g).connect(musicNote ? a.destination : fxOut(a)); o.start(t); o.stop(t + d + .05);
};
const tone = synth(false), musicTone = synth(true);
// transición tipo videojuego: bandas diagonales con pétalos que tapan y destapan la pantalla
const wipe = (fn, emb = '⛩️') => window.KCINE && !window.KCINE.off() ? window.KCINE.wipe(fn, emb) : wipe0(fn, emb);
const wipe0 = (fn, emb = '⛩️') => new Promise(res => {
  const w = document.createElement('div'); w.className = 'fz-wipe'; w.innerHTML = `<i></i><i></i><i></i><b>${emb}</b>${Array.from({ length: 14 }, (_, k) => `<s style="--x:${Math.random() * 100}%;--d:${(Math.random() * .4).toFixed(2)}s;--r:${ri(360)}deg">🌸</s>`).join('')}`;
  document.body.appendChild(w); try { tone(300, 0, .35, 'sawtooth', .035, 1400); tone(1200, .25, .3, 'sine', .05, 500); } catch (e) {}
  setTimeout(() => { let out; try { out = fn && fn(); } catch (e) { console.error(e); } w.classList.add('out'); setTimeout(() => w.remove(), 700);
    Promise.resolve(out).then(res, (e) => { console.error('mini', e && e.stack || e); res(undefined); }); }, 520); });
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const bell = (f, t0 = 0, d = .5, v = .08, play = tone) => { play(f, t0, d, 'sine', v); play(f * 2, t0, d * .6, 'sine', v * .35); play(f * 3.01, t0, d * .3, 'sine', v * .12); };
const sfx = {
  hop: () => { const p = rnd(.95, 1.1); tone(420 * p, 0, .12, 'sine', .12, 760 * p); },
  land: () => { tone(150, 0, .12, 'sine', .16, 80); fxNoise(0, .06, .08, 600); },
  coin: (n = 1) => { const CN = G.FZ_JUICE && G.FZ_JUICE.coin; for (let k = 0; k < Math.min(6, n); k++) { if (CN) setTimeout(() => CN.ding(k), k * 75); else bell(1047 * Math.pow(2, PENTA[k % 5] / 12), k * .07, .35, .06); } }, // «ka-ching» propio (fiesta-dado.js)
  lose: () => { tone(523, 0, .22, 'triangle', .08, 392); tone(392, .16, .3, 'triangle', .08, 330); },
  roll: () => { for (let k = 0; k < 6; k++) bell(660 * Math.pow(2, PENTA[ri(6)] / 12), k * .05, .12, .03); },
  hit: () => { G.FZ_OIDO?.evento?.('golpe'); bell(784, 0, .25, .08); bell(1175, .06, .35, .07); },
  event: () => { [0, 2, 4, 7].forEach((s2, k) => bell(523 * Math.pow(2, s2 / 12), k * .09, .4, .06)); },
  fan: () => { [0, 4, 7, 12, 16, 19, 24].forEach((s2, k) => bell(523 * Math.pow(2, s2 / 12), k * .09, .5, .06)); },
  go: () => { bell(1047, 0, .6, .09); bell(1568, .05, .6, .06); },
  beep: () => bell(784, 0, .2, .06),
  bump: () => { G.FZ_OIDO?.evento?.('golpe'); tone(200, 0, .14, 'sine', .2, 110); fxNoise(0, .06, .1, 900); },
  fall: () => tone(800, 0, .8, 'sine', .08, 200),
  boost: () => { tone(500, 0, .1, 'sine', .05, 900); },
  jump: () => tone(400, 0, .3, 'sine', .07, 1000),
  // pasitos suaves (en los minijuegos, al ritmo de las piernas) y un «fiu» al brincar
  step: (run) => { if (!ac() || G.FZ_OIDO?.paso(G.FZ_CURM, run)) return; fxNoise(0, .045, run ? .05 : .035, rnd(900, 1400)); tone(rnd(110, 140), 0, .05, 'sine', run ? .035 : .025, 80); },
  whoosh: () => { if (!ac()) return; fxNoise(0, .18, .05, 2400); tone(300, 0, .22, 'sine', .035, 620); }
};
let STEPT = 0;
// música alegre sencilla (se puede apagar)
const koto = (f, t0, v = .07) => { const a2 = ac(); if (!a2) return; musicTone(f, t0, 1.1, 'triangle', v); musicTone(f * 1.003, t0, .9, 'sine', v * .6); musicTone(f * 2, t0, .25, 'sine', v * .25); K.noise && K.noise(t0, .02, v * .4, 3000); };
const flute = (f, t0, d, v = .035) => { const a2 = ac(); if (!a2) return; const o = a2.createOscillator(), g = a2.createGain(), lf = a2.createOscillator(), lg = a2.createGain(), t = a2.currentTime + t0; o.type = 'sine'; o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .12);
  lf.frequency.value = 5.2; lg.gain.value = f * .012; lf.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .15); g.gain.setValueAtTime(v, t + d * .7); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a2.destination); o.start(t); lf.start(t); o.stop(t + d + .05); lf.stop(t + d + .05); };
const YO = [0, 2, 5, 7, 9]; // escala yo (alegre, típica de canciones japonesas)
// Frases propias en la escala yo. En Kasuga las campanas contestan al koto.
// En Zōjō-ji la flauta sigue el giro de los molinillos.
const frasesNoche = {
  kasuga: [[5, null, 7, 6, null, 4, null, null], [3, null, 5, null, 7, null, 6, null], [4, 5, null, 7, null, 8, null, null], [6, null, 4, null, 5, null, null, null]],
  zojoji: [[4, 5, null, 6, 8, null, 7, null], [6, null, 4, 3, 5, null, null, null], [5, 7, null, 8, 9, null, 7, null], [6, null, 3, 4, 5, null, null, null]]
};
const music = { on: false, t: null, step: 0, mel: [],
  note: (deg, base = 293.66) => base * Math.pow(2, (YO[((deg % 5) + 5) % 5] + 12 * Math.floor(deg / 5)) / 12),
  // música propia de cada tablero (musica.js, K.MUS); si no hay archivo, queda la melodía sintetizada de siempre
  ext: false, bk: () => { const B = S && G.FZ_BOARDS[S.bi]; return B && B.id; },
  zona(k) {
    if (!this.on || !K.MUS) return;
    this.enMini = !!k;
    K.MUS.zona(k || (this.ext ? this.bk() : null));
  },
  start() { if (this.on) return; if (K.MUS && K.MUS.zona(this.bk())) { this.on = true; this.ext = true; return; } this.ext = false; this.on = true;
    const id = this.bk(), melodia = frasesNoche[id];
    this.step = 0; this.enMini = false;
    const bpm = id === 'kasuga' ? 82 : id === 'zojoji' ? 102 : 96, sp = 60 / bpm / 2; let deg = 5;
    this.t = setInterval(() => { if (!S || document.hidden || window.kPause?.paused || this.enMini || G.FZ_CURM || (K.MUS && !K.MUS.on) || !ac()) return; const s2 = this.step++, bar = Math.floor(s2 / 8) % 8, beat = s2 % 8;
      if (melodia) {
        if (document.querySelector('#fzov .fz-host, #fzov .fz-recuerdo')) return;
        const deg = melodia[bar % 4][beat], final = S.rounds - S.round < 3;
        if (beat === 0 || beat === 4) {
          const bajo = [0, -2, -1, 0][bar % 4];
          koto(this.note(bajo + (beat ? 2 : 0)), 0, .042);
          musicTone(86, 0, .26, 'sine', .073, 53);
        }
        if (deg != null) {
          if (id === 'kasuga' && bar % 2) bell(this.note(deg), 0, sp * 2.5, .044, musicTone);
          else if (id === 'zojoji' && bar >= 4 && beat % 2 === 0) flute(this.note(deg), 0, sp * 1.75, .047);
          else koto(this.note(deg), 0, .052);
        }
        if (final && (beat === 3 || beat === 6)) musicTone(125, 0, .16, 'sine', .065, 82);
        if (final && beat === 7) bell(this.note(8 + bar % 3), 0, .29, .028, musicTone);
        return;
      }
      if (beat === 0 || beat === 4) { musicTone(73.4, 0, .35, 'sine', .14, 55); } if (beat === 6 && bar % 2) musicTone(110, 0, .2, 'sine', .07, 80); // taiko suave
      if (beat % 2 === 0) koto(this.note([0, 2, 3, 1, 0, 3, 2, 4][bar] - 5 + (beat === 4 ? 2 : 0)), 0, .05); // bajo del koto
      if (bar < 4) { if (Math.random() < .62) { deg = Math.max(3, Math.min(11, deg + [-2, -1, -1, 1, 1, 2, 0][ri(7)])); koto(this.note(deg), 0, .06); } }
      else if (beat === 0 || beat === 3 || beat === 6) { deg = Math.max(4, Math.min(10, deg + [-1, 1, 2, -2][ri(4)])); flute(this.note(deg) * 2, 0, sp * (beat === 6 ? 2 : 3) * .95); }
      if (beat === 7 && bar === 7) bell(1175, 0, .8, .03, musicTone);
    }, sp * 1000); },
  stop() { if (K.MUS) K.MUS.zona(null); this.ext = false; this.on = false; clearInterval(this.t); } };
const jingle = (k) => { try { if (k === 'gana' || k === 'final') G.FZ_OIDO?.evento?.('victoria'); K.MUS && K.MUS.jingle(k); } catch (e) { } };

// ---------- piezas 3D: la criatura (GLB con cuerpo flexible) o su dibujo ----------
const texCache = new Map();
const loadTex = (src) => { if (texCache.has(src)) return texCache.get(src); const p = new Promise(res => new (T().TextureLoader)().load(src, t => { t.colorSpace = 'srgb'; res(t); }, undefined, () => res(null))); texCache.set(src, p); return p; };
// Personajes de la fiesta (mitología japonesa) con esqueleto real y animaciones
const PJ = { kitsune: 'Kitsune', komaa: 'Komainu A', komaun: 'Komainu Un', kappa: 'Kappa', tengu: 'Karasu-tengu', raijin: 'Raijin', neko: 'Nekomata', ryu: 'Ryūjin', inoshishi: 'Inoshishi', zumian: 'Zumian', geisha: 'Geisha' };
const PJ_SECRET = [['grulla', 'Grulla de origami', 'Termina una fiesta de 15 rondas o más'], ['fenix', 'Fénix niño', 'Termina una fiesta de 30 rondas'], ['kodama', 'Kodama', 'Compra un portal en la tienda en todos los tableros'], ['buda', 'Buda niño de oro', 'Queda 1.º o 2.º en todos los tableros'], ['monje', 'Monje del templo', 'Practica 7 días seguidos'], ['hakuryu', 'Hakuryū, dragón divino', '']]; // hakuryu: secreto sin pistas (fiesta-hoju.js); no sale en las listas hasta ganarlo // el monje se gana practicando (vitrina.js: G.FZ_PJ_HAS)
const pjHas = (Q, k) => { if (K.tester && K.tester(Q)) return true; const F = (Q && Q.fiesta) || {}, nb = (G.FZ_BOARDS || []).length || 6; return k === 'grulla' ? (F.r15 || 0) > 0 : k === 'fenix' ? (F.r30 || 0) > 0 : k === 'kodama' ? (F.portal || []).length >= nb : k === 'buda' ? (F.top2 || []).length >= nb : k === 'hakuryu' ? !!F.hakuryu : G.FZ_PJ_HAS ? !!G.FZ_PJ_HAS(Q, k) : false; };
PJ_SECRET.forEach(([k, n]) => PJ[k] = n);
// personajes propios (pedido de Mario): G.PJ_OWNER[clave] = id de perfil. Solo su dueño lo elige si está jugando, salvo que confirme otro personaje.
const PJ_OWNER = G.PJ_OWNER = G.PJ_OWNER || {};
PJ_OWNER.inoshishi = 'mario2'; // el jabalí guardián es de Mario hijo
PJ_OWNER.zumian = 'ian'; // Zumian, el luchador de sumo de Ian
PJ.samurai = 'Samurái'; PJ_OWNER.samurai = 'daniel'; // el samurái de Daniel (pidió el más detallado de todos)
const PJ_READY = G.FZ_PJ_READY || ['kitsune', 'komaa', 'komaun', 'kappa', 'tengu', 'raijin', 'neko', 'ryu', 'geisha'];
const pjPrac = (Q) => { try { return AR().prac(Q) || 0; } catch (e) { return (Q.stats && Q.stats.prac) || 0; } };
const pjOpen = (Q) => PJ_READY.concat(PJ_SECRET.filter(([k]) => pjHas(Q, k)).map(x => x[0]));
// Mario 2026-12-29: la voz robótica del aparato leyendo historias no es agradable. Se narra solo con una voz natural
// (Azure con clave o la voz de claude.ai); sin ella, el texto se lee en pantalla.
const narraBien = () => { try { return !!((K.cap && K.cap.tts && K.state.settings.voice !== 'device') || (K.azureReady && K.azureReady())); } catch (e) { return false; } };
const narraLang = () => (document.documentElement.lang || '').startsWith('en') ? 'en-US' : 'es-MX';
G.FZ_NARRA = narraBien;
// Historias narradas y grabadas (narrador cálido, español e inglés): snd/relatos-pj-v1/<es|en>/<pj>.mp3 (tools/relatos-pj).
// Se oyen solo al tocar «Escuchar» (y en la tarjeta de historia); se callan al cambiar de personaje o salir.
const RELATO_DIR = 'snd/relatos-pj-v1/';
let relatoAud = null;
const callarRelato = () => { if (relatoAud) { try { relatoAud.pause(); } catch (e) {} relatoAud = null; } };
const contarRelato = (k) => { callarRelato(); if (K.sfx && K.sfx.on === false) return null;
  const a = new Audio(RELATO_DIR + ((document.documentElement.lang || '').startsWith('en') ? 'en' : 'es') + '/' + k + '.mp3');
  a.volume = .95; relatoAud = a; a.onended = () => { if (relatoAud === a) relatoAud = null; a.dispatchEvent(new Event('fin')); };
  a.play().catch(() => { if (relatoAud === a) relatoAud = null; }); return a; };
G.FZ_RELATO = { contar: contarRelato, callar: callarRelato };
const PJ_STORY = {
  inoshishi: ['猪', 'El inoshishi es el jabalí, uno de los 12 animales del zodiaco japonés. Es valiente, fuerte y siempre corre derecho hacia su meta sin rendirse: en japonés, «choto-mōshin» (猪突猛進) significa lanzarse con todas tus fuerzas como un jabalí. Es el mensajero de Marishiten, la diosa que protegía a los samuráis. En Kioto, el santuario Goō-jinja tiene jabalíes guardianes en lugar de komainu, y la gente va ahí a pedir piernas fuertes y sanas. Este pequeño guardián lleva el haori blanco del santuario y un amuleto dorado.'],
  kitsune: ['狐', 'Los zorros kitsune son los mensajeros de Inari, el dios del arroz y de la buena cosecha. En los santuarios de Inari, como Fushimi Inari en Kioto, hay miles de estatuas de zorros bajo túneles de torii rojos. Se dice que cuanto más sabio es un kitsune, más colas le salen: ¡hasta nueve! Les encanta el tofu frito, por eso el sushi envuelto en tofu se llama inari-zushi.'],
  komaa: ['狛犬・阿', 'Los komainu son perros-león que cuidan la entrada de templos y santuarios, siempre en pareja. Este tiene la boca abierta y dice «A», el primer sonido del alfabeto antiguo. Su trabajo es asustar a los malos espíritus para que no entren. Fíjate la próxima vez que visites un templo: ¡siempre están ahí!'],
  komaun: ['狛犬・吽', 'Este komainu tiene la boca cerrada y dice «Un», el último sonido. Juntos, «A» y «Un» significan el principio y el fin de todo. Por eso en japonés, cuando dos amigos se entienden sin hablar, se dice que tienen «a-un no kokyū»: respiran al mismo ritmo.'],
  kappa: ['河童', 'El kappa es un yōkai que vive en ríos y lagunas. Tiene un platito con agua en la cabeza que le da toda su fuerza. Si le haces una reverencia, él te la devuelve y se le derrama el agua, ¡por eso ser educado te protege! Le encantan los pepinos; el rollito de sushi de pepino se llama kappa-maki. Las historias del kappa recordaban a los niños no jugar solos cerca del río.'],
  tengu: ['烏天狗', 'Los karasu-tengu son tengu cuervo que viven en las montañas y los bosques. Son maestros de la espada y de las artes marciales. Cuenta la leyenda que en el monte Kurama, cerca de Kioto, entrenaron al joven samurái Minamoto no Yoshitsune, que se volvió un héroe famoso. Protegen los bosques y castigan a quien es presumido.'],
  raijin: ['雷神', 'Raijin es el dios del trueno: toca sus tambores taiko en las nubes y así suenan los rayos. Siempre anda con su hermano Fūjin, el dios del viento. Sus estatuas cuidan la gran puerta Kaminarimon del templo Sensō-ji, ¡nuestro primer tablero! Dicen que en las tormentas busca ombligos, por eso a los niños japoneses les dicen que se tapen la pancita.'],
  neko: ['猫又', 'Se dice que cuando un gato vive muchísimos años, su cola se parte en dos y se convierte en nekomata, un gato con poderes mágicos que puede caminar en dos patas. En Japón los gatos son muy queridos: cuidaban el arroz y los libros de los ratones, y el gatito que saluda con la patita trae buena suerte a las tiendas.'],
  ryu: ['龍神', 'Ryūjin es el dios dragón del mar. Vive en Ryūgū-jō, un palacio de coral en el fondo del océano, y mueve las mareas con dos joyas mágicas. En el cuento de Urashima Tarō, un pescador salva a una tortuga y ella lo lleva al palacio del dragón. Los dragones en Japón traen la lluvia y cuidan el agua.'],
  grulla: ['折り鶴', 'La grulla (tsuru) es símbolo de larga vida: dicen que vive mil años. Hay una tradición que dice que si doblas mil grullas de papel (senbazuru) se cumple un deseo. La niña Sadako Sasaki, de Hiroshima, dobló grullas deseando la paz, y desde entonces niños de todo el mundo mandan grullas de colores al Parque de la Paz.'],
  fenix: ['鳳凰', 'El hōō es el ave fénix de Japón. Solo aparece en tiempos de paz y cuando los gobernantes son justos y buenos. Hay un fénix dorado en el techo del Pabellón Dorado, Kinkaku-ji, ¡uno de nuestros tableros! También está en el templo Byōdō-in, que sale en la moneda de 10 yenes.'],
  kodama: ['木霊', 'Los kodama son espíritus que viven dentro de árboles muy, muy viejos. Por eso en Japón algunos árboles sagrados llevan una cuerda gruesa llamada shimenawa: ahí vive alguien especial y no se deben cortar. Cuando gritas en la montaña y oyes el eco, antes se decía que era un kodama contestándote. ¡Kodama también significa eco!'],
  zumian: ['相撲', '¡Zumian es el luchador de sumo más pequeño y más valiente de Ryōgoku, el barrio del sumo en Tokio! Cada mañana hace 100 shiko: levanta una pierna bien alto y ¡PUM!, pisa fuerte para espantar a los malos espíritus. Antes de pelear lanza un puñado de sal al ring para dejarlo limpio, y su comida favorita es el chanko-nabe, una olla gigante que comen los luchadores para ponerse fuertes. El sumo tiene más de 1,500 años y el campeón más grande se llama yokozuna. Zumian todavía es un niño, pero su panza ya rebota como un tambor taiko… ¡y su sueño es ser yokozuna!'],
  samurai: ['侍', 'Samurái viene de «saburau», que significa «servir». Eran guerreros que protegían a su señor y a su pueblo, y seguían un código llamado bushido: valentía, honestidad, respeto y cuidar a los más débiles. Su armadura no era de una sola pieza: eran cientos de plaquitas laqueadas atadas con cordones de seda de colores, y en el casco (kabuto) llevaban un adorno para que los reconocieran en batalla. Solo un samurái podía llevar dos espadas juntas, la katana larga y la wakizashi corta. Cada familia tenía su escudo, el kamon, y también aprendían caligrafía, poesía y la ceremonia del té. Hoy, cada 5 de mayo, en el Día de los Niños (Kodomo no Hi), las familias japonesas ponen en casa un casco o una armadura de samurái en miniatura y cuelgan carpas koinobori, para que los niños crezcan fuertes, sanos y valientes.'],
  geisha: ['芸者', 'En japonés «gei» significa arte y «sha» persona: una geisha es una artista. En Kioto se les llama geiko, y las aprendices, maiko, como ella. Estudian durante años la danza tradicional, la música del shamisen y del tambor, la ceremonia del té y el arte de conversar. Las maiko llevan kimono de mangas largas, un obi enorme atado por detrás y adornos en el pelo llamados kanzashi, que cambian cada mes: flores de cerezo en primavera y hojas de arce en otoño. En el barrio de Gion, en Kioto, puedes verlas caminar con sus sandalias altas de madera, okobo, que suenan «koro koro». ¡Ella baila con su abanico, el sensu, y guarda la cultura de Japón!'],
  buda: ['誕生仏', 'Este es el Buda niño. La historia cuenta que al nacer dio siete pasos, apuntó con una mano al cielo y con la otra a la tierra, y de cada paso brotó una flor de loto. Cada 8 de abril, en el Hana-matsuri (festival de las flores), la gente le echa té dulce a su estatua con un cucharón para celebrar su cumpleaños.'],
  hakuryu: ['白龍', 'Hakuryū es el Dragón Blanco del cielo. En Japón los dragones no echan fuego: viven en el agua y en las nubes, traen la lluvia y cuidan los ríos. En los santuarios hay dragones de bronce que echan agua para lavarse las manos, y en las pinturas siempre llevan en la garra una joya de los deseos, la hōju. Hakuryū despierta solo ante quien reúne las siete. Vuela sin nube, serpenteando por el aire.'],
  monje: ['お坊さん', 'El monje vive en el templo y cuida el libro de goshuin. Cada día se levanta antes que el sol, barre el patio, toca la campana y escribe con pincel y tinta los sellos de los viajeros. Su secreto no es la magia: es practicar un poquito todos los días. Por eso solo acompaña en la Fiesta a quien practica 7 días seguidos. En Japón, los monjes budistas llevan la cabeza rapada y una túnica sencilla, y dicen «gasshō» juntando las manos para saludar.'],
};
const pjStory = (k, name) => new Promise(res => { const st = PJ_STORY[k]; if (!st) return res(true);
  const o = ovl(`<div class="modal fz-story"><img src="${pjImg(k)}" alt=""><h3>${esc(name || PJ[k])} <span class="jp">${st[0]}</span></h3><p>${esc(st[1])}</p><div class="row"><button class="btn ghost" id="no">↩️ Ver otro</button><button class="btn" id="si">¡Lo elijo! ✨</button></div></div>`);
  try { tone(660, 0, .12, 'sine', .1); tone(990, .1, .2, 'triangle', .08); } catch (e) {}
  try { K.VOZ && K.VOZ.callar && K.VOZ.callar(); } catch (e) {} contarRelato(k);
  const end = (v) => { callarRelato(); try { K.hush ? K.hush() : speechSynthesis.cancel(); } catch (e) {} o.remove(); res(v); };
  $('#si', o).onclick = () => end(true); $('#no', o).onclick = () => end(false); });
// Siluetas renderizadas contra transparencia real. El blanco del pelo
// no interviene en el recorte. La ruta nueva evita la antigua caché de iOS.
const SILUETAS = new Set('neko kitsune kappa ryu komaa komaun tengu inoshishi zumian raijin geisha buda fenix grulla monje tanuki samurai hakuryu kodama'.split(' '));
const pjCut = k => 'img/fiesta/pj-cut/' + k + (SILUETAS.has(k) ? '-luz' : '') + '.webp';
const pjImg = k => SILUETAS.has(k) ? pjCut(k) : 'img/fiesta/pj/' + k + '.png';
G.FZ_PJINFO = () => ({ PJ, PJ_SECRET, PJ_READY, PJ_OWNER, pjOpen, pjImg }); // vitrina.js muestra los personajes
G._fzPjMon = (k, h) => pjMon(k, h); // pruebas: arma un personaje suelto (tools/patas)
const img = (c) => c && c.pj ? pjImg(c.pj) : AR().img(c);
const cutImg = c => c && c.pj ? pjCut(c.pj) : img(c);
// Solo el fichero comprimido. Los esqueletos, materiales y texturas vivos
// tienen su propio ciclo de vida y no se liberan al expulsar estos bytes.
const pjBuf = new Map(), pjPedidos = new Map(), pjTope = 7*1024*1024;
let pjBytes=0;
G.FZ_carga = () => ({bytes:pjBytes,limite:pjTope,modelos:pjBuf.size,pendientes:pjPedidos.size});
const pjLoad = k => {
  if(pjBuf.has(k)){
    const datos=pjBuf.get(k);
    pjBuf.delete(k); pjBuf.set(k,datos);
    return Promise.resolve(datos);
  }
  if(pjPedidos.has(k)) return pjPedidos.get(k);
  const pedido=fetch('img/fiesta/pj3d/'+k+'.glb').then(r=>r.ok?r.arrayBuffer():null).then(datos=>{
    if(!datos?.byteLength) return null;
    if(datos.byteLength<=pjTope){
      while(pjBytes+datos.byteLength>pjTope){
        const antiguo=pjBuf.keys().next().value;
        pjBytes-=pjBuf.get(antiguo).byteLength;
        pjBuf.delete(antiguo);
      }
      pjBuf.set(k,datos);
      pjBytes+=datos.byteLength;
    }
    return datos;
  }).catch(()=>null).finally(()=>pjPedidos.delete(k));
  pjPedidos.set(k,pedido);
  return pedido;
};
const pjParse0 = async k => {
  const b = await pjLoad(k), TH = T();
  if (!b || !TH.GLTFLoader) return null;
  const L = new TH.GLTFLoader();
  if (TH.MeshoptDecoder) L.setMeshoptDecoder(TH.MeshoptDecoder);
  // Cada copia sigue recibiendo su propio esqueleto y sus propios materiales.
  // Reutilizar la imagen ANTES de descomprimirla, incluido EXT_texture_webp.
  if (L.register) L.register(parser => mapasModelo(parser,k));
  return new Promise(res => {
    try { L.parse(b.slice(0), '', res, () => res(null)); } catch (_) { res(null); }
  });
};
const PJ_TEX = new Map(), pjMapasPendientes = new Map();
const movilFiesta = () => {
  try {
    return localStorage.kFzMargen !== '0' && (navigator.maxTouchPoints > 0 ||
      (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4));
  } catch (_) { return false; }
};
const limitarMapa = (t, lado) => {
  const img=t.image, w=img?.width, h=img?.height;
  if (!(Math.max(w,h)>lado) || t.isCompressedTexture || t.isDataTexture) return;
  const cv=document.createElement('canvas');
  try {
    const escala=lado/Math.max(w,h);
    cv.width=Math.max(1,Math.round(w*escala));cv.height=Math.max(1,Math.round(h*escala));
    const ctx=cv.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,cv.width,cv.height);
    t.image=cv;
    t.needsUpdate=true;
  } catch (_) { cv.width=cv.height=0; } // conservar la textura original
};
const pesoMapas = () => {
  let n=0;
  for (const t of PJ_TEX.values()) n+=(t.image?.width||0)*(t.image?.height||0)*4;
  return n;
};
let pjCiclo=0, pjAciertos=0;
const limpiarMapas = () => {
  // Una petición de la selección puede concluir después de volver al menú.
  pjCiclo++;pjMapasPendientes.clear();PJ_TEX.clear();pjAciertos=0;
};
const mapasModelo = (parser,k) => {
  const plugin={name:'KotodamaMapas'};
  if (typeof parser.loadTextureImage!=='function') return plugin;
  const cargar=parser.loadTextureImage, movil=movilFiesta(), ciclo=pjCiclo;
  const color=new Set((parser.json?.materials||[]).map(m=>m.pbrMetallicRoughness?.baseColorTexture?.index));
  parser.loadTextureImage=function(i,src,loader){
    const clave=k+'|'+i+'|'+src;
    const t=PJ_TEX.get(clave);
    if(t){
      PJ_TEX.delete(clave);PJ_TEX.set(clave,t);
      pjAciertos++;
      parser.associations?.set(t,{textures:i});
      return Promise.resolve(t);
    }
    if(pjMapasPendientes.has(clave))return pjMapasPendientes.get(clave).then(t=>{
      if(t)parser.associations?.set(t,{textures:i});
      return t;
    });
    const p=cargar.call(this,i,src,loader).then(tex=>{
      if(!tex?.image)return tex;
      // Conservar detalle en ojos y ropa. Los mapas de relieve, brillo y
      // emisión se leen sobre superficies mucho menores que el retrato.
      if(movil)limitarMapa(tex,color.has(i)?1024:512);
      if(ciclo===pjCiclo){
        PJ_TEX.set(clave,tex);
        const limite=(movil?64:160)*1024*1024;
        // La expulsión solo retira la referencia de caché. El tablero y los
        // retratos pueden seguir mostrando el mismo material.
        while(PJ_TEX.size>1 && pesoMapas()>limite)PJ_TEX.delete(PJ_TEX.keys().next().value);
      }
      return tex;
    }).finally(()=>{if(pjMapasPendientes.get(clave)===p)pjMapasPendientes.delete(clave);});
    pjMapasPendientes.set(clave,p);
    return p;
  };
  return plugin;
};
const pjParse = pjParse0;
G.FZ_memoria = () => ({mapas:PJ_TEX.size,bytes:pesoMapas(),reutilizados:pjAciertos});
// el sol (y su sombra) sigue a la cámara. Mario 2026-12-19: «los personajes salen temblando». Antes el sol se movía con la cámara
// en pasos de cualquier tamaño (y su ángulo cambiaba con la altura de la cámara): los bordes de las sombras sobre los personajes
// «caminaban» cuadro a cuadro mientras la cámara se movía. Ahora la dirección es fija y el centro se ajusta a la cuadrícula de
// píxeles del mapa de sombras: la sombra queda quieta sobre el personaje aunque la cámara se mueva.
const SUN_O = [12, 24, 10]; let SUN_B = null;
const sunFollow = (sun, at) => { const TH = T(); if (!SUN_B) { const z = new TH.Vector3(...SUN_O).normalize(), x = new TH.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x); SUN_B = { x, y, v: new TH.Vector3() }; }
  const sc = sun.shadow && sun.shadow.camera, ms = sun.shadow && sun.shadow.mapSize ? sun.shadow.mapSize.x : 2048, tx = sc ? (sc.right - sc.left) / ms : 0, B = SUN_B, v = B.v.copy(at);
  if (tx > 0) { const a = v.dot(B.x), b = v.dot(B.y); v.addScaledVector(B.x, Math.round(a / tx) * tx - a).addScaledVector(B.y, Math.round(b / tx) * tx - b); }
  sun.target.position.copy(v); sun.position.set(v.x + SUN_O[0], v.y + SUN_O[1], v.z + SUN_O[2]); };
// Animación de los personajes. Mario 2026-12-19: «los personajes en la plataforma siguen temblando… el temblor no debe ocurrir nunca».
// Antes cada personaje que se dibujaba por primera vez podía arrancar otro bucle (3 o más a la vez): los extra volvían a «relajar»
// los huesos sobre el resultado anterior y el cuadro dibujado dependía de en qué orden corrían. Ahora hay un solo paso por cuadro
// (mixStep), el tablero lo llama justo antes de dibujar (pose y dibujo del mismo instante) y el bucle propio solo cubre otras pantallas.
const MIX = new Set(); let mixT = 0, mixRun = false;
const mixStep = t => {
  if (t === mixT) return;
  const dt = Math.max(0, Math.min(.05, mixT ? (t - mixT) / 1000 : 0));
  mixT = t;
  const now = performance.now();
  MIX.forEach(a => {
    // onBeforeRender lo registra de nuevo cuando vuelve a verse. Retirarlo
    // al dejar de animarlo evita retener durante un minuto toda su malla.
    if (now - a.seen < 300) a.tick(dt);
    else MIX.delete(a);
  });
};
const mixLoop = (t) => { mixStep(t); if (MIX.size) requestAnimationFrame(mixLoop); else { mixRun = false; mixT = 0; } };
const mixOn = (A) => { if (!MIX.has(A)) MIX.add(A); if (!mixRun) { mixRun = true; requestAnimationFrame(mixLoop); } };
// Costuras: los vértices repetidos en la misma posición (bordes de la textura) reciben el mismo peso, y en la frontera entre
// piezas (brazo-torso, pierna-cadera) el peso se suaviza unas vueltas: así no se abren grietas ni se forman losas al moverse.
const seam = (g, si, sw, H, B, xHip, noCut, armsOnly = false) => { const side = (b) => { const nm = B && B[b] ? B[b].name : ''; return /^Left/.test(nm) ? 'L' : /^Right/.test(nm) ? 'R' : ''; }; const pos = g.attributes.position, n = pos.count, key = new Map(), wid = new Int32Array(n); let m = 0;
  for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 2e3) + ',' + Math.round(pos.getY(i) * 2e3) + ',' + Math.round(pos.getZ(i) * 2e3); let w = key.get(k); if (w == null) { w = m++; key.set(k, w); } wid[i] = w; }
  const W = Array.from({ length: m }, () => new Map()), cnt = new Uint16Array(m);
  for (let i = 0; i < n; i++) { const M = W[wid[i]]; cnt[wid[i]]++; [[si.getX(i), sw.getX(i)], [si.getY(i), sw.getY(i)], [si.getZ(i), sw.getZ(i)], [si.getW(i), sw.getW(i)]].forEach(([b, w]) => { if (w > 0) M.set(b, (M.get(b) || 0) + w); }); }
  const nb = Array.from({ length: m }, () => new Set()), ix = g.index; const tri = ix ? ix.count : n;
  for (let t = 0; t + 2 < tri; t += 3) { const a = wid[ix ? ix.getX(t) : t], b = wid[ix ? ix.getX(t + 1) : t + 1], c = wid[ix ? ix.getX(t + 2) : t + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const top = (M) => { let d = -1, dw = -1; M.forEach((w, b) => { if (w > dw) { dw = w; d = b; } }); return d; }; const rigidHead = (M) => top(M) === H && (M.get(H) || 0) >= .999 * [...M.values()].reduce((a, b) => a + b, 0);
  // Las telas y las patas de los personajes rearmados pueden compartir
  // triángulos. Suavizar a través de esas aristas sin conectar pies separados.
  const joined = noCut || PJK === 'yukata';
  const lower = B.map(b => /Leg|Foot|Toe/.test(b.name));
  const ancho = !/^(kappa|shafu|kodama)$/.test(PJK);
  const brazos = B.map(b => /Arm|Hand/.test(b.name));
  // En una costura la cadera puede ser dominante en ambos extremos y
  // ocultar un salto brusco en el peso de la pierna. Respetar los bajos
  // manuales de Monje, el cinturón de Zumian y la separación de los pies.
  const telaInferior = (joined && !armsOnly) || PJK === 'zumian' || PJK === 'abuelo';
  const puente = brazos.map((arm, i) => (ancho && arm) || (telaInferior && lower[i]));
  const sides = B.map((_, i) => side(i));
  const dominante = new Int32Array(m), tela = new Uint8Array(m);
  let cur = W;
  const fijaBajo = PJK === 'yukata' ? new Uint8Array(m) : null;
  const pasadas = PJK === 'yukata' ? 20 : PJK === 'tengu' ? 14 : PJK === 'mono' || PJK === 'geisha' || PJK === 'monje' ? 11 : 8;
  for (let it = 0; it < pasadas; it++) {
    // Un cálculo por punto, reutilizado por los triángulos adyacentes.
    for (let i = 0; i < m; i++) {
      dominante[i] = top(cur[i]);
      tela[i] = 0;
      for (const [b, w] of cur[i]) if (puente[b] && w > .008) { tela[i] = 1; break; }
    }
    const nx = cur.map((M, v) => {
      const d = dominante[v];
      // El borde del yukata comparte la tela con el puño. Repartir
      // más el esfuerzo de la manga sin volver a mezclar los tobillos.
      if (fijaBajo && it >= 8) {
        if (it === 8) {
          fijaBajo[v] = 1;
          for (const [b,w] of M) if (brazos[b] && w > .008) { fijaBajo[v] = 0; break; }
        }
        if (fijaBajo[v]) return M;
      }
      if (!nb[v].size || (d === H && rigidHead(M))) return M;
      const sd = sides[d], leg = joined && lower[d];
      const ok = [];
      let edge = false, pliegue = leg || brazos[d] || tela[v], mixto = M.size > 1;
      for (const u of nb[v]) {
        const other = dominante[u], s2 = sides[other];
        if (sd && s2 && s2 !== sd && !(leg && lower[other])) continue;
        ok.push(u);
        if (other !== d) edge = true;
        if (tela[u]) pliegue = true;
        if (cur[u].size > 1) mixto = true;
      }
      // En la cara interior de una manga o del cinturón de Zumian, la cadera
      // puede ser dominante a ambos lados y el peso del puño caer de golpe.
      if (!ok.length || (armsOnly && !pliegue) || (!edge && (!pliegue || !mixto))) return M;
      const sum = new Map(), tot = [...M.values()].reduce((a, b) => a + b, 0) || 1; const mix = leg ? .72 : ancho ? .68 : .5;
      M.forEach((w, b) => sum.set(b, w / tot * (1 - mix)));
      const k = mix / ok.length;
      ok.forEach(u => { const U = cur[u], tu = [...U.values()].reduce((a, b) => a + b, 0) || 1; U.forEach((w, b) => sum.set(b, (sum.get(b) || 0) + w / tu * k)); }); return sum; }); cur = nx; }
  // Zumian tiene un hombro, un codo y una muñeca por lado, pero el
  // modelo asignaba el antebrazo completo y los dedos al húmero. Repartir
  // solo ese peso, una vez por vértice soldado, sin soltar el cinturón.
  if (PJK === 'zumian') {
    const cadenas = ['Left', 'Right'].map(lado => ['Arm','ForeArm','Hand'].map(nombre =>
      B.findIndex(b => b.name === lado + nombre))).filter(fila => fila.every(b => b >= 0));
    const hecho = new Uint8Array(m);
    const curva = u => { const t = Math.min(1, Math.max(0, u)); return t*t*(3-2*t); };
    for (let i = 0; i < n; i++) {
      const v = wid[i];
      if (hecho[v]) continue;
      hecho[v] = 1;
      const M = cur[v], x = Math.abs(pos.getX(i));
      if (x <= .47) continue;
      const flexion = curva((x-.47)/.23), giro = curva((x-.65)/.15);
      for (const [brazo, codo, mano] of cadenas) {
        const w = M.get(brazo);
        if (!w) continue;
        M.set(brazo,w*(1-flexion));
        M.set(codo,(M.get(codo)||0)+w*flexion*(1-giro));
        M.set(mano,(M.get(mano)||0)+w*flexion*giro);
      }
    }
  }
  // En Tengu, el bajo de la túnica comparte triángulos con las dos
  // sandalias. El salto entre puntera, caña y empeine dejaba una punta
  // al correr y al caer. Reunir el peso en el empeine de SU lado y
  // difuminar sólo la costura central, sin tocar la planta ni el abanico.
  // Se prepara una vez por geometría, nunca en el bucle de animación.
  if (PJK === 'tengu') {
    const pie = B.map(b => /Leg|Toe/.test(b.name)
      ? B.findIndex(a => a.name === b.name.replace(/(UpLeg|Leg|Toe.*)$/, 'Foot')) : -1);
    const curva = u => { const t = Math.max(0, Math.min(1, u)); return t*t*(3-2*t); };
    const listo = new Uint8Array(m), borde = [];
    for (let i = 0; i < n; i++) {
      const v = wid[i];
      if (listo[v]) continue;
      listo[v] = 1;
      const M = cur[v], x = Math.abs(pos.getX(i)), y = pos.getY(i);
      const tela = curva((-.64 - y) / .15) * curva((.28 - x) / .16);
      if (!tela) continue;
      if (y > -.9 && x < .15 && nb[v].size) borde.push(v);
      M.forEach((w, b) => {
        if (pie[b] < 0) return;
        M.set(pie[b], (M.get(pie[b]) || 0) + w * tela);
        M.set(b, (1 - tela) * w);
      });
    }
    // No propagar a los vecinos exteriores. Hacerlo terminaría
    // cruzando las dos punteras después de varias pasadas.
    for (let j = 0; j < 18; j++) {
      const filas = borde.map(v => {
        const next = new Map(), k = .6 / nb[v].size;
        cur[v].forEach((w, b) => next.set(b, w * .4));
        nb[v].forEach(u => cur[u].forEach((w, b) => next.set(b, (next.get(b) || 0) + w * k)));
        return next;
      });
      borde.forEach((v, i) => cur[v] = filas[i]);
    }
  }
  // Una costura une varios sectores de piel. Cuando los dos lados del
  // escote o del bajo comparten vértices, el hueso dominante puede ser el
  // mismo a ambos lados y aún tiran en direcciones opuestas. Difuminar
  // solo las franjas mixtas antes de reducir a cuatro pesos. Tengu tiene
  // su propia solución para las sandalias y Samurái para la armadura.
  if (/^(neko|kitsune|kappa|ryu|komaa|komaun|zumian|grulla|fenix|raijin|geisha|inoshishi|monje|buda|kodama|samurai)$/.test(PJK)) {
    const zona = B.map((_,i) => brazos[i] ? (sides[i]==='L'?1:2) : lower[i] ? (sides[i]==='L'?3:4) : 0);
    // Cuatro extremidades y tronco en cinco bits. El sexto marca los
    // apoyos intocables. El monje solo necesita corregir los brazos.
    const sectores = new Uint8Array(m), indices = new Int32Array(m);
    const franja = [];
    for (let v=0; v<m; v++) {
      for (const [b,w] of cur[v]) if (w>.001) sectores[v]|=1<<zona[b];
    }
    // Las plantas de Neko ya tienen sus pesos definitivos. Conservarlos
    // como borde fijo impide que el interior del talón herede la cadera.
    if(PJK==='neko')for(let i=0;i<n;i++)if(pos.getY(i)<=-.927)sectores[wid[i]]|=32;
    for (let v=0; v<m; v++) {
      if (sectores[v]&32) continue;
      let mascara=sectores[v];
      for (const u of nb[v]) mascara|=sectores[u];
      if (PJK==='monje' && !(mascara&6)) continue;
      if (!(mascara&(mascara-1)) || !nb[v].size || rigidHead(cur[v])) continue;
      indices[v]=franja.push(v);
    }
    // Pesos en dos filas reutilizables. La geometría se procesa una vez
    // por modelo y PJ_MEMO conserva solo el resultado final.
    const fin=franja.length, vecinos=new Int32Array(fin+1);
    let largo=0;
    for(let i=0;i<fin;i++) vecinos[i+1]=largo+=nb[franja[i]].size;
    const enlaces=new Int32Array(largo);
    let k=0;
    // Los vecinos interiores tienen un índice positivo de fila. El
    // negativo identifica la piel que mantiene sus pesos de partida.
    for(const v of franja) for(const u of nb[v]) enlaces[k++]=indices[u] || -(u+1);
    let fila=new Float32Array(fin+1), otra=new Float32Array(fin+1);
    const base=new Float32Array(fin+1);
    // Una tira de kimono o de plumaje ocupa más filas que una pata.
    // La manga de Geisha abarca más filas al alzar el abanico. Extender
    // esa transición solo aquí evita llevar el tirón al bajo de Monje.
    const veces=PJK==='geisha' ? 42 : /^(zumian|fenix|raijin|monje)$/.test(PJK) ? 28 : 15;
    for(let b=0;b<B.length;b++){
      let existe=false;
      for(let i=1;i<=fin;i++){
        fila[i]=cur[franja[i-1]].get(b)||0;
        let fija=0;
        for(let j=vecinos[i-1];j<vecinos[i];j++){
          const u=enlaces[j];
          if(u<0)fija+=cur[-u-1].get(b)||0;
        }
        base[i]=fija;
        if(fija || fila[i])existe=true;
      }
      if(!existe)continue;
      for(let j=0;j<veces;j++){
        for(let i=1;i<=fin;i++){
          const hasta=vecinos[i], inicio=vecinos[i-1];
          let suma=base[i];
          for(let e=inicio;e<hasta;e++)if(enlaces[e]>0)suma+=fila[enlaces[e]];
          otra[i]=.42*fila[i]+.58*suma/(hasta-inicio);
        }
        const previa=fila; fila=otra; otra=previa;
      }
      for(let i=1;i<=fin;i++){
        const M=cur[franja[i-1]];
        if(fila[i]>.0002) M.set(b,fila[i]);
        else M.delete(b);
      }
    }
  }
  // La túnica de Monje llega a los tobillos. En el centro del bajo
  // quedaban vértices gobernados por una puntera y otros por la rodilla
  // contraria. Repartir la tela de forma continua sobre las dos piernas.
  if (PJK === 'monje' || PJK === 'yukata') {
    const ids = ['RightLeg', 'LeftLeg', 'RightFoot', 'LeftFoot'].map(name => B.findIndex(b => b.name === name));
    if (ids.every(i => i >= 0)) {
      const listo = new Uint8Array(m);
      const curva = u => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
      for (let i = 0; i < n; i++) {
        const v = wid[i];
        if (listo[v]) continue;
        listo[v] = 1;
        const y = pos.getY(i), x = pos.getX(i);
        // La transición de la cadera llega hasta el bajo. Si termina antes
        // de la rodilla, la túnica se pliega de golpe durante la reverencia.
        const tela = PJK === 'yukata'
          ? curva((-.53 - y) / .19) * curva((y + .9) / .13) * curva((.27 - Math.abs(x)) / .2)
          : curva((-.58 - y) / .36) * curva((y + 1.01) / .11) * curva((.39 - Math.abs(x)) / .22);
        if (!tela) continue;
        const izq = curva((x + .35) / .70), pie = .16 * curva((-.78 - y) / .13);
        const M = cur[v], suma = [...M.values()].reduce((a, b) => a + b, 0) || 1;
        let total = 0;
        M.forEach((w, b) => {
          if (lower[b]) total += w / suma;
          M.set(b, (lower[b] ? 1 - tela : 1) * w / suma);
        });
        if (!total) continue;
        const partes = [(1 - izq) * (1 - pie), izq * (1 - pie), (1 - izq) * pie, izq * pie];
        ids.forEach((b, j) => M.set(b, (M.get(b) || 0) + partes[j] * tela * total));
      }
    }
    // La manga toca la túnica. Si al quedarnos con cuatro pesos se pierde
    // justo el del codo o el del puño, el borde salta al levantar la mano.
    // Conservar la proporción real de brazo incluso al cambiar de vértice.
    const manos = B.map(b => /Hand/.test(b.name) ? B.findIndex(h => h.name === b.name.replace(/Hand.*/, 'ForeArm')) : -1);
    for (const M of cur) {
      if (M.size <= 4) continue;
      for (const [b, w] of M) {
        if (manos[b] >= 0) {
          M.set(manos[b], (M.get(manos[b]) || 0) + w);
          M.delete(b);
        }
      }
      if (M.size <= 4) continue;
      let brazo = 0, cuerpo = 0;
      for (const [b, w] of M) { if (brazos[b]) brazo += w; else cuerpo += w; }
      if (brazo < .07 || cuerpo < .07) continue;
      const pesos = [...M].sort((a, b) => b[1] - a[1]);
      const a = pesos.find(([b]) => brazos[b]), c = pesos.find(([b]) => !brazos[b]);
      const usados = [a, c, ...pesos.filter(e => e !== a && e !== c).slice(0, 2)];
      let fijoBrazo = 0, fijoCuerpo = 0;
      for (const [b, w] of usados) { if (brazos[b]) fijoBrazo += w; else fijoCuerpo += w; }
      M.clear();
      for (const [b, w] of usados) M.set(b, w * (brazos[b] ? brazo / fijoBrazo : cuerpo / fijoCuerpo));
    }
  }
  // Kimono y faldón central. La tela del centro sigue ambos
  // muslos incluso si un triángulo cae por completo a un lado del eje.
  // Las suelas se quedan libres por debajo del bajo de cada personaje.
  const bajo = ({
    geisha: [.61,.98,.31], raijin: [.64,.93,.25],
    kodama: [.66,.92,.20], ryu: [.63,.94,.21]
  })[PJK];
  if (bajo) {
    const [sube,termina,ancho] = bajo;
    const piernas=['RightLeg','LeftLeg'].map(nombre=>B.findIndex(b=>b.name===nombre));
    const curva = x => {const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
    const visto=new Uint8Array(m);
    if(piernas.every(b=>b>=0))for(let i=0;i<n;i++){
      const v=wid[i];
      if(visto[v])continue;
      visto[v]=1;
      const x=pos.getX(i), y=-pos.getY(i);
      if(y<sube || y>termina || Math.abs(x)>ancho)continue;
      const alfa=curva((y-sube)/.14)*curva((termina-y)/.10)*curva((ancho-Math.abs(x))/(.83*ancho));
      const izq=curva(.5+.5*x/ancho);
      const M=cur[v];
      let fuerza=0;
      for(const [b,w] of M)if(lower[b]){
        fuerza+=w*alfa;
        M.set(b,w*(1-alfa));
      }
      if(!fuerza)continue;
      const [dr,iz]=piernas;
      M.set(dr,(M.get(dr)||0)+fuerza*(1-izq));
      M.set(iz,(M.get(iz)||0)+fuerza*izq);
    }
  }
  for (let i = 0; i < n; i++) { const M = cur[wid[i]], arr = [...M.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4), tot = arr.reduce((a, e) => a + e[1], 0) || 1; while (arr.length < 4) arr.push([0, 0]);
    si.setXYZW(i, arr[0][0], arr[1][0], arr[2][0], arr[3][0]); sw.setXYZW(i, arr[0][1] / tot, arr[1][1] / tot, arr[2][1] / tot, arr[3][1] / tot); }
  // triángulos que unen el pie izquierdo con el derecho (piezas pegadas en el modelo): se quitan para que no se estire una «membrana» al caminar
  // (solo los del hueco entre las piernas, cerca del centro: dentro de una misma pierna nunca se quita nada, o quedaba un hueco)
  if (ix && !joined) { const sv = (t) => side(top(cur[wid[ix.getX(t)]])), mid = (t) => xHip == null || Math.abs(pos.getX(ix.getX(t)) - xHip) < .06; let cut = 0; for (let t = 0; t + 2 < ix.count; t += 3) { const a = sv(t), b = sv(t + 1), c = sv(t + 2); const S2 = new Set([a, b, c]); if (S2.has('L') && S2.has('R') && (mid(t) || mid(t + 1) || mid(t + 2))) { const v0 = ix.getX(t); ix.setX(t + 1, v0); ix.setX(t + 2, v0); cut++; } } if (cut) ix.needsUpdate = true; } };
// Mano y antebrazo amarrados a medias a la cadera o a las piernas (samurái): al subir el brazo esos puntos se quedaban atrás
// y salía una punta roja. La mano va con el brazo. En la manga se conserva una transición suave.
const armW = G.FZ_ARMW = (o) => { const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position, ix = g.index, B = o.skeleton.bones; if (!si || !sw || !ix) return 0;
  const arm = B.map(b => /^(Left|Right)(Arm|ForeArm|Hand)/.test(b.name)), deep = B.map(b => /ForeArm|Hand/.test(b.name)), low = B.map(b => /Hips|UpLeg|Leg$|Foot|Toe/.test(b.name)), N = si.count;
  // vecinos (también los puntos repetidos en la misma posición): se decide por la zona, no punto por punto, para que no quede un punto suelto
  const key = (i) => Math.round(pos.getX(i) * 2e3) + ',' + Math.round(pos.getY(i) * 2e3) + ',' + Math.round(pos.getZ(i) * 2e3), id = new Int32Array(N), K = new Map(); for (let i = 0; i < N; i++) { const kk = key(i); if (!K.has(kk)) K.set(kk, K.size); id[i] = K.get(kk); }
  const M = K.size, nb = Array.from({ length: M }, () => []); for (let t = 0; t + 2 < ix.count; t += 3) { const a = id[ix.getX(t)], b = id[ix.getX(t + 1)], c = id[ix.getX(t + 2)]; nb[a].push(b, c); nb[b].push(a, c); nb[c].push(a, b); }
  // fracción brazo por posición (todos los puntos: los que no mezclan valen 1 si son de brazo y 0 si no)
  let F = new Float32Array(M), C = new Float32Array(M); for (let i = 0; i < N; i++) { let wa = 0, wl = 0; for (let k = 0; k < 4; k++) { const b = si.getComponent(i, k), w = sw.getComponent(i, k); if (arm[b]) wa += w; else wl += w; } F[id[i]] += wa / (wa + wl || 1); C[id[i]]++; } for (let q = 0; q < M; q++) F[q] /= C[q] || 1;
  // Distribuir el esfuerzo de la sisa también por las costuras de la
  // textura. El puño y los dedos conservan al resto del antebrazo como
  // referencia. Esta tabla se prepara una sola vez y se guarda en PJ_MEMO.
  const cadera = B.findIndex(b => b.name === 'Hips');
  const izquierdo = B.findIndex(b => b.name === 'LeftArm'), derecho = B.findIndex(b => b.name === 'RightArm');
  if (Math.min(izquierdo, derecho, cadera) < 0) return 0;
  for (let it = 0; it < 27; it++) { const F2 = C; for (let q = 0; q < M; q++) { let s = F[q], c = 1; for (const r of nb[q]) { s += F[r]; c++; } F2[q] = s / c; } C = F; F = F2; }
  let n = 0; const W = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    const punto=id[i], valor=F[punto];
    if (valor<=.001 || valor>=.999) continue;
    const hombro = pos.getX(i) > 0 ? izquierdo : derecho;
    let peso=0, mano=0, bajo=0, fuerte=0;
    for (let k=0; k<4; k++) {
      const b=si.getComponent(i,k), w=sw.getComponent(i,k);
      if(arm[b])peso+=w;
      if(deep[b])mano+=w;
      if(low[b])bajo+=w;
      if(w>sw.getComponent(i,fuerte))fuerte=k;
      W[k]=w;
    }
    if (bajo < .01 && mano > .2 && peso > .96) continue;
    const brazo=valor, torso=1-valor;
    if(peso>.999 || peso<.001){
      let minimo=0;
      for(let j=1;j<4;j++) if(W[j]<W[minimo])minimo=j;
      if(W[minimo]>.05)continue;
      si.setComponent(i,minimo,peso > .5 ? cadera : hombro);
      W[fuerte]+=W[minimo];
      W[minimo]=0;
      for(let k=0;k<4;k++)W[k]*=peso>.5?brazo:torso;
      W[minimo]=peso>.5?torso:brazo;
    } else {
      for(let k=0;k<4;k++)W[k]*=arm[si.getComponent(i,k)]?brazo/peso:torso/(1-peso);
    }
    for(let k=0;k<4;k++)sw.setComponent(i,k,W[k]);
    n++;
  }
  if (n) si.needsUpdate = sw.needsUpdate = true;
  return n;
};
// Re-pesado del esqueleto automático: cabeza, torso y cola rígidos; solo brazos y piernas se doblan
let PJW = false; // con animaciones CC0 los brazos se mueven mucho más: se le da al brazo más malla (manga gruesa de los chibis)
// Rapidez (2026-12-19, Mario: «más rápido y fluido sin bajar la calidad»): re-pesar la malla da siempre lo mismo para el mismo
// personaje, pero costaba ~0.1 s cada vez que salía (cada minijuego). La primera vez se guarda el resultado y luego solo se copia.
let PJK = null; const PJ_MEMO = new Map(); G.FZ_PJ_MEMO = PJ_MEMO;
const pjMemo = (ck, g, run) => { const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ix = g.index, M = ck && PJ_MEMO.get(ck);
  if (M && si && sw && M.si.length === si.array.length && M.sw.length === sw.array.length && (!M.ix) === (!ix) && (!ix || M.ix.length === ix.array.length)) {
    si.array.set(M.si); sw.array.set(M.sw); si.needsUpdate = true; sw.needsUpdate = true; if (ix) { ix.array.set(M.ix); ix.needsUpdate = true; } return; }
  run();
  // Las cuatro influencias se redondean por separado al escribirlas en
  // la malla de 8 bits. Absorber el residuo en la influencia más fuerte
  // evita que un vértice se mueva menos que su vecino al trasladar un hueso.
  if (sw?.normalized && !sw.isInterleavedBufferAttribute && sw.itemSize === 4 && sw.array instanceof Uint8Array) {
    const a = sw.array;
    for (let i = 0; i < a.length; i += 4) {
      const resto = 255 - a[i] - a[i + 1] - a[i + 2] - a[i + 3];
      if (!resto || Math.abs(resto) > 2) continue;
      let mayor = i;
      for (let j = i + 1; j < i + 4; j++) if (a[j] > a[mayor]) mayor = j;
      a[mayor] += resto;
    }
    sw.needsUpdate = true;
  }
  if (ck && si && sw) PJ_MEMO.set(ck, { si: si.array.slice(), sw: sw.array.slice(), ix: ix ? ix.array.slice() : null }); };
const pjFix = (m) => { const TH = T(), rest = []; let mi = 0; const ckBase = PJK ? PJK + '|' + (PJW ? 1 : 0) + '|' + (m.userData.rigFixed || m.userData.noCut ? 1 : 0) + '|' : null;
  m.traverse(o => { if (!o.isSkinnedMesh || o.userData.fixed) return; o.userData.fixed = 1; const ck = ckBase && ckBase + (mi++) + '|' + o.geometry.attributes.position.count; const sk = o.skeleton, B = sk.bones, idx = (n) => B.findIndex(b => b.name === n);
    if (PJK === 'monje' || o.userData.pjw) {
      // La manga del monje y el cinturón de Zumian rozan la pierna.
      // Respetar los pesos manuales fuera de esos pliegues.
      const g = o.geometry;
      pjMemo(ck, g, () => seam(g, g.attributes.skinIndex, g.attributes.skinWeight, idx('Head'), B, null, true, true));
      if (PJK === 'monje') return; // conserva la reverencia de espalda y cabeza
      B.forEach(b => {
        const grupo = /Arm|Hand|Shoulder/.test(b.name) ? 'arm' : /Leg|Foot|Toe/.test(b.name) ? 'leg' : /head|neck/i.test(b.name) ? 'head' : 'torso';
        rest.push([b, b.quaternion.clone(), grupo, b.position.clone(), b.scale.clone()]);
      });
      return;
    }
    const bp = sk.boneInverses.map(M => new TH.Vector3().setFromMatrixPosition(M.clone().invert()));
    const H = idx('Head'), N = idx('neck'), HP = idx('Hips'), SP = idx('Spine'); if (H < 0 || HP < 0 || SP < 0) return;
    const grp = B.map(b => /Arm|Hand|Shoulder/.test(b.name) ? 'arm' : /Leg|Foot|Toe/.test(b.name) ? 'leg' : /head|neck/i.test(b.name) ? 'head' : 'torso');
    if (o.userData.keepW) {
      pjMemo(ck, o.geometry, () => {
        armW(o);
        // Respetar el trabajo manual del GLB. En la sisa del samurái,
        // casar también los bordes duplicados del mapa de textura.
        const g=o.geometry;
        if (PJK==='samurai') seam(g,g.attributes.skinIndex,g.attributes.skinWeight,H,B,null,true,true);
      });
      B.forEach((b, i) => rest.push([b, b.quaternion.clone(), grp[i], b.position.clone(), b.scale.clone()]));
      return;
    }
    const g = o.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, v = new TH.Vector3();
    pjMemo(ck, g, () => {
    // En estas manos los dedos llegan más lejos del último hueso de lo
    // que supone la tolerancia general. Si pasan los límites de hombro,
    // cabeza y espalda, conservar sus pesos en lugar de pegarlos al torso.
    const radioMano = /^(mono|yukata|abuelo|geisha|neko|shafu|kodama|raijin|kappa|buda)$/.test(PJK) ? .5 : .06;
    const yN = bp[N >= 0 ? N : H].y, yH = bp[H].y, cut = (yN + yH) / 2, yHip = bp[HP].y, zHip = bp[HP].z, span = Math.max(.05, yN - yHip);
    const segD = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
    const chain = (i) => { const out = []; let b = B[i]; while (b && b.parent && b.parent.isBone && /Arm|Hand|Shoulder|Leg|Foot|Toe/.test(b.parent.name)) b = b.parent; const walk = (x) => { const ix = B.indexOf(x); x.children.filter(c => c.isBone).forEach(c => { const jc = B.indexOf(c); if (ix >= 0 && jc >= 0 && bp[jc].z > zHip - .2) out.push([bp[ix], bp[jc]]); walk(c); }); }; walk(b); return out; };
    const chains = {}; const near = (p, i) => { const c = chains[i] || (chains[i] = chain(i)); return c.length ? Math.min(...c.map(([a, b]) => segD(p, a, b))) : 9; };
    const xHip = bp[HP].x, aX = { Left: idx('LeftArm'), Right: idx('RightArm') }; const armOut = (p, i) => { if (/Shoulder/.test(B[i].name)) return false; const s = /^Right/.test(B[i].name) ? 'Right' : 'Left', a = aX[s]; return a < 0 || (Math.abs(p.x - xHip) > Math.abs(bp[a].x - xHip) - (PJW ? .08 : .04) && p.z > bp[a].z - .15); }; // brazo: solo lo que sale del hombro hacia fuera, el pecho no se jala
    const bz = {}; const backZ = (i) => bz[i] != null ? bz[i] : (bz[i] = Math.min(...(chains[i] || (chains[i] = chain(i))).flat().map(p => p.z), bp[i].z)); // la cola queda detrás de las piernas: no la mueve la pierna
    const KN = { Left: idx('LeftLeg'), Right: idx('RightLeg') }; const kneeY = (i) => { const j = KN[/^Right/.test(B[i].name) ? 'Right' : 'Left']; return j >= 0 ? bp[j].y : yHip - span * .5; };
    const LOW = ['LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightLeg', 'RightFoot', 'RightToeBase'].map(idx).filter(j => j >= 0), lowY = Math.min(...['LeftLeg', 'RightLeg'].map(idx).filter(j => j >= 0).map(j => bp[j].y), yHip - span * .3);
    const set = (i, a, wa, b = 0, wb = 0) => { si.setXYZW(i, a, b, 0, 0); sw.setXYZW(i, wa, wb, 0, 0); };
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); let d = si.getX(i), dw = sw.getX(i); [si.getY(i), si.getZ(i), si.getW(i)].forEach((j, q) => { const w = [sw.getY(i), sw.getZ(i), sw.getW(i)][q]; if (w > dw) { dw = w; d = j; } });
      const gr = grp[d];
      if (LOW.length && v.y < lowY) { let bj = -1, bd = 9; const vs = v.x - xHip; for (const j of LOW) { if (v.z < backZ(j) - .2) continue; if (Math.abs(vs) > .03 && Math.sign(bp[j].x - xHip) !== Math.sign(vs) && Math.abs(bp[j].x - xHip) > .02) continue; /* pie del otro lado nunca: el auto-esqueleto a veces deja un hueso de pie fuera de lugar y la pezuña se partía */ const dd = v.distanceTo(bp[j]); if (dd < bd) { bd = dd; bj = j; } } if (bj >= 0 && bd < .32 && (grp[d] !== 'arm' || v.distanceTo(bp[d]) > bd + .05)) { set(i, bj, 1); continue; } } // pie que el esqueleto automático pegó a la cadera: va con el hueso de pierna más cercano
      if (gr === 'leg' && v.y < kneeY(d) + .03 && v.z > backZ(d) - .2 && near(v, d) < .2) continue; // de la rodilla para abajo (espinilla, pie, dedos) siempre con su pierna: antes el pie se quedaba pegado a la cadera y se aplastaba
      if ((gr === 'arm' || gr === 'leg') && (gr === 'leg' || armOut(v, d)) && v.y < cut + .02 && near(v, d) < (gr === 'arm' ? (/Hand/.test(B[d].name) ? radioMano : PJW ? .2 : .13) : .15) && v.z > zHip - .2 && (gr === 'arm' || v.z > backZ(d) - .07)) continue; // brazos y piernas: solo cerca de su hueso
      if (v.y >= cut + .03) { set(i, H, 1); continue; } // cabeza rígida (orejas, cuernos, pelo); cuello, columna y cabeza quedan en reposo: el cuerpo entero es un bloque que sigue la cadera, y la cola no se rompe
      if (v.y >= cut - .05) { const t = (v.y - (cut - .05)) / .08; set(i, H, t, SP, 1 - t); continue; } // cuello suave
      const t = Math.max(0, Math.min(1, (v.y - yHip) / span)); set(i, SP, t, HP, 1 - t); } // torso y cola
    // pierna del lado equivocado: el auto-esqueleto a veces pega puntos de la pierna derecha al hueso de la izquierda (o al revés);
    // luego la costura los veía como «pie izquierdo junto al derecho» y quitaba esos triángulos: quedaba un hueco en la pierna (kappa, komainu…).
    // Cada punto de pierna se queda con el hueso de SU lado (el espejo del hueso, si está de ese lado).
    const gs = (x) => Math.abs(x - xHip) < .03 ? 0 : Math.sign(x - xHip), mir = B.map(b => /^(Left|Right)/.test(b.name) && grp[B.indexOf(b)] === 'leg' ? idx(b.name.replace(/^(Left|Right)/, (m0) => m0 === 'Left' ? 'Right' : 'Left')) : -1);
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const sv = gs(v.x); if (!sv) continue; for (let q = 0; q < 4; q++) { const j = si.getComponent(i, q), w = sw.getComponent(i, q); if (w <= 0 || mir[j] < 0) continue; const sj = gs(bp[j].x), sm = gs(bp[mir[j]].x); if (sj && sj !== sv && sm === sv) si.setComponent(i, q, mir[j]); } }
    seam(g, si, sw, H, B, xHip, m.userData.rigFixed || m.userData.noCut);
    si.needsUpdate = true; sw.needsUpdate = true; });
    rest.auto = true; B.forEach(b => rest.push([b, b.quaternion.clone(), grp[B.indexOf(b)], b.position.clone(), b.scale.clone()])); });
  // El abanico de Tengu comparte piel con la manga derecha y el
  // hombro izquierdo con el plumaje del cuello. Calibrar por articulación.
  // Al celebrar se conserva la flexión de piernas, con menos torsión en
  // el bajo. El salto y el apoyo en el suelo siguen el clip original.
  if (PJK === 'tengu') for (const r of rest) {
    const nombre = r[0].name;
    if (/Arm$|Shoulder$/.test(nombre)) {
      r[5] = .706;
      r.pesoVictoria = /^Right/.test(nombre) ? .57 : .65;
    } else if (/Leg$/.test(nombre)) {
      r[5] = /UpLeg/.test(nombre) ? .59 : .54;
      r.pesoVictoria = .25 * r[5];
    } else if (/Foot$/.test(nombre)) r.pesoVictoria = .25;
  }
  // El mawashi cruza ambos muslos. Reducir la torsión interior
  // cuando el luchador flexiona profundamente al caer.
  if (PJK==='zumian') for (const r of rest) {
    if (/Leg$/.test(r[0].name)) {
      r[5]=/UpLeg/.test(r[0].name)?.62:.43;
      r.pesoVictoria=.13;
    }
  }
  return rest; };
// Los huesos se acercan a su pose de reposo después de cada cuadro de animación: cabeza y columna fijas, torso suave,
// y manos, pies y dedos SIEMPRE en reposo (el auto-esqueleto los doblaba de más y aplastaba pies y manos). Antebrazo y
// espinilla a medias: los brazos y las piernas se mueven como piezas de un muñeco, sin estirarse ni aplanarse.
const RELAX = (b, gr, auto) => gr === 'head' || /^Spine/.test(b.name) || /Foot|Toe|Hand/.test(b.name) ? 1 : gr === 'torso' ? .55 : gr === 'arm' ? (auto ? .68 : .72) : /Leg$/.test(b.name) && !/UpLeg/.test(b.name) ? (auto ? .5 : .3) : .55;
const RELAX0 = (b, gr) => /Hand/.test(b.name) ? .6 : /Toe/.test(b.name) ? .6 : /Foot/.test(b.name) ? .3 : gr === 'arm' ? .1 : gr === 'leg' ? .05 : 0;
// relax es idempotente: si la animación no volvió a escribir el hueso (three solo escribe cuando el valor cambia), se parte del valor
// de la animación guardado y no del ya relajado; así el resultado no depende de cuántas veces se llame por cuadro (antes «temblaba»)
// Fracción del gesto original según la tensión medida en las costuras.
const armRange = (model, clip) => {
  const broad = /^(wave|cheer|banzai|spin|fist|dance|throw|punch|push2?|squat)$/.test(clip);
  const quiet = clip === 'idle' || clip === 'walk';
  if (model === 'monje') return quiet ? .75 : broad ? .39 : .52;
  if (NPC3D.includes(model)) return quiet ? .82 : broad ? .38 : .58;
  if (model === 'zumian') return quiet ? .9 : broad ? .46 : .7;
  if (model === 'samurai' || model === 'kodama') return broad ? .76 : 1;
  if (model === 'buda' && clip === 'jump') return .43;
  const tight = /^(neko|tengu|geisha|grulla)$/.test(model);
  return quiet ? (tight ? .87 : 1) : broad ? (tight ? .49 : .61) : (tight ? .68 : .83);
};
const relax = (rest, range = 1, victoria = 0) => {
  const salto = rest.salto?.isScheduled() ? rest.salto.getEffectiveWeight() : 0;
  for (const r of rest) { const [b, q, gr, p0, s0] = r; const k = r[5] != null ? r[5] : (r[5] = rest.cc0 ? RELAX0(b, gr) : RELAX(b, gr, rest.auto));
    if (!r[6]) { r[6] = b.quaternion.clone(); r[7] = b.quaternion.clone().set(9, 9, 9, 9); } if (b.quaternion.equals(r[7])) b.quaternion.copy(r[6]); else r[6].copy(b.quaternion);
    const normal = gr === 'arm' ? 1 - (1 - k) * range
      : salto && r.pesoSalto != null ? k + (r.pesoSalto - k) * salto : k;
    const propio = victoria > 0 && /^(Left|Right)(ForeArm|Arm|UpLeg|Leg|Foot)$/.test(b.name);
    const reposo = propio ? r.pesoVictoria ?? (gr === 'arm' ? 1 - rest.amplitud : 0)
      : victoria > 0 && b.name === 'Head' ? .26 : normal;
    let peso = normal + (reposo - normal) * victoria;
    if (rest.accion && b.name === 'Hips') peso *= 1 - rest.accion; // en las acciones el cuerpo se ladea entero
    b.quaternion.slerp(q, peso); r[7].copy(b.quaternion); if (k === 1 || !rest.cc0 && (gr === 'head' || /^Spine/.test(b.name))) { b.position.copy(p0); b.scale.copy(s0); } else if (gr !== 'torso') b.scale.copy(s0); } };
// Anclar el eje del abanico a la palma, en el espacio de RightHand.
// El nudillo medio está a 6,4 unidades del hueso y la altura es 120.
const FAN = G.FZ_FAN = { s: .16, p: [-.003, .053, .007], r: [0, 0, -1.8] };
// abanico sensu de la geisha (el modelo 3D salió sin él): papel rojo con varillas doradas y flores de cerezo, en su mano derecha
const pjFan = (m, h) => { const TH = T(); let hb = null; m.traverse(o => { if (!hb && o.isBone && /RightHand$/.test(o.name)) hb = o; }); if (!hb) return;
  const tx = canvasTex(256, 256, (c, w) => { const cx = w / 2; c.save(); c.translate(cx, cx); const gr = c.createRadialGradient(0, 0, 20, 0, 0, 128); gr.addColorStop(0, '#7a1020'); gr.addColorStop(.35, '#c8142c'); gr.addColorStop(1, '#e8344a'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 128, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f3c24e'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 121, 0, Math.PI * 2); c.stroke(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,214,120,.75)'; for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(t) * 20, Math.sin(t) * 20); c.lineTo(Math.cos(t) * 120, Math.sin(t) * 120); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let a = 0; a < 24; a += 2) { const t = a / 24 * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 118, t, t + Math.PI / 24); c.fill(); }
    const fl = (x, y, r) => { c.fillStyle = '#ffd3dc'; for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2; c.beginPath(); c.ellipse(x + Math.cos(t) * r * .55, y + Math.sin(t) * r * .55, r * .5, r * .34, t, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#f3c24e'; c.beginPath(); c.arc(x, y, r * .22, 0, Math.PI * 2); c.fill(); };
    [[-70, -60, 22], [-10, -88, 17], [55, -70, 24], [80, -20, 15], [-90, -14, 15], [20, -40, 13]].forEach(([x, y, r]) => fl(x, y, r)); c.restore(); });
  const mat = new TH.MeshStandardMaterial({ map: tx, side: TH.DoubleSide, roughness: .7, metalness: 0 }); mat.userData.rim = 1;
  const fan = new TH.Mesh(new TH.RingGeometry(.16, 1, 40, 1, Math.PI * .18, Math.PI * .64), mat); fan.castShadow = true;
  const rib = new TH.Mesh(new TH.CylinderGeometry(.035, .035, .3, 8), new TH.MeshStandardMaterial({ color: 0x6b3a1a, roughness: .5 })); rib.position.y = .05; fan.add(rib);
  const F = new TH.Group(); F.add(fan); fan.position.y = -.12; hb.add(F); m.updateMatrixWorld(true); const ws = hb.getWorldScale(new TH.Vector3()).x || 1;
  F.scale.setScalar(FAN.s * h / ws); F.position.set(...FAN.p.map(v => v * h / ws)); F.rotation.set(...FAN.r); F.userData.fan = 1; m.userData.fan = F; };
const pjYield = () => new Promise(r => setTimeout(r, 0));
const NPC3D = ['mono', 'shafu', 'yukata', 'abuelo']; // gente y animales de los mapas (fiesta-gente.js), Meshy v6 ya de frente
// Estos clips nativos acaban en una postura distinta de la inicial. Si la
// acción dura más que la pista, cerrar el ciclo en los últimos fotogramas.
// Solo se preparan las claves locales del modelo, antes de crear su mezclador.
const pjCloseMotion = (clip, secs, TH) => {
  const start = clip.duration - secs;
  const target = new TH.Quaternion(), pose = new TH.Quaternion();
  for (const tr of clip.tracks) {
    const rot = tr.name.endsWith('.quaternion');
    if (!rot && !tr.name.endsWith('Hips.position')) continue;
    const { times, values } = tr, size = rot ? 4 : 3;
    if (times.length < 3 || values.length !== times.length * size) continue;
    if (rot) target.fromArray(values);
    for (let i = times.length - 1; i > 0 && times[i] > start; i--) {
      const u = Math.min(1, (times[i] - start) / secs);
      const f = u * u * (3 - 2 * u), j = i * size;
      if (rot) pose.fromArray(values, j).slerp(target, f).normalize().toArray(values, j);
      else for (let k = 0; k < 3; k++) values[j + k] += (values[k] - values[j + k]) * f;
    }
  }
};
// El reposo del monje contenía un giro de cabeza de 13° en 33 ms.
// Filtrar una vez en el tiempo del clip. Las dos pistas conservan la
// duración y los extremos, sin retrasar la mirada a eventos del tablero.
const pjMonkIdle = (clips, TH, modelo) => {
  const clip = clips.find(c => c.name === 'idle');
  const suma = new TH.Quaternion(), muestra = new TH.Quaternion();
  for (const tr of clip?.tracks || []) {
    if (!/^(Head|neck)\.quaternion$/.test(tr.name)) continue;
    const { times, values } = tr;
    if (times.length < 4 || values.length !== times.length * 4) continue;
    const filtrado = values.slice();
    for (let i = 1; i < times.length - 1; i++) {
      const radio = Math.min(.35, times[i], clip.duration - times[i]);
      if (radio <= 0) continue;
      suma.fromArray(values, 4*i);
      let peso = 1;
      for (const paso of [-1,1]) {
        for (let j = i + paso; j >= 0 && j < times.length; j += paso) {
          const w = 1 - Math.abs(times[j] - times[i]) / radio;
          if (w <= 0) break;
          peso += w;
          suma.slerp(muestra.fromArray(values, 4*j), w / peso);
        }
      }
      suma.normalize().toArray(filtrado, 4*i);
    }
    tr.values = filtrado;
  }
  // El reposo heredado gira cadera, columna y cabeza en el mismo
  // sentido y a veces muestra la nuca. Acercar estas pistas al eje de
  // reposo del GLB. Dejar la reverencia, la carrera y el festejo intactos.
  for (const tr of clip?.tracks || []) {
    const [nombre,tipo]=tr.name.split('.');
    const b=modelo.getObjectByName(nombre);
    if (!b) continue;
    const v=tr.values;
    if (nombre==='Hips' && tipo==='position') {
      for(let j=0;j<v.length;j+=3) {
        v[j]=b.position.x+.05*(v[j]-b.position.x);
        v[j+1]=b.position.y+.38*(v[j+1]-b.position.y);
        v[j+2]=b.position.z+.05*(v[j+2]-b.position.z);
      }
    }
    if (tipo!=='quaternion' || !/^(Head|neck|Spine\d*|Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase))$/.test(nombre)) continue;
    const peso=nombre==='Head' ? .22 : nombre==='neck' ? .28 :
      nombre.startsWith('Spine') ? .21 : .066;
    for (let i=0;i<v.length;i+=4) {
      muestra.fromArray(v,i).normalize();
      suma.copy(b.quaternion).slerp(muestra,peso).normalize().toArray(v,i);
    }
  }
};
// En el festejo del Monje, el hombro derecho pasa de 180° y vuelve.
// Al reducir el gesto, slerp elegiría de pronto el camino opuesto. Seguir
// la rama continua y redondear solo el extremo antes de mezclar las poses.
const pjMonkCheer = (clips, model, TH) => {
  const clip = clips.find(c => c.name === 'cheer');
  const tr = clip && clip.tracks.find(t => t.name === 'RightArm.quaternion');
  const shoulder = model.getObjectByName('RightArm');
  if (!tr || !shoulder || tr.values.length !== tr.times.length * 4) return;
  const base = shoulder.quaternion, inv = base.clone().invert();
  const prev = new TH.Quaternion(), q = new TH.Quaternion();
  const limit = 70 * Math.PI / 180, span = 15 * Math.PI / 180; // medio ángulo
  for (let i = 0; i < tr.values.length; i += 4) {
    q.fromArray(tr.values, i).premultiply(inv).normalize();
    if (prev.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    prev.copy(q);
    const a = Math.acos(Math.max(-1, Math.min(1, q.w)));
    if (a <= limit) continue;
    const b = limit + span * Math.tanh((a - limit) / span);
    const f = Math.sin(b) / Math.max(1e-8, Math.sin(a));
    q.set(q.x * f, q.y * f, q.z * f, Math.cos(b)).premultiply(base).normalize().toArray(tr.values, i);
  }
};
// Actitud al observar el turno ajeno. Ángulo de cuello, inclinación,
// latencia en segundos y respuesta al lanzamiento. En radianes locales.
const miradas = {
  neko: [.33, .105, .105, 'curioso'], kitsune: [.36, -.07, .17, 'listo'],
  komaa: [.29, .042, .09, 'doble'], komaun: [.27, -.046, .24, 'asiente'],
  kappa: [.32, -.10, .14, 'doble'], tengu: [.25, .045, .16, 'listo'],
  raijin: [.31, -.035, .08, 'asiente'], ryu: [.29, .065, .25, 'solemne'],
  inoshishi: [.26, .038, .12, 'doble'], zumian: [.215, -.028, .19, 'asiente'],
  geisha: [.24, -.074, .23, 'solemne'], samurai: [.275, .016, .11, 'listo'],
  grulla: [.225, .076, .215, 'curioso'], fenix: [.27, -.088, .1, 'doble'],
  kodama: [.31, .115, .19, 'curioso'], buda: [.20, -.045, .3, 'solemne'],
  monje: [.24, .032, .29, 'asiente'], hakuryu: [.39, 0, .205, 'solemne']
};
// Los premios caducan aunque cambie la escena. Cada destinatario conserva
// su reacción si se reparte a varios jugadores en el mismo fotograma.
// Elegir una sola réplica. Solo dos jugadores que pueden verse, con
// prioridad para parejas que ya han ganado juntas. Sin guardar sus modelos.
const interlocutor = (i,ahora) => {
  const g=S.pl[i].obj, parejas=G.FZ_CARACTER?.leer(S,i)?.parejas;
  let indice=-1, mejor=Infinity;
  for(let j=0;j<S.pl.length;j++){
    const p=S.pl[j], o=p.obj;
    if(j===i || p.out || !o?.visible || o.parent!==S.board || o.userData.post ||
      o.userData.ride || o.userData.gaze || o.userData.premio?.fin>ahora)continue;
    const x=o.position.x-g.position.x,z=o.position.z-g.position.z,d=Math.hypot(x,z);
    if(d<.76 || d>5 || Math.abs(o.position.y-g.position.y)>.93)continue;
    const a=g.rotation.y,b=o.rotation.y;
    if(x*Math.sin(a)+z*Math.cos(a)<-.08*d || x*Math.sin(b)+z*Math.cos(b)>.08*d)continue;
    const valor=d-(parejas?.[j] ? 1.1 : 0);
    if(valor<mejor){mejor=valor;indice=j;}
  }
  return indice;
};
const notarPremio = (i, tipo) => {
  if (!S?.st || S.st.s !== S.board || G.FZ_CURM || !S.pl[i]?.obj) return;
  const ahora = performance.now(), p = S.pl[i];
  const vecino=interlocutor(i,ahora);
  S.st.rostrosMesa?.marcar(i,tipo,vecino);
  p.obj.userData.premio = { tipo, vecino, inicio: ahora, fin: ahora + (tipo === 'sello' ? 1650 : 1070) };
  // Para los testigos, preferir al jugador del turno ante premios simultáneos.
  const actual = S.pl[S.cur]?.obj?.userData.premio;
  if (i === S.cur || S.focoPremio !== S.cur || !actual || ahora >= actual.fin) S.focoPremio = i;
};
const relevos = new WeakMap();
const observar = (g, k) => {
  if (!miradas[k] || localStorage.kFzVida === '0' || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const [max, ladeo, espera, estilo] = miradas[k];
  const recibir = G.FZ_ANIM?.recibir?.(k);
  const testigo = G.FZ_ANIM?.testigo?.(k);
  const encuentro = G.FZ_ENCUENTRO?.(g,k);
  if (encuentro) g.userData.saludar = (otro,modo,ms) => encuentro.citar(otro,modo,ms,performance.now());
  const estado = { giro: 0, alto: 0, lado: 0, cara: null };
  let previo = null, dado = false, edad = 0, vozAnterior, inicioVoz = 0;
  return (dt, libre) => {
    let giro = 0, alto = 0, lado = 0;
    estado.cara = estado.recibe = null;
    estado.escucha = null;
    estado.vistaX = estado.vistaY = 0;
    const tablero = S?.st && S.st.s === S.board;
    const activo = tablero && S.pl?.[S.cur]?.obj;
    // En la presentación todavía puede no haber turno. Esperar a que
    // Tanuki termine de materializarse antes de buscarle la mirada.
    const guia = tablero && S.tanuki;
    const anfitrion = guia?.visible && guia.parent === S.board && guia.scale.x > .75;
    // Hakuryū detiene su órbita con hold al compartir casilla, pero
    // puede saludar con la cabeza sin mover el resto de la cadena.
    const enEscena = (activo || anfitrion) && g.parent === S.board && !G.FZ_CURM &&
      !g.userData.gaze && !g.userData.post && (!g.userData.hold || g.userData.flyer);
    const ahora = enEscena ? performance.now() : 0;
    const visita = encuentro?.paso(ahora,enEscena);
    const disponible = (visita || (libre && !g.userData.hold)) && enEscena && S.pl.some(p => p.obj === g);
    estado.enTablero = !!disponible;
    const voz = disponible && typeof K !== 'undefined' && K.VOZ?.intervencion?.();
    const calma = disponible && !anfitrion && !visita && !relevos.has(g) && !activo?.userData.gaze &&
      (!voz || voz.evento === 'gesto') && !g.userData.ride && !g.userData.aparta;
    const complice = encuentro?.espera?.(S, calma, ahora);
    let objetivo = null, premio = null, ave = false, saludo, frase, habla = false;
    if (disponible) {
      const foco = S.pl[S.focoPremio]?.obj;
      const propio = g.userData.premio;
      if (activo?.userData?.gaze > .35) objetivo = activo;
      else if (propio?.fin > ahora) { objetivo = g; premio = propio; }
      else if (foco?.userData.premio?.fin > ahora) { objetivo = foco; premio = foco.userData.premio; }
      else if (relevos.has(g)) { saludo = relevos.get(g); objetivo = saludo.vecino; }
      else if (visita) { saludo = visita; objetivo = visita.vecino; }
      else if (anfitrion) objetivo = guia;
      else if (complice) { saludo = complice; objetivo = complice.vecino; }
      else {
        if (voz && voz.evento !== 'elige' && voz.evento !== 'gesto' && (voz.k !== k || encuentro)) {
          habla = voz.k === k;
          let cerca = Infinity;
          for (const p of S.pl) {
            const o = p.obj;
            if (!o?.visible || o === g || (!habla && o.userData.pj !== voz.k) || o.parent !== S.board) continue;
            const x=o.position.x-g.position.x, z=o.position.z-g.position.z;
            // Una voz detrás del peón no puede hacerle girar la nuca.
            const d2=x*x+z*z;
            if (d2 > 81 || d2 >= cerca || d2 < .16 || x*Math.sin(g.rotation.y)+z*Math.cos(g.rotation.y) < 0) continue;
            objetivo = o; frase = voz; cerca = d2;
          }
          if (habla && !objetivo) frase = voz;
        }
        if (!frase && !objetivo && S.aveTablero?.visible && S.aveTablero.parent === S.board) {
          objetivo = S.aveTablero; ave = true;
        }
        if (!frase) objetivo ||= activo;
      }
      if (!objetivo?.visible || objetivo.parent !== S.board || (objetivo === g && !premio)) objetivo = null;
    }
    const tirada = !!objetivo && !premio && !ave && objetivo.userData.gaze > .35;
    const clave = premio || objetivo;
    if (clave !== previo || tirada !== dado) {
      edad = 0; previo = clave; dado = tirada;
    }
    edad += dt;
    // Mirada recíproca durante el relevo. Ya tiene su propio retardo y
    // arco. La voz del turno conserva la boca y el dado puede interrumpir.
    if (saludo && objetivo) {
      estado.recibe = saludo;
      estado.cara = saludo.cara;
      giro = Math.max(-max, Math.min(max, saludo.giro));
      alto = saludo.alto;
      lado = saludo.lado;
      // Los ojos anticipan el giro y siguen al compañero aunque la
      // cabeza se incline, haya desnivel o el otro esté en pleno vuelo.
      const ver = encuentro?.contacto?.(saludo);
      if (ver) {
        estado.vistaX = ver.x;
        estado.vistaY = ver.y;
        if (saludo.complice || saludo.visita) alto = Math.max(-.21,Math.min(.21,alto+ver.inclinacion));
      }
    } else if (objetivo) {
      const dx = objetivo.position.x - g.position.x, dz = objetivo.position.z - g.position.z;
      const ang = Math.atan2(dx, dz) - g.rotation.y;
      const rumbo = Math.atan2(Math.sin(ang), Math.cos(ang)), d = Math.hypot(dx, dz);
      // Fuera del campo visual, volver al reposo sin girar el peón ni forzar el cuello.
      const propio = objetivo === g;
      const peso = propio ? 1 : Math.max(0, Math.min(1, (2.1 - Math.abs(rumbo)) * 2, (10 - d) / 3, (d - .4) * 2));
      const t = Math.max(0, edad - espera);
      const fase = Math.min(1, t / (estilo === 'solemne' ? .94 : .66));
      const pulso = Math.sin(Math.PI * fase) ** 2;
      const eco = estilo === 'doble' ? Math.sin(Math.PI * 2 * fase) ** 2 : pulso;
      const impulso = estilo === 'curioso' ? .063 : estilo === 'listo' ? -.034 : -.076;
      giro = propio ? 0 : peso * Math.max(-max, Math.min(max, rumbo));
      lado = peso * ladeo * eco;
      if (frase && peso > .3) {
        if (frase !== vozAnterior) { inicioVoz = ahora; vozAnterior = frase; }
        const seg = Math.max(0,(ahora-inicioVoz)/1000);
        const u = Math.min(1,Math.max(0,seg-espera*.35)/.78);
        // Sacada corta antes del giro de cuello. La pupila vuelve al eje
        // cuando la cabeza ya apunta al interlocutor.
        estado.vistaX = Math.max(-.14,Math.min(.14,rumbo*.24))*peso*(1-Math.min(1,seg/.29));
        estado.vistaY = .043*peso*Math.sin(Math.PI*u);
        estado.escucha = habla ? null : frase.evento;
        estado.respuesta = Math.sin(Math.PI*u)**2*peso;
        estado.cara = null;
        lado += ladeo * estado.respuesta * .34;
        giro *= Math.min(1,seg/(espera+.035));
      }
      // Las monedas suben antes de caer. Un ave se posa por debajo de los ojos.
      const perdido = premio?.tipo === 'pierde';
      const altura = dado ? 1.65 : ave ? -.72 : premio ? (perdido ? -.4 : 1.2)
        : objetivo === guia ? .68 * ((guia.userData.h || 2.1) - (g.userData.h || 1.4)) : 0;
      const pendiente = (objetivo.position.y - g.position.y + altura) / Math.max(1, d);
      alto = peso * (Math.max(ave ? -.23 : -.11, Math.min(.17, pendiente)) + impulso * eco);
      if (propio) alto *= pulso;
      if (premio && recibir && peso > .45 && !g.userData.ride && !g.userData.post) {
        // Los testigos reaccionan un poco más tarde que quien cobra.
        const inicio = premio.inicio + (propio ? .35 : 1) * espera * 1000;
        const otro=S.pl[premio.vecino]?.obj;
        let ladoVecino=0;
        if(otro && (propio || g===otro) && otro.visible && otro.parent===S.board && !otro.userData.gaze &&
            !(otro.userData.premio?.fin>ahora) && !otro.userData.post && !otro.userData.ride){
          const par=propio ? otro : objetivo;
          const x=par.position.x-g.position.x,z=par.position.z-g.position.z;
          const a=g.rotation.y,d=Math.hypot(x,z);
          if(d>.58 && d<5.3 && x*Math.sin(a)+z*Math.cos(a)>-.12*d)
            ladoVecino=Math.max(-1,Math.min(1,1.8*(x*Math.cos(a)-z*Math.sin(a))/d));
        }
        const r = estado.recibe = recibir(premio.tipo, (ahora - inicio) / (premio.fin - inicio), propio, peso, ladoVecino);
        if (r) {
          estado.vistaX=r.vistaX||0;
          estado.vistaY=r.vistaY||0;
          // La expresión y los apoyos usan la misma fase que las manos.
          // Una pérdida también empieza con sorpresa, pero no recibe luz.
          r.sello = premio.tipo === 'sello';
          r.objeto = premio.tipo === 'objeto';
          r.pierde = perdido;
          alto += r.alto;
          giro = Math.max(-max, Math.min(max, giro + r.giro));
          lado += r.lado;
        }
      }
      if (!frase && peso > .45 && t > .035 && fase < .88) {
        if (perdido) estado.cara = propio ? 'sad' : 'focus';
        else if (premio) estado.cara = fase < .38 ? 'ilusion' : 'smile';
        else estado.cara = estilo === 'listo' ? 'focus' : 'smile';
      }
    }
    // Los brazos acompañan el sentido de la frase una sola vez. La boca
    // sigue el audio. El hablante puede dirigirse a cámara si está solo.
    if (frase && encuentro && (habla || estado.escucha)) {
      const r=encuentro.frase(frase,objetivo || g,ahora,giro,habla);
      if (r) {
        estado.recibe=r;
        alto=Math.max(-.22,Math.min(.22,alto*.48+r.alto));
        lado=Math.max(-.15,Math.min(.15,lado*.34+r.lado));
      }
    }
    // El podio tiene su propia intención. Solo afecta al cuello y la
    // mirada del retrato. El dragón canaliza el giro por su cadena habitual.
    const animo=g.userData.consuelo;
    if(animo){
      giro=animo.giro;lado=animo.lado;
      alto=g.userData.flyer ? .32*(g.userData.gaze||0) : 0;
      estado.vistaX=animo.vistaX;
    }
    const a = 1 - Math.exp(-dt * (animo ? 21 : saludo && objetivo ? 17 : objetivo ? 1.85 / espera : 10));
    estado.giro += (giro - estado.giro) * a;
    estado.alto += (alto - estado.alto) * a;
    estado.lado += (lado - estado.lado) * a;
    estado.espera = testigo?.(dt, S, g, calma && !estado.recibe && !estado.cara &&
      !frase && !premio && !ave && !g.userData.frenteFiesta, estado.giro);
    return estado;
  };
};
const pjMon = async (k, h) => {
  if (k === 'hakuryu' && G.FZ_HAKU) { const d = await G.FZ_HAKU.mon(h); if (d) { d.userData.observar = observar(d, k); return d; } } // dragón divino: vuela y serpentea (fiesta-hakuryu.js)
  const TH = T(), gl = await pjParse(k); if (!gl) return null; await pjYield(); if (G.FZ_RIG) try { G.FZ_RIG(gl, k); } catch (e) { console.warn('FZ_RIG', e); } await pjYield(); /* pausas cortas: la pantalla sigue viva mientras se arma */ /* esqueleto girado de Meshy: se re-arma (fiesta-rig.js) */ const CA = K.CARA ? await K.CARA.fiesta(k, gl.scene).catch(() => null) : null; /* caras: parpadeo y gestos (caras.js), se pegan antes de mover huesos */ await pjYield(); const cc0 = G.FZ_ANIM ? await G.FZ_ANIM.apply(gl, k) : false; await pjYield(); const g = new TH.Group(), m = gl.scene;
  if (k === 'monje') pjMonkIdle(gl.animations, TH, m);
  if (k === 'monje' && G.FZ_ANIM && G.FZ_ANIM.clearHead) try { G.FZ_ANIM.clearHead(m, gl.animations); } catch (e) { console.warn('clearHead', e); } // brazos que no atraviesan su cabezota al festejar
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (k === 'buda' && o.material) { o.material = o.material.clone(); o.material.metalness = .85; o.material.roughness = .28; o.material.color && o.material.color.multiply(new TH.Color(1, .82, .45)); o.material.emissive && o.material.emissive.setHex(0x3a2600); } } });
  const bx = new TH.Box3().setFromObject(m), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct); const s0 = h / (sz.y || 1);
  m.scale.setScalar(s0); m.position.set(-ct.x * s0, -bx.min.y * s0, -ct.z * s0); const pv = new TH.Group(); pv.rotation.y = k === 'zumian' || k === 'monje' || k === 'geisha' || NPC3D.includes(k) ? 0 : -Math.PI / 2; pv.add(m); g.add(pv); if (k === 'geisha') try { pjFan(m, h); } catch (e) { }
  g.userData.h = h; g.userData.w = h * .8; g.userData.pj = k;
  if (CA?.ojosMundo) g.userData.ojosMundo = CA.ojosMundo;
  if (CA?.sienes) g.userData.sienes=CA.sienes;
  if (CA?.vigneta) g.userData.vigneta=CA.vigneta;
  if (CA?.saludoEquipo) g.userData.saludoEquipo = CA.saludoEquipo;
  // esqueleto re-armado (fiesta-rig.js) y geisha (kimono de una pieza): la costura ya no quita triángulos entre piernas (dejaba huecos),
  // y la malla se pinta por los dos lados: si un pliegue de dentro asoma al moverse, se ve tela y no un hueco
  if (gl.rigFixed || k === 'geisha') { m.userData.noCut = 1; m.traverse(o => { if (o.isSkinnedMesh && o.material) { o.material = o.material.clone(); o.material.side = TH.DoubleSide; } }); }
  PJW = cc0; PJK = k; const rest = pjFix(m); PJW = false; PJK = null; if (CA) CA.morph(); /* la cara se mueve con morphs calculados sobre la malla ya arreglada */ /* rest.cc0 ya no se activa: con las animaciones CC0 casi completas las piernas tiraban de la malla (medido: el doble de triángulos estirados); RELAX las suaviza */ // animaciones CC0 retargeteadas: se respetan casi completas // el monje conserva los pesos originales de la espalda (humano sin cola: la reverencia necesita la espalda)
  if (k === 'monje') pjMonkCheer(gl.animations, m, TH);
  if (k === 'monje' || k === 'zumian') for (const clip of gl.animations) {
    if (k === 'monje' && clip.name === 'jump' && clip.duration > 2) pjCloseMotion(clip, .42, TH);
    if (k === 'zumian' && (clip.name === 'push' || clip.name === 'push2'))
      pjCloseMotion(clip, clip.name === 'push' ? .34 : .52, TH);
  }
  const mixer = new TH.AnimationMixer(m), acts = {}; gl.animations.forEach(c => { const a = mixer.clipAction(c); acts[c.name] = a; });
  // El monje conserva la reverencia completa de columna y cabeza.
  if (k === 'monje') rest.salto = acts.jump;
  if (k === 'monje') m.traverse(b => {
    if (b.isBone && /Arm|Hand|Shoulder/.test(b.name))
      rest.push([b, b.quaternion.clone(), 'arm', b.position.clone(), b.scale.clone(), /Hand/.test(b.name) ? 1 : .35]);
    // Las piernas siguen el faldón, las sandalias no se doblan con él.
    if (b.isBone && /Leg|Foot|Toe/.test(b.name)) {
      const k = /UpLeg/.test(b.name) ? 0.32 : /Leg/.test(b.name) ? 0.46 : 1;
      const pierna = [b, b.quaternion.clone(), 'leg', b.position.clone(), b.scale.clone(), k];
      // En el aire recoger más la rodilla y abrir menos los muslos, sin
      // separar las dos mitades del bajo ni cambiar la carrera.
      if (/Leg/.test(b.name)) pierna.pesoSalto = /UpLeg/.test(b.name) ? .43 : .38;
      rest.push(pierna);
    }
  });
  // Una caída debe terminar en el suelo. Repetir el clip devolvía los pies
  // al inicio de golpe mientras aún se mezclaba la recuperación.
  if (acts.fall) {
    const loopOnce = 2200; // THREE.LoopOnce en el bundle recortado
    acts.fall.setLoop(loopOnce, 1);
    acts.fall.clampWhenFinished = true;
  }
  // Reducir el giro en la cadera con slerp invertía el sentido al cruzar
  // 180°. Giramos la figura entera y dejamos los pesos de la piel intactos.
  const yaw0 = pv.rotation.y;
  let yaw = 0, velocity = 0, offset = 0, drift = 0;
  const turn = (dt, clip, reset = false) => {
    if (!acts.spin) return;
    const spinning = clip === acts.spin;
    if (!reset && !spinning && !yaw && !velocity) return;
    const u = spinning ? Math.min(1, clip.time / 1.5) : 0;
    const angle = 2 * Math.PI * u * u * (3 - 2 * u);
    const speed = spinning ? 8 * Math.PI * u * (1 - u) * clip.timeScale : 0;
    if (reset) offset = drift = 0;
    else if (offset || drift) {
      // Amortiguación crítica del desfase restante al interrumpir o retomar.
      const v = drift + 10 * offset, decay = Math.exp(-10 * dt);
      offset = (offset + dt * v) * decay;
      drift = (drift - 10 * dt * v) * decay;
      if (Math.abs(offset) + Math.abs(drift) < .001) offset = drift = 0;
    }
    yaw = angle + offset;
    velocity = speed + drift;
    pv.rotation.y = yaw0 + yaw;
  };
  const victorias = new Set([acts.triunfoL, acts.triunfoR, acts.orgullo].filter(Boolean));
  const plenos = new Set(victorias), deAccion = new Set(); // brazos con todo su recorrido
  const acciones = G.FZ_ANIM?.ACCIONES || {}, esAccion = n => !!(acciones[n] && acts[n] && Math.abs(acts[n].getClip().duration - acciones[n]) < .01);
  for (const n of ['listo', 'golpe', ...Object.keys(acciones).filter(esAccion)]) if (acts[n]) { if (acciones[n]) deAccion.add(acts[n]); plenos.add(acts[n]); acts[n].setLoop(2200, 1); acts[n].clampWhenFinished = true; }
  // Mangas y muñecas con vértices compartidos con el torso. Al subir el
  // puño preservamos la flexión de piernas, pero moderamos el brazo.
  rest.amplitud = ({ buda: .92, fenix: .86, grulla: .8 })[k] || 1; // cada arco ya viene medido a su cuerpo (alcance, fiesta-anim.js)
  const ranges = new Map();
  for (const n in acts) ranges.set(acts[n], armRange(k, n));
  const ONCE = { jump: 2.2, cheer: 2.4, wave: 2.4, bow: 2.6, fall: 2.3, dance: 4, banzai: 2.4, fist: 2.4, spin: 1.9, dizzy: 2, throw: 1.3, punch: .9, hurt: .9, push: 1.5 };
  let cur = null, until = 0, last = null; const W = new TH.Vector3(), P0 = new TH.Vector3(), CQ = new TH.Quaternion(), CF = new TH.Vector3(), CP = new TH.Vector3(); let spd = 0, mode = 'idle', idleT = 0, hold = 0, ry = null, base = null;
  const marcha = G.FZ_ZANCADA?.(g, pv, acts, h, k);
  // Calibrar ambos apoyos en las mismas 16 muestras que toma el mezclador.
  // El control convencional conserva su recorrido si falta alguna pierna.
  const NAT = { walk: .42 * h / 1.3, run: .85 * h / 1.3 };
  try {
    let pie;
    m.traverse(o => { if (!pie && o.isBone && /foot$/i.test(o.name)) pie = o; });
    const v = new TH.Vector3();
    if (pie) for (const cl of ['walk','run']) {
      const a = acts[cl];
      if (!a) continue;
      const dur = a.getClip().duration;
      let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
      for (let s = 0; s < 16; s++) {
        a.reset(); a.setEffectiveWeight(1); a.play();
        mixer.update(dur * s / 16);
        relax(rest, ranges.get(a), victorias.has(a) ? 1 : 0);
        g.updateMatrixWorld(true);
        marcha?.muestra(a,s/16);
        g.worldToLocal(v.setFromMatrixPosition(pie.matrixWorld));
        minX = Math.min(minX,v.x); maxX = Math.max(maxX,v.x);
        minZ = Math.min(minZ,v.z); maxZ = Math.max(maxZ,v.z);
        mixer.stopAllAction();
      }
      const rango = Math.max(maxX-minX,maxZ-minZ);
      if (rango > .02*h && dur>0) NAT[cl] = 2*rango/dur;
      if (marcha) NAT[cl] = marcha.ritmo(a,NAT[cl]);
    }
  } catch (_) { mixer.stopAllAction(); }
  g.userData.nat = NAT;
  const apoyo = G.FZ_ANIM?.apoyo?.(g, pv, acts, h, k, marcha?.plantar);
  const porte = G.FZ_ANIM?.porte?.(m, k, acts);
  let HB = null; m.traverse(o => { if (!HB && o.isBone && /^(mixamorig:?)?head$/i.test(o.name)) HB = o; }); const GZ = .5, GQ = new TH.Quaternion(), GQ2 = new TH.Quaternion(), GA = new TH.Vector3();
  // El clip determina el ritmo del apoyo. No estirar la malla ni añadir una
  // segunda elevación de los pies cuando el propio clip ya mueve la cadera.
  const VIDA = localStorage.kFzVida === '0' || k === 'hakuryu' ? null : (() => {
    const q0 = m.quaternion.clone(), ph0 = Math.random() * Math.PI * 2;
    const basePies = m.position.clone(), inversa = q0.clone().invert();
    const forward = new TH.Vector3(0, 0, 1).applyQuaternion(pv.quaternion.clone().invert());
    const side = new TH.Vector3(0, 1, 0).cross(forward).normalize();
    const q = new TH.Quaternion();
    let lean = 0, sway = 0;
    return (dt, now, wk, run, paso) => {
      const phase = wk ? wk.time * Math.PI * 2 / wk.getClip().duration : 0;
      const idle = !cur || cur === acts.idle, breath = Math.sin(now * .002 + ph0);
      const target = run ? .068 : wk ? .025 : idle ? .007 * breath : 0;
      lean += (target - lean) * (1 - Math.exp(-dt * 8));
      const roll = wk ? Math.sin(phase) * (run ? .022 : .016) : idle ? Math.sin(now * .001 + ph0) * .008 : 0;
      sway += (roll - sway) * (1 - Math.exp(-dt * 15));
      m.quaternion.setFromAxisAngle(side, lean + (paso?.avance || 0))
        .multiply(q.setFromAxisAngle(forward, sway + (paso?.banco || 0))).multiply(q0);
      if (paso) m.rotateY(paso.retardo);
      // El origen del GLB puede estar a media altura. Inclinarse sobre
      // las plantas mantiene los pies en su sitio al cambiar de marcha.
      if (marcha) m.position.copy(basePies).applyQuaternion(q.copy(m.quaternion).multiply(inversa));
    };
  })();
  g.userData.bodyMotion = !!VIDA;
  // Al interrumpir una reacción, conservar el peso actual de cada clip. Al
  // cambiar de caminar a correr, mantener el mismo pie en la fase de apoyo.
  const gait = a => a && (a === acts.walk || a === acts.run);
  const active = new Set();
  let blend = null, sinAvance = 0;
  const go = (n, fade = .35, from = 0) => {
    const a = acts[n];
    if (!a || cur === a) return;
    // En un cambio de ritmo conservar tanto la fase como la cadencia del
    // apoyo, incluso si el jugador vuelve a caminar antes de acabar el fundido.
    const paso = gait(a) && (gait(cur) ? cur : active.has(acts.walk) ? acts.walk : active.has(acts.run) ? acts.run : null);
    const factor = paso ? a.getClip().duration / paso.getClip().duration : 1;
    if (!active.has(a)) {
      a.reset(); a.time = paso ? paso.time * factor : from; a.setEffectiveTimeScale(paso ? paso.timeScale * factor : 1);
      a.setEffectiveWeight(active.size && fade ? 0 : 1); a.play(); active.add(a);
    }
    if (acts.spin && (a === acts.spin || cur === acts.spin)) {
      const u = a === acts.spin ? Math.min(1, a.time / 1.5) : 0;
      const delta = yaw - 2 * Math.PI * u * u * (3 - 2 * u);
      offset = Math.atan2(Math.sin(delta), Math.cos(delta));
      drift = velocity - 8 * Math.PI * u * (1 - u) * a.timeScale;
    }
    // Al salir por el final de la celebración, el fundido no debe tomar
    // las primeras rodillas flexionadas de una segunda vuelta.
    if (victorias.has(cur) && (cur.time >= 1.5 || cur.time < .06)) cur.paused = true;
    if (victorias.has(a)) a.paused = false;
    cur = a;
    blend = active.size > 1 ? { age: 0, fade, detenido: sinAvance > .026,
      weights: Array.from(active, clip => [clip, clip.getEffectiveWeight(), clip.timeScale]) } : null;
  };
  const blendStep = dt => {
    if (!blend) return;
    const u = blend.fade ? Math.min(1, (blend.age += dt) / blend.fade) : 1;
    const k = u * u * (3 - 2 * u);
    for (const [clip, start, ritmo] of blend.weights) {
      // Apagar también el avance del último paso. Así la planta no sigue
      // caminando en el sitio mientras el cuerpo ya recupera el equilibrio.
      if (cur === acts.idle && gait(clip)) {
        const soltar = blend.detenido ? Math.exp(-blend.age * 28) : 1;
        clip.timeScale = ritmo * (1 - k) * soltar;
      }
      if (u === 1 && clip !== cur) { clip.stop(); active.delete(clip); }
      else clip.setEffectiveWeight(start + ((clip === cur ? 1 : 0) - start) * k);
    }
    if (u === 1) blend = null;
  };
  const scale = new TH.Vector3(), gazeBefore = new TH.Quaternion(), gazeAfter = new TH.Quaternion();
  const atencion = observar(g, k);
  let gazing = false, orientacion;
  const A = { seen: 0, tick: (dt) => {
    const velocidadPrevia = spd;
    let saltoPos = false;
    g.getWorldPosition(W);
    const sc = g.getWorldScale(scale).x || 1;
    if (last && dt > 0) {
      const d = Math.hypot(W.x - last.x, W.z - last.z) / sc;
      sinAvance = marcha && d <= .0001 ? sinAvance + dt : 0;
      // Reubicar una ficha no es una carrera. Al frenar, reducir pronto el arrastre.
      if (g.userData.aparta) spd = 0;
      else if (d > h * 1.5) { spd = 0; saltoPos = true; }
      else {
        // Al soltar la palanca, frenar la cadencia antes del fundido.
        // Evita que una carrera termine dando varios pasos en el sitio.
        const tasa = marcha ? (d <= .0001 ? 39 : d/dt < spd ? 18 : 13) : d > .0001 ? 11 : 19;
        spd += (d / dt - spd) * (1 - Math.exp(-dt * tasa));
      }
    }
    // Muchos minijuegos solo suben y bajan la figura. Con impulso hacia arriba,
    // tomar la postura de salto; en el aire esperar al suelo para doblar rodillas.
    const now = performance.now(), saltar = acts.jump, sv = g.userData;
    if (last && dt > 0 && saltar && !saltoPos && ENMINI && esAccion('jump') && !sv.ride && !sv.post && !sv.flyer && !sv.aparta) {
      const vy = (W.y - last.y) / dt / h;
      A.sube = vy > 1.5 && vy < 16 ? (A.sube || 0) + vy * dt : 0; // asomarse o subir un escalón no es saltar
      if (now > until && A.sube > .26) { if (cur === saltar) cur.time = .13; go('jump', .08, .13); saltar.paused = false; saltar.timeScale = 1.1; until = now + 240; A.aire = now; }
      else if (cur === saltar && A.aire) {
        if (Math.abs(vy) > .35) { A.aire = now; if (saltar.time > .66) saltar.time = .66; until = Math.max(until, now + 200); }
        else if (now - A.aire > 90) { A.aire = 0; until = Math.min(until, now + 260); }
      }
    }
    last = (last || P0).copy(W);
    if (now > until) { const v = spd;
      // con margen (histéresis) para no parpadear entre quieto, caminar y correr
      // Las piernas cortas dan un paso natural más lento que el umbral por altura.
      const enter = Math.min(h * .16, NAT.walk * .62), runAt = NAT.walk * 1.8;
      // Al apartarse del viajero los pies hacen un único salto lateral,
      // no una carrera de frente disparada por la velocidad del cuerpo.
      mode = g.userData.ride || g.userData.aparta || v < enter * (mode === 'idle' ? 1 : .58) ? 'idle'
        : v > runAt * (mode === 'run' ? .8 : 1) ? 'run' : 'walk';
      // Si se detuvo de golpe, no intercalar un clip de andar de dos
      // fotogramas. Absorber la frenada desde la misma pierna de carrera.
      if (sinAvance > .026) mode = 'idle';
      const want = mode;
      if (cur !== acts[want]) go(want, want === 'idle' ? .24 : .18); // vuelve a quieto/caminar/correr después de cualquier movimiento (festejos, mareo, golpes…)
      if (gait(cur)) {
        const pace = cur === acts.run ? 'run' : 'walk';
        const rate = Math.max(.42, Math.min(pace === 'run' ? 2.6 : 2, v / NAT[pace]));
        cur.timeScale += (rate - cur.timeScale) * (1 - Math.exp(-dt * 18));
      } else if (cur) cur.timeScale = 1;
    }
    if (FACE && cur && (cur === acts.walk || cur === acts.run)) { A.ph = (A.ph || 0) + dt * cur.timeScale * 2 / cur.getClip().duration; if (A.ph >= 1) { A.ph -= Math.floor(A.ph); if (now - STEPT > 70) { STEPT = now; sfx.step(cur === acts.run); } } } else A.ph = .5;
    // en los minijuegos, quien está quieto se voltea poco a poco hacia la cámara (de frente), salvo que el juego lo esté girando
    idleT = mode === 'idle' && now > until ? idleT + dt : 0;
    // al volver a moverse, regresa a ver hacia donde iba (si el juego no lo gira solo, se quedaría corriendo de espaldas)
    if (FACE && !g.userData.noFace && g.parent) { if (ry != null && Math.abs(g.rotation.y - ry) > 1e-4) { hold = now + 1500; base = null; }
      if (idleT > .5 && now > hold) { if (base == null) base = g.rotation.y; FACE.cam.getWorldPosition(CP); g.parent.getWorldQuaternion(CQ); CF.set(0, 0, 1).applyQuaternion(CQ); let d = Math.atan2(CP.x - W.x, CP.z - W.z) - Math.atan2(CF.x, CF.z) - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * (1 - Math.exp(-dt * 3.5)); }
      else if (base != null && mode !== 'idle') { let d = base - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += Math.max(-9 * dt, Math.min(9 * dt, d * (1 - Math.exp(-dt * 14)))); if (Math.abs(d) < .02) { g.rotation.y = base; base = null; } }
      ry = g.rotation.y; } else { ry = null; base = null; }
    // El mezclador puede omitir pistas constantes. Deshacer la mirada anterior
    // antes de mezclar evita sumarle el ángulo de cabeza en cada fotograma.
    if (gazing && HB.quaternion.equals(gazeAfter)) HB.quaternion.copy(gazeBefore);
    gazing = false;
    g.userData.acentoSel?.undo();
    marcha?.undo(); porte?.undo();
    blendStep(dt);
    // Mantener los dos ciclos alineados hasta que el pie saliente ya no
    // aporte peso. El clip entrante dirige el cambio gradual de velocidad.
    if (blend && gait(cur)) {
      const otro = cur === acts.walk ? acts.run : acts.walk;
      if (otro && active.has(otro)) otro.timeScale = cur.timeScale * otro.getClip().duration / cur.getClip().duration;
    }
    mixer.update(dt); turn(dt, cur);
    const ficha = g.userData;
    const viaje = ficha.viaje?.tick(dt);
    if (viaje || ficha.viajeActivo) {
      // Basculación rígida alrededor de las plantas. La rotación Y interior
      // alinea el GLB original y se conserva incluso si venía de un giro.
      pv.rotation.set(viaje?.cuerpo || 0, pv.rotation.y, viaje?.banco || 0, viaje ? 'ZXY' : 'XYZ');
      ficha.viajeActivo = viaje;
    }
    // Usar el mismo fundido que las poses, incluso al interrumpir un gesto.
    let range = 0, victoria = 0, accion = 0;
    for (const clip of active) {
      range += ranges.get(clip) * clip.getEffectiveWeight();
      if (plenos.has(clip)) victoria += clip.getEffectiveWeight();
      if (deAccion.has(clip)) accion += clip.getEffectiveWeight();
    }
    rest.accion = Math.min(1, accion);
    relax(rest, range, Math.min(1, victoria));
    const dy = g.rotation.y - (orientacion ?? g.rotation.y);
    orientacion = g.rotation.y;
    const mirada = HB && atencion && atencion(dt, !viaje && cur === acts.idle && idleT > .12);
    const gestoDado=ficha.compasDado;
    // Al pulsar a mitad del gesto, recuperar el eje del salto con inercia.
    if (gestoDado || A.miraDado) {
      const k=1-Math.exp(-dt*17), d=A.miraDado ||= {alto:0,lado:0,giro:0};
      d.alto+=((gestoDado?.alto||0)-d.alto)*k;
      d.lado+=((gestoDado?.lado||0)-d.lado)*k;
      d.giro+=((gestoDado?.giro||0)-d.giro)*k;
      if(!gestoDado && Math.abs(d.alto)+Math.abs(d.lado)+Math.abs(d.giro)<.001) A.miraDado=null;
    }
    const pie = marcha?.tick(saltoPos ? 0 : dt, active, dt ? (spd-velocidadPrevia)/dt : 0,
      dt ? Math.atan2(Math.sin(dy),Math.cos(dy))/dt : 0, gestoDado || mirada?.recibe);
    if (VIDA) VIDA(dt, now, cur === acts.walk || cur === acts.run ? cur : null, cur === acts.run, pie);
    // mirar arriba/abajo (el dado que gira, o cabizbajo): solo se inclina la cabeza, suave (g.userData.gaze: 1 arriba, -1 abajo)
    A.gz = (A.gz || 0) + ((g.userData.gaze || 0) - (A.gz || 0)) * (1 - Math.exp(-dt * 7));
    const libre = cur === acts.idle && !viaje && !mirada?.recibe?.encuentro && !g.userData.post && !g.userData.ride &&
      (g.userData.escaparate || (S?.board && S.st?.s === S.board && g.parent === S.board &&
        !G.FZ_CURM && !mirada?.cara && Math.abs(mirada?.giro || 0) < .14));
    const respiro = porte?.tick(dt, active, libre, mirada?.recibe,pie,mirada?.espera);
    marcha?.cruzar();
    const saludo = mirada?.recibe?.encuentro;
    const ruta = saludo ? 1 - .66*mirada.recibe.foco : 1;
    const vertical = A.gz * GZ + (A.miraDado?.alto || 0) + (mirada?.alto || 0) + (respiro?.alto || 0) + ruta*(viaje?.alto || 0);
    const lado = (A.miraDado?.lado || 0) + (mirada?.lado || 0) + (respiro?.lado || 0) + ruta*(viaje?.lado || 0);
    const giro = (A.miraDado?.giro || 0) + (mirada?.giro || 0) + (respiro?.giro || 0) + ruta*(viaje?.giro || 0);
    if (HB && HB.parent && (Math.abs(vertical) > .002 || Math.abs(giro) > .002 || Math.abs(lado) > .002)) {
      HB.parent.getWorldQuaternion(GQ).invert(); g.getWorldQuaternion(GQ2);
      GQ.multiply(GQ2);
      gazeBefore.copy(HB.quaternion);
      // Pasar cada eje del peón al padre de la cabeza. El modelo interno
      // no siempre mira al eje Z y una muñeca no debe seguir el giro.
      GA.set(1, 0, 0).applyQuaternion(GQ);
      HB.quaternion.premultiply(GQ2.setFromAxisAngle(GA, -vertical));
      if (giro || lado) {
        GA.set(0, 0, 1).applyQuaternion(GQ);
        HB.quaternion.premultiply(GQ2.setFromAxisAngle(GA, lado));
        GA.set(0, 1, 0).applyQuaternion(GQ);
        HB.quaternion.premultiply(GQ2.setFromAxisAngle(GA, giro));
      }
      HB.quaternion.normalize();
      gazeAfter.copy(HB.quaternion); gazing = true;
    }
    apoyo?.(dt, active);
    if (CA) CA.tick(dt, A.gz < -.5 ? 'sad' : A.gz > .5 ? 'wow' : saludo ? mirada.cara :
      viaje?.cara || mirada?.cara, saludo ? mirada : viaje || mirada, g.userData.consuelo);
    porte?.seguir(dt,pie,mirada);
    if (g.userData.acentoSel && cur === acts.idle) g.userData.acentoSel.apply((now - g.userData.inicioSel) / 1000);
    g.userData.ondularTela?.(dt,spd);
    if (g.userData.post) try { g.userData.post(dt); } catch (e) { } } }; // post: el minijuego ajusta huesos después de la animación (p. ej. brazos que suben la bandera)
  g.userData.pose = (n, f) => { const a = acts[n]; if (!a) return 0; marcha?.undo(); porte?.undo(); apoyo?.(0, active); mixer.stopAllAction(); active.clear(); active.add(a); blend = null; if (gazing && HB.quaternion.equals(gazeAfter)) HB.quaternion.copy(gazeBefore); gazing = false; cur = null; a.reset(); a.setEffectiveTimeScale(1); a.setEffectiveWeight(1); a.play(); mixer.update(a.getClip().duration * f); turn(0, a, true); rest.accion = deAccion.has(a) ? 1 : 0; relax(rest, ranges.get(a), plenos.has(a) ? 1 : 0); return 1; };
  g.userData.has = (n) => !!acts[n];
  // La vitrina puede expresar una reacción sin pedir una pista de brazos.
  g.userData.saludo = (happy) => { if (CA) CA.set(happy ? 'win' : 'smile', 1.4); };
  // para el control de cada quien: qué animación lleva y a qué ritmo; y forzar una animación (en el control se repite la de la pantalla grande)
  g.userData.anim = () => { const n = Object.keys(acts).find(x => acts[x] === cur) || 'idle'; return [n, cur ? +cur.timeScale.toFixed(2) : 1]; };
  if (victorias.size) g.userData.festejo = (variante = 0) => G.FZ_ANIM?.festejo?.(k, variante) || 'orgullo';
  const ajustarGesto = n => victorias.has(acts[n]) && g.userData.festejo() === 'orgullo' ? 'orgullo' : n;
  g.userData.force = (n, ts = 1) => { n = ajustarGesto(n); if (CA) CA.act(victorias.has(acts[n]) ? 'cheer' : n, 2.5); if (!acts[n]) return; go(n, .2, n === 'jump' || n === 'cheer' ? .2 : 0); if (cur) cur.timeScale = ts; until = performance.now() + 864e5; };
  let anterior;
  g.userData.act = (n, secs) => {
    if (K.VOZ) K.VOZ.act(k, n, g);
    if (FACE && n === 'jump') sfx.whoosh();
    if (n === 'bow' && k !== 'samurai' && k !== 'monje' && k !== 'geisha' || n === 'skip') n = 'cheer';
    if (n === 'cheer' && victorias.size) {
      // Alternar con el gesto propio sin encadenar dos poses idénticas.
      const propio = g.userData.festejo();
      const opciones = [propio, propio, g.userData.festejo(1), 'orgullo'];
      if (propio !== 'orgullo' && (secs || 2) >= 1.8) opciones.push('spin');
      const otras = opciones.filter(x => acts[x] && x !== anterior);
      anterior = n = otras.length ? otras[Math.floor(Math.random() * otras.length)] : propio;
    } else if (n === 'cheer' && k === 'inoshishi') n = 'jump';
    n = ajustarGesto(n);
    const gesto = victorias.has(acts[n]);
    const dur = secs || ONCE[n] || 2;
    if (CA) CA.act(gesto ? 'cheer' : n, n === 'jump' ? .6 : dur);
    if (!acts[n]) return;
    // Las mangas largas y la postura recogida del Monje necesitan un
    // poco más de tiempo para abrirse desde su reposo original.
    const entrada = k === 'monje' ? .28 : .22;
    const accion = esAccion(n), desde = n === 'jump' ? (accion ? .07 : .2) : n === 'cheer' ? .2 : n === 'throw' && accion && dur < .7 ? .2 : 0; // lanzamiento rápido: la mano ya va atrás
    if (accion && cur === acts[n]) cur.time = desde; // otro salto u otro golpe seguido: empieza de nuevo
    go(n, gesto ? entrada : accion ? .09 : n === 'jump' || n === 'hurt' ? .13 : .24, desde);
    if (accion) { cur.paused = false; cur.timeScale = Math.min(1.7, Math.max(.8, (acciones[n] - desde) / dur)); }
    if (gesto) cur.timeScale = Math.min(1.65, Math.max(.88, 1.6 * Math.max(1, Math.round(dur / 1.6)) / dur));
    until = performance.now() + 1000 * dur;
  };
  // Puñetazo al dado: quien salta marca el instante exacto del gesto (segundos
  // del clip). Sin argumento lo suelta para que termine y vuelva al reposo.
  g.userData.golpe = (t) => {
    const a = acts.golpe; if (!a || g.userData.flyer) return false;
    if (t == null) { if (cur === a) { a.timeScale = 1; until = performance.now() + 1000 * Math.max(0, a.getClip().duration - a.time); } return true; }
    if (cur !== a) go('golpe', .1);
    a.timeScale = 0; a.time = t; until = performance.now() + 2500; return true;
  };
  // Guardia antes del minijuego: solo quien está quieto y sin nada propio que hacer.
  g.userData.listo = (secs) => {
    const u = g.userData, a = acts.listo;
    if (!a || cur !== acts.idle || u.post || u.ride || u.flyer || performance.now() < until || g.scale.x < .01) return false;
    go('listo', .2, Math.max(0, a.getClip().duration - secs));
    if (CA) CA.set('focus', secs + .3);
    until = performance.now() + 1000 * secs; return true;
  };
  g.userData.puedeRecibir = () => !!atencion && !!HB && cur===acts.idle && idleT>.12 && !g.userData.gaze;
  g.userData.expresionMini = (n, secs) => CA?.set(n, secs);
  g.userData.mood = (n, secs) => { if (K.VOZ) K.VOZ.mood(k, n, g); return CA && CA.set(n, secs); }; /* voz propia del personaje (voces.js) */ // gesto de la cara: happy, win, sad, cry, angry, hurt, dizzy, wow, focus, effort, smile, sleep
  // Es suficiente con observar el cuerpo. Las piezas de la cara ya tienen
  // su propio cálculo de visibilidad según la cámara en onBeforeRender.
  m.traverse(o => { if ((o.isSkinnedMesh || o.isMesh) && !o.userData.cara) o.onBeforeRender = () => { if (!A.seen || !MIX.has(A)) mixOn(A); A.seen = performance.now(); }; });
  go('idle', 0, Math.random() * 3); mixer.update(0); relax(rest, ranges.get(acts.idle)); return g;
};
const act = (o, n, secs) => o && o.userData && o.userData.act && o.userData.act(n, secs);
// girar suave hacia un ángulo (en vez de voltear de golpe): k = qué tan rápido
const turnTo = (o, a, dt, k = 11) => { let d = a - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * (1 - Math.exp(-dt * k)); };
// los personajes no se atraviesan ni se enciman: separación suave en el piso (x, z), sin rebotes ni trabarse.
// list: Object3D o {o|mon|g, r?, v?, fixed?}; opt: {r (radio fijo), R (círculo del área), box [x0,x1,z0,z1], it (vueltas)}
const sepR = (o) => { const u = (o && o.userData) || {}; return Math.max(.3, Math.min(.62, (u.w || (u.h || 1.2) * .8) * .48)); };
const sep = (list, opt = {}) => { const it = []; for (const x of list) { if (!x) continue; const ob = x.isObject3D ? x : (x.o || x.mon || x.g); if (!ob || x.off) continue; it.push({ p: ob.position, r: x.r || opt.r || sepR(ob), v: x.v, fx: !!x.fixed }); }
  for (let n = 0; n < (opt.it || 2); n++) { for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) { const A = it[a], B = it[b]; if (A.fx && B.fx) continue; let dx = B.p.x - A.p.x, dz = B.p.z - A.p.z, d = Math.hypot(dx, dz); const m = A.r + B.r; if (d >= m) continue;
      if (d < 1e-4) { const t = Math.random() * 6.28; dx = Math.cos(t); dz = Math.sin(t); d = 1; } else { dx /= d; dz /= d; } const ov = m - Math.min(d, m), wa = A.fx ? 0 : B.fx ? 1 : .5, wb = 1 - wa;
      A.p.x -= dx * ov * wa; A.p.z -= dz * ov * wa; B.p.x += dx * ov * wb; B.p.z += dz * ov * wb;
      // quitar solo la parte de la velocidad que va hacia el otro (se deslizan de lado, no se pegan)
      if (A.v) { const vn = A.v.x * dx + A.v.z * dz; if (vn > 0) { A.v.x -= dx * vn; A.v.z -= dz * vn; } } if (B.v) { const vn = B.v.x * dx + B.v.z * dz; if (vn < 0) { B.v.x -= dx * vn; B.v.z -= dz * vn; } } }
    for (const A of it) { if (A.fx) continue; if (opt.R) { const l = Math.hypot(A.p.x, A.p.z), M = opt.R - A.r * (opt.inR ? 1 : 0); if (l > M) { A.p.x *= M / l; A.p.z *= M / l; } } if (opt.box) { const [x0, x1, z0, z1] = opt.box; A.p.x = Math.max(x0, Math.min(x1, A.p.x)); A.p.z = Math.max(z0, Math.min(z1, A.p.z)); } } } };
// Solo los modelos sin esqueleto usan el material flexible. Actualizarlo
// al dibujar la primera pieza visible evita recorrer cada árbol y cada hueso
// del tablero antes de que Three vuelva a recorrerlos para dibujar.
const vestirFlexible = (g, pv) => {
  const U = g.userData.soft = K.softBody?.(pv) || null;
  if (!U) return;
  let ultimo;
  const actualizar = (sc) => {
    const t = sc?.userData?.horaFiesta;
    if (t == null || ultimo === t || g.userData.soft !== U) return;
    const dt = ultimo == null || t < ultimo ? 1/60 : Math.min(.25, t-ultimo);
    ultimo = t;
    U.uT.value = t; U.uC.value.setFromMatrixPosition(g.matrixWorld);
    U.uBase.value = U.uC.value.y; U.uH.value = g.userData.h || 1;
    g.userData.hitK = (g.userData.hitK || 0) * Math.pow(.92, dt*60);
    U.uHit.value = g.userData.hitK; U.uAmp.value = g.userData.amp || 1;
    const l = g.userData.lean || 0, x = Math.sin(g.rotation.y), z = Math.cos(g.rotation.y);
    U.uFwd.value.set(x,0,z); U.uSide.value.set(z,0,-x); U.uBend.value.set(-x*l,0,-z*l);
  };
  pv.traverse(o => {
    if (!o.isMesh) return;
    const anterior = o.onBeforeRender;
    o.onBeforeRender = function (r, sc) {
      actualizar(sc);
      anterior.apply(this, arguments);
    };
  });
};
const makeMon = async (c, h) => {
  if (c && c.pj) { const pm = await pjMon(c.pj, h * 1.05); if (pm) { pm.userData.pc = c; S?.st?.primerPlano?.modelo(pm); if (!pm.userData.flyer) G.FZ_LOOK && G.FZ_LOOK.dress(pm, false); if(c.traje) G.FZ_ROPERO?.vestir(pm,c.traje); return pm; } }
  const TH = T(), g = new TH.Group(), A = AR();
  const glb = c && c.pj ? null : K.glbFor ? await K.glbFor(A.img(c)).catch(() => null) : null;
  if (glb) { const m = glb.clone(true); m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.castShadow = true; } });
    const bx = new TH.Box3().setFromObject(m), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct); const k = h / (sz.y || 1);
    m.scale.setScalar(k); m.position.set(-ct.x * k, -bx.min.y * k, -ct.z * k); const pv = new TH.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(m); g.add(pv);
    vestirFlexible(g, pv); g.userData.h = h; g.userData.w = h * Math.max(.6, Math.min(1.3, Math.max(sz.x, sz.z) / (sz.y || 1)));
  } else { const tx = await loadTex(img(c)); const sp = new TH.Sprite(new TH.SpriteMaterial({ map: tx, transparent: true, alphaTest: .05 })); const ar = tx ? tx.image.width / tx.image.height : 1; sp.center.set(.5, .02); sp.scale.set(h * ar, h, 1); g.add(sp); g.userData.h = h; g.userData.w = h * ar; }
  g.userData.pc = c; return g;
};
const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; return t; };
const emojiSprite = (txt, size = 1, bg) => { const t = canvasTex(256, 256, (g, w, h) => { if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); } g.font = `${bg ? 150 : 200}px system-ui, "Apple Color Emoji"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, 128, 140); });
  const s = new (T().Sprite)(new (T().SpriteMaterial)({ map: t, transparent: true, depthWrite: false })); s.scale.set(size, size, 1); return s; };
const skyTex = (top, mid, bot) => canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glowTex = () => canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#fff8'); gr.addColorStop(1, '#fff0'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// ---------- memoria: cada minijuego crea su escena; al salir se libera lo que solo usaba esa escena ----------
// (sin esto, la memoria de gráficas crece con cada minijuego y el iPad/iPhone termina cerrando la app)
const pxRatio = (w, h, B = 3.2e6) => { const d = Math.min(2, devicePixelRatio || 1); return Math.min(d, Math.sqrt(B / Math.max(1, w * h))); }; // tope de píxeles en pantallas grandes
// Un invitado puede compartir la textura de piel y las de los ojos con
// una ficha en juego. No descargar esas texturas al cerrar otra escena.
G._fzRetirarActor = (st,obj) => {
  const propios=resOf(obj,new Set(),true);
  obj.removeFromParent();
  const vivos=new Set();
  if(st && !st.dead) {
    st.keep?.forEach(sc=>resOf(sc,vivos,true));
    if(st.s && !st.keep?.has(st.s))resOf(st.s,vivos,true);
  }
  for(const r of propios)if(!vivos.has(r) && !r.isRenderTargetTexture)r.dispose?.();
};
const texOf = (m, out) => { for (const k in m) { const v = m[k]; if (v && v.isTexture) out.add(v); } if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture) out.add(v); else if (Array.isArray(v)) v.forEach(x => x && x.isTexture && out.add(x)); } };
const resOf = (sc, out, retirada = false) => { if (sc.background && sc.background.isTexture) out.add(sc.background); if (sc.environment && sc.environment.isTexture) out.add(sc.environment);
  sc.traverse(o => { if (o.isInstancedMesh) out.add(o); if (o.geometry && !(retirada && o.isSprite)) out.add(o.geometry);
    if (retirada && o.isSkinnedMesh && o.skeleton?.boneTexture) out.add(o.skeleton.boneTexture);
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { out.add(m); texOf(m, out); }); }); return out; };
// lo que se sube a la tarjeta gráfica mientras corre un minijuego se anota, aunque luego salga de la escena (p. ej. un letrero quitado)
// Un único oyente por escena. Un recurso puede ser compartido entre escenas,
// así que se retira de cada registro al recibir dispose, incluso si ya no es la actual.
const registrarSubida = (grupo, obj, escuchar) => {
  if (grupo.has(obj)) return;
  grupo.add(obj);
  if (!grupo.alLiberar) grupo.alLiberar = function retirar() {
    grupo.delete(this);
    this.removeEventListener('dispose', retirar);
  };
  escuchar.call(obj, 'dispose', grupo.alLiberar);
};
const recogerSubidas = (sc, recursos) => {
  const grupo = sc.userData.kUp;
  if (!grupo) return;
  sc.userData.kUp = null;
  for (const obj of grupo) {
    // Una textura compartida puede permanecer viva en el tablero.
    if (grupo.alLiberar) obj.removeEventListener?.('dispose', grupo.alLiberar);
    recursos.add(obj);
  }
  grupo.clear();
};
let upTrack = null;
{
  const TH = T();
  if (TH && !TH.__kTrack) {
    TH.__kTrack = 1;
    const TP = TH.Texture ? TH.Texture.prototype : TH.CanvasTexture ? Object.getPrototypeOf(TH.CanvasTexture.prototype) : null;
    // Un cartel o un lote de partículas puede desaparecer del árbol antes
    // de salir del minijuego. También hay que recoger su programa y sus
    // búferes de instancia. Limitar el gancho a estas clases de Three.
    const mp = TH.MeshBasicMaterial && Object.getPrototypeOf(TH.MeshBasicMaterial.prototype);
    for (const P of [TP, TH.BufferGeometry?.prototype, mp?.dispose && mp, TH.InstancedMesh?.prototype]) {
      if (!P) continue;
      const base = P.addEventListener;
      P.addEventListener = function (ty, fn) {
        if (ty === 'dispose' && upTrack) registrarSubida(upTrack, this, base);
        return base.call(this, ty, fn);
      };
    }
  }
}
// Las visitas, monedas y decorados temporales del tablero no pasan por
// upTrack. Recoger solo los recursos de las ramas que salen, sin conservar
// el árbol ni recorrer el tablero en cada cuadro. Un dispose explícito los
// saca del lote inmediatamente, incluso durante un cambio de escena.
const vigilarTablero = (st, tablero) => {
  const lote = st.descartes = new Set();
  const candidatos = new Set();
  st.alQuitar = ({child}) => {
    if (st.dead || !child || !child.traverse) return;
    resOf(child,candidatos,true);
    for (const x of candidatos) {
      if (!x?.dispose || !x.addEventListener || x.isRenderTargetTexture ||
          x.isDepthTexture || x === st.glow || x === st.destellos) continue;
      registrarSubida(lote,x,x.addEventListener);
    }
    candidatos.clear();
  };
  tablero.addEventListener('childremoved',st.alQuitar);
};
// Una ficha puede cambiar de padre, compartir material con otra o volver
// al siguiente lanzamiento. Comprobar todas las referencias antes de soltar.
const depurarTablero = (st, tablero, cierre) => {
  const lote = st.descartes;
  if (!lote) return;
  if (cierre) {
    tablero.removeEventListener('childremoved',st.alQuitar);
    st.alQuitar = st.descartes = null;
  }
  if (!lote.size) return;
  const vivos = new Set([st.glow,st.destellos,st.moldeDado?.geo,
    ...st.moldeDado?.mapas || [], ...st.gestosDado?.values() || []]);
  if (!cierre) st.keep.forEach(sc => resOf(sc,vivos,true));
  if (!cierre && !st.keep.has(st.s)) resOf(st.s,vivos,true);
  // Al salir, el barrido general se encargará de evitar duplicados.
  let n = 0;
  for (const x of lote) {
    x.removeEventListener('dispose',lote.alLiberar);
    if (cierre) cierre.add(x);
    else if (!vivos.has(x)) {
      try { x.dispose(); n++; } catch (e) { loopErr(e); }
    }
  }
  lote.clear();
  st.retiradosTablero = (st.retiradosTablero || 0) + n;
};
const freeScene = (st, old) => { if (st.dead || st.keep.has(old) || st.s === old) return; try {
  const keep = new Set(); if (st.glow) keep.add(st.glow); if (st.destellos) keep.add(st.destellos); st.keep.forEach(k => resOf(k, keep));
  // Al volver al tablero ya se recorrieron todos sus materiales en keep.
  if (!st.keep.has(st.s)) resOf(st.s, keep);
  // Retirar vínculos fuertes a personajes de una escena ya desechada.
  // Una figura trasladada al tablero durante la transición sigue viva.
  if(st.lk?.objs)st.lk.objs=st.lk.objs.filter(o=>{
    let raiz=o;while(raiz.parent)raiz=raiz.parent;
    return raiz!==old;
  });
  const mine = resOf(old, new Set()); recogerSubidas(old, mine);
  let n = 0; mine.forEach(x => { if (keep.has(x) || x.isRenderTargetTexture || !x.dispose) return;
    // Los reflejos de metal y laca son cuatro o cinco imágenes pequeñas que comparten todos los minijuegos:
    // convertirlas otra vez en cada entrada detenía el primer cuadro. Se sueltan al cerrar la partida.
    if (x.isTexture && x.mapping === 303) { (st.reflejos ||= new Set()).add(x); return; }
    try { x.dispose(); n++; } catch (_) { } });
  old.traverse(o => { try { if (o.isSkinnedMesh && o.skeleton && o.skeleton.boneTexture) o.skeleton.dispose(); if (o.isLight && o.shadow && o.shadow.map) { o.shadow.dispose(); n++; } } catch (_) { } }); // el mapa de sombras (2048²) pesa mucho
  G._fzFreed = (G._fzFreed || 0) + n; } catch (e) { console.warn('freeScene', e); } };
let loopErrN = 0; const loopErr = (e) => { if (loopErrN++ < 5) { console.error('fiesta loop', e); window.kLogErr && window.kLogErr(e, 'fiesta-loop'); } };

// escena base: cielo, luces, sombras, partículas de confeti
// Cada punto luminoso conserva su color, tamaño y duración. El vértice
// expande el cuadrado en el plano de la cámara, igual que un Sprite de Three.
const materialDestellos = (TH, mapa) => new TH.ShaderMaterial({
  transparent: true, depthWrite: false, blending: TH.AdditiveBlending, fog: true,
  uniforms: {
    brillo: { value: mapa }, vuelo: { value: new TH.Vector3() },
    fogColor: { value: new TH.Color() }, fogNear: { value: 0 }, fogFar: { value: 1 }, fogDensity: { value: 0 }
  },
  vertexShader: `
    uniform vec3 vuelo;
    attribute vec4 tono;
    attribute float ancho;
    varying vec2 coord;
    varying vec4 tinta;
    #include <fog_pars_vertex>
    void main() {
      vec3 desplazamiento = position * vuelo.x;
      desplazamiento.y -= vuelo.y;
      vec4 mvPosition = modelViewMatrix * vec4(desplazamiento, 1.);
      coord = uv;
      tinta = vec4(tono.rgb, clamp(1. - vuelo.z / tono.a, 0., 1.));
      mvPosition.xy += (uv - .5) * ancho * step(.000001, tinta.a);
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    uniform sampler2D brillo;
    varying vec2 coord;
    varying vec4 tinta;
    #include <fog_pars_fragment>
    void main() {
      gl_FragColor = texture2D(brillo, coord) * tinta;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
});

const geoRafaga = (TH, cupo) => {
  const geo = new TH.BufferGeometry(), uv = new Float32Array(cupo * 8), indices = [];
  for (let k = 0; k < cupo; k++) {
    const i = 4 * k;
    indices.push(i, i+1, i+2, i, i+2, i+3);
    uv.set([0,0, 1,0, 1,1, 0,1], 8 * k);
  }
  geo.setIndex(indices);
  geo.setAttribute('position', new TH.Float32BufferAttribute(new Float32Array(cupo * 12), 3));
  geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2));
  geo.setAttribute('ancho', new TH.Float32BufferAttribute(new Float32Array(cupo * 4), 1));
  geo.setAttribute('tono', new TH.Float32BufferAttribute(new Float32Array(cupo * 16), 4));
  geo.userData.cupo = cupo;
  return geo;
};
class Stage {
  constructor(host, rescate = false) {
    this.movil = movilFiesta();
    this.rescate = rescate;
    this.ahorro = rescate;
    this.agrupar = !!T().ShaderMaterial;
    try { if (localStorage.kFzLotes === '0') this.agrupar = false; } catch (_) {}
    const TH = T(); this.host = host; this.dead = false; this.tw = []; this.fx = []; this.upd = [];
    // El pase final ya suaviza contornos. Evitar además cuatro muestras
    // de color y profundidad en cada píxel del lienzo del dispositivo.
    this.r = new TH.WebGLRenderer({ antialias: !this.movil && !rescate }); if (this.r.debug) this.r.debug.checkShaderErrors = false; // leer el informe de cada sombreador detenía el primer cuadro
    this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = TH.PCFShadowMap ?? 1;
    if (TH.ACESFilmicToneMapping) { this.r.toneMapping = TH.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05; }
    host.appendChild(this.r.domElement); this.r.domElement.className = 'fz-cv';
    { const el = this.r.domElement, pts = new Map(); let pd = 0; el.style.touchAction = 'none';
      el.addEventListener('pointerdown', (e) => { if (!this.orbOn) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (_) { } if (pts.size === 2) { const [a, b] = [...pts.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
      el.addEventListener('pointermove', (e) => { if (!this.orbOn || !pts.has(e.pointerId)) return; const p0 = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 1) this.orbit(-(e.clientX - p0[0]) * .008, 1, (e.clientY - p0[1]) * .004); else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) this.orbit(0, pd / d); pd = d; } this.onOrbit && this.onOrbit(); });
      const up = (e) => { pts.delete(e.pointerId); pd = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('wheel', (e) => { if (!this.orbOn) return; e.preventDefault(); this.orbit(0, e.deltaY > 0 ? 1.08 : .93); this.onOrbit && this.onOrbit(); }, { passive: false }); }
    this.cam = new TH.PerspectiveCamera(45, 1, .1, 400); this.t0 = performance.now(); this.camT = new TH.Vector3(); this.camP = new TH.Vector3(0, 14, 16); this.camAt = new TH.Vector3();
    this.resize = this.resize.bind(this); addEventListener('resize', this.resize); this.loop = this.loop.bind(this); this.glow = glowTex();
    // Safari puede ajustar la altura visible después del evento resize.
    if (K.tv?.enabled && window.ResizeObserver) {
      this.tvSize = new ResizeObserver(this.resize);
      this.tvSize.observe(host);
    }
    this.retiros = new Map();
    this.keep = new Set(); this.setScene(this.newScene()); this.keep.add(this.s); this.s.userData.kUp = null; upTrack = null;
    if (this.movil) vigilarTablero(this,this.s);
    this.resize(); requestAnimationFrame(this.loop);
  }
  // Una excursión entre turnos ya trae su propio cielo. No instalar
  // además los fondos, espectadores y partículas de los minijuegos.
  newScene(top = '#5ec8ff', mid = '#bfe9ff', bot = '#fff3d6', decorar = true) { const TH = T(), s = new TH.Scene(); s.background = skyTex(top, mid, bot); s.fog = new TH.Fog(mid, 40, 140);
    s.add(new TH.HemisphereLight(0xe8f6ff, 0x8a6a3a, 1.25)); const sun = new TH.DirectionalLight(0xfff1d6, 2.2); sun.position.set(12, 24, 10); sun.castShadow = true; sun.shadow.mapSize.setScalar(this.rescate || this.ahorro ? 1024 : this.movil ? 1536 : 2048);
    // FX.mood puede tomar el control de s.userData.sun. Guardar la referencia
    // sin prolongar la vida de las escenas ni añadir luces durante la partida.
    (this.soles || (this.soles = new WeakMap())).set(s, sun);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 }); sun.shadow.bias = -.0006; s.add(sun); s.add(sun.target); s.userData.sun = sun; if (arguments.length && decorar && G.FZ_DRESS) G.FZ_DRESS.scene(this, s, [top, mid, bot]); return s; }
  relevarSombra(old, s) {
    // Un tablero y un minijuego nunca se dibujan simultáneamente. Transferir
    // sólo el destino de 2048², no la cámara, la matriz ni el contenido.
    // Three lo limpia y vuelve a pintar con el sol nuevo antes de usarlo.
    if (!old || old === s || !this.soles || !this.r?.shadowMap?.enabled ||
        localStorage.kFzRelevoSombra === '0') return;
    const sale = this.soles.get(old), entra = this.soles.get(s);
    if (!sale || !entra || sale.parent !== old || entra.parent !== s || !entra.castShadow) return;
    const a = sale.shadow, b = entra.shadow, mapa = a.map;
    if (!mapa || b.map || a.mapPass || b.mapPass || !b.autoUpdate ||
        mapa.width !== b.mapSize.x || mapa.height !== b.mapSize.y) return;
    a.map = null;
    b.map = mapa;
    b.needsUpdate = true;
    this.r.shadowMap.needsUpdate = true;
  }
  // Solo al entrar en la ceremonia definitiva. Hasta aquí, cada minijuego
  // necesita poder volver al tablero y reutilizar los retratos.
  escenaFinal(s) {
    const tablero = this.s;
    this.setScene(s);
    if (this.descartes) {
      // Integrar lo retirado en el barrido de la ceremonia, que respeta
      // las texturas que los ganadores llevan a la escena final.
      depurarTablero(this,tablero,tablero.userData.kUp ||= new Set());
    }
    if (this.keep.delete(tablero)) freeScene(this, tablero);
    // Primero desenganchar las texturas compartidas con el tablero.
    this.cerrarRetratos();
  }
  // Sólo el podio opaco permite reutilizar el lienzo sin mostrar el recorte.
  descansoPodio(panel, tablero) {
    if (!this.movil || this.dead || !this.keep.has(tablero) || !panel?.isConnected ||
        this.render2 || this._upd0 || !panel.classList?.contains('fzr-ov')) return;
    const sale = this.s;
    if (sale !== tablero && this.keep.has(sale)) return;
    // El cambio de escena reinicia la cadencia. Medir antes de volver.
    const presion=this.recuperado||this.rendimiento?.pendiente;
    this.panelPodio = panel;
    panel.classList.add('fzr-descanso');
    if (sale !== tablero) this.setScene(tablero);
    this.lk?.reposo?.();
    // A veces el juego ya devolvió el tablero, pero quedan escenas de
    // sus fases anteriores durante 32–400 ms. No solaparlas con el estudio.
    if (this.retiros?.size) {
      for (const [sc,timer] of this.retiros) {
        clearTimeout(timer);
        this.retiros.delete(sc);
        freeScene(this,sc);
      }
      this.r.renderLists?.dispose();
    }
    if (this.descartes?.size) depurarTablero(this,tablero);
    if(presion&&!this.ahorro&&localStorage.kFzMargen!=='0'){
      this.panelPodio=null;
      try{this.aligerar(this.recuperado?'imagen':'ritmo');}
      finally{this.panelPodio=panel;}
    }
  }
  // Comparar sólo vueltas al mismo tablero, nunca un minijuego con otro.
  // Los contadores de Three indican objetos, no bytes libres en iOS.
  // Sólo en una frontera segura. No se destruye la escena ni se cambia
  // la resolución mientras el jugador está controlando un minijuego.
  aligerar(motivo) {
    if(this.dead||this.ahorro||this.render2||this.panelPodio?.isConnected)return false;
    this.ahorro=true;
    this.motivo=motivo;
    this.lk?.reposo?.();
    this.r.renderLists?.dispose();
    this.postal=null;
    this.toma?.soltar?.();this.toma=null;
    if(typeof G!=='undefined')G.FZ_ALBUM?.soltar?.(this);
    this.cerrarRetratos();
    // La sombra se reutiliza al pasar al minijuego. Ajustar los dos
    // destinos a la vez impide volver a reservar 2048² cada ronda.
    const sol=this.soles?.get(this.s);
    if(sol?.shadow?.mapSize?.x>1024){
      sol.shadow.mapSize.setScalar(1024);
      sol.shadow.map?.dispose();sol.shadow.map=null;
      sol.shadow.needsUpdate=true;
    }
    this.resize();
    return true;
  }
  margen(s, fase) {
    if(!this.dead&&typeof G!=='undefined')G.FZ_MANDO?.anotar?.(s,fase==='tablero'?1:fase==='previa'?2:5);
    if (this.dead || !this.movil || !this.r?.info?.memory || s?.test || !s?.round) return;
    try {
      if (localStorage.kFzMargen==='0') return;
      if (this.descartes && fase==='previa' && this.s===s.board && !this.retiros.size && !this.render2)
        depurarTablero(this,s.board);
      const {geometries:g=0,textures:t=0}=this.r.info.memory;
      const actual={r:s.round,fase,g,t,ms:this.rendimiento?.ms||0,px:this.r.domElement.width*this.r.domElement.height};
      const historia=this.muestras ||= [];
      if (historia.at(-1)?.fase===fase && historia.at(-1).r===actual.r) return;
      historia.push(actual);
      if(historia.length>12)historia.shift();
      if(this.s===s.board && !this.retiros.size && !this.render2) {
        // Tras volver de una prueba no esperar hasta otra ronda para
        // responder a una pérdida de contexto o a una caída sostenida.
        if(this.recuperado||this.rendimiento?.pendiente||this.rendimiento?.lentas>=3)
          this.aligerar(this.recuperado?'imagen':'ritmo');
      }
      if (fase==='tablero' && this.s===s.board && !this.retiros.size && !this.render2) {
        const base=this.baseTablero ||= actual;
        // Una sola visita con flores o adornos de temporada no es una fuga.
        const crece=t>base.t+20 || g>base.g+56;
        this.subidas=crece?(this.subidas||0)+1:0;
        this.lentas=this.lk?.bajoPresion?.()?(this.lentas||0)+1:0;
        if(!this.ahorro && (this.subidas>=2 || this.lentas>=3 || this.rescate || this.recuperado)){
          this.aligerar(this.subidas>=2?'recursos':'ritmo');
        }
      }
      // Una entrada local de tamaño fijo, sin texto, identificadores ni perfiles.
      localStorage.kFzMargenUltimo=JSON.stringify({bi:s.bi,ahorro:!!this.ahorro,historia});
    } catch (_) { /* Incluso sin espacio para el diagnóstico se puede jugar. */ }
  }
  cadencia(now) {
    const z=this.rendimiento ||= {ultimo:0,suma:0,n:0,lentas:0,ms:0};
    const dt=now-z.ultimo;z.ultimo=now;
    // Una suspensión, el cambio de escena y las pausas invalidan el lote.
    if(dt<=0||dt>1000||z.escena!==this.s||this.render2||this.panelPodio?.isConnected||
       this.retoFiesta?.isConnected||document.hidden||window.kPause?.paused){
      z.escena=this.s;z.suma=z.n=z.lentas=z.atascos=0;return;
    }
    // Los peores tirones se perdían por completo al descartar dt > 200.
    // Exigir cuatro seguidos en una escena visible, nunca durante una pausa.
    z.atascos=dt>=150?Math.min(4,(z.atascos||0)+1):0;
    if(z.atascos===4)z.pendiente=true;
    z.suma+=Math.min(dt,80);
    if(++z.n<48)return;
    z.ms=Math.round(z.suma/z.n);
    z.lentas=z.ms>=39?Math.min(3,z.lentas+1):0;
    // No perder la petición en el primer cuadro de transición. Hasta
    // entonces se mantienen las dimensiones y los controles de la prueba.
    if(z.lentas>=3&&this.keep&&!this.keep.has(this.s))z.pendiente=true;
    z.suma=z.n=0;
  }
  // Al bloquear el dispositivo Safari puede detener hasta los temporizadores
  // de limpieza. Devolver ahora los destinos que se reconstruyen al dibujar.
  // Conservar el búfer visible y las escenas, incluidos sus recursos en uso.
  segundoPlano() {
    if(this.dead || !this.movil || this.enReposo || this.r.getRenderTarget?.() ||
       this.r.getContext?.()?.isContextLost?.())return;
    this.enReposo=true;
    const intentar=fn=>{try{fn();}catch(e){loopErr(e);}};
    intentar(()=>this.lk?.reposo?.());
    intentar(()=>this.toma?.soltar?.());
    this.toma=this.postal=null;
    intentar(()=>this.r.renderLists?.dispose());
    const escenas=new Set([this.s,...this.keep,...this.retiros.keys()]);
    for(const sc of escenas){
      const sombra=this.soles?.get(sc)?.shadow;
      if(!sombra?.map || !sombra.autoUpdate)continue;
      intentar(()=>{
        sombra.dispose();
        sombra.map=sombra.mapPass=null;
        sombra.needsUpdate=true;
      });
    }
    // Una pausa larga no cuenta como un lote de fotogramas lentos.
    if(this.rendimiento){
      const z=this.rendimiento;
      z.ultimo=z.suma=z.n=z.lentas=z.atascos=0;
    }
  }
  cerrarRetratos() {
    const r = this.podio?.r;
    this.podio = null;
    if (!r || r===this.r) return;
    try { r.dispose(); r.forceContextLoss?.(); } catch (_) {}
    r.domElement.remove();
  }
  setScene(s) {
    if (this.dead) return;
    const old = this.s;
    this.relevarSombra(old,s);
    this.s = s; this.mons = [];
    // Si la transición vuelve a la escena anterior, su temporizador ya
    // no debe retirarla durante la siguiente salida.
    if (this.retiros.has(s)) {
      clearTimeout(this.retiros.get(s));
      this.retiros.delete(s);
    }
    upTrack = this.keep.has(s) ? null : (s.userData.kUp = s.userData.kUp || new Set());
    if (old && old !== s && !this.keep.has(old)) {
      this.retiros.set(old, setTimeout(() => {
        this.retiros.delete(old);
        freeScene(this, old);
      // Al volver del minijuego no retener dos escenas y el estudio del
      // podio a la vez. Dar un cuadro para desmontar el juego que sale.
      }, this.movil && this.keep.has(s) ? 32 : 400));
    }
  }
  resize() {
    if (this.dead) return;
    const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight;
    const ratio = pxRatio(w, h, this.rescate || this.ahorro ? 1.45e6 : this.movil ? 2.45e6 : 3.2e6);
    if (this.viewW === w && this.viewH === h && this.r.getPixelRatio() === ratio) return;
    this.viewW = w; this.viewH = h;
    this.r.setDrawingBufferSize(w, h, ratio);
    this.r.domElement.style.width = '100%'; this.r.domElement.style.height = '100%';
    this.cam.aspect = w / h; this.cam.fov = w / h < .8 ? 60 : 45;
    this.cam.updateProjectionMatrix(); this.portrait = w / h < .8;
  }
  tween(ms, fn, e = ease) { ms *= RIT(); return new Promise(res => this.tw.push({ t0: performance.now(), ms, fn, e, res })); }
  burst(at, color, n = 24, o = {}) {
    if (!(n > 0) || this.dead) return;
    const TH = T();
    n = Math.ceil(n);
    // Conservar la ruta ligera para estelas de uno o dos puntos.
    if (n <= 2 || !this.agrupar) {
      this.burstSimple(at, color, n, o);
      return;
    }
    // Las ráfagas reutilizan su malla de puntos. Antes cada una armaba
    // cinco arreglos y otra geometría justo en el cuadro del golpe.
    const cupo = n <= 16 ? 16 : n <= 32 ? 32 : n <= 64 ? 64 : n;
    const libres = this.rafagas || (this.rafagas = []);
    const lugar = libres.findIndex(g => g.userData.cupo === cupo);
    const geo = lugar >= 0 ? libres.splice(lugar, 1)[0] : geoRafaga(TH, cupo), col = new TH.Color();
    const atr = geo.attributes, pos = atr.position.array, tono = atr.tono.array, ancho = atr.ancho.array;
    const rapidez = o.spd || 5, gravedad = o.g ?? 9;
    let duracion = 0;
    for (let k = 0; k < n; k++) {
      col.set(Array.isArray(color) ? color[k % color.length] : color);
      const x = rnd(-1, 1) * rapidez, y = rnd(.3, 1.4) * (o.up || 1) * rapidez, z = rnd(-1, 1) * rapidez;
      const size = (o.size || .4) * rnd(.6, 1.3), vida = (o.life || 700) * rnd(.7, 1.2);
      duracion = Math.max(duracion, vida);
      for (let j = 4 * k; j < 4 * k + 4; j++) {
        pos[3*j] = x; pos[3*j+1] = y; pos[3*j+2] = z; ancho[j] = size;
        tono[4*j] = col.r; tono[4*j+1] = col.g; tono[4*j+2] = col.b; tono[4*j+3] = vida;
      }
    }
    geo.setDrawRange(0, 6 * n);
    atr.position.needsUpdate = atr.ancho.needsUpdate = atr.tono.needsUpdate = true;
    // Un material para toda la partida. Solo cambian tres valores por ráfaga.
    const mat = this.destellos || (this.destellos = materialDestellos(TH, this.glow));
    const m = new TH.Mesh(geo, mat), vuelo = new TH.Vector3(), t0 = performance.now();
    m.position.copy(at); m.frustumCulled = false;
    m.onBeforeRender = () => {
      mat.uniforms.vuelo.value.copy(vuelo);
      mat.uniformsNeedUpdate = true;
    };
    const escena = this.s;
    escena.add(m);
    this.fx.push({ obj: m, upd: (now, dt) => {
      vuelo.z = now - t0;
      if (vuelo.z >= duracion) {
        // Las de tamaño raro no se guardan. El resto espera a la siguiente.
        if (cupo <= 64 && libres.length < 12) { m.userData.reusa = 1; libres.push(geo); }
        else escena.userData.kUp?.delete(geo);
        return false;
      }
      // Mismo paso que antes, incluida la cámara lenta del final de un juego.
      vuelo.y += gravedad * vuelo.x * dt;
      vuelo.x += dt;
      return true;
    } });
  }
  burstSimple(at, color, n, o) { const TH = T(); for (let k = 0; k < n; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: this.glow, color: Array.isArray(color) ? color[k % color.length] : color, transparent: true, depthWrite: false, blending: TH.AdditiveBlending }));
      const v = new TH.Vector3(rnd(-1, 1), rnd(.3, 1.4) * (o.up || 1), rnd(-1, 1)).multiplyScalar(o.spd || 5), s = (o.size || .4) * rnd(.6, 1.3); sp.scale.set(s, s, 1); sp.position.copy(at); this.s.add(sp);
      const life = (o.life || 700) * rnd(.7, 1.2), t0 = performance.now(); this.fx.push({ obj: sp, upd: (now, dt) => { const k2 = (now - t0) / life; sp.position.addScaledVector(v, dt); v.y -= (o.g == null ? 9 : o.g) * dt; sp.material.opacity = 1 - k2; return k2 < 1; } }); } }
  confetti(at, n = 60) {
    if (!(n > 0)) return;
    n = Math.ceil(n);
    const TH = T(), m = new TH.InstancedMesh(new TH.PlaneGeometry(.18, .3), new TH.MeshBasicMaterial({ side: 2 }), n);
    // Los trozos se alejan del origen. Una sola malla por ráfaga, sin recalcular su esfera cada cuadro.
    m.frustumCulled = false;
    m.position.copy(at);
    // Por trozo, posición XYZ, inclinación XY, velocidad XYZ y giro XY.
    const pose = new TH.Object3D(), p = new Float32Array(n * 10), color = new TH.Color();
    for (let k = 0; k < n; k++) {
      const i = k * 10;
      p[i+5] = rnd(-4, 4); p[i+6] = rnd(5, 10); p[i+7] = rnd(-4, 4);
      p[i+8] = rnd(-8, 8); p[i+9] = rnd(-8, 8);
      m.setColorAt(k, color.set(COLS[k % 4]));
    }
    this.s.add(m);
    const t0 = performance.now();
    this.fx.push({ obj: m, upd: (now, dt) => {
      if (now - t0 >= 2600) return false;
      const drag = Math.pow(.985, dt * 60);
      for (let k = 0; k < n; k++) {
        const i = k * 10;
        p[i] += p[i+5] * dt; p[i+1] += p[i+6] * dt; p[i+2] += p[i+7] * dt;
        p[i+6] -= 9 * dt;
        p[i+5] *= drag; p[i+6] *= drag; p[i+7] *= drag;
        pose.position.fromArray(p, i);
        pose.rotation.set(p[i+3] += p[i+8] * dt, p[i+4] += p[i+9] * dt, 0);
        pose.updateMatrix(); m.setMatrixAt(k, pose.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
      return true;
    } });
  }
  // Una pantalla opaca cubre el tablero (previa del minijuego, cara a cara,
  // equipos o ruleta): el lienzo conserva su última imagen y el aparato
  // atiende antes los botones. Se dibuja mientras la pantalla entra y sale.
  cubierto(now) {
    // En el navegador la colección es viva. El motor de TV mantiene un índice
    // de clases y devuelve una foto fija en getElementsByClassName.
    let capa = this.tapado;
    if (!capa && window.kCapaFiesta) capa = window.kCapaFiesta();
    else if (!capa) {
      const c = this.tapas ||= ['fz-mpov', 'kc-vs', 'fq-ov'].map(n => document.getElementsByClassName(n));
      capa = c[0][0] || c[1][0] || c[2][0];
    }
    if (!capa) { this.tapa = null; return false; }
    if (this.render2 || this.free || this._upd0 || this.filmando || this.postal || !this.keep.has(this.s) || !capa.isConnected || capa.hidden || capa.style.display === 'none' ||
        capa.classList.contains('out') || capa.querySelector('.fz-mp-out') || localStorage.kFzTapado === '0') { this.tapa = null; return false; }
    const cv = this.r.domElement, m = cv.width * 1e5 + cv.height;
    if (this.tapa !== capa) { this.tapa = capa; this.tapaT = now; this.tapaM = m; return false; }
    if (this.tapaM !== m) { this.tapaM = m; return false; } // al girar el aparato el lienzo se vacía
    return now - this.tapaT > 400;
  }
  loop(now) { if (this.dead) return; requestAnimationFrame(this.loop); if(this.movil&&!this.ahorro)this.cadencia(now); const dt = Math.max(0, Math.min(.05, (now - (this.last || now)) / 1000)) * (this.pace || 1) * (this.jugoM ? G.FZ_JUGO.ritmo() : 1); this.last = now; const t = (now - this.t0) / 1000;
    // Las animaciones creadas dentro de un gesto se estrenan en el siguiente
    // cuadro. Reemplazar la cola con filter perdía tanto el gesto como su promesa.
    const hasta = this.tw.length;
    let pendientes = 0;
    for (let i = 0; i < hasta; i++) {
      const w = this.tw[i], k = w.ms > 0 ? Math.max(0, Math.min(1, (now - w.t0) / w.ms)) : 1;
      try { w.fn(w.e(k), k); } catch (e) { loopErr(e); w.res(); continue; }
      if (k >= 1) w.res();
      else this.tw[pendientes++] = w;
    }
    for (let i = hasta; i < this.tw.length; i++) this.tw[pendientes++] = this.tw[i];
    this.tw.length = pendientes;
    // Un panel opaco cubre el tablero (la ruleta): conservar las promesas de
    // arriba y dejar respirar el fondo uno de cada cinco cuadros.
    if (this.tapado && !this.free) {
      if (!this.tapado.isConnected) this.tapado = null;
      else if ((this.turnoTapado = (this.turnoTapado | 0) + 1) % 5) return;
    }
    // Las chispas que nacen en la actualización de otro efecto empiezan
    // en el cuadro siguiente. filter perdía esas altas y dejaba objetos sin retirar.
    const limite = this.fx.length;
    let activos = 0;
    for (let i = 0; i < limite; i++) {
      const f = this.fx[i];
      try { if (f.upd(now, dt)) { this.fx[activos++] = f; continue; } } catch (e) { loopErr(e); }
      // El efecto puede haber terminado mientras se mostraba otra escena.
      const obj = f.obj;
      if (obj.parent) obj.parent.remove(obj);
      if (obj.isInstancedMesh) obj.dispose();
      // Three comparte la geometría entre todos los sprites.
      if (!obj.isSprite && obj.geometry && !obj.userData.reusa) obj.geometry.dispose();
      if (obj.material && obj.material !== this.destellos) obj.material.dispose();
    }
    for (let i = limite; i < this.fx.length; i++) this.fx[activos++] = this.fx[i];
    this.fx.length = activos;
    for (const f of this.upd.slice()) { try { f(t, dt); } catch (e) { loopErr(e); f._bad = (f._bad || 0) + 1; if (f._bad > 30) { const j = this.upd.indexOf(f); if (j >= 0) this.upd.splice(j, 1); } } }
    // Mantener reloj, mezclador y transiciones, sin dibujar el fondo oculto.
    if (!this.free && this.viajeActivo?.isConnected) { try { mixStep(now); } catch (e) { loopErr(e); } return; }
    if (this.panelPodio) {
      if (this.panelPodio.isConnected) {
        try { mixStep(now); } catch (e) { loopErr(e); }
        return;
      }
      this.panelPodio = null;
    }
    this.s.userData.horaFiesta = t;
    if (this.free) { this.free(); this.cam.position.copy(this.camP); this.cam.lookAt(this.camAt); this._cp = null; } else this.camStep(dt); /* this.free: mapa libre con el control (fiesta-mando.js) */ if (this.post && !this.render2 && !this.free) this.post(dt); // p. ej. que quepan todos los jugadores (fiesta-vista.js)
    if (this.cubierto(now)) { try { mixStep(now); } catch (e) { loopErr(e); } return; }
    this.despejarCiudad?.();
    this.proyectarCruce?.();
    if (this.s.userData.sun) sunFollow(this.s.userData.sun, this.camAt);
    if (this.lk) this.lk.frame(dt, t);
    try { mixStep(now); } catch (e) { loopErr(e); } // personajes animados justo antes de dibujar
    // Las dos mitades del reto ya cubren el tablero. La simulación y el
    // mezclador siguen activos para que los retratos usen la misma postura.
    if (!this.render2 && this.retoFiesta?.isConnected) { this.toma?.cuadro(now); return; }
    if (this.neo?.cuadro(now)) { this.filmando?.(now); this.postal?.(now); return; }
    try { if (this.render2) this.render2(this.r); else if (!(this.lk && !this.noLk && this.lk.render(this.r, this.s, this.cam))) { if (G.FZ_ESTRENO(this.r, this.s, this.cam)) return; this.r.render(this.s, this.cam); }
      if (estrenadas.get(this.s)?.fin) return; // aún no hay imagen nueva que guardar
      this.toma?.cuadro(now); this.filmando?.(now); this.postal?.(now); }
    catch (e) { loopErr(e); if (this.lk && !this.noLk) this.noLk = true; else if (this.render2) { this.render2 = null; this.r.shadowMap.autoUpdate = true; this.r.setScissorTest(false); } } } // una vista dividida que falla no deja el tablero recortado ni sin sombras
  // Cámara del tablero (Mario 2026-12-20: «movimientos de cámara fluidos»): sigue con resorte suave que no depende de los cuadros por segundo,
  // la mirada también se desliza (antes saltaba de golpe) y en los viajes largos sube en arco para no atravesar techos ni personajes.
  // Si alguien pone la cámara a mano (cinemáticas, minijuegos), se respeta tal cual, como antes.
  camStep(dt) { const TH = T(), P = this.camP, A = this.camAt; if (!this._la) { this._la = A.clone(); this._lift = 0; }
    const ext = this._cp && P.distanceToSquared(this._cp) > 1e-8, calm = !ext && this.calm && this.calm() && localStorage.kFzCam !== '0';
    if (calm && this._last?.urbana && !this.orb?.yaw && (!this.orb || (this.orb.zoom===1 && this.orb.tilt===1))) {
      // Misma respuesta para el ojo y el centro óptico. La cámara se desliza
      // sin girar al correr de derecha a izquierda o alejarse para elegir.
      const k=1-Math.exp(-dt*(this.proyectarCruce?5.6:6.5));
      P.lerp(this.camT,k); this._la.lerp(A,k); this._lift*=1-k;
    }
    else if (!calm) { P.lerp(this.camT, .06); this._la.copy(A); this._lift *= .8; }
    else { const rem = P.distanceTo(this.camT); P.lerp(this.camT, 1 - Math.exp(-dt * 3.7));
      const lt = rem > 4 ? Math.min((rem - 4) * .3, 8) : 0; this._lift += (lt - this._lift) * (1 - Math.exp(-dt * (lt > this._lift ? 3 : 1.6)));
      if (this._la.distanceToSquared(A) > 900) this._la.copy(A); else this._la.lerp(A, 1 - Math.exp(-dt * 6.5)); }
    (this._cp || (this._cp = new TH.Vector3())).copy(P); this.cam.position.copy(P); this.cam.position.y += this._lift; this.cam.lookAt(this._la); }
  rumboLago() { return this.orbOn && this.espejoDe===this.s && this.s ? Math.PI : 0; }
  look(at, dist = 12, h = 10, side = 0, ruta = false, toma = null) { this.camAt.lerp(at, 1); const o = this.orb && this.orbOn ? this.orb : null, z = o ? o.zoom : 1, y = (o ? o.yaw : 0) + this.rumboLago(), dd = dist * (this.portrait ? 1.3 : 1) * z, hh = h * (this.portrait ? 1.25 : 1) * z * (o ? o.tilt : 1);
    this.camT.set(at.x + side * Math.cos(y) + Math.sin(y) * dd, at.y + hh, at.z + Math.cos(y) * dd - side * Math.sin(y)); this._last = toma || [at.clone(), dist, h, side, ruta];
    if (ruta && this.calm && this.calm() && localStorage.kFzCam !== '0') this.despejarRuta();
  }
  despejarRuta() {
    const a = this.camAt, c = this.camT;
    // En el zoom más próximo dejar espacio sobre la cabeza, bajo las tarjetas.
    // Mantener el ángulo elegido y la distancia habitual cuando ya hay margen.
    // El saludo ya reserva los márgenes de los rostros al calcular el plano.
    // En marcha y al tomar el control se conserva el límite de la ruta.
    const ficha = this._last?.[4]?.fichas && !(this.orb && (this.orb.yaw || this.orb.zoom !== 1 || this.orb.tilt !== 1));
    const largo = c.distanceTo(a), minimo = ficha ? 0 : this.portrait ? 5.3 : 6.8;
    if (largo < minimo && largo > .01) c.sub(a).multiplyScalar(minimo / largo).add(a);
    const suelo = S?.scn?.ground || S?.groundAt;
    if (!suelo || !Number.isFinite(c.y)) return;
    // Las decoraciones ya se apartan. En una ladera subir el destino de la
    // cámara (no el jugador) y dejar que camStep suavice la subida y la salida.
    // Reutilizar el sondeo mientras la línea de visión apenas se desplaza.
    const ant = this._relieve;
    if (ant && ant.suelo === suelo && ant.a.distanceToSquared(a) < .04 && ant.c.distanceToSquared(c) < .04) {
      c.lerp(a, ant.retraer); c.y += ant.subida;
      return;
    }
    const dx = c.x - a.x, dz = c.z - a.z;
    const alcance = Math.hypot(dx, dz);
    const n = Math.max(8, Math.min(18, Math.ceil(alcance / .65)));
    let alto = c.y;
    for (let i = 1; i <= n; i++) {
      const k = i / n, y = suelo(a.x + dx * k, a.z + dz * k);
      // Reservar margen para las casillas y barandillas sobre la ladera.
      const margen = Math.min(1.1, .36 * alcance * k);
      if (Number.isFinite(y)) alto = Math.max(alto, a.y + (y + margen - a.y) / k);
    }
    const mem = this._relieve || (this._relieve = { a: a.clone(), c: c.clone() });
    mem.a.copy(a); mem.c.copy(c); mem.suelo = suelo;
    // En una pared muy empinada acercar el eje al jugador para no
    // alejarlo de la pantalla al intentar rebasar la cima.
    mem.retraer = alto > c.y + 7 ? 1 - (c.y + 7 - a.y) / (alto - a.y) : 0;
    const destino = Math.min(c.y + 7, alto);
    c.lerp(a, mem.retraer);
    mem.subida = destino - c.y;
    c.y += mem.subida;
  }
  orbit(dx, dz, dt = 0) { const o = this.orb = this.orb || { yaw: 0, zoom: 1, tilt: 1 }; o.yaw += dx; o.zoom = Math.max(.5, Math.min(1.8, o.zoom * dz)); o.tilt = Math.max(.45, Math.min(1.6, o.tilt + dt)); if (this._last) this.look(...this._last); }
  dispose() {
    if (this.dead) return;
    this.neo?.cerrar();
    this.finEstaciones?.();
    this.finZona?.();
    this.finCielo?.();
    this.finTravesia?.();
    this.finFeria?.();
    G.FZ_PIGMENTO?.soltar?.(this);
    this.finCuento?.();
    this.finGoshuin?.();
    this.rostrosMesa?.soltar();
    this.replegarLago?.();
    this.finLago?.();
    this.dead = true;
    upTrack = null;
    removeEventListener('resize', this.resize);
    this.panelPodio = null;
    this.tvSize?.disconnect();
    this.toma?.soltar(); this.toma=null; G.FZ_ALBUM?.soltar?.(this);
    this.lk?.dispose();
    // Las fichas y sus mapas pueden sobrevivir en la caché del personaje.
    // Desvincular ambos contextos mientras sus callbacks de Three siguen activos.
    const recursos = new Set([this.glow, ...this.gestosDado?.values() || []]);
    if (this.destellos) recursos.add(this.destellos);
    for (const t of this.reflejos || []) recursos.add(t);
    if (this.descartes) depurarTablero(this,this.keep.values().next().value,recursos);
    this.gestosDado?.clear();
    // Incluir las caras aunque se cierre entre tiradas. El Set cubre también
    // el cierre en mitad de un lanzamiento con varios dados en pantalla.
    if (this.moldeDado) {
      recursos.add(this.moldeDado.geo);
      for (const mapa of this.moldeDado.mapas) recursos.add(mapa);
      this.moldeDado = null;
    }
    // Al salir durante un fundido, freeScene ya no se ejecutará. Recoger
    // aquí también lo subido a WebGL y eliminado del árbol (carteles,
    // explosiones, etc.). El Set evita destruir dos veces una ficha común.
    const escenas = new Set([...this.keep, this.s, ...this.retiros.keys()]);
    for (const timer of this.retiros.values()) clearTimeout(timer);
    this.retiros.clear();
    for (const sc of escenas) {
      recogerSubidas(sc, recursos);
      resOf(sc, recursos);
      sc.traverse(o => {
        if (o.isSkinnedMesh && o.skeleton?.boneTexture) recursos.add(o.skeleton);
        if (o.isLight && o.shadow?.map) recursos.add(o.shadow);
        if (o.isInstancedMesh) recursos.add(o);
      });
    }
    for (const obj of recursos) {
      if (!obj || obj.isRenderTargetTexture) continue;
      try { obj.dispose?.(); } catch (e) { loopErr(e); }
    }
    this.cerrarRetratos();
    try { this.r.dispose(); this.r.forceContextLoss?.(); } catch (_) {}
    this.r.domElement.width=this.r.domElement.height=1;
    this.r.domElement.remove();
    limpiarMapas();
  }
}

// ---------- tablero (grafo con cruces, atajos y templo) ----------
const SELLO = 20; // fichas que cuesta el sello del templo
const sello = i => {
  if(!S)return SELLO;
  const base=G.FZ_ECONOMIA.precio(S);
  return base-((i!=null&&!feedB()&&G.FZ_CUENTOS?.bono?.(S,i,'sello',base))?1:0);
};
// El plano pregunta al mismo cálculo que el templo. Los sellos especiales
// y las reservas generales mantienen su importe cuando no se indica plaza.
G.FZ_PRECIO_SELLO = (s,i) => s === S ? sello(i) : null;
// tablero donde el sello se gana llevando comida a los venados (Nara): el «precio» es lo que cuestan las galletas
const feedB = () => !!(S && G.FZ_BOARDS[S.bi] && G.FZ_BOARDS[S.bi].feed && G.FZ_NARA);
const canSeal = (i) => feedB() ? !!S.pl[i].senbei : S.pl[i].f >= sello(i);
const mecA = () => ({ S, banner, hopTo, teleport, walk, addF, flowF, focus, placeAll, act, sleep, ask, human, hud, sfx, tileY, host, shrineStop, cloudOn, cloudOff, cpuLv, esc, itemFx, float, stepFx, jingle });
const naA = () => ({ S, banner, ask, human, addF, hud, act, sleep, ovl, esc, tone, hopTo, placeAll, tileY, focus, sfx, crunch: () => { fxNoise(0, .09, .35, 1800); tone(1400, 0, .05, 'square', .03); } });
const KC = { solo: 0x3a2a86, senbei: 0xc98a4a, vs: 0xe0325a, flip: 0x7c4dff, prz: 0xffb31a, blue: 0x3d8bff, red: 0xff4d6d, evt: 0x3cc47c, start: 0xffffff, shop: 0xffb000, item: 0xb36bff, jct: 0x3d8bff, rev: 0x22c3c9, fox: 0xff7a1a, shrine: 0xffd45a, bev: 0xffb21a };
const KI = { senbei: '鹿', vs: 'VS', flip: '🔄', prz: '🏆', blue: '＋', red: '－', evt: '❓', start: '🏁', shop: '🏪', item: '🎁', jct: '＋', rev: '🌀', fox: '🦊', shrine: '⛩️', bev: '⭐' };
const buildBoard = (st, S) => {
  const TH = T(), s = st.s, B = G.FZ_BOARDS[S.bi], L = G.FZ_LAYOUT[S.bi](); S.nodes = L.N; S.shrineAt = L.shrine; S.startAt = L.start; specialTiles();
  s.background = skyTex(...B.sky); s.fog.color.set(B.sky[1]);
  const XS = G.FZ_SCENE && G.FZ_SCENE[B.id]; // escena propia del tablero (fiesta-scene*.js): suelo, agua, alturas y camino con material
  if (XS && XS.ground) XS.ground(st, S, B); else {
  const sea = new TH.Mesh(new TH.CircleGeometry(160, 64), new TH.MeshStandardMaterial({ color: 0x2fb6e6, roughness: .2, metalness: .15 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.9; sea.receiveShadow = true; s.add(sea);
  const sand = new TH.Mesh(new TH.CylinderGeometry(25, 26.5, 1.2, 72), new TH.MeshStandardMaterial({ color: 0xf2d79a, roughness: .9 })); sand.scale.z = .82; sand.position.y = -.65; sand.receiveShadow = true; s.add(sand);
  const grass = new TH.Mesh(new TH.CylinderGeometry(23.5, 24, .5, 72), new TH.MeshStandardMaterial({ color: B.ground, roughness: .85 })); grass.scale.z = .8; grass.position.y = -.25; grass.receiveShadow = true; s.add(grass);
  if (B.tide) { const bay = new TH.Mesh(new TH.CircleGeometry(9, 40), new TH.MeshStandardMaterial({ color: 0x2fa6d6, roughness: .15, metalness: .2 })); bay.rotation.x = -Math.PI / 2; bay.position.set(-6, .02, -4); bay.scale.y = .9; s.add(bay); S.bay = bay; }
  const waves = []; for (let k = 0; k < 3; k++) { const w = new TH.Mesh(new TH.RingGeometry(26.6 + k * 1.5, 27.1 + k * 1.5, 72), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); w.rotation.x = -Math.PI / 2; w.scale.y = .82; w.position.y = -.85; s.add(w); waves.push(w); }
  st.upd.push((t) => waves.forEach((w, k) => { const q = (t * .25 + k / 3) % 1; w.scale.set(1 + q * .1, (1 + q * .1) * .82, 1); w.material.opacity = .5 * (1 - q); }));
  const pathM = new TH.MeshStandardMaterial({ color: 0xfff3dc, roughness: .8 });
  S.nodes.forEach((a) => a.nx.forEach((bi) => { const b = S.nodes[bi]; const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(d / 1.1) - 1); for (let k = 1; k <= n; k++) { const t = k / (n + 1); const m = new TH.Mesh(new TH.CylinderGeometry(.2, .23, .12, 10), pathM); m.position.set(a.x + (b.x - a.x) * t, -.02 + ((a.y || 0) + ((b.y || 0) - (a.y || 0)) * t), a.z + (b.z - a.z) * t); m.receiveShadow = true; s.add(m); } }));
  }
  const stoneM = new TH.MeshStandardMaterial({ color: 0x9c978c, roughness: .9 });
  S.tiles = S.nodes.map((n, i) => { const g = new TH.Group(); g.position.set(n.x, n.y || 0, n.z); if ((n.y || 0) > .3 && !n.gnd) { const pil = new TH.Mesh(new TH.CylinderGeometry(.9, 1.1, n.y, 10), stoneM); pil.position.set(n.x, n.y / 2 - .1, n.z); pil.castShadow = pil.receiveShadow = true; s.add(pil); } const big = n.k === 'shrine' ? 1.5 : 1;
    const base = new TH.Mesh(new TH.CylinderGeometry(1.05 * big, 1.15 * big, .35, 32), new TH.MeshStandardMaterial({ color: n.sea ? 0x8f949a : 0xffffff, roughness: .5 })); base.position.y = .05; base.castShadow = base.receiveShadow = true; g.add(base);
    const top = new TH.Mesh(new TH.CylinderGeometry(.9 * big, .9 * big, .08, 32), new TH.MeshStandardMaterial({ color: n.exclusiva ? KC.solo : KC[n.k], roughness: .35, emissive: n.exclusiva ? KC.solo : KC[n.k], emissiveIntensity: n.k === 'shrine' ? .6 : .15 })); top.position.y = .26; top.receiveShadow = true; g.add(top);
    const ic = emojiSprite(n.ico || KI[n.k], .9); const icm = new TH.Mesh(new TH.PlaneGeometry(.9 * big, .9 * big), new TH.MeshBasicMaterial({ map: ic.material.map, transparent: true, depthWrite: false })); icm.rotation.x = -Math.PI / 2; icm.position.y = .31; g.add(icm);
    if (!n.hub && (n.k === 'jct' || n.nx.length > 1)) n.nx.forEach((b) => { const m = S.nodes[b]; const ar = new TH.Mesh(new TH.ConeGeometry(.22, .5, 3), new TH.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .3 })); const a = Math.atan2(m.x - n.x, m.z - n.z); ar.rotation.set(Math.PI / 2, 0, 0); const hold = new TH.Group(); hold.add(ar); hold.rotation.y = a; hold.position.set(Math.sin(a) * 1.15, .35, Math.cos(a) * 1.15); g.add(hold); });
    if (n.cost) { if (G.FZ_PEAJE) { const pv = S.nodes.find(m => m.nx.includes(i)) || n, nx0 = S.nodes[n.nx[0]] || n, gt = G.FZ_PEAJE(n.cost); gt.rotation.y = Math.atan2(nx0.x - pv.x, nx0.z - pv.z); gt.position.y = .05; g.add(gt); } else { const tag = emojiSprite('🚧', .9); tag.position.set(0, 1.2, 0); g.add(tag); } }
    if (n.k === 'shrine') { const lg = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd45a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); lg.scale.set(5, 5, 1); lg.position.y = .6; g.add(lg); st.upd.push((t) => { lg.material.opacity = .6 + Math.sin(t * 3) * .3; }); }
    s.add(g); return { g, top, k: n.k, icono:icm }; });
  G.FZ_DECOR(S.bi, st, S); G.FZ_PETALS && G.FZ_PETALS(st, B);
  // El cielo de FX ya lleva nubes. Reservar las esferas para la ruta clásica.
  if (!s.userData.boardSky) {
    const cloudM = new TH.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .95 });
    for (let k = 0; k < 7; k++) { const g = new TH.Group(); for (let j = 0; j < 4; j++) { const b = new TH.Mesh(new TH.SphereGeometry(rnd(1.2, 2), 12, 10), cloudM); b.position.set(j * 1.6 - 2.4, rnd(-.3, .3), rnd(-.5, .5)); g.add(b); } g.position.set(rnd(-50, 50), rnd(16, 24), rnd(-60, -25)); s.add(g); const v = rnd(.3, .8); st.upd.push((t, dt) => { g.position.x += v * dt; if (g.position.x > 60) g.position.x = -60; }); }
  }
  S.pts = S.nodes.map(n => new TH.Vector3(n.x, n.y || 0, n.z));
};
// El reparto de cada tablero está en fiesta-trazado.js. Este es el de las partidas guardadas antes:
// 2 casillas VS en cada mapa, 2 de premio, y 2 de reversa en algunos mapas (repartidas por el camino)
const specialTiles = () => { if (!G.FZ_TRAZADO?.aplicar(S)) repartoAnterior();
  const N = S.nodes; S.prv = N.map(() => []); N.forEach((n, k) => n.nx.forEach(b => S.prv[b].push(k))); };
const repartoAnterior = () => { const N = S.nodes, sh = S.shrineAt, st0 = S.startAt; const loop = []; let a = st0, guard = 0; do { loop.push(a); a = N[a].nx[0]; } while (a !== st0 && a != null && guard++ < 400);
  const cand = loop.filter(k => N[k].k === 'blue' && distTo(k, sh) > 1 && distTo(sh, k) > 1 && k !== st0 && distTo(st0, k) > 1);
  const want = ['vs', 'prz', 'vs', 'prz'].concat([1, 3, 4, 5].includes(S.bi) ? ['flip', 'flip'] : []); const step = cand.length / want.length;
  want.forEach((k, j) => { const c = cand[Math.floor(j * step + step / 2)]; if (c != null) N[c].k = k; }); };
const nexts = (at) => {
  const luz = S.nodes[at].hub && G.FZ_SEMAFORO?.fase(S);
  return luz ? [luz.verde] : S.rev ? S.prv[at] : S.nodes[at].nx;
};
const distTo = (from, to) => { const q = [[from, 0]], seen = new Set([from]); while (q.length) { const [a, d] = q.shift(); if (a === to) return d; S.nodes[a].nx.forEach(b => { if (!seen.has(b)) { seen.add(b); q.push([b, d + 1]); } }); } return 99; };

// ---------- estado y flujo ----------
let S = null;
const hudMark = {
  seal: '<rect x="2" y="2" width="24" height="24" rx="6" fill="#b42738"/><rect x="4" y="4" width="20" height="20" rx="4" fill="#df4143" stroke="#ff9380"/><path d="M6 8Q14 10 22 8M8 13H20M10 9 9 20M18 9 19 20M14 9V13" stroke="#fff8d8" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
  coin: '<circle cx="14" cy="15" r="12" fill="#aa5616"/><circle cx="14" cy="13" r="11" fill="#ffc12e" stroke="#a9570b" stroke-width="1.5"/><path d="M5 13A9 9 0 0 1 14 4" stroke="#fffab2" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M14 7 20 13 14 19 8 13Z" fill="#fff098" stroke="#bd690e" stroke-width="2"/>',
  spark: '<path d="M12 3Q14 12 22 14Q14 16 12 25Q10 16 2 14Q10 12 12 3ZM22 2V9M18.5 5.5H25.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  music: '<path d="M11 20V7L23 4V17M11 11 23 8" fill="none" stroke="currentColor" stroke-width="2.6"/><g fill="currentColor"><ellipse cx="8" cy="20" rx="4.3" ry="3.6"/><ellipse cx="20" cy="17" rx="4.3" ry="3.6"/></g>'
};
const hudIcon = key => `<svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">${hudMark[key]}</svg>`;
// Conservar los elementos que reciben las monedas durante un pago. Agrupar sus incrementos.
const hudValue = (el, n) => {
  const prev = el.textContent; if (prev === String(n)) return;
  el.textContent = n; if (!prev) return;
  const field = el.parentElement, change = n - Number(prev);
  const carry = Number(field.dataset.delta) || 0;
  const delta = Math.sign(change) === Math.sign(carry) ? change + carry : change;
  field.dataset.delta = delta;
  field.querySelector('strong').textContent = (delta > 0 ? '+' : '−') + Math.abs(delta);
  clearTimeout(field._clear);
  field._clear = setTimeout(() => { delete field.dataset.delta; }, 1350);
};
const hud = () => {
  const box = $('#fzhud'); if (!box || !S) return;
  const seats = S.pl.map((p, i) => i), order = S.ord?.length === seats.length ? S.ord : seats;
  const turn = order.indexOf(S.cur), next = order[turn + 1] ?? (S.round < S.rounds ? order[0] : -1);
  if (box._players !== S.pl || box.children.length !== seats.length) {
    box._players = S.pl;
    box.innerHTML = S.pl.map((p, i) => `<div class="fz-pc" style="--c:${COLS[i]}">
      <img src="${esc(img(p.c))}" alt=""><em class="fz-place"></em>
      <div><b><span class="fz-hud-name">${esc(p.name)}</span><span class="fz-now"></span></b>
      <span class="fz-st">
        <span class="fz-stat seal">${hudIcon('seal')}<small>Sellos</small><strong></strong><u></u></span>
        <span class="fz-stat coins">${hudIcon('coin')}<small>Fichas</small><strong></strong><u id="fzc${i}"></u></span>
      </span><i class="fz-bag"></i></div></div>`).join('');
    G.FZ_ROSTROS_MESA?.(S,box);
  }
  S.pl.forEach((p, i) => {
    const card = box.children[i], bag = $('.fz-bag', card);
    const rank = 1 + S.pl.filter(q => q.lan > p.lan || (q.lan === p.lan && q.f > p.f)).length;
    card.classList.toggle('on', i === S.cur);
    const turno = $('.fz-now', card), cielo = G.FZ_SORA?.posicion(S,i) ?? -1;
    const aviso = i === S.cur ? 'Juega' : i === next ? 'Sigue' : '';
    turno.textContent = cielo<0 ? aviso : cielo+'/'+G.FZ_SORA.total;
    if(G.FZ_MIYAJIMA?.activo?.(S,i)){
      turno.textContent='Isla '+S.mec.isla[i].fase+'/3';
      turno.setAttribute('aria-label',aviso+' en Miyajima');
    }else if(cielo>=0)turno.setAttribute('aria-label',aviso+' en las nubes, losa '+cielo+' de '+G.FZ_SORA.total);
    else turno.removeAttribute('aria-label');
    const medal = $('.fz-place', card);
    medal.textContent = rank + '.º'; medal.setAttribute('aria-label', 'Puesto ' + rank);
    hudValue($('.seal u', card), p.lan); hudValue($('.coins u', card), p.f);
    // También cambian los premios sin hueco de inventario. Reutilizar el
    // mismo dibujo mientras dure el premio, incluso al actualizar fichas.
    const feria=G.FZ_FERIA?.insignia(S,p)||'';
    const tinta=p.tintaEscudo?'Protección ante una roja':p.tintaPaso?'Pincel · +'+p.tintaPaso+' al dado normal':'';
    const giro=p.giroUna||S.giroActual===i;
    const key = giro+'/'+feria+'/'+tinta+'/'+p.items.join(',') + '/' + !!p.abrigoRuta + '/' + !!p.impulsoRuta + '/' + (p.maneki || 0) + (p.escudoFarol ? '/farol' : '') + '/' + !!p.senbei + '/' + (S.mec?.visitas?.[i] || '');
    if (bag.dataset.items !== key) {
      bag.dataset.items = key;
      bag.innerHTML = (giro?'<s class="fz-don" title="Reversa de un turno">'+G.FZ_ICO('giroUno')+'</s>':'')+[0, 1, 2].map(k => `<s>${p.items[k] ? G.FZ_ICO(p.items[k]) : ''}</s>`).join('') +
        (p.senbei ? '<s><img class="fz-ii" src="img/fiesta/items/senbei.webp" alt="Galleta" draggable="false"></s>' : '') +
        feria + (tinta?'<s class="fz-don" title="'+esc(tinta)+'"><svg viewBox="0 0 32 32"><path fill="#fff3bd" d="M8 19L23 3Q29 -1 30 5L15 23Z"/><path fill="#4ae9da" d="M7 19Q13 17 15 24Q13 32 1 30Q5 27 7 19"/></svg></s>':'') +
        (G.FZ_SENDAS?.ficha(p) || '') +
        (G.FZ_DESPERTAR?.ficha?.(S,i) || '') +
        (p.escudoFarol ? '<s class="fz-don" title="'+(p.escudoFarol==='shishi'?'Amparo contra un remolino':'Amparo contra una roja o el zorro')+'"><svg viewBox="0 0 32 32"><path fill="#ffd95e" d="M8 4h16v4H8zM8 24h16v4H8zM7 9h18q7 7 0 14H7Q0 16 7 9"/><path fill="#be3e39" d="M13 10h6v12h-6z"/></svg></s>' : '');
    }
  });
  const r = $('#fzround');
  if (r) r.innerHTML = S.test ? `Prueba · ${esc((testM(S.test) || {}).n || '')}` :
    `<span>${esc(G.FZ_BOARDS[S.bi].n)} · </span>${S.rev ? 'Reversa · ' : ''}Ronda ${Math.min(S.round, S.rounds)}/${S.rounds}`;
  if (r && S.st.neo && G.FZ_PIXEL?.activo(S)) r.innerHTML = G.FZ_PIXEL.marca(S);
  if (r) {
    const lago=G.FZ_PASAJES?.espejo?.(S);
    if (lago) {
      r.dataset.lago=String(lago);
      r.textContent=(S.rev?'Rev · ':'')+'R'+S.round+'/'+S.rounds+' · ×2 ('+lago+')';
      r.title='Lago espejo · Dados y casillas azules y rojas al doble · '+(lago===1?'Última ronda':lago+' rondas, incluida esta');
      r.setAttribute('aria-label',r.title);
    } else if (r.dataset.lago) {
      delete r.dataset.lago;r.removeAttribute('title');r.removeAttribute('aria-label');
    }
  }
  G.FZ_NET && G.FZ_NET.hud(S);
};
// Mario (2026-12-17): «¡TERMINÓ!» se cortaba en el iPad («TERMI»). Las letras grandes se achican hasta caber en cualquier pantalla
const fitBig = (b) => { const ov = b.parentNode; if (!ov) return; const W = ov.clientWidth * .92, H = ov.clientHeight * .4; b.querySelectorAll('.big').forEach(e => { e.style.fontSize = ''; const f = parseFloat(getComputedStyle(e).fontSize) || 110, w = e.scrollWidth, h = e.scrollHeight; const k = Math.min(1, w ? W / w : 1, h ? H / h : 1); if (k < 1) e.style.fontSize = Math.floor(f * k) + 'px'; }); };
const banner = async (html, ms = 1500, cls = '') => { const KC = window.KCINE && !window.KCINE.off() ? window.KCINE : null; if (KC && !G.FZ_CURM && !cls) { const ev = KC.event(html, ms); if (ev) { G.FZ_NET && G.FZ_NET.msg(KC.clean(html)); return ev; } } const CQ = G.FZ_CUADRO && G.FZ_CUADRO.on; if (KC && !CQ) html = KC.clean(html); G.FZ_NET && G.FZ_NET.msg(KC ? KC.clean(html) : html); $$('#fzov .fz-ban.turno').forEach(e => e.remove()); /* el aviso de turno de la compu puede seguir a la vista: no se enciman */ const b = document.createElement('div'); b.className = 'fz-ban ' + cls; b.innerHTML = html; $('#fzov').appendChild(b); const wq = G.FZ_CUADRO && G.FZ_CUADRO.ban(b, html, cls); fitBig(b); if (wq) await wq; else await leer(/\bnb\b/.test(cls) && !/\bturno\b/.test(cls) && CQ ? Math.max(ms, 1300) : ms); b.classList.add('out'); setTimeout(() => b.remove(), 400); await sleep(120); };
const localRect = (el, frame) => K.tv?.rect(el, frame) || el?.getBoundingClientRect();
const float = (i, txt, cls = '') => { if (!S?.pl[i]?.obj) return; const p = S.pl[i]; const v = p.obj.position.clone(); v.y += 2.6; const q = v.project(S.st.cam), r = localRect(S.st.r.domElement);
  const e = document.createElement('div'); e.className = 'fz-float ' + cls; e.innerHTML = txt; e.style.left = ((q.x + 1) / 2 * r.width + r.left) + 'px'; e.style.top = ((1 - q.y) / 2 * r.height + r.top) + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1500); };
const coinMesh = () => { const TH = T(); if (!S.coinGeo) { S.coinGeo = new TH.CylinderGeometry(.32, .32, .08, 24); S.coinMat = [new TH.MeshStandardMaterial({ color: 0xffc21a, metalness: .8, roughness: .25, emissive: 0x6a4500 }), new TH.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 64); g.addColorStop(0, '#fff3a6'); g.addColorStop(.7, '#ffc21a'); g.addColorStop(1, '#d48a00'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#b36b00'; c.font = 'bold 70px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', w / 2, h / 2 + 4); }), metalness: .6, roughness: .3, emissive: 0x4a3000 })]; }
  const m = new TH.Mesh(S.coinGeo, [S.coinMat[0], S.coinMat[1], S.coinMat[1]]); m.rotation.x = Math.PI / 2; return m; };
const coinFx = (i, d, compra) => { if (!S || !S.pl[i].obj) return; const TH = T(), o = S.pl[i].obj, n = Math.min(10, Math.abs(d)), base = o.position.clone(), CN = G.FZ_JUICE && G.FZ_JUICE.coin;
  notarPremio(i, compra || (d > 0 ? 'gana' : 'pierde'));
  // Mario (2026-12-17): monedas 3D nuevas: brotan sobre la cabeza en fuente y un imán las lleva al personaje; al perder saltan, rebotan y se apagan
  if (compra) sfx.coin(1);
  else if (CN) { if (d > 0) CN.burst(S.st, { mode: 'gain', from: base.clone().add(new TH.Vector3(0, (o.userData.h || 1.4) * 1.3 + .2, 0)), to: o, n }); else { CN.burst(S.st, { mode: 'lose', from: base.clone().add(new TH.Vector3(0, (o.userData.h || 1.4) * .8, 0)), n, ground: base.y }); CN.drop(); } }
  else for (let k = 0; k < n; k++) setTimeout(() => { if (!S) return; const c = coinMesh(); S.st.s.add(c); const from = d > 0 ? base.clone().add(new TH.Vector3(rnd(-1, 1), 5 + k * .2, rnd(-1, 1))) : base.clone().add(new TH.Vector3(0, 1.4, 0)), to = d > 0 ? base.clone().add(new TH.Vector3(0, 1.2, 0)) : base.clone().add(new TH.Vector3(rnd(-3, 3), -.5, rnd(-3, 3)));
    S.st.tween(d > 0 ? 420 : 600, (q) => { c.position.lerpVectors(from, to, d > 0 ? q * q : q); if (d < 0) c.position.y += Math.sin(q * Math.PI) * 2; c.rotation.z += .35; }).then(() => { if (!S) return; S.st.s.remove(c); if (d > 0) { tone(1318 + k * 40, 0, .09, 'sine', .07); tone(1976 + k * 40, .05, .12, 'sine', .05); S.st.burst(to, ['#ffd45a', '#fff'], 4, { spd: 2, size: .25, life: 300 }); } }); }, k * 90);
  if (!compra && d < 0 && !(G.FZ_JUICE && G.FZ_JUICE.coin)) { tone(330, 0, .18, 'triangle', .08); tone(247, .12, .25, 'triangle', .07); }
  if (d > 0 && G.FZ_JUICE) G.FZ_JUICE.coinsTo(i, n); // y vuelan a su fichita de la esquina
  const el = document.getElementById('fzc' + i); if (el) { el.parentElement.classList.remove('bump', 'drop'); void el.offsetWidth; el.parentElement.classList.add(d > 0 ? 'bump' : 'drop'); } };
const itemFx = async (i, k) => { const IT = G.FZ_ITEMS[k]; if (!IT) return; notarPremio(i, 'objeto'); if (K.VOZ && S.pl[i]) K.VOZ.pl(S.pl[i], 'objeto'); if (G.FZ_OBJ && S.pl[i] && S.pl[i].obj) { try { if (await G.FZ_OBJ.show(i, k)) return; } catch (e) { console.warn('premio 3D', e); } } /* Mario: objeto 3D real con su cinemática (fiesta-objetos.js) */ [523, 659, 784, 1047].forEach((f, j) => tone(f, j * .09, .25, 'triangle', .08)); const o = ovl(`<div class="fz-got"><div class="fz-gi">${G.FZ_ICO(k)}</div><b>¡${esc(S.pl[i].name)} consiguió ${esc(IT.n)}!</b><small>${esc(IT.d)}</small></div>`, 'fz-gotov'); S.st.confetti && S.pl[i].obj && S.st.confetti(S.pl[i].obj.position.clone().setY(3), 40); await sleep(1700); o.classList.add('out'); await sleep(300); o.remove(); };
// La compra ya tiene su propio gesto. Descontar su precio no es sufrir
// un robo. Las recompensas pequeñas conservan la voz pero dejan al rostro
// trabajar con el mismo reloj que la mirada y los brazos.
const interpretaFicha = o => o?.userData.pj && miradas[o.userData.pj] && G.FZ_ANIM?.on &&
  localStorage.kFzVida!=='0' && localStorage.kFzFirmas!=='0' &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches && S.st?.s===S.board &&
  !G.FZ_CURM && o.parent===S.board && !o.userData.post && !o.userData.ride;
const addF = (i, n, compra) => {
  const p=S.pl[i], before=p.f;
  p.f=Math.max(0,p.f+n);
  const d=p.f-before;
  if(d)coinFx(i,d,compra);
  if(d<0)p.sx.lost-=d;
  const CN=G.FZ_JUICE?.coin;
  if(p.obj && d && !compra){
    const gesto=d>0?'happy':d<=-10?'shock':d<=-5?'angry':'sad';
    if(Math.abs(d)<=4 && interpretaFicha(p.obj)){
      K.VOZ?.mood?.(p.obj.userData.pj,gesto,p.obj);
      // Cuando el personaje aún se está moviendo, observar() no puede
      // interpretar la recogida. Mantener en ese caso la cara por separado.
      const u=p.obj.userData;
      if(!u.puedeRecibir?.()){
        const expresar=u.expresionMini||(u.pj==='hakuryu'?u.mood:null);
        expresar?.(gesto,1.78);
      }
    }
    else p.obj.userData.mood?.(gesto,2);
  }
  if(d){
    if(!CN && !compra){
      if(d>0)sfx.coin(Math.ceil(d/2));
      else sfx.lose();
    }
    float(i,(d>0?'+':'')+d+' <i class="fz-coin"></i>',d>0?'good':compra?'':'bad');
  }
  hud();
  return d;
};
// Mario 2026-12-18: «si un jugador le gana monedas a otro, deben pasar del que las perdió al que las ganó» (todos los tableros).
// flowF(de, a, n): cada moneda brinca de la cabeza de quien pierde y vuela en arco hasta quien gana; los contadores bajan y suben moneda por moneda.
// de / a = índice de jugador o null; o.src / o.dst = objeto 3D en su lugar (p. ej. el mono que las lleva). o.cam = false no mueve la cámara.
const bumpPc = (i, cls) => { const el = document.getElementById('fzc' + i); if (el) { el.parentElement.classList.remove('bump', 'drop'); void el.offsetWidth; el.parentElement.classList.add(cls); } };
const flowF = async (from, to, n, o = {}) => { if (!S) return 0; const A = from != null ? S.pl[from] : null, B = to != null ? S.pl[to] : null, pay = Math.max(0, A ? Math.min(n, A.f) : n); if (!pay) return 0;
  const CN = G.FZ_JUICE && G.FZ_JUICE.coin, TH = T(), src = o.src || (A && A.obj), dst = o.dst || (B && B.obj);
  if (!CN || !src || !dst || !TH) { if (A) addF(from, -pay); if (B) addF(to, pay); return pay; }
  const shown = Math.min(10, pay), ch = Array.from({ length: shown }, (_, k) => Math.floor(pay * (k + 1) / shown) - Math.floor(pay * k / shown)); let took = 0, gave = 0;
  const at = (ob) => ob.getWorldPosition(new TH.Vector3()), a = at(src), b = at(dst); a.y += (src.userData.h || 1.2) * 1.05;
  if (o.cam !== false) { S.st.look(a.clone().lerp(b, .5), Math.max(7.5, a.distanceTo(b) * .95), 6.5); await sleep(450); }
  if (A) { notarPremio(from,'pierde'); act(A.obj, 'fall', 1.4); CN.drop(); } await sleep(250);
  await CN.burst(S.st, { mode: 'pay', from: a, to: dst, n: shown,
    onLeave: (k) => { if (!A) return; A.f -= ch[k]; A.sx.lost += ch[k]; took += ch[k]; bumpPc(from, 'drop'); hud(); },
    onEach: (k) => { if (!B) return; B.f += ch[k]; gave += ch[k]; bumpPc(to, 'bump'); if (k === 0) { notarPremio(to,'gana'); act(B.obj, 'cheer', 1.8); } hud(); } });
  if (A && took < pay) { A.f = Math.max(0, A.f - (pay - took)); A.sx.lost += pay - took; } if (B && gave < pay) B.f += pay - gave;
  if (A) float(from, '-' + pay + ' 🎉', 'bad'); if (B) float(to, '+' + pay + ' 🎉', 'good'); hud(); await sleep(350); return pay; };
const spot = (i, at, reserva) => {
  // El centro de la casilla sigue siendo el destino lógico. Repartir a
  // los ocupantes por el borde, dejando al menos un ancho de rostro.
  const grupo=S.pl.filter(p=>p.pos===at && !p.out), n=grupo.length;
  if(n<=1)return [0,0];
  const ficha=S.pl[i], asiento=sitios.get(ficha);
  const k=reserva ?? (asiento?.at===at && asiento.grupo.length===n &&
    grupo.every((p,j)=>p===asiento.grupo[j] && sitios.get(p)?.grupo===asiento.grupo) ? asiento.k : grupo.indexOf(ficha));
  const a=k/n*Math.PI*2+(n===2 ? .15 : n===3 ? .18 : .36);
  const radio=n===2 ? .60 : n===3 ? .68 : .78;
  return [Math.cos(a)*radio,Math.sin(a)*radio];
};
// El orden de los asientos es sólo visual. No guardar objetos de THREE
// ni cambiar los índices usados en las cartas, los premios o los mandos.
const sitios = new WeakMap();
const recibirEnCasilla = (i,to,q,desde,b,vecinos) => {
  const grupo=S.pl.filter(p=>p.pos===to && !p.out);
  if(grupo.length>4||!grupo.includes(S.pl[i])||grupo.length!==vecinos.length+1)return;
  const plazas=grupo.map((_,k)=>{
    const [x,z]=spot(i,to,k);
    return {x:q.x+x,z:q.z+z,k};
  });
  const distancia=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
  // El que llega ocupa el hueco más cercano al camino. Entre las seis
  // formas de repartir los otros tres lugares, evitar cruzar trayectorias.
  plazas.sort((a,b)=>distancia(desde,a)-distancia(desde,b));
  const hueco=plazas.shift();
  b.x=hueco.x;b.z=hueco.z;
  sitios.set(S.pl[i],{at:to,grupo,k:hueco.k});
  const orden=[],n=plazas.length;
  let minimo=Infinity,elegido;
  function repartir(coste) {
    const j=orden.length;
    if(j===n){minimo=coste;elegido=orden.slice();return;}
    const p=vecinos[j].obj.position;
    for(const plaza of plazas){
      if(orden.includes(plaza))continue;
      let suma=coste+distancia(p,plaza);
      for(let l=0;l<j;l++){
        const r=vecinos[l].obj.position,fin=orden[l];
        const x=p.x-r.x,z=p.z-r.z,v=plaza.x-fin.x-x,w=plaza.z-fin.z-z;
        const t=Math.max(0,Math.min(1,-(x*v+z*w)/(v*v+w*w||1)));
        suma+=9*Math.max(0,1-(x+t*v)**2-(z+t*w)**2);
      }
      if(suma>=minimo)continue;
      orden.push(plaza);repartir(suma);orden.pop();
    }
  }
  repartir(0);
  return vecinos.map((p,j)=>{
    const fin=elegido[j], o=p.obj, a=o.position.clone();
    sitios.set(p,{at:to,grupo,k:fin.k});
    const salto=o.userData.viajeCalmo||o.userData.flyer||o.userData.post ? 0 :
      Math.min(.115,.15*Math.sqrt(distancia(a,fin)));
    return {o,a,fin,salto};
  });
};
const tileY = (at) => S.tiles[at] ? S.tiles[at].g.position.y : 0;
// plataforma de salida (fiesta-salida.js): quien no ha tirado su primer dado espera en su círculo, fuera del tablero
const placeAll = () => S.pl.forEach((p, i) => { if (p.out && (!S.lobby || p.pos !== S.startAt || !S.lobby.slots[i])) p.out = 0; if (p.out) { p.obj.position.copy(S.lobby.slots[i]); return; } const q = S.pts[p.pos], [dx, dz] = spot(i, p.pos); p.obj.position.set(q.x + dx, .3 + tileY(p.pos), q.z + dz); });
const focus = (i, h = 7.6, d = 9.2) => { const p = S.pl[i], k = S.st.portrait ? .78 : 1; S.st.look(p.obj.position.clone(), d * k, h * k, 0, true); };
const angTo = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d; };
const faceTo = (o, x, z, ms = 280) => { const a0 = o.rotation.y, a1 = angTo(a0, Math.atan2(x - o.position.x, z - o.position.z)); return S.st.tween(ms, (k) => { o.rotation.y = a0 + (a1 - a0) * k; }); };
// personaje con esqueleto: camina/corre de casilla en casilla, rodea a quien está en el camino
const walkCam = () => S.sby && rutaAutomatica(S.st) ? (S.st.portrait ? [4.3,8.5,0,true] : [5.5,10.7,0,true]) : S.st.portrait ? [6.6, 5.4, 2.2, true] : [8.4, 6.2, 3.4, true];
// ---------- nubecita para viajar por el tablero (pedido de Mario: sin caminar) ----------
// nube propia estilo kintoun: bolitas color crema con remolino dorado y carita; al llegar se esfuma y el personaje cae en su casilla
const LIFT = 1.15;
const makeCloud = (col, h = 1.3, gris) => { const TH = T(), g = new TH.Group(), mat = gris ? new TH.MeshStandardMaterial({ color: 0x8e97a6, roughness: .9, emissive: 0x3c4452, emissiveIntensity: .25, transparent: true }) : new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .7, emissive: 0xf3f6ff, emissiveIntensity: .32, transparent: true });
  // nube grande y esponjada: el personaje va metido hasta la cintura (bolitas alrededor del cuerpo, más altas al frente)
  const P = [[0, -.08, 0, .5, .7]]; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, front = Math.max(0, Math.cos(a)); P.push([Math.sin(a) * .44, .02 + front * .06, Math.cos(a) * .44, .26 + front * .04, .8]); }
  [[.58, -.1, .15, .22], [-.58, -.1, .1, .23], [.3, -.22, .38, .24], [-.3, -.22, .36, .24], [0, -.25, -.3, .28]].forEach(([x, y, z, r]) => P.push([x, y, z, r, .8]));
  // El volumen se anima por pieza. Una sola esfera por viaje basta para las quince.
  const esfera = new TH.SphereGeometry(1, 20, 14);
  P.forEach(([x, y, z, r, sy]) => {
    const m = new TH.Mesh(esfera, mat), radio = r * h;
    m.position.set(x * h, y * h, z * h); m.scale.set(radio, radio * sy, radio);
    m.userData.y0 = y * h; g.add(m);
  });
  // nube gris (remolino que te regresa): algunas bolitas más oscuras abajo y remolino plateado en vez de dorado
  if (gris) { const dk = new TH.MeshStandardMaterial({ color: 0x6b7382, roughness: 1, emissive: 0x2a303a, emissiveIntensity: .2, transparent: true }); g.children.forEach(m => { if (m.position.y < -.15 * h) m.material = dk; }); g.userData.dk = dk; }
  const sw = new TH.Mesh(new TH.TorusGeometry(.17 * h, .05 * h, 8, 24, Math.PI * 1.6), gris ? new TH.MeshStandardMaterial({ color: 0xc9d2de, emissive: 0x8090a8, emissiveIntensity: .35, metalness: .4, roughness: .4, transparent: true }) : new TH.MeshStandardMaterial({ color: 0xffd45a, emissive: 0xffb300, emissiveIntensity: .4, transparent: true })); sw.position.set(.1 * h, -.15 * h, -.62 * h); sw.rotation.set(Math.PI / 2, 0, 0); g.add(sw);
  const rim = new TH.Mesh(new TH.TorusGeometry(.6 * h, .025 * h, 6, 40), new TH.MeshBasicMaterial({ color: new TH.Color(col), transparent: true, opacity: .85 })); rim.rotation.x = Math.PI / 2; rim.position.y = -.3 * h; g.add(rim);
  g.userData.mats = [mat, sw.material, rim.material].concat(g.userData.dk ? [g.userData.dk] : []); g.userData.gris = !!gris; return g; };
// La cámara acompaña la altura estable del viaje, no el rebote de la ficha.
// Un único destino por tramo permite a camStep amortiguar también los giros.
const rutaAutomatica = st => {
  const orb = st.orb;
  return st.orbOn && !st.free && st.calm?.() && localStorage.kFzCam !== '0'
    && !(orb && (orb.yaw || orb.zoom !== 1 || orb.tilt !== 1));
};
const planoRuta = (o, primero, ultimo, casilla, vecinos, indice) => {
  const st = S.st;
  if (!rutaAutomatica(st) || calmMini()) return null;
  const alto = o.userData.h || 1.3, destino = o.position.clone();
  const vertical = st.portrait, visita = ultimo && vecinos.length > 0;
  // El cuerpo de Hakuryū mide 2,7 veces su altura y sigue al hocico.
  // En vertical dejar sitio detrás para la cola y encima para el contador.
  const vuela = !!o.userData.flyer;
  const dragon = vuela || (visita && vecinos.some(r => r.obj.userData.flyer));
  const altura = alto * (vuela ? 1.01 : .62);
  const acercar = t => t * t * (3 - 2 * t);
  const mezcla = (a,b,t) => a + (b-a)*t;
  // El último encuadre pertenece a esta toma. Si el jugador toca la
  // cámara, se respeta su órbita hasta que vuelva a centrarla.
  const toma = [destino, 0, 0, 0, true];
  const mira = (d, h, lado) => {
    toma[1] = d; toma[2] = h; toma[3] = lado;
    st.look(destino, d, h, lado, true, toma);
  };
  // En Shibuya no bajamos a los escaparates en la frenada. Al aproximarse
  // a la bifurcación se abre progresivamente antes de dibujar las dos rutas.
  const ciudad=!!S.sby, cruce=ciudad&&!ultimo&&indice!=null&&nexts(indice).length>1;
  if(ciudad) {
    toma.urbana=true;
    toma.ficha=o.position;
    toma.siguiente=casilla;
  }
  const dFin = ciudad ? (vertical?3.85:4.65)+(dragon ? .75:0) : (vertical ? 4.85 : 6.25) + (dragon ? (vertical ? 1.85 : 1.1) : 0);
  const hFin = ciudad ? (vertical?6.2:7.6)+(dragon?1:0) : (vertical ? 3.15 : 3.6) + (dragon ? .55 : 0);
  const llega = o.userData.ride ? LIFT * .58 : 0;
  const centro = (elevacion, peso) => {
    destino.copy(o.position);
    if (visita) destino.lerp(casilla, peso);
    destino.y = o.position.y + altura + elevacion;
  };
  return {
    sigue(t, tan) {
      if (!rutaAutomatica(st) || st.portrait !== vertical) return false;
      const salida = primero ? acercar(Math.min(1,t*2)) : 1;
      const freno = ultimo ? acercar(t) : 0;
      if(ciudad) {
        centro(-llega*freno,freno);
        destino.addScaledVector(tan,.48*salida*(1-freno));
        const apertura=cruce?acercar(t):0;
        mira(mezcla(vertical?4.3:5.5,dFin,freno),
          mezcla((vertical?8.5:10.7)+1.9*apertura,hFin,freno),0);
        return true;
      }
      const adelanto = (vuela ? -.36 : vertical ? .48 : .68) * salida * (1 - freno);
      centro(-llega * freno, freno);
      destino.addScaledVector(tan, adelanto);
      // Abrir en la salida y acompañar la frenada desde tres cuartos.
      const d = vertical ? 6.6 - .68*salida : 8.4 - .8*salida;
      const h = vertical ? 5.4 - .82*salida : 6.2 - 1.05*salida;
      mira(mezcla(vuela ? d + (vertical ? 1.25 : .55) : d,dFin,freno), mezcla(h,hFin,freno), mezcla(vertical ? 2.2 : 3.4, visita ? .28 : 1.8, freno));
      return true;
    },
    baja(t, suelo) {
      if (!rutaAutomatica(st) || st._last !== toma) return;
      // El objetivo ya comenzó a bajar antes de que se deshiciera la nube.
      centro(0,1);
      destino.y = suelo + altura + (LIFT-llega)*(1-acercar(t));
      mira(dFin,hFin,ciudad ? 0 : visita ? .28 : 1.8);
    },
    saludo() {
      if (!visita || st._last !== toma || !rutaAutomatica(st)) return;
      // Mirar en diagonal a la fila de dos para separar los perfiles.
      // Para tres o cuatro ocupantes conservar algo más de vista superior.
      const grupo = vecinos.length > 1;
      const lateral = grupo ? (vecinos.length === 2 ? -.5 : -1.25) : -.95;
      const minimo = (grupo ? 1.9 : 1.6) / (Math.tan(st.cam.fov*Math.PI/360) * st.cam.aspect);
      const cerca = vertical ? (dragon ? 7.65 : 5.1) : (dragon ? 6.37 : grupo ? 6.15 : 5.26);
      const fondo = Math.max(cerca, minimo) / (vertical ? 1.3 : 1);
      st.tween(1380, (_, t) => {
        if (st._last !== toma || !rutaAutomatica(st) || st.portrait !== vertical) return;
        const k = acercar(Math.min(1,t/.61)), arco = acercar(t);
        centro(0,1);
        if(ciudad) {
          mira(mezcla(dFin,Math.max(dFin,fondo*.8),k),hFin-.9*k,lateral*.32*arco);
          return;
        }
        mira(mezcla(dFin,fondo,k),mezcla(hFin,grupo ? 5 : dragon ? 3.05 : 1.95,k),mezcla(.28,lateral,arco));
      });
    }
  };
};
const cloudOn = async (i, gris) => { const TH = T(), p = S.pl[i], o = p.obj; if (!o || o.userData.ride || o.userData.flyer) return; /* el dragón divino vuela solo (antes este comentario era «//» y se comía el resto de la línea: cl sin definir y el juego se trababa al tirar el dado) */ const ch = o.userData.h || 1.3;
  const estilo = !gris && o.userData.pj && G.FZ_DESPLAZA;
  if(estilo && estilo.pie(o.userData.pj))return;
  const cl = (estilo && estilo.soporte(o.userData.pj,ch*.82,o.userData.viajeCalmo || S.st.ahorro)) ||
    makeCloud(COLS[i], ch * .82, gris); cl.position.copy(o.position).add(new TH.Vector3(0, .3 * ch, 0)); cl.scale.setScalar(.01); S.st.s.add(cl);
  if (gris) { tone(330, 0, .35, 'sine', .07, 200); tone(220, .12, .4, 'triangle', .04, 150); S.st.burst(cl.position.clone(), ['#9aa3b0', '#d6dbe3'], 14, { spd: 2.5, size: .5, life: 500 }); }
  else { tone(700, 0, .12, 'sine', .07, 1100); S.st.burst(cl.position.clone(), ['#ffffff', '#fff1d0'], 14, { spd: 2.5, size: .5, life: 500 }); }
  const viaje = o.userData.viaje, calma = o.userData.viajeCalmo;
  if (rutaAutomatica(S.st) && !calmMini()) {
    const centro = o.position.clone();
    centro.y += ch * .62 + LIFT;
    S.st.look(centro, ...walkCam());
  }
  await S.st.tween(320, (k, t) => {
    cl.scale.setScalar(.01 + (calma ? k : eBack(k)) * .99);
    if (viaje || calma) cl.position.y = o.position.y + .04 * ch;
    viaje?.montar(t);
  });
  // Un solo impulso. El clip de salto tiene su propia parábola y sumaba
  // otra elevación a la de la ficha. La nube alcanza a su pasajero en el aire.
  if (!viaje && !calma) act(o, 'jump', 1);
  const y0 = o.position.y;
  await S.st.tween(380, (k, t) => {
    o.position.y = y0 + LIFT * k + (calma ? 0 : Math.sin(k * Math.PI) * .7);
    if (viaje || calma) {
      viaje?.subir(t);
      cl.position.y = y0 + .04 * ch + (LIFT - .02 * ch) * k;
      cl.rotation.y = o.rotation.y;
    }
  });
  const t0 = performance.now(), fol = () => {
    if (!o.userData.ride) return;
    const t = (performance.now() - t0) / 1000;
    cl.position.set(o.position.x, o.position.y + .02 * ch, o.position.z);
    if (viaje) {
      const v = viaje.pose;
      cl.rotation.set(.56 * v.cuerpo, o.rotation.y, .79 * v.banco, 'YXZ');
      cl.position.y += .038 * ch * v.aire;
    } else if (cl.userData.animar) cl.rotation.set(0,o.rotation.y,0);
    else cl.rotation.y = o.rotation.y;
    cl.userData.animar?.(t);
    cl.children.forEach((m, k) => { if (m.userData.y0 != null) m.position.y = m.userData.y0 + Math.sin(t * 4 + k) * .02 * ch; });
    if (gris && t - (fol.r || 0) > .14) { fol.r = t; S.st.burst(cl.position.clone().add(new TH.Vector3((Math.random() - .5) * .8 * ch, -.3 * ch, (Math.random() - .5) * .8 * ch)), ['#a9c4e6', '#dfe8f5'], 2, { spd: .4, size: .16, life: 450, g: 9 }); } };
  o.userData.ride = cl; o.userData.rideF = fol; S.st.upd.push(fol); sfx.land && sfx.land(); };
const cloudOff = async (i, plano) => {
  const o = S.pl[i].obj, cl = o?.userData.ride;
  if (!cl) return;
  const j = S.st.upd.indexOf(o.userData.rideF);
  if (j >= 0) S.st.upd.splice(j, 1);
  o.userData.ride = o.userData.rideF = null;
  tone(900, 0, .1, 'sine', .06, 500); tone(500, .08, .18, 'triangle', .05, 300); S.st.burst(cl.position.clone(), cl.userData.gris ? ['#9aa3b0', '#d6dbe3', '#c9d2de'] : ['#ffffff', '#fff1d0', '#ffd45a'], 26, { spd: 3.5, size: .6, life: 600 });
  const viaje = o.userData.viaje, y1 = o.position.y, y0 = y1 - LIFT, base = cl.position.y;
  S.st.tween(420, (k, t) => {
    // La nube se abre por debajo. Mantener despejada la silueta al caer.
    if (viaje || o.userData.viajeCalmo) {
      const r = 1 + (viaje ? .48 * k : 0);
      cl.scale.set(r, 1 - .86 * k, r);
      cl.position.y = base - .49 * k;
      cl.userData.mats.forEach(m => { m.opacity = (1 - t) ** 2; });
    } else {
      cl.scale.setScalar(1 + k * .8);
      cl.userData.mats.forEach(m => { m.opacity = 1 - k; });
      cl.position.y -= .004;
    }
  }).then(() => {
    // La escena puede cambiar durante el fundido. Estas mallas y materiales
    // pertenecen solo a esta nube, sin texturas ni piezas del personaje.
    cl.parent?.remove(cl);
    for (const geo of new Set(cl.children.map(m => m.geometry))) geo.dispose();
    for (const mat of cl.userData.mats) mat.dispose();
  });
  await sleep(120);
  await S.st.tween(300, (k, t) => {
    viaje?.bajar(t);
    o.position.y = y1 - LIFT * (viaje ? t * t : k * k);
    plano?.baja(t,y0);
  });
  o.position.y = y0; sfx.land(); o.userData.hitK = .6;
  S.st.burst(o.position.clone().setY(y0 + .1), '#fff3d6', 8, { spd: 2.5, size: .35, life: 400, g: 2 });
  if (viaje) viaje.apoyar();
  else if (!o.userData.viajeCalmo) act(o, 'jump', .6);
  await sleep(200);
};
// Integral de una aceleración suave. El 25% de tiempo extra se usa al salir
// de la primera casilla o al frenar en la última. Entre casillas, velocidad de crucero.
const walkStart = t => {
  if (t >= .4) return 1.25 * t - .25;
  const u = t / .4;
  return .5 * u * u * u * (1 - .5 * u);
};
const walkStop = t => 1 - walkStart(1 - t);
const pjStep = async (i, to, last, salida, contador) => { const TH = T(), p = S.pl[i], o = p.obj, a = o.position.clone().setY(o.position.y - (o.userData.ride ? LIFT : 0)), q = S.pts[to], [dx, dz] = last ? spot(i, to) : [0, 0], b = new TH.Vector3(q.x + dx, .3 + tileY(to), q.z + dz);
  const others = S.pl.filter((r, j) => j !== i && r.pos === to && r.obj && !r.out);
  const acomodo=last && others.length && recibirEnCasilla(i,to,q,a,b,others);
  const dir = b.clone().sub(a).setY(0), len = dir.length() || 1; dir.divideScalar(len); const side = new TH.Vector3(dir.z, 0, -dir.x);
  // camino suave: curva por las casillas (antes, ahora, la que sigue), paso tranquilo y cámara lateral fija que lo sigue
  const swerve = !last && others.length ? .95 : 0, first = !!S._w0; S._w0 = 0;
  const pv = S._wPrev || a.clone().sub(b.clone().sub(a)), nn = !last ? (S._wNx != null ? S._wNx : nexts(to)[0]) : null, nq = nn != null ? S.pts[nn] : null;
  const c3 = nq ? new TH.Vector3(nq.x, .3 + tileY(nn), nq.z) : b.clone().add(b.clone().sub(a)); S._wPrev = a.clone();
  // La misma curva, sin listas de ejes ni funciones nuevas en cada
  // muestra de posición, dirección y mirada.
  const eje = (a,b,c,d,t,t2,t3) => .5 * (2*b + (-a+c)*t + (2*a-5*b+4*c-d)*t2 + (-a+3*b-3*c+d)*t3);
  const cr = (p0,p1,p2,p3,t,out) => {
    const t2=t*t, t3=t2*t;
    out.set(eje(p0.x,p1.x,p2.x,p3.x,t,t2,t3),eje(p0.y,p1.y,p2.y,p3.y,t,t2,t3),eje(p0.z,p1.z,p2.z,p3.z,t,t2,t3));
  };
  const pace = first && last ? t => t * t * (3 - 2 * t) : first ? walkStart : last ? walkStop : t => t;
  const tmp = new TH.Vector3(), tan = new TH.Vector3(), cam = walkCam();
  // La tangente recoge también el rodeo. Sin impulso lateral al entrar o salir.
  const path = (k, v) => {
    if (salida) salida(a, b, k, v);
    else cr(pv, a, b, c3, k, v);
    if (swerve) v.addScaledVector(side, swerve * Math.sin(k * Math.PI) ** 2);
  };
  // La curva no se recorre a velocidad constante si se usa el tiempo
  // directamente. Medir el trayecto horizontal una sola vez por casilla,
  // incluido el rodeo, y aplicar el arranque y la frenada sobre esa distancia.
  const segments = 32, distance = new Float32Array(segments + 1);
  tmp.copy(a);
  for (let j = 1; j <= segments; j++) {
    path(j / segments, tan);
    distance[j] = distance[j - 1] + Math.hypot(tan.x - tmp.x, tan.z - tmp.z);
    tmp.copy(tan);
  }
  const length = distance[segments];
  const SPD = S.walkSpd || 3.6, ms = Math.max(420, length / SPD * 1000) * (first || last ? 1.25 : 1);
  let cursor = 1;
  const atDistance = k => {
    if (k <= 0 || k >= 1 || length < .001) return k;
    const d = length * k;
    while (cursor < segments && distance[cursor] < d) cursor++;
    while (cursor > 1 && distance[cursor - 1] > d) cursor--;
    const d0 = distance[cursor - 1], span = distance[cursor] - d0;
    return (cursor - 1 + (span > 0 ? (d - d0) / span : 0)) / segments;
  };
  let prev = 0;
  const track = localStorage.kFzCam !== '0';
  const height = track ? (o.userData.h || 1.3) * .32 : 0;
  let plano = planoRuta(o, first, last, q, others, to);
  const seconds = ms * RIT() / 1000;
  const viaje = o.userData.viaje;
  if (!last && others.length) {
    o.userData.saludar?.(others[0].obj,'pasa',seconds*1000);
    for (const {obj:ro} of others) {
      faceTo(ro,a.x,a.z,250);
      const responde=ro.userData.saludar?.(o,'espera',seconds*1000);
      if (!responde && !ro.userData.viajeCalmo) act(ro,'wave',.9);
      // Antes el vecino ya había vuelto al centro al llegar el viajero.
      // Dejar sitio hasta atravesar la casilla y recuperar su lugar al salir.
      if (!ro.userData.viajeCalmo) {
        const r0=ro.position.clone(), total=ms+350;
        const espacio=o.userData.ride || o.userData.flyer ? .68 : 1.03;
        const salto=responde && !ro.userData.flyer && !ro.userData.post;
        const aparta=salto && (ro.userData.aparta={flexion:0});
        S.st.tween(total,(_,t) => {
          const tiempo=t*total;
          // Mantener una duración acotada incluso en un camino largo.
          const fase=(tiempo-ms)/(tiempo<ms ? Math.min(ms*.67,430) : 350);
          const u=Math.max(0,1-Math.abs(fase));
          const avance=u*u*(3-2*u);
          ro.position.copy(r0).addScaledVector(side,-espacio*avance);
          if (salto) {
            const vuelo=4*avance*(1-avance);
            ro.position.y+=.087*(ro.userData.h || 1.4)*vuelo;
            aparta.flexion=.54*vuelo+.63*avance**6;
            if (t===1 && ro.userData.aparta===aparta) delete ro.userData.aparta;
          }
        });
      }
    }
  }
  // A pie ya hay contrapeso en las caderas y los brazos del clip.
  // Hacer sitio ANTES del último apoyo, en el mismo reloj del paso.
  // No arrastrar al vecino desde debajo del recién llegado al aterrizar.
  const inicioHueco=Math.max(0,.74-495/ms);
  // El cuerpo responde al impulso de cada zancada. No acelerar el clip
  // de las piernas artificialmente, el pie se deslizaría sobre el suelo.
  const respuesta = o.userData.ride || o.userData.flyer ? 1 :
    ({samurai:.34,neko:.56,inoshishi:.64,zumian:.39,komaa:.53,komaun:.42})[o.userData.pj] || .46;
  await S.st.tween(ms, (k, t) => {
    if(acomodo && t>=inicioHueco){
      const f=Math.min(1,(t-inicioHueco)/(.74-inicioHueco));
      const arco=f*f*(3-2*f);
      for(const {o,a,fin,salto} of acomodo){
        o.position.set(a.x+(fin.x-a.x)*arco,a.y+4*arco*(1-arco)*salto,a.z+(fin.z-a.z)*arco);
      }
    }
    const u = atDistance(k);
    path(u, o.position);
    o.position.y = a.y + (b.y - a.y) * k + (o.userData.ride ? LIFT : 0);
    if(salida?.altura)o.position.y+=salida.altura(u);
    S.bridge?.place(a, to, k, o.position, o.userData.ride ? LIFT : 0);
    path(Math.max(0, u - .02), tmp);
    path(Math.min(1, u + .02), tan);
    tan.sub(tmp).setY(0);
    const dt = Math.min(.08, Math.max(0, t - prev) * seconds);
    prev = t;
    if (tan.lengthSq() > 1e-6) {
      const delta = angTo(o.rotation.y, Math.atan2(tan.x, tan.z)) - o.rotation.y;
      const turn = delta * (1 - Math.exp(-dt * 12));
      o.rotation.y += Math.max(-8 * dt, Math.min(8 * dt, turn));
      tan.normalize();
      if (viaje) {
        // Mirar unos pasos por delante sin salir de la curva ya decidida.
        // El giro del cuerpo no cambia la tangente que utiliza la cámara.
        path(Math.min(1, u + .22), tmp);
        tmp.sub(o.position);
        const rumbo = tmp.x * tmp.x + tmp.z * tmp.z > 1e-6 ? Math.atan2(tmp.x, tmp.z) : o.rotation.y;
        const lado = angTo(o.rotation.y, rumbo) - o.rotation.y;
        const parte = first && last ? .5 : .4;
        const arranca = first ? Math.max(0, 1 - t / parte) : 0;
        const para = last ? Math.max(0, 1 - (1 - t) / parte) : 0;
        const v = Math.max(0, 1 - arranca - para);
        const intensidad = v * respuesta;
        viaje.paso(intensidad, 4 * intensidad * arranca, 4 * intensidad * para, lado * intensidad);
      }
    }
    // El salto pertenece al modelo. La cámara sigue la rasante del puente.
    const salto=!o.userData.ride && o.userData.pj==='neko' && !o.userData.viajeCalmo
      ? G.FZ_DESPLAZA?.salto('neko',k)||0 : 0;
    const automatica=plano?.sigue(t, tan);
    o.position.y+=salto;
    if (automatica) return;
    plano = null;
    // Enfoque habitual en cámara manual y movimiento reducido.
    const lead = (track ? .38 : 0) * Math.min(1, first ? t * 3 : 1, last ? (1 - t) * 3 : 1);
    tmp.copy(o.position).addScaledVector(tan, lead);
    tmp.y += height-salto;
    S.st.look(tmp, ...cam);
  }, pace);
  if (last) {
    S._wPrev = null;
    // Ya se consumió el último paso. No tapar al vecino con un 1 y una
    // flecha que ya no indican ningún desplazamiento durante el saludo.
    contador?.userData.off?.();
  }
  if (last && o.userData.flyer) viaje?.apoyar();
  else if (last && !o.userData.ride) viaje?.plantar?.();
  const aterriza = last && !!o.userData.ride;
  if (aterriza) await cloudOff(i, plano);
  if (last) {
    if (!aterriza) sfx.land();
    S.st.burst(b.clone().setY(b.y + .1), '#fff3d6', 6, { spd: 2, size: .3, life: 350, g: 2 });
    plano?.saludo();
    if (others.length) {
      const r=others[0].obj;
      // Reservar tres cuartos para las caras sin dar la espalda a la
      // cámara. Quien contesta dirige la vista al primero que llegó.
      const frente=S.st.rumboLago?.()||0;
      const orientar=(a,b)=>{
        const x=b.position.x-a.position.x,z=b.position.z-a.position.z;
        const lateral=x*Math.cos(frente)-z*Math.sin(frente);
        const peso=others.length===1 ? .63:.48;
        const angulo=Math.atan2(x,z);
        const giro=angulo+(angTo(angulo,frente)-angulo)*peso*Math.min(1,Math.abs(lateral));
        faceTo(a,a.position.x+Math.sin(giro),a.position.z+Math.cos(giro),420);
      };
      orientar(o,r);
      for(const p of others)orientar(p.obj,o);
      await sleep(600);
      // Compartir una casilla no es un ataque. El visitante saluda y
      // los vecinos responden dentro de la pausa que ya tenía el plano.
      const saludo=(quien,otro,modo) => {
        if (!quien.userData.saludar?.(otro,modo,900*RIT()) && !quien.userData.viajeCalmo) act(quien,'wave',.9);
      };
      saludo(o,r,'llega');
      for (const {obj} of others) saludo(obj,o,'responde');
      const vecino=S.pl.indexOf(others[0]);
      S.st.rostrosMesa?.conversar?.(i,vecino,'llegada');
      G.FZ_OIDO?.encuentro?.(S,i,vecino);
      await sleep(900); } }
  if (last && !plano) { tmp.copy(o.position); tmp.y += height; S.st.look(tmp, ...cam); } };
// Pasos normales, reversa y trayectos especiales usan la misma llegada.
// Un portal pinta solo el destino. Nunca las casillas que se ha saltado.
const llegadaColor = async (accion,i,to,...args) => {
  const partida=S;
  const resultado=await accion(i,to,...args);
  if(S===partida&&S?.pl[i]?.pos===to&&G.FZ_SENDAS_SECRETAS)G.FZ_SENDAS_SECRETAS.paso(mecA(),i,to);
  if(S===partida&&S?.mec?.color?.activo&&S.pl[i].pos===to)await G.FZ_COLOR?.paso(mecA(),i,to);
  return resultado;
};
const hopTo = (i,to,...args) => llegadaColor(saltoTablero,i,to,...args);
const saltoTablero = async (i, to, last, salida, contador) => {
  const p = S.pl[i], o = p.obj;
  p.out = 0;
  if (o?.userData.act) {
    // Durante el saludo mantener el hocico frente al vecino. El vuelo
    // libre dibuja una órbita ancha que atravesaría la otra ficha.
    const grupo = last && S.pl.filter(r => r.pos === to && r.obj && !r.out);
    const vuelos = grupo && grupo.length > 1 && grupo.filter(r => r.obj.userData.flyer);
    if (!vuelos || !vuelos.length) return pjStep(i, to, last, salida, contador);
    const previos = vuelos.map(r => r.obj.userData.hold);
    vuelos.forEach(r => { r.obj.userData.hold = true; });
    try { return await pjStep(i, to, last, salida, contador); }
    finally { vuelos.forEach((r,j) => { r.obj.userData.hold = previos[j]; }); }
  }
  const a = o.position.clone(), q = S.pts[to], b = new (T().Vector3)(q.x, .3 + tileY(to), q.z);
  const start = o.rotation.y, turn = angTo(start, Math.atan2(b.x - a.x, b.z - a.z)) - start;
  const cam = walkCam();
  sfx.hop();
  // Las fichas sin esqueleto conservan su escala y aterrizan sin aplastarse.
  await S.st.tween(110, k => { o.rotation.y = start + turn * .3 * k; o.userData.lean = -.06 * k; });
  await S.st.tween(520, k => {
    const u = Math.min(1, k * 2);
    o.rotation.y = start + turn * (.3 + .7 * u * u * (3 - 2 * u));
    if (salida) salida(a, b, k, o.position);
    else o.position.lerpVectors(a, b, k);
    o.position.y += .68 * Math.sin(k * Math.PI);
    S.bridge?.place(a, to, k, o.position, 0);
    o.userData.lean = -.06 * (1 - k) - .06 * Math.sin(k * Math.PI);
    S.st.look(o.position, ...cam);
  }, k => k * k * (3 - 2 * k));
  sfx.land(); o.userData.hitK = .25; S.st.burst(b.clone().setY(b.y + .1), '#fff3d6', 8, { spd: 2.5, size: .35, life: 400, g: 2 });
  await S.st.tween(160, k => { o.userData.lean = .035 * Math.sin(k * Math.PI); });
  o.userData.lean = 0; };
// Safari puede entregar el toque completo y omitir el click al volver
// del mapa o de una interrupción. Esperar al click normal antes de suplirlo.
const toqueBolsa = (b, elegir) => {
  let toque = null, intento = 0;
  b.addEventListener('pointerdown', e => {
    intento++;
    toque = e.isTrusted && e.pointerType === 'touch' && e.isPrimary ?
      { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  });
  const mismo = e => toque && toque.id === e.pointerId;
  const cerca = e => Math.hypot(e.clientX - toque.x, e.clientY - toque.y) <= 14;
  b.addEventListener('pointermove', e => { if (mismo(e) && !cerca(e)) toque = null; });
  b.addEventListener('pointercancel', () => { toque = null; intento++; });
  b.addEventListener('pointerup', e => {
    if (!mismo(e)) return;
    const vale = cerca(e), id = intento;
    toque = null;
    if (!vale || document.hidden || !b.contains(document.elementFromPoint(e.clientX,e.clientY))) return;
    (window.kPause?.setTimeout || setTimeout)(() => {
      if (id !== intento || !b.isConnected || b.disabled || document.hidden ||
          window.kPause?.paused || G.FZ_MANDO?.busy()) return;
      const r = b.getBoundingClientRect();
      if (b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) elegir();
    }, 100);
  });
};
const ask = (html, btns, dis = [], cls = '') => new Promise(res => {
  const o = ovl(`<div class="modal center fz-ask">${html}<div class="fz-btns">${btns.map((b, k) => `<button class="btn ${k ? '' : 'ghost'}" data-k="${k}" ${dis[k] ? 'disabled' : ''}>${b}</button>`).join('')}</div></div>`, cls);
  G.FZ_CUADRO && G.FZ_CUADRO.ask(o);
  let hecho = false;
  $$('[data-k]', o).forEach(b => {
    const elegir = () => {
      if (hecho || b.disabled) return;
      hecho = true;
      o.remove();
      res(+b.dataset.k);
    };
    b.onclick = elegir;
    if (cls === 'fz-bolsa') toqueBolsa(b, elegir);
  });
});
const human = (i) => S.pl[i].kind === 'human', cpuLv = (i) => S.pl[i].lvl ?? 1; // 0 fácil · 1 normal · 2 difícil
const teleport = (i,to) => llegadaColor(cruzarPortal,i,to);
const cruzarPortal = async (i, to) => { const p = S.pl[i]; p.out = 0; if (G.FZ_PORTAL) { try { return await G.FZ_PORTAL.warp({ S, placeAll, focus, sfx, act }, [{ i, to }]); } catch (e) { console.warn('portal', e); p.obj.visible = true; p.obj.scale.setScalar(1); p.pos = to; p.hist = []; placeAll(); focus(i); return; } } S.st.burst(p.obj.position.clone().setY(1), ['#9b6bff', '#fff', '#3dd6ff'], 34, { spd: 5, size: .5 }); sfx.event(); await S.st.tween(250, (k) => p.obj.scale.setScalar(1 - k * .95)); p.pos = to; p.hist = []; placeAll(); focus(i); await sleep(300); await S.st.tween(300, (k) => p.obj.scale.setScalar(.05 + eBack(k) * .95)); p.obj.scale.setScalar(1); S.st.burst(p.obj.position.clone().setY(1), ['#9b6bff', '#fff', '#3dd6ff'], 34, { spd: 5, size: .5 }); };

// dado 3D giratorio: la criatura salta y lo golpea con la cabeza
const DIE_COL = { 1: '#e8453c', 2: '#2f7bff', 3: '#9b4dff', '-1': '#25b46a' };
let dieFont = null; const dieFontLoad = () => dieFont || (dieFont = (async () => { try { const f = new FontFace('KotoDice', 'url(fonts/potta-digits.woff2)'); await f.load(); document.fonts.add(f); } catch (e) {} })());
const dieTex = (n, col = '#e8453c') => canvasTex(256, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  g.fillStyle = 'rgba(0,0,0,.18)'; rr(30, 34, 196, 196, 56); g.fill(); g.fillStyle = '#fbf8f1'; rr(26, 26, 204, 200, 58); g.fill(); g.fillStyle = '#e6e0d4'; rr(26, 190, 204, 36, 30); g.fill(); g.fillStyle = '#fbf8f1'; rr(26, 26, 204, 180, 58); g.fill();
  g.save(); g.translate(128, 136); g.rotate(-.08); g.font = '190px KotoDice, "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 26; g.strokeStyle = '#1a1a1a'; g.strokeText(String(n), 0, 0); g.fillStyle = '#ffd21f'; g.fillText(String(n), 0, 0); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillText(String(n), -4, -6); g.fillStyle = '#ffd21f'; g.fillText(String(n), 0, 0);
  g.restore(); });
// encuadra todas las casillas en la pantalla (vista de mapa clara, de arriba en diagonal)
const fitBoard = (pad = 1.5, tilt = .98) => { const st = S.st, P = S.pts, TH = T(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y = 0; P.forEach(v => { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); y += v.y; }); y /= P.length;
  const rot = st.cam.aspect < .9, c = new TH.Vector3((x0 + x1) / 2, y, (z0 + z1) / 2); // en vertical se mira de lado: el lado largo del tablero queda a lo alto
  const ex = (rot ? z1 - z0 : x1 - x0) / 2 + pad, ez = (rot ? x1 - x0 : z1 - z0) / 2 + pad, v = st.cam.fov * Math.PI / 360, h = Math.atan(Math.tan(v) * st.cam.aspect);
  const top = (document.querySelector('#fzhud') || {}).offsetHeight || 0, H = st.host.clientHeight || innerHeight, use = Math.max(.55, 1 - (top + 60) / H); // deja libre lo que tapan las tarjetas
  const dist = Math.max(ex / Math.tan(h) + ez * Math.cos(tilt) * .9, (ez * Math.sin(tilt) + 2) / (Math.tan(v) * use) * 1.12), dx = rot ? 1 : 0, dz = rot ? 0 : 1, sh = ez * (1 - use) * .9;
  const signo = st.espejoDe===S.board && S.board ? -1 : 1;
  c.x -= signo * dx * sh; c.z -= signo * dz * sh; st.camAt.copy(c); st.camT.set(c.x + signo * dx * dist * Math.cos(tilt), c.y + dist * Math.sin(tilt), c.z + signo * dz * dist * Math.cos(tilt)); st._last = null; };
G.FZ_FIT = () => S && fitBoard(); G._fzFitBoard = (pad, tilt) => S && fitBoard(pad, tilt); // (fiesta-vista.js reemplaza G.FZ_FIT: el mapa libre usa este)
// La vista y el mapa leen los mismos nodos que walk, también al recorrerlos al revés.
// Los indicadores se dibujan en píxeles de pantalla. No se crean texturas por paso.
const routeLayer = (at, routes, goals, goal, panel, wide, overview) => {
  const { st, pts } = S, TH = T(), root = $('#fzov'), layer = document.createElement('div');
  layer.className = 'fz-trace';
  layer.setAttribute('aria-hidden', 'true');
  root.appendChild(layer); root.classList.add('fz-routing');
  const points = new Map(), pins = [], lines = [], signs = [];
  const point = k => {
    if (!points.has(k)) points.set(k, { world: pts[k].clone().setY(tileY(k) + .48) });
    return points.get(k);
  };
  const pin = (k, text, cls, col) => {
    const el = document.createElement('span');
    el.className = cls; el.textContent = text;
    el.style.setProperty('--route', col);
    layer.appendChild(el);
    const q = point(k);
    if (cls !== 'fz-sign') { pins.push({ el, q }); return; }
    const line = document.createElementNS(svg.namespaceURI, 'line');
    line.setAttribute('stroke','#221442'); svg.appendChild(line);
    signs.push({ el, q, line });
  };
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  layer.appendChild(svg);
  if (overview) {
    overview.forEach((d, k) => {
      if (d) pin(k, d, 'fz-dot', d <= 6 ? '#ffdc63' : '#fff');
    });
    S.nodes.forEach((n, k) => {
      if (!S.rev && n.cost) pin(k, S.marks?.[k]?.i===S.cur ? 'Tu peaje · gratis' : 'Peaje ' + n.cost, 'fz-sign', '#ffe483');
      else if (n.tide && !S.tideLow) pin(k, 'Marea alta', 'fz-sign', '#cfe5ff');
    });
  } else {
    // Al unirse dos caminos se conserva una sola marca de llegada con ambas letras.
    const ends = new Map();
    for (const r of routes) {
      const nodes = [at,...r.path].map(point);
      const line = document.createElementNS(svg.namespaceURI, 'polyline');
      line.setAttribute('stroke', r.col);
      const border = line.cloneNode(); border.setAttribute('stroke', '#171342'); border.setAttribute('stroke-width', '11');
      svg.append(border, line); lines.push({ nodes, border, line });
      r.path.slice(0,-1).forEach((k,j) => pin(k, j + 1, 'fz-dot', r.col));
      if (!ends.has(r.land)) ends.set(r.land, []);
      ends.get(r.land).push(r);
    }
    ends.forEach((rs, k) => pin(k, rs.map(r => r.letter).join('·'), 'fz-stop', rs.length > 1 ? '#fff' : rs[0].col));
    if (wide) goals.forEach(k => { if (!ends.has(k) && k !== at) pin(k, goal, 'fz-stop', '#fff1bb'); });
  }
  const origin = point(at);
  if (overview) pin(at, 'Tú', 'fz-stop', '#fff');
  const urbano = !!S.sby && !overview && localStorage.kFzCam !== '0';
  if (urbano) {
    layer.classList.add('fz-ciudad');
    pin(at,'Tú','fz-origen','#ffe28b');
  }
  // Encuadrar el recorrido entero en el hueco sobre los botones. Proyectar el
  // relieve en los ejes de la cámara evita que una ladera o un puente recorten la meta.
  const frame = () => {
    const W = layer.clientWidth, H = layer.clientHeight, f = H / (2 * Math.tan(st.cam.fov * Math.PI / 360));
    // En teléfonos apaisados la ficha se coloca al lado. Reservamos solo
    // su columna para que los pasos no se amontonen sobre una franja baja.
    const lado = getComputedStyle(panel).getPropertyValue('--fz-lateral').trim() === '1';
    const pad = lado ? 32 : W < 540 ? 38 : 56;
    const top = lado ? 67 : Math.min(120,H*.23);
    const bottom = lado ? H - pad : Math.max(top + 90, H - panel.offsetHeight - pad - 16);
    const margen = lado ? parseFloat(getComputedStyle(panel.parentElement).paddingRight) || 0 : 0;
    const reserva = lado ? panel.offsetWidth + margen : 0;
    const tilt = urbano ? 1.365 : wide ? 1.18 : 1;
    const yaw = st.orbOn ? (st.orb?.yaw || 0) + (st.rumboLago?.() || 0) : 0;
    const right = new TH.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const axis = new TH.Vector3(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt));
    const up = new TH.Vector3().crossVectors(axis, right);
    const sample = [...points.values()].map(({world:v}) => [v.dot(right),v.dot(up),v.dot(axis)]);
    // Rectángulo permitido para el centro óptico a una distancia dada.
    let cx, cy, near = Math.max(...sample.map(v => v[2])) + (wide ? 12 : 9), far = near + 150;
    for (let j = 0; j < 12; j++) {
      const depth = (near + far) / 2;
      let x0 = -Infinity, x1 = Infinity, y0 = -Infinity, y1 = Infinity;
      for (const [x,y,z] of sample) {
        const d = (depth - z) / f, dx = (W/2 - pad) * d;
        x0 = Math.max(x0, x - dx + reserva * d); x1 = Math.min(x1, x + dx);
        y0 = Math.max(y0, y + (top - H/2) * d); y1 = Math.min(y1, y + (bottom - H/2) * d);
      }
      if (x0 <= x1 && y0 <= y1) { far = depth; cx = (x0 + x1)/2; cy = (y0 + y1)/2; }
      else near = depth;
    }
    if (cx == null) { fitBoard(); return; }
    const target = right.multiplyScalar(cx).addScaledVector(up,cy);
    const depth = origin.world.dot(axis), dist = far - depth;
    target.addScaledVector(axis,depth);
    // Se conserva la orientación manual. Se reajusta el zoom solo para esta vista.
    const z = st.orbOn && st.orb ? st.orb.zoom : 1, t = st.orbOn && st.orb ? st.orb.tilt : 1;
    st.look(target,dist*Math.cos(tilt)/(st.portrait ? 1.3 : 1)/z,dist*Math.sin(tilt)/(st.portrait ? 1.25 : 1)/z/t);
    if (urbano) {
      st._last.urbana=true;
      st._last.trazado=Array.from(points.values(),q=>q.world);
    }
  };
  const v = new TH.Vector3();
  let w, h, footer;
  // Un peaje se señala con una línea para dejar legible el número de esa casilla.
  const placeSigns = () => {
    const avoid = pins.map(({q}) => ({x:q.x,y:q.y,r:q===origin?28:17,u:q===origin?28:17}));
    for (const {el,q,line} of signs) {
      const r = el.offsetWidth/2 + 5, u = el.offsetHeight/2 + 6;
      let x = q.x, y = q.y, best = Infinity;
      for (let step=1; step<=5 && best>=250; step+=.55) for (let j=0; j<16; j++) {
        const dx = Math.sin(j*Math.PI/8), dy = Math.cos(j*Math.PI/8);
        const a = Math.max(r, Math.min(w-r, q.x + dx*(r+20)*step));
        const b = Math.max(u+58, Math.min(h-u-footer-24, q.y + dy*(u+20)*step));
        let score = Math.hypot(a-q.x,b-q.y);
        for (const m of avoid) if (Math.abs(m.x-a)<m.r+r && Math.abs(m.y-b)<m.u+u) score += 250;
        if (score < best) { best = score; x = a; y = b; }
      }
      avoid.push({x,y,r,u});
      line.setAttribute('x1',q.x); line.setAttribute('y1',q.y);
      line.setAttribute('x2',x); line.setAttribute('y2',y);
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    }
  };
  const draw = () => {
    const W = layer.clientWidth, H = layer.clientHeight;
    if (W !== w || H !== h || footer !== panel.offsetHeight) {
      w = W; h = H; footer = panel.offsetHeight;
      if (overview) fitBoard(); else frame();
    }
    let changed = false;
    points.forEach(q => {
      v.copy(q.world).project(st.cam);
      const x = Math.round((v.x+1)*w/2), y = Math.round((1-v.y)*h/2);
      if (q.x !== x || q.y !== y) changed = true;
      q.x = x; q.y = y;
    });
    if (!changed) return;
    if (signs.length) placeSigns();
    for (const {nodes,line,border} of lines) {
      const xy = nodes.map(q => q.x + ',' + q.y).join(' ');
      line.setAttribute('points',xy); border.setAttribute('points',xy);
    }
    for (const {q,el} of pins) el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-50%)`;
  };
  draw();
  if (urbano) st.proyectarCruce=()=>{st.cam.updateMatrixWorld();draw();};
  else st.upd.push(draw);
  return () => {
    if(urbano) {
      delete st.proyectarCruce;
      if(st._last) delete st._last.trazado;
    }
    const k = st.upd.indexOf(draw); if (k >= 0) st.upd.splice(k,1);
    layer.remove(); root.classList.remove('fz-routing');
  };
};
// El mismo plano se abre desde el dado, el cruce y el botón de mapa del mando.
const explorar = async opt => {
  if (!G.FZ_MAPA || !G.FZ_MANDO) return false;
  return new Promise(res => {
    if (!G.FZ_MANDO.map(false,{ ...opt, done: () => res(true) })) res(false);
  });
};
const mapPeek = async i => {
  if (await explorar({i})) return;
  const p = S.pl[i], vis = S.pl.map(q => q.obj?.visible);
  S.pl.forEach(q => { if (q.obj) q.obj.visible = true; });
  const seen = new Map([[p.pos,0]]), q = [p.pos];
  for (const at of q) {
    const d = seen.get(at); if (d >= 18) continue;
    for (const k of nexts(at)) {
      if (seen.has(k) || (S.nodes[k].tide && !S.tideLow)) continue;
      seen.set(k,d+1); q.push(k);
    }
  }
  const b = document.createElement('button'); b.className = 'fz-roll fz-peekbk';
  b.innerHTML = G.FZ_JUICE?.backBtn?.('Volver a mi turno','Números de paso') || 'Volver a mi turno';
  $('#fzov').appendChild(b);
  const clear = routeLayer(p.pos, [], [], '', b, true, seen);
  try { await new Promise(r => b.onclick = r); }
  finally {
    clear(); b.remove();
    if (S) { S.pl.forEach((q,j) => { if (q.obj) q.obj.visible = vis[j]; }); focus(i); }
  }
};
const roundBox = (s) => { const TH = T(), g = new TH.BoxGeometry(s, s, s, 6, 6, 6), P = g.attributes.position, v = new TH.Vector3(); for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); const n = v.clone().normalize().multiplyScalar(s * .72); v.lerp(n, .42); P.setXYZ(k, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
let fsF = null; const C0 = { tone: (...a) => tone(...a) };
const KNUM = (n) => { const d = '〇一二三四五六七八九'; if (n <= 10) return n === 10 ? '十' : d[n]; return (n >= 20 ? d[Math.floor(n / 10)] : '') + '十' + (n % 10 ? d[n % 10] : ''); };
const paintSteps = (g, n, col) => { // Mario: números de pasos bonitos, estilo japonés (sello redondo, cifra con pincel y su kanji)
  g.clearRect(0,0,256,256);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(128, 136, 112, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#fff8e6'; g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(128, 128, 94, 0, 7); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `${n > 9 ? 116 : 140}px KotoDice, "Baloo 2", system-ui, sans-serif`;
  g.lineWidth = 18; g.strokeStyle = '#1a1a1a'; g.strokeText(String(n), 128, 112); g.fillStyle = '#fff'; g.fillText(String(n), 128, 112);
  g.font = '900 40px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif'; g.lineWidth = 8; g.strokeText(KNUM(n) + '歩', 128, 196); g.fillStyle = '#ffe27a'; g.fillText(KNUM(n) + '歩', 128, 196);
};
const stepBadge = (i, n, from) => {
  const TH = T(), { st, pts } = S, p = S.pl[i], tint = COLS[i];
  const sprite = (map, order) => {
    const s = new TH.Sprite(new TH.SpriteMaterial({ map, transparent:true, depthWrite:false, depthTest:false }));
    s.renderOrder = order;
    return s;
  };
  const sp = sprite(canvasTex(256,256,g=>paintSteps(g,n,tint)),20);
  const pointer = sprite(canvasTex(128,128,g=>{
    g.beginPath(); g.moveTo(64,12); g.lineTo(114,105); g.lineTo(64,85); g.lineTo(14,105); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 19; g.strokeStyle = '#251634'; g.stroke();
    g.lineWidth = 9; g.strokeStyle = '#fffaf0'; g.stroke();
    const gold = g.createLinearGradient(0,15,0,100);
    gold.addColorStop(0,'#fffeb9'); gold.addColorStop(.54,'#ffda38'); gold.addColorStop(1,'#f2891b');
    g.fillStyle = gold; g.fill();
  }),21);
  // El pivote queda en el centro del sello. La punta gira fuera del número.
  pointer.center.set(.5,-1.02); pointer.scale.setScalar(.42);
  pointer.visible = false; sp.add(pointer); st.s.add(sp);
  const data = sp.userData, start = performance.now(), target = new TH.Vector3();
  const a = new TH.Vector3(), b = new TH.Vector3();
  let origin, destination, pulse = -Infinity, closing = false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const follow = () => {
    const o = p.obj;
    if (!o || !sp.parent) return;
    const now = performance.now(), h = o.userData.h || 1.3;
    target.copy(o.position); target.y += (o.userData.flyer ? 1.96 : 1.05)*h + 1.05;
    const k = from && !reduced ? Math.min(1,(now-start)/420) : 1;
    if (k < 1) sp.position.lerpVectors(from,target,1-Math.pow(1-k,3));
    else sp.position.copy(target);
    if (!closing) {
      const beat = reduced ? 0 : Math.sin(Math.PI*Math.min(1,(now-pulse)/210));
      sp.scale.setScalar(1.5*(1+.07*beat)*(reduced ? 1 : eBack(Math.min(1,(now-start)/320))));
    }
    if (pointer.visible) {
      // Proyectar los dos extremos evita invertir la flecha al girar la cámara,
      // y mantiene el rumbo al pasar de largo junto a otro jugador.
      a.copy(origin).project(st.cam); b.copy(destination).project(st.cam);
      const dx = (b.x-a.x)*st.cam.aspect, dy = b.y-a.y;
      if (Math.hypot(dx,dy) > 1e-5) pointer.material.rotation = Math.atan2(-dx,dy);
    }
  };
  data.n = n;
  if(from&&S.mec?.sora)data.rutaSora=true;
  if(st.neo)st.neo.pasos=data;
  data.point = (at,to) => {
    origin = pts[at]; destination = pts[to];
    pointer.visible = !!(origin && destination && !closing);
  };
  data.set = m => {
    pointer.visible = false;
    if (closing || m === data.n) return;
    data.n = m; pulse = performance.now();
    const tex = sp.material.map;
    paintSteps(tex.image.getContext('2d'),m,tint);
    tex.needsUpdate = true;
  };
  data.off = async () => {
    if (closing) return;
    if(st.neo?.pasos===data)delete st.neo.pasos;
    closing = true; pointer.visible = false;
    if (!reduced && sp.parent) await st.tween(220,k=>{ sp.material.opacity = 1-k; });
    const j = st.upd.indexOf(follow);
    if (j >= 0) st.upd.splice(j,1);
    sp.removeFromParent();
    for (const s of [sp,pointer]) { s.material.map.dispose(); s.material.dispose(); }
  };
  follow(); st.upd.push(follow);
  return sp;
};
const DIE_Q = { 3: [0, 1, 0, 0], 4: [0, 1, 0, Math.PI], 1: [0, 1, 0, -Math.PI / 2], 6: [0, 1, 0, Math.PI / 2], 2: [1, 0, 0, Math.PI / 2], 5: [1, 0, 0, -Math.PI / 2] };
const frontFace = (die) => { const v = S.st.cam.position.clone().sub(die.position).applyQuaternion(die.quaternion.clone().invert()), a = [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)], k = a.indexOf(Math.max(...a)); return [[1, 6], [2, 5], [3, 4]][k][[v.x, v.y, v.z][k] >= 0 ? 0 : 1]; }; // cara que mira a la cámara (orden de caras: +x 1, −x 6, +y 2, −y 5, +z 3, −z 4)
const dieFace = (die, n) => { const TH = T(), d = new TH.Object3D(); d.position.copy(die.position); d.lookAt(S.st.cam.position); const [x, y, z, a] = DIE_Q[n]; return d.quaternion.clone().multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(x, y, z), a)); };
// Una trayectoria para el objetivo y el ojo. Interpolar la distancia y el
// ángulo evita atravesar al personaje al venir de la cara opuesta del mapa.
const enlaceCamara = (st, ms, acompana, arco = 0) => {
  const destino = st._last, fin = st.camAt.clone(), inicio = (st._la || st.camAt).clone();
  const ojo = st.camP.clone().sub(inicio), nuevo = st.camT.clone().sub(fin);
  ojo.y += st._lift || 0;
  const a = Math.atan2(ojo.x, ojo.z), giro = angTo(a, Math.atan2(nuevo.x, nuevo.z)) - a;
  const r0 = Math.hypot(ojo.x, ojo.z), r1 = Math.hypot(nuevo.x, nuevo.z);
  const cuadro = k => {
    // Ceder el control al girar la cámara con la mano o al consultar el mapa.
    if (st._last !== destino || st.dead) return;
    const angulo = a + giro * k, r = r0 + (r1 - r0) * k;
    st.camAt.lerpVectors(inicio, fin, k);
    st.camT.set(Math.sin(angulo) * r, ojo.y + (nuevo.y - ojo.y) * k + arco * 4 * k * (1 - k), Math.cos(angulo) * r).add(st.camAt);
    st.camP.copy(st.camT);
    if (st._la) st._la.copy(st.camAt);
    st._lift = 0;
    if (acompana) acompana(k);
  };
  if (calmMini() || localStorage.kFzCam === '0') { cuadro(1); return Promise.resolve(); }
  cuadro(0);
  return st.tween(ms, cuadro, miniEase);
};
// Durante el saludo compartimos el encuadre con quien responde. Al aterrizar
// queda aire sobre la cabeza para la moneda antes de que llegue al marcador.
const planoFicha = (i, vecino, premio = false) => {
  const st = S.st, o = S.pl[i].obj, orb = st.orb;
  if (st.free) return;
  const manual = orb && (orb.yaw || orb.zoom !== 1 || orb.tilt !== 1);
  if (!st.orbOn || manual || calmMini() || localStorage.kFzCam === '0' || st.s !== S.board) {
    if (!premio) focus(i);
    return;
  }
  const centro = o.position.clone(), recorrido = centro.distanceTo(st._la || st.camAt);
  // Aunque ya se hayan saludado, si comparten casilla no ocultar al que
  // queda detrás. La bisectriz se calcula una sola vez, nunca sobre la malla.
  const grupo = [o];
  if (vecino) grupo.push(vecino);
  for (const p of S.pl) {
    if (!p.out && p.pos === S.pl[i].pos && p.obj.visible && !grupo.includes(p.obj) &&
        o.position.distanceToSquared(p.obj.position) < 1.9) grupo.push(p.obj);
  }
  let angulo = premio ? .24 : -.23;
  if (grupo.length > 1) {
    const b = grupo[1].position, dx = b.x - centro.x, dz = b.z - centro.z;
    // La perpendicular más cercana al frente separa las dos siluetas.
    angulo = Math.max(-1.04, Math.min(1.04, Math.atan2(dx < 0 ? dz : -dz, Math.abs(dx))));
    for (let j = 1; j < grupo.length; j++) centro.lerp(grupo[j].position, 1 / (j + 1));
  }
  const sen = Math.sin(angulo), cos = Math.cos(angulo);
  const tan = Math.tan(st.cam.fov * Math.PI / 360);
  // Reservar el arco del vuelo de Hakuryū, sin perseguir sus bigotes con
  // la cámara. En la llegada queda sitio para el salto y la ficha flotante.
  const vuelo = grupo.some(g => g.userData.flyer);
  const alto = Math.max(...grupo.map(g => g.userData.h || 1.5));
  centro.y += premio ? Math.max(1.31, alto * .89) : alto * (vuelo ? .83 : .55);
  let fondo = Math.max(3, (premio ? 2.04 : vuelo ? 1.93 : alto * 1.04) / tan);
  for (const g of grupo) {
    const dx = g.position.x - centro.x, dz = g.position.z - centro.z;
    const radio = g.userData.flyer ? 1.04 * alto : Math.max(.54 * alto, (g.userData.w || 0) * .59);
    const ancho = Math.abs(dx * cos - dz * sen) + radio;
    const avance = dx * sen + dz * cos + radio * .43;
    fondo = Math.max(fondo, avance + ancho / (tan * st.cam.aspect * .91));
  }
  const alza = fondo * (premio ? .34 : vuelo ? .31 : .22);
  st.look(centro, fondo * cos / (st.portrait ? 1.3 : 1), alza / (st.portrait ? 1.25 : 1), fondo * sen, { fichas: grupo });
  const inicio = o.rotation.y;
  const frente = angTo(inicio, Math.atan2(st.camT.x - o.position.x, st.camT.z - o.position.z));
  const ms = premio ? 740 : 760 + Math.min(300, recorrido * 11);
  const arco = Math.min(9, Math.max(0, recorrido - 5) * .29);
  enlaceCamara(st, ms, k => {
    if (!vecino) o.rotation.y = inicio + (frente - inicio) * k;
  }, arco);
};
const separacionDado = 1.78;
// Carrusel de dos o tres. La posición de contacto es siempre (0,0,0)
// respecto de la ficha. Las caras siguen girando sobre su propio eje.
const carruselDado = (n,d,paso,fila,out) => {
  if(n===1)return out.set(0,0,0);
  const doble=n===2, a=(d-paso)*2*Math.PI/n;
  const fondo=1-Math.cos(a);
  const x=doble?.5*separacionDado*fondo+1.18*Math.sin(a):2.06*Math.sin(a);
  // En la última vuelta, ordenar por el lado que ya ocupa cada dado.
  // No cruzar el que está más lejos a través del que acaba de parar.
  const destino=doble?(d?-.5:.5):[1,-1,0][d];
  return out.set(x+(destino*1.4-x)*fila,.51*fondo*(1-fila),-1.18*fondo*(1-fila));
};
const planoDado = (i, nd, lento) => {
  const st = S.st, obj = S.pl[i].obj;
  const centro = obj.position.clone();
  centro.y += lento ? 2.48 : 2.22;
  // Reserva espacio para las esquinas del cubo en giro y el número elevado.
  const tan = Math.tan(st.cam.fov * Math.PI / 360);
  const ancho = (nd>1 ? nd===2 ? 2.4 : 2.08 : 0) + 1.14;
  const fondo = Math.max(6.6, .65 + ancho / (.88 * tan * st.cam.aspect),
    .55 + (lento ? 2.91 : nd>1 ? 2.68 : 2.39) / (.87 * tan));
  // Los dados están alineados con el eje X. Una vista lateral los solaparía.
  st.look(centro, fondo, 1.3);
  st.camT.copy(centro); st.camT.y += 1.3; st.camT.z += fondo;
  const desde = obj.rotation.y, hasta = angTo(desde, 0);
  const plano = { vista: st._last, centro, fondo, frente: hasta, listo: false };
  enlaceCamara(st, 620, k => { obj.rotation.y = desde + (hasta - desde) * k; })
    .then(() => { plano.listo = true; });
  return plano;
};
// Velocidad de caída parabólica y un apoyo blando, sin aplastar el modelo.
// Hermite en el último quinto para llegar al suelo con velocidad cero.
const alturaRegreso = k => {
  if (k <= .8) return 1 - k * k;
  const t = (k - .8) * 5;
  return (1 - t) * (1 - t) * (.36 + .4 * t);
};
const rollDice = async (i, nd0) => { // Mario: al golpear el dado solo se ve ese personaje
  const hid = S.pl.filter((q, j) => j !== i && q.obj && q.obj.visible).map(q => q.obj); hid.forEach(o => { o.visible = false; });
  const u=S.pl[i].obj.userData;
  const neon=S.st.neo;
  try { return await rollDice0(i, nd0); } finally { if(neon)delete neon.dado;delete u.compasDado; hid.forEach(o => { o.visible = true; }); } };
// Mario 2026-12-31: cada dado empieza en una postura al azar. Antes todos
// arrancaban en la misma cara y giraban igual, y a la compu, que espera un
// tiempo parecido en cada golpe, le salían muchos dobles. Con un giro inicial
// uniforme y dos vueltas (mundo y cuerpo), en cualquier instante las seis
// caras son igual de probables y un dado no depende del otro.
let GIRO_DADO = null;
const orientarDado = die => {
  const u = Math.random(), a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u), s = Math.sqrt(u);
  die.quaternion.set(r * Math.sin(a), r * Math.cos(a), s * Math.sin(b), s * Math.cos(b));
};
const girarDado = (die, x, y) => {
  const q = GIRO_DADO ||= new (T().Quaternion)();
  die.quaternion.premultiply(q.set(Math.sin(x / 2), 0, 0, Math.cos(x / 2)));
  die.quaternion.multiply(q.set(0, Math.sin(y / 2), 0, Math.cos(y / 2))).normalize();
};
const rollDice0 = async (i, nd0) => { // Mario (2026-12-17, videos de referencia): acabado de consola. Mira el dado girar, se agacha, salta, lo golpea (destello, aro de luz, estrellas), el número brilla, el dado revienta y el personaje reacciona
  G.FZ_GOLPE?.preparar(S.st);
  const slow = nd0 < 0, nd = slow ? 1 : nd0, TH = T(), p = S.pl[i], dice = [], vals = [], J = G.FZ_JUICE, o0 = p.obj;
  // El motivo es efímero. Nunca se guarda con la ficha ni se hereda al repetir.
  const origenDado = S.st.origenDado;
  delete S.st.origenDado;
  await dieFontLoad(); const dcol = DIE_COL[String(nd0)] || DIE_COL[1], DZ = G.FZ_DADOS, dth = DZ ? DZ.theme() : null; // Mario 2026-12-18: cada tablero tiene su dado (fiesta-dados.js)
  // cámara baja y de frente: el dado gira arriba de su cabeza y el personaje lo mira
  const st = S.st, reducido = calmMini(), cine = !reducido && localStorage.kFzCam !== '0';
  st.rostrosMesa?.marcar(i,'prepara');
  let plano = planoDado(i, nd, slow);
  // Hasta decidir la cara, sólo acompañar con la mirada de cámara.
  // Cambiar la posición del ojo alteraría frontFace y el resultado.
  const propio = () => cine && plano.listo && st._last === plano.vista && !st.dead && !st.free;
  const seguir = (dx, k) => {
    if (!propio()) return;
    st.camAt.copy(plano.centro);
    st.camAt.y += .22 * k;
    st.camAt.x += dx * .1 * k;
    if (st._la) st._la.copy(st.camAt);
  };
  o0.userData.gaze = 1; o0.userData.lean = .1;
  for (let d = 0; d < nd; d++) { const die = DZ ? DZ.make(dth, st) : new TH.Mesh(roundBox(1.2), [1, 6, 2, 5, 3, 4].map(n => new TH.MeshStandardMaterial({ map: dieTex(n, dcol), roughness: .32, metalness: .02 }))); die.castShadow = true; orientarDado(die); S.st.s.add(die); dice.push(die);
    const halo = new TH.Sprite(new TH.SpriteMaterial({ map: S.st.glow, color: dth ? dth.glow : dcol, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); halo.scale.setScalar(3.4); halo.material.opacity = .55; S.st.s.add(halo); die.userData.halo = halo; }
  const bx = o0.position.x, by = o0.position.y, bz = o0.position.z; // el dado se queda fijo en el aire: no sigue al personaje cuando brinca (Mario: parecía que el dado también saltaba)
  // Brenda 2026-12-18: «dado lento»: gira despacio (antes 9-11 rad/s) para poder atinarle al número
  // Mario 2026-12-18: al golpearlo rebota con física (sube, cae y se asienta como resorte) y se inclina un poco; los otros dados también se mueven (DZ.kickOff)
  const relativo = new TH.Vector3();
  let paso=0,fila=0;
  // El filtro de fiesta-scene2 despeja el eje central cada cuadro. Con
  // varios dados también hay que despejar el fondo de la órbita.
  const laterales = [];
  if (nd > 1 && S.occ && localStorage.kFzOcc !== '0') {
    const caja = new TH.Box3(), lado = 3.28;
    for (const arbol of S.occ) {
      const q = arbol.position;
      if (q.z < bz - 3.4 || q.z > bz + plano.fondo + 4 || Math.abs(q.x - bx) > lado + 4) continue;
      caja.setFromObject(arbol);
      if (caja.max.z > bz - 2.5 && caja.min.x < bx + lado && caja.max.x > bx - lado &&
          caja.max.y > by + .5 && caja.min.y < by + 5.8) laterales.push(arbol);
    }
  }
  const corona = DZ?.corona?.();
  let spin = true, esperaJugador = false, flexion = 0;
  const animar = !reducido && G.FZ_ANIM?.prepararDado?.(o0.userData.pj,slow,S.round+i);
  const f = (t, dt) => {
    if (st._last === plano.vista && !st.free) {
      for (const arbol of laterales) arbol.visible = false;
    }
    if (animar && esperaJugador && !st.free && !st.render2 && plano.vista===st._last) {
      const lado = 0;
      const movimiento=o0.userData.compasDado=animar(dt,vals.length,lado,flexion);
      if (movimiento.llama && human(i)) G.FZ_OIDO?.esperaDado?.(S,i,movimiento.voz);
    } else if(o0.userData.compasDado) delete o0.userData.compasDado;
    dice.forEach((die, d) => {
      if (!die.parent) return;
      carruselDado(nd,d,paso,fila,relativo);
      const px=bx+relativo.x+(die.userData.gx||0), py=by+3.6+relativo.y, pz=bz+relativo.z,
        hl = die.userData.halo, ko = DZ ? DZ.kickOff(die) : null, ky = ko ? ko.y : 0;
    if (hl) {
      const actual = d === vals.length;
      if (corona && actual && hl.material.map !== corona) {
        hl.material.map = corona; hl.material.color.set(0xffffff);
        hl.material.blending = TH.NormalBlending;
      }
      hl.position.set(px, py + ky, pz - .35);
      if (corona && hl.material.map === corona) {
        const pulso = reducido ? 0 : Math.sin(t * 3 + d);
        hl.material.rotation = reducido ? 0 : -.18 + pulso * .16;
        hl.material.opacity = actual ? 1 : nd === 1 ? .88 : .36;
        hl.scale.setScalar(actual ? (nd === 1 ? 2.96 : 2.72) + .06 * pulso : nd === 1 ? 2.64 : 2.14);
      } else hl.scale.setScalar(3.2);
    }
    if (die.userData.n) { die.position.set(px, py + ky + Math.sin(t * 2 + d) * .08, pz); const qb = die.userData.qb || (die.userData.qb = die.quaternion.clone()); qb.slerp(dieFace(die, die.userData.n), Math.min(1, dt * 9)); die.quaternion.copy(qb); if (ko) die.quaternion.premultiply(ko.q); return; } if (die.userData.sq) { die.position.set(px, py + ky, pz); return; } if (!spin) return; /* Mario 2026-12-19: solo el dado lento gira despacio; los demás, rápido como antes (9-11 rad/s) */ girarDado(die, dt * (slow ? 1.7 + d * .3 : 9 + d * .6), dt * (slow ? 2.3 - d * .3 : 11 - d * .6)); die.position.set(px, py + ky + Math.sin(t * 3 + d) * .12, pz); }); }; S.st.upd.push(f);
  for (let d = 0; d < nd; d++) {
    let face = 1 + ri(6), fs = null, ft = null; if (slow) { fs = emojiSprite(String(face), 1.2, COLS[i]); S.st.s.add(fs); ft = setInterval(() => { if (window.kPause?.paused) return; face = face % 6 + 1; { const ns = emojiSprite(String(face), 1.2, COLS[i]), old = fs.material.map; fs.material.map = ns.material.map; ns.material.dispose(); old && old.dispose(); } sfx.beep && C0.tone(500 + face * 60, 0, .05, 'sine', .05); }, 700); S.st.upd.push(fsF = () => { if (fs.parent) fs.position.copy(dice[0].position).add(new TH.Vector3(0, 1.1, 0)); }); }
    if(st.neo)st.neo.dado=()=>dice.map((die,j)=>vals[j]??(slow?face:frontFace(die)));
    const stopDrum = slow ? () => {} : J.drum();
    esperaJugador=true;flexion=0;
    if (human(i)) await J.waitHit(slow ? 'Salta en tu número' : nd > 1 ? `¡Golpea! ${d + 1}/${nd}${origenDado ? '<small>'+esc(origenDado)+'</small>' : ''}` : '¡Golpea!', d === 0 && !G.FZ_SORA?.activo(S,i)&&!G.FZ_MIYAJIMA?.activo?.(S,i) && !G.FZ_ZONAS?.activo(S) ? async () => {
      const st = S.st;
      await mapPeek(i);
      if (S && S.st === st) plano = planoDado(i, nd, slow);
    } : null);
    else await sleep(slow ? 700 + ri(2800) : 600 + ri(400));
    stopDrum(); if (slow) { clearInterval(ft); }
    const die = dice[d], o = p.obj, x0 = o.position.x, y0 = o.position.y, tilt = o.rotation.x;
    // El dado mide 1,2 y gira a 3,6 del suelo. El salto llega a la cara inferior.
    // El apoyo permanece fijo hasta el despegue, también con dos y tres dados.
    const dx = bx - x0;
    // Reserva tres décimas para el giro de las esquinas y la elevación del propio clip.
    // El hocico del dragón ya flota sobre la casilla. Su empuje evita
    // sumar un segundo salto al resorte que arrastra la cabeza y la cola.
    const rise = o.userData.flyer ? .64 : Math.max(.6, 2.7 - (o.userData.h || 1.4));
    const acompanar = propio();
    const banco = o.rotation.z;
    const gesto = reducido ? 0 : o.userData.flyer ? .58 : 1;
    const puno = !reducido && o.userData.golpe?.(0), GL = G.FZ_ANIM?.GOLPE, GP = G.FZ_GOLPE;
    await st.tween(puno ? 150 : 130, k => {
      flexion=k;
      if (puno) o.userData.golpe(GL.salto * k);
      o.userData.gaze = 1 - .42 * k;
      o.rotation.x = tilt + .11 * gesto * k;
    }, miniEase);
    esperaJugador=false;delete o.userData.compasDado;
    J.voice(i, 'hup'); if (!puno) act(o, o.userData.flyer ? 'push' : 'jump', .9);
    await S.st.tween(190, k => {
      if (puno) o.userData.golpe(GL.salto + (GL.toca - GL.salto) * k);
      const u = k * k * (3 - 2 * k), arco = 4 * k * (1 - k);
      o.userData.gaze = .58 - .18 * u;
      o.rotation.x = tilt + gesto * (.11 * (1 - u) - .055 * arco);
      o.rotation.z = banco - gesto * .057 * dx * arco;
      o.position.x = x0 + dx * u;
      // Con el puño, llegar arriba todavía con velocidad: así pega y no sólo toca.
      o.position.y = y0 + (puno ? (rise + .16) * k * (1.45 - .45 * k) : rise * k * (2 - k));
      if (acompanar) seguir(dx, u);
    }, t => t);
    o.userData.hitK = 1; spin = false;
    if (DZ) DZ.impact(die, o, d, nd, dice);
    else {
      sfx.hit();
      if (!reducido) {
        J.shock(die.position.clone(), '#ffffff', 3.4, 380);
        J.stars(die.position.clone(), 9, ['#ffd45a', '#ffffff', COLS[i]]);
      }
    }
    // Mario: el dado NO salta: se queda en su lugar, se aplasta con el golpe y regresa a su forma como gelatina
    const front = frontFace(die); // Mario: al pegarle se detiene y vale el número que quedó al frente
    die.userData.sq = 1; spin = false;
    // El puño y el dado se quedan pegados un instante, el dado se aplasta contra el golpe y sale hacia arriba con un estirón.
    if (GP) { await S.st.tween(80, (k) => { GP.deforma(die, GP.contacto(k)); if (puno) o.userData.golpe(GL.toca); }, k => k);
      S.st.tween(620, (k) => GP.deforma(die, GP.resorte(k)), (k) => k).then(() => { GP.deforma(die, 0); die.userData.sq = 0; }); }
    else { die.userData.sq = 0; }
    await sleep(60); spin = true;
    const n = slow ? face : front; if (slow) { S.st.s.remove(fs); try { fs.material.map && fs.material.map.dispose(); fs.material.dispose(); } catch (_) { } const fi = S.st.upd.indexOf(fsF); if (fi >= 0) S.st.upd.splice(fi, 1); } vals.push(n); S.st.burst(die.position.clone(), ['#ffd45a', '#fff', COLS[i]], 26, { spd: 6, size: .5, life: 600 }); die.userData.n = n; J.reveal(n); // el dado se queda mostrando el número que salió
    // Empieza después de fijar el número. Nunca se pide otro golpe
    // durante el relevo. En movimiento reducido el cambio es directo.
    if(reducido)paso=Math.min(nd-1,d+1);
    await S.st.tween(310, k => {
      if(!reducido && d+1<nd)paso=d+miniEase(k*.76);
      const u = 1 - k * k * (3 - 2 * k);
      if (puno) o.userData.golpe(GL.toca + (GL.suelo - GL.toca) * k);
      o.position.x = x0 + dx * u;
      o.position.y = y0 + (puno ? rise + .16 : rise) * alturaRegreso(k);
      o.rotation.z = banco + gesto * .038 * dx * 4 * k * (1 - k);
      o.rotation.x = tilt + gesto * .074 * Math.sin(Math.PI * k) ** 2;
      o.userData.gaze = 1 - .6 * u;
      if (acompanar) seguir(dx, u);
    }, t => t);
    o.rotation.x = tilt; o.rotation.z = banco; if (puno) o.userData.golpe();
    o.position.set(x0, y0, o.position.z); sfx.land();
    if (!reducido && !o.userData.flyer) J.dust(o.position.clone(), 6);
    o.userData.hitK = .35;
    if(!reducido && d+1<nd)await st.tween(98,k=>{paso=d+miniEase(.76+.24*k);},k=>k);
    o.userData.gaze = 1;
  }
  const tot = vals.reduce((a, b) => a + b, 0), avg = tot / nd, tri = nd === 3 && new Set(vals).size === 1, dbl = !!(nd > 1 && !slow && new Set(vals).size < nd && DZ && DZ.dragon), bonus = tri ? 10 : 5;
  if(nd>1){
    await st.tween(260,k=>{fila=k;},miniEase);
    if(DZ&&!dbl)await DZ.clack(nd===2?[dice[1],dice[0]]:[dice[1],dice[2],dice[0]]);
  }
  // Usar el tiempo de lectura para aproximarse al personaje y al número.
  // No intervenir en el plano especial del dragón ni en la cámara manual.
  const lectura = nd > 1 ? 650 : 520;
  if (!dbl && propio()) {
    const ojo = st.camT.clone(), aspecto = st.cam.aspect;
    const avance = nd > 1 && st.portrait ? .32 : .68;
    await st.tween(lectura, k => {
      if (!propio() || st.cam.aspect !== aspecto) return;
      st.camT.copy(ojo); st.camT.z -= avance * k; st.camT.y -= .42 * k;
      st.camP.copy(st.camT);
    }, miniEase);
  } else await sleep(lectura);
  if (nd > 1 && plano.listo) o0.rotation.y = plano.frente;
  // el dado revienta en pedacitos y el número baja a la cabeza del personaje; con dobles (o triples) sale el Dragón (Mario 2026-12-18)
  let at0 = dice[0].position.clone(); dice.forEach(die => { const hl = die.userData.halo; if (hl) S.st.s.remove(hl), hl.material.dispose(); }); { const j = S.st.upd.indexOf(f); if (j >= 0) S.st.upd.splice(j, 1); }
  if (dbl) { let r = null; try { r = await DZ.dragon({ i, dice, vals, th: dth, bonus }); } catch (e) { console.warn('dragón', e); dice.forEach(die => J.shatter(die, dth.chip)); } if (!S) return { n: tot, num: null }; if (r) at0 = r; }
  else dice.forEach(die => { if (DZ) DZ.burst(dth, die.position.clone(), 12, .9); J.shatter(die, dth ? dth.chip : dcol); });
  if(st.neo)delete st.neo.dado;
  const num = stepBadge(i, tot, at0); o0.userData.gaze = 0; o0.userData.lean = 0;
  // reacción según lo que salió
  const celebra = dbl || avg >= 4.5, bajo = !celebra && avg <= 2;
  st.rostrosMesa?.marcar(i,celebra?'pleno':bajo?'corto':'avanza');
  // El recorrido empieza en 700 ms. Dejar que la cara termine el gesto
  // aunque el cuerpo ya haya enlazado con caminar.
  if(!celebra && localStorage.kFzVida!=='0'){
    const u=o0.userData,expresar=u.expresionMini||(u.pj==='hakuryu'?u.mood:null);
    expresar?.(bajo?'sad':'smile',1.84);
  }
  if (celebra) { act(o0, 'cheer', 1.6); J.emote(o0, 'luz'); J.voice(i, 'yay'); }
  else if (bajo) { J.emote(o0, 'gotas'); J.voice(i, 'aw'); J.sad(); }
  else { J.emote(o0, 'nota', 1000); J.voice(i, 'ok'); }
  if (dbl) addF(i, bonus); // bendición del dragón
  // Aprovechar la reacción para abrir hacia el recorrido, sin añadir esperas.
  const pos = o0.position.clone();
  pos.y += (o0.userData.h || 1.3) * .32;
  S.st.look(pos, ...walkCam());
  // Un saludo breve, reverencia o celebración dentro del propio enlace.
  // Al empezar a andar no quedan temporizadores que cambien la mirada.
  const base = o0.rotation.x;
  const amplitud = reducido ? 0 : o0.userData.flyer ? .5 : 1;
  await Promise.all([enlaceCamara(st, 560, null, -.62), st.tween(560, k => {
    const u = k < .4 ? miniEase(k / .4) : miniEase((1 - k) / .6);
    o0.userData.gaze = (bajo ? -.9 : celebra ? .55 : -.4) * u;
    o0.rotation.x = base + amplitud * (bajo ? .14 : celebra ? -.055 : .08) * u;
  }, t => t)]);
  o0.rotation.x = base; o0.userData.gaze = 0;
  if (nd > 1) await banner(`${vals.join(' + ')} = <b>${tot} pasos</b>${origenDado ? '<small>'+esc(origenDado)+'</small>' : ''}`, nd === 3 ? 1850 : 1650, 'nb');
  // Los dados comprados, múltiples o lentos conservan su resultado exacto.
  const don = nd0 === 1 && S?.st === st && !G.FZ_SECRETOS?.sustituye(S) && (G.FZ_FERIA?.usar(S,p,'dado',tot) || G.FZ_CUENTOS?.usar(p,'dado') || G.FZ_SENDAS?.usar(p,'dado') || G.FZ_DESPERTAR?.usar?.(S,i,'dado',tot) || G.FZ_CUENTOS?.bono?.(S,i,'dado',tot,true));
  if (don) {
    num.userData.set(tot + don.extra);
    hud();
    const cuenta = don.extra ? tot+' + '+don.extra+' = '+(tot+don.extra)+' pasos' : 'Sin pasos extra esta vez';
    await banner('<b>'+don.nombre+'</b><small>'+cuenta+'</small>',1850,'gold nb');
    return { n:tot+don.extra, tirada:tot, num:S?.st === st ? num : null };
  }
  return { n: tot, num };
};
// tienda
const BAG = '<svg class="tn-bag" viewBox="0 0 24 24"><path d="M8 8V6a4 4 0 0 1 8 0v2" fill="none" stroke="#6b3a17" stroke-width="2.4" stroke-linecap="round"/><rect x="3.5" y="8" width="17" height="13.5" rx="4" fill="#e0532a" stroke="#6b3a17" stroke-width="2"/><rect x="8" y="12" width="8" height="4" rx="1.5" fill="#ffd23a"/></svg>';
const saldoCompra = (p, coste) => {
  const quedan = p.f - coste;
  if (quedan < 0) return `<strong class="tn-preve falta">Te faltan ${-quedan} para comprar</strong>`;
  const reserva = G.FZ_ECONOMIA.reserva(S,p), meta = feedB() ? 'las galletas' : 'el sello';
  const falta = reserva - quedan;
  const texto = !reserva ? 'Ya llevas galletas' : falta > 0
    ? `Te ${falta === 1 ? 'falta' : 'faltan'} ${falta} para ${meta}`
    : `Alcanza para ${meta} (${reserva})`;
  return `<strong class="tn-preve ${falta > 0 ? 'falta' : ''}"><span>Te queda${quedan === 1 ? '' : 'n'} ${quedan}</span>${texto}</strong>`;
};
const shopStop = async (i) => {
  const p = S.pl[i], ks = Object.keys(G.FZ_ITEMS);
  const oferta=G.FZ_CUENTOS?.bono?.(S,i,'tienda',2);
  // Los precios del catálogo, los premios y el orbe especial no cambian.
  const IT=oferta?Object.fromEntries(ks.map(k=>{
    const item=G.FZ_ITEMS[k];
    return [k,item.cost>=2?{...item,cost:item.cost-1}:item];
  })):G.FZ_ITEMS;
  const confirmar=k=>{
    if(oferta&&IT[k].cost<G.FZ_ITEMS[k].cost)G.FZ_CUENTOS.bono(S,i,'tienda',G.FZ_ITEMS[k].cost,true);
  };
  const HJ = G.FZ_HOJU && G.FZ_HOJU.canBuy(S, p) ? G.FZ_HOJU : null; // esfera misteriosa del mapa (fiesta-hoju.js): no ocupa lugar en la bolsa
  if (p.items.length >= 3 && !HJ) { if (human(i)) await banner(`${BAG} Tu bolsa está llena (3 artículos)`, 1000); return; }
  if (!human(i)) {
    if (p.items.length >= 3) return;
    const L = cpuLv(i), presupuesto = G.FZ_ECONOMIA.disponible(S,p);
    // No llenar la bolsa con portales sorpresa que la CPU nunca usa.
    const can = ks.filter(k => k !== 'azar' && IT[k].cost <= presupuesto && G.FZ_REVES?.utiles(S,i,k)!==false)
      .sort((a,b) => IT[b].cost - IT[a].cost);
    if (can.length && Math.random() < [.3, .7, .95][L]) {
      const k = L ? can[0] : can[ri(can.length)];
      confirmar(k); notarPremio(i,'objeto'); p.f -= IT[k].cost; p.sx.spent += IT[k].cost; if (!G.FZ_TRAZADO?.recibir(p, k)) p.items.push(k);
      sfx.coin(2);
      await banner(`${esc(p.name)} compró <b>${G.FZ_ICO(k, 'sm')} ${IT[k].n}</b>`, 1200);
      hud();
    }
    return;
  }
  focus(i, 6, 8);
  // Tras la última tirada los abanicos ya no tendrían uso.
  if(G.FZ_REVES)for(let j=ks.length-1;j>=0;j--)if(!G.FZ_REVES.enVenta(S,i,ks[j]))ks.splice(j,1);
  // Mario 2026-12-18: tienda como puesto de festival con noren y farolitos, sin emojis; se entra con cinemática (fiesta-tienda.js)
  const TN = G.FZ_TIENDA, LN = (ch) => TN ? TN.lantern(0, ch) : '';
  const shop = () => ovl(`<div class="fz-shop"><div class="tn-top"><div class="tn-rod"></div><div class="tn-hang l">${LN('福')}</div><div class="tn-mini"><b>た</b></div><div class="tn-mini"><b>ぬ</b></div><div class="tn-mini"><div class="tn-crest"><b>狸</b></div></div><div class="tn-mini"><b>き</b></div><div class="tn-mini"><b>屋</b></div><div class="tn-hang r">${LN('店')}</div></div><div class="fz-cabin"><div class="tn-head"><img class="fz-keeper" src="${pjCut('tanuki')}" alt=""><div class="fz-say"><span class="tn-name">TANUKI</span>¡Bienvenido, ${esc(p.name)}! ${oferta?'Mugi ya descontó una ficha a cada artículo. La esfera no entra.':G.FZ_TRAZADO?.enPuesto(S,i)?'Este es mi puesto del sendero. El portal y el gato <b>solo los vendo aquí</b>.':'Puedes llevarte <b>un artículo</b> en esta visita. Toca uno y te cuento qué hace.'}</div></div>
    <div class="fz-shelf">${HJ && G.FZ_HOJU.canBuy(S, p) ? G.FZ_HOJU.shelfBtn(S, p) : ''}${ks.map(k => `<button class="fz-it ${IT[k].cost > p.f ? 'no' : ''}" data-it="${k}"><span class="fz-ico">${G.FZ_ICO(k)}</span><b>${esc(IT[k].n)}</b><em><i class="fz-coin"></i>${IT[k].cost}</em></button>`).join('')}</div>
    <div class="fz-wallet"><span><i class="fz-coin"></i> <b>${p.f}</b></span><span>${BAG} <b>${p.items.length}/3</b></span></div><button class="btn ghost wide" id="out">Salir de la tienda</button></div></div>`, 'fz-shopov tn-shop');
  if (TN && TN.on()) await TN.intro(S, i); else await wipe(null, '店');
  while (p.items.length < 3 || (HJ && HJ.canBuy(S, p))) { const o = shop(); tone(660, 0, .1, 'sine', .06); tone(880, .1, .15, 'sine', .06);
    const r = await new Promise(res => { $('#out', o).onclick = () => res(null); $$('[data-it]', o).forEach(b => b.onclick = () => res(b.dataset.it)); });
    if (!r) { o.remove(); return; } const it = r === 'hoju' ? HJ.info(S) : IT[r]; if (r !== 'hoju' && p.items.length >= 3) { o.remove(); await banner(`${BAG} Tu bolsa está llena (3 artículos)`, 1000); continue; } $('.fz-say', o).innerHTML = `<span class="tn-name">TANUKI</span><b>${r === 'hoju' ? '' : G.FZ_ICO(r, 'sm')} ${esc(it.n)}</b> · <i class="fz-coin"></i>${it.cost}<br>${esc(it.d)}${saldoCompra(p, it.cost)}<div class="fz-buy"><button class="btn ghost" id="no">Volver</button><button class="btn" id="yes" ${it.cost > p.f ? 'disabled' : ''}>¡Comprar!</button></div>`;
    $$('.fz-it', o).forEach(b => b.classList.toggle('sel', b.dataset.it === r)); tone(990, 0, .06, 'sine', .05);
    const yes = await new Promise(res => { $('#yes', o).onclick = () => res(true); $('#no', o).onclick = () => res(false); $('#out', o).onclick = () => res(null); }); o.remove(); if (yes === null) return;
    if (yes && r === 'hoju') { addF(i, -it.cost, 'objeto'); p.sx.lost -= it.cost; p.sx.spent += it.cost; hud(); if (TN) TN.thanks(); await HJ.buy(S, i); return; }
    if (yes) { confirmar(r); if (/^(azar|cambio|sello)$/.test(r) && p.pid && K.state.profiles[p.pid]) { const F = K.fichas(K.state.profiles[p.pid]); F.portal = [...new Set((F.portal || []).concat(S.bi))]; K.save(p.pid); } addF(i, -it.cost, 'objeto'); p.sx.lost -= it.cost; p.sx.spent += it.cost; if (!G.FZ_TRAZADO?.recibir(p, r)) p.items.push(r); hud(); if (TN) { TN.thanks(); const t = document.createElement('div'); t.className = 'tn-thx'; t.textContent = '¡Gracias!'; document.body.appendChild(t); setTimeout(() => t.remove(), 1300); } await itemFx(i, r); return; } } // Mario 2026-12-18: un artículo por visita (si pasas por dos tiendas en el mismo turno, uno en cada una)
  await banner(`${BAG} Tu bolsa está llena`, 900);
};
// santuario: el monje sella tu libro (cinemática)
const photoInto = (img, path) => { if (!img || !path || !K.ghBlob) return; K.ghBlob(path).then(u => { if (u && img.isConnected) { img.classList.add('real'); img.src = u; } }); };
const templeArt = (B) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 400; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 400); gr.addColorStop(0, B.sky[0]); gr.addColorStop(1, B.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, 640, 400);
  g.fillStyle = '#00000022'; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= 640; x += 40) g.lineTo(x, 300 + Math.sin(x / 70) * 20); g.lineTo(640, 400); g.lineTo(0, 400); g.fill();
  const red = '#' + B.accent.toString(16).padStart(6, '0'); g.fillStyle = red; g.fillRect(150, 150, 22, 200); g.fillRect(468, 150, 22, 200); g.fillStyle = '#222'; g.fillRect(110, 120, 420, 26); g.fillStyle = red; g.fillRect(130, 170, 380, 18);
  g.font = 'bold 64px serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(B.kanji, 320, 290); return cv.toDataURL(); };
// Mario 2026-12-17: el monje atravesaba las escaleras (y en varios tableros quedaba metido en el templo, porque mide más
// que el hueco bajo los aleros). Ahora se busca su lugar con la forma real del escenario:
// 1) al pie de la escalinata, frente a la casilla; si el templo no deja hueco, el templo se recorre hacia atrás lo justo;
// 2) si el suelo ahí no es parejo (agua, cuesta), pisa una tarima de piedra; 3) si nada de eso cabe, el mejor lugar libre al lado.
const monkSpot = (S) => { if (localStorage.kFzMonkSpot === '0') return; const TH = T(), m = S && S.monk, sh = m && S.nodes[S.shrineAt], tg = S && S.templeObj; if (!m || !sh) return; S.st.s.updateMatrixWorld(true);
  const gfn = (S.scn && S.scn.ground) || S.groundAt || null, base = (x, z) => gfn ? gfn(x, z) : sh.y;
  const tp = tg ? tg.position : m.position; let ux = tp.x - sh.x, uz = tp.z - sh.z; const uL = Math.hypot(ux, uz) || 1; ux /= uL; uz /= uL; const vx = -uz, vz = ux;
  const R0 = 6.5, minX = sh.x - R0, minZ = sh.z - R0, CELL = .25, NC = Math.ceil(2 * R0 / CELL), cT = new Map(), cO = new Map();
  const inTemple = (o) => { for (let q = o; q; q = q.parent) if (q === tg) return true; return false; };
  const shown = (o) => { for (let q = o; q; q = q.parent) if (q.visible === false) return false; return true; };
  const skip = new Set([m]); (S.pl || []).forEach(p => p.obj && skip.add(p.obj)); const skipped = (o) => { for (let q = o; q; q = q.parent) if (skip.has(q)) return true; return false; };
  const bb = new TH.Box3(), A = new TH.Vector3(), B = new TH.Vector3(), C = new TH.Vector3(), MW = new TH.Matrix4();
  const addTri = (cells, a, b, c) => { const x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x), z0 = Math.min(a.z, b.z, c.z), z1 = Math.max(a.z, b.z, c.z);
    if (x1 < minX || z1 < minZ || x0 > minX + 2 * R0 || z0 > minZ + 2 * R0) return; const ar = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z); if (Math.abs(ar) < 1e-6) return;
    const t = [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, ar]; for (let i = Math.max(0, Math.floor((x0 - minX) / CELL)); i <= Math.min(NC, Math.floor((x1 - minX) / CELL)); i++) for (let j = Math.max(0, Math.floor((z0 - minZ) / CELL)); j <= Math.min(NC, Math.floor((z1 - minZ) / CELL)); j++) { const k = i * 1000 + j; let L = cells.get(k); if (!L) cells.set(k, L = []); L.push(t); } };
  const addMesh = (o, mw, tpl) => { const g = o.geometry, P = g && g.attributes && g.attributes.position; if (!P) return; if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox).applyMatrix4(mw);
    if (bb.max.x < minX - 2 || bb.max.z < minZ - 2 || bb.min.x > minX + 2 * R0 + 2 || bb.min.z > minZ + 2 * R0 + 2) return; // (+2: el templo puede recorrerse)
    if (!tpl && (bb.max.y - bb.min.y < .45 || bb.max.x - bb.min.x > 24 || bb.max.z - bb.min.z > 24)) return; // pasto, flores y piedritas no estorban; el terreno lo da ground()
    const cells = tpl ? cT : cO, I = g.index, n = I ? I.count : P.count, e = mw.elements, X1 = minX + 2 * R0, Z1 = minZ + 2 * R0, fuera = (q) => { const x = P.getX(q), y = P.getY(q), z = P.getZ(q); const X = e[0] * x + e[4] * y + e[8] * z + e[12], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; return (X < minX - .01 ? 1 : X > X1 + .01 ? 2 : 0) | (Z < minZ - .01 ? 4 : Z > Z1 + .01 ? 8 : 0); };
    const lejos = bb.max.x > X1 || bb.min.x < minX || bb.max.z > Z1 || bb.min.z < minZ ? new Int8Array(P.count) : null; if (lejos) for (let q = 0; q < lejos.length; q++) lejos[q] = fuera(q); // de qué lado del cuadro cae cada vértice
    for (let k = 0; k + 2 < n; k += 3) { const ia = I ? I.getX(k) : k, ib = I ? I.getX(k + 1) : k + 1, ic = I ? I.getX(k + 2) : k + 2; if (lejos && lejos[ia] & lejos[ib] & lejos[ic]) continue;
      A.fromBufferAttribute(P, ia).applyMatrix4(mw); B.fromBufferAttribute(P, ib).applyMatrix4(mw); C.fromBufferAttribute(P, ic).applyMatrix4(mw); addTri(cells, A, B, C); } };
  S.st.s.traverse(o => { if (!o.isMesh || skipped(o) || !shown(o)) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && (mt.transparent && mt.opacity < .5 || mt.depthWrite === false)) return; const tpl = inTemple(o);
    if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, MW); MW.premultiply(o.matrixWorld); addMesh(o, MW, tpl); } } else addMesh(o, o.matrixWorld, tpl); });
  const col = (cells, x, z, out) => { const L = cells.get(Math.floor((x - minX) / CELL) * 1000 + Math.floor((z - minZ) / CELL)); if (!L) return out;
    for (const t of L) { const w1 = ((t[3] - x) * (t[8] - z) - (t[6] - x) * (t[5] - z)) / t[9], w2 = ((t[6] - x) * (t[2] - z) - (t[0] - x) * (t[8] - z)) / t[9], w3 = 1 - w1 - w2;
      if (w1 >= -1e-4 && w2 >= -1e-4 && w3 >= -1e-4) out.push(w1 * t[1] + w2 * t[4] + w3 * t[7]); } return out; };
  const hits = (x, z, d = 0) => col(cT, x - ux * d, z - uz * d, col(cO, x, z, [])); // d = cuánto se recorre el templo hacia atrás
  const ring = (r) => { const o = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + r; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; };
  const FP = [[0, 0], ...ring(.22), ...ring(.45)], FP2 = [[0, 0], ...ring(.3), ...ring(.62)];
  const segD = (px, pz, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / L2)); return Math.hypot(px - a.x - dx * t, pz - a.z - dz * t); };
  const clearOfBoard = (x, z) => S.nodes.every(n => Math.hypot(n.x - x, n.z - z) > 1.6) && S.nodes.every(n => (n.nx || []).every(j => { const b = S.nodes[j]; return !b || segD(x, z, n, b) > .95; }));
  // 1) al pie de la escalinata (centrado), recorriendo el templo si hace falta; pisa el suelo o una tarima al nivel de la casilla
  const front = (x, z, d) => { let gMax = -1e9, gMin = 1e9; for (const [dx, dz] of FP2) { const g = base(x + dx, z + dz); gMax = Math.max(gMax, g); gMin = Math.min(gMin, g); }
    const Y = Math.max(sh.y, gMax); if (Y - sh.y > .7) return null;
    for (const [dx, dz] of FP2) { if (hits(x + dx, z + dz, d).some(y => y > Y + .04 && y < Y + 2.35)) return null; }
    return { Y, dais: Y - gMin > .07 ? gMin : null }; };
  // el templo recorrido debe seguir sobre su terreno (sin quedar volando sobre un acantilado)
  const tBox = tg ? new TH.Box3().setFromObject(tg) : null, tY = tg ? tg.position.y : 0;
  const onLand = (d) => { if (!tg || !d || !gfn) return true; const W = tBox.max.x - tBox.min.x, D = tBox.max.z - tBox.min.z; let n = 0, bad = 0;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const x = tBox.min.x + W * i / 12, z = tBox.min.z + D * j / 12; if (!col(cT, x, z, []).length) continue; // solo donde hay templo
      const g0 = base(x, z); if (g0 < tY - 2.5) continue; n++; if (base(x + ux * d, z + uz * d) < Math.min(g0, tY) - 2) bad++; }
    return bad <= n * .03; };
  let best = null;
  for (let d = 0; d <= 3.21 && !best; d += .15) for (const s of [1.9, 1.8, 2.0, 1.7]) { const x = sh.x + ux * s, z = sh.z + uz * s; if (!S.nodes.every((n, i) => i === S.shrineAt || Math.hypot(n.x - x, n.z - z) > 1.7)) continue;
    if (!onLand(d)) break; const r = front(x, z, d); if (r) { best = { x, z, y: r.Y, d, dais: r.dais, kind: 'front' }; break; } }
  // 2) si no cabe al frente: el mejor lugar libre al lado de la casilla (sin recorrer el templo)
  if (!best) { const test = (x, z) => { const g0 = base(x, z), P = FP.map(([dx, dz]) => { const px = x + dx, pz = z + dz; return { g: gfn ? base(px, pz) : g0, h: hits(px, pz) }; });
      const lv = [g0]; P[0].h.forEach(y => { if (y > g0 + .03 && y <= g0 + 1.7) lv.push(y); }); lv.sort((a, b) => a - b);
      for (const Y of lv) { let sup = 0, bad = false; for (const c of P) { if (c.g > Y + .12 || c.h.some(y => y > Y + .12 && y < Y + 2.3)) { bad = true; break; } let s0 = c.g; c.h.forEach(y => { if (y <= Y + .05 && y > s0) s0 = y; }); if (s0 >= Y - .22) sup++; }
        if (!bad && sup >= 14) return Y; } return null; };
    let bc = 1e9; for (let s = -.4; s <= 4.6; s += .2) for (let l = 0; l <= 6; l += .2) for (const sd of l ? [1, -1] : [1]) { const x = sh.x + ux * s + vx * l * sd, z = sh.z + uz * s + vz * l * sd;
      const cost = Math.abs(s - 1.9) * 1.4 + l * 1.1 + Math.max(0, .6 - s) * 3; if (cost >= bc || !clearOfBoard(x, z)) continue; const Y = test(x, z); if (Y == null) continue; const c2 = cost + Math.max(0, Y - base(x, z)) * 1.5 + Math.max(0, Y - sh.y - .3) * 2; if (c2 < bc) { bc = c2; best = { x, z, y: Y, d: 0, kind: 'side' }; } } }
  if (!best) return; // sin lugar mejor: se queda donde estaba
  if (best.d && tg) { tg.position.x += ux * best.d; tg.position.z += uz * best.d; }
  if (best.dais != null) { const top = best.y, h = top - best.dais + .25, st = new TH.MeshStandardMaterial({ color: 0x9c958a, roughness: .9 }), st2 = new TH.MeshStandardMaterial({ color: 0x8a8378, roughness: .95 }), dg = new TH.Group();
    const a = new TH.Mesh(new TH.BoxGeometry(1.5, h, 1.5), st2); a.position.y = top - h / 2 - .06; dg.add(a); const b = new TH.Mesh(new TH.BoxGeometry(1.36, .1, 1.36), st); b.position.y = top - .05; dg.add(b);
    dg.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); dg.position.set(best.x, 0, best.z); dg.rotation.y = Math.atan2(ux, uz); S.st.s.add(dg); S.monkDais = dg; }
  m.position.set(best.x, best.y, best.z); m.rotation.y = Math.atan2(sh.x - best.x, sh.z - best.z); S.monkSpot = best; };
G._fzMonkSpot = monkSpot;
// monje 3D (cute, con esqueleto y animaciones): reemplaza al monje de piezas cuando termina de cargar
const monkUp = async () => { const mk = S && S.monk; if (!mk) return; const g = await pjMon('monje', 2.25).catch(() => null); if (!g || !S || S.monk !== mk) return;
  mk.children.slice().forEach(c => { c.visible = false; }); mk.add(g); mk.userData.pj = g;
  const TH = T(); let hand = null; g.traverse(o => { if (!hand && o.isBone && /RightHand$/i.test(o.name)) hand = o; });
  const brush = new TH.Group(), wood = new TH.MeshStandardMaterial({ color: 0x8a5a2b, roughness: .6 }), hair = new TH.MeshStandardMaterial({ color: 0x151515, roughness: .9 });
  const bh = new TH.Mesh(new TH.CylinderGeometry(.03, .03, .5, 10), wood); brush.add(bh); const tip = new TH.Mesh(new TH.ConeGeometry(.05, .14, 10), hair); tip.position.y = -.31; tip.rotation.x = Math.PI; brush.add(tip);
  brush.visible = false; mk.userData.brush3 = brush; mk.userData.hand = hand; (hand || g).add(brush);
  if (hand) { const ws = new TH.Vector3(); hand.getWorldScale(ws); brush.scale.setScalar(1 / (ws.x || 1)); } };
// La compra ya se ha cobrado. El libro se actualiza una vez, antes de
// cualquier espera, incluso si se salta la escena o se pierde el contexto.
const sealCine = async i => {
  const partida=S,{st,bi}=S,p=S.pl[i],B=G.FZ_BOARDS[bi],ov=$('#fzov');
  const libro=p.book ||= [], fecha=G.FZ_BOOK_DATE?.()||new Date().toLocaleDateString('ja-JP');
  libro.push({kanji:B.kanji,date:fecha,slot:libro.length%2,bi});
  const marca=G.FZ_IMPRONTA?.(B)||'';
  const vigente=()=>S===partida&&!st.dead;
  notarPremio(i,'sello');
  K.VOZ?.pl?.(p,'goshuin');
  G.FZ_NET?.msg?.(B.n+' · '+p.name);
  ov.classList.add('cine');
  const orb=st.orbOn;
  let card;
  st.orbOn=false;
  try {
    const monje=S.monk?.userData.pj;
    if(monje)act(monje,'bow',1.3);
    if(p.obj)act(p.obj,'bow',1.15);
    await G.FZ_GOSHUIN?.({ov,st,B,fecha,esc,marca,num:libro.length,cpu:!human(i),
      quieto:calmMini()||localStorage.kFzCam==='0'});
    if(!vigente())return;
    sfx.fan();
    if(p.obj)act(p.obj,'cheer',1.1);
    // Una misma impronta pasa del libro a la estampa de viaje.
    const oro = Array.from({length:8},(_,k) =>
      `<i style="--giro:${k*45}deg;--demora:${.27+k%3*.045}s"></i>`).join('');
    card = ovl(`<div class="modal center fz-seal fz-goshuin">
      <div class="fz-photo"><img id="fzph" src="${G.FZ_ESTAMPA?.(B) || templeArt(B)}" alt="">
        <div class="fz-tinta${marca?' fg-lacre':B.kanji.length>4?' fz-larga':''}" aria-hidden="true">${oro}${marca || '<span>'+esc(B.kanji)+'</span>'}</div>
      </div>
      <div class="fz-washi">
        <small>GOSHUIN</small><h2>${esc(B.n)}</h2><p>${esc(B.city)}</p>
        <div class="fz-libro-total">${hudIcon('seal')}<b>${esc(p.name)}</b><strong>${p.lan} ${p.lan===1?'sello':'sellos'}</strong></div>
        <button class="btn wide" id="ok">¡Gracias, monje!</button>
        ${human(i) && K.RECUERDO ? K.RECUERDO.btn(B.id) : ''}
      </div></div>`);
    photoInto($('#fzph', card), B.photo);
    K.RECUERDO && K.RECUERDO.wire(card, { id: B.id, n: B.n, city: B.city, kanji: B.kanji, who: p.name, kind: 'sello' });
    if(human(i)){
      await new Promise(res=>{
        st.finGoshuin=res;
        $('#ok',card).onclick=res;
      });
    }else await sleep(1260);
  }finally{
    delete st.finGoshuin;
    card?.remove();ov.classList.remove('cine');st.orbOn=orb;
    if(vigente()){placeAll();focus(i);st.rostrosMesa?.marcar(i,'sello');G.FZ_REACT?.aplauso?.(S,'especial',i);}
  }
};
const gong = () => { tone(110, 0, 3, 'sine', .25); tone(220.5, 0, 2.5, 'sine', .1); tone(331, 0, 2, 'sine', .05); };
const brushSnd = () => { fxNoise(0, .35, .12, 2500); };
const stampSnd = () => { tone(90, 0, .3, 'sine', .4, 40); fxNoise(0, .12, .4, 700); };
const shrineStop = async (i, aPie=false) => {
  if(aPie&&G.FZ_REVES?.repetido(S,i)){
    await banner('<b>Ya tienes este sello</b><small>Da la vuelta completa para conseguir otro.</small>',1730,'nb');
    return;
  }
  const p=S.pl[i],sellos=p.sx.shrine,partida=S;
  try{
    await visitaTemplo(i);
  }finally{
    if(partida===S&&p.sx.shrine>sellos)G.FZ_REVES?.marcar(S,i);
  }
};
const visitaTemplo = async (i) => {
  const p = S.pl[i]; focus(i, 6, 9);
  if (feedB()) { // Nara: el sello no se paga; se gana llevando galletas a los venados
    if (!p.senbei) { await G.FZ_NARA.noFood(naA(), i); return; }
    p.senbei = 0; p.sx.shrine++; p.lan++; hud(); await G.FZ_NARA.feed(naA(), i); if (!S) return; await sealCine(i); return; }
  const SELLO = sello(i); if (p.f < SELLO) { // Mario 2026-12-17: sin fichas suficientes, el monje responde con amabilidad y una reverencia
    const mk = S.monk, pj = mk && mk.userData.pj; if (pj) act(pj, 'bow', 2.2); tone(523, 0, .25, 'sine', .05); tone(659, .18, .35, 'sine', .05);
    if (human(i)) await banner(`<b>Te faltan ${SELLO-p.f} fichas para el sello.</b><small>El monje te espera. ¡Vuelve pronto!</small>`, 2300, 'gold'); else await sleep(600); return; }
  const yes = human(i) ? (await ask(`${G.FZ_GLYPHH?.('torii','fz-gl')||''}<h3>${esc(G.FZ_BOARDS[S.bi].n)}</h3><p>${SELLO<sello()?'Mugi te ahorra una ficha. ':''}¿Pides el sello del templo por <b>${SELLO} fichas</b>, ${esc(p.name)}?</p>`, ['Ahora no', '¡Sí, por favor!'])) === 1 : true;
  if (!yes||S?.pl[i]!==p) return;
  if (SELLO<sello()) G.FZ_CUENTOS.bono(S,i,'sello',sello(),true);
  addF(i, -SELLO, 'sello'); p.sx.lost -= SELLO; p.sx.shrine++; p.lan++; hud(); await sealCine(i);
  if (S?.pl[i]!==p)return;
  if (S.bridge) await S.bridge.turn();
  if(S?.pl[i]===p&&G.FZ_COLOR?.tablero(S))await G.FZ_COLOR.comprar(mecA(),i);
};
// Mario (2026-12-18): la casilla «?» abre la Ruleta del Destino (fiesta-ruleta.js); el jugador la para y aquí se aplica lo que tocó.
const evApply = async (i, k, x = 1) => { const premio = G.FZ_ECONOMIA.ruleta, p = S.pl[i], others = S.pl.map((q, j) => j).filter(j => j !== i), cheer = () => act(p.obj, 'cheer', 1.6), pick = () => others[ri(others.length)];
  if (k === 'lluvia') { cheer(); addF(i, premio.lluvia * x); await sleep(600); }
  else if (k === 'gran') { cheer(); S.st.burst(p.obj.position.clone().setY(1.5), ['#ffd45a', '#fff6c8', '#ff9d2e'], 60, { spd: 6, size: .6 }); addF(i, premio.gran * x); await sleep(900); }
  else if (k === 'mapache' && others.length) { const v = pick(); cheer(); await flowF(v, i, 5 * x); }
  else if (k === 'remolino' && others.length) {
    const rivales=others.filter(j=>!G.FZ_SORA?.activo(S,j)&&!G.FZ_MIYAJIMA?.activo?.(S,j));
    if(!rivales.length){addF(i,3);return;}
    const v=rivales[ri(rivales.length)]; const a = p.pos, ao = p.out; p.pos = S.pl[v].pos; S.pl[v].pos = a; p.out = S.pl[v].out; S.pl[v].out = ao; p.hist = []; S.pl[v].hist = []; [i, v].forEach(j => S.st.burst(S.pl[j].obj.position.clone().setY(1), ['#9b6bff', '#fff'], 30, { spd: 4, size: .5 })); sfx.event(); await sleep(200); placeAll(); focus(i); await banner(`<b>¡Remolino!</b><small>${esc(p.name)} y ${esc(S.pl[v].name)} cambian de lugar</small>`, 1500, 'nb'); }
  else if (k === 'viento') { cheer(); await walk(i, 3 * x); }
  else if (k === 'fiesta') { S.pl.forEach((q, j) => { addF(j, premio.fiesta * x); act(q.obj, 'cheer', 1.4); }); await sleep(700); }
  else if (k === 'regalo') { const ks = Object.keys(G.FZ_ITEMS).filter(q => q !== 'sello' && !G.FZ_ITEMS[q].soloTienda); let got = 0; for (let n = 0; n < x && p.items.length < 3; n++, got++) { const it = ks[ri(ks.length)]; p.items.push(it); hud(); await itemFx(i, it); } if (got < x) { addF(i, 4 * (x - got)); await sleep(600); } hud(); } // bolsa llena (3 artículos): fichas en su lugar
  else if (k === 'postal') { const PO = G.FZ_POSTALES[ri(G.FZ_POSTALES.length)]; const card = ovl(`<div class="modal center fz-seal"><small>POSTAL DE RECUERDO</small><div class="fz-photo"><img id="fzpo" src="${templeArt({ sky: G.FZ_BOARDS[S.bi].sky, accent: G.FZ_BOARDS[S.bi].accent, kanji: '思い出' })}" alt=""></div><h2>${esc(PO.n)}</h2><p class="muted">${esc(PO.city)}</p><p>¡Qué bonito recuerdo! +${premio.postal * x} fichas</p><button class="btn wide" id="ok">¡Qué lindo!</button>${human(i) && K.RECUERDO ? K.RECUERDO.btn(PO.id) : ''}</div>`); photoInto($('#fzpo', card), PO.photo); K.RECUERDO && K.RECUERDO.wire(card, { id: PO.id, n: PO.n, city: PO.city, kanji: PO.kanji, who: p.name, kind: 'postal' }); sfx.event();
    if (human(i)) await new Promise(r => $('#ok', card).onclick = r); else await sleep(2000); card.remove(); addF(i, premio.postal * x); }
  else if (k === 'bache') { addF(i, -4 * x); await sleep(700); }
  else if (k === 'oni') { for (const v of others) { if (!p.f) break; await flowF(i, v, 2 * x); } }
  else addF(i, 3);
  hud(); };
const eventSpace = async (i) => {
  const RU = G.FZ_RULETA && G.FZ_RULETA.on() ? G.FZ_RULETA : null;
  if (RU) {
    const partida = S;
    let r = null;
    try { r = await RU.spin(i, { S, human }); } catch (e) { console.warn('ruleta', e); }
    if (partida !== S) return; // Salió durante la ruleta. El premio pertenece a la partida anterior.
    if (r && r.k) return evApply(i, r.k, r.x || 1);
  }
  const premio = G.FZ_ECONOMIA.ruleta, ev = ri(8), p = S.pl[i], others = S.pl.map((q, k) => k).filter(k => k !== i);
  sfx.event();
  if (ev === 0) { await banner(`<b>¡Lluvia de fichas!</b><small>+${premio.lluvia} fichas</small>`); addF(i, premio.lluvia); }
  else if (ev === 1) { const v = others[ri(others.length)]; await banner(`🦝 <b>¡Mapache travieso!</b><small>Le quitas 5 fichas a ${esc(S.pl[v].name)}</small>`); await flowF(v, i, 5); }
  else if (ev === 2) {
    const rivales=others.filter(j=>!G.FZ_SORA?.activo(S,j)&&!G.FZ_MIYAJIMA?.activo?.(S,j));
    if(!rivales.length){addF(i,3);return;}
    const v=rivales[ri(rivales.length)];
    await banner(`<b>¡Remolino!</b><small>Cambias de lugar con ${esc(S.pl[v].name)}</small>`);
    if(S?.pl[i]!==p)return;
    const a = p.pos, ao = p.out; p.pos = S.pl[v].pos; S.pl[v].pos = a; p.out = S.pl[v].out; S.pl[v].out = ao; p.hist = []; S.pl[v].hist = []; [i, v].forEach(k => S.st.burst(S.pl[k].obj.position.clone().setY(1), ['#9b6bff', '#fff'], 30, { spd: 4, size: .5 })); await sleep(200); placeAll(); focus(i); await sleep(700); }
  else if (ev === 3) { await banner('🌪️ <b>¡Viento a favor!</b><small>Avanzas 3 casillas</small>'); await walk(i, 3); }
  else if (ev === 4) { await banner(`<b>¡Fiesta para todos!</b><small>Todos ganan ${premio.fiesta} fichas</small>`); S.pl.forEach((q, k) => addF(k, premio.fiesta)); }
  else if (ev === 5) { const ks = Object.keys(G.FZ_ITEMS).filter(k => k !== 'sello' && !G.FZ_ITEMS[k].soloTienda), k = ks[ri(ks.length)]; await banner(`<b>¡Regalo del templo!</b><small>${G.FZ_ICO(k, 'sm')} ${G.FZ_ITEMS[k].n}</small>`); if (p.items.length < 3) { p.items.push(k); hud(); await itemFx(i, k); } hud(); }
  else if (ev === 6) { const PO = G.FZ_POSTALES[ri(G.FZ_POSTALES.length)]; const card = ovl(`<div class="modal center fz-seal"><small>POSTAL DE RECUERDO</small><div class="fz-photo"><img id="fzpo" src="${templeArt({ sky: G.FZ_BOARDS[S.bi].sky, accent: G.FZ_BOARDS[S.bi].accent, kanji: '思い出' })}" alt=""></div><h2>${esc(PO.n)}</h2><p class="muted">${esc(PO.city)}</p><p>¡Qué bonito recuerdo! +${premio.postal} fichas</p><button class="btn wide" id="ok">¡Qué lindo!</button>${human(i) && K.RECUERDO ? K.RECUERDO.btn(PO.id) : ''}</div>`); photoInto($('#fzpo', card), PO.photo); K.RECUERDO && K.RECUERDO.wire(card, { id: PO.id, n: PO.n, city: PO.city, kanji: PO.kanji, who: p.name, kind: 'postal' }); sfx.event();
    if (human(i)) await new Promise(r => $('#ok', card).onclick = r); else await sleep(2000); card.remove(); addF(i, premio.postal); }
  else { await banner('🕳️ <b>¡Bache!</b><small>Pierdes 4 fichas</small>', 1500, 'bad'); addF(i, -4); }
};
// elegir camino en un cruce
const KNM = { senbei: 'Puesto de galletas', evt: 'Evento', shop: 'Tienda', item: 'Artículo', jct: 'Cruce', rev: 'Remolino', fox: 'Zorro', start: 'Salida', vs: 'Duelo VS', prz: 'Premio', flip: 'Reversa', bev: 'Especial', shrine: 'Templo' };
const payToll = async (i, at, cost) => {
  // En un atajo se redirige la tarifa del cartel, sin tocar el bote del zorro.
  const marca=S.marks?.[at];
  if(marca && S.pl[marca.i]){
    if(marca.i!==i)await sealToll(i, at, cost);
    return;
  }
  if (G.FZ_MECA && G.FZ_MECA.toll && await G.FZ_MECA.toll(i, mecA(), at, cost)) return; addF(i, -cost); await banner(`<b>Pagas el peaje: ${cost} fichas</b><small>al ${(G.FZ_MECA && G.FZ_MECA.tollWho ? G.FZ_MECA.tollWho(S) : 'el zorro del peaje').replace(/^el /, '')}</small>`, 1100); };
const puenteCerrado = k => G.FZ_MAPA ? G.FZ_MAPA.cerrado(S,k) : S.nodes[k].tide && !S.tideLow;
const choose = async (i, at, rem = 1) => {
  const p = S.pl[i], opts = nexts(at).map(b => { const nodo = S.nodes[b], m = nodo.cost && S.marks?.[b]?.i===i ? {...nodo,cost:0} : nodo; const blocked = puenteCerrado(b) || (!S.rev && m.cost && p.f < m.cost); return { b, m, blocked, d: feedB() ? Math.min(...G.FZ_NARA.goals(S, p).map(g => distTo(b, g))) : distTo(b, S.shrineAt) }; });
  if (opts.length === 1) {
    if(S.nodes[at].hub) G.FZ_SEMAFORO?.avisar(S);
    const unica=opts[0];
    if(!S.rev && unica.m.cost && S.marks?.[unica.b])await payToll(i,unica.b,unica.m.cost);
    return opts[0].b;
  }
  const ok = opts.filter(o => !o.blocked);
  const nara = feedB(), goals = nara ? G.FZ_NARA.goals(S, p) : [S.shrineAt];
  const lleva = nara && !!p.senbei, precio = sello(i);
  const guia = G.FZ_MAPA?.consejo?.(S,i,at,goals,lleva ? 0 : precio);
  G.FZ_SENDAS?.comparar(S,i,at,opts,goals,rem);
  const recoger = o => {
    if(S?.pl[i]!==p||!o.senda?.don)return;
    const premio=G.FZ_SENDAS?.cobrar(p,o.senda);
    if(!premio)return;
    hud();
    sfx.coin(1);
    float(i,premio,'good');
  };
  if (!human(i)) {
    const L = cpuLv(i), gratis = ok.filter(o => S.rev || !o.m.cost);
    // Fácil conserva su azar. Normal cuida el saldo al pagar el peaje
    // inmediato. Difícil anticipa también los peajes de los próximos cruces.
    const directas = ok.filter(o => lleva || p.f - (S.rev ? 0 : o.m.cost || 0) >= precio);
    let want = L === 2 && guia && ok.find(o => o.b === guia.salida);
    if (!want && L && directas.length && !S.rev && (guia || L === 1))
      want = directas.sort((a,b) => a.d - b.d || (a.m.cost || 0) - (b.m.cost || 0))[0];
    if(want && L===2 && !S.rev && directas.length>1){
      // No sacrificar la compra ni cambiar a una ruta con peajes futuros
      // desconocidos. Evitar una trampa si basta una vuelta libre igual de corta.
      const riesgo=o=>G.FZ_ECONOMIA.riesgo(S,i,o.b,rem);
      if(riesgo(want)>0){
        const segura=directas.filter(o=>!o.m.cost && o.d<=want.d+1 && riesgo(o)<=0 &&
          G.FZ_MAPA?.consejo?.(S,i,o.b,goals,lleva?0:precio)?.coste===0);
        if(segura.length) want=segura.sort((a,b)=>a.d-b.d||riesgo(a)-riesgo(b))[0];
      }
    }
    const grupo = L && gratis.length ? gratis : ok;
    if (!want) want = grupo[ri(grupo.length)];
    // La CPU puede buscar la protección si no le cuesta peaje ni pasos.
    const segura=gratis.find(o=>o.senda?.don && o.distancia<=want.distancia && G.FZ_ECONOMIA.riesgo(S,i,o.b,rem)<=0);
    if(L && segura && !guia)want=segura;
    if (want !== opts[0]) p.sx.short++;
    if (want.m.cost && !S.rev) await payToll(i, want.b, want.m.cost);
    recoger(want);
    return want.b;
  }
  const LC = ['#8af4c4', '#70dbff', '#cbacff'];
  // No decidir por la familia el siguiente cruce. La previsión termina donde toca elegir de nuevo.
  const goal = nara ? (p.senbei ? 'Venado' : 'Galletas') : 'Templo';
  const pasos = n => n + (n === 1 ? ' paso' : ' pasos');
  const price = b => S.rev || S.marks?.[b]?.i===i ? 0 : S.nodes[b].cost || 0;
  const open = (b, cash) => !puenteCerrado(b) && price(b) <= cash;
  // La distancia orientativa respeta el sentido actual y evita rutas cerradas.
  const nearest = (start, cash) => {
    const queue = [[start, cash, 0]], seen = new Map([[start, cash]]);
    for (const [at, balance, steps] of queue) {
      if (goals.includes(at)) return steps;
      for (const b of nexts(at)) {
        const left = balance - price(b);
        if (!open(b, balance) || (seen.get(b) ?? -1) >= left) continue;
        seen.set(b, left);
        queue.push([b, left, steps + 1]);
      }
    }
  };
  const tile = at => {
    const { k } = S.nodes[at];
    if (k === 'fox' && S.marks?.[at]) return S.marks[at].i===i?'Tu sello':'Casilla sellada';
    if (k === 'bev') return G.FZ_VIAJES?.pista(S,i) || 'Especial';
    if (S.nodes[at].exclusiva) return 'Puesto del sendero';
    if (S.mec?.gold?.includes(at)) return 'Casilla dorada';
    if (k === 'mec') return G.FZ_MECA?.name?.(S,at) || 'Especial';
    const fuji = S.mec?.fuji;
    if ((k==='blue'||k==='red')&&G.FZ_PASAJES?.espejo?.(S)) {
      const sui=(k==='blue'||p.f>4)&&G.FZ_CUENTOS?.bono?.(S,i,k,0);
      return k==='red'?'Roja ×2 · pierdes '+(S.fin5?.red||sui?4:6):'Azul ×2 · ganas '+(sui?4:2);
    }
    if (k === 'red') return 'Roja · pierdes ' + (S.fin5?.red ? 2 : 3) * (fuji === 0 ? 2 : 1);
    if (['blue', 'start', 'jct'].includes(k)) return 'Azul · ganas ' + (k === 'blue' && fuji ? 2 : 1);
    return k === 'shrine' && nara ? 'Venado' : KNM[k] || 'Casilla';
  };
  opts.forEach((o,k) => {
    const path = o.path = o.blocked ? [o.b] : G.FZ_ECONOMIA.tramo(S,o.b,rem);
    const cost = price(o.b), cash = p.f - cost;
    o.land = path[path.length-1];
    o.cost = cost;
    o.letter = String.fromCharCode(65 + k);
    o.col = o.blocked ? '#ff7e91' : cost ? '#ffca51' : LC[k % LC.length];
    const tide = puenteCerrado(o.b), another = path.length < rem;
    const step = path.findIndex(b => goals.includes(b)) + 1;
    const near = step || o.blocked ? null : nearest(o.land, cash);
    o.title = o.blocked ? (tide ? 'Marea alta' : cash === -1 ? 'Falta 1 ficha' : 'Faltan ' + (-cash) + ' fichas')
      : another ? 'Cruce en ' + pasos(path.length) : tile(o.land);
    const mark = !another && S.marks?.[o.land];
    const sealed = mark && mark.i !== i;
    o.fee = tide ? 'Cerrado' : cost ? 'Peaje ' + cost : G.FZ_DESPERTAR?.esPaso(S,at,o.b) ? 'Carpas · gratis' : sealed ? 'Sin peaje' : 'Gratis';
    // No prometer un destino final si hay otro cruce. Al pasar por una
    // meta se ofrece la compra, pero aún queda parte del dado por andar.
    const left = rem - path.length;
    const sigue = left === 1 ? 'queda 1 paso' : 'quedan ' + pasos(left);
    const pasa = step && step < rem;
    const llegaPortal=path.findIndex(k=>G.FZ_SORA?.puede(S,i,k))+1;
    o.note = o.blocked ? (tide ? 'Espera a que baje' : 'Elige otra ruta') :
      sealed ? (o.land===o.b && cost ? 'Peaje para ' : 'Hasta 10 para ')+esc(S.pl[mark.i].name) :
      cost && S.marks?.[o.b] ? 'Peaje para '+esc(S.pl[S.marks[o.b].i].name) :
      llegaPortal ? 'Portal de Sora en '+pasos(llegaPortal) :
      another ? (pasa ? goal : 'Elige otra vez') + ' · ' + sigue :
      pasa ? goal + ' al pasar · ' + pasos(step) :
      step ? 'Llegas en ' + pasos(step) :
      near == null ? 'Caes en ' + pasos(path.length) : goal + ' a unos ' + pasos(near + path.length);
  });
  // El saldo se compara en el cruce. Ningún premio, compra o robo futuro
  // se adelanta al cálculo. En Nara el sello requiere comida, no otro pago.
  const compara = opts.some(o => o.cost > 0 && !puenteCerrado(o.b));
  const meta = nara ? 'Galletas' : 'Sello';
  const objetivo = nara ? 'las galletas' : 'el sello';
  const saldo = o => {
    if (!compara || o.blocked) return '';
    const resto = p.f - o.cost, falta = precio - resto;
    const texto = lleva ? 'Ya llevas galletas' : falta > 0 ?
      (falta === 1 ? 'Falta 1' : 'Faltan ' + falta) + ' para ' + objetivo : 'Alcanza para ' + objetivo;
    o.aviso = texto;
    return `<span class="fz-saldo${!lleva && falta > 0 ? ' justo' : ''}">
      <span>${hudIcon('coin')}${resto === 1 ? 'Queda 1' : 'Quedan ' + resto}</span><b>${texto}</b></span>`;
  };
  // En ambas escalas se puede elegir directamente. El peaje requiere otra confirmación.
  // Señal común para el tacto y el mando. No cambia el foco ni selecciona una ruta.
  const sugerida = opts.find(o => o.b === guia?.salida);
  const pista = sugerida && !S.marks?.[sugerida.land] && ok.length > 1 ?
    `<div class="fz-guia"><b style="--route:${sugerida.col}">${sugerida.letter}</b>
      <span>${goal} en ${pasos(guia.pasos)}</span>
      <strong>${guia.coste ? 'Peajes · ' + guia.coste : 'Sin peajes'}</strong></div>` : '';
  // Comparar sólo hasta el siguiente cruce y contar una vez cada zona.
  if(G.FZ_COLOR?.activo(S)){
    for(const o of opts)if(!o.blocked){
      const n=G.FZ_COLOR.ruta(S,o.path);
      if(n)o.note+=(n===1?' · 1 zona gris':' · '+n+' zonas grises');
    }
  }
  const huellas = o => {
    if(o.blocked || o.path.length<2) return '';
    const marcas=o.path.map((b,j)=>{
      const color=goals.includes(b)?'#996008':S.marks?.[b]&&S.marks[b].i!==i?'#87226d':
        ({blue:'#16619c',red:'#b3274a',jct:'#16619c',start:'#16619c'})[S.nodes[b].k]||'#53458c';
      return `<i style="--tinta:${color};--n:${j}">${j+1}</i>`;
    }).join('');
    return `<span class="fz-huellas" aria-hidden="true">${marcas}</span>`;
  };
  const senda=o=>{
    const r=o.senda;
    if(!r||o.blocked)return '';
    return '<span class="fz-senda'+(r.don?' con-don':'')+'"><b>'+r.nombre+'</b><span>'+
      (r.solo||(r.don==='doble'?'Ganas un dado doble':r.texto||r.detalle))+'</span></span>';
  };
  const cards = opts.map(o => `<span class="fz-route" style="--route:${o.col}">
    <span class="fz-letter">${o.letter}</span>
    <span class="fz-landing"><b>${o.title}</b><small>${o.note}</small></span>
    <span class="fz-fee${o.cost ? ' pay' : ''}">${o.cost ? hudIcon('coin') : ''}${o.fee}</span></span>${huellas(o)}${senda(o)}${saldo(o)}`);
  const referencia = compara && !lleva ? `<span class="fz-meta">${nara ? '' : hudIcon('seal')}${meta} · ${precio}</span>` : '';
  const heading = `<div class="fz-dest${referencia ? ' compara' : ''}"><b>${S.rev ? 'En reversa' : 'Elige ruta'}</b><span>${pasos(rem)}</span><span>${hudIcon('coin')}${p.f}<span class="fz-unidad">${p.f === 1 ? 'ficha' : 'fichas'}</span></span>${referencia}</div>${pista}`;
  let wide = false;
  while (true) {
    const toggle = wide ? G.FZ_JUICE?.backBtn?.('Acercar') || 'Acercar' : G.FZ_JUICE?.mapBtn?.('') || 'Ver mapa';
    const result = ask(heading, [...cards,toggle], opts.map(o => o.blocked), 'fz-low fz-fork');
    const panel = $('.fz-fork .fz-ask');
    if (wide) $('.fz-btns button:last-child',panel).classList.add('fz-peekbk');
    const clear = routeLayer(at,opts,goals,goal,panel,wide);
    let k;
    const consulta = { i, at, opts, rem };
    S.consultaMapa = consulta;
    try { k = await result; } finally { clear(); if (S) delete S.consultaMapa; }
    if (!S) return at;
    if (k === opts.length) {
      if (!await explorar(consulta)) wide = !wide;
      if (!S) return at;
      continue;
    }
    const o = opts[k];
    if (o.cost) {
      const dueno = S.pl[S.marks?.[o.b]?.i], quien = dueno ? 'a '+esc(dueno.name) : 'al '+(G.FZ_MECA?.tollWho?.(S) || 'el zorro del peaje').replace(/^el /,'');
      const pago = o.cost + (o.cost === 1 ? ' ficha' : ' fichas');
      const yes = await ask(`<h3>Ruta ${o.letter} · ¿Pagas el peaje?</h3><p><b>${o.title}</b><br>${o.note}</p><p>Pagas <b>${pago}</b> ${quien}.<br>Tienes ${p.f}. ${p.f - o.cost === 1 ? 'Te queda' : 'Te quedan'} <b>${p.f - o.cost}</b>.<br><b>${o.aviso}</b></p>`, [`Pagar ${pago}`, 'Volver al cruce']);
      if (yes !== 0) continue;
    }
    focus(i);
    if (k > 0) p.sx.short++;
    if (o.cost) await payToll(i,o.b,o.cost);
    recoger(o);
    return o.b;
  }
};
// ---------- casillas que brillan al pasar y sellos de goshuin del jugador (artículo «Sello de goshuin») ----------
const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const stepFx = (i, at, n, last) => { const t = S.tiles[at]; if (!t) return; const TH = T(), g = t.g, col = new TH.Color(COLS[i]), base = new TH.Color(KC[t.k] || 0xffffff), m = t.top.material, e0 = m.emissiveIntensity;
  bell(523 * Math.pow(2, PENT[Math.min(PENT.length - 1, n)] / 12), 0, last ? .6 : .35, last ? .07 : .05);
  G.FZ_OIDO?.casilla(S, i, at, n, last, music.on);
  const ring = new TH.Mesh(new TH.RingGeometry(.86, 1.02, 40), new TH.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, side: 2 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .34; g.add(ring);
  const glow = new TH.Sprite(new TH.SpriteMaterial({ map: S.st.glow, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); glow.position.y = .5; glow.scale.set(3, 3, 1); g.add(glow);
  S.st.burst(g.position.clone().setY(g.position.y + .45), [COLS[i], '#ffffff'], last ? 18 : 8, { spd: last ? 3 : 2, size: .28, life: 600, g: 1.5, up: 1.6 });
  const mk = S.marks && S.marks[at]; const y0 = g.position.y;
  S.st.tween(last ? 1100 : 700, (k) => { const pz = Math.sin(Math.min(1, k * 2.2) * Math.PI) ** 2; g.scale.setScalar(1 + .055 * pz); g.position.y = y0 + .04 * pz;
    m.emissive.copy(base).lerp(col, 1 - k); m.emissiveIntensity = e0 + (1 - k) * .9; ring.scale.setScalar(1 + k * (last ? 1.1 : .7)); ring.material.opacity = 1 - k; glow.material.opacity = (1 - k) * .9;
    if (mk) mk.dec.scale.setScalar(1 + .15 * pz); }).then(() => { g.scale.setScalar(1); g.position.y = y0; m.emissive.copy(base); m.emissiveIntensity = e0; g.remove(ring); g.remove(glow); ring.geometry.dispose(); ring.material.dispose(); glow.material.dispose(); }); };
// estampa roja estilo goshuin con la cara del personaje (se dibuja una vez por jugador)
const loadImg = (src) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
const sealTex = async (i) => { const partida=S; S.sealT = S.sealT || {}; if (S.sealT[i]) return S.sealT[i]; const p = S.pl[i], face = await loadImg(img(p.c)), RED = '#c8201a';
  if(S!==partida || partida.st.dead)return null;
  const t = canvasTex(512, 512, (g) => { g.translate(256, 256); g.rotate(-.05);
    // tinta: aro doble con borde irregular
    g.fillStyle = RED; g.beginPath(); for (let k = 0; k <= 180; k++) { const a = k / 180 * Math.PI * 2, r = 238 + Math.sin(a * 13) * 2 + (Math.random() - .5) * 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, 214, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = RED; g.beginPath(); g.arc(0, 0, 202, 0, 7); g.fill(); g.fillStyle = '#fff8ef'; g.beginPath(); g.arc(0, -16, 150, 0, 7); g.fill();
    // cara del personaje dentro del círculo
    if (face) { g.save(); g.beginPath(); g.arc(0, -16, 142, 0, 7); g.clip(); g.fillStyle = COLS[i] + '33'; g.fillRect(-150, -170, 300, 300); const sc = Math.max(300 / face.width, 300 / face.height) * 1.05; g.drawImage(face, -face.width * sc / 2, -16 - face.height * sc * .42, face.width * sc, face.height * sc); g.restore(); }
    g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.arc(0, -16, 150, 0, 7); g.stroke();
    // nombre en la cinta de abajo y «奉拝» arriba, como en los libros de goshuin
    g.fillStyle = RED; g.beginPath(); g.moveTo(-170, 108); g.lineTo(170, 108); g.lineTo(150, 190); g.lineTo(-150, 190); g.closePath(); g.fill();
    g.fillStyle = '#fff8ef'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 58; g.font = `900 ${fs}px "Baloo 2", system-ui, sans-serif`; const nm = p.name.slice(0, 12); while (g.measureText(nm).width > 280 && fs > 26) { fs -= 4; g.font = `900 ${fs}px "Baloo 2", system-ui, sans-serif`; } g.fillText(nm, 0, 150);
    g.font = '900 40px serif'; [-1, 1].forEach((sd, k) => { g.fillStyle = RED; g.beginPath(); g.arc(sd * 176, -120, 30, 0, 7); g.fill(); g.fillStyle = '#fff8ef'; g.fillText(k ? '拝' : '奉', sd * 176, -118); });
    // textura de tinta: motas sin tinta
    g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .5})`; g.beginPath(); g.arc((Math.random() - .5) * 500, (Math.random() - .5) * 500, Math.random() * 2.6, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; });
  t.anisotropy = 4; return S.sealT[i] = t; };
// pone (o vuelve a poner) la estampa en la casilla, con aro del color del jugador y una carita flotando para verla desde lejos
const putSeal = async (i, at) => {
  const partida=S, TH=T(), t=S.tiles[at], tex=await sealTex(i);
  if(S!==partida || partida.st.dead)return null;
  S.marks ||= {};
  const anterior=S.marks[at];
  if(anterior){
    const k=S.st.upd.indexOf(anterior.bob);
    if(k>=0)S.st.upd.splice(k,1);
    // Las texturas de las caras se reutilizan en otras casillas del mismo jugador.
    for(const o of [anterior.tag,anterior.dec,anterior.ring]){
      o.parent?.remove(o);
      if(!o.isSprite)o.geometry.dispose();
      o.material.dispose();
    }
  }
  if(t.icono && t.k==='fox')t.icono.visible=false;
  const big = t.k === 'shrine' ? 1.5 : 1;
  const dec = new TH.Mesh(new TH.PlaneGeometry(1.72 * big, 1.72 * big), new TH.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); dec.rotation.set(-Math.PI / 2, 0, -.2 + Math.random() * .4); dec.position.y = .335; dec.renderOrder = 3; t.g.add(dec);
  const ring = new TH.Mesh(new TH.TorusGeometry(1.08 * big, .07, 6, 40), new TH.MeshStandardMaterial({ color: COLS[i], emissive: COLS[i], emissiveIntensity: .5, roughness: .4 })); ring.rotation.x = Math.PI / 2; ring.position.y = .2; t.g.add(ring);
  const tag = new TH.Sprite(new TH.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); tag.scale.set(.95, .95, 1); tag.position.y = 2; t.g.add(tag); const ph = Math.random() * 6;
  const bob = (tt) => {
    const ocupada=S?.pl.some(q=>!q.out && q.pos===at && q.obj?.visible);
    tag.position.y = (ocupada ? 3.1 : 1.9) + Math.sin(tt * 2 + ph) * .12;
    tag.position.x = ocupada ? .8 : 0;
  }; S.st.upd.push(bob);
  S.marks[at] = { i, dec, ring, tag, bob }; return S.marks[at]; };
// cinemática: el gran sello de madera baja despacio, golpea y deja la estampa
const stampCine = async (i, at) => { if (K.VOZ && S.pl[i]) K.VOZ.pl(S.pl[i], 'goshuin'); const TH = T(), st = S.st, t = S.tiles[at], c = t.g.position.clone(), p = S.pl[i];
  const partida=S, escena=st.s, vigente=()=>S===partida&&!st.dead&&st.s===escena;
  const hk=new TH.Group(), ocultos=[];
  const ocultar=o=>{if(o?.visible){o.visible=false;ocultos.push(o);}};
  const volver=()=>{for(const o of ocultos)o.visible=true;ocultos.length=0;};
  const antes=st.orbOn;
  try{
    st.orbOn=false;st.look(c.clone(), 3.8, 8.2, .4);
    await Promise.all([sleep(560),sealTex(i)]);
    if(!vigente())return;
    // No se modifica la postura ni el lugar lógico, ni se encienden fichas ocultas.
    for(const q of S.pl)if(q.pos===at && !q.out)ocultar(q.obj);
    for(const o of t.g.children)if(o.userData.peaje)ocultar(o);
    ocultar(S.marks?.[at]?.tag);
    const wood = new TH.MeshStandardMaterial({ color: 0x9a6638, roughness: .6 }), red = new TH.MeshStandardMaterial({ color: 0xc8201a, roughness: .5 });
    const foot = new TH.Mesh(new TH.CylinderGeometry(.95, .95, .3, 32), red); foot.position.y = .15; hk.add(foot);
    const body = new TH.Mesh(new TH.CylinderGeometry(.78, .9, 1.5, 32), wood); body.position.y = 1.05; hk.add(body);
    const band = new TH.Mesh(new TH.CylinderGeometry(.8, .8, .14, 32), new TH.MeshStandardMaterial({ color: new TH.Color(COLS[i]), roughness: .4, emissive: new TH.Color(COLS[i]), emissiveIntensity: .2 })); band.position.y = 1.3; hk.add(band);
    const knob = new TH.Mesh(new TH.SphereGeometry(.55, 20, 14), wood); knob.position.y = 2; knob.scale.y = .8; hk.add(knob);
    hk.traverse(o => { if (o.isMesh) o.castShadow = true; }); const top = c.y + 6.5, rest = c.y + .36; hk.position.set(c.x, top, c.z); st.s.add(hk);
    S.st.burst(new TH.Vector3(c.x, top + 1, c.z), ['#ffd45a', '#fff'], 20, { spd: 2, size: .35, g: 0 }); [392, 523, 659].forEach((f, k) => bell(f, k * .12, .5, .05));
    await st.tween(910, (k) => { hk.position.y = top + (rest + 1.3 - top) * k; hk.rotation.y = (1 - k) * Math.PI * 2; }, (x) => 1 - Math.pow(1 - x, 3));
    if(!vigente())return;
    await sleep(210);
    if(!vigente())return;
    await st.tween(200, (k) => { hk.position.y = rest + 1.3 - 1.3 * k * k; });
    if(!vigente())return;
    // ¡golpe!: sonido seco, tinta, polvo y la cámara tiembla
    tone(110, 0, .25, 'sine', .25, 55); fxNoise(0, .08, .14, 500); bell(1568, .08, .5, .05);
    hk.scale.set(1.12, .82, 1.12); const sealM = await putSeal(i, at); if(!sealM||!vigente())return; sealM.dec.material.opacity = 0; sealM.tag.visible = false; sealM.ring.scale.setScalar(.01);
    S.st.burst(c.clone().setY(c.y + .4), ['#c8201a', '#e8453c', '#ff8a7a'], 34, { spd: 4.5, size: .3, life: 700, g: 6, up: .6 }); S.st.burst(c.clone().setY(c.y + .3), '#fff3d6', 14, { spd: 3, size: .45, life: 600, g: 1 });
    const c0 = st.camP.clone(); await st.tween(380, (k) => { const a = (1 - k) * .18; st.camP.set(c0.x + (Math.random() - .5) * a, c0.y + (Math.random() - .5) * a, c0.z + (Math.random() - .5) * a); hk.scale.set(1.12 - .12 * k, .82 + .18 * k, 1.12 - .12 * k); });
    if(!vigente())return;
    await sleep(160);
    if(!vigente())return;
    // se levanta y se ve la estampa
    await st.tween(760, (k) => { hk.position.y = rest + k * 5; hk.scale.setScalar(1 - k * .6); sealM.dec.material.opacity = Math.min(1, k * 1.6); sealM.dec.scale.setScalar(1.25 - .25 * k); sealM.ring.scale.setScalar(Math.max(.01, k)); }, (x) => x * x * (3 - 2 * x));
    if(!vigente())return;
    hk.visible=false;
    volver();
    sealM.tag.visible=true;
    sealM.bob(0);
    S.st.burst(c.clone().setY(c.y + .5), ['#ffd45a', COLS[i], '#ffffff'], 30, { spd: 4, size: .4, up: 1.4 }); sfx.fan(); act(p.obj, 'cheer', 2);
    const precio=S.nodes?.[at]?.cost;
    const aviso=precio?'El peaje de '+precio+' fichas es para ti. Tú pasas gratis.':'Quien caiga aquí te paga hasta 10 fichas.';
    await banner(`<b>¡Sello de ${esc(p.name)}!</b><small>${aviso} Hasta que cambien el sello.</small>`,2150,'gold');
  }finally{
    volver();
    hk.parent?.remove(hk);
    for (const obj of resOf(hk,new Set())) obj.dispose?.();
    if(vigente()){st.orbOn=antes??true;focus(i);}
  }
  if(vigente())await sleep(300);
};
// elegir dónde sellar: la casilla de antes, esta o la que sigue
const sealSpot = async (i) => { const partida=S,p=S.pl[i],at=p.pos;
  const [prev]=(S.rev?S.nodes[at].nx:S.prv[at])||[],[next]=(S.rev?S.prv[at]:S.nodes[at].nx)||[];
  const ok = (k) => k != null && S.nodes[k] && S.nodes[k].k !== 'shrine' && S.marks?.[k]?.i!==i;
  const opts = [[prev, '1', 'Atrás'], [at, '2', 'Aquí'], [next, '3', 'Adelante']].filter(([k],j,lista)=>ok(k)&&lista.findIndex(o=>o[0]===k)===j);
  if (!opts.length) { await banner('Aquí ya tienes tu sello. Guárdalo para después.', 1600); return null; }
  if (!human(i)) { const o = opts.find(o => o[0] === next) || opts[opts.length - 1]; return o[0]; }
  const TH = T(), marks = opts.map(([k, e]) => { const sp = emojiSprite(e, 1.1, '#41327c'); const v = S.pts[k]; sp.position.set(v.x, tileY(k) + 2.4, v.z); S.st.s.add(sp); return sp; });
  const pulse = (t) => marks.forEach((m, k) => { m.position.y = tileY(opts[k][0]) + 2.4 + Math.sin(t * 4 + k) * .2; }); S.st.upd.push(pulse);
  const mid = opts.reduce((a, o) => a.add(S.pts[o[0]]), new TH.Vector3()).divideScalar(opts.length); S.st.look(mid, 8, 9);
  const KN = { blue: 'azul', red: 'roja', evt: 'de evento', shop: 'tienda', item: 'de artículo', jct: 'cruce', rev: 'remolino', fox: 'zorro', start: 'salida', vs: 'VS', prz: 'premio', flip: 'reversa', bev: 'especial' };
  try {
    const r=await ask('<h3>¿Dónde pones tu sello?</h3><p class="small">Solo cobra el último dueño. Tú pasas gratis.</p>',opts.map(([k,e,l])=>{
      const nombre=S.pl[S.marks?.[k]?.i]?.name, n=S.nodes[k];
      const regla=n.cost?'Peaje de '+n.cost:n.k==='fox'?'En vez del zorro · hasta 10':'Hasta 10 al caer';
      return `${e} · ${l}<small>${nombre?'Reemplaza a '+esc(nombre):KN[n.k]||'Casilla'} · ${regla}</small>`;
    }));
    return S===partida?opts[r]?.[0]??null:null;
  } finally {
    const k=partida.st.upd.indexOf(pulse);if(k>=0)partida.st.upd.splice(k,1);
    for(const m of marks){m.parent?.remove(m);m.material.map.dispose();m.material.dispose();}
  }
};
// El peaje se cobra al pasar. Una marca corriente cobra solo al caer.
const sealToll = async (i, at=S.pl[i].pos, tarifa=10) => {
  const partida=S,p=S.pl[i],mk=S.marks?.[at],o=S.pl[mk?.i];
  if(!o || o===p)return;
  const vigente=()=>S===partida&&!partida.st.dead&&partida.marks[at]===mk;
  const st=S.st;
  st.look(p.obj.position.clone(),7,6.5);
  await sleep(300);
  if(!vigente())return;
  sfx.event();
  await st.tween(620,k=>{
    const f=1+.28*Math.sin(k*Math.PI);
    mk.dec.scale.setScalar(f);mk.tag.scale.setScalar(.95*f);
  });
  if(!vigente())return;
  const pay=Math.min(tarifa,p.f);
  const texto=pay?esc(p.name)+' le paga '+pay+(pay===1?' ficha':' fichas'):esc(p.name)+' no tiene fichas para pagar';
  await banner(`<b>Sello de ${esc(o.name)}</b><small>${texto}</small>`,1600,'bad');
  if(pay&&vigente())await flowF(i,mk.i,pay,{cam:false});
};
const resolverSello = async i=>{
  const p=S.pl[i],n=S.nodes[p.pos],mk=S.marks?.[p.pos];
  if(!mk||!S.pl[mk.i])return false;
  // En sentido normal la entrada de pago ya se resolvió en choose.
  if(!(n.cost&&!S.rev))await sealToll(i);
  return n.k==='fox';
};
G._fzMonk = (i) => sealCine(i); G._fzSeal2 = (i, at) => stampCine(i, at); G._fzStep = stepFx; G._fzToll = (i) => sealToll(i);
const diceAway = async ({ dice, f }) => { // se desvanece con calma al empezar a andar
  const s0 = dice.map(d => d.scale.x); dice.forEach(d => d.material.forEach(m => { m.transparent = true; }));
  await S.st.tween(650, (k) => dice.forEach((d, j) => { d.scale.setScalar(s0[j] * (1 - .6 * k)); d.position.y += .012; d.material.forEach(m => { m.opacity = 1 - k; }); }));
  if (!S) return; dice.forEach(d => { S.st.burst(d.position.clone(), ['#fff', '#ffe27a'], 10, { spd: 2, size: .35, life: 500 });
    if (G.FZ_DADOS?.retirar) G.FZ_DADOS.retirar(d);
    else { S.st.s.remove(d); d.material.forEach(m => { m.map?.dispose(); m.dispose(); }); d.geometry.dispose(); }
  }); const j = S.st.upd.indexOf(f); if (j >= 0) S.st.upd.splice(j, 1); };
const enterBoard = async (i, more) => { const p = S.pl[i], L = S.lobby; p.out = 0; if (!L || !p.obj) return; sfx.coin && sfx.coin(1); S.st.burst(p.obj.position.clone().setY(p.obj.position.y + 1.2), [COLS[i], '#fff', '#ffd45a'], 22, { spd: 3.5, size: .5 }); S._w0 = 1; S._wPrev = null; await hopTo(i, S.startAt, !more, L.salida); S._wPrev = null; };
const walk = async (i, n, num) => {
  const p = S.pl[i]; S._w0 = 1; S._wPrev = null; if (num && num.userData.dice) { const dd = num.userData.dice; num.userData.dice = null; const seVan = diceAway(dd); if (!S.fastCpu) await seVan; if(S?.pl[i]!==p)return; } if (n > 0 && p.obj && p.obj.userData.act) await cloudOn(i);
  if(S?.pl[i]!==p)return;
  if (p.out) await enterBoard(i, n > 0); // primer dado: de la plataforma a la casilla de salida
  if(S?.pl[i]!==p)return;
  if (!num && n > 0) num = stepBadge(i,n); // también en los avances extra por viento
  const J = G.FZ_JUICE; J && J.forkAhead(i, n); // flechas en el próximo cruce, visibles desde antes de llegar
  for (let k = n; k > 0; k--) {
    const nx = await choose(i, p.pos, k);
    if(S?.pl[i]!==p)return;
    num?.userData.point?.(p.pos,nx);
    const pasoRelato=G.FZ_LEYENDAS?.trayecto(S,p.pos,nx);
    p.hist.push(p.pos); p.pos = nx; p.sx.steps++; await hopTo(i, p.pos, k === 1, pasoRelato, num);
    if(S?.pl[i]!==p)return;
    stepFx(i, p.pos, n - k, k === 1); J && J.forkAhead(i, k - 1);
    if(S?.mec?.relatos?.tipo===6){
      const partida=S;
      await G.FZ_LEYENDAS?.cruzar(mecA(),i,p.hist.at(-1),p.pos);
      if(S!==partida)return;
    }
    if(num?.userData.rutaSora && G.FZ_SORA?.puede(S,i,p.pos)){
      J?.forkOff();
      if(k>1)num.userData.set?.(k-1);
      const nube=p.obj?.userData.ride;
      if(nube)await cloudOff(i);
      if(S?.pl[i]!==p)return;
      if(await G.FZ_SORA.ofrecer(mecA(),i,k-1)){
        await num.userData.off?.();
        if(S?.pl[i]!==p)return;
        if(k===1&&S.marks?.[p.pos])await sealToll(i);
        if(S?.pl[i]===p)await G.FZ_SORA.turno(soraA(),i,k-1);
        return;
      }
      if(S?.pl[i]!==p)return;
      if(nube&&k>1)await cloudOn(i);
      if(S?.pl[i]!==p)return;
      J?.forkAhead(i,k-1);
    }
    if (num && num.userData.set) { if (k > 1) num.userData.set(k - 1); else num.userData.off(); }
    if (S.mec?.lago?.peces?.includes(p.pos) && !(S.mec.lago.turnos & (1<<i))) {
      await G.FZ_MECA?.carpa?.(i,mecA(),p.pos);
      if(S?.pl[i]!==p)return;
    }
    if (G.FZ_HOJU && G.FZ_HOJU.at(S, p.pos, p)) { const rd = p.obj && p.obj.userData.ride; if (rd) await cloudOff(i); try { await G.FZ_HOJU.awaken(i); } catch (e) { console.warn('hakuryu', e); } if (S?.pl[i]!==p) return; if (rd && k > 1) await cloudOn(i); } // el dragón despierta (fiesta-hoju.js)
    const kind = S.nodes[p.pos].k; if (kind === 'shrine') { const rd = p.obj && p.obj.userData.ride; if (rd) await cloudOff(i); await shrineStop(i,true); if (rd && k > 1 && S?.pl[i]===p) await cloudOn(i); } else if (kind === 'senbei' && k > 1 && feedB()) { const rd = p.obj && p.obj.userData.ride; if (rd) await cloudOff(i); await G.FZ_NARA.stall(naA(), i, false); if (rd && S?.pl[i]===p) await cloudOn(i); } else if (k > 1 && G.FZ_MECA && G.FZ_MECA.passes(S, p.pos)) { const rd = p.obj && p.obj.userData.ride; if (rd) await cloudOff(i); await G.FZ_MECA.pass(i, mecA(), p.pos); if (rd && S?.pl[i]===p) await cloudOn(i); } else if (kind === 'shop' && k > 1 && human(i)) { if ((await ask(`<div class="tn-ask">${G.FZ_TIENDA ? G.FZ_TIENDA.lantern(0, '店') : ''}</div><h3>${S.nodes[p.pos].exclusiva ? 'Pasas por el Puesto del sendero' : 'Pasas por la Tienda de Tanuki'}</h3>`, ['Seguir', 'Entrar'])) === 1) await shopStop(i); }
    if(S?.pl[i]!==p)return;
  }
  J && J.forkOff(); if (S && p.obj && p.obj.userData.ride) { await cloudOff(i); J && J.dust(p.obj.position.clone(), 12); }
};
const useItem = async (i) => {
  const p = S.pl[i], IT = G.FZ_ITEMS, partida = S;
  if(S.st)delete S.st.origenDado;
  const ofertas = G.FZ_ECONOMIA?.dados?.(S,p) || [];
  if (!p.items.length && !ofertas.length) return 1;
  let k, comprar, objetivo;
  const nombreDado = o => o.nd===3 ? 'tres dados' : 'dos dados';
  if (human(i)) {
    const factor=G.FZ_PASAJES?.espejo?.(S)?2:1;
    const opciones = p.items.map(id => `${G.FZ_ICO(id, 'sm')} Usar ${IT[id].n}<small>${IT[id].d}</small>`);
    let detalle = '';
    const oferta=ofertas[0];
    if (oferta) {
      const meta = feedB() ? 'Galletas' : 'Sello';
      detalle = `<div class="fz-reparto"><b><i class="fzq-coin"></i> ${p.f} fichas</b><span>${meta} · ${oferta.guardar}</span></div>`;
      if(oferta.enlace) detalle += '<small>Ganaste un minijuego. Hoy el envío es gratis.</small>';
      if(oferta.pase) detalle += '<small>Ganaste un minijuego. '+(oferta.ultima?'Última ocasión para usar tu descuento.':'Tienes un descuento de un solo uso.')+'</small>';
      for(const o of ofertas) {
        opciones.push(`<span class="fz-doble">${G.FZ_ICO('dado'+o.nd,'sm')} Tirar ${nombreDado(o)} · ${o.coste} fichas</span><small>De ${factor*o.nd} a ${factor*6*o.nd} pasos · Saldo ${o.quedan}</small><small class="fz-reserva"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16"><path fill="none" stroke="#8af1bd" stroke-width="3" stroke-linecap="round" d="M2 8l4 4 8-9"/></svg>${meta} + ${o.quedan-o.guardar} libres</small>`);
      }
    }
    const titulo = oferta?.enlace || (oferta?.pase ? 'Pase de remontada' : oferta ? 'Reparto de Tanuki' : '¿Cómo quieres jugar?');
    if (factor===2)detalle+='<small>Lago ×2 · Se duplica la suma de los dados</small>';
    const r = await ask(`<h3>${titulo}</h3>${detalle}${G.FZ_CUENTOS?.pista?.(S,i)||''}`,
      [oferta?'Tirar un dado · Gratis':'Tirar un dado<small>Guarda tus artículos para después</small>', ...opciones], [], 'fz-bolsa');
    if (!r || S !== partida) return 1;
    comprar = ofertas[r-1-p.items.length];
    if(!comprar&&G.FZ_REVES?.es(p.items[r-1])){
      const id=p.items[r-1];
      objetivo=await G.FZ_REVES.elegir(S,i,id,{ask,banner,esc});
      if(objetivo==null)return S===partida?useItem(i):1;
    }
    if (!comprar) k = p.items.splice(r - 1, 1)[0];
  } else if (G.FZ_REVES&&p.items.some(G.FZ_REVES.es)&&!p.items.includes('sello')){
    for(const id of p.items.filter(G.FZ_REVES.es)){
      const j=G.FZ_REVES.estrategia(S,i,id);
      if(j!=null&&G.FZ_REVES.aplicar(S,i,id,j)){
        k=id;objetivo=j;const indice=p.items.indexOf(k);
        if(indice>=0)p.items.splice(indice,1);
        break;
      }
    }
  }
  if(!human(i)&&!k&&ofertas.length&&(cpuLv(i)>0||Math.random()<.55)){
    const lejos = ofertas.length>1 && (S.rev || feedB() || distTo(p.pos,S.shrineAt)>8);
    comprar = ofertas[lejos ? 1 : 0];
  }
  if (comprar) {
    const vigente = S===partida && G.FZ_ECONOMIA.dados(S,p).find(o=>o.nd===comprar.nd);
    if (!vigente || vigente.coste!==comprar.coste || vigente.quedan!==comprar.quedan ||
       vigente.guardar!==comprar.guardar || !!vigente.pase!==!!comprar.pase || vigente.enlace!==comprar.enlace) return 1;
    p.f -= comprar.coste;
    p.sx.spent += comprar.coste;
    if(comprar.pase) p.paseUsado=true;
    if(comprar.enlace) p.enlaceUsado=true;
    hud(); sfx.coin(2);
    if (!human(i)) await banner(`<b>${esc(p.name)} tira ${nombreDado(comprar)}</b><small>${comprar.enlace||(comprar.pase?'Pase de remontada':'Reparto de Tanuki')} · −${comprar.coste} fichas</small>`, 1100, 'nb');
    if(S.st)S.st.origenDado = (comprar.enlace || (comprar.pase?'Pase de remontada':'Reparto de Tanuki'))+' · −'+comprar.coste+' fichas';
    return comprar.nd;
  }
  if (!human(i)&&!k) {
    if (!p.items.length) return 1;
    const d = distTo(p.pos, S.shrineAt); if (cpuLv(i) === 0 && !(p.items.includes('sello') && canSeal(i)) && Math.random() < .55) return 1; k = p.items.includes('sello') && canSeal(i) ? 'sello' : p.items.includes('hanko') && Math.random() < .75 ? 'hanko' : p.items.includes('lento') && d <= 6 ? 'lento' : p.items.includes('dado3') ? 'dado3' : p.items.includes('dado2') && d > 4 ? 'dado2' : p.items.includes('cambio') && Math.random() < .5 ? 'cambio' : null; if (!k) return 1; ((_i) => _i >= 0 && p.items.splice(_i, 1))(p.items.indexOf(k)); await banner(`${esc(p.name)} usa <b>${IT[k].e} ${IT[k].n}</b>`, 1100); }
  hud(); p.sx.items++;
  if(G.FZ_REVES?.es(k)){
    const detalle=k==='giroTodos'?'Un turno por jugador':esc(S.pl[objetivo].name)+(objetivo===i?' gira ahora':' gira en su próximo turno');
    sfx.event();
    await banner(G.FZ_ICO(k,'sm')+'<b>'+IT[k].n+'</b><small>'+detalle+'</small>',1700,'nb gold');
    return 1;
  }
  if (S.st && (k === 'dado2' || k === 'dado3')) S.st.origenDado = IT[k].n+' · de tu bolsa';
  if (k === 'dado2') return 2; if (k === 'dado3') return 3; if (k === 'lento') return -1;
  if (k === 'azar') { await teleport(i, ri(S.nodes.length)); return 1; }
  // La llegada por intercambio pertenece a quien gastó el artículo.
  const salida=p.pos;
  try{
  if (k === 'cambio') {
    const os=S.pl.map((q,j)=>j).filter(j=>j!==i&&!G.FZ_SORA?.activo(S,j)&&!G.FZ_MIYAJIMA?.activo?.(S,j));
    if(!os.length){
      p.items.push(k);p.sx.items--;hud();
      await banner('<b>Tus rivales están con Sora</b><small>Guardas el cambio de lugar.</small>',1400,'nb');
      return 1;
    }
    const v=os[ri(os.length)];
    await banner(`¡Cambias de lugar con ${esc(S.pl[v].name)}!`, 1000);
    if(S?.pl[i]!==p)return 1;
    if (G.FZ_PORTAL) { const a0 = p.pos, b0 = S.pl[v].pos; { const ao = p.out; p.out = S.pl[v].out; S.pl[v].out = ao; } try { await G.FZ_PORTAL.warp({ S, placeAll, focus, sfx, act }, [{ i, to: b0 }, { i: v, to: a0 }]); } catch (e) { console.warn('portal', e); [p, S.pl[v]].forEach(q => { q.obj.visible = true; q.obj.scale.setScalar(1); }); p.pos = b0; S.pl[v].pos = a0; p.hist = []; S.pl[v].hist = []; placeAll(); } focus(i); await sleep(300); return 1; } const a = p.pos, ao = p.out; p.pos = S.pl[v].pos; S.pl[v].pos = a; p.out = S.pl[v].out; S.pl[v].out = ao; p.hist = []; S.pl[v].hist = []; placeAll(); S.st.burst(p.obj.position.clone().setY(1), ['#3dd6ff', '#fff'], 30, { spd: 4 }); focus(i); await sleep(600); return 1; }
  }finally{
    if(k==='cambio'&&S===partida&&p.pos!==salida&&!p.out&&S.mec?.color?.activo)
      await G.FZ_COLOR?.paso(mecA(),i,p.pos);
  }
  if (k === 'sello') { await teleport(i, S.shrineAt); await shrineStop(i); return 1; }
  if (k === 'hanko') { const at = await sealSpot(i); if(S!==partida)return 1; if (at == null) { p.items.push('hanko'); p.sx.items--; hud(); return 1; } await stampCine(i, at); return 1; }
  return 1;
};
// minijuego aparte (duelo o premio) con su presentación
// Mario (2026-12-16): los minijuegos iban muy acelerados; todo lo que se mueve en ellos va a este ritmo
const PACE = .8; let FACE = null, ENMINI = false, MUSK = null; // MUSK: tema de música del minijuego que empieza (minijuego o duelo)
// Las sondas de pruebas contienen modelos con padre, cámaras y a veces el
// escenario entero. Soltar también las de juegos que no llegaron a su final.
const soltarMini = st => {
  FACE = MUSK = null; ENMINI = false;
  G.FZ_JUGO?.sale();
  G.FZ_CURPL = G.FZ_CURM = null;
  delete G._fzOjos;
  delete G._hataDbg;
  delete G._mcz;
  for (const k of ['_taruD','_mkD','_kmD','_tuD','_kbD','_drD','_njD']) delete window[k];
  const toma = st.toma;
  st.toma = st.vpFor = st.render2 = st.post = null;
  st._fzGo = st._hnPick = false;
  st.pace = 1;
  if (st._upd0) {
    const anteriores = st._upd0;
    st.upd = st.upd.filter(f => anteriores.has(f));
    st._upd0 = null;
    G._gpOwn = st.mandoPrevio;
    delete st.mandoPrevio;
  }
  // Si el juego falló entre el montaje de la palanca y su off(), los
  // oyentes de window y el siguiente cuadro aún sostienen el escenario.
  const cierres = st.cierresMini;
  st.cierresMini = null;
  if (cierres) for (const cerrar of cierres) {
    try { cerrar(); } catch (e) { loopErr(e); }
  }
  try { toma?.soltar(); } catch (e) { loopErr(e); }
};
const minOn = (on, M, practica=false) => {
  const st = S?.st;
  if (!st || (on && st.dead)) return;
  if (!on) { soltarMini(st); G.FZ_MANDO?.anotar?.(S,4); }
  else {
    G.FZ_MANDO?.anotar?.(S,3);
    st._upd0 = new Set(st.upd);
    st.mandoPrevio = G._gpOwn;
    st.cierresMini = new Set();
    G.FZ_EDICIONES?.vestir(st, S.board, M);
    st.toma = !practica && G.FZ_TOMA ? G.FZ_TOMA(st,M,G.FZ_CURPL) : null;
    G.FZ_CURM = M;
    G.FZ_GRADERIA?.(st,M,G.FZ_CURPL||S.pl);
    try { G.FZ_JUGO?.entra(st, M, G.FZ_CURPL||S.pl); } catch (e) { loopErr(e); } // polvo, rebotes y golpes (fiesta-jugo.js)
    loadEnd();
    st.pace = PACE;
    // La cámara de puntería de premios de un jugador se respeta.
    st.post = G.FZ_GUARD && !M?.noFit && !Object.values(G.FZ_SOLO || {}).includes(M)
      ? G.FZ_GUARD(st, S.pl) : null;
    FACE = M?.noFace ? null : { cam: st.cam }; ENMINI = true;
  }
  music.zona(on ? (MUSK || 'minijuego') : null);
  if (on && K.MUS) K.MUS.precarga();
  const o = $('#fzov');
  if (o) o.classList.toggle('fz-mini-on', !!on);
};
// Final de minijuego (pedido de Mario): cámara lenta con «¡Terminó!», luego la cámara va al ganador, festeja y le llueven sus monedas
// voz original (generada con IA para Kotodama, no copiada de ningún juego) que grita «¡Terminó!» junto con el letrero
let endBuf = null, endLoad = null; const loadEnd = () => { const a = ac(); if (!a || endBuf || endLoad) return endLoad; endLoad = fetch('snd/termino.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no)?.catch(no))).then(b => { endBuf = b; }).catch(() => { endLoad = null; }); return endLoad; };
const sayEnd = () => { try { const a = ac(); if (!a) return; if (!endBuf) { loadEnd(); return; } const s = a.createBufferSource(), g = a.createGain(); g.gain.value = .9; s.buffer = endBuf; s.connect(g).connect(a.destination); s.start(); } catch (e) {} };
// Los tiempos de presentación no alteran el reloj del minijuego.
const calmMini = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const miniEase = t => t * t * t * (10 + t * (-15 + 6 * t));
// Encuadrar las siluetas al terminar. Si hay dos o más ganadores, elegir el
// ángulo más cercano que deje ver a cada uno, incluso en un teléfono vertical.
const planoPodio = (st, mons) => {
  const TH = T(), centro = new TH.Vector3(), escala = new TH.Vector3();
  const bajo = (st.host?.clientHeight || innerHeight) < 510;
  const grupo = mons.map(m => {
    m.getWorldScale(escala);
    const h = (m.userData.h || 1.5) * Math.abs(escala.y);
    const w = (m.userData.w || (m.userData.h || 1.5) * .8) * Math.max(Math.abs(escala.x), Math.abs(escala.z));
    const pos = m.getWorldPosition(new TH.Vector3());
    const dragon = !!m.userData.flyer;
    // Con el vuelo de saludo, el pecho está una altura sobre la base y el
    // hocico avanza hacia el objetivo. Reservar sitio para crin y bigotes.
    pos.y += h * (dragon ? .99 : bajo ? .39 : .46);
    centro.add(pos);
    return { pos, h, dragon, r: Math.max(.4, w * (dragon ? .68 : .64)) };
  });
  centro.divideScalar(grupo.length);
  const inicio = st.camP.clone().sub(centro);
  const base = Math.atan2(inicio.x, inicio.z);
  let angulo = base, mejor = -Infinity;
  for (let paso = -6; paso <= 6 && grupo.length > 1; paso++) {
    const a = base + paso * Math.PI / 12;
    const x = Math.cos(a), z = -Math.sin(a);
    let margen = 1.12;
    for (let i = 0; i < grupo.length; i++) for (let j = 0; j < i; j++) {
      const p = grupo[i], q = grupo[j];
      const distancia = Math.abs((p.pos.x - q.pos.x) * x + (p.pos.z - q.pos.z) * z);
      margen = Math.min(margen, distancia / (p.r + q.r));
    }
    const valor = margen - .034 * Math.abs(paso);
    if (valor > mejor) { angulo = a; mejor = valor; }
  }
  const frente = new TH.Vector3(Math.sin(angulo), 0, Math.cos(angulo));
  const eje = new TH.Vector3(frente.z, 0, -frente.x);
  const tan = Math.tan(st.cam.fov * Math.PI / 360);
  const solo = grupo.length === 1;
  let distancia = 0, alto = 0;
  for (const { pos, h, r, dragon } of grupo) {
    const delta = pos.sub(centro), lateral = Math.abs(delta.dot(eje)), cerca = delta.dot(frente);
    const horizontal = (lateral + r) / (.86 * tan * st.cam.aspect);
    const aire = solo && !dragon ? (bajo ? .69 : .60) : .79;
    const vertical = (Math.abs(delta.y) + h * aire + .13 * Math.abs(cerca)) / (.89 * tan);
    const avance = dragon ? h * .94 : r * .4;
    distancia = Math.max(distancia, cerca + Math.max(horizontal, vertical) + avance);
    alto = Math.max(alto, h);
  }
  if (solo && grupo[0].dragon) centro.addScaledVector(eje, -.23 * alto);
  st.camAt.copy(centro);
  st.camT.copy(centro).addScaledVector(frente, distancia);
  st.camT.y += alto * (solo ? .23 : .34) + distancia * .07;
  return frente;
};
const endCine = async (pl, wi, gain, lbl, segundos = [], puntos = null) => { const ws = (Array.isArray(wi) ? wi : [wi]).filter(i => pl[i]), st = S.st, TH = T(), p = pl[ws[0]]; if (!p || !st || !st.s) return; st.post = null; st.render2 = null; $$('#fzov .fz-pads, #fzov .fz-tags, #fzov .fz-eyes').forEach(e => { e.style.transition = 'opacity .4s'; e.style.opacity = 0; });
  const quiet = calmMini(), pace = st.pace;
  st.pace = quiet ? 1 : .32;
  try {
    sayEnd(); bell(784, 0, .5, .08); bell(1175, .12, .7, .07);
    const margen=puntos?.length>1 ? Math.abs(puntos[0]-puntos[1]) : Infinity;
    const cerca=margen>0 && margen<=Math.max(1,.035*Math.max(Math.abs(puntos?.[0]||0),Math.abs(puntos?.[1]||0)));
    if (!quiet && st.toma?.mostrar(ws,cerca ? segundos : [])) {
      G.FZ_NET?.msg?.('¡Terminó!');
      await (st.toma.esperar?.()||sleep(940));
    } else await banner('<b class="big">¡TERMINÓ!</b>', 940, 'cd');
  } finally { st.toma?.soltar(); st.pace = pace; }
  if (!S || S.st !== st) return;
  const nm = ws.map(i => esc(pl[i].name));
  const who = nm.length > 1 ? nm.slice(0, -1).join(', ') + ' y ' + nm[nm.length - 1] : nm[0];
  const title = lbl || (ws.length > 1 ? `¡Empate! ¡${who} ganan!` : `¡${who} gana!`);
  const frase=!gain && !lbl && ws.length===1 && G.FZ_FICHA?.(G.FZ_CURM)?.voz;
  const reward = gain ? `<small>+${gain} fichas de fiesta${ws.length > 1 ? ' para cada quien' : ''}</small>`
    : frase ? `<small>${esc(frase)}</small>` : '';
  const mons = [];
  for (const i of ws) {
    let m = null;
    st.s.traverseVisible(o => {
      if (!m && o.userData.pc && o.userData.pc === pl[i].c && o !== pl[i].obj && !mons.includes(o)) m = o;
    });
    if (m) mons.push(m);
  }
  if (mons.length !== ws.length) {
    // Si una ficha ya salió de escena, dar el resultado completo en el cartel.
    jingle('gana');
    await banner(title + reward, 1800);
    return;
  }
  const vuelos = mons.filter(m => m.userData.flyer).map(m => [m.userData, m.userData.hold]);
  for (const [u] of vuelos) u.hold = true;
  try {
    await festejoMini(st, mons, segundos.map(i => pl[i].c), quiet, title, reward, gain);
  } finally {
    for (const [u, anterior] of vuelos) u.hold = anterior;
  }
};
const festejoMini = async (st, mons, plata, quiet, title, reward, gain) => {
  const TH = T();
  st.s.traverseVisible(o => {
    const u = o.userData;
    if (u.mood && u.pc) u.mood(mons.includes(o) ? 'win' : plata.includes(u.pc) ? 'smile' : 'sad', 3.5);
  });
  {
    const lado = planoPodio(st, mons);
    const giros = mons.map(m => {
      const q = new TH.Quaternion();
      m.parent.getWorldQuaternion(q).invert();
      const eje = lado.clone();
      if (m.userData.flyer) eje.applyAxisAngle(new TH.Vector3(0, 1, 0), -.24);
      eje.applyQuaternion(q);
      const desde = m.rotation.y;
      return { desde, hasta: angTo(desde, Math.atan2(eje.x, eje.z)), libre: m.userData.noFace, mirada:m.userData.gaze };
    });
    mons.forEach(m => { m.userData.noFace = true; });
    try {
      await enlaceCamara(st, 620, k => mons.forEach((m, i) => {
        const { desde, hasta } = giros[i];
        m.rotation.y = desde + (hasta - desde) * k;
        // Bajar la vista al tomar impulso, levantarla al encontrar la cámara.
        if (!quiet) m.userData.gaze=(giros[i].mirada||0)*(1-k) - .36*Math.sin(2*Math.PI*k);
      }), mons.length===1 ? .29 : .14);
    } finally {
      mons.forEach((m, i) => { m.userData.noFace = giros[i].libre; m.userData.gaze=giros[i].mirada; });
    }
  }
  if (!S || S.st !== st) return;
  mons.forEach(m => {
    const u = m.userData;
    const gesto = quiet ? 'orgullo' : u.flyer ? 'fist' : u.festejo?.(1) || (u.pj === 'neko' ? 'triunfoL' : 'triunfoR');
    if (u.has?.(gesto)) act(m, gesto, 1.6);
    else if (!quiet) act(m, 'cheer', 2.4);
  });
  jingle('gana');
  // Dejar ver el inicio del gesto antes de presentar el nombre.
  await sleep(160);
  if (!S || S.st !== st) return;
  if (!quiet && gain > 0) G.FZ_JUICE?.coin?.laurel?.(st, mons);
  await banner(title + reward, mons.length > 1 ? 2300 : 1900, 'fz-victoria');
};
// Volver durante el barrido y completar el aterrizaje antes del nuevo turno.
const boardBack = async (winners, skip, panel) => {
  const game = S, st = S.st, quiet = calmMini();
  const players = winners.map(i => game.pl[i]).filter(p => p && p.obj);
  const reveal = async () => {
    panel?.remove();
    if (S !== game) return;
    if (!skip) { st.render2 = null; st.setScene(game.board); }
    if (!players.length) { focus(0, 18, 22); return; }
    const at = players[0].obj.position.clone();
    for (const p of players.slice(1)) at.add(p.obj.position);
    at.multiplyScalar(1 / players.length);
    const radius = Math.max(...players.map(p => p.obj.position.distanceTo(at)));
    // La cortinilla cubre el cambio de escena. Descartar la inercia del
    // minijuego para no arrastrar el punto de mira desde el campo anterior.
    const zoom = st.portrait ? .78 : 1;
    st.look(at, 9.2 * zoom + radius, 7.6 * zoom + radius * .8);
    const tan = Math.tan(st.cam.fov * Math.PI / 360) * Math.min(1, st.cam.aspect);
    const margen = (radius + 1.45) / (.86 * tan) + radius;
    const eje = st.camT.clone().sub(at);
    const distancia = Math.max(eje.length(), margen);
    eje.normalize();
    st.camT.copy(at).addScaledVector(eje, distancia);
    if (!skip) {
      st._lift = 0;
      if (st._la) st._la.copy(at);
      st.camP.copy(st.camT);
      if (!quiet) {
        st.camP.addScaledVector(eje, 6.2);
        await enlaceCamara(st, 640);
      }
    }
    if (S !== game) return;
    if(st.rostrosMesa){
      const empate=players.length===game.pl.length;
      game.pl.forEach((p,i)=>st.rostrosMesa.marcar(i,empate?'avanza':players.includes(p)?'victoria':'pierde'));
    }
    players.forEach(p => {
      act(p.obj, players.length > 1 ? 'cheer' : 'jump', 1.1);
      if (!quiet) st.burst(p.obj.position.clone().setY(p.obj.position.y + 2), ['#ffd45a', '#fff'], 12, { spd: 3 });
    });
    sfx.coin(3);
    await sleep(skip || quiet ? 300 : 380);
  };
  if (skip) return reveal();
  await wipe(reveal, window.KCINE && !window.KCINE.off() ? 'tablero' : 'Fiesta');
};
// Minijuego solo de la compu saltado: resultado al azar pesado por la dificultad de cada una
const simOrder = (pl) => pl.map((p, k) => [k, Math.random() * [.6, 1, 1.6][p.lvl ?? 1]]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
// rankBy conserva el orden de los asientos en los empates. Ese orden no decide la apuesta.
const empateDuelo = ord => Array.isArray(ord?.sc) && ord.sc.length === 2 &&
  Number.isFinite(ord.sc[0]) && ord.sc[0] === ord.sc[1];
const sinGanador = ord => !Array.isArray(ord) || (ord[0] !== 0 && ord[0] !== 1) || empateDuelo(ord);
const cerrarSinGanador = async (ord, i, j, apuesta) => {
  const empate = empateDuelo(ord);
  focus(i);
  if (empate) [i, j].forEach(k => act(S.pl[k].obj, 'cheer', 1.6));
  const titulo = empate ? '¡Empate!' : 'Duelo interrumpido';
  await banner(`<b>${titulo}</b>${apuesta ? '<small>Cada uno conserva sus fichas</small>' : ''}`, 1800, 'gold');
  if (S) hud();
};
const playSub = async (M, pl) => { const S0 = Object.create(S); S0.pl = pl; S0.st = S.st;
  if(pl.length===2&&S.st.neo){
    const orden=await minijuegoPixel(pl.map(p=>S.pl.indexOf(p)));
    if(orden||S?.st!==S0.st)return orden||[];
  }
  const salida = await miniIntro(M, pl, (S.test ? '🧪 PRUEBA · ' : '') + (pl.length === 1 ? 'MINIJUEGO DE PREMIO' : 'DUELO 1 CONTRA 1'));
  if (S?.st !== S0.st) return pl.length === 1 ? 0 : [];
  if (salida === 'skip') { S.miInfo = null; const o = simOrder(pl); if (pl.length > 1) { await banner(`⏭ Duelo saltado<small>${esc(pl[o[0]].name)} ganó a ${esc(pl[o[1]].name)}</small>`, 1600); return o; } return Math.random() * [.6, 1, 1.4][pl[0].lvl ?? 1] * .7; } S.st.orbOn = false; $('#fzrc').hidden = true; let res;
  try {
    MUSK = pl.length > 1 ? 'duelo' : 'minijuego';
    minOn(1, M); MUSK = null;
    try { res = await (pl.length === 2 && window.KCINE && !window.KCINE.off() ? window.KCINE.versus({ rivales: pl, l: { img: cutImg(pl[0].c), img2: img(pl[0].c), name: pl[0].name, sub: pl[0].kind === 'human' ? 'Jugador' : 'Compu', color: COLS[S.pl.indexOf(pl[0])] }, r: { img: cutImg(pl[1].c), img2: img(pl[1].c), name: pl[1].name, sub: pl[1].kind === 'human' ? 'Jugador' : 'Compu', color: COLS[S.pl.indexOf(pl[1])] }, kanji: '決闘', title: 'Duelo 1 contra 1', sub: M.n }, () => M.run(S0)) : wipe(() => M.run(S0), pl.length === 1 ? '🏆' : '⚔️')); } catch (e) { console.error(e); if (S && S.test) S.testErr = e; res = pl.length === 1 ? 0 : []; }
    if (S?.st !== S0.st) return res;
    if (pl.length===2 && !sinGanador(res))
      G.FZ_CARACTER?.anotar(S,[S.pl.indexOf(pl[res[0]])],[S.pl.indexOf(pl[1-res[0]])],'duelo');
    try {
      const gana=pl.length>1 ? !sinGanador(res) : !!res;
      if (!M.ownEnd && gana) await endCine(pl,pl.length>1?res[0]:0,0);
      else {
        // Un empate o una tanda sin premio también tienen jugada, pero
        // no se anuncian como victorias ni se vuelven a ejecutar sus reglas.
        if (!M.ownEnd && pl.length===1) jingle('pierde');
        const ws=gana ? [pl.length>1?res[0]:0] : [];
        if (!calmMini() && S0.st.toma?.mostrar(ws,[])) await (S0.st.toma.esperar?.()||sleep(940));
      }
    } catch (e) { console.error(e); }
  } finally { if (S?.st === S0.st) minOn(0); }
  if (S?.st !== S0.st) return res;
  S.st.orbOn = true; S.miInfo = null; await wipe(() => { if (S?.st === S0.st) S.st.setScene(S.board); }, '🎲'); return res; };
const pickSub = (REG, key) => { if (S.forceSub && REG[S.forceSub]) return REG[S.forceSub]; const ks = Object.keys(REG); S[key] = (S[key] && S[key].length ? S[key] : ks.slice().sort(() => Math.random() - .5)); return REG[S[key].pop()]; };
const vsSpace = async (i) => { const p = S.pl[i], os = S.pl.map((q, j) => j).filter(j => j !== i); if (!os.length || !G.FZ_DUEL) return;
  if (window.KCINE && !window.KCINE.off()) { G.FZ_NET && G.FZ_NET.msg('<b>¡CASILLA VS!</b><small>Reta a alguien a un duelo</small>'); await window.KCINE.card({ e: 'duelo', kanji: '決闘', title: '¡Casilla VS!', sub: 'Reta a alguien a un duelo', color: '#ff5a3d', ms: 1500 }); } else await banner('⚔️ <b>¡CASILLA VS!</b><small>Reta a alguien a un duelo</small>', 1300);
  let v; const CQ = G.FZ_CUADRO && G.FZ_CUADRO.on ? G.FZ_CUADRO : null; if (human(i) && CQ) v = os[await ask(`<div class="fzq-head">${CQ.face(img(p.c), p.name, COLS[i], 'retador', 'big')}</div><h3>¿A quién retas a un duelo?</h3>`, os.map(j => CQ.face(img(S.pl[j].c), S.pl[j].name, COLS[j], `${CQ.coin}${S.pl[j].f}`)), [], 'fzq-pick')];
  else if (human(i)) v = os[await ask(`${window.KCINE ? `<div class="kc-askemb">${window.KCINE.emb('duelo')}</div>` : '<div style="font-size:46px">⚔️</div>'}<h3>${esc(p.name)}, ¿a quién retas?</h3>`, os.map(j => `<img src="${img(S.pl[j].c)}" alt="" style="width:34px;height:34px;object-fit:contain;vertical-align:middle"> ${esc(S.pl[j].name)} · 🎉 ${S.pl[j].f}`))];
  else v = cpuLv(i) === 0 ? os[ri(os.length)] : os.sort((a, b) => S.pl[b].f - S.pl[a].f)[0]; const q = S.pl[v];
  const bet = async (j) => { const r = S.pl[j], opts = [5, 10, 15, 20, 30].filter(x => x <= r.f); if (!opts.length) return 0; if (!human(j)) { const L = cpuLv(j); return L === 0 ? opts[ri(Math.min(2, opts.length))] : L === 2 ? opts[Math.max(0, opts.length - 1 - ri(2))] : opts[ri(opts.length)]; }
    const w0 = S.who; S.who = j; const CQ = G.FZ_CUADRO && G.FZ_CUADRO.on ? G.FZ_CUADRO : null, o2 = j === i ? v : i; const k = CQ ? await ask(`${CQ.vs(CQ.face(img(r.c), r.name, COLS[j], 'apuesta', 'big'), CQ.face(img(S.pl[o2].c), S.pl[o2].name, COLS[o2], 'no mira', 'dim'))}<h3>${esc(r.name)}, elige tu apuesta en secreto</h3><p class="small">Que no vea ${esc(S.pl[o2].name)}. Se juega por la apuesta más pequeña de los dos.</p>`, opts.map(x => `<span class="fzq-bet"><i class="fzq-coin"></i><b>${x}</b><small>fichas</small></span>`), [], 'fzq-bets' + (S.pl[j].dev ? ' fz-secret' : '')) : await ask(`<div style="font-size:42px">🤫</div><h3>${esc(r.name)}: elige tu apuesta en secreto</h3><p class="small">Que no vea tu rival. Se juega por la apuesta más pequeña de los dos.</p>`, opts.map(x => `🎉 ${x}`), [], S.pl[j].dev ? 'fz-secret' : ''); S.who = w0; return opts[k]; };
  const b1 = await bet(i), b2 = await bet(v), stake = Math.min(b1, b2, p.f, q.f);
  { const CQ = G.FZ_CUADRO && G.FZ_CUADRO.on ? G.FZ_CUADRO : null; if (CQ) await banner(`<b>¡Se juega por ${stake} fichas!</b>${CQ.vs(CQ.face(img(p.c), p.name, COLS[i], `apostó ${CQ.coin}${b1}`), CQ.face(img(q.c), q.name, COLS[v], `apostó ${CQ.coin}${b2}`))}`, 2000, 'fzb-duel'); else await banner(`${esc(p.name)} apostó <b>${b1}</b> · ${esc(q.name)} apostó <b>${b2}</b><small>¡Se juega por ${stake} 🎉!</small>`, 2000); }
  const M = pickSub(G.FZ_DUEL, 'dbag'); const ord = await playSub(M, [p, q]); if (!S) return;
  if (sinGanador(ord)) return cerrarSinGanador(ord, i, v, stake);
  const w = ord[0] === 0 ? i : v, l = w === i ? v : i;
  focus(w); act(S.pl[w].obj, 'cheer', 2); act(S.pl[l].obj, 'fall', 1.6); if (stake) { await sleep(600); await flowF(l, w, stake); } await banner(`🏆 <b>${esc(S.pl[w].name)}</b> gana el duelo${stake ? ` y se lleva ${stake} 🎉` : ''}`, 1800); hud(); };
const PRZ = [['sello', 'lento'], ['dado3', 'azar'], ['dado2', 'cambio']];
const prizeSpace = async (i) => { const p = S.pl[i], IT = G.FZ_ITEMS; if (!G.FZ_SOLO) return; const tier = PRZ[ri(PRZ.length)], top = tier[ri(2)], low = top === 'sello' || top === 'lento' ? 'dado2' : top === 'dado3' || top === 'azar' ? 'dado2' : 'azar';
  const PJ = G.FZ_JUICE && G.FZ_JUICE.prize; // Mario: más calma y emoción (tarjetas de premio antes, medidor con suspenso después)
  if (PJ) await PJ.intro(i, top, low); else await banner(`🏆 <b>¡CASILLA DE PREMIO!</b><small>Si lo haces muy bien: ${G.FZ_ICO(top, 'sm')} ${IT[top].n} · si lo haces bien: ${G.FZ_ICO(low, 'sm')} ${IT[low].n}</small>`, 2200);
  const M = pickSub(G.FZ_SOLO, 'sbag'), r = await playSub(M, [p]); focus(i);
  const k = r >= .7 ? top : r >= .35 ? low : null; if (PJ) await PJ.result(i, r, top, low); if (!k) { if (!PJ) await banner('Esta vez no hubo premio… ¡+3 🎉 por intentarlo!', 1500); addF(i, 3); return; }
  if (p.items.length >= 3) { addF(i, IT[k].cost); await banner(`Tu bolsa está llena: te dan ${IT[k].cost} 🎉`, 1500); return; }
  p.items.push(k); act(p.obj, 'cheer', 2); hud(); await itemFx(i, k); };
// remolino: una nubecita gris recoge al personaje y lo regresa casilla por casilla (pedido de Mario: antes flotaba hacia atrás)
const revBack = async (i) => { const p = S.pl[i]; const back = Math.min(3, p.hist.length); await banner(`🌀 <b>¡Remolino!</b><small>Retrocedes ${back} casillas</small>`, 1200, 'bad'); const nube = back > 0 && p.obj && p.obj.userData.act; if (nube) { S._w0 = 1; S._wPrev = null; await cloudOn(i, 1); }
  const badge = back ? stepBadge(i,back) : null;
  for (let k = 0; k < back; k++) {
    const prev = p.hist.pop(); badge.userData.point(p.pos,prev); p.pos = prev; S._wNx = p.hist.length ? p.hist[p.hist.length - 1] : null; await hopTo(i, p.pos, nube && k === back - 1, null, badge);
    if (k+1 < back) badge.userData.set(back-k-1);
  }
  badge?.userData.off(); S._wNx = null; if (S && p.obj && p.obj.userData.ride) await cloudOff(i); placeAll(); };
// Al pasar el turno, un vecino mira a quien va a tirar y recibe una
// reverencia. Sucede dentro del rótulo, sin consumir azar de la partida.
const ultimoSaludo = new WeakMap();
const saludoVecino = i => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const partida = S, st = S.st, jugador = S.pl[i].obj;
  const firmas = G.FZ_ANIM?.relevo && localStorage.kFzFirmas !== '0' && localStorage.kFzVida !== '0';
  const libre = o => o && o.visible && o.parent === st.s && !o.userData.ride && !o.userData.post &&
    (!o.userData.flyer || firmas && o.userData.observar && !o.userData.hold) &&
    !o.userData.gaze && o.userData.anim && o.userData.anim()[0] === 'idle';
  if (!libre(jugador)) return;
  const a = jugador.position;
  const anterior = ultimoSaludo.get(partida);
  ultimoSaludo.delete(partida);
  let vecino, dist = 3.6;
  for (const { obj } of partida.pl) {
    if (obj === jugador || !libre(obj) || Math.abs(obj.position.y - a.y) > .6) continue;
    if (anterior && anterior.includes(jugador) && anterior.includes(obj)) continue;
    const dx = obj.position.x - a.x, dz = obj.position.z - a.z;
    const d = Math.hypot(dx, dz);
    // Si uno quedaría de espaldas incluso después de girarse, esperar a otro encuentro.
    const frente = (o, x, z) => x * Math.sin(o.rotation.y) + z * Math.cos(o.rotation.y);
    if (frente(jugador, dx, dz) < -.48 * d || frente(obj, -dx, -dz) < -.48 * d) continue;
    if (d > .85 && d < dist) { vecino = obj; dist = d; }
  }
  if (!vecino) return;
  ultimoSaludo.set(partida, [jugador, vecino]);
  const gesto = (o, otro, demora) => {
    const u = o.userData, inicio = o.rotation.y, mirada = u.gaze;
    const rumbo = Math.atan2(otro.position.x - o.position.x, otro.position.z - o.position.z);
    const relevo = firmas && G.FZ_ANIM.relevo(u.pj, o, otro);
    // Primero los ojos, después el pecho. El dragón gira el hocico y
    // conserva la orientación de su trayectoria y la longitud de la cola.
    const limite = u.flyer ? 0 : (partida.fastCpu ? .53 : .78) * (relevo ? .84 : 1);
    const giro = Math.max(-limite, Math.min(limite, angTo(inicio, rumbo) - inicio));
    const formal = ['samurai', 'monje', 'geisha'].includes(u.pj);
    let angulo = inicio, ojos = mirada, sonrisa = false;
    return t => {
      const k = Math.max(0, (t - demora) / (1 - demora));
      if (relevo) {
        if (o.rotation.y === angulo) {
          const pecho = ease(Math.max(0, Math.min(1, (k - .06) / .33, (1 - k) / .36)));
          o.rotation.y = angulo = inicio + giro * pecho;
        }
        if (t === 1) relevos.delete(o);
        else relevos.set(o, relevo(k, angTo(angulo, rumbo) - angulo));
        return;
      }
      const vuelta = ease(Math.min(1, k / .31, (1 - k) / .33));
      if (!sonrisa && k > .14 && k < .5) {
        sonrisa = true;
        if (u.mood) u.mood('smile', .48 * RIT());
      }
      // Si otra acción toma el control, respetar sus valores.
      if (o.rotation.y === angulo) o.rotation.y = angulo = inicio + giro * vuelta;
      if (u.gaze === ojos) {
        const fase = Math.max(0, Math.min(1, (k - .19) / .55));
        const cabeceo = Math.sin(Math.PI * fase) ** 2;
        // En el saludo del tablero el jabalí asiente dos veces, el gato
        // escucha primero y Kitsune sigue la mirada antes de asentir.
        const acento = u.pj === 'inoshishi' ? -.23 * Math.sin(2 * Math.PI * fase) ** 2 :
          u.pj === 'neko' ? .16 * vuelta - .33 * cabeceo :
          u.pj === 'kitsune' ? -.22 * cabeceo + .105 * Math.sin(2 * Math.PI * fase) * cabeceo :
          (formal ? -.48 : -.32) * cabeceo;
        u.gaze = ojos = t === 1 ? mirada : acento;
      }
    };
  };
  const anima = gesto(vecino, jugador, 0), responde = gesto(jugador, vecino, .21);
  let activo = true;
  const termina = () => { if (activo) { activo = false; anima(1); responde(1); } };
  st.tween(1060, (_, t) => {
    if (!activo) return;
    if (t === 1 || S !== partida || S.cur !== i || jugador.parent !== st.s || vecino.parent !== st.s ||
        !jugador.visible || !vecino.visible || (firmas && (jugador.userData.gaze || vecino.userData.gaze))) return termina();
    anima(t); responde(t);
  });
  return { termina, vecino };
};
const soraA = () => ({...mecA(),rollDice,stepBadge});
const turnOf = async (i) => {
  const partida=S;
  // El circuito no invierte su sentido. La reversa individual se conserva
  // hasta el siguiente turno en tierra.
  const giro=!G.FZ_SORA?.activo(S,i)&&!G.FZ_MIYAJIMA?.activo?.(S,i)&&!G.FZ_SECRETOS?.sustituye(S)&&G.FZ_REVES?.empezar(S,i);
  try{
    if(giro){
      S.cur=S.who=i;hud();
      await banner(G.FZ_ICO('giroUno','sm')+'<b>'+esc(S.pl[i].name)+' gira este turno</b><small>Luego vuelve al sentido del tablero.</small>',1700,'nb');
      if(S!==partida)return;
    }
    return await jugarTurno(i);
  }finally{
    if(G.FZ_REVES?.terminar(partida,i)&&S===partida)hud();
  }
};
const jugarTurno = async (i) => {
  S.cur = i; S.who = i; S.miInfo = null; hud(); const p = S.pl[i]; S.fastCpu = p.kind !== 'human' && !S.test && !(G.FZ_RITMO && G.FZ_RITMO.off());
  if (K.VOZ) setTimeout(() => S?.pl[i]===p && K.VOZ.pl(p, 'turno'), 250); /* «My turn!», «Okay!»… con su voz (voces.js) */
  G.FZ_CUENTOS?.montar?.(S,i);
  if(G.FZ_MIYAJIMA?.activo?.(S,i)){
    try{if(await G.FZ_MIYAJIMA.cruzar(i,mecA()))return;}
    catch(e){console.warn('Volver de la isla',e);}
    if(S?.pl[i]!==p)return;
  }
  if(G.FZ_ZONAS?.activo(S)){
    await G.FZ_ZONAS.turno({...soraA(),diceAway},i);
    return;
  }
  if(G.FZ_SORA?.activo(S,i)){
    await G.FZ_PASAJES?.turno(i,mecA());
    if(S?.pl[i]===p)await G.FZ_SORA.turno(soraA(),i);
    return;
  }
  const saludo = saludoVecino(i);
  S.st.rostrosMesa?.marcar(i,'turno',saludo?S.pl.findIndex(q=>q.obj===saludo.vecino):-1);
  planoFicha(i, saludo?.vecino);
  const pistaTurno = G.FZ_SENDAS_SECRETAS?.titulo(S)||(human(i) ? G.FZ_CUENTOS?.pista?.(S,i)||'' : '');
  // La compu empieza a jugar con su letrero todavía a la vista. Las personas tienen el dado al terminar de presentarse.
  const avisoTurno = banner(`<span class="dot" style="background:${COLS[i]}"></span> Turno de <b>${esc(p.name)}</b>${pistaTurno}`, pistaTurno ? 1700 : S.fastCpu ? 1000 : 750, 'nb turno');
  try { await (S.fastCpu ? leer(500) : avisoTurno); } finally { saludo?.termina(); }
  if (S?.pl[i]!==p) return;
  if (G.FZ_PASAJES) {
    await G.FZ_PASAJES.turno(i, mecA());
    if (S?.pl[i] !== p) return;
  }
  if(G.FZ_SORA?.activo(S,i) || G.FZ_SORA?.puede(S,i,p.pos)&&await G.FZ_SORA.ofrecer(mecA(),i)){
    if(S?.pl[i]===p)await G.FZ_SORA.turno(soraA(),i);
    return;
  }
  if(S?.pl[i]!==p)return;
  const viaje=G.FZ_SECRETOS;
  const previo=await viaje?.turno(mecA(),i,0,true);
  if(S?.pl[i]!==p)return;
  const entreRaices=viaje?.sustituye(S);
  const nd = entreRaices ? 1 : await useItem(i); if (S?.pl[i]!==p) return;
  const resultado = await rollDice(i, nd);
  const {num}=resultado;
  let n=resultado.n;
  if(S?.pl[i]!==p||!num)return;
  viaje?.recordar(S,i,resultado.tirada??n);
  const efecto=previo||await viaje?.turno(mecA(),i,n);
  if(S?.pl[i]!==p)return;
  if(efecto?.sustituye){
    // La ruta en miniatura conserva la casilla y los objetos del parque.
    const restos=num.userData.dice;
    num.userData.dice=null;
    num.userData.off();
    if(restos)await diceAway(restos);
    if(S?.pl[i]===p){S.fastCpu=false;placeAll();}
    return;
  }
  if(efecto?.pasos){n+=efecto.pasos;num.userData.set(n);}
  if (S?.pl[i]===p && num && G.FZ_PASAJES?.espejo?.(S)) {
    // Sólo se duplica lo que salió en los dados. Kohi, el pincel y los
    // demás efectos conservan sus pasos y condiciones de activación.
    const caras=resultado.tirada??n, ayuda=n-caras;
    n+=caras;
    num.userData.set(n);
    await banner('<b>Lago ×2</b><small>'+caras+' × 2'+(ayuda?' + '+ayuda:'')+' = '+n+' pasos</small>',1540,'gold nb');
  }
  if (S?.pl[i]!==p || !num) return; await walk(i, n, num); if (S?.pl[i]!==p) return; if (num.userData.dice) { const dd = num.userData.dice; num.userData.dice = null; await diceAway(dd); if(S?.pl[i]!==p)return; } if (n <= 0) num.userData.off(); placeAll();
  // La casilla de embarque no es un segundo premio. También se excluye
  // el duelo por coincidencia si el viaje empezó en la última losa.
  if(G.FZ_SORA?.activo(S,i)||G.FZ_MIYAJIMA?.activo?.(S,i))return;
  const zorroSellado=await resolverSello(i);
  if(S?.pl[i]!==p)return;
  if(zorroSellado){
    if(S.round>S.rounds-3)await clashSpace(i);
    if(S?.pl[i]===p)S.fastCpu=false;
    return;
  }
  // La casilla activada sigue siendo el cruce. El desplazamiento de
  // cortesía no dispara otra ruleta, otra estrella ni una segunda renta.
  const turno = S;
  const cruce = S.sby && !S.forceTile && S.nodes[p.pos].hub && G.FZ_CRUCE;
  let multitud = false;
  if (cruce) {
    multitud = await cruce.corriente(i, { ...mecA(), stepBadge });
    if (S !== turno) return;
  }
  if (!multitud && G.FZ_MECA && !S.forceTile) { await G.FZ_MECA.land(i, mecA()); if (S !== turno) return; }
  const t = multitud ? 'jct' : S.forceTile || S.nodes[p.pos].k;
  if (t === 'blue' || t === 'jct' || t === 'start' || t === 'red') planoFicha(i, null, true);
  await sleep(120); if(S?.pl[i]!==p)return; if (G.FZ_JUICE) { G.FZ_JUICE.label(t === 'shop' && S.nodes[p.pos].exclusiva ? 'solo' : t); await sleep(420); } // nombre de la casilla con brillo
  if (S?.pl[i] !== p) return;
  const trazo=G.FZ_CUENTOS?.pintar(S,i,t);
  if(trazo){
    await banner(trazo,1890,'gold nb');
    if(S?.pl[i]!==p)return;
  }
  const luz=G.FZ_FERIA?.premio?.(S,p,t)||G.FZ_LEYENDAS?.premio?.(S,p,t);
  const defensa = (luz && t==='red' && {nombre:typeof luz==='string'?luz:'El desfile te protege'}) || G.FZ_FERIA?.usar(S,p,t) || G.FZ_CUENTOS?.usar(p,t) || G.FZ_VIAJES?.proteger(p,t) || ((t === 'red' || t === 'fox') && G.FZ_DESPERTAR?.usar?.(S,i,t));
  const F5 = S.fin5 || {};
  if(t==='flip'&&S.giroActual===i)G.FZ_REVES.terminar(S,i);
  if (!defensa && t==='red') G.FZ_ALBUM?.instante?.(S,i,'¡Vaya caída!');
  if (defensa) {
    hud(); act(p.obj,'cheer',1.2);
    await banner('<b>'+defensa.nombre+'</b><small>'+(t === 'rev' ? 'Te quedas en tu casilla' : t === 'fox' ? 'El zorro pasó de largo' : 'No pierdes fichas')+'</small>',1420,'gold nb');
    if (S?.pl[i] !== p) return;
  }
  else if (t === 'blue' || t === 'jct' || t === 'start' || t === 'red') {
    const doble=(t==='red'||t==='blue')&&G.FZ_PASAJES?.espejo?.(S)?2:1;
    // Con cuatro fichas o menos, reducir una pérdida de seis a cuatro
    // no cambia el saldo. Reservar la ayuda para cuando sea útil.
    const sui=!luz&&(doble===1||t!=='red'||p.f>4)&&G.FZ_CUENTOS?.bono?.(S,i,t,0,true);
    if(t==='red'){
      p.sx.bad++;
      const cambio=addF(i, doble*(F5.red||sui ? -2 : -3));
      if(!interpretaFicha(p.obj)){
        p.obj.userData.amp = 1.8; act(p.obj, 'fall'); setTimeout(() => p.obj.userData.amp = 1, 1500);
      }else if(!cambio)p.obj.userData.mood?.('focus',.52);
    }else{
      p.sx.blue++;
      const cambio=addF(i, doble*(luz||sui ? 2 : 1));
      // Conservar la elección original. La recogida individual sustituye
      // al salto sencillo solo en la casilla de una ficha.
      const gesto=Math.random()<.5?'cheer':'jump';
      if(gesto==='cheer' || cambio>1 || !interpretaFicha(p.obj))act(p.obj,gesto,1.6);
    }
    if(sui){
      const valor=t==='red'?'Pierdes '+2*doble+' en vez de '+3*doble:'Ganas '+2*doble+' en vez de '+doble;
      await banner('<b>Sui te ayuda'+(doble===2?' · Lago ×2':'')+'</b><small>'+valor+'</small>',1420,'gold nb');
      if(S?.pl[i]!==p)return;
    }
  }
  else if (t === 'flip') { S.rev = !S.rev; sfx.event(); S.st.burst(p.obj.position.clone().setY(1.5), ['#7c4dff', '#fff', '#3dd6ff'], 40, { spd: 5 }); await banner(`🔄 <b>¡REVERSA!</b><small>${S.rev ? 'Ahora todos avanzan hacia el otro lado' : 'Todos vuelven a avanzar como al principio'}</small>`, 1800); S.pl.forEach(q => act(q.obj, 'jump', 1)); hud(); }
  else if (t === 'vs') await vsSpace(i);
  else if (t === 'prz') await prizeSpace(i);
  else if (t === 'bev') { if(G.FZ_ESTRELLA) G.FZ_ALBUM?.travesura(S,i,'vuelo'); p.sx.evt++; const X = G.FZ_SCENE && G.FZ_SCENE[G.FZ_BOARDS[S.bi].id]; if (G.FZ_ESTRELLA) { try { await G.FZ_ESTRELLA.play(i, { S, act, focus, sfx }, S.nodes[p.pos], G.FZ_BOARDS[S.bi].id); } catch (e) { console.warn('estrella', e); } if (S !== turno) return; } /* cinemática de la estrella dorada (fiesta-estrella.js) */ const A = { ...mecA(), stepBadge };
    if (!await G.FZ_VIAJES?.visitar(i, A) && S === turno) {
      if (S.nodes[p.pos].ev === 'ruleta') await eventSpace(i);
      else if (X && X.event) await X.event(i, A, S.nodes[p.pos]);
      else addF(i, 3);
    }
    if (S !== turno) return;
    hud();
  } // casilla especial del tablero (algo pasa en el mapa)
  else if (t === 'evt') { p.sx.evt++; await eventSpace(i); } else if (t === 'shop') await shopStop(i);
  else if (t === 'senbei') { if (feedB()) await G.FZ_NARA.stall(naA(), i, true); else addF(i, 3); }
  else if (t === 'item') { const ks = Object.keys(G.FZ_ITEMS).filter(k => k !== 'sello' && !G.FZ_ITEMS[k].soloTienda), k = ks[ri(ks.length)]; if (p.items.length < 3) { p.items.push(k); hud(); await itemFx(i, k); } else addF(i, 3); hud(); }
  else if (t === 'rev') { p.sx.bad++; await revBack(i); }
  else if (t === 'fox' && G.FZ_MECA && G.FZ_MECA.fox) { p.sx.bad++; G.FZ_ALBUM?.travesura(S,i,'zorro'); await G.FZ_MECA.fox(i, mecA()); }
  else if (t === 'fox') { p.sx.bad++; await banner('🦊 <b>¡El zorro travieso!</b><small>Se lleva 5 fichas… o un artículo</small>', 1400, 'bad'); if (p.items.length && Math.random() < .5) { p.items.splice(ri(p.items.length), 1); hud(); } else addF(i, -5); }
  if (S && t !== 'vs' && S.round > S.rounds - 3) await clashSpace(i); // últimos 3 turnos: si caes donde está otro, ¡batalla!
  await sleep(220); if (S) S.fastCpu = false;
};
// Brenda (2026-12-18): en los últimos 3 turnos, si dos caen en la misma casilla hay batalla (duelo 1 contra 1 por 10 fichas)
const clashSpace = async (i) => { const p = S.pl[i]; if (!p || !G.FZ_DUEL || G.FZ_SORA?.activo(S,i) || G.FZ_MIYAJIMA?.activo?.(S,i)) return; const os = S.pl.map((q, j) => j).filter(j => j !== i && S.pl[j].pos === p.pos && !G.FZ_SORA?.activo(S,j)&&!G.FZ_MIYAJIMA?.activo?.(S,j)); if (!os.length) return;
  let v; if (os.length === 1) v = os[0]; else if (human(i)) { const CQ = G.FZ_CUADRO && G.FZ_CUADRO.on ? G.FZ_CUADRO : null; v = os[await ask(CQ ? `<div class="fzq-head">${CQ.face(img(p.c), p.name, COLS[i], 'retador', 'big')}</div><h3>Hay varios aquí. ¿Contra quién peleas?</h3>` : `<h3>${esc(p.name)}, hay varios aquí. ¿Contra quién peleas?</h3>`, os.map(j => CQ ? CQ.face(img(S.pl[j].c), S.pl[j].name, COLS[j], `${CQ.coin}${S.pl[j].f}`) : `${esc(S.pl[j].name)} · 🎉 ${S.pl[j].f}`), [], CQ ? 'fzq-pick' : '')]; } else v = os.sort((a, b) => S.pl[b].f - S.pl[a].f)[0];
  const q = S.pl[v]; focus(i); act(p.obj, 'jump', 1.4); act(q.obj, 'jump', 1.4); sfx.event && sfx.event(); S.st.burst(p.obj.position.clone().setY(1.5), ['#ff5a3d', '#ffd45a', '#fff'], 36, { spd: 5 });
  if (window.KCINE && !window.KCINE.off()) { G.FZ_NET && G.FZ_NET.msg('<b>¡BATALLA!</b><small>Cayeron en la misma casilla</small>'); await window.KCINE.card({ e: 'duelo', kanji: '合戦', title: '¡Batalla!', sub: `${p.name} y ${q.name} cayeron en la misma casilla`, color: '#ff5a3d', ms: 1700 }); } else await banner(`⚔️ <b>¡BATALLA!</b><small>${esc(p.name)} y ${esc(q.name)} cayeron en la misma casilla</small>`, 1600);
  const stake = Math.min(10, p.f, q.f); await banner(`<b>¡Se juega por ${stake} fichas!</b><small>El que gane el duelo se las lleva</small>`, 1600);
  const M = pickSub(G.FZ_DUEL, 'dbag'); const ord = await playSub(M, [p, q]); if (!S) return;
  if (sinGanador(ord)) return cerrarSinGanador(ord, i, v, stake);
  const w = ord[0] === 0 ? i : v, l = w === i ? v : i;
  focus(w); act(S.pl[w].obj, 'cheer', 2); act(S.pl[l].obj, 'fall', 1.6); if (stake) { await sleep(600); await flowF(l, w, stake); } await banner(`🏆 <b>${esc(S.pl[w].name)}</b> gana la batalla${stake ? ` y se lleva ${stake} 🎉` : ''}`, 1800); hud(); };
// recta final (últimas 5 rondas): reglas especiales y una ayuda pequeña al último, solo de vez en cuando y solo si va de verdad atrás
const lastIdx = () => {
  const orden=S.pl.map((p,i)=>i).sort((a,b)=>S.pl[a].lan-S.pl[b].lan||S.pl[a].f-S.pl[b].f);
  const p=S.pl[orden[0]];
  const ultimos=orden.filter(i=>S.pl[i].lan===p.lan && S.pl[i].f===p.f);
  return ultimos.length===1?orden[0]:ultimos[ri(ultimos.length)];
};
const behind = (l) => { const a = S.pl[l], top = Math.max(...S.pl.map(p => p.lan)); return a.lan < top || Math.max(...S.pl.map(p => p.f)) - a.f >= 10; };
const finalStretch = async () => {
  S.fin5 = { red: true, cheap: true }; sfx.fan(); S.st.confetti(S.pts[S.shrineAt].clone().setY(4), 80);
  await host([`¡Atención! Soy Tanuki otra vez… ¡empieza la <b>RECTA FINAL</b>! 🔥`, `${G.FZ_PASAJES?.espejo?.(S)?'Las rojas bajan a 2 fichas. Con el lago ×2 quitan 4.':'Las casillas rojas quitan solo 2 fichas.'} ${feedB() ? '¡Lleva galletas a los ciervos!' : 'El sello baja a ' + sello() + ' fichas.'} Sigue ganando minijuegos para llegar al templo.`, `Y de vez en cuando habrá una <b>sorpresa</b>. ¡Todavía cualquiera puede ganar!`], S.pts[S.shrineAt].clone());
  const l = lastIdx(), p = S.pl[l], ayuda=G.FZ_ECONOMIA.ayuda(S,l,5);
  if (!behind(l) || !ayuda) return;
  focus(l,6,9);
  await banner(`<b>Un impulso para ${esc(p.name)}</b><small>+${ayuda} para ${feedB()?'las galletas':'el sello'}</small>`,2000);
  addF(l,ayuda); hud();
};
const surprise = async () => {
  const l=lastIdx(), ayuda=G.FZ_ECONOMIA.ayuda(S,l,4);
  const ultimo=S.pl[l];
  const tierra=S.pl.filter((_,j)=>!G.FZ_SORA?.activo(S,j)&&!G.FZ_MIYAJIMA?.activo?.(S,j));
  const kinds=tierra.length>1?['shuffle']:[];
  if(behind(l)){
    if(!G.FZ_SORA?.activo(S,l)&&!G.FZ_MIYAJIMA?.activo?.(S,l))kinds.push('move');
    if(S.pl[l].items.length<3) kinds.push('dice');
    if(ayuda) kinds.push('rain');
    if(!ultimo.abrigoRuta && !ultimo.impulsoRuta) kinds.push('elegir');
  }
  if(!kinds.length)return;
  const k=kinds[ri(kinds.length)]; sfx.event();
  if (k === 'rain') { await banner(`<b>¡Lluvia de fichas!</b><small>${esc(S.pl[l].name)} recibe +${ayuda}</small>`, 2000); addF(l, ayuda); }
  else if (k === 'shuffle') {
    await banner(tierra.length===S.pl.length?'<b>¡Todos cambian de lugar!</b>':'<b>Solo las fichas en tierra cambian de lugar</b>',1500);
    if(!S||S.pl[l]!==ultimo)return;
    const ps=tierra.map(p=>p.pos).sort(()=>Math.random()-.5);
    tierra.forEach((p,i)=>{ p.pos = ps[i]; p.hist = []; S.st.burst(p.obj.position.clone().setY(1), ['#9b6bff', '#fff'], 20, { spd: 4 }); }); placeAll(); await sleep(700); }
  else if (k === 'elegir') {
    // Un jugador rezagado elige entre avanzar o proteger lo ganado. Ninguna
    // de las dos opciones crea fichas ni le cobra al rival con mejor saldo.
    const partida=S, turno=S.who;
    S.who=l;
    let abrigo;
    try {
      abrigo=human(l) ? await ask(`<h3>${esc(ultimo.name)}, elige tu amuleto</h3>`,[
        'Viento<small>+2 pasos al tirar un dado normal</small>',
        'Protección<small>La próxima casilla roja no te quita fichas</small>'
      ],[],'fz-bolsa') : ayuda>0 && S.round<S.rounds;
    } finally { partida.who=turno; }
    if(S!==partida) return;
    if(abrigo) ultimo.abrigoRuta=true;
    else ultimo.impulsoRuta=true;
    hud();
    await banner(`<b>${esc(ultimo.name)} elige ${abrigo?'Protección':'Viento'}</b><small>${abrigo?'La próxima roja no te quita fichas':'+2 pasos al próximo dado normal'}</small>`,1600,'gold nb');
  }
  else if (k === 'dice') { await banner(`<b>¡Dado triple de regalo!</b><small>Para ${esc(S.pl[l].name)}</small>`,1800); S.pl[l].items.push('dado3'); hud(); }
  else { await banner(`⛩️ <b>¡El templo se acerca!</b><small>${esc(S.pl[l].name)} salta 3 casillas hacia el templo</small>`, 2000); const p = S.pl[l]; for (let s2 = 0; s2 < 3 && p.pos !== S.shrineAt; s2++) { const nx = S.nodes[p.pos].nx.slice().sort((a, b) => distTo(a, S.shrineAt) - distTo(b, S.shrineAt))[0]; p.pos = nx; await hopTo(l, nx); } placeAll(); if (p.pos === S.shrineAt) await shrineStop(l); }
};
// premios sorpresa del final: 2 categorías al azar de 12, cada una da +1 sello
const AWARDS = [
  ['mini1', 'Rey de los minijuegos', 'ganó más minijuegos', 1, '遊'], ['steps', 'Gran viajero', 'recorrió más casillas', 1, '旅'], ['steps', 'Paseo tranquilo', 'recorrió menos casillas', -1, '歩'],
  ['bad', 'Mala suerte… ¡pero premio!', 'cayó más en casillas malas', 1, '運'], ['blue', 'Amigo del azul', 'cayó más en casillas azules', 1, '青'], ['evt', 'Curioso', 'cayó más en casillas sorpresa', 1, '謎'],
  ['spent', 'Comprador estrella', 'gastó más en la tienda', 1, '買'], ['items', 'Maestro de artículos', 'usó más artículos', 1, '道'], ['miniF', 'Cazafichas', 'ganó más fichas en minijuegos', 1, '札'],
  ['short', 'Explorador de atajos', 'tomó más atajos', 1, '近'], ['lost', 'Generoso', 'perdió más fichas', 1, '恵'], ['miniL', 'Corazón valiente', 'quedó más veces último en minijuegos', 1, '勇']];
const elegirPremios = () => {
  const pool = AWARDS.slice().sort(() => Math.random() - .5), got = [];
  for (const [key, title, why, dir, kj] of pool) { if (got.length >= 2) break; const vals = S.pl.map(p => p.sx[key] * dir), best = Math.max(...vals); if (dir > 0 && best <= 0) continue; const ws = S.pl.map((p, i) => i).filter(i => vals[i] === best); if (ws.length > 1) continue; got.push([ws[0], title, why, kj]); }
  return got;
};
// Guardar antes de la animación de resultados. Se reanuda desde los marcadores
// definitivos, con el mismo sorteo y sin volver a sumar el último minijuego.
const guardarPodio = () => {
  if (!S || S.test || S.premiosFin) return;
  // El resultado ya se contabilizó. Si iOS interrumpe el podio, continuar
  // en la ronda siguiente sin repetir el minijuego ni duplicar sus fichas.
  if (S.round < S.rounds) {
    K.partidas?.auto('fz', S, { ph:'r', siguiente:S.round + 1 });
    return;
  }
  if (S.round !== S.rounds) return;
  S.premiosFin = elegirPremios();
  fzSave('podio');
};
const awards = async () => {
  const got = S.premiosFin || elegirPremios();
  S.musicaDeDespedida=music.on;
  music.stop(); await host([`¡Se acabaron las rondas! Antes de anunciar al ganador, Tanuki tiene <b>premios sorpresa</b> 🎁`, got.length ? `Cada premio vale <b>1 sello extra</b> ⛩️. Veamos quién se los lleva…` : `Esta vez nadie ganó un premio sorpresa… ¡quedaron muy parejos!`], S.pts[S.shrineAt].clone()); if (!got.length) return;
  const give = (i, title) => { S.pl[i].lan++; S.pl[i].prize = (S.pl[i].prize || []).concat(title); hud(); };
  if (G.FZ_FINAL) return G.FZ_FINAL.awards(S, got, give); // cinemática en el escenario del festival (fiesta-final.js)
  for (const [i, title, why] of got) { focus(i, 6, 8); drumRoll(); await banner(`<b>${title}</b><small>${esc(S.pl[i].name)} ${why}: +1 ⛩️</small>`, 2600, 'gold'); S.pl[i].lan++; S.pl[i].prize = (S.pl[i].prize || []).concat(title); S.st.confetti(S.pl[i].obj.position.clone().setY(3), 50); sfx.fan(); hud(); await sleep(400); }
};
function drumRoll() { return drumRoll0(); }
const drumRoll0 = () => { if (!ac()) return; for (let k = 0; k < 22; k++) fxNoise(k * .05, .05, .05 + k * .006, 300); tone(90, 1.1, .5, 'sine', .3, 50); };
// Tanuki, el anfitrión: aparece con un ¡puf! de hoja, habla y se va
const tanukiProps = (g) => { const TH = T(); let L = null, R = null; g.traverse(o => { if (o.isBone && /lefthand$/i.test(o.name)) L = o; if (o.isBone && /righthand$/i.test(o.name)) R = o; }); g.updateMatrixWorld(true); const ws = new TH.Vector3();
  if (L) { const lan = new TH.Group(); const body = new TH.Mesh(new TH.CylinderGeometry(.16, .16, .34, 16), new TH.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9a400'; c.lineWidth = 3; for (let y = 8; y < h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#1a1a1a'; c.font = 'bold 74px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('狸', w / 4, h / 2); c.fillText('狸', w * 3 / 4, h / 2); }), emissive: 0x553300, emissiveIntensity: .6, roughness: .5 }));
    lan.add(body); [-1, 1].forEach(y => { const cap = new TH.Mesh(new TH.CylinderGeometry(.12, .12, .05, 12), new TH.MeshStandardMaterial({ color: 0x1a1a1a })); cap.position.y = y * .19; lan.add(cap); }); const hd = new TH.Mesh(new TH.TorusGeometry(.08, .012, 6, 12, Math.PI), new TH.MeshStandardMaterial({ color: 0x1a1a1a })); hd.position.y = .27; lan.add(hd);
    L.getWorldScale(ws); lan.scale.setScalar(1 / (ws.x || 1)); lan.position.y = -.28 / (ws.x || 1); L.add(lan); }
  if (R) { const bt = new TH.Group(); const b = new TH.Mesh(new TH.SphereGeometry(.15, 16, 12), new TH.MeshStandardMaterial({ color: 0xf2efe6, roughness: .35 })); b.scale.y = 1.15; bt.add(b); const nk = new TH.Mesh(new TH.CylinderGeometry(.04, .06, .14, 10), new TH.MeshStandardMaterial({ color: 0xf2efe6 })); nk.position.y = .2; bt.add(nk); const lb = new TH.Mesh(new TH.CylinderGeometry(.152, .152, .12, 16, 1, true), new TH.MeshStandardMaterial({ color: 0x3a6a8a })); lb.position.y = -.02; bt.add(lb);
    R.getWorldScale(ws); bt.scale.setScalar(1 / (ws.x || 1)); bt.position.y = -.22 / (ws.x || 1); R.add(bt); } };
const tanukiStatic = async (h, vitrina = false) => {
  const TH = T(), gl = await pjParse('tanuki'); if (!gl) return null; const g = new TH.Group(), m = gl.scene;
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const bx = new TH.Box3().setFromObject(m), sz = new TH.Vector3(), ct = new TH.Vector3(); bx.getSize(sz); bx.getCenter(ct); const s0 = h / (sz.y || 1);
  m.scale.setScalar(s0); m.position.set(-ct.x * s0, -bx.min.y * s0, -ct.z * s0);
  const body = new TH.Group(), pv = new TH.Group(); pv.rotation.y = -Math.PI / 2; pv.add(m); body.add(pv); g.add(body);
  const RG = G.FZ_TKRIG && G.FZ_TKRIG.on ? G.FZ_TKRIG : null; // esqueleto propio (tanuki-host.js): cabeza y sombrero rígidos, sin «gelatina»
  if (!RG) vestirFlexible(g, pv); g.userData.h = h; g.userData.w = h * .8; g.userData.amp = 1.3;
  if (vitrina) {
    g.userData.pj = 'tanuki';
    return RG && RG.rig(g, m, body, h, []) ? g : null;
  }
  // farol amarillo (mano izquierda del tanuki = derecha en pantalla) y botella
  const lan = new TH.Group(); const lb = new TH.Mesh(new TH.CylinderGeometry(.13, .13, .3, 16), new TH.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, hh) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#d9a400'; c.lineWidth = 3; for (let y = 8; y < hh; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#1a1a1a'; c.font = 'bold 74px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('狸', w / 4, hh / 2); c.fillText('狸', w * 3 / 4, hh / 2); }), emissive: 0x664400, emissiveIntensity: .7, roughness: .5 }));
  lan.add(lb); [-1, 1].forEach(y => { const cap = new TH.Mesh(new TH.CylinderGeometry(.1, .1, .04, 12), new TH.MeshStandardMaterial({ color: 0x1a1a1a })); cap.position.y = y * .17; lan.add(cap); });
  const cord = new TH.Mesh(new TH.CylinderGeometry(.008, .008, .2, 4), new TH.MeshStandardMaterial({ color: 0x1a1a1a })); cord.position.y = .27; lan.add(cord);
  lan.position.set(.43 * h, .43 * h, .05 * h); body.add(lan);
  const bt = new TH.Group(); const bb = new TH.Mesh(new TH.SphereGeometry(.13, 16, 12), new TH.MeshStandardMaterial({ color: 0xf2efe6, roughness: .3 })); bb.scale.y = 1.15; bt.add(bb);
  const nk = new TH.Mesh(new TH.CylinderGeometry(.035, .05, .13, 10), new TH.MeshStandardMaterial({ color: 0xf2efe6, roughness: .3 })); nk.position.y = .18; bt.add(nk);
  const lab = new TH.Mesh(new TH.CylinderGeometry(.133, .133, .1, 16, 1, true), new TH.MeshStandardMaterial({ color: 0x3a6a8a })); bt.add(lab);
  bt.position.set(-.45 * h, .4 * h, .06 * h); body.add(bt); g.userData.props = [lan, bt];
  if (RG) { let ok = null; try { ok = RG.rig(g, m, body, h, [lan, bt]); } catch (e) { console.warn('tkRig', e); } if (ok) return g; }
  let an = null, t0 = 0, dur = 0;
  g.userData.act = (n, secs) => { an = n; t0 = performance.now(); dur = 1000 * (secs || 2); };
  m.traverse(o => { if (o.isMesh) o.onBeforeRender = () => { const now = performance.now(), t = now / 1000; let y = Math.abs(Math.sin(t * 2.2)) * .03 * h, rz = Math.sin(t * 1.3) * .03, rx = 0, ry = 0;
    if (an && now - t0 < dur) { const k = (now - t0) / 1000;
      if (an === 'wave') { rz = Math.sin(k * 9) * .13; lan.rotation.z = Math.sin(k * 9) * .5; }
      else if (an === 'cheer' || an === 'jump' || an === 'dance') { y = Math.abs(Math.sin(k * 6)) * .28 * h; if (an === 'dance') ry = Math.sin(k * 4) * .6; }
      else if (an === 'bow') rx = Math.sin(Math.min(1, k / 1.2) * Math.PI) * .45;
      else if (an === 'fall') rz = Math.sin(Math.min(1, k) * Math.PI) * .5; }
    lan.rotation.x = Math.sin(t * 2.6) * .15; body.position.y = y; body.rotation.set(rx, ry, rz); }; });
  return g;
};
G.FZ_TANUKI3D = (h) => tanukiStatic(h); // el Tanuki 3D bueno para los minijuegos (sin el farol ni la botella: userData.props)
const getTanuki = async () => { if (S.tanuki) return S.tanuki; const g = await tanukiStatic(2.1).catch(() => null); if (g) { g.userData.pjHost = true;
  const traje=S.pl.find(p=>p.kind==='human'&&p.c?.traje)?.c.traje;
  if(traje&&g.userData.vestirTanuki)G.FZ_ROPERO?.vestir(g,traje);
  S.tanuki = g; } else S.tanuki = G.FZ_TANUKI(); return S.tanuki; };
// Estampas de viaje. La propia línea de Tanuki controla su entrada y salida, incluso al saltar.
const tourStamp = B => {
  const art = {
    sensoji: ['#bd3026', '<path d="M23 9h18v46H23z" fill="#311d32"/><rect x="15" y="14" width="34" height="36" rx="12" fill="#ff6240"/><path d="M17 22h30M16 28h32M16 35h32M17 42h30" stroke="#992432"/><path d="M34 18 22 34h9l-2 12 13-17h-9l4-11" />'],
    chureito: ['#4072ac', '<circle cx="43" cy="20" r="9" fill="#ff9072"/><path d="M4 44 26 15h8l25 29" fill="#9ae3f3"/><path d="M15 30 26 15h8l13 15-12-6-4 6-6-6Z" fill="#fff"/><path d="M13 46h34v3H13zM22 52h16v2H22z"/>'],
    katsuoji: ['#b43332', '<path d="M12 43Q12 10 32 10T52 43Q52 54 32 54T12 43" fill="#ff7950"/><rect x="16" y="17" width="32" height="20" rx="9"/><path d="m19 19 10 4m6 0 10-4M27 33q5-4 10 0" stroke="#421c28" stroke-width="3"/><circle cx="25" cy="27" r="3" fill="#421c28"/><circle cx="39" cy="27" r="3" fill="#421c28"/><path d="M30 40h4v10h-4zM23 41l4 1-2 7-4-1zm18 0-4 1 2 7 4-1z"/>'],
    kinkakuji: ['#935123', '<path d="M15 41h34v-5H15zm4-10h26v-6H19zM32 10 14 22h36zM9 34h46l-9-5H18z"/><path d="M14 45h36M20 49h24M26 53h12" stroke="#ffc352" stroke-width="2"/>'],
    ginkakuji: ['#485a80', '<path d="M45 12A16 16 0 1 0 50 36Q27 36 45 12" fill="#fff"/><path d="M9 46 23 34h9l13 12z" fill="#cadbf3"/><path d="M12 49h40M19 53h26" stroke="#a4ceeb" stroke-width="2"/>'],
    yasaka: ['#18706d', '<path d="m11 15 13 3 8-7 8 7 13-3-4 25-17 14-17-14z"/><path d="m17 22 12 5-3 3-8-2zm30 0-12 5 3 3 8-2zM20 35h24l-12 13z" fill="#322339"/><path d="M22 35h5l-1 6zm20 0h-5l1 6z" fill="#fff"/>'],
    nara: ['#89503a', '<path d="M26 29 17 19l-1-9m22 19 9-10 1-9M21 24l3-11m19 11-3-11" stroke="#ffe4a5" stroke-width="3" fill="none"/><path d="M23 30Q5 22 13 36l7 2Q32 67 44 38l7-2q8-14-10-6Q32 22 23 30"/><g fill="#422739"><circle cx="26" cy="36" r="2"/><circle cx="38" cy="36" r="2"/><circle cx="32" cy="45" r="3"/></g>'],
    shibuya: ['#663f9b', '<path d="M11 34V20h10v14zm13 0V11h13v23zm16 0V24h13v10z" fill="#55eee6"/><path d="M17 37h30l2 3H15zm-4 6h38l2 3H11zm-3 6h44l2 3H8z"/><path d="M27 15h7v4h-7zm0 7h7v4h-7z" fill="#fc638f"/>'],
    kasuga: ['#3a3574', '<path d="M30 10h4v7l17 10H13l17-10zm-8 21h20v13H22zm-4 16h28v4H18z"/><path d="M28 31h8v13h-8z" fill="#ff923d"/><path d="m13 12 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm37 22 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>'],
    zojoji: ['#286967', '<path d="M15 52Q14 34 32 34T49 52" fill="#cbdedd"/><circle cx="32" cy="25" r="14" fill="#e2eee8"/><path d="M15 23Q32-7 49 23Zm4 13h26L32 49z" fill="#ff6150"/><path d="M23 28q3 3 6 0m6 0q3 3 6 0" stroke="#394251" fill="none" stroke-width="2"/>']
  }[B.id];
  if (!art) return '';
  return `<div class="fz-stamp" aria-hidden="true" style="--ink:${art[0]}">
    <svg viewBox="0 0 64 64" fill="#ffe7a1"><circle cx="32" cy="32" r="30" fill="var(--ink)" stroke="#ffdc83" stroke-width="3"/>${art[1]}</svg>
    <div><small>${esc(B.city)}</small><strong>${esc(B.n)}</strong></div></div>`;
};
const host = async (lines, at) => {
  const anunciar=S && lines.some(x=>x?.key==='goal') && K.VOZ?.travesia && !K.VOZ.off();
  if(anunciar)K.VOZ.preViaje?.();
  if (!S) return; const TH = T(), st = S.st; const tk = await getTanuki(); if (!S) return;
  const c = (at || st.camAt).clone(); const dir = new TH.Vector3(st.camT.x - st.camAt.x, 0, st.camT.z - st.camAt.z); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize();
  const pos = c.clone().addScaledVector(dir, 2.2); pos.y = at ? at.y : 0; tk.position.copy(pos); tk.rotation.y = Math.atan2(dir.x, dir.z); tk.scale.setScalar(.01); st.s.add(tk);
  st.camAt.copy(pos).add(new TH.Vector3(0, 1.5, 0)); st.camT.copy(pos).addScaledVector(dir, 6.5).add(new TH.Vector3(0, 2.6, 0));
  const RG = tk.userData.rig, TR = G.FZ_TKRIG; // Tanuki con esqueleto (tanuki-host.js): «¡dorón!» con hoja y humo, mira y señala lo que explica
  if (RG && TR) { tk.scale.setScalar(.01); RG.look(null); for (let w = 0; w < 30 && st.camP && st.camP.distanceTo(st.camT) > .8; w++) await sleep(40); await TR.leaf(st, pos.clone().add(new TH.Vector3(.6, 4.2, 0)), pos.clone().add(new TH.Vector3(0, 1.3, 0)), 560); TR.sfx('in'); TR.puff(st, pos.clone(), 1.25); tk.scale.setScalar(1); RG.pop(); await sleep(420); RG.act('present', 1.5); }
  else { const leaf = emojiSprite('🍃', 1.2); leaf.position.copy(pos).add(new TH.Vector3(0, 3.2, 0)); st.s.add(leaf);
  await st.tween(350, (k) => { leaf.position.y = pos.y + 3.2 - k * 1.2; leaf.material.rotation = k * 6; }); st.s.remove(leaf);
  st.burst(pos.clone().setY(1.2), ['#ffffff', '#c8f09a', '#ffd45a'], 40, { spd: 4, size: .7 }); tone(500, 0, .12, 'sine', .15, 900); tone(900, .08, .2, 'triangle', .08);
  await st.tween(380, (k) => tk.scale.setScalar(.01 + eBack(k) * .99));
  act(tk, 'wave', 2.4); } let talk = 0; const anim = (t) => { if (tk.userData.pjHost) return; const H = tk.userData.head, A = tk.userData.armR, TL = tk.userData.tail; if (H) { H.rotation.z = Math.sin(t * 2) * .06; H.position.y = 2.05 + (talk > 0 ? Math.abs(Math.sin(t * 14)) * .05 : 0); } if (A) A.rotation.z = Math.sin(t * 5) * .45 + .3; if (TL) TL.rotation.y = Math.sin(t * 3) * .4; tk.position.y = Math.abs(Math.sin(t * 2.4)) * .06; };
  st.upd.push(anim);
  const box = document.createElement('div'); box.className = 'fz-host'; $('#fzov').appendChild(box);
  const home = { a: st.camAt.clone(), t: st.camT.clone() };
  // «Saltar» nunca se salta la misión del mapa (key 'goal'): si aún no salió, Tanuki la dice y luego se despide (Mario, 2026-12-18)
  const gi = lines.findIndex(x => x && x.key === 'goal'); let lastOne = false;
  for (let li = 0; li < lines.length; li++) { let ln = lines[li]; const first = li === 0;
    if (ln && typeof ln === 'object') { if (ln.at) st.look(ln.at.clone(), ln.d || 9, ln.h || 7, ln.side); else if (ln.home) { st.camAt.copy(home.a); st.camT.copy(home.t); }
      if (RG) { RG.look(ln.at ? ln.at.clone().setY((ln.at.y || 0) + .5) : null); if (ln.act && !(first && ln.act === 'wave')) RG.act(ln.act, 2); else if (ln.at) { tk.updateMatrixWorld(); const lp = tk.worldToLocal(ln.at.clone()); RG.point(lp.x >= 0 ? 1 : -1, 2.4); } }
      else if (ln.act) act(tk, ln.act, 2); ln = ln.t; }
    else if (RG) { RG.look(null); if (!first && Math.random() < .5) RG.act(['nod', 'present', 'wave'][ri(3)], 1.6); } else if (Math.random() < .4) act(tk, ['wave', 'cheer', 'bow'][ri(3)], 2); talk = 1; { const CQ = G.FZ_CUADRO && G.FZ_CUADRO.on ? G.FZ_CUADRO : null; box.innerHTML = `<div class="fz-hb${CQ ? ' fzq-hb' : ''}">${CQ ? CQ.tanuki() : '<b>🦝 Tanuki</b>'}<p>${CQ ? CQ.clean(ln) : ln}</p><button title="Siguiente">${CQ ? '<i class="fzq-tri" aria-hidden="true"></i>' : '▶'}</button><small class="fz-hbt">Toca para seguir</small></div>${lines.length > 1 ? `<button class="fz-hskip">${CQ ? 'Saltar' : 'Saltar ⏭'}</button>` : ''}`; }
    if (lines[li]?.stamp) box.insertAdjacentHTML('beforeend', tourStamp(lines[li].stamp));
    // Mario (2026-12-17): Tanuki «habla» con sonidos de animalito mientras el texto aparece letra por letra; tocar completa el texto y la explicación se puede saltar
    const pe = box.querySelector('.fz-hb p'), tn = [], wk = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT); while (wk.nextNode()) { tn.push([wk.currentNode, wk.currentNode.textContent]); wk.currentNode.textContent = ''; }
    const bienvenida=first && anunciar;
    let V = !bienvenida && G.FZ_JUICE && G.FZ_JUICE.tanuki, typing = true, ci = 0;
    V && V.hi(); RG && RG.talk(true);
    if(bienvenida)K.VOZ.travesia('mapa',box).then(ok=>{
      if(!ok && typing && box.isConnected && !window.kPause?.paused && !K.VOZ.off()){
        V=G.FZ_JUICE?.tanuki;V?.hi();
      }
    });
    (async () => { for (const [nd, tx] of tn) { for (let k = 0; k < tx.length && typing; k++) { nd.textContent = tx.slice(0, k + 1); const ch = tx[k];
      if (/[\p{L}]/u.test(ch) && ci++ % 3 === 0 && ci < 60) {
        if (V) V.syl(tx.slice(k, k + 12));
        if (RG) RG.syl(tx.slice(k, k + 3));
      } else if (RG && /[!?.]/.test(ch)) RG.accent(ch);
      await sleep(/[.,!?…]/.test(ch) ? 110 : 24); } nd.textContent = tx; } typing = false; RG && RG.talk(false); })();
    const res = await new Promise(r => { const go = () => { if (Date.now() - t0 < 250) return; if (typing) { typing = false; tn.forEach(([nd, tx]) => { nd.textContent = tx; }); return; } r(0); }, t0 = Date.now(); box.querySelector('.fz-hb button').onclick = (e) => { e.stopPropagation(); go(); }; box.querySelector('.fz-hb').onclick = go; const sk = box.querySelector('.fz-hskip'); if (sk) sk.onclick = (e) => { e.stopPropagation(); typing = false; r(1); }; });
    if(bienvenida)K.VOZ.finViaje?.();
    typing = false; if (res === 1) { tone(700, 0, .1, 'sine', .06, 400); if (gi > li && !lastOne) { lastOne = true; li = gi - 1; talk = 0; continue; } break; } if (lastOne) break; talk = 0; }
  box.remove(); if (RG && TR) { RG.talk(false); RG.look(null); RG.act('bow', 1.1); await sleep(650); TR.sfx('out'); TR.puff(st, pos.clone(), 1.1); await sleep(120); tk.scale.setScalar(.01); TR.leaf(st, pos.clone().add(new TH.Vector3(0, 1.3, 0)), pos.clone().add(new TH.Vector3(-.8, 5, 0)), 600); await sleep(200); }
  else { await st.tween(260, (k) => tk.scale.setScalar(1 - k * .99)); st.burst(pos.clone().setY(1.2), ['#ffffff', '#c8f09a'], 24, { spd: 3, size: .5 }); } st.s.remove(tk); ((_i) => _i >= 0 && st.upd.splice(_i, 1))(st.upd.indexOf(anim));
};
const boardTour = (B) => { const TH = T(), N = S.nodes, P = (k) => S.pts[k] ? S.pts[k].clone() : null, find = (kind) => { const k = N.findIndex(n => n.k === kind && !n.exclusiva); return k >= 0 ? k : null; };
  const ctr = S.pts.reduce((a, v) => a.add(v), new TH.Vector3()).divideScalar(S.pts.length), L = [];
  L.push({ t: `¡Soy <b>Tanuki</b>! Cada mapa esconde sorpresas. ${G.FZ_SECRETOS?.pista(S)||G.FZ_VIAJES?.frase(S)||'Fíjate en las estrellas y en las pistas del camino.'}`, act: 'wave' });
  if(G.FZ_COLOR?.tablero(S)){
    L[0].t='¡Soy <b>Tanuki</b>! El primer sello deja el jardín gris. Pasa por zonas grises para devolverles el color. <b>Quien más pinte gana otro sello.</b>';
    L.push({t:'Cuando vuelva el color, la próxima compra empieza otro jardín. Si queda a medias, <b>tras el último minijuego</b> también premiamos al que más pintó. En empate, ¡un sello por persona!',act:'wave'});
  }
  const MQ = G.FZ_MECA && G.FZ_MECA.tour ? G.FZ_MECA.tour(S, P) : null; // Mario: Tanuki explica la mecánica única del mapa, no lo que hay
  L.push({ stamp: B, t: `Estamos en <b>${esc(B.n)}</b>, ${esc(B.city)}. Dificultad ${'★'.repeat(B.diff)}${'☆'.repeat(Math.max(0, 5 - B.diff))}${B.diff > 5 ? ' ¡Nivel secreto!' : '.'} ${MQ ? '¡Y aquí pasa algo que no pasa en ningún otro mapa!' : esc(B.d)}`, at: ctr, d: 34, h: 30 });
  if (MQ) MQ.forEach(x => L.push(Object.assign({ key: 'mec' }, x))); else B.rules.forEach((r, k) => L.push({ t: `📜 ${esc(r)}`, at: ctr.clone().add(new TH.Vector3(Math.cos(k * 2) * 8, 0, Math.sin(k * 2) * 8)), d: 22, h: 18, side: k % 2 ? 1 : -1 }));
  if (S.lobby) L.push({ key: 'salida', t: `Todos esperan aquí, en la <b>plataforma de salida</b>. En tu turno <b>salta y golpea el dado</b>: tu nube te lleva a la casilla de salida y ¡entras al tablero! Antes de tirar puedes tocar <b>🗺️ Ver mapa</b> para ver cuántos pasos hay a cada casilla.`, at: new (T().Vector3)(S.lobby.at.x * .7 + S.pts[S.startAt].x * .3, S.lobby.at.top, S.lobby.at.z * .7 + S.pts[S.startAt].z * .3), d: 15, h: 11 });
  else L.push({ t: `Todos empiezan aquí 🏁. En tu turno <b>salta y golpea el dado</b>. Antes de tirar puedes tocar <b>🗺️ Ver mapa</b> para ver cuántos pasos hay a cada casilla.`, at: P(S.startAt), d: 9, h: 6 });
  L.push({ t: `Las casillas <b style="color:#3d8bff">azules</b> dan 1 ficha y las <b style="color:#ff4d6d">rojas</b> quitan 3. ¡Ganar en todos contra todos da 9 fichas!`, at: P(S.startAt + 2), d: 8, h: 5 });
  const sh = find('shop'); if (sh != null) L.push({ t: `Esta es la <b>Tienda de Tanuki</b>. Cada vez que pasas compras <b>un artículo</b>: dados dobles y triples, el <b>dado lento</b> que va en orden para elegir tu número, o portales.`, at: P(sh), d: 8, h: 5 });
  const solo = N.findIndex(n => n.exclusiva); if (solo >= 0) L.push({ key: 'solo', t: `Y este es mi <b>Puesto del sendero</b>. Este camino es más largo, pero solo aquí vendo el <b>Portal del monje</b>, que te lleva directo al templo, y el <b>Gato de la fortuna</b>.`, at: P(solo), d: 9, h: 6 });
  const j = find('jct'); if (j != null) L.push({ t: `En los <b>cruces</b> eliges camino A, B o C. Algunos atajos cobran peaje, ¡pero llegan más rápido!`, at: P(j), d: 10, h: 8 });
  const e = find('evt'); if (e != null) L.push({ t: `Las casillas <b>❓</b> traen sorpresas: buenas… o no tanto. ¡Hasta postales de recuerdo!`, at: P(e), d: 8, h: 5 });
  const v = find('vs'); if (v != null) L.push({ t: `¡Casilla <b>VS</b>! Quien cae reta a alguien. Los dos apuestan fichas en secreto y juegan un <b>duelo 1 contra 1</b> por la apuesta más pequeña.`, at: P(v), d: 8, h: 5 });
  const z = find('prz'); if (z != null) L.push({ t: `Casilla de <b>premio 🏆</b>: juegas tú solo un minijuego. Si lo haces muy bien, ganas un artículo de la tienda.`, at: P(z), d: 8, h: 5 });
  const f = find('flip'); if (f != null) L.push({ t: `¡Cuidado con la <b>reversa 🔄</b>! Si alguien cae aquí, <b>todos</b> empiezan a avanzar hacia el otro lado.`, at: P(f), d: 8, h: 5 });
  const fxq = G.FZ_MECA && G.FZ_MECA.foxTour ? G.FZ_MECA.foxTour(S, P) : null; if (fxq) fxq.forEach(x => L.push(Object.assign({ key: 'mec' }, x)));
  const fx = fxq ? null : find('fox'); if (fx != null) L.push({ t: `Ese es el <b>zorro travieso 🦊</b>: si caes ahí se lleva fichas o un artículo.`, at: P(fx), d: 8, h: 5 });
  const bv = find('bev'); if (bv != null && B.bevTxt) L.push({ t: `⭐ ${B.bevTxt}`, at: P(bv), d: 10, h: 7 });
  const rv = find('rev'); if (rv != null) L.push({ t: `El <b>remolino 🌀</b> te regresa unas casillas.`, at: P(rv), d: 8, h: 5 });
  if (feedB()) { const sb = find('senbei'); if (sb != null) L.push({ t: `Estos son los <b>puestos de shika senbei</b>, las galletas de los venados. Solo se venden aquí, en los lugares más lejanos del parque, y cuestan <b>${G.FZ_NARA.price} fichas</b>.`, at: P(sb), d: 9, h: 6 });
    L.push({ key: 'goal', t: `<b>Tu misión en este mapa:</b> compra galletas por <b>${G.FZ_NARA.price} fichas</b> y llévalas a los <b>venados de Nara</b>, aquí junto a la salida. Haz tu reverencia, el venadito te la devuelve y se come la galleta, y el monje sella tu goshuin <b>sin cobrar fichas</b>. <b>Gana quien tenga más sellos.</b>`, at: P(S.shrineAt), d: 9, h: 5, act: 'bow' }); }
  else L.push({ key: 'goal', t: `<b>Tu misión en este mapa:</b> junta fichas y llega al <b>templo</b>. Ahí el monje te vende el <b>goshuin</b>: cuesta <b>${sello()} fichas</b> y lo sella en tu libro. <b>Gana quien tenga más sellos.</b>`, at: P(S.shrineAt), d: 11, h: 7, act: 'bow' });
  L.push({ t: `Al final de cada ronda gira la ruleta del <b>minijuego</b>, y en las últimas 5 rondas… ¡hay sorpresas! ¿Listos? ¡Que empiece la fiesta! 🎉`, home: true, act: 'cheer' });
  { const gl = L.findIndex(x => x.key === 'goal'); if (gl > 2) L.splice(2, 0, L.splice(gl, 1)[0]); } // la misión del mapa va justo después de presentarlo (Mario, 2026-12-18)
  return L; };
// versión corta (el tablero ya se explicó antes): saludo, el mapa, su mecánica única y SIEMPRE qué hay que hacer y cuánto cuesta el goshuin (Mario, 2026-12-18)
const tourShort = (L) => { const mec = L.find(x => x && x.key === 'mec'), goal = L.find(x => x && x.key === 'goal'), sal = L.find(x => x && x.key === 'salida'), solo = L.find(x => x && x.key === 'solo'); return [L[0], L[1], mec, sal, goal, solo, L[L.length - 1]].filter((x, k, a) => x && a.indexOf(x) === k); };
// autoguardado (guardado.js): al empezar cada ronda ('r'), cada turno ('t') y antes del minijuego ('m')
const fzSave = (ph, i = 0) => { if (S && !S.test && K.partidas) K.partidas.auto('fz', S, { ph, i }); };
// ventaja al empezar (elegida en la pantalla de rondas): se anuncia y el jugador festeja
const hcIntro = async () => { const got = S.pl.map((p, i) => [p, i]).filter(([p]) => p.hc); if (!got.length) return;
  for (const [p,i] of got) {
    focus(i,6,8); act(p.obj,'cheer',2); sfx.coin?.(2);
    const ayuda = p.hc !== 1 ? 'Empieza con 1 sello de goshuin'
      : p.items.includes('dado3') ? `Tu dado doble ahora es triple. Conservas el ${G.FZ_ICO('azar','sm')} Portal sorpresa.`
      : `Empieza con ${G.FZ_ICO('dado2','sm')} Dado doble y ${G.FZ_ICO('azar','sm')} Portal sorpresa`;
    await banner(`<b>¡Ventaja para ${esc(p.name)}!</b><small>${ayuda}</small>`,2200,'gold');
  }
};
// Mario (2026-12-20): «siempre inicia el Jugador 1»: ahora empieza quien más practicó hoy (empate = al azar; la compu al final).
// S.ord = orden de turnos (índices de S.pl; colores y asientos no cambian). Se guarda con la partida. quien-empieza.js (K.QE).
const whoFirst = async () => { S.ord = S.pl.map((p, i) => i); if (S.test || !K.QE) return;
  const rows = S.pl.map((p, i) => ({ name: p.name, pid: p.kind === 'human' ? p.pid : null, cpu: p.kind !== 'human', img: img(p.c), color: COLS[i] })), r = K.QE.order(rows); S.ord = r.ord;
  const w = S.pl[r.ord[0]]; G.FZ_NET && G.FZ_NET.msg && G.FZ_NET.msg(`Empieza <b>${esc(w.name)}</b>`);
  try { await K.QE.show(rows, r, { game: 'Fiesta Kotodama' }); } catch (e) { console.warn('qe', e); } if (!S) return; focus(r.ord[0], 6, 8); act(w.obj, 'cheer', 2); await sleep(700); };
const play = async () => {
  // Al salir, una espera puede terminar cuando ya se abrió otra partida.
  // Nunca pasar el turno ni escribir el autoguardado en la nueva sesión.
  const actual=S;
  G.FZ_ALBUM?.lazos?.(S);
  hud(); placeAll(); focus(0, 22, 26); await sleep(400);
  if(S!==actual)return;
  const B = G.FZ_BOARDS[S.bi], R = S.res; S.res = null;
  if (R?.ph === 'podio') {
    S.round = S.rounds;
    S.who = null;
    S.premiosFin = R.premiosFin;
    return ceremonia();
  }
  if (R) { S.pl.forEach(p => act(p.obj, 'wave', 3)); await banner(`<b>¡Seguimos la fiesta!</b><small>Ronda ${R.round} de ${S.rounds} · ${S.st.rescate ? 'Modo ligero' : 'continúa donde se quedó'}</small>`, 2200); }
  else { S.pl.forEach(p => act(p.obj, 'wave', 3)); const RT = G.FZ_RITMO, L = boardTour(B), seen = RT && RT.tourSeen(S); await host(seen ? tourShort(L) : L, S.lobby ? S.lobby.tk.clone() : S.pts[S.startAt].clone());
    if(S!==actual)return;
    RT && RT.tourMark(S);
    if (S && G.FZ_ECONOMIA.expreso(S)) {
      hud();
      await banner(`<b>¡Expreso de Shibuya!</b><small>Llevas dos dados triples. Usa uno por turno para llegar al templo.</small>`, 2200, 'gold');
    }
    if (S!==actual) return;
    await hcIntro(); if (S===actual) await whoFirst(); }
  if(S!==actual)return;
  if (false) await host([`¡Hola! Soy <b>Tanuki</b>, el perro mapache de Japón, ¡y hoy soy su anfitrión de la Fiesta Kotodama!`, `Estamos en <b>${esc(B.n)}</b>, ${esc(B.city)}. Dificultad ${'★'.repeat(B.diff)}${'☆'.repeat(Math.max(0, 5 - B.diff))}${B.diff > 5 ? ' ¡Nivel secreto!' : '.'} ${esc(B.d)}`,
    `En tu turno, <b>salta y golpea el dado</b>. Las casillas azules dan fichas 🎉 y las rojas quitan. El camino da vueltas: ¡puedes pasar por el templo muchas veces!`,
    `Llega al templo ⛩️ y el monje sellará tu libro por ${sello()} fichas. <b>Gana quien tenga más sellos.</b>`, `Al final de cada ronda jugamos un minijuego. ¿Listos? ¡Que empiece la fiesta!`], S.pts[S.startAt].clone());
  for (S.round = R ? R.round : 1; S.round <= S.rounds; S.round++) {
    const mid = R && S.round === R.round && R.ph !== 'r';
    G.FZ_SORA?.actualizar(S);
    if (B.tide) { S.tideLow = S.round % 2 === 0; G.FZ_TIDE(S, S.tideLow); placeAll(); }
    S.st.margen?.(S,'tablero');
    hud(); if (!mid) { fzSave('r');
    if (G.FZ_RONDA && !S.test) await G.FZ_RONDA(S, S.round, S.rounds, [B.tide && B.tide[S.tideLow ? 0 : 1]]); else await banner(`Ronda <b>${S.round}</b> de ${S.rounds}${S.round === S.rounds ? '<small>¡Última ronda!</small>' : ''}${B.tide ? `<small>${B.tide[S.tideLow ? 0 : 1]}</small>` : ''}`, 1500);
    if (S!==actual) return;
    if (S.round === Math.max(2, S.rounds - 4)) await finalStretch(); else if (S.fin5 && (S.rounds - S.round) % 2 === 0) await surprise();
    if (S!==actual) return;
    if (S.round === S.rounds - 2 && S.rounds >= 4) await host([`¡Quedan solo <b>3 turnos</b>! Desde ahora, si caes en la <b>misma casilla</b> que otro jugador… ¡hay <b>BATALLA</b>! El que gane se lleva 10 fichas.`], S.pts[S.shrineAt].clone()); }
    if (S!==actual) return;
    if (!mid && G.FZ_MECA) { await G.FZ_MECA.round(mecA()); if (S!==actual) return; hud(); } // lo que pasa en el mapa al empezar la ronda
    if(!mid && G.FZ_SECRETOS){
      await G.FZ_SECRETOS.ronda(mecA());
      if(S!==actual)return;
    }
    if (!mid && B.id==='kinkakuji') {
      await G.FZ_PASAJES?.rondaLago?.(mecA());
      if(S!==actual)return;
    }
    if (!mid && G.FZ_FERIA) {
      const partida=S;
      await G.FZ_FERIA.ronda(mecA());
      if (S!==partida) return;
    }
    if (!mid && G.FZ_CUENTOS) {
      const partida=S;
      await G.FZ_CUENTOS.ronda(mecA());
      if(S!==partida)return;
    }
    if (G.FZ_LEYENDAS) {
      const partida=S;
      await G.FZ_LEYENDAS.ronda(mecA(),mid);
      if(S!==partida)return;
    }
    if (G.FZ_PIXEL && B.id === 'shibuya') {
      const partida=S;
      await G.FZ_PIXEL.paso(mecA(),mid);
      if(S!==partida)return;
    }
    G.FZ_SENDAS_SECRETAS?.actualizar(S);
    const ord = S.ord && S.ord.length === S.pl.length ? S.ord : S.pl.map((p, i) => i);
    for (let k = mid ? (R.ph === 'm' ? S.pl.length : R.i) : 0; k < S.pl.length; k++) {
      fzSave('t', k);
      await turnOf(ord[k]);
      if (S!==actual) return;
    }
    S.who = null; G.FZ_ALBUM?.puestos(S); fzSave('m');
    S.st.margen?.(S,'previa');
    if (!S.test) await sleep(150);
    if (S!==actual) return;
    await miniRound();
    if(S!==actual)return;
    S.st.margen?.(S,'regreso');
  }
  if (S?.mec?.lago?.girado) {
    await G.FZ_PASAJES?.rondaLago?.(mecA());
    if(S!==actual)return;
  }
  if (S) return ceremonia();
};
const ceremonia = async () => {
  S?.st?.neo?.cerrar();
  S?.st?.finEstaciones?.();
  const partida = S;
  if (G.FZ_COLOR?.activo(S)) {
    await G.FZ_COLOR.final(mecA());
    if(S!==partida)return;
  }
  try { await awards(); } catch (e) { console.error('awards', e); }
  if (S !== partida) return;
  try { await final(); } catch (e) {
    console.error('final', e);
    if (S === partida) toMenu();
  }
};

// ---------- minijuegos ----------
const MINI = G.FZ_MINI = G.FZ_MINI || {};
const miHead = (M) => { try { const k = Object.keys(MINI).find(q => MINI[q] === M) || Object.keys(G.FZ_TEAM || {}).find(q => G.FZ_TEAM[q] === M); if (k && G.FZ_ICONH && G.FZ_ICON_KEYS && G.FZ_ICON_KEYS().includes(k)) return G.FZ_ICONH(k, M, 'fz-i3d'); } catch (e) { } return M.e; };
const miniIntro = async (M, pl, tag, tp = null) => { G.FZ_CURPL = pl; /* tutorial.js: quién juega este minijuego */ const allCpu = pl.every(p => p.kind !== 'human'), S0 = Object.create(S); S0.pl = pl; S0.st = S.st; if (tp) { S0.teams = tp.teams; S0.tcols = tp.cols; S0.mode = tp.mode; } const ready = pl.map(p => p.kind !== 'human');
  G.FZ_RITMO?.elegirRitmo?.(M,false);
  G.FZ_ESTACION?.elegir(S, M);
  S.miInfo = { t: `${M.e} ${M.n}`, how: S.pl.map(p => { const k = pl.indexOf(p); return k >= 0 && p.kind === 'human' ? String(M.how(k, pl, S0) || '') : ''; }) };
  while (true) {
    const o = G.FZ_PREVIA ? G.FZ_PREVIA(M, pl, tag, { ready, allCpu,
      premio: !S.test && pl === S.pl ? (tp ? premioEquipo(true) : premiosGrupo(pl.length)[0] * multiplicadorMini()) : 0,
      head: miHead(M), col: (p) => COLS[S.pl.indexOf(p)], img, esc, lvl: (p) => LVL[p.lvl ?? 1], tp }) : ovl(`<div class="modal center fz-mi"><small>${tag}</small><h2>${miHead(M)} ${M.n}</h2><p>${M.d}</p><div class="fz-ctl">${pl.map((p, k) => `<div style="--c:${COLS[S.pl.indexOf(p)]}"><img src="${img(p.c)}" alt=""><b>${esc(p.name)}</b>${G.FZ_RITMO && G.FZ_RITMO.can(p) ? `<button class="fz-ayu ${G.FZ_RITMO.on(p.pid) ? 'on' : ''}" data-ay="${esc(p.pid)}" title="La compu juega un poco más suave">Ayuda: ${G.FZ_RITMO.on(p.pid) ? 'Sí' : 'No'}</button>` : ''}<small>${p.kind === 'human' ? M.how(k, pl) : `🤖 Compu<i class="fz-lvt">${LVL[p.lvl ?? 1].join(' ')}</i>`}</small>${p.kind === 'human' ? `<button class="fz-ready ${ready[k] ? 'on' : ''}" data-rd="${k}">${ready[k] ? (window.KCINE ? '¡Listo!' : '✅ ¡Listo!') : '¿Listo?'}</button>` : ''}</div>`).join('')}</div>
      <div class="grid2"><button class="btn ghost" id="pr">🎯 Practicar</button><button class="btn" id="go" ${ready.every(x => x) ? '' : 'disabled'}>¡A jugar!</button></div><p class="small muted">Practiquen las veces que quieran. Cuando todos estén listos, empieza de verdad.</p>${allCpu ? '<button class="btn wide ghost fz-skipcpu" id="sk">Saltar ⏭ <small>(solo juega la compu)</small></button>' : ''}</div>`);
    if (window.KCINE && !window.KCINE.off()) window.KCINE.scrub(o, 'h2');
    sfx.event(); const r = await new Promise(res => { $('#go', o).onclick = () => res('go'); if (allCpu) $('#sk', o).onclick = () => res('skip'); $('#pr', o).onclick = () => res('pr'); $$('[data-ay]', o).forEach(b => b.onclick = () => { const on = G.FZ_RITMO.toggle(b.dataset.ay); $$('[data-ay]', o).forEach(x => { if (x.dataset.ay !== b.dataset.ay) return; x.classList.toggle('on', on); x.textContent = 'Ayuda: ' + (on ? 'Sí' : 'No'); }); sfx.beep && sfx.beep(); }); $$('[data-rd]', o).forEach(b => b.onclick = () => { const k = +b.dataset.rd; ready[k] = !ready[k]; b.classList.toggle('on', ready[k]); if (G.FZ_PREVIA) G.FZ_PREVIA.ready(b, ready[k]); else b.textContent = ready[k] ? (window.KCINE ? '¡Listo!' : '✅ ¡Listo!') : '¿Listo?'; $('#go', o).disabled = !ready.every(x => x); sfx.beep && sfx.beep(); }); });
    o.remove(); if (S?.st !== S0.st || r === 'go') return; if (r === 'skip') { G.FZ_CURPL = null; tone(700, 0, .1, 'sine', .06, 400); return 'skip'; }
    const tagEl = document.createElement('div'); tagEl.className = 'fz-practice'; tagEl.textContent = window.KCINE ? 'PRÁCTICA' : '🎯 PRÁCTICA'; $('#fzov').appendChild(tagEl); S.st.orbOn = false; $('#fzrc').hidden = true;
    try {
      minOn(1, M, true);
      if (M.secreto) {
        const solo=ri(pl.length);
        S0.teams=[pl.map((_,i)=>i).filter(i=>i!==solo),[solo]];
      }
      await M.run(S0);
    } catch (e) { console.error(e); }
    finally {
      tagEl.remove();
      if (S?.st === S0.st) minOn(0);
    }
    if (S?.st !== S0.st) return;
    S.st.setScene(S.board);
    S.st.orbOn = true;
    G.FZ_CURPL = pl; // El mando vuelve a la ficha de instrucciones para repetir o empezar.
  }
};
const miniTime = async (pick, M, RG = MINI) => { // ruleta tipo tragamonedas: tarjetas grandes que pasan por la ventana del centro y frenan poco a poco
  const quiet = calmMini(), at = quiet ? 3 : 14;
  const others = Object.keys(RG).filter(k => k !== pick).sort(() => Math.random() - .5).slice(0, 11), seq = []; if (!others.length) others.push(pick); while (seq.length < at) seq.push(others[seq.length % others.length]); seq.push(pick); for (let k = 0; k < 3; k++) seq.push(others[(k + 5) % others.length]);
  const cols = ['#ff6b8a', '#ffd45a', '#5ed3ff', '#7ee08a', '#c39bff', '#ffa45a', '#ff8ad8', '#8ab4ff'];
  const o = ovl(`<div class="fz-mtime"><div class="fz-mt1">¡HORA DEL<br>MINIJUEGO!</div><div class="fz-reel"><div class="fz-strip">${seq.map((k, j) => `<div class="fz-rcd" style="--c:${cols[j % 8]}"><b>${G.FZ_ICONH ? G.FZ_ICONH(k, RG[k]) : RG[k].e}</b><i>${esc(RG[k].n)}</i></div>`).join('')}</div><div class="fz-rwin"></div></div><div class="fz-rname"></div></div>`, 'fz-mtov');
  sfx.fan(); !quiet && S.st.confetti && S.st.confetti(S.st.camT ? S.st.camT.clone() : new (T().Vector3)(), 60); await sleep(quiet ? 820 : 260); o.classList.add('spin');
  const reel = $('.fz-reel', o), strip = $('.fz-strip', o), cards = $$('.fz-rcd', o);
  const CW = cards[1].offsetLeft - cards[0].offsetLeft || 150;
  const center = cards[at].offsetLeft + cards[at].offsetWidth / 2;
  const DUR = quiet ? 1 : 1450;
  let W = reel.clientWidth;
  const resize = () => { W = reel.clientWidth; strip.style.transform = `translateX(${W / 2 - center}px)`; };
  window.addEventListener('resize', resize);
  let last = -1; const t0 = performance.now(); await new Promise(res => { const f = () => { const k = Math.min(1, (performance.now() - t0) / DUR);
    const e = quiet ? 1 : 1 - (1 - k) ** 3 * (1 + 2 * k), x = e * (center - W / 2); strip.style.transform = `translateX(${-x}px)`;
    const c = Math.floor((x + W / 2) / CW); if (c !== last) { last = c; tone(700 + (c % 2) * 120, 0, .03, 'square', .035 + (1 - e) * .02); }
    cards.forEach((el, j) => { const d = Math.abs(j * CW + CW / 2 - (x + W / 2)) / CW; el.style.transform = `scale(${Math.max(.72, 1.22 - d * .32)})`; el.style.opacity = Math.max(.35, 1 - d * .3); });
    if (k < 1) requestAnimationFrame(f); else res(); }; f(); });
  sfx.go(); o.classList.add('done'); cards[at].classList.add('win'); $('.fz-rname', o).innerHTML = `${G.FZ_ICONH ? G.FZ_ICONH(pick, M, 'fz-i3d big') : M.e} ${esc(M.n)}`; await sleep(quiet ? 1520 : 700);
  if (!quiet && o.animate) await o.animate([{opacity:1},{opacity:0}], {duration:120,fill:'forwards'}).finished.catch(() => {});
  window.removeEventListener('resize', resize);
  o.remove(); };
// La bolsa depende del número de jugadores. Quienes empatan comparten
// el importe de las plazas ocupadas, sin crear fichas por cada ganador.
const premiosGrupo = n => n === 2 ? [9, 2] : [9, 3, 1, 0].slice(0, n);
const multiplicadorMini = () => S.fin5?.dbl ? 2 : 1;
const premioEquipo = victoria => (victoria ? 7 : 2) * multiplicadorMini();
const repartirEmpates = (pts, rk) => {
  for (let i = 0; i < rk.length;) {
    let fin = i + 1;
    while (fin < rk.length && rk[fin] === rk[i]) fin++;
    if (fin > i + 1) {
      const total = pts.slice(i, fin).reduce((a, b) => a + b, 0);
      pts.fill(Math.floor(total / (fin - i)), i, fin);
    }
    i = fin;
  }
};
// Barajar cada juego una vez. Entre dos vueltas basta evitar que el
// último salga de inmediato. Se conserva la bolsa de las partidas guardadas.
const bolsaGrupo = (ids, anterior, azar = Math.random) => {
  const bolsa = ids.slice();
  for (let j = bolsa.length - 1; j > 0; j--) {
    const k = Math.floor(azar() * (j + 1));
    [bolsa[j], bolsa[k]] = [bolsa[k], bolsa[j]];
  }
  const fin = bolsa.length - 1;
  if (fin > 0 && bolsa[fin] === anterior) {
    const k = Math.floor(azar() * fin);
    [bolsa[fin], bolsa[k]] = [bolsa[k], bolsa[fin]];
  }
  return bolsa;
};
const minijuegoPixel = duelo => G.FZ_PIXEL.partida(mecA(),
  {premiosGrupo,premioEquipo,multiplicadorMini,repartirEmpates,music,guardarPodio},duelo);
const miniRound = async () => {
  const partida = S;
  if(S.st.neo && (await minijuegoPixel() || S!==partida))return;
  { const EQ = G.FZ_EQ, tp = EQ ? (S.forceTeam ? EQ.force(S, S.forceTeam) : !S.forceMini && !S.test ? EQ.plan(S) : null) : null; if (tp) return teamRound(tp); }
  if (S.bag?.length && !MINI[S.bag[S.bag.length - 1]]) S.bag = S.bag.filter(k => MINI[k]);
  if (!S.bag?.length) S.bag = bolsaGrupo(Object.keys(MINI), S.lastMini);
  const k = S.forceMini || S.bag.pop(), M = MINI[k]; S.lastMini = k;
  if (!S.test) await miniTime(k, M);
  if (S !== partida) return;
  const skip = await miniIntro(M, S.pl, S.test ? '🧪 PRUEBA · GRUPO' : 'MINIJUEGO') === 'skip';
  if (S !== partida) return;
  let order; const pts = premiosGrupo(S.pl.length); let rk = []; if (skip) { order = simOrder(S.pl); rk = order.map((i, k) => k); S.miInfo = null; } else { S.st.orbOn = false; $('#fzrc').hidden = true; try { minOn(1, M); order = await wipe(() => M.run(partida), '🎮'); if (S !== partida) return;
    const jugado=Array.isArray(order)&&order.length===S.pl.length;
    order ||= S.pl.map((p, i) => i); const sc = Array.isArray(order.sc) && order.sc.length === order.length ? order.sc : null; rk = order.map((i, k) => k); if (sc) for (let k = 1; k < order.length; k++) if (sc[k] === sc[k - 1]) rk[k] = rk[k - 1]; repartirEmpates(pts, rk);
    if(jugado)G.FZ_CUENTOS?.resultado?.(S,order.filter((i,j)=>rk[j]===0),'grupo');
    try { await endCine(S.pl, order.filter((i, k) => rk[k] === 0), pts[0] * (S.fin5 && S.fin5.dbl ? 2 : 1), null, order.filter((i, k) => rk[k] === 1), sc); } catch (e) { console.error(e); } } finally { if (S === partida) minOn(0); } if (S !== partida) return; S.st.orbOn = true; S.miInfo = null; }
  const mul = S.fin5 && S.fin5.dbl ? 2 : 1; order.forEach((i, k0) => { const k = rk[k0] ?? k0, g = (pts[k] || 0) * mul; S.pl[i].f += g; S.pl[i].sx.miniF += g; if (k === 0) { S.pl[i].sx.mini1++; } if (k !== 0 && k === rk[rk.length - 1]) S.pl[i].sx.miniL++; }); hud();
  if(!skip) {
    G.FZ_ALBUM?.reto(S,k,order);
    G.FZ_CARACTER?.anotar(S,order.filter((i,j)=>rk[j]===0),order.filter((i,j)=>rk[j]>0),'grupo',
      order.filter((i,j)=>rk[j]===1));
  }
  G.FZ_ALBUM?.puestos(S);
  guardarPodio();
  const mulR = multiplicadorMini(); const res = G.FZ_RES && !G.FZ_RES.off() ? G.FZ_RES.show({ juego:M, modo:k, orden:order, skip, dbl: mulR > 1, rows: order.map((i, k) => ({ name: S.pl[i].name, c: S.pl[i].c, color: COLS[i], rank: rk[k] ?? k, total: S.pl[i].f, pts: (pts[rk[k] ?? k] || 0) * mulR })) }) : ovl(`<div class="modal center fz-mi"><h2>🏁 Resultados${skip ? ' <small>⏭ saltado</small>' : ''}</h2>${order.map((i, k) => `<div class="fz-rk" style="--c:${COLS[i]}"><em>${(rk[k] ?? k) + 1}°</em><img src="${img(S.pl[i].c)}" alt=""><b>${esc(S.pl[i].name)}</b><span>+${(pts[rk[k] ?? k] || 0) * (S.fin5 && S.fin5.dbl ? 2 : 1)} 🎉</span></div>`).join('')}<button class="btn wide" id="ok">Seguir</button></div>`);
  if (!G.FZ_RES || G.FZ_RES.off()) sfx.fan();
  await new Promise(r => $('#ok', res).onclick = r);
  $('#ok', res).disabled = true;
  await boardBack(order.filter((i, k) => rk[k] === 0), skip, res);
};
// minijuego por equipos (2 contra 2, 3 contra 1, 2 contra 1): fiesta-equipos.js decide equipos; aquí se juega y se reparten fichas
const teamRound = async (tp) => { const partida = S, EQ = G.FZ_EQ, M = (G.FZ_TEAM || {})[tp.k]; S.lastTeam = tp.k; if (!M) return;
  if (!S.test) { try { if (!M.secreto) await EQ.announce(S, tp, { img, cutImg, COLS }); } catch (e) { console.error(e); } if (S !== partida) return; await miniTime(tp.k, M, G.FZ_TEAM); }
  if (S !== partida) return;
  // Reparto independiente de los colores del tablero. Una práctica nunca revela la ronda real.
  const sortear = () => {
    const solo = ri(S.pl.length);
    tp.teams = [S.pl.map((_,i)=>i).filter(i=>i!==solo),[solo]];
  };
  const skip = await miniIntro(M, S.pl, (S.test ? '🧪 PRUEBA · ' : '') + 'EQUIPOS · ' + EQ.label(tp.mode), tp) === 'skip'; if (S !== partida) return;
  if (M.secreto) sortear();
  const mul = multiplicadorMini(), WIN = premioEquipo(true), TIE = premioEquipo(false); let win = -1;
  if (skip) { win = EQ.sim(S.pl, tp.teams); S.miInfo = null; }
  else { S.st.orbOn = false; $('#fzrc').hidden = true; try { minOn(1, M); const S0 = Object.create(S); S0.teams = tp.teams; S0.tcols = tp.cols; S0.mode = tp.mode; const r = await wipe(() => M.run(S0), '🎮'); if (S !== partida) return; win = r && (r.win === 0 || r.win === 1) ? r.win : -1;
      const ws = win >= 0 ? tp.teams[win] : S.pl.map((p, i) => i);
      if(r&&[0,1,-1].includes(r.win))G.FZ_CUENTOS?.resultado?.(S,ws,'equipo');
      try { await endCine(S.pl, ws, win >= 0 ? WIN : TIE, win < 0 ? '¡Empate entre equipos!' : M.secreto && !win ? '¡Ganan los detectives!' : tp.teams[win].length === 1 ? `¡${esc(S.pl[ws[0]].name)} gana solo contra todos!` : `¡Gana el ${esc(EQ.name(S, tp, win))}!`); } catch (e) { console.error(e); } } catch (e) { console.error(e); } finally { if (S === partida) minOn(0); } if (S !== partida) return; S.st.orbOn = true; S.miInfo = null; }
  if (!S) return; const ws = win >= 0 ? tp.teams[win] : S.pl.map((p, i) => i), ls = win >= 0 ? tp.teams[1 - win] : [];
  const fila = (i, rank, pts) => {
    const p = S.pl[i];
    return { name: p.name, c: p.c, color: COLS[i], rank, pts, total: p.f + pts };
  };
  const rows = ws.map(i => fila(i, 0, win >= 0 ? WIN : TIE)).concat(ls.map(i => fila(i, 1, 0)));
  const head = win < 0 ? { t: 'Empate', c: '#a49cb8' } : { t: M.secreto && !win ? '¡Ganan los detectives!' : tp.teams[win].length === 1 ? `${S.pl[ws[0]].name} gana solo` : `Gana el ${EQ.name(S, tp, win)}`, c: EQ.col(tp, win) };
  ws.forEach(i => { const g = win >= 0 ? WIN : TIE; S.pl[i].f += g; S.pl[i].sx.miniF += g; if (win >= 0) { S.pl[i].sx.mini1++; } }); ls.forEach(i => { S.pl[i].sx.miniL++; }); hud();
  if(!skip && win>=0) {
    G.FZ_ALBUM?.travesura(S,ws[0],ws.length===1?'solo':'equipo',ws[1],ws[2]);
    G.FZ_CARACTER?.anotar(S,ws,ls,'equipo');
  }
  G.FZ_ALBUM?.puestos(S);
  guardarPodio();
  const res = G.FZ_RES && !G.FZ_RES.off() ? G.FZ_RES.show({ juego:M, skip, dbl: mul > 1, rows, head }) : ovl(`<div class="modal center fz-mi"><h2>Resultados${skip ? ' <small>saltado</small>' : ''}</h2><p><b>${esc(head.t)}</b></p>${rows.map(r => `<div class="fz-rk" style="--c:${r.color}"><em>${r.rank + 1}°</em><img src="${img(r.c)}" alt=""><b>${esc(r.name)}</b><span>+${r.pts}</span></div>`).join('')}<button class="btn wide" id="ok">Seguir</button></div>`);
  if (!G.FZ_RES || G.FZ_RES.off()) sfx.fan();
  await new Promise(r => $('#ok', res).onclick = r);
  $('#ok', res).disabled = true;
  await boardBack(ws, skip, res); };
// mantener apretado un botón o una imagen no abre el menú del sistema (guardar imagen, compartir, seleccionar)
['contextmenu', 'selectstart', 'dragstart'].forEach(ev => document.addEventListener(ev, (e) => { if (e.target && e.target.closest && e.target.closest('.fz,.fzc') && !e.target.closest('input,textarea')) e.preventDefault(); }, true));
// controles en pantalla para varios jugadores en un mismo aparato
const CORNERS = (n) => [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']].slice(0, n);
const pads = (players, kind, onInput) => {
  const box = document.createElement('div'); box.className = 'fz-pads'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human'); const cs = CORNERS(hs.length); const sticks = [], wl = [];
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-pad ${kind} ${x} ${y}`; el.style.setProperty('--c', COLS[i]);
    el.innerHTML = kind === 'stick' ? `<div class="knob"><img src="${cutImg(players[i].c)}" alt=""></div>` : `<b>¡TOCA!</b><img src="${cutImg(players[i].c)}" alt="">`; box.appendChild(el);
    if (kind === 'stick') { let id = null, c0 = null; const R = 48, DZ = .12; const knob = $('.knob', el); const tgt = [0, 0], cur = [0, 0]; sticks.push({ i, tgt, cur });
      const down = (e) => { if (id != null && id !== e.pointerId) return; e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch (_) { } const r = el.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; knob.classList.add('on'); el.classList.add('on'); mv(e); };
      // zona muerta pequeña y respuesta suave: un toque leve camina, hasta el borde corre
      const mv = (e) => { if (e.pointerId !== id || !c0) return; let dx = e.clientX - c0[0], dy = e.clientY - c0[1]; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
        const m = Math.min(1, l / R), k = m < DZ ? 0 : Math.pow((m - DZ) / (1 - DZ), 1.3) / (m || 1); tgt[0] = dx / R * k; tgt[1] = dy / R * k; };
      const up = (e) => { if (e.pointerId !== id) return; id = null; c0 = null; knob.classList.remove('on'); el.classList.remove('on'); knob.style.transform = ''; tgt[0] = tgt[1] = 0; };
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
      // si el dedo se sale del círculo y el aparato no respeta la captura, se sigue escuchando en la ventana
      addEventListener('pointermove', mv); addEventListener('pointerup', up); wl.push(mv, up);
    } else el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); onInput(i); });
  });
  // teclado para pruebas en computadora: flechas = jugador 1, WASD = jugador 2; espacio/enter = tocar
  const keys = {}; const kd = (e) => { keys[e.key] = e.type === 'keydown'; if (kind === 'tap' && e.type === 'keydown' && !e.repeat) { if (e.key === ' ' && hs[0] != null) onInput(hs[0]); if (e.key === 'Enter' && hs[1] != null) onInput(hs[1]); } if (kind === 'stick') { const ax = (a, b) => (keys[b] ? 1 : 0) - (keys[a] ? 1 : 0); const kb = (k, x, y) => { const s = sticks[k]; if (!s) return; const l = Math.hypot(x, y) || 1; s.tgt[0] = x / l; s.tgt[1] = y / l; }; kb(0, ax('ArrowLeft', 'ArrowRight'), ax('ArrowUp', 'ArrowDown')); kb(1, ax('a', 'd'), ax('w', 's')); } };
  addEventListener('keydown', kd); addEventListener('keyup', kd);
  // la palanca se entrega cada cuadro ya suavizada (sin saltos aunque el dedo o la red vayan a tirones)
  let raf = 0, lt = 0; const tick = (t) => { raf = requestAnimationFrame(tick); const dt = Math.min(.05, lt ? (t - lt) / 1000 : .016); lt = t;
    sticks.forEach(s => { const a = 1 - Math.exp(-dt * (s.tgt[0] || s.tgt[1] ? 22 : 30)); const nx = s.cur[0] + (s.tgt[0] - s.cur[0]) * a, ny = s.cur[1] + (s.tgt[1] - s.cur[1]) * a; const z = Math.abs(nx) < .01 && Math.abs(ny) < .01 && !s.tgt[0] && !s.tgt[1];
      if (z && !s.cur[0] && !s.cur[1]) return; s.cur[0] = z ? 0 : nx; s.cur[1] = z ? 0 : ny; onInput(s.i, s.cur[0], s.cur[1]); }); };
  if (sticks.length) raf = requestAnimationFrame(tick);
  const cierres = S?.st?.cierresMini;
  let cerrado = false;
  const off = () => {
    if (cerrado) return;
    cerrado = true;
    cierres?.delete(off);
    cancelAnimationFrame(raf);
    removeEventListener('keydown', kd);
    removeEventListener('keyup', kd);
    for (let k = 0; k < wl.length; k += 2) {
      removeEventListener('pointermove', wl[k]);
      removeEventListener('pointerup', wl[k + 1]);
    }
    box.remove();
  };
  cierres?.add(off);
  $('#fzov').appendChild(box);
  return off;
};
// Un solo tambor durante los tres pulsos. La salida libera el centro y el control
// en el mismo instante que suena, incluso en los juegos con mandos remotos.
// Mario 2026-12-31: flexionan los codos al enfrentar el minijuego. Se busca una
// sola vez a los personajes de la escena. No hay trabajo extra por cuadro.
const enGuardia = secs => {
  if (localStorage.kFzVida === '0' || calmMini() || !S?.st?.s) return;
  S.st.s.traverseVisible(o => { o.userData.listo?.(secs); });
};
const countdown = async (mode) => {
  const short = mode === 'corta';
  const ov = $('#fzov'), game = S, drum = document.createElement('div');
  drum.className = short ? 'fz-salida corta' : 'fz-salida';
  drum.setAttribute('role', 'status');
  drum.setAttribute('aria-atomic', 'true');
  const nube = `<svg aria-hidden="true" viewBox="0 0 94 72" fill="none" stroke-linejoin="round">
    <path fill="#fffbee" stroke="#251942" stroke-width="5" d="M92 62H38c-11 0-12-14-2-16H14C1 46 1 29 14 29h14C23 11 50 2 60 17c6-10 18-12 32-9Z"/>
    <path fill="#6adad7" d="M91 60H38q-8-1-6-7h27q13-1 12-13 11 2 20-7ZM11 38h30q13 0 9-12 9 3 5 12-2 6-12 6H14q-5 0-6-6Z"/>
    <path stroke="#ffc646" stroke-width="4" stroke-linecap="round" d="M25 34h14m-1-10a9 9 0 0 1 15-5"/>
  </svg>`;
  drum.innerHTML = nube + nube + '<div class="fz-taiko"><b></b></div><span aria-hidden="true"><i></i><i></i><i></i></span>';
  const face = drum.querySelector('b'), lamps = drum.querySelectorAll('i');
  if (!short && G.FZ_PRIMER_GESTO) drum.insertAdjacentHTML('beforeend', G.FZ_PRIMER_GESTO(G.FZ_CURM));
  ov.appendChild(drum);
  enGuardia(short ? .68 : 1.8);
  try {
    for (let n = short ? 1 : 3; n >= 0; n--) {
      if (!drum.isConnected || game !== S || game?.st?.dead) return;
      const label = !n ? '¡YA!' : short ? '¡Listos!' : String(n);
      if (!n) drum.classList.add('ya');
      else if (!short) lamps[3 - n].classList.add('on');
      // Reiniciar solo la cifra, sin forzar una lectura de layout en cada pulso.
      const digit = document.createElement('span');
      digit.textContent = label;
      face.replaceChildren(digit);
      if (n) sfx.beep(); else sfx.go();
      G.FZ_NET?.msg(`<b class="big">${label}</b>`);
      if (n) await sleep(short ? 680 : 600);
    }
  } finally {
    if (drum.classList.contains('ya')) setTimeout(() => drum.remove(), 630);
    else drum.remove();
  }
};

// 1) Plataforma giratoria: todos sobre una pelota, gana el último que quede arriba
MINI.bola = { n: 'Bola Loca', e: '🔵', d: 'Todos van montados en una pelota sobre una plataforma que gira y se encoge. ¡Empuja a los demás y sé el último arriba!', how: () => '🕹️ Mueve tu palanca',
  run: async (S0) => {
    const TH = T(), st = S0.st, sc = st.newScene('#ff9ad5', '#ffd6ec', '#fff6e0'); st.setScene(sc);
    const plat = new TH.Group(); sc.add(plat); let R = 7.5;
    const disc = new TH.Mesh(new TH.CylinderGeometry(1, 1, .6, 64), new TH.MeshStandardMaterial({ color: 0xffffff, roughness: .4 })); disc.scale.set(R, 1, R); disc.position.y = -.3; disc.receiveShadow = true; plat.add(disc);
    const rings = new TH.Group(); plat.add(rings); for (let k = 0; k < 8; k++) { const w = new TH.Mesh(new TH.CylinderGeometry(1, 1, .62, 32, 1, false, k / 8 * Math.PI * 2, Math.PI / 8), new TH.MeshStandardMaterial({ color: k % 2 ? 0xff4d6d : 0x3d8bff, roughness: .4 })); w.position.y = -.29; rings.add(w); }
    const lava = new TH.Mesh(new TH.CircleGeometry(80, 48), new TH.MeshStandardMaterial({ color: 0x5a2db8, emissive: 0x2a0a6a, roughness: .2 })); lava.rotation.x = -Math.PI / 2; lava.position.y = -8; sc.add(lava);
    for (let k = 0; k < 40; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: COLS[k % 4], transparent: true, opacity: .5, depthWrite: false })); s.position.set(rnd(-40, 40), rnd(-7, 10), rnd(-40, -5)); s.scale.setScalar(rnd(.5, 2)); sc.add(s); }
    const P = []; const ballM = (c) => new TH.MeshStandardMaterial({ color: c, roughness: .15, metalness: .1, transparent: true, opacity: .85 });
    for (let i = 0; i < S0.pl.length; i++) { const a = i / S0.pl.length * Math.PI * 2 + .4, g = new TH.Group(); const ball = new TH.Mesh(new TH.SphereGeometry(.75, 32, 24), ballM(COLS[i])); ball.castShadow = true; g.add(ball);
      const stripe = new TH.Mesh(new TH.TorusGeometry(.76, .06, 8, 32), new TH.MeshStandardMaterial({ color: 0xffffff })); ball.add(stripe);
      const mon = await makeMon(S0.pl[i].c, 1.3); mon.position.y = .7; g.add(mon); g.position.set(Math.cos(a) * 4, .75, Math.sin(a) * 4); sc.add(g);
      P.push({ g, ball, mon, v: new TH.Vector3(), in: [0, 0], alive: true, y: .75, vy: 0, cpu: G.FZ_CPU(S0.pl[i]), t: rnd(0, 5) }); }
    st.look(new TH.Vector3(0, 0, 0), 11.5, 10.5);
    const done = []; const off = pads(S0.pl, 'stick', (i, x, y) => { P[i].in = [x, y]; });
    await countdown(); let w = .25, t = 0, end = false, last = performance.now();
    await new Promise((resolve) => {
      const f = (tt, dt) => { if (end) return; t += dt; w = Math.min(1.25, .25 + t * .03); R = Math.max(3.4, 7.5 - Math.max(0, t - 6) * .09); disc.scale.set(R, 1, R); rings.scale.set(R, 1, R); plat.rotation.y += w * dt;
        P.forEach((p, i) => { if (!p.alive) { p.vy -= 20 * dt; p.y += p.vy * dt; p.g.position.y = p.y; return; }
          if (p.cpu) { const tgt = P.map((q, k) => k).filter(k => k !== i && P[k].alive).sort((a, b) => P[a].g.position.distanceTo(p.g.position) - P[b].g.position.distanceTo(p.g.position))[0]; const pos = p.g.position, r = Math.hypot(pos.x, pos.z);
            let dx = -pos.x / (r || 1) * (r > R * .55 ? 1 : .2), dz = -pos.z / (r || 1) * (r > R * .55 ? 1 : .2); if (tgt != null && r < R * .7) { const q = P[tgt].g.position; dx += (q.x - pos.x) * .3; dz += (q.z - pos.z) * .3; } dx += Math.sin(tt * 2 + p.t) * .3; dz += Math.cos(tt * 1.7 + p.t) * .3; const l = Math.hypot(dx, dz) || 1; p.in = [dx / l * .85, dz / l * .85]; }
          const cx = st.cam.position.x, cz = st.cam.position.z, fl = Math.hypot(cx, cz) || 1, fx = -cx / fl, fz = -cz / fl; // relativo a la cámara: arriba = hacia adelante
          const ax = (p.in[0] * -fz + -p.in[1] * fx) * 14, az = (p.in[0] * fx + -p.in[1] * fz) * 14;
          p.v.x += ax * dt; p.v.z += az * dt; p.v.multiplyScalar(Math.pow(.35, dt));
          const pos = p.g.position, px = pos.x, pz = pos.z; const c = Math.cos(w * dt * .8), s2 = Math.sin(w * dt * .8); pos.x = px * c + pz * s2; pos.z = -px * s2 + pz * c; // la plataforma te arrastra
          pos.x += p.v.x * dt; pos.z += p.v.z * dt; p.ball.rotation.x += p.v.z * dt / .75; p.ball.rotation.z -= p.v.x * dt / .75;
          if (Math.hypot(p.v.x, p.v.z) > .3) turnTo(p.mon, Math.atan2(p.v.x, p.v.z), dt); p.mon.userData.lean = -Math.min(.3, Math.hypot(p.v.x, p.v.z) * .05);
          if (Math.hypot(pos.x, pos.z) > R + .3) { p.alive = false; p.vy = 2; done.push(i); sfx.fall(); st.burst(pos.clone(), [COLS[i], '#fff'], 20, { spd: 4 }); } });
        for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { const A = P[a], B = P[b]; if (!A.alive || !B.alive) continue; const d = A.g.position.clone().sub(B.g.position); d.y = 0; const l = d.length();
          if (l < 1.5 && l > 0) { d.divideScalar(l); const rv = A.v.clone().sub(B.v).dot(d); if (rv < 0) { const j = -rv * 1.6; A.v.addScaledVector(d, j * .5 + 1.2); B.v.addScaledVector(d, -j * .5 - 1.2); sfx.bump(); A.mon.userData.hitK = B.mon.userData.hitK = .8; st.burst(A.g.position.clone().addScaledVector(d, -.75).setY(1), '#fff', 10, { spd: 3, size: .3, life: 300 }); }
            const push = (1.5 - l) / 2; A.g.position.addScaledVector(d, push); B.g.position.addScaledVector(d, -push); } }
        const alive = P.map((p, i) => i).filter(i => P[i].alive);
        if (alive.length <= 1 || t > 50) { end = true; const rest = alive.sort((a, b) => Math.hypot(P[a].g.position.x, P[a].g.position.z) - Math.hypot(P[b].g.position.x, P[b].g.position.z)); setTimeout(() => resolve(rest.concat(done.slice().reverse())), 1600); if (alive.length) { st.confetti(P[alive[0]].g.position.clone().setY(2), 70); sfx.fan(); } } };
      st.upd.push(f); S0.miniF = f; }).then(r => { S0.order = r; });
    off(); ((_i) => _i >= 0 && st.upd.splice(_i, 1))(st.upd.indexOf(S0.miniF)); return S0.order;
  } };

// 2) Carrera de carritos: cada quien en su carril, toca rápido para acelerar y salta en las rampas
MINI.carritos = { get noDress() { return localStorage.kFzPrem !== '0' && !!G.FZ_FX2; }, n: 'Carrera de Carritos', e: '🏎️', d: 'Cada quien en su carril. ¡Toca tu botón muy rápido para acelerar! Si llegas rápido a una rampa vuelas; si vas lento, frenas.', how: () => '👆 Toca tu botón rápido',
  run: async (S0) => {
    const TH = T(), st = S0.st, sc = st.newScene('#4aa8ff', '#cfeeff', '#fff1cc'); st.setScene(sc); const L = 140, n = S0.pl.length, LW = 2.6;
    const festival = localStorage.kFzPrem !== '0' && G.FZ_FX2;
    const borde = n * LW / 2 + .6;
    // El grano y la plantación usan su propia secuencia, nunca la de los rivales.
    let semilla = 4021;
    const azar = () => ((semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296);
    const mosaico = (ancho, alto, rx, ry, pintar) => {
      const tex = canvasTex(ancho, alto, pintar);
      tex.wrapS = tex.wrapT = TH.RepeatWrapping ?? 1000;
      tex.repeat.set(rx, ry); tex.anisotropy = 2;
      return tex;
    };
    // Pradera punteada de tréboles en franjas de siega.
    const prado = festival && mosaico(256, 256, 22, 44, (c, w, h) => {
      c.fillStyle = '#80c84c'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8ad052'; c.fillRect(0, 0, w, h / 2);
      for (let k = 0; k < 640; k++) {
        const x = azar() * w, y = azar() * h;
        c.fillStyle = ['#4d994756','#c1e95676','#61b34191'][k % 3];
        c.beginPath(); c.ellipse(x,y,2+azar()*4,1.5,.2,0,Math.PI*2); c.fill();
        c.fillRect(x+1,y-2,1,2);
      }
    });
    const ground = new TH.Mesh(new TH.PlaneGeometry(200, 400), new TH.MeshStandardMaterial(
      prado ? { map: prado, roughness: 1 } : { color: 0x77cc55, roughness: .9 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.02, -L / 2); ground.receiveShadow = true; sc.add(ground);
    const asfalto = mosaico(512, 512, 1, 14, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#313451'); grad.addColorStop(.5, '#727590'); grad.addColorStop(1, '#313451');
      c.fillStyle = grad; c.fillRect(0, 0, w, h);
      const orilla = w * .52 / (2 * borde);
      for (let i = 0; i < n; i++) for (const e of [-1,1]) {
        const x = w / 2 + (i - (n-1)/2 + e * .27) * LW * w / (2*borde);
        const goma = c.createLinearGradient(x-18,0,x+18,0);
        goma.addColorStop(0, '#24223c00'); goma.addColorStop(.5, '#24223c42'); goma.addColorStop(1, '#24223c00');
        c.fillStyle = goma; c.fillRect(x-18,0,36,h);
      }
      for (let i = 0; i < 4200; i++) {
        c.fillStyle = i % 2 ? '#f5edfa16' : '#18172d24';
        c.fillRect(azar()*w, azar()*h, 1 + azar()*2, 1 + azar()*4);
      }
      for (const x of [0,w-orilla]) {
        for (let i = 0; i < 12; i++) {
          c.fillStyle = i % 2 ? '#ffefe0' : '#e74248';
          c.fillRect(x,h*i/12,orilla,h/12+1);
          c.fillStyle = '#5717375c'; c.fillRect(x,h*i/12,orilla,2);
        }
        c.fillStyle = '#30244277'; c.fillRect(x,0,3,h); c.fillRect(x+orilla-3,0,3,h);
      }
    });
    const road = new TH.Mesh(new TH.PlaneGeometry(2 * borde, L + 30), new TH.MeshStandardMaterial({ map: asfalto, roughness: .83 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -L / 2 + 5); road.receiveShadow = true; sc.add(road);
    const laneX = (i) => (i - (n - 1) / 2) * LW;
    // Una malla por familia para las líneas y los faroles.
    const rayas = new TH.InstancedMesh(new TH.PlaneGeometry(.12, 2), new TH.MeshBasicMaterial(), (n + 1) * Math.ceil((L + 20) / 4));
    const trazo = new TH.Object3D();
    trazo.rotation.x = -Math.PI / 2;
    let linea = 0;
    for (let i = 0; i <= n; i++) {
      const color = new TH.Color(i === 0 || i === n ? 0xffffff : 0xffe27a);
      for (let z = 10; z > -L - 10; z -= 4) {
        trazo.position.set(laneX(i) - LW / 2, .01, z);
        trazo.updateMatrix();
        rayas.setMatrixAt(linea, trazo.matrix);
        rayas.setColorAt(linea++, color);
      }
    }
    sc.add(rayas);
    const fin = new TH.Mesh(new TH.PlaneGeometry(n * LW, 1.6), new TH.MeshBasicMaterial({ map: canvasTex(128, 16, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } }) })); fin.rotation.x = -Math.PI / 2; fin.position.set(0, .02, -L); sc.add(fin);
    const arch = new TH.Group();
    const laca = new TH.MeshStandardMaterial({ color: 0xdf3042, roughness: .46 });
    const laton = new TH.MeshStandardMaterial({ color: 0xffc64a, roughness: .42, metalness: .18 });
    for (const lado of [-1,1]) {
      const pilar = new TH.Mesh(new TH.CylinderGeometry(.21,.3,5.25,12), laca);
      pilar.position.set(lado*borde,2.6,-L); arch.add(pilar);
      for (const h of [.32,4.35]) {
        const anillo = new TH.Mesh(new TH.CylinderGeometry(.34,.36,.17,12), laton);
        anillo.position.set(lado*borde,h,-L); arch.add(anillo);
      }
    }
    const cartel = canvasTex(512,64,(g,w,h) => {
      const oro = g.createLinearGradient(0,0,0,h);
      oro.addColorStop(0,'#fffdda'); oro.addColorStop(.48,'#ffdf67'); oro.addColorStop(1,'#ff9c30');
      g.fillStyle = '#311836'; g.fillRect(0,0,w,h);
      g.fillStyle = oro; g.fillRect(0,4,w,h-8);
      for (const x of [10,346]) for (let j=0; j<3; j++) for (let k=0; k<13; k++) {
        g.fillStyle = (j+k)%2 ? '#312546' : '#fff7da'; g.fillRect(x+k*12,14+j*12,12,12);
      }
      g.fillStyle = '#482231'; g.font = '900 42px system-ui'; g.textAlign = 'center';
      g.fillText('META', w/2, 47);
    });
    const panel = new TH.Mesh(new TH.BoxGeometry(2*borde+1,.9,.47),new TH.MeshBasicMaterial({ map: cartel }));
    panel.position.set(0,5,-L); arch.add(panel); sc.add(arch);
    // rampas y charcos de lodo (iguales para todos)
    const ramps = [35, 72, 108], muds = (st.edicion==='g:carritos') ? [43, 80, 116] : [52, 90, 125];
    // Señales al nivel del asfalto, sin tapar los pilotos. Una sola tanda por material.
    const serie = (geo, mat, posiciones, configurar) => {
      const m = new TH.InstancedMesh(geo, mat, posiciones.length * n);
      const o = new TH.Object3D();
      posiciones.forEach((z, j) => {
        for (let i = 0; i < n; i++) {
          configurar(o, i); o.position.x = laneX(i); o.position.z = -z;
          o.updateMatrix(); m.setMatrixAt(j * n + i, o.matrix);
        }
      });
      sc.add(m);
      if (sc.userData.kUp) sc.userData.kUp.add(m);
      return m;
    };
    const salida = canvasTex(256, 256, c => {
      c.strokeStyle = '#fff9db'; c.lineWidth = 9;
      for (const x of [12, 244]) {
        c.beginPath(); c.moveTo(x, 212); c.lineTo(x, 126); c.lineTo(x === 12 ? 58 : 198, 126); c.stroke();
      }
      c.fillStyle = '#fff8d2'; c.fillRect(6, 224, 244, 11);
      c.fillStyle = '#72ffcf'; c.beginPath();
      c.moveTo(128, 6); c.lineTo(205, 48); c.lineTo(128, 29); c.lineTo(51, 48); c.fill();
    });
    serie(new TH.PlaneGeometry(2.34, 7.9), new TH.MeshBasicMaterial({ map: salida, alphaTest: .5 }), [1.3],
      o => { o.rotation.x = -Math.PI / 2; o.position.y = .015; });
    const salto = canvasTex(256, 256, c => {
      c.fillStyle = '#542052'; c.fillRect(0, 0, 256, 256);
      const grad = c.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#ffbc30'); grad.addColorStop(1, '#ed451c');
      c.fillStyle = grad; c.fillRect(8, 6, 240, 244);
      for (const y of [18, 115]) {
        c.fillStyle = '#fffad2'; c.beginPath();
        c.moveTo(32, y + 57); c.lineTo(128, y); c.lineTo(224, y + 57);
        c.lineTo(224, y + 97); c.lineTo(128, y + 42); c.lineTo(32, y + 97);
        c.closePath(); c.fill();
      }
      c.fillStyle = '#ffe584'; c.fillRect(12, 230, 232, 12);
    });
    const rampas = serie(new TH.BoxGeometry(LW * .8, .6, 2.4), new TH.MeshStandardMaterial({ map: salto, roughness: .6 }), ramps,
      o => { o.rotation.x = .22; o.position.y = .1; });
    rampas.castShadow = rampas.receiveShadow = true;
    const barro = canvasTex(256, 256, c => {
      const poza = (r, dy, color) => {
        c.fillStyle = color; c.beginPath();
        for (let i = 0; i < 80; i++) {
          const a = i * Math.PI / 40, b = r * (1 + .065 * Math.cos(a * 5) + .04 * Math.sin(a * 9));
          c.lineTo(128 + b * Math.cos(a), 126 + dy + b * .92 * Math.sin(a));
        }
        c.closePath(); c.fill();
      };
      poza(106, 8, '#311c35'); poza(104, 0, '#ecab53'); poza(97, 1, '#8d472a');
      poza(87, -3, '#542736'); poza(83, 4, '#a85932'); poza(62, 6, '#733b31');
      for (const [x, y, r] of [[78,78,15],[108,68,8],[171,149,17],[188,119,5],[45,190,9],[199,41,8]]) {
        c.fillStyle = '#733829'; c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fill();
        c.strokeStyle = '#ffe0a2'; c.lineWidth = 4; c.beginPath(); c.arc(x,y,r*.7,3.4,5.1); c.stroke();
      }
    });
    serie(new TH.PlaneGeometry(2.45, 2.22), new TH.MeshBasicMaterial({ map: barro, alphaTest: .45 }), muds,
      o => { o.rotation.x = -Math.PI / 2; o.position.y = .02; });
    serie(new TH.SphereGeometry(.37, 12, 6), new TH.MeshStandardMaterial({ color: 0x935232, roughness: .27 }), muds,
      o => { o.scale.set(1.35, .24, .89); o.position.y = .018; });
    // Los dos márgenes comparten geometrías, incluidas las copas a distintas alturas.
    const lote = (geo, mat, piezas) => {
      const m = new TH.InstancedMesh(geo, mat, piezas.length);
      const pintar = new TH.Color(), o = new TH.Object3D();
      piezas.forEach(([x,y,z,sx,sy,sz,tinte,angulo],i) => {
        o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.rotation.y = angulo || 0;
        o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        if (tinte != null) m.setColorAt(i,pintar.set(tinte));
      });
      sc.add(m);
      if (sc.userData.kUp) sc.userData.kUp.add(m);
      return m;
    };
    const sombra = canvasTex(64,64,c => {
      const f = c.createRadialGradient(32,32,4,32,32,32);
      f.addColorStop(0,'#1e1035cc'); f.addColorStop(.66,'#23143b70'); f.addColorStop(1,'#29153800');
      c.fillStyle = f; c.fillRect(0,0,64,64);
    });
    const plano = new TH.PlaneGeometry(1,1); plano.rotateX(-Math.PI/2);
    const mate = new TH.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false });
    if (festival) {
      const claros = [], hojas = [], tallos = [], postes = [], flores = [];
      const arboleda = [[0x276e50,0x46ae51,0xa3d84b],[0x175c56,0x2e9663,0x71cf71],[0xbc4477,0xfd91ac,0xffcfcd]];
      for (const lado of [-1,1]) {
        for (let j=0; j<28; j++) {
          const x = lado*(borde+4.5+azar()*6), z = 12-6.4*j+azar()*1.5;
          const s = .8+azar()*.72;
          const [base, medio, alto] = arboleda[j%3];
          tallos.push([x,s,z,.24*s,s*2,.26*s,0x704438]);
          claros.push([x,.005,z,5*s,1,4*s]);
          hojas.push([x,s*1.9,z,1.52*s,.86*s,1.34*s,base]);
          for (let a=0; a<5; a++) {
            const ang = a*1.257+j;
            hojas.push([x+Math.cos(ang)*.92*s,(2.34+azar()*.32)*s,z+Math.sin(ang)*.84*s,s,s*.96,s,medio]);
          }
          hojas.push([x,3.1*s,z,s*1.25,s*.99,s*1.33,alto]);
        }
        for (let j=0; j<38; j++) {
          const x = lado*(borde+4.2+azar()*2), z = 11-j*4.8;
          hojas.push([x,.13,z,1.75,.58+azar()*.62,2.4,j%2 ? 0x3b9a58 : 0x56bf5c]);
          claros.push([x,.003,z,4.4,1,5]);
        }
        for (let j=0; j<80; j++) {
          const z = 8-2*j, x = lado*(borde+1.08);
          postes.push([x,.43,z,.13,.86,.13,0x963526],
            [x,.44,z-1,.1,.16,2,0xe6482d], [x,.72,z-1,.11,.1,2,0xffcf57]);
          if (j % 7 > 4) continue;
          const x0 = lado*(borde+1.88);
          claros.push([x0,.006,z,2.8,1,2.9]);
          hojas.push([x0,.2,z,.84,.58,1.28,j%2 ? 0x3a9655 : 0x55b644]);
          for (let k=0; k<5; k++) {
            const xf = x0 + azar()*.72 - .36, zf = z + azar()*1.42 - .71;
            flores.push([xf,.7,zf,.19,.16,.19,[0xffc738,0xff697c,0xfff6e9][j%3]],
              [xf,.84,zf,.09,.06,.09,0xffdd70]);
          }
        }
      }
      // Colinas en capas a ambos lados y tras la meta, sin cerrar la recta.
      for (let i=0; i<36; i++) {
        const x = i<30 ? (i%2 ? 1 : -1)*(25+azar()*12) : (i-32)*10;
        hojas.push([x,-1,i<30 ? 10-i*12 : -166-azar()*8,12+azar()*6,6+azar()*7,14,
          [0x69b48b,0x4aa077,0x76c488][i%3]]);
      }
      const pintura = new TH.MeshStandardMaterial({ roughness: .9, emissive: 0x231431 });
      const penumbra = mate.clone(); penumbra.opacity = .54;
      lote(plano,penumbra,claros);
      lote(new TH.CylinderGeometry(.64,1,1,7),pintura,tallos);
      // Separar las copas por tramos para descartar las que quedan tras la cámara.
      const copa = new TH.SphereGeometry(1,7,4);
      for (let k=0; k<4; k++) {
        const tramo = hojas.filter(p => Math.max(0, Math.min(3, Math.floor(-p[2]/42))) === k);
        if (tramo.length) lote(copa,pintura,tramo);
      }
      lote(new TH.IcosahedronGeometry(1,0),pintura,flores);
      lote(new TH.BoxGeometry(1,1,1),pintura,postes);
    }
    const faroles = new TH.InstancedMesh(new TH.SphereGeometry(.45, 12, 10), new TH.MeshStandardMaterial({
      map: canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#251b36'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#fff5dd'; g.fillRect(0, 19, w, 90);
        g.fillStyle = '#e73d36'; g.fillRect(0, 25, w, 78);
        g.fillStyle = '#ffd475'; g.fillRect(0, 35, w, 4); g.fillRect(0, 89, w, 4);
        for (let y = 43; y < 89; y += 7) { g.fillStyle = '#992331'; g.fillRect(0, y, w, 1); }
      })
    }), 30);
    trazo.rotation.set(0, 0, 0); trazo.scale.set(1, 1.4, 1);
    for (let k = 0; k < 30; k++) {
      trazo.position.set((k % 2 ? 1 : -1) * (n * LW / 2 + 1.5), 1.6, -k * 5);
      trazo.updateMatrix(); faroles.setMatrixAt(k, trazo.matrix);
    }
    const postes = new TH.InstancedMesh(new TH.CylinderGeometry(.066, .095, 1.08, 8), new TH.MeshStandardMaterial({ color: 0x613227 }), 30);
    trazo.scale.setScalar(1);
    for (let k = 0; k < 30; k++) {
      trazo.position.set((k % 2 ? 1 : -1) * (n * LW / 2 + 1.5), .51, -k * 5);
      trazo.updateMatrix(); postes.setMatrixAt(k, trazo.matrix);
    }
    sc.add(faroles, postes);
    // Liberar también los atributos de instancia al terminar el minijuego.
    if (sc.userData.kUp) for (const m of [rayas, faroles, postes]) sc.userData.kUp.add(m);
    const faro = new TH.SphereGeometry(.155, 12, 8), aro = new TH.MeshStandardMaterial({ color: 0x362c46 });
    const luz = new TH.MeshBasicMaterial({ color: 0xfff4c3 });
    // Encajar los extremos del pelotón. El margen vertical reserva sitio para los
    // botones y el horizontal incluye ruedas y saltos al girar el dispositivo.
    let centro = 0, largo = 0;
    const seguir = (cola, punta, dt) => {
      const paso = 1 - Math.exp(-dt * 8);
      centro += (cola + (punta - cola) * .25 - centro) * paso;
      largo += (punta - cola - largo) * paso;
      const campo = Math.tan(st.cam.fov * Math.PI / 360) * st.cam.aspect;
      const d = Math.max(11.8 + largo * .56, 9.3 + largo * .72, 3.6 + n * LW / (1.78 * campo) + largo * .22);
      // Si un corredor se queda atrás, la bruma siempre empieza pasado el primero.
      if (festival && sc.fog) {
        sc.fog.near = Math.max(23, d + largo + 3);
        sc.fog.far = sc.fog.near + 71;
      }
      st.camAt.set(0, 1.35, -centro - .8);
      st.camT.set(0, 1.35 + d * .5, st.camAt.z + d * Math.sqrt(.75));
      st.camP.copy(st.camT);
    };
    seguir(0, 0, 0);
    // Carrocería de juguete lacada. La superelipse conserva la caja de colisión
    // y el punto fijo del asiento, con los cantos redondeados también en la foto.
    const casco = new TH.SphereGeometry(1,24,16);
    const pos = casco.attributes.position;
    const curva = x => Math.sign(x)*Math.pow(Math.abs(x) < 1e-6 ? 0 : Math.abs(x),.49);
    for (let k=0; k<pos.count; k++) pos.setXYZ(k,curva(pos.getX(k))*.84,curva(pos.getY(k))*.37,curva(pos.getZ(k))*1.25);
    casco.computeVertexNormals();
    const llanta = new TH.CylinderGeometry(.36,.36,.32,16);
    const caucho = new TH.MeshStandardMaterial({ color:0x2b2542,roughness:.72 });
    let acabado;
    if (festival) {
      const b = festival.B();
      b.add('box',0,.27,.06,1.46,.17,2,0x282341)
        .add('box',0,.4,1.19,1.32,.13,.18,0xe7dcd1)
        .add('box',0,.63,1.13,1.31,.22,.12,0x35234b)
        .add('box',0,.87,.66,.92,.34,.2,0x4e2b36)
        .add('box',0,1.04,.66,.93,.065,.21,0xffbd59)
        .add('box',0,.88,-.53,1.05,.15,.26,0x58394b)
        // Salpicadero, volante lacado y borde del habitáculo en el mismo lote.
        .add('sph',0,.86,.09,1.17,.17,1.18,0x281d37)
        .add('sph',0,1.045,-.34,.55,.39,.08,0x2a223b,0,.5)
        .add('sph',0,1.045,-.37,.36,.23,.07,0xe99431,0,.5)
        .add('sph',0,1.045,-.39,.17,.12,.06,0xfff1c4,0,.5);
      for (const l of [-1,1]) {
        b.add('sph',l*.39,.64,1.22,.28,.18,.075,0xff6a32)
          .add('sph',l*.39,.67,1.25,.17,.07,.045,0xffefab)
          .add('box',l*.57,.83,-.05,.085,.05,1.15,0xffedce);
        for (const z of [-.7,.75]) {
          b.add('cyl12',l*.967,.35,z,.46,.04,.46,0xffe9b4,0,0,Math.PI/2)
            .add('cyl',l*.997,.35,z,.22,.05,.22,0xe49030,0,0,Math.PI/2);
        }
      }
      acabado = b.mesh();
    }
    const P = [];
    for (let i=0; i<n; i++) {
      const g = new TH.Group(), pintura = new TH.MeshStandardMaterial({ color:COLS[i],roughness:.4,metalness:.07 });
      const body = new TH.Mesh(casco,pintura);
      body.position.y = .51; body.castShadow = true; g.add(body);
      if (acabado) g.add(acabado.clone());
      const huella = new TH.Mesh(plano,mate);
      huella.position.set(laneX(i),.033,0); huella.scale.set(3,1,4.2); sc.add(huella);
      const nose = new TH.Mesh(new TH.SphereGeometry(.55, 16, 12), body.material); nose.scale.set(1.3, .6, .9); nose.position.set(0, .55, -1.05); g.add(nose);
      for (const lado of [-1, 1]) {
        const marco = new TH.Mesh(faro, aro);
        marco.position.set(.49 * lado, .59, -1.36);
        const cristal = new TH.Mesh(faro, luz);
        cristal.position.set(.49 * lado, .59, -1.411); cristal.scale.setScalar(.79);
        g.add(marco, cristal);
      }
      const dorsal = new TH.Mesh(new TH.CircleGeometry(.28, 24), new TH.MeshBasicMaterial({ map: canvasTex(128, 128, ctx => {
        ctx.fillStyle = '#231d39'; ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = '#fffae1'; ctx.beginPath(); ctx.arc(64, 64, 56, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = '#231d39'; ctx.font = '900 83px system-ui'; ctx.textAlign = 'center'; ctx.fillText(i + 1, 64, 94);
      }) }));
      dorsal.rotation.set(-Math.PI / 2, 0, Math.PI); dorsal.position.set(0, .917, -.93); g.add(dorsal);
      const wheels = []; [[-.8, -.7], [.8, -.7], [-.8, .75], [.8, .75]].forEach(([x, z]) => { const w = new TH.Mesh(llanta, caucho); w.rotation.z = Math.PI / 2; w.position.set(x, .35, z); w.castShadow = true; g.add(w); wheels.push(w); });
      const mon = await makeMon(S0.pl[i].c, 1.25); mon.position.set(0, festival ? .66 : .78, .25); mon.rotation.y = Math.PI; g.add(mon); g.position.set(laneX(i), 0, 0); g.rotation.y = 0; sc.add(g);
      const flame = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xff8a1a, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); flame.position.set(0, .55, 1.3); flame.scale.setScalar(.01); g.add(flame);
      P.push({ g, mon, wheels, flame, huella, z: 0, v: 0, y: 0, vy: 0, done: null, cpu: G.FZ_CPU(S0.pl[i]), rate: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'f', rnd(6.2, 8.4)), acc: 0 }); }
    // La toma se corta en la primera llegada. Las ruedas giran
    // según la distancia, sin recalcular entradas, azar ni premios.
    const repetir = localStorage.kFzCam!=='0' && !window.KCINE?.off?.() && localStorage.kFzRepetir !== '0' && localStorage.kFzRepeticion !== '0' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cinta = [];
    let foto = null;
    const resultado = () => {
      // Una llegada siempre supera a quien agotó los 45 s. Empates al ms o al cm.
      const marca = p => p.done == null ? Math.round(p.z * 100) : 100000 - Math.round(p.done * 1000);
      const lista = P.map((p, i) => i).sort((a, b) => marca(P[b]) - marca(P[a]));
      lista.sc = lista.map(i => marca(P[i]));
      return lista;
    };
    const mostrarFoto = dt => {
      foto.t += dt;
      const u = Math.min(1, foto.t / foto.duracion), meta = foto.fin;
      const ahora = meta - Math.min(.46, meta - cinta[0].t) * (1-u) * (1-.65*u);
      while (foto.k < cinta.length-1 && cinta[foto.k].t < ahora) foto.k++;
      const a = cinta[foto.k-1], b = cinta[foto.k];
      const f = Math.max(0, Math.min(1, (ahora - a.t) / (b.t - a.t)));
      P.forEach((p, i) => {
        const j=i*5;
        const valor=k=>a.datos[j+k]+f*(b.datos[j+k]-a.datos[j+k]);
        const z=valor(0), y=valor(1);
        p.g.position.set(valor(2),y,-z);
        p.g.rotation.x=valor(3);
        p.mon.userData.lean=valor(4);
        const suelo=1-Math.min(.32,y*.09);
        p.huella.scale.set(3*suelo,1,4.2*suelo);
        p.huella.position.z = -z; p.huella.visible = true;
        p.wheels.forEach(w => w.rotation.x = -z / .35);
      });
      const z = P[foto.ganador].g.position.z;
      const campo = 2 * Math.tan(st.cam.fov * Math.PI / 360) * st.cam.aspect;
      if(foto.cerrada){
        // Cambiar al contraplano de la recta sin repetir la simulación.
        // La altura separa ambos carriles y el giro muestra los dos dorsales.
        const curva=u*u*(3-2*u);
        const angulo=.82-.28*curva;
        const d=Math.max(5.5+foto.ancho*.51,(foto.ancho+4.2)/campo+1.2);
        st.camAt.set(foto.x, .96, z+.18);
        st.camP.set(foto.x+foto.lado*d*Math.sin(angulo),1.28+d*(.58-.19*curva),z-d*Math.cos(angulo));
        if(u>=1 && !foto.revelada){
          foto.revelada=true;
          foto.placa.textContent=foto.margen ? 'Por '+foto.margen+' ms' : 'Empate exacto';
          foto.placa.style.color='#27153e';
          foto.placa.style.background='#ffe28b';
          foto.placa.style.borderColor='#fff7d4';
          bell(foto.margen?1046:784,0,.24,.04);
        }
      }else{
        const d = Math.max(5.2, (foto.ancho + 3.4) / campo);
        st.camAt.set(foto.x, 1, z);
        st.camP.set(foto.x + foto.lado * (2.2 - u), 2.35 + d * .19, z - d - .7 * (1-u));
      }
      st.camT.copy(st.camP);
    };
    const tap = (i) => { const p = P[i]; if (!activo || end || p.done != null) return; if (p.y>0 && p.vy < -2 && !p.turbo) {
        p.turbo = true;
        p.perfecto = p.y<.96;
        if (!p.cpu) tone(p.perfecto?1000:730,0,.09,'sine',.04);
      }
      if (p.y<=0) p.v = Math.min(26, p.v + 1.35); p.flame.scale.setScalar(1.4); if (Math.random() < .3) sfx.boost(); };
    seguir(0, 0, 0);
    let t = 0, end = false, activo = false;
    const off = pads(S0.pl, 'tap', tap), pulso = G.FZ_COMPAS(S0.pl);
    await countdown(); activo = true; const order = [];
    const clasificacion = await new Promise((resolve) => { const f = (tt, dt) => { if (end) { if (foto && foto.t < foto.duracion) mostrarFoto(dt); return; }
      const grabar = repetir && !order.length && dt > 0;
      t += dt;
      P.forEach((p, i) => { if (p.cpu && p.done == null) { p.acc += dt * p.rate * (1 + Math.sin(tt * 1.3 + i) * .15); while (p.acc > 1) { p.acc -= 1; tap(i); } }
        p.v *= Math.pow(.42, dt); if (p.done != null) p.v *= Math.pow(.2, dt);
        const z0 = p.z; p.z += p.v * dt;
        // La rampa convierte parte de la velocidad en salto. Antes
        // se perdía el 55 % por una centésima de diferencia.
        ramps.forEach(rz => { if (z0 < rz - 1 && p.z >= rz - 1 && p.y <= 0) {
          const salida = Math.min(1, Math.max(0, (p.v - 8) / 5));
          if (salida > 0) {
            p.vy = (5 + p.v * .18) * salida;
            sfx.jump(); p.mon.userData.hitK = .6 * salida;
          } else sfx.bump();
          p.v *= .68 + .32 * salida; } });
        muds.forEach(mz => { if (p.y <= 0 && Math.abs(p.z - mz) < .9) { p.v *= Math.pow((st.edicion==='g:carritos') ? .065 : .15, dt); if (Math.random() < .3) st.burst(new TH.Vector3(p.g.position.x, .3, -p.z), '#6b4a2a', 2, { spd: 2, size: .3, life: 300, g: 6 }); } });
        if (p.y > 0 || p.vy > 0) { p.vy -= 16 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) {
            if (p.turbo) {
              p.turbo=false; p.chispa=.54;
              // Flechas de aceleración. El diámetro distingue el aterrizaje perfecto.
              G.FZ_HUELLA?.(st,i,p.g,'M-13 7L0-13L13 7L0 1ZM-9 12L0 7L9 12L0 10Z','#21dfff',5,p.perfecto ? 2.7 : 1.9,.29,0);
              st.grada?.dar(i,p.perfecto?'triunfo':'alegria');
              p.v=Math.min(26,p.v+(p.perfecto?3.8:2.6)); sfx.boost();
              if (p.perfecto) {
                p.mon.userData.mood?.('smile',.6);
                st.burst(new TH.Vector3(p.g.position.x,.45,-p.z),['#55f7ff','#ffe59d'],12,{spd:2,life:350,size:.22});
              }
            }
            p.vy = 0; sfx.land(); st.burst(new TH.Vector3(p.g.position.x, .2, -p.z), '#fff', 8, { spd: 3, size: .4, life: 400, g: 3 }); } }
        const rampa = ramps.some(rz => rz - 1 > p.z && rz - 1 - p.z < 18);
        // El escape vuelve a encenderse al poder cargar el turbo. El
        // indicador sobre el coche también funciona con mandos sin panel.
        const baja=p.y>0 && p.vy< -2, punto=baja && p.y<.96;
        const color=p.turbo || p.chispa>0 ? 0x38f3ff : punto ? 0xfff3ba : baja ? 0xffce46 : 0xff8a1a;
        if(p.luzEscape!==color){p.luzEscape=color;p.flame.material.color.setHex(color);}
        if(baja)p.flame.scale.setScalar(p.turbo ? 1.9 : punto ? 1.64 : 1.1);
        if (p.done != null) pulso(i, '¡Meta!', 'acierto', 1);
        else if (p.y>0) pulso(i,p.turbo ? (p.perfecto?'¡Súper!':'Cargado') :
          p.vy < -2 ? (p.y<.96?'¡Ahora!':'¡Turbo!') : '¡Salto!',p.vy < -2?'toca':'espera',p.turbo?1:1-Math.min(1,p.y/2.6));
        else if (p.chispa > 0) { p.chispa -= dt; pulso(i, p.perfecto ? '¡Súper!' : '¡Turbo!', 'acierto', 1); p.flame.scale.setScalar(1.7); }
        else pulso(i, rampa ? (p.v >= 13 ? '¡Listo!' : p.v > 8 ? '¡Más gas!' : '¡Rampa!') : '¡Acelera!', p.v >= 13 ? 'acierto' : rampa ? 'aviso' : 'toca', p.v / 13);
        p.huella.position.z = -p.z;
        const suelo = 1 - Math.min(.32, p.y * .09);
        p.huella.scale.set(3*suelo,1,4.2*suelo);
        p.g.position.set(p.g.position.x, p.y, -p.z); const inclinacion = p.vy * .03 * (p.vy < 0 ? Math.min(1, p.y / 1.35) : 1);
        p.g.rotation.x += (inclinacion - p.g.rotation.x) * (1 - Math.exp(-dt * (p.y ? 17 : 30)));
        p.wheels.forEach(w => w.rotation.x -= p.v * dt / .35); p.flame.scale.multiplyScalar(Math.pow(.05, dt)); p.mon.userData.lean = Math.min(.35, p.v * .015); p.g.position.x = laneX(i) + Math.sin(tt * 18 + i) * .02 * p.v / 10;
        if (st.grada) {
          const metros=Math.max(0,Math.ceil(L-p.z));
          if(p.restantes!==metros){
            p.restantes=metros;
            st.grada.marca(i,metros?metros+'m':'Meta');
          }
          st.grada.fase(i,!metros?'triunfo':p.y>0?'atento':'reposo');
        }
        if (p.done == null && p.z >= L) { p.done = t - dt * (p.z - L) / (p.z - z0); order.push(i); sfx.fan(); st.confetti(new TH.Vector3((i<n/2?-1:1)*borde, 2.6, -L), 40); } });
      if (grabar && P.some(p => p.z >= L - 14)) {
        // Reutilizar los fotogramas viejos si alguien se detiene ante la meta.
        const frame = cinta.length>1 && (cinta[1].t<t-.55 || cinta.length>=90) ?
          cinta.shift() : {datos:new Float32Array(P.length*5)};
        frame.t=t;
        P.forEach((p,i)=>{
          const j=i*5, a=frame.datos;
          a[j]=p.z; a[j+1]=p.y; a[j+2]=p.g.position.x;
          a[j+3]=p.g.rotation.x; a[j+4]=p.mon.userData.lean||0;
        });
        cinta.push(frame);
      }
      let cola = Infinity, punta = 0;
      for (const p of P) { cola = Math.min(cola, p.z); punta = Math.max(punta, p.z); }
      seguir(cola, punta, dt);
      if (order.length === n || t > 45) {
        end = true;
        const lista = resultado(), ganador = lista[0], fin = P[ganador].done;
        const ov = document.getElementById('fzov');
        if (ov && fin != null && cinta.length > 1 && cinta[0].t < fin) {
          const margen = P[lista[1]]?.done!=null ? lista.sc[0]-lista.sc[1] : Infinity;
          const cerrada=margen<=150;
          const xs=lista.filter((i,k)=>lista.sc[0]-lista.sc[k]<=(cerrada?150:0)).map(laneX);
          const x = (Math.min(...xs) + Math.max(...xs)) / 2;
          const placa = document.createElement('div');
          placa.style.cssText = 'position:absolute;top:10%;left:50%;transform:translateX(-50%);padding:.38em 1em;background:#181935eb;color:#fff5cf;border:2px solid #ffce67;border-radius:2em;font:800 clamp(15px,2.3vw,24px) system-ui;white-space:nowrap;pointer-events:none';
          if(cerrada){
            placa.textContent='Foto de meta';
            placa.style.boxShadow='0 4px 0 #311640ab,0 0 26px #ffce6785';
            // El arco queda entre la segunda cámara y los pilotos.
            arch.visible=false;
          }else placa.textContent = 'Repetición' + ' · ' + fin.toFixed(3).replace('.', ',') + ' s';
          ov.appendChild(placa);
          foto = { cerrada, margen, duracion:cerrada?1.36:1.15, t: 0, k: 1, fin, ganador, x, lado: x > 0 ? -1 : 1, ancho: Math.max(...xs) - Math.min(...xs), placa };
          P.forEach(p => { p.flame.visible = false; p.g.rotation.x = 0; });
          mostrarFoto(0);
          st.toma?.soltar?.();
          if(st.toma) G.FZ_ALBUM?.carrera?.(st,'carritos',lista);
        }
        setTimeout(() => {
          if(foto) { foto.placa.remove(); arch.visible=true; }
          resolve(lista);
        }, foto?.cerrada ? 2280 : 1500);
      } };
      st.upd.push(f); S0.miniF = f; });
    off(); ((_i) => _i >= 0 && st.upd.splice(_i, 1))(st.upd.indexOf(S0.miniF)); return clasificacion;
  } };

// ---------- 🧪 probar minijuegos (pedido de Mario 2026-12-17): elegir uno de la lista y jugarlo directo, sin tablero ----------
const TTYPE = { g: ['👥', 'Grupo', 'todos juntos, 2 a 4'], e: ['🤝', 'Equipos', '2 contra 2 o 3 contra 1'], d: ['⚔️', 'Duelo', '1 contra 1'], s: ['🏆', 'Premio', 'uno solo, por turnos'] }; if (window.KCINE) Object.values(TTYPE).forEach(t => { t[0] = `<i class="kc-bi">${window.KCINE.emb(t[0])}</i>`; });
const testReg = (t) => t === 'g' ? MINI : t === 'e' ? G.FZ_TEAM || {} : t === 'd' ? G.FZ_DUEL || {} : G.FZ_SOLO || {};
const testM = (x) => x && testReg(x.t)[x.k];
const noAcc = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const miniList = () => ['g', 'e', 'd', 's'].flatMap(t => Object.entries(testReg(t)).filter(([, M]) => M && M.run).map(([k, M]) => ({ t, k, M }))).sort((a, b) => String(a.M.n).localeCompare(String(b.M.n), 'es'));
// lista para elegir: pestañas por tipo y buscador. cb(null) = volver
const miniPick = (cb, inGame) => {
  const L = miniList(), key = x => x.t + ':' + x.k;
  let ft = 'all', last = '';
  try {
    if (Object.keys(TTYPE).includes(localStorage.kFzTestT)) ft = localStorage.kFzTestT;
    last = localStorage.kFzLastPick || '';
  } catch (_) { /* Se puede jugar sin almacenamiento. */ }
  const tabs = [['all', 'Todos'], ...Object.entries(TTYPE).map(([t,v]) => [t,v[1]])];
  const o = ovl(`<div class="modal fz-test">
    <div class="fz-test-h"><h2>Minijuegos</h2><button id="fz-surprise">
    <svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-12 12 12)" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="7.5" cy="7.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/></g></svg>Al azar</button></div>
    <div class="fz-test-tabs">${tabs.map(([t,n]) => `<button data-ft="${t}">${n}<i>${t === 'all' ? L.length : L.filter(x => x.t === t).length}</i></button>`).join('')}</div>
    <div class="fz-test-f"><input type="search" id="fztq" aria-label="Buscar minijuegos" placeholder="Buscar por nombre o acción" autocomplete="off"><output aria-live="polite"></output></div>
    <div class="fz-test-l"></div><button class="btn wide ghost" id="fztx">${inGame ? 'Salir de las pruebas' : 'Volver'}</button></div>`, 'dark fz-testov');
  const list = $('.fz-test-l', o), input = $('#fztq', o), random = $('#fz-surprise', o);
  const choose = x => {
    if (x) try { localStorage.kFzLastPick = key(x); } catch (_) {}
    o.remove(); cb(x ? { t:x.t, k:x.k } : null);
  };
  const mando = '<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><path d="M13 10h14q6 0 8 11l2 8q-1 7-8 2l-5-5h-8l-5 5q-7 5-8-2l2-8q2-11 8-11Z" fill="#fff" stroke="#232647" stroke-width="2"/><path d="M8 19h10m-5-5v10" stroke="#252747" stroke-width="3"/><circle cx="26" cy="21" r="2.6" fill="#266def"/><circle cx="30" cy="16" r="2.6" fill="#e12a56"/></svg>';
  const draw = () => {
    $$('[data-ft]', o).forEach(b => {
      b.classList.toggle('on', b.dataset.ft === ft);
      b.setAttribute('aria-pressed', String(b.dataset.ft === ft));
    });
    const q = noAcc(input.value.trim());
    const xs = L.filter(x => (ft === 'all' || x.t === ft) && (!q || noAcc([x.M.n, x.k, x.M.d].join(' ')).includes(q)));
    $('output', o).textContent = xs.length + (xs.length === 1 ? ' juego' : ' juegos');
    random.disabled = !xs.length;
    random.onclick = () => {
      const pool = xs.length > 1 ? xs.filter(x => key(x) !== last) : xs;
      if (pool.length) choose(pool[Math.floor(Math.random() * pool.length)]);
    };
    list.innerHTML = xs.length ? xs.map(x => {
      const glyph = G.FZ_GLYPHOF && G.FZ_GLYPHOF(x.M.e || '');
      const art = glyph && G.FZ_GLYPHH && G.FZ_GLYPHH(glyph);
      return `<button class="fz-test-c t${x.t}" data-tk="${esc(key(x))}"><b aria-hidden="true">${art || mando}</b><span><em>${TTYPE[x.t][1]}</em><strong>${esc(x.M.n)}</strong><small>${esc(x.M.d || '')}</small></span></button>`;
    }).join('') : '<div class="fz-empty">No hay coincidencias.<button>Mostrar todos</button></div>';
    $$('[data-tk]', o).forEach((b,i) => b.onclick = () => choose(xs[i]));
    if (!xs.length) $('button', list).onclick = () => { input.value = ''; $('[data-ft="all"]', o).click(); };
    list.scrollTop = 0;
  };
  $$('[data-ft]', o).forEach(b => b.onclick = () => { ft = b.dataset.ft; try { localStorage.kFzTestT = ft; } catch (_) {} draw(); });
  input.oninput = draw;
  $('#fztx', o).onclick = () => choose(null);
  draw();
};
G.fiestaTest = (P) => miniPick((x) => { if (!x) return G.fiestaMenu(P); const M = testM(x);
  const o = ovl(`<div class="modal center fz-start"><small class="muted">${TTYPE[x.t][1]} (${TTYPE[x.t][2]})</small><h2>${esc(M.n)}</h2><p class="small">${esc(M.d || '')}</p>
    <div class="k-modes"><button class="k-mode" id="ft1"><i>📱</i><b>En este aparato</b><small>Todos en este iPad (o tú contra la compu)</small></button><button class="k-mode" id="ft2"><i>📡</i><b>Sala en vivo</b><small>Este aparato es la pantalla grande y cada quien se une desde el suyo</small></button></div>
    <p class="small muted">En la pantalla de personajes elige cuántos juegan (1P a 4P: persona, 🤖 compu o nadie). ${x.t === 'd' ? 'El duelo es entre 1P y 2P.' : x.t === 's' ? 'Cada persona lo juega por turno (la compu no juega este).' : 'Si juegas solo, la compu completa el grupo.'}</p>
    <button class="btn wide ghost" id="ftb">← Otro minijuego</button></div>`, 'dark');
  $('#ft1', o).onclick = () => { o.remove(); fiestaMain(P, null, x); }; $('#ft2', o).onclick = () => { o.remove(); fiestaMain(P, 'host', x); }; $('#ftb', o).onclick = () => { o.remove(); G.fiestaTest(P); }; });
const testPlay = async () => { hud(); placeAll(); focus(0, 22, 26); await sleep(300); const onErr = (e) => { if (S && S.test) S.testErr = e.error || e.reason || e.message || e; };
  addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  if (S.test && S.test.t === 'fin') { try { if (S.test.sx) S.pl.forEach((p, i) => Object.assign(p, S.test.sx[i] || {})); await awards(); if (S) await final(); } finally { removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr); } return; } // prueba del final (cinemáticas)
  try { while (S) { const x = S.test, M = testM(x); S.testErr = null; hud();
    if (!M) await banner('Ese minijuego ya no existe', 1500); else try {
      if (x.t === 'g') { S.forceMini = x.k; await miniRound(); if (S) S.forceMini = null; }
      else if (x.t === 'e') { S.forceTeam = x.k; await miniRound(); if (S) S.forceTeam = null; }
      else if (x.t === 'd') { const ord = await playSub(M, [S.pl[0], S.pl[1]]); if (!S) return; if (sinGanador(ord)) await cerrarSinGanador(ord, 0, 1, 0);
        else { const w = ord[0]; focus(w); act(S.pl[w].obj, 'cheer', 2); await banner(`<b>${esc(S.pl[w].name)}</b> gana el duelo`, 1800); } }
      else { const rs = [], hs = S.pl.map((p, i) => i).filter(i => S.pl[i].kind === 'human'); for (const i of (hs.length ? hs : [0])) { if (!S) return; if (hs.length > 1) await banner(`Turno de <b>${esc(S.pl[i].name)}</b>`, 1300, 'nb'); S.who = i; const r = await playSub(M, [S.pl[i]]); if (!S) return; S.who = null; rs.push([i, Math.max(0, Math.min(1, +r || 0))]); }
        if (S) await banner(rs.map(([i, r]) => `${esc(S.pl[i].name)}: <b>${Math.round(r * 100)}%</b>${r >= .7 ? ' 🏆' : r >= .35 ? ' 🎁' : ''}`).join('<br>'), 2800); }
    } catch (e) { console.error(e); if (S) S.testErr = e; }
    if (!S) return; const er = S.testErr, msg = er ? esc(String((er && er.message) || er)).slice(0, 220) : '';
    const c = await ask(`<div style="font-size:44px">${er ? '⚠️' : '🧪'}</div><h3>${M ? `${M.e || ''} ${esc(M.n)}` : ''}</h3>${er ? `<p class="small" style="color:#c0392b"><b>Hubo un error:</b> ${msg}</p><p class="small muted">Mándale una captura de esta pantalla a Claude.</p>` : '<p class="small">¿Funcionó bien? ¿Qué quieres hacer ahora?</p>'}`, ['🚪 Salir', '🔁 Otra vez', '🎮 Otro minijuego']);
    if (!S) return; if (c === 0) { leave(); return; }
    if (c === 2) { const nx = await new Promise(res => miniPick(res, true)); if (!S) return; if (!nx) { leave(); return; } S.test = nx; } } }
  finally { removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr); } };

// ---------- final y premios ----------
const final = async () => {
  const partida = S;
  const order = S.pl.map((p, i) => i).sort((a, b) => S.pl[b].lan - S.pl[a].lan || S.pl[b].f - S.pl[a].f), w = order[0];
  if (G.FZ_FINAL && S.musicaDeDespedida && !music.on && K.MUS?.on && K.sfx.on) music.start();
  if (G.FZ_FINAL) await G.FZ_FINAL.winner(S, order); else { await host([`Y ahora… ¡el momento más esperado! El ganador de la Fiesta Kotodama es…`], S.pl[w].obj.position.clone()); drumRoll(); await sleep(1300); }
  if (S !== partida) return;
  if (!G.FZ_FINAL) focus(w, 6, 9); if (!G.FZ_FINAL) { act(S.pl[w].obj, 'dance', 60); order.slice(1).forEach(j => act(S.pl[j].obj, 'wave', 4)); S.st.confetti(S.pl[w].obj.position.clone().setY(3), 140); if (K.MUS && K.MUS.on) jingle('final'); else sfx.fan(); } music.stop();
  // Hasta aquí se puede repetir la ceremonia. Desde el primer pago no debe
  // quedar un autoguardado que permita cobrar de nuevo ni duplicar el sello.
  if (K.partidas && !S.test) K.partidas.end('fz', S);
  G.FZ_ALBUM?.lazos?.(S,true);
  const lines = [];
  for (const [k, i] of order.entries()) { const p = S.pl[i]; if (p.kind !== 'human' || !p.pid) continue; const P = K.state.profiles[p.pid]; if (!P) continue;
    const fz = K.fichaGain ? K.fichaGain(P, Math.min(200, p.f + (k === 0 ? 30 : 10))) : 0; const ess = G.reward ? G.reward(P, k === 0 ? 'win' : 'lose') : 0; let st = null;
    const F = K.fichas(P); if (K.LOGROS) K.LOGROS.bump(P, { fzN: 1, fzM: (p.sx && p.sx.mini1) || 0 }); let unl = false; if (k === 0 || p.lan > (p.hc === 2 ? 1 : 0)) { const c0 = F.cleared || 0, rk = G.FZ_RANK ? G.FZ_RANK(S.bi) : S.bi; if (rk + 1 > c0) { F.cleared = rk + 1; unl = rk + 1 < (G.FZ_ORDER || G.FZ_BOARDS).length; } }
    if (S.rounds >= 30) F.r30 = 1; if (S.rounds >= 15) F.r15 = 1; if (k <= 1) F.top2 = [...new Set((F.top2 || []).concat(S.bi))];
    if (k === 0) { F.wins = (F.wins || 0) + 1; const B = G.FZ_BOARDS[S.bi]; st = { k: B.kanji.slice(0, 2), t: `Campeón: ${B.n} #${F.wins}`, d: `Ganó la Fiesta Kotodama en ${B.n} (${B.city}) con ${p.lan} sellos`, kind: 'fiesta', temple: B.id, date: K.today(), special: true }; P.stamps = P.stamps || []; P.stamps.push(st); }
    if (unl) lines.unl = (lines.unl || []).concat(p.name); const hj = G.FZ_HOJU ? G.FZ_HOJU.save(S, p, P) : null; // la esfera de este mapa queda en la vitrina
    const traje = !S.test && G.FZ_ROPERO?.premios(F,S,p,k);
    K.save(P.id); lines.push({ p, fz, ess, st, hj, traje }); }
  const FN = G.FZ_FINAL, B0 = G.FZ_BOARDS[S.bi], nx = G.FZ_BOARDS[G.FZ_BYRANK ? G.FZ_BYRANK((G.FZ_RANK(S.bi)) + 1) : S.bi + 1], RKJ = ['一', '二', '三', '四'], seal = '<span class="fzq-seal">印</span>', coin = '<span class="fzq-coin"></span>';
  const o = FN ? ovl(`<div class="pn"><h2>${esc(S.pl[w].name)} gana la Fiesta</h2><div class="sub">${esc(B0.n)} · ${S.rounds} rondas</div>
    <div>${order.map((i, k) => `<div class="rw${k === 0 ? ' w' : ''}" style="animation-delay:${k * .08}s"><div class="rk">${RKJ[k] || k + 1}</div><img src="${cutImg(S.pl[i].c)}" alt=""><div class="nm"><b>${esc(S.pl[i].name)}</b>${(S.pl[i].prize || []).length ? `<span>${S.pl[i].prize.map(t => esc(FN.strip(t))).join(' · ')}</span>` : ''}</div><div class="sc">${seal}${S.pl[i].lan}<div>${coin}${S.pl[i].f}</div></div></div>`).join('')}</div>
    ${lines.length ? `<div class="gn">${lines.map(l => `<div><b>${esc(l.p.name)}</b>: +${l.fz} fichas de fiesta${l.ess ? ` · +${l.ess} de Esencia` : ''}${l.st ? ' · <span class="g">goshuin de campeón</span>' : ''}${l.hj ? ' · <span class="g">trofeo misterioso</span>' : ''}${l.traje ? ' · <span class="g">Taller · '+esc(l.traje)+'</span>' : ''}</div>`).join('')}</div>` : ''}
    ${lines.unl && nx && G.FZ_RANK(S.bi) + 1 < (G.FZ_ORDER || G.FZ_BOARDS).length ? `<div class="un">${nx.secret ? `Nivel secreto desbloqueado para ${esc(lines.unl.join(', '))}: <b>${esc(nx.n)}</b>${nx.id === 'yasaka' ? ', el gran león en la cima' : ', con sus venados'}` : `Nuevo tablero para ${esc(lines.unl.join(', '))}: <b>${esc(nx.n)}</b>`}</div>` : ''}
    <button class="ok" id="ok">Terminar</button></div>`, 'fz-fin') : ovl(`<div class="modal center fz-end"><div style="font-size:60px">🏆</div><h2>¡${esc(S.pl[w].name)} gana la Fiesta!</h2>
    ${order.map((i, k) => `<div class="fz-rk" style="--c:${COLS[i]}"><em>${k + 1}°</em><img src="${img(S.pl[i].c)}" alt=""><b>${esc(S.pl[i].name)}</b><span>⛩️ ${S.pl[i].lan} · 🎉 ${S.pl[i].f}</span></div>`).join('')}
    ${lines.length ? `<div class="card" style="text-align:left;margin-top:8px">${lines.map(l => `<div>• <b>${esc(l.p.name)}</b>: +${l.fz} fichas de fiesta${l.ess ? ` · +${l.ess} ✨ Esencia` : ''}${l.st ? ' · 🎴 ¡goshuin de campeón!' : ''}</div>`).join('')}</div>` : ''}
    <button class="btn wide" id="ok">Terminar</button></div>`);
  if (FN) {
    o.classList.remove('ar-ov', 'fz-anim');
    try { G.FZ_ALBUM?.puestos(S); G.FZ_ALBUM?.mostrar(S,o,cutImg); }
    catch(e) { console.warn('Álbum familiar',e); }
  }
  G.FZ_MANDO?.anotar?.(S,6,1);
  await new Promise(r => $('#ok', o).onclick = r); o.remove(); G.FZ_FINAL && G.FZ_FINAL.end();
  const gs = lines.filter(l => l.st); const next = () => { const l = gs.shift(); if (l && K.showGoshuin) K.showGoshuin(l.st, true, next); else toMenu(); }; next();
};
// al terminar la partida: cerrar el tablero y volver a la pantalla inicial de la Fiesta (no quedarse en el mapa)
const toMenu = () => { if (!S) return; const h = S.pl.find(p => p.kind === 'human' && p.pid && K.state.profiles[p.pid]), P = h ? K.state.profiles[h.pid] : (K.cur && K.cur()); leave(); if (P) setTimeout(() => { try { G.fiestaMenu(P); } catch (e) { console.error(e); } }, 60); };
const leave = () => { if (!S) return; G.FZ_MANDO?.anotar?.(S,null,2); G.FZ_LEYENDAS?.limpiar?.(S); G.FZ_SECRETOS?.cerrar(S); soltarMini(S.st); G.FZ_OIDO?.salir?.(); fullOff(); G.FZ_NET && G.FZ_NET.end(S); music.stop(); try { S.st.dispose(); } catch (e) { } S = null; document.body.classList.remove('pz-on'); const o = $('#fzov'); if (o) o.remove(); (K.toHome ? K.toHome() : K._tab && K._tab('arena')); };

const fullOn = () => { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f || document.fullscreenElement || document.webkitFullscreenElement) return; try { const r = f.call(d, { navigationUI: 'hide' }); r && r.catch && r.catch(() => {}); } catch (e) {} };
const fullOff = () => { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f && (document.fullscreenElement || document.webkitFullscreenElement)) { try { const r = f.call(document); r && r.catch && r.catch(() => {}); } catch (e) {} } };
G.FZ_FULL = fullOn;
G.FZ_SALIR = leave;
G.FZ_VISTA_MAPA = (bi) => G.FZ_BOARDS[bi]?.map || `img/fiesta/maps/${bi}.webp`;
// partida guardada (guardado.js): solo datos simples de cada jugador; los sellos de casilla se vuelven a poner después
const fzPlain = (k, v) => (typeof v === 'function' || (v && typeof v === 'object' && (v.isObject3D || v.isTexture || v.isMaterial || v.nodeType))) ? undefined : v;
const fzSnap = (s, x) => ({ bi: s.bi, rounds: s.rounds, round: x?.siguiente ?? s.round, ph: (x && x.ph) || 'r', i: (x && x.i) || 0, pl: s.pl.map(p => { const o = JSON.parse(JSON.stringify(Object.assign({}, p, { obj: null, book: null, dev: null }), fzPlain)); delete o.obj; delete o.book; delete o.dev; return o; }),
  ligero:s.st?.ahorro||undefined,
  album:s.album && JSON.parse(JSON.stringify(s.album)),
  premiosFin: x?.ph === 'podio' ? s.premiosFin : undefined,
  equipos: s.tbag && G.FZ_EQ?.rotacion?.(s),
  bag: s.bag || null, lastMini: s.lastMini || null, fin5: s.fin5 || null, rev: s.giroActual==null?!!s.rev:!s.rev, marks: Object.fromEntries(Object.entries(s.marks || {}).map(([at, m]) => [at, m.i])), ord: s.ord || null, mec: G.FZ_MECA && G.FZ_MECA.snap ? G.FZ_MECA.snap(s) : null });
const fzRestore = (r) => { S.round = r.round; S.bag = r.bag; S.lastMini = r.lastMini; S.fin5 = r.fin5 ? { red: true, cheap: true } : null; S.rev = r.rev; S.marks0 = r.marks || null; S.res = r; S.ord = Array.isArray(r.ord) ? r.ord : null; if (r.mec) { S.mec = r.mec; G.FZ_MECA && G.FZ_MECA.refresh(S); }
  if (r.equipos && G.FZ_EQ?.rotacion)
    Object.assign(S, G.FZ_EQ.rotacion({...r.equipos, pl:S.pl, round:r.round}));
  if (r.album) S.album=r.album;
  S.pl.forEach((p, i) => { const q = r.pl[i]; if (q && S.nodes[q.pos]) p.pos = q.pos; }); };
G.FZ_RESUME = (r, rec) => { const pl = r.pl.map(p => Object.assign({}, p)); return open(pl, r.rounds, r.bi, null, r, rec); };
G.FZ_SNAP = (x) => S && fzSnap(S, x);
const open = async (players, rounds, bi = 0, test = null, res = null, rec = null) => { fullOn();
  document.querySelectorAll('.ar-ov').forEach(o => o.remove()); document.body.classList.add('pz-on');
  const ov = document.createElement('div'); ov.id = 'fzov'; ov.className = 'fz';
  ov.innerHTML = `<div class="fz-stage" id="fzst"></div><div class="fz-top"><button class="pz-x" id="fzx" aria-label="Salir">×</button><b id="fzround"></b><span class="fz-tr"><button class="pz-x" id="fzlk" title="Gráficas consola">${hudIcon('spark')}</button> <button class="pz-x" id="fzm" aria-label="Música">${hudIcon('music')}</button></span></div><button class="fz-rc" id="fzrc" hidden>Centrar</button><div class="fz-hud" id="fzhud"></div>`;
  document.body.appendChild(ov); wipe(null, '🎉');
  let st; try { st = new Stage($('#fzst'), !!res?.ligero || (!!rec && !!K.partidas?.interrumpida?.(rec) && localStorage.kFzMargen !== '0')); } catch (e) { ov.remove(); document.body.classList.remove('pz-on'); K.toast('Este aparato no puede mostrar 3D'); return; }
  S = { st, bi, pl: players.map((p, i) => Object.assign({ pos: 0, f: 10, lan: 0, items: [], hist: [], sx: { mini1: 0, miniL: 0, miniF: 0, steps: 0, bad: 0, blue: 0, evt: 0, spent: 0, items: 0, short: 0, lost: 0, shrine: 0 } }, p)), rounds, round: 1, cur: 0, seed: ri(10), test }; S.board = st.s; st.calm = () => S && S.st === st && st.s === S.board && !G.FZ_CURM && !st.render2; buildBoard(st, S); try { const c0 = S.pts.reduce((a, v) => a.add(v), new (T().Vector3)()).divideScalar(S.pts.length || 1); st.look(c0, 34, 26); st.camP.copy(st.camT); st.camAt.copy(c0); } catch (e) { } /* mientras cargan los personajes, la cámara mira el mapa desde arriba (antes se iba al centro y atravesaba techos y personajes) */ try { monkSpot(S); } catch (e) { console.warn('monkSpot', e); } monkUp(); G.FZ_PULIDO && G.FZ_PULIDO(st, S); G.FZ_REACT && G.FZ_REACT(st, S, G.FZ_BOARDS[S.bi]); try { G.FZ_MARCAS && G.FZ_MARCAS(st, S); } catch (e) { console.warn('marcas', e); } G.FZ_MECA && G.FZ_MECA.setup(st, S); try { G.FZ_HOJU && G.FZ_HOJU.setup(st, S); } catch (e) { console.warn('hoju', e); } try { S.lobby = !test && G.FZ_SALIDA ? G.FZ_SALIDA.build(st, S, S.pl.map((p, i) => COLS[i])) : null; } catch (e) { console.warn('salida', e); S.lobby = null; } try { G.FZ_CESPED && G.FZ_CESPED(st, S); } catch (e) { console.warn('cesped', e); } if (G.FZ_LOOK) { G.FZ_LOOK.attach(st); st.s.userData.look = 1; } S.pl.forEach(p => p.pos = S.startAt); if (res) fzRestore(res); S.pl.forEach(p => { p.out = S.lobby && (res ? p.out && p.pos === S.startAt : 1) ? 1 : 0; });
  K.partidas?.inicio?.('fz', S, rec);
  G.FZ_MANDO?.comenzar?.(S,!!res||!!rec);
  for (const [i, p] of S.pl.entries()) {
    p.obj = await makeMon(p.c, 1.4);
    const ficha = p.obj.userData;
    if (ficha.act) {
      ficha.viajeCalmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
      ficha.viaje = G.FZ_ANIM?.viaje?.(ficha.pj);
    }
    p.obj.rotation.y = 0; st.s.add(p.obj); st.lk?.track(p.obj);
    // El lote de apoyos comparte los cuatro distintivos entre jugadores.
    // Conservar el aro sencillo si se carga el tablero sin fiesta-look.js.
    if (st.lk?.distintivos) continue;
    const ring = new (T().Mesh)(new (T().RingGeometry)(.45, .6, 32), new (T().MeshBasicMaterial)({ color: COLS[i], transparent: true, opacity: .9 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .04; p.obj.add(ring);
  }
  if (res) G.FZ_FERIA?.restaurar?.(S);
  if (res) G.FZ_CUENTOS?.restaurar(S);
  if (res && G.FZ_BOARDS[S.bi]?.id==='kinkakuji') {
    // Las partidas anteriores al lago podían retomarse a mitad de ronda.
    if(res.ph!=='r'&&!S.mec?.lago&&S.mec?.azules!==3)G.FZ_PASAJES?.nadar?.(S);
    try{G.FZ_LAGO?.restaurar?.(S);}catch(e){console.warn('Restaurar el lago',e);}
  }
  if (res && res.ph!=='podio') G.FZ_COLOR?.restaurar(S);
  if (res && S.marks0) { for (const [at, i] of Object.entries(S.marks0)) { try { if (S.tiles[at] && S.pl[i]) await putSeal(+i, +at); } catch (e) { console.warn('sello', e); } } S.marks0 = null; }
  $('#fzx').onclick = () => {
    if (G.FZ_MANDO?.salir?.()) return;
    const guardada = K.partidas?.estado?.('fz', S)?.tipo === 'listo';
    if (window.confirm(guardada ? '¿Salir de la Fiesta? Volverás al último punto guardado.' : '¿Salir de la Fiesta? Podrías perder el último avance.')) leave();
  };
  st.orbOn = true; st.onOrbit = () => { $('#fzrc').hidden = false; }; $('#fzrc').onclick = () => { st.orb = { yaw: 0, zoom: 1, tilt: 1 }; if (st._last) st.look(...st._last); $('#fzrc').hidden = true; };
  { const b = $('#fzlk'), L = G.FZ_LOOK; if (!L) b.remove(); else { const up = () => { b.style.opacity = L.on ? 1 : .45; }; up(); b.onclick = () => { L.set(!L.on); up(); K.toast && K.toast(L.on ? '✨ Gráficas consola: encendidas' : 'Gráficas normales'); }; } }
  const musicButton = $('#fzm');
  musicButton.onclick = () => {
    if (music.on) music.stop(); else music.start();
    musicButton.setAttribute('aria-pressed', String(!!music.on));
  };
  if (G._fzShot) { st.orbOn = false; ov.querySelectorAll('.fz-top,.fz-hud,.fz-rc').forEach(e => e.style.display = 'none'); const c = S.pts.reduce((a, v) => a.add(v), new (T().Vector3)()).divideScalar(S.pts.length); st.look(c, G._fzShot.d || 30, G._fzShot.h || 24); return; }
  if (K.VOZ) S.pl.forEach(p => p.c && p.c.pj && K.VOZ.pre(p.c.pj)); /* voces de cada personaje listas antes de que hablen */
  G.FZ_OIDO?.paisaje?.(S, music);
  music.start(); musicButton.setAttribute('aria-pressed', String(!!music.on)); (test ? testPlay() : play()).catch(e => { console.error(e); });
};

// ---------- menú: elegir jugadores y criaturas ----------
// Menú de inicio tipo videojuego: 1) selección de personaje en 3D, 2) selección de mapa
const SIG = { kitsune: ['cheer', '🔥'], komaa: ['wave', '🛡️'], komaun: ['cheer', '🛡️'], kappa: ['wave', '💧'], tengu: ['jump', '🪶'], raijin: ['cheer', '⚡'], neko: ['wave', '🐾'], ryu: ['jump', '🌊'], grulla: ['wave', '🌸'], fenix: ['jump', '🔥'], kodama: ['wave', '🍃'], buda: ['cheer', '✨'], monje: ['bow', '✨'], hakuryu: ['cheer', '✨'], inoshishi: ['jump', '🐗'], samurai: ['bow', '⚔️'], geisha: ['bow', '🌸'] };
// Mario 2026-12-19: «se demora mucho al cargar los personajes» en la selección. Cada toque volvía a armar el personaje
// desde cero (leer el GLB, re-armar el esqueleto, cara, animaciones: medio segundo a segundo y medio con la pantalla congelada).
// Ahora el personaje ya armado se guarda (los 8 últimos) y al volver a tocarlo sale al instante; los modelos se bajan por adelantado.
let csCiclo=0;
const CS_MEM = new Map(), CS_PEND = new Map(); G.FZ_CS_MEM = CS_MEM; const csH = (k) => (G.FZ_SEL && G.FZ_SEL.stage ? 1.74 : 1.6) * (k === 'hakuryu' ? .6 : 1); // Hakuryū mide casi 3 veces su alto: más chico para que quepa entero sobre el pedestal
// El Tanuki de la vitrina usa las mismas articulaciones del anfitrión,
// sin botella ni farol. Si falta el módulo se conserva el modelo normal.
const csModel = async (c, h) => {
  if (c.pj === 'tanuki' && G.FZ_TKRIG?.on && localStorage.kFzFirmas !== '0' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const tk = await tanukiStatic(h * 1.05, true).catch(() => null);
    if (tk) { tk.userData.pc = c; if(c.traje)G.FZ_ROPERO?.vestir(tk,c.traje); return tk; }
  }
  return makeMon(c, h);
};
const csBuild = (c) => { const k = c && c.pj; if (!k) return makeMon(c, csH()); const ck = k + '|' + csH(k) + '|' + (c.traje||0); const m = CS_MEM.get(ck); if (m) { CS_MEM.delete(ck); CS_MEM.set(ck, m); return Promise.resolve(m); }
  if (CS_PEND.has(ck)) return CS_PEND.get(ck); const ciclo=csCiclo; const pr = csModel(c, csH(k)).then(m => { if(ciclo!==csCiclo)return null; CS_PEND.delete(ck); if (m) { CS_MEM.set(ck, m); if (CS_MEM.size > (movilFiesta()?4:8)) CS_MEM.delete(CS_MEM.keys().next().value); } return m; }, () => { if(ciclo===csCiclo) CS_PEND.delete(ck); return null; }); CS_PEND.set(ck, pr); return pr; };
// baja los modelos uno por uno y, si nadie está tocando la pantalla, deja armados los primeros (sin trabar los toques)
const csPrefetch = (ov, ks) => { let i = 0, last = performance.now(); ov.addEventListener('pointerdown', () => { last = performance.now(); }, true);
  // Calentar solo los seis retratos que se van a armar. La selección
  // manual tiene prioridad y aprovecha la misma solicitud si está en curso.
  const nx = () => {
    if(!ov.isConnected || navigator.connection?.saveData) return;
    if(document.hidden || CS_PEND.size || performance.now()-last<550) return setTimeout(nx,380);
    if(i>=Math.min(ks.length,6)) return warm();
    pjLoad(ks[i++]).then(()=>setTimeout(nx,90));
  };
  let w = 0; const warm = () => { if (!ov.isConnected || !ov.querySelector('.fz-cs3d') || w >= Math.min(movilFiesta()?2:6, ks.length)) return; if (document.hidden || performance.now() - last < 1800 || CS_PEND.size) return setTimeout(warm, 700); const k = ks[w++]; csBuild({ pj: k, nick: PJ[k] }).then((m) => { const h = ov.querySelector('.fz-cs3d'); if (m && h && h._sel && h._sel.pre) h._sel.pre(m); setTimeout(warm, 500); }); };
  setTimeout(nx, 400); };
const csStage = (host) => {
  const TH = T(); if (!TH) return null; const r = new TH.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  if (TH.ACESFilmicToneMapping) { r.toneMapping = TH.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; } r.domElement.className = 'fz-cs-cv'; host.appendChild(r.domElement);
  const s = new TH.Scene(), cam = new TH.PerspectiveCamera(32, 1, .1, 60); cam.position.set(0, 1.15, 4.3); cam.lookAt(0, .82, 0);
  s.add(new TH.HemisphereLight(0xfff4e6, 0x6a5a8a, 1.25)); const d = new TH.DirectionalLight(0xffffff, 1.7); d.position.set(2.5, 5, 4); s.add(d); const rim = new TH.DirectionalLight(0xffc0e0, 1.1); rim.position.set(-3, 2.5, -3); s.add(rim);
  // Mario (2026-12-18): pedestal de festival, haz de luz, dado de oro del Azar y personaje más grande (fiesta-sel.js)
  const PX = G.FZ_SEL && G.FZ_SEL.stage ? G.FZ_SEL.stage(TH, s, cam, host) : null;
  const panel = host.closest('.fz-cs');
  const retrato = !!PX && localStorage.kFzRetrato !== '0';
  if (panel) panel.classList.toggle('fz-plano', retrato);
  if (retrato) {
    d.position.set(-3.2, 4.8, 4.1); d.color.set(0xfff2dc); d.intensity = 1.55;
    rim.position.set(3.4, 3.2, -2.7); rim.color.set(0xffe2c9);
  }
  const disc = new TH.Mesh(new TH.CylinderGeometry(1.15, 1.25, .16, 48), new TH.MeshStandardMaterial({ color: 0xfff0dc, roughness: .5 })); disc.position.y = -.08; if (!PX) s.add(disc);
  const ring = new TH.Mesh(new TH.TorusGeometry(1.2, .05, 10, 64), new TH.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xff4d6d, emissiveIntensity: .5 })); ring.rotation.x = Math.PI / 2; if (!PX) s.add(ring);
  // La mano de algunos modelos comparte vértices con la cadera. En primer
  // plano, mantener su respiración y hacer el gesto con la mirada y el porte.
  const root = new TH.Group(), pose = new TH.Group(); s.add(root); root.add(pose);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, t0 = performance.now(), prev = t0, dead = false;
  let holaAt = 0, start = 0, greetAt = 0, style = '', yaw = 0, tilt = 0, lift = 0, turn = 0;
  const visits = new Map();
  let firma = null, entrada = 0, victoria = null, cancelar = null;
  const suave = t => { t = Math.max(0, Math.min(1, t)); return t*t*(3-2*t); };
  // En la selección no hay un Stage de tablero que prepare la luz de contorno.
  // La iluminación del retrato no debe cambiar la de una partida en pausa.
  const usados = new Set(), preparados = new WeakSet();
  const recoger = (m, recursos) => {
    resOf(m, recursos);
    m.traverse(o => { if (o.skeleton?.boneTexture) recursos.add(o.skeleton); });
  };
  const recordar = m => {
    usados.delete(m);
    usados.add(m);
    if (usados.size <= (movilFiesta() ? 4 : 8)) return;
    // Cambiar muchas veces de retrato no debe retener todo el reparto.
    const viejo = [...usados].find(x => x !== cur && x !== m);
    usados.delete(viejo);
    preparados.delete(viejo);
    const retirar = new Set(), mantener = resOf(s, new Set());
    recoger(viejo, retirar);
    for (const otro of usados) recoger(otro, mantener);
    for (const o of retirar) if (!mantener.has(o)) o.dispose?.();
  };
  const render = () => r.render(s, cam);
  const dibujar = () => {
    const L = G.FZ_LOOK;
    if (!retrato || !L) return render();
    if (L.retrato) return L.retrato(render);
    if (!L.rim) return render();
    const antes = L.rim.value;
    try { L.rim.value = L.on ? 1 : 0; render(); } finally { L.rim.value = antes; }
  };
  const greet = (n, confirm) => {
    greetAt = 0;
    if (!cur) return;
    const u = cur.userData;
    // Mario 2026-12-29: al ir eligiendo, la voz «hablaba como loro». Al pasar por un personaje solo murmura algo corto
    // (y como mucho una vez cada 1.8 s entre todos); «Good choice!» / «¡Buena elección!» solo al confirmarlo.
    if (K.VOZ && u.pj) { const ahora = performance.now();
      if (confirm) { callarRelato(); K.VOZ.say(u.pj, 'elige', { cut: true }); }
      else if (ahora - holaAt > 1800) { holaAt = ahora; const m = cur; K.VOZ.say(u.pj, 'visita', { cut: true, vigente: () => cur === m }); } }
    if (confirm && retrato && !reduce) victoria = performance.now();
    firma = PX?.firma ? performance.now() : null;
    if (firma != null && (u.pj === 'neko' || u.pj === 'inoshishi') && !confirm) {
      u.acentoSel ||= G.FZ_SEL.acento?.(TH, cur);
      u.inicioSel = firma;
    }
    if (firma != null && u.pj === 'tanuki' && u.rig && !confirm) {
      u.rig.act('barriga'); return;
    }
    if (!u.saludo || u.flyer || ['tanuki','zumian','samurai'].includes(u.pj)) {
      act(cur, n, 3); return;
    }
    u.saludo(confirm);
    if (confirm && K.VOZ) K.VOZ.act(u.pj, n, cur);
    start = performance.now();
    if (confirm) style = 'win';
    else {
      const count = visits.get(u.pj) || 0;
      visits.set(u.pj, count + 1);
      style = [n, 'curious', 'nod'][count % 3];
    }
  };
  const clearModel = () => {
    greetAt = 0; style = ''; firma = victoria = null;
    if (retrato && lw) encuadrar(zoomBase, .74);
    if (cur) {
      cur.userData.acentoSel?.undo();
      delete cur.userData.escaparate;
      delete cur.userData.acentoSel; delete cur.userData.inicioSel;
      cur.userData.gaze = 0;
      if (cur.userData.flyer) { cur.userData.hold = cur.userData.pedestal = false; cur.position.set(0,0,0); pose.scale.setScalar(1); }
      pose.remove(cur); cur = null;
    }
    pose.rotation.set(0,0,0); pose.position.y = yaw = tilt = lift = turn = 0;
  };
  const pulse = (age, delay, duration) => {
    const f = (age - delay) / duration;
    return f > 0 && f < 1 && !reduce ? Math.sin(Math.PI * f) ** 2 : 0;
  };
  const present = (now, dt) => {
    const u = cur.userData;
    const age = (now - start) / 1000;
    const bow = style === 'bow', jump = style === 'jump', win = style === 'win';
    const nod = pulse(age, 0, bow ? 1.35 : .72), echo = pulse(age, .64, .55);
    const weight = 1 - Math.exp(-dt * 19);
    const final = victoria == null ? -1 : (now - victoria) / 1000;
    const toma = pulse(final, 0, .235), impulso = pulse(final, .12, .36);
    const sonrisa = suave((final-.11)/.28) * (1-suave((final-.61)/.48));
    const target = style === 'curious' ? -.21 * pulse(age, 0, 1.1) : style === 'wave' ? .19 * nod - .11 * echo
      : style === 'cheer' ? -.14 * nod : win ? .095 * echo : 0;
    turn += (target - turn) * weight;
    // La anticipación gira el soporte rígido. No escalar dedos, pies ni huesos.
    const festejo = final >= 0 && !u.flyer;
    const giro = festejo ? .058*toma - .032*impulso + .016*pulse(final,.41,.24)
      : bow ? .09*nod : jump || win ? .04*nod : 0;
    const salto = festejo ? .093*impulso : (jump || win) ? pulse(age,.28,.55)*(jump ? .14 : .085) : 0;
    tilt += (giro - tilt) * weight;
    lift += (salto - lift) * weight;
    if (style) u.gaze = style === 'curious' ? .22 * echo : style === 'nod' ? -.23 * nod - .13 * echo : bow ? -.34 * nod : jump || win ? .25 * echo - .09 * nod : -.15 * nod + .09 * echo;
    if (firma != null && !win) {
      const t = (now - firma) / 1000;
      const lento = pulse(t, .04, 1.26);
      if (u.pj === 'neko') u.gaze = -.30*lento + .1*echo;
      if (u.pj === 'kitsune') u.gaze = -.17*nod + .21*echo;
      if (u.pj === 'inoshishi') u.gaze = .14*pulse(t, 0, .36) - .15*pulse(t, .24, .6);
      if (u.pj === 'samurai') u.gaze = -.30*lento;
    }
    const auto = !reduce && drag == null && Math.abs(vel) < .002;
    yaw += ((auto ? Math.sin((now - t0) * .0006) * .28 : 0) - yaw) * (1 - Math.exp(-dt * 7));
    pose.rotation.set(tilt, yaw + turn, 0, 'YXZ');
    pose.position.y = lift;
    if (retrato) {
      // Reservar aire para las orejas y las alas. Mover el punto de mira
      // acompaña el salto sin hacer que el pedestal suba y baje con los pies.
      const llegada = reduce ? 1 : suave((now - entrada) / 390);
      const vuelo = u.pedestal;
      const abrir = 1 - .066*(1-llegada) - .022*toma + (vuelo ? .03 : .055)*sonrisa;
      const altura = (vuelo ? .888 : .851) + .53*lift + .052*sonrisa;
      encuadrar(zoomBase * abrir * (vuelo ? 1.055 : 1), altura);
    }
    if (u.pedestal) {
      // El perfil es más largo que la vista frontal. Reservar el espacio
      // antes de que la cola alcance el borde, incluso al girar muy rápido.
      const ancho = cam.aspect / (retrato ? zoomBase*1.08 : cam.zoom);
      const lateral = Math.abs(Math.sin(root.rotation.y + yaw + turn));
      const escala = Math.min(1, ancho * .65 / (.58 + .42 * lateral * lateral));
      pose.scale.setScalar(escala);
      pose.position.y += .72 * (1 - escala);
    }
    if (greetAt && now >= greetAt) greet(SIG[u.pj]?.[0] || 'cheer', false);
  };
  let zoomBase = 1, mirada = .74;
  const encuadrar = (zoom, altura) => {
    if (Math.abs(cam.zoom - zoom) > .0001) { cam.zoom = zoom; cam.updateProjectionMatrix(); }
    if (Math.abs(mirada - altura) > .0001) { mirada = altura; cam.lookAt(0, altura, 0); }
  };
  let lw = 0, lh = 0; const size = () => { const w = host.clientWidth || 300, h = host.clientHeight || 300; if (w === lw && h === lh) return; lw = w; lh = h; r.setSize(w, h, false); cam.aspect = w / h;
    // Dejar aire bajo la indicación de giro y a los lados del pedestal.
    const pista = host.closest('.fz-cs') ? Math.min(.22, 38 / h) : 0;
    zoomBase = retrato ? Math.min(h < 224 ? .89 : .944, cam.aspect / 1.02) : Math.min(1 - pista, cam.aspect / .86);
    cam.zoom = zoomBase;
    cam.updateProjectionMatrix();
  };
  const loop = () => {
    if (dead) return;
    requestAnimationFrame(loop); size();
    const now = performance.now(), dt = Math.min(.05, (now - prev) / 1000), t = (now - t0) / 1000;
    prev = now; tickU(dt);
    if (cur) present(now, dt);
    if (PX?.firma) PX.firma(cur, firma == null ? 0 : (now - firma) / 1000);
    disc.rotation.y = t * .2; PX && PX.tick(t, cur); dibujar();
  };
  let uy = 0, drag = null, vel = 0; const el = host; el.addEventListener('pointerdown', e => { drag = e.clientX; vel = 0; try { el.setPointerCapture(e.pointerId); } catch (_) { } });
  el.addEventListener('pointermove', e => { if (drag == null) return; const d = (e.clientX - drag) * .012; drag = e.clientX; uy += d; vel = d; });
  const up = () => { drag = null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  root.onBeforeRender = () => {};
  // Mario: con R1 y R2 del control se gira el personaje (R1 a la derecha, R2 a la izquierda; L1/L2 igual al revés y palanca derecha también)
  const padTurn = () => { if (!navigator.getGamepads) return 0; let d = 0; for (const gp of navigator.getGamepads()) { if (!gp) continue; const B = gp.buttons, on = (i) => B[i] && (B[i].pressed || B[i].value > .3); if (on(5) || on(6)) d += 1; if (on(7) || on(4)) d -= 1; const ax = gp.axes[2] || 0; if (Math.abs(ax) > .3) d += ax; } return Math.max(-1, Math.min(1, d)); };
  let pt0 = 0; const tickU = dt => { const pt = drag == null ? (G.GP_SEL_TURN ? G.GP_SEL_TURN() : padTurn()) : 0; if (pt) vel += (pt * .055 - vel) * (1 - Math.pow(.75, dt * 60)); else if (pt0) vel *= .3; pt0 = pt; if (drag == null) { uy += vel * dt * 60; vel *= pt ? 1 : Math.pow(.94, dt * 60); } root.rotation.y = uy; };
  loop(); G._fzCsCur = () => cur; // pruebas: el personaje que se ve en la selección
  const api = { color: (c) => { ring.material.color.set(c); ring.material.emissive.set(c); PX && PX.color(c); },
    dice: (on) => { PX && PX.dice(on); if (on) { root.userData.want = null; clearModel(); } },
    roll: async (c, boom) => { if (PX) { root.userData.want = {}; clearModel(); await PX.roll(); } if (dead) return; boom && boom(); return api.show(c); },
    burst: () => PX && PX.burst(),
    pre: (m) => { if (dead || !m || preparados.has(m)) return; try { m.updateMatrixWorld(true); r.compile(m, cam, s); preparados.add(m); recordar(m); } catch (e) { } }, // compila sus sombreadores antes de tocarlo
    show: async (c) => { const my = {}; root.userData.want = my; const m = await csBuild(c); if (root.userData.want !== my || dead || !m) return; clearModel(); PX && PX.dice(false); recordar(m); cur = m; pose.add(m);
      entrada = performance.now();
      m.userData.escaparate = true;
      if (retrato) {
        if (!m.userData.lookDressed && m.userData.pj) G.FZ_LOOK?.dress?.(m, false);
        // No heredar la espalda de la figura anterior. Hakuryū abre a
        // tres cuartos para leer cabeza, bigotes y cola en el primer plano.
        if (drag == null && !pt0) {
          root.rotation.y = uy = m.userData.flyer ? .84 : .135;
          vel = 0;
        }
      }
      if (m.userData.flyer) {
        // Centrar el vuelo en el pedestal, también cuando se gira con el mando.
        m.userData.cap = 1;
        m.userData.hold = m.userData.pedestal = true;
        m.position.set(0,.22,-.02);
        m.userData.snap(1 / 60);
      }
      if (K.VOZ && c && c.pj) K.VOZ.pre(c.pj); // tomas listas para que el saludo suene a tiempo
      greetAt = performance.now() + 300; return m; },
    act: n => n === 'cheer' ? greet(n, true) : cur && act(cur, n, 3),
    // La cortinilla antes tapaba el gesto en su primer cuadro. Bloquear sólo
    // la doble confirmación y otros cambios de ficha durante el remate.
    rematar: (seguir) => {
      if (!retrato || reduce || !panel || !cur || !cur.userData.pj) return seguir();
      if (cancelar || dead) return;
      const bloquear = e => { if (!e.target.closest('#bk')) e.stopImmediatePropagation(); };
      const timer = setTimeout(() => {
        cancelar();
        if (!dead && host.isConnected && host._sel === api) seguir();
      }, 465);
      panel.addEventListener('click', bloquear, true);
      cancelar = () => { clearTimeout(timer); panel.removeEventListener('click', bloquear, true); cancelar = null; };
    },
    dispose: () => {
      if (dead) return;
      dead = true; cancelar?.(); clearModel();
      // Los oyentes de Three en cada textura y hueso mantienen vivo el
      // contexto de la vitrina incluso al cambiar de jugador. Dar de baja
      // también las fichas ya retiradas de la escena y las precompiladas.
      const recursos = resOf(s,new Set());
      for(const m of usados) recoger(m,recursos);
      usados.clear();
      for(const o of recursos) try { o.dispose?.(); } catch (_) {}
      try { PX && PX.dispose(); } catch (e) {} try { r.dispose(); r.forceContextLoss && r.forceContextLoss(); } catch (e) {} r.domElement.remove(); if (host._sel === api) host._sel = null; } };
  host._sel = api; return api;
};
G.FZ_CS = csStage; // vitrina.js: ver un personaje en 3D
const burstFx = (host, em) => { if (host && host._sel && G.FZ_SEL) return host._sel.burst(); for (let k = 0; k < 16; k++) { const e = document.createElement('i'); e.className = 'fz-bfx'; e.textContent = em; const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 90; e.style.setProperty('--dx', Math.cos(a) * d + 'px'); e.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px'); e.style.animationDelay = (Math.random() * .15) + 's'; host.appendChild(e); setTimeout(() => e.remove(), 1400); } };
G.fiestaMenu = (P) => {
  const has = K.order().some(id => { const Q = K.state.profiles[id]; return Q && Object.keys((Q.arena || {}).coll || {}).length; });
  document.querySelectorAll('.ar-ov').forEach(o => o.remove());
  const o = ovl(`<div class="modal center fz-start"><h2>🎉 Fiesta Kotodama</h2><p class="muted">¿Cómo van a jugar?</p>
    <div class="k-modes"><button class="k-mode" id="fzs1" ${has ? '' : 'disabled'}><i>📱</i><b>Un solo aparato</b><small>Todos juntos en este iPad, pasando turnos</small></button>
    <button class="k-mode" id="fzs2"><i>📡</i><b>Cada quien en su aparato</b><small>Una pantalla grande y cada uno juega desde su iPhone o iPad</small></button></div>
    <div id="fzs2b" hidden><div class="k-modes"><button class="k-mode" id="fzsh" ${has ? '' : 'disabled'}><i>📺</i><b>Crear sala</b><small>Este aparato será la pantalla grande</small></button>
      <button class="k-mode" id="fzsj"><i>🎮</i><b>Unirme con código</b><small>Este aparato será mi control</small></button></div>
      <ol class="fz-steps"><li>En el iPad que se ve mejor toca <b>Crear sala</b>: sale un código de 4 letras.</li><li>Cada quien abre en su aparato <b>Juegos de mesa › Fiesta › Cada quien en su aparato › Unirme</b> y escribe el código.</li><li>Cada quien elige su personaje <b>en su propio aparato</b> y toca «¡Listo!».</li><li>La pantalla grande elige el tablero y ¡a jugar! 🎲</li></ol></div>
    ${has ? '' : '<p class="small muted">En este aparato todavía no hay criaturas, pero sí puedes unirte a la fiesta de otro aparato.</p>'}
    <button class="btn wide ghost fz-testb" id="fzst" ${has ? '' : 'disabled'}>Minijuegos <small>Elige y juega sin tablero</small></button>
    <button class="btn wide ghost" id="fzsx">← Volver</button></div>`, 'dark');
  G.FZ_DESBLOQUEOS?.boton(o,P);
  $('#fzst', o).onclick = () => { o.remove(); G.fiestaTest(P); };
  $('#fzs1', o).onclick = () => { o.remove(); fiestaMain(P); };
  $('#fzs2', o).onclick = () => { $('#fzs2', o).classList.add('on'); $('#fzs1', o).classList.remove('on'); $('#fzs2b', o).hidden = false; };
  $('#fzsh', o).onclick = () => { o.remove(); fiestaMain(P, 'host'); };
  $('#fzsj', o).onclick = () => { o.remove(); G.FZ_NET && G.FZ_NET.joinBox(P); };
  // «Volver» con «Cada quien en su aparato» abierto: primero cierra esas opciones (paso anterior), luego sale
  $('#fzsx', o).onclick = () => { const sub = $('#fzs2b', o); if (sub && !sub.hidden) { sub.hidden = true; $('#fzs2', o).classList.remove('on'); return; } o.remove(); G.menu && G.menu(P); };
};
G.fiestaJugar = (P) => fiestaMain(P); // entrada directa de la edición Fiesta Japón (fiesta-japon.js)
const fiestaMain = async (P, how, test = null) => {
  const A = AR(), profs = K.order().map(id => K.state.profiles[id]).filter(Q => Q && Q.arena && Object.keys((Q.arena || {}).coll || {}).length);
  if (!profs.length) { if (G.FZ_NET) return G.FZ_NET.joinBox(P); K.toast('Primero consigue una criatura en la Arena'); return; }
  const pool = []; profs.forEach(Q => Object.values(Q.arena.coll).forEach(c => pool.push(c)));
  const LV0 = (() => { try { return JSON.parse(localStorage.kFzLv || '[]'); } catch (_) { return []; } })(), lvAt = (i) => LV0[i] ?? 1, saveLv = () => { try { localStorage.kFzLv = JSON.stringify(slots.map((s, i) => s.lvl ?? lvAt(i))); } catch (_) {} };
  const slots = [{ kind: 'human', pid: P.id }, { kind: 'cpu', lvl: lvAt(1) }, { kind: 'cpu', lvl: lvAt(2) }, { kind: 'cpu', lvl: lvAt(3) }]; (G.FZ_PLAZAS?.(P) || []).forEach((pid, i) => { if (pid && K.state.profiles[pid]) slots[i] = { kind: 'human', pid }; }); let rounds = 10; const chosen = {}, ready = {}; const F0 = K.fichas ? K.fichas(P) : {}; let bi = G.FZ_BYRANK ? G.FZ_BYRANK(Math.min(F0.cleared || 0, G.FZ_BOARDS.length - 1)) : Math.min(F0.cleared || 0, G.FZ_BOARDS.length - 1);
  const F = K.fichas ? K.fichas(P) : { f: 0 };
  const defPj = (Q) => { const taken = slots.filter(s => s.kind === 'human' && s.pid !== Q.id).map(s => chosen[s.pid]); const own = Object.keys(PJ_OWNER).find(k => PJ_OWNER[k] === Q.id && PJ[k] && !taken.includes('pj:' + k)); const k = own || PJ_READY.find(k => !taken.includes('pj:' + k) && !resv(k, Q.id)) || 'kitsune'; return 'pj:' + k; };
  const resv = (k, pid) => { const o = PJ_OWNER[k]; return !!o && o !== pid && slots.some(s => s.kind === 'human' && s.pid === o) && !(ready[o] && chosen[o] !== 'pj:' + k); }; // apartado para su dueño
  const myC = (Q) => { const u = chosen[Q.id] || (chosen[Q.id] = defPj(Q)); if (String(u).startsWith('pj:')) { const k = u.slice(3); return { pj: k, nick: PJ[k], traje:G.FZ_ROPERO?.equipo(Q,k)||0 }; } return ((Q.arena || {}).coll || {})[u] || { pj: 'kitsune', nick: PJ.kitsune }; };
  const cName = (c) => c.pj ? PJ[c.pj] : (c.nick || A.sp(c.sp).forms[c.f]);
  // personaje secreto nuevo: revelación sorpresa
  const seen = (P.fiesta = P.fiesta || {}).pjSeen = P.fiesta.pjSeen || []; const nw = K.tester(P) ? [] : pjOpen(P).filter(k => PJ_SECRET.some(x => x[0] === k) && !seen.includes(k));
  const rz = {}, isR = (Q) => !!Q && rz[Q.id] !== false; // 🎲 Azar: al abrir nadie tiene personaje (sin voz); se sortea al confirmar
  if (nw.length) { const k = nw[0]; seen.push(k); K.save && K.save(P.id); sfx.fan(); const o = ovl(`<div class="modal center fz-reveal"><small>¡PERSONAJE SECRETO!</small><div class="fz-rv"><img src="${pjImg(k)}" alt=""></div><h2>${esc(PJ[k])}</h2><p>${esc(P.name)} lo logró: «${esc((PJ_SECRET.find(x => x[0] === k) || [])[2] || '')}». ¡Ya puedes jugar con este personaje!</p><button class="btn wide" id="ok">¡Genial!</button></div>`); await new Promise(r => $('#ok', o).onclick = r); o.remove(); chosen[P.id] = 'pj:' + k; }
  let act0 = 0, tab = 'pj', st3 = null; if (nw.length) rz[P.id] = false;
  const ov = document.createElement('div'); ov.className = 'fz-cs'; document.body.appendChild(ov); document.body.classList.add('pz-on');
  const close = () => { callarRelato(); try { K.hush && K.hush(); } catch (e) {} st3 && st3.dispose(); csCiclo++; CS_PEND.clear(); CS_MEM.clear(); limpiarMapas(); ov.remove(); document.body.classList.remove('pz-on'); }; // al salir se sueltan los personajes guardados (memoria del iPad)
  const humans = () => slots.map((s, i) => [s, i]).filter(([s]) => s.kind === 'human');
  const SI = (n, e) => G.FZ_SEL ? G.FZ_SEL.ico(n) : e;
  const SB = (c) => c && c.pj && G.FZ_SEL && G.FZ_SEL.bust ? G.FZ_SEL.bust(c.pj) : img(c); // busto 3D de cabeza y pecho // íconos dibujados (fiesta-sel.js), sin emojis
  const slotLbl = (s, i) => s.kind === 'human' ? (s.dev ? SI('tel', '📱') + ' ' : '') + esc(K.state.profiles[s.pid].name) : s.kind === 'cpu' ? (G.FZ_SEL ? '' : '🤖 ') + 'Compu' : 'Nadie';
  const say = (k) => { const stt = PJ_STORY[k]; const b = $('.fz-cstory', ov); if (!b) return; if (!stt) { b.innerHTML = ''; b.hidden = true; return; } b.hidden = false; b.innerHTML = `<b>${SI('rollo', '📜')} ${esc(PJ[k])} <span class="jp">${stt[0]}</span></b><p>${esc(stt[1])}</p><button class="fz-say2" title="Escuchar">${SI('voz', '🔊')}</button>`;
    G.FZ_SEL?.lectura?.(b);
    callarRelato(); const bt = $('.fz-say2', b); bt.onclick = () => { if (relatoAud) { callarRelato(); bt.classList.remove('on'); return; } const a = contarRelato(k); if (a) { bt.classList.add('on'); a.addEventListener('fin', () => bt.classList.remove('on')); } }; };
  const pickFx = (c) => { const sg = c.pj && SIG[c.pj]; burstFx($('.fz-cs3d', ov), sg ? sg[1] : '✨'); tone(520, 0, .1, 'sine', .08, 780); tone(780, .08, .18, 'triangle', .07, 1170); tone(1170, .18, .25, 'sine', .05); };
  const opens = (Q) => pjOpen(Q).concat(Object.keys(PJ_OWNER).filter(k => PJ[k] && !pjOpen(Q).includes(k) && (PJ_OWNER[k] === Q.id || !resv(k, Q.id))));
  const takenFor = (Q, u) => { const h = humans().find(([s]) => s.pid !== Q.id && chosen[s.pid] === u); return h ? COLS[h[1]] : null; };
  // sortea un personaje libre (no elegido por otro ni apartado para su dueño)
  const roll = (Q) => { const ks = opens(Q).filter(k => !canPick(Q, 'pj:' + k)); if (ks.length) chosen[Q.id] = 'pj:' + ks[Math.floor(Math.random() * ks.length)]; rz[Q.id] = false; };
  const canPick = (Q, u) => { if (u.startsWith('pj:') && resv(u.slice(3), Q.id)) return `Es el personaje de ${(K.state.profiles[PJ_OWNER[u.slice(3)]] || {}).name || 'otro jugador'}`; if (takenFor(Q, u)) return 'Ese personaje ya lo eligió otro jugador'; return ''; };
  // para los que juegan desde su aparato: eligen su personaje allá
  const net = { P, slots, ready, close,
    refresh: () => { if (st3) charScreen(); G.FZ_NET && G.FZ_NET.sync(); },
    cards: (pid) => { const Q = K.state.profiles[pid]; if (!Q) return null; const c = myC(Q), mine = chosen[Q.id];
      return { mine, ready: !!ready[Q.id], name: cName(c), list: opens(Q).map(k => ({ u: 'pj:' + k, n: PJ[k], img: pjImg(k), no: canPick(Q, 'pj:' + k) ? 1 : 0 }))
        .concat(Object.entries((Q.arena || {}).coll || {}).map(([u, cc]) => ({ u, n: cc.nick || A.sp(cc.sp).forms[cc.f], img: A.img(cc), no: canPick(Q, u) ? 1 : 0 }))) }; },
    pick: (pid, u) => { const Q = K.state.profiles[pid]; if (!Q || !humans().some(([s]) => s.pid === pid)) return 'No estás en la fiesta'; const why = canPick(Q, u); if (why) return why; chosen[pid] = u; rz[pid] = false; ready[pid] = false; net.refresh(); return ''; },
    setReady: (pid, on) => { const Q = K.state.profiles[pid]; if (!Q) return; if (on && isR(Q)) roll(Q); const mu = String(myC(Q) && chosen[pid] || ''); if (on && canPick(Q, mu)) { delete chosen[pid]; net.refresh(); return; } ready[pid] = !!on; net.refresh(); if (on && net.wait && st3 && humans().every(([s]) => ready[s.pid])) { net.wait = false; wipe(() => mapScreen(), '図'); } } };
  const charScreen = () => {
    const [s0] = slots[act0].kind === 'human' ? [slots[act0]] : [humans()[0][0]]; const Q = K.state.profiles[s0.pid]; const c = myC(Q); const col = COLS[act0];
    const open_ = opens(Q), mine = chosen[Q.id];
    const takenBy = (u) => takenFor(Q, u);
    ov.innerHTML = `<div class="fz-cs-top"><button class="fz-cs-x" id="bk">✕</button><h2>Elige tu personaje</h2>${test ? '' : steps3(1)}<button class="fz-cs-chip fz-live-b" id="fzlive">${G.FZ_NET && G.FZ_NET.code() ? SI('vivo', '📡') + ' Sala ' + G.FZ_NET.code() : SI('vivo', '📡') + ' Cada quien con su aparato'}</button><button class="fz-cs-chip" id="xch" ${(F.f || 0) < 10 ? 'disabled' : ''}><i class="fz-coin"></i>${F.f || 0} fichas</button></div>
      <div class="fz-cs-pl">${slots.map((s, i) => { const Qi = s.kind === 'human' ? K.state.profiles[s.pid] : null, ci = Qi ? myC(Qi) : null; return `<div class="fz-cs-sl ${i === act0 ? 'on' : ''} ${s.kind} ${Qi && ready[Qi.id] ? 'ok' : ''}" style="--c:${COLS[i]}" data-sl="${i}"${s.dev ? ' data-dev="1"' : ''}><span class="fz-cs-p">${i + 1}P</span><span class="fz-cs-med">${ci && !isR(Qi) ? `<img src="${SB(ci)}" alt="">` : `<span class="fz-cs-em">${s.kind === 'cpu' ? SI('compu', '🤖') : ci ? SI('dado', '🎲') : ''}</span>`}</span><span class="fz-cs-inf"><button class="fz-cs-who" data-who="${i}">${slotLbl(s, i)} <i class="fz-cs-car"></i></button>${s.kind === 'cpu' ? `<button class="fz-cs-lv l${s.lvl ?? 1}" data-lv="${i}" title="Dificultad de la compu">${G.FZ_SEL ? G.FZ_SEL.lvl(s.lvl ?? 1) : LVL[s.lvl ?? 1].join(' ')}</button>` : ''}</span>${Qi && ready[Qi.id] ? `<em>${SI('ok', '✔')}</em>` : ''}</div>`; }).join('')}</div>
      <div class="fz-cs-main"><div class="fz-cs-left"><div class="fz-cs-tabs"><button data-tab="pj" class="${tab === 'pj' ? 'on' : ''}">${SI('torii', '⛩️')} Personajes</button><button data-tab="cr" class="${tab === 'cr' ? 'on' : ''}">${SI('pata', '🐾')} Tus criaturas</button></div>
        <div class="fz-cards">${tab === 'pj' ? `<button class="fz-card azar ${isR(Q) ? 'on' : ''}" data-az="1" style="--c:${col};--pn:'${act0 + 1}P'"><span class="fz-q">${G.FZ_SEL ? G.FZ_SEL.cube() : window.KCINE ? `<i class="kc-bi">${window.KCINE.emb('tablero')}</i>` : '🎲'}</span><small>Azar</small></button>` + open_.map(k => { const u = 'pj:' + k, tb = takenBy(u), rv = resv(k, Q.id) && !tb; return `<button class="fz-card ${G.FZ_SEL ? 'pjb' : ''} ${rv ? 'resv' : ''} ${mine === u && !isR(Q) ? 'on' : ''} ${PJ_SECRET.some(x => x[0] === k) ? 'sec' : ''}" data-u="${u}" style="--c:${col};--pn:'${act0 + 1}P'${tb ? `;--t:${tb}` : ''}">${tb ? '<span class="fz-tk"></span>' : ''}${rv ? `<span class="fz-own">${SI('candado', '🔒')} ${esc((K.state.profiles[PJ_OWNER[k]] || {}).name || '')}</span>` : ''}<img src="${G.FZ_SEL ? G.FZ_SEL.bust(k) : pjImg(k)}" alt="" loading="lazy"><small>${esc(PJ[k])}</small></button>`; }).join('') + PJ_SECRET.filter(x => !open_.includes(x[0]) && x[2]).map(x => `<button class="fz-card lock" disabled><span class="fz-q">?</span>${G.FZ_SEL ? `<span class="fz-lk">${SI('candado', '')}</span>` : ''}<small>${esc(x[2])}</small></button>`).join('')
          : Object.entries((Q.arena || {}).coll || {}).map(([u, cc]) => `<button class="fz-card ${mine === u ? 'on' : ''}" data-u="${u}" style="--c:${col}"><img src="${A.img(cc)}" alt="" loading="lazy"><small>${esc(cc.nick || A.sp(cc.sp).forms[cc.f])}</small></button>`).join('')}</div></div>
        <div class="fz-cs-right"><div class="fz-cs3d"></div><div class="fz-name" style="--c:${col}"><span>${act0 + 1}P · ${esc(Q.name)}</span><b>${isR(Q) ? `${G.FZ_SEL ? SI('dado') : window.KCINE ? `<i class="kc-bi">${window.KCINE.emb('tablero')}</i>` : '🎲'} Azar` : esc(cName(c))}</b></div><div class="fz-cstory" hidden></div></div></div>
      <div class="fz-cs-bot"><button class="fz-ropero" hidden>Trajes</button><button class="btn" id="ok">${humans().every(([s]) => ready[s.pid] || s.pid === Q.id) ? (test ? '¡A probar!' : 'Elegir tablero') : '¡Listo! Siguiente jugador'}${CHEV(1)}</button></div>`;
    st3 && st3.dispose(); st3 = csStage($('.fz-cs3d', ov)); if (!ov._pre) { ov._pre = 1; csPrefetch(ov, open_.filter(k => k !== 'hakuryu').sort((a, b) => (PJ_OWNER[b] === Q.id) - (PJ_OWNER[a] === Q.id))); } // modelos 3D bajados por adelantado: al tocar solo falta armarlo
    st3 && st3.color(col); if (isR(Q)) { try { K.hush && K.hush(); } catch (e) {} const d = document.createElement('div'); d.className = 'fz-cs-dice'; if (G.FZ_SEL && st3 && st3.dice) { st3.dice(true); d.classList.add('fz-3d'); } d.innerHTML = (d.classList.contains('fz-3d') ? '' : window.KCINE ? `<i class="kc-bi kc-big">${window.KCINE.emb('tablero')}</i>` : '🎲') + '<small>Se elige al azar al confirmar.<br>Toca un personaje para escogerlo.</small>'; $('.fz-cs3d', ov).appendChild(d); } else { st3 && st3.show(c); if (c.pj) say(c.pj); }
    $$('[data-az]', ov).forEach(b => b.onclick = () => { rz[Q.id] = true; ready[Q.id] = false; tone(600, 0, .08, 'sine', .06, 900); charScreen(); });
    $('#bk', ov).onclick = () => { G.FZ_NET && G.FZ_NET.stop(); close(); G.menu && G.menu(P); };
    const taller=$('.fz-ropero',ov);
    const tallerVisible=()=>{taller.hidden=!!s0.dev||isR(Q)||!G.FZ_ROPERO?.apto(myC(Q)?.pj);};
    tallerVisible();
    taller.onclick=()=>G.FZ_ROPERO.menu(Q,myC(Q),()=>{
      if(!ov.isConnected)return;
      ready[Q.id]=false;
      st3?.show(myC(Q));
      G.FZ_NET?.sync?.();
    });
    $('#fzlive', ov).onclick = () => G.FZ_NET && G.FZ_NET.menu(net);
    $('#xch', ov).onclick = () => { if (F.f < 10) return; F.f -= 10; K.essGain(P, 10 * K.FICHA_ESS); K.save(P.id); sfx.coin(3); K.toast(`+${10 * K.FICHA_ESS} ✨ Esencia`); charScreen(); };
    $$('[data-tab]', ov).forEach(b => b.onclick = () => { tab = b.dataset.tab; charScreen(); });
    $$('[data-u]', ov).forEach(b => b.onclick = () => { const u = b.dataset.u; if (u.startsWith('pj:') && resv(u.slice(3), Q.id)) { K.toast(`Es el personaje de ${(K.state.profiles[PJ_OWNER[u.slice(3)]] || {}).name || 'otro jugador'}: solo se libera si elige otro`); return; } if (takenBy(u)) { K.toast('Ese personaje ya lo eligió otro jugador'); return; } chosen[Q.id] = u; ready[Q.id] = false; const c2 = myC(Q); if (isR(Q)) { rz[Q.id] = false; /* de Azar a un personaje sin rehacer la pantalla (antes se volvía a crear todo el 3D y tardaba) */ const dz = $('.fz-cs-dice', ov); if (dz) dz.remove(); const em = $(`[data-sl="${act0}"] .fz-cs-em`, ov); if (em) em.outerHTML = `<img src="${SB(c2)}" alt="">`; if (!st3) { charScreen(); pickFx(c2); return; } }
      $$('.fz-card', ov).forEach(x => x.classList.toggle('on', x === b)); $('.fz-name b', ov).textContent = cName(c2); const sl = $(`[data-sl="${act0}"] img`, ov); if (sl) sl.src = SB(c2);
      if (st3) {
        const host = $('.fz-cs3d', ov);
        const res = G.FZ_RES;
        if (res && res.elegir) res.elegir(host, null);
        st3.show(c2).then(modelo => {
          if (modelo && host.isConnected && res && res.elegir) res.elegir(host, c2.pj);
        });
      }
      tallerVisible(); pickFx(c2); if (c2.pj) say(c2.pj); else { const bb = $('.fz-cstory', ov); bb.hidden = true; try { K.hush && K.hush(); } catch (e) {} } });
    $$('[data-sl]', ov).forEach(d => d.onclick = (e) => { if (e.target.closest('[data-who]')) return; const i = +d.dataset.sl; if (slots[i].kind !== 'human') return; act0 = i; charScreen(); });
    $$('[data-lv]', ov).forEach(b => b.onclick = (e) => { e.stopPropagation(); const i = +b.dataset.lv; slots[i].lvl = ((slots[i].lvl ?? 1) + 1) % 3; LV0[i] = slots[i].lvl; saveLv(); tone([520, 700, 900][slots[i].lvl], 0, .07, 'triangle', .04); charScreen(); });
    $$('[data-who]', ov).forEach(b => b.onclick = () => { const i = +b.dataset.who, opts = (i ? ['off'] : []).concat(['cpu'], profs.map(Q2 => Q2.id)); const cur = slots[i].kind === 'human' ? slots[i].pid : slots[i].kind; let k = opts.indexOf(cur);
      for (let n = 0; n < opts.length; n++) { k = (k + 1) % opts.length; const v = opts[k]; if (v === 'off' || v === 'cpu' || !slots.some((s, j) => j !== i && s.pid === v)) break; }
      const v = opts[k]; slots[i] = v === 'off' ? { kind: 'off' } : v === 'cpu' ? { kind: 'cpu', lvl: lvAt(i) } : { kind: 'human', pid: v }; if (!humans().length) slots[i] = { kind: 'human', pid: P.id }; if (slots[i].kind === 'human') { act0 = i; ready[slots[i].pid] = false; } else if (act0 === i) act0 = humans()[0][1]; tone(700, 0, .06, 'square', .03); charScreen(); });
    $('#ok', ov).onclick = () => { if (isR(Q)) { if (ov._rolling) return; ov._rolling = 1; roll(Q); const c3 = myC(Q), dz = $('.fz-cs-dice', ov); if (dz) dz.style.display = 'none'; const rl = !!(st3 && st3.roll && G.FZ_SEL); if (rl) { tone(300, 0, .9, 'sawtooth', .025, 1400); st3.roll(c3, () => { if (!ov.isConnected) return; pickFx(c3); const nb = $('.fz-name b', ov); if (nb) nb.textContent = cName(c3); tone(880, 0, .12, 'triangle', .07, 1320); tone(1320, .1, .3, 'sine', .06); }); } else { st3 && st3.show(c3); pickFx(c3); $('.fz-name b', ov).textContent = cName(c3); } const sl = $(`[data-sl="${act0}"] .fz-cs-em`, ov); if (sl) sl.outerHTML = `<img src="${SB(c3)}" alt="">`; $$('.fz-card', ov).forEach(x => x.classList.toggle('on', x.dataset.u === chosen[Q.id])); setTimeout(() => { ov._rolling = 0; const ok = $('#ok', ov); if (ok) ok.onclick(); }, rl ? 2300 : 1300); return; } const mu = String(chosen[Q.id] || ''); if (takenBy(mu)) { delete chosen[Q.id]; K.toast('Ese personaje ya lo eligió otro jugador. Elige otro.'); charScreen(); return; } if (mu.startsWith('pj:') && resv(mu.slice(3), Q.id)) { delete chosen[Q.id]; K.toast(`Ese personaje es de ${(K.state.profiles[PJ_OWNER[mu.slice(3)]] || {}).name || 'otro jugador'}. Elige otro.`); charScreen(); return; } ready[Q.id] = true; st3 && st3.act('cheer'); sfx.coin && sfx.coin(1); G.FZ_NET && G.FZ_NET.sync(); const nx = humans().find(([s]) => !ready[s.pid] && !s.dev), rm = humans().filter(([s]) => !ready[s.pid] && s.dev);
      const seguir = () => {
        if (nx) wipe(() => { act0 = nx[1]; charScreen(); }, '人');
        else if (rm.length) {
          net.wait = true;
          const faltan = rm.map(([s]) => (K.state.profiles[s.pid] || {}).name).join(' y ');
          K.toast(`Esperando a que ${faltan} elija en su aparato`);
          charScreen();
        } else wipe(() => mapScreen(), '図');
      };
      if (st3?.rematar) st3.rematar(seguir); else seguir();
    };
  };
  // Mario (2026-12-18): paso a paso, cada elección con su propia pantalla: 1 Jugadores › 2 Tablero › 3 Rondas (fiesta-elegir.css)
  const ks = (k) => { try { K.sfx && K.sfx[k] && K.sfx[k](); } catch (e) {} };
  const hexA = (Bk) => '#' + Bk.accent.toString(16).padStart(6, '0');
  const steps3 = (n) => `<div class="fz-st3">${['Jugadores', 'Tablero', 'Rondas'].map((t, k) => `<span class="${k + 1 === n ? 'on' : k + 1 < n ? 'ok' : ''}"><i>${k + 1}</i><b>${t}</b></span>`).join('<em></em>')}</div>`;
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 6.1 6.6.7-4.9 4.5 1.4 6.5L12 17.1l-5.9 3.3 1.4-6.5L2.6 9.4l6.6-.7z"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24"><path d="M7 10V7.5a5 5 0 0110 0V10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.6"/><circle cx="12" cy="15.2" r="1.7" fill="#0006"/></svg>';
  const CHEV = (d) => `<svg viewBox="0 0 24 24"><path d="${d ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const mapImg = G.FZ_VISTA_MAPA; // un tablero puede traer su propia foto (B.map)
  const elBg = (k) => `<div class="fz-el-bg"><div style="background-image:url(${mapImg(k)})"></div></div><div class="fz-el-vig"></div><div class="fz-el-dust">${Array.from({ length: 16 }, () => `<i style="--x:${ri(100)}%;--d:${(Math.random() * 8).toFixed(1)}s;--s:${(6 + Math.random() * 7).toFixed(1)}s"></i>`).join('')}</div>`;
  const noEm = (t) => String(t).replace(/\p{Extended_Pictographic}\uFE0F?\s?/gu, '').replace(/\s{2,}/g, ' ').replace(/\s+([:,.])/g, '$1').trim();
  const RK = (k) => (G.FZ_RANK ? G.FZ_RANK(k) : k), boardLock = (k) => RK(k) > (F0.cleared || 0) && !K.tester(P), isSec = (Bk) => !!(Bk.secret || Bk.diff === 6);
  const lockMsg = (Bk, sec) => sec ? '???' : 'Gana o consigue un sello en un tablero del nivel anterior';
  const papel = (k,oculto) => oculto?'radial-gradient(#615581,#241937)':`url(${mapImg(k)})`;
  const mapScreen = () => {
    if (test) return startGame(); // en pruebas no se elige tablero
    try { K.hush && K.hush(); } catch (e) {} st3 && st3.dispose(); st3 = null;
    ov.innerHTML = `<div class="fz-el" style="--a:${hexA(G.FZ_BOARDS[bi])}">${elBg(bi)}
      <div class="fz-el-top"><button class="fz-el-bk" id="bk" title="Volver">${CHEV(0)}</button><div class="fz-el-h"><small>Paso 2 de 3</small><h2>Elige el tablero</h2></div>${steps3(2)}</div>
      <div class="fz-el-map"><div class="fz-el-hero"></div>
        <div class="fz-el-list">${G.FZ_BOARDS.map((Bk, k) => [Bk, k]).sort((x, y) => RK(x[1]) - RK(y[1])).map(([Bk, k]) => { const lk = boardLock(k), sec = isSec(Bk); return `<button class="fz-el-th ${k === bi ? 'on' : ''} ${lk ? 'lock' : ''}" data-b="${k}" style="--a:${hexA(Bk)}"><span class="fz-el-ti" style="background-image:${papel(k,lk && sec)}"></span>${lk ? `<span class="fz-el-lk">${LOCK}</span>` : ''}<span class="fz-el-tn"><b>${lk && sec ? '???' : esc(Bk.n)}</b><small><i class="fz-el-st">${STAR}</i>${lk && sec ? '?' : Bk.diff}</small></span></button>`; }).join('')}</div></div>
      <div class="fz-el-bot"><button class="fz-el-go" id="go"><span>Siguiente</span><b>Rondas</b>${CHEV(1)}</button></div></div>`;
    const hero = () => { const Bk = G.FZ_BOARDS[bi], lk = boardLock(bi), sec = isSec(Bk), a = hexA(Bk), h = $('.fz-el-hero', ov);
      $('.fz-el', ov).style.setProperty('--a', a);
      const bgd = $('.fz-el-bg', ov), nd = document.createElement('div'); nd.style.backgroundImage = `${papel(bi,lk && sec)}`; bgd.appendChild(nd); while (bgd.children.length > 2) bgd.firstChild.remove();
      h.innerHTML = `<div class="fz-el-pic ${lk ? 'lock' : ''}" style="background-image:${papel(bi,lk && sec)}"><div class="fz-el-shine"></div>${lk ? `<div class="fz-el-pl">${LOCK}<b>${esc(lockMsg(Bk, sec))}</b></div>` : ''}</div>
        <div class="fz-el-plq"><b class="${Bk.kanji.length > 4 ? 'xl' : ''}">${(lk && sec ? '？' : Bk.kanji).split('').map(ch => `<span>${ch}</span>`).join('')}</b></div>
        <div class="fz-el-card"><div class="fz-el-nm"><small>${lk && sec ? '???' : esc(Bk.city)}</small><h3>${lk && sec ? '???' : esc(Bk.n)}</h3><div class="fz-el-dif">${Array.from({ length: 6 }, (_, k) => `<i class="${!(lk && sec) && k < Bk.diff ? 'on' : ''}">${STAR}</i>`).join('')}<span>Dificultad</span></div></div>
          ${lk && sec ? `<p>???</p>` : `<div class="fz-el-dato"><small>${Bk.dato ? 'Dato del lugar real' : 'El tablero'}</small><p>${esc(noEm(Bk.dato || Bk.d))}</p></div>`}</div>`;
      h.classList.remove('in'); void h.offsetWidth; h.classList.add('in');
      $('#go', ov).disabled = lk; };
    hero();
    $('#bk', ov).onclick = () => { ks('back'); wipe(() => charScreen(), '人'); };
    $$('[data-b]', ov).forEach(b => b.onclick = () => { const k = +b.dataset.b; if (k === bi) return; bi = k; $$('.fz-el-th', ov).forEach(x => x.classList.toggle('on', x === b)); if (boardLock(k)) tone(220, 0, .12, 'triangle', .05, 180); else { ks('move'); tone(600, 0, .08, 'sine', .05, 900); } hero(); });
    const on = $('.fz-el-th.on', ov), li = $('.fz-el-list', ov); if (on && li) requestAnimationFrame(() => { li.scrollTop = on.offsetTop - (li.clientHeight - on.offsetHeight) / 2; li.scrollLeft = on.offsetLeft - (li.clientWidth - on.offsetWidth) / 2; });
    $('#go', ov).onclick = () => { if (boardLock(bi)) return; ks('select'); wipe(() => roundScreen(), '回'); }; };
  // Mario (2026-12-18): ventaja al empezar para los más pequeños: 0 nada · 1 dos objetos (Dado doble + Portal sorpresa) · 2 un goshuin (+1 sello). Se sugiere por edad y se recuerda por perfil.
  const HC0 = (() => { try { return JSON.parse(localStorage.kFzHc || '{}'); } catch (_) { return {}; } })(), hcSet = {};
  const ageOf = (Q) => (Q && Q.kid && K.age ? K.age(Q) : null) || 40;
  const hcDef = (Q) => { const ages = humans().map(([s]) => ageOf(K.state.profiles[s.pid])), a = ageOf(Q); return 0; }; // Mario 2026-12-19: la ventaja es opcional, nadie la tiene hasta que se elige
  const hcOf = (Q) => hcSet[Q.id] ?? HC0[Q.id] ?? hcDef(Q);
  const HC_TXT = ['Sin ventaja', 'Dos objetos', 'Un goshuin'];
  const HC_SEAL = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#c8102e"/><rect x="6" y="6" width="12" height="12" rx="2" fill="none" stroke="#fff6" stroke-width="1.6"/><path d="M9 9.5h6M12 9.5v6M9.5 13h5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const hcIco = (v) => v === 1 ? G.FZ_ICO('dado2', 'sm') + G.FZ_ICO('azar', 'sm') : v === 2 ? HC_SEAL : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".55"/></svg>';
  const ROUNDS = [[10, 'Rápida', 'Una fiesta corta para jugar en un rato', 'bz'], [15, 'Clásica', 'La medida perfecta para toda la familia', 'ag'], [25, 'Larga', 'Más minijuegos, más tienda y más sorpresas', 'au'], [30, 'Épica', 'La gran fiesta para una tarde entera', 'ep']];
  const roundScreen = () => {
    const Bk = G.FZ_BOARDS[bi], who = humans().map(([s]) => K.state.profiles[s.pid]).filter(Boolean), opn = (k) => who.some(Q => pjOpen(Q).includes(k));
    const prize = (r) => r >= 30 && !opn('fenix') ? 'Desbloquea al Fénix niño' : r === 15 && !opn('grulla') ? 'Desbloquea a la Grulla de origami' : '';
    const ring = (n) => { const gap = 2.4, seg = 360 / n, R = 54; return `<svg class="fz-el-ring" viewBox="0 0 120 120">${Array.from({ length: n }, (_, k) => { const a0 = (k * seg + gap / 2 - 90) * Math.PI / 180, a1 = ((k + 1) * seg - gap / 2 - 90) * Math.PI / 180; return `<path style="--k:${k}" d="M${(60 + R * Math.cos(a0)).toFixed(2)} ${(60 + R * Math.sin(a0)).toFixed(2)}A${R} ${R} 0 0 1 ${(60 + R * Math.cos(a1)).toFixed(2)} ${(60 + R * Math.sin(a1)).toFixed(2)}"/>`; }).join('')}</svg>`; };
    const pls = slots.map((s, i) => { if (s.kind === 'off') return ''; const Q = s.kind === 'human' ? K.state.profiles[s.pid] : null; return `<span class="fz-el-pp" style="--c:${COLS[i]}">${Q ? `<img src="${img(myC(Q))}" alt="">` : '<i class="fz-el-cpu">CPU</i>'}<b>${Q ? esc(Q.name) : 'Compu'}</b>${Q ? `<button class="fz-el-hc h${hcOf(Q)}" data-hc="${Q.id}" title="Ventaja al empezar"><span>${hcIco(hcOf(Q))}</span><small>${HC_TXT[hcOf(Q)]}</small></button>` : `<small>${LVL[s.lvl ?? 1][1]}</small>`}</span>`; }).join('');
    ov.innerHTML = `<div class="fz-el fz-el-r" style="--a:${hexA(Bk)}">${elBg(bi)}
      <div class="fz-el-top"><button class="fz-el-bk" id="bk" title="Volver">${CHEV(0)}</button><div class="fz-el-h"><small>Paso 3 de 3</small><h2>¿Cuántas rondas?</h2></div>${steps3(3)}</div>
      <div class="fz-el-rs">${ROUNDS.map(([r, t, d, c], k) => `<button class="fz-el-rc ${c} ${rounds === r ? 'on' : ''}" data-r="${r}" style="--i:${k}"><div class="fz-el-rn">${ring(r)}<b>${r}</b><small>rondas</small></div><h3>${t}</h3><p>${d}</p>${prize(r) ? `<span class="fz-el-pz"><i>${STAR}</i>${prize(r)}</span>` : ''}</button>`).join('')}</div>
      <div class="fz-el-sum"><div class="fz-el-sb"><span class="fz-el-sm" style="background-image:url(${mapImg(bi)})"></span><span><small>Tablero</small><b>${esc(Bk.n)}</b></span></div><div class="fz-el-pls">${pls}</div></div>
      <div class="fz-el-bot"><p class="fz-el-note">Toca debajo de cada jugador para darle <b>ventaja al empezar</b>: dos objetos o un goshuin. En las últimas 5 rondas llega la <b>recta final</b>.</p>${K.VOZ ? `<div class="fz-el-vl" role="group" aria-label="Voces de los personajes"><small>Voces</small>${[['es', 'Español'], ['en', 'English'], ['off', 'Sin voz']].map(([l,t]) => {
        const activo = (K.VOZ.off() ? 'off' : K.VOZ.lang()) === l;
        return `<button data-vl="${l}" aria-pressed="${activo}" class="${activo ? 'on' : ''}">${t}</button>`;
      }).join('')}</div>` : ''}<button class="fz-el-go fz-el-start" id="go"><b>¡Empezar la fiesta!</b>${CHEV(1)}</button></div></div>`;
    $('#bk', ov).onclick = () => { ks('back'); wipe(() => mapScreen(), '図'); };
    $$('[data-r]', ov).forEach(b => b.onclick = () => { rounds = +b.dataset.r; ks('move'); const k = ROUNDS.findIndex(x => x[0] === rounds); [523, 659, 784, 1047].slice(0, k + 1).forEach((f, j) => tone(f, j * .06, .18, 'triangle', .05)); $$('[data-r]', ov).forEach(x => x.classList.toggle('on', x === b)); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
    $$('[data-hc]', ov).forEach(b => b.onclick = () => { const Q = K.state.profiles[b.dataset.hc]; if (!Q) return; const v = (hcOf(Q) + 1) % 3; hcSet[Q.id] = v; HC0[Q.id] = v; try { localStorage.kFzHc = JSON.stringify(HC0); } catch (_) {} ks('move'); tone([520, 700, 880][v], 0, .09, 'triangle', .05, v ? 1100 : 0);
      b.classList.remove('h0', 'h1', 'h2', 'pop'); b.classList.add('h' + v); b.innerHTML = `<span>${hcIco(v)}</span><small>${HC_TXT[v]}</small>`; void b.offsetWidth; b.classList.add('pop'); });
    // Mario 2026-12-20: voces de los personajes en español o en inglés (se recuerda en el aparato); al cambiar, el personaje del primer jugador lo dice
    $$('[data-vl]', ov).forEach(b => b.onclick = () => { K.VOZ.setLang(b.dataset.vl); ks('move');
      const actual = K.VOZ.off() ? 'off' : K.VOZ.lang();
      $$('[data-vl]', ov).forEach(x => {
        const on = x.dataset.vl === actual;
        x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on));
      });
      if (actual === 'off') return;
      const s0 = slots.find(s => s.kind === 'human'), Q = s0 && K.state.profiles[s0.pid], c = Q && myC(Q); if (c && c.pj) K.VOZ.say(c.pj, 'elige', { cut: true }); });
    $('#go', ov).onclick = () => { ks('start'); startGame(); }; };
  const startGame = () => { const pl = []; slots.forEach((s, i) => { if (s.kind === 'off') return; if (s.kind === 'human') { const Q = K.state.profiles[s.pid]; const hc = test ? 0 : hcOf(Q); pl.push(Object.assign({ kind: 'human', pid: Q.id, name: Q.name, c: myC(Q), dev: s.dev || null }, hc === 1 ? { hc, items: ['dado2', 'azar'] } : hc === 2 ? { hc, lan: 1 } : {})); } else { const taken = pl.map(x => x.c && x.c.pj).concat(humans().map(([s2]) => String(chosen[s2.pid] || '').replace('pj:', ''))), free = PJ_READY.filter(k => !taken.includes(k) && !resv(k, '')); const c = free.length ? (k => ({ pj: k, nick: PJ[k] }))(free[ri(free.length)]) : pool.length ? JSON.parse(JSON.stringify(pool[ri(pool.length)])) : { pj: 'kitsune', nick: PJ.kitsune }; pl.push({ kind: 'cpu', name: 'Compu ' + CNAME[i], c, lvl: s.lvl ?? 1 }); } });
      if (test && test.t !== 's' && pl.length < 2) { const taken = pl.map(x => x.c && x.c.pj), free = PJ_READY.filter(k => !taken.includes(k) && !resv(k, '')), k = free[0] || 'kitsune'; pl.push({ kind: 'cpu', name: 'Compu ' + CNAME[1], c: { pj: k, nick: PJ[k] } }); }
      if (!test && pl.length < 2) { K.toast('Se necesitan al menos 2 jugadores'); return; } close(); open(pl, test ? 1 : rounds, bi, test); G.FZ_NET && G.FZ_NET.start(); };
  act0 = 0; charScreen(); wipe(null, '🎉');
  if (how === 'host' && G.FZ_NET) G.FZ_NET.menu(Object.assign(net, { autoOpen: true }));
};
// Mario (2026-12-17): dificultad de cada jugador de la compu (0 😊 Fácil · 1 🙂 Normal · 2 😈 Difícil). p.cpu en los minijuegos vale 0 (persona) o 1+nivel.
const LVL = [['😊', 'Fácil'], ['🙂', 'Normal'], ['😈', 'Difícil']], lvOf = (c) => c === true || c == null ? 1 : Math.max(0, Math.min(2, c - 1));
G.FZ_LVL = LVL; G.FZ_CPU = (p) => !p || p.kind === 'human' ? 0 : 1 + (p.lvl ?? 1);
G.FZ_P = (c, x) => { if (!c) return x; const l = lvOf(c); if (l === 1) return x; return x >= .5 ? (l ? 1 - (1 - x) * .4 : x * .74) : (l ? x * .4 : Math.min(.9, x * 1.9)); }; // probabilidad de acertar (≥.5) o de equivocarse (<.5)
G.FZ_T = (c, ms) => { const l = c ? lvOf(c) : 1; return ms * [1.45, 1, .72][l]; }; // tiempo de reacción
G.FZ_K = (c, t, v) => { const l = c ? lvOf(c) : 1; if (l === 1) return v; return t === 'g' ? (l ? Math.min(.99, v + (1 - v) * .55) : v * .72) : t === 'f' ? v * (l ? 1.15 : .78) : v * (l ? .6 : 1.5); }; // habilidad, rapidez o error
G.FZK = { localRect, wipe, host, img, pjCut, PJ, act, turnTo, sep, sepR, T, AR, $, $$, esc, sleep, rnd, ri, ease, eOut, eBack, COLS, ovl, tone, fxNoise, fxOut, sfx, ac, makeMon, canvasTex, emojiSprite, glowTex, pads, countdown, banner, dieTex, roundBox, faceTo, human: (i) => S.pl[i].kind === 'human' };
K.partidas && K.partidas.reg('fz', { n: 'Fiesta Kotodama', ico: 'fiesta', keep: true, ov: 'fzov', bar: '.fz-top', barIn: '.fz-tr', menu: 'fiestaMenu', cur: () => S, skip: (s) => !!s.test, over: () => false,
  snap: (s, x) => fzSnap(s, x || (s.res ? s.res : { ph: 't', i: s.cur || 0 })),
  meta: (s, x) => { const B = G.FZ_BOARDS[s.bi] || {}; return { t: B.n || 'Fiesta Kotodama', sub: x?.ph === 'podio' ? 'Premios y ganador' : `Ronda ${x?.siguiente ?? s.round} de ${s.rounds}`, map: G.FZ_VISTA_MAPA(s.bi), pl: s.pl.map((p, i) => ({ n: p.name, c: COLS[i], s: `${p.lan} ${p.lan === 1 ? 'sello' : 'sellos'}` })) }; },
  open: (d, Q, rec) => G.FZ_RESUME(d, rec) });
G._fz = () => S; G._fzOpen = (pl, r, bi, test) => open(pl, r, bi, test); G._fzMecA = () => mecA(); G._fzClash = (i) => clashSpace(i); G._fzRev = (i) => revBack(i); G._fzShop = (i) => shopStop(i); G._fzIt = (i, k) => itemFx(i, k); G._fzMiniTime = (k) => miniTime(k, MINI[k]); G._fzCloud = (i) => cloudOn(i); G._fzVs = (k, a, b) => playSub(G.FZ_DUEL[k], [S.pl[a], S.pl[b]]); G._fzRoll = async (i, nd) => { const { n, num } = await rollDice(i, nd); return { n, num }; }; G._fzWalk = (i, n, num) => walk(i, n, num); G._fzChoose = (i, at, r) => choose(i, at, r); G._fzMinOn = (on, M) => minOn(on, M); G._fzAsk = ask; G._fzImg = img; G._fzCOLS = COLS; G._fzA = () => ({ S, banner, hopTo, teleport, addF, flowF, focus, placeAll, act, sleep, ask, human, hud, sfx, tileY }); G._fzSeal = (i) => sealCine(i); G._fzEvt = (i) => eventSpace(i); G._fzShrine = (i) => shrineStop(i); G._fzNaA = () => naA(); G._fzTurn = (i) => turnOf(i); G._fzOpen = open; G._fzToMenu = () => toMenu(); G._fzMini = MINI; G._fzTeamRound = (k) => { S.forceTeam = k; return miniRound().finally(() => { if (S) S.forceTeam = null; }); }; G._fzMiniRound = (k) => { S.forceMini = k; S.test = 1; return miniRound().finally(() => { S.forceMini = null; S.test = 0; }); }; G._fzEnd = (pl, w, g) => endCine(pl, w, g); G._fzBack = (w) => boardBack(w);
})();
