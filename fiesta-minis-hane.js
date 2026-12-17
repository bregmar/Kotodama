// Kotodama: Hanetsuki rehecho (pedido de Mario 2026-12-17): patio de santuario en Año Nuevo, raquetas hagoita pintadas en la mano,
// volante de semilla con plumas que deja estela, golpe con destello y «¡PAN!», y la tinta del castigo pintada EN LA CARA con pincel
// (el personaje voltea, el pincel pasa, salpica y la marca se queda pegada a la cabeza). La mecánica es la misma de antes. Diseño original.
(function () {
const G = K.games = K.games || {}, DUEL = G.FZ_DUEL = G.FZ_DUEL || {};
const X = () => G.FZK, Z = () => G.FZM, T = () => window.THREE;
const rnd = (a, b) => a + Math.random() * (b - a), sleep = (ms) => new Promise(r => setTimeout(r, ms)), PI = Math.PI;
const Mt = (c, o) => Z().M(c, o), mesh = (...a) => Z().mesh(...a);
const col = (i) => parseInt(X().COLS[i].slice(1), 16);
const act = (o, n, s) => o && o.userData && o.userData.act && o.userData.act(n, s);
const cv = (w, h, f) => X().canvasTex(w, h, f);
const bone = (o, re) => { let b = null; o.traverse(n => { if (!b && n.isBone && re.test(n.name)) b = n; }); return b; };

// ---------- escenario: patio del santuario en Año Nuevo ----------
const kadomatsu = () => { const TH = T(), g = new TH.Group(); [[0, 0, 1.9], [-.2, .15, 1.5], [.2, .15, 1.3]].forEach(([x, z, h]) => { const b = mesh(new TH.CylinderGeometry(.13, .13, h, 10), Mt(0x5aa64a, { roughness: .4 }), x, h / 2 + .3, z); g.add(b); const cut = mesh(new TH.CircleGeometry(.13, 10), Mt(0xd9e8b0), x, h + .3, z); cut.rotation.x = -PI / 2 + .6; g.add(cut); });
  g.add(mesh(new TH.CylinderGeometry(.55, .5, .6, 14), Mt(0xc9a86a, { roughness: .9 }), 0, .3, .05)); [.1, .45].forEach(y => { const r = mesh(new TH.TorusGeometry(.53, .04, 6, 20), Mt(0x6b4a2a), 0, y, .05); r.rotation.x = PI / 2; g.add(r); });
  for (let k = 0; k < 7; k++) { const p = mesh(new TH.ConeGeometry(.22, .55, 6), Mt(0x2f6b3a, { flatShading: true }), Math.cos(k) * .4, .75, Math.sin(k) * .35); p.rotation.z = Math.cos(k) * .9; p.rotation.x = Math.sin(k) * .9; g.add(p); }
  g.add(mesh(new TH.SphereGeometry(.09, 8, 6), Mt(0xd7261e), .35, .8, .3)); g.add(mesh(new TH.SphereGeometry(.09, 8, 6), Mt(0xd7261e), .28, .9, .38)); return g; };
const kohaku = (w, h) => { const t = cv(512, 128, (g) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#d7261e' : '#fbf6ee'; g.fillRect(k * 32, 0, 32, 128); } const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(.3, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); });
  t.wrapS = 1000; t.repeat.x = w / 8; const m = new (T().Mesh)(new (T().PlaneGeometry)(w, h, 24, 1), new (T().MeshStandardMaterial)({ map: t, roughness: .85, side: 2 })); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.2) * .06); m.geometry.computeVertexNormals(); m.receiveShadow = true; return m; };
const scene = (st, sc) => { const TH = T(), FX2 = G.FZ_FX2, PT = G.FZ_PARTS;
  if (FX2) { const hall = FX2.hall({ w: 7, d: 4, h: 2 }); hall.scale.setScalar(1.15); hall.position.set(0, 0, -13); sc.add(hall); }
  const tr = PT.torii(1.7); tr.position.set(0, 0, -7.5); sc.add(tr);
  // cerca de tela roja y blanca con cuerda de farolitos
  [-1, 1].forEach(sd => { const m = kohaku(9, 1.5); m.position.set(sd * 6.4, 1.1, -6); sc.add(m); [-4.4, 0, 4.4].forEach(x => sc.add(mesh(new TH.CylinderGeometry(.06, .07, 2.4, 6), Mt(0x6b4a2a), sd * 6.4 + x, 1.2, -5.95)));
    if (FX2) for (let k = 0; k < 6; k++) { const l = FX2.chochin(.22, k % 2 ? 0xffffff : 0xd42a1e); l.position.set(sd * 6.4 - 3.8 + k * 1.5, 2.55 - Math.sin(k / 5 * PI) * .25, -5.9); sc.add(l); } });
  // shimenawa con shide entre los pilares del torii
  const sm = mesh(new TH.CylinderGeometry(.12, .12, 3.6, 8), Mt(0xe8d6a0, { roughness: 1 }), 0, 3.4, -7.35); sm.rotation.z = PI / 2; sc.add(sm);
  for (let k = -2; k <= 2; k++) { const sd = mesh(new TH.BoxGeometry(.18, .45, .01), Mt(0xffffff), k * .7, 3.05, -7.25); sd.rotation.z = .2 * (k % 2 ? 1 : -1); sc.add(sd); }
  [-1, 1].forEach(sd => { const k = kadomatsu(); k.position.set(sd * 2.2, 0, -7.2); sc.add(k); });
  // ciruelos (ume) en flor, típicos de Año Nuevo
  if (FX2) [[-8, -9], [8, -9.5], [-11, -4], [11, -3.5]].forEach(([x, z]) => { const t = FX2.sakura([0xffffff, 0xffe0ea, 0xff9ab8, 0xfff2f6]); t.scale.setScalar(1.25); t.position.set(x, 0, z); sc.add(t); });
  // tapete rojo (mōsen) donde se juega
  const rug = mesh(new TH.BoxGeometry(9.5, .03, 2.6), Mt(0xc8202a, { roughness: .95 }), 0, .015, 0); sc.add(rug); [-1, 1].forEach(s => sc.add(mesh(new TH.BoxGeometry(9.5, .035, .08), Mt(0xf2b632, { metalness: .4, roughness: .4 }), 0, .02, s * 1.26)));
};

// ---------- hagoita: raqueta de madera con cara pintada ----------
const hagoita = (c) => { const TH = T(), g = new TH.Group(); const hex = '#' + c.toString(16).padStart(6, '0');
  const face = cv(128, 224, (x) => { x.fillStyle = '#f3e4c6'; x.fillRect(0, 0, 128, 224); const gr = x.createLinearGradient(0, 0, 0, 224); gr.addColorStop(0, hex); gr.addColorStop(1, '#2a1a40'); x.fillStyle = gr; x.fillRect(8, 8, 112, 208);
    x.fillStyle = '#f2b632'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(30 + (k * 37) % 80, 40 + k * 38, 22, 9, 0, 0, 7); x.fill(); }
    for (let k = 0; k < 6; k++) { const px = 25 + (k * 53) % 80, py = 30 + k * 32; x.fillStyle = k % 2 ? '#ffffff' : '#ff8ab0'; for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(px + Math.cos(j * 1.26) * 6, py + Math.sin(j * 1.26) * 6, 5, 0, 7); x.fill(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill(); }
    x.strokeStyle = '#f2b632'; x.lineWidth = 5; x.strokeRect(8, 8, 112, 208); });
  const wood = Mt(0xd9b07a, { roughness: .6 }), m = [wood, wood, wood, wood, new TH.MeshStandardMaterial({ map: face, roughness: .5 }), wood];
  const blade = new TH.Mesh(new TH.BoxGeometry(.26, .44, .04), m); blade.position.y = .34; blade.castShadow = true; g.add(blade);
  g.add(mesh(new TH.CylinderGeometry(.035, .04, .22, 8), Mt(0xc89a60), 0, .03, 0)); g.add(mesh(new TH.CylinderGeometry(.045, .045, .06, 8), Mt(c), 0, -.06, 0)); return g; };

// ---------- volante: semilla negra brillante + plumas de colores ----------
const shuttle = () => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.SphereGeometry(.1, 16, 12), Mt(0x0c0c10, { roughness: .15, metalness: .3 })));
  { const cl = mesh(new TH.CylinderGeometry(.05, .07, .08, 10), Mt(0xf2b632, { metalness: .5, roughness: .3 }), 0, 0, -.1); cl.rotation.x = PI / 2; g.add(cl); }
  [0xff4d6d, 0xffd45a, 0x3dd6ff, 0x3cc47c, 0xc39bff].forEach((c, k) => { const a = k / 5 * PI * 2, f = mesh(new TH.SphereGeometry(.07, 8, 6), Mt(c, { roughness: .6, emissive: c, emissiveIntensity: .15 })); f.scale.set(.55, .25, 2.6); f.position.set(Math.cos(a) * .07, Math.sin(a) * .07, -.3); f.rotation.set(Math.sin(a) * .35, -Math.cos(a) * .35, 0); g.add(f); });
  return g; };

