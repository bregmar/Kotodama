// Kotodama: minijuegos de la Fiesta Kotodama, tanda 3 (diseños propios con cultura japonesa)
// G.FZ_MINI: para todos · G.FZ_DUEL: 1 contra 1 (casilla VS) · G.FZ_SOLO: un jugador (casilla de premio, devuelve 0..1)
(function () {
const G = K.games = K.games || {}, MINI = G.FZ_MINI = G.FZ_MINI || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {}, SOLO = G.FZ_SOLO = G.FZ_SOLO || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), sleep = (ms) => new Promise(r => setTimeout(r, ms));
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cpu = (S0, i) => G.FZ_CPU(S0.pl[i]);
const end = (F, P) => F.rankBy(P.length, i => P[i].pts);
// escena para dos: frente a frente
const duelScene = async (S0, sky, ground, d = 2.3, cv = null) => { // cv = {d, h, y}: encuadre más cercano en horizontal (premium)
  const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 80); const th = look3(st, sc); if (!th) backdrop(sc);
  const P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.35); const x = i ? d : -d; mon.position.set(x, 0, 0); mon.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; sc.add(mon); P.push({ mon, x, pts: 0, cpu: cpu(S0, i) }); }
  // cámara más baja que antes para que se vea el paisaje detrás (cielo, montañas, Fuji) sin perder a los dos jugadores
  if (th) { if (cv && !st.portrait) st.look(new (T().Vector3)(0, cv.y, 0), cv.d, cv.h); else if (cv) st.look(new (T().Vector3)(0, 1.3, 0), 10, 3); /* celular vertical: que quepan completos */ else st.look(new (T().Vector3)(0, 1.45, 0), 8.6, st.portrait ? 2.6 : 1.7); } else st.look(new (T().Vector3)(0, .9, 0), 8, 3.2); st.camP.copy(st.camT); return { sc, P }; };
// paisaje deslumbrante por minijuego (fiesta-paisaje.js): ambiente + escenario cercano
const LOOK3 = { 'd:kendo': ['alba', 'dojo', { birds: 1 }], 'd:cuerda': ['dia', 'campo', { birds: 1 }], 'd:mochi': ['dia', 'aldea', { birds: 1, fuji: 14 }], 'd:karuta': ['dorada', 'santuario', { birds: 1 }], 'd:otoshi': ['ocaso', 'festival', { hanabi: 1, lanterns: 1 }],
  's:shateki': ['noche', 'festival', { hanabi: 1, lanterns: 1 }], 's:kingyo': ['noche', 'festival', { hanabi: 1, lanterns: 1 }], 's:takoyaki': ['ocaso', 'festival', { hanabi: 1 }], 's:kakigori': ['dia', 'santuario', { birds: 1 }] };
const look3 = (st, sc, z0 = -6) => { const P3 = G.FZ_PAIS, k = G.FZ_DRESS && G.FZ_DRESS.key(), L = k && LOOK3[k]; if (!P3 || !L) return null; const r = P3(st, sc, L[0], L[2]); if (!r) return null;
  P3.set(st, sc, L[1], { z0, night: L[0] === 'noche' || L[0] === 'ocaso' }); return r; };
// fondo de festival: colinas, cerezos, torii y farolitos (para que no quede vacío)
const backdrop = (sc, z0 = -6) => { const TH = T(), PT = G.FZ_PARTS; for (let k = 0; k < 7; k++) { const h = mesh(new TH.ConeGeometry(rnd(6, 10), rnd(5, 9), 8), Mt([0x4caf50, 0x66bb6a, 0x2e7d32][k % 3], { flatShading: true })); h.position.set(-24 + k * 8, 2, z0 - 16 - rnd(0, 6)); sc.add(h); }
  const tr = PT.torii(1.4); tr.position.set(0, 0, z0 - 2); sc.add(tr); for (let k = 0; k < 8; k++) { const t = PT.tree(k % 2 === 0, rnd(1.1, 1.5)); t.position.set((k < 4 ? -1 : 1) * (4 + (k % 4) * 2.2), 0, z0 + rnd(-2, 1)); sc.add(t); }
  for (let k = -4; k <= 4; k++) sc.add(lantern(k * 1.5, 3.6 + Math.cos(k * .6) * .3, z0 + 1)); };
