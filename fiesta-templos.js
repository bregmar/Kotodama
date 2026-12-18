// Kotodama: templos y edificios con detalle real para los 6 tableros de la Fiesta (G.FZ_TEMPLO).
// Tejados curvos con hileras de tejas y limatesas, ménsulas de tres pasos (kumimono), vigas que asoman, barandales con
// giboshi, escalinatas, linternas de piedra, faroles de papel que brillan, caja de ofrendas, campana y cuerda.
// Cada templo es UNA malla con colores por vértice (+ una malla que brilla): pocas llamadas de dibujo en iPad.
// localStorage.kFzTpl = '0' vuelve a los templos anteriores.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzTpl === '0'; } catch (e) { return false; } };
const X = () => G.FZ_FX2;
const sh = (hex, k) => { const c = new (T().Color)(hex); c.offsetHSL(0, 0, k); return c.getHex(); };
const PI = Math.PI;

// ---------- constructor local: piezas con posición y giro propios dentro de la malla juntada ----------
// L(B, ox, oy, oz, ry) devuelve el mismo API que B pero en coordenadas locales giradas
const L = (B, ox = 0, oy = 0, oz = 0, r0 = 0) => { const c = Math.cos(r0), s = Math.sin(r0), tp = (x, y, z) => [ox + x * c + z * s, oy + y, oz - x * s + z * c];
  const W = { B, add(k, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) { const p = tp(x, y, z); B.add(k, p[0], p[1], p[2], sx, sy, sz, col, ry + r0, rx, rz); return W; },
    addG(g, x = 0, y = 0, z = 0, ry = 0, col = null, sc = 1) { const p = tp(x, y, z); B.addG(g, p[0], p[1], p[2], ry + r0, col, sc); return W; },
    seg(a, b, r0_, r1, col, k) { B.seg(tp(a[0], a[1], a[2]), tp(b[0], b[1], b[2]), r0_, r1, col, k); return W; },
    sub(x, y, z, ry = 0) { const p = tp(x, y, z); return L(B, p[0], p[1], p[2], r0 + ry); } }; return W; };

// ---------- tejado: superficie de FX2.roofGeo + hileras de tejas redondas, limatesas, vigas bajo el alero ----------
// mismo contorno y curva que FX2.roofGeo (para que las piezas queden pegadas a la superficie)
const roofP = (w, d, h, o = {}) => { const rw = Math.max(0, w - d) * (o.ridge == null ? 1 : o.ridge), t1 = o.t1 || 1, lift = o.lift == null ? .28 : o.lift, hw = w / 2, hd = d / 2;
  const cornerK = (x, z) => { const dx = hw - Math.abs(x), dz = hd - Math.abs(z), dd = Math.hypot(dx, dz) / (Math.min(w, d) * .45); return Math.pow(Math.max(0, 1 - dd), 2); };
  const ridgeOf = (x, z) => Math.abs(z) >= hd - 1e-4 && Math.abs(x) < hw - 1e-4 ? [x / hw * rw / 2, 0] : [Math.sign(x || 1) * rw / 2, 0];
  return (x, z, t) => { const [qx, qz] = ridgeOf(x, z); const tt = t * t1, k = cornerK(x, z); return [x + (qx - x) * tt, h * Math.pow(tt, o.pw || 1.55) + lift * k * Math.pow(1 - tt, 2.2), z + (qz - z) * tt]; }; };
const roof = (W, x, y, z, w, d, h, o = {}) => { const X2 = X(), col = o.col || 0x3b4450, t1 = o.t1 || 1, P = roofP(w, d, h, o), hw = w / 2, hd = d / 2, roll = o.roll || sh(col, .07), dark = sh(col, -.12), at = (p) => [x + p[0], y + p[1] + .035, z + p[2]];
  W.addG(X2.roofGeo(w, d, h, o), x, y, z, 0);
  const NS = 5, rr = o.rr || .045, gap = o.gap || .3, line = (px, pz) => { let a = at(P(px, pz, 0)); for (let k = 1; k <= NS; k++) { const b = at(P(px, pz, k / NS * .999)); W.seg(a, b, rr, 0, roll, 'cyl6'); a = b; } };
  if (o.rolls !== false) { // tejas redondas (marugawara) en hileras desde el alero hacia arriba
    for (let q = -hw + gap; q < hw - gap * .6; q += gap) { line(q, hd); line(q, -hd); }
    for (let q = -hd + gap; q < hd - gap * .6; q += gap) { line(hw, q); line(-hw, q); } }
  // limatesas: cuatro lomos que bajan a las puntas con una teja de remate levantada
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => { let a = at(P(sx * hw, sz * hd, .98)); a[1] += .04; for (let k = 7; k >= 0; k--) { const b = at(P(sx * hw, sz * hd, k / 8)); b[1] += .06; W.seg(a, b, .085, 0, dark, 'cyl6'); a = b; }
    W.add('box', a[0] + sx * .04, a[1] + .1, a[2] + sz * .04, .16, .26, .16, dark, Math.atan2(sx, sz)); if (o.bells) { W.seg([a[0], a[1] - .05, a[2]], [a[0], a[1] - .42, a[2]], .012, 0, 0x6a5a3a, 'cyl6'); W.add('cyl', a[0], a[1] - .48, a[2], .1, .16, .1, o.bellCol || 0x9a7a2a); } });
  // vigas que asoman bajo el alero (taruki)
  if (o.rafters !== false) { const n0 = (a, b) => Math.max(2, Math.round((b - a) / .26)); const ry0 = (P(0, hd, 0)[1]) - .13;
    const iw = hw * (o.in || .78), id = hd * (o.in || .78), L0 = Math.min(hw - iw, hd - id) + .05;
    for (let k = 0, n = n0(-iw, iw); k <= n; k++) { const q = -iw + k * 2 * iw / n; [1, -1].forEach(sd => W.add('box', x + q, y + ry0 + .02, z + sd * (id + L0 / 2), .07, .07, L0, o.wood || 0x5a3a22)); }
    for (let k = 0, n = n0(-id, id); k <= n; k++) { const q = -id + k * 2 * id / n; [1, -1].forEach(sd => W.add('box', x + sd * (iw + L0 / 2), y + ry0 + .02, z + q, L0, .07, .07, o.wood || 0x5a3a22)); } }
  if (t1 < 1) return P;
  // cumbrera con onigawara y shachihoko dorados
  const rw = Math.max(0, w - d) * (o.ridge == null ? 1 : o.ridge);
  if (rw > .1) { const rh = o.oni === false ? .14 : .26; W.add('box', x, y + h + .04, z, rw + .3, rh, .26, dark); if (o.oni !== false) W.add('box', x, y + h + .24, z, rw + .2, .08, .2, sh(col, -.2)); [-1, 1].forEach(sd => { if (o.oni !== false) W.add('box', x + sd * (rw / 2 + .16), y + h + .2, z, .22, .55, .4, dark); if (o.shachi) { W.add('cone', x + sd * (rw / 2 + .1), y + h + .62, z, .16, .42, .2, 0xe8b72e, 0, 0, sd * .5).add('sph', x + sd * (rw / 2 + .16), y + h + .48, z, .2, .22, .22, 0xe8b72e); } }); }
  else if (o.hoju !== false) { W.add('cyl', x, y + h + .05, z, .34, .22, .34, dark).add('cyl12', x, y + h + .2, z, .26, .14, .26, 0xc9a032).add('sph', x, y + h + .42, z, .3, .38, .3, 0xe8b72e).add('cone', x, y + h + .66, z, .14, .24, .14, 0xe8b72e); }
  return P; };

// ---------- piezas ----------
// ménsula de tres pasos (masu + brazo + masu) sobre un poste, hacia (dx, dz)
const bracket = (W, x, y, z, dx, dz, col, n = 3) => { const ry = Math.atan2(dx, dz);
  for (let k = 0; k < n; k++) { const ex = .13 * k, yy = y + k * .13; W.add('box', x + dx * ex, yy, z + dz * ex, .16, .1, .16, col, ry).add('box', x + dx * (ex + .05), yy + .07, z + dz * (ex + .05), .1, .05, .32, sh(col, -.06), ry); } };