// ---------- tinta: marcas de pincel con sumi (círculo, bigotes, cruz) ----------
const inkTex = (n) => cv(256, 256, (g) => { g.strokeStyle = '#0d0b10'; g.fillStyle = '#0d0b10'; g.lineCap = 'round'; g.lineJoin = 'round';
  const brush = (pts, w0, w1) => { for (let i = 1; i < pts.length; i++) { const t = i / (pts.length - 1); g.lineWidth = w0 + (w1 - w0) * t + Math.sin(i * 1.7) * 1.5; g.globalAlpha = .92 - t * .15; g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } g.globalAlpha = 1; };
  const arc = (cx, cy, r, a0, a1, n2 = 30) => { const p = []; for (let i = 0; i <= n2; i++) { const a = a0 + (a1 - a0) * i / n2; p.push([cx + Math.cos(a) * r * (1 + Math.sin(i) * .03), cy + Math.sin(a) * r]); } return p; };
  if (n === 1) brush(arc(150, 118, 50, -2.6, 3.5), 24, 10); // círculo alrededor del ojo
  else if (n === 2) { [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([s, k]) => brush([[128 + s * 40, 150 + k * 18], [128 + s * 80, 140 + k * 26], [128 + s * 118, 136 + k * 34]], 16, 5)); g.beginPath(); g.arc(128, 150, 10, 0, 7); g.fill(); } // bigotes
  else { brush([[70, 60], [120, 100], [175, 148]], 26, 11); brush([[175, 58], [124, 104], [72, 150]], 26, 11); } // cruz en la mejilla
  for (let k = 0; k < 10; k++) { g.globalAlpha = rnd(.6, 1); g.beginPath(); g.arc(rnd(30, 226), rnd(30, 226), rnd(1.5, 5), 0, 7); g.fill(); } g.globalAlpha = 1; });
