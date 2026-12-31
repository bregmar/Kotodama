// Kotodama: escenas detalladas de los tableros de la Fiesta (terreno con alturas, agua, cascadas, puentes,
// escaleras y caminos con material propio). G.FZ_TK = caja de herramientas compartida; aquí los tableros 1 a 3.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
G.FZ_SCENE = G.FZ_SCENE || {};
// ---------- utilidades ----------
const rng = (seed) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let R = rng(1); const rr = (a, b) => a + R() * (b - a); const pick = (a) => a[Math.floor(R() * a.length)];
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
// El ruido solo depende de las esquinas enteras: cada una se calcula una vez y se guarda (mismos números, sin repetir el seno).
const RUIDO = new Float64Array(65536).fill(NaN);
const esquina = (x, z) => { if (x < -128 || x > 127 || z < -128 || z > 127) return hash(x, z); const k = (z + 128) * 256 + x + 128, h = RUIDO[k]; return h === h ? h : RUIDO[k] = hash(x, z); };
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  let a, b, c, d; if (xi >= -128 && xi < 127 && zi >= -128 && zi < 127) { const k = (zi + 128) * 256 + xi + 128; a = RUIDO[k]; b = RUIDO[k + 1]; c = RUIDO[k + 256]; d = RUIDO[k + 257]; }
  if (!(a + b + c + d >= 0)) { a = esquina(xi, zi); b = esquina(xi + 1, zi); c = esquina(xi, zi + 1); d = esquina(xi + 1, zi + 1); }
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, z) => vnoise(x, z) * .5 + vnoise(x * 2.1 + 5, z * 2.1) * .25 + vnoise(x * 4.3, z * 4.3 + 9) * .125;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L2)); return [Math.hypot(px - ax - dx * t, pz - az - dz * t), t]; };
// Distancia a una línea quebrada. La raíz solo se saca para los tramos que pueden ser el más cercano.
const polyD = (px, pz, P) => { let best = 1e9, b2 = Infinity; for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], ax = A[0], az = A[1], dx = B[0] - ax, dz = B[1] - az, L2 = dx * dx + dz * dz || 1; let t = ((px - ax) * dx + (pz - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - ax - dx * t, ez = pz - az - dz * t, q = ex * ex + ez * ez; if (q > b2) continue; const d = Math.hypot(ex, ez); if (d < best) { best = d; b2 = q * 1.000000001; } } return best; };
const M = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const tex = (w, h, draw, rep) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new (T().CanvasTexture)(cv); t.colorSpace = 'srgb'; if (rep) { t.wrapS = t.wrapT = T().RepeatWrapping ?? 1000; } t.anisotropy = 4; return t; };
const shade = (hex, k) => { const c = new (T().Color)(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); };
const rgb = (hex) => { const c = new (T().Color)(hex); return c; };

// ---------- texturas de camino (dibujadas, se repiten a lo largo) ----------
const PATH_TEX = {
  // losas de piedra gris (Sensō-ji)
  slab: (g, w, h) => { g.fillStyle = '#8f887c'; g.fillRect(0, 0, w, h); const rows = 2; for (let r = 0; r < rows; r++) { const y0 = r * h / rows, cuts = r % 2 ? [0, .42, 1] : [0, .63, 1]; for (let c = 0; c < cuts.length - 1; c++) { const x0 = cuts[c] * w, x1 = cuts[c + 1] * w; const L = 66 + Math.random() * 14; g.fillStyle = `hsl(${30 + Math.random() * 15},${8 + Math.random() * 8}%,${L}%)`; g.fillRect(x0 + 2, y0 + 2, x1 - x0 - 4, h / rows - 4);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x0 + 2, y0 + 2, x1 - x0 - 4, 3); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x0 + 2, y0 + h / rows - 5, x1 - x0 - 4, 3); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},.06)`; g.beginPath(); g.arc(x0 + Math.random() * (x1 - x0), y0 + Math.random() * h / rows, 1 + Math.random() * 3, 0, 7); g.fill(); } } } },
  // tablones de madera (Chureito)
  planks: (g, w, h) => { g.fillStyle = '#3a2412'; g.fillRect(0, 0, w, h); const n = 8; for (let i = 0; i < n; i++) { const y0 = i * h / n; g.fillStyle = `hsl(${24 + Math.random() * 8},${45 + Math.random() * 15}%,${38 + Math.random() * 12}%)`; g.fillRect(0, y0 + 2, w, h / n - 4);
      for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(60,30,10,.25)'; g.lineWidth = 1; g.beginPath(); const yy = y0 + 4 + Math.random() * (h / n - 8); g.moveTo(0, yy); g.bezierCurveTo(w / 3, yy + rr(-3, 3), w * 2 / 3, yy + rr(-3, 3), w, yy); g.stroke(); }
      g.fillStyle = 'rgba(255,230,190,.18)'; g.fillRect(0, y0 + 2, w, 3); g.fillStyle = '#2a1a0c'; [w * .1, w * .9].forEach(x => { g.beginPath(); g.arc(x, y0 + h / n / 2, 2.2, 0, 7); g.fill(); }); } },
  // adoquín redondeado (Katsuō-ji)
  cobble: (g, w, h) => { g.fillStyle = '#4a4038'; g.fillRect(0, 0, w, h); const S = 26; for (let y = 0; y < h + S; y += S * .8) for (let x = ((y / S | 0) % 2) * S / 2 - S; x < w + S; x += S) { const cx = x + rr(-3, 3), cy = y + rr(-3, 3), r = S * rr(.42, .52); const L = 48 + Math.random() * 22, hue = 25 + Math.random() * 20;
      const gr = g.createRadialGradient(cx - r * .3, cy - r * .3, 1, cx, cy, r); gr.addColorStop(0, `hsl(${hue},14%,${L + 14}%)`); gr.addColorStop(1, `hsl(${hue},12%,${L - 12}%)`); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, r, r * .85, rr(0, 3), 0, 7); g.fill(); } },
  // grava rastrillada
  gravel: (g, w, h) => { g.fillStyle = '#d9d2c0'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2200; k++) { g.fillStyle = `hsl(40,${Math.random() * 12}%,${60 + Math.random() * 30}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } },
  // ladrillo rojo
  brick: (g, w, h) => { g.fillStyle = '#5a2a1e'; g.fillRect(0, 0, w, h); const rows = 8; for (let r = 0; r < rows; r++) { const off = (r % 2) * w / 8; for (let c = -1; c < 4; c++) { g.fillStyle = `hsl(${8 + Math.random() * 10},${55 + Math.random() * 10}%,${36 + Math.random() * 10}%)`; g.fillRect(off + c * w / 4 + 2, r * h / rows + 2, w / 4 - 4, h / rows - 4); } } }
};
const texCache = {};
const pathTex = (k) => texCache[k] || (texCache[k] = tex(256, 256, PATH_TEX[k], true));
const waterTex = () => texCache.water || (texCache.water = tex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let k = 0; k < 70; k++) { const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 22; g.strokeStyle = `rgba(150,200,230,${.25 + Math.random() * .35})`; g.lineWidth = 1.5 + Math.random() * 2; g.beginPath(); g.ellipse(x, y, r, r * .35, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }, true));
const fallTex = () => texCache.fall || (texCache.fall = tex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let k = 0; k < 90; k++) { const x = Math.random() * w, y = Math.random() * h, L = 20 + Math.random() * 70; const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${.5 + Math.random() * .5})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, 1.5 + Math.random() * 3, L); g.fillRect(x, y - h, 1.5 + Math.random() * 3, L); } g.globalCompositeOperation = 'destination-over'; g.fillStyle = 'rgba(120,200,240,.55)'; g.fillRect(0, 0, w, h); }, true));

// ---------- trazado del tablero con curvas (camino principal + ramas) ----------
const crPt = (P, i, t, closed) => { const n = P.length, g = (k) => closed ? P[(k + n) % n] : P[Math.max(0, Math.min(n - 1, k))]; const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), t2 = t * t, t3 = t2 * t;
  return [0, 1].map(c => .5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)); };
const sampleCurve = (P, n, closed, inner) => { const segs = closed ? P.length : P.length - 1, dense = []; for (let i = 0; i < segs; i++) for (let k = 0; k < 40; k++) dense.push(crPt(P, i, k / 40, closed)); if (!closed) dense.push(P[P.length - 1]); else dense.push(dense[0]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1])); const L = cum[cum.length - 1], out = [];
  const cnt = closed ? n : n; for (let j = 0; j < cnt; j++) { const s = closed ? j / n * L : (j + 1) / (n + 1) * L; let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); out.push([lerp(dense[i - 1][0], dense[i][0], t), lerp(dense[i - 1][1], dense[i][1], t)]); } return out; };
const KIND = { b: 'blue', r: 'red', e: 'evt', s: 'shop', i: 'item', v: 'rev', f: 'fox' };
// spec: { loop:[[x,z]..], n, pat, start, shrine, kinds:{idx:'shop'}, br:[{a,b,via:[[x,z]],n,pat,cost}] }
const layout = (spec) => { const N = []; const add = (x, z, k) => { N.push({ x, z, k, nx: [] }); return N.length - 1; };
  const lp = sampleCurve(spec.loop, spec.n, true).map((p, i) => add(p[0], p[1], KIND[spec.pat[i % spec.pat.length]]));
  lp.forEach((id, i) => N[id].nx.push(lp[(i + 1) % lp.length]));
  N[lp[spec.start || 0]].k = 'start'; N[lp[spec.shrine]].k = 'shrine'; Object.entries(spec.kinds || {}).forEach(([i, k]) => { N[lp[i]].k = k; });
  (spec.br || []).forEach((b, bi) => { const A = N[lp[b.a]], B = N[lp[b.b]]; const pts = sampleCurve([[A.x, A.z]].concat(b.via || []).concat([[B.x, B.z]]), b.n, false); let prev = lp[b.a]; A.k = 'jct';
    const ids = pts.map((p, j) => { const id = add(p[0], p[1], KIND[b.pat[j % b.pat.length]]); N[id].bri = bi; N[id].brj = j; N[prev].nx.push(id); prev = id; return id; }); N[prev].nx.push(lp[b.b]); if (b.cost) N[ids[0]].cost = b.cost; (b.mark || []).forEach(([j, k]) => { N[ids[j]][k] = 1; }); });
  (spec.ev || []).forEach(e => { const id = e.br ? N.findIndex(n => n.bri === e.br[0] && n.brj === e.br[1]) : lp[e.at]; if (id < 0) return; Object.assign(N[id], { k: 'bev', ev: e.ev, ico: e.ico }); });
  return { N, start: lp[spec.start || 0], shrine: lp[spec.shrine], loop: lp }; };

// ---------- terreno ----------
// def: { rx, rz, wl (nivel del agua), base, hills:[{x,z,rx,rz,h,e(borde 0-1),rot}], rivers:[{p:[[x,z]..],w,d}], pools:[{x,z,rx,rz,y}], col:{g1,g2,dirt,rock,sand,bed} , path, stair, bridgeCol }
// Lejos de una colina, río o poza su peso es cero exacto: se descarta antes de hacer las cuentas caras.
const makeH = (def) => {
  const fondo = def.wl - 3.2, bump = def.bump == null ? .6 : def.bump;
  const colinas = (def.hills || []).map(p => { const n = p.n == null ? .15 : p.n; return { x: p.x, z: p.z, rx: p.rx, rz: p.rz, h: p.h, dome: p.dome, c: Math.cos(p.rot || 0), s: Math.sin(p.rot || 0), n, e: p.e == null ? .35 : p.e, lejos: (1.001 + Math.abs(n) * .5) ** 2 }; });
  const rios = (def.rivers || []).map(rv => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; rv.p.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }); const m = rv.w * 1.001; return { p: rv.p, w: rv.w, y: def.wl - (rv.d || .7), x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m }; });
  const pozas = def.pools || [];
  return (x, z) => { const r = Math.hypot(x / def.rx, z / def.rz) + (fbm(x * .12, z * .12) - .5) * .12; const isl = 1 - ss(.9, 1.06, r); if (isl === 0) return fondo;
    let h = (def.base || 0) + (fbm(x * .09 + 3, z * .09) - .4) * bump;
    for (let i = 0; i < colinas.length; i++) { const p = colinas[i], dx = x - p.x, dz = z - p.z, u = (dx * p.c + dz * p.s) / p.rx, v = (-dx * p.s + dz * p.c) / p.rz; if (u * u + v * v > p.lejos) continue;
      const q = Math.hypot(u, v) + (fbm(x * .3 + p.x, z * .3) - .5) * p.n; const m = 1 - ss(1 - p.e, 1, q); const top = p.h + (p.dome ? (1 - Math.min(1, q)) * p.dome : 0); if (top * m > h) h = Math.max(h, lerp(h, top, m)); }
    for (let i = 0; i < rios.length; i++) { const rv = rios[i]; if (x < rv.x0 || x > rv.x1 || z < rv.z0 || z > rv.z1) continue; const d = polyD(x, z, rv.p); const m = 1 - ss(rv.w * .45, rv.w, d); h = lerp(h, Math.min(h, rv.y), m); }
    for (let i = 0; i < pozas.length; i++) { const p = pozas[i]; const q = Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz); const m = 1 - ss(.75, 1.05, q); h = lerp(h, Math.min(h, p.y - .55), m); }
    return lerp(fondo, h, isl); }; };

const TK = G.FZ_TK = { rng, fbm, ss, lerp, M, tex, layout, makeH, PATH_TEX, pathTex };

// Roca de las dos rutas de montaña. Un relieve repetible para toda la
// ladera, sin añadir piedras individuales ni cambiar los pasos del tablero.
const roca = () => {
  const lado = 256, nx = 7, ny = 10, azar = rng(781);
  const celdas = Array.from({ length: nx * ny }, () =>
    ({ x:.13 + .74*azar(), y:.13 + .74*azar(), tono:azar(), hierba:azar() }));
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d');
  if (!g) return null;
  const mapa = g.createImageData(lado,lado), pixels = mapa.data;
  for (let y = 0, i = 0; y < lado; y++) {
    const v = y/lado * Math.PI * 2;
    for (let x = 0; x < lado; x++) {
      const u = x/lado * Math.PI * 2;
      // Vetas onduladas y bloques de distintos tamaños. Las dos orillas
      // de cada eje comparten los mismos centros y la misma ondulación.
      const px = nx*x/lado + .17*Math.sin(2*v + u) + .035*Math.cos(8*v - 4*u);
      const py = ny*y/lado + .26*Math.sin(2*u + v) + .062*Math.cos(6*u - 3*v) + .014*Math.cos(21*u + 7*v);
      const a = Math.floor(px), b = Math.floor(py);
      let d = 10, d2 = 10, arriba = 0, bloque;
      for (let k = b-1; k <= b+1; k++) for (let j = a-1; j <= a+1; j++) {
        const f = celdas[(k+ny)%ny*nx + (j+nx)%nx];
        const dx = px-j-f.x, dy = py-k-f.y;
        const r = dx*dx + dy*dy - .47*Math.min(dx*dx,dy*dy);
        if (r < d) { d2 = d; d = r; bloque = f; arriba = dy; }
        else if (r < d2) d2 = r;
      }
      const borde = d2-d, bisel = 1-ss(.035,.29,borde);
      const mota = Math.sin(32*u + 12*v)*Math.cos(36*v - 8*u);
      // R = modelado, G = cara soleada, B = musgo.
      pixels[i++] = 255*ss(-.01,.082,borde)*(.74 + .22*bloque.tono - .16*bisel + .04*mota + .025*Math.sin(2*u + 25*v));
      pixels[i++] = 255*ss(.05,.42,arriba)*(.32 + .68*bisel)*ss(0,.06,borde);
      pixels[i++] = 255*ss(.53,.9, arriba+.5*bloque.hierba+.14*mota)*ss(0,.07,borde);
      pixels[i++] = 255;
    }
  }
  g.putImageData(mapa,0,0);
  return c;
};

