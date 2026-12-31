// Kotodama: duelos 1 contra 1 de la Fiesta Kotodama (casilla VS), tanda 2. Diseños propios con cultura japonesa.
// Cada duelo recibe S0.pl = [retador, rival] y devuelve el orden [ganador, perdedor]. La práctica la da miniIntro (fiesta.js).
// Regla de Mario: gana la destreza, pero todo debe ser fácil de entender y divertido de 8 a 43 años.
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const ov = () => document.getElementById('fzov');
// color del jugador en el tablero (el mismo de su ficha)
const colOf = (S0, i) => { const all = (Object.getPrototypeOf(S0) || {}).pl || S0.pl, k = all.indexOf(S0.pl[i]); return X().COLS[k >= 0 ? k : i]; };
const end = P => Z().rankBy(2, i => P[i].pts);
const outcome = w => w < 0 ? Z().rankBy(2, () => 0) : [w, 1 - w];
// semilla compartida: los dos jugadores reciben exactamente lo mismo (justo)
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

// estilos propios (sin tocar games.css)
if (!document.getElementById('fzvs-css')) { const s = document.createElement('style'); s.id = 'fzvs-css'; s.textContent = `
.fzv-gliding .fzv-pad,.fzv-gliding .fzv-bar,.fzv-gliding .fz-tags{visibility:hidden!important}
.fzv-paper-score{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 4%);left:5%;right:5%;display:flex;justify-content:space-around;gap:8px;pointer-events:none;z-index:6}
.fzv-paper-score>div{display:flex;align-items:center;gap:.56em;min-width:0;box-sizing:border-box;padding:.5em .9em .5em .5em;border:2px solid var(--c);border-radius:1em;background:linear-gradient(#2d3058,#111633);box-shadow:0 4px 0 #100c2c,0 8px 18px #15113544;color:white;font:900 clamp(13px,2.1vw,24px)/1.12 system-ui;white-space:nowrap}
.fzv-paper-score b{display:grid;place-items:center;color:#142041;font-size:1.48em;border-radius:.45em;min-width:1.65em;height:1.65em;background:linear-gradient(#fff3ad,#ffbe46);box-shadow:inset 0 2px 0 white,0 2px 0 #9c5019}
.fzv-paper-score small{display:block;margin-top:.26em;font-size:.84em;color:#ffe391;letter-spacing:.02em}
@media(max-width:460px){.fzv-paper-score{left:2%;right:2%}.fzv-paper-score>div{padding:.45em .6em;gap:.4em;font-size:clamp(11px,3.36vw,15px)}}
@media(prefers-reduced-motion:no-preference){.fzv-paper-score>div{animation:fzv-arrive .24s cubic-bezier(.2,.8,.4,1.16) both}}
@keyframes fzv-arrive{from{opacity:0;transform:translateY(8px) scale(.94)}to{opacity:1;transform:none}}
.fzv-pad{position:absolute;pointer-events:auto;touch-action:none;display:flex;align-items:center;gap:8px;background:#0004;border-radius:30px;padding:8px;border:3px solid var(--c);bottom:calc(env(safe-area-inset-bottom) + 12px)}
.fzv-pad.l{left:calc(env(safe-area-inset-left) + 10px)}.fzv-pad.r{right:calc(env(safe-area-inset-right) + 10px)}
.fzv-pad button{min-width:78px;height:92px;border-radius:24px;border:4px solid #fff;background:var(--c);color:#fff;font:900 32px system-ui;box-shadow:0 6px 0 #0005;touch-action:none;user-select:none;-webkit-user-select:none;padding:0 6px}
.fzv-pad button.hit{animation:fzTap .12s}.fzv-pad button.hold{transform:translateY(4px);box-shadow:0 2px 0 #0005;filter:brightness(1.15)}
.fzv-pad button.red{background:#e0262e}.fzv-pad button.white{background:#f4f4f4;color:#333}
.fzv-pad img{width:40px;height:40px;object-fit:contain}
.fzv-bar{position:absolute;width:min(40vw,320px);height:clamp(20px,3.6vh,30px);top:clamp(66px,12vh,96px);border-radius:20px;background:linear-gradient(#0e1431,#353559);border:3px solid var(--c);box-shadow:0 0 0 2px #140d29,0 3px 6px #0005,inset 0 1px 3px #070822;overflow:hidden}
.fzv-papel{position:absolute;width:min(40vw,320px);top:calc(clamp(66px,12vh,96px) + 31px);text-align:center;white-space:nowrap;line-height:1.4;pointer-events:none}
.fzv-papel span{display:inline-block;padding:.1em .68em;border-radius:20px;background:#211b3d;color:white;border:2px solid var(--c);font-size:clamp(12px,2vmin,16px);font-weight:850;box-shadow:0 2px 5px #110b3555}
.fzv-papel strong{color:#ffdc85}
.fzv-brisa{display:block;margin:-1px auto 0;width:fit-content;color:#fff9d3;background:#134a61;padding:.15em .79em;border-radius:0 0 14px 14px;font:900 clamp(12px,1.85vmin,15px) system-ui;font-variant-numeric:tabular-nums}
.fzv-brisa:empty{display:none}
.fzv-papel.l{left:4vw}.fzv-papel.r{right:4vw}
.fzv-gliding .fzv-papel{visibility:hidden}
.fz-has-top .fzv-papel.l{top:auto;bottom:calc(env(safe-area-inset-bottom) + 163px);left:50%;transform:translateX(-50%)}
.fz-has-top .fzv-papel.r{top:calc(env(safe-area-inset-top) + 213px);left:50%;right:auto;transform:translateX(-50%)}
.fzv-bar.l{left:4vw}.fzv-bar.r{right:4vw}
.fzv-bar:before{content:'';position:absolute;inset:0 0 72%;background:repeating-linear-gradient(90deg,#fff7 0 2px,transparent 2px 10%)}
.fzv-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffffff6b,transparent 50%),linear-gradient(90deg,#46d4ff,#ffcc52);width:0}
.fzv-bar i:after{content:'';position:absolute;right:0;top:0;bottom:0;width:3px;background:#fff;box-shadow:0 0 5px #1d1147,0 0 0 1px #1d1147;z-index:1}
.fzv-bar .fzv-blanco{z-index:2;position:absolute;top:3px;bottom:3px;transform:translateX(-50%);border-radius:6px;pointer-events:none;
background:linear-gradient(90deg,#fffbd9 15.625%,#7ddff9 15.625% 28.125%,#4464c2 28.125% 71.875%,#7ddff9 71.875% 84.375%,#fffbd9 84.375%)}
.fzv-bar .fzv-blanco~i{z-index:4;background:none}
.fzv-bar .fzv-blanco~i:after{box-shadow:0 0 0 1.5px #152249,0 1px 5px #272241}
.fzv-bar .fzv-blanco~em{z-index:3;box-shadow:0 0 0 1px white}
.fzv-bar[data-centro="si"]{border-color:#fff6b8;box-shadow:0 0 0 3px #16b887,0 0 14px #ffec64}
.fzv-bar em{position:absolute;top:0;bottom:0;transform:translateX(-50%);background:linear-gradient(#9afa77,#19b981);box-shadow:0 0 0 2px white,0 0 0 5px #1166539e,0 0 9px 5px #70ffe76b;border-radius:3px}
.fzv-bar em:after{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);border:5px solid transparent;border-top-color:#14214a}

.fzv-order{position:absolute;top:92px;display:flex;gap:6px;padding:6px 10px;border-radius:16px;background:#fffe;border:3px solid var(--c);font-size:34px}
.fzv-order.l{left:3vw}.fzv-order.r{right:3vw}.fzv-order span{opacity:1;transition:.3s}.fzv-order span.ok{opacity:.25;filter:grayscale(1)}.fzv-order span.nx{transform:scale(1.25)}
@media (max-width:560px){.fzv-pad button{min-width:58px;height:74px;font-size:26px;border-radius:20px}.fzv-pad img{width:30px;height:30px}.fzv-pad.l.two{bottom:calc(env(safe-area-inset-bottom) + 108px)}.fzv-order{font-size:26px}.fzv-order.r{top:146px}}
.fz-has-top .fzv-bar.l,.fz-has-top .fzv-order.l,.fz-has-top .fzs-seq.l{top:auto!important;bottom:calc(env(safe-area-inset-bottom) + 132px);left:50%;right:auto;transform:translateX(-50%)}
.fz-has-top .fzv-bar.r,.fz-has-top .fzv-order.r,.fz-has-top .fzs-seq.r{top:calc(env(safe-area-inset-top) + 182px)!important;bottom:auto;left:50%;right:auto;transform:translateX(-50%)}
/* Sentados enfrente en un teléfono apaisado, los dos visores no
   caben en la misma columna. Cada uno sigue a su botón por su derecha. */
@media (max-height:470px) and (orientation:landscape){
  .fz-has-top .fzv-bar.l,.fz-has-top .fzv-papel.l{left:74%;width:36vw}
  .fz-has-top .fzv-bar.r,.fz-has-top .fzv-papel.r{left:26%;width:36vw}
}
.fz-has-top .fzv-wind,.fz-has-top .fzs-time{top:50%!important;transform:translate(-50%,-50%)}
.fz-has-top .fz-meters{top:50%;transform:translateY(-50%)}
.fz-has-top .fzv-order.l{left:10px;transform:none}.fz-has-top .fzv-order.r{left:auto;right:10px;transform:none}
.fz-has-top .fzs-seq.l{bottom:calc(env(safe-area-inset-bottom) + 230px)}.fz-has-top .fzs-seq.r{top:calc(env(safe-area-inset-top) + 282px)!important}
.fz-tag.fzv-balance{background:#172247;border-color:var(--c);padding:5px 7px;box-shadow:0 3px 0 #090f26;color:#fff;font:800 13px/1.2 system-ui}
#fzov .fz-tag.fzv-balance{border:2px solid var(--c);border-radius:17px;background:linear-gradient(#28324d,#121739);padding:5px 8px 8px;box-shadow:0 3px #12182f;color:#fffbe5}
.fzv-track+strong{display:block;text-align:center;margin:7px auto -3px;font:900 clamp(11px,1.55vmin,16px)/1.1 system-ui;letter-spacing:.01em;text-shadow:none}
.fzv-track+strong[data-fase="ya"]{color:#ffdb72}
.fzv-track+strong[data-fase="alto"]{color:#ffb8b1}
.fzv-track+strong[data-fase="bien"]{color:#86f4c8}
.fzv-track{position:relative;display:block;width:clamp(66px,10vw,104px);height:9px;border:1px solid #050c27;border-radius:8px;background:linear-gradient(90deg,#fc7669 15%,#ffd56c 28%,#69eabf 42% 58%,#ffd56c 72%,#fc7669 85%)}
.fzv-track:after{content:'';position:absolute;left:var(--rumbo,50%);bottom:calc(100% + 2px);transform:translateX(-50%);border:4px solid transparent;border-top:6px solid #ffed9d}
.fzv-track:before{content:'';position:absolute;left:49%;width:2%;height:100%;background:#0d354f}
.fzv-track i{position:absolute;left:var(--tilt);top:50%;transform:translate(-50%,-50%);width:6px;height:14px;background:white;border-radius:4px;box-shadow:0 0 0 2px #15213c}
.fzv-wind.fzv-gust{pointer-events:none;display:flex;align-items:center;gap:8px;top:calc(env(safe-area-inset-top) + 78px);font:900 clamp(14px,2.2vw,20px) system-ui;background:#172247ef;color:#fff3c4;border:2px solid #ffcf68;border-radius:24px;padding:5px 12px;white-space:nowrap}
/* También en la práctica aislada, reservar el centro para la ráfaga. */
#fzov .fzv-gust~.fz-clock{left:calc(env(safe-area-inset-left) + 12px);top:calc(env(safe-area-inset-top) + 66px);transform:none}
.fzv-gust svg{width:38px;height:24px}
.fzv-gust.live{background:#932935;color:white}
.fzv-gust.left{flex-direction:row-reverse}
.fzv-gust.left svg{transform:scaleX(-1)}
.fzv-wind{position:absolute;left:50%;top:150px;transform:translateX(-50%);font:900 30px system-ui;color:#fff;text-shadow:0 2px 6px #0008;background:#0003;padding:4px 16px;border-radius:16px}
`; document.head.appendChild(s); }

// botones propios por jugador (izquierda = retador, derecha = rival). down/up para mantener presionado.
// keys: teclado para pruebas en computadora (jugador 1: flechas/espacio, jugador 2: A D W / Enter)
const KEYS = [[' ', 'ArrowLeft', 'ArrowUp', 'ArrowRight'], ['Enter', 'a', 'w', 'd']];
const vsPads = (S0, btns, onDown, onUp) => { const C = X(), box = document.createElement('div'); box.className = 'fz-pads'; const hs = [0, 1].filter(i => !cpu(S0, i));
  hs.forEach((i, k) => { const el = document.createElement('div'); el.className = 'fzv-pad ' + (i ? 'r' : 'l') + (hs.length > 1 ? ' two' : ''); el.style.setProperty('--c', colOf(S0, i));
    const im = `<img src="${(C.img || C.AR().img)(S0.pl[i].c)}" alt="">`; el.innerHTML = (k ? '' : im) + btns.map((b, j) => `<button data-s="${j}" class="${b.cls || ''}">${b.t}</button>`).join('') + (k ? im : ''); box.appendChild(el);
    el.querySelectorAll('button').forEach(b => { const n = btns.length;
      const sOf = () => +b.dataset.s; let s = 0;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit', 'hold'); s = sOf(); onDown(i, s); });
      const up = (e) => { if (!b.classList.contains('hold')) return; b.classList.remove('hold'); onUp && onUp(i, s); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); }); });
  const kmap = (e) => { for (const [k, i] of [[0, hs[0]], [1, hs[1]]]) { if (i == null) continue; const j = KEYS[k].indexOf(e.key); if (j < 0) continue; const s = btns.length === 1 ? 0 : btns.length === 2 ? (j === 3 ? 1 : 0) : j === 1 ? 0 : j === 2 || j === 0 ? 1 : 2; return [i, s]; } return null; };
  const kd = (e) => { if (e.repeat) return; const m = kmap(e); if (m) onDown(m[0], m[1]); }, ku = (e) => { const m = kmap(e); if (m && onUp) onUp(m[0], m[1]); };
  // Salir a mitad de una demostración o interrumpir un duelo también
  // debe soltar las teclas que retienen la escena y sus dos personajes.
  const cierres = S0.st?.cierresMini;
  const off = () => {
    cierres?.delete(off); box.remove();
    removeEventListener('keydown', kd); removeEventListener('keyup', ku);
  };
  cierres?.add(off);
  addEventListener('keydown',kd); addEventListener('keyup',ku); ov().appendChild(box);
  return off;
};
// pads = true: va dentro de un .fz-pads para que el modo «cada quien en su aparato» (fiesta-live.js) lo mande al control de ese jugador
const el = (cls, html, c, pads) => { const e = document.createElement('div'); e.className = cls; if (c) e.style.setProperty('--c', c); e.innerHTML = html || ''; let par = ov(); if (pads) { par = document.createElement('div'); par.className = 'fz-pads'; ov().appendChild(par); e._box = par; } par.appendChild(e); const rm = e.remove.bind(e); e.remove = () => { rm(); if (e._box) e._box.remove(); }; return e; };
// escenario de lujo (fiesta-lujo.js): cielo pintado, cordilleras, Fuji, luz del momento del día y partículas
const LU = () => G.FZ_LUJO && G.FZ_LUJO.on ? G.FZ_LUJO : null;
const LJ = (st, sc, pr, o) => { const L = LU(); return L ? L.world(st, sc, pr, o) : null; };
// fondo de festival (con el escenario de lujo, los cerros de cono se cambian por cordilleras y bosques)
const backdrop = (sc, z0 = -7) => { const TH = T(), PT = G.FZ_PARTS; if (LU()) return; for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 16 - rnd(0, 6)); sc.add(h); }
  for (let k = 0; k < 6; k++) { const t = PT.tree(k % 2 === 0, rnd(1.1, 1.5)); t.position.set((k < 3 ? -1 : 1) * (6 + (k % 3) * 2.4), 0, z0 + rnd(-1, 1)); sc.add(t); } };
const lantern = (x, y, z, s = 1) => { const l = X().emojiSprite('🏮', s); l.position.set(x, y, z); return l; };
const sprite = (e, s, x, y, z) => { const o = X().emojiSprite(e, s); o.position.set(x, y, z); return o; };
const fade = (o, op) => { o.material.transparent = true; o.material.opacity = op; };
const vlook = (st, at, d, h) => { const a = st.cam.aspect || 1.5, k = a < 1.25 ? Math.max(1, Math.min(1.8, 1.1 / a) / (st.portrait ? 1.3 : 1)) : 1; st.look(at, d * k, h * (1 + (k - 1) * .6)); };
const VP = () => G.FZ_VSP, ICO = (k) => (G.FZ_VSP && G.FZ_VSP.svg[k]) || '';
// Cerrar dentro del tiempo que ya ocupaba el festejo. El último plano
// del podio lo sigue haciendo Fiesta, con el mismo ganador y sus fichas.
const planos = {
  // Elevación, desplazamiento hacia el objeto de juego (en alturas).
  avion: [.19, .16], mame: [.28, 0], tronco: [.39, 0],
  sushi: [.43, .24], koma: [.36, .29], kaze: [.23, .32],
  zen: [.18, 0], oni: [.56, 0], maneki: [.26, 0], hata: [.34, .12], janken: [.24, 0]
};
// Cada remate conserva la duración del juego. El movimiento de la cámara
// acompaña la trayectoria de la jugada, con una pausa final para leerla.
// Acento, ángulo del travelling, inicio y fin del movimiento, rótulo.
const perfiles = {
  avion:  ['#177bb1', .17, .18, .90, 'Vuelo de papel'],
  mame:   ['#bd3343',-.12, .23, .86, '¡Fuera, oni!'],
  tronco: ['#057f87', .13, .32, .94, '¡En equilibrio!'],
  sushi:  ['#c23a2f',-.16, .21, .87, 'Pedido de sushi'],
  koma:   ['#4c45c4', .22, .15, .92, 'Duelo de trompos'],
  kaze:   ['#15957d', .18, .22, .89, 'Molinetes'],
  zen:    ['#436d93', .08, .10, .96, 'Reloj zen'],
  oni:    ['#a7352d',-.20, .17, .86, 'La gran fuga'],
  maneki: ['#c0445e', .14, .28, .90, 'Ojo de gato'],
  hata:   ['#c32941',-.10, .20, .88, 'Banderas'],
  janken: ['#b8323c', .13, .24, .90, '¡Jan, ken, pon!'],
  kendo:  ['#334990',-.13, .14, .83, '¡Men!'],
  cuerda: ['#8c4231', .16, .25, .92, 'Tira y afloja'],
  karuta: ['#187859',-.17, .26, .92, 'Cartas de karuta'],
  otoshi: ['#bd4724', .18, .22, .88, 'Daruma Otoshi'],
  hane:   ['#942d84',-.19, .23, .94, 'Hanetsuki']
};
const marcaDuelo = (id,P,w) => {
  if(w<0) return 'Conservan sus fichas';
  const p=P[w], otro=P[1-w];
  const par=(clave,valor=x=>x)=>valor(p[clave])+' a '+valor(otro[clave]);
  switch(id) {
    case 'tronco': return Number.isFinite(otro.cross) ? 'Sobre el tronco' : 'Menos balanceo';
    case 'koma': return otro.fell ? 'Fuera del círculo' : 'Más impulso';
    case 'otoshi': return p.left===otro.left ? 'Desempate de precisión' : 'Piezas · '+par('left',x=>5-x);
    case 'cuerda': return 'Cinta conquistada';
    case 'sushi':
      if (p.done!==otro.done) return 'Pedidos · '+par('done');
      if (p.got!==otro.got) return 'En curso · '+par('got');
      return 'Desempate de precisión';
    case 'kaze': return p.k!==otro.k ? 'Completos · '+par('k') : p.s!==otro.s ? 'Flechas · '+par('s') : 'Flecha decisiva';
    case 'zen': if (p.pts===otro.pts && p.tot<otro.tot) return 'Error total · '+(p.tot/100).toFixed(2).replace('.',',')+' s'; break;
    case 'oni': if(p.pts!==otro.pts) return 'Resistió '+p.pts.toFixed(2).replace('.',',')+' s'; break;
  }
  return p.pts===otro.pts ? 'Desempate' : 'Puntos · '+par('pts');
};
// La marca solo informa del resultado que ya resolvió el minijuego.
// En caso de empate, saludar juntos y mantener ambas caras en el plano.
const cierreDuelo = async (id,st,P,orden,ms,opciones={}) => {
  if(st.dead) return orden;
  const w=orden.sc && orden.sc[0]===orden.sc[1] ? -1 : orden[0];
  const [color,giro,desde,hasta,titulo] = perfiles[id] || ['#872654',.1,.22,.93,'Duelo'];
  const pc=P[w]?.mon?.userData?.pc;
  const nombre=pc && G._fz?.()?.pl?.find(p=>p.c===pc)?.name;
  const tituloCorto=nombre ? '¡Gana '+nombre+'!' : titulo;
  const marca=marcaDuelo(id,P,w);
  const detalle=nombre && marca.startsWith('Puntos · ') ? titulo+marca.slice(6) : marca;
  const sello=G.FZ_EQ?.sello?.(w<0?'¡Empate!':tituloCorto,detalle,w<0?null:color);
  try {
    if(w<0){
      const quieto=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      for(const p of P) {
        if(!quieto) act(p.mon,'wave',1.45);
        p.mon.userData?.mood?.('smile',1.3);
      }
      if(!sello || !st.tween){
        await X().banner('¡Empate!<small>Los dos conservan sus fichas</small>',ms);
      }else{
        await G.FZ_EQ.cierre(st,P.map(p=>p.mon),ms,t=>{
          const k=Math.min(1,t*2800/ms);
          opciones.recoger?.(k);
          opciones.tags?.fade?.(k);
        },true);
      }
      return orden;
    }
    const rival=P[1-w].mon;
    rival.userData.mood?.('smile', .82);
    const lado=P[w].mon.position.x>0 ? -1 : 1;
    return await Z().remate(st,P,orden,ms,{
      ...opciones, gesto:'propio', toma:{desde,hasta,giro:giro*lado}
    });
  } finally { sello?.remove(); }
};
const winFx = async (st, P, w, tags, juego) => {
  if (st.dead) return;
  const C=X();
  if (w<0) {
    C.tone(523,0,.18,'sine',.06); C.tone(659,.1,.24,'sine',.05);
    if (!juego) return C.banner('¡Empate!<small>Los dos conservan sus fichas</small>',1500);
    return cierreDuelo(juego,st,P,outcome(w),1500,{tags});
  }
  const [elevacion,lateral]=planos[juego] || [.32,0];
  const ganador=P[w].mon;
  C.sfx.fan();
  return cierreDuelo(juego,st,P,outcome(w),1700,{
    tags,elevacion,espacio:ganador.position.x>0 ? -lateral : lateral,
    altura:(ganador.userData.h || 1.3)*1.48
  });
};