// barandal (kōran) entre dos puntos con postes y giboshi dorados
const rail = (W, a, b, y, col, o = {}) => { const L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L0 / (o.step || .55))), hh = o.h || .42, ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; W.add('box', x, y + hh / 2, z, .07, hh, .07, col); if (o.gib !== false && (k === 0 || k === n)) W.add('sph', x, y + hh + .05, z, .11, .14, .11, o.gib || 0xe8b72e); }
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; W.add('box', mx, y + hh, mz, .07, .06, L0, col, ry).add('box', mx, y + hh * .5, mz, .05, .04, L0, col, ry).add('box', mx, y + .06, mz, .07, .05, L0, col, ry); };
const railRect = (W, w, d, y, col, o = {}) => { const hw = w / 2, hd = d / 2, gap = o.gap || 0; if (gap) { rail(W, [-hw, hd], [-gap, hd], y, col, o); rail(W, [gap, hd], [hw, hd], y, col, o); } else rail(W, [-hw, hd], [hw, hd], y, col, o); rail(W, [hw, hd], [hw, -hd], y, col, o); rail(W, [hw, -hd], [-hw, -hd], y, col, o); rail(W, [-hw, -hd], [-hw, hd], y, col, o); };
// escalinata al frente (+z) con largueros
const stairs = (W, z0, h, w, col, o = {}) => { const n = Math.max(2, Math.round(h / .17)), dz = o.dz || .26; for (let k = 0; k < n; k++) W.add('box', 0, (k + .5) * h / n, z0 + (n - k - .5) * dz, w, h / n, dz + .02, sh(col, k % 2 ? .03 : 0));
  if (o.rail) [-1, 1].forEach(sd => { W.seg([sd * (w / 2 + .05), h + .45, z0], [sd * (w / 2 + .05), .45, z0 + n * dz], .035, 0, o.rail, 'cyl6'); for (let k = 0; k <= 2; k++) W.add('box', sd * (w / 2 + .05), h - k * h / 2 + .2 - .02, z0 + k * n * dz / 2, .07, .45, .07, o.rail); }); };
// linterna de piedra (tōrō); la ventana del fuego va a la malla que brilla (E)
const toro = (W, E, x, y, z, s = 1, col = 0xa8a294) => { const c2 = sh(col, -.06);
  W.add('cyl6', x, y + .1 * s, z, .7 * s, .2 * s, .7 * s, c2).add('cyl6', x, y + .26 * s, z, .5 * s, .12 * s, .5 * s, col).add('cyl12', x, y + .75 * s, z, .2 * s, .9 * s, .2 * s, col).add('cyl12', x, y + .9 * s, z, .26 * s, .06 * s, .26 * s, c2)
    .add('cyl6', x, y + 1.27 * s, z, .66 * s, .14 * s, .66 * s, col);
  [0, 1, 2, 3, 4, 5].forEach(k => { const a = k * PI / 3 + PI / 6; W.add('box', x + Math.cos(a) * .22 * s, y + 1.52 * s, z + Math.sin(a) * .22 * s, .08 * s, .36 * s, .08 * s, col); });
  if (E) E.add('cyl6', x, y + 1.52 * s, z, .36 * s, .3 * s, .36 * s, 0xffc46a);
  W.add('cone', x, y + 1.86 * s, z, .95 * s, .32 * s, .95 * s, c2).add('cyl6', x, y + 1.73 * s, z, .9 * s, .06 * s, .9 * s, col).add('sph', x, y + 2.1 * s, z, .2 * s, .26 * s, .2 * s, col).add('cone', x, y + 2.25 * s, z, .1 * s, .16 * s, .1 * s, col); };
// farol de papel colgante (chōchin) con tapas negras
const chochin = (W, E, x, y, z, r = .2, col = 0xd8301e) => { W.seg([x, y + r * 1.4, z], [x, y + r * 3, z], .012, 0, 0x2a1d16, 'cyl6').add('cyl12', x, y + r * 1.15, z, r * 1.3, r * .3, r * 1.3, 0x1d1a16).add('cyl12', x, y - r * 1.15, z, r * 1.3, r * .3, r * 1.3, 0x1d1a16);
  (E || W).add('sph', x, y, z, r * 2, r * 2.4, r * 2, col); };
// caja de ofrendas (saisen-bako), campana suzu con cuerda de colores
const offering = (W, x, y, z, w = 1.4) => { W.add('box', x, y + .3, z, w, .6, .55, 0x5a3a22).add('box', x, y + .62, z, w + .08, .06, .62, 0x3a2414); for (let k = 0; k < 7; k++) W.add('box', x - w / 2 + .1 + k * (w - .2) / 6, y + .65, z, .05, .04, .5, 0x2a1a10); W.add('box', x, y + .32, z + .28, w * .5, .16, .01, 0xe8b72e); };
const suzu = (W, x, y, z, len = 1.3) => { W.add('sph', x, y, z, .34, .3, .34, 0xd9b44a).add('box', x, y - .05, z + .17, .2, .03, .01, 0x2a1d16); const cols = [0xd8301e, 0xffffff, 0x3a6ad8, 0xffd23a, 0x3aa85a];
  cols.forEach((c, k) => W.seg([x - .08 + k * .04, y - .15, z], [x - .1 + k * .05, y - .15 - len, z + .02], .03, 0, c, 'cyl6')); };
// cuerda sagrada (shimenawa) entre dos puntos, con shide de papel
const shimenawa = (W, a, b, sag = .25, r = .12) => { const N = 10; let p = a; for (let k = 1; k <= N; k++) { const t = k / N, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t]; W.seg(p, q, r * (1 - .5 * Math.abs(t - .5)), 0, 0xd9c08a, 'cyl6'); p = q; }
  [.25, .5, .75].forEach(t => { const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t]; W.add('box', q[0], q[1] - .28, q[2], .14, .36, .02, 0xffffff, Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, 0, .2); }); };
// torii con kasagi curvo
const torii = (W, x, y, z, w = 3, h = 3, col = 0xe0402a, ry = 0) => { const V = W.sub(x, y, z, ry); [-1, 1].forEach(sd => { V.add('cyl12', sd * w / 2, h / 2, 0, .32, h, .32, col).add('cyl12', sd * w / 2, .1, 0, .42, .2, .42, 0x1d1712); });
  V.add('box', 0, h * .78, 0, w + .5, .18, .22, col).add('box', 0, h * .78 + .45, 0, .2, .55, .15, col).add('box', 0, h * .78 + .45, .08, .5, .4, .02, 0x1d1712).add('box', 0, h * .78 + .45, .1, .4, .3, .01, 0xe8b72e);
  for (let k = -3; k <= 3; k++) V.add('box', k * (w + 1.2) / 7, h + .05 + Math.pow(Math.abs(k) / 3, 2) * .22, 0, (w + 1.2) / 7 + .02, .2, .34, col, 0, 0, Math.sign(k) * Math.abs(k) * .025);
  for (let k = -3; k <= 3; k++) V.add('box', k * (w + 1.4) / 7, h + .2 + Math.pow(Math.abs(k) / 3, 2) * .26, 0, (w + 1.4) / 7 + .02, .14, .4, 0x1d1712, 0, 0, Math.sign(k) * Math.abs(k) * .028); };
// komainu: perro-león de piedra sentado sobre su base
const koma = (W, x, y, z, ry, col = 0x9c978a) => { const V = W.sub(x, y, z, ry); V.add('box', 0, .35, 0, .8, .7, .9, sh(col, -.05)).add('box', 0, .74, 0, .9, .08, 1, sh(col, -.1)).add('sph', 0, 1.15, -.08, .6, .75, .7, col).add('sph', 0, 1.62, .12, .58, .52, .55, col)
  .add('sph', 0, 1.56, .4, .3, .22, .22, sh(col, -.04)).add('sph', 0, 1.88, .02, .66, .32, .5, sh(col, -.08)); [-1, 1].forEach(sd => { V.add('box', sd * .2, 1, .3, .16, .5, .16, col).add('sph', sd * .14, 1.7, .36, .1, .1, .06, 0x2a2622); }); V.add('sph', 0, 1.2, -.5, .3, .5, .3, sh(col, -.08)); };
// ventana con forma de campana (katōmado)
const katomado = (W, x, y, z, ry, s = 1, frame = 0x2a1d16, inner = 0x1d1712) => { const V = W.sub(x, y, z, ry); V.add('box', 0, 0, .01, .5 * s, .5 * s, .03, inner).add('cyl12', 0, .25 * s, .01, .5 * s, .03, .5 * s, inner, 0, PI / 2).add('cone', 0, .55 * s, .01, .12 * s, .2 * s, .03, inner)
  .add('box', -.28 * s, 0, .03, .05, .58 * s, .03, frame).add('box', .28 * s, 0, .03, .05, .58 * s, .03, frame).add('box', 0, -.28 * s, .03, .62 * s, .05, .03, frame); };
// fénix dorado de techo (hōō)
const phoenix = (W, x, y, z, col = 0xe8b72e, s = 1) => { const V = W.sub(x, y, z, 0); V.add('cyl12', 0, .1 * s, 0, .14 * s, .2 * s, .14 * s, col).add('sph', 0, .42 * s, 0, .3 * s, .32 * s, .55 * s, col).seg([0, .5 * s, .2 * s], [0, .82 * s, .38 * s], .06 * s, 0, col, 'cyl6').add('sph', 0, .88 * s, .42 * s, .16 * s, .16 * s, .2 * s, col).add('cone', 0, .87 * s, .58 * s, .05 * s, .16 * s, .05 * s, col, 0, PI / 2).add('cone', 0, 1.02 * s, .36 * s, .04 * s, .2 * s, .08 * s, col, 0, -.4);
  [-1, 1].forEach(sd => { for (let k = 0; k < 4; k++) V.add('box', sd * (.25 + k * .13) * s, (.55 + k * .1) * s, (-.02 - k * .03) * s, .3 * s, .03 * s, (.34 - k * .05) * s, col, 0, 0, sd * (.5 + k * .08)); });
  for (let k = -2; k <= 2; k++) V.seg([0, .4 * s, -.22 * s], [k * .14 * s, .62 * s, -.85 * s], .035 * s, 0, col, 'cyl6'); };
