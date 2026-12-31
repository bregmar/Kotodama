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
// La misma medida cuando solo importa entre lo y hi: lejos de la orilla la onda no cambia la respuesta y se ahorran los senos.
const bDq = (b, x, z, lo, hi) => { const u = (x - b.cx) / b.rx, v = (z - b.cz) / b.rz, r = Math.hypot(u, v), m = Math.min(b.rx, b.rz), A = Math.abs(b.amp) * 1.000001; if ((1 + A - r) * m <= lo) return lo; if ((1 - A - r) * m >= hi) return hi; return (bR(b, Math.atan2(v, u)) - r) * m; };
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; let t = ((px - ax) * dx + (pz - az) * dz) / L; t = Math.max(0, Math.min(1, t)); return [Math.hypot(px - ax - dx * t, pz - az - dz * t), t]; };
const lineD = (pts, x, z) => { let best = 1e9, bt = 0, bi = 0, b2 = Infinity; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], ax = a[0], az = a[1], dx = b[0] - ax, dz = b[1] - az, L = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - ax - dx * t, ez = z - az - dz * t, q = ex * ex + ez * ez; if (q > b2) continue; const d = Math.hypot(ex, ez); if (d < best) { best = d; bt = t; bi = i; b2 = q * 1.000000001; } } return [best, bi, bt]; };
// ¿puede la línea quedar a menos de m? Caja que la envuelve, una por línea (fuera de los datos del mapa, que también se usan como huella)
const CAJAS = new WeakMap(), alcanza = (pts, x, z, m) => { let c = CAJAS.get(pts); if (!c) { c = [1e9, -1e9, 1e9, -1e9]; for (const p of pts) { if (p[0] < c[0]) c[0] = p[0]; if (p[0] > c[1]) c[1] = p[0]; if (p[1] < c[2]) c[2] = p[1]; if (p[1] > c[3]) c[3] = p[1]; } CAJAS.set(pts, c); } return x >= c[0] - m && x <= c[1] + m && z >= c[2] - m && z <= c[3] + m; };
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
const rawH = (w, x, z, noRiver) => { const di = bDq(w.island, x, z, -5.5, 3); let h = di >= 0 ? .07 * Math.sin(x * .45 + 1) * Math.cos(z * .5) * sstep(0, 3, di) : -.55 * sstep(0, 2.2, -di) - 1.1 * sstep(2.2, 5.5, -di);
  if (di > -1) for (const t of w.terr) { const e = t.e || .5, s = sstep(-e, e, bDq(t.b, x, z, -e, e)); if (s > 0) h = Math.max(h, lerp(h, t.h, s)); }
  if (w.ramps) for (const r of w.ramps) { if (!alcanza(r.pts, x, z, r.w + 1.21)) continue; const [d, i, t] = lineD(r.pts, x, z); if (d < r.w + 1.2) { const y = lerp(r.pts[i][2], r.pts[i + 1][2], t), s = 1 - sstep(r.w * .5, r.w * .5 + 1.2, d); h = lerp(h, Math.max(h, y), s); } }
  for (const p of w.ponds) { const s = sstep(-.7, .7, bDq(p.b, x, z, -.7, .7)); if (s > 0) h = lerp(h, p.bed, s); }
  if (!noRiver && w.rivers) for (const r of w.rivers) { if (!alcanza(r.pts, x, z, r.w)) continue; const [d] = lineD(r.pts, x, z); if (d < r.w) { const s = 1 - sstep(r.w * .3, r.w, d); h -= r.d * s; } }
  return h; };
// altura final: el terreno se rebaja/aplana bajo el camino y las casillas
// Cada punto mira solo las casillas y tramos de su cuadro (2 × 2), en el orden de siempre.
const CORTES = new WeakMap();
const cortes = (cut) => { const M = new Map(); for (const c of cut) { const x0 = c.n ? c.x : Math.min(c.ax, c.bx), x1 = c.n ? c.x : Math.max(c.ax, c.bx), z0 = c.n ? c.z : Math.min(c.az, c.bz), z1 = c.n ? c.z : Math.max(c.az, c.bz), m = c.n ? 2.31 : 1.91; for (let a = Math.floor((x0 - m) / 2); a <= Math.floor((x1 + m) / 2); a++) for (let b = Math.floor((z0 - m) / 2); b <= Math.floor((z1 + m) / 2); b++) { const k = a * 4096 + b, q = M.get(k); if (q) q.push(c); else M.set(k, [c]); } } CORTES.set(cut, M); return M; };
const H = (w, x, z) => { let h = rawH(w, x, z); if (!w.cut) return h; const L = (CORTES.get(w.cut) || cortes(w.cut)).get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)); if (!L) return h;
  for (let i = 0; i < L.length; i++) { const c = L[i]; if (c.n) { const ex = x - c.x, ez = z - c.z; if (ex * ex + ez * ez > 5.3) continue; const d = Math.hypot(ex, ez); if (d < 2.3) h = lerp(h, c.y - .05, 1 - sstep(1.25, 2.3, d)); continue; }
    const ax = c.ax, az = c.az, dx = c.bx - ax, dz = c.bz - az, L2 = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez > 3.62) continue;
    const d = Math.hypot(ex, ez); if (d < 1.9) h = lerp(h, lerp(c.ay, c.by, t) - .05, 1 - sstep(.85, 1.9, d)); }
  return h; };
const finalize = (id, g, w, starts) => { const N = g.N; W[id] = w; const lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9);
  N.forEach(n => { if (n.y != null) { n.gnd = 1; return; } const h = rawH(w, n.x, n.z); if (h < Math.min(lv + .15, -.2) && !n.land) { n.br = n.br || 'plank'; n.y = w.deck != null ? w.deck : .35; } else n.y = Math.round(h * 100) / 100; n.gnd = 1; });
  w.cut = []; N.forEach(n => { if (!n.br) w.cut.push({ n: 1, x: n.x, z: n.z, y: n.y }); });
  N.forEach(a => a.nx.forEach(bi => { const b = N[bi]; if (a.br || b.br) return; w.cut.push({ ax: a.x, az: a.z, ay: a.y, bx: b.x, bz: b.z, by: b.y, minx: Math.min(a.x, b.x) - 2, maxx: Math.max(a.x, b.x) + 2, minz: Math.min(a.z, b.z) - 2, maxz: Math.max(a.z, b.z) + 2 }); }));
  return Object.assign({ N }, starts); };

