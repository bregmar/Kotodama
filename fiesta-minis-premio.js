// Kotodama: minijuegos de PREMIO de la Fiesta Kotodama (casilla 🏆, un jugador). Diseños propios con costumbres de templos japoneses.
// Cada juego devuelve 0..1: ≥0.7 premio mayor, ≥0.35 premio menor (ver prizeSpace en fiesta.js). Gana la destreza, pero son fáciles de 8 a 43 años.
(function () {
const G = K.games = K.games || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const bot = (S0) => S0.pl[0].kind !== 'human';
const ov = () => document.getElementById('fzov');

// estilos propios (botones grandes en pantalla, para dedos de 8 años)
if (!document.getElementById('fzpr-css')) { const s = document.createElement('style'); s.id = 'fzpr-css'; s.textContent = `
.fzp-track{position:absolute;top:calc(env(safe-area-inset-top) + 14px);right:calc(env(safe-area-inset-right) + 14px);z-index:6;box-sizing:border-box;width:clamp(136px,18vw,188px);padding:8px 12px;border:2px solid #ffe6a9;border-radius:16px;background:linear-gradient(#26385c,#171d39);box-shadow:0 3px 0 #120e25aa,0 6px 12px #0c122d44;text-align:center;pointer-events:none;font:800 clamp(15px,1.65vw,20px)/1.1 'Baloo 2',system-ui;color:white}
.fzp-track b,.fzp-track small{display:block;white-space:nowrap}
.fzp-track.fzp-now{background:linear-gradient(#087460,#074145);border-color:#b9ffdf}
.fzp-track small{font-size:.77em;color:#ffe5a7}
.fzp-track span{display:block;position:relative;height:9px;margin:6px 0;background:#060e25;border-radius:7px;box-shadow:0 0 0 1px #ffffff55}
.fzp-track span:after,.fzp-track span:before{content:'';position:absolute;left:35%;z-index:1;border-radius:2px;top:50%;width:9px;height:9px;transform:translate(-50%,-50%) rotate(45deg);background:#394574;border:2px solid #fff3d3;box-shadow:0 0 0 1px #351720}
.fzp-track span:after{left:70%}
.fzp-track.menor span:before,.fzp-track.mayor span:after{background:#ffbb22;border-color:#fff8bb;box-shadow:0 0 0 1px #9f4117,0 0 8px #fff17d}
.fzp-cierre{position:absolute;z-index:7;bottom:calc(env(safe-area-inset-bottom) + 5%);left:50%;transform:translateX(-50%);pointer-events:none;box-sizing:border-box;width:max-content;max-width:92%;padding:.46em 1.55em;border-radius:1.55em;border:2px solid #edfaff;background:linear-gradient(170deg,#263869,#16122f);text-align:center;font-size:clamp(16px,3.8vmin,30px);line-height:1.2;font-weight:900;color:#fff;box-shadow:0 5px 0 #090e34aa,inset 0 0 0 3px #ffffff18,0 9px 18px #13122355}
.fzp-cierre b,.fzp-cierre small{display:block}
.fzp-cierre small{font-size:max(14px,.68em);color:white;margin-top:.12em}
.fzp-cierre.mayor{background:linear-gradient(165deg,#9a4227,#501a3c 75%);border-color:#ffe698;color:#fff3af}
@media(prefers-reduced-motion:no-preference){.fzp-cierre{animation:fzp-aparece .22s ease-out both}}
@keyframes fzp-aparece{from{transform:translate(-50%,.45em);opacity:0}}
.fzp-track i{display:block;height:100%;border-radius:7px;background:linear-gradient(#fff7a3,#ff9e25);transform-origin:left}
@media(max-width:650px){
.fzp-track{padding:5px 7px;right:calc(env(safe-area-inset-right) + 7px);top:calc(env(safe-area-inset-top) + 7px)}
.fzp-track-yabusame{top:calc(env(safe-area-inset-top) + 132px)}
.fzp-track-temizu,.fzp-track-grulla{top:calc(env(safe-area-inset-top) + 64px)}
.fzp-track-omikuji{top:calc(env(safe-area-inset-top) + 166px)}
}
@media(prefers-reduced-motion:no-preference){.fzp-track i{transition:transform .18s ease-out}}
/* Durante la partida se reservan la barra superior y el reloj a la izquierda. */
#fzov.fz-mini-on .fzp-track:not(.fzp-track-yabusame){top:calc(env(safe-area-inset-top) + 66px)}
#fzov.fz-mini-on .fz-tag.fzp-score{top:calc(env(safe-area-inset-top) + 118px)!important}
@media(max-width:650px){
  #fzov.fz-mini-on .fzp-track-grulla.fzp-track{top:calc(env(safe-area-inset-top) + 134px)}
  #fzov.fz-mini-on .fz-tag.fzp-score.kuji{top:calc(env(safe-area-inset-top) + 166px)!important}
  #fzov.fz-mini-on .fzp-track-omikuji.fzp-track{top:calc(env(safe-area-inset-top) + 166px)}
}
#fzov .fz-tag.fzp-score{left:calc(env(safe-area-inset-left) + 14px)!important;top:calc(env(safe-area-inset-top) + 14px)!important;transform:none}
@media(max-width:650px){
  #fzov .fz-tag.fzp-score{left:calc(env(safe-area-inset-left) + 7px)!important;top:calc(env(safe-area-inset-top) + 7px)!important;font-size:13px;padding:4px 6px}
}
#fzov .fz-pad.tap.fzp-key.fzp-go{outline:4px solid #b3ffdf}
#fzov .fz-pad.tap.fzp-go>b{background:linear-gradient(#127962,#0a4343);border-color:#c5ffda}
#fzov .fz-pad.tap.fzp-key img:not(.fz-gl){width:66%;height:66%;object-fit:contain}
#fzov .fzp-folds{display:flex;gap:5px;margin:8px auto 0}
#fzov .fzp-folds i{width:clamp(24px,5vw,34px);height:30px;border-radius:8px;display:grid;place-items:center;font:900 18px/1 system-ui;background:#351e27;border:2px solid #b4854d;color:white;text-shadow:none}
#fzov .fzp-folds i.now{border-color:#fff4ad;background:#89593b}
#fzov .fzp-folds i.hint{background:#ffb440;color:#351e27}
#fzov .fzp-folds i.ok{background:#126855;border-color:#bcffd4}
#fzov .fzp-meter.fzp-bell{overflow:visible;background:#472436;border-color:#f9cb5b}
#fzov .fzp-bell em,#fzov .fzp-bell i{border-radius:12px}
.fzp-clappers{position:absolute;bottom:calc(100% + 10px);left:50%;display:flex;gap:8px;transform:translateX(-50%)}
.fzp-clappers u{width:22px;height:22px;background:radial-gradient(circle at 36% 28%,#626881,#19182b 72%);border:2px solid #ffd578;border-radius:50%;box-shadow:0 3px 0 #421c28}
.fzp-clappers u.struck{background:radial-gradient(circle at 36% 28%,#fff,#ffcc35 42%,#c14a17);border-color:#fff9b2}
.fzp-rafaga{position:absolute;left:50%;top:27%;transform:translateX(-50%);padding:3px 14px;border-radius:32px;border:2px solid #ffd982;background:linear-gradient(#315274,#142b4d);box-shadow:0 4px 0 #0e172d55;pointer-events:none;z-index:6}
.fzp-rafaga svg{display:block}
.fzp-balance{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 152px);left:50%;transform:translateX(-50%);pointer-events:none;white-space:nowrap;border:2px solid #fde1a0;border-radius:14px;padding:5px 16px 8px;color:#fff5d9;background:#2c1933;box-shadow:0 3px 0 #190e1d99;font:800 15px/1.3 system-ui}
.fzp-balance{max-width:90vw;box-sizing:border-box;white-space:normal;width:max-content;text-align:center}
@media(min-aspect-ratio:1/1){.fzp-balance{max-width:44vw}}
.fzp-balance i{display:block;border-radius:4px;height:4px;background:#89ffcd;margin-top:4px;transform-origin:left}
#fzov .fzp-box button.fzp-counter{outline:4px solid #12594c;border-color:#b5ffe6;background:linear-gradient(#dcffef,#67e9be)}
@media(min-aspect-ratio:1/1){
  #fzov .fzp-meter.fzp-tea{width:min(34vw,390px);left:24%}
  #fzov .fzp-balance{left:24%}
}
@media(max-aspect-ratio:1/1){
  #fzov .fzp-meter.fzp-bell{bottom:calc(176px + env(safe-area-inset-bottom))}
}
@media(max-width:650px){
  #fzov .fzp-track-grulla{top:calc(128px + env(safe-area-inset-top))}
  #fzov .fzp-steps.tz{max-width:96vw}
}
.fzp-snip,.fzp-controller{position:absolute;pointer-events:none;z-index:7}
.fzp-snip{height:clamp(52px,7vmin,90px);aspect-ratio:1;border:4px solid #ffdc48;box-shadow:inset 0 0 0 2px #63370f,0 0 0 2px #63370f,0 0 0 5px #fff;border-radius:50%;transform:translate(-50%,-50%)}
.fzp-controller{bottom:calc(env(safe-area-inset-bottom) + 14px);right:calc(env(safe-area-inset-right) + 14px);padding:4px 8px;border:2px solid #ffe6a9;border-radius:20px;background:#172341ef;line-height:0}
.fzp-controller svg{height:clamp(32px,5vmin,48px);width:auto}
.fzp-box{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:0 10px;z-index:6;pointer-events:none}
.fzp-box button{pointer-events:auto;min-width:74px;height:74px;border-radius:20px;border:4px solid #fff;background:linear-gradient(#fff8ec,#ffe2b8);font:800 30px/1 'Baloo 2',system-ui;color:#5a2a12;box-shadow:0 6px 0 #c98a4a,0 10px 18px #0004;touch-action:manipulation}
.fzp-box button:active,.fzp-box button.hit{transform:translateY(4px);box-shadow:0 2px 0 #c98a4a}
.fzp-box button small{display:block;font-size:13px;font-weight:700;margin-top:2px}
.fzp-box.grid{display:grid;grid-template-columns:repeat(3,84px);justify-content:center}
.fzp-box button.ok{background:linear-gradient(#d9ffe0,#8ee39f)}.fzp-box button.bad{background:linear-gradient(#ffe0e0,#ff9a9a)}
.fzp-big{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:6;background:#fffdf7ee;border:4px solid #c8202a;border-radius:22px;padding:8px 22px;text-align:center;font:800 22px/1.15 'Baloo 2',system-ui;color:#5a2a12;box-shadow:0 8px 20px #0003;pointer-events:none}
.fzp-big b{display:block;font-size:54px;color:#c8202a}.fzp-big small{display:block;font-size:15px;color:#8a5a3a}
.fzp-big.kuji:has(.fzp-sellos){padding:4px 14px}
.fzp-big.kuji:has(.fzp-sellos) b{font-size:44px}
.fzp-sellos{display:flex;justify-content:center;gap:4px;margin-top:6px}
.fzp-sellos span{background:#4a3329;border:1px solid #a4713f;font:900 13px/18px system-ui;height:18px;width:16px;border-radius:4px;box-shadow:inset 0 1px 2px #0005;color:#fff3ce}
.fzp-sellos span.turno{background:#fccc56;outline:2px solid #884112;outline-offset:1px}
.fzp-sellos span.acierto{background:#126355;border-color:#054841}
.fzp-sellos span.repaso{background:#92342e;border-color:#642218}
.fzp-fuse{height:8px;border-radius:4px;background:#f1e3cf;margin-top:6px;overflow:hidden;width:150px}.fzp-fuse i{display:block;height:100%;background:linear-gradient(90deg,#ff7a3a,#ffd45a)}
.fzp-box.grid button{min-width:0;width:64px;height:60px;font-size:26px}.fzp-box.grid{grid-template-columns:repeat(3,68px);gap:8px}
.fzp-big{top:10px}
.fzp-steps{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:6;display:flex;gap:6px;pointer-events:none}
.fzp-steps i{font-style:normal;background:#fff;border:3px solid #ccc;border-radius:14px;padding:3px 9px;font:800 15px 'Baloo 2',system-ui;color:#777}
.fzp-steps i.on{border-color:#3d8bff;color:#1d4fa8;transform:scale(1.12)}.fzp-steps i.done{border-color:#3cc47c;color:#1f7a45;background:#e6ffef}
.fzp-meter{position:absolute;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(78vw,420px);height:26px;border-radius:14px;background:#fff;border:4px solid #fff;box-shadow:0 4px 12px #0003;z-index:6;overflow:hidden;pointer-events:none}
@media(min-aspect-ratio:1/1){.fzp-meter:not(.fzp-tea){width:min(34vw,390px);left:24%}}
.fzp-meter i{position:absolute;top:0;bottom:0;background:#8ee39f}.fzp-meter b{position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;border-radius:4px;background:#c8202a}
.fzp-meter.fzp-tea{height:30px;border:3px solid #d8a945;background:#1a0b08;box-shadow:0 0 0 2px #3a1a0e,0 6px 16px #0006}.fzp-meter.fzp-tea em{background:linear-gradient(90deg,#5a1410,#2a120c 30%,#2a120c 70%,#5a1410)}
.fzp-meter.fzp-tea i{background:linear-gradient(#b8c95a,#7f9a2a);box-shadow:inset 0 0 0 2px #e8d48a;border-radius:4px;transition:background .2s}.fzp-meter.fzp-tea.bad i{background:linear-gradient(#ff8a6a,#c8301e)}
.fzp-meter.fzp-tea u{position:absolute;left:50%;top:2px;bottom:2px;width:2px;margin-left:-1px;background:#e8d48a;opacity:.8}
.fzp-meter.fzp-tea b{width:24px;margin-left:-12px;top:1px;bottom:1px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#bfe6ff 45%,#4a9ad8);box-shadow:0 0 6px #bfe6ff}
.fzp-result{display:block;font-size:clamp(19px,5vw,40px);line-height:1.1}
.fzp-tag-cup{display:inline-block;width:16px;height:14px;vertical-align:-2px}
.fzp-meter em{position:absolute;inset:0;background:linear-gradient(90deg,#ffd0d0,#ffe9c9 30%,#ffe9c9 70%,#ffd0d0)}
`; document.head.appendChild(s); }

// fondo de santuario: torii, farolitos de piedra, cerezos y pinos
const shrineBack = (sc, z0 = -7, opt = {}) => { const TH = T(), PT = G.FZ_PARTS;
  for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 18 - rnd(0, 6)); sc.add(h); }
  if (opt.hall !== false) { const hl = PT.hall(6, 3.4); hl.position.set(0, 0, z0 - 4); sc.add(hl); }
  for (let k = 0; k < 6; k++) { const t = k % 3 === 2 ? PT.pine(1.4) : PT.tree(k % 2 === 0, rnd(1.2, 1.6)); t.position.set((k < 3 ? -1 : 1) * (5.5 + (k % 3) * 2.4), 0, z0 + rnd(-1.5, 1.5)); sc.add(t); }
  [-3.6, 3.6].forEach(x => { const l = PT.lanternStone(1.1); l.position.set(x, 0, z0 + 2.5); sc.add(l); });
  const path = mesh(new TH.PlaneGeometry(2.6, 30), Mt(0xcfc6b4, { roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .01, z0 + 10); sc.add(path); };
// ---------- escenario de lujo (fiesta-lujo.js): cielo pintado, cordilleras, Fuji, luz del momento del día ----------
const LU = () => G.FZ_LUJO && G.FZ_LUJO.on ? G.FZ_LUJO : null;
const TREES = { haru: ['sakura', null], natsu: ['sakura', [0x5aa84a, 0x6ab84e, 0x4f9a3e, 0x7ac85a]], aki: ['maple', 'MOMIJI'], kiri: ['maple', 'MOMIJI'], yuki: ['sakura', [0xffffff, 0xf2f6ff, 0xe8eef8, 0xdfe8f4]], yuyake: ['sakura', null], matsuri: ['sakura', null] };
const treesFor = (L, lx) => { const [k, c] = TREES[lx.pre] || TREES.haru; return [k, c === 'MOMIJI' ? L.MOMIJI : c]; };
// santuario: salón detallado, gran torii, linternas de piedra, camino de losas, árboles de la estación y bosque de cedros
const shrineLux = (sc, lx, z0, opt) => { const TH = T(), L = LU(), TP = G.FZ_TEMPLO, [tk, tc] = treesFor(L, lx);
  if (opt.hall !== false) { const hl = TP && TP[opt.temple || 'yasaka'] ? TP[opt.temple || 'yasaka']() : null; if (hl) { hl.position.set(0, 0, z0 - 6.5); hl.scale.setScalar(1.15); sc.add(hl); } }
  if (opt.torii !== false) L.torii(lx, 0, z0 - 1, 2.1, 0);
  L.forest(lx, tk, [[-6, z0 + 1.5, 1.2], [6.2, z0 + .8, 1.25], [-8.5, z0 - 3, 1.35], [8.8, z0 - 3.6, 1.4], [-11, z0 + 3, 1.2], [11.2, z0 + 2.4, 1.25]], { cols: tc });
  L.forest(lx, 'pine', [[-12.5, z0 - 7, 1.5], [12.6, z0 - 8, 1.6]]); L.forest(lx, 'cedar', L.scatter(lx, 30, -1.25, 1.25, 20, 48, 1.5, 2.3));
  [-1, 1].forEach(sd => { L.toro(lx, sd * 3.3, z0 + 2.6, 1.15); L.toro(lx, sd * 3.3, z0 - 2.2, 1.15); });
  const path = mesh(new TH.PlaneGeometry(2.8, 34), L.groundMat('#c4bcaa', { kind: 4 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .012, z0 + 9); path.receiveShadow = true; sc.add(path); };
// cuarto japonés con ventana grande al jardín: tokonoma con pergamino, ikebana, andon, shoji corridos y engawa
const dojoLux = (sc, lx) => { const TH = T(), L = LU(), D = G.FZ_DRESS, wallM = Mt(0xf1e6cc, { roughness: .95 }), wood = Mt(0x5a3a1e, { roughness: .7 }), dark = Mt(0x3a2414, { roughness: .6 }), Z0 = -3.2;
  const tat = mesh(new TH.BoxGeometry(12, .06, 6.4), (D && D.tatami && D.tatami(12, 6.4)) || Mt(0xd9cb8e, { roughness: .95 })); tat.position.set(0, .03, -.1); tat.receiveShadow = true; sc.add(tat);
  // pared con ventana: izquierda, derecha, arriba, abajo
  [[-4.85, 2.5, 2.7, 5], [4.85, 2.5, 2.7, 5], [0, 4.3, 7, 1.4], [0, .22, 7, .44]].forEach(([x, y, w, h]) => sc.add(mesh(new TH.BoxGeometry(w, h, .22), wallM, x, y, Z0)));
  [-3.5, 3.5].forEach(x => sc.add(mesh(new TH.BoxGeometry(.2, 5, .3), wood, x, 2.5, Z0 + .02))); [[3.6, .18], [.44, .16]].forEach(([y, h]) => sc.add(mesh(new TH.BoxGeometry(7.2, h, .3), wood, 0, y, Z0 + .02)));
  [-6.1, 6.1].forEach(x => sc.add(mesh(new TH.BoxGeometry(.22, 5, .3), wood, x, 2.5, Z0 + .03))); sc.add(mesh(new TH.BoxGeometry(12.4, .2, .34), wood, 0, 5, Z0 + .03));
  // ranma (celosía tallada) sobre la ventana
  for (let k = 0; k < 23; k++) sc.add(mesh(new TH.BoxGeometry(.05, .8, .06), dark, -3.3 + k * .3, 4.35, Z0 + .13)); sc.add(mesh(new TH.BoxGeometry(6.8, .05, .06), dark, 0, 4.35, Z0 + .13));
  // shoji corridos a los lados
  const shM = (D && D.shoji && D.shoji(1.6, 3.1)) || Mt(0xfbf6e8, { emissive: 0x302818, emissiveIntensity: .2 }); [-4.3, 4.3].forEach(x => { const p = mesh(new TH.BoxGeometry(1.65, 3.12, .06), shM, x, 2.02, Z0 + .2); sc.add(p); sc.add(mesh(new TH.BoxGeometry(1.75, 3.2, .04), wood, x, 2.02, Z0 + .16)); });
  // tokonoma con pergamino (paisaje en tinta) e ikebana
  const scroll = X().canvasTex(256, 640, (g, W, H) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6efdc'; g.fillRect(18, 60, W - 36, H - 120); const y0 = 60;
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(30,30,40,${.18 + k * .14})`; g.beginPath(); g.moveTo(18, y0 + 300 + k * 60); for (let x = 18; x <= W - 18; x += 8) g.lineTo(x, y0 + 300 + k * 60 - Math.abs(Math.sin(x * .03 + k * 2)) * (90 - k * 14) - Math.sin(x * .11 + k) * 8); g.lineTo(W - 18, H - 60); g.lineTo(18, H - 60); g.fill(); }
    g.fillStyle = '#c8202a'; g.beginPath(); g.arc(W * .7, y0 + 110, 26, 0, 7); g.fill(); g.fillStyle = '#b01818'; g.fillRect(W - 54, H - 130, 22, 22); g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); });
  const sm = new TH.Mesh(new TH.PlaneGeometry(.9, 2.25), new TH.MeshStandardMaterial({ map: scroll, roughness: .9 })); sm.position.set(-4.85, 2.55, Z0 + .13); sc.add(sm);
  sc.add(mesh(new TH.BoxGeometry(2.3, .16, .9), Mt(0x3a2414, { roughness: .35 }), -4.85, .52, Z0 + .55)); const vase = mesh(new TH.CylinderGeometry(.13, .18, .42, 14), Mt(0x2a4a6a, { roughness: .25, metalness: .2 }), -4.3, .81, Z0 + .55); sc.add(vase);
  const X2 = G.FZ_FX2; if (X2) { const B = X2.B(); for (let k = 0; k < 5; k++) { const a = -1.2 + k * .6, e = [-4.3 + Math.sin(a) * .55, 1.1 + Math.cos(a) * .7, Z0 + .55 + rnd(-.15, .15)]; B.seg([-4.3, 1, Z0 + .55], e, .02, 0, 0x4a2f24); for (let j = 0; j < 4; j++) B.add('ico1', e[0] + rnd(-.12, .12), e[1] + rnd(-.1, .1), e[2] + rnd(-.1, .1), .13, .11, .13, pick2([0xffb3cc, 0xffffff, 0xff7aa8])); } sc.add(B.mesh({ cast: false })); }
  // andon (lámpara de papel) encendida
  const an = new TH.Group(); an.add(mesh(new TH.BoxGeometry(.42, .7, .42), Mt(0xfff1d0, { emissive: 0xffb050, emissiveIntensity: .8 }), 0, .55, 0)); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => an.add(mesh(new TH.BoxGeometry(.04, .95, .04), dark, a * .22, .48, b * .22))); an.position.set(4.9, 0, Z0 + .8); sc.add(an); L.glows(lx, [new TH.Vector3(4.9, .55, Z0 + .8)], '#ffb050', 1.4);
  const lamp = new TH.PointLight(0xffb060, 6, 9, 2); lamp.position.set(4.6, 1, Z0 + 1.2); sc.add(lamp);
  // engawa y jardín
  sc.add(mesh(new TH.BoxGeometry(14, .3, 1.6), Mt(0x8a6038, { roughness: .6 }), 0, .15, Z0 - 1)); for (let k = 0; k < 8; k++) sc.add(mesh(new TH.BoxGeometry(14, .01, .02), dark, 0, .305, Z0 - .3 - k * .2));
  const [tk, tc] = treesFor(L, lx); L.forest(lx, tk, [[-2.4, Z0 - 6, 1.25], [3, Z0 - 8.5, 1.3], [-5.5, Z0 - 10, 1.2], [6.2, Z0 - 5, 1.1]], { cols: tc }); L.forest(lx, 'pine', [[.8, Z0 - 4.6, .8], [-6.8, Z0 - 4.5, .9]]);
  L.lake(lx, .5, Z0 - 7, 6, 3.2, { deep: '#1f4a4a', y: .02, refl: .35 }); L.toro(lx, -1.8, Z0 - 4.4, 1); L.forest(lx, 'bush', [[2.4, Z0 - 4.2, 1], [-3.6, Z0 - 6.3, 1.1], [4.4, Z0 - 6.5, .9]], { cols: undefined });
  L.bamboo(lx, L.scatter(lx, 18, -.9, .9, 14, 20, .9, 1.2)); L.forest(lx, 'cedar', L.scatter(lx, 26, -1.2, 1.2, 24, 50, 1.4, 2.1)); };
// En vertical las cinco calles necesitan el mismo margen que los dos
// extremos de la mesa. Corrige solo los encuadres de menor anchura.
const espacio = (st, objetivo) => Math.max(1, Math.min(1.6, objetivo / st.cam.aspect));
const pick2 = (a) => a[Math.floor(Math.random() * a.length)];
const scene = async (S0, sky, ground, back, pre, lo = {}) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 90); const lux = pre && LU(); if (back !== false && !lux) shrineBack(sc, -7, back || {}); st.look(new (T().Vector3)(0, 1.5, 0), 7, 2.5); st.camP.copy(st.camT); const mon = await C.makeMon(S0.pl[0].c, 1.35); sc.add(mon);
  let lx = null; if (lux) { lx = lux.world(st, sc, pre, Object.assign({ c: new (T().Vector3)(0, 0, -4) }, lo)); if (lx) { lx.pre = pre; if (back !== false) shrineLux(sc, lx, -7, back || {}); } }
  return { sc, mon, C, F, TH: T(), st, lx }; };
// botones grandes en pantalla; devuelve {box, btns, off}
const buttons = (labels, onTap, cls = '') => { const box = document.createElement('div'); box.className = 'fzp-box ' + cls;
  const btns = labels.map((l, k) => {
    const b = document.createElement('button'); b.innerHTML = l;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('hit'); onTap(k, b); });
    const up = () => b.classList.remove('hit');
    for (const evt of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) b.addEventListener(evt, up);
    box.appendChild(b);
    return b;
  });
  ov().appendChild(box); return { box, btns, off: () => box.remove() }; };
const div = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; ov().appendChild(d); return d; };
// texto en 3D (cartel)
const label = (txt, w = 2, h = .7, bg = '#fffdf7', fg = '#5a2a12') => { const C = X(), TH = T(); const tex = C.canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(6, 6, W - 12, H - 12, 40) : g.rect(6, 6, W - 12, H - 12); g.fill(); g.lineWidth = 10; g.strokeStyle = '#c8202a'; g.stroke(); g.fillStyle = fg; g.font = `800 ${Math.round(H * .5)}px 'Baloo 2', system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 4); });
  const s = new TH.Sprite(new TH.SpriteMaterial({ map: tex, transparent: true })); s.scale.set(w, h, 1); return s; };
// Mismos umbrales que prizeSpace. El texto explica la puntuación de cada juego.
const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many);
// Cada puesto tiene su propio segundo punto de interés. Coordenadas de la
// escena salvo en los recorridos, donde el origen viaja con el personaje.
const planosPremio = {
  shateki:    { giro: -.25, alto: .19, detalle: [0, 1.7, -1], pose: 'fist' },
  kingyo:     { giro:  .21, alto: .26, detalle: [1.25, .48, 3.05], pose: 'orgullo' },
  takoyaki:   { giro: -.47, alto: .38, detalle: [0, 1.18, .8], pose: 'propio' },
  kakigori:   { giro: -.13, alto: .16, pose: 'orgullo' },
  yabusame:   { giro: -1.32, alto: .13, radio: 2.4, pose: 'fist' },
  suzu:       { giro:  .36, alto: .11, detalle: [0, 3.05, -1], pose: 'propio' },
  temizu:     { giro:  .18, alto: .27, detalle: [0, 1.2, -.4], pose: 'orgullo' },
  mochimaki:  { giro: -.24, alto: .15, detalle: [0, 2.4, -2.4], pose: 'propio' },
  omikuji:    { giro:  .29, alto: .22, detalle: [0, 1.42, -1.6], pose: 'fist' },
  toro:       { giro: -.53, alto: .28, radio: 1.38, pose: 'propio' },
  grulla:     { giro:  .16, alto: .18, detalle: [0, 1.9, -2.9], pose: 'orgullo' },
  bonsai:     { giro:  .23, alto: .17, detalle: [0, 1.8, -.3], pose: 'orgullo' },
  shodo:      { giro: -.19, alto: .34, detalle: [0, .8, 0], pose: 'propio' },
  bandeja:    { giro:  .65, alto: .33, radio: 1.85, pose: 'orgullo' }
};
const planoPremio = (st, id, mon, detalle) => {
  const TH = T(), p = planosPremio[id], u = mon.userData;
  const pie = mon.getWorldPosition(new TH.Vector3()), escala = mon.getWorldScale(new TH.Vector3());
  const h = Math.abs(escala.y) * (u.h || 1.35);
  const radio = Math.max(p.radio || 0, h * .88, (u.w || 0) * Math.max(Math.abs(escala.x),Math.abs(escala.z)) * .65);
  const cuerpo = pie.clone();
  cuerpo.y += h * (u.flyer ? .9 : .57);
  const objeto = detalle || p.detalle;
  const centro = cuerpo.clone(), margen = [[cuerpo,radio]];
  if (objeto) {
    const punto = new TH.Vector3(...objeto);
    centro.lerp(punto, .43);
    margen.push([punto, .83]);
  } else if (id === 'yabusame' || id === 'toro') centro.y -= id === 'toro' ? .34 : .86;
  // Reservar abajo la banda del resultado. En vertical acercar el encuadre
  // solo hasta que quepan ambos sujetos con margen para orejas y colas.
  centro.y -= .18;
  const frente = new TH.Vector3(Math.sin(p.giro),0,Math.cos(p.giro));
  const lado = new TH.Vector3(frente.z,0,-frente.x);
  const tan = Math.tan(st.cam.fov * Math.PI / 360), a = Math.sin(p.alto), b = Math.cos(p.alto);
  let d = 3;
  for (const [pos,r] of margen) {
    const v = pos.clone().sub(centro), z = v.dot(frente);
    const x = (Math.abs(v.dot(lado)) + r) / (.90 * st.cam.aspect);
    const y = Math.abs(v.y*b - z*a) + r;
    d = Math.max(d, z*b + v.y*a + .4*r + Math.max(x,y/.81)/tan);
  }
  const fin = centro.clone().addScaledVector(frente,d*b);
  fin.y += d*a;
  const eje = fin.clone().sub(pie);
  if (mon.parent && mon.parent !== st.s) eje.applyQuaternion(mon.parent.getWorldQuaternion(new TH.Quaternion()).invert());
  const delta = Math.atan2(eje.x,eje.z) - mon.rotation.y - (u.flyer ? .22 : 0);
  // El jinete sigue sentado en la silla, sin girar el tronco a través de la montura.
  const giro = id === 'yabusame' ? 0 : Math.atan2(Math.sin(delta),Math.cos(delta));
  return {fin,centro,giro,d};
};

const cierrePremio = async (st, id, mon, score, msg, ms, {detalle, recoger} = {}) => {
  const s = Math.max(0, Math.min(1,score)), gana = s >= .35;
  if (st.dead) return s;
  st.toma?.cerrar?.();
  const titulo = s >= .7 ? 'Premio mayor' : gana ? 'Premio menor' : 'Sigue practicando';
  const u = mon.userData, escena = st.s, post = st.post, libre = u.noFace;
  const suave = t => { t = Math.max(0, Math.min(1,t)); return t*t*t*(10 + t*(-15 + 6*t)); };
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mover = !quieto && !st.render2 && !st.free && localStorage.kFzCam !== '0' && !window.KCINE?.off?.();
  const panel = div('fzp-cierre' + (s >= .7 ? ' mayor' : ''), '<b></b><small></small>');
  try {
    panel.querySelector('b').textContent = titulo;
    panel.querySelector('small').textContent = msg;
    G.FZ_NET?.msg?.(titulo + ' · ' + msg);
    const pose = planosPremio[id].pose;
    const gesto = pose === 'propio' ? u.festejo?.(0) : pose;
    const reaccion = () => {
      if (gana) u.mood?.('smile', ms/1000);
      if (!quieto) act(mon, gana ? (gesto && u.has?.(gesto) ? gesto : 'cheer') : 'wave', ms / 1000);
    };
    if (!mover) {
      recoger?.(1);
      reaccion();
      await sleep(ms);
      return s;
    }
    const {fin,centro,giro,d} = planoPremio(st,id,mon,detalle);
    const inicio = st.cam.position.clone(), mira = st.camAt.clone(), distancia = Math.max(.1,inicio.distanceTo(mira));
    const yaw = mon.rotation.y, balance = mon.rotation.z;
    st.post = null;
    u.noFace = true;
    let gestoHecho = false;
    await st.tween(ms, (_, t) => {
      if (st.dead || st.s !== escena) return;
      const f = suave(t/.8), r = suave(t/.62);
      const k = f*distancia / (f*distancia + (1-f)*d);
      st.camP.lerpVectors(inicio,fin,k);
      st.camT.copy(st.camP);
      st.camAt.lerpVectors(mira,centro,k);
      mon.rotation.y = yaw + giro*r;
      mon.rotation.z = balance*(1-r);
      recoger?.(r);
      if (t >= .29 && !gestoHecho) { gestoHecho = true; reaccion(); }
    });
    return s;
  } finally {
    panel.remove();
    u.noFace = libre;
    if (mover && !st.dead && st.s === escena && !st.post) st.post = post;
  }
};

// Las metas discretas usan las unidades del juego y los dos cortes reales.
// Una penalización también puede apagar el sello que se acaba de conseguir.
const unidadesPremio = {shateki:8,kingyo:4,takoyaki:10,kakigori:9,suzu:15,mochimaki:17,toro:12,grulla:20};
const metaPremio = (id,score) => {
  if (score >= .7) return 'Premio mayor';
  const n = unidadesPremio[id], meta = score >= .35 ? .7 : .35;
  const avance = n ? Math.round(Math.max(0,score)*n) + '/' + Math.ceil(meta*n) : Math.floor(Math.max(0,score)*100) + '/' + Math.round(meta*100) + '%';
  return avance + (score >= .35 ? ' · Mayor' : ' · Premio');
};

const finish = async (C, premio, mon, score, msg, plano) => {
  if (premio.cierre) {
    if (score >= .35) C.sfx.fan(); else C.sfx.event();
    return premio.cierre(mon,score,msg,1900,plano);
  }
  const s = Math.max(0, Math.min(1, score)), n = s >= .7 ? 3 : s >= .35 ? 2 : s > .05 ? 1 : 0; act(mon, n >= 2 ? 'cheer' : 'wave', 2);
  if (n >= 2) C.sfx.fan(); else C.sfx.event(); await C.banner(`<b class="fzp-result">${n === 3 ? 'Premio mayor' : n === 2 ? 'Premio menor' : 'Sigue practicando'}</b><small>${msg}</small>`, 1900, 'gold'); return s; };

// Los planos fijos se recalculan sólo al cambiar de formato. La zona de juego
// se mide en la fila más cercana a la cámara, incluidos los extremos.
const encuadrePuesto = (st,x,y,z,d,h,ancho,frente) => {
  const foco=new (T().Vector3)(x,y,z);
  let visto;
  const ajustar=()=>{
    if(visto===st.cam.aspect) return;
    visto=st.cam.aspect;
    const minimo=frente+ancho/(2*visto*Math.tan(st.cam.fov*Math.PI/360));
    const k=Math.max(1,minimo/Math.hypot(d,h));
    st.look(foco,d*k/(st.portrait?1.3:1),h*k/(st.portrait?1.25:1));
    st.camP.copy(st.camT);
  };
  ajustar();
  return ajustar;
};

// Un lote de geometría por puesto. Los dibujos se hornean una vez al
// preparar la escena. El modo ligero mantiene todas las señales jugables.
const tallerPremio = (sc,id) => {
  if(!G.FZ_FX2 || localStorage.kFzLook==='0') return;
  const TH=T(), B=G.FZ_FX2.B(), oro=0xffbc47, nogal=0x5c2530, jade=0x176452;
  const cuadro=(x,y,z,w,h,d,c)=>B.add('box',x,y,z,w,h,d,c);
  const foco=(x,y,z,s,c)=>{
    B.add('sph',x,y,z,.54*s,.76*s,.54*s,c);
    for(const signo of [-1,1]) {
      B.add('cyl12',x,y+signo*.34*s,z,.34*s,.11*s,.34*s,nogal);
      B.add('cyl12',x,y+signo*.24*s,z,.45*s,.036*s,.45*s,oro);
    }
    B.add('cyl',x,y-.51*s,z,.07*s,.24*s,.07*s,0xef334a);
  };
  const flores=(x,y,z,s,col)=>{
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3, u=Math.sin(a),v=Math.cos(a);
      B.add('ico',x+s*u*.36,y+.15*s,z+s*v*.36,.48*s,.38*s,.75*s,jade,a,-.4);
      B.add('ico',x+s*u*.25,y+.37*s,z+s*v*.25,.42*s,.42*s,.42*s,col[i%col.length]);
    }
    B.add('hemi',x,y+.42*s,z,.42*s,.46*s,.42*s,oro);
  };
  const panel=(x,y,z,w,h,vertical,draw)=>{
    const map=X().canvasTex(768,384,draw);
    const m=new TH.Mesh(new TH.PlaneGeometry(w,h),Mt(0xffffff,{map,roughness:.86,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.23}));
    m.position.set(x,y,z); if(!vertical)m.rotation.x=-Math.PI/2;
    m.receiveShadow=true; sc.add(m);
  };
  const base=(c,w,h,a,b)=>{
    const gr=c.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,a);gr.addColorStop(.52,b);gr.addColorStop(1,a);
    c.fillStyle=gr;c.fillRect(0,0,w,h);
    c.strokeStyle='#ffd07e';
    for(const margin of [7,15]) { c.lineWidth=margin===7?4:2; c.strokeRect(margin,margin,w-2*margin,h-2*margin); }
  };
  const flor=(c,x,y,r,tinta,n)=>{
    c.save(); c.translate(x,y); c.fillStyle=tinta;
    for(let i=0;i<n;i++){
      c.rotate(Math.PI*2/n);c.beginPath();c.ellipse(0,-r*.55,Math.PI*r*.46/n,r*.43,0,0,Math.PI*2);c.fill();
    }
    c.beginPath();c.arc(0,0,r*.16,0,Math.PI*2);c.fill(); c.restore();
  };
  if(id==='suzu'){
    // Cortina de santuario con emblemas solares y nube escalonada.
    panel(0,2.38,-2.16,6.65,3.54,true,(c,w,h)=>{
      base(c,w,h,'#301936','#922545');
      for(let j=0;j<7;j++){
        c.fillStyle='#160f3770'; c.fillRect(j*w/7,0,7,h);
        flor(c,(j+.5)*w/7,59,32,'#ffde96',12);
      }
      c.lineCap='round';
      for(let i=0;i<5;i++){
        c.lineWidth=12-2*i;c.strokeStyle='#ffcb674f';c.beginPath();
        for(let x=30;x<w-30;x+=4) c.lineTo(x,224+18*Math.cos(x*.033)+i*28);
        c.stroke();
      }
    });
    cuadro(0,4.21,-2.21,6.9,.14,.21,nogal);
    for(const s of [-1,1]){
      cuadro(s*3.2,2,-2.3,.13,4,.13,nogal);
      cuadro(s*2.72,3.75,-1.92,.025,.78,.025,oro);
      foco(s*2.72,2.97,-1.92,1.37,0xff7840);
      for(let j=0;j<3;j++)flores(s*(2.48+j*.4),.02,-1.43+j*.14,.55,[0xff7496,0xffbbb8]);
    }
  } else if(id==='temizu'){
    // Remates de cobre, pilastras y macizos de hortensias.
    cuadro(0,3.2,.77,4.35,.11,.13,0x12586a);
    cuadro(0,3.14,.77,4.18,.026,.13,oro);
    for(let i=-9;i<=9;i++)B.add('cyl',i*.223,3.24,.84,.098,.10,.098,0x388078,0,Math.PI/2);
    for(const s of [-1,1]){
      cuadro(s*1.8,.18,.2,.34,.36,.34,0x4e5067);
      cuadro(s*1.8,.37,.2,.31,.06,.31,oro);
      for(let j=0;j<5;j++)flores(s*(1.9+j*.21),.02,-.52+Math.sin(j)*.38,.66,[0x7d80fb,0xdcabff,0x709bff]);
    }
    panel(0,.019,-.45,5.75,3.18,false,(c,w,h)=>{
      base(c,w,h,'#126073','#2ea9ae');c.strokeStyle='#b9feff83';c.lineWidth=2;
      for(let i=0;i<14;i++){
        c.beginPath();c.ellipse(w/2,h/2,120+i*18,53+i*9,0,0,Math.PI*2);c.stroke();
      }
    });
  } else if(id==='mochimaki'){
    // Cinco calles iluminadas bajo los premios de la torre.
    panel(0,.02,.72,6,3.42,false,(c,w,h)=>{
      base(c,w,h,'#451c41','#b91f45');
      for(let i=0;i<5;i++){
        const px=w*(i+.5)/5;
        c.fillStyle=i%2?'#592449':'#3e2755'; c.fillRect(px-72,20,144,h-40);
        for(let j=0;j<4;j++)flor(c,px,45+36*j,13,'#ffbd6d61',6);
        c.fillStyle='#e74459';c.strokeStyle='#ffd886'; c.lineWidth=6;
        c.beginPath(); c.ellipse(px,246,64,57,0,0,Math.PI*2); c.fill(); c.stroke();
        flor(c,px,246,40,'#ffdaa0',5);
      }
    });
    for(const lado of [-1,1]){
      cuadro(lado*3.13,.14,.7,.18,.28,3.5,nogal);
      cuadro(lado*3.13,.29,.7,.16,.03,3.5,oro);
      for(let i=0;i<3;i++)foco(lado*3.13,.55,-.84+1.56*i,.69,i%2?0xffca51:0xf44b46);
    }
  } else if(id==='omikuji'){
    // Bastidores de tablillas votivas a ambos lados de los nueve cajones.
    for(const lado of [-1,1]){
      const x=lado*2.46;
      cuadro(x,1.56,-2.34,1.35,3,.2,0x8c2935);
      cuadro(x,3.13,-2.34,1.53,.17,.27,nogal);
      cuadro(x,3.24,-2.34,1.55,.055,.27,oro);
      for(let j=0;j<2;j++) {
        const px=x-.32+j*.64;
        for(let k=0;k<4;k++){
          const y=.53+k*.65;
          cuadro(px,y,-2.17,.48,.35,.08,0xffce8a);
          B.add('cone4',px,y+.24,-2.17,.69,.14,.14,0xffce8a,Math.PI/4);
          B.add('sph',px,y,-2.104,.13,.13,.03,j===0?0xc52244:jade);
        }
      }
      foco(x,2.8,-1.94,.97,lado>0?0xff8352:0xffb84f);
    }
    panel(0,.02,-.38,6.4,3.85,false,(c,w,h)=>{
      base(c,w,h,'#362749','#922246');
      for(let j=0;j<8;j++)for(let i=0;i<15;i++)flor(c,41+i*49+(j%2)*14,40+43*j,15,'#fcc99866',5);
    });
  } else if(id==='grulla') {
    // Colgador de las cinco grullas. Cada hilo termina justo en la
    // posición donde posa la grulla tras el vuelo.
    for(const lado of [-1,1]){
      cuadro(lado*2.38,1.38,-2.9,.09,2.77,.09,nogal);
      cuadro(lado*2.38,.13,-2.9,.45,.17,.4,nogal);
      foco(lado*2.38,2.65,-2.9,.56,0xff882f);
    }
    const tonos=[0xf65e77,0x3dabc9,0xffb72b,0x6bb456,0xaf76eb];
    panel(0,.067,.25,4.82,2.85,false,(c,w,h)=>{
      base(c,w,h,'#173659','#167487');
      for(let j=0;j<7;j++)for(let i=0;i<13;i++){
        c.fillStyle=j%2?'#ffffff19':'#10285d55';
        const x=22+i*56,y=19+j*49;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+56,y); c.lineTo(x+28,y+49); c.fill();
      }
      for(let i=0;i<5;i++) flor(c,58+163*i,h-50,26,'#ffeabd',6);
    });
    for(let i=0;i<5;i++){
      const x=(i-2)*.9;
      B.add('sph',x,2.2,-2.9,.16,.16,.16,tonos[i]);
      cuadro(x,2.055,-2.9,.014,.29,.014,oro);
    }
    // Aves plegadas sobre los extremos de la mesa.
    for(let i=0;i<3;i++){
      const x=-1.05+i*.13;
      B.add('box',x,.715,.15+i*.06,.24,.016,.25,tonos[i],i*.31,0,0);
    }
  } else if(id==='bonsai') {
    // Biombo de seda con montañas y sol poniente. La zona de poda
    // permanece clara para que los brotes contrasten con el fondo.
    panel(0,2.12,-2.61,5.75,3.98,true,(c,w,h)=>{
      base(c,w,h,'#f8d080','#ffecbc');
      c.fillStyle='#ed754a'; c.beginPath(); c.arc(588,88,60,0,Math.PI*2); c.fill();
      for(let i=0;i<3;i++){
        c.fillStyle=['#92b9b1','#528c94','#205879'][i]; c.beginPath();
        c.moveTo(20,h-18);
        for(let x=20;x<=w-20;x+=2)c.lineTo(x,204+i*51+25*Math.sin(x*.021+i*2.1)+16*Math.cos(x*.033+i*.7));
        c.lineTo(w-20,h-18); c.fill();
      }
      c.lineCap='round'; c.strokeStyle='#fff9d796'; c.lineWidth=7;
      for(let i=0;i<9;i++){
        const x=48+(i*153)%525,y=59+(i*53)%118;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+42+(i%4)*19,y); c.stroke();
      }
      for(let j=1;j<4;j++) { c.fillStyle='#70552b38'; c.fillRect(j*w/4-2,14,4,h-28); }
      for(let i=0;i<14;i++)flor(c,50+i*51,339+Math.sin(i*2.1)*12,13,'#fff2bf',5);
    });
    for(const lado of [-1,1]) {
      cuadro(lado*2.86,2.12,-2.64,.075,4.05,.085,nogal);
      cuadro(0,2.12+lado*1.98,-2.64,5.85,.075,.085,nogal);
      for(let j=0;j<4;j++) {
        const alto=1.1+.44*((j*7+lado+5)%4), x=lado*(2.99+j*.19);
        B.add('cyl',x,alto/2,-1.47,.15,alto,.15,j%2?0x347351:0x678442);
        for(let k=0;k<3;k++) B.add('cyl',x,.1+k*(alto-.1)/2,-1.47,.17,.037,.17,0xabbe6e);
      }
    }
  } else if(id==='bandeja'){
    // Un sendero de jardín con musgo, piedras de paso y balizas de té.
    for(let i=0;i<30;i++){
      const x=.3*Math.sin(i*.5),z=-i*1.2;
      B.add('cyl12',x,.054,z,.95,.1,.95,0x847465);
      for(const lado of [-1,1]){
        const v=x+lado*(.91+.14*Math.sin(i*2.37));
        B.add('ico',v,.014,z,.91,.27,.68,i%3?0x5e962f:0x95b238);
        for(let j=0;j<3;j++)
          B.add('cone4',v+lado*j*.12,.16,z+.17*Math.sin(j),.13,.37-j*.075,.13,j%2?0x8dbd37:0xbad453,0,j*.24,lado*.42);
        if(i%3===0)flores(v+lado*.42,.015,z,.46,i%2?[0xff8a30,0xf5c52e]:[0xffedaa,0xffaff2]);
        if(i%6===1){
          const px=x+lado*1.82;
          cuadro(px,.42,z,.14,.84,.14,nogal);
          cuadro(px,.92,z,.54,.43,.54,0xffda73);
          cuadro(px,.68,z,.61,.09,.61,oro);
          B.add('cone4',px,1.24,z,.94,.29,.94,0x38625f,Math.PI/4);
        }
      }
    }
  }
  if(B.n)sc.add(B.mesh({cast:false}));
};

