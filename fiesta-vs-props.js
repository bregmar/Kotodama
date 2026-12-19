// Kotodama: piezas premium de los duelos Avioncitos de Papel, Kaiten Sushi y Trompos de Festival (G.FZ_VSP).
// Todo hecho en código (sin emojis): avión de papel chiyogami doblado, diana de tiro con cuerda de paja,
// sushi con arroz de granos, platos de porcelana, banda de laca, trompo koma torneado con anillos pintados y tina bai.
// Geometrías y texturas compartidas (se crean una vez): cuidar la memoria del iPad.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const cache = {}; const once = (k, f) => cache[k] || (cache[k] = f());
const tex = (w, h, draw, rep) => { const TH = T(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = TH.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); } return t; };
const hex = (c) => typeof c === 'string' ? c : '#' + c.toString(16).padStart(6, '0');
const shade = (c, k) => { const n = parseInt(hex(c).slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
// torno propio (el three recortado no trae LatheGeometry)
const lathe = (pts, seg = 48) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// perfil suave (más puntos entre los dados)
const smooth = (pts, n = 4) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let k = 0; k < n; k++) { const t = k / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } o.push(pts[pts.length - 1]); return o; };
const noise = (g, w, h, n, a, cols) => { for (let k = 0; k < n; k++) { g.fillStyle = cols[k % cols.length]; g.globalAlpha = a * Math.random(); g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } g.globalAlpha = 1; };
const woodTex = (base, dark, w = 256, h = 256) => tex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.strokeStyle = dark; g.globalAlpha = .08 + Math.random() * .18; g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); const y0 = Math.random() * h; g.moveTo(0, y0); for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x * .03 + k) * 4 + Math.sin(x * .011 + k * 2) * 6); g.stroke(); } g.globalAlpha = 1; noise(g, w, h, 1500, .12, ['#000', '#fff']); });
const V = {};
// el three recortado no trae MeshPhysicalMaterial: laca = Standard con poca rugosidad y un poco de metal
const PHYS = (o) => { const TH = T(), q = Object.assign({}, o); const cc = q.clearcoat; ['clearcoat', 'clearcoatRoughness', 'sheen', 'transmission'].forEach(k => delete q[k]); if (cc) { q.roughness = Math.min(q.roughness ?? .5, .22); q.metalness = q.metalness ?? .08; } return new TH.MeshStandardMaterial(q); };

// ---------- Avioncito de papel (kami hikōki) con papel chiyogami de color ----------
const chiyo = (col, k) => tex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const lt = shade(col, 1.35), dk = shade(col, .72);
  if (k % 2 === 0) { // seigaiha (olas)
    for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) { const cx = x * 32 + (y % 2 ? 16 : 0), cy = y * 16; for (let r = 16; r > 2; r -= 5) { g.beginPath(); g.arc(cx, cy + 16, r, Math.PI, 0); g.fillStyle = r % 2 ? lt : col; g.fill(); g.strokeStyle = dk; g.lineWidth = 1.5; g.stroke(); } } }
  else { // asanoha (hoja de cáñamo)
    g.strokeStyle = lt; g.lineWidth = 2; const s = 32; for (let y = 0; y <= h + s; y += s) for (let x = 0; x <= w + s; x += s) { const cx = x + (Math.floor(y / s) % 2 ? s / 2 : 0); for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + Math.cos(a * Math.PI / 3) * s * .58, y + Math.sin(a * Math.PI / 3) * s * .58); g.stroke(); } } }
  g.fillStyle = 'rgba(255,240,200,.35)'; for (let k2 = 0; k2 < 14; k2++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 4, 0, 7); g.fill(); } // flores de oro
  noise(g, w, h, 2500, .1, ['#fff', '#000']); });
