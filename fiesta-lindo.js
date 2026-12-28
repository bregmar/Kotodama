// Kotodama: acabado «mundo de juguete» de los tableros de la Fiesta (pedido de Mario 2026-12-20 con una foto de Kirby y la tierra olvidada:
// «que todos los mapas se vean así de bien, mira el nivel de detalle y belleza»).
// Lo que hace, en todos los tableros sin tocar cada mapa:
//  - pasto en matas mullidas (hojas anchas que se curvan, raíz oscura y punta clara) en vez de picos sueltos;
//  - el suelo verde con pelito de alfombra y franjas suaves de pasto cortado;
//  - flores de copa y margaritas con centro dorado;
//  - nubes de algodón en 3D alrededor del mapa que se mueven despacio (solo de día).
// El desenfoque del fondo va en fiesta-look.js y la cámara suave en fiesta.js.  Apagar: localStorage.kFzLindo = '0'.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzLindo === '0'; } catch (e) { return false; } };
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const LI = G.FZ_LINDO = { on: () => !off() };

// ---------- pasto en matas mullidas ----------
// Siete hojas arqueadas y seis brotes. Índices compartidos en el pliegue:
// 27 triángulos como antes y 53 vértices en lugar de 81 por mata.
const prado = localStorage.kFzPrado !== '0';
const matita = () => {
  const TH = T(), P = [], C = [], N = [], I = [];
  const hoja = (a, r, h, arco, ancho, corta) => {
    const i = P.length / 3, dx = Math.cos(a), dz = Math.sin(a);
    const k = .5 + .5 * Math.cos(a * 3.7);
    const vert = (t, lado) => {
      const d = r + arco * t * t;
      const w = lado * ancho * (1 - t * .72) + (k - .5) * .053 * t;
      P.push(dx * d - dz * w, h * t * (1 - .11 * t), dz * d + dx * w);
      const luz = .85 + k * .25 - .14 * lado;
      C.push((.14 + 1.41 * t * t) * luz, (.28 + .93 * t) * luz, (1.6 - .81 * t) * luz);
      N.push(dx * .24 - dz * lado * .17, .96, dz * .24 + dx * lado * .17);
    };
    vert(0, -1); vert(0, 1);
    if (corta) I.push(i, i + 1, i + 2);
    else {
      vert(.59, -1); vert(.59, 1);
      I.push(i, i+1, i+3, i, i+3, i+2, i+2, i+3, i+4);
    }
    vert(1, 0);
  };
  // Conservar las cinco muestras por hoja del modelo de nueve hojas.
  // Así el cambio de detalle no desplaza las plantas ni los decorados.
  for (let j = 0; j < 9; j++) {
    const a = 2.4 * j + rnd(-.19, .19), r = rnd(.01, .144);
    const h = rnd(.227, .385), arco = rnd(.068, .133), ancho = rnd(.016, .03);
    hoja(a, r, h, arco, ancho, j >= 7);
    if (j < 4) hoja(a + .84, .19 - .42*r, h * .77, arco * .72, ancho * .83, true);
  }
  const g = new TH.BufferGeometry();
  g.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new TH.Float32BufferAttribute(C, 3));
  g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return g;
};
let tuftGeo = null;
const tuft = () => { if (tuftGeo) return tuftGeo; if (prado) return tuftGeo = matita(); const TH = T(), pos = [], col = [];
  const NB = 9; for (let k = 0; k < NB; k++) { const a = k / NB * Math.PI * 2 * 2 + rnd(-.4, .4), r0 = rnd(0, .2), h = rnd(.17, .33), out = rnd(.04, .1), w = rnd(.035, .05);
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx; // dirección hacia afuera y de lado
    const P = (t, s) => { const bend = out * t * t, wd = w * (t < .62 ? 1 - t * .25 : (1 - t) * 2.9) * s; return [dx * (r0 + bend) + px * wd, h * t * (1 - .12 * t), dz * (r0 + bend) + pz * wd]; };
    const C = (t) => { const v = t < .5 ? .66 + t * .5 : .91 + (t - .5) * .5; return [v * (.64 + .64 * t), v * 1.02, v * (1.22 - .52 * t)]; }; // raíz oscura, punta clara y amarillenta
    const T0 = 0, T2 = .72, T3 = 1;
    const quad = (ta, tb) => { const a0 = P(ta, -1), a1 = P(ta, 1), b0 = P(tb, -1), b1 = P(tb, 1), ca = C(ta), cb = C(tb); pos.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); col.push(...ca, ...ca, ...cb, ...ca, ...cb, ...cb); };
    quad(T0, T2); { const a0 = P(T2, -1), a1 = P(T2, 1), tp = P(T3, 0), ca = C(T2), ct = C(T3); pos.push(...a0, ...a1, ...tp); col.push(...ca, ...ca, ...ct); } }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  // normales hacia arriba: con luz de arriba la mata se ve suave, como felpa, y no con caras que parpadean
  const N = g.attributes.normal; for (let i = 0; i < N.count; i++) { const x = N.getX(i) * .35, y = .94, z = N.getZ(i) * .35, l = Math.hypot(x, y, z); N.setXYZ(i, x / l, y / l, z / l); }
  return tuftGeo = g; };
