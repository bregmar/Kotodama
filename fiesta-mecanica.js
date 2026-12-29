// Kotodama · Fiesta: una mecánica única en cada tablero (pedido de Mario 2026-12-18).
// «Que lo que Tanuki explica en cada mapa no sea describir lo que hay, sino una mecánica única; que los niños vean el mapa y
//  sepan que algo increíble pasa ahí.» Cada tablero registra aquí G.FZ_MECA.defs[id] con:
//   setup(st, S)        piezas 3D y casillas propias (casilla k 'mec' con n.mec = tipo)
//   refresh(S)          vuelve a dibujar el estado guardado (al continuar una partida)
//   round(A)            algo que pasa al empezar cada ronda (después del letrero de la ronda)
//   land(i, A)          el jugador termina su movimiento en una casilla 'mec' (o en cualquiera, si el tablero lo pide)
//   pass(i, A, at)      el jugador pasa por una casilla 'mec' sin quedarse
//   tour(S, P)          líneas de Tanuki que explican la mecánica (en vez de describir el templo)
// El estado que se guarda va en S.mec (datos simples); las piezas 3D en S.mecX.
(function () {
const G = K.games = K.games || {}; const T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (n) => Math.floor(Math.random() * n), lerp = (a, b, t) => a + (b - a) * t, ease = (k) => k * k * (3 - 2 * k);
const MEC = G.FZ_MECA = G.FZ_MECA || {}; MEC.defs = MEC.defs || {};
const D = (S) => { const B = S && G.FZ_BOARDS[S.bi]; return B ? MEC.defs[B.id] : null; };
const off = () => window.localStorage && localStorage.kFzMec === '0';
const V3 = (x, y, z) => new (T().Vector3)(x, y, z);
const MS = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .6 }, o));
const shadow = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const tone = (...a) => G.FZK && G.FZK.tone && G.FZK.tone(...a);
const bell = (f, t0 = 0, d = .5, v = .08) => { tone(f, t0, d, 'sine', v); tone(f * 2, t0, d * .6, 'sine', v * .35); tone(f * 3.01, t0, d * .3, 'sine', v * .12); };
const noise = (t0, d, v, f) => G.FZK?.fxNoise?.(t0, d, v, f);
// torno (el three.js recortado no trae LatheGeometry): gira un perfil [Vector2(r, y)] alrededor del eje Y
const lathe = (pts, seg = 32) => { const TH = T(), pos = [], uv = [], idx = [], np = pts.length;
  for (let i = 0; i <= seg; i++) { const a = Math.PI * 2 * i / seg, s = Math.sin(a), c = Math.cos(a); for (let j = 0; j < np; j++) { pos.push(pts[j].x * s, pts[j].y, pts[j].x * c); uv.push(i / seg, j / (np - 1)); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j, b = a + np, c = b + 1, d = a + 1; idx.push(a, b, d, b, c, d); }
  const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
MEC.util = { V3, MS, shadow, tone, bell, noise, rnd, ri, lerp, ease, lathe };

// ---------- ayudas del tablero ----------
const tileY = (S, at) => S.tiles && S.tiles[at] ? S.tiles[at].g.position.y : (S.nodes[at].y || 0);
const tilePos = (S, at) => { const n = S.nodes[at]; return V3(n.x, tileY(S, at), n.z); };
const gH = (S, x, z) => { try { if (S.scn && S.scn.H) return S.scn.H(x, z); if (S.groundAt) return S.groundAt(x, z); } catch (e) { } return 0; };
// circuito principal desde la salida (siempre por el primer camino)
const loopIds = (S) => { const out = []; let a = S.startAt, g = 0; do { out.push(a); a = S.nodes[a].nx[0]; } while (a !== S.startAt && a != null && g++ < 500); return out; };
const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; let t = ((px - ax) * dx + (pz - az) * dz) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
const free = (S, x, z, rn = 2, re = 1.5) => { const N = S.nodes; if (N.some(n => Math.hypot(n.x - x, n.z - z) < rn)) return false; for (const n of N) for (const b of n.nx) { const m = N[b]; if (segD(x, z, n.x, n.z, m.x, m.z) < re) return false; } return true; };
// lugar libre junto a una casilla (de preferencia detrás, lejos de la cámara que mira desde el sur)
const besideTile = (S, at, d0 = 2.4, rn = 1.9, re = 1.5) => { const n = S.nodes[at], m = S.nodes[n.nx[0]] || S.nodes[at]; let dx = m.x - n.x, dz = m.z - n.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const cand = []; for (const d of [d0, d0 + .6, d0 + 1.2, d0 + 2]) for (const sd of [1, -1]) for (const sl of [0, .5, -.5]) { const x = n.x - dz * d * sd + dx * sl, z = n.z + dx * d * sd + dz * sl; if (free(S, x, z, rn, re)) cand.push([x, z, d]); }
  if (!cand.length) return null; cand.sort((a, b) => (a[1] - b[1]) * .3 + (a[2] - b[2])); const [x, z] = cand[0]; return V3(x, gH(S, x, z), z); };
// casillas azules del circuito repartidas (lejos de la salida, el templo y de otras especiales)
const spread = (S, n, o = {}) => { const N = S.nodes, sh = N[S.shrineAt], s0 = N[S.startAt];
  const ok = (k, kinds) => kinds.includes(N[k].k) && k !== S.startAt && k !== S.shrineAt && Math.hypot(N[k].x - sh.x, N[k].z - sh.z) > 4.5 && Math.hypot(N[k].x - s0.x, N[k].z - s0.z) > 4.5 && !(N[k].nx.length > 1) && !N[k].cost && !N[k].tide && (!o.test || o.test(k));
  let pool = N.map((x, k) => k).filter(k => ok(k, ['blue'])); if (pool.length < n * 2) pool = pool.concat(N.map((x, k) => k).filter(k => ok(k, ['red'])));
  const d = (a, b) => Math.hypot(N[a].x - N[b].x, N[a].z - N[b].z), avoid = N.map((x, k) => k).filter(k => ['mec', 'fox'].includes(N[k].k));
  const out = []; while (out.length < n && pool.length) { let best = null, bd = -1; pool.forEach(k => { const m = Math.min(...out.concat(avoid).map(j => d(j, k)), 99) + (out.length ? 0 : -Math.abs(Math.atan2(N[k].z, N[k].x) - (o.ang || 2)) * .01); if (m > bd) { bd = m; best = k; } }); out.push(best); pool = pool.filter(k => k !== best); }
  return out; };
// todas las casillas «normales» (azules y rojas) de cualquier camino
const plain = (S) => S.nodes.map((n, k) => k).filter(k => ['blue', 'red'].includes(S.nodes[k].k) && k !== S.startAt);
// siguiente casilla hacia el templo (para paseos automáticos)
const distTo = (S, from, to) => { const q = [[from, 0]], seen = new Set([from]); while (q.length) { const [a, d] = q.shift(); if (a === to) return d; S.nodes[a].nx.forEach(b => { if (!seen.has(b)) { seen.add(b); q.push([b, d + 1]); } }); } return 99; };
const nextTo = (S, at) => { const nx = S.nodes[at].nx; if (nx.length < 2) return nx[0]; return nx.slice().sort((a, b) => distTo(S, a, S.shrineAt) - distTo(S, b, S.shrineAt))[0]; };
MEC.util = Object.assign(MEC.util, { tileY, tilePos, gH, loopIds, free, besideTile, spread, plain, distTo, nextTo });

// ---------- emblemas dibujados para las casillas propias (mismo estilo que fiesta-pulido.js) ----------
const FONT = "'Baloo 2', 'Hiragino Maru Gothic ProN', 'Yu Gothic', system-ui, sans-serif", JFONT = "'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif";
const ICO = {};
const emblem = (key, dk, draw) => { if (ICO[key]) return ICO[key]; const TH = T(), cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  const emb = (fn, top, bot, lw = 18) => { g.save(); g.translate(0, 9); fn(); g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = 'rgba(0,0,0,.28)'; g.stroke(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(); g.restore();
    fn(); g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = dk; g.stroke(); const gr = g.createLinearGradient(0, 40, 0, 220); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); };
  const kanji = (t, size, top, bot, y = 134) => { g.font = `900 ${size}px ${JFONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 30; g.strokeStyle = 'rgba(0,0,0,.3)'; g.strokeText(t, 128, y + 9); g.lineWidth = 26; g.strokeStyle = dk; g.strokeText(t, 128, y); const gr = g.createLinearGradient(0, y - size / 2, 0, y + size / 2); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillText(t, 128, y); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.7)'; g.strokeText(t, 128, y); };
  draw(g, emb, kanji); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace || 'srgb'; t.anisotropy = 4; return ICO[key] = t; };
MEC.emblem = emblem;
// convierte una casilla en casilla propia del tablero: color, emblema y tipo
const markTile = (S, at, kind, hex, ico) => { const n = S.nodes[at], t = S.tiles && S.tiles[at]; n.k = 'mec'; n.mec = kind; if (!t) return; t.k = 'mec';
  const PUL = G.FZ_PUL, top = t.top; try { if (PUL && PUL.topGeo && top.material.vertexColors) { top.geometry = PUL.topGeo(hex, 1); } else top.material.color.set(hex); top.material.emissive && top.material.emissive.set(hex); top.material.emissiveIntensity = .12; } catch (e) { }
  const icm = t.g.children.find(c => c !== top && c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry'); if (icm && ico) { icm.material.map = ico; icm.material.needsUpdate = true; icm.scale.setScalar(1);
    const ph = at * .7; S.st.upd.push((tt) => { const k = 1 + Math.sin(tt * 2.4 + ph) * .07; icm.scale.set(k, k, 1); }); } };
MEC.markTile = markTile;
// anillo de luz que late sobre una casilla (para marcar casillas que cambian cada ronda)
const halo = (S, at, col, o = {}) => { const TH = T(), st = S.st, g = new TH.Group(), p = tilePos(S, at); g.position.copy(p);
  const ring = new TH.Mesh(new TH.RingGeometry(.95, 1.22, 48), new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, side: 2, blending: TH.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.y = .42; g.add(ring);
  const gl = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: col, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); gl.scale.set(3.6, 3.6, 1); gl.position.y = .7; g.add(gl);
  const beam = new TH.Mesh(new TH.CylinderGeometry(.9, 1.05, o.beam || 3.4, 24, 1, true), new TH.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false, side: 2, blending: TH.AdditiveBlending })); beam.position.y = (o.beam || 3.4) / 2 + .3; g.add(beam);
  const ph = Math.random() * 6; const f = (t) => { const k = .5 + Math.sin(t * 3 + ph) * .5; ring.scale.setScalar(1 + k * .12); ring.material.opacity = .55 + k * .4; gl.material.opacity = .45 + k * .4; beam.material.opacity = .12 + k * .12; };
  st.upd.push(f); g.userData.f = f; st.s.add(g); return g; };
const unhalo = (S, g) => { if (!g) return; const st = S.st, j = st.upd.indexOf(g.userData.f); if (j >= 0) st.upd.splice(j, 1); st.s.remove(g); g.traverse(o => { if (o.isMesh || o.isSprite) { o.geometry && o.geometry.dispose && o.geometry.dispose(); o.material && o.material.dispose(); } }); };
MEC.halo = halo; MEC.unhalo = unhalo;
// cartel cinematográfico corto (usa la tarjeta anime si existe)
const card = async (A, kanji, title, sub, color = '#ffb21a', ms = 1700, e = 'estrella') => { const KC = window.KCINE && !window.KCINE.off() ? window.KCINE : null; if (KC && KC.card) { try { G.FZ_NET && G.FZ_NET.msg(`<b>${title}</b><small>${sub}</small>`); await KC.card({ e, kanji, title, sub, color, ms }); return; } catch (e) { } } await A.banner(`<b>${title}</b><small>${sub}</small>`, ms); };
MEC.card = card;


// =====================================================================
// TODOS LOS TABLEROS · EL ZORRO Y SU BOTE (pedido de Mario 2026-12-18)
// Casillas de zorro (pocas, 2 por mapa): el zorro travieso aparece entre fuegos fatuos, te quita 3 fichas y corre a
// guardarlas en su santuario. Las fichas se acumulan en el bote. Quien caiga en la casilla de la JOYA DEL ZORRO (hōju)
// se lleva todo lo acumulado.
// =====================================================================
const FOX_TAKE = 3, FOX_N = 2, POT0 = 3;
const kitsune = (s = 1) => { const TH = T(), g = new TH.Group(), body = new TH.Group(); g.add(body);
  const org = MS(0xf27a22, { roughness: .55 }), wh = MS(0xfff6ea, { roughness: .6 }), dk = MS(0x2a1a14, { roughness: .5 }), red = MS(0xd7261e, { roughness: .4 }), inner = MS(0x5a2a1a, { roughness: .7 });
  const torso = new TH.Mesh(new TH.SphereGeometry(.42, 24, 18), org); torso.scale.set(.85, .8, 1.25); torso.position.y = .62; body.add(torso);
  const belly = new TH.Mesh(new TH.SphereGeometry(.36, 20, 14), wh); belly.scale.set(.7, .72, 1.05); belly.position.set(0, .54, .12); body.add(belly);
  // cabeza: cara ancha, hocico blanco con nariz negra, orejas grandes
  const head = new TH.Group(); head.position.set(0, 1.02, .42); body.add(head);
  const sk = new TH.Mesh(new TH.SphereGeometry(.33, 24, 18), org); sk.scale.set(1.08, .92, .95); head.add(sk);
  [-1, 1].forEach(x => { const ch = new TH.Mesh(new TH.SphereGeometry(.2, 16, 12), wh); ch.scale.set(1, .8, .8); ch.position.set(x * .16, -.1, .14); head.add(ch); });
  const snout = new TH.Mesh(new TH.ConeGeometry(.15, .36, 16), wh); snout.rotation.x = Math.PI / 2; snout.position.set(0, -.08, .38); head.add(snout);
  const nose = new TH.Mesh(new TH.SphereGeometry(.055, 12, 10), dk); nose.position.set(0, -.07, .56); head.add(nose);
  const ears = [-1, 1].map(x => { const e = new TH.Group(); e.position.set(x * .18, .26, -.02); e.rotation.z = -x * .28; head.add(e); const o = new TH.Mesh(new TH.ConeGeometry(.14, .36, 4), org); o.position.y = .16; o.rotation.y = Math.PI / 4; o.scale.z = .5; e.add(o); const i = new TH.Mesh(new TH.ConeGeometry(.09, .26, 4), inner); i.position.set(0, .14, .03); i.rotation.y = Math.PI / 4; i.scale.z = .35; e.add(i); const tip = new TH.Mesh(new TH.ConeGeometry(.06, .12, 4), dk); tip.position.y = .3; tip.rotation.y = Math.PI / 4; tip.scale.z = .5; e.add(tip); return e; });
  // ojos anime: almendra negra con brillo, y marcas rojas de zorro de Inari
  [-1, 1].forEach(x => { const ey = new TH.Mesh(new TH.SphereGeometry(.07, 14, 10), dk); ey.scale.set(1, .75, .45); ey.position.set(x * .13, .05, .27); ey.rotation.z = x * .35; head.add(ey); const hl = new TH.Mesh(new TH.SphereGeometry(.022, 8, 6), MS(0xffffff, { emissive: 0xffffff, emissiveIntensity: .8 })); hl.position.set(x * .13 + .02, .08, .3); head.add(hl);
    const mk = new TH.Mesh(new TH.SphereGeometry(.05, 10, 8), red); mk.scale.set(.5, 1.4, .3); mk.position.set(x * .2, .14, .25); mk.rotation.z = -x * .7; head.add(mk); });
  // babero rojo (yodarekake) con cascabel dorado
  const bib = new TH.Mesh(new TH.ConeGeometry(.3, .32, 20, 1, true), MS(0xd7261e, { roughness: .5, side: 2 })); bib.rotation.x = Math.PI; bib.position.set(0, .82, .34); bib.scale.z = .7; body.add(bib);
  const bellM = new TH.Mesh(new TH.SphereGeometry(.07, 12, 10), MS(0xf2c230, { metalness: .7, roughness: .25 })); bellM.position.set(0, .68, .55); body.add(bellM);
  // patas con calcetines negros
  const legs = [[-.18, .3], [.18, .3], [-.18, -.32], [.18, -.32]].map(([x, z]) => { const l = new TH.Group(); l.position.set(x, .5, z); body.add(l); const u = new TH.Mesh(new TH.CylinderGeometry(.08, .065, .34, 10), org); u.position.y = -.16; l.add(u); const sock = new TH.Mesh(new TH.CylinderGeometry(.066, .07, .2, 10), dk); sock.position.y = -.4; l.add(sock); return l; });
  // cola enorme y esponjada con punta blanca (cadena de esferas)
  const tail = new TH.Group(); tail.position.set(0, .7, -.48); body.add(tail); const segs = [];
  let parent = tail; for (let k = 0; k < 6; k++) { const j = new TH.Group(); j.position.set(0, k ? .17 : 0, k ? -.06 : 0); parent.add(j); const r = .16 + Math.sin((k + 1) / 7 * Math.PI) * .14; const b = new TH.Mesh(new TH.SphereGeometry(r, 16, 12), k >= 4 ? wh : org); b.scale.set(1, 1.15, 1); j.add(b); segs.push(j); parent = j; }
  tail.rotation.x = -.6;
  shadow(g); g.scale.setScalar(s);
  let ph = 0; g.userData.tick = (t, dt, run) => { ph += dt * (run ? 16 : 2); const r = run ? 1 : 0;
    legs.forEach((l, k) => { l.rotation.x = Math.sin(ph + (k === 0 || k === 3 ? 0 : Math.PI)) * .9 * r; });
    body.position.y = r ? Math.abs(Math.sin(ph)) * .14 : Math.sin(t * 2) * .02; body.rotation.x = r ? Math.sin(ph * 2) * .06 : 0;
    segs.forEach((j, k) => { j.rotation.z = Math.sin(t * (r ? 8 : 2.4) - k * .6) * (.12 + k * .03); j.rotation.x = -.12 + Math.sin(t * 1.7 - k * .5) * .05; });
    ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(t * 3 + k * 4) - .9) * 3; }); head.rotation.z = r ? 0 : Math.sin(t * 1.1) * .08; };
  g.userData.head = head; return g; };
// fuego fatuo azul del zorro (kitsunebi)
const foxfire = (st, o, n = 5) => { const TH = T(), fs = []; for (let k = 0; k < n; k++) { const f = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: k % 2 ? 0x7ad8ff : 0x3a8cff, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); f.scale.set(.7, .9, 1); o.add(f); fs.push(f); }
  const fn = (t) => fs.forEach((f, k) => { const a = t * 2 + k / n * 6.28; f.position.set(Math.cos(a) * .9, 1.2 + Math.sin(t * 3 + k) * .25, Math.sin(a) * .9); f.material.opacity = .6 + Math.sin(t * 7 + k) * .3; }); st.upd.push(fn); return () => { const j = st.upd.indexOf(fn); if (j >= 0) st.upd.splice(j, 1); fs.forEach(f => { o.remove(f); f.material.dispose(); }); }; };
const kon = gesto => K.VOZ?.zorro?.(gesto);
// ---------- Kitsune travieso 3D (pedido de Mario 2026-12-19: «que no sea bolitas, que sea un personaje memorable 3D») ----------
// Es el mismo esqueleto y animaciones del personaje Kitsune de la Fiesta (caminar, correr, saltar, festejar, caras), pero pintado
// de zorro rojo de verdad: pelaje naranja, hocico/pecho/punta de la cola crema, calcetines y puntas de orejas cafés. Y lleva su
// sello de ladrón: un furoshiki verde con remolinos blancos (karakusa) al hombro, lleno de koban, con el nudo asomando.
// Zonas medidas en el espacio de la malla (kitsune.glb sin escalar): y hacia arriba (cuello ≈ 0), z hacia el frente, x a los lados.
const FUR = `
  vec3 fx_c = diffuseColor.rgb; float fx_l = dot(fx_c, vec3(.299, .587, .114)); float fx_s = max(fx_c.r, max(fx_c.g, fx_c.b)) - min(fx_c.r, min(fx_c.g, fx_c.b));
  float fx_fur = smoothstep(.2, .34, fx_l) * (1. - smoothstep(.10, .2, fx_s));
  vec3 P = vOP;
  float fx_cream = 0.;
  fx_cream = max(fx_cream, smoothstep(.18, .3, P.z) * (1. - smoothstep(.2, .3, P.y)) * smoothstep(-.04, .04, P.y)); // hocico y mitad baja de la cara
  fx_cream = max(fx_cream, smoothstep(.14, .26, P.z) * (1. - smoothstep(-.06, .02, P.y)) * smoothstep(-.78, -.66, P.y) * (1. - smoothstep(.14, .22, abs(P.x)))); // pecho y panza
  fx_cream = max(fx_cream, 1. - smoothstep(-.70, -.58, P.z)); // punta de la cola
  float fx_dark = max(1. - smoothstep(-.9, -.82, P.y), smoothstep(.88, .98, P.y) * smoothstep(.2, .3, abs(P.x))); // calcetines y puntas de orejas (cafés)
  vec3 fx_org = mix(vec3(.80, .26, .045), vec3(1., .52, .14), smoothstep(-.6, .9, P.y)); // naranja más encendido arriba
  vec3 fx_t = mix(fx_org, vec3(1., .93, .80), fx_cream * (1. - fx_dark)); fx_t = mix(fx_t, vec3(.20, .10, .06), fx_dark);
  diffuseColor.rgb = mix(fx_c, fx_t * (.55 + .5 * fx_l), fx_fur);`;
const foxPaint = (m) => m.traverse(o => { if (!o.isMesh || !o.material || o.userData.fxP) return; o.userData.fxP = 1; const mt = o.material = o.material.clone(); mt.roughness = .82; mt.metalness = 0; mt.roughnessMap = null; mt.metalnessMap = null; // pelaje mate, no de plástico
  const prev = mt.onBeforeCompile; mt.onBeforeCompile = (sh, r) => { if (prev) prev.call(mt, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <map_fragment>', '#include <map_fragment>\n' + FUR); };
  const key = mt.customProgramCacheKey ? mt.customProgramCacheKey.bind(mt) : () => ''; mt.customProgramCacheKey = () => key() + '|kitsune-rojo'; mt.needsUpdate = true; });
// tela del furoshiki: verde con remolinos karakusa blancos (dibujada una vez)
let FURO = null; const furoTex = () => { if (FURO) return FURO; const TH = T(), cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#1f7a3c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f4f1e2'; g.lineWidth = 7; g.lineCap = 'round';
  const sw = (cx, cy, r, d) => { g.beginPath(); for (let a = 0; a < 9.5; a += .12) { const rr = r * (1 - a / 11); g.lineTo(cx + Math.cos(a * d) * rr, cy + Math.sin(a * d) * rr); } g.stroke(); };
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const cx = 42 + x * 86 + (y % 2) * 43, cy = 42 + y * 86; sw(cx % 256, cy, 30, (x + y) % 2 ? 1 : -1); g.beginPath(); g.arc((cx + 36) % 256, cy + 30, 8, 0, 6.3); g.stroke(); }
  FURO = new TH.CanvasTexture(cv); FURO.wrapS = FURO.wrapT = TH.RepeatWrapping; FURO.repeat.set(2, 2); if (TH.sRGBEncoding) FURO.encoding = TH.sRGBEncoding; return FURO; };
// furoshiki colgado de la espalda (pegado al hueso Spine, en coordenadas de la malla)
const foxBundle = (m) => { const TH = T(); let sk = null; m.traverse(o => { if (!sk && o.isSkinnedMesh) sk = o; }); if (!sk) return null; const B = sk.skeleton.bones, bi = B.findIndex(b => b.name === 'Spine'); if (bi < 0) return null;
  const pin = new TH.Group(); pin.matrixAutoUpdate = true; const mm = sk.skeleton.boneInverses[bi].clone().multiply(sk.bindMatrix); mm.decompose(pin.position, pin.quaternion, pin.scale); B[bi].add(pin);
  const cloth = new TH.MeshStandardMaterial({ map: furoTex(), roughness: .85 }), knotM = new TH.MeshStandardMaterial({ map: furoTex(), roughness: .85, side: 2 });
  const g = new TH.Group(); g.position.set(0, -.04, -.31); g.rotation.x = .3; pin.add(g);
  const bag = new TH.Mesh(new TH.SphereGeometry(.34, 28, 20), cloth); bag.scale.set(1.15, .95, .85); g.add(bag);
  // arrugas: cuatro pliegues que suben al nudo
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + .4, f = new TH.Mesh(new TH.ConeGeometry(.12, .3, 10), cloth); f.position.set(Math.cos(a) * .2, .3, Math.sin(a) * .16); f.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); g.add(f); }
  // nudo y dos puntas de tela como orejitas
  const kn = new TH.Mesh(new TH.SphereGeometry(.11, 16, 12), cloth); kn.position.y = .42; kn.scale.set(1.3, .9, 1); g.add(kn);
  [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.SphereGeometry(.1, 16, 12), knotM); e.scale.set(.75, 1.7, .45); e.position.set(x * .15, .55, 0); e.rotation.z = -x * .85; g.add(e); });
  // koban que asoman por arriba
  const gold = new TH.MeshStandardMaterial({ color: 0xffcf3a, metalness: .8, roughness: .25, emissive: 0x5a3a00, emissiveIntensity: .35 });
  [[-.13, .35, .1, .5], [.05, .4, .14, -.3], [.16, .33, .06, .9]].forEach(([x, y, z, r]) => { const c = new TH.Mesh(new TH.CylinderGeometry(.08, .08, .025, 18), gold); c.scale.z = 1.45; c.position.set(x, y, z); c.rotation.set(1.2, r, .3); g.add(c); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
// arma el zorro (async: carga el modelo). h = alto. Si el modelo no llega, cae al zorro de piezas de antes.
const kitsune3d = MEC.kitsune3d = async (h = 1.3) => { let g = null; try { g = G._fzPjMon ? await G._fzPjMon('kitsune', h) : null; } catch (e) { console.warn('zorro 3D', e); }
  if (!g) { const k = kitsune(h / 1.3); k.userData.old = 1; return k; }
  const m = g.children[0] && g.children[0].children[0]; if (m) { foxPaint(m); try { g.userData.bundle = foxBundle(m); } catch (e) { console.warn('furoshiki', e); } }
  // Mismo modelo que Kitsune jugable, pero con locución y labios independientes.
  if (m) m.userData.vozFiesta = 'zorro';
  g.userData.fox3d = 1; return g; };
const jewelTile = () => emblem('mec-hoju', '#7a4a00', (g, emb) => { emb(() => { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(150, 70, 214, 96, 210, 154); g.bezierCurveTo(206, 206, 166, 226, 128, 226); g.bezierCurveTo(90, 226, 50, 206, 46, 154); g.bezierCurveTo(42, 96, 106, 70, 128, 30); g.closePath(); }, '#fff7c0', '#ffb21a', 16);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(100, 120, 16, 30, -.5, 0, 7); g.fill(); g.strokeStyle = '#c87a10'; g.lineWidth = 6; [0, 1, 2].forEach(k => { g.beginPath(); g.arc(128, 150 + k * 8, 40 - k * 12, Math.PI * .15, Math.PI * .85); g.stroke(); }); });
const potSign = (n) => emblem('fpot' + n, '#000', (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = 'rgba(70,14,6,.86)'; c.beginPath(); c.roundRect ? c.roundRect(8, 64, 240, 128, 40) : c.rect(8, 64, 240, 128); c.fill(); c.lineWidth = 8; c.strokeStyle = '#ffb21a'; c.stroke(); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(66, 128, 34, 0, 7); c.fill(); c.fillStyle = '#9a5a00'; c.font = `900 42px ${JFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('狐', 66, 130); c.fillStyle = '#fff'; c.font = `900 84px ${FONT}`; c.fillText(String(n), 172, 134); });
// santuario del zorro junto a la casilla de la joya: torii rojo pequeño, hokora, dos zorros de piedra y la joya flotando
// zorros de piedra del santuario: el mismo personaje, de piedra y quietos (sin mezclador: no gastan cuadros)
const stoneFox = (slot, stone, h = .62) => kitsune3d(h).then(f => { if (!f) return; f.traverse(o => { if (o.isMesh) { o.material = stone; o.onBeforeRender = () => { }; } }); if (f.userData.bundle) f.userData.bundle.visible = false; if (f.userData.pose) f.userData.pose('idle', 0); slot.add(f); }).catch(() => { });
// zorro de piedra sobre pedestal para los mapas (G.FZ_PARTS.fox de fiesta-boards.js era de esferas): el mismo personaje, de piedra
if (G.FZ_PARTS && G.FZ_PARTS.fox && localStorage.kFzMec !== '0') { const oldFox = G.FZ_PARTS.fox; G.FZ_PARTS.fox = (s = 1) => { const TH = T(), g = new TH.Group(), stone = MS(0xd6d0c2, { roughness: .9 });
  const ped = new TH.Mesh(new TH.BoxGeometry(.8 * s, .5 * s, .8 * s), MS(0x9a9a9a, { roughness: .9 })); ped.position.y = .25 * s; ped.castShadow = ped.receiveShadow = true; g.add(ped);
  const top = new TH.Mesh(new TH.BoxGeometry(.9 * s, .08 * s, .9 * s), MS(0xa8a49a, { roughness: .9 })); top.position.y = .54 * s; g.add(top);
  const slot = new TH.Group(); slot.position.y = .58 * s; g.add(slot); stoneFox(slot, stone, 1.35 * s);
  g.userData.oldFox = oldFox; return g; }; }
// Marquetería y remates de laca en una sola malla. No se añaden luces al tablero.
const vestirTorii = g => {
  const b=G.FZ_MERGE?.();
  if(!b)return;
  const oro=0xffca62, laca=0x43212b, madera=0x9b3121;
  for (const lado of [-1,1]){
    const x=.7*lado;
    b.add('cyl',x,.095,.9,.245,.19,.245,laca);
    for(const y of [.19,.24,1.365,1.535,1.676])
      b.add('cyl',x,y,.9,.219,.035,.219,oro);
    b.add('box',x,1.633,.9,.26,.105,.24,madera);
    b.add('box',x,1.691,.9,.30,.025,.265,oro);
    b.add('box',x,1.45,1.009,.072,.072,.024,oro,0,0,.785);
    for(let i=0;i<4;i++){
      const t=(i+.5)/4, h=1.855+.079*t*t;
      b.add('box',lado*(.645+.42*t),h,.9,.119,.114,.245,laca,0,0,lado*.34*t);
      b.add('box',lado*(.645+.42*t),h+.061,.9,.119,.024,.247,oro,0,0,lado*.34*t);
    }
    b.add('box',lado*.945,1.78,.9,.035,.14,.21,oro);
  }
  b.add('box',0,1.85,.9,1.31,.12,.246,laca);
  b.add('box',0,1.919,.9,1.31,.021,.247,oro);
  b.add('box',0,1.61,.9,1.23,.046,.09,madera);
  b.add('box',0,1.57,1.015,.26,.32,.025,oro);
  b.add('box',0,1.57,1.037,.215,.278,.021,laca);
  b.add('cyl',0,1.54,1.063,.142,.024,.142,oro,0,Math.PI/2);
  for(const l of [-1,1]) b.add('cone',l*.055,1.603,1.06,.086,.111,.031,oro,0,0,-l*.31);
  for(let n=-2;n<=2;n++)b.add('box',0,.004,.46+n*.306,1.25,.015,.301,0xb58055);
  g.add(b.mesh({roughness:.55}));
};
const den = () => { const TH = T(), g = new TH.Group(), red = MS(0xe0301e, { roughness: .4 }), blk = MS(0x22201e, { roughness: .6 }), wood = MS(0x7a5232, { roughness: .7 }), stone = MS(0xd8d2c4, { roughness: .9 });
  [-1, 1].forEach(x => { const c = new TH.Mesh(new TH.CylinderGeometry(.08, .1, 1.7, 10), red); c.position.set(x * .7, .85, .9); g.add(c); }); const b1 = new TH.Mesh(new TH.BoxGeometry(1.9, .13, .2), blk); b1.position.set(0, 1.78, .9); g.add(b1); const b2 = new TH.Mesh(new TH.BoxGeometry(1.6, .1, .14), red); b2.position.set(0, 1.45, .9); g.add(b2);
  const base = new TH.Mesh(new TH.BoxGeometry(1, .3, .8), stone); base.position.set(0, .15, -.2); g.add(base); const box = new TH.Mesh(new TH.BoxGeometry(.8, .7, .6), wood); box.position.set(0, .65, -.2); g.add(box);
  const rf = new TH.Mesh(new TH.ConeGeometry(.75, .45, 4), MS(0x3a3a40, { roughness: .6 })); rf.rotation.y = Math.PI / 4; rf.position.set(0, 1.22, -.2); rf.scale.z = .85; g.add(rf);
  const doorM = new TH.Mesh(new TH.PlaneGeometry(.5, .5), MS(0xd7261e, { emissive: 0x6a0a00, emissiveIntensity: .4 })); doorM.position.set(0, .65, .11); g.add(doorM);
  [-1, 1].forEach(x => { const f = new TH.Group(); f.position.set(x * .85, .25, -.1); f.rotation.y = -x * .3; stoneFox(f, stone); const ped = new TH.Mesh(new TH.BoxGeometry(.45, .25, .5), MS(0x9a958a)); ped.position.set(x * .85, .12, -.1); g.add(ped); g.add(f); const bib = new TH.Mesh(new TH.ConeGeometry(.15, .16, 14, 1, true), MS(0xd7261e, { side: 2 })); bib.rotation.x = Math.PI; bib.scale.setScalar(.8); bib.position.set(x * .85 + x * -.015, .56, -.02); g.add(bib); });
  vestirTorii(g);
  // Una gota continua como la joya de la casilla. El vientre recibe las fichas.
  const perfil=[[0,-.29],[.13,-.265],[.235,-.196],[.288,-.084],[.29,.02],[.257,.113],[.137,.24],[.05,.35],[0,.46]];
  const jw=new TH.Mesh(lathe(perfil.map(([x,y])=>({x,y})),24),
    MS(0xffd754,{metalness:.36,roughness:.23,emissive:0xff9015,emissiveIntensity:.68}));
  jw.position.set(0,2.5,.4);g.add(jw);g.userData.jw=jw;
  return shadow(g); };
// La madriguera conserva su casilla de la joya. Apoyar el torii en una terraza
// nivelada al lado, lejos de las orillas, sin tocar el trazado ni la partida guardada.
const pisoZorro = (S, x, z) => S.scn?.ground?.(x, z) ?? gH(S, x, z);
const terraza = (S, jt) => {
  const n = S.nodes[jt];
  let mejor;
  for (const distancia of [2.55, 3.3, 4.15]) for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    const x = n.x + distancia * Math.sin(a), z = n.z + distancia * Math.cos(a);
    if (!free(S, x, z, 2.33, 1.89)) continue;
    let alto = pisoZorro(S, x, z), bajo = alto;
    for (let j = 0; j < 8; j++) {
      const b = j * Math.PI / 4;
      const y = pisoZorro(S, x + 1.15 * Math.sin(b), z + 1.15 * Math.cos(b));
      alto = Math.max(alto, y);
      bajo = Math.min(bajo, y);
    }
    const arbol = S.occ?.some(o => Math.hypot(o.position.x - x, o.position.z - z) < 1.65);
    const coste = 4 * (alto - bajo) + Math.abs(alto - tileY(S, jt)) + distancia * .28 + (arbol ? 3 : 0);
    if (!mejor || coste < mejor.coste) mejor = { coste, x, z, alto, bajo };
  }
  if (!mejor) return null;
  const y = Math.max(mejor.alto + .23, tileY(S, jt) + .18);
  return { centro: V3(mejor.x, y, mejor.z), fondo: y - mejor.bajo + .12 };
};
// El borde mágico cabe en el círculo de una casilla. Buscar una contigua libre
// que ya tenga apoyo real sobre la ladera, el puente o el camino elevado.
const bocaZorro = (S, pos) => {
  const a = S.nodes[pos];
  let mejor;
  S.nodes.forEach((b, k) => {
    if (pos === k || b.cost || b.k === 'shrine' || b.k === 'mec' || b.k === 'jct' ||
        S.marks?.[k] || S.mec.gold?.includes(k) || S.pl.some(p => p.pos === k)) return;
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d > 6.5 || d < 2.3) return;
    const coste = Math.abs(d - 3.7) + 2 * Math.abs(tileY(S, pos) - tileY(S, k)) +
      (a.nx.includes(k) || b.nx.includes(pos) ? 0 : 6);
    if (!mejor || coste < mejor.coste) mejor = { coste, k };
  });
  if (!mejor) return null;
  const p = tilePos(S, mejor.k);
  p.y += .357; // El icono del modo pulido se dibuja a .345 sobre la base.
  return p;
};
// El único cobro es flowF en la casilla. Aquí vuelan esas mismas fichas.
// Las tres curvas van por delante del dintel, con un hueco sobre la cara.
const entregarBotin=async(st,casa,guardia,actor,cantidad,suave,activo)=>{
  const TH=T(),joya=casa.userData.jw,bolsa=actor.userData.bundle;
  if(!joya)return;
  const escala=joya.scale.clone(), tela=bolsa?.scale.clone();
  const simple=suave||st.ahorro, monedas=G.FZ_JUICE?.coin;
  const viaje=new TH.Group(), vuelos=[];
  const salida=V3(-.23,.63,.85),punto=V3(),fin=V3(),pulso=V3();
  const arco=st.cam?.aspect<.86 ? .86 : 1.03;
  let geo,metal,brillo,cinta;
  const curva=(p,u)=>{
    const a=Math.sin(Math.PI*u);
    p.lerpVectors(salida,fin,u);
    p.x-=arco*a;
    p.y+=.42*a;
    p.z+=.93*a;
    return p;
  };
  viaje.name='ofrenda-zorro';
  casa.add(viaje);
  try{
    if(!monedas?.mesh){
      geo=new TH.TorusGeometry(.24,.09,6,18);
      metal=MS(0xf8b421,{emissive:0xc27610,emissiveIntensity:.6});
    }
    if(!simple){
      cinta=new TH.IcosahedronGeometry(.037,0);
      brillo=new TH.MeshBasicMaterial({color:0xffed93});
    }
    for(let j=0;j<cantidad;j++){
      const m=geo?new TH.Mesh(geo,metal):monedas.mesh();
      m.visible=false;
      m.castShadow=false;
      viaje.add(m);
      const cola=[];
      if(!simple)for(let a=0;a<4;a++){
        const chispa=new TH.Mesh(cinta,brillo);
        chispa.visible=false;
        cola.push(chispa);viaje.add(chispa);
      }
      vuelos.push({m,cola,salio:false,llego:false});
    }
    const fraccion=u=>Math.min(1,Math.max(0,u));
    let sonrio=false;
    actor.userData.mood?.('focus',.55);
    await st.tween(suave?760:1440,k=>{
      if(!activo())return;
      const salidaPeso=ease(fraccion(k/.23)),alza=ease(fraccion((k-.18)/.25)),vuelta=ease(fraccion((k-.44)/.46));
      if(!suave){
        // El bulto se ladea con el torso. Los pies siguen apoyados y
        // el personaje endereza el cuerpo al soltar la carga.
        guardia.rotation.set(.22*salidaPeso-.34*alza+.12*vuelta,
          .48+.55*salidaPeso-1.03*vuelta,.09*(salidaPeso-vuelta),'YXZ');
        if(bolsa)bolsa.scale.copy(tela).multiplyScalar(1+.18*salidaPeso-.31*alza+.13*vuelta);
      }
      if(!vuelos[0].salio && bolsa){
        punto.set(0,.43,0);
        casa.worldToLocal(bolsa.localToWorld(punto));
        salida.copy(punto);
      }
      fin.copy(joya.position);
      let golpe=0;
      for(let j=0;j<vuelos.length;j++){
        const f=vuelos[j],u=(k-.14-j*.12)/.41;
        if(u<0)continue;
        f.salio=true;
        if(u>=1){
          if(!f.llego){
            f.llego=true;
            if(monedas?.mallet)monedas.mallet(698+j*92,0,.038,.29);
            else bell(698+j*92,0,.25,.027);
            if(!simple)st.burst(casa.localToWorld(pulso.copy(fin)).clone(),['#fff2ad','#ffc633','#fff'],5,{spd:1.25,life:320,size:.16});
          }
          golpe=Math.max(golpe,Math.sin(Math.PI*fraccion((u-1)*2.65)));
        }
        f.m.visible=u<1;
        if(f.m.visible){
          curva(f.m.position,u);
          const r=ease(fraccion(u*5))*ease(fraccion((1-u)*5));
          f.m.scale.setScalar(.48*r);
          f.m.rotation.set(-.09,suave?0:Math.sin(u*8)*.95,suave?0:.17*Math.sin(u*6));
        }
        f.cola.forEach((ch,a)=>{
          const v=u-(a+1)*.041;
          ch.visible=v>0 && v<.94;
          if(ch.visible){
            curva(ch.position,v);
            ch.scale.setScalar((1-a*.19)*Math.sin(Math.PI*v));
          }
        });
      }
      joya.scale.copy(escala).multiplyScalar(1+golpe*(suave ? .036 : .16));
      if(!sonrio&&k>.59){
        sonrio=true;
        actor.userData.saludo?.(true);
        if(!suave)actor.userData.act?.('wave',1.2);
      }
    },k=>k);
  } finally {
    joya.scale.copy(escala);
    if(bolsa)bolsa.scale.copy(tela);
    viaje.parent?.remove(viaje);
    // Las fichas de la Fiesta comparten geometría, material y textura.
    geo?.dispose();metal?.dispose();cinta?.dispose();brillo?.dispose();
  }
};

const FOX = MEC.fox0 = {
  setup(st, S) { const X = S.mecX, N = S.nodes, PUL = G.FZ_PUL; S.mec.zorro = S.mec.zorro == null ? POT0 : S.mec.zorro;
    const retile = (at, k, hex) => { N[at].k = k; const t = S.tiles && S.tiles[at]; if (!t) return; t.k = k; try { if (PUL && PUL.topGeo && t.top.material.vertexColors) t.top.geometry = PUL.topGeo(hex, 1); const icm = t.g.children.find(c => c !== t.top && c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry'); if (icm && PUL && PUL.icoTex) { icm.material.map = PUL.icoTex(k, hex); icm.material.needsUpdate = true; } } catch (e) { } };
    // pocas casillas de zorro: 2 por mapa (las demás se vuelven azules; si faltan, se ponen)
    const fx = N.map((n, k) => n.k === 'fox' ? k : -1).filter(k => k >= 0); fx.slice(FOX_N).forEach(at => retile(at, 'blue', 0x3d8bff));
    if (fx.length < FOX_N) spread(S, FOX_N - fx.length).forEach(at => retile(at, 'fox', 0xff7a1a));
    // una casilla de la joya del zorro, lejos de los zorros
    const cand = spread(S, 4); const jt = cand.find(k => besideTile(S, k, 2.4)) ?? cand[0]; if (jt == null) return; X.jt = jt; markTile(S, jt, 'tesoro', 0xffb21a, jewelTile());
    const base = terraza(S, jt);
    const p = base ? base.centro : besideTile(S, jt, 2.4, 2, 1.6);
    if (!p) return;
    const d = den();
    d.position.copy(p);
    if (base) {
      const TH = T(), alto = base.fondo / 1.05;
      const suelo = new TH.Mesh(new TH.CylinderGeometry(1.33, 1.4, alto, 12), MS(0x837978));
      suelo.position.set(0, -alto / 2, .12);
      suelo.receiveShadow = true;
      d.add(suelo);
    }
    const n = N[jt]; d.rotation.y = Math.atan2(n.x - p.x, n.z - p.z); d.scale.setScalar(1.05); st.s.add(d); X.den = d;
    const sign = new (T().Sprite)(new (T().SpriteMaterial)({ map: potSign(S.mec.zorro), transparent: true, depthWrite: false })); sign.scale.set(2.2, 2.2, 1); sign.position.set(p.x, p.y + 3.98, p.z); st.s.add(sign); X.fsign = sign;
    sign.renderOrder = 8; // Después del agua y sus reflejos, respetando la profundidad de la escena.
    const keeper = new (T().Group)(); keeper.position.set(0, .026, .81); d.add(keeper); X.keeper = keeper;
    K.VOZ?.preZorro?.();
    kitsune3d(1.15).then(f => { if (S.mecX !== X) return; keeper.add(f); X.kf = f; if(X.thiefOut)f.visible=false; }); // el guardián del santuario
    kitsune3d(1.3).then(f => { if (S.mecX !== X) return; f.visible = false; X.thief = f; }); // el que sale a robar (listo de antemano)
    st.upd.push((t, dt) => { const jw = d.userData.jw; jw.rotation.y = t * 1.2; jw.position.y = 2.5 + Math.sin(t * 2) * .12; jw.material.emissiveIntensity = .5 + Math.min(1.2, S.mec.zorro * .04) + Math.sin(t * 4) * .15; if (X.kf && !X.keeperBusy && X.kf.userData.tick) X.kf.userData.tick(t, dt, false); sign.position.y = p.y + 3.98 + Math.sin(t * 1.5) * .08; }); },
  refresh(S) { if (S.mecX.fsign) S.mecX.fsign.material.map = potSign(S.mec.zorro); },
  tour(S, P) { const X = S.mecX, f = S.nodes.findIndex(n => n.k === 'fox'); const L = [];
    if (f >= 0) L.push({ t: `¡Cuidado con las casillas del <b>zorro travieso</b>! Si caes ahí, aparece y te quita <b>${FOX_TAKE} fichas</b>… pero no se las queda: las guarda en su <b>bote</b>.`, at: P(f), d: 8, h: 5 });
    if (X.jt != null) L.push({ t: `Y aquí está la <b>joya del zorro</b>. Lo que el zorro junta se va acumulando: ¡quien caiga en esta casilla <b>se lleva todo el bote</b>! Ahora tiene <b>${S.mec.zorro}</b>.`, at: P(X.jt), d: 8, h: 5, act: 'cheer' });
    return L.length ? L : null; },
  // el zorro aparece entre fuegos azules, rodea al jugador, se lleva sus fichas y corre a su santuario
  async steal(i, A) { const S = A.S, st = S.st, X = S.mecX, p = S.pl[i], o = p.obj, TH = T(); const at = o.position.clone();
    // el zorro del santuario sale a robar: el guardián se esconde mientras tanto (es el mismo zorro)
    let fox = X.thief && !X.thiefOut ? X.thief : null, own = 0; if (!fox) { fox = await kitsune3d(1.3); own = 1; } X.thiefOut = 1; fox.visible = true; if (X.kf) X.kf.visible = false;
    if (X.keeper) X.keeper.visible = false;
    const escena=st.s;
    const activo=()=>!st.dead && st.s===escena && S.mecX===X;
    let cargado=false,lucesActivas=true;
    const mostrarBote=()=>{
      if(!X.fsign||!cargado||!activo())return;
      X.fsign.material.map=potSign(S.mec.zorro);
      cargado=false;
    };
    const retirar=()=>{
      mostrarBote();
      fox.rotation.x=0;
      if(lucesActivas)killF();
      const j=st.upd.indexOf(tk);
      if(j>=0)st.upd.splice(j,1);
      fox.parent?.remove(fox);
      fox.visible=false;
      fox.scale.setScalar(1);
      X.thiefOut=0;
      if(X.keeper)X.keeper.visible=true;
      if(X.kf)X.kf.visible=true;
      if(own && fox!==X.thief)fox.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});
    };
    const destino = bocaZorro(S, p.pos);
    // Si todas las salidas están ocupadas, echar una piedra de apoyo en
    // mitad del camino, incluso cuando éste cruza un puente sobre el agua.
    const dst = destino || tilePos(S, S.nodes[p.pos].nx[0]).lerp(tilePos(S, p.pos), .5);
    const suelo = destino ? 0 : pisoZorro(S, dst.x, dst.z);
    if (!destino) dst.y = Math.max(dst.y + .34, suelo + .12);
    const a0 = Math.atan2(dst.z - at.z, dst.x - at.x) - Math.PI * 2.2 - .28;
    fox.position.set(at.x + Math.cos(a0) * 2.4, at.y, at.z + Math.sin(a0) * 2.4); fox.rotation.set(0, 0, 0); fox.scale.setScalar(.01); st.s.add(fox); const killF = foxfire(st, fox, 6); let run = false; const tk = (t, dt) => fox.userData.tick && fox.userData.tick(t, dt, run); st.upd.push(tk);
    const mood = (n, s) => { try { fox.userData.mood && fox.userData.mood(n, s); } catch (e) { } };
    try {
    st.look(at.clone().setY(at.y + .6), 9.5, 5.5, 2); await A.sleep(250);
    if(!activo())return;
    // ¡puf! fuegos fatuos y aparece
    st.burst(fox.position.clone().setY(at.y + 1), ['#3a8cff', '#7ad8ff', '#ffffff'], 40, { spd: 3, size: .6, life: 900, g: -1 }); tone(300, 0, .5, 'sine', .06, 1200);
    await st.tween(420, (k) => fox.scale.setScalar(.01 + (1 - Math.pow(1 - k, 3)) * .99)); fox.rotation.y = Math.atan2(at.x - fox.position.x, at.z - fox.position.z); kon('entrada'); A.act(fox, 'wave', 1.4); mood('happy', 1.6); A.act(o, 'fall', 1.2);
    await card(A, '狐', '¡El zorro travieso!', p.f > 0 ? `Se lleva ${Math.min(FOX_TAKE, p.f)} ${p.f===1?'ficha':'fichas'} de ${p.name} a su bote` : `${p.name} no tiene fichas… ¡el zorro se ríe y se va!`, '#ff7a1a', 1500, 'zorro');
    if(!activo())return;
    // corre en círculo alrededor del jugador
    G.FZ_ALBUM?.zorro?.(S,i);
    run = true; const r = 1.5; await st.tween(1100, (k) => { const a = a0 + k * Math.PI * 2.2, radio = lerp(2.4, r, ease(Math.min(1, k * 3))); const nx = at.x + Math.cos(a) * radio, nz = at.z + Math.sin(a) * radio; fox.rotation.y = Math.atan2(nx - fox.position.x, nz - fox.position.z); fox.position.set(nx, at.y, nz); }, (t) => t);
    if(!activo())return;
    const got = p.f > 0 ? await A.flowF(i, null, FOX_TAKE, { dst: fox, cam: false }) : 0; S.mec.zorro += got; cargado=got>0; run = false;
    if (fox.userData.head) fox.userData.head.rotation.x = -.3; kon(got ? 'botin' : 'vacio'); mood(got ? 'win' : 'happy', 1.8); A.act(fox, got && fox.userData.has && fox.userData.has('spin') ? 'spin' : 'jump', 1.1); await A.sleep(fox.userData.fox3d ? 900 : 350);
    // Regresa por una madriguera junto al camino. El santuario puede quedar
    // en el otro extremo del tablero, nunca se recorre esa distancia por el aire.
    run = true;
    if(!activo())return;
    const inicio = fox.position.clone();
    const rumbo = dst.clone().sub(inicio).setY(0).normalize();
    const lado = V3(rumbo.z, 0, -rumbo.x);
    const suave = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.kFzCam === '0';
    const cueva = new TH.Group();
    cueva.position.copy(dst);
    st.s.add(cueva);
    const disco = new TH.CircleGeometry(.87, 40), piedra = new TH.IcosahedronGeometry(1, 0);
    // Una textura para la espiral y los reflejos, sin luces dinámicas.
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 256;
    const ctx = lienzo.getContext('2d');
    ctx.translate(128, 128);
    const sombra = ctx.createRadialGradient(0, 0, 12, 0, 0, 128);
    sombra.addColorStop(0, '#110c25');
    sombra.addColorStop(.62, '#242055');
    sombra.addColorStop(.9, '#176c89');
    sombra.addColorStop(1, '#a7ffff');
    ctx.fillStyle = sombra;
    ctx.fillRect(-128, -128, 256, 256);
    for (let j = 0; j < 5; j++) {
      ctx.rotate(Math.PI * .4);
      ctx.fillStyle = j % 2 ? '#90f4ed' : '#4598c8';
      ctx.beginPath();
      ctx.moveTo(114, 0);
      ctx.bezierCurveTo(116, 52, 36, 87, 8, 55);
      ctx.bezierCurveTo(41, 78, 98, 45, 114, 0);
      ctx.fill();
      ctx.fillStyle = '#ffe594';
      ctx.fillRect(87, -35, 6, 6);
    }
    const fondo = new TH.MeshBasicMaterial({ map: new TH.CanvasTexture(lienzo) });
    const tierra = MS(0xad7246), musgo = MS(0x83bf48);
    const luz = new TH.MeshBasicMaterial({ color: 0x80efff });
    let apoyo;
    if (!destino) {
      const alto = (dst.y - suelo + .15) / .841;
      apoyo = new TH.Mesh(new TH.CylinderGeometry(.89, .96, alto, 18), tierra);
      apoyo.position.y = -alto / 2 - .01;
      cueva.add(apoyo);
    }
    const hueco = new TH.Mesh(disco, fondo);
    hueco.rotation.x = -Math.PI / 2;
    cueva.add(hueco);
    const borde = new TH.Mesh(new TH.RingGeometry(.81, .86, 40), luz);
    borde.rotation.x = -Math.PI / 2;
    borde.position.y = .012;
    cueva.add(borde);
    for (let j = 0; j < 14; j++) {
      const a = j * Math.PI / 7;
      const bloque = new TH.Mesh(piedra, j % 3 ? tierra : musgo);
      bloque.position.set(.95 * Math.sin(a), 0, .95 * Math.cos(a));
      bloque.rotation.y = a;
      bloque.scale.set(.31, .09 + .06 * (j % 2), .16);
      cueva.add(bloque);
    }
    const mirada = st.camAt.clone(), cam = st.camP.clone(), centro = inicio.clone();
    const perfil = cam.clone().sub(inicio).dot(lado) < 0 ? -1 : 1;
    const ojo = inicio.clone().lerp(dst, .55).addScaledVector(lado, perfil * (st.portrait ? 6.4 : 4.5));
    ojo.y = Math.max(dst.y + 3.45, pisoZorro(S, ojo.x, ojo.z) + 1.8);
    const giro = Math.atan2(rumbo.x, rumbo.z);
    const inicial = fox.rotation.y, gira = Math.atan2(Math.sin(giro - inicial), Math.cos(giro - inicial));
    cueva.scale.setScalar(.001);
    A.act(fox, 'run', 1.35);
    tone(320, 0, .28, 'sine', .05, 640);
    try {
      await st.tween(suave ? 850 : 1560, k => {
        const avance = Math.min(1, k / .88);
        if (!suave) hueco.rotation.z = -k * 2.6;
        const baja = ease(Math.max(0, (k - .68) / .32));
        const curva = .28 * Math.sin(Math.PI * avance) ** 2;
        cueva.scale.setScalar(.001 + .84 * ease(Math.min(1, k / .32)));
        fox.position.lerpVectors(inicio, dst, avance).addScaledVector(lado, curva);
        fox.rotation.y = inicial + gira * ease(Math.min(1, k * 5)) + Math.atan(.36 * Math.sin(2 * Math.PI * avance));
        fox.position.y += (suave ? 0 : .34 * Math.sin(Math.max(0, avance - .6) * Math.PI / .4)) - 1.75 * baja;
        fox.rotation.x = suave ? 0 : baja * .65;
        if (!suave) {
          const t = ease(Math.min(1, k / .62));
          centro.lerpVectors(inicio, dst, .44 + .55 * avance).y += .59 - .32 * baja;
          st.camAt.lerpVectors(mirada, centro, t);
          st.camP.lerpVectors(cam, ojo, t);
          st.camT.copy(st.camP);
        }
      }, t => t);
      fox.visible = false;
      st.burst(cueva.position.clone(), ['#80efff', '#ffd670', '#a5db65'], suave ? 5 : 18, { spd: 2, life: 440 });
      tone(530, 0, .24, 'triangle', .06, 145);
      await st.tween(310, k => cueva.scale.setScalar(.841 - .84 * k));
      // El círculo se cierra en el sendero. Reutilizar la misma malla al pie del
      // torii y mostrar primero la boca vacía, luego las orejas y por último las patas.
      if (activo() && X.den && X.keeper) {
        const casa = X.den, guardia = X.keeper, y0 = guardia.position.y;
        const puerta = guardia.getWorldPosition(V3(0, 0, 0));
        puerta.y += .025;
        cueva.position.copy(puerta);
        if (apoyo) apoyo.visible = false;
        // Se mantiene el eje del torii aun en las terrazas que miran al norte.
        const vertical=st.cam?.aspect<.86 || st.portrait;
        const ancho=1.31/((st.cam?.aspect||1)*Math.tan((st.cam?.fov||45)*Math.PI/360));
        const fondo=Math.max(vertical?4.5:4.95,ancho+.86);
        const ver=casa.localToWorld(V3(0,1.31,.79));
        const ojoFin=casa.localToWorld(V3(-.58,2.16,fondo));
        const desde = st.camP.clone(), foco = st.camAt.clone();
        const radio = Math.min(11, 2 + foco.distanceTo(ver) * .32);
        // La cámara acaba frente a la puerta, incluso si el santuario da la espalda
        // al sur del tablero. Evitar pasar a través de la colina durante el cambio.
        const acercar = k => {
          st.camAt.lerpVectors(foco, ver, k);
          st.camP.lerpVectors(desde, ojoFin, k);
          st.camP.y += Math.sin(Math.PI * k) * radio;
          st.camT.copy(st.camP);
        };
        if (X.fsign) X.fsign.visible = false;
        if (suave) acercar(1);
        else await st.tween(870, acercar);
        if(!activo())return;
        tone(390, 0, .25, 'sine', .038, 780);
        const emerger = k => {
          const abre = ease(Math.min(1, k / .26)), cierra = ease(Math.max(0, (k - .74) / .26));
          const sube = ease(Math.max(0, Math.min(1, (k - .19) / .47)));
          cueva.scale.setScalar(.001 + .51 * abre * (1 - cierra));
          if (!suave) hueco.rotation.z = 2.6 * (k - 1);
          guardia.visible = sube > 0;
          guardia.position.y=y0-1.34*(1-sube)+(suave?0:.11*Math.sin(Math.PI*sube));
          guardia.rotation.y=suave?0:.48*sube;
          if(!suave)guardia.rotation.x=.14*Math.sin(Math.PI*sube);
        };
        // Si el modelo del guardián aún no está listo, usar el propio ladrón
        // tras el cierre del portal. No aparece otro zorro al terminar la carga.
        const sustituto=!X.kf;
        if(sustituto){
          guardia.add(fox);
          fox.position.set(0,0,0);fox.rotation.set(0,0,0);
          fox.scale.setScalar(.885);run=false;killF();lucesActivas=false;
        }
        const actor=sustituto?fox:X.kf;
        const origen=guardia.position.clone(), rotacion=guardia.quaternion.clone();
        try {
          await st.tween(suave ? 580 : 880,k=>{
            emerger(k);
            actor.visible=guardia.visible;
            if(sustituto && X.kf)X.kf.visible=false;
          },t=>t);
          if(!activo())return;
          cueva.visible=false;
          if(got){
            await entregarBotin(st,casa,guardia,actor,got,suave,activo);
          }else{
            actor.userData.saludo?.(false);
            A.act(actor,'wave',.85);
            await st.tween(320,k=>{guardia.rotation.y=(suave?0:.48)*(1-k);});
          }
          if(!activo())return;
          const plano=casa.localToWorld(V3(0,1.91,.55));
          const lejos=casa.localToWorld(V3(.03,3.53,Math.max(fondo,vertical?5.7:7.19)));
          const revelar=k=>{
            st.camAt.lerpVectors(ver,plano,k);
            st.camP.lerpVectors(ojoFin,lejos,k);
            st.camT.copy(st.camP);
            if(X.fsign){
              X.fsign.visible=k>.14;
              X.fsign.scale.setScalar(2.2*ease(Math.max(0,(k-.14)/.86)));
            }
          };
          mostrarBote();
          if(suave)revelar(1);
          else await st.tween(520,revelar);
        } finally {
          guardia.visible=true;
          guardia.position.copy(origen);guardia.quaternion.copy(rotacion);
        }
      }
    } finally {
      if (X.fsign) {
        X.fsign.visible=true;X.fsign.scale.setScalar(2.2);
      }
      cueva.parent?.remove(cueva);
      apoyo?.geometry.dispose();
      fondo.map.dispose();
      for (const recurso of [disco, piedra, borde.geometry, tierra, musgo, fondo, luz]) recurso.dispose();
    }
    } finally { retirar(); }
    if(!activo())return;
    if (X.den) {
      const total=S.mec.zorro;
      await A.banner('<b>Bote del zorro · '+total+(total===1?' ficha':' fichas')+'</b><small>Caer en la joya te da todo el bote</small>',1300);
    }
    if(activo())A.focus(i); },
  // la joya: el zorro guardián le entrega el bote al jugador
  async jewel(i, A) { const S = A.S, st = S.st, X = S.mecX, p = S.pl[i]; if (!X.den) { A.addF(i, 3); return; } const pot = S.mec.zorro; X.keeperBusy = 1;
    st.look(X.den.position.clone().setY(X.den.position.y + 1.4), 9, 5, 1.5); await A.sleep(300); kon('premio'); const kf = X.kf || X.keeper; A.act(kf, 'jump', 1); try { kf.userData.mood && kf.userData.mood('happy', 3); } catch (e) { }
    st.burst(X.den.userData.jw.getWorldPosition(V3(0, 0, 0)), ['#ffe27a', '#ffffff', '#ffb21a'], 50, { spd: 5, size: .6 }); bell(1047, 0, .5, .07); bell(1319, .1, .5, .06); bell(1568, .2, .7, .06);
    await card(A, '宝珠', '¡La joya del zorro!', pot > 0 ? `${p.name} se lleva todo el bote: ${pot} fichas` : 'El bote está vacío… ¡pero el zorro te regala 2!', '#ffb21a', 1700, 'premio');
    const keep = kf; let t0 = 0; if (keep.userData.has && keep.userData.has('dance')) A.act(keep, 'dance', 3); const dance = (t, dt) => { t0 += dt; if (keep.userData.fox3d) return; keep.rotation.y = Math.sin(t0 * 6) * .6; keep.userData.tick && keep.userData.tick(t, dt, true); }; st.upd.push(dance);
    await A.flowF(null, i, Math.max(2, pot), { src: X.den.userData.jw }); const j = st.upd.indexOf(dance); if (j >= 0) st.upd.splice(j, 1); keep.rotation.y = 0; X.keeperBusy = 0;
    S.mec.zorro = 0; if (X.fsign) X.fsign.material.map = potSign(0); A.act(p.obj, 'cheer', 2); A.focus(i); }
};
MEC.fox = (i, A) => FOX.steal(i, A);
MEC.foxTour = (S, P) => off() ? null : FOX.tour(S, P);
MEC.kitsune = kitsune;

// Un recuerdo compartido por partida. Las tres primeras llegadas a azul
// encienden una estampa que presenta una palabra del lugar, sin alterar premios.
const recuerdos = {
  sensoji: ['Chōchin', 'Farol de papel', '#ff6957', '<path fill="#ffe3ad" d="M37 8h26v10H37zM37 80h26v10H37z"/><rect x="22" y="17" width="56" height="64" rx="24" fill="#ff483e"/><path d="M25 34h50M22 47h56M24 61h52" stroke="#842237"/><ellipse cx="50" cy="49" rx="14" ry="25" fill="#fff6db"/><path d="M53 29 40 52h9l-3 16 14-24h-9Z" fill="#fd5240"/>'],
  chureito: ['Sakura', 'Flor de cerezo', '#fa9acb', Array.from({length:5}, (_,i) => `<path transform="rotate(${72*i} 50 50)" fill="#ffa8c8" stroke="#fff0e5" d="M50 53Q21 27 43 11L50 19 57 11Q79 27 50 53Z"/>`).join('') + '<circle cx="50" cy="50" r="10" fill="#ffbb3e"/>'],
  katsuoji: ['Daruma', 'Muñeco de los deseos', '#ff6742', '<path d="M13 65Q14 12 50 12T87 65Q87 89 50 89T13 65Z" fill="#f54734"/><rect x="22" y="23" width="56" height="38" rx="18" fill="#fff2d0"/><path d="m29 32 14 4m28-4-14 4M44 53q6 5 12 0" fill="none"/><circle cx="37" cy="44" r="4"/><circle cx="63" cy="44" r="4"/><path stroke="#ffcf48" d="m35 69 2 7m13-7v10m15-10-2 7"/>'],
  kinkakuji: ['Koi', 'Carpa', '#ffd055', '<path d="M67 53Q76 32 90 32L85 53 91 72Q75 69 67 53" fill="#ffc052"/><path d="M9 53Q27 9 70 50Q45 92 9 53Z" fill="#fff6e1"/><path d="M37 34Q52 32 59 42L45 59 35 46Z" fill="#ff6138" stroke="none"/><circle cx="25" cy="49" r="4"/><path d="M47 56 58 72Q36 72 37 60" fill="#ffb43a"/>'],
  ginkakuji: ['Tsuki', 'Luna', '#93d8ed', '<path d="M63 14A37 37 0 1 0 85 63 31 31 0 0 1 63 14Z" fill="#fff2a7"/><path d="m69 17 4 13 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#fff"/><path d="M26 69h41M20 77h24" stroke="#ade6ff"/>'],
  nara: ['Shika', 'Ciervo', '#ffbf72', '<path d="M37 36Q22 24 29 10M28 25 16 19M63 36Q78 24 71 10M72 25 84 19" stroke="#fff1b2" stroke-width="6" fill="none"/><path d="M32 38Q6 22 9 41Q11 53 27 53H73Q89 53 91 41Q94 22 68 38" fill="#ffe4ae"/><ellipse cx="50" cy="57" rx="28" ry="31" fill="#ee9858"/><ellipse cx="50" cy="71" rx="17" ry="13" fill="#fff2d7" stroke="none"/><circle cx="37" cy="55" r="4"/><circle cx="63" cy="55" r="4"/><path d="M45 67h10q-5 9-10 0Z"/>'],
  yasaka: ['Shishi', 'León guardián', '#70e0a8', '<path d="M20 38Q-1 11 32 23Q50-2 68 23Q101 11 80 38Q102 60 78 69Q78 94 50 82Q22 94 22 69Q-2 60 20 38Z" fill="#36bb89"/><rect x="23" y="29" width="54" height="45" rx="16" fill="#ff6553"/><path d="m29 34 13 5m29-5-13 5"/><circle cx="37" cy="46" r="3"/><circle cx="63" cy="46" r="3"/><path d="M30 55h40q-20 24-40 0Z" fill="#fff1ba"/>'],
  shibuya: ['Densha', 'Tren eléctrico', '#92dfff', '<path d="M29 69 18 91M71 69 82 91M29 82h42" stroke="#face64" stroke-width="6"/><rect x="18" y="13" width="64" height="63" rx="13" fill="#fffcdf"/><path d="M20 51h60v9H20Z" fill="#78c72e" stroke="none"/><rect x="25" y="23" width="50" height="24" rx="6" fill="#4675a8"/><path d="M50 24v22"/><circle cx="31" cy="67" r="4" fill="#ffd63b"/><circle cx="69" cy="67" r="4" fill="#ffd63b"/>'],
  kasuga: ['Hotaru', 'Luciérnaga', '#c0fb74', '<ellipse cx="50" cy="66" rx="16" ry="21" fill="#e8ff70"/><path d="M50 45Q22 10 14 44T50 45Q78 10 86 44T50 45Z" fill="#baf6ff"/><path d="M43 30 32 13M57 30 68 13"/><circle cx="50" cy="35" r="15"/><path stroke="#fff" d="M44 33v3m12-3v3"/>'],
  zojoji: ['Kazaguruma', 'Molinillo', '#ff9a97', '<path d="M50 46v46" stroke="#ffdba1" stroke-width="6"/>' + ['#fc6661','#5fd6e6','#ffd45a','#81df8f'].map((c,i)=>`<path transform="rotate(${90*i} 50 46)" d="M50 46Q24 35 43 7L60 27Z" fill="${c}"/>`).join('') + '<circle cx="50" cy="46" r="7" fill="#fff2be"/>']
};
const pista = '<path d="M32 48V33a18 18 0 0 1 36 0v15" fill="none" stroke-width="10"/><rect x="20" y="40" width="60" height="43" rx="12" fill="#ffcb4a"/><circle cx="50" cy="58" r="6"/><path d="M50 62v8" stroke-width="6"/>';
const descubrir = async (A, n, carpa) => {
  const S = A.S, m = S.mec, zona = recuerdos[G.FZ_BOARDS[S.bi]?.id];
  if (S.test || !zona || !m || n.k !== 'blue' || (!carpa && (m.azules >= 3 || G.FZ_PASAJES?.carpas?.(S)))) return;
  const ov = document.getElementById('fzov');
  if (!ov) return;
  if (!carpa) m.azules = (m.azules || 0) + 1;
  const [palabra, significado, color, dibujo] = zona;
  const premio = m.azules === 3, d = document.createElement('div');
  d.className = 'fz-recuerdo' + (premio ? ' abierto' : '');
  d.style.setProperty('--sello',color);
  d.setAttribute('role','status');
  d.innerHTML = `<svg aria-hidden="true" viewBox="0 0 100 100" stroke="#3a1e3c" fill="#3a1e3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${premio ? dibujo : pista}</svg><div><small>${premio ? 'Secreto descubierto' : 'Secreto de las azules'}</small>${premio ? `<strong>${palabra}</strong><span>${significado}</span>` : `<strong>${m.azules} de 3</strong>`}</div>`;
  ov.appendChild(d);
  try {
    if(carpa){
      d.querySelector('small').textContent='Carpas de todos · '+m.azules+' de 3';
      d.querySelector('strong').textContent=premio?'¡Lago ×2!':'¡Una carpa dorada!';
      if(premio){
        const l=m.lago;
        d.querySelector('span').textContent=l.hasta===l.desde?'En la próxima ronda':'Rondas '+l.desde+' a '+l.hasta;
      }else d.querySelector('svg').innerHTML=dibujo;
    }
    const suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!suave) {
      d.animate([{opacity:0,transform:'translateY(18px) scale(.88)'},{opacity:1,transform:'translateY(-3px) scale(1.04)',offset:.72},{transform:'none'}],{duration:320,easing:'ease-out'});
      if (premio) d.querySelector('svg').animate([{transform:'rotate(-12deg)'},{transform:'rotate(8deg) scale(1.12)'},{transform:'none'}],{duration:750,easing:'ease-in-out'});
    }
    bell([523,659,784][m.azules-1],0,.42,.038);
    if (premio) { bell(988,.15,.48,.033); bell(1047,.3,.7,.032); }
    await A.sleep(carpa ? (premio ? 2100 : 1300) : (premio ? 2450 : 950));
    if (!suave && d.isConnected) {
      d.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});
      await A.sleep(160);
    }
  } finally { d.remove(); }
};