// ---------- utilidades 3D ----------
const MS = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .7 }, o));
// Formas pintadas por vértice. No necesitan mapas de textura ni luces.
// Las plantas se fusionan con el terreno y los peces conservan la articulación de la cola.
const pintar = dibujar => {
  const TH = T(), g = new TH.BufferGeometry(), p = [], c = [], tinta = new TH.Color();
  const punto = ([x,y,z,color]) => {
    p.push(x,y,z); tinta.set(color); c.push(tinta.r,tinta.g,tinta.b);
  };
  const tri = (a,b,c) => { punto(a); punto(b); punto(c); };
  dibujar(tri);
  g.setAttribute('position',new TH.Float32BufferAttribute(p,3));
  g.setAttribute('color',new TH.Float32BufferAttribute(c,3));
  g.computeVertexNormals();
  return g;
};
// Radio y desplazamiento en el plano XZ. La cara visible de las hojas mira hacia arriba.
const radial = (a,r,y,d,color) => [Math.cos(a)*r-Math.sin(a)*d,y,Math.sin(a)*r+Math.cos(a)*d,color];
const hojasAzalea = tri => {
  // Volumen oscuro del seto, con dos hileras de hojas que rompen su contorno.
  for (let i=0;i<9;i++) {
    const a=i*Math.PI*2/9, b=(i+1)*Math.PI*2/9;
    const pie = t => radial(t,.37,-.43,0,0x195055);
    const haz = t => radial(t,.46,.12,0,0x799338);
    const centro = [0,.5,0,0xb7bd50];
    tri(pie(a),haz(a),pie(b)); tri(pie(b),haz(a),haz(b));
    tri(haz(a),centro,haz(b));
  }
  for (let i=0;i<17;i++) {
    const a=i*2.4, alto=i>9, y=alto ? .33 : .08, r=alto ? .38 : .52;
    const base=radial(a,.14,y-.02,0,0x256052);
    const punta=radial(a,r+.066*Math.cos(i),y+.04+.1*Math.sin(i),.03,0xc0df51);
    const l=radial(a,r*.78,y+.065,.12,0x62ac30), d=radial(a,r*.78,y+.06,-.12,0x359040);
    const centro=radial(a,r*.79,y+.16,0,0x93ca30);
    tri(base,l,centro); tri(base,centro,d); tri(l,punta,centro); tri(centro,punta,d);
  }
};
const nenufar = tri => {
  // La lámina se abre en una V. El centro queda hundido y las nervaduras
  // radiales toman la luz entre los pliegues, sin líneas superpuestas.
  const hoja = (i,f) => {
    const a = i * (2*Math.PI-.47)/24;
    return radial(a,(.47+.024*Math.sin(i*1.77))*f,.024+f*(.002*(i%2)+.0015*Math.sin(3*a)),0,
      f===1 ? (i%2 ? 0xb9db51 : 0x7db942) : (i%2 ? 0x469849 : 0x196c59));
  };
  for (let i=0;i<24;i++) {
    const a=hoja(i,.81), b=hoja(i+1,.81), c=hoja(i,1), d=hoja(i+1,1);
    tri([0,.022,0,0x125751],b,a); tri(a,b,c); tri(b,d,c);
  }
};
const florJardin = (tri, loto, tono) => {
  const fondo=loto ? 0xac254f : 0x9d1c56, borde=0xfff8ea, n=loto ? 8 : 5;
  for(let j=0;j<(loto ? 2 : 1);j++) {
    for(let i=0;i<n;i++) {
      const a=i*Math.PI*2/n + .41*j;
      const petalo = (f,h,t,c) => radial(a,f*(j ? .31 : .49),h*(j ? 1.52 : 1),t*(loto ? .134 : .248),c);
      const raiz=petalo(.04,0,0,fondo), ojo=petalo(.49,.12,0,tono);
      const p=petalo(.72,.31,1,tono), q=petalo(.72,.31,-1,tono);
      const izq=petalo(.95,.37,loto ? .37 : .64,borde), der=petalo(.95,.37,loto ? -.37 : -.64,borde);
      const fin=petalo(loto ? 1.12 : .94,loto ? .51 : .32,0,borde);
      for(const [x,y,z] of [[raiz,p,ojo],[raiz,ojo,q],[p,izq,ojo],[ojo,izq,fin],[ojo,fin,der],[ojo,der,q]]) {
        tri(x,y,z);
        // Envés visible al ras del agua.
        if (loto) tri(z,y,x);
      }
    }
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4, b=(j+1)*Math.PI/4;
    const polen=t=>radial(t,.137,.24,0,0xffaf29);
    tri([0,.025,0,fondo],polen(a),polen(b));
    tri(polen(a),[0,.34,0,0xfff281],polen(b));
  }
};
const GEO = {}; const geo = (k) => {
  if (GEO[k]) return GEO[k];
  if (k === 'azalea') return GEO[k] = pintar(hojasAzalea);
  if (k === 'nenufar') return GEO[k] = pintar(nenufar);
  if (k === 'loto') return GEO[k] = pintar(tri => florJardin(tri,true,0xff83ab));
  if (k.startsWith('flor:')) return GEO[k] = pintar(tri => florJardin(tri,false,Number(k.slice(5))));
  if (k === 'hoja') {
    // Hoja doblada por el nervio, con el haz y el envés en la misma malla.
    // Ocho triángulos frente a los veinte de cada cono cerrado.
    const TH = T(), g = new TH.BufferGeometry(), pos = [];
    const raiz = [0,0,0], izq = [-.37,.55,.09], der = [.37,.55,.09];
    const centro = [0,.63,.24], punta = [.07,1,.88];
    for (const [a,b,c] of [[raiz,izq,centro],[raiz,centro,der],[izq,punta,centro],[centro,punta,der]]) {
      pos.push(...a,...b,...c,...c,...b,...a);
    }
    g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    return GEO[k] = g;
  }
  const g = ({ box: () => new (T().BoxGeometry)(1, 1, 1), cyl: () => new (T().CylinderGeometry)(.5, .5, 1, 9), cyl6: () => new (T().CylinderGeometry)(.5, .5, 1, 6), ico: () => new (T().IcosahedronGeometry)(.5, 0), ico1: () => new (T().IcosahedronGeometry)(.5, 2), rk: () => new (T().IcosahedronGeometry)(.5, 1), cone: () => new (T().ConeGeometry)(.5, 1, 10), sph: () => new (T().SphereGeometry)(.5, 10, 8) })[k]();
  return GEO[k] = g.index ? g.toNonIndexed() : g;
};
// junta muchas piezas en una sola malla con colores por vértice (rápido en iPad)
const Merge = () => { const parts = []; const o = new (T().Object3D)(), c = new (T().Color)(), v = new (T().Vector3)();
  return { add(k, x, y, z, sx, sy, sz, col, ry = 0, rx = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.set(sx, sy, sz); o.updateMatrix(); parts.push([typeof k === 'string' ? geo(k) : k, o.matrix.clone(), col]); },
    mesh(opt = {}) { const TH = T(); let n = 0; parts.forEach(p => n += p[0].attributes.position.count); const pos = new Float32Array(n * 3), cl = new Float32Array(n * 3); let j = 0;
      parts.forEach(([g, m, col]) => { const a = g.attributes.position, t = g.attributes.color; if (col!=null) c.set(col); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z; cl[j * 3] = c.r; cl[j * 3 + 1] = c.g; cl[j * 3 + 2] = c.b; j++; }
        if (t) {
          const inicio=(j-a.count)*3;
          if (col==null) cl.set(t.array,inicio);
          else for(let i=0;i<t.array.length;i++) cl[inicio+i]=t.array[i]*.76+cl[inicio+i]*.24;
        }
      });
      if (opt.ao) { let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { y0 = Math.min(y0, pos[i * 3 + 1]); y1 = Math.max(y1, pos[i * 3 + 1]); } for (let i = 0; i < n; i++) { const k = .55 + .6 * Math.pow((pos[i * 3 + 1] - y0) / ((y1 - y0) || 1), .8); cl[i * 3] *= k; cl[i * 3 + 1] *= k; cl[i * 3 + 2] *= k; } }
      const bg = new TH.BufferGeometry(); bg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new TH.Float32BufferAttribute(cl, 3)); bg.computeVertexNormals();
      const o2 = Object.assign({}, opt);
      if (opt.talla) {
        // Una de cuatro franjas por pieza en el camino. Solo estas mallas necesitan UV.
        const uv = new Float32Array(n * 2);
        let at = 0, pieza = 0;
        for (const [g, m] of parts) {
          const a = g.attributes.uv, x = m.elements[12], z = m.elements[14];
          const neutra = opt.tablas && !opt.tablas.has(pieza++);
          const fila = opt.tablas ? (neutra ? 0 : pieza%3+1) : Math.floor(x * 8 + z * 13) & 3;
          for (let i = 0; i < a.count; i++) {
            uv[at++] = a.getX(i);
            uv[at++] = neutra ? .125 : (fila + a.getY(i)) / 4;
          }
        }
        bg.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2));
        o2.map = opt.talla; delete o2.talla;
      }
      delete o2.tablas; delete o2.ao; delete o2.cast; delete o2.mat; const me = new TH.Mesh(bg, opt.mat || MS(0xffffff, Object.assign({ vertexColors: true, roughness: .8, flatShading: true }, o2))); me.castShadow = opt.cast !== false; me.receiveShadow = true; return me; }, get n() { return parts.length; } }; };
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
// Kinkaku-ji. Cuatro tramos de grava rastrillada, con las mismas coordenadas
// de textura que usan las losas. Semilla local para no desplazar la vegetación.
const senderosTex = {};
const surcos = (tipo) => {
  if (senderosTex[tipo]) return senderosTex[tipo];
  const grava = tipo === 'grava';
  let seed = 358;
  const azar = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d'); if (!g) return null;
  const grad = g.createLinearGradient(0,0,256,0);
  for (const [p,c] of [[0,'#ac8062'],[.09,'#ffe6c0'],[.5,'#fffcf4'],[.91,'#ffe6c0'],[1,'#ac8062']]) grad.addColorStop(p,c);
  g.fillStyle = grad; g.fillRect(0,0,256,256);
  if (!grava) {
    // Piedra de grano fino, sin teñir el tono propio de cada parque.
    const piedra = g.createLinearGradient(0,0,0,64);
    for (const [p,c] of [[0,'#aba49d'],[.07,'#fffdf5'],[.18,'#ffffff'],[.89,'#fcf9f2'],[1,'#8e8082']]) piedra.addColorStop(p,c);
    for (let fila=0; fila<4; fila++) {
      g.save(); g.translate(0,64*fila);
      g.fillStyle = piedra; g.fillRect(0,0,256,64);
      g.fillStyle = '#89675f31'; g.fillRect(0,0,6,64); g.fillRect(250,0,6,64);
      for (let j=0; j<10; j++) {
        const x=azar()*256, y=12+azar()*40;
        g.fillStyle = '#8e725a16';
        g.beginPath(); g.moveTo(x-14,y); g.lineTo(x+4,y-6); g.lineTo(x+23,y+1);
        g.lineTo(x+6,y+3); g.fill();
      }
      g.restore();
    }
  } else for (let x = 8; x < 256; x += 15) {
    for (const d of [0,3]) {
      g.beginPath(); g.moveTo(x+d,0);
      for (let f = 0; f < 4; f++) {
        const a = f*64, v = (azar()-.5)*12;
        g.bezierCurveTo(x+d+v,a+28,x+d-v,a+36,x+d,a+64);
      }
      g.lineWidth = 3; g.strokeStyle = d ? '#ffffffc0' : '#99473535'; g.stroke();
    }
  }
  for (let i = 0; i < 3200; i++) {
    const r = azar()*2+.5;
    g.fillStyle = i%2 ? '#fffdfbd0' : '#65372144';
    g.fillRect(azar()*256,azar()*256,r,r*.72);
  }
  const jardinTex = new (T().CanvasTexture)(cv);
  jardinTex.colorSpace = 'srgb'; jardinTex.anisotropy = 4;
  return senderosTex[tipo] = jardinTex;
};
// Ajustar el lecho y los bordes de bambú al largo real, incluso en las
// uniones en diagonal. Los elementos siguen dentro de la malla del camino.
const sendero = (M,a,b,L,ry,dy,libre) => {
  const ux = Math.sin(ry), uz = Math.cos(ry), pitch = -Math.atan2(dy,L);
  const ini = .8, largo = L-2*ini;
  const num = Math.max(1, Math.round(largo/.5)), paso = largo/num;
  for (let j=0; j<num; j++) {
    const d = ini + (j+.5)*paso, x = a.x+ux*d, z = a.z+uz*d, y = a.y+dy*d/L;
    M.add('box',x,y-.034,z,1.69,.15,paso/Math.cos(pitch),0xffefd5,ry,pitch);
    for (const lado of [-1,1]) {
      const px = x+uz*.84*lado, pz = z-ux*.84*lado;
      if (!libre(px,pz)) continue;
      M.add('cyl',px,y+.055,pz,.13,paso/Math.cos(pitch)+.01,.13,0xe6b85f,ry,Math.PI/2+pitch);
      M.add('cyl',px,y+.055,pz,.144,.043,.144,0x9f552c,ry,Math.PI/2+pitch);
    }
  }
};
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
// textura fina de pasto (motas y hojitas) que se multiplica con los colores del terreno
let GT = null; const grassTex = () => GT || (GT = G.FZ_FX.tex(256, 256, (g, w, h) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { const v = 170 + Math.random() * 85 | 0; g.fillStyle = `rgb(${v},${v},${v})`; const x = Math.random() * w, y = Math.random() * h; g.fillRect(x, y, 1 + Math.random() * 2, 2 + Math.random() * 5); } for (let k = 0; k < 60; k++) { const v = 200 + Math.random() * 55 | 0, r = 6 + Math.random() * 18; const gr = g.createRadialGradient(Math.random() * w, Math.random() * h, 0, 0, 0, 0); g.globalAlpha = .25; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, 7); g.fill(); g.globalAlpha = 1; } }, [56, 46]));
const buildGround = (st, S, B) => { const TH = T(), s = st.s, w = W[B.id], N = S.nodes, FX = G.FZ_FX; SEED = 11 + S.bi; if (FX && w.mood) FX.mood(st, S, w.mood);
  // mar y olas
  const sea = new TH.Mesh(new TH.CircleGeometry(170, 64), MS(w.sea || 0x29b4e8, { roughness: .15, metalness: .15, map: waterTex(w.seaTex || '#29b4e8', .28) })); sea.material.map.repeat.set(30, 30); sea.rotation.x = -Math.PI / 2; sea.position.y = -.9; sea.receiveShadow = true; s.add(sea);
  st.upd.push((t) => { sea.material.map.offset.set(t * .004, t * .006); });
  // mar de consola (mismo sombreador que los tableros 1-3: olas, reflejo del cielo, orilla clara y espuma que late en la arena)
  const FX2 = G.FZ_FX2; let seaFx = null; if (FX && FX2 && !(window.localStorage && localStorage.kFzPul === '0')) { const wm = FX2.waterMat(st, Object.assign({ cielo: w.mood, deep: 0x0a5fb4, shallow: 0x3fd8ea, sky: 0x5ab4ee, op: .92 }, w.seaFx || {}));
    // En los planos altos el borde de la malla de tierra se veía a través
    // del mar. Solo el mar abierto cubre ese fondo. Los estanques y canales
    // conservan transparencia para sus peces y reflejos.
    wm.transparent = false;
    wm.depthWrite = true;
    seaFx = new TH.Mesh(FX2.waterGrid(-(w.gw || 72) / 2, (w.gw || 72) / 2, -(w.gd || 58) / 2, (w.gd || 58) / 2, .5, (x, z) => -.9 - H(w, x, z), 150), wm); seaFx.position.y = -.9; seaFx.renderOrder = 1; s.add(seaFx); sea.position.y = -3.5; }
  // terreno por alturas con color por pendiente (pasto, roca, arena)
  const gw = w.gw || 72, gd = w.gd || 58, gx = Math.round(gw * 2.5), gz = Math.round(gd * 2.5), pg = new TH.PlaneGeometry(gw, gd, gx, gz); pg.rotateX(-Math.PI / 2); const pa = pg.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, H(w, pa.getX(i), pa.getZ(i)));
  pg.computeVertexNormals(); const nm = pg.attributes.normal, cols = new Float32Array(pa.count * 3), c = new TH.Color(), c2 = new TH.Color();
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), sl = 1 - nm.getY(i), di = bDq(w.island, x, z, -9, .6), nz = Math.sin(x * 1.3) * Math.cos(z * 1.1) * .5 + Math.sin(x * .37 + z * .53) * .5;
    if (di < .6 && y < .05) c.set(y < -.7 ? 0xd8c48a : 0xf2dca0); else c.set(w.grass).offsetHSL(nz * .015, .02, nz * .045);
    if (w.paint) w.paint(c, x, y, z, nz);
    const pond = y < (w.ponds[0] ? w.ponds[0].lvl : 0) + .1 && (w.ponds.some(p => bDq(p.b, x, z, -.5, 9) > -.5) || !!w.rivers && w.rivers.some(r => alcanza(r.pts, x, z, r.w) && lineD(r.pts, x, z)[0] < r.w * .8));
    if (pond && y < (w.ponds[0] ? w.ponds[0].lvl : 0) + .1) c.set(w.bed || 0x6f8f6a);
    if (sl > .25 && y > -.6) { c2.set(w.rock).offsetHSL(0, 0, Math.sin(y * 7) * .06 + nz * .03); c.lerp(c2, sstep(.25, .4, sl)); }
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  pg.setAttribute('color', new TH.Float32BufferAttribute(cols, 3)); const gm = new TH.Mesh(pg, MS(0xffffff, { vertexColors: true, roughness: .95, map: grassTex() })); gm.receiveShadow = true; s.add(gm); S.terrain = gm;
  // rocas a lo largo de los acantilados de cada terraza (se ven como roca de verdad)
  { const CR = Merge(), rc = w.rockC || [0x9a9488, 0x8a857a, 0xa8a294]; w.terr.forEach(t => { const per = 2 * Math.PI * Math.sqrt((t.b.rx * t.b.rx + t.b.rz * t.b.rz) / 2), n = Math.round(per / .95);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + sR(-.02, .02), r = bR(t.b, a), x = t.b.cx + Math.cos(a) * t.b.rx * r, z = t.b.cz + Math.sin(a) * t.b.rz * r;
        if (N.some(nd => Math.hypot(nd.x - x, nd.z - z) < 1.6)) continue; let onPath = false; for (const nd of N) { for (const bi of nd.nx) { const b2 = N[bi]; if (segD(x, z, nd.x, nd.z, b2.x, b2.z)[0] < 1.25) { onPath = true; break; } } if (onPath) break; } if (onPath) continue;
        if ((w.rivers || []).some(rv => lineD(rv.pts, x, z)[0] < rv.w * .9)) continue;
        const base = H(w, x + Math.cos(a) * 1.2, z + Math.sin(a) * 1.2 * t.b.rz / t.b.rx), top = t.h, hh = top - base; if (hh < .5) continue;
        const L = Math.max(2, Math.round(hh / .55)); for (let j = 0; j < L; j++) { const q = (j + .5) / L, out = (1 - q) * .55 + sR(0, .15); CR.add(G.FZ_PULIDO ? 'rk' : 'box', x + Math.cos(a) * out, base + hh * q - .05, z + Math.sin(a) * out, G.FZ_PULIDO ? sR(.9, 1.2) : sR(1.1, 1.5), hh / L * (G.FZ_PULIDO ? 1.15 : 1.08), G.FZ_PULIDO ? sR(1.5, 2.1) : sR(.7, 1.1), shade(rc[j % rc.length], sR(-.04, .04) + (j % 2 ? .03 : -.02)), -a + sR(-.25, .25), sR(-.06, .06), sR(-.06, .06)); } } });
    if (CR.n) s.add(CR.mesh({ flatShading: true, roughness: .95 })); }
  // estanques
  S.waters = w.ponds.map(p => { const b = p.b, rim = []; for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r = bR(b, a); rim.push([b.cx + Math.cos(a) * (b.rx * r + .9), b.cz + Math.sin(a) * (b.rz * r + .9)]); }
    const m = new TH.Mesh(FX.pondGeo(b.cx, b.cz, rim), FX.water(w.wcol || {}, w.mood)); m.position.y = p.lvl; m.renderOrder = 2; s.add(m); return m; });
  // ríos y cascadas
  const ft = fallTex(); (w.rivers || []).forEach(r => { const pts = []; const lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9);
    for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .25)); for (let k = 0; k < n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n); pts.push([x, Math.max(r.min != null ? r.min : lv, rawH(w, x, z, true) - .16), z]); } }
    const last = r.pts[r.pts.length - 1]; pts.push([last[0], Math.max(r.min != null ? r.min : lv, rawH(w, last[0], last[1], true) - .16), last[1]]);
    const tx = waterTex(w.water || '#2f9fd8', .5); tx.repeat.set(1, 1); const rm = ribbon(pts, r.w * .95, MS(0xffffff, { map: tx, transparent: true, opacity: .9, roughness: .06, metalness: .2 })); rm.receiveShadow = true; s.add(rm); st.upd.push((t) => { tx.offset.y = -t * .6; });
    // tramos empinados = cascada con espuma
    let i0 = -1; for (let i = 1; i <= pts.length; i++) { const steep = i < pts.length && (pts[i - 1][1] - pts[i][1]) / (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]) || .01) > .9;
      if (steep && i0 < 0) i0 = i - 1; if (!steep && i0 >= 0) { const seg = pts.slice(Math.max(0, i0 - 1), i + 1).map(p => [p[0], p[1] + .06, p[2]]); const fm = ribbon(seg, r.w * 1.05, new TH.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, side: 2 })); s.add(fm); const tex = fm.material.map; st.upd.push((t) => { tex.offset.y = t * 1.6; });
        const bot = pts[Math.min(pts.length - 1, i)]; foam(st, bot[0], bot[1] + .1, bot[2], r.w); if (FX) FX.mist(st, bot[0], bot[1] + .2, bot[2], r.w); i0 = -1; } } });
  // caminos con material, escaleras y puentes
  const cruce = B.id === 'kinkakuji' && sealBridge(st, S);
  const PM = PATHS[w.path], M = Merge(), pasos = pasarelas(st,S,w), BR = pasos.malla;
  const grava = w.path === 'grava';
  const parque = ['nara','kasuga','zojoji','tobi','adoquin'].includes(w.path);
  let talla;
  if (grava || parque) {
    let activo = true;
    try { activo = localStorage.kFzPul !== '0'; } catch (_) {}
    if (activo) talla = surcos(grava ? 'grava' : 'piedra');
  }
  const SEGS = []; N.forEach((a, ai) => a.nx.forEach(bi => SEGS.push([ai, bi])));
  const nearN = (x, z, r) => N.some(n => Math.hypot(n.x - x, n.z - z) < r), nearE = (x, z, r, ai, bi) => SEGS.some(([p, q]) => !((p === ai && q === bi) || (p === bi && q === ai)) && segD(x, z, N[p].x, N[p].z, N[q].x, N[q].z)[0] < r);
  N.forEach((a, ai) => a.nx.forEach((bi) => { const b = N[bi], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = Math.atan2(ux, uz), ry2 = ry;
    const r0 = 1.0, r1 = L - 1.0; if (r1 <= r0) return; const brk = a.br || b.br, dy = b.y - a.y;
    // El cruce dibuja su propia calzada inferior y el arco. No hay un cruce en X a ras del suelo.
    if (cruce && cruce.some(r => r.a===a && r.b===b || r.a===b && r.b===a)) return;
    if (brk) { pasos.poner(a,b,a.br && b.br && a.br !== b.br ? 'plank' : brk); return; }
    if (Math.abs(dy) > .35) { // escalera
      const n = Math.max(3, Math.ceil(Math.abs(dy) / .26)), lo = Math.min(a.y, b.y), run = (r1 - r0) / n; for (let k = 0; k < n; k++) { const t = (k + .5) / n, d = lerp(r0, r1, t), top = lerp(a.y, b.y, dy > 0 ? (k + 1) / n : k / n), x = a.x + ux * d, z = a.z + uz * d, hh = top - lo + .4;
          M.add('box', x, top - hh / 2 + .02, z, 1.6, hh, run * 1.04, k % 2 ? PM.stair : shade(PM.stair, .04), ry2); M.add('box', x, top + .03, z, 1.62, .06, run * 1.06, PM.stairTop, ry2);
          [-1, 1].forEach(sd => M.add('box', x + Math.cos(ry2) * sd * .9, top - hh / 2 + .12, z - Math.sin(ry2) * sd * .9, .22, hh + .2, run * 1.05, w.wall || 0x7d7a72, ry2)); }
      return; }
    if (talla && grava) {
      sendero(M,a,b,L,ry,dy,(x,z) => !nearN(x,z,1.28) && !nearE(x,z,.9,ai,bi));
      return;
    }
    if (talla && parque) {
      // Franja inferior entre las dos bases. Evita cortes de hierba cuando
      // el último adoquín no alcanza el borde redondo o la vía es oblicua.
      const tono = {nara:0xaa8052,kasuga:0x63534b,zojoji:0x908987,tobi:0xc7bca3,adoquin:0x923c2c}[w.path];
      const pitch = -Math.atan2(dy,L);
      M.add('box',(a.x+b.x)/2,(a.y+b.y)/2-.066,(a.z+b.z)/2,w.path==='adoquin'?1.38:1.68,.11,(L-1.62)/Math.cos(pitch),tono,ry,pitch);
    }
    for (let d = r0; d <= r1; d += PM.step) { const x = a.x + ux * d, z = a.z + uz * d, y = lerp(a.y, b.y, d / L) + .02; if (nearN(x, z, 1.02)) continue; PM.piece(M, x, y, z, ry, d / L);
      // orillas: nunca sobre una casilla ni metidas en otro camino (antes se cruzaban en los cruces y tapaban casillas)
      if (PM.side && sr() < (PM.sideP || .7)) [-1, 1].forEach(sd => { const sx = x + Math.cos(ry) * sd * .95, sz = z - Math.sin(ry) * sd * .95; if (nearN(sx, sz, 1.3) || nearE(sx, sz, .9, ai, bi)) return; PM.side(M, sx, y, sz, ry); }); } }));
  const lv0 = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9); N.forEach(n => { if (!n.br || n.br === 'stones') return; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const hb = n.y - lv0 + .2; BR.add('box', n.x + a * .72, n.y - hb / 2, n.z + b * .72, .2, hb, .2, n.br === 'arch' ? 0xb0201a : 0x5a3a1e); }); });
  if (M.n) {
    const camino = M.mesh(talla ? { talla } : undefined);
    if (talla) {
      // Sombra suave bajo los bordes de las casillas. Se hornea sobre los
      // vértices compartidos una sola vez, sin planos ni luces adicionales.
      const { position, color } = camino.geometry.attributes;
      for (const n of N) {
        const radio = n.k === 'shrine' ? 1.8 : 1.2, alcance = radio + .48;
        for (let i=0; i<position.count; i++) {
          const dx = position.getX(i)-n.x;
          if (Math.abs(dx)>alcance) continue;
          const dz = position.getZ(i)-n.z;
          if (Math.abs(dz)>alcance || Math.abs(position.getY(i)-n.y)>.35) continue;
          const k = .52 + .48*sstep(radio-.1,alcance,Math.sqrt(dx*dx+dz*dz));
          color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k);
        }
      }
    }
    s.add(camino);
  }
  pasos.montar();
  // olas en la orilla
  if (seaFx) return;
  const waves = []; for (let k = 0; k < 3; k++) { const wv = new TH.Mesh(new TH.RingGeometry(.98, 1, 96), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); wv.rotation.x = -Math.PI / 2; wv.position.set(w.island.cx, -.86, w.island.cz); s.add(wv); waves.push(wv); }
  st.upd.push((t) => waves.forEach((wv, k) => { const q = (t * .25 + k / 3) % 1, R = 1.06 + q * .1; wv.scale.set(w.island.rx * R * 1.1, w.island.rz * R * 1.1, 1); wv.material.opacity = .45 * (1 - q); }));
};
// espuma al pie de una cascada
const foam = (st, x, y, z, wd) => { const TH = T(); const arr = []; for (let k = 0; k < 14; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, depthWrite: false, opacity: .8 })); st.s.add(sp); arr.push({ sp, t: Math.random() }); }
  const ring = new TH.Mesh(new TH.RingGeometry(.5, .75, 24), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + .02, z); st.s.add(ring);
  st.upd.push((t, dt) => { arr.forEach(f => { f.t += dt * .9; if (f.t > 1) { f.t = 0; f.ox = (Math.random() - .5) * wd; f.oz = (Math.random() - .5) * .6; } const q = f.t; f.sp.position.set(x + (f.ox || 0) * (1 + q), y + Math.sin(q * Math.PI) * .9, z + (f.oz || 0) + q * .4); const sc = .5 + q * 1.1; f.sp.scale.set(sc, sc, 1); f.sp.material.opacity = .85 * (1 - q); });
    const q = (t * .8) % 1; ring.scale.setScalar(1 + q * 2.2); ring.material.opacity = .6 * (1 - q); }); };
