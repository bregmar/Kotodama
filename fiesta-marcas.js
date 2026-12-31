// Kotodama: estructuras 3D junto a las casillas especiales de la Fiesta (G.FZ_MARCAS).
// Mario (2026-12-18): «En cada casilla como la de la tienda que haya algo que no obstruya la visión del juego pero deje saber
// al que juega que ahí es la Tienda, o un juego de premios, etc. Que sea claramente visual no solo por la casilla sino por las
// estructuras, al estilo fiesta de consola premium».
// Cada tipo de casilla tiene su pieza japonesa, siempre a un lado del camino (nunca encima), mirando hacia la casilla:
//   shop  → puesto ambulante de Tanuki (yatai) con noren 店, farol y estatua de tanuki de Shigaraki; moneda koban que gira
//   prz   → caseta de lotería fukubiki: tómbola garapon que gira, campana dorada y copa 賞
//   vs    → dos estandartes nobori 勝 / 負 (rojo y azul) con un taiko en medio
//   flip  → molinillos kazaguruma que giran; cambian de sentido cuando la Reversa está activa
//   rev   → Kaeru-chan, rana viva y entrañable (kaeru = «regresar») en un estanquito con remolino; croa si caes ahí
//   evt   → poste con farol verde con «?» que se mece
//   item  → regalo envuelto en furoshiki sobre un sanbō (soporte de ofrendas) que flota y gira
// Las casillas 'mec' (fiesta-mecanica.js) y 'fox' tienen sus propias piezas: aquí no se tocan.
// Si una pieza queda entre la cámara y el personaje, se vuelve casi transparente. localStorage.kFzMarca='0' las apaga.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzMarca === '0'; } catch (e) { return false; } };
const SCK = { shop: 1.7, prz: 1.6, vs: 1.55, flip: 1.5, rev: 1.45, evt: 1.25, item: 1.4 }; // tamaño de cada pieza (que se vea desde la vista general)
const KINDS = ['shop', 'prz', 'vs', 'flip', 'rev', 'evt', 'item'];
const SIZE = { shop: .95, prz: .85, vs: .9, flip: .6, rev: .7, evt: .45, item: .55 }; // radio que ocupa en el suelo
const JP = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', 'WenQuanYi Zen Hei', serif";