// Un dedo puede abrir la puerta de madera directamente. Se proyectan las
// cuatro esquinas de cada cajón al tocar, incluso al girar el dispositivo.
const cajonTocado = (st,cajones,e) => {
  const r=st.r.domElement.getBoundingClientRect();
  const x=(e.clientX-r.left)*2/r.width-1, y=1-(e.clientY-r.top)*2/r.height;
  const p=new (T().Vector3)();
  for(let i=0;i<cajones.length;i++){
    const d=cajones[i];
    d.updateWorldMatrix(true,false);
    let abajo=-1, arriba=1, valido=true;
    for(const v of [-1,1]) {
      p.set(0,.46*v,.04).applyMatrix4(d.matrixWorld).project(st.cam);
      if(v<0) abajo=p.y;
      else arriba=p.y;
    }
    if(y<abajo || y>arriba) continue;
    const h=(y-abajo)/(arriba-abajo);
    for(const lado of [-1,1]){
      p.set(lado*.5,.92*(h-.5),.04).applyMatrix4(d.matrixWorld).project(st.cam);
      if((x-p.x)*lado>0) valido=false;
    }
    if(valido) return i;
  }
  return -1;
};

// Un solo plano acompaña al farol. Coordenadas de mundo para los reflejos
// de la orilla, locales para las ondas y la estela al cambiar de calle.
const estelaDelRio = (sc,TH) => {
  if(localStorage.kFzLook==='0'||localStorage.kFzAgua==='0')return null;
  const u={paso:{value:new TH.Vector3()},giro:{value:0},pulso:{value:0}};
  const mat=new TH.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 p;
      void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;
      gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform vec3 paso;
      uniform float giro,pulso;
      varying vec3 p;
      void main(){
        float t=paso.z;
        vec2 q=p.xz-paso.xy;
        float orilla=smoothstep(2.45,3.85,abs(p.x));
        float luz=sin(p.z*1.63+sin(p.x*3.+t)*.48);
        float agua=sin(p.x*5.+sin(t+p.z*6.2))*.16+cos(p.z*8.+t)*.34;
        float reflejo=orilla*smoothstep(.22,.96,luz+agua);
        float eje=q.x+giro*max(0.,q.y)*.23;
        float v=abs(abs(eje)-.25-.23*q.y-agua*.11);
        float espuma=(1.-smoothstep(.012,.098,v))*smoothstep(-.28,.6,q.y)*(1.-smoothstep(.8,3.9,q.y));
        float borde=abs(length(q)-.42-pulso);
        float onda=(1.-smoothstep(.014,.057,borde))*(1.-smoothstep(.04,1.5,pulso));
        vec3 c=mix(vec3(.015,.39,.61),vec3(1.,.32,.08),reflejo);
        c=mix(c,vec3(.69,1.,.96),espuma);
        c=mix(c,vec3(1.,.77,.25),onda);
        float a=(.14+.15*orilla+.36*reflejo+.58*espuma+.55*onda)*(1.-smoothstep(10.,19.,abs(q.y)));
        gl_FragColor=vec4(c,min(1.,a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const ondas=new TH.Mesh(new TH.PlaneGeometry(7.98,39),mat);
  ondas.rotation.x=-Math.PI/2; ondas.renderOrder=1; sc.add(ondas);
  u.pulso.value=2;
  return {acierto(){u.pulso.value=0;},tick(x,z,t,dt,dx){
    ondas.position.set(0,.057,z); u.paso.value.set(x,z,t);
    u.giro.value+=(dx-u.giro.value)*(1-Math.exp(-7*dt));
    u.pulso.value=Math.min(2,u.pulso.value+dt*2.45);
  }};
};

// La base de apoyo sigue la cabeza de Hakuryū, que se anima sin huesos.
// Conservar la horizontal del mundo para el nivel del té y las salpicaduras.
const apoyoDelTe=(mon,tray)=>{
  const u=mon.userData, dragon=u.flyer && u.pj==='hakuryu';
  if(dragon) {
    u.hold=u.cap=u.pedestal=true;
    u.enCabeza=(origen,lado,alto,frente,escala)=>{
      const p=tray.position.copy(origen);
      p.addScaledVector(alto,.421*escala).addScaledVector(frente,.454*escala);
      mon.localToWorld(p); p.y+=.078;
    };
    u.snap(1/60);
  }
  return angulo=>{
    tray.rotation.z=-angulo;
    if(!dragon) {
      tray.position.copy(mon.position);
      tray.position.x+=.18*angulo;
      tray.position.y+=1.55;
    }
  };
};

// ================= 1) ¡Suzu-Suzu! — el cascabel del santuario sintoísta =================
// La cuerda se balancea sola. Toca cuando la cuerda esté en lo más alto (zona verde) para darle impulso; con 3 impulsos buenos suena la campana.
// Un compás de ida y vuelta. La cuerda toma impulso con el número
// de campanadas, y lo pierde suavemente si se rompe la racha.
const pasoSuzu = (velocidad,campanas,recuperar,dt) => {
  const destino=recuperar ? 2.22 : 2.44+Math.min(4,campanas)*.17;
  return velocidad+(destino-velocidad)*(1-Math.exp(-4*dt));
};
SOLO.suzu = { n: '¡Suzu-Suzu!', e: '🔔', noDress: true, d: 'En los santuarios de Japón se agita una cuerda para hacer sonar el <b>suzu</b>. Pulsa una vez cuando la aguja llegue al <b>verde</b>. La borla se iluminará. Espera al otro extremo para volver a pulsar. ¡Tres aciertos hacen sonar la campana! Tienes 20 segundos.', how: () => 'Pulsa en la zona verde',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffd9a8', '#ffeed6', '#fff8ec'], 0xcfc6b4, { hall: false, torii: false }, 'haru', { fujiTh: .3 });
    const PT = G.FZ_PARTS, hl = PT.hall(6, 3); hl.position.set(0, 0, -5.2); sc.add(hl);
    const SZ = G.FZ_PPROPS.suzu(); sc.add(SZ.g); sc.add(SZ.piv); const piv = SZ.piv, bellG = SZ.bellG, tassel = SZ.tassel; mon.userData.tagY = 1.6; // el marcador no tapa el cascabel // suzu premium (fiesta-premio-props.js)
    tallerPremio(sc,'suzu');
    mon.position.set(2.06,0,.52); mon.rotation.y=-1.98;
    const ajustar=encuadrePuesto(st,.16,2.1,-.38,8.05,1.33,5.75,.9);
    // El anillo sigue la borla real. Se ve el momento de pulsar sin bajar la vista.
    const destello = new TH.Mesh(new TH.RingGeometry(.28,.335,36),
      new TH.MeshBasicMaterial({color:0x72ffbf,transparent:true,opacity:.95,depthWrite:false}));
    destello.position.set(0,-.22,.19); destello.visible=false;
    tassel.add(destello);
    let impulso=.12;
    const echo = new TH.Mesh(new TH.RingGeometry(.96, 1, 48), new TH.MeshBasicMaterial({color: 0xffdf72, transparent: true, depthWrite: false}));
    echo.visible = false;
    sc.add(echo);
    const mt = div('fzp-meter fzp-bell', '<em></em><i></i><b></b><span class="fzp-clappers"><u></u><u></u><u></u></span>'), zone = mt.querySelector('i'), nd = mt.querySelector('b');
    const strikes = mt.querySelectorAll('u');
    let lit = 0;
    // Un toque en el punto de retorno enciende la cuenta de ámbar.
    // El siguiente tropiezo consume la cuenta en vez de restar un toque.
    let amparo=false;
    const ambar = new TH.Mesh(new TH.TorusGeometry(.32,.046,8,24),new TH.MeshBasicMaterial({color:0xffcc54}));
    ambar.visible=false; sc.add(ambar);
    let ph = 0, amp = .12, good = 0, rings = 0, locked = false, ready = false, cool = 0, ring = 0; const tg = F.tags(st, [mon], 'sm fzp-score'); const upd = () => { tg.set(0, `${amparo ? 'Protección' : 'Toques'} ${good}/3 · Campanadas ${rings}`); tg.place(); }; upd();
    const W = () => .2 - Math.min(.06, ((st.edicion==='s:suzu') ? rings%3 : rings) * .012); // zona verde (se achica un poquito)
    const pos = () => (Math.sin(ph) + 1) / 2; // 0..1 izquierda-derecha
    const inZone = () => { const p = pos(); return p > 1 - W() || p < W(); };
    // La franja ámbar coincide con la zona de la cuenta protectora.
    // Tras fallar, un toque adicional en la misma pasada no vuelve a restar.
    const ambarListo = () => Math.abs(Math.cos(ph)) < .36;
    const tramo = 50 * (1 - Math.sqrt(1 - .36 * .36));
    // Dos arcos fijos anticipan el punto donde la borla cambiará de sentido.
    const finalDeCuerda=[-1,1].map(signo=>{
      const aro=new TH.Mesh(new TH.RingGeometry(.30,.35,24,1,.54,Math.PI*1.66),
        new TH.MeshBasicMaterial({color:0x9ffff1,transparent:true,depthWrite:false}));
      aro.rotation.z=signo<0 ? Math.PI : 0; sc.add(aro); return aro;
    });
    let errorLado=0,velocidad=2.44,recuperar=false,seguro=0;
    const tap = () => {
      if (!ready || locked || cool>0 || window.kPause?.paused) return;
      if (!inZone() && errorLado===Math.sign(Math.cos(ph))) return;
      cool=.22;
      if (inZone()) { recuperar=false; locked = true; if (ambarListo()) amparo=true; good++; st.toma?.punto?.(0,'Toque '+good+'/3',3); amp = Math.min(.5, amp + .12); C.tone(440 + good * 110, 0, .1, 'sine', .07); st.burst(tassel.getWorldPosition(new TH.Vector3()), ['#fff', '#8ee39f'], 8, { spd: 2, size: .3 }); act(mon, 'jump', .6);
        if (good >= 3) { good = 0; rings++; ring = 1; st.toma?.punto?.(0,count(rings, 'campanada'),6); C.sfx.fan(); [0, .05, .1].forEach((d, k) => C.tone([523, 784, 1047][k], d, 1.4, 'sine', .08)); st.burst(bellG.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#fff'], 26, { spd: 4 }); act(mon, 'cheer', 1.2); } }
      else if(amparo){errorLado=Math.sign(Math.cos(ph));amparo=false;seguro=.54;C.tone(420,0,.09,'sine',.06);} else { errorLado=Math.sign(Math.cos(ph)); recuperar=true; good = Math.max(0, good - 1); amp = Math.max(.12, amp - .1); C.tone(180, 0, .12, 'sine', .07); } upd(); };
    const off = X().pads(S0.pl, 'tap', tap); const ck = F.clock(20); await C.countdown(); ready = true;
    await F.runLoop(st, (t, dt) => { ajustar(); ck.set(Math.min(20,t)); ready=t<20;
      cool-=dt; seguro=Math.max(0,seguro-dt);
      velocidad=pasoSuzu(velocidad,rings,recuperar,dt);
      ph+=dt*velocidad;
      impulso += (amp-impulso)*(1-Math.exp(-11*dt));
      piv.rotation.z=Math.sin(ph)*impulso; ring = Math.max(0, ring - dt * 1.2); bellG.rotation.z = Math.sin(t * 40) * .15 * ring; bellG.scale.setScalar(1 + ring * .12); SZ.small.children.forEach((b, k) => { b.rotation.z = Math.sin(t * 9 + k * 1.3) * (.05 + ring * .45); }); SZ.shide.forEach((o, k) => { o.rotation.z = Math.sin(t * 1.7 + k) * .06; }); amp = Math.max(.12, amp - dt * .03);
      if (pos() >= .2 && pos() <= .8) locked = false; else errorLado=0;
      const lateral=Math.sign(Math.cos(ph));
      for(let i=0;i<2;i++){
        const signo=i===0?-1:1, punta=signo*impulso;
        const aro=finalDeCuerda[i];
        aro.position.set(piv.position.x+3.55*Math.sin(punta),piv.position.y-3.55*Math.cos(punta),piv.position.z+.21);
        aro.material.opacity=signo===lateral ? .82 : .24;
        aro.visible=!(locked && Math.sign(Math.sin(ph))===signo);
        aro.scale.setScalar(1.10+.44*(1-signo*Math.sin(ph)));
      }
      const countLit = ring > .42 ? 3 : good;
      if (lit !== countLit) {
        lit = countLit;
        strikes.forEach((el, j) => el.classList.toggle('struck', j < lit));
      }
      echo.visible = ring > 0;
      if (echo.visible) {
        bellG.getWorldPosition(echo.position);
        echo.scale.setScalar(.58 + (1 - ring) * 1.6);
        echo.material.opacity = ring * .8;
      }
      ambar.visible=amparo;
      if(amparo) { tassel.getWorldPosition(ambar.position); ambar.quaternion.copy(st.cam.quaternion); }
      const canRing = ready && inZone() && !locked && cool <= 0;
      destello.visible=canRing;
      destello.material.color.setHex(ambarListo()?0xffc641:0x72ffbf);
      destello.scale.setScalar(1+.36*(1-Math.abs(Math.sin(ph))));
      premio((rings * 3 + good) / 15, ring > 0 && locked ? '¡Campanada!' : canRing ? (ambarListo()?'¡Protege!':'¡Sacude!') : seguro>0 ? '¡Protegido!' : locked ? '¡Bien!' : lateral>0 ? 'A la derecha' : 'A la izquierda', canRing);
      const used = '#687292', active = '#8ee39f';
      const left = locked && pos() < .5 ? used : active, right = locked && pos() > .5 ? used : active;
      const w = W(); const reserva='#ffc137'; zone.style.left = '0'; zone.style.width = '100%'; zone.style.background = `linear-gradient(90deg,${left===used?used:reserva} 0 ${tramo}%,${left} ${tramo}% ${w * 100}%,transparent ${w * 100}% ${(1 - w)*100}%,${right} ${(1-w)*100}% ${100-tramo}%,${right===used?used:reserva} ${100-tramo}%)`; nd.style.left = (pos() * 100) + '%';
      mon.rotation.z = Math.sin(ph) * impulso * .25; if (rival && rival.intenta(dt,inZone()?2.2:.4,!inZone())) tap(); return !ready; });
    destello.visible=false; ck.rm(); off(); mt.remove(); tg.rm();
    ambar.visible = echo.visible = false;
    finalDeCuerda.forEach(aro=>{aro.visible=false;});
    const inclinacion = bellG.rotation.z;
    return finish(C, premio, mon, (rings * 3 + good) / 15, `${count(rings, 'campanada')} · ${good}/3 para la siguiente`, {
      recoger:k => {
        piv.rotation.z = Math.sin(ph + k*3.1)*impulso*(1-k);
        bellG.rotation.z = inclinacion*(1-k);
        bellG.scale.setScalar(1+ring*.12*(1-k));
      }
    }); } };

// ================= 2) Cucharón Travieso (temizu) — purificarse en la fuente =================
// El cucharón se mueve solo. Primero se llena (tocar cuando baja al agua), luego se vierte en orden: mano izquierda, mano derecha, boca.
const TZ = [['左', 'Mano izquierda'], ['右', 'Mano derecha'], ['口', 'Boca']];
// La ruta se numera por pasos del ritual. Si se pierde el segundo
// intento volvemos al mismo destino, sin recorrer los cinco que no tocan.
const rutaTemizu=(paso,progreso) => {
  const k=Math.floor(progreso),u=progreso-k;
  return k===paso && u>.28 ? k+.28 : progreso;
};
SOLO.temizu = { n: 'Cucharón Travieso', e: '🥄', noDress: true, d: 'En la fuente <b>temizu</b>, pulsa al llegar al <b>agua</b> y vuelve a pulsar sobre la <b>mano izquierda</b>. Llena otra vez para la <b>derecha</b> y una vez más para la <b>boca</b>. Sigue el aro verde y completa tres rituales. Cada ritual sin fallos suma medio punto.', how: () => 'Llena y vierte cuando veas el aro verde',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#bfe3ff', '#e2f3ff', '#fff8ec'], 0xcfc6b4, { temple: 'katsuoji', torii: false }, 'kiri', { fujiTh: -.32 });
    const roofG = G.FZ_PARTS.roof ? G.FZ_PARTS.roof(4.2, 2.4, 1, 0x2e3a3a) : null; if (roofG) { roofG.position.set(0, 3.2, -.4); sc.add(roofG); } [-1.8, 1.8].forEach(x => [-1.4, .6].forEach(z => { const p = mesh(new TH.CylinderGeometry(.09, .1, 3.2, 8), Mt(0xc8202a)); p.position.set(x, 1.6, z - .4); sc.add(p); }));
    const PP = G.FZ_PPROPS, TZF = PP.temizu(); TZF.g.position.set(0, 0, -.4); sc.add(TZF.g); const water = TZF.water; // chōzubachi de granito con dragón de bronce
    // estaciones: agua (centro abajo) + izquierda, derecha, boca (arriba, a la altura del pecho): medallones de laca con dibujo dorado
    const ST = [{ x: 0, y: .95 }, { x: -1.6, y: 1.7 }, { x: 1.6, y: 1.7 }, { x: 0, y: 2.25 }], MS = (k) => k ? .62 : .5;
    const sp = ST.map((s, k) => { const o = PP.medal(k, MS(k)); o.position.set(s.x, s.y + (k ? .55 : .3), .3); sc.add(o); return o; });
    const focus = new TH.Mesh(new TH.RingGeometry(.55, .63, 40), new TH.MeshBasicMaterial({color: 0xffcd48}));
    sc.add(focus);
    const LD = PP.ladle(), ladle = LD.g, wfill = LD.wfill; ladle.scale.setScalar(1.36); sc.add(ladle);
    // Una columna de gotas enlaza físicamente el borde del cuenco
    // con la medalla. Se reutilizan las mismas cinco en los nueve vertidos.
    const cristal=new TH.MeshBasicMaterial({color:0x73e9ff});
    const perla=new TH.SphereGeometry(.06,8,5);
    const gotas=Array.from({length:5},()=>{const o=new TH.Mesh(perla,cristal);o.visible=false;sc.add(o);return o;});
    const pico=new TH.Vector3(),destino=new TH.Vector3();
    const verter=(lugar,k)=>{
      ladle.localToWorld(pico.set(0,.11,.16));
      destino.copy(sp[lugar].position); destino.z+=.12;
      gotas.forEach((o,i)=>{
        const f=k*1.8-i*.20;
        o.visible=f>0 && f<1;
        if(!o.visible) return;
        o.position.lerpVectors(pico,destino,f);
        o.position.y+=Math.sin(f*Math.PI)*.08;
        o.scale.set(.86,1.3+.45*f,.86);
      });
    };
    tallerPremio(sc,'temizu');
    mon.position.set(-2.4,0,1.0); mon.rotation.y=1.98;
    const ajustar=encuadrePuesto(st,-.38,1.38,-.2,6.65,1.99,5.6,1.08);
    const steps = div('fzp-steps tz', [['水', 'Llenar'], ['左','Izquierda'], ['右','Derecha'], ['口','Boca']].map((t, k) => `<i class="w${k}"><u>${t[0]}</u>${t[1]}</i>`).join('')), sI = [...steps.querySelectorAll('i')];
    let clean = 0, priorMiss = 0, ready = false, want = 0, path = 0, ok = 0, miss = 0, laps = 0, busy = false, done = false; const tg = F.tags(st, [mon], 'sm fzp-score'); st.upd.push(() => tg.place()); // la etiqueta sigue al personaje aunque la cámara se ajuste
    const show = () => { sI.forEach((e, k) => { e.className = 'w' + k + (k === want ? ' on' : (k === 0 || k <= Math.floor(ok % 6 / 2)) ? ' done' : ''); }); sp.forEach((o, k) => o.scale.setScalar(MS(k) * (k === want ? 1.35 : 1))); tg.set(0, `Rituales ${laps}/3 · Pasos ${ok}/18`); tg.place(); }; show();
    // camino del cucharón: recorre las 4 estaciones en un ciclo suave
    // El recorrido sigue el orden que aprende el niño. Hay que rellenar
    // después de cada uso y un fallo devuelve el cucharón a la misma estación.
    const SEQ = [0,1,0,2,0,3], ORD = SEQ; const at = (u) => { const n = ORD.length, f = ((u % n) + n) % n, a = ST[ORD[Math.floor(f)]], b = ST[ORD[(Math.floor(f) + 1) % n]], k = f - Math.floor(f), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return [a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e + Math.sin(k * Math.PI) * .25, (k < .21 || k > .745) ? ORD[k < .5 ? Math.floor(f) : (Math.floor(f) + 1) % n] : -1]; };
    // La siguiente estación ya deja ver su kanji. Tras un fallo el
    // cucharón baja el ritmo cerca del destino hasta que se complete el paso.
    const siguiente = new TH.Mesh(new TH.RingGeometry(.27,.305,24,1,.12,Math.PI*1.4),
      new TH.MeshBasicMaterial({color:0x79e7ff,transparent:true,opacity:.9,side:2}));
    sc.add(siguiente);
    // Una breve espera al llegar a la estación correcta. Si se pasa
    // sin tocar, el cucharón vuelve en un arco corto y sigue ensayando ahí.
    let repetir=false, volver=false, repetido=-1;
    let sirviendo=false, retorno=0;
    const near = () => at(path)[2];
    // El segundo toque al llenar no debe penalizar el mismo instante de paso.
    let taken = -1;
    const tap = async () => {
      if (!ready || busy || done || taken === Math.round(path) || window.kPause?.paused) return;
      const s = near(); busy = true;
      if (s === want) {
        volver=false; repetir=false; taken=Math.round(path); ok++; C.sfx.hit();
        if(want===0){
          wfill.visible=true; C.tone(300,0,.3,'sine',.06,600);
        } else {
          sirviendo=true;
          C.tone(700,0,.4,'sine',.05,300);
          await st.tween(230,k=>{ ladle.rotation.x=k*1.1; });
          wfill.visible=false;
          await st.tween(290,(k,t)=>{verter(want,t);});
          st.burst(sp[want].position.clone(),['#9fd8ff','#fff'],11,{spd:1.7,size:.22});
          await st.tween(170,k=>{ladle.rotation.x=1.1*(1-k);});
          sirviendo=false; retorno=1;
          st.toma?.punto?.(0,'Paso '+ok+'/18',4);
          act(mon,'wave',.8);
        }
        const seqPos = ok % 6; want = SEQ[seqPos]; if (seqPos === 0) { laps++;
          const perfect = miss === priorMiss;
          if (perfect) clean++;
          st.toma?.punto?.(0,perfect?'Ritual perfecto':'Ritual '+laps+'/3',6);
          if(laps===3)st.toma?.cerrar?.(290);
          priorMiss = miss;
          sI.forEach(e => { e.classList.remove('on'); e.classList.add('done'); });
          C.sfx.coin(3); act(mon, 'cheer', 1.2);
          await C.banner(`Ritual ${laps} completo${perfect ? ' · Sin fallos +0,5' : ''}`, 800); } }
      else { repetir=true; miss++; C.tone(170, 0, .15, 'sine', .08); st.burst(ladle.position.clone(), ['#9fd8ff'], 8, { spd: 1.5, size: .25 }); tg.set(0, 'Paso incorrecto'); tg.place();
        // La penalización se pausa con la partida igual que la animación al acertar.
        await st.tween(350,()=>{}); }
      show(); busy = false; if (laps >= 3) done = true; };
    const avanzar = dt => {
      const paso=dt * spd * ((st.edicion==='s:temizu') ? (laps===1 ? 1.32 : 1) : 1 + laps * .15);
      if (volver) {
        const u=path-paso;
        if(u<=Math.round(path)) volver=false;
        return u;
      }
      const anterior=near();
      const u=path + paso * (anterior===want ? (repetir ? .57 : .82) : 1);
      if(anterior===want && at(u)[2]!==want && repetido!==ok && taken!==Math.round(path)){
        volver=true; repetido=ok;
      }
      return u;
    };
    const off = X().pads(S0.pl, 'tap', tap); const ck = F.clock(45); await C.countdown(); ready = true; const spd = .72;
    await F.runLoop(st, (t, dt) => { ajustar(); ck.set(Math.min(45,t)); if (t >= 45) ready = false; if (!busy) path = avanzar(dt);
      if(!busy && path>ok+.28) {
        path=rutaTemizu(ok,path);
        volver=true; repetir=true;
      }
      const [x,y]=at(path);
      if(!busy) {
        retorno=Math.max(0,retorno-5*dt);
        ladle.position.set(x+.10+retorno*.08,y+.12+retorno*.84,.62+retorno*.03);
      }
      if(sirviendo){
        // Al servir, el cuerpo de la cuchara queda sobre el destino y
        // el mango se acorta en perspectiva al alejarse a la derecha.
        const a=1-Math.exp(-18*dt);
        ladle.position.lerp(destino.set(ST[want].x+.18,ST[want].y+.96,.65),a);
      }
      ladle.rotation.y=Math.max(0,x)*.68; TZF.tick(t); sp.forEach((o, k) => { o.position.y = ST[k].y + (k ? .55 : .3) + Math.sin(t * 3 + k) * .05; o.rotation.y = Math.sin(t * 1.4 + k) * .25; });
      const atGoal = !done && ready && !busy && taken !== Math.round(path) && near() === want;
      focus.visible = !busy && !done;
      siguiente.visible=focus.visible && ok<17;
      siguiente.position.copy(sp[SEQ[(ok+1)%6]].position); siguiente.position.z+=.09;
      siguiente.rotation.z=t*.95;
      focus.position.copy(sp[want].position); focus.position.z+=.09;
      focus.scale.setScalar(sp[want].scale.x * (atGoal ? 1 : 1.12 + .06 * Math.sin(t * 5)));
      focus.material.color.setHex(atGoal ? 0x58ffb8 : 0xffcd48);
      premio((ok + (clean - miss) * .5) / 18, atGoal ? (want ? '¡Vierte!' : '¡Llena!') : busy ? 'Un momento' : want ? TZ[want - 1][1] : 'Al agua', atGoal);
      // El rival ensaya el mismo paso y puede precipitarse o dejarlo pasar.
      if (rival && !busy && near() >= 0 && rival.intenta(dt,atGoal?2.15*rival.ritmo:.28,!atGoal)) tap(); return done || (!ready && !busy); });
    ck.rm(); off(); steps.remove(); tg.rm();
    focus.visible = ladle.visible = false;
    gotas.forEach(o=>{o.visible=false;});
    sp.forEach(o => { o.visible = false; });
    const sc0 = (ok + (clean - miss) * .5) / 18;
    siguiente.visible=false; return finish(C, premio, mon, sc0, `${ok}/18 pasos · ${count(clean, 'ritual', 'rituales')} sin fallos · ${count(miss, 'error', 'errores')}`); } };

// Una pulsación mueve un carril. El siguiente destino debe quedar a
// distancia razonable del anterior, también al subir la velocidad.
const pasoDeCinco = (previo, alcance, enVuelo) => {
  const candidatos = [];
  for (let i = 0; i < 5; i++) {
    if (i !== previo && Math.abs(i - previo) <= alcance) candidatos.push(i);
  }
  if (enVuelo) {
    const libres = candidatos.filter(i => !enVuelo.some(p => p.tl === i));
    if (libres.length) return libres[ri(libres.length)];
  }
  return candidatos[ri(candidatos.length)];
};
// ================= 3) ¡Lluvia de Mochis! — mochimaki =================
// Costumbre real: en fiestas de templos e inauguraciones, desde una torre lanzan mochis a la gente. Caen donde marca el círculo: muévete para atraparlos.
const sorteoMochi=(t,azar=Math.random)=>{
  const lote=Array(5).fill('smoke');
  // Nunca dos peligros consecutivos entre tandas. La primera tanda es de práctica.
  if(t>=4) lote[1+Math.floor(3*azar())]='spark';
  const monedas=[0,1,2,3,4].filter(i=>lote[i]==='smoke');
  lote[monedas[Math.floor(monedas.length*azar())]]='gold';
  return lote;
};
const aposentoMochi=(actual,primero,siguiente)=>{
  if(primero.kind!=='spark') return primero.tl;
  if(actual!==primero.tl) return actual;
  return actual+(actual===0 || (actual<4 && (siguiente?.tl??2)>actual) ? 1 : -1);
};
SOLO.mochimaki = { n: '¡Lluvia de Mochis!', e: '🍡', noDress: true, d: 'En el <b>mochimaki</b> se lanzan pastelitos de arroz desde una torre. Mueve el <b>aro blanco</b> hasta la flor donde caerá el mochi. Cada moneda dorada vale dos puntos. Si ves una <b>cruz roja</b>, ¡apártate! Las espinas te aturden y te quitan un punto. Tienes 25 segundos.', how: () => '◀ ▶ para cambiar de flor',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffcf9a', '#ffe7c8', '#fff6ea'], 0xcfc6b4, { hall: false, torii: false }, 'natsu', { fujiTh: .34 });
    const PP = G.FZ_PPROPS, YG = PP.yagura(); YG.g.position.set(0, 0, -2.4); sc.add(YG.g); /* torre (yagura) de madera con Tanuki que lanza */
    const LX = [-2.4, -1.2, 0, 1.2, 2.4]; let lane = 2, x = 0, pts = 0, caught = 0, gold = 0, lost = 0, stun = 0; mon.position.set(0, 0, 1.2); mon.rotation.y = Math.PI;
    tallerPremio(sc,'mochimaki');
    const ajustar=encuadrePuesto(st,0,1.44,.05,8.79,3.2,6.37,1);
    // El indicador sigue la calle elegida y el aro que encoge señala la caída.
    const cursor=new TH.Mesh(new TH.RingGeometry(.49,.54,32),new TH.MeshBasicMaterial({color:0xffffff}));
    cursor.position.set(LX[lane],.055,1.2);
    cursor.rotation.x=-Math.PI/2; sc.add(cursor);
    const puffs = [];
    // El sello se enciende sobre la próxima caída aunque el personaje
    // oculte el aro del suelo. El rastro sigue el arco del lanzamiento.
    const cuentas=Array.from({length:6},(_,i)=>{
      const cuenta=new TH.Mesh(new TH.SphereGeometry(.045+.009*i,8,5),
        new TH.MeshBasicMaterial({color:0xfff5be,transparent:true,depthWrite:false}));
      cuenta.visible=false; sc.add(cuenta); return cuenta;
    });
    // El círculo de destino permanece fijo. Un segundo aro llega a él al mismo tiempo que el premio.
    const arrival = new TH.Mesh(new TH.RingGeometry(.56,.61,36), new TH.MeshBasicMaterial({color: 0xfff2b8}));
    arrival.rotation.x = -Math.PI / 2; arrival.visible = false;
    sc.add(arrival);
    // Reciclar los premios y sus marcas. Al acabar siguen en la escena
    // (ocultos) para que el Stage libere también los materiales del último uso.
    const reserva={gold:[],spark:[],rosa:[],blanco:[]};
    const retirar=p=>{p.o.visible=p.sh.visible=false; reserva[p.tipo].push(p);};
    // En cada tanda hay una moneda garantizada. Después de una castaña
    // siempre hay una captura posible, con espacio para recuperarse.
    let thr=0, loteria=[];
    const spawn=t=>{
      if(!loteria.length) loteria=sorteoMochi(t);
      const kind=loteria.pop();
      // Dos vuelos de distinta duración podían dejar menos de 200 ms
      // para pasar de un extremo al otro o superponer premio y peligro.
      const antes=puffs[puffs.length-1], resto=antes ? antes.dur-antes.t : 0;
      const dur=Math.max(resto+(antes?.kind==='spark'?1.17:.46),rnd(1.9,2.3)-Math.min(.5,t*.015));
      if(t+dur>25) return;
      const tl=pasoDeCinco(antes ? antes.tl : 2, dur-resto<.69 ? 1 : 2, puffs);
      const tipo=kind==='smoke'?(Math.random()<.4?'rosa':'blanco'):kind;
      let p=reserva[tipo].pop();
      if(!p){
        const o=new TH.Group();
        o.add(kind==='gold'?PP.koban():kind==='spark'?PP.iga():PP.mochi(tipo==='rosa'));
        const color=kind==='gold'?0xffce34:kind==='spark'?0xff344a:0x46d5ff;
        const sh=new TH.Mesh(new TH.RingGeometry(.30,.44,28),new TH.MeshBasicMaterial({color,transparent:true,opacity:.8}));
        sh.rotation.x=-Math.PI/2;
        if(kind==='spark'){
          for(const lado of [-1,1]) {
            const cruz=new TH.Mesh(new TH.BoxGeometry(.52,.095,.01),sh.material);
            cruz.rotation.z=lado*Math.PI/4; sh.add(cruz);
          }
        }
        sc.add(o,sh); p={tipo,kind,o,sh};
      }
      p.done=false; p.o.visible=p.sh.visible=true;
      p.t=0; p.dur=dur; p.tl=tl;
      p.o.position.set(.5,2.9,-2.4); p.o.rotation.set(0,0,0);
      p.sh.position.set(LX[tl],.035,1.2); puffs.push(p); thr=1;
    };
    const tg = F.tags(st, [mon], 'sm fzp-score'); tg.set(0, '0 puntos'); tg.place();
    let ready = false;
    let salida=null;
    const move = (s) => { if (!ready || window.kPause?.paused) return;
      if(stun>0){ if(stun<=.20) salida=s; return; }
      lane = Math.max(0, Math.min(4, lane + (s ? 1 : -1))); C.tone(600 + s * 120, 0, .04, 'sine', .04); };
    const off = Z().pads2(S0.pl, (i, s) => move(s)); const ck = F.clock(25); await C.countdown(); ready = true; let nx = 0;
    await F.runLoop(st, (t, dt) => { ajustar(); ck.set(Math.min(t,25)); stun -= dt; nx -= dt;
      if(stun<=0 && salida!==null){ move(salida); salida=null; }
      const inicio=x;
      cursor.position.set(LX[lane],.055,1.2);
      // Que el reloj nunca suprima una captura que venía en vuelo.
      if (nx <= 0 && t <= 25-(2.3-Math.min(.5,t*.015))) { spawn(t); nx = (st.edicion==='s:mochimaki') && t>13 ? .68 : rnd(.85, 1.25) - Math.min(.35, t * .012); }
      x += (LX[lane] - x) * (1 - Math.exp(-13 * dt)); mon.position.x = x; YG.tick(t); thr = Math.max(0, thr - dt * 3); if (YG.tan) { YG.tan.position.y = 2.42 + Math.sin(thr * Math.PI) * .14; YG.tan.rotation.z = -Math.sin(thr * Math.PI) * .25; } mon.rotation.z = stun > 0 ? Math.sin(t * 30) * .15 : (LX[lane] - x) * -.12;
      for (const p of puffs) { if (p.done) continue; p.t += dt; const k = Math.min(1, p.t / p.dur); p.o.position.set(.5 + (LX[p.tl] - .5) * k, 2.9 + Math.sin(k * Math.PI) * 2.2 - k * 1.6, -2.4 + 3.6 * k); p.o.rotation.y += dt * 3; p.o.rotation.x += dt * 2; p.sh.material.opacity = .50 + k * .50;
        if (k >= 1) { p.done=true;
          // La cesta se comprueba justo al aterrizar, incluso a 30 Hz.
          const instante = Math.max(0,dt-(p.t-p.dur));
          const cesta = LX[lane] + (inicio-LX[lane])*Math.exp(-13*instante);
          const hit = Math.abs(cesta - LX[p.tl]) < .6;
          if (hit && p.kind === 'spark') { st.toma?.punto?.(0,'¡Espinas!',2); stun = .9; if (pts > 0) lost++; pts = Math.max(0, pts - 1); C.tone(140, 0, .25, 'sine', .1); act(mon, 'fall', 1); st.burst(p.o.position.clone(), ['#a0703a', '#fff'], 14, { spd: 3 }); }
          else if (hit) { const g = p.kind === 'gold' ? 2 : 1; caught++; if (g === 2) gold++; pts += g; st.toma?.punto?.(0,g===2?'Moneda +2':'Mochi +1',3+g); C.sfx.coin(g); st.burst(p.o.position.clone(), p.kind === 'gold' ? ['#ffd45a', '#fff'] : ['#fff', '#ffc0d0'], 16, { spd: 2.5 }); if (p.kind === 'gold') act(mon, 'cheer', .8); }
          retirar(p); tg.set(0, count(caught, 'captura') + ' · ' + count(pts, 'punto')); tg.place(); } }
      for (let k = puffs.length - 1; k >= 0; k--) if (puffs[k].done) puffs.splice(k, 1);
      const first = puffs.reduce((a, b) => !a || b.dur - b.t < a.dur - a.t ? b : a, null);
      arrival.visible = !!first;
      if (first) {
        const secs = first.dur - first.t;
        arrival.position.set(LX[first.tl], .05, 1.2);
        arrival.scale.setScalar(.75 + Math.min(1, secs) * .47);
        arrival.material.color.setHex(first.kind === 'spark' ? 0xff426c : first.kind === 'gold' ? 0xffe255 : 0xbdffff);
      }
      cuentas.forEach((c,i)=>{
        if(!first){c.visible=false;return;}
        const k=(first.t-(6-i)*.052)/first.dur;
        c.visible=k>0;
        if(!c.visible) return;
        c.position.set(.5+(LX[first.tl]-.5)*k,2.9+Math.sin(k*Math.PI)*2.2-k*1.6,-2.4+3.6*k);
        c.material.color.copy(arrival.material.color); c.material.opacity=.23+.095*i;
      });
      const danger = first && first.kind === 'spark';
      const pasos = first ? Math.abs(lane - first.tl) : 0;
      const hacia = pasos ? (lane < first.tl ? 'Derecha' : 'Izquierda') + (pasos > 1 ? ' ×' + pasos : '') : '';
      premio(pts / 17, stun > 0 ? (salida!==null?(salida?'Sal a la derecha':'Sal a la izquierda'):stun<=.20?'¡Muévete!':'Recupérate') : !first ? (t>22 ? '¡Fin!' : 'Atención') : danger ? (lane === first.tl ? '¡Esquiva!' : 'Espinas') : hacia || (first.kind === 'gold' ? 'Moneda +2' : 'Mochi +1'), !!first && Math.abs(x - LX[first.tl]) < .6 && !danger && stun <= 0);
      tg.place();
      if(rival && first && rival.intenta(dt,2.7)){
        const objetivo=aposentoMochi(lane,first,puffs[1]);
        const destino=Math.random()<rival.acierto(.86) ? objetivo : lane+ri(3)-1;
        if(destino!==lane) move(destino>lane?1:0);
      }
      return t > 25; });
    cuentas.forEach(o=>{o.visible=false;});
    ready=false; ck.rm(); off(); cursor.visible=arrival.visible=false; puffs.forEach(retirar); tg.rm(); return finish(C, premio, mon, pts / 17, `${count(caught - gold, 'mochi')} · ${count(gold, 'moneda doble', 'monedas dobles')}${lost ? ' · −' + lost : ''} · ${count(pts, 'punto')}`); } };

// ================= 4) Omikuji Relámpago — el número de la suerte =================
// Se agita la caja y sale un palito con un número en kanji. Busca el cajón con ese número antes de que se acabe el tiempo. ¡Y aprendes los números en japonés!
const KN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'], KR = ['ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyū'];
const FORT = [['大吉', 'Daikichi: ¡gran suerte!'], ['中吉', 'Chūkichi: buena suerte'], ['小吉', 'Shōkichi: un poquito de suerte'], ['末吉', 'Suekichi: la suerte llegará después']];
SOLO.omikuji = { n: 'Omikuji Relámpago', e: '🎋', noDress: true, d: 'El palito de la fortuna indica qué cajón abrir. Busca el <b>mismo kanji</b> y pulsa el cajón de madera o su botón en el panel inferior. Hazlo antes de que se apague la mecha. Son 8 rondas y al principio verás una pista.', how: () => 'Elige el cajón con el mismo kanji',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffe0e6', '#fff0f2', '#fffaf4'], 0xcfc6b4, { temple: 'sensoji' }, 'yuki', { floorCol: '#eef1f6', groundCol: '#f2f4f8', fujiTh: -.3 });
    const PP = G.FZ_PPROPS, OM = PP.omikuji(KN), cab = OM.g, drawers = OM.drawers; cab.position.set(0, 0, -1.6); sc.add(cab); // mueble de cajones de madera con latón
    const KB = PP.kujiBox(), boxG = KB.g, stick = KB.stick; boxG.position.set(2.5, 0, -.6); boxG.scale.setScalar(.75); sc.add(boxG);
    tallerPremio(sc,'omikuji');
    mon.position.set(-2.44,0,-.2); mon.rotation.y=1.74;
    const ajustar=encuadrePuesto(st,0,1.18,-.6,7.88,1.57,6.54,.56);
    const big = div('fzp-big kuji', ''); big.style.display = 'none'; let cur = -1, open = false, got = 0, wrong = 0, picked = null, rounds = 8, tLeft = 0;
    const review = new Set();
    // Una tablilla por ronda. Un hueco conserva el signo a repasar.
    const sellos = document.createElement('div');
    sellos.className='fzp-sellos';
    const casillas = Array.from({length:rounds},()=>{
      const el=document.createElement('span'); sellos.appendChild(el); return el;
    });
    // La misma pista para quien mira los cajones de madera o la botonera.
    const filaLuz = new TH.Group();
    const oro=new TH.MeshBasicMaterial({color:0xffd671});
    const borde=new TH.BoxGeometry(3,.045,.03);
    for (const lado of [-1,1]) filaLuz.add(mesh(borde,oro,0,lado*.43,.08));
    filaLuz.visible=false;
    cab.add(filaLuz);
    // Alternar retos nuevos y repasos. Volver al fallo más antiguo tras otro reto.
    const order = Array.from({ length: 9 }, (_, i) => i);
    const nums = buttons(KN.map((k, i) => `${k}<small>${i + 1}</small>`), (k, b) => { if (!open || picked != null) return; picked = k; }, 'grid kuji');
    const tg = F.tags(st, [mon], 'sm fzp-score kuji'); tg.set(0, `Aciertos 0/${rounds}`); tg.place(); await C.countdown();
    // Mismo cerrojo para el tablero táctil, la cuadrícula y el mando.
    const directo=e=>{
      if(!open || picked!=null || bot(S0) || e.target.closest?.('button,.fzp-box') || !ov()?.contains(e.target)) return;
      const i=cajonTocado(st,drawers,e);
      if(i>=0) { picked=i; e.preventDefault(); }
    };
    addEventListener('pointerdown',directo,true);
    try {
    let rescate=true;
    for (let r = 0; r < rounds; r++) { // agitar la caja
      nums.btns.forEach(b=>b.className='');
      let sonido=-1;
      await st.tween(510,(_,t)=>{
        const onda=Math.sin(t*Math.PI);
        boxG.rotation.z=Math.sin(6*Math.PI*t)*onda*.3;
        boxG.position.y=onda*.12;
        const golpe=Math.floor(t*5);
        if(sonido!==golpe && golpe<5){sonido=golpe; C.tone(330+golpe*38,0,.046,'sine',.032);}
      });
      premio((got - .25 * Math.max(0, wrong - 2)) / 7, 'Ronda ' + (r + 1) + '/' + rounds);
      // Alternar números nuevos y repaso evita el bucle de dos errores.
      const retry = r%2 ? [...review].find(i => i !== cur) : undefined;
      cur = retry == null ? order.splice(ri(order.length), 1)[0] : retry;
      await st.tween(250, e => stick.position.y = 1.3 + e * .75); C.sfx.hit();
      const hint = r < 3 || review.has(cur); // primeras 3 rondas muestran el número normal
      big.style.display = ''; big.innerHTML = `<b>${KN[cur]}</b>${KR[cur]}${hint ? `<small>(es el ${cur + 1})</small>` : ''}<div class="fzp-fuse"><i></i></div>`; const fuse = big.querySelector('.fzp-fuse i'); if (K.speak) try { K.speak(KR[cur], 'ja'); } catch (e) { }
      big.appendChild(sellos); casillas[r].className='turno';
      // los números pequeños de los botones se ocultan después de las primeras rondas
      nums.btns.forEach((b, i) => b.querySelector('small').style.visibility = r < 5 || (i === cur && hint) ? 'visible' : 'hidden');
      picked = null; open = true; const lim = r < 3 || ((st.edicion==='s:omikuji') && r>=5) ? 6 : 5;
      let think = bot(S0) ? rnd(1.5, lim-.12) : Infinity;
      // La pista revela tres opciones de la cuadrícula, nunca la respuesta.
      let pista=false;
      const fila=Math.floor(cur/3)*3;
      const pistaFila=on=>{
        filaLuz.position.copy(drawers[fila+1].position);
        filaLuz.visible=on;
        for(let i=fila;i<fila+3;i++){
          nums.btns[i].style.boxShadow=on?'inset 0 0 0 3px #ffc84d,0 0 10px #ffd46c':'';
          if(on) nums.btns[i].querySelector('small').style.visibility='visible';
        }
      };
      await F.runLoop(st, (t) => { ajustar(); if (t >= think && t <= lim && picked == null) picked = Math.random() < rival.acierto(.71) ? cur : ri(9); tLeft = lim - t;
        if(rescate && tLeft>=1 && picked!=null && picked!==cur){
          rescate=false;
          nums.btns[picked].className='bad'; picked=null;
          pista=true; pistaFila(true);
          think=bot(S0)? t+.85 : Infinity;
          C.tone(360,0,.09,'sine',.06);
          premio((got-.25*Math.max(0,wrong-2))/7,'¡Otra vez! Mira la fila');
        }
        if(tLeft<=1.55 && !pista){ pista=true; pistaFila(true); }
        fuse.style.width = Math.max(0, tLeft / lim * 100) + '%'; big.style.borderColor = tLeft < 1.5 ? '#ff3b3b' : '#c8202a'; return picked != null || t > lim; }); open = false;
      if(pista) pistaFila(false);
      casillas[r].textContent=KN[cur];
      casillas[r].className=picked===cur?'acierto':'repaso';
      mon.userData.mood?.(picked===cur?'smile':'wow',.76);
      if(r===rounds-1){
        st.toma?.punto?.(0,picked===cur?'¡Coincide!':'Era el '+(cur+1),5);
        st.toma?.cerrar?.(430);
      }
      if (picked === cur) { review.delete(cur); got++; nums.btns[cur].className = 'ok'; C.sfx.coin(2); act(mon, 'jump', .7); const d = drawers[cur], z0 = d.position.z; st.burst(d.getWorldPosition(new TH.Vector3()), ['#ffd45a', '#fff'], 12, { spd: 2.5 }); await st.tween(200, e => d.position.z = z0 + e * .4); await st.tween(200, e => d.position.z = z0 + .4 - e * .4); }
      else {
        review.delete(cur); review.add(cur);
        wrong++; st.grada?.dar(0,'susto');
        if (picked != null) nums.btns[picked].className = 'bad';
        nums.btns[cur].className = 'ok';
        nums.btns[cur].querySelector('small').style.visibility = 'visible';
        C.sfx.lose();
        big.innerHTML = '<b>' + KN[cur] + '</b>' + KR[cur] + ' · ' + (cur + 1);
        big.appendChild(sellos);
        const drawer = drawers[cur], z = drawer.position.z;
        await st.tween(800, k => drawer.position.z = z + Math.sin(k * Math.PI) * .32);
      }
      premio((got - .25 * Math.max(0, wrong - 2)) / 7, picked === cur ? '¡Acierto!' : 'Era el ' + (cur + 1), picked === cur);
      tg.set(0, `Aciertos ${got}/${rounds}`); tg.place(); stick.position.y = 1.3; big.style.display = 'none'; await sleep(300); }
    } finally {
      open=false; removeEventListener('pointerdown',directo,true); nums.off(); big.remove(); tg.rm();
    }
    const s = got / rounds, f = FORT[s >= .85 ? 0 : s >= .6 ? 1 : s >= .35 ? 2 : 3];
    const paper = div('fzp-big kuji', `<b>${f[0]}</b>${f[1]}`); paper.appendChild(sellos); await sleep(1600); paper.remove();
    return finish(C, premio, mon, (got - .25 * Math.max(0, wrong - 2)) / 7, `¡Encontraste ${got} de ${rounds} cajones!`); } };

// ================= 5) Farolito Río Abajo — tōrō nagashi =================
// Guía tu farolito de papel por el río: pasa por los toriis flotantes y esquiva las rocas.
// Cuando entre las rocas y la siguiente puerta hay dos cambios de carril,
// cortar la corriente de forma gradual y devolverla al atravesar el arco.
const ritmoRio=(objetos,z)=>{
  const proxima=objetos.find(o=>!o.done && o.kind==='torii');
  if(!proxima || proxima.giro<2) return 1;
  const u=Math.max(0,Math.min(1,(z-proxima.z)/10));
  return 1-.31*Math.sin(Math.PI*u)**2;
};
SOLO.toro = { n: 'Farolito Río Abajo', e: '🏮', noDress: true, d: 'Guía tu <b>farol de papel</b> río abajo. Cada arco rojo vale un punto. Las ondas doradas señalan el arco y las turquesa, el paso entre las rocas. Si lees <b>Derecha ×2</b>, pulsa dos veces a la derecha.', how: () => '◀ ▶ para cambiar de carril',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#2a2a5a', '#5a4a8a', '#ffb38a'], 0x3f6b3a, false, 'matsuri', { c: new (T().Vector3)(0, 0, -60), follow: true, fogN: 30, fogF: 160, area: [14, 7, 30] }); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null;
    sc.fog && (sc.fog.near = 25, sc.fog.far = 70); const river = mesh(new TH.PlaneGeometry(8, 300), Mt(0x3a7ad0, { roughness: .15, metalness: .1 })); river.rotation.x = -Math.PI / 2; river.position.set(0, .02, -140); sc.add(river);
    if (lx) { const L = LU(), sak = [], pin = [], lan = []; river.material = L.waterMat(lx, { deep: '#0a1430' }); river.position.y = .03;
      for (let z = 4; z > -290; z -= 4.2) [-1, 1].forEach(s2 => { (Math.random() < .45 ? pin : sak).push([s2 * rnd(5.2, 7.5), z + rnd(-1.5, 1.5), rnd(.9, 1.25)]); if (Math.random() < .4) lan.push(new TH.Vector3(s2 * 4.5, 0, z)); });
      L.forest(lx, 'sakura', sak); L.forest(lx, 'pine', pin); lan.forEach(v => L.toro(lx, v.x, v.z, .9)); L.glows(lx, lan.map(v => v.clone().setY(.95)), '#ffc070', 1);
      for (let z = -6; z > -290; z -= 34) L.string(lx, new TH.Vector3(-5.6, 6.45, z), new TH.Vector3(5.6, 6.45, z - 3), 9, { sag: .7 });
      const fl = []; for (let k = 0; k < 40; k++) fl.push([rnd(-3.6, 3.6), -rnd(8, 285)]); L.floaters(lx, fl); L.hanabi(lx, { n: 3, R: 95, y0: 16, y1: 32, r: 13 }); L.village(lx, 14, -1.3, 1.3, 30, 60); }
    else for (let z = 4; z > -290; z -= 5) [-1, 1].forEach(s => { const b = Math.random() < .5 ? G.FZ_PARTS.pine(rnd(.9, 1.3)) : G.FZ_PARTS.tree(true, rnd(1, 1.3)); b.position.set(s * rnd(5, 7), 0, z + rnd(-2, 2)); sc.add(b); });
    const land = mesh(new TH.PlaneGeometry(40, 320), Mt(0x3f6b3a, { roughness: 1 })); land.rotation.x = -Math.PI / 2; land.position.set(0, 0, -140); sc.add(land);
    if (PA) PA.banks(PB, sc);
    let lamp, lt, lampTick = null; if (PA) { const L0 = PA.lantern(PB); lamp = L0.g; lt = L0.lt; lampTick = L0.tick; sc.add(lamp); } else { lamp = new TH.Group(); const base = mesh(new TH.BoxGeometry(.7, .12, .7), Mt(0x8a5a2b)); base.position.y = .06; lamp.add(base); const pap = mesh(new TH.BoxGeometry(.55, .6, .55), Mt(0xfff1c9, { emissive: 0xffb347, emissiveIntensity: .9, transparent: true, opacity: .95 })); pap.position.y = .45; lamp.add(pap);
    lt = new TH.PointLight(0xffb347, 2.2, 6); lt.position.y = .6; lamp.add(lt); const top = mesh(new TH.BoxGeometry(.6, .06, .6), Mt(0x8a5a2b)); top.position.y = .78; lamp.add(top); sc.add(lamp); }
    mon.scale.multiplyScalar(.45); mon.position.set(0, .82, 0); mon.rotation.y = Math.PI; lamp.add(mon); // pasajero pequeñito encima
    const LX = [-2.4, -1.2, 0, 1.2, 2.4]; let lane = 2, x = 0, z = 0, pts = 0, crashes = 0, bump = 0; const objs = [];
    // Las rocas se cruzan a mitad de camino. En la parte rápida quedan
    // 8,5 / 14,5 s para apuntar al próximo arco, nunca cuatro pulsaciones.
    let carrilAnterior = 2;
    for (let k = 0; k < 14; k++) {
      const zz = -14 - k * 17;
      const tl = pasoDeCinco(carrilAnterior, k < 3 ? 1 : 2);
      const giro=Math.abs(tl-carrilAnterior);
      carrilAnterior = tl;
      const g = PA ? PA.torii(PB, .55) : G.FZ_PARTS.torii(.55); g.position.set(LX[tl], 0, zz); sc.add(g); objs.push({o:g,tl,z:zz,kind:'torii',giro});
      const rocks = [0, 1, 2, 3, 4].filter(l => l !== tl).sort(() => Math.random() - .5).slice(0, k < 2 ? 1 : k < 7 ? 2 : 3); rocks.forEach(l => { let r; if (PA) { r = PA.rock(PB); r.position.set(LX[l], 0, zz - 8.5); } else { r = mesh(new TH.SphereGeometry(.5, 7, 5), Mt(0x6b6b70, { flatShading: true })); r.position.set(LX[l], .2, zz - 8.5); r.scale.y = .7; } sc.add(r); objs.push({ o: r, tl: l, z: zz - 8.5, kind: 'rock' }); }); }
    // Un hilo de espuma señala el giro después de las piedras. Se dibuja
    // siempre detrás de la fila para no invitar a cruzar rocas antes de tiempo.
    const navegacion=Array.from({length:7},(_,i)=>{
      const m=new TH.Mesh(new TH.RingGeometry(.092,.143,14,1,.05,Math.PI*1.55),
        new TH.MeshBasicMaterial({color:0xffdf63,transparent:true,depthWrite:false,opacity:.7}));
      m.rotation.x=-Math.PI/2; m.visible=false; sc.add(m); return m;
    });
    // Dos olas bajo el arco. Al cruzarlo, señalan el mismo paso entre las rocas.
    const buoys = [0, 1].map(() => {
      const buoy = new TH.Mesh(new TH.RingGeometry(.38, .47, 32), new TH.MeshBasicMaterial({color: 0xffe37b, transparent: true, depthWrite: false}));
      buoy.rotation.x = -Math.PI / 2; buoy.visible = false; sc.add(buoy);
      return buoy;
    });
    const tg = F.tags(st, [lamp], 'sm fzp-score'); const TI = PA ? PA.ICO.torii : 'Arcos', SP = PA ? PA.ICO.splash : 'Choque'; tg.set(0, TI + ' 0'); tg.place();
    // Sin zancadas de carrera cuando la plataforma se mueve bajo los pies.
    mon.userData.ride=true;
    const estela=estelaDelRio(sc,TH), mira=new TH.Vector3();
    const seguir=()=>st.look(mira.set(x*.5,.4,z-2.45),8.5*espacio(st,.54),5);
    seguir(); st.camP.copy(st.camT);
    let ready=false, choqueZ=null;
    const move = (s) => { if (!ready || window.kPause?.paused) return; lane = Math.max(0, Math.min(4, lane + (s ? 1 : -1))); C.tone(500 + s * 120, 0, .05, 'sine', .04); };
    const off = Z().pads2(S0.pl, (i, s) => move(s)); await C.countdown(); ready = true; const END = -14 - 13 * 17 - 11.5;
    await F.runLoop(st, (t, dt) => { const x0 = x, z0 = z;
      const v = (9.5+Math.min(5,((st.edicion==='s:toro') ? Math.max(0,t-5)*.63 : (t-dt/2)*.28)))*ritmoRio(objs,z);
      z -= v * (dt - Math.min(dt, Math.max(0, bump)) * .5);
      bump -= dt; x += (LX[lane] - x) * (1 - Math.exp(-7 * dt));
      lamp.position.set(x, Math.sin(t * 2.4) * .05, z); lamp.rotation.z = -.22*Math.tanh((LX[lane]-x)*.55) + Math.sin(t * 1.7) * .04; lamp.rotation.x = bump > 0 ? Math.sin(t * 25) * .12 : 0; lt.intensity = 2 + Math.sin(t * 9) * .3; lampTick && lampTick(t); objs.forEach(o => { if (o.o.userData.foam && Math.abs(o.z - z) < 30) { const f = o.o.userData.foam, e = (t * .8 + o.z * .1) % 1; f.scale.setScalar(.9 + e * .5); f.material.opacity = .55; } }); for (const o of objs) if (o.kind === 'torii' && Math.abs(o.z - z) < 40) { o.o.rotation.z = Math.sin(t * 1.3 + o.z) * .03; o.o.position.y = Math.sin(t * 1.8 + o.z) * .04; } if ((lamp.userData.wv = (lamp.userData.wv || 0) - dt) <= 0) { lamp.userData.wv = 2.3; act(mon, Math.random() < .7 ? 'wave' : 'cheer', 2.6); }
      estela?.tick(x,z,t,dt,LX[lane]-x);
      if (z<END+23 && z>END+11) st.toma?.preparar?.(400);
      seguir(); st.camP.lerp(st.camT, 1 - Math.exp(-13.4 * dt));
      for (const o of objs) { if (o.done || z0 <= o.z || z > o.z) continue;
        o.done = true;
        // Interpolar en el plano de paso, no al entrar en la franja cercana.
        const crossing = x0 + (x - x0) * ((z0 - o.z) / (z0 - z));
        const hit = Math.abs(LX[o.tl] - crossing) < .65;
        if (o.kind==='torii' && hit && o.z<END+12)
          st.toma?.destacar?.('Último torii',(pts+1)+' de 14 arcos',new TH.Vector3(x,1,z),5);
        if (o.kind === 'torii' && hit) {
          const centro=Math.abs(LX[o.tl]-crossing)<.19;
          K.games?.FZ_TRAZO?.(st,new TH.Vector3(LX[o.tl],.19,o.z),centro?'flor':'onda',centro?0xffcc52:0x90f9ff,1.22,true);
          st.grada?.dar(0,centro?'triunfo':'alegria');
          estela?.acierto(); pts++; C.sfx.coin(1); st.burst(new TH.Vector3(LX[o.tl], 1.4, o.z), ['#ffd45a', '#ff8a5a', '#fff'], 16, { spd: 3 }); tg.set(0, TI + ' ' + pts); }
        // Dos rocas contiguas comparten una pequeña franja de impacto.
        // Un solo paso entre ellas cuenta como un único choque.
        else if (o.kind === 'rock' && hit && choqueZ !== o.z) {
          st.grada?.dar(0,'susto');
          K.games?.FZ_TRAZO?.(st,new TH.Vector3(crossing,.19,o.z),'abanico',0x8ef4ff,1.3,true,Math.PI/2);
          choqueZ=o.z; crashes++; bump = .9; C.tone(150, 0, .2, 'sine', .1, 90); st.burst(new TH.Vector3(LX[o.tl], .5, o.z), ['#9fd8ff', '#fff'], 14, { spd: 3 }); tg.set(0, SP + ' ' + TI + ' ' + pts); } }
      // El siguiente arco comparte carril seguro con las rocas que le siguen.
      // No guiar hacia el arco siguiente antes de pasar ese grupo de rocas.
      const next = objs.find(o => !o.done), gate = next && next.kind === 'torii';
      const danger = next && !gate && objs.some(o => o.z === next.z && o.tl === lane);
      const safe = l => !objs.some(o => o.z === next.z && o.tl === l);
      // Si el próximo arco ya tiene un paso despejado (también
      // entre carriles), permite adelantar el viraje sin cruzar una roca.
      const futuro = next && !gate && objs.find(o=>!o.done && o.kind==='torii');
      const adelanta = futuro && safe(futuro.tl) && !objs.some(o=>o.z===next.z &&
        (o.tl-lane)*(o.tl-futuro.tl)<0);
      const dest = !next ? lane : gate ? next.tl : adelanta ? futuro.tl : danger
        ? LX.reduce((best, _, i) => safe(i) && Math.abs(i - lane) < Math.abs(best - lane) ? i : best, Infinity)
        : lane;
      buoys.forEach((b, i) => {
        b.visible = !!next;
        if (!next) return;
        const phase = (t * 1.25 + .5 * i) % 1;
        b.position.set(LX[dest], .14, next.z);
        b.material.color.setHex(gate ? 0xffdf63 : 0x89ffe3);
        b.material.opacity = 1 - phase;
        b.scale.setScalar(.52 + phase * .80);
      });
      navegacion.forEach((m,i)=>{
        const d=futuro && next.z-futuro.z;
        m.visible=!!futuro && d>0 && dest!==futuro.tl;
        if(!m.visible)return;
        const k=(i+1)/8, curva=k*k*(3-2*k);
        m.position.set(LX[dest]+(LX[futuro.tl]-LX[dest])*curva,.132,next.z-d*k);
        m.rotation.z=Math.atan2(LX[dest]-LX[futuro.tl],d)+.82;
        m.material.opacity=.63+.31*Math.sin(7*t-i*1.05);
        m.scale.setScalar(1+k*.36);
      });
      const saltos=Math.abs(dest-lane);
      const giro=(dest>lane?'Derecha':'Izquierda')+(saltos>1?' ×'+saltos:'');
      const anticipo=futuro && dest!==futuro.tl ? futuro.tl>dest?'Luego derecha':'Luego izquierda' : '';
      premio(pts/12,!next?'¡Meta!':saltos?giro:anticipo|| (adelanta?'Paso al arco':'¡Sigue!'),!!next && !saltos);
      if (rival && next && next.z > z - 9 && rival.intenta(dt,4)) {
        if ((danger || ((gate || adelanta) && Math.random() < .5)) && dest !== lane) move(dest > lane ? 1 : 0);
      }
      tg.place(); return z < END; });
    ready=false; off(); tg.rm();
    const ladeo = lamp.rotation.z, cabeceo = lamp.rotation.x;
    return finish(C, premio, mon, pts / 12, `${pts}/14 puertas · ${count(crashes, 'choque')}`, {
      recoger:k => { lamp.rotation.z = ladeo*(1-k); lamp.rotation.x = cabeceo*(1-k); }
    }); } };


// ======================= TANDA 2 de premios: mecánicas nuevas (memoria de secuencia, tocar objetos, trazar, equilibrio) =======================
const flatTri = (pts, col) => { const TH = T(), g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return mesh(g, Mt(col, { side: 2, flatShading: true })); };
const crane = (col = 0xff6b8a, s = 1) => { const TH = T(), g = new TH.Group();
  const body = mesh(new TH.ConeGeometry(.16 * s, .5 * s, 4), Mt(col, { flatShading: true })); body.rotation.z = Math.PI / 2; body.scale.y = 1; g.add(body);
  const wl = flatTri([0, 0, 0, .25 * s, .05 * s, -.55 * s, -.2 * s, 0, 0], col), wr = flatTri([0, 0, 0, .25 * s, .05 * s, .55 * s, -.2 * s, 0, 0], col); wl.rotation.x = .35; wr.rotation.x = -.35; g.add(wl, wr);
  const neck = mesh(new TH.ConeGeometry(.04 * s, .5 * s, 4), Mt(col, { flatShading: true })); neck.position.set(-.3 * s, .2 * s, 0); neck.rotation.z = .6; g.add(neck);
  const head = mesh(new TH.ConeGeometry(.04 * s, .14 * s, 4), Mt(col, { flatShading: true })); head.position.set(-.47 * s, .42 * s, 0); head.rotation.z = 2.3; g.add(head);
  const tail = mesh(new TH.ConeGeometry(.04 * s, .45 * s, 4), Mt(col, { flatShading: true })); tail.position.set(.32 * s, .17 * s, 0); tail.rotation.z = -.7; g.add(tail);
  g.userData.wings = [wl, wr]; return g; };
const dojo = (sc, lx) => { if (lx) return dojoLux(sc, lx); const TH = T(); const tat = mesh(new TH.BoxGeometry(7, .06, 4.5), Mt(0xd9cb8e, { roughness: .95 })); tat.position.set(0, .03, 0); sc.add(tat); for (let k = -1; k <= 1; k++) { const ln = mesh(new TH.BoxGeometry(.05, .07, 4.5), Mt(0x3a5a2a)); ln.position.set(k * 2.33, .04, 0); sc.add(ln); }
  const wall = mesh(new TH.BoxGeometry(12, 5, .2), Mt(0xf4ead2)); wall.position.set(0, 2.5, -3.2); sc.add(wall); for (let k = -3; k <= 3; k++) { const b = mesh(new TH.BoxGeometry(.12, 5, .25), Mt(0x6b4423)); b.position.set(k * 1.7, 2.5, -3.1); sc.add(b); } const bm = mesh(new TH.BoxGeometry(12, .15, .3), Mt(0x6b4423)); bm.position.set(0, 3.4, -3.05); sc.add(bm); };
const table = (sc, w = 2.4, d = 1.3, x = 0, z = 0) => { const TH = T(), g = new TH.Group(); const top = mesh(new TH.BoxGeometry(w, .12, d), Mt(0x5a2e1a, { roughness: .4 })); top.position.y = .62; g.add(top); [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const l = mesh(new TH.BoxGeometry(.1, .6, .1), Mt(0x3a1e10)); l.position.set(sx * (w / 2 - .12), .3, sz * (d / 2 - .1)); g.add(l); })); g.position.set(x, 0, z); sc.add(g); return g; };