// Anotar el hallazgo antes de animar. El mismo paso no puede entregar dos
// carpas si acaba en azul o si el jugador regresa por otra ruta.
MEC.carpa = async (i,A,at) => {
  const S=A.S, cantidad=G.FZ_PASAJES?.encontrar?.(S,i,at);
  if(!cantidad)return;
  const efecto=async()=>{
    try{await G.FZ_LAGO?.carpa?.(A,i,at,cantidad);}catch(e){console.warn('Salto de la carpa',e);}
  };
  await Promise.all([descubrir(A,S.nodes[at],true).catch(e=>console.warn('Carpa dorada',e)),efecto()]);
};

// ---------- ganchos que llama fiesta.js ----------
MEC.setup = (st, S) => {
  S.mec = S.mec || {}; S.mecX = {};
  if (off()) return;
  try { FOX.setup(st, S); } catch (e) { console.warn('zorro', e); }
  try { D(S)?.setup?.(st, S); } catch (e) { console.warn('mecánica', e); }
  try { G.FZ_DESPERTAR?.setup(st, S); } catch (e) { console.warn('despertar', e); }
};
MEC.refresh = (S) => {
  if (off() || !S.mecX) return;
  FOX.refresh(S);
  try { D(S)?.refresh?.(S); } catch (e) { console.warn('mecánica', e); }
  try { G.FZ_PASAJES?.restaurar(S); } catch (e) { console.warn('Pasaje', e); }
  try { G.FZ_DESPERTAR?.refresh(S); } catch (e) { console.warn('despertar', e); }
};
MEC.round = async (A) => {
  const S = A.S;
  if (off() || S.test) return;
  try { await D(S)?.round?.(A); } catch (e) { console.warn('mecánica', e); }
  if (!S.st.dead) {
    try { await G.FZ_DESPERTAR?.round(A); } catch (e) { console.warn('despertar', e); }
  }
};
MEC.land = async (i, A) => { const S = A.S, d = D(S); if (off()) return; const n = S.nodes[S.pl[i].pos]; if (n.k === 'blue') {
    const descubierto = S.mec?.azules >= 3;
    try { await descubrir(A, n); } catch (e) { console.warn('recuerdo', e); }
    if (G._fz && G._fz() !== S) return;
    if (descubierto && !S.mec?.lago?.girado && S.mec?.lago?.desde!==S.round+1) {
      try { await G.FZ_DESPERTAR?.encuentro?.(A,i); } catch (e) { console.warn('visita',e); }
      if (S.st.dead || G._fz && G._fz() !== S) return;
    }
  }
  if (n.mec === 'tesoro') { try { await FOX.jewel(i, A); } catch (e) { console.warn('joya', e); } return; } if (!d || !d.land) return; if (!d.landAny && n.k !== 'mec') return; try { await d.land(i, A, n); } catch (e) { console.warn('mecánica', e); } };
