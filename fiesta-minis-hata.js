// Kotodama: «¡Arriba la Roja!» (hata-age) rehecho. Pedido de Mario (2026-12-18): mejores gráficas, juego más largo,
// con amagues en tandas cortas, marcador claro que no tape la vista, botones claros y que la cruceta
// del control sirva (izquierda = roja, derecha = blanca). Reemplaza a DUEL.hata de fiesta-minis-vs.js.
// Escenario: tarima de festival con telón kōhaku (rojo y blanco), biombo dorado detrás de Tanuki y farolitos.
// Los personajes levantan de verdad el brazo con la bandera (se gira el hueso del brazo después de la animación).
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE, V = () => G.FZV;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const ov = () => document.getElementById('fzov');
const sm = (u) => u * u * (3 - 2 * u);
const JFONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Noto Serif CJK JP",serif';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c) => { const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };

// ---------- estilos (marcador, botones con bandera dibujada, cartel de Tanuki) ----------
if (!document.getElementById('fzhata-css')) { const s = document.createElement('style'); s.id = 'fzhata-css'; s.textContent = `
.fzh-sb{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 54px);pointer-events:none;z-index:4}
.fzh-sbp{position:absolute;display:flex;flex-direction:column;gap:5px;padding:7px 12px 8px;border-radius:18px;background:linear-gradient(180deg,#2b1d14ee,#160e09ee);border:3px solid #d8b25a;box-shadow:0 6px 16px #0006,inset 0 1px 0 #fff3;color:#fff;min-width:196px}
.fzh-sbp.l{left:calc(env(safe-area-inset-left) + 10px)}.fzh-sbp.r{right:calc(env(safe-area-inset-right) + 10px)}
.fzh-sbp .hd{display:flex;align-items:center;gap:8px}
.fzh-sbp .hd img{width:34px;height:34px;border-radius:50%;object-fit:cover;background:#fff;border:3px solid var(--c);flex:none}
.fzh-sbp .hd span{font:800 15px system-ui;max-width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.fzh-sbp .hd em{font:900 30px/1 system-ui;font-style:normal;color:#ffd45a;text-shadow:0 2px 0 #0008;min-width:1.2em;text-align:right}
.fzh-sbp .hd em small{font-size:14px;color:#d8c9a5;margin-left:2px}
.fzh-sbp.r .hd{flex-direction:row-reverse}.fzh-sbp.r .hd em{text-align:left}
.fzh-pips{display:flex;gap:3px}.fzh-sbp.r .fzh-pips{flex-direction:row-reverse}
.fzh-pips i{width:15px;height:20px;position:relative;display:block}
.fzh-pips i:before{content:'';position:absolute;left:1px;top:0;bottom:0;width:2px;border-radius:1px;background:#8a6a3a}
.fzh-pips i:after{content:'';position:absolute;left:3px;top:1px;width:12px;height:10px;border-radius:1px 3px 3px 1px;background:#ffffff1c;border:1px solid #ffffff30;transition:background .25s,transform .25s}
.fzh-pips i.on:after{background:var(--c);border-color:#fff;box-shadow:0 0 6px var(--c)}
.fzh-pips i.pop:after{animation:fzhPop .5s}.fzh-pips i.lost:after{animation:fzhLost .6s}
@keyframes fzhPop{0%{transform:scale(.4)}55%{transform:scale(1.7)}100%{transform:scale(1)}}
@keyframes fzhLost{0%{transform:none;background:#ff4d4d}50%{transform:translateY(-6px) rotate(-25deg);background:#ff4d4d}100%{transform:none}}
.fzh-sbp.mp{border-color:#ffd45a;animation:fzhMp 1s ease-in-out infinite}
@keyframes fzhMp{50%{box-shadow:0 0 0 4px #ffd45a66,0 6px 16px #0006}}
.fzh-sbp .tg{font:900 11px system-ui;letter-spacing:.08em;color:#ffd45a;text-transform:uppercase;height:0;overflow:visible;margin-top:-2px}
.fzh-sbp.r .tg{text-align:right}
#fzov .fzh-say.hs{top:calc(env(safe-area-inset-top) + 58px);font-size:24px;border-color:#3a2410;max-width:46vw;white-space:normal;text-align:center}
#fzov .fzh-say.hs.rd{background:linear-gradient(180deg,#ff4a52,#c8101c);color:#fff;border-color:#fff;font-size:32px}
#fzov .fzh-say.hs.wt{background:linear-gradient(180deg,#fff,#e8e4da);color:#2b2340;border-color:#e0262e;font-size:32px}
#fzov .fzh-say.hs.fk{background:linear-gradient(180deg,#fff2b0,#ffd45a);color:#3a2410}
#fzov .fzh-say.hs.mp{background:linear-gradient(180deg,#3a2410,#1a0e06);color:#ffd45a;border-color:#ffd45a}
#fzov .fzh-say.hs b.r{color:#e0262e}#fzov .fzh-say.hs.rd b.r{color:#fff}
#fzov .fzh-say.hs svg{width:1.05em;height:1.05em;vertical-align:-.15em}
:is(#fzov,.fzc) .fzv-pad button.hf{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;line-height:1}
:is(#fzov,.fzc) .fzv-pad button.hf svg{width:44px;height:44px;filter:drop-shadow(0 2px 1px #0006)}
:is(#fzov,.fzc) .fzv-pad button.hf b{font:900 11px system-ui;letter-spacing:0;margin-top:1px;text-shadow:0 1px 0 #0006}
:is(#fzov,.fzc) .fzv-pad button.hf.white b{color:#2b2340;text-shadow:none}
:is(#fzov,.fzc) .fzv-pad button.hf.cue{animation:fzhCue .5s ease-in-out 3}
@keyframes fzhCue{50%{box-shadow:0 0 0 6px #ffd45a,0 0 22px #ffd45a}}
@media (max-width:700px){.fzh-sbp{min-width:0;width:calc(50vw - 18px);padding:5px 8px 6px;border-radius:14px}.fzh-sbp .hd img{width:26px;height:26px;border-width:2px}.fzh-sbp .hd span{font-size:12px}.fzh-sbp .hd em{font-size:24px}.fzh-sbp .hd em small{font-size:11px}
  .fzh-pips{gap:2px}.fzh-pips i{width:calc((50vw - 52px) / 10);height:16px}.fzh-pips i:after{width:calc(100% - 4px);height:8px}
  #fzov .fzh-say.hs{top:calc(env(safe-area-inset-top) + 128px);max-width:86vw;font-size:19px}#fzov .fzh-say.hs.rd,#fzov .fzh-say.hs.wt{font-size:24px}
  :is(#fzov,.fzc) .fzv-pad button.hf svg{width:34px;height:34px}:is(#fzov,.fzc) .fzv-pad button.hf b{font-size:11px}}
@media (max-height:500px){.fzh-sb{top:calc(env(safe-area-inset-top) + 46px)}.fzh-sbp{min-width:0;padding:4px 8px 5px}.fzh-sbp .hd img{width:24px;height:24px}.fzh-sbp .hd em{font-size:22px}.fzh-pips i{width:12px;height:15px}.fzh-pips i:after{width:9px;height:8px}
  #fzov .fzh-say.hs{top:calc(env(safe-area-inset-top) + 50px);font-size:17px;max-width:40vw}#fzov .fzh-say.hs.rd,#fzov .fzh-say.hs.wt{font-size:21px}}
#fzov.fz-has-top .fzh-sb{top:0;bottom:0}
#fzov.fz-has-top .fzh-sbp.l{top:auto;bottom:calc(env(safe-area-inset-bottom) + 14px)}
#fzov.fz-has-top .fzh-sbp.r{top:calc(env(safe-area-inset-top) + 60px);transform:none}
#fzov.fz-has-top .fzh-say.hs{top:calc(env(safe-area-inset-top) + 190px)}
@media (max-width:700px){#fzov.fz-has-top .fzh-sbp{width:auto;min-width:0}#fzov.fz-has-top .fzh-sbp .fzh-pips{display:none}}
`; document.head.appendChild(s); }

