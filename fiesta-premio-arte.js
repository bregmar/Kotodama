// Kotodama: piezas 3D premium para los premios de la Fiesta (Farolito Río Abajo, Grulla Express, Tijeras de Bonsái, Pincel Maestro).
// Todo hecho en código (sin emojis): farolito tōrō nagashi, torii flotante, rocas con musgo, papel chiyogami que se dobla, grulla de origami,
// bonsái con tronco torcido, brotes y flores de cerezo 3D, tijeras de bonsái, escritorio de shodō e íconos SVG para letreros.
// Debe cargarse ANTES de fiesta-minis-premio.js. Expone G.FZ_PRA.
(function () {
const G = K.games = K.games || {}, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a);
const cTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
const std = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const mk = (geo, mat, x = 0, y = 0, z = 0, sh = true) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = sh; return m; };
// cosas que se liberan al terminar el minijuego
const bag = () => { const L = []; return { add: (...a) => { a.forEach(x => x && L.push(x)); return a[0]; }, free: () => { L.forEach(x => { try { x.dispose(); } catch (e) { } }); L.length = 0; } }; };

// ---------- geometrías propias (el three.js recortado no trae Lathe/Tube) ----------
const lathe = (pts, seg = 32) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
// tubo con grosor variable a lo largo de una curva (troncos, ramas, tallos)
const tube = (P, R, rs = 8) => { const TH = T(), pos = [], uv = [], idx = [], n = P.length, up = new TH.Vector3(0, 0, 1), t = new TH.Vector3(), a = new TH.Vector3(), b = new TH.Vector3();
  for (let i = 0; i < n; i++) { t.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(); a.crossVectors(t, Math.abs(t.z) > .9 ? new TH.Vector3(1, 0, 0) : up).normalize(); b.crossVectors(t, a).normalize(); const r = typeof R === 'function' ? R(i / (n - 1)) : R;
    for (let j = 0; j <= rs; j++) { const q = j / rs * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); pos.push(P[i].x + (a.x * c + b.x * s) * r, P[i].y + (a.y * c + b.y * s) * r, P[i].z + (a.z * c + b.z * s) * r); uv.push(j / rs, i / (n - 1) * 3); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < rs; j++) { const p = i * (rs + 1) + j, q = p + rs + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const curve = (pts, n = 16) => { const TH = T(), V = pts.map(p => new TH.Vector3(...p)), o = []; // Catmull-Rom
  for (let i = 0; i < V.length - 1; i++) { const p0 = V[Math.max(0, i - 1)], p1 = V[i], p2 = V[i + 1], p3 = V[Math.min(V.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push(new TH.Vector3().addScaledVector(p0, -.5 * t3 + t2 - .5 * t).addScaledVector(p1, 1.5 * t3 - 2.5 * t2 + 1).addScaledVector(p2, -1.5 * t3 + 2 * t2 + .5 * t).addScaledVector(p3, .5 * t3 - .5 * t2)); } }
  o.push(V[V.length - 1].clone()); return o; };
const tris = (P, uvf) => { const TH = T(), g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); if (uvf) { const u = []; for (let i = 0; i < P.length; i += 3) u.push(...uvf(P[i], P[i + 1], P[i + 2])); g.setAttribute('uv', new TH.Float32BufferAttribute(u, 2)); } g.computeVertexNormals(); return g; };
// une geometrías no indexadas (o indexadas) con sus transformaciones en una sola malla (menos llamadas de dibujo)
const merge = (list) => { const TH = T(), pos = [], nor = [], col = [], uv = [], v = new TH.Vector3(), nm = new TH.Vector3();
  list.forEach(({ geo, m, c }) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n3 = new TH.Matrix4().copy(m); const nmat = new TH.Matrix4().copy(m).invert().transpose();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(n3); pos.push(v.x, v.y, v.z); nm.fromBufferAttribute(N, i).applyMatrix4(nmat).normalize(); nor.push(nm.x, nm.y, nm.z); uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); const cc = typeof c === 'function' ? c(v, i) : c; col.push(cc.r, cc.g, cc.b); }
    if (g !== geo) g.dispose(); });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); return g; };
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { const o = new (T().Object3D)(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); return o.matrix; };
const noisy = (geo, amt, seed = 1) => { const P = geo.attributes.position, v = new (T().Vector3)(); const h = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 1 + (h(Math.round(v.x * 50), Math.round(v.y * 50), Math.round(v.z * 50)) - .5) * amt; P.setXYZ(i, v.x * k, v.y * k, v.z * k); } geo.computeVertexNormals(); return geo; };