// puentes: tablones con barandal, arco rojo o piedras para saltar
const bridge = (M, a, b, kind, w, tablas) => { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry2 = Math.atan2(ux, uz), lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9);
  if (kind === 'stones') { for (let d = 1.15; d < L - 1.1; d += .78) { const x = a.x + ux * d + sR(-.25, .25), z = a.z + uz * d + sR(-.25, .25), y = lerp(a.y, b.y, d / L) + .08; M.add('cyl6', x, y - .35, z, sR(.8, 1.05), .7, sR(.7, .95), pick([0x9da2a4, 0x8c9194, 0xb0b2ae]), sR(0, 3)); } return; }
  // De labio a labio, sin invadir el centro de las casillas. La pendiente
  // y el largo de cada tabla proceden de sus dos puntos de apoyo reales.
  if (L <= 2) return;
  const rojo = kind === 'arch', laca = rojo ? (w.bridgeCol || 0xd42c24) : 0x805038;
  const viga = rojo ? 0x732030 : 0x442d30, filo = rojo ? 0xff7947 : 0xd5955c;
  const inicio = .94, largo = L - 2*inicio, arco = Math.min(rojo ? .34 : .16, largo*.076);
  const n = Math.max(2,Math.round(largo/.31)), paso = largo/n;
  const alturas = [];
  const pieza = (tipo,d,y,lado,ancho,alto,fondo,color,pitch=0) =>
    M.add(tipo,a.x+ux*d+uz*lado,y,a.z+uz*d-ux*lado,ancho,alto,fondo,color,ry2,pitch);
  for (let k=0; k<=n; k++) {
    const d = inicio + k*paso;
    alturas.push(lerp(a.y,b.y,d/L)+.265+Math.sin(k*Math.PI/n)*arco);
  }
  for (let k=0; k<n; k++) {
    const d = inicio+(k+.5)*paso, y = (alturas[k]+alturas[k+1])/2;
    const dy = alturas[k]-alturas[k+1], pitch = Math.atan2(dy,paso), len = Math.hypot(dy,paso);
    tablas.add(M.n);
    pieza('box',d-.055*Math.sin(pitch),y-.055*Math.cos(pitch),0,1.64,.11,len*1.005,k%2 ? 0xffd596 : 0xfabe7c,pitch);
    for (const lado of [-.84,.84]) {
      pieza('box',d,y-.11,lado,.15,.22,len*1.04,viga,pitch);
      pieza('box',d,y-.055,lado,.162,.031,len*1.04,0xffbb4a,pitch);
    }
  }
  const postes = Math.max(1,Math.round(largo/1.05));
  let prev;
  for (let k=0; k<=postes; k++) {
    const j = Math.round(k*n/postes), d = inicio+j*paso, y = alturas[j];
    pieza('box',d,y-.22,0,1.94,.13,.16,viga);
    for (const lado of [-.84,.84]) {
      const h = Math.max(.22,y-lv+.25);
      pieza('cyl',d,y-h/2,lado,.18,h,.18,viga);
      pieza('box',d,y+.28,lado,.14,.62,.14,laca);
      pieza('box',d,y+.05,lado,.175,.1,.175,viga);
      pieza('box',d,y+.112,lado,.17,.025,.17,0xe29d3f);
      pieza('cyl',d,y+.6,lado,.216,.063,.216,0x263044);
      pieza('cyl',d,y+.643,lado,.185,.032,.185,0xffbd3f);
      pieza('rk',d,y+.717,lado,.164,.136,.164,0xffce59);
      if (rojo) pieza('cone',d,y+.805,lado,.071,.104,.071,0xffdd85);
      if (!prev) continue;
      const md = (d+prev.d)/2, my = (y+prev.y)/2;
      const len = Math.hypot(d-prev.d,y-prev.y), pitch = Math.atan2(prev.y-y,d-prev.d);
      pieza('box',md,my+.49,lado,.113,.09,len,laca,pitch);
      pieza('box',md,my+.545,lado,.118,.024,len,filo,pitch);
      pieza('box',md,my+.245,lado,.075,.061,len,laca,pitch);
    }
    prev={d,y};
  }
  return {a,b,L,inicio,paso,alturas};
};

// Una malla de cedro por tablero. Las alturas que usa el paseo son las de
// las tablas ya dibujadas, incluso si se llega desde el sentido contrario.
const pasarelas = (st,S,w) => {
  const malla = Merge(), tablas = new Set(), tramos = [];
  return {
    malla,
    poner(a,b,tipo) {
      const p = bridge(malla,a,b,tipo,w,tablas);
      if (p) tramos.push(p);
    },
    montar() {
      if (!malla.n) return;
      const talla = tramos.length && maderaPuente();
      const mesh = malla.mesh(talla ? {talla,tablas,roughness:.56} : {});
      st.s.add(mesh);
      if (!tramos.length) return;
      mesh.userData.occlusionLocal = true;
      verPaso([mesh],S);
      const movil = S.bridge;
      S.bridge = {
        turn: movil?.turn || (() => {}),
        place(from,to,k,pos,lift) {
          if (k<=0 || k>=1) return;
          const fin = S.nodes[to];
          for (const p of tramos) {
            const {a,b,L,inicio,paso,alturas} = p;
            if (fin!==a && fin!==b) continue;
            const origen = fin===b ? a : b;
            if (Math.hypot(from.x-origen.x,from.z-origen.z)>1.5) continue;
            const q = fin===b ? k : 1-k, borde = Math.min(k,1-k)*L;
            const peso = sstep(0,inicio,borde);
            pos.x = lerp(pos.x,lerp(a.x,b.x,q),peso);
            pos.z = lerp(pos.z,lerp(a.z,b.z,q),peso);
            const u = Math.max(0,Math.min(alturas.length-1,(q*L-inicio)/paso));
            const j = Math.min(alturas.length-2,Math.floor(u));
            const tabla = lerp(alturas[j],alturas[j+1],u-j);
            // Conservar la altura extra de la nube o del salto sobre el perfil.
            const base = lerp(a.y,b.y,q)+.3;
            pos.y += (tabla-base)*sstep(.72,1.12,borde);
            return;
          }
          movil?.place(from,to,k,pos,lift);
        }
      };
    }
  };
};