const lantern = (x, y, z) => { const l = X().emojiSprite('🏮', 1); l.position.set(x, y, z); return l; };
// ---------- piezas premium de los duelos (kendo, tsunahiki, karuta, daruma otoshi) ----------
const lathe3 = (pts, seg = 40) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j][0] * s, pts[j][1], pts[j][0] * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const rep = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = 1000; t.repeat.set(x, y); return t; };
// madera con veta (tablones opcionales)
const woodTex = (base = '#b98a55', planks = 0, w = 256, h = 256) => X().canvasTex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 90; k++) { g.strokeStyle = `rgba(${k % 3 ? '70,40,15' : '255,235,200'},${rnd(.04, .14)})`; g.lineWidth = rnd(.6, 2.4); const y = rnd(0, h), f = rnd(.01, .04), A = rnd(.5, 3); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * f + k) * A); g.stroke(); }
  if (planks) { const ph = h / planks; for (let k = 0; k < planks; k++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .08)})`; g.fillRect(0, k * ph, w, ph); g.fillStyle = 'rgba(40,22,8,.55)'; g.fillRect(0, k * ph, w, 2); const x = rnd(20, w - 20); g.fillRect(x, k * ph, 2, ph); } } });
// shinai: cuatro duelas de bambú, sakigawa y nakayui de cuero, tsuru, tsuka blanca, tsuba de cuero y tsubadome
const shinaiP = (L) => { const TH = T(), g = new TH.Group(), bam = Mt(0xe9d394, { roughness: .45 }), lea = Mt(0xf4eddc, { roughness: .8 }), dk = Mt(0x2a1a10, { roughness: .55 }), bl = L - .3;
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, s = mesh(new TH.CylinderGeometry(.019, .027, bl, 6), bam); s.rotation.x = Math.PI / 2; s.position.set(Math.cos(a) * .02, Math.sin(a) * .02, .3 + bl / 2); g.add(s); }
  for (let k = 1; k < 4; k++) { const n = mesh(new TH.TorusGeometry(.045, .007, 5, 12), Mt(0xc9a860)); n.position.z = .3 + bl * k / 4.4; g.add(n); }
  const cap = mesh(new TH.CylinderGeometry(.036, .04, .1, 12), lea); cap.rotation.x = Math.PI / 2; cap.position.z = L - .05; g.add(cap); const capT = mesh(new TH.SphereGeometry(.036, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), lea); capT.rotation.x = Math.PI / 2; capT.position.z = L; g.add(capT);
  const nak = mesh(new TH.CylinderGeometry(.042, .042, .04, 12), lea); nak.rotation.x = Math.PI / 2; nak.position.z = .3 + bl * .74; g.add(nak);
  const tsu = mesh(new TH.CylinderGeometry(.005, .005, L - .14, 4), Mt(0x2b2b33)); tsu.rotation.x = Math.PI / 2; tsu.position.set(0, .043, (L + .14) / 2); g.add(tsu);
  const grip = mesh(new TH.CylinderGeometry(.043, .047, .44, 14), lea); grip.rotation.x = Math.PI / 2; grip.position.z = .05; g.add(grip); const gk = mesh(new TH.TorusGeometry(.045, .009, 6, 14), Mt(0x8a5a30)); gk.position.z = -.16; g.add(gk);
  const tb = mesh(new TH.CylinderGeometry(.12, .12, .026, 22), dk); tb.rotation.x = Math.PI / 2; tb.position.z = .28; g.add(tb); const tbr = mesh(new TH.TorusGeometry(.12, .009, 6, 26), Mt(0x6a4a2a)); tbr.position.z = .28; g.add(tbr);
  const td = mesh(new TH.CylinderGeometry(.05, .05, .03, 14), Mt(0xc0282a)); td.rotation.x = Math.PI / 2; td.position.z = .305; g.add(td); return g; };
// bōgu en su soporte: men con rejilla de metal y futon, dō lacado, tare y kote
const boguP = (himo = 0xc0282a) => { const TH = T(), g = new TH.Group(), navy = Mt(0x1e2742, { roughness: .95 }), navy2 = Mt(0x2a3557, { roughness: .9 }), lac = Mt(0x17120f, { roughness: .22, metalness: .25 }), wood = Mt(0x6b4a2e, { roughness: .7 }), gold = Mt(0xd8b24a, { metalness: .85, roughness: .3 }), silver = Mt(0xc9ccd2, { metalness: .9, roughness: .25 }), lea = Mt(0x5a2f1c, { roughness: .55 }), hm = Mt(himo, { roughness: .7 });
  g.add(mesh(new TH.CylinderGeometry(.045, .055, 1.55, 8), wood, 0, .78, -.05)); g.add(mesh(new TH.BoxGeometry(.8, .07, .55), wood, 0, .035, 0)); g.add(mesh(new TH.BoxGeometry(.78, .05, .05), wood, 0, 1.18, -.05));
  // tare: faldón de 5 placas acolchadas
  for (let k = -2; k <= 2; k++) { const f = mesh(new TH.BoxGeometry(k ? .17 : .22, .34, .05), navy2, k * .19, .62, .17 - Math.abs(k) * .045); f.rotation.y = -k * .32; g.add(f); for (let r = 0; r < 4; r++) g.add(mesh(new TH.BoxGeometry(k ? .16 : .2, .008, .055), Mt(0x7a86a8), k * .19, .5 + r * .075, .17 - Math.abs(k) * .045)); }
  g.add(mesh(new TH.BoxGeometry(.9, .1, .22), navy, 0, .8, .06));
  // dō: peto lacado con mune de cuero y emblema dorado
  const doo = mesh(new TH.SphereGeometry(.4, 28, 16, Math.PI * .08, Math.PI * .84, Math.PI * .34, Math.PI * .36), lac); doo.scale.set(1.05, 1.35, .75); doo.position.set(0, 1.02, -.02); g.add(doo);
  const mune = mesh(new TH.SphereGeometry(.38, 24, 10, Math.PI * .14, Math.PI * .72, Math.PI * .2, Math.PI * .14), lea); mune.scale.set(1.05, 1.35, .75); mune.position.set(0, 1.02, -.02); g.add(mune);
  const mon = mesh(new TH.CylinderGeometry(.06, .06, .02, 20), gold); mon.rotation.x = Math.PI / 2; mon.position.set(0, 1.0, .29); g.add(mon); g.add(mesh(new TH.TorusGeometry(.075, .008, 6, 20), gold, 0, 1.0, .29));
  // men: casco acolchado con rejilla (mengane) y orejeras
  const men = new TH.Group(); men.position.set(0, 1.58, 0); g.add(men);
  const dome = mesh(new TH.SphereGeometry(.24, 24, 14, Math.PI * .75, Math.PI * 1.5, 0, Math.PI * .62), navy); dome.scale.set(1, 1.1, 1.05); men.add(dome);
  const back = mesh(new TH.SphereGeometry(.27, 20, 8, Math.PI * .7, Math.PI * 1.6, Math.PI * .5, Math.PI * .22), navy2); back.scale.set(1.1, 1.6, 1.1); back.position.y = .06; men.add(back);
  for (let k = 0; k < 13; k++) { const y = .17 - k * .032, r = .2 * Math.sqrt(Math.max(.15, 1 - Math.pow((y - .0) / .24, 2))); const bar = mesh(new TH.TorusGeometry(r, .006, 4, 16, Math.PI * .8), silver); bar.rotation.set(-Math.PI / 2, 0, Math.PI * .1); bar.position.y = y; bar.position.z = .02; men.add(bar); }
  const vb = mesh(new TH.TorusGeometry(.2, .011, 5, 20, Math.PI * .95), silver); vb.rotation.y = Math.PI / 2; vb.rotation.z = -Math.PI * .47; vb.position.set(0, -.02, .02); men.add(vb);
  const ring = mesh(new TH.TorusGeometry(.215, .02, 6, 28), lea); ring.scale.set(1, 1.12, 1); ring.position.z = .05; men.add(ring);
  [-1, 1].forEach(s => { const fl = mesh(new TH.BoxGeometry(.05, .36, .26), navy2, s * .25, -.12, -.05); fl.rotation.z = s * .18; men.add(fl); for (let r = 0; r < 4; r++) men.add(mesh(new TH.BoxGeometry(.055, .008, .27), Mt(0x7a86a8), s * (.25 + .01), -.24 + r * .07, -.05));
    const h = mesh(new TH.CylinderGeometry(.012, .012, .55, 5), hm, s * .2, -.2, -.22); h.rotation.z = s * .15; men.add(h); });
  // kote: guantes sobre la base
  [-1, 1].forEach(s => { const kg = new TH.Group(); kg.position.set(s * .2, .14, .15); kg.rotation.y = s * .4; g.add(kg); const cuff = mesh(new TH.CylinderGeometry(.08, .085, .2, 14), navy2); cuff.rotation.x = Math.PI / 2; cuff.position.z = -.1; kg.add(cuff); const hand = mesh(new TH.SphereGeometry(.09, 14, 10), lea); hand.scale.set(1, .8, 1.3); hand.position.z = .06; kg.add(hand); const th = mesh(new TH.SphereGeometry(.035, 8, 6), lea); th.position.set(s * .08, .02, .06); kg.add(th); });
  return g; };
// tsuna: cuerda de paja torcida en tres cabos, puntas deshilachadas
const tsunaP = (len = 8) => { const TH = T(), B = G.FZ_FX2.B(), n = Math.round(len / .07), R = .045;
  for (let s = 0; s < 3; s++) { let prev = null; for (let k = 0; k <= n; k++) { const x = -len / 2 + k * len / n, a = x * 7 + s * 2.094, p = [x, Math.cos(a) * R, Math.sin(a) * R]; if (prev) B.seg(prev, p, .05, 0, [0xd8b77c, 0xc9a266, 0xe2c590][s], 'cyl'); prev = p; } }
  [-1, 1].forEach(sd => { for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28; B.seg([sd * len / 2, Math.cos(a) * .045, Math.sin(a) * .045], [sd * (len / 2 + .2 + rnd(0, .12)), Math.cos(a) * .11 + rnd(-.04, .02) - .05, Math.sin(a) * .11], .011, 0, 0xe8d2a0, 'cyl'); } B.add('cyl12', sd * (len / 2 - .06), 0, 0, .15, .1, .15, 0xc0282a, 0, 0, Math.PI / 2); B.add('cyl12', sd * (len / 2 - .17), 0, 0, .14, .05, .14, 0xf6f1e6, 0, 0, Math.PI / 2); });
  const g = new TH.Group(); g.add(B.mesh({ noise: .12, m: { flatShading: false, roughness: .95 } })); return g; };
// moño kōhaku (rojo y blanco) con shide de papel: marca el centro de la cuerda
const kohakuP = () => { const TH = T(), g = new TH.Group(), red = Mt(0xd21f2b, { roughness: .45 }), wh = Mt(0xfaf7f0, { roughness: .5 });
  [-1, 1].forEach(s => { const l = mesh(new TH.TorusGeometry(.12, .035, 8, 22), s < 0 ? red : wh); l.scale.set(1.1, .62, .45); l.position.set(s * .14, .07, .07); l.rotation.z = s * .25; g.add(l);
    const t = mesh(new TH.BoxGeometry(.08, .42, .018), s < 0 ? wh : red); t.position.set(s * .07, -.2, .07); t.rotation.z = s * .22; g.add(t); });
  g.add(mesh(new TH.SphereGeometry(.07, 14, 10), red, 0, .05, .08));
  for (let k = 0; k < 4; k++) g.add(mesh(new TH.BoxGeometry(.11, .1, .01), wh, (k % 2 ? .05 : -.05), -.12 - k * .1, -.06)); return g; };
// carta de karuta (torifuda): papel washi, marco verde con filete dorado, kana en círculo rojo, dibujo y palabra
const KAR_GL = { '🌸': 'sakura', '🗻': 'yama', '🐟': 'fish', '🍵': 'tea', '🐱': 'cat', '🐶': 'dog', '🌙': 'moon', '☀️': 'sun', '🍙': 'onigiri', '🎋': 'bamboo', '⛩️': 'torii', '🐉': 'dragon', '🌊': 'wave', '🍎': 'apple' };
const KAR_KANA = { sakura: 'さくら', yama: 'やま', sakana: 'さかな', ocha: 'おちゃ', neko: 'ねこ', inu: 'いぬ', tsuki: 'つき', hi: 'ひ', onigiri: 'おにぎり', take: 'たけ', torii: 'とりい', 'ryū': 'りゅう', umi: 'うみ', ringo: 'りんご' };
const KAR_CV = {}, JFONT = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
const karCanvas = (W) => { if (KAR_CV[W[0]]) return KAR_CV[W[0]]; const c = document.createElement('canvas'); c.width = 200; c.height = 280; const g = c.getContext('2d'), kana = KAR_KANA[W[1]] || W[1];
  const gr = g.createLinearGradient(0, 0, 200, 280); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f1e6cc'); g.fillStyle = gr; g.fillRect(0, 0, 200, 280);
  for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(150,120,70,${rnd(.05, .14)})`; g.lineWidth = rnd(.5, 1.2); const x = rnd(0, 200), y = rnd(0, 280); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-14, 14), y + rnd(-6, 6), x + rnd(-24, 24), y + rnd(-10, 10)); g.stroke(); }
  g.lineWidth = 12; g.strokeStyle = '#1f5e3a'; g.strokeRect(6, 6, 188, 268); g.lineWidth = 2.5; g.strokeStyle = '#c9a24a'; g.strokeRect(15, 15, 170, 250);
  const gl = G.FZ_GLYPHTEX && G.FZ_GLYPHTEX(KAR_GL[W[0]]); if (gl && gl.image) { g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.drawImage(gl.image, 38, 62, 124, 124); g.restore(); }
  g.fillStyle = '#c0282a'; g.beginPath(); g.arc(44, 44, 23, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a1218'; g.stroke(); g.fillStyle = '#fff'; g.font = `900 28px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kana[0], 44, 46);
  g.fillStyle = '#2a1d14'; g.font = `900 ${kana.length > 3 ? 26 : 32}px ${JFONT}`; g.fillText(kana, 100, 222); g.font = '700 15px system-ui,sans-serif'; g.fillStyle = '#7a5a3a'; g.fillText(W[1], 100, 250);
  return (KAR_CV[W[0]] = c); };
const KAR_URL = {}; const karUrl = (W) => KAR_URL[W[0]] || (KAR_URL[W[0]] = karCanvas(W).toDataURL('image/png'));