// ---------- íconos SVG para letreros y botones (sin emojis) ----------
const SV = (vb, body, cls = 'fzpa-i') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const ICO = {
  torii: SV('0 0 20 18', '<path d="M1 3.2Q10 1 19 3.2L18.6 5Q10 3.4 1.4 5Z" fill="#1d1410"/><rect x="2.4" y="4.6" width="15.2" height="1.6" fill="#d0302a"/><rect x="3" y="8" width="14" height="1.5" fill="#d0302a"/><rect x="4.4" y="5.8" width="2" height="11.4" fill="#d0302a"/><rect x="13.6" y="5.8" width="2" height="11.4" fill="#d0302a"/><rect x="9.2" y="5.6" width="1.6" height="2.6" fill="#e9c25a"/><rect x="4" y="15.8" width="2.8" height="1.6" fill="#1d1410"/><rect x="13.2" y="15.8" width="2.8" height="1.6" fill="#1d1410"/>'),
  splash: SV('0 0 18 18', '<path d="M9 2C6 7 4.4 9.6 4.4 11.6a4.6 4.6 0 0 0 9.2 0C13.6 9.6 12 7 9 2Z" fill="#7cc4ff" stroke="#1d4f86" stroke-width="1.2"/><path d="M7 12.2a2 2 0 0 0 2 2" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>'),
  crane: SV('0 0 24 18', '<path d="M2 4 9 10 12 2 14 10 22 6 15 12 11 16 8 12Z" fill="#ff7a96" stroke="#7a1a32" stroke-width="1" stroke-linejoin="round"/><path d="M12 2 11 16M9 10l6 2" stroke="#7a1a32" stroke-width=".7" fill="none"/><path d="M2 4 1 5.6" stroke="#7a1a32" stroke-width="1.2"/>'),
  scissors: SV('0 0 20 20', '<circle cx="5" cy="15" r="3.2" fill="none" stroke="#2a2a2e" stroke-width="2"/><circle cx="15" cy="15" r="3.2" fill="none" stroke="#2a2a2e" stroke-width="2"/><path d="M6.8 12.4 13 2.4l1 .5-5.4 10.6M13.2 12.4 7 2.4l-1 .5 5.4 10.6" fill="#b9bfc8" stroke="#2a2a2e" stroke-width="1"/><circle cx="10" cy="8.6" r="1" fill="#e9c25a"/>'),
  blossom: SV('0 0 20 20', [0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a} 10 10)" d="M10 10C7 7 7 3.2 8.8 2l1.2 1.4L11.2 2C13 3.2 13 7 10 10Z" fill="#ffc2d4" stroke="#d2557e" stroke-width=".8"/>`).join('') + '<circle cx="10" cy="10" r="1.8" fill="#ffd45a"/>'),
  brush: SV('0 0 20 20', '<path d="M14.5 1.5 18.5 5.5 9 13 7 11Z" fill="#8a5a2b" stroke="#3a2412" stroke-width="1"/><path d="M15 2.4l2.6 2.6" stroke="#e9c25a" stroke-width="1"/><path d="M7 11 9 13C8 16.8 5 18.6 1.5 18.5 2 15 3.4 12 7 11Z" fill="#1a1a1a"/>'),
  star: (on) => SV('0 0 20 20', `<path d="M10 1.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 15l-5.2 2.8 1-5.9L1.5 7.8l5.9-.8Z" fill="${on ? '#ffcf3a' : '#e8dcc4'}" stroke="${on ? '#8a5a00' : '#b8a888'}" stroke-width="1.2" stroke-linejoin="round"/>`, 'fzpa-star'),
  arrow: (d) => SV('0 0 40 40', `<g transform="rotate(${[180, 270, 0, 90][d]} 20 20)"><path d="M8 15h13V7.5L34 20 21 32.5V25H8Z" fill="url(#fzpaG)" stroke="#5a3a08" stroke-width="2" stroke-linejoin="round"/></g><defs><linearGradient id="fzpaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#f2c14a"/><stop offset="1" stop-color="#b9821c"/></linearGradient></defs>`, 'fzpa-arr'),
};
if (!document.getElementById('fzpa-css')) { const s = document.createElement('style'); s.id = 'fzpa-css'; s.textContent = `
.fzpa-i{display:inline-block;width:18px;height:16px;vertical-align:-3px;margin-right:2px}
.fzpa-star{display:inline-block;width:30px;height:30px;vertical-align:-6px;margin:0 1px;filter:drop-shadow(0 2px 0 #0003)}
.fzp-box.fzpa-lac{gap:14px!important}
.fzp-box.fzpa-lac button{width:84px;height:84px;min-width:0;border-radius:50%;border:3px solid #d8a945;background:radial-gradient(circle at 50% 30%,#4a1a14,#1a0806 70%);box-shadow:0 0 0 3px #2a0c08,0 6px 0 #0c0302,0 12px 20px #0006,inset 0 2px 0 #ffffff22;padding:0;display:grid;place-items:center;transition:transform .08s}
.fzp-box.fzpa-lac button .fzpa-arr{width:52px;height:52px;filter:drop-shadow(0 2px 1px #0008)}
.fzp-box.fzpa-lac button:active,.fzp-box.fzpa-lac button.hit{transform:translateY(4px) scale(.96);box-shadow:0 0 0 3px #2a0c08,0 2px 0 #0c0302,0 6px 12px #0006}
.fzp-box.fzpa-lac button.ok{background:radial-gradient(circle at 50% 30%,#ffe9a0,#d8a030 60%,#7a4a08);box-shadow:0 0 0 3px #2a0c08,0 0 26px #ffd45a,0 6px 0 #0c0302}
@media (max-width:440px){.fzp-box.fzpa-lac{gap:9px!important}.fzp-box.fzpa-lac button{width:70px;height:70px}.fzp-box.fzpa-lac button .fzpa-arr{width:44px;height:44px}}
.fzpa-show{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:6;pointer-events:none;width:112px;height:112px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#5a1e16,#1a0806 72%);border:4px solid #d8a945;box-shadow:0 0 0 4px #2a0c08,0 10px 24px #0007;animation:fzpaPop .22s cubic-bezier(.3,1.6,.5,1)}
.fzpa-show .fzpa-arr{width:72px;height:72px}
.fzpa-show.turn{width:auto;height:auto;border-radius:18px;padding:10px 22px;font:800 24px/1 'Baloo 2',system-ui;color:#ffe9a0;letter-spacing:.5px;text-shadow:0 2px 0 #000}
@keyframes fzpaPop{from{transform:translateX(-50%) scale(.6);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}
.fzpa-sheet{position:absolute;left:50%;top:50%;transform:translate(-50%,-40%);z-index:6;padding:14px;border-radius:6px;touch-action:none;background:linear-gradient(135deg,#3a2414,#5a3a20 40%,#2a1a0e);box-shadow:0 0 0 2px #d8a945,0 18px 40px #0007}
.fzpa-sheet .felt{padding:12px;border-radius:3px;background:#1d1f24;box-shadow:inset 0 0 18px #000}
.fzpa-sheet canvas{display:block;touch-action:none;box-shadow:0 3px 10px #0008}
.fzpa-sheet .bunchin{position:absolute;left:30px;right:30px;top:14px;height:16px;border-radius:3px;background:linear-gradient(#3a3a40,#16161a);box-shadow:0 3px 6px #0008;border-top:1px solid #666}
.fzpa-sheet .bunchin i{position:absolute;left:50%;top:3px;width:30px;height:10px;margin-left:-15px;border-radius:2px;background:linear-gradient(#ffe08a,#b8860b)}
.fzpa-cap{position:absolute;left:50%;transform:translateX(-50%);bottom:-58px;white-space:nowrap;padding:4px 18px;border-radius:14px;background:linear-gradient(#2a0e0a,#140605);border:2px solid #d8a945;box-shadow:0 4px 10px #0006;text-align:center;font:800 26px 'Baloo 2',system-ui;color:#fff7e6;text-shadow:0 2px 0 #3a1a0e,0 0 10px #000a}
.fzpa-cap span{color:#ffb0a0!important}.fzpa-cap b{color:#ffd45a}
.fzpa-brush{position:absolute;z-index:7;width:70px;height:110px;pointer-events:none;transform-origin:8px 104px;transition:opacity .2s;opacity:0}
`; document.head.appendChild(s); }

