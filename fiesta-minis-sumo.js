// Kotodama: «¡Hakkeyoi! Gran Sumo», minijuego de sumo en un dohyō de verdad (pedido de Mario para Ian). Diseño original.
// Reemplaza al sumo sencillo de fiesta-minis2.js: ring de arcilla con tawara, techo colgante con borlas, sal, shiko y Tanuki gyōji.
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const S2 = () => { try { return X().AR().sfx2 || {}; } catch (e) { return {}; } };
const R = 4.2; // radio del círculo (dentro de los tawara)
const TOP = 1; // altura de la tarima
const SLOW = .72; // ritmo de los combates (1 = como antes)
// técnicas ganadoras (kimarite) que se anuncian, con explicación para niños
const KIM = {
  oshidashi: ['押し出し', 'Oshidashi', 'empujó hasta sacarlo'],
  tsukidashi: ['突き出し', 'Tsukidashi', '¡lo sacó a palmadas!'],
  yorikiri: ['寄り切り', 'Yorikiri', 'lo sacó pegadito, panza con panza'],
  okuridashi: ['送り出し', 'Okuridashi', '¡lo empujó por la espalda!'],
  isamiashi: ['勇み足', 'Isamiashi', '¡se salió solito!'],
  hatakikomi: ['叩き込み', 'Hatakikomi', '¡lo esquivó y se fue de largo!'],
  utchari: ['うっちゃり', 'Utchari', '¡en la orilla lo volteó y lo sacó!'],
  tsuppari: ['突っ張り', 'Tsuppari', '¡con una embestida cargada!']
};

// Pintar una vez por escena. La arena y sus 140 granos se dibujan ahora en una sola superficie.
const pintar = (lado, fn) => {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = lado;
  const c = lienzo.getContext('2d');
  c.translate(lado/2, lado/2); c.scale(lado/2, lado/2);
  fn(c);
  const mapa = new (T().CanvasTexture)(lienzo);
  mapa.colorSpace = T().SRGBColorSpace || 'srgb';
  return mapa;
};
const arena = () => pintar(768, c => {
  const g = c.createRadialGradient(0,0,.19,0,0,1);
  g.addColorStop(0,'#edce96'); g.addColorStop(.76,'#deb47e'); g.addColorStop(1,'#af6942');
  c.fillStyle = g; c.fillRect(-1,-1,2,2);
  for (let j=0; j<5000; j++) {
    const x = rnd(-1,1), y = rnd(-1,1);
    c.fillStyle = j%2 ? '#fff0b740' : '#88412527'; c.fillRect(x,y,rnd(.002,.013),.004);
  }
  const aro = (r, ancho, color) => {
    c.lineWidth = ancho; c.strokeStyle = color;
    c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.stroke();
  };
  for (let j=0; j<20; j++) aro(.31+j*.028, .003, '#fff1c42a');
  // Una flor de cinco pétalos señala el centro que decide los desempates.
  c.fillStyle = '#92401f33';
  for (let j=0; j<5; j++) {
    c.beginPath(); c.ellipse(0,-.115,.062,.089,0,0,Math.PI*2); c.fill();
    c.rotate(2*Math.PI/5);
  }
  aro(.064,.012,'#fff2c88a'); aro(.225,.01,'#9a391935');
  aro(.91,.018,'#a83b25'); aro(.934,.009,'#ffed9e');
  c.setLineDash([.09,.032]); aro(.965,.026,'#fcab53');
});

// Marcas pegadas a la arena, independientes de la inclinación del cuerpo.
const marcas = (TH, sc, P) => {
  const sombra = pintar(64, c => {
    const g = c.createRadialGradient(0,0,.04,0,0,1);
    g.addColorStop(0,'#361233b0'); g.addColorStop(.58,'#3b171f44'); g.addColorStop(1,'#5d311100');
    c.fillStyle = g; c.fillRect(-1,-1,2,2);
  });
  const punta = pintar(128, c => {
    c.lineJoin = 'round'; c.lineWidth = .15;
    c.beginPath(); c.moveTo(0,-.83); c.lineTo(.76,.64); c.lineTo(0,.31); c.lineTo(-.76,.64); c.closePath();
    c.strokeStyle = '#321937'; c.stroke(); c.fillStyle = '#fff'; c.fill();
  });
  const onda = pintar(256, c => {
    for (let j=0;j<14;j++) {
      c.rotate(Math.PI/7); c.beginPath(); c.moveTo(-.087,-.4); c.lineTo(.08,-.45);
      c.lineTo(.038,j%2 ? -.75 : -.98); c.closePath();
      c.fillStyle = j%2 ? '#ffe45b' : '#fff5bc'; c.fill();
      c.strokeStyle = '#cb4f19'; c.lineWidth = .03; c.stroke();
      c.beginPath(); c.arc(0,0,.53,0,.34); c.strokeStyle = '#ffffcc'; c.lineWidth = .072; c.stroke();
    }
  });
  const plano = (map, size, y, parent) => {
    const m = new TH.Mesh(new TH.PlaneGeometry(size,size), new TH.MeshBasicMaterial({map, transparent:true, depthWrite:false}));
    m.rotation.x = -Math.PI/2; m.position.y = y; m.renderOrder = 3;
    parent.add(m); return m;
  };
  P.forEach(p => {
    const base = p.base = new TH.Group(); sc.add(base);
    base.add(p.ring); p.ring.renderOrder = 2;
    const pie = plano(sombra,1.45,.024,base); pie.renderOrder = 1;
    p.punta = plano(punta,.76,.072,base); p.punta.visible = false;
    p.onda = plano(onda,1,.13,sc); p.onda.visible = false;
  });
};

// ---------- escenario: la sala del torneo ----------
const buildHall = (sc, st, reducir) => {
  const TH = T(), F = Z();
  const wood = F.floor(sc, 0x4a2f1c, 120); wood.material.roughness = .7;
  // arena alrededor (janome) y tarima de arcilla con lados inclinados
  const sand = mesh(new TH.CircleGeometry(9.5, 64), Mt(0x8a6a44, { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.y = .01; sc.add(sand);
  const base = mesh(new TH.CylinderGeometry(5.1 * Math.SQRT2, 5.9 * Math.SQRT2, TOP, 4, 1), Mt(0xc29a66, { roughness: 1, flatShading: true })); base.rotation.y = Math.PI / 4; base.position.y = TOP / 2; sc.add(base);
  const top = mesh(new TH.PlaneGeometry(10.2, 10.2), Mt(0xcfa877, { roughness: 1 })); top.rotation.x = -Math.PI / 2; top.position.y = TOP + .004; sc.add(top);
  const ring = mesh(new TH.CircleGeometry(R, 64), Mt(0xffffff, { roughness: 1, map: arena() })); ring.rotation.x = -Math.PI / 2; ring.position.y = TOP + .008; sc.add(ring);
  // tawara: sacos de paja en círculo; los 4 de los puntos cardinales (tokudawara) van un poco hacia fuera
  const straw = Mt(0xd9c27e, { roughness: .95 }), rope = Mt(0xb59a55, { roughness: .9 });
  const bale = (len) => { const g = new TH.Group(); const c = mesh(new TH.CylinderGeometry(.17, .17, len, 12), straw); c.rotation.z = Math.PI / 2; g.add(c);
    for (let q = -1; q <= 1; q += 2) { const b = mesh(new TH.TorusGeometry(.175, .025, 6, 14), rope); b.rotation.y = Math.PI / 2; b.position.x = q * len * .3; g.add(b); } return g; };
  const NB = 20; for (let k = 0; k < NB; k++) { const a = (k + .5) / NB * Math.PI * 2, card = k % 5 === 2, rr = R + .17 + (card ? .32 : 0); const b = bale(2 * Math.PI * (R + .17) / NB * .94); b.position.set(Math.cos(a) * rr, TOP + .1, Math.sin(a) * rr); b.rotation.y = -a + Math.PI / 2; sc.add(b); }
  // tawara del borde cuadrado y escalones (fumidawara)
  for (let s = 0; s < 4; s++) { const b = bale(10); const a = s * Math.PI / 2; b.position.set(Math.cos(a) * 5, TOP + .1, Math.sin(a) * 5); b.rotation.y = -a + Math.PI / 2; sc.add(b);
    for (let q = 0; q < 2; q++) { const st2 = bale(1.3); const d = 5.35 + q * .35; st2.position.set(Math.cos(a) * d + Math.sin(a) * 1.2, TOP - .35 - q * .3, Math.sin(a) * d - Math.cos(a) * 1.2); st2.rotation.y = -a + Math.PI / 2; sc.add(st2); } }
  // líneas de salida (shikiri-sen)
  [-1, 1].forEach(z => { const l = mesh(new TH.BoxGeometry(.9, .02, .09), Mt(0xffffff, { roughness: .6 })); l.position.set(0, TOP + .015, z * .6); sc.add(l); });
  // cestas de sal en las esquinas
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z]) => { const g = new TH.Group(); g.position.set(x * 4.45, TOP, z * 4.45); sc.add(g); g.add(mesh(new TH.CylinderGeometry(.32, .26, .3, 12), Mt(0x9a7040, { roughness: .9 }), 0, .15, 0)); const s = mesh(new TH.SphereGeometry(.3, 12, 8, 0, 6.283, 0, 1.4), Mt(0xffffff, { roughness: .8 }), 0, .26, 0); s.scale.y = .55; g.add(s);  });
  // techo colgante (tsuriyane) con cortina morada y 4 borlas de colores
  const roof = new TH.Group(); roof.position.y = 9.2; sc.add(roof);
  const rf = G.FZ_PARTS.roof(11, 11, 2.6, 0x4a3420); roof.add(rf);
  const eave = mesh(new TH.BoxGeometry(11.4, .35, 11.4), Mt(0x6b4a2a)); eave.position.y = -.1; roof.add(eave);
  const cur = mesh(new TH.CylinderGeometry(7.6, 7.6, .9, 4, 1, true), Mt(0x5b2a86, { side: 2, roughness: .8 })); cur.rotation.y = Math.PI / 4; cur.position.y = -.75; roof.add(cur);
  const curB = mesh(new TH.CylinderGeometry(7.62, 7.62, .12, 4, 1, true), Mt(0xf0c040, { side: 2, metalness: .3, roughness: .4 })); curB.rotation.y = Math.PI / 4; curB.position.y = -1.18; roof.add(curB);
  const tassels = [];
  [[1, -1, 0x2b8a5a], [1, 1, 0xd7261e], [-1, 1, 0xf5f5f5], [-1, -1, 0x1a1a1a]].forEach(([x, z, c]) => { const g = new TH.Group(); g.position.set(x * 5.3, -1.2, z * 5.3); roof.add(g);
    g.add(mesh(new TH.SphereGeometry(.32, 14, 10), Mt(c, { roughness: .6 }), 0, -.2, 0)); const tl = mesh(new TH.CylinderGeometry(.22, .42, 1.6, 14, 1, true), Mt(c, { roughness: .9, side: 2 }), 0, -1.15, 0); g.add(tl); tassels.push(g); });
  roof.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const lamp = new TH.PointLight(0xffe2b0, 1.6, 20, 1.5); lamp.position.set(0, 7.5, 0); sc.add(lamp);
  // público en sus cojines (masu-seki), animado
  const fans = []; const cols = [0x2b6cd6, 0xd7261e, 0x3cc47c, 0xffc21a, 0x8a4dd6, 0xff7aa8, 0x2aa8a8, 0xff8a3a], cushG = new TH.BoxGeometry(.9, .14, .9);
  // público de darumas de colores (una sola malla por daruma: cuerpo, cara, cejas, bigote, ojos con brillo y adorno dorado)
  const FX2 = G.FZ_FX2, DG = {}, dmat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .05 });
  const sph = (w, h) => new TH.SphereGeometry(.5, w, h).toNonIndexed();
  const bodyG = new TH.SphereGeometry(.5, 26, 20), BM = {}; const bodyM = (c) => BM[c] || (BM[c] = new TH.MeshStandardMaterial({ color: c, roughness: .28, metalness: .05 }));
  const darG = (c) => DG[c] || (DG[c] = (() => { const B = FX2.B(), ink = 0x1a1a1a, gold = c === 0xffc21a ? 0xd7261e : 0xf2c23a;
    B.add(sph(18, 12), 0, .66, .36, .64, .54, .3, 0xfff3e2); // cara
    [-1, 1].forEach(x => { B.add(sph(12, 8), x * .13, .68, .5, .17, .17, .06, 0xffffff).add(sph(10, 8), x * .13, .68, .53, .09, .1, .04, 0x111111).add(sph(6, 4), x * .13 + .025, .71, .55, .035, .035, .02, 0xffffff); // ojos grandes pintados
      B.add('box', x * .15, .83, .47, .2, .06, .04, ink, 0, 0, x * .3); // cejas gruesas, decididas
      B.add('box', x * .1, .55, .5, .17, .05, .03, ink, 0, 0, -x * .35).add(sph(6, 4), x * .19, .59, .49, .05, .05, .03, ink); }); // bigote con rizo
    B.add('box', 0, .3, .47, .34, .12, .03, gold, 0, -.1, 0).add('box', 0, .3, .485, .2, .06, .02, c === 0xd7261e ? 0xffffff : 0xd7261e, 0, -.1, 0); // placa dorada de la buena suerte
    const m = B.mesh({ mat: dmat }); return m.geometry; })());
  const darM = (c) => { const g = new TH.Group(), b = new TH.Mesh(bodyG, bodyM(c)); b.scale.set(1.04, 1.12, .98); b.position.y = .52; g.add(b); g.add(new TH.Mesh(darG(c), dmat)); return g; };
  for (let row = 0; row < 3; row++) { const rr = 10.4 + row * 1.6, nn = 20 + row * 6; for (let k = 0; k < nn; k++) { const a = k / nn * Math.PI * 2 + row * .2; if (Math.abs(Math.sin(a)) < .12 && Math.cos(a) > 0 && row === 0) continue;
      const g = new TH.Group(); g.position.set(Math.cos(a) * rr, row * .45, Math.sin(a) * rr); g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); sc.add(g);
      const cu = mesh(cushG, Mt(row % 2 ? 0x7a2a3a : 0x2a3a7a), 0, .07, 0); g.add(cu); const per = new TH.Group(); per.position.y = .14; g.add(per);
      const c = cols[(k * 3 + row) % cols.length], sz = rnd(1.05, 1.35), d = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: c, s: .53, eyes: (k + row) % 3, lite: true }) : FX2 && FX2.B ? darM(c) : G.FZ_DARUMA(.9, c); d.scale.setScalar(sz); per.add(d);
      fans.push({ per, d, sz, ph: rnd(0, 6), sp: rnd(1.5, 3), jy: 0, vy: 0, spin: 0 }); } }
  // estandartes de colores (nobori) detrás del público
  if (!S3on()) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + .1, rr = 16.5; const pole = mesh(new TH.CylinderGeometry(.06, .06, 6, 6), Mt(0x6b4a2a), Math.cos(a) * rr, 3, Math.sin(a) * rr); sc.add(pole);
    const fl = mesh(new TH.PlaneGeometry(1.1, 4), Mt(cols[k % cols.length], { side: 2, roughness: .9 }), Math.cos(a) * rr, 3.6, Math.sin(a) * rr); fl.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI / 2; fl.position.x += Math.cos(a + Math.PI / 2) * .6; fl.position.z += Math.sin(a + Math.PI / 2) * .6; sc.add(fl); }
  let hype = 0; // el público salta cuando pasa algo
  if (!reducir) st.upd.push((t, dt) => { hype = Math.max(0, hype - dt * .5); dt = Math.min(dt, .05);
    // darumas que brincan: botan con estirón y aplastón, se mecen como tentetieso y con mucha emoción dan vueltas en el aire
    fans.forEach(f => { if (f.jy <= 0 && f.vy <= 0) { f.jy = 0; const want = hype > .15 ? hype * .9 : .12; if (Math.random() < dt * (hype > .15 ? 3.5 : .5)) { f.vy = 2.2 + want * 3 * rnd(.7, 1.2); if (hype > .6 && Math.random() < .35) f.spin = 1; f.land = 0; } }
      else { f.vy -= 14 * dt; f.jy += f.vy * dt; if (f.jy <= 0) { f.jy = 0; f.vy = 0; f.land = 1; f.spin = 0; } }
      f.land = Math.max(0, (f.land || 0) - dt * 5); const air = f.jy > 0, st2 = air ? Math.min(.18, Math.abs(f.vy) * .04) : -f.land * .22; // estirado en el aire, aplastado al caer
      f.per.position.y = .14 + f.jy; f.d.scale.set(f.sz * (1 - st2 * .5), f.sz * (1 + st2), f.sz * (1 - st2 * .5));
      f.per.rotation.z = Math.sin(t * (1.6 + hype * 3) + f.ph) * (.06 + hype * .12); if (f.spin) f.per.rotation.y += dt * 14; else f.per.rotation.y *= .85; });
    tassels.forEach((g, k) => { g.rotation.z = Math.sin(t * .8 + k) * .04; g.rotation.x = Math.cos(t * .7 + k) * .04; }); });
  return { roof, cheer: (v = 1) => { hype = Math.min(1.4, hype + v); } };
};