const splash = (st, at) => { const TH = T(); for (let k = 0; k < 16; k++) { const d = mesh(new TH.SphereGeometry(rnd(.025, .06), 6, 5), Mt(0x0d0b10, { roughness: .1 })); d.castShadow = false; d.position.copy(at); st.s.add(d);
    const v = new TH.Vector3(rnd(-1.6, 1.6), rnd(.5, 2.4), rnd(.2, 1.8)), t0 = performance.now(); st.fx.push({ obj: d, upd: (now, dt) => { d.position.addScaledVector(v, dt); v.y -= 8 * dt; if (d.position.y < .03) { d.position.y = .03; d.scale.set(1.6, .15, 1.6); v.set(0, 0, 0); } return now - t0 < 1400; } }); } };
const brushMesh = () => { const TH = T(), g = new TH.Group(); g.add(mesh(new TH.CylinderGeometry(.03, .035, .55, 8), Mt(0xc9a46a), 0, .3, 0)); g.add(mesh(new TH.CylinderGeometry(.04, .04, .05, 8), Mt(0x2a2a2a), 0, .03, 0)); const tip = mesh(new TH.ConeGeometry(.045, .16, 8), Mt(0x0d0b10, { roughness: .3 }), 0, -.07, 0); tip.rotation.x = PI; g.add(tip); return g; };