V.plane = (col, k = 0) => { const TH = T(), grp = new TH.Group();
  // dardo clásico: dos alas con aleta doblada hacia arriba y quilla de dos capas; cada cara plana marca el doblez
  const N = [0, .02, -.62], Tc = [0, .02, .34], Lm = [-.27, .02, .34], Lt = [-.36, .1, .34], Rm = [.27, .02, .34], Rt = [.36, .1, .34], Kb = [0, -.13, .34], Kn = [0, -.015, -.42];
  const tris = [[N, Lm, Tc], [N, Lt, Lm], [N, Tc, Rm], [N, Rm, Rt], [Kn, Tc, Kb], [Kn, Kb, Tc], [N, Tc, Kn]];
  const pos = [], uv = []; tris.forEach(t => t.forEach(p => { pos.push(...p); uv.push(p[0] + .5, p[2] + .6); }));
  const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const m = new TH.Mesh(geo, new TH.MeshStandardMaterial({ map: chiyo(hex(col), k), side: 2, roughness: .85, flatShading: true })); m.castShadow = true; grp.add(m);
  grp.userData.dispose = () => { geo.dispose(); m.material.map.dispose(); m.material.dispose(); }; return grp; };
// estela de viento (cinta que sigue al avión)
V.trail = (col, n = 14) => { const TH = T(), pts = Array.from({ length: n }, () => new TH.Vector3()), pos = new Float32Array(n * 2 * 3), al = new Float32Array(n * 2); const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); const pa = new TH.Float32BufferAttribute(n * 6, 3); g.setAttribute('position', pa); for (let i = 0; i < n; i++) al[i * 2] = al[i * 2 + 1] = 1 - i / (n - 1);
  const m = new TH.Mesh(g, new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .45, side: 2, depthWrite: false, blending: TH.AdditiveBlending })); m.frustumCulled = false;
  m.userData.reset = (p) => pts.forEach(q => q.copy(p)); m.userData.push = (p, w = .07) => { for (let i = n - 1; i > 0; i--) pts[i].copy(pts[i - 1]); pts[0].copy(p); for (let i = 0; i < n; i++) { const k = w * (1 - i / n); pa.array.set([pts[i].x - k, pts[i].y, pts[i].z, pts[i].x + k, pts[i].y, pts[i].z], i * 6); } g.attributes.position.needsUpdate = true; };
  return m; };
