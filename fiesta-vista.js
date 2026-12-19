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

// Que se vean completos todos los jugadores en cualquier pantalla (pedido de Mario, 2026-12-17: «en todos los minijuegos deben verse completos», también en el celular).
// Se instala en minOn (st.post): cada cuadro proyecta a los personajes de los jugadores (userData.pc) y, si alguno queda fuera o pegado a la orilla,
// aleja la cámara poco a poco desde su punto de mira (camAt); cuando ya sobra espacio, regresa sola. M.noFit = true lo apaga en un minijuego.
G.FZ_GUARD = (st, pl) => { const TH = window.THREE, v = new TH.Vector3(), wp = new TH.Vector3(), right = new TH.Vector3(), pcs = new Set((pl || []).map(p => p.c)); let list = [], pads = [], age = 99, k = 1;
  const MX = .93, MYT = .82, MYB = .86; // márgenes (arriba quedan letreros y botones)
  return (dt) => { const cam = st.cam; if (!st.s || !cam) return;
    if (++age > 30) { age = 0; list = []; st.s.traverse(o => { if (o.userData && o.userData.pc && pcs.has(o.userData.pc)) list.push(o); });
      // botones de los jugadores (abajo, arriba, a los lados): nadie debe quedar debajo de ellos
      const cr = st.r.domElement.getBoundingClientRect(); pads = []; if (cr.width) document.querySelectorAll('#fzov .fz-pads > *, #fzov .fz-meters > *, #fzov .fzh-say.on').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden' || +getComputedStyle(e).opacity === 0) return;
        pads.push([e, (r.left - cr.left) / cr.width * 2 - 1, (r.right - cr.left) / cr.width * 2 - 1, 1 - (r.bottom - cr.top) / cr.height * 2, 1 - (r.top - cr.top) / cr.height * 2]); }); }
    if (k > 1.001) { cam.position.copy(st.camAt).addScaledVector(v.copy(st.camP).sub(st.camAt), k); cam.lookAt(st.camAt); } // se mide ya con la cámara alejada
    cam.updateMatrixWorld(); right.setFromMatrixColumn(cam.matrixWorld, 0); let worst = 0;
    for (const o of list) { if (!o.visible || !o.parent) continue; let vis = true, inS = false; for (let q = o.parent; q; q = q.parent) { if (q === st.s) inS = true; if (!q.visible) { vis = false; break; } } if (!vis || !inS) continue; // fuera de la escena (p. ej. un grupo ya quitado) no cuenta: antes alejaba la cámara de los duelos sin razón
      o.getWorldPosition(wp); if (wp.y < -3) continue; const sc = o.getWorldScale(v).y, h = (o.userData.h || 1.2) * sc, w = (o.userData.w || h * .6) * .5;
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const [dx, dy] of [[-w, .05], [w, .05], [-w, h], [w, h]]) { v.copy(wp).addScaledVector(right, dx); v.y += dy; v.project(cam);
        if (v.z > 1) { worst = Math.max(worst, 2); continue; } worst = Math.max(worst, Math.abs(v.x) / MX, v.y > 0 ? v.y / MYT : -v.y / MYB); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      // ¿lo tapa un botón?
      for (const b of pads) { const ox = Math.min(x1, b[2]) - Math.max(x0, b[1]), oy = Math.min(y1, b[4]) - Math.max(y0, b[3]); if (ox > 0 && oy > 0 && ox * oy > .12 * (x1 - x0) * (y1 - y0)) b.hit = true; } }
    // si un botón tapa a alguien, el botón se vuelve transparente (se puede seguir tocando)
    for (const b of pads) { const o = b.hit ? '.4' : ''; if (b[0].style.opacity !== o) { b[0].style.transition = 'opacity .25s'; b[0].style.opacity = o; } b.hit = false; }
    if (worst > 1) k = Math.min(2.6, k * (1 + Math.min(.05, (worst - 1) * .4 + .004))); else if (worst < .85 && k > 1) k = Math.max(1, k * (1 - Math.min(.02, dt * .3)));
    st.fitK = k; st.fitW = worst; cam.position.copy(st.camAt).addScaledVector(v.copy(st.camP).sub(st.camAt), k); cam.lookAt(st.camAt); cam.updateMatrixWorld(); };
};
})();
