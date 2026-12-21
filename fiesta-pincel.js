// fiesta-pincel.js — escritura del goshuin con pincel (Mario 2026-12-18: «la mano y el movimiento del pincel deben ser premium
// estilo videojuego de calidad, la tinta se debe ir poniendo a medida que la mano se mueve, y los sonidos eran muy fuertes»).
// G.FZ_PINCEL = {
//   hand()             → { g, hair, setBend(vx, vz, press), wet(k), dispose }  mano del monje (manga koromo, dedos con nudillos y uñas,
//                         pincel fude de bambú con virola laqueada, cordón rojo y pelo que se dobla y se aplasta). El origen de g es la punta.
//   strokes(it)        → trazos de un carácter: esqueleto de la letra (Zhang-Suen), unido en los cruces y ordenado arriba→abajo, izq→der.
//   write(o)           → la punta recorre cada trazo y la tinta aparece SOLO donde pasa el pelo (recorte con la forma de la letra).
//   snd                → sonidos suaves: roce de papel según la velocidad, mojar en el tintero, sello acolchado, hojear.
// }
(() => {
const G = K.games = K.games || {}, T = () => window.THREE, PI = Math.PI;
const ac = () => K.sfx && K.sfx.on && K.ac && K.ac();
const FONT = '"Yuji Syuku","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';

// ---------------------------------------------------------------- sonido
const nbuf = (a) => { if (a._kNz) return a._kNz; const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { l = l * .86 + (Math.random() * 2 - 1) * .14; d[i] = l * 2.2 + (Math.random() * 2 - 1) * .08; } return (a._kNz = b); }; // ruido rosado suave (sin siseo)
const burst = (a, t0, dur, vol, type, freq, q = .7, att = .01) => { const s = a.createBufferSource(); s.buffer = nbuf(a); s.loop = true; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain(), t = a.currentTime + t0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0003, t + dur);
  s.connect(f).connect(g).connect(G.FZK?.fxOut?.(a) || a.destination); s.start(t, Math.random()); s.stop(t + dur + .05); };
const ping = (a, t0, f0, f1, dur, vol, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0003, t + dur); o.connect(g).connect(G.FZK?.fxOut?.(a) || a.destination); o.start(t); o.stop(t + dur + .05); };
const snd = {
  // roce continuo del pelo sobre el washi: volumen según la velocidad (muy bajo), sin cortes entre letras
  brushOn() { const a = ac(); if (!a || this._b) return; const s = a.createBufferSource(); s.buffer = nbuf(a); s.loop = true; const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .6;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; const g = a.createGain(); g.gain.value = 0; s.connect(bp).connect(lp).connect(g).connect(G.FZK?.fxOut?.(a) || a.destination); s.start(); this._b = { a, s, g, bp }; },
  brush(sp) { const b = this._b; if (!b) return; const t = b.a.currentTime, v = Math.min(.022, sp * .02); b.g.gain.setTargetAtTime(v, t, .035); b.bp.frequency.setTargetAtTime(1100 + Math.min(1, sp) * 900, t, .05); },
  brushOff() { const b = this._b; if (!b) return; this._b = null; const t = b.a.currentTime; b.g.gain.setTargetAtTime(0, t, .05); try { b.s.stop(t + .4); } catch (e) {} },
  touch() { const a = ac(); if (!a) return; burst(a, 0, .09, .012, 'lowpass', 900); }, // el pelo toca el papel
  dip() { const a = ac(); if (!a) return; ping(a, 0, 880, 420, .11, .018); ping(a, .07, 640, 380, .12, .012); burst(a, 0, .18, .01, 'lowpass', 700); }, // mojar en el suzuri
  tap() { const a = ac(); if (!a) return; ping(a, 0, 1200, 1000, .05, .008, 'triangle'); burst(a, 0, .05, .008, 'bandpass', 2200, 1.2); }, // escurrir en el borde
  stamp() { const a = ac(); if (!a) return; ping(a, 0, 150, 70, .28, .09); burst(a, 0, .14, .05, 'lowpass', 380); burst(a, .03, .1, .006, 'bandpass', 2600, 1); }, // sello acolchado
  page() { const a = ac(); if (!a) return; burst(a, 0, .55, .02, 'bandpass', 2400, .5, .14); burst(a, .08, .4, .012, 'bandpass', 4200, .6, .1); }, // hojear el washi
  bell() { const a = ac(); if (!a) return; [[196, .07, 3.2], [392.4, .025, 2.4], [589, .012, 1.8], [987, .004, 1.1]].forEach(([f, v, d]) => ping(a, 0, f, f * .998, d, v)); }, // campana de templo, suave
  done() { const a = ac(); if (!a) return; [0, 4, 7, 12].forEach((s, k) => ping(a, k * .09, 523 * Math.pow(2, s / 12), 523 * Math.pow(2, s / 12), .9, .018, 'triangle')); }
};