// ===================== VS 1) Avioncitos de papel (mantener y soltar) =====================
// Mientras los jugadores miran el aterrizaje, separar los puntos del tiro de
// los acumulados. La pista de corrección usa la distancia real al centro.
// La primera diana queda cerca. Cada vuelo aumenta el recorrido y
// reutiliza las mismas distancias de puntuación en el blanco y el visor.
const rumboPapel = (vuelo, giro) => [.42, .63, .83][vuelo] + .1*(giro-.5);
const valorPapel = d => d < .3 ? 5 : d < .7 ? 3 : d < 1.1 ? 2 : d < 1.6 ? 1 : 0;
const cargaPapel = (p, dt, meta, aire=false) => {
  // La aguja recorre ambos sentidos. Pasos de hasta 1/120 evitan que un
  // cuadro largo salte la zona lenta. Nunca fijar la potencia al centro.
  while (dt>0) {
    const paso = Math.min(dt, 1/120), vuelta = p.ph > 1;
    const cerca = Math.min(1, Math.abs(p.pow-meta)/.09);
    // El viento mueve la diana. Compensar el movimiento extra en la
    // aproximación, manteniendo el control de la suelta y el regreso.
    const ajuste=aire ? .74+.26*cerca : 1;
    p.ph = (p.ph + paso*ajuste*(.17+.6*cerca*cerca)*(vuelta && cerca < .6 ? .8 : 1)) % 2;
    p.pow = p.ph < 1 ? p.ph : 2-p.ph;
    dt -= paso;
  }
};
// El aire eleva el papel después de cruzar el remolino. Potencia cero
// nunca vuela gratis. Visor, CPU y aterrizaje consultan la misma predicción.
const corrientePapel = (r, t) => 1 + [.14,.28,.21][r] + .062*Math.max(-1,Math.min(1,1.18*Math.sin(t*1.52+r)));
// Una estrella en la franja central suma un punto de destreza. Se calcula
// al soltar y exige dos tiros consecutivos en el azul interior o el centro.
const ecoPapel = (antes,puntos) => antes>=3 && puntos>=3 ? 1 : 0;
const remolinoPapel = (st,sc,x) => {
  const TH = T(), v=[], rgb=[], a=new TH.Color(0x007284), b=new TH.Color(0x65edff);
  // Tres cintas con puntas ahusadas en una sola malla por pista.
  for (let i=0;i<3;i++) {
    const point = (k,sign) => {
      const f = k/32, theta = f*4.6 + i*2.094, radio=.83+f*.56;
      v.push(Math.cos(theta)*radio, .1+1.38*f+sign*.12*Math.sin(Math.PI*f), Math.sin(theta)*radio);
      const c = a.clone().lerp(b, f); rgb.push(c.r,c.g,c.b);
    };
    for (let k=0;k<32;k++) {
      point(k,-1); point(k+1,-1); point(k,1);
      point(k,1); point(k+1,-1); point(k+1,1);
    }
  }
  const g=new TH.BufferGeometry();
  g.setAttribute('position',new TH.Float32BufferAttribute(v,3));
  g.setAttribute('color',new TH.Float32BufferAttribute(rgb,3));
  const m = new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,side:2}));
  m.position.set(x,.08,-4); sc.add(m);
  // Finos pétalos de papel comparten la trayectoria de la espiral.
  const mariposas=new TH.InstancedMesh(new TH.PlaneGeometry(.18,.28),
    new TH.MeshBasicMaterial({map:X().canvasTex(48,64,c=>{
      c.fillStyle='#ffe5e3';c.strokeStyle='#f28380';c.lineWidth=3;
      c.beginPath();c.moveTo(24,63);c.bezierCurveTo(-4,41,-2,2,17,1);c.lineTo(24,9);c.lineTo(31,1);
      c.bezierCurveTo(50,2,52,41,24,63);c.fill();c.stroke();
    }),side:2,alphaTest:.5}),18);
  const pose=new TH.Object3D();
  for(let j=0;j<18;j++){
    const a=j*2.398,h=((j*7)%18)/18,r=.79+h*.58;
    pose.position.set(r*Math.cos(a),.15+1.33*h,r*Math.sin(a));
    pose.rotation.set(a*.26,a+1.4,h*6);
    pose.updateMatrix();mariposas.setMatrixAt(j,pose.matrix);
  }
  mariposas.frustumCulled=false;m.add(mariposas);sc.userData.kUp?.add(mariposas);
  if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    st.upd.push((t,dt)=>{m.rotation.y-=dt*1.9*m.scale.y;});
  return m;
};
const paperScore = (P, shot) => {
  const box = el('fzv-paper-score');
  P.forEach(p => {
    const d = Math.abs(p.error), cm = Math.max(1, Math.round(100 * d));
    const medida = cm < 110 ? cm + ' cm' : (cm / 100).toFixed(1).replace('.', ',') + ' m';
    const texto = p.extra ? '¡Racha! +1' : p.hit === 5 ? '¡En el centro!' : (p.error > 0 ? 'Sobran ' : 'Faltan ') + medida;
    const item = document.createElement('div');
    item.style.setProperty('--c', p.color);
    item.innerHTML = '<b>+' + (p.hit+(p.extra||0)) + '</b><span>' + texto + '<small>Total · ' + p.pts + ' ' + (p.pts === 1 ? 'punto' : 'puntos') + '</small></span>';
    box.appendChild(item);
  });
  box.setAttribute('aria-label', 'Resultado del tiro ' + shot);
  return box;
};

// En vez de concentrar la ráfaga en el fuselaje, iluminar la periferia.
// Una malla por aterrizaje, retirada por Stage al acabar el pulso.
const paperHalo = (st, p) => {
  const TH = T(), geo = new TH.BufferGeometry(), pos = [];
  const point = (a,r) => pos.push(Math.cos(a)*r,0,Math.sin(a)*r);
  const n = p.hit === 5 ? 18 : 12;
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n, b = a + .25, r = i % 2 ? .85 : .98;
    point(a,.76); point(b,.76); point(a,.73);
    point(a,.73); point(b,.76); point(b,.73);
    point(a-.065,r); point(a,r+.18); point(a+.065,r);
    point(a-.065,r); point(a,r-.07); point(a+.065,r);
  }
  geo.setAttribute('position', new TH.Float32BufferAttribute(pos,3));
  const mat = new TH.MeshBasicMaterial({ color: p.hit >= 3 ? 0xffdf51 : 0xfff9de, side: 2, transparent: true, depthWrite: false });
  const pulse = new TH.Mesh(geo, mat);
  pulse.position.copy(p.pl.position).setY(.239); st.s.add(pulse);
  const t0 = performance.now();
  st.fx.push({ obj:pulse, upd: now => {
    const k = Math.max(0, (now-t0)/680);
    if (k >= 1) return false;
    pulse.scale.setScalar(1 + (p.hit ? .82 : .36) * k * (2-k));
    pulse.rotation.y = k * .23; mat.opacity = 1-k*k;
    return true;
  } });
};

// Viento filtrado con semilla propia. El redoble sigue la fase real del vuelo, también al pausar.
const flightSound = C => {
  const ac = C.ac && C.ac();
  if (!ac) return () => {};
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * .4), ac.sampleRate);
  const samples = buffer.getChannelData(0), rand = seeded(846);
  for (let j = 0; j < samples.length; j++) samples[j] = 2 * rand() - 1;
  const air = ac.createBufferSource(), filter = ac.createBiquadFilter(), gain = ac.createGain();
  air.buffer = buffer; air.loop = true; filter.type = 'bandpass'; filter.Q.value = .85;
  gain.gain.value = 0; air.connect(filter).connect(gain).connect(ac.destination); air.start();
  let beat = 0;
  return k => {
    const now = ac.currentTime;
    if (k >= 1) { gain.gain.setTargetAtTime(0, now, .02); air.stop(now + .1); return; }
    filter.frequency.setTargetAtTime(440 + 970 * Math.sin(Math.PI * k), now, .06);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(K.sfx && K.sfx.on ? .14 * Math.sin(Math.PI * k) : 0, now, .04);
    gain.gain.setTargetAtTime(0, now + .09, .05);
    const b = Math.floor(15 * k * k);
    if (b > beat) { beat = b; C.tone(b % 2 ? 171 : 195, 0, .12, 'sine', .035 + k * .06, 66); }
  };
};