// ================= Farolito Río Abajo =================
const KAN = ['祈', '灯', '願', '和'];
const washiTex = (ch) => cTex(256, 256, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H * .62, 10, W / 2, H / 2, W * .75); gr.addColorStop(0, '#fff8d8'); gr.addColorStop(.6, '#ffd98a'); gr.addColorStop(1, '#f0a850'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalAlpha = .18; g.strokeStyle = '#a0602a'; for (let k = 0; k < 140; k++) { g.lineWidth = rnd(.4, 1.2); g.beginPath(); const x = rnd(0, W), y = rnd(0, H); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-14, 14), y + rnd(-14, 14), x + rnd(-26, 26), y + rnd(-26, 26)); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#7a1a10'; g.font = `700 ${W * .5}px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, W / 2, H * .53);
  g.fillStyle = '#c8202a'; g.beginPath(); g.arc(W * .78, H * .8, 12, 0, 7); g.fill(); });
const lantern = (B) => { const TH = T(), g = new TH.Group(), wood = B.add(std(0x6a3f1e, { roughness: .55 })), dark = B.add(std(0x2a160a, { roughness: .5 })), black = B.add(std(0x141010, { roughness: .35 }));
  // balsa de madera con tablas y borde
  const base = B.add(new TH.BoxGeometry(.78, .1, .78)); g.add(mk(base, wood, 0, .05, 0)); const plank = B.add(new TH.BoxGeometry(.8, .02, .14)); for (let k = -2; k <= 2; k++) g.add(mk(plank, dark, 0, .105, k * .16));
  const rim = B.add(new TH.BoxGeometry(.84, .06, .06)); [[0, .4, 0], [0, -.4, 0], [.4, 0, 1], [-.4, 0, 1]].forEach(([x, z, r]) => { const m = mk(rim, black, x, .13, z); m.rotation.y = r * Math.PI / 2; g.add(m); });
  // paredes de washi con kanji (brillan desde dentro)
  const pm = KAN.map(ch => B.add(new TH.MeshStandardMaterial({ map: B.add(washiTex(ch)), emissive: 0xffa040, emissiveMap: null, emissiveIntensity: .75, roughness: .9, side: 2 })));
  const wall = B.add(new TH.PlaneGeometry(.56, .6)); [[0, .28, 0], [Math.PI / 2, 0, .28], [Math.PI, -.28, 0], [-Math.PI / 2, 0, -.28]].forEach(([ry, z, x], k) => { const m = mk(wall, pm[k], x, .46, z, false); m.rotation.y = ry; g.add(m); });
  // marco de palitos
  const post = B.add(new TH.BoxGeometry(.045, .66, .045)), bar = B.add(new TH.BoxGeometry(.62, .04, .04)); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => g.add(mk(post, black, a * .29, .46, b * .29)));
  [.17, .76].forEach(y => [[0, .29, 0], [0, -.29, 0], [.29, 0, 1], [-.29, 0, 1]].forEach(([x, z, r]) => { const m = mk(bar, black, x, y, z); m.rotation.y = r * Math.PI / 2; g.add(m); }));
  // tapa: techo de papel abierto y asa
  const cap = B.add(new TH.ConeGeometry(.44, .12, 4, 1, true)); const cp = mk(cap, black, 0, .84, 0); cp.rotation.y = Math.PI / 4; g.add(cp);
  const hand = B.add(new TH.TorusGeometry(.08, .012, 6, 16, Math.PI)); g.add(mk(hand, wood, 0, .9, 0));
  // vela y flama
  g.add(mk(B.add(new TH.CylinderGeometry(.05, .05, .14, 10)), B.add(std(0xfff4e0)), 0, .19, 0));
  const flame = mk(B.add(new TH.SphereGeometry(.05, 10, 8)), B.add(new TH.MeshBasicMaterial({ color: 0xffe08a })), 0, .3, 0, false); flame.scale.set(.8, 1.7, .8); g.add(flame);
  const lt = new TH.PointLight(0xffb347, 2.2, 6); lt.position.y = .6; g.add(lt);
  const halo = new TH.Sprite(B.add(new TH.SpriteMaterial({ map: B.add(cTex(64, 64, (c, W) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,200,110,.85)'); r.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false, blending: 2 }))); halo.scale.set(1.35, 1.35, 1); halo.position.y = .45; halo.material.opacity = .7; g.add(halo);
  return { g, lt, tick: (t) => { flame.scale.y = 1.6 + Math.sin(t * 17) * .2; pm.forEach(m => m.emissiveIntensity = .7 + Math.sin(t * 9) * .08); halo.material.opacity = .6 + Math.sin(t * 7) * .08; } }; };
// torii flotante sobre una balsa: kasagi curvo, shimaki, nuki, gakuzuka y pilares lacados
const toriiGeo = (B) => { const TH = T(); if (B.tg) return B.tg; const kas = new TH.BoxGeometry(2.3, .13, .2, 24, 1, 1), P = kas.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), u = x / 1.15; P.setY(i, P.getY(i) + u * u * u * u * .2 + (P.getY(i) > 0 ? Math.abs(u) * .02 : 0)); } kas.computeVertexNormals();
  return (B.tg = { kas: B.add(kas), shi: B.add(new TH.BoxGeometry(2.05, .1, .16)), nuki: B.add(new TH.BoxGeometry(1.9, .09, .09)), pil: B.add(new TH.CylinderGeometry(.075, .09, 1.55, 14)), kam: B.add(new TH.CylinderGeometry(.11, .11, .12, 14)), gak: B.add(new TH.BoxGeometry(.18, .26, .05)), raft: B.add(new TH.BoxGeometry(1.9, .12, .5)), log: B.add(new TH.CylinderGeometry(.07, .07, 1.95, 8)),
    red: B.add(std(0xe0382a, { roughness: .32, emissive: 0x902010, emissiveIntensity: .55 })), blk: B.add(std(0x161010, { roughness: .3 })), gold: B.add(std(0xe9c25a, { metalness: .8, roughness: .25, emissive: 0x402800, emissiveIntensity: .5 })), wood: B.add(std(0x6a4a2a, { roughness: .8 })) }); };
const torii = (B, s = .55) => { const TH = T(), q = toriiGeo(B), g = new TH.Group();
  g.add(mk(q.raft, q.wood, 0, .06, 0)); [-1, 1].forEach(z => { const l = mk(q.log, q.wood, 0, .03, z * .22); l.rotation.z = Math.PI / 2; g.add(l); });
  [-.78, .78].forEach(x => { g.add(mk(q.pil, q.red, x, .9, 0)); g.add(mk(q.kam, q.blk, x, .18, 0)); });
  g.add(mk(q.nuki, q.red, 0, 1.28, 0)); g.add(mk(q.gak, q.gold, 0, 1.47, .02)); g.add(mk(q.shi, q.red, 0, 1.66, 0)); g.add(mk(q.kas, q.blk, 0, 1.78, 0));
  g.scale.setScalar(s * 1.9); return g; };
const rockGeo = (B) => B.rg || (B.rg = [0, 1, 2].map(k => { const g = noisy(new (T().IcosahedronGeometry)(.5, 2), .5, k * 7.1); const P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const y = P.getY(i), m = y > .12 ? 1 : 0; c.push(m ? .36 : .42, m ? .52 : .41, m ? .24 : .44); } g.setAttribute('color', new (T().Float32BufferAttribute)(c, 3)); return B.add(g); }));
const rock = (B) => { const TH = T(), g = new TH.Group(); B.rm = B.rm || B.add(std(0xffffff, { vertexColors: true, roughness: .85, flatShading: true })); B.foam = B.foam || B.add(new TH.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: .55, depthWrite: false }));
  const r = mk(rockGeo(B)[Math.floor(Math.random() * 3)], B.rm, 0, .12, 0); r.scale.set(1.05, .75, 1); r.rotation.y = rnd(0, 6); g.add(r); const r2 = mk(rockGeo(B)[Math.floor(Math.random() * 3)], B.rm, rnd(-.35, .35), .02, rnd(.1, .3)); r2.scale.setScalar(.45); g.add(r2);
  B.ring = B.ring || B.add(new TH.RingGeometry(.48, .66, 24)); const f = mk(B.ring, B.foam, 0, .045, 0, false); f.rotation.x = -Math.PI / 2; g.add(f); g.userData.foam = f; return g; };
