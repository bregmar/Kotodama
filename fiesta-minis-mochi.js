// Kotodama: «Pum-Mochi» rehecho (pedido de Mario 2026-12-18): mochitsuki de Año Nuevo sin emojis.
// Cada jugador golpea con un kine 3D (mazo tradicional de madera) que sube por encima y baja en arco con las dos manos pegadas al mango
// (IK de brazos sobre el esqueleto). Tanuki es el ayudante (aitori): moja la mano en la cubeta y voltea el mochi dentro del usu.
// Un círculo se cierra sobre el mochi: si golpeas cuando cierra = +1. Si golpeas con la mano de Tanuki dentro (círculo rojo) = −1.
// A veces la mano regresa de sorpresa. Al final, cinemática del ganador con una mesa de mochis tradicionales. Diseño original.
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms)), PI = Math.PI;
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cv = (w, h, f) => X().canvasTex(w, h, f);
const S3on = () => !!(G.FZ_SCN3 && G.FZ_SCN3.on());
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
const DUR = 20; // segundos de juego
if (!document.getElementById('mcz-css')) { const c = document.createElement('style'); c.id = 'mcz-css'; c.textContent = '.mcz-bars{position:fixed;inset:0;pointer-events:none;z-index:40}.mcz-bars i{position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s ease}.mcz-bars i:first-child{top:0}.mcz-bars i:last-child{bottom:0}.mcz-bars.on i{height:9vh}'; document.head.appendChild(c); }

// ---------- texturas ----------
const woodTex = (base, dark, n = 70, rep = [1, 1]) => { const t = cv(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let k = 0; k < n; k++) { g.strokeStyle = `rgba(${dark},${rnd(.06, .22).toFixed(2)})`; g.lineWidth = rnd(.8, 3.5); g.beginPath(); let x = rnd(0, w); g.moveTo(x, 0); for (let y = 0; y <= h; y += 8) { x += rnd(-1.2, 1.2); g.lineTo(x + Math.sin(y * .04 + k) * 2.4, y); } g.stroke(); }
  for (let k = 0; k < 5; k++) { const x = rnd(20, w - 20), y = rnd(20, h - 20); g.strokeStyle = `rgba(${dark},.25)`; g.lineWidth = 1.5; for (let r = 3; r < 14; r += 3) { g.beginPath(); g.ellipse(x, y, r * .55, r * 1.6, 0, 0, 7); g.stroke(); } } });
  t.wrapS = t.wrapT = 1000; t.repeat.set(...rep); return t; };
const endTex = (base, dark) => cv(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let r = 4; r < 64; r += rnd(3, 6)) { g.strokeStyle = `rgba(${dark},${rnd(.12, .3).toFixed(2)})`; g.lineWidth = rnd(.8, 2); g.beginPath(); g.arc(64 + rnd(-1, 1), 64 + rnd(-1, 1), r, 0, 7); g.stroke(); }
  g.strokeStyle = `rgba(${dark},.35)`; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const a = rnd(0, 6.28); g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); g.stroke(); } });