MEC.passes = (S, at) => { const d = D(S); return !!(d && !off() && d.pass && S.nodes[at] && S.nodes[at].k === 'mec' && S.nodes[at].mec !== 'tesoro'); };
MEC.pass = async (i, A, at) => { const d = D(A.S); try { await d.pass(i, A, at); } catch (e) { console.warn('mecánica', e); } };
MEC.tour = (S, P) => { const d = D(S); if (!d || off() || !d.tour) return null; try { return d.tour(S, P); } catch (e) { console.warn('mecánica', e); return null; } };
// peaje de los atajos: quién lo cobra (para la pregunta) y la escena de cobro propia del mapa (si la tiene)
MEC.tollWho = (S) => { const d = D(S); return d && !off() && d.tollWho || 'el zorro del peaje'; };
MEC.toll = async (i, A, at, cost) => { const d = D(A.S); if (!d || off() || !d.toll) return false; try { return await d.toll(i, A, at, cost); } catch (e) { console.warn('peaje', e); return false; } };
MEC.snap = (S) => S.mec ? JSON.parse(JSON.stringify(S.mec)) : null;
// nombre corto de la casilla propia (letrero del mapa y de los cruces)
MEC.name = (S, at) => { const d = D(S), n = S.nodes[at]; if (n && n.mec === 'tesoro') return 'Joya del zorro'; return d && d.names && n && n.mec ? d.names[n.mec] || 'Especial' : 'Especial'; };