// cuerpo de edificio con postes sobre piedras, vigas nuki, paneles blancos, puertas de celosía y ménsulas
const body = (W, w, d, hgt, y, o = {}) => { const post = o.post || 0xc8202a, wall = o.wall || 0xf4ede0, br = o.bracket || 0x2f8a6a, lat = o.lattice || 0x6b3a1e, nx = Math.max(2, Math.round(w / (o.bay || 1))), nz = Math.max(2, Math.round(d / (o.bay || 1)));
  W.add('box', 0, y + hgt / 2, 0, w - .3, hgt, d - .3, wall);
  const P = []; for (let k = 0; k <= nx; k++) [-1, 1].forEach(sd => P.push([-w / 2 + k * w / nx, sd * d / 2, 0, sd])); for (let k = 1; k < nz; k++) [-1, 1].forEach(sd => P.push([sd * w / 2, -d / 2 + k * d / nz, sd, 0]));
  P.forEach(([px, pz, dx, dz]) => { W.add('cyl12', px, y + hgt / 2, pz, .22, hgt, .22, post).add('cyl12', px, y + .04, pz, .34, .08, .34, 0x9a968a); if (o.brackets !== false) { const cx = Math.abs(px) >= w / 2 - .01 ? Math.sign(px) : 0, cz = Math.abs(pz) >= d / 2 - .01 ? Math.sign(pz) : 0; bracket(W, px, y + hgt + .05, pz, cx || dx, cz || dz, br, o.steps || 3); } });
  [y + hgt - .08, y + hgt * .72, y + .25].forEach((yy, q) => { const th = q ? .09 : .14; W.add('box', 0, yy, d / 2, w + .14, th, .12, post).add('box', 0, yy, -d / 2, w + .14, th, .12, post).add('box', w / 2, yy, 0, .12, th, d + .14, post).add('box', -w / 2, yy, 0, .12, th, d + .14, post); });
  // kaerumata (patas de rana) entre postes
  if (o.kaeru !== false) for (let k = 0; k < nx; k++) { const cx = -w / 2 + (k + .5) * w / nx; W.add('box', cx, y + hgt + .1, d / 2 + .02, .34, .16, .06, o.kaeruCol || 0xe8b72e).add('box', cx, y + hgt + .02, d / 2 + .02, .5, .05, .05, br); }
  if (o.front === false) return; const fw = w / nx;
  for (let k = 0; k < nx; k++) { const cx = -w / 2 + (k + .5) * fw, yb = y + .3, hh = hgt * .66 - .3;
    if (o.open && Math.abs(cx) < fw * (o.open === 2 ? 1.6 : 1)) { W.add('box', cx, y + hgt * .44, d / 2 - .14, fw - .24, hgt * .85, .05, 0x241812); continue; }
    W.add('box', cx, yb + hh / 2, d / 2 - .1, fw - .28, hh, .04, o.door || 0xe9dcc0);
    for (let q = 1; q < 6; q++) W.add('box', cx, yb + q * hh / 6, d / 2 - .07, fw - .28, .025, .025, lat); for (let q = 1; q < 5; q++) W.add('box', cx - (fw - .28) / 2 + q * (fw - .28) / 5, yb + hh / 2, d / 2 - .07, .025, hh, .025, lat);
    W.add('box', cx, y + hgt * .82, d / 2 - .1, fw - .28, hgt * .16, .04, o.ranma || sh(wall, -.05)); }
  if (o.sides !== false) [-1, 1].forEach(sd => { for (let k = 0; k < nz; k++) { const cz = -d / 2 + (k + .5) * d / nz; W.add('box', sd * (w / 2 - .1), y + hgt * .42, cz, .04, hgt * .5, d / nz - .3, o.door || 0xe9dcc0); for (let q = 1; q < 4; q++) W.add('box', sd * (w / 2 - .07), y + hgt * (.17 + q * .125), cz, .025, .025, d / nz - .3, lat); } }); };
// zócalo de piedra con juntas, terraza de madera y escalinata
const podium = (W, w, d, h, o = {}) => { const c = o.col || 0xb7b0a2; W.add('box', 0, h / 2 - 1.2, 0, w, h + 2.4, d, c).add('box', 0, h + .03, 0, w + .1, .06, d + .1, sh(c, -.08));
  for (let k = 0, n = Math.round(w / .7); k < n; k++) [-1, 1].forEach(sd => W.add('box', -w / 2 + (k + .5) * w / n, h * .5, sd * (d / 2 + .004), w / n - .04, h - .08, .01, sh(c, ((k * 7) % 3) * .025 - .025)));
  for (let k = 0, n = Math.round(d / .7); k < n; k++) [-1, 1].forEach(sd => W.add('box', sd * (w / 2 + .004), h * .5, -d / 2 + (k + .5) * d / n, .01, h - .08, d / n - .04, sh(c, ((k * 5) % 3) * .025 - .025)));
  if (o.deck !== false) { W.add('box', 0, h + .1, 0, w - .25, .08, d - .25, o.deck || 0x7a5434); for (let k = 0, n = Math.round((w - .3) / .3); k <= n; k++) W.add('box', -w / 2 + .15 + k * (w - .3) / n, h + .145, 0, .02, .01, d - .3, 0x4a3220); }
  if (o.stairs !== false) stairs(W, d / 2, h + .1, o.sw || w * .36, c, { rail: o.srail }); };

// ---------- edificios completos ----------
// gran salón (Hondō): zócalo, terraza con barandal, cuerpo, mokoshi y techo grande
const hall = (W, E, o = {}) => { const w = o.w || 5.2, d = o.d || 3.8, hgt = o.h || 1.7, ph = o.ph || .7, rc = o.roof || 0x3b4450, post = o.post || 0xc8202a;
  podium(W, w + 2, d + 2, ph, { col: o.stone, sw: w * .42, srail: post });
  railRect(W, w + 1.6, d + 1.6, ph + .14, post, { gap: w * .23 });
  body(W, w, d, hgt, ph + .14, o); let y = ph + .14 + hgt + .38;
  if (o.mokoshi) { roof(W, 0, y - .12, 0, w + 1.9, d + 1.9, .85, { col: rc, t1: .42, lift: .26, gap: .32, in: .82 }); body(W, w * .82, d * .78, .65, y + .2, Object.assign({}, o, { front: false, sides: false, kaeru: false, steps: 2 })); y += .95; }
  roof(W, 0, y, 0, w + 2.2, d + 2.2, o.rh || 2.4, { col: rc, lift: .38, shachi: o.shachi, pw: 1.7, gap: .32 });
  // placa con el nombre, faroles colgando del alero, cuerda y campana
  W.add('box', 0, y - .42, d / 2 + .3, 1.1, .5, .07, 0x1d1a16).add('box', 0, y - .42, d / 2 + .35, .92, .36, .02, 0xe8b72e);
  if (o.lanterns !== false) for (let k = 0; k < 4; k++) chochin(W, E, (k - 1.5) * w / 4, ph + hgt * .95, d / 2 + .55, .17, k % 2 ? 0xffffff : 0xd8301e);
  if (o.suzu) suzu(W, 0, ph + hgt + .05, d / 2 + .35, hgt * .62);
  offering(W, 0, ph + .14, d / 2 + .75, Math.min(1.8, w * .3)); return y; };
