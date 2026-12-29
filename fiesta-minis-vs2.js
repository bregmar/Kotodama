// Kotodama: duelos 1 contra 1 de la Fiesta Kotodama (casilla VS), tanda 3. Diseños propios con cultura japonesa.
// Mecánicas nuevas que no usa ningún otro minijuego: deslizar el dedo (molinetes), reloj interno (zen),
// perseguir y escapar (onigokko) y buscar el distinto (maneki-neko). Usa las ayudas de fiesta-minis-vs.js (G.FZV).
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, V = () => G.FZV, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const ov = () => document.getElementById('fzov');
const now = () => performance.now();
// Los gestos y el tablero de nueve dibujos no caben en los cuatro botones
// automáticos de gamepad.js. Las plazas siguen siendo las de toda la partida,
// aunque se enfrenten, por ejemplo, los jugadores cuarto y segundo.
G.FZ_GPMAP = Object.assign(G.FZ_GPMAP || {}, {
  'd:kaze': { a:'Sigue las flechas del molinete' },
  'd:maneki': { a:'Enmarca un dibujo', b:['Elige el distinto'] }
});
const mandosDuelo = (S0, caja, paso) => {
  const mesa = G._fz?.() || S0;
  const plazas = S0.pl.map(p => p.kind === 'human' && !p.dev ? mesa.pl.indexOf(p) : -1);
  if (!G.GP || !navigator.getGamepads || plazas.every(i => i < 0)) return;
  const previo = G._gpOwn;
  const propio = i => caja.isConnected && i >= 0 && plazas.includes(i);
  G._gpOwn = propio;
  const lectura = plazas.map(() => ({ indice:-1, dir:-1, pulsa:false, visto:false }));
  const activo = b => b?.pressed || b?.value > .5;
  return {
    leer() {
      let k = 0;
      for (const e of lectura) e.visto = false;
      for (const gp of navigator.getGamepads()) {
        if (!gp) continue;
        const j = G.GP.playerOf(k++);
        if (j == null || j < 0) continue;
        const i = plazas.indexOf(j);
        if (i < 0) continue;
        const e = lectura[i], b = gp.buttons;
        e.visto = true;
        const x = activo(b[14]) ? -1 : activo(b[15]) ? 1 : gp.axes[0] || 0;
        const y = activo(b[12]) ? -1 : activo(b[13]) ? 1 : gp.axes[1] || 0;
        const ax = Math.abs(x), ay = Math.abs(y);
        // Histéresis. Una diagonal o el rebote de la palanca no cuentan dos veces.
        const dir = Math.max(ax, ay) < .36 ? -1 : Math.max(ax, ay) < .58 || Math.abs(ax - ay) < .15
          ? e.dir : ax > ay ? (x < 0 ? 3 : 1) : (y < 0 ? 0 : 2);
        const pulsa = activo(b[0]) || activo(b[1]) || activo(b[2]) || activo(b[3]);
        const nuevo = e.indice !== gp.index;
        if (nuevo || dir !== e.dir || pulsa !== e.pulsa) {
          paso(i, G.GP.famOf(gp), !nuevo && dir !== e.dir ? dir : -1, !nuevo && pulsa && !e.pulsa);
        }
        e.indice = gp.index; e.dir = dir; e.pulsa = pulsa;
      }
      lectura.forEach((e, i) => {
        if (!e.visto && e.indice !== -1) { e.indice = -1; paso(i, null, -1, false); }
      });
    },
    cerrar() { if (G._gpOwn === propio) G._gpOwn = previo; }
  };
};

// Último recurso si también empatan en la prueba adicional. Los controles se activan
// tras la señal, nunca se inventan puntos ni se cambia el tiempo del jugador.
const tapIcon = '<svg width="34" height="34" viewBox="0 0 36 36" role="img" aria-label="Pulsa"><circle cx="18" cy="18" r="15" fill="none" stroke="#fff5cf" stroke-width="3"/><circle cx="18" cy="18" r="8" fill="#fff8df"/></svg>';
const firstTap = async (S0, P) => {
  const H = V(), C = X();
  await C.banner('¡Siguen empatados!<small>Al ver «¡Ya!», pulsa antes que tu rival</small>', 1600);
  const taps = [Infinity, Infinity];
  let base = 0, last = 0, active = false;
  const off = H.vsPads(S0, [{ t: tapIcon }], i => { if (active && !window.kPause?.paused && !Number.isFinite(taps[i])) taps[i] = Math.round(base + Math.max(0, Math.min(50, now() - last))); });
  const signal = H.el('fzs-signal', 'Espera');
  try {
    await sleep(rnd(750, 1450)); signal.textContent = '¡Ya!'; C.tone(1046, 0, .13, 'sine', .09);
    active = true; last = now();
    const delays = P.map(p => p.cpu ? Math.round(G.FZ_T(p.cpu, rnd(360, 680))) : Infinity);
    await Z().runLoop(S0.st, t => {
      base = t * 1000; last = now();
      delays.forEach((d,i) => { if (base >= d) taps[i] = d; });
      return taps.some(Number.isFinite) || t >= 5;
    });
    return compare(taps[1], taps[0]);
  } finally { active = false; off(); signal.remove(); }
};
const podium = async (S0, P, tags, winner, juego) => {
  const w = winner < 0 ? await firstTap(S0, P) : winner;
  await V().winFx(S0.st, P, w, tags, juego);
  tags.rm(); return V().outcome(w);
};
const compare = (a, b) => a === b ? -1 : a > b ? 0 : 1;
const medal = text => `<span class="fzs-mark">${text}</span>`;
// escenario de lujo (fiesta-lujo.js)
const LU = () => G.FZ_LUJO && G.FZ_LUJO.on ? G.FZ_LUJO : null;
const LJ = (st, sc, pr, o) => { const L = LU(); return L ? L.world(st, sc, pr, o) : null; };

if (!document.getElementById('fzvs2-css')) { const s = document.createElement('style'); s.id = 'fzvs2-css'; s.textContent = `
.fz-tag.fzs-score{padding:4px 10px;background:linear-gradient(#353769,#141630);color:#fff7dc;border:2px solid var(--c);box-shadow:inset 0 0 0 1px #ffffff38,0 3px 0 #0d102a;font:800 clamp(13px,1.6vw,17px)/1.24 system-ui;font-variant-numeric:tabular-nums}
.fz-tag.fzs-score strong{color:#ffe186}
#fzov .fzs-meta{position:absolute;pointer-events:none;top:calc(env(safe-area-inset-top) + clamp(44px,9vh,78px));left:50%;transform:translateX(-50%);white-space:nowrap;color:#fff4d6;background:linear-gradient(150deg,#36315b,#15142e);padding:6px 16px;border:2px solid #ffdd88;box-shadow:inset 0 2px #fffae338,0 4px #17112d;border-radius:25px;font:800 clamp(14px,2vmin,18px)/1.2 system-ui;font-variant-numeric:tabular-nums}
#fzov .fzs-meta b{color:#ffde80}
#fzov .fzs-meta.fzs-marca{top:calc(env(safe-area-inset-top) + clamp(44px,8vh,80px));left:auto;right:12px;transform:none}
#fzov .fzs-meta i{display:block;position:relative;background:#ffffff36;border-radius:5px;height:5px;margin-top:5px;overflow:hidden}
#fzov .fzs-meta i::before{content:"";display:block;height:100%;transform-origin:left;transform:scaleX(var(--marca,0));background:linear-gradient(90deg,#63e2fa,#ffda83)}
#fzov.fz-has-top .fzs-meta{top:28%}
#fzov .fzs-time.fzs-zen{top:calc(env(safe-area-inset-top) + clamp(88px,16vh,142px));min-width:1.3em;text-align:center;border-radius:32px;padding:6px 18px;pointer-events:none}
.fzs-time.fzs-zen{border:3px solid #ffdb86;color:#fff7d8;background:linear-gradient(#313762,#111534);font:900 clamp(23px,4.2vw,42px)/1.2 system-ui;font-variant-numeric:tabular-nums;box-shadow:0 4px #100b25}
.fzs-signal{position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);background:#143547;color:#fff;border:3px solid #ffda82;box-shadow:0 5px #111533;border-radius:32px;padding:10px 30px;font:900 24px system-ui;pointer-events:none}
.fzs-score .fzs-mark{display:inline-block;border-radius:10px;background:#ffdb74;color:#221739;padding:1px 6px}
@media(prefers-reduced-motion:no-preference){.fzs-score .fzs-mark,.fzs-grid.fzs-img button.good{animation:fzsPrize .38s ease-out}}
@keyframes fzsPrize{45%{transform:scale(1.12)}}
.fzs-zone{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 12px);width:min(44vw,340px);height:200px;pointer-events:auto;touch-action:none;z-index:6;border:4px dashed var(--c);border-radius:26px;background:#ffffff26;box-sizing:border-box}
.fzs-zone.l{left:10px}.fzs-zone.r{right:10px}.fzs-zone.full{left:calc(50% - min(22vw,170px))}
.fzs-zone .hint{position:absolute;bottom:12px;left:0;right:0;text-align:center;font:900 18px system-ui;color:#fff;text-shadow:0 2px 4px #0008;pointer-events:none}
.fzs-zone[data-gesto] .big{opacity:1;display:grid;place-items:center;top:22%}
.fzs-zone[data-gesto] .big .kz-a{height:58px;width:58px;background:#251e4e;border:3px solid #ffe3ac;color:#ffd55a;border-radius:50%}
.fzs-zone[data-gesto] .hint{font:900 clamp(14px,2vmin,17px) system-ui;color:#ffefba;background:#251e4e;left:50%;right:auto;transform:translateX(-50%);border-radius:18px;padding:3px 10px;white-space:nowrap}
.fzs-zone.fzs-mando{background:radial-gradient(ellipse at 50% 35%,#40527cc9,#191d40ed),#17223c66}
.fzs-zone.fzs-mando[data-gesto] .big{top:37%}
.fzs-zone.fzs-mando .gph-on{display:none}
.fzs-mando .kz-cruz{position:absolute;left:50%;top:39%;width:116px;height:116px;transform:translate(-50%,-50%);filter:drop-shadow(0 4px 0 #101535)}
.fzs-mando .kz-cruz path{fill:#111d39;stroke:#98badd;stroke-width:1.6;stroke-linejoin:round}
.fzs-mando .kz-cruz .kz-tecla{fill:#bcd6ff;stroke:none}
.fzs-mando .kz-cruz .kz-ilumina{fill:#ffe26e;stroke:#ff983e;stroke-width:1}
.fzs-zone.fzs-mando[data-gesto] .hint{background:#ffeb93;color:#281d45;padding:4px 11px;letter-spacing:0;box-shadow:0 3px #ae6633}
.fzs-zone[data-gesto="-1"] .hint{color:white;background:#992e4b}
.fzs-zone .big{position:absolute;top:30%;left:0;right:0;text-align:center;font-size:52px;opacity:.55;pointer-events:none}
.fzs-seq{position:absolute;top:92px;display:flex;gap:6px;padding:6px 10px;border-radius:16px;background:#fff8ea;border:3px solid var(--c);font:900 34px system-ui;color:#222}
.fzs-seq.l{left:3vw}.fzs-seq.r{right:3vw}.fzs-seq span{width:40px;text-align:center;transition:.2s}.fzs-seq span.ok{color:#3cc47c;transform:scale(.8)}.fzs-seq span.nx{color:#e0262e;transform:scale(1.2)}
.fzs-seq.bad{animation:fzsShake .3s}@keyframes fzsShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.fzs-trail{position:fixed;width:16px;height:16px;margin:-8px;border-radius:50%;background:#111;pointer-events:none;z-index:8;opacity:.75;transition:opacity .4s}
.fzs-grid{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 12px);display:grid;grid-template-columns:repeat(3,62px);gap:6px;padding:8px;border-radius:18px;background:#fffd;border:4px solid var(--c);pointer-events:auto}
.fzs-grid.l{left:10px}.fzs-grid.r{right:10px}.fzs-grid button{height:62px;font-size:38px;border-radius:14px;border:2px solid #0002;background:#fff8ea;padding:0;touch-action:none}
.fzs-grid.off{filter:grayscale(1) brightness(.8)}.fzs-grid button.good{background:#c8f5d2}.fzs-grid button.bad{background:#ffc9c9}
@media (max-width:560px){.fzs-grid{grid-template-columns:repeat(3,50px);gap:4px;padding:5px}.fzs-grid button{height:50px;font-size:30px}.fzs-seq{font-size:26px}.fzs-seq span{width:30px}.fzs-seq.r{top:146px}}
/* Mario: las flechas de cada quien salen de SU lado, debajo de sus molinetes (fzs-mine la pone el juego cada cuadro) */
.fzs-seq.fzs-mine{top:0;left:0;right:auto;transform:none;box-shadow:0 4px 0 #0003}.fzs-seq.fzs-mine::before{content:'';position:absolute;left:var(--ax,50%);top:-12px;margin-left:-10px;border:10px solid transparent;border-top:0;border-bottom:12px solid var(--c)}
.fzs-seq.fzs-mine.up::before{top:auto;bottom:-12px;border-bottom:0;border-top:12px solid var(--c)}
@media (max-width:560px),(max-height:540px){.fzs-seq.fzs-mine{font-size:22px;gap:2px;padding:4px 6px}.fzs-seq.fzs-mine span{width:24px}}
.fzs-time{position:absolute;left:50%;top:92px;transform:translateX(-50%);font:900 46px 'Potta One',system-ui;color:#fff;text-shadow:0 3px 10px #000a;background:#0004;padding:4px 22px;border-radius:20px;transition:opacity .6s}

/* premium (2026-12-19): flechas en fichas de laca y oro, zona de deslizar de cristal */
.fzs-seq{background:linear-gradient(#2a1a12,#140b07);border:3px solid #e0b04a;box-shadow:0 0 0 3px var(--c),0 6px 14px #0006,inset 0 1px 0 #fff3;align-items:center;color:#f6e7c8}
.fzs-seq span{display:flex;align-items:center;justify-content:center;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a3426,#1d120c);box-shadow:inset 0 0 0 2px #a8802f;color:#e9dcc0}
.fzs-seq span .kz-a{width:70%;height:70%}.fzs-seq span.ok{color:#ffd45a;background:radial-gradient(circle at 35% 30%,#6b4c1c,#2a1a08);transform:scale(.82)}
.fzs-seq span.nx{color:#fff;background:radial-gradient(circle at 35% 30%,#ff6a5a,#b0161c);box-shadow:inset 0 0 0 2px #ffd45a,0 0 12px #ff5a4a;transform:scale(1.18)}
.fzs-seq span.kz-n{width:auto!important;border-radius:14px;padding:0 8px 0 2px;background:none;box-shadow:none;font:900 22px 'Potta One',system-ui;color:#ffd45a;gap:2px}.fzs-seq .kz-w{width:34px;height:34px}
@media(max-width:458px){
 .fzs-seq.fzs-mine{box-sizing:border-box;max-width:calc(50vw - 10px);gap:1vw;padding:5px 1.4vw}
 .fzs-seq.fzs-mine span{width:5.7vw;height:5.7vw;min-width:0}
 .fzs-seq.fzs-mine span.kz-n{font-size:4.4vw;padding:0 1vw 0 0}
 .fzs-seq.fzs-mine .kz-w{width:5vw;height:5vw}
}
@media(max-height:500px){.fzs-zone[data-gesto]{height:30vh}
 .fzs-zone[data-gesto] .big{top:6%}.fzs-zone[data-gesto] .big .kz-a{width:11vh;height:11vh}
 .fzs-zone[data-gesto] .hint{bottom:5%}}
.fzs-seq span.kz-done{background:none;box-shadow:none}.fzs-seq span.kz-done .kz-a{width:100%;height:100%}
.fzs-zone{border:3px solid #e0b04acc;background:radial-gradient(ellipse at 50% 30%,#ffffff2e,#0000001f);box-shadow:0 0 0 3px var(--c),inset 0 0 30px #0003;backdrop-filter:blur(2px)}
.fzs-zone .big{opacity:.75;font-size:0}.fzs-zone .hint{font-family:'Potta One',system-ui;letter-spacing:.5px}
.fzs-trail{width:20px;height:20px;margin:-10px;background:radial-gradient(circle,#fff,#ffd45a 45%,#ffd45a00 70%);opacity:.9}
@media (max-width:560px),(max-height:540px){.fzs-seq span{height:28px}.fzs-seq .kz-w{width:26px;height:26px}.fzs-seq span.kz-n{font-size:17px}}
`; document.head.appendChild(s); }