// El vuelo no decide puntos. Los dos destinos están fijados antes del primer fotograma.
const glidePaper = async (st, P, lanes, lz, onLand, ultimo) => {
  const TH = T(), C = X(), post = st.post, root = ov();
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.kFzCam === '0';
  const from = st.cam.position.clone(), at = st.camAt.clone(), home = st.camT.clone();
  const eye = new TH.Vector3(), focus = new TH.Vector3();
  const smooth = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const track = (center, pos, u) => {
    st.camAt.lerpVectors(at, center, u); st.camP.lerpVectors(from, pos, u); st.camT.copy(st.camP);
  };
  const sound = flightSound(C);
  const segunda=ultimo ? Z().contraplano?.(st,P.map(p=>p.pl)) : null;
  const pose = P.map(({pl}) => ({y:pl.position.y,x:pl.rotation.x,z:pl.rotation.z}));
  let score;
  root.classList.add('fzv-gliding');
  if (!still) st.post = null;
  try {
    C.sfx.jump && C.sfx.jump(); P.forEach(p => act(p.mon, 'jump', .8));
    try {
      await st.tween(still ? 1700 : 2520, k => {
        const wing = Math.sin(Math.PI * k), land = smooth((k - .78) / .22);
        const u = 1 - (1 - k) ** 1.42, zoom = still ? 0 : smooth(k / .34);
        P.forEach((p, i) => {
          const bank = still ? 0 : Math.sin(k * 7 + i * 1.6) * wing;
          const x = lanes[i] + (i ? -.3 : .3) * (1 - smooth(k / .25)) + bank * .22;
          // La quilla se apoya sobre la diana, su cuerda o el papel de la pista.
          const base = Math.abs(p.error) < 1.6 ? .14 : Math.abs(p.error) < 1.78 ? .215 : .035;
          const release = smooth(k/.11);
          const lift = !still && p.lift ? p.lift * smooth((k-.16)/.28) * (1-smooth((k-.44)/.42)) : 0;
          const y = lift + pose[i].y + (base + .132 - pose[i].y) * k + wing * (1.6 + p.pow * 1.5);
          p.pl.position.set(x, y, -.9 + (lz[i] + .9) * u);
          const pitch = (.32 - .32 * k - .48 * smooth((k - .43) / .36)) * (1 - land);
          p.pl.rotation.set(pose[i].x*(1-release) + pitch*release + lift*.17*Math.sin(7*k), -.12*bank, pose[i].z*(1-release) + .31*bank);
          p.pl.scale.setScalar(1.05 + .74 * zoom * (1 - land));
          if (p.trail) {
            p.trail.visible = !still && k < .97;
            if (p.trail.visible) {
              p.trail.userData.push(p.pl, k); p.trail.material.opacity = .86 * wing;
            }
          }
        });
        if (!still) {
          // Una pasada rasante, luego una vista elevada del impacto. Al
          // separar los tiros, la cámara se abre con la distancia proyectada
          // de cada avión, no con la potencia de quien va ganando.
          const a = P[0].pl.position, b = P[1].pl.position;
          const reveal = smooth((k - .53) / .45);
          focus.lerpVectors(a, b, .5);
          focus.y += .15 * (1 - reveal);
          const yaw = .115 * Math.sin(k * Math.PI * 2) * wing;
          const tilt = .325 + .69 * reveal;
          const cos = Math.cos(tilt), sin = Math.sin(tilt), sx = Math.sin(yaw), cx = Math.cos(yaw);
          const f = Math.tan(st.cam.fov * Math.PI / 360);
          let d = 5.5;
          for (const p of P) {
            const v = p.pl.position;
            const x = v.x - focus.x, y = v.y - focus.y, z = v.z - focus.z;
            const lateral = Math.abs(x * cx - z * sx), front = x * sx + z * cx;
            const alto = Math.abs(y * cos - front * sin), depth = front * cos + y * sin;
            const margen = .53 * p.pl.scale.x + .24 + .94 * reveal;
            d = Math.max(d, depth + Math.max((lateral + margen) / (f * st.cam.aspect * .9), (alto + .95 + .76 * reveal) / (f * .71)));
          }
          eye.set(sx * cos * d, sin * d, cx * cos * d).add(focus);
          track(focus, eye, zoom);
        }
        segunda?.tomar(k*2.52);
        if (ultimo && k>.58 && k<.62) st.toma?.preparar?.(1450);
        if (k < 1) sound(k);
      }, x => x);
    } finally { sound(1); }
    score = onLand();
    if (!still) P.forEach(p => paperHalo(st,p));
    await sleep(still ? 1320 : 920);
    if(segunda && Math.abs(P[0].pts-P[1].pts)<=1 && P.some(p=>p.hit)){
      score?.remove();
      await segunda.ver('Vuelo final',{giro:-.88,elevacion:.36,margen:1.22});
    }
    if (!still) {
      await st.tween(790, k => track(focus, eye, 1 - k));
    }
  } finally {
    if (!still) { st.post = post; st.camAt.copy(at); st.camP.copy(home); st.camT.copy(home); }
    score?.remove();
    root.classList.remove('fzv-gliding');
  }
};
DUEL.avion = { n: 'Avioncitos de Papel', e: '', noDress: true, d: 'Mantén presionado tu botón para cargar la fuerza y suéltalo cuando la barra llegue a la marca verde. Tu avión de papel volará hasta el blanco. Cuanto más cerca caiga, más puntos. Son 3 tiros y el viento mueve la marca cada vez.', how: () => 'Mantén y suelta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#7cc8ff', '#d4efff', '#fff6e0'); st.setScene(sc); F.floor(sc, 0x9fd36a, 120); backdrop(sc, -9);
    const LX = [-2.2, 2.2], P = [], aire = st.edicion==='d:avion';
    const washi = i => LU() ? C.canvasTex(128, 1024, (g, W, H) => {
      const color = colOf(S0,i), rand = seeded(204 + i);
      g.scale(.5, 1); W = 256;
      g.fillStyle = '#f6efdf'; g.fillRect(0, 0, W, H); for (let k = 0; k < 900; k++) { g.strokeStyle = `rgba(${150 + rand() * 60},${130 + rand() * 50},${100 + rand() * 40},.18)`; g.lineWidth = 1; const x = rand() * W, y = rand() * H, a = rand() * 6.3, l = 6 + rand() * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      g.fillStyle = color; g.fillRect(0, 0, 14, H); g.fillRect(W - 14, 0, 14, H); g.fillStyle = '#d9a63a'; g.fillRect(16, 0, 4, H); g.fillRect(W - 20, 0, 4, H); g.fillStyle = color; g.globalAlpha = .18;
      for (let y = 6; y < H; y += 66) {
        g.beginPath(); g.moveTo(92,y+15); g.lineTo(128,y); g.lineTo(164,y+15);
        g.lineTo(164,y+20); g.lineTo(128,y+5); g.lineTo(92,y+20); g.fill();
      } }) : null;
    for (let i = 0; i < 2; i++) { const papel = washi(i); const lane = mesh(new TH.BoxGeometry(3, .03, 26), papel ? new TH.MeshStandardMaterial({ map: papel, roughness: .9 }) : Mt(i ? 0xe8f3d8 : 0xf3ead8)); lane.position.set(LX[i], .02, -11); sc.add(lane);
      let tg; if (VP()) { tg = VP().target(); sc.add(tg); } else { tg = new TH.Group(); sc.add(tg); [[1.5, 0xffffff], [1.05, 0x3d8bff], [.6, 0xffd45a], [.25, 0xe0262e]].forEach(([r, c], k) => { const d = mesh(new TH.CylinderGeometry(r, r, .04, 32), Mt(c)); d.position.y = .05 + k * .012; tg.add(d); }); }
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(LX[i] + (i ? .55 : -.55), 0, -.6); mon.rotation.y = Math.PI; mon.userData.noFace = true; sc.add(mon); // mira a la diana, no a la pantalla
      let pl, trail = null; if (VP()) { pl = VP().plane(colOf(S0, i), i); pl.scale.setScalar(1.05); trail = VP().trail(colOf(S0, i)); sc.add(trail); }
      else { pl = new TH.Group(); const wing = new TH.BufferGeometry(); wing.setAttribute('position', new TH.Float32BufferAttribute([0, 0, -.5, -.35, 0, .3, 0, .06, .3, 0, 0, -.5, .35, 0, .3, 0, .06, .3], 3)); wing.computeVertexNormals();
      const pm = new TH.Mesh(wing, new TH.MeshStandardMaterial({ color: [0xff8aa8, 0x8ab4ff][i], side: 2, roughness: .7 })); pm.castShadow = true; pl.add(pm); pl.scale.setScalar(.9); } sc.add(pl);
      // La línea de caída recorre la propia pista y deja libre el centro de la diana.
      const guia = new TH.Mesh(new TH.BoxGeometry(2.8, .035, .13), new TH.MeshBasicMaterial({color:0x2d335e}));
      guia.visible = false; sc.add(guia);
      P.push({ mon, tg, pl, trail, guia, color: colOf(S0, i), pts: 0, pow: 0, hold: false, done: false, land: null, cpu: cpu(S0, i), lane }); }
    if (aire) {
      const paleta=C.canvasTex(128,512,g=>{
        // Distancia real al blanco traducida a las cuatro bandas de puntos.
        for(const [r,c] of [[1.6,'#ffeab9'],[1.1,'#1764a5'],[.7,'#04a58b'],[.3,'#ffbb1c']]){
          g.fillStyle=c;g.fillRect(0,256-r*160,128,320*r);
        }
        g.textAlign='center';g.textBaseline='middle';g.font='900 47px system-ui';
        for(const [x,v] of [[0,5],[.5,3],[.9,2],[1.35,1]])for(const d of x?[-1,1]:[1]){
          g.fillStyle=v===5||v===1?'#322048':'#fff9da';g.fillText(v,64,256+x*d*160);
        }
      });
      const panel=new TH.PlaneGeometry(.48,3.2),mt=new TH.MeshBasicMaterial({map:paleta});
      P.forEach((p,i)=>{
        p.remolino=remolinoPapel(st,sc,LX[i]);
        p.escala=new TH.Mesh(panel,mt);
        p.escala.rotation.x=-Math.PI/2;
        sc.add(p.escala);
      });
    }
    const FAR = 16, z0 = -1.2; // poder 1 = 16 m
    // El tanteo permanece junto a cada medidor. No depende de la proyección
    // de la cámara mientras vuelve del aterrizaje, ni cruza por la diana.
    const barras = P.map((p,i)=>{
      const lado=i?'r':'l', color=colOf(S0,i);
      const puntos=el('fzv-papel '+lado,'',color);
      const viento = aire ? document.createElement('b') : null;
      if (viento) viento.className='fzv-brisa';
      const barra=el('fzv-bar '+lado,'<b class="fzv-blanco" style="width:20%"></b><i></i><em style="width:3.75%"></em>',color);
      const blanco=barra.querySelector('b'), centro=barra.querySelector('em'), cursor=barra.querySelector('i');
      // La franja de cinco puntos mide 60 cm, la diana completa 3,2 m.
      const situar=(meta,factor)=>{
        blanco.style.left=centro.style.left=100*meta/factor+'%';
        blanco.style.width=20/factor+'%';
        centro.style.width=3.75/factor+'%';
      };
      return {barra,cursor,situar,puntos,viento};
    });
    const marcar=(i,r)=>{
      barras[i].puntos.innerHTML='<span>Vuelo '+(r+1)+'/3 · <strong>'+P[i].pts+' pts</strong></span>';
      st.grada?.colocar(i,barras[i].puntos.firstElementChild);
      if (aire) barras[i].puntos.append(barras[i].viento);
    };
    const off = vsPads(S0, [{ t: ICO('plane') || 'Lanzar' }], (i) => { const p = P[i]; if (p.done || p.hold || !p.open) return; p.hold = true; p.pow = 0; C.tone(330, 0, .08, 'sine', .04); }, (i) => { const p = P[i]; if (!p.hold) return; p.hold = false; p.done = true; });
    const aviso = G.FZ_AVISO_DUELO(S0);
    const runway = new TH.Vector3(0, .8, -7);
    let aspect;
    const frameLaunch = () => {
      if (aspect === st.cam.aspect) return;
      aspect = st.cam.aspect;
      // Los lanzadores, a ±2,75 m del eje, también deben caber al girar el teléfono.
      const dist = 6.4 + 3.9 / (Math.tan(st.cam.fov * Math.PI / 360) * aspect);
      st.look(runway, Math.max(13, dist / (st.portrait ? 1.3 : 1)), 4.5);
      st.camP.copy(st.camT);
    };
    frameLaunch();
    // escenario: mañana de verano del Día del Niño, koinobori al viento, arrozales que reflejan el cielo y el Fuji
    const lx = LJ(st, sc, 'natsu', { c: new TH.Vector3(0, 0, -9), fujiTh: .3 }); if (lx) { const L = LU();
      if (VP()?.meadow) sc.add(VP().meadow(seeded(799)));
      L.forest(lx, 'sakura', [[-3.2,-29,.92],[2.6,-26,.78],[6.5,-32,1.08],[-9,-26,.86]]);
      [[-6.4, -15], [6.6, -19]].forEach(([x, z]) => L.koinobori(lx, x, z, 7.5));
      L.forest(lx, 'sakura', [[-6.2, -3.5, 1.15], [6.4, -6, 1.25], [-7.8, -10.5, 1.3], [-5.6, -25, 1.2], [8.2, -12, 1.1]].map(([x, z, s2]) => [x, z, s2]));
      L.forest(lx, 'cedar', L.scatter(lx, 30, -1, 1, 42, 75, 1.2, 1.9)); L.forest(lx, 'pine', [[-9.5, -1, 1.3], [10, -2, 1.4], [-12, -18, 1.6], [12.5, -24, 1.5]]);
      [[-15.5, -14], [15.5, -14]].forEach(([x, z]) => { L.lake(lx, x, z, 11, 30, { deep: '#3b6a58', y: .015 }); [-1, 1].forEach(sd => { const bund = mesh(new TH.BoxGeometry(11.6, .14, .35), Mt(0x7a8a4a, { roughness: 1 })); bund.position.set(x, .06, z + sd * 15.1); sc.add(bund); }); });
      L.village(lx, 9, -1, 1, 46, 72); }
    await C.countdown();
    for (let r = 0; r < 3; r++) { const tgt = rumboPapel(r, Math.random()); const tz = z0 - tgt * FAR;
      P.forEach((p, i) => {
        p.factor = 1; p.lift = 0; p.brisa=null;
        if (aire) {
          p.escala.position.set(LX[i]+(i?1:-1)*1.99,.09,tz);
          p.remolino.visible=true;
          p.remolino.position.z=z0-tgt*FAR*.46;
        }
        p.tg.position.set(LX[i], 0, tz); p.pow = 0; p.ph = 0; p.done = false; p.hold = false; p.open = true; p.pl.position.set(LX[i] + (i ? -.3 : .3), 1.1, -.9); p.pl.rotation.set(0, 0, 0); p.pl.scale.setScalar(1.05); p.pl.visible = true; if (p.trail) { p.trail.userData.reset(p.pl.position); p.trail.visible = false; } p.centro = false; barras[i].barra.dataset.centro = 'no'; barras[i].situar(tgt,1); marcar(i,r); p.cpuT = rnd(.9, 1.6); });
      C.banner(aire ? `Tiro ${r+1} · El viento alarga el vuelo` : `Tiro ${r + 1} de 3 · el blanco está a ${(tgt * FAR).toFixed(1).replace('.', ',')} m`, 1300);
      // fase de carga: la barra sube mientras mantienes; si te pasas de 1 vuelve a bajar
      await F.runLoop(st, (t, dt) => {
        frameLaunch();
        P.forEach((p, i) => {
          if (aire && !p.done) {
            p.factor = corrientePapel(r,t);
            p.remolino.scale.y = .64+(p.factor-1)*1.6;
            p.remolino.scale.x=p.remolino.scale.z=.86;
            const brisa = Math.round((p.factor-1)*100);
            if (brisa!==p.brisa) {
              p.brisa=brisa;
              barras[i].viento.textContent=(p.hit>=3?'Racha +1 · ':'Viento +')+brisa+' %';
            }
            barras[i].situar(tgt,p.factor);
          }
          const meta = tgt/p.factor;
          if (p.hold) cargaPapel(p,dt,meta,aire);
          barras[i].cursor.style.width = p.pow*100 + '%';
          if (p.cpu && !p.done) {
            if (!p.hold && t > p.cpuT * .5) {
              p.hold = true; p.pow = 0;
              p.cpuAim = Math.min(.96,tgt + G.FZ_K(p.cpu,'e',rnd(-.09,.09)));
            }
            if (p.hold && p.pow*p.factor >= p.cpuAim) { p.hold = false; p.done = true; }
          }
          const center = Math.abs(p.pow*p.factor-tgt)*FAR < .3;
          if (p.centro !== center) {
            p.centro = center; barras[i].barra.dataset.centro = center ? 'si' : 'no';
            if (center && !p.cpu) C.tone(870,0,.08,'sine',.035);
          }
          p.guia.visible = p.hold && !p.cpu;
          p.guia.position.set(LX[i], .18, z0 - p.pow * p.factor * FAR);
          p.guia.material.color.set(center ? 0x0a9668 : 0x2d335e);
          if (p.done) aviso(i,'Listo','bien');
          else if (!p.hold) aviso(i,'Mantén');
          else if (center) aviso(i,'¡Suelta!','ya');
          else aviso(i, p.pow > meta ? (p.ph > 1 ? 'Regresa' : 'Espera') : p.ph > 1 ? 'Espera' : 'Carga');
          // El papel toma la corriente al cargar y se centra antes de despegar.
          p.pl.rotation.x = p.pow * .19;
          p.pl.rotation.z = Math.sin(t*4+i)*p.pow*.085;
          p.pl.position.y = 1.1 + p.pow*.14;
        });
        if (t > 9) P.forEach(p => { p.hold = false; p.done = true; }); return P.every(p => p.done); });
      P.forEach(p => { p.open = false; p.guia.visible = false; });
      // vuelo: los dos a la vez
      await sleep(250);
      const lz = P.map(p => z0 - p.pow * p.factor * FAR);
      if (aire) P.forEach(p=>{
        p.lift = Math.min(1,p.pow*2.8)*(p.factor-1)*3.6;
      });
      P.forEach((p, i) => { p.error = tz - lz[i]; });
      await glidePaper(st, P, LX, lz, () => {
        P.forEach((p, i) => { const d = Math.abs(p.error); const s = valorPapel(d);
          p.extra=aire?ecoPapel(p.hit,s):0;
          p.hit = s; p.pts += s+p.extra; marcar(i,r);
          st.grada?.dar(i,s>=3?'triunfo':s?'alegria':'pena');
          // Pequeño abanico a favor del ajuste si falta o sobra fuerza.
          const marca=p.pl.position.clone().setY(.19);
          G.FZ_TRAZO?.(st,marca,s>=3?'viento':'abanico',s===5?0xffb51a:s?0x74ecff:0xff8050,
            s>=3?1.12:.8,true,p.error>0?Math.PI/2:-Math.PI/2);
          if (s >= 3) act(p.mon, 'cheer', 1.4); });
        if (aire) P.forEach(p=>{p.remolino.visible=false;});
        G.FZ_OIDO?.marcador?.(P, 'pts');
        const best = Math.max(...P.map(p => p.hit));
        if (r===2 && best) {
          const a = P[0].pl.position, b = P[1].pl.position;
          const [s1,s2]=P.map(p=>p.hit+p.extra);
          const hit = s1===s2 ? null : s1>s2 ? a : b;
          st.toma?.destacar?.('Tercer vuelo', s1+' a '+s2+' en el tiro', hit,5);
        }
        if (best) C.sfx.coin(best);
        return paperScore(P, r + 1);
      }, r===2);
      await sleep(980);
    }
    off(); barras.forEach(({barra,puntos}) => {barra.remove();puntos.remove();}); const w = P[0].pts === P[1].pts ? -1 : P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w, null, 'avion'); P.forEach(p => { p.pl.userData.dispose && p.pl.userData.dispose(); if (p.trail) { p.trail.geometry.dispose(); p.trail.material.dispose(); } }); return end(P); } };

// ===================== VS 2) Mamemaki: ¡fuera oni! (tres ventanas) =====================
// El orden de las rendijas no depende de si aparece un oni o la buena suerte.
// Primero ventanas completas, luego alternan hojas y por fin asoman media cara.
const sesgoOni = (t, w, orden) => {
  if (t < 6 || (t < 12 && orden % 2 === 0) || (t >= 12 && orden % 4 === 0)) return 0;
  const signo = (orden + 3*w + Math.floor(t)) % 2 ? -1 : 1;
  return signo * (t < 12 ? .58 : .86);
};
const visibleOni = W => !W.pending && (W.kind === 'oni' || W.kind === 'good') &&
  W.open > (W.sesgo ? .68 : .5) && Math.abs((W.spin || 0) - .5) >= .15;
