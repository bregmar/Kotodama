// Kotodama: plataforma de salida de la Fiesta (G.FZ_SALIDA).
// Mario (2026-12-19): «Al comienzo todos los jugadores están apiñados, unos atravesando estructuras. Que inicien en una
// plataforma afuera sin estar apiñados unos con otros y que al tirar los dados entonces entren al tablero; en esa plataforma
// Tanuki les da las explicaciones iniciales. Esto en todos los mapas».
// Escenario de madera tipo butai junto a la casilla de salida: base de piedra con telón kōhaku (rojo y blanco), barandal laqueado
// con la entrada mirando a la salida, torii con placa 出発, faroles y un círculo del color de cada jugador.
// Cada jugador espera en su círculo (p.out = 1); en su primer turno, al tirar el dado, su nube lo lleva a la casilla de salida.
// Se busca el lugar solo (suelo libre, sin casillas ni caminos): sirve en mapas nuevos sin cambios.
// localStorage.kFzSalida='0' vuelve a empezar todos en la casilla de salida.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const off = () => { try { return localStorage.kFzSalida === '0'; } catch (e) { return false; } };
const JP = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', 'WenQuanYi Zen Hei', serif";
const R = 3.0; // radio del escenario (4 jugadores separados + Tanuki adelante)
const segD = (px, pz, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / L2)); return Math.hypot(px - a.x - dx * t, pz - a.z - dz * t); };
const gH = (S, x, z) => { try { if (S.scn && S.scn.H) return S.scn.H(x, z); if (S.scn && S.scn.ground) return S.scn.ground(x, z); if (S.groundAt) return S.groundAt(x, z); } catch (e) { } return null; };
const tileY = (S, at) => S.tiles && S.tiles[at] ? S.tiles[at].g.position.y : (S.nodes[at].y || 0);
const texOf = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new (T().CanvasTexture)(c); t.anisotropy = 4; if ('colorSpace' in t) t.colorSpace = 'srgb'; else t.encoding = 3001; return t; };

// objetos grandes que ya están en el tablero (templos, árboles, piezas): la plataforma no se mete en ellos
const obstacles = (st, S) => { const TH = T(), out = [], M = new TH.Matrix4(), v = new TH.Vector3(), bb = new TH.Box3(), skip = new Set(); (S.tiles || []).forEach(t => skip.add(t.g)); (S.pl || []).forEach(p => p.obj && skip.add(p.obj));
  const skipped = (o) => { for (let q = o; q; q = q.parent) if (skip.has(q) || q.visible === false) return true; return false; };
  st.s.updateMatrixWorld(true);
  st.s.traverse(o => { if (!o.isMesh || skipped(o)) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && mt.depthWrite === false) return; const g = o.geometry; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox) return;
    if (o.isInstancedMesh) { const s = g.boundingBox, r0 = Math.max(s.max.x - s.min.x, s.max.z - s.min.z) / 2; if (o.count > 3000) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); v.setFromMatrixPosition(M); const sc = new TH.Vector3().setFromMatrixScale(M).x; if (sc < .01 || (s.max.y - s.min.y) * sc < .5) continue; out.push([v.x, v.z, Math.min(2.4, r0 * sc * .7), o, i]); } return; }
    bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z; if (bb.max.y - bb.min.y < .4 || w > 14 || d > 14) return;
    out.push([(bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, Math.min(5, Math.max(w, d) * .45), null, -1, o]); });
  return out; };