// ===================== DUELO 1) Kendo: reflejos =====================
DUEL.kendo = { noFace: true, n: 'Duelo de Kendo', e: '🎋', d: 'Frente a frente con espadas de bambú. Espera el golpe del tambor y el grito «¡MEN!». El primero que toque gana el punto. Si tocas antes, pierdes el punto. Gana quien llegue a 2.', how: () => '👆 Toca al oír ¡MEN!',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#f7e1b5', '#f4d9a8', '#e8c28a'], 0xa8a49a, 2.3, { d: 7.8, h: 1.7, y: 1.2 });
    // shiaijō: tarima de tablones encerados con cinta blanca, líneas de salida y marca del centro; bōgu en soportes y estante de shinai
    { const fl = mesh(new TH.BoxGeometry(9, .06, 4), [Mt(0x8a5a30), Mt(0x8a5a30), new TH.MeshStandardMaterial({ map: rep(woodTex('#c9965c', 8, 512, 512), 2, 1), roughness: .35, metalness: .05 }), Mt(0x8a5a30), Mt(0x7a4e28), Mt(0x7a4e28)]); fl.position.y = .03; fl.receiveShadow = true; sc.add(fl);
      const tape = Mt(0xf8f6ef, { roughness: .6 }), tp = (w, d, x, z, r = 0) => { const t = mesh(new TH.BoxGeometry(w, .008, d), tape, x, .064, z); t.rotation.y = r; t.castShadow = false; sc.add(t); };
      tp(8.4, .07, 0, -1.7); tp(8.4, .07, 0, 1.7); tp(.07, 3.47, -4.2, 0); tp(.07, 3.47, 4.2, 0); [-1, 1].forEach(sd => tp(.06, .6, sd * 1.05, 0)); tp(.32, .05, 0, 0, .8); tp(.32, .05, 0, 0, -.8);
      [[-4.2, -1.7], [4.2, -1.7], [-4.2, 1.7], [4.2, 1.7]].forEach(([x, z], k) => { tp(.36, .07, x - Math.sign(x) * .18, z); });
      [[-1, 0xc0282a], [1, 0xf4f1ea]].forEach(([sd, hc]) => { const b = boguP(hc); b.position.set(sd * 3.7, .06, -2.6); b.rotation.y = -sd * .35; sc.add(b); });
      const rack = new TH.Group(); rack.position.set(0, .06, -3.1); sc.add(rack); const rw = Mt(0x5a3a20, { roughness: .6 }); [-1, 1].forEach(sd => rack.add(mesh(new TH.BoxGeometry(.08, 1.25, .08), rw, sd * .9, .62, 0))); [.35, 1.15].forEach(y => rack.add(mesh(new TH.BoxGeometry(1.95, .07, .1), rw, 0, y, 0)));
      for (let k = 0; k < 5; k++) { const sh = shinaiP(1.2); sh.rotation.x = -Math.PI / 2 + .12; sh.position.set(-.7 + k * .35, .2, .1); rack.add(sh); }
      // cuerda con farolitos entre dos postes (antes flotaban en el aire)
      [-6.4, 6.4].forEach(x => sc.add(mesh(new TH.CylinderGeometry(.08, .1, 4, 8), Mt(0x5a3a20), x, 2, -3)));
      const cord = mesh(new TH.CylinderGeometry(.015, .015, 12.8, 5), Mt(0x2a1a10), 0, 3.78, -3); cord.rotation.z = Math.PI / 2; sc.add(cord); for (let k = -3; k <= 3; k++) sc.add(lantern(k * 1.8, 3.4, -3)); }
    // tasuki: cinta roja (aka) y blanca (shiro) atada a la espalda de cada luchador
    P.forEach((p, i) => { const bx = new TH.Box3().setFromObject(p.mon), h = bx.max.y - bx.min.y, rib = new TH.Group(), m = Mt(i ? 0xf6f3ea : 0xd21f2b, { roughness: .5 });
      [-1, 1].forEach(s => { const t = mesh(new TH.BoxGeometry(.05, .5, .012), m, 0, -.25, s * .05); t.rotation.x = s * .18; rib.add(t); const l = mesh(new TH.TorusGeometry(.06, .02, 6, 14), m, 0, .02, s * .07); l.rotation.y = Math.PI / 2; l.scale.set(1, .7, 1); rib.add(l); });
      const bk = Math.min((bx.max.x - bx.min.x) / 2, .3); rib.position.set(p.mon.position.x + (i ? bk : -bk), bx.min.y + h * .5, p.mon.position.z); sc.add(rib); p.mon.attach(rib); });
    // shinai de verdad (Mario 2026-12-17: el palo atravesaba a los personajes): va en las manos, frente al cuerpo, y el golpe se detiene en el men (la cabeza) del rival
    const L = 1.25, HY = .78, HZ = .46;
    const shinai = () => shinaiP(L); // cuatro duelas de bambú, cuero y tsuba (premium)
    P.forEach((p, i) => { const g = shinai(); sc.add(g); p.sw = g; p.ang = .35; p.side = 0; });
    // cada cuadro: la espada sigue al luchador y apunta al rival (ang = qué tan alzada, side = desviada a un lado)
    const swUpd = () => P.forEach((p, i) => { const dir = i ? -1 : 1, m = p.mon.position; p.sw.position.set(m.x + dir * HZ, m.y + HY, m.z + .12 * dir); p.sw.rotation.set(0, 0, 0, 'YXZ'); p.sw.rotation.y = dir * Math.PI / 2 + p.side * dir; p.sw.rotation.x = -p.ang; });
    P.forEach(p => p.sw.rotation.order = 'YXZ'); st.upd.push(swUpd); swUpd();
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let state = 'wait', t0 = 0;
    const tap = (i) => { const p = P[i]; if (p.done) return; p.done = true; if (state === 'wait') { p.foul = true; C.sfx.lose(); tg.set(i, '❌ ¡Antes de tiempo!'); tg.place(); } else if (state === 'go') { p.t = performance.now() - t0; } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    while (P[0].pts < 2 && P[1].pts < 2) { P.forEach((p, i) => { p.done = false; p.foul = false; p.t = null; tg.set(i, '⭐'.repeat(p.pts) || '·'); }); tg.place(); state = 'wait'; await sleep(rnd(1300, 3600));
      if (Math.random() < .4) { C.tone(330, 0, .12, 'sine', .1); C.banner('🐦 …', 500); P.forEach((p, i) => { if (p.cpu && Math.random() < G.FZ_P(p.cpu, .08)) tap(i); }); await sleep(rnd(700, 1500)); }
      if (!P.some(p => p.foul)) { state = 'go'; t0 = performance.now(); Z().drum(300); C.banner('<b class="big">¡MEN!</b>', 600, 'cd'); P.forEach((p, i) => { if (p.cpu && !p.done) setTimeout(() => tap(i), G.FZ_T(p.cpu, rnd(300, 560))); }); await sleep(1100); }
      state = 'show'; let w = -1; const f = P.findIndex(p => p.foul); if (f >= 0) w = 1 - f; else { const ok = [0, 1].filter(i => P[i].t != null).sort((a, b) => P[a].t - P[b].t); if (ok.length) w = ok[0]; }
      if (w >= 0) { const p = P[w], q = P[1 - w], x0 = p.mon.position.x, dir = w ? -1 : 1; P[w].pts++;
        // el que pega: alza la espada (furikaburi) y da un paso largo (fumikomi) hasta quedar a distancia de golpe, sin chocar con el rival
        const hitAng = Math.asin(Math.min(.9, (1.38 - HY) / L)), reach = HZ + L * Math.cos(hitAng) - .18, x1 = q.mon.position.x - dir * reach;
        await st.tween(150, k => { p.ang = .35 + (1.9 - .35) * k; q.side = .55 * k; q.ang = .35 - .45 * k; });
        await st.tween(170, k => { p.mon.position.x = x0 + (x1 - x0) * k; p.ang = 1.9 + (hitAng - 1.9) * k; });
        C.sfx.hit(); Z().drum && Z().drum(160); st.burst(q.mon.position.clone().setY(1.45), ['#fff', '#ffd45a'], 18, { spd: 4 }); act(q.mon, 'fall', 1.4); q.mon.userData.hitK = 1; C.banner('<b class="big">¡MEN!</b>', 450, 'cd');
        await sleep(350); await st.tween(380, k => { p.mon.position.x = x1 + (x0 - x1) * k; p.ang = hitAng + (.35 - hitAng) * k; q.side = .55 * (1 - k); q.ang = -.1 + .45 * k; }); act(p.mon, 'cheer', 1.4); tg.set(w, '🎋 ¡Punto!'); tg.place(); }
      else await C.banner('Nadie tocó…', 700); await sleep(1000); }
    off(); tg.rm(); const ku = st.upd.indexOf(swUpd); if (ku >= 0) st.upd.splice(ku, 1); return end(F, P); } };

// ===================== DUELO 2) Tsunahiki: jalar la cuerda =====================
DUEL.cuerda = { n: 'Tsunahiki', e: '🪢', d: 'Jalen la cuerda del festival. Toca lo más rápido que puedas para traer la cinta roja a tu lado. 12 segundos.', how: () => '👆 Toca rápido',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#9fd3ff', '#d7efff', '#fff4d6'], 0x8fbf6a, 2.6, { d: 9.2, h: 1.9, y: 1.1 });
    // tsuna de paja torcida y moño kōhaku al centro (antes un cilindro liso y una caja roja)
    const rope = tsunaP(8); rope.position.y = .9; sc.add(rope); const rib = kohakuP(); rib.position.y = .9; sc.add(rib);
    // cancha: línea de cal al centro, líneas de victoria y estandartes de bambú con el color de cada equipo
    { const chalk = Mt(0xfbfaf4, { roughness: 1 }), ln = (x, w = .08, d = 2.6) => { const l = mesh(new TH.BoxGeometry(w, .012, d), chalk, x, .008, 0); l.castShadow = false; sc.add(l); };
      ln(0, .1); [-2, 2].forEach(x => ln(x, .07, 2.2)); const pad = mesh(new TH.BoxGeometry(7.4, .02, 2.8), new TH.MeshStandardMaterial({ map: rep(X().canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b89a62'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${k % 2 ? '255,240,200' : '90,60,25'},${rnd(.08, .25)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } }), 4, 2), roughness: 1 }), 0, .005, 0); pad.castShadow = false; sc.add(pad);
      [[-1, 0], [1, 1]].forEach(([sd, i]) => { const c = col(i), pole = new TH.Group(); pole.position.set(sd * 2, 0, -1.6); sc.add(pole); const bam = Mt(0x7d9a3a, { roughness: .5 });
        pole.add(mesh(new TH.CylinderGeometry(.04, .05, 2.6, 8), bam, 0, 1.3, 0)); for (let k = 1; k < 5; k++) pole.add(mesh(new TH.CylinderGeometry(.055, .055, .04, 8), Mt(0x5f7a2a), 0, k * .55, 0));
        const fl = mesh(new TH.BoxGeometry(.55, 1.3, .03), Mt(c, { roughness: .6 }), -sd * .33, 1.75, 0); pole.add(fl); pole.add(mesh(new TH.BoxGeometry(.06, 1.3, .035), Mt(0xffffff), -sd * .07, 1.75, 0)); { const bar = mesh(new TH.CylinderGeometry(.015, .015, .66, 5), bam, -sd * .33, 2.42, 0); bar.rotation.z = Math.PI / 2; pole.add(bar); }
        const tw = mesh(new TH.CylinderGeometry(.26, .26, .5, 14), Mt(0xc9a76a, { roughness: 1 }), sd * .6, .25, -.2); tw.rotation.z = Math.PI / 2; pole.add(tw); [-.18, 0, .18].forEach(dx => { const r = mesh(new TH.TorusGeometry(.265, .02, 5, 16), Mt(0x6a4a2a), sd * .6 + dx, .25, -.2); r.rotation.y = Math.PI / 2; pole.add(r); }); }); }
    let x = 0, done = false;
    const tap = (i) => { if (done) return; x += (i ? .045 : -.045); P[i].mon.userData.hitK = .3; C.tone(220 + ri(40), 0, .05, 'sine', .04); };
    const off = C.pads(S0.pl, 'tap', tap); const ck = F.clock(12); await C.countdown(); const rate = P.map(p => rnd(6.2, 8.6));
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { if (p.cpu && Math.random() < rate[i] * dt) tap(i); }); x = Math.max(-1, Math.min(1, x)); rib.position.x = x * 2; rope.position.x = x * 2;
      P.forEach((p, i) => { p.mon.position.x = (i ? 2.6 : -2.6) + x * 2; p.mon.rotation.z = (i ? -1 : 1) * -.15; }); return t > 12 || Math.abs(x) >= 1; });
    done = true; ck.rm(); off(); const w = x >= 0 ? 1 : 0; P[w].pts = 1; act(P[w].mon, 'cheer', 2); act(P[1 - w].mon, 'fall', 2); C.sfx.fan(); await sleep(1600); return end(F, P); } };