// ---------- utilidades ----------
const smooth = (g, deg = 50) => { const C = G.FZ_PUL && G.FZ_PUL.crease; if (C) C(g, deg); return g; };
const vmat = (o = {}) => new (T().MeshStandardMaterial)(Object.assign({ vertexColors: true, roughness: .55, flatShading: false }, o));
// junta piezas (FX2.B) en una malla con sombreado suave por ángulo
const meshOf = (B, o = {}) => { const g = B.geometry({ noise: o.noise == null ? .03 : o.noise, ao: o.ao, ao0: o.ao0 }); smooth(g, o.deg || 48); const m = new (T().Mesh)(g, vmat(o.m)); m.castShadow = true; m.receiveShadow = true; m.userData.fzKeepFlat = 1; return m; };
const texOf = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.anisotropy = 4; if ('colorSpace' in t) t.colorSpace = 'srgb'; else t.encoding = 3001; return t; };
const TX = {};
// tela con kanji grande (noren, nobori, letrero)
const clothTex = (key, kan, bg, fg, o = {}) => TX[key] || (TX[key] = texOf(o.w || 256, o.h || 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = w * .05; g.strokeRect(w * .05, w * .05, w * .9, h - w * .1); }
  if (o.circle) { g.fillStyle = o.circle; g.beginPath(); g.arc(w / 2, h * (o.cy || .5), w * .36, 0, 7); g.fill(); }
  g.fillStyle = fg; g.font = `900 ${Math.round(w * (o.fs || .62))}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = w * .02; g.fillText(kan, w / 2, h * (o.cy || .5) + w * .03); }));
const plane = (tex, w, h, o = {}) => { const TH = T(); const m = new TH.Mesh(new TH.PlaneGeometry(w, h), new TH.MeshStandardMaterial({ map: tex, roughness: .8, side: TH.DoubleSide, transparent: !!o.alpha, emissive: o.glow ? 0xffffff : 0x000000, emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow || 0 })); m.castShadow = !o.alpha; return m; };
const grp = () => new (T().Group)();
const sh = (hex, k) => G.FZ_FX2.shade(hex, k);

// base de piedra redondeada (tapa huecos si el suelo baja un poco)
const plinth = (B, rx, rz, col = 0xb9b2a4) => { B.add('cyl12', 0, -.35, 0, rx * 2, .8, rz * 2, sh(col, -.08)); B.add('cyl12', 0, .03, 0, rx * 2 - .08, .1, rz * 2 - .08, col); };

// ---------- piezas ----------
const P = {};
// Puesto de Tanuki (yatai)
P.shop = (A) => { const solo = !!A.S.nodes[A.i]?.exclusiva, toldo = solo ? 0x4a35a8 : 0xf08a1c; const TH = T(), B = G.FZ_FX2.B(), g = grp(), wood = 0x8a5a33, lac = 0xb3261e, gold = 0xe8b72e;
  plinth(B, 1.05, .8);
  // carrito: mostrador, ruedas, postes
  B.add('box', -.15, .45, 0, 1.3, .7, .7, wood).add('box', -.15, .83, .05, 1.42, .07, .82, lac).add('box', -.15, .45, .36, 1.2, .55, .02, sh(wood, .08));
  [-1, 1].forEach(s => { B.add('tor', -.15 + s * .5, .27, .41, .5, .5, .9, 0x3a2a1e, 0); B.add('cyl', -.15 + s * .5, .27, .41, .1, .08, .1, gold, 0, Math.PI / 2); });
  [[-.82, .32], [.52, .32], [-.82, -.32], [.52, -.32]].forEach(([x, z]) => B.add('box', x, 1.15, z, .07, .7, .07, wood));
  // toldo a rayas naranja y crema
  for (let k = 0; k < 8; k++) { const x = -.84 + k * .2 + .1; B.add('box', x, 1.55, .08, .2, .05, 1.05, k % 2 ? 0xfff1d6 : toldo, 0, -.28); }
  B.add('box', -.15, 1.42, .58, 1.62, .1, .04, sh(toldo, -.15));
  // mercancía: dango, montoncitos de koban y paquetitos
  for (let k = 0; k < 3; k++) { const x = -.6 + k * .14; B.add('cyl', x, 1.02, .2, .02, .32, .02, 0xe8d8b8); [0xffb0c8, 0xffffff, 0x8fd46a].forEach((c, j) => B.add('sph', x, .93 + j * .07, .2, .08, .07, .08, c)); }
  for (let k = 0; k < 3; k++) B.add('cyl12', .05 + k * .14, .88 + k * .02, .12, .12, .04 + k * .03, .09, gold);
  B.add('box', .33, .92, .05, .18, .12, .14, 0x7b4bc4).add('box', .33, .92, .05, .19, .03, .03, 0xffd23a);
  // estatua de tanuki de Shigaraki (a la derecha del puesto)
  const tx = .78, tz = .12, br = 0x8b6a4a, dk = 0x4b3626, cr = 0xf0dcb8;
  B.add('cyl12', tx, .1, tz, .5, .12, .5, 0x7e776c);
  B.add('sph', tx, .45, tz, .62, .62, .56, br).add('sph', tx, .44, tz + .14, .44, .46, .34, cr); // panza
  B.add('sph', tx, .9, tz + .02, .44, .4, .4, br).add('sph', tx, .88, tz + .17, .26, .2, .18, cr); // cabeza y hocico
  [-1, 1].forEach(s => { B.add('sph', tx + s * .09, .93, tz + .17, .11, .08, .06, dk).add('sph', tx + s * .09, .935, tz + .2, .04, .04, .03, 0xffffff); B.add('sph', tx + s * .16, 1.1, tz - .02, .1, .12, .07, dk); });
  B.add('sph', tx, .86, tz + .26, .07, .05, .05, 0x2a1d14);
  B.add('cone', tx, 1.18, tz, .62, .2, .62, 0xd8b25a).add('cyl12', tx, 1.08, tz, .66, .03, .66, sh(0xd8b25a, -.1)); // sombrero de paja
  B.add('cyl', tx + .24, .48, tz + .18, .13, .26, .13, cr).add('sph', tx + .24, .64, tz + .18, .1, .1, .1, cr).add('box', tx + .24, .5, tz + .25, .08, .1, .01, 0x1d1a16); // botella de sake
  B.add('box', tx - .25, .4, tz + .16, .14, .2, .04, 0xd9c79a); // libreta
  g.add(meshOf(B, { deg: 55 }));
  // noren con 店 (tres paños que se mecen)
  const nt = clothTex(solo ? 'norenSolo' : 'noren', solo ? '秘' : '店', solo ? ['#c98a12', '#8a5206'] : ['#2c3f8a', '#1c2a63'], '#fff6e0', { fs: .6 });
  const nor = grp(); nor.position.set(-.15, 1.36, .62); g.add(nor); const panes = [];
  [-1, 0, 1].forEach((s) => { const p = plane(nt, .44, .36); p.geometry.translate(0, -.18, 0); p.position.x = s * .46; nor.add(p); panes.push(p); });
  // farol rojo colgado en la esquina
  const ch = G.FZ_FX2.chochin(.12, 0xd42a1e); ch.position.set(-.86, 1.18, .5); g.add(ch);
  // moneda koban dorada que gira arriba (se ve desde lejos)
  const kb = koban(); kb.position.set(-.15, 2.05, 0); g.add(kb);
  A.anim.push((t) => { panes.forEach((p, i) => { p.rotation.x = Math.sin(t * 1.7 + i) * .1 - .06; }); ch.rotation.z = Math.sin(t * 1.3) * .08; kb.rotation.y = t * 1.6; kb.position.y = 2.05 + Math.sin(t * 2) * .06; });
  return { g, h: 2.3 }; };
// koban: moneda ovalada de oro con marcas grabadas
const koban = () => { const TH = T(), g = grp(); const t = TX.koban || (TX.koban = texOf(128, 192, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(.5, '#f2c230'); gr.addColorStop(1, '#c98a10'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,95,0,.55)'; c.lineWidth = 3; for (let y = 14; y < h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#9a6200'; c.font = `900 64px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('店', w / 2, h / 2 + 4); }));
  const geo = new TH.CylinderGeometry(.24, .24, .06, 28); geo.rotateX(Math.PI / 2); geo.scale(1, 1.45, 1);
  const side = new TH.MeshStandardMaterial({ color: 0xe0a920, metalness: .85, roughness: .25, emissive: 0x6a4500, emissiveIntensity: .5 });
  const face = new TH.MeshStandardMaterial({ map: t, metalness: .6, roughness: .3, emissive: 0xffc030, emissiveIntensity: .25 });
  const m = new TH.Mesh(geo, [side, face, face]); m.castShadow = true; g.add(m); return g; };

// Caseta de lotería fukubiki con tómbola garapon
P.prz = (A) => { const TH = T(), B = G.FZ_FX2.B(), g = grp(), red = 0xd42a1e, gold = 0xe8b72e, wood = 0x6b4a2e;
  plinth(B, .95, .75);
  // mesa con mantel kōhaku (rayas rojo y blanco)
  for (let k = 0; k < 10; k++) B.add('box', -.72 + k * .16 + .08, .4, .32, .16, .7, .03, k % 2 ? 0xffffff : red);
  B.add('box', 0, .4, 0, 1.6, .7, .62, 0xf4eee2).add('box', 0, .77, 0, 1.66, .05, .7, 0xfff8ec);
  // soporte de la tómbola
  [-1, 1].forEach(s => { B.add('box', -.2 + s * .3, 1.02, -.02, .06, .46, .06, wood); });
  B.add('cyl12', .58, .86, 0, .34, .1, .34, sh(gold, -.12)); // bandeja
  B.add('sph', .58, .95, .02, .09, .09, .09, gold).add('sph', .66, .93, -.06, .08, .08, .08, 0xffffff).add('sph', .5, .93, -.07, .08, .08, .08, 0xd42a1e);
  // campana de mano dorada
  B.add('cone', -.72, .95, .05, .2, .22, .2, gold).add('cyl', -.72, 1.12, .05, .05, .16, .05, wood);
  // letrero 福 arriba sobre dos postes
  [-1, 1].forEach(s => B.add('box', s * .78, 1.25, -.28, .06, 1.0, .06, red));
  B.add('box', 0, 1.78, -.28, 1.72, .06, .08, sh(red, -.1));
  g.add(meshOf(B, { deg: 50 }));
  const sign = plane(clothTex('fuku', '福引', ['#fff6dc', '#f3ddb0'], '#c0201a', { w: 512, h: 160, fs: .26, border: '#d42a1e' }), 1.3, .4, { glow: .12 }); sign.position.set(0, 1.55, -.24); g.add(sign);
  // garapon: tambor octogonal rojo con bordes dorados (gira)
  const D = G.FZ_FX2.B(); D.add('cyl', 0, 0, 0, .56, .5, .56, red, 0, 0, Math.PI / 2).add('cyl', -.26, 0, 0, .6, .04, .6, gold, 0, 0, Math.PI / 2).add('cyl', .26, 0, 0, .6, .04, .6, gold, 0, 0, Math.PI / 2);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; D.add('box', 0, Math.cos(a) * .27, Math.sin(a) * .27, .5, .03, .03, gold, 0, -a); }
  D.add('cyl', 0, 0, 0, .06, .8, .06, 0x3a2a1e, 0, 0, Math.PI / 2).add('box', .4, -.1, 0, .04, .22, .04, 0x3a2a1e).add('cyl', .44, -.2, 0, .05, .14, .05, 0x1d1a16, 0, 0, Math.PI / 2);
  const dr = new TH.Mesh(D.geometry({ noise: .02 }), vmat({ metalness: .25, roughness: .4, flatShading: true })); dr.castShadow = true; dr.userData.fzKeepFlat = 1; dr.position.set(-.2, 1.2, -.02); g.add(dr);
  // copa 賞 dorada que flota y gira
  const cup = trophy(); cup.position.set(0, 2.12, -.2); g.add(cup);
  A.anim.push((t) => { dr.rotation.x = t * 1.4; cup.rotation.y = t * 1.2; cup.position.y = 2.12 + Math.sin(t * 2.2) * .06; });
  return { g, h: 2.4 }; };