// colores más vivos y alegres, como de juguete (se mezclan con los del mapa para que cada uno conserve su tono)
const vivid = (c) => { const TH = T(), o = new TH.Color(c), hsl = {}; o.getHSL(hsl); return o.setHSL(hsl.h, Math.min(1, hsl.s * 1.12 + .04), Math.min(.62, hsl.l * 1.04)); };

const grass0 = (FX) => FX._grass0 || (FX._grass0 = FX.grass);
LI.patch = () => { const FX = G.FZ_FX; if (!FX || FX._lindo) return; FX._lindo = 1; const g0 = grass0(FX), f0 = FX.flowers;
  FX.grass = (st, n, spot, cols, scale = 1) => { if (off()) return g0(st, n, spot, cols, scale); const TH = T(); if (!TH.InstancedMesh) return null; FX.T && st.upd && !st._fxT && (st._fxT = 1, st.upd.push((t) => { FX.T.value = t; }));
    const m = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: TH.DoubleSide }); FX.wind(m, .3, 'lindo');
    // Usar la normal de la mata en ambas caras. Si fiesta-cesped la fija también, la segunda asignación conserva su dirección.
    const viento = m.onBeforeCompile;
    m.onBeforeCompile = (sh, renderer) => {
      viento(sh, renderer);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
    };
    const N = Math.round(n * 1.5), im = new TH.InstancedMesh(tuft(), m, N), o = new TH.Object3D(), c = new TH.Color(); let k = 0; const cs = cols.map(vivid);
    const estacion = st.s.userData.estacion;
    if (estacion) {
      const tinte = new TH.Color(estacion.hierba);
      cs.forEach(color => color.lerp(tinte, .32));
    }
    for (let i = 0; i < N * 3 && k < N; i++) { const p = spot(i % (n * 3)); if (!p) continue; o.position.set(p[0] + rnd(-.12, .12), p[1] - .03, p[2] + rnd(-.12, .12)); o.rotation.set(0, rnd(0, 6.28), 0); const s = rnd(.75, 1.25) * scale; o.scale.set(s * 1.68, s * rnd(.85, 1.2), s * 1.68); o.updateMatrix(); im.setMatrixAt(k, o.matrix);
      // Manchas de color continuas en el terreno, calculadas solo al plantar.
      const sol = .5 * (Math.sin(p[0] * 1.3 + p[2] * .6) + Math.cos(p[2] * 1.7 - p[0] * .45));
      c.copy(pick(cs)).offsetHSL(rnd(-.01, .01) - sol * .032, 0, rnd(-.025, .025) + sol * .057);
       im.setColorAt(k, c); k++; }
    im.userData.tuft = true; im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.frustumCulled = false; st.s.add(im); return im; };
  FX.flowers = (st, n, spot, cols) => { if (off()) return f0(st, n, spot, cols); const TH = T(); if (!TH.InstancedMesh) return;
    const N = Math.round(n * 2.2), cen = center(), mp = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: TH.DoubleSide }), mc = new TH.MeshStandardMaterial({ vertexColors: true, roughness: .6 });
    FX.wind(mp, .5, 'florBorde'); FX.wind(mc, .5, 'florc');
    // Aclarar el borde después del tinte de instancia, sin otra textura.
    const vientoFlor = mp.onBeforeCompile;
    mp.onBeforeCompile = (sh, renderer) => {
      vientoFlor(sh, renderer);
      sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = mix(vColor.rgb, vec3(1.0), ${prado ? '.56 * smoothstep(.132, .18, length(position.xz))' : '.36 * smoothstep(.10, .16, length(position.xz))'});
        #endif`);
    };
    // Dos siluetas, un único lote de tallos y centros.
    const flores = [5, 8].map((nPetalos, j) => {
      const lote = new TH.InstancedMesh(petals(nPetalos), mp, j ? Math.floor(N / 2) : Math.ceil(N / 2));
      lote.count = 0;
      return lote;
    });
    const B = new TH.InstancedMesh(cen, mc, N), o = new TH.Object3D(), c = new TH.Color(); let k = 0;
    // Manchones de flores hermanas alrededor del sendero, con alguna flor local.
    const familia = st.s.userData.estacion?.flores;
    const pal = familia ? cols : cols.concat([0xff9ec8, 0xff9ec8, 0xffffff, 0xffb3d4]);
    for (let i = 0; i < N * 3 && k < N; i++) { const p = spot(i % (n * 3)); if (!p) continue; o.position.set(p[0], p[1] - .02, p[2]); o.rotation.set(rnd(-.15, .15), rnd(0, 6.28), rnd(-.15, .15)); o.scale.setScalar(rnd(.8, 1.25)); o.updateMatrix();
      const lote = flores[k % 2], j = lote.count++;
      lote.setMatrixAt(j, o.matrix);
      const flor = pick(pal);
      const zona = Math.sin(p[0]*.8 + p[2]*.43) + Math.cos(p[2]*1.3 - p[0]*.6);
      lote.setColorAt(j, c.set(familia && k % 4 ? familia[zona < -.5 ? 0 : zona > .5 ? 2 : 1] : flor));
      B.setMatrixAt(k++, o.matrix); }
    B.count = k;
    if (prado) [...flores, B].forEach(im => { im.userData.corola = true; });
    [...flores, B].forEach(im => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; st.s.add(im); }); };
};
// flor: pétalos (llevan el color de cada instancia) + centro amarillo con tallo y dos hojitas (malla aparte, sin tinte)
let cenGeo = null;
const FH = .26, petGeo = {};
// Copa de cinco pétalos con escotadura y margarita de ocho láminas.
// El centro acompaña la curva del borde, sin abrir grietas en las puntas.
const corola = (count) => {
  const TH = T(), P = [], C = [], I = [], copa = count === 5;
  // Curva exterior lobulada y dos nervaduras que convergen en el cáliz.
  // El pliegue interior sigue la dirección radial y aviva el tono local.
  const perfil = copa
    ? [[.04,0],[.34,.66],[.67,1],[.89,.94],[1,.54],[1.02,.29],[.887,0],[1.02,-.29],[1,-.54],[.89,-.94],[.67,-1],[.34,-.66]]
    : [[.04,0],[.39,.75],[.79,1],[.97,.78],[1.045,.44],[1.068,0],[1.045,-.44],[.97,-.78],[.79,-1],[.39,-.75]];
  for(let j=0;j<count;j++) {
    const a=j*Math.PI*2/count;
    const len=(copa ? .18 : .197)*(1+.058*Math.cos(4*j));
    const alza=(copa ? .081 : .051)*(1+.20*Math.sin(2*j));
    const n=P.length/3;
    const vert=(u,w,tono)=>{
      const r=u*len, d=w*(copa ? .093 : .056);
      const giro=w*(.12*Math.cos(j*2.7)+.035);
      const y=FH+alza*(u*u*(copa ? 1 : 1.75-1.11*u)+.43*w*w+giro)+.007;
      P.push(Math.cos(a)*r-Math.sin(a)*d,y,Math.sin(a)*r+Math.cos(a)*d);
      C.push(...tono);
    };
    vert(.6,0,[.84,.27,.54]);
    perfil.forEach(([u,w],k)=>{
      vert(u,w,[.51+.7*u,.13+1.06*u,.25+.92*u]);
      // Tres triángulos por lado comparten la vena y evitan una punta plana.
      if(k!==1 && k!==perfil.length-2) I.push(n,n+k+1,n+(k+1)%perfil.length+1);
    });
    for(const lado of [-1,1]) {
      const i=P.length/3;
      vert(.55,lado*.42,[1.22,.92,.79]);
      const k=n+(lado===1 ? 2 : perfil.length-1);
      I.push(n,k,i,k,k+1,i,k+1,n,i);
    }
  }
  const g = new TH.BufferGeometry();
  g.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new TH.Float32BufferAttribute(C, 3));
  g.setIndex(I); g.computeVertexNormals();
  return g;
};
const petals = (count) => {
  if (petGeo[count]) return petGeo[count];
  if (prado) return petGeo[count] = corola(count);
  const TH = T(), pos = [], col = [], copa = count === 5;
  // Perfil radial de cada pétalo. La copa tiene una muesca y bordes elevados.
  const radios = copa ? [.45, .9, 1, .85, 1, .9, .45] : [.42, .89, 1, .89, .42];
  const borde = (a, j) => {
    const t = 2 * j / (radios.length - 1) - 1;
    const r = radios[j] * (copa ? .16 : .18), ang = a + t * Math.PI / count * .94;
    return [Math.cos(ang) * r, FH + (copa ? .058 : .012) + t * t * .022, Math.sin(ang) * r];
  };
  for (let k = 0; k < count; k++) {
    const a = k * Math.PI * 2 / count;
    for (let j = 1; j < radios.length; j++) {
      pos.push(0, FH, 0, ...borde(a, j), ...borde(a, j - 1));
      col.push(1, .46, .29, 1.22, 1.1, 1.16, 1.12, 1, 1.04);
    }
  }
  const g = new TH.BufferGeometry();
  g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return petGeo[count] = g;
};
const center = () => { if (cenGeo) return cenGeo; const TH = T(), g = new TH.SphereGeometry(prado ? .041 : .045, prado ? 6 : 7, prado ? 3 : 4); g.scale(1, prado ? .45 : .55, 1); g.translate(0, FH + (prado ? .023 : .03), 0); const n = g.attributes.position.count, col = [];
  for (let i = 0; i < n; i++) col.push(1, .78, .18); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
  // tallo verde con hojitas, en la misma malla del centro (no lleva color por instancia)
  const pos = Array.from(g.attributes.position.array), nor = Array.from(g.attributes.normal.array), idx = g.index ? Array.from(g.index.array) : null;
  const ng = new TH.BufferGeometry(); const P2 = [], N2 = [], C2 = []; const push = (i) => { P2.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); N2.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); C2.push(1, .42 + .34 * Math.max(0, nor[i * 3 + 1]), .035); };
  if (idx) idx.forEach(push); else for (let i = 0; i < n; i++) push(i);
  const leaf = (a) => { const c = Math.cos(a), s = Math.sin(a), y = FH * .35; const pts = [[0, y, 0], [c * .07 - s * .025, y + .035, s * .07 + c * .025], [c * .11, y + .06, s * .11], [0, y, 0], [c * .11, y + .06, s * .11], [c * .07 + s * .025, y + .02, s * .07 - c * .025]];
    pts.forEach(p => { P2.push(...p); N2.push(0, 1, 0); C2.push(.3, .66, .2); }); };
  leaf(.4); leaf(3.4);
  if (prado) {
    // Seis estambres de ámbar con puntas de polen, visibles a ras del sendero.
    for(let j=0;j<6;j++) {
      const a=j*Math.PI/3, dx=Math.cos(a), dz=Math.sin(a);
      const vert=(r,w,y,verde,azul)=>{
        P2.push(dx*r-dz*w,FH+y,dz*r+dx*w);
        N2.push(dx*.35,.94,dz*.35); C2.push(1,verde,azul);
      };
      for(let k=0;k<3;k++){
        const p=t=>vert(.038+.012*Math.cos(t*2.094),.012*Math.sin(t*2.094),.026,.31,.024);
        p(k+1); p(k); vert(.044,0,.053,.99,.47);
      }
    }
  }
  const st = (ax, az) => { const w = .011; [[-ax * w, 0, -az * w], [ax * w, 0, az * w], [ax * w * .6, FH, az * w * .6], [-ax * w, 0, -az * w], [ax * w * .6, FH, az * w * .6], [-ax * w * .6, FH, -az * w * .6]].forEach(p => { P2.push(...p); N2.push(0, 1, 0); C2.push(.28, .6, .2); }); };
  st(1, 0); st(0, 1);
  ng.setAttribute('position', new TH.Float32BufferAttribute(P2, 3)); ng.setAttribute('normal', new TH.Float32BufferAttribute(N2, 3)); ng.setAttribute('color', new TH.Float32BufferAttribute(C2, 3)); g.dispose(); return cenGeo = ng; };

