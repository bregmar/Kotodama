// Kotodama: tableros 4 a 6 de la Fiesta (Kinkaku-ji, Ginkaku-ji y el secreto Namba Yasaka) con detalle de consola:
// terreno con alturas y acantilados, estanques, ríos y cascadas animadas, puentes, escaleras, caminos con material propio y muchas ramas.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
let SEED = 7; const sr = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647, sR = (a, b) => a + sr() * (b - a);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
// ---------- formas orgánicas ----------
const blob = (cx, cz, rx, rz, amp = .12, ph = 0) => ({ cx, cz, rx, rz, amp, ph });
const bR = (b, a) => 1 + b.amp * (Math.sin(3 * a + b.ph) * .55 + Math.sin(5 * a + b.ph * 2.3) * .3 + Math.sin(8 * a + b.ph * 1.7) * .15);
const bD = (b, x, z) => { const u = (x - b.cx) / b.rx, v = (z - b.cz) / b.rz, r = Math.hypot(u, v), a = Math.atan2(v, u); return (bR(b, a) - r) * Math.min(b.rx, b.rz); };
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; let t = ((px - ax) * dx + (pz - az) * dz) / L; t = Math.max(0, Math.min(1, t)); return [Math.hypot(px - ax - dx * t, pz - az - dz * t), t]; };
const lineD = (pts, x, z) => { let best = 1e9, bt = 0, bi = 0; for (let i = 0; i < pts.length - 1; i++) { const [d, t] = segD(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); if (d < best) { best = d; bt = t; bi = i; } } return [best, bi, bt]; };
// curva suave cerrada (Catmull-Rom) muestreada en n puntos a igual distancia
const crPt = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)); };
const spaced = (ctrl, n, closed = true) => { const P = ctrl, m = P.length, dense = []; const seg = closed ? m : m - 1;
  for (let i = 0; i < seg; i++) for (let k = 0; k < 24; k++) { const g = (j) => closed ? P[(j + m) % m] : P[Math.max(0, Math.min(m - 1, j))]; dense.push(crPt(g(i - 1), g(i), g(i + 1), g(i + 2), k / 24)); }
  if (!closed) dense.push(P[m - 1]); const L = [0]; for (let i = 1; i < dense.length; i++) L.push(L[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const tot = closed ? L[L.length - 1] + Math.hypot(dense[0][0] - dense[dense.length - 1][0], dense[0][1] - dense[dense.length - 1][1]) : L[L.length - 1]; const out = []; let j = 0;
  for (let i = 0; i < n; i++) { const want = closed ? tot * i / n : tot * (i + 1) / (n + 1); while (j < L.length - 1 && L[j + 1] < want) j++; out.push(dense[j]); } return out; };
const pat = (s) => (i) => ({ b: 'blue', r: 'red', e: 'evt', s: 'shop', i: 'item', v: 'rev', f: 'fox', x: 'bev' })[s[i % s.length]];
// ---------- grafo ----------
const graph = () => { const N = []; const add = (x, z, k = 'blue', o) => { N.push(Object.assign({ x, z, k, nx: [] }, o || {})); return N.length - 1; }; const link = (a, b) => N[a].nx.push(b);
  const loop = (ctrl, n, kinds) => { const ids = spaced(ctrl, n).map((p, i) => add(p[0], p[1], kinds(i))); ids.forEach((id, i) => link(id, ids[(i + 1) % n])); return ids; };
  const near = (ids, x, z) => ids.reduce((b, id) => Math.hypot(N[id].x - x, N[id].z - z) < Math.hypot(N[b].x - x, N[b].z - z) ? id : b, ids[0]);
  // rama de a hasta b pasando por puntos (cada punto = una casilla); o = opciones por casilla
  const branch = (a, b, pts, kinds, o = []) => { let prev = a; const ids = pts.map((p, i) => { const id = add(p[0], p[1], kinds(i), Object.assign({}, o[i] || {}, p[2] || {})); link(prev, id); prev = id; return id; }); link(prev, b); N[a].k = 'jct'; return ids; };
  return { N, add, link, loop, near, branch }; };

// ---------- mundo (alturas) ----------
// W = { island, terr:[{b,h,e}], ponds:[{b,bed,lvl}], rivers:[{pts,w,d}], paint(x,z,y,slope) }
const W = {}; // por id de tablero
const rawH = (w, x, z, noRiver) => { const di = bD(w.island, x, z); let h = di >= 0 ? .07 * Math.sin(x * .45 + 1) * Math.cos(z * .5) * sstep(0, 3, di) : -.55 * sstep(0, 2.2, -di) - 1.1 * sstep(2.2, 5.5, -di);
  if (di > -1) w.terr.forEach(t => { const s = sstep(-(t.e || .5), t.e || .5, bD(t.b, x, z)); if (s > 0) h = Math.max(h, lerp(h, t.h, s)); });
  (w.ramps || []).forEach(r => { const [d, i, t] = lineD(r.pts, x, z); if (d < r.w + 1.2) { const y = lerp(r.pts[i][2], r.pts[i + 1][2], t), s = 1 - sstep(r.w * .5, r.w * .5 + 1.2, d); h = lerp(h, Math.max(h, y), s); } });
  w.ponds.forEach(p => { const s = sstep(-.7, .7, bD(p.b, x, z)); if (s > 0) h = lerp(h, p.bed, s); });
  if (!noRiver) (w.rivers || []).forEach(r => { const [d] = lineD(r.pts, x, z); if (d < r.w) { const s = 1 - sstep(r.w * .3, r.w, d); h -= r.d * s; } });
  return h; };
// altura final: el terreno se rebaja/aplana bajo el camino y las casillas
const H = (w, x, z) => { let h = rawH(w, x, z); if (!w.cut) return h;
  for (const c of w.cut) { if (c.n) { const d = Math.hypot(x - c.x, z - c.z); if (d < 2.3) h = lerp(h, c.y - .05, 1 - sstep(1.25, 2.3, d)); continue; }
    if (x < c.minx || x > c.maxx || z < c.minz || z > c.maxz) continue; const [d, t] = segD(x, z, c.ax, c.az, c.bx, c.bz); if (d < 1.9) h = lerp(h, lerp(c.ay, c.by, t) - .05, 1 - sstep(.85, 1.9, d)); }
  return h; };
const finalize = (id, g, w, starts) => { const N = g.N; W[id] = w; const lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9);
  N.forEach(n => { if (n.y != null) { n.gnd = 1; return; } const h = rawH(w, n.x, n.z); if (h < Math.min(lv + .15, -.2) && !n.land) { n.br = n.br || 'plank'; n.y = w.deck != null ? w.deck : .35; } else n.y = Math.round(h * 100) / 100; n.gnd = 1; });
  w.cut = []; N.forEach(n => { if (!n.br) w.cut.push({ n: 1, x: n.x, z: n.z, y: n.y }); });
  N.forEach(a => a.nx.forEach(bi => { const b = N[bi]; if (a.br || b.br) return; w.cut.push({ ax: a.x, az: a.z, ay: a.y, bx: b.x, bz: b.z, by: b.y, minx: Math.min(a.x, b.x) - 2, maxx: Math.max(a.x, b.x) + 2, minz: Math.min(a.z, b.z) - 2, maxz: Math.max(a.z, b.z) + 2 }); }));
  return Object.assign({ N }, starts); };

// ---------- utilidades 3D ----------
const MS = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .7 }, o));
const GEO = {}; const geo = (k) => GEO[k] || (GEO[k] = ({ box: () => new (T().BoxGeometry)(1, 1, 1), cyl: () => new (T().CylinderGeometry)(.5, .5, 1, 9), cyl6: () => new (T().CylinderGeometry)(.5, .5, 1, 6), ico: () => new (T().IcosahedronGeometry)(.5, 0), ico1: () => new (T().IcosahedronGeometry)(.5, 1), cone: () => new (T().ConeGeometry)(.5, 1, 5), sph: () => new (T().SphereGeometry)(.5, 10, 8) })[k]().toNonIndexed());
// junta muchas piezas en una sola malla con colores por vértice (rápido en iPad)
const Merge = () => { const parts = []; const o = new (T().Object3D)(), c = new (T().Color)(), v = new (T().Vector3)();
  return { add(k, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); parts.push([geo(k), o.matrix.clone(), col]); },
    mesh(opt = {}) { const TH = T(); let n = 0; parts.forEach(p => n += p[0].attributes.position.count); const pos = new Float32Array(n * 3), cl = new Float32Array(n * 3); let j = 0;
      parts.forEach(([g, m, col]) => { const a = g.attributes.position; c.set(col); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; cl[j * 3] = c.r; cl[j * 3 + 1] = c.g; cl[j * 3 + 2] = c.b; j++; } });
      const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); bg.computeVertexNormals();
      const me = new TH.Mesh(bg, MS(0xffffff, Object.assign({ vertexColors: true, roughness: .8, flatShading: true }, opt))); me.castShadow = opt.cast !== false; me.receiveShadow = true; return me; }, get n() { return parts.length; } }; };