const trophy = () => { const L = G.FZ_PUL && G.FZ_PUL.lathe, TH = T(), g = grp(); const gold = [1, .78, .22];
  let geo; if (L) geo = L([[.16, 0, gold], [.16, .06, gold], [.05, .1, gold], [.04, .24, gold], [.1, .3, gold], [.24, .42, gold], [.27, .6, gold], [.25, .62, gold], [.2, .46, gold], [.1, .36, gold], [0, .36, gold]], 28); else geo = new TH.CylinderGeometry(.25, .08, .5, 16);
  const m = new TH.Mesh(geo, new TH.MeshStandardMaterial({ vertexColors: !!L, color: L ? 0xffffff : 0xffc21a, metalness: .9, roughness: .22, emissive: 0x7a5200, emissiveIntensity: .45, side: TH.DoubleSide })); m.castShadow = true; m.position.y = -.3; g.add(m);
  [-1, 1].forEach(s => { const h = new TH.Mesh(new TH.TorusGeometry(.1, .025, 8, 16, Math.PI * 1.2), m.material); h.position.set(s * .27, .25 - .3, 0); h.rotation.z = s > 0 ? -Math.PI * .6 : Math.PI * 1.6; g.add(h); });
  return g; };

// Estandartes 勝 / 負 y taiko
P.vs = (A) => { const TH = T(), B = G.FZ_FX2.B(), g = grp(), wood = 0x5a3d2a;
  plinth(B, .95, .6);
  // taiko en su soporte
  B.add('box', 0, .32, 0, .8, .1, .44, wood); [-1, 1].forEach(s => B.add('box', s * .3, .55, 0, .08, .5, .08, wood));
  const tk = G.FZ_PUL && G.FZ_PUL.lathe; if (tk) { const br = [.55, .25, .16], rim = [.12, .1, .09]; B.addG(tk([[.3, -.32, rim], [.34, -.28, br], [.4, -.12, br], [.42, 0, br], [.4, .12, br], [.34, .28, br], [.3, .32, rim], [0, .32, rim]], 24).rotateX(Math.PI / 2), 0, .92, 0, 0, null); }
  else B.add('cyl12', 0, .92, 0, .8, .64, .8, 0x8b3f26, 0, Math.PI / 2);
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; [-1, 1].forEach(s => B.add('sph', Math.cos(a) * .31, .92 + Math.sin(a) * .31, s * .29, .04, .04, .04, 0xe8c25a)); }
  // baquetas cruzadas
  B.seg([-.35, .5, .3], [.1, 1.5, .34], .025, .025, 0xe9d7b0).seg([.35, .5, .3], [-.1, 1.5, .34], .025, .025, 0xe9d7b0);
  // astas de los nobori
  [-1, 1].forEach(s => { B.add('cyl', s * .7, 1.3, -.1, .06, 2.6, .06, 0x2a2420); B.add('cyl', s * .7, 2.55, .06, .04, .04, .4, 0x2a2420, 0, Math.PI / 2); B.add('sph', s * .7, 2.62, -.1, .08, .08, .08, 0xe8b72e); });
  g.add(meshOf(B, { deg: 50 }));
  // parche del taiko con mitsudomoe
  const tom = TX.tomoe || (TX.tomoe = texOf(256, 256, (c, w, h) => { c.fillStyle = '#f4e6c4'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); c.fillStyle = '#c0201a';
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; c.save(); c.translate(w / 2, h / 2); c.rotate(a); c.beginPath(); c.arc(0, -36, 34, 0, 7); c.fill(); c.beginPath(); c.moveTo(34, -36); c.quadraticCurveTo(60, 30, -10, 64); c.quadraticCurveTo(30, 20, -34, -36); c.fill(); c.restore(); } }));
  const hd = new TH.Mesh(new TH.CircleGeometry(.3, 28), new TH.MeshStandardMaterial({ map: tom, roughness: .7, transparent: true })); hd.position.set(0, .92, .325); g.add(hd);
  // banderas largas (nobori) 勝 rojo y 負 azul; se mecen con el viento
  const fl = []; [['勝', ['#e0322a', '#b0181a'], -1], ['負', ['#2f6fdc', '#1a3f9a'], 1]].forEach(([k, bg, s]) => {
    const f = plane(clothTex('nob' + k, k, bg, '#ffffff', { w: 128, h: 384, fs: .8, border: 'rgba(255,255,255,.85)' }), .4, 1.6); f.geometry.translate(.2, -.8, 0);
    const hold = grp(); hold.position.set(s * .7 + .03, 2.55, -.08); hold.rotation.y = s > 0 ? Math.PI : 0; hold.add(f); g.add(hold); fl.push(f); });
  A.anim.push((t) => { fl.forEach((f, i) => { f.rotation.y = Math.sin(t * 2.1 + i * 1.7) * .22; }); });
  return { g, h: 2.7 }; };