// ---------- suelo verde con pelito de alfombra ----------
const FUR = `
float lnH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lnN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(lnH(i), lnH(i + vec2(1., 0.)), f.x), mix(lnH(i + vec2(0., 1.)), lnH(i + vec2(1., 1.)), f.x), f.y); }`;
LI.fur = (mesh) => { const m = mesh.material; if (!m || m.userData.lindo) return; m.userData.lindo = 1; const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r);
    sh.vertexShader = 'varying vec3 vLW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vLW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vLW;\n' + FUR + '\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 { vec3 c0 = diffuseColor.rgb; float gm = smoothstep(.015, .09, c0.g - max(c0.r, c0.b) * .92); // solo lo verde (el pasto); tierra, piedra y arena quedan igual
   vec2 p = vLW.xz; float fib = lnN(p * 38.) * .55 + lnN(p * 13.) * .45; // pelito fino
   float wav = lnN(p * .35) * 2.6; float band = .5 + .5 * sin(p.x * .55 + p.y * .32 + wav); // franjas suaves de pasto cortado
   float big = lnN(p * .12);
   vec3 g = c0 * (.84 + .26 * fib) * (.94 + .1 * band) * mix(vec3(.62, .83, 1.22), vec3(1.24, 1.12, .76), smoothstep(.18, .82, big * .6 + wav * .154));
   g = mix(g, g * vec3(1.06, 1.08, .86), smoothstep(.55, 1., fib) * .5); // puntas al sol, amarillentas
   diffuseColor.rgb = mix(c0, g, gm); }`); };
  const k0 = m.customProgramCacheKey; m.customProgramCacheKey = () => (k0 ? k0.call(m) : '') + 'lindoFur'; m.needsUpdate = true; };

// ---------- nubes de algodón ----------
const cloudGeo = (seed, luz) => { const TH = T(), P = [], N = [], C = []; const n = 6 + (seed % 4);
  for (let k = 0; k < n; k++) { const t = k / (n - 1) - .5, r = (1.1 - Math.abs(t) * 1.1) * rnd(2.4, 3.4) + 1.2, g = new TH.IcosahedronGeometry(r, 2), ox = t * 10 + rnd(-.8, .8), oy = r * .35 + rnd(-.3, .4), oz = rnd(-1.6, 1.6);
    const pa = g.attributes.position, na = g.attributes.normal; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < -r * .25) pa.setY(i, -r * .25 + (y + r * .25) * .25); // base plana
      P.push(pa.getX(i) + ox, pa.getY(i) + oy, pa.getZ(i) + oz); N.push(na.getX(i), na.getY(i), na.getZ(i)); const sh = .78 + .22 * Math.max(0, Math.min(1, (pa.getY(i) + r * .3) / (r * 1.1))); if (luz) {
        // Base azul lavanda, corona iluminada y rebote de sol al atardecer.
        const t = (sh - .78) / .22;
        C.push(.41 + t * .72, .55 + t * luz[0], .81 + t * luz[1]);
      } else C.push(sh * .96, sh * .98, sh * 1.04); } g.dispose(); }
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(C, 3)); return g; };
LI.clouds = (st, S) => { const TH = T(), s = st.s, grp = new TH.Group(); grp.name = 'fz-nubes';
  const id = s.userData.paisaje;
  const luz = id && (id === 'yasaka' || id === 'katsuoji' ? [.34, -.13] : [.53, .19]);
  const mat = new TH.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0xffffff, emissiveIntensity: luz ? .17 : .42, fog: false });
  const pts = S.pts || [], cx = pts.length ? pts.reduce((a, p) => a + p.x, 0) / pts.length : 0, cz = pts.length ? pts.reduce((a, p) => a + p.z, 0) / pts.length : 0;
  const n = 11; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + rnd(-.2, .2), R = rnd(78, 120), m = new TH.Mesh(cloudGeo(k, luz), mat); m.position.set(Math.cos(a) * R, rnd(16, 34), Math.sin(a) * R); m.rotation.y = -a + Math.PI / 2 + rnd(-.4, .4); m.scale.setScalar(rnd(1, 1.6)); m.castShadow = false; m.receiveShadow = false; grp.add(m); }
  grp.position.set(cx, 0, cz); s.add(grp);
  if (!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
    st.upd.push(t => { grp.rotation.y = t * .004; });
  }
  return grp; };


// ---------- lo que tapa la cámara se esconde (árboles, puestos, techos chicos) ----------
// Antes, en el viaje de la cámara al empezar, se veía el interior de un techo o la panza de un personaje, y un cerezo tapaba a Tanuki.
// Se miran solo piezas sueltas de tamaño mediano del tablero (no el terreno juntado, no personajes ni casillas).
LI.occ = (st, S) => { const TH = T(), s = st.s, L = [], bx = new TH.Box3(), sp = new TH.Sphere(), skip = new Set((S.pl || []).map(p => p.obj).concat((S.tiles || []).map(t => t && t.g), [S.monk, S.lobby && S.lobby.g]).filter(Boolean));
  const bad = (o) => { let b = false; o.traverse(c => { if (c.isSkinnedMesh || c.isInstancedMesh || c.isLight || c.isSprite || c.isPoints || (c.userData && (c.userData.tile || c.userData.cara))) b = true; }); return b; };
  s.updateMatrixWorld(true);
  // El paso de Kinkaku-ji ya despeja solo la silueta de los viajeros.
  s.children.forEach(o => { if (!o.visible || o.userData.occlusionLocal || skip.has(o) || o === S.templeObj || S.sby?.faroles?.includes(o) || o.isLight || o.isCamera || o.name === 'fz-nubes' || bad(o)) return; bx.setFromObject(o); if (bx.isEmpty()) return; bx.getBoundingSphere(sp); if (sp.radius < .7 || sp.radius > 7.5) return;
    L.push({ o, off: sp.center.clone().sub(o.position), r: sp.radius, hid: false }); });
  if (!L.length) return; let fr = 0; const C = new TH.Vector3(), Q = new TH.Vector3(), AB = new TH.Vector3();
  st.upd.push(() => { if ((fr++ & 3) !== 0) return; const on = st.s === S.board && !G.FZ_CURM && localStorage.kFzOcc !== '0';
    C.copy(st.cam.position); const A = st._la || st.camAt; AB.copy(A).sub(C); const L2 = AB.lengthSq() || 1;
    for (const q of L) { let h = false; if (on && q.o.parent === s) { Q.copy(q.o.position).add(q.off); const t = Math.max(0, Math.min(1, Q.clone().sub(C).dot(AB) / L2)); const d2 = Q.distanceToSquared(C.clone().addScaledVector(AB, t)), rr = q.r * .8;
        h = (t < .82 && d2 < rr * rr) || Q.distanceTo(C) < q.r * 1.1; }
      if (h !== q.hid) { q.hid = h; q.o.visible = !h; } } }); };

// Zōjō-ji comparte el relieve de hierba con los demás tableros, pero la
// escarcha necesita un color propio. No alterar las texturas compartidas.
const snowFinish = (st, S) => {
  const g = S.terrain?.geometry, mat = S.terrain?.material;
  if (!g || !mat || !g.attributes.color || mat.userData.frost) return;
  const { width, height, widthSegments: nx, heightSegments: nz } = g.parameters || {};
  if (!nx || !nz) return;
  const p = g.attributes.position, c = g.attributes.color;
  const contact = new Float32Array(p.count);
  // Depositar una sombra azul corta junto a cada base una vez al crear el
  // mapa. Se recorren solo las muestras próximas de la rejilla de terreno.
  for (const node of S.nodes) {
    const px = (node.x / width + .5) * nx, pz = (node.z / height + .5) * nz;
    const rx = 2 * nx / width, rz = 2 * nz / height;
    for (let z = Math.max(0, Math.floor(pz - rz)); z <= Math.min(nz, pz + rz); z++) {
      for (let x = Math.max(0, Math.floor(px - rx)); x <= Math.min(nx, px + rx); x++) {
        const i = z * (nx + 1) + x;
        if (Math.abs(p.getY(i) - node.y) > .35) continue;
        const d2 = (p.getX(i) - node.x) ** 2 + (p.getZ(i) - node.z) ** 2;
        contact[i] = Math.max(contact[i], Math.min(1, (3.45 - d2) * .48));
      }
    }
  }
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < -.1 || g.attributes.normal.getY(i) < .8 || c.getY(i) < .49) continue;
    const light = Math.min(1, Math.max(0, (c.getY(i) - .49) * 1.92));
    const shade = contact[i];
    c.setXYZ(i, .49 + .49 * light - .25 * shade, .62 + .35 * light - .22 * shade, .83 + .17 * light - .13 * shade);
  }
  c.needsUpdate = true;
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    base.call(mat, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>',
      'vec3 frostBase = diffuseColor.rgb;\n#include <map_fragment>\n diffuseColor.rgb = mix(frostBase, diffuseColor.rgb, .24);');
  };
  mat.userData.frost = true;
  mat.needsUpdate = true;

  // La normal de la mata sigue mirando al cielo en las dos caras. La
  // transición del verde frío al blanco se evalúa por vértice, no por píxel.
  st.s.traverse(im => {
    if (!im.userData.tuft) return;
    const m = im.material, old = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      old.call(m, sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        vColor.rgb = mix(vColor.rgb * vec3(.48, .69, .83), vec3(.87, .95, 1.), smoothstep(.015, .215, position.y));`);
    };
    m.customProgramCacheKey = () => 'windlindo-frost';
    m.needsUpdate = true;
  });
};