// pagoda de n pisos: barandal en cada piso, ménsulas, campanitas en las puntas y sōrin con flama
const pagoda = (W, E, n = 5, o = {}) => { const s0 = o.s || 2.4, body0 = o.body || 0xd7261e, rc = o.roof || 0x34343c, fh = o.fh || .95, wall = o.wall || 0xf2e8d6;
  podium(W, s0 + 1.5, s0 + 1.5, .5, { col: o.stone, sw: s0 * .5, srail: body0 }); railRect(W, s0 + 1.1, s0 + 1.1, .64, body0, { gap: s0 * .26 }); let y = .64;
  for (let i = 0; i < n; i++) { const s = s0 * (1 - i * (o.taper || .075)), h = i ? fh * .8 : fh, V = W.sub(0, 0, 0, 0);
    V.add('box', 0, y + h / 2, 0, s - .1, h, s - .1, wall);
    for (let k = 0; k <= 3; k++) [-1, 1].forEach(sd => { V.add('box', -s / 2 + k * s / 3, y + h / 2, sd * s / 2, .15, h, .15, body0); V.add('box', sd * s / 2, y + h / 2, -s / 2 + k * s / 3, .15, h, .15, body0); });
    [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz]) => { const dw = s / 3 - .18; V.add('box', dx * (s / 2 + .01), y + h * .44, dz * (s / 2 + .01), dx ? .03 : dw, h * .72, dz ? .03 : dw, body0);
      for (let q = 1; q < 4; q++) V.add('box', dx * (s / 2 + .03), y + h * (.1 + q * .18), dz * (s / 2 + .03), dx ? .02 : dw, .025, dz ? .02 : dw, 0xe8b72e);
      [-1, 1].forEach(ss => V.add('box', dx * (s / 2 + .02) + (dz ? ss * s / 3 : 0), y + h * .5, dz * (s / 2 + .02) + (dx ? ss * s / 3 : 0), dx ? .02 : dw * .8, h * .4, dz ? .02 : dw * .8, sh(wall, -.06))); });
    V.add('box', 0, y + h - .06, 0, s + .12, .12, s + .12, body0).add('box', 0, y + .07, 0, s + .12, .1, s + .12, body0);
    if (i) { V.add('box', 0, y - .02, 0, s + .6, .08, s + .6, 0x5a3a22); railRect(V, s + .55, s + .55, y + .02, body0, { h: .3, step: .45, gib: false }); }
    for (let k = 0; k <= 6; k++) [-1, 1].forEach(sd => { bracket(V, -s / 2 + k * s / 6, y + h + .02, sd * s / 2, 0, sd, o.bracket || 0x2f8a6a, 3); bracket(V, sd * s / 2, y + h + .02, -s / 2 + k * s / 6, sd, 0, o.bracket || 0x2f8a6a, 3); });
    const R = s + 1.6 - i * .05, last = i === n - 1; roof(W, 0, y + h + .42, 0, R, R, last ? 1.15 : 1, { col: rc, t1: last ? 1 : .6, lift: .32, gap: .3, bells: 1, hoju: false, in: .72 }); y += h + (last ? 1.45 : .78); }
  // sōrin: base, cuenco, 9 anillos, flama calada (suien) y joya
  W.add('box', 0, y + .1, 0, .7, .2, .7, 0x34343c).add('cyl12', 0, y + .3, 0, .5, .2, .5, 0xc9a032).add('cyl', 0, y + 1.3, 0, .11, 2.8, .11, 0xc9a032);
  for (let k = 0; k < 9; k++) W.add('cyl12', 0, y + .55 + k * .2, 0, .4 - k * .015, .05, .4 - k * .015, 0xe8b72e);
  [0, 1, 2, 3].forEach(k => W.add('box', 0, y + 2.5, 0, .5, .5, .03, 0xe8b72e, k * PI / 4)); W.add('sph', 0, y + 2.85, 0, .22, .3, .22, 0xf2c94a).add('cone', 0, y + 3.1, 0, .14, .32, .14, 0xf2c94a);
  // cadenas de las puntas del último techo a la aguja
  return y + 3.3; };
// puerta con dos pisos (rōmon) o una (sanmon): postes, celosía, guardianes y gran farol
const gate = (W, E, o = {}) => { const w = o.w || 4.4, d = o.d || 1.8, h = o.h || 2.4, red = o.post || 0xd42a1e, rc = o.roof || 0x2e3a3a;
  W.add('box', 0, .06, 0, w + 1.4, .12, d + .9, 0xa8a294);
  [-1, -.33, .33, 1].forEach(x => [-1, 0, 1].forEach(sd => { W.add('cyl12', x * w / 2, h / 2, sd * d / 2, .28, h, .28, red).add('cyl12', x * w / 2, .14, sd * d / 2, .44, .14, .44, 0x9a968a); }));
  [h - .12, h * .66, .45].forEach((yy, q) => [-1, 1].forEach(sd => W.add('box', 0, yy, sd * d / 2, w + .3, q ? .1 : .16, .14, red)));
  [-1, 1].forEach(sd => { W.add('box', sd * w * .335, h * .45, 0, w * .3, h * .86, d * .9, o.side || 0x7a2018); // nichos de los guardianes con reja
    for (let k = 0; k < 7; k++) W.add('box', sd * w * .335 - w * .13 + k * w * .043, h * .45, d * .46, .035, h * .82, .035, 0x2a1d16);
    const gc = sd < 0 ? 0x3a8a5a : 0xc0302a; W.add('sph', sd * w * .335, h * .62, d * .32, .5, .55, .4, gc).add('sph', sd * w * .335, h * .38, d * .3, .62, .7, .45, gc).add('sph', sd * w * .335, h * .82, d * .3, .3, .32, .3, sh(gc, .05)); });
  for (let k = 0; k <= 10; k++) [-1, 1].forEach(sd => bracket(W, -w / 2 + k * w / 10, h + .04, sd * d / 2, 0, sd, 0x2f8a6a, 2));
  let y = h + .32;
  if (o.two) { roof(W, 0, y, 0, w + 1.4, d + 1.4, .8, { col: rc, t1: .42, lift: .25, gap: .3, in: .8 }); W.add('box', 0, y + .45, 0, w * .9 + .4, .08, d * .9 + .4, 0x5a3a22); railRect(W, w * .9 + .3, d * .9 + .3, y + .48, red, { h: .32, step: .45 });
    body(W, w * .82, d * .78, 1.25, y + .5, { post: red, front: true, sides: false, bay: 1.1, kaeru: false, steps: 2 }); y += 2.1; }
  roof(W, 0, y, 0, w + 1.7, d + 1.7, 1.3, { col: rc, lift: .32, ridge: .9, shachi: o.shachi, gap: .3 });
  W.add('box', 0, h - .55, d / 2 + .12, .9, .42, .05, 0x1d1a16).add('box', 0, h - .55, d / 2 + .15, .76, .3, .02, 0xe8b72e);
  if (o.lantern) { const r = o.lantern; W.add('cyl12', 0, h - .9, .02, r * 1.25, .16, r * 1.25, 0x1d1a16).add('cyl12', 0, h - .9 - r * 2.5 - .02, .02, r * 1.25, .16, r * 1.25, 0x1d1a16);
    for (let k = -3; k <= 3; k++) E.add('cyl12', 0, h - .9 - r * 1.25 + k * r * .33, .02, r * 2.04 * Math.cos(k / 3.6), .025, r * 2.04 * Math.cos(k / 3.6), 0x8a1a12);
    E.add('sph', 0, h - .9 - r * 1.25, .02, r * 2, r * 2.5, r * 2, 0xd42a1e); W.add('box', 0, h - .9 - r * 1.25, r * .99, r * .5, r * 1.4, .01, 0x1d1a16); } };
// incensario (jōkōro) de bronce con techito
const jokoro = (W, x, y, z) => { const br = 0x4a4436; W.add('cyl12', x, y + .25, z, 1.2, .5, 1.2, sh(br, -.05)).add('cyl12', x, y + .7, z, 1.5, .5, 1.5, br).add('cyl12', x, y + .97, z, 1.7, .08, 1.7, sh(br, .05));
  [0, 1, 2, 3].forEach(k => { const a = k * PI / 2 + PI / 4; W.add('cyl6', x + Math.cos(a) * .6, y + 1.35, z + Math.sin(a) * .6, .08, .75, .08, br); });
  W.add('cone4', x, y + 1.95, z, 2, .55, 2, br, PI / 4).add('sph', x, y + 2.25, z, .22, .26, .22, 0xc9a032); };
// pabellón de agua (chōzuya)
const chozuya = (W, x, y, z, ry = 0) => { const V = W.sub(x, y, z, ry); V.add('box', 0, .35, 0, 1.6, .7, .8, 0x8f8a7e).add('box', 0, .69, 0, 1.4, .05, .6, 0x3aa0d8);
  for (let k = 0; k < 4; k++) V.seg([-.5 + k * .33, .76, -.1], [-.4 + k * .33, .76, .25], .02, 0, 0xd8c08a, 'cyl6');
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => V.add('box', sx * .95, 1.05, sz * .55, .14, 2.1, .14, 0x6b4a2e))); roof(V, 0, 2.1, 0, 3, 2.1, .7, { col: 0x3a3a40, lift: .15, ridge: 1, gap: .28, rafters: false }); };
// campanario pequeño (shōrō)
const shoro = (W, x, y, z) => { const V = W.sub(x, y, z, 0); V.add('box', 0, .3, 0, 2.2, .6, 2.2, 0xa8a294); [-1, 1].forEach(sx => [-1, 1].forEach(sz => V.add('box', sx * .75, 1.5, sz * .75, .16, 2.4, .16, 0x8a1a12)));
  V.add('cyl12', 0, 1.6, 0, .8, 1.1, .8, 0x4a5a4a).add('sph', 0, 1.06, 0, .8, .2, .8, 0x4a5a4a).add('cyl', 0, 2.25, 0, .2, .2, .2, 0x4a5a4a); V.seg([.9, 1.4, 0], [.4, 1.4, 0], .07, 0, 0xc9a86a, 'cyl6');
  roof(V, 0, 2.7, 0, 2.9, 2.9, 1, { col: 0x3a3a40, lift: .25, gap: .3, rafters: false }); };