const acantilado = (scn, otono) => {
  const TH = T();
  if (!TH.CanvasTexture || localStorage.kFzRoca === '0') return;
  const c = roca();
  if (!c) return;
  const terr = scn.terr, mat = terr.material, geo = terr.geometry;
  const {width, height, widthSegments: nx, heightSegments: nz} = geo.parameters;
  // Reutilizar las normales del suelo para que plantas y adornos se
  // apoyen sobre terrazas transitables, no suspendidos en los cortados.
  scn.risco = (x,z) => {
    const ix = Math.round((x/width+.5)*nx), iz = Math.round((z/height+.5)*nz);
    return ix>=0 && ix<=nx && iz>=0 && iz<=nz && geo.attributes.normal.getY(ix + iz*(nx+1)) < .77;
  };
  const musgo = new TH.Color(otono ? 0x879431 : 0x6b913a);
  mat.customProgramCacheKey = () => 'fz-acantilado1';
  mat.onBeforeCompile = sh => {
    // El césped clona el material. Añadir la textura al material definitivo
    // para que Stage la libere al salir, incluso cuando se apaga el césped.
    if (!terr.material.kRoca) {
      const t = terr.material.kRoca = new TH.CanvasTexture(c);
      t.wrapS = t.wrapT = TH.RepeatWrapping ?? 1000;
      t.flipY = false;
    }
    sh.uniforms.uRoca = { value: terr.material.kRoca };
    sh.uniforms.uMusgo = { value: musgo };
    const varying = 'varying vec4 vRisco; varying float vCota;\n';
    sh.vertexShader = varying + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      // Dos caras verticales, sin estiramiento sobre los cortes a plomo.
      float peso = smoothstep(-.32,.32,abs(normal.x)-abs(normal.z));
      vRisco = vec4(position.xz*.111, position.y*.145, peso);
      vCota = (1. - smoothstep(.53,.89,normal.y))*smoothstep(-.15,.43,position.y);`);
    sh.fragmentShader = 'uniform sampler2D uRoca; uniform vec3 uMusgo;\n' + varying + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vCota > .001) {
        vec4 veta = mix(texture2D(uRoca, vRisco.xz),texture2D(uRoca, vRisco.yz),vRisco.w);
        vec3 piedra = mix(vec3(.09,.051,.076),vec3(.295,.197,.153),veta.r*veta.r);
        piedra += veta.g * vec3(.29,.23,.145);
        vec3 cubierta = uMusgo * (.61 + .75*veta.g + .2*veta.r);
        float liquen = smoothstep(.13,.92,veta.b + (1. - vCota)*.42);
        diffuseColor.rgb = mix(diffuseColor.rgb,mix(piedra,cubierta,liquen),vCota);
      }`);
  };
};