// ================= 6) Grulla Express — origami de memoria =================
const DIRS = [['◀', 0], ['▲', 1], ['▶', 2], ['▼', 3]], DNOTE = [523, 659, 784, 1047];
// Primer papel con tres direcciones diferentes. Las repeticiones
// aparecen al dominar las primeras hojas y nunca más de dos veces seguidas.
const patronOrigami=(r,n,azar=Math.random)=>{
  const pasos=[];
  for(let j=0;j<n;j++){
    const opciones=[0,1,2,3].filter(d=>!r ? !pasos.includes(d)
      : d!==pasos[j-1] || (r>=2 && d!==pasos[j-2]));
    pasos.push(opciones[Math.floor(azar()*opciones.length)]);
  }
  return pasos;
};
SOLO.grulla = { n: 'Grulla Express', e: '🕊️', noDress: true, d: 'En Japón se dice que mil <b>grullas de papel</b> conceden un deseo. Mira las flechas y <b>repítelas en orden</b> para plegar tu grulla. La primera vez que falles verás lo que falta más despacio. Puedes seguir desde ahí.', how: () => 'Repite las flechas en orden',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#ffe6f0', '#fff2f6', '#fffaf6'], 0xd9cb8e, false, 'aki', { fujiTh: .25, parts: false }); dojo(sc, lx); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null; if (PA) PA.lacTable(PB, sc, 2.4, 1.3, 0, .2); else table(sc, 2.4, 1.3, 0, .2);
    const PCOL = [0xff6b8a, 0x5ed3ff, 0xffd45a, 0x7ee08a, 0xc39bff]; const paper = new TH.Group(); paper.position.set(0, .7, .2); sc.add(paper);
    const PF = PA ? PA.paperFold(PB) : null, CT = PA ? [0, 1, 2, 3, 4].map(k => PA.chiyoTex(k)) : null; if (PF) { PF.g.scale.setScalar(.95); paper.add(PF.g); paper.position.y = .69; PF.setTex(CT[0]); }
    const sheet = mesh(new TH.PlaneGeometry(1, 1), Mt(PCOL[0], { side: 2, roughness: .8 })); sheet.rotation.x = -Math.PI / 2; if (PF) sheet.visible = false; paper.add(sheet);
    if (PA) { const stk = new TH.Group(); for (let k = 0; k < 5; k++) { const sh = mesh(new TH.BoxGeometry(.5, .012, .5), new TH.MeshStandardMaterial({ map: CT[(k + 2) % 5], roughness: .8 })); sh.position.set(0, k * .014, 0); sh.rotation.y = rnd(-.15, .15); stk.add(sh); } stk.position.set(.92, .69, -.3); sc.add(stk); }
    mon.position.set(-1.9, 0, .6); mon.rotation.y = Math.PI * .75; const shelf = new TH.Vector3(0, 1.9, -2.9);
    const rope = mesh(new TH.CylinderGeometry(.015, .015, 3.2, 6), Mt(0xc8202a)); rope.rotation.z = Math.PI / 2; rope.scale.y = 1.45; rope.position.set(0, 2.2, -2.9); sc.add(rope);
    tallerPremio(sc,'grulla');
    const ajustar=encuadrePuesto(st,-.30,1.14,0,5.6,2.65,5.1,.64);
    const big = div('fzp-big', ''); big.style.display = 'none'; let inp = null, open = false;
    const pad = buttons(DIRS.map((d, k) => PA ? PA.ICO.arrow(k) : d[0]), (k) => { if(open && inp==null && !window.kPause?.paused) inp=k; }, PA ? 'fzpa-lac' : ''); pad.box.style.gap = '14px'; if (PA) big.className = 'fzpa-show';
    // El dibujo SVG no tiene texto. Preservar la dirección que reconoce
    // gamepad.js tanto antes como después de convertir los glifos.
    if (PA) pad.btns.forEach((b,i) => {
      b.setAttribute('aria-label', ['Izquierda','Arriba','Derecha','Abajo'][i]);
      const dir = document.createElement('span');
      dir.hidden = true; dir.textContent = DIRS[i][0]; b.appendChild(dir);
    });
    const LENS = [3, 4, 4, 5, 6], TOT = LENS.reduce((a, b) => a + b, 0); let good = 0, cranes = 0, replay = true; const tg = F.tags(st, [mon], 'sm fzp-score'); const upd = () => { tg.set(0, `${PA ? PA.ICO.crane : '🕊️'} ${cranes}/5${replay ? ' · 1 repaso' : ''}`); tg.place(); }; upd();
    const fold = (k, n) => { if (PF) return PF.set((k + 1) / n); const f = (k + 1) / n; sheet.scale.set(1 - f * .55, 1 - f * .3, 1); paper.rotation.y = f * Math.PI / 2; paper.position.y = .7 + f * .08; sheet.rotation.z = Math.sin(k * 1.7) * .25; };
    await C.countdown();
    for (let r = 0; r < LENS.length; r++) { const n = LENS[r], seq = patronOrigami(r,n); sheet.material.color.setHex(PCOL[r]); sheet.scale.set(1, 1, 1); paper.rotation.y = 0; sheet.rotation.z = 0; paper.scale.setScalar(1); if (PF) { PF.reset(); PF.setTex(CT[r]); }
      await C.banner(`Grulla ${r + 1}: <b>${n} flechas</b><small>Mira bien…</small>`, 1000); const ms = r < 2 ? 700 : 600;
      // Durante una pausa no se debe perder la secuencia. El reloj del
      // escenario se detiene y la hoja vuelve a reposar entre dos flechas.
      const demo = async (delay,inicio=0) => { premio(good / (TOT - 2), 'Observa'); for (let j=inicio;j<seq.length;j++) {
          const d=seq[j];
          premio(good / (TOT - 2), 'Mira ' + (j+1) + '/' + n); big.style.display = ''; big.className = PA ? 'fzpa-show' : 'fzp-big'; big.innerHTML = PA ? PA.ICO.arrow(d) : `<b>${DIRS[d][0]}</b>`; pad.btns[d].classList.add('ok'); C.tone(DNOTE[d], 0, .3, 'sine', .08); await st.tween(delay + (st.edicion==='s:grulla' && j>=n/2 ? 220 : 0),(_,t)=>{
            const a=Math.sin(Math.PI*t);
            paper.rotation.z=(d===0 ? 1 : d===2 ? -1 : 0)*.18*a;
            paper.rotation.x=(d===1 ? -1 : d===3 ? 1 : 0)*.18*a;
            paper.position.y=(PF ? .69 : .7)+a*.12;
          });
          pad.btns[d].classList.remove('ok'); big.style.display = 'none';
          await st.tween(seq[j+1]===d?310:150,()=>{}); } };
      await demo(ms);
      let ok=true,reparado=-1;
      const memory = (count, correction = false) => {
        big.className = PA ? 'fzpa-show turn' : 'fzp-big';
        const strip = seq.map((d, i) => {
          const mark = i < count || (correction && i === count) ? DIRS[d][0] : '';
          return '<i class="' + (i < count ? i===reparado?'hint':'ok' : i === count ? correction ? 'hint' : 'now' : '') + '">' + mark + '</i>';
        }).join('');
        big.innerHTML = (correction ? 'Faltaba' : '¡Tu turno!') + '<div class="fzp-folds">' + strip + '</div>';
        big.style.display = '';
      };
      for (let k = 0; k < n; k++) {
        memory(k);
        inp = null; open = true;
        // La respuesta y el reloj usan el mismo tiempo de juego. Al pausar
        // no queda una pulsación pendiente para la siguiente flecha.
        ajustar();
        const think = bot(S0) ? rnd(.45, .9) : Infinity;
        // Un pliegue repetido conserva su posición. Mostrar un solo
        // doblez al agotarse la memoria evita repetir toda la demostración.
        let ayuda=false;
        let shown;
        await F.runLoop(st, (t, dt) => {
          PF && PF.tick(dt);
          const sec = Math.max(0, Math.ceil(8 - t));
          if(sec<=2 && !ayuda){
            ayuda=true; memory(k,true);
            big.firstChild.textContent='Pista del pliegue';
            pad.btns[seq[k]].classList.add('ok');
          }
          if (shown !== sec) {
            shown = sec;
            premio(good / (TOT - 2), 'Repite ' + (k + 1) + '/' + n + ' · ' + sec + ' s', true);
          }
          if (t >= think && t < 8 && inp == null) inp = Math.random() < rival.acierto(.92 - r * .05) ? seq[k] : ri(4);
          return inp != null || t >= 8;
        });
        open = false;
        if(ayuda) pad.btns[seq[k]].classList.remove('ok');
        // Una segunda lectura automática sin botón adicional, también con mando.
        if (replay && inp !== seq[k]) {
          replay = false; upd(); big.style.display = 'none';
          await C.banner('Repaso · Fíjate en lo que falta', 900);
          await demo(ms+220,k);
          big.className = PA ? 'fzpa-show turn' : 'fzp-big'; big.textContent = 'Otra oportunidad'; big.style.display = '';
          k--; continue;
        }
        if (inp !== seq[k]) st.grada?.dar(0,'pena');
        if (inp === seq[k]) {
          // Cada doblez responde en su propia dirección. El sello completo
          // se reserva para la llegada de la grulla a la repisa.
          G.FZ_TRAZO?.(st,paper.position,'abanico',0x9effe3,.72,false,(2-inp)*Math.PI/2);
          if(k===n-1) st.grada?.dar(0,reparado<0?'triunfo':'alegria');
          good++; premio(good / (TOT - 2), '¡Bien!', true); C.tone(DNOTE[inp], 0, .25, 'sine', .08); fold(k, n); } else {
          memory(k, true);
          const key = pad.btns[seq[k]];
          key.classList.add('ok'); await st.tween(720,()=>{}); key.classList.remove('ok');
          // El primer pliegue corregido salva la grulla sin regalar el punto.
          // Con dos errores en la misma hoja se pasa a la siguiente.
          if(reparado>=0 || inp==null){ok=false; break;}
          reparado=k; fold(k,n);
        } }
      big.style.display = 'none';
      if (ok) { cranes++; C.sfx.coin(3); act(mon, 'cheer', 1.4); if (PF) { await F.runLoop(st, (t, dt) => { PF.tick(dt); return t > .35; }); await st.tween(380, e => { paper.scale.setScalar(1 - e * .85); paper.rotation.y = e * 4; paper.position.y = .69 + e * .25; }); } const cr = PA ? PA.crane(PB, CT[r], 1.25) : crane(PCOL[r], 1.15); cr.position.copy(paper.position).setY(.85); sc.add(cr); paper.visible = false; st.burst(cr.position.clone(), ['#fff', '#ffd45a'], 22, { spd: 3 });
        const p0=cr.position.clone(), p1=shelf.clone().add(new TH.Vector3((r-2)*.88,0,0));
        const vuelo=()=>st.tween(1100,(e,t)=>{
          const arco=Math.sin(e*Math.PI);
          cr.position.lerpVectors(p0,p1,e);
          cr.position.y+=arco*.72;
          cr.position.x-=(r>2 ? -.35 : .35)*arco;
          cr.userData.wings.forEach((w,j)=>w.rotation.x=(j?-1:1)*(.35+Math.sin(t*24)*.48*arco));
          cr.rotation.y=-Math.PI*.48*arco+.45*e;
          cr.scale.setScalar(1-.33*e);
        });
        if (r===LENS.length-1) st.toma?.preparar?.(1350);
        if (F.instante && (cranes === 1 || r === LENS.length-1)) {
          await F.instante(st,1100,{foco:p0.clone().setY(1.48),hasta:p1,ancho:1.55,alto:1.4,elevacion:.3},vuelo);
        } else await vuelo();
        if (r===LENS.length-1) st.toma?.destacar?.('¡Al vuelo!',cranes+' de 5 grullas',p1,4);
        G.FZ_TRAZO?.(st,p1,'flor',0xffb869,.68);
        st.burst(p1,['#fff0aa','#fff','#f9b391'],9,{spd:1.6,size:.17});
        paper.visible = true; if (PF) { paper.scale.setScalar(1); paper.rotation.y = 0; paper.position.y = .69; } }
      else { C.sfx.lose(); act(mon, 'fall', 1.2); await st.tween(400, e => { if (PF) { paper.scale.set(1 - e * .5, 1 - e * .2, 1 - e * .6); paper.rotation.y = e * 2; } else { sheet.scale.set(1 - e * .5, 1 - e * .5, 1); sheet.rotation.z = e * 3; } }); await C.banner('¡Ups! Esa grulla se arrugó…', 900); }
      upd(); await sleep(300); }
    // Las cinco texturas siguen en la pila de hojas. El Stage las libera
    // al salir de escena, incluso si se pausa el cierre de la prueba.
    pad.off(); big.remove(); tg.rm(); return finish(C, premio, mon, good / (TOT - 2), `${cranes}/5 grullas · ${good}/${TOT} pliegues`); } };

