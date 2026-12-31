// Kotodama: Hanetsuki rehecho (pedido de Mario 2026-12-17): patio de santuario en Año Nuevo, raquetas hagoita pintadas en la mano,
// volante de semilla con plumas que deja estela, golpe con destello y «¡PAN!», y la tinta del castigo pintada EN LA CARA con pincel
// (el personaje voltea, el pincel pasa, salpica y la marca se queda pegada a la cabeza). Diseño original.
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms)), PI = Math.PI;
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cv = (w, h, f) => X().canvasTex(w, h, f);
const bone = (o, re) => { let b = null; o.traverse(n => { if (!b && n.isBone && re.test(n.name)) b = n; }); return b; };

// ---------- escenario premium (2026-12-17, «escenarios deslumbrantes»): amanecer del Año Nuevo (hatsuhinode) ----------
// cielo de amanecer con el Fuji, pagoda, ciruelos en flor, cometas edo-dako en el cielo y pétalos con escarcha brillando
const S3on = () => !!(G.FZ_SCN3 && G.FZ_SCN3.on());
const kite = (st, sc, txt, bg, at) => { const TH = T(), S3 = G.FZ_SCN3, t = S3.tex(S3.cv(160, 200, (c, w, h) => { c.fillStyle = '#f6efe0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a1a12'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 90); g.addColorStop(0, bg); g.addColorStop(1, '#5a0e0e'); c.fillStyle = g; c.beginPath(); c.arc(w / 2, h * .52, 62, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.font = '900 84px "Hiragino Mincho ProN","Yu Mincho",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h * .53); c.fillStyle = '#e8b830'; c.fillRect(10, 10, w - 20, 10); c.fillRect(10, h - 20, w - 20, 10); }));
  const g = new TH.Group(), k = new TH.Mesh(new TH.PlaneGeometry(3.2, 4), new TH.MeshStandardMaterial({ map: t, side: TH.DoubleSide, roughness: .8 })); g.add(k);
  const tails = []; [-1, 1].forEach(s => { const tl = new TH.Mesh(new TH.PlaneGeometry(.22, 5, 1, 10), new TH.MeshStandardMaterial({ color: s < 0 ? 0xd8261c : 0xf2c23a, side: TH.DoubleSide })); tl.position.set(s * 1.1, -4.4, 0); g.add(tl); tails.push(tl); });
  const P = new Float32Array([0, 0, 0, at[0] * .6 + 6, -at[1], -at[2] * .5]); const ln = new TH.Line(new TH.BufferGeometry(), new TH.LineBasicMaterial({ color: 0x3a2a2a, transparent: true, opacity: .45 })); ln.geometry.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.add(ln);
  g.position.set(...at); sc.add(g); const ph = Math.random() * 6; S3.tick(st, sc, (tt) => { g.rotation.z = Math.sin(tt * .9 + ph) * .12; g.rotation.y = Math.sin(tt * .6 + ph) * .2; g.position.y = at[1] + Math.sin(tt * .7 + ph) * .8; tails.forEach((tl, i) => tl.rotation.z = Math.sin(tt * 2.4 + i) * .15); }); return g; };
const haneDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, low = S3.low();
  S3.light(sc, { sky: '#ffe6dc', ground: '#8a7060', hemi: 1.1, sunC: '#ffd6aa', sun: 2.3, fog: ['#f2cdb8', 60, 240] });
  S3.sky(st, sc, { top: '#3768bc', mid: '#a9c2e6', hor: '#ffc29a', low: '#f2cdb8', sun: [-.42, .05, -1], sunC: '#ffaa60', sunS: 2, halo: 1.5, clouds: .55, cloud: '#fff2e4', cloudS: '#d898a8' });
  S3.ranges(sc, { haze: '#f2c8b4', sunA: -1.98, layers: [{ r: 260, h: 34, col: '#7f84b8', rim: '#e8a8a8', fuji: [-1.28, 96, .4], snow: .55, snowC: '#fff4f0', seed: 3.3, mist: .55 }, { r: 190, h: 26, col: '#6a6c9a', rim: '#d89090', seed: 6.1, mist: .5 }, { r: 130, h: 14, col: '#4f5a72', rim: '#a07878', seed: 9.2, mist: .45 }] });
  S3.mist(sc, { r: 120, h: 16, col: '#ffe2d0', a: .55 }); S3.puffs(st, sc, { pal: S3.PAL.gold, n: 8, r: [190, 260], y: [35, 75], a0: -Math.PI * .95, a1: -Math.PI * .05 });
  S3.hideFloors(sc); S3.ground(sc, { kind: 'gravel', col: '#e2e2e6', haze: '#d8b8a8', fade0: 24, fade1: 120 });
  const pg = FX2.pagoda(5, { s: 2.3 }); pg.position.set(-15, 0, -26); pg.scale.setScalar(1.6); sc.add(pg);
  const sk = (x, z) => Math.abs(x) < 9 && z > -16 || Math.hypot(x + 15, z + 26) < 5;
  S3.grove(sc, () => FX2.sakura([0xffffff, 0xffe8ee, 0xffb8cc, 0xfff4f6]), S3.ring(low ? 10 : 16, 12, 34, { a0: -Math.PI, a1: 0, skip: sk, gap: 3.4, s: [1, 1.4] }), { variants: 3, cast: true });
  S3.grove(sc, () => FX2.sakura([0xe8457a, 0xff6a9a, 0xd8306a, 0xff8ab0]), S3.ring(low ? 4 : 7, 12, 30, { a0: -Math.PI, a1: 0, skip: sk, gap: 3.4, s: [1, 1.3] }), { variants: 2, cast: true });
  S3.grove(sc, () => FX2.pine(0x2c5e34), S3.ring(low ? 5 : 8, 16, 36, { a0: -Math.PI, a1: 0, skip: sk, gap: 4, s: [1.1, 1.5] }), { variants: 2 });
  kite(st, sc, '寿', '#d8261c', [-16, 20, -44]); kite(st, sc, '福', '#1d4fa0', [14, 25, -56]); kite(st, sc, '龍', '#2a7a3a', [34, 17, -70]);
  S3.rays(st, sc, { n: 5, dir: [.42, -.45, .78], pts: [[-14, 12, -20], [-7, 13, -22], [0, 12, -24], [-18, 11, -14], [6, 12, -22]], len: [22, 30], w: [1.6, 3], col: '#ffd0a0', a: .12 });
  S3.motes(st, sc, { kind: 'petal', n: low ? 70 : 120, box: [0, 4, -3, 26, 8, 16], cols: ['#ffffff', '#ffe0ea', '#ffc2d4'], size: .24, fall: .45, wind: .4, sway: .5 });
  S3.motes(st, sc, { kind: 'glow', n: 50, box: [0, 2.5, -2, 18, 4, 10], cols: ['#fff2d8', '#ffffff'], size: .07, fall: .1, sway: .4, a: .9 }); };

// ---------- escenario: patio del santuario en Año Nuevo ----------
const kadomatsu = () => { const TH = T(), g = new TH.Group(); [[0, 0, 1.9], [-.2, .15, 1.5], [.2, .15, 1.3]].forEach(([x, z, h]) => { const b = mesh(new TH.CylinderGeometry(.13, .13, h, 10), Mt(0x5aa64a, { roughness: .4 }), x, h / 2 + .3, z); g.add(b); const cut = mesh(new TH.CircleGeometry(.13, 10), Mt(0xd9e8b0), x, h + .3, z); cut.rotation.x = -PI / 2 + .6; g.add(cut); });
  g.add(mesh(new TH.CylinderGeometry(.55, .5, .6, 14), Mt(0xc9a86a, { roughness: .9 }), 0, .3, .05)); [.1, .45].forEach(y => { const r = mesh(new TH.TorusGeometry(.53, .04, 6, 20), Mt(0x6b4a2a), 0, y, .05); r.rotation.x = PI / 2; g.add(r); });
  for (let k = 0; k < 7; k++) { const p = mesh(new TH.ConeGeometry(.22, .55, 6), Mt(0x2f6b3a, { flatShading: true }), Math.cos(k) * .4, .75, Math.sin(k) * .35); p.rotation.z = Math.cos(k) * .9; p.rotation.x = Math.sin(k) * .9; g.add(p); }
  g.add(mesh(new TH.SphereGeometry(.09, 8, 6), Mt(0xd7261e), .35, .8, .3)); g.add(mesh(new TH.SphereGeometry(.09, 8, 6), Mt(0xd7261e), .28, .9, .38)); return g; };
const kohaku = (w, h) => { const t = cv(512, 128, (g) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#d7261e' : '#fbf6ee'; g.fillRect(k * 32, 0, 32, 128); } const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(.3, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); });
  t.wrapS = 1000; t.repeat.x = w / 8; const m = new (T().Mesh)(new (T().PlaneGeometry)(w, h, 24, 1), new (T().MeshStandardMaterial)({ map: t, roughness: .85, side: 2 })); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.2) * .06); m.geometry.computeVertexNormals(); m.receiveShadow = true; return m; };
const scene = (st, sc) => { const TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS;
  if (FX2) { const hall = FX2.hall({ w: 7, d: 4, h: 2 }); hall.scale.setScalar(1.15); hall.position.set(0, 0, -13); sc.add(hall); }
  const tr = PT.torii(1.7); tr.position.set(0, 0, -7.5); sc.add(tr);
  // cerca de tela roja y blanca con cuerda de farolitos
  [-1, 1].forEach(sd => { const m = kohaku(9, 1.5); m.position.set(sd * 6.4, 1.1, -6); sc.add(m); [-4.4, 0, 4.4].forEach(x => sc.add(mesh(new TH.CylinderGeometry(.06, .07, 2.4, 6), Mt(0x6b4a2a), sd * 6.4 + x, 1.2, -5.95)));
    if (FX2) for (let k = 0; k < 6; k++) { const l = FX2.chochin(.22, k % 2 ? 0xffffff : 0xd42a1e); l.position.set(sd * 6.4 - 3.8 + k * 1.5, 2.55 - Math.sin(k / 5 * PI) * .25, -5.9); sc.add(l); } });
  // shimenawa con shide entre los pilares del torii
  const sm = mesh(new TH.CylinderGeometry(.12, .12, 3.6, 8), Mt(0xe8d6a0, { roughness: 1 }), 0, 3.4, -7.35); sm.rotation.z = PI / 2; sc.add(sm);
  for (let k = -2; k <= 2; k++) { const sd = mesh(new TH.BoxGeometry(.18, .45, .01), Mt(0xffffff), k * .7, 3.05, -7.25); sd.rotation.z = .2 * (k % 2 ? 1 : -1); sc.add(sd); }
  [-1, 1].forEach(sd => { const k = kadomatsu(); k.position.set(sd * 2.2, 0, -7.2); sc.add(k); });
  // ciruelos (ume) en flor, típicos de Año Nuevo
  if (S3on()) haneDeco(st, sc);
  if (FX2) [[-8, -9], [8, -9.5], [-11, -4], [11, -3.5]].forEach(([x, z]) => { const t = FX2.sakura([0xffffff, 0xffe0ea, 0xff9ab8, 0xfff2f6]); t.scale.setScalar(1.25); t.position.set(x, 0, z); sc.add(t); });
  // tapete rojo (mōsen) donde se juega
  const rug = mesh(new TH.BoxGeometry(9.5, .03, 2.6), Mt(0xc8202a, { roughness: .95 }), 0, .015, 0); sc.add(rug); [-1, 1].forEach(s => sc.add(mesh(new TH.BoxGeometry(9.5, .035, .08), Mt(0xf2b632, { metalness: .4, roughness: .4 }), 0, .02, s * 1.26)));
};

// ---------- hagoita: raqueta de madera con cara pintada ----------
const hagoita = (c) => { const TH = T(), g = new TH.Group(); const hex = '#' + c.toString(16).padStart(6, '0');
  const face = cv(128, 224, (x) => { x.fillStyle = '#f3e4c6'; x.fillRect(0, 0, 128, 224); const gr = x.createLinearGradient(0, 0, 0, 224); gr.addColorStop(0, hex); gr.addColorStop(1, '#2a1a40'); x.fillStyle = gr; x.fillRect(8, 8, 112, 208);
    x.fillStyle = '#f2b632'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(30 + (k * 37) % 80, 40 + k * 38, 22, 9, 0, 0, 7); x.fill(); }
    for (let k = 0; k < 6; k++) { const px = 25 + (k * 53) % 80, py = 30 + k * 32; x.fillStyle = k % 2 ? '#ffffff' : '#ff8ab0'; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(px + Math.cos(j * 1.26) * 6, py + Math.sin(j * 1.26) * 6, 5, 0, 7); x.fill(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill(); }
    x.strokeStyle = '#f2b632'; x.lineWidth = 5; x.strokeRect(8, 8, 112, 208); });
  const wood = Mt(0xd9b07a, { roughness: .6 }), m = [wood, wood, wood, wood, new TH.MeshStandardMaterial({ map: face, roughness: .5 }), wood];
  const blade = new TH.Mesh(new TH.BoxGeometry(.26, .44, .04), m); blade.position.y = .34; blade.castShadow = true; g.add(blade);
  g.add(mesh(new TH.CylinderGeometry(.035, .04, .22, 8), Mt(0xc89a60), 0, .03, 0)); g.add(mesh(new TH.CylinderGeometry(.045, .045, .06, 8), Mt(c), 0, -.06, 0)); return g; };

// ---------- volante: semilla negra brillante + plumas de colores ----------
const shuttle = () => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.SphereGeometry(.1, 16, 12), Mt(0x0c0c10, { roughness: .15, metalness: .3 })));
  { const cl = mesh(new TH.CylinderGeometry(.05, .07, .08, 10), Mt(0xf2b632, { metalness: .5, roughness: .3 }), 0, 0, -.1); cl.rotation.x = PI / 2; g.add(cl); }
  [0xff4d6d, 0xffd45a, 0x3dd6ff, 0x3cc47c, 0xc39bff].forEach((c, k) => { const a = k / 5 * PI * 2, f = mesh(new TH.SphereGeometry(.07, 8, 6), Mt(c, { roughness: .6, emissive: c, emissiveIntensity: .15 })); f.scale.set(.55, .25, 2.6); f.position.set(Math.cos(a) * .07, Math.sin(a) * .07, -.3); f.rotation.set(Math.sin(a) * .35, -Math.cos(a) * .35, 0); g.add(f); });
  return g; };