// Construye todo el suelo del tablero: terreno, agua, camino con material, escaleras, puentes y cascadas.
TK.ground = (st, S, B, def) => {
  const TH = T(), s = st.s; R = rng(def.seed || 7); const H = makeH(def), N = S.nodes, wl = def.wl; S.scn = { def, H }; TK._st = st;
  // alturas de las casillas (sobre el terreno; sobre el agua quedan en un puente)
  N.forEach(n => { const h = H(n.x, n.z); n.gnd = 1; if (n.deck != null) { n.y = n.deck; n.br = 1; } else if (h < wl + .25) { n.br = 1; n.y = wl + .55; } else n.y = Math.max(h, wl + .2) + (n.lift || 0); });
  const E = []; N.forEach((a, ai) => a.nx.forEach(bi => { const b = N[bi], len = Math.hypot(b.x - a.x, b.z - a.z); let wet = a.br || b.br; if (!wet) for (let k = 1; k < 12; k++) { const t = k / 12; if (H(lerp(a.x, b.x, t), lerp(a.z, b.z, t)) < wl + .12) { wet = true; break; } }
    const stairs = !wet && Math.abs(b.y - a.y) / len > (def.stairSlope || .28); E.push({ a, b, len, wet, stairs }); }));
  S.scn.E = E;
  // suelo final = terreno + aplanado bajo casillas y caminos
  // Cada punto solo mira los caminos y casillas de su cuadro (2 × 2), en el mismo orden de siempre.
  const LADO = 2, cuadros = new Map(), pon = (cual, k, x0, x1, z0, z1, m) => { for (let a = Math.floor((x0 - m) / LADO); a <= Math.floor((x1 + m) / LADO); a++) for (let b = Math.floor((z0 - m) / LADO); b <= Math.floor((z1 + m) / LADO); b++) { const c = a * 4096 + b; let q = cuadros.get(c); if (!q) cuadros.set(c, q = [[], []]); q[cual].push(k); } };
  E.forEach(e => { if (!e.wet) pon(0, e, Math.min(e.a.x, e.b.x), Math.max(e.a.x, e.b.x), Math.min(e.a.z, e.b.z), Math.max(e.a.z, e.b.z), 2.21); }); N.forEach(n => pon(1, n, n.x, n.x, n.z, n.z, 2.11));
  const cerca = (x, z) => cuadros.get(Math.floor(x / LADO) * 4096 + Math.floor(z / LADO));
  const ground = (x, z) => { let h = H(x, z); const q = cerca(x, z); if (!q) return h; const L = q[0], M = q[1];
    for (let i = 0; i < L.length; i++) { const e = L[i], a = e.a, b = e.b, ax = a.x, az = a.z, dx = b.x - ax, dz = b.z - az, L2 = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez > 4.85) continue;
      const d = Math.hypot(ex, ez); if (d > 2.2) continue; const w = 1 - ss(.75, 2.2, d), tgt = lerp(a.y, b.y, t) - .06; h = lerp(h, tgt, w * (h > tgt ? (e.stairs ? 1 : .9) : 1)); }
    for (let i = 0; i < M.length; i++) { const n = M[i]; if (n.br) continue; const ex = x - n.x, ez = z - n.z; if (ex * ex + ez * ez > 4.42) continue; const d = Math.hypot(ex, ez); if (d < 2.1) h = lerp(h, n.y - .04, 1 - ss(1.2, 2.1, d)); }
    return h; };
  S.scn.ground = ground;
  // malla del terreno con colores por vértice (pasto con manchas, tierra, roca en los acantilados, arena junto al agua)
  const W = def.rx * 2 + 34, D = def.rz * 2 + 34, sx = Math.round(W / .42), sz = Math.round(D / .42);
  const geo = new TH.PlaneGeometry(W, D, sx, sz); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, cols = new Float32Array(P.count * 3);
  const C = def.col, cg1 = rgb(C.g1), cg2 = rgb(C.g2), cdi = rgb(C.dirt), cro = rgb(C.rock), csa = rgb(C.sand), cbe = rgb(C.bed || 0x3a8fa8), tmp = new TH.Color();
  const hs = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const h = ground(P.getX(i), P.getZ(i)); hs[i] = h; P.setY(i, h); }
  // La escalinata salva el desnivel entre bordes de las casillas. El
  // terreno lógico va de centro a centro y atravesaba los peldaños bajos.
  // Vaciar sólo la malla visual bajo cada escalera, sin alterar ni H ni S.pts.
  for (const { a, b, len, stairs } of E) {
    if (!stairs || len <= 2) continue;
    const lo = a.y < b.y ? a : b, hi = lo === a ? b : a;
    const dx = (hi.x-lo.x)/len, dz = (hi.z-lo.z)/len;
    const margen = (def.pathW || 1.05)/2 + .55;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i)-lo.x, z = P.getZ(i)-lo.z;
      if (Math.abs(x*dz-z*dx) > margen) continue;
      const d = x*dx + z*dz;
      if (d < .53 || d > len-.56) continue;
      const y = lerp(lo.y,hi.y,Math.max(0,(d-1)/(len-2))) - .19;
      if (hs[i] > y) { hs[i] = y; P.setY(i,y); }
    }
  }
  const PA = P.array, PN = P.count;
  for (let i = 0; i < PN; i++) { const x = PA[i * 3], z = PA[i * 3 + 2], h = hs[i], ix = i % (sx + 1), iz = (i / (sx + 1)) | 0;
    const hx = hs[Math.min(sx, ix + 1) + iz * (sx + 1)] - hs[Math.max(0, ix - 1) + iz * (sx + 1)], hz = hs[ix + Math.min(sz, iz + 1) * (sx + 1)] - hs[ix + Math.max(0, iz - 1) * (sx + 1)]; const slope = Math.hypot(hx, hz) / (2 * W / sx);
    const nz = fbm(x * .35, z * .35); tmp.copy(cg1).lerp(cg2, ss(.35, .65, nz)); tmp.lerp(cdi, ss(.62, .8, fbm(x * .2 + 7, z * .2)) * .55);
    tmp.lerp(cro, ss(.55, 1.1, slope));
    const q = cerca(x, z); if (q) { let near = 9, n2 = 1.6; const L = q[0]; for (let k = 0; k < L.length; k++) { const a = L[k].a, b = L[k].b, ax = a.x, az = a.z, dx = b.x - ax, dz = b.z - az, L2 = dx * dx + dz * dz || 1; let t = ((x - ax) * dx + (z - az) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - ax - dx * t, ez = z - az - dz * t, e2 = ex * ex + ez * ez; if (e2 > n2) continue; const d = Math.hypot(ex, ez); if (d < near) { near = d; n2 = e2 * 1.000000001; } } if (near < 1.25) tmp.lerp(cdi, (1 - ss(.6, 1.25, near)) * .7); }
    tmp.lerp(csa, 1 - ss(wl + .15, wl + .65, h)); tmp.lerp(cbe, 1 - ss(wl - 1.2, wl - .1, h));
    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b; }
  geo.setAttribute('color', new TH.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const terr = new TH.Mesh(geo, new TH.MeshStandardMaterial({ vertexColors: true, roughness: .92, flatShading: false })); terr.receiveShadow = true; s.add(terr); S.scn.terr = terr;
  if (B.id === 'katsuoji' || B.id === 'chureito') acantilado(S.scn, B.id === 'katsuoji');
  // agua (lago, ríos y mar alrededor): con G.FZ_FX2 = sombreador con olas, fresnel, espuma en la orilla y niebla lejana
  const FX2 = G.FZ_FX2;
  if (G.FZ_FX && FX2) { const wm = FX2.waterMat(st, { deep: def.deep || 0x0e74c4, shallow: def.shallow || 0x3fdcec, sky: def.skyW || 0xbfe6ff, op: .86 });
    const sea = new TH.Mesh(FX2.waterGrid(-W / 2, W / 2, -D / 2, D / 2, .5, (x, z) => wl - ground(x, z), 150), wm); sea.position.y = wl; sea.renderOrder = 1; s.add(sea); S.scn.water = sea;
    const deep = new TH.Mesh(new TH.PlaneGeometry(320, 320), new TH.MeshStandardMaterial({ color: def.deep || 0x0a5aa0, roughness: .5 })); deep.rotation.x = -Math.PI / 2; deep.position.y = wl - 3.3; s.add(deep);
    (def.pools || []).forEach(p => { if (p.y <= wl + .05) return; const w = new TH.Mesh(FX2.waterGrid(p.x - p.rx - .6, p.x + p.rx + .6, p.z - p.rz - .6, p.z + p.rz + .6, .25, (x, z) => p.y - ground(x, z)), wm); w.position.y = p.y; w.renderOrder = 1; s.add(w); });
  } else {
  // agua (lago, ríos y mar alrededor) con ondas que se mueven
    const wt = waterTex(); wt.repeat.set(10, 10); const wmat = new TH.MeshStandardMaterial({ color: def.water || 0x27b5e8, map: wt, roughness: .12, metalness: .15, transparent: true, opacity: .86, emissive: def.water || 0x27b5e8, emissiveIntensity: .12 });
    const sea = new TH.Mesh(new TH.PlaneGeometry(320, 320), wmat); sea.rotation.x = -Math.PI / 2; sea.position.y = wl; s.add(sea);
    const deep = new TH.Mesh(new TH.PlaneGeometry(320, 320), new TH.MeshStandardMaterial({ color: 0x1590c8, roughness: .3 })); deep.rotation.x = -Math.PI / 2; deep.position.y = wl - 3.3; s.add(deep);
    st.upd.push((t) => { wt.offset.set(t * .012, t * .02); });
    (def.pools || []).forEach(p => { if (p.y <= wl + .05) return; const pm = wmat.clone(); const pt = wt.clone(); pt.repeat.set(2, 2); pt.needsUpdate = true; pm.map = pt; const w = new TH.Mesh(new TH.CircleGeometry(1, 40), pm); w.rotation.x = -Math.PI / 2; w.scale.set(p.rx * .98, p.rz * .98, 1); w.position.set(p.x, p.y, p.z); s.add(w); st.upd.push((t) => { pt.offset.set(-t * .02, t * .015); }); });
    // espuma blanca en la orilla del mar
    const foam = []; for (let k = 0; k < 2; k++) { const f = new TH.Mesh(new TH.RingGeometry(1, 1.03, 96), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.y = wl + .02; s.add(f); foam.push(f); }
    st.upd.push((t) => foam.forEach((f, k) => { const q = (t * .18 + k / 2) % 1; f.scale.set(def.rx * (1.08 + q * .09), def.rz * (1.08 + q * .09), 1); f.material.opacity = .45 * (1 - q); }));
  }
  buildPaths(st, S, def, E, ground); buildFalls(st, S, def, H);
  S.pts = N.map(n => new TH.Vector3(n.x, n.y, n.z));
  return ground; };

// ---------- camino de consola: piezas 3D sobre la cinta (losas biseladas, tablones, adoquines) y bordillo continuo ----------
// No se pone pieza sobre una casilla ni bordillo dentro de otro camino, para que los cruces se lean claros.
// Acabado por pieza, en la misma llamada de dibujo que el camino. La semilla
// es privada para que la decoración no cambie al consultar la caché.
const talla = (madera, tabla = false) => {
  const clave = tabla ? 'tramoPuente' : madera ? 'cedro' : 'cantera';
  if (texCache[clave]) return texCache[clave];
  const azar = rng(491), filas = tabla ? 1 : 4;
  return texCache[clave] = tex(256, 64 * filas, (g, w) => {
    for (let i = 0; i < filas; i++) {
      g.save(); g.translate(0, i * 64);
      const luz = g.createLinearGradient(0, 0, 0, 64);
      if (madera) {
        luz.addColorStop(0, '#92624a'); luz.addColorStop(.06, '#ffefd4');
        luz.addColorStop(.13, '#f7d2a7'); luz.addColorStop(.87, '#e7b688');
        luz.addColorStop(.94, '#c5926b'); luz.addColorStop(1, '#754738');
      } else {
        luz.addColorStop(0, '#dbd2c6'); luz.addColorStop(.08, '#fffef5');
        luz.addColorStop(.9, '#eee9e6'); luz.addColorStop(1, '#bbb2b5');
      }
      g.fillStyle = luz; g.fillRect(0, 0, w, 64);
      g.beginPath(); g.rect(0, 4, w, 55); g.clip();
      if (madera) {
        const x = 67 + azar() * 120, y = 23 + azar() * 17;
        // Vetas que bordean el nudo y vuelven a juntarse al otro lado.
        for (let n = 0; n < 11; n++) {
          const py = 6 + n * 5 + azar() * 2;
          const desvio = (py < y ? -1 : 1) * Math.max(0, 10 - Math.abs(py - y) * .6);
          g.beginPath(); g.moveTo(0, py);
          g.bezierCurveTo(x * .7, py - 4, x - 40, py + desvio, x, py + desvio);
          g.bezierCurveTo(x + 40, py + desvio, x + 49, py + 4, w, py);
          g.lineWidth = 1 + azar() * 1.4;
          g.strokeStyle = n % 3 ? '#85382244' : '#ffffc970'; g.stroke();
        }
        g.fillStyle = '#95492991'; g.beginPath(); g.ellipse(x, y, 11, 4, 0, 0, Math.PI * 2); g.fill();
        if (tabla) {
          for (const cx of [22, 234]) {
            g.fillStyle = '#744129'; g.beginPath(); g.arc(cx, 32, 6, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#ffc471'; g.beginPath(); g.arc(cx, 31, 3.8, 0, Math.PI * 2); g.fill();
          }
        }
      } else {
        // Facetas irregulares y pequeñas inclusiones en la piedra mate.
        for (let j = 0; j < 38; j++) {
          const x = azar() * w, y = azar() * 64, r = j < 8 ? 18 + azar() * 22 : 2 + azar() * 5;
          g.fillStyle = j < 8 ? '#745d7611' : j % 2 ? '#68566925' : '#fffdf4c9';
          g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * .4, y - r * .55);
          g.lineTo(x + r, y - r * .2); g.lineTo(x + r * .3, y + r * .52); g.fill();
        }
        g.fillStyle = '#fff9e979'; g.fillRect(0, 0, 7, 64);
        g.fillStyle = '#644e6840'; g.fillRect(w - 7, 0, 7, 64);
      }
      g.restore();
    }
  });
};
const remate = () => {
  // Bandas de latón pulido y pátina, sin otra textura ni luz dinámica.
  const TH = T(), geo = new TH.SphereGeometry(.1, 10, 8);
  const pos = geo.attributes.position, tintas = [];
  const tonos = [0xb55720,0x954121,0xe58b24,0xffcb53,0xffea9c,0xf4a82b,0xffdb56,0xfff7b8,0xffffff].map(rgb);
  for (let i = 0; i < pos.count; i++) {
    const c = tonos[Math.round(geo.attributes.uv.getY(i) * 8)];
    tintas.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new TH.Float32BufferAttribute(tintas, 3));
  return geo;
};
const premPath = (st, S, def, E, ground, pw) => { const X2 = G.FZ_S2; if (!X2 || !X2.Merge) return false; try { if (localStorage.kFzCam === '0') return false; } catch (e) {}
  const N = S.nodes, PM = X2.Merge(), KB = X2.Merge(), rnd = rng(77), r2 = (a, b) => a + rnd() * (b - a), C = new (T().Color)();
  const hsl = (h, s0, l) => C.setHSL(h / 360, s0, l).getHex(), nearN = (x, z, r) => N.some(n => Math.hypot(n.x - x, n.z - z) < r);
  const nearE = (x, z, r, e0) => E.some(e => e !== e0 && !e.wet && segD(x, z, e.a.x, e.a.z, e.b.x, e.b.z)[0] < r);
  const kind = def.path || 'slab', step = kind === 'planks' ? .25 : kind === 'cobble' ? .27 : .46;
  E.forEach(e => { if (e.wet || e.stairs) return; const { a, b, len } = e, ux = (b.x - a.x) / len, uz = (b.z - a.z) / len, ry = Math.atan2(ux, uz), cs = Math.cos(ry), sn = Math.sin(ry); let k = 0;
    for (let d = step / 2; d < len; d += step, k++) { const x = a.x + ux * d, z = a.z + uz * d; if (nearN(x, z, 1.0)) continue; const y = ground(x, z) + .05, pt = Math.atan2(ground(x + ux * .2, z + uz * .2) - ground(x - ux * .2, z - uz * .2), .4);
      const at = (o) => [x + cs * o, z - sn * o];
      if (kind === 'slab') { const cut = r2(-.18, .18), parts = k % 2 ? [[-pw / 2, cut], [cut, pw / 2]] : [[-pw / 2, -cut * .6], [-cut * .6, pw / 2]];
        parts.forEach(([u0, u1]) => { const [px, pz] = at((u0 + u1) / 2), w = u1 - u0 - .05, L0 = r2(.5, .66), c0 = hsl(r2(28, 42), r2(.06, .14), r2(.6, .74)); PM.add('box', px, y + .03, pz, w, .07, step - .05, c0, ry, -pt); PM.add('box', px, y + .075, pz, w - .07, .025, step - .12, hsl(36, .1, L0 + .14), ry, -pt); }); }
      else if (kind === 'planks') { PM.add('box', x, y + .07, z, pw + .12, .07, .2, hsl(r2(20, 30), r2(.42, .58), r2(.3, .42)), ry, -pt); [-1, 1].forEach(sd => { const [px, pz] = at(sd * (pw / 2 + .02)); PM.add('box', px, y + .02, pz, .12, .1, step + .01, hsl(22, .45, .2), ry, -pt); });
        if (k % 3 === 0) [-.3, .3].forEach(o => { const [px, pz] = at(o); PM.add('box', px, y + .108, pz, .045, .01, .045, 0x2a1a0c, ry); }); }
      else { for (let j = 0; j < 4; j++) { const o = -pw / 2 + (j + .5) * pw / 4 + (k % 2 ? .06 : -.06) + r2(-.03, .03), [px, pz] = at(o); PM.add('rk', px, y + .03, pz, r2(.22, .27), r2(.08, .11), r2(.2, .25), hsl(r2(22, 40), r2(.08, .16), r2(.36, .55)), r2(0, 6)); } }
      // bordillo continuo a los dos lados (losas y adoquín); los tablones ya llevan viga de canto
      if (kind !== 'planks') [-1, 1].forEach(sd => { const o = sd * (pw / 2 + .1), [px, pz] = at(o); if (nearN(px, pz, 1.2) || nearE(px, pz, pw / 2 + .12, e)) return; const gy = ground(px, pz) + .05;
        if (kind === 'slab') KB.add('box', px, gy + .04, pz, .16, .13, step - .02, hsl(r2(30, 40), .06, r2(.48, .56)), ry, -pt);
        else KB.add('rk', px, gy + .04, pz, .26, .16, .3, rnd() < .25 ? hsl(95, .3, .38) : hsl(r2(25, 38), .1, r2(.4, .5)), r2(0, 6)); }); } });
  if (!PM.n) return false;
  const madera = kind === 'planks';
  const m = PM.mesh({ flatShading: kind === 'cobble', roughness: madera ? .63 : .92, talla: talla(madera) }); m.castShadow = false; st.s.add(m); if (KB.n) { const kb = KB.mesh({ flatShading: kind === 'cobble', roughness: .95 }); kb.castShadow = false; st.s.add(kb); } return true; };
// ---------- camino: cinta con textura, bordillos, escaleras y puentes ----------
const buildPaths = (st, S, def, E, ground) => {
  const TH = T(), s = st.s, pw = def.pathW || 1.05; const pos = [], uv = [], idx = []; let vi = 0;
  const curbs = [], steps = [], posts = [], decks = [], piles = [];
  // Mismo perfil de marcha que en los demás jardines. Mantener el montaje
  // anterior para tableros abiertos por separado sin fiesta-scene2.
  const pasos = G.FZ_S2?.pasarelas?.(st,S,{ponds:[{lvl:def.wl}],bridgeCol:def.bridgeCol});
  E.forEach(e => { const { a, b, len } = e, dx = (b.x - a.x) / len, dz = (b.z - a.z) / len, px = -dz, pz = dx;
    if (e.wet) { // puente: tablones en arco, barandal y pilotes
      if (pasos && len>2) { pasos.poner(a,b,'arch'); return; }
      const n = Math.max(4, Math.round(len / .35)), arch = Math.min(.55, len * .08) * (a.br && b.br ? .3 : 1); let prev = null;
      for (let k = 0; k <= n; k++) { const t = k / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = lerp(a.y, b.y, t) + Math.sin(t * Math.PI) * arch + .12; if (prev) decks.push([prev, [x, y, z]]); prev = [x, y, z];
        if (k % 3 === 0) [-1, 1].forEach(sd => posts.push([x + px * sd * (pw * .62), y, z + pz * sd * (pw * .62)])); if (k % 6 === 3) piles.push([x, y, z]); }
      return; }
    if (e.stairs) { const lo = a.y < b.y ? a : b, hi = lo === a ? b : a, dy = hi.y - lo.y, n = Math.max(3, Math.round(dy / .2)), sdx = (hi.x - lo.x) / len, sdz = (hi.z - lo.z) / len;
      const r0 = 1.0, r1 = len - 1.0; for (let k = 0; k < n; k++) { const t0 = r0 + (r1 - r0) * k / n, t1 = r0 + (r1 - r0) * (k + 1) / n, top = lo.y + dy * (k + 1) / n - .02; steps.push({ x: lo.x + sdx * (t0 + t1) / 2, z: lo.z + sdz * (t0 + t1) / 2, d: (t1 - t0) + .04, top, bot: lo.y - .6, ang: Math.atan2(sdx, sdz) }); }
      // tramos planos al inicio y al final
      [[lo, 0, r0, lo.y], [hi, len - r1, 0, hi.y]].forEach(() => {}); }
    // cinta del camino
    const n = Math.max(2, Math.round(len / .3)); let v0 = 0;
    for (let k = 0; k <= n; k++) { const t = k / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; let y = e.stairs ? null : ground(x, z) + .05; if (e.stairs) continue;
      const wob = (fbm(x * .7, z * .7) - .5) * .12; [1, -1].forEach(sd => { pos.push(x + px * sd * (pw / 2 + wob), y, z + pz * sd * (pw / 2 + wob)); uv.push(sd > 0 ? 0 : 1, (t * len) / pw); });
      if (k > 0) { idx.push(vi - 2, vi, vi - 1, vi - 1, vi, vi + 1); } vi += 2;
      if (def.curb && k % 2 === 1) [1, -1].forEach(sd => curbs.push([x + px * sd * (pw / 2 + .14 + wob), ground(x + px * sd * (pw / 2 + .14), z + pz * sd * (pw / 2 + .14)) + .05, z + pz * sd * (pw / 2 + .14 + wob), R() * 6]));
    } });
  if (pos.length) { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new TH.Mesh(g, new TH.MeshStandardMaterial({ map: pathTex(def.path || 'slab'), roughness: .85, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; s.add(m); }
  const im = (geo, mat, list, set) => { if (!list.length) return null; const m = new TH.InstancedMesh(geo, mat, list.length), o = new TH.Object3D(); list.forEach((p, i) => { set(o, p, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.receiveShadow = true; s.add(m); return m; };
  const prem = premPath(st, S, def, E, ground, pw);
  if (def.curb && !prem) im(new TH.IcosahedronGeometry(.16, 0), M(def.curbCol || 0x9a948a, { roughness: .9, flatShading: true }), curbs, (o, p) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3], p[3] * 2, 0); o.scale.set(1.2, .7, 1); });
  // escalones de piedra
  const stairTex = pathTex(def.stairTex || 'slab'); const stM = M(def.stair || 0xb8b2a6, { roughness: .85, map: stairTex });
  const escalon = new TH.BoxGeometry(1, 1, 1);
  if (S.scn.risco && def.stairTex === 'cobble') {
    // Los peldaños son losas macizas. Dar luz al labio frontal y
    // sombra al encuentro con la contrahuella, sin repetir el adoquinado.
    stM.map = null; stM.vertexColors = true;
    const {position, normal} = escalon.attributes, tonos = [];
    for (let i=0; i<position.count; i++) {
      const luz = normal.getY(i) > .5 ? (position.getZ(i)<0 ? 1.28 : .61) : .78;
      tonos.push(luz,luz,luz);
    }
    escalon.setAttribute('color',new TH.Float32BufferAttribute(tonos,3));
  }
  im(escalon, stM, steps, (o, p) => { o.position.set(p.x, (p.top + p.bot) / 2, p.z); o.rotation.set(0, p.ang, 0); o.scale.set(pw + .25, p.top - p.bot, p.d); });
  // muros laterales de la escalera
  const walls = []; steps.forEach((p, i) => { if (i % 2) return; [-1, 1].forEach(sd => walls.push({ x: p.x + Math.cos(p.ang) * sd * (pw / 2 + .28), z: p.z - Math.sin(p.ang) * sd * (pw / 2 + .28), top: p.top + .22, bot: p.bot, ang: p.ang, d: p.d * 2.05 })); });
  if (S.scn.risco) S.scn.muros = walls;
  im(new TH.BoxGeometry(1, 1, 1), M(def.stairWall || 0x8f897e, { roughness: .9 }), walls, (o, p) => { o.position.set(p.x, (p.top + p.bot) / 2, p.z); o.rotation.set(0, p.ang, 0); o.scale.set(.26, p.top - p.bot, p.d); });
  // puentes
  const bcol = def.bridgeCol || 0xd7261e, plank = pathTex('planks');
  pasos?.montar();
  if (decks.length) {
    const dk = []; decks.forEach(([p, q]) => dk.push({ x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, L: Math.hypot(q[0] - p[0], q[2] - p[2], q[1] - p[1]) + .03, ang: Math.atan2(q[0] - p[0], q[2] - p[2]), pitch: Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])) }));
    im(new TH.BoxGeometry(1, 1, 1), M(0xce935e, { map: talla(true, true), roughness: .54 }), dk, (o, p) => { o.position.set(p.x, p.y - .06, p.z); o.rotation.set(0, p.ang, 0, 'YXZ'); o.rotateX(-p.pitch); o.scale.set(pw + .35, .16, p.L); });
    const rails = []; dk.forEach(p => [-1, 1].forEach(sd => rails.push(Object.assign({}, p, { x: p.x + Math.cos(p.ang) * sd * (pw * .62), z: p.z - Math.sin(p.ang) * sd * (pw * .62), y: p.y + .62 }))));
    im(new TH.BoxGeometry(1, 1, 1), M(bcol, { roughness: .34 }), rails, (o, p) => { o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.ang, 0, 'YXZ'); o.rotateX(-p.pitch); o.scale.set(.1, .1, p.L); });
    im(new TH.CylinderGeometry(.07, .08, 1, 8), M(bcol, { roughness: .34 }), posts, (o, p) => { o.position.set(p[0], p[1] + .3, p[2]); o.scale.set(1, .75, 1); });
    im(remate(), M(0xffffff, { vertexColors: true, metalness: .34, roughness: .27 }), posts.filter((p, i) => i % 4 < 2), (o, p) => { o.position.set(p[0], p[1] + .72, p[2]); });
    im(new TH.CylinderGeometry(.12, .14, 1, 8), M(0x5a3a22, { roughness: .8 }), piles, (o, p) => { const h = p[1] - (def.wl - 2.5); o.position.set(p[0], p[1] - h / 2, p[2]); o.scale.set(1, h, 1); });
  }
  // casillas sobre el agua: plataforma de madera con pilotes
  const isl = S.nodes.filter(n => n.br); im(new TH.CylinderGeometry(1.25, 1.25, .2, 24), M(0x9a6a3a, { map: plank, roughness: .7 }), isl, (o, n) => { o.position.set(n.x, n.y - .05, n.z); });
  const ip = []; isl.forEach(n => [0, 1, 2, 3].forEach(k => ip.push([n.x + Math.cos(k * 1.57 + .78) * .95, n.y - .1, n.z + Math.sin(k * 1.57 + .78) * .95]))); im(new TH.CylinderGeometry(.12, .14, 1, 8), M(0x5a3a22), ip, (o, p) => { const h = p[1] - (def.wl - 2.5); o.position.set(p[0], p[1] - h / 2, p[2]); o.scale.set(1, h, 1); });
};

// ---------- cascadas con agua que corre, espuma y brisa ----------
const buildFalls = (st, S, def, H) => { const TH = T(), s = st.s; (def.falls || []).forEach(f => {
  const top = f.top != null ? f.top : H(f.a[0], f.a[1]) - .1, bot = f.bot != null ? f.bot : def.wl, n = 16, w = f.w || 2; const ft = fallTex().clone(); ft.needsUpdate = true; ft.repeat.set(Math.max(1, w / 1.4), 1);
  const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L; const pos = [], uv = [], idx = [];
  for (let k = 0; k <= n; k++) { const t = k / n, out = Math.sin(t * Math.PI * .5) * 1 + t * .2, y = lerp(top, bot, Math.pow(t, 1.5)); const x = f.a[0] + dx * out / 1.2, z = f.a[1] + dz * out / 1.2; [1, -1].forEach(sd => { pos.push(x + px * sd * w / 2 * (1 + t * .25), y, z + pz * sd * w / 2 * (1 + t * .25)); uv.push(sd > 0 ? 0 : 1, -t * (top - bot) / 3); }); if (k) { const v = k * 2; idx.push(v - 2, v - 1, v, v - 1, v + 1, v); } }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const mat = new TH.MeshStandardMaterial({ map: ft, transparent: true, depthWrite: false, side: 2, roughness: .2, emissive: 0xbfe8ff, emissiveIntensity: .35, emissiveMap: ft });
  const m = new TH.Mesh(g, mat); m.renderOrder = 2; s.add(m); const m2 = new TH.Mesh(g, mat.clone()); m2.material.map = ft.clone(); m2.material.map.needsUpdate = true; m2.material.map.repeat.set(ft.repeat.x * 1.6, 1.3); m2.material.emissiveMap = m2.material.map; m2.material.opacity = .7; m2.position.y = .02; m2.scale.set(1.02, 1, 1.02); s.add(m2);
  // espuma y brisa al pie
  const foot = new TH.Vector3(f.a[0] + dx * 1.2 / 1.2, bot + .1, f.a[1] + dz * 1.2 / 1.2), puffs = [];
  for (let k = 0; k < 14; k++) { const sp = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: 0xffffff, transparent: true, depthWrite: false, opacity: .8 })); s.add(sp); puffs.push({ sp, t: k / 14 }); }
  const ring = new TH.Mesh(new TH.RingGeometry(.4, 1, 32), new TH.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.copy(foot).setY(bot + .03); s.add(ring);
  st.upd.push((t, dt) => { ft.offset.y = t * (f.speed || 1.3); m2.material.map.offset.y = t * (f.speed || 1.3) * 1.35;
    puffs.forEach((p, k) => { p.t = (p.t + dt * .7) % 1; const a = k * 2.4; p.sp.position.set(foot.x + Math.cos(a) * w * .35 * (.3 + p.t), foot.y + p.t * 1.6, foot.z + Math.sin(a) * w * .35 * (.3 + p.t)); const sc = (.6 + p.t * 1.6) * w * .45; p.sp.scale.set(sc, sc, 1); p.sp.material.opacity = .75 * (1 - p.t); });
    const q = (t * .8) % 1; ring.scale.setScalar(.6 + q * w * .7); ring.material.opacity = .55 * (1 - q); });
  // roca del borde de arriba
  [-1, 1].forEach(sd => { const r = new TH.Mesh(new TH.IcosahedronGeometry(.55 + R() * .3, 0), M(def.col.rock, { flatShading: true, roughness: .9 })); r.position.set(f.a[0] + px * sd * (w / 2 + .3), top, f.a[1] + pz * sd * (w / 2 + .3)); r.castShadow = true; s.add(r); });
}); };