// ---------------------------------------------------------------- texturas
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.colorSpace = 'srgb'; return t; };
const bambooTex = () => cv(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#a77d45'); gr.addColorStop(.35, '#e0bd80'); gr.addColorStop(.6, '#d2a865'); gr.addColorStop(1, '#8e6333'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(90,55,20,${Math.random() * .12})`; g.fillRect(Math.random() * w, 0, 1, h); } for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(60,35,10,${.08 + Math.random() * .1})`; g.fillRect(0, Math.random() * h, w, 1 + Math.random() * 2); } });
const silkTex = () => cv(128, 128, (g, w, h) => { g.fillStyle = '#1d1c24'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(255,255,255,${.015 + Math.random() * .02})`; g.fillRect(0, y, w, 1); } for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .15})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); } });

// ---------------------------------------------------------------- mano y pincel
const hand = () => {
  const TH = T(), g = new TH.Group(), M = (c, r = .6, o = {}) => new TH.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o)), add = (p, m) => { m.castShadow = true; p.add(m); return m; };
  const skin = M(0xf1c7a2, .52, { emissive: 0x5a1e08, emissiveIntensity: .12 }), nail = M(0xf6d6c8, .25), crease = M(0xd99f7c, .6);
  const brush = new TH.Group(); g.add(brush); // eje del pincel = +y, punta en el origen
  // pelo: perfil torneado, punta afilada; tinta negra que sube por el pelo (colores por vértice)
  const prof = (t) => t < .62 ? .025 * Math.pow(Math.sin(t / .62 * PI / 2), .75) : .025 - (t - .62) * .011; // grosor del pelo según la altura (0 = punta)
  const hg = new TH.CylinderGeometry(1, 1, 1, 18, 14); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, r = prof(t); p.setXYZ(i, p.getX(i) * r, t * .097 - .097, p.getZ(i) * r); } hg.computeVertexNormals(); }
  const hc = [], pos = hg.attributes.position; for (let k = 0; k < pos.count; k++) hc.push(0, 0, 0); hg.setAttribute('color', new TH.Float32BufferAttribute(hc, 3));
  const hairM = M(0xffffff, .28, { vertexColors: true }); const pivot = new TH.Group(); pivot.position.y = .097; brush.add(pivot); const hair = add(pivot, new TH.Mesh(hg, hairM));
  const wet = (k) => { const c = hg.attributes.color; for (let i = 0; i < pos.count; i++) { const y = (pos.getY(i) + .097) / .097, e = Math.min(1, Math.max(0, (y - k * .93) / .12)); const a = [.03, .03, .035], b = [.93, .88, .78]; c.setXYZ(i, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e); } c.needsUpdate = true; hairM.roughness = .15 + (1 - k) * .4; };
  wet(.2);
  const fer = add(brush, new TH.Mesh(new TH.CylinderGeometry(.0215, .0205, .034, 20), M(0x2b0d08, .22, { metalness: .25 }))); fer.position.y = .114;
  const ring = add(brush, new TH.Mesh(new TH.TorusGeometry(.0215, .0025, 6, 24), M(0xd8b048, .25, { metalness: .9 }))); ring.rotation.x = PI / 2; ring.position.y = .131;
  const bam = bambooTex(); const shaft = add(brush, new TH.Mesh(new TH.CylinderGeometry(.0158, .0172, .36, 16), M(0xffffff, .38, { map: bam }))); shaft.position.y = .31;
  for (const y of [.2, .4]) { const n = add(brush, new TH.Mesh(new TH.TorusGeometry(.0168, .0028, 6, 20), M(0xb58a4f, .4))); n.rotation.x = PI / 2; n.position.y = y; }
  const cap = add(brush, new TH.Mesh(new TH.CylinderGeometry(.0175, .0168, .045, 16), M(0x160707, .18, { metalness: .2 }))); cap.position.y = .512;
  const cord = add(brush, new TH.Mesh(new TH.TorusGeometry(.016, .0022, 6, 18), M(0xb01822, .5))); cord.position.set(0, .55, 0); cord.rotation.y = .6;
  const tas = add(brush, new TH.Mesh(new TH.ConeGeometry(.007, .03, 8), M(0xb01822, .7))); tas.position.set(.011, .52, .006); tas.rotation.z = .25;
  // mano: agarre de caligrafía (pincel vertical, dedos horizontales apilados: índice arriba, meñique abajo); dorso hacia el monje
  const H = new TH.Group(); brush.add(H); H.scale.setScalar(1.3); H.position.y = .24 * (1 - 1.3); // mano un poco más grande que el pincel (proporción real)
  const palmG = new TH.SphereGeometry(1, 24, 16); { const p = palmG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * .045, y * .04 * (1 + x * .15), z * (z > 0 ? .024 : .016) * (1 - .2 * x)); } palmG.computeVertexNormals(); }
  const palm = add(H, new TH.Mesh(palmG, skin)); palm.position.set(.058, .236, .0); palm.rotation.set(0, -.5, -.12);
  const ball = add(H, new TH.Mesh(new TH.SphereGeometry(.019, 16, 12), skin)); ball.scale.set(1.3, 1, .9); ball.position.set(.06, .238, .026); // base del pulgar
  const kr = add(H, new TH.Mesh(new TH.CylinderGeometry(.011, .011, .062, 12), skin)); kr.position.set(.03, .235, -.014); // línea de nudillos
  const seg = (l, r0, r1) => { const gg = new TH.Group(), c = add(gg, new TH.Mesh(new TH.CylinderGeometry(r1, r0, l, 14), skin)); c.rotation.z = -PI / 2; c.position.x = l / 2; const e = add(gg, new TH.Mesh(new TH.SphereGeometry(r1, 14, 10), skin)); e.position.x = l; return gg; };
  // dedo: falanges a lo largo de +x; cada nudillo se dobla alrededor del eje vertical (paralelo al pincel)
  const finger = (base, head, slope, L, r, curl, side) => { const root = new TH.Group(); root.position.set(...base); root.rotation.set(0, head, slope); H.add(root);
    const kn = add(root, new TH.Mesh(new TH.SphereGeometry(r * 1.12, 14, 10), skin)); kn.scale.set(1, 1, 1.05); let par = root;
    L.forEach((l, k) => { const j = new TH.Group(); j.rotation.y = curl[k]; if (k) j.position.x = L[k - 1]; par.add(j); j.add(seg(l, r * (1 - k * .07), r * (1 - (k + 1) * .07)));
      if (k === L.length - 1) { const nl = add(j, new TH.Mesh(new TH.SphereGeometry(r * .8, 12, 6), nail)); nl.scale.set(1.05, .85, .32); nl.position.set(l * .72, 0, side * r * .78); }
      par = j; }); return root; };
  //       raíz (x, y, z)            rumbo       inclinación  falanges              grosor  doblez de cada nudillo   lado de la uña
  finger([.024, .262, -.024], PI + .12, -.05, [.03, .021, .017], .0088, [.25, .95, .7], 1);   // índice: por delante del pincel
  finger([.026, .242, -.026], PI + .1, -.12, [.032, .023, .018], .0091, [.35, 1.05, .75], 1);  // medio
  finger([.034, .222, -.016], PI + .3, -.2, [.027, .019, .015], .0085, [.95, 1.3, .9], 1);     // anular, recogido
  finger([.044, .205, -.006], PI + .45, -.28, [.021, .016, .013], .0073, [1.05, 1.3, .9], 1);  // meñique
  finger([.058, .25, .036], PI - .5, .08, [.03, .025, .02], .0105, [-.15, -.55, -.35], -1);  // pulgar: por detrás, aprieta el pincel
  // muñeca y manga del koromo (negra con pliegues) con el juban blanco asomando
  const wristDir = new TH.Vector3(.78, .38, .5).normalize(), q = new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), wristDir);
  const arm = new TH.Group(); arm.position.set(.1, .232, .028); arm.quaternion.copy(q); H.add(arm);
  const wr = add(arm, new TH.Mesh(new TH.CylinderGeometry(.027, .03, .09, 18), skin)); wr.position.y = .02; wr.scale.set(1, .7, .8);
  const jub = add(arm, new TH.Mesh(new TH.CylinderGeometry(.046, .04, .05, 28, 1, true), M(0xf3efe6, .7, { side: TH.DoubleSide }))); jub.position.y = .058;
  const sg = new TH.CylinderGeometry(.11, .058, .3, 40, 8, true); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 + .07 * Math.sin(a * 7 + y * 6) + .04 * Math.sin(a * 3 - y * 9); p.setXYZ(i, x * w, y, z * w); } sg.computeVertexNormals(); }
  const sl = add(arm, new TH.Mesh(sg, M(0xffffff, .78, { map: silkTex(), side: TH.DoubleSide }))); sl.position.y = .218;
  const hem = add(arm, new TH.Mesh(new TH.TorusGeometry(.059, .006, 6, 36), M(0x2a2830, .6))); hem.rotation.x = PI / 2; hem.position.y = .07;
  // doblez del pelo: el pelo se arrastra detrás del movimiento y se aplasta al apretar
  const bend = new TH.Vector3();
  const setBend = (vx, vz, press) => { const sp = Math.hypot(vx, vz), a = Math.min(.55, sp * .9 + press * .25); if (sp > 1e-4) bend.set(-vx / sp, 0, -vz / sp); pivot.rotation.set(bend.z * a, 0, -bend.x * a); hair.scale.set(1 + press * .28, 1 - press * .3, 1 + press * .28); };
  // dónde queda la punta del pelo respecto al origen (para que la tinta salga justo bajo ella)
  const tipOff = () => { pivot.updateMatrix(); const v = new TH.Vector3(0, -.097 * hair.scale.y, 0).applyEuler(pivot.rotation); return v.add(pivot.position); };
  const dispose = () => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); const m = o.material; if (m.map) m.map.dispose(); m.dispose(); } });
  return { g, brush, hair, H, setBend, tipOff, wet, dispose };
};

// ---------------------------------------------------------------- trazos de la letra (esqueleto)
const strokes = (it, font = FONT) => {
  const S = Math.max(2, Math.ceil(120 / it.n)), n = it.n * S, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.font = `900 ${it.fs * S}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(it.ch, n / 2, n / 2);
  const d = g.getImageData(0, 0, n, n).data, A = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) A[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  // distancia al borde (chaflán 3-4) para saber el grosor del trazo
  const D = new Float32Array(n * n); for (let i = 0; i < n * n; i++) D[i] = A[i] ? 1e9 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= n || y >= n) ? 0 : D[y * n + x];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (!A[i]) continue; D[i] = Math.min(D[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
  for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) { const i = y * n + x; if (!A[i]) continue; D[i] = Math.min(D[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
  // adelgazar (Zhang-Suen)
  const B = A.slice(), px = (x, y) => (x < 0 || y < 0 || x >= n || y >= n) ? 0 : B[y * n + x];
  for (let it2 = 0, ch = 1; ch && it2 < 80; it2++) { ch = 0; for (const st of [0, 1]) { const del = [];
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { if (!B[y * n + x]) continue; const P = [px(x, y - 1), px(x + 1, y - 1), px(x + 1, y), px(x + 1, y + 1), px(x, y + 1), px(x - 1, y + 1), px(x - 1, y), px(x - 1, y - 1)];
      const b = P.reduce((s, v) => s + v, 0); if (b < 2 || b > 6) continue; let a = 0; for (let k = 0; k < 8; k++) if (!P[k] && P[(k + 1) % 8]) a++; if (a !== 1) continue;
      if (st === 0 ? (P[0] * P[2] * P[4] || P[2] * P[4] * P[6]) : (P[0] * P[2] * P[6] || P[0] * P[4] * P[6])) continue; del.push(y * n + x); }
    del.forEach(i => { B[i] = 0; }); if (del.length) ch = 1; } }
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  const nbs = (i) => { const x = i % n, y = (i / n) | 0, r = []; for (const [dx, dy] of NB) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && B[Y * n + X]) r.push(Y * n + X); } return r; };
  const deg = new Map(); for (let i = 0; i < n * n; i++) if (B[i]) deg.set(i, nbs(i).length);
  const isNode = (i) => deg.get(i) !== 2, seen = new Set(), ek = (a, b) => a < b ? a + ',' + b : b + ',' + a, paths = [];
  const walk = (a, b) => { const p = [a]; let prev = a, cur = b; seen.add(ek(a, b)); while (true) { p.push(cur); if (isNode(cur)) break; const nx = nbs(cur).filter(j => j !== prev && !seen.has(ek(cur, j))); if (!nx.length) break;
      const j = nx.sort((u, v) => (Math.abs(u - cur) === 1 || Math.abs(u - cur) === n ? 0 : 1) - (Math.abs(v - cur) === 1 || Math.abs(v - cur) === n ? 0 : 1))[0]; seen.add(ek(cur, j)); prev = cur; cur = j; if (cur === p[0]) { p.push(cur); break; } } return p; };
  for (const [i] of deg) if (isNode(i)) for (const j of nbs(i)) if (!seen.has(ek(i, j))) paths.push(walk(i, j));
  for (const [i] of deg) for (const j of nbs(i)) if (!seen.has(ek(i, j))) paths.push(walk(i, j)); // anillos sin nodos
  const xy = (i) => [i % n, (i / n) | 0];
  let P = paths.map(p => p.map(xy)).filter(p => p.length >= 2);
  // unir trazos que siguen derechos a través de un cruce (十 → 2 trazos, no 4)
  const len = (p) => { let s = 0; for (let k = 1; k < p.length; k++) s += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return s; };
  const minL = n * .06; P = P.filter(p => len(p) >= minL || P.length < 2);
  for (let merged = true, guard = 0; merged && guard < 60; guard++) { merged = false; let best = null;
    for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) for (const ea of [0, 1]) for (const eb of [0, 1]) {
      const pa = ea ? P[a] : P[a].slice().reverse(), pb = eb ? P[b].slice().reverse() : P[b]; // pa termina en el cruce, pb sale del cruce
      const A0 = pa[pa.length - 1], B0 = pb[0]; if (Math.hypot(A0[0] - B0[0], A0[1] - B0[1]) > n * .05) continue;
      const ka = Math.max(0, pa.length - 1 - Math.ceil(n * .08)), kb = Math.min(pb.length - 1, Math.ceil(n * .08)); const da = [A0[0] - pa[ka][0], A0[1] - pa[ka][1]], db = [pb[kb][0] - B0[0], pb[kb][1] - B0[1]];
      const cs = (da[0] * db[0] + da[1] * db[1]) / (Math.hypot(...da) * Math.hypot(...db) || 1); if (cs > .88 && (!best || cs > best.cs)) best = { a, b, pa, pb, cs }; }
    if (best) { const np = best.pa.concat(best.pb.slice(1)); P = P.filter((_, k) => k !== best.a && k !== best.b); P.push(np); merged = true; } }
  // dirección natural: horizontales izq→der, verticales arriba→abajo; anillos empiezan arriba a la izquierda
  P = P.map(p => { const a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1]; return (Math.abs(dx) > Math.abs(dy) * 1.2 ? dx < 0 : dy < 0) ? p.slice().reverse() : p; });
  const band = n / 7; P.sort((p, q) => { const ya = Math.min(...p.map(v => v[1])), yb = Math.min(...q.map(v => v[1])); return Math.round(ya / band) - Math.round(yb / band) || p[0][0] - q[0][0]; });
  // suavizar, volver a muestrear y pasar a coordenadas de la letra (con el radio de tinta)
  const sm = (p) => p.map((v, k) => { if (k === 0 || k === p.length - 1) return v; let sx = 0, sy = 0, c2 = 0; for (let j = -3; j <= 3; j++) { const w = p[Math.min(p.length - 1, Math.max(0, k + j))]; sx += w[0]; sy += w[1]; c2++; } return [sx / c2, sy / c2]; });
  return P.map(p => { p = sm(p); const out = [], step = S * .9; let acc = 0; out.push(p[0]); for (let k = 1; k < p.length; k++) { const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); acc += l; if (acc >= step) { out.push(p[k]); acc = 0; } } if (out[out.length - 1] !== p[p.length - 1]) out.push(p[p.length - 1]);
    return out.map(([x, y]) => { const r = D[Math.round(y) * n + Math.round(x)] / 3; return [x / S, y / S, Math.max(1.2, r / S * 1.45 + .8)]; }); }).filter(p => p.length > 1);
};