// diana de tiro: tabla de hinoki con aros pintados, orilla dorada y cuerda de paja trenzada
V.target = () => { const TH = T(), grp = new TH.Group();
  const face = once('tgFace', () => tex(512, 512, (g, w) => { const c = w / 2, R = c - 2, rs = [[1.5, '#fbf6ea'], [1.27, '#fbf6ea'], [1.05, '#2f6fe0'], [.82, '#2f6fe0'], [.6, '#ffd23a'], [.42, '#ffd23a'], [.25, '#e0262e']];
    rs.forEach(([r, col], k) => { g.beginPath(); g.arc(c, c, R * r / 1.5, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = k === 1 || k === 3 || k === 5 ? 2 : 5; g.strokeStyle = k % 2 ? 'rgba(0,0,0,.18)' : '#1d1a16'; g.stroke(); });
    g.fillStyle = '#fff'; g.beginPath(); g.arc(c, c, 8, 0, 7); g.fill(); g.font = '900 44px serif'; g.fillStyle = '#c8202a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('的', c, c - R * .87);
    noise(g, w, w, 5000, .1, ['#000', '#fff']); }));
  const sideT = once('tgSide', () => woodTex('#c89a5c', '#6a4422', 256, 32));
  const geo = once('tgGeo', () => new TH.CylinderGeometry(1.5, 1.56, .12, 64));
  const mats = once('tgMats', () => [new TH.MeshStandardMaterial({ map: sideT, roughness: .7 }), new TH.MeshStandardMaterial({ map: face, roughness: .65 }), new TH.MeshStandardMaterial({ color: 0x6a4422 })]);
  const disk = new TH.Mesh(geo, mats); disk.position.y = .08; disk.receiveShadow = true; disk.castShadow = true; grp.add(disk);
  const rope = new TH.Mesh(once('tgRope', () => new TH.TorusGeometry(1.6, .075, 10, 72)), once('tgRopeM', () => new TH.MeshStandardMaterial({ map: tex(256, 32, (g, w, h) => { g.fillStyle = '#d8b864'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a2a'; g.lineWidth = 3; for (let x = -h; x < w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); } noise(g, w, h, 600, .2, ['#fff7c8', '#5a4010']); }, [24, 1]), roughness: 1 })));
  rope.rotation.x = Math.PI / 2; rope.position.y = .14; grp.add(rope);
  const gold = once('gold', () => new TH.MeshStandardMaterial({ color: 0xe8b84a, metalness: .85, roughness: .28 })), gr = new TH.Mesh(once('tgGold', () => new TH.TorusGeometry(1.5, .025, 6, 72)), gold); gr.rotation.x = Math.PI / 2; gr.position.y = .145; grp.add(gr);
  // banderines de esquina (hojas de washi)
  [[-1, 1], [1, 1]].forEach(([s]) => { const pole = new TH.Mesh(once('tgPole', () => new TH.CylinderGeometry(.025, .03, 1.1, 6)), once('tgPoleM', () => new TH.MeshStandardMaterial({ color: 0x3a2a1a, roughness: .6 }))); pole.position.set(s * 1.85, .55, -.6); grp.add(pole);
    const fl = new TH.Mesh(once('tgFlag', () => new TH.PlaneGeometry(.4, .26, 4, 1)), once('tgFlagM', () => new TH.MeshStandardMaterial({ color: 0xe0262e, side: 2, roughness: .9 }))); fl.position.set(s * 1.85 + .2, .96, -.6); grp.add(fl); });
  return grp; };

// ---------- Sushi ----------
const riceTex = () => once('rice', () => tex(256, 128, (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); for (let k = 0; k < 520; k++) { const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 3.14; g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, -4, 0, 4); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d8d0bc'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 6, 3.2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,140,110,.35)'; g.lineWidth = .8; g.stroke(); g.restore(); } }));
const riceGeo = () => once('riceG', () => { const TH = T(), g = new TH.SphereGeometry(.2, 20, 12); g.scale(1.18, .52, .72); return g; });
const riceMat = () => once('riceM', () => new (T().MeshStandardMaterial)({ map: riceTex(), bumpMap: riceTex(), bumpScale: 1.2, roughness: .85 }));
const TH_ = () => T();
// neta curvada sobre el arroz
const slabGeo = (th = .06) => once('slab' + th, () => { const TH = T(), g = new TH.BoxGeometry(.52, th, .32, 12, 1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) - x * x * .55 - z * z * .9); } g.computeVertexNormals(); return g; });
const netaTex = (k) => once('neta' + k, () => tex(256, 128, (g, w, h) => {
  if (k === 0) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ff7a3a'); gr.addColorStop(1, '#ff9a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,240,225,.92)'; g.lineWidth = 7; for (let x = -40; x < w + 40; x += 34) { g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + 18, h * .3, x - 6, h * .7, x + 20, h + 4); g.stroke(); } }
  else if (k === 1) { const gr = g.createRadialGradient(w * .4, h * .4, 10, w / 2, h / 2, w * .6); gr.addColorStop(0, '#e2264a'); gr.addColorStop(1, '#9a0c24'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,170,180,.18)'; g.lineWidth = 3; for (let x = 0; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, h); g.stroke(); } }
  else if (k === 2) { g.fillStyle = '#ffd94a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 14) { g.fillStyle = y % 28 ? '#ffcf30' : '#ffe27a'; g.fillRect(0, y, w, 7); } g.fillStyle = 'rgba(170,100,20,.35)'; for (let k2 = 0; k2 < 60; k2++) g.fillRect(Math.random() * w, Math.random() * 10, 8, 3); }
  else if (k === 3) { g.fillStyle = '#fff1e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5a30'; for (let x = 0; x < w; x += 42) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 22, h * .3, x + 4, h * .7, x + 24, h); g.lineTo(x + 40, h); g.bezierCurveTo(x + 20, h * .7, x + 36, h * .3, x + 18, 0); g.fill(); } }
  noise(g, w, h, 1500, .12, ['#fff', '#000']); }));
const netaMat = (k) => once('netaM' + k, () => PHYS({ map: netaTex(k), roughness: .28, clearcoat: .8, clearcoatRoughness: .25, sheen: 0 }));
const noriMat = () => once('nori', () => new (T().MeshStandardMaterial)({ map: tex(128, 128, (g, w, h) => { g.fillStyle = '#18241a'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, .35, ['#2e4a30', '#0a120a', '#3a5a3a']); }), roughness: .7 }));
const makiTopTex = (k) => once('makiTop' + k, () => tex(128, 128, (g, w) => { const c = w / 2; g.fillStyle = '#18241a'; g.fillRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(c, c, c * .86, 0, 7); g.clip(); g.drawImage(riceTex().image, 0, 0, 256, 128, 0, 0, w, w); g.restore();
  if (k === 0) { g.fillStyle = '#3fae4a'; g.beginPath(); g.arc(c, c, 18, 0, 7); g.fill(); g.fillStyle = '#c8f0a0'; g.beginPath(); g.arc(c, c, 10, 0, 7); g.fill(); } else { g.fillStyle = '#d81e3c'; g.fillRect(c - 16, c - 14, 32, 28); } }));
V.sushi = (k) => { const TH = T(), g = new TH.Group(), sh = (m) => { m.castShadow = true; return m; };
  const rice = () => { const r = sh(new TH.Mesh(riceGeo(), riceMat())); r.position.y = .1; return r; };
  const slab = (kk, y = .19) => { const s = sh(new TH.Mesh(slabGeo(), netaMat(kk))); s.position.y = y; return s; };
  if (k === 0 || k === 1 || k === 3) { g.add(rice()); g.add(slab(k)); if (k === 3) { // cola de camarón en abanico
      [-.06, .06].forEach((z, j) => { const t = new TH.Mesh(once('ebiT', () => { const gg = new TH.ConeGeometry(.08, .16, 3); gg.scale(1, 1, .35); return gg; }), once('ebiTM', () => PHYS({ color: 0xff4a24, roughness: .3, clearcoat: .7 }))); t.rotation.set(0, 0, Math.PI / 2 + .35); t.rotation.y = (j ? -1 : 1) * .35; t.position.set(.3, .2, z); g.add(t); }); } }
  else if (k === 2) { g.add(rice()); const t = sh(new TH.Mesh(once('tamaG', () => { const gg = new TH.BoxGeometry(.5, .14, .3, 4, 2, 2); return gg; }), netaMat(2))); t.position.y = .24; g.add(t);
    const nb = new TH.Mesh(once('tamaB', () => new TH.BoxGeometry(.11, .32, .325)), noriMat()); nb.position.y = .17; g.add(nb); }
  else if (k === 4) { [-.13, .13].forEach(x => { const nr = sh(new TH.Mesh(once('makiG', () => new TH.CylinderGeometry(.13, .13, .2, 24)), [noriMat(), once('makiTM', () => new TH.MeshStandardMaterial({ map: makiTopTex(0), roughness: .8 })), noriMat()])); nr.position.set(x, .1, 0); g.add(nr); }); }
  else { const nr = sh(new TH.Mesh(once('gunG', () => { const gg = new TH.CylinderGeometry(.19, .19, .2, 28, 1, true); gg.scale(1, 1, .72); return gg; }), once('gunM', () => new TH.MeshStandardMaterial({ map: noriMat().map, roughness: .7, side: 2 })))); nr.position.y = .1; g.add(nr);
    const rc = new TH.Mesh(once('gunR', () => { const gg = new TH.CircleGeometry(.18, 24); gg.scale(1, .72, 1); return gg; }), riceMat()); rc.rotation.x = -Math.PI / 2; rc.position.y = .12; g.add(rc);
    const roe = once('roeM', () => PHYS({ color: 0xff5a10, roughness: .05, transmission: 0, clearcoat: 1, emissive: 0x7a1800, emissiveIntensity: .5 })), rg = once('roeG', () => new TH.SphereGeometry(.045, 10, 8));
    for (let q = 0; q < 16; q++) { const b = new TH.Mesh(rg, roe); const a = q * 2.4, r = Math.sqrt(q / 16) * .14; b.position.set(Math.cos(a) * r, .17 + (1 - r / .14) * .03, Math.sin(a) * r * .7); g.add(b); }
    const cu = new TH.Mesh(once('cuG', () => new TH.CylinderGeometry(.045, .045, .02, 12)), once('cuM', () => new TH.MeshStandardMaterial({ color: 0x5ac85a }))); cu.position.set(-.1, .23, .05); cu.rotation.z = .5; g.add(cu); }
  return g; };
// plato de porcelana torneado (con pie) y orilla del color del sushi
V.plate = (col) => { const TH = T(), g = new TH.Group();
  const geo = once('plG', () => lathe(smooth([[0, .0], [.26, 0], [.27, .02], [.3, .025], [.44, .05], [.48, .075], [.46, .08], [.42, .065], [.3, .05], [0, .05]], 2), 40));
  const m = new TH.Mesh(geo, once('plM', () => PHYS({ color: 0xfbfaf6, roughness: .2, clearcoat: 1, clearcoatRoughness: .1 }))); m.receiveShadow = true; m.castShadow = true; g.add(m);
  const rim = new TH.Mesh(once('plRim', () => new TH.TorusGeometry(.455, .018, 6, 40)), once('plRimM' + col, () => PHYS({ color: col, roughness: .25, clearcoat: 1 }))); rim.rotation.x = Math.PI / 2; rim.position.y = .072; g.add(rim);
  const band = new TH.Mesh(once('plBand', () => new TH.RingGeometry(.33, .37, 40)), once('plBandM' + col, () => new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .75 }))); band.rotation.x = -Math.PI / 2; band.position.y = .056; g.add(band);
  return g; };