const abrirShoji = W => {
  const izq = 1 - .91*W.open*(1 - Math.max(0, W.sesgo)),
        der = 1 - .91*W.open*(1 + Math.min(0, W.sesgo));
  // La arista de fuera nunca rebasa el marco ni la ventana contigua.
  W.sh.scale.x = izq; W.sh2.scale.x = der;
  W.sh.position.x = -.56 + .28*izq; W.sh2.position.x = .56 - .28*der;
};
DUEL.mame = { n: '¡Fuera, Oni!', e: '', noDress: true, d: 'Lanza frijoles al oni rojo o azul. Evita la máscara blanca de Otafuku. Algunas ventanas solo dejan ver media cara. Si aparece el aro, espera al giro. Tras tres aciertos seguidos el amuleto reduce el castigo. Gana quien saque más oni en 20 segundos.', how: () => 'Rojo o azul, lanza. Blanca, espera.',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#ffb36b', '#ffe0c0', '#fff4e4'); st.setScene(sc); F.floor(sc, 0xc9a06a, 80); backdrop(sc, -9);
    const HX = [-2.6, 2.6], P = [], rand = seeded(ri(1e9));
    // Paneles shōji y friso de olas seigaiha compartidos por las dos casas.
    const paper = Mt(0xffffff, { roughness: .92, map: C.canvasTex(128, 256, c => {
      const grad = c.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#ffe2ae'); grad.addColorStop(.4, '#fff4d3'); grad.addColorStop(1, '#ffc087');
      c.fillStyle = grad; c.fillRect(0, 0, 128, 256);
      c.fillStyle = '#93462a';
      for (let y = 0; y <= 256; y += 64) c.fillRect(0, y - 3, 128, 6);
      for (const x of [0, 64, 128]) c.fillRect(x - 3, 0, 6, 256);
      c.strokeStyle = '#562339'; c.lineWidth = 14; c.strokeRect(0, 0, 128, 256);
    }) });
    const waves = Mt(0xffffff, { map: C.canvasTex(512, 96, c => {
      c.fillStyle = '#263357'; c.fillRect(0, 0, 512, 96); c.lineWidth = 2;
      for (let j = 0; j < 5; j++) for (let x = -32 + (j % 2) * 32; x <= 544; x += 64) {
        for (let r = 32; r > 0; r -= 8) {
          c.beginPath(); c.arc(x, j * 24 + 32, r, Math.PI, 2 * Math.PI);
          c.fill(); c.strokeStyle = r === 32 ? '#d49c57' : '#5a799b'; c.stroke();
        }
      }
    }) });
    const beam = Mt(0x862d29), trim = Mt(0xffbd53), hoop = new TH.RingGeometry(.85, 1, 32);
    for (let i = 0; i < 2; i++) { const h = new TH.Group(); h.position.set(HX[i], 0, -2.4); sc.add(h);
      h.add(mesh(new TH.BoxGeometry(4.2, 2.3, .6), Mt(0x71362b), 0, 1.15, 0));
      // Girar la geometría antes de estrecharla evita un alero diagonal.
      const tiles = Mt(0x344366, { flatShading: true });
      const roof = mesh(new TH.ConeGeometry(3.3, 1.16, 4).rotateY(Math.PI/4), tiles, 0, 2.92, 0);
      roof.scale.z = .36; h.add(roof);
      h.add(mesh(new TH.BoxGeometry(4.68, .13, 1.7), tiles, 0, 2.34, 0));
      h.add(mesh(new TH.BoxGeometry(4.57, .042, 1.72), trim, 0, 2.27, 0));
      h.add(mesh(new TH.SphereGeometry(.115, 12, 8), trim, 0, 3.46, 0));
      h.add(mesh(new TH.PlaneGeometry(4.18, .71), waves, 0, .36, 1.015));
      for (const y of [.67, 1.89, 2.24]) {
        h.add(mesh(new TH.BoxGeometry(4.36, .13, .16), beam, 0, y, .95));
        h.add(mesh(new TH.BoxGeometry(4.38, .026, .17), trim, 0, y+.055, .95));
      }
      // Las jambas tapan los cantos laterales y la junta de cada shōji.
      const poste = new TH.BoxGeometry(.20, 1.14, .78);
      for (const x of [-1.95, -.65, .65, 1.95]) h.add(mesh(poste, beam, x, 1.28, .675));
      const wins = [-1.3, 0, 1.3].map(x => {
        const g = new TH.Group(); g.position.set(x, 1.25, .31); h.add(g);
        g.add(mesh(new TH.BoxGeometry(1.19, 1.14, .05), Mt(0x261731)));
        // El relieve de la máscara gira en una cavidad, siempre detrás del
        // papel. El soporte compensa la perspectiva sin mover los paneles.
        const soporte = new TH.Group(); soporte.position.z = .35; soporte.scale.z = .36;
        g.add(soporte);
        const sh = mesh(new TH.BoxGeometry(.56, 1.09, .06), paper, -.28, 0, .68);
        const sh2 = mesh(sh.geometry, paper, .28, 0, .68);
        const flash = new TH.Mesh(hoop, new TH.MeshBasicMaterial({ color: 0xffec8b, transparent: true, depthWrite: false }));
        flash.visible = false; flash.position.set(0, .04, .74); g.add(sh, sh2, flash);
        // máscaras 3D propias (fiesta-mascaras.js): oni rojo, oni azul y Otafuku; se muestra una a la vez
        const face = new TH.Group(); face.visible = false; soporte.add(face); const mk = {}; ['aka', 'ao', 'okame'].forEach(k => { mk[k] = G.FZ_MASK(k); mk[k].visible = false; face.add(mk[k]); }); face.userData.mk = mk;
        return { g, sh, sh2, flash, face, soporte, sesgo: 0, open: 0, kind: null }; });
      h.add(lantern(-2.3, 2.2, .4, .7), lantern(2.3, 2.2, .4, .7));
      const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.position.set(HX[i], 0, 1.4); mon.rotation.y = Math.PI; mon.userData.tagY = st.portrait ? -.02 : .2; sc.add(mon); // marcador a los pies: arriba tapaba las ventanas (Mario)
      // Tres cierres de bronce bajo los shōji anticipan el amuleto protector.
      const sellos = [-1,0,1].map(a => {
        const sello = new TH.Mesh(new TH.CircleGeometry(.12,8),new TH.MeshBasicMaterial({color:0x44334f}));
        sello.position.set(a*.42,2.07,1.05); h.add(sello); return sello;
      });
      P.push({ h, wins, mon, pts: 0, stun: 0, cpu: cpu(S0, i), cool: 0, limpias:0, sellos }); }
    const tags = F.tags(st, P.map(p => p.mon), 'fz-tfoot'); P.forEach((p, i) => tags.set(i, 'Oni · 0'));
    // misma secuencia para los dos: [tiempo, ventana, tipo, vida, modo, color, vuelta]. Cada vez más rápido y errático (pedido de Mario).
    // modo 0 normal, 1 amago (se asoma a medias, se esconde y luego sale), 2 se mueve de lado a lado, 3 se da la vuelta (oni ⇄ Otafuku).
    // Cada ventana queda apartada hasta que su máscara termina: nunca se encima nada, así los dos reciben exactamente lo mismo.
    const seq = [], busy = [0, 0, 0]; let tt = .9; while (tt < 19.3) { const q = tt / 20, free = [0, 1, 2].filter(w => busy[w] <= tt);
      const n = free.length > 1 && tt > 5 && rand() < ((st.edicion==='d:mame') ? .82 : .15 + q * .3) ? 2 : 1;
      for (let j = 0; j < n && free.length; j++) { const w = free.splice(Math.floor(rand() * free.length), 1)[0], good = rand() < .24, r = rand();
        const mode = tt < 3 ? 0 : r < .2 ? 1 : r < .5 ? 2 : r < .64 && tt > 7 ? 3 : 0; let life = Math.max(.42, .85 - q * .4 + rand() * .25) + ((st.edicion==='d:mame') && n===2 ? .24 : 0); if (mode === 1) life += .5; if (mode === 3) life = Math.max(life, 1.15);
        seq.push([tt, w, good ? 'good' : 'oni', life, mode, rand() < .5 ? 'aka' : 'ao', life * (.4 + rand() * .2)]); busy[w] = tt + life + .5; }
      tt += Math.max(.2, .5 - q * .28 + rand() * .28); }
    // El primer frijol resuelve la jugada. Los otros dos son la estela del lanzamiento.
    const flights = new Set();
    const pierdeOni = p => Math.min(p.limpias >= 3 ? 1 : 2,p.pts);
    const avisoRacha = p => (p.limpias >= 3 ? 'Amuleto' : 'Oni') + ' · ' + p.pts;
    const hit = (i, w) => {
      const p = P[i]; if (!run || p.stun > 0 || p.cool > 0) return;
      if (Math.abs((p.wins[w].spin || 0) - .5) < .15) return;
      p.cool = .18; p.mon.userData.lean = .3;
      const W = p.wins[w], from = p.mon.position.clone().setY(1.2);
      // Reserva al ocupante visible, nunca a quien entre durante el vuelo.
      // Si la máscara está de canto no se distingue la cara. Nadie
      // gana puntos ni recibe un bloqueo por tocar durante ese instante.
      const target = visibleOni(W) ? W.kind : null;
      if (target) W.pending = true;
      const to = p.h.position.clone().add(new TH.Vector3(W.g.position.x + (target ? .2*W.sesgo : 0), 1.25, 1.06));
      for (let k = 0; k < 3; k++) {
        const b = mesh(new TH.SphereGeometry(.07, 8, 6), Mt(0xd9b45a)); sc.add(b);
        const offset = new TH.Vector3(rnd(-.15, .15), rnd(-.1, .1), 0);
        const shot = st.tween(220 + k * 30, q => {
          b.position.lerpVectors(from, to, q).addScaledVector(offset, q); b.position.y += Math.sin(q * Math.PI) * .6;
        }).then(() => {
          sc.remove(b); b.geometry.dispose(); b.material.dispose(); flights.delete(shot);
          if (k !== 0) return;
          if (target) W.pending = false;
          if (target === 'oni') {
            W.kind = 'hit'; W.hitT = 0; p.pts++; st.grada?.dar(i,'alegria'); p.limpias = (p.limpias || 0) + 1;
            // Golpe de madera y dos notas cortas en la escala pentatónica.
            const note = W.col === 'ao' ? 587 : 784;
            C.tone(234, 0, .09, 'triangle', .08, 92);
            C.tone(note, .02, .15, 'sine', .075);
            C.tone(note * 1.5, .085, .18, 'sine', .045);
            st.burst(W.face.getWorldPosition(new TH.Vector3()), ['#ffd45a', W.col === 'ao' ? '#83efff' : '#ff8364', '#fff'], 12, { spd: 2.4, size: .2, life: 340 });
            // Las dos primeras capturas preparan el amuleto. La tercera lo sella.
            const punto=W.face.getWorldPosition(new TH.Vector3());
            G.FZ_TRAZO?.(st,punto,p.limpias===3?'flor':'corte',p.limpias===3?0xffcf34:W.col==='ao'?0x60e2ff:0xff7258,
              p.limpias===3?.91:.56,false,p.limpias*.3);
            if (p.limpias === 3) {
              C.tone(1174,.12,.17,'sine',.042);
              act(p.mon,'cheer',.55);
            }
            tags.set(i, avisoRacha(p));
          } else if (target === 'good') {
            W.kind = 'sad'; W.hitT = 0;
            const loss = pierdeOni(p);
            p.limpias = 0;
            p.pts -= loss; p.stun = .8; st.grada?.dar(i,'pena'); C.sfx.lose(); act(p.mon, 'fall', .9);
            tags.set(i, (loss ? '−' + loss : 'Bloqueo') + ' · ' + p.pts);
          } else {
            // Un tiro al vacío rompe la cadena. El amuleto ya obtenido
            // queda guardado hasta tocar la máscara blanca.
            if (p.limpias < 3) p.limpias = 0;
            C.tone(200, 0, .05, 'sine', .03);
          }
          if (target) G.FZ_OIDO?.marcador?.(P, 'pts');
          tags.place();
        });
        flights.add(shot);
      }
    };
    const windows = ['Izquierda', 'Centro', 'Derecha'].map((label, i) => ({
      t: `<svg role="img" aria-label="${label}" viewBox="0 0 32 32" width="28" height="28" style="vertical-align:middle;pointer-events:none" fill="currentColor">${i === 1 ? '<circle cx="16" cy="16" r="9"/>' : '<path d="M22 4L8 16L22 28Z" transform="rotate(' + (i ? 180 : 0) + ' 16 16)"/>'}</svg>`
    }));
    let run = false; const off = vsPads(S0, windows, hit), aviso = G.FZ_AVISO_DUELO(S0);
    let aspecto;
    const verVentanas = () => {
      if (aspecto === st.cam.aspect) return;
      aspecto = st.cam.aspect;
      G.FZ_FIT(st, new TH.Vector3(0, 1.1, -.8), 8.6, 3.2, 5.12, -1.8);
      st.camP.copy(st.camT);
    };
    verVentanas();
     { const lx = LJ(st, sc, 'yuyake', { c: new TH.Vector3(0, 0, -3), fujiTh: -.35, floorCol: '#bdb6a4', floorKind: 2, groundCol: '#9a9a78' }); if (lx) { const L = LU(), ume = [0xff5c8a, 0xffffff, 0xff8fb0, 0xffd0e0];
       L.forest(lx, 'sakura', [[-6.6, -5, 1.1], [6.8, -6.5, 1.15], [-9, 1, 1], [9.2, 0, 1.05], [-11, -9, 1.2], [11.5, -10, 1.25]], { cols: ume });
       L.forest(lx, 'cedar', L.scatter(lx, 30, -1.1, 1.1, 34, 70, 1.2, 1.9)); L.village(lx, 8, -1, 1, 26, 44); L.castle(lx, -.42, 95, 2.4);
       L.string(lx, new TH.Vector3(-6.2, 3.6, -1.2), new TH.Vector3(6.2, 3.6, -1.2), 13, { sag: .7, glow: 1, gs: 1.2 }); } }
    st.camP.copy(st.camT); const placer = () => { if (run) verVentanas(); tags.place(); }; st.upd.push(placer); await C.countdown(); run = true; const ck = F.clock(20); let si = 0; const show = (W, k) => { const mk = W.face.userData.mk; for (const n in mk) mk[n].visible = n === k; };
    await F.runLoop(st, (t, dt) => { ck.set(t);
      while (si < seq.length && seq[si][0] <= t) { const [inicio, w, kind, life, mode, col, swapAt] = seq[si++];
        const sesgo = sesgoOni(inicio, w, si);
        if (si === 1 || seq[si - 2][0] !== seq[si - 1][0]) C.tone(330, 0, .075, 'triangle', .029, 495);
        P.forEach(p => { const W = p.wins[w]; Object.assign(W, { kind, life, mode, col, swapAt, sesgo, pending: false, react: Infinity, age: 0, sw: 0, spin: 0, hitT: 0, seen: 0, ph: w * 1.7 }); show(W, kind === 'good' ? 'okame' : col); W.face.visible = true; }); }
      P.forEach((p, i) => { p.stun -= dt; p.cool -= dt; p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt);
        p.wins.forEach((W, w) => { const fc = W.face; if (W.kind && !W.pending) { W.age += dt; const done = W.kind === 'hit' || W.kind === 'sad';
            // amago: se asoma a medias (no cuenta), se esconde y luego sale de verdad
            const tgt = done ? 0 : W.mode === 1 && W.age < .5 ? (W.age < .26 ? .42 : 0) : W.age < W.life ? 1 : 0;
            W.open += (tgt - W.open) * Math.min(1, dt * (done ? 5 : 16));
            if (W.mode === 3 && !W.sw && !done && W.age > W.swapAt) { W.sw = 1; W.spin = 1e-3; if (!i) C.tone(520, 0, .06, 'triangle', .03); } // se da la vuelta
            if (done) W.spin = 0;
            if (W.spin > 0) { W.spin += dt * 4; if (W.spin >= .5 && W.sw === 1) { W.sw = 2; W.kind = W.kind === 'oni' ? 'good' : W.kind === 'good' ? 'oni' : W.kind; W.seen = 0; show(W, W.kind === 'good' ? 'okame' : W.kind === 'oni' ? W.col : null); } if (W.spin >= 1) W.spin = 0; }
            // El cambio de máscara pasa de perfil, sin mostrar el interior de la cáscara.
            const turn = W.spin - (W.spin >= .5 ? 1 : 0);
            const tilt = W.col === 'ao' ? 1 : -1;
            const entry = Math.min(1, Math.max(0, W.age - (W.mode === 1 ? .5 : 0)) / .24);
            const rise = Math.sin(entry * Math.PI);
            fc.rotation.set(-.16 + (1-W.open)*.24, turn * Math.PI, tilt * (.14*rise + Math.sin(W.age*6 + W.ph)*.045));
            fc.position.set(.035*W.sesgo, -.18*(1-W.open) + .045*rise, 0);
            if (W.mode === 2 && !done) {
              fc.position.x += Math.sin(W.age * 11 + W.ph) * (W.sesgo ? .042 : .075);
              fc.position.y += Math.sin(W.age * 7.3 + W.ph) * .05;
            }
            // Aro de aviso antes del giro. Desaparece al cambiar de cara.
            const avisoGiro = !done && W.mode === 3 && !W.sw && W.swapAt - W.age < .24;
            W.flash.visible = avisoGiro;
            if (avisoGiro) {
              W.flash.scale.setScalar(.52 + (W.swapAt - W.age)*.5);
              W.flash.material.opacity = .68;
            }
            if (done) {
              W.hitT += dt;
              const k = Math.min(1, W.hitT / .28);
              if (W.kind === 'hit') {
                fc.rotation.x -= k*.75; fc.rotation.z += tilt*k*.44;
                fc.position.y += .17*Math.sin(k*Math.PI); fc.position.z -= .06*Math.sin(k*Math.PI);
                W.flash.visible = k < 1;
                W.flash.scale.setScalar(.22 + .41*k*(2-k)); W.flash.material.opacity = (1-k)*.95;
              } else fc.rotation.z = Math.sin(k*10)*.17*(1-k);
            }
            if (W.age > W.life + .45 || (done && W.open < .05)) { W.flash.visible = false; W.kind = null; fc.visible = false; W.open = 0; } }
          abrirShoji(W);
          if (fc.visible) {
            const c = st.cam.position, m = .33 / Math.max(1, c.z + 1.41);
            W.soporte.position.x = (HX[i] + W.g.position.x - c.x) * m;
            W.soporte.position.y = (1.25 - c.y) * m;
            fc.scale.setScalar(Math.max(.01, W.open*(1.1-.1*W.open)));
          }
          if (p.cpu && visibleOni(W)) {
            if (!W.seen) {
              W.seen = 1;
              // El rival también tarda en reconocer una cara parcialmente tapada.
              const duda = Math.abs(W.sesgo);
              const prob = G.FZ_P(p.cpu, W.kind === 'oni' ? .78 - .09*duda : .1 + .045*duda);
              W.react = Math.random() < prob ? t + G.FZ_T(p.cpu,rnd(.26,.52)) + .085*duda : Infinity;
            }
            if (t >= W.react) { W.react = Infinity; hit(i,w); }
          }
        });
        if (p.stun <= 0 && p.stun+dt>0) tags.set(i,avisoRacha(p));
        if (p.limpias !== p.rachas) {
          p.rachas = p.limpias;
          p.sellos.forEach((s,k)=>s.material.color.setHex(k<p.limpias ? p.limpias>=3 ? 0xffd748 : 0x9fffe8 : 0x44334f));
        }
        if (p.stun > 0) aviso(i,'Bloqueo','alto');
        else if (p.cool > 0) aviso(i,'Lanzando');
        else if (p.wins.some(w=>w.kind==='oni' && visibleOni(w)))
          aviso(i,'¡Oni!','ya');
        else if (p.wins.some(w=>w.kind==='good' && visibleOni(w))) aviso(i,'Espera','alto');
        else aviso(i,'Solo oni');
      });
      return t >= 20; });
    run = false; ck.rm(); off(); await Promise.all(flights);
    const w = P[0].pts === P[1].pts ? -1 : P[0].pts > P[1].pts ? 0 : 1;
    await winFx(st, P, w, tags, 'mame'); ((_i) => _i >= 0 && st.upd.splice(_i, 1))(st.upd.indexOf(placer)); tags.rm(); return end(P); } };

// ===================== VS 3) El tronco del estanque (equilibrio) =====================
// carpa koi estilo anime: cuerpo redondito, aletas de velo, ojos grandes y manchas (kohaku, sanke, showa, ogon…). Mira hacia +z
const KOI = [[0xffffff, [0xff3b1f]], [0xffffff, [0xff3b1f, 0x1a1a1a]], [0x1a1a1a, [0xff3b1f, 0xffffff]], [0xffc21a, []], [0xff7a1a, [0xffffff]], [0xf2f2f2, [0x2a5fd0]]];
const koiFish = (pat) => { const TH = T(), g = new TH.Group(), [base, spots] = pat, sm = (c) => new TH.MeshStandardMaterial({ color: c, roughness: .35, metalness: c === 0xffc21a ? .5 : .05, emissive: c, emissiveIntensity: .12 });
  const body = new TH.Group(); g.add(body); const bm = sm(base);
  const head = mesh(new TH.SphereGeometry(.2, 20, 14), bm, 0, 0, .2); head.scale.set(.95, .8, 1.05); body.add(head);
  const mid = mesh(new TH.SphereGeometry(.22, 20, 14), bm, 0, 0, 0); mid.scale.set(1, .82, 1.35); body.add(mid);
  const tailG = new TH.Group(); tailG.position.z = -.22; body.add(tailG); const rear = mesh(new TH.SphereGeometry(.15, 16, 12), bm, 0, 0, -.12); rear.scale.set(.85, .8, 1.6); tailG.add(rear);
  const finM = new TH.MeshStandardMaterial({ color: base === 0x1a1a1a ? 0x333333 : 0xffffff, transparent: true, opacity: .55, side: 2, roughness: .3, emissive: spots[0] || base, emissiveIntensity: .35, depthWrite: false });
  const finG = new TH.Group(); finG.position.z = -.36; tailG.add(finG); for (const sx of [-1, 1]) { const f = mesh(new TH.CircleGeometry(.2, 16, 0, Math.PI), finM, sx * .06, 0, -.12); f.rotation.set(Math.PI / 2, 0, sx * .9 + Math.PI / 2); f.scale.set(1, 1.6, 1); finG.add(f); }
  for (const sx of [-1, 1]) { const pf = mesh(new TH.CircleGeometry(.11, 12, 0, Math.PI), finM, sx * .18, -.06, .12); pf.rotation.set(-Math.PI / 2, sx * .5, sx > 0 ? -.4 : Math.PI + .4); body.add(pf); }
  const df = mesh(new TH.CircleGeometry(.14, 12, 0, Math.PI), finM, 0, .17, -.02); df.rotation.y = Math.PI / 2; df.scale.set(1.4, .8, 1); body.add(df);
  spots.forEach((c, k) => { for (let j = 0; j < 2; j++) { const sp = mesh(new TH.SphereGeometry(.1, 12, 8), sm(c), rnd(-.06, .06), .1 + rnd(0, .03), .2 - (k * 2 + j) * .12); sp.scale.set(rnd(1, 1.5), .35, rnd(.9, 1.4)); body.add(sp); } });
  for (const sx of [-1, 1]) { body.add(mesh(new TH.SphereGeometry(.055, 12, 10), Mt(0xffffff), sx * .13, .05, .3)); body.add(mesh(new TH.SphereGeometry(.035, 10, 8), Mt(0x111111), sx * .155, .055, .33)); body.add(mesh(new TH.SphereGeometry(.012, 6, 5), new TH.MeshBasicMaterial({ color: 0xffffff }), sx * .17, .075, .355)); }
  for (const sx of [-1, 1]) { const w = mesh(new TH.CylinderGeometry(.008, .004, .12, 4), Mt(base === 0x1a1a1a ? 0x555555 : 0xffb58a), sx * .05, -.06, .4); w.rotation.set(1.2, 0, sx * .6); body.add(w); }
  g.userData.wag = (t, sp) => { tailG.rotation.y = Math.sin(t * sp) * .35; finG.rotation.y = Math.sin(t * sp - 1) * .5; body.rotation.y = -Math.sin(t * sp) * .08; }; return g; };
G.FZ_KOIFISH = koiFish; G.FZ_KOIPAT = KOI; // también lo usa «Pesca de Koi» (minis2)
// pétalo de cerezo y hoja de arce (momiji, como la de las tapas de alcantarilla de Japón)
const leafTex = (kind) => X().canvasTex(128, 128, (c) => { c.translate(64, 64);
  if (kind === 0) { c.fillStyle = '#ffb3cf'; c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-46, 18, -38, -40, -8, -52); c.lineTo(0, -40); c.lineTo(8, -52); c.bezierCurveTo(38, -40, 46, 18, 0, 50); c.fill(); c.fillStyle = '#ff7fae'; c.beginPath(); c.ellipse(0, 30, 8, 18, 0, 0, 7); c.fill(); }
  else { const col = kind === 1 ? '#e8331c' : '#ff8a1f'; c.fillStyle = col; c.beginPath();
    const pts = []; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .62; pts.push([Math.cos(a) * 58, Math.sin(a) * 58 + 8], [Math.cos(a + .31) * 24, Math.sin(a + .31) * 24 + 8]); }
    c.moveTo(0, 14); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); c.strokeStyle = '#7a1a0a'; c.lineWidth = 2.5; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .62; c.beginPath(); c.moveTo(0, 14); c.lineTo(Math.cos(a) * 50, Math.sin(a) * 50 + 8); c.stroke(); } c.beginPath(); c.moveTo(0, 14); c.lineTo(0, 56); c.lineWidth = 4; c.stroke(); } });