const shade = (hex, k) => { const c = new (T().Color)(hex); c.offsetHSL(0, 0, k); return c.getHex(); };
const pick = (arr) => arr[Math.floor(sr() * arr.length)];
// texturas animadas
const waterTex = (col, foam = .35) => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = `rgba(255,255,255,${foam})`; g.lineCap = 'round'; for (let k = 0; k < 46; k++) { const x = Math.random() * 256, y = Math.random() * 256, w = 8 + Math.random() * 22; g.lineWidth = 1.5 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); }
  const t = new (T().CanvasTexture)(cv); t.wrapS = t.wrapT = 1000; if (T().SRGBColorSpace) t.colorSpace = T().SRGBColorSpace; return t; };
const fallTex = () => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = 'rgba(160,220,255,.55)'; g.fillRect(0, 0, 64, 256);
  for (let k = 0; k < 70; k++) { const x = Math.random() * 64, y = Math.random() * 256, h = 20 + Math.random() * 70; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, 1.5 + Math.random() * 3, h); g.fillRect(x, y - 256, 1.5 + Math.random() * 3, h); }
  const t = new (T().CanvasTexture)(cv); t.wrapS = t.wrapT = 1000; return t; };
// cinta (río o cascada) a lo largo de puntos 3D
const ribbon = (pts, w, mat) => { const TH = T(), pos = [], uv = [], idx = []; let L = 0;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l * w / 2, sz = dx / l * w / 2; if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
    pos.push(p[0] + sx, p[1], p[2] + sz, p[0] - sx, p[1], p[2] - sz); uv.push(0, L / w, 1, L / w); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return new TH.Mesh(g, mat); };

// ---------- suelo, agua, caminos ----------
const PATHS = {
  // grava clara rastrillada con borde de bambú (Kinkaku-ji)
  grava: { step: .5, piece: (M, x, y, z, ry) => { M.add('box', x, y - .02, z, 1.5, .08, .52, pick([0xe9e2cf, 0xe2dac4, 0xeee8d8]), ry); for (let k = 0; k < 3; k++) M.add('ico', x + sR(-.6, .6), y + .03, z + sR(-.22, .22), .1, .06, .1, pick([0xcfc6b0, 0xbdb5a0, 0xf6f2e6]), sR(0, 6)); },
    side: (M, x, y, z, ry) => { M.add('cyl', x, y + .04, z, .1, .52, .1, pick([0xc9b25e, 0xb9a24e, 0xd4bf6a]), ry, Math.PI / 2); }, sideP: 1, stair: 0x8f8a7e, stairTop: 0xd8d0bc },
  // piedras sueltas (tobi-ishi) sobre arena blanca y musgo (Ginkaku-ji)
  tobi: { step: .6, piece: (M, x, y, z, ry, t) => { M.add('box', x, y - .05, z, 1.7, .06, .62, pick([0xeee9dc, 0xe8e2d2]), ry); const o = (Math.round(t * 40) % 2 ? .18 : -.18); M.add('cyl6', x + Math.cos(ry) * o, y + .02, z - Math.sin(ry) * o, sR(.78, .95), .14, sR(.5, .62), pick([0x8e9396, 0x9da2a4, 0x7f8588, 0xa9acaa]), ry + sR(-.3, .3)); },
    side: (M, x, y, z, ry) => { M.add('ico', x, y - .03, z, .55, .14, .5, pick([0x4f7d32, 0x5e8f3a, 0x46702c]), sR(0, 6)); }, sideP: .9, stair: 0x8e9396, stairTop: 0xaeb2b4 },
  // adoquín rojo y arena (Namba Yasaka)
  adoquin: { step: .36, piece: (M, x, y, z, ry) => { for (let k = -2; k <= 1; k++) { const o = (k + .5) * .36 + ((Math.round(x * 3 + z * 3) % 2) ? .09 : -.09); M.add('box', x + Math.cos(ry) * o, y, z - Math.sin(ry) * o, .33, .13, .32, pick([0xc2512f, 0xb24527, 0xd0683a, 0xd9a066, 0xa63c22]), ry + sR(-.1, .1)); } }, side: (M, x, y, z, ry) => { M.add('box', x, y + .02, z, .16, .2, .38, 0x7a7068, ry); }, stair: 0x9a3a24, stairTop: 0xc85a34 }
};
const buildGround = (st, S, B) => { const TH = T(), s = st.s, w = W[B.id], N = S.nodes; SEED = 11 + S.bi;
  // mar y olas
  const sea = new TH.Mesh(new TH.CircleGeometry(170, 64), MS(w.sea || 0x29b4e8, { roughness: .15, metalness: .15, map: waterTex(w.seaTex || '#29b4e8', .28) })); sea.material.map.repeat.set(30, 30); sea.rotation.x = -Math.PI / 2; sea.position.y = -.9; sea.receiveShadow = true; s.add(sea);
  st.upd.push((t) => { sea.material.map.offset.set(t * .004, t * .006); });
  // terreno por alturas con color por pendiente (pasto, roca, arena)
  const gw = 72, gd = 58, gx = 180, gz = 145, pg = new TH.PlaneGeometry(gw, gd, gx, gz); pg.rotateX(-Math.PI / 2); const pa = pg.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, H(w, pa.getX(i), pa.getZ(i)));
  pg.computeVertexNormals(); const nm = pg.attributes.normal, cols = new Float32Array(pa.count * 3), c = new TH.Color(), c2 = new TH.Color();
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), sl = 1 - nm.getY(i), di = bD(w.island, x, z), nz = Math.sin(x * 1.3) * Math.cos(z * 1.1) * .5 + Math.sin(x * .37 + z * .53) * .5;
    if (di < .6 && y < .05) c.set(y < -.7 ? 0xd8c48a : 0xf2dca0); else c.set(w.grass).offsetHSL(nz * .015, .02, nz * .045);
    if (w.paint) w.paint(c, x, y, z, nz);
    const pond = w.ponds.some(p => bD(p.b, x, z) > -.5) || (w.rivers || []).some(r => lineD(r.pts, x, z)[0] < r.w * .8);
    if (pond && y < (w.ponds[0] ? w.ponds[0].lvl : 0) + .1) c.set(w.bed || 0x6f8f6a);
    if (sl > .25 && y > -.6) { c2.set(w.rock).offsetHSL(0, 0, Math.sin(y * 7) * .06 + nz * .03); c.lerp(c2, sstep(.25, .4, sl)); }
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  pg.setAttribute('color', new TH.Float32BufferAttribute(cols, 3)); const gm = new TH.Mesh(pg, MS(0xffffff, { vertexColors: true, roughness: .92, flatShading: true })); gm.receiveShadow = true; s.add(gm); S.terrain = gm;
  // estanques
  S.waters = w.ponds.map(p => { const b = p.b, tx = waterTex(w.water || '#2f9fd8'), pos = [b.cx, 0, b.cz], uv = [b.cx / 7, b.cz / 7], idx = [], n = 72;
    for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, r = bR(b, a), x = b.cx + Math.cos(a) * (b.rx * r + .9), z = b.cz + Math.sin(a) * (b.rz * r + .9); pos.push(x, 0, z); uv.push(x / 7, z / 7); if (k) idx.push(0, k + 1, k); }
    const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
    const m = new TH.Mesh(gg, MS(0xffffff, { map: tx, transparent: true, opacity: .86, roughness: .06, metalness: .25 })); m.position.y = p.lvl; m.receiveShadow = true; s.add(m); st.upd.push((t) => { tx.offset.set(Math.sin(t * .2) * .05, t * .01); }); return m; });
  // ríos y cascadas
  const ft = fallTex(); (w.rivers || []).forEach(r => { const pts = []; const lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9);
    for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .25)); for (let k = 0; k < n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n); pts.push([x, Math.max(r.min != null ? r.min : lv, rawH(w, x, z, true) - .16), z]); } }
    const last = r.pts[r.pts.length - 1]; pts.push([last[0], Math.max(r.min != null ? r.min : lv, rawH(w, last[0], last[1], true) - .16), last[1]]);
    const tx = waterTex(w.water || '#2f9fd8', .5); tx.repeat.set(1, 1); const rm = ribbon(pts, r.w * .95, MS(0xffffff, { map: tx, transparent: true, opacity: .9, roughness: .06, metalness: .2 })); rm.receiveShadow = true; s.add(rm); st.upd.push((t) => { tx.offset.y = -t * .6; });
    // tramos empinados = cascada con espuma
    let i0 = -1; for (let i = 1; i <= pts.length; i++) { const steep = i < pts.length && (pts[i - 1][1] - pts[i][1]) / (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]) || .01) > .9;
      if (steep && i0 < 0) i0 = i - 1; if (!steep && i0 >= 0) { const seg = pts.slice(Math.max(0, i0 - 1), i + 1).map(p => [p[0], p[1] + .06, p[2]]); const fm = ribbon(seg, r.w * 1.05, new TH.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, side: 2 })); s.add(fm); const tex = fm.material.map; st.upd.push((t) => { tex.offset.y = t * 1.6; });
        const bot = pts[Math.min(pts.length - 1, i)]; foam(st, bot[0], bot[1] + .1, bot[2], r.w); i0 = -1; } } });
  // caminos con material, escaleras y puentes
  const PM = PATHS[w.path], M = Merge(), BR = Merge();
  N.forEach((a, ai) => a.nx.forEach((bi) => { const b = N[bi], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = Math.atan2(ux, uz), ry2 = ry;
    const r0 = 1.0, r1 = L - 1.0; if (r1 <= r0) return; const brk = a.br || b.br, dy = b.y - a.y;
    if (brk) { bridge(BR, a, b, a.br && b.br ? (a.br === b.br ? a.br : 'plank') : (a.br || b.br), w); return; }
    if (Math.abs(dy) > .35) { // escalera
      const n = Math.max(3, Math.ceil(Math.abs(dy) / .26)), lo = Math.min(a.y, b.y), run = (r1 - r0) / n; for (let k = 0; k < n; k++) { const t = (k + .5) / n, d = lerp(r0, r1, t), top = lerp(a.y, b.y, dy > 0 ? (k + 1) / n : k / n), x = a.x + ux * d, z = a.z + uz * d, hh = top - lo + .4;
          M.add('box', x, top - hh / 2 + .02, z, 1.6, hh, run * 1.04, k % 2 ? PM.stair : shade(PM.stair, .04), ry2); M.add('box', x, top + .03, z, 1.62, .06, run * 1.06, PM.stairTop, ry2);
          [-1, 1].forEach(sd => M.add('box', x + Math.cos(ry2) * sd * .9, top - hh / 2 + .12, z - Math.sin(ry2) * sd * .9, .22, hh + .2, run * 1.05, w.wall || 0x7d7a72, ry2)); }
      return; }
    for (let d = r0; d <= r1; d += PM.step) { const x = a.x + ux * d, z = a.z + uz * d, y = lerp(a.y, b.y, d / L) + .02; PM.piece(M, x, y, z, ry, d / L); if (PM.side && sr() < (PM.sideP || .7)) [-1, 1].forEach(sd => PM.side(M, x + Math.cos(ry) * sd * .95, y, z - Math.sin(ry) * sd * .95, ry)); } }));
  const lv0 = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9); N.forEach(n => { if (!n.br || n.br === 'stones') return; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const hb = n.y - lv0 + .2; BR.add('box', n.x + a * .72, n.y - hb / 2, n.z + b * .72, .2, hb, .2, n.br === 'arch' ? 0xb0201a : 0x5a3a1e); }); });
  if (M.n) s.add(M.mesh()); if (BR.n) s.add(BR.mesh());
  // olas en la orilla
  const waves = []; for (let k = 0; k < 3; k++) { const wv = new TH.Mesh(new TH.RingGeometry(.98, 1, 96), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); wv.rotation.x = -Math.PI / 2; wv.position.set(w.island.cx, -.86, w.island.cz); s.add(wv); waves.push(wv); }
  st.upd.push((t) => waves.forEach((wv, k) => { const q = (t * .25 + k / 3) % 1, R = 1.06 + q * .1; wv.scale.set(w.island.rx * R * 1.1, w.island.rz * R * 1.1, 1); wv.material.opacity = .45 * (1 - q); }));
};
// espuma al pie de una cascada
const foam = (st, x, y, z, wd) => { const TH = T(); const arr = []; for (let k = 0; k < 14; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, depthWrite: false, opacity: .8 })); st.s.add(sp); arr.push({ sp, t: Math.random() }); }
  const ring = new TH.Mesh(new TH.RingGeometry(.5, .75, 24), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + .02, z); st.s.add(ring);
  st.upd.push((t, dt) => { arr.forEach(f => { f.t += dt * .9; if (f.t > 1) { f.t = 0; f.ox = (Math.random() - .5) * wd; f.oz = (Math.random() - .5) * .6; } const q = f.t; f.sp.position.set(x + (f.ox || 0) * (1 + q), y + Math.sin(q * Math.PI) * .9, z + (f.oz || 0) + q * .4); const sc = .5 + q * 1.1; f.sp.scale.set(sc, sc, 1); f.sp.material.opacity = .85 * (1 - q); });
    const q = (t * .8) % 1; ring.scale.setScalar(1 + q * 2.2); ring.material.opacity = .6 * (1 - q); }); };