// ---------- decoración ----------
const P = () => G.FZ_PARTS;
const clear = (w, N, x, z, rn = 2.1, re = 1.5) => { const n2 = rn * rn * 1.000001, e2 = re * re * 1.000001; for (let i = 0; i < N.length; i++) { const n = N[i], ex = n.x - x, ez = n.z - z; if (ex * ex + ez * ez < n2 && Math.hypot(ex, ez) < rn) return false; }
  for (let i = 0; i < N.length; i++) { const n = N[i], nx = n.nx, ax = n.x, az = n.z, px = x - ax, pz = z - az; for (let k = 0; k < nx.length; k++) { const b = N[nx[k]], dx = b.x - ax, dz = b.z - az, L = dx * dx + dz * dz || 1; let t = (px * dx + pz * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ez = pz - dz * t; if (ex * ex + ez * ez < e2 && Math.hypot(ex, ez) < re) return false; } }
  const h = H(w, x, z), lv = w.ponds.reduce((m, p) => Math.max(m, p.lvl), -.9); if (h < Math.min(lv + .12, -.18)) return false; if (Math.abs(H(w, x + .6, z) - H(w, x - .6, z)) + Math.abs(H(w, x, z + .6) - H(w, x, z - .6)) > .35) return false;
  if ((w.rivers || []).some(r => lineD(r.pts, x, z)[0] < r.w + .4)) return false; return true; };
const scatter = (st, S, w, make, n, area, opt = {}) => { let k = 0, tries = 0; while (k < n && tries++ < n * 40) { const x = sR(area[0], area[1]), z = sR(area[2], area[3]); if (!clear(w, S.nodes, x, z, opt.rn, opt.re)) continue; if (opt.test && !opt.test(x, z)) continue; if (S.templeObj && Math.hypot(x - S.templeObj.position.x, z - S.templeObj.position.z) < (opt.tr || 5)) continue;
  const o = make(x, z); if (!o) continue; if (o.isObject3D) { o.position.set(x, H(w, x, z) - .02, z); o.rotation.y = sR(0, 6.28); st.s.add(o); if (opt.occ !== false) occl(st, S, o); } k++; } };
// los árboles que tapan la cámara se esconden solos
const occl = (st, S, o) => { if (!S.occ) { S.occ = []; const TH = T(), v = new TH.Vector3(); st.upd.push(() => { const c = st.cam.position, a = st.camAt, ab = v.copy(a).sub(c), L2 = ab.lengthSq() || 1;
    S.occ.forEach(q0 => { const q = q0.position, k = Math.max(0, Math.min(1, ((q.x - c.x) * ab.x + (q.y + 2 - c.y) * ab.y + (q.z - c.z) * ab.z) / L2)); const px = c.x + ab.x * k - q.x, py = c.y + ab.y * k - q.y - 2, pz = c.z + ab.z * k - q.z; q0.visible = !(k < .92 && px * px + py * py + pz * pz < 7) && c.distanceTo(q) > 4; }); }); }
  S.occ.push(o); };
const shadowAll = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const one = (fn, wind = .045) => { const M = G.FZ_FX2?.follaje?.() || Merge(); fn(M); const m = M.mesh({ ao: true, mat: G.FZ_FX ? G.FZ_FX.vmat('tree', { flatShading: !G.FZ_FX2?.bosque, roughness: .85 }, wind) : null }); const g = new (T().Group)(); g.add(m); return g; };
// Corteza del kuromatsu y del arce. Nervaduras desde las raíces hasta la
// última bifurcación, con la madera más fría donde se separan las ramas.
const troncos = {};
const tronco = especie => {
  if(troncos[especie]) return troncos[especie];
  const anillos = especie==='niwaki'
    ? [[.03,-.08,.04,.302],[.01,.26,0,.17],[-.16,.83,.08,.134],[.13,1.26,.03,.118],[-.064,1.76,-.07,.088],[.035,2.38,0,.045]]
    : especie==='cedro'
    ? [[0,-.08,0,.286],[0,.24,0,.154],[.05,.86,0,.127],[0,2.42,.02,.042]]
    : [[.02,-.08,0,.34],[-.04,.23,.01,.198],[.11,.74,0,.147],[-.105,1.32,-.01,.099],[-.13,1.94,.06,.044]];
  return troncos[especie]=pintar(tri=>{
    const tintes=[0x884131,0x552d2c,0xa25437,0x5b302c,0x7d4035,0xbf7043,0x77412e,0x4c2631];
    // Redondear el cambio de dirección manteniendo raíces y último nudo.
    const curva=[anillos[0]];
    for(let i=1;i<anillos.length-1;i++) {
      for(const lado of [-1,1]) curva.push(anillos[i].map((v,j)=>.84*v+.16*anillos[i+lado][j]));
    }
    curva.push(anillos[anillos.length-1]);
    const aro=curva.map(([x,y,z,r],i)=>tintes.map((c,k)=>{
      const a=k*Math.PI/4+.21*Math.sin(i+k*.22);
      const d=(i===0 && k%2 ? 1.25:1)*r;
      return [x+Math.cos(a)*d,y,z+Math.sin(a)*d,i===0 ? 0x392435 : c];
    }));
    for(let i=1;i<aro.length;i++) {
      const a=aro[i-1], b=aro[i];
      for(let j=0;j<a.length;j++) {
        const k=(j+1)%a.length;
        tri(a[j],b[j],b[k]); tri(a[j],b[k],a[k]);
      }
    }
  });
};
// Las ramas se abren en Y, su arranque se hunde en el tronco y el
// último tramo termina dentro de la copa, incluso con viento.
const horquilla = (M,s,inicio,punta,r,giro)=>{
  const [x,y,z]=punta;
  const punto=([u,h,v])=>[u*s,h*s,v*s];
  const codo=[x*.67+inicio[0]*.33+z*.13,y*.61+inicio[1]*.39-.073,z*.67+inicio[2]*.33-x*.13];
  M.seg(punto(inicio),punto(codo),r*s,0,0x80462f,'cyl6');
  M.seg(punto(codo),punto(punta),r*.69*s,0,0x9a5333,'cyl6');
  M.seg(punto(codo),punto([x+.196*Math.sin(giro),y+.061,z+.196*Math.cos(giro)]),r*.44*s,0,0x733e27,'cyl6');
};
// Momiji. Un racimo cerrado con tres hojas plegadas en su contorno.
// Una plantilla por color de las paletas del tablero. addG lee los atributos
// en CPU, solo la malla combinada se envía a la GPU.
const racimos = new Map();
const racimo = base => {
  if (racimos.has(base)) return racimos.get(base);
  const TH = T(), P = [], C = [], tono = base % 17;
  const color = new TH.Color(base), sol = new TH.Color(0xffd560);
  const pal = [color.clone().multiplyScalar(.79), color, color.clone().lerp(sol, .11), color.clone().lerp(sol, .54)];
  const vert = (x, y, z, c) => [x, y, z, pal[c].r, pal[c].g, pal[c].b];
  const tri = (a, b, c) => {
    for (const v of [a, b, c]) { P.push(v[0], v[1], v[2]); C.push(v[3], v[4], v[5]); }
  };
  const n = 9, pie = vert(0, -.66, 0, 0), cima = vert(.14, .76, -.1, 2);
  const bandas = [[.55, -.54], [.91, -.29], [1, .12], [.74, .48]].map(([r, h], k) =>
    Array.from({ length: n }, (_, j) => {
      const a = j * Math.PI * 2 / n, l = Math.cos(3 * a + tono) + .55 * Math.sin(5 * a + 1);
      const d = r + .075 * l;
      return vert(d * Math.cos(a), h + l * .067, d * Math.sin(a), Math.max(0, k - 1));
    }));
  const [baja, , media, alta] = bandas;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(pie, baja[i], baja[j]); tri(cima, alta[j], alta[i]);
    for (let k = 0; k < bandas.length - 1; k++) {
      const a = bandas[k], b = bandas[k + 1];
      tri(a[i], b[i], b[j]); tri(a[i], b[j], a[j]);
    }
  }
  // Abanicos de cinco puntas, con la nervadura sobre la franja media.
  const borde = [[0,-.56],[.83,-.32],[.43,-.06],[.94,.51],[.31,.32],[0,1],[-.31,.32],[-.94,.51],[-.43,-.06],[-.83,-.32]];
  for (const i of [0, 3, 6]) {
    const a = i * Math.PI * 2 / n, x = Math.cos(a), z = Math.sin(a);
    const p = media[i], t = .92 * Math.sin(i + tono), c = Math.cos(t), s = Math.sin(t);
    const hoja = (u, v, luz) => {
      const du = .27 * (u * c - v * s), dv = .27 * (u * s + v * c);
      const d = .045 - dv * .45 - .06 * Math.abs(u);
      return vert(p[0] + x * d + z * du, p[1] + .013 + dv, p[2] + z * d - x * du, luz);
    };
    const centro = hoja(0, 0, 1), filo = borde.map(([u, v], j) => hoja(u, v, j % 2 ? 3 : 2));
    for (let j = 0; j < filo.length; j++) tri(centro, filo[j], filo[(j + 1) % filo.length]);
  }
  const g = { attributes: { position: new TH.Float32BufferAttribute(P, 3), color: new TH.Float32BufferAttribute(C, 3) } };
  racimos.set(base, g);
  return g;
};
const maple = (s = 1, cols) => one(M => {
  // Respaldo para kFzFronda=0 y para la carga sin fiesta-fx2.js.
  if (!M.addG) {
    const pal = cols || [0xe0401f, 0xf07a1e, 0xd42a1a, 0xf5a623];
    M.add('cyl', 0, .7 * s, 0, .32 * s, 1.4 * s, .32 * s, 0x5e3a22);
    for (let k = 0; k < 6; k++) {
      const r = sR(1.1, 1.6) * s;
      M.add('ico1', sR(-.6, .6) * s, (1.5 + sR(0, .8)) * s, sR(-.6, .6) * s, r, r * .75, r, pick(pal), sR(0, 6));
    }
    return;
  }
  // Cinco ramas bajas, tres racimos intermedios y una cima.
  const giro = sR(0, 6.28), oro = sr() < .3, nudo = [.11 * s, .74 * s, 0];
  const gama = cols || (oro ? [0xee5215, 0xff8324, 0xffb937] : [0xd50f27, 0xef2416, 0xff6616]);
  const bosque=G.FZ_FX2.bosque;
  if(bosque) M.addG(tronco('arce'),0,0,0,0,null,s);
  else {
    M.seg([0, -.08 * s, 0], nudo, .204 * s, 0, 0x88503a);
    M.seg(nudo, [-.13 * s, 1.94 * s, .06 * s], .11 * s, 0, 0x80402e, 'cyl6');
  }
  const copa=(tono,x,h,z,a,r)=>{
    if(bosque) M.add('momiji',x,h,z,r*1.97,r*1.4,r*1.75,tono,a,.085*Math.sin(a),.106*Math.cos(a));
    else M.addG(racimo(tono),x,h,z,a,null,r);
  };
  // Las mismas 36 muestras del generador del tablero (2 + 8×4 + 2).
  for (let i = 0; i < 8; i++) {
    const bajo = i < 5, a = giro + i * 2 * Math.PI / (bajo ? 5 : 3) + sR(-.12, .12);
    const d = (bajo ? .71 : .45) * s, x = d * Math.cos(a), z = d * Math.sin(a);
    const h = ((bajo ? 1.55 : 1.99) + sR(-.18, .18)) * s, r = sR(.54, .65) * s;
    const tono = cols ? pick(cols) : gama[(bajo ? 0 : 1) + (sr() < .31 ? 1 : 0)];
    if (bosque) {
      if(bajo) horquilla(M,s,[.11,.74,0],[x/s,h/s,z/s],.079,a);
      else M.seg([-.105*s,1.32*s,-.01*s],[x,h,z],.052*s,0,0x7a442f,'cyl6');
    } else if (bajo) M.seg(nudo, [x, h, z], .085 * s, 0, 0x874732);
    copa(tono,x,h,z,-a+h*3,r);
  }
  copa(gama[2] ?? gama[0], -.12 * s, sR(2.22, 2.38)*s, .06 * s, giro, sR(.59, .68)*s);
});
const pine2 = (s = 1) => one(M => {
  if(!G.FZ_FX2?.bosque || !M.addG) {
    M.add('cyl',0,.5*s,0,.3*s,s,.3*s,0x6b4423);
    for(let k=0;k<3;k++) M.add('cone',0,(1.3+k*.6)*s,0,(2.2-k*.56)*s,1.3*s,(2.2-k*.56)*s,shade(0x2f7d4a,k*.03),sR(0,6));
    return;
  }
  // Tres muestras como antes. El crecimiento en espiral rompe el cono
  // y deja huecos irregulares de sombra entre pisos de ramas.
  const a=sR(0,6), b=sR(0,6), c=sR(0,6);
  M.addG(tronco('cedro'),0,0,0,a,null,s);
  const niebla=[0x104e43,0x146345,0x20794e,0x378b51,0x5c9c43];
  for(let k=0;k<5;k++) {
    const t=a+2.4*k+.23*Math.cos(k+b), r=s*(2.08-.346*k);
    M.add('cone',Math.cos(t)*s*.08,s*(1.025+.388*k),Math.sin(t)*s*.08,
      r,s*(.83+k*.053),r*.88,niebla[k],t,.083*Math.sin(c+k),.08*Math.sin(t));
  }
});
const niwaki = (s = 1) => one(M => {
  const bosque=G.FZ_FX2?.bosque && M.addG;
  if(bosque) M.addG(tronco('niwaki'),0,0,0,0,null,s);
  else M.add('cyl',0,1.1*s,0,.28*s,2.2*s,.28*s,0x5a3d26,0,0,.12);
  const copas=[[0,2.4,0,.9],[.8,1.7,.2,.65],[-.7,1.3,-.2,.6],[.3,1,.7,.5]];
  const nudos=[null,[.13,1.26,.03],[-.16,.83,.08],[-.16,.83,.08]];
  copas.forEach(([x,y,z,r],i)=>{
    const tono=sR(-.03,.03);
    if(!bosque) {
      M.add('sph',x*s,y*s,z*s,r*2*s,r*.9*s,r*2*s,shade(0x2f7a3e,tono));
      if(x) M.add('cyl',x/2*s,(y-.05)*s,z/2*s,.1*s,Math.hypot(x,z)*s,.1*s,0x5a3d26,-Math.atan2(z,x),0,Math.PI/2);
      return;
    }
    const a=2.4*i+tono*9;
    if(i) horquilla(M,s,nudos[i],[x,y,z],.086,a);
    M.add('sph',x*s,y*s,z*s,r*2*s,r*.875*s,r*1.65*s,shade(0x146745,tono),a,.094*Math.cos(a));
    M.add('sph',(x-.14*r)*s,(y+.162*r)*s,(z-.122*r)*s,r*1.63*s,r*.69*s,r*1.43*s,shade(0x509334,tono),a+1);
  });
});
// Haz de ocho hojas lanceoladas. El reverso sigue visible desde el camino.
let bambu;
const penacho = () => {
  if(bambu) return bambu;
  const T3=T(), p=[], fuerza=[];
  const vert = ([x,y,z,f])=>{p.push(x,y,z); fuerza.push(f);};
  const tri = (a,b,c)=>{for(const v of [a,b,c,c,b,a]) vert(v);};
  for(let i=0;i<8;i++){
    const a=2.4*i, c=Math.cos(a), s=Math.sin(a);
    const hoja=(t,w,y,f)=>[t*c-w*s,y,t*s+w*c,f];
    const base=hoja(0,0,0,1), l=hoja(.282,.076,.13,1.42), r=hoja(.282,-.065,.134,1.42);
    const fin=hoja(.51+.107*Math.sin(i),.03,.026+.171*Math.cos(i),2);
    tri(base,l,r); tri(r,l,fin);
  }
  bambu=new T3.BufferGeometry();
  bambu.setAttribute('position',new T3.Float32BufferAttribute(p,3));
  bambu.setAttribute('brote',new T3.Float32BufferAttribute(fuerza,1));
  bambu.computeVertexNormals();
  return bambu;
};
const bamboo = (n = 7) => one(M => {
  for(let k=0;k<n;k++) {
    const h=sR(4,6.5), x=sR(-1,1), z=sR(-1,1), a=sR(0,6);
    M.add('cyl6',x,h/2,z,.15,h,.15,0x7fb046);
    if(!G.FZ_FX2?.bosque || !M.addG) {
      M.add('ico',x,h,z,1.2,.6,1.2,0x9ccf5a,a);
      continue;
    }
    for(let i=0;i<3;i++) {
      const y=h-.09-h*.187*i;
      M.add('cyl6',x,y,z,.174,.059,.174,0xbaca63);
      M.addG(penacho(),x,y,z,a+i*2.39,[0x97ce45,0x53a23b,0x4e933e][i],1.2-i*.16);
    }
  }
});
const rocks = (M, x, y, z, s = 1, col = 0x8a8f8c) => { for (let k = 0; k < 3; k++) M.add('ico', x + sR(-.5, .5) * s, y + .15 * s, z + sR(-.5, .5) * s, sR(.5, 1) * s, sR(.4, .8) * s, sR(.5, 1) * s, shade(col, sR(-.06, .06)), sR(0, 6)); };
const bush = (M, x, y, z, s = 1, col = 0x3f9a3a, flw) => {
  for (let k=0;k<3;k++) {
    // Mismas muestras que las siluetas antiguas para que los árboles,
    // visitantes y adornos de cada semilla permanezcan en su sitio.
    const u=x+sR(-.4,.4)*s, v=z+sR(-.4,.4)*s;
    const w=sR(.6,.9)*s, h=sR(.5,.7)*s, d=sR(.6,.9)*s, base=shade(col,sR(-.05,.05)), a=sR(0,6);
    const f=flw && geo('flor:'+flw), b=flw && sR(0,6);
    // El constructor urbano de Shibuya solo recibe formas libres por
    // addG. Respetar sus dos piezas por maceta y su muestreo de color.
    if (M.addG) {
      M.addG(geo('azalea'),u,y+.3*s,v,a,null,h);
      if (f) M.addG(f,u,y+.3*s+.41*h,v,b,null,.44*s);
      continue;
    }
    M.add(geo('azalea'),u,y+.3*s,v,w,h,d,base,a);
    if (f) {
      M.add(f,u,y+.3*s+.41*h,v,.44*s,.4*s,.44*s,null,b,.42);
      M.add(f,u+.21*s*Math.cos(b),y+.49*s,v-.21*s*Math.sin(b),.31*s,.32*s,.31*s,null,b+1.57,.82);
    }
  }
};
const tufts = (M, x, y, z, col, nodes) => {
  // scatter comprueba el centro. El desplazamiento de las cuatro hojas
  // también debe caber entre la raíz y el canto del sendero.
  let libre = .65;
  for (const a of nodes || []) {
    libre = Math.min(libre, Math.hypot(x-a.x,z-a.z)-1.22);
    for (const i of a.nx) {
      const b = nodes[i];
      libre = Math.min(libre, segD(x,z,a.x,a.z,b.x,b.z)[0]-.99);
    }
  }
  for (let k = 0; k < 4; k++) {
    // Las mismas seis muestras por hoja mantienen en su sitio los árboles
    // y faroles que se plantan con la misma semilla a continuación.
    const u = sR(-.3,.3), v = sR(-.3,.3), h = sR(.3,.5);
    const tono = shade(col, sR(-.05,.08)), giro = sR(-.3,.3), curva = sR(-.3,.3);
    if (libre <= .025) continue;
    const radio = .14 + .06*curva;
    const f = Math.min(1, libre/(Math.hypot(u,v)+radio));
    M.add('hoja', x+u*f, y-.035, z+v*f, radio*f, h*(.38+.62*f), radio*f, tono, 2.4*k+giro);
  }
};
// Dos crestas y siete gotas en una malla reutilizable por estanque.
// El salto y el centro de las ondas usan el mismo instante de amerizaje.
const estelaKoi = st => {
  const TH = T(), pos = [], paso = [], indices = [];
  for (let aro = 0; aro < 2; aro++) {
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI * i / 24, k = pos.length / 3;
      for (const lado of [-1, 1]) {
        pos.push(Math.cos(a), lado, Math.sin(a));
        paso.push(aro);
      }
      if (i) indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  // Gotas facetadas. Cada una cae con una velocidad y alcance propios.
  for (let i = 0; i < 7; i++) {
    const k = pos.length / 3;
    pos.push(0,1.55,0, 1,0,0, 0,0,1, -1,0,0, 0,0,-1, 0,-1,0);
    for (let j = 0; j < 6; j++) paso.push(2 + i);
    for (let j = 1; j <= 4; j++) {
      const a = k+j, b = k+j%4+1;
      indices.push(k,a,b,k+5,b,a);
    }
  }
  const g = new TH.BufferGeometry();
  g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  g.setAttribute('paso', new TH.Float32BufferAttribute(paso, 1));
  g.setIndex(indices);
  const edad = {value:0};
  const m = new TH.ShaderMaterial({
    transparent:true, depthWrite:false, side:TH.DoubleSide, uniforms:{edad},
    vertexShader:`
      attribute float paso;
      uniform float edad;
      varying float brillo;
      varying float borde;
      void main() {
        vec3 p;
        if (paso < 2.) {
          float t = clamp((edad - .16 * paso) / 1.18, 0., 1.);
          float r = .1 + t * (1.65 - .28 * t) + .024 * position.y;
          p = vec3(position.x * r, .018, position.z * r);
          borde = position.y;
          brillo = (1. - t*t) * smoothstep(0., .09, t) * (.75 - .22 * paso)
                 * (.83 + .17 * sin(position.z * 12. + position.x * 5.));
        } else {
          float phi = (paso - 2.) * .897598;
          float k = fract(paso * .618);
          float t = clamp(edad / (.39 + k * .24), 0., 1.);
          float h = 4. * t * (1. - t);
          p = vec3(cos(phi), 0., sin(phi)) * (.13 + t * (.96 - .38 * k));
          p.y = (.19 + k * .33) * h;
          p += position * (.035 + .025 * k) * h;
          brillo = h;
          borde = 0.;
        }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }`,
    fragmentShader:`
      varying float brillo;
      varying float borde;
      void main() {
        float a = brillo * (1. - smoothstep(.2,1.,abs(borde)));
        gl_FragColor = vec4(.55 + .45 * brillo, .96, 1., a);
      }`
  });
  const ondas = new TH.Mesh(g,m);
  ondas.visible = false;
  ondas.renderOrder = 3;
  st.s.add(ondas);
  return ondas;
};
// Nishikigoi. Una sola malla para el cuerpo, los ojos y las aletas.
// La cola bífida tiene su origen en el pedúnculo, incluido al saltar.
const pintarKoi = (tono, cola) => pintar(tri => {
  const tinta=0x301f38, oro=0xffc448, marfil=0xffefd9;
  const rojo=tono===0xffc21a ? 0xed6517 : 0xe43923;
  const seda=tono===0xffffff ? marfil : tono;
  const lamina=(a,b,c)=>{tri(a,b,c);tri(c,b,a);};
  if(cola) {
    for(const signo of [-1,1]) {
      const base=[0,0,.03,rojo], nervio=[.055*signo,.016,-.16,oro];
      const ala=[.077*signo,0,-.076,rojo], punta=[.16*signo,-.012,-.3,marfil];
      const media=[.061*signo,-.015,-.254,0xff963c], corte=[0,0,-.183,rojo];
      lamina(base,ala,nervio); lamina(ala,punta,nervio);
      lamina(nervio,punta,media); lamina(nervio,media,corte); lamina(base,nervio,corte);
    }
    return;
  }
  // Anillos de sección oval. Las marcas de color envuelven el lomo.
  const cuerpo=[[-.31,0,0],[-.26,.04,.043],[-.16,.085,.079],[-.05,.125,.11],
    [.075,.143,.126],[.18,.134,.112],[.26,.1,.091],[.325,.057,.048],[.343,0,0]];
  const banda=(j,k)=>{
    const a=k*Math.PI/6, [z,w,h]=cuerpo[j], x=Math.cos(a), y=Math.sin(a);
    const claro=tono===0xffffff;
    const mancha=(j===6 || j===5 && x>.2 || j===3 && x<.3 || j===2 && x<-.35) && y>-.08;
    const c=y<-.5 ? marfil : mancha ? (claro ? rojo : marfil) : seda;
    return [w*x,h*y,z,c];
  };
  for(let j=0;j<cuerpo.length-1;j++) for(let k=0;k<12;k++) {
    const a=banda(j,k), b=banda(j,k+1), c=banda(j+1,k), d=banda(j+1,k+1);
    if(j) tri(a,b,c);
    if(j+2<cuerpo.length) tri(b,d,c);
  }
  for(const s of [-1,1]) {
    const base=[s*.105,0,.133,rojo], hombro=[s*.237,-.041,.082,oro];
    const punta=[s*.242,-.058,-.044,marfil], vena=[s*.132,-.021,-.012,rojo];
    lamina(base,hombro,punta); lamina(base,punta,vena);
    // Ojos en relieve con iris oscuro, filete dorado y un punto de luz.
    const ojo=(k,r,d,c)=>{
      const a=k*Math.PI*.25, x=Math.cos(a)*r;
      return [s*(.113+d-x*.42),.037+Math.sin(a)*r,.225+x+d*.42,c];
    };
    const pupila=ojo(0,0,.015,tinta);
    for(let i=0;i<8;i++) {
      const a=ojo(i,.036,0,oro), b=ojo(i+1,.036,0,oro);
      const c=ojo(i,.026,.008,tinta), d=ojo(i+1,.026,.008,tinta);
      if(s>0) {tri(a,c,b);tri(c,d,b);tri(c,pupila,d);}
      else {tri(a,b,c);tri(c,b,d);tri(c,d,pupila);}
    }
    const brillo=ojo(1,.013,.018,0xffffff);
    lamina([brillo[0],brillo[1]-.009,brillo[2]-.01,0xffffff],
      [brillo[0],brillo[1]+.01,brillo[2],0xffffff],
      [brillo[0],brillo[1]-.007,brillo[2]+.01,0xffffff]);
    const boca=[0,-.014,.343,0xff8c48];
    lamina(boca,[.031*s,-.013,.331,rojo],[.058*s,-.04,.367,oro]);
  }
  lamina([0,.086,.153,rojo],[0,.184,-.037,oro],[0,.124,-.173,marfil]);
  lamina([0,.086,.153,rojo],[0,.124,-.173,marfil],[0,.05,-.194,rojo]);
});
const koi = (st, cx, cz, r, agua, n = 5) => {
  const TH = T();
  const ondas = localStorage.kFzAgua !== '0' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? estelaKoi(st) : null;
  const cuerpos = new Map(), cola = pintarKoi(0,true);
  const escamas = MS(0xffffff, { vertexColors:true, roughness:.49 });
  for (let k = 0; k < n; k++) {
    const f = new TH.Group(), col = pick([0xff7a1a, 0xffffff, 0xff4d2a, 0xffc21a]);
    if(!cuerpos.has(col)) cuerpos.set(col,pintarKoi(col,false));
    const tl = new TH.Mesh(cola,escamas);
    tl.position.z = -.27;
    f.add(new TH.Mesh(cuerpos.get(col),escamas),tl);
    // Inclinar sobre el rumbo local y girar la cola desde su unión con el cuerpo.
    f.rotation.order = tl.rotation.order = 'YXZ';
    st.s.add(f); const ph = sR(0, 6.28), rr = r * sR(.5, 1), sp = sR(.2, .4) * (k % 2 ? 1 : -1);
    st.upd.push(t => {
      const a = ph + t * sp, y = typeof agua === 'number' ? agua : agua.position.y;
      let salto = 0;
      if (ondas) {
        const turno = Math.floor(t / 4.8);
        if (turno % n === k) {
          const impacto = turno * 4.8 + .95;
          const edad = t - impacto;
          const fase = Math.min(1, Math.max(0, 1 + edad / .68));
          salto = Math.sin(fase * Math.PI);
          f.rotation.x = -.46 * Math.sin(fase * Math.PI * 2);
          const aterriza = !ondas.visible && edad >= 0 && edad < .12;
          ondas.visible = edad >= 0 && edad < 1.34;
          if (ondas.visible) {
            const ang = ph + impacto * sp;
            ondas.position.set(cx + Math.cos(ang) * rr, y + .025, cz + Math.sin(ang) * rr * .7);
            ondas.material.uniforms.edad.value = edad;
            if (aterriza) G.FZ_OIDO?.salto?.(st, ondas.position);
          }
        } else f.rotation.x = 0;
      }
      f.position.set(cx + Math.cos(a) * rr, y - .12 + salto * .49, cz + Math.sin(a) * rr * .7);
      f.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp * .7) + Math.sin(t * 6 + k) * .2;
      const giro = Math.sin(t * 8 + k) * .4;
      tl.rotation.y = giro;
    });
  }
};
const lilies = (M, cx, cz, r, y, n = 10) => {
  const hojas=[];
  for(let k=0;k<n;k++) {
    const a=sR(0,6.28), d=sR(.4,1)*r;
    const x=cx+Math.cos(a)*d, z=cz+Math.sin(a)*d*.7;
    const w=sR(.5,.8), l=sR(.5,.8), giro=sr()*Math.PI*2;
    // Separar las láminas vecinas antes de fundirlas en el estanque.
    // Una hoja ocupa 5,5 mm de alto. La flor sube con su propia hoja.
    const radio=Math.max(w,l)*.5;
    let nivel=0;
    while(hojas.some(h=>h.nivel===nivel && Math.hypot(x-h.x,z-h.z)<radio+h.radio)) nivel++;
    hojas.push({x,z,radio,nivel});
    const base=y+nivel*.008;
    M.add(geo('nenufar'),x,base,z,w,1,l,null,giro);
    if(sr()<.3) M.add(geo('loto'),x,base+.025,z,.41,.38,.41,null,a);
  }
};
const placeTemple = (S, w, x, z, ry, y) => { S.groundAt = (gx, gz) => H(w, gx, gz); const tg = S.templeObj; tg.position.set(x, y != null ? y : H(w, x, z), z); tg.rotation.y = ry; const sh = S.nodes[S.shrineAt]; const m = S.monk; const dx = x - sh.x, dz = z - sh.z, L = Math.hypot(dx, dz) || 1;
  m.position.set(sh.x + dx / L * 1.6, sh.y, sh.z + dz / L * 1.6); m.rotation.y = Math.atan2(-dx, -dz); };

