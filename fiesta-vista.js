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
})();
