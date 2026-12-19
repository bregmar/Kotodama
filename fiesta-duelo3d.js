// fiesta-duelo3d.js — piezas 3D premium de los duelos Tsunahiki, Karuta y Daruma Otoshi (fiesta-minis3.js)
// G.FZ_D3.rope(len) cuerda de paja torcida con bandera kōhaku · G.FZ_D3.chalk(x, w, d) línea de cal
// G.FZ_D3.tatami(w, d) · G.FZ_D3.card(glifo, kana) carta karuta con grosor · G.FZ_D3.otoshi(i) pieza de madera laqueada
// G.FZ_D3.mallet() mazo kozuchi · G.FZ_D3.head(s) cabeza daruma. Geometrías y texturas compartidas (no se liberan: son pocas y pequeñas).
(() => {
const G = K.games = K.games || {}, T = () => window.THREE, PI = Math.PI;
const R = {}; // caché compartido
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
const rnd = (a, b) => a + Math.random() * (b - a);
const std = (o) => new (T().MeshStandardMaterial)(Object.assign({ roughness: .6 }, o));
const shadow = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

// tubo propio (el three recortado no trae TubeGeometry): pts = Vector3[], r = radio (número o función de t)
const tube = (pts, r, rad = 8, uvL = 1) => { const TH = T(), n = pts.length, pos = [], uv = [], nor = [], idx = [], up = new TH.Vector3(0, 1, 0), t = new TH.Vector3(), a = new TH.Vector3(), b = new TH.Vector3();
  for (let i = 0; i < n; i++) { const p = pts[i]; t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); a.crossVectors(t, up); if (a.lengthSq() < 1e-6) a.set(0, 0, 1); a.normalize(); b.crossVectors(a, t).normalize(); const rr = typeof r === 'function' ? r(i / (n - 1)) : r;
    for (let j = 0; j <= rad; j++) { const q = j / rad * PI * 2, cx = Math.cos(q), sy = Math.sin(q); const nx = a.x * cx + b.x * sy, ny = a.y * cx + b.y * sy, nz = a.z * cx + b.z * sy; pos.push(p.x + nx * rr, p.y + ny * rr, p.z + nz * rr); nor.push(nx, ny, nz); uv.push(i / (n - 1) * uvL, j / rad); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < rad; j++) { const A = i * (rad + 1) + j, B = A + rad + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); return g; };

// ---------- paja (wara) ----------
const strawTex = () => R.straw || (R.straw = tex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8823e'); gr.addColorStop(.5, '#e6c779'); gr.addColorStop(1, '#9a7434'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 260; k++) { const y = rnd(0, h), x = rnd(-20, w); g.strokeStyle = Math.random() < .5 ? `rgba(255,236,170,${rnd(.25, .6)})` : `rgba(110,78,30,${rnd(.2, .5)})`; g.lineWidth = rnd(.6, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(20, 60), y + rnd(-3, 3)); g.stroke(); } }, [1, 1]));
const strawMat = () => R.strawM || (R.strawM = std({ map: strawTex(), roughness: .85, color: 0xffffff }));

// cuerda de 3 cabos torcidos, con remates deshilachados y bandera roja/blanca al centro
G.FZ_D3 = {};
G.FZ_D3.rope = (len = 8) => { const TH = T(), g = new TH.Group(), half = len / 2, N = 260;
  if (!R.ropeG || R.ropeL !== len) { R.ropeL = len; R.ropeG = [0, 1, 2].map(s => { const pts = []; for (let i = 0; i < N; i++) { const x = -half + len * i / (N - 1), q = x * 7.5 + s * PI * 2 / 3; pts.push(new TH.Vector3(x, Math.cos(q) * .05, Math.sin(q) * .05)); } return tube(pts, (t) => .062 * (t < .02 || t > .98 ? .8 : 1), 8, len * 3); });
    R.coreG = new TH.CylinderGeometry(.07, .07, len, 10); }
  R.ropeG.forEach(geo => g.add(shadow(new TH.Mesh(geo, strawMat()))));
  const core = new TH.Mesh(R.coreG, std({ color: 0x8a6a30, roughness: .9 })); core.rotation.z = PI / 2; g.add(core);
  // remates: atado rojo + mechón de paja
  [-1, 1].forEach(sd => { const bind = shadow(new TH.Mesh(new TH.CylinderGeometry(.13, .13, .16, 14), std({ color: 0xb8141e, roughness: .5 }))); bind.rotation.z = PI / 2; bind.position.x = sd * (half - .25); g.add(bind);
    const bind2 = bind.clone(); bind2.scale.set(1, .5, 1); bind2.position.x = sd * (half - .5); g.add(bind2);
    for (let k = 0; k < 9; k++) { const f = new TH.Mesh(new TH.ConeGeometry(.03, .38, 4), strawMat()); f.rotation.z = sd * -PI / 2 + rnd(-.25, .25); f.rotation.y = rnd(-.4, .4); f.position.set(sd * (half + .12), rnd(-.06, .06), rnd(-.06, .06)); g.add(f); } });
  return g; };
// bandera kōhaku del centro (se mueve con la cuerda): nudo rojo, tela roja y blanca, shide de papel
G.FZ_D3.flag = () => { const TH = T(), g = new TH.Group();
  const knot = shadow(new TH.Mesh(new TH.TorusGeometry(.14, .07, 10, 20), std({ color: 0xc8101a, roughness: .45 }))); knot.rotation.y = PI / 2; g.add(knot);
  const clothT = R.cloth || (R.cloth = tex(128, 256, (c, w, h) => { c.fillStyle = '#d0101c'; c.fillRect(0, 0, w / 2, h); c.fillStyle = '#fbf6ea'; c.fillRect(w / 2, 0, w / 2, h); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1); c.fillStyle = '#e8b530'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 10, w, 10); }));
  const cl = new TH.Mesh(new TH.PlaneGeometry(.34, .62, 4, 8), std({ map: clothT, side: TH.DoubleSide, roughness: .7 })); cl.position.y = -.42; cl.castShadow = true; g.add(cl); g.userData.cloth = cl;
  const tas = new TH.Mesh(new TH.ConeGeometry(.06, .22, 10), std({ color: 0xe8b530, metalness: .5, roughness: .35 })); tas.position.y = -.84; tas.rotation.x = PI; g.add(tas);
  const shT = R.shide || (R.shide = std({ color: 0xffffff, side: TH.DoubleSide, roughness: .9 }));
  [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { const p = new TH.Mesh(new TH.PlaneGeometry(.1, .14), shT); p.position.set(sd * (.2 + (k % 2) * .05), -.1 - k * .13, 0); p.rotation.y = PI / 2; p.rotation.x = (k % 2 ? 1 : -1) * .15; g.add(p); } });
  g.userData.tick = (t) => { cl.rotation.y = Math.sin(t * 3) * .25; cl.rotation.x = Math.sin(t * 2.3) * .08; };
  return g; };