// ---------- decoración con instancias (cientos de objetos, una sola llamada de dibujo por pieza) ----------
// proto = THREE.Group (sus mallas hijas se copian); list = [{x,y,z,ry,s,col?}]
TK.inst = (s, proto, list, o = {}) => { const TH = T(); if (!list.length) return []; proto.updateMatrixWorld(true); const out = [], tmp = new TH.Object3D(), mm = new TH.Matrix4();
  proto.traverse(ch => { if (!ch.isMesh) return; const im = new TH.InstancedMesh(ch.geometry, ch.material, list.length); const tint = ch.userData.tint;
    list.forEach((p, i) => { tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); tmp.scale.setScalar(p.s || 1); tmp.updateMatrix(); mm.multiplyMatrices(tmp.matrix, ch.matrixWorld); im.setMatrixAt(i, mm); if (tint && p.col != null) im.setColorAt(i, new TH.Color(p.col)); });
    if (tint && im.instanceColor) im.instanceColor.needsUpdate = true; im.castShadow = o.shadow !== false; im.receiveShadow = true; s.add(im); out.push(im); });
  if (o.occ && TK._st) TK.occl(TK._st, out, list, o.occ); return out; };
// lo que tapa la cámara (árboles) se esconde mientras estorba, como en los juegos de consola
TK.occl = (st, ims, list, rad = 2.4) => { const TH = T(), base = ims.map(im => list.map((p, i) => { const m = new TH.Matrix4(); im.getMatrixAt(i, m); return m; })), zero = new TH.Matrix4().makeScale(0, 0, 0), hid = list.map(() => false); let fr = 0;
  st.upd.push(() => { if ((fr++ & 3) !== 0) return; const c = st.cam.position, a = st.camAt, abx = a.x - c.x, aby = a.y - c.y, abz = a.z - c.z, L2 = abx * abx + aby * aby + abz * abz || 1; let ch = false;
    list.forEach((p, i) => { const qx = p.x, qz = p.z, sc = p.s || 1, R2 = Math.pow(rad * sc, 2);
      // Los darumas colgados comparten la oclusión de su arce. Al ocultar
      // la copa antes quedaban los muñecos suspendidos delante del salto.
      let h = p.oc ? !!p.oc.tapado : !!p.pasaje;
      // mira el tronco y la copa: con la cámara alta al caminar, la copa es la que tapa
      if (!p.oc && !h) for (const up of [1.8, 3.4]) { const qy = (p.y || 0) + up * sc, k = Math.max(0, Math.min(1, ((qx - c.x) * abx + (qy - c.y) * aby + (qz - c.z) * abz) / L2)); const dx = c.x + abx * k - qx, dy = c.y + aby * k - qy, dz = c.z + abz * k - qz; if (k < .93 && dx * dx + dy * dy + dz * dz < R2) { h = true; break; } } if (h !== hid[i]) { p.tapado = hid[i] = h; ch = true; ims.forEach((im, j) => im.setMatrixAt(i, h ? zero : base[j][i])); } });
    if (ch) ims.forEach(im => { im.instanceMatrix.needsUpdate = true; }); }); };
// lugares libres sobre el terreno (lejos del camino, del agua y de zonas reservadas)
TK.spots = (S, n, f) => { const { def, ground, E } = S.scn, out = []; f = Object.assign({ clear: 1.9, minH: def.wl + .35, rx: def.rx * .97, rz: def.rz * .97, area: null, avoid: [] }, f);
  for (let tries = 0; out.length < n && tries < n * 40; tries++) { let x, z; if (f.area) { const a = f.area; const ang = R() * 6.283, r = Math.sqrt(R()); x = a.x + Math.cos(ang) * a.rx * r; z = a.z + Math.sin(ang) * a.rz * r; } else { x = rr(-f.rx, f.rx); z = rr(-f.rz, f.rz); }
    if (Math.hypot(x / f.rx, z / f.rz) > 1) continue; const h = ground(x, z); if (h < f.minH || (f.maxH != null && h > f.maxH)) continue;
    let ok = true; for (const e of E) { if (segD(x, z, e.a.x, e.a.z, e.b.x, e.b.z)[0] < f.clear) { ok = false; break; } } if (!ok) continue;
    for (const a of f.avoid) if (Math.hypot(x - a[0], z - a[1]) < a[2]) { ok = false; break; } if (!ok) continue;
    if (f.sep && out.some(p => Math.hypot(p.x - x, p.z - z) < f.sep)) continue; out.push({ x, y: h, z, ry: R() * 6.28, s: rr(f.s0 || .85, f.s1 || 1.2) }); }
  return S.scn.risco && f.llano ? out.filter(p => !S.scn.risco(p.x,p.z)) : out; };
// a lo largo del camino, a los lados
TK.alongPath = (S, every, off, f = {}) => { const { ground, E } = S.scn, out = []; E.forEach(e => { if (e.wet && !f.wet) return; if (e.stairs && f.noStairs) return; const n = Math.floor(e.len / every); for (let k = 1; k < n; k++) { const t = k / n; if (e.len * t < 1.3 || e.len * (1 - t) < 1.3) continue; const dx = (e.b.x - e.a.x) / e.len, dz = (e.b.z - e.a.z) / e.len;
  [1, -1].forEach(sd => { if (f.side && f.side !== sd) return; const o = off + (f.jit ? rr(-f.jit, f.jit) : 0), x = lerp(e.a.x, e.b.x, t) - dz * sd * o, z = lerp(e.a.z, e.b.z, t) + dx * sd * o; const y = e.stairs ? lerp(e.a.y, e.b.y, t) + .1 : ground(x, z); out.push({ x, y, z, ry: Math.atan2(-dz * sd, dx * sd) * 0 + Math.atan2(dz * sd, -dx * sd) + Math.PI / 2 * 0, s: 1, sd, e }); }); } }); return out; };

// ---------- piezas (prototipos para instanciar) ----------
const P = TK.parts = {};
const grp = (...m) => { const g = new (T().Group)(); m.forEach(x => g.add(x)); return g; };
const mesh = (geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new (T().Mesh)(geo, mat); m.position.set(x, y, z); if (o.s) m.scale.set(...o.s); if (o.r) m.rotation.set(...o.r); if (o.tint) m.userData.tint = 1; return m; };
P.tree = (cols, trunk = 0x6b4226, h = 1.4) => { const TH = T(), g = grp(mesh(new TH.CylinderGeometry(.13, .22, h, 7), M(trunk, { roughness: .9 }), 0, h / 2, 0));
  const blobs = [[0, h + .5, 0, 1], [.55, h + .25, .2, .72], [-.5, h + .3, -.15, .75], [.1, h + .95, -.25, .7], [-.2, h + .15, .5, .62]]; blobs.forEach((b, i) => g.add(mesh(new TH.IcosahedronGeometry(b[3], 2), M(cols[i % cols.length], { flatShading: true, roughness: .8 }), b[0], b[1], b[2]))); g.userData.top = blobs; return g; };
P.pine = (col = 0x2f8a4a) => { const TH = T(), g = grp(mesh(new TH.CylinderGeometry(.12, .2, 1.2, 7), M(0x5b3a1e)), ); g.children[0].position.y = .6; [[1.3, 1.5, 1.2], [1.0, 1.3, 1.9], [.7, 1.1, 2.55]].forEach(([r, h, y], i) => g.add(mesh(new TH.ConeGeometry(r, h, 8), M(i ? shade(col, .04 * i) : col, { flatShading: true, roughness: .8 }), 0, y, 0))); return g; };
P.bush = (col) => { const TH = T(); return grp(mesh(new TH.IcosahedronGeometry(.55, 2), M(col, { flatShading: true }), 0, .3, 0, { s: [1.3, .8, 1.1] }), mesh(new TH.IcosahedronGeometry(.4, 2), M(shade(col, .06), { flatShading: true }), .45, .25, .15)); };
P.rock = (col) => grp(mesh(new (T().IcosahedronGeometry)(.6, 0), M(col, { flatShading: true, roughness: .95 }), 0, .2, 0, { s: [1.3, .7, 1] }));
P.tuft = (col) => { const TH = T(), g = new TH.Group(); for (let k = 0; k < 5; k++) g.add(mesh(new TH.ConeGeometry(.06, .5, 3), M(col, { roughness: .9 }), Math.cos(k * 1.3) * .12, .2, Math.sin(k * 1.3) * .12, { r: [Math.cos(k) * .3, 0, Math.sin(k) * .3] })); return g; };
P.flowers = (cols) => { const TH = T(), g = new TH.Group(); for (let k = 0; k < 6; k++) { const a = k * 1.05, r = .18 + (k % 3) * .12; g.add(mesh(new TH.CylinderGeometry(.015, .015, .3, 3), M(0x3f8f3a), Math.cos(a) * r, .15, Math.sin(a) * r)); g.add(mesh(new TH.SphereGeometry(.08, 6, 5), M(cols[k % cols.length], { emissive: cols[k % cols.length], emissiveIntensity: .15 }), Math.cos(a) * r, .32, Math.sin(a) * r)); } return g; };
P.lantern = () => { const TH = T(), st = M(0xa39d90, { roughness: .9 }); return grp(mesh(new TH.CylinderGeometry(.35, .4, .2, 6), st, 0, .1, 0), mesh(new TH.CylinderGeometry(.1, .14, .8, 6), st, 0, .6, 0), mesh(new TH.CylinderGeometry(.3, .22, .15, 6), st, 0, 1.05, 0), mesh(new TH.BoxGeometry(.38, .36, .38), M(0xfff0c0, { emissive: 0xffb347, emissiveIntensity: .9 }), 0, 1.3, 0), mesh(new TH.ConeGeometry(.45, .35, 6), st, 0, 1.65, 0), mesh(new TH.SphereGeometry(.07, 6, 5), st, 0, 1.86, 0)); };
P.daruma = () => { const TH = T(); const g = grp(mesh(new TH.SphereGeometry(.5, 10, 7), M(0xd7261e, { roughness: .3 }), 0, .55, 0, { s: [1, 1.1, .95], tint: 1 }), mesh(new TH.CircleGeometry(.29, 16), M(0xfff3e0, { roughness: .5 }), 0, .66, .465),
    mesh(new TH.SphereGeometry(.07, 5, 3), M(0x111111), -.11, .7, .48, { s: [1, 1, .4] }), mesh(new TH.SphereGeometry(.07, 5, 3), M(0x111111), .11, .7, .48, { s: [1, 1, .4] }), mesh(new TH.TorusGeometry(.2, .035, 3, 8, Math.PI), M(0xd4af37, { metalness: .5, roughness: .35 }), 0, .4, .43, { r: [0, 0, Math.PI] }), mesh(new TH.BoxGeometry(.18, .04, .02), M(0x111111), 0, .88, .44)); return g; };
P.toro = (col = 0xd7261e) => { const TH = T(), red = M(col, { roughness: .5 }), blk = M(0x222222); return grp(mesh(new TH.CylinderGeometry(.1, .12, 2, 8), red, -.8, 1, 0), mesh(new TH.CylinderGeometry(.1, .12, 2, 8), red, .8, 1, 0), mesh(new TH.BoxGeometry(2.3, .16, .22), blk, 0, 2.08, 0), mesh(new TH.BoxGeometry(2, .12, .16), red, 0, 1.7, 0)); };
P.chochin = (col = 0xd7261e) => { const TH = T(); return grp(mesh(new TH.SphereGeometry(.3, 12, 10), M(col, { emissive: col, emissiveIntensity: .5, roughness: .6 }), 0, 0, 0, { s: [1, 1.3, 1] }), mesh(new TH.CylinderGeometry(.17, .17, .07, 10), M(0x222222), 0, .38, 0), mesh(new TH.CylinderGeometry(.17, .17, .07, 10), M(0x222222), 0, -.38, 0)); };
P.stall = (col) => { const TH = T(); const g = grp(mesh(new TH.BoxGeometry(2, 1.3, 1.4), M(0xf3e9d2), 0, .65, 0), mesh(new TH.BoxGeometry(1.8, .5, .1), M(0xffd9a0, { emissive: 0xffa040, emissiveIntensity: .3 }), 0, .7, .71)); const r = mesh(new TH.ConeGeometry(1.7, .7, 4), M(col, { roughness: .45 }), 0, 1.65, 0, { r: [0, Math.PI / 4, 0], s: [1, 1, .75] }); g.add(r); g.add(mesh(new TH.BoxGeometry(2.3, .1, 1.7), M(col), 0, 1.32, 0)); return g; };
P.koi = () => { const TH = T(); return grp(mesh(new TH.SphereGeometry(.18, 10, 8), M(0xff7a1a, { roughness: .4, emissive: 0xff5a00, emissiveIntensity: .15 }), 0, 0, 0, { s: [1, .5, 2.2], tint: 1 }), mesh(new TH.ConeGeometry(.12, .25, 4), M(0xffffff, { transparent: true, opacity: .8 }), 0, 0, -.45, { r: [-Math.PI / 2, 0, 0], s: [1, .3, 1] })); };
P.maple = (cols) => P.tree(cols, 0x5b3520, 1.5);
P.bamboo = () => { const TH = T(), g = new TH.Group(); for (let k = 0; k < 7; k++) { const h = 3.5 + (k % 3) * .8, x = Math.cos(k * 2.1) * .5, z = Math.sin(k * 2.1) * .5; g.add(mesh(new TH.CylinderGeometry(.06, .07, h, 6), M(0x7fbf4a, { roughness: .6 }), x, h / 2, z)); g.add(mesh(new TH.IcosahedronGeometry(.45, 0), M(0x5fae3a, { flatShading: true }), x, h, z, { s: [1, .5, 1] })); } return g; };
// casa japonesa sencilla con techo de tejas
P.house = (wall = 0xf3e9d2, roofC = 0x3b4450) => { const TH = T(); const g = grp(mesh(new TH.BoxGeometry(2.4, 1.4, 1.8), M(wall), 0, .7, 0), mesh(new TH.BoxGeometry(2.42, .25, 1.82), M(0x6b4226), 0, .15, 0)); g.add(mesh(new TH.ConeGeometry(1.95, .9, 4), M(roofC, { roughness: .5 }), 0, 1.85, 0, { r: [0, Math.PI / 4, 0], s: [1.15, 1, .85] })); return g; };

// ---------- ayudas para la decoración ----------
TK.put = (S, obj, x, z, ry = 0, dy = 0) => { obj.position.set(x, S.scn.ground(x, z) + dy, z); obj.rotation.y = ry; obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.st.s.add(obj); return obj; };
// mueve el templo y el monje a un lugar elegido (mirando a la casilla del templo)
TK.temple = (S, x, z, sc = 1) => { const sh = S.nodes[S.shrineAt], g = S.scn.ground; if (S.templeObj) { S.templeObj.position.set(x, g(x, z), z); S.templeObj.rotation.y = Math.atan2(sh.x - x, sh.z - z); S.templeObj.scale.setScalar(sc); }
  if (S.monk) { const a = Math.atan2(x - sh.x, z - sh.z), mx = sh.x + Math.sin(a) * 1.9, mz = sh.z + Math.cos(a) * 1.9; S.monk.position.set(mx, Math.max(g(mx, mz), sh.y), mz); S.monk.rotation.y = a + Math.PI; } };
// cielo más saturado y nubes; ajusta la exposición para colores vivos
TK.mood = (st, B, o = {}) => { const s = st.s; if (o.fog) { s.fog.near = o.fog[0]; s.fog.far = o.fog[1]; } st.r.toneMappingExposure = o.exp || 1.12; const sun = s.userData.sun; if (sun && o.sun) sun.color.set(o.sun); };