// orillas de piedra (ishigaki) a lo largo del río
const banks = (B, sc, len = 300, z0 = -140, x = 4.05) => { const TH = T(), tex = B.add(cTex(256, 128, (g, W, H) => { g.fillStyle = '#4a4640'; g.fillRect(0, 0, W, H); let y = 0; while (y < H) { const h = rnd(18, 30); let xx = -rnd(0, 20); while (xx < W) { const w = rnd(26, 46), l = 70 + Math.random() * 50; g.fillStyle = `rgb(${l},${l - 4},${l - 10})`; g.beginPath(); g.roundRect ? g.roundRect(xx + 2, y + 2, w - 4, h - 4, 6) : g.rect(xx + 2, y + 2, w - 4, h - 4); g.fill(); g.fillStyle = 'rgba(80,130,60,.5)'; g.fillRect(xx + 4, y + 2, w * .5, 3); xx += w; } y += h; } }));
  tex.wrapS = tex.wrapT = 1000; tex.repeat.set(len / 3, 1); const m = B.add(std(0xffffff, { map: tex, roughness: .9 })), geo = B.add(new TH.BoxGeometry(.5, .9, len));
  [-1, 1].forEach(s => { const w = mk(geo, m, s * x, .05, z0); w.rotation.y = 0; sc.add(w); }); const cap = B.add(new TH.BoxGeometry(.7, .08, len)), cm = B.add(std(0x6a665e, { roughness: .8 })); [-1, 1].forEach(s => sc.add(mk(cap, cm, s * x, .5, z0))); };

// ================= Grulla Express: papel chiyogami, dobleces y grulla de origami =================
const CHIYO = [['#e8475f', '#ffd2d9', '#f2b632'], ['#2f7fc8', '#cfe8ff', '#f2b632'], ['#e9a62a', '#fff0c8', '#c8302a'], ['#3a9a5a', '#dcf5e0', '#f2b632'], ['#7a52c8', '#e9dcff', '#f2b632']];
const chiyoTex = (k) => cTex(512, 512, (g, W, H) => { const [a, b, c] = CHIYO[k % 5]; g.fillStyle = a; g.fillRect(0, 0, W, H); const R = 32;
  if (k % 2 === 0) { // seigaiha (olas)
    for (let y = -1; y < H / (R * .5) + 2; y++) for (let x = -1; x < W / R + 2; x++) { const cx = x * R * 2 + (y % 2 ? R : 0), cy = y * R * .55; for (let r = 4; r > 0; r--) { g.fillStyle = r % 2 ? b : a; g.beginPath(); g.arc(cx, cy + R, R * r / 4, Math.PI, 0); g.fill(); } } }
  else { g.strokeStyle = b; g.lineWidth = 3; for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 74) { [[0, 0, 37, 32], [37, 32, 74, 0], [0, 64, 37, 32], [37, 32, 74, 64], [37, 0, 37, 64], [0, 32, 74, 32]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(x + x1, y + y1); g.lineTo(x + x2, y + y2); g.stroke(); }); } } // asanoha
  g.fillStyle = c; for (let i = 0; i < 26; i++) { const x = rnd(0, W), y = rnd(0, H), s = rnd(6, 12); g.save(); g.translate(x, y); for (let p = 0; p < 5; p++) { g.rotate(Math.PI * .4); g.beginPath(); g.ellipse(0, -s * .6, s * .35, s * .6, 0, 0, 7); g.fill(); } g.restore(); }
  g.globalAlpha = .08; g.fillStyle = '#fff'; for (let i = 0; i < 2000; i++) g.fillRect(rnd(0, W), rnd(0, H), 1, rnd(1, 4)); g.globalAlpha = 1; });