// El gran salón de Nara queda fuera del filtro de piezas pequeñas.
// En Shibuya el salón y las linternas quedan justo detrás de la salida.
// Comprobar únicamente esos volúmenes fijos al orbitar alrededor de la ficha.
const vistaSantuario = (st, S, id) => {
  if ((id !== 'nara' && id !== 'shibuya') || localStorage.kFzOcc === '0') return;
  const TH = T(), s = st.s, templo = S.templeObj?.children[0];
  s.updateMatrixWorld(true);
  const piezas = [templo, ...(S.sby?.faroles || [])].filter(Boolean).map(o =>
    ({o, caja: new TH.Box3().setFromObject(o), oculta: false}));
  // Rayo finito de la cámara al rostro. Un margen de salida evita que las
  // piezas parpadeen en la esquina de una fachada. Sin vectores por cuadro.
  const ejes = ['x', 'y', 'z'];
  const cruza = (b, ojo, foco, margen) => {
    let entrada = 0, salida = 1;
    for (const eje of ejes) {
      const p = ojo[eje], d = foco[eje] + (eje === 'y' ? 1 : 0) - p;
      const min = b.min[eje] - margen, max = b.max[eje] + margen;
      if (Math.abs(d) < .00001) {
        if (p < min || p > max) return false;
      } else {
        const a = (min - p) / d, z = (max - p) / d;
        entrada = Math.max(entrada, Math.min(a, z));
        salida = Math.min(salida, Math.max(a, z));
        if (salida < entrada) return false;
      }
    }
    return salida < .99;
  };
  st.upd.push(() => {
    const activo = st.s === s && !G.FZ_CURM && !st._noOcc && (st.orbOn || st.free);
    const foco = st.free ? st.camAt : st._la || st.camAt;
    for (const q of piezas) {
      const tapa = activo && cruza(q.caja, st.cam.position, foco, q.oculta ? .38 : .22);
      if (tapa && q.o.visible) { q.o.visible = false; q.oculta = true; }
      else if (!tapa && q.oculta) { q.o.visible = true; q.oculta = false; }
    }
  });
};