// tōrō de piedra (kasuga-dōrō): base, poste, chūdai, cámara del fuego con ventanas que brillan, techo hexagonal y hōju
const toroKit = (TH) => { const stone = new TH.MeshStandardMaterial({ map: stoneTex(TH), roughness: .92 });
  const fire = cvTex(TH, 256, 64, (c, w, h) => { c.fillStyle = '#8f8b80'; c.fillRect(0, 0, w, h); for (let k = 0; k < 6; k++) { const x = k * w / 6 + 8, ww = w / 6 - 16; const g = c.createRadialGradient(x + ww / 2, h * .55, 2, x + ww / 2, h * .55, 26); g.addColorStop(0, '#fff2b0'); g.addColorStop(.5, '#ffb03a'); g.addColorStop(1, '#a0420a'); c.fillStyle = g; if (k % 3 === 0) c.fillRect(x, 10, ww, h - 20); else { c.beginPath(); c.arc(x + ww / 2, h * .5, 12, 0, 7); c.fill(); } } });
  const emi = new TH.MeshStandardMaterial({ map: fire, emissive: 0xffffff, emissiveMap: fire, emissiveIntensity: .9, roughness: .8 });
  const moss = new TH.MeshStandardMaterial({ color: 0x5d6e3a, roughness: 1 });
  const G6 = (a, b, h, n = 6) => new TH.CylinderGeometry(a, b, h, n);
  return { stone, emi, moss, parts: [[G6(.36, .4, .12), 'stone', .06], [G6(.3, .34, .08), 'stone', .16], [G6(.1, .12, .52, 14), 'stone', .46], [G6(.28, .14, .13), 'stone', .78], [G6(.2, .2, .27), 'emi', .98], [G6(.46, .42, .05), 'stone', 1.14], [new TH.ConeGeometry(.42, .2, 6), 'stone', 1.26], [G6(.07, .09, .06, 10), 'stone', 1.38], [new TH.SphereGeometry(.075, 14, 10), 'stone', 1.45], [new TH.ConeGeometry(.05, .09, 10), 'stone', 1.53], [G6(.42, .46, .02, 14), 'moss', .01]] }; };
const toro = (TH, K) => { const g = new TH.Group(); K.parts.forEach(([geo, m, y]) => { const o = new TH.Mesh(geo, K[m]); o.position.y = y; o.castShadow = m !== 'moss'; o.receiveShadow = true; g.add(o); });
  // puntas del techo levantadas (warabi-de)
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, c = new TH.Mesh(K.curl || (K.curl = new TH.ConeGeometry(.035, .1, 6)), K.stone); c.position.set(Math.cos(a) * .44, 1.2, Math.sin(a) * .44); c.rotation.set(Math.sin(a) * -.9, 0, Math.cos(a) * .9); g.add(c); }
  const l = new TH.PointLight(0xffa040, .0, 2.2); g.userData.light = l; return g; };
// cerca de cuerda sagrada (shimenawa) sobre estacas, con papeles shide en zigzag
const ropeRing = (TH, R) => { const g = new TH.Group(); const rope = new TH.Mesh(new TH.TorusGeometry(R, .085, 10, 120), new TH.MeshStandardMaterial({ map: strawTex(TH, [40, 1]), roughness: .85 })); rope.rotation.x = Math.PI / 2; rope.position.y = .42; rope.castShadow = true; g.add(rope);
  const stake = new TH.MeshStandardMaterial({ map: woodTex(TH, '#7a5030', '#3e2410', 3), roughness: .8 }), sg = new TH.CylinderGeometry(.06, .07, .62, 8), cap = new TH.CylinderGeometry(.075, .06, .05, 8);
  const sh = cvTex(TH, 64, 128, (c, w, h) => { c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(8, 0); c.lineTo(40, 0); c.lineTo(40, 30); c.lineTo(56, 30); c.lineTo(56, 64); c.lineTo(40, 64); c.lineTo(40, 96); c.lineTo(56, 96); c.lineTo(56, 128); c.lineTo(28, 128); c.lineTo(28, 96); c.lineTo(12, 96); c.lineTo(12, 64); c.lineTo(28, 64); c.lineTo(28, 30); c.lineTo(8, 30); c.closePath(); c.fill(); c.strokeStyle = '#d9d0bc'; c.stroke(); });
  const shm = new TH.MeshStandardMaterial({ map: sh, transparent: true, alphaTest: .4, side: 2, roughness: .9 }), shg = new TH.PlaneGeometry(.16, .32);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; const s = new TH.Mesh(sg, stake); s.position.set(x, .31, z); s.castShadow = true; g.add(s); const c = new TH.Mesh(cap, stake); c.position.set(x, .64, z); g.add(c);
    const b = a + Math.PI / 16, p = new TH.Mesh(shm.map ? shg : shg, shm); p.position.set(Math.cos(b) * R, .25, Math.sin(b) * R); p.rotation.y = -b + Math.PI / 2; g.add(p); }
  return g; };
// suelo de grava rastrillada en círculos
const gravelTex = (TH) => cvTex(TH, 512, 512, (c, w, h) => { const r = nz(9); c.fillStyle = '#e6dcc2'; c.fillRect(0, 0, w, h); for (let k = 0; k < 5000; k++) { const v = 190 + r() * 60 | 0; c.fillStyle = `rgba(${v},${v - 8},${v - 26},.5)`; c.fillRect(r() * w, r() * h, 2, 2); }
  c.lineWidth = 3; for (let rr = 20; rr < w * .5; rr += 12) { c.strokeStyle = 'rgba(150,130,95,.35)'; c.beginPath(); c.arc(w / 2, h / 2, rr, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,250,235,.4)'; c.beginPath(); c.arc(w / 2, h / 2, rr + 3, 0, 7); c.stroke(); } });
const ONI_SVG = `<svg viewBox="0 0 40 40" width="18" height="18" style="vertical-align:-3px;margin-right:3px"><path d="M9 14 L6 3 L15 10 Z M31 14 L34 3 L25 10 Z" fill="#f4e2b8" stroke="#6b4a1a" stroke-width="1.5"/><ellipse cx="20" cy="22" rx="14" ry="14" fill="#e0342a" stroke="#6e0a08" stroke-width="2"/><path d="M11 19 L18 21 M29 19 L22 21" stroke="#2a0a06" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="23" r="2.6" fill="#ffd45a"/><circle cx="26" cy="23" r="2.6" fill="#ffd45a"/><path d="M12 30 Q20 35 28 30" fill="#fff" stroke="#6e0a08" stroke-width="1.5"/></svg>`;
const RUN_SVG = `<svg viewBox="0 0 40 40" width="18" height="18" style="vertical-align:-3px;margin-right:3px"><circle cx="24" cy="7" r="5" fill="currentColor"/><path d="M22 13 L14 22 L8 20 M18 18 L24 26 L20 36 M24 26 L32 30 M20 16 L30 18" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ===================== VS 7) Molinetes al Viento (kazaguruma): deslizar el dedo =====================
const ARW = ['↑', '→', '↓', '←'], PINC = [[0xff4d6d, 0xffd45a], [0x3d8bff, 0xffffff], [0x3cc47c, 0xffd45a], [0x9b6bff, 0xff8ad8], [0xff7a1a, 0x3dd6ff]];
// ---------- piezas premium (Mario 2026-12-19: nivel consola en objetos, nada de emojis ni figuras de bolitas) ----------
const cvTex = (TH, w, h, draw, rep) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace || 'srgb'; if (rep) { t.wrapS = t.wrapT = 1000; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; };
const nz = (s) => { let v = s; return () => (v = (v * 16807) % 2147483647) / 2147483647; };
// madera con veta (tablones verticales u horizontales)
const woodTex = (TH, base = '#8a5a2b', dark = '#5a3416', planks = 6, rep) => cvTex(TH, 256, 256, (c, w, h) => { const r = nz(11); c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let k = 0; k < planks; k++) { const x0 = k * w / planks; c.fillStyle = `rgba(0,0,0,${.04 + r() * .1})`; c.fillRect(x0, 0, w / planks, h); c.strokeStyle = dark; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0, h); c.stroke();
    c.strokeStyle = 'rgba(40,20,5,.22)'; c.lineWidth = 1; for (let j = 0; j < 7; j++) { const xx = x0 + 4 + r() * (w / planks - 8); c.beginPath(); c.moveTo(xx, 0); for (let y = 0; y <= h; y += 16) c.lineTo(xx + Math.sin(y * .05 + j) * 2.5, y); c.stroke(); } } }, rep);
// papel washi con fibras (se tiñe con el color del material)
const washiTex = (TH) => cvTex(TH, 128, 128, (c, w, h) => { const r = nz(5); c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,130,100,.18)'; c.lineWidth = .8; for (let k = 0; k < 70; k++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 4 + r() * 12; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + 2, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,.08)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
// piedra con musgo
const stoneTex = (TH) => cvTex(TH, 256, 256, (c, w, h) => { const r = nz(23); c.fillStyle = '#a7a397'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 120 + r() * 90 | 0; c.fillStyle = `rgba(${v},${v - 4},${v - 14},.35)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
  for (let k = 0; k < 14; k++) { const x = r() * w, y = h * (.55 + r() * .45), rr = 8 + r() * 22, g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(84,120,52,.55)'); g.addColorStop(1, 'rgba(84,120,52,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  c.strokeStyle = 'rgba(60,55,45,.35)'; c.lineWidth = 1.2; for (let k = 0; k < 6; k++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - .5) * 40; y += r() * 26; c.lineTo(x, y); } c.stroke(); } });
// paja trenzada (cuerda shimenawa / fardo de paja)
const strawTex = (TH, rep, diag = 1) => cvTex(TH, 128, 128, (c, w, h) => { const r = nz(3); c.fillStyle = '#d9b45a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 160; k++) { const v = r(); c.strokeStyle = v < .3 ? 'rgba(150,110,40,.6)' : v < .6 ? 'rgba(250,225,140,.7)' : 'rgba(190,150,60,.5)'; c.lineWidth = 1 + r() * 1.5; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + diag * 40, h); c.stroke(); c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x - w + diag * 40, h); c.stroke(); }
  if (diag) for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(110,75,20,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, k * 32 + 4); c.lineTo(w, k * 32 + 4 + 18); c.stroke(); } }, rep);

// kazaguruma: 4 pétalos de washi doblados (cara + pliegue), clavo dorado y palito de laca
const kazaKit = (TH) => { const L = .55, tri = (a) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(a.flatMap((v, i) => i % 3 === 2 ? [] : [v / L * .5 + .5]), 2)); g.computeVertexNormals(); return g; };
  const O = [0, 0, 0], A = [L, 0, 0], Mi = [L * .6, L * .32, .08], B = [L * .98, L * .92, .22];
  const washi = washiTex(TH);
  return { flat: tri([...O, ...A, ...Mi, ...A, ...B, ...Mi]), curl: tri([...O, ...Mi, ...B]), washi,
    hub: new TH.CylinderGeometry(.075, .075, .05, 20).rotateX(Math.PI / 2), hub2: new TH.CylinderGeometry(.12, .12, .02, 20).rotateX(Math.PI / 2),
    stick: new TH.CylinderGeometry(.022, .027, 1.3, 10), band: new TH.CylinderGeometry(.032, .032, .035, 12),
    gold: new TH.MeshStandardMaterial({ color: 0xe8b84a, metalness: .85, roughness: .25 }), lac: new TH.MeshStandardMaterial({ color: 0xb0161c, metalness: .1, roughness: .22 }), black: new TH.MeshStandardMaterial({ color: 0x1a1210, metalness: .1, roughness: .3 }),
    mats: new Map(), mat(c, tone) { const k = c + ':' + tone; if (!this.mats.has(k)) { const col = new TH.Color(c); if (tone) col.lerp(new TH.Color(0xffffff), tone); this.mats.set(k, new TH.MeshStandardMaterial({ color: col, map: washi, side: 2, roughness: .7, emissive: col.clone().multiplyScalar(.22) })); } return this.mats.get(k); } }; };