// ===================== DUELO 3) Mochitsuki =====================
DUEL.mochi = { n: 'Mochitsuki', e: '🍡', d: 'El mazo sube y baja solo. Toca cuando el mazo esté abajo, sobre el mochi, para golpearlo. ¡Pero si la mano del ayudante está dentro, no golpees! 15 segundos.', how: () => '👆 Toca con el mazo abajo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#a9d4ff', '#e6f2ff', '#ffffff'], 0xf2f4f8, 2.8);
    P.forEach((p, i) => { const g = new TH.Group(); g.position.set(i ? .9 : -.9, 0, .8); sc.add(g); const usu = mesh(new TH.CylinderGeometry(.6, .5, .8, 16), Mt(0x8a5a2b)); usu.position.y = .4; g.add(usu); const mo = mesh(new TH.SphereGeometry(.45, 16, 10), Mt(0xfaf6ee)); mo.scale.y = .45; mo.position.y = .85; g.add(mo);
      const ham = new TH.Group(); ham.position.set(0, 1.9, 0); g.add(ham); const h1 = mesh(new TH.CylinderGeometry(.22, .22, .6, 12), Mt(0x9c6b3a)); h1.rotation.z = Math.PI / 2; h1.position.y = -.9; ham.add(h1); const h2 = mesh(new TH.CylinderGeometry(.04, .04, 1, 6), Mt(0x6b4423)); h2.position.y = -.45; ham.add(h2);
      const hand = C.emojiSprite('✋', .7); hand.position.set(0, 1.1, .4); hand.visible = false; g.add(hand); Object.assign(p, { g, mo, ham, hand, ph: rnd(0, 6), sq: 0 }); });
    const tg = F.tags(st, P.map(p => p.g), 'sm'); const low = (p) => Math.cos(p.ph) < -.8;
    const tap = (i) => { const p = P[i]; if (p.cool > 0) return; p.cool = .25; if (p.hand.visible) { p.pts -= 2; C.sfx.lose(); tg.set(i, '✋ ¡Cuidado!'); act(p.mon, 'fall', 1); } else if (low(p)) { p.pts++; p.sq = 1; C.sfx.hit(); st.burst(p.mo.getWorldPosition(new TH.Vector3()), ['#fff'], 6, { spd: 2, size: .3 }); tg.set(i, '🍡 ' + p.pts); } else { tg.set(i, '💨'); } tg.place(); };
    const off = C.pads(S0.pl, 'tap', tap); const ck = F.clock(15); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); P.forEach((p, i) => { p.cool = (p.cool || 0) - dt; p.ph += dt * (3.2 + t * .12); p.ham.position.y = 1.5 + Math.cos(p.ph) * .5; p.ham.rotation.z = (i ? 1 : -1) * Math.cos(p.ph) * .3; p.sq = Math.max(0, p.sq - dt * 4); p.mo.scale.set(1 + p.sq * .3, .45 - p.sq * .15, 1 + p.sq * .3);
      if (!p.hand.visible && Math.random() < dt * .45) { p.hand.visible = true; p.hT = rnd(.7, 1.2); } if (p.hand.visible && (p.hT -= dt) < 0) p.hand.visible = false;
      if (p.cpu && low(p) && !p.hand.visible && Math.random() < dt * 9) tap(i); if (p.cpu && p.hand.visible && Math.random() < dt * .25) tap(i); }); return t > 15; });
    ck.rm(); off(); tg.rm(); return end(F, P); } };

// ===================== DUELO 4) Hanetsuki =====================
DUEL.hane = { n: 'Hanetsuki', e: '🏸', d: 'El volante va y viene. Toca cuando llegue cerca de ti para devolverlo; cada vez va más rápido. Si fallas, ¡te pintan la cara con tinta! Gana quien haga 3 puntos.', how: () => '👆 Toca cuando llegue',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#cfe8ff', '#eef7ff', '#fff'], 0xe7d9c0, 3);
    for (let k = -2; k <= 2; k++) { const pine = G.FZ_PARTS.pine(1); pine.position.set(k * 3, 0, -5); sc.add(pine); }
    const sh = new TH.Group(); const b = mesh(new TH.SphereGeometry(.12, 10, 8), Mt(0x111111)); sh.add(b); for (let k = 0; k < 4; k++) { const f = mesh(new TH.ConeGeometry(.06, .35, 5), Mt([0xff4d6d, 0xffd45a, 0x3dd6ff, 0x3cc47c][k])); f.position.y = .2; f.rotation.z = (k - 1.5) * .35; sh.add(f); } sc.add(sh);
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let to = 1, k = 0, dur = 1.6, hit = [false, false], ink = [0, 0];
    const tap = (i) => { if (i !== to || hit[i]) return; if (k > .72) { hit[i] = true; C.sfx.hit(); act(P[i].mon, 'jump', .8); } else { hit[i] = 'x'; } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    while (P[0].pts < 3 && P[1].pts < 3) { hit = [false, false]; k = 0; P[to].miss = Math.random() > .97 - (1.6 - dur) * .45; const from = to ? -2.6 : 2.6, dest = to ? 2.6 : -2.6; const lag = rnd(.04, .2);
      await F.runLoop(st, (t, dt) => { k = Math.min(1, t / dur); sh.position.set(from + (dest - from) * k, 1.3 + Math.sin(k * Math.PI) * 2.2, 0); sh.rotation.z += dt * 6; if (P[to].cpu && !hit[to] && k > .78 + lag && !P[to].miss) tap(to); return k >= 1 || hit[to] === true; });
      if (hit[to] === true) { to = 1 - to; dur = Math.max(.65, dur * .9); C.tone(880, 0, .06, 'sine', .06); }
      else { const l = to; P[1 - l].pts++; ink[l]++; C.sfx.lose(); act(P[l].mon, 'fall', 1.4); const dot = C.emojiSprite('⚫', .35); dot.position.set(rnd(-.2, .2), 1.2 + rnd(-.1, .15), .3); P[l].mon.add(dot);
        tg.set(0, '⭐'.repeat(P[0].pts) || '·'); tg.set(1, '⭐'.repeat(P[1].pts) || '·'); tg.place(); await C.banner(`¡Punto para ${X().esc(S0.pl[1 - l].name)}!`, 900); dur = 1.6; to = l; } }
    off(); tg.rm(); return end(F, P); } };