// Como en el juego de los ojos, el control se asigna a su puesto del
// tablero. En un premio ese puesto no tiene por qué ser el primero.
G.FZ_GPMAP = Object.assign(G.FZ_GPMAP || {}, {
  's:bonsai': { a: 'Elige el brote', b: ['Corta'] },
  's:shodo': { s: 'Guía el pincel', b: ['Mantén para pintar'] }
});
const mandoDe = S0 => {
  const player = S0.pl[0], tablero = G._fz && G._fz();
  const i = (tablero || S0).pl.indexOf(player);
  if (i < 0 || bot(S0) || player.dev || !navigator.getGamepads || !G.GP) return null;
  const previous = G._gpOwn;
  const owns = j => i === j;
  const on = b => !!b && (b.pressed || b.value > .5);
  G._gpOwn = owns;
  let used = true, lastIndex, badge, family;
  return {
    read() {
      const list = navigator.getGamepads();
      let gp, k = 0;
      for (const p of list) if (p && G.GP.playerOf(k++) === i) { gp = p; break; }
      if (!gp) {
        lastIndex = undefined;
        if (badge) badge.hidden = true;
        return null;
      }
      if (gp.index !== lastIndex) { lastIndex = gp.index; used = true; }
      const b = gp.buttons, ax = gp.axes;
      let x = ax[0] || 0, y = ax[1] || 0;
      if (on(b[14])) x = -1;
      if (on(b[15])) x = 1;
      if (on(b[12])) y = -1;
      if (on(b[13])) y = 1;
      const len = Math.hypot(x, y);
      if (len < .22) x = y = 0;
      else if (len > 1) { x /= len; y /= len; }
      const held = on(b[0]) || on(b[1]) || on(b[2]) || on(b[3]);
      const press = held && !used;
      used = held;
      if (G.FZ_GPSVG && G.GP.famOf) {
        const f = G.GP.famOf(gp);
        if (!badge) badge = div('fzp-controller');
        if (family !== f) {
          family = f;
          badge.innerHTML = G.FZ_GPSVG.dpadSvg('UDLR') + G.FZ_GPSVG.one(0, f);
        }
        badge.hidden = false;
      }
      return { x, y, held, press };
    },
    close() {
      if (G._gpOwn === owns) G._gpOwn = previous;
      if (badge) badge.remove();
    }
  };
};