// daruma rojo pequeño (para estantes de Katsuō-ji)
const daruma = (W, x, y, z, s = .3, col = 0xd8301e) => { W.add('sph', x, y + s * .5, z, s, s * 1.05, s * .95, col).add('sph', x, y + s * .62, z + s * .32, s * .55, s * .45, s * .3, 0xf6e8d6).add('box', x, y + s * .3, z + s * .45, s * .5, s * .12, .01, 0xe8b72e); };

// ---------- komainu 3D (perros-león guardianes) en malla suave, estilo juguete de consola ----------
// Pareja a-un como las estatuas reales: Agyō (boca abierta, bola bajo la pata) y Ungyō (boca cerrada, cuerno y cachorro).
// Melena de rizos de caracol, cejas rizadas, cola de llamas, espirales en las ancas, babero rojo y base de piedra con musgo.
const KSG = {};
const ksg = (k) => KSG[k] || (KSG[k] = (() => { const TH = T(); return ({
  sph: () => new TH.SphereGeometry(.5, 16, 11), sphS: () => new TH.SphereGeometry(.5, 8, 6), cyl: () => new TH.CylinderGeometry(.5, .5, 1, 16), tcyl: () => new TH.CylinderGeometry(.38, .5, 1, 16),
  cone: () => new TH.ConeGeometry(.5, 1, 12), box: () => new TH.BoxGeometry(1, 1, 1), tor: () => new TH.TorusGeometry(.5, .17, 6, 12), torS: () => new TH.TorusGeometry(.5, .13, 5, 12),
  bib: () => new TH.CylinderGeometry(.5, .5, 1, 22, 1, false, PI / 2, PI) })[k](); })());
const KB = () => { const TH = T(), parts = [], o = new TH.Object3D(), Z = new TH.Vector3(0, 0, 1), Y = new TH.Vector3(0, 1, 0), v = new TH.Vector3();
  const B = { add(k, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) { o.quaternion.identity(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); parts.push([k, o.matrix.clone(), col]); return B; },
    // pieza orientada: su eje z mira hacia n (rizos que miran hacia afuera)
    dir(k, x, y, z, n, sx, sy, sz, col, spin = 0) { v.set(n[0], n[1], n[2]).normalize(); o.position.set(x, y, z); o.quaternion.setFromUnitVectors(Z, v); o.rotateZ(spin); o.scale.set(sx, sy, sz); o.updateMatrix(); parts.push([k, o.matrix.clone(), col]); o.quaternion.identity(); return B; },
    seg(a, b, r0, r1, col) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L0 = Math.hypot(dx, dy, dz); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      o.quaternion.setFromUnitVectors(Y, v.set(dx / L0, dy / L0, dz / L0)); o.scale.set(r1 * 2, L0, r1 * 2); o.updateMatrix(); parts.push([r0 !== r1 ? 'tcyl' : 'cyl', o.matrix.clone(), col]); o.quaternion.identity();
      return B.add('sph', b[0], b[1], b[2], r0 * 2, r0 * 2, r0 * 2, col); },
    // rizo de caracol: anillo + botón al centro + punta que se enrolla
    curl(x, y, z, n0, s, col) { const ln = Math.hypot(n0[0], n0[1], n0[2]), n = [n0[0] / ln, n0[1] / ln, n0[2] / ln], c2 = sh(col, -.09); B.dir('tor', x, y, z, n, s, s, s * 1.15, col).dir('sphS', x + n[0] * s * .05, y + n[1] * s * .05, z + n[2] * s * .05, n, s * .62, s * .62, s * .45, sh(col, .04));
      return B.dir('sphS', x - n[0] * s * .12, y - n[1] * s * .12, z - n[2] * s * .12, n, s * 1.05, s * 1.05, s * .5, c2); },
    geometry() { let nv = 0, ni = 0; const gs = parts.map(([k, m, col]) => { const g = ksg(k).clone(); g.applyMatrix4(m); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; return [g, col]; });
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), cl = new Float32Array(nv * 3), idx = new Uint32Array(ni), c = new TH.Color(); let j = 0, q = 0;
      let y0 = 1e9, y1 = -1e9; gs.forEach(([g]) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { y0 = Math.min(y0, a.getY(i)); y1 = Math.max(y1, a.getY(i)); } });
      gs.forEach(([g, col]) => { const a = g.attributes.position, nn = g.attributes.normal; c.set(col);
        for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = .72 + .34 * Math.pow((y - y0) / ((y1 - y0) || 1), .7);
          pos[(j + i) * 3] = a.getX(i); pos[(j + i) * 3 + 1] = y; pos[(j + i) * 3 + 2] = a.getZ(i); nor[(j + i) * 3] = nn.getX(i); nor[(j + i) * 3 + 1] = nn.getY(i); nor[(j + i) * 3 + 2] = nn.getZ(i);
          cl[(j + i) * 3] = c.r * k; cl[(j + i) * 3 + 1] = c.g * k; cl[(j + i) * 3 + 2] = c.b * k; }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx[q++] = g.index.getX(i) + j; else for (let i = 0; i < a.count; i++) idx[q++] = i + j; j += a.count; g.dispose(); });
      const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); bg.setAttribute('color', new TH.Float32BufferAttribute(cl, 3));
      bg.setIndex(Array.from(idx)); bg.computeBoundingSphere(); return bg; },
    get n() { return parts.length; } }; return B; };