// =====================================================================
// 1 · SENSŌ-JI: JINRIKISHA DE ASAKUSA
// Dos paradas de rickshaw. Si caes en una, el jinrikisha te sube y el conductor corre a toda velocidad 6 casillas
// por la calle (si pasa por el templo, se detiene para que pidas tu sello).
// =====================================================================
const RIDE = 6;
const wheel = (r = .78) => { const TH = T(), g = new TH.Group(), blk = MS(0x1a1414, { roughness: .4, metalness: .2 }), red = MS(0xc8201a, { roughness: .35 });
  const rim = new TH.Mesh(new TH.TorusGeometry(r, .06, 8, 40), blk); g.add(rim); const tire = new TH.Mesh(new TH.TorusGeometry(r + .03, .035, 6, 40), MS(0x2a2a2a, { roughness: .9 })); g.add(tire);
  const hub = new TH.Mesh(new TH.CylinderGeometry(.11, .11, .14, 14), red); hub.rotation.x = Math.PI / 2; g.add(hub);
  for (let k = 0; k < 16; k++) { const s = new TH.Mesh(new TH.CylinderGeometry(.016, .016, r * 2, 5), red); s.rotation.z = k / 16 * Math.PI; g.add(s); }
  g.rotation.y = Math.PI / 2; return g; };