const backTex = (B) => B.bt || (B.bt = B.add(cTex(128, 128, (g, W, H) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H); g.globalAlpha = .12; g.fillStyle = '#a08860'; for (let i = 0; i < 600; i++) g.fillRect(rnd(0, W), rnd(0, H), 1, rnd(1, 5)); })));
// hoja cuadrada con 4 esquinas que se doblan al centro (fold de «fortuna»), y luego todo se vuelve grulla
const paperFold = (B) => { const TH = T(), g = new TH.Group(), uvf = (x, z) => [x + .5, .5 - z]; const front = B.add(new TH.MeshStandardMaterial({ roughness: .75, side: 0 })), back = B.add(new TH.MeshStandardMaterial({ map: backTex(B), roughness: .85, side: 1 }));
  const geoOf = (P) => { const g2 = new TH.BufferGeometry(); g2.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); const u = []; for (let i = 0; i < P.length; i += 3) u.push(...uvf(P[i], P[i + 2])); g2.setAttribute('uv', new TH.Float32BufferAttribute(u, 2)); g2.computeVertexNormals(); return B.add(g2); };
  // centro (rombo) = 2 triángulos con normal hacia arriba
  const C = geoOf([-.5, 0, 0, 0, 0, .5, .5, 0, 0, -.5, 0, 0, .5, 0, 0, 0, 0, -.5].map((v, i) => i % 3 === 0 ? v : i % 3 === 1 ? 0 : v)); const fixW = (geo) => { geo.computeVertexNormals(); if (geo.attributes.normal.getY(0) < 0) { const P = geo.attributes.position; for (let i = 0; i < P.count; i += 3) { const x = P.getX(i + 1), y = P.getY(i + 1), z = P.getZ(i + 1); P.setXYZ(i + 1, P.getX(i + 2), P.getY(i + 2), P.getZ(i + 2)); P.setXYZ(i + 2, x, y, z); const U = geo.attributes.uv, ux = U.getX(i + 1), uy = U.getY(i + 1); U.setXY(i + 1, U.getX(i + 2), U.getY(i + 2)); U.setXY(i + 2, ux, uy); } geo.computeVertexNormals(); } return geo; };
  fixW(C); g.add(mk(C, front, 0, 0, 0, false), mk(C, back, 0, 0, 0, false));
  const corners = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], flaps = [];
  corners.forEach(([cx, cz], i) => { // bisagra = línea entre los puntos medios vecinos; la esquina sale hacia afuera
    const m1 = [cx, 0], m2 = [0, cz], hx = cx / 2, hz = cz / 2, yaw = Math.atan2(cx, cz); const piv = new TH.Group(); piv.position.set(hx, .001 * (i + 1), hz); piv.rotation.y = yaw; const hinge = new TH.Group(); piv.add(hinge); g.add(piv);
    const inv = new TH.Matrix4().makeRotationY(-yaw), toL = (x, z) => new TH.Vector3(x - hx, 0, z - hz).applyMatrix4(inv); const a = toL(m1[0], m1[1]), b = toL(m2[0], m2[1]), c = toL(cx, cz);
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute([a.x, 0, a.z, b.x, 0, b.z, c.x, 0, c.z], 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute([...uvf(m1[0], m1[1]), ...uvf(m2[0], m2[1]), ...uvf(cx, cz)], 2)); fixW(B.add(geo));
    hinge.add(mk(geo, front, 0, 0, 0, false), mk(geo, back, 0, 0, 0, false)); flaps.push({ hinge, cur: 0, to: 0 }); });
  // pliegues marcados (líneas finas)
  const crease = B.add(new TH.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .18 })), lg = new TH.BufferGeometry(); lg.setAttribute('position', new TH.Float32BufferAttribute([-.5, .002, -.5, .5, .002, .5, -.5, .002, .5, .5, .002, -.5, -.5, .002, 0, .5, .002, 0, 0, .002, -.5, 0, .002, .5], 3)); B.add(lg); const ln = new TH.Line(lg, crease); ln.type = 'LineSegments'; ln.isLineSegments = true; g.add(ln);
  return { g, setTex: (t) => { front.map = t; front.needsUpdate = true; }, reset: () => flaps.forEach(f => { f.cur = f.to = 0; f.hinge.rotation.x = 0; }), set: (f) => flaps.forEach((fl, i) => { fl.to = Math.max(0, Math.min(1, f * 4 - i)); }),
    tick: (dt) => flaps.forEach(fl => { fl.cur += (fl.to - fl.cur) * Math.min(1, dt * 9); const e = fl.cur; fl.hinge.rotation.x = -e * Math.PI * .985; fl.hinge.position.y = Math.sin(e * Math.PI) * .03; }) }; };
// grulla de origami con caras planas y pliegues (cabeza hacia −x); alas en userData.wings
const crane = (B, tex, s = 1) => { const TH = T(), g = new TH.Group(), m = B.add(new TH.MeshStandardMaterial({ map: tex, side: 2, flatShading: true, roughness: .7 })); const P = (a) => a.map(v => v * s); const mkT = (arr) => { const geo = tris(P(arr), (i, j, k) => [(i / s) * .9 + .5, (j / s) * .9 + .5]); return B.add(geo); };
  const F = [-.17, .02, 0], Bk = [.17, .02, 0], Tp = [0, .12, 0], L = [0, -.07, .07], R = [0, -.07, -.07];
  g.add(mk(mkT([...F, ...Tp, ...L, ...Tp, ...Bk, ...L, ...F, ...R, ...Tp, ...Tp, ...R, ...Bk, ...F, ...L, ...R, ...Bk, ...R, ...L]), m)); // cuerpo
  g.add(mk(mkT([...F, -.12, -.05, .022, -.47, .4, 0, ...F, -.47, .4, 0, -.12, -.05, -.022]), m)); // cuello
  g.add(mk(mkT([-.47, .4, 0, -.43, .34, .016, -.58, .29, 0, -.47, .4, 0, -.58, .29, 0, -.43, .34, -.016]), m)); // cabeza doblada
  g.add(mk(mkT([...Bk, .5, .38, 0, .12, -.05, .022, ...Bk, .12, -.05, -.022, .5, .38, 0]), m)); // cola
  const wings = [1, -1].map(sd => { const w = new TH.Group(); w.position.set(0, .1, 0); w.add(mk(mkT([-.15, 0, 0, .14, 0, 0, .02, .06, sd * .3, -.15, 0, 0, .02, .06, sd * .3, -.04, .12, sd * .64, .14, 0, 0, -.04, .12, sd * .64, .02, .06, sd * .3]), m)); g.add(w); return w; });
  g.userData.wings = wings; return g; };