// Molinillos kazaguruma (Reversa): giran al revés cuando la Reversa está activa
const pinwheel = (r, cols) => { const TH = T(), pos = [], col = [], c = new TH.Color(); const n = cols.length;
  for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n; c.set(cols[k]); const c2 = c.clone().offsetHSL(0, 0, -.12);
    // aspa: triángulo plano del centro al borde y doblez hacia la punta (le da volumen)
    const A0 = [Math.cos(a0) * r, Math.sin(a0) * r, 0], A1 = [Math.cos(a1) * r * .55, Math.sin(a1) * r * .55, 0], tip = [Math.cos(a0 + .5) * r * .95, Math.sin(a0 + .5) * r * .95, r * .22];
    [[0, 0, 0], A0, A1, A0, tip, A1].forEach((p, j) => { pos.push(...p); const cc = j < 3 ? c : c2; col.push(cc.r, cc.g, cc.b); });
    // revés claro
    [[0, 0, 0], A1, A0].forEach(p => { pos.push(p[0], p[1], p[2] - .005); col.push(1, .97, .92); }); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new TH.Mesh(g, new TH.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: TH.DoubleSide, flatShading: true })); m.castShadow = true; m.userData.fzKeepFlat = 1;
  const cap = new TH.Mesh(new TH.SphereGeometry(r * .12, 12, 8), new TH.MeshStandardMaterial({ color: 0xffd23a, metalness: .5, roughness: .3 })); cap.position.z = .03; m.add(cap); return m; };
P.flip = (A) => { const TH = T(), B = G.FZ_FX2.B(), g = grp();
  plinth(B, .6, .55, 0xa9a194);
  // tres varas de bambú y cuerda shimenawa con papel shide
  const W = [[0, 2.05, 0, .7], [-.38, 1.35, .14, .42], [.4, 1.55, .1, .48]];
  W.forEach(([x, h, z]) => { B.add('cyl', x, h / 2, z, .07, h, .07, 0x7fa64a); for (let y = .45; y < h; y += .5) B.add('cyl', x, y, z, .085, .04, .085, sh(0x7fa64a, -.12)); });
  B.add('tor', 0, .55, .05, 1.1, 1.1, .4, 0xe8d6a0, 0, Math.PI / 2);
  g.add(meshOf(B, { deg: 45 }));
  const cols = [[0xe8332c, 0xffd23a, 0x2fb04a, 0x2f6fdc], [0xff7ab0, 0xffffff, 0xff7ab0, 0xffffff], [0x7c4dff, 0x3dd6ff, 0x7c4dff, 0x3dd6ff]];
  const ws = W.map(([x, h, z, r], i) => { const p = pinwheel(r, cols[i]); p.position.set(x, h + .02, z + .09); g.add(p); return p; });
  let v = 1; A.anim.push((t, dt) => { const want = A.S && A.S.rev ? -1 : 1; v += (want - v) * Math.min(1, dt * 1.5); ws.forEach((w, i) => { w.rotation.z -= v * dt * (3.2 + i * .9); }); });
  return { g, h: 2.6 }; };