const mochiTex = () => cv(256, 128, (g, w, h) => { g.fillStyle = '#fffdf7'; g.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${rnd(0, 1) < .5 ? '235,226,206' : '255,255,255'},${rnd(.2, .6).toFixed(2)})`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(.6, 2.4), 0, 7); g.fill(); } });
// El aviso comparte el umbral del golpe y se reconoce sin distinguir colores.
// Protección durante la retirada real de la pata y el amago. Es
// también la señal roja, para que penalización y dibujo coincidan.
const riesgo = p => p.ph==='feint' || p.hin > .25 || p.hv > .25;
const carreraMazo = (k,falta) => falta ? .36*k : k;
const margenMochi = (rd,win,azar) => Math.max(.12, Math.min(rd-win-.14,rd*(.3+azar*.4)));
const diametroMeta = .82;
const avisoMano = () => cv(256, 256, g => {
  g.translate(128, 128);
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) * PI / 4;
    g.lineTo(Math.cos(a) * 109, Math.sin(a) * 109);
  }
  g.closePath();
  g.fillStyle = 'rgba(108,12,36,.28)';
  g.fill();
  g.moveTo(-67, 67);
  g.lineTo(67, -67);
  g.lineJoin = g.lineCap = 'round';
  for (const [w, c] of [[28, '#592035'], [21, '#fff1ce'], [13, '#ef394c']]) {
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke();
  }
});
const ringTex = (c, w0 = 16) => cv(256, 256, (g) => { g.lineWidth = w0 + 10; g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.lineWidth = w0 + 4; g.strokeStyle = '#fff'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.lineWidth = w0; g.strokeStyle = c; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); });
const softTex = () => cv(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const kanjiTex = (txt, bg = '#d9b27a', fg = '#2a160c', w = 128, h = 256) => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,40,10,.35)'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = fg; g.font = `900 ${Math.round(w * .72)}px "Yuji Syuku","Hiragino Mincho ProN","Yu Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...txt].forEach((c, k, a) => g.fillText(c, w / 2, h * (k + .5) / a.length + 4)); });

// ---------- usu: mortero de tronco (cintura, aros, boca con tazón húmedo) ----------
const usuMesh = () => { const TH = T(), g = new TH.Group(), wm = new TH.MeshStandardMaterial({ map: woodTex('#a8693a', '70,32,10', 80, [3, 1]), roughness: .62 });
  const seg = (rt, rb, h, y, open) => { const m = new TH.Mesh(new TH.CylinderGeometry(rt, rb, h, 36, 1, !!open), wm); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  seg(.5, .53, .1, .05); seg(.45, .5, .2, .2); seg(.5, .45, .22, .41, true); // pie ancho, cintura y boca
  const rim = new TH.Mesh(new TH.RingGeometry(.33, .5, 40, 2), new TH.MeshStandardMaterial({ map: endTex('#c48a52', '80,40,12'), roughness: .5 })); rim.rotation.x = -PI / 2; rim.position.y = .52; rim.receiveShadow = true; g.add(rim);
  const bowl = new TH.Mesh(new TH.SphereGeometry(.33, 32, 12, 0, PI * 2, PI / 2, PI / 2), new TH.MeshStandardMaterial({ color: 0x6a3a1c, roughness: .25, side: 1 })); bowl.scale.y = .62; bowl.position.y = .52; g.add(bowl);
  [.13, .36].forEach(y => { const r = new TH.Mesh(new TH.TorusGeometry(y < .2 ? .487 : .478, .018, 6, 40), Mt(0x2a2420, { metalness: .6, roughness: .35 })); r.rotation.x = PI / 2; r.position.y = y; g.add(r); });
  // estera de paja (mushiro) debajo
  const mat = new TH.Mesh(new TH.CircleGeometry(.95, 40), new TH.MeshStandardMaterial({ map: cv(128, 128, (c) => { c.fillStyle = '#c9a862'; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 4) { c.fillStyle = y % 8 ? 'rgba(120,90,30,.25)' : 'rgba(255,240,190,.25)'; c.fillRect(0, y, 128, 2); } }), roughness: 1 }));
  mat.rotation.x = -PI / 2; mat.position.y = .012; mat.receiveShadow = true; g.add(mat); return g; };

// el mochi: masa blanca brillante que se aplasta al golpe y se dobla cuando Tanuki la voltea
const mochiMesh = () => { const TH = T(), m = new TH.Mesh(new TH.SphereGeometry(.31, 40, 22), new TH.MeshStandardMaterial({ map: mochiTex(), color: 0xfffdf6, roughness: .3, emissive: 0x2a2418, emissiveIntensity: .35 }));
  m.scale.set(1, .44, 1); m.position.y = .55; m.castShadow = true; const lump = new TH.Mesh(new TH.SphereGeometry(.16, 24, 14), m.material); lump.scale.set(1.2, .5, .9); lump.position.set(0, .05, -.12); lump.visible = false; m.add(lump); m.userData.lump = lump; return m; };

// ---------- kine: mazo tradicional (mango largo metido al centro de una cabeza cilíndrica) ----------
// marco local: el mango va por +x desde el agarre (0,0,0) hasta la cabeza en x = Lh; el eje de la cabeza es y (golpea con su cara de abajo)
const kineMesh = (Lh) => { const TH = T(), g = new TH.Group(), wm = new TH.MeshStandardMaterial({ map: woodTex('#c79a62', '90,50,18', 50, [1, 2]), roughness: .55 }), hm = new TH.MeshStandardMaterial({ map: woodTex('#b98251', '80,40,12', 70, [2, 1]), roughness: .5 });
  const h = new TH.Mesh(new TH.CylinderGeometry(.03, .034, Lh + .2, 12), wm); h.rotation.z = PI / 2; h.position.x = (Lh - .2) / 2; h.castShadow = true; g.add(h);
  const end = new TH.Mesh(new TH.SphereGeometry(.036, 10, 8), wm); end.position.x = -.2; g.add(end);
  const head = new TH.Mesh(new TH.CylinderGeometry(.118, .118, .42, 28), hm); head.position.x = Lh; head.castShadow = true; g.add(head);
  [-1, 1].forEach(s => { const f = new TH.Mesh(new TH.CircleGeometry(.112, 28), new TH.MeshStandardMaterial({ map: endTex('#e2c49a', '120,80,40'), roughness: .35 })); f.position.set(Lh, s * .211, 0); f.rotation.x = s * -PI / 2; g.add(f);
    const b = new TH.Mesh(new TH.TorusGeometry(.12, .012, 6, 32), Mt(0x2d2622, { metalness: .65, roughness: .3 })); b.position.set(Lh, s * .15, 0); b.rotation.x = PI / 2; g.add(b); });
  const wedge = new TH.Mesh(new TH.BoxGeometry(.05, .06, .065), Mt(0x5a3418)); wedge.position.set(Lh - .118, 0, 0); g.add(wedge); g.userData.Lh = Lh; return g; };

// cubeta de agua (oke) para mojarse la mano
const okeMesh = () => { const TH = T(), g = new TH.Group(), wm = new TH.MeshStandardMaterial({ map: woodTex('#d8b07a', '110,70,30', 40, [6, 1]), roughness: .6 });
  const b = new TH.Mesh(new TH.CylinderGeometry(.2, .17, .22, 24, 1, true), wm); b.material.side = 2; b.position.y = .11; b.castShadow = true; g.add(b); { const bt = mesh(new TH.CircleGeometry(.17, 24), wm, 0, .005, 0); bt.rotation.x = -PI / 2; g.add(bt); }
  const w = new TH.Mesh(new TH.CircleGeometry(.19, 24), new TH.MeshStandardMaterial({ color: 0x6fb6d8, roughness: .05, metalness: .2, transparent: true, opacity: .85 })); w.rotation.x = -PI / 2; w.position.y = .17; g.add(w); g.userData.water = w;
  [.05, .18].forEach(y => { const r = new TH.Mesh(new TH.TorusGeometry(.193 - y * .1, .012, 6, 28), Mt(0x3a6a3a, { roughness: .5 })); r.rotation.x = PI / 2; r.position.y = y; g.add(r); }); return g; };

// ---------- huesos e IK de dos huesos (brazo, antebrazo, mano) ----------
const boneBy = (o, re) => { let b = null; o.traverse(n => { if (!b && n.isBone && re.test(n.name)) b = n; }); return b; };
const armOf = (o, s) => { const up = boneBy(o, new RegExp(`(^|[:_])${s}Arm$`, 'i')), fo = boneBy(o, new RegExp(`(^|[:_])${s}ForeArm$`, 'i')), ha = boneBy(o, new RegExp(`(^|[:_])${s}Hand$`, 'i')); return up && fo && ha ? { up, fo, ha } : null; };
const IKT = {}; const ikTmp = () => { if (IKT.v) return IKT; const TH = T(); Object.assign(IKT, { v: [0, 1, 2, 3, 4, 5, 6].map(() => new TH.Vector3()), q: [0, 1, 2].map(() => new TH.Quaternion()) }); return IKT; };
// gira el hueso (en el mundo, desde su origen) para que el punto «from» pase a «to»
const aim = (bone, from, to) => { const { v, q } = ikTmp(), o = bone.getWorldPosition(v[0]), a = v[1].subVectors(from, o), b = v[2].subVectors(to, o); if (a.lengthSq() < 1e-8 || b.lengthSq() < 1e-8) return;
  q[0].setFromUnitVectors(a.normalize(), b.normalize()); bone.getWorldQuaternion(q[1]); q[0].multiply(q[1]); bone.parent.getWorldQuaternion(q[2]).invert(); bone.quaternion.copy(q[2].multiply(q[0])); bone.updateMatrixWorld(true); };
const ik = (A, tgt, pole) => { const { v } = ikTmp(), S = A.up.getWorldPosition(v[3]).clone(), E = A.fo.getWorldPosition(v[4]).clone(), W = A.ha.getWorldPosition(v[5]).clone();
  const a = S.distanceTo(E), b = E.distanceTo(W); if (a < 1e-4 || b < 1e-4) return; const d = tgt.clone().sub(S), dist = clamp(d.length(), Math.abs(a - b) + 1e-3, (a + b) * .995); d.normalize();
  const ca = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sa = Math.sqrt(1 - ca * ca), pp = pole.clone().addScaledVector(d, -pole.dot(d)); if (pp.lengthSq() < 1e-6) pp.set(0, -1, 0); pp.normalize();
  const En = S.clone().addScaledVector(d, a * ca).addScaledVector(pp, a * sa); aim(A.up, E, En); const W2 = A.ha.getWorldPosition(new (T().Vector3)()); aim(A.fo, W2, S.clone().addScaledVector(d, dist)); };
const tilt = (bone, axis, ang) => { if (!bone || !ang) return; const { q } = ikTmp(); q[0].setFromAxisAngle(axis, ang); bone.getWorldQuaternion(q[1]); q[0].multiply(q[1]); bone.parent.getWorldQuaternion(q[2]).invert(); bone.quaternion.copy(q[2].multiply(q[0])); bone.updateMatrixWorld(true); };

// ---------- escenario: patio de una casa de campo en la mañana de Año Nuevo ----------
const kadomatsu = () => { const TH = T(), g = new TH.Group(); [[0, 0, 1.6], [-.17, .13, 1.3], [.17, .13, 1.1]].forEach(([x, z, h]) => { g.add(mesh(new TH.CylinderGeometry(.11, .11, h, 10), Mt(0x5aa64a, { roughness: .4 }), x, h / 2 + .25, z)); const cut = mesh(new TH.CircleGeometry(.11, 10), Mt(0xd9e8b0), x, h + .25, z); cut.rotation.x = -PI / 2 + .6; g.add(cut); });
  g.add(mesh(new TH.CylinderGeometry(.46, .42, .5, 14), Mt(0xc9a86a, { roughness: .9 }), 0, .25, .05)); [.08, .38].forEach(y => { const r = mesh(new TH.TorusGeometry(.45, .035, 6, 20), Mt(0x6b4a2a), 0, y, .05); r.rotation.x = PI / 2; g.add(r); });
  for (let k = 0; k < 7; k++) { const p = mesh(new TH.ConeGeometry(.19, .46, 6), Mt(0x2f6b3a, { flatShading: true }), Math.cos(k) * .34, .62, Math.sin(k) * .3); p.rotation.z = Math.cos(k) * .9; p.rotation.x = Math.sin(k) * .9; g.add(p); } return g; };
const kohaku = (w, h) => { const t = cv(512, 128, (g) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#d7261e' : '#fbf6ee'; g.fillRect(k * 32, 0, 32, 128); } const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(.3, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); });
  t.wrapS = 1000; t.repeat.x = w / 6; const m = new (T().Mesh)(new (T().PlaneGeometry)(w, h, 24, 1), new (T().MeshStandardMaterial)({ map: t, roughness: .85, side: 2 })); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.2) * .05); m.geometry.computeVertexNormals(); m.receiveShadow = true; return m; };
const premiumDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, low = S3.low();
  S3.light(sc, { sky: '#dfeaff', ground: '#8a8070', hemi: 1.05, sunC: '#fff0d8', sun: 2.2, fog: ['#dfe6f2', 60, 230] });
  S3.sky(st, sc, { top: '#3a76c8', mid: '#9cc2ec', hor: '#f4e6d8', low: '#e8eef6', sun: [.35, .3, -1], sunC: '#fff2d0', sunS: 1.4, halo: 1.1, clouds: .45, cloud: '#ffffff', cloudS: '#b8c4da' });
  S3.ranges(sc, { haze: '#d8e2f0', sunA: -1.3, layers: [{ r: 250, h: 40, col: '#7d8fb8', rim: '#f4f6ff', fuji: [-1.62, 100, .42], snow: .5, snowC: '#ffffff', seed: 2.2, mist: .55 }, { r: 180, h: 26, col: '#5f7298', rim: '#e8ecf8', snow: .35, seed: 5.4, mist: .5 }, { r: 120, h: 13, col: '#4a5a6e', rim: '#b8c0cc', seed: 8.3, mist: .45 }] });
  S3.mist(sc, { r: 110, h: 14, col: '#eef2fa', a: .5 });
  S3.hideFloors(sc); S3.ground(sc, { kind: 'snow', col: '#f2f5fb', haze: '#dfe6f2', fade0: 26, fade1: 120 });
  const sk = (x, z) => Math.abs(x) < 10 && z > -14;
  S3.grove(sc, () => FX2.pine(0x2c5e34), S3.ring(low ? 8 : 14, 14, 34, { a0: -PI, a1: 0, skip: sk, gap: 3.6, s: [1.1, 1.6] }), { variants: 3, cast: true });
  S3.grove(sc, () => FX2.cedar(0x2a5e3c), S3.ring(low ? 6 : 12, 26, 46, { a0: -PI, a1: 0, skip: sk, gap: 4, s: [1.3, 1.9] }), { variants: 2 });
  S3.motes(st, sc, { kind: 'snow', n: low ? 60 : 110, box: [0, 5, -2, 24, 10, 14], cols: ['#ffffff', '#f2f6ff'], size: .09, fall: .35, wind: .2, sway: .5 });
  S3.motes(st, sc, { kind: 'glow', n: 40, box: [0, 2.5, -2, 16, 4, 8], cols: ['#fff6dc', '#ffffff'], size: .06, fall: .08, sway: .4, a: .9 }); };