V.hinokiMat = () => once('hinoki', () => new (T().MeshStandardMaterial)({ map: woodTex('#e6c690', '#a8804a'), roughness: .55 }));
V.darkWoodMat = () => once('cntS', () => new (T().MeshStandardMaterial)({ map: woodTex('#6a3a1e', '#2a1408'), roughness: .5 }));
V.lacqMat = (c) => once('lacq' + c, () => PHYS({ color: c, roughness: .2, clearcoat: 1 }));
// banda de kaiten: rieles de acero, cadena de placas que avanza (textura que corre) y barra de hinoki
V.conveyor = (len) => { const TH = T(), g = new TH.Group();
  const counter = new TH.Mesh(new TH.BoxGeometry(1.5, .8, len), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? once('hinoki', () => new TH.MeshStandardMaterial({ map: woodTex('#e6c690', '#a8804a'), roughness: .55 })) : once('cntS', () => new TH.MeshStandardMaterial({ map: woodTex('#6a3a1e', '#2a1408'), roughness: .5 }))));
  counter.position.y = .4; counter.receiveShadow = true; g.add(counter);
  const chainT = tex(128, 256, (c, w, h) => { c.fillStyle = '#c8102e'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { const gr = c.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, '#e8304a'); gr.addColorStop(.88, '#a00c22'); gr.addColorStop(1, '#2a0006'); c.fillStyle = gr; c.fillRect(0, y, w, 64); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(8, y + 4, w - 16, 4); c.fillStyle = '#e8b84a'; c.fillRect(w / 2 - 3, y + 26, 6, 10); } }, [1, len / 2]);
  const belt = new TH.Mesh(new TH.BoxGeometry(1.0, .06, len), PHYS({ map: chainT, roughness: .25, clearcoat: 1, clearcoatRoughness: .15 })); belt.position.y = .86; g.add(belt);
  const steel = once('steel', () => new TH.MeshStandardMaterial({ color: 0xdfe4ea, metalness: .9, roughness: .22 }));
  [-1, 1].forEach(s => { const r = new TH.Mesh(new TH.BoxGeometry(.08, .14, len), steel); r.position.set(s * .54, .9, 0); g.add(r); const lip = new TH.Mesh(new TH.BoxGeometry(.16, .025, len), steel); lip.position.set(s * .58, .975, 0); g.add(lip); });
  g.userData.tick = (dz) => { chainT.offset.y -= dz / 2; }; g.userData.dispose = () => { chainT.dispose(); belt.material.dispose(); }; return g; };