const pinwheel = (TH, c1, c2, K) => { K = K || kazaKit(TH); const g = new TH.Group(), hub = new TH.Group(); g.add(hub);
  for (let k = 0; k < 4; k++) { const p = new TH.Group(); p.rotation.z = k * Math.PI / 2; const f = new TH.Mesh(K.flat, K.mat(k % 2 ? c2 : c1, 0)), cu = new TH.Mesh(K.curl, K.mat(k % 2 ? c1 : c2, .35)); f.castShadow = cu.castShadow = true; p.add(f, cu); hub.add(p); }
  const h2 = new TH.Mesh(K.hub2, K.lac); h2.position.z = .02; hub.add(h2); const h1 = new TH.Mesh(K.hub, K.gold); h1.position.z = .05; hub.add(h1);
  const stick = new TH.Mesh(K.stick, K.lac); stick.position.set(0, -.65, -.04); g.add(stick); [-.1, -.95].forEach(y => { const b = new TH.Mesh(K.band, K.gold); b.position.set(0, y, -.04); g.add(b); }); const cap = new TH.Mesh(K.band, K.black); cap.position.set(0, -1.29, -.04); g.add(cap);
  g.userData.hub = hub; return g; };
// puesto de molinetes (kazaguruma-ya): mostrador de tablones, tabla de laca, noren 風車 y fardo de paja donde se clavan
const kazaStall = (TH, col, side) => { const g = new TH.Group(); const wood = new TH.MeshStandardMaterial({ map: woodTex(TH, '#9a6a3a', '#5a3416', 6), roughness: .7 });
  const body = new TH.Mesh(new TH.BoxGeometry(2.3, .62, .6), wood); body.position.y = .31; body.castShadow = body.receiveShadow = true; g.add(body);
  const top = new TH.Mesh(new TH.BoxGeometry(2.46, .07, .74), new TH.MeshStandardMaterial({ color: 0x241410, roughness: .25, metalness: .1 })); top.position.y = .655; g.add(top);
  const trim = new TH.Mesh(new TH.BoxGeometry(2.48, .02, .76), new TH.MeshStandardMaterial({ color: 0xe0b04a, metalness: .8, roughness: .3 })); trim.position.y = .69; g.add(trim);
  const nTex = cvTex(TH, 512, 128, (c, w, h) => { c.fillStyle = '#1d2f5e'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3; for (let y = 18; y < h; y += 26) for (let x = -20; x < w; x += 40) { c.beginPath(); c.arc(x + (y / 26 % 2) * 20, y, 18, Math.PI, 0); c.stroke(); }
    c.fillStyle = '#' + new TH.Color(col).getHexString(); c.fillRect(0, h - 14, w, 14); for (let k = 1; k < 4; k++) { c.fillStyle = '#0c1630'; c.fillRect(k * w / 4 - 2, 0, 4, h - 14); }
    c.fillStyle = '#fff7e6'; c.font = '900 64px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('風 車', w / 2, h / 2 - 6); });
  const nor = new TH.Mesh(new TH.PlaneGeometry(2.1, .5), new TH.MeshStandardMaterial({ map: nTex, roughness: .9 })); nor.position.set(0, .33, .305); g.add(nor);
  const bale = new TH.Mesh(new TH.CylinderGeometry(.17, .17, 2.25, 18), new TH.MeshStandardMaterial({ map: strawTex(TH, [3, 1]), roughness: .9 })); bale.rotation.z = Math.PI / 2; bale.position.set(0, .8, 0); bale.castShadow = true; g.add(bale);
  const rope = new TH.MeshStandardMaterial({ color: 0x6b3a14, roughness: .8 }); [-.95, 0, .95].forEach(x => { const t = new TH.Mesh(new TH.TorusGeometry(.172, .02, 6, 20), rope); t.rotation.y = Math.PI / 2; t.position.set(x, .8, 0); g.add(t); });
  const post = new TH.MeshStandardMaterial({ color: 0x241410, roughness: .3 }); [-1.18, 1.18].forEach(x => { const p = new TH.Mesh(new TH.CylinderGeometry(.035, .04, 1.95, 8), post); p.position.set(x, .98, -.28); g.add(p); });
  const bar = new TH.Mesh(new TH.CylinderGeometry(.03, .03, 2.42, 8), post); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.94, -.28); g.add(bar);
  const sTex = cvTex(TH, 128, 256, (c, w, h) => { c.fillStyle = '#f6ecd4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b0161c'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#1a1210'; c.font = '900 70px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.fillText('風', w / 2, 100); c.fillText('車', w / 2, 190); });
  const sign = new TH.Mesh(new TH.PlaneGeometry(.26, .52), new TH.MeshStandardMaterial({ map: sTex, side: 2, roughness: .8 })); sign.position.set(side * 1.0, 1.62, -.26); g.add(sign); g.userData.sign = sign;
  return g; };
// hoja verde que vuela con el viento (malla, no emoji)
const leafMat = (TH) => new TH.MeshStandardMaterial({ map: cvTex(TH, 64, 64, (c) => { c.translate(32, 32); c.rotate(-.6); const g = c.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, '#2f8a3a'); g.addColorStop(1, '#8ad65a'); c.fillStyle = g; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(0, -16, 26, 0); c.quadraticCurveTo(0, 16, -26, 0); c.fill(); c.strokeStyle = '#1f5a26'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.stroke(); }), transparent: true, alphaTest: .3, side: 2, roughness: .6 });
// íconos SVG de la barra de flechas
const KZ_SVG = { arrow: (d) => `<svg viewBox="0 0 40 40" class="kz-a" style="transform:rotate(${d * 90}deg)"><path d="M20 5 L33 21 H25 V34 H15 V21 H7 Z" fill="currentColor" stroke="#0005" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  wheel: `<svg viewBox="0 0 40 40" class="kz-w"><g transform="translate(20 20)">${[0, 1, 2, 3].map(k => `<path transform="rotate(${k * 90})" d="M0 0 L16 0 L15 14 Z" fill="${['#ff4d6d', '#ffd45a', '#3d8bff', '#3cc47c'][k]}" stroke="#4a2a10" stroke-width="1.2"/>`).join('')}<circle r="3.6" fill="#e8b84a" stroke="#7a5414"/></g></svg>`,
  check: `<svg viewBox="0 0 40 40" class="kz-a"><circle cx="20" cy="20" r="17" fill="#e8b84a" stroke="#7a5414" stroke-width="2"/><path d="M11 21 L18 28 L30 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  swipe: `<svg viewBox="0 0 80 80" width="64" height="64"><g fill="#fff" opacity=".8">${[0, 1, 2, 3].map(k => `<path transform="rotate(${k * 90} 40 40)" d="M40 4 L50 16 H44 V28 H36 V16 H30 Z"/>`).join('')}<circle cx="40" cy="40" r="9" fill="none" stroke="#fff" stroke-width="4"/></g></svg>` };

// Una sola silueta coincide con la cruceta real, incluso con el juego sin sonido.
const vientoPad = dir => '<svg aria-hidden="true" class="kz-cruz" viewBox="0 0 100 100">' +
  '<path d="M36 4H64V36H96V64H64V96H36V64H4V36H36Z"/>' +
  [0,1,2,3].map(i => '<path transform="rotate('+i*90+' 50 50)" class="kz-tecla '+(dir===i?'kz-ilumina':'')+'" d="M50 10L61 23H55V31H45V23H39Z"/>').join('') +
  '<circle cx="50" cy="50" r="7" fill="#526992"/></svg>';
// El viento se aprende por figuras. La tercera introduce direcciones
// repetidas y la quinta enlaza dos diagonales en escalera.
const figurasViento = azar => {
  const rumbo = Math.floor(azar()*4), paso = azar()<.5 ? -1 : 1;
  return [[0,1,2],[0,2,0,2],[0,0,1,1],[0,1,2,3,0],[0,1,0,3,0]].map(
    (figura,k)=>figura.map(x=>(rumbo+paso*(x+k)+8)%4));
};
DUEL.kaze = { n: 'Molinetes al Viento', e: '', noDress: true, d: 'En las fiestas de verano venden molinetes de papel (kazaguruma). Arriba ves de dónde debe soplar el viento: desliza el dedo en tu mitad de la pantalla en esa dirección, una flecha tras otra. Si te equivocas, el viento se corta un momento. ¡Gana quien haga girar sus 5 molinetes primero!', how: () => 'Desliza en tu lado',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#8fd0ff', '#d9f2ff', '#fff6e0'); st.setScene(sc); F.floor(sc, 0x9fd36a, 80); H.backdrop(sc, -7);
    const rand = H.seeded(ri(1e9)), seqs = figurasViento(rand);
    if ((st.edicion==='d:kaze')) for (const f of seqs) {
      const mitad = Math.ceil(f.length/2);
      for(let j=mitad;j<f.length;j++) f[j]=f[f.length-1-j];
    }
    const P = [], KZ = kazaKit(TH), LEAF = leafMat(TH), leafG = new TH.PlaneGeometry(.34, .34);
    for (let i = 0; i < 2; i++) { const x = i ? 1.6 : -1.6; const stand = kazaStall(TH, H.colOf(S0, i), i ? 1 : -1); stand.position.set(x, 0, .4); sc.add(stand);
      const wh = PINC.map((c, k) => { const w = pinwheel(TH, c[0], c[1], KZ); w.position.set(x - .88 + k * .44, 1.3 + (k % 2) * .2, .4); w.scale.setScalar(.44); sc.add(w); return w; });
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x + (i ? 1.65 : -1.65), 0, .5); mon.rotation.y = i ? -.7 : .7; mon.userData.tagY = 1.75; sc.add(mon);
      P.push({ wh, mon, k: 0, s: 0, stun: 0, pts: 0, cpu: H.cpu(S0, i), x, spin: 0 }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm fzs-score'); P.forEach((p, i) => tags.set(i, '0/5'));
    const boxes = P.map((p, i) => H.el('fzs-seq ' + (i ? 'r' : 'l'), '', H.colOf(S0, i)));
    const show = (i) => { const p = P[i]; if (p.k >= 5) { boxes[i].innerHTML = `<span class="kz-done">${KZ_SVG.check}</span>`; return; } boxes[i].innerHTML = `<span class="kz-n">${KZ_SVG.wheel}${p.k + 1}</span>` + seqs[p.k].map((d, j) => `<span class="${j < p.s ? 'ok' : j === p.s ? 'nx' : ''}">${KZ_SVG.arrow(d)}</span>`).join(''); };
    let run = false, win = -1, finalArrow = null;
    const stroke = (i, d) => { const p = P[i]; if (!run || win >= 0 || p.k >= 5 || p.stun > 0) return;
      if (finalArrow !== null) {
        if (d === finalArrow) { win = i; tags.set(i, medal('¡Exacto!')); tags.place(); C.sfx.coin(1); }
        else { p.stun = .7; C.sfx.lose(); }
        return;
      }
      const want = seqs[p.k][p.s];
      if (d === want) { const w = p.wh[p.k]; p.spin = 6 + p.s * 3; p.paso = d; C.tone(500 + p.s * 80, 0, .08, 'triangle', .05); p.s++; p.mon.userData.lean = .25;
        const dx = [0, .8, 0, -.8][d], dy = [.8, 0, -.8, 0][d]; for (let q = 0; q < 3; q++) { const leaf = new TH.Mesh(leafG, LEAF); leaf.position.set(w.position.x - dx + (Math.random() - .5) * .3, w.position.y - dy + (Math.random() - .5) * .3, .55 + q * .05); leaf.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); sc.add(leaf); const l0 = leaf.position.clone(), sp = 1 + q * .25;
          const giro = leaf.rotation.z; st.tween(420 + q * 60, k => { leaf.position.set(l0.x + dx * k * 1.5 * sp, l0.y + dy * k * 1.5 * sp + Math.sin(k * 6) * .08, l0.z); leaf.rotation.x = k*4.5; leaf.rotation.z = giro+k*3.4; leaf.scale.setScalar(1 - k * .7); }).then(() => sc.remove(leaf)); }
        if (p.s >= seqs[p.k].length) {
          G.FZ_TRAZO?.(st,w.position,'viento',PINC[p.k][0],p.k===4?.88:.57,false,(1-d)*Math.PI/2);
          p.k++; p.s = 0; p.spin = 0; st.grada?.dar(i,p.k===5?'triunfo':'alegria'); C.sfx.coin(p.k); tags.set(i, medal(`${p.k}/5`)); tags.place(); w.userData.done = true; st.tween(400, k => w.scale.setScalar(.5 + .22 * Math.sin(k * Math.PI))); st.burst(w.position.clone(), ['#fff', '#ffd45a', '#3dd6ff'], 16, { spd: 3 });
          G.FZ_OIDO?.marcador?.(P, 'k'); H.act(p.mon, 'jump', .7); if (p.k >= 5 && win < 0) win = i; } }
      // Una racha de viento no se pierde entera por cambiar de dirección.
      else { p.stun = p.s >= 2 ? .42 : .7; st.grada?.dar(i,'pena'); p.spin = p.s ? 2.1 : 0; C.sfx.lose(); boxes[i].classList.remove('bad'); void boxes[i].offsetWidth; boxes[i].classList.add('bad'); }
      show(i); };
    // zonas para deslizar (una por jugador humano) + teclado: flechas jugador 1, WASD jugador 2
    // un solo .fz-pads con la zona de cada humano (en orden): fiesta-edges.js pone a cada quien en su lado del iPad y fiesta-live.js la manda a su control
    const hs = [0, 1].filter(i => !P[i].cpu), zbox = document.createElement('div'); zbox.className = 'fz-pads'; ov().appendChild(zbox);
    const zones = hs.map(i => { const z = document.createElement('div'); z.className = 'fzs-zone ' + (hs.length === 1 ? 'full' : i ? 'r' : 'l'); z.style.setProperty('--c', H.colOf(S0, i)); z.innerHTML = `<div class="big">${KZ_SVG.swipe}</div><div class="hint">Desliza aquí</div>`; zbox.appendChild(z); let p0 = null;
      const hint = z.querySelector('.hint'), big = z.querySelector('.big');
      P[i].guide = () => {
        const p = P[i], objetivo = finalArrow ?? seqs[p.k]?.[p.s];
        const dir = p.stun > 0 ? -1 : p.k === 5 ? 4 : objetivo;
        const otra = dir>=0 && dir===p.paso && finalArrow===null;
        const clave = dir + '/' + otra + '/' + p.k + '/' + p.s;
        if (p.clave === clave) return;
        p.clave = clave;
        z.dataset.gesto = dir;
        big.innerHTML = dir < 0 ? KZ_SVG.wheel : dir === 4 ? KZ_SVG.check : p.mando ? vientoPad(dir) : KZ_SVG.arrow(dir);
        // La pista del gesto se ilumina al faltar el último soplo.
        hint.style.color=p.s+1===seqs[p.k]?.length && dir>=0?'#ffec89':'';
        hint.textContent = dir < 0 ? 'Espera' : dir === 4 ? '¡Listo!' :
          otra ? (p.mando ? 'Suelta y repite' : '¡Otra igual!') : p.mando ? 'Pulsa ' + ['arriba','derecha','abajo','izquierda'][dir] : 'Desliza ' + ['arriba','a la derecha','abajo','a la izquierda'][dir];
      };
      z.addEventListener('pointerdown', e => { e.preventDefault(); if (p0 || !run || P[i].stun > 0) return; p0 = [e.clientX, e.clientY, e.pointerId]; try { z.setPointerCapture(e.pointerId); } catch (x) { } });
      const deslizar = (e, final) => {
        if (!p0 || e.pointerId !== p0[2]) return;
        const dx = e.clientX - p0[0], dy = e.clientY - p0[1];
        const mayor = Math.max(Math.abs(dx), Math.abs(dy));
        // Una diagonal indecisa no cuenta como error. Al soltar, acepta un gesto corto.
        if (mayor < Math.min(final ? 22 : 40, z.clientWidth * .18) ||
            mayor < 1.18 * Math.min(Math.abs(dx), Math.abs(dy))) return;
        const t = document.createElement('div'); t.className = 'fzs-trail';
        t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px'; ov().appendChild(t);
        setTimeout(() => t.style.opacity = 0, 30); setTimeout(() => t.remove(), 450);
        stroke(i, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
        p0 = null;
      };
      z.addEventListener('pointermove', e => deslizar(e, false));
      z.addEventListener('pointerup', e => deslizar(e, true));
      const release = e => { if (p0 && p0[2] === e.pointerId) p0 = null; };
      for (const name of ['pointerup','pointercancel','lostpointercapture']) z.addEventListener(name, release); return z; });
    const KM = [{ ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }, { w: 0, d: 1, s: 2, a: 3 }];
    const kd = (e) => { if (e.repeat) return; hs.forEach((i, k) => { const d = KM[k][e.key]; if (d != null) stroke(i, d); }); }; addEventListener('keydown', kd);
    P.forEach((p, i) => show(i));
    let aspecto, encuadre;
    const verPuestos = () => {
      if (aspecto === st.cam.aspect) return;
      aspecto = st.cam.aspect;
      G.FZ_FIT(st,new TH.Vector3(0,1,0),6.8,2.4,4.14,.68);
      st.camP.copy(st.camT); encuadre = null;
    };
    verPuestos();
    // cada recuadro de flechas va justo debajo de los molinetes de su jugador, dentro de su mitad (salvo en el iPad compartido de 4 lados, que ya los pone en cada orilla)
    // Esperar la matriz de la primera cámara antes de fijar el tanteo.
    const v3 = new TH.Vector3(), mine = () => { verPuestos();
      if (encuadre !== aspecto) { encuadre = aspecto; tags.place(); } const o = ov(); if (!o) return; const edge = o.classList.contains('fz-has-top'), W = o.clientWidth, Hh = o.clientHeight;
      boxes.forEach((b, i) => { b.classList.toggle('fzs-mine', !edge); if (edge) { b.style.left = b.style.top = ''; return; }
        v3.set(P[i].x, 0, .7).project(st.cam); const px = (v3.x + 1) / 2 * W, py = (1 - v3.y) / 2 * Hh, bw = b.offsetWidth, x0 = i ? W / 2 + 4 : 4, x1 = i ? W - 4 - bw : W / 2 - 4 - bw;
        const L = Math.max(x0, Math.min(x1, px - bw / 2)); b.style.left = L + 'px'; const up = Hh < 540 || py + 16 + b.offsetHeight > Hh - 230; b.classList.toggle('up', up); b.style.top = (up ? 58 : py + 16) + 'px'; b.style.setProperty('--ax', Math.max(14, Math.min(bw - 14, px - L)) + 'px'); }); };
    { const lx = LJ(st, sc, 'natsu', { c: new TH.Vector3(0, 0, -2), fujiTh: -.25, P: { sun: [20, 14] } }); if (lx) { const L = LU(), X2 = G.FZ_FX2;
       if (X2 && X2.stall) [[-6.2, -6.5, .45], [-2.1, -8, .12], [2.1, -8, -.12], [6.2, -6.5, -.45]].forEach(([x, z, ry], k) => { const s2 = X2.stall([0x2a6ad4, 0xe0392b, 0x2aa86a, 0xf39c12][k]); s2.position.set(x, 0, z); s2.rotation.y = ry; s2.scale.setScalar(1.45); sc.add(s2); });
       L.string(lx, new TH.Vector3(-7.5, 4.4, -4.6), new TH.Vector3(7.5, 4.4, -4.6), 14, { sag: .9 }); L.forest(lx, 'sakura', [[-9.5, -2, 1.2], [9.6, -2.5, 1.25], [-11.5, -10, 1.4], [12, -11, 1.4]], { cols: [0x5aa84a, 0x6ab84e, 0x4f9a3e, 0x7ac85a] });
       L.forest(lx, 'cedar', L.scatter(lx, 26, -1.2, 1.2, 30, 64, 1.3, 2)); L.bamboo(lx, L.scatter(lx, 14, -1.3, -.6, 13, 20, .8, 1.1).concat(L.scatter(lx, 14, .6, 1.3, 13, 20, .8, 1.1))); L.village(lx, 8, -1, 1, 40, 62); } }
    const mando = mandosDuelo(S0, zbox, (i, familia, dir) => {
      const p = P[i], zona = zones[hs.indexOf(i)];
      if (p.mando !== familia) {
        p.mando = familia;
        zona.classList.toggle('fzs-mando', !!familia);
        p.clave = ''; delete zona.dataset.gesto;
      }
      if (dir >= 0) stroke(i, dir);
    });
    try {
    mine(); await C.countdown(); tags.place(); run = true;
    await F.runLoop(st, (t, dt) => { mando?.leer(); mine(); P.forEach((p, i) => { p.stun -= dt; p.guide?.(); p.mon.userData.lean = (p.mon.userData.lean || 0) * Math.pow(.02, dt); p.spin *= Math.pow(.5, dt);
        p.wh.forEach((w, k) => { w.userData.hub.rotation.z -= dt * (w.userData.done ? 14 : k === p.k ? p.spin : 0); if (!w.userData.done) w.scale.setScalar(k === p.k ? .44 + .06 * (1 + Math.sin(t * 5)) / 2 + .04 : .44); });
        if (p.cpu && p.k < 5 && p.stun <= 0) { p.cd = (p.cd == null ? rnd(.5, .9) : p.cd) - dt; if (p.cd <= 0) { p.cd += G.FZ_T(p.cpu,rnd(.44, .75) + (!p.s ? .26 : 0)); const w = seqs[p.k][p.s]; stroke(i, Math.random() < G.FZ_P(p.cpu, .08) ? (w + 1) % 4 : w); } } });
      return win >= 0 || t > 75; });
    run = false;
    if (win < 0) win = compare(P[0].k, P[1].k);
    if (win < 0) win = compare(P[0].s, P[1].s);
    if (win < 0) {
      await C.banner('¡Empate!<small>Una flecha para los dos. Marca la dirección primero.</small>', 1600);
      finalArrow = ri(4);
      boxes.forEach(b => { b.innerHTML = `<span class="nx">${KZ_SVG.arrow(finalArrow)}</span>`; });
      P.forEach(p => { p.stun = 0; p.cd = p.cpu ? G.FZ_T(p.cpu, rnd(550, 950)) / 1000 : Infinity; });
      run = true;
      await F.runLoop(st, (t, dt) => {
        mando?.leer(); mine(); P.forEach(p => { p.stun -= dt; p.guide?.(); });
        // Dos CPU pueden reaccionar en el mismo cuadro. Decide el instante
        // de cada una, nunca la posición en la lista de jugadores.
        const primero = compare(P[1].cd, P[0].cd);
        if (t >= Math.min(P[0].cd, P[1].cd)) {
          if (primero < 0) return true;
          stroke(primero, finalArrow);
        }
        return win >= 0 || t >= 6;
      });
      run = false;
    }
    } finally {
      mando?.cerrar(); removeEventListener('keydown', kd); zbox.remove(); boxes.forEach(b => b.remove());
    }
    P.forEach((p, i) => tags.set(i, `<strong>${p.k}/5</strong> · ${p.s} flechas`)); tags.place();
    if (win >= 0) {
      const p = P[win], name = C.esc(S0.pl[win].name);
      await C.banner(p.k === 5 ? `¡Los 5 molinetes de ${name} giran!` :
        `¡Gana ${name}!<small>${finalArrow !== null ? 'Acertó la flecha de desempate' : 'Mayor avance al terminar el tiempo'}</small>`, 1200);
    }
    return podium(S0, P, tags, win, 'kaze'); } };

// ===================== VS 8) Diez Segundos Zen: reloj interno =====================
// Segundos de reloj, no los de la física (pace y tope de 50 ms). La aplicación
// detiene los fotogramas en pausa. No cobrar el tiempo al volver de segundo plano.
const pasoZen = (anterior, actual) => actual > anterior && actual - anterior <= 500 ? (actual - anterior) / 1000 : 0;
DUEL.zen = { n: 'Diez Segundos Zen', e: '🧘', noDress: true, d: 'En el templo zen se medita en silencio. El reloj cuenta en voz alta los primeros segundos y luego se esconde. Toca tu botón cuando creas que llegó exactamente al número de la ronda. ¡Gana quien se acerque más! Son 3 rondas.', how: () => '🧘 Toca al llegar al número',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#cfe3f0', '#eef4f2', '#fbfaf2'); st.setScene(sc); H.backdrop(sc, -10);
    // jardín de arena rastrillada (karesansui): surcos paralelos, círculos alrededor de las rocas, musgo, borde de madera y cerca de bambú
    const GW = 14, GD = 8, GZ = -5.1, PPU = 80, ROCKS = [[-2.7, -3.4, .62, 3], [2.5, -4.4, .5, 2], [.3, -7, .7, 3], [-5.3, -7.2, .35, 1], [5.4, -2.4, .32, 1]];
    const sand = (() => { const cv = document.createElement('canvas'); cv.width = GW * PPU; cv.height = GD * PPU; const g = cv.getContext('2d'); const W2 = cv.width, H2 = cv.height;
      const grooves = (clip) => { g.save(); if (clip) clip(); g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W2, H2); g.restore(); };
      grooves(); for (let y = 6; y < H2; y += 12) { g.strokeStyle = '#d6c9a6'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= W2; x += 20) g.lineTo(x, y + Math.sin(x * .004 + y * .02) * 1.5); g.stroke(); g.strokeStyle = '#fbf6e8'; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= W2; x += 20) g.lineTo(x, y + 4 + Math.sin(x * .004 + y * .02) * 1.5); g.stroke(); }
      ROCKS.forEach(([x, z, r]) => { const cx = (x + GW / 2) * PPU, cy = (z - (GZ - GD / 2)) * PPU, R0 = (r + .25) * PPU, Rn = R0 + 6 * 12; g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(cx, cy, Rn + 4, 0, 7); g.fill();
        for (let rr = R0; rr <= Rn; rr += 12) { g.strokeStyle = '#d6c9a6'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); g.strokeStyle = '#fbf6e8'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, rr + 4, 0, 7); g.stroke(); } });
      const t = new TH.CanvasTexture(cv); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; })();
    F.floor(sc, 0x7da05a, 80);
    const gar = mesh(new TH.PlaneGeometry(GW, GD), new TH.MeshStandardMaterial({ map: sand, bumpMap: sand, bumpScale: 2.5, roughness: 1 })); gar.rotation.x = -Math.PI / 2; gar.position.set(0, .04, GZ); sc.add(gar);
    const wood = Mt(0x6b4a2b, { roughness: .9 }); for (const [w, d, x, z] of [[GW + .4, .2, 0, GZ + GD / 2 + .1], [GW + .4, .2, 0, GZ - GD / 2 - .1], [.2, GD, -GW / 2 - .1, GZ], [.2, GD, GW / 2 + .1, GZ]]) sc.add(mesh(new TH.BoxGeometry(w, .14, d), wood, x, .07, z));
    ROCKS.forEach(([x, z, r, k]) => { const moss = mesh(new TH.SphereGeometry(r * 1.25, 14, 8), Mt(0x4f8a2e, { roughness: 1, flatShading: true })); moss.scale.y = .18; moss.position.set(x, .05, z); sc.add(moss);
      for (let j = 0; j < k; j++) { const rs = r * (j ? rnd(.45, .6) : 1); const rk = mesh(new TH.IcosahedronGeometry(rs, 0), Mt([0x77746c, 0x8a867c, 0x5f5d57][j % 3], { flatShading: true, roughness: .95 })); rk.scale.set(1.15, rnd(.75, 1.15), .9); rk.rotation.set(rnd(0, 1), rnd(0, 6), rnd(0, .4)); rk.position.set(x + (j ? (j % 2 ? 1 : -1) * r * .95 : 0), rs * .55, z + (j ? r * .35 : 0)); sc.add(rk); } });
    // cerca de bambú al fondo del jardín
    for (let x = -GW / 2; x <= GW / 2; x += .16) sc.add(mesh(new TH.CylinderGeometry(.06, .06, 1.6, 6), Mt([0xb9a14a, 0xa8913c][Math.round(x * 6.25) & 1]), x, .8, GZ - GD / 2 - .45));
    for (const y of [.4, 1.2]) { const tie = mesh(new TH.BoxGeometry(GW + .2, .08, .1), Mt(0x3b2a18), 0, y, GZ - GD / 2 - .36); sc.add(tie); }
    // tarima de madera (engawa) donde meditan
    sc.add(mesh(new TH.BoxGeometry(6.4, .16, 2.2), Mt(0x9a6a3c, { roughness: .8 }), 0, .08, .2)); for (let k = 0; k < 9; k++) sc.add(mesh(new TH.BoxGeometry(.03, .02, 2.2), Mt(0x6b4a2b), -3.2 + k * .8, .17, .2));
    const bell = G.FZ_PARTS && G.FZ_PARTS.lanternStone ? G.FZ_PARTS.lanternStone(1) : null; if (bell) { bell.position.set(-4.1, 0, -.4); sc.add(bell); const b2 = G.FZ_PARTS.lanternStone(1); b2.position.set(4.1, 0, -.4); sc.add(b2); }
    const P = [];
    for (let i = 0; i < 2; i++) { const x = i ? 1.6 : -1.6; const cush = mesh(new TH.CylinderGeometry(.6, .65, .18, 20), Mt(i ? 0x3d5bd6 : 0xc0392b)); cush.position.set(x, .25, 0); sc.add(cush);
      const mon = await C.makeMon(S0.pl[i].c, 1.2); mon.position.set(x, .34, 0); mon.rotation.y = 0; mon.userData.tagY = 1.75; sc.add(mon); P.push({ mon, pts: 0, cpu: H.cpu(S0, i), tap: null, tot: 0 }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm fzs-score'); const clk = H.el('fzs-time fzs-zen', '0'); clk.style.opacity = 0;
    const meta = H.el('fzs-meta', '');
    const limpiar = () => { meta.remove(); clk.remove(); };
    st.cierresMini?.add(limpiar);
    const ecos = P.map(p => {
      const aro = mesh(new TH.RingGeometry(.62,.655,48), new TH.MeshBasicMaterial({color:0xffed98,transparent:true,depthWrite:false}));
      aro.rotation.x = -Math.PI/2; aro.position.set(p.mon.position.x,.19,0); aro.visible=false; sc.add(aro); return aro;
    });
    let base = 0, last = 0, open = false;
    const desde = actual => document.hidden || window.kPause?.paused ? 0 : pasoZen(last,actual);
    const tap = (i, instante) => { const p = P[i]; if (!open || p.tap != null || window.kPause?.paused || document.hidden) return;
      p.tap = p.cpu && Number.isFinite(instante) ? instante : base + desde(now());
      // El rival virtual no delata la respuesta con una campana o una animación.
      aviso(i,'Listo','bien'); };
    const off = H.vsPads(S0, [{ t: tapIcon }], tap), aviso = G.FZ_AVISO_DUELO(S0); let aspecto, recolocar = 0;
    const encuadra = () => {
      if (aspecto === st.cam.aspect) {
        if (recolocar > 0) { tags.place(); recolocar--; }
        return;
      }
      aspecto = st.cam.aspect; recolocar = 3;
      H.vlook(st, new TH.Vector3(0, .9, -.6), aspecto < .6 ? 8.8 : 7.4, 3.2); st.camP.copy(st.camT); tags.place();
    }; encuadra();
    { const lx = LJ(st, sc, 'kiri', { c: new TH.Vector3(0, 0, -5), fujiTh: .3, floorCol: '#6f8f4a' }); if (lx) { const L = LU(), TP = G.FZ_TEMPLO;
       const hall = TP && TP.ginkakuji ? TP.ginkakuji() : null; if (hall) { hall.position.set(-1.5, 0, -16.5); hall.scale.setScalar(1.35); sc.add(hall); }
       L.forest(lx, 'maple', [[-9.5, -4, 1.3], [9.8, -5, 1.35], [-8, -11, 1.2], [8.6, -12, 1.25], [12, 0, 1.1], [-12, 1, 1.1]], { cols: L.MOMIJI }); L.forest(lx, 'pine', [[5.5, -15, 1.6], [-7, -16, 1.5]]);
       L.bamboo(lx, L.scatter(lx, 22, -1.35, -.75, 12, 22, .9, 1.25).concat(L.scatter(lx, 22, .75, 1.35, 12, 22, .9, 1.25))); L.forest(lx, 'cedar', L.scatter(lx, 30, -1.1, 1.1, 26, 55, 1.4, 2.1)); } }
    const goals = (st.edicion==='d:zen') ? [5, 9, 11] : [10, 7, 12];
    for (let r = 0; r < 3; r++) { const goal = goals[r]; P.forEach((p, i) => { p.tap = null; aviso(i,'Meta ' + goal + ' s'); tags.set(i, p.pts + (p.pts === 1 ? ' punto' : ' puntos')); }); tags.place();
      meta.innerHTML = `Ronda ${r + 1}/3 · <b>Meta ${goal} s</b>`;
      await C.banner(`Ronda ${r + 1} de 3<small>Toca cuando el reloj llegue a <b>${goal}</b> segundos</small>`, 1800); await C.countdown(); base = 0; last = now(); open = true; clk.style.opacity = 1;
      const timings = P.map(p => p.cpu ? goal + G.FZ_K(p.cpu,'e',rnd(-.75,.75)) : Infinity);
      let shown = -1;
      await F.runLoop(st, () => {
        encuadra();
        const instante = now();
        base += desde(instante); last = instante;
        const e = base;
        if (e < 4) ecos.forEach(a => {
          const pulso = e - Math.floor(e);
          a.visible = e < 3.2; a.material.opacity = .92*(1-pulso); a.scale.setScalar(1+pulso*.75);
        });
        timings.forEach((when,i) => { if (e >= when && P[i].tap == null) tap(i, when); });
        const s = Math.floor(e);
        // El pulso visible acompaña las tres primeras campanadas. Después, silencio total.
        if (e < 3.2) clk.style.transform = 'translateX(-50%) scale(' + (1 + .1*Math.pow(1 - (e - s), 4)) + ')';
        if (s !== shown && s <= 3) { shown = s; clk.textContent = s; if (s > 0) C.tone(660, 0, .06, 'sine', .04); } if (e > 3.2) clk.style.opacity = 0; P.forEach(p => { p.mon.userData.lean = Math.sin(e * 1.4) * .04; }); return P.every(p => p.tap != null) || e > goal + 4; });
      open = false; ecos.forEach(a => { a.visible=false; }); P.forEach(p => { p.mon.userData.lean = 0; });
      // revelación con redoble
      clk.style.transform = ''; clk.style.opacity = 1; Z().drum(1200);
      // Ambos jugadores siguen visibles hasta que aparece el error de cada uno.
      await F.instante(st, 1200, {
        cuando:r === 2, foco:new TH.Vector3(0,1.1,0), elevacion:.16,
        distancia:.82, ancho:2.56, alto:1.55, tags
      }, () => st.tween(1200, k => { clk.textContent = (goal*k).toFixed(2); }));
      // Centésimas, igual que el marcador. Una omisión cuesta más que el mayor error posible.
      const d = P.map(p => p.tap == null ? (goal + 1) * 100 : Math.abs(Math.round(p.tap * 100) - goal * 100));
      // Ventana común de una décima para un final compartido.
      const pleno = P.every((p, i) => p.tap != null && d[i] <= 5);
      const w = pleno ? -1 : compare(d[1], d[0]);
      if (pleno) {
        P.forEach(p => { p.pts++; H.act(p.mon, 'cheer', .75); });
        C.sfx.coin(2);
      } else if (w >= 0) { P[w].pts++; C.sfx.coin(2); H.act(P[w].mon, 'cheer', 1.2); st.burst(P[w].mon.position.clone().setY(2), ['#ffd45a', '#fff'], 18, { spd: 3 }); }
      P.forEach((p, i) => {
        p.tot += d[i];
        // Nadie ve la pulsación del otro antes de la revelación. Los dos
        // círculos de eco muestran después qué tanto se alejaron del objetivo.
        if(p.tap!=null){
          const centro=ecos[i].position;
          G.FZ_TRAZO?.(st,centro,'onda',d[i]<=5?0xffd462:p.tap>goal?0xff9654:0x80dcff,
            .69+Math.min(d[i],100)*.006,true);
        }
        const delta = ((Math.round(p.tap * 100) - goal * 100) / 100).toFixed(2);
        const label = p.tap == null ? 'Sin toque' : pleno ? '¡Ambos! +1' : d[i] === 0 ? '¡Exacto!' : (delta > 0 ? '+' : '') + delta + ' s';
        aviso(i, p.tap == null ? 'Sin toque' : pleno ? '¡Ambos!' : d[i] === 0 ? '¡Exacto!' : delta > 0 ? 'Tarde' : 'Pronto', pleno || i === w ? 'bien' : 'espera');
        st.grada?.dar(i,pleno?'triunfo':i===w?'alegria':'pena');
        tags.set(i, pleno || i === w ? medal(label) : label);
      });
      G.FZ_OIDO?.marcador?.(P, 'pts');
      tags.place(); clk.textContent = goal.toFixed(2);
      await sleep(2400); clk.style.opacity = 0;
    }
    off(); limpiar(); st.cierresMini?.delete(limpiar);
    const tied = P[0].pts === P[1].pts;
    P.forEach((p, i) => tags.set(i, tied ? `${(p.tot / 100).toFixed(2)} s` : `${p.pts}/3`)); tags.place();
    if (tied) await C.banner('Menor error acumulado<small>Sin toque se suma la meta más un segundo</small>', 1800);
    return podium(S0, P, tags, tied ? compare(P[1].tot, P[0].tot) : compare(P[0].pts, P[1].pts), 'zen'); } };