// ---------- escenario premium (2026-12-17, «escenarios deslumbrantes»): gran estadio de sumo de noche ----------
// gradas en pendiente llenas de público (pintado), balcón rojo y dorado con faroles, estandartes con kanji colgados,
// cuatro reflectores que bañan el dohyō, polvo dorado en la luz y destellos de cámaras en las gradas
const S3on = () => !!(G.FZ_SCN3 && G.FZ_SCN3.on());
const sumoDeco = (st, sc) => { const TH = T(), S3 = G.FZ_SCN3, FX2 = G.FZ_FX2, low = S3.low();
  sc.background = new TH.Color(0x120a14); sc.fog = new TH.Fog(0x1e1220, 30, 90);
  const seats = (dark) => { const t = S3.tex(S3.cv(512, 256, (c, w, h) => { c.fillStyle = dark ? '#2a1a1e' : '#4a2e24'; c.fillRect(0, 0, w, h); const cs = ['#e8d8c0', '#c83a3a', '#2a4a8a', '#f2c23a', '#ffffff', '#3a8a5a', '#d87a9a', '#1a1a1a', '#8a5aa8'];
    for (let r = 0; r < 8; r++) { const y = r * 32; c.fillStyle = dark ? '#3a2228' : '#6a4230'; c.fillRect(0, y + 28, w, 4); for (let x = 0; x < w; x += 32) { c.fillStyle = '#7a1a1a'; c.fillRect(x, y + 4, 2, 26); for (let k = 0; k < 4; k++) { const px = x + 6 + (k % 2) * 12 + rnd(-2, 2), py = y + 9 + Math.floor(k / 2) * 10; c.fillStyle = cs[ri(cs.length)]; c.fillRect(px - 4, py + 3, 9, 7); c.fillStyle = ['#2a1a12', '#1a1a1a', '#5a3a2a', '#d8b890'][ri(4)]; c.beginPath(); c.arc(px, py, 3.6, 0, 7); c.fill(); } } } }));
    t.wrapS = TH.RepeatWrapping ?? 1000; t.repeat.set(10, 1); return t; };
  const ter = (r0, r1, y0, y1, dark) => { const m = new TH.Mesh(new TH.CylinderGeometry(r1, r0, y1 - y0, 72, 1, true), new TH.MeshStandardMaterial({ map: seats(dark), side: TH.DoubleSide, roughness: .9, emissive: 0xffffff, emissiveIntensity: .12, emissiveMap: null })); m.position.y = (y0 + y1) / 2; sc.add(m); return m; };
  ter(15, 24, -.2, 5.6); ter(25.5, 31, 8.2, 13, true);
  // balcón: frente rojo laqueado con franja dorada y faroles
  const bt = S3.tex(S3.cv(256, 64, (c, w, h) => { c.fillStyle = '#9a1a1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8b830'; c.fillRect(0, 8, w, 6); c.fillRect(0, h - 14, w, 6); c.fillStyle = '#5a0e0e'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 6, h); }));
  bt.wrapS = TH.RepeatWrapping ?? 1000; bt.repeat.set(20, 1); const bal = new TH.Mesh(new TH.CylinderGeometry(24.6, 24.6, 2.6, 72, 1, true), new TH.MeshStandardMaterial({ map: bt, side: TH.BackSide, roughness: .5 })); bal.position.y = 6.9; sc.add(bal);
  const L = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; L.push([Math.cos(a) * 24.2, 7.4, Math.sin(a) * 24.2, k % 2 ? '#ffd080' : '#ff7a4a']); }
  const LB = FX2.B(); L.forEach(p => LB.add('sph', p[0], p[1], p[2], .5, .62, .5, p[3] === '#ffd080' ? 0xf0e2c0 : 0xd8261c)); sc.add(LB.mesh({ cast: false, mat: new TH.MeshBasicMaterial({ vertexColors: true, color: new TH.Color(1.4, 1.4, 1.4) }) }));
  S3.glows(st, sc, L, { size: 2.6, a: .6 });
  // estandartes colgados con kanji
  [['大相撲', '#1d2a6a'], ['満員御礼', '#c8202a'], ['横綱', '#f2ead8'], ['千秋楽', '#2a6a3a'], ['優勝', '#6a2a8a'], ['國技館', '#c8202a'], ['大関', '#1d2a6a'], ['力', '#e8a820']].forEach(([t, bg], k) => {
    const nb = S3.nobori(t, { bg, fg: bg === '#f2ead8' ? '#b01818' : '#ffffff', h: 4.4 }), a = k / 8 * 6.283 + .2; nb.children[0].visible = false; nb.position.set(Math.cos(a) * 20, 9.6, Math.sin(a) * 20); nb.rotation.y = -a - Math.PI / 2; sc.add(nb); });
  // reflectores: conos de luz que bajan al dohyō
  const gt = S3.tex(S3.cv(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
  const beams = []; [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z]) => { const from = new TH.Vector3(x * 9, 19, z * 9), to = new TH.Vector3(x * .8, 0, z * .8), d = to.clone().sub(from), Ln = d.length();
    const m = new TH.MeshBasicMaterial({ map: gt, color: 0xffe6b8, transparent: true, opacity: .14, blending: TH.AdditiveBlending, depthWrite: false, side: TH.DoubleSide, fog: false });
    const cone = new TH.Mesh(new TH.CylinderGeometry(.5, 3.6, Ln, 28, 1, true), m); cone.position.copy(from).addScaledVector(d, .5); cone.quaternion.setFromUnitVectors(new TH.Vector3(0, -1, 0), d.normalize()); cone.renderOrder = 7; sc.add(cone); beams.push(m);
    const lamp = new TH.Mesh(new TH.CylinderGeometry(.5, .7, .8, 12), new TH.MeshBasicMaterial({ color: new TH.Color(2.2, 2, 1.7) })); lamp.position.copy(from); lamp.quaternion.copy(cone.quaternion); sc.add(lamp); });
  S3.glows(st, sc, [[9, 19, 9], [-9, 19, 9], [9, 19, -9], [-9, 19, -9]].map(p => [...p, '#fff0d0']), { size: 6, a: .7, flick: false });
  S3.pools(sc, [[0, 13, 0, '#ffe8c0', .2]], { y: 1.3 });
  S3.motes(st, sc, { kind: 'glow', n: 120, box: [0, 6, 0, 12, 12, 12], cols: ['#ffe8b0', '#ffffff'], size: .08, fall: .05, sway: .4, a: .9 });
  // destellos de cámaras en las gradas
  const fl = []; for (let k = 0; k < (low ? 8 : 14); k++) fl.push([0, 0, 0, '#ffffff']); const flash = S3.glows(st, sc, fl, { size: 1.6, a: 1, flick: false }), fp = flash.geometry.attributes.position, fT = fl.map(() => rnd(0, 3));
  const fc = flash.geometry.attributes.color, fOn = fl.map(() => 0);
  S3.tick(st, sc, (t, dt) => { beams.forEach((m, k) => m.opacity = .12 + Math.sin(t * .9 + k * 1.7) * .03);
    for (let k = 0; k < fT.length; k++) { fT[k] -= dt; fOn[k] -= dt; if (fT[k] < 0) { fT[k] = rnd(.5, 3.2); fOn[k] = .09; const a = rnd(0, 6.28), up = Math.random() < .7, r = up ? rnd(16, 23) : rnd(26, 30); fp.setXYZ(k, Math.cos(a) * r, up ? (r - 15) / 9 * 5.6 + .5 : 10.5, Math.sin(a) * r); }
      const v = fOn[k] > 0 ? 1 : 0; fc.setXYZ(k, v, v, v); } fp.needsUpdate = true; fc.needsUpdate = true; }); };

