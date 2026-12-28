// Kotodama: ayuda para que en pantalla vertical (2 filas) la fila de atrás no quede tapada (pedido de Mario, 2026-12-17).
// G.FZ_TERRACE(sc, grupos de atrás, {yb}) sube esos grupos sobre una terraza de piedra con escalones y faroles.
// Después la cámara debe mirar un poco más arriba (ver G.FZ_TERRACE.look).
(function () {
const G = K.games = K.games || {};
G.FZ_TERRACE = (sc, back, o = {}) => { const TH = window.THREE, M = (c, x) => G.FZM.M(c, x), mesh = (...a) => G.FZM.mesh(...a); if (!back.length) return 0;
  const yb = o.yb == null ? 2.4 : o.yb, pad = o.pad == null ? 1.9 : o.pad, dep = o.depth || 3.4;
  const xs = back.map(g => g.position.x), zs = back.map(g => g.position.z), x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, zc = zs.reduce((a, b) => a + b, 0) / zs.length + (o.dz || 0), w = x1 - x0, cx = (x0 + x1) / 2;
  const t = new TH.Group(); sc.add(t);
  t.add(mesh(new TH.BoxGeometry(w, yb, dep), M(o.col || 0xa89f8c, { roughness: 1 }), cx, yb / 2, zc));
  t.add(mesh(new TH.BoxGeometry(w + .2, .16, dep + .2), M(o.lip || 0x8c8372), cx, yb, zc));
  // piedras de la pared (líneas) para que se vea como muro de castillo
  for (let r = 1; r < 3; r++) t.add(mesh(new TH.BoxGeometry(w + .02, .05, .02), M(0x7d7566), cx, yb * r / 3, zc + dep / 2 + .01));
  // escalones al centro
  for (let k = 0; k < 4; k++) t.add(mesh(new TH.BoxGeometry(1.8, yb * (k + 1) / 5, .45), M(0xbdb4a2), cx, yb * (k + 1) / 10, zc + dep / 2 + (4 - k) * .45 - .2));
  if (o.lamps !== false && G.FZ_PARTS && G.FZ_PARTS.lanternStone) for (const x of [x0 + .3, x1 - .3]) { const l = G.FZ_PARTS.lanternStone(.8); l.position.set(x, yb, zc + dep / 2 - .3); t.add(l); }
  back.forEach(g => { g.position.y += yb; }); return yb; };
// filas: devuelve los grupos de la fila de atrás (la de z menor) cuando hay 2 filas
G.FZ_TERRACE.back = (groups) => { const zs = groups.map(g => g.position.z), zmin = Math.min(...zs), zmax = Math.max(...zs); return zmax - zmin < .5 ? [] : groups.filter(g => g.position.z < (zmin + zmax) / 2); };
// mira hacia «at» alejándose lo necesario para que quepa un ancho ±halfW a la profundidad zObj (sirve en vertical)
G.FZ_FIT = (st, at, d, h, halfW, zObj) => { const a = (st.cam && st.cam.aspect) || 1.4, tf = Math.tan(((st.cam && st.cam.fov) || 45) * Math.PI / 360) * a, k = st.portrait ? 1.3 : 1;
  const need = (halfW / tf + zObj - at.z) / k, d2 = Math.max(d, need); st.look(at, d2, h * d2 / d); };

// Corrección de encuadre tras camStep. Sin tocar ni la trayectoria ni la mirada
// del director se retrocede sobre el eje óptico lo justo para ver a todos.
G.FZ_GUARD = (st, pl) => {
  const V = window.THREE.Vector3, v = new V(), pie = new V(), eje = new V(), escala = new V();
  const centro = new V(), frente = new V(), boca = new V();
  const pcs = new Set((pl || []).map(p => p.c)), lista = [], pads = [];
  let escena, aspecto, edad = 0, inicio = true, k = 1, pausa = 0;
  let extra, peor, tx, ty, inversa;
  // Coordenadas locales de cámara. Profundidad necesaria para entrar en los
  // márgenes igual a semiancho / tangente. Dos muestras por jugador sin basura.
  const muestra = (b, p, alto, ancho) => {
    v.copy(p); v.y += alto; v.applyMatrix4(inversa);
    const x = (Math.abs(v.x) + ancho) / (.93 * tx);
    const y = (v.y >= 0 ? v.y / .82 : -v.y / .86) / ty;
    const cerca = Math.max(x, y), z = Math.max(.001, -v.z);
    extra = Math.max(extra, cerca + v.z);
    peor = Math.max(peor, cerca / z);
    if (!pads.length) return;
    const i = b.n, m = b.m;
    m[i] = v.x; m[i + 1] = ancho; m[i + 2] = v.y; m[i + 3] = z; b.n += 4;
  };
  const tapaBoton = (b, retroceso) => {
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    const m = b.m;
    for (let i = 0; i < b.n; i += 4) {
      const z = m[i + 3] + retroceso, y = m[i + 2] / (z * ty);
      x0 = Math.min(x0, (m[i] - m[i + 1]) / (z * tx));
      x1 = Math.max(x1, (m[i] + m[i + 1]) / (z * tx));
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (const p of pads) {
      const ox = Math.min(x1, p[2]) - Math.max(x0, p[1]), oy = Math.min(y1, p[4]) - Math.max(y0, p[3]);
      if (ox > 0 && oy > 0 && ox * oy > .12 * (x1 - x0) * (y1 - y0)) p.hit = true;
    }
  };
  return dt => {
    const cam = st.cam; if (!st.s || !cam) return;
    edad += dt;
    const cambio = escena !== st.s || aspecto !== cam.aspect;
    if (cambio || edad >= .4) {
      if (cambio) { inicio = true; k = 1; pausa = 0; }
      edad = 0; escena = st.s; aspecto = cam.aspect; lista.length = pads.length = 0;
      escena.traverse(o => { if (o.userData.pc && pcs.has(o.userData.pc)) lista.push({ o, m: new Float32Array(12), n: 0 }); });
      const cr = st.r.domElement.getBoundingClientRect();
      if (cr.width && cr.height) document.querySelectorAll('#fzov .fz-pads > *, #fzov .fz-meters > *, #fzov .fzh-say.on').forEach(e => {
        const r = e.getBoundingClientRect(), css = getComputedStyle(e);
        if (!r.width || css.visibility === 'hidden' || +css.opacity === 0) return;
        pads.push([e, (r.left - cr.left) / cr.width * 2 - 1, (r.right - cr.left) / cr.width * 2 - 1,
          1 - (r.bottom - cr.top) / cr.height * 2, 1 - (r.top - cr.top) / cr.height * 2]);
      });
    }
    cam.updateMatrixWorld(); eje.setFromMatrixColumn(cam.matrixWorld, 2); inversa = cam.matrixWorldInverse;
    ty = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; tx = ty * cam.aspect;
    extra = peor = 0;
    let visibles = 0;
    for (const b of lista) {
      const o = b.o, u = o.userData; b.n = 0;
      let q = o; while (q && q.visible && q !== escena) q = q.parent;
      if (q !== escena) continue;
      o.getWorldPosition(pie); if (pie.y < -3) continue;
      visibles++;
      o.getWorldScale(escala);
      const h = (u.h || 1.2) * Math.abs(escala.y);
      const w = (u.w || (u.h || 1.2) * .6) * .5 * Math.max(Math.abs(escala.x), Math.abs(escala.z));
      muestra(b, pie, 0, w); muestra(b, pie, h, w);
      if (u.flyer && u.retrato) {
        u.retrato(centro, frente, boca);
        if (frente.lengthSq() > .5 && boca.distanceToSquared(pie) < 9 * h * h) muestra(b, boca, h * .22, w * .5);
      }
    }
    const d = Math.max(1, cam.position.distanceTo(st.camAt));
    const objetivo = Math.min(2.6, 1 + extra / d);
    // Encuadre resuelto desde el primer plano. Una pausa breve antes de
    // acercar evita el vaivén en saltos y rebotes. Ritmo independiente de Hz.
    if (inicio && visibles) { k = objetivo; inicio = false; }
    if (objetivo >= k) { pausa = .18; k += (objetivo - k) * (1 - Math.exp(-dt * 16)); }
    else if ((pausa -= dt) <= 0) k += (objetivo - k) * (1 - Math.exp(-dt * 3.2));
    if (k > 1.0001) { cam.position.addScaledVector(eje, (k - 1) * d); cam.updateMatrixWorld(); }
    if (pads.length) for (const b of lista) if (b.n) tapaBoton(b, (k - 1) * d);
    for (const p of pads) {
      const o = p.hit ? '.4' : '';
      if (p[0].style.opacity !== o) { p[0].style.transition = 'opacity .25s'; p[0].style.opacity = o; }
      p.hit = false;
    }
    st.fitK = k; st.fitW = peor;
  };
};
})();