// mesa baja de laca negra con canto rojo y maki-e dorado
const lacTable = (B, sc, w = 2.4, d = 1.3, x = 0, z = 0) => { const TH = T(), g = new TH.Group(), blk = B.add(std(0x120a08, { roughness: .18, metalness: .1 })), red = B.add(std(0x8a1410, { roughness: .25 })), gold = B.add(std(0xe0b048, { metalness: .85, roughness: .25 }));
  const mk2 = cTex(512, 256, (c, W, H) => { c.fillStyle = '#120a08'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8a945'; c.lineWidth = 3; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = '#d8a945'; for (let k = 0; k < 9; k++) { const cx = W * .72 + rnd(-90, 90), cy = H * .55 + rnd(-70, 70), r = rnd(8, 16); c.save(); c.translate(cx, cy); c.rotate(rnd(0, 6)); for (let p = 0; p < 5; p++) { c.rotate(Math.PI * .4); c.beginPath(); c.ellipse(0, -r * .7, r * .38, r * .62, 0, 0, 7); c.fill(); } c.restore(); }
    c.strokeStyle = '#d8a945'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * .5, H * .9); c.bezierCurveTo(W * .6, H * .6, W * .7, H * .5, W * .95, H * .3); c.stroke(); }); B.add(mk2);
  const topM = B.add(new TH.MeshStandardMaterial({ map: mk2, roughness: .16, metalness: .1 }));
  g.add(mk(B.add(new TH.BoxGeometry(w, .08, d)), [red, red, topM, blk, red, red], 0, .64, 0)); g.add(mk(B.add(new TH.BoxGeometry(w + .04, .025, d + .04)), gold, 0, .6, 0));
  const apr = B.add(new TH.BoxGeometry(w - .1, .1, .05)); [-1, 1].forEach(sz => g.add(mk(apr, blk, 0, .54, sz * (d / 2 - .06))));
  const leg = B.add(new TH.BoxGeometry(.11, .56, .11)), cap = B.add(new TH.BoxGeometry(.13, .04, .13)); [-1, 1].forEach(sx => [-1, 1].forEach(sz => { g.add(mk(leg, blk, sx * (w / 2 - .12), .3, sz * (d / 2 - .1))); g.add(mk(cap, gold, sx * (w / 2 - .12), .02, sz * (d / 2 - .1))); }));
  g.position.set(x, 0, z); sc.add(g); return g; };

// ================= Tijeras de Bonsái =================
const barkTex = (B) => B.bk || (B.bk = B.add(cTex(128, 256, (g, W, H) => { g.fillStyle = '#5a3c24'; g.fillRect(0, 0, W, H); for (let k = 0; k < 70; k++) { g.strokeStyle = Math.random() < .5 ? 'rgba(30,18,8,.55)' : 'rgba(150,110,70,.35)'; g.lineWidth = rnd(1, 4); g.beginPath(); let x = rnd(0, W); g.moveTo(x, 0); for (let y = 0; y < H; y += 16) { x += rnd(-5, 5); g.lineTo(x, y); } g.stroke(); } })));
const bonsai = (B, sc, PADS, base = [0, 1.04, -.3]) => { const TH = T(), g = new TH.Group(); sc.add(g); const bark = B.add(std(0xffffff, { map: barkTex(B), roughness: .9 }));
  // maceta ovalada esmaltada (lathe escalado) con labio, patas y sello
  const pot = B.add(lathe([[0, 0], [.74, 0], [.78, .03], [.8, .26], [.86, .3], [.86, .34], [.8, .35], [.76, .33], [.72, .27], [0, .27]], 40)), glaze = B.add(std(0x1e4f86, { roughness: .16, metalness: .12 }));
  const pm = mk(pot, glaze, base[0], base[1] - .37, base[2]); pm.scale.set(1.15, 1, .58); g.add(pm); const foot = B.add(new TH.BoxGeometry(.16, .07, .12)), dark = B.add(std(0x163a64, { roughness: .3 }));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(mk(foot, dark, base[0] + a * .62, base[1] - .4, base[2] + b * .3)));
  // tierra con musgo, piedritas
  const moss = B.add(cTex(256, 256, (c, W, H) => { c.fillStyle = '#4a3a22'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { const l = rnd(.5, 1); c.fillStyle = `rgba(${70 * l | 0},${140 * l | 0},${50 * l | 0},.8)`; c.beginPath(); c.arc(rnd(0, W), rnd(0, H), rnd(1, 4), 0, 7); c.fill(); } }));
  const so = mk(B.add(new TH.CircleGeometry(.79, 40)), B.add(std(0xffffff, { map: moss, roughness: 1 })), base[0], base[1] - .095, base[2]); so.rotation.x = -Math.PI / 2; so.scale.set(1.15, .58, 1); g.add(so);
  const peb = B.add(new TH.IcosahedronGeometry(.05, 0)), pebM = B.add(std(0x9a948a, { flatShading: true })); for (let k = 0; k < 7; k++) { const a = rnd(0, 6), r = rnd(.25, .65); g.add(mk(peb, pebM, base[0] + Math.cos(a) * r * 1.1, base[1] - .09, base[2] + Math.sin(a) * r * .5)); }
  // nebari (raíces) y tronco torcido (moyogi)
  const trunkPts = curve([[base[0] + .05, base[1] - .08, base[2]], [base[0] - .12, base[1] + .3, base[2] + .05], [base[0] + .2, base[1] + .7, base[2] - .02], [base[0] + .02, base[1] + 1.05, base[2] + .04], [base[0] - .02, base[1] + 1.4, base[2]]], 10);
  g.add(mk(B.add(tube(trunkPts, u => .17 * (1 - u * .72) + (u < .06 ? (.06 - u) * 2.2 : 0), 12)), bark));
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .3, r = curve([[base[0], base[1] + .02, base[2]], [base[0] + Math.cos(a) * .25, base[1] - .03, base[2] + Math.sin(a) * .14], [base[0] + Math.cos(a) * .42, base[1] - .06, base[2] + Math.sin(a) * .22]], 5); g.add(mk(B.add(tube(r, u => .07 * (1 - u * .85), 6)), bark)); }
  // ramas hacia cada almohadilla de follaje
  const near = (p) => { let best = trunkPts[0], bd = 1e9; trunkPts.forEach(q => { const d = Math.abs(q.y - (p[1] - .25)); if (d < bd) { bd = d; best = q; } }); return best; };
  PADS.forEach(p => { const s = near(p), m = [(s.x + p[0]) / 2, Math.max(s.y, p[1] - .1) + .04, (s.z + p[2]) / 2], br = curve([[s.x, s.y, s.z], m, [p[0], p[1] - .06, p[2]]], 6); g.add(mk(B.add(tube(br, u => .06 * (1 - u * .6), 6)), bark)); });
  // follaje: grupos de matas facetadas, claras arriba y oscuras abajo, todo en una malla
  const parts = [], ico = B.add(new TH.IcosahedronGeometry(.17, 1)), cTop = new TH.Color(0x6fae3e), cBot = new TH.Color(0x1d4a22), tmp = new TH.Color();
  PADS.forEach(([x, y, z], pi) => { for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + pi, rr = k === 0 ? 0 : rnd(.18, .34), sx = rnd(.9, 1.25); parts.push({ geo: noisy(ico.clone(), .45, pi * 13 + k), m: mat4(x + Math.cos(a) * rr * 1.25, y + rnd(-.03, .06) + (k === 0 ? .06 : 0), z + Math.sin(a) * rr * .8, rnd(0, 3), rnd(0, 3), 0, sx, rnd(.45, .6), sx * .9), c: (v) => { const t = Math.max(0, Math.min(1, (v.y - y + .1) / .22)); return tmp.copy(cBot).lerp(cTop, t).offsetHSL(rnd(-.01, .01), 0, rnd(-.04, .04)).clone(); } }); } });
  const fol = merge(parts); parts.forEach(p => p.geo.dispose()); B.add(fol); g.add(mk(fol, B.add(std(0xffffff, { vertexColors: true, roughness: .85, flatShading: true })))); return g; };