// ===================== VS 9) Onigokko: las traes (perseguir y escapar) =====================
// El oni intercepta, el corredor busca un pasillo entre los faroles.
// Ambos usan la misma aceleración, obstáculos y límite que la palanca humana.
const rumboOni = (p, rival, huye, t, faroles, radio, azar = Math.random) => {
  if (!p.cpu || t < p.piensa) return false;
  const nivel = p.cpu - 1;
  p.piensa = t + [.38,.25,.16][nivel] + azar()*.07;
  const anticipo = [.01,.14,.24][nivel];
  const x = rival.x + rival.vx*anticipo, z = rival.z + rival.vz*anticipo;
  if (!huye) {
    const k = [.83,.94,1][nivel] / (Math.hypot(x-p.x,z-p.z) || 1);
    p.ix = (x-p.x)*k; p.iz = (z-p.z)*k;
    return true;
  }
  let valor = -Infinity, rumboX = 0, rumboZ = 0;
  const pasos = [1.2,1.45,1.7][nivel];
  for (let j=0; j<16; j++) {
    const a = j*Math.PI/8, u = Math.cos(a), v = Math.sin(a);
    const bx = p.x + pasos*u, bz = p.z + pasos*v;
    let nota = Math.hypot(x-bx,z-bz) + .42*(p.ix*u+p.iz*v) + azar()*.13;
    nota -= 4*Math.max(0, Math.hypot(bx,bz) - (radio-.56));
    for (const o of faroles) {
      const dx=o.x-p.x, dz=o.z-p.z, punto=Math.min(pasos,Math.max(0,dx*u+dz*v));
      nota -= 7*Math.max(0, o.r+.41 - Math.hypot(dx-u*punto,dz-v*punto));
    }
    if (nota > valor) { valor = nota; rumboX = u; rumboZ = v; }
  }
  const fuerza = [.76,.87,.95][nivel];
  p.ix = fuerza*rumboX; p.iz = fuerza*rumboZ;
  return true;
};
DUEL.oni = { n: 'Onigokko: ¡Las Traes!', e: '🏃', noDress: true, d: 'El juego de "las traes" de Japón. Uno lleva la máscara de oni y persigue; el otro escapa por el jardín usando las linternas de piedra para esconderse. Luego cambian. ¡Gana quien aguante más tiempo sin que lo atrapen! (máximo 15 segundos)', how: () => '🕹️ Palanca para correr',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#9fd3ff', '#dff3ff', '#f4ffe8'); st.setScene(sc); F.floor(sc, 0x8fcf5a, 80); H.backdrop(sc, -9);
    const R = 4.4; const gT = gravelTex(TH), ground = new TH.Mesh(new TH.CylinderGeometry(R + .45, R + .55, .08, 64), [new TH.MeshStandardMaterial({ color: 0x8a8070, roughness: .95 }), new TH.MeshStandardMaterial({ map: gT, roughness: .95 }), new TH.MeshStandardMaterial({ color: 0x8a8070 })]); ground.position.y = .04; ground.receiveShadow = true; sc.add(ground);
    { const edge = new TH.MeshStandardMaterial({ map: stoneTex(TH), roughness: .9 }), eg = new TH.BoxGeometry(.3, .16, .52); for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, e = new TH.Mesh(eg, edge); e.position.set(Math.cos(a) * (R + .52), .08, Math.sin(a) * (R + .52)); e.rotation.y = -a; e.scale.y = .85 + (k * 7 % 5) * .08; e.receiveShadow = true; sc.add(e); } }
    sc.add(ropeRing(TH, R + .82)); const TK = toroKit(TH);
    const OBS = [[-1.8, -1.2], [1.8, -1.2], [0, 1.6], [-2.6, 1.8], [2.6, 1.8], [0, -2.9]].map(([x, z]) => { const o = toro(TH, TK); o.position.set(x, .08, z); o.rotation.y = (x + z) * .7; sc.add(o); return { x, z, r: .55 }; });
    const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.3); mon.userData.tagY = 1.8; sc.add(mon); const mask = G.FZ_MASK ? G.FZ_MASK('aka') : new TH.Group(); mask.scale.setScalar(.5); mask.position.set(0, 1.25, .3); mask.rotation.x = -.45; mask.visible = false; mon.add(mask); P.push({ mon, mask, x: 0, z: 0, ix: 0, iz: 0, pts: 0, surv: [0, 0], cpu: H.cpu(S0, i) }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm fzs-score');
    const off = C.pads(S0.pl, 'stick', (i, x, y) => { P[i].ix = x; P[i].iz = y; });
    const aviso = G.FZ_AVISO_DUELO(S0);
    let aspecto;
    const encuadra = () => {
      if (aspecto === st.cam.aspect) return;
      aspecto = st.cam.aspect;
      const nar = aspecto < 1 ? Math.min(1.91,Math.max(1.22,.72/aspecto)) : 1.27;
      H.vlook(st, new TH.Vector3(0, 0, .5), 5.6 * nar, 7.6 * nar); st.camP.copy(st.camT);
    }; encuadra();
    const marca = H.el('fzs-meta fzs-marca', '');
    st.cierresMini?.add(marca.remove);
    const circulo = new TH.RingGeometry(.43,.51,28);
    P.forEach(p => {
      p.aro = mesh(circulo, new TH.MeshBasicMaterial({color:0xffffff}));
      p.aro.rotation.x = -Math.PI/2; sc.add(p.aro);
    });
    { const lx = LJ(st, sc, 'aki', { c: new TH.Vector3(0, 0, 0), fujiTh: -.3 }); if (lx) { const L = LU(); L.forest(lx, 'maple', L.scatter(lx, 9, -1.9, 1.9, 7.4, 11, 1, 1.3), { cols: L.MOMIJI }); L.forest(lx, 'maple', L.scatter(lx, 8, -1.6, 1.6, 11, 16, 1.2, 1.5), { cols: [0xe8a03a, 0xd9842a, 0xc86a2a, 0x9aa04a] });
       L.forest(lx, 'pine', L.scatter(lx, 6, -1.4, 1.4, 9, 14, 1.2, 1.5)); L.forest(lx, 'cedar', L.scatter(lx, 26, -1.3, 1.3, 22, 50, 1.3, 2)); L.castle(lx, .15, 70, 2.6); } }
    // acelera y frena con suavidad, gira hacia donde corre y se inclina; las piernas siguen la velocidad real (pjMon)
    const move = (p, dt, spd) => { const l = Math.hypot(p.ix, p.iz), s = Math.min(1, l), tx = l > .05 ? p.ix / l * s * spd : 0, tz = l > .05 ? p.iz / l * s * spd : 0; const k = 1 - Math.exp(-dt * (l > .05 ? 9 : 12));
      p.vx = (p.vx || 0) + (tx - (p.vx || 0)) * k; p.vz = (p.vz || 0) + (tz - (p.vz || 0)) * k; p.x += p.vx * dt; p.z += p.vz * dt;
      OBS.forEach(o => { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 1e-3; if (d < o.r + .35) { const nx = dx / d, nz = dz / d; p.x = o.x + nx * (o.r + .35); p.z = o.z + nz * (o.r + .35); const vn = p.vx * nx + p.vz * nz; if (vn < 0) { p.vx -= vn * nx; p.vz -= vn * nz; } } }); // resbala alrededor de la linterna en vez de atorarse
      const r = Math.hypot(p.x, p.z); if (r > R - .2) { p.x *= (R - .2) / r; p.z *= (R - .2) / r; }
      const v = Math.hypot(p.vx, p.vz); if (v > .25) C.turnTo(p.mon, Math.atan2(p.vx, p.vz), dt, 12); const lean = p.mon.userData.lean || 0; p.mon.userData.lean = lean + (Math.min(.18, v * .06) - lean) * Math.min(1, dt * 8); p.mon.position.set(p.x, .06, p.z); };
    // Busca la primera linterna en la trayectoria y conserva el mismo flanco
    // hasta dejarla atrás. Solo dirige a la CPU. Todos usan la misma colisión.
    const around = p => {
      if (!p.cpu) return;
      const len = Math.hypot(p.ix,p.iz); if (len < .001) return;
      const dx = p.ix/len, dz = p.iz/len;
      let first = 1.55, side = 0, obstacle = null;
      for (const o of OBS) {
        const x = o.x - p.x, z = o.z - p.z;
        const ahead = x*dx + z*dz, lateral = x*dz - z*dx;
        if (ahead > 0 && ahead < first && Math.abs(lateral) < o.r+.42) {
          first = ahead; side = lateral; obstacle = o;
        }
      }
      if (!obstacle) { p.wall = null; return; }
      if (p.wall !== obstacle) {
        p.wall = obstacle;
        p.sign = Math.abs(side) > .1 ? Math.sign(side) : (p.x*dz-p.z*dx >= 0 ? 1 : -1);
      }
      const turn = p.sign*Math.min(1.25, Math.max(.12, (1.1 - Math.abs(side))*1.4/first));
      p.ix = (dx*Math.cos(turn) - dz*Math.sin(turn))*len;
      p.iz = (dz*Math.cos(turn) + dx*Math.sin(turn))*len;
    };
    const chase = async limit => {
      for (let r = 0; r < 2; r++) { const oi = r, ri2 = 1 - r, O = P[oi], Rn = P[ri2]; O.mask.visible = true; Rn.mask.visible = false;
        O.x = -3.1; O.z = -.2; Rn.x = 3.1; Rn.z = -.2; [O, Rn].forEach(p => { p.ix = p.iz = p.vx = p.vz = p.mon.userData.lean = 0; p.mon.position.set(p.x, .06, p.z); }); O.mon.rotation.y = Math.PI / 2; Rn.mon.rotation.y = -Math.PI / 2;
        aviso(oi,'Atrapa','ya'); aviso(ri2,'Escapa');
        O.wall = Rn.wall = null; O.piensa = Rn.piensa = 0;
        O.aro.material.color.setHex(0xff5246); Rn.aro.material.color.setHex(0x29dffb);
        P.forEach(p => { p.aro.position.set(p.x,.094,p.z); p.aro.scale.setScalar(1); });
        const meta = r ? O.surv[0] : limit;
        marca.innerHTML = (r ? 'Marca ' : 'Aguanta ') + '<b>' + meta.toFixed(r?2:0) + ' s</b><i></i>';
        marca.style.setProperty('--marca','0'); marca.hidden=false;
        st.grada?.fase(oi,'atento'); st.grada?.fase(ri2,'susto');
        tags.set(oi, ONI_SVG + '¡Atrapa!'); tags.set(ri2, RUN_SVG + '¡Escapa!'); tags.place(); await C.banner(`${limit === 15 ? 'Ronda' : 'Desempate'} ${r + 1} de 2<small>${C.esc(S0.pl[oi].name)} lleva la máscara de oni · ${C.esc(S0.pl[ri2].name)} escapa</small>`, 2000); await C.countdown();
        const ck = F.clock(limit); let caught = false, ultimaEsquiva = -2;
        await F.runLoop(st, (t, dt) => { const e = Math.min(t, limit); ck.set(e);
          // Solo se juega la parte del último cuadro anterior al límite.
          const paso = Math.max(0, dt - (t - e));
          const distancia = Math.hypot(O.x - Rn.x, O.z - Rn.z);
          encuadra();
          if (rumboOni(O,Rn,false,e,OBS,R)) around(O);
          rumboOni(Rn,O,true,e,OBS,R);
          marca.style.setProperty('--marca',String(Math.min(1,e/(meta || .01))));
          O.aro.scale.setScalar(1 + .45*Math.max(0,2-distancia));
          // Distingue la persecución normal del último segundo para superar la marca.
          if(r && meta>e && meta-e<1) Rn.aro.material.color.setHex(0xffd447);
          else Rn.aro.material.color.setHex(e>=meta?0x66ffbb:0x29dffb);
          const near = distancia < 1.5;
          // Un cambio de dirección transversal permite esquivar por poco al oni.
          const cruz = Math.abs((Rn.x - O.x) * Rn.iz - (Rn.z - O.z) * Rn.ix);
          const recorte = near && cruz > .78 * distancia;
          if (recorte && e - ultimaEsquiva > 1.1) {
            ultimaEsquiva = e;
            G.FZ_TRAZO?.(st,Rn.mon.position.clone().setY(.18),'abanico',0x61faff,.9,true,Math.atan2(-Rn.vz,-Rn.vx));
            st.burst(Rn.mon.position.clone().setY(.28), ['#d2f4ff','#fff'], 6, {spd: 1.5, life: 240});
          }
          const impulso = e - ultimaEsquiva < .28;
          aviso(ri2, impulso ? '¡Quiebro!' : near ? '¡Esquiva!' : 'Escapa', impulso ? 'bien' : near ? 'alto' : 'espera');
          move(O, paso, (st.edicion==='d:oni') ? (e%6>4.7 ? 3.16 : 2.54) : 2.65); move(Rn, paso, impulso ? 2.88 : 2.35); tags.place();
          P.forEach(p => { p.aro.position.set(p.x,.094,p.z); });
          const fin = Math.hypot(O.x - Rn.x, O.z - Rn.z);
          if (fin < .75) {
            caught = true;
            const parte = Math.max(0, (distancia - .75) / (distancia - fin));
            Rn.surv[r] = Math.floor((e - paso * (1 - parte)) * 100) / 100;
            return true;
          }
          if (e >= limit) { Rn.surv[r] = limit; return true; }
          return false; });
        ck.rm(); marca.hidden=true;
        if(r===1 && (limit===6 || Math.abs(Math.round(P[0].surv[1]*100)-Math.round(P[1].surv[0]*100))>=5)){
          st.toma?.cerrar?.(340);
        }
        st.grada?.dar(oi,caught?'triunfo':'pena'); st.grada?.dar(ri2,caught?'pena':'triunfo');
        if (caught) {
          const foco = O.mon.position.clone().lerp(Rn.mon.position,.5).setY(.94);
          const lado = Math.sign(O.x-Rn.x);
          await F.instante(st, 1300, {
            foco, elevacion:.81, giro:lado*.27, alto:1.68, ancho:1.78,
            distancia:.59, tags
          }, async () => {
            C.sfx.hit(); H.act(O.mon, 'cheer', 1.2); H.act(Rn.mon, 'fall', 1.2);
            st.burst(Rn.mon.position.clone().setY(1), ['#ff4d6d', '#fff'], 20, { spd: 4 });
            await C.banner(`¡Atrapado a los ${Rn.surv[r].toFixed(2)} s!`, 1300, 'bad');
          });
        }
        else { C.sfx.fan(); H.act(Rn.mon, 'cheer', 1.4); await C.banner(`¡${C.esc(S0.pl[ri2].name)} aguantó los ${limit} segundos!`, 1400); } tags.set(ri2, RUN_SVG + `${Rn.surv[r].toFixed(2)} s`); tags.place(); await sleep(600); }
      P.forEach((p, i) => { p.mask.visible = false; p.pts = p.surv[1 - i]; p.mon.userData.lean = 0; tags.set(i, RUN_SVG + medal(p.pts.toFixed(2) + ' s')); });
      tags.place();
      return compare(P[0].pts, P[1].pts);
    };
    let winner = await chase(15);
    if (Math.abs(Math.round(P[0].pts * 100) - Math.round(P[1].pts * 100)) < 5) {
      await C.banner('¡Final de foto!<small>Dos carreras de 6 segundos, una por papel</small>', 1800);
      winner = await chase(6);
    }
    off(); marca.remove(); st.cierresMini?.delete(marca.remove); return podium(S0, P, tags, winner, 'oni'); } };

