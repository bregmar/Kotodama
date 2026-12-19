// Kotodama: bandeja de té premium para «Té sin Derramar» (SOLO.bandeja, fiesta-minis-premio.js). Pedido de Mario, 2026-12-19:
// la bandeja y el té «no se ven bien, que sean premium». Todo hecho en código (sin emojis):
// obon redondo de laca negoro (bermellón gastado a negro) con maki-e dorado de hojas de arce y agua, orilla dorada,
// kyūsu de barro de Tokoname con asa de lado, dos yunomi esmaltados sobre chataku de madera, té sencha que baja de nivel
// y se queda horizontal (con oleaje) aunque la bandeja se ladee, vapor suave, plato con wagashi de momiji,
// gotas de té que caen y manchan el camino al derramar, y hojas de arce 3D que avisan la ráfaga de viento.
// G.FZ_BANDEJA(TH) → { g, set(f), tick(t, dt, a, sc), spill(sc, a, n), gust(sc, dir, at), clear(sc) }
(function () {
const G = K.games = K.games || {}, PI = Math.PI;
const rnd = (a, b) => a + Math.random() * (b - a);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const TX = {}; // texturas hechas una vez (se reusan entre partidas)
const tex = (k, f) => { if (TX[k]) return TX[k]; const TH = window.THREE, t = new TH.CanvasTexture(f()); if (TH.SRGBColorSpace) t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; return (TX[k] = t); };

// hoja de arce (momiji) de 7 puntas, para maki-e y para el viento
const leafPath = (g, cx, cy, R, rot) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.beginPath();
  for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * .42, L = R * (k === 3 ? 1 : k === 2 || k === 4 ? .92 : k === 1 || k === 5 ? .72 : .5);
    const a0 = a - .2, a1 = a + .2; g.lineTo(Math.cos(a0) * L * .38, Math.sin(a0) * L * .38); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a1) * L * .38, Math.sin(a1) * L * .38); }
  g.lineTo(0, R * .18); g.closePath(); g.restore(); };
// fondo del obon: laca negoro (bermellón con negro que asoma en la orilla) + maki-e de oro: agua (ryūsui) y hojas de arce
const trayTex = () => tex('tray', () => cv(512, 512, (g, w) => { const c = w / 2;
  const gr = g.createRadialGradient(c * .8, c * .75, 20, c, c, c); gr.addColorStop(0, '#d23a24'); gr.addColorStop(.7, '#b3261a'); gr.addColorStop(.93, '#7a170f'); gr.addColorStop(1, '#1a0b08'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.globalAlpha = .22; for (let k = 0; k < 90; k++) { const a = Math.random() * PI * 2, r = c * rnd(.75, .98); g.fillStyle = '#1b0a07'; g.beginPath(); g.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, rnd(4, 18), rnd(2, 6), a, 0, PI * 2); g.fill(); } g.globalAlpha = 1;
  // agua que corre (oro tenue)
  g.strokeStyle = 'rgba(240,200,110,.55)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 40; x < w - 40; x += 8) { const y = 300 + k * 18 + Math.sin(x / 38 + k) * 14; x === 40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  // hojas de maki-e con nervaduras
  [[150, 170, 46, .3], [210, 120, 30, -.6], [360, 380, 40, 2.2], [330, 175, 24, 1.1], [120, 360, 28, -1.9]].forEach(([x, y, R, r]) => { const lg = g.createLinearGradient(x - R, y - R, x + R, y + R); lg.addColorStop(0, '#fff0b2'); lg.addColorStop(.5, '#e2b24a'); lg.addColorStop(1, '#a8741c');
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 4; leafPath(g, x, y, R, r); g.fillStyle = lg; g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(120,70,10,.7)'; g.lineWidth = 1.3;
    for (let k = 0; k < 5; k++) { const a = r - PI / 2 + (k - 2) * .42; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8); g.stroke(); } });
  g.globalAlpha = .5; for (let k = 0; k < 160; k++) { g.fillStyle = '#f6d27a'; g.fillRect(rnd(60, w - 60), rnd(60, w - 60), 1.6, 1.6); } g.globalAlpha = 1; // polvo de oro (nashiji)
  const sh = g.createLinearGradient(0, 0, w, w); sh.addColorStop(.3, 'rgba(255,255,255,0)'); sh.addColorStop(.45, 'rgba(255,255,255,.12)'); sh.addColorStop(.55, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, w); }));