// ---------- eventos del tablero (casilla ⭐) ----------
const nodeNear = (S, x, z, filt) => { let b = -1, bd = 1e9; S.nodes.forEach((n, i) => { if (filt && !filt(n, i)) return; const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = i; } }); return b; };
// Grabados del viaje. Un lienzo por salto y un único lote de partículas.
const travelArt = (st, kind) => {
  const TH = T(), fish = kind === 'koi', wind = kind === 'wind';
  const paper = document.createElement('canvas'); paper.width = 384; paper.height = 192;
  const g = paper.getContext('2d');
  if (!g) return null;
  const draw = (path, paint, edge = '#fff7cd', w = 4) => {
    const p = new Path2D(path);
    g.lineJoin = 'round'; g.fillStyle = paint; g.fill(p);
    if (w) { g.lineWidth = w; g.strokeStyle = edge; g.stroke(p); }
  };
  if (fish) {
    draw('M107 93 Q42 25 5 33 Q46 54 46 88 Q44 118 8 145 Q76 138 107 93 M123 70 Q153 13 232 23 L264 61', '#ef6522');
    const gold = g.createLinearGradient(0,43,0,145);
    for (const [k,c] of [[0,'#fff293'],[.34,'#ffb925'],[.7,'#f27915'],[1,'#fff6b4']]) gold.addColorStop(k,c);
    draw('M78 92 C164 67 177 16 316 57 Q363 69 371 94 Q340 153 235 145 Q168 139 78 92Z',gold);
    draw('M239 52 Q209 88 156 86 Q184 52 239 52 M339 73 Q309 63 295 75 L271 49 Q310 50 339 73','#e94723','',0);
    draw('M266 103 Q225 131 187 116 Q177 147 161 167 Q248 172 266 103','#ffc036');
    draw('M292 77 Q259 107 300 128 M340 116 Q361 166 376 138','transparent');
    for (let x=124; x<246; x+=25) draw('M'+x+' 87 q19 10 0 19','transparent','#fff7bd',3);
    for (const [x,y,r,col] of [[321,90,15,'#fffcdf'],[323,90,11,'#392542'],[327,85,4,'white']]) {
      g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill();
    }
  } else if (wind) {
    // Abanico de plumas del tengu.
    g.translate(192,177);
    for (let j=-4; j<=4; j++) {
      g.save(); g.rotate(j*.34);
      draw('M0 0 Q-52 -93 0 -171 Q54 -88 0 0', j%2 ? '#ed4734' : '#b31938','#ffcf64');
      draw('M0 -13 L-4 -101 L0 -155 L5 -105Z','#ffcb45','',0);
      draw('M-19 -108 L0 -129 L20 -108 L0 -117Z','#fff0b1','',0);
      g.restore();
    }
    draw('M-50 -32 Q0 -78 50 -32 L14 5 L-14 5Z','#493361','#ffda71',7);
  } else {
    draw('M8 120 Q59 132 125 54 Q166 5 221 25 Q182 30 184 63 Q221 106 264 50 Q328 -13 363 72 Q312 40 311 83 Q306 161 198 177 Q83 191 8 120','#186db6','#ccfbff',7);
    draw('M18 127 Q74 165 170 76 Q234 8 298 59 C216 34 243 166 94 158Z','#3ddbdd');
    draw('M96 163 Q195 174 246 103 Q316 6 376 90 Q330 63 335 117 Q307 183 96 163','#4ebfff');
    draw('M211 167 Q289 148 294 92 Q303 50 351 72 Q304 63 325 99 Q315 167 211 167','#fff6ce');
  }
  const tex = new TH.CanvasTexture(paper); tex.colorSpace = TH.SRGBColorSpace;
  const mount = new TH.Sprite(new TH.SpriteMaterial({map:tex, transparent:true, depthWrite:false}));
  mount.scale.set(4.6,2.3,1);
  const palette = (wind ? [0xff4623,0xffad25,0xffeee8] : fish ? [0xffb224,0xffef82,0xffffff] : [0x32aeff,0x9bffff,0xffffff]).map(c=>new TH.Color(c));
  const geo = new TH.IcosahedronGeometry(1,0), mat = new TH.MeshBasicMaterial({transparent:true, depthWrite:false});
  const flecks = new TH.InstancedMesh(geo,mat,30), pen = new TH.Object3D();
  flecks.frustumCulled = false;
  // Después del agua transparente, manteniendo la profundidad de los personajes.
  mount.renderOrder = flecks.renderOrder = 12;
  for (let i=0; i<30; i++) flecks.setColorAt(i,palette[i%3]);
  st.s.add(mount,flecks);
  return {
    tick(p,k) {
      const pulse = Math.sin(Math.PI*k), spin = k*Math.PI*2;
      mount.position.copy(p); mount.position.y -= wind ? .82 : .96;
      mount.material.rotation = fish ? .45*Math.cos(k*Math.PI) : Math.sin(spin)*(wind ? .38 : .12);
      mat.opacity = mount.material.opacity = sstep(0,.16,k)*(1-sstep(.8,1,k));
      flecks.position.copy(p);
      for (let i=0; i<30; i++) {
        const u = (i*.618+k*1.5)%1, a = i*2.4+spin*(wind?1.2:.4);
        const r = wind ? 1.15+u*1.65 : 2.1+u*.72;
        const h = wind ? 5*u-2 : fish ? 3*u-1.5 : 3.2*Math.sin(u*Math.PI)-2;
        pen.position.set(Math.cos(a)*r,h,Math.sin(a)*r);
        pen.rotation.set(a,spin,wind ? a : .45*Math.cos(a));
        const size = .12*Math.sin(u*Math.PI)*pulse;
        pen.scale.set(size, size*(wind?2.6:1.7), size*(wind ? .32 : 1));
        pen.updateMatrix(); flecks.setMatrixAt(i,pen.matrix);
      }
      flecks.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      st.s.remove(mount,flecks); mount.material.dispose(); tex.dispose();
      flecks.dispose(); geo.dispose(); mat.dispose();
    }
  };
};
const flyTo = async (A, i, to, arc = 6, kind) => {
  const S = A.S, p = S.pl[i], o = p.obj, a = o.position.clone(), q = S.pts[to], yaw = o.rotation.y;
  const at = a.clone(), turn = Math.atan2(Math.sin(-yaw),Math.cos(-yaw));
  const st = S.st, cam0 = st.camP.clone(), final = q.clone().setY(A.tileY(to) + .3);
  const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const seguir = !quiet && localStorage.kFzCam !== '0';
  let art, estrella;
  try {
    estrella = G.FZ_ESTRELLA?.transporte?.(st, a, final, kind === 'wind' ? 0xff7157 : 0x69eeff);
    if (kind && !quiet && localStorage.kFzLook !== '0') art = travelArt(S.st,kind);
  } catch (e) { console.warn('Fiesta: vuelo sin adornos',e); }
  A.act(o, 'jump', 1.5); A.sfx.event && A.sfx.event();
  try {
    await S.st.tween(1400, k => {
      const lift = Math.sin(k*Math.PI);
      o.position.lerpVectors(a, final, k);
      o.position.y += lift * arc;
      o.rotation.y = yaw + turn*sstep(0,.42,k);
      if (art) art.tick(o.position,k);
      estrella?.frame(o.position, k);
      const close = seguir ? lift*lift : 0;
      at.copy(o.position); at.y += .28*close;
      // En vuelos largos la cámara del tablero se quedaba hasta medio mapa atrás.
      // Acompañar el recorrido desde la posición de cámara que dejó la estrella.
      const zoom = st.portrait && seguir ? .73 : 1;
      st.look(at, zoom*(12-4.8*close), zoom*(8-2.7*close), close*Math.cos(Math.PI*k));
      if (seguir) st.camP.lerpVectors(cam0, st.camT, sstep(0,.16,k));
    });
  } finally {
    estrella?.dispose();
    art?.dispose();
  }
  p.pos = to; p.hist = []; A.placeAll(); S.st.burst(o.position.clone().setY(q.y + 1), ['#ffd45a', '#fff'], 30, { spd: 4 }); };

// vida y vegetación densa común: pasto que se mece, flores, mariposas, pájaros y libélulas
const life = (st, S, w, o = {}) => { const FX = G.FZ_FX; if (!FX) return; const N = S.nodes, A = o.area || [-26, 26, -20, 20];
  const spot = (rn, re, test) => () => { const x = sR(A[0], A[1]), z = sR(A[2], A[3]); if (!clear(w, N, x, z, rn, re)) return null; if (test && !test(x, z)) return null; return [x, H(w, x, z), z]; };
  FX.grass(st, o.grass || 5200, spot(1.25, .95, o.gtest), o.gcols || [0x4fb02e, 0x5cc23a, 0x3f9a28, 0x6fcf44, 0x86d64e], o.gscale || 1);
  FX.flowers(st, o.flowers || 360, spot(1.3, 1, o.gtest), o.fcols || [0xffffff, 0xffd23a, 0xff8ab0, 0xb98aff, 0xff5a5a]);
  FX.butterflies(st, o.bf || 7, spot(2, 1.5, o.gtest));
  FX.birds(st, o.birds || 7, 0, -4, 26, 15, o.birdCol);
  w.ponds.forEach(p => FX.dragonflies(st, 3, p.b.cx, p.b.cz, p.b.rx * .6, p.lvl));
};
const _pet0 = G.FZ_PETALS; G.FZ_PETALS = (st, B) => { const X = G.FZ_SCENE && G.FZ_SCENE[B.id]; if (X && X.leaves && G.FZ_FX && G.FZ_FX.leaves(st, X.leaves, 200)) return; return _pet0 && _pet0(st, B); };

// ---------- templos con detalle (techos con aleros curvos, oro, celosías) ----------
const roofF = (w, d, h, col) => { const TH = T(), R = Math.max(w, d) * .64, g = new TH.ConeGeometry(R, h, 4, 5); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = (h / 2 - y) / h, x = p.getX(i), z = p.getZ(i), k = 1 + .16 * t * t; p.setXYZ(i, x * k * w / Math.max(w, d) / .74 * .74, y + (t > .98 ? .16 * R / 3 : 0) - .1 * t * t * h, z * k * d / Math.max(w, d)); }
  g.rotateY(Math.PI / 4); g.computeVertexNormals(); const m = new TH.Mesh(g, MS(col, { roughness: .75, flatShading: true })); m.position.y = h / 2; const grp = new TH.Group(); grp.add(m);
  const eave = new TH.Mesh(new TH.BoxGeometry(w * 1.02, .12, d * 1.02), MS(shade(col, -.06))); eave.position.y = .02; grp.add(eave); return grp; };
const goldM = () => MS(0xffd23f, { metalness: .25, roughness: .25, emissive: 0xb07000, emissiveIntensity: .5 });
const phoenix = (mat) => { const TH = T(), g = new TH.Group(); const b = new TH.Mesh(new TH.ConeGeometry(.12, .5, 6), mat); b.rotation.x = Math.PI / 2.4; b.position.y = .25; g.add(b);
  [-1, 1].forEach(sd => { const wg = new TH.Mesh(new TH.BoxGeometry(.5, .03, .18), mat); wg.position.set(sd * .25, .35, -.05); wg.rotation.z = sd * .5; g.add(wg); }); const tl = new TH.Mesh(new TH.BoxGeometry(.08, .03, .45), mat); tl.position.set(0, .2, -.3); tl.rotation.x = -.5; g.add(tl); return g; };
const floor = (g, w, d, h, y, wall, post, opt = {}) => { const TH = T(); const wl = new TH.Mesh(new TH.BoxGeometry(w * .94, h, d * .94), wall); wl.position.y = y + h / 2; g.add(wl);
  const n = Math.max(3, Math.round(w / .9)); for (let k = 0; k <= n; k++) [-1, 1].forEach(sd => { const pp = new TH.Mesh(new TH.BoxGeometry(.12, h, .12), post); pp.position.set(-w / 2 + k * w / n, y + h / 2, sd * d / 2); g.add(pp); });
  const m2 = Math.max(2, Math.round(d / .9)); for (let k = 1; k < m2; k++) [-1, 1].forEach(sd => { const pp = new TH.Mesh(new TH.BoxGeometry(.12, h, .12), post); pp.position.set(sd * w / 2, y + h / 2, -d / 2 + k * d / m2); g.add(pp); });
  [y + .08, y + h - .08].forEach(yy => { const bm = new TH.Mesh(new TH.BoxGeometry(w + .1, .12, d + .1), post); bm.position.y = yy; g.add(bm); });
  if (opt.win) for (let k = 0; k < 2; k++) { const wn = new TH.Mesh(new TH.CircleGeometry(.28, 10, 0, Math.PI), opt.win); wn.position.set(-w * .22 + k * w * .44, y + h * .45, d / 2 + .01); g.add(wn); const wb = new TH.Mesh(new TH.PlaneGeometry(.56, .3), opt.win); wb.position.set(-w * .22 + k * w * .44, y + h * .45 - .15, d / 2 + .01); g.add(wb); }
  if (opt.rail) { const rl = new TH.Mesh(new TH.BoxGeometry(w + .5, .06, d + .5), opt.rail); rl.position.y = y + .45; g.add(rl); const dk = new TH.Mesh(new TH.BoxGeometry(w + .5, .08, d + .5), post); dk.position.y = y + .02; g.add(dk); for (let k = 0; k <= 8; k++) [-1, 1].forEach(sd => { const b = new TH.Mesh(new TH.BoxGeometry(.05, .45, .05), opt.rail); b.position.set(-(w + .5) / 2 + k * (w + .5) / 8, y + .24, sd * (d + .5) / 2); g.add(b); }); } };
