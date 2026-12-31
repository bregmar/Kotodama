// Kotodama: acabado de juguete para los tableros de la Fiesta (G.FZ_PULIDO).
// Se llama una vez al armar el tablero: casillas gruesas con borde redondeado y esmalte propio del lugar,
// copas de árboles, arbustos y rocas con sombreado suave (sin facetas), destellos sobre las casillas especiales
// y casillas que respiran. Todo con mallas compartidas: casi no suma draw calls (pensado para iPad).
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzPul === '0'; } catch (e) { return false; } };

// ---------- torno: perfil [r, y, color] girado (normales analíticas, sin costura) ----------
const lathe = (prof, seg = 48) => { const TH = T(), pos = [], nor = [], col = [], idx = [], n = prof.length;
  // normal 2D de cada punto del perfil (promedio de los dos tramos vecinos)
  const n2 = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)]; let dr = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dr, dy) || 1; return [dy / L, -dr / L]; });
  for (let s = 0; s <= seg; s++) { const a = s / seg * Math.PI * 2, c = Math.cos(a), si = Math.sin(a);
    prof.forEach((p, i) => { pos.push(p[0] * c, p[1], p[0] * si); nor.push(n2[i][0] * c, n2[i][1], n2[i][0] * si); const k = p[2] || [1, 1, 1]; col.push(k[0], k[1], k[2]); }); }
  for (let s = 0; s < seg; s++) for (let i = 0; i < n - 1; i++) { const a = s * n + i, b = (s + 1) * n + i; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
// el perfil va de abajo/afuera hacia arriba/adentro: así las caras y normales miran hacia afuera

const C3 = (hex) => { const c = new (T().Color)(hex); return [c.r, c.g, c.b]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GC = {};
// Canto de laca, filete dorado y corona de marfil. El dibujo circular
// se proyecta desde arriba, sin costura y con el mismo ancho relativo en el templo.
const baseGeo = (big) => {
  const id = 'b' + big;
  if (GC[id]) return GC[id];
  const perfil = [
    [0,-.17,0x36233f],[1.1,-.17,0x36233f],[1.16,-.06,0x562749],
    [1.17,.024,0x913441],[1.2,.055,0xe47929],[1.2,.095,0xffd46a],
    [1.175,.135,0xfff2ba],[1.12,.196,0xfffcf3],[1.04,.217,0xffffff],
    [.89,.217,0xffffff],[0,.217,0xffffff]
  ];
  const g = lathe(perfil.map(([r,y,k]) => [r * big,y,C3(k)]), 44);
  const a = g.attributes.position, uv = new Float32Array(a.count * 2);
  for (let i = 0; i < a.count; i++) {
    uv[2*i] = .5 + a.getX(i) / (2.4 * big);
    uv[2*i+1] = .5 + a.getZ(i) / (2.4 * big);
  }
  g.setAttribute('uv', new (T().Float32BufferAttribute)(uv,2));
  return GC[id] = g;
};
// Laca, esmalte, metal y acento de cada lugar. El marco identifica el mapa,
// la cara del centro sigue indicando qué sucede cuando se pisa la casilla.
const lacas = {
  sensoji:    ['#8b1e30','#dd4b38','#ffdb7e','#fff4d8'],
  chureito:   ['#313e87','#4867bf','#ffe5bc','#ffa0c4'],
  katsuoji:   ['#5c1822','#ad3825','#ffcc61','#ff8651'],
  kinkakuji:  ['#074e51','#0c8580','#ffcf55','#fffbbe'],
  ginkakuji:  ['#25456b','#5388a8','#defaff','#8bf2e5'],
  yasaka:     ['#552155','#9c3273','#ffce6b','#ff9b86'],
  nara:       ['#1c4b44','#318769','#ffde90','#e0ff96'],
  shibuya:    ['#21154e','#483899','#8ffaff','#ff70cf'],
  kasuga:     ['#2c174f','#564083','#ffd387','#ff984b'],
  zojoji:     ['#1d315b','#4262a6','#d6f4ff','#ffb498']
};
// Motivos de 30 px sobre el anillo de 36 px. Las siluetas cerradas conservan
// la forma con los mipmaps, sin trazos subpíxel que centelleen al girar.
const insignia = (g, id, oro, acento) => {
  const pintar = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  const flor = (n, c) => {
    g.save();
    for (let k = 0; k < n; k++) {
      pintar('M0 1Q-12-9-3-15L0-12 3-15Q12-9 0 1', c);
      g.rotate(2*Math.PI/n);
    }
    g.restore();
    g.fillStyle = oro; g.beginPath(); g.arc(0,0,4,0,Math.PI*2); g.fill();
  };
  switch (id) {
    case 'chureito': // Fuji nevado
      pintar('M-21 10L-6-12H6L21 10Z',oro);
      pintar('M-21 10L-9-3 -5 2 0-2 5 3 9-3 21 10Z',acento); break;
    case 'katsuoji': // arce
      pintar('M-2 14V8L-15 6 -11 2 -18-6 -8-3 -9-12 -3-6 0-16 4-6 10-12 8-3 18-6 11 2 15 6H2V14Z',oro); break;
    case 'kinkakuji': // abanico de pan de oro
      pintar('M-18-5Q0-24 18-5L4 11H-4Z',oro);
      pintar('M-5-13Q0-16 5-13L1 7H-1Z',acento);
      pintar('M-6 12Q0 7 6 12L4 15H-4Z',oro); break;
    case 'ginkakuji': // ondas de la arena rastrillada
      g.strokeStyle = oro; g.lineWidth = 4;
      for (const r of [6,13,20]) { g.beginPath(); g.arc(0,9,r,Math.PI,Math.PI*2); g.stroke(); }
      break;
    case 'yasaka': // farol de fiesta con fleco
      pintar('M-7-10Q-20 0-6 10H6Q20 0 7-10Z',acento);
      pintar('M-6-14H6V-10H-6ZM-6 9H6V13H-6ZM-3-10H3V9H-3Z',oro); break;
    case 'nara': // huella de un ciervo y brotes
      for (let i=0; i<2; i++) {
        pintar('M3-13C1-8-2 12 7 12C17 10 12-5 3-13Z',oro);
        pintar('M14 0Q15-9 23-8Q21-1 14 0Z',acento);
        g.scale(-1,1);
      }
      break;
    case 'shibuya': // pasos de peatones
      g.transform(1,0,-.32,1,0,0);
      for (let j=-2; j<=2; j++) { g.fillStyle=j===0?acento:oro; g.fillRect(8*j-2.5,-11,5,22); }
      break;
    case 'kasuga': // tōrō de piedra iluminado
      pintar('M-9-6H9V6H-9Z',acento);
      pintar('M-16-5L-6-11 0-16 6-11 16-5ZM-10 4H10L3 9 9 14H-9L-3 9Z',oro); break;
    case 'zojoji': // torre de Tokio
      pintar('M-3-16H3L5-6H9V-2H6L14 12H7Q0 0-7 12H-14L-6-2H-9V-6H-5Z',acento);
      pintar('M-9-6H9V-2H-9ZM-11 4H11V7H-11Z',oro); break;
    default: flor(5, acento);
  }
};
const corona = (id) => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const g = cv.getContext('2d');
  if (!g) return null;
  g.translate(256,256);
  const [tinta, laca, oro, acento] = lacas[id] || lacas.sensoji;
  const barniz = g.createLinearGradient(-180,-180,180,180);
  [tinta,laca,tinta,laca,tinta].forEach((c,i) => barniz.addColorStop(i/4,c));
  const metal = g.createLinearGradient(80,-220,-80,220);
  [oro,'#ffffe9',oro,'#fffce4',oro].forEach((c,i) => metal.addColorStop(i/4,c));
  const disco = (r,c) => {
    g.fillStyle = c; g.beginPath(); g.arc(0,0,r,0,Math.PI*2); g.fill();
  };
  disco(365,'#fffdf4'); disco(248,tinta); disco(245,metal); disco(238,barniz);
  disco(207,metal); disco(202,'#553045');
  // Ocho sellos unidos por un filete y una incrustación. El metal más ancho
  // de los dos cantos separa los colores del tablero de los de la acción.
  for (let j=0; j<8; j++) {
    g.save(); g.translate(0,-223);
    insignia(g,id,oro,acento);
    g.restore();
    g.rotate(Math.PI/8);
    g.beginPath(); g.arc(0,0,223,-Math.PI/2-.26,-Math.PI/2+.26);
    g.lineWidth = 4; g.strokeStyle = metal; g.stroke();
    g.save(); g.translate(0,-223);
    if (id==='chureito') insignia(g,'sensoji',oro,acento);
    else {
      g.fillStyle = acento;
      g.fill(new Path2D('M-20 0L0-10 20 0 0 10Z'));
    }
    g.restore(); g.rotate(Math.PI/8);
  }
  const t = new (T().CanvasTexture)(cv);
  t.name = 'fz-laca-' + id;
  t.colorSpace = 'srgb'; t.anisotropy = 4;
  return t;
};

// La punta blanca del cono se perdía sobre los senderos claros. Esta flecha
// tiene un perfil ancho, bisel de oro e interior claro dentro del mismo dibujo.
const flecha = () => {
  if (GC.flecha) return GC.flecha;
  const TH = T(), pos = [], col = [], idx = [];
  const contorno = [[0,.33],[-.41,-.006],[-.41,-.32],[0,-.095],[.41,-.32],[.41,-.006]];
  for (const [esc,y,tono] of [[1,0,0x392038],[1,.055,0x482742],[.82,.08,0xffbe40],[.63,.105,0xfffbdc]]) {
    const color = C3(tono), ini = pos.length / 3;
    contorno.forEach(([x,z],i) => {
      pos.push(x*esc,y,z*esc); col.push(...color);
      if (!ini) return;
      const a = ini+i, b = ini+(i+1)%6;
      idx.push(a-6,b-6,a,a,b-6,b);
    });
  }
  idx.push(18,19,20,18,20,21,18,21,22,18,22,23);
  const g = new TH.BufferGeometry();
  g.setAttribute('position', new TH.Float32BufferAttribute(pos,3));
  g.setAttribute('color', new TH.Float32BufferAttribute(col,3));
  g.setIndex(idx); g.computeVertexNormals();
  return GC.flecha = g;
};
// cara de color: domo bajo de caramelo, centro más claro, anillo blanco y orilla más oscura
const topGeo = (hex, big) => { const id = 't' + hex + '_' + big; if (GC[id]) return GC[id]; const c = C3(hex), W = [1, 1, 1], lt = mix(c, W, .14), dk = mix(c, [0, 0, 0], .18);
  const P = [[0, .075, lt], [.3, .072, mix(lt, c, .3)], [.55, .062, c], [.69, .052, c], [.7, .051, mix(c, W, .85)], [.77, .046, mix(c, W, .85)], [.78, .045, c], [.86, .03, c], [.91, .005, dk], [.93, -.03, dk]];
  return GC[id] = lathe(P.reverse().map(([r, y, k]) => [r * big, y, k]), 56); };

// ---------- sombreado suave con ángulo de pliegue (copas, arbustos, rocas, columnas; las cajas quedan con aristas) ----------
const done = new WeakSet();
const crease = (g, deg = 52) => { if (done.has(g) || g.index) return; done.add(g); const P = g.attributes.position, n = P.count; if (!n || n > 900000) return;
  // posiciones seguidas (x, y, z); si la malla las guarda de otra forma, se copian
  let A = P.array; if (!A || P.isInterleavedBufferAttribute || P.normalized || P.itemSize !== 3) { A = new Float64Array(n * 3); for (let i = 0; i < n; i++) { A[i * 3] = P.getX(i); A[i * 3 + 1] = P.getY(i); A[i * 3 + 2] = P.getZ(i); } }
  const fn = new Float32Array(n * 3); for (let i = 0; i + 2 < n; i += 3) { const q = i * 3, ax = A[q], ay = A[q + 1], az = A[q + 2], ux = A[q + 3] - ax, uy = A[q + 4] - ay, uz = A[q + 5] - az, vx = A[q + 6] - ax, vy = A[q + 7] - ay, vz = A[q + 8] - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; fn[q] = fn[q + 3] = fn[q + 6] = nx; fn[q + 1] = fn[q + 4] = fn[q + 7] = ny; fn[q + 2] = fn[q + 5] = fn[q + 8] = nz; }
  // vértices en el mismo lugar (a media milésima): tabla de enteros en vez de un texto y una lista por vértice
  let tam = 16; while (tam < n * 2) tam *= 2; const tabla = new Int32Array(tam), Q = new Int32Array(n * 3), sig = new Int32Array(n), ult = new Int32Array(n), lugares = []; // tabla guarda índice + 1
  for (let i = 0, k = 0; i < n; i++, k += 3) { const x = Q[k] = Math.round(A[k] * 2000), y = Q[k + 1] = Math.round(A[k + 1] * 2000), z = Q[k + 2] = Math.round(A[k + 2] * 2000);
    let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ h >>> 15) & tam - 1;
    for (;;) { const p = tabla[h] - 1; if (p < 0) { tabla[h] = i + 1; ult[i] = i; lugares.push(i); break; } const m = p * 3; if (Q[m] === x && Q[m + 1] === y && Q[m + 2] === z) { sig[ult[p]] = i; ult[p] = i; break; } h = h + 1 & tam - 1; } }
  const cs = Math.cos(deg * Math.PI / 180), out = new Float32Array(n * 3), l = [];
  for (let g0 = 0; g0 < lugares.length; g0++) { let m = 0; for (let i = lugares[g0]; ; i = sig[i]) { l[m++] = i * 3; if (!sig[i]) break; }
    for (let a = 0; a < m; a++) { const i = l[a], ax = fn[i], ay = fn[i + 1], az = fn[i + 2];
      if (a) { const p = l[a - 1]; if (fn[p] === ax && fn[p + 1] === ay && fn[p + 2] === az) { out[i] = out[p]; out[i + 1] = out[p + 1]; out[i + 2] = out[p + 2]; continue; } } // misma cara plana: mismo resultado
      let x = 0, y = 0, z = 0; for (let b = 0; b < m; b++) { const j = l[b], bx = fn[j], by = fn[j + 1], bz = fn[j + 2]; if (ax * bx + ay * by + az * bz >= cs) { x += bx; y += by; z += bz; } }
      const L = Math.hypot(x, y, z) || 1; out[i] = x / L; out[i + 1] = y / L; out[i + 2] = z / L; } }
  g.setAttribute('normal', new (T().Float32BufferAttribute)(out, 3)); };
