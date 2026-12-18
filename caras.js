// Expresiones de la cara para los personajes 3D (Fiesta y Arena): parpadeo, cejas, ojos ^ ^, > <, espiral, lágrimas y bocas.
// Los modelos traen la cara pintada en la textura. Aquí se pegan sobre ojos y boca unos «parches» que siguen la forma de la cabeza
// (medidos con tools/caras-medir.html → img/fiesta/caras.json e img/arena3d/caras.json). Con el parche apagado se ve la cara original;
// para cada gesto se pinta el párpado del color de la piel y encima el dibujo (estilo anime).
// localStorage.kCaras = '0' lo apaga.
(() => {
  const K = window.K = window.K || {}; const T = () => window.THREE;
  const C = K.CARA = { on: localStorage.kCaras !== '0' };
  const DATA = {}; C.load = (set) => DATA[set] || (DATA[set] = fetch(set === 'arena' ? 'img/arena3d/caras.json' : 'img/fiesta/caras.json').then(r => r.ok ? r.json() : null).catch(() => null));
  // estados de los ojos (celdas del atlas) y de la boca
  const E = { open: 0, half: 1, closed: 2, happy: 3, hurt: 4, dizzy: 5, sad: 6, angry: 7, wow: 8, focus: 9, star: 10, cry: 11, drawn: 12 };
  const M = { none: 0, smile: 1, o: 2, frown: 3, wavy: 4, grit: 5, cat: 6, wail: 7 };
  // gesto → [ojos, boca]
  const MOOD = { idle: [0, 0], happy: [3, 1], win: [10, 1], hurt: [4, 5], dizzy: [5, 4], sad: [6, 3], cry: [11, 7], wow: [8, 2], angry: [7, 5], focus: [9, 0], effort: [9, 5], sleep: [2, 0], smile: [0, 6] };
  // personajes que ya tienen los ojos cerrados en la textura (el monje): sus gestos
  const MOOD_CLOSED = { idle: [0, 0], happy: [0, 1], win: [3, 1], hurt: [4, 5], dizzy: [5, 4], sad: [11, 3], cry: [11, 7], wow: [12, 2], angry: [7, 5], focus: [0, 0], effort: [0, 5], sleep: [0, 0], smile: [0, 1] };
  // animación → gesto (y cuánto dura si no se dice)
  C.ACT = { cheer: 'happy', banzai: 'happy', fist: 'win', dance: 'happy', wave: 'smile', bow: 'smile', spin: 'happy', dizzy: 'dizzy', fall: 'hurt', hurt: 'hurt', punch: 'effort', throw: 'effort', push: 'effort', push2: 'effort', shiko: 'effort', squat: 'focus', jump: 'focus' };
  const EC = 4, ER = 4, MC = 4, MR = 2; // celdas del atlas
  const hex = (c) => { const n = parseInt((c || '#c0c0c0').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
  const shade = (c, k) => { const [r, g, b] = hex(c); return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`; };
  const lumi = (c) => { const [r, g, b] = hex(c); return (.299 * r + .587 * g + .114 * b) / 255; };
  // dibuja un ojo en su celda. Unidades: radio horizontal del ojo = 1, vertical = q; x+ = hacia la nariz
  const drawEye = (g, st, skin, line, q) => {
    const L = (f, tl = 0, tr = 0) => { // párpado: cubre desde arriba hasta la fracción f (0..1) del ojo, con inclinación (tl lado de afuera, tr lado de la nariz)
      g.save(); g.beginPath(); const R = 1.3, top = -q * R - .3, y = (x) => -q * R + 2 * q * R * Math.min(1.08, f + (x < 0 ? -x * tl : x * tr));
      g.moveTo(-R - .2, top); g.lineTo(R + .2, top); for (let i = 20; i >= 0; i--) { const x = -R - .2 + (2 * R + .4) * i / 20; g.lineTo(x, y(x)); } g.closePath(); g.clip();
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, rgba(skin, 1)); gr.addColorStop(.76, rgba(skin, 1)); gr.addColorStop(.9, rgba(skin, .7)); gr.addColorStop(1, rgba(skin, 0));
      g.save(); g.scale(1, q); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore();
      // sombrita del párpado (le da volumen)
      if (f < 1) { g.strokeStyle = rgba('#000000', .12); g.lineWidth = .14; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -1.02 + 2.04 * i / 20; const yy = y(x) - .05; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      g.restore(); return y; };
    const lw = (w) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = line; };
    const curve = (x0, y0, cx, cy, x1, y1, w) => { lw(w); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
    const brow = (x0, y0, x1, y1, bend = 0, w = .2) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - bend; lw(w); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke(); };
    const lashLine = (y, w = .15) => { lw(w); g.beginPath(); for (let i = 0; i <= 16; i++) { const x = -.98 + 1.96 * i / 16; const yy = y(x); i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); };
    const closedArc = (down = 1, w = .17) => { curve(-.95, .05 * q, 0, (down ? .55 : -.5) * q, .95, .05 * q, w); };
    const star = (x, y, s) => { g.save(); g.translate(x, y); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 6; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? s * .28 : s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); };
    const tear = () => { const gr = g.createLinearGradient(0, .3 * q, 0, 1.6 * q); gr.addColorStop(0, 'rgba(120,190,255,.95)'); gr.addColorStop(1, 'rgba(120,190,255,.35)'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(.05, .35 * q); g.quadraticCurveTo(.45, .3 * q, .62, .4 * q); g.lineTo(.55, 1.6 * q); g.lineTo(.12, 1.6 * q); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(.2, .55 * q, .08, .7 * q); };
    switch (st) {
      case 1: { const y = L(.5); lashLine(y); break; }
      case 2: L(1); closedArc(1); curve(-.95, .05 * q, -1.15, -.05 * q, -1.25, -.2 * q, .1); break;
      case 3: L(1); curve(-.92, .38 * q, 0, -.62 * q, .92, .38 * q, .22); brow(-.9, -1.75 * q, .85, -1.85 * q, .25 * q, .16); break;
      case 4: L(1); lw(.21); g.beginPath(); g.moveTo(-.62, -.6 * q); g.lineTo(.55, 0); g.lineTo(-.62, .6 * q); g.stroke(); brow(-1, -1.35 * q, .9, -1.8 * q, -.05, .18); break;
      case 5: { L(1); lw(.13); g.beginPath(); const n = 70; for (let i = 0; i <= n; i++) { const t = i / n, a = t * Math.PI * 5, r = .1 + .85 * t; const x = Math.cos(a) * r, yy = Math.sin(a) * r * q; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); break; }
      case 6: { const y = L(.3, .55, -.15); lashLine(y, .13); brow(-1.05, -1.25 * q, .9, -1.95 * q, -.12 * q, .19); break; }
      case 7: { const y = L(.28, -.15, .6); lashLine(y, .15); brow(-1.05, -1.95 * q, .95, -1.2 * q, .08 * q, .24); break; }
      case 8: brow(-.9, -1.9 * q, .9, -1.9 * q, .55 * q, .15); break;
      case 9: { const y = L(.34); lashLine(y); brow(-1.05, -1.7 * q, .92, -1.4 * q, 0, .2); break; }
      case 10: brow(-.9, -1.85 * q, .9, -1.85 * q, .4 * q, .15); star(.28, -.3 * q, .55); star(-.38, .32 * q, .3); break;
      case 11: L(1); closedArc(1, .19); tear(); brow(-1.05, -1.25 * q, .9, -1.9 * q, -.1 * q, .18); break;
      case 12: { L(1); g.save(); g.scale(1, q); const gr = g.createRadialGradient(-.15, -.2, .05, 0, 0, .75); gr.addColorStop(0, '#4a3328'); gr.addColorStop(1, '#140c0a'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, .05, .56, .7, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(.18, -.22, .19, 0, 7); g.fill(); g.beginPath(); g.arc(-.2, .3, .09, 0, 7); g.fill(); g.restore(); brow(-.9, -1.9 * q, .9, -1.9 * q, .5 * q, .15); break; }
    } };
  // dibuja la boca. Unidades: radio de la boca r = 1; (w0, w1) = tamaño de la boca original que hay que tapar
  const drawMouth = (g, st, skin, line, w0, w1) => {
    const cover = () => { const rx = Math.max(.55, w0 * 1.3 + .12), ry = Math.max(.4, w1 * 1.45 + .14); g.save(); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, rgba(skin, 1)); gr.addColorStop(.78, rgba(skin, 1)); gr.addColorStop(1, rgba(skin, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    const lw = (w) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = line; };
    const IN = '#5a1820', TONG = '#ef7d8a', s = Math.max(.75, Math.min(1.25, w0 * 1.1));
    const mouthFill = (path, tongue) => { g.save(); path(); g.fillStyle = IN; g.fill(); g.clip(); if (tongue) { g.fillStyle = TONG; g.beginPath(); g.ellipse(tongue[0], tongue[1], tongue[2], tongue[3], 0, 0, 7); g.fill(); } g.restore(); lw(.07); path(); g.stroke(); };
    if (!st) return; cover(); g.save(); g.scale(s, s);
    switch (st) {
      case 1: mouthFill(() => { g.beginPath(); g.moveTo(-.62, -.18); g.quadraticCurveTo(0, -.05, .62, -.18); g.quadraticCurveTo(.5, .62, 0, .66); g.quadraticCurveTo(-.5, .62, -.62, -.18); g.closePath(); }, [0, .55, .34, .2]); break;
      case 2: mouthFill(() => { g.beginPath(); g.ellipse(0, .08, .24, .32, 0, 0, 7); }, [0, .3, .16, .1]); break;
      case 3: lw(.12); g.beginPath(); g.moveTo(-.48, .22); g.quadraticCurveTo(0, -.26, .48, .22); g.stroke(); break;
      case 4: { lw(.1); g.beginPath(); for (let i = 0; i <= 30; i++) { const x = -.6 + 1.2 * i / 30, y = Math.sin(i / 30 * Math.PI * 5) * .1 + .05; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); break; }
      case 5: { const p = () => { g.beginPath(); g.moveTo(-.58, -.18); g.lineTo(.58, -.18); g.quadraticCurveTo(.66, .1, .52, .28); g.lineTo(-.52, .28); g.quadraticCurveTo(-.66, .1, -.58, -.18); g.closePath(); };
        p(); g.fillStyle = '#fbfbf6'; g.fill(); lw(.06); g.beginPath(); g.moveTo(-.6, .05); g.lineTo(.6, .05); for (const x of [-.3, 0, .3]) { g.moveTo(x, -.17); g.lineTo(x, .27); } g.stroke(); lw(.08); p(); g.stroke(); break; }
      case 6: lw(.09); g.beginPath(); g.moveTo(-.48, -.02); g.quadraticCurveTo(-.24, .3, 0, 0); g.quadraticCurveTo(.24, .3, .48, -.02); g.stroke(); break;
      case 7: mouthFill(() => { g.beginPath(); g.moveTo(-.4, -.25); g.quadraticCurveTo(0, -.38, .4, -.25); g.quadraticCurveTo(.55, .5, 0, .6); g.quadraticCurveTo(-.55, .5, -.4, -.25); g.closePath(); }, [0, .48, .26, .15]); break;
    }
    g.restore(); };
  const atlases = new Map();
  // atlas de un personaje: ojos (EC×ER celdas) y boca (MC×MR)
  const atlas = (key, d, box) => { if (atlases.has(key)) return atlases.get(key); const TH = T();
    const e0 = d.eyes[0], rx = (d.eyes[0].r[0] + d.eyes[1].r[0]) / 2, ry = (d.eyes[0].r[1] + d.eyes[1].r[1]) / 2;
    const skin = d.eyes.map(e => e.skin)[0], line = d.line || (lumi(skin) < .3 ? '#ececf2' : '#2a1914');
    const cw = 128, chh = Math.round(cw * (box.et + box.eb) * ry / (2 * box.ex * rx)), ch = Math.max(48, Math.min(256, chh));
    const cv = document.createElement('canvas'); cv.width = cw * EC; cv.height = ch * ER; const g = cv.getContext('2d');
    const s = cw / (2 * box.ex), q = (ch / (box.et + box.eb)) / s; // px por radio horizontal; q = radio vertical en esas unidades
    for (let st = 1; st < EC * ER; st++) { const cx = (st % EC) * cw, cy = Math.floor(st / EC) * ch; g.save(); g.beginPath(); g.rect(cx, cy, cw, ch); g.clip(); g.translate(cx + cw / 2, cy + ch * box.et / (box.et + box.eb)); g.scale(s, s); drawEye(g, st, skin, line, q); g.restore(); }
    const tex = new TH.CanvasTexture(cv); tex.colorSpace = TH.SRGBColorSpace; tex.repeat.set(1 / EC, 1 / ER);
    let mt = null; if (d.mouth) { const mw = 128, mh = Math.round(mw * (box.mt + box.mb) / (2 * box.mx)), mc = document.createElement('canvas'); mc.width = mw * MC; mc.height = mh * MR; const h = mc.getContext('2d'), ms = mw / (2 * box.mx);
      for (let st = 1; st < MC * MR; st++) { const cx = (st % MC) * mw, cy = Math.floor(st / MC) * mh; h.save(); h.beginPath(); h.rect(cx, cy, mw, mh); h.clip(); h.translate(cx + mw / 2, cy + mh * box.mt / (box.mt + box.mb)); h.scale(ms, ms); drawMouth(h, st, d.mouth.skin || skin, line, d.mouth.w[0], d.mouth.w[1]); h.restore(); }
      mt = new TH.CanvasTexture(mc); mt.colorSpace = TH.SRGBColorSpace; mt.repeat.set(1 / MC, 1 / MR); }
    const a = { tex, mt, cv }; atlases.set(key, a); return a; };
  // geometría del parche (rejilla medida), en el espacio del hueso/objeto al que se pega
  const patch = (pts, G, inv, nrm, eps, mirror) => { const TH = T(), n = (G + 1) * (G + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), V = new TH.Vector3();
    for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const q = j * (G + 1) + i; V.set(pts[q * 3], pts[q * 3 + 1], pts[q * 3 + 2]).addScaledVector(nrm, eps).applyMatrix4(inv); pos.set([V.x, V.y, V.z], q * 3); uv.set([mirror ? 1 - i / G : i / G, 1 - j / G], q * 2); }
    const idx = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = j * (G + 1) + i, b = a + 1, c = a + G + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  // pega la cara a un modelo. root: escena del modelo recién cargada (sin padre, sin escalar); bone: hueso de la cabeza (o null = el propio root)
  // opt: {set:'fiesta'|'arena', key, size (alto del modelo), closed}
  C.attach = (root, bone, d, box, G, opt = {}) => { const TH = T(); if (!C.on || !d || !d.eyes || !TH) return null;
    try { if (bone) root.updateMatrixWorld(true);
      // hueso que de verdad mueve esa parte de la cara: el de más peso en el vértice más cercano (la cara a veces va en «headfront», no en «Head»)
      const boneAt = (c) => { if (!bone) return root; let best = null, bd = 1e9; const V = new TH.Vector3();
        root.traverse(o => { if (!o.isSkinnedMesh) return; const P = o.geometry.attributes.position, SI = o.geometry.attributes.skinIndex, SW = o.geometry.attributes.skinWeight; if (!P || !SI) return;
          for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const d = V.distanceToSquared(c); if (d < bd) { let w = -1, b = 0; for (let j = 0; j < 4; j++) { const ww = SW.getComponent(i, j); if (ww > w) { w = ww; b = SI.getComponent(i, j); } } bd = d; best = o.skeleton.bones[b]; } } });
        return best || bone; };
      // sin huesos (Arena): los puntos ya están en el espacio del modelo, el parche va directo en él (sirve aunque ya esté escalado)
      const parOf = (pp) => { if (!bone) return { par: root, inv: new TH.Matrix4() }; const b = boneAt(new TH.Vector3(...pp.c)); return { par: b, inv: new TH.Matrix4().copy(b.matrixWorld).invert() }; };
      const A = atlas(opt.key, d, box), eps = (opt.size || 1) * .0035, meshes = [];
      const mk = (pp, tex, mirror) => { const { par, inv } = parOf(pp); const t = tex.clone(); t.needsUpdate = true; const mat = new TH.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .85, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
        if (pp.tint) mat.color.set(pp.tint); const me = new TH.Mesh(patch(pp.g, G, inv, new TH.Vector3(...pp.n), eps, mirror), mat); me.renderOrder = 3; me.frustumCulled = false; me.visible = false; me.userData.cara = 1; me._c0 = mat.color.clone(); par.add(me); meshes.push(me); return me; };
      const sk0 = hex(d.eyes[0].skin), tint = (c) => { const v = hex(c); return new TH.Color(...v.map((x, i) => Math.min(1.25, (x + 4) / (sk0[i] + 4)))); };
      const eyes = d.eyes.map((e, i) => mk(Object.assign({}, e, { tint: i ? tint(e.skin) : null }), A.tex, i === 1)), mouth = d.mouth && A.mt ? mk(d.mouth, A.mt, false) : null;
      let MO = d.closed || opt.closed ? MOOD_CLOSED : MOOD; if (d.smiley) { MO = Object.assign({}, MO); for (const n of ['happy', 'win', 'smile']) MO[n] = [MO[n][0], 0]; } // ya sonríe con la boca abierta: se queda su boca
      let es = -1, ms = -1, mood = 'idle', until = 0, hold = 'idle', blinkAt = performance.now() + 1500 + Math.random() * 3000, blinkT = -1, dbl = 0;
      const show = (e, m) => { if (e !== es) { es = e; eyes.forEach(me => { me.visible = e > 0; me.material.map.offset.set((e % EC) / EC, 1 - (Math.floor(e / EC) + 1) / ER); }); }
        if (mouth && m !== ms) { ms = m; mouth.visible = m > 0; mouth.material.map.offset.set((m % MC) / MC, 1 - (Math.floor(m / MC) + 1) / MR); } };
      const ctl = { meshes,
        // gesto por un rato (secs) o fijo (secs = 0 → se queda hasta otro gesto fijo)
        set: (n, secs) => { if (!MO[n]) n = 'idle'; if (secs === 0) { hold = n; if (performance.now() > until) mood = n; } else { mood = n; until = performance.now() + 1000 * (secs || 1.6); } },
        act: (n, secs) => { const m = C.ACT[n]; if (m) ctl.set(m, secs || (n === 'jump' ? .7 : n === 'fall' ? 2.2 : n === 'dizzy' ? 2.2 : 1.8)); },
        tick: (dt, auto) => { const now = performance.now(); if (now > until && mood !== hold) mood = hold; let cur = mood; if (auto && now > until) cur = auto;
          let [e, m] = MO[cur] || MO.idle;
          // parpadeo natural (solo con los ojos abiertos)
          if (e === 0 && !(d.closed || opt.closed)) { if (blinkT < 0 && now > blinkAt) { blinkT = now; } if (blinkT >= 0) { const t = now - blinkT; e = t < 45 ? 1 : t < 105 ? 2 : t < 160 ? 1 : 0; if (t >= 160) { blinkT = -1; if (!dbl && Math.random() < .18) { dbl = 1; blinkAt = now + 120; } else { dbl = 0; blinkAt = now + 2200 + Math.random() * 3800; } } } }
          else if (e === 9 || e === 1) blinkT = -1;
          show(e, m); },
        mood: () => mood,
        dispose: () => meshes.forEach(me => { me.parent && me.parent.remove(me); me.geometry.dispose(); me.material.map.dispose(); me.material.dispose(); }) };
      show(0, 0); return ctl; } catch (e) { console.warn('caras', e); return null; } };
  // Fiesta: personaje k con su hueso de la cabeza
  C.fiesta = async (k, root) => { if (!C.on) return null; const D = await C.load('fiesta'); const d = D && D.pj && D.pj[k]; if (!d) return null;
    let hb = null; root.traverse(o => { if (!hb && o.isBone && /^head$/i.test(o.name)) hb = o; }); if (!hb) return null;
    return C.attach(root, hb, d, D.box, D.G, { key: 'fz:' + k, size: 1, closed: d.closed }); };
  // Arena: criatura (especie+forma) sin huesos: la cara va pegada al modelo
  C.arena = async (k, root) => { if (!C.on) return null; const D = await C.load('arena'); const d = D && D.m && D.m[k]; if (!d) return null;
    return C.attach(root, null, d, D.box, D.G, { key: 'ar:' + k, size: d.h || 1 }); };
  C.E = E; C.M = M; C.MOOD = MOOD; C._draw = { drawEye, drawMouth, atlas };
})();