// ---------- pase «consola» (G.FZ_FX + G.FZ_FX2): templo nuevo, luz por tablero y vida ----------
TK.swap = (S, model) => { const tg = S.templeObj; if (!tg || !model) return; const s = S.st.s; s.children.slice().forEach(o => { const pa = o.geometry && o.geometry.parameters; if (pa && pa.radiusTop === 7 && pa.radiusBottom === 9) s.remove(o); }); tg.children.slice().forEach(c => tg.remove(c)); tg.add(model); tg.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); };
// ¿hay lugar libre para pasto o flores? (lejos de caminos, casillas, agua y zonas reservadas)
TK.free = (S, o = {}) => { const { def, E } = S.scn, N = S.nodes, wl = def.wl, av = o.avoid || [], ce = o.ce || 1.05, cn = o.cn || 1.4;
  return (x, z, h) => { if (h < wl + .18 || Math.hypot(x / (def.rx + 2), z / (def.rz + 2)) > 1) return false; for (const a of av) if (Math.hypot(x - a[0], z - a[1]) < a[2]) return false;
    for (const n of N) if (Math.abs(x - n.x) < cn && Math.abs(z - n.z) < cn && Math.hypot(x - n.x, z - n.z) < cn) return false;
    for (const e of E) if (segD(x, z, e.a.x, e.a.z, e.b.x, e.b.z)[0] < ce) return false; return true; }; };
// árbol nuevo si está FX2; si no, el de siempre
const NEW = () => !!(G.FZ_FX && G.FZ_FX2);
const MOOD = {
  sensoji: { sky: ['#3f9dff', '#a6d8ff', '#fff0d6'], sun: 0xfff0d6, sunI: 2.6, hemi: [0xdff2ff, 0x6f6a48], hemiI: 1.05, fill: 0xa8ccff, fillI: .5, fog: [0xcfe6ff, 62, 170], exp: 1.04, sunPos: [14, 26, 12], glow: [.72, .6] },
  chureito: { sky: ['#2a86f5', '#9cd2ff', '#ffe3ee'], sun: 0xfff3e2, sunI: 2.6, hemi: [0xe2f2ff, 0x6a6448], hemiI: 1.05, fill: 0xb0ccff, fillI: .5, fog: [0xd8eaff, 70, 190], exp: 1.04, sunPos: [-12, 26, 14], glow: [.28, .58] },
  katsuoji: { sky: ['#4f86d6', '#ffc58e', '#ffe5c0'], sun: 0xffd29a, sunI: 2.8, hemi: [0xffe6cc, 0x6a4a2a], hemiI: 1.0, fill: 0x9fb8ff, fillI: .45, fog: [0xffdcb8, 55, 160], exp: 1.03, sunPos: [-16, 21, 12], glow: [.8, .64], sunGlow: 'rgba(255,214,150,.95)', grade: 'linear-gradient(180deg, rgba(255,170,90,.07), rgba(255,120,40,.05))' } };
const TEMPLES = {
  sensoji: () => { const X2 = G.FZ_FX2, g = new (T().Group)(); g.add(X2.hall({ w: 5.6, d: 4, h: 1.8, mokoshi: 1, shachi: 1, roof: 0x46524f, open: 1 })); const lan = X2.chochin(.42); lan.position.set(0, 1.9, 2.25); g.add(lan);
    const pg = X2.pagoda(5, { body: 0xc8202a, roof: 0x3a4444, s: 2.2 }); pg.position.set(6.9, 0, -1.2); g.add(pg); const gt = X2.gate({ w: 3.4, d: 1.5, h: 2.2, roof: 0x3a4444 }); gt.position.set(-6.9, 0, 1.4); gt.rotation.y = .5; const gl = X2.chochin(.45); gl.position.y = 1.2; gt.add(gl); g.add(gt); return g; },
  chureito: () => { const X2 = G.FZ_FX2, g = new (T().Group)(); g.add(X2.pagoda(5, { body: 0xe8453c, roof: 0x34343c, s: 2.6, wall: 0xf6eee0 })); return g; },
  katsuoji: () => { const X2 = G.FZ_FX2, g = new (T().Group)(); g.add(X2.hall({ w: 5, d: 3.6, h: 1.7, post: 0xd7261e, roof: 0x3b3b44, shachi: 1, open: 1 })); return g; } };
// templos con más detalle (fiesta-templos.js) si están cargados
const tpl = (k) => (G.FZ_TEMPLO && G.FZ_TEMPLO[k] && G.FZ_TEMPLO[k]()) || TEMPLES[k]();
// gente del templo en lugares libres cerca de (x, z)
const npcs = (S, list) => list.map(([k, x, z, r, col]) => { const p = TK.spots(S, 1, { area: { x, z, rx: r || 2, rz: r || 2 }, clear: 1.25, minH: S.scn.def.wl + .3 })[0]; return p ? [k, p.x, p.z, R() * 6.28, col] : null; }).filter(Boolean);
const mood = (st, S, B, id, old) => { if (NEW()) G.FZ_FX.mood(st, S, MOOD[id]); else TK.mood(st, B, old); };

// ======================= TABLEROS 1 a 3 =======================
const BD = (id) => G.FZ_BOARDS.find(b => b.id === id), BI = (id) => G.FZ_BOARDS.findIndex(b => b.id === id);
const SAT = { g1: 0x5fc94a, g2: 0x8ade4f, dirt: 0xc9a86a, rock: 0x8c8378, sand: 0xf5d98e, bed: 0x2f9fc8 };

// ---------- 1. Sensō-ji (Asakusa): losas de piedra, calle Nakamise, río Sumida con puente rojo, jardín con cascada ----------
Object.assign(BD('sensoji'), { sky: ['#3aa8ff', '#a9e0ff', '#fff0c8'], ground: 0x5fc94a,
  d: 'Por la puerta del Trueno y la calle Nakamise hasta el gran salón. El río Sumida tiene un puente rojo y el jardín una cascada.', rules: ['La calle Nakamise es el camino corto al templo', 'Desvío por el río Sumida y su puente rojo', 'El templo está arriba de la escalinata'] });
G.FZ_LAYOUT[BI('sensoji')] = () => layout({ n: 24, pat: 'bbebbrbbibbebbrbbebbibbr', start: 0, shrine: 12, kinds: { 9: 'shop' },
  loop: [[0, 15.5], [-9, 15], [-17, 10], [-20.5, 1], [-17, -8], [-9, -12.5], [0, -11.5], [9, -12.5], [15.5, -8], [16.5, 1], [14, 9.5], [8, 15]],
  br: [{ a: 1, b: 10, via: [[-1.5, 7], [-1.5, -1], [-2.5, -6.5]], n: 5, pat: 'sibeb' },
       { a: 17, b: 21, via: [[22, -4], [26, 1], [25.5, 7], [19, 12]], n: 4, pat: 'ebei' }],
  ev: [{ at: 7, ev: 'omikuji', ico: '🎋' }, { br: [1, 1], ev: 'boat', ico: '⛵' }] });
// Kaminarimon junto a la salida. Los paños de celosía se alojan entre
// pilares, dejando libre la casilla a ambos lados de la bifurcación.
const kaminarimon = X => {
  const b = X.B(), red = 0xc52d22, wood = 0x63231d, gold = 0xe9ae45;
  for (const side of [-1, 1]) {
    const x = side * 2.1;
    for (const z of [-.76, .76]) {
      for (const dx of [-.7, .7]) {
        b.add('cyl', x + dx, 2.5, z, .29, 5, .29, red);
        b.add('box', x + dx, .13, z, .46, .26, .46, 0x6d7079);
        b.add('cyl', x + dx, .39, z, .32, .28, .32, 0x343340);
        b.add('cyl', x + dx, .57, z, .32, .075, .32, gold);
      }
      b.add('box', x, .82, z, 1.2, .47, .12, wood);
      for (let i = -2; i <= 2; i++) b.add('box', x + i * .21, 2.16, z, .058, 2.25, .08, red);
      for (const y of [1.1, 2.9, 3.32]) b.add('box', x, y, z, 1.28, .11, .16, red);
      b.add('box', x, 3.44, z, 1.65, .09, .36, 0x394751);
      b.add('box', x, 3.54, z, 1.55, .11, .23, 0x516269);
    }
    const z = side * .76;
    for (const y of [4.52, 4.9]) b.add('box', 0, y, z, 6.2, .22, .23, red);
    for (let k = -5; k <= 5; k++) b.add('box', k * .55, 5.07, z, .16, .18, .44, 0x318474);
    b.add('box', 0, 4.7, z, 1.05, .49, .28, gold);
  }
  X.roof(b, 0, 5.14, 0, 7.2, 3.4, 1.25, { col: 0x2e3a3a, lift: .3, ridge: .9 });
  return b.mesh();
};
G.FZ_SCENE.sensoji = {
  def: { seed: 11, rx: 27, rz: 21, wl: -.35, base: .15, bump: .35, path: 'slab', curb: true, curbCol: 0xb0a99c, stair: 0xc9c2b4, stairTex: 'slab', bridgeCol: 0xe02a1e,
    col: Object.assign({}, SAT), water: 0x1fb0f0,
    hills: [{ x: -1, z: -15, rx: 15, rz: 6.2, h: 1.7, e: .22, n: .05 }, { x: -18, z: -6, rx: 4.6, rz: 4, h: 3.6, e: .5, dome: .6 }, { x: 27, z: 3, rx: 3.5, rz: 7, h: .5, e: .6 }],
    rivers: [{ p: [[23, -30], [22.5, -10], [23, 0], [22.5, 8], [21, 30]], w: 3.2, d: 1 }, { p: [[-15, -2.5], [-20, 2], [-25, 6], [-30, 9]], w: 1.5, d: .6 }],
    pools: [{ x: -13.2, z: -3.2, rx: 3.2, rz: 2.4, y: -.1 }],
    falls: [{ a: [-16.2, -4.9], b: [-14.4, -3.6], w: 1.4, bot: -.1 }] },
  ground(st, S, B) { mood(st, S, B, 'sensoji', { exp: 1.12 }); TK.ground(st, S, B, this.def); },
  decor(st, S, B) { const TH = T(), s = st.s, g = S.scn.ground; R = rng(12); const nw = NEW(), X2 = G.FZ_FX2; if (nw) TK.swap(S, tpl('sensoji')); TK.temple(S, -1, -16.6, 1.05);
    // calle Nakamise: puestos a ambos lados del atajo
    const nk = TK.alongPath(S, 2.4, 1.85, { noStairs: true }).filter(p => p.x > -4.5 && p.x < 1.5 && p.z > -6 && p.z < 13);
    const cols = [0xe0392b, 0xf39c12, 0xe0392b, 0x2e86de]; nk.forEach((p, i) => { const st0 = nw ? G.FZ_FX2.stall(cols[i % 4]) : P.stall(cols[i % 4]); st0.scale.setScalar(.72); TK.put(S, st0, p.x - p.sd * .5, p.z, p.sd > 0 ? Math.PI / 2 : -Math.PI / 2); });
    // puerta del Trueno (Kaminarimon) con el gran farol rojo junto a la salida
    const gate = new TH.Group(); const red = M(0xd42a1e, { roughness: .5 }); [-1.6, 1.6].forEach(x => { const c = new TH.Mesh(new TH.BoxGeometry(.4, 2.6, .4), red); c.position.set(x, 1.3, 0); gate.add(c); });
    const rf = new TH.Mesh(new TH.ConeGeometry(3.1, 1.1, 4), M(0x2e3a3a, { roughness: .5 })); rf.rotation.y = Math.PI / 4; rf.scale.set(.75, .8, .4); rf.position.y = 3.3; gate.add(rf); const bm = new TH.Mesh(new TH.BoxGeometry(4, .5, 1.1), red); bm.position.y = 2.75; gate.add(bm);
    const lan = P.chochin(0xd42a1e); lan.scale.setScalar(2.3); lan.position.y = 1.45; gate.add(lan); const tx = new TH.Mesh(new TH.PlaneGeometry(.7, .9), new TH.MeshBasicMaterial({ map: tex(64, 96, (c) => { c.fillStyle = '#111'; c.font = 'bold 44px serif'; c.textAlign = 'center'; c.fillText('雷', 32, 45); c.fillText('門', 32, 90); }), transparent: true })); tx.position.set(0, 1.45, .71); gate.add(tx);
    // la puerta queda en el atajo: alta y con el paso del centro ancho para que el personaje en su nube pase por dentro (farol colgado arriba)
    if (nw) { gate.children.slice().forEach(c => gate.remove(c)); gate.add(kaminarimon(X2)); const cl = X2.chochin(.4); cl.position.y = 3.95; gate.add(cl); tx.scale.setScalar(.62); tx.position.set(0, 3.95, .43); gate.add(tx); }
    else { gate.children.forEach(c => { if (c.geometry && c.geometry.type === 'BoxGeometry' && c.position.y < 2) { c.scale.y = 1.6; c.position.y = 2.08; } }); bm.position.y = 4.4; rf.position.y = 4.95; lan.scale.setScalar(1.3); lan.position.y = 3.75; tx.scale.setScalar(.6); tx.position.set(0, 3.75, .45); }
    { const e = S.scn.E.find(e => e.b.bri === 0 && e.b.brj === 0); const a = e.a, b = e.b; TK.put(S, gate, (a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z)); }
    // puerta Hōzōmon antes de la escalinata y la pagoda de 5 pisos
    
    // escalinata con faroles y faroles de piedra a los lados del camino
    TK.inst(s, P.lantern(), TK.alongPath(S, 4.2, 1.35, { noStairs: true }).filter((p, i) => i % 3 === 0 && !(p.x > -4.5 && p.x < 1.5 && p.z > -6 && p.z < 13)).map(p => Object.assign(p, { s: .75 })));
    // río Sumida: orilla este con Skytree y ciudad
    const tower = new TH.Group(); const tw = new TH.Mesh(new TH.CylinderGeometry(.25, 1.4, 34, 8), M(0xdfe9f2, { metalness: .4, roughness: .3 })); tw.position.y = 17; tower.add(tw); const dk = new TH.Mesh(new TH.CylinderGeometry(1.6, 1.6, 1.2, 16), M(0x9fb6cc, { metalness: .5 })); dk.position.y = 23; tower.add(dk); const dk2 = dk.clone(); dk2.scale.set(.7, 1, .7); dk2.position.y = 29; tower.add(dk2); tower.position.set(36, -1, -42); s.add(tower);
    
    // casitas de madera en la orilla este
    TK.spots(S, 5, { area: { x: 26.5, z: 2, rx: 2, rz: 7 }, sep: 3, clear: 1.8 }).forEach(p => { const h = nw ? X2.house({ noren: pick([0x2a4a8a, 0x8a2a2a, 0x2a6a4a]) }) : P.house(0xf3e9d2, 0x3b4450); h.scale.setScalar(.8); TK.put(S, h, p.x, p.z, -Math.PI / 2); });
    // árboles: cerezos cerca del camino, pinos y árboles verdes al borde
    const sak = TK.spots(S, 26, { clear: 2.3, sep: 2.6, s0: .8, s1: 1.15, avoid: [[-1, -16, 7], [-.2, 11, 3], [8.5, -17, 3]] }); TK.inst(s, nw ? X2.sakura() : P.tree([0xff9ec4, 0xffb8d4, 0xff86b5]), sak, { occ: 2.4 });
    TK.inst(s, nw ? X2.pine(0x2f7a40) : P.pine(0x2e9a52), TK.spots(S, 16, { clear: 3, sep: 3, avoid: [[-1, -16, 7]], minH: .1 }).filter(p => Math.hypot(p.x / 27, p.z / 21) > .78), { occ: 2.4 });
    TK.inst(s, nw ? X2.bush(0x3fae45, 0xff6aa2) : P.bush(0x3fae45), TK.spots(S, 30, { clear: 1.5, sep: 1.4 })); TK.inst(s, P.flowers([0xffe14a, 0xff5c8a, 0xffffff, 0x9b6bff]), TK.spots(S, 40, { clear: 1.3, sep: 1 }), { shadow: false });
    TK.inst(s, nw ? X2.rocks(0x9a9184) : P.rock(0x9a9184), TK.spots(S, 14, { clear: 1.6, minH: -1 }).concat([[-15, -6.2], [-17.2, -3.5], [-11, -1.6], [-15.6, -1.8]].map(([x, z]) => ({ x, y: g(x, z), z, ry: R() * 6, s: rr(.8, 1.4) }))));
    // peces koi en el estanque del jardín
    const koi = TK.inst(s, P.koi(), [0, 1, 2, 3, 4].map(k => ({ x: 0, y: 0, z: 0, s: .9, col: [0xff6a00, 0xffffff, 0xff3a1a, 0xffc21a, 0xff6a00][k] })), { shadow: false }); const o = new TH.Object3D(), mm = new TH.Matrix4();
    st.upd.push((t) => koi.forEach(im => { for (let k = 0; k < 5; k++) { const a = t * (.35 + k * .05) + k * 1.3; o.position.set(-13.2 + Math.cos(a) * 1.9 * (.6 + k * .08), -.22, -3.2 + Math.sin(a) * 1.3 * (.6 + k * .08)); o.rotation.set(0, -a, 0); o.updateMatrix(); mm.multiplyMatrices(o.matrix, im.userData.base || (im.userData.base = (() => { const b = new TH.Matrix4(); im.getMatrixAt(k, b); return b; })())); im.setMatrixAt(k, o.matrix.clone().multiply(im.userData.loc || (im.userData.loc = new TH.Matrix4()))); } im.instanceMatrix.needsUpdate = true; }));
    // Fuji a lo lejos
    if (G.FZ_PARTS) { } const fj = new TH.Group(); const mt = new TH.Mesh(new TH.ConeGeometry(30, 19, 48, 1, true), M(0x4f6fb0, { roughness: .9 })); mt.position.y = 9.5; fj.add(mt); const sn = new TH.Mesh(new TH.ConeGeometry(10, 6.3, 48), M(0xffffff, { roughness: .7 })); sn.position.y = 16; fj.add(sn); fj.position.set(-45, -2, -110); s.add(fj);
    if (nw) { s.remove(fj); const f2 = X2.fuji(34, 21); f2.position.set(-45, -2, -110); s.add(f2);
      X2.life(st, S, { area: [-28, 28, -22, 22], ok: TK.free(S, { avoid: [[-1, -16.6, 6.8]] }), grass: 5200, ponds: [[-13.2, -3.2, 2, -.1], [22.6, 0, 2.5, -.35]], heron: [[-12, -.45, -2.4, 2.2]], mist: [[-14.4, -.1, -3.6, 1.4]],
        npc: npcs(S, [['v', 19.5, -9, 2.5, 0xd7385e], ['v', -9, 13, 2.5, 0x3d6fd8], ['v', 6, 13, 2.5], ['monk', 3.5, -12.5, 2]]) }); }
  } };