// lugar: cerca de la salida, afuera del tablero, sin casillas, caminos ni edificios encima
// agua (mar, ríos, estanques con el sombreador de agua): nivel del agua en (x, z) o null si está seco
const wetAt = (W, S, x, z, h) => { if (S.scn && S.scn.def && S.scn.def.wl != null && h < S.scn.def.wl - .02) return S.scn.def.wl; let y = null; for (const b of W.list) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && h < b[4] - .02) y = Math.max(y == null ? -1e9 : y, b[4]); return y; };
const findSpot = (S, obs, W) => { const N = S.nodes, s0 = N[S.startAt], y0 = tileY(S, S.startAt);
  // En Chureito el primer lugar seco está al otro lado de las casas
  // y de un atajo. Salir desde un embarcadero en la orilla de la casilla 0.
  if (G.FZ_BOARDS[S.bi]?.id === 'chureito') {
    const x = s0.x, z = s0.z + 6.4;
    return { x, z, top: y0 + .62, gmin: Math.min(y0 - .8, S.scn?.def?.wl ?? y0), muelle: true };
  }
  let cx = 0, cz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; N.forEach(n => { cx += n.x; cz += n.z; x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); z0 = Math.min(z0, n.z); z1 = Math.max(z1, n.z); }); cx /= N.length; cz /= N.length;
  let ox = s0.x - cx, oz = s0.z - cz; const oL = Math.hypot(ox, oz) || 1; ox /= oL; oz /= oL;
  let best = null; const RJ = G._fzSalidaRJ = { b: 0, sby: 0, node: 0, edge: 0, slope: 0, wet: 0, big: 0, ok: 0 };
  for (const rx of [0, 1, 2]) { for (const dist of [R + 1.7, R + 2.3, R + 3, R + 3.8, R + 4.8, R + 6, R + 7.5, R + 9.5, R + 12]) for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2, ux = Math.cos(a), uz = Math.sin(a), x = s0.x + ux * dist, z = s0.z + uz * dist;
      if (x < x0 - 12 || x > x1 + 12 || z < z0 - 12 || z > z1 + 12) { RJ.b++; continue; } // dentro del mundo que se ve
      if (S.sby && (Math.abs(x) < 4.6 + R || Math.abs(z) < 4.6 + R || (S.sby.occ || []).some(o => x > o.b[0] - R && x < o.b[1] + R && z > o.b[2] - R && z < o.b[3] + R) || (S.sby.solid || []).some(b => x > b[0] - R - .4 && x < b[1] + R + .4 && z > b[2] - R - .4 && z < b[3] + R + .4))) { RJ.sby++; continue; }
      if (S.sby && [3.5, 5, 6.5, 8.5].some(d => (S.sby.solid || []).some(b => b[4] > 2 && x > b[0] - .6 && x < b[1] + .6 && z + d > b[2] - .6 && z + d < b[3] + .6))) { RJ.sby++; continue; } // ni un edificio entre la plataforma y la cámara (mira desde +z) // Shibuya: ni avenidas (autos) ni edificios (todos: también los del fondo, templo y vías)
      let ok = true; for (let j = 0; j < N.length && ok; j++) if (Math.hypot(N[j].x - x, N[j].z - z) < R + (rx === 2 ? .75 : 1.1)) ok = false; if (!ok) { RJ.node++; continue; }
      for (let j = 0; j < N.length && ok; j++) for (const b of N[j].nx || []) if (N[b] && segD(x, z, N[j], N[b]) < R + (rx === 2 ? .35 : .7)) { ok = false; break; } if (!ok) { RJ.edge++; continue; }
      let gmin = 1e9, gmax = -1e9; const ring = [[0, 0]]; for (let q = 0; q < 8; q++) ring.push([Math.cos(q / 8 * Math.PI * 2) * R, Math.sin(q / 8 * Math.PI * 2) * R]);
      let wet = 0, wtop = -1e9; for (const [dx, dz] of ring) { let h = gH(S, x + dx, z + dz); if (h == null) h = y0; if (!isFinite(h)) { ok = false; break; } gmin = Math.min(gmin, h); gmax = Math.max(gmax, h); const wy = wetAt(W, S, x + dx, z + dz, h); if (wy != null) { wet++; wtop = Math.max(wtop, wy); } } if (!ok) continue;
      if (wet && rx < 2) { RJ.wet++; continue; } // nunca dentro del agua salvo en el último intento (entonces queda como muelle, sobre el agua)
      if (rx < 2 && (gmax - gmin > (rx ? 2.6 : 1.6))) { RJ.slope++; continue; }
      const top = Math.max(gmax + .45, Math.min(y0 + .2, gmax + 1.6), wtop + .5);
      let pen = 0, big = 0; for (const o of obs) { const d = Math.hypot(o[0] - x, o[1] - z) - o[2] - R; if (d < .2) { if (o[3] && o[2] < 1.3) pen += (.2 - d) * .15; else { pen += (.2 - d) * 2; big = Math.max(big, .2 - d); } } }
      for (const o of obs) { if (o[3] && o[2] < 1.3) continue; for (const tx of [-R * .75, 0, R * .75]) { const d = Math.hypot(o[0] - x - tx, o[1] - (z - R + .35)) - o[2] - .35; if (d < 0) { pen -= d * 2; big = Math.max(big, -d); } } } // el torii de atrás tampoco choca
      if (rx === 0 && big > .5) { RJ.big++; continue; } RJ.ok++;
      const outw = ux * ox + uz * oz;
      const sc = wet * .8 + pen * 2.2 + dist * .32 + Math.abs(top - y0) * .55 + Math.max(0, -outw) * 1.6 - uz * .5 + (top - gmin) * .25;
      if (!best || sc < best.sc) best = { x, z, top, gmin, sc, pen }; }
    if (best && (rx === 0 || best.pen < 3)) break; }
  return best; };

