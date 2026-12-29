// Kotodama: «Cuenta Hanabi» rehecho (pedido de Mario, 2026-12-19). Reemplaza a MINI.hanabi de fiesta-minis6.js.
// Fuegos artificiales de verdad: cohete que sube con cola de chispas, estallido con estrellas que dejan estela,
// frenan con el aire y caen con la gravedad, destello que ilumina a los personajes y el río, humo que queda en el
// cielo y retumbo con retraso. Tipos japoneses: kiku (crisantemo con estela), botan (peonía), anillo, sauce de
// plata (ginyanagi), estrobo y senrin (mil chispazos). Todo en una sola nube de partículas en la GPU (G.FZ_HANABI,
// reutilizable). Más fuegos, a veces 2-4 a la vez y un final cerrado: ya no es tan fácil atinar.
// Para elegir: control premium por jugador (− número +, mantener sube rápido, «Listo»). La cruceta mueve − / + y
// A = Listo (gamepad.js reconoce los botones − y +).
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const LOW = () => /iPhone|iPod/.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 500;
const tone = (...a) => { try { X().tone(...a); } catch (e) { } };
const noise = (t0, d, v, f) => { try { K.noise && K.noise(t0, d, v, f); } catch (e) { } };

// colores vivos para la luz aditiva (los del jugador se ven pálidos al sumarse): rojo, azul, amarillo, verde
const VIVID = ['#ff2440', '#2b7cff', '#ffcc14', '#22e06a'], SILVER = '#eef2ff', VIOLET = '#b45cff';
// Cuatro motivos para contar sin depender del color. El aspa nunca puntúa.
const motifs = ['M16 3 29 16 16 29 3 16Z', 'M16 3 30 27H2Z', 'M5 5H27V27H5Z', 'M16 3a13 13 0 1 0 .01 0ZM16 10a6 6 0 1 0 .01 0Z', 'M7 3 16 12 25 3 29 7 20 16 29 25 25 29 16 20 7 29 3 25 12 16 3 7Z'];
const emblem = i => `<svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true" style="vertical-align:middle;background:#141436;border-radius:50%;padding:2px"><path fill="#fff" fill-rule="evenodd" d="${motifs[i < 0 ? 4 : i]}"/></svg>`;
const CNAME = ['ROJOS', 'AZULES', 'AMARILLOS', 'VERDES'];