// ---------- 2. Chureito (Arakurayama): pagoda en la cima, escalinata de 398 escalones, lago con pasarelas de madera, cascada ----------
Object.assign(BD('chureito'), { sky: ['#2f9bff', '#9fd8ff', '#ffe0ee'], ground: 0x6fd14a,
  d: 'Sube la montaña de Arakurayama hasta la pagoda roja, con el Fuji detrás. Pasarelas de madera sobre el lago y una cascada en el bosque.', rules: ['Atajo por la gran escalinata (cuesta 5 fichas)', 'Pasarela sobre el lago Kawaguchi', 'Sendero del bosque junto a la cascada'] });
G.FZ_LAYOUT[BI('chureito')] = () => layout({ n: 26, pat: 'bbebrbbibbsbbebbrbbebbibrb', start: 0, shrine: 13, kinds: { 22: 'shop' },
  loop: [[2, 16], [-8, 15.5], [-16, 12], [-21, 4], [-21, -5], [-15, -11], [-7.5, -13], [-1, -15.2], [5.5, -14], [12, -10], [17, -3], [17.5, 6], [12, 13]],
  br: [{ a: 3, b: 11, via: [[-11, 3], [-6, -2.5], [-2.5, -8.5]], n: 4, pat: 'ibeb', cost: 5 },
       { a: 18, b: 23, via: [[22.5, 1], [22, 10], [16, 17]], n: 4, pat: 'ebie' },
       { a: 23, b: 1, via: [[6, 9], [-1, 8], [-6, 10.5]], n: 3, pat: 'bvi' }],
  ev: [{ at: 21, ev: 'ropeway', ico: '🚡' }, { at: 6, ev: 'tub', ico: '💦' }] });
G.FZ_SCENE.chureito = {
  def: { seed: 21, rx: 27, rz: 21, wl: -.35, base: .1, bump: .5, path: 'planks', curb: false, stair: 0xc4bcae, stairTex: 'slab', stairSlope: .26, bridgeCol: 0xe8453c,
    col: Object.assign({}, SAT, { g1: 0x4fc244, g2: 0x9be05a }), water: 0x1aa7ee,
    hills: [{ x: -4, z: -14, rx: 15, rz: 9.5, h: 2.2, e: .55, dome: 3.2, n: .1 }, { x: -2, z: -15, rx: 8, rz: 5, h: 5.2, e: .55, dome: .6 }, { x: -18, z: -4, rx: 6, rz: 9, h: 1.4, e: .7, dome: 1 }],
    rivers: [{ p: [[-10.5, -5.5], [-11.5, 0], [-13, 6], [-14, 11], [-15, 24]], w: 1.6, d: .6 }],
    pools: [{ x: 24.5, z: 4, rx: 4.2, rz: 7, y: -.35 }],
    falls: [{ a: [-10, -7.2], b: [-10.6, -5.2], w: 1.5, bot: -.3, speed: 1.6 }] },
  ground(st, S, B) { mood(st, S, B, 'chureito', { exp: 1.12 }); TK.ground(st, S, B, this.def); },
  decor(st, S, B) { const TH = T(), s = st.s, g = S.scn.ground; R = rng(22); const nw = NEW(), X2 = G.FZ_FX2; if (nw) TK.swap(S, tpl('chureito')); TK.temple(S, -1.5, -18.2, 1.1);
    // Reservar también el tramo entre el embarcadero y la primera casilla.
    const inicio = S.nodes[S.startAt], salida = [inicio.x, inicio.z + 2, 3.6];
    // pasarela: barandal ya incluido. Sakura en la ladera, pinos arriba, bosque junto a la cascada
    { const L = TK.spots(S, 46, { clear: 2.1, sep: 2.3, s0: .85, s1: 1.25, avoid: [[-1.5, -18, 5.5], [2, 16, 2.5], salida] }); S.scn.arboleda = L; if (nw) { TK.inst(s, X2.sakura(), L.filter((p, i) => i % 2), { occ: 2.4 }); TK.inst(s, X2.sakura([0xffb0cf, 0xffc8dc, 0xff96bd, 0xffe0ec]), L.filter((p, i) => !(i % 2)), { occ: 2.4 }); } else TK.inst(s, P.tree([0xff9ec4, 0xffc2da, 0xff7fb0, 0xffe0ec]), L, { occ: 2.4 }); }
    const cedros = TK.spots(S, 18, { clear: 2.4, sep: 2.6, area: { x: -14, z: -1, rx: 9, rz: 11 } });
    S.scn.arboleda = S.scn.arboleda.concat(cedros);
    TK.inst(s, nw ? X2.cedar(0x2a6e43) : P.pine(0x2a8f4e), cedros, { occ: 2.4 });
    TK.inst(s, nw ? X2.bush(0x46b84a, 0xff8ab0) : P.bush(0x46b84a), TK.spots(S, 26, { clear: 1.4, sep: 1.3, llano:true, avoid:[salida] })); TK.inst(s, P.flowers([0xffe14a, 0xff6aa2, 0xffffff, 0xc58bff]), TK.spots(S, 50, { clear: 1.2, sep: .9, llano:true, avoid:[salida] }), { shadow: false });
    TK.inst(s, nw ? X2.rocks(0x8e8478) : P.rock(0x8e8478), TK.spots(S, 18, { clear: 1.5, minH: -1, avoid: [salida] }));
    // torii rojos en la subida y faroles de papel
    TK.inst(s, P.toro(0xe8453c), TK.alongPath(S, 99, 0).length ? S.scn.E.filter(e => e.stairs).map(e => ({ x: lerp(e.a.x, e.b.x, .5), y: Math.min(e.a.y, e.b.y) + .1 + Math.abs(e.b.y - e.a.y) * .45, z: lerp(e.a.z, e.b.z, .5), ry: Math.atan2(e.b.x - e.a.x, e.b.z - e.a.z), s: 2.1 })) : []); // altos: el personaje en su nube pasa por dentro
    const lan = TK.alongPath(S, 4.4, 1.2, { noStairs: true }).filter((p, i) => i % 2 === 0 && (p.z < inicio.z || Math.abs(p.x - inicio.x) > 1.6)); TK.inst(s, P.lantern(), lan.map(p => Object.assign(p, { s: .7 })));
    // Fuji grande detrás, reflejado en el lago
    const fj = new TH.Group(); const mt = new TH.Mesh(new TH.ConeGeometry(42, 26, 64, 1, true), M(0x4a68b8, { roughness: .9 })); mt.position.y = 13; fj.add(mt); const sn = new TH.Mesh(new TH.ConeGeometry(15, 9.4, 64), M(0xffffff, { roughness: .7, emissive: 0xffffff, emissiveIntensity: .1 })); sn.position.y = 21.3; fj.add(sn); fj.position.set(8, -2, -95); s.add(fj);
    if (nw) { s.remove(fj); const f2 = X2.fuji(46, 28); f2.position.set(8, -2, -95); s.add(f2); }
    // barcas en el lago
    [[25.5, 1], [24.5, 7]].forEach(([x, z], k) => { const bt = new TH.Group(); const hl = new TH.Mesh(new TH.BoxGeometry(.9, .35, 2.4), M(0xffffff)); hl.position.y = .1; bt.add(hl); const sw = new TH.Mesh(new TH.ConeGeometry(.6, 1, 4), M(0xffb3c7)); sw.position.set(0, .7, -.6); sw.rotation.y = .78; bt.add(sw); bt.position.set(x, -.35, z); s.add(bt); st.upd.push((t) => { bt.position.y = -.33 + Math.sin(t * 1.3 + k) * .05; bt.rotation.z = Math.sin(t + k) * .05; }); });
    // teleférico Kachi Kachi: estación junto al lago y otra en la cima, con cable y torres
    { const nA = S.nodes[loopAt(S, 21)], nB = S.nodes[loopAt(S, 12)], ax = nA.x + 2.6, az = nA.z + 1, bx = nB.x - 1.2, bz = nB.z - 2.6, ay = g(ax, az), by = g(bx, bz), H0 = 4.2;
      const station = (x, z, y, ry) => { const gq = new TH.Group(); const base = new TH.Mesh(new TH.BoxGeometry(2.2, 1.6, 2.2), M(0xf3e9d2)); base.position.y = .8; gq.add(base); const rf = new TH.Mesh(new TH.BoxGeometry(2.6, .25, 2.6), M(0xd7261e)); rf.position.y = 1.7; gq.add(rf); const tw = new TH.Mesh(new TH.BoxGeometry(.35, H0, .35), M(0x666a70, { metalness: .5, roughness: .4 })); tw.position.y = H0 / 2; gq.add(tw); const wh = new TH.Mesh(new TH.TorusGeometry(.5, .08, 6, 16), M(0x333333)); wh.position.y = H0; gq.add(wh); if (NEW()) { base.visible = rf.visible = false; const hs = G.FZ_FX2.house({ w: 2.3, d: 2.1, h: 1.4, roof: 0xc8302a, wall: 0xf6efe0 }); hs.position.z = .3; gq.add(hs); } TK.put(S, gq, x, z, ry); };
      const ry = Math.atan2(bx - ax, bz - az); station(ax, az, ay, ry); station(bx, bz, by, ry); const pts = []; const NS = 14; for (let k = 0; k <= NS; k++) { const t = k / NS, y = lerp(ay, by, t) + H0 - Math.sin(t * Math.PI) * 1.2 + (t > 0 && t < 1 ? 0 : 0); pts.push(V3(lerp(ax, bx, t), y, lerp(az, bz, t))); }
      for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], c = new TH.Mesh(new TH.CylinderGeometry(.035, .035, a.distanceTo(b), 4), M(0x222222)); c.position.copy(a).add(b).multiplyScalar(.5); c.lookAt(b); c.rotateX(Math.PI / 2); s.add(c); }
      const mid = pts[NS >> 1]; const tw = new TH.Mesh(new TH.BoxGeometry(.3, 1, .3), M(0x666a70, { metalness: .5 })); const my = g(mid.x, mid.z); tw.scale.y = mid.y - my; tw.position.set(mid.x, my + (mid.y - my) / 2, mid.z); s.add(tw);
      // una cabina que sube y baja sola
      const cab = new TH.Group(); const bx2 = new TH.Mesh(new TH.BoxGeometry(1, .9, 1), M(0xffb21a, { roughness: .4 })); bx2.position.y = -1; cab.add(bx2); const ar = new TH.Mesh(new TH.CylinderGeometry(.04, .04, .6, 6), M(0x333333)); ar.position.y = -.3; cab.add(ar); s.add(cab);
      const at = (u) => { const f = u * NS, k = Math.min(NS - 1, Math.floor(f)); return pts[k].clone().lerp(pts[k + 1], f - k); }; st.upd.push((t) => { const u = (Math.sin(t * .25) + 1) / 2; cab.position.copy(at(u)); cab.rotation.y = ry; });
      S.scn.rope = { pts: pts.slice(), to: loopAt(S, 12) }; }
    // casitas del pueblo junto al lago
    TK.spots(S, 4, { area: { x: 8, z: 15, rx: 6, rz: 3 }, sep: 3.2, clear: 1.8, avoid: [salida] }).forEach(p => { const h = nw ? X2.house({ roof: 0x50415a, noren: pick([0x2a4a8a, 0x8a2a2a]) }) : P.house(0xf6efe0, 0x50415a); h.scale.setScalar(.75); TK.put(S, h, p.x, p.z, Math.PI); });
    if (nw) X2.life(st, S, { area: [-28, 28, -22, 22], ok: TK.free(S, { avoid: [[-1.5, -18.2, 4.5], salida] }), grass: 5200, gcols: [0x4fb02e, 0x5cc23a, 0x3f9a28, 0x6fcf44, 0x8ed650], ponds: [[24.5, 4, 3, -.35], [-12, 3, 1.5, -.35]], heron: [[22.8, -.65, 2.2, -1]], mist: [[-10.6, -.3, -5.2, 1.5]],
      npc: npcs(S, [['v', 6, -7, 2.5, 0xd7385e], ['v', 8, 13, 2.5], ['v', 18, 8, 2.5, 0x7c4dff]]) });
  } };

// ---------- 3. Katsuō-ji (Minoh): adoquín, terrazas con escaleras, estanque con puente rojo, cascada de Minoh y cientos de daruma ----------
Object.assign(BD('katsuoji'), { sky: ['#ff8a4a', '#ffc98f', '#fff0d0'], ground: 0xc3d65a,
  d: 'El templo de los miles de darumas de la victoria, en el bosque de arces de Minoh: terrazas con escaleras, el estanque con su puente rojo y la gran cascada.', rules: ['Cuatro cruces con flechas (uno por la montaña)', '⭐ Casillas especiales: darumón rodante, monos ladrones y omikuji', 'Remolinos 🌀 que te hacen retroceder', 'Cientos de darumas por todos lados'] });
G.FZ_LAYOUT[BI('katsuoji')] = () => layout({ n: 28, pat: 'bbrbebvbbsbbrbebbibvbbebrbbi', start: 0, shrine: 14, kinds: { 23: 'shop' },
  loop: [[0, 15.5], [-9, 15], [-16.5, 11], [-21, 3], [-20, -5], [-14.5, -10], [-7, -13], [0, -14.5], [7, -13], [14, -9.5], [19.5, -3], [20.5, 5], [15, 12], [8, 15.5]],
  br: [{ a: 3, b: 11, via: [[-12, 7], [-10, 0], [-7, -6]], n: 4, pat: 'evib' },
       { a: 17, b: 25, via: [[11, -3], [10, 4], [8, 10]], n: 4, pat: 'bsrb' },
       { a: 25, b: 2, via: [[2, 10], [-4, 8.5], [-9, 9]], n: 3, pat: 'ivb' },
       { a: 7, b: 11, via: [[-24.5, -3], [-23, -10], [-17.5, -14]], n: 3, pat: 'ber', cost: 6 }],
  ev: [{ at: 26, ev: 'roll', ico: '🔴' }, { at: 10, ev: 'monkey', ico: '🐒' }, { br: [1, 3], ev: 'omikuji', ico: '🎎' }] });