// un guardián completo; a = true → Agyō (boca abierta). Mira hacia +z. Alto total ≈ 2.45
const komainu = (a, o = {}) => { const TH = T(), B = KB(), st = o.col || 0xb3ad9f, st2 = sh(st, -.07), st3 = sh(st, .06), dk = 0x3a332d, moss = 0x6f9142, moss2 = 0x8fae55, rock = 0x9d9a8e, sd = a ? 1 : -1;
  // --- base: zócalo, bloque con paneles hundidos, cornisa y roca donde se sienta ---
  B.add('box', 0, .09, 0, 1.3, .18, 1.4, sh(rock, -.06)).add('box', 0, .21, 0, 1.18, .08, 1.28, rock).add('box', 0, .5, 0, 1.04, .52, 1.14, st2);
  [[0, .58, 0], [0, -.58, PI], [.53, 0, PI / 2], [-.53, 0, -PI / 2]].forEach(([px, pz, r]) => B.add('box', px, .5, pz, .72, .34, .025, sh(st2, -.08), r));
  // kanji tallado «奉納» (ofrenda) en el panel del frente: trazos hundidos
  [[-.12, .58, .04, .26], [.12, .58, .04, .26], [0, .62, .3, .035], [0, .44, .3, .035], [-.12, .36, .14, .03], [.12, .36, .14, .03]].forEach(([px, py, w, h]) => B.add('box', px, py, .597, w, h, .02, sh(st2, -.2)));
  B.add('box', 0, .8, 0, 1.16, .1, 1.26, st3).add('box', 0, .87, 0, 1.08, .05, 1.18, st2).add('sph', 0, .92, .02, 1.02, .22, 1.1, rock);
  [[-.38, .99, .3, .34], [.3, .98, -.32, .4], [.36, 1, .34, .22], [-.34, .99, -.3, .3]].forEach(([px, py, pz, s]) => B.add('sph', px, py, pz, s, s * .45, s * .9, sh(rock, (px * 7 % 1) * .06), px * 3));
  // musgo en las esquinas y la roca
  [[-.6, .2, .66, .3], [.62, .19, .6, .24], [.58, .2, -.66, .3], [-.64, .16, -.5, .22], [-.36, 1.02, .4, .26], [.42, 1.01, -.2, .2], [.1, 1.03, .48, .18]].forEach(([px, py, pz, s], k) => B.add('sph', px, py, pz, s, s * .35, s * .8, k % 2 ? moss : moss2, k));
  const y0 = 1.0;
  // --- cuerpo sentado ---
  B.add('sph', 0, y0 + .52, -.06, .66, .92, .62, st, 0, -.22).add('sph', 0, y0 + .72, .14, .56, .58, .42, st3);
  [-1, 1].forEach(s => { B.add('sph', s * .27, y0 + .25, -.12, .46, .5, .64, st).curl(s * .5, y0 + .27, -.1, [s, .1, 0], .24, st).curl(s * .5, y0 + .27, -.1, [s, .1, 0], .12, st3);
    // patas traseras con dedos
    B.add('sph', s * .31, y0 + .07, .18, .21, .14, .3, st); for (let t = -1; t <= 1; t++) B.add('sph', s * .31 + t * .06, y0 + .06, .32, .08, .08, .09, st3);
    // codos con mechones rizados
    B.curl(s * .24, y0 + .5, .1, [s * .6, 0, -1], .12, st).curl(s * .25, y0 + .36, .12, [s * .6, -.2, -1], .1, st); });
  // patas delanteras rectas; una descansa sobre la bola (Agyō) o sobre el cachorro (Ungyō)
  const up = sd; [-1, 1].forEach(s => { const on = s === up, pyw = on ? y0 + .3 : y0 + .08, px = s * .19, pz = on ? .4 : .34;
    B.seg([s * .17, y0 + .74, .2], [px, pyw + .05, pz - .04], .09, .1, st).add('sph', px, pyw, pz, .23, .15, .28, st3);
    for (let t = -1; t <= 1; t++) B.add('sph', px + t * .065, pyw - .01, pz + .13, .085, .085, .1, st3).add('cone', px + t * .065, pyw - .02, pz + .19, .025, .05, .025, sh(st, -.2), 0, PI / 2); });
  if (a) { // tama: bola con cinta tallada
    B.add('sph', up * .2, y0 + .14, .42, .3, .3, .3, st3).dir('torS', up * .2, y0 + .14, .42, [.3, .6, .4], .31, .31, .2, st2).dir('torS', up * .2, y0 + .14, .42, [-.6, .3, .5], .31, .31, .2, st2);
  } else { // kojishi: cachorro boca arriba bajo la pata
    const cx = up * .22, cy = y0 + .11, cz = .44; B.add('sph', cx, cy, cz - .02, .34, .2, .26, st3).add('sph', cx - up * .14, cy + .07, cz + .06, .2, .19, .18, st3).add('sph', cx - up * .2, cy + .07, cz + .14, .07, .05, .05, dk)
      .add('sph', cx - up * .12, cy + .1, cz + .14, .04, .04, .03, dk).add('sph', cx - up * .2, cy + .12, cz + .03, .08, .1, .06, st, 0, 0, up * .6); B.curl(cx - up * .13, cy + .17, cz + .01, [-up * .2, 1, .2], .07, st).curl(cx + up * .16, cy + .06, cz - .1, [up, .5, 0], .08, st); }
  // --- babero rojo (yodarekake) con borde y nudo ---
  B.add('bib', 0, y0 + .93, .3, .54, .025, .54, 0xc8261c, 0, -PI / 2 - .36).add('bib', 0, y0 + .935, .29, .6, .02, .6, 0xf1e6d2, 0, -PI / 2 - .36).add('sph', 0, y0 + .93, .33, .1, .07, .06, 0xa61d15);
  // --- cola de llamas: tres mechones con rizos en la punta ---
  [[-1, .9, .14], [0, 1.08, .16], [1, .9, .14]].forEach(([t, h, w]) => { const tx = t * .17, top = [tx * 1.5, y0 + h, -.5 - Math.abs(t) * .02]; B.seg([tx * .4, y0 + .32, -.36], top, w * .55, w, st).curl(top[0], top[1] + .03, top[2] - .02, [t * .4, .3, -1], w * 1.2, st).curl(top[0] + t * .05, top[1] - .22, top[2] - .05, [t * .6, 0, -1], w, st); });
  // --- cabeza grande (proporción de juguete) ---
  const hy = y0 + 1.22, hz = .2; B.add('sph', 0, hy, hz - .16, .8, .74, .58, st2); // masa de melena detrás
  B.add('sph', 0, hy, hz, .64, .58, .56, st).add('sph', -.2, hy - .1, hz + .2, .3, .27, .25, st3).add('sph', .2, hy - .1, hz + .2, .3, .27, .25, st3).add('sph', 0, hy - .05, hz + .25, .36, .24, .24, st3);
  B.add('sph', 0, hy + .02, hz + .37, .23, .14, .13, sh(st, -.12)).add('sph', -.05, hy + .0, hz + .43, .05, .04, .03, dk).add('sph', .05, hy + .0, hz + .43, .05, .04, .03, dk); // nariz ancha
  [-1, 1].forEach(s => { B.add('sph', s * .14, hy + .11, hz + .22, .18, .18, .13, sh(st, .12)).add('sph', s * .14, hy + .11, hz + .28, .09, .09, .04, dk).add('sph', s * .12, hy + .14, hz + .3, .03, .03, .015, 0xf4efe6) // ojos saltones
      .curl(s * .1, hy + .25, hz + .22, [s * .15, .55, 1], .1, st).curl(s * .23, hy + .23, hz + .17, [s * .5, .5, 1], .095, st) // cejas rizadas
      .add('sph', s * .33, hy + .07, hz - .04, .12, .26, .1, st2, 0, 0, s * .6); }); // orejas caídas
  if (a) { B.add('sph', 0, hy - .26, hz + .21, .34, .13, .24, st).add('sph', 0, hy - .17, hz + .27, .3, .15, .17, 0x5c3f36).add('sph', 0, hy - .21, hz + .29, .17, .06, .12, 0x8c5a4c);
    [-1, 1].forEach(s => B.add('cone', s * .11, hy - .13, hz + .33, .045, .09, .045, 0xeee8dc, 0, PI).add('cone', s * .1, hy - .23, hz + .32, .04, .07, .04, 0xeee8dc)); }
  else { B.add('sph', 0, hy - .19, hz + .22, .32, .12, .22, st).add('box', 0, hy - .145, hz + .345, .22, .016, .02, dk); [-1, 1].forEach(s => B.add('cone', s * .1, hy - .17, hz + .35, .035, .07, .035, 0xeee8dc, 0, PI));
    B.add('cyl', 0, hy + .3, hz - .02, .12, .05, .12, st2).add('cone', 0, hy + .42, hz - .02, .1, .22, .1, st3, 0, .25); }
  // melena: anillo de rizos que enmarca la cara (sin tapar la barbilla)
  for (let k = 0; k < 15; k++) { const t = -PI * .3 + k / 14 * PI * 1.6, cx = Math.cos(t), cy = Math.sin(t); B.curl(cx * .38, hy + .02 + cy * .36, hz - .02, [cx, cy, .55], .15, st); }
  // segunda fila y nuca: rizos por detrás de la melena hasta los hombros
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9 - r; k++) { const t = -PI * .15 + k / (8 - r) * PI * 1.3, cx = Math.cos(t), cy = Math.sin(t); B.curl(cx * (.42 - r * .05), hy + cy * (.36 - r * .04) - r * .02, hz - .2 - r * .12, [cx, cy, -.6 - r * .4], .15, r % 2 ? st2 : st); }
  for (let k = 0; k < 5; k++) { const t = (k - 2) * .32; B.curl(Math.sin(t) * .3, y0 + .9, -.3 - Math.cos(t) * .06, [Math.sin(t), .1, -1], .13, st); }
  // barba rizada bajo la barbilla
  [[-.12, -.33, .34], [0, -.36, .36], [.12, -.33, .34], [-.06, -.45, .3], [.06, -.45, .3]].forEach(([px, py, pz]) => B.curl(px, hy + py - (a ? .05 : 0), hz + pz - .12, [px, -.4, 1], .1, st));
  const me = new TH.Mesh(B.geometry(), new TH.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 })); me.castShadow = true; me.receiveShadow = true; return me; };
// pareja delante de un templo: devuelve un grupo (Agyō a la derecha mirando al templo, Ungyō a la izquierda)
const komaPair = (x, z, y = 0, s = 1, turn = .25) => { const g = new (T().Group)(); [-1, 1].forEach(sd => { const m = komainu(sd > 0); m.position.set(sd * x, y, z); m.rotation.y = -sd * turn; m.scale.setScalar(s); g.add(m); }); return g; };

// ---------- malla final ----------
const done = (B, E, glow = 0xffb54a) => { const TH = T(), g = new TH.Group(); g.add(B.mesh({ noise: .035 }));
  if (E && E.n) { const m = E.mesh({ cast: false, m: { roughness: .55, flatShading: false } }); // brilla con su propio color
    m.material.onBeforeCompile = (sh0) => { sh0.fragmentShader = sh0.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive + vColor.rgb * 0.75;'); }; g.add(m); }
  g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; } }); return g; };
const mk = (fn) => () => { if (off() || !X()) return null; const B = X().B(), E = X().B(), W = L(B), V = L(E); const r = fn(W, V, B, E) || {}; const g = done(B, E, r.glow); if (r.h) g.userData.h = r.h; if (r.add) g.add(r.add); return g; };