// ================= 7) Tijeras de Bonsái — tocar los brotes =================
// Distancia al tallo visible en la pantalla. La punta de un brote alto
// también se puede cortar. Una flor cercana sólo responde a un toque preciso.
const distanciaBonsai=(x,y,base,punta)=>{
  const dx=punta.x-base.x,dy=punta.y-base.y;
  const u=Math.max(0,Math.min(1,((x-base.x)*dx+(y-base.y)*dy)/(dx*dx+dy*dy || 1)));
  return Math.hypot(x-base.x-u*dx,y-base.y-u*dy);
};
SOLO.bonsai = { n: 'Tijeras de Bonsái', e: '🌳', noDress: true, d: 'Corta los <b>brotes verdes</b> antes de que desaparezcan. El aro se vacía alrededor del primero que se secará. Toca el brote o señala con la cruceta y confirma. ¡Cuida las <b>flores rosas</b>! Cada flor cortada resta un punto y medio. Tienes 22 segundos.', how: () => 'Corta los brotes y evita las flores',
  run: async (S0, premio = () => {}, mando) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#dff3e0', '#eef9ee', '#fffaf0'], 0xcfc6b4, false, 'haru', { fujiTh: -.25, parts: false }); dojo(sc, lx); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null; if (PA) PA.lacTable(PB, sc, 3, 1.6, 0, -.3); else table(sc, 3, 1.6, 0, -.3);
    const PADS = [[-.7, 2.05, -.3], [.75, 1.9, -.3], [0, 2.45, -.3], [-.35, 1.65, -.1], [.4, 2.25, -.15], [.95, 2.3, -.3], [-.9, 2.5, -.3]];
    if (PA) PA.bonsai(PB, sc, PADS); else { const pot = mesh(new TH.BoxGeometry(1.8, .35, .9), Mt(0x2b4a7a, { roughness: .3 })); pot.position.set(0, .86, -.3); sc.add(pot); const soil = mesh(new TH.BoxGeometry(1.7, .04, .8), Mt(0x5a3a20)); soil.position.set(0, 1.04, -.3); sc.add(soil);
    const trunk = [[0, 1.05, -.3, .12, .9, .3], [.18, 1.75, -.3, .09, .7, -.9], [-.1, 1.85, -.3, .08, .6, 1.1]]; trunk.forEach(([x, y, z, r, h, rz]) => { const c = mesh(new TH.CylinderGeometry(r * .7, r, h, 8), Mt(0x6b4423)); c.position.set(x, y + h / 2 - .1, z); c.rotation.z = rz * .5; sc.add(c); });
    PADS.forEach(([x, y, z]) => { const f = mesh(new TH.SphereGeometry(.38, 14, 10), Mt(0x2e7d32, { roughness: .9 })); f.scale.set(1.25, .55, .9); f.position.set(x, y, z); sc.add(f); }); }
    const SC = PA ? PA.scissors(PB) : null; if (SC) { SC.g.visible = false; sc.add(SC.g); } let scT = 0;
    tallerPremio(sc,'bonsai');
    mon.position.set(-2.1,0,.8); mon.rotation.y=1.99;
    const ajustar=encuadrePuesto(st,-.33,1.9,-.22,6.55,1.3,5.05,1);
    // Cortar tres brotes sin dañar flores da más tiempo al brote
    // siguiente. El aro suplementario muestra la reserva mientras dure.
    let cadena=0;
    const reserva=new TH.Mesh(new TH.RingGeometry(.39,.435,24),new TH.MeshBasicMaterial({color:0x73eaff,transparent:true,opacity:.9}));
    reserva.visible=false;sc.add(reserva);
    const items = [], v = new TH.Vector3(); let cut = 0, oops = 0, missed = 0, done = false; const tg = F.tags(st, [mon], 'sm fzp-score'); const upd = () => { tg.set(0, `${PA ? PA.ICO.scissors : 'Brotes'} ${cut} · ${PA ? PA.ICO.blossom : 'Flores'} ${oops}`); tg.place(); }; upd();
    // Un único brillo muestra el brote aprovechable más próximo a marchitarse.
    const harvest = new TH.Mesh(new TH.RingGeometry(.20,.24,28), new TH.MeshBasicMaterial({ color: 0x9bff73, depthTest: false, depthWrite: false, transparent: true }));
    harvest.renderOrder = 4; harvest.visible = false; sc.add(harvest);
    const center = (it, p) => {
      p.copy(it.o.position);
      if (!it.flower) p.y += (PA ? .36:.22) * it.o.scale.y;
      return p;
    };
    const trial = new TH.Vector3(), other = new TH.Vector3();
    // Mantener brotes y flores en la escena para liberar las mallas una
    // sola vez. Una hoja que aún cae no vuelve al árbol a mitad del giro.
    const vivero=[[],[]];
    const guardar=(o,flor)=>{
      o.visible=false;
      vivero[flor?1:0].push(o);
    };
    const spawn = (t) => {
      const start = ri(PADS.length), w = st.r.domElement.clientWidth, h = st.r.domElement.clientHeight;
      const gap = Math.min(82, w * .14, h * .11);
      let pd, x;
      for (let j = 0; j < PADS.length; j++) {
        const candidate = PADS[(start + j) % PADS.length];
        x = candidate[0] + rnd(-.15, .15);
        trial.set(x, candidate[1]+.44, candidate[2]+.25).project(st.cam);
        if (items.some(it => {
          if (it.dead) return false;
          if (it.pad === candidate) return true;
          center(it,other).project(st.cam);
          return Math.hypot((trial.x - other.x) * w / 2, (trial.y - other.y) * h / 2) < gap;
        })) continue;
        pd = candidate; break;
      }
      if (!pd) return false;
      const flower=Math.random()<.22, reciclado=vivero[flower?1:0].pop();
      const o=reciclado || (flower ? (PA ? PA.blossom(PB) : new TH.Group()) : PA ? PA.sprout(PB) : new TH.Group());
      if(!reciclado && flower && !PA){
        const petalo=new TH.SphereGeometry(.19,8,6), rosa=Mt(0xff76ab);
        for(let i=0;i<5;i++)o.add(mesh(petalo,rosa,.24*Math.cos(i*1.257),.24*Math.sin(i*1.257),0));
        o.add(mesh(new TH.SphereGeometry(.13,8,6),Mt(0xffd46c),0,0,.13));
      }
      if (!reciclado && !flower && !PA) { const st2 = mesh(new TH.ConeGeometry(.06, .55, 6), Mt(0x9be37a, { emissive: 0x2a5a00 })); st2.position.y = .27; o.add(st2); [-1, 1].forEach(sx => { const lf = mesh(new TH.SphereGeometry(.1, 8, 6), Mt(0xb6f08a)); lf.scale.set(1.4, .4, .8); lf.position.set(sx * .1, .35 + sx * .05, 0); o.add(lf); }); }
      o.position.set(x,pd[1]+.15,pd[2]+.25); o.visible=true;
      if(PA && flower){
        if(!reciclado) o.userData.s0=o.scale.x/.45;
        o.rotation.set(-.35,rnd(-.3,.3),rnd(0,6));
      } else o.rotation.set(0,0,0);
      o.scale.setScalar(.01); if(!reciclado) sc.add(o);
      const fresco=!flower && cadena>=3;
      if(fresco) cadena=0;
      items.push({ o, flower, fresco, pad: pd, t: 0, life: (flower ? 2.6 : 2.5) - Math.min(.7, t * .03) + (fresco ? (st.edicion==='s:bonsai' ? 1.6 : .8) : 0) }); return true; };
    const snip = (it) => { if(it.dead || done || window.kPause?.paused) return; it.dead = true; if (it.flower) { cadena=0; oops++; st.grada?.dar(0,'pena'); C.sfx.lose(); act(mon, 'fall', 1); st.burst(it.o.position.clone(), ['#ffb3c8', '#fff'], 14, { spd: 2 }); guardar(it.o,true); }
      else { cadena++; cut++; st.toma?.punto?.(0,count(cut,'brote'),cadena>=3?5:3); C.tone(1400, 0, .05, 'square', .04); C.tone(900, .05, .06, 'square', .04); st.burst(it.o.position.clone(), ['#9be37a', '#fff'], 10, { spd: 2.5, size: .3 }); if (cut % 4 === 0) act(mon, 'cheer', .8); const o = it.o, p0 = o.position.clone(), sx = rnd(-1, 1);
        st.tween(600, e => { o.position.set(p0.x + sx * e, p0.y + Math.sin(e * Math.PI) * .4 - e * 1.2, p0.z + e * .5); o.rotation.z = e * 6; }).then(()=>guardar(o,false)); if (SC) { SC.g.visible = true; SC.g.position.copy(p0).add(new TH.Vector3(.12, -.05, .45)); SC.g.rotation.set(-.2, 0, .5); scT = .3; } } upd(); };
    // El aro salta al brote más cercano en la dirección elegida. Incluye las
    // flores. El tamaño y la caducidad son iguales al apuntar con el dedo.
    let focus = null, repeat = 0, direction = '', automatico = true;
    const ring = mando && div('fzp-snip');
    if (ring) ring.hidden = true;
    const urgente = () => items.reduce((mejor,it) =>
      !it.dead && !it.flower && it.t>=.15 && (!mejor || it.life-it.t<mejor.life-mejor.t) ? it : mejor, null);
    const cursor = dt => {
      const pad = mando.read();
      if (!pad) { ring.hidden = true; focus = null; return; }
      const available = it => !it.dead && it.t >= .15;
      const nuevo=!focus || !available(focus);
      // Un brote nuevo no se puede cortar con la misma pulsación que
      // iba destinada a uno que acaba de secarse.
      const caducado=focus && !available(focus);
      if(nuevo) automatico=true;
      if(nuevo || (automatico && focus.flower)) focus=urgente() || items.find(available);
      if (!focus) { ring.hidden = true; return; }
      const dx = Math.round(pad.x), dy = Math.round(pad.y);
      const key = dx + ',' + dy;
      repeat -= dt;
      if ((dx || dy) && (direction !== key || repeat <= 0)) {
        let next = focus, best = Infinity;
        for (const it of items) {
          if (!available(it) || it === focus) continue;
          const x = it.o.position.x - focus.o.position.x, y = focus.o.position.y - it.o.position.y;
          if (dx * x + dy * y <= 0) continue;
          const cost = Math.hypot(x, y) + Math.abs(dx * y - dy * x);
          if (cost < best) { best = cost; next = it; }
        }
        if (next !== focus) { automatico=false; C.tone(560, 0, .05, 'sine', .035); }
        focus = next;
        repeat = .28;
      }
      direction = key;
      if (pad.press && !caducado && !(nuevo && focus.flower)) { snip(focus); ring.hidden = true; return; }
      center(focus, v).project(st.cam);
      ring.style.borderColor=focus.flower ? '#ff7992' : '#caff64';
      ring.style.left = (v.x + 1) * 50 + '%';
      ring.style.top = (1 - v.y) * 50 + '%';
      ring.hidden = false;
    };
    const onTap=e=>{
      if(done || bot(S0) || window.kPause?.paused || !ov()?.contains(e.target) || e.target.closest?.('button'))return;
      const r=st.r.domElement.getBoundingClientRect();
      const pixel=p=>{
        p.project(st.cam);
        p.x=r.left+(p.x+1)*r.width/2; p.y=r.top+(1-p.y)*r.height/2;
        return p;
      };
      let best=null, bd=Infinity;
      for(const it of items) {
        if(it.dead || it.t<.15)continue;
        const base=trial.copy(it.o.position),punta=other.copy(base);
        if(!it.flower) {
          // La geometría real del tallo de fiesta-premio-arte lleva escala 1,45.
          const alto=(PA?.sprout ? .84 : .55)*it.o.scale.y;
          base.y+=alto*.20;
          punta.x-=alto*Math.sin(it.o.rotation.z); punta.y+=alto*Math.cos(it.o.rotation.z);
        }
        const d=distanciaBonsai(e.clientX,e.clientY,pixel(base),pixel(punta));
        const radio=Math.min(it.flower?27:42,Math.max(23,r.height*(it.flower ? .029 : .046)));
        if(d<=radio && d<bd){bd=d; best=it;}
      }
      if(best) snip(best); else C.tone(300,0,.05,'sine',.03);
    };
    const ck=F.clock(22); await C.countdown(); let nx=0;
    addEventListener('pointerdown',onTap,true);
    try {
    await F.runLoop(st, (t, dt) => { ajustar(); ck.set(t); nx -= dt; if (nx <= 0 && t < 21.3) { nx = spawn(t) ? rnd(.6, .95) - Math.min(.25, t * .012) : .12; }
      items.forEach(it => { if (it.dead) return; it.t += dt; const g = Math.min(1, it.t / .35); it.o.scale.setScalar((it.flower ? (it.o.userData.s0 ? it.o.userData.s0 * .45 : .45) : 1) * (g*g*(3-2*g)*(1+.26*it.t/it.life))); if (it.flower && it.o.userData.s0) it.o.rotation.z += dt * .4; if (!it.flower) it.o.rotation.z = Math.sin(it.t * 8) * .15;
        if (it.t > it.life) { it.dead=true; guardar(it.o,it.flower); if (!it.flower) { missed++; C.tone(200, 0, .1, 'sine', .04); } } });
      for (let k = items.length - 1; k >= 0; k--) if (items[k].dead) items.splice(k, 1);
      if (SC && scT > 0) { scT -= dt; SC.open(Math.max(0, Math.min(1, (scT - .1) / .2))); if (scT <= 0) SC.g.visible = false; }
      if (mando) cursor(dt);
      const green = urgente();
      harvest.visible = !!green && !(focus===green && ring && !ring.hidden);
      reserva.visible=!!green?.fresco;
      if (green) {
        const left = green.life - green.t;
        // El círculo se consume en sentido horario hasta que se seca.
        harvest.geometry.setDrawRange(0,6*Math.max(3,Math.ceil(28*left/green.life)));
        center(green, harvest.position);
        harvest.quaternion.copy(st.cam.quaternion);
        if(reserva.visible){
          reserva.position.copy(harvest.position); reserva.quaternion.copy(st.cam.quaternion);
          reserva.scale.setScalar(.9+left/green.life*.4);
        }
        harvest.scale.setScalar(1.6 + .22 * Math.min(1, left));
        harvest.material.opacity = left < .6 ? .98 : .8;
        harvest.material.color.setHex(left < .6 ? 0xffcd42 : 0xbbff68);
      }
      premio((cut - oops * 1.5) / 18, green?.fresco ? 'Brote extra' : green ? '¡Corta verde!' : items.length ? 'Cuida la flor' : 'Mira el árbol', !!green);
      if (rival && rival.intenta(dt,1.15)) { const it = items.find(i => !i.dead && i.t > .3 && (!i.flower || Math.random() < .05*rival.error)); if (it) snip(it); } return t > 22; });
    } finally {
      done=true; reserva.visible=harvest.visible=false; if(SC) SC.g.visible=false;
      ring?.remove(); removeEventListener('pointerdown',onTap,true);
      ck.rm(); items.forEach(it=>guardar(it.o,it.flower)); tg.rm();
    }
    return finish(C, premio, mon, (cut - oops * 1.5) / 18, `¡Cortaste ${count(cut, 'brote')}${oops ? ` (y ${oops} flor${oops === 1 ? '' : 'es'})` : ''}!`); } };