// ===================== VS 10) ¡El Gato Distinto! (buscar el diferente) =====================
// Dibujos propios (canvas, sin emojis). El distinto cambia en un detalle pequeño, y cada ronda es más sutil.
// Desde la ronda 3 unas cortinas de shōji tapan y destapan las casillas; el patrón es el mismo para los dos.
const ODD_TH = (() => { const RND = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  return {
    neko: { p: { ear: 0, eye: 'dot', whisk: 3, collar: '#e0262e', bell: 1, paw: 1, cheek: 1 }, mut: [[(p) => p.collar = '#2f7dff', (p) => p.cheek = 0], [(p) => p.bell = 0, (p) => p.eye = 'line', (p) => p.paw = -1], [(p) => p.whisk = 2, (p) => p.ear = .25]],
      draw: (c, p) => { c.translate(60, 64); c.fillStyle = '#fffaf2'; c.strokeStyle = '#3a2a2a'; c.lineWidth = 3;
        [-1, 1].forEach(s => { c.save(); c.translate(s * 26, -26); c.rotate(s * (.35 + p.ear)); c.beginPath(); c.moveTo(-12, 8); c.lineTo(0, -18); c.lineTo(12, 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff9ab5'; c.beginPath(); c.moveTo(-6, 5); c.lineTo(0, -9); c.lineTo(6, 5); c.fill(); c.restore(); c.fillStyle = '#fffaf2'; });
        if (p.paw) { c.save(); c.translate(p.paw * 40, -6); c.beginPath(); c.ellipse(0, 0, 9, 16, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
        c.beginPath(); c.ellipse(0, 0, 36, 31, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#222'; [-1, 1].forEach(s => { if (p.eye === 'dot') { c.beginPath(); c.arc(s * 13, -4, 4.5, 0, 7); c.fill(); } else { c.lineWidth = 3; c.beginPath(); c.arc(s * 13, -2, 6, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } });
        c.fillStyle = '#ff7a9a'; c.beginPath(); c.arc(0, 6, 3.5, 0, 7); c.fill(); if (p.cheek) { c.fillStyle = '#ffb3c6'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * 22, 9, 6, 4, 0, 0, 7); c.fill(); }); }
        c.strokeStyle = '#3a2a2a'; c.lineWidth = 1.6; [-1, 1].forEach(s => { for (let k = 0; k < p.whisk; k++) { c.beginPath(); c.moveTo(s * 18, 8 + (k - (p.whisk - 1) / 2) * 5); c.lineTo(s * 40, 4 + (k - (p.whisk - 1) / 2) * 9); c.stroke(); } });
        c.fillStyle = p.collar; c.fillRect(-26, 26, 52, 8); if (p.bell) { c.fillStyle = '#ffc928'; c.beginPath(); c.arc(0, 36, 6, 0, 7); c.fill(); c.strokeStyle = '#a07800'; c.lineWidth = 1.5; c.stroke(); } } },
    daruma: { p: { body: '#e0262e', brow: 1, beard: 1, eyeL: 1, eyeR: 1, band: '#ffc928' }, mut: [[(p) => p.body = '#ff6a2a', (p) => p.band = '#ffffff'], [(p) => p.eyeR = 0, (p) => p.beard = 0], [(p) => p.brow = 0, (p) => p.eyeL = 0]],
      draw: (c, p) => { c.translate(60, 62); c.fillStyle = p.body; c.strokeStyle = '#5a1010'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 4, 38, 44, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#fff3e0'; c.beginPath(); c.ellipse(0, -6, 24, 21, 0, 0, 7); c.fill(); c.fillStyle = p.band; c.fillRect(-30, 30, 60, 6);
        c.fillStyle = '#222'; [[-1, p.eyeL], [1, p.eyeR]].forEach(([s, f]) => { c.beginPath(); c.arc(s * 10, -8, 6, 0, 7); c.strokeStyle = '#222'; c.lineWidth = 2; c.stroke(); if (f) { c.beginPath(); c.arc(s * 10, -8, 3.5, 0, 7); c.fill(); } });
        if (p.brow) { c.lineWidth = 4; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 4, -18); c.quadraticCurveTo(s * 12, -24, s * 20, -16); c.stroke(); }); }
        if (p.beard) { c.lineWidth = 3; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(s * 10, 2, s * 16, 8); c.stroke(); }); } } },
    farol: { p: { col: '#e0262e', ribs: 5, mark: 1, tassel: 1 }, mut: [[(p) => p.col = '#ff7a1a', (p) => p.mark = 0], [(p) => p.tassel = 0], [(p) => p.ribs = 4, (p) => p.ribs = 6]],
      draw: (c, p) => { c.translate(60, 60); c.fillStyle = '#222'; c.fillRect(-16, -44, 32, 8); c.fillRect(-16, 34, 32, 8); c.fillStyle = p.col; c.beginPath(); c.ellipse(0, -1, 30, 37, 0, 0, 7); c.fill();
        c.strokeStyle = '#0004'; c.lineWidth = 2; for (let k = 1; k <= p.ribs; k++) { const y = -37 + k * 74 / (p.ribs + 1); const w = 30 * Math.sqrt(1 - (y / 37) ** 2); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
        if (p.mark) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -1, 11, 0, 7); c.fill(); } if (p.tassel) { c.fillStyle = '#ffc928'; c.fillRect(-3, 42, 6, 14); } } },
    onigiri: { p: { nori: 26, ume: 1, ses: 3, face: 0 }, mut: [[(p) => p.nori = 12, (p) => p.ume = 0], [(p) => p.ses = 0], [(p) => p.ses = 2, (p) => p.nori = 20]],
      draw: (c, p) => { c.translate(60, 64); c.fillStyle = '#fffdf6'; c.strokeStyle = '#bbb'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(44, 26, 36, 34); c.lineTo(-36, 34); c.quadraticCurveTo(-44, 26, 0, -40); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#1b2a1b'; c.fillRect(-p.nori / 2 - 8, 8, p.nori + 16, 28); if (p.ume) { c.fillStyle = '#d61f4a'; c.beginPath(); c.arc(0, -8, 7, 0, 7); c.fill(); }
        c.fillStyle = '#3a2a1a'; for (let k = 0; k < p.ses; k++) { c.beginPath(); c.ellipse(-14 + k * 12, -22 + (k % 2) * 6, 2, 3.5, .6, 0, 7); c.fill(); } } },
    sensu: { p: { col: '#2f7dff', ribs: 7, dot: 1, ang: 1.6 }, mut: [[(p) => p.col = '#9b6bff', (p) => p.dot = 0], [(p) => p.ang = 1.25], [(p) => p.ribs = 6, (p) => p.ribs = 8]],
      draw: (c, p) => { c.translate(60, 86); const a0 = -Math.PI / 2 - p.ang / 2, a1 = -Math.PI / 2 + p.ang / 2; c.fillStyle = p.col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 66, a0, a1); c.closePath(); c.fill();
        c.fillStyle = '#fff8ea'; c.beginPath(); c.arc(0, 0, 30, a0, a1); c.lineTo(0, 0); c.fill(); c.strokeStyle = '#6b3a1e'; c.lineWidth = 2; for (let k = 0; k <= p.ribs; k++) { const a = a0 + (a1 - a0) * k / p.ribs; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 66, Math.sin(a) * 66); c.stroke(); }
        if (p.dot) { c.fillStyle = '#e0262e'; c.beginPath(); c.arc(0, -48, 8, 0, 7); c.fill(); } c.fillStyle = '#6b3a1e'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); } },
    koi: { p: { col: '#ff6a2a', spots: 2, eye: 1, tail: 1, fin: 1 }, mut: [[(p) => p.col = '#ffc928', (p) => p.tail = 0], [(p) => p.eye = 0, (p) => p.fin = 0], [(p) => p.spots = 1, (p) => p.spots = 3]],
      draw: (c, p) => { c.translate(56, 60); c.fillStyle = '#fff'; c.strokeStyle = '#3a2a2a'; c.lineWidth = 2.5; if (p.tail) { c.beginPath(); c.moveTo(32, 0); c.lineTo(52, -16); c.lineTo(52, 16); c.closePath(); c.fill(); c.stroke(); }
        c.beginPath(); c.ellipse(0, 0, 36, 20, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = p.col; for (let k = 0; k < p.spots; k++) { c.beginPath(); c.ellipse(-10 + k * 15, -4 + (k % 2) * 7, 7, 6, 0, 0, 7); c.fill(); }
        if (p.fin) { c.fillStyle = p.col; c.beginPath(); c.moveTo(-4, 16); c.lineTo(8, 30); c.lineTo(12, 14); c.fill(); } if (p.eye) { c.fillStyle = '#222'; c.beginPath(); c.arc(-24, -5, 3.5, 0, 7); c.fill(); } } } }; })();
