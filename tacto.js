// tacto.js — «sensación de juego» al tocar, en toda la app (pedido de Mario 2026-12-18: que se sienta como un juego de Nintendo).
// 1) Cada cosa que se toca se hunde al apoyar el dedo y rebota al soltar (resorte con Web Animations sobre la propiedad `scale`,
//    así no pisa el transform ni las animaciones propias de cada botón).
// 2) Vibra un poquito: en Android con navigator.vibrate; en iPhone (Safari 18+) con el truco del <input type=checkbox switch>
//    que da el «tic» del Taptic Engine. El iPad no tiene motor de vibración: ahí solo rebote y sonido.
// 3) Suena distinto según qué se toca (botón principal, volver, opción, pestaña, juego, bloqueado). Si el botón ya tiene su propio
//    sonido no se encima nada: solo suena el nuestro cuando el toque no hizo ningún ruido, y el «tap» genérico se cambia por el del tipo.
// 4) Los números de monedas, fichas, XP y puntos suben contando (con tintineo) cuando cambian, en cualquier pantalla.
// No toca los controles de los minijuegos (palancas, botones Koban, pantallas táctiles de juego): esos ya tienen su propia respuesta.
// Respeta «Sonidos: Silencio» (K.sfx.on), «reducir movimiento» y localStorage kotodama_vib = '0' (sin vibración).
(() => {
const sfx = K.sfx || (K.sfx = { on: true });
const D = document, now = () => performance.now();
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const HAS_SCALE = !!(window.CSS && CSS.supports && CSS.supports('scale', '1')) && !!Element.prototype.animate;
const vibOn = () => { try { return localStorage.getItem('kotodama_vib') !== '0'; } catch (e) { return true; } };

// ---------- ¿sonó algo? (todas las voces sintetizadas y audios de la app pasan por aquí) ----------
let lastSnd = 0, mine = false;
const mark = () => { if (!mine) lastSnd = now(); };
try {
  const BAC = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
  if (BAC && BAC.prototype) ['createOscillator', 'createBufferSource'].forEach(m => { const f = BAC.prototype[m]; if (f) BAC.prototype[m] = function () { mark(); return f.apply(this, arguments); }; });
  const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { mark(); return pl.apply(this, arguments); };
} catch (e) { }

// ---------- sonidos por tipo (osciladores suaves, con un poco de variación para que no suene a máquina) ----------
const ac = () => (sfx.on !== false && K.ac) ? K.ac() : null;
const T = (f, t0, d, ty = 'sine', v = .1, f2, lp) => {
  const a = ac(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain(); o.type = ty;
  o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .8);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + d);
  let n = o.connect(g); if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; n = g.connect(fl); }
  n.connect(a.destination); o.start(t); o.stop(t + d + .03);
};
const N = (t0, d, v, fq, q = 1.2) => { // golpecito de madera / aire
  const a = ac(); if (!a) return; const len = Math.max(1, Math.floor(a.sampleRate * d)), b = a.createBuffer(1, len, a.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; const g = a.createGain(); g.gain.value = v;
  s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0);
};
const vr = () => 1 + (Math.random() - .5) * .05;
const SND = {
  // botón principal (verde/dorado/azul): «pi-pon» brillante que sube
  ok() { const r = vr(); T(784 * r, 0, .09, 'triangle', .11, 900 * r); T(1175 * r, .05, .16, 'triangle', .09); T(2350 * r, .06, .14, 'sine', .025); },
  // Desplazamiento con cruceta o palanca. Menos presente que confirmar.
  nav() { T(640, 0, .066, 'sine', .043, 480); T(950, .006, .037, 'sine', .012, 780); },
  // volver / cerrar: bajadita suave
  back() { const r = vr(); T(660 * r, 0, .08, 'triangle', .09, 520 * r); T(440 * r, .055, .13, 'sine', .1, 330 * r); },
  // opción / tarjeta / ficha: «toc» de madera
  opt() { const r = vr(); N(0, .05, .55, 1500 * r, 2.5); T(880 * r, 0, .07, 'sine', .07, 700 * r); },
  // pestaña, botón pequeño o fantasma: tic corto
  tab() { const r = vr(); T(1320 * r, 0, .045, 'square', .03, 1500 * r, 3500); T(1980 * r, .012, .05, 'sine', .03); },
  // juego / nodo del Camino / jugador: burbuja que sube
  game() { const r = vr(); T(330 * r, 0, .12, 'sine', .14, 990 * r); T(1320 * r, .07, .12, 'triangle', .05); },
  // interruptor / casilla / lista
  toggle() { const r = vr(); N(0, .03, .45, 3200 * r, 3); T(1560 * r, .01, .04, 'square', .025, null, 4000); },
  // bloqueado o sin monedas: «bu-bu» apagado
  no() { T(196, 0, .09, 'square', .045, 175, 900); T(165, .1, .14, 'square', .045, 150, 900); },
  // genérico
  pop() { const r = vr(); T(520 * r, 0, .07, 'sine', .11, 900 * r); T(1040 * r, .015, .05, 'triangle', .035); }
};
const play = k => { mine = true; try { (SND[k] || SND.pop)(); } catch (e) { } mine = false; };
K.tacto = { play, SND };