// ===================== DUELO 5) Karuta =====================
const KARUTA = [['🌸', 'sakura', 'flor de cerezo'], ['🗻', 'yama', 'montaña'], ['🐟', 'sakana', 'pez'], ['🍵', 'ocha', 'té'], ['🐱', 'neko', 'gato'], ['🐶', 'inu', 'perro'], ['🌙', 'tsuki', 'luna'], ['☀️', 'hi', 'sol'], ['🍙', 'onigiri', 'bola de arroz'], ['🎋', 'take', 'bambú'], ['⛩️', 'torii', 'puerta del templo'], ['🐉', 'ryū', 'dragón'], ['🌊', 'umi', 'mar'], ['🍎', 'ringo', 'manzana']];
DUEL.karuta = { n: 'Karuta', e: '🎴', d: 'Tanuki lee una palabra en japonés. Busca la carta correcta en tu esquina y tócala antes que tu rival. Si te equivocas, esperas esa ronda. Gana quien junte 4 cartas.', how: () => '👆 Toca la carta correcta',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#f4e7d0', '#f7eedd', '#fff8ec'], 0x7fae5a, 2.4, { d: 7, h: 2.3, y: .9 });
    // tatami con heri y cartas torifuda de verdad (papel washi, marco verde y dorado, kana y dibujo); al fondo la caja lacada de las cartas
    const DR = G.FZ_DRESS, tat = mesh(new TH.BoxGeometry(6, .05, 3.5), (DR && DR.tatami && DR.tatami(6, 3.5)) || Mt(0xd9cb8e)); tat.position.y = .03; sc.add(tat);
    [[0, -1.75, 6.04, .1], [0, 1.75, 6.04, .1]].forEach(([x, z, w, d]) => sc.add(mesh(new TH.BoxGeometry(w, .056, d), Mt(0x1e2a24, { roughness: .8 }), x, .03, z))); [-3, 3].forEach(x => sc.add(mesh(new TH.BoxGeometry(.1, .056, 3.5), Mt(0x1e2a24, { roughness: .8 }), x, .03, 0)));
    const cards = []; { const edge = Mt(0x1f5e3a, { roughness: .5 }), backM = new TH.MeshStandardMaterial({ map: X().canvasTex(64, 96, (g, w, h) => { g.fillStyle = '#1f5e3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); }), roughness: .5 }), deck = KARUTA.slice().sort(() => Math.random() - .5);
      for (let k = 0; k < 8; k++) { const tx = new TH.CanvasTexture(karCanvas(deck[k])); tx.colorSpace = 'srgb'; tx.anisotropy = 4;
        const c = new TH.Mesh(new TH.BoxGeometry(.62, .025, .86), [edge, edge, new TH.MeshStandardMaterial({ map: tx, roughness: .55 }), backM, edge, edge]); c.position.set(-1.8 + (k % 4) * 1.2, .07, -.6 + Math.floor(k / 4) * 1.2); c.rotation.y = rnd(-.15, .15); c.castShadow = c.receiveShadow = true; sc.add(c); cards.push(c); }
      const bx = new TH.Group(); bx.position.set(0, .055, -2.25); sc.add(bx); const lac = Mt(0x1a0d08, { roughness: .2, metalness: .2 }), gold = Mt(0xd8b24a, { metalness: .85, roughness: .3 });
      bx.add(mesh(new TH.BoxGeometry(.9, .26, .62), lac, 0, .13, 0)); bx.add(mesh(new TH.BoxGeometry(.96, .07, .68), lac, 0, .3, 0)); bx.add(mesh(new TH.BoxGeometry(.97, .012, .69), gold, 0, .27, 0));
      const lid = mesh(new TH.CylinderGeometry(.13, .13, .01, 24), gold, 0, .34, 0); bx.add(lid); { const rg = mesh(new TH.TorusGeometry(.17, .01, 6, 28), gold, 0, .34, 0); rg.rotation.x = Math.PI / 2; bx.add(rg); }
      for (let k = 0; k < 6; k++) { const yc = new TH.Mesh(new TH.BoxGeometry(.56, .02, .8), [edge, edge, backM, backM, edge, edge]); yc.position.set(.95 + rnd(-.02, .02), .01 + k * .021, rnd(-.02, .02)); yc.rotation.y = rnd(-.06, .06); bx.add(yc); } }
    const box = document.createElement('div'); box.className = 'fz-pads'; document.getElementById('fzov').appendChild(box); const hs = [0, 1].filter(i => !P[i].cpu); const corners = [['l', 'b'], ['r', 'b']];
    const els = hs.map((i, k) => { const el = document.createElement('div'); el.className = `fz-kar ${corners[k][0]} ${corners[k][1]}`; { const all = (Object.getPrototypeOf(S0) || {}).pl || S0.pl, bi = all.indexOf(S0.pl[i]); el.style.setProperty('--c', C.COLS[bi >= 0 ? bi : i]); } el.classList.add('kp'); el.innerHTML = '<button></button>'.repeat(4); box.appendChild(el); return [i, el]; });
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); let ans = null, open = false, lock = [false, false], won = -1;
    const pick = (i, e) => { if (!open || lock[i]) return; if (e === ans) { open = false; won = i; } else { lock[i] = true; C.sfx.lose(); tg.set(i, '⏳'); tg.place(); } };
    await C.countdown();
    while (P[0].pts < 4 && P[1].pts < 4) { const W = KARUTA[ri(KARUTA.length)]; ans = W[0]; const opts = [W, ...KARUTA.filter(x => x !== W).sort(() => Math.random() - .5).slice(0, 3)];
      els.forEach(([i, el]) => { el.innerHTML = opts.slice().sort(() => Math.random() - .5).map(o => `<button data-e="${o[0]}"><img src="${karUrl(o)}" alt="${o[1]}" draggable="false"></button>`).join(''); /* cartas de verdad, sin emojis */ el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', ev => { ev.preventDefault(); pick(i, b.dataset.e); })); }); dispatchEvent(new Event('resize'));
      lock = [false, false]; won = -1; tg.set(0, '🎴 ' + P[0].pts); tg.set(1, '🎴 ' + P[1].pts); tg.place(); await C.banner(`<b class="big">${W[1]}</b><small>${KAR_KANA[W[1]] || ''} · ${W[2]}</small>`, 1400, 'cd'); if (K.speak) try { K.speak(W[1], 'ja'); } catch (e) { }
      open = true; P.forEach((p, i) => { if (p.cpu) setTimeout(() => pick(i, Math.random() < G.FZ_P(p.cpu, .82) ? ans : opts[1 + ri(3)][0]), G.FZ_T(p.cpu, rnd(1300, 2600))); });
      await F.runLoop(st, (t) => !open || t > 6 || (lock[0] && lock[1]));
      open = false; if (won >= 0) { P[won].pts++; C.sfx.coin(2); act(P[won].mon, 'jump', 1); const c = cards[ri(cards.length)]; st.burst(c.position.clone(), ['#ffd45a', '#fff'], 12, { spd: 3 }); } else await C.banner('Nadie la encontró', 600); await sleep(700); }
    box.remove(); tg.rm(); return end(F, P); } };

// ===================== DUELO 6) Daruma otoshi =====================
DUEL.otoshi = { n: 'Daruma Otoshi', e: '🔨', d: 'Saca las piezas de colores de debajo del daruma con tu martillo. Toca cuando la aguja esté en la zona verde. Si fallas dos veces, la torre se tambalea y pierdes una pieza. ¡Gana quien saque las 5 primero!', how: () => '👆 Toca en lo verde',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, P } = await duelScene(S0, ['#ffb070', '#ffd0a8', '#fff0e0'], 0x9a968c, 3, { d: 7, h: 1.6, y: 1.1 });
    const CL = [0xe0262e, 0x3d8bff, 0xffc21a, 0x3cc47c, 0x9b6bff];
    // piezas de madera lacada con bisel, veta y filetes dorados; daruma 3D de laca arriba y kozuchi (mazo) de madera junto a cada torre
    const bGeo = lathe3([[0, -.14], [.35, -.14], [.385, -.132], [.4, -.105], [.4, -.05], [.4, 0], [.4, .05], [.4, .105], [.385, .132], [.35, .14], [0, .14]], 44), grainT = rep(woodTex('#ffffff', 0, 256, 128), 3, 1), ringM = Mt(0xd8b24a, { metalness: .85, roughness: .28 });
    const block = (c) => { const b = new TH.Mesh(bGeo, new TH.MeshStandardMaterial({ color: c, map: grainT, roughness: .26, metalness: .05 })); b.castShadow = b.receiveShadow = true; [-.075, .075].forEach(y => { const r = mesh(new TH.TorusGeometry(.401, .008, 5, 40), ringM, 0, y, 0); r.rotation.x = Math.PI / 2; b.add(r); }); return b; };
    const DY = .02, mallet = () => { const m = new TH.Group(), wd = Mt(0xa8743f, { roughness: .45 }), dk = Mt(0x5a3a1e, { roughness: .5 });
      const head = new TH.Mesh(lathe3([[0, -.2], [.085, -.2], [.1, -.185], [.11, -.12], [.112, 0], [.11, .12], [.1, .185], [.085, .2], [0, .2]], 24), new TH.MeshStandardMaterial({ color: 0xc08a50, map: grainT, roughness: .4 })); head.rotation.z = Math.PI / 2; head.castShadow = true; m.add(head);
      [-.15, .15].forEach(x => { const r = mesh(new TH.TorusGeometry(.111, .012, 5, 24), dk, x, 0, 0); r.rotation.y = Math.PI / 2; m.add(r); });
      const hd = mesh(new TH.CylinderGeometry(.028, .034, .95, 10), wd, 0, 0, .5); hd.rotation.x = Math.PI / 2; m.add(hd); const cap = mesh(new TH.CylinderGeometry(.04, .04, .1, 10), dk, 0, 0, .95); cap.rotation.x = Math.PI / 2; m.add(cap); return m; };
    P.forEach((p, i) => { const g = new TH.Group(); g.position.set(i ? 1.2 : -1.2, 0, .6); sc.add(g); p.blocks = CL.map((c, k) => { const b = block(c); b.position.y = .14 + k * .29; g.add(b); return b; });
      const d = G.FZ_DARUMA3D ? G.FZ_DARUMA3D({ col: 0xc8161d, s: .4, eyes: 2, lite: true }) : (G.FZ_PARTS.daruma ? G.FZ_PARTS.daruma(.55) : mesh(new TH.SphereGeometry(.4, 16, 12), Mt(0xd7261e))); d.position.y = 5 * .29 + DY; g.add(d);
      const s0 = i ? -1 : 1, pv = new TH.Group(); pv.position.set(s0 * .63, .14, -.95); g.add(pv); const mm = mallet(); mm.position.z = .95; mm.rotation.y = Math.PI; pv.add(mm); pv.userData.rest = s0 * .55; // el mango va hacia atrás: se ve la cabeza junto a la pieza de abajo pv.rotation.y = pv.userData.rest;
      Object.assign(p, { g, d, pv, ph: rnd(0, 6), miss: 0, left: 5 }); });
    // golpe del mazo: entra rápido, pega a la pieza de abajo y regresa (k de 0 a 1 dentro del mismo tween)
    const swing = (p, k, miss) => { const r = p.pv.userData.rest, hit = miss ? -r * .35 : 0; p.pv.rotation.y = k < .3 ? r + (hit - r) * Math.pow(k / .3, 2) : hit + (r - hit) * Math.min(1, (k - .3) / .7); };
    const box = document.createElement('div'); box.className = 'fz-meters fz-ot'; box.innerHTML = P.map((p, i) => `<div class="fz-otw ${i ? 'r' : 'l'}" style="--c:${C.COLS[i]}"><div class="fz-otn"><img src="${C.img(S0.pl[i].c)}" alt=""><span>${C.esc(S0.pl[i].name)}</span><em>${i ? '▶' : '◀'}</em></div><div class="fz-meter"><i></i><b></b></div></div>`).join(''); /* Mario: cada barra con la cara y el nombre, del lado de su personaje */ document.getElementById('fzov').appendChild(box); const needles = [...box.querySelectorAll('b')];
    const tg = F.tags(st, P.map(p => p.g), 'sm'); const val = (p) => (Math.sin(p.ph) + 1) / 2, ok = (p) => Math.abs(val(p) - .5) < .085; /* Mario: zona verde más chica (antes .12) */ let done = false;
    const tap = async (i) => { const p = P[i]; if (done || p.busy) return; p.busy = true; if (ok(p)) { const b = p.blocks[5 - p.left]; p.left--; C.sfx.hit(); const x0 = b.position.x; await st.tween(260, k => { swing(p, k); const kb = Math.max(0, (k - .25) / .75); b.position.x = x0 + (i ? 1 : -1) * 3 * kb; if (kb > 0) b.rotation.z += .2; }); p.g.remove(b); p.blocks.slice(5 - p.left).forEach(o => o.position.y -= .29); p.d.position.y -= .29; tg.set(i, '🔨 ' + (5 - p.left)); }
      else { p.miss++; C.tone(160, 0, .15, 'sine', .1); await st.tween(400, k => { swing(p, k, 1); p.g.rotation.z = Math.sin(k * Math.PI * 4) * .08 * (1 - k); }); if (p.miss >= 2) { p.miss = 0; if (p.left < 5) { p.left++; const b = block(CL[5 - p.left]); p.g.add(b); p.blocks[5 - p.left] = b; p.blocks.slice(5 - p.left).forEach((o, k) => o.position.y = .14 + k * .29); p.d.position.y = p.left * .29 + DY; } tg.set(i, '😵'); act(p.mon, 'fall', 1); } }
      tg.place(); p.busy = false; };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { P.forEach((p, i) => { p.ph += dt * (3 + (5 - p.left) * .5); needles[i].style.left = (val(p) * 100) + '%'; if (p.cpu && !p.busy && Math.random() < dt * 4 && (ok(p) || Math.random() < G.FZ_P(p.cpu, .12))) tap(i); }); const w = P.findIndex(p => p.left <= 0); if (w >= 0) { P[w].pts = 1; return true; } return t > 40; });
    done = true; off(); box.remove(); if (!P.some(p => p.pts)) { P[0].pts = 5 - P[0].left; P[1].pts = 5 - P[1].left; } const w = P[0].pts >= P[1].pts ? 0 : 1; act(P[w].mon, 'cheer', 2); await sleep(1200); tg.rm(); return end(F, P); } };

// ===================== SOLO: escena para uno =====================
const soloScene = async (S0, sky, ground) => { const C = X(), F = Z(), st = S0.st, sc = st.newScene(...sky); st.setScene(sc); F.floor(sc, ground, 80); if (!look3(st, sc, -7) && !/2a1a4a/.test(sky[0])) backdrop(sc, -7); const mon = await C.makeMon(S0.pl[0].c, 1.35); sc.add(mon); return { sc, mon }; };
const soloTap = (S0, fn) => X().pads(S0.pl, 'tap', fn);

// SOLO 1) Shateki: tiro al blanco del festival
SOLO.shateki = { n: 'Shateki del Festival', e: '🎯', d: 'Los premios pasan por el estante. Toca cuando uno esté dentro de la mira para tumbarlo con el corcho. 20 segundos.', how: () => '👆 Toca con el premio en la mira',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#2a1a4a', '#5a2a5a', '#ff9a6b'], 0x8a8478); mon.position.set(0, 0, 3); mon.rotation.y = Math.PI;
    const stall = mesh(new TH.BoxGeometry(7, .2, 1.2), Mt(0xc8202a)); stall.position.set(0, 1.6, 0); sc.add(stall); const stall2 = stall.clone(); stall2.position.y = 2.8; sc.add(stall2); for (let k = -3; k <= 3; k++) sc.add(lantern(k, 4.3, -.3));
    const aim = new TH.Mesh(new TH.RingGeometry(.35, .45, 32), new TH.MeshBasicMaterial({ color: 0xff3355 })); aim.position.set(0, 2.15, .7); sc.add(aim);
    const items = []; for (let k = 0; k < 9; k++) { const s = toy3d(k); s.userData.row = k % 2; s.userData.x = -4 + k * 1.1; s.position.set(0, k % 2 ? 3.2 : 2, .1); sc.add(s); items.push(s); }
    st.look(new TH.Vector3(0, 2.2, 0), 7, 1.6); st.camP.copy(st.camT); let hits = 0, shots = 0, cool = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🎯 0'); tg.place();
    const tap = () => { if (cool > 0) return; cool = .3; shots++; C.tone(520, 0, .06, 'sine', .08); const hitIt = items.find(s => s.visible && Math.abs(s.position.x) < .4 && Math.abs(s.position.y - 2.15) < .7); if (hitIt) { hits++; C.sfx.coin(1); st.burst(hitIt.position.clone(), ['#ffd45a', '#fff'], 14, { spd: 3 }); hitIt.visible = false; setTimeout(() => hitIt.visible = true, 2500); act(mon, 'cheer', .8); tg.set(0, '🎯 ' + hits); tg.place(); } };
    const off = soloTap(S0, tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); cool -= dt; items.forEach(s => { s.userData.x += dt * (s.userData.row ? -1.3 : 1.6) * (1 + t * .03); if (s.userData.x > 5) s.userData.x -= 10; if (s.userData.x < -5) s.userData.x += 10; s.position.x = s.userData.x; s.position.y = (s.userData.row ? 3.2 : 2) + (Math.abs(s.position.x) < 1.2 ? -.55 * (s.userData.row ? 1 : -1) * Math.cos(s.position.x * 1.3) * 0 : 0); });
      aim.position.y = 2.15 + Math.sin(t * 1.3) * .6; items.forEach(s => s.position.y = s.userData.row ? 2.75 : 1.95); if (S0.pl[0].kind !== 'human' && Math.random() < dt * 2) tap(); return t > 20; });
    ck.rm(); off(); tg.rm(); return Math.min(1, hits / 8); } };

