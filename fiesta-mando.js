// fiesta-mando.js — pedido de Mario (2026-12-19): en el tablero, con el botón «−» (o su homólogo) recorrer TODO el mapa,
// y con «+» pausar. Homólogos: Switch − / + · PS5 Create o panel táctil / Options · Xbox Vista / Menú.
// - Mapa: el juego se detiene (pausa.js) y la cámara queda libre: palanca izquierda mueve, derecha gira e inclina,
//   gatillos acercan/alejan, A va de jugador en jugador, Y muestra el tablero entero, B o − vuelve. Con el dedo: arrastrar y pellizcar.
// - Pausa: todo se congela (minijuegos también) y sale un menú: Seguir, Ver el mapa, Música, Salir.
// gamepad.js llama G.FZ_MANDO.pad(...) y, mientras el mapa o la pausa están abiertos, no hace nada más.
(() => {
  const G = K.games = K.games || {};
  const PZ = window.kPause; if (!PZ) return;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const T = () => window.THREE, S = () => G._fz && G._fz();
  const pads = () => (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);
  const pr = (b) => !!b && (b.pressed || b.value > .5), val = (b) => !b ? 0 : Math.max(b.value || 0, b.pressed ? 1 : 0);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // sonidos solo al abrir y al cerrar: en pausa el audio está detenido (si no, se juntarían todos al seguir)
  const snd = (k) => { if (PZ.paused && k !== 'in') return; try { K.tacto && K.tacto.play(k === 'in' ? 'opt' : k === 'out' ? 'back' : 'tab'); } catch (e) { } };
  const BTN_MAP = [8, 17], BTN_PAUSE = 9; // 8 = − / Create / Vista; 17 = panel táctil de PS5 (si el aparato lo manda)

  // ---------- dibujos de los botones (sin emojis): cada familia con su botón ----------
  const fam = () => (G.FZ_GPFAM && G.FZ_GPFAM()) || '';
  const url = (svg) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
  const D = `<defs><radialGradient id="d" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#535a68"/><stop offset=".6" stop-color="#262a33"/><stop offset="1" stop-color="#101217"/></radialGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#8d93a0"/></linearGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bd"/><stop offset=".45" stop-color="#e4ab3c"/><stop offset="1" stop-color="#7c4c0f"/></linearGradient></defs>`;
  const pill = (w, inner, gold) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 40">${D}<rect x="2" y="5" width="${w - 4}" height="32" rx="16" fill="#05060a"/><rect x="2" y="3" width="${w - 4}" height="32" rx="16" fill="${gold ? 'url(#g)' : 'url(#d)'}" stroke="${gold ? '#2a1506' : 'url(#s)'}" stroke-width="2"/>${inner}</svg>`;
  const txt = (x, t, c = '#fff', sz = 15) => `<text x="${x}" y="25" text-anchor="middle" font-family="'Arial Rounded MT Bold','Arial Black',system-ui,sans-serif" font-weight="900" font-size="${sz}" fill="${c}">${t}</text>`;
  const lines = (cx) => [13, 19, 25].map(y => `<rect x="${cx - 8}" y="${y - 1.4}" width="16" height="2.8" rx="1.4" fill="#fff"/>`).join('');
  const GL = {
    'map-gen': () => pill(40, txt(20, '9')), 'pz-gen': () => pill(40, txt(20, '10')),
    'zl-gen': () => pill(46, txt(23, '7')), 'zr-gen': () => pill(46, txt(23, '8')),
    // botón del mapa
    'map-ns': () => pill(40, `<rect x="11" y="17" width="18" height="4.6" rx="2.3" fill="#fff"/>`),
    'map-ps': () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 74 40">${D}<rect x="3" y="6" width="68" height="31" rx="9" fill="#05060a"/><rect x="3" y="3" width="68" height="31" rx="9" fill="url(#d)" stroke="url(#s)" stroke-width="2"/><path d="M10 10h54" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>${txt(37, 'PANEL', '#cfe4ff', 12)}</svg>`,
    'map-xb': () => pill(40, `<rect x="11" y="10" width="12" height="10" rx="2" fill="none" stroke="#fff" stroke-width="2.2"/><rect x="17" y="16" width="12" height="10" rx="2" fill="#262a33" stroke="#fff" stroke-width="2.2"/>`),
    // botón de pausa
    'pz-ns': () => pill(40, `<rect x="11" y="17" width="18" height="4.6" rx="2.3" fill="#fff"/><rect x="17.7" y="10.3" width="4.6" height="18" rx="2.3" fill="#fff"/>`),
    'pz-ps': () => pill(40, lines(20)), 'pz-xb': () => pill(40, lines(20)),
    // gatillos y botones de hombro
    'zl-ns': () => pill(46, txt(23, 'ZL')), 'zr-ns': () => pill(46, txt(23, 'ZR')), 'zl-ps': () => pill(46, txt(23, 'L2')), 'zr-ps': () => pill(46, txt(23, 'R2')), 'zl-xb': () => pill(46, txt(23, 'LT')), 'zr-xb': () => pill(46, txt(23, 'RT')),
  };
  const C = {}; const gImg = (k) => C[k] || (C[k] = url(GL[k]()));
  const g = (k, cls = '') => `<i class="kmd-g ${cls}" style='background-image:${gImg(k)}'></i>`;
  const f3 = () => fam() || 'gen';
  GL['create-ps'] = () => pill(66, txt(33, 'CREATE', '#fff', 11));
  const mapG = () => f3() === 'ps' ? g('map-ps', 'wide') + g('create-ps', 'wide') : g('map-' + f3());
  const pzG = () => g('pz-' + f3());
  const SVf = () => G.FZ_GPSVG; const svgI = (fn, k) => `<i class="kmd-g" style='background-image:${C[k] || (C[k] = url(fn()))}'></i>`;
  const stickG = () => SVf() ? svgI(SVf().stickSvg, 'st') : '';
  const oneG = (j) => { const f = fam(); return SVf() && f ? svgI(() => SVf().one(j, f), 'o' + f + j) : ''; };
  const OK = () => 0, BK = () => 1, okG = () => oneG(0), bkG = () => oneG(1); /* el iPad entrega el Switch por letra (Mario, v327): 0 = A/✕ aceptar, 1 = B/○ volver en todos */
  const padList = () => {
    if (!G.GP) return '';
    const all = pads(), active = G.GP.activePad(all);
    return all.map((gp, i) => `<span class="${gp === active ? 'active' : ''}">J${(G.GP.seatOf?.(i) ?? i) + 1} · ${G.GP.familyName[G.GP.famOf(gp)]}</span>`).join('');
  };

  // ---------- estilos ----------
  const css = `
.kmd-g{display:inline-block;width:2.1em;height:2.1em;background:center/contain no-repeat;vertical-align:middle;flex:none}
.kmd-g.wide{width:3.4em}.kmd-g.hid{display:none}
#kmdmap{position:absolute;inset:0;z-index:40;touch-action:none;cursor:grab}
#kmdmap .kmd-top{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:.6em;padding:.45em 1.4em .5em;border-radius:999px;
  background:linear-gradient(#2a1a10ee,#120a06ee);border:2px solid #e4ab3c;box-shadow:0 6px 22px #0008,inset 0 1px #fff3;color:#fff3bd;font:900 1.25em/1 'Baloo 2',system-ui,sans-serif;letter-spacing:.14em;pointer-events:none}
#kmdmap .kmd-top{white-space:nowrap}
@media (max-width:560px){#kmdmap .kmd-top small{display:none}#kmdmap .kmd-leg{font-size:11px;gap:.15em .7em;padding:.4em .7em}#kmdmap .kmd-g{width:1.75em;height:1.75em}#kmdmap .kmd-top{top:calc(max(10px,env(safe-area-inset-top)) + 3.2em)}}
#kmdmap .kmd-top small{font:800 .58em/1.2 system-ui,sans-serif;letter-spacing:.02em;color:#f3e2bd;opacity:.9}
#kmdmap .kmd-leg{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:.35em .9em;max-width:min(96vw,980px);
  padding:.5em 1em;border-radius:18px;background:#0b0705d9;border:1.5px solid #e4ab3c99;color:#fff;font:800 clamp(12px,1.7vw,16px)/1.2 system-ui,sans-serif;pointer-events:none}
#kmdmap .kmd-it{display:inline-flex;align-items:center;gap:.3em;white-space:nowrap}
#kmdmap .kmd-bk{position:absolute;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));pointer-events:auto;border:2px solid #e4ab3c;border-radius:999px;padding:.5em 1.1em;
  background:linear-gradient(#3a2414,#1a0e07);color:#fff3bd;font:900 1em/1 'Baloo 2',system-ui,sans-serif;box-shadow:0 4px 14px #0008}
#kmdmap .kmd-tag{position:absolute;transform:translate(-50%,-100%);display:flex;align-items:center;gap:.35em;padding:.18em .7em .18em .2em;border-radius:999px;background:var(--c);color:#fff;
  font:900 clamp(11px,1.5vw,15px)/1 'Baloo 2',system-ui,sans-serif;box-shadow:0 3px 10px #0007,inset 0 1px #fff6;border:2px solid #fff;white-space:nowrap;pointer-events:none;transition:opacity .2s}
#kmdpz.kmd-vuelta h2:after{content:'Tiempo detenido';display:inline-block;vertical-align:middle;letter-spacing:.02em;text-shadow:none;
  color:#c6fff1;background:#106252;border:1px solid #6ad4bd77;font:800 12px/1.2 system-ui,sans-serif;border-radius:99px;margin-left:10px;padding:4px 9px}
#kmdmap .kmd-tag img{width:1.9em;height:1.9em;border-radius:50%;background:#fff;object-fit:cover}
#kmdmap .kmd-tag::after{content:'';position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);border:7px solid transparent;border-top-color:#fff}
#kmdmap .kmd-tag.cur{outline:3px solid #ffd451;outline-offset:2px}
#kmdmap .kmd-tag.sel{transform:translate(-50%,-100%) scale(1.18)}
#kmdmap .kmd-tag em{font-style:normal;font-size:.78em;background:#0006;border-radius:999px;padding:.12em .5em}
#kmdpz{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;box-sizing:border-box;
  padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));
  background:radial-gradient(ellipse at center,#14142d7d,#090925d4);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);animation:kmdIn .2s ease-out}
@keyframes kmdIn{from{opacity:0}to{opacity:1}}
#kmdpz .kmd-box{box-sizing:border-box;width:min(100%,740px);max-height:100%;min-height:0;overflow:auto;display:grid;grid-template-columns:40% minmax(0,1fr);
  border-radius:30px;background:linear-gradient(145deg,#354676,#232751 62%,#191b40);border:3px solid #ffdf92;
  box-shadow:0 20px 60px #040516aa,inset 0 2px #fff2,0 0 0 4px #151633;color:#fff;font:800 17px/1.15 'Baloo 2',system-ui,sans-serif;animation:kmdUp .26s cubic-bezier(.2,1.24,.4,1)}
@keyframes kmdUp{from{transform:translateY(18px) scale(.96)}to{transform:none}}
#kmdpz .kmd-vista{isolation:isolate;position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:9px;
  min-width:0;padding:28px 22px;background:linear-gradient(150deg,#61cfe4,#3863ad);border-right:2px solid #ffdf9270}
#kmdpz .kmd-vista img,#kmdpz .kmd-vista:after{position:absolute;inset:0;height:100%;width:100%;object-fit:cover;z-index:-2}
#kmdpz .kmd-vista:after{content:'';background:linear-gradient(transparent 30%,#10204520 46%,#0c1031ed 100%);z-index:-1}
#kmdpz .kmd-ronda{border-radius:50px;background:linear-gradient(#fff6c8,#ffcc5e);color:#512a14;box-shadow:0 3px #aa5923,0 4px 12px #14133399;padding:6px 13px;font-size:16px}
#kmdpz .kmd-avance{height:7px;background:#170e38bf;border-radius:10px;box-shadow:0 1px 0 #fff5;align-self:stretch;overflow:hidden}
#kmdpz .kmd-avance i{display:block;height:100%;background:linear-gradient(90deg,#ffa245,#fff0a1);border-radius:10px}
#kmdpz .kmd-ahorro{display:flex;align-items:center;gap:6px;font:800 14px/1.15 system-ui;border:1px solid #8decbe;color:#b1ffdb;padding:6px 9px;border-radius:14px;background:#103744ee}
#kmdpz .kmd-lugar{font-size:clamp(22px,3vw,27px);line-height:1.08;text-wrap:balance;text-shadow:0 3px 0 #0c173e,0 0 10px #10142e;overflow-wrap:anywhere}
#kmdpz .kmd-prueba{font:600 15px/1.35 system-ui;color:#f1f5ff;margin:10px 0 16px}
#kmdpz .kmd-prueba strong{font-size:1.6em;color:#87f3d4}
#kmdpz .kmd-prueba ol{list-style:none;padding:0;margin:9px 0}
#kmdpz .kmd-prueba li{padding:7px 11px;margin:4px 0;border-radius:10px;background:#101635ad}
#kmdpz .kmd-prueba b{color:#ffe49c}
#kmdpz .kmd-prueba p{margin:6px 0}
#kmdpz .kmd-prueba small{display:block;font-size:14px;color:#d3e2ff}
#kmdpz .kmd-panel{padding:24px 26px 26px;min-width:0}
#kmdpz h2{margin:0;color:#fff2c4;font:inherit;font-size:1.9em;letter-spacing:-.015em;text-align:left;text-shadow:0 3px 0 #131531}
#kmdpz .kmd-imagen{display:flex;gap:10px;align-items:center;margin-top:9px;font:750 15px/1.3 system-ui,sans-serif;color:#ffe19a}
#kmdpz .kmd-imagen.lista{color:#90f7d6}
#kmdpz .kmd-estado{display:flex;gap:13px;align-items:center;background:#101739a8;margin:14px 0 20px;border-radius:18px;padding:13px 15px;--ac:#95ceff;text-align:left;box-shadow:inset 0 1px #0004,0 1px #fff2}
#kmdpz .kmd-estado.ok{--ac:#74edcc}
#kmdpz .kmd-estado.aviso{--ac:#ffcd79}
#kmdpz .kmd-estado i{border-radius:50%;display:grid;place-items:center;background:var(--ac);color:#151c41;height:32px;width:32px;flex:none;box-shadow:0 0 0 3px #ffffff1c}
#kmdpz .kmd-estado strong{display:block;color:var(--ac);font:inherit;font-size:1.05em}
#kmdpz .kmd-estado span{display:block;font:650 14px/1.34 system-ui,sans-serif;margin-top:3px;color:#f3f5ff;overflow-wrap:anywhere}
#kmdpz svg{width:22px;height:22px;flex:none}
#kmdpz .kmd-acciones{display:grid;gap:10px}
#kmdpz .kmd-b{display:flex;align-items:center;gap:.68em;width:100%;min-height:51px;padding:.4em 1em;border-radius:16px;border:2px solid #fff2;background:linear-gradient(#444f83,#343c72);
  box-shadow:0 4px #101634;color:#fff;font:inherit;font-size:1.1em;text-align:left;cursor:pointer;transition:transform .16s;outline-offset:3px}
#kmdpz .kmd-b span{flex:1}
#kmdpz .kmd-b b{padding:2px 12px;border-radius:20px;background:#14153633}
#kmdpz .kmd-b.bad{color:#ffddda;background:linear-gradient(#622e52,#502742);border-color:#ff958666}
#kmdpz .kmd-b.on{border-color:#fff4c3;background:linear-gradient(#fff0a4,#ffbf41);color:#45230e;box-shadow:0 4px #ae5918,0 6px 18px #e4ab3c44;transform:scale(1.018);outline:none}
#kmdpz .kmd-b.bad.on{background:linear-gradient(#ffb9a8,#ff8268);color:#421523;border-color:#ffd0c4;box-shadow:0 4px #972b37}
#kmdpz .kmd-b:active{transform:translateY(2px) scale(.985)}
#kmdpz .kmd-help,#kmdpz .kmd-pads{display:flex;justify-content:center;gap:5px;flex-wrap:wrap;font:750 13px/1.25 system-ui,sans-serif;color:#e1eaff}
#kmdpz .kmd-help{gap:20px;margin:16px 0 6px}
#kmdpz .kmd-help span{display:inline-flex;align-items:center;gap:.4em}
#kmdpz .kmd-pads span{border-radius:20px;padding:4px 10px;background:#ffffff14}
#kmdpz .kmd-pads .active{background:#ffe399;color:#311609}
@media(max-width:700px) and (min-height:501px){
  #kmdpz .kmd-box{width:min(100%,420px);grid-template-columns:minmax(0,1fr);font-size:16px}
  #kmdpz .kmd-vista{min-height:clamp(100px,20vh,154px);padding:16px 18px;gap:7px;border:0}
  #kmdpz .kmd-vista:after{background:linear-gradient(30deg,#0c1031f5,transparent 84%)}
  #kmdpz .kmd-ronda{font-size:14px}
  #kmdpz .kmd-panel{padding:15px 17px 22px}
  #kmdpz h2{font-size:1.65em}
  #kmdpz .kmd-estado{margin:9px 0 15px;padding:12px}
}
@media(max-height:500px){
  #kmdpz .kmd-box{grid-template-columns:32% minmax(0,1fr);font-size:15px}
  #kmdpz .kmd-vista{padding:16px}
  #kmdpz .kmd-lugar{font-size:22px}
  #kmdpz .kmd-panel{padding:10px 16px 14px}
  #kmdpz h2{font-size:1.5em}
  #kmdpz .kmd-datos .kmd-acciones{grid-template-columns:1fr 1fr}
  #kmdpz .kmd-datos .kmd-prueba{font-size:14px;line-height:1.22;margin:3px 0 9px}
  #kmdpz .kmd-datos .kmd-prueba p{margin:2px 0}
  #kmdpz .kmd-datos .kmd-prueba li{padding:3px 9px;margin:3px 0}
  #kmdpz .kmd-datos .kmd-prueba ol{margin:4px 0}
  #kmdpz .kmd-datos .kmd-prueba small{font-size:13px}
  #kmdpz .kmd-datos .kmd-b{font-size:15px;gap:5px}
  #kmdpz .kmd-datos .kmd-pads{display:none}
  #kmdpz .kmd-datos .kmd-b svg{width:18px}
  #kmdpz .kmd-panel:not(.kmd-datos) .kmd-acciones:has([data-k=ligero]){grid-template-columns:1fr 1fr}
  #kmdpz .kmd-acciones:has([data-k=ligero]) .kmd-b{font-size:15px;gap:5px}
  #kmdpz .kmd-acciones:has([data-k=ligero]) .kmd-b b{padding:2px 7px}
  #kmdpz .kmd-estado{padding:7px 12px;margin:5px 0 9px}
  #kmdpz .kmd-estado span{font-size:13px;margin:0}
  #kmdpz .kmd-acciones{gap:6px}
  #kmdpz .kmd-b{min-height:44px;padding:.22em .75em}
  #kmdpz .kmd-help{display:none}
  #kmdpz .kmd-pads{margin-top:8px;font-size:11px}
}
#kmdpz[data-soltar] #kmdtitulo::after{content:"Suelta la palanca y los botones";display:block;color:#ffdb88;font-size:14px;letter-spacing:0;line-height:1.4}
@media(prefers-reduced-motion:reduce){#kmdpz,#kmdpz .kmd-box{animation:none}#kmdpz .kmd-b{transition:none}}
.fz-top .kmd-pzb{display:inline-flex;align-items:center;justify-content:center}
.fz-top .kmd-pzb i{display:block;width:1em;height:1em;background:linear-gradient(90deg,currentColor 0 32%,transparent 32% 68%,currentColor 68%)}
.kmd-hint{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 2.6em);z-index:6;display:flex;gap:.7em;padding:.28em .8em;border-radius:999px;background:#0b0705b8;border:1.5px solid #e4ab3c77;color:#fff;font:800 12px/1 system-ui,sans-serif;pointer-events:none}
.kmd-hint span{display:inline-flex;align-items:center;gap:.25em}.kmd-hint .kmd-g{width:1.9em;height:1.9em}
#fzov.fz-mini-on .kmd-hint{display:none}
#fzov.kmd-map-on .fz-hud,#fzov.kmd-map-on .fz-top,#fzov.kmd-map-on .kmd-hint,#fzov.kmd-map-on .fz-rc{opacity:0;pointer-events:none}
`;
  const st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

  // ---------- estado ----------
  let mode = null; // null | 'map' | 'pause'
  let loopOn = false, held = {}, navT = 0, navK = '';
  const board = (s) => s && s.st && s.board && s.st.s === s.board && !s.st.render2 && !s.st.finCuento && !$('#fzov.fz-mini-on');
  const inGame = () => { const s = S(); return !!(s && s.st && s.board && $('#fzov')); };

  // ---------- mapa libre ----------
  const MP = { at: null, yaw: 0, tilt: .9, dist: 20, cur: null, save: null, box: null, tags: [], sel: -1, fromPause: false, bounds: null, last: 0, glide: null };
  const bounds = (s) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y = 0; s.pts.forEach(v => { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); y += v.y; }); return { x0, x1, z0, z1, y: y / s.pts.length, r: Math.max(x1 - x0, z1 - z0) / 2 }; };
  const setFrom = (st, o) => { const TH = T(), d = new TH.Vector3().subVectors(st.camT, st.camAt); o.at = st.camAt.clone(); o.dist = Math.max(4, d.length()); o.yaw = Math.atan2(d.x, d.z); o.tilt = Math.asin(Math.max(-1, Math.min(1, d.y / o.dist))); };
  const camPos = (o, out) => out.set(o.at.x + Math.sin(o.yaw) * Math.cos(o.tilt) * o.dist, o.at.y + Math.sin(o.tilt) * o.dist, o.at.z + Math.cos(o.yaw) * Math.cos(o.tilt) * o.dist);
  // vista de todo el tablero: misma dirección que la vista de mapa del juego, pero centrada en el tablero (sin el corrimiento por las tarjetas)
  const overview = (s) => { const st = s.st, a = st.camAt.clone(), t = st.camT.clone(), last = st._last, o = {};
    // fitBoard invalida el seguimiento del turno. Esta consulta solo mide el encuadre.
    try { if (G._fzFitBoard) G._fzFitBoard(1.2); setFrom(st, o); }
    finally { st.camAt.copy(a); st.camT.copy(t); st._last = last; }
    const b = MP.bounds || bounds(s); o.at = new (T().Vector3)((b.x0 + b.x1) / 2, b.y, (b.z0 + b.z1) / 2);
    // Proyectar el camino en los ejes de la cámara. Las casillas más cercanas
    // necesitan más margen que las lejanas y deben quedar fuera de la leyenda.
    const sin = Math.sin(o.yaw), cos = Math.cos(o.yaw);
    const h = Math.sin(o.tilt), v = Math.cos(o.tilt);
    const vf = Math.tan(st.cam.fov * Math.PI / 360), hf = vf * st.cam.aspect;
    for (const p of s.pts) {
      const x = p.x - o.at.x, y = p.y - o.at.y, z = p.z - o.at.z;
      const lateral = x * cos - z * sin, frente = x * sin + z * cos;
      const altura = y * v - frente * h, avance = y * h + frente * v;
      o.dist = Math.max(o.dist, avance + (Math.abs(lateral) + 2) / (.9 * hf),
        avance + (Math.abs(altura) + 2) / (.76 * vf));
    }
    b.maxDist = Math.max(b.r * 3.2 + 14, o.dist);
    return o;
  };
  const goTo = (o) => {
    const c = MP.cur, delta = o.yaw - c.yaw;
    const yaw = c.yaw + Math.atan2(Math.sin(delta), Math.cos(delta));
    MP.glide = { at: o.at.clone(), yaw, tilt: o.tilt, dist: o.dist, elapsed: 0, progress: 0 };
  };
  const focusPl = (i) => { const s = S(), p = s && s.pl[i]; if (!p || !p.obj) return; MP.sel = i; const at = p.obj.position.clone(); goTo({ at, yaw: MP.cur.yaw, tilt: Math.max(.6, Math.min(1.05, MP.cur.tilt)), dist: Math.min(MP.cur.dist, 13) }); snd('nav'); };

  const legend = () => { const f = fam(), ctl = !!f; const it = (gl, t) => `<span class="kmd-it">${gl}<b>${esc(t)}</b></span>`;
    if (!ctl) return it('', 'Arrastra con el dedo para moverte') + it('', 'Pellizca para acercar o alejar');
    return [it(stickG(), 'Moverte'), it(stickG().replace('kmd-g', 'kmd-g kmd-r'), 'Girar (palanca derecha)'), it(g('zl-' + f3()) + g('zr-' + f3()), 'Alejar / Acercar'),
      it(okG(), 'Siguiente jugador'), it(oneG(3), G.FZ_MAPA ? 'Casillas' : 'Todo el tablero'), it(bkG() + mapG(), 'Volver')].join(''); };
  const tagsHtml = (s) => s.pl.map((p, i) => `<div class="kmd-tag${i === s.cur ? ' cur' : ''}" data-i="${i}" style="--c:${(G._fzCOLS || [])[i] || '#c33'}"><img src="${G._fzImg ? G._fzImg(p.c) : ''}" alt="">${esc(p.name || '')}${i === s.cur ? '<em>su turno</em>' : ''}</div>`).join('');

  // La interfaz de consulta y la cámara libre comparten la misma pausa.
  const cambiarVista = () => {
    MP.plano = !MP.plano;
    MP.mapa.mostrar(MP.plano);
    MP.box.classList.toggle('fm-activo', MP.plano);
    MP.glide = null;
    if (!MP.plano) goTo(overview(S()));
  };
  // El reloj de la pausa y gamepad.js pueden leer B en el mismo cuadro.
  // Consumirlo hasta soltar, para que no elija una ruta ni golpee el dado.
  const soltando = new Map();
  const consumirCierre = () => {
    soltando.clear();
    pads().forEach((gp,k) => {
      syncHeld(gp,k);
      const activos = [0,1,2,3,8,9,17].filter(j=>pr(gp.buttons[j]));
      if (activos.length) soltando.set(gp.index,activos);
    });
  };
  // iPad puede suspender el siguiente cuadro al bloquear la pantalla. Congelar
  // ahora y esperar una pulsación nueva al volver, también con mando Bluetooth.
  const partidaLocal = () => inGame() && !G._fzShot && $('#fzx')?.onclick &&
    !S().st.dead && !G.FZ_NET?.code?.() && !S().pl.some(p => p.dev);
  const interrumpir = () => {
    if (mode || PZ.paused || !partidaLocal()) return;
    PZ.on();
    try {
      if (!openPause()) { PZ.off(); return; }
      PB.classList.add('kmd-vuelta');
    } catch (e) {
      closePause(false); PZ.off();
      console.warn('No se pudo abrir la pausa al cambiar de app', e);
    }
  };
  const ocultar = () => {
    interrumpir();
    // No detener la pantalla del anfitrión si hay invitados en red.
    if(!PZ.paused || !partidaLocal())return;
    S().st.segundoPlano?.();
  };
  const alVolver = () => {
    if(!document.hidden && S()?.st)S().st.enReposo=false;
    if (!mode || document.hidden) return;
    navK = '';
    pads().forEach(syncHeld);
  };
  document.addEventListener('visibilitychange', () => document.hidden ? ocultar() : alVolver());
  addEventListener('pagehide', ocultar);
  addEventListener('pageshow', alVolver);

  // Solo el lienzo de la partida. Los retratos y los minijuegos auxiliares
  // pueden soltar sus propios contextos de forma deliberada al terminar.
  let imagen = '';
  const lienzo = e => e.target === S()?.st?.r?.domElement;
  addEventListener('webglcontextlost', e => {
    if (!lienzo(e) || !partidaLocal()) return;
    e.preventDefault();
    if (!mode && PZ.paused) return;
    anotar(S(),null,0,true);
    informe=confirmarBorrado=false;
    imagen = 'esperando';
    pzSel = 0;
    pads().forEach(syncHeld);
    // Detener también la cámara de tiempo real si se estaba explorando el mapa.
    if (mode === 'map') closeMap(true);
    else if (mode === 'pause') {prepararPausa();drawPause();}
    else interrumpir();
    if (mode === 'pause') PB.classList.add('kmd-vuelta');
    else imagen = '';
  }, true);
  addEventListener('webglcontextrestored', e => {
    if (!lienzo(e) || imagen !== 'esperando' || mode !== 'pause') return;
    // El reloj sigue quieto. Exigir una nueva pulsación tras la restauración.
    S().st.recuperado=true;
    imagen = 'lista';
    pzSel = 0; askExit = false;
    pads().forEach(syncHeld);
    drawPause();
  }, true);

  const soltarMapa = () => {
    MP.mapa?.salir(); MP.mapa = null; MP.plano = false;
    MP.done?.(); MP.done = null;
  };
  const openMap = (fromPause, consulta) => { if (mode === 'map' || imagen === 'esperando') return false; const s = S(); if (!board(s)) { if (K.toast) K.toast('El mapa se ve en el tablero', 1800); return false; }
    const st = s.st; MP.fromPause = !!fromPause; if (!PZ.paused) snd('in'); PZ.on(); mode = 'map';
    MP.save = { dof: st.dofOff, niebla: st.s.fog?.near, fondo: st.s.fog?.far, at: st.camAt.clone(), t: st.camT.clone(), p: st.camP.clone() }; MP.bounds = bounds(s); MP.cur = {};
    // Abrir desde la vista que se está mostrando, incluso a mitad de un cambio de turno.
    setFrom({ camAt: st._la || st.camAt, camT: st._la ? st.cam.position : st.camP }, MP.cur); MP.sel = -1;
    goTo(overview(s));
    const ov = $('#fzov'), box = document.createElement('div'); box.id = 'kmdmap';
    box.innerHTML = `<div class="kmd-top">MAPA<small>${fam() ? 'El juego está en pausa' : 'El juego está en pausa · toca Volver al terminar'}</small></div><button class="kmd-bk" id="kmdbk">Volver</button><div class="kmd-leg">${legend()}</div>${tagsHtml(s)}`;
    ov.appendChild(box); ov.classList.add('kmd-map-on'); MP.box = box; MP.tags = $$('.kmd-tag', box);
    $('#kmdbk', box).onclick = (e) => { e.stopPropagation(); closeMap(); };
    const opt = consulta || s.consultaMapa || {};
    MP.done = opt.done;
    MP.mapa = G.FZ_MAPA?.crear(s, box, opt, () => closeMap(), cambiarVista, oneG);
    if (MP.mapa) {
      const b = document.createElement('button'); b.className = 'fm-regreso';
      b.innerHTML = oneG(3) + 'Casillas'; b.onclick = cambiarVista; box.appendChild(b);
      cambiarVista();
    }
    st.dofOff = true;
    if (st.s.fog?.isFog) { st.s.fog.near = 180; st.s.fog.far = 320; }
    pads().forEach(syncHeld);
    touch(box); st.free = applyCam; MP.last = PZ.rawNow(); kick(); return true; };
  const closeMap = (toPause) => { const s = S(), st = s && s.st; if (st) { st.free = null; if (MP.save) {
      st.dofOff = MP.save.dof;
      if (st.s.fog?.isFog) { st.s.fog.near = MP.save.niebla; st.s.fog.far = MP.save.fondo; }
      st.camAt.copy(MP.save.at); st.camT.copy(MP.save.t); st.camP.copy(MP.save.p); } }
    consumirCierre(); soltarMapa();
    if (MP.box) MP.box.remove(); MP.box = null; MP.tags = []; mode = null; { const ov = $('#fzov'); if (ov) ov.classList.remove('kmd-map-on'); }
    if (toPause || MP.fromPause) { openPause(); return; } PZ.off(); snd('out'); };

  const applyCam = () => { const s = S(); if (!s || !s.st || !MP.cur) return; const st = s.st; st.camAt.copy(MP.cur.at); camPos(MP.cur, st.camP); st.camT.copy(st.camP); };
  const clampAt = (at) => { const b = MP.bounds, m = 4; at.x = Math.max(b.x0 - m, Math.min(b.x1 + m, at.x)); at.z = Math.max(b.z0 - m, Math.min(b.z1 + m, at.z)); at.y += (b.y - at.y) * .08; };
  const pan = (dx, dz) => { const c = MP.cur, k = c.dist * .9; // dx: derecha de la pantalla, dz: hacia arriba de la pantalla
    const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw);
    c.at.x += (rx * dx + fx * dz) * k; c.at.z += (rz * dx + fz * dz) * k; clampAt(c.at); MP.glide = null; };
  const zoom = (f) => { const c = MP.cur; c.dist = Math.max(5, Math.min(Math.max(MP.bounds.maxDist, c.dist), c.dist * f)); if (MP.glide) MP.glide.dist = c.dist; };
  const turn = (dy, dt) => { const c = MP.cur; c.yaw += dy; c.tilt = Math.max(.32, Math.min(1.45, c.tilt + dt)); if (MP.glide) { MP.glide.yaw = c.yaw; MP.glide.tilt = c.tilt; } };

  const mapFrame = (dt) => { const s = S(); if (!s || !s.st || !MP.cur) return closeMap();
    if (MP.plano) {
      const objetivo = MP.mapa.actualizar();
      if (objetivo) {
        // El tablero está parado. Una vez asentado basta con actualizar la
        // selección SVG, sin redibujar toda la escena con cada toque.
        const ahora = PZ.rawNow();
        if (MP.cur !== objetivo) MP.repintar = 3;
        MP.cur = objetivo;
        if (MP.repintar > 0 || ahora - MP.pintado > 1000) {
          MP.repintar = Math.max(0, MP.repintar-1);
          MP.pintado = ahora;
          PZ.step(s.st.loop);
        }
        return;
      }
      cambiarVista();
    }
    const c = MP.cur, gl = MP.glide;
    if (gl) {
      // Avanzar sobre una curva de tiempo, incluso si solo cambia el ángulo.
      // La fracción restante admite que el jugador ajuste la órbita o el zoom en pleno viaje.
      gl.elapsed += dt;
      const t = Math.min(1, gl.elapsed / .72), progress = t * t * (3 - 2 * t);
      const k = progress >= 1 ? 1 : (progress - gl.progress) / (1 - gl.progress);
      gl.progress = progress;
      c.at.lerp(gl.at, k);
      c.yaw += (gl.yaw - c.yaw) * k;
      c.tilt += (gl.tilt - c.tilt) * k;
      c.dist += (gl.dist - c.dist) * k;
      if (progress >= 1) MP.glide = null;
    }
    PZ.step(s.st.loop); // un cuadro con el juego detenido
    // letreros de cada jugador sobre su ficha
    const TH = T(), cam = s.st.cam, r = s.st.r.domElement.getBoundingClientRect(), b = MP.box && MP.box.getBoundingClientRect(), v = new TH.Vector3();
    const put = []; MP.tags.forEach(el => { const p = s.pl[+el.dataset.i]; if (!p || !p.obj || !b) { el.style.opacity = 0; return; } v.copy(p.obj.position); v.y += (p.obj.userData.h || 1.3) * 1.1 + .6; v.project(cam);
      const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; let x = r.left - b.left + (v.x + 1) / 2 * r.width, y = r.top - b.top + (1 - v.y) / 2 * r.height;
      // si dos jugadores están en la misma casilla, sus letreros se apilan en vez de taparse
      const hh = el.offsetHeight + 6 || 36; for (let q = 0; q < put.length; q++) if (Math.abs(put[q][0] - x) < 110 && Math.abs(put[q][1] - y) < hh) { y = put[q][1] - hh; q = -1; }
      const w2 = (el.offsetWidth || 90) / 2 + 4, W = b.width || innerWidth; x = Math.max(w2, Math.min(W - w2, x)); put.push([x, y]); el.style.opacity = vis ? 1 : 0; el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.toggle('sel', +el.dataset.i === MP.sel); }); };

  // dedo: arrastrar mueve, pellizcar acerca; rueda del ratón también
  const touch = (el) => { const pts = new Map(); let pd = 0;
    el.addEventListener('pointerdown', (e) => { if (MP.plano || e.target.closest('button')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (_) { } if (pts.size === 2) { const [a, b] = [...pts.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    el.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId) || !MP.cur) return; const p0 = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); const H = el.clientHeight || innerHeight;
      if (pts.size === 1) pan(-(e.clientX - p0[0]) / H * 1.1, (e.clientY - p0[1]) / H * 1.1 / Math.max(.35, Math.sin(MP.cur.tilt)));
      else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(pd / d); pd = d; } });
    const up = (e) => { pts.delete(e.pointerId); pd = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); if (MP.plano) return; zoom(e.deltaY > 0 ? 1.1 : .91); }, { passive: false }); };

  const mapPad = (gp, e, dt) => { const A = gp.axes, B = gp.buttons; const dz = (x) => Math.abs(x) < .16 ? 0 : (x - Math.sign(x) * .16) / .84;
    if (MP.mapa && e(3)) { cambiarVista(); return; }
    if (MP.plano) {
      if (e(BK(gp)) || BTN_MAP.some(e)) return closeMap();
      if (e(BTN_PAUSE)) return closeMap(true);
      MP.mapa.pad(gp, e, PZ.rawNow());
      return;
    }
    let lx = dz(A[0] || 0), ly = dz(A[1] || 0); if (pr(B[14])) lx = -1; if (pr(B[15])) lx = 1; if (pr(B[12])) ly = -1; if (pr(B[13])) ly = 1;
    if (lx || ly) pan(lx * dt * 1.15, -ly * dt * 1.15);
    const rx = dz(A[2] || 0), ry = dz(A[3] || 0); if (rx || ry) turn(-rx * dt * 2.2, ry * dt * 1.4);
    if (pr(B[4])) turn(dt * 1.8, 0); if (pr(B[5])) turn(-dt * 1.8, 0);
    const zi = val(B[7]), zo = val(B[6]); if (zi > .05 || zo > .05) zoom(Math.pow(1.9, (zo - zi) * dt));
    if (e(OK(gp))) { const s = S(), n = s.pl.length; focusPl(MP.sel < 0 ? s.cur || 0 : (MP.sel + 1) % n); }
    if (e(2)) focusPl(S().cur || 0); /* X / □: quien tiene el turno */
    if (e(3)) { MP.sel = -1; goTo(overview(S())); snd('nav'); }
    if (e(BK(gp)) || BTN_MAP.some(e)) return closeMap();
    if (e(BTN_PAUSE)) return closeMap(true); };

  // ---------- pausa ----------
  // Registro voluntario y acotado. Una interrupción no demuestra un cierre
  // de iOS. La siguiente apertura sólo encuentra una partida sin desenlace.
  const clavePrueba='kFzPruebas1';
  const fases=['Inicio','Tablero','Antes del minijuego','Minijuego','Resultados','Regreso','Final'];
  const resultados=['Sin final registrado','Completada','Salida voluntaria'];
  const leerPrueba=()=>{
    const texto=localStorage.getItem(clavePrueba);
    if(!texto)return null;
    const filas=texto.length<10000 && JSON.parse(texto);
    return Array.isArray(filas)&&filas.length<=32&&filas.every(r=>
      Array.isArray(r)&&r.length===11&&r.every(n=>Number.isSafeInteger(n)&&n>=0)&&
      r[4]<=2&&r[5]<fases.length&&r[2]>=1&&r[2]<=50&&r[3]<=r[2])?filas:null;
  };
  let activa=null, errorPrueba=false;
  // El número aleatorio sólo distingue dos intentos en pestañas abiertas.
  // Nunca se usa el generador aleatorio del juego para medirlo.
  const anotar=(s,fase,fin=0,perdida=false)=>{
    const a=activa;
    if(!a||a.st!==s?.st)return;
    try{
      const filas=leerPrueba(), r=filas?.find(f=>f[0]===a.id);
      if(!r||r[4]){activa=null;return;}
      r[3]=Math.min(r[2],Math.max(1,s.round|0));
      if(fase!=null)r[5]=fase;
      if(perdida)r[6]++;
      if(s.st.ahorro)r[7]=1;
      if(fin)r[4]=fin;
      localStorage.setItem(clavePrueba,JSON.stringify(filas));
    }catch(_){errorPrueba=true;}
    if(fin)activa=null;
  };
  const comenzar=(s,continuada=false)=>{
    activa=null;
    if(!s||s.test||G._fzShot||!Number.isInteger(s.rounds)||s.rounds<1||s.rounds>50)return;
    try{
      const filas=leerPrueba();
      if(!filas)return;
      const id=crypto.getRandomValues(new Uint32Array(1))[0];
      // Intento, mapa, rondas, última ronda, final, fase, pérdidas de imagen,
      // modo ligero, versión, continuación y número de participantes.
      filas.push([id,s.bi,s.rounds,Math.min(s.rounds,s.round||1),0,0,0,+!!s.st.ahorro,K.VER|0,+!!continuada,s.pl.length]);
      localStorage.setItem(clavePrueba,JSON.stringify(filas.slice(-32)));
      activa={id,st:s.st};errorPrueba=false;
    }catch(_){errorPrueba=true;}
  };
  const resumenPrueba=(filas,v,total)=>{
    let acabadas=0,salidas=0,incompletas=0;
    for(const f of filas||[]){
      if(f[8]!==v||f[2]!==total||f[9]||f[0]===activa?.id)continue;
      if(f[4]===2)salidas++;
      else if(f[4]===1)acabadas++;
      else incompletas++;
    }
    const n=acabadas+incompletas;
    return {acabadas,incompletas,salidas,n,porcentaje:n?Math.floor(100*acabadas/n):null};
  };
  const cambiarPrueba=()=>{
    try{
      if(leerPrueba())localStorage.removeItem(clavePrueba);
      else localStorage.setItem(clavePrueba,'[]');
      activa=null;errorPrueba=false;
    }catch(_){errorPrueba=true;}
  };
  const informePrueba=s=>{
    let filas;
    try{filas=leerPrueba();}catch(_){errorPrueba=true;}
    const v=K.VER|0, {acabadas,incompletas,salidas,n,porcentaje}=resumenPrueba(filas,v,s.rounds);
    const porcentajeTexto=n?porcentaje+' %':'—';
    const detalle=(filas||[]).filter(f=>f[0]!==activa?.id).slice(-3).reverse().map(f=>{
      const mapa=G.FZ_BOARDS[f[1]]?.n||'Fiesta';
      return '<li><b>'+esc(mapa)+' · '+f[3]+'/'+f[2]+'</b> · '+resultados[f[4]]+
        '<small>'+fases[f[5]]+' · v'+f[8]+(f[9]?' · Reanudada':'')+
        (f[6]?' · Pérdidas de imagen '+f[6]:'')+(f[7]?' · Modo ligero':'')+'</small></li>';
    }).join('');
    return '<div class="kmd-prueba">'+
      (errorPrueba?'<p role="alert">No se pudo leer o guardar la medición en este dispositivo.</p>':'')+
      (filas?'<strong>'+porcentajeTexto+'</strong> completas en una sesión'+
        '<p>'+acabadas+' de '+n+' · '+s.rounds+' rondas · v'+v+
        '<br>Sin final registrado '+incompletas+' · Salidas voluntarias '+salidas+'</p>'+
        (detalle?'<ol>'+detalle+'</ol>':'<p>La medición empieza en la próxima partida.</p>')+
        '<small>Solo cuentan partidas nuevas de esta duración y versión. Se excluyen las salidas voluntarias. Un registro incompleto también puede deberse a que cerraste la app.</small>':
        '<p>¿Cuántas partidas llegan al final de una sola vez?</p><small>Desde la próxima partida, guarda aquí hasta 32 intentos con mapa, ronda, fase y pérdidas de imagen. Sin nombres ni envíos. Puedes apagarlo y borrar las mediciones.</small>')+
      '</div>';
  };

  let informe=false,confirmarBorrado=false;
  let PB = null, pzSel = 0, askExit = false, punto, fallo = false;
  const estado = () => K.partidas?.estado?.('fz', S()) || { tipo: 'practica' };
  const pictos = {
    medir: '<path d="M3 4v16h18M7 15l4-6 4 3 6-9"/>',
    go: '<path fill="currentColor" stroke="none" d="M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z"/>',
    map: '<path d="M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6 3V6"/>',
    mus: '<path d="M9 17V6l11-3v11M9 9l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="15" rx="3" ry="2.5" fill="currentColor"/>',
    exit: '<path d="M11 3H4v18h7M9 12h13m-5-5 5 5-5 5"/>',
    retry: '<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
    ok: '<path d="M4 13l5 5L20 6" stroke-width="3.5"/>',
    aviso: '<path d="M12 5v9m0 4v.5" stroke-width="3.5"/>',
    inicio: '<path d="M12 5v8l5 2"/>'
  };
  const picto = k => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${pictos[k]}</svg>`;
  // Es el punto que leerá «Continuar», no la ronda que muestra el tablero.
  const destino = ({ data: d }, aviso = false) => {
    if (d.ph === 'podio') return aviso ? 'Volverás a la entrega de premios.' : 'Premios y ganador';
    const jugador = d.pl?.[d.ord?.[d.i] ?? d.i];
    const fase = d.ph === 't' && jugador ? 'turno de ' + jugador.name : d.ph === 'm' ? 'antes del minijuego' : 'inicio de ronda';
    if (!aviso) return `Ronda ${d.round} · ${fase[0].toUpperCase() + fase.slice(1)}`;
    if (d.ph === 'm') return `Volverás a la ronda ${d.round}, antes del minijuego.`;
    if (d.ph === 't' && jugador) return `Volverás al ${fase} en la ronda ${d.round}.`;
    return `Volverás al inicio de la ronda ${d.round}.`;
  };
  const parte = () => {
    const { tipo, auto, reintento } = punto;
    if (tipo === 'practica') return ['inicio', 'Práctica', 'Esta partida no se guarda.'];
    if (tipo === 'fin') return ['ok', 'Fiesta terminada', 'Ya se repartieron los premios.'];
    if (tipo === 'inicio') return ['inicio', 'Preparando la partida', 'Se guardará al empezar la primera ronda.'];
    if (tipo === 'manual') return ['ok', 'Copia manual', 'La encontrarás en Partidas guardadas.'];
    if (tipo === 'listo') return ['ok', 'Guardado en «Continuar»', destino(auto)];
    const titulo = fallo ? 'Aún no se pudo guardar' : 'Falta guardar tu avance';
    const detalle = auto ? destino(auto, true) : 'Si sales, perderás el avance de esta partida.';
    return ['aviso', titulo, detalle + (reintento && fallo ? ' Revisa el espacio disponible.' : '')];
  };
  const pzItems = () => {
    const out = [];
    if(informe){
      out.push({k:'volver',t:'Volver a pausa',icono:'retry'});
      let activa=false;
      try{activa=!!leerPrueba();}catch(_){return out;}
      out.push({k:'cambiar',t:activa?(confirmarBorrado?'Confirmar borrado':'Desactivar y borrar'):'Activar medición',icono:'medir',bad:activa});
      return out;
    }
    if (imagen !== 'esperando') out.push({ k: 'go', t: 'Seguir jugando', g: fam() ? pzG() : '' });
    else if (askExit) out.push({ k: 'esperar', t: 'Seguir esperando', icono: 'retry' });
    if (punto.reintento) out.push({ k: 'retry', t: 'Reintentar guardado' });
    if (askExit) {
      out.push({ k: 'yes', t: punto.tipo === 'pendiente' ? 'Salir sin guardar lo último' : 'Salir de la Fiesta', bad: true });
    } else {
      if (imagen !== 'esperando' && board(S())) out.push({ k: 'map', t: 'Ver el mapa', g: fam() ? mapG() : '' });
      if(imagen!=='esperando' && board(S()) && S().st.aligerar && !S().st.ahorro && !S().st.panelPodio?.isConnected)
        out.push({k:'ligero',t:'Modo ligero hasta el final',icono:'ok'});
      if (K.MUS) out.push({ k: 'mus', t: 'Música', g: `<b>${K.MUS.on ? 'Sí' : 'No'}</b>` });
      if(!S().test && !imagen)out.push({k:'medir',t:'Estabilidad'});
      out.push({ k: 'exit', t: 'Salir de la Fiesta' });
    }
    return out;
  };
  const selectPause = (j, foco = false) => {
    const filas = $$('.kmd-b', PB);
    pzSel = (j + filas.length) % filas.length;
    filas.forEach((b, i) => b.classList.toggle('on', i === pzSel));
    const b = filas[pzSel];
    if (foco) b.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest' });
  };
  const moverPausa=(dx,dy)=>{
    const actual=$('.kmd-b.on',PB);
    if(!actual)return;
    const dos=actual.offsetWidth*1.6<actual.parentElement.clientWidth;
    if(dx&&!dos)return;
    // Recorrido por columnas. Con dos botones se puede alternar también en vertical.
    const n=actual.parentElement.children.length;
    const salto=dos&&n>2&&n%2===0?2:1;
    selectPause(pzSel+(dx||dy*salto),true);
  };
  const drawPause = () => {
    if (!PB) return;
    const s = S(), B = G.FZ_BOARDS[s.bi], vista = G.FZ_VISTA_MAPA(s.bi);
    punto = estado();
    const [icono, titulo, detalle] = parte(), it = pzItems(), f = fam();
    const ronda = Math.min(s.round, s.rounds);
    const estadoGrafico = s.st.rescate?'Reanudación protegida':
      s.st.ahorro?({ritmo:'Menos carga gráfica',imagen:'Imagen recuperada',recursos:'Ahorro de memoria'}[s.st.motivo]||'Hasta el final de la partida'):'';
    const progreso=Math.min(100,Math.max(0,ronda/s.rounds*100));
    PB.innerHTML = `<div class="kmd-box" role="dialog" aria-modal="true" aria-labelledby="kmdtitulo" aria-describedby="kmdestado">
      <div class="kmd-vista">
        <img alt="" src="${esc(vista)}" onerror="this.remove()">
        <div class="kmd-ronda">Ronda ${ronda} de ${s.rounds}${s.st.ahorro||s.st.rescate?' · Modo ligero':''}</div>
        <div class="kmd-avance"><i style="width:${progreso}%"></i></div>
        ${estadoGrafico?'<div class="kmd-ahorro">'+picto('ok')+estadoGrafico+'</div>':''}
        <div class="kmd-lugar">${esc(B.n).replace(/-/g, '&#8209;')}</div>
      </div>
      <div class="kmd-panel${informe?' kmd-datos':''}">
        <h2 id="kmdtitulo">${informe ? 'Estabilidad' : askExit ? '¿Salir de la Fiesta?' : 'Pausa'}</h2>
        ${imagen ? `<div role="status" class="kmd-imagen ${imagen}">${imagen === 'esperando'
          ? picto('retry') + 'Recuperando la imagen…'
          : picto('ok') + 'Imagen recuperada. Ya puedes seguir.'}</div>` : ''}
        ${informe ? '<div id="kmdestado">'+informePrueba(s)+'</div>' : `<div class="kmd-estado ${icono}" id="kmdestado" role="status"><i>${picto(icono)}</i><div><strong>${esc(titulo)}</strong><span>${esc(detalle)}</span></div></div>`}
        <div class="kmd-acciones">${it.map(x => `<button class="kmd-b${x.bad ? ' bad' : ''}" data-k="${x.k}">${picto(x.bad ? 'exit' : x.icono || x.k)}<span>${esc(x.t)}</span>${x.g || ''}</button>`).join('')}</div>
        ${f ? `<div class="kmd-help"><span>${okG()} Elegir</span>${imagen === 'esperando' ? '' : `<span>${bkG()} ${informe?'Volver':'Seguir'}</span>`}</div><div class="kmd-pads">${padList()}</div>` : ''}
      </div></div>`;
    $$('.kmd-b', PB).forEach((b, j) => {
      b.onclick = e => { e.stopPropagation(); pzSel = j; pick(b.dataset.k); };
      b.onfocus = () => { if (pzSel !== j) selectPause(j); };
    });
    selectPause(Math.min(pzSel, it.length - 1), true);
  };
  addEventListener('kotodama-pad', () => {
    navK = '';
    if (mode === 'pause') {prepararPausa();drawPause();}
    if (mode === 'map' && MP.box) {
      $('.kmd-leg', MP.box).innerHTML = legend();
      $('.kmd-top small', MP.box).textContent = fam() ? 'El juego está en pausa' : 'El juego está en pausa · toca Volver al terminar';
    }
  });
  // El gesto que provocó la pausa no debe elegir una opción del diálogo.
  // Se comprueba la identidad del mando activo, no su posición en pads().
  let listo=null;
  function prepararPausa(){
    listo=null;navK='';pads().forEach(syncHeld);
  }
  const neutral=gp=>Math.abs(gp.axes[1]||0)<.42&&Math.abs(gp.axes[0]||0)<.55&&![12,13,14,15,OK(gp),BK(gp),BTN_PAUSE,...BTN_MAP].some(j=>pr(gp.buttons[j]));
  addEventListener('gamepaddisconnected',()=>{if(mode==='pause')prepararPausa();});
  document.addEventListener('visibilitychange',()=>{if(mode==='pause')prepararPausa();});
  const openPause = (salir = false) => {
    if (!inGame()) return false;
    if (!PZ.paused) snd('in');
    informe=confirmarBorrado=false;
    PZ.on(); mode = 'pause'; askExit = salir; fallo = false; pzSel = 0;
    if (!PB) {
      PB = document.createElement('div'); PB.id = 'kmdpz'; document.body.appendChild(PB);
      PB.addEventListener('pointerdown', e => e.stopPropagation());
      PB.onkeydown = e => {
        e.stopPropagation();
        if (imagen && e.repeat && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); return; }
        if (e.key === 'Escape') { e.preventDefault(); return closePause(); }
        if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault();
          moverPausa(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),
            Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'));
        }else if (e.key==='Tab') {
          e.preventDefault();
          selectPause(pzSel + (e.shiftKey ? -1 : 1), true);
        }
      };
    }
    prepararPausa(); drawPause(); kick(); return true;
  };
  const closePause = (resume = true) => {
    if(informe && resume){pick('volver');return;}
    informe=confirmarBorrado=false;
    if (resume && imagen === 'esperando') {
      if (askExit) { askExit = false; pzSel = 0; drawPause(); }
      return;
    }
    imagen = '';
    if (PB) { PB.remove(); PB = null; }
    mode = null;
    if (resume) { consumirCierre(); PZ.off(); snd('out'); }
  };
  const pick = (k) => {
    if(k==='medir'||k==='volver'){
      informe=k==='medir';confirmarBorrado=false;pzSel=0;
      prepararPausa();drawPause();return;
    }
    if(k==='cambiar'){
      let borrar=false;
      try{borrar=!!leerPrueba();}catch(_){errorPrueba=true;drawPause();return;}
      if(borrar&&!confirmarBorrado)confirmarBorrado=true;
      else{cambiarPrueba();confirmarBorrado=false;}
      pzSel=0;prepararPausa();drawPause();return;
    }
    if (k === 'go' || k === 'esperar') return closePause();
    if (k === 'map') { closePause(false); if (!openMap(true)) PZ.off(); return; }
    if(k==='ligero'){
      const s=S();
      if(board(s)&&s.st.aligerar?.('pausa')){pzSel=0;snd('in');}
      drawPause();return;
    }
    if (k === 'mus') { K.MUS.set(!K.MUS.on); drawPause(); return; }
    if (k === 'retry') {
      fallo = !K.partidas.reintentar('fz', S());
      if (!fallo) pzSel = 0;
      drawPause(); return;
    }
    if (k === 'exit') { askExit = true; pzSel = 0; prepararPausa(); drawPause(); return; }
    if (k === 'yes') {
      const actual = estado();
      if (actual.tipo !== punto.tipo || actual.auto?.t !== punto.auto?.t) { pzSel = 0; drawPause(); return; }
      imagen = '';
      closePause(); G.FZ_SALIR();
    }
  };
  const pausePad = (gp, e) => {
    if(listo!==gp.index){
      if(neutral(gp)){listo=gp.index;PB?.removeAttribute('data-soltar');}
      else PB?.setAttribute('data-soltar','');
      return;
    }
    const A = gp.axes, B = gp.buttons; let ay = A[1] || 0; if (pr(B[12])) ay = -1; if (pr(B[13])) ay = 1; const now = PZ.rawNow();
    const ax=pr(B[14])?-1:pr(B[15])?1:A[0]||0;
    const dx=Math.abs(ax)>.55&&Math.abs(ax)>Math.abs(ay)?Math.sign(ax):0;
    const dy=!dx&&Math.abs(ay)>.55?Math.sign(ay):0;
    if(dx||dy){
      const k=dx+','+dy;
      if(navK!==k || now-navT>240){
        navT=navK!==k?now+150:now;
        navK=k;
        moverPausa(dx,dy);
        snd('nav');
      }
    }else navK='';
    if(e(OK(gp))&&!dx&&!dy){$('.kmd-b.on',PB)?.click();return;}
    if (e(BK(gp)) || e(BTN_PAUSE)) return closePause();
    if (BTN_MAP.some(e) && imagen !== 'esperando' && board(S())) { closePause(false); if (!openMap(true)) PZ.off(); } };

  // ---------- bucle propio (sigue aunque el juego esté en pausa) ----------
  const kick = () => { if (loopOn) return; loopOn = true; MP.last = PZ.rawNow(); PZ.raf(tick); };
  const tick = () => { if (!mode) { loopOn = false; return; } const now = PZ.rawNow(), dt = Math.min(.05, (now - MP.last) / 1000); MP.last = now;
    if (!inGame()) { if (mode === 'map') { soltarMapa(); if (MP.box) MP.box.remove(); MP.box = null; } closePause(false); mode = null; PZ.off(); loopOn = false; return; }
    if (document.hidden) { PZ.raf(tick); return; }
    const controllers = pads(), leader = G.GP && G.GP.activePad(controllers);
    controllers.forEach((gp, k) => { const h = held[k] || (held[k] = {}); const e = (j) => { const p = pr(gp.buttons[j]), was = h[j]; h[j] = p; return p && !was; };
      try { if (mode === 'map' && (!MP.plano || !leader || gp === leader)) mapPad(gp, e, dt); else if (mode === 'pause' && (!leader || gp === leader)) pausePad(gp, e); } catch (er) { console.error(er); }
      for (let j = 0; j < gp.buttons.length; j++) h[j] = pr(gp.buttons[j]); });
    if (mode === 'map') mapFrame(dt);
    if (mode) PZ.raf(tick); else loopOn = false; };

  // gamepad.js: botones «−» y «+» dentro de la Fiesta. Devuelve true si la Fiesta lo usó.
  // También avisa qué botones ya estaban apretados, para que el mismo toque no cierre lo que acaba de abrir.
  const syncHeld = (gp, k) => { const h = held[k] || (held[k] = {}); for (let j = 0; j < gp.buttons.length; j++) h[j] = pr(gp.buttons[j]); };
  G.FZ_MANDO = {
    comenzar, anotar,
    busy: () => !!mode,
    sincronizar: () => mode==='pause'?prepararPausa():pads().forEach(syncHeld),
    pad(gp, k) { if (mode) return true; // bordes con su propia memoria (la de gamepad.js no sabe que aquí se cerró algo con ese mismo botón)
      const h = held[k] || (held[k] = {}), e = (j) => { const p = pr(gp.buttons[j]), was = h[j]; h[j] = p; return p && !was; };
      const previos = soltando.get(gp.index);
      if (previos) {
        if (previos.some(j=>pr(gp.buttons[j]))) { syncHeld(gp,k); return true; }
        soltando.delete(gp.index);
      }
      const m = BTN_MAP.map(e).some(Boolean), z = e(BTN_PAUSE); if (!inGame()) return false;
      if (m && board(S())) { syncHeld(gp, k); openMap(false); return true; }
      if (z) { syncHeld(gp, k); openPause(); return true; }
      return false; },
    map: openMap, pause: () => openPause(), salir: () => openPause(true), mode: () => mode,
  };

  // botón de pausa en la barra de arriba (para jugar con el dedo) y recordatorio «− Mapa · + Pausa» si hay control
  const boardHint = () => { const tr = $('#fzov .fz-top .fz-tr'); if (tr && !$('.kmd-pzb', tr) && S()) { const b = document.createElement('button'); b.className = 'pz-x kmd-pzb'; b.id = 'kmdpzb'; b.title = 'Pausa'; b.setAttribute('aria-label', 'Pausa'); b.innerHTML = '<i></i>'; b.onclick = (e) => { e.stopPropagation(); openPause(); }; tr.appendChild(b); }
    const ov = $('#fzov'), hasPad = !!(G.FZ_GPON && G.FZ_GPON()), h = ov && $('.kmd-hint', ov);
    if (ov && hasPad && inGame() && !h) { const d = document.createElement('div'); d.className = 'kmd-hint'; ov.appendChild(d); }
    if (h && (!hasPad || !inGame())) h.remove();
    const h2 = ov && $('.kmd-hint', ov); if (h2) { const f = f3(); if (h2.dataset.f !== f) { h2.dataset.f = f; h2.innerHTML = `<span>${mapG()} Mapa</span><span>${pzG()} Pausa</span>`; } } };
  addEventListener('kotodama-pad', boardHint);
  setInterval(boardHint, 700);
})();