// ---------- Trompo koma torneado, con anillos pintados, aro de hierro y punta de acero ----------
const komaTex = (col, k) => tex(64, 512, (g, w, h) => { const bands = k ? [col, '#fbf3e0', '#1d1a16', col, '#e8b84a', '#fbf3e0', col, '#1d1a16'] : [col, '#e8b84a', '#fbf3e0', col, '#1d1a16', '#fbf3e0', col, '#e8b84a']; const bh = h / bands.length;
  bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * bh, w, bh + 1); }); for (let i = 1; i < bands.length; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * bh - 1, w, 2); }
  noise(g, w, h, 900, .1, ['#fff', '#000']); });
V.koma = (col, k = 0) => { const TH = T(), g = new TH.Group(); col = hex(col);
  // perfil (x = radio, y = altura): punta abajo, panza ancha, hombro, cuello y botón arriba
  const prof = smooth([[0, 0], [.04, .02], [.06, .06], [.2, .16], [.36, .27], [.44, .34], [.45, .38], [.43, .42], [.34, .48], [.2, .52], [.09, .55], [.08, .62], [.1, .68], [.08, .74], [0, .76]], 3);
  const body = new TH.Mesh(once('komaG', () => lathe(prof, 48)), PHYS({ map: komaTex(col, k), roughness: .32, clearcoat: 1, clearcoatRoughness: .12 })); body.castShadow = true; g.add(body);
  const ring = new TH.Mesh(once('komaR', () => new TH.TorusGeometry(.45, .035, 10, 48)), once('iron', () => new TH.MeshStandardMaterial({ color: 0x55585e, metalness: .95, roughness: .3 }))); ring.rotation.x = Math.PI / 2; ring.position.y = .36; g.add(ring);
  const tip = new TH.Mesh(once('komaTip', () => new TH.ConeGeometry(.035, .06, 10)), once('steel', () => new TH.MeshStandardMaterial({ color: 0xdfe4ea, metalness: .9, roughness: .22 }))); tip.rotation.x = Math.PI; tip.position.y = .01; g.add(tip);
  // estela de giro: disco con barrido que se ve según la velocidad
  const blur = new TH.Mesh(once('komaBlurG', () => new TH.RingGeometry(.12, .5, 48)), new TH.MeshBasicMaterial({ map: once('blurT' + col, () => tex(256, 256, (c, w) => { const cx = w / 2; for (let a = 0; a < 6.28; a += .02) { c.strokeStyle = `rgba(255,255,255,${(Math.sin(a * 3) * .5 + .5) * .5})`; c.beginPath(); c.arc(cx, cx, cx * .9, a, a + .03); c.lineWidth = cx * .5; c.stroke(); } })), color: col, transparent: true, opacity: .0, depthWrite: false, blending: TH.AdditiveBlending, side: 2 }));
  blur.rotation.x = -Math.PI / 2; blur.position.y = .385; g.add(blur);
  const halo = new TH.Mesh(once('komaHalo', () => new TH.RingGeometry(.5, .78, 48)), new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending, side: 2 })); halo.rotation.x = -Math.PI / 2; halo.position.y = .03; g.add(halo);
  g.userData.fx = (spin, t) => { blur.material.opacity = Math.max(0, Math.min(.55, spin * .6)); blur.rotation.z = -t * 40; halo.material.opacity = Math.max(0, Math.min(.35, spin * .4)) * (.7 + Math.sin(t * 20) * .3); halo.scale.setScalar(1 + Math.sin(t * 7) * .05); };
  g.userData.dispose = () => { body.material.map.dispose(); body.material.dispose(); blur.material.dispose(); halo.material.dispose(); }; return g; };