// Rana Kaeru-chan (kaeru = «regresar»): personaje vivo y entrañable junto al remolino
// Mario (2026-12-19): «que sea un personaje entrañable y bien hecho en 3D, igual que el zorro». Verde brillante con panza
// crema, ojos grandes anime con brillos, cachetes rosas, sonrisa, baberito rojo con cascabel, sentada en una piedra con
// musgo dentro de un estanquito con remolino que gira. Parpadea, respira, infla la papada, mira al jugador del turno y,
// si alguien cae en el remolino, salta, gira y croa «kero kero».
P.rev = (A) => { const TH = T(), g = grp(), ti = A.i;
  const M = (c, o = {}) => new TH.MeshStandardMaterial(Object.assign({ color: c, roughness: .5 }, o));
  const S3 = (r, m, ws = 28, hs = 20) => new TH.Mesh(new TH.SphereGeometry(r, ws, hs), m);
  const add = (par, o, x, y, z, sx = 1, sy = 1, sz = 1) => { o.position.set(x, y, z); o.scale.set(sx, sy, sz); par.add(o); return o; };
  const grn = M(0x6cc84a, { roughness: .42 }), grnD = M(0x4c9e34, { roughness: .5 }), crm = M(0xf6f2c4, { roughness: .55 }), wh = M(0xffffff, { roughness: .25 }),
    blk = M(0x15181c, { roughness: .2 }), pink = M(0xff8fa8, { roughness: .7, transparent: true, opacity: .85 }), mouthM = M(0x3a2420, { roughness: .6 }),
    tongue = M(0xff6f86, { roughness: .5 }), red = M(0xd7261e, { roughness: .5, side: 2 }), gold = M(0xf2c230, { metalness: .7, roughness: .25 }), shine = M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .9 });
  // ---- estanquito de piedra con remolino ----
  const B = G.FZ_FX2.B(); B.add('ico1', 0, -.04, 0, 1.36, .34, 1.26, 0x9a958a); g.add(meshOf(B, { deg: 60, noise: .04 }));
  const lip = new TH.Mesh(new TH.TorusGeometry(.56, .09, 10, 36), M(0xb3ad9f, { roughness: .85 })); lip.rotation.x = Math.PI / 2; lip.position.y = .14; lip.scale.z = .75; g.add(lip);
  const swT = TX.swirl || (TX.swirl = texOf(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, '#1d7fa8'); gr.addColorStop(1, '#4cc4e0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.lineCap = 'round'; for (let arm = 0; arm < 3; arm++) { c.beginPath(); for (let k = 0; k < 80; k++) { const tt = k / 80, a = arm * 2.094 + tt * 7, r = 8 + tt * 116; const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = 'rgba(235,252,255,.85)'; c.lineWidth = 9; c.stroke(); } }));
  const water = new TH.Mesh(new TH.CircleGeometry(.54, 40), new TH.MeshStandardMaterial({ map: swT, roughness: .15, metalness: .1, emissive: 0x0c3a4a, emissiveIntensity: .25 })); water.rotation.x = -Math.PI / 2; water.position.y = .16; water.scale.y = .75; g.add(water);
  const rock = new TH.Mesh(new TH.IcosahedronGeometry(.36, 2), M(0x8f8a80, { roughness: .9 })); rock.scale.set(1.05, .55, .95); rock.position.set(0, .2, -.06); g.add(rock);
  const moss = new TH.Mesh(new TH.IcosahedronGeometry(.25, 2), M(0x5f9a3a, { roughness: .95 })); moss.scale.set(1.2, .32, 1); moss.position.set(-.08, .36, -.14); g.add(moss);
  const pad = (x, z, s, r) => { const l = new TH.Mesh(new TH.CircleGeometry(.14 * s, 20, .3, Math.PI * 2 - .6), M(0x58b040, { side: 2, roughness: .6 })); l.rotation.set(-Math.PI / 2, 0, r); l.position.set(x, .175, z); g.add(l); return l; };
  const pads = [pad(.36, .2, 1, .4), pad(-.38, .16, .8, 2.2)];
  const lotus = new TH.Group(); lotus.position.set(.36, .19, .2); g.add(lotus); for (let k = 0; k < 6; k++) { const pt = S3(.045, M(0xffb8cf, { roughness: .6 }), 10, 8); pt.scale.set(.6, 1.5, .6); const a = k / 6 * 6.28; pt.position.set(Math.cos(a) * .035, .04, Math.sin(a) * .035); pt.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); lotus.add(pt); } add(lotus, S3(.025, M(0xffd84a), 8, 6), 0, .06, 0);
  // ---- la rana ----
  const fr = new TH.Group(); fr.position.set(0, .4, -.02); g.add(fr); const body = new TH.Group(); fr.add(body);
  add(body, S3(.4, grn), 0, .3, -.02, 1.05, .82, .95); // cuerpo
  add(body, S3(.33, crm), 0, .24, .13, .86, .74, .78); // panza
  [[-.16, .44, -.28, .07], [.12, .5, -.3, .06], [.2, .34, -.3, .05], [-.05, .58, -.25, .045]].forEach(([x, y, z, r]) => add(body, S3(r, grnD, 12, 8), x, y, z, 1, .6, 1)); // manchitas
  // patas traseras dobladas con dedos de ventosa
  [-1, 1].forEach(s => { add(body, S3(.2, grn), s * .32, .16, -.04, .85, .7, 1.25); const ft = new TH.Group(); ft.position.set(s * .34, .02, .16); ft.rotation.y = s * .5; body.add(ft); add(ft, S3(.09, grn, 16, 12), 0, 0, 0, 1, .35, 1.6);
    [-1, 0, 1].forEach(k => add(ft, S3(.038, grnD, 10, 8), k * .055, .005, .15 - Math.abs(k) * .02, 1, .6, 1)); });
  // bracitos delanteros con manitas redondas
  // bracitos delanteros estilo anime: hombro redondo, brazo doblado y manita con 4 deditos de bolita (sin cortes)
  const tube = (par, a, b, r1, r2, m) => { const d = new TH.Vector3().subVectors(b, a), c = new TH.Mesh(new TH.CylinderGeometry(r2, r1, d.length(), 16, 1, true), m); c.position.copy(a).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); par.add(c); return c; };
  const pal = M(0x9ee07a, { roughness: .45 });
  const arms = [-1, 1].map(s => { const a = new TH.Group(); a.position.set(s * .27, .42, .16); body.add(a); const V = (x, y, z) => new TH.Vector3(s * x, y, z);
    const sh0 = V(0, 0, 0), el = V(.07, -.17, .1), wr = V(.01, -.32, .2);
    add(a, S3(.095, grn, 18, 14), 0, 0, 0); tube(a, sh0, el, .085, .068, grn); add(a, S3(.068, grn, 16, 12), el.x, el.y, el.z); tube(a, el, wr, .068, .055, grn);
    const h = new TH.Group(); h.position.copy(wr); a.add(h); add(h, S3(.07, grn, 16, 12), 0, -.01, .03, 1.15, .55, 1.1);
    [-1.5, -.5, .5, 1.5].forEach(k => { const ang = k * .38, fx = Math.sin(ang) * .085, fz = .03 + Math.cos(ang) * .085; tube(h, new TH.Vector3(0, -.01, .03), new TH.Vector3(fx, -.03, fz), .026, .02, grn); add(h, S3(.03, pal, 12, 10), fx, -.03, fz, 1, .75, 1); });
    return a; });

  // papada que se infla
  const sac = add(body, S3(.16, M(0xfaf5cc, { roughness: .35 })), 0, .5, .25, 1.15, .75, .8);
  // baberito rojo (yodarekake) con orilla blanca y cascabel dorado
  const shell = (r, mat, t0, tl, pl) => { const m = new TH.Mesh(new TH.SphereGeometry(r, 32, 16, Math.PI / 2 - pl / 2, pl, t0, tl), mat); m.position.set(0, .3, -.02); m.scale.set(1.05, .82, .95); body.add(m); return m; };
  shell(.445, red, .5, .95, 1.9); shell(.452, M(0xfff6ea, { side: 2 }), 1.4, .07, 1.9);
  add(body, S3(.05, gold, 14, 10), 0, .32, .43);
  // cabeza: ancha, con ojos saltones arriba
  const head = new TH.Group(); head.position.set(0, .62, .05); body.add(head);
  add(head, S3(.36, grn), 0, 0, 0, 1.22, .74, 1.02);
  add(head, S3(.3, crm), 0, -.15, .06, 1.0, .32, .9); // barbilla crema
  const eyes = [-1, 1].map(s => { const e = new TH.Group(); e.position.set(s * .2, .2, .06); head.add(e); add(e, S3(.15, grn), 0, 0, 0, 1, .95, 1); // párpado / bulto
    const ball = new TH.Group(); ball.position.set(0, .015, .045); e.add(ball); add(ball, S3(.125, wh), 0, 0, 0, 1, 1, .9);
    const pup = new TH.Group(); ball.add(pup); add(pup, S3(.085, blk, 20, 14), 0, 0, .075, 1, 1.12, .5);
    add(pup, S3(.03, shine, 10, 8), s * -.02 + .025, .04, .115, 1, 1, .4); add(pup, S3(.014, shine, 8, 6), -.03, -.025, .118, 1, 1, .4);
    return { e, ball, pup }; });
  [-1, 1].forEach(s => add(head, S3(.07, pink, 14, 10), s * .3, -.07, .22, 1, .55, .3)); // cachetes
  [-1, 1].forEach(s => add(head, S3(.012, mouthM, 6, 4), s * .05, .03, .36, 1, 1, .6)); // naricitas
  // boca anime 3D: hueco en «D» (media esfera oscura que se abre), lengüita rosa y comisuras que suben
  const mouthO = new TH.Group(); mouthO.position.set(0, .0, .325); mouthO.rotation.x = .12; head.add(mouthO);
  const cav = new TH.Mesh(new TH.SphereGeometry(.112, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0x5a1820, { roughness: .7, side: 2 })); cav.scale.set(1.35, 1, .55); mouthO.add(cav);
  const tg = add(mouthO, S3(.05, tongue, 16, 12), 0, -.06, .02, 1.35, .5, .9);
  [-1, 1].forEach(s => add(mouthO, S3(.016, mouthM, 8, 6), s * .135, .006, -.01, 1, 1, 1));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // letrero かえる de madera clavado al frente
  const sign = grp(); sign.position.set(-.5, .1, .5); sign.rotation.set(-.15, .35, .05); g.add(sign);
  const post = new TH.Mesh(new TH.BoxGeometry(.05, .44, .05), M(0x6b4a2e)); post.position.y = .1; sign.add(post); post.castShadow = true;
  const t = plane(clothTex('kaeru2', 'かえる', ['#f3dfb3', '#e2c58e'], '#2c6a2a', { w: 384, h: 128, fs: .28, border: '#7a5232' }), .5, .17); t.position.set(0, .3, .03); sign.add(t);
  // ---- vida ----
  let blink = 2 + Math.random() * 2, bl = 0, croak = 0, hop = 0, look = 0, eyeT = 0, ex = 0, ey = 0, idle = 5 + Math.random() * 5, wasOn = false, onT = 0, sang = false;
  const kero = () => { const tn = G.FZK && G.FZK.tone; if (!tn) return; [0, .26].forEach(t0 => { tn(420, t0, .09, 'square', .035, 260); tn(620, t0 + .09, .12, 'triangle', .05, 380); tn(1240, t0 + .09, .06, 'sine', .015, 760); }); };
  A.anim.push((tt, dt) => { const S = A.S;
    // ¿cayó alguien en el remolino?
    const on = !!(S && S.pl && ti != null && S.pl.some(p => p.pos === ti)); if (on && !wasOn) { hop = 1; onT = 0; sang = false; } wasOn = on; if (on) { onT += dt; if (onT > .55 && !sang) { sang = true; croak = 1; kero(); } }
    // ronda de croar sola de vez en cuando (sin sonido)
    idle -= dt; if (idle < 0) { idle = 6 + Math.random() * 7; if (!croak) croak = .99; }
    // respiración, papada y salto
    const br = Math.sin(tt * 2.2); body.scale.set(1 + br * .012, 1 - br * .01, 1 + br * .012);
    let sk = .75 + Math.max(0, Math.sin(tt * 4.4)) * .06; if (croak > 0) { croak = Math.max(0, croak - dt * .9); const c = Math.sin((1 - croak) * Math.PI * 4); sk = .75 + Math.max(0, c) * .9; mouthO.scale.set(1 - Math.max(0, c) * .25, .55 + Math.max(0, c) * 1.1, 1); } else mouthO.scale.set(1, .55 + Math.max(0, Math.sin(tt * .8)) * .12, 1);
    sac.scale.set(1.15 * (.9 + sk * .25), sk, .8 * (.9 + sk * .3)); 
    if (hop > 0) { hop = Math.max(0, hop - dt * 1.4); const k = 1 - hop, up = Math.sin(Math.min(1, k * 1.6) * Math.PI); fr.position.y = .4 + Math.max(0, up) * .45; fr.rotation.y = k < .62 ? (k / .62) * Math.PI * 2 : 0;
      const sq = k > .62 && k < .8 ? Math.sin((k - .62) / .18 * Math.PI) * .18 : 0; fr.scale.set(1 + sq, 1 - sq, 1 + sq); arms.forEach((a, i) => { a.rotation.x = -up * 1.6; a.rotation.z = (i ? -1 : 1) * up * .5; }); }
    else { fr.position.y = .4; fr.rotation.y = 0; fr.scale.set(1, 1, 1); arms.forEach((a, i) => { a.rotation.x = Math.sin(tt * 1.3 + i) * .04; a.rotation.z = 0; }); }
    // mira al jugador del turno
    let want = 0; const cp = S && S.pl && S.pl[S.cur]; if (cp && cp.obj) { const wp = cp.obj.position, gp = g.position; let a = Math.atan2(wp.x - gp.x, wp.z - gp.z) - g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); want = Math.max(-.7, Math.min(.7, a)); }
    look += (want - look) * Math.min(1, dt * 2.5); head.rotation.y = look * .7; body.rotation.y = look * .3; head.rotation.z = Math.sin(tt * .9) * .06; head.rotation.x = -.04 + Math.sin(tt * .7) * .03;
    // ojos: parpadeo y miradas
    blink -= dt; if (blink < 0) { bl = .16; blink = Math.random() < .25 ? .25 : 2 + Math.random() * 3.5; } bl = Math.max(0, bl - dt); const lid = bl > 0 ? Math.max(.08, Math.abs(bl / .16 * 2 - 1)) : 1;
    eyeT -= dt; if (eyeT < 0) { eyeT = .8 + Math.random() * 2; ex = (Math.random() - .5) * .05; ey = (Math.random() - .5) * .03; }
    eyes.forEach(o => { o.ball.scale.y = croak > 0 ? .55 : lid; o.pup.position.x += (ex - o.pup.position.x) * Math.min(1, dt * 8); o.pup.position.y += (ey - o.pup.position.y) * Math.min(1, dt * 8); });
    // remolino y hojas
    water.rotation.z -= dt * (on ? 2.6 : .5); pads.forEach((l, i) => { l.position.y = .175 + Math.sin(tt * 1.6 + i * 2) * .008; l.rotation.z += dt * (on ? .8 : .12); }); lotus.position.y = .19 + Math.sin(tt * 1.6) * .008; });
  return { g, h: 1.55 }; };