// puentes: tablones con barandal, arco rojo o piedras para saltar
const bridge = (M, a, b, kind, w) => { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry2 = Math.atan2(ux, uz), lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9);
  if (kind === 'stones') { for (let d = 1.15; d < L - 1.1; d += .78) { const x = a.x + ux * d + sR(-.25, .25), z = a.z + uz * d + sR(-.25, .25), y = lerp(a.y, b.y, d / L) + .08; M.add('cyl6', x, y - .35, z, sR(.8, 1.05), .7, sR(.7, .95), pick([0x9da2a4, 0x8c9194, 0xb0b2ae]), sR(0, 3)); } return; }
  const red = kind === 'arch', deck = red ? 0x8a3a22 : 0x9c6a38, rail = red ? 0xd7261e : 0x6b4423;
  for (let d = .6; d < L - .5; d += .3) { const x = a.x + ux * d, z = a.z + uz * d, y = lerp(a.y, b.y, d / L) + .1; M.add('box', x, y, z, 1.7, .1, .27, shade(deck, sR(-.04, .04)), ry2); }
  const posts = Math.max(1, Math.round((L - 2.1) / 1.1)); [-1, 1].forEach(sd => { const ox = Math.cos(ry2) * sd * .85, oz = -Math.sin(ry2) * sd * .85;
    for (let k = 0; k <= posts; k++) { const t = k / posts, d = lerp(1.05, L - 1.05, t), x = a.x + ux * d + ox, z = a.z + uz * d + oz, y = lerp(a.y, b.y, d / L) + .1; const hb = y - lv + .1; M.add('box', x, y - hb / 2, z, .14, hb, .14, 0x5a3a1e, ry2); M.add('box', x, y + .35, z, .12, .7, .12, rail, ry2); if (red && (k === 0 || k === posts)) M.add('sph', x, y + .78, z, .2, .26, .2, 0xe6b422); }
    const yA = a.y + .1, yB = b.y + .1, mx = a.x + ux * (L / 2) + ox, mz = a.z + uz * (L / 2) + oz, ang = Math.atan2(yB - yA, L); M.add('box', mx, (yA + yB) / 2 + .68, mz, .1, .1, L - 2.1, rail, ry2, -ang); M.add('box', mx, (yA + yB) / 2 + .36, mz, .06, .06, L - 2.1, rail, ry2, -ang); }); };

// ---------- decoración ----------
const P = () => G.FZ_PARTS;
const clear = (w, N, x, z, rn = 2.1, re = 1.5) => { if (N.some(n => Math.hypot(n.x - x, n.z - z) < rn)) return false; for (const n of N) for (const bi of n.nx) { const b = N[bi]; if (segD(x, z, n.x, n.z, b.x, b.z)[0] < re) return false; }
  const h = H(w, x, z), lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9); if (h < Math.min(lv + .12, -.18)) return false; if (Math.abs(H(w, x + .6, z) - H(w, x - .6, z)) + Math.abs(H(w, x, z + .6) - H(w, x, z - .6)) > .35) return false;
  if ((w.rivers || []).some(r => lineD(r.pts, x, z)[0] < r.w + .4)) return false; return true; };
const scatter = (st, S, w, make, n, area, opt = {}) => { let k = 0, tries = 0; while (k < n && tries++ < n * 40) { const x = sR(area[0], area[1]), z = sR(area[2], area[3]); if (!clear(w, S.nodes, x, z, opt.rn, opt.re)) continue; if (opt.test && !opt.test(x, z)) continue; if (S.templeObj && Math.hypot(x - S.templeObj.position.x, z - S.templeObj.position.z) < (opt.tr || 5)) continue;
  const o = make(x, z); if (!o) continue; if (o.isObject3D) { o.position.set(x, H(w, x, z) - .02, z); o.rotation.y = sR(0, 6.28); st.s.add(o); if (opt.occ !== false) occl(st, S, o); } k++; } };
// los árboles que tapan la cámara se esconden solos
const occl = (st, S, o) => { if (!S.occ) { S.occ = []; const TH = T(), v = new TH.Vector3(); st.upd.push(() => { const c = st.cam.position, a = st.camAt, ab = v.copy(a).sub(c), L2 = ab.lengthSq() || 1;
    S.occ.forEach(q0 => { const q = q0.position, k = Math.max(0, Math.min(1, ((q.x - c.x) * ab.x + (q.y + 2 - c.y) * ab.y + (q.z - c.z) * ab.z) / L2)); const px = c.x + ab.x * k - q.x, py = c.y + ab.y * k - q.y - 2, pz = c.z + ab.z * k - q.z; q0.visible = !(k < .92 && px * px + py * py + pz * pz < 7) && c.distanceTo(q) > 4; }); }); }
  S.occ.push(o); };