// pinta la marca en la cara: voltea a la cámara, pasa el pincel, salpica y la marca queda pegada a la cabeza
const paint = async (st, mon, n, faceRot) => { const TH = T(), C = X(), r0 = mon.rotation.y; await st.tween(220, (e) => { mon.rotation.y = r0 + (0 - r0) * e; }); mon.updateMatrixWorld(true);
  const box = new TH.Box3().setFromObject(mon), H = box.max.y - box.min.y, hb = bone(mon, /^head$/i);
  // los huesos no coinciden con la malla visible: la cara se ubica con la caja del personaje (ya volteado a la cámara, +z)
  const fw = new TH.Vector3(0, 0, 1), s = Math.min(H * .5, (box.max.x - box.min.x) * .68), fz = mon.position.z + (box.max.z - mon.position.z) * .97;
  const at = new TH.Vector3(mon.position.x + (box.max.x + box.min.x - 2 * mon.position.x) * .25, box.min.y + H * .64, fz + .03);
  const dec = new TH.Mesh(new TH.PlaneGeometry(s, s), new TH.MeshBasicMaterial({ map: inkTex(((n - 1) % 3) + 1), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); dec.position.copy(at); dec.lookAt(at.clone().add(fw)); dec.renderOrder = 5; st.s.add(dec);
  const br = brushMesh(); br.scale.setScalar(Math.max(.8, H * .9)); st.s.add(br); const p0 = at.clone().add(new TH.Vector3(-s * .6, s * .5, .12)), p1 = at.clone().add(new TH.Vector3(s * .6, -s * .3, .12));
  C.tone(300, 0, .25, 'triangle', .05, 140); await st.tween(380, (e) => { br.position.lerpVectors(p0, p1, e); br.rotation.z = -.6 + e * 1.1; dec.material.opacity = Math.min(1, e * 1.3); });
  splash(st, at); C.tone(120, 0, .2, 'sine', .08, 60); if (K.noise) K.noise(0, .18, .12, 900); act(mon, 'fall', 1.2); mon.userData.hitK = 1;
  await st.tween(200, (e) => { br.position.y += .02; br.scale.multiplyScalar(.96); }); st.s.remove(br);
  (hb || mon).attach(dec); await sleep(350); await st.tween(260, (e) => { mon.rotation.y = faceRot * e; }); };

// ---------- el duelo (misma mecánica) ----------
DUEL.hane = { n: 'Hanetsuki', e: '🏸', d: 'El volante va y viene. Toca cuando llegue cerca de ti para devolverlo; cada vez va más rápido. Si fallas, ¡te pintan la cara con tinta! Gana quien haga 3 puntos.', how: () => '👆 Toca cuando llegue',
  run: async (S0) => { const C = X(), F = Z(), TH = T(), st = S0.st, sc = st.newScene('#8fc8ff', '#e2f1ff', '#fff3dc'); st.setScene(sc); F.floor(sc, 0xcfc6b4, 80); scene(st, sc);
    const D = 3, P = []; for (let i = 0; i < 2; i++) { const mon = await C.makeMon(S0.pl[i].c, 1.35); const x = i ? D : -D, ry = i ? -PI / 2 + .55 : PI / 2 - .55; mon.position.set(x, 0, 0); mon.rotation.y = ry; sc.add(mon);
      const pad = hagoita(col(i)); sc.add(pad); const hand = bone(mon, i ? /^lefthand$/i : /^righthand$/i); P.push({ mon, x, ry, pts: 0, ink: 0, cpu: S0.pl[i].kind !== 'human', pad, hand, sw: 0 }); }
    st.look(new TH.Vector3(0, 1.1, 0), 6.8, 2.4); st.camP.copy(st.camT);
    const hv = new TH.Vector3(); st.upd.push((t, dt) => { if (st.s !== sc) return; P.forEach((p, i) => { p.sw = Math.max(0, p.sw - dt * 4); const dir = i ? -1 : 1; if (p.hand) p.hand.getWorldPosition(hv); else hv.set(p.x + dir * .35, .9, .25);
        p.pad.position.copy(hv); p.pad.position.x += dir * .08; p.pad.position.y -= .06; const sw = Math.sin(p.sw * PI); p.pad.rotation.set(0, dir * -.4, dir * (-.35 - sw * 1.6)); }); });
    const sh = shuttle(); sc.add(sh); const trail = []; for (let k = 0; k < 9; k++) { const s = new TH.Sprite(new TH.SpriteMaterial({ map: st.glow, color: [0xff4d6d, 0xffd45a, 0x3dd6ff][k % 3], transparent: true, depthWrite: false, blending: TH.AdditiveBlending, opacity: .5 * (1 - k / 9) })); s.scale.setScalar(.32 * (1 - k / 12)); sc.add(s); trail.push(s); }
    const hist = []; const ring = (at, c) => { const r = new TH.Mesh(new TH.TorusGeometry(.2, .03, 6, 24), new TH.MeshBasicMaterial({ color: c, transparent: true })); r.position.copy(at); r.rotation.y = PI / 2; sc.add(r); const t0 = performance.now(); st.fx.push({ obj: r, upd: (now) => { const k = (now - t0) / 350; r.scale.setScalar(1 + k * 4); r.material.opacity = 1 - k; return k < 1; } }); };
    const tg = F.tags(st, P.map(p => p.mon), 'sm'); const show = () => { tg.set(0, '★'.repeat(P[0].pts) || '·'); tg.set(1, '★'.repeat(P[1].pts) || '·'); tg.place(); }; show();
    let to = 1, k = 0, dur = 1.6, hit = [false, false], rally = 0;
    const tap = (i) => { if (i !== to || hit[i]) return; if (k > .72) { hit[i] = true; P[i].sw = 1; C.sfx.hit(); act(P[i].mon, 'jump', .8); ring(sh.position.clone(), col(i)); st.burst(sh.position.clone(), [0xffffff, col(i), 0xffd45a], 14, { spd: 4, size: .3, life: 450 }); if (G.FZM5 && rally >= 3) G.FZM5.pop(st, sh.position.clone().setY(sh.position.y + .6), rally >= 8 ? '¡PAN!!' : '¡PAN!', '#ffd23a'); } else { hit[i] = 'x'; P[i].sw = 1; } };
    const off = C.pads(S0.pl, 'tap', tap); await C.countdown();
    const last = new TH.Vector3();
    while (P[0].pts < 3 && P[1].pts < 3) { hit = [false, false]; k = 0; P[to].miss = Math.random() > .97 - (1.6 - dur) * .45; const from = to ? -2.4 : 2.4, dest = to ? 2.4 : -2.4; const lag = rnd(.04, .2);
      await F.runLoop(st, (t, dt) => { k = Math.min(1, t / dur); last.copy(sh.position); sh.position.set(from + (dest - from) * k, 1.3 + Math.sin(k * PI) * 2.2, 0); sh.lookAt(sh.position.clone().multiplyScalar(2).sub(last)); sh.rotateZ(t * 9);
        hist.unshift(sh.position.clone()); hist.length = Math.min(hist.length, 18); trail.forEach((s, j) => { const h = hist[Math.min(hist.length - 1, j * 2)]; if (h) s.position.copy(h); s.material.opacity = (.55 - j * .05) * Math.min(1, (1.6 - dur) * 1.4 + .4); });
        if (P[to].cpu && !hit[to] && k > .78 + lag && !P[to].miss) tap(to); return k >= 1 || hit[to] === true; });
      if (hit[to] === true) { to = 1 - to; rally++; dur = Math.max(.65, dur * .9); C.tone(880 + rally * 30, 0, .06, 'sine', .06); }
      else { const l = to; P[1 - l].pts++; P[l].ink++; rally = 0; C.sfx.lose(); hist.length = 0; trail.forEach(s => s.material.opacity = 0);
        // el volante cae al tapete junto al que falló
        const y0 = sh.position.y; await st.tween(300, (e) => { sh.position.y = Math.max(.12, y0 * (1 - e)); }); act(P[1 - l].mon, 'cheer', 1.2);
        show(); const bn = C.banner(`¡Punto para ${X().esc(S0.pl[1 - l].name)}! ✒️ Tinta para ${X().esc(S0.pl[l].name)}`, 1500); await paint(st, P[l].mon, P[l].ink, P[l].ry); await bn; dur = 1.6; to = l; } }
    off(); tg.rm(); return F.rankBy(P.length, i => P[i].pts); } };
})();