const kinkakuModel = () => { const TH = T(), g = new TH.Group(), gold = goldM(), wood = MS(0x3b2a1e, { roughness: .8 }), white = MS(0xf3ecdc, { roughness: .9 }), roofC = 0x4a3426;
  const pod = new TH.Mesh(new TH.BoxGeometry(6.2, .5, 4.9), MS(0x9a968a, { flatShading: true })); pod.position.y = -.1; g.add(pod);
  const dk = new TH.Mesh(new TH.BoxGeometry(5.8, .12, 4.5), MS(0x7a5a3a)); dk.position.y = .2; g.add(dk);
  floor(g, 5, 3.8, 1.4, .25, white, wood); const r1 = roofF(6.4, 5.2, 1.25, roofC); r1.position.y = 1.65; g.add(r1);
  floor(g, 4.2, 3.2, 1.15, 2.3, gold, gold, { rail: gold, win: wood }); const r2 = roofF(5.2, 4.2, 1.1, roofC); r2.position.y = 3.45; g.add(r2);
  floor(g, 2.9, 2.3, 1.05, 4.0, gold, gold, { win: wood }); const r3 = roofF(3.9, 3.3, 1.5, roofC); r3.position.y = 5.05; g.add(r3);
  const fx = phoenix(gold); fx.position.y = 6.5; g.add(fx); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const ginkakuModel = () => { const TH = T(), g = new TH.Group(), wood = MS(0x4a3626, { roughness: .85 }), shoji = MS(0xf3ecdc, { roughness: .95 }), lac = MS(0x2a1f1a, { roughness: .6 }), roofC = 0x5a4636, win = MS(0xe6dcc6);
  const pod = new TH.Mesh(new TH.BoxGeometry(5.8, .4, 4.8), MS(0x8f8b80, { flatShading: true })); pod.position.y = -.05; g.add(pod);
  floor(g, 5, 4, 1.45, .15, shoji, wood, { rail: wood }); const r1 = roofF(6.2, 5.2, 1.2, roofC); r1.position.y = 1.6; g.add(r1);
  floor(g, 3.4, 3, 1.25, 2.2, lac, wood, { win }); const r2 = roofF(4.6, 4, 1.6, roofC); r2.position.y = 3.45; g.add(r2);
  const fx = phoenix(MS(0x8a7a4a, { metalness: .5, roughness: .4 })); fx.position.y = 5.05; g.add(fx); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const TPL = (k) => G.FZ_TEMPLO && G.FZ_TEMPLO[k] ? G.FZ_TEMPLO[k]() : null; // templos con más detalle (fiesta-templos.js)
const swapTemple = (S, model, refl) => { const tg = S.templeObj; tg.children.slice().forEach(c => tg.remove(c)); tg.scale.setScalar(1); tg.add(model); if (refl != null) { const r = model.clone(); r.scale.y = -1; r.position.y = refl; r.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .32; o.castShadow = false; o.renderOrder = 3; } }); tg.add(r); } };

// cordilleras lejanas en capas (la niebla las aclara)
const mountains = (s, cols, z0 = -110) => { const TH = T(); cols.forEach((c, l) => { for (let k = 0; k < 9; k++) { const r = sR(18, 34), m = new TH.Mesh(new TH.ConeGeometry(r, r * sR(.5, .8), 7, 1), MS(c, { roughness: 1, flatShading: true })); m.position.set(-120 + k * 30 + sR(-8, 8), r * .25 - 4, z0 - l * 22 + sR(-5, 5)); m.rotation.y = sR(0, 3); s.add(m); } }); };
// ciervos, garzas y gente del templo en lugares despejados cerca de donde se piden
const extras = (st, S, w, o) => { const FX = G.FZ_FX; if (!FX) return; const N = S.nodes; const near = (x, z) => { for (let k = 0; k < 40; k++) { const a = sR(0, 6.28), r = k * .12, xx = x + Math.cos(a) * r, zz = z + Math.sin(a) * r; if (clear(w, N, xx, zz, 1.7, 1.2)) return [xx, H(w, xx, zz), zz]; } return null; };
  (o.deer || []).forEach(([x, z, ry]) => { const p = near(x, z); if (p) FX.deer(st, p[0], p[1], p[2], ry); });
  (o.npc || []).forEach(([k, x, z, ry]) => { const p = near(x, z); if (p) FX.npc(st, k === 'monk' ? 'monk' : 'v', p[0], p[1], p[2], ry); });
  (o.heron || []).forEach(([x, z, ry]) => FX.heron(st, x, w.ponds[0].lvl - .5, z, ry)); };

// =====================================================================
// TABLERO 4 · KINKAKU-JI: estanque del espejo, puente rojo, colina con cascada del Dragón y tablones de madera
// =====================================================================
const kinkakuji = () => { const g = graph(); SEED = 41;
  const w = { path: 'grava', mood: { sky: ['#3f8fe0', '#a8d4ff', '#ffe0b0'], sun: 0xffd49a, sunI: 2.7, hemi: ['#d2e9ff', '#6a5a3a'], hemiI: 1.05, fill: 0x8fb8ff, fillI: .5, fog: ['#d6e6f0', 55, 160], exp: 1.1, glow: [.72, .6], sunPos: [16, 22, 8] }, wcol: { deep: 0x06284a, shallow: 0x127a92, sky: 0xa9cce6 }, grass: 0x5bbf3a, rock: 0x9a8670, bed: 0x2f6f5a, water: '#2a9ad6', deck: .45, wall: 0x6b4423,
    island: blob(0, 0, 27, 20.5, .07, 1.3),
    terr: [{ b: blob(-20.5, -3, 6.2, 9.5, .1, 2), h: 3.2 }, { b: blob(-22.5, -10.5, 3.8, 3.6, .1, 1), h: 6.2 }, { b: blob(21, -6, 4.2, 4.6, .12, 4), h: 1.6 }],
    ponds: [{ b: blob(-.5, -1, 10.5, 7.2, .1, .4), bed: -1.1, lvl: -.3 }, { b: blob(-5, -18.6, 5.5, 2.1, .06, 2), bed: -1.1, lvl: -.3 }],
    rivers: [{ pts: [[-23.5, -12.5], [-21.5, -10.5], [-19, -8.5], [-16.5, -6], [-14, -4.5], [-11.5, -3.5], [-9.5, -3]], w: 2, d: .45 }] };
  const L = g.loop([[19, 1], [17, 9], [8, 14.5], [-4, 15], [-13, 12.5], [-19.5, 5], [-21, -3], [-18.5, -12.5], [-10, -15.5], [0, -15], [9, -14], [15.5, -10], [18, -5]], 32, pat('bbfbrxbbsbrbbefbbibrbbebfbbrbibb'));
  const nr = (x, z) => g.near(L, x, z);
  g.N[L[0]].k = 'start'; const sh = nr(-6, -15.2); g.N[sh].k = 'shrine';
  // Descansillo sobre la cascada para que la cornisa no oculte al jugador.
  g.N[nr(-18.3, -12.75)].y = 3.2;
  // A: atajo del puente rojo sobre el estanque (peaje 6)
  const jA = nr(9, 14.2); const a = g.branch(jA, nr(-12.5, 12.6), [[6.5, 9.8], [2.6, 4.6, { br: 'arch', y: 1.05 }], [-2.6, 4.4, { br: 'arch', y: 1.05 }], [-7.2, 8.8]], pat('exib')); g.N[a[0]].cost = 6;
  // B: sube a la cima de la colina junto a la cascada (peaje 8)
  const jB = nr(-20.4, 2.5); const b = g.branch(jB, nr(-13.5, -14.2), [[-24, -3.5], [-24.2, -8.5], [-22, -14.8, { y: 4.2 }], [-18.4, -16.7, { y: 2.1 }]], pat('ibxr')); g.N[b[0]].cost = 8;
  // C: mirador del este por la loma de los arces
  const jC = nr(16.5, -9.5); const c = g.branch(jC, nr(18.8, 4), [[21, -9], [22.5, -5.5], [23.4, .6, { y: .72 }]], pat('rxv'));
  // E: orilla norte del estanque, entre arces (vuelve a la salida)
  const jE = nr(2, -15); g.branch(jE, nr(18.2, -3), [[5, -10.6], [9.5, -9.4], [13.6, -7]], pat('bxe'));
  g.N.forEach(n => { if (n.k === 'bev') n.ev = 'koi'; }); g.N[c[1]].ev = 'dragon'; g.N[b[2]].ev = 'dragon'; w.top = b[1]; w.koiTo = nr(-9.5, -15);
  // D: sendero de la orilla oeste, junto a la cascada (puente de tablones sobre el río)
  const jD = nr(-8, 15); g.branch(jD, nr(-10.5, -14.5), [[-10.5, 9], [-12.6, 3.8], [-12.4, -3.4], [-12.6, -9.2]], pat('rfxb'));
  return finalize('kinkakuji', g, w, { start: L[0], shrine: sh }); };

G.FZ_SCENE = G.FZ_SCENE || {};
// Cedro encerado sobre el cruce móvil. Tres vetas y una franja neutra
// para poder conservar la laca y el bronce en la misma malla.
const maderaPuente = () => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.fillStyle = '#fff'; c.fillRect(0,0,256,256);
  for (let j=0; j<3; j++) {
    c.save(); c.translate(0,j*64);
    const luz = c.createLinearGradient(0,0,0,64);
    for (const [p,v] of [[0,'#693b40'],[.07,'#d6965f'],[.13,'#ffeabb'],[.2,'#fff6dd'],[.87,'#ffe2aa'],[.97,'#b7683d'],[1,'#5c3540']]) luz.addColorStop(p,v);
    c.fillStyle = luz; c.fillRect(0,0,256,64);
    const x = 72 + j*48;
    for (let i=0; i<8; i++) {
      const y = 9+i*6;
      c.beginPath(); c.moveTo(0,y);
      c.bezierCurveTo(x-42,y-5,x-30,y+2,x,y+(i<4?-6:6));
      c.quadraticCurveTo(x+41,y+(i<4?-8:8),256,y);
      c.lineWidth = i%2?2:3; c.strokeStyle = i%2?'#7e44272e':'#fff4dc91'; c.stroke();
    }
    const borde = c.createLinearGradient(0,0,256,0);
    for (const [p,v] of [[0,'#452133dd'],[.18,'#80321c00'],[.82,'#80321c00'],[1,'#452133dd']]) borde.addColorStop(p,v);
    c.fillStyle = borde; c.fillRect(0,0,256,64);
    for (const borde of [28,228]) {
      c.fillStyle = '#71392f'; c.beginPath(); c.arc(borde,32,6,0,Math.PI*2); c.fill();
      c.fillStyle = '#ffd580'; c.beginPath(); c.arc(borde,30,4,0,Math.PI*2); c.fill();
    }
    c.restore();
  }
  const mapa = new (T().CanvasTexture)(cv);
  mapa.colorSpace = 'srgb'; mapa.anisotropy = 4;
  return mapa;
};