// línea de cal en el pasto
G.FZ_D3.chalk = (x, w = .1, d = 2.6, col = 0xffffff) => { const TH = T(); const m = new TH.Mesh(new TH.PlaneGeometry(w, d), new TH.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: .9, map: R.chalkT || (R.chalkT = tex(32, 128, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .25)})`; g.fillRect(rnd(0, W), rnd(0, H), 2, 2); } })) })); m.rotation.x = -PI / 2; m.position.set(x, .025, 0); m.receiveShadow = true; return m; };

// ---------- tatami ----------
const tatamiTex = () => R.tat || (R.tat = tex(256, 512, (g, w, h) => { g.fillStyle = '#c9c07a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 3) { const v = rnd(-18, 18); g.fillStyle = `rgb(${196 + v},${188 + v},${112 + v * .6})`; g.fillRect(x, 0, 2, h); }
  g.fillStyle = 'rgba(80,70,20,.25)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1);
  // heri (orilla de tela negra con motivo)
  g.fillStyle = '#1b1a22'; g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h); g.fillStyle = '#6e5a2a'; for (let y = 6; y < h; y += 16) { g.fillRect(6, y, 6, 6); g.fillRect(w - 12, y + 8, 6, 6); } }));
G.FZ_D3.tatami = (w = 6, d = 3.6) => { const TH = T(), g = new TH.Group(); const n = 2; for (let k = 0; k < n; k++) { const m = new TH.Mesh(new TH.BoxGeometry(w / n - .02, .07, d), [std({ color: 0x1b1a22 }), std({ color: 0x1b1a22 }), std({ map: tatamiTex(), roughness: .85 }), std({ color: 0x1b1a22 }), std({ color: 0x8a7a3a }), std({ color: 0x8a7a3a })]); m.position.set(-w / 2 + w / n * (k + .5), .035, 0); m.receiveShadow = true; g.add(m); } return g; };

// ---------- carta karuta (e-fuda): frente con dibujo y kana en círculo rojo, dorso de papel verde con orilla dorada ----------
const cardBack = () => R.cBack || (R.cBack = std({ map: tex(128, 176, (g, w, h) => { g.fillStyle = '#1f5a34'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b44a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 16; y < h; y += 14) for (let x = 16; x < w; x += 14) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }), roughness: .55 }));
const cardEdge = () => R.cEdge || (R.cEdge = std({ color: 0xe9dcc0, roughness: .8 }));
G.FZ_D3.card = (glyph, kana) => { const TH = T(); R.cardG = R.cardG || new TH.BoxGeometry(.84, .03, 1.1);
  const key = 'c' + glyph + kana; const front = R[key] || (R[key] = std({ roughness: .5, map: tex(256, 352, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fffaee'); gr.addColorStop(1, '#f1e4c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(120,90,40,${rnd(0, .06)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), 1); } // fibra del washi
    g.strokeStyle = '#1f5a34'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.strokeStyle = '#d8b44a'; g.lineWidth = 3; g.strokeRect(18, 18, w - 36, h - 36);
    // nube dorada de fondo (estilo e-fuda)
    g.fillStyle = 'rgba(216,180,74,.35)'; [[80, 250, 50], [150, 230, 60], [200, 270, 40], [60, 120, 34]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    const gl = G.FZ_GLYPHTEX && G.FZ_GLYPHTEX(glyph); if (gl && gl.image) g.drawImage(gl.image, 48, 108, 168, 168);
    g.fillStyle = '#c0282a'; g.beginPath(); g.arc(58, 62, 36, 0, 7); g.fill(); g.strokeStyle = '#7a1010'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#fff'; g.font = '900 46px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kana, 58, 64); }) }));
  const m = new TH.Mesh(R.cardG, [cardEdge(), cardEdge(), front, cardBack(), cardEdge(), cardEdge()]); m.castShadow = m.receiveShadow = true; return m; };

// ---------- Daruma Otoshi ----------
// textura de madera laqueada: veta + barniz; tapas con anillos
const woodTex = (hex) => R['w' + hex] || (R['w' + hex] = tex(256, 64, (g, w, h) => { g.fillStyle = hex; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 26; k++) { const y0 = rnd(0, h); g.strokeStyle = `rgba(0,0,0,${rnd(.06, .16)})`; g.lineWidth = rnd(.6, 2); g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * .03 + k) * 4); g.stroke(); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(.25, 'rgba(255,255,255,0)'); gr.addColorStop(.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8c050'; g.fillRect(0, 3, w, 3); g.fillRect(0, h - 6, w, 3); }));
const ringTex = () => R.ring || (R.ring = tex(128, 128, (g, w, h) => { g.fillStyle = '#d8b07a'; g.fillRect(0, 0, w, h); for (let r = 4; r < 64; r += rnd(3, 6)) { g.strokeStyle = `rgba(120,80,40,${rnd(.2, .45)})`; g.lineWidth = rnd(.8, 2); g.beginPath(); g.arc(64 + rnd(-1, 1), 64 + rnd(-1, 1), r, 0, 7); g.stroke(); } }));
const HEX = ['#d8202a', '#2a6fe0', '#f2b818', '#2aa868', '#8a52e8'];
G.FZ_D3.otoshi = (k) => { const TH = T(); R.otG = R.otG || new TH.CylinderGeometry(.4, .4, .26, 40, 1); R.otB = R.otB || new TH.TorusGeometry(.385, .018, 6, 40);
  const key = 'ot' + k; const side = R[key] || (R[key] = typeof TH.MeshPhysicalMaterial === "function" ? new TH.MeshPhysicalMaterial({ map: woodTex(HEX[k % 5]), roughness: .28, clearcoat: 1, clearcoatRoughness: .15 }) : std({ map: woodTex(HEX[k % 5]), roughness: .3 }));
  const cap = R.otCap || (R.otCap = std({ map: ringTex(), roughness: .55 }));
  const g = new TH.Group(); const c = shadow(new TH.Mesh(R.otG, [side, cap, cap])); g.add(c);
  [-1, 1].forEach(s => { const b = new TH.Mesh(R.otB, R.otBm || (R.otBm = std({ color: 0xc9a050, roughness: .5, metalness: .3 }))); b.rotation.x = PI / 2; b.position.y = s * .125; g.add(b); }); return g; };
// mazo kozuchi de madera con cabeza de cilindro y bandas
G.FZ_D3.mallet = () => { const TH = T(), g = new TH.Group(), wd = std({ map: woodTex('#b98a52'), roughness: .5 });
  const h = shadow(new TH.Mesh(new TH.CylinderGeometry(.035, .045, .9, 10), wd)); h.position.y = -.45; g.add(h);
  const grip = new TH.Mesh(new TH.CylinderGeometry(.05, .05, .26, 10), std({ color: 0x5a1a1a, roughness: .8 })); grip.position.y = -.78; g.add(grip);
  const hd = shadow(new TH.Mesh(new TH.CylinderGeometry(.13, .13, .42, 18), [std({ map: woodTex('#c89a5e'), roughness: .45 }), std({ map: ringTex() }), std({ map: ringTex() })])); hd.rotation.z = PI / 2; g.add(hd);
  [-1, 1].forEach(s => { const b = new TH.Mesh(new TH.TorusGeometry(.13, .018, 6, 20), std({ color: 0x2a2a2a, metalness: .6, roughness: .35 })); b.rotation.y = PI / 2; b.position.x = s * .17; g.add(b); });
  return g; };
// cabeza: daruma 3D premium si existe
G.FZ_D3.head = (s = .3) => { const TH = T(); if (G.FZ_DARUMA3D) { try { const d = G.FZ_DARUMA3D({ col: 0xd7261e, s, eyes: 2, lite: 2 }); d.traverse(o => { if (o.isMesh) o.castShadow = true; }); return d; } catch (e) { console.warn('daruma3d', e); } }
  return G.FZ_PARTS && G.FZ_PARTS.daruma ? G.FZ_PARTS.daruma(.55) : new TH.Mesh(new TH.SphereGeometry(.4, 16, 12), std({ color: 0xd7261e })); };
// base de madera (dai) para la torre
G.FZ_D3.base = () => { const TH = T(), g = new TH.Group(); const top = shadow(new TH.Mesh(new TH.CylinderGeometry(.62, .66, .08, 40), [std({ map: woodTex('#2a1a12'), roughness: .3 }), std({ color: 0x2a1a12, roughness: .25 }), std({ color: 0x2a1a12 })])); top.position.y = .04; g.add(top);
  const rim = new TH.Mesh(new TH.TorusGeometry(.62, .015, 6, 48), std({ color: 0xd8b44a, metalness: .6, roughness: .3 })); rim.rotation.x = PI / 2; rim.position.y = .08; g.add(rim); return g; };
})();
// botones-carta de Karuta en pantalla (cartas de washi con kana en círculo rojo y dibujo)
(() => { const st = document.createElement('style'); st.textContent = `
.fz-kar.fz-kar3{grid-template-columns:repeat(2,66px);gap:10px;padding:12px;border-radius:16px;background:linear-gradient(#1f5a34,#143d23);border:3px solid #d8b44a;box-shadow:0 8px 22px #0006,inset 0 0 0 2px #0004}
.fz-kar.fz-kar3 button{position:relative;height:88px;border-radius:7px;border:0;padding:16px 6px 6px;background:linear-gradient(160deg,#fffaee,#efe1c2);box-shadow:inset 0 0 0 4px #1f5a34,inset 0 0 0 6px #d8b44a,0 4px 0 #b9a77e,0 7px 10px #0005;transition:transform .08s}
.fz-kar.fz-kar3 button:active{transform:translateY(3px) scale(.97)}
.fz-kar.fz-kar3 button img{width:46px;height:46px;display:block;margin:0 auto}
.fz-kar.fz-kar3 button i{position:absolute;left:5px;top:5px;width:22px;height:22px;border-radius:50%;background:#c0282a;color:#fff;font:900 14px/22px "Hiragino Mincho ProN","Yu Mincho",serif;font-style:normal;text-align:center}`; document.head.appendChild(st); })();