// Tanuki árbitro (gyōji) con gorro eboshi y abanico gunbai
const gyoji = () => {
  const TH = T(), g = G.FZ_TANUKI(); const head = g.userData.head;
  if (head) { head.children.forEach(c => { if (c.isGroup) c.visible = false; }); // sin sombrero de paja
    const eb = new TH.Group(); eb.position.set(0, .5, -.05); eb.rotation.x = -.25; head.add(eb); const cap = mesh(new TH.CylinderGeometry(.32, .42, .7, 16), Mt(0x161616, { roughness: .4 }), 0, .3, 0); cap.scale.z = .75; eb.add(cap);
    const tip = mesh(new TH.SphereGeometry(.2, 12, 8), Mt(0x161616, { roughness: .4 }), 0, .66, -.1); tip.scale.set(1.2, .7, 1.4); eb.add(tip);
    const cord = mesh(new TH.TorusGeometry(.5, .03, 6, 20, Math.PI), Mt(0x7a3ad0)); cord.rotation.y = Math.PI / 2; cord.position.y = -.05; eb.add(cord); }
  g.traverse(o => { if (o.isMesh && o.geometry && o.geometry.parameters && Math.abs((o.geometry.parameters.radius || 0) - .22) < .001 && o.parent && o.parent !== g) o.parent.visible = false; }); // sin botella
  // kimono del árbitro
  const kim = mesh(new TH.CylinderGeometry(.7, 1.05, 1.3, 20, 1, true), Mt(0x6a2fb0, { side: 2, roughness: .7 }), 0, .75, 0); g.add(kim);
  const obi = mesh(new TH.TorusGeometry(.78, .09, 8, 24), Mt(0xf0c040, { metalness: .3, roughness: .4 }), 0, 1.15, 0); obi.rotation.x = Math.PI / 2; g.add(obi);
  const fan = new TH.Group(); const disc = mesh(new TH.CylinderGeometry(.42, .42, .05, 24), Mt(0x1a1a1a, { roughness: .4 })); disc.rotation.x = Math.PI / 2; disc.scale.y = 1; fan.add(disc);
  const face = mesh(new TH.CircleGeometry(.36, 24), Mt(0xf0c040, { metalness: .4, roughness: .35 }), 0, 0, .03); fan.add(face); const yy = mesh(new TH.CircleGeometry(.14, 20), Mt(0xd7261e), 0, 0, .035); fan.add(yy);
  fan.add(mesh(new TH.CylinderGeometry(.05, .05, .7, 8), Mt(0x6b4a2a), 0, -.7, 0)); fan.position.set(.2, .5, .4);
  const arm = g.userData.armR; if (arm) arm.add(fan); else { fan.position.set(.9, 1.4, .3); g.add(fan); }
  g.userData.fan = fan; return g;
};

// controles: palanca + botón de empuje en la esquina de cada jugador
const pads = (players, onStick, onPush, onDodge) => {
  const C = X(), $ = (s, el) => el.querySelector(s), box = document.createElement('div'); box.className = 'fz-pads fz-sumo'; const hs = players.map((p, i) => i).filter(i => players[i].kind === 'human');
  const cs = [['l', 'b'], ['r', 'b'], ['l', 't'], ['r', 't']]; const btns = {}, dbtns = {};
  hs.forEach((i, k) => { const [x, y] = cs[k]; const el = document.createElement('div'); el.className = `fz-spad ${x} ${y}`; el.style.setProperty('--c', C.COLS[i]);
    el.innerHTML = `<div class="fz-pad stick"><div class="knob"><img src="${C.img(players[i].c)}" alt=""></div></div><div class="fz-sbtns"><button class="fz-spush"><b style="font-size:15px">Empuja</b><small>Toque rápido</small></button><button class="fz-sdodge"><b style="font-size:12px">Esquiva</b></button></div>`; box.appendChild(el);
    // Un solo jugador puede apoyar los pulgares en las dos esquinas.
    // Con varios se mantiene la posición de su lado alrededor del iPad.
    if (hs.length===1) {
      el.style.gap='clamp(30px, 100vw - 356px, 1050px)';
      el.style.pointerEvents='none';
      el.querySelector('.stick').style.pointerEvents='auto';
      el.querySelector('.fz-sbtns').style.pointerEvents='auto';
    }
    const st = $('.stick', el), knob = $('.knob', el); let id = null, c0 = null; const RR = 46;
    st.addEventListener('pointerdown', (e) => { if (id != null && id !== e.pointerId) return; e.preventDefault(); id = e.pointerId; try { st.setPointerCapture(id); } catch (_) { } const r = st.getBoundingClientRect(); c0 = [r.left + r.width / 2, r.top + r.height / 2]; knob.classList.add('on'); st.classList.add('on'); mv(e); });
    const mv = (e) => { if (e.pointerId !== id || !c0) return; let dx = e.clientX - c0[0], dy = e.clientY - c0[1]; const l = Math.hypot(dx, dy); if (l > RR) { dx *= RR / l; dy *= RR / l; } knob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; const m = Math.min(1, l / RR), k = m < .1 ? 0 : (m - .1) / .9 / (m || 1); onStick(i, dx / RR * k, dy / RR * k); };
    const up = (e) => { if (e.pointerId !== id) return; id = null; c0 = null; knob.classList.remove('on'); st.classList.remove('on'); knob.style.transform = ''; onStick(i, 0, 0); };
    st.addEventListener('pointermove', mv); st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('lostpointercapture', up); addEventListener('pointermove', mv); addEventListener('pointerup', up); box._wl = (box._wl || []).concat([mv, up]);
    // El recorte mantiene el retrato redondo sin cambiar la imagen que identifica al jugador en red.
    knob.querySelector('img').style.borderRadius = '50%';
    const b = $('.fz-spush', el); btns[i] = b; let bid = null; b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (bid != null) return; bid = e.pointerId; try { b.setPointerCapture(bid); } catch (_) { } b.classList.add('hold'); onPush(i, 1); });
    const bup = (e) => { if (bid == null || (e && e.pointerId !== bid)) return; bid = null; b.classList.remove('hold'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); onPush(i, e.type === 'pointerup' ? 0 : -1); };
    b.addEventListener('pointerup', bup); b.addEventListener('pointercancel', bup); b.addEventListener('lostpointercapture', bup);
    const dg = $('.fz-sdodge', el); dbtns[i] = dg; dg.addEventListener('pointerdown', (e) => { e.preventDefault(); dg.classList.remove('hit'); void dg.offsetWidth; dg.classList.add('hit'); onDodge(i); }); });
  // teclado para probar en computadora: flechas + espacio (jugador 1), WASD + Enter (jugador 2)
  const keys = {}; const kd = (e) => { keys[e.key] = e.type === 'keydown'; if (!e.repeat) { const dn = e.type === 'keydown' ? 1 : 0; if (e.key === ' ' && hs[0] != null) onPush(hs[0], dn); if (e.key === 'Enter' && hs[1] != null) onPush(hs[1], dn); if (dn && e.key === 'Shift' && hs[0] != null) onDodge(hs[0]); if (dn && e.key === 'q' && hs[1] != null) onDodge(hs[1]); }
    const ax = (a, b) => (keys[b] ? 1 : 0) - (keys[a] ? 1 : 0); if (hs[0] != null) onStick(hs[0], ax('ArrowLeft', 'ArrowRight'), ax('ArrowUp', 'ArrowDown')); if (hs[1] != null) onStick(hs[1], ax('a', 'd'), ax('w', 's')); };
  addEventListener('keydown', kd); addEventListener('keyup', kd); document.getElementById('fzov').appendChild(box);
  return { cd: (i, k, ch, dk, peligro) => { const b = btns[i]; if (b) { b.style.setProperty('--cd', Math.round(k * 360) + 'deg'); b.classList.toggle('wait', k < 1); b.style.setProperty('--ch', (ch || 0).toFixed(2)); b.classList.toggle('chg', (ch || 0) > .05); b.classList.toggle('full', (ch || 0) >= 1);
      const hint = b.querySelector('small'), msg = k < 1 ? 'Recargando' : ch >= 1 ? '¡Suelta!' : ch > .05 ? 'Cargando' : 'Toca o mantén';
      if (hint.textContent !== msg) hint.textContent = msg; }
      const d = dbtns[i]; if (d) {
        if (d._alerta !== peligro) {
          d._alerta = peligro;
          d.style.outlineOffset = '3px';
          d.style.outline = peligro ? '5px solid #ffdf51' : '';
          d.style.setProperty('--bc', peligro ? '#168976' : '');
        }
        d.style.setProperty('--cd', Math.round((dk == null ? 1 : dk) * 360) + 'deg'); d.classList.toggle('wait', dk != null && dk < 1); } }, off: () => { box.remove(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); const w = box._wl || []; for (let k = 0; k < w.length; k += 2) { removeEventListener('pointermove', w[k]); removeEventListener('pointerup', w[k + 1]); } } };
};

// sal que vuela de la mano al ring (shio-maki)
const throwSalt = (st, from, to) => { const TH = T(); for (let k = 0; k < 34; k++) { const m = new TH.Mesh(new TH.BoxGeometry(.05, .05, .05), new TH.MeshBasicMaterial({ color: 0xffffff })); m.position.copy(from); st.s.add(m);
    const tt = rnd(.55, .9), tgt = to.clone().add(new TH.Vector3(rnd(-.9, .9), 0, rnd(-.9, .9))), v = tgt.clone().sub(from).divideScalar(tt); v.y = (tgt.y - from.y) / tt + 4.9 * tt; const t0 = performance.now(); let land = false;
    st.fx.push({ obj: m, upd: (now, dt) => { if (!land) { m.position.addScaledVector(v, dt); v.y -= 9.8 * dt; m.rotation.x += dt * 9; if (m.position.y <= TOP + .02) { m.position.y = TOP + .02; land = true; } } return now - t0 < 2600; } }); }
  st.burst(from.clone(), ['#ffffff', '#fff6e0'], 10, { spd: 2, size: .25, g: 4 }); };