// ---------- vibración ----------
let hapL = null, hapBusy = false;
const IOS = /iP(hone|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const hapIOS = () => {
  try {
    if (!hapL) {
      hapL = D.createElement('label'); hapL.setAttribute('aria-hidden', 'true');
      hapL.style.cssText = 'position:fixed;left:-60px;top:-60px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const i = D.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; hapL.appendChild(i);
      const stop = e => e.stopPropagation(); hapL.addEventListener('click', stop); i.addEventListener('click', stop); i.addEventListener('change', stop);
      D.body.appendChild(hapL);
    }
    hapBusy = true; hapL.click();
  } catch (e) { } hapBusy = false;
};
const VIB = { ok: 12, back: 8, opt: 10, tab: 6, game: 14, toggle: 6, no: [10, 50, 10], pop: 8 };
const buzz = (k, phase) => {
  if (!vibOn()) return;
  if (navigator.vibrate) { if (phase === 'down') try { navigator.vibrate(VIB[k] || 8); } catch (e) { } }
  else if (IOS && phase === 'click') { hapIOS(); if (k === 'no') setTimeout(hapIOS, 90); }
};
K.tacto.buzz = buzz;

// ---------- qué se puede tocar y de qué tipo es ----------
const PRESS = 'button,a[href],[role=button],[role=tab],[role=option],[role=switch],.btn,.node,.pl,.opt,.tile,.chip,summary,select,label,input[type=checkbox],input[type=radio],[data-act],[data-tab],[data-it],[data-g]';
// controles de juego que ya tienen su propia respuesta (y los tableros, que no deben rebotar enteros)
const SKIP = 'canvas,[data-notacto],.fz-pads,.fz-pad,.fz-pad2,.fz-pad3,.fz-pad4,.fzv-pad,.fz-sbtns,.fz-spad,.fz-spush,.fz-sdodge,.fz-hold,.fz-stick,.fz-kar,.fzc-pad,.fzc-ctl,.ch-board,.board,.pz-board,.dm-board,#kupd';
const pressable = t => {
  for (let el = t, d = 0; el && el !== D.body && d < 8; el = el.parentElement, d++) {
    if (el.nodeType !== 1) continue;
    if (el.matches(SKIP)) return null;
    if (el.matches(PRESS) || typeof el.onclick === 'function') {
      if (el.closest(SKIP)) return null;
      try { if (getComputedStyle(el).touchAction === 'none') return null; } catch (e) { } // controles de juego (palancas, zonas de toque)
      const r = el.getBoundingClientRect(), big = r.width * r.height > innerWidth * innerHeight * .35;
      if (big && !el.matches('button,.btn')) return null; // capas grandes (fondos, tableros, overlays con onclick)
      return el;
    }
  }
  return null;
};
const txt = el => ((el.getAttribute('aria-label') || '') + ' ' + (el.textContent || '')).trim().slice(0, 40).toLowerCase();
const kindOf = el => {
  if (el.dataset.tacto) return el.dataset.tacto;
  const c = el.className && el.className.baseVal === undefined ? ' ' + el.className + ' ' : ' ';
  if (el.disabled || el.getAttribute('aria-disabled') === 'true' || / (no|lock|locked|off-limits) /.test(c)) return 'no';
  const a = el.dataset.act || '', t = txt(el);
  if (/^(quit|back|who|close|x|salir|volver)$/.test(a) || / (x|back|close|fz-cs-x|pz-x|ti-x) /.test(c) || /^(✕|×|x|‹|←)$|^(volver|salir|atrás|atras|cerrar|cancelar)\b/.test(t)) return 'back';
  if (el.matches('input,select,label,[role=switch],summary') || / (k-mode|toggle|sw) /.test(c)) return 'toggle';
  if (el.matches('.opt,[role=option],.tile,.fz-it,.pz-seat') || / (opt|card|fz-it|ch-|pz-seat) /.test(c)) return 'opt';
  if (el.matches('.node,.pl,[data-g]') || / (kg|game|juego|ini-|cs-ch) /.test(c)) return 'game';
  if (el.matches('.btn') && !/ (ghost|sm) /.test(c)) return 'ok';
  if (el.matches('[role=tab],[data-tab]') || / (tab|chip|ghost|sm|pill) /.test(c)) return 'tab';
  return el.matches('.btn') ? 'ok' : 'pop';
};

// ---------- rebote ----------
const anims = new WeakMap();
const depth = el => { const r = el.getBoundingClientRect(), m = Math.max(r.width, r.height); return m > 320 ? .975 : m > 150 ? .955 : .92; };
const down = el => {
  if (!HAS_SCALE) return; const a0 = anims.get(el); if (a0) a0.cancel();
  const s = RM.matches ? Math.max(.97, depth(el)) : depth(el);
  try { anims.set(el, el.animate([{ scale: '1' }, { scale: String(s) }], { duration: 90, easing: 'cubic-bezier(.3,0,.5,1)', fill: 'forwards' })); el._ktS = s; } catch (e) { }
};
const up = (el, k) => {
  if (!HAS_SCALE) return; const a0 = anims.get(el); if (a0) a0.cancel(); const s = el._ktS || .94;
  try {
    let a;
    if (k === 'no') a = el.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '4px 0' }, { translate: '-2px 0' }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' });
    else if (RM.matches) a = el.animate([{ scale: String(s) }, { scale: '1' }], { duration: 120 });
    else { const o = 1 + (1 - s) * .9; a = el.animate([{ scale: String(s) }, { scale: String(o), offset: .4 }, { scale: String(1 - (1 - s) * .25), offset: .72 }, { scale: '1' }], { duration: 380, easing: 'cubic-bezier(.25,.8,.4,1)' }); }
    anims.set(el, a); a.onfinish = () => { if (anims.get(el) === a) anims.delete(el); };
  } catch (e) { }
};