// =====================================================================================================
// Motor de fuegos artificiales: una nube de puntos con la física resuelta en el shader
// posición(t) = p0 + (v0 − vt)·(1 − e^(−k t))/k + vt·t   (frena con el aire k y cae hasta la velocidad terminal vt = g/k)
// =====================================================================================================
const VS = `attribute vec3 aV; attribute vec4 aT; attribute vec3 aC; attribute vec3 aC2; attribute vec4 aS;
uniform float uT, uPx; varying vec3 vC; varying float vA, vHot;
void main(){ float t = uT - aT.x, life = aT.y;
  if (t < 0. || t > life) { gl_Position = vec4(0., 0., -2., 1.); gl_PointSize = 0.; return; }
  float k = max(aT.z, .01), e = (1. - exp(-k * t)) / k, vt = -aT.w / k;
  vec3 p = position + vec3(aV.x * e, (aV.y - vt) * e + vt * t, aV.z * e);
  float u = t / life, fl = 1.;
  if (aS.y > 2.5) fl = step(.42, fract(uT * 8. + aS.z * 7.)) * 1.7;            // estrobo
  else if (aS.y > 1.5) fl = .35 + .9 * step(.55, fract(uT * 21. + aS.z * 13.)); // chispa que chisporrotea
  else if (aS.y > .5) fl = .78 + .22 * sin(uT * 31. + aS.z * 40.);              // brillo que tiembla
  vA = pow(1. - u, 1.5) * smoothstep(0., .04, t) * aS.w * fl; vHot = 1. - smoothstep(0., .2, u);
  vC = mix(aC, aC2, smoothstep(.3, 1., u));
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aS.x * (1. - .4 * u) * uPx / -mv.z, 0., 96.); }`;
const FS = `varying vec3 vC; varying float vA, vHot;
void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.; if (d > 1. || vA < .003) discard;
  float core = exp(-d * d * 10.), halo = exp(-d * d * 2.8) * .5;
  vec3 c = mix(vC, vec3(1.), clamp(core * .4 + vHot * .45, 0., 1.)) * (core * 1.4 + halo) * vA;
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`;
const softTex = (draw, w = 128, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; return t; };
let SMOKE = null, STREAK = null;
const smokeTex = () => SMOKE || (SMOKE = softTex((g, w, h) => { for (let k = 0; k < 16; k++) { const x = w / 2 + rnd(-26, 26), y = h / 2 + rnd(-22, 22), r = rnd(18, 42), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }));
const streakTex = () => STREAK || (STREAK = softTex((g, w, h) => { for (let y = 0; y < h; y += 2) { const u = y / h, a = Math.pow(1 - u, 1.4) * (.45 + .55 * Math.random()) * (y % 6 < 3 ? 1 : .45); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(rnd(-6, 6), y, w, 2); } }, 64, 256));

G.FZ_HANABI = (st, sc, o = {}) => { const TH = T(), N = o.n || (LOW() ? 7000 : 12000), T0 = performance.now();
  const now = () => (performance.now() - T0) / 1000;
  const A = { position: [3], aV: [3], aT: [4], aC: [3], aC2: [3], aS: [4] }, geo = new TH.BufferGeometry();
  Object.keys(A).forEach(k => { const s = A[k][0], a = new TH.Float32BufferAttribute(new Float32Array(N * s), s); if (a.setUsage && TH.DynamicDrawUsage != null) a.setUsage(TH.DynamicDrawUsage); geo.setAttribute(k, a); A[k] = a; });
  for (let i = 0; i < N; i++) A.aT.array[i * 4 + 1] = -1; // vacíos: nunca se ven
  const mat = new TH.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uT: { value: 0 }, uPx: { value: 600 } }, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, fog: false, toneMapped: false });
  const pts = new TH.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; sc.add(pts);
  let cur = 0, lo = N, hi = -1; const tmpC = new TH.Color(), tmpC2 = new TH.Color(), V2 = new TH.Vector2();
  // una partícula: p0, v0, nace en t0, vive life, aire k, gravedad g, color c → c2, tamaño, tipo (0 liso, 1 tiembla, 2 chisporrotea, 3 estrobo), brillo
  const P = (p, v, t0, life, k, g, c, c2, size, type = 0, br = 1) => { const i = cur; cur = (cur + 1) % N; lo = Math.min(lo, i); hi = Math.max(hi, i);
    A.position.array.set([p.x, p.y, p.z], i * 3); A.aV.array.set([v.x, v.y, v.z], i * 3); A.aT.array.set([t0, life, k, g], i * 4);
    tmpC.set(c); tmpC2.set(c2 == null ? c : c2); A.aC.array.set([tmpC.r, tmpC.g, tmpC.b], i * 3); A.aC2.array.set([tmpC2.r, tmpC2.g, tmpC2.b], i * 3); A.aS.array.set([size, type, Math.random(), br], i * 4); };
  const flush = () => { if (hi < lo) return; Object.values(A).forEach(a => { const s = a.itemSize; if (a.clearUpdateRanges && a.addUpdateRange) { a.clearUpdateRanges(); a.addUpdateRange(lo * s, (hi - lo + 1) * s); } a.needsUpdate = true; }); lo = N; hi = -1; };
  // misma física en JS (para saber dónde está algo en el instante t)
  const at = (p0, v0, k, g, t, out = new TH.Vector3()) => { const e = (1 - Math.exp(-k * t)) / k, vt = -g / k; return out.set(p0.x + v0.x * e, p0.y + (v0.y - vt) * e + vt * t, p0.z + v0.z * e); };
  const sphere = (n) => { const out = [], ga = Math.PI * (3 - Math.sqrt(5)); for (let j = 0; j < n; j++) { const y = 1 - (j + .5) / n * 2, r = Math.sqrt(1 - y * y), a = j * ga + rnd(-.12, .12); out.push(new TH.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).add(new TH.Vector3(rnd(-.06, .06), rnd(-.06, .06), rnd(-.06, .06))).normalize()); } return out; };
  const lowF = LOW() ? .62 : 1, Q = (n) => Math.max(8, Math.round(n * lowF));

  // ---------- luz del destello, resplandor del cielo, reflejo en el río y humo ----------
  const hemi = new TH.HemisphereLight(0xffffff, 0x000000, 0); sc.add(hemi); let flI = 0; const flC = new TH.Color(0, 0, 0);
  const glows = [...Array(4)].map(() => { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending, fog: false })); s.renderOrder = 4; sc.add(s); return s; }); let gk = 0;
  const water = o.water ? [...Array(4)].map(() => { const m = new TH.Mesh(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ map: streakTex(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending, fog: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; sc.add(m); return m; }) : []; let wk = 0;
  const smokes = []; const ev = []; let last = 0;
  const flash = (c, x, y, z, big = 1) => { tmpC.set(c); flC.lerp(tmpC, flI > .05 ? .5 : 1); flI = Math.min(1.5, flI + .85 * big);
    const g = glows[gk++ % glows.length]; g.material.color.set(c); g.position.set(x, y, z - 1); g.scale.setScalar(22 * big); g.userData.a = .22 * big;
    if (water.length) { const w = water[wk++ % water.length]; w.material.color.set(c); w.scale.set(2.2 + big, o.water.len, 1); w.position.set(x * o.water.fx, o.water.y, o.water.z); w.userData.a = .55 * big; w.userData.ph = Math.random(); }
    if (smokes.length < (LOW() ? 24 : 48)) for (let k = 0; k < 3; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: smokeTex(), color: 0x161a2c, transparent: true, opacity: 0, depthWrite: false, fog: false })); s.position.set(x + rnd(-2.5, 2.5), y + rnd(-2, 1.5), z + rnd(-1, 1)); s.scale.setScalar(rnd(5, 8)); s.userData = { t0: now(), life: rnd(5.5, 8), s0: s.scale.x, dx: rnd(.15, .45) }; sc.add(s); smokes.push(s); } };
  const boom = (kind, d = 0, big = 1) => { tone(rnd(70, 95) * (big > 1 ? .8 : 1), d, 1.1, 'sine', .2 * big, 30); noise(d, .55, .13 * big, 700); noise(d + .02, .18, .09, 2600);
    if (kind === 'kiku' || kind === 'senrin' || kind === 'yanagi') for (let j = 0; j < (kind === 'senrin' ? 16 : 8); j++) noise(d + .5 + j * rnd(.03, .07), .025, .035, 5200); };
  pts.onBeforeRender = (r, scn, cam) => { const t = now(), dt = Math.min(.1, Math.max(0, t - last)); last = t; mat.uniforms.uT.value = t;
    r.getDrawingBufferSize(V2); mat.uniforms.uPx.value = V2.y / (2 * Math.tan((cam.fov || 45) * Math.PI / 360));
    while (ev.length && ev[0].t <= t) { const e = ev.shift(); try { e.f(); } catch (er) { console.warn(er); } }
    flI *= Math.exp(-dt * 4.2); hemi.color.copy(flC); hemi.groundColor.copy(flC).multiplyScalar(.35); hemi.intensity = flI * (o.light || 1.6);
    glows.forEach(g => { g.userData.a = (g.userData.a || 0) * Math.exp(-dt * 6); g.material.opacity = g.userData.a; g.visible = g.userData.a > .01; });
    water.forEach(w => { w.userData.a = (w.userData.a || 0) * Math.exp(-dt * 2.2); w.material.opacity = w.userData.a * (.75 + .25 * Math.sin(t * 9 + w.userData.ph * 6)); w.visible = w.userData.a > .01; w.material.map.offset.y = (t * .35) % 1; });
    for (let k = smokes.length - 1; k >= 0; k--) { const s = smokes[k], u = (t - s.userData.t0) / s.userData.life; if (u >= 1) { sc.remove(s); s.material.dispose(); smokes.splice(k, 1); continue; }
      s.material.opacity = Math.sin(Math.PI * Math.min(1, u * 1.4)) * .5 * (1 - u); s.scale.setScalar(s.userData.s0 * (1 + u * .9)); s.position.x += s.userData.dx * dt; s.position.y += .12 * dt;
      s.material.color.setRGB(.06 + flC.r * flI * .5, .07 + flC.g * flI * .5, .12 + flC.b * flI * .5); }
    flush(); };
  const later = (t, f) => { ev.push({ t, f }); ev.sort((a, b) => a.t - b.t); };

  // ---------- estallidos ----------
  const burst = (kind, c, ctr, tb, R) => { const V = (x, y, z) => new TH.Vector3(x, y, z);
    const star = (dir, sp, k, g, life, size, type, c2, ghosts, gd, br = 1, glit = 0) => { const v = dir.clone().multiplyScalar(sp);
      for (let j = 0; j <= ghosts; j++) P(ctr, v, tb + j * gd, life * (1 - j * .03), k, g, c, c2, size * (1 - j * .1), type, br * Math.pow(.74, j));
      for (let j = 0; j < glit; j++) { const tt = rnd(.15, life * .85); P(at(ctr, v, k, g, tt), V(rnd(-.4, .4), rnd(-.6, .1), rnd(-.4, .4)), tb + tt, rnd(.3, .65), 2, 2, '#fff4d8', c, size * .45, 2, .9); } };
    const dim = new TH.Color(c).multiplyScalar(.45).getHex();
    if (kind === 'kiku') { const k = 1.55, n = Q(96); sphere(n).forEach(d => star(d, R * k * rnd(.94, 1.04), k, 2.4, rnd(1.9, 2.35), .62, 1, dim, LOW() ? 4 : 6, .032, 1, Math.random() < .35 ? 3 : 0)); }
    else if (kind === 'botan') { const k = 1.35, n = Q(84); sphere(n).forEach(d => star(d, R * k * rnd(.95, 1.03), k, 2, rnd(1.4, 1.75), .85, Math.random() < .5 ? 1 : 0, c, 1, .02)); sphere(Q(20)).forEach(d => star(d, R * k * .32, k, 2, 1.2, .55, 1, '#ffffff', 0, 0, .9)); }
    else if (kind === 'ring') { const k = 1.5, nz = V(rnd(-.35, .35), rnd(-.3, .3), 1).normalize(), u = V(0, 1, 0).cross(nz).normalize(), w = nz.clone().cross(u), n = Q(64);
      for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2; star(u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)), R * k * rnd(.98, 1.02), k, 1.8, rnd(1.7, 2), .66, 1, dim, 3, .03); }
      sphere(Q(26)).forEach(d => star(d, R * k * .3, k, 1.8, 1.4, .5, 0, c, 1, .02, .9)); }
    else if (kind === 'yanagi') { const k = 2.1, n = Q(58); sphere(n).forEach(d => { d.y = Math.abs(d.y) * .6 + .25; d.normalize(); star(d, R * k * rnd(.85, 1), k, 3.6, rnd(3.1, 3.8), .36, 1, '#5c5a52', LOW() ? 6 : 9, .05, .9, 4); }); }
    else if (kind === 'strobe') { const k = 1.6, n = Q(72); sphere(n).forEach(d => star(d, R * k * rnd(.9, 1.04), k, 2.2, rnd(2, 2.5), .5, 3, c, 1, .025)); }
    else if (kind === 'senrin') { const k = 2, n = Q(14); sphere(n).forEach(d => { const v = d.clone().multiplyScalar(R * k * .6); star(d, R * k * .6, k, 2, .6, .36, 1, c, 2, .03);
      const p2 = at(ctr, v, k, 2, .55); sphere(Q(12)).forEach(d2 => P(p2, d2.multiplyScalar(rnd(2.4, 3.4)), tb + .55 + rnd(0, .25), rnd(.35, .55), 2.4, 1.5, '#fff8e8', c, .3, 2, 1)); }); }
  };
  // cohete con cola de chispas que sube hasta el punto del estallido; devuelve el instante del estallido
  const shell = (kind, c, tgt, o2 = {}) => { const t0 = now() + (o2.delay || 0), Tu = o2.up || rnd(1.15, 1.45), k = .35, g = 9.8, e = (1 - Math.exp(-k * Tu)) / k, vt = -g / k;
    const base = new TH.Vector3(tgt.x + rnd(-1.5, 1.5), o2.y0 ?? 0, tgt.z), v0 = new TH.Vector3((tgt.x - base.x) / e, vt + (tgt.y - base.y - vt * Tu) / e, 0);
    P(base, v0, t0, Tu, k, g, '#fff0c8', '#ffd27a', .5, 1, 1.1);
    const step = LOW() ? .03 : .018, tmp = new TH.Vector3(); for (let tt = 0; tt < Tu; tt += step) { at(base, v0, k, g, tt, tmp); P(tmp, new TH.Vector3(rnd(-.35, .35), rnd(-.9, -.2), rnd(-.35, .35)), t0 + tt, rnd(.35, .8), 2, 1.6, '#ffe3a0', '#ff6a1e', .26, 2, .85); }
    const tb = t0 + Tu, R = o2.R || rnd(5.6, 7), big = o2.big || 1; burst(kind, c, tgt.clone(), tb, R * big);
    later(t0, () => { noise(0, .09, .06, 380); if (Math.random() < .45) tone(rnd(420, 600), 0, Tu * .95, 'sine', .012, rnd(1300, 1800)); });
    later(tb, () => { flash(c, tgt.x, tgt.y, tgt.z, big); boom(kind, .12, big); o2.onBurst && o2.onBurst(); });
    return tb; };
  return { shell, burst, flash, now, at, later, pts, dispose: () => { sc.remove(pts); geo.dispose(); mat.dispose(); } };
};