// pared del obon: negro brillante por fuera con una franja dorada
const wallTex = () => tex('wall', () => cv(512, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1612'); gr.addColorStop(.5, '#0d0605'); gr.addColorStop(1, '#1d0e0b'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c99a3a'; g.fillRect(0, 10, w, 3); g.fillRect(0, h - 12, w, 2); g.fillStyle = 'rgba(200,150,60,.5)'; for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, h / 2, 5, 0, PI * 2); g.fill(); } }));
// barro de Tokoname (rojo óxido con poros finos)
const clayTex = () => tex('clay', () => cv(256, 128, (g, w, h) => { g.fillStyle = '#a5482a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2200; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(70,20,8,.25)' : 'rgba(230,140,90,.18)'; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
  g.strokeStyle = 'rgba(60,18,8,.35)'; g.lineWidth = 1; for (let y = 6; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rnd(-1, 1)); g.stroke(); } }));
// esmalte del yunomi: celadón con escurrimientos y borde café (arriba del lienzo = borde)
const glazeTex = (k, b0, b1, d) => tex('gl' + k, () => cv(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, b0); gr.addColorStop(1, b1); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let n = 0; n < 26; n++) { const x = Math.random() * w, L = rnd(.3, .85) * h, wd = rnd(4, 11), dg = g.createLinearGradient(0, 0, 0, L); dg.addColorStop(0, d); dg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = rnd(.25, .55); g.fillStyle = dg; g.fillRect(x - wd / 2, 0, wd, L); }
  g.globalAlpha = .8; g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, 6); g.globalAlpha = .4; for (let n = 0; n < 300; n++) { g.fillStyle = Math.random() < .5 ? '#3d2a1a' : '#fff'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rnd(.4, 1.2), 0, PI * 2); g.fill(); } g.globalAlpha = 1; }));