// ---------- tinta: marcas de pincel con sumi (círculo, bigotes, cruz) ----------
const inkTex = (n) => cv(256, 256, (g) => { g.strokeStyle = '#0d0b10'; g.fillStyle = '#0d0b10'; g.lineCap = 'round'; g.lineJoin = 'round';
  const brush = (pts, w0, w1) => { for (let i = 1; i < pts.length; i++) { const t = i / (pts.length - 1); g.lineWidth = w0 + (w1 - w0) * t + Math.sin(i * 1.7) * 1.5; g.globalAlpha = .92 - t * .15; g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } g.globalAlpha = 1; };
  const arc = (cx, cy, r, a0, a1, n2 = 30) => { const p = []; for (let i = 0; i <= n2; i++) { const a = a0 + (a1 - a0) * i / n2; p.push([cx + Math.cos(a) * r * (1 + Math.sin(i) * .03), cy + Math.sin(a) * r]); } return p; };
  if (n === 1) brush(arc(150, 118, 50, -2.6, 3.5), 24, 10); // círculo alrededor del ojo
  else if (n === 2) { [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([s, k]) => brush([[128 + s * 40, 150 + k * 18], [128 + s * 80, 140 + k * 26], [128 + s * 118, 136 + k * 34]], 16, 5)); g.beginPath(); g.arc(128, 150, 10, 0, 7); g.fill(); } // bigotes
  else { brush([[70, 60], [120, 100], [175, 148]], 26, 11); brush([[175, 58], [124, 104], [72, 150]], 26, 11); } // cruz en la mejilla
  for (let k = 0; k < 10; k++) { g.globalAlpha = rnd(.6, 1); g.beginPath(); g.arc(rnd(30, 226), rnd(30, 226), rnd(1.5, 5), 0, 7); g.fill(); } g.globalAlpha = 1; });