// =====================================================================================================
// Control premium para elegir el número (uno por jugador humano)
// =====================================================================================================
const CSS = `
:is(#fzov,.fzc) .fz-pad2.hn-pad{display:grid;grid-template-columns:auto auto auto;align-items:center;justify-items:center;column-gap:20px;padding:12px 16px 26px;border-radius:38px;
  background:radial-gradient(ellipse 80% 60% at 50% 0,#ffffff1f,#0000 70%),linear-gradient(#14183acc,#070918e6);border:3px solid transparent;
  background-clip:padding-box;box-shadow:0 0 0 3px #2a1506,inset 0 0 0 2px color-mix(in srgb,var(--c) 70%,#000),0 0 26px color-mix(in srgb,var(--c) 40%,#0000),0 8px 20px #0008}
:is(#fzov,.fzc) .hn-pad::before{content:'';position:absolute;inset:-6px;border-radius:44px;padding:3px;background:var(--kb-gold,linear-gradient(#ffe9a0,#b07a1c));pointer-events:none;
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
:is(#fzov,.fzc) .fz-pad2.hn-pad button.hn-st{width:92px;height:92px;font-size:0!important;color:transparent!important;text-shadow:none}
.hn-st i{position:absolute;left:50%;top:50%;width:40%;height:13%;transform:translate(-50%,-50%);border-radius:6px;pointer-events:none;
  background:linear-gradient(#fffdf0,#ffe08a 40%,#d49a26 60%,#fff1b8);box-shadow:0 3px 0 #3b1f05,0 0 0 2px #3b1f05b0}
.hn-st i.v{transform:translate(-50%,-50%) rotate(90deg);box-shadow:3px 0 0 #3b1f05,0 0 0 2px #3b1f05b0}
.hn-mid{position:relative;width:140px;height:104px;margin-bottom:14px;padding-bottom:12px;border-radius:22px;box-sizing:border-box;border:4px solid transparent;
  background:radial-gradient(ellipse 90% 55% at 50% 0,#ffffff2e,#0000 70%) padding-box,linear-gradient(#26100a,#0c0503) padding-box,var(--kb-gold,#e2b04a) border-box;
  box-shadow:0 0 0 3px #2a1506,inset 0 4px 14px #000c,0 6px 0 #2a1506;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:visible}
.hn-mid img{position:absolute;left:-16px;top:-18px;width:44px!important;height:44px!important;border-radius:50%;background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--c) 60%,#fff),var(--c));border:3px solid #ffe08a;box-shadow:0 0 0 2px #2a1506,0 3px 6px #0008}
.hn-num{font:900 64px/1 ui-rounded,system-ui;font-variant-numeric:tabular-nums;letter-spacing:-1px;color:#fff6d0;
  background:linear-gradient(#fffef5,#ffe27a 45%,#e0a12e 62%,#fff2c0);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 0 #000) drop-shadow(0 0 10px color-mix(in srgb,var(--c) 70%,#0000))}
.hn-num.bump{animation:hnBump .16s ease-out}@keyframes hnBump{40%{transform:scale(1.16) translateY(-3px)}}
.hn-lbl{margin-top:4px;padding:2px 10px;border-radius:99px;font:900 12px/1.3 system-ui;letter-spacing:1.5px;color:#fff;background:var(--c);box-shadow:0 0 0 2px #2a1506,inset 0 1px 0 #fff6}
:is(#fzov,.fzc) .fz-pad2.hn-pad button.hn-ok{position:absolute;left:0;right:0;margin:0 auto;bottom:-26px;width:120px;height:40px;padding:0 18px;border-radius:999px!important;font:900 18px/1 system-ui!important;letter-spacing:1px;color:#2a1506!important;text-shadow:0 1px 0 #fff8;
  border:4px solid transparent!important;background:radial-gradient(ellipse 70% 50% at 50% 20%,#ffffffb0,#fff0 70%) padding-box,linear-gradient(#ffe48a,#f0b52e 55%,#c8841a) padding-box,var(--kb-gold,#a86e12) border-box!important;
  box-shadow:0 0 0 3px #2a1506,0 6px 0 #2a1506,0 10px 16px #0007!important}
:is(#fzov,.fzc) .fz-pad2.hn-pad button.hn-ok::before,:is(#fzov,.fzc) .fz-pad2.hn-pad button.hn-ok::after{display:none}
:is(#fzov,.fzc) .fz-pad2.hn-pad button:disabled{filter:grayscale(.65) brightness(.6);opacity:.75}
/* mientras explotan los fuegos el control no estorba (arriba taparía el cielo): aparece al elegir */
:is(#fzov,.fzc) .fz-pad2.hn-pad.wait{opacity:0;pointer-events:none}:is(#fzov,.fzc) .fz-pad2.hn-pad{transition:opacity .35s}:is(#fzov,.fzc) .fz-pad2.hn-pad:not(.wait){animation:hnIn .45s cubic-bezier(.2,1.5,.4,1)}@keyframes hnIn{0%{transform:scale(.6);opacity:0}}
.hn-pad.lock .hn-mid::after{content:'LISTO';position:absolute;right:-24px;top:-14px;padding:4px 8px;border:3px solid #fff3;border-radius:8px;background:#c81e2a;color:#fff;font:900 15px/1 system-ui;letter-spacing:1px;transform:rotate(-12deg);box-shadow:0 0 0 2px #2a1506,0 4px 8px #0008;animation:hnStamp .25s ease-out}
@keyframes hnStamp{0%{transform:rotate(-12deg) scale(2.2);opacity:0}100%{transform:rotate(-12deg) scale(1);opacity:1}}
.fz-tag .hn-t{display:inline-flex;align-items:center;gap:8px}.fz-tag .hn-t small{font-size:.55em;opacity:.7}.fz-tag .hn-t b{color:var(--hc,#c81e2a)}
.fz-tag .hn-x{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:8px;background:#ffcc14;color:#2a1506;font-size:.6em;vertical-align:middle;animation:hnStamp .25s ease-out}
.fz-tag .hn-ok2{display:inline-block;padding:1px 8px;border-radius:7px;background:#c81e2a;color:#fff;font-size:.7em;letter-spacing:1px}
#fzov .fz-clock.hn-ck{top:34%!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important}
@media (max-height:500px),(max-width:500px){:is(#fzov,.fzc) .fz-pad2.hn-pad button.hn-st{width:78px;height:78px}.hn-mid{width:128px;height:96px}.hn-num{font-size:54px}}`;
const css = () => { if (document.getElementById('hn-css')) return; const s = document.createElement('style'); s.id = 'hn-css'; s.textContent = CSS; document.head.appendChild(s); };