// Al mirar hacia el sur desde la salida se veía únicamente el plano
// del agua. Dos laderas a distinta distancia dejan leer la profundidad
// al girar, sin rodear la ciudad ni interferir con el Fuji al norte.
// Base, copa, acento de luz, cordillera y fase del perfil por paisaje.
const riberas = {
  sensoji:  [0x264465, 0x3c8766, 0xffc8b1, 0x506f95, 1.4],
  chureito: [0x223565, 0x496c88, 0xff9fca, 0x535991, 3.9],
  katsuoji: [0x522f50, 0xb64425, 0xffc04c, 0x805691, 5.5],
  yasaka:   [0x492255, 0x734475, 0xffa06e, 0x734678, 2.3]
};
const otraOrilla = (s, id) => {
  const paleta = riberas[id];
  if (!paleta || localStorage.kFzOrilla === '0' || localStorage.kFzJardin === '0') return;
  const TH = T(), P = [], C = [], I = [], [base, copa, luz, monte, fase] = paleta;
  const bruma = s.fog?.color || new TH.Color(0xc7d4eb);
  const color = new TH.Color(), sol = new TH.Color(luz);
  // Una sola malla estática, con color en los vértices. El arco se
  // hunde por los extremos para que no se vea un corte al girar.
  for (const cerca of [false, true]) {
    const n = cerca ? 320 : 160;
    for (let j = 0; j <= n; j++) {
      const a = (j / n - .5) * 3.75, x = Math.sin(a), z = Math.cos(a);
      const u = a + fase + (cerca ? 0 : .53);
      const borde = Math.min(1, (1.875 - Math.abs(a)) * 4);
      const loma = Math.cos(u * 3) * .4 + Math.sin(u * 7) * .36 + Math.sin(u * 15) * .17;
      const pino = Math.abs(Math.sin(53*u) * Math.cos(35*u));
      const h = borde * (cerca ? 1.54 + loma * 1.55 + pino * .91 : 3.55 + loma * 2.9 + pino * .36);
      const r = (cerca ? 30 : 46) + 2.6 * Math.sin(4*u) + 1.2 * Math.cos(9*u);
      const acento = Math.max(0, Math.sin(17*u) * .52 + Math.cos(32*u) * .32);
      for (let k = 0; k < 4; k++) {
        const i = P.length / 3;
        const d = r + (k < 2 ? 0 : k === 2 ? 1.4 : 3.8);
        const y = k === 0 ? -3.5 : k === 1 ? 0 : k === 2 ? h * .59 : h;
        P.push(x * d * 1.12, y - .35, z * d);
        color.set(cerca ? (k < 2 ? base : copa) : monte);
        if (cerca && k >= 2) color.lerp(sol, acento * (k === 2 ? .48 : 1));
        color.lerp(bruma, (cerca ? .018 : .19) + (3 - k) * .03);
        C.push(color.r, color.g, color.b);
        if (j && k) I.push(i - 5, i - 1, i, i - 5, i, i - 4);
      }
    }
  }
  const geo = new TH.BufferGeometry();
  geo.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
  geo.setAttribute('color', new TH.Float32BufferAttribute(C, 3));
  geo.setIndex(I);
  const orilla = new TH.Mesh(geo, new TH.MeshBasicMaterial({vertexColors: true, side: TH.DoubleSide, fog: false}));
  orilla.name = 'fz-ribera';
  s.add(orilla);
};