// tina bai: duelas de madera con aros de cobre y lona tensa (goza) con aro rojo
V.komaDish = (R) => { const TH = T(), g = new TH.Group();
  const staves = tex(512, 64, (c, w, h) => { c.fillStyle = '#b07840'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 24) { const gr = c.createLinearGradient(x, 0, x + 24, 0); gr.addColorStop(0, '#7a4a22'); gr.addColorStop(.15, '#c08a50'); gr.addColorStop(.85, '#a87038'); gr.addColorStop(1, '#5a3418'); c.fillStyle = gr; c.fillRect(x, 0, 24, h); } noise(c, w, h, 1500, .15, ['#000', '#fff']); }, [3, 1]);
  const wall = new TH.Mesh(lathe([[R + .32, 0], [R + .38, .22], [R + .34, .5], [R + .14, .52], [R + .1, .48]], 72), new TH.MeshStandardMaterial({ map: staves, roughness: .6, side: 2 })); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  const cu = new TH.MeshStandardMaterial({ color: 0xc87a3a, metalness: .85, roughness: .3 }); [.1, .4].forEach(y => { const h = new TH.Mesh(new TH.TorusGeometry(R + .37, .03, 6, 72), cu); h.rotation.x = Math.PI / 2; h.position.y = y; g.add(h); });
  const cloth = tex(512, 512, (c, w) => { const cx = w / 2; c.fillStyle = '#efe2c0'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(150,120,70,.25)'; c.lineWidth = 2; for (let x = 0; x < w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, w); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); }
    const gr = c.createRadialGradient(cx, cx, 0, cx, cx, cx); gr.addColorStop(0, 'rgba(90,60,20,.22)'); gr.addColorStop(.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,40,10,.25)'); c.fillStyle = gr; c.fillRect(0, 0, w, w);
    c.strokeStyle = '#c8202a'; c.lineWidth = 12; c.beginPath(); c.arc(cx, cx, cx * .93, 0, 7); c.stroke(); c.strokeStyle = '#e8b84a'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cx, cx * .885, 0, 7); c.stroke();
    c.globalAlpha = .12; c.fillStyle = '#c8202a'; c.font = '900 200px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祭', cx, cx); c.globalAlpha = 1; });
  const top = new TH.Mesh(lathe(smooth([[R + .12, .5], [R, .5], [R * .5, .48], [0, .47]], 4), 72), new TH.MeshStandardMaterial({ map: cloth, roughness: .95, side: 2 }));
  // las uv del torno son (ángulo, radio): reproyectar a plano para la lona
  { const p = top.geometry.attributes.position, uv = top.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * (R + .12)), .5 - p.getZ(i) / (2 * (R + .12))); uv.needsUpdate = true; }
  top.receiveShadow = true; g.add(top);
  g.userData.dispose = () => { [wall, top].forEach(m => { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }); cu.dispose(); staves.dispose(); }; return g; };