const countPads = (S0, onStep, onOk) => { css(); const C = X(), pl = S0.pl, box = document.createElement('div'); box.className = 'fz-pads'; const hs = pl.map((p, i) => i).filter(i => pl[i].kind === 'human'), els = {}, cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']];
  const repeats = new Map();
  const stop = i => { const rep = repeats.get(i); if (rep) { clearTimeout(rep.t); rep.b.classList.remove('hold'); repeats.delete(i); } };
  hs.forEach((i, k) => { const el = document.createElement('div'); el.className = `fz-pad2 hn-pad wait ${cs[k][0]} ${cs[k][1]}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<button class="hn-st" data-s="0" aria-label="Menos" disabled>−<i></i></button><div class="hn-mid"><img src="${(G._fzImg || C.img || C.AR().img)(pl[i].c)}" alt=""><b class="hn-num">?</b><span class="hn-lbl">${emblem(i)} ${CNAME[i]}</span><button class="hn-ok" disabled>Listo</button></div><button class="hn-st" data-s="1" aria-label="Más" disabled>+<i></i><i class="v"></i></button>`;
    box.appendChild(el); els[i] = el;
    el.querySelectorAll('.hn-st').forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.disabled) return; stop(i); const s = +b.dataset.s ? 1 : -1; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onStep(i, s);
      // mantener: sube o baja solo, cada vez más rápido
      let n = 0; const rep = { b, t: 0, id: e.pointerId }; repeats.set(i, rep); b.classList.add('hold'); const go = () => { if (repeats.get(i) !== rep || b.disabled || window.kPause?.paused) return; onStep(i, s); n++; rep.t = setTimeout(go, n < 4 ? 120 : 70); }; rep.t = setTimeout(go, 380); }));
    el.querySelector('.hn-ok').addEventListener('pointerdown', (e) => { e.preventDefault(); if (!e.target.disabled) onOk(i); }); });
  const up = e => repeats.forEach((rep, i) => { if (rep.id === e.pointerId) stop(i); }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const kd = (e) => { if (e.repeat) return; const m = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowDown: [0, -1], ArrowUp: [0, 1], a: [1, -1], d: [1, 1] }[e.key]; if (m && hs[m[0]] != null && !els[hs[m[0]]].querySelector('.hn-st').disabled) onStep(hs[m[0]], m[1]); if (e.key === 'Enter' && hs[0] != null) onOk(hs[0]); };
  addEventListener('keydown', kd); document.getElementById('fzov').appendChild(box);
  return { els, hs,
    open: () => hs.forEach(i => { const el = els[i]; el.classList.remove('wait'); el.querySelectorAll('button').forEach(b => b.disabled = false); }),
    set: (i, v) => { const el = els[i]; if (!el) return; const nb = el.querySelector('.hn-num'); nb.textContent = v; nb.classList.remove('bump'); void nb.offsetWidth; nb.classList.add('bump'); },
    lock: (i) => { const el = els[i]; if (!el) return; el.classList.add('lock'); el.querySelectorAll('button').forEach(b => b.disabled = true); stop(i); },
    rm: () => { hs.forEach(stop); box.remove(); removeEventListener('keydown', kd); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); } };
};