const yard = (st, sc) => { const TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS;
  // casa de campo (kominka) con engawa detrás, cortina kōhaku y farolitos
  if (FX2) { const h = FX2.house({ w: 9, d: 3.4, h: 1.9 }); h.position.set(0, 0, -9.5); h.scale.setScalar(1.15); sc.add(h);
    [-1, 1].forEach(s => { const h2 = FX2.house({ w: 4.2, d: 3, h: 1.6 }); h2.position.set(s * 10.5, 0, -8.2); h2.rotation.y = -s * .35; sc.add(h2); }); }
  const cur = kohaku(12, 1.25); cur.position.set(0, .95, -6.6); sc.add(cur); for (let k = 0; k <= 4; k++) sc.add(mesh(new TH.CylinderGeometry(.05, .06, 2.2, 6), Mt(0x6b4a2a), -6 + k * 3, 1.1, -6.55));
  if (FX2) for (let k = 0; k < 9; k++) { const l = FX2.chochin(.2, k % 2 ? 0xffffff : 0xd42a1e); l.position.set(-6 + k * 1.5, 2.25 - Math.sin(k / 8 * PI) * .22, -6.5); sc.add(l); }
  [-1, 1].forEach(s => { const k = kadomatsu(); k.position.set(s * 6.9, 0, -5.4); sc.add(k); });
  // piso de tierra apisonada con algo de nieve en las orillas
  const dirt = new TH.Mesh(new TH.CircleGeometry(9, 48), new TH.MeshStandardMaterial({ map: cv(256, 256, (g) => { g.fillStyle = '#b9a184'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${rnd(0, 1) < .5 ? '90,70,50' : '230,215,190'},${rnd(.08, .3).toFixed(2)})`; g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 3), rnd(1, 3)); } }), roughness: .95 }));
  dirt.material.map.wrapS = dirt.material.map.wrapT = 1000; dirt.material.map.repeat.set(6, 6); dirt.rotation.x = -PI / 2; dirt.position.y = .004; dirt.receiveShadow = true; sc.add(dirt);
  for (let k = 0; k < 9; k++) { const a = -PI * .08 - k / 8 * PI * .84, r = rnd(8.2, 9.4); const s = mesh(new TH.SphereGeometry(rnd(.6, 1.2), 12, 8), Mt(0xf6f8fc, { roughness: .9 }), Math.cos(a) * r, 0, Math.sin(a) * r * .8 - 1); s.scale.y = .35; sc.add(s); }
  if (PT && PT.lanternStone) [-1, 1].forEach(s => { const L = PT.lanternStone(1.1); L.position.set(s * 5.4, 0, -3.4); sc.add(L); }); };

// ---------- la mesa de mochis tradicionales (para la cinemática del ganador) ----------
const plate = (r, c = 0xfaf7f0, rim = 0x2a4a8a) => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.CylinderGeometry(r, r * .7, .025, 32), Mt(c, { roughness: .2 }), 0, .012, 0)); const t = mesh(new TH.TorusGeometry(r * .97, .007, 6, 40), Mt(rim, { roughness: .3 }), 0, .025, 0); t.rotation.x = PI / 2; g.add(t); return g; };
const ball = (r, c, sy = .8, o = {}) => { const m = mesh(new (T().SphereGeometry)(r, 20, 14), Mt(c, Object.assign({ roughness: .4 }, o))); m.scale.y = sy; m.position.y = r * sy; return m; };
const mochiTable = () => { const TH = T(), g = new TH.Group(), lac = Mt(0x14090a, { roughness: .18, metalness: .1 }), red = Mt(0x9a1a16, { roughness: .3 }), gold = Mt(0xe0b040, { metalness: .7, roughness: .3 });
  const W = 2.6, D = .95, H = .52; g.add(mesh(new TH.BoxGeometry(W, .06, D), lac, 0, H, 0)); g.add(mesh(new TH.BoxGeometry(W - .08, .012, D - .08), red, 0, H + .032, 0));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => g.add(mesh(new TH.BoxGeometry(.08, H, .08), lac, sx * (W / 2 - .1), H / 2, sz * (D / 2 - .1))));
  [-1, 1].forEach(s => { g.add(mesh(new TH.BoxGeometry(W, .012, .012), gold, 0, H + .035, s * (D / 2 - .04))); g.add(mesh(new TH.BoxGeometry(.012, .012, D), gold, s * (W / 2 - .04), H + .035, 0)); });
  const top = new TH.Group(); top.position.y = H + .04; g.add(top);
  // 1) kagami mochi sobre el sanbō, con daidai y hojas urajiro (centro)
  { const k = new TH.Group(), hin = Mt(0xead2a0, { roughness: .5 }); k.add(mesh(new TH.BoxGeometry(.3, .14, .3), hin, 0, .07, 0)); k.add(mesh(new TH.BoxGeometry(.36, .025, .36), hin, 0, .15, 0));
    const pap = mesh(new TH.PlaneGeometry(.3, .3), Mt(0xffffff, { roughness: .8, side: 2 }), 0, .166, 0); pap.rotation.set(-PI / 2, 0, PI / 4); k.add(pap); const ed = mesh(new TH.PlaneGeometry(.32, .32), Mt(0xd7261e, { side: 2 }), 0, .164, 0); ed.rotation.set(-PI / 2, 0, PI / 4); k.add(ed);
    for (let j = 0; j < 4; j++) { const f = mesh(new TH.SphereGeometry(.09, 10, 6), Mt(0x3f7a32, { roughness: .5 }), Math.cos(j * PI / 2 + PI / 4) * .12, .175, Math.sin(j * PI / 2 + PI / 4) * .12); f.scale.set(1.6, .12, .55); f.rotation.y = -(j * PI / 2 + PI / 4); k.add(f); }
    const mm = Mt(0xfffcf2, { roughness: .35, emissive: 0x201a10, emissiveIntensity: .3 }); const b1 = mesh(new TH.SphereGeometry(.15, 28, 16), mm, 0, .25, 0); b1.scale.y = .55; k.add(b1); const b2 = mesh(new TH.SphereGeometry(.11, 28, 16), mm, 0, .35, 0); b2.scale.y = .58; k.add(b2);
    const dd = mesh(new TH.SphereGeometry(.058, 18, 12), Mt(0xff8418, { roughness: .45 }), 0, .44, 0); dd.scale.y = .9; k.add(dd); const lf = mesh(new TH.SphereGeometry(.05, 10, 6), Mt(0x2e7a2a), .04, .49, 0); lf.scale.set(1.3, .18, .6); lf.rotation.z = .5; k.add(lf);
    k.position.set(-.86, 0, -.16); top.add(k); }
  // 2) hanami dango: tres brochetas rosa, blanco y verde
  { const p = new TH.Group(), pl = mesh(new TH.BoxGeometry(.42, .02, .18), Mt(0xf4efe4, { roughness: .2 }), 0, .01, 0); p.add(pl);
    for (let j = 0; j < 3; j++) { const s = new TH.Group(); { const sk = mesh(new TH.CylinderGeometry(.006, .006, .36, 6), Mt(0xd9b88a), 0, 0, 0); sk.rotation.z = PI / 2; s.add(sk); } [0xf7a8c0, 0xfbf7ee, 0x8fc46a].forEach((c, q) => s.add(mesh(new TH.SphereGeometry(.042, 16, 12), Mt(c, { roughness: .38 }), -.08 + q * .085, 0, 0)));
      s.position.set(.02, .045 + j * .002, -.05 + j * .05); s.rotation.y = -.15 + j * .1; p.add(s); }
    p.position.set(-.5, 0, .24); p.rotation.y = .1; top.add(p); }
  // 3) daifuku (uno partido con anko) e ichigo daifuku
  { const p = plate(.17); for (let j = 0; j < 3; j++) { const b = ball(.062, 0xfffaf2, .78); b.position.set(Math.cos(j * 2.1) * .08, b.position.y + .02, Math.sin(j * 2.1) * .08); p.add(b); }
    const half = mesh(new TH.SphereGeometry(.062, 18, 12, 0, PI), Mt(0xfffaf2, { roughness: .4 }), .1, .03, .09); half.rotation.y = PI / 2; half.scale.y = .78; p.add(half); const an = mesh(new TH.CircleGeometry(.045, 18), Mt(0x4a1416, { roughness: .6 }), .1, .03, .09); an.rotation.y = -PI / 2; an.position.x = .1; an.scale.y = .78; p.add(an);
    const ich = ball(.06, 0xfffaf2, .8); ich.position.set(-.05, ich.position.y + .02, .1); p.add(ich); const st2 = mesh(new TH.ConeGeometry(.03, .06, 12), Mt(0xe0253a, { roughness: .3 }), -.05, .14, .1); st2.rotation.x = PI; p.add(st2); const lv = mesh(new TH.ConeGeometry(.025, .015, 6), Mt(0x2e8a2a), -.05, .175, .1); p.add(lv);
    p.position.set(.62, 0, .2); top.add(p); }
  // 4) sakura mochi envuelto en hoja de cerezo
  { const p = new TH.Group(); p.add(mesh(new TH.BoxGeometry(.3, .02, .22), lac, 0, .01, 0)); for (let j = 0; j < 3; j++) { const b = ball(.05, 0xf6a6bc, .7, { roughness: .5 }); b.scale.x = 1.35; b.position.set(-.08 + j * .08, b.position.y + .02, 0); b.rotation.y = .4; p.add(b);
      const lf = mesh(new TH.SphereGeometry(.055, 12, 8), Mt(0x6f7a2c, { roughness: .6 }), -.08 + j * .08, .045, .02); lf.scale.set(1.5, .55, .5); lf.rotation.y = .4; p.add(lf); }
    p.position.set(-1.08, 0, .24); p.rotation.y = -.1; top.add(p); }
  // 5) kusa mochi (yomogi) con anko encima
  { const p = plate(.14, 0x2a1d18, 0xc89a40); for (let j = 0; j < 3; j++) { const b = ball(.055, 0x7fa04a, .7, { roughness: .55 }); b.position.set(Math.cos(j * 2.1) * .065, b.position.y + .02, Math.sin(j * 2.1) * .065); p.add(b); const a = mesh(new TH.SphereGeometry(.03, 10, 8), Mt(0x3a0e10, { roughness: .4 }), b.position.x, .085, b.position.z); a.scale.y = .5; p.add(a); }
    p.position.set(1.02, 0, -.16); top.add(p); }
  // 6) kinako mochi (cuadritos con polvo de soya) y 7) isobe-yaki (con alga nori)
  { const p = plate(.13, 0xf2e4c4, 0x8a5a2a); for (let j = 0; j < 5; j++) { const c = mesh(new TH.BoxGeometry(.05, .04, .05), Mt(0xe2b866, { roughness: .9 }), rnd(-.06, .06), .045, rnd(-.06, .06)); c.rotation.y = rnd(0, 1.5); p.add(c); } p.position.set(.02, 0, -.24); top.add(p); }
  { const p = new TH.Group(); p.add(mesh(new TH.BoxGeometry(.28, .015, .16), Mt(0xd8c8a0, { roughness: .8 }), 0, .008, 0)); for (let j = 0; j < 3; j++) { p.add(mesh(new TH.BoxGeometry(.06, .035, .09), Mt(0xf2dcb0, { roughness: .6 }), -.08 + j * .08, .033, 0)); p.add(mesh(new TH.BoxGeometry(.064, .037, .04), Mt(0x1d2a1a, { roughness: .5 }), -.08 + j * .08, .034, 0)); }
    p.position.set(.4, 0, -.22); p.rotation.y = -.2; top.add(p); }
  // té: tetera kyūsu y dos tazas
  { const p = new TH.Group(), cl = Mt(0x5a6a4a, { roughness: .35 }); const pot = mesh(new TH.SphereGeometry(.07, 18, 12), cl, 0, .07, 0); pot.scale.y = .85; p.add(pot); const sp = mesh(new TH.CylinderGeometry(.01, .016, .08, 8), cl, .08, .08, 0); sp.rotation.z = -1; p.add(sp);
    const hd = mesh(new TH.CylinderGeometry(.012, .012, .1, 8), cl, 0, .08, -.1); hd.rotation.x = PI / 2.6; p.add(hd); p.add(mesh(new TH.SphereGeometry(.018, 8, 6), cl, 0, .135, 0));
    [[-.16, .06], [.16, .08]].forEach(([x, z]) => { p.add(mesh(new TH.CylinderGeometry(.035, .03, .06, 16), Mt(0xeadfc8, { roughness: .3 }), x, .03, z)); { const tea = mesh(new TH.CircleGeometry(.03, 16), Mt(0x7fae3a, { roughness: .1 }), x, .055, z); tea.rotation.x = -PI / 2; p.add(tea); } });
    p.position.set(-.2, 0, .28); top.add(p); }
  // letrero de madera con 餅
  { const s = mesh(new TH.BoxGeometry(.16, .32, .02), [Mt(0xb88a52), Mt(0xb88a52), Mt(0xb88a52), Mt(0xb88a52), new TH.MeshStandardMaterial({ map: kanjiTex('餅'), roughness: .6 }), Mt(0xb88a52)], 1.18, .2, .32); s.rotation.y = -.35; top.add(s); }
  return g; };
// sombrilla roja nodate-gasa
const kasa = () => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.CylinderGeometry(.03, .03, 3.2, 8), Mt(0x6b4a2a), 0, 1.6, 0)); const top = mesh(new TH.ConeGeometry(1.9, .6, 28, 1, true), Mt(0xc8201a, { roughness: .6, side: 2 }), 0, 3.15, 0); g.add(top);
  for (let k = 0; k < 14; k++) { const r = mesh(new TH.CylinderGeometry(.008, .008, 1.9, 4), Mt(0x3a2012), Math.cos(k / 14 * PI * 2) * .95, 2.88, Math.sin(k / 14 * PI * 2) * .95); r.rotation.set(0, -k / 14 * PI * 2, 0); r.rotateZ(PI / 2 - .3); g.add(r); } return g; };

// ícono dibujado (en vez de emoji): usu con mochi y kine
const ICON = '<svg viewBox="0 0 64 64" width="1.15em" height="1.15em" style="vertical-align:-.22em" aria-hidden="true"><defs><linearGradient id="mcw" x1="0" x2="1"><stop offset="0" stop-color="#6b3a18"/><stop offset=".45" stop-color="#c0814a"/><stop offset="1" stop-color="#5a2e12"/></linearGradient></defs>'
  + '<path d="M12 40Q10 50 14 60H50Q54 50 52 40Z" fill="url(#mcw)"/><rect x="12" y="46" width="40" height="3" fill="#2a2420"/><ellipse cx="32" cy="40" rx="20" ry="5.5" fill="#c48a52"/><ellipse cx="32" cy="39" rx="13" ry="4.6" fill="#fffaf0" stroke="#e8dcc4"/>'
  + '<g transform="rotate(-32 36 22)"><rect x="18" y="19" width="34" height="4" rx="2" fill="#d9a868"/><rect x="47" y="8" width="11" height="26" rx="3" fill="url(#mcw)"/><rect x="47" y="12" width="11" height="2" fill="#2a2420"/><rect x="47" y="28" width="11" height="2" fill="#2a2420"/></g></svg>';

// ---------- el duelo ----------
DUEL.mochi = { n: 'Pum-Mochi', get e() { return ICON; }, ownEnd: true, get noDress() { return S3on(); }, noFace: true,
  d: 'Golpea el mochi al coincidir los aros. Dos aciertos seguidos abren un golpe extra con aro dorado. Cada acierto suma un punto. Si aparece la señal de peligro, espera a que Tanuki retire la pata o perderás un punto. Gana quien sume más en 20 segundos.',
  how: () => 'Haz coincidir los aros. Tras dos aciertos, golpea de nuevo al cerrarse el aro dorado.',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#9cc6f0', '#e4effa', '#fff8ee'); st.setScene(sc); F.floor(sc, 0xb9a184, 80); const fancy = S3on(); if (fancy) premiumDeco(st, sc); yard(st, sc);
    const seed = Math.random() * 1000, rng = (n, s) => { const x = Math.sin((n + 1) * 127.1 + s * 311.7 + seed) * 43758.5453; return x - Math.floor(x); }; // azar igual para los dos (por número de vuelta)
    const UX = 1.75, US = .8, MT = US * (.55 + .31 * .44), P = [], soft = softTex(); // US: tamaño del usu (a la medida de los personajes); MT: altura de la cara de arriba del mochi
    const VERT = !!st.portrait; // celular en vertical: una estación detrás de la otra (la de atrás más arriba en la pantalla), las dos con el jugador a la izquierda
    for (let i = 0; i < 2; i++) { const f = VERT ? 1 : i ? -1 : 1, ux = VERT ? -.2 : i ? UX : -UX, uz = VERT ? (i ? -1.6 : 1.15) : 0; // estación: el jugador por fuera, mirando al usu; Tanuki del lado de adentro
      const usu = usuMesh(); usu.scale.setScalar(US); usu.position.set(ux, 0, uz); sc.add(usu); const mo = mochiMesh(); usu.add(mo);
      const mon = await C.makeMon(S0.pl[i].c, 1.35); mon.userData.noFace = true; sc.add(mon); mon.rotation.y = f > 0 ? PI / 2 : -PI / 2; mon.position.set(ux - f * 1.2, 0, uz - .24);
      // Tanuki ayudante (aitori) mirando al usu, con su cubeta de agua
      const tp = new TH.Vector3(ux + f * .66, 0, uz - .5), td = new TH.Vector3(ux, 0, uz).sub(tp).normalize();
      let tan = null; try { tan = await C.makeMon({ pj: 'tanuki' }, .9); tan.userData.noFace = true; tan.userData.noTag = 1; tan.position.copy(tp); tan.rotation.y = Math.atan2(td.x, td.z); sc.add(tan); } catch (e) { tan = null; }
      const oke = okeMesh(); oke.position.set(ux + f * 1.08, 0, uz - .05); sc.add(oke);
      // El modelo de Tanuki no tiene huesos. Dos piezas rígidas salen de su pata
      // exterior, con una articulación redonda y una manopla de cocina.
      const arm = new TH.Group(), paw = new TH.Group(), fur = Mt(0x67391f), pm = Mt(0x42241a);
      const len = .29, upper = mesh(new TH.CylinderGeometry(.066, .08, len, 12), fur);
      const lower = mesh(new TH.CylinderGeometry(.055, .066, len, 12), fur);
      const joint = mesh(new TH.SphereGeometry(.067, 12, 8), fur);
      const cuff = mesh(new TH.CylinderGeometry(.067, .067, .046, 12), Mt(0xb22c23), 0, len / 2 - .04, 0);
      lower.add(cuff); arm.add(upper, lower, joint); sc.add(arm);
      arm.userData.parts = { upper, lower, joint, len };
      const palm = mesh(new TH.SphereGeometry(.084, 16, 12), pm);
      palm.scale.set(1, .8, 1.12); paw.add(palm);
      for (let k = -1; k <= 1; k++) paw.add(mesh(new TH.SphereGeometry(.032, 10, 8), pm, k * .044, -.012, .073 - Math.abs(k) * .012));
      sc.add(paw);
      // anillo: blanco tenue = meta (el tamaño del mochi); de color = el que se cierra
      const ringM = (c, o, map = ringTex(c)) => new TH.Sprite(new TH.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, opacity: o })); const tgt = ringM('#ffffff', .55), ring = ringM(X().COLS[i], 1), red = ringM(null, 0, avisoMano());
      [tgt, ring, red].forEach((s, k) => { s.renderOrder = 20 + k; s.position.set(ux, MT - .02, uz + .05); s.scale.setScalar(diametroMeta); sc.add(s); });
      const glow = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffd45a, transparent: true, depthWrite: false, depthTest: false, blending: TH.AdditiveBlending, opacity: 0 })); glow.renderOrder = 19; glow.position.copy(tgt.position); glow.scale.setScalar(.85); sc.add(glow);
      // vapor del mochi recién hecho
      const steam = []; for (let k = 0; k < 7; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: soft, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { t: k / 7, x: rnd(-.1, .1), z: rnd(-.08, .08) }; sc.add(s); steam.push(s); }
      const cpu = G.FZ_CPU(S0.pl[i]); P.push({ i, f, ux, uz, usu, mo, mon, tan, tp, td, oke, arm, paw, pm, tgt, ring, red, glow, steam, pts: 0, racha: 0, extra: false, cpu, skill: G.FZ_K(cpu, 'g', rnd(.72, .86)), n: 0, ph: 'fold', t: 0, fd: .8, rd: 1, rt: 0, fAt: -1, feinted: false, hin: 0, hv: 0, wet: 0, sw: -1, cool: 0, sq: 0, ay: 0, lean: 0, k: 0, cpuAt: -1, cpuFake: -1 }); }
    // Un mango en T permite que también los jugadores de hombros anchos
    // sujeten el kine sin alargar los brazos ni cruzarlos por el pecho.
    const V3 = () => new TH.Vector3(); sc.updateMatrixWorld(true);
    P.forEach(p => { const L = armOf(p.mon, 'Left'), R = armOf(p.mon, 'Right'); p.arms = L && R ? [L, R] : null; p.spine = boneBy(p.mon, /(^|[:_])Spine0?2?$/i);
      let S = V3(), reach = .3; if (p.arms) { const a = p.arms[0].up.getWorldPosition(V3()), b = p.arms[1].up.getWorldPosition(V3()); S = a.clone().add(b).multiplyScalar(.5); const e = p.arms[0].fo.getWorldPosition(V3()), w = p.arms[0].ha.getWorldPosition(V3()); reach = a.distanceTo(e) + e.distanceTo(w); }
      else S.set(p.mon.position.x, .75, p.mon.position.z);
      p.S0 = S.clone().sub(p.mon.position); p.R = clamp(reach * .69, .09, .34);
      p.mon.position.z = p.uz - p.S0.z; p.phI = .05; p.phUp = .32; p.thUp = .72;
      if (p.arms) {
        const span = p.arms[0].up.getWorldPosition(V3()).sub(p.arms[1].up.getWorldPosition(V3()));
        span.y = 0; span.x *= .35;
        if (span.lengthSq() < 1e-6) span.set(0, 0, -.2 * p.f);
        p.half = span.multiplyScalar(.43);
      }
      const gy = S.y + p.R * Math.sin(p.phI), dy = MT + .16 - gy, Lh = clamp(Math.hypot(.82, dy), .75, 1.1), dx = Math.sqrt(Math.max(.1, Lh * Lh - dy * dy));
      p.Lh = Lh; p.thI = Math.atan2(dy, dx); const gx = p.ux - p.f * dx; p.mon.position.x = gx - p.f * p.R * Math.cos(p.phI) - p.S0.x; p.kine = kineMesh(Lh); sc.add(p.kine);
      if (p.arms) {
        const bar = mesh(new TH.CylinderGeometry(.032, .032, 2 * p.half.length() + .09, 12), Mt(0x8e4623));
        bar.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), p.half.clone().normalize());
        p.bar = bar; sc.add(bar);
      }
    });
    const grip = V3(), side = V3(), centro = V3(), tA = V3(), tB = V3(), pole = V3(), zAx = new TH.Vector3(0, 0, 1);
    // k: 0 = kine arriba, 1 = golpe (abajo)
    const pose = (p) => { const m = p.mon; m.updateMatrixWorld(true); const S = centro.copy(p.S0).add(m.position), k = p.k, ph = p.phUp + (p.phI - p.phUp) * k, th = p.thUp + (p.thI - p.thUp) * k;
      grip.set(S.x + p.f * p.R * Math.cos(ph), S.y + p.R * Math.sin(ph), S.z);
      p.kine.position.copy(grip); p.kine.rotation.set(0, p.f > 0 ? 0 : PI, th);
      if (!p.arms) return; p.bar.position.copy(grip); tilt(p.spine, zAx, -p.f * p.lean * .18); // al golpear se inclina hacia el usu
      p.arms.forEach((A, j) => { const sh = A.up.getWorldPosition(tA); side.set(0, 0, sh.z - S.z); if (side.lengthSq() < 1e-6) side.set(0, 0, j ? 1 : -1); side.normalize();
        const tgt = tB.copy(grip).addScaledVector(p.half, j ? -1 : 1); pole.set(-.4 * p.f * Math.cos(th), -1 - .4 * Math.sin(th), 0).addScaledVector(side, 1.2); ik(A, tgt, pole); }); };
    // Resolver el agarre después del mezclador. Antes el idle borraba la pose
    // calculada en st.upd y el mazo se movía solo.
    P.forEach(p => {
      pose(p); if (!p.arms) return;
      p.beforeGrip = p.mon.userData.post;
      p.mon.userData.post = dt => { if (p.beforeGrip) p.beforeGrip(dt); pose(p); };
    });
    const UPV = new TH.Vector3(0, 1, 0), ZV = new TH.Vector3(0, 0, 1);
    const nrm = V3(), sh = V3(), wrist = V3(), axis = V3(), bend = V3(), delta = V3();
    const segment = (part, from, to) => {
      part.position.lerpVectors(from, to, .5);
      part.quaternion.setFromUnitVectors(UPV, delta.subVectors(to, from).normalize());
    };
    const tanPose = (p, tt, dt) => {
      p.hv += (p.hin - p.hv) * (1 - Math.exp(-19 * dt));
      p.wet = Math.max(0, p.wet - dt * .4);
      const u = ease(p.hv), dip = p.dipK > 0 ? Math.sin(PI * p.dipK) : 0;
      nrm.set(-p.td.z, 0, p.td.x).multiplyScalar(-p.f);
      if (p.tan) p.tan.rotation.set(.25 * u, Math.atan2(p.td.x, p.td.z), 0, 'YXZ');
      sh.copy(p.tp).addScaledVector(p.td, .085 + .105 * u).addScaledVector(nrm, .235).setY(.425 - .03 * u);
      wrist.copy(p.tp).addScaledVector(p.td, .32).addScaledVector(nrm, .235).setY(.32);
      if (dip) {
        wrist.lerp(p.oke.position, dip);
        wrist.y += .17 * dip + .08 * Math.sin(PI * dip);
      } else {
        wrist.lerp(delta.set(p.ux, MT + .015, p.uz).addScaledVector(p.td, -.09), u);
        wrist.y += .135 * Math.sin(PI * p.hv);
        wrist.addScaledVector(nrm, .035 * Math.sin(tt * 12) * u);
      }
      if (p.ay > 0) wrist.y += Math.sin(p.ay * 40) * .05;
      const { upper, lower, joint, len } = p.arm.userData.parts;
      axis.subVectors(wrist, sh);
      const distance = Math.min(2 * len - .002, axis.length());
      axis.normalize();
      wrist.copy(sh).addScaledVector(axis, distance);
      // Intersección de dos esferas de radio fijo. El codo apunta hacia fuera.
      // Al girar al cubo, guiar el codo por fuera antes de que el brazo
      // cruce la dirección del polo. Evita invertir el pliegue en mitad del gesto.
      bend.set(p.f * (.6 + 1.4 * dip), -.55 + .85 * dip, .8 - .5 * dip);
      bend.addScaledVector(axis, -axis.dot(bend)).normalize();
      const elbow = joint.position.lerpVectors(sh, wrist, .5).addScaledVector(bend, Math.sqrt(len * len - distance * distance / 4));
      segment(upper, sh, elbow); segment(lower, elbow, wrist);
      p.paw.position.copy(wrist);
      p.paw.quaternion.setFromUnitVectors(ZV, delta.subVectors(wrist, elbow).normalize());
      p.pm.roughness = .55 - p.wet * .45;
    };
    // camara: los dos usus de frente, un poco arriba para ver adentro del mortero
    let aspecto;
    const encuadre = () => {
      if (aspecto===st.cam.aspect) return;
      aspecto = st.cam.aspect;
      if (VERT) { const at = new TH.Vector3(-.42, .45, -.1); if (G.FZ_FIT) G.FZ_FIT(st, at, 4.6, 3.3, 1.96, 1.7); else st.look(at, 7, 5.5); } else { const at = new TH.Vector3(0, .6, -.15); if (G.FZ_FIT) G.FZ_FIT(st, at, 4.2, 1.4, 3.54, .4); else st.look(at, 4.8, 1.6); }
      st.camP.copy(st.camT);
    };
    encuadre();
    const tg = F.tags(st, P.map(p => p.usu), 'sm'); P.forEach(p => { p.usu.userData.tagY = 1.6; }); const show = () => {
      P.forEach((p, i) => {
        const marca = p.extra ? 'Extra' : p.racha + '/2';
        tg.set(i, `<b>${p.pts}</b> <span style="display:inline-block;border-radius:1em;padding:1px 6px;background:#382440;color:${p.extra ? '#ffda62' : '#fff'};font-size:.8em">${marca}</span>`);
      });
      tg.place();
    }; show();
    const pop = (p, txt, c) => { const t = cv(1024, 200, (g) => { let fs = 120; g.font = `900 ${fs}px system-ui, sans-serif`; const w = g.measureText(txt).width; if (w > 960) { fs = Math.floor(fs * 960 / w); g.font = `900 ${fs}px system-ui, sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#3b2412'; g.strokeText(txt, 512, 104); g.fillStyle = c; g.fillText(txt, 512, 104); });
      const sp = new TH.Sprite(new TH.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 30; sp.scale.set(2.3, .45, 1); sp.position.set(p.ux, 1.05, p.uz + .35); sc.add(sp); const t0 = performance.now();
      st.fx.push({ obj: sp, upd: (now, dt) => { const k = (now - t0) / 1000; sp.position.y += dt * .5; const s2 = k < .12 ? .6 + k / .12 * .4 : 1; sp.scale.set(2.3 * s2, .45 * s2, 1); sp.material.opacity = k < .7 ? 1 : 1 - (k - .7) / .3; if (k >= 1) t.dispose(); return k < 1; } }); };
    const thump = (big) => { C.tone(big ? 95 : 120, 0, .22, 'sine', big ? .3 : .2, 48); C.tone(240, 0, .06, 'triangle', .06, 120); if (K.noise) K.noise(0, .07, big ? .16 : .1, 700); };
    // reglas de cada vuelta (las dos estaciones usan la misma secuencia)
    const newRing = (p, tt) => { const k = clamp(tt / DUR, 0, 1); p.ph = 'ring'; p.rt = 0; p.rd = (1.05 - .4 * k) * ((st.edicion==='d:mochi') ? (p.n%2 ? 1.19 : .94) : .85 + rng(p.n, 1) * .3); p.feinted = false; p.fAt = rng(p.n, 2) < .2 + .3 * k && p.n > 1 ? margenMochi(p.rd,.17-.05*k,rng(p.n,3)) : -1; p.win = .17 - .05 * k;
      if (p.cpu) { const e = (1 - p.skill) * .42; p.cpuAt = p.rd + (rng(p.n, 7 + p.i) - .5) * 2 * e; p.cpuFake = p.fAt > 0 && Math.random() < (1 - p.skill) * .9 ? p.fAt + .12 : -1; } };
    const newFold = (p, tt, wait = 0) => { const k = clamp(tt / DUR, 0, 1); p.extra = false;
      if (p.normalMap) p.ring.material.map = p.normalMap;
      p.ring.material.color.setHex(0xffffff);
      p.ph = 'fold'; p.t = -wait; p.n++; p.fd = (.85 - .35 * k) * ((st.edicion==='d:mochi') ? (p.n%2 ? 1.24 : .8) : .85 + rng(p.n, 4) * .3); p.dipK = rng(p.n, 5) < .35 ? .001 : 0; };
    // El segundo golpe no adelanta la secuencia ni vuelve a meter la pata.
    const rebote = p => {
      p.extra = true;
      p.ph = 'ring';
      p.rt = 0;
      p.rd = .94;
      p.win = .155;
      p.fAt = -1;
      p.normalMap = p.ring.material.map;
      p.ring.material.map = p.tgt.material.map;
      p.ring.material.color.setHex(0xffc730);
      if (p.cpu) p.cpuAt = p.rd + (rng(p.n, 10 + p.i) - .5) * (1 - p.skill) * .84;
    };
    let T0 = 0, run = false;
    const swing = (p) => { p.sw = 0; p.hitDone = false; p.cool = .64; };
    const tap = (i) => { const p = P[i]; if (!run || p.cool > 0 || window.kPause?.paused) return;
      // Un segundo toque durante el repliegue del mazo no reinicia el
      // amasado de Tanuki. Si ya entró la mano, sí cuenta la falta.
      if (p.ph === 'fold' && !riesgo(p)) return;
      swing(p); const handIn = riesgo(p);
      if (handIn) { p.racha = 0; const pierde = p.pts > 0; if (pierde) p.pts--; p.ay = .5; C.sfx.lose(); C.tone(880, .02, .12, 'square', .05, 1320); pop(p, pierde ? '¡AY! −1' : '¡Cuidado!', '#ff7a7a'); if (p.tan) act(p.tan, 'hurt', .9); act(p.mon, 'hurt', .8); p.hit = 'mal'; newFold(p, T0, .45); p.hin = 0; }
      else if (p.ph === 'ring' && Math.abs(p.rt - p.rd) <= p.win) {
        const perf = Math.abs(p.rt - p.rd) <= p.win * .4;
        p.pts++;
        p.hit = perf ? 'perf' : 'bien';
        // El golpe limpio acorta la recuperación, nunca el tiempo de aviso de la mano.
        if (perf) p.cool = .48;
        p.glow.material.opacity = perf ? .8 : .5;
        const doble = p.extra;
        p.racha = doble ? 0 : p.racha + 1;
        if (p.racha === 2 && DUR - T0 > 1.15) {
          rebote(p);
          C.tone(660, .15, .09, 'sine', .07);
          C.tone(990, .27, .13, 'sine', .07);
        } else {
          if (p.racha >= 2) p.racha = 0;
          newFold(p, T0, .32);
        }
        pop(p, doble ? '¡Extra! +1' : p.extra ? '¡Otra vez! +1' : perf ? '¡Perfecto! +1' : '¡Bien! +1', perf || p.extra || doble ? '#ffda62' : '#ffffff');
      } else {
        p.hit = 'fuera';
        p.racha = 0;
        pop(p, p.ph === 'ring' && p.rt < p.rd ? 'Muy pronto' : 'Fuera de ritmo', '#c8d8ff');
        newFold(p, T0, .32);
      }
      st.grada?.dar(p.i,p.hit==='mal'?'pena':p.hit==='fuera'?'susto':p.hit==='perf'?'triunfo':'alegria');
      G.FZ_OIDO?.marcador?.(P, 'pts');
      show(); };
    const impact = (p) => { const w = p.mo.getWorldPosition(V3()).setY(MT + .04); p.sq = 1; const good = p.hit === 'bien' || p.hit === 'perf'; thump(good);
      if (good) G.FZ_TRAZO?.(st,w,p.hit==='perf'?'flor':'onda',p.extra?0x64ffc1:0xffbd47,p.extra?1.1:.82,true);
      st.burst(w, good ? [0xffffff, 0xfff4d0, p.hit === 'perf' ? 0xffd23a : 0xffffff] : [0xffffff], good ? 16 : 6, { spd: good ? 3 : 1.6, size: .22, life: 420 }); p.steamK = 1.6; };
    G._mcz = { P, tap, pose, st, sc, finale: () => finale(S0, st, sc, P, F.rankBy(2, i => P[i].pts), tg) }; // pruebas
    const off = C.pads(S0.pl, 'tap', tap), aviso = G.FZ_AVISO_DUELO(S0);
    P.forEach(p => aviso(p.i,'Espera'));
    const ck = Z().clock(DUR);
    // movimiento de todos los cuadros (también antes de empezar, para que se vea vivo)
    let tt0 = 0; st.upd.push((t, dt) => { if (st.s !== sc) return; tt0 += dt;
      P.forEach(p => { if (p.done) return; p.cool = Math.max(0, p.cool - dt); p.ay = Math.max(0, p.ay - dt); p.glow.material.opacity = Math.max(0, p.glow.material.opacity - dt * 3);
        // golpe: baja rápido (acelera), rebota un poquito, y sube despacio por encima de la cabeza
        if (p.sw >= 0) { p.sw += dt; const a = .04, d1 = .1, hold = .08, upT = .42; let k;
          if (p.sw < a) k = -.12 * (p.sw / a); else if (p.sw < a + d1) { const q = (p.sw - a) / d1; k = -.12 + 1.12 * q * q; } else if (p.sw < a + d1 + hold) { if (!p.hitDone) { p.hitDone = true; if (p.hit !== 'mal') impact(p); } k = 1 - Math.sin((p.sw - a - d1) / hold * PI) * .06; } else { const q = Math.min(1, (p.sw - a - d1 - hold) / upT); k = 1 - ease(q); if (q >= 1) { p.sw = -1; p.hitDone = false; } }
          // Si Tanuki aún trabaja, el jugador frena en el aire.
          p.k = carreraMazo(k,p.hit==='mal');
          p.lean = Math.max(0,p.k); } else { p.k = Math.sin(tt0 * 2.4 + p.i) * .03; p.lean = 0; }
        if (G._mczK != null) { p.k = G._mczK; p.lean = Math.max(0, p.k); }
        if (!p.arms) pose(p);
        // mochi: se aplasta, tiembla y regresa; la mano lo dobla (bulto que sube y se hunde)
        p.sq = Math.max(0, p.sq - dt * 3.2); const s = p.sq, wob = Math.sin(s * 22) * s * .08; p.mo.scale.set(1 + s * .22 + wob, .44 - s * .16, 1 + s * .22 - wob);
        const lu = p.mo.userData.lump; const hv = p.hv || 0; lu.visible = hv > .2; if (lu.visible) { lu.position.set(p.f * .04, .1 * hv, -.14 + .08 * Math.sin(hv * PI)); lu.scale.set(1.2, .5 + .35 * Math.sin(hv * PI), .9); } p.mo.rotation.y += dt * hv * .8;
        // vapor
        p.steamK = Math.max(0, (p.steamK || 0) - dt); p.steam.forEach(s2 => { const u = s2.userData; u.t = (u.t + dt * .35) % 1; s2.position.set(p.ux + u.x + Math.sin(u.t * 6 + u.z * 30) * .06, MT + .05 + u.t * .85, p.uz + u.z); s2.scale.setScalar(.18 + u.t * .45); s2.material.opacity = Math.sin(u.t * PI) * (.22 + Math.min(.3, p.steamK * .25)); });
        tanPose(p, tt0, dt); });
      tg.place(); });
    // ¿la mano está dentro? (0 fuera … 1 dentro del usu), anillos y compu
    const loop = (tt, dt) => { T0 = tt; ck.set(tt); encuadre();
      P.forEach(p => { if (p.ph === 'fold') { p.t += dt; const k = Math.max(0, p.t) / p.fd; if (p.dipK > 0 && p.t >= 0) { p.dipK = Math.min(1, p.dipK + dt / .45); if (p.dipK >= 1) { p.dipK = 0; p.wet = 1; C.tone(1400, 0, .05, 'sine', .02, 900); } p.hin = 0; p.t = 0; } else p.hin = k < .3 ? k / .3 : k < .72 ? 1 : Math.max(0, 1 - (k - .72) / .28); if (k >= 1 && !p.dipK) { p.hin = 0; newRing(p, tt); } }
        else if (p.ph === 'feint') { p.t += dt; const k = p.t / .5; p.hin = k < .35 ? k / .35 : k < .6 ? 1 : Math.max(0, 1 - (k - .6) / .4); if (k >= 1) { p.hin = 0; p.ph = 'ring'; p.rt = 0; p.rd *= .8; if (p.cpu) p.cpuAt = p.rd + (Math.random() - .5) * (1 - p.skill) * .8; } }
        else if (p.ph === 'ring') { p.rt += dt; if (p.fAt > 0 && !p.feinted && p.rt >= p.fAt) { p.feinted = true; p.ph = 'feint'; p.t = 0; C.tone(330, 0, .12, 'triangle', .05, 520); }
          else if (p.rt > p.rd + p.win) { p.racha = 0; pop(p, 'Se pasó', '#c8d8ff'); newFold(p, tt); show(); } }
        // anillos: rojo grande cuando la mano está dentro; el de color se cierra hasta la meta
        const u = p.ph === 'ring' ? Math.max(-.25, 1 - p.rt / p.rd) : 1, inWin = p.ph === 'ring' && Math.abs(p.rt - p.rd) <= p.win;
        if (riesgo(p)) aviso(p.i,'¡Mano!','alto');
        else if (inWin && p.cool <= 0) aviso(p.i, p.extra ? '¡Otra!' : Math.abs(p.rt - p.rd) <= p.win * .4 ? '¡Centro!' : '¡Golpea!', 'ya');
        else aviso(p.i, p.extra && p.cool > 0 ? 'Rebote' : p.ph === 'ring' && p.cool <= 0 ? 'Prepara' : 'Espera');
        const previene = p.ph==='ring' && !p.feinted && p.fAt>0 && p.fAt-p.rt < .2;
        if (previene && !p.previene) C.tone(355,0,.11,'triangle',.048,236);
        p.previene = previene;
        p.ring.visible = p.ph === 'ring' && !riesgo(p);
        if (!p.extra) {
          const centro=inWin && Math.abs(p.rt-p.rd)<=p.win*.4;
          p.ring.material.color.setHex(previene?0xffa538:centro?0x5effc1:inWin?0xffd044:0xffffff);
        }
        if (p.extra) p.ring.material.color.setHex(p.cool > 0 ? 0x9ac9fd : inWin ? 0x64ffb2 : 0xffc730);
        p.ring.scale.setScalar(diametroMeta * (1 + u * 1.5)); p.ring.material.opacity = p.ph === 'ring' ? Math.min(1, (1 - u) * 3 + .25) : 0;
        p.red.material.opacity = riesgo(p) ? 1 : 0; p.red.scale.setScalar(.60 + Math.max(p.hv,p.hin) * .06); p.red.position.y = MT + .54;
        p.tgt.material.opacity = inWin ? 1 : previene ? .16 : .5; p.tgt.material.color.setHex(inWin || p.extra ? 0xffcf37 : 0xffffff); if (inWin) p.glow.material.opacity = Math.max(p.glow.material.opacity, .35);
        // compu: toca a su tiempo (con error según dificultad); a veces cae en la trampa de la mano
        if (p.cpu && tt <= DUR) { if (p.ph === 'feint' && p.cpuFake > 0 && p.t > .12) { p.cpuFake = -1; tap(p.i); } else if (p.ph === 'ring' && p.cpuAt > 0 && p.rt >= p.cpuAt) { p.cpuAt = -1; tap(p.i); } } });
      return tt >= DUR; };
    try {
      P.forEach(p => newFold(p, 0)); await C.countdown(); run = true;
      await F.runLoop(st, loop);
    } finally { run=false; off(); ck.rm(); }
    P.forEach(p => { if (p.normalMap) p.ring.material.map = p.normalMap; p.ring.visible = false; p.red.material.opacity = 0; p.tgt.visible = false; }); await sleep(450);
    const order = F.rankBy(2, i => P[i].pts);
    try { await finale(S0, st, sc, P, order, tg); }
    catch (e) {
      // El resultado ya está cerrado. Un fallo del plano no borra los puntos.
      console.error('mochi final', e);
      if (!st.dead && st.s === sc) {
        const title = order.sc[0] === order.sc[1] ? 'Empate' : 'Gana ' + C.esc(S0.pl[order[0]].name);
        await C.banner(title + '<small>' + order.sc.join(' a ') + '</small>', 1400);
      }
    } finally {
      if (G._mcz?.sc === sc) delete G._mcz;
      tg.rm();
    }
    return order; } };

// ---------- cinemática del ganador: mesa de mochis tradicionales bajo la sombrilla roja ----------
const finale = async (S0, st, sc, P, order, tg) => {
  const C = X(), TH = T(), w = order[0], lo = order[1];
  const sigue = () => !st.dead && st.s === sc;
  if (!sigue()) return;
  const puntos = P[w].pts + ' a ' + P[lo].pts;
  if (P[w].pts === P[lo].pts) {
    P.forEach(p=>p.mon.userData.mood?.('smile',1.45));
    await C.banner('¡Empate!<small>' + puntos + ' · Los dos conservan sus fichas</small>', 1550);
    return;
  }
  const titulo = '¡' + C.esc(S0.pl[w].name) + ' gana!';
  const ficha = () => C.banner(titulo + '<small>Maestro del mochi · ' + puntos + '</small>', 1650);
  if (localStorage.kFzCam === '0' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.KCINE?.off?.()) {
    P[w].mon.userData.mood?.('smile', 1.4);
    return ficha();
  }
  document.querySelectorAll('#fzov .fz-pads, #fzov .fz-tags').forEach(e => { e.style.transition = 'opacity .4s'; e.style.opacity = 0; });
  C.tone(784, 0, .5, 'sine', .08); C.tone(1175, .12, .7, 'sine', .07);
  if(st.toma?.mostrar?.([w],[])){
    try { await st.toma.esperar(); } finally { st.toma?.soltar?.(); }
  }else{
    C.banner('<b class="big">¡TIEMPO!</b>', 1100, 'cd'); await sleep(1200);
  }
  // la mesa aparece donde estaban los usus: se apartan los morteros y los personajes van detrás de la mesa
  if (!sigue()) return;
  const bars = document.createElement('div'); bars.className = 'mcz-bars'; bars.innerHTML = '<i></i><i></i>';
  document.getElementById('fzov').appendChild(bars);
  requestAnimationFrame(() => bars.classList.add('on'));
  let skip = false;
  const sk = () => { if (!window.kPause?.paused) skip = true; };
  addEventListener('pointerdown', sk);
  // El mismo reloj que el juego. Un toque termina el plano en el
  // siguiente cuadro, sin temporizadores de confeti tras volver al mapa.
  const plano = (segundos, fn) => Z().runLoop(st, t => {
    if (skip || !sigue()) return true;
    fn(ease(Math.min(1, t / segundos)), t);
    return t >= segundos;
  });
  let sello;
  try {
    const Z0 = -2.6, tb = mochiTable(); tb.position.set(0, 0, Z0); sc.add(tb); const um = kasa(); um.position.set(-1.9, 0, Z0 - .9); um.rotation.z = .08; sc.add(um);
    const mos = new TH.Mesh(new TH.BoxGeometry(4.2, .02, 2.4), Mt(0xb8141a, { roughness: .95 })); mos.position.set(0, .012, Z0 - .2); mos.receiveShadow = true; sc.add(mos);
    // Conservar las luces del escenario y evitar recompilar materiales en iPad.
    st.post = null; // que nadie más mueva la cámara durante la cinemática
    P.forEach(p => { p.kine.visible = false; if (p.bar) { p.bar.visible = false; p.mon.userData.post = p.beforeGrip; } p.arms = null; [p.usu, p.tan, p.oke, p.arm, p.paw, p.ring, p.red, p.tgt, p.glow, ...p.steam].forEach(o => { if (o) o.visible = false; }); p.done = true; }); // se suelta el kine y se quitan los usus: solo queda la mesa
    const m = P[w].mon, rival = P[lo].mon;
    m.position.set(0, 0, Z0 - .75); m.rotation.y = 0; m.userData.noFace = true;
    rival.position.set(lo ? 1.45 : -1.45, 0, Z0 + .5); rival.rotation.y = lo ? -.5 : .5;
    const a0 = new TH.Vector3(-1.1, .62, Z0), a1 = new TH.Vector3(.9, .62, Z0);
    C.tone(523, 0, .9, 'sine', .05); C.tone(659, .15, .9, 'sine', .05); C.tone(784, .3, 1.2, 'sine', .05);
    await plano(2.3, k => {
      st.camAt.lerpVectors(a0, a1, k);
      st.camT.set(st.camAt.x - .3, .95, Z0 + 1.05); st.camP.copy(st.camT);
    });
    if (!sigue()) return;
    // La antigua distancia de mesa cortaba los cuernos y las alas en
    // vertical. Reservar margen para el salto sin perder el plato de mochi.
    const u=m.userData, alto=(u.h || 1.4)*Math.abs(m.scale.y);
    const radio=Math.max(.56*alto, (u.w || 0)*.62*Math.abs(m.scale.x));
    const retrato=Math.max(.28,st.cam.aspect), tan=Math.tan(st.cam.fov*Math.PI/360);
    const d=Math.max(2.9,radio/(.82*retrato*tan)-.12,alto*(u.flyer?1.26:.96)/(.82*tan)-.68);
    const tgt = new TH.Vector3(0, alto*(u.flyer?1:.64), Z0 - .3), p0 = st.camP.clone(), aA = st.camAt.clone();
    const p1 = new TH.Vector3(lo ? -.3 : .3, tgt.y+.62, Z0 + d);
    // El rival queda al costado del ganador, fuera del eje de la mirada.
    rival.userData.mood?.('smile',2.2);
    m.userData.mood?.('smile',2.2);
    if (!skip) {
      const pose = m.userData.festejo?.(0);
      act(m, pose && m.userData.has?.(pose) ? pose : 'cheer', 2);
      C.sfx.fan?.();
      let golpe = 0;
      await plano(1.7, (k, t) => {
        st.camAt.lerpVectors(aA, tgt, k); st.camT.lerpVectors(p0, p1, k); st.camP.copy(st.camT);
        if (!sello && t >= .8) sello = G.FZ_EQ?.sello?.('Maestro del mochi','Puntos · '+puntos,'#ac2550') || null;
        if (golpe < 3 && t >= .2 + .38*golpe) {
          golpe++;
          st.burst(new TH.Vector3(rnd(-1, 1), 1.6, Z0 - .4), [0xffd45a, 0xffffff, 0xff8ab0, 0xf7a8c0], 26, { spd: 3.4, size: .26, life: 900 });
        }
      });
      if (!skip && sigue()) await plano(1.3, k => {
        st.camT.set(p1.x + Math.sin(k * Math.PI)*.16, p1.y, p1.z); st.camP.copy(st.camT);
      });
    }
    if (!sigue()) return;
    st.camAt.copy(tgt); st.camP.copy(p1); st.camT.copy(p1);
    sello?.remove(); sello=null;
    if (skip || !window.KCINE?.card) await ficha();
    else await window.KCINE.card({ e:'premio', kanji:'餅', title:titulo, sub:'Maestro del mochi · ' + puntos, color:'#ffb800', ms:2000, wait:false }); // sin «Seguir»: el duelo ya terminó y el tablero espera
  } finally {
    sello?.remove();
    removeEventListener('pointerdown', sk);
    bars.remove();
  }
};
})();