// premios 3D del puesto de tiro (antes emojis)
const toy3d = (k) => { const TH = T(), g = new TH.Group(), S = (c, o) => Mt(c, Object.assign({ roughness: .45 }, o || {})); const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new TH.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); g.add(o); return o; };
  switch (k % 7) {
    case 0: { const d = G.FZ_DARUMA ? G.FZ_DARUMA(.42) : add(new TH.SphereGeometry(.2, 14, 10), S(0xd7261e)); if (G.FZ_DARUMA) { d.position.y = -.2; g.add(d); } break; } // daruma
    case 1: { const c = [0xff4d6d, 0xffd23a, 0x3cc4ff][ri(3)]; add(new TH.SphereGeometry(.15, 14, 10), S(c, { roughness: .2 }), 0, 0, 0, 0, 0, 0, 1.25, 1, 1); [-1, 1].forEach(sd => add(new TH.ConeGeometry(.11, .16, 10), S(c, { roughness: .2 }), sd * .25, 0, 0, 0, 0, sd * Math.PI / 2)); break; } // caramelo
    case 2: { const b = add(new TH.CylinderGeometry(.12, .08, .62, 14), S(0xff3b3b), 0, 0, 0, 0, 0, Math.PI / 2); add(new TH.CylinderGeometry(.125, .125, .1, 14), S(0xffffff), -.1, 0, 0, 0, 0, Math.PI / 2); add(new TH.ConeGeometry(.1, .2, 4), S(0x2b6cd6), .38, 0, 0, 0, 0, -Math.PI / 2, 1, 1, .3); add(new TH.SphereGeometry(.05, 8, 6), S(0xffffff), -.24, .05, .09); add(new TH.SphereGeometry(.025, 6, 4), S(0x111111), -.24, .05, .13); add(new TH.CylinderGeometry(.015, .015, .5, 5), S(0x8a5a32), -.32, .1, 0); break; } // koinobori
    case 3: { const br = S(0xb07a44, { roughness: .9 }), lt = S(0xf0d0a0, { roughness: .9 }); add(new TH.SphereGeometry(.2, 14, 10), br, 0, -.12, 0); add(new TH.SphereGeometry(.15, 14, 10), br, 0, .16, 0); [-1, 1].forEach(sd => { add(new TH.SphereGeometry(.06, 8, 6), br, sd * .12, .29, 0); add(new TH.SphereGeometry(.07, 8, 6), br, sd * .2, -.06, .04); add(new TH.SphereGeometry(.075, 8, 6), br, sd * .11, -.3, .06); add(new TH.SphereGeometry(.02, 6, 4), S(0x111111), sd * .055, .19, .135); }); add(new TH.SphereGeometry(.06, 8, 6), lt, 0, .12, .12); add(new TH.SphereGeometry(.12, 10, 8), lt, 0, -.12, .1, 0, 0, 0, 1, 1, .5); add(new TH.SphereGeometry(.05, 8, 6), S(0xd7261e), 0, .02, .14, 0, 0, 0, 1.6, .7, .6); break; } // osito
    case 4: { const w = S(0xd8b070, { roughness: .6 }); add(new TH.CylinderGeometry(.03, .03, .36, 8), w, 0, -.1, 0); add(new TH.CylinderGeometry(.1, .06, .1, 14), w, 0, .1, 0); add(new TH.CylinderGeometry(.06, .08, .08, 14), w, 0, -.3, 0); add(new TH.SphereGeometry(.13, 14, 10), S(0xd7261e, { roughness: .2 }), .12, .32, 0); break; } // kendama
    case 5: { add(new TH.SphereGeometry(.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), S(0xdff6ff, { transparent: true, opacity: .75, roughness: .05 })); add(new TH.SphereGeometry(.03, 6, 4), S(0xff4d6d), .07, .08, .13); add(new TH.CylinderGeometry(.005, .005, .22, 4), S(0x555555), 0, -.11, 0); add(new TH.BoxGeometry(.1, .2, .005), S(0xffb0c8), 0, -.3, 0); break; } // furin
    case 6: { const tx = X().canvasTex(128, 128, (c) => { for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff4d6d', '#ffffff', '#ffd23a', '#ffffff', '#3cc4ff', '#ffffff'][i]; c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 64, i * 1.047, (i + 1) * 1.047 + .02); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 10, 0, 7); c.fill(); }); add(new TH.CylinderGeometry(.22, .22, .06, 24), [S(0xff8ab4), new TH.MeshStandardMaterial({ map: tx, roughness: .25 }), new TH.MeshStandardMaterial({ map: tx, roughness: .25 })], 0, .1, 0, Math.PI / 2, 0, 0); add(new TH.CylinderGeometry(.02, .02, .4, 6), S(0xffffff), 0, -.28, 0); break; } // paleta
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(1.6); return g; };
// pececito dorado 3D (mira hacia +x)
const goldfish = (k) => { const TH = T(), g = new TH.Group(), c = [0xff5a1a, 0xff7a2a, 0xffffff, 0xff3b1f][k % 4], m = Mt(c, { roughness: .3, emissive: c, emissiveIntensity: .12 }), fin = Mt(c === 0xffffff ? 0xff5a1a : 0xffa060, { roughness: .3, transparent: true, opacity: .85, side: 2 });
  const b = new TH.Mesh(new TH.SphereGeometry(.13, 14, 10), m); b.scale.set(1.5, .9, .85); g.add(b); if (c === 0xffffff) { const sp = new TH.Mesh(new TH.SphereGeometry(.07, 10, 8), Mt(0xff3b1f, { roughness: .3 })); sp.position.set(.04, .07, 0); sp.scale.set(1.4, .5, 1); g.add(sp); }
  const tail = new TH.Group(); tail.position.x = -.17; [.45, -.45].forEach(a => { const t = new TH.Mesh(new TH.ConeGeometry(.09, .22, 10), fin); t.rotation.z = Math.PI / 2 + a; t.position.set(-.07, a * .14, 0); t.scale.z = .25; tail.add(t); }); g.add(tail); g.userData.tail = tail;
  const df = new TH.Mesh(new TH.ConeGeometry(.05, .12, 8), fin); df.position.set(0, .12, 0); df.scale.z = .25; g.add(df); [-1, 1].forEach(sd => { const e = new TH.Mesh(new TH.SphereGeometry(.028, 8, 6), Mt(0x111111, { roughness: .1 })); e.position.set(.14, .03, sd * .08); g.add(e); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// SOLO 2) Kingyo-sukui: pescar pececitos dorados
SOLO.kingyo = { n: 'Kingyo-sukui', e: '🐠', d: 'Tu red de papel (poi) da vueltas sobre la tina. Toca cuando un pececito esté debajo. Cada intento moja el papel: tienes 6 intentos.', how: () => '👆 Toca con un pez debajo',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#141a4a', '#2a2a6a', '#6a4a8a'], 0x8a8478); mon.position.set(0, 0, 3.4); mon.rotation.y = Math.PI;
    const tub = mesh(new TH.CylinderGeometry(2.6, 2.4, .6, 32), Mt(0x3d8bff, { roughness: .2 })); tub.position.y = .3; sc.add(tub); const WP = G.FZ_PAIS && G.FZ_PAIS.water, water = WP ? WP(new TH.CircleGeometry(2.45, 48), { r: 2.45, deep: '#0d3c8a', shallow: '#4aa8f0', sky: '#a8b8f0', sun: '#ffe2b0' }) : mesh(new TH.CircleGeometry(2.45, 32), Mt(0x9fd8ff, { roughness: .05, transparent: true, opacity: .8 })); water.rotation.x = -Math.PI / 2; water.position.y = .62; sc.add(water);
    if (WP) { const bed = mesh(new TH.CircleGeometry(2.42, 32), Mt(0x5ab4ff, { roughness: .6 })); bed.rotation.x = -Math.PI / 2; bed.position.y = .2; sc.add(bed); const lip = mesh(new TH.TorusGeometry(2.55, .09, 8, 48), Mt(0xf4f8ff, { roughness: .3 })); lip.rotation.x = Math.PI / 2; lip.position.y = .62; sc.add(lip); }
    const fish = []; for (let k = 0; k < 7; k++) { const f = goldfish(k); f.scale.setScalar(1.6); f.position.y = WP ? .48 : .66; sc.add(f); fish.push({ f, a: rnd(0, 6), r: rnd(.4, 2), s: rnd(.5, 1.1) * (Math.random() < .5 ? 1 : -1), on: true }); }
    const poi = new TH.Mesh(new TH.RingGeometry(.35, .45, 24), new TH.MeshBasicMaterial({ color: 0xff4d6d })); poi.rotation.x = -Math.PI / 2; poi.position.y = .7; sc.add(poi);
    st.look(new TH.Vector3(0, .5, .4), 6.5, 5.5); st.camP.copy(st.camT); let tries = 6, got = 0, busy = false; const tg = F.tags(st, [mon], 'sm'); tg.set(0, `🐠 0 · ${'📄'.repeat(tries)}`); tg.place();
    const tap = async () => { if (busy || tries <= 0) return; busy = true; tries--; const c = fish.find(o => o.on && Math.hypot(o.f.position.x - poi.position.x, o.f.position.z - poi.position.z) < .5); if (c) { c.on = false; got++; C.sfx.coin(2); act(mon, 'cheer', .8); const p0 = c.f.position.clone(); await st.tween(500, k => { c.f.position.set(p0.x * (1 - k), .7 + Math.sin(k * Math.PI) * 1.5, p0.z + (3 - p0.z) * k); }); c.f.visible = false; } else { C.sfx.lose(); st.burst(poi.position.clone(), ['#9fd8ff', '#fff'], 10, { spd: 2 }); }
      tg.set(0, `🐠 ${got} · ${'📄'.repeat(tries)}`); tg.place(); busy = false; };
    const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { fish.forEach(o => { if (!o.on) return; o.a += o.s * dt; o.f.position.set(Math.cos(o.a) * o.r, WP ? .48 : .66, Math.sin(o.a) * o.r); const vx = -Math.sin(o.a) * o.s, vz = Math.cos(o.a) * o.s; o.f.rotation.y = -Math.atan2(vz, vx); if (o.f.userData.tail) o.f.userData.tail.rotation.y = Math.sin(t * 12 + o.a * 5) * .5; }); poi.position.set(Math.cos(t * .9) * 1.4, .72, Math.sin(t * 1.3) * 1.4); if (S0.pl[0].kind !== 'human' && Math.random() < dt * 1.2) tap(); return tries <= 0 && !busy || t > 40; });
    off(); tg.rm(); return Math.min(1, got / 4); } };

// SOLO 3) Takoyaki: voltear a tiempo
SOLO.takoyaki = { n: 'Takoyaki al Punto', e: '🐙', d: 'La luz recorre las bolitas de takoyaki. Toca para voltear la que está iluminada: dorada da punto, cruda no sirve y quemada resta. 20 segundos.', how: () => '👆 Voltea las doradas',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#ffb070', '#ffd0a8', '#fff0e0'], 0x8a8478); mon.position.set(0, 0, 3.2); mon.rotation.y = Math.PI;
    const plate = mesh(new TH.BoxGeometry(4, .3, 4), Mt(0x2b2b2b, { metalness: .5, roughness: .4 })); plate.position.y = .9; sc.add(plate);
    const balls = []; for (let k = 0; k < 9; k++) { const b = mesh(new TH.SphereGeometry(.42, 16, 12), Mt(0xf2e3b0)); b.position.set(-1.2 + (k % 3) * 1.2, 1.25, -1.2 + Math.floor(k / 3) * 1.2); sc.add(b); balls.push({ b, h: rnd(0, .4), r: rnd(.12, .2) }); }
    const hl = new TH.Mesh(new TH.RingGeometry(.48, .58, 24), new TH.MeshBasicMaterial({ color: 0x3dd6ff })); hl.rotation.x = -Math.PI / 2; sc.add(hl);
    st.look(new TH.Vector3(0, 1, 0), 6, 5.5); st.camP.copy(st.camT); let pts = 0, cur = 0, ct = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🐙 0'); tg.place();
    const colOf = (h) => h < .45 ? 0xf2e3b0 : h < .8 ? 0xd9902a : 0x3a2410;
    const tap = () => { const o = balls[cur]; if (o.h >= .45 && o.h < .8) { pts++; C.sfx.coin(1); act(mon, 'cheer', .6); } else if (o.h >= .8) { pts = Math.max(0, pts - 1); C.sfx.lose(); } else C.tone(200, 0, .08, 'sine', .06); const b0 = o.b.rotation.x; st.tween(250, k => o.b.rotation.x = b0 + Math.PI * k); o.h = 0; tg.set(0, '🐙 ' + pts); tg.place(); };
    const off = soloTap(S0, tap); const ck = F.clock(20); await C.countdown();
    await F.runLoop(st, (t, dt) => { ck.set(t); balls.forEach(o => { o.h = Math.min(1.2, o.h + o.r * dt); o.b.material.color.setHex(colOf(o.h)); }); ct += dt; if (ct > .42) { ct = 0; cur = (cur + 1) % 9; } hl.position.set(balls[cur].b.position.x, 1.06, balls[cur].b.position.z);
      if (S0.pl[0].kind !== 'human' && balls[cur].h >= .5 && balls[cur].h < .78 && Math.random() < dt * 6) tap(); return t > 20; });
    ck.rm(); off(); tg.rm(); return Math.min(1, pts / 10); } };

// SOLO 4) Torre de kakigōri
SOLO.kakigori = { n: 'Torre de Kakigōri', e: '🍧', d: 'Un bloque de hielo raspado va y viene. Toca para soltarlo encima de la torre: lo que sobresale se cae. ¡Haz la torre más alta!', how: () => '👆 Toca para soltar',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#a8e6ff', '#d8f4ff', '#fffaf0'], 0x8fbf6a); mon.position.set(2.4, 0, 1.5); mon.rotation.y = -Math.PI / 4;
    const SY = ['#ff6b8a', '#7ad3ff', '#ffe066', '#9be37a', '#c39bff']; let w = 1.8, x = 0, lvl = 0, mov = null, dirn = 1, done = false; const H = .38;
    const base = mesh(new TH.CylinderGeometry(1.3, 1, .3, 24), Mt(0xffffff)); base.position.y = .15; sc.add(base); let top = { x: 0, w };
    const spawn = () => { const m = mesh(new TH.BoxGeometry(w, H, 1.2), Mt(new TH.Color(SY[lvl % 5]).getHex())); m.position.set(-3, .3 + H / 2 + lvl * H, 0); sc.add(m); mov = m; x = -3; dirn = 1; };
    const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🍧 0'); tg.place(); spawn();
    const tap = () => { if (!mov || done) return; const L = Math.max(x - w / 2, top.x - top.w / 2), R = Math.min(x + w / 2, top.x + top.w / 2); if (R - L < .08) { done = true; C.sfx.lose(); const m = mov; st.tween(500, k => { m.position.y -= .1; m.rotation.z += .05; }); return; }
      w = R - L; const cx = (L + R) / 2; mov.scale.x = w / mov.geometry.parameters.width; mov.position.x = cx; top = { x: cx, w }; lvl++; C.sfx.hit(); act(mon, 'jump', .6); tg.set(0, '🍧 ' + lvl); tg.place(); st.look(new TH.Vector3(0, .8 + lvl * H * .8, 0), 6.5 + lvl * .12, 2.5); if (lvl >= 12) { done = true; return; } spawn(); };
    st.look(new TH.Vector3(0, .8, 0), 6.5, 2.5); st.camP.copy(st.camT); const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { if (mov && !done) { x += dirn * dt * (2.2 + lvl * .22); if (x > 3) dirn = -1; if (x < -3) dirn = 1; mov.position.x = x; if (S0.pl[0].kind !== 'human' && Math.abs(x - top.x) < .15 + Math.random() * .2 && Math.random() < dt * 10) tap(); } return done || t > 45; });
    off(); await sleep(900); tg.rm(); return Math.min(1, lvl / 9); } };

// SOLO 5) Yabusame: tiro con arco a caballo
SOLO.yabusame = { n: 'Yabusame', e: '🏹', d: 'Corres por la pista junto a los blancos de madera. Toca cuando un blanco quede frente a ti para disparar la flecha. Son 8 blancos.', how: () => '👆 Toca frente al blanco',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st; const { sc, mon } = await soloScene(S0, ['#bfe3ff', '#e6f4ff', '#fff8e6'], 0x8fbf6a);
    const track = mesh(new TH.BoxGeometry(2, .04, 200), Mt(0xc9a26b)); track.position.set(0, .02, -95); sc.add(track); for (let z = 0; z > -190; z -= 6) { const pine = G.FZ_PARTS.pine(.9); pine.position.set(-4, 0, z); sc.add(pine); }
    const tgs = []; for (let k = 0; k < 8; k++) { const g = new TH.Group(); g.position.set(2.6, 0, -14 - k * 20); const post = mesh(new TH.BoxGeometry(.12, 1.6, .12), Mt(0x6b4423)); post.position.y = .8; g.add(post); const bd = mesh(new TH.BoxGeometry(.06, .9, .9), Mt(0xfaf6ee)); bd.position.y = 1.9; g.add(bd); const eye = mesh(new TH.CylinderGeometry(.22, .22, .08, 16), Mt(0xd7261e)); eye.rotation.z = Math.PI / 2; eye.position.set(-.04, 1.9, 0); g.add(eye); sc.add(g); tgs.push({ g, bd, hit: false, done: false }); }
    let hits = 0, z = 0; const tg = F.tags(st, [mon], 'sm'); tg.set(0, '🏹 0'); tg.place();
    const tap = () => { const o = tgs.find(o => !o.done && Math.abs(o.g.position.z - z) < 1.3); C.tone(700, 0, .05, 'sine', .06); if (o) { o.done = true; o.hit = true; hits++; C.sfx.hit(); st.burst(o.g.position.clone().setY(1.9), ['#fff', '#ffd45a'], 14, { spd: 3 }); st.tween(300, k => o.bd.rotation.z = -k * 1.2); tg.set(0, '🏹 ' + hits); tg.place(); } };
    const off = soloTap(S0, tap); await C.countdown();
    await F.runLoop(st, (t, dt) => { z -= dt * 9; mon.position.set(0, 0, z); mon.rotation.y = Math.PI; st.look(new TH.Vector3(.8, 1, z - 3), 6, 2.6, -1); st.camP.copy(st.camT); tgs.forEach(o => { if (!o.done && o.g.position.z > z + 1.5) o.done = true; if (S0.pl[0].kind !== 'human' && !o.done && Math.abs(o.g.position.z - z) < .6 && Math.random() < .6) tap(); }); return z < -175; });
    off(); tg.rm(); return Math.min(1, hits / 7); } };