G.FZ_SCENE.katsuoji = {
  def: { seed: 31, rx: 27, rz: 21, wl: -.35, base: .1, bump: .45, path: 'cobble', curb: true, curbCol: 0x8a7f72, stair: 0xb4aa9a, stairTex: 'cobble', stairSlope: .26, bridgeCol: 0xe0281a,
    col: { g1: 0x9cc43a, g2: 0xd2c63a, dirt: 0xc79a5a, rock: 0x7d7368, sand: 0xe8cf8a, bed: 0x2d8fb0 }, water: 0x20a8e0,
    hills: [{ x: 0, z: -15, rx: 18, rz: 6.5, h: 1.6, e: .3, n: .06 }, { x: 0, z: -17.5, rx: 12, rz: 3.8, h: 3.2, e: .35, n: .05 }, { x: 11.2, z: -11.3, rx: 2.8, rz: 2.7, h: 3, e: .8 }, { x: 19.65, z: -2.66, rx: 2.7, rz: 2.7, h: 2.05, e: .8 }, { x: 19, z: -12, rx: 8, rz: 9, h: 6.5, e: .6, dome: 1.2 }, { x: -21, z: -9, rx: 7, rz: 6, h: 2.2, e: .7, dome: 1.5 }, { x: -10, z: 5, rx: 4, rz: 3, h: .9, e: .6 }],
    rivers: [{ p: [[15.5, -7.5], [14, -2], [15.5, 4], [12, 9.5], [4, 8.5], [-2, 9.5], [-4, 12]], w: 1.7, d: .6 }],
    pools: [{ x: -2.5, z: 10.5, rx: 6.5, rz: 3.2, y: -.35 }],
    falls: [{ a: [16.4, -9.6], b: [15.6, -7.6], w: 1.8, top: 5.6, bot: -.3, speed: 1.8 }] },
  ground(st, S, B) { mood(st, S, B, 'katsuoji', { exp: 1.1, sun: 0xffe2b8 }); TK.ground(st, S, B, this.def); },
  decor(st, S, B) { const TH = T(), s = st.s, g = S.scn.ground; R = rng(32); const nw = NEW(), X2 = G.FZ_FX2; if (nw) TK.swap(S, tpl('katsuoji')); TK.temple(S, 0, -18.4, 1.1);
    // arces rojos y naranjas de Minoh, con darumas escondidos en las ramas
    const mcols = [[0xe8331c, 0xff5a1f, 0xd81e1e], [0xff8a1a, 0xffb020, 0xff6a1a], [0xf2c12e, 0xffd94a, 0xe8a21a]];
    const trees = TK.spots(S, 54, { clear: 2.2, sep: 2.2, s0: .85, s1: 1.25, avoid: [[0, -18.4, 5.5]] }); const groups = [[], [], []]; trees.forEach((p, i) => groups[i % 3].push(p));
    const dar = [], tdar = [], DC = [0xd7261e, 0xd7261e, 0xd7261e, 0xe8331c, 0xffffff, 0xd4a017, 0xff7aa8, 0x2a2a2a];
    groups.forEach((list, k) => { const pr = nw ? X2.maple(mcols[k]) : P.maple(mcols[k]); TK.inst(s, pr, list, { occ: 2.5 }); const top = pr.userData.top;
      list.forEach(p => { const n = 3 + Math.floor(R() * 4); for (let j = 0; j < n; j++) { const b = top[Math.floor(R() * top.length)], a = R() * 6.28, el = rr(.15, .9), rad = b[3] * .95 * p.s; const lx = b[0] * p.s + Math.cos(a) * Math.cos(el) * rad, lz = b[2] * p.s + Math.sin(a) * Math.cos(el) * rad, ly = b[1] * p.s + Math.sin(el) * rad;
        const c = Math.cos(p.ry), sn = Math.sin(p.ry); tdar.push({ x: p.x + lx * c + lz * sn, y: p.y + ly - .12, z: p.z - lx * sn + lz * c, ry: Math.atan2(lx * c + lz * sn, -lx * sn + lz * c), s: rr(.16, .26), col: pick(DC), oc: p }); } }); });
    TK.inst(s, P.daruma(), tdar, { occ: 2.4 });
    // darumas en fila a los lados del camino, en las escaleras y alrededor del templo
    TK.alongPath(S, .75, .95, { jit: .12 }).forEach(p => {
      if (R() >= .82) return;
      const d = { x:p.x, y:p.y + (p.e.stairs ? .1 : 0), z:p.z, ry:rr(-.6,.6), s:rr(.2,.34), col:pick(DC) };
      if (p.e.stairs && S.scn.muros) {
        // El muñeco descansa sobre el pretil real de su peldaño.
        const m = S.scn.muros.find(q => Math.hypot(q.x-p.x,q.z-p.z)<.4);
        if (!m) return;
        d.x = m.x; d.z = m.z; d.y = m.top;
      } else if (S.scn.risco?.(p.x,p.z)) return;
      dar.push(d);
    });
    const plantar = p => {
      p.col = pick(DC);
      if (!S.scn.risco?.(p.x,p.z)) dar.push(p);
    };
    TK.spots(S, 110, { clear: 1.25, sep: .55, area: { x: 0, z: -15.5, rx: 16, rz: 5.5 }, s0: .25, s1: .45 }).forEach(plantar);
    TK.spots(S, 80, { clear: 1.2, sep: .5, s0: .2, s1: .4 }).forEach(plantar);
    // montoncitos de darumas (pirámides) junto a las casillas
    S.nodes.forEach((n, i) => { if (i % 3 || n.br || n.k === 'shrine') return; const nb = S.nodes[n.nx[0]]; const a = Math.atan2(nb.x - n.x, nb.z - n.z) + Math.PI / 2, d = 1.75; const cx = n.x + Math.sin(a) * d, cz = n.z + Math.cos(a) * d, y0 = g(cx, cz);
      const pila = [[0, 0, 0], [.34, 0, 0], [-.34, 0, 0], [0, 0, .3], [.17, .36, .1], [-.17, .36, .1], [0, .72, .05]].map(([x, y, z]) => ({ x: cx + x * Math.cos(a) + z * Math.sin(a), y: y0 + y, z: cz - x * Math.sin(a) + z * Math.cos(a), ry: a - Math.PI / 2 + rr(-.3, .3), s: .34, col: pick(DC) }));
      if (!S.scn.risco || pila.slice(0,4).every(p =>
        !S.scn.risco(p.x,p.z) && Math.abs(g(p.x,p.z)-y0)<.13)) dar.push(...pila);
    });
    // los darumas miran hacia el camino más cercano o al frente
    dar.forEach(d => { if (d.ry == null) d.ry = R() * 6.28; }); TK.inst(s, P.daruma(), dar); S.darumaCount = dar.length + tdar.length;
    // faroles de piedra y estanque con koi
    TK.inst(s, P.lantern(), TK.alongPath(S, 5, 1.6, { noStairs: true }).filter((p, i) => i % 2 === 0).map(p => Object.assign(p, { s: .75 })));
    TK.inst(s, nw ? X2.bush(0xa0a83a, 0xe8331c) : P.bush(0x9cb83a), TK.spots(S, 20, { clear: 1.5, sep: 1.4, llano:true })); TK.inst(s, nw ? X2.rocks(0x8a8076) : P.rock(0x8a8076), TK.spots(S, 16, { clear: 1.5, minH: -1 }));
    TK.inst(s, nw ? X2.pine(0x3a6a34) : P.pine(0x3a7d3e), TK.spots(S, 12, { clear: 2.6, sep: 3, area: { x: 19, z: -12, rx: 7, rz: 8 } }));
    const kp = [0, 1, 2, 3, 4, 5].map(k => ({ x: 0, y: 0, z: 0, s: .9, col: [0xff6a00, 0xffffff, 0xff3a1a, 0xffc21a, 0xff6a00, 0xffffff][k] })); const koi = TK.inst(s, P.koi(), kp, { shadow: false }); const o = new TH.Object3D(), locs = koi.map(im => { const m = new TH.Matrix4(); im.getMatrixAt(0, m); const p = new TH.Vector3(), q = new TH.Quaternion(), sc = new TH.Vector3(); m.decompose(p, q, sc); return null; });
    // la puerta del templo con muchos darumas y la gran pagoda roja
    const pg = nw ? X2.pagoda(3, { body: 0xd7261e, roof: 0x3b3b44, s: 2.4 }) : G.FZ_PARTS.pagoda(3, 0xd7261e, 0x3b3b44, 1); TK.put(S, pg, -10.5, -16.5, .2);
    
    // montañas de Minoh al fondo, en otoño
    if (nw) [[-30, -60, 30], [10, -70, 38], [45, -55, 26], [-60, -40, 22]].forEach(([x, z, r], k) => { const mt = G.FZ_FX2.mount(r * 1.15, r * .45, k % 2 ? [0xb8462a, 0xd9752e, 0xe8a030, 0x7a7a3a, 0xc4542a] : [0xc4542a, 0xe0902e, 0x8a8a3a, 0xd9752e]); mt.position.set(x * 1.6, -2.5, z * 1.8); s.add(mt); });
    else [[-30, -60, 30, 0xc4542a], [10, -70, 38, 0xd9752e], [45, -55, 26, 0xb8462a], [-60, -40, 22, 0xe0902e]].forEach(([x, z, r, c]) => { const h = new TH.Mesh(new TH.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(c, { roughness: 1, flatShading: true })); h.scale.y = .32; h.position.set(x * 1.4, -2, z * 1.5); s.add(h); });
    // nado de los koi
    const kt = koi; st.upd.push((t) => { kt.forEach((im, mi) => { if (!im.userData.loc) { im.userData.loc = []; for (let k = 0; k < 6; k++) { const m = new TH.Matrix4(); im.getMatrixAt(k, m); im.userData.loc.push(m); } } for (let k = 0; k < 6; k++) { const a = t * (.3 + k * .05) + k * 1.1; o.position.set(-2.5 + Math.cos(a) * 4 * (.5 + k * .07), -.55, 10.5 + Math.sin(a) * 1.8 * (.5 + k * .07)); o.rotation.set(0, -a, 0); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(k, o.matrix.clone().multiply(im.userData.loc[k])); } im.instanceMatrix.needsUpdate = true; }); });
    if (nw) X2.life(st, S, { area: [-28, 28, -22, 22], ok: TK.free(S, { avoid: [[0, -18.4, 4.8]] }), grass: 4800, gcols: [0x9ab83a, 0xb8b440, 0x7fa636, 0xc9b64a, 0x8fae3a], fcols: [0xe8331c, 0xe8331c, 0xffffff, 0xffd23a], bf: 4, ponds: [[-2.5, 10.5, 3.5, -.35]], heron: [[-7.5, -.65, 11.2, 1], [-5.2, -.65, 11.6, -2.4]], mist: [[15.6, -.3, -7.6, 1.8]],
      npc: npcs(S, [['monk', 3.5, -15, 2], ['v', -6, -13, 2.5, 0x3d6fd8], ['v', 8, 12, 2.5]]) });
    // grullas de corona roja que vuelan alto sobre el templo (fiesta-aves.js)
    if (nw && G.FZ_FX && G.FZ_FX.cranesSky) G.FZ_FX.cranesSky(st, 3, 0, -2, 17, 12.5);
  } };

G.FZ_SCENE.sensoji.leaves = [0xffb7d0, 0xff9ec4, 0xffd6e6, 0xffffff]; G.FZ_SCENE.chureito.leaves = [0xffb7d0, 0xff9ec4, 0xffd6e6];
G.FZ_SCENE.katsuoji.leaves = [0xe8331c, 0xff6a1a, 0xffb020, 0xd81e1e, 0xf2c12e];