const shadowAll = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const one = (fn) => { const M = Merge(); fn(M); const m = M.mesh({ flatShading: true }); const g = new (T().Group)(); g.add(m); return g; };
const maple = (s = 1, cols = [0xe0401f, 0xf07a1e, 0xd42a1a, 0xf5a623]) => one(M => { M.add('cyl', 0, .7 * s, 0, .32 * s, 1.4 * s, .32 * s, 0x5e3a22); for (let k = 0; k < 6; k++) { const r = sR(1.1, 1.6) * s; M.add('ico1', sR(-.6, .6) * s, (1.5 + sR(0, .8)) * s, sR(-.6, .6) * s, r, r * .75, r, pick(cols), sR(0, 6)); } });
const pine2 = (s = 1) => one(M => { M.add('cyl', 0, .5 * s, 0, .3 * s, 1 * s, .3 * s, 0x6b4423); for (let k = 0; k < 3; k++) M.add('cone', 0, (1.3 + k * .6) * s, 0, (2.2 - k * .56) * s, 1.3 * s, (2.2 - k * .56) * s, shade(0x2f7d4a, k * .03), sR(0, 6)); });
const niwaki = (s = 1) => one(M => { M.add('cyl', 0, 1.1 * s, 0, .28 * s, 2.2 * s, .28 * s, 0x5a3d26, 0, 0, .12); [[0, 2.4, 0, .9], [.8, 1.7, .2, .65], [-.7, 1.3, -.2, .6], [.3, 1, .7, .5]].forEach(([x, y, z, r]) => { M.add('sph', x * s, y * s, z * s, r * 2 * s, r * .9 * s, r * 2 * s, shade(0x2f7a3e, sR(-.03, .03))); if (x) M.add('cyl', x / 2 * s, y * s - .05, z / 2 * s, .1 * s, Math.hypot(x, z) * s, .1 * s, 0x5a3d26, -Math.atan2(z, x), 0, Math.PI / 2); }); });
const bamboo = (n = 7) => one(M => { for (let k = 0; k < n; k++) { const h = sR(4, 6.5), x = sR(-1, 1), z = sR(-1, 1); M.add('cyl6', x, h / 2, z, .15, h, .15, 0x7fb046); M.add('ico', x, h, z, 1.2, .6, 1.2, 0x9ccf5a, sR(0, 6)); } });
const rocks = (M, x, y, z, s = 1, col = 0x8a8f8c) => { for (let k = 0; k < 3; k++) M.add('ico', x + sR(-.5, .5) * s, y + .15 * s, z + sR(-.5, .5) * s, sR(.5, 1) * s, sR(.4, .8) * s, sR(.5, 1) * s, shade(col, sR(-.06, .06)), sR(0, 6)); };
const bush = (M, x, y, z, s = 1, col = 0x3f9a3a, flw) => { for (let k = 0; k < 3; k++) { const ox = sR(-.4, .4) * s, oz = sR(-.4, .4) * s; M.add('ico', x + ox, y + .3 * s, z + oz, sR(.6, .9) * s, sR(.5, .7) * s, sR(.6, .9) * s, shade(col, sR(-.05, .05)), sR(0, 6)); if (flw) M.add('ico', x + ox, y + .55 * s, z + oz, .5 * s, .3 * s, .5 * s, flw, sR(0, 6)); } };
const tufts = (M, x, y, z, col) => { for (let k = 0; k < 4; k++) M.add('cone', x + sR(-.3, .3), y + .15, z + sR(-.3, .3), .12, sR(.3, .5), .12, shade(col, sR(-.05, .08)), 0, sR(-.3, .3), sR(-.3, .3)); };
const koi = (st, cx, cz, r, y, n = 5) => { const TH = T(); for (let k = 0; k < n; k++) { const f = new TH.Group(), col = pick([0xff7a1a, 0xffffff, 0xff4d2a, 0xffc21a]); const b = new TH.Mesh(new TH.SphereGeometry(.22, 10, 8), MS(col, { roughness: .4 })); b.scale.set(.6, .45, 1.6); f.add(b); const tl = new TH.Mesh(new TH.ConeGeometry(.15, .3, 4), MS(col)); tl.rotation.x = -Math.PI / 2; tl.position.z = -.42; f.add(tl); if (col === 0xffffff) { const sp = new TH.Mesh(new TH.SphereGeometry(.12, 8, 6), MS(0xff4d2a)); sp.position.set(0, .06, .1); f.add(sp); }
  st.s.add(f); const ph = sR(0, 6.28), rr = r * sR(.5, 1), sp = sR(.2, .4) * (k % 2 ? 1 : -1); st.upd.push((t) => { const a = ph + t * sp; f.position.set(cx + Math.cos(a) * rr, y - .12, cz + Math.sin(a) * rr * .7); f.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp * .7) + Math.sin(t * 6 + k) * .2; tl.rotation.y = Math.sin(t * 8 + k) * .4; }); } };
const lilies = (M, cx, cz, r, y, n = 10) => { for (let k = 0; k < n; k++) { const a = sR(0, 6.28), d = sR(.4, 1) * r; M.add('cyl', cx + Math.cos(a) * d, y + .02, cz + Math.sin(a) * d * .7, sR(.5, .8), .03, sR(.5, .8), pick([0x4f9a3a, 0x5fae45, 0x3f8a32])); if (sr() < .3) M.add('sph', cx + Math.cos(a) * d, y + .1, cz + Math.sin(a) * d * .7, .18, .12, .18, 0xffb7d0); } };
const placeTemple = (S, w, x, z, ry, y) => { const tg = S.templeObj; tg.position.set(x, y != null ? y : H(w, x, z), z); tg.rotation.y = ry; const sh = S.nodes[S.shrineAt]; const m = S.monk; const dx = x - sh.x, dz = z - sh.z, L = Math.hypot(dx, dz) || 1;
  m.position.set(sh.x + dx / L * 1.6, sh.y, sh.z + dz / L * 1.6); m.rotation.y = Math.atan2(-dx, -dz); };

// ---------- eventos del tablero (casilla ⭐) ----------
const nodeNear = (S, x, z, filt) => { let b = -1, bd = 1e9; S.nodes.forEach((n, i) => { if (filt && !filt(n, i)) return; const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = i; } }); return b; };
const flyTo = async (A, i, to, arc = 6) => { const S = A.S, p = S.pl[i], o = p.obj, a = o.position.clone(), q = S.pts[to], TH = T(); A.act(o, 'jump', 1.5); A.sfx.event && A.sfx.event();
  await S.st.tween(1400, (k) => { o.position.set(lerp(a.x, q.x, k), lerp(a.y, q.y + .3, k) + Math.sin(k * Math.PI) * arc, lerp(a.z, q.z, k)); S.st.look(o.position.clone(), 12, 8); o.rotation.y += .12; });
  p.pos = to; p.hist = []; A.placeAll(); S.st.burst(o.position.clone().setY(q.y + 1), ['#ffd45a', '#fff'], 30, { spd: 4 }); };

// =====================================================================
// TABLERO 4 · KINKAKU-JI: estanque del espejo, puente rojo, colina con cascada del Dragón y tablones de madera
// =====================================================================
const kinkakuji = () => { const g = graph(); SEED = 41;
  const w = { path: 'grava', grass: 0x5bbf3a, rock: 0x9a8670, bed: 0x2f6f5a, water: '#2a9ad6', deck: .45, wall: 0x6b4423,
    island: blob(0, 0, 27, 20.5, .07, 1.3),
    terr: [{ b: blob(-20.5, -3, 6.2, 9.5, .1, 2), h: 3.2 }, { b: blob(-22.5, -10.5, 3.8, 3.6, .1, 1), h: 6.2 }, { b: blob(21, -6, 4.2, 4.6, .12, 4), h: 1.6 }],
    ponds: [{ b: blob(-.5, -1, 10.5, 7.2, .1, .4), bed: -1.1, lvl: -.3 }, { b: blob(-5, -18.6, 5.5, 2.1, .06, 2), bed: -1.1, lvl: -.3 }],
    rivers: [{ pts: [[-23.5, -12.5], [-21.5, -10.5], [-19, -8.5], [-16.5, -6], [-14, -4.5], [-11.5, -3.5], [-9.5, -3]], w: 2, d: .45 }] };
  const L = g.loop([[19, 1], [17, 9], [8, 14.5], [-4, 15], [-13, 12.5], [-19.5, 5], [-21, -3], [-18.5, -12.5], [-10, -15.5], [0, -15], [9, -14], [15.5, -10], [18, -5]], 32, pat('bbfbrxbbsbrbbefbbibrbbebfbbrbibb'));
  const nr = (x, z) => g.near(L, x, z);
  g.N[L[0]].k = 'start'; const sh = nr(-6, -15.2); g.N[sh].k = 'shrine';
  // A: atajo del puente rojo sobre el estanque (peaje 6)
  const jA = nr(9, 14.2); const a = g.branch(jA, nr(-12.5, 12.6), [[6.5, 9.8], [2.6, 4.6, { br: 'arch', y: 1.05 }], [-2.6, 4.4, { br: 'arch', y: 1.05 }], [-7.2, 8.8]], pat('exib')); g.N[a[0]].cost = 6;
  // B: sube a la cima de la colina junto a la cascada (peaje 8)
  const jB = nr(-20.4, 2.5); const b = g.branch(jB, nr(-13.5, -14.2), [[-24, -3.5], [-24.2, -8.5], [-21, -12], [-17, -12.2]], pat('ibxr')); g.N[b[0]].cost = 8;
  // C: mirador del este por la loma de los arces
  const jC = nr(16.5, -9.5); const c = g.branch(jC, nr(18.8, 4), [[21, -9], [22.5, -5.5], [22.3, -1.8]], pat('rxv'));
  // E: orilla norte del estanque, entre arces (vuelve a la salida)
  const jE = nr(2, -15); g.branch(jE, nr(18.2, -3), [[5, -10.6], [9.5, -9.4], [13.6, -7]], pat('bxe'));
  g.N.forEach(n => { if (n.k === 'bev') n.ev = 'koi'; }); g.N[c[1]].ev = 'dragon'; g.N[b[2]].ev = 'dragon'; w.top = b[1]; w.koiTo = nr(-9.5, -15);
  // D: sendero de la orilla oeste, junto a la cascada (puente de tablones sobre el río)
  const jD = nr(-8, 15); g.branch(jD, nr(-10.5, -14.5), [[-10.5, 9], [-12.6, 3.8], [-12.4, -3.4], [-12.6, -9.2]], pat('rfxb'));
  return finalize('kinkakuji', g, w, { start: L[0], shrine: sh }); };