// ---------- la pieza ----------
const plaque = () => texOf(256, 340, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1410'); g.addColorStop(1, '#0d0806'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#e8b93a'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20); c.lineWidth = 3; c.strokeRect(28, 28, w - 56, h - 56);
  c.fillStyle = '#ffd45a'; c.shadowColor = '#7a4a00'; c.shadowBlur = 6; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 118px ${JP}`; c.fillText('出', w / 2, h * .32); c.fillText('発', w / 2, h * .68); });
const flagTex = (col) => texOf(128, 384, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff8ea'; c.fillRect(0, 0, w, 34); c.fillRect(0, h - 22, w, 22); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h * .42, 34, 0, Math.PI * 2); c.fill(); c.fillStyle = col; c.font = `900 46px ${JP}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祭', w / 2, h * .42 + 2); c.fillStyle = '#fff'; c.font = `900 40px ${JP}`; ['出', '発'].forEach((t, k) => c.fillText(t, w / 2, h * .66 + k * 44)); });

// El suelo entero usa una textura local, en vez de cruzar la tarima con
// listones de geometría que sobresalen del círculo. Sin animación de CPU.
const tarima = (TH, puestos, gap, noche) => {
  const radio = R + .34;
  const tex = texOf(512, 512, c => {
    const aro = (x, y, r, ancho, color) => {
      c.strokeStyle = color; c.lineWidth = ancho;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    };
    const flor = (x, y, r, color, ang) => {
      c.save(); c.translate(x, y); c.rotate(ang); c.scale(r,r); c.fillStyle = color;
      for (let i=0; i<5; i++) {
        c.beginPath(); c.moveTo(0,-.12);
        c.bezierCurveTo(-.22,-.28,-.57,-.79,-.13,-1);
        c.lineTo(0,-.84); c.lineTo(.13,-1);
        c.bezierCurveTo(.57,-.79,.22,-.28,0,-.12); c.fill();
        c.rotate(Math.PI * .4);
      }
      c.restore();
    };
    const madera = noche ? ['#935041','#a25b43','#9b5139','#af6449'] :
      ['#d28a51','#e19a5a','#da9150','#e6a560'];
    // Vetas largas y nudos. La semilla es local para no alterar los dados.
    let seed = 21;
    const azar = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
    for (let y = 0; y < 512; y += 32) {
      c.fillStyle = madera[Math.floor(azar()*4)]; c.fillRect(0,y,512,32);
      for (let i=0;i<18;i++) {
        const x = azar()*550-90, v = y+azar()*30;
        c.strokeStyle = i%2 ? '#59243727' : '#ffeca936'; c.lineWidth=.6+azar();
        c.beginPath(); c.moveTo(x,v); c.bezierCurveTo(x+32,v-4,x+68,v+4,x+90+80*azar(),v); c.stroke();
      }
      const nudo = 52+azar()*400;
      for (let j=1;j<4;j++) {
        c.beginPath(); c.ellipse(nudo,y+16,j*8,j*1.6,.02,0,Math.PI*2);
        c.strokeStyle='#6f351929'; c.lineWidth=1; c.stroke();
      }
      c.fillStyle='#713023'; c.fillRect(0,y,512,1.5);
      c.fillStyle='#ffe399'; c.fillRect(0,y+1.5,512,1);
    }
    const lacre = noche ? '#253566' : '#b63228', oro = '#ffce62';
    // Mon de cinco pétalos en el espacio de Tanuki.
    const cx=256, cy=327;
    aro(cx,cy,54,3,'#8739239c'); aro(cx,cy,50,2,'#ffdb87');
    flor(cx,cy,43,'#9a372ab0',0); flor(cx,cy,33,'#ffe9a5',0);
    aro(cx,cy,8,6,'#c55831');
    for (let j=0;j<10;j++) {
      const a = j * Math.PI / 5;
      flor(cx+65*Math.cos(a),cy+65*Math.sin(a),5,'#ffdc94',a);
    }
    // La sombra de los pedestales queda bajo el esmalte aunque el iPad
    // haya apagado las sombras dinámicas.
    for (const {x,z} of puestos) {
      const u=256+256*x/radio, v=256+256*z/radio;
      const sombra=c.createRadialGradient(u,v+4,34,u,v+4,63);
      sombra.addColorStop(0,'#421323d4'); sombra.addColorStop(.6,'#53222a90'); sombra.addColorStop(1,'#51252b00');
      c.fillStyle=sombra; c.fillRect(u-64,v-60,128,128);
      aro(u,v,49,1.5,'#fff2bf');
    }
    // Cenefa de laca y latón, con un chevrón hacia la primera casilla.
    aro(256,256,235,41,lacre);
    aro(256,256,216,5,'#722327'); aro(256,256,219,3,oro);
    aro(256,256,223,1.5,'#ffeeb1'); aro(256,256,251,3,oro);
    for (let j=0;j<40;j++) {
      const a=gap+j*Math.PI/20;
      c.save(); c.translate(256,256); c.rotate(a);
      if (j===0 || j===1 || j===39) {
        c.beginPath(); c.moveTo(228,-8); c.lineTo(237,0); c.lineTo(228,8);
        c.strokeStyle='#ffeaaa'; c.lineWidth=5; c.stroke();
      } else if (j%2===0) flor(237,0,11,'#ffdda0',a);
      else { c.translate(237,0); c.rotate(Math.PI/4); c.fillStyle=oro; c.fillRect(-3,-3,6,6); }
      c.restore();
    }
  });
  const forma = new TH.CylinderGeometry(radio,radio+.01,.17,72);
  const {position,uv,normal} = forma.attributes;
  for (let i=0;i<position.count;i++) {
    if (normal.getY(i)>.9) uv.setXY(i,.5+position.getX(i)/(2*radio),.5-position.getZ(i)/(2*radio));
    else uv.setXY(i,.5,position.getY(i)>0 ? .038 : .009);
  }
  const piso = new TH.Mesh(forma,new TH.MeshStandardMaterial({map:tex,roughness:.72}));
  piso.position.y=-.078; piso.receiveShadow=piso.castShadow=true;
  return piso;
};
const puestosDe = n => Array.from({length:n},(_,k)=>{
  const u=n===1 ? 0 : k/(n-1)*2-1;
  return {x:u*(n>2?1.95:1.1), z:-.55-(1-u*u)*.35+(n>2?Math.abs(u)*.25:0)};
});

const build = (S, at, gap, cols) => { const TH = T(), FX2 = G.FZ_FX2, g = new TH.Group(), A = { anim: [], tall: [] };
  const crease = (geo, deg) => { const C = G.FZ_PUL && G.FZ_PUL.crease; if (C) C(geo, deg); return geo; };
  const vm = (o) => new TH.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .62 }, o || {}));
  const meshOf = (B, o = {}) => { const geo = B.geometry({ noise: o.noise == null ? .04 : o.noise, ao: o.ao, ao0: o.ao0 }); crease(geo, o.deg || 40); const m = new TH.Mesh(geo, vm(o.m)); m.castShadow = o.cast !== false; m.receiveShadow = true; m.userData.fzKeepFlat = 1; return m; };
  const H = at.top - at.gmin + .35, red = 0xc8262a, gold = 0xe8b93a, wood = 0xc99a62, dark = 0x5b3a22, stone = 0x9a958b;
  // base de piedra (cubre el desnivel del suelo) + telón kōhaku y cuerda dorada
  const B0 = FX2.B(); B0.add('cyl', 0, -H / 2 - .02, 0, (R + .25) * 2, H, (R + .25) * 2, stone);
  for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI * 2; B0.add('box', Math.cos(a) * (R + .27), -H + .25, Math.sin(a) * (R + .27), .34, .5, (R + .25) * .74, 0x86817a, -a); }
  const base = meshOf(B0, { deg: 30, m: { roughness: .9 } }); g.add(base);
  const CUR = .62, Bc = FX2.B(), nS = 40; for (let k = 0; k < nS; k++) { const a = (k + .5) / nS * Math.PI * 2, r = R + .3; Bc.add('box', Math.cos(a) * r, -.14 - CUR / 2, Math.sin(a) * r, .07, CUR, 2 * Math.PI * r / nS + .02, k % 2 ? 0xfaf3e6 : 0xd42a30, -a); }
  g.add(meshOf(Bc, { deg: 20, noise: .02, m: { roughness: .85 } }));
  const cord = new TH.Mesh(new TH.TorusGeometry(R + .36, .045, 6, 64), new TH.MeshStandardMaterial({ color: gold, metalness: .55, roughness: .35 })); cord.rotation.x = Math.PI / 2; cord.position.y = -.12; g.add(cord);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + gap + Math.PI / 8; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < .5) continue; const ts = new TH.Mesh(new TH.SphereGeometry(.11, 10, 8), cord.material); ts.position.set(Math.cos(a) * (R + .38), -.2, Math.sin(a) * (R + .38)); g.add(ts); const tl = new TH.Mesh(new TH.ConeGeometry(.07, .34, 8), new TH.MeshStandardMaterial({ color: red, roughness: .7 })); tl.position.set(ts.position.x, -.42, ts.position.z); tl.rotation.x = Math.PI; g.add(tl); }
  A.puestos = puestosDe(cols.length);
  // Dejar sitio para girar hacia el torii sin cruzar el puesto vecino.
  if (at.muelle) A.puestos.forEach(p => { p.z += .9; });
  g.add(tarima(TH, A.puestos, gap, !!(S.sby || G.FZ_BOARDS[S.bi]?.id==='kasuga')));
  // círculos de cada jugador (brillan en su turno)
  A.rings = cols.map((col, k) => { const m = new TH.Mesh(new TH.CylinderGeometry(.56, .6, .05, 28), new TH.MeshStandardMaterial({ color: new TH.Color(col), emissive: new TH.Color(col), emissiveIntensity: .25, roughness: .4 })); const r2 = new TH.Mesh(new TH.TorusGeometry(.6, .05, 6, 32), new TH.MeshStandardMaterial({ color: 0xfff4d0, metalness: .4, roughness: .3 })); r2.rotation.x = Math.PI / 2; r2.position.y = .03; m.add(r2); m.receiveShadow = true; g.add(m); return m; });
  // barandal: postes rojos con remate dorado; abierto hacia la casilla de salida, con escalones
  const Br = FX2.B(), nP = 16, post = (a) => [Math.cos(a) * (R - .08), Math.sin(a) * (R - .08)], inGap = (a) => Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < .42;
  for (let k = 0; k < nP; k++) { const a = k / nP * Math.PI * 2 + gap + Math.PI / nP, b = (k + 1) / nP * Math.PI * 2 + gap + Math.PI / nP; if (inGap(a)) continue; const [px, pz] = post(a); Br.add('cyl',px,.065,pz,.19,.13,.19,0x461e27).add('cyl',px,.14,pz,.17,.045,.17,gold);
    Br.add('cyl', px, .34, pz, .12, .68, .12, red).add('sph', px, .72, pz, .17, .17, .17, gold);
    if (!inGap(b)) { const [qx, qz] = post(b); Br.seg([px, .6, pz], [qx, .6, qz], .045, .045, red, 'cyl').seg([px, .3, pz], [qx, .3, qz], .035, .035, red, 'cyl'); } }
  const gx = Math.cos(gap), gz = Math.sin(gap);
  for (let k = 0; k < 3; k++) {
    const r = R + .49 + k * .39, y = -.135 - k * .11;
    Br.add('box', gx*r, y-.16, gz*r, .42,.30,1.54, dark, -gap);
    Br.add('box', gx*r, y, gz*r, .45,.08,1.62, wood, -gap);
    Br.add('box', gx*(r+.23), y-.015, gz*(r+.23), .02,.045,1.61, gold, -gap);
  }
  if (at.muelle) {
    // Prolongar la última grada hasta la casilla sobre el lago.
    const fin = at.z - S.nodes[S.startAt].z - .95, inicio = R + 1.48;
    const paso = (fin - inicio) / 4;
    for (let j = 0; j < 4; j++) {
      const z = -inicio - paso * (j + .5);
      Br.add('box', 0, -.37, z, 1.68, .1, paso - .012, j % 2 ? wood : 0xe2a362);
      for (const lado of [-1, 1]) Br.add('cyl', lado * .71, -.315, z, .04, .012, .04, gold);
    }
    for (const lado of [-1, 1]) {
      Br.add('box', lado * .63, -.5, -(inicio + fin) / 2, .18, .17, fin - inicio + .2, dark);
      Br.add('cyl', lado * .95, -.81, -fin + .3, .19, 1.65, .19, red);
      Br.add('cyl', lado * .95, .03, -fin + .3, .22, .09, .22, gold);
    }
  }
  g.add(meshOf(Br, { deg: 40 }));
  // torii detrás de los jugadores con la placa 出発 y dos faroles que se mecen
  const back = -Math.PI / 2, tx = 0, tz = -R + .35, TW = R * 1.5, TH2 = at.muelle ? 4.3 : 3.15; const Bt = FX2.B();
  [-1, 1].forEach(s => { Bt.add('cyl', tx + s * TW / 2, TH2 / 2, tz, .26, TH2, .26, red).add('cyl', tx + s * TW / 2, .14, tz, .36, .28, .36, 0x262626); });
  Bt.add('box', tx, TH2 - .55, tz, TW + .5, .18, .2, red).add('box', tx, TH2 + .02, tz, TW + 1.1, .2, .34, 0x262626).add('box', tx, TH2 - .14, tz, TW + .9, .16, .28, red).add('box', tx, TH2 - .33, tz, .22, .4, .14, red);
  const tori = meshOf(Bt, { deg: 35 }); A.tall.push(tori);
  if (!S.sby) g.add(tori); else tori.visible = false; // en Shibuya hay edificios muy cerca: sin torii, quedan los estandartes
  const pl = new TH.Mesh(new TH.PlaneGeometry(.62, .82), new TH.MeshStandardMaterial({ map: plaque(), roughness: .5, emissive: 0x2a1a00, emissiveIntensity: .25 })); pl.position.set(tx, TH2 - .3, tz + .1); if (!S.sby) g.add(pl); A.tall.push(pl);
  [-1, 1].forEach(s => { const lg = new TH.Group(); lg.position.set(tx + s * TW * (at.muelle ? .4 : .3), TH2 - .64, tz + .08); if (S.sby) return; const lb = FX2.chochin(.2, red); lb.position.y = -.32; lg.add(lb); lb.traverse(o => { if (o.isMesh) { o.castShadow = false; A.tall.push(o); } }); const cd = new TH.Mesh(new TH.CylinderGeometry(.012, .012, .1, 4), new TH.MeshStandardMaterial({ color: 0x222222 })); cd.position.y = -.02; lg.add(cd); g.add(lg); A.anim.push((t) => { lg.rotation.z = Math.sin(t * 1.6 + s) * .08; lg.rotation.x = Math.sin(t * 1.3 + s * 2) * .05; }); });
  // estandartes nobori a los lados
  [-1, 1].forEach((s, k) => { const a = back + s * 1.15, px = Math.cos(a) * (R - .3), pz = Math.sin(a) * (R - .3); const pole = new TH.Mesh(new TH.CylinderGeometry(.04, .05, 3.1, 8), new TH.MeshStandardMaterial({ color: 0x3a2a1c, roughness: .8 })); pole.position.set(px, 1.55, pz); g.add(pole);
    const fl = new TH.Mesh(new TH.PlaneGeometry(.5, 1.5, 1, 6), new TH.MeshStandardMaterial({ map: flagTex(k ? '#2f6fd8' : '#d42a30'), side: 2, roughness: .8 })); fl.position.set(px + .27, 2.25, pz); fl.rotation.y = .25 * s; g.add(fl); A.tall.push(fl, pole);
    const p0 = fl.geometry.attributes.position.array.slice(); A.anim.push((t) => { const pa = fl.geometry.attributes.position; for (let q = 0; q < pa.count; q++) { const x = p0[q * 3], y = p0[q * 3 + 1]; pa.array[q * 3 + 2] = Math.sin(t * 3 + y * 3 + k) * .05 * (x + .25); } pa.needsUpdate = true; }); });
  return { g, A }; };