const splash = (st, at) => { const TH = T(); for (let k = 0; k < 16; k++) { const d = mesh(new TH.SphereGeometry(rnd(.025, .06), 6, 5), Mt(0x0d0b10, { roughness: .1 })); d.castShadow = false; d.position.copy(at); st.s.add(d);
    const v = new TH.Vector3(rnd(-1.6, 1.6), rnd(.5, 2.4), rnd(.2, 1.8)), t0 = performance.now(); st.fx.push({ obj: d, upd: (now, dt) => { d.position.addScaledVector(v, dt); v.y -= 8 * dt; if (d.position.y < .03) { d.position.y = .03; d.scale.set(1.6, .15, 1.6); v.set(0, 0, 0); } return now - t0 < 1400; } }); } };
const brushMesh = () => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.CylinderGeometry(.03, .035, .55, 8), Mt(0xc9a46a), 0, .3, 0)); g.add(mesh(new TH.CylinderGeometry(.04, .04, .05, 8), Mt(0x2a2a2a), 0, .03, 0)); const tip = mesh(new TH.ConeGeometry(.045, .16, 8), Mt(0x0d0b10, { roughness: .3 }), 0, -.07, 0); tip.rotation.x = PI; g.add(tip); return g; };

// pinta la marca en la cara: voltea a la cámara, pasa el pincel, salpica y la marca queda pegada a la cabeza
const paint = async (st, mon, n, faceRot) => { const TH = T(), C = X(), r0 = mon.rotation.y; await st.tween(220, (e) => { mon.rotation.y = r0 + (0 - r0) * e; }); mon.updateMatrixWorld(true);
  const box = new TH.Box3().setFromObject(mon), H = box.max.y - box.min.y, hb = bone(mon, /^head$/i);
  // Si la malla no llegó a cargar, no construir una pincelada de tamaño
  // infinito. Recuperar la pose antes de continuar con el siguiente saque.
  if (!Number.isFinite(H) || H <= 0 || !Number.isFinite(box.max.x - box.min.x) || !Number.isFinite(box.max.z)) {
    await st.tween(260, e => { mon.rotation.y = faceRot * e; });
    return;
  }
  // los huesos no coinciden con la malla visible: la cara se ubica con la caja del personaje (ya volteado a la cámara, +z)
  const fw = new TH.Vector3(0, 0, 1), s = Math.min(H * .5, (box.max.x - box.min.x) * .68), fz = mon.position.z + (box.max.z - mon.position.z) * .97;
  const at = new TH.Vector3(mon.position.x + (box.max.x + box.min.x - 2 * mon.position.x) * .25, box.min.y + H * .64, fz + .03);
  const dec = new TH.Mesh(new TH.PlaneGeometry(s, s), new TH.MeshBasicMaterial({ map: inkTex(((n - 1) % 3) + 1), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); dec.position.copy(at); dec.lookAt(at.clone().add(fw)); dec.renderOrder = 5; st.s.add(dec);
  const br = brushMesh(); br.scale.setScalar(Math.max(.8, H * .9)); st.s.add(br); const p0 = at.clone().add(new TH.Vector3(-s * .6, s * .5, .12)), p1 = at.clone().add(new TH.Vector3(s * .6, -s * .3, .12));
  C.tone(300, 0, .25, 'triangle', .05, 140); await st.tween(380, (e) => { br.position.lerpVectors(p0, p1, e); br.rotation.z = -.6 + e * 1.1; dec.material.opacity = Math.min(1, e * 1.3); });
  splash(st, at); C.tone(120, 0, .2, 'sine', .08, 60); if (K.noise) K.noise(0, .18, .12, 900); act(mon, 'fall', 1.2); mon.userData.hitK = 1;
  const salida = br.position.y, escala = br.scale.x;
  await st.tween(200, e => {
    br.position.y = salida + .26 * e;
    br.scale.setScalar(escala * (1 - e * e));
  });
  st.s.remove(br);
  br.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  (hb || mon).attach(dec); await sleep(350); await st.tween(260, (e) => { mon.rotation.y = faceRot * e; }); };

// Las tres flores son los puntos que hacen falta para ganar. El color,
// la palabra y la señal sobre el volante sirven también al jugar con mando.
const guia = (pl, P) => {
  const C = X(), host = document.getElementById('fzov');
  const bar = document.createElement('div');
  bar.className = 'fz-hane';
  bar.innerHTML = `<style>
    .fz-hane{position:absolute;inset:0;pointer-events:none;z-index:8;font:800 clamp(15px,2vw,24px)/1.1 'Baloo 2',system-ui}
    .fz-hane section{position:absolute;top:calc(env(safe-area-inset-top) + 12px);display:flex;align-items:center;gap:.45em;padding:.26em .7em .26em .28em;min-width:7em;
      background:linear-gradient(#413668,#1e173c);border:2px solid #fff6d7;color:#fff;border-radius:3em;box-shadow:0 3px 0 #271334,0 6px 11px #22183952}
    .fz-hane section:first-of-type{left:calc(env(safe-area-inset-left) + 12px)}
    .fz-hane section:last-of-type{right:calc(env(safe-area-inset-right) + 12px);flex-direction:row-reverse;padding:.26em .28em .26em .7em}
    .fz-hane img{width:2.5em;height:2.5em;object-fit:contain;background:linear-gradient(#fff8,var(--c)),var(--c);border:2px solid #fff6da;border-radius:50%}
    .fz-hane div{flex:1;text-align:center}.fz-hane strong{white-space:nowrap}
    .fz-hane span{display:flex;justify-content:center;gap:.3em;margin-top:.15em}
    .fz-hane svg{width:1em;height:1em;fill:#160e2e;stroke:#dbc2c4;stroke-width:1.2}
    .fz-hane svg.punto{fill:#ffce44;stroke:#fffaaf}.fz-hane circle{stroke:none;fill:#fff2d4}
    .fz-hane :is([data-hane=ya],[data-hane=punto]) svg.punto{fill:#bc303d;stroke:#6d1626}
    .fz-hane [data-hane=prepara]{border-color:#80eeff;color:#9df8ff}
    .fz-hane [data-hane=ya],#fzov .fz-pad.tap[data-hane=ya]>b,.fz-hane [data-hane=punto]{
      color:#412119;background:linear-gradient(#fff09b,#ffb52f);box-shadow:0 0 0 3px #914125,0 0 0 6px #fff5b7,0 8px 12px #38102e66}
    .fz-hane [data-hane=listo]{background:#00634d}
    .fz-hane [data-hane=antes],.fz-hane [data-hane=tarde]{background:#8f2540}
    #fzov .fz-pad.tap[data-hane=ya]{filter:brightness(1.16) drop-shadow(0 0 7px #ffe576)}
    @media(max-width:540px),(max-height:500px){
      .fz-hane section{font-size:clamp(12px,3.6vw,16px);min-width:6.6em}
      .fz-hane img{width:1.85em;height:1.85em}
    }
    @media(max-width:370px){.fz-hane img{display:none}.fz-hane section{border-color:var(--c);min-width:5em}}
  </style>`;
  const flor = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6 -4 1 6 5 10C-4 12 2 22 8 18C8 26 16 26 16 18C22 22 28 12 19 10C23 6 18 -4 12 5Z"/><circle cx="12" cy="12" r="2.6"/></svg>';
  const pads = host.querySelectorAll('.fz-pads .fz-pad.tap');
  let j = 0;
  const tarjetas = P.map((p,i) => {
    const card = document.createElement('section'), c = pl[i].c;
    card.style.setProperty('--c', C.COLS[i]);
    card.innerHTML = '<img><div><strong></strong><span>' + flor.repeat(3) + '</span></div>';
    const photo = card.firstElementChild, pad = p.cpu ? null : pads[j++];
    photo.alt = pl[i].name;
    photo.src = c.pj && C.pjCut ? C.pjCut(c.pj) : C.img(c);
    const retrato = pad?.querySelector('img');
    if (c.pj) photo.onerror = () => {
      photo.onerror = null;
      photo.src = C.img(c);
      if (retrato) retrato.src = photo.src;
    };
    if (retrato) retrato.src = photo.src;
    G.FZ_GESTOS?.colocar(i,null,photo);
    bar.appendChild(card);
    return {card, pad, texto:card.querySelector('strong'), flores:card.querySelectorAll('svg')};
  });
  host.appendChild(bar);
  const frases = { espera:'Espera', prepara:'Prepara', ya:'¡Golpea!', listo:'¡Bien!', antes:'Antes', tarde:'Tarde', punto:'¡Punto!' };
  const indica = (i, estado) => {
    const {card,pad,texto,flores} = tarjetas[i];
    if (estado === card.dataset.hane) return;
    card.dataset.hane = estado;
    G.FZ_GESTOS?.fase(i,({prepara:'atento',ya:'atento',listo:'alegria',punto:'triunfo',antes:'susto',tarde:'pena'})[estado]||'reposo');
    texto.textContent = frases[estado];
    flores.forEach((f,n) => f.classList.toggle('punto', n < P[i].pts));
    card.setAttribute('aria-label', pl[i].name + ', ' + P[i].pts + ' de 3. ' + frases[estado]);
    if (pad) {
      pad.dataset.hane = estado;
      pad.querySelector('b').textContent = frases[estado];
    }
  };
  indica(0,'espera'); indica(1,'espera');
  return {indica, quitar:() => bar.remove()};
};

// Cada cuarta devolución viaja más baja. La octava dibuja el globo.
// La curva y su estela pasan por los mismos dos puntos de contacto.
const arcoVolante = (racha,u) => {
  const altura = !racha ? 2.2 : racha%8===0 ? 2.28 : racha%4===0 ? 1.24 : 1.86;
  return altura*Math.sin(Math.PI*u);
};
// ---------- el duelo ----------
DUEL.hane = { n: 'Hanetsuki', e: '', get noDress() { return S3on(); }, d: 'El volante va y viene. Toca una vez al ver «¡Golpea!» y el aro dorado para devolverlo; cada vez va más rápido. Si fallas, ¡te pintan la cara con tinta! Gana quien haga 3 puntos o lleve ventaja tras un minuto de vuelo.', how: () => 'Espera el aro dorado · Pulsa una vez al ver «¡Golpea!»',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fc8ff', '#e2f1ff', '#fff3dc'); st.setScene(sc); F.floor(sc, 0xcfc6b4, 80); scene(st, sc);
    const D = 3, P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.35); const x = i ? D : -D, ry = i ? -PI / 2 + .55 : PI / 2 - .55; mon.position.set(x, 0, 0); mon.rotation.y = ry; sc.add(mon);
      const pad = hagoita(col(i)); sc.add(pad); const hand = bone(mon, i ? /^lefthand$/i : /^righthand$/i); P.push({ mon, x, ry, pts: 0, ink: 0, cpu: G.FZ_CPU(S0.pl[i]), pad, hand, sw: 0 }); }
    const focus = new TH.Vector3(0, 1.22, 0);
    let aspect = 0;
    const frame = () => {
      if (aspect === st.cam.aspect) return;
      aspect = st.cam.aspect;
      const width = aspect * Math.tan(st.cam.fov * PI / 360) * (st.portrait ? 1.3 : 1);
      st.look(focus, Math.max(6.8, 4.16 / width), 2.4); st.camP.copy(st.camT);
    };
    frame();
    const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hv = new TH.Vector3();
    st.upd.push((t, dt) => {
      if (st.s !== sc) return;
      frame();
      P.forEach((p, i) => {
        const dir = i ? -1 : 1;
        // Transferir el peso hacia el volante, sin escalar ni torcer la mano.
        // Soltar la raíz al pintar la cara para que el pincel pueda girarla.
        if (p.enJuego && !suave) {
          p.giro += (p.carga - p.giro) * (1 - Math.exp(-13 * dt));
          p.mon.rotation.y = p.ry - dir * p.giro * .23;
        }
        p.sw = Math.max(0, p.sw - dt * 4);
        if (p.hand) p.hand.getWorldPosition(hv);
        else hv.set(p.x + dir * .35, .9, .25);
        p.pad.position.copy(hv);
        p.pad.position.x += dir * .08; p.pad.position.y -= .06;
        p.pad.rotation.set(0, -dir * .4, -dir * (.35 + Math.sin(p.sw * PI) * 1.18));
      });
    });
    const sh = shuttle(); sc.add(sh); const trail = []; for (let k = 0; k < 9; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: [0xff4d6d, 0xffd45a, 0x3dd6ff][k % 3], transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .5 * (1 - k / 9) })); s.scale.setScalar(.32 * (1 - k / 12)); sc.add(s); trail.push(s); }
    const ring = (at, c) => { const r = new TH.Mesh(new TH.TorusGeometry(.2, .03, 6, 24), new TH.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })); r.position.copy(at); r.quaternion.copy(st.cam.quaternion); sc.add(r); const t0 = performance.now(); st.fx.push({ obj: r, upd: (now) => { const k = (now - t0) / 350; r.scale.setScalar(.6 + 2.4 * k * (2 - k)); r.material.opacity = (1 - k) ** 2; return k < 1; } }); };
    // Un único aro por partida. Se cierra durante la aproximación y
    // cambia a oro justo en el cuadro en que la entrada será válida.
    const aro = new TH.Mesh(new TH.RingGeometry(.195,.245,32,1,PI/2),
      new TH.MeshBasicMaterial({color:0xffda49,transparent:true,depthWrite:false}));
    aro.visible = false; sc.add(aro);
    // Flor de seis pétalos sobre la pala del receptor. Cuando se abre
    // la ventana, la flor y el aro del volante son del mismo color.
    const flor = new TH.Group();
    const petalo = new TH.CircleGeometry(.046,8);
    const esmalte = new TH.MeshBasicMaterial({color:0x88f6ff,transparent:true,depthWrite:false});
    for (let k=0;k<6;k++) {
      const a=k*PI/3, hoja=new TH.Mesh(petalo,esmalte);
      hoja.position.set(Math.cos(a)*.35,Math.sin(a)*.35,0);
      hoja.rotation.z=a; hoja.scale.x=1.75; flor.add(hoja);
    }
    flor.visible=false; sc.add(flor);
    // Alternar el primer receptor de cada punto. El cronómetro solo
    // cuenta vuelos, nunca la espera de la tinta ni del festejo.
    let turno = 1, to = turno, dur = 1.6, rally = 0, playing = false, abierto = false, golpe = '';
    let reserva = false, margen = false;
    let vuelo = 0, avisoFinal = false, sinToque = 0;
    const tap = i => {
      if (!playing || i !== to || golpe || reserva || window.kPause?.paused) return;
      // Anticipación en el último tramo azul. La devolución siempre contacta
      // en la pala, aunque llegue el toque justo antes de cruzar el aro.
      if (!abierto && margen) { reserva = true; return; }
      golpe = abierto ? 'listo' : 'antes';
      hud.indica(i,golpe);
      aro.visible = false;
      if (!abierto) P[i].sw = 1;
    };
    const off = C.pads(S0.pl, 'tap', tap);
    const hud = guia(S0.pl,P);
    try {
      await C.countdown();
      const start = new TH.Vector3(), end = new TH.Vector3(), ahead = new TH.Vector3();
      // Apuntar al plano de la pala en el instante de contacto, aun antes
      // de pulsar. Una entrada tardía no debe desviar de golpe el volante.
      P.forEach((p, i) => {
        const dir = i ? -1 : 1;
        p.pad.rotation.set(0, dir * -.4, dir * -.94);
        p.contact = new TH.Vector3(0, .44, .12).applyQuaternion(p.pad.quaternion);
        p.pad.rotation.z = dir * -.35;
      });
      const contact = (p, point) => point.copy(p.pad.position).add(p.contact);
      const segunda=F.contraplano?.(st,[sh]);
      const arc = (point, u) => {
        point.lerpVectors(start, end, u);
        point.y += arcoVolante(rally,u);
      };
      while (P[0].pts < 3 && P[1].pts < 3 && sinToque < 4 && (vuelo < 60 || rally % 2)) {
        // Al llegar al minuto, terminar la pareja de devoluciones. Nunca
        // resolver una racha perfecta por el lado que recibió el saque.
        if (!avisoFinal && vuelo >= 54) {
          avisoFinal = true;
          C.banner('Últimos segundos · Cuenta el marcador', 950);
        }
        abierto = reserva = margen = false; golpe = ''; playing = true;
        const player = P[to];
        // Incluso los intercambios rápidos dan 320 ms para reaccionar.
        const ventana = Math.max(.32, dur * .28);
        let aviso = false;
        const abre = dur - ventana;
        const acierto = G.FZ_K(player.cpu,'g',.94 - (1.6 - dur) * .38);
        const respuesta = player.cpu && Math.random() < acierto ? abre + rnd(.10,ventana-.065) : Infinity;
        P.forEach(p => { p.enJuego = true; p.carga = 0; p.giro ??= 0; });
        hud.indica(1-to, 'espera');
        hud.indica(to, 'prepara');
        if (P[1-to].pts===2 || vuelo+dur>=60) st.toma?.preparar?.(dur*1250+400);
        if (rally) start.copy(sh.position);
        else P[1 - to].pad.localToWorld(start.set(0, .44, .12));
        await F.runLoop(st, t => {
          const k = Math.min(1, t / dur);
          abierto = t >= abre; margen = t >= abre - .06;
          if (abierto && reserva) { reserva = false; tap(to); }
          if (!golpe && abierto && !aviso) {
            aviso = true;
            hud.indica(to,'ya');
            if (!player.cpu) C.tone(620,0,.065,'triangle',.045,860);
          }
          if (t >= respuesta) tap(to);
          player.carga = golpe === 'antes' ? 0 : Math.min(1,k * 2);

          // La pala se prepara en los últimos 125 ms. Al dar en el blanco
          // su giro continúa desde el mismo ángulo durante el seguimiento.
          if (golpe === 'listo') {
            const load = Math.max(0, 1 - (dur - t) / .125);
            player.pad.rotation.z = (to ? 1 : -1) * (.35 + .59 * Math.min(1, load) ** 2);
          }
          contact(player, end);
          flor.visible = !golpe;
          flor.position.copy(end); flor.quaternion.copy(st.cam.quaternion);
          const entrada = Math.min(1, t/.15);
          flor.scale.setScalar((st.portrait?1.25:1)*(suave?1:1+.2*(1-k)));
          esmalte.opacity = entrada*(abierto ? 1 : .62);
          esmalte.color.setHex(abierto ? 0xffd52f : 0x88f6ff);
          arc(sh.position, k);
          aro.visible = !golpe && (abierto || t >= abre - .35);
          if (aro.visible) {
            const espera = Math.max(0,(abre - t) / .35);
            aro.position.copy(sh.position);
            aro.quaternion.copy(st.cam.quaternion);
            aro.scale.setScalar((st.portrait ? 1.24 : 1) * (suave ? 1 : 1 + espera * .84));
            aro.material.color.setHex(abierto ? 0xffd52f : margen ? 0xffefbb : 0x60eaff);
            // Segmentos que quedan en la ventana de devolución. El aro
            // conserva su color y diámetro para reconocerlo en una pantalla chica.
            const partes=abierto?Math.max(2,Math.ceil(32*(dur-t)/ventana)):32;
            aro.geometry.setDrawRange(0,6*partes);
            aro.material.opacity = abierto ? 1 : .82 - espera * .52;
          }
          arc(ahead, k + .002); sh.lookAt(ahead); sh.rotateZ(t * 9);
          if(P[0].pts===2 && P[1].pts===2)segunda?.tomar(vuelo+Math.min(t,dur));
          // Muestreo en segundos, independiente de la frecuencia de pantalla.
          trail.forEach((s, j) => {
            const u = k - .024 * (j + 1) / dur;
            s.visible = u > 0;
            if (!s.visible) return;
            arc(s.position, u);
            s.material.opacity = (.55 - j * .05) * Math.min(1, (1.6 - dur) * 1.4 + .4);
          });
          return k >= 1;
        });
        playing = false; flor.visible = aro.visible = false; vuelo += dur;
        sinToque = golpe ? 0 : sinToque + 1;
        if (golpe === 'listo') {
          player.sw = 5 / 6;
          C.sfx.hit(); player.carga = 0;
          ring(sh.position, col(to));
          G.FZ_TRAZO?.(st,sh.position,'abanico',rally%4===3?0xffda52:col(to),.76,false,to?2.5:.64);
          st.burst(sh.position, [0xffffff, col(to), 0xffd45a], 12, { spd: 3.2, size: .24, life: 340 });
          if (G.FZM5 && rally >= 3) G.FZM5.pop(st, sh.position.clone().setY(sh.position.y + .6), (rally + 1) + ' seguidos', '#ffd23a');
          to = 1 - to; rally++;
          // Tras cuatro idas y vueltas el volante describe un globo y da un respiro.
          dur = (st.edicion==='d:hane') && rally%4===0 ? 1.3 : rally % 8 === 0 ? 1.04 : Math.max(.65, dur * .9);
          C.tone(880 + Math.min(14, rally) * 30, 0, .06, 'sine', .06);
        }
        else {
          const l = to;
          P[1-l].pts++; G.FZ_OIDO?.marcador?.(P, 'pts'); P[l].ink++; G.FZ_JUGO?.acento(1-l,'alegria'); G.FZ_JUGO?.acento(l,'pena'); rally = 0; C.sfx.lose(); trail.forEach(s => s.visible = false);
          hud.indica(1-l, 'punto'); hud.indica(l, golpe || 'tarde');
          P.forEach(p => { p.carga = 0; });
          // el volante cae al tapete junto al que falló
          const y0 = sh.position.y, cara = P[l].mon.position.clone();
          cara.y += (P[l].mon.userData.h || 1.35) * (P[l].mon.userData.flyer ? .96 : .62);
          // Del volante en el suelo al trazo de tinta una vez cerrado el punto.
          await F.instante(st, 1800, {
            cuando:P[1-l].pts === 3 || vuelo >= 60, foco:sh.position.clone().setY(.72),
            hasta:cara, giro:l ? -.1 : .1, elevacion:.19, alto:1.4, ancho:1.32, distancia:.54
          }, async cine => {
            await st.tween(300, e => {
              sh.position.y = Math.max(.12, y0*(1-e));
              if (cine) sh.position.y += .09*Math.sin(e*Math.PI);
            });
            if (P[1-l].pts===3 || vuelo>=60)
              st.toma?.destacar?.('Al tapete',P[0].pts+' a '+P[1].pts+' en Hanetsuki',sh.position,4);
            act(P[1-l].mon, 'cheer', 1.2);
            P.forEach(p => { p.enJuego = false; p.giro = 0; p.mon.rotation.y = p.ry; });
            const bn = C.banner(`¡Punto para ${C.esc(S0.pl[1-l].name)}! Tinta para ${C.esc(S0.pl[l].name)}`, 1500);
            await paint(st, P[l].mon, P[l].ink, P[l].ry);
            await bn;
          });
          if(segunda && P[1-l].pts===3 && P[l].pts===2){
            await segunda.ver('Punto de partido',{giro:l?-.52:.52,elevacion:.24,margen:1.65});
          }
          dur = 1.6; to = turno = 1 - turno;
        }
      }
    } finally { playing = false; off(); hud.quitar(); }
    const order = F.rankBy(P.length, i => P[i].pts);
    if (st.dead || st.s !== sc) return order;
    sh.visible = false; trail.forEach(s => s.visible = false);
    P.forEach(p => { p.enJuego = false; p.pad.visible = false; });
    if (G.FZV?.cierreDuelo) return G.FZV.cierreDuelo('hane',st,P,order,1250,{elevacion:.24});
    if (order.sc[0] === order.sc[1]) {
      await C.banner('¡Empate!<small>Los dos conservan sus fichas</small>', 1250);
      return order;
    }
    return F.remate(st, P, order, 1250, { gesto:'propio', elevacion:.24 });
  }
};
})();