// ---------- toque ----------
let cur = null, curK = '', downAt = 0, sx = 0, sy = 0, clickT0 = 0, clickK = '', inClick = false, played = false;
D.addEventListener('pointerdown', e => {
  if (e.button > 0 || hapBusy) return; const el = pressable(e.target); if (!el) return;
  cur = el; curK = kindOf(el); downAt = now(); sx = e.clientX; sy = e.clientY;
  if (curK !== 'no') down(el); buzz(curK, 'down');
}, { capture: true, passive: true });
const release = (e, cancel) => {
  if (!cur) return; const el = cur; cur = null;
  if (cancel) { const a0 = anims.get(el); if (a0) { a0.cancel(); anims.delete(el); } if (HAS_SCALE) try { el.animate([{ scale: String(el._ktS || .95) }, { scale: '1' }], { duration: 140 }); } catch (x) { } return; }
  up(el, curK);
};
D.addEventListener('pointerup', e => release(e, false), { capture: true, passive: true });
D.addEventListener('pointercancel', e => release(e, true), { capture: true, passive: true });
D.addEventListener('pointermove', e => { if (cur && Math.hypot(e.clientX - sx, e.clientY - sy) > 14) release(e, true); }, { capture: true, passive: true }); // se está desplazando, no tocando
// click: al empezar se anota la hora; al terminar (ya corrieron los manejadores de la app) suena el nuestro solo si nadie sonó
window.addEventListener('click', e => {
  if (hapBusy) return; inClick = false; const el = pressable(e.target); if (!el) return;
  clickT0 = now(); clickK = kindOf(el); inClick = true; played = false;
  if (!e.detail && !cur) { down(el); setTimeout(() => up(el, clickK), 90); } // teclado / control: también rebota
}, true);
window.addEventListener('click', e => {
  if (!inClick || hapBusy) return; inClick = false; const k = clickK;
  if (!played && lastSnd < clickT0) play(k);
  buzz(k, 'click');
}, false);
// por si un manejador detiene el click: igual cerramos (el sonido se pierde, pero no se queda colgado)
D.addEventListener('pointerup', () => setTimeout(() => { inClick = false; }, 400), { passive: true });