G.FZ_SCENE = G.FZ_SCENE || {};
G.FZ_SCENE.kinkakuji = {
  ground: buildGround,
  decor: (st, S, B) => { const TH = T(), s = st.s, w = W[B.id]; SEED = 401;
    // pabellón dorado a la orilla del estanque, con su reflejo
    const tg = S.templeObj; tg.children.slice().forEach((c, k) => { if (k === 0 || k > 2) tg.remove(c); }); tg.children[1].position.y = -2 * (0 - w.ponds[0].lvl);
    placeTemple(S, w, -5, -18.4, 0, .05);
    const base = new TH.Mesh(new TH.BoxGeometry(5.2, .5, 3.8), MS(0x8d8a80, { flatShading: true })); base.position.set(-5, -.2, -18.4); base.castShadow = base.receiveShadow = true; s.add(base); tg.scale.setScalar(1.15);
    const R = Merge();
    // islas de pinos en el estanque (como en el jardín real)
    [[4, -3, 1.2], [-1, 1.2, .9], [6, 1.8, .7]].forEach(([x, z, r]) => { R.add('ico1', x, -.45, z, r * 2.2, .9, r * 1.8, 0x8a8f8c); R.add('cyl', x, -.05, z, r * 1.9, .18, r * 1.5, 0x4f9a3a); const p = pine2(r * .9); p.position.set(x, .05, z); s.add(p); });
    lilies(R, -1, -1.5, 8, w.ponds[0].lvl, 18); koi(st, -.5, -1.5, 7.5, w.ponds[0].lvl, 7);
    // rocas a la orilla y en la cascada
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28, r = bR(w.ponds[0].b, a); const x = -.5 + Math.cos(a) * 10.5 * r * 1.02, z = -1.5 + Math.sin(a) * 6.6 * r * 1.02; if (clear(w, S.nodes, x, z, 1.6, 1.3) || sr() < .5) rocks(R, x, H(w, x, z) - .1, z, sR(.5, .9)); }
    [[-14.6, -4.6], [-13.8, -3.6], [-19.6, -9.6], [-18.6, -8], [-22, -11.6]].forEach(([x, z]) => rocks(R, x, H(w, x, z), z, 1.1, 0x7a6e60));
    // pasto, arbustos de azalea y flores
    scatter(st, S, w, (x, z) => { tufts(R, x, H(w, x, z), z, 0x4cae32); return 1; }, 160, [-26, 26, -19, 19], { rn: 1.4, re: 1.1, tr: 3 });
    scatter(st, S, w, (x, z) => { bush(R, x, H(w, x, z), z, sR(.8, 1.2), 0x3f9a3a, sr() < .5 ? 0xff6fa8 : null); return 1; }, 34, [-26, 26, -19, 19], { tr: 4 });
    s.add(R.mesh());
    // árboles: arces rojos de otoño y pinos
    scatter(st, S, w, () => maple(sR(.9, 1.4)), 26, [-26, 26, -19, 19], { tr: 6 });
    scatter(st, S, w, () => pine2(sR(1, 1.6)), 22, [-27, 27, -20, 20], { test: (x, z) => bD(w.island, x, z) < 4, tr: 6 });
    scatter(st, S, w, () => niwaki(sR(.8, 1.1)), 6, [-14, 14, -14, 14]);
    scatter(st, S, w, () => P().lanternStone(1), 14, [-22, 22, -17, 17], { rn: 1.5, re: 1.3, occ: false });
    // linternas en la cima y torii al pie de la colina
    const tor = P().torii(.75, 0xe8453c); const j = S.nodes[nodeNear(S, -24, -3.5)]; tor.position.set(j.x + 1.2, j.y, j.z + 1.6); tor.rotation.y = .4; s.add(tor);
    const fx = P().fox(1.2); fx.position.set(-25.3, H(w, -25.3, -9), -9); fx.rotation.y = 1.2; s.add(fx);
    // pabellón de té Sekka-tei en la colina
    const tea = P().hall(2.4, 1.6, 0x7a4a2a, 0x5a4a3a); tea.scale.setScalar(.7); tea.position.set(-23.6, H(w, -23.6, 3), 3); tea.rotation.y = Math.PI / 2; s.add(tea);
    // montañas de Kioto al fondo
    [[-30, -95, 40, 0x3e7d3a], [20, -100, 34, 0x4a8a44], [55, -85, 26, 0x5a9a50], [-65, -80, 24, 0x5a9a50]].forEach(([x, z, r, c]) => { const h = new TH.Mesh(new TH.SphereGeometry(r, 24, 12), MS(c, { roughness: 1, flatShading: true })); h.scale.y = .45; h.position.set(x, -6, z); s.add(h); });
  },
  event: async (i, A, n) => { const S = A.S, p = S.pl[i];
    const w = W.kinkakuji; if (n.ev !== 'dragon') { // la carpa dorada te cruza el estanque hasta el pabellón
      await A.banner('🐟✨ <b>¡La carpa dorada!</b><small>Salta del estanque y te lleva al Pabellón Dorado</small>', 1800, 'gold');
      await flyTo(A, i, w.koiTo, 7); A.addF(i, 2); }
    else { // la cascada del Dragón: subes como la carpa que se vuelve dragón
      await A.banner('🐉 <b>¡Cascada del Dragón!</b><small>Como la carpa que sube la cascada… ¡subes a la cima y ganas 6 fichas!</small>', 2000, 'gold');
      await flyTo(A, i, w.top, 6); A.addF(i, 6); }
    A.hud(); }
};
Object.assign(G.FZ_BOARDS.find(b => b.id === 'kinkakuji') || {}, {
  d: 'El Pabellón Dorado sobre el estanque del espejo, con la colina de la cascada del Dragón. Cinco cruces, puente rojo y senderos de grava.',
  rules: ['Atajo del puente rojo sobre el estanque (peaje 6)', 'Subida a la cima por la cascada (peaje 8)', 'Cinco cruces y caminos de grava con borde de bambú', 'Zorros 🦊 que roban fichas', 'Casillas ⭐: la carpa dorada y la cascada del Dragón'],
  bevTxt: 'Casilla ⭐ del Kinkaku-ji: la carpa dorada te cruza el estanque hasta el pabellón, o la cascada del Dragón te sube a la cima.' });