const flatM = new WeakSet(), isFlat = (m) => m && (m.flatShading || flatM.has(m));
const smoothAll = (root) => { let k = 0; root.traverse(o => { if (!o.isMesh || o.userData.fzKeepFlat) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (!ms.some(isFlat)) return; ms.forEach(m => { if (m && m.flatShading) flatM.add(m); });
  const g = o.geometry; if (!g || g.index || !g.attributes.position) { ms.forEach(m => { if (m && m.flatShading && g && g.index) { m.flatShading = false; m.needsUpdate = true; } }); return; }
  crease(g); ms.forEach(m => { if (m && m.flatShading) { m.flatShading = false; m.needsUpdate = true; } }); k++; }); return k; };


// ---------- símbolos de las casillas dibujados (estilo emblema de videojuego japonés, sin emojis) ----------
// cada símbolo: relleno claro con degradado, contorno grueso del color oscuro de la casilla, sombra y brillo; cache por tipo
const ICO = {}; const FONT = "'Baloo 2', 'Hiragino Maru Gothic ProN', 'Yu Gothic', system-ui, sans-serif";
const darkOf = (hex, k = .45) => { const c = new (T().Color)(hex); c.offsetHSL(0, .05, -k * c.getHSL({}).l); return '#' + c.getHexString(); };
const icoTex = (k, hex) => { if (ICO[k]) return ICO[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), dk = darkOf(hex, .55), TH = T();
  const fillGrad = (top = '#ffffff', bot = '#ffe9a8') => { const gr = g.createLinearGradient(0, 50, 0, 210); gr.addColorStop(0, top); gr.addColorStop(1, bot); return gr; };
  // pinta una figura (fn construye el path) con sombra, contorno y relleno
  const emb = (fn, top, bot, lw = 22) => { g.save(); g.translate(0, 9); fn(); g.fillStyle = 'rgba(0,0,0,.28)'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = 'rgba(0,0,0,.28)'; g.stroke(); g.fill(); g.restore();
    fn(); g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = dk; g.stroke(); g.fillStyle = fillGrad(top, bot); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); };
  const word = (t, size, top, bot, y = 136, it = 0) => { g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const draw = (dx, dy, st) => { g.save(); g.transform(1, 0, -it, 1, it * y, 0); if (st) { g.lineWidth = st.w; g.strokeStyle = st.c; g.strokeText(t, 128 + dx, y + dy); } else { g.fillStyle = fillGrad(top, bot); g.fillText(t, 128 + dx, y + dy); } g.restore(); };
    draw(0, 9, { w: 30, c: 'rgba(0,0,0,.3)' }); draw(0, 0, { w: 28, c: dk }); draw(0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); draw(0, 0, { w: 4, c: 'rgba(255,255,255,.7)' }); };
  const star = (cx, cy, R, r, n = 5, rot = -Math.PI / 2) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r : R; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  const rr = (x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const W = '#ffffff', CR = '#fff4d6', GO = '#ffd23a';
  ({
    blue: () => emb(() => { g.beginPath(); rr(104, 48, 48, 160, 20); rr(48, 104, 160, 48, 20); }, W, '#d9ecff'),
    jct: () => emb(() => { g.beginPath(); rr(104, 48, 48, 160, 20); rr(48, 104, 160, 48, 20); }, W, '#d9ecff'),
    red: () => emb(() => { g.beginPath(); rr(44, 104, 168, 48, 22); }, W, '#ffd9df'),
    evt: () => word('?', 230, W, '#c9ffe0', 142),
    vs: () => { emb(() => { g.beginPath(); g.moveTo(178, 4); g.lineTo(62, 140); g.lineTo(122, 140); g.lineTo(80, 252); g.lineTo(204, 106); g.lineTo(144, 106); g.closePath(); }, GO, '#ff9a1a', 14); word('VS', 132, W, '#ffe0e6', 134, .18); },
    shop: () => { emb(() => { g.beginPath(); g.moveTo(28, 104); g.lineTo(128, 40); g.lineTo(228, 104); g.closePath(); rr(58, 112, 140, 100, 10); }, CR, '#ffd9a0', 16); g.fillStyle = dk; g.font = `800 82px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('店', 128, 166); },
    solo: () => { emb(() => { g.beginPath(); g.moveTo(28, 104); g.lineTo(128, 40); g.lineTo(228, 104); g.closePath(); rr(58, 112, 140, 100, 10); }, CR, '#ffcf4a', 16); g.fillStyle = dk; g.font = `800 82px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('秘', 128, 166); },
    item: () => { emb(() => { g.beginPath(); rr(46, 104, 164, 110, 16); rr(36, 74, 184, 42, 12); }, CR, '#f2d0ff', 16); emb(() => { g.beginPath(); rr(114, 74, 28, 140, 6); g.moveTo(128, 74); g.bezierCurveTo(70, 10, 50, 80, 128, 74); g.moveTo(128, 74); g.bezierCurveTo(186, 10, 206, 80, 128, 74); }, GO, '#ff9a1a', 10); },
    prz: () => { emb(() => { g.beginPath(); g.moveTo(66, 50); g.lineTo(190, 50); g.bezierCurveTo(190, 150, 150, 160, 140, 168); g.lineTo(140, 196); g.lineTo(176, 196); g.lineTo(176, 222); g.lineTo(80, 222); g.lineTo(80, 196); g.lineTo(116, 196); g.lineTo(116, 168); g.bezierCurveTo(106, 160, 66, 150, 66, 50); g.closePath(); }, '#fff6b0', '#ffb31a', 16); g.fillStyle = dk; g.font = `800 60px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('賞', 128, 104); },
    bev: () => { emb(() => star(128, 134, 104, 46), '#fff9c4', '#ffb21a', 18); g.fillStyle = 'rgba(255,255,255,.9)'; star(96, 104, 14, 5, 4, 0); g.fill(); },
    // galleta shika senbei (tablero de Nara): disco tostado con el sello del ciervo
    senbei: () => { emb(() => { g.beginPath(); g.arc(128, 132, 96, 0, 7); }, '#f6dcaa', '#d9a45e', 18); g.fillStyle = 'rgba(120,66,26,.85)'; g.beginPath(); g.arc(128, 132, 40, 0, 7); g.fill(); g.fillStyle = '#f6e2bc'; g.font = `800 52px "Hiragino Mincho ProN","Yu Mincho",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('鹿', 128, 134); g.fillStyle = 'rgba(140,80,30,.45)'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 68, 132 + Math.sin(a) * 68, 5, 0, 7); g.fill(); } },
    shrine: () => emb(() => { g.beginPath(); g.moveTo(22, 70); g.quadraticCurveTo(128, 92, 234, 70); g.lineTo(226, 46); g.quadraticCurveTo(128, 66, 30, 46); g.closePath(); rr(48, 92, 160, 22, 6); rr(66, 70, 22, 160, 6); rr(168, 70, 22, 160, 6); rr(117, 92, 22, 40, 4); }, '#ffef9a', '#ffb31a', 14),
    start: () => { emb(() => { g.beginPath(); rr(56, 36, 18, 190, 8); rr(70, 40, 150, 104, 10); }, W, '#e8e8e8', 16); g.fillStyle = '#26262e'; for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) g.fillRect(74 + x * 24, 44 + y * 24, 24, 24); },
    flip: () => { const arc = (a0, a1, cw) => { g.beginPath(); g.arc(128, 128, 78, a0, a1, cw); }; emb(() => { g.beginPath(); g.arc(128, 128, 92, Math.PI * 1.1, Math.PI * 1.9); g.arc(128, 128, 62, Math.PI * 1.9, Math.PI * 1.1, true); g.closePath(); g.moveTo(208, 70); g.lineTo(226, 128); g.lineTo(166, 112); g.closePath(); g.moveTo(128 + 92 * Math.cos(.1 * Math.PI), 128 + 92 * Math.sin(.1 * Math.PI)); g.arc(128, 128, 92, Math.PI * .1, Math.PI * .9); g.arc(128, 128, 62, Math.PI * .9, Math.PI * .1, true); g.closePath(); g.moveTo(48, 186); g.lineTo(30, 128); g.lineTo(90, 144); g.closePath(); }, W, '#e5dcff', 16); },
    rev: () => emb(() => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 4.2, r = 10 + i * .82; const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = 120; i >= 0; i--) { const a = i / 120 * Math.PI * 4.2, r = 10 + i * .82 - 22 * Math.min(1, i / 30); g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); }, W, '#cff7fa', 12),
    fox: () => { emb(() => { g.beginPath(); g.moveTo(44, 40); g.lineTo(98, 78); g.lineTo(158, 78); g.lineTo(212, 40); g.lineTo(214, 120); g.quadraticCurveTo(200, 196, 128, 228); g.quadraticCurveTo(56, 196, 42, 120); g.closePath(); }, W, '#fff1e0', 16);
      g.fillStyle = '#e0301e'; [[78, 112, 1], [178, 112, -1]].forEach(([x, y, d]) => { g.beginPath(); g.moveTo(x - 22 * d, y - 6); g.quadraticCurveTo(x, y - 24, x + 26 * d, y + 8); g.quadraticCurveTo(x, y + 2, x - 22 * d, y - 6); g.fill(); }); g.beginPath(); g.ellipse(128, 196, 14, 10, 0, 0, 7); g.fillStyle = '#2a1a14'; g.fill(); g.fillStyle = '#e0301e'; g.beginPath(); g.moveTo(128, 92); g.lineTo(140, 128); g.lineTo(128, 150); g.lineTo(116, 128); g.closePath(); g.fill(); },
  }[k] || (() => word('?', 200, W, '#ddd')))();
  const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace || 'srgb'; t.anisotropy = 4; return ICO[k] = t; };