// premium: se dibuja al doble, con sombra suave debajo y luz/volumen encima (solo sobre el dibujo), igual para el distinto y los demás
const oddImg = (th, p) => { const cv = document.createElement('canvas'); cv.width = cv.height = 240; const c = cv.getContext('2d');
  const lay = document.createElement('canvas'); lay.width = lay.height = 240; const l = lay.getContext('2d'); l.scale(2, 2); l.save(); ODD_TH[th].draw(l, p); l.restore();
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-atop'; const g = l.createRadialGradient(80, 70, 10, 120, 120, 170); g.addColorStop(0, 'rgba(255,255,255,.38)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,10,0,.28)'); l.fillStyle = g; l.fillRect(0, 0, 240, 240);
  c.shadowColor = 'rgba(40,20,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 6; c.drawImage(lay, 0, 0); return cv.toDataURL(); };
const MK_SVG = `<svg viewBox="0 0 40 40" width="18" height="18" style="vertical-align:-3px;margin-right:3px"><circle cx="20" cy="20" r="17" fill="#e8b84a" stroke="#7a5414" stroke-width="2"/><circle cx="20" cy="20" r="12" fill="none" stroke="#fff3" stroke-width="2"/><text x="20" y="27" font-size="19" font-weight="900" text-anchor="middle" fill="#5a3a08" font-family="serif">招</text></svg>`;
// Una pista apunta al rasgo sin desvelar la posición de la respuesta.
// Se obtiene del cambio real del dibujo, incluido el desempate.
const detalleManeki = (normal, diferente) => {
  const rasgo = Object.keys(normal).find(k=>normal[k]!==diferente[k]);
  return ({ear:'las orejas',eye:'los ojos',whisk:'los bigotes',collar:'el collar',bell:'el cascabel',paw:'la pata',cheek:'las mejillas',
    body:'el color',brow:'las cejas',beard:'la barba',eyeL:'los ojos',eyeR:'los ojos',band:'la banda',
    col:'el color',ribs:'las líneas',mark:'el círculo',tassel:'la borla',nori:'el alga',ume:'el centro',ses:'las semillas',
    dot:'el círculo',ang:'la apertura',spots:'las manchas',tail:'la cola',fin:'la aleta'})[rasgo] || 'los detalles';
};
DUEL.maneki = { n: '¡El Gato Distinto!', e: '猫', noDress: true, d: 'En la tienda de la suerte todo viene repetido… menos uno. En tu cuadro de 9 busca el dibujo que tiene <b>un detalle distinto</b> (un color, una raya, un ojo…) y tócalo antes que tu rival. Cada ronda la diferencia es más pequeña y unas cortinas tapan y destapan las casillas (igual para los dos). Si tocas uno igual, tu cuadro se apaga un momento. Gana quien junte 3 aciertos o vaya delante tras 6 búsquedas.', how: () => 'Toca el distinto',
  run: async (S0) => { const C = X(), F = Z(), H = V(), TH = T(), st = S0.st, sc = st.newScene('#ffd1dc', '#ffe8ee', '#fff8f0'); st.setScene(sc); F.floor(sc, 0xb98a5a, 80); const FX2 = G.FZ_FX2;
    // tienda de la suerte: estante con maneki-neko 3D, noren y faroles
    const shelf = new TH.Group(); shelf.position.set(0, 0, -2.6); sc.add(shelf); { const wb = new TH.MeshStandardMaterial({ map: woodTex(TH, '#7a4a24', '#4a2a10', 10), roughness: .6 }), wl = new TH.MeshStandardMaterial({ color: 0x2a1410, roughness: .25, metalness: .1 }), gd = new TH.MeshStandardMaterial({ color: 0xe0b04a, metalness: .8, roughness: .3 });
      const back = new TH.Mesh(new TH.BoxGeometry(8, 3.6, .5), wb); back.position.set(0, 1.8, -.3); shelf.add(back);
      for (let k = 0; k < 3; k++) { const b = new TH.Mesh(new TH.BoxGeometry(8, .12, .9), wl); b.position.set(0, .7 + k * 1.1, 0); shelf.add(b); const e = new TH.Mesh(new TH.BoxGeometry(8.02, .03, .03), gd); e.position.set(0, .7 + k * 1.1 + .03, .45); shelf.add(e); }
      [-4.05, 4.05].forEach(x => { const s2 = new TH.Mesh(new TH.BoxGeometry(.22, 3.9, 1), wl); s2.position.set(x, 1.95, 0); shelf.add(s2); }); const tp = new TH.Mesh(new TH.BoxGeometry(8.4, .18, 1.05), wl); tp.position.set(0, 3.7, 0); shelf.add(tp); }
    const cats = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const c = G.FZ_NEKO3D ? G.FZ_NEKO3D() : H.sprite('🐱', .7, 0, 0, 0); if (G.FZ_NEKO3D) c.scale.setScalar(.62); c.position.set(-3 + k, .76 + r * 1.1, .1); c.rotation.y = (k - 3) * -.08; shelf.add(c); cats.push(c); }
    const nor = new TH.Mesh(new TH.PlaneGeometry(9, .95), new TH.MeshStandardMaterial({ roughness: .9, side: 2, map: cvTex(TH, 1024, 112, (c, w, h) => { c.fillStyle = '#b8222a'; c.fillRect(0, 0, w, h); for (let k = 1; k < 6; k++) { c.fillStyle = '#7a1016'; c.fillRect(k * w / 6 - 3, 0, 6, h); }
      c.fillStyle = '#fff6e0'; c.font = '900 72px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['招', '福', '堂'].forEach((t, k) => c.fillText(t, w * (.3 + k * .2), h / 2 + 4)); c.strokeStyle = '#e0b04a'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); }) })); nor.position.set(0, 4.2, -2.35); sc.add(nor);
    for (let k = -3; k <= 3; k++) { const l = FX2 && FX2.chochin ? FX2.chochin(.26, k % 2 ? 0xffd23a : 0xd42a1e) : H.lantern(0, 0, 0, .6); l.position.set(k * 1.3, 3.6, -2.2); sc.add(l); }
    const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.25); mon.position.set(i ? 2.1 : -2.1, 0, .6); mon.rotation.y = i ? -.4 : .4; mon.userData.tagY = 1.8; sc.add(mon); P.push({ mon, pts: 0, stun: 0, cpu: H.cpu(S0, i) }); }
    const tags = F.tags(st, P.map(p => p.mon), 'sm fzs-score'); const hs = [0, 1];
    const gbox = document.createElement('div'); gbox.className = 'fz-pads'; ov().appendChild(gbox);
    const grids = hs.map(i => { const g = document.createElement('div'); g.className = 'fzs-grid fzs-img ' + (i ? 'r' : 'l'); g.style.setProperty('--c', H.colOf(S0, i)); g.innerHTML = '<button></button>'.repeat(9); // El rival automático mantiene su propia solución, pero no ocupa
      // una plaza táctil ni se apropia del borde inferior del iPad.
      if (!P[i].cpu || P.every(p => p.cpu)) gbox.appendChild(g);
      if (P[i].cpu) g.style.pointerEvents = 'none';
      return g; });
    let odd = [0, 0], open = false, won = -1, answered = false, silent = 0;
    const pick = (i, j, btn) => { const p = P[i]; if (!open || p.stun > 0 || btn?.classList.contains('bad')) return; answered = true; if (j === odd[i]) { if (won < 0) { won = i; open = false; } if (btn) btn.classList.add('good'); }
      else { p.stun = 1; C.sfx.lose(); st.grada?.dar(i,'pena'); if (btn) { btn.classList.add('bad'); btn.style.opacity = '.48'; } const g = grids[hs.indexOf(i)]; if (g) { g.classList.add('off'); } tags.set(i, '¡Uy!'); tags.place(); } };
    let aspecto;
    const verTienda = () => {
      if (aspecto===st.cam.aspect) return;
      aspecto=st.cam.aspect;
      G.FZ_FIT(st,new TH.Vector3(0,1.45,-.6),7,2.6,3.12,.6);
      st.camP.copy(st.camT);
    };
    verTienda(); P.forEach((p, i) => tags.set(i, MK_SVG + '0')); tags.place();
    { const lx = LJ(st, sc, 'yuyake', { c: new TH.Vector3(0, 0, -3), floorCol: '#b8ae9c', floorKind: 4, fujiTh: .32 }); if (lx) { const L = LU(), X2 = G.FZ_FX2;
       if (X2 && X2.house) [[-7.2, -4.5, .5], [7.2, -4.5, -.5], [-9.5, .5, 1.2], [9.5, .5, -1.2]].forEach(([x, z, ry], k) => { const h = X2.house({ w: 3, d: 2.4, h: 1.6, noren: [0x2a4a8a, 0xc8202a][k % 2] }); h.position.set(x, 0, z); h.rotation.y = ry; h.scale.setScalar(1.3); sc.add(h); });
       L.glows(lx, [-3, -2, -1, 0, 1, 2, 3].map(k => new TH.Vector3(k * 1.3, 3.6, -2.2)), '#ffb35a', .9);
       L.string(lx, new TH.Vector3(-8, 4.6, -1), new TH.Vector3(8, 4.6, -1), 15, { sag: .6, glow: 1, gs: 1 }); L.forest(lx, 'sakura', [[-11, -7, 1.3], [11, -8, 1.35]]); L.forest(lx, 'cedar', L.scatter(lx, 24, -1.1, 1.1, 28, 60, 1.3, 2));
       const TP = G.FZ_TEMPLO, pg = TP && TP.chureito ? TP.chureito() : null; if (pg) { pg.position.copy(lx.at(-.5, 24)); pg.scale.setScalar(1.5); sc.add(pg); } L.village(lx, 8, -1, 1, 18, 34); } }
    // El marco no revela la respuesta. Parte siempre del centro, a dos
    // pulsaciones como máximo de cualquiera de las nueve figuras.
    const marco = i => {
      const p = P[i], g = grids[i];
      g.querySelector('.fzs-elegido')?.classList.remove('fzs-elegido');
      if (p.mando && open) {
        const actual = g.children[p.cursor];
        actual.classList.add('fzs-elegido');
        if (G.FZ_GPSVG) {
          let sello = g.querySelector('.fzs-elige');
          if (!sello) {
            sello = document.createElement('span');
            sello.className = 'fzs-elige';
            g.appendChild(sello);
          }
          if (sello.dataset.mando !== p.mando) {
            sello.dataset.mando = p.mando;
            sello.innerHTML = G.FZ_GPSVG.dpadSvg('UDLR') + ' Mueve ' + G.FZ_GPSVG.one(0,p.mando) + ' Elige';
          }
        }
      } else g.querySelector('.fzs-elige')?.remove();
    };
    const mando = mandosDuelo(S0, gbox, (i, familia, dir, pulsa) => {
      const p = P[i];
      p.mando = familia;
      if (open && p.stun <= 0 && dir >= 0) {
        const x = p.cursor % 3, y = Math.floor(p.cursor / 3);
        if (dir === 3 && x > 0) p.cursor--;
        if (dir === 1 && x < 2) p.cursor++;
        if (dir === 0 && y > 0) p.cursor -= 3;
        if (dir === 2 && y < 2) p.cursor += 3;
      }
      marco(i);
      if (pulsa && open) pick(i, p.cursor, grids[i].children[p.cursor]);
    });
    try {
    await C.banner('Uno de los 9 tiene un detalle distinto', 1500); await C.countdown();
    const THS = Object.keys(ODD_TH), meta=3, limite=6; let round = 0, last = '';
    while (P[0].pts < meta && P[1].pts < meta && (round < limite || (round === limite && P[0].pts === P[1].pts))) {
      round++;
      const extra = round > limite, lvl = extra || round <= 2 ? 0 : round <= 4 ? 1 : 2;
      let th = 'neko';
      if (extra) await C.banner('¡Desempate!<small>Busca la pata levantada al otro lado</small>', 1500);
      else { do th = THS[ri(THS.length)]; while (th === last); }
      last = th;
      const T0 = ODD_TH[th], base = { ...T0.p }, dif = { ...T0.p }; const ms = T0.mut[Math.min(lvl, T0.mut.length - 1)]; if (extra) dif.paw = -1; else ms[ri(ms.length)](dif); const bi = oddImg(th, base), di = oddImg(th, dif), detalle = detalleManeki(base,dif);
      // Las dos figuras quedan a la misma distancia del centro para el mando.
      const pieza = ri(9), x = pieza % 3, y = Math.floor(pieza / 3);
      odd = [pieza, [2-y+3*x,8-pieza,y+3*(2-x)][ri(3)]]; won = -1; P.forEach((p, i) => { p.stun = 0; grids[i].classList.remove('off'); tags.set(i, MK_SVG + p.pts + '/' + meta); }); tags.place();
      // cortinas: cada casilla tiene su ritmo; se ordena relativo al distinto para que los dos tengan el mismo reto
      const cv = lvl ? [...Array(9)].map(() => ({ w: (st.edicion==='d:maneki') ? 2.45 : rnd(1.4, 2.6), ph: (st.edicion==='d:maneki') ? .8 : rnd(0, 6.3), side: ri(4), amp: lvl === 1 ? rnd(.35, .6) : rnd(.55, .85) })) : null; answered = false;
      hs.forEach((i, k) => { const g = grids[k]; g.innerHTML = [...Array(9)].map((_, j) => `<button data-j="${j}"><img src="${j === odd[i] ? di : bi}" alt=""><i class="sh s${cv ? cv[(j - odd[i] + 9) % 9].side : 0}"></i></button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', ev => { ev.preventDefault(); pick(i, +b.dataset.j, b); })); }); dispatchEvent(new Event('resize'));
      C.tone(880, 0, .1, 'sine', .05); open = true;
      P.forEach((p,i) => { p.cursor = 4; if (p.mando) marco(i); });
      if (round === 3) C.banner('¡Ahora con cortinas!', 900);
      if (round === limite) C.banner('Última búsqueda', 900);
      // A una misma dificultad, las diferencias más pequeñas requieren
      // más observación. Sumar el recorrido del cursor de cada figura.
      const pasos = Math.abs(x-1)+Math.abs(y-1);
      const bots = P.map(p => p.cpu ? G.FZ_T(p.cpu,rnd(2,3.6)*(1+lvl*.38)) + pasos*.13 : Infinity);
      // Cada cortina se consulta una sola vez por tablero.
      // La compu espera la misma apertura de la cortina que ve la familia.
      const cubierto = (i, j, t) => {
        if (!cv) return 0;
        const c = cv[(j - odd[i] + 9) % 9]; return Math.max(0, Math.min(.92, (Math.sin(t * c.w + c.ph) * .5 + .5) * c.amp * 1.25 * Math.min(1, (11 - t) / 3)));
      };
      const panels = grids.map(g => g.isConnected ? [...g.querySelectorAll('.sh')] : []);
      await F.runLoop(st, (t, dt) => {
        mando?.leer(); verTienda();
        if (t < .12) tags.place();
        // Cuando ambos rivales automáticos ven la solución en el mismo
        // cuadro, se resuelve por tiempo de búsqueda y no por asiento.
        const turno = bots[0]<=bots[1] ? 0 : 1;
        for (let paso=0;paso<2;paso++) {
          const i = paso===0 ? turno : 1-turno, p=P[i];
          const left = Math.max(0,Math.ceil(11-t)), g = grids[i];
          const text = p.stun > 0 ? 'Espera · ' + Math.ceil(p.stun * 10) / 10 + ' s' :
            (left<=5 ? 'Mira '+detalle+' · ' : 'Busca · ') + left + ' s';
          if (left <= 3 && !g.classList.contains('prisa')) g.classList.add('prisa');
          if (g.dataset.reloj !== text) g.dataset.reloj = text;
          if (open && t >= bots[i] && cubierto(i, odd[i], t) < .45) {
            bots[i] = Infinity;
            const j = Math.random() < G.FZ_P(p.cpu,.85-lvl*.07) ? odd[i] : (odd[i]+1+ri(8))%9;
            pick(i,j,grids[i].querySelectorAll('button')[j]);
          }
          if (p.stun > 0 && (p.stun -= dt) <= 0) { grids[i].classList.remove('off'); tags.set(i, MK_SVG + p.pts + '/' + meta); tags.place(); }
        }
        if (cv) hs.forEach((i, k) => panels[k].forEach((el, j) => { const v = cubierto(i, j, t); el.style.setProperty('--v', (v * 100).toFixed(1) + '%'); }));
        cats.forEach((c, k) => { if (c.userData && c.userData.paw) c.userData.paw.rotation.z = Math.sin(t * 5 + k) * .35; });
        // Si las dos CPU ya fallaron, nadie volverá a pulsar esta ronda.
        return !open || t >= 11 || P.every((p,i) => p.cpu && bots[i] === Infinity);
      });
      open = false;
      grids.forEach((g,i) => {
        g.classList.remove('off', 'prisa'); marco(i);
        g.dataset.reloj = (won === i ? '¡Bien! ' : 'Mira ') + detalle;
        const original = g.children[(odd[i]+1)%9];
        original.classList.add('pareja'); original.style.opacity='1';
        // Restituir las dos ilustraciones aunque se haya fallado en una de
        // ellas. La clase de error oscurecía justo el detalle a comparar.
        for(const b of [original,g.children[odd[i]]]){
          b.classList.remove('bad'); b.style.opacity='1';
          if(!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
            b.querySelector('img')?.animate?.([{transform:'scale(.95)'},{transform:'scale(1.16)'},{transform:'scale(1.1)'}],
              {duration:365,delay:b===original?175:0,easing:'ease-out'});
        }
      });
      hs.forEach((i, k) => grids[k].querySelectorAll('.sh').forEach(el => el.style.setProperty('--v', '0%'))); hs.forEach((i, k) => { const b = grids[k].querySelectorAll('button')[odd[i]]; if (b) b.classList.add('show'); });
      silent = answered ? 0 : silent + 1;
      if (silent >= 3) { await C.banner('Sin pulsaciones · Fin de la búsqueda', 1050); break; }
      if (won >= 0) {
        G.FZ_TRAZO?.(st,P[won].mon.position.clone().setY(1.85),'flor',0xffb756,.76);
        P[won].pts++; st.grada?.dar(won,'alegria'); G.FZ_OIDO?.marcador?.(P, 'pts'); C.sfx.coin(P[won].pts); H.act(P[won].mon, 'jump', .8); const c = cats[ri(cats.length)]; st.tween(500, k => c.rotation.z = Math.sin(k * Math.PI * 4) * .4); st.burst(P[won].mon.position.clone().setY(2), ['#ffd45a', '#fff'], 14, { spd: 3 }); tags.set(won, MK_SVG + medal(P[won].pts + '/' + meta)); tags.set(1 - won, MK_SVG + P[1 - won].pts + '/' + meta); }
      else { await C.banner('Nadie lo encontró', 700); } tags.place(); await sleep(1100); }
    } finally {
      mando?.cerrar(); gbox.remove();
    }
    return podium(S0, P, tags, compare(P[0].pts, P[1].pts), 'maneki'); } };
if (!document.getElementById('fzodd-css')) { const s = document.createElement('style'); s.id = 'fzodd-css'; s.textContent = `
.fzs-grid.fzs-img[data-reloj]::before{position:absolute;content:attr(data-reloj);left:50%;transform:translateX(-50%);bottom:calc(100% - 8px);padding:4px 10px;white-space:nowrap;color:#fff5ca;background:#22213d;border:2px solid #f5cc7b;border-radius:15px;font:900 15px/1.2 system-ui;pointer-events:none;z-index:2}
.fzs-grid.fzs-img.prisa[data-reloj]::before{background:#8b3710;color:#fff}
.fzs-grid.fzs-img.off[data-reloj]::before{background:#7d2032}
.fzs-img button{position:relative;overflow:hidden;background:#fff8ea}
.fzs-img button img{width:100%;height:100%;object-fit:contain;pointer-events:none}
.fzs-img .sh{position:absolute;pointer-events:none;background:repeating-linear-gradient(0deg,#f6efe0 0 9px,#8a5a2b 9px 11px),#f6efe0;background-blend-mode:multiply;box-shadow:0 0 0 2px #6b3a1e inset;--v:0%}
.fzs-img .sh.s0{left:0;right:0;top:0;height:var(--v)}.fzs-img .sh.s1{left:0;right:0;bottom:0;height:var(--v)}.fzs-img .sh.s2{top:0;bottom:0;left:0;width:var(--v)}.fzs-img .sh.s3{top:0;bottom:0;right:0;width:var(--v)}
.fzs-grid.fzs-img{grid-template-columns:repeat(3,68px);width:max-content;justify-content:center}.fzs-grid.fzs-img button{height:68px;padding:2px}
.fzs-img button.show{box-shadow:0 0 0 4px #3cc47c inset}
/* premium (2026-12-19): marco de laca negra con filo dorado y casillas de washi enmarcadas en oro */
.fzs-grid.fzs-img{background:linear-gradient(160deg,#3a1a14,#140807 60%,#2a120c);border:3px solid #e0b04a;box-shadow:0 0 0 4px var(--c),0 10px 24px #0007,inset 0 1px 0 #fff4;border-radius:20px;padding:9px;gap:7px}
.fzs-grid.fzs-img button{border-radius:12px;border:2px solid #c9a24a;background:radial-gradient(circle at 40% 30%,#fffdf6,#f3e6c8 75%,#e2cfa2);box-shadow:inset 0 0 0 2px #fff8,inset 0 -4px 8px #a0784020,0 3px 0 #5a3a10;transition:transform .12s}
.fzs-grid.fzs-img button.fzs-elegido{
  z-index:2;border-color:#fff;box-shadow:0 0 0 3px #35f3f7,0 0 0 5px #103064,0 0 19px 6px #35c4ed99,inset 0 0 0 2px #35f3f7}
.fzs-grid.fzs-img button.fzs-elegido::after{background:linear-gradient(135deg,#0b728f 11%,transparent 12%),linear-gradient(315deg,#0b728f 11%,transparent 12%)}
.fzs-grid.fzs-img:has(.fzs-elegido)[data-reloj]::before{bottom:calc(100% + 29px);border-color:#35f3f7}
.fzs-elige{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:#14233d;color:white;display:flex;align-items:center;white-space:nowrap;font:800 14px/1 system-ui;gap:6px;padding:3px 11px;border:2px solid #35f3f7;border-radius:15px;pointer-events:none}
.fzs-elige svg{height:26px;width:26px}
@media(orientation:portrait) and (min-height:640px){
 #fzov:not(.fz-has-top) .fzs-grid.fzs-img{--celda:clamp(64px,min(23vw,10.5dvh),108px);grid-template-columns:repeat(3,var(--celda))}
 #fzov:not(.fz-has-top) .fzs-grid.fzs-img button{height:var(--celda)}
}
@media(max-height:540px){
 .fzs-grid.fzs-img .fzs-elige{display:none}
 .fzs-grid.fzs-img:has(.fzs-elegido)[data-reloj]::before{bottom:100%}
}
.fzs-grid.fzs-img button:active{transform:translateY(2px) scale(.97)}
.fzs-grid.fzs-img button::after{content:'';position:absolute;inset:0;border-radius:10px;background:linear-gradient(155deg,#ffffff70,#fff0 38%);pointer-events:none}
.fzs-grid.fzs-img button.good{background:radial-gradient(circle,#e9ffd8,#9ee08a);border-color:#ffd45a;box-shadow:0 0 14px #ffd45a,inset 0 0 0 2px #fff}
.fzs-grid.fzs-img button.bad{background:radial-gradient(circle,#ffe3e0,#f29a92);border-color:#b0161c}
.fzs-grid.fzs-img:has(.show) button:not(.show):not(.pareja){filter:grayscale(.8) brightness(.72)}
.fzs-grid.fzs-img:has(.show) :is(button.pareja,button.show){background:#fff5dc;z-index:1}
.fzs-grid.fzs-img button.pareja{border-color:#3fddfb;box-shadow:0 0 0 2px #14537d}
.fzs-grid.fzs-img:has(.show) :is(button.pareja,button.show) img{transform:scale(1.1)}
.fzs-grid.fzs-img button.show{box-shadow:0 0 0 3px #ffd45a,0 0 18px #ffd45a,inset 0 0 0 2px #fff}
.fzs-grid.fzs-img.off{filter:grayscale(.9) brightness(.65)}
.fzs-img .sh{border-radius:8px;background:repeating-linear-gradient(0deg,#fbf5e6 0 10px,#5a3416 10px 12px),#fbf5e6;box-shadow:0 0 0 2px #3a2210 inset,0 0 8px #0005}
@media (max-width:560px){.fzs-grid.fzs-img{grid-template-columns:repeat(3,54px);padding:6px;gap:5px}.fzs-grid.fzs-img button{height:54px}}`; document.head.appendChild(s); }
})();