// Misma decisión para caída, celebración y premio. Un empate real abre otra ráfaga.
const pondOrder = (P, limit, extra = false) => {
  if (P[0].cross !== P[1].cross) return P[0].cross > P[1].cross ? [0, 1] : [1, 0];
  if (!limit && !Number.isFinite(P[0].cross)) return null;
  const wob = P[0].wob - P[1].wob;
  if (Math.abs(wob) < 1e-8) return extra ? outcome(-1) : [];
  return wob < 0 ? [0, 1] : [1, 0];
};
// Evita que varios pulsos de una palanca en un mismo cuadro acumulen
// un impulso imposible de deshacer. Mismo freno y límite para ambos.
const corregirTronco = (p, lado, t) => {
  if (t - p.ultimo < .09) return false;
  p.ultimo = t;
  const fuerza = lado*p.v < 0 && lado*p.a < 0 ? .62 : .49;
  p.v = Math.max(-1.72,Math.min(1.72,p.v + lado*fuerza));
  return true;
};
const balanceTronco = (p, t, dt, viento, extra) => {
  // Las dos primeras ráfagas enseñan el contrapeso. El viento crece
  // de forma continua. La prórroga empieza ya a velocidad de torneo.
  const curva = extra ? 1 : Math.min(1,t/16);
  const f = viento * (.59 + .56*curva);
  const prev = p.a;
  p.v += (p.a*(1.15+.45*curva) + f + Math.sin(t*2.3)*.25)*dt;
  const aplomo = !viento && p.a*p.v < 0 && Math.abs(p.a) < .24;
  p.v *= Math.pow(aplomo ? .16 : .47+.08*curva,dt);
  p.a += p.v*dt; p.wob += Math.abs(p.a)*dt;
  p.cross = Math.abs(p.a)>1 ? (Math.sign(p.a)-prev)/(p.a-prev) : Infinity;
  const futuro = p.a + .34*p.v + f*.06;
  if (Math.abs(futuro)<.1) p.correction=0;
  else if (Math.abs(futuro)>.23) p.correction=-Math.sign(futuro);
  return aplomo;
};
DUEL.tronco = { n: 'El Tronco del Estanque', e: '🪵', noDress: true, d: 'Cada quien camina sobre un tronco encima del estanque de los koi. El viento te empuja: usa ◀ ▶ para no caerte al agua. Mira la flecha del viento, ¡avisa antes de soplar! Si los dos aguantan 25 segundos, gana quien se tambaleó menos. Si empatan, hay una ráfaga extra.', how: () => '◀ ▶ No te caigas',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#4ab4ff', '#c8ecff', '#f2fff0'); st.setScene(sc); F.floor(sc, 0x6cc23a, 120); backdrop(sc, -10);
    const FX2 = G.FZ_FX2; if (FX2 && FX2.sakura) { for (const [x, z] of [[-9, -5], [9, -6], [-11, 2], [11, 1], [-6, -10], [7, -11]]) { const tr = Math.abs(x) > 10 ? FX2.maple() : FX2.sakura(); tr.position.set(x, 0, z); tr.scale.setScalar(rnd(1.3, 1.7)); sc.add(tr); } }
    // estanque: fondo oscuro, agua transparente arriba y orilla de piedras; los koi nadan entre los dos
    sc.add(mesh(new TH.CylinderGeometry(7.4, 7.4, .04, 56), Mt(0x1f5a5a, { roughness: 1 }), 0, .03, -1)); for (let k = 0; k < 30; k++) { const r = mesh(new TH.IcosahedronGeometry(rnd(.15, .35), 0), Mt([0x5a6b5a, 0x7a7a6a, 0x4a5a4a][k % 3], { flatShading: true }), 0, 0, 0); const a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * 6.8; r.position.set(Math.cos(a) * d, .06, -1 + Math.sin(a) * d); r.scale.y = .4; sc.add(r); }
    const water = mesh(new TH.CylinderGeometry(7.5, 7.5, .02, 56), new TH.MeshStandardMaterial({ color: 0x3fb8e0, transparent: true, opacity: .42, roughness: .05, metalness: .2, depthWrite: false }), 0, .32, -1); sc.add(water);
    for (let k = 0; k < 7; k++) { const a = rnd(0, 6.28), d = rnd(3.2, 6.6), pad = mesh(new TH.CircleGeometry(rnd(.35, .6), 20, .3, 5.9), Mt(0x3a9a3a, { side: 2 }), Math.cos(a) * d, .34, -1 + Math.sin(a) * d); pad.rotation.set(-Math.PI / 2, 0, rnd(0, 6)); sc.add(pad);
      if (k % 2 === 0) { const fl = new TH.Group(); fl.position.copy(pad.position).setY(.4); for (let j = 0; j < 8; j++) { const pe = mesh(new TH.SphereGeometry(.09, 8, 6), Mt(j < 5 ? 0xff9ac4 : 0xffe0ee), 0, 0, 0); const aa = j * .785; pe.position.set(Math.cos(aa) * .09, j < 5 ? .03 : .08, Math.sin(aa) * .09); pe.scale.set(.6, 1.4, .6); pe.rotation.set(Math.sin(aa) * .6, 0, -Math.cos(aa) * .6); fl.add(pe); } fl.add(mesh(new TH.SphereGeometry(.05, 8, 6), Mt(0xffd23a), 0, .08, 0)); sc.add(fl); } }
    const kois = []; for (let k = 0; k < 9; k++) { const f = koiFish(KOI[k % KOI.length]); f.scale.setScalar(rnd(1.1, 1.6)); sc.add(f); kois.push({ f, R: rnd(2.2, 6.2), a: rnd(0, 6.28), w: rnd(.12, .25) * (k % 2 ? 1 : -1), y: rnd(.12, .22), sp: rnd(7, 10), cz: rnd(-1.6, -.4) }); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = mesh(new TH.IcosahedronGeometry(rnd(.5, .9), 0), Mt(0x9a9a92, { flatShading: true })); r.position.set(Math.cos(a) * 7.6, .2, -1 + Math.sin(a) * 7.6); sc.add(r); }
    // pétalos de cerezo y hojas de arce que vuelan con el viento
    const lt = [leafTex(0), leafTex(1), leafTex(2)], leaves = []; for (let k = 0; k < 46; k++) { const kind = k % 3 === 0 ? 1 + (k % 2) : 0, m = mesh(new TH.PlaneGeometry(kind ? .34 : .2, kind ? .34 : .2), new TH.MeshStandardMaterial({ map: lt[kind], transparent: true, alphaTest: .3, side: 2, roughness: .8 }));
      m.position.set(rnd(-12, 12), rnd(.6, 6), rnd(-8, 5)); m.userData = { s: rnd(0, 9), r: [rnd(1, 3), rnd(1, 3), rnd(1, 3)], fall: rnd(.25, .5) }; sc.add(m); leaves.push(m); }
    const LX = [-1.8, 1.8], P = [], rand = seeded(ri(1e9)), V = () => new TH.Vector3();
    for (let i = 0; i < 2; i++) { const log = mesh(new TH.CylinderGeometry(.32, .34, 12, 16), Mt(0x8a5a2b, { roughness: .9 })); log.rotation.x = Math.PI / 2; log.position.set(LX[i], .5, -1); sc.add(log);
      for (let k = 0; k < 7; k++) { const ring = mesh(new TH.TorusGeometry(.33, .02, 4, 16), Mt(0x5a3a1a), LX[i], .5, -6.5 + k * 1.9); sc.add(ring); } for (const z of [-7, 5]) { const cap = mesh(new TH.CircleGeometry(.33, 16), Mt(0xd9a86a), LX[i], .5, z); if (z < 0) cap.rotation.y = Math.PI; sc.add(cap); }
      const piv = new TH.Group(); piv.position.set(LX[i], .8, 1.5); sc.add(piv); const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.rotation.y = 0; piv.add(mon);
      // la vara de equilibrio va de una mano a la otra (se recalcula cada cuadro con los huesos de las manos)
      let lh = null, rh = null; mon.traverse(o => { if (o.isBone) { if (!lh && /LeftHand$/i.test(o.name)) lh = o; if (!rh && /RightHand$/i.test(o.name)) rh = o; } });
      const pole = new TH.Group(), pm = Mt(0xd9b77a, { roughness: .6 }); pole.add(mesh(new TH.CylinderGeometry(.035, .035, 2.8, 8), pm)); for (const sy of [-1.4, 1.4]) pole.add(mesh(new TH.SphereGeometry(.07, 10, 8), Mt(parseInt(colOf(S0, i).slice(1), 16)), 0, sy, 0));
      if (lh && rh) sc.add(pole); else { pole.rotation.z = Math.PI / 2; pole.position.y = .8; piv.add(pole); }
      P.push({ piv, mon, pole, lh, rh, dir: new TH.Vector3(1, 0, 0), a: 0, v: 0, pts: 0, wob: 0, cpu: cpu(S0, i), skill: G.FZ_K(cpu(S0, i), 'g', rnd(.76, .9)), cd: 0 }); }
    // ráfagas iguales para los dos: aviso 0.8 s antes
    const gusts = []; let tt = 1.6; while (tt < 25) { const dir = (st.edicion==='d:tronco') && gusts.length ? -gusts[gusts.length-1].dir : rand() < .5 ? -1 : 1, str = ((st.edicion==='d:tronco') ? 1.13 : .9) + rand() * .9 + tt * .03, len = .6 + rand() * .8; gusts.push({ t: tt, dir, str, len }); tt += len + 1 + rand() * 1.4; }
    const wind = el('fzv-wind fzv-gust', '<b></b><svg viewBox="0 0 48 28" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M3 14h41M33 4l11 10-11 10M9 6h14M15 22h10"/></svg>');
    wind.style.opacity = 0; let phase = ''; P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm fzv-balance');
    let tiempo = 0;
    const off = vsPads(S0, [{ t: '◀' }, { t: '▶' }], (i, s) => { if (!run || !corregirTronco(P[i],s?1:-1,tiempo)) return; C.tone(s ? 520 : 440, 0, .05, 'sine', .03); });
    const aviso = G.FZ_AVISO_DUELO(S0);
    const A = V(), B = V(), M = V(), LA = V(), UP = new TH.Vector3(0, 1, 0), XA = V();
    const grip = (p, dt) => { if (!p.lh || !p.rh) return; p.lh.getWorldPosition(A); p.rh.getWorldPosition(B); M.addVectors(A, B).multiplyScalar(.5); XA.subVectors(B, A); XA.y *= .4; const L = XA.length(), rz = p.piv.rotation.z; LA.set(Math.cos(rz), Math.sin(rz), 0); if (L > .3) { XA.normalize(); if (XA.dot(LA) < 0) XA.negate(); LA.lerp(XA, .7).normalize(); } p.dir.lerp(LA, Math.min(1, (dt || .016) * 12)).normalize(); // siempre atravesada (de lado a lado) y pasando por las manos
      p.pole.position.copy(M); p.pole.quaternion.setFromUnitVectors(UP, p.dir); };
    let run = false, aspecto;
    const encuadra = () => {
      if (aspecto === st.cam.aspect) return;
      aspecto = st.cam.aspect;
      const margen = 3.82/(Math.tan(st.cam.fov*Math.PI/360)*aspecto);
      st.look(new TH.Vector3(0,1.12,0),Math.max(7.4,margen/(st.portrait?1.3:1)),3);
      st.camP.copy(st.camT);
    }; encuadra(); { const lx = LJ(st, sc, 'haru', { c: new TH.Vector3(0, 0, -1), retex: true, fujiTh: .28 }); if (lx) { const L = LU(), X2 = G.FZ_FX2;
       L.forest(lx, 'sakura', L.scatter(lx, 10, -1.2, 1.2, 14, 22, 1.2, 1.6)); L.forest(lx, 'cedar', L.scatter(lx, 28, -1.1, 1.1, 30, 60, 1.3, 2)); L.forest(lx, 'maple', L.scatter(lx, 5, -1.3, 1.3, 12, 18, 1.1, 1.4), { cols: L.MOMIJI });
       if (X2 && X2.pagoda) { const pg = X2.pagoda(5, { body: 0xc8202a, roof: 0x34343c, s: 2.2 }); pg.position.copy(lx.at(-.38, 24)); pg.scale.setScalar(1.25); sc.add(pg); }
       L.torii(lx, ...[lx.at(.42, 19)].map(v => [v.x, v.z])[0], 2.2, Math.atan2(-lx.b.x, -lx.b.z)); } }
    P.forEach(p => grip(p, 1)); await C.countdown();
    let order = null, seconds = 25;
    let clock = F.clock(seconds);
    const play = (t, dt) => {
      encuadra();
      dt = Math.max(0,Math.min(dt,seconds-(t-dt)));
      tiempo = t = Math.min(t,seconds);
      clock.set(t);
      const g = gusts.find(g => t >= g.t - .8 && t < g.t + g.len), on = g && t >= g.t;
      const state = g ? (on ? 'live' : 'ready') + g.dir : '';
      if (state !== phase) {
        phase = state; wind.style.opacity = g ? 1 : 0;
        wind.classList.toggle('left', !!g && g.dir < 0); wind.classList.toggle('live', !!on);
        wind.firstChild.textContent = g && g.str > 1.8
          ? (on ? '¡Ráfaga!' : 'Viento fuerte') : (on ? '¡Viento!' : 'Se acerca');
      }
      kois.forEach(k => { k.a += k.w * dt; const x = Math.cos(k.a) * k.R, z = k.cz + Math.sin(k.a) * k.R * .8, vx = -Math.sin(k.a) * k.R * k.w, vz = Math.cos(k.a) * k.R * .8 * k.w; k.f.position.set(x, k.y + Math.sin(t * 2 + k.R) * .02, z); k.f.rotation.y = Math.atan2(vx, vz); k.f.userData.wag(t, k.sp); }); // siempre de frente hacia donde nadan
      const wx = on ? g.dir * (2.5 + g.str * 2) : .5; leaves.forEach(l => { const u = l.userData; l.position.x += (wx + Math.sin(t + u.s) * .4) * dt; l.position.y -= u.fall * dt * (on ? .4 : 1); l.position.z += Math.cos(t * .7 + u.s) * .3 * dt; l.rotation.set(t * u.r[0] + u.s, t * u.r[1], t * u.r[2]);
        if (l.position.y < .35 || l.position.x > 13 || l.position.x < -13) { l.position.set(wx > 0 ? rnd(-13, -6) : rnd(6, 13), rnd(3, 6.5), rnd(-8, 5)); } });
      // La ráfaga entra y se disipa de forma gradual en ambos carriles.
      const fuerza = on ? Math.min(1, (t - g.t) / .12, (g.t + g.len - t) / .18) : 0;
      const f = on ? g.dir * g.str * fuerza : 0;
      P.forEach((p, i) => {
        grip(p,dt);
        const aplomo = balanceTronco(p,t,dt,f,seconds===3);
        // la compu juega de verdad: ve tarde, se equivoca a veces y puede caerse
        if (p.cpu) {
          p.cd -= dt;
          if (p.cd<=0) {
            const sk = p.skill;
            const see = p.a + p.v*(.2+sk*.25) + (on?g.dir*.08*sk:0) + rnd(-.18,.18)*(1.2-sk);
            if (Math.abs(see)>rnd(.1,.28) && Math.random()>=(1-sk)*.25) {
              const k = Math.random() < (1-sk)*.12 ? -1 : 1;
              if (corregirTronco(p,-k*Math.sign(see),t)) C.tone(k>0?480:300,0,.04,'sine',.02);
            }
            p.cd += rnd(.2,.4)*(1.55-sk);
          }
        }
        if (Math.abs(p.a)>.6) p.riesgo = true;
        if (p.riesgo && Math.abs(p.a)<.14 && Math.abs(p.v)<.5) {
          p.riesgo=false; p.salvado=t+.65;
          G.FZ_TRAZO?.(st,p.piv.position,'onda',0x86fcf4,1.05,true);
          st.burst(p.piv.position,['#94eff7','#fff6cf'],6,{spd:1.6,life:300});
        }
        const texto = p.correction ? (p.correction>0?'Derecha':'Izquierda') :
          t<p.salvado ? '¡Salvado!' : aplomo ? '¡Firme!' : 'Centro';
        const fase = !p.correction ? 'bien' : Math.abs(p.a)>.65 ? 'alto' : 'ya';
        if (p.label.textContent !== texto || p.label.dataset.fase !== fase) {
          aviso(i,texto,fase);
          p.label.textContent=texto; p.label.dataset.fase=fase;
          st.grada?.fase(i,t<p.salvado?'triunfo':fase==='alto'?'susto':fase==='ya'?'atento':'alegria');
        }
        p.piv.rotation.z = -p.a * .9; p.mon.userData.lean = p.a * .3;
        const tilt = Math.round(50 + Math.max(-1, Math.min(1, p.a)) * 50);
        // Segundo índice, desplazado por la inercia antes de corregir.
        const rumbo=Math.round(50 + 50*Math.max(-1,Math.min(1,p.a+p.v*.23)));
        if(p.rumbo!==rumbo){p.rumbo=rumbo; p.track.style.setProperty('--rumbo',rumbo+'%');}
        if (p.tilt !== tilt) { p.tilt = tilt; p.track.style.setProperty('--tilt', tilt + '%'); }
      });
      tags.place(); order = pondOrder(P, t >= seconds, seconds === 3); return !!order;
    };
    do {
      P.forEach((p, i) => {
        tags.set(i, `<span class="fzv-track" id="fzv-tilt-${i}" style="--tilt:50%"><i></i></span><strong></strong>`);
        p.track = document.getElementById('fzv-tilt-' + i);
        p.rumbo = null; p.label = p.track.nextElementSibling; p.ultimo = -1;
        p.riesgo = false; p.salvado = 0; tiempo = 0;
      });
      run = true; await F.runLoop(st, play); run = false; wind.style.opacity = 0; phase = '';
      if (order && !order.length) {
        seconds = 3; clock.rm(); clock = F.clock(seconds);
        gusts.splice(0, gusts.length, { t: 1, len: 1, dir: rand() < .5 ? -1 : 1, str: 1.6 });
        P.forEach((p, i) => {
          p.a = p.v = p.wob = p.cd = p.piv.rotation.z = p.mon.userData.lean = 0;
          p.correction = 0; p.tilt = null; grip(p, 1); tags.set(i, 'Empate');
        });
        tags.place(); await C.banner('¡Empate!<small>Otra ráfaga · 3 segundos</small>', 1300);
      }
    } while (order && !order.length);
    wind.remove(); clock.rm(); off();
    st.toma?.cerrar?.(590);
    if (!order) { tags.rm(); throw new Error('Duelo del estanque interrumpido'); }
    if (order.sc) {
      P.forEach((p, i) => {
        p.pole.visible = false; p.piv.rotation.z = p.mon.userData.lean = 0;
        tags.set(i, 'Empate');
      });
      tags.place();
      await winFx(st, P, -1, tags, 'tronco');
      tags.rm(); return order;
    }
    const [w, l] = order, loser = P[l], fallen = Number.isFinite(loser.cross);
    P.forEach(p => { p.pole.visible = false; });
    tags.set(w, ''); tags.set(l, '');
    const tilt = P[w].piv.rotation.z;
    const settle = st.tween(420, k => { P[w].piv.rotation.z = tilt * (1 - k) ** 2; P[w].mon.userData.lean = -P[w].piv.rotation.z / 3; });
    if (fallen) {
      C.sfx.fall(); const side = Math.sign(loser.a);
      // Descender con el cuerpo antes de seguir la espuma hacia fuera.
      const foco = loser.piv.position.clone().setY(1.28);
      const hasta = foco.clone().setY(.52); hasta.x += side;
      await F.instante(st, 1500, {
        foco, hasta, giro:-side*.21, elevacion:.19, tags, alto:1.42,
        distancia:.55, pico:.4, salida:.51
      }, async cine => {
        await st.tween(600, k => {
          loser.piv.position.x = LX[l] + side * k;
          loser.piv.position.y = .8 - k * 1.4 + (cine ? .21*Math.sin(k*Math.PI) : 0);
          loser.piv.rotation.z = -side * (.9 + k * 1.2);
        });
        st.burst(loser.piv.position.clone().setY(.4), ['#3dd6ff', '#fff'], 34, { spd: 5, g: 6 });
        C.tone(180, 0, .4, 'triangle', .12, 60);
        await C.banner(`¡${C.esc(S0.pl[l].name)} cayó al estanque!`, 900, 'bad');
      });
    } else {
      await C.banner(`¡Los dos aguantaron!<small>${C.esc(S0.pl[w].name)} se tambaleó menos</small>`, 1500);
    }
    await settle; tags.set(w, '¡Victoria!'); tags.place(); await winFx(st, P, w, tags, 'tronco'); tags.rm(); return order; } };

// ===================== VS 4) Kaiten sushi (armar la tabla en orden y entregarla) =====================
// Cada quien arma su tabla de sushi EN ORDEN: atrapa con 🥢 el sushi que sigue cuando pasa por su círculo.
// Tabla completa = se la lleva Tanuki (el cliente) y su plato se apila. Un error bloquea 2 s o 1,4 s con dos piezas ya colocadas. Gana quien entregue más tablas.
const NETA = [ // nombre, color del plato (el mismo del pedido), armado 3D
  { n: 'Salmón', c: '#ff8a2a' }, { n: 'Atún', c: '#e0262e' }, { n: 'Tamago', c: '#f2c200' }, { n: 'Camarón', c: '#ff6fb5' }, { n: 'Maki', c: '#2fae5a' }, { n: 'Ikura', c: '#2f7dff' }];
const sushi3d = (k) => { if (G.FZ_VSP) return G.FZ_VSP.sushi(k); const TH = T(), g = new TH.Group(); const rice = () => { const r = mesh(new TH.SphereGeometry(.2, 16, 10), Mt(0xfbf7ee, { roughness: .9 })); r.scale.set(1.15, .5, .7); r.position.y = .1; return r; };
  const slab = (col, y = .2) => { const s = mesh(new TH.BoxGeometry(.5, .07, .3), Mt(col, { roughness: .45 })); s.position.y = y; s.rotation.z = .06; return s; };
  if (k === 0) { g.add(rice()); g.add(slab(0xff8a4a)); for (let q = -2; q <= 2; q++) { const w = mesh(new TH.BoxGeometry(.03, .075, .31), Mt(0xffe0c8)); w.position.set(q * .09, .202, 0); w.rotation.y = .5; g.add(w); } }
  else if (k === 1) { g.add(rice()); g.add(slab(0xc8102e)); }
  else if (k === 2) { g.add(rice()); const t = mesh(new TH.BoxGeometry(.48, .13, .3), Mt(0xffd23a, { roughness: .6 })); t.position.y = .22; g.add(t); const nb = mesh(new TH.BoxGeometry(.1, .3, .32), Mt(0x1b261b)); nb.position.y = .16; g.add(nb); }
  else if (k === 3) { g.add(rice()); g.add(slab(0xfff0e8)); for (let q = -2; q <= 2; q++) { const w = mesh(new TH.BoxGeometry(.05, .08, .31), Mt(0xff5a3a)); w.position.set(q * .09, .205, 0); g.add(w); } [-.08, .08].forEach(z => { const tl = mesh(new TH.ConeGeometry(.07, .18, 6), Mt(0xe0262e)); tl.rotation.z = Math.PI / 2 + .4; tl.position.set(.3, .26, z); g.add(tl); }); }
  else if (k === 4) { [-.13, .13].forEach(x => { const nr = mesh(new TH.CylinderGeometry(.13, .13, .2, 18), Mt(0x1b261b)); nr.position.set(x, .1, 0); g.add(nr); const rc = mesh(new TH.CylinderGeometry(.11, .11, .02, 18), Mt(0xfbf7ee)); rc.position.set(x, .205, 0); g.add(rc); const cu = mesh(new TH.CylinderGeometry(.04, .04, .025, 10), Mt(0x3fbf4a)); cu.position.set(x, .21, 0); g.add(cu); }); }
  else { const nr = mesh(new TH.CylinderGeometry(.18, .18, .2, 20), Mt(0x1b261b)); nr.scale.z = .75; nr.position.y = .1; g.add(nr); for (let q = 0; q < 9; q++) { const b = mesh(new TH.SphereGeometry(.055, 8, 6), Mt(0xff5a1a, { roughness: .2, emissive: 0x551a00 })); b.position.set(rnd(-.11, .11), .22 + rnd(0, .04), rnd(-.07, .07)); g.add(b); } }
  return g; };