// ---------- después de armar cada tablero ----------
const lum = (c) => .2126 * c.r + .7152 * c.g + .0722 * c.b;
LI.board = (st, S) => { if (off()) return; const TH = T(), s = st.s;
  const id = G.FZ_BOARDS?.[S.bi]?.id;
  if (localStorage.kFzAire !== '0') s.userData.paisaje = id;
  try { G.FZ_AVES?.visita?.(st, S, id); } catch (e) { console.warn('Visita del tablero', e); }
  if (id === 'zojoji') snowFinish(st, S);
  vistaSantuario(st, S, id);
  try { s.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.name === 'fz-borduras' || !o.material || o.material.map || !o.material.vertexColors || !o.geometry) return; o.geometry.computeBoundingSphere && o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere; if (bs && bs.radius * (o.scale.x || 1) > 22) LI.fur(o); }); } catch (e) { console.warn('lindo fur', e); }
  otraOrilla(s, id);
  const night = s.fog && s.fog.color && lum(s.fog.color) < .28; S.lindoNight = night;
  try { if (!night) LI.clouds(st, S); } catch (e) { console.warn('lindo nubes', e); }
  setTimeout(() => { try { if (S.st === st) LI.occ(st, S); } catch (e) { console.warn('lindo occ', e); } }, 1200); };
LI.patch();
const P0 = G.FZ_PULIDO; G.FZ_PULIDO = (st, S) => { const r = P0 ? P0(st, S) : undefined; try { LI.board(st, S); } catch (e) { console.warn('lindo', e); } return r; };
})();