// ---------- íconos SVG para botones y marcadores (sin emojis) ----------
V.svg = {
  plane: '<svg viewBox="0 0 48 48" width="44" height="44"><path d="M4 26 44 8 30 42 23 29Z" fill="#fff"/><path d="M44 8 23 29l-2 11 5-8" fill="#e6e0d4"/><path d="M4 26 44 8 23 29" fill="none" stroke="#0003" stroke-width="1.5"/></svg>',
  hashi: '<svg viewBox="0 0 48 48" width="44" height="44"><path d="M10 6 34 44" stroke="#7a3a1a" stroke-width="5" stroke-linecap="round"/><path d="M20 4 38 44" stroke="#a8582a" stroke-width="5" stroke-linecap="round"/><path d="M10 6l3 5M20 4l2.6 5.4" stroke="#e8b84a" stroke-width="5"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="15" height="15" style="vertical-align:-2px"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z" fill="#ffc928" stroke="#a8701a" stroke-width="1.2"/></svg>',
  koma: '<svg viewBox="0 0 24 24" width="15" height="15" style="vertical-align:-2px"><path d="M3 10c0-2 4-3.5 9-3.5S21 8 21 10l-9 12z" fill="#e0262e"/><path d="M3 10c0 2 4 3 9 3s9-1 9-3" fill="none" stroke="#ffc928" stroke-width="2"/><rect x="10.5" y="2" width="3" height="5" rx="1" fill="#333"/></svg>',
  geta: '<svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px"><rect x="2" y="8" width="20" height="6" rx="2" fill="#d9a85a" stroke="#7a4a22"/><rect x="4" y="14" width="3" height="4" fill="#7a4a22"/><rect x="17" y="14" width="3" height="4" fill="#7a4a22"/><circle cx="8" cy="7" r="2.4" fill="#ff8a3a"/><circle cx="13" cy="7" r="2.4" fill="#e0262e"/></svg>'
};

// barras de fuerza y botones con acabado de laca y oro (solo en estos duelos)
if (!document.getElementById('fzvsp-css')) { const s = document.createElement('style'); s.id = 'fzvsp-css'; s.textContent = `
.fz .fzv-bar{height:24px;border-radius:14px;background:linear-gradient(#1a0f0a,#3a2216);border:3px solid #e8b84a;box-shadow:0 0 0 3px var(--c),0 6px 14px #0006,inset 0 2px 6px #000a}
.fz .fzv-bar i{background:linear-gradient(180deg,#fff8 0,#fff0 45%),linear-gradient(90deg,#2fb4ff,#ffd23a 60%,#ff4a3a);border-radius:10px}
.fz .fzv-bar em{background:linear-gradient(#5ee89a,#1f9a58);border:2px solid #fff7d6;box-shadow:0 0 10px #5ee89a}
.fz .fzv-pad button svg{filter:drop-shadow(0 2px 0 #0005)}`; document.head.appendChild(s); }
G.FZ_VSP = V;
})();