// bandera dibujada para los botones y el cartel
const flagSvg = (fill, edge) => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="4" width="4.4" height="41" rx="2.2" fill="#3a2414"/><circle cx="11.2" cy="5" r="3.6" fill="#ffd45a" stroke="#8a5a10" stroke-width="1"/><path d="M13.4 9 C22 4.5 29 13.5 42 8.5 L42 29 C29 34 22 25 13.4 29.5Z" fill="${fill}" stroke="${edge}" stroke-width="2.6" stroke-linejoin="round"/><path d="M15 11.5 C22 8 28 15 40 11" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/></svg>`;
const RED = flagSvg('#e0262e', '#5a0a10'), WHITE = flagSvg('#ffffff', '#3a2414');

// ---------- texturas ----------
// tela: roja con 赤 o blanca con 白 dentro de un círculo; mir = espejo (la roja se ve por detrás)
const clothTex = (red, mir) => tex(cv(256, 176, (g, w, h) => { if (mir) { g.translate(w, 0); g.scale(-1, 1); }
  const gr = g.createLinearGradient(0, 0, w, h); if (red) { gr.addColorStop(0, '#ff3a44'); gr.addColorStop(1, '#b40c18'); } else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e9e4d8'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(${red ? '60,0,0' : '120,100,70'},${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); } // trama de la tela
  g.strokeStyle = red ? '#7a0710' : '#c8102e'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.strokeStyle = '#d8b25a'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
  g.beginPath(); g.arc(w * .56, h / 2, 52, 0, 7); g.fillStyle = red ? '#fff' : '#e0262e'; g.fill();
  g.fillStyle = red ? '#c8101c' : '#fff'; g.font = `900 70px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(red ? '赤' : '白', w * .56, h / 2 + 4); }));
// telón kōhaku (franjas verticales rojas y blancas, con pliegues)
const kohakuTex = () => { const t = tex(cv(512, 128, (g, w, h) => { const n = 16; for (let k = 0; k < n; k++) { const x0 = k * w / n; g.fillStyle = k % 2 ? '#f6f2ea' : '#d4161f'; g.fillRect(x0, 0, w / n + 1, h);
    const sh = g.createLinearGradient(x0, 0, x0 + w / n, 0); sh.addColorStop(0, 'rgba(0,0,0,.18)'); sh.addColorStop(.35, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = sh; g.fillRect(x0, 0, w / n + 1, h); }
  g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, 10); g.fillStyle = '#d8b25a'; for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, 5, 3, 0, 7); g.fill(); } })); return t; };
// biombo dorado: pan de oro con nubes, olas y un pino
const byobuTex = () => tex(cv(1024, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6d77a'); gr.addColorStop(.5, '#e2b54a'); gr.addColorStop(1, '#c8962e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 16; x < w; x += 32) { g.fillStyle = `rgba(255,240,190,${.05 + Math.random() * .12})`; g.fillRect(x, y, 31, 31); } // hojas de pan de oro
  g.fillStyle = 'rgba(255,250,225,.55)'; [[150, 70, 1.2], [520, 46, 1], [860, 90, 1.3], [330, 250, .9], [760, 270, 1.1]].forEach(([x, y, s]) => { g.beginPath(); for (let k = 0; k < 5; k++) g.ellipse(x + (k - 2) * 34 * s, y + Math.sin(k) * 6, 36 * s, 16 * s, 0, 0, 7); g.fill(); }); // nubes suyari
  g.strokeStyle = '#2f5a8a'; g.lineWidth = 7; for (let r = 0; r < 3; r++) for (let x = -40; x < w + 40; x += 90) { g.beginPath(); g.arc(x + (r % 2) * 45, h - 10 + r * -26, 40, Math.PI, 2 * Math.PI); g.stroke(); } // olas seigaiha
  g.fillStyle = '#1f4a2a'; g.strokeStyle = '#3a2414'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(690, h - 60); g.bezierCurveTo(700, 220, 640, 170, 700, 110); g.stroke(); // pino
  [[700, 110, 80], [620, 180, 66], [760, 190, 60], [690, 240, 50]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * .36, 0, 0, 7); g.fill(); g.fillStyle = '#2e6a3a'; g.beginPath(); g.ellipse(x, y - 6, r * .8, r * .2, 0, 0, 7); g.fill(); g.fillStyle = '#1f4a2a'; });
  g.fillStyle = '#c8101c'; g.beginPath(); g.arc(250, 150, 54, 0, 7); g.fill(); })); // sol rojo