const TP = G.FZ_TEMPLO = {
  // 1. Sensō-ji: gran salón con mokoshi y gran farol, pagoda de 5 pisos, puerta Hōzōmon con su farol, incensario, linternas
  sensoji: mk((W, E) => { hall(W, E, { w: 5.6, d: 4, h: 1.8, mokoshi: 1, shachi: 1, roof: 0x4b5654, open: 2, post: 0xc8202a, suzu: 0, bracket: 0x2f8a6a, rh: 2.5 });
    // gran farol rojo «Kobunacho» bajo el alero del salón
    const r = .5, ly = 2.35; W.add('cyl12', 0, ly + r * 1.3, 2.45, r * 1.2, .16, r * 1.2, 0x1d1a16).add('cyl12', 0, ly - r * 1.3, 2.45, r * 1.2, .16, r * 1.2, 0x1d1a16); E.add('sph', 0, ly, 2.45, r * 2, r * 2.5, r * 2, 0xd42a1e);
    for (let k = -3; k <= 3; k++) E.add('cyl12', 0, ly + k * r * .33, 2.45, r * 2.04 * Math.cos(k / 3.6), .025, r * 2.04 * Math.cos(k / 3.6), 0x8a1a12);
    const P = W.sub(6.9, 0, -1.2, 0); pagoda(P, E.sub ? E.sub(6.9, 0, -1.2, 0) : E, 5, { body: 0xc8202a, roof: 0x3d4848, s: 2.2 });
    const Gt = W.sub(-6.9, 0, 1.4, .5), GE = E.sub(-6.9, 0, 1.4, .5); gate(Gt, GE, { w: 3.6, d: 1.6, h: 2.2, roof: 0x3d4848, two: 1, lantern: .42 });
    [-1, 1].forEach(sd => toro(W, E, sd * 3.5, 0, 3.7, .85)); return { h: 8 }; }),
  // 2. Chureito: pagoda bermellón de 5 pisos (paredes blancas), linternas, torii pequeño y barandal
  chureito: mk((W, E) => { const h = pagoda(W, E, 5, { body: 0xe8453c, roof: 0x34343c, s: 2.6, wall: 0xf6eee0, bracket: 0x2f8a6a });
    [-1, 1].forEach(sd => toro(W, E, sd * 2.7, 0, 3.4, .8)); return { h }; }),
  // 3. Katsuō-ji: salón bermellón con estantes de daruma, campanario, linternas, cuerda sagrada y komainu
  katsuoji: mk((W, E) => { const y = hall(W, E, { w: 5, d: 3.6, h: 1.7, post: 0xd7261e, roof: 0x3b3b44, shachi: 1, open: 1, suzu: 1, bracket: 0x2f8a6a, kaeruCol: 0xe8b72e });
    shimenawa(W, [-1.2, 2.5, 2.2], [1.2, 2.5, 2.2], .2, .1);
    // estantes con daruma a los lados de la escalinata
    [-1, 1].forEach(sd => { const x0 = sd * 2.35; for (let r = 0; r < 3; r++) { W.add('box', x0, .25 + r * .32, 3.05 - r * .12, 1.6, .06, .32, 0x7a5434); for (let k = 0; k < 5; k++) daruma(W, x0 - .64 + k * .32, .28 + r * .32, 3.05 - r * .12, .26, [0xd8301e, 0xd8301e, 0xffffff, 0xf2c94a][(k + r) % 4]); } });
    [-1, 1].forEach(sd => toro(W, E, sd * 3.6, 0, 4.1, .9)); shoro(W, -4.6, 0, -.4); return { h: y + 3, add: komaPair(2.3, 4.45, 0, .86) }; }),
  // 4. Kinkaku-ji: tres pisos (madera y yeso / oro con barandal / oro con ventanas de campana), techos de corteza y fénix
  kinkakuji: mk((W, E) => { const wood = 0x3b2a1e, white = 0xf3ecdc, gold = 0xb98218, gold2 = 0x9a6a10, rc = 0x3a2a1a; // el oro va en E: brilla como hoja de oro de verdad
    W.add('box', 0, -.15, 0, 6.6, .5, 5.2, 0x8f8b80).add('box', 0, .16, 0, 6.2, .1, 4.8, 0x6b4a2e);
    // 1.º piso (Hōsui-in): madera natural, yeso blanco y persianas abiertas; terraza abierta al estanque
    body(W, 5, 3.8, 1.4, .2, { post: wood, wall: white, door: 0xe9dcc0, lattice: wood, bracket: wood, kaeru: false, steps: 1, bay: 1, open: 2 });
    rail(W, [-3, 2.35], [3, 2.35], .2, wood, { gib: false, h: .3 }); roof(W, 0, 1.68, 0, 6.6, 5.4, .55, { col: rc, t1: .42, lift: .22, roll: sh(rc, .08), gap: .26, in: .8 });
    // 2.º piso (Chōon-dō): oro, barandal y terraza
    const y2 = 2.0; E.add('box', 0, y2, 0, 5.2, .1, 4.1, gold2); railRect(E, 5, 3.9, y2 + .05, gold, { h: .34, step: .5, gib: false });
    body(E, 4.2, 3.2, 1.15, y2 + .05, { post: gold, wall: gold, door: gold2, lattice: 0xb08a1a, bracket: gold2, kaeru: false, steps: 2, bay: 1, sides: false, front: false });
    [-1, 1].forEach(sd => { katomado(W, sd * 1.05, y2 + .65, 1.61, 0, .9, 0x3b2a1e); katomado(W, sd * 1.05, y2 + .65, -1.61, PI, .9, 0x3b2a1e); }); W.add('box', 0, y2 + .52, 1.62, .7, .9, .03, 0x2a1d16);
    roof(W, 0, y2 + 1.35, 0, 5.8, 4.8, .7, { col: rc, t1: .42, lift: .26, roll: sh(rc, .08), gap: .26, in: .8 });
    // 3.º piso (Kukyō-chō): todo oro, ventanas de campana
    const y3 = y2 + 1.7; E.add('box', 0, y3, 0, 3.5, .1, 2.9, gold2); railRect(E, 3.4, 2.8, y3 + .05, gold, { h: .3, step: .45, gib: false });
    body(E, 2.9, 2.3, 1.05, y3 + .05, { post: gold, wall: gold, door: gold2, lattice: 0xb08a1a, bracket: gold2, kaeru: false, steps: 2, bay: 1, sides: false, front: false });
    [[0, 1.16, 0], [0, -1.16, PI], [1.46, 0, PI / 2], [-1.46, 0, -PI / 2]].forEach(([x, z, ry]) => [-1, 1].forEach(sd => katomado(W, x + (ry % PI ? 0 : sd * .6), y3 + .55, z + (ry % PI ? sd * .5 : 0), ry, .85, 0x2a1d16)));
    roof(W, 0, y3 + 1.12, 0, 4.4, 4.4, 1.6, { col: rc, lift: .3, roll: sh(rc, .08), gap: .26, hoju: false, pw: 1.8 });
    phoenix(E, 0, y3 + 2.72, 0, 0xc99020, .95);
    // pequeño muelle de pesca (Sosei) al lado del estanque
    const S2 = W.sub(3.8, 0, .8, 0); S2.add('box', 0, .12, 0, 1.6, .12, 1.4, 0x6b4a2e); [-1, 1].forEach(sx => [-1, 1].forEach(sz => S2.add('box', sx * .65, .65, sz * .55, .1, 1.1, .1, wood))); roof(S2, 0, 1.2, 0, 2.1, 1.9, .55, { col: rc, lift: .15, gap: .26, rafters: false, ridge: 1 });
    return { h: y3 + 4, glow: 0xffc04a }; }),
  // 5. Ginkaku-ji: dos pisos de madera oscura, shoji y ventanas de campana laqueadas; fénix de bronce
  ginkakuji: mk((W, E) => { const wood = 0x4a3626, sho = 0xf3ecdc, lac = 0x2a1f1a, rc = 0x4e4036;
    W.add('box', 0, -.1, 0, 6, .4, 5, 0x8f8b80).add('box', 0, .12, 0, 5.8, .08, 4.8, 0x5a4030);
    body(W, 5, 4, 1.45, .15, { post: wood, wall: sho, door: sho, lattice: wood, bracket: wood, kaeru: false, steps: 1, bay: .9 });
    rail(W, [-2.8, 2.35], [2.8, 2.35], .15, wood, { gib: false, h: .28 });
    roof(W, 0, 1.8, 0, 6.4, 5.4, .6, { col: rc, t1: .42, lift: .22, roll: sh(rc, .07), gap: .26, in: .8 });
    const y2 = 2.18; W.add('box', 0, y2, 0, 4.1, .08, 3.7, 0x3a2a1e); railRect(W, 4, 3.6, y2 + .04, lac, { h: .3, step: .45, gib: false });
    body(W, 3.4, 3, 1.25, y2 + .04, { post: lac, wall: lac, door: 0x3a2e26, lattice: 0x1a1410, bracket: lac, kaeru: false, steps: 2, bay: 1.1, front: false, sides: false });
    [[0, 1.51, 0], [0, -1.51, PI], [1.71, 0, PI / 2], [-1.71, 0, -PI / 2]].forEach(([x, z, ry]) => [-1, 1].forEach(sd => katomado(W, x + (ry % PI ? 0 : sd * .75), y2 + .6, z + (ry % PI ? sd * .65 : 0), ry, .95, 0x6b5030, 0xe6dcc6)));
    roof(W, 0, y2 + 1.32, 0, 4.8, 4.4, 1.7, { col: rc, lift: .28, roll: sh(rc, .07), gap: .26, hoju: false, pw: 1.8 });
    phoenix(W, 0, y2 + 3.02, 0, 0x8a7a4a, .85); return { h: y2 + 4.5 }; }),
  // 6. Namba Yasaka: la gran cabeza de león (Ema-den) sobre su escenario, con melena de flamas, ojos que brillan y faroles
  yasaka: mk((W, E) => { const face = 0x7f9a86, faceD = 0x5d7a66, mane = 0x2a5a52, mane2 = 0x3b7a6c, gold = 0xe8b72e, red = 0x9a1a12;
    // escenario de madera con escalinata y barandal
    W.add('box', 0, .35, 0, 12, .7, 9, 0x9a968a); W.add('box', 0, .74, 0, 11.6, .08, 8.6, 0x6b4a2e); railRect(W, 11.4, 8.4, .78, 0xc8202a, { gap: 2, h: .5, step: .8 }); stairs(W, 4.5, .78, 3.6, 0x9a968a, { rail: 0xc8202a });
    const C = W.sub(0, .8, -.4, 0);
    // cabeza: frente, mejillas, nariz, cejas en remolino y cuerno-joya
    C.add('sph', 0, 4.6, 0, 9.6, 8, 7.2, face).add('sph', 0, 3.4, .8, 9.4, 4.4, 6.4, faceD);
    [-1, 1].forEach(x => { C.add('sph', x * 3.1, 4, 2.4, 2.6, 2.4, 2, face); C.add('sph', x * 1.8, 6.3, 3, 2.6, 1.2, 1.4, faceD); for (let k = 0; k < 4; k++) C.add('tor', x * (1.1 + k * .45), 6.55 + k * .12, 3.25 - k * .2, .7, .7, .9, mane2, 0, -.3, x * .4); C.add('sph', x * 4.5, 6.6, .6, 1.4, 1.8, .8, faceD); });
    C.add('sph', 0, 4.5, 3.55, 2.5, 1.7, 1.8, face).add('sph', 0, 4.95, 3.9, 1.2, .8, .8, faceD); [-1, 1].forEach(x => C.add('sph', x * .55, 4.25, 4.35, .5, .4, .3, 0x1d1712));
    C.add('sph', 0, 7.5, 2.4, .9, 1, .9, gold).add('cone', 0, 8.2, 2.2, .5, .9, .5, gold);
    // melena en flamas: tres anillos de rizos y lenguas de fuego
    for (let ring = 0; ring < 3; ring++) { const R0 = 4.7 + ring * .8, n = 16 + ring * 5; for (let k = 0; k < n; k++) { const a = -PI * .95 + k * (PI * 1.9) / (n - 1), x = Math.sin(a) * R0 * 1.18, y = 4.4 + Math.cos(a) * R0 * .92, z = -.6 - ring * .5;
        C.add('ico1', x, y, z, 2.5 - ring * .2, 2.3 - ring * .2, 1.8, ring % 2 ? mane2 : mane); if (ring === 2 && k % 2 === 0) C.add('cone', x * 1.08, y + Math.cos(a) * .7, z - .2, 1.1, 1.4, .6, k % 4 ? mane2 : gold, 0, 0, -a); } }
    // ojos grandes que brillan
    const CE = E.sub(0, .8, -.4, 0); [-1, 1].forEach(x => { C.add('sph', x * 1.85, 5.55, 3.05, 2.3, 1.8, 1.1, 0xf6f2e6); CE.add('sph', x * 1.85, 5.55, 3.45, 1.3, 1.3, .7, 0xffc93a); C.add('sph', x * 1.85, 5.55, 3.75, .55, .55, .3, 0x111111); });
    // boca abierta: interior rojo, escenario con farolitos, dientes y colmillos dorados
    C.add('box', 0, 2.1, 2.5, 6, 2.6, 2.4, red).add('box', 0, 1, 2.6, 5.4, .2, 2, 0xc8202a).add('box', 0, .45, 2.6, 6.8, .9, 3.6, face).add('box', 0, 3.55, 3.2, 6.6, .6, 1.2, face);
    for (let k = 0; k < 9; k++) { C.add('box', -2.8 + k * .7, 3.12, 3.55, .5, .45, .3, 0xf6f2e6); C.add('box', -2.8 + k * .7, 1.05, 3.6, .45, .35, .3, 0xf6f2e6); }
    [-1, 1].forEach(x => { C.add('cone', x * 2.5, 2.7, 3.7, .6, 1.2, .6, gold, 0, PI, 0); C.add('cone', x * 2.7, 1.45, 3.7, .55, 1, .55, gold); });
    // pequeño santuario dentro de la boca
    const Sh = C.sub(0, 1.1, 1.8, 0); Sh.add('box', 0, .5, 0, 1.6, 1, 1, 0xf3e9d2).add('box', 0, .5, .51, 1.2, .8, .02, 0xe8b72e); roof(Sh, 0, 1, 0, 2.2, 1.5, .5, { col: 0x3b3b44, lift: .12, gap: .26, rafters: false, rolls: false });
    for (let k = 0; k < 6; k++) chochin(C, CE, -2.1 + k * .84, 3.0, 3.1, .22, k % 2 ? 0xffffff : 0xd8301e);
    // orejas
    [-1, 1].forEach(x => C.add('cone', x * 5.4, 7.3, -.2, 1.4, 2.2, 1, faceD, 0, 0, -x * .6));
    // linternas y torii al pie
    [-1, 1].forEach(sd => toro(W, E, sd * 5, .78, 3.4, 1.1)); return { h: 11, glow: 0xffb030 }; }) };

