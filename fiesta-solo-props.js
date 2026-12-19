// Kotodama: piezas premium de los premios de festival (fiesta-minis3.js): Shateki, Kingyo-sukui, Takoyaki y Kakigōri
// Pedido de Mario 2026-12-19: «todos deben quedar al nivel premium nivel Nintendo Switch 2». Todo hecho en código (sin emojis, sin figuras de bolitas).
// G.FZ_SP = { lathe, tex, stall, gun, cork, reticle, tub, fish, poi, bowl, plate, ball, pick, boat, topping, machine, flag, iceMat, glassBowl }
(function () {
const G = K.games = K.games || {}, T = () => window.THREE, RW = 1000; // RepeatWrapping (el three recortado no lo exporta)
const tex = (w, h, draw, rep) => { const TH = T(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = RW; t.repeat.set(rep[0], rep[1]); } return t; };
const btex = (w, h, draw, rep) => { const t = tex(w, h, draw, rep); t.colorSpace = ''; return t; }; // mapa de relieve (sin sRGB)
const lathe = (pts, seg = 48, a0 = 0, al = Math.PI * 2) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = a0 + al * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const S = (c, o) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .55 }, o || {}));
const box = (w, h, d, m) => new (T().Mesh)(new (T().BoxGeometry)(w, h, d), m);
const cyl = (r1, r2, h, m, s = 16) => new (T().Mesh)(new (T().CylinderGeometry)(r1, r2, h, s), m);
const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const shadow = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const rnd = (a, b) => a + Math.random() * (b - a);
// vetas de madera
const woodTex = (base = '#9a6438', dark = '#6e4224', rep = [1, 1]) => tex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${i % 3 ? '60,30,10' : '255,220,170'},${rnd(.05, .18)})`; c.lineWidth = rnd(.6, 2.4); c.beginPath(); const y = rnd(0, h); c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * .03 + i) * rnd(1, 5)); c.stroke(); } c.fillStyle = dark; for (let i = 0; i < 3; i++) { c.globalAlpha = .25; c.beginPath(); c.ellipse(rnd(20, w - 20), rnd(20, h - 20), rnd(6, 12), rnd(2, 4), 0, 0, 7); c.fill(); } c.globalAlpha = 1; }, rep);
const kanjiTex = (txt, bg, fg, w = 512, h = 192, font = 120, gold) => tex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); if (gold) { c.strokeStyle = gold; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.lineWidth = 3; c.strokeRect(26, 26, w - 52, h - 52); } c.fillStyle = fg; c.font = `900 ${font}px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 6); });