// ================= 8) Pincel Maestro — caligrafía shodō =================
const KJ = [['一', 'ichi', 'uno', [[[.14, .5], [.86, .5]]]], ['十', 'jū', 'diez', [[[.14, .45], [.86, .45]], [[.5, .12], [.5, .9]]]], ['人', 'hito', 'persona', [[[.52, .12], [.46, .48], [.14, .88]], [[.48, .46], [.86, .88]]]],
  ['川', 'kawa', 'río', [[[.27, .18], [.25, .55], [.13, .86]], [[.5, .26], [.5, .74]], [[.78, .14], [.8, .9]]]], ['山', 'yama', 'montaña', [[[.5, .1], [.5, .82]], [[.18, .36], [.18, .82], [.82, .82]], [[.82, .36], [.82, .82]]]]];
const samp = (pl, st = .02) => { const o = []; for (let i = 0; i < pl.length - 1; i++) { const [a, b] = [pl[i], pl[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / st)); for (let k = 0; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
// Se mide en coordenadas del papel. Valen dos muestras si la persona
// dibuja una línea rápida. Volver sobre lo pintado no da más cobertura.
const notaShodo = (guia, tinta) => {
  const modelo=samp(guia,.018);
  let largo=0;
  for (let j=1;j<tinta.length;j++) {
    largo+=Math.hypot(tinta[j][0]-tinta[j-1][0],tinta[j][1]-tinta[j-1][1]);
  }
  if (largo<.035 || largo>4) return 0;
  const distancia=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const primero=guia[0], ultimo=guia[guia.length-1];
  const salida=distancia(primero,tinta[0]), llegada=distancia(ultimo,tinta[tinta.length-1]);
  if (salida>.25 || llegada>.25) return 0;
  const cubierto=new Uint8Array(modelo.length);
  let n=0, errores=0, desvio=0, retroceso=0, avance=0;
  for (const p of samp(tinta,.015)) {
    let d=Infinity, pos=0;
    for (let j=0;j<modelo.length;j++) {
      const r=distancia(p,modelo[j]);
      if (r<.064) cubierto[j]=1;
      if (r<d) { d=r; pos=j; }
    }
    if (pos<avance-4) retroceso++;
    avance=Math.max(pos,avance);
    desvio+=Math.max(0,d-.026);
    if (d>.083) errores++;
    n++;
  }
  const cobertura=cubierto.reduce((a,b)=>a+b,0)/modelo.length;
  const extremos=Math.max(0,salida-.075)+Math.max(0,llegada-.075);
  return Math.max(0,cobertura*(1-(errores+retroceso*.8+desvio*4)/n)-extremos*1.25);
};
// Pasada corta de tinta. Redondea el temblor de la mano, conserva los
// extremos y los ángulos. La calificación siempre usa el gesto real.
const pincelShodo = tinta => tinta.map((p,i) => {
  if (!i || i===tinta.length-1) return p;
  const a=tinta[i-1], b=tinta[i+1];
  if (Math.hypot(a[0]-b[0],a[1]-b[1])>.15) return p;
  return [(a[0]+p[0]*2+b[0])*.25,(a[1]+p[1]*2+b[1])*.25];
});
SOLO.shodo = { n: 'Pincel Maestro', e: '🖌️', noDress: true, d: 'Esto es <b>shodō</b>, la caligrafía japonesa. Con el dedo, <b>sigue las flechas</b> del punto rojo al verde. Mientras más parejo, más tinta dorada. ¡Son 5 kanji fáciles y aprendes qué significan!', how: () => 'Del rojo al verde',
  run: async (S0, premio = () => {}, mando) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#f4ead2', '#faf3e4', '#fffaf2'], 0xd9cb8e, false, 'yuki', { fujiTh: .2, parts: 'snow', area: [10, 7, 10], c: new (T().Vector3)(0, 0, -12), floorCol: '#eef1f6', groundCol: '#f2f4f8' }); dojo(sc, lx); const PA = G.FZ_PRA, PB = PA ? PA.bag() : null; if (PA) PA.shodoDesk(PB, sc, 0, .3); else table(sc, 2.4, 1.2, 0, .3);
    mon.position.set(-1.9, 0, 1); mon.rotation.y = Math.PI * .8; st.look(new TH.Vector3(0, 1.2, 0), 5, 2); st.camP.copy(st.camT);
    const wrap = div(PA ? 'fzpa-sheet' : 'fzp-paper', ''); if (!PA) wrap.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-40%);z-index:6;background:#fffdf5;border-radius:10px;box-shadow:0 10px 30px #0004;border:8px solid #6b4423;touch-action:none';
    const S = 460, cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = S * dpr; cv.style.cssText = `width:${S}px;height:${S}px;display:block;touch-action:none`; let felt = wrap; if (PA) { felt = document.createElement('div'); felt.className = 'felt'; wrap.appendChild(felt); } felt.appendChild(cv); const g = cv.getContext('2d'); g.scale(dpr, dpr);
    wrap.style.transform='translate(-50%,-50%)';
    // El lienzo conserva su resolución. El tamaño CSS sigue el área
    // disponible sin perder la tinta al girar o cambiar de ventana.
    cv.style.width=cv.style.height='min(82vw, 56vh, 460px, calc(100vw - 68px), max(120px, 100vh - 256px))';
    st.toma?.lienzos?.([cv]);
    let bgC = null; if (PA) { bgC = document.createElement('canvas'); bgC.width = bgC.height = S; PA.washiCanvasBg(bgC.getContext('2d'), S); const bn = document.createElement('div'); bn.className = 'bunchin'; bn.innerHTML = '<i></i>'; wrap.appendChild(bn); }
    const brush = PA ? document.createElement('div') : null; if (brush) { brush.className = 'fzpa-brush'; brush.innerHTML = PA.brushSVG; wrap.appendChild(brush); }
    const tip = (p) => { if (!brush) return; if (!p) { brush.style.opacity = 0; return; } const off = felt.offsetLeft + cv.offsetLeft, offT = felt.offsetTop + cv.offsetTop; brush.style.opacity = 1; brush.style.left = (off + p[0] * cv.clientWidth - 8) + 'px'; brush.style.top = (offT + p[1] * cv.clientHeight - 104) + 'px'; };
    const cap = document.createElement('div'); if (PA) cap.className = 'fzpa-cap'; else cap.style.cssText = 'position:absolute;left:0;right:0;bottom:-46px;text-align:center;font:800 28px "Baloo 2",system-ui;color:#5a2a12;text-shadow:0 2px 0 #fff'; wrap.appendChild(cap);
    // Una sola punta de pincel. Si iOS cancela el gesto, permite repetir
    // sin consumir el trazo ni mezclar coordenadas de otra mano.
    let pts = null, pointer = null, res = null;
    // Cada trazo arranca en el punto rojo. El jugador decide la forma,
    // la longitud y el momento de levantar la punta, igual que con el dedo.
    let fromPad = false;
    const pen = dt => {
      const pad = mando.read();
      if (pointer !== null || res || !guide) return;
      if (!pad) {
        if (fromPad) { fromPad = false; pts = null; tip(null); paint(); }
        return;
      }
      if (pad.press) { fromPad = true; pts = [guide[0].slice()]; ink(); }
      if (!fromPad) return;
      if (!pad.held) {
        fromPad = false;
        tip(null);
        if (trazo()) res = pts;
        else { pts = null; paint(); }
        return;
      }
      if (pad.x || pad.y) {
        const p = pts[pts.length - 1], step = .52 * Math.min(.07, dt);
        const axis = x => Math.max(0, Math.min(1, x));
        const x = axis(p[0] + pad.x * step), y = axis(p[1] + pad.y * step);
        if (pts.length < 512 && Math.hypot(x - p[0], y - p[1]) >= .001) { pts.push([x, y]); ink(); }
      }
    };

    // Dos lecturas bastan para una recta rápida. Un toque o temblor
    // sin desplazamiento no consume el intento.
    const trazo=()=>pts.some(p=>Math.hypot(p[0]-pts[0][0],p[1]-pts[0][1])>.035);
    const mv = e => {
      if (e.pointerId !== pointer) return;
      const r = cv.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      const anterior=pts[pts.length-1];
      if (anterior && Math.hypot(x-anterior[0],y-anterior[1])<.004) return;
      if (pts.length>=512) return;
      pts.push([x,y]);
      ink();
    };
    cv.addEventListener('pointerdown', e => {
      if (!guide || res || fromPad || pointer !== null || bot(S0)) return;
      pointer = e.pointerId;
      if (cv.setPointerCapture) cv.setPointerCapture(pointer);
      pts = [];
      mv(e);
    });
    cv.addEventListener('pointermove', mv);
    const up = e => {
      if (e.pointerId !== pointer) return;
      if(e.type==='pointerup') mv(e);
      pointer = null;
      tip(null);
      if (e.type === 'pointerup' && trazo()) res = pts;
      else { pts = null; paint(); }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('lostpointercapture', up);
    let done = [], guide = null, sello = 0, num = 0;
    const paint = () => { g.clearRect(0, 0, S, S); if (bgC) g.drawImage(bgC, 0, 0, S, S); g.strokeStyle = PA ? '#e0b8a8' : '#e8d9b8'; g.lineWidth = 1; g.strokeRect(S * .05, S * .05, S * .9, S * .9); g.beginPath(); g.moveTo(S / 2, S * .05); g.lineTo(S / 2, S * .95); g.moveTo(S * .05, S / 2); g.lineTo(S * .95, S / 2); g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]);
      g.lineCap = g.lineJoin = 'round'; if (PA) done.forEach(([pl, q]) => PA.brushStroke(g, pl, S, S * .075, q > .7 ? '#b8860b' : '#141414', q > .7)); else done.forEach(([pl, q]) => { g.strokeStyle = q > .7 ? '#b8860b' : '#1a1a1a'; g.lineWidth = S * .075; g.beginPath(); pl.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)); g.stroke(); });
      if (sello) {
        // Hanko de flor de ciruelo al completar el signo.
        g.save(); g.translate(.887*S,.114*S); g.rotate(-.095); g.scale(S,S);
        g.fillStyle='#bc3524'; g.fillRect(-.05,-.05,.1,.1);
        g.lineWidth=.004; g.strokeStyle='#ffe8bd'; g.strokeRect(-.042,-.042,.084,.084);
        g.fillStyle='#ffe8bd';
        for (let i=0;i<5;i++) {
          g.rotate(2*Math.PI/5); g.beginPath(); g.arc(0,-.022,.012,0,Math.PI*2); g.fill();
        }
        g.beginPath(); g.arc(0,0,.007,0,Math.PI*2); g.fill();
        g.restore();
      }
      if (guide) { g.strokeStyle = PA ? 'rgba(200,60,40,.22)' : '#cfcfcf'; g.lineWidth = S * .09; g.beginPath(); guide.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)); g.stroke(); g.fillStyle = '#e0262e'; g.beginPath(); g.arc(guide[0][0] * S, guide[0][1] * S, S * .04, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 ${Math.round(S * .045)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(num), guide[0][0] * S, guide[0][1] * S + 1);
        // Una pluma por tramo, incluido el codo de montaña. Se dibuja con la guía, no por fotograma.
        g.save(); g.scale(S, S);
        g.lineWidth = .009; g.strokeStyle = '#983f38';
        for (let i = 1; i < guide.length; i++) {
          const [x, y] = guide[i-1], [u, v] = guide[i];
          g.save(); g.translate((x+u)/2,(y+v)/2); g.rotate(Math.atan2(v-y, u-x));
          g.beginPath(); g.moveTo(-.012,-.017); g.lineTo(.009,0); g.lineTo(-.012,.017); g.stroke();
          g.restore();
        }
        const [u, v] = guide[guide.length - 1];
        g.beginPath(); g.arc(u,v,.03,0,2*Math.PI); g.fillStyle = '#04775c'; g.fill();
        // Anillo final y sello con el sentido del primer trazo.
        g.beginPath(); g.arc(u,v,.047,0,Math.PI*2); g.strokeStyle='#197a56'; g.lineWidth=.008; g.stroke();
        if(!pts?.length){
          g.beginPath(); g.arc(guide[0][0],guide[0][1],.055,0,Math.PI*2);
          g.strokeStyle='#c13f36'; g.lineWidth=.012; g.stroke();
        }
        g.lineWidth = .006; g.strokeStyle = '#fff9d8'; g.stroke();
        g.restore();
      } };
    const ink = () => { paint(); if (!pts || !pts.length) return; if (PA) { PA.brushStroke(g, pts, S, S * .07, '#141414'); tip(pts[pts.length - 1]); return; } g.strokeStyle = '#1a1a1a'; g.lineWidth = S * .07; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S)); g.stroke(); };
    let complete = 0, partial = 0; const qs = []; const tg = PA && innerWidth < innerHeight * .8 ? { set() { }, place() { }, rm() { } } : F.tags(st, [mon], 'sm'); const BI = PA ? PA.ICO.brush : 'Kanji'; tg.set(0, BI + ' 0/5'); tg.place(); const ck = F.clock(60); await C.countdown();
    // Misma fuente de tiempo que los otros premios. Safari no descuenta los minutos en segundo plano.
    let timeUp = false, elapsed = 0;
    const tick = (_, dt) => {
      elapsed += dt;
      ck.set(Math.min(60, elapsed));
      timeUp = elapsed >= 60;
    };
    st.upd.push(tick);
    for (let k = 0; k < KJ.length && !timeUp; k++) { const [ch, rd, mean, strokes] = KJ[k]; done = []; sello=0; cap.innerHTML = `${ch} · <span style="color:#c8202a">${rd}</span>`; let sum = 0, repaso=(st.edicion==='s:shodo') ? 2 : 1;
      for (let j = 0; j < strokes.length && !timeUp; j++) { premio((qs.reduce((a, b) => a + b, 0) / KJ.length - .35) / .5, 'Trazo ' + (j + 1) + '/' + strokes.length);
        guide = strokes[j]; num = j + 1; pts = null; res = null; paint();
        if (bot(S0)) { await sleep(rnd(400, 900)); const sp = samp(guide,.028), nz=rnd(.014,.05)*rival.error;
          const margen=.056*rival.error, ox=rnd(-margen,margen), oy=rnd(-margen,margen);
          const arco=rnd(-1,1);
          pts=[];
          for (const [x,y] of sp) {
            if (timeUp) break;
            const t=pts.length/(sp.length-1);
            const pulso=nz*Math.sin(t*Math.PI)*arco;
            pts.push([x+ox+pulso,y+oy+pulso*Math.cos(t*5)]);
            ink(); await sleep(25);
          }
          if (!timeUp) res=pts;
          tip(null); }
        await F.runLoop(st, (t, dt) => { if (mando) pen(dt); return res || timeUp; }); if (!res) break; const q = notaShodo(guide,res);
        st.grada?.dar(0,q<.4?'pena':q>.85?'triunfo':q>.7?'alegria':'atento');
        // Una pincelada incompleta por signo se puede rehacer conservando
        // las trazadas correctamente. El reloj sigue contando durante el aviso.
        if(repaso && q<.4 && !timeUp) {
          repaso--; guide=null; tip(null);
          mon.userData.mood?.('wow',.52);
          premio((qs.reduce((a,b)=>a+b,0)/KJ.length-.35)/.5,'Del rojo al verde');
          await st.tween(540,()=>{});
          j--;continue;
        }
        sum += q; done.push([pincelShodo(res), q]); guide = null; paint(); C.tone(q > .7 ? 880 : 520, 0, .15, 'sine', .07); if (q > .7) st.burst(mon.position.clone().setY(1.8), ['#ffd45a', '#fff'], 8, { spd: 2 }); }
      const q = sum / strokes.length; qs.push(q);
      premio((qs.reduce((a, b) => a + b, 0) / KJ.length - .35) / .5, 'Signo ' + (k + 1) + '/' + KJ.length, q > .7);
      if (done.length !== strokes.length) { partial = done.length; break; }
      sello=1; paint();
      st.toma?.punto?.(0,ch+' · '+mean,6);
      if(k===KJ.length-1)st.toma?.cerrar?.(240);
      mon.userData.mood?.(q>.7?'smile':'focus',1.15);
      complete++; tg.set(0, `${BI} ${complete}/5`); tg.place(); const nS = q > .75 ? 3 : q > .5 ? 2 : 1; cap.innerHTML = `${ch} = <b>${mean}</b> ${PA ? [0, 1, 2].map(k => PA.ICO.star(k < nS)).join('') : nS+' de 3'}`; if (K.speak) try { K.speak(rd, 'ja'); } catch (e) { } act(mon, q > .5 ? 'cheer' : 'wave', 1.2); if (q > .5) C.sfx.coin(2); await sleep(1300); }
    const iTick = st.upd.indexOf(tick); if (iTick >= 0) st.upd.splice(iTick, 1); ck.rm(); wrap.remove(); tg.rm(); const avg = qs.reduce((a, b) => a + b, 0) / KJ.length; return finish(C, premio, mon, (avg - .35) / .5, `${complete}/${KJ.length} kanji completos${partial ? ' · ' + partial + (partial === 1 ? ' trazo' : ' trazos') + ' del siguiente' : ''}`); } };

