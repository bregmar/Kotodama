// Kotodama: golpe al dado con peso real (pedido de Mario, 2026-12-31).
// El puño llega con velocidad, todo se congela un instante, el dado se aplasta contra el mundo (no contra
// sus propias caras), sale despedido hacia arriba y vuelve como resorte.
// Rapidez: esquirlas y rayos viven en dos mallas instanciadas por escenario, creadas una vez. Antes cada tirada
// creaba y borraba 14 geometrías y unos 40 materiales, y volvía a compilar el sombreador de las esquirlas.
(function () {
const G = K.games = K.games || {};
const T = () => window.THREE, S = () => G._fz && G._fz();
const rnd = (a, b) => a + Math.random() * (b - a);
const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = G.FZ_GOLPE = { ESQ: 48, RAYOS: 32 };

// ---------- aplastado en vertical ----------
// La deformación entra en la matriz después de la rotación: el dado se achata de abajo hacia arriba en cualquier postura.
let matriz = null;
function matrizDado() {
  matriz.call(this);
  const a = this.userData.apl; if (!a) return;
  const e = this.matrix.elements, y = 1 - .35 * a, x = 1 + .2 * a;
  e[0] *= x; e[4] *= x; e[8] *= x; e[1] *= y; e[5] *= y; e[9] *= y; e[2] *= x; e[6] *= x; e[10] *= x;
  this.matrixWorldNeedsUpdate = true; // la matriz se tocó a mano: que el mundo se rehaga aunque la posición no cambie
}
// a = 1 aplastado, a < 0 estirado
P.deforma = (die, a) => {
  if (!matriz) matriz = T().Object3D.prototype.updateMatrix;
  if (die.updateMatrix !== matrizDado) die.updateMatrix = matrizDado;
  die.userData.apl = a;
};
// Contacto (sube rápido y se queda) y después resorte con un solo estirón visible.
P.contacto = k => k < .45 ? 1 - Math.pow(1 - k / .45, 2) : 1;
P.resorte = k => Math.cos(k * Math.PI * 3.2) * Math.pow(1 - k, 2.1);

// ---------- piezas instanciadas ----------
const crear = (st) => {
  const TH = T(), l = st.loteGolpe = { m: new TH.Matrix4(), q: new TH.Quaternion(), v: new TH.Vector3(), s: new TH.Vector3(), eje: new TH.Vector3(), c: new TH.Color(), der: new TH.Vector3(), arr: new TH.Vector3() };
  const lote = (geo, mat, n) => {
    const m = new TH.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = n; m.visible = false; m.castShadow = false;
    l.m.makeScale(0, 0, 0); for (let i = 0; i < n; i++) { m.setMatrixAt(i, l.m); m.setColorAt(i, l.c.set('#ffffff')); }
    return { m, n, libre: 0, vivas: 0, p: Array.from({ length: n }, () => ({ t: 1, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 1, az: 0, w: 0, a: 0, s: 0 })) };
  };
  l.esq = lote(new TH.BoxGeometry(.3, .3, .3), new TH.MeshStandardMaterial({ color: '#ffffff', roughness: .35 }), P.ESQ);
  l.ray = lote(new TH.PlaneGeometry(1, 1), new TH.MeshBasicMaterial({ color: '#ffffff', map: P.trazo(), transparent: true, depthWrite: false, blending: TH.AdditiveBlending, side: TH.DoubleSide }), P.RAYOS);
  l.upd = (t, dt) => mover(l, dt);
  return l;
};
const nueva = (lo) => { const p = lo.p[lo.libre]; p.i = lo.libre; lo.libre = (lo.libre + 1) % lo.n; p.t = 0; return p; };
const poner = (st) => {
  const l = st.loteGolpe || crear(st);
  for (const lo of [l.esq, l.ray]) if (lo.m.parent !== st.s) st.s.add(lo.m);
  if (!st.upd.includes(l.upd)) st.upd.push(l.upd);
  return l;
};
const mover = (l, dt) => {
  if (l.estreno) { l.estreno--; return; } // unos cuadros con tamaño cero: el sombreador queda listo antes del golpe
  let lo = l.esq, n = 0;
  if (lo.m.visible) {
    for (let i = 0; i < lo.n; i++) { const p = lo.p[i]; if (p.t >= 1) continue; n++;
      p.t = Math.min(1, p.t + dt / p.d); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 13 * dt; p.a += p.w * dt;
      const s = p.s * (p.t < .6 ? 1 : 1 - (p.t - .6) / .4);
      l.m.compose(l.v.set(p.x, p.y, p.z), l.q.setFromAxisAngle(l.eje.set(p.ax, p.ay, p.az), p.a), l.s.setScalar(s)); lo.m.setMatrixAt(i, l.m); }
    lo.m.instanceMatrix.needsUpdate = true; if (!n) lo.m.visible = false;
  }
  lo = l.ray; n = 0;
  if (lo.m.visible) {
    const Q = S()?.st?.cam?.quaternion; if (!Q) return;
    for (let i = 0; i < lo.n; i++) { const p = lo.p[i]; if (p.t >= 1) continue; n++;
      p.t = Math.min(1, p.t + dt / p.d); const f = 1 - p.t; p.x += p.vx * dt * f; p.y += p.vy * dt * f; p.z += p.vz * dt * f;
      l.q.setFromAxisAngle(l.eje.set(0, 0, 1), p.a).premultiply(Q); l.m.compose(l.v.set(p.x, p.y, p.z), l.q, l.s.set(p.s * (.4 + .6 * f), p.t >= 1 ? 0 : p.w * f, 1)); lo.m.setMatrixAt(i, l.m); }
    lo.m.instanceMatrix.needsUpdate = true; if (!n) lo.m.visible = false;
  }
};
let trazo = null;
P.trazo = () => trazo || (trazo = G.FZK.canvasTex(128, 16, g => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, 'rgba(255,255,255,.9)'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 8); g.lineTo(120, 3); g.lineTo(128, 8); g.lineTo(120, 13); g.closePath(); g.fill(); }));