const ghostOf = (o) => { const gm = (x) => { x = x.clone(); x.transparent = true; x.opacity = .28; x.depthWrite = false; return x; }; o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.material = Array.isArray(m.material) ? m.material.map(gm) : gm(m.material); } }); return o; };
if (!document.getElementById('fzsushi-css')) { const s = document.createElement('style'); s.id = 'fzsushi-css'; s.textContent = `
.fzv-order.su{font:800 15px system-ui;gap:4px;align-items:center;color:#333;padding:6px 8px}.fzv-order.su b{font-size:14px;margin-right:2px}
.fzv-order.su span{display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:12px;background:#f3ead8;border:2px solid #0001}
.fzv-order.su span i{width:14px;height:14px;border-radius:50%;background:var(--k);border:2px solid #fff;box-shadow:0 0 0 1px #0003}
.fzv-order.su span.ok{opacity:.35;text-decoration:line-through}.fzv-order.su span.nx{transform:scale(1.15);background:#fff;border-color:var(--k);box-shadow:0 0 10px var(--k)}
/* Reservar media pantalla a cada pedido. En móvil, priorizar la pieza activa. */
#fzov.fz-mini-on:not(.fz-has-top) .fzv-order.su~.fz-clock{left:50%;top:calc(env(safe-area-inset-top) + 34px);transform:translateX(-50%)}
.fzv-order.su{top:calc(env(safe-area-inset-top) + 92px);max-width:46vw;box-sizing:border-box;white-space:nowrap;gap:5px;padding:5px;font-size:clamp(13px,1.5vw,16px)}
.fzv-order.su b{display:flex;align-items:center;gap:3px}
.fzv-order.su b svg{width:24px;height:24px}
.fzv-order.su strong{font-weight:inherit}
.fzv-order.su span{padding:3px 5px}
.fzv-order.su span.nx{transform:none}
.fzv-order.su span.ok{opacity:.55}
.fzv-order.su span small{display:none}
@media(max-width:1040px){.fzv-order.su span:not(.nx) strong{display:none}}
@media(max-width:605px){.fzv-order.su span:not(.nx){display:none}.fzv-order.su span small{display:inline;margin-right:3px}.fzv-order.su.r{top:calc(env(safe-area-inset-top) + 92px)}.fzv-order.su span{gap:1px;padding:4px}.fzv-order.su b svg{width:17px;height:17px}}
@media(max-width:365px){.fzv-order.su b svg{display:none}.fzv-order.su{padding:3px;gap:2px}}
.fzv-order.su{border-radius:19px;background:linear-gradient(#323255,#191a38);border-width:2px;color:#fff6d6;box-shadow:0 3px 0 #16132688}
.fzv-order.su span{background:#49466a;color:#fff6dd;border-radius:12px;padding-block:5px}
.fzv-order.su span.nx{color:#231b3c;background:#fffbeb;border-color:#ffc85b;box-shadow:0 0 0 1px #c58030}
.fzv-order.su span.ok{opacity:.84;text-decoration:none;background:#087364;color:white;filter:none}
.fzv-order.su span.ok i{background:transparent;border:solid white;border-width:0 3px 3px 0;border-radius:0;transform:rotate(45deg);width:7px;height:11px;box-shadow:none;margin:0 4px 3px}
.fzv-order.su[data-listo="si"] span.nx{background:#ffe269;box-shadow:0 0 0 2px #fff8b0}
.fzv-order.su b{padding-inline:3px}
@media(max-width:360px){.fzv-order.su span i{width:10px;height:10px}.fzv-order.su b{padding-inline:0}}
.fzsu-pen{position:absolute;font:900 30px system-ui;color:#fff;background:#e0262e;border:3px solid #fff;border-radius:16px;padding:4px 12px;transform:translate(-50%,-50%);pointer-events:none;animation:fzsuPen 1.2s ease-out forwards;z-index:8}
@keyframes fzsuPen{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-140%) scale(1)}}`; document.head.appendChild(s); }
DUEL.sushi = { n: 'Kaiten Sushi', e: '鮨', noDress: true, d: 'Sirve el pedido en orden. El aro naranja avisa y el dorado señala cuándo atrapar. Un error te frena 2 segundos, o 1,4 si llevas dos piezas. Gana quien entregue más tablas en 32 segundos. Si empatan, cuentan las piezas del pedido actual.', how: () => 'Atrapa con el aro dorado',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, FX2 = G.FZ_FX2; const sc = st.newScene('#ffcf8a', '#ffe6c4', '#fff7ea'); st.setScene(sc);
    // restaurante de sushi: piso de madera, pared con noren, faroles chōchin, cortina y barra
    const fl = mesh(new TH.PlaneGeometry(80, 80), Mt(0xa8763e, { roughness: .8 })); fl.rotation.x = -Math.PI / 2; sc.add(fl); for (let x = -20; x <= 20; x += 1.2) { const ln = mesh(new TH.BoxGeometry(.03, .01, 80), Mt(0x7a5228)); ln.position.set(x, .005, 0); sc.add(ln); }
    const wall = mesh(new TH.BoxGeometry(30, 8, .4), Mt(0xf4e6c8), 0, 4, -14); sc.add(wall); for (let x = -14; x <= 14; x += 2) { const b = mesh(new TH.BoxGeometry(.16, 8, .2), Mt(0x6b3a1e)); b.position.set(x, 4, -13.7); sc.add(b); }
    for (let k = -3; k <= 3; k++) { const nr = mesh(new TH.BoxGeometry(1.7, 1.5, .05), Mt(k % 2 ? 0x1e3a6e : 0xe0262e)); nr.position.set(k * 1.8, 6.1, -13.4); sc.add(nr); }
    if (FX2 && FX2.chochin) for (let k = -4; k <= 4; k++) { const c = FX2.chochin(.32, k % 2 ? 0xffd23a : 0xd42a1e); c.position.set(k * 2.6, 4.2, -12.8); sc.add(c); }
    const LX = [-1.6, 1.6], SPD = (st.edicion==='d:sushi') ? 3.18 : 2.65, LEN = 10.4, ZR = .6, P = [], rand = seeded(ri(1e9)), plateSeed = ri(1e9);
    const orders = []; for (let k = 0; k < 12; k++) { const L = k < 2 ? 3 : 4, o = []; while (o.length < L) { const v = Math.floor(rand() * NETA.length); if (o[o.length - 1] !== v) o.push(v); } orders.push(o); }
    // cliente: Tanuki 3D en su mesa al fondo, con las pilas de platos de cada quien
    const tbl = mesh(new TH.BoxGeometry(1.5, 1.6, 1.4), VP() ? VP().darkWoodMat() : Mt(0x6b3a1e)); tbl.position.set(0, .8, -6.4); sc.add(tbl); const tt = mesh(new TH.BoxGeometry(2.0, .1, 1.35), VP() ? VP().lacqMat(0x2a120a) : Mt(0x3a2010)); tt.position.set(0, 1.65, -6.4); sc.add(tt); const dais = mesh(new TH.BoxGeometry(1.6, .9, 1.4), VP() ? VP().lacqMat(0xc8102e) : Mt(0xe0262e)); dais.position.set(0, .45, -7.6); sc.add(dais);
    let tan = G.FZ_TANUKI3D ? await G.FZ_TANUKI3D(1.6).catch(() => null) : null; if (!tan) tan = G.FZ_TANUKI(); if (tan.userData.props) tan.userData.props.forEach(o => o.visible = false);
    const troot = new TH.Group(); troot.position.set(0, 1.2, -7.6); troot.add(tan); sc.add(troot);
    // tablero-menú colgado: cada sushi 3D en su plato con su nombre, para saber cuál es cuál
    const menu = new TH.Group(); menu.position.set(0, 3.55, -9.4); sc.add(menu); const MW = 10.4;
    const mb = mesh(new TH.BoxGeometry(MW, 1.95, .12), Mt(0x3a2010, { roughness: .6 })); menu.add(mb); const mf = mesh(new TH.BoxGeometry(MW + .2, 2.1, .08), Mt(0xffc928, { metalness: .6, roughness: .3 })); mf.position.z = -.05; menu.add(mf);
    [-1, 1].forEach(s => { const cd = mesh(new TH.CylinderGeometry(.02, .02, 3, 4), Mt(0x1d1a16)); cd.position.set(s * (MW / 2 - .4), 2.4, 0); menu.add(cd); });
    NETA.forEach((nt, v) => { const x = -MW / 2 + .87 + v * (MW - 1.74) / 5; const it = new TH.Group(); it.position.set(x, .3, .12); menu.add(it);
      if (VP()) { const pp = VP().plate(nt.c); pp.scale.setScalar(1.1); pp.position.y = -.04; it.add(pp); } else { const pl = mesh(new TH.CylinderGeometry(.5, .38, .07, 28), Mt(0xffffff, { roughness: .4 })); it.add(pl); const rim = mesh(new TH.TorusGeometry(.48, .045, 6, 28), Mt(nt.c)); rim.rotation.x = Math.PI / 2; rim.position.y = .035; it.add(rim); }
      const s = sushi3d(v); s.scale.setScalar(1.7); s.position.y = .04; it.add(s); it.rotation.x = .75; it.userData.spin = s;
      const tx = C.canvasTex(256, 72, (c, w, h) => { c.fillStyle = nt.c; c.beginPath(); c.roundRect ? c.roundRect(2, 2, w - 4, h - 4, 18) : c.rect(2, 2, w - 4, h - 4); c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.font = '900 44px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nt.n, w / 2, h / 2 + 2); });
      const lb = mesh(new TH.PlaneGeometry(1.45, .41), new TH.MeshBasicMaterial({ map: tx, transparent: true })); lb.position.set(x, -.6, .1); menu.add(lb); menu.userData[v] = it; });
    for (let i = 0; i < 2; i++) { const x = LX[i]; let conv = null; if (VP()) { conv = VP().conveyor(LEN); conv.position.set(x, 0, ZR - LEN / 2 + 3); sc.add(conv); } else { const counter = mesh(new TH.BoxGeometry(1.5, .8, LEN), Mt(0x6b4423), x, .4, ZR - LEN / 2 + 3); sc.add(counter); const bt = mesh(new TH.BoxGeometry(1.1, .1, LEN), Mt(0x9aa4ad, { metalness: .4, roughness: .4 })); bt.position.set(x, .85, ZR - LEN / 2 + 3); sc.add(bt); }
      const ring = mesh(new TH.TorusGeometry(.62, .07, 8, 32), new TH.MeshBasicMaterial({ color: colOf(S0, i) })); ring.rotation.x = Math.PI / 2; ring.position.set(x, 1.0, ZR); sc.add(ring);
      const sx = x + (i ? 1.55 : -1.55); const stand = mesh(new TH.BoxGeometry(1.5, .9, 1), VP() ? VP().darkWoodMat() : Mt(0x8a5a32)); stand.position.set(sx, .45, -.9); sc.add(stand);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(sx, 0, ZR + .5); mon.rotation.y = i ? -Math.PI / 2 - .5 : Math.PI / 2 + .5; sc.add(mon);
      P.push({ x, sx, mon, ring, conv, plates: [], got: 0, oi: 0, done: 0, pts: 0, stun: 0, cpu: cpu(S0, i), cool: 0, stack: [], rnd: seeded(plateSeed) }); }
    // tabla (geta) con los lugares del pedido: fantasmas de lo que falta
    const newBoard = (p) => { const o = orders[p.oi % orders.length], g = new TH.Group(); const n = o.length, W = .55 * n + .2;
      const top = mesh(new TH.BoxGeometry(W, .08, .62), VP() ? VP().hinokiMat() : Mt(0xd9b27a, { roughness: .7 })); top.position.y = .14; g.add(top); [-1, 1].forEach(s => { const lg = mesh(new TH.BoxGeometry(.08, .12, .55), Mt(0x8a5a32)); lg.position.set(s * (W / 2 - .12), .05, 0); g.add(lg); });
      const slots = o.map((v, k) => { const sl = new TH.Group(); sl.position.set(-W / 2 + .38 + k * .55, .18, 0); g.add(sl); const gh = ghostOf(sushi3d(v)); sl.add(gh); const dot = mesh(new TH.CylinderGeometry(.06, .06, .02, 12), new TH.MeshBasicMaterial({ color: NETA[v].c })); dot.position.set(0, -.02, .26); sl.add(dot); return { sl, gh }; });
      g.position.set(p.sx, .9, -.9); g.rotation.y = (p.sx < 0 ? 1 : -1) * .35; g.scale.setScalar(.01); sc.add(g); st.tween(320, (k) => g.scale.setScalar(Math.max(.01, k * 1.3))); p.board = { g, slots, o }; p.got = 0; };
    const mkPlate = (v) => { const g = new TH.Group(); if (VP()) { const pp = VP().plate(NETA[v].c); pp.position.y = -.04; g.add(pp); g.add(new TH.Group()); } else { const pl = mesh(new TH.CylinderGeometry(.44, .32, .08, 28), Mt(0xffffff, { roughness: .4 })); g.add(pl); const rim = mesh(new TH.TorusGeometry(.42, .04, 6, 28), Mt(NETA[v].c)); rim.rotation.x = Math.PI / 2; rim.position.y = .04; g.add(rim); } const s = sushi3d(v); s.position.y = .05; s.scale.setScalar(1.25); g.add(s); g.userData.v = v; return g; };
    // El mostrador se repone desde la cocina. Un pequeño conjunto de platos
    // reutilizables por ingrediente mantiene el coste estable toda la ronda.
    const vajilla = NETA.map(() => []);
    const servir = v => {
      const plato = vajilla[v].pop() || mkPlate(v);
      plato.userData.taken = false;
      plato.rotation.z = 0;
      plato.scale.setScalar(1);
      plato.children[2].visible = true;
      return plato;
    };
    const recoger = (p,plato) => {
      const k = p.plates.indexOf(plato);
      if (k < 0) return;
      p.plates.splice(k, 1);
      sc.remove(plato);
      vajilla[plato.userData.v].push(plato);
      if (p.seen === plato) p.seen = null;
    };
    const ords = P.map((p, i) => el('fzv-order su ' + (i ? 'r' : 'l'), '', colOf(S0, i)));
    const showOrd = () => P.forEach((p, i) => {
      if (!p.board) return;
      const o = p.board.o;
      ords[i].innerHTML = '<b>' + (ICO('geta') || 'Tablas') + ' ' + p.done + '</b>' +
        o.map((v, k) => '<span class="' + (k < p.got ? 'ok' : k === p.got ? 'nx' : '') +
          '" style="--k:' + NETA[v].c + '"><i></i>' + (k+1) + '<small>/' + o.length +
          '</small><strong>' + NETA[v].n + '</strong></span>').join('');
    });
    P.forEach(p => newBoard(p)); showOrd(); P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm');
    const pen = (i) => { const v = P[i].mon.getWorldPosition(new TH.Vector3()).setY(2.4).project(st.cam), r = G.FZK.localRect(st.r.domElement); const d = document.createElement('div'); d.className = 'fzsu-pen'; d.textContent = '−' + String(P[i].stun).replace('.', ',') + ' s'; d.style.left = (r.left + (v.x + 1) / 2 * r.width) + 'px'; d.style.top = (r.top + (1 - v.y) / 2 * r.height) + 'px'; ov().appendChild(d); setTimeout(() => d.remove(), 1300); };
    let run = false, spawnT = 0, tb = 0, extra = null;
    const deliver = async (i) => { const p = P[i], b = p.board; p.board = null; p.got = 0; p.done++; p.pts = p.done; st.grada?.dar(i,'triunfo'); G.FZ_OIDO?.marcador?.(P, 'done'); C.sfx.fan && C.sfx.fan(); st.confetti && st.confetti(b.g.position.clone().setY(2), 24);
      const a = b.g.position.clone(), z = new TH.Vector3((i ? 1 : -1) * .9, 1.75, -6.2); tags.set(i, `${ICO('geta')} ¡Tabla ${p.done}!`); tags.place();
      await st.tween(650, (k) => { b.g.position.lerpVectors(a, z, k); b.g.position.y += Math.sin(k * Math.PI) * 2.2; b.g.rotation.y = k * Math.PI * 2; });
      // Solo al completar la comanda. No alterar el reloj ni las señales de juego.
      tan.userData.rig?.act('barriga');
      G.FZ_TRAZO?.(st,z,'flor',0xffbc56,.91,false,i?.3:-.3);
      tb = 1; act(p.mon, 'cheer', 1.2); C.sfx.coin(5); st.burst(z.clone().setY(1.6), ['#ffd45a', colOf(S0, i), '#fff'], 22, { spd: 3 }); sc.remove(b.g);
      const sp = mesh(new TH.CylinderGeometry(.3, .24, .07, 20), Mt(colOf(S0, i))); sp.position.set((i ? 1 : -1) * .64, 1.74 + p.stack.length * .08, -5.9); sc.add(sp); p.stack.push(sp);
      if (run) { p.oi++; newBoard(p); showOrd(); tags.set(i, `${ICO('geta')} ${p.done}`); tags.place(); } };
    // Ambas cintas consumen dos sorteos por plato. Evita esperas sin el ingrediente
    // pedido, incluso si alguien ya ha pasado al pedido siguiente.
    const siguientePlato = (p, need) => {
      const oferta = p.rnd(), otro = Math.floor(p.rnd() * NETA.length);
      if (p.pedido !== need) { p.pedido = need; p.esperaPlato = 0; }
      const v = p.esperaPlato >= 2 || oferta < .38 ? need : otro;
      p.esperaPlato = v === need ? 0 : p.esperaPlato + 1;
      return v;
    };
    const enAro = p => p.plates.find(o => !o.userData.taken && Math.abs(o.position.z - ZR) < .62);
    const grab = (i) => {
      if (window.kPause?.paused) return;
      if (extra) {
        if (extra.open && extra.error[i] === Infinity) {
          // La unidad que se anuncia también resuelve el desempate.
          extra.error[i] = Math.round(Math.abs(extra.z - ZR) * 100);
          aviso(i,'Hecho','bien'); C.sfx.hit();
          tags.set(i, extra.error[i] ? extra.error[i] + ' cm del centro' : '¡Centro!'); tags.place();
        }
        return;
      }
      const p = P[i]; if (!run || p.stun > 0 || p.cool > 0 || !p.board || p.got >= p.board.o.length) return; p.cool = .3; const pl = enAro(p); act(p.mon, 'jump', .5);
      if (!pl) { C.tone(220, 0, .06, 'sine', .03); return; } pl.userData.taken = true; const v = pl.userData.v, b = p.board;
      if (v === b.o[p.got]) { st.grada?.dar(i,'alegria'); const k = p.got++, s = b.slots[k], piece = pl.children[2].clone(); C.sfx.coin(p.got); st.burst(pl.position.clone().setY(1.4), ['#ffd45a', '#fff'], 14, { spd: 3 });
        const from = pl.position.clone().setY(1.1), to = new TH.Vector3(); s.sl.getWorldPosition(to); pl.children[2].visible = false; sc.add(piece); piece.position.copy(from); piece.scale.setScalar(1.25);
        st.tween(140, (q) => pl.scale.setScalar(1 - q)).then(() => recoger(p,pl));
        const landed = st.tween(380, (q) => { piece.position.lerpVectors(from, to, q); piece.position.y += Math.sin(q * Math.PI) * 1.1; piece.scale.setScalar(1.25 - q * .25); }).then(() => { if (p.board !== b) { sc.remove(piece); return; } sc.remove(piece); s.sl.remove(s.gh); piece.position.set(0, 0, 0); piece.scale.setScalar(1); s.sl.add(piece); });
        // La tabla sólo parte cuando la última pieza ha aterrizado.
        showOrd(); if (p.got >= b.o.length) p.delivery = landed.then(() => deliver(i)); }
      else { p.stun = p.got >= 2 ? 1.4 : 2; st.grada?.dar(i,'pena'); C.sfx.lose(); act(p.mon, 'fall', 1.2); pen(i); tags.set(i, `¡Ese no! Sigue: ${NETA[b.o[p.got]].n}`); tags.place(); st.shake && st.shake(.25);
        const v0 = pl.position.clone(); st.tween(700, (q) => { pl.position.set(v0.x + (i ? 1 : -1) * q * 1.6, v0.y + Math.sin(q * Math.PI) * 1.2 - q * q * 1.1, v0.z + q * .4); pl.rotation.z = q * 6; }).then(() => recoger(p,pl)); } };
    const off = vsPads(S0, [{ t: ICO('hashi') || 'Atrapar' }], grab), aviso = G.FZ_AVISO_DUELO(S0);
    if (VP()) P.forEach((p, i) => { const r = p.ring; r.material = new TH.MeshBasicMaterial({ color: colOf(S0, i), transparent: true, opacity: .85 }); r.geometry = new TH.TorusGeometry(.6, .035, 8, 48); const gl = mesh(new TH.RingGeometry(.4, .62, 48), new TH.MeshBasicMaterial({ color: colOf(S0, i), transparent: true, opacity: .18, depthWrite: false, side: 2 })); gl.rotation.x = -Math.PI / 2; gl.position.set(p.x, .9, ZR); sc.add(gl); });
    let tableAspect;
    const frameTable = () => {
      if (tableAspect === st.cam.aspect) return;
      tableAspect = st.cam.aspect;
      const dist = 3.6 + 4.1 / (Math.tan(st.cam.fov * Math.PI / 360) * tableAspect);
      st.look(new TH.Vector3(0, 1.6, -3.9), Math.max(11.2, dist / (st.portrait ? 1.3 : 1)), 5.2);
      st.camP.copy(st.camT);
    };
    frameTable(); tags.place();
    // La primera pieza del pedido ya se ve al contar. No hay una cinta vacía al comenzar.
    const colocar = (p,v,z) => {
      const plato = servir(v);
      plato.position.set(p.x,.95,z); sc.add(plato); p.plates.push(plato);
    };
    P.forEach(p => {
      const [primero,segundo] = p.board.o;
      colocar(p,primero,ZR-2.9);
      colocar(p,(primero+1)%NETA.length,ZR-4.9);
      colocar(p,segundo,ZR-6.9);
    });
    spawnT = .56;
    await C.banner('Primero ' + NETA[orders[0][0]].n + '<small>Atrapa al ver el aro dorado</small>', 1650);
    { const lx = LJ(st, sc, 'matsuri', { c: new TH.Vector3(0, 0, -6), retex: false, ground: false, parts: false, mts: false, banks: false }); if (lx) { const L = LU(); sc.fog.near = 40; sc.fog.far = 140;
       const gl = []; sc.updateMatrixWorld(true); sc.traverse(o => { if (!o.isMesh || !o.material || !o.material.emissive || o.material.emissiveIntensity < .3) return; const w = o.getWorldPosition(new TH.Vector3()); if (w.z < -12 && w.y > 3) gl.push(w); }); if (gl.length) L.glows(lx, gl, '#ffb35a', 1.2);
       sc.traverse(o => { if (o.isHemisphereLight) { o.color.set(0xffe6c8); o.groundColor.set(0x6a4a2a); o.intensity = 1.15; } if (o.isDirectionalLight && o.castShadow) { o.color.set(0xffe2b8); o.intensity = 2.2; } }); } }
    await C.countdown(); run = true; const TL = 32, ck = F.clock(TL);
    await F.runLoop(st, (t, dt) => { frameTable(); ck.set(t); tb = Math.max(0, tb - dt * 2.5); troot.position.y = 1.2 + Math.sin(tb * Math.PI) * .3; for (let v = 0; v < 6; v++) { const it = menu.userData[v]; it.userData.spin.rotation.y = Math.sin(t * 1.2 + v) * .5; const hot = P.some(p => p.board && p.board.o[p.got] === v); it.scale.setScalar(hot ? 1.12 + Math.sin(t * 6) * .05 : 1); } spawnT -= dt;
      if (spawnT <= 0) {
        // Si la siguiente pieza ya viene en camino, anticipar la que la sigue.
        // Ambas cintas avanzan al mismo paso y consumen los mismos sorteos.
        P.forEach(p => {
          const o = p.board?.o, v = o?.[p.got], sigue = orders[(p.oi+1)%orders.length][0];
          const cerca = p.plates.some(b => !b.userData.taken && b.position.z < ZR+.35 && b.userData.v===v);
          const need = v==null ? sigue : cerca ? o[p.got+1] ?? sigue : v;
          colocar(p,siguientePlato(p,need),ZR-LEN+3-SPD*(dt+spawnT));
        });
        spawnT += .82 - .2*Math.min(1,t/TL);
      }
      P.forEach((p, i) => { p.stun -= dt; p.cool -= dt; p.ring.material.color.set(p.stun > 0 ? (Math.sin(t * 20) > 0 ? 0xe0262e : 0x888888) : colOf(S0, i)); for (let k = p.plates.length - 1; k >= 0; k--) { const o = p.plates[k]; if (o.userData.taken) continue; o.position.z += SPD * dt; if (o.position.z > 3.2) recoger(p,o); }
        const plate = enAro(p), need = p.board?.o[p.got];
        const ready = p.stun <= 0 && p.cool <= 0 && need != null;
        const match = ready && plate && plate.userData.v === need;
        // El aro se expande sobre el plato correcto al pasar por el centro.
        const reserva=match?1+.16*Math.max(0,1-Math.abs(plate.position.z-ZR)/.53):1;
        p.ring.scale.setScalar(p.ring.scale.x+(reserva-p.ring.scale.x)*(1-Math.exp(-24*dt)));
        if (p.coincide !== !!match) {
          p.coincide = !!match;
          ords[i].dataset.listo = match ? 'si' : 'no';
          if (match && !p.cpu) C.tone(810,0,.08,'sine',.045);
        }
        if (match) {
          p.ring.material.color.set(0xffe852);
          aviso(i,'¡Atrapa!','ya');
        } else if (ready && !plate && p.plates.some(o => !o.userData.taken && o.userData.v === need && o.position.z < ZR && o.position.z > ZR - 1.85)) {
          p.ring.material.color.set(0xffa549);
          aviso(i, 'Se acerca');
        } else if (p.stun > 0) aviso(i,'Pausa ' + Math.ceil(p.stun),'alto');
        else if (need == null) aviso(i,'¡Tabla!','bien');
        else if (plate) aviso(i,'Deja pasar','alto');
        else aviso(i, NETA[need].n);
        p.ring.scale.setScalar(match ? 1.1 : 1);
        if (p.cpu && ready && plate) {
          if (plate !== p.seen) {
            p.seen = plate;
            p.react = Math.random() < G.FZ_P(p.cpu,match ? .72 : .07) ? t + G.FZ_T(p.cpu,rnd(.1,.2)) : Infinity;
          }
          if (t >= p.react) { p.react = Infinity; grab(i); }
        }
        if (p.stun <= 0 && p.stun > -dt * 1.5 && p.board) { tags.set(i, `${ICO('geta')} ${p.done}`); } if (p.conv) p.conv.userData.tick(SPD * dt); });
      tags.place(); return t > TL; });
    run = false; ck.rm(); await Promise.all(P.map(p => p.delivery)); ords.forEach(o => o.remove());
    const tables = P[0].done - P[1].done, pieces = P[0].got - P[1].got;
    let advantage = tables || pieces;
    P.forEach((p, i) => tags.set(i, `${ICO('geta')} ${p.done} · ${p.got} en curso`)); tags.place();
    let reason = tables ? 'por tablas entregadas' : 'por piezas en curso';
    if (!advantage) {
      // Una pieza idéntica en cada cinta. Ambos tienen una pulsación para acertar al centro.
      const v = ri(NETA.length), plates = P.map(p => {
        p.plates.forEach(o => sc.remove(o)); p.ring.material.color.set(0xffcb37);
        const plate = mkPlate(v); plate.position.set(p.x, .95, ZR - 4); sc.add(plate); return plate;
      });
      extra = { open: false, error: [Infinity, Infinity], z: ZR - 4 };
      await C.banner('Desempate · Toca una vez al centro del aro', 1700);
      extra.open = true;
      const aim = P.map(p => p.cpu ? G.FZ_T(p.cpu, rnd(-180, 180)) / 1000 : 0);
      await F.runLoop(st, t => {
        extra.z = ZR - 4 + t * 2;
        plates.forEach((o, i) => {
          if (extra.error[i] !== Infinity) return;
          o.position.z = extra.z;
          const center = Math.abs(extra.z - ZR) < .5;
          aviso(i,center ? '¡Atrapa!' : 'Centro',center ? 'ya' : 'espera');
          if (P[i].cpu && t >= 2 + aim[i]) grab(i);
        });
        return t >= 3 || extra.error.every(Number.isFinite);
      });
      extra.open = false;
      const [x, y] = extra.error;
      advantage = x === y ? 0 : y - x;
      reason = 'por precisión';
    }
    off();
    const win = advantage ? (advantage > 0 ? 0 : 1) : -1;
    if (win >= 0) await C.banner(`${C.esc(S0.pl[win].name)} gana ${reason}`, 1400);
    await winFx(st, P, win, tags, 'sushi'); tags.rm(); P.forEach(p => p.conv && p.conv.userData.dispose()); return outcome(win); } };

// ===================== VS 5) Trompos de festival (palanca, empujar fuera) =====================
// Fracción exacta del paso en que el centro cruza la circunferencia o se agota el giro.
const topExit = (p, R) => {
  const dx = p.x - p.x0, dz = p.z - p.z0, a = dx * dx + dz * dz;
  const b = p.x0 * dx + p.z0 * dz, c = p.x0 ** 2 + p.z0 ** 2 - R * R;
  const edge = a > 0 && p.x ** 2 + p.z ** 2 > R * R ? (-b + Math.sqrt(Math.max(0, b * b - a * c))) / a : Infinity;
  const stop = p.spin <= 0 ? p.spin0 / (p.spin0 - p.spin) : Infinity;
  p.exit = Math.min(edge, stop); p.fell = edge < stop;
};
// La CPU decide sobre la misma proyección que pinta el aro naranja.
// Reservar el contragiro para el borde en vez de apuntar siempre al rival.
const riesgoTrompo = (p,R) => Math.hypot(p.x+.25*p.vx,p.z+.25*p.vz) > .78*R;
const choqueTrompo = (a,b,rel) => {
  // El roce de dos trompos en reposo no vale un impacto a toda velocidad.
  // Una entrada con impulso cuesta más giro al que recibe el golpe.
  const fuerza = Math.min(1, rel/3);
  const ventaja = Math.min(.01,Math.max(-.01,(a.spin-b.spin)*.02));
  a.spin -= (.032-ventaja)*fuerza;
  b.spin -= (.032+ventaja)*fuerza;
};
const giroVisible = p => Math.max(0, Math.round(p.spin * 1000));
DUEL.koma = { n: 'Trompos de Festival', e: '', noDress: true, d: 'Primero lanza tu trompo: toca cuando la barra esté en lo verde para que gire con más fuerza. Luego muévelo con ◀ ▶ y choca al otro para sacarlo del plato. Pierde quien salga del plato o se quede sin vueltas.', how: () => '◀ ▶ Empuja al otro',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#2a1a4a', '#6b4aa8', '#ffcf8a'); st.setScene(sc); F.floor(sc, 0x5a3a2a, 80);
    if (!VP()) { for (let k = -5; k <= 5; k++) sc.add(lantern(k * 1.6, 3.8 + Math.cos(k * .5) * .4, -4, .9)); for (let k = 0; k < 14; k++) sc.add(sprite('✨', .4, rnd(-10, 10), rnd(5, 9), rnd(-12, -6))); }
    else if (G.FZ_FX2 && G.FZ_FX2.chochin) for (let k = -5; k <= 5; k++) { const c = G.FZ_FX2.chochin(.26, k % 2 ? 0xffd23a : 0xd42a1e); c.position.set(k * 1.6, 3.8 + Math.cos(k * .5) * .4, -4); sc.add(c); }
    const R = 2.6; let dishG = null; if (VP()) { dishG = VP().komaDish(R); sc.add(dishG); } else { const dish = mesh(new TH.CylinderGeometry(R + .25, R - .2, .5, 48), Mt(0xd9c49a, { roughness: .8 })); dish.position.y = .25; sc.add(dish); const top0 = mesh(new TH.CylinderGeometry(R, R, .02, 48), Mt(0xf2e4c4)); top0.position.y = .51; sc.add(top0);
    const rim = mesh(new TH.TorusGeometry(R + .1, .08, 8, 48), Mt(0xe0262e)); rim.rotation.x = Math.PI / 2; rim.position.y = .52; sc.add(rim); }
    const P = [];
    for (let i = 0; i < 2; i++) { let g; const c = parseInt(colOf(S0, i).slice(1), 16); if (VP()) { g = VP().koma(colOf(S0, i), i); g.scale.setScalar(1.05); } else { g = new TH.Group(); const body = mesh(new TH.ConeGeometry(.42, .55, 20), Mt(c, { metalness: .3, roughness: .35 })); body.rotation.x = Math.PI; body.position.y = .3; g.add(body);
      const cap = mesh(new TH.CylinderGeometry(.43, .43, .14, 20), Mt(0xffffff)); cap.position.y = .62; g.add(cap); const stripe = mesh(new TH.CylinderGeometry(.44, .44, .05, 20), Mt(c)); stripe.position.y = .62; g.add(stripe); const knob = mesh(new TH.CylinderGeometry(.06, .06, .2, 8), Mt(0x333333)); knob.position.y = .78; g.add(knob);
      g.scale.setScalar(1.25); } g.position.set(i ? 1.3 : -1.3, .52, 0); sc.add(g);
      const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(i ? 3.3 : -3.3, 0, 1.6); mon.rotation.y = i ? -Math.PI / 2 - .5 : Math.PI / 2 + .5; sc.add(mon);
      P.push({ g, mon, x: i ? 1.3 : -1.3, z: 0, vx: 0, vz: 0, spin: 0, inp: 0, pts: 0, out: false, cpu: cpu(S0, i), ph: -Math.PI/2 }); }
    P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm'); let aspecto;
    const verPlato = () => {
      if (aspecto === st.cam.aspect) return;
      aspecto = st.cam.aspect;
      G.FZ_FIT(st, new TH.Vector3(0,.55,.3),6.4,4.2,4.25,1.65);
      st.camP.copy(st.camT);
    };
    verPlato();
    { const lx = LJ(st, sc, 'matsuri', { c: new TH.Vector3(0, 0, 0) }); if (lx) { const L = LU(), X2 = G.FZ_FX2; sc.children.filter(o => o.isSprite && o.position.z < -5 && o.position.y > 4.5).forEach(o => sc.remove(o));
       if (X2 && X2.stall) [[-7.5, -7, .55], [-2.6, -9.2, .15], [2.6, -9.2, -.15], [7.5, -7, -.55], [-10.5, -2.5, 1.1], [10.5, -2.5, -1.1]].forEach(([x, z, ry], k) => { const s2 = X2.stall([0xe0392b, 0x2a6ad4, 0xf39c12, 0x2aa86a, 0xc8202a, 0x8a3ab8][k]); s2.position.set(x, 0, z); s2.rotation.y = ry; s2.scale.setScalar(1.5); sc.add(s2); });
       L.string(lx, new TH.Vector3(-8, 4.6, -6.5), new TH.Vector3(8, 4.6, -6.5), 15, { sag: 1.1, gs: 1.3 }); L.string(lx, new TH.Vector3(-10.5, 4.2, -1), new TH.Vector3(-3, 4.8, -9.6), 8, { sag: .8 }); L.string(lx, new TH.Vector3(10.5, 4.2, -1), new TH.Vector3(3, 4.8, -9.6), 8, { sag: .8 });
       L.forest(lx, 'cedar', L.scatter(lx, 22, -1.2, 1.2, 18, 40, 1.4, 2)); L.village(lx, 10, -1.2, 1.2, 42, 70); L.hanabi(lx, { n: 3, R: 85, y0: 15, y1: 30, r: 12 }); } }
    // 1) lanzamiento: barra que va y viene
    const bars = P.map((p, i) => el('fzv-bar ' + (i ? 'r' : 'l'), '<i></i><em style="left:85%;width:22%"></em>', colOf(S0, i)));
    let phase = 'ready';
    const fill = p => (Math.sin(p.ph) + 1) / 2;
    const launch = i => {
      const p = P[i];
      if (p.locked || phase !== 'launch') return;
      p.locked = true; aviso(i,'Listo','bien');
      p.spin = .55 + .45 * Math.max(0, 1 - Math.abs(fill(p) - .85) / .5);
      tags.set(i, `${ICO('koma')} ${Math.round(p.spin * 100)}%`); tags.place();
      if (!p.cpu) C.sfx.hit();
    };
    const off = vsPads(S0, [{ t: '◀' }, { t: '▶' }], (i, s) => {
      if (phase === 'go') P[i].inp = s ? 1 : -1;
      else launch(i);
    }, (i, s) => { if (phase === 'go' && P[i].inp === (s ? 1 : -1)) P[i].inp = 0; });
    // Una sola decisión por lanzamiento, independiente de la frecuencia de pantalla.
    const aviso = G.FZ_AVISO_DUELO(S0);
    P.forEach((p,i) => {
      // Aro de energía sobre el dohyo. Dos mallas para toda la partida.
      p.dial = new TH.Mesh(new TH.RingGeometry(.51,.57,48), new TH.MeshBasicMaterial({
        transparent:true, opacity:.88, depthWrite:false, color:colOf(S0,i)
      }));
      p.dial.rotation.x = -Math.PI/2; sc.add(p.dial);
      p.dial.position.set(p.x,.56,p.z);
      if (p.cpu) {
        p.reaction = G.FZ_T(p.cpu, .8);
        p.margin = Math.min(.28, G.FZ_T(p.cpu, rnd(.07, .22)));
      }
    });
    C.banner('¡Toca en lo verde para lanzar con fuerza!', 1300); await sleep(400);
    phase = 'launch';
    await F.runLoop(st, (t, dt) => {
      P.forEach((p, i) => {
        if (p.locked) return;
        verPlato(); p.ph += dt * (Math.abs(fill(p)-.85)<.16 ? 2.15 : 3.4);
        const v = fill(p), zone = Math.abs(v-.85) <= .11;
        aviso(i,zone ? '¡Lanza!' : 'Espera',zone ? 'ya' : 'espera');
        p.dial.material.color.set(zone ? 0xffdf53 : colOf(S0,i));
        p.dial.geometry.setDrawRange(0, 6*Math.round(48*v));
        bars[i].querySelector('i').style.width = (v * 100) + '%';
        if (p.cpu && t >= p.reaction && Math.abs(v - .85) < p.margin) launch(i);
        if (!p.locked && t >= 7) { p.locked = true; p.spin = .55; aviso(i,'Listo'); }
      });
      return P.every(p => p.locked);
    });
    phase = 'ready';
    bars.forEach(b => b.remove()); P.forEach(p => act(p.mon, 'cheer', 1)); await C.banner('<b class="big">¡Go-shoot!</b>', 700, 'cd'); C.sfx.go && C.sfx.go(); phase = 'go'; const ck = F.clock(30);
    P.forEach((p, i) => { p.vx = (i ? -1 : 1) * .8; p.vz = rnd(-.4, .4); });
    const segunda=F.contraplano?.(st,P.map(p=>p.g));
    let loser = -1; await F.runLoop(st, (t, dt) => { verPlato(); ck.set(t);
      P.forEach((p, i) => { p.x0 = p.x; p.z0 = p.z; p.spin0 = p.spin; const q = P[1 - i];
        if (p.cpu) { p.cd = (p.cd || 0) - dt; if (p.cd <= 0) { p.cd = rnd(.25, .5); const dx = q.x - p.x; p.inp = riesgoTrompo(p,R) ? -Math.sign(p.x) : (Math.random() < G.FZ_P(p.cpu, .8) ? Math.sign(dx) : 0); } }
        // control: ◀ ▶ mueve en el eje de la pantalla; un poco de atracción al centro (plato cóncavo)
        // Un contragiro al entrar en ámbar, a cambio de giro. Hay que recuperar el
        // centro y volver a dirigir hacia él para obtener otro, sin repetir por fotograma.
        const r = Math.hypot(p.x,p.z), salida = (p.vx*p.x + p.vz*p.z) / Math.max(.01,r);
        if (r < .55*R) p.rescatado = false;
        if (!p.rescatado && salida > .4 && p.spin > .06 && (p.inp !== p.antes || !p.peligro) &&
            p.inp*p.x < 0 && Math.hypot(p.x+.25*p.vx,p.z+.25*p.vz) > .78*R) {
          const freno = (salida * .62 + .75) / Math.max(.01,r);
          p.vx -= freno*p.x; p.vz -= freno*p.z; p.spin -= .035;
          p.rescatado = true; p.frenoHasta = t + .52;
          C.tone(580, 0, .14, 'sine', .05, 790);
        }
        p.antes = p.inp;
        if (Math.abs(p.x) > 1.9 && p.x * p.inp < 0 && p.vx * p.x > 0) p.vx *= Math.exp(-dt * .85);
        p.vx += p.inp * 3 * dt - p.x * ((st.edicion==='d:koma') ? .58 : .8) * dt; p.vz += -p.z * 1.1 * dt + Math.sin(t * 2.2 + i * 2) * .5 * dt; p.vx *= Math.pow((st.edicion==='d:koma') ? .76 : .6, dt); p.vz *= Math.pow(.6, dt);
        p.x += p.vx * dt; p.z += p.vz * dt; p.spin -= dt * (.022 + Math.hypot(p.vx, p.vz) * .004); });
      const a = P[0], b = P[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < 1.0 && !a.out && !b.out) { const nx = d ? dx / d : 1, nz = d ? dz / d : 0, rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (rel > 0) { const ka = .55 + b.spin * .6, kb = .55 + a.spin * .6; a.vx -= rel * nx * ka; a.vz -= rel * nz * ka; b.vx += rel * nx * kb; b.vz += rel * nz * kb; choqueTrompo(a,b,rel); if (rel>.35) {
          const punto=new TH.Vector3((a.x+b.x)*.5,.94,(a.z+b.z)*.5);
          G.FZ_TRAZO?.(st,punto,'corte',rel>1.8?0xffac36:0xfff5bf,Math.min(1.3,.48+.18*rel),true,Math.atan2(nz,nx));
          G.FZ_JUGO?.golpe(punto, Math.min(1.3, .4 + .3 * rel), 0xffb336); if (rel > 1.2) G.FZ_JUGO?.freno(60);
          C.sfx.bump(); st.burst(new TH.Vector3((a.x + b.x) / 2, .9, (a.z + b.z) / 2), ['#fff', '#ffd45a'], 12, { spd: 4 }); a.mon.userData.hitK = .6; b.mon.userData.hitK = .6; } }
        const push = (1.0 - d) / 2; a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push; }
      P.forEach((p, i) => {
        topExit(p, R);
        const danger = riesgoTrompo(p,R);
        if (danger && !p.peligro && !p.cpu) C.tone(340,0,.09,'triangle',.04,190);
        p.peligro = danger;
        const radio=p.frenoHasta>t?1.07:danger?1.21:1;
        p.dial.scale.setScalar(p.dial.scale.x+(radio-p.dial.scale.x)*(1-Math.exp(-21*dt)));
        p.dial.position.set(p.x,.56,p.z);
        p.dial.geometry.setDrawRange(0,6*Math.round(48*Math.max(0,p.spin)));
        p.dial.material.color.set(p.frenoHasta > t ? 0x6bffca : danger ? 0xffa235 : colOf(S0,i));
        if (p.frenoHasta > t) aviso(i,'¡Freno!','ya');
        else if (danger) aviso(i,p.x > 0 ? 'Izquierda' : 'Derecha','alto');
        else aviso(i,'Dirige');
        p.g.rotation.y += dt * (8 + p.spin * 30); const wob = Math.max(0, .35 - p.spin) * 1.6;
        p.g.rotation.z = Math.sin(t * 9) * wob; p.g.rotation.x = Math.cos(t * 9) * wob; p.g.position.set(p.x, .52, p.z);
        const pct = (giroVisible(p) / 10).toFixed(1);
        st.grada?.fase(i,Math.hypot(p.x,p.z)>R*.86?'susto':pct<32?'pena':'atento');
        tags.set(i, `${ICO('koma')} ${pct}%${Math.hypot(p.x, p.z) > R * .86 ? ' · Borde' : ''}`);
        p.g.userData.fx && p.g.userData.fx(p.spin, t);
      });
      tags.place();
      segunda?.tomar(t);
      const crossing = Number.isFinite(Math.min(a.exit, b.exit));
      if (!crossing && t < 30) return false;
      const simultaneous = !crossing || Math.abs(a.exit - b.exit) < 1e-7;
      const diff = simultaneous ? giroVisible(a) - giroVisible(b) : a.exit - b.exit;
      loser = diff ? (diff < 0 ? 0 : 1) : -1;
      if (simultaneous) {
        if (diff) C.banner('Decide el giro restante', 1000);
      } else {
        const p = P[loser], name = C.esc(S0.pl[loser].name);
        if (p.fell) {
          C.sfx.fall(); const start = p.g.position.clone(), dir = new TH.Vector3(p.x, 0, p.z).normalize(), rot = p.g.rotation.z;
          st.tween(500, k => { p.g.position.copy(start).addScaledVector(dir, 1.8 * k); p.g.position.y = .52 - k * .5; p.g.rotation.z = rot + 3 * k; });
          C.banner(`¡El trompo de ${name} salió del plato!`, 1000, 'bad');
        } else {
          C.tone(300, 0, .5, 'triangle', .08, 90);
          st.tween(500, k => { p.g.rotation.z = k * 1.3; p.g.position.y = .52 - k * .1; });
          C.banner(`¡El trompo de ${name} dejó de girar!`, 1000, 'bad');
        }
      }
      return true;
    });
    ck.rm(); off(); phase = 'end';
    if (loser >= 0) P[1 - loser].pts = 1;
    P.forEach(p => p.g.userData.fx && p.g.userData.fx(0, 0));
    const ultimo = P[loser], fuera = ultimo?.fell;
    const centro = ultimo ? ultimo.g.position.clone() : new TH.Vector3();
    const borde = centro.clone();
    if (fuera) borde.addScaledVector(new TH.Vector3(ultimo.x, 0, ultimo.z).normalize(), 1.8);
    await F.instante(st, 600, {
      cuando:!!ultimo, foco:centro.setY(.93), hasta:borde.setY(fuera ? .6 : .9),
      elevacion:fuera ? .45 : .71, giro:centro.x < 0 ? .12 : -.12,
      distancia:.75, ancho:1.48, alto:1.2, tags
    }, () => sleep(600));
    if(segunda && (Math.abs(P[0].spin-P[1].spin)<.12 || (fuera&&P[1-loser].peligro))){
      for(const p of P)p.dial.visible=false;
      await segunda.ver('El último giro',{giro:centro.x<0?.78:-.78,margen:1.04,tags});
    }
    await winFx(st, P, loser < 0 ? -1 : 1 - loser, tags, 'koma'); tags.rm(); P.forEach(p => p.g.userData.dispose && p.g.userData.dispose()); dishG && dishG.userData.dispose(); return end(P); } };