// =====================================================================================================
// El minijuego
// =====================================================================================================
const old = MINI.hanabi || {};
MINI.hanabi = Object.assign({}, old, { noDress: true, n: 'Cuenta Hanabi', e: old.e || '🎆',
  d: 'Noche de festival de verano junto al río. Suben y estallan muchísimos fuegos artificiales, a veces varios a la vez. Cuenta tu símbolo y color. Descarta las aspas. Al final elige el número con − y + (o la cruceta) y toca Listo. Gana quien se acerque más.',
  how: () => 'Cuenta tu símbolo · − + elige · Listo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#050820', '#141a42', '#2e2450'); st.setScene(sc); sc.fog = null; const n = S0.pl.length, M6 = G.FZM6 || {};
    sc.children.filter(o => o.isLight).forEach(l => l.intensity *= .4); F.floor(sc, 0x1d2a3a); const PV = M6.paisHanabi ? M6.paisHanabi(st, sc) : null;
    if (!PV) for (let k = 0; k < 90; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, opacity: rnd(.3, .9), depthWrite: false })); s.scale.setScalar(rnd(.1, .25)); s.position.set(rnd(-50, 50), rnd(14, 34), -40); sc.add(s); }
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.set(F.laneX(i, n, st.portrait ? 1.9 : 2.7), 0, 2.2); mon.rotation.y = Math.PI + (i - (n - 1) / 2) * .25; sc.add(mon);
      const ring = new TH.Mesh(new TH.RingGeometry(.62, .8, 40), new TH.MeshBasicMaterial({ color: C.COLS[i], transparent: true, opacity: .85, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(mon.position.x, .04, 2.2); sc.add(ring);
      const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: C.COLS[i], transparent: true, opacity: .5, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.setScalar(2.4); gl.position.set(mon.position.x, .7, 2.4); sc.add(gl);
      P.push({ mon, guess: 0, cpu: G.FZ_CPU(S0.pl[i]), ay: (G.FZ_RITMO && G.FZ_RITMO.ayuda && G.FZ_RITMO.ayuda(S0.pl[i])) || 0 }); }
    st.camAt.set(0, 5.2, -14); st.camT.set(0, 4.2, 12.5 + n * .4 + (st.portrait ? 6 : 0)); st.camP.copy(st.camT);
    const HB = G.FZ_HANABI(st, sc, { water: PV ? { y: .07, z: -9, len: 14, fx: .55 } : null });
    // área del cielo que se ve (para que ningún estallido se salga de la pantalla, también en el celular vertical)
    const ZB = -18, D = st.camT.z - ZB, tv = Math.tan((st.cam.fov || 45) * Math.PI / 360), halfH = D * tv, halfW = halfH * st.cam.aspect;
    const Rb = Math.min(6.2, halfW * .46), xMax = Math.max(1, halfW - Rb * .9), yTop = st.camAt.y + halfH - Rb * .75, yLo = Math.max(st.camAt.y + 1.5, Math.min(yTop - 1, st.portrait ? st.camAt.y + halfH * .3 : 11));
    const tgt = () => new TH.Vector3(rnd(-xMax, xMax), rnd(yLo, Math.max(yLo + .5, yTop)), ZB + rnd(-3, 3));
    // ---------- el plan: mismo para todos (cada quien cuenta su color) ----------
    const total = [], plan = [], decoyC = [VIOLET].concat([0, 1, 2, 3].filter(k => k >= n).map(k => VIVID[k]));
    for (let i = 0; i < n; i++) { total[i] = 9 + ri(7); for (let k = 0; k < total[i]; k++) plan.push({ c: VIVID[i], kind: ['kiku', 'kiku', 'botan', 'ring'][ri(4)] }); }
    const nd = ((st.edicion==='g:hanabi') ? 6 : 11) + ri(5) + (4 - n) * 4; for (let k = 0; k < nd; k++) { const r = Math.random(); plan.push(r < .45 ? { c: SILVER, kind: ['yanagi', 'strobe', 'senrin'][ri(3)] } : { c: decoyC[ri(decoyC.length)], kind: ['kiku', 'botan', 'ring'][ri(3)] }); }
    for (let k = plan.length - 1; k > 0; k--) { const j = ri(k + 1); [plan[k], plan[j]] = [plan[j], plan[k]]; }
    // en salvas: a veces 2, 3 o 4 a la vez; al final una ráfaga cerrada
    const groups = []; let q = 0; const fin = Math.floor(plan.length * .78);
    // Las salvas de presentación son individuales. No solapar dos
    // signos del mismo jugador aunque la mezcla los deje contiguos.
    while (q < plan.length) {
      const cierre=q>=fin;
      const objetivo=q<3 ? 1 : (st.edicion==='g:hanabi') ? 2 : Math.min(st.portrait ? 2 : 3,cierre ? 2+ri(2) : 1+ri(3));
      const s=[];
      while (q<plan.length && s.length<objetivo) {
        let j=q;
        while (j<plan.length && s.some(f=>f.c===plan[j].c)) j++;
        if (j===plan.length) break;
        [plan[j],plan[q]]=[plan[q],plan[j]];
        s.push(plan[q++]);
      }
      groups.push({s,fin:cierre});
    }
    if (G._hnFast) groups.length = Math.min(groups.length, G._hnFast); // solo pruebas
    await C.banner('¡Cuenta tu símbolo!<small>Descarta las aspas</small>', 1500);
    const pads = countPads(S0, (i, s) => { const p = P[i]; if (p.lock) return; const v = Math.max(0, Math.min(40, p.guess + s)); if (v === p.guess) return; p.editado = true; p.guess = v; pads.set(i, v); tone(520 + v * 16, 0, .06, 'triangle', .05); noise(0, .015, .03, 3500); },
      (i) => { const p = P[i]; if (p.lock || !st._hnPick) return; p.lock = true; pads.lock(i); tg.set(i, '<span class="hn-ok2">LISTO</span>'); C.sfx && C.sfx.coin && C.sfx.coin(1); });
    const tg = F.tags(st, P.map(p => p.mon), 'big');
    P.forEach((p, i) => tg.set(i, emblem(i)));
    const placeMotifs = () => tg.place();
    st.upd.push(placeMotifs);
    // Las salvas gemelas se cuentan al aparecer. Si la compu se distrae
    // pierde su figura o confunde otra, igual que al mirar la pantalla.
    const reconocer = [0, .81, .89, .955], confundir = [0, .038, .022, .01];
    const sellos=[];
    const mark = (point, color) => {
      if (st.s !== sc) return;
      const screen = point.clone().project(st.cam), id = VIVID.slice(0, n).indexOf(color);
      if (st.edicion==='g:hanabi') P.forEach((p,i) => {
        if (p.cpu && Math.random() < (i===id ? reconocer : confundir)[p.cpu])
          p.vistos = (p.vistos || 0) + 1;
      });
      const badge = document.createElement('div');
      badge.innerHTML = emblem(id);
      badge.style.cssText = `position:absolute;pointer-events:none;left:${(1 + screen.x) * 50}%;top:${(1 - screen.y) * 50}%;transform:translate(-50%,-50%);border-radius:50%;border:2px solid ${color};line-height:0;box-shadow:0 0 0 2px #141436`;
      // Nunca colocar dos sellos encima, tampoco si se solapan salvas.
      const size = Math.min(42, Math.max(27, innerWidth / 32));
      badge.firstChild.setAttribute('width', size); badge.firstChild.setAttribute('height', size);
      const host=document.getElementById('fzov');
      if (!host) return;
      const w=host.clientWidth, h=host.clientHeight, gap=size+9;
      const x=Math.max(gap/2,Math.min(w-gap/2,(1+screen.x)*w/2));
      const y=Math.max(gap/2,Math.min(h-gap/2,(1-screen.y)*h/2));
      let spotY=y;
      for (const d of [0,1,-1,2,-2,3,-3]) {
        const ny=y+d*gap;
        if (ny<gap/2 || ny>h*.65 || sellos.some(q=>Math.hypot(q.x-x,q.y-ny)<gap)) continue;
        spotY=ny; break;
      }
      const slot={badge,x,y:spotY}; sellos.push(slot);
      badge.style.left=x+'px'; badge.style.top=spotY+'px';
      host.appendChild(badge);
      // Sujetar el sello al estallido. Aparición corta y desvanecido para distinguir salvas consecutivas.
      const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      badge.animate?.([
        { opacity: .8, scale: quiet ? 1 : .72 },
        { opacity: 1, scale: 1, offset: .13 },
        { opacity: 1, scale: 1, offset: .76 },
        { opacity: 0, scale: 1 }
      ], { duration: 870, fill: 'both' });
      setTimeout(() => { badge.remove(); const i=sellos.indexOf(slot); if(i>=0) sellos.splice(i,1); }, 880);
    };
    let lastB = 0; for (const gp of groups) { let off = 0; gp.s.forEach((s, j) => { off += j ? rnd(.06, .32) : 0; const target = tgt();
        if (gp.s.length > 1) {
          target.x = xMax * ((j + .5) * 2 / gp.s.length - 1);
          if (st.portrait && j) off += .1;
          target.y=yLo+(yTop-yLo)*(j%2 ? .76 : .28);
        }
        lastB = Math.max(lastB, HB.shell(s.kind, s.c, target, { onBurst: () => mark(target, s.c), delay: off, big: s.c === SILVER && s.kind === 'yanagi' ? 1.1 : 1 })); });
      await sleep((gp.fin ? rnd(555, 680) : rnd(665, 950)) * (1 + (gp.s.length - 1) * .12)); }
    while (HB.now() < lastB) await sleep(100);
    st.toma?.cerrar?.(560);
    while (HB.now() < lastB + 2.2) await sleep(100);
    sellos.forEach(s=>s.badge.remove());
    const hook = st.upd.indexOf(placeMotifs);
    if (hook >= 0) st.upd.splice(hook, 1);
    P.forEach((p, i) => tg.set(i, ''));
    // ---------- elegir el número ----------
    P.forEach((p, i) => { // Partir de una estimación fija para que nadie pierda por tardar
      // en pulsar quince veces. No depende del color ni del resultado.
      p.guess = 10; pads.set(i, p.guess);
      if (!p.cpu) return;
      if (st.edicion==='g:hanabi') p.guess = Math.min(40, p.vistos || 0);
      else {
        const lv = Math.max(1, Math.min(3, p.cpu)), E = [[-3, -2, -1, -1, 0, 0, 1, 1, 2, 3], [-2, -1, -1, 0, 0, 0, 1, 1, 2], [-1, 0, 0, 0, 0, 1]][lv - 1];
        p.guess = Math.max(0, total[i] + E[ri(E.length)]);
      }
      p.cpuAt = rnd(1.5, 5.5);
    });
    // al elegir, la cámara baja un poco: los personajes suben y el control ya no los tapa
    let camY = 2.6; const camF = (t, dt) => { st.camAt.y += (camY - st.camAt.y) * (1 - Math.exp(-dt * 4)); }; st.upd.push(camF);
    pads.open(); st._hnPick = true; await C.banner('¿Cuántos de tu símbolo viste?', 1100); const ck = F.clock(12); { const ce = [...document.querySelectorAll('#fzov .fz-clock')].pop(); if (ce) ce.classList.add('hn-ck'); } // el reloj en el cielo: arriba puede estar el control de otro jugador
    await F.runLoop(st, (t) => { ck.set(t); P.forEach((p, i) => { if (p.cpu && !p.lock && t >= p.cpuAt) { p.lock = true; tg.set(i, '<span class="hn-ok2">LISTO</span>'); } }); tg.place(); return t >= 12 || P.every(p => p.lock); });
    st._hnPick = false; ck.rm(); P.forEach((p, i) => { if (!p.lock) {
      // Dejar el mando en la mesa no confirma la estimación inicial.
      if(!p.cpu && !p.editado){p.guess=0; pads.set(i,0);}
      p.lock = true; pads.lock(i);
    } }); await sleep(500); pads.rm();
    camY = 5.2; setTimeout(() => { const k = st.upd.indexOf(camF); if (k >= 0) st.upd.splice(k, 1); }, 2500);
    // ---------- revelar: cuenta que sube y, si atinó, un fuego de su color en su honor ----------
    for (const [i, p] of P.entries()) { const hc = C.COLS[i]; tg.set(i, `<span class="hn-t" style="--hc:${hc}">${p.guess} <small>de</small> <b>…</b></span>`); tg.place(); await sleep(350);
      const steps = Math.max(1, total[i]); for (let k = 1; k <= steps; k++) { tg.set(i, `<span class="hn-t" style="--hc:${hc}">${p.guess} <small>de</small> <b>${k}</b></span>`); tg.place(); tone(400 + k * 30, 0, .05, 'triangle', .035); await sleep(Math.max(28, 340 / steps)); }
      const d = Math.abs(p.guess - total[i]);
      st.grada?.dar(i,d===0?'triunfo':d<=2?'alegria':'pena');
      // Un crisantemo a escala del personaje confirma su cuenta exacta.
      if (d===0) G.FZ_HUELLA?.(st,i,p.mon,'M0 12C-2-2-12-3-4-13L0-19L4-13C12-3 2-2 0 12Z','#ff6c96',9,2.46,.83,-.34);
      if (d === 0) { tg.set(i, `<span class="hn-t" style="--hc:${hc}">${p.guess} <small>de</small> <b>${total[i]}</b></span><span class="hn-x">¡EXACTO!</span>`); C.sfx.coin(3); act(p.mon, 'cheer', 1.6); HB.shell('kiku', VIVID[i], new TH.Vector3(p.mon.position.x * 2.2, Math.min(yTop, yLo + 2), ZB + 4), { up: .9, R: 4.2 }); }
      else if (d <= 2) { tg.set(i, `<span class="hn-t" style="--hc:${hc}">${p.guess} <small>de</small> <b>${total[i]}</b></span><span class="hn-x" style="background:#fff">${p.guess < total[i] ? 'Faltó ' : 'Sobró '}${d}</span>`); C.sfx.coin(1); }
      tg.guia?.(i,p.guess/Math.max(1,p.guess,total[i]),0,total[i]/Math.max(1,p.guess,total[i]),p.guess>total[i]);
      tg.place(); await sleep(750); }
    // gana quien se acerque más; con «Ayuda» encendida un niño tiene un poco de margen
    const order = F.rankBy(n, i => -Math.max(0, Math.abs(P[i].guess - total[i]) - P[i].ay * .5)); await sleep(1100);
    const oro = F.primeros(order);
    oro.forEach(i => act(P[i].mon, 'dance', 3));
    const salvas = Math.max(2, oro.length);
    for (let k = 0; k < salvas; k++) {
      const x = xMax * ((2*k+1)/salvas-1);
      HB.shell(k%2 ? 'botan' : 'kiku', VIVID[oro[k%oro.length]], new TH.Vector3(x, yTop-k%2, ZB), { up: k%2 ? 1 : .8, big: 1.1*Math.sqrt(2/salvas) });
    }
    C.sfx.fan && C.sfx.fan(); await sleep(2200);
    tg.rm(); return order; } });
})();