// Preparar al armar el tablero para que la primera tirada no cree nada.
P.preparar = (st) => { if (!st || st.dead || !st.s || st.loteGolpe) return; const l = poner(st); l.estreno = 3; l.esq.m.visible = l.ray.m.visible = true; };
// El dado revienta en esquirlas de su color.
P.esquirlas = (at, col, n = 14) => {
  const st = S()?.st; if (!st || st.dead) return; const l = poner(st), lo = l.esq;
  for (let k = 0; k < n; k++) { const p = nueva(lo), dx = rnd(-.4, .4), dy = rnd(-.4, .4), dz = rnd(-.4, .4), r = Math.hypot(dx, dy, dz) || 1, v = rnd(4, 7.5);
    p.d = rnd(.7, 1); p.x = at.x + dx; p.y = at.y + dy; p.z = at.z + dz; p.vx = dx / r * v; p.vy = dy / r * v + rnd(1.5, 3.5); p.vz = dz / r * v;
    const a = rnd(0, 6.28), b = rnd(-1, 1), c = Math.sqrt(1 - b * b); p.ax = c * Math.cos(a); p.ay = b; p.az = c * Math.sin(a); p.w = rnd(6, 13); p.a = rnd(0, 6); p.s = rnd(.6, 1.1);
    lo.m.setColorAt(p.i, l.c.set(k % 3 ? col : '#fbf8f1')); }
  lo.m.instanceColor.needsUpdate = true; lo.m.visible = true;
};
// Rayos que salen del punto de contacto en abanico, más largos hacia arriba, por donde sale el dado.
P.rayos = (at, col, n = 12) => {
  const st = S()?.st; if (!st || st.dead || calma()) return; const l = poner(st), lo = l.ray;
  l.der.set(1, 0, 0).applyQuaternion(st.cam.quaternion); l.arr.set(0, 1, 0).applyQuaternion(st.cam.quaternion);
  for (let k = 0; k < n; k++) { const p = nueva(lo), a = k / n * Math.PI * 2 + rnd(-.16, .16), c = Math.cos(a), s = Math.sin(a), v = rnd(9, 14);
    const x = l.der.x * c + l.arr.x * s, y = l.der.y * c + l.arr.y * s, z = l.der.z * c + l.arr.z * s;
    p.d = rnd(.22, .34); p.x = at.x + x * .55; p.y = at.y + y * .55; p.z = at.z + z * .55; p.vx = x * v; p.vy = y * v; p.vz = z * v;
    p.a = a; p.s = rnd(1, 1.7) * (1 + .35 * Math.max(0, s)); p.w = .16; lo.m.setColorAt(p.i, l.c.set(col)); }
  lo.m.instanceColor.needsUpdate = true; lo.m.visible = true;
};
})();