// ---------------------------------------------------------------- escribir una letra
// o = { it (con c, n, u, v, fs), hand (de hand()), P2(u,v,y), tw(ms, fn, ease), ig (contexto de la tinta), tex, big, onMove(x, y) }
const write = async (o) => {
  const { it, hand: Hd, P2, tw, ig, tex } = o, big = o.big, n = it.n, x0 = it.u - n / 2, y0 = it.v - n / 2;
  const S = it.strokes || (it.strokes = strokes(it)); if (!S.length) { ig.drawImage(it.c, x0, y0); tex.needsUpdate = true; return; }
  const T3 = T(), g = Hd.g, tip = new T3.Vector3(), last = { x: null, y: null };
  const reveal = (x, y, r) => { ig.save(); ig.beginPath(); ig.arc(x0 + x, y0 + y, r, 0, 7); ig.clip(); ig.drawImage(it.c, x0, y0); ig.restore(); };
  const lens = S.map(p => { let s = 0; for (let k = 1; k < p.length; k++) s += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return s; }), tot = lens.reduce((a, b) => a + b, 0);
  const budget = big ? Math.min(2300, 900 + tot * 5.5) : Math.min(520, 220 + tot * 3), gap = big ? 120 : 34, wr = Math.max(budget * .45, budget - gap * (S.length - 1));
  const UP = big ? .045 : .022, place = (x, y, h, vx = 0, vz = 0, press = 0) => { Hd.setBend(vx, vz, press); const off = Hd.tipOff(); tip.copy(P2(x0 + x, y0 + y, h)); g.position.copy(tip).sub(off.applyQuaternion(Hd.brush.quaternion).multiplyScalar(g.scale.x)); o.onMove && o.onMove(x0 + x, y0 + y); };
  let px = null, py = null, lean = 0, leanZ = 0;
  for (let s = 0; s < S.length; s++) { const p = S[s], L = lens[s], ms = Math.max(big ? 140 : 45, wr * L / tot);
    // llevar la mano por el aire hasta el inicio del trazo (arco) y bajar el pincel
    if (px !== null) { const a = [px, py], b = p[0], d = Math.hypot(b[0] - a[0], b[1] - a[1]); snd.brush(0);
      await tw(gap, (k) => { const e = k * k * (3 - 2 * k); place(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, UP * Math.sin(k * PI) + .002 + Math.min(UP, d * .002) * Math.sin(k * PI), 0, 0, 0); }, (k) => k); }
    else place(p[0][0], p[0][1], UP * .8);
    snd.touch(); let ki = 0, prevT = performance.now();
    // el trazo: entra lento (tome), corre y sale (harai); la tinta aparece justo bajo la punta
    const cum = [0]; for (let k = 1; k < p.length; k++) cum.push(cum[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
    await tw(ms, (q) => { const e = q < .12 ? q * q / .24 : q > .88 ? 1 - (1 - q) * (1 - q) / .24 : q - .06, dd = Math.min(1, Math.max(0, e / .94)) * L; // perfil de velocidad suave
      while (ki < p.length - 2 && cum[ki + 1] < dd) ki++; const a = p[ki], b = p[Math.min(p.length - 1, ki + 1)], f = cum[ki + 1] > cum[ki] ? Math.min(1, (dd - cum[ki]) / (cum[ki + 1] - cum[ki])) : 0;
      const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, r = a[2] + (b[2] - a[2]) * f, press = q < .08 ? q / .08 : q > .9 ? (1 - q) / .1 : 1, h = (1 - press) * UP * .35 + .0015;
      const now = performance.now(), dt = Math.max(8, now - prevT); prevT = now; const vx = last.x === null ? 0 : (x - last.x) / dt, vy = last.x === null ? 0 : (y - last.y) / dt;
      place(x, y, h, vx * (big ? 1.4 : 3), vy * (big ? 1.4 : 3), press); lean += (vx * 2 - lean) * .15; leanZ += (vy * 2 - leanZ) * .15; Hd.brush.rotation.set(leanZ * .9 + .12, 0, -lean * .9 - .08);
      snd.brush(Math.hypot(vx, vy) * (big ? 6 : 3));
      // tinta: del punto anterior al actual, con el radio del trazo (un poco menos al entrar y al salir)
      const rr = r * (.55 + .45 * Math.min(1, press * 1.4)); if (last.x !== null && press > .05) { const st = Math.ceil(Math.hypot(x - last.x, y - last.y) / 1.2) || 1; for (let k = 1; k <= st; k++) reveal(last.x + (x - last.x) * k / st, last.y + (y - last.y) * k / st, rr); } else reveal(x, y, rr * .7);
      last.x = x; last.y = y; tex.needsUpdate = true; }, (k) => k);
    // en la última muestra se completa el trazo entero (por si el aparato saltó cuadros)
    for (let k = 0; k < p.length; k++) reveal(p[k][0], p[k][1], p[k][2]); tex.needsUpdate = true; last.x = null; px = p[p.length - 1][0]; py = p[p.length - 1][1]; }
  snd.brush(0); ig.drawImage(it.c, x0, y0); tex.needsUpdate = true; Hd.setBend(0, 0, 0);
  // levantar el pincel al terminar la letra
  const e0 = g.position.clone(); await tw(big ? 160 : 60, (k) => { g.position.copy(e0); g.position.y += UP * k; }, (k) => k);
};

G.FZ_PINCEL = { hand, strokes, write, snd, FONT };
})();
