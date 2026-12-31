// Kotodama · Fiesta: Hakuryū (白龍), el dragón divino. Personaje secreto (sin pistas de cómo se consigue).
// Pedido de Mario 2026-12-19: «un dragón totalmente animado, que se mueva volando sin nube en el tablero,
// serpenteando en el aire como un dragón de anime; será el más especial de todos».
// No hay dragón oriental animado CC0: el modelo (img/fiesta/pj3d/hakuryu.glb) se hizo con Meshy (flux → image-to-3d)
// estirado en línea recta, y aquí se dobla cuadro a cuadro sobre una columna viva (cadena «sigue al líder»):
// la cabeza vuela por una ruta y el cuerpo la sigue por el aire con una onda de serpiente. Sin huesos: se deforma
// la malla en la CPU (22 mil vértices, barato) y la cabeza va rígida para que la cara nunca se estire.
// G.FZ_HAKU.mon(h) → Group con la misma interfaz que los personajes (act, mood, force, pose, has, anim).
// G.FZ_HAKU.statue() → el mismo dragón en bronce enroscado en una roca (mapa final). localStorage.kFzHaku='0' lo apaga.
(function () {
  const K = window.K; if (!K) return;
  const G = K.games || (K.games = {});
  const T = () => window.THREE;
  const URL = 'img/fiesta/pj3d/hakuryu.glb';
  const U0 = .38; // de 0 (punta del hocico) a U0: cabeza y cuello rígidos; de U0 a 1: cuerpo que se dobla
  const NB = 40; // eslabones de la columna

  // ---------- malla en reposo (una sola vez) ----------
  let REST = null;
  const rest = () => REST || (REST = (async () => {
    const TH = T(); if (!TH || !TH.GLTFLoader) return null;
    const b = await fetch(URL).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); if (!b) return null;
    const L = new TH.GLTFLoader(); if (TH.MeshoptDecoder) L.setMeshoptDecoder(TH.MeshoptDecoder);
    const gl = await new Promise(res => { try { L.parse(b, '', res, () => res(null)); } catch (e) { res(null); } }); if (!gl) return null;
    let mesh = null; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; }); if (!mesh) return null;
    const g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count, mw = mesh.matrixWorld, v = new TH.Vector3();
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mw); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
      v.fromBufferAttribute(N, i).transformDirection(mw); nor[i * 3] = v.x; nor[i * 3 + 1] = v.y; nor[i * 3 + 2] = v.z; }
    const Lm = z1 - z0; // la cabeza mira a +z (así sale de Meshy con la imagen de lado, cabeza a la izquierda)
    // línea central del cuerpo: promedio por rebanada, suavizado
    const NBIN = 64, sy = new Float32Array(NBIN), sx = new Float32Array(NBIN), cn = new Float32Array(NBIN);
    const uOf = (z) => (z1 - z) / Lm, bin = (u) => Math.min(NBIN - 1, Math.max(0, Math.floor(u * NBIN)));
    for (let i = 0; i < n; i++) { const k = bin(uOf(pos[i * 3 + 2])); sx[k] += pos[i * 3]; sy[k] += pos[i * 3 + 1]; cn[k]++; }
    for (let k = 0; k < NBIN; k++) { if (cn[k]) { sx[k] /= cn[k]; sy[k] /= cn[k]; } else if (k) { sx[k] = sx[k - 1]; sy[k] = sy[k - 1]; } }
    for (let r = 0; r < 4; r++) for (let k = 1; k < NBIN - 1; k++) { sy[k] = (sy[k - 1] + 2 * sy[k] + sy[k + 1]) / 4; sx[k] = (sx[k - 1] + 2 * sx[k] + sx[k + 1]) / 4; }
    const cAt = (u) => { const f = Math.min(NBIN - 1.001, Math.max(0, u * NBIN - .5)), k = Math.floor(f), t = f - k; return [sx[k] + (sx[k + 1] - sx[k]) * t, sy[k] + (sy[k + 1] - sy[k]) * t]; };
    // por vértice: s (0 cuello … 1 cola) o cabeza rígida (s < 0), y desplazamiento respecto a la columna
    const S = new Float32Array(n), A = new Float32Array(n), OX = new Float32Array(n), OY = new Float32Array(n);
    const [nx0, ny0] = cAt(U0), zN = z1 - U0 * Lm;
    for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], u = uOf(z);
      if (u < U0) { S[i] = -1; A[i] = z - zN; OX[i] = x - nx0; OY[i] = y - ny0; }
      else { const [cx, cy] = cAt(u); S[i] = (u - U0) / (1 - U0); A[i] = 0; OX[i] = x - cx; OY[i] = y - cy; } }
    const mat = mesh.material; if (mat) { mat.emissiveMap = null; if (mat.emissive) mat.emissive.setHex(0x000000); mat.envMapIntensity = 1; } // el emisivo de Meshy lo deja lechoso
    const snA = (z1 - .045 * Lm) - zN, snY = .045 * Lm - ny0; // punta del hocico en reposo (medida sobre hakuryu.glb: x 0, y .08, z .87)
    // reparte un punto en reposo (x,y,z) en «cabeza rígida» o «columna» (lo mismo de arriba, para las patas que se mueven)
    const dec = (x, y, z, i, D) => { const u = uOf(z); if (u < U0) { D.S[i] = -1; D.A[i] = z - zN; D.OX[i] = x - nx0; D.OY[i] = y - ny0; } else { const c = cAt(u); D.S[i] = (u - U0) / (1 - U0); D.A[i] = 0; D.OX[i] = x - c[0]; D.OY[i] = y - c[1]; } };
    let legs = null; try { legs = legW(pos, g.index ? g.index.array : null, n, z1, Lm); } catch (e) { console.warn('hakuryu patas', e); }
    // Medir la punta una vez para todas las instancias de la malla.
    const nariz=[];
    let punta=-Infinity;
    for(let i=0;i<n;i++){
      if(Math.abs(pos[i*3])>.027||Math.abs(pos[i*3+1]-.085)>.029)continue;
      punta=Math.max(punta,pos[i*3+2]);
    }
    for(let i=0;i<n;i++){
      if(Math.abs(pos[i*3])<.027&&Math.abs(pos[i*3+1]-.085)<.029&&pos[i*3+2]>punta-.014)nariz.push(i);
    }
    return { n, nariz, nor, S, A, OX, OY, Lm, idx: g.index, uv: g.attributes.uv, mat, snA, snY, pos, dec, legs };
  })());

  // ---------- patas: pesos suaves sobre la malla (como «calor de hueso») ----------
  // El modelo es UNA sola malla (las patas están pegadas al cuerpo), así que cada pata recibe un peso de 0 (cuerpo) a 1 (garra)
  // resolviendo un reparto armónico sobre la malla: garras fijas en 1, lomo/vientre/otras patas fijas en 0, y lo de en medio
  // se promedia con sus vecinos hasta asentarse. Así el peso baja suave por el muslo y nunca hay cortes ni grietas.
  // Medidas en reposo (u = 0 hocico … 1 cola): patas de adelante u .03–.27, de atrás u .27–.47; garras con y < −.27; cuerpo |x| < .04.
  const LEGS = [{ u0: .03, u1: .27, uh: .165, sd: 1 }, { u0: .03, u1: .27, uh: .165, sd: -1 }, { u0: .27, u1: .47, uh: .35, sd: 1 }, { u0: .27, u1: .47, uh: .35, sd: -1 }];
  const legW = (pos, ix, n, z1, Lm) => { if (!ix) return null;
    // vértices repetidos (costuras de la textura) cuentan como uno: si no, la costura se abriría
    const key = new Map(), uid = new Int32Array(n); let m = 0;
    for (let i = 0; i < n; i++) { const k = Math.round(pos[i * 3] * 2e4) + ',' + Math.round(pos[i * 3 + 1] * 2e4) + ',' + Math.round(pos[i * 3 + 2] * 2e4); let q = key.get(k); if (q == null) { q = m++; key.set(k, q); } uid[i] = q; }
    const ux = new Float32Array(m), uy = new Float32Array(m), uu = new Float32Array(m); for (let i = 0; i < n; i++) { const q = uid[i]; ux[q] = pos[i * 3]; uy[q] = pos[i * 3 + 1]; uu[q] = (z1 - pos[i * 3 + 2]) / Lm; }
    const nb = Array.from({ length: m }, () => []); const link = (a, b) => { if (a !== b && nb[a].indexOf(b) < 0) { nb[a].push(b); nb[b].push(a); } };
    for (let t = 0; t < ix.length; t += 3) { const a = uid[ix[t]], b = uid[ix[t + 1]], c = uid[ix[t + 2]]; link(a, b); link(b, c); link(c, a); }
    // vecinos cercanos pesan más (1/distancia²): dos puntos pegados casi no pueden tener pesos distintos, así nada se estira
    const ew = nb.map((a, q) => a.map(r => 1 / (1e-8 + (ux[q] - ux[r]) ** 2 + (uy[q] - uy[r]) ** 2 + ((uu[q] - uu[r]) * Lm) ** 2)));
    const W = LEGS.map((L) => { const w = new Float32Array(m), free = [];
      for (let q = 0; q < m; q++) { const inWin = uu[q] > L.u0 && uu[q] < L.u1 && ux[q] * L.sd > .04 && uy[q] < -.03;
        if (!inWin) continue; if (uy[q] < -.27) { w[q] = 1; continue; } free.push(q); w[q] = Math.min(1, Math.max(0, (-.06 - uy[q]) / .22)); } // arranque: más peso cuanto más abajo
      for (let it = 0; it < 400; it++) for (let k = 0; k < free.length; k++) { const q = free[k], a = nb[q], e = ew[q]; let s = 0, d = 0; for (let j = 0; j < a.length; j++) { s += w[a[j]] * e[j]; d += e[j]; } w[q] = d ? s / d : 0; }
      return w; });
    // por vértice: la pata que más lo mueve y su peso (solo los que se mueven)
    const list = [], leg = [], wt = [];
    for (let i = 0; i < n; i++) { const q = uid[i]; let b = -1, bw = .004; for (let l = 0; l < 4; l++) if (W[l][q] > bw) { bw = W[l][q]; b = l; } if (b >= 0) { list.push(i); leg.push(b); wt.push(bw); } }
    // pivotes (cadera/hombro y rodilla/codo) en reposo: z, y
    const piv = LEGS.map(L => L.uh < .3 ? { hz: z1 - .165 * Lm, hy: -.12, kz: z1 - .2 * Lm, ky: -.24 } : { hz: z1 - .35 * Lm, hy: -.15, kz: z1 - .4 * Lm, ky: -.25 }); // hombro/cadera y codo/tobillo
    return { idx: Uint32Array.from(list), leg: Uint8Array.from(leg), w: Float32Array.from(wt), piv };
  };
  const smooth = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  // arma una malla propia (buffers Float32 que se escriben cada cuadro) a partir del reposo
  const build = (R, mat) => { const TH = T(), g = new TH.BufferGeometry(); g.setIndex(R.idx); g.setAttribute('position', new TH.Float32BufferAttribute(new Float32Array(R.n * 3), 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(new Float32Array(R.n * 3), 3)); if (R.uv) g.setAttribute('uv', R.uv);
    const m = new TH.Mesh(g, mat || R.mat); m.frustumCulled = false; m.castShadow = true; return m; };

  // dobla la malla sobre una columna dada (puntos en el espacio local de la malla, de cuello a cola) con escala sc
  const frames = (C) => { const TH = T(), n = C.length, Tn = [], Nn = [], Xn = []; let up = new TH.Vector3(0, 1, 0);
    for (let j = 0; j < n; j++) { const t = (j === 0 ? C[0].clone().sub(C[1]) : j === n - 1 ? C[n - 2].clone().sub(C[n - 1]) : C[j - 1].clone().sub(C[j + 1])).normalize();
      // el lomo siempre hacia arriba (la panza nunca queda al cielo); solo si el cuerpo va casi vertical se arrastra el de antes
      const wy = new TH.Vector3(0, 1, 0).addScaledVector(t, -t.y), pv = up.clone().addScaledVector(t, -up.dot(t)), k = smooth((Math.abs(t.y) - .75) / .2);
      const nn = wy.multiplyScalar(1 - k).addScaledVector(pv, k); if (nn.lengthSq() < 1e-6) nn.set(0, 0, 1).addScaledVector(t, -t.z); nn.normalize(); up = nn; Tn.push(t); Nn.push(nn); Xn.push(new TH.Vector3().crossVectors(nn, t)); }
    return { Tn, Nn, Xn }; };
  const bend = (R, mesh, C, sc, roll, D, enCabeza) => { const { Tn, Nn, Xn } = frames(C), n = C.length - 1, P = mesh.geometry.attributes.position.array, Q = mesh.geometry.attributes.normal.array;
    if (roll) for (let j = 0; j <= n; j++) { const a = roll[j] || 0; if (!a) continue; const c = Math.cos(a), s = Math.sin(a), N0 = Nn[j], X0 = Xn[j]; const nx = N0.x * c + X0.x * s, ny = N0.y * c + X0.y * s, nz = N0.z * c + X0.z * s; X0.set(X0.x * c - N0.x * s, X0.y * c - N0.y * s, X0.z * c - N0.z * s); N0.set(nx, ny, nz); }
    // Los accesorios opcionales siguen la base rígida exacta de los vértices de la cara.
    if (enCabeza) enCabeza(C[0], Xn[0], Nn[0], Tn[0], sc);
    const { S, A, OX, OY, nor } = D || R; // D: copia propia de cada dragón vivo (sus patas se mueven)
    for (let i = 0, L = R.n; i < L; i++) { const s = S[i]; let px, py, pz, tx, ty, tz, nx, ny, nz, xx, xy, xz;
      if (s < 0) { const c = C[0], t = Tn[0], nn = Nn[0], x = Xn[0]; px = c.x; py = c.y; pz = c.z; tx = t.x; ty = t.y; tz = t.z; nx = nn.x; ny = nn.y; nz = nn.z; xx = x.x; xy = x.y; xz = x.z; }
      else { const f = s * n, k = Math.min(n - 1, Math.floor(f)), w = f - k, a = C[k], b = C[k + 1], ta = Tn[k], tb = Tn[k + 1], na = Nn[k], nb = Nn[k + 1], xa = Xn[k], xb = Xn[k + 1], u = 1 - w;
        px = a.x * u + b.x * w; py = a.y * u + b.y * w; pz = a.z * u + b.z * w; tx = ta.x * u + tb.x * w; ty = ta.y * u + tb.y * w; tz = ta.z * u + tb.z * w;
        nx = na.x * u + nb.x * w; ny = na.y * u + nb.y * w; nz = na.z * u + nb.z * w; xx = xa.x * u + xb.x * w; xy = xa.y * u + xb.y * w; xz = xa.z * u + xb.z * w; }
      const al = A[i] * sc, oy = OY[i] * sc, ox = OX[i] * sc, j3 = i * 3;
      P[j3] = px + tx * al + nx * oy + xx * ox; P[j3 + 1] = py + ty * al + ny * oy + xy * ox; P[j3 + 2] = pz + tz * al + nz * oy + xz * ox;
      const ra = nor[j3 + 2], ry = nor[j3 + 1], rx = nor[j3]; // normal en reposo: z = a lo largo, y = arriba, x = de lado
      Q[j3] = tx * ra + nx * ry + xx * rx; Q[j3 + 1] = ty * ra + ny * ry + xy * rx; Q[j3 + 2] = tz * ra + nz * ry + xz * rx; }
    mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.normal.needsUpdate = true; };

  // ---------- chispitas doradas que deja al volar ----------
  let GLOW = null; const glowTex = () => { if (GLOW) return GLOW; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,240,190,.8)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); GLOW = new (T().CanvasTexture)(cv); return GLOW; };

  // ---------- no atravesar edificios ----------
  // Mario 2026-12-19: en Shibuya el dragón daba vueltas atravesando un edificio. Los mapas con ciudad publican su planta en
  // S.sby.solid ([x0, x1, z0, z1, alto] en el mundo): cada punto del dragón que quede dentro sale por el lado más cercano (o por arriba).
  const solids = (g) => { if (localStorage.kHakuSolid === '0') return null; const S0 = G._fz && G._fz(); return S0 && S0.sby && S0.sby.solid && S0.st && g.parent === S0.st.s ? S0.sby.solid : null; };
  const pushOut = (L, p, m) => { let moved = false; for (const b of L) { const top = b[4] + m; if (p.y >= top || p.x <= b[0] - m || p.x >= b[1] + m || p.z <= b[2] - m || p.z >= b[3] + m) continue;
      const d = [p.x - (b[0] - m), (b[1] + m) - p.x, p.z - (b[2] - m), (b[3] + m) - p.z, (top - p.y) * 1.6], k = d.indexOf(Math.min(...d)); // subir cuesta un poco más: prefiere rodear
      if (k === 0) p.x = b[0] - m; else if (k === 1) p.x = b[1] + m; else if (k === 2) p.z = b[2] - m; else if (k === 3) p.z = b[3] + m; else p.y = top; moved = true; } return moved; };

  // El dibujo sigue al dragón incluso cuando el cuerpo cambia de dirección.
  // Coordenadas del centro del lomo (y,z) medidas en la pose de reposo.
  // Acumular el recorrido evita estirar las escamas en la curva del cuello.
  function escamas(R) {
    const eje = [[.029,.606],[-.042,.617],[-.112,.642],[-.15,.628],[-.167,.582],
      [-.165,.47],[-.14,.34],[-.15,.26],[-.173,.17],[-.194,.1],[-.22,.01],
      [-.232,-.09],[-.247,-.18],[-.277,-.31],[-.296,-.4],[-.303,-.5],[-.29,-.62],[-.26,-.73]];
    let largo = 0;
    const tramos = eje.slice(1).map(([y,z],j) => {
      const [a,b] = eje[j], dy = y-a, dz = z-b, d = Math.hypot(dy,dz);
      largo += d;
      return { a, b, dy: dy/d, dz: dz/d, d, inicio: largo-d };
    });
    const uv = new Float32Array(R.n*4);
    for (let i=0; i<R.n; i++) {
      const x = Math.abs(R.pos[3*i]), y = R.pos[3*i+1], z = R.pos[3*i+2];
      let dist = Infinity, s = 0, alto = 0;
      for (let j=0; j<tramos.length; j++) {
        const t = tramos[j], a = y-t.a, b = z-t.b;
        const l = Math.max(0, Math.min(t.d, a*t.dy + b*t.dz));
        const da = a-l*t.dy, db = b-l*t.dz, r = da*da + db*db;
        if (r < dist) {
          dist = r; alto = -da*t.dz + db*t.dy; s = t.inicio+l;
        }
      }
      const ang = Math.atan2(x, alto);
      uv[i*4] = s * (16 + 3*s);
      uv[i*4+1] = ang * 2.45;
      uv[i*4+2] = smooth(s/.08) * smooth((largo-s)/.17) * smooth((2.66-ang)/.63)
        * smooth((.109-Math.sqrt(dist+x*x))/.046);
      uv[i*4+3] = smooth((.055-Math.hypot(z-.739,y-.101,x-.047))/.028);
    }
    const L = R.legs;
    if (L) for (let j=0; j<L.idx.length; j++) uv[4*L.idx[j]+2] *= 1 - smooth(L.w[j]*2.8);
    return new (T().Float32BufferAttribute)(uv, 4);
  }
  const nacar = (mat,capa,iris) => {
    mat.userData.rim = 1;
    mat.customProgramCacheKey = () => capa ? 'hakuManto' : 'hakuNacar2';
    mat.onBeforeCompile = sh => {
      sh.uniforms.uHakuAnimo=iris;
      if(capa){
        sh.uniforms.uTejido={value:capa.mapa};
        sh.uniforms.uSeco=capa.seco;
        sh.fragmentShader='uniform sampler2D uTejido; uniform float uSeco;\n'+sh.fragmentShader;
      }
      sh.vertexShader = 'attribute vec4 placa; varying vec4 vPlaca;\n' + sh.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n vPlaca = placa;');
      sh.fragmentShader = 'uniform vec3 uHakuAnimo; varying vec4 vPlaca;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec3 tinta = diffuseColor.rgb;
          float oro = smoothstep(.06,.26,tinta.r-tinta.b);
          float marfil = (1.-oro) * smoothstep(.18,.69,tinta.g);
          float placaViva = vPlaca.z * marfil;
          // Bordes de media luna, filtrados antes de que se vuelvan subpíxel.
          vec2 ancho = fwidth(vPlaca.xy);
          float detalle = placaViva * (1.-smoothstep(.15,.47,max(ancho.x,ancho.y)));
          // Dos filas intercaladas. Cada escama termina en el centro de la
          // anterior, dejando un borde dorado sobre la sombra azul.
          float y0 = fract(vPlaca.y) - .5;
          float y1 = abs(y0) - .5;
          vec2 lado = vec2(y0,y1);
          vec2 arco = vPlaca.x + vec2(.0,.5) + 2. * lado * lado;
          vec2 juntaD = abs(fract(arco)-.5);
          vec2 filoD = abs(fract(arco+.084)-.5);
          float aa = .022 + .35 * min(.5, ancho.x + ancho.y);
          float junta = 1.-smoothstep(.006,.04+aa,min(juntaD.x,juntaD.y));
          float filo = 1.-smoothstep(.006,.065+aa,min(filoD.x,filoD.y));
          tinta *= mix(vec3(1.),vec3(.72,.93,1.09),placaViva);
          tinta *= 1. - vec3(.44,.31,.18) * junta * detalle;
          tinta += vec3(.27,.18,.09) * filo * detalle;
          float amber = oro * (1.-vPlaca.w);
          tinta *= mix(vec3(1.),vec3(1.22,.82,.60),amber);
          tinta += vec3(.08,.032,.009)*amber;
          ${capa?`
          // Los pliegues del jinbaori siguen la línea central en reposo.
          // Solo cubren la garganta y el lomo. Las patas, la cola y los
          // ojos conservan su textura incluso en mitad de una curva.
          float curva=vPlaca.x+.29*cos(1.9*vPlaca.y);
          float franja=clamp((curva-1.04)/17.3,0.,1.);
          float vuelo=abs(fract(franja*3.2)-.5);
          float faldon=vPlaca.y+.20*cos(curva*1.8);
          vec2 punto=vec2(.5+.48*franja,1.-clamp(faldon*.186,0.,1.));
          vec3 bordado=texture2D(uTejido,punto).rgb;
          float ribete=smoothstep(4.63,4.91,faldon);
          bordado=mix(bordado,vec3(1.,.54,.10),ribete);
          bordado*=.89+.5*vuelo;
          float patron=smoothstep(1.01,1.41,curva)*(1.-smoothstep(17.9,18.27,curva));
          patron*=1.-smoothstep(5.15,5.38,faldon);
          tinta=mix(tinta,bordado,uSeco*patron*smoothstep(.03,.48,vPlaca.z));`:''}
          diffuseColor.rgb = tinta;`)
        .replace('#include <opaque_fragment>', `
          float halo = 1.-saturate(dot(normal,geometryViewDir));
          outgoingLight += halo * halo * mix(vec3(.085,.16,.23),vec3(.25,.092,.012),oro);
          // Reflejo en el iris al volver la cabeza hacia la luz.
          if (vPlaca.w > .001) {
            vec3 luz = normalize(vec3(-.256+uHakuAnimo.x,.421+uHakuAnimo.y,.87));
            float destello = smoothstep(.93,.995,dot(normal,luz));
            float sombra = 1.-smoothstep(.20,.50,tinta.g);
            vec3 anillo = vec3(.29,.18,.05)+sombra*(vec3(.27,.052,0.)*max(0.,uHakuAnimo.z)
              + vec3(-.23,.07,.53)*max(0.,-uHakuAnimo.z));
            float luna = smoothstep(.10,.38,tinta.b)*sombra*(.5+.5*uHakuAnimo.z);
            outgoingLight += vPlaca.w * (anillo*smoothstep(.22,.65,tinta.r)
              + vec3(.87,.91,1.)*destello*(1.+.43*uHakuAnimo.z)+vec3(.087,.26,.33)*luna);
          }
          #include <opaque_fragment>`);
      G.FZ_LOOK?.luzPersonaje?.(sh);
    };
  };

  // ---------- el personaje ----------
  // Inclinación del hocico, arco de los bigotes y apertura sin voz.
  // La mirada se resuelve con la columna existente, sin escalar la cara.
  const ANIMO = {
    idle: [0,0,0], smile: [.045,.07,.06], happy: [.087,.12,.14],
    win: [.135,.15,.23], ilusion: [.093,.096,.15], wow: [.122,.154,.39],
    focus: [-.07,-.04,0], angry: [-.091,.074,.08],
    sad: [-.15,-.165,0], cry: [-.165,-.18,.09], hurt: [-.103,-.093,.24]
  };
  const REACCION = {
    jump: 'happy', cheer: 'win', banzai: 'win', fist: 'win', wave: 'smile',
    dance: 'happy', bow: 'smile', hurt: 'hurt', fall: 'sad', dizzy: 'wow',
    punch: 'focus', throw: 'focus', push: 'focus'
  };
  const ACT = { jump: 1.3, cheer: 2.6, banzai: 2.6, fist: 2.2, dance: 4, spin: 2, wave: 2, bow: 2.4, fall: 2.2, hurt: 1, dizzy: 2, throw: 1.2, punch: .9, push: 1.4, skip: 2 };
  // Dos párpados y sus líneas de tinta en una única malla. Se apoyan en
  // la misma base rígida que la cabeza. No mover ni estirar los vértices
  // del hocico, los bigotes o las cejas cuando se cierran los ojos.
  const miradaHaku = (TH,R,g) => {
    const n=20,pts=[],tintas=[],caras=[];
    const color=[0xd7cabd,0xf9eddc,0x332639].map(x=>new TH.Color(x));
    const punto=(c)=>{
      pts.push(0,0,0);
      tintas.push(c.r,c.g,c.b);
    };
    for(let ojo=0;ojo<2;ojo++)for(let i=0;i<=n;i++){
      const a=pts.length/3;
      for(let j=0;j<6;j++)punto(color[[0,1,1,0,2,2][j]]);
      if(i)for(let j=0;j<6;j+=2)caras.push(a+j-6,a+j-5,a+j,a+j,a+j-5,a+j+1);
    }
    const geo=new TH.BufferGeometry(),pos=new TH.Float32BufferAttribute(pts,3);
    geo.setAttribute('position',pos);
    geo.setAttribute('color',new TH.Float32BufferAttribute(tintas,3));geo.setIndex(caras);
    const mat=new TH.MeshBasicMaterial({side:TH.DoubleSide,vertexColors:true});
    const lids=new TH.Mesh(geo,mat);lids.frustumCulled=false;lids.visible=false;g.add(lids);
    // Centro del ojo medido en la pose original, pasado a las coordenadas
    // locales del cuello una sola vez por instancia.
    const q={A:[],OX:[],OY:[],S:[]};
    R.dec(0,.118,.739,0,q);
    const x0=q.OX[0],y0=q.OY[0],z0=q.A[0],datos=pos.array;
    let cursor=0;
    function dibuja(c,X,Y,Z,s,l,r,alegre){
      lids.visible=l>.01||r>.01;if(!lids.visible)return;
      cursor=0;
      function vert(x,y,z){
        datos[cursor++]=c.x+s*(X.x*x+Y.x*y+Z.x*z);
        datos[cursor++]=c.y+s*(X.y*x+Y.y*y+Z.y*z);
        datos[cursor++]=c.z+s*(X.z*x+Y.z*y+Z.z*z);
      }
      for(let lado=-1;lado<=1;lado+=2){
        const f=lado<0?l:r;
        for(let j=0;j<=n;j++){
          const u=j*2/n-1,w=Math.sqrt(Math.max(0,1-u*u));
          const x=x0+lado*(.050-.012*u-.005*u*u),z=z0+.031*u;
          const medio=y0-.008*u,arriba=medio+.017*w,abajo=medio-.022*w;
          const cierre=medio+(alegre?.005:-.004)*w*w;
          const sup=arriba+(cierre-arriba)*f,inf=abajo+(cierre-abajo)*f;
          const grosor=.0021*f*w;
          vert(x,arriba,z);vert(x,sup,z);
          vert(x,inf,z);vert(x,abajo,z);
          vert(x+lado*.001,sup+grosor,z+.0005);vert(x+lado*.001,sup-grosor,z+.0005);
        }
      }
      pos.needsUpdate=true;
    }
    return {dibuja,dispose(){mat.dispose();geo.dispose();}};
  };
  const mon = async (h = 1.4) => {
    if (localStorage.kFzHaku === '0') return null; const R = await rest(); if (!R) return null; const TH = T();
    const g = new TH.Group(), mesh = build(R); g.add(mesh);
    // Cada ejemplar posee su mirada. Siguen compartidos el programa,
    // las texturas y los atributos de la piel en reposo.
    const iris={value:new TH.Vector3()};
    let capa=null;
    const vestir=mat=>{
      if(mesh.material!==R.mat) mesh.material.dispose();
      mesh.material=mat;
      if(mesh.geometry.attributes.placa)nacar(mat,capa,iris);
    };
    // La espalda se curva en CPU. Conservar el dibujo UV y suavizar solo el reflejo.
    if (localStorage.kFzPlush !== '0') {
      if (!R.satin) {
        R.satin = R.mat.clone(); R.satin.roughnessMap = null;
        R.satin.roughness = .86; R.satin.metalness = 0;
        R.satin.metalnessMap = null;
        R.placas = escamas(R);
      }
      mesh.geometry.setAttribute('placa', R.placas);
      vestir(R.satin.clone());
      g.userData.manto = mapa => {
        capa={mapa,seco:{value:1}};
        vestir(R.satin.clone());
        g.userData.seco=capa.seco;
      };
    }
    const LEN = h * 2.7, sc = LEN / R.Lm, segL = LEN * (1 - U0) / NB; // largo del dragón (local) y separación de eslabones
    const HOV0 = h * .95; let HOV = HOV0; // altura de vuelo (sin nube); en el pedestal de «Elige tu personaje» (userData.cap) vuela bajo para que se vea la cabeza
    g.userData.h = h; g.userData.w = h * .95; g.userData.pj = 'hakuryu'; g.userData.flyer = 1; g.userData.noFace = 1;
    // columna en el mundo (sigue a la cabeza) y en local (para doblar)
    const W = [], Lc = []; for (let j = 0; j <= NB; j++) { W.push(new TH.Vector3()); Lc.push(new TH.Vector3()); }
    // El podio encuadra la cabeza real aunque esté en mitad de una curva.
    g.userData.retrato = (centro, frente, boca) => {
      frente.subVectors(W[0], W[1]).normalize();
      boca.copy(W[0]).addScaledVector(frente, R.snA * sc * ws.x);
      boca.y += R.snY * sc * ws.x;
      centro.copy(W[0]).addScaledVector(frente, R.snA * sc * .74 * ws.x);
      centro.y += (R.snY + .05 * R.Lm) * sc * ws.x;
    };
    // En el tablado el dragón puede seguir volando con una orientación
    // distinta a la de la casilla. El punto de contacto sale de los labios
    // ya animados, en local, sin bigotes. No depende del origen del peón.
    const {nariz}=R;
    if(nariz.length){
      const labio=new TH.Vector3();
      g.userData.saludoDragon=(punto,frente)=>{
        frente.subVectors(Lc[0],Lc[1]).normalize();
        punto.set(0,0,0);
        for(const i of nariz)punto.add(labio.fromBufferAttribute(mesh.geometry.attributes.position,i));
        punto.divideScalar(nariz.length);
      };
    }
    const vel = new TH.Vector3(), head = new TH.Vector3(), tgt = new TH.Vector3(), tmp = new TH.Vector3(), inv = new TH.Matrix4(), wq = new TH.Quaternion(), ws = new TH.Vector3(), wp = new TH.Vector3();
    let init = false, t = 0, act = null, forced = null, frame = 0, lastP = null, spd = 0;
    const roll = new Float32Array(NB + 1);
    // patas vivas: cada dragón tiene su copia del reparto (las patas se recolocan en reposo y luego se doblan con el cuerpo)
    const LG = R.legs, D = LG ? { S: R.S.slice(), A: R.A.slice(), OX: R.OX.slice(), OY: R.OY.slice(), nor: R.nor.slice() } : null;
    // El modelo llega sin morphs de mandíbula. Aislar el mentón por
    // coordenadas de reposo, con el mismo peso en ambos lados de las costuras.
    const menton = [];
    // Filamentos delanteros del GLB, lejos de las cejas y las garras.
    // Dos giros rígidos con una transición corta en el nacimiento.
    const bigotes = [[], []];
    const ondular = localStorage.kFzFirmas !== '0' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (D) for (let i = 0; i < R.n; i++) {
      const x = R.pos[3*i], y = R.pos[3*i+1], z = R.pos[3*i+2];
      const w = smooth((y + .025) / .045) * smooth((z - .64) / .2) * smooth((.10 - y) / .085) * smooth((.135 - Math.abs(x)) / .065);
      if (w > 0) menton.push(i, w);
      if (ondular && z > .846 && y > .084 && Math.abs(x) > .05)
        bigotes[x > 0 ? 1 : 0].push(i, smooth((Math.abs(x) - .05) / .034));
    }
    let fija = null, emocion = null, hasta = 0, desde = 0, sesgo = 0;
    const parpados = ondular && miradaHaku(TH,R,g);
    const cabezaViva = (c,X,Y,Z,s)=>{
      (g.userData.tocado || g.userData.enCabeza)?.(c,X,Y,Z,s);
      if(!parpados)return;
      const gesto=t<hasta && emocion;
      const actitud=gesto || (act && ANIMO[REACCION[act.n]]) || fija;
      const u=gesto?t-desde:act?t-act.t0:100;
      const feliz=actitud===ANIMO.win || (actitud===ANIMO.smile && act?.n==='wave');
      const triste=actitud===ANIMO.hurt || actitud===ANIMO.sad || actitud===ANIMO.cry;
      const fase=t%4.67;
      const valor=(feliz||triste)&&u<.75
        ? smooth((u-.09)/.16)-smooth((u-.45)/.22)
        : smooth((fase-3.78)/.08)-smooth((fase-3.88)/.12);
      parpados.dibuja(c,X,Y,Z,s,feliz&&u<.75?0:valor,valor,feliz&&u<.75);
    };
    let saludo = 0, arco = 0, apertura = 0, dado = 0;
    const mood = (n, secs) => {
      const gesto = Object.hasOwn(ANIMO,n) && n !== 'idle' ? ANIMO[n] : null;
      if (secs === 0) fija = gesto;
      else { if(gesto!==emocion || t>=hasta)desde=t; emocion = gesto; hasta = t + (secs || 1.65); }
    };
    // En el podio el hocico marca la palmada y las vibrisas responden
    // después. Los tiempos los da la misma toma que el resto de la pareja.
    let saludoDuo=null;
    g.userData.saludoEquipo=(tiempo,lado,abrazo,venia=0,eco,demora=0)=>{
      if(tiempo==null){saludoDuo=null;return;}
      const r=saludoDuo ||= {};
      const u=tiempo-demora;
      const toca=smooth((tiempo-.27)/.29)-smooth((tiempo-.59)/.19);
      const reconoce=smooth(u/.18)-smooth((u-.51)/.31);
      const contesta=smooth((u-.54)/.23)-smooth((u-.88)/.27);
      r.x=lado*(.136*reconoce+.07*contesta);
      r.y=-.11*toca+.05*contesta;
      r.ojos=.34*reconoce+.44*contesta;
      r.morro=.093*reconoce-.164*venia+.05*contesta;
      r.fibras=.21*toca+(eco?.24:.14)*contesta;
      r.boca=.18*reconoce+.39*contesta;
    };
    const expresar = (dt, mirada, viaje) => {
      // La respiración del reto abre la mandíbula al soltar la brasa.
      // El sonido conserva la prioridad y el cuello sigue su resorte.
      const reto=g.userData.frenteFiesta;
      // El brillo alcanza el borde del ojo antes de que gire el
      // cuello. Usa la mirada del tablero, el premio o la pose de podio.
      const ojo=iris.value, actual=mirada?.recibe;
      const emocionOjo=emocion&&t<hasta ? emocion : (act&&ANIMO[REACCION[act.n]])||fija||ANIMO[mirada?.cara];
      const animo=actual ? (actual.sonrisa||actual.risa||0)-(actual.pena||actual.consuelo||0) : reto?.risa||6*(emocionOjo?.[0]||0);
      const velo=(actual?.sorpresa||0)+(reto?.atento||0);
      const sigue=1-Math.exp(-dt*16);
      // Los reflejos de los ojos se adelantan al giro del hocico y a la
      // devolución del saludo. Con voz, la luz sigue el acento y no el mero
      // movimiento de la mandíbula al respirar.
      const esperaOjo=actual||reto||act||viaje||t<hasta||hablando ? null : mirada?.espera;
      const vistaX=(saludoDuo?.x||0)+(actual?.visita?mirada.vistaX||0:actual?.vistaX||0)+(esperaOjo?.giro||0)-.11*curiosea;
      const vistaY=(saludoDuo?.y||0)+(actual?.visita?mirada.vistaY||0:actual?.vistaY||0)+(esperaOjo?.alto||0)+.09*acentoVoz+.06*curiosea;
      const luz=(saludoDuo?.ojos||0)+(esperaOjo?.sonrisa||0)+.31*acentoVoz+.23*curiosea-.41*(actual?.parpado||0);
      ojo.x+=(.29*Math.tanh(3*((mirada?.giro||reto?.mira||0)+vistaX))-ojo.x)*sigue;
      ojo.y+=(.17*velo+.098*animo+.36*(mirada?.alto||0)+vistaY-ojo.y)*sigue;
      ojo.z+=(Math.tanh(1.6*animo+.71*velo+luz)-ojo.z)*sigue;
      sesgo*=Math.exp(-dt*9);
      if(saludoDuo){
        saludo+=(saludoDuo.morro-saludo)*(1-Math.exp(-dt*12));
        arco+=(saludoDuo.fibras-arco)*(1-Math.exp(-dt*9));
        apertura+=(saludoDuo.boca-apertura)*(1-Math.exp(-dt*14));
        return;
      }
      if(reto){
        saludo+=(.13*reto.atento-.15*reto.pulso+.07*reto.risa-saludo)*(1-Math.exp(-dt*7));
        arco+=(.17*reto.atento+.12*reto.risa-arco)*(1-Math.exp(-dt*6));
        apertura+=(.43*reto.atento-apertura)*(1-Math.exp(-dt*12));
        return;
      }
      // Los bigotes acompañan la intención de la frase. La mandíbula
      // del protagonista sigue el sonido que se está reproduciendo.
      const dialogo=mirada?.recibe;
      if((dialogo?.dialoga || dialogo?.visita) && dialogo.atencion!=null && !act && t>=hasta) {
        const {atencion,cierre,risa,consuelo,escucha}=dialogo;
        const {desafio=0,oreja=0,tono=0}=dialogo;
        saludo+=(.11*atencion-.16*consuelo-.08*cierre+.07*risa-.08*desafio+.056*tono-saludo)*(1-Math.exp(-dt*9));
        arco+=(.20*atencion+.19*risa-.21*consuelo+.16*oreja-arco)*(1-Math.exp(-dt*7));
        apertura+=((escucha?.21*atencion:0)-apertura)*(1-Math.exp(-dt*13));
        return;
      }
      const listo=g.userData.compasDado;
      if(listo && !act && t>=hasta){
        saludo+=(.065+.64*listo.alto-.06*listo.ceja-saludo)*(1-Math.exp(-dt*8));
        arco+=(.05+.19*listo.risa-.085*listo.ceja-arco)*(1-Math.exp(-dt*7));
        apertura+=(.11+.39*listo.pulso-apertura)*(1-Math.exp(-dt*12));
        return;
      }
      // Cuando otro jugador piensa, aspira en un arco y deja caer los
      // bigotes al soltar el aire. Sólo rotan el hocico y los filamentos.
      const espera=mirada?.espera;
      if(espera && !act && !forced && t>=hasta && !fija && !viaje && !dado && !hablando &&
          !mirada.recibe && !mirada.cara && !g.userData.hold && !g.userData.gaze){
        sesgo+=espera.giro*(1-Math.exp(-dt*9));
        saludo+=(espera.alto-saludo)*(1-Math.exp(-dt*9));
        arco+=(.24*espera.acento+.12*espera.sonrisa-arco)*(1-Math.exp(-dt*8));
        apertura+=(espera.boca-apertura)*(1-Math.exp(-dt*12));
        return;
      }
      const evento = t < hasta && emocion;
      const pose = evento || (act && ANIMO[REACCION[act.n]]) ||
        (dado > .45 && ANIMO.ilusion) || (g.userData.gaze < -.5 && ANIMO.sad) ||
        (viaje && ANIMO[viaje.cara]) || (mirada && ANIMO[mirada.cara]) || fija || ANIMO.idle;
      // Hocico, bigotes y mandíbula llegan por separado al nuevo gesto.
      // Un segundo acontecimiento parte del gesto visible, incluso a mitad de vuelo.
      // Levanta el hocico, reconoce lo sucedido y suelta aire. Las
      // vibrisas responden con retraso. No reorientar el vuelo si ya
      // hay un compañero, un objeto o una ruta señalando adónde mirar.
      const u=evento ? t-desde : act ? t-act.t0 : -1;
      const ve=smooth(u/.135)-smooth((u-.24)/.28);
      const eco=smooth((u-.23)/.23)-smooth((u-.59)/.45);
      const suelta=smooth((u-.56)/.22)-smooth((u-.83)/.46);
      const feliz=pose===ANIMO.win || pose===ANIMO.happy || pose===ANIMO.ilusion || pose===ANIMO.smile;
      const pena=pose===ANIMO.sad || pose===ANIMO.cry || pose===ANIMO.hurt;
      const sorpresa=pose===ANIMO.wow;
      const atento=pose===ANIMO.focus || pose===ANIMO.angry;
      const alto=feliz ? -.112*ve+.172*eco-.09*suelta :
        pena ? .074*ve-.159*eco+.082*suelta :
        sorpresa ? .224*ve-.185*eco+.129*suelta : atento ? -.106*ve+.063*eco : 0;
      const hilos=feliz ? .174*ve-.145*eco+.122*suelta :
        pena ? -.21*ve+.097*suelta : sorpresa ? .205*ve-.251*eco+.071*suelta : 0;
      const soplo=sorpresa ? .37*ve+.22*eco-.17*suelta :
        feliz ? .27*eco+.12*suelta : pena ? .17*suelta : 0;
      if(!mirada?.recibe && !mirada?.giro && !viaje && !dado && !g.userData.gaze) {
        const vuelve=feliz ? -.157*ve+.088*eco : pena ? -.204*eco :
          sorpresa ? .156*ve-.261*eco+.1*suelta : 0;
        sesgo+=vuelve*(1-Math.exp(-dt*9));
      }
      saludo += (pose[0]+alto - saludo) * (1 - Math.exp(-dt*7));
      const r = !evento && mirada?.recibe?.propio && mirada.recibe;
      // Al ver perder a otro inclina los bigotes hacia la ficha y después
      // los eleva en respuesta. El cuello no absorbe la inclinación lateral.
      const vecino=!evento && actual?.sorpresa!=null && !actual.propio && !actual.encuentro ? actual : null;
      const meta = r ? .15*r.sonrisa + .09*r.sorpresa - .17*r.pena :
        vecino ? .082*vecino.sonrisa-.135*vecino.pena+.21*(vecino.vistaY||0) : pose[1]+hilos;
      arco += (meta - arco) * (1 - Math.exp(-dt*5));
      apertura += ((r ? r.boca : pose[2]+soplo) - apertura) * (1 - Math.exp(-dt*11));
    };
    // El hilo del lado al que atiende se adelanta a su pareja. El giro
    // se calcula sobre la base del GLB, antes de doblar la cadena, nunca
    // sobre la punta del cuadro anterior. Una segunda onda viaja a la cola.
    let vibrisa=0,contrapunto=0,ecoCola=0,clase=0,demora=0,alternancia=1;
    // Al escuchar recoge el
    // hocico y extiende las vibrisas antes de devolver la mirada. Este
    // pequeño asentimiento cede al dado y a la trayectoria de vuelo.
    let replica=0,colaReplica=0,cabeceo=0;
    const resuena=(dt,mirada)=>{
      const r=mirada?.recibe,postura=t<hasta?emocion:act?ANIMO[REACCION[act.n]]:fija;
      const premio=r?.sorpresa!=null&&!r.encuentro;
      const pierde=postura===ANIMO.sad||postura===ANIMO.cry||postura===ANIMO.hurt;
      const gana=postura===ANIMO.win||postura===ANIMO.happy||postura===ANIMO.ilusion;
      const tono=premio?(r.pierde?-1:1):pierde?-1:gana?1:r?.dialoga?2:0;
      if(tono!==clase){
        clase=tono;demora=0;
        if(tono)alternancia=alternancia>0?-.87:1;
      }
      demora+=dt;
      const u=demora*(alternancia>0?1:1.15);
      const alza=smooth(u/.136)-smooth((u-.14)/.26);
      const baja=smooth((u-.12)/.32)-smooth((u-.53)/.49);
      const eco=smooth((u-.36)/.19)-smooth((u-.57)/.22);
      const fuerza=premio&&!r.propio?.28:1;
      const alegre=.142*alza-.065*baja+.124*eco,pena=.055*alza-.161*baja;
      // Los bigotes prolongan el énfasis de la sílaba después del cierre.
      const escucha=mirada?.escucha&&!hablando&&!dado&&!act&&!premio
        ? Math.max(0,Math.min(1,mirada.respuesta||0)):0;
      const presion=escucha+.74*acentoVoz+.16*voz;
      replica+=(presion-replica)*(1-Math.exp(-dt*13));
      colaReplica+=(replica-colaReplica)*(1-Math.exp(-dt*5.6));
      const recoge=Math.max(0,colaReplica-replica);
      cabeceo=.067*recoge-.093*escucha-.047*colaReplica;
      const vozActiva=.039*voz+.083*acentoVoz+.097*replica-.15*recoge;
      const gesto=tono===1?alegre:tono===-1?pena:tono===2?.06*(r.risa||0):0;
      vibrisa+=(fuerza*gesto+vozActiva-vibrisa)*(1-Math.exp(-dt*17));
      const lado=.24*(mirada?.vistaX||0)+.044*(r?.oreja||0)+.061*(mirada?.espera?.acento||0);
      contrapunto+=(lado+fuerza*(tono?.041:0)*alternancia*(alza-eco)-contrapunto)*(1-Math.exp(-dt*13));
      ecoCola+=((tono===1?baja:tono===-1?-.77*baja:0)*fuerza-ecoCola)*(1-Math.exp(-dt*6));
    };
    const ondula = (l, lado) => {
      if (!l.length) return;
      const oscilacion=(.05+.028*activity)*Math.sin(t*3.8+lado*.43+.49*Math.sin(t*.78));
      const a=lado*Math.max(-.40,Math.min(.40,arco+vibrisa+lado*contrapunto+oscilacion));
      const c = Math.cos(a) - 1, s = Math.sin(a);
      for (let j = 0; j < l.length; j += 2) {
        const i = l[j], w = l[j+1], ix = i*3;
        const x = R.pos[ix] - lado*.05, y = R.pos[ix+1] - .09;
        D.OX[i] = R.OX[i] + w*(c*x-s*y);
        D.OY[i] = R.OY[i] + w*(s*x+c*y);
        D.nor[ix] = R.nor[ix] + w*(c*R.nor[ix]-s*R.nor[ix+1]);
        D.nor[ix+1] = R.nor[ix+1] + w*(s*R.nor[ix]+c*R.nor[ix+1]);
      }
    };
    let voz = 0, hablando = false;
    const diccion={aire:0,redondeo:0,cierre:0,acento:0};
    let acentoVoz=0;
    const hablar = dt => {
      const nivel=K.VOZ?.mouth?.('hakuryu',diccion);
      const pulso=nivel||0;
      const sonido=pulso*(1-.53*diccion.aire)*(1-.23*diccion.redondeo)*(1-.19*diccion.cierre);
      // La mandíbula abierta al inspirar no equivale a voz y no debe cortar el gesto.
      hablando = nivel != null;
      const pico=hablando ? (diccion.acento||0)*(1-.41*diccion.aire) : 0;
      acentoVoz+=(pico-acentoVoz)*(1-Math.exp(-dt*(pico>acentoVoz?26:7)));
      const volumen = hablando ? sonido : (apertura > .001 ? apertura : 0);
      if (!volumen && !voz) return;
      voz += (volumen - voz) * (1 - Math.exp(-dt * (volumen > voz ? 29 : 16)));
      if (voz < .001) voz = 0;
      for (let j = 0; j < menton.length; j += 2) {
        const i = menton[j];
        D.OY[i] = R.OY[i] - .035 * voz * menton[j+1];
      }
    };
    let lp = 0, lAmp = 0; const ang = [[0, 0], [0, 0], [0, 0], [0, 0]], LPH = [0, Math.PI, Math.PI + .6, .6]; // diagonal: delantera der. con trasera izq.
    const legPose = () => { const { idx, leg, w: wt, piv } = LG, P0 = R.pos, Q0 = R.nor;
      for (let k = 0, L = idx.length; k < L; k++) { const i = idx[k], a = ang[leg[k]], w = wt[k], pv = piv[leg[k]], j3 = i * 3;
        let x = P0[j3], y = P0[j3 + 1], z = P0[j3 + 2]; const a2 = a[1] * smooth((w - .5) / .5), a1 = a[0] * w;
        if (a2) { const c = Math.cos(a2), s = Math.sin(a2), dz = z - pv.kz, dy = y - pv.ky; z = pv.kz + dz * c - dy * s; y = pv.ky + dz * s + dy * c; } // codo/tobillo: la garra rema
        if (a1) { const c = Math.cos(a1), s = Math.sin(a1), dz = z - pv.hz, dy = y - pv.hy; z = pv.hz + dz * c - dy * s; y = pv.hy + dz * s + dy * c; } // hombro/cadera
        R.dec(x, y, z, i, D); const at = a1 + a2, c = Math.cos(at), s = Math.sin(at), nz = Q0[j3 + 2], ny = Q0[j3 + 1]; D.nor[j3 + 1] = nz * s + ny * c; D.nor[j3 + 2] = nz * c - ny * s; } };
    // chispitas
    const NS = 26, sl = new Float32Array(NS), sv = [];
    for (let i = 0; i < NS; i++) { sl[i] = Math.random(); sv.push(new TH.Vector3()); }
    const sg = new TH.BufferGeometry();
    // Float32BufferAttribute copia los datos. Escribir en el array de entrada
    // acumulaba todas las chispas en un punto blanco bajo el dragón.
    sg.setAttribute('position', new TH.Float32BufferAttribute(NS*3, 3));
    sg.setAttribute('color', new TH.Float32BufferAttribute(NS*3, 3));
    const sp = sg.attributes.position.array, luz = sg.attributes.color.array, cara = new TH.Vector3();
    const pts = new TH.Points(sg, new TH.PointsMaterial({ size: h * .082, map: glowTex(), vertexColors: true, color: 0xffcc64, transparent: true, depthWrite: false, blending: TH.AdditiveBlending, sizeAttenuation: true })); pts.frustumCulled = false; pts.visible = ondular; g.add(pts);
    // Cada gesto tiene su propia entrada y salida. Al hablar o estar sobre
    // el pedestal se conservan los acentos con menor amplitud.
    let effort = 0, trailTarget = 0, trail = 0, activity = 0;
    const path = (out, tt) => {
      const cp = !!g.userData.cap, held = !!g.userData.hold;
      HOV = cp ? h * .5 : HOV0;
      if (held) out.set(Math.sin(tt * 1.3) * h * .08, HOV + Math.sin(tt * 2.1) * h * .05, h * .35);
      else {
        const a = tt * .8;
        out.set(Math.sin(a) * h * .85, HOV + Math.sin(a * 2 + 1) * h * .12, Math.cos(a) * h * .55 + h * .2);
      }
      // El hocico queda justo bajo el dado. Conservar la onda del lomo
      // y el desfase de los bigotes durante la entrada y la salida del plano.
      if (dado > 0) {
        out.x += (-.23 * h - out.x) * dado;
        out.z += (.18 * h - out.z) * dado;
        out.y += (h * (.83 + .045 * Math.sin(tt * 3)) - out.y) * dado;
      }
      effort = trailTarget = 0;
      if (!act) return;
      const p = Math.min(1, (tt - act.t0) / act.d), n = act.n;
      const w = Math.sin(Math.PI * p) ** 2;
      const a = h * (held ? .33 : cp ? .42 : 1), cycle = p * Math.PI * 2;
      const prep = smooth(p / .18) * (1 - smooth((p - .18) / .17));
      const strike = smooth((p - .2) / .18) * (1 - smooth((p - .42) / .39));
      effort = w;
      if (n === 'jump' || n === 'skip') {
        out.y += a * (.62 * w - .12 * prep); out.z += .17 * a * w;
        trailTarget = .2 * w;
      } else if (n === 'wave') {
        out.x += a * .33 * w * Math.sin(cycle * 1.55);
        out.y += a * .21 * w; out.z += .1 * a * w;
      } else if (n === 'bow') {
        out.y -= .32 * a * w; out.z += .26 * a * w;
      } else if (n === 'push' || n === 'punch' || n === 'throw' || n === 'fist') {
        out.z += a * (.52 * strike - .15 * prep);
        out.y += a * ((n === 'throw' || n === 'fist' ? .35 : .11) * strike - .09 * prep);
        out.x += a * (n === 'punch' ? -.14 : .1) * w;
        trailTarget = .21 * strike;
      } else if (n === 'fall' || n === 'hurt') {
        out.z -= .32 * a * strike; out.y -= a * .25 * w;
        out.x += .13 * a * Math.sin(cycle) * w;
      } else if (n === 'dizzy') {
        out.x += a * .27 * Math.sin(cycle * 1.5) * w; out.y -= .16 * a * w;
      } else if (n === 'cheer' || n === 'banzai') {
        out.y += a * ((n === 'banzai' ? .72 : .54) * w - .08 * prep);
        out.x += .29 * a * Math.sin(cycle) * w;
        out.z += .2 * a * w;
      } else {
        const angle = n === 'dance' ? cycle * 1.5 : cycle;
        out.x += Math.sin(angle) * a * .43 * w;
        out.z += Math.cos(angle) * a * .34 * w;
        out.y += a * w * (.31 - .13 * Math.cos(2 * angle));
      }
      if (p >= 1) act = forced ? { n: forced, t0: tt, d: ACT[forced] || 2 } : null;
    };
    // Orientación independiente de la velocidad instantánea. El hocico no
    // gira en seco al invertir una curva o pasar al diálogo.
    const front = new TH.Vector3(), aim = new TH.Vector3(), behind = new TH.Vector3();
    let yaw = 0, pitch = 0, fase = 0, banqueo = 0;
    const rumbo = new TH.Vector3(), tramo = new TH.Vector3();
    let espera = 0, curiosea = 0, turno = 0;
    const vuelo = ondular && localStorage.kFzVida !== '0';
    const tick = (dt) => { if (!g.parent) return; t += dt; g.updateWorldMatrix(true, false);
      // En selección el usuario gira el pedestal, no la trayectoria del dragón.
      // Simular en local evita que la cola tenga que alcanzar al hocico.
      const local = g.userData.pedestal;
      if (local) { wp.set(0,0,0); ws.setScalar(1); inv.identity(); }
      else { g.matrixWorld.decompose(wp, wq, ws); inv.copy(g.matrixWorld).invert(); }
      const S = ws.x || 1;
      if (lastP) { const d = Math.hypot(wp.x - lastP.x, wp.z - lastP.z); spd += ((dt ? d / dt : 0) - spd) * Math.min(1, dt * 6); } lastP = (lastP || new TH.Vector3()).copy(wp);
      const tirando = vuelo && !local && g.userData.gaze > .3 && g.userData.lean > 0;
      if (tirando || dado) {
        dado += ((tirando ? 1 : 0) - dado) * (1 - Math.exp(-dt * 7));
        if (!tirando && dado < .001) dado = 0;
      }
      path(tgt, t);
      const mv = Math.min(1, spd / (h * S * 1.5));
      // Al entrar en el plano de turno, recoger la órbita con el resorte
      // de vuelo. La cabeza se asoma y conserva el vaivén. La cola sigue
      // la cadena real, sin bloquearla como en un retrato de selección.
      const st = !local && G._fz?.()?.st;
      const encuadre = st && st.s === g.parent && st._last?.[4]?.fichas?.includes(g);
      const posa = encuadre && !tirando && !act && !g.userData.hold && mv < .18;
      turno += ((posa ? 1 : 0) - turno) * (1 - Math.exp(-dt * 9));
      if (turno > .001) {
        tgt.x += (h * (.17 + .105 * Math.sin(t * 1.3)) - tgt.x) * turno;
        tgt.z += (h * .26 - tgt.z) * turno;
      }
      tgt.y += mv * h * .25; tgt.z -= mv * h * .2; tgt.x *= 1 - mv * .7;
      const viaje = g.userData.viaje?.tick(dt);
      const mirada = g.userData.observar?.(dt, !local && !g.userData.hold && !act && !viaje && mv < .15);
      const compas=g.userData.compasDado;
      if(vuelo && compas){
        tgt.y-=h*.19*compas.flexion;
        tgt.z+=h*.27*compas.pulso;
        tgt.x+=h*.54*compas.giro;
      }
      if (vuelo && mirada?.recibe) {
        // El hocico avanza al recoger el premio y la cola lo sigue a
        // través de la cadena de longitud fija. Mantener las colisiones.
        const r = mirada.recibe;
        tgt.x += h * r.giro * .60;
        tgt.y += h * r.acento * .16;
        tgt.z += h * r.acento * .23;
        if(r.visita)tgt.z-=h*(.19*r.foco+.09*r.acento);
      }
      if (viaje) {
        // En vuelo el hocico guía el arco. Al frenar, recoger la cabeza
        // con el resorte que ya arrastra la cola, sin recolocar eslabones.
        tgt.x += h * .23 * viaje.curva;
        tgt.z += h * .53 * viaje.abre;
        tgt.y += h * (.14 * viaje.abre - .76 * viaje.cuerpo + .09 * viaje.aire);
      }
      if (!local) g.localToWorld(tgt); const SOL = local ? null : solids(g), mS = h * S * .3; if (SOL) pushOut(SOL, tgt, mS * 1.3);
      if (!init) { init = true; head.copy(tgt);
        front.set(0, 0, 1); if (!local) front.transformDirection(g.matrixWorld);
        yaw = Math.atan2(front.x, front.z); pitch = 0; vel.set(0, 0, 0); const r = h * .45 * S, st = segL * S / r; for (let j = 0; j <= NB; j++) { const a = -j * st; W[j].set(wp.x + Math.sin(a) * r, tgt.y - j * .012 * h * S, wp.z + Math.cos(a) * r); } W[0].copy(head); }
      // la cabeza va hacia su ruta con resorte (sin tirones al brincar de casilla)
      const steps = Math.max(1, Math.ceil(dt * 60 - 1e-6)), sub = dt / steps;
      for (let i = 0; i < steps; i++) {
        vel.addScaledVector(tmp.copy(tgt).sub(head), 46 * sub).multiplyScalar(1 - 12 * sub);
        head.addScaledVector(vel, sub);
      }
      W[0].copy(head); if (SOL && pushOut(SOL, W[0], mS)) head.copy(W[0]);
      const hold = g.userData.hold;
      const atencion = vuelo && mirada?.enTablero ? smooth(Math.abs(mirada.giro) / .22) : 0;
      const follow = hold ? .06 : g.userData.cap ? .18 : .83 - .67 * atencion;
      front.set(0, 0, 1); if (!local) front.transformDirection(g.matrixWorld);
      aim.copy(vel).multiplyScalar(1 / (h * S)).clampLength(0, 1);
      aim.multiplyScalar(follow).addScaledVector(front, 1 - follow);
      if (turno > .001) aim.lerp(tmp.set(front.x - .59 * front.z, 0, front.z + .59 * front.x), turno * .88);
      // Orientar el morro y dejar que la cadena siga al cuello sin escalar la malla.
      if (vuelo) { expresar(dt, mirada, viaje); resuena(dt,mirada); }
      if (dado) aim.lerp(tmp.set(front.x + .28 * front.z, 0, front.z - .28 * front.x), dado);
      // Durante el saludo, la velocidad de la órbita en reposo podría
      // orientar el hocico en dirección opuesta al vecino. Dar prioridad
      // al giro hacia él sin cambiar el límite angular del cuello.
      const relevo = vuelo && mirada?.recibe;
      if (relevo?.foco) {
        const v = relevo.vecino.position;
        g.parent.localToWorld(tmp.copy(v)).sub(wp).setY(0).normalize();
        aim.lerp(tmp.lerp(front, .58), relevo.foco);
      }
      // Hakuryū inclina el hocico, se asoma y vuelve a mirar al frente.
      // La curva recorre el cuello a través de la cadena existente. El
      // giro no altera la trayectoria, las distancias ni el eje del pedestal.
      if (vuelo) {
        const libre = (local || (mirada?.enTablero && !hold && mv < .15)) &&
          !act && !forced && !dado && !mirada?.espera && !mirada?.recibe && !mirada?.cara && !g.userData.gaze && !voz;
        espera = libre ? espera + dt : 0;
        const u = (espera - 1.2) % 7.3;
        const asoma = smooth(u / .55) - smooth((u - .88) / .82);
        curiosea += (asoma - curiosea) * (1 - Math.exp(-dt * 12));
      }
      const turn = Math.atan2(aim.x, aim.z) + (viaje?.giro || 0) + (mirada?.giro || 0) + (compas?.giro || 0) - .43 * curiosea + sesgo - yaw;
      const delta = Math.atan2(Math.sin(turn), Math.cos(turn));
      yaw += Math.max(-2.75 * dt, Math.min(2.75 * dt, delta * (1 - Math.exp(-dt * 6))));
      const tilt = Math.max(-.26, Math.min(.26, vel.y / (h * S) * .29));
      pitch += (Math.max(-.38, Math.min(.38, tilt * (1 - dado) + .25 * dado + saludo + (viaje?.alto || 0) + .052 * voz + .082 * acentoVoz + (viaje ? 0 : cabeceo) + .145 * curiosea + (mirada?.alto || 0))) - pitch) * (1 - Math.exp(-dt * 6));
      behind.set(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
      // el cuerpo sigue a la cabeza: cada eslabón a su distancia del anterior, con un poco de rigidez para curvas suaves
      const seg = segL * S, gy = wp.y + h * S * .5; // el cuerpo nunca baja tanto que las patas toquen el suelo
      W[1].copy(head).addScaledVector(behind, seg);
      if (SOL) pushOut(SOL, W[1], mS);
      for (let j = 2; j <= NB; j++) { const a = W[j - 1], b = W[j]; tmp.copy(b).sub(a); const l = tmp.length() || 1; b.copy(a).addScaledVector(tmp, seg / l);
        tmp.copy(a).sub(W[j - 2]).normalize().multiplyScalar(seg).add(a);
        b.lerp(tmp, 1 - Math.exp(-dt * (j < 6 ? 15 : 5)));
        if (g.userData.hold) { tmp.copy(W[0]).addScaledVector(front, -seg * j); tmp.y += Math.sin(j * .35 + t * 2) * seg * 1.8; b.lerp(tmp, 1 - Math.exp(-dt * 3)); } // diálogo: el cuerpo se acomoda detrás de la cabeza (de frente a la cámara)
        // Impedir pliegues sobre el cuello y conservar el largo de cada eslabón.
        const prev = aim.copy(a).sub(W[j - 2]).normalize();
        const dir = tmp.copy(b).sub(a).normalize(), dot = dir.dot(prev);
        // Plegado gradual. Evitar normalizar una tangente casi opuesta al girar.
        const bendWeight = 1 - smooth((dot - .58) / .42);
        dir.lerp(prev, .77 * bendWeight).normalize();
        if (Math.abs(dir.y) > .72) {
          dir.y = Math.sign(dir.y) * .72;
          dir.normalize();
        }
        b.copy(a).addScaledVector(dir, seg);
        if (b.y < gy) b.y = gy; if (SOL) pushOut(SOL, b, mS); }
      // a local + onda de serpiente (de lado y arriba/abajo), más fuerte hacia la cola
      for (let j = 0; j <= NB; j++) Lc[j].copy(W[j]).applyMatrix4(inv);
      // El cuello inicia el viraje y el lomo lo sigue. La inclinación
      // no se transmite a la cola de golpe. El cambio de velocidad conserva
      // la fase de la onda, también al pasar a la vitrina.
      const fr = frames(Lc);
      const alabeo = vuelo && !hold ? Math.max(-.20, Math.min(.20, -.54 * delta + (viaje?.banco || 0))) : 0;
      banqueo += (alabeo - banqueo) * (1 - Math.exp(-dt * 6));
      fase += dt * (vuelo ? 3.45 + .94 * mv + .62 * activity : 4.2);
      const ph = fase;
      rumbo.set(0, 0, -1);
      for (let j = 1; j <= NB; j++) {
        const s = j / NB, e = smooth(s / .25) * (.75 + .25 * s);
        // El golpe se extingue antes de las patas traseras. El paso
        // siguiente mantiene la longitud exacta de cada segmento.
        const respuesta=ecoCola*smooth((s-.47)/.53);
        const a = Math.sin(s * 9.5 - ph) * h * (.064+.033*respuesta) * e;
        const b = (Math.cos(s * 9.5 - ph * 1.1)*.032+.041*Math.max(0,respuesta))*h*e;
        Lc[j].addScaledVector(fr.Xn[j], a).addScaledVector(fr.Nn[j], b);
        roll[j] = (Math.sin(s * 9.5 - ph - .8) * .18 + banqueo * (1 - .7 * s)) * e;
        // La onda añadida después de resolver la cadena cambiaba la
        // longitud de los tramos. Proyectar cada punto sobre su arco de
        // radio fijo y limitar la curvatura antes de mover piel y garras.
        tramo.subVectors(Lc[j], Lc[j - 1]);
        if (tramo.lengthSq() < 1e-12) tramo.copy(rumbo);
        else tramo.normalize();
        if (j > 1) {
          const c = tramo.dot(rumbo);
          if (c < .94) tramo.lerp(rumbo, .73 * (1 - smooth((c - .48) / .46))).normalize();
        }
        Lc[j].copy(Lc[j - 1]).addScaledVector(tramo, segL);
        rumbo.copy(tramo);
      }
      if (LG) { // patas: reman despacio al flotar, más rápido al festejar y se pegan hacia atrás cuando vuela rápido
        activity += (effort - activity) * (1 - Math.exp(-dt * 8));
        const tgtA = g.userData.hold ? .7 : 1; lAmp += (tgtA - lAmp) * Math.min(1, dt * 2); lp += dt * (2.4 + activity * 1.6 + mv * 1.5);
        trail += (Math.min(.34, mv * .32 + trailTarget) - trail) * (1 - Math.exp(-dt * 9));
        for (let l = 0; l < 4; l++) {
          const u = lp + LPH[l], hind = l > 1;
          // Recoger las cuatro garras al planear y extender la exterior
          // ligeramente antes que la interior al salir de la curva.
          const giro = banqueo * (l % 2 ? 1 : -1);
          const a = lAmp * (vuelo ? 1 - .31 * mv : 1);
          ang[l][0] = (Math.sin(u) * (hind ? .3 : .38) + (hind ? -.05 : .05)) * a - trail + giro * .42;
          ang[l][1] = Math.sin(u - 1.3 + giro) * (hind ? .32 : .42) * a;
        }
        legPose(); }
      hablar(dt);
      ondula(bigotes[0], -1); ondula(bigotes[1], 1);
      if(g.userData.seco)g.userData.seco.value=g.userData.enCabeza?0:1;
      bend(R, mesh, Lc, sc, roll, D, cabezaViva); if (++frame % 20 === 1) { mesh.geometry.computeBoundingBox(); mesh.geometry.computeBoundingSphere(); }
      // Las chispas nacen en el lomo y se apagan al acercarse a la cara.
      if (!pts.visible) return;
      cara.subVectors(Lc[0], Lc[1]).normalize().multiplyScalar(R.snA * sc * .74).add(Lc[0]);
      cara.y += (R.snY + .05 * R.Lm) * sc;
      for (let i = 0; i < NS; i++) { sl[i] += dt * .7; if (sl[i] >= 1) { sl[i] -= 1; const j = 2 + Math.floor(Math.random() * (NB - 4)); sv[i].copy(Lc[j]).add(tmp.set((Math.random() - .5) * h * .3, h * .15, (Math.random() - .5) * h * .3)); }
        tmp.copy(sv[i]); tmp.y += sl[i]*h*.5;
        const lejos = smooth((tmp.distanceToSquared(cara)/(h*h) - .15)/.22);
        const brillo = lejos * 4 * sl[i] * (1-sl[i]);
        luz[i*3] = luz[i*3+1] = luz[i*3+2] = brillo;
        tmp.toArray(sp, i*3);
      }
      sg.attributes.color.needsUpdate = sg.attributes.position.needsUpdate = true;
      pts.material.opacity = .46 + .18 * Math.sin(t * 3);
    };
    // reloj propio: corre mientras se dibuja (como los demás personajes)
    let seen = 0, last = 0, run = false; const loop = (now) => { if (now - seen > 400 || !g.parent) { run = false; last = 0; return; } const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; try { tick(dt); } catch (e) { console.warn('hakuryu', e); } requestAnimationFrame(loop); };
    mesh.onBeforeRender = () => { seen = performance.now(); if (!run) { run = true; requestAnimationFrame(loop); } };
    const startAct = (n, secs) => { if (n === 'idle' || n === 'walk' || n === 'run') { act = null; return; } act = { n, t0: t, d: secs || ACT[n] || 2 }; if (K.VOZ) try { K.VOZ.act('hakuryu', n, g); } catch (e) { } };
    g.userData.onTop = (ro = 60) => { [mesh, pts].forEach(o => { o.renderOrder = ro; }); vestir(mesh.material.clone()); mesh.material.transparent = true; mesh.material.depthWrite = true; };
    Object.assign(g.userData, {
      act: (n, secs) => startAct(n, secs), mood, has: (n) => n === 'idle' || n === 'walk' || n === 'run' || !!ACT[n],
      force: (n) => { forced = ACT[n] ? n : null; startAct(n); }, pose: () => 0, anim: () => [act ? act.n : 'idle', 1], dispose: () => { parpados?.dispose(); if(mesh.material!==R.mat)mesh.material.dispose(); mesh.geometry.dispose(); sg.dispose(); pts.material.dispose(); },
      snap: (tt = 2) => { init = false; for (let k = 0; k < Math.round(tt * 60); k++) tick(1 / 60); } }); // arma la pose sin esperar (fotos, selección)
    // primera pose ya enroscada (la caja de medidas no queda como dragón recto)
    try { g.updateMatrixWorld(true); const keep = g.parent; const tmpP = new TH.Group(); tmpP.add(g); for (let k = 0; k < 90; k++) tick(1 / 60); tmpP.remove(g); if (keep) keep.add(g); } catch (e) { console.warn('hakuryu pose', e); }
    return g;
  };

  // ---------- estatua de bronce: el mismo dragón enroscado en una roca, escupiendo agua a la pileta (chōzuya) ----------
  // resample: puntos a distancias iguales sobre una polilínea
  const resample = (pts, n, step) => { const TH = T(), out = [pts[0].clone()]; let k = 0, rem = step, cur = pts[0].clone();
    while (out.length < n && k < pts.length - 1) { const nx = pts[k + 1], d = cur.distanceTo(nx); if (d >= rem) { cur.lerp(nx, rem / d); out.push(cur.clone()); rem = step; } else { rem -= d; cur.copy(nx); k++; } }
    while (out.length < n) out.push(out[out.length - 1].clone().add(new TH.Vector3(0, -step, 0))); return out; };
  const statue = async (h = 2.2) => {
    const R = await rest(); if (!R) return null; const TH = T(), g = new TH.Group();
    const bronze = R.mat.clone(); bronze.color = new TH.Color(0xc29a5c); bronze.metalness = .75; bronze.roughness = .38; if (bronze.emissive) bronze.emissive.setHex(0x080604);
    const mesh = build(R, bronze); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
    const LEN = h * 4, sc = LEN / R.Lm, segL = LEN * (1 - U0) / NB, rr = h * .3, H = h * 1.25, Rh = rr + h * .33;
    // la columna: el pecho se apoya arriba de la roca mirando al frente (+z) y el cuerpo baja dando vueltas alrededor
    const raw = [new TH.Vector3(0, H + h * .12, rr * .35), new TH.Vector3(-rr * .5, H + h * .02, -rr * .2)];
    for (let k = 0; k <= 80; k++) { const q = k / 80, th = Math.PI * 1.45 + q * Math.PI * 1.7; raw.push(new TH.Vector3(Math.sin(th) * Rh, H - h * .1 - q * (H - h * .32), Math.cos(th) * Rh)); }
    const C = resample(raw, NB + 1, segL); bend(R, mesh, C, sc); mesh.geometry.computeBoundingBox(); mesh.geometry.computeBoundingSphere();
    // roca (esfera deformada, como piedra de río) y pileta de piedra con agua al frente
    const rock = new TH.Mesh(new TH.IcosahedronGeometry(1, 3), new TH.MeshStandardMaterial({ color: 0x6f6d62, roughness: .95, flatShading: true }));
    { const p = rock.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .12 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 - y * 2), w = 1 - .25 * Math.max(0, y); p.setXYZ(i, x * f * rr * w, (y * .5 + .5) * H * (1 + .04 * f), z * f * rr * w); } rock.geometry.computeVertexNormals(); }
    rock.castShadow = rock.receiveShadow = true; g.add(rock);
    const stone = new TH.MeshStandardMaterial({ color: 0x8d8a80, roughness: .9 }), bz = rr + h * .55;
    const basin = new TH.Mesh(new TH.CylinderGeometry(h * .42, h * .36, h * .3, 28), stone); basin.position.set(0, h * .15, bz); basin.castShadow = basin.receiveShadow = true; g.add(basin);
    const water = new TH.Mesh(new TH.CircleGeometry(h * .36, 28), new TH.MeshStandardMaterial({ color: 0x3f8fb0, roughness: .08, metalness: .3, transparent: true, opacity: .85 })); water.rotation.x = -Math.PI / 2; water.position.set(0, h * .29, bz); g.add(water);
    // dónde quedó el hocico: el vértice más adelantado de la cabeza
    const t0 = C[0].clone().sub(C[1]).normalize(), fr0 = frames(C), snout = C[0].clone().addScaledVector(t0, R.snA * sc).addScaledVector(fr0.Nn[0], R.snY * sc);
    { const fw = t0.clone().setY(0).normalize(), bp = snout.clone().addScaledVector(fw, h * .3); bp.y = 0; const l = Math.hypot(bp.x, bp.z), mn = rr + h * .45; if (l < mn) bp.multiplyScalar(mn / (l || 1)); basin.position.set(bp.x, h * .15, bp.z); water.position.set(bp.x, h * .29, bp.z); }
    g.userData.face = Math.atan2(t0.x, t0.z); // hacia dónde mira la cabeza (para voltearla al camino)
    // chorrito de agua del hocico a la pileta
    const wm = new TH.MeshStandardMaterial({ color: 0xbfe8ff, roughness: .05, metalness: .1, transparent: true, opacity: .55 }), tgtW = water.position.clone(), d = tgtW.clone().sub(snout);
    const jet = new TH.Mesh(new TH.CylinderGeometry(h * .025, h * .035, d.length(), 8), wm); jet.position.copy(snout).addScaledVector(d, .5); jet.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.clone().normalize()); g.add(jet);
    // ojos que se encienden al despertar (sprites aditivos, sin luces nuevas en el tablero)
    const eyes = new TH.Group(), eg = new TH.SpriteMaterial({ map: glowTex(), color: 0xffd36a, transparent: true, opacity: 0, depthWrite: false, blending: TH.AdditiveBlending });
    const head = C[0].clone().addScaledVector(t0, R.snA * .8 * sc).addScaledVector(fr0.Nn[0], (R.snY + .05 * R.Lm) * sc);
    [-1, 1].forEach(sd => { const e = new TH.Sprite(eg); e.scale.setScalar(h * .3); e.position.set(sd * h * .08, 0, 0); eyes.add(e); }); eyes.position.copy(head); g.add(eyes);
    g.userData.eyes = (k) => { eg.opacity = k; }; g.userData.headAt = eyes.position.clone(); g.userData.snout = snout; g.userData.h = H + h * .6; g.userData.top = new TH.Vector3(0, H + h * .5, 0);
    return g;
  };

  G.FZ_HAKU = { mon, statue, rest, build, bend, resample, U0, NB, on: () => localStorage.kFzHaku !== '0' };
})();