const puller = () => { const TH = T(), g = new TH.Group(), skin = MS(0xf0c49a, { roughness: .7 }), navy = MS(0x1d2a55, { roughness: .8 }), black = MS(0x18181c, { roughness: .8 }), white = MS(0xf6f2ea, { roughness: .8 });
  const hip = new TH.Group(); hip.position.y = .95; g.add(hip);
  const torso = new TH.Mesh(new TH.CylinderGeometry(.27, .24, .62, 14), navy); torso.position.y = .32; hip.add(torso);
  const obi = new TH.Mesh(new TH.CylinderGeometry(.255, .255, .1, 14), MS(0xd7a12a, { roughness: .5 })); obi.position.y = .06; hip.add(obi);
  // kanji 力 (fuerza) en la espalda del happi
  const back = new TH.Mesh(new TH.PlaneGeometry(.32, .32), new TH.MeshBasicMaterial({ map: emblem('happi', '#0b1230', (c) => { c.fillStyle = '#fff'; c.font = `900 190px ${JFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('力', 128, 138); }), transparent: true })); back.position.set(0, .36, -.25); back.rotation.y = Math.PI; hip.add(back);
  const head = new TH.Group(); head.position.y = .82; hip.add(head);
  head.add(new TH.Mesh(new TH.SphereGeometry(.21, 18, 14), skin)); const hair = new TH.Mesh(new TH.SphereGeometry(.215, 18, 14, 0, Math.PI * 2, 0, Math.PI * .5), black); hair.position.y = .02; head.add(hair);
  const band = new TH.Mesh(new TH.TorusGeometry(.212, .035, 8, 24), white); band.rotation.x = Math.PI / 2; band.position.y = .06; head.add(band);
  // sombrero de paja de conductor (kasa)
  const kasa = new TH.Mesh(new TH.ConeGeometry(.42, .2, 24), MS(0xd9b46a, { roughness: .9 })); kasa.position.y = .25; head.add(kasa);
  [-1, 1].forEach(x => { const e = new TH.Mesh(new TH.SphereGeometry(.028, 8, 6), black); e.position.set(x * .075, .0, .19); head.add(e); });
  const smile = new TH.Mesh(new TH.TorusGeometry(.05, .012, 5, 12, Math.PI), MS(0x7a2a1a)); smile.rotation.z = Math.PI; smile.position.set(0, -.07, .195); head.add(smile);
  const arm = (x) => { const a = new TH.Group(); a.position.set(x * .3, .55, 0); hip.add(a); const u = new TH.Mesh(new TH.CylinderGeometry(.075, .065, .5, 8), navy); u.position.y = -.22; a.add(u); const h = new TH.Mesh(new TH.SphereGeometry(.075, 8, 6), skin); h.position.y = -.5; a.add(h); a.rotation.x = -1.05; return a; };
  const leg = (x) => { const l = new TH.Group(); l.position.set(x * .13, .95, 0); g.add(l); const th = new TH.Mesh(new TH.CylinderGeometry(.1, .085, .5, 8), black); th.position.y = -.25; l.add(th); const sh = new TH.Mesh(new TH.CylinderGeometry(.075, .065, .42, 8), skin); sh.position.y = -.66; l.add(sh); const ft = new TH.Mesh(new TH.BoxGeometry(.13, .08, .26), MS(0x222226)); ft.position.set(0, -.9, .05); l.add(ft); return l; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)]; g.userData = { hip, A, L, head };
  g.userData.run = (t, k) => { L[0].rotation.x = Math.sin(t) * .9 * k; L[1].rotation.x = -Math.sin(t) * .9 * k; hip.position.y = .95 + Math.abs(Math.sin(t)) * .06 * k; hip.rotation.x = .25 * k; };
  return shadow(g); };
const rickshaw = () => { const TH = T(), g = new TH.Group(), lac = MS(0x16121a, { roughness: .25, metalness: .15 }), red = MS(0xc8201a, { roughness: .4 }), gold = MS(0xd8a838, { metalness: .5, roughness: .3 });
  const W = [wheel(), wheel()]; W[0].position.set(-.72, .8, 0); W[1].position.set(.72, .8, 0); W.forEach(w => g.add(w));
  const axle = new TH.Mesh(new TH.CylinderGeometry(.04, .04, 1.5, 8), lac); axle.rotation.z = Math.PI / 2; axle.position.y = .8; g.add(axle);
  // caja del asiento lacada en negro con cojín rojo
  const box = new TH.Mesh(new TH.BoxGeometry(1.1, .5, .8), lac); box.position.set(0, 1.05, .05); g.add(box);
  const cush = new TH.Mesh(new TH.BoxGeometry(1, .14, .7), red); cush.position.set(0, 1.36, .05); g.add(cush);
  const backR = new TH.Mesh(new TH.BoxGeometry(1.1, .8, .12), lac); backR.position.set(0, 1.62, -.36); backR.rotation.x = -.18; g.add(backR);
  const backC = new TH.Mesh(new TH.BoxGeometry(.96, .66, .06), red); backC.position.set(0, 1.62, -.29); backC.rotation.x = -.18; g.add(backC);
  // capota plegada (como en Asakusa)
  const hood = new TH.Mesh(new TH.CylinderGeometry(.62, .62, 1.12, 20, 1, true, 0, Math.PI), MS(0x24202a, { roughness: .7, side: 2 })); hood.rotation.z = Math.PI / 2; hood.rotation.y = Math.PI / 2; hood.position.set(0, 1.95, -.55); hood.scale.set(1, 1, .6); g.add(hood);
  [-1, 1].forEach(x => { const arm = new TH.Mesh(new TH.TorusGeometry(.6, .025, 6, 16, Math.PI), gold); arm.rotation.y = Math.PI / 2; arm.position.set(x * .57, 1.95, -.55); arm.scale.set(.6, 1, 1); g.add(arm); });
  // reposapiés y varas largas hacia adelante con travesaño
  const step = new TH.Mesh(new TH.BoxGeometry(.9, .06, .45), lac); step.position.set(0, .62, .62); g.add(step);
  [-1, 1].forEach(x => { const sh = new TH.Mesh(new TH.CylinderGeometry(.04, .045, 2.6, 8), lac); sh.rotation.x = Math.PI / 2 - .2; sh.position.set(x * .45, .82, 1.6); g.add(sh); const cap = new TH.Mesh(new TH.SphereGeometry(.05, 8, 6), gold); cap.position.set(x * .45, .56, 2.86); g.add(cap); });
  const bar = new TH.Mesh(new TH.CylinderGeometry(.035, .035, .95, 8), lac); bar.rotation.z = Math.PI / 2; bar.position.set(0, .58, 2.78); g.add(bar);
  // farol de papel rojo con 人力 (jinriki)
  const lt = new TH.Mesh(new TH.SphereGeometry(.17, 14, 10), MS(0xff4a2a, { emissive: 0xff5a1a, emissiveIntensity: .9 })); lt.scale.y = 1.3; lt.position.set(.62, 1.7, .5); g.add(lt);
  const fl = new TH.Mesh(new TH.PlaneGeometry(.18, .5), new TH.MeshBasicMaterial({ map: emblem('jinriki', '#5a0a06', (c) => { c.fillStyle = '#fff4e0'; c.fillRect(70, 0, 116, 256); c.fillStyle = '#c8201a'; c.font = `900 96px ${JFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('人', 128, 70); c.fillText('力', 128, 186); }), transparent: true, side: 2 })); fl.position.set(-.62, 1.6, .5); g.add(fl);
  const pl = G.FZ_GENTE && localStorage.kFzGente !== '0' ? G.FZ_GENTE.shafu() : puller(); pl.userData.old = puller; pl.position.set(0, 0, 2.5); g.add(pl); g.userData = { W, pl, seat: V3(0, 1.32, .02) };
  return shadow(g); };
const rickTile = () => emblem('mec-rick', '#6a0e08', (g, emb, kanji) => { emb(() => { g.beginPath(); g.arc(98, 160, 62, 0, 7); g.moveTo(206, 160); g.arc(98, 160, 22, 0, 7, true); }, '#fff4d6', '#ffcf8a', 14); g.lineWidth = 12; g.strokeStyle = '#6a0e08'; g.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.moveTo(98 + Math.cos(a) * 22, 160 + Math.sin(a) * 22); g.lineTo(98 + Math.cos(a) * 58, 160 + Math.sin(a) * 58); g.stroke(); } g.beginPath(); g.moveTo(130, 120); g.lineTo(236, 70); g.lineWidth = 16; g.stroke(); kanji('車', 96, '#ffffff', '#ffd9a0', 86); });
MEC.defs.sensoji = {
  names: { rick: 'Jinrikisha' },
  setup(st, S) { const X = S.mecX; X.rk = []; spread(S, 2, { gap: 8 }).forEach(at => { markTile(S, at, 'rick', 0xd7261e, rickTile()); const r = rickshaw(), p = besideTile(S, at, 2.3, 1.8, 1.4); if (!p) return; r.position.copy(p); const n = S.nodes[at], m = S.nodes[n.nx[0]]; r.rotation.y = Math.atan2(m.x - n.x, m.z - n.z); r.scale.setScalar(.95); st.s.add(r); X.rk.push({ at, g: r, home: p.clone(), ry: r.rotation.y }); });
    st.upd.push((t) => X.rk.forEach((R, k) => { if (R.busy) return; const pl = R.g.userData.pl; pl.userData.hip.rotation.x = .05 + Math.sin(t * 1.5 + k) * .03; pl.userData.A[0].rotation.x = -1.05 + Math.sin(t * 2 + k) * .05; })); },
  tour(S, P) { const X = S.mecX, R = X.rk && X.rk[0]; return [
    { t: `En Asakusa la gente pasea en <b>jinrikisha</b>, el carrito de dos ruedas que jala un corredor. ¡Aquí hay dos paradas!`, at: R ? R.g.position.clone() : P(S.startAt), d: 7, h: 4.5, act: 'wave' },
    { t: `Si caes en una casilla <b>roja con rueda</b>, te subes y el conductor corre <b>${RIDE} casillas</b> más a toda velocidad. Si pasa por el templo, se detiene para tu sello.`, at: R ? P(R.at) : P(S.startAt), d: 8, h: 5 }]; },
  async land(i, A, n) { const S = A.S, X = S.mecX, R = X.rk.find(r => r.at === S.pl[i].pos); if (!R) { A.addF(i, 3); return; } const st = S.st, p = S.pl[i], o = p.obj, g = R.g, U = g.userData, TH = T();
    await card(A, '人力車', '¡Jinrikisha!', `El conductor lleva a ${p.name} corriendo ${RIDE} casillas`, '#d7261e', 1600, 'viento'); R.busy = 1;
    // el rickshaw se acerca a la casilla y el personaje se sube
    const start = tilePos(S, p.pos); const nx0 = S.nodes[nextTo(S, p.pos)]; const ry0 = Math.atan2(nx0.x - start.x, nx0.z - start.z);
    const a0 = g.position.clone(), seatAt = start.clone(); await st.tween(650, (k) => { g.position.lerpVectors(a0, seatAt, ease(k)); g.rotation.y = lerp(R.ry, ry0, k); U.pl.userData.run(k * 20, 1); });
    A.act(o, 'jump', 1); const seat = () => g.localToWorld(U.seat.clone()); const o0 = o.position.clone(); await st.tween(420, (k) => { const s = seat(); o.position.lerpVectors(o0, s, k); o.position.y += Math.sin(k * Math.PI) * 1.2; });
    // ¡a correr! casilla por casilla, cámara detrás, polvo y campanita
    let at = p.pos, stopShrine = false; const path = []; for (let k = 0; k < RIDE; k++) { at = nextTo(S, at); path.push(at); if (at === S.shrineAt) { stopShrine = true; break; } }
    let ph = 0; for (let k = 0; k < path.length; k++) { const a = g.position.clone(), b = tilePos(S, path[k]), ry = Math.atan2(b.x - a.x, b.z - a.z), r0 = g.rotation.y; let dr = ry - r0; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI;
      tone(880 + k * 60, 0, .08, 'triangle', .05); noise(0, .12, .05, 900);
      await st.tween(380, (q) => { g.position.lerpVectors(a, b, q); g.rotation.y = r0 + dr * Math.min(1, q * 3); ph += .55; U.pl.userData.run(ph, 1); U.W.forEach(w => w.rotation.x -= .32); o.position.copy(seat()); o.rotation.y = g.rotation.y; st.look(g.position.clone(), 10, 6.5); }, (t) => t);
      st.burst(b.clone().setY(b.y + .2), ['#e8dcc0', '#fff'], 6, { spd: 1.6, size: .5, life: 500, g: -.5 }); p.hist.push(p.pos); p.pos = path[k]; p.sx.steps++; }
    U.pl.userData.run(0, 0); A.act(o, 'cheer', 1.4); bell(1047, 0, .4, .07); bell(1568, .1, .5, .06);
    // se baja de un salto y el rickshaw vuelve a su parada
    const fin = tilePos(S, p.pos); const s0 = o.position.clone(); await st.tween(380, (k) => { o.position.lerpVectors(s0, fin.clone().setY(fin.y + .3), k); o.position.y += Math.sin(k * Math.PI) * 1; }); A.placeAll(); A.focus(i);
    (async () => { await st.tween(300, (k) => g.scale.setScalar(.95 * (1 - k * .9))); g.position.copy(R.home); g.rotation.y = R.ry; await st.tween(400, (k) => g.scale.setScalar(.95 * (.1 + k * .9))); R.busy = 0; })();
    if (stopShrine && A.shrineStop) await A.shrineStop(i); }
};