// rayos de luz detrás de Tanuki
const raysTex = () => tex(cv(256, 256, (g, w, h) => { g.translate(w / 2, h / 2); for (let k = 0; k < 18; k++) { g.rotate(Math.PI * 2 / 18); const gr = g.createLinearGradient(0, 0, 0, -w / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-16, -w / 2); g.lineTo(16, -w / 2); g.lineTo(5, 0); g.fill(); }
  const c = g.createRadialGradient(0, 0, 0, 0, 0, 60); c.addColorStop(0, 'rgba(255,255,255,.9)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill(); }));

// ---------- bandera 3D: asta laqueada con anillos dorados, borla, tela que ondea ----------
// el origen del grupo es donde la agarra la mano; la asta va a lo largo de +y; la tela sale hacia +x
const mkFlag = (red, big) => { const TH = T(), g = new TH.Group(), s = big ? 1.35 : .72, L = 1.35 * s, W = 1.0 * s, H = .68 * s, grip = .26 * s;
  const lac = Mt(0x1e1410, { roughness: .35, metalness: .1 }), gold = Mt(0xffc84a, { metalness: .7, roughness: .3 });
  const pole = mesh(new TH.CylinderGeometry(.03 * s, .034 * s, L, 10), lac); pole.position.y = L / 2 - grip; g.add(pole);
  [L - grip - .02 * s, -grip + .03 * s].forEach(y => { const r = mesh(new TH.CylinderGeometry(.045 * s, .045 * s, .05 * s, 12), gold); r.position.y = y; g.add(r); });
  const knob = mesh(new TH.SphereGeometry(.065 * s, 12, 10), gold); knob.position.y = L - grip + .05 * s; g.add(knob);
  const tip = mesh(new TH.ConeGeometry(.04 * s, .12 * s, 10), gold); tip.position.y = L - grip + .14 * s; g.add(tip);
  const tas = mesh(new TH.ConeGeometry(.05 * s, .18 * s, 8), Mt(red ? 0xffffff : 0xe0262e, { roughness: .8 })); tas.position.set(-.05 * s, L - grip - .1 * s, 0); tas.rotation.z = .25; g.add(tas); // borla
  const geo = new TH.PlaneGeometry(W, H, 18, 4); geo.translate(W / 2 + .03 * s, 0, 0); const base = geo.attributes.position.array.slice();
  // dos caras: por delante y por detrás el kanji se lee derecho
  const cm = (mir, side) => new TH.MeshStandardMaterial({ map: clothTex(red, mir), side, roughness: .7, emissive: red ? 0x400000 : 0x2a2a2a, emissiveIntensity: .5 });
  const cloth = new TH.Mesh(geo, cm(false, 0)); cloth.castShadow = true; const back = new TH.Mesh(geo, cm(true, 1));
  cloth.position.y = back.position.y = L - grip - H / 2 - .06 * s; g.add(cloth); g.add(back);
  const fu = { u: 0, wave: 1, g, L, grip, s, red, ph: Math.random() * 9, maps: [cloth.material.map, back.material.map] }; fu.maps.forEach(t => t.center.set(.5, .5));
  cloth.onBeforeRender = () => { const t = performance.now() / 1000 + fu.ph, p = geo.attributes.position.array, amp = (.03 + .09 * fu.wave) * s;
    for (let k = 0; k < p.length; k += 3) { const x = base[k], f = x / W; p[k + 2] = Math.sin(x / s * 6 - t * 9) * amp * f + Math.sin(x / s * 13 - t * 15) * .015 * s * f; p[k + 1] = base[k + 1] - f * f * .1 * s * (1 - fu.wave); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  return fu; };
// orienta la bandera: dir = hacia dónde apunta la asta, out = hacia dónde sale la tela (en el espacio del padre)
const M4 = () => new (T().Matrix4)();
const aim = (f, dir, out) => { const TH = T(), y = dir.clone().normalize(), x = out.clone().addScaledVector(y, -out.dot(y)); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); const z = new TH.Vector3().crossVectors(x, y);
  const m = f._m || (f._m = M4()); m.makeBasis(x, y, z); f.g.quaternion.setFromRotationMatrix(m);
  const flip = dir.y < -.05; if (f.maps && f._flip !== flip) { f._flip = flip; f.maps.forEach(t => { t.rotation = flip ? Math.PI : 0; }); } }; // asta hacia abajo: el kanji se sigue leyendo derecho
const DOWN = (side) => new (T().Vector3)(side * .9, -.75, .3), UP = (side) => new (T().Vector3)(side * .12, 1, .05);

// ---------- brazos que suben de verdad (personajes con esqueleto) ----------
const rigOf = (mon) => { const B = {}; mon.traverse(o => { if (!o.isBone) return; const n = o.name.replace(/^mixamorig:?/i, ''); const m = /^(Left|Right)(Arm|Hand)$/.exec(n); if (m && !B[n]) B[n] = o; }); return B.LeftArm && B.LeftHand && B.RightArm && B.RightHand ? B : null; };

// Las respuestas que llegan con un fotograma de diferencia a 30 Hz
// comparten la ronda. El orden de lectura de los mandos no decide.
const comparteBandera = (a,b) => Math.abs(a-b) <= .034;
DUEL.hata = { n: '¡Arriba la Roja!', e: '旗', noDress: true, d: 'Juego clásico japonés de banderas (hata-age). Tanuki sube la bandera ROJA o la BLANCA: toca rápido el botón del mismo color (con control: izquierda roja, derecha blanca). ¡Ojo con los amagues! Si Tanuki solo amaga y tú tocas, pierdes un punto. Gana quien llegue a 6 puntos o vaya delante tras 14 rondas.', how: () => 'Botón rojo = bandera roja · botón blanco = bandera blanca',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, FV = V(); const { vsPads, winFx, vlook, colOf, end } = FV;
    const prac = !!document.querySelector('#fzov .fz-practice'), TGT = prac ? 4 : 6, limite = prac ? 8 : 14;
    const sc = st.newScene('#9fd3ff', '#e2f4ff', '#fffaf0'); st.setScene(sc); F.floor(sc, 0xd9c08a, 80); FV.backdrop(sc, -8);
    const upd = [], U = (f) => { upd.push(f); st.upd.push(f); };
    // ---- tarima de Tanuki: madera oscura, telón kōhaku, tapete rojo y orilla dorada ----
    const SZ = -2.4, stage = new TH.Group(); stage.position.set(0, 0, SZ); sc.add(stage);
    const wood = Mt(0x4a2a16, { roughness: .6 }), gold = Mt(0xffc84a, { metalness: .65, roughness: .3 });
    const deck = mesh(new TH.BoxGeometry(3.4, .5, 2.2), wood); deck.position.y = .25; stage.add(deck);
    const kt = kohakuTex(); kt.wrapS = 1000; const kM = new TH.MeshStandardMaterial({ map: kt, roughness: .85 });
    const front = new TH.Mesh(new TH.PlaneGeometry(3.42, .5), kM); front.position.set(0, .25, 1.111); stage.add(front);
    [-1, 1].forEach(sd => { const kt2 = kt.clone(); kt2.repeat.set(.65, 1); kt2.needsUpdate = true; const side = new TH.Mesh(new TH.PlaneGeometry(2.22, .5), new TH.MeshStandardMaterial({ map: kt2, roughness: .85 })); side.position.set(sd * 1.711, .25, 0); side.rotation.y = sd * Math.PI / 2; stage.add(side); });
    const felt = mesh(new TH.BoxGeometry(3.2, .04, 2.0), Mt(0xc8101c, { roughness: .95 })); felt.position.y = .52; stage.add(felt);
    [[0, 1.1, 3.5, 0], [0, -1.1, 3.5, 0], [1.7, 0, 2.3, 1], [-1.7, 0, 2.3, 1]].forEach(([x, z, l, r]) => { const b = mesh(new TH.BoxGeometry(r ? .07 : l, .07, r ? l : .07), gold); b.position.set(x, .51, z); stage.add(b); });
    // farolitos chōchin en las esquinas de adelante
    const lanTex = tex(cv(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff5a3a'); gr.addColorStop(.5, '#ff8a4a'); gr.addColorStop(1, '#e0301e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,10,0,.35)'; g.lineWidth = 2; for (let y = 8; y < h; y += 11) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#1a0a04'; g.font = `900 64px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('祭', w / 2, h / 2 + 2); }));
    [-1, 1].forEach(sd => { const LX = sd * 2.05, LZ = -.75; const pl = mesh(new TH.CylinderGeometry(.04, .05, 1.9, 8), wood); pl.position.set(LX, 1.45, LZ); stage.add(pl);
      const lan = mesh(new TH.SphereGeometry(.24, 18, 14), new TH.MeshStandardMaterial({ map: lanTex, emissive: 0xff6a2a, emissiveIntensity: .55, roughness: .7 })); lan.scale.y = 1.25; lan.position.set(LX, 2.55, LZ); stage.add(lan);
      [-1, 1].forEach(y => { const cap = mesh(new TH.CylinderGeometry(.13, .13, .06, 14), Mt(0x1a1a1a)); cap.position.set(LX, 2.55 + y * .3, LZ); stage.add(cap); });
      const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa040, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .55 })); gl.scale.set(1.3, 1.3, 1); gl.position.set(LX, 2.55, LZ + .05); stage.add(gl); });
    // biombo dorado de 6 hojas en zigzag detrás
    { const bt = byobuTex(), N = 6, PW = .78, PH = 2.3; for (let k = 0; k < N; k++) { const t2 = bt.clone(); t2.repeat.set(1 / N, 1); t2.offset.set(k / N, 0); t2.needsUpdate = true;
        const p = new TH.Mesh(new TH.PlaneGeometry(PW, PH), new TH.MeshStandardMaterial({ map: t2, roughness: .45, metalness: .35, side: TH.DoubleSide })); const a = (k % 2 ? -1 : 1) * .32;
        p.position.set((k - (N - 1) / 2) * PW * Math.cos(a) , .52 + PH / 2, -1.25 + (k % 2 ? .1 : -.1)); p.rotation.y = a; stage.add(p);
        const fr = mesh(new TH.BoxGeometry(PW + .04, .06, .06), Mt(0x1a0e08)); fr.position.set(p.position.x, .52 + PH + .02, p.position.z); fr.rotation.y = a; stage.add(fr); } }
    // rayos de luz (se encienden del color de la bandera que sube)
    const rays = new TH.Sprite(new TH.SpriteMaterial({ map: raysTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: 0 })); rays.scale.set(5, 5, 1); rays.position.set(0, 2.3, -1.0); stage.add(rays);
    // ---- Tanuki (el mismo anfitrión del tablero) con una bandera en cada mano ----
    const TH_ = 1.9; let tan = G.FZ_TANUKI3D ? await G.FZ_TANUKI3D(TH_).catch(() => null) : null; const tan3d = !!tan;
    if (!tan) tan = G.FZ_TANUKI ? G.FZ_TANUKI() : FV.sprite('🦝', 2, 0, 1, 0); if (tan3d && tan.userData.props) tan.userData.props.forEach(o => o.visible = false);
    const root = new TH.Group(); root.position.set(0, .54, SZ); root.add(tan); sc.add(root);
    const tBody = tan3d && tan.children[0] ? tan.children[0] : root; // las manos de Tanuki: x ±.44h, y .42h (donde iban el farol y la botella)
    const TF = [mkFlag(true, true), mkFlag(false, true)], TS = [-1, 1];
    TF.forEach((f, k) => { tBody.add(f.g); f.g.position.set(TS[k] * .45 * TH_ * (tan3d ? 1 : 1.1), .42 * TH_, .1 * TH_); f.wave = .6; });
    const poseT = () => TF.forEach((f, k) => { const e = sm(Math.max(0, Math.min(1, f.u))), d = DOWN(TS[k]).lerp(UP(TS[k]), e); f.g.position.y = (.42 + .2 * e) * TH_; f.g.position.x = TS[k] * (.45 - .08 * e) * TH_ * (tan3d ? 1 : 1.1); aim(f, d, new TH.Vector3(TS[k], .15, 0)); f.wave = .45 + .55 * e; });
    // ---- jugadores: tatami con su color y banderas en las manos ----
    const P = [];
    for (let i = 0; i < 2; i++) { const x0 = i ? 2.6 : -2.6, colH = parseInt(colOf(S0, i).slice(1), 16);
      const mat = new TH.Group(); mat.position.set(x0, 0, .9); sc.add(mat);
      const tat = mesh(new TH.BoxGeometry(1.8, .12, 1.3), Mt(0xb9c27a, { roughness: .95 })); tat.position.y = .06; mat.add(tat);
      [-1, 1].forEach(sd => { const h = mesh(new TH.BoxGeometry(1.82, .13, .1), Mt(colH, { roughness: .6 })); h.position.set(0, .065, sd * .62); mat.add(h); });
      // nobori (estandarte) del color del jugador, del lado de afuera
      const so = i ? 1 : -1, nb = new TH.Group(); nb.position.set(x0 + so * 1.25, 0, .35); sc.add(nb);
      nb.add(mesh(new TH.CylinderGeometry(.035, .04, 3.0, 8), Mt(0x2a1a10)).translateY(1.5));
      const nt = tex(cv(64, 256, (g, w, h) => { g.fillStyle = colOf(S0, i); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 10, w, 10); g.beginPath(); g.arc(w / 2, 70, 22, 0, 7); g.fill(); g.fillStyle = colOf(S0, i); g.font = `900 28px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i ? '二' : '一', w / 2, 71);
        g.fillStyle = 'rgba(255,255,255,.95)'; g.font = `900 34px ${JFONT}`; ['旗', '上', 'げ'].forEach((c, k) => g.fillText(c, w / 2, 130 + k * 40)); }));
      const nc = new TH.Mesh(new TH.PlaneGeometry(.5, 2.0), new TH.MeshStandardMaterial({ map: nt, side: TH.DoubleSide, roughness: .8 })); nc.position.set(-so * .27, 1.8, 0); nb.add(nc);
      const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(x0, .12, .9); mon.rotation.y = Math.PI * (i ? 1.12 : .88); sc.add(mon);
      const fl = [mkFlag(true, false), mkFlag(false, false)]; fl.forEach(f => { f.wave = .35; sc.add(f.g); });
      P.push({ mon, fl, x0, rig: rigOf(mon), pts: 0, cpu: cpu(S0, i), lock: false }); }
    // brazos: después de la animación de cada personaje se gira el hueso del brazo hacia arriba (rojo = mano a la izquierda de la pantalla)
    const vA = new TH.Vector3(), vB = new TH.Vector3(), vC = new TH.Vector3(), vD = new TH.Vector3(), qA = new TH.Quaternion(), qB = new TH.Quaternion(), qP = new TH.Quaternion(), camR = new TH.Vector3();
    const placeP = (p) => { const R = p.rig; st.cam.updateMatrixWorld(); camR.setFromMatrixColumn(st.cam.matrixWorld, 0).setY(0).normalize();
      if (!R) { p.fl.forEach((f, k) => { const sd = TS[k], e = sm(Math.max(0, Math.min(1, f.u))); f.g.position.set(p.x0 + sd * .5, .75 + .45 * e, 1.2); aim(f, DOWN(sd).lerp(UP(sd), e), new TH.Vector3(sd, .1, 0)); f.wave = .3 + .6 * e; }); return; }
      // qué mano queda a la izquierda de la pantalla
      R.LeftArm.getWorldPosition(vA); R.RightArm.getWorldPosition(vB); const leftIsL = vA.dot(camR) < vB.dot(camR); const arms = leftIsL ? [['LeftArm', 'LeftHand'], ['RightArm', 'RightHand']] : [['RightArm', 'RightHand'], ['LeftArm', 'LeftHand']];
      vC.addVectors(vA, vB).multiplyScalar(.5); // pecho
      arms.forEach(([a, h], k) => { const f = p.fl[k], e = sm(Math.max(0, Math.min(1, f.u))), A = R[a], Hd = R[h], sd = TS[k];
        A.getWorldPosition(vA); const out = vD.copy(vA).sub(vC).setY(0); if (out.lengthSq() < 1e-6) out.copy(camR).multiplyScalar(sd); out.normalize();
        if (e > .001) { Hd.getWorldPosition(vB); const cur = vB.sub(vA).normalize(), want = new TH.Vector3(0, 1, 0).addScaledVector(out, .28).normalize();
          qA.setFromUnitVectors(cur, want); qB.identity().slerp(qA, e); A.getWorldQuaternion(qP); qP.premultiply(qB); A.parent.getWorldQuaternion(qA).invert(); A.quaternion.copy(qA.multiply(qP)); A.updateMatrixWorld(true); }
        Hd.getWorldPosition(vB); f.g.position.copy(vB);
        aim(f, new TH.Vector3(0, -.75, .3).addScaledVector(out, .9).lerp(new TH.Vector3(0, 1, 0).addScaledVector(out, .12), e), out.clone().add(new TH.Vector3(0, .15, 0))); f.wave = .3 + .65 * e; }); };
    P.forEach(p => {
      if (!p.rig) return;
      p.anterior = p.mon.userData.post;
      p.mon.userData.post = dt => { p.anterior?.(dt); placeP(p); };
    });
    U(() => { poseT(); P.forEach(p => { if (!p.rig) placeP(p); }); const e = Math.max(sm(Math.max(0, TF[0].u)), sm(Math.max(0, TF[1].u))), k = TF[0].u > TF[1].u ? 0 : 1; root.rotation.z = (k ? -1 : 1) * .07 * e; });
    const to = (f, u1, ms) => { const u0 = f.u; return st.tween(ms, (k) => { f.u = u0 + (u1 - u0) * k; }); };
    G._hataDbg = { P, TF, to }; // solo para pruebas
    // ---- cámara y paisaje de lujo (templo, cerezos, farolitos) ----
    let aspecto, reloj=0, salida=0, primera=0;
    const verTarima = () => {
      if (aspecto===st.cam.aspect) return;
      aspecto=st.cam.aspect;
      G.FZ_FIT(st,new TH.Vector3(0,1.5,-.6),7.7,2.8,4.16,1.22);
      st.camP.copy(st.camT);
    };
    verTarima(); U((t,dt)=>{ reloj+=dt; verTarima(); });
    { const L = G.FZ_LUJO && G.FZ_LUJO.on ? G.FZ_LUJO : null, lx = L ? L.world(st, sc, 'haru', { c: new TH.Vector3(0, 0, -2), fujiTh: -.3 }) : null;
      if (lx) { const TP = G.FZ_TEMPLO, hall = TP && TP.sensoji ? TP.sensoji() : null; if (hall) { hall.position.copy(lx.at(.05, 19)); hall.rotation.y = Math.atan2(lx.c.x - hall.position.x, lx.c.z - hall.position.z); hall.scale.setScalar(1.3); sc.add(hall); }
        L.forest(lx, 'sakura', [[-7.5, -6, 1.3], [7.6, -7, 1.35], [-10.5, -1, 1.2], [10.5, -1.5, 1.25], [-12, -11, 1.4], [12.5, -12, 1.4]]); L.forest(lx, 'cedar', L.scatter(lx, 26, -1.2, 1.2, 28, 60, 1.3, 2));
        [-1, 1].forEach(sd => { L.toro(lx, sd * 4.6, -6, 1.3); L.toro(lx, sd * 4.6, -9.5, 1.3); });
        L.string(lx, new TH.Vector3(-7, 4.6, -5), new TH.Vector3(7, 4.6, -5), 12, { sag: .8, cols: [0xd42a1e, 0xffffff] }); } }
    // ---- marcador (arriba en las esquinas, fuera de la zona del juego) ----
    const sb = document.createElement('div'); sb.className = 'fzh-sb'; sb.innerHTML = [0, 1].map(i => `<div class="fzh-sbp ${i ? 'r' : 'l'}" style="--c:${colOf(S0, i)}"><div class="hd"><img src="${(C.img || C.AR().img)(S0.pl[i].c)}" alt=""><span>${C.esc(S0.pl[i].name)}</span><em>0<small>/${TGT}</small></em></div><div class="fzh-pips">${'<i></i>'.repeat(TGT)}</div><div class="tg"></div></div>`).join('');
    ov() && ov().appendChild(sb); const SBP = [...sb.querySelectorAll('.fzh-sbp')];
    const sbSet = (i, how) => { const p = P[i], el = SBP[i], pips = el.querySelectorAll('.fzh-pips i'), n = Math.floor(p.pts); el.querySelector('em').innerHTML = `${n}<small>/${TGT}</small>`;
      pips.forEach((e, k) => { e.classList.toggle('on', k < n); e.classList.remove('pop', 'lost'); }); void el.offsetWidth;
      if (how === 'up' && pips[n - 1]) pips[n - 1].classList.add('pop'); if (how === 'down' && pips[n]) pips[n].classList.add('lost');
      el.classList.toggle('mp', n === TGT - 1); el.querySelector('.tg').textContent = n === TGT - 1 ? '¡Le falta uno!' : ''; };
    // ---- cartel de Tanuki (arriba al centro) ----
    const sayEl = document.createElement('div'); sayEl.className = 'fzh-say hs'; ov() && ov().appendChild(sayEl);
    const say = (html, cls) => { sayEl.className = 'fzh-say hs on ' + (cls || ''); sayEl.innerHTML = html; }, hush = () => { sayEl.className = 'fzh-say hs'; };
    // letreros cortos sobre cada jugador (solo un momento)
    P.forEach(p => { p.mon.userData.tagY = 1.85; }); const tags = F.tags(st, P.map(p => p.mon), 'sm'); const tagT = [0, 0];
    const flash = (i, html) => { tags.set(i, html); tags.place(); clearTimeout(tagT[i]); tagT[i] = setTimeout(() => { tags.set(i, ''); }, 1100); };
    U(() => tags.place());
    // ---- botones: bandera dibujada + nombre; la cruceta del control también sirve (izquierda roja, derecha blanca) ----
    let want = null, open = false, fake = false, first = -1, playing = false, sudden = false;
    const faults = [0, 0];
    let rounds = 0, decision = -1;
    // Cada amago tiene su propia ventana de respuesta. Ninguna reacción
    // puede sobrevivir al amago y colarse en el siguiente.
    let cueId = 0;
    const cpuPress = (i,pick,delay) => {
      const id = cueId;
      F.runLoop(st, t => {
        if (id !== cueId || !playing || P[i].lock) return true;
        if (t*1000 < delay) return false;
        if (fake || open) press(i,pick());
        return true;
      });
    };
    const press = (i, s) => { const p = P[i]; if (!playing || p.lock || window.kPause?.paused || (!open && want !== null)) return; const f = p.fl[s]; to(f,1,110).then(() => {
        if (st.dead || st.s!==sc) return;
        F.runLoop(st,t=>{
          if (st.dead || st.s!==sc) return true;
          if (t<.57) return false;
          to(f,0,240); return true;
        });
      });
      if (!open) { if (fake || want === null) { p.lock = true; aviso(i,'Bloqueo','alto'); faults[i]++; st.grada?.dar(i,'susto'); const had = p.pts > 0; p.pts = Math.max(0, p.pts - 1); C.sfx.lose(); flash(i, (fake ? '¡Amago!' : '¡Muy pronto!') + (had ? ' −1' : ' · Bloqueo')); if (had) sbSet(i, 'down'); act(p.mon, 'fall', .9); } return; }
      if (s === want) { aviso(i,'¡Bien!','bien'); st.grada?.dar(i,'alegria'); if (first < 0) { first=i; primera=reloj; }
        else if (first !== i && comparteBandera(primera,reloj)) first=2; p.lock = true; } else { p.lock = true; aviso(i,'Otro color','alto'); st.grada?.dar(i,'pena'); C.sfx.lose(); flash(i, '¡Color equivocado!'); } };
    const off = vsPads(S0, [{ t: RED + '<b>ROJA</b>', cls: 'red hf hf-r' }, { t: WHITE + '<b>BLANCA</b>', cls: 'white hf hf-w' }], press);
    const aviso = G.FZ_AVISO_DUELO(S0);
    const btnsOf = (s) => [...document.querySelectorAll('#fzov .fzv-pad button.' + (s ? 'hf-w' : 'hf-r'))];
    btnsOf(0).forEach(b => { b.dataset.d = 'L'; }); btnsOf(1).forEach(b => { b.dataset.d = 'R'; });
    const cue = (s) => btnsOf(s).forEach(b => { b.classList.remove('cue'); void b.offsetWidth; b.classList.add('cue'); });
    // ---- demostración ----
    P.forEach((p, i) => sbSet(i)); await sleep(80);
    say(`Así subo la <b class="r">ROJA</b> ${RED}`); cue(0); await to(TF[0], 1, 380); await sleep(750); await to(TF[0], 0, 300);
    say(`Y así la <b>BLANCA</b> ${WHITE}`, 'wt'); cue(1); await to(TF[1], 1, 380); await sleep(750); await to(TF[1], 0, 300);
    say('Si solo amago… ¡no toques!', 'fk'); await to(TF[0], .4, 200); await sleep(300); await to(TF[0], 0, 240); await sleep(150); await to(TF[1], .65, 160); await sleep(200); await to(TF[1], 0, 220);
    say(`¡A <b>${TGT}</b> puntos o ${limite} rondas!`, 'mp'); await sleep(1300); hush();
    await C.countdown();
    const SAY = ['Aka age!', 'Shiro age!'], FAKES = ['peek', 'peek', 'high', 'body', 'call', 'both'];
    // amago: la bandera (o el cuerpo) se mueve sin subir del todo; quien toca pierde un punto
    const feint = async (kind, s, lv) => { cueId++; fake = true; const cpuP = { peek: .12, high: .3, body: .07, call: .16, both: .18 }[kind];
      P.forEach((p, i) => { if (p.cpu && Math.random() < G.FZ_P(p.cpu, cpuP)) cpuPress(i, () => Math.random() < .8 ? s : 1 - s, G.FZ_T(p.cpu, rnd(260, 480))); });
      if (kind === 'peek') { act(tan, 'wave', .8); await to(TF[s], .36, 200); C.tone(520, 0, .07, 'sine', .05); await sleep(240); await to(TF[s], 0, 240); }
      else if (kind === 'high') { await to(TF[s], .74, 140 - 30 * lv); C.tone(600, 0, .06, 'square', .04); await sleep(130); await to(TF[s], 0, 200); }
      else if (kind === 'body') { act(tan, 'jump', .6); await Promise.all([to(TF[0], .22, 160), to(TF[1], .22, 160)]); await sleep(160); await Promise.all([to(TF[0], 0, 200), to(TF[1], 0, 200)]); }
      else if (kind === 'call') { say(s ? '¡Blan…!' : '¡Ro…!', 'fk'); await to(TF[s], .25, 180); await sleep(380); say('…¡nada!', 'fk'); await to(TF[s], 0, 200); }
      else { await Promise.all([to(TF[0], .5, 170), to(TF[1], .5, 170)]); C.tone(480, 0, .07, 'sine', .05); await sleep(220); await Promise.all([to(TF[0], 0, 220), to(TF[1], 0, 220)]); }
      await sleep(420); fake = false; cueId++; };
    let silent = 0;
    try { while (P[0].pts < TGT && P[1].pts < TGT && rounds <= limite) {
      sudden = rounds === limite;
      if (sudden) {
        if (P[0].pts !== P[1].pts) break;
        playing = false; say('Desempate · Sin amagos', 'mp'); await sleep(1400);
      }
      if (!sudden && rounds===limite-1) {
        playing=false; say('Última ronda · Sin amagos','mp'); await sleep(1000);
      }
      rounds++; first = -1; open = false; fake = false; want = null;
      P.forEach((p,i) => { p.lock = false; aviso(i,'Mira'); }); hush(); playing = true;
      const lv = Math.max(P[0].pts, P[1].pts) / TGT; await sleep(rnd(620, 1260) * (1 - .28 * lv));
      const s = ri(2), r = Math.random(), fp = rounds >= limite || rounds <= 2 ? 0 : (st.edicion==='d:hata') ? .58 : .28 + .14 * lv;
      if (r < fp && (P[0].pts + P[1].pts > 0 || rounds < 4)) { // ronda de amague (a veces dos seguidos)
        let kinds = FAKES.filter(k => k !== 'high' || lv > .2); await feint(kinds[ri(kinds.length)], ri(2), lv);
        if (lv > .4 && Math.random() < ((st.edicion==='d:hata') ? .46 : .23)) { await sleep(rnd(200, 500)); await feint(kinds[ri(kinds.length)], ri(2), lv); }
        if (Math.random() < .25) { act(tan, 'cheer', 1); say('¡Era broma!', 'fk'); await sleep(650); continue; } // a veces se ríe y se acaba la ronda…
        await sleep(rnd(290, 490)); } // …y a veces sube de verdad justo después del amago
      // Solo la señal completa abre el brillo del botón. Conservar el
      // bloqueo de quien cayó en un amago hasta la próxima ronda.
      // El color, los destellos y la cuenta de reacción aparecen al
      // alcanzar la altura de señal, después de superar todos los amagos.
      want = s;
      await to(TF[s],1,175-48*lv);
      open = true; cueId++; salida=reloj;
      cue(s);
      // La señal de salida nace en la bandera que llegó arriba. Los amagos
      // no dejan esta estela, ni siquiera si cambian de color al final.
      G.FZ_TRAZO?.(st,new TH.Vector3(TS[s]*1.1,3.6,SZ+.3),'abanico',s?0xbceaff:0xff535a,1.33,false,Math.PI/2);
      P.forEach((p,i) => { if (!p.lock) aviso(i,s ? '¡Blanca!' : '¡Roja!','ya'); });
      act(tan, 'jump', .6); say(s ? `${WHITE} ¡<b>BLANCA</b> arriba!` : `${RED} ¡<b class="r">ROJA</b> arriba!`, s ? 'wt' : 'rd');
      rays.material.color.setHex(s ? 0xffffff : 0xff3040); st.tween(500, (k) => { rays.material.opacity = Math.sin(k * Math.PI) * .9; rays.material.rotation = k * .6; rays.scale.setScalar(4 + k * 2); });
      st.burst(new TH.Vector3(TS[s] * 1.1, 3.6, SZ + .3), s ? ['#fff', '#cfe8ff', '#ffd45a'] : ['#ff4d6d', '#ffd45a', '#fff'], 18, { spd: 3.4 });
      if (K.speak) try { K.speak(SAY[s], 'ja'); } catch (e) { } C.tone(s ? 880 : 660, 0, .1, 'square', .05); C.tone(110, 0, .18, 'sine', .12, 60);
      P.forEach((p, i) => { if (p.cpu) cpuPress(i, () => Math.random() < G.FZ_P(p.cpu, .88) ? s : 1 - s, G.FZ_T(p.cpu, rnd(420, 760) * (1 - .15 * lv))); });
      await F.runLoop(st, (t) => !open || (first >= 0 && !comparteBandera(primera,reloj)) || t > 2.2 - .5 * lv || P.every(p => p.lock)); open = false; playing = false; cueId++;
      P.forEach((p,i) => { if (!p.lock) aviso(i,'Espera'); }); await sleep(650); to(TF[s], 0, 300);
      // Los amagos sin señal real no cuentan como rondas inactivas.
      silent = P.some(p => p.lock) ? 0 : silent + 1;
      if (silent >= 3) { say('Sin pulsaciones · Fin del duelo', 'mp'); await sleep(1100); break; }
      if (sudden && (first === 2 || first < 0)) {
        if (P[0].pts !== P[1].pts) break;
        // Si también coinciden las faltas se mantiene el empate.
        const tied = faults[0] === faults[1];
        decision = tied ? -1 : faults[0] < faults[1] ? 0 : 1;
        say(tied ? 'Igualdad total' : 'Gana quien se adelantó menos', 'mp');
        await sleep(1600); break;
      }
      if (first===2) {
        P.forEach((p,i)=>{st.grada?.dar(i,'alegria');flash(i,'Iguales');});
        say('¡A la vez!', 'mp'); await sleep(690);
        continue;
      }
      if (first >= 0) { const p = P[first]; p.pts++; G.FZ_OIDO?.marcador?.(P, 'pts'); C.sfx.coin(p.pts); act(p.mon, 'jump', .9); st.burst(p.mon.position.clone().setY(2), ['#ffd45a', '#fff', colOf(S0, first)], 16, { spd: 3 }); flash(first, '+1 · ' + (primera-salida).toFixed(2).replace('.',',') + ' s'); sbSet(first, 'up');
        if (p.pts === TGT - 1 && P[1 - first].pts < TGT - 1) { say(`¡A <b>${C.esc(S0.pl[first].name)}</b> le falta uno!`, 'mp'); await sleep(900); } }
      else { say('Nadie…', 'fk'); await sleep(500); }
      await sleep(450); } }
    finally { playing = false; off(); sayEl.remove(); sb.remove(); clearTimeout(tagT[0]); clearTimeout(tagT[1]); upd.forEach(f => { const k = st.upd.indexOf(f); if (k >= 0) st.upd.splice(k, 1); }); P.forEach(p => { if (p.rig) p.mon.userData.post=p.anterior; }); if (G._hataDbg?.P===P) delete G._hataDbg; }
    hush();
    if (decision < 0 && P[0].pts === P[1].pts) {
      await winFx(st, P, -1, tags, 'hata'); tags.rm(); return end(P);
    }
    const w = decision >= 0 ? decision : P[0].pts > P[1].pts ? 0 : 1; to(P[w].fl[0], 1, 200); to(P[w].fl[1], 1, 200); await winFx(st, P, w, tags, 'hata'); tags.rm(); return [w, 1 - w]; } };
})();