// =====================================================================
// TABLERO 5 · GINKAKU-JI: pabellón plateado, mar de arena plateada con el cono de la luna, jardín de musgo,
// cascada Sengetsu-sen y el puente de piedras que solo aparece con el agua baja
// =====================================================================
const TIDE = { low: -.78, high: -.1 };
const ginkakuji = () => { const g = graph(); SEED = 53;
  const sand = blob(11.5, 6, 6.2, 4.2, .08, 1), moss = blob(-15, 1, 7, 10, .15, 2);
  const w = { path: 'tobi', grass: 0x56b04a, rock: 0x8f8c84, bed: 0x3a5a4a, water: '#2e8fbf', wall: 0x7d7a72,
    island: blob(0, 0, 27, 20.5, .07, 2.1),
    terr: [{ b: blob(14, -12.5, 8.5, 5.8, .1, 3), h: 2.6 }, { b: blob(17.5, -16, 4.6, 3.4, .1, 1), h: 5.2 }, { b: blob(-22, -12, 3.5, 3.5, .12, 2), h: 1.4 }],
    ponds: [{ b: blob(-3, -2, 9.5, 6.2, .12, .8), bed: -1.35, lvl: TIDE.high }],
    rivers: [{ pts: [[16.5, -14.5], [13.5, -11.5], [10.5, -9], [8, -7.2], [5.5, -5]], w: 1.8, d: .4 }],
    paint: (c, x, y, z, nz) => { const ds = bD(sand, x, z); if (ds > 0 && y > -.2) { c.set(0xf1ede2).offsetHSL(0, 0, (Math.sin(z * 9 + Math.sin(x * .7) * 1.5) > .3 ? -.06 : 0)); return; } const dm = bD(moss, x, z); if (dm > 0 && y > -.2) c.set(0x3f8a2c).offsetHSL(0, 0, nz * .05 + Math.sin(x * 2.3 + z * 1.9) * .03); } };
  w.sand = sand; w.moss = moss;
  const L = g.loop([[19.5, 2], [16.5, 11.5], [6, 15.2], [-6, 15.4], [-15.5, 12.5], [-21.5, 4], [-21.5, -6], [-15, -14.5], [-6, -15.8], [4, -16.6], [11, -15.2], [17.5, -11.8], [21.5, -6]], 32, pat('brbfexbrvbsbrbbefrbibrbbevbfbrbx'));
  const nr = (x, z) => g.near(L, x, z); g.N[L[0]].k = 'start'; const sh = nr(-6, -15.8); g.N[sh].k = 'shrine'; const pre = L[(L.indexOf(sh) + L.length - 1) % L.length];
  // A: puente de piedras por el estanque, directo al templo (solo con el agua baja)
  const jA = nr(-3, 15.3); const a = g.branch(jA, pre, [[-3.6, 9.6], [-3.2, 4.4, { br: 'stones', y: -.5, sea: 1 }], [-2.6, .1, { br: 'stones', y: -.5, sea: 1 }], [-3.4, -4.3, { br: 'stones', y: -.5, sea: 1 }], [-5.5, -10.2]], pat('bebxb')); g.N[a[0]].tide = 1; g.N[a[0]].sea = 1;
  // B: mar de arena plateada alrededor del cono de la luna
  const jB = nr(16.5, 11.5); g.branch(jB, nr(5.6, 15.2), [[15, 7.5], [11.2, 1.2], [7, 3.4], [6.6, 8.8]], pat('bxib'));
  // C: jardín de musgo
  const jC = nr(-15.5, 12.5); g.branch(jC, nr(-15, -14.5), [[-12.5, 7.5], [-13.8, 1.5], [-12.6, -4.8], [-11.6, -10.6]], pat('frxb'));
  // D: cima del monte Tsukimachi (peaje 8)
  const jD = nr(4, -16.6); const d = g.branch(jD, nr(21.5, -6), [[10.5, -18.5], [15.5, -17.4], [20, -15.8]], pat('ixb')); g.N[d[0]].cost = 8;
  // E: bajada por la cascada Sengetsu-sen
  const jE = nr(17.5, -11.8); g.branch(jE, L[0], [[13.6, -7.4], [9.8, -4.6], [10.8, -.8], [15.5, -1.2]], pat('vebr'));
  // F: sendero de la costa oeste (peaje 5)
  const jF = nr(-21.5, -6); const f = g.branch(jF, nr(-6, -15.8) === sh ? pre : nr(-10, -15.5), [[-24.6, -9.6], [-21.8, -16.2], [-15.8, -18.4]], pat('fbr')); g.N[f[0]].cost = 5;
  g.N.forEach(n => { if (n.k === 'bev') n.ev = 'tide'; }); w.moonAt = [13.4, 4.6];
  g.N.filter(n => n.k === 'bev' && Math.hypot(n.x - 11.2, n.z - 1.2) < 6).forEach(n => n.ev = 'moon'); g.N.filter(n => n.k === 'bev' && n.y == null && Math.hypot(n.x - 15, n.z + 15) < 7).forEach(n => n.ev = 'fall');
  w.fallTo = L[0];
  return finalize('ginkakuji', g, w, { start: L[0], shrine: sh }); };

G.FZ_SCENE.ginkakuji = {
  ground: buildGround,
  tide: (S, low) => { const wm = S.waters && S.waters[0]; if (!wm) return; const y0 = wm.position.y, y1 = low ? TIDE.low : TIDE.high; S.st.tween(1600, (k) => { wm.position.y = lerp(y0, y1, k); if (S.lily) S.lily.position.y = wm.position.y; });
    S.nodes.forEach((n, i) => { if (n.sea && S.tiles[i]) S.tiles[i].g.visible = true; }); if (S.gates) S.gates.forEach(gt => S.st.tween(1200, (k) => { gt.rotation.y = lerp(gt.rotation.y, low ? gt.userData.open : 0, k); })); },
  decor: (st, S, B) => { const TH = T(), s = st.s, w = W[B.id]; SEED = 501;
    // pabellón plateado (Kannon-den) al fondo, con su reflejo
    const tg = S.templeObj; tg.children.slice().forEach((c, k) => { if (k > 0) tg.remove(c); }); tg.scale.setScalar(1.25); placeTemple(S, w, -5.5, -18.6, 0, .02);
    const R = Merge();
    // mar de arena plateada: bordes de piedra y el cono de la luna (Kōgetsudai)
    for (let k = 0; k < 64; k++) { const a = k / 64 * 6.28, r = bR(w.sand, a); const x = w.sand.cx + Math.cos(a) * w.sand.rx * r, z = w.sand.cz + Math.sin(a) * w.sand.rz * r; if (clear(w, S.nodes, x, z, 1.4, 1)) R.add('box', x, .05, z, .5, .14, .28, pick([0x8f9496, 0xa4a8a9]), -a); }
    const cone = new TH.Mesh(new TH.CylinderGeometry(1.05, 1.9, 1.7, 28, 4), MS(0xf4f1e8, { roughness: 1 })); cone.position.set(w.moonAt[0], .85, w.moonAt[1]); cone.castShadow = cone.receiveShadow = true; s.add(cone); S.moonCone = cone;
    for (let k = 0; k < 4; k++) { const rg = new TH.Mesh(new TH.TorusGeometry(1.15 + k * .22, .025, 4, 40), MS(0xdedad0)); rg.rotation.x = Math.PI / 2; rg.position.set(w.moonAt[0], 1.72 - k * .42, w.moonAt[1]); rg.scale.setScalar(1 + k * .22); s.add(rg); }
    // jardín de musgo: montículos, rocas con musgo, linternas
    scatter(st, S, w, (x, z) => { R.add('sph', x, H(w, x, z) - .05, z, sR(1, 2.2), sR(.3, .55), sR(1, 2), pick([0x3f8a2c, 0x4a9a34, 0x367a26])); return 1; }, 40, [-24, -6, -12, 14], { test: (x, z) => bD(w.moss, x, z) > 0, rn: 1.6, re: 1.2, tr: 3 });
    scatter(st, S, w, (x, z) => { rocks(R, x, H(w, x, z), z, sR(.6, 1.1), 0x7f8580); return 1; }, 26, [-26, 26, -19, 19], { tr: 4 });
    scatter(st, S, w, (x, z) => { tufts(R, x, H(w, x, z), z, 0x4fa83a); return 1; }, 120, [-26, 26, -19, 19], { rn: 1.4, re: 1.1, tr: 3, test: (x, z) => bD(w.sand, x, z) < -.5 });
    scatter(st, S, w, (x, z) => { bush(R, x, H(w, x, z), z, sR(.8, 1.2), 0x3a8a3a, sr() < .4 ? 0xffffff : null); return 1; }, 26, [-26, 26, -19, 19], { tr: 4, test: (x, z) => bD(w.sand, x, z) < -1 });
    // rocas del estanque y de la cascada
    for (let k = 0; k < 44; k++) { const a = k / 44 * 6.28, r = bR(w.ponds[0].b, a), b = w.ponds[0].b; const x = b.cx + Math.cos(a) * b.rx * r * 1.03, z = b.cz + Math.sin(a) * b.rz * r * 1.03; if (clear(w, S.nodes, x, z, 1.5, 1.2) || sr() < .4) rocks(R, x, H(w, x, z) - .15, z, sR(.5, .9), 0x8a8f8c); }
    [[8.8, -8.4], [7.4, -6.6], [11.6, -10.4], [6, -4.4]].forEach(([x, z]) => rocks(R, x, H(w, x, z), z, 1.2, 0x76746c));
    s.add(R.mesh()); const LM = Merge(); lilies(LM, -6, 0, 5, 0, 8); S.lily = LM.mesh({ cast: false }); S.lily.position.y = TIDE.high; s.add(S.lily);
    koi(st, -3, -2, 6.5, TIDE.low + .1, 6);
    // árboles: pinos podados, arces, camelias, bambú y cedros del monte
    scatter(st, S, w, () => niwaki(sR(.9, 1.3)), 12, [-24, 24, -18, 18], { tr: 6, test: (x, z) => bD(w.sand, x, z) < -1.5 });
    scatter(st, S, w, () => maple(sR(.9, 1.3), [0xe04a1f, 0x7cc243, 0xf09a2a, 0x5fae45]), 14, [-26, 26, -19, 19], { tr: 6, test: (x, z) => bD(w.sand, x, z) < -1.5 });
    scatter(st, S, w, () => pine2(sR(1.1, 1.7)), 26, [-27, 27, -20, 20], { tr: 6, test: (x, z) => bD(w.island, x, z) < 4 || H(w, x, z) > 2 });
    scatter(st, S, w, () => bamboo(7), 6, [-27, 27, -20, 20], { tr: 6, test: (x, z) => bD(w.island, x, z) < 3 && bD(w.island, x, z) > .8 });
    scatter(st, S, w, () => P().lanternStone(1), 12, [-22, 22, -17, 17], { rn: 1.5, re: 1.3, occ: false, test: (x, z) => bD(w.sand, x, z) < -.5 });
    // compuertas del estanque (se abren con el agua baja)
    S.gates = []; const ga = S.nodes.find(n => n.tide); if (ga) [-1, 1].forEach(sd => { const gt = new TH.Group(); const door = new TH.Mesh(new TH.BoxGeometry(1, 1.3, .12), MS(0x6b4423)); door.position.x = sd * .5; gt.add(door); const cap = new TH.Mesh(new TH.BoxGeometry(1.1, .12, .2), MS(0x3a2a1a)); cap.position.set(sd * .5, .7, 0); gt.add(cap); gt.position.set(ga.x - sd * 1.1, ga.y + .65, ga.z - 1.3); gt.userData.open = sd * 1.4; shadowAll(gt); s.add(gt); S.gates.push(gt); });
    // monte Daimonji al fondo, con el gran 大
    const mt = new TH.Mesh(new TH.ConeGeometry(34, 22, 9), MS(0x4f7d4a, { flatShading: true, roughness: 1 })); mt.position.set(-10, 6, -95); s.add(mt); const dai = new TH.Mesh(new TH.PlaneGeometry(14, 14), new TH.MeshBasicMaterial({ map: (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g2 = cv.getContext('2d'); g2.fillStyle = '#e9e2cc'; g2.font = 'bold 110px serif'; g2.textAlign = 'center'; g2.fillText('大', 64, 108); return new TH.CanvasTexture(cv); })(), transparent: true })); dai.position.set(-10, 10, -86); dai.rotation.x = -.25; s.add(dai);
    [[35, -90, 28], [-55, -75, 22]].forEach(([x, z, r]) => { const h = new TH.Mesh(new TH.SphereGeometry(r, 20, 10), MS(0x5a8a50, { roughness: 1, flatShading: true })); h.scale.y = .45; h.position.set(x, -5, z); s.add(h); });
  },
  event: async (i, A, n) => { const S = A.S, w = W.ginkakuji;
    if (n.ev === 'moon') { await A.banner('🌕 <b>¡Mirador de la Luna!</b><small>El cono de arena brilla: +5 fichas para ti y +5 para quien va último</small>', 2200, 'gold'); const c = S.moonCone; if (c) { c.material.emissive = new (T().Color)(0xfff1b0); S.st.tween(1500, (k) => { c.material.emissiveIntensity = Math.sin(k * Math.PI) * .9; }); S.st.burst(c.position.clone().setY(2), ['#fff6c8', '#ffffff'], 40, { spd: 4 }); }
      A.addF(i, 5); const last = S.pl.map((q, j) => j).sort((a, b) => S.pl[a].f - S.pl[b].f)[0]; if (last !== i) A.addF(last, 5); }
    else if (n.ev === 'fall') { await A.banner('💦 <b>¡Cascada Sengetsu-sen!</b><small>El agua te lleva corriendo hasta la salida… ¡y te da 4 fichas!</small>', 2000, 'gold'); await flyTo(A, i, w.fallTo, 4); A.addF(i, 4); }
    else { S.tideLow = !S.tideLow; await A.banner(`🚰 <b>¡Compuerta del estanque!</b><small>${S.tideLow ? 'Abres la compuerta: el agua baja y aparece el puente de piedras 🪨' : 'Cierras la compuerta: el agua sube y tapa el puente de piedras 💧'}</small>`, 2200, 'gold'); G.FZ_TIDE(S, S.tideLow); await A.sleep(1500); A.addF(i, 2); }
    A.hud(); }
};
Object.assign(G.FZ_BOARDS.find(b => b.id === 'ginkakuji') || {}, {
  d: 'El favorito de la familia: el Pabellón Plateado, el mar de arena con el cono de la luna, el jardín de musgo y la cascada. El agua del estanque sube y baja y abre o cierra el puente de piedras.',
  rules: ['Puente de piedras directo al templo: solo con el agua baja', 'Seis cruces: arena, musgo, cima del monte (peaje 8) y costa (peaje 5)', 'Casillas ⭐: la compuerta cambia el agua, la luna da fichas y la cascada te lleva', 'Zorros 🦊 y remolinos 🌀'],
  bevTxt: 'Casilla ⭐ del Ginkaku-ji: la compuerta sube o baja el agua del estanque (¡abre o cierra el puente de piedras!), el mirador de la luna regala fichas y la cascada te lleva a la salida.' });