// =====================================================================
// 2 · CHUREITO (ARAKURAYAMA SENGEN): EL SOMBRERO DE NUBE DEL FUJI
// Cada ronda el Fuji amanece despejado o con su «kasagumo» (sombrero de nube). Despejado: las casillas azules dan
// el doble (ver el Fuji trae suerte). Con sombrero: llueve y las rojas quitan el doble. Se ve en grande en el fondo.
// =====================================================================
// Planos de ronda. El reloj y la pausa son los de Stage. Una sola capa temporal
// sobre el tablero y bajo la interfaz, sin texturas nuevas ni luces por partícula.
const suave = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || localStorage.kFzCam === '0';
const limite = x => Math.max(0, Math.min(1, x));
const secuencia = async (st, ms, dibujar, actualizar) => {
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  if (!c || suave()) { actualizar?.(1); return; }
  cv.className = 'fz-efimero';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  cv.setAttribute('aria-hidden','true');
  const v = V3(0,0,0);
  let w,h;
  const proyectar = p => {
    v.copy(p).project(st.cam);
    if (v.z > 1 || v.z < -1) return null;
    return [(v.x+1)*w/2,(1-v.y)*h/2];
  };
  st.host.appendChild(cv);
  try {
    await st.tween(ms, t => {
      if (st.dead) return;
      actualizar?.(t);
      const ratio = st.cam.aspect;
      const ancho = Math.round(Math.min(1440,1050*ratio));
      if (w !== ancho || h !== Math.round(ancho/ratio)) {
        w = cv.width = ancho; h = cv.height = Math.round(ancho/ratio);
      }
      c.clearRect(0,0,w,h);
      c.save();
      dibujar(c, t, proyectar, Math.min(w,h));
      c.restore();
    }, t => t);
  } finally { cv.remove(); }
};
const destello = (c,x,y,r) => {
  c.beginPath(); c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r*.7,y); c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.7,y); c.quadraticCurveTo(x,y,x,y-r);
  c.fill();
};
// El mismo soplo se condensa en la base de la nube o se expande desde la boca
// del león. Las puntas de cada trazo se afinan al cerrar la curva.
const brisa = (centro, tipo) => (c,t,proyectar,lado) => {
  const p = proyectar(centro);
  if (!p) return;
  const sol = tipo === 'sol', rugido = tipo === 'rugido';
  c.translate(...p);
  c.scale(lado/760,lado/760);
  c.globalAlpha = Math.sin(t*Math.PI);
  if (sol) {
    const luz = c.createRadialGradient(0,0,2,0,0,138);
    luz.addColorStop(0,'#fffde0'); luz.addColorStop(.24,'#ffe88ea8'); luz.addColorStop(1,'#ffb83d00');
    c.fillStyle=luz; c.fillRect(-138,-138,276,276);
    c.fillStyle='#fffef2'; destello(c,0,0,42);
    for(let i=0;i<9;i++){
      const a=i*2.4, r=38+110*t+17*(i%3);
      destello(c,Math.cos(a)*r,Math.sin(a)*r*.58,8+4*Math.sin(i+9*t));
    }
    return;
  }
  for(let i=0;i<10;i++){
    const u = limite((t-i%5*.055)/.77);
    if (!u || u===1) continue;
    const radio = rugido ? 40 + (1-(1-u)**2)*(250+48*(i%4)) : 155+46*(1-u)+18*(i%3);
    const a = i * 2.4 + (rugido ? u*.9 : -u*1.35);
    c.save();
    c.globalAlpha *= Math.sin(u*Math.PI);
    c.scale(1,rugido?.65:.26); c.rotate(a);
    c.fillStyle = i%2 ? '#f5ffffe0' : '#97eaffbc';
    c.beginPath();c.arc(0,0,radio,0,1.27);
    c.quadraticCurveTo(.86*radio,.64*radio,radio,0);c.fill();
    c.fillStyle='#fff'; destello(c,radio*.95,radio*.21,11);
    c.restore();
  }
};
const encuadreOro = (st,puntos) => {
  const centro = V3(0,0,0);
  for (const p of puntos) centro.add(p);
  centro.multiplyScalar(1/puntos.length);
  const angulo = st.orbOn ? st.orb?.yaw || 0 : 0;
  const derecha=V3(Math.cos(angulo),0,-Math.sin(angulo));
  const fondo=V3(.6*Math.sin(angulo),.8,.6*Math.cos(angulo));
  const arriba=V3(0,0,0).crossVectors(fondo,derecha);
  const tan=Math.tan(st.cam.fov*Math.PI/360);
  let d=21;
  for (const p of puntos) {
    const v=p.clone().sub(centro);
    d=Math.max(d,v.dot(fondo)+Math.max((Math.abs(v.dot(derecha))+2)/(.86*st.cam.aspect),
      (Math.abs(v.dot(arriba))+3)/.72)/tan);
  }
  // Compensar los factores de la cámara orbital sin cambiar el ajuste del jugador.
  const orb=st.orbOn && st.orb, z=orb?.zoom||1;
  st.look(centro,.6*d/(z*(st.portrait?1.3:1)),.8*d/(z*(orb?.tilt||1)*(st.portrait?1.25:1)));
};
const lluviaOro = (origen,destinos) => (c,t,proyectar,lado) => {
  const p=proyectar(origen);
  if (!p) return;
  const escala=lado/760;
  for (const [j,destino] of destinos.entries()) {
    const fin=proyectar(destino), u=limite((t-.105*j)/.67);
    if (!fin || !u) continue;
    // Un arco por hoja. En el último tramo se contrae la estela hasta el suelo.
    const avance=limite((t-.105*j-.16)/.67);
    const x=k=>lerp(p[0],fin[0],k)+(j-1)*Math.sin(Math.PI*k)*34*escala;
    const y=k=>lerp(p[1],fin[1],k)-4*k*(1-k)*Math.min(lado*.155,Math.min(p[1],fin[1])*.64);
    c.save();
    c.globalAlpha=limite((1-t)*9);
    c.lineCap='round';
    c.beginPath();
    for(let i=0;i<=18;i++){const k=lerp(avance,u,i/18);c.lineTo(x(k),y(k));}
    for (const [grosor,color] of [[15,'#ff970036'],[8,'#ffb31ec9'],[3,'#fffbd4']]){
      c.strokeStyle=color; c.lineWidth=grosor*escala; c.stroke();
    }
    if (u===1) {
      const r=lado*(.019+.1*(t-.105*j-.67));
      c.beginPath(); c.ellipse(...fin,r,r*.7,0,0,2*Math.PI);
      c.strokeStyle='#ffec84'; c.stroke();
    }
    for (let i=0;i<10;i++){
      const k=lerp(avance,u,i/10), a=i*2.4+j+t*8;
      c.fillStyle=i%2?'#fff9c8':'#ffce38';
      destello(c,x(k)+Math.sin(a)*13*escala,y(k)+Math.cos(a)*15*escala,(3+i%5)*escala);
    }
    c.translate(x(u),y(u)); c.scale(escala,escala);
    c.rotate(t*6+j); c.fillStyle='#ffbf27';c.strokeStyle='#fff6a6';c.lineWidth=2;
    c.fillRect(-9,-9,18,18);c.strokeRect(-9,-9,18,18);
    c.fillStyle='#fff5a2';c.beginPath();c.moveTo(-9,-9);c.lineTo(9,-9);c.lineTo(-9,9);c.fill();
    c.fillStyle='#fff';destello(c,8,-9,14);
    c.restore();
  }
};