// ================= 9) Té sin Derramar — equilibrio =================
const CUP = '<svg class="fzp-tag-cup" viewBox="0 0 16 14"><path d="M2 3h12l-1.4 8.2a2 2 0 0 1-2 1.8H5.4a2 2 0 0 1-2-1.8z" fill="#7f9a6a" stroke="#3a281a" stroke-width="1.2"/><ellipse cx="8" cy="3" rx="6" ry="1.4" fill="#c9c84a" stroke="#3a281a" stroke-width="1"/></svg>';
SOLO.bandeja = { n: 'Té sin Derramar', e: '🍵', noDress: true, d: 'Lleva el <b>té</b> al jardín. Mantén pulsada la dirección iluminada y <b>suelta cuando la burbuja vuelva al verde</b>. Las hojas avisan del viento. Si te inclinas demasiado, se derramará el té. Tras una ráfaga, aguanta un segundo en el centro y recuperarás hasta un 2%.', how: () => 'Mantén ◀ ▶ y suelta en el verde',
  run: async (S0, premio = () => {}) => {
    const rival = G.FZ_PULSO_PUESTO(S0);
    const { sc, mon, C, F, TH, st, lx } = await scene(S0, ['#cfeaff', '#e9f6ff', '#fffaf0'], 0x7fb069, false, 'aki', { c: new (T().Vector3)(0, 0, -16), follow: true, area: [12, 7, 20] }); const PT = G.FZ_PARTS;
    tallerPremio(sc,'bandeja');
    const LEN = 34; for (let k = 0; k < 30; k++) { const s2 = mesh(new TH.CylinderGeometry(rnd(.35, .45), .45, .12, 9), Mt(0xb8b0a0, { flatShading: true })); s2.position.set(Math.sin(k * .5) * .3, .06, -k * 1.2); sc.add(s2); }
    if (lx) { const L = LU(), mp = [], pn = [], bs = []; for (let z = 2; z > -LEN - 6; z -= 2.6) [-1, 1].forEach(sx => { const r0 = Math.random(); if (r0 < .25) L.toro(lx, sx * rnd(2.2, 2.8), z, 1); else (r0 < .45 ? pn : r0 < .65 ? bs : mp).push([sx * rnd(3.6, 5.2), z + rnd(-1, 1), rnd(.8, 1.05)]); });
      L.forest(lx, 'maple', mp, { cols: L.MOMIJI }); L.forest(lx, 'pine', pn); L.forest(lx, 'bush', bs); L.forest(lx, 'maple', L.scatter(lx, 14, -1.4, 1.4, 9, 18, 1.2, 1.6), { cols: [0xe8a03a, 0xd9842a, 0xc86a2a, 0x9aa04a] });
      L.lake(lx, -5.2, -12, 4.6, 6, { deep: '#1f4a4a', y: .03, refl: .3 }); const TP = G.FZ_TEMPLO, hs = TP && TP.ginkakuji ? TP.ginkakuji() : PT.hall(4, 3); hs.position.set(0, 0, -LEN - 6); sc.add(hs); L.bamboo(lx, L.scatter(lx, 26, -1.5, 1.5, 7, 12, .8, 1.1).filter(([x]) => Math.abs(x) > 4.5)); }
    else { for (let z = 2; z > -LEN - 6; z -= 3.2) [-1, 1].forEach(sx => { const o = Math.random() < .35 ? PT.lanternStone(1) : Math.random() < .5 ? PT.pine(rnd(1, 1.4)) : PT.tree(true, rnd(1, 1.3)); o.position.set(sx * rnd(2.4, 3.6), 0, z + rnd(-1, 1)); sc.add(o); });
    const pond = mesh(new TH.CircleGeometry(2.2, 24), Mt(0x6fc3ff, { roughness: .1 })); pond.rotation.x = -Math.PI / 2; pond.position.set(-4.5, .03, -12); sc.add(pond); const house = PT.hall(4, 3); house.position.set(0, 0, -LEN - 4); sc.add(house); }
    const B = G.FZ_BANDEJA(TH), tray = B.g; sc.add(tray); // bandeja premium (fiesta-bandeja.js): obon de laca, kyūsu, yunomi, té que se mueve, vapor
    const lvl = div('fzp-meter fzp-tea', '<em></em><i></i><u></u><b></b>'), zone = lvl.querySelector('i'), bub = lvl.querySelector('b'); zone.style.cssText = 'left:30%;width:40%';
    // La marca de cobre anticipa dos décimas de balance. Cerca del
    // centro se puede dar un toque fino en vez de sobrecorregir.
    const guia=document.createElement('span');
    guia.style.cssText='position:absolute;z-index:2;top:50%;height:135%;width:5px;transform:translate(-50%,-50%);border:1px solid #643133;border-radius:4px;background:#ffdf87;pointer-events:none';
    lvl.appendChild(guia);
    const balance = div('fzp-balance', '<strong></strong><i></i>');
    const brisa = div('fzp-rafaga','<svg width="82" height="32" viewBox="0 0 82 32" aria-hidden="true"><g fill="none" stroke="#fff5cd" stroke-width="3.4" stroke-linecap="round"><path d="M6 10h37a4 4 0 1 0-4-4M18 22h28a4 4 0 1 1-4 4M2 16H75m-9-8 10 8-10 8"/></g></svg>');
    brisa.hidden=true;
    let recuperado=0, peligro=false;
    const cue = balance.querySelector('strong'), recoveryBar = balance.querySelector('i');
    const hold = [0, 0], pad = buttons(['◀', '▶'], () => {});
    pad.box.style.justifyContent = 'space-between';
    pad.btns.forEach((b, k) => {
      b.style.minWidth = '110px';
      b.addEventListener('pointerdown', e => {
        try { b.setPointerCapture(e.pointerId); } catch (_) {}
        hold[k] = 1;
      });
      const up = () => { hold[k] = 0; };
      for (const evt of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) b.addEventListener(evt, up);
    });
    const reset = () => { hold[0] = hold[1] = 0; pad.btns.forEach(b => b.classList.remove('hit')); };
    addEventListener('blur', reset);
    const kd = (e) => { if (e.key === 'ArrowLeft') hold[0] = e.type === 'keydown' ? 1 : 0; if (e.key === 'ArrowRight') hold[1] = e.type === 'keydown' ? 1 : 0; }; addEventListener('keydown', kd); addEventListener('keyup', kd);
    let a = 0, z = 1, teaL = 100, steady = 0, recovery = false, saved = 0, gust = 0, gT = 3, gDir = 1, warn = null, bt = 0; mon.position.set(0, 0, z); mon.rotation.y = Math.PI; const tg = F.tags(st, [mon], 'sm fzp-score');
    const mira=new TH.Vector3(), seguir=()=>st.look(mira.set(mon.position.x*.5,1.1,z-1.6),6.4,4);
    mon.position.y=.12;
    const colocar=apoyoDelTe(mon,tray);
    colocar(0); seguir(); st.camP.copy(st.camT);
    const OK = .3, LIM = .55; await C.countdown(); const ck = F.clock(25);
    await F.runLoop(st, (t, dt) => { ck.set(t); z-=dt*1.35;
      const paso=-z/1.2;
      mon.position.set(Math.sin(paso*.5)*.3,.12+.041*Math.pow(Math.sin(Math.PI*paso),2),z);
      gT-=dt;
      recuperado=Math.max(0,recuperado-dt);
      if (gT<1.25 && !warn) {
        gDir=(st.edicion==='s:bandeja') ? -gDir : Math.random()<.5?-1:1; warn=1;
        st.grada?.dar(0,'susto');
        brisa.hidden=false; brisa.firstChild.style.transform='scaleX('+gDir+')';
        B.gust(sc,gDir,new TH.Vector3(mon.position.x,1.4,z-.6));
        C.tone(520,0,.25,'sine',.025);
      }
      if (gT<=0) {
        recovery=true; steady=0;
        // Las primeras ráfagas permiten aprender la corrección. La última
        // aún se puede contrarrestar sin mantener el botón desde el aviso.
        gust=gDir*(.77+Math.min(.52,t*.022));
        gT=(st.edicion==='s:bandeja') ? 2.85 : rnd(3.2,4.6); warn=null; brisa.hidden=true;
      }
      gust*=Math.pow(.25,dt);
      const drift = .32 * Math.sin(t * .9) + .22 * Math.sin(t * 2.3 + 1) + gust, inp = hold[1] - hold[0];
      if (rival) { bt -= dt; if (bt <= 0) { bt = rnd(.22, .43)*rival.error; const e2 = a + drift * .15; hold[0] = e2 > .2 ? 1 : 0; hold[1] = e2 < -.2 ? 1 : 0; if (Math.random() < .3) { hold[0] = hold[1] = 0; } } }
      // Frenado suave al soltar cerca del centro. Las ráfagas siguen
      // exigiendo una corrección y nunca se compensa una caída libre.
      const freno=!inp && Math.abs(a)<OK ? a*.64*(1-Math.abs(a)/OK):0;
      const corrige=inp*a<0 && Math.abs(a)<OK;
      // El testigo incluye la corrección mantenida. Cerca del centro
      // se dosifica la fuerza para no volcar el té al cruzar la horizontal.
      const fuerza = corrige ? .48 + .47*Math.abs(a)/OK : .95;
      const velocidad = drift+inp*fuerza-freno;
      a+=velocidad*dt;
      const pronostico=a+velocidad*.24;
      guia.style.left=Math.max(1,Math.min(99,50+(pronostico)/.75*50))+'%';
      guia.style.background=Math.abs(pronostico)>LIM?'#ff785b':'#ffdf87'; a = Math.max(-.75, Math.min(.75, a));
      if (peligro!==(Math.abs(a)>LIM)) {
        peligro=!peligro;
        if (peligro) { st.grada?.dar(0,'pena'); mon.userData.mood?.('wow',.48); }
      }
      if (Math.abs(a) > LIM) { teaL = Math.max(0, teaL - dt * 22); if (Math.random() < dt * 24) B.spill(sc, a, 2); if (Math.random() < dt * 4) C.tone(260, 0, .06, 'sine', .04); }
      if (recovery) {
        steady = Math.abs(a) <= OK && Math.abs(gust) < .5 ? steady + dt : 0;
        if (steady >= 1) {
          recovery = false;
          const gain = Math.min(2, 100 - teaL);
          teaL += gain; saved += gain;
          st.toma?.punto?.(0,'Té al '+Math.round(teaL)+' %',4);
          st.grada?.dar(0,gain?'triunfo':'alegria');
          if (gain>0) { C.sfx.coin(1); recuperado=.92; }
          mon.userData.mood?.('smile',.7);
        }
      }
      mon.rotation.z=-a*.15; colocar(a); B.set(teaL / 100); B.tick(t, dt, a); bub.style.left = (50 + a / .75 * 50) + '%'; lvl.classList.toggle('bad', Math.abs(a) > LIM);
      // Distinguir el sentido del viento del botón que devuelve el té al centro.
      const side = Math.abs(a)>OK ? (a>0?0:1) :
        warn && gT<.24 && a*gDir>-.12 ? (gDir>0?0:1) : -1;
      pad.btns.forEach((b, i) => b.classList.toggle('fzp-counter', side === i));
      balance.hidden = !warn && !recovery && !recuperado && side<0;
      // Si la bandeja ya cae hacia el lado opuesto a la próxima ráfaga,
      // la corrección actual tiene prioridad. Evitar pedir ambos botones.
      const prompt=side>=0 ? (side?'Pulsa derecha':'Pulsa izquierda') :
        inp?'¡Suelta!':warn?'Se acerca el viento':recuperado?'¡Té recuperado!':'Mantén el centro';
      if (cue.textContent !== prompt) cue.textContent = prompt;
      recoveryBar.style.transform = 'scaleX(' + (warn ? Math.max(0, 1 - gT / 1.25) : Math.min(1, steady)) + ')';
      premio((teaL - 25) / 65, Math.abs(a) > OK ? (a > 0 ? 'Izquierda' : 'Derecha') : warn ? '¡Viento!' : 'En equilibrio', Math.abs(a) <= OK && !warn);
      tg.set(0, `${CUP} ${Math.round(teaL)}%${recovery && steady > 0 ? ' · Equilibrio ' + Math.min(100, Math.floor(steady * 100)) + '%' : ''}`); tg.place(); seguir(); st.camP.lerp(st.camT, 1 - Math.exp(-13.4 * dt)); return t > 25; });
    removeEventListener('blur', reset); brisa.remove(); balance.remove(); ck.rm(); pad.off(); lvl.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); B.clear(); tg.rm();
    return finish(C, premio, mon, (teaL - 25) / 65, `Té restante ${Math.round(teaL)}% · Recuperado ${Math.round(saved)}%`, { recoger:k=>colocar(a*(1-k)) }); } };