// brote nuevo: tallito rojizo y hojitas tiernas (geometrías compartidas)
const leafGeo = () => { const P = [], n = 6; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, w = (t) => Math.sin(t * Math.PI) * .07, y = (t) => t * .24, f = (t) => t * t * .05; P.push(0, y(a), f(a), w(b), y(b), f(b) + .012, 0, y(b), f(b), 0, y(a), f(a), 0, y(b), f(b), -w(b), y(b), f(b) + .012, 0, y(a), f(a), w(a), y(a), f(a) + .012, w(b), y(b), f(b) + .012, 0, y(a), f(a), -w(b), y(b), f(b) + .012, -w(a), y(a), f(a) + .012); } return tris(P); };
const sproutKit = (B) => B.sp || (B.sp = { stem: B.add(tube(curve([[0, 0, 0], [.03, .2, .02], [-.02, .42, 0], [.02, .58, .02]], 5), u => .028 * (1 - u * .6), 6)), leaf: B.add(leafGeo()), sm: B.add(std(0x8ab83a, { roughness: .6, emissive: 0x1a3a00, emissiveIntensity: .4 })), lm: B.add(std(0xa8e35a, { roughness: .55, side: 2, emissive: 0x2a5a00, emissiveIntensity: .45 })), tip: B.add(std(0xc85a3a, { roughness: .5 })) });
const sprout = (B) => { const TH = T(), k = sproutKit(B), g0 = new TH.Group(), g = new TH.Group(); g.scale.setScalar(1.45); g0.add(g); g.add(mk(k.stem, k.sm)); [[.18, -.6, 0], [.32, .7, 2.1], [.46, -.5, 4.2], [.56, .3, 1]].forEach(([y, rz, ry], i) => { const l = mk(k.leaf, k.lm, 0, y, 0); l.rotation.set(.3, ry, rz); l.scale.setScalar(i === 3 ? .7 : 1); g.add(l); });
  const bud = mk(B.sp.bud || (B.sp.bud = B.add(new TH.ConeGeometry(.03, .09, 6))), k.tip, .02, .62, .02); g.add(bud); return g0; };
// flor de cerezo 3D: 5 pétalos con muesca, cóncavos, con degradado y estambres
const blossomKit = (B) => B.bl || (B.bl = (() => { const TH = T(), O = [[0, .03], [.07, .08], [.1, .17], [.05, .21], [0, .18], [-.05, .21], [-.1, .17], [-.07, .08]], P = [], C = [], c0 = new TH.Color(0xe0507e), c1 = new TH.Color(0xffe0ea);
  const z = (x, y) => (x * x + y * y) * .9; for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], m = [0, .12]; [m, a, b].forEach(([x, y]) => { P.push(x, y, z(x, y)); const t = Math.min(1, y / .16); const c = c0.clone().lerp(c1, t); C.push(c.r, c.g, c.b); }); }
  const pg = tris(P); pg.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); const st = new TH.CylinderGeometry(.004, .004, .07, 4), ant = new TH.SphereGeometry(.012, 6, 4);
  return { pg: B.add(pg), pm: B.add(std(0xffffff, { vertexColors: true, side: 2, roughness: .55, emissive: 0x401020, emissiveIntensity: .25 })), st: B.add(st), ant: B.add(ant), sm: B.add(std(0xfff0d0)), am: B.add(std(0xf2b632, { emissive: 0x6a4000, emissiveIntensity: .5 })), cm: B.add(std(0xc8305a)) }; })());
const blossom = (B) => { const TH = T(), k = blossomKit(B), g = new TH.Group(), f = new TH.Group(); g.add(f);
  for (let i = 0; i < 5; i++) { const p = mk(k.pg, k.pm, 0, 0, 0, false); p.rotation.z = i / 5 * Math.PI * 2; p.rotation.x = 0; f.add(p); }
  f.add(mk(B.bl.c || (B.bl.c = B.add(new TH.CircleGeometry(.04, 10))), k.cm, 0, 0, .01, false));
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, s = mk(k.st, k.sm, Math.cos(a) * .02, Math.sin(a) * .02, .04, false); s.rotation.x = Math.PI / 2; s.rotation.z = a; g.add(s); g.add(mk(k.ant, k.am, Math.cos(a) * .035, Math.sin(a) * .035, .075, false)); }
  g.scale.setScalar(.72); return g; };
// tijeras de bonsái (hierro negro, grandes asas redondas): open(0..1)
const scissors = (B) => { const TH = T(), g = new TH.Group(), iron = B.add(std(0x2a2c30, { metalness: .7, roughness: .3 })), edge = B.add(std(0xd8dde4, { metalness: .9, roughness: .15 })), ring = B.add(new TH.TorusGeometry(.11, .025, 8, 20)), shank = B.add(new TH.BoxGeometry(.035, .32, .025));
  const bl = B.add(tris([0, 0, 0, .05, .02, 0, 0, .36, 0, 0, 0, .001, 0, .36, .001, .05, .02, .001])); const halves = [1, -1].map(s => { const h = new TH.Group(); const r = mk(ring, iron, s * .1, -.4, 0); r.scale.y = .8; h.add(r); const sk = mk(shank, iron, s * .05, -.18, 0); sk.rotation.z = s * .28; h.add(sk); const b = mk(bl, edge, 0, 0, 0); b.scale.x = -s; h.add(b); g.add(h); return h; });
  { const pin = mk(B.add(new TH.CylinderGeometry(.03, .03, .05, 12)), B.add(std(0xe9c25a, { metalness: .8, roughness: .3 })), 0, 0, .02); pin.rotation.x = Math.PI / 2; g.add(pin); }
  return { g, open: (o) => { halves[0].rotation.z = -o * .35; halves[1].rotation.z = o * .35; } }; };