const FUJI = V3(8, 0, -95);
const kasagumo = () => { const TH = T(), g = new TH.Group(), m = MS(0xffffff, { roughness: 1, emissive: 0xe8eeff, emissiveIntensity: .35, transparent: true, opacity: .97 });
  // nube lenticular: discos apilados, más anchos en medio, como un sombrero
  [[0, 1, 1], [1.1, .82, .9], [2, .6, .8], [-.9, .92, .85]].forEach(([y, r, h]) => { const d = new TH.Mesh(new TH.SphereGeometry(17 * r, 40, 14), m); d.scale.set(1, .13 * h, .78); d.position.y = y * 2.2; g.add(d); });
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, b = new TH.Mesh(new TH.SphereGeometry(rnd(3.5, 5.5), 14, 10), m); b.scale.y = .45; b.position.set(Math.cos(a) * 14, rnd(-.6, 1.2), Math.sin(a) * 10); g.add(b); }
  return g; };
const fujiTile = () => emblem('mec-fuji', '#123a7a', (g, emb) => { emb(() => { g.beginPath(); g.moveTo(20, 200); g.lineTo(98, 78); g.lineTo(158, 78); g.lineTo(236, 200); g.closePath(); }, '#e6f2ff', '#6f9adf', 14); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(98, 78); g.lineTo(158, 78); g.lineTo(180, 114); g.lineTo(160, 104); g.lineTo(142, 120); g.lineTo(126, 104); g.lineTo(110, 120); g.lineTo(94, 106); g.lineTo(76, 114); g.closePath(); g.fill(); });
MEC.defs.chureito = {
  names: {},
  setup(st, S) { const TH = T(), X = S.mecX; S.mec.fuji = S.mec.fuji == null ? 1 : S.mec.fuji;
    const kg = kasagumo(); kg.position.set(FUJI.x, 27.5, FUJI.z); st.s.add(kg); X.kg = kg; kg.userData.k = S.mec.fuji ? 0 : 1; kg.scale.setScalar(.01 + kg.userData.k);
    // lluvia: gotas en un Points que sigue a la cámara (solo con sombrero)
    const n = 900, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { pos[k * 3] = rnd(-30, 30); pos[k * 3 + 1] = rnd(0, 22); pos[k * 3 + 2] = rnd(-24, 24); }
    const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); const rm = new TH.PointsMaterial({ color: 0xbfd8ff, size: .14, transparent: true, opacity: 0, depthWrite: false }); const rain = new TH.Points(gg, rm); rain.frustumCulled = false; st.s.add(rain); X.rain = rm;
    // arcoíris cuando se despeja
    const rb = new TH.Mesh(new TH.TorusGeometry(46, 2.4, 8, 64, Math.PI), new TH.MeshBasicMaterial({ map: emblem('rainbow', '#000', (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); ['#ff3b3b', '#ff9a2a', '#ffe23a', '#4cd964', '#3aa6ff', '#7a5cff'].forEach((col, k) => gr.addColorStop(k / 5, col)); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0, depthWrite: false, fog: false, side: 2 })); rb.position.set(FUJI.x - 10, -6, FUJI.z + 18); st.s.add(rb); X.rb = rb;
    st.upd.push((t, dt) => { const want = S.mec.fuji ? 0 : 1, u = kg.userData; u.k += (want - u.k) * Math.min(1, dt * 1.6); kg.scale.set(.01 + u.k, .01 + u.k, .01 + u.k); kg.rotation.y = t * .03; kg.position.y = 27.5 + Math.sin(t * .4) * .5;
      rm.opacity = u.k * .55; const p = gg.attributes.position; for (let k = 0; k < n; k++) { let y = p.getY(k) - dt * 18; if (y < 0) y += 22; p.setY(k, y); } p.needsUpdate = true; rain.position.set(st.camAt.x, 0, st.camAt.z);
      rb.material.opacity = Math.max(0, (u.rb || 0)); if (u.rb > 0) u.rb -= dt * .08; }); },
  refresh(S) { const kg = S.mecX.kg; if (kg) kg.userData.k = S.mec.fuji ? 0 : 1; },
  tour(S) { return [
    { t: `¡Miren el <b>monte Fuji</b>! Aquí el Fuji manda. Cada ronda amanece <b>despejado</b> o con su <b>sombrero de nube</b>.`, at: V3(FUJI.x, 14, FUJI.z), d: 70, h: 10, act: 'wave' },
    { t: `Fuji despejado: ¡día de suerte! Las casillas <b style="color:#3d8bff">azules dan el doble</b>. Fuji con sombrero: llueve y las <b style="color:#ff4d6d">rojas quitan el doble</b>. ¡Miren al Fuji antes de tirar!`, at: V3(FUJI.x, 26, FUJI.z), d: 48, h: 6 }]; },
  async round(A) { const S = A.S, st = S.st, X = S.mecX, was = S.mec.fuji; S.mec.fuji = Math.random() < .55 ? 1 : 0; const ch = was !== S.mec.fuji || S.round === 1;
    const at = V3(FUJI.x, 18, FUJI.z); if (ch) {
      st.look(at, 68, 12);
      await A.sleep(620);
      if (st.dead) return;
      const cima = V3(FUJI.x, S.mec.fuji ? 26 : 27.5, FUJI.z);
      await secuencia(st, 890, brisa(cima,S.mec.fuji ? 'sol' : 'nube'));
    }
    if (S.mec.fuji) { X.kg.userData.rb = .55; bell(784, 0, .6, .07); bell(1175, .15, .7, .06); bell(1568, .3, .8, .05); await A.banner(`<b>¡El Fuji está despejado!</b><small>Día de suerte: las casillas azules dan el doble</small>`, 1900, 'gold'); }
    else { noise(0, 1.4, .05, 500); await A.banner(`<b>El Fuji se puso su sombrero de nube</b><small>Llueve: las casillas rojas quitan el doble</small>`, 1900, 'bad'); }
    await A.sleep(200); },
  landAny: 1,
  async land(i, A, n) { const S = A.S; if (n.k === 'blue' && S.mec.fuji) { A.addF(i, 1); await A.banner(`<b>¡Bonus del Fuji!</b><small>Fuji despejado: la casilla azul da el doble</small>`, 1100, 'gold'); }
    else if (n.k === 'red' && !S.mec.fuji) { A.addF(i, (S.fin5 && S.fin5.red) ? -2 : -3); await A.banner(`<b>Lluvia del Fuji</b><small>La casilla roja quita el doble</small>`, 1100, 'bad'); } }
};