const dust = (st, at, n = 14, s = 1) => st.burst(at.clone().setY(TOP + .1), ['#e6cd98', '#fff3d6', '#c9a46a'], n, { spd: 2.6 * s, size: .5 * s, g: 3, up: .5, life: 650 });

// La esquiva automática compara el espacio que dejará cada paso lateral.
// Si la palanca está inclinada, el jugador siempre conserva su dirección.
const huecoSumo = (p,q,P) => {
  const {x,z} = p.mon.position;
  const fx = q.mon.position.x-x, fz = q.mon.position.z-z;
  const l = Math.hypot(fx,fz) || 1, r = Math.hypot(x,z);
  let mejor = -Infinity, salida;
  for (const lado of [-1,1]) {
    let dx = -lado*fz/l, dz = lado*fx/l;
    if (r > R-1.2) { dx -= .6*x/r; dz -= .6*z/r; }
    const paso = 1.87/(Math.hypot(dx,dz) || 1);
    const tx = x+dx*paso, tz = z+dz*paso;
    const borde = R-Math.hypot(tx,tz);
    let valor = borde < 0 ? 5*borde - 2 : Math.min(1.6,borde);
    for (const otro of P) if (otro !== p && otro !== q && otro.alive && !otro.girando) {
      const pos = otro.mon.position;
      valor -= 1.8*Math.max(0,1.5-Math.hypot(tx-pos.x,tz-pos.z));
    }
    if (valor > mejor) { mejor = valor; salida = [dx,dz]; }
  }
  return salida;
};
// La marca del suelo y el árbitro usan la misma distancia y margen de empate.
const ventajaSumo = P => {
  let mejor = Infinity;
  for (const p of P) if (p.alive) mejor = Math.min(mejor,Math.hypot(p.mon.position.x,p.mon.position.z));
  return mejor;
};
// La hoja concede potencia solo al iniciar el empujón. No modifica
// las colisiones que ya están resueltas ni la fuerza de los contraataques.
const arceActivo = reloj => reloj>=2 && reloj<21 && (reloj-2)%6<2.6;
const empujeArce = (reloj,pos) => arceActivo(reloj) && pos.x*pos.x+pos.z*pos.z<=1.55*1.55;
const avisoArce = t => {
  const falta=2+Math.ceil((t-2)/6)*6-t;
  return t<20 && falta>0 && falta<1.2 ? 1-falta/1.2 : 0;
};
// Plantar los pies en un arce encendido absorbe el primer golpe de
// cada floración. Consumirlo al chocar evita invulnerabilidad y empates.
const florece = t => Math.floor((t-2)/6);
const apoyoArce = (t,p) => empujeArce(t,p.mon.position) && p.defensa!==florece(t) &&
  !p.dash && !p.dodge && !p.stum && !p.chg && p.aim==null &&
  Math.hypot(...p.in)<.32 && Math.hypot(p.v.x,p.v.y)<1.35;