// ---------- montaje ----------
G.FZ_SALIDA = {
  build(st, S, cols) { if (off() || !G.FZ_FX2 || !S || !S.nodes || S.startAt == null) return null; const t0 = performance.now(), TH = T();
    let obs; try { obs = obstacles(st, S); } catch (e) { obs = []; console.warn('salida obstáculos', e); }
    st.s.updateMatrixWorld(true); const W = { list: [] }, bb = new TH.Box3(); st.s.traverse(o => { if (!o.isMesh || !o.material || !o.material.uniforms || !o.material.uniforms.uDeep || !o.geometry) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); W.list.push([bb.min.x, bb.max.x, bb.min.z, bb.max.z, bb.max.y]); });
    const at = findSpot(S, obs, W); if (!at) { G._fzSalidaNo = 1; return null; }
    const s0 = S.nodes[S.startAt], gap = Math.atan2(s0.z - at.z, s0.x - at.x);
    // quita adornos pequeños (darumas, rocas, arbustos) que quedarían dentro de la plataforma
    const Z = new TH.Matrix4().makeScale(0, 0, 0), dirty = new Set(); obs.forEach(o => { if (o[3] && Math.hypot(o[0] - at.x, o[1] - at.z) < R + .4 + (o[2] < 1.3 ? o[2] * .5 : 0)) { o[3].setMatrixAt(o[4], Z); dirty.add(o[3]); } }); // y todo lo que quede adentro (pasto, flores, árboles sueltos): se esconde para que nada atraviese el piso
    { const M = new TH.Matrix4(), v = new TH.Vector3(), bb = new TH.Box3(), skip = new Set(); (S.tiles || []).forEach(t => skip.add(t.g)); const skipped = (o) => { for (let q = o; q; q = q.parent) if (skip.has(q)) return true; return false; };
      st.s.traverse(o => { if (!o.isMesh || skipped(o) || !o.geometry) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox) return;
        if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); v.setFromMatrixPosition(M); if (Math.hypot(v.x - at.x, v.z - at.z) < R + (o.count > 3000 ? .35 : 1.1) && v.y < at.top + 4) { o.setMatrixAt(i, Z); dirty.add(o); } } return; }
        bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z; if (w > 6 || d > 6) return; if (Math.hypot((bb.min.x + bb.max.x) / 2 - at.x, (bb.min.z + bb.max.z) / 2 - at.z) < R + (S.sby ? 1.7 : -.2) && bb.min.y < at.top + 1) o.visible = false; }); }
    dirty.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    const n = Math.max(1, Math.min(4, cols.length)), P = build(S, at, gap, cols.slice(0, n)), g = P.g; g.position.set(at.x, at.top, at.z); st.s.add(g); g.userData.fzSalida = 1;
    // lugares: en fila curva al fondo (Tanuki habla al frente); la cámara mira desde +z
    const slots = P.A.puestos.map(({x,z},k) => {
      P.A.rings[k].position.set(x,.03,z);
      return new TH.Vector3(at.x+x,at.top+.06,at.z+z);
    });
    // escalones de piedra (tobi-ishi) de la plataforma a la casilla de salida
    const ex = at.x + Math.cos(gap) * (R + 1.3), ez = at.z + Math.sin(gap) * (R + 1.3), L = Math.hypot(s0.x - ex, s0.z - ez), stones = new TH.Group(), sm = new TH.MeshStandardMaterial({ color: 0xa8a294, roughness: .9 });
    for (let d = .2; !at.muelle && d < L - 1.1; d += .85) { const x = ex + (s0.x - ex) * d / L, z = ez + (s0.z - ez) * d / L; if (S.nodes.some((m, j) => j !== S.startAt && Math.hypot(m.x - x, m.z - z) < 1.2)) continue; let y = gH(S, x, z); if (y == null || !isFinite(y)) y = at.gmin; const s = new TH.Mesh(new TH.CylinderGeometry(.42, .48, .16, 9), sm); s.position.set(x + (Math.random() - .5) * .2, y + .05, z + (Math.random() - .5) * .2); s.rotation.y = Math.random() * 3; s.receiveShadow = s.castShadow = true; stones.add(s); }
    st.s.add(stones);
    // lo alto (torii, faroles, estandartes) se vuelve transparente si tapa a un personaje
    const mats = []; P.A.tall.forEach(m => { (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { if (!mats.includes(mt)) { mats.push(mt); mt.userData.op0 = mt.opacity; mt.userData.tr0 = mt.transparent; } }); });
    // Enfilar el centro antes de cruzar la barandilla. La tangente
    // inicial sale de cada puesto hacia atrás, no hacia sus compañeros.
    const salida = at.muelle ? (a, b, u, v) => {
      v.lerpVectors(a, b, u);
      const t = Math.min(1, (a.z - v.z) / (a.z - at.z + 2.75));
      v.x = a.x + (at.x - a.x) * t * t * (3 - 2 * t) + (b.x - at.x) * u * u;
    } : null;
    const L0 = { g, stones, salida, slots, at, gap, anim: P.A.anim, rings: P.A.rings, mats, op: 1, want: 1, tk: new TH.Vector3(at.x, at.top, at.z - .2), entry: new TH.Vector3(ex, at.top, ez) };
    let fr = 0; const fade = () => { const c = st.cam.position; let hide = false; const q = g.position; (S.pl || []).forEach(p => { if (hide || !p.obj || p.out) return; const t = p.obj.position, abx = t.x - c.x, aby = t.y + 1 - c.y, abz = t.z - c.z, L2 = abx * abx + aby * aby + abz * abz || 1;
        for (const up of (at.muelle ? [2.9, 3.7, 4.3] : [1.6, 2.6, 3.2])) { const qy = q.y + up, qz = q.z - R + .35, k = ((q.x - c.x) * abx + (qy - c.y) * aby + (qz - c.z) * abz) / L2; if (k <= 0 || k >= .97) continue; const ex2 = c.x + abx * k - q.x, ey = c.y + aby * k - qy, ez2 = c.z + abz * k - qz; if (Math.abs(ex2) < R * .9 && ey * ey + ez2 * ez2 < 1.2) { hide = true; break; } } }); L0.want = hide ? (at.muelle ? 0 : .2) : 1; };
    L0.upd = (t, dt) => { dt = Math.min(dt || .016, .1); if (!S.st || G.FZ_CURM) return; if ((fr++ & 3) === 0) fade(); L0.anim.forEach(f => f(t, dt));
      L0.rings.forEach((r, k) => { const p = S.pl[k], on = p && p.out && S.cur === k && S.who === k; r.material.emissiveIntensity = p && p.out ? (on ? .55 + Math.sin(t * 6) * .3 : .25) : .05; });
      if (Math.abs(L0.op - L0.want) > .01) { L0.op += (L0.want - L0.op) * Math.min(1, dt * 8); mats.forEach(m => { const on = L0.op < .99; const tr = on || m.userData.tr0; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = (m.userData.op0 == null ? 1 : m.userData.op0) * L0.op; m.depthWrite = !on; }); } };
    st.upd.push(L0.upd); G._fzSalidaMs = performance.now() - t0; return L0; },
  R };
})();