// el «tap» genérico de la app pasa a ser el sonido del tipo de botón que se tocó
const swap = () => {
  ['tap', 'pop'].forEach(n => { const f = sfx[n]; if (typeof f !== 'function' || f._kt) return; const g = function () { if (inClick && now() - clickT0 < 300 && SND[clickK]) { if (sfx.on === false || played) return; played = true; return play(clickK); } return f.apply(this, arguments); }; g._kt = 1; sfx[n] = g; });
};
swap(); addEventListener('load', swap);

// ---------- números que suben contando ----------
// Reglas: [selector, clave (null = se cuenta desde 0 al aparecer), sonido]
const RULES = [
  ['.res #coinStat, .res .kpi b:not(#kx)', null, 'coin'],
  ['#coinStat', el => 'coin', 'coin'],
  ['.top .stat[title], .stat[title]', el => 'st:' + el.title, 'soft'],
  ['u[id^=fzc]', el => el.id, 'coin'],
  ['.fz-wallet b', el => 'wallet', 'coin'],
  ['.kpi b:not(#kx)', null, 'soft'],
  ['[data-count]', el => el.dataset.count || null, 'coin']
];
const SEL = RULES.map(r => r[0]).join(',');
const mem = new Map(), runs = new Map();
const pid = () => { try { return (K.state && K.state.current) || ''; } catch (e) { return ''; } };
const numNode = el => { const w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (/\d/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('small,.usd,svg'))) return n; } return null; };
const parse = s => { const m = /^(\D*?)(-?[\d.,]*\d)(\D*)$/.exec(s); if (!m || /\//.test(s)) return null; const v = +m[2].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'); return isFinite(v) ? { pre: m[1], v, suf: m[3], dec: /\.\d/.test(m[2]) } : null; };
const fmt = (p, v) => p.pre + (p.dec ? v.toFixed(1) : Math.round(v)) + p.suf;
let tickAt = 0;
const tick = (snd, prog, upw) => {
  if (!upw || sfx.on === false) return; const t = now(); if (t - tickAt < 65) return; tickAt = t;
  mine = true; try { if (snd === 'coin') { T(1760 + prog * 900, 0, .05, 'square', .018, null, 5000); T(2640 + prog * 1200, .02, .06, 'sine', .022); } else T(1200 + prog * 800, 0, .035, 'triangle', .02); } catch (e) { } mine = false;
};
const ding = snd => { if (sfx.on === false) return; mine = true; try { if (snd === 'coin') { T(1976, 0, .08, 'square', .03, null, 5000); T(2637, .06, .3, 'sine', .05); } else { T(1568, 0, .2, 'triangle', .04); } } catch (e) { } mine = false; };
const bump = el => { if (!HAS_SCALE || RM.matches) return; try { el.animate([{ scale: '1' }, { scale: '1.18', offset: .35 }, { scale: '.96', offset: .7 }, { scale: '1' }], { duration: 360, easing: 'ease-out' }); } catch (e) { } };
const count = (el, tn, p, from, key, snd) => {
  const to = p.v; if (from === to) return;
  const old = key && runs.get(key); if (old) old.stop = true;
  const diff = Math.abs(to - from), dur = RM.matches ? 250 : Math.min(1400, 380 + Math.sqrt(diff) * 90), t0 = now(), upw = to > from;
  const R = { stop: false, tn, el, to }; if (key) runs.set(key, R);
  tn.nodeValue = fmt(p, from);
  const step = () => {
    if (R.stop) return; const k = Math.min(1, (now() - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e;
    const s = fmt(p, p.dec ? v : Math.round(v)); if (R.tn.nodeValue !== s) { R.tn.nodeValue = s; tick(snd, k, upw); }
    if (k < 1) requestAnimationFrame(step); else { R.tn.nodeValue = fmt(p, to); if (key && runs.get(key) === R) runs.delete(key); if (upw) { bump(R.el); ding(snd); } }
  };
  requestAnimationFrame(step);
};
const check = el => {
  const rule = RULES.find(r => el.matches(r[0])); if (!rule) return;
  const tn = numNode(el); if (!tn) return; const p = parse(tn.nodeValue); if (!p) return;
  const k0 = rule[1] && rule[1](el), key = k0 ? pid() + '|' + k0 + '|' + p.pre.trim() : null, snd = rule[2];
  if (key) {
    const run = runs.get(key);
    if (run && run.to === p.v && run.tn !== tn) { run.tn = tn; run.el = el; return; } // se volvió a dibujar a la mitad: seguimos en el nodo nuevo
    const prev = mem.get(key); mem.set(key, p.v);
    if (prev == null || prev === p.v) return;
    count(el, tn, p, prev, key, snd);
  } else {
    if (el._ktDone) return; el._ktDone = 1; if (p.v === 0) return;
    count(el, tn, p, 0, null, snd);
  }
};
const scan = root => { if (root.nodeType !== 1) return; if (root.matches(SEL)) check(root); root.querySelectorAll(SEL).forEach(check); };
let pend = new Set();
const flush = () => { const s = pend; pend = new Set(); s.forEach(el => { if (el.isConnected) check(el); }); };
const mo = new MutationObserver(ms => {
  for (const m of ms) {
    if (m.type === 'characterData') { const r = runs.size && [...runs.values()].some(x => x.tn === m.target); if (r) continue; const p = m.target.parentElement, el = p && p.closest(SEL); if (el) pend.add(el); continue; }
    const t = m.target.nodeType === 1 ? m.target : null; if (t) { const el = t.closest(SEL); if (el) pend.add(el); }
    m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches(SEL)) pend.add(n); n.querySelectorAll && n.querySelectorAll(SEL).forEach(x => pend.add(x)); });
  }
  if (pend.size) flush(); // en el mismo momento (antes de pintar): así nunca se ve el número final un instante
});
const start = () => { mo.observe(D.body, { childList: true, subtree: true, characterData: true }); scan(D.body); };
if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
// para usar a mano: K.countUp(el, desde, hasta)
K.countUp = (el, from, to, snd = 'coin') => { const tn = numNode(el) || el.appendChild(D.createTextNode('0')); const p = parse(tn.nodeValue) || { pre: '', v: to, suf: '', dec: false }; p.v = to; count(el, tn, p, from, null, snd); };
})();