// =====================================================================
// 3 · KATSUŌ-JI: LA TORRE DE DARUMAS DE LA VICTORIA (bote de fichas)
// En la plaza hay una torre de darumas. Quien cae en una casilla de daruma puede pagar 2 fichas al bote y poner
// un daruma arriba. La torre se tambalea más con cada daruma… ¡quien la derrumba se lleva todo el bote!
// =====================================================================
const DAR_PAY = 2;
const towerTile = () => emblem('mec-dar', '#7a0d08', (g, emb) => { emb(() => { g.beginPath(); g.ellipse(128, 140, 78, 92, 0, 0, 7); }, '#ff8a6a', '#d7261e', 14); g.fillStyle = '#fff3e0'; g.beginPath(); g.ellipse(128, 122, 46, 40, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; [[-17, 1], [17, 0]].forEach(([x, f]) => { g.beginPath(); g.arc(128 + x, 120, f ? 11 : 9, 0, 7); f ? g.fill() : (g.lineWidth = 4, g.strokeStyle = '#1a1a1a', g.stroke()); }); g.strokeStyle = '#d8a838'; g.lineWidth = 7; g.beginPath(); g.arc(128, 196, 28, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
const potTex = (n) => emblem('pot' + n, '#000', (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = 'rgba(20,12,40,.82)'; c.beginPath(); c.roundRect ? c.roundRect(8, 60, 240, 136, 40) : c.rect(8, 60, 240, 136); c.fill(); c.lineWidth = 8; c.strokeStyle = '#ffd23a'; c.stroke(); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(64, 128, 34, 0, 7); c.fill(); c.fillStyle = '#b07a10'; c.font = `900 40px ${JFONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('金', 64, 130); c.fillStyle = '#fff'; c.font = `900 84px ${FONT}`; c.fillText(String(n), 170, 134); });
MEC.defs.katsuoji = {
  names: { dar: 'Torre de darumas' },
  setup(st, S) { const TH = T(), X = S.mecX; S.mec.tw = S.mec.tw || { h: 0, pot: 4, who: [] };
    const tiles = spread(S, 3, { gap: 6 }); tiles.forEach(at => markTile(S, at, 'dar', 0xd7261e, towerTile()));
    // la torre: en un claro junto al centro, sobre un pedestal de madera con el bote de fichas
    const N = S.nodes, cx = N.reduce((a, n) => a + n.x, 0) / N.length, cz = N.reduce((a, n) => a + n.z, 0) / N.length; let p = null;
    for (let r = 0; r < 14 && !p; r += .7) for (let a = 0; a < 6.28 && !p; a += .5) { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (free(S, x, z, 3.2, 2.4)) p = V3(x, gH(S, x, z), z); }
    if (!p) p = V3(cx, 0, cz); const g = new TH.Group(); g.position.copy(p); st.s.add(g); X.tw = g; X.twP = p;
    const wood = MS(0x7a4a26, { roughness: .7 }); const base = new TH.Mesh(new TH.CylinderGeometry(1.5, 1.7, .5, 24), wood); base.position.y = .25; g.add(base); const top = new TH.Mesh(new TH.CylinderGeometry(1.35, 1.35, .12, 24), MS(0xc8201a, { roughness: .4 })); top.position.y = .56; g.add(top);
    // bote: caja de ofrendas (saisen-bako) dorada delante
    const pot = new TH.Group(); const bx = new TH.Mesh(new TH.BoxGeometry(1.2, .7, .8), MS(0x5a3418, { roughness: .6 })); bx.position.y = .35; pot.add(bx); const rim = new TH.Mesh(new TH.BoxGeometry(1.3, .1, .9), MS(0xd8a838, { metalness: .5, roughness: .3 })); rim.position.y = .72; pot.add(rim); pot.position.set(0, 0, 2.1); g.add(pot);
    const sign = new TH.Sprite(new TH.SpriteMaterial({ map: potTex(S.mec.tw.pot), transparent: true, depthWrite: false })); sign.scale.set(2.4, 2.4, 1); sign.position.set(0, 2.1, 2.1); g.add(sign); X.sign = sign;
    const stack = new TH.Group(); stack.position.y = .62; g.add(stack); X.stack = stack; X.dars = [];
    shadow(g); this.refresh(S);
    st.upd.push((t) => { const h = X.dars.length, w = Math.min(.16, h * .018); stack.rotation.z = Math.sin(t * 1.7) * w * .35; stack.rotation.x = Math.sin(t * 1.3 + 1) * w * .3; }); },
  // dibuja la torre con h darumas de colores (rojo, blanco, dorado…)
  refresh(S) { const X = S.mecX, tw = S.mec.tw; if (!X.stack) return; X.dars.forEach(d => X.stack.remove(d)); X.dars = []; for (let k = 0; k < tw.h; k++) this.addDar(S, k, false); X.sign.material.map = potTex(tw.pot); },
  addDar(S, k, anim = true) { const X = S.mecX, cols = [0xd7261e, 0xffffff, 0xf0c230, 0xd7261e, 0x2a2a2a, 0xff8ab0, 0xd7261e, 0x3a7ad8]; const d = G.FZ_DARUMA ? G.FZ_DARUMA(1.25 - k * .06, cols[k % cols.length]) : new (T().Group)(); d.position.set(Math.sin(k * 2.1) * .06, k * 1.18 * (1.25 - k * .03), 0); d.rotation.y = rnd(-.5, .5); X.stack.add(d); X.dars.push(d); shadow(d); return d; },
  tour(S, P) { const X = S.mecX; return [
    { t: `En Katsuō-ji, el templo de la victoria, la gente apila darumas. ¡Esta es la <b>torre de darumas</b>, y abajo está el <b>bote de fichas</b>!`, at: X.twP ? X.twP.clone().setY(X.twP.y + 2) : P(S.startAt), d: 10, h: 6, act: 'wave' },
    { t: `Si caes en una casilla de <b>daruma</b>, puedes pagar ${DAR_PAY} fichas al bote y poner un daruma arriba. La torre se tambalea cada vez más… ¡y <b>quien la derrumbe se lleva todo el bote</b>!`, at: X.twP ? X.twP.clone().setY(X.twP.y + 1) : P(S.startAt), d: 8, h: 4 }]; },
  async land(i, A, n) { const S = A.S, st = S.st, X = S.mecX, tw = S.mec.tw, p = S.pl[i]; if (!X.stack) { A.addF(i, 3); return; }
    const risk = Math.min(.9, Math.max(0, (tw.h - 2) / 6.5));
    let go; if (A.human(i)) go = (await A.ask(`<h3>Torre de darumas</h3><p>Hay <b>${tw.h}</b> ${tw.h === 1 ? 'daruma' : 'darumas'} y <b>${tw.pot} fichas</b> en el bote. ¿Pagas ${DAR_PAY} y pones uno arriba? Si se cae con el tuyo, ¡te llevas todo!</p>`, ['No, gracias', `Poner un daruma (${DAR_PAY})`], [false, p.f < DAR_PAY])) === 1;
    else go = p.f >= DAR_PAY && (A.cpuLv(i) === 0 ? Math.random() < .6 : risk > .2 || tw.pot >= 8 || Math.random() < .5);
    if (!go) { A.addF(i, 2); return; }
    st.look(X.twP.clone().setY(X.twP.y + 1.5 + tw.h * .5), 9 + tw.h * .5, 4 + tw.h * .4); A.act(p.obj, 'jump', 1); await A.flowF(i, null, DAR_PAY, { dst: X.tw, cam: false }); tw.pot += DAR_PAY; X.sign.material.map = potTex(tw.pot);
    // el daruma vuela desde el jugador hasta arriba de la torre
    const d = this.addDar(S, tw.h), to = d.position.clone(), from = X.stack.worldToLocal(p.obj.position.clone().setY(p.obj.position.y + 2)); tw.h++;
    await st.tween(700, (k) => { d.position.lerpVectors(from, to, k); d.position.y += Math.sin(k * Math.PI) * 3; d.rotation.x = (1 - k) * 6; }); bell(523, 0, .3, .08); noise(0, .08, .06, 400);
    await st.tween(260, (k) => { d.scale.set(1 + Math.sin(k * Math.PI) * .2, 1 - Math.sin(k * Math.PI) * .2, 1 + Math.sin(k * Math.PI) * .2); });
    // ¿se cae? suspenso: se tambalea
    const fall = tw.h >= 3 && Math.random() < risk; await st.tween(1100, (k) => { X.stack.rotation.z = Math.sin(k * 18) * (fall ? .05 + k * .12 : .07 * (1 - k)); }); X.stack.rotation.z = 0;
    if (!fall) { await A.banner(`<b>¡Aguantó!</b><small>La torre tiene ${tw.h} darumas · el bote tiene ${tw.pot} fichas</small>`, 1500); return; }
    // ¡se derrumba! los darumas salen rodando y el bote va al jugador
    noise(0, .6, .12, 300); tone(140, 0, .5, 'sawtooth', .07, 60); const base = X.twP.clone();
    await Promise.all(X.dars.map((dd, k) => { const a = rnd(0, 6.28), r = rnd(2, 5), p0 = dd.position.clone(), p1 = V3(Math.cos(a) * r, 0, Math.sin(a) * r); return st.tween(900 + k * 60, (q) => { dd.position.lerpVectors(p0, p1, q); dd.position.y = lerp(p0.y, 0, q) + Math.sin(q * Math.PI) * 1.5; dd.rotation.z = q * 4; }); }));
    st.burst(base.clone().setY(base.y + 2), ['#d7261e', '#ffd45a', '#fff'], 50, { spd: 6 }); await card(A, '大勝利', '¡Se derrumbó la torre!', `${p.name} se lleva el bote: ${tw.pot} fichas`, '#d7261e', 1700, 'premio');
    G.FZ_SECRETOS?.evento(S,'katsuoji',S.round);
    const win = tw.pot; tw.pot = 4; tw.h = 0; await A.flowF(null, i, win, { src: X.tw }); A.act(p.obj, 'cheer', 2);
    await A.sleep(400); X.dars.forEach(dd => st.tween(400, (q) => dd.scale.setScalar(1 - q * .99)).then(() => X.stack.remove(dd))); await A.sleep(450); X.dars = []; X.sign.material.map = potTex(tw.pot); }
};

// =====================================================================
// 4 · KINKAKU-JI: CASILLAS DE PAN DE ORO
// Al empezar cada ronda, el pabellón dorado suelta pan de oro y 3 casillas se vuelven doradas. Quien termina en una
// gana 8 fichas y la casilla se apaga. Las doradas cambian de lugar cada ronda.
// =====================================================================
const GOLD = 8, NG = 3;
MEC.defs.kinkakuji = {
  setup(st, S) { const X = S.mecX; S.mec.gold = S.mec.gold || []; X.h = {}; this.refresh(S);
    // La semilla forma parte del primer autoguardado, antes de comenzar a andar.
    if(G.FZ_PASAJES?.carpas?.(S)) G.FZ_PASAJES.sembrarLago(S);
    // pan de oro que cae siempre, poquito, sobre todo el tablero
    const TH = T(), n = 260, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { pos[k * 3] = rnd(-28, 28); pos[k * 3 + 1] = rnd(0, 18); pos[k * 3 + 2] = rnd(-22, 22); }
    const gg = new TH.BufferGeometry(); gg.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); const pm = new TH.PointsMaterial({ map: st.glow, color: 0xffd23a, size: .35, transparent: true, opacity: .6, depthWrite: false, blending: TH.AdditiveBlending }); const pts = new TH.Points(gg, pm); pts.frustumCulled = false; st.s.add(pts);
    st.upd.push((t, dt) => { const p = gg.attributes.position; for (let k = 0; k < n; k++) { let y = p.getY(k) - dt * (.6 + (k % 5) * .15); if (y < 0) y += 18; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(t + k) * dt * .3); } p.needsUpdate = true; pm.opacity = .45 + Math.sin(t * 2) * .15; }); },
  refresh(S) { const X = S.mecX; Object.values(X.h).forEach(g => unhalo(S, g)); X.h = {}; S.mec.gold.forEach(at => { X.h[at] = this.goldTile(S, at); }); },
  goldTile(S, at) { const g = halo(S, at, 0xffc21a, { beam: 4.5 }); const TH = T(), leaf = new TH.Mesh(new TH.CylinderGeometry(.92, .92, .04, 32), MS(0xffd23a, { metalness: .85, roughness: .18, emissive: 0x7a5200, emissiveIntensity: .6 })); leaf.position.y = .37; g.add(leaf); return g; },
  tour(S, P) { const g = S.mec.gold[0]; return [
    { t: `El <b>Pabellón de Oro</b> está cubierto de pan de oro de verdad… ¡y aquí se le cae! Cada ronda, <b>${NG} casillas se vuelven doradas</b>.`, at: S.templeObj ? S.templeObj.position.clone().setY(3) : P(S.shrineAt), d: 14, h: 8, act: 'wave' },
    { t: `Si terminas tu turno en una <b>casilla dorada</b> ganas <b>${GOLD} fichas</b>. Al empezar cada ronda cambian de lugar: ¡búsquenlas con la luz dorada!`, at: g != null ? P(g) : P(S.startAt), d: 9, h: 6 }]; },
  async round(A) { const S = A.S, st = S.st, X = S.mecX; Object.keys(X.h).forEach(k => unhalo(S, X.h[k])); X.h = {};
    const pool = plain(S).filter(k => !S.pl.some(p => p.pos === k)).sort(() => Math.random() - .5); S.mec.gold = pool.slice(0, NG);
    if (!S.mec.gold.length) return;
    const origen = S.templeObj ? S.templeObj.position.clone() : tilePos(S,S.shrineAt);
    origen.y += 6;
    const destinos = S.mec.gold.map(k=>tilePos(S,k).add(V3(0,.68,0)));
    encuadreOro(st,[origen,...destinos]);
    await A.sleep(suave()?300:720);
    if (st.dead) return;
    const marcar = t => S.mec.gold.forEach((at,j) => {
      if (t < .67+j*.105 || X.h[at]) return;
      X.h[at] = this.goldTile(S,at);
      if (!suave()) st.burst(destinos[j], ['#ffd23a','#fff4b0','#ffffff'], 14, {spd:3});
      bell(1175+j*170,0,.4,.043);
    });
    await secuencia(st,1340,lluviaOro(origen,destinos),marcar);
    if (st.dead) return;
    marcar(1);
    await A.banner(`<b>¡Pan de oro!</b><small>${S.mec.gold.length} casillas doradas: quien termine ahí gana ${GOLD} fichas</small>`, 1700, 'gold'); },
  landAny: 1,
  async land(i, A, n) { const S = A.S, at = S.pl[i].pos, X = S.mecX; if (!S.mec.gold.includes(at)) return; S.mec.gold = S.mec.gold.filter(k => k !== at); unhalo(S, X.h[at]); delete X.h[at];
    const p = tilePos(S, at); S.st.burst(p.clone().setY(p.y + 1.2), ['#ffd23a', '#fff4b0', '#fff'], 50, { spd: 5 }); bell(1047, 0, .4, .07); bell(1568, .1, .6, .06);
    await A.banner(`<b>¡Casilla dorada!</b><small>${S.pl[i].name} gana ${GOLD} fichas de pan de oro</small>`, 1500, 'gold'); A.addF(i, GOLD); A.act(S.pl[i].obj, 'cheer', 1.6); }
};

// =====================================================================
// 5 · GINKAKU-JI: la marea (ya existía); aquí solo la explica Tanuki como LA mecánica del mapa
// =====================================================================
MEC.defs.ginkakuji = {
  tour(S, P) { const k = S.nodes.findIndex(n => n.tide); return [
    { t: `En este jardín <b>el agua sube y baja</b> cada ronda. Cuando baja, aparece el <b>puente de piedras</b> por el estanque.`, at: k >= 0 ? P(k) : P(S.startAt), d: 12, h: 8, act: 'wave' },
    { t: `Con el agua baja, el puente es un <b>atajo enorme</b> hacia el templo. Con el agua alta… ¡está cerrado! Fíjense en la marea antes de elegir camino.`, at: k >= 0 ? P(k) : P(S.startAt), d: 9, h: 6 }]; }
};
// 6 · NARA: galletas para los venados (ya existía en fiesta-nara.js; su explicación ya es la mecánica)
// =====================================================================
// 7 · NAMBA YASAKA: EL RUGIDO DEL GRAN LEÓN
// Cada 2 rondas el león de la cima ruge. Su viento empuja 2 casillas cuesta abajo a todos los que estén en la mitad
// alta de la montaña… menos a quien esté dentro del túnel de torii (los torii te protegen).
// =====================================================================
MEC.defs.yasaka = {
  setup(st, S) { const X = S.mecX; const ys = S.nodes.map(n => n.y || 0).sort((a, b) => a - b); X.half = ys[Math.floor(ys.length * .5)] || 1; },
  tour(S, P) { const lp = S.templeObj ? S.templeObj.position.clone() : P(S.shrineAt); return [
    { t: `¿Ven al <b>gran león</b> allá arriba? Cada <b>2 rondas</b> abre la boca y… ¡<b>RUGE</b>!`, at: lp.clone().setY(lp.y + 4), d: 16, h: 6, act: 'wave' },
    { t: `Su rugido sopla tan fuerte que empuja <b>2 casillas cuesta abajo</b> a todos los que estén en la mitad alta de la montaña. Solo el <b>túnel de torii</b> te protege.`, at: lp.clone().setY(lp.y + 1), d: 22, h: 12 }]; },
  async round(A) { const S = A.S, st = S.st, X = S.mecX; if (S.round < 2 || S.round % 2) { if (S.round % 2 && S.round + 1 <= S.rounds) await A.banner(`<b>El león respira hondo…</b><small>La próxima ronda ruge: ¡bajen o escóndanse en los torii!</small>`, 1500); return; }
    const lion = S.templeObj, lp = lion ? lion.position.clone() : tilePos(S, S.shrineAt); st.look(lp.clone().setY(lp.y + 4), 15, 5); await A.sleep(600);
    if (st.dead) return;
    const boca=lp.clone().setY(lp.y+3.6);
    noise(0, 1.15, .12, 280); tone(112, 0, 1.05, 'triangle', .12, 46);
    tone(176,.06,.84,'sine',.055,74);
    const encuadre=st.camT.clone();
    const impulso=encuadre.clone().sub(st.camAt).multiplyScalar(.16);
    try {
      await secuencia(st,1200,brisa(boca,'rugido'),t=>{
        if (!st.orbOn || st.camT.distanceToSquared(encuadre)<impulso.lengthSq()*1.1)
          st.camT.copy(encuadre).addScaledVector(impulso,Math.sin(Math.PI*t)*(1-t)*1.6);
      });
    } finally { st.camT.copy(encuadre); }
    if (st.dead) return;
    if (!suave()) st.burst(boca, ['#ffffff','#e8f4ff','#c8e6ff'],32,{spd:8,size:.7,life:880,g:0});
    await card(A, '咆哮', '¡RUGIDO DEL LEÓN!', 'El viento empuja cuesta abajo a los de arriba', '#7f9488', 1500, 'viento');
    G.FZ_SECRETOS?.evento(S,'yasaka',S.round);
    const hit = S.pl.map((p, i) => i).filter(i => { const n = S.nodes[S.pl[i].pos]; return (n.y || 0) >= X.half && S.pl[i].pos !== S.shrineAt && !/torii/.test(n.zone || '') && !n.cost; });
    if (!hit.length) { await A.banner(`<b>Nadie estaba arriba</b><small>¡Se salvaron todos!</small>`, 1300); return; }
    for (const i of hit) { const p = S.pl[i]; A.focus(i, 6, 8); A.act(p.obj, 'fall', 1.6); for (let k = 0; k < 2 && p.hist.length; k++) { p.pos = p.hist.pop(); await A.hopTo(i, p.pos, k === 1); } A.placeAll(); }
    await A.sleep(300); }
};
// el túnel de torii de Yasaka: las casillas con peaje (cost) son las de la entrada del túnel; las siguientes quedan protegidas
// (se marca al abrir: zone 'torii' en la rama que empieza con peaje)
const _ys = MEC.defs.yasaka.setup; MEC.defs.yasaka.setup = function (st, S) { _ys.call(this, st, S); S.nodes.forEach((n, k) => { if (!n.cost) return; let a = k, g = 0; while (a != null && g++ < 6 && S.nodes[a].k !== 'jct' && S.nodes[a].k !== 'shrine') { S.nodes[a].zone = 'torii'; a = S.nodes[a].nx[0]; } }); };

// ---------- textos de la tarjeta del tablero: la regla de la mecánica va primero ----------
const RULE = { sensoji: 'Mecánica: jinrikisha que te lleva corriendo 6 casillas', chureito: 'Mecánica: el Fuji despejado duplica las azules; con sombrero de nube, las rojas', katsuoji: 'Mecánica: torre de darumas con bote; quien la derrumba se lleva todo', kinkakuji: 'Pan de oro +8. Al pasar por azules busquen tres carpas entre todos. El lago duplica dados, azules y rojas hasta cinco rondas.', ginkakuji: 'Mecánica: la marea abre y cierra el puente de piedras', yasaka: 'Mecánica: cada 2 rondas el león ruge y empuja cuesta abajo' };
const putRules = () => (G.FZ_BOARDS || []).forEach(B => { const r = RULE[B.id]; if (r && B.rules && !B.rules.includes(r)) B.rules.unshift(r); });
putRules(); document.addEventListener('DOMContentLoaded', putRules);
G._fzMec = () => D(G._fz && G._fz());
})();