// El marcador sigue la fracción que usa prizeSpace, incluso si hay penalizaciones.
// No participa en la escena 3D ni añade un segundo bucle de animación.
// Los minijuegos reciben una lista de longitud uno. El índice del tablero
// puede ser 1, 2 o 3. gamepad.js identifica los controles por el color --c.
const plazaPremio = (S0, id) => {
  const player = S0.pl[0], i = (G._fz?.() || S0).pl.indexOf(player);
  if (i < 0) return;
  if (['grulla','bandeja','omikuji'].includes(id)) {
    // Los botones sin retrato se ofrecen a todos los mandos de la mesa.
    // Conservamos la pausa y el tacto, pero sólo juega el dueño del turno.
    const previo = G._gpOwn;
    const reservar = j => j !== i || !!previo?.(j);
    G._gpOwn = reservar;
    return () => { if (G._gpOwn === reservar) G._gpOwn = previo; };
  }
  if (!i || bot(S0) || id === 'bonsai' || id === 'shodo') return;
  const color = G._fzCOLS?.[i], host = ov();
  if (!color || !host || !window.MutationObserver) return;
  // Se inserta después de preparar la escena, antes de la cuenta atrás.
  // No sondear el DOM en cada fotograma de la partida.
  const observer = new MutationObserver(() => {
    const pad = host.querySelector('.fz-pads .fz-pad.tap, .fz-pads .fz-pad2');
    if (!pad) return;
    pad.style.setProperty('--c', color);
    observer.disconnect();
  });
  observer.observe(host, { childList: true });
  return () => observer.disconnect();
};

for (const id of ['shateki', 'kingyo', 'takoyaki', 'kakigori', 'yabusame', 'suzu', 'temizu', 'mochimaki', 'omikuji', 'toro', 'grulla', 'bonsai', 'shodo', 'bandeja']) {
  const game = SOLO[id];
  if (!game) continue;
  const run = game.run, propio = game.ownEnd;
  game.run = async function (S0) {
    game.ownEnd = propio;
    let hud, label, tier, rail, last, level, action, key;
    const update = (score, text, active = false) => {
      if (!hud) {
        hud = div('fzp-track fzp-track-' + id, '<b></b><span><i></i></span><small></small>');
        label = hud.querySelector('b');
        S0.st.grada?.colocar(0,hud);
        rail = hud.querySelector('i');
        tier = hud.querySelector('small');
        if (id === 'toro' || id === 'mochimaki') {
          const portrait = ov().querySelector('.fz-pad2 img:not(.fz-gl)');
          const who = S0.pl[0].c.pj;
          if (portrait && who && X().pjCut) portrait.src = X().pjCut(who);
        }
        if (['shateki', 'kingyo', 'takoyaki', 'kakigori', 'yabusame', 'suzu', 'temizu'].includes(id)) {
          key = ov().querySelector('.fz-pad.tap');
          if (key) {
            action = key.querySelector('b');
            const portrait = key.querySelector('img:not(.fz-gl)');
            const who = S0.pl[0].c.pj;
            if (portrait && who && X().pjCut) portrait.src = X().pjCut(who);
            key.classList.add('fzp-key');
          }
        }
      }
      if (label.textContent !== text) label.textContent = text;
      if (active !== level) {
        S0.st.grada?.fase(0,active?'atento':'reposo');
        hud.classList.toggle('fzp-now', active);
        if (key) key.classList.toggle('fzp-go', active);
        level = active;
      }
      if (action) {
        const press = active ? text : 'Espera';
        if (action.textContent !== press) action.textContent = press;
      }
      const value = Math.floor(Math.max(0, Math.min(1, score)) * 100);
      if (value === last) return;
      if (last!=null) S0.st.grada?.dar(0,value<last?'pena':value>=70?'triunfo':'alegria');
      last = value;
      rail.style.transform = 'scaleX(' + value / 100 + ')';
      hud.classList.toggle('menor', score >= .35);
      hud.classList.toggle('mayor', score >= .7);
      tier.textContent = metaPremio(id,score);
    };
    update.cierre = (mon, score, msg, ms, plano) => {
      hud?.remove();
      return cierrePremio(S0.st,id,mon,score,msg,ms,plano);
    };
    const mando = id === 'bonsai' || id === 'shodo' ? mandoDe(S0) : null;
    const soltar = plazaPremio(S0, id);
    try {
      const score = await run.call(this, S0, update, mando);
      // playSub festeja cualquier valor positivo. Bajo el umbral del
      // premio menor ya hubo cierre propio. Conservar el resultado exacto.
      if (score > 0 && score < .35) game.ownEnd = true;
      return score;
    } finally {
      soltar?.();
      if (hud) hud.remove();
      if (mando) mando.close();
    }
  };
}

// nombres cortos con chiste (el registro de fiesta-minis3 pone los suyos con setTimeout; estos ya vienen con nombre final)
})();