// ---------- extras para edificios del pueblo (FX2.house / FX2.stall más detallados) ----------
// Se aplican a las piezas nuevas sin cambiar su tamaño: limatesas, tejas, faroles y macetas.
const H0 = X() && X().house, S0 = X() && X().stall;
if (X() && !off()) {
  X().house = (o = {}) => { const B = X().B(), E = X().B(), W = L(B), w = o.w || 2.6, d = o.d || 2, h = o.h || 1.3, rc = o.roof || 0x3b4450, wood = o.wood || 0x6b4a2e;
    W.add('box', 0, .1, 0, w + .14, .2, d + .14, 0x8f897e).add('box', 0, .2 + h / 2, 0, w, h, d, o.wall || 0xf3e9d2).add('box', 0, .32, 0, w + .02, .24, d + .02, 0x3a3a40);
    [-1, 0, 1].forEach(k => [-1, 1].forEach(sd => W.add('box', k * w / 2, .2 + h / 2, sd * d / 2, .12, h, .12, wood))); [-1, 1].forEach(sd => W.add('box', sd * w / 2, .2 + h / 2, 0, .12, h, .12, wood));
    W.add('box', 0, .2 + h * .62, d / 2 + .02, w + .1, .08, .06, wood);
    // kōshi (celosía de madera) y puerta
    for (let k = 0; k < 9; k++) W.add('box', -w * .42 + k * w * .055, .2 + h * .32, d / 2 + .04, .035, h * .5, .035, wood); W.add('box', -w * .2, .2 + h * .32, d / 2 + .01, w * .48, h * .5, .01, 0x3a2a1e); W.add('box', w * .25, .2 + h * .3, d / 2 + .01, w * .3, h * .55, .02, 0x4a3426);
    // ventana del primer piso con celosía (mushiko)
    W.add('box', 0, .2 + h * .82, d / 2 + .01, w * .5, h * .18, .02, 0x3a2a1e); for (let k = 0; k < 8; k++) W.add('box', -w * .22 + k * w * .063, .2 + h * .82, d / 2 + .03, .04, h * .18, .03, 0xe9dcc0);
    if (o.noren) { for (let k = 0; k < 3; k++) W.add('box', w * .25 - w * .1 + k * w * .1, .2 + h * .66, d / 2 + .06, w * .09, h * .28, .02, o.noren); W.add('box', w * .25, .2 + h * .8, d / 2 + .06, w * .34, .03, .03, wood); }
    chochin(W, E, -w * .45, .2 + h * .72, d / 2 + .2, .1, 0xd8301e);
    W.add('box', w * .05, .14, d / 2 + .3, .3, .2, .2, 0x7a5434).add('sph', w * .05, .32, d / 2 + .3, .34, .3, .3, 0x3a8a3a);
    roof(W, 0, .2 + h, 0, w + .7, d + .7, .95, { col: rc, lift: .08, ridge: 1, pw: 1.1, oni: false, gap: .24, rafters: false });
    return done(B, E); };
  X().stall = (col = 0xe0392b) => { const g = S0(col), B = X().B(), E = X().B(), W = L(B); const w = 2.1, d = 1.5;
    // farolitos del festival y banderines sobre el puesto
    for (let k = 0; k < 3; k++) chochin(W, E, -w / 2 + .35 + k * (w - .7) / 2, 1.65, d / 2 + .25, .11, k % 2 ? 0xffffff : 0xd8301e);
    W.seg([-w / 2 - .1, 2.05, d / 2 + .3], [w / 2 + .1, 2.05, d / 2 + .3], .01, 0, 0x2a1d16, 'cyl6'); for (let k = 0; k < 7; k++) W.add('cone4', -w / 2 + k * w / 6, 1.95, d / 2 + .3, .14, .2, .02, [0xffd23a, 0x58b8ff, 0xff5c8a, 0xffffff][k % 4], 0, PI, 0);
    const m = done(B, E); m.children.slice().forEach(c => g.add(c)); return g; };
}
})();