const _tide0 = G.FZ_TIDE; G.FZ_TIDE = (S, low) => { const X = G.FZ_SCENE[G.FZ_BOARDS[S.bi].id]; if (X && X.tide) return X.tide(S, low); return _tide0 && _tide0(S, low); };

// =====================================================================
// TABLERO 6 (SECRETO) · NAMBA YASAKA: montaña de 4 terrazas con escaleras, túnel de torii, cascadas en cadena,
// puente colgante, adoquín rojo y la gran cabeza de león en la cima, con Osaka de fondo
// =====================================================================
const yasaka = () => { const g = graph(); SEED = 67; const CX = 2, CZ = -9, RX = 17, RZ = 10.5, pt = (th, r) => [CX + Math.cos(th * Math.PI / 180) * r * RX, CZ + Math.sin(th * Math.PI / 180) * r * RZ];
  const lv = [2.4, 4.8, 7.2, 9.6], tb = (f, ph) => blob(CX, CZ - (1 - f) * 1.2, RX * f, RZ * f, .07, ph);
  const w = { path: 'adoquin', grass: 0x62b043, rock: 0x9a7c62, bed: 0x3a6a6a, water: '#2a9ad0', wall: 0x6e5a4a,
    island: blob(0, 0, 27.5, 21, .06, 3),
    terr: [{ b: tb(1, 1), h: lv[0], e: .45 }, { b: tb(.72, 2), h: lv[1], e: .45 }, { b: tb(.46, 3), h: lv[2], e: .45 }, { b: tb(.25, 4), h: lv[3], e: .4 }],
    ponds: [{ b: blob(-15, 4.5, 3.6, 2.6, .12, 1), bed: -1.1, lvl: -.3 }],
    rivers: [{ pts: [[5.5, -12.5], [9.5, -11.2], [13, -9.6], [16.5, -7.8], [19.6, -5.6], [22.5, -3.8], [27, -3]], w: 1.7, d: .4, min: -.85 }, { pts: [[-3, -12.6], [-6.5, -12.5], [-10.5, -13.2], [-14, -14.8], [-17.5, -17.4], [-20, -20.5]], w: 1.5, d: .4, min: -.85 }] };
  const front = spaced([[21.5, 3], [15, 13.5], [3, 17.6], [-9, 16.6], [-19, 10], [-22.5, 0], [-20, -10], [-15.2, -16.4]], 13, false);
  const climb = [[21.5, 3]].concat(front, [pt(200, .86), pt(184, .86), pt(170, .6), pt(154, .6), pt(132, .34), pt(90, .06), pt(48, .34), pt(26, .6), pt(10, .6), pt(355, .86), pt(338, .86), pt(322, 1.22), [23.4, -10.5], [24.2, -3.6]]);
  const ks = pat('bbrbibfsbrbvxbrbebfrbsbxbrfbebrvbib');
  const L = climb.map((p, i) => g.add(p[0], p[1], ks(i))); L.forEach((id, i) => g.link(id, L[(i + 1) % L.length]));
  const nr = (x, z) => g.near(L, x, z); g.N[L[0]].k = 'start'; const top = nr(CX, CZ + .6); g.N[top].k = 'shrine';
  // A: calle de Namba (atajo por dentro del frente)
  const jA = nr(15, 13.5); g.branch(jA, nr(3, 17.6), [[9.5, 10.8]], pat('e'));
  // H: plaza de Namba, por dentro del frente oeste
  const jH = nr(-9, 16.6); g.branch(jH, nr(-19, 10), [[-6.5, 11.2], [-11, 7.4]], pat('xb'));
  // B: gran escalinata con túnel de torii, directo a la cima (peaje 12)
  const jB = nr(3, 17.6); const b = g.branch(jB, top, [[2, 9.8], [2, 4.8], [2, -.1], [2, -3.2], [2, -5.8]], pat('bfrbi'), [{}, {}, {}, {}, {}]); g.N[b[0]].cost = 12; w.torii = b;
  // C: callejón de linternas (peaje 6)
  const jC = nr(-19, 10); const c = g.branch(jC, nr(...pt(154, .6)), [[-14.6, 6.4], [-11.2, -.8]], pat('fx')); g.N[c[0]].cost = 6;
  // D: tobogán de la montaña: bajada rápida a la salida
  const jD = nr(...pt(48, .34)); g.branch(jD, L[0], [[9, -2.4], [13.6, 2.2], [17.8, 5.6]], pat('vbr'));
  // E: sendero de la costa de atrás (rodea la montaña sin subir)
  const jE = nr(-15.2, -16.4); g.branch(jE, nr(...pt(322, 1.22)), [[-8.5, -19.6], [-1, -20.6], [6.5, -20.4], [13, -19.4]], pat('rvfx'));
  // F: puente colgante sobre la cascada del este
  const jF = nr(...pt(355, .86)); g.branch(jF, nr(23.4, -10.5), [[20.4, -12.6]], pat('x'));
  // G: atajo de la ladera oeste
  const jG = nr(-22.5, 0); g.branch(jG, nr(...pt(184, .86)), [[-17, -4.6]], pat('b'));
  g.N.forEach((n, i) => { if (n.k === 'bev') n.ev = i % 2 ? 'roar' : 'wind'; });
  w.top = top; w.lion = [CX, CZ - 2.4]; w.lv = lv;
  return finalize('yasaka', g, w, { start: L[0], shrine: top }); };