// Poste con farol verde «?»
P.evt = (A) => { const TH = T(), B = G.FZ_FX2.B(), g = grp(), wood = 0x5a3d2a;
  B.add('ico1', 0, .05, 0, .6, .25, .55, 0x8f8a80);
  B.add('box', 0, .9, 0, .1, 1.8, .1, wood).add('box', 0, 1.74, .18, .07, .07, .45, wood).add('box', 0, 1.86, 0, .26, .06, .26, sh(wood, -.1));
  g.add(meshOf(B, { deg: 40 }));
  const ch = G.FZ_FX2.chochin(.2, 0x2fbf6a); const q = TX.qm || (TX.qm = texOf(128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.font = `900 104px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h / 2 + 6); }));
  const pv = grp(); pv.position.set(0, 1.72, .38); g.add(pv); ch.position.y = -.38; pv.add(ch);
  const qp = new TH.Mesh(new TH.PlaneGeometry(.3, .3), new TH.MeshBasicMaterial({ map: q, transparent: true, depthWrite: false })); qp.position.set(0, -.38, .215); pv.add(qp);
  const qb = qp.clone(); qb.position.z = -.215; qb.rotation.y = Math.PI; pv.add(qb);
  A.anim.push((t) => { pv.rotation.z = Math.sin(t * 1.6) * .12; pv.rotation.x = Math.sin(t * 1.1) * .06; });
  return { g, h: 2.0 }; };

// Regalo en furoshiki sobre un sanbō
P.item = (A) => { const TH = T(), B = G.FZ_FX2.B(), g = grp(), wood = 0xe6cfa0;
  B.add('cyl12', 0, .05, 0, .9, .1, .9, 0x8f8a80);
  B.add('box', 0, .32, 0, .5, .44, .5, wood).add('box', 0, .58, 0, .74, .07, .74, sh(wood, .05));
  [0, Math.PI / 2].forEach(r => B.add('cyl', 0, .3, 0, .18, .2, .52, sh(wood, -.25), r, Math.PI / 2)); // agujeros del sanbō
  g.add(meshOf(B, { deg: 40 }));
  const P2 = G.FZ_FX2.B(), cl = 0x7b3fc4, pt = 0xf2e6ff;
  P2.add('sph', 0, 0, 0, .46, .4, .46, cl).add('box', 0, -.05, 0, .42, .3, .42, cl);
  [-1, 1].forEach(s => { P2.add('sph', s * .12, .24, 0, .2, .14, .1, sh(cl, -.06), 0, 0, s * .6); });
  P2.add('sph', 0, .21, 0, .12, .1, .12, sh(cl, -.1));
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; P2.add('sph', Math.cos(a) * .2, -.02 + (k % 2) * .08, Math.sin(a) * .2, .06, .06, .06, pt); }
  const gift = meshOf(P2, { deg: 70, m: { roughness: .7 } }); gift.position.y = 1.0; g.add(gift);
  const cord = new TH.Mesh(new TH.TorusGeometry(.24, .02, 6, 24), new TH.MeshStandardMaterial({ color: 0xffd23a, metalness: .6, roughness: .3 })); cord.rotation.x = Math.PI / 2; cord.position.y = .02; gift.add(cord);
  A.anim.push((t) => { gift.rotation.y = t * .9; gift.position.y = 1.0 + Math.sin(t * 2.2) * .07; });
  return { g, h: 1.5 }; };

// ---------- dónde ponerla: a un lado del camino, sin tapar casillas ni caminos, sobre suelo firme ----------
const RJ = G._fzMarcaRJ = { n: 0, node: 0, edge: 0, gnd: 0, wet: 0, pen: 0 };
const segD = (px, pz, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / L2)); return Math.hypot(px - a.x - dx * t, pz - a.z - dz * t); };
// obstáculos ya puestos en el tablero (árboles instanciados y piezas sueltas medianas)
const obstacles = (st, S) => { const TH = T(), out = [], M = new TH.Matrix4(), v = new TH.Vector3(), bb = new TH.Box3(), skip = new Set(); (S.tiles || []).forEach(t => skip.add(t.g)); (S.pl || []).forEach(p => p.obj && skip.add(p.obj));
  const skipped = (o) => { for (let q = o; q; q = q.parent) if (skip.has(q) || q.visible === false) return true; return false; };
  st.s.updateMatrixWorld(true);
  st.s.traverse(o => { if (!o.isMesh || skipped(o)) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && mt.depthWrite === false) return; const g = o.geometry; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox) return;
    if (o.isInstancedMesh) { const s = g.boundingBox, r0 = Math.max(s.max.x - s.min.x, s.max.z - s.min.z) / 2; if (o.count > 1500) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); v.setFromMatrixPosition(M); const sc = new TH.Vector3().setFromMatrixScale(M).x; if (sc < .01 || (s.max.y - s.min.y) * sc < .6) continue; out.push([v.x, v.z, Math.min(2.2, r0 * sc * .7), o, i]); } return; }
    bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z; if (bb.max.y - bb.min.y < .35 || w > 9 || d > 9) return;
    out.push([(bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, Math.min(3, Math.max(w, d) * .45)]); });
  return out; };
// rx = 1: segundo intento más flexible (mapas apretados)
const spot = (S, i, rad, obs, gfn, wl, rx = 0) => { const N = S.nodes, n = N[i], y0 = n.y || 0;
  // dirección del camino en la casilla
  let dx = 0, dz = 0; (n.nx || []).forEach(b => { dx += N[b].x - n.x; dz += N[b].z - n.z; }); (S.prv && S.prv[i] || []).forEach(a => { dx += n.x - N[a].x; dz += n.z - N[a].z; }); const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  let best = null;
  for (const dist of [1.4 + rad * .8, 1.75 + rad * .8, 2.15 + rad * .8, 2.6 + rad * .8, 3.1 + rad * .8]) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, ux = Math.cos(a), uz = Math.sin(a), x = n.x + ux * dist, z = n.z + uz * dist;
    let ok = true; RJ.n++; for (let j = 0; j < N.length && ok; j++) { if (j === i) continue; if (Math.hypot(N[j].x - x, N[j].z - z) < (rx === 2 ? 1.05 + rad * .5 : rx ? 1.15 + rad * .6 : 1.35 + rad * .8)) ok = false; } if (!ok) { RJ.node++; continue; }
    for (let j = 0; j < N.length && ok; j++) for (const b of N[j].nx || []) { if (N[b] && segD(x, z, N[j], N[b]) < (rx ? .62 + rad * .6 : .8 + rad * .75)) { ok = false; break; } } if (!ok) { RJ.edge++; continue; }
    let gy = y0, gmin = 1e9, gmax = -1e9; if (gfn) { for (const [ox, oz] of [[0, 0], [rad, 0], [-rad, 0], [0, rad], [0, -rad]]) { const h = gfn(x + ox, z + oz); if (!isFinite(h)) { ok = false; break; } gmin = Math.min(gmin, h); gmax = Math.max(gmax, h); } gy = gfn(x, z); } else { gmin = gmax = y0; }
    if (!ok || (rx < 2 && gmax - gmin > (rx ? 1.1 : .7)) || gmin < y0 - (rx === 2 ? 2.6 : 9) || gy < y0 - (rx === 2 ? 2.6 : rx ? 1.5 : .75) || gmax > y0 + (rx === 2 ? .9 : 9) || gy > y0 + (rx ? 1 : .55)) { RJ.gnd++; continue; } if (wl != null && gmin < wl + .1) { RJ.wet++; continue; }
    let pen = 0; for (const o of obs) { const d = Math.hypot(o[0] - x, o[1] - z) - o[2] - rad; if (d < .25) pen += .25 - d; }
    const side = Math.abs(ux * dx + uz * dz); // mejor de lado que adelante o atrás en el camino
    const sc = pen * 3 + side * .9 + Math.max(0, uz) * 1.3 + (rx === 2 ? Math.max(0, y0 - gmin) * .6 : 0) + Math.abs(gy - y0) * .8 + (dist - 1.4 - rad * .8) * .9;
    if (!best || sc < best.sc) best = { x, z, y: rx === 2 ? Math.max(gmax - .05, y0 - .1) : rx ? gmax - .05 : gy, low: gmin, sc, pen }; }
  const lim = rx === 2 ? 1e9 : rx ? 3 : 1.6; if (best && best.pen >= lim) RJ.pen++; return best && best.pen < lim ? best : null; };

// ---------- montaje ----------
G.FZ_MARCAS = (st, S) => { if (off() || !G.FZ_FX2 || !S || !S.nodes) return; const t0 = performance.now(), TH = T();
  const gfn = (S.scn && S.scn.ground) || S.groundAt || null, wl = S.scn && S.scn.def && S.scn.def.wl != null ? S.scn.def.wl : null;
  let obs; try { obs = obstacles(st, S); } catch (e) { obs = []; console.warn('marcas obstáculos', e); }
  const A = { S, anim: [] }, list = [];
  S.nodes.forEach((n, i) => { if (!KINDS.includes(n.k) || n.mec || n.fox) return; let SC = SCK[n.k], rad = SIZE[n.k] * SC;
    let p = spot(S, i, rad, obs, gfn, wl); if (!p) { SC *= .8; rad *= .8; p = spot(S, i, rad, obs, gfn, wl, 1); } if (!p && ['shop', 'prz', 'vs'].includes(n.k)) p = spot(S, i, rad, obs, gfn, wl, 2); if (!p) return;
    // quita adornos pequeños instanciados (darumas, rocas, arbustos) que quedarían dentro de la pieza
    const Z = new (TH.Matrix4)().makeScale(0, 0, 0), dirty = new Set(); obs.forEach(o => { if (o[3] && o[2] < 1.3 && Math.hypot(o[0] - p.x, o[1] - p.z) < rad * .9 + o[2] * .5) { o[3].setMatrixAt(o[4], Z); dirty.add(o[3]); o[2] = 0; } }); dirty.forEach(m => { m.instanceMatrix.needsUpdate = true; }); let made; try { A.i = i; made = P[n.k](A); } catch (e) { console.warn('marca', n.k, e); return; }
    const g = made.g; g.position.set(p.x, p.y, p.z); g.scale.setScalar(SC); { let fx = n.x - p.x, fz = n.z - p.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; fz += .9; g.rotation.y = Math.atan2(fx, fz); } /* mira hacia la casilla y un poco hacia la cámara */ g.userData.fzMarca = n.k; st.s.add(g);
    // ladera empinada: pilar de piedra desde el suelo hasta la pieza (como las casillas altas)
    if (p.low != null && p.y - p.low > .6) { const hh = p.y - p.low + .3, pil = new TH.Mesh(new TH.CylinderGeometry(rad * .62, rad * .78, hh, 14), new TH.MeshStandardMaterial({ color: 0x9c978c, roughness: .9 })); pil.position.set(p.x, p.low - .3 + hh / 2, p.z); pil.castShadow = pil.receiveShadow = true; st.s.add(pil); g.userData.pil = pil; }
    obs.push([p.x, p.z, rad + .2]);
    const mats = []; g.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!mats.includes(m)) { mats.push(m); m.userData.op0 = m.opacity; m.userData.tr0 = m.transparent; m.userData.dw0 = m.depthWrite; } }); }); if (g.userData.pil) { const m = g.userData.pil.material; m.userData.op0 = 1; m.userData.tr0 = false; m.userData.dw0 = true; mats.push(m); }
    list.push({ g, i, mats, h: made.h * SC, rad, op: 1 }); });
  // piezas que tapan al personaje (entre la cámara y lo que mira) se vuelven casi transparentes
  // solo cuenta lo que importa ver: cada personaje y, de cerca, el punto que mira la cámara (no la vista general del tablero)
  let fr = 0; const fade = () => { const c = st.cam.position, a = st.camAt; const tg = []; (S.pl || []).forEach(p => { if (p.obj && p.obj.visible !== false) tg.push([p.obj.position.x, p.obj.position.y + 1, p.obj.position.z]); }); if (a && Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z) < 16) tg.push([a.x, a.y, a.z]);
    list.forEach(it => { const q = it.g.position; let hide = false;
      for (const t of tg) { const abx = t[0] - c.x, aby = t[1] - c.y, abz = t[2] - c.z, L2 = abx * abx + aby * aby + abz * abz || 1, Lc = Math.sqrt(L2);
        for (const up of [.6, it.h * .55, it.h * .9]) { const qy = q.y + up, k = ((q.x - c.x) * abx + (qy - c.y) * aby + (q.z - c.z) * abz) / L2; if (k <= 0 || (1 - k) * Lc < it.rad * .6 + .4) continue; const ex = c.x + abx * k - q.x, ey = c.y + aby * k - qy, ez = c.z + abz * k - q.z; if (ex * ex + ey * ey + ez * ez < Math.pow(it.rad + .45, 2)) { hide = true; break; } } if (hide) break; }
      it.want = hide ? .22 : 1; }); };
  st.upd.push((t, dt) => { dt = Math.min(dt || .016, .1); if (!S.st || G.FZ_CURM) return; if ((fr++ & 3) === 0) fade(); A.anim.forEach(f => f(t, dt));
    list.forEach(it => { const w = it.want == null ? 1 : it.want; if (Math.abs(it.op - w) < .01) return; it.op += (w - it.op) * Math.min(1, dt * 8); if (Math.abs(it.op - w) < .02) it.op = w;
      it.mats.forEach(m => { const on = it.op < .99; m.transparent = on || m.userData.tr0; m.opacity = (m.userData.op0 == null ? 1 : m.userData.op0) * it.op; m.depthWrite = on ? false : m.userData.dw0; m.needsUpdate = true; }); it.g.traverse(o => { if (o.isMesh) o.castShadow = it.op > .9; }); }); });
  S.marcas = list; G._fzMarcaMs = performance.now() - t0; return list; };
G.FZ_MARCA_P = P; G._fzMarcaSpot = spot;
})();