// Al pasar por debajo, abrir una ventana suave solo en los tablones
// que quedan entre la cámara y el viajero. Las piezas detrás no cambian.
const verPaso = (mitades, S) => {
  const TH = T(), ojos = Array.from({length:4}, () => new TH.Vector3());
  const m = mitades[0].material;
  m.transparent = true;
  m.customProgramCacheKey = () => 'taikobashi';
  m.onBeforeCompile = sh => {
    sh.uniforms.uViajeros = {value: ojos};
    sh.fragmentShader = 'uniform vec3 uViajeros[4];\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      float visible = 1.;
      for (int i=0; i<4; ++i) {
        vec3 ojo = uViajeros[i];
        if (ojo.z > vViewPosition.z + .3) {
          vec2 delta = vViewPosition.xy * (ojo.z / max(vViewPosition.z,.01)) - ojo.xy;
          visible = min(visible, smoothstep(.53, .98, length(delta * vec2(1., .85))));
        }
      }
      // Al coincidir baranda, poste y tablón se sumaba la opacidad mínima
      // de cada capa. Llegar hasta cero sin un recorte duro en el borde.
      if (visible < .003) discard;
      diffuseColor.a *= visible;
      #include <opaque_fragment>
    `);
  };
  for (const mitad of mitades) {
    mitad.onBeforeRender = (renderer, scene, cam) => {
      for (let i=0; i<ojos.length; i++) {
        const o = S.pl[i]?.obj;
        if (!o || !o.visible || S.st.dofOff) { ojos[i].set(0,0,0); continue; }
        ojos[i].copy(o.position);
        ojos[i].y += (o.userData.h || 1.4)*.64;
        ojos[i].applyMatrix4(cam.matrixWorldInverse).negate();
      }
    };
  }
};

// Cruce junto a la orilla sur del estanque. Las dos vías conservan sus propias
// conexiones y peajes. Cada sello gira el tablero del puente, nunca el grafo.
const sealBridge = (st, S) => {
  const TH = T(), N = S.nodes;
  const road = (x, z, x1, z1) => {
    const i = nodeNear(S, x, z), j = nodeNear(S, x1, z1), a = N[i], b = N[j];
    const dx = b.x - a.x, dz = b.z - a.z;
    return { i, j, a, b, dx, dz, yaw: Math.atan2(dx, dz) };
  };
  const A = road(-7.2, 8.8, -12.35, 12.89), B = road(-10.5, 9, -9.21, 14.15);
  if (!A.a.nx.includes(A.j) || !B.b.nx.includes(B.i)) return;
  const det = A.dx * B.dz - A.dz * B.dx;
  if (Math.abs(det) < .01) return;
  const t = ((B.a.x - A.a.x) * B.dz - (B.a.z - A.a.z) * B.dx) / det;
  const x = A.a.x + A.dx * t, z = A.a.z + A.dz * t;
  const roads = [A, B], crown = 2.48, height = u => crown * (1 - u * u);
  for (const r of roads) {
    r.length = Math.hypot(r.dx, r.dz);
    r.half = [r.a, r.b].map(p => Math.hypot(p.x - x, p.z - z) - .83);
    if (Math.min(...r.half) < 1.15) return;
  }
  // Dos mitades independientes, ajustadas a las distancias desiguales entre casillas.
  const pivot = new TH.Group(); pivot.position.set(x, .24, z); st.s.add(pivot);
  pivot.userData.occlusionLocal = true;
  const madera = maderaPuente(), span = 2.3, pasos = 12;
  let comun;
  const halves = [-1, 1].map(dir => {
    const m = Merge(), tablas = new Set(), red = 0xe43221, oro = 0xffc04d, sombra = 0x55162a;
    const beam = (x0, y, dz, w, h, len, color, pitch) =>
      m.add('box', x0, y, dir * dz, w, h, len, color, 0, dir * pitch);
    // Remate giboshi de bronce, base de laca y anillos de latón.
    const pilar = (e,y,z,alto) => {
      const ancho = alto > .7 ? .17 : .126;
      m.add('box',e,y+alto*.5,z,ancho,alto,ancho,red);
      m.add('box',e,y+.055,z,ancho+.032,.145,ancho+.032,sombra);
      m.add('box',e,y+.14,z,ancho+.023,.033,ancho+.023,oro);
      m.add('cyl',e,y+alto,z,ancho+.069,.067,ancho+.069,0x173349);
      m.add('cyl',e,y+alto+.04,z,ancho+.05,.033,ancho+.05,oro);
      m.add('rk',e,y+alto+.119,z,ancho+.024,.156,ancho+.024,oro);
      m.add('cone',e,y+alto+.201,z,.087,.108,.087,0xffdd74);
    };
    for (let k = 0; k < pasos; k++) {
      const a = k / pasos, b = (k+1) / pasos, mid = (a+b)/2, y = (height(a)+height(b))/2;
      const fall = height(a)-height(b), len = Math.hypot(span/pasos,fall), pitch = Math.atan2(fall,span/pasos);
      // La cara superior de la tabla coincide con la cuerda de la parábola.
      tablas.add(m.n);
      beam(0,y-.054*Math.cos(pitch),mid*span-.054*Math.sin(pitch),1.58,.108,len*1.015,k%2?0xffd998:0xfdd092,pitch);
      for (const edge of [-.79,.79]) {
        beam(edge,y-.11,mid*span,.14,.21,len*1.12,0x9c1924,pitch);
        beam(edge,y-.235,mid*span,.129,.07,len*1.11,sombra,pitch);
        beam(edge,y-.21,mid*span,.153,.026,len*1.11,oro,pitch);
        beam(edge,y+.44,mid*span,.116,.097,len*1.09,red,pitch);
        beam(edge,y+.49,mid*span,.124,.034,len*1.09,0xff7243,pitch);
        beam(edge,y+.21,mid*span,.065,.063,len*1.08,0xb11a2b,pitch);
        if (k%3===0 && (k || dir>0)) pilar(edge,height(a),dir*a*span,.58);
      }
    }
    for (const edge of [-.79,.79]) pilar(edge,0,dir*span,.76);
    const opt = {mat:comun,roughness:.52};
    if (madera) { opt.talla=madera; opt.tablas=tablas; }
    const obj = m.mesh(opt);
    comun = obj.material;
    pivot.add(obj); return obj;
  });
  verPaso(halves,S);
  // Solo el camino inferior atraviesa la sombra del arco. Su doble orla
  // turquesa enlaza ambas bocas, también después de girar el puente.
  const inferiores = roads.map(r => {
    const m = Merge(), pitch = -Math.atan2(r.b.y-r.a.y,r.length);
    const largo = (r.length-1.76)/Math.cos(pitch), n = Math.ceil(largo/.46), len = largo/n;
    for (let i=0; i<n; i++) {
      const z = (i+.5)*len-largo/2;
      const losa = (lado,alto,ancho,grueso,color) =>
        m.add('box',lado,alto,z,ancho,grueso,len,color);
      losa(0,-.041,1.64,.16,0x33445a);
      losa(0,.041,1.28,.026,i%2 ? 0xffe0aa : 0xf4cb94);
      for (const lado of [-1,1]) {
        losa(lado*.72,.025,.17,.08,i%2 ? 0x198184 : 0x167277);
        losa(lado*.8,.043,.036,.055,0xffc763);
      }
    }
    // Dos incrustaciones de jade orientadas con el recorrido, sin carteles
    // flotando delante de la ficha. En reversa gira toda la pieza en su sitio.
    for (const lado of [-1,1]) {
      const z = lado*(largo/2-.91);
      for (const sd of [-1,1]) {
        m.add('box',sd*.16,.059,z,.174,.011,.448,0x115e62,-sd*1.03);
        m.add('box',sd*.16,.066,z,.079,.006,.374,0x83ead8,-sd*1.03);
      }
    }
    const talla = surcos('piedra'), via = m.mesh(talla ? {talla} : {});
    via.position.set((r.a.x+r.b.x)/2,(r.a.y+r.b.y)/2,(r.a.z+r.b.z)/2);
    via.userData.occlusionLocal = true; st.s.add(via);
    let signo;
    const orientar = () => {
      const dir = (r===B) !== !!S.rev ? -1 : 1;
      if (dir===signo) return;
      signo = dir;
      via.rotation.set(pitch*dir,r.yaw+(dir<0 ? Math.PI : 0),0,'YXZ');
    };
    orientar(); st.upd?.push(orientar);
    return via;
  });
  const pose = mix => {
    // Recoger la calzada anterior mientras se eleva el arco y desplegar
    // la nueva desde su eje. La animación reducida entra ya en el extremo.
    inferiores.forEach((via,i) => {
      via.visible = i===0 ? mix>=.5 : mix<.5;
      via.scale.x = Math.max(.001,sstep(0,.39,Math.abs(mix-.5)));
    });
    pivot.rotation.y = lerp(A.yaw, B.yaw, mix);
    halves.forEach((m, i) => { m.scale.z = lerp(A.half[i], B.half[i], mix) / span; });
  };
  let upper = 0; pose(upper);
  S.bridge = {
    // En ambos sentidos, centrar al viajero entre las barandas durante el cruce.
    // En las casillas se conservan los desplazamientos de las fichas y la altura de la nube.
    place(from, to, k, pos, lift) {
      if (k <= 0 || k >= 1) return;
      for (const r of roads) {
        if (to !== r.i && to !== r.j) continue;
        const start = to === r.i ? r.b : r.a;
        if (Math.hypot(from.x - start.x, from.z - start.z) > 1.5) continue;
        const q = to === r.i ? 1 - k : k, paso = Math.min(k, 1 - k)*r.length, weight = sstep(0, .8, paso);
        const cx = r.a.x + q * r.dx, cz = r.a.z + q * r.dz;
        pos.x = lerp(pos.x, cx, weight); pos.z = lerp(pos.z, cz, weight);
        const ground = lerp(r.a.y, r.b.y, q) + .3;
        if (r === roads[upper]) {
          const offset = q * r.length - r.half[0] - .83;
          const u = Math.min(1, Math.abs(offset) / r.half[offset < 0 ? 0 : 1]) * pasos;
          const j = Math.min(pasos - 1, Math.floor(u));
          const tabla = lerp(height(j / pasos),height((j+1) / pasos),u - j);
          pos.y = lerp(pos.y, Math.max(ground, pivot.position.y + tabla) + lift, weight);
        } else {
          // La piedra del paso inferior queda a .054 del terreno.
          const under = sstep(1.04, 1.68, paso);
          pos.y = lerp(pos.y, ground - .245 + Math.min(lift, .14), under);
        }
        return;
      }
    },
    async turn() {
      const old = upper; upper = 1 - old;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.kFzCam === '0') {
        pose(upper); return;
      }
      const start = st.camP.clone(), end = st.camT.clone(), at = st.camAt.clone();
      const center = new TH.Vector3(x, 1.5, z), eye = new TH.Vector3(x + 4.8, 6.4, z + (st.portrait ? 12 : 7));
      const move = (p, q, target, k) => {
        st.camP.lerpVectors(p, q, k); st.camP.y += Math.sin(k * Math.PI) * 8;
        st.camT.copy(st.camP); st.camAt.lerpVectors(at, center, target);
      };
      try {
        await st.tween(1080, k => move(start, eye, k, k));
        G.FZK.tone(392, 0, .48, 'sine', .065, 784);
        await st.tween(1300, k => {
          const wave = Math.sin(k * Math.PI);
          pivot.position.y = .24 + wave * 1.32;
          pose(lerp(old, upper, sstep(.08, .92, k)));
        });
        st.burst(center.clone().setY(2.9), ['#ffde73', '#fff3b6', '#ed4831'], 30, { spd: 3.6, life: 700 });
        G.FZK.sfx.coin(3);
        await st.tween(460, () => {});
        await st.tween(1080, k => move(eye, end, 1 - k, k));
      } finally {
        pose(upper); pivot.position.y = .24;
        st.camP.copy(end); st.camT.copy(end); st.camAt.copy(at);
      }
    }
  };
  return roads;
};

G.FZ_SCENE.kinkakuji = {
  ground: buildGround, leaves: [0xe8532a, 0xf09a2a, 0xd7261e, 0xffc21a],
  decor: (st, S, B) => { const TH = T(), s = st.s, w = W[B.id]; SEED = 401;
    // pabellón dorado a la orilla del estanque, con su reflejo
    const espejo = G.FZ_FX?.reflejarPabellon?.(S.waters?.[0], S.templeObj, true);
    swapTemple(S, TPL('kinkakuji') || kinkakuModel(), espejo ? null : -.72);
    placeTemple(S, w, -5, -18.4, 0, .05); S.templeObj.scale.setScalar(1.05);
    life(st, S, w, { gcols: [0x5cb83a, 0x6fc844, 0x4ea52c, 0x8acb4a, 0xb9c24a], fcols: [0xffffff, 0xffd23a, 0xff8ab0, 0xff6a3a] }); extras(st, S, w, { deer: [[-23, -1, 1.2], [23.5, -5, -2], [12, 10.5, 2.6]], npc: [['monk', -9, -17, .4], ['v', 4, -11, 2.4], ['v', 14, 8, -1], ['v', -14, 13.5, 2]], heron: [[5, -4.5, 1]] });
    const R = Merge();
    // islas de pinos en el estanque (como en el jardín real)
    [[4, -3, 1.2], [-1, 1.2, .9], [6, 1.8, .7]].forEach(([x, z, r]) => { R.add('ico1', x, -.45, z, r * 2.2, .9, r * 1.8, 0x8a8f8c); R.add('cyl', x, -.05, z, r * 1.9, .18, r * 1.5, 0x4f9a3a); const p = pine2(r * .9); p.position.set(x, .05, z); s.add(p); });
    lilies(R, -1, -1.5, 8, w.ponds[0].lvl, 18); koi(st, -.5, -1.5, 7.5, S.waters[0], 7);
    // rocas a la orilla y en la cascada
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28, r = bR(w.ponds[0].b, a); const x = -.5 + Math.cos(a) * 10.5 * r * 1.02, z = -1.5 + Math.sin(a) * 6.6 * r * 1.02; if (clear(w, S.nodes, x, z, 1.6, 1.3) || sr() < .5) rocks(R, x, H(w, x, z) - .1, z, sR(.5, .9)); }
    [[-14.6, -4.6], [-13.8, -3.6], [-19.6, -9.6], [-18.6, -8], [-22, -11.6]].forEach(([x, z]) => rocks(R, x, H(w, x, z), z, 1.1, 0x7a6e60));
    // pasto, arbustos de azalea y flores
    scatter(st, S, w, (x, z) => { tufts(R, x, H(w, x, z), z, 0x4cae32, S.nodes); return 1; }, 160, [-26, 26, -19, 19], { rn: 1.4, re: 1.1, tr: 3 });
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
    mountains(s, [0x5f8f6a, 0x7fa4a0, 0x9fb8c0]);
  },
  event: async (i, A, n) => { const S = A.S, p = S.pl[i];
    const w = W.kinkakuji; if (n.ev !== 'dragon') { // la carpa dorada te cruza el estanque hasta el pabellón
      await A.banner('<b>¡La carpa dorada!</b><small>A un paso del Pabellón Dorado · +2 fichas</small>', 1800, 'gold');
      await flyTo(A, i, G.FZ_TK.antesDelTemplo(S, i, w.koiTo), 7, 'koi'); A.addF(i, 2); }
    else { // la cascada del Dragón: subes como la carpa que se vuelve dragón
      await A.banner('🐉 <b>¡Cascada del Dragón!</b><small>Como la carpa que sube la cascada… ¡subes a la cima y ganas 6 fichas!</small>', 2000, 'gold');
      await flyTo(A, i, w.top, 6); A.addF(i, 6); }
    A.hud(); }
};
Object.assign(G.FZ_BOARDS.find(b => b.id === 'kinkakuji') || {}, {
  d: 'El Pabellón Dorado sobre el estanque del espejo, con la colina de la cascada del Dragón. Cinco cruces, puente rojo y senderos de grava.',
  rules: ['Cada goshuin gira el puente del cruce sur. Un camino pasa por arriba y el otro por debajo', 'El puente rojo da un rodeo, pero allí está el Puesto del sendero', 'El atajo junto al estanque cobra peaje (5)', 'Cinco cruces y caminos de grava con borde de bambú', 'Zorros 🦊 que roban fichas', 'Casillas ⭐: la carpa dorada y la cascada del Dragón'],
  bevTxt: 'Casilla ⭐ del Kinkaku-ji: la carpa dorada te cruza el estanque hasta el pabellón, o la cascada del Dragón te sube a la cima.' });

// =====================================================================
// TABLERO 5 · GINKAKU-JI: pabellón plateado, mar de arena plateada con el cono de la luna, jardín de musgo,
// cascada Sengetsu-sen y el puente de piedras que solo aparece con el agua baja
// =====================================================================
const TIDE = { low: -.78, high: -.1 };
const ginkakuji = () => { const g = graph(); SEED = 53;
  const sand = blob(11.5, 6, 6.2, 4.2, .08, 1), moss = blob(-15, 1, 7, 10, .15, 2);
  const w = { path: 'tobi', mood: { sky: ['#6fa6d8', '#cde0ee', '#f8ecdc'], sun: 0xfff0d6, sunI: 2.2, hemi: ['#e6f2ff', '#56664a'], hemiI: 1.25, fill: 0xa8c8ff, fillI: .55, fog: ['#dde8ee', 40, 130], exp: 1.06, glow: [.3, .58], sunPos: [-14, 22, 10], cloud: 'rgba(255,255,255,.7)' }, wcol: { deep: 0x08304a, shallow: 0x177a80, sky: 0xb8d0dc }, grass: 0x56b04a, rock: 0x8f8c84, bed: 0x3a5a4a, water: '#2e8fbf', wall: 0x7d7a72,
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
  const jD = nr(4, -16.6); const d = g.branch(jD, nr(21.5, -6), [[10.5, -18.5], [15.5, -17.4], [20, -15.8, { y: 2.6 }]], pat('ixb')); g.N[d[0]].cost = 8;
  // E: bajada por la cascada Sengetsu-sen
  const jE = nr(17.5, -11.8); g.branch(jE, L[0], [[13.6, -7.4], [9.8, -4.6], [10.8, -.8], [15.5, -1.2]], pat('vebr'));
  // F: sendero de la costa oeste (peaje 5)
  const jF = nr(-21.5, -6); const f = g.branch(jF, nr(-6, -15.8) === sh ? pre : nr(-10, -15.5), [[-24.6, -9.6], [-21.8, -16.2], [-15.8, -18.4]], pat('fbr')); g.N[f[0]].cost = 5;
  g.N.forEach(n => { if (n.k === 'bev') n.ev = 'tide'; }); w.moonAt = [13.4, 4.6];
  g.N.filter(n => n.k === 'bev' && Math.hypot(n.x - 11.2, n.z - 1.2) < 6).forEach(n => n.ev = 'moon'); g.N.filter(n => n.k === 'bev' && n.y == null && Math.hypot(n.x - 15, n.z + 15) < 7).forEach(n => n.ev = 'fall');
  w.fallTo = L[0];
  return finalize('ginkakuji', g, w, { start: L[0], shrine: sh }); };

G.FZ_SCENE.ginkakuji = {
  ground: buildGround, leaves: [0x9ccf5a, 0xe8532a, 0xf0c23a, 0x7cc243],
  tide: (S, low) => { const wm = S.waters && S.waters[0]; if (!wm) return; const y0 = wm.position.y, y1 = low ? TIDE.low : TIDE.high; S.st.tween(1600, (k) => { wm.position.y = lerp(y0, y1, k); if (S.lily) S.lily.position.y = wm.position.y; });
    S.nodes.forEach((n, i) => { if (n.sea && S.tiles[i]) S.tiles[i].g.visible = true; }); if (S.gates) S.gates.forEach(gt => S.st.tween(1200, (k) => { gt.rotation.y = lerp(gt.rotation.y, low ? gt.userData.open : 0, k); })); },
  decor: (st, S, B) => { const TH = T(), s = st.s, w = W[B.id]; SEED = 501;
    // pabellón plateado (Kannon-den) al fondo, con su reflejo
    swapTemple(S, TPL('ginkakuji') || ginkakuModel()); placeTemple(S, w, -5.5, -18.6, 0, .02); S.templeObj.scale.setScalar(1.1);
    G.FZ_FX?.reflejarPabellon?.(S.waters?.[0], S.templeObj, false);
    life(st, S, w, { gtest: (x, z) => bD(w.sand, x, z) < -.6, gcols: [0x4f9e34, 0x5cae3a, 0x3f8a2a, 0x6fb844], fcols: [0xffffff, 0xf2f2ff, 0xffd6e8, 0xb98aff], birds: 5 }); extras(st, S, w, { deer: [[-19, 6, 1.4], [20, -3, -2.2]], npc: [['monk', 6.5, 1.5, 1.2], ['v', -9, -16.5, .3], ['v', 17, 12.8, -2.4], ['monk', -19, -2, 1.6]], heron: [[-7.5, 1.5, 2], [1.5, -5.5, -1]] });
    const R = Merge();
    // mar de arena plateada: bordes de piedra y el cono de la luna (Kōgetsudai)
    for (let k = 0; k < 64; k++) { const a = k / 64 * 6.28, r = bR(w.sand, a); const x = w.sand.cx + Math.cos(a) * w.sand.rx * r, z = w.sand.cz + Math.sin(a) * w.sand.rz * r; if (clear(w, S.nodes, x, z, 1.4, 1)) R.add('box', x, .05, z, .5, .14, .28, pick([0x8f9496, 0xa4a8a9]), -a); }
    // Un solo talud con bandas de luz, coronación independiente para el evento.
    const cone = new TH.Group(), slope = new TH.CylinderGeometry(1.17, 1.95, 1.5, 40, 12, true);
    const bands = [];
    for (let row = 0; row <= 12; row++) {
      const col = new TH.Color(row % 2 ? 0xfff8e6 : 0xc8bdba);
      for (let i = 0; i <= 40; i++) bands.push(col.r, col.g, col.b);
    }
    slope.setAttribute('color', new TH.Float32BufferAttribute(bands, 3));
    const flank = new TH.Mesh(slope, MS(0xffffff, {vertexColors:true, roughness:1}));
    const summit = new TH.Mesh(new TH.CylinderGeometry(1.04, 1.17, .25, 40), MS(0xfff4de, {roughness:1}));
    flank.position.y = .75; summit.position.y = 1.625;
    for (const part of [flank, summit]) { part.castShadow = part.receiveShadow = true; cone.add(part); }
    { let best = -1; for (let zz = w.sand.cz - w.sand.rz; zz <= w.sand.cz + w.sand.rz; zz += .3) for (let xx = w.sand.cx - w.sand.rx; xx <= w.sand.cx + w.sand.rx; xx += .3) { if (bD(w.sand, xx, zz) < .6) continue; let d = 9; for (const n of S.nodes) { d = Math.min(d, Math.hypot(n.x - xx, n.z - zz) - .4); for (const bi of n.nx) { const b = S.nodes[bi]; d = Math.min(d, segD(xx, zz, n.x, n.z, b.x, b.z)[0]); } } if (d > best) { best = d; w.moonAt = [xx, zz]; } }
      const sc = Math.min(1, Math.max(.6, (best - .3) / 1.95)); cone.scale.set(sc, 1, sc); }
    cone.position.set(w.moonAt[0], 0, w.moonAt[1]); s.add(cone); S.moonCone = summit;
    // Ginshadan. Todos los trazos se hornean una vez en una sola textura.
    const paper = document.createElement('canvas'); paper.width = 512; paper.height = 384;
    const pen = paper.getContext('2d'), sand = w.sand;
    pen.setTransform(32, 0, 0, 32, (8 - sand.cx) * 32, (6 - sand.cz) * 32);
    pen.beginPath();
    for (let i = 0; i <= 160; i++) {
      const a = i * Math.PI / 80, r = bR(sand, a) - .05;
      pen.lineTo(sand.cx + Math.cos(a) * sand.rx * r, sand.cz + Math.sin(a) * sand.rz * r);
    }
    pen.closePath(); pen.clip();
    pen.fillStyle = '#ebe5d7'; pen.fillRect(3.5, 0, 16, 12);
    function rake() {
      for (const [width, ink] of [[.21, '#fffdf0'], [.135, '#aba7ae'], [.055, '#d4cabc']]) {
        pen.lineWidth = width; pen.strokeStyle = ink; pen.stroke();
      }
    }
    pen.beginPath();
    for (let z = .5; z < 12; z += .36) {
      pen.moveTo(4, z);
      pen.bezierCurveTo(9, z + 2.6, 13, z - 2.8, 19, z);
    }
    rake();
    // El rastrillo rodea la roca y el Kogetsudai. Sombra suave de contacto.
    function ripples(x, z, radius, foot) {
      const shade = pen.createRadialGradient(x, z, foot, x, z, radius);
      shade.addColorStop(0, '#958992'); shade.addColorStop(.5, '#dad4c6'); shade.addColorStop(1, '#fff7e0');
      pen.beginPath(); pen.arc(x, z, radius, 0, Math.PI * 2); pen.fillStyle = shade; pen.fill();
      pen.beginPath();
      for (let r = radius; r > foot; r -= .31) {
        pen.moveTo(x + r, z); pen.arc(x, z, r, 0, Math.PI * 2);
      }
      rake();
    }
    ripples(11.9, 6.1, 1.72, .28);
    ripples(...w.moonAt, 3.42, .14);
    // Hojas de arce arrastradas a las orillas.
    for (const [x,z,a] of [[7,5,.7],[7.5,5.3,-.8],[8,4.9,.2],[15.4,7,2],[15.9,7.3,1],[14,8.7,1],[9,3.2,-1]]) {
      pen.save(); pen.translate(x,z); pen.rotate(a);
      pen.beginPath(); pen.moveTo(0,.24);
      for (const [u,v] of [[-.04,.08],[-.25,.1],[-.14,.01],[-.29,-.14],[-.08,-.09],[0,-.33],[.08,-.09],[.29,-.14],[.14,.01],[.25,.1],[.04,.08]]) pen.lineTo(u,v);
      pen.closePath(); pen.fillStyle = a > 0 ? '#ce5024' : '#ff9f26'; pen.fill(); pen.restore();
    }
    const ink = new TH.CanvasTexture(paper); ink.colorSpace = TH.SRGBColorSpace;
    // Misma retícula que el suelo, recortada al jardín para evitar intersecciones.
    const bed = new TH.PlaneGeometry(13.6, 9.6, 34, 24); bed.rotateX(-Math.PI / 2);
    const pos = bed.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 11.6, z = pos.getZ(i) + 6.2;
      pos.setXYZ(i, x, H(w,x,z) + .012, z);
      bed.attributes.uv.setXY(i, .5 + (x - sand.cx) / 16, .5 - (z - sand.cz) / 12);
    }
    bed.computeVertexNormals();
    const waves = new TH.Mesh(bed, MS(0xffffff, { map: ink, roughness: 1, alphaTest: .5 }));
    waves.receiveShadow = true; s.add(waves);
    // jardín de musgo: montículos, rocas con musgo, linternas
    scatter(st, S, w, (x, z) => { R.add('sph', x, H(w, x, z) - .05, z, sR(1, 2.2), sR(.3, .55), sR(1, 2), pick([0x3f8a2c, 0x4a9a34, 0x367a26])); return 1; }, 40, [-24, -6, -12, 14], { test: (x, z) => bD(w.moss, x, z) > 0, rn: 1.6, re: 1.2, tr: 3 });
    scatter(st, S, w, (x, z) => { rocks(R, x, H(w, x, z), z, sR(.6, 1.1), 0x7f8580); return 1; }, 26, [-26, 26, -19, 19], { tr: 4 });
    scatter(st, S, w, (x, z) => { tufts(R, x, H(w, x, z), z, 0x4fa83a, S.nodes); return 1; }, 120, [-26, 26, -19, 19], { rn: 1.4, re: 1.1, tr: 3, test: (x, z) => bD(w.sand, x, z) < -.5 });
    scatter(st, S, w, (x, z) => { bush(R, x, H(w, x, z), z, sR(.8, 1.2), 0x3a8a3a, sr() < .4 ? 0xffffff : null); return 1; }, 26, [-26, 26, -19, 19], { tr: 4, test: (x, z) => bD(w.sand, x, z) < -1 });
    // rocas del estanque y de la cascada
    for (let k = 0; k < 44; k++) { const a = k / 44 * 6.28, r = bR(w.ponds[0].b, a), b = w.ponds[0].b; const x = b.cx + Math.cos(a) * b.rx * r * 1.03, z = b.cz + Math.sin(a) * b.rz * r * 1.03; if (clear(w, S.nodes, x, z, 1.5, 1.2) || sr() < .4) rocks(R, x, H(w, x, z) - .15, z, sR(.5, .9), 0x8a8f8c); }
    [[8.8, -8.4], [7.4, -6.6], [11.6, -10.4], [6, -4.4]].forEach(([x, z]) => rocks(R, x, H(w, x, z), z, 1.2, 0x76746c));
    s.add(R.mesh()); const LM = Merge(); lilies(LM, -6, 0, 5, 0, 8); S.lily = LM.mesh({ cast: false }); S.lily.position.y = TIDE.high; s.add(S.lily);
    koi(st, -3, -2, 6.5, S.waters[0], 6);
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
    mountains(s, [0x6f9a7a, 0x8fb0b0, 0xa8c0c8], -125); [[35, -90, 28], [-55, -75, 22]].slice(0, 0).forEach(([x, z, r]) => { const h = new TH.Mesh(new TH.SphereGeometry(r, 20, 10), MS(0x5a8a50, { roughness: 1, flatShading: true })); h.scale.y = .45; h.position.set(x, -5, z); s.add(h); });
  },
  event: async (i, A, n) => { const S = A.S, w = W.ginkakuji;
    if (n.ev === 'moon') { await A.banner('🌕 <b>¡Mirador de la Luna!</b><small>El cono de arena brilla: +5 fichas para ti y +5 para quien va último</small>', 2200, 'gold'); const c = S.moonCone; if (c) { c.material.emissive = new (T().Color)(0xfff1b0); S.st.tween(1500, (k) => { c.material.emissiveIntensity = Math.sin(k * Math.PI) * .9; }); S.st.burst(c.position.clone().setY(2), ['#fff6c8', '#ffffff'], 40, { spd: 4 }); }
      A.addF(i, 5); const last = S.pl.map((q, j) => j).sort((a, b) => S.pl[a].f - S.pl[b].f)[0]; if (last !== i) A.addF(last, 5); }
    else if (n.ev === 'fall') { await A.banner('<b>¡Cascada Sengetsu-sen!</b><small>El agua te lleva corriendo hasta la salida… ¡y te da 4 fichas!</small>', 2000, 'gold'); await flyTo(A, i, w.fallTo, 4, 'fall'); A.addF(i, 4); }
    else { S.tideLow = !S.tideLow; await A.banner(`🚰 <b>¡Compuerta del estanque!</b><small>${S.tideLow ? 'Abres la compuerta: el agua baja y aparece el puente de piedras 🪨' : 'Cierras la compuerta: el agua sube y tapa el puente de piedras 💧'}</small>`, 2200, 'gold'); G.FZ_TIDE(S, S.tideLow); await A.sleep(1500); A.addF(i, 2); }
    A.hud(); }
};
Object.assign(G.FZ_BOARDS.find(b => b.id === 'ginkakuji') || {}, {
  d: 'El favorito de la familia: el Pabellón Plateado, el mar de arena con el cono de la luna, el jardín de musgo y la cascada. El agua del estanque sube y baja y abre o cierra el puente de piedras.',
  rules: ['Puente de piedras directo al templo: solo con el agua baja', 'Seis cruces: arena, musgo, cima del monte (peaje 4) y costa', 'Casillas ⭐: la compuerta cambia el agua, la luna da fichas y la cascada te lleva', 'Zorros 🦊 y remolinos 🌀'],
  bevTxt: 'Casilla ⭐ del Ginkaku-ji: la compuerta sube o baja el agua del estanque (¡abre o cierra el puente de piedras!), el mirador de la luna regala fichas y la cascada te lleva a la salida.' });
const _tide0 = G.FZ_TIDE; G.FZ_TIDE = (S, low) => { const X = G.FZ_SCENE[G.FZ_BOARDS[S.bi].id]; if (X && X.tide) return X.tide(S, low); return _tide0 && _tide0(S, low); };

// =====================================================================
// TABLERO 6 (SECRETO) · NAMBA YASAKA: montaña de 4 terrazas con escaleras, túnel de torii, cascadas en cadena,
// puente colgante, adoquín rojo y la gran cabeza de león en la cima, con Osaka de fondo
// =====================================================================
const yasaka = () => { const g = graph(); SEED = 67; const CX = 2, CZ = -9, RX = 17, RZ = 10.5, pt = (th, r) => [CX + Math.cos(th * Math.PI / 180) * r * RX, CZ + Math.sin(th * Math.PI / 180) * r * RZ];
  const lv = [2.4, 4.8, 7.2, 9.6], tb = (f, ph) => blob(CX, CZ - (1 - f) * 1.2, RX * f, RZ * f, .07, ph);
  const w = { path: 'adoquin', rockC: [0xb09a82, 0x9c8670, 0xc2ab8e], mood: { sky: ['#30468f', '#e98a72', '#ffcf8a'], sun: 0xffb478, sunI: 2.8, hemi: ['#ffd8c4', '#6a5a7a'], hemiI: 1.35, fill: 0x8a9cff, fillI: .7, fog: ['#f0b48e', 60, 170], exp: 1.22, glow: [.5, .6], sunPos: [-6, 14, -22], sunGlow: 'rgba(255,214,150,1)', cloud: 'rgba(255,200,170,.55)', grade: 'linear-gradient(180deg, rgba(255,150,90,.10), rgba(80,40,120,.10))' }, wcol: { deep: 0x0c2a5a, shallow: 0x1a7090, sky: 0xe8a888 }, grass: 0x62b043, rock: 0x9a7c62, bed: 0x3a6a6a, water: '#2a9ad0', wall: 0x6e5a4a,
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
  ground: buildGround, leaves: [0xffc4d6, 0xffb0c8, 0xffe0ea, 0xff9ab8],
  decor: (st, S, B) => { const TH = T(), s = st.s, w = W[B.id]; SEED = 601;
    life(st, S, w, { gcols: [0x5aae3a, 0x6abc44, 0x4a9a2e, 0x8ac04a], fcols: [0xffffff, 0xff8ab0, 0xffb7d0, 0xffd23a], birds: 6, birdCol: 0x3a2a3a }); extras(st, S, w, { npc: [['v', 8, 13, -2], ['v', -12, 14.5, 2.6], ['monk', 6, -7.5, -.8], ['v', -2, -20.5, 0]] });
    G.FZ_FX && G.FZ_FX.fireflies(st, 90, [-24, 24, -20, 18], .6, 4.5, 0xffd88a);
    // la gran cabeza de león en la cima (sin la base vieja)
    const ix = s.children.indexOf(S.monk), old = s.children[ix - 1]; if (old && old !== S.templeObj && old.geometry && old.geometry.type === 'CylinderGeometry') s.remove(old);
    const tg = S.templeObj; tg.scale.setScalar(.62); placeTemple(S, w, w.lion[0], w.lion[1], 0, w.lv[3] - .05); tg.children.forEach(c => { if (c.scale && c !== tg.children[0]) c.visible = false; }); { const ny = TPL('yasaka'); if (ny) { tg.children[0].visible = false; ny.scale.setScalar(.85); tg.add(ny); } }
    const R = Merge();
    // túnel de torii sobre la gran escalinata
    const N = S.nodes, TM = Merge(), LM = Merge(), PM2 = Merge(); const bt = w.torii; for (let k = 0; k < bt.length; k++) { const a = N[bt[k]], b2 = N[a.nx[0]]; const Le = Math.hypot(b2.x - a.x, b2.z - a.z), ry = Math.atan2(b2.x - a.x, b2.z - a.z), cx = Math.cos(ry), sx = -Math.sin(ry);
      for (let d = 1.3; d < Le - 1.25; d += .85) { const q = d / Le, x = lerp(a.x, b2.x, q), z = lerp(a.z, b2.z, q), y = lerp(a.y, b2.y, q), sc = 1.45, hs = 1.6; // anchos y altos: la nube pasa por dentro
        [-1, 1].forEach(sd => TM.add('cyl', x + cx * sd * 1.05 * sc, y + 1.3 * hs, z + sx * sd * 1.05 * sc, .36, 2.6 * hs, .36, 0xe8402a, ry)); TM.add('box', x, y + 2.7 * hs, z, 3 * sc, .3, .4, 0x1d1712, ry); TM.add('box', x, y + 2.2 * hs, z, 2.6 * sc, .22, .3, 0xe8402a, ry); } }
    // linternas rojas a lo largo del camino (brillan al atardecer)
    N.forEach((n, i) => { if (i % 3 || n.k === 'shrine') return; const m = N[n.nx[0]]; const dx = m.x - n.x, dz = m.z - n.z, Lh = Math.hypot(dx, dz) || 1, x = n.x - dz / Lh * 1.5, z = n.z + dx / Lh * 1.5;
      PM2.add('cyl6', x, n.y + 1.1, z, .1, 2.2, .1, 0x3a2a1a); LM.add('sph', x, n.y + 1.9, z, .6, .78, .6, 0xff6a3a); [-.23, .23].forEach(dy => PM2.add('cyl', x, n.y + 1.9 + dy, z, .36, .06, .36, 0x222222));
      const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffa060, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .55 })); gl.scale.set(2.2, 2.2, 1); gl.position.set(x, n.y + 1.9, z); s.add(gl); });
    s.add(TM.mesh({ flatShading: false, roughness: .5 })); s.add(PM2.mesh()); s.add(LM.mesh({ flatShading: false, emissive: 0xff5a20, emissiveIntensity: .9, roughness: .5, cast: false }));

    // rocas, pasto, arbustos
    scatter(st, S, w, (x, z) => { rocks(R, x, H(w, x, z), z, sR(.6, 1.2), 0x8a7a6a); return 1; }, 34, [-26, 26, -20, 20], { tr: 5 });
    scatter(st, S, w, (x, z) => { tufts(R, x, H(w, x, z), z, 0x56a83a, S.nodes); return 1; }, 140, [-26, 26, -20, 20], { rn: 1.4, re: 1.1, tr: 4 });
    scatter(st, S, w, (x, z) => { bush(R, x, H(w, x, z), z, sR(.8, 1.2), 0x3f8f3a, sr() < .5 ? 0xff4d6d : null); return 1; }, 30, [-26, 26, -20, 20], { tr: 5 });
    lilies(R, -15, 4.5, 2.6, -.3, 6); s.add(R.mesh()); koi(st, -15, 4.5, 2.2, S.waters[0], 3);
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
    else {
      await A.banner('<b>¡Viento del tengu!</b><small>El remolino te deja a un paso del templo</small>', 2200, 'gold');
      const pre = S.nodes.findIndex(m => m.nx.includes(w.top) && !m.cost);
      await flyTo(A, i, G.FZ_TK.antesDelTemplo(S, i, pre >= 0 ? pre : w.top), 9, 'wind');
    }
    A.hud(); }
};
Object.assign(G.FZ_BOARDS.find(b => b.id === 'yasaka') || {}, {
  d: 'El nivel secreto: una montaña de cuatro terrazas con escaleras, cascadas en cadena y un túnel de torii, hasta la gran cabeza de león en la cima. El sello es el más caro.',
  rules: ['El templo está en la cima: el camino sube terraza por terraza', 'Ocho cruces: escalinata de torii (peaje 12), callejón de linternas (peaje 6), tobogán, costa y puente colgante', 'Casillas ⭐: el rugido del león empuja a todos hacia atrás y el viento del tengu te sube a la cima', 'El sello cuesta 45 fichas'],
  bevTxt: 'Casilla ⭐ de Namba Yasaka: el gran león ruge y empuja a todos los demás hacia atrás, o el viento del tengu te sube a la cima.' });

// cambiar los tableros 4 a 6 (los de los otros templos no se tocan)
const LAY = { kinkakuji, ginkakuji, yasaka };
G.FZ_BOARDS.forEach((B, k) => { if (LAY[B.id]) G.FZ_LAYOUT[k] = LAY[B.id]; });
G.FZ_W = W; G.FZ_H = H; G.FZ_MERGE = Merge;
// piezas compartidas para tableros nuevos en otros archivos (fiesta-nara.js)
G.FZ_S2 = { pasarelas, graph, finalize, buildGround, blob, bD, bR, segD, lineD, spaced, pat, W, H, rawH, Merge, MS, shade, pick, geo, sr: () => sr(), sR: (a, b) => sR(a, b), seed: (n) => { SEED = n; }, clear, scatter, occl, life, extras, maple, pine2, niwaki, bamboo, rocks, bush, tufts, koi, lilies, placeTemple, swapTemple, roofF, floor, goldM, mountains, flyTo, nodeNear, PATHS, ribbon, waterTex };
})();