const chochin2 = (s = 1) => { const TH = T(), g = new TH.Group(); const b = new TH.Mesh(new TH.SphereGeometry(.3 * s, 12, 10), MS(0xe8392a, { emissive: 0xff5a2a, emissiveIntensity: .5 })); b.scale.y = 1.3; g.add(b); [-.38, .38].forEach(y => { const c = new TH.Mesh(new TH.CylinderGeometry(.18 * s, .18 * s, .06 * s, 10), MS(0x222222)); c.position.y = y * s; g.add(c); }); return g; };
G.FZ_SCENE.yasaka = {
  ground: buildGround,
  decor: (st, S, B) => { const TH = T(), s = st.s, w = W[B.id]; SEED = 601;
    // la gran cabeza de león en la cima (sin la base vieja)
    const ix = s.children.indexOf(S.monk), old = s.children[ix - 1]; if (old && old !== S.templeObj && old.geometry && old.geometry.type === 'CylinderGeometry') s.remove(old);
    const tg = S.templeObj; tg.scale.setScalar(.62); placeTemple(S, w, w.lion[0], w.lion[1], 0, w.lv[3] - .05); tg.children.forEach(c => { if (c.scale && c !== tg.children[0]) c.visible = false; });
    const R = Merge();
    // túnel de torii sobre la gran escalinata
    const N = S.nodes; const bt = w.torii; for (let k = 0; k < bt.length; k++) { const a = N[bt[k]], b2 = N[a.nx[0]]; const Le = Math.hypot(b2.x - a.x, b2.z - a.z); for (let d = 1.3; d < Le - 1.25; d += .85) { const q = d / Le, x = lerp(a.x, b2.x, q), z = lerp(a.z, b2.z, q), y = lerp(a.y, b2.y, q); const t = P().torii(.82, 0xe8402a); t.position.set(x, y, z); t.rotation.y = Math.atan2(b2.x - a.x, b2.z - a.z); s.add(t); } }
    // linternas rojas colgadas a lo largo del camino
    N.forEach((n, i) => { if (i % 3 || n.k === 'shrine') return; const l = chochin2(1); const m = N[n.nx[0]]; const dx = m.x - n.x, dz = m.z - n.z, Lh = Math.hypot(dx, dz) || 1; l.position.set(n.x - dz / Lh * 1.5, n.y + 1.9, n.z + dx / Lh * 1.5); s.add(l); const pole = new TH.Mesh(new TH.CylinderGeometry(.05, .05, 2.2, 5), MS(0x3a2a1a)); pole.position.set(l.position.x, n.y + 1.1, l.position.z); s.add(pole); const ph = i; st.upd.push((t) => { l.rotation.z = Math.sin(t * 1.6 + ph) * .08; }); });
    // rocas, pasto, arbustos
    scatter(st, S, w, (x, z) => { rocks(R, x, H(w, x, z), z, sR(.6, 1.2), 0x8a7a6a); return 1; }, 34, [-26, 26, -20, 20], { tr: 5 });
    scatter(st, S, w, (x, z) => { tufts(R, x, H(w, x, z), z, 0x56a83a); return 1; }, 140, [-26, 26, -20, 20], { rn: 1.4, re: 1.1, tr: 4 });
    scatter(st, S, w, (x, z) => { bush(R, x, H(w, x, z), z, sR(.8, 1.2), 0x3f8f3a, sr() < .5 ? 0xff4d6d : null); return 1; }, 30, [-26, 26, -20, 20], { tr: 5 });
    lilies(R, -15, 4.5, 2.6, -.3, 6); s.add(R.mesh()); koi(st, -15, 4.5, 2.2, -.3, 3);
    scatter(st, S, w, () => pine2(sR(1, 1.6)), 34, [-27, 27, -20, 20], { tr: 7 });
    scatter(st, S, w, () => maple(sR(.9, 1.3), [0xff9cc0, 0xffb7d0, 0xffc8dc, 0xff8ab0]), 14, [-26, 26, -20, 20], { tr: 6 });
    scatter(st, S, w, () => P().lanternStone(1.1), 10, [-24, 24, -18, 18], { rn: 1.5, re: 1.3, occ: false });
    // Osaka al fondo: edificios con ventanas encendidas y la torre Tsūtenkaku
    const shore = new TH.Mesh(new TH.BoxGeometry(170, 1.2, 30), MS(0x9aa3a8, { roughness: .9 })); shore.position.set(0, -.5, -56); s.add(shore);
    for (let k = 0; k < 44; k++) { const hgt = sR(4, 16), bw = sR(2.5, 5), b2 = new TH.Mesh(new TH.BoxGeometry(bw, hgt, bw), MS(pick([0xb9c2cc, 0xa5b0bd, 0xd0d6dc, 0x8f9cab]), { emissive: pick([0xffd45a, 0x7fd6ff, 0xff8ab0]), emissiveIntensity: .06 })); b2.position.set(sR(-75, 75), hgt / 2, sR(-66, -46)); s.add(b2); }
    const tw = new TH.Group(); [[0, 6, 3.4, 12], [0, 15, 1.6, 6]].forEach(([x, y, r, h]) => { const m = new TH.Mesh(new TH.CylinderGeometry(r * .7, r, h, 4), MS(0xdfe3e8, { metalness: .4, roughness: .3 })); m.rotation.y = Math.PI / 4; m.position.y = y; tw.add(m); }); const dk = new TH.Mesh(new TH.CylinderGeometry(2.4, 2.4, 1.6, 8), MS(0xffd45a, { emissive: 0xffb000, emissiveIntensity: .4 })); dk.position.y = 12.6; tw.add(dk); tw.position.set(-28, 0, -50); s.add(tw);
  },
  event: async (i, A, n) => { const S = A.S, w = W.yasaka;
    if (n.ev === 'roar') { await A.banner('🦁 <b>¡RUGIDO DEL GRAN LEÓN!</b><small>Su boca se traga la mala suerte… ¡y el viento empuja a todos los demás 3 casillas hacia atrás!</small>', 2400, 'gold');
      const tg = S.templeObj; if (tg) { const s0 = tg.scale.x; await S.st.tween(500, (k) => tg.scale.setScalar(s0 * (1 + Math.sin(k * Math.PI) * .12))); S.st.burst(tg.position.clone().add(new (T().Vector3)(0, 2, 2)), ['#ffd45a', '#ffffff', '#ff8a3a'], 50, { spd: 7 }); }
      for (const [j, q] of S.pl.entries()) { if (j === i) continue; const back = Math.min(3, q.hist.length); for (let k = 0; k < back; k++) { q.pos = q.hist.pop(); await A.hopTo(j, q.pos); } } A.placeAll(); A.addF(i, 3); }
    else { await A.banner('🌪️ <b>¡Viento del tengu!</b><small>Un remolino de hojas te sube por la montaña hasta la cima</small>', 2200, 'gold'); const pre = S.nodes.findIndex(m => m.nx.includes(w.top) && !m.cost); await flyTo(A, i, pre >= 0 ? pre : w.top, 9); }
    A.hud(); }
};
Object.assign(G.FZ_BOARDS.find(b => b.id === 'yasaka') || {}, {
  d: 'El nivel secreto: una montaña de cuatro terrazas con escaleras, cascadas en cadena y un túnel de torii, hasta la gran cabeza de león en la cima. El sello es el más caro.',
  rules: ['El templo está en la cima: el camino sube terraza por terraza', 'Ocho cruces: escalinata de torii (peaje 12), callejón de linternas (peaje 6), tobogán, costa y puente colgante', 'Casillas ⭐: el rugido del león empuja a todos hacia atrás y el viento del tengu te sube a la cima', 'El sello cuesta 45 fichas'],
  bevTxt: 'Casilla ⭐ de Namba Yasaka: el gran león ruge y empuja a todos los demás hacia atrás, o el viento del tengu te sube a la cima.' });

// cambiar los tableros 4 a 6 (los de los otros templos no se tocan)
const LAY = { kinkakuji, ginkakuji, yasaka };
G.FZ_BOARDS.forEach((B, k) => { if (LAY[B.id]) G.FZ_LAYOUT[k] = LAY[B.id]; });
G.FZ_W = W; G.FZ_H = H;
})();