// ===================== VS 6) Hata-age: sube la bandera correcta =====================
DUEL.hata = { n: '¡Arriba la Roja!', e: '🚩', noDress: true, d: 'Juego clásico japonés de banderas. Tanuki sube la bandera ROJA o la BLANCA: toca rápido tu botón del mismo color. ¡Ojo! A veces Tanuki solo amaga y la baja: si tocas, pierdes el punto. Gana quien llegue a 5.', how: () => '🟥 ⬜ El mismo color',
  // Mario (2026-12-17): Tanuki 3D bueno (el anfitrión) y banderas grandes que se ven clarito subir y bajar
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const sc = st.newScene('#9fd3ff', '#e2f4ff', '#fffaf0'); st.setScene(sc); F.floor(sc, 0xd9c08a, 80); backdrop(sc, -8);
    // bandera de tela que ondea; u = 0 abajo (colgando a un lado), 1 arriba (bien alta y derecha)
    const mkFlag = (col, side, big) => { const g = new TH.Group(), L = big ? 1.5 : 1.0, W = big ? 1.05 : .7, H = big ? .7 : .48;
      const pole = mesh(new TH.CylinderGeometry(.035 * (big ? 1.3 : 1), .035 * (big ? 1.3 : 1), L, 8), Mt(0x6b4423)); pole.position.y = L / 2; g.add(pole);
      const knob = mesh(new TH.SphereGeometry(.06 * (big ? 1.3 : 1), 10, 8), Mt(0xffc21a, { metalness: .4, roughness: .3 })); knob.position.y = L + .03; g.add(knob);
      const geo = new TH.PlaneGeometry(W, H, 14, 2); geo.translate(W / 2, 0, 0); const base = geo.attributes.position.array.slice();
      const cloth = new TH.Mesh(geo, new TH.MeshStandardMaterial({ color: col, side: TH.DoubleSide, roughness: .6, emissive: col, emissiveIntensity: col === 0xffffff ? .12 : .18 })); cloth.castShadow = true;
      cloth.position.set(side * .03, L - H / 2 - .02, 0); cloth.scale.x = side; g.add(cloth);
      const edge = mesh(new TH.BoxGeometry(W, .025, .03), Mt(col === 0xffffff ? 0xcccccc : 0x9a1018)); edge.position.set(side * (W / 2 + .03), L - H - .02, 0); g.add(edge);
      const fu = { u: 0, wave: 1, g, L };
      cloth.onBeforeRender = () => { const t = performance.now() / 1000, p = geo.attributes.position.array, amp = .05 + .1 * fu.wave;
        for (let k = 0; k < p.length; k += 3) { const x = base[k]; p[k + 2] = Math.sin(x * 6 - t * 9) * amp * (x / W) + Math.sin(x * 11 - t * 13) * .02 * (x / W); p[k + 1] = base[k + 1] - (x / W) * (x / W) * .08 * (1 - fu.wave); }
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
      return fu; };
    // pose de la bandera: de colgar abajo-afuera a alzarse sobre la cabeza
    const pose = (f, side, down, upP) => { const u = f.u, e = u * u * (3 - 2 * u); f.g.position.set(down[0] + (upP[0] - down[0]) * e, down[1] + (upP[1] - down[1]) * e + Math.sin(e * Math.PI) * .25, down[2] + (upP[2] - down[2]) * e); f.g.rotation.z = -side * (1.95 * (1 - e) + .1 * e); f.g.rotation.x = .25 * (1 - e); };
    const to = (f, u1, ms) => { const u0 = f.u; return st.tween(ms, (k) => { f.u = u0 + (u1 - u0) * k; }); };
    // Tanuki 3D (el mismo anfitrión del tablero) sobre su tarima
    const plat = mesh(new TH.CylinderGeometry(1.3, 1.45, .35, 32), Mt(0xe0262e)); plat.position.set(0, .17, -2.4); sc.add(plat);
    const rim = mesh(new TH.TorusGeometry(1.32, .05, 8, 40), Mt(0xffd45a, { metalness: .4 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, .35, -2.4); sc.add(rim);
    const TH_ = 1.9; let tan = G.FZ_TANUKI3D ? await G.FZ_TANUKI3D(TH_).catch(() => null) : null; const tan3d = !!tan;
    if (!tan) tan = G.FZ_TANUKI ? G.FZ_TANUKI() : sprite('🦝', 2, 0, 1, 0); if (tan3d && tan.userData.props) tan.userData.props.forEach(o => o.visible = false);
    const root = new TH.Group(); root.position.set(0, .35, -2.4); root.add(tan); sc.add(root);
    // banderas de Tanuki en sus manos: roja a la izquierda de la pantalla, blanca a la derecha
    const TD = [[-.8, 1.0, .2], [.8, 1.0, .2]], TU = [[-.62, 1.75, .25], [.62, 1.75, .25]], TS = [-1, 1];
    const TF = [mkFlag(0xe0262e, -1, true), mkFlag(0xffffff, 1, true)]; TF.forEach((f, k) => { root.add(f.g); pose(f, TS[k], TD[k], TU[k]); });
    // luz de color detrás de la bandera alzada
    const glows = [0xff3b4a, 0xffffff].map((c, k) => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: c, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); s.scale.set(2.6, 2.6, 1); s.position.set(TU[k][0] * 1.25, TU[k][1] + 1.2, 0); root.add(s); return s; });
    // cartel con la orden encima de Tanuki
    const sayEl = document.createElement('div'); sayEl.className = 'fzh-say'; ov() && ov().appendChild(sayEl);
    const say = (html, cls) => { sayEl.className = 'fzh-say on ' + (cls || ''); sayEl.innerHTML = html; }, hush = () => { sayEl.className = 'fzh-say'; };
    const P = [];
    for (let i = 0; i < 2; i++) { const x0 = i ? 2.5 : -2.5, mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(x0, 0, .9); mon.rotation.y = Math.PI * (i ? 1.12 : .88); sc.add(mon);
      const fl = [mkFlag(0xe0262e, -1, false), mkFlag(0xffffff, 1, false)], dn = [[x0 - .5, .72, 1.15], [x0 + .5, .72, 1.15]], upp = [[x0 - .45, 1.25, 1.15], [x0 + .45, 1.25, 1.15]];
      fl.forEach((f, k) => { f.wave = .4; sc.add(f.g); pose(f, TS[k], dn[k], upp[k]); });
      P.push({ mon, fl, dn, upp, pts: 0, cpu: cpu(S0, i), lock: false }); }
    // todas las banderas se acomodan cada cuadro según su u
    const poser = () => { TF.forEach((f, k) => { pose(f, TS[k], TD[k], TU[k]); glows[k].material.opacity = Math.max(0, f.u - .6) * 1.6; }); P.forEach(p => p.fl.forEach((f, k) => pose(f, TS[k], p.dn[k], p.upp[k]))); }; st.upd.push(poser);
    P.forEach(p => { if (!p.mon.userData.tagY) p.mon.userData.tagY = 1.75; }); const tags = F.tags(st, P.map(p => p.mon), 'sm');
    let want = null, open = false, fake = false, first = -1;
    const press = (i, s) => { const p = P[i]; if (p.lock) return; const f = p.fl[s]; to(f, 1, 110).then(() => setTimeout(() => to(f, 0, 220), 380));
      if (!open) { if (fake || want === null) { p.lock = true; p.pts = Math.max(0, p.pts - 1); C.sfx.lose(); tags.set(i, fake ? '🙈 ¡Te engañó! −1' : '❌ ¡Muy pronto! −1'); tags.place(); act(p.mon, 'fall', .9); } return; }
      if (s === want) { if (first < 0) { first = i; open = false; } } else { p.lock = true; C.sfx.lose(); tags.set(i, '❌ ¡Color equivocado!'); tags.place(); } };
    const off = vsPads(S0, [{ t: '🟥', cls: 'red' }, { t: '⬜', cls: 'white' }], press);
    vlook(st, new TH.Vector3(0, 1.55, -.6), 8.6, 3.2); st.camP.copy(st.camT);
    { const lx = LJ(st, sc, 'haru', { c: new TH.Vector3(0, 0, -2), fujiTh: -.3 }); if (lx) { const L = LU(), TP = G.FZ_TEMPLO;
       const hall = TP && TP.sensoji ? TP.sensoji() : null; if (hall) { hall.position.copy(lx.at(.05, 19)); hall.rotation.y = Math.atan2(lx.c.x - hall.position.x, lx.c.z - hall.position.z); hall.scale.setScalar(1.3); sc.add(hall); }
       L.forest(lx, 'sakura', [[-7.5, -6, 1.3], [7.6, -7, 1.35], [-10.5, -1, 1.2], [10.5, -1.5, 1.25], [-12, -11, 1.4], [12.5, -12, 1.4]]); L.forest(lx, 'cedar', L.scatter(lx, 26, -1.2, 1.2, 28, 60, 1.3, 2));
       [-1, 1].forEach(sd => { L.toro(lx, sd * 4.6, -6, 1.3); L.toro(lx, sd * 4.6, -9.5, 1.3); });
       L.string(lx, new TH.Vector3(-7, 4.2, -4.5), new TH.Vector3(7, 4.2, -4.5), 12, { sag: .8, cols: [0xd42a1e, 0xffffff] }); } }
    P.forEach((p, i) => tags.set(i, '⭐ 0')); await sleep(60); tags.place();
    // demostración antes de empezar: así se ve cuando Tanuki SUBE cada bandera
    say('Así subo la <b class="r">ROJA</b> 🟥'); await to(TF[0], 1, 380); await sleep(700); await to(TF[0], 0, 300);
    say('Y así la <b class="w">BLANCA</b> ⬜'); await to(TF[1], 1, 380); await sleep(700); await to(TF[1], 0, 300);
    say('Si solo amago… ¡no toques! 😜'); await to(TF[0], .32, 220); await sleep(350); await to(TF[0], 0, 260); await sleep(500); hush();
    await C.countdown();
    const SAY = ['Aka age!', 'Shiro age!']; let rounds = 0;
    try { while (P[0].pts < 5 && P[1].pts < 5 && rounds < 16) { rounds++; first = -1; open = false; fake = false; want = null; P.forEach(p => p.lock = false); hush(); await sleep(rnd(700, 1600));
      const s = ri(2); fake = rounds > 2 && Math.random() < .25;
      if (fake) { // amago: la bandera sube apenas, tiembla y baja
        act(tan, 'wave', .8); await to(TF[s], .34, 200); C.tone(500, 0, .08, 'sine', .05); await sleep(260); await to(TF[s], 0, 260);
        P.forEach((p, i) => { if (p.cpu && Math.random() < G.FZ_P(p.cpu, .12)) press(i, s); }); await sleep(800); act(tan, 'cheer', 1); say('😜 ¡Era broma!', 'fk'); fake = false; await sleep(700); continue; }
      want = s; open = true; to(TF[s], 1, 170); act(tan, 'jump', .6); say(s ? '⬜ ¡<b class="w">BLANCA</b> arriba!' : '🟥 ¡<b class="r">ROJA</b> arriba!', s ? 'wt' : 'rd');
      st.burst(new TH.Vector3(TU[s][0] * 1.3, 2.35 + 1.4, -2.2), s ? ['#fff', '#cfe8ff'] : ['#ff4d6d', '#ffd45a'], 14, { spd: 3 });
      if (K.speak) try { K.speak(SAY[s], 'ja'); } catch (e) { } C.tone(s ? 880 : 660, 0, .1, 'square', .05);
      P.forEach((p, i) => { if (p.cpu) setTimeout(() => press(i, Math.random() < G.FZ_P(p.cpu, .88) ? s : 1 - s), G.FZ_T(p.cpu, rnd(420, 760))); });
      await F.runLoop(st, (t) => !open || t > 2.2 || P.every(p => p.lock)); open = false; await sleep(750); to(TF[s], 0, 300);
      if (first >= 0) { P[first].pts++; C.sfx.coin(P[first].pts); act(P[first].mon, 'jump', .9); st.burst(P[first].mon.position.clone().setY(2), ['#ffd45a', '#fff', colOf(S0, first)], 16, { spd: 3 }); tags.set(first, '⭐ ' + P[first].pts); tags.set(1 - first, '⭐ ' + P[1 - first].pts); tags.place(); }
      await sleep(600); P.forEach((p, i) => tags.set(i, '⭐ ' + p.pts)); tags.place(); } }
    finally { off(); sayEl.remove(); const k = st.upd.indexOf(poser); if (k >= 0) st.upd.splice(k, 1); }
    const w = P[0].pts === P[1].pts ? -1 : P[0].pts > P[1].pts ? 0 : 1; await winFx(st, P, w, tags, 'hata'); tags.rm(); return end(P); } };
// ayudas compartidas con fiesta-minis-vs2.js
G.FZV = { cierreDuelo, outcome, vsPads, el, backdrop, lantern, sprite, fade, winFx, vlook, colOf, end, cpu, seeded, act, KEYS };
})();