// ================= SHATEKI =================
// puesto de tiro: marco de madera, techo de lona a rayas, noren con 射的, dos repisas de laca roja con orilla dorada y tela de terciopelo
const stall = () => { const TH = T(), g = new TH.Group(), wood = S(0xffffff, { map: woodTex('#8a5630', '#5a3418', [1, 2]), roughness: .7 }), lac = S(0xb3121c, { roughness: .28, metalness: .05 }), gold = S(0xe7b54a, { metalness: .85, roughness: .28 });
  const vel = S(0xc8344a, { roughness: .9, emissive: 0x3a0810, emissiveIntensity: .5, map: tex(128, 128, (c, w, h) => { c.fillStyle = '#b8243a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,${120 + rnd(0, 60)},${120 + rnd(0, 60)},${rnd(.02, .08)})`; c.fillRect(rnd(0, w), rnd(0, h), 2, 2); } }, [6, 2]) });
  // fondo: tela de terciopelo con borde dorado
  g.add(at(box(8.4, 3.4, .1, vel), 0, 2.3, -.7)); [[0, 4.0], [0, .62]].forEach(([x, y]) => g.add(at(box(8.4, .08, .14, gold), x, y, -.64)));
  // repisas escalonadas (arriba de cada una caen los premios)
  [[1.6, .2, 1.0], [2.5, -.25, .9]].forEach(([y, z, d]) => { g.add(at(box(8, .12, d, lac), 0, y - .06, z)); g.add(at(box(8, .05, .05, gold), 0, y - .02, z + d / 2)); const fr = at(box(8, .42, .06, wood), 0, y - .32, z + d / 2 - .02); g.add(fr);
    for (let k = -3; k <= 3; k++) g.add(at(cyl(.035, .035, .34, gold, 10), k * 1.15, y - .32, z + d / 2 + .03)); });
  // mostrador
  const ctr = at(box(8.6, .95, 1.1, wood), 0, .48, 1.15); g.add(ctr); g.add(at(box(8.8, .08, 1.26, lac), 0, .99, 1.15)); g.add(at(box(8.8, .04, .04, gold), 0, 1.04, 1.78));
  const nb = kanjiTex('射的', '#f4ead2', '#b3121c', 512, 256, 150, '#c9952b'); g.add(at(new TH.Mesh(new TH.PlaneGeometry(1.6, .8), S(0xffffff, { map: nb, roughness: .8 })), 0, .5, 1.71));
  // postes y techo de lona a rayas rojo/blanco con orilla ondulada
  [-4.3, 4.3].forEach(x => { g.add(at(cyl(.11, .13, 4.9, wood, 10), x, 2.45, 1.5)); g.add(at(cyl(.11, .13, 4.9, wood, 10), x, 2.45, -.7)); });
  const awT = tex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f6f1e6' : '#c8141e'; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } }, [1, 1]);
  const aw = at(new TH.Mesh(new TH.PlaneGeometry(9.2, 1.8, 1, 1), S(0xffffff, { map: awT, side: 2, roughness: .85 })), 0, 5.25, .4, -1.25); g.add(aw);
  const valT = tex(512, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f6f1e6' : '#c8141e'; c.beginPath(); c.moveTo(i * w / 16, 0); c.lineTo((i + 1) * w / 16, 0); c.lineTo((i + 1) * w / 16, h * .55); c.arc((i + .5) * w / 16, h * .55, w / 32, 0, Math.PI); c.fill(); } });
  g.add(at(new TH.Mesh(new TH.PlaneGeometry(9.2, .55), S(0xffffff, { map: valT, transparent: true, alphaTest: .4, side: 2, roughness: .85 })), 0, 4.55, 1.3));
  // letrero colgante de madera con laca
  const sign = at(box(2.4, .62, .08, S(0x2a1408, { roughness: .4 })), 0, 4.55, -.6); g.add(sign); g.add(at(new TH.Mesh(new TH.PlaneGeometry(2.24, .5), S(0xffffff, { map: kanjiTex('射的屋', '#1a0c05', '#f3c860', 512, 128, 92, '#c9952b'), roughness: .5, emissive: 0x332200, emissiveIntensity: .3 })), 0, 4.55, -.555));
  return shadow(g); };
// pistola de corcho de festival (madera barnizada y cañón de latón)
const gun = () => { const TH = T(), g = new TH.Group(), wood = S(0xffffff, { map: woodTex('#a0602a', '#6a3a14', [1, 1]), roughness: .35 }), brass = S(0xc9a24a, { metalness: .9, roughness: .25 }), dark = S(0x2a2420, { metalness: .6, roughness: .35 });
  const stock = at(box(.16, .2, .9, wood), 0, -.05, .55); g.add(stock); g.add(at(box(.15, .14, .34, wood), 0, -.17, .9, -.35)); g.add(at(box(.17, .2, .06, dark), 0, -.11, 1.03, -.35));
  const bar = at(cyl(.045, .05, 1.1, brass, 14), 0, .06, -.35, Math.PI / 2); g.add(bar); g.add(at(cyl(.06, .06, .12, dark, 14), 0, .06, -.86, Math.PI / 2)); [-.1, .2].forEach(z => g.add(at(new TH.Mesh(new TH.TorusGeometry(.055, .012, 6, 16), brass), 0, .06, z)));
  g.add(at(box(.03, .06, .03, dark), 0, .13, -.82)); g.add(at(new TH.Mesh(new TH.TorusGeometry(.07, .012, 6, 14, Math.PI), dark), 0, -.13, .18, 0, Math.PI / 2, Math.PI));
  const ck = cork(); ck.position.set(0, .06, -.95); ck.rotation.x = -Math.PI / 2; g.add(ck); g.userData.cork = ck; return shadow(g); };
const corkM = () => S(0xffffff, { roughness: .95, map: tex(64, 64, (c, w, h) => { c.fillStyle = '#c99a5e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rnd(80, 140)},${rnd(50, 90)},20,${rnd(.2, .6)})`; c.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } }) });
let _corkM; const cork = () => { _corkM = _corkM || corkM(); return cyl(.05, .065, .12, _corkM, 12); };
// mira dorada (aros + marcas) que brilla
const reticle = () => { const TH = T(), g = new TH.Group(), mk = (c, o) => new TH.MeshBasicMaterial(Object.assign({ color: c, transparent: true, depthTest: false }, o)); const gd = mk(0xffd45a), rd = mk(0xff3355);
  g.add(new TH.Mesh(new TH.RingGeometry(.4, .46, 48), gd)); g.add(new TH.Mesh(new TH.RingGeometry(.3, .33, 48), rd)); g.add(new TH.Mesh(new TH.CircleGeometry(.045, 16), rd)); g.add(new TH.Mesh(new TH.RingGeometry(.46, .54, 48), mk(0xffd45a, { opacity: .12, blending: TH.AdditiveBlending })));
  for (let k = 0; k < 4; k++) { const t = new TH.Mesh(new TH.PlaneGeometry(.04, .16), gd); const a = k * Math.PI / 2; t.position.set(Math.cos(a) * .55, Math.sin(a) * .55, 0); t.rotation.z = a + Math.PI / 2; g.add(t); } g.renderOrder = 9; g.traverse(o => o.renderOrder = 9); return g; };

// ================= KINGYO-SUKUI =================
// tina baja de plástico celeste con orilla de olas pintada, patas de madera
const tub = (R = 2.55) => { const TH = T(), g = new TH.Group(); const waveT = tex(1024, 64, (c, w, h) => { c.fillStyle = '#2d7fe0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 5; for (let x = -32; x < w + 32; x += 48) { c.beginPath(); c.arc(x, h, 30, Math.PI, 2 * Math.PI); c.stroke(); c.beginPath(); c.arc(x, h, 18, Math.PI, 2 * Math.PI); c.stroke(); } c.fillStyle = '#ffd45a'; c.fillRect(0, 0, w, 6); });
  const pr = [[R - .08, .12], [R + .02, .12], [R + .12, .66], [R + .14, .72], [R + .02, .72], [R - .06, .2]]; const shell = new TH.Mesh(lathe(pr, 72), S(0x5fb4ff, { roughness: .22, side: 2 })); g.add(shell);
  const band = new TH.Mesh(lathe([[R + .135, .42], [R + .145, .7]], 72), S(0xffffff, { map: waveT, roughness: .3 })); g.add(band);
  const lip = new TH.Mesh(new TH.TorusGeometry(R + .08, .06, 10, 72), S(0xf4f8ff, { roughness: .25 })); lip.rotation.x = Math.PI / 2; lip.position.y = .72; g.add(lip);
  const bedT = tex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#7cc6ff'); gr.addColorStop(1, '#2b72d0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${rnd(.03, .12)})`; c.beginPath(); c.arc(rnd(0, w), rnd(0, h), rnd(1, 4), 0, 7); c.fill(); } });
  const bed = new TH.Mesh(new TH.CircleGeometry(R, 64), S(0xffffff, { map: bedT, roughness: .5 })); bed.rotation.x = -Math.PI / 2; bed.position.y = .13; g.add(bed);
  const wood = S(0xffffff, { map: woodTex('#8a5a32', '#5a3418'), roughness: .7 }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.add(at(box(.3, .14, .3, wood), Math.cos(a) * (R - .3), .05, Math.sin(a) * (R - .3))); }
  return shadow(g); };
// pez dorado: cuerpo torneado con escamas pintadas, aletas de velo translúcidas, ojos con brillo (mira hacia +x)
const FC = [['#ff5a1a', '#ffb14a'], ['#ff3b1f', '#ff8a3a'], ['#ffffff', '#ff4a1a'], ['#1a1a1a', '#ff7a2a'], ['#ff6a1a', '#ffffff']];
const fishCache = {};
const fishParts = (k) => { const TH = T(), id = k % FC.length; if (fishCache[id]) return fishCache[id]; const [a, b] = FC[id];
  const scT = tex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(.55, a); gr.addColorStop(1, '#fff4e0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); if (id === 2 || id === 4) { c.fillStyle = id === 2 ? '#ff3b1f' : '#ffffff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(rnd(30, w - 30), rnd(20, h * .55), rnd(18, 34), rnd(10, 20), rnd(0, 3), 0, 7); c.fill(); } }
    c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 1.4; for (let y = 6; y < h; y += 9) for (let x = (y / 9) % 2 ? 0 : 5; x < w; x += 10) { c.beginPath(); c.arc(x, y, 5, .2, Math.PI - .2); c.stroke(); } });
  const finT = tex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, b); gr.addColorStop(1, 'rgba(255,255,255,.25)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, h / 2); c.quadraticCurveTo(w * .5, h / 2 + (i - 6) * 8, w, h / 2 + (i - 6) * 11); c.stroke(); } });
  const pr = []; for (let i = 0; i <= 14; i++) { const t = i / 14, y = -.22 + t * .44; pr.push([Math.max(.001, Math.sin(Math.pow(t, .8) * Math.PI) * (.12 + .02 * (1 - t))), y]); }
  const body = lathe(pr, 20); body.rotateZ(-Math.PI / 2); body.scale(1, .88, .78);
  const tailG = new TH.BufferGeometry(); { const P = [], I = [], U = [], n = 10; for (let i = 0; i <= n; i++) { const a = -1 + 2 * i / n; P.push(0, 0, 0); U.push(0, .5); const r = .3 + .06 * Math.cos(a * Math.PI * 2); P.push(-r * Math.cos(a * .9), r * Math.sin(a * .9) * .9, 0); U.push(1, .5 + a * .5); } for (let i = 0; i < n; i++) I.push(i * 2, i * 2 + 1, i * 2 + 3); tailG.setIndex(I); tailG.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); tailG.setAttribute('uv', new TH.Float32BufferAttribute(U, 2)); tailG.computeVertexNormals(); }
  fishCache[id] = { body, tailG, bodyM: S(0xffffff, { map: scT, roughness: .25, metalness: .15, emissive: new TH.Color(a), emissiveIntensity: .08 }), finM: S(0xffffff, { map: finT, transparent: true, opacity: .82, side: 2, roughness: .3, depthWrite: false }), eyeW: S(0xffffff, { roughness: .1 }), eyeB: S(0x0a0a0a, { roughness: .05, metalness: .3 }), dorsal: new TH.PlaneGeometry(.18, .1), pect: new TH.PlaneGeometry(.1, .06) }; return fishCache[id]; };
const fish = (k) => { const TH = T(), P = fishParts(k), g = new TH.Group(); const b = new TH.Mesh(P.body, P.bodyM); g.add(b);
  const tail = new TH.Group(); tail.position.x = -.2; const t1 = new TH.Mesh(P.tailG, P.finM); t1.rotation.y = .25; const t2 = new TH.Mesh(P.tailG, P.finM); t2.rotation.y = -.25; tail.add(t1, t2); g.add(tail); g.userData.tail = tail;
  const d = new TH.Mesh(P.dorsal, P.finM); d.position.set(-.02, .12, 0); d.rotation.z = -.2; g.add(d);
  [-1, 1].forEach(sd => { const p = new TH.Mesh(P.pect, P.finM); p.position.set(.07, -.05, sd * .08); p.rotation.set(sd * .9, 0, .5); g.add(p); const e = new TH.Mesh(new TH.SphereGeometry(.03, 10, 8), P.eyeW); e.position.set(.15, .03, sd * .065); g.add(e); const pu = new TH.Mesh(new TH.SphereGeometry(.019, 8, 6), P.eyeB); pu.position.set(.165, .035, sd * .085); g.add(pu); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// poi: aro de plástico rojo, papel washi translúcido y mango; wet(0..1) moja el papel
const poi = () => { const TH = T(), g = new TH.Group(), red = S(0xe0303a, { roughness: .3 }); const ring = new TH.Mesh(new TH.TorusGeometry(.42, .04, 10, 40), red); ring.rotation.x = Math.PI / 2; g.add(ring);
  const pT = tex(128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { c.strokeStyle = `rgba(200,190,170,${rnd(.08, .25)})`; c.beginPath(); const x = rnd(0, w), y = rnd(0, h); c.moveTo(x, y); c.lineTo(x + rnd(-10, 10), y + rnd(-10, 10)); c.stroke(); } c.fillStyle = '#e0303a'; c.font = '900 30px serif'; c.textAlign = 'center'; c.fillText('金魚', w / 2, h - 14); });
  const paper = new TH.Mesh(new TH.CircleGeometry(.41, 40), S(0xffffff, { map: pT, transparent: true, opacity: .9, side: 2, roughness: .9 })); paper.rotation.x = -Math.PI / 2; g.add(paper);
  const h = new TH.Mesh(new TH.BoxGeometry(.12, .05, .75), red); h.position.set(0, .02, .78); g.add(h); const hp = new TH.Mesh(new TH.CylinderGeometry(.07, .07, .06, 16), red); hp.position.set(0, .02, 1.15); g.add(hp);
  g.userData.wet = (w) => { paper.material.opacity = .9 - w * .5; paper.material.color.setRGB(1 - w * .15, 1 - w * .1, 1 - w * .02); if (w >= 1) paper.scale.setScalar(.35); }; return shadow(g); };
// bol de vidrio (con agua) para los peces atrapados
const bowl = () => { const TH = T(), g = new TH.Group(); const pr = [[.02, 0], [.3, .02], [.48, .18], [.55, .4], [.5, .6], [.44, .66], [.46, .68]];
  const gl = new TH.Mesh(lathe(pr, 48), S(0xdff4ff, { transparent: true, opacity: .32, roughness: .05, metalness: .1, side: 2, depthWrite: false })); g.add(gl);
  const w = new TH.Mesh(new TH.CircleGeometry(.5, 40), S(0x6ec4ff, { transparent: true, opacity: .55, roughness: .05 })); w.rotation.x = -Math.PI / 2; w.position.y = .52; g.add(w);
  const wb = new TH.Mesh(lathe([[.03, .03], [.29, .05], [.46, .2], [.5, .4], [.49, .52]], 40), S(0x4aa8f0, { transparent: true, opacity: .3, roughness: .1, depthWrite: false })); g.add(wb);
  const rim = new TH.Mesh(new TH.TorusGeometry(.45, .022, 8, 40), S(0x9fe0ff, { transparent: true, opacity: .6, roughness: .05 })); rim.rotation.x = Math.PI / 2; rim.position.y = .675; g.add(rim); return g; };

// ================= TAKOYAKI =================
// plancha de hierro fundido con 3×3 huecos semiesféricos, sobre base de madera y fuego de gas
const plate = (pos, R = .47) => { const TH = T(), g = new TH.Group(), N = 72, L = 4.2; const geo = new TH.PlaneGeometry(L, L, N, N); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = 0; pos.forEach(c => { const d = Math.hypot(x - c[0], z - c[1]); if (d < R) y = Math.min(y, -Math.sqrt(R * R - d * d) * .95); else if (d < R + .07 && y >= 0) y = Math.max(y, .025 * Math.sin((d - R) / .07 * Math.PI)); }); p.setY(i, y); }
  geo.computeVertexNormals(); const ironT = tex(256, 256, (c, w, h) => { c.fillStyle = '#5a524a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${rnd(60, 110)},${rnd(50, 80)},${rnd(40, 60)},${rnd(.05, .2)})`; c.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,70,20,${rnd(.04, .12)})`; c.beginPath(); c.arc(rnd(0, w), rnd(0, h), rnd(6, 22), 0, 7); c.fill(); } }, [3, 3]);
  const iron = S(0xffffff, { map: ironT, metalness: .25, roughness: .42 }); const top = new TH.Mesh(geo, iron); top.receiveShadow = true; g.add(top);
  const side = S(0x3a3632, { metalness: .3, roughness: .4 }); [[0, L / 2], [0, -L / 2], [L / 2, 0], [-L / 2, 0]].forEach(([x, z], k) => g.add(at(box(k < 2 ? L + .16 : .08, .62, k < 2 ? .08 : L, side), x, -.27, z))); g.add(at(box(L, .06, L, side), 0, -.56, 0));
  [[-1, 0], [1, 0]].forEach(([sx]) => { g.add(at(box(.18, .08, .9, side), sx * (L / 2 + .2), -.05, 0)); g.add(at(box(.14, .14, .6, S(0xffffff, { map: woodTex('#3a2414', '#1a0c05'), roughness: .5 })), sx * (L / 2 + .42), -.05, 0)); });
  const wood = S(0xffffff, { map: woodTex('#b07a44', '#7a4a24', [2, 1]), roughness: .65 }); g.add(at(box(L + 1.4, .9, L + .6, wood), 0, -1.05, 0)); g.add(at(box(L + 1.5, .07, L + .7, S(0x2a1408, { roughness: .35 })), 0, -.6, 0));
  const flame = new TH.Mesh(new TH.PlaneGeometry(L - .4, .18), new TH.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .75, blending: TH.AdditiveBlending, depthWrite: false })); flame.position.set(0, -.6, L / 2 + .31); g.add(flame); g.userData.flame = flame;
  const fb = new TH.Mesh(new TH.PlaneGeometry(L - .4, .1), new TH.MeshBasicMaterial({ color: 0x5aa8ff, transparent: true, opacity: .8, blending: TH.AdditiveBlending, depthWrite: false })); fb.position.set(0, -.66, L / 2 + .315); g.add(fb);
  return shadow(g); };
// masa de takoyaki: textura con burbujas y trocitos (cebollín, jengibre rojo, pulpo); el color sigue cómo se cocina
let _ballT; const ballTex = () => _ballT || (_ballT = tex(256, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rnd(170, 230)},${rnd(140, 190)},${rnd(80, 130)},${rnd(.06, .22)})`; c.beginPath(); c.arc(rnd(0, w), rnd(0, h), rnd(1, 5), 0, 7); c.fill(); }
  for (let i = 0; i < 12; i++) { c.fillStyle = ['#5a9a3a', '#c8304a', '#d89090'][i % 3]; c.globalAlpha = .75; c.save(); c.translate(rnd(0, w), rnd(h * .15, h * .85)); c.rotate(rnd(0, 3)); c.fillRect(-3, -1.5, rnd(4, 7), 3); c.restore(); } c.globalAlpha = 1; }));
let _ballB; const ballBump = () => _ballB || (_ballB = btex(128, 64, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { const v = rnd(60, 200) | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.beginPath(); c.arc(rnd(0, w), rnd(0, h), rnd(1, 3), 0, 7); c.fill(); } }));
const ball = () => { const TH = T(); const m = new TH.Mesh(new TH.SphereGeometry(.42, 28, 20), S(0xf2e3b0, { map: ballTex(), bumpMap: ballBump(), bumpScale: .03, roughness: .55 })); m.castShadow = true; return m; };
const RAW = [0xf6e9bd], GOLD = 0xd88a2a, BURN = 0x3a2210;
const cook = (m, h) => { const c = m.material.color, TH = T(), a = new TH.Color(0xf4e6b6), b = new TH.Color(0xe6b866), d = new TH.Color(0xb8742e), e = new TH.Color(BURN); if (h < .45) c.copy(a).lerp(b, h / .45 * .6); else if (h < .8) c.copy(b).lerp(d, (h - .45) / .35); else c.copy(d).lerp(e, Math.min(1, (h - .8) / .3)); m.material.roughness = h < .45 ? .6 : h < .8 ? .38 : .7; };
// pico de bambú para voltear
const pick = () => { const TH = T(), g = new TH.Group(), bam = S(0xe0c58a, { roughness: .6 }); const s = cyl(.018, .006, 1.1, bam, 8); s.position.y = .55; g.add(s); const k = cyl(.024, .024, .3, S(0xc8a868, { roughness: .6 }), 8); k.position.y = 1.0; g.add(k); return shadow(g); };
// barquita de madera (fune) con papel, para servir los takoyaki listos
const boat = () => { const TH = T(), g = new TH.Group(), w = S(0xffffff, { map: woodTex('#e0c08a', '#b08850', [1, 1]), roughness: .75 }); g.add(at(box(2.2, .04, 1.0, w), 0, .02, 0)); [[0, .5, 2.3, .06], [0, -.5, 2.3, .06]].forEach(([x, z, l, t]) => g.add(at(box(l, .22, t, w), x, .13, z))); [-1.12, 1.12].forEach(x => g.add(at(box(.06, .22, 1.0, w), x, .13, 0)));
  const pap = new TH.Mesh(new TH.PlaneGeometry(2.0, .9), S(0xffffff, { map: tex(128, 64, (c, W, H) => { c.fillStyle = '#f7f2e4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8402a'; c.lineWidth = 2; for (let x = 0; x < W; x += 12) { c.beginPath(); c.arc(x, H, 10, Math.PI, 0); c.stroke(); } }), roughness: .9 })); pap.rotation.x = -Math.PI / 2; pap.position.y = .05; g.add(pap); return shadow(g); };
// takoyaki terminado: salsa, mayonesa en zigzag, aonori y katsuobushi que se mecen
const sauceM = () => S(0x4a1c08, { roughness: .18, metalness: .05 }), mayoM = () => S(0xfff6dc, { roughness: .3 });
let _top; const topping = () => { const TH = T(); if (!_top) _top = { sauce: sauceM(), mayo: mayoM(), nori: S(0x2f6a1a, { roughness: .8 }), bonito: S(0xe2a28a, { roughness: .8, side: 2, transparent: true, opacity: .95 }), sg: new TH.SphereGeometry(.43, 22, 10, 0, Math.PI * 2, 0, 1.0), fl: new TH.PlaneGeometry(.16, .1) };
  const g = new TH.Group(), b = ball(); cook(b, .62); g.add(b); const s = new TH.Mesh(_top.sg, _top.sauce); s.scale.setScalar(1.01); g.add(s);
  for (let k = 0; k < 3; k++) { const m = new TH.Mesh(new TH.TorusGeometry(.26 - k * .02, .025, 6, 18, Math.PI * .9), _top.mayo); m.rotation.set(-Math.PI / 2 + .3, 0, k * 1.2); m.position.y = .35 - k * .02; g.add(m); }
  const fl = []; for (let k = 0; k < 6; k++) { const f = new TH.Mesh(_top.fl, _top.bonito); f.position.set(rnd(-.18, .18), .45, rnd(-.18, .18)); f.rotation.set(rnd(-.8, -.3), rnd(0, 3), rnd(-.5, .5)); g.add(f); fl.push(f); }
  for (let k = 0; k < 14; k++) { const n = new TH.Mesh(new TH.BoxGeometry(.03, .01, .03), _top.nori); n.position.set(rnd(-.25, .25), .41, rnd(-.25, .25)); g.add(n); } g.userData.tick = (t) => fl.forEach((f, i) => f.rotation.x = -.55 + Math.sin(t * 6 + i) * .35); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };

// ================= KAKIGŌRI =================
// hielo raspado: blanco esponjoso con jarabe que escurre desde arriba (5 sabores, texturas compartidas)
const SYR = ['#ff3a64', '#2fb4ff', '#ffd23a', '#5cd65a', '#b57bff'], _ice = {};
const iceMat = (k) => { const id = k % SYR.length; if (_ice[id]) return _ice[id]; const s = SYR[id];
  const side = tex(256, 128, (c, w, h) => { c.fillStyle = '#fbfdff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd(200, 255)},${rnd(225, 255)},255,${rnd(.2, .7)})`; c.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); }
    c.fillStyle = s; c.globalAlpha = .88; c.fillRect(0, 0, w, h * .22); for (let x = 0; x < w; x += rnd(8, 18)) { const L = rnd(.25, .8) * h; c.beginPath(); c.moveTo(x - 5, 0); c.lineTo(x - 5, L - 6); c.arc(x, L - 6, 5, Math.PI, 0, true); c.lineTo(x + 5, 0); c.fill(); }
    c.globalAlpha = .35; c.fillStyle = '#ffffff'; for (let i = 0; i < 300; i++) c.fillRect(rnd(0, w), rnd(0, h * .8), 1.5, 1.5); c.globalAlpha = 1; });
  const top = tex(128, 128, (c, w, h) => { c.fillStyle = s; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${rnd(.1, .5)})`; c.beginPath(); c.arc(rnd(0, w), rnd(0, h), rnd(.5, 2.5), 0, 7); c.fill(); } });
  const bump = btex(128, 64, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = rnd(40, 230) | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(rnd(0, w), rnd(0, h), 2, 2); } });
  const sm = S(0xffffff, { map: side, bumpMap: bump, bumpScale: .04, roughness: .7, emissive: 0x334455, emissiveIntensity: .05 }), tm = S(0xffffff, { map: top, bumpMap: bump, bumpScale: .05, roughness: .45 }); _ice[id] = [sm, sm, tm, sm, sm, sm]; return _ice[id]; };
// copa de vidrio tallado con pie, sobre plato de laca
const glassBowl = () => { const TH = T(), g = new TH.Group(); const pr = [[.01, 0], [.7, 0], [.72, .05], [.2, .1], [.12, .3], [.14, .42], [.7, .58], [1.25, .78], [1.35, .9], [1.3, .92]];
  const cutT = tex(256, 64, (c, w, h) => { c.fillStyle = '#e8f6ff'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,180,230,.9)'; c.lineWidth = 3; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 8, 0); c.lineTo(x + 16, h); c.stroke(); } });
  const gl = new TH.Mesh(lathe(pr, 56), S(0xffffff, { map: cutT, transparent: true, opacity: .55, roughness: .05, metalness: .2, side: 2, depthWrite: false })); g.add(gl);
  const rim = new TH.Mesh(new TH.TorusGeometry(1.31, .03, 8, 56), S(0xe8f8ff, { roughness: .05, metalness: .3, transparent: true, opacity: .8 })); rim.rotation.x = Math.PI / 2; rim.position.y = .91; g.add(rim);
  const snow = S(0xffffff, { roughness: .8, bumpMap: iceMat(0)[2].bumpMap, bumpScale: .05, emissive: 0x334455, emissiveIntensity: .08 }); const ice = new TH.Mesh(new TH.SphereGeometry(1.24, 40, 12, 0, Math.PI * 2, 0, 1.1), snow); ice.scale.y = .28; ice.position.y = .66; g.add(ice);
  const tray = new TH.Mesh(new TH.CylinderGeometry(1.5, 1.42, .08, 48), S(0xffffff, { map: woodTex('#c89a5a', '#8a6030', [2, 2]), roughness: .5 })); tray.position.y = -.04; g.add(tray); const tr2 = new TH.Mesh(new TH.TorusGeometry(1.46, .03, 6, 48), S(0xd8a84a, { metalness: .85, roughness: .3 })); tr2.rotation.x = Math.PI / 2; tr2.position.y = 0; g.add(tr2);
  const sp = new TH.Group(); const spm = S(0xd8dde2, { metalness: .9, roughness: .2 }); sp.add(at(box(.08, .02, .9, spm), 0, 0, 0)); sp.add(at(new TH.Mesh(new TH.SphereGeometry(.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), spm), 0, 0, -.48, Math.PI, 0, 0)); sp.position.set(.95, .05, .85); sp.rotation.y = .7; g.add(sp);
  return shadow(g); };
// máquina raspadora de hielo de hierro fundido (estilo Shōwa): manivela que gira, bloque de hielo y cuchilla
const machine = () => { const TH = T(), g = new TH.Group(), iron = S(0x2f6d8a, { metalness: .55, roughness: .35 }), dark = S(0x1e2226, { metalness: .7, roughness: .35 }), chrome = S(0xdfe5ea, { metalness: .95, roughness: .15 }), red = S(0xc8141e, { roughness: .3 });
  g.add(at(cyl(.8, .9, .16, iron, 24), 0, .08, 0)); [-1, 1].forEach(sx => g.add(at(box(.18, 2.6, .2, iron), sx * .62, 1.4, 0))); g.add(at(box(1.5, .22, .5, iron), 0, 2.75, 0));
  const ring = new TH.Mesh(new TH.TorusGeometry(.48, .07, 10, 32), chrome); ring.rotation.x = Math.PI / 2; ring.position.y = 1.35; g.add(ring);
  const iceB = new TH.Mesh(new TH.BoxGeometry(.6, .7, .6), S(0xdff4ff, { transparent: true, opacity: .75, roughness: .05, metalness: .1 })); iceB.position.y = 1.75; g.add(iceB);
  const screw = cyl(.05, .05, .6, chrome, 10); screw.position.y = 2.4; g.add(screw); const cap = new TH.Group(); cap.position.y = 3.0; g.add(cap); cap.add(at(cyl(.12, .12, .2, chrome, 16), 0, 0, 0));
  const arm = at(box(.9, .08, .1, dark), .45, .12, 0); cap.add(arm); const hd = at(cyl(.07, .07, .32, red, 12), .9, .3, 0); cap.add(hd);
  g.add(at(box(.6, .05, .6, chrome), 0, 1.32, 0)); const spout = new TH.Mesh(new TH.ConeGeometry(.36, .3, 24, 1, true), S(0xdfe5ea, { metalness: .9, roughness: .2, side: 2 })); spout.position.y = 1.12; spout.rotation.x = Math.PI; g.add(spout);
  const plaque = new TH.Mesh(new TH.PlaneGeometry(.9, .3), S(0xffffff, { map: kanjiTex('氷削機', '#c8141e', '#fff3c8', 384, 128, 80, '#ffd45a'), roughness: .4 })); plaque.position.set(0, 2.75, .26); g.add(plaque);
  g.userData.crank = cap; g.userData.ice = iceB; return shadow(g); };
// bandera 氷 clásica (azul y rojo con olas) colgada de un palo
const flag = () => { const TH = T(), g = new TH.Group(); const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b4fa8'; c.fillRect(0, h * .72, w, h * .28); c.strokeStyle = '#ffffff'; c.lineWidth = 5; for (let x = -20; x < w + 20; x += 40) { c.beginPath(); c.arc(x, h * .78, 22, Math.PI, 0); c.stroke(); }
    c.fillStyle = '#d8141e'; c.font = '900 150px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('氷', w / 2, h * .38); c.strokeStyle = '#1b4fa8'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); });
  const geo = new TH.PlaneGeometry(1.4, 1.4, 12, 1); const f = new TH.Mesh(geo, S(0xffffff, { map: ft, side: 2, roughness: .85 })); f.position.set(.72, 2.55, 0); g.add(f); g.add(at(cyl(.035, .035, 3.4, S(0x6a4a2a), 8), 0, 1.7, 0)); g.add(at(cyl(.025, .025, 1.6, S(0x6a4a2a), 8), .78, 3.27, 0, 0, 0, Math.PI / 2));
  const p0 = geo.attributes.position.array.slice(); g.userData.tick = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p0[i * 3]; p.setZ(i, Math.sin(t * 3 + x * 3) * .08 * (x + .7)); } p.needsUpdate = true; }; return shadow(g); };

G.FZ_SP = { lathe, tex, woodTex, kanjiTex, stall, gun, cork, reticle, tub, fish, poi, bowl, plate, ball, cook, pick, boat, topping, iceMat, glassBowl, machine, flag };
})();