// ===================== PARA TODOS: Carrera en las nubes de Raijin =====================
MINI.nubes = { n: 'Nubes de Raijin', e: '☁️', d: 'Cada quien vuela en su nube. Muévete a los lados para atrapar los rayitos ⚡ y esquiva los nubarrones oscuros, que te paralizan un momento. 25 segundos.', how: () => '◀ ▶ para moverte',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#6fb6ff', '#bfe3ff', '#fff4e0'); st.setScene(sc); const n = S0.pl.length, LW = 3.4;
    for (let k = 0; k < 30; k++) { const c = mesh(new TH.SphereGeometry(rnd(1, 2.4), 12, 10), Mt(0xffffff, { roughness: 1 })); c.scale.y = .45; c.position.set(rnd(-20, 20), rnd(-6, -3), rnd(-60, 5)); sc.add(c); }
    const P = []; for (let i = 0; i < n; i++) { const g = new TH.Group(); const cx = F.laneX(i, n, LW); g.position.set(cx, 0, 2); sc.add(g); const cl = new TH.Group(); for (let k = 0; k < 5; k++) { const b = mesh(new TH.SphereGeometry(.45 + Math.random() * .2, 12, 10), Mt(0xffffff)); b.position.set((k - 2) * .35, 0, (k % 2) * .25); cl.add(b); } g.add(cl);
      const mon = await C.makeMon(S0.pl[i].c, 1.1); mon.position.y = .35; mon.rotation.y = Math.PI; g.add(mon); P.push({ g, cl, mon, cx, lane: 1, x: 0, pts: 0, stun: 0, cpu: G.FZ_CPU(S0.pl[i]) }); }
    const objs = []; const spawn = (z) => P.forEach((p, i) => { const bad = Math.random() < .3, lane = ri(3); const o = bad ? mesh(new TH.SphereGeometry(.5, 10, 8), Mt(0x45405a, { roughness: 1 })) : C.emojiSprite('⚡', .7); o.position.set(p.cx + (lane - 1) * 1, .8, z); sc.add(o); objs.push({ o, i, lane, bad, on: true }); });
    for (let z = -6; z > -60; z -= 4) spawn(z);
    G.FZ_FIT(st, new TH.Vector3(0, .5, -2), 6 + n * 1.6, 4.5, (n - 1) / 2 * LW + 1.2, 2); st.camP.copy(st.camT); const tg = F.tags(st, P.map(p => p.mon), 'sm');
    const off = F.pads2(S0.pl, (i, s) => { const p = P[i]; if (p.stun > 0) return; p.lane = Math.max(0, Math.min(2, p.lane + (s ? 1 : -1))); C.tone(600 + s * 100, 0, .04, 'sine', .04); });
    const ck = F.clock(25); await C.countdown(); let next = -60;
    await F.runLoop(st, (t, dt) => { ck.set(t); const v = 8 + t * .25; objs.forEach(ob => { ob.o.position.z += v * dt; if (ob.o.position.z > 6) { sc.remove(ob.o); ob.on = false; } }); next += v * dt; if (next > -56) { spawn(-60); next = -60; }
      P.forEach((p, i) => { p.stun -= dt; p.x += ((p.lane - 1) - p.x) * Math.min(1, dt * 10); p.g.position.x = p.cx + p.x; p.g.position.y = Math.sin(t * 3 + i) * .12; p.cl.rotation.z = (p.lane - 1 - p.x) * -.4; p.mon.rotation.z = p.stun > 0 ? Math.sin(t * 30) * .2 : 0;
        if (p.cpu && Math.random() < dt * 3) { const ahead = objs.filter(o => o.on && o.i === i && o.o.position.z > -8 && o.o.position.z < 1); const good = ahead.find(o => !o.bad), bad = ahead.find(o => o.bad && o.lane === p.lane); const want = good ? good.lane : bad ? (p.lane + 1 + ri(2)) % 3 : p.lane; if (want !== p.lane) p.lane += want > p.lane ? 1 : -1; } });
      objs.forEach(ob => { if (!ob.on) return; const p = P[ob.i]; if (Math.abs(ob.o.position.z - 2) < .5 && ob.lane === p.lane) { ob.on = false; sc.remove(ob.o); if (ob.bad) { p.stun = 1; p.pts = Math.max(0, p.pts - 1); C.tone(120, 0, .2, 'sine', .1); act(p.mon, 'fall', 1); } else { p.pts++; C.sfx.coin(1); } tg.set(ob.i, '⚡ ' + p.pts); tg.place(); } }); return t > 25; });
    ck.rm(); off(); await sleep(600); tg.rm(); return F.rankBy(n, i => P[i].pts); } };
const NAMES = { daruma: '¡Infla-ruma!', arbol: 'Trepa-Daruma', matcha: 'Matcha Express', buda: 'Un, Dos, ¡Buda!', pesca: '¡Pica, Koi!', taiko: 'Don-Don Taiko', caballitos: 'Galope Loco', linternas: 'Lluvia de Luces', sumo: '¡Hakkeyoi! Gran Sumo', memoria: 'Farolitos Gemelos', nubes: 'Nube Veloz', bola: 'Bola Loca', carritos: 'Turbo Carritos',
  kendo: '¡MEN!', cuerda: 'Tira-Tira', mochi: 'Pum-Mochi', hane: 'Hane-Hane', karuta: 'Karuta Rayo', otoshi: 'Martillazo', shateki: 'Tiro de Feria', kingyo: 'Pesca-Pez', takoyaki: 'Taco-Volteo', kakigori: 'Torre Helada', yabusame: 'Flecha Veloz' };
setTimeout(() => [MINI, DUEL, SOLO].forEach(R => Object.keys(R).forEach(k => { if (NAMES[k]) R[k].n = NAMES[k]; })), 0);
})();