// ================= Pincel Maestro =================
const washiCanvasBg = (g, S) => { g.fillStyle = '#fbf6e9'; g.fillRect(0, 0, S, S); const r = g.createRadialGradient(S / 2, S / 2, S * .2, S / 2, S / 2, S * .75); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(190,160,110,.22)'); g.fillStyle = r; g.fillRect(0, 0, S, S);
  g.globalAlpha = .16; g.strokeStyle = '#a08868'; for (let k = 0; k < 260; k++) { g.lineWidth = rnd(.3, 1); g.beginPath(); const x = rnd(0, S), y = rnd(0, S); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-10, 10), y + rnd(-10, 10), x + rnd(-22, 22), y + rnd(-22, 22)); g.stroke(); } g.globalAlpha = 1; };
// trazo de pincel: más grueso al apoyar, se adelgaza al final, tinta con orilla corrida
const brushStroke = (g, pl, S, w, col, gold) => { if (!pl || pl.length < 1) return; const n = pl.length;
  const pass = (wm, alpha, c) => { g.fillStyle = c; g.globalAlpha = alpha; for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), ww = w * wm * (i < 3 ? .85 + i * .08 : 1) * (t > .75 ? 1 - (t - .75) * 2.4 : 1); const [x, y] = pl[i]; g.beginPath(); g.arc(x * S, y * S, Math.max(1, ww / 2), 0, 7); g.fill();
      if (i) { const [x0, y0] = pl[i - 1], d = Math.hypot(x - x0, y - y0) * S, st = Math.ceil(d / (ww * .25 + 1)); for (let k = 1; k < st; k++) { const u = k / st; g.beginPath(); g.arc((x0 + (x - x0) * u) * S, (y0 + (y - y0) * u) * S, Math.max(1, ww / 2), 0, 7); g.fill(); } } } g.globalAlpha = 1; };
  pass(1.18, .12, gold ? '#8a6a10' : '#3a3a40'); pass(1, 1, col); if (gold) { pass(.45, .5, '#ffe9a0'); } else pass(.35, .25, '#000'); };
const brushSVG = '<svg viewBox="0 0 70 110"><defs><linearGradient id="fzpaBW" x1="0" x2="1"><stop offset="0" stop-color="#6a4020"/><stop offset=".5" stop-color="#c8904a"/><stop offset="1" stop-color="#5a3418"/></linearGradient></defs><g transform="rotate(28 8 104)"><rect x="2" y="2" width="12" height="70" rx="4" fill="url(#fzpaBW)" stroke="#2a1408" stroke-width="1.2"/><rect x="1" y="58" width="14" height="10" rx="2" fill="#c8202a"/><rect x="1" y="66" width="14" height="4" fill="#e9c25a"/><path d="M1.5 70h13c1 14-2 26-6.5 34-4.5-8-7.5-20-6.5-34z" fill="#1a1a1a"/><path d="M4 72c0 10 2 20 4 28" stroke="#555" stroke-width="1" fill="none"/></g></svg>';
// escritorio de shodō: mesa baja, fieltro, suzuri con tinta, barra de sumi, pinceles en su soporte, bunchin
const shodoDesk = (B, sc, x = 0, z = .3) => { const TH = T(), g = new TH.Group(); lacTable(B, g, 2.6, 1.3, 0, 0); const felt = mk(B.add(new TH.BoxGeometry(1.5, .01, .95)), B.add(std(0x1d1f24, { roughness: 1 })), -.3, .69, 0); g.add(felt);
  const ws = cTex(256, 256, (c, W) => { washiCanvasBg(c, W); c.fillStyle = '#111'; c.font = `700 ${W * .45}px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('永', W / 2, W / 2); }); B.add(ws);
  const sheet = mk(B.add(new TH.PlaneGeometry(.75, .95)), B.add(std(0xffffff, { map: ws, roughness: .95 })), -.3, .697, 0, false); sheet.rotation.x = -Math.PI / 2; g.add(sheet);
  const bun = B.add(new TH.BoxGeometry(.8, .04, .06)); g.add(mk(bun, B.add(std(0x222226, { metalness: .5, roughness: .3 })), -.3, .72, -.46));
  // suzuri (piedra de tinta) con pozo de tinta brillante
  const stone = B.add(std(0x1e1e22, { roughness: .4 })), su = new TH.Group(); su.add(mk(B.add(new TH.BoxGeometry(.32, .06, .5)), stone, 0, 0, 0)); su.add(mk(B.add(new TH.BoxGeometry(.26, .02, .2)), B.add(std(0x050507, { roughness: .05, metalness: .3 })), 0, .025, -.13));
  const inkStick = mk(B.add(new TH.BoxGeometry(.06, .22, .03)), B.add(std(0x0c0c0e, { roughness: .5 })), .06, .13, .1); inkStick.rotation.z = .5; su.add(inkStick); { const gb = mk(B.add(new TH.BoxGeometry(.062, .03, .032)), B.add(std(0xe9c25a, { metalness: .8, roughness: .3 })), .06, .13, .1); gb.rotation.z = .5; gb.translateY(.1); su.add(gb); }
  su.position.set(.65, .72, -.15); g.add(su);
  // soporte de pinceles
  const rest = mk(B.add(new TH.BoxGeometry(.5, .05, .08)), B.add(std(0x6a3f1e, { roughness: .5 })), .62, .72, .33); g.add(rest); const wood = B.add(std(0xb88848, { roughness: .45 })), hair = B.add(std(0x111111, { roughness: .8 })), hdl = B.add(new TH.CylinderGeometry(.018, .02, .5, 10)), tip = B.add(new TH.ConeGeometry(.026, .12, 10));
  [-.12, 0, .12].forEach((dx, i) => { const b = new TH.Group(); b.add(mk(hdl, wood, 0, 0, 0)); { const tp = mk(tip, hair, 0, -.31, 0); tp.rotation.x = Math.PI; b.add(tp); } b.rotation.x = Math.PI / 2; b.rotation.z = Math.PI / 2; b.position.set(.62 + dx, .77 + i * .0, .33); b.rotation.y = 0; b.scale.setScalar(1 - i * .15); g.add(b); });
  g.position.set(x, 0, z); sc.add(g); return g; };

G.FZ_PRA = { lathe, tube, curve, merge, bag, ICO, lantern, torii, rock, banks, chiyoTex, paperFold, crane, lacTable, bonsai, sprout, blossom, scissors, washiCanvasBg, brushStroke, brushSVG, shodoDesk };
})();