// superficie del sencha: verde dorado, más claro al centro, brillo de luz
const teaTex = () => tex('tea', () => cv(256, 256, (g, w) => { const c = w / 2, gr = g.createRadialGradient(c * .8, c * .8, 6, c, c, c); gr.addColorStop(0, '#e6e27a'); gr.addColorStop(.55, '#b9b83c'); gr.addColorStop(.9, '#8a8a1e'); gr.addColorStop(1, '#5d5a12'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.globalAlpha = .25; for (let k = 0; k < 60; k++) { g.fillStyle = '#4f6a12'; g.fillRect(rnd(30, w - 30), rnd(30, w - 30), rnd(1, 3), rnd(1, 3)); } g.globalAlpha = .7; const hl = g.createRadialGradient(c * .62, c * .6, 2, c * .62, c * .6, c * .32); hl.addColorStop(0, 'rgba(255,255,240,.9)'); hl.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = hl; g.fillRect(0, 0, w, w); g.globalAlpha = 1; }));
// madera de keyaki para chataku y vapor/humo suave
const woodTex = () => tex('wood', () => cv(256, 256, (g, w) => { g.fillStyle = '#6a3a1c'; g.fillRect(0, 0, w, w); const c = w / 2; g.lineWidth = 2; for (let r = 6; r < c; r += rnd(5, 10)) { g.strokeStyle = `rgba(${Math.random() < .5 ? '40,18,6' : '150,90,45'},.4)`; g.beginPath(); g.ellipse(c + 20, c, r * 1.4, r, 0, 0, PI * 2); g.stroke(); }
  const sh = g.createRadialGradient(c * .7, c * .7, 4, c, c, c); sh.addColorStop(0, 'rgba(255,220,170,.25)'); sh.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = sh; g.fillRect(0, 0, w, w); }));
const puffTex = () => tex('puff', () => cv(128, 128, (g, w) => { const c = w / 2, gr = g.createRadialGradient(c, c, 2, c, c, c); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.5, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }));
const leafTex = (col) => tex('leaf' + col, () => cv(128, 128, (g, w) => { const lg = g.createLinearGradient(0, 0, w, w); lg.addColorStop(0, col); lg.addColorStop(1, '#7a1a0c'); leafPath(g, w / 2, w * .56, w * .44, 0); g.fillStyle = lg; g.fill(); g.strokeStyle = 'rgba(80,10,0,.6)'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * .42; g.beginPath(); g.moveTo(w / 2, w * .56); g.lineTo(w / 2 + Math.cos(a) * w * .34, w * .56 + Math.sin(a) * w * .34); g.stroke(); } }));
// nerikiri de momiji (dulce): degradado amarillo → rojo con forma de hoja marcada
const wagaTex = () => tex('waga', () => cv(128, 128, (g, w) => { const gr = g.createLinearGradient(0, w, w, 0); gr.addColorStop(0, '#f6c64a'); gr.addColorStop(.6, '#ef7a2c'); gr.addColorStop(1, '#c8341c'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(120,30,10,.45)'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * .5; g.beginPath(); g.moveTo(w / 2, w * .62); g.lineTo(w / 2 + Math.cos(a) * w * .45, w * .62 + Math.sin(a) * w * .45); g.stroke(); } }));

G.FZ_BANDEJA = (TH) => { const g = new TH.Group(), S = (c, o) => new TH.MeshStandardMaterial(Object.assign({ color: c, roughness: .5 }, o || {}));
  const mk = (geo, mat, x = 0, y = 0, z = 0, par = g) => { const m = new TH.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  const lac = S(0x140806, { roughness: .16, metalness: .1 }), gold = S(0xd8a945, { roughness: .25, metalness: .85 }), red = S(0xffffff, { map: trayTex(), roughness: .2, metalness: .05 });
  // obon: base con pie, fondo de maki-e, pared y orilla dorada
  const R = .6, H = .1; mk(new TH.CylinderGeometry(R * .82, R * .78, .05, 40), lac, 0, -.035, 0);
  mk(new TH.CylinderGeometry(R, R, .03, 56), lac, 0, 0, 0); const floor = mk(new TH.CircleGeometry(R - .015, 56), red, 0, .016, 0); floor.rotation.x = -PI / 2; floor.receiveShadow = true;
  mk(new TH.CylinderGeometry(R, R * .97, H, 56, 1, true), S(0xffffff, { map: wallTex(), roughness: .15, metalness: .1 }), 0, H / 2, 0);
  mk(new TH.CylinderGeometry(R - .02, R * .97 - .02, H, 56, 1, true), S(0x9c2014, { roughness: .25, side: TH.BackSide }), 0, H / 2, 0);
  const lip = mk(new TH.TorusGeometry(R - .01, .014, 8, 64), gold, 0, H, 0); lip.rotation.x = PI / 2;
  // kyūsu (atrás a la izquierda): cuerpo de barro, tapa con botón, pico y asa de lado
  const ky = new TH.Group(); ky.position.set(-.2, .015, -.2); g.add(ky); const clay = S(0xffffff, { map: clayTex(), roughness: .55 });
  const kb = mk(new TH.SphereGeometry(.15, 28, 18), clay, 0, .12, 0, ky); kb.scale.set(1, .82, 1);
  mk(new TH.CylinderGeometry(.075, .08, .025, 20), clay, 0, .235, 0, ky); const lid = mk(new TH.SphereGeometry(.078, 20, 10, 0, PI * 2, 0, PI / 2), clay, 0, .243, 0, ky); lid.scale.y = .45;
  mk(new TH.SphereGeometry(.022, 12, 8), clay, 0, .285, 0, ky); mk(new TH.TorusGeometry(.13, .006, 6, 40), S(0x4a1a0c, { roughness: .6 }), 0, .2, 0, ky).rotation.x = PI / 2;
  const sp = mk(new TH.CylinderGeometry(.018, .04, .16, 12), clay, .17, .16, .06, ky); sp.rotation.z = -1.0; sp.rotation.y = -.35;
  const hd = mk(new TH.CylinderGeometry(.03, .036, .2, 12), clay, -.08, .14, .2, ky); hd.rotation.x = PI / 2 - .25; hd.rotation.z = .4; ky.rotation.y = .5;
  // dos yunomi sobre chataku: pared esmaltada, interior, té y menisco
  const cups = []; [[.16, -.18, 0], [.26, .16, 1]].forEach(([x, z, k]) => { const c = new TH.Group(); c.position.set(x, .015, z); g.add(c);
    const ch = mk(new TH.CylinderGeometry(.13, .12, .025, 32), S(0xffffff, { map: woodTex(), roughness: .35 }), 0, .012, 0, c); ch.receiveShadow = true; mk(new TH.TorusGeometry(.125, .008, 6, 36), S(0x3a1a0a, { roughness: .3 }), 0, .025, 0, c).rotation.x = PI / 2;
    const gz = k ? glazeTex(1, '#d9d2c0', '#9e8f78', 'rgba(90,70,50,.9)') : glazeTex(0, '#a9c7b0', '#5f8a72', 'rgba(40,80,60,.9)'), CH = .2, r1 = .085, r0 = .066, y0 = .03;
    mk(new TH.CylinderGeometry(r1, r0, CH, 32, 1, true), S(0xffffff, { map: gz, roughness: .22, metalness: .05 }), 0, y0 + CH / 2, 0, c);
    mk(new TH.CylinderGeometry(r1 * .93, r0 * .9, CH, 32, 1, true), S(k ? 0xefe6d2 : 0xcfe3d2, { roughness: .2, side: TH.BackSide }), 0, y0 + CH / 2, 0, c);
    mk(new TH.CylinderGeometry(r0 * .9, r0 * .82, .02, 24), S(0x8a6a4a, { roughness: .7 }), 0, y0 + .005, 0, c); // pie sin esmalte
    mk(new TH.TorusGeometry(r1 * .965, .006, 6, 40), S(0x5a3a22, { roughness: .3 }), 0, y0 + CH, 0, c).rotation.x = PI / 2;
    const surf = new TH.Group(); c.add(surf); const tea = mk(new TH.CircleGeometry(1, 32), S(0xffffff, { map: teaTex(), roughness: .06, metalness: .15, emissive: 0x2a2a06, emissiveIntensity: .4 }), 0, 0, 0, surf); tea.rotation.x = -PI / 2; tea.castShadow = false;
    const men = mk(new TH.TorusGeometry(1, .035, 4, 40), S(0x6d6a1a, { roughness: .1, metalness: .2 }), 0, .002, 0, surf); men.rotation.x = PI / 2; men.castShadow = false;
    cups.push({ c, surf, y0, CH, r0: r0 * .9, r1: r1 * .93, top: new TH.Vector3(0, y0 + CH, 0) }); });
  // plato de cerámica con dos nerikiri de momiji y palillo kuromoji
  const pl = new TH.Group(); pl.position.set(-.18, .015, .24); pl.rotation.y = .4; g.add(pl); const plate = mk(new TH.CylinderGeometry(.17, .14, .025, 4), S(0xf4efe4, { roughness: .2 }), 0, .015, 0, pl); plate.rotation.y = PI / 4; plate.scale.set(1.15, 1, .8);
  mk(new TH.TorusGeometry(.17, .006, 4, 4), S(0x2a4a8a, { roughness: .2 }), 0, .03, 0, pl).rotation.set(PI / 2, 0, PI / 4);
  [-.05, .06].forEach((x, k) => { const w = mk(new TH.SphereGeometry(.055, 20, 14), S(0xffffff, { map: wagaTex(), roughness: .75 }), x, .055, k ? .01 : -.02, pl); w.scale.set(1, .62, 1); w.rotation.y = k * 2; });
  mk(new TH.CylinderGeometry(.005, .004, .2, 6), S(0xc9a46a, { roughness: .7 }), .02, .04, .08, pl).rotation.set(PI / 2, 0, 1.2);
  g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  // vapor
  const puffs = []; const pm = puffTex(); for (let k = 0; k < 10; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: pm, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { cup: k % 2, t: k / 10 }; g.add(s); puffs.push(s); }
  let f = 1, slosh = 0, sv = 0, aPrev = 0; const drops = [], splats = [], leaves = []; const W = new TH.Vector3();
  const set = (v) => { f = Math.max(0, Math.min(1, v)); };
  const tick = (t, dt, a) => { const da = (a - aPrev) / Math.max(dt, .001); aPrev = a; sv += (-slosh * 60 - sv * 6 - da * 1.6) * dt; slosh += sv * dt; slosh = Math.max(-.35, Math.min(.35, slosh));
    cups.forEach((C, i) => { const lv = .12 + f * .72, y = C.y0 + C.CH * lv, r = C.r0 + (C.r1 - C.r0) * lv; C.surf.position.y = y; C.surf.rotation.z = a * .92 + slosh * (i ? .8 : 1); C.surf.scale.setScalar(r * .985); C.surf.visible = f > .02; });
    puffs.forEach(s => { const u = s.userData; u.t += dt * .45; if (u.t > 1) u.t -= 1; const C = cups[u.cup], k = u.t; s.position.set(C.c.position.x + Math.sin(t * 2 + u.cup * 3 + k * 6) * .03 * (1 + k * 2), C.c.position.y + C.y0 + C.CH + .02 + k * .55, C.c.position.z + k * .04); s.scale.setScalar(.06 + k * .22); s.material.opacity = (f > .05 ? .5 : .15) * Math.sin(k * PI) * (k < .15 ? k / .15 : 1); });
    // gotas y manchas
    for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.userData.v.y -= 9.8 * dt; d.position.addScaledVector(d.userData.v, dt); d.scale.set(1, 1 + Math.min(2.2, d.userData.v.length() * .5), 1); d.lookAt(W.copy(d.position).add(d.userData.v)); d.rotateX(PI / 2); if (d.position.y < .03) { const sc = d.parent; sc.remove(d); drops.splice(k, 1); if (splats.length < 40) { const m = new TH.Mesh(new TH.CircleGeometry(rnd(.06, .14), 14), new TH.MeshStandardMaterial({ color: 0x7a7a22, roughness: .08, metalness: .2, transparent: true, opacity: .75, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(d.position.x, .025 + splats.length * .0004, d.position.z); m.scale.set(1, rnd(.6, 1), 1); m.userData.life = 6; sc.add(m); splats.push(m); } } }
    for (let k = splats.length - 1; k >= 0; k--) { const m = splats[k]; m.userData.life -= dt; m.material.opacity = Math.min(.75, m.userData.life / 3 * .75); if (m.userData.life <= 0) { m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); splats.splice(k, 1); } }
    for (let k = leaves.length - 1; k >= 0; k--) { const l = leaves[k], u = l.userData; u.life -= dt; l.position.addScaledVector(u.v, dt); l.position.y += Math.sin(t * 6 + u.ph) * dt * .6; l.rotation.x += u.w.x * dt; l.rotation.y += u.w.y * dt; l.rotation.z += u.w.z * dt; l.material.opacity = Math.min(1, u.life * 2); if (u.life <= 0) { l.parent && l.parent.remove(l); l.material.dispose(); leaves.splice(k, 1); } } };
  const dropMat = new TH.MeshStandardMaterial({ color: 0xc9c25a, roughness: .02, metalness: .1, emissive: 0x3a3a08, transparent: true, opacity: .7, depthWrite: false }), dropGeo = new TH.SphereGeometry(.022, 10, 8);
  // derrame: gotas que saltan del yunomi más bajo y caen al camino
  const spill = (sc, a, n = 1) => { if (f <= 0) return; const C = cups[a > 0 ? 1 : 0]; for (let k = 0; k < n; k++) { if (drops.length > 60) return; const d = new TH.Mesh(dropGeo, dropMat); W.set(Math.sign(a) * C.r1 * .95, C.y0 + C.CH, 0); C.c.localToWorld(W); d.position.copy(W);     d.userData.v = new TH.Vector3(Math.sign(a) * rnd(.6, 1.6), rnd(.4, 1.4), rnd(-.5, .5)); sc.add(d); drops.push(d); } };
  // ráfaga: hojas de arce que cruzan desde un lado (aviso del viento, sin emojis)
  const gust = (sc, dir, at, n = 9) => { const cols = ['#ff7a2a', '#e8401c', '#f6b23a', '#d22a18']; for (let k = 0; k < n; k++) { const m = new TH.Mesh(new TH.PlaneGeometry(.32, .32), new TH.MeshStandardMaterial({ map: leafTex(cols[k % 4]), transparent: true, alphaTest: .4, side: TH.DoubleSide, roughness: .6 }));
    m.position.set(at.x - dir * rnd(3, 5.5), at.y + rnd(-.4, 1.4), at.z + rnd(-1.5, 1.5)); m.userData = { v: new TH.Vector3(dir * rnd(2.6, 3.8), rnd(-.2, .3), rnd(-.3, .3)), w: new TH.Vector3(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)), life: rnd(1.8, 2.6), ph: rnd(0, 6) }; sc.add(m); leaves.push(m); } };
  const clear = () => { [...drops, ...splats, ...leaves].forEach(o => o.parent && o.parent.remove(o)); drops.length = splats.length = leaves.length = 0; };
  return { g, set, tick, spill, gust, clear }; };
})();