// ---------- casillas de juguete ----------
let flechaM = null;
const tiles = (st, S) => {
  const TH = T(); if (!S.tiles) return;
  // Una textura por escena, compartida con la variante de agua. Stage la
  // libera junto al tablero, sin retener un lienzo por mapa visitado.
  const id = G.FZ_BOARDS?.[S.bi]?.id;
  const baseM = new TH.MeshStandardMaterial({ map:corona(id), vertexColors:true, roughness:.42, metalness:.09 });
  const seaM = baseM.clone(); seaM.color.set(0xbacfeb);
  const esmaltar = G.FZ_LOOK?.barniz?.(id);
  if (esmaltar) { esmaltar(baseM, true); esmaltar(seaM, true); }
  if (!flechaM) flechaM = new TH.MeshBasicMaterial({ vertexColors:true, side:TH.DoubleSide });
  const live = [];
  S.tiles.forEach((t, i) => { const n = S.nodes[i], g = t.g, big = n.k === 'shrine' ? 1.5 : 1, base = g.children[0], top = t.top; if (!base || !top || !top.material) return;
    base.geometry = baseGeo(big); base.material = n.sea ? seaM : baseM;
    if (n.k === 'jct' || n.nx.length > 1) {
      const salidas = g.children.filter(c => c.isGroup && c.children[0]?.geometry?.type === 'ConeGeometry');
      for (const soporte of salidas) {
        const punta = soporte.children[0];
        punta.geometry = flecha(); punta.material = flechaM;
        punta.rotation.set(0,0,0);
        // Limitar la anchura al sector disponible entre dos salidas próximas.
        // Se conservan el eje y el orden de las rutas, también con cámara girada.
        let ancho = 1, lado = 0;
        for (const otra of salidas) if (otra !== soporte) {
          const delta = soporte.rotation.y - otra.rotation.y;
          const libre = 1.92 * Math.abs(Math.sin(delta/2));
          if (libre < ancho) {
            ancho = libre;
            lado = Math.sign(Math.sin(delta));
          }
        }
        // En Chūreitō hay dos salidas a 12 grados. Desplazar las puntas
        // en paralelo para conservar su legibilidad en la pantalla pequeña.
        punta.scale.set(Math.max(.48,ancho),1,.9);
        punta.position.set(lado * Math.max(0,.48-ancho) * .55,0,.09);
      }
    }
    const m = top.material, hex = m.color.getHex(); top.geometry = topGeo(hex, big); m.color.set(0xffffff); m.vertexColors = true; m.roughness = .26; m.emissiveIntensity = Math.min(m.emissiveIntensity, n.k === 'shrine' ? .45 : .1); m.needsUpdate = true;
    if (esmaltar) esmaltar(m, false);
    // La ficha apoya a .30 de altura. El centro del esmalte alcanza .335.
    t.alza = .035;
    const icm = g.children.find(c => c !== base && c !== top && c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry'); if (icm) { icm.position.y = .345; icm.renderOrder = 2; if (!G.FZ_PUL_NOICO) { const tx = icoTex(n.exclusiva ? 'solo' : n.k, hex); if (tx) { icm.material.map = tx; icm.material.needsUpdate = true; icm.scale.setScalar(1); } } }
    if (['evt', 'bev', 'shop', 'item', 'prz', 'vs', 'shrine', 'start', 'fox', 'flip', 'rev', 'senbei'].includes(n.k) && icm) live.push([icm, i * .7, n.k === 'bev' || n.k === 'shrine' ? .09 : .05]); });
  // casillas especiales: el ícono respira
  st.upd.push((t) => { for (const [o, ph, a] of live) { const k = 1 + Math.sin(t * 2.4 + ph) * a; o.scale.set(k, k, 1); } });
  // al abrir el tablero las casillas aparecen una tras otra con un saltito (desde la salida, siguiendo el camino)
  if (!G._fzShot) { const ord = []; const seen = new Set(); let q = [S.startAt]; while (q.length) { const nq = []; q.forEach(a => { if (a == null || seen.has(a)) return; seen.add(a); ord.push(a); (S.nodes[a].nx || []).forEach(b => nq.push(b)); }); q = nq; } S.nodes.forEach((n, i) => { if (!seen.has(i)) ord.push(i); });
    const t0 = performance.now(), dl = Math.min(45, 1600 / ord.length), D = 420, pop = new Map(); ord.forEach((i, j) => { const g = S.tiles[i] && S.tiles[i].g; if (g) { pop.set(g, j * dl); g.scale.setScalar(.001); } });
    const back = (x) => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; let on = true;
    st.upd.push(() => { if (!on) return; const now = performance.now() - t0; let left = 0; pop.forEach((d, g) => { const k = (now - d) / D; if (k >= 1) { if (g.userData.popd !== 1) { g.scale.setScalar(1); g.userData.popd = 1; } return; } left++; g.scale.setScalar(k <= 0 ? .001 : Math.max(.001, back(k))); }); if (!left) on = false; }); }
  sparkles(st, S); };

// destellos que suben de las casillas ⭐, tienda, eventos y del templo (un solo Points para todo el tablero)
const sparkles = (st, S) => { const TH = T(), at = S.nodes.map((n, i) => [n, i]).filter(([n]) => ['bev', 'shrine', 'shop', 'evt', 'prz', 'senbei'].includes(n.k)); if (!at.length) return;
  const per = 6, N = at.length * per, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), ph = new Float32Array(N), c = new TH.Color();
  const CL = { senbei: 0xffc27a, bev: 0xffd23a, shrine: 0xffe27a, shop: 0xffb000, evt: 0x7dffb0, prz: 0xffcf3a };
  at.forEach(([n], j) => { for (let k = 0; k < per; k++) { const q = j * per + k; ph[q] = Math.random(); c.set(CL[n.k] || 0xffffff); col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b; } });
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
  const m = new TH.PointsMaterial({ size: .32, map: st.glow || null, vertexColors: true, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .95, sizeAttenuation: true });
  const p = new TH.Points(g, m); p.frustumCulled = false; st.s.add(p); const A = g.attributes.position;
  st.upd.push((t) => { at.forEach(([n, i], j) => { const tg = S.tiles[i] && S.tiles[i].g; if (!tg || !tg.visible) { for (let k = 0; k < per; k++) A.setXYZ(j * per + k, 0, -99, 0); return; } const big = n.k === 'shrine' ? 1.3 : .8;
    for (let k = 0; k < per; k++) { const q = j * per + k, u = (t * .35 + ph[q]) % 1, a = ph[q] * 40 + t * .8; A.setXYZ(q, tg.position.x + Math.cos(a) * big * (.4 + .6 * ph[q]), tg.position.y + .4 + u * 1.8, tg.position.z + Math.sin(a) * big * (.4 + .6 * ph[q])); } });
    A.needsUpdate = true; m.opacity = .85; }); };

G.FZ_PULIDO = (st, S) => { if (off()) return; const t0 = performance.now();
  try { tiles(st, S); } catch (e) { console.warn('pulido casillas', e); }
  const pass = () => { try { smoothAll(st.s); } catch (e) { console.warn('pulido suave', e); } };
  pass(); setTimeout(pass, 2500); setTimeout(pass, 7000); // piezas que llegan después (modelos que cargan)
  G._fzPulMs = performance.now() - t0; };
G.FZ_PUL = { icoTex, lathe, crease, smoothAll, baseGeo, topGeo };
})();