const arceDohyo = (st,sc,reducir) => {
  const TH=T(), C=X();
  const hoja = (g,x,y,lado,angulo) => {
    g.save(); g.translate(x,y); g.rotate(angulo);g.scale(lado/100,lado/100);
    g.fillStyle='#df4a0b';g.strokeStyle='#762e2c';g.lineWidth=2.5;
    g.beginPath();g.moveTo(0,21);
    for(const [a,b] of [[-31,32],[-19,18],[-48,12],[-27,5],[-40,-24],[-14,-13],[0,-48],[14,-13],[40,-24],[27,5],[48,12],[19,18],[31,32]])g.lineTo(a,b);
    g.closePath();g.fill();g.stroke();
    g.strokeStyle='#ffcd53';g.lineWidth=3;
    for(const [a,b] of [[-32,12],[-24,-8],[0,-28],[24,-8],[32,12],[0,45]]) {
      g.beginPath();g.moveTo(0,15);g.lineTo(a,b);g.stroke();
    }
    g.restore();
  };
  const dibujo = C.canvasTex(256,256,g=>{
    const gr=g.createRadialGradient(128,128,50,128,128,128);
    gr.addColorStop(0,'#ffe578');gr.addColorStop(.86,'#ffb938');gr.addColorStop(1,'#b53a13');
    g.fillStyle=gr;g.beginPath();g.arc(128,128,127,0,2*Math.PI);g.fill();
    g.lineWidth=4;g.strokeStyle='#fffcc8';g.beginPath();g.arc(128,128,117,0,2*Math.PI);g.stroke();
    for(let k=0;k<20;k++){
      g.save();g.translate(128,128);g.rotate(k*Math.PI/10);
      g.beginPath();g.moveTo(0,-97);g.lineTo(5,-106);g.lineTo(0,-114);g.lineTo(-5,-106);
      g.fillStyle=k%2?'#8d201c':'#fffad7';g.fill();g.restore();
    }
    hoja(g,128,123,177,.12);
  });
  const disco = new TH.Mesh(new TH.PlaneGeometry(3.1,3.1),new TH.MeshBasicMaterial({
    map:dibujo,transparent:true,opacity:.56,depthWrite:false
  }));
  disco.rotation.x=-Math.PI/2; disco.position.y=TOP+.031; sc.add(disco);
  const aro = new TH.Mesh(new TH.RingGeometry(1.45,1.55,64),
    new TH.MeshBasicMaterial({color:0xfff1c1,depthWrite:false,transparent:true}));
  aro.rotation.x=-Math.PI/2; aro.position.y=TOP+.043;
  aro.visible=false; sc.add(aro);
  const hojas = new TH.InstancedMesh(new TH.PlaneGeometry(.49,.49),new TH.MeshBasicMaterial({
    map:C.canvasTex(64,64,g=>hoja(g,32,32,60,0)),alphaTest:.5,side:2
  }),96);
  const pose = new TH.Object3D();
  // La corona se abre alrededor del suelo sin cruzar las caras o las manos.
  const brotes=new TH.InstancedMesh(hojas.geometry,hojas.material,28);
  const tono=new TH.Color();
  for(let i=0;i<28;i++)brotes.setColorAt(i,tono.setHex(i%2===1?0xffbf88:0xffffaf));
  brotes.frustumCulled=false;sc.add(brotes);sc.userData.kUp?.add(brotes);
  hojas.frustumCulled=false;
  const mover = t=>{
    for(let i=0;i<96;i++){
      const a=i*2.398, k=i%4 ? 4.64+Math.sin(i)*.28 : 3.64;
      pose.position.set(k*Math.cos(a),TOP+.02,k*Math.sin(a));
      pose.rotation.set(-Math.PI/2,0,a*5);
      if (i%4===0) {
        const y=(i*.618+7.8-(t%12)*.65)%6;
        pose.position.y+=y;
        pose.position.x+=Math.sin(t*1.6+i)*.56;
        pose.rotation.set(t+i,a,t*2);
      }
      pose.updateMatrix();hojas.setMatrixAt(i,pose.matrix);
    }
    hojas.instanceMatrix.needsUpdate=true;
  };
  mover(0);sc.add(hojas);sc.userData.kUp?.add(hojas);
  if(!reducir) st.upd.push(mover);
  if(G.FZ_FX2) {
    const b=G.FZ_FX2.B();
    for(const lado of [-1,1]) for(const fondo of [-1,1]){
      const x=lado*6.55,z=fondo*5.6;
      b.seg([x,0,z],[x-.46,2.5,z],.4,.22,0x682c30);
      for(let j=0;j<12;j++){
        const a=j*2.398, r=2-j*.115, h=2.8+j*.134;
        const u=x-.46+r*Math.cos(a),v=z+.83*r*Math.sin(a);
        b.seg([x-.35,2,z],[u,h,v],.18,.06,0x722c25);
        b.add('ico',u,h,v,2.3,1.54,2.4,[0xc72b16,0xffab15,0xed6218,0xa91e12][j%4]);
      }
    }
    sc.add(b.mesh({cast:false,noise:.04}));
  }
  return reloj=>{
    const aviso=avisoArce(reloj), activo=arceActivo(reloj);
    aro.visible=activo || aviso>0;
    if (aro.visible) {
      aro.scale.setScalar(activo || reducir ? 1 : 1+.85*(1-aviso)**2);
      aro.material.opacity=activo?1:.5+aviso*.5;
      aro.material.color.setHex(activo ? 0xfffa92 : 0xffdda0);
    }
    brotes.visible=activo||aviso>0;
    if (brotes.visible) {
      const fase=reducir?0:activo?(reloj-2)%6:aviso-1;
      for(let j=0;j<28;j++){
        const k=2*Math.PI*j/28, a=k+.55*fase;
        const r=1.83+(activo ? .12:(1-aviso)*1.35)+.105*Math.sin(7*k+fase*4);
        pose.position.set(r*Math.cos(a),TOP+.052,r*Math.sin(a));
        pose.rotation.set(-Math.PI/2,0,-a+Math.PI/2);
        pose.scale.setScalar((j%2 ? .74:.95)*(activo?1:.78));
        pose.updateMatrix();brotes.setMatrixAt(j,pose.matrix);
      }
      pose.scale.setScalar(1);
      brotes.instanceMatrix.needsUpdate=true;
    }
    disco.material.opacity=activo?1:.44;
    disco.material.color.setHex(arceActivo(reloj)?0xfff4ad:0xd65a3c);
  };
};
// ===================== ¡Hakkeyoi! Gran Sumo =====================
MINI.sumo = { noFace: true, n: '¡Hakkeyoi! Gran Sumo', e: '相撲', d: 'Gana más combates en tres rondas. Empuja en la dirección de la flecha y esquiva cuando veas la roja.', how: () => 'Toca para empujar · Esquiva la flecha roja',
  run: async (S0) => {
    const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#2a1a3a', '#6a4a5a', '#d9a86a'); st.setScene(sc); const n = S0.pl.length, A2 = S2();
    sc.fog = new TH.Fog(0x4a3040, 26, 70); const reducir = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const hall = buildHall(sc, st, reducir); if (S3on() && !reducir) sumoDeco(st, sc);
    const arce = st.edicion==='g:sumo' && arceDohyo(st,sc,reducir);
    const ref = gyoji(); ref.scale.setScalar(.55); ref.position.set(0, TOP, -(R + .55)); sc.add(ref);
    const P = []; for (let i = 0; i < n; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.45); sc.add(mon); mon.userData.tagY = 1.82;
      const ring = new TH.Mesh(new TH.RingGeometry(.55, .7, 32), new TH.MeshBasicMaterial({ color: C.COLS[i], transparent: true, opacity: .85, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03;
      P.push({ mon, ring, v: new TH.Vector2(), in: [0, 0], alive: true, cpu: G.FZ_CPU(S0.pl[i]), pts: 0, wins: 0, cd: 0, dash: 0, grip: 1.2, hit: null, touch: {}, iq: G.FZ_K(G.FZ_CPU(S0.pl[i]), 'g', rnd(.55, .95)), think: 0, aim: null, fly: null, chg: null, dcd: 0, dodge: 0, stum: 0, pow: 1 }); }
    marcas(TH, sc, P);
    // El blanco se dibuja sobre la arena y se ajusta a la distancia del líder.
    const diana = new TH.Mesh(new TH.RingGeometry(.94,1,64),new TH.MeshBasicMaterial({
      color:0xffef84,transparent:true,opacity:.9,depthWrite:false
    }));
    diana.rotation.x = -Math.PI/2; diana.position.y = TOP+.04; diana.visible = false; sc.add(diana);
    const surco = new TH.PlaneGeometry(.19,1);
    for (const p of P) {
      const pista = p.pista = new TH.Mesh(surco,new TH.MeshBasicMaterial({
        color:0xf14d2d,transparent:true,opacity:.65,depthWrite:false
      }));
      pista.rotation.x = -Math.PI/2; pista.position.y = .055;
      pista.visible = false; p.base.add(pista);
    }
    let clock = 0;
    const has = (p, a) => p.mon.userData.has && p.mon.userData.has(a);
    const startPos = (i) => { if (n === 2) return [i ? 1.55 : -1.55, 0]; const a = i / n * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * 1.7, Math.sin(a) * 1.7]; };
    const reset = () => P.forEach((p,i) => {
      const [x,z] = startPos(i);
      p.mon.position.set(x, TOP, z); p.base.position.copy(p.mon.position);
      p.base.visible = p.ring.visible = true; p.onda.visible = p.punta.visible = false;
      p.mon.rotation.set(0, Math.atan2(-x, -z), 0, 'YXZ');
      p.pista.visible = p.lider = false;
      p.girando = false; p.recoil = p.noticeT = p.ondaT = 0; p.lado = 0; p.foco = p.mon.rotation.y; p.notice = ''; p.gripMsg = false;
      p.v.set(0,0); p.in = [0,0]; p.alive = p.mon.visible = true;
      p.cd = p.dash = p.dcd = p.dodge = p.stum = 0;
      p.grip = 1.2; p.defensa=-1; p.touch = {}; p.pow = 1; p.ready = -9; p.think = .35;
      p.early = p.hit = p.fly = p.chg = p.aim = p.hk = null;
      if (p.glow) p.glow.visible = false;
    });
    const tg = F.tags(st, P.map(p => p.mon), 'sm');
    // Elegir al que ya fijó una trayectoria de choque, aunque otro esté más cerca.
    const amenaza = p => {
      const a = p.mon.position;
      let primera = Infinity, rival = -1;
      for (let j = 0; j < P.length; j++) {
        const q = P[j];
        if (q === p || !q.alive) continue;
        // En multijugador local, usar solo la flecha de carga ya visible.
        // La CPU nunca lee las intenciones de la persona que lleva la palanca.
        const cargaVisible = !p.cpu && q.chg && q.punta?.visible;
        if (q.aim == null && !cargaVisible) continue;
        const plazo = q.aim ?? Math.max(.05,carga - q.chg.t);
        if (plazo >= primera) continue;
        const x = a.x - q.mon.position.x, z = a.z - q.mon.position.z;
        const angulo = q.aim == null ? q.base.rotation.y : q.ruta;
        const dx = Math.sin(angulo), dz = Math.cos(angulo);
        const avance = x*dx + z*dz;
        if (avance > 0 && avance < 3.4 && Math.abs(x*dz - z*dx) < 1.05) {
          primera = plazo; rival = j;
        }
      }
      return rival;
    };
    const label = i => {
      const p = P[i];
      if (!p.alive) return '';
      const id = (p.cpu ? '' : 'J' + (i+1) + ' · ') + C.esc(S0.pl[i].name);
      if (!live) return id + ' · ' + p.wins;
      const peligro = !p.cpu && !p.stum && !p.dash && !p.dcd && !p.girando && amenaza(p) >= 0;
      const aviso = p.aim != null ? '¡Cuidado!' : p.counterArc.visible ? '¡Empuja!'
        : peligro ? '¡Esquiva!' : p.noticeT > 0 ? p.notice : p.chg?.t >= carga ? '¡Suelta!'
        : arce && !p.cpu && apoyoArce(clock,p) ? '¡Apoyo!'
        : arce && !p.cpu && !p.cd && !p.chg && !p.stum && empujeArce(clock,p.mon.position) ? '¡Empuja!'
        : p.gripMsg ? '¡Al centro!' : p.lider ? 'Centro' : '';
      if (aviso) {
        const fondo = p.aim != null || peligro || p.gripMsg ? '#a92717' : '#066357';
        return (p.cpu ? '' : 'J' + (i+1) + ' ') + '<b style="background:'+fondo+';color:#fff;border-radius:.6em;padding:0 .45em">'+aviso+'</b>';
      }
      return id + ' · ' + p.wins;
    };
    const avisar = (p, texto, dur = .5) => { p.notice = texto; p.noticeT = dur; };
    const showPts = () => {
      P.forEach((p,i)=>{
        tg.set(i,label(i));
        tg.guia?.(i,p.alive && p.chg ? p.chg.t/carga : null,.9,1);
        if(p.alive)tg.cara?.(i,S0.pl[i],p.stum>0||p.gripMsg?'susto':p.noticeT>0?'alegria':
          p.aim!=null||p.chg||p.dash>0?'atento':'reposo');
      });
      tg.place();
    };
    const camAt = new TH.Vector3(0, TOP + .62, 0), centro = new TH.Vector3();
    let live = false, boost = 1, golpe = 0, radioCam=0;
    const tactil=P.some(p=>!p.cpu);
    const camF = dt => {
      centro.set(0,0,0); let total = 0;
      for (const p of P) if (p.alive) { centro.add(p.mon.position); total++; }
      if (total) centro.multiplyScalar(.82/total);
      // Reservar el primer plano para los botones sin ocultar al jugador.
      if (st.cam && !st.portrait && tactil) centro.z+=.52;
      centro.y = TOP + .62;
      camAt.lerp(centro, 1-Math.exp(-dt*6));
      let ancho = 0, spread = 0;
      for (const p of P) if (p.alive || (p.fly && p.fly.t < .23)) {
        const v = p.mon.position;
        ancho = Math.max(ancho, Math.abs(v.x-camAt.x));
        spread = Math.max(spread, Math.hypot(v.x-camAt.x,v.z-camAt.z));
      }
      // Acompañar el choque sobre el eje de la cámara sin vibración al azar.
      golpe = Math.max(0,golpe-dt);
      const pulso = reducir ? 0 : .48*Math.sin(Math.PI*golpe/.35);
      // Abrir enseguida cuando salen despedidos. Acercarse con calma al
      // trabar los brazos para no perseguir cada paso del forcejeo.
      radioCam=!dt||reducir?spread:radioCam+(spread-radioCam)*(1-Math.exp(-dt*(spread>radioCam?14:3.2)));
      const radio=Math.max(spread-.17,radioCam);
      const borde=Math.max(0,radio-2.65);
      G.FZ_FIT(st,camAt,4.68+radio*.835+borde*.34-pulso*.56,3.92+radio*.69+borde*.24,
        Math.max(1.82,ancho+1.02),camAt.z+.37);
    };
    const stomp = async (p) => { if (has(p, 'shiko')) C.act(p.mon, 'shiko', 2.2); else C.act(p.mon, 'jump', 1.2); await sleep(610); if (st.s !== sc || st.dead) return; if (!reducir) dust(st, p.mon.position, 7); C.tone(70, 0, .35, 'sine', .35, 40); K.noise && C.ac() && K.noise(0, .12, .18, 300); };
    // ---------- intro cinematográfica ----------
    reset(); st.look(new TH.Vector3(0, 3, 0), 22, 12); st.camP.copy(st.camT);
    let skip = reducir; const skipEl = document.createElement('button'); skipEl.className = 'fz-skip'; skipEl.textContent = 'Saltar'; skipEl.onclick = () => { skip = true; skipEl.remove(); }; document.getElementById('fzov').appendChild(skipEl);
    const wait = async (ms) => { const t0 = performance.now(); while (!skip && performance.now() - t0 < ms) await sleep(50); };
    if (!skip) { const orbit = (t) => { const a = (t - 3) * .20; st.camT.set(Math.sin(a) * 15, 7.5, Math.cos(a) * 15); st.camAt.set(0, TOP + 1, 0); }; let ot = 0; const ou = (t, dt) => { ot += dt; if (!skip && ot < 4.2) orbit(ot); }; st.upd.push(ou);
      A2.drum && A2.drum(); hall.cheer(.6); A2.crowd && A2.crowd(1); C.banner(arce ? '<b class="big">Festival de los arces</b>' : '<b class="big">Gran Torneo de Sumo</b>', 1800, 'cd'); await wait(1640);
      if (!skip) C.banner('Tanuki gyōji dice «¡Sácalos del círculo!»', 1150);
      await wait(1310); const k = st.upd.indexOf(ou); if (k >= 0) st.upd.splice(k, 1); }
    hall.roof.visible = false;
    if (!skip) { for (const [i, p] of P.entries()) { if (skip) break; st.look(p.mon.position.clone().setY(TOP + .9), 3.6, 1.4); await wait(380); if (skip) break;
        const hand = p.mon.position.clone().add(new TH.Vector3(0, 1.3, 0)); throwSalt(st, hand, new TH.Vector3(0, TOP, 0).lerp(p.mon.position, .5)); A2.whoosh && A2.whoosh(); C.banner(`${C.esc(S0.pl[i].name)} lanza la sal`, 710); await wait(410); if (skip) break; stomp(p); await wait(720); } }
    skipEl.remove();
    const carga = .56; // unos 970 ms con SLOW y el ritmo de Fiesta
    const off = pads(S0.pl, (i, x, y) => { const len = Math.max(1, Math.hypot(x,y)); P[i].in = [x/len,y/len]; }, (i, dn) => {
      const p = P[i];
      if (dn < 0) { p.chg = p.early = null; return; }
      if (dn) {
        if (!live || clock >= 26 || !p.alive || p.girando || p.fly || p.stum > 0 || p.dodge > 0 || p.chg) return;
        if (p.cd <= 0) p.chg = { t:0, perf:clock - (p.ready ?? -9) < .28 };
        else if (p.cd <= .30 * SLOW) p.early = { held:true };
      } else if (p.early) p.early.held = false;
      else if (p.chg) {
        const c = p.chg; p.chg = null; push(i, Math.min(1, c.t / carga), c.perf);
      }
    }, i => dodge(i));
    // aura de carga alrededor del luchador
    P.forEach((p, i) => { const g = new TH.Mesh(new TH.RingGeometry(.75, .85, 40), new TH.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: .95, depthWrite: false, side: 2 })); g.rotation.x = -Math.PI / 2; g.position.y = .06; g.visible = false; p.base.add(g); p.glow = g; });
    const nearest = (i, maxD = 99) => { const pos = P[i].mon.position; let best = -1, bd = maxD; P.forEach((q, k) => { if (k === i || !q.alive || q.girando || q.fly) return; const d = q.mon.position.distanceTo(pos); if (d < bd) { bd = d; best = k; } }); return best; };
    // El arco y el giro comparten exactamente las condiciones del utchari.
    const counter = i => {
      const p = P[i], pos = p.mon.position;
      if (!p.alive || p.girando || p.fly || p.stum > 0 || p.grip >= 1.15 || Math.hypot(pos.x,pos.z) <= R-.9) return -1;
      const q = nearest(i,1.55);
      if (q<0 || P[q].girando || P[q].dodge) return -1;
      return q;
    };
    P.forEach(p => {
      const arc = new TH.Mesh(new TH.RingGeometry(.76,.91,36,1,.3,Math.PI*1.56),
        new TH.MeshBasicMaterial({color:0x066357,side:TH.DoubleSide,depthWrite:false}));
      const rim = new TH.Mesh(new TH.RingGeometry(.81,.87,36,1,.3,Math.PI*1.56),
        new TH.MeshBasicMaterial({color:0xffed70,side:TH.DoubleSide}));
      rim.position.z = .012; arc.add(rim);
      arc.position.y = .085; arc.rotation.x = -Math.PI/2; arc.visible = false;
      p.base.add(arc); p.counterArc = arc;
    });
    // Fijar la dirección al enseñar el aviso. Quien esquiva puede salir del camino.
    const rumbo = i => {
      const p = P[i], pos = p.mon.position;
      if (p.aim != null) return p.ruta;
      let [dx,dz] = p.in;
      if (Math.hypot(dx,dz) < .32) {
        const q = nearest(i);
        if (q < 0) return null;
        dx = P[q].mon.position.x - pos.x; dz = P[q].mon.position.z - pos.z;
      }
      return Math.atan2(dx,dz);
    };
    const cancelar = p => {
      p.aim = p.chg = p.early = null; p.think = .36;
      p.glow.visible = p.punta.visible = p.pista.visible = false;
    };
    const impacto = (p, centro, fuerza) => {
      golpe = .35;
      if (reducir) return;
      p.ondaT = .34; p.radio = fuerza;
      p.onda.position.set(centro.x, TOP+.14, centro.z);
    };
    const rechazo = (p, rival) => {
      cancelar(p);
      const pos = p.mon.position, otro = rival.mon.position;
      p.foco = Math.atan2(otro.x-pos.x, otro.z-pos.z);
      p.recoil = .39;
      if (has(p,'hurt')) C.act(p.mon,'hurt',.38);
      else p.mon.userData.mood?.('hurt',.36);
    };
    const posar = (p, i, dt) => {
      const mon = p.mon, pos = mon.position, r = mon.rotation;
      p.ondaT = Math.max(0,p.ondaT-dt);
      p.onda.visible = p.ondaT > 0;
      if (p.onda.visible) {
        const k = 1-p.ondaT/.34;
        p.onda.scale.setScalar(1.58+p.radio*(1-(1-k)**3));
        p.onda.material.opacity = Math.min(1,(1-k)*2);
      }
      p.base.position.set(pos.x,TOP,pos.z);
      p.base.visible = p.alive;
      if (!p.alive) return;
      const listo = live && !p.girando && !p.stum && !p.dodge && !p.cd;
      if(arce){
        const firme=apoyoArce(clock,p);
        p.ring.material.color.set(firme?0x04c89a:C.COLS[i]);
        p.ring.scale.setScalar(firme?1.22:1);
      }
      p.counterArc.visible = listo && !p.cpu && counter(i) >= 0;
      if (p.counterArc.visible && !reducir) p.counterArc.rotation.z = clock*2;
      const ang = rumbo(i), aviso = p.aim != null;
      const cargaK = aviso ? 1-p.aim/p.aviso : p.chg ? Math.min(1,p.chg.t/carga) : 0;
      p.glow.visible = !p.counterArc.visible && cargaK > .03;
      if (p.glow.visible) {
        p.glow.scale.setScalar(.95 + cargaK*.28);
        p.glow.material.color.set(aviso ? 0xdb321a : cargaK === 1 ? 0x00826a : 0xf18515);
      }
      // La flecha está en el suelo, en el mismo eje que tomará el empuje.
      p.punta.visible = listo && ang != null && !p.counterArc.visible && (!p.cpu || aviso);
      p.pista.visible = p.punta.visible && (aviso || !!p.chg);
      if (p.pista.visible) {
        const dx = Math.sin(ang), dz = Math.cos(ang);
        const radial = pos.x*dx + pos.z*dz;
        // Limitar la proyección al encuentro con el borde del círculo.
        const borde = Math.sqrt(Math.max(0,radial*radial+R*R-pos.x*pos.x-pos.z*pos.z))-radial;
        const largo = Math.min(borde,2.35+1.05*cargaK);
        p.pista.visible = largo > .8;
        p.pista.position.z = (largo+.68)/2;
        p.pista.scale.y = Math.max(.01,largo-.68);
        p.pista.material.color.set(aviso ? 0xe94521 : cargaK === 1 ? 0x1ed5a1 : 0xffcc41);
        p.pista.material.opacity = .36 + .4*cargaK;
      }
      if (p.punta.visible) {
        p.base.rotation.y = ang;
        const q = nearest(i,3.4);
        const espacio = q < 0 ? 1 : Math.min(1,pos.distanceTo(P[q].mon.position)/3);
        p.punta.scale.setScalar(.36+.64*espacio);
        p.punta.position.z = (.56+.44*espacio+cargaK*.2)*Math.max(.72,espacio);
        p.punta.rotation.z = Math.PI;
        p.punta.material.color.set(aviso ? 0xff5427 : cargaK === 1 ? 0x45ffd1 : 0xffdb4d);
      }
      const sp = p.v.length();
      const cara = p.girando || p.dash || p.dodge || p.recoil > 0 || p.stum ? p.foco :
        aviso || p.chg ? ang : sp > .5 ? Math.atan2(p.v.x,p.v.y) : ang;
      if (cara != null) {
        const da = cara-r.y;
        r.y += Math.atan2(Math.sin(da), Math.cos(da))*(1-Math.exp(-dt*(p.dash ? 27 : 13)));
      }
      // Rotación rígida en el apoyo. El mezclador mantiene manos, pies y cabeza en su rig.
      const fuerza = reducir ? .28 : 1;
      const paso = p.dodge ? Math.sin(Math.PI*p.dodge/.38) : 0;
      const retro = p.recoil > 0 ? Math.sin(Math.PI*Math.sqrt(1-p.recoil/.39)) : 0;
      const peso = p.dash ? Math.min(1,p.dash/.18)*.16
        : p.dodge ? .065 : cargaK ? -.115*cargaK : Math.min(sp*.018,.063);
      r.x += ((peso-.22*retro)*fuerza-r.x)*(1-Math.exp(-dt*23));
      r.z += (p.lado*paso*.145*fuerza-r.z)*(1-Math.exp(-dt*18));
      p.recoil = Math.max(0,p.recoil-dt);
    };
    // Utchari. Ambos pies describen arcos opuestos alrededor del punto de agarre.
    // Resolverlo con dos impulsos enfrentados producía un segundo choque involuntario.
    const giros = [];
    const girar = (p,q) => {
      const a = p.mon.position, b = q.mon.position;
      cancelar(p); cancelar(q);
      for (const ficha of [p,q]) {
        ficha.girando = true; ficha.recoil = ficha.dash = 0; ficha.v.set(0,0);
        ficha.ring.visible = true; ficha.gripMsg = false;
      }
      p.cd = p.recovery = 1.3; p.grip = 1.2;
      avisar(p,'¡Giro!',.68); A2.whoosh?.();
      giros.push({ p,q,x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,dx:(a.x-b.x)*.5,dz:(a.z-b.z)*.5,t:0 });
    };
    const moverGiros = dt => {
      for (let j=giros.length-1; j>=0; j--) {
        const g = giros[j], {p,q} = g;
        g.t = Math.min(1,g.t+dt/.34);
        const a = g.t*g.t*(3-2*g.t)*Math.PI;
        const x = g.dx*Math.cos(a)-g.dz*Math.sin(a), z = g.dx*Math.sin(a)+g.dz*Math.cos(a);
        p.mon.position.set(g.x+x,TOP,g.z+z); q.mon.position.set(g.x-x,TOP,g.z-z);
        p.foco = Math.atan2(-x,-z); q.foco = Math.atan2(x,z);
        if (g.t < 1) continue;
        const pos = q.mon.position, d = Math.hypot(pos.x,pos.z) || 1;
        p.girando = q.girando = false; p.v.set(-pos.x/d*3,-pos.z/d*3);
        q.v.set(pos.x/d*8*boost,pos.z/d*8*boost);
        q.stum = .52; rechazo(q,p);
        q.hit = {by:P.indexOf(p),t:clock,utch:true};
        impacto(p,pos,2.6); hall.cheer(1.2); C.sfx.bump();
        giros.splice(j,1);
      }
    };
    const aguantar = (p,px,pz) => {
      p.defensa=florece(clock);
      p.v.x=px+(p.v.x-px)*.52;p.v.y=pz+(p.v.y-pz)*.52;
      p.stum=0; avisar(p,'¡Firme!',.66);
      if(!p.cpu)C.tone(364,0,.16,'triangle',.07,640);
      if(!reducir)st.burst(p.mon.position.clone().setY(TOP+.42),['#abe856','#76efca','#fffaca'],10,{life:380,spd:1.8,size:.19});
    };
    const push = (i, ch = 0, perf = false) => {
      const p = P[i];
      if (!live || clock >= 26 || !p.alive || p.girando || p.fly || p.cd > 0 || p.stum > 0 || p.dodge > 0) return;
      const pos = p.mon.position, a = rumbo(i);
      if (a == null) return;
      p.foco = a; p.recoil = 0;
      const dx = Math.sin(a), dz = Math.cos(a);
      // utchari: aguantando en la orilla con el rival pegado, ¡lo volteas y lo sacas!
      if (!p.cpu) { K.tacto?.buzz?.('game','down'); K.tacto?.buzz?.('game','click'); }
      const q = counter(i);
      if (q >= 0) { girar(p,P[q]); return; }
      const festival = arce && empujeArce(clock,pos);
      const pw = (1 + ch * .65) * (perf ? 1.12 : 1) * (festival ? 1.18 : 1); p.pow = pw;
      p.v.multiplyScalar(.35);
      p.v.x += dx * (6.4 * boost * pw); p.v.y += dz * (6.4 * boost * pw); p.dash = .38 + ch * .12; p.cd = p.recovery = .77 + ch * .23; A2.whoosh?.();
      if (!reducir) dust(st,pos,4 + Math.floor(ch*4),.6);
      if (festival) {
        avisar(p,'¡Arce!');
        if (!reducir) st.burst(pos.clone().setY(TOP+.5), ['#ef5921','#ffc325'],7,{spd:1.4,size:.17,life:410});
      } else if (ch > .6) avisar(p,'¡Con fuerza!');
      else if (perf) { avisar(p,'¡Perfecto!'); C.tone(880,0,.12,'triangle',.05); }
      if (has(p,'push')) C.act(p.mon, 'push', .56);
      else p.mon.userData.mood?.('effort',.45);
    };
    // esquiva (henka): paso rápido de lado; si el rival te embiste en ese momento, se va de largo
    const dodge = (i) => { const p = P[i]; if (!live || clock >= 26 || !p.alive || p.girando || p.fly || p.dcd > 0 || p.stum > 0 || p.dash > 0) return; const pos = p.mon.position, enRuta = amenaza(p), q = enRuta >= 0 ? enRuta : nearest(i);
      let sx, sz; if (Math.hypot(p.in[0], p.in[1]) > .3) { sx = p.in[0]; sz = p.in[1]; } else if (q >= 0) {
        [sx,sz] = huecoSumo(p,P[q],P);
      } else { sx = -pos.x; sz = -pos.z; }
      const sl = Math.hypot(sx, sz) || 1; p.v.set(sx / sl * 7.5, sz / sl * 7.5); p.dodge = .38; p.dcd = 1.6;
      p.foco = p.mon.rotation.y;
      p.lado = Math.sign(sz * Math.sin(p.foco) - sx * Math.cos(p.foco)) || 1;
      if (!p.cpu) { K.tacto?.buzz?.('pop','down'); K.tacto?.buzz?.('pop','click'); }
      cancelar(p); A2.whoosh?.(); if (!reducir) dust(st,pos,4,.5);
    };
    // ---------- combates ----------
    const BOUTS = 3;
    const ronda = document.createElement('div');
    ronda.className = 'fz-sumo-ronda';
    document.getElementById('fzov').appendChild(ronda);
    try {
    for (let b = 0; b < BOUTS; b++) {
      let quedan = -1, final = false, encendido=false, avisando=false; clock = golpe = giros.length = 0;
      if(arce) arce(0);
      ronda.textContent = 'Combate ' + (b + 1) + ' de ' + BOUTS;
      if (b > 0) { reset(); showPts(); camAt.set(0,TOP+.62,0); camF(0); await C.banner(`Combate ${b + 1} de ${BOUTS}`, 900); hall.cheer(.4); P.forEach(p => stomp(p)); await sleep(900); }
      P.forEach(p => { if (has(p, 'squat')) C.act(p.mon, 'squat', 1.14); });
      camAt.set(0, TOP + .62, 0); camF(0);
      ref.userData.fan && (ref.userData.fan.rotation.z = .9); await C.banner('<b>Prepara el empujón…</b>', 900, 'cd'); C.sfx.go(); showPts(); ref.userData.fan && (ref.userData.fan.rotation.z = -.6); A2.crowd && A2.crowd(1); hall.cheer(.5);
      C.banner('<b class="big">¡Ya!</b>', 700, 'cd'); live = true; boost = 1; const outs = []; let late = false;
      await F.runLoop(st, (t, dt) => { clock = t; dt *= SLOW; // Mario: un poco más lento para que los combates duren más
        const seg = Math.max(0, Math.ceil(26 - t));
        if(arce) arce(t);
        const activo = arce && arceActivo(t);
        const avisa = !!arce && avisoArce(t)>0;
        if (!final && (seg !== quedan || encendido !== activo || avisa !== avisando)) {
          avisando=avisa;
          if (activo && !encendido) { A2.drum?.(); hall.cheer(.37); }
          encendido = activo;
          quedan = seg;
          const titulo = avisa ? '¡Ve al arce!' : activo ? '¡Empuja o resiste!' : seg <= 5 ? '¡Gana el centro!' : seg > 21 ? 'Saca al rival' : 'Combate';
          ronda.innerHTML = '<b style="color:#ffdc82">' + (b + 1) + '/' + BOUTS +
            '</b> · ' + titulo + ' · <b style="color:' + (seg <= 5 ? '#ffb282' : '#acf2e8') + '">' + seg + ' s</b>';
        }
        if (!final && t > 18 && !late) { late = true; boost = 1.22; C.banner('¡Empujones más fuertes!', 1100); }
        P.forEach((p, i) => { const pos = p.mon.position; const cd0 = p.cd; p.cd = Math.max(0, p.cd - dt); if (cd0 > 0 && p.cd <= 0) p.ready = t; p.dash = Math.max(0, p.dash - dt); if (!p.dash) p.pow = 1; p.dcd = Math.max(0, p.dcd - dt); p.dodge = Math.max(0, p.dodge - dt); p.stum = Math.max(0, p.stum - dt);
          p.noticeT = Math.max(0,p.noticeT-dt);
          if (p.early && p.cd <= 0) {
            const held = p.early.held; p.early = null;
            if (p.alive && !p.stum) {
              if (held) p.chg = {t:0, perf:true};
              else push(i);
            }
          }
          if (p.chg) {
            const antes = p.chg.t;
            p.chg.t += dt;
            if (antes < carga && p.chg.t >= carga) C.tone(690,0,.09,'sine',.035,925);
            if (p.chg.t > .91) { const c = p.chg; p.chg = null; push(i,1,c.perf); }
          }
          const chk = p.chg ? Math.min(1, p.chg.t / carga) : 0;
          off.cd(i, 1 - p.cd / (p.recovery || 1), chk, 1 - p.dcd / 1.6,
            !p.cpu && p.alive && !p.stum && !p.dash && !p.dcd && !p.girando && amenaza(p) >= 0);
          if (p.fly) {
            const f = p.fly; f.t += dt;
            const u = Math.min(1,f.t/.75), k = 1-(1-u)**1.35;
            pos.x = f.x + f.dx*k; pos.z = f.z + f.dz*k;
            pos.y = TOP*(1-u*u) + (reducir ? .3 : .84)*Math.sin(Math.PI*u);
            p.mon.rotation.z = (reducir ? 0 : .19)*f.lado*Math.sin(Math.PI*u);
            p.mon.rotation.x *= Math.exp(-dt*9);
            if (u === 1 && !f.land) {
              f.land = true;
              if (!reducir) st.burst(pos.clone(), ['#efd698','#ebae66'],6,{spd:2,size:.35,g:4,life:360});
              C.tone(100,0,.19,'sine',.13,48);
            }
            // Al concluir la caída deja de participar en el autoencuadre.
            if (f.t >= .94) p.mon.visible = false;
            return;
          }
          if (!p.alive || final || p.girando || (t >= 26 && giros.length)) return;
          const d = Math.hypot(pos.x, pos.z), u = d > .001 ? [pos.x / d, pos.z / d] : [0, 0];
          if (p.cpu && t < 26) { p.think -= dt; if (p.think <= 0) { p.think = rnd(.12, .3) / p.iq;
              const foes = P.filter((q, k) => k !== i && q.alive && !q.girando && !q.fly); const q = foes.sort((a, b2) => (b2.mon.position.length() - a.mon.position.length()) * .6 + (a.mon.position.distanceTo(pos) - b2.mon.position.distanceTo(pos)))[0];
              if (q) { const qp = q.mon.position, qd = Math.hypot(qp.x, qp.z) || 1, ux = qp.x / qd, uz = qp.z / qd; let gx = qp.x - ux * .9 - pos.x, gz = qp.z - uz * .9 - pos.z; // ponerse entre el centro y el rival
                const dq = Math.hypot(qp.x - pos.x, qp.z - pos.z); if (dq < 2.4 || d < qd - .4) { gx = qp.x - pos.x; gz = qp.z - pos.z; }
                if (arce && avisa && d>1.4 && dq>1.8) {gx=-pos.x;gz=-pos.z;}
                if (arce && activo && d<1.4 && p.defensa!==florece(t) && q.dash>0) gx=gz=0;
                if (t >= 21 && dq > 1.8) {
                  // Al sonar el aviso, regresa al centro y enfréntate al que lo disputa.
                  gx = -pos.x - .27*p.v.x; gz = -pos.z - .27*p.v.y;
                  if (d < .5) { gx *= d; gz *= d; }
                }
                if (d > R - .9) { gx -= u[0] * 2.2; gz -= u[1] * 2.2; } const gl = Math.max(.46,Math.hypot(gx, gz)); p.in = [gx / gl * (.75 + .25 * p.iq), gz / gl * (.75 + .25 * p.iq)];
                if (p.aim == null && !p.stum && !p.dodge && p.cd <= 0 && dq < 2.9 && d < qd + .6 && Math.random() < p.iq * .8) { p.aim = p.aviso = rnd(.49,.65);
                  p.ruta = Math.atan2(qp.x-pos.x,qp.z-pos.z);
                  p.mon.userData.mood?.('focus',p.aviso/SLOW); } } else p.in = [-u[0] * .5, -u[1] * .5]; }
            if (p.aim != null) { p.aim -= dt; if (p.aim <= 0) { push(i,p.aviso>.62 ? .5 : 0); p.aim = null; } }
            if (p.aim == null && !p.dash && p.dcd <= 0 && Math.random() < dt * 1.4 * p.iq) { const q = nearest(i, 2.6); if (q >= 0 && P[q].dash > 0) dodge(i); }
          }
          const ac2 = p.stum > 0 ? 0 : p.aim != null ? 1 : p.chg ? 6 : 11; p.v.x += p.in[0] * ac2 * dt; p.v.y += p.in[1] * ac2 * dt; p.v.multiplyScalar(Math.pow(.09, dt));
          // aguantar en el tawara: cerca del borde y empujando hacia el centro
          const inward = -(p.in[0] * u[0] + p.in[1] * u[1]), vo = p.v.x * u[0] + p.v.y * u[1];
          // Al soltar la palanca, un principiante también puede resistir y contraatacar.
          const brace = !p.cpu && !p.dash && !p.dodge && !p.stum && Math.hypot(...p.in) < .32;
          if (d > R - .95 && (inward > .3 || brace) && p.grip > 0 && vo > 0) { const k = 1 - Math.pow(inward > .3 ? .003 : .045, dt); p.v.x -= u[0] * vo * k; p.v.y -= u[1] * vo * k; p.grip -= dt; if (!reducir && Math.random() < dt * 9) dust(st, pos, 3, .5); p.gripMsg = true; }
          else if (d < R - 1.2) { // Replegarse al centro y plantar ambos pies recupera antes el apoyo.
            const firme = d < R * .55 && !p.dash && !p.dodge && Math.hypot(p.v.x, p.v.y) < 1.3;
            p.grip = Math.min(1.2, p.grip + dt * (firme ? arce && empujeArce(t,pos) ? 1.2 : .67 : .3)); p.gripMsg = false; }
          pos.x += p.v.x * dt; pos.z += p.v.y * dt;
        });
        if (!final) moverGiros(dt);
        if (!final && b===BOUTS-1 && n-outs.length===2 &&
            P.some(p=>p.alive && Math.hypot(p.mon.position.x,p.mon.position.z)>R-1.5))
          st.toma?.preparar?.(500);
        // choques entre luchadores
        if (!final) for (let a = 0; a < n; a++) for (let c = a + 1; c < n; c++) { const A = P[a], B = P[c]; if (!A.alive || !B.alive || A.girando || B.girando) continue; const dx = A.mon.position.x - B.mon.position.x, dz = A.mon.position.z - B.mon.position.z, l = Math.hypot(dx, dz), MIN = 1.2;
          if (l < MIN + .05) { A.touch[c] = (A.touch[c] || 0) + dt; B.touch[a] = (B.touch[a] || 0) + dt; } else { A.touch[c] = 0; B.touch[a] = 0; }
          if (l < MIN && (A.dodge > 0 || B.dodge > 0)) { [[A, B, c, a], [B, A, a, c]].forEach(([D, Q, qi, di]) => { if (D.dodge > 0 && Q.dash > 0 && !Q.stum) { Q.v.multiplyScalar(1.7); Q.stum = .7; Q.dash = 0; Q.hk = { by: di, t: clock }; Q.hit = null; D.cd = 0; avisar(D, '¡Contraataca!', .68); hall.cheer(.6); X().tone(600, 0, .15, 'sine', .06, 300); } }); continue; }
          if (l < MIN && l > 0) {
            const apoyaA=arce&&B.dash>0&&apoyoArce(clock,A), apoyaB=arce&&A.dash>0&&apoyoArce(clock,B);
            const ax=A.v.x,az=A.v.y,bx=B.v.x,bz=B.v.y;
            const nx = dx / l, nz = dz / l, mA = A.dash > 0 ? 2.4 * A.pow : 1, mB = B.dash > 0 ? 2.4 * B.pow : 1, rv = (A.v.x - B.v.x) * nx + (A.v.y - B.v.y) * nz;
            if (rv < 0) { const j = -(1.55) * rv / (1 / mA + 1 / mB); A.v.x += j / mA * nx; A.v.y += j / mA * nz; B.v.x -= j / mB * nx; B.v.y -= j / mB * nz;
              if (A.dash > 0) { B.v.x -= nx * 2.6 * boost * A.pow; B.v.y -= nz * 2.6 * boost * A.pow; if (A.pow > 1.6) B.stum = .35; } if (B.dash > 0) { A.v.x += nx * 2.6 * boost * B.pow; A.v.y += nz * 2.6 * boost * B.pow; if (B.pow > 1.6) A.stum = .35; }
              const hard = -rv > 3 || A.dash > 0 || B.dash > 0; const fA = Math.atan2(nx, nz), backA = Math.cos(A.mon.rotation.y - fA) > .5, backB = Math.cos(B.mon.rotation.y - fA - Math.PI) > .5; // ¿le pegaron por la espalda?
              A.hit = { by: c, t: clock, dash: B.dash > 0, pw: B.pow, back: backA && !(A.dash > 0) }; B.hit = { by: a, t: clock, dash: A.dash > 0, pw: A.pow, back: backB && !(B.dash > 0) };
              if (hard) {
                const medio = A.mon.position.clone().add(B.mon.position).multiplyScalar(.5);
                impacto(A, medio, -rv > 7 ? 2.72 : 1.86);
                C.sfx.bump(); C.tone(175,0,.13,'sine',.15,57); hall.cheer(.25);
                if (apoyaB) aguantar(B,bx,bz); else if (A.dash) rechazo(B,A);
                if (apoyaA) aguantar(A,ax,az); else if (B.dash) rechazo(A,B);
              }
            }
            const push2 = (MIN - l) / 2; A.mon.position.x += nx * push2; A.mon.position.z += nz * push2; B.mon.position.x -= nx * push2; B.mon.position.z -= nz * push2; } }
        // Adjudicar después de todos los contactos de este paso. Al quedar una sola
        // ficha nadie sigue corriendo durante la animación de la última salida.
        const salidas = [];
        if (!final) P.forEach((p,i) => {
          if (!p.alive || p.girando) return;
          const pos = p.mon.position, d = Math.hypot(pos.x,pos.z);
          if (d <= R+.22) return;
          p.alive = false; p.outAt = t; cancelar(p);
          const ht = p.hit && t-p.hit.t < 1.2 ? p.hit : null;
          const desvio = p.hk && t-p.hk.t < 1.4 ? p.hk : null;
          const by = ht ? ht.by : desvio ? desvio.by : -1;
          const kim = !ht ? (desvio ? 'hatakikomi' : 'isamiashi')
            : ht.utch ? 'utchari' : ht.back ? 'okuridashi'
            : ht.dash && ht.pw > 1.6 ? 'tsuppari' : ht.dash && t-ht.t < .7 ? 'tsukidashi'
            : (p.touch[by] || 0) > .5 ? 'yorikiri' : 'oshidashi';
          salidas.push({ i, by, kim });
          // Abanicos en el punto donde el luchador atraviesa la cuerda.
          G.FZ_HUELLA?.(st,i,pos,'M-14 12L-11-11L0-14L11-11L14 12L6 5L0 11L-6 5Z','#e34539',7,3.12,.32,-.32);
          outs.push(i);
          const ux = pos.x/d, uz = pos.z/d;
          // Recorrer la tarima hasta el suelo, incluso en las esquinas, sin cruzar al público.
          const radio = 6.38/Math.max(Math.abs(ux),Math.abs(uz));
          p.fly = { t:0, x:pos.x, z:pos.z, dx:ux*(radio-d), dz:uz*(radio-d), lado:ux<0 ? -1 : 1 };
          if (!reducir) dust(st,pos,10,.8);
          if (has(p,'fall')) C.act(p.mon,'fall',.92);
          else p.mon.userData.mood?.('wow',.7);
        });
        if (salidas.length) {
          golpe = .35; C.sfx.fall(); A2.crowd?.(1); hall.cheer(1);
          const {i,by,kim} = salidas[0], k2 = KIM[kim];
          const nombre = j => C.esc(S0.pl[j].name);
          const anuncio = salidas.length > 1 ? salidas.map(s=>nombre(s.i)).join(' · ')+' fuera'
            : '<b>'+nombre(i)+' fuera</b><br><small>'+k2[1]+' · '+(by>=0 ? nombre(by)+' ' : '')+k2[2]+'</small>';
          C.banner(anuncio,950);
        }
        if (!final && (n-outs.length <= 1 || (t >= 26 && !giros.length))) {
          final = true; live = false;
          if (b===BOUTS-1 && salidas.length===1 && n-outs.length===1) {
            const {i,kim}=salidas[0];
            st.toma?.destacar?.('Fuera del círculo',KIM[kim][1],P[i].mon.position.clone().setY(TOP+.6),7);
          }
          P.forEach(p => { cancelar(p); p.in = [0,0]; p.v.set(0,0); p.dash = p.dodge = 0; });
        }
        diana.visible = !final && t >= 21;
        if (diana.visible) {
          const lider = ventajaSumo(P);
          diana.scale.setScalar(Math.max(.28,lider));
          for (const p of P) {
            const {x,z} = p.mon.position;
            p.lider = p.alive && Math.hypot(x,z) - lider < .01;
          }
        }
        P.forEach((p,i) => posar(p,i,dt));
        camF(dt/SLOW); showPts();
        return final && P.every(p => !p.fly || p.fly.t >= .96);
      });
      P.forEach(p => { p.counterArc.visible = p.punta.visible = false; });
      const dist = i => Math.hypot(P[i].mon.position.x,P[i].mon.position.z);
      const al = P.map((p,i)=>i).filter(i=>P[i].alive).sort((a,b)=>dist(a)-dist(b));
      const order = al.concat(outs.slice().reverse());
      const empate = (i,j) => P[i].alive === P[j].alive &&
        (P[i].alive ? Math.abs(dist(i)-dist(j)) < .01 : P[i].outAt === P[j].outAt);
      if (empate(order[0], order[1])) {
        await C.banner('¡Empate! Nadie suma victoria', 1200);
        continue;
      }
      // Los puestos iguales también suman lo mismo al desempatar el torneo.
      let puesto = 0;
      order.forEach((i,k) => {
        if (!empate(i,order[puesto])) puesto = k;
        P[i].pts += n-1-puesto + (puesto === 0 ? 1 : 0);
      });
      const w = order[0]; P[w].wins++;
      // el árbitro señala al ganador con su abanico
      const wp = P[w].mon.position; ref.lookAt(wp.x, ref.position.y, wp.z); if (ref.userData.fan) ref.userData.fan.rotation.z = 1.2; C.act(P[w].mon, 'cheer', 1.58); A2.applause && A2.applause(); hall.cheer(1);
      const giro = P[w].mon.rotation;
      const origen = Math.atan2(Math.sin(giro.y), Math.cos(giro.y));
      let tiempo = 0;
      const saludo = (t,dt) => {
        tiempo += dt;
        const u = Math.min(1,tiempo/.38);
        giro.y = origen*(1-u*u*(3-2*u));
        giro.x *= Math.exp(-dt*10); giro.z *= Math.exp(-dt*10);
        camAt.lerp(centro.copy(wp).setY(TOP+.8),1-Math.exp(-dt*6));
        if (!reducir) G.FZ_FIT(st,camAt,5,2.35,1.58,camAt.z+.32);
        showPts();
      };
      st.upd.push(saludo); showPts();
      await C.banner('¡'+C.esc(S0.pl[w].name)+' gana el combate '+(b+1)+'!', 1500);
      const idx = st.upd.indexOf(saludo); if (idx >= 0) st.upd.splice(idx,1);
      ref.rotation.set(0,0,0);
    }
    } finally {
      live = false; ronda.remove(); off.off(); tg.rm();
    }
    const podio = () => {
      P.forEach(p => { p.base.position.copy(p.mon.position); p.ring.visible = false; });
      const semi = Math.max(...P.map(p=>Math.abs(p.mon.position.x))) + 1;
      G.FZ_FIT(st,new TH.Vector3(0,TOP+.88,0),5.65,2.65,semi,.2);
    };
    // ---------- campeón: Yokozuna, lluvia de cojines ----------
    const fin = F.rankBy(n, i => P[i].wins * 100 + P[i].pts); const oro = F.primeros(fin);
    if (oro.length > 1) {
      reset();
      const otros = fin.filter(i => !oro.includes(i));
      for (const fila of [oro, otros]) fila.forEach((i, k) => {
        P[i].mon.position.set((k - (fila.length - 1)/2)*1.8, TOP, fila === oro ? 0 : -1.9);
        P[i].mon.rotation.y = 0;
        if (fila === otros) C.act(P[i].mon, 'wave', 3);
      });
      podio();
      if (reducir) oro.forEach(i => C.act(P[i].mon,'cheer',2));
      else F.celebrar(st, P, fin, 'cheer', 2.5);
      C.sfx.fan(); A2.applause && A2.applause(); hall.cheer(1.4);
      await C.banner('¡Empate en el torneo!', 2200, 'cd');
      return fin;
    }
    const champ = P[fin[0]]; reset(); { let q = 0; P.forEach((p, i) => { if (i === fin[0]) return; const x = (q++ - (n - 2) / 2) * 1.6; p.mon.position.set(x, TOP, -1.9); p.mon.rotation.y = 0; C.act(p.mon, 'wave', 3); }); }
    champ.mon.position.set(0, TOP, 0); champ.mon.rotation.y = 0; podio();
    const belt = new TH.Mesh(new TH.TorusGeometry(.62, .1, 8, 28), new TH.MeshStandardMaterial({ color: 0xffffff, emissive: 0x666655, roughness: .5 })); belt.rotation.x = Math.PI / 2; belt.position.y = .62; champ.mon.add(belt); // cuerda blanca de yokozuna (tsuna)
    C.act(champ.mon, has(champ, 'dance') ? 'dance' : 'cheer', 4); C.sfx.fan(); A2.applause && A2.applause(); hall.cheer(1.4); if (!reducir) st.confetti(new TH.Vector3(0, TOP + 4, 0), 42);
    if (!reducir) for (let k = 0; k < 12; k++) { const m = mesh(new TH.BoxGeometry(.8, .14, .8), Mt([0x7a2a3a, 0x2a3a7a, 0x8a4dd6][k % 3])); const a = rnd(0, 6.283); m.position.set(Math.cos(a) * 11, 1.5, Math.sin(a) * 11); sc.add(m);
      const tgt = new TH.Vector3(Math.cos(a)*3.65, TOP + .1, Math.sin(a)*3.65), tt2 = rnd(1, 1.6), v = tgt.clone().sub(m.position).divideScalar(tt2); v.y = (tgt.y - m.position.y) / tt2 + 4.9 * tt2; const sp = new TH.Vector3(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)); const t0 = performance.now() + k * 70;
      st.fx.push({ obj: m, upd: (now, dt) => { if (now < t0) return true; if (m.position.y > TOP + .08) { m.position.addScaledVector(v, dt); v.y -= 9.8 * dt; m.rotation.x += sp.x * dt; m.rotation.z += sp.z * dt; } else m.rotation.set(0, m.rotation.y, 0); return now - t0 < 4200; } }); }
    await C.banner(`¡${C.esc(S0.pl[fin[0]].name)} es el Yokozuna!`, 2200, 'cd'); champ.mon.remove(belt); belt.geometry.dispose(); belt.material.dispose();
    return fin;
  } };
})();