// ======================= CASILLAS ESPECIALES ⭐ (algo pasa en el tablero) =======================
const V3 = (x, y, z) => new (T().Vector3)(x, y, z);
// Una sola malla instanciada por viaje. El avance del recorrido dirige toda la coreografía.
const hito = (st, tipo) => {
  if (!tipo || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null;
  const TH = T(), xyz = [], rgb = [], farol = tipo === 'farol', ave = tipo === 'grulla';
  const tri = (a,b,c,tinta) => {
    xyz.push(...a,...b,...c);
    const col = new TH.Color(tinta);
    for (let i=0;i<3;i++) rgb.push(col.r,col.g,col.b);
  };
  if (farol) {
    // Papel plegado, aros lacados y borla.
    const perfil = [[-.65,.06],[-.44,.045],[-.44,.22],[-.36,.22],[-.24,.34],[.24,.34],[.36,.22],[.44,.22],[.44,0]];
    const tintas = [0xeb3625,0xffdb62,0x602035,0xff8034,0xffe673,0xffa62e,0x782137,0xfac355];
    const punto = ([y,r],i) => [r*Math.sin(i*Math.PI/4),y,r*Math.cos(i*Math.PI/4)];
    for (let i=0;i<8;i++) perfil.slice(1).forEach((fila,k)=>{
      const a=punto(perfil[k],i), b=punto(perfil[k],i+1), c=punto(fila,i), d=punto(fila,i+1);
      const tinta = k===4 && i%2 ? 0xffbb4b : tintas[k];
      tri(a,b,c,tinta);
      if (fila[1]) tri(c,b,d,tinta);
    });
  } else if (ave) {
    const pecho=[.32,0,0], cola=[-.96,.32,0], lomo=[-.12,.2,0], nuca=[.55,.5,0];
    for (const lado of [-1,1]) {
      const ala=[-.46,.64,lado*.96], borde=[-.5,.08,lado*.21];
      tri(pecho,cola,borde,0xf3ad50);
      tri(pecho,lomo,ala,0xfffce5);
      tri(ala,lomo,borde,0xffd169);
      tri(lomo,borde,cola,0xfff6dc);
    }
    tri(lomo,pecho,nuca,0xfff9ea);
    tri(nuca,[.46,.31,0],[.87,.35,0],0xe93c2c);
  } else {
    // Arces con nervio central en relieve.
    const pie=[0,-.21,0];
    for(let i=-3;i<=3;i++){
      const punta = (a,r)=>[r*Math.sin(a*.63),r*Math.cos(a*.63)-.1,0];
      const p=punta(i,.53-Math.abs(i)*.08); p[2]=.12;
      tri(pie,punta(i-.5,.16),p,i%2?0xffcc3d:0xff7824);
      tri(pie,p,punta(i+.5,.16),i%2?0xff8315:0xce2422);
    }
    tri([-.04,-.12,0],[.04,-.12,0],[0,-.44,0],0xff9536);
  }
  const geo = new TH.BufferGeometry();
  geo.setAttribute('position',new TH.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new TH.Float32BufferAttribute(rgb,3));
  const mat = new TH.MeshBasicMaterial({vertexColors:true,side:TH.DoubleSide});
  const mesh = new TH.InstancedMesh(geo,mat,farol?10:ave?7:30), o = new TH.Object3D();
  mesh.name='fz-hito'; mesh.frustumCulled=false; mesh.visible=false;
  st.s.add(mesh);
  return {
    frame(pos,q){
      const t=(q-.12)/.76;
      mesh.visible=t>0 && t<1;
      if(!mesh.visible) return;
      mesh.position.copy(pos);
      for(let i=0;i<mesh.count;i++){
        const lado=i%2?1:-1, n=i>>1, fase=t*6+i*2.4;
        const u=Math.max(0,Math.min(1,(t-(i%5)*.06)/.76));
        const s=Math.min(1,u*6,(1-u)*6);
        if(farol){
          o.position.set(lado*(1.9+n*.69+.36*Math.sin(fase)),u*(3+n%3)-.3,2*Math.cos(i*4)+1-u*3);
          o.rotation.set(.1*Math.sin(fase),fase*.25,.12*Math.cos(fase));
          o.scale.setScalar(s*(.76+.15*(i%3)));
        } else if(ave){
          const batir=Math.sin(fase*2.2);
          o.position.set((t-.5)*16+2.4-n*1.57,3.65-n*.24+.16*batir,i?lado*(n+1)*.89:0);
          o.rotation.set(.26*batir,.32,.12*Math.cos(fase));
          o.scale.set(s,s*(1+.25*batir),s);
        } else {
          const arco=Math.sin(u*Math.PI);
          o.position.set(lado*(1.45+u*(1.7+i%4)),arco*(1.1+i%5*.69),Math.cos(i)*2.3);
          o.rotation.set(fase*1.2,fase,fase*.7);
          o.scale.setScalar(s*(.55+i%3*.18));
        }
        o.updateMatrix(); mesh.setMatrixAt(i,o.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){st.s.remove(mesh); mesh.dispose(); geo.dispose(); mat.dispose();}
  };
};
// lleva al jugador por una ruta (en barca, teleférico, tina…) y lo deja en la casilla «to»
const ride = async (A, i, pts, veh, to, ms, seat = .3, tipo) => { const S = A.S, st = S.st, o = S.pl[i].obj; pts = [o.position.clone()].concat(pts); if (veh) { veh.traverse(m => { if (m.isMesh) m.castShadow = true; }); st.s.add(veh); }
  const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + pts[k].distanceTo(pts[k - 1])); const tot = L[L.length - 1] || 1;
  const at = (u) => { const d = u * tot; let k = 1; while (k < L.length - 1 && L[k] < d) k++; const t = (d - L[k - 1]) / ((L[k] - L[k - 1]) || 1); return [pts[k - 1].clone().lerp(pts[k], t), pts[k].clone().sub(pts[k - 1])]; };
  try {
    const fx = hito(st,tipo), soltar=veh?.userData.ola && G.FZ_MIYAJIMA?.aBordo?.(o);
    try {
      await st.tween(ms, (q) => { const [pos, dir] = at(q);
        const ola=veh?.userData.ola;
        if(ola)dir.copy(at(Math.min(1,q+.047))[0]).sub(at(Math.max(0,q-.047))[0]);
        const ry = Math.atan2(dir.x, dir.z);
        if (veh) {
          if(ola){
            const fuerza=Math.sin(q*Math.PI);
            pos.y+=.056*Math.sin(q*29)*fuerza;
            veh.rotation.z=.035*Math.sin(q*18)*fuerza;
            ola(5.35*q,fuerza);
          }
          veh.position.copy(pos);veh.rotation.y=ry;
        }
        o.position.copy(pos);o.position.y+=veh?seat:0;o.rotation.y=ry;
        if(ola){
          const dx=Math.sin(ry),dz=Math.cos(ry);
          o.position.x+=dx*.81;o.position.z+=dz*.81;
          const toma=Math.sin(q*Math.PI);
          // Tres cuartos de proa, con el techo de la cabina detrás del viajero.
          const angulo=ry+.88;
          st.look(o.position.clone().add(V3(0,.64,0)),
            12+(Math.cos(angulo)*9-12)*toma,8-3.7*toma,Math.sin(angulo)*9*toma);
          o.rotation.y+=.64*toma;
        }else st.look(o.position.clone(),12,8);
        fx?.frame(o.position,q);
      }, (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    } finally { soltar?.();fx?.dispose(); }
    // Al bajar del vehículo se conserva el salto normal y sus saludos.
    const p = S.pl[i], desde = o.position.clone(), hasta = S.pts[to].clone().setY(A.tileY(to)+.3);
    const estrella = G.FZ_ESTRELLA?.transporte?.(st, desde, hasta, 0xffb082);
    const seguir = () => estrella.frame(o.position);
    if (estrella) st.upd.push(seguir);
    p.hist = [];
    try { await A.hopTo(i, to, true); }
    finally {
      const j = st.upd.indexOf(seguir);
      if (j >= 0) st.upd.splice(j, 1);
      estrella?.dispose();
    }
    p.pos = to;
    if (veh) await st.tween(400, k => veh.scale.setScalar(1 - k * .95));
  } finally {
    // Barco, cabina y tina se construyen para este viaje y no se reutilizan.
    if (veh) {
      st.s.remove(veh);
      veh.traverse(obj => {
        obj.geometry?.dispose();
        obj.material?.dispose();
      });
    }
  }
  A.placeAll(); A.focus(i);
};
const nodeOf = (S, pred) => S.nodes.findIndex(pred);
const loopAt = (S, k) => { let a = S.startAt; for (let j = 0; j < k; j++) a = S.nodes[a].nx[0]; return a; };
// La estrella termina el movimiento. Importa el sentido del próximo dado
// de este viajero, incluso si el efecto de reversa vence al acabar su turno.
// En reversa seguimos la vía principal desde el templo, nunca los índices
// de las casillas (en Shibuya el recorrido cruza el inicio).
TK.antesDelTemplo = (S, i, normal, pasos = 1) => {
  if (!(G.FZ_REVES?.proxima?.(S, i) ?? S.rev)) return normal;
  const templo = S.shrineAt ?? S.shrine;
  let k = templo;
  for (let j = 0; j < pasos; j++) {
    k = S.nodes[k]?.nx?.[0];
    if (!S.nodes[k] || k === templo) return normal;
  }
  return k;
};
const EV = {};
// omikuji: la varita de la suerte (Sensō-ji) o el darumita con papelito (Katsuō-ji)
EV.omikuji = async (i, A, n) => { const S = A.S, p = S.pl[i], dar = n.ico === '🎎'; A.focus(i, 6, 8);
  const F = [['大吉', '¡Gran suerte!', 10, 2], ['中吉', 'Buena suerte', 6, 3], ['小吉', 'Un poco de suerte', 4, 3], ['末吉', 'La suerte llegará después', 2, 2], ['凶', 'Mala suerte… la amarras en el árbol para que se quede ahí', -3, 2]];
  let r = Math.random() * 12, f = F[0]; for (const x of F) { r -= x[3]; if (r <= 0) { f = x; break; } }
  await A.banner(dar ? `🎎 <b>Omikuji de daruma</b><small>${p.name} escoge un darumita: ¡trae un papelito adentro!</small>` : `🎋 <b>Omikuji</b><small>${p.name} agita la caja de varitas de la suerte…</small>`, 1500); A.act(p.obj, 'jump', 1); A.sfx.event && A.sfx.event();
  S.st.burst(p.obj.position.clone().setY(p.obj.position.y + 2), f[2] > 0 ? ['#ffd45a', '#fff', '#ff6a8a'] : ['#7a7a9a', '#bbb'], 36, { spd: 4 });
  await A.banner(`<b style="font-size:1.7em">${f[0]}</b><small>${f[1]} · ${f[2] > 0 ? '+' : ''}${f[2]} 🎉</small>`, 1900, f[2] < 0 ? 'bad' : ''); A.addF(i, f[2]); A.act(p.obj, f[2] > 0 ? 'cheer' : 'fall', 1.6); await A.sleep(400); };
// barca por el río Sumida y por el mar, rodeando el templo (Sensō-ji)
EV.boat = async (i, A) => {
  const S = A.S, wl = S.scn.def.wl, normal = loopAt(S, 10);
  if(G.FZ_MIYAJIMA && !S.test){
    try{if(await G.FZ_MIYAJIMA.cruzar(i,A))return;}
    catch(err){console.warn('Travesía',err);if(S.pl[i].selloMiyajima)return;}
    if(S.st.dead || G._fz()!==S)return;
  }
  const to = TK.antesDelTemplo(S, i, normal, 2);
  await A.banner('<b>Barca del río Sumida</b><small>A dos pasos del templo · +3 fichas</small>',1550,'gold nb');
  if(S.st.dead)return;
  const b=G.FZ_MIYAJIMA?.barca() || P.chochin(0xd7261e);
  // Atracar frente a la orilla de destino para no saltar por encima del templo.
  const llegada = to === normal ? [[10, -24.5], [-4, -24.5], [-14, -21]]
    : [[17, -23.5], [11, -24.5], [S.nodes[to].x, -21]];
  const pts = [[23, 2], [23, -8], [22, -20], ...llegada].map(([x, z]) => V3(x, wl, z));
  await ride(A, i, pts, b, to, 5350, .45, "farol");
  if (!S.st.dead) A.addF(i, 3);
};
// teleférico Kachi Kachi: de la orilla del lago a la cima (Chureito)
EV.ropeway = async (i, A) => { const S = A.S, TH = T(), R0 = S.scn.rope; if (!R0) return; const to = TK.antesDelTemplo(S, i, R0.to);
  await A.banner(`<b>¡Teleférico Kachi Kachi!</b><small>Subes a la cima, a un paso del templo</small>`, 1900);
  const cab = new TH.Group(); const bx = new TH.Mesh(new TH.BoxGeometry(1.4, 1.2, 1.4), M(0xffb21a, { roughness: .4 })); bx.position.y = -1.4; cab.add(bx); const win = new TH.Mesh(new TH.BoxGeometry(1.42, .5, 1.2), M(0x9fe0ff, { roughness: .1, metalness: .3 })); win.position.y = -1.2; cab.add(win); const rf = new TH.Mesh(new TH.BoxGeometry(1.5, .15, 1.5), M(0x7a4a26)); rf.position.y = -.75; cab.add(rf); const arm = new TH.Mesh(new TH.CylinderGeometry(.05, .05, .75, 6), M(0x333333)); arm.position.y = -.37; cab.add(arm);
  await ride(A, i, R0.pts.map(v => v.clone()), cab, to, 6000, -1.95, "grulla"); };
// tina de madera por el río (Chureito): la corriente te regresa, pero encuentras fichas
EV.tub = async (i, A) => { const S = A.S, TH = T(), wl = S.scn.def.wl, to = loopAt(S, 2);
  await A.banner(`💦 <b>¡Splash!</b><small>Te subes a una tina de madera y la corriente del río te lleva… ¡y encuentras fichas en el agua!</small>`, 2000);
  const tub = new TH.Group(); const t0 = new TH.Mesh(new TH.CylinderGeometry(1, .8, .6, 20, 1, true), M(0x9a6a3a, { roughness: .7, side: 2 })); t0.position.y = .1; tub.add(t0); const bt = new TH.Mesh(new TH.CircleGeometry(.8, 20), M(0x7a4a26)); bt.rotation.x = -Math.PI / 2; bt.position.y = -.18; tub.add(bt); const band = new TH.Mesh(new TH.TorusGeometry(.95, .05, 6, 24), M(0x333333)); band.rotation.x = Math.PI / 2; band.position.y = .25; tub.add(band);
  const pts = [[-13, 6], [-14, 11], [-14.6, 17]].map(([x, z]) => V3(x, wl, z)); await ride(A, i, pts, tub, to, 4200, .05); A.addF(i, 6); };
// darumón gigante que rueda por la ladera y tumba a quien esté en el camino (Katsuō-ji)
EV.roll = async (i, A) => { const S = A.S, st = S.st, TH = T(), p = S.pl[i]; const path = []; for (let k = 15; k <= 22; k++) path.push(loopAt(S, k));
  await A.banner(`🔴 <b>¡El darumón de la victoria!</b><small>${p.name} empuja un daruma gigante desde el templo… ¡cuidado abajo!</small>`, 1900);
  const d = P.daruma(); d.scale.setScalar(3.2); const holder = new TH.Group(); holder.add(d); d.position.y = -1.6 * 1.1; const inner = new TH.Group(); inner.add(d); inner.position.y = 1.7; holder.add(inner); holder.traverse(m => { if (m.isMesh) m.castShadow = true; }); st.s.add(holder);
  const P0 = S.pts[path[0]]; holder.position.set(P0.x, P0.y, P0.z); const hit = new Set();
  const fx=hito(st,'arce'); let angle=0;
  try {
    for (let k = 1; k < path.length; k++) { const a = S.pts[path[k - 1]], b = S.pts[path[k]], ry = Math.atan2(b.x - a.x, b.z - a.z); holder.rotation.y = ry; sfxRoll(A);
      const spin = Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/1.7;
      await st.tween(520, (q) => { holder.position.lerpVectors(a, b, q); holder.position.y += Math.abs(Math.sin(q * Math.PI)) * .5; inner.rotation.x = angle + q*spin; fx?.frame(holder.position,(k-1+q)/(path.length-1)); st.look(holder.position.clone(), 13, 9); }, (t) => t);
      angle += spin;
      S.pl.forEach((q, j) => { if (j !== i && q.pos === path[k] && !hit.has(j)) { hit.add(j); st.burst(q.obj.position.clone().setY(q.obj.position.y + 1.2), ['#d7261e', '#ffd45a', '#fff'], 40, { spd: 6 }); A.act(q.obj, 'fall', 2); A.addF(j, -5); } }); }
  } finally { fx?.dispose(); }
  await st.tween(500, (q) => { holder.scale.setScalar(1 - q * .95); }); st.s.remove(holder);
  A.focus(i, 6, 8); await A.banner(hit.size ? `💥 <b>¡Tumbó a ${hit.size}!</b><small>Cada uno pierde 5 🎉 · ${p.name} gana 5 🎉</small>` : `🔴 <b>No tumbó a nadie</b><small>${p.name} gana 5 🎉 por el esfuerzo</small>`, 1800); A.addF(i, 5); A.act(p.obj, 'cheer', 1.6); };
const sfxRoll = (A) => { try { A.sfx.land && A.sfx.land(); } catch (e) { } };
// monos de Minoh: un mono se roba fichas del más rico y te las trae
EV.monkey = async (i, A) => { const S = A.S, st = S.st, TH = T(), p = S.pl[i]; const others = S.pl.map((q, j) => j).filter(j => j !== i && S.pl[j].f > 0).sort((a, b) => S.pl[b].f - S.pl[a].f); const v = others[0];
  await A.banner(`🐒 <b>¡Los monos de Minoh!</b><small>Un mono travieso va a robar fichas para ${p.name}…</small>`, 1800);
  if (v == null) { await A.banner(`🐒 Nadie tiene fichas… el mono se va a comer castañas`, 1500); return; }
  // el mono de Minoh es un personaje 3D con esqueleto (fiesta-gente.js); si no carga, el de antes
  let mk = G.FZ_GENTE ? await G.FZ_GENTE.load('mono', 1.15).catch(() => null) : null; const m3 = !!mk; if (!mk) {
  const fur = M(0x8a5a32, { roughness: .8 }), face = M(0xf2a0a0, { roughness: .6 }); mk = new TH.Group(); const body = new TH.Mesh(new TH.SphereGeometry(.4, 14, 10), fur); body.scale.y = 1.2; body.position.y = .5; mk.add(body); const hd = new TH.Mesh(new TH.SphereGeometry(.3, 14, 10), fur); hd.position.y = 1.15; mk.add(hd); const fc = new TH.Mesh(new TH.SphereGeometry(.22, 12, 8), face); fc.scale.z = .5; fc.position.set(0, 1.12, .2); mk.add(fc); [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.SphereGeometry(.035, 6, 4), M(0x111111)); e.position.set(x * .08, 1.18, .31); mk.add(e); const ear = new TH.Mesh(new TH.SphereGeometry(.1, 8, 6), face); ear.position.set(x * .3, 1.18, 0); mk.add(ear); }); const tail = new TH.Mesh(new TH.TorusGeometry(.3, .05, 6, 12, Math.PI * 1.4), fur); tail.position.set(0, .5, -.4); mk.add(tail); }
  mk.traverse(m => { if (m.isMesh) m.castShadow = true; }); st.s.add(mk); if (m3) mk.userData.act('jump', 1); const q = S.pl[v].obj.position, me = p.obj.position; const from = q.clone().add(V3(6, 4, 2));
  const jump = (a, b, ms, h) => st.tween(ms, (k) => { mk.position.lerpVectors(a, b, k); mk.position.y += Math.sin(k * Math.PI) * h; mk.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); st.look(mk.position.clone(), 10, 7); });
  await jump(from, q.clone().add(V3(.8, 0, .6)), 900, 3); const n = Math.min(6, S.pl[v].f); mk.userData.h = 1.1; if (m3) { mk.userData.act('cheer', 1.6); mk.userData.mood && mk.userData.mood('happy', 2); } // Mario: las monedas pasan de quien pierde al mono y del mono a quien gana
  if (A.flowF) await A.flowF(v, null, n, { dst: mk, cam: false }); else { A.act(S.pl[v].obj, 'fall', 1.5); A.addF(v, -n); } await A.sleep(300);
  await jump(mk.position.clone(), me.clone().add(V3(.8, 0, .6)), 1300, 5); if (A.flowF) await A.flowF(null, i, n, { src: mk, cam: false }); else A.addF(i, n); A.act(p.obj, 'cheer', 1.6); await A.banner(`🐒 <b>¡El mono le robó ${n} 🎉 a ${S.pl[v].name}!</b><small>y se las dio a ${p.name}</small>`, 1700);
  await jump(mk.position.clone(), mk.position.clone().add(V3(-6, 3, -4)), 800, 3); st.s.remove(mk); };
['sensoji', 'chureito', 'katsuoji'].forEach(id => { G.FZ_SCENE[id].event = (i, A, n) => (EV[n.ev] || EV.omikuji)(i, A, n); });
Object.assign(BD('sensoji'), { bevTxt: 'Las casillas <b>⭐ especiales</b> hacen que algo pase en el tablero: el <b>omikuji 🎋</b> te da tu suerte, y la <b>barca ⛵</b> del río Sumida te lleva por el mar hasta cerca del templo.' });
Object.assign(BD('chureito'), { bevTxt: 'Casillas <b>⭐ especiales</b>: el <b>teleférico 🚡</b> te sube volando a la cima, y en el río la <b>tina de madera 💦</b> te arrastra corriente abajo… pero encuentras fichas.' });
Object.assign(BD('katsuoji'), { bevTxt: 'Casillas <b>⭐ especiales</b>: el <b>darumón 🔴</b> rueda por la ladera y tumba a quien esté abajo, los <b>monos de Minoh 🐒</b> roban fichas para ti, y el <b>omikuji de daruma 🎎</b> te dice tu suerte.' });
BD('sensoji').rules.push('⭐ Casillas especiales: omikuji y barca del río'); BD('chureito').rules.push('⭐ Casillas especiales: teleférico y tina del río');
})();
