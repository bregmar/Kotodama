// Kotodama: figura 3D "inflada" a partir del dibujo de cada criatura (gira 360° con el dedo)
(function () {
  const cache = new Map();
  // malla con volumen: frente y espalda abombados según la distancia al borde del dibujo
  const buildGeo = (img) => {
    const T = window.THREE, N = 160, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'); g.drawImage(img, 0, 0, N, N); const px = g.getImageData(0, 0, N, N).data;
    const inside = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) inside[i] = px[i * 4 + 3] > 40 ? 1 : 0;
    // distancia al borde (dos pasadas, aproximación chamfer)
    const d = new Float32Array(N * N); for (let i = 0; i < N * N; i++) d[i] = inside[i] ? 1e9 : 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (!d[i]) continue; let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 1); if (y > 0) v = Math.min(v, d[i - N] + 1); if (x > 0 && y > 0) v = Math.min(v, d[i - N - 1] + 1.414); if (x < N - 1 && y > 0) v = Math.min(v, d[i - N + 1] + 1.414); d[i] = v; }
    for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) { const i = y * N + x; if (!d[i]) continue; let v = d[i];
      if (x < N - 1) v = Math.min(v, d[i + 1] + 1); if (y < N - 1) v = Math.min(v, d[i + N] + 1); if (x < N - 1 && y < N - 1) v = Math.min(v, d[i + N + 1] + 1.414); if (x > 0 && y < N - 1) v = Math.min(v, d[i + N - 1] + 1.414); d[i] = v; }
    let mx = 1; for (let i = 0; i < N * N; i++) if (d[i] < 1e8) mx = Math.max(mx, d[i]);
    const hAt = (x, y) => { x = Math.max(0, Math.min(N - 1, x)); y = Math.max(0, Math.min(N - 1, y)); const v = d[y * N + x]; return v >= 1e8 ? 0 : Math.pow(Math.max(0, v - 1) / mx, .55) * 0.42; };
    const ins = (x, y) => inside[y * N + x] === 1;
    const mk = (sign) => { const geo = new T.PlaneGeometry(2, 2, N - 1, N - 1), p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) { const x = k % N, y = Math.floor(k / N); p.setZ(k, sign * hAt(x, y)); }
      // solo los cuadros con las 4 esquinas dentro del dibujo: borde cerrado, sin huecos
      const idx = [];
      for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { if (!(ins(x, y) && ins(x + 1, y) && ins(x, y + 1) && ins(x + 1, y + 1))) continue;
        const a = y * N + x, b = a + 1, c = a + N, d = c + 1; if (sign > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
      geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
    return [mk(1), mk(-1)];
  };
  // modelos 3D reales (GLB) cuando existen: img/arena3d/{especie}{forma}.glb, listados en img/arena3d/lista.json
  let lista = null; const glbs = new Map();
  const listaP = () => lista || (lista = fetch('img/arena3d/lista.json').then(r => r.ok ? r.json() : []).then(a => new Set(a)).catch(() => new Set()));
  // hacia dónde mira cada figura 3D (grados, + = hacia su derecha) cuando la vemos de frente; se corrige para que quede de cara
  K.YAW = {"ajolo0":45,"alci0":45,"alci5":45,"alpi4":45,"anka0":-45,"anka1":-45,"aurora2":90,"baghi0":45,"baghi1":45,"baghi4":45,"fenni0":-45,"fenni1":-45,"fenni2":-60,"haetae5":45,"hoo0":60,"hoo1":45,"jagu4":30,"jagu5":45,"kangu1":30,"kangu2":45,"kirin5":75,"kiwi0":60,"komo0":60,"koral0":-45,"linci0":-45,"lundi0":75,"lundi1":75,"lundi2":75,"lundi3":75,"lundi4":75,"manti0":-45,"manti1":-45,"mayu0":-30,"mayu1":45,"mayu3":45,"mayu4":60,"nessi0":45,"nessi3":45,"pandi0":60,"pandi1":-60,"pegi3":-30,"pegi5":45,"quirqui0":-45,"quirqui1":-30,"quirqui2":-30,"quirqui3":-30,"quirqui4":-30,"rai3":30,"rino0":-30,"rino1":-30,"rino2":-30,"rino3":-30,"rino4":90,"takhi5":60,"vesu0":-30,"vesu1":-30,"vesu2":-30,"vesu3":-30,"vesu4":-45};
  // Los modelos de Tripo traen casi siempre una «lámina» delgada bajo los pies (la sombra del dibujo convertida en malla):
  // en la Arena se veía como una mancha blanca. Se busca la lámina (caras hacia arriba con su cara hacia abajo justo debajo,
  // en el 12 % de abajo) y desde ahí se recorre toda la malla conectada que quede dentro de su grosor. Lo que sube más (pies,
  // patas, cola) se queda.
  K.stripBase = (root) => {
    const T = window.THREE; root.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(root), H = bx.max.y - bx.min.y; if (!(H > 0)) return 0;
    const N = 64, sx = (bx.max.x - bx.min.x) || 1, sz = (bx.max.z - bx.min.z) || 1, cell = (x, z) => Math.min(N - 1, Math.max(0, Math.floor((x - bx.min.x) / sx * N))) * N + Math.min(N - 1, Math.max(0, Math.floor((z - bx.min.z) / sz * N)));
    const band = bx.min.y + H * .12, gap = H * .02; let total = 0;
    root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      const geo = o.geometry, pa = geo.attributes.position, ix = geo.index, nv = pa.count, nt = (ix ? ix.count : nv) / 3, V = (j) => ix ? ix.getX(j) : j;
      // vértices soldados (las costuras de UV duplican vértices)
      const q = new Map(), wid = new Int32Array(nv), wy = new Float32Array(nv), v = new T.Vector3();
      for (let i = 0; i < nv; i++) { const k = Math.round(pa.getX(i) * 1e4) + ',' + Math.round(pa.getY(i) * 1e4) + ',' + Math.round(pa.getZ(i) * 1e4); if (!q.has(k)) q.set(k, q.size); wid[i] = q.get(k); v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); wy[i] = v.y; }
      const tri = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
      for (let t = 0; t < nt; t++) { const i0 = V(t * 3), i1 = V(t * 3 + 1), i2 = V(t * 3 + 2), y1 = Math.max(wy[i0], wy[i1], wy[i2]); if (y1 > band) continue;
        a.fromBufferAttribute(pa, i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(pa, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(pa, i2).applyMatrix4(o.matrixWorld);
        b.sub(a); c.sub(a); b.cross(c); const L = b.length() || 1e-12; a.fromBufferAttribute(pa, i0).applyMatrix4(o.matrixWorld);
        const cy = (wy[i0] + wy[i1] + wy[i2]) / 3; v.fromBufferAttribute(pa, i1).applyMatrix4(o.matrixWorld); const cx = (a.x + v.x) / 2, cz = (a.z + v.z) / 2;
        tri.push({ t, w: [wid[i0], wid[i1], wid[i2]], y: cy, y1, ny: b.y / L, k: cell(cx, cz) }); }
      const dn = new Map(); tri.forEach(r => { if (r.ny < -.8) (dn.get(r.k) || dn.set(r.k, []).get(r.k)).push(r); });
      const seeds = []; tri.forEach(r => { if (r.ny <= .8) return; const ds = dn.get(r.k); if (ds && ds.some(d => d.y <= r.y + 1e-6 && r.y - d.y < gap)) seeds.push(r); });
      if (seeds.length < 20) return; // sin lámina: son detalles del modelo
      const ys = seeds.map(r => r.y1).sort((x, y) => x - y), top = ys[Math.floor(ys.length * .95)] + H * .006;
      // recorrido por vértices compartidos, solo dentro del grosor de la lámina
      const byV = new Map(); tri.forEach(r => { if (r.y1 <= top) r.w.forEach(w => (byV.get(w) || byV.set(w, []).get(w)).push(r)); });
      const st = seeds.filter(r => r.y1 <= top); st.forEach(r => { r.kill = 1; });
      while (st.length) { const r = st.pop(); r.w.forEach(w => (byV.get(w) || []).forEach(n => { if (!n.kill) { n.kill = 1; st.push(n); } })); }
      tri.forEach(r => { if (!r.kill && r.y1 <= top && Math.abs(r.ny) > .6) r.kill = 1; }); // migajas sueltas de la misma lámina
      // pedacitos sueltos dentro del grosor de la lámina que no tocan el cuerpo
      const hiV = new Set(); for (let t = 0; t < nt; t++) { const i0 = V(t * 3), i1 = V(t * 3 + 1), i2 = V(t * 3 + 2); if (Math.max(wy[i0], wy[i1], wy[i2]) > top) { hiV.add(wid[i0]); hiV.add(wid[i1]); hiV.add(wid[i2]); } }
      tri.forEach(r => { if (r.kill || r.y1 > top || r.seen) return; const comp = [r], stk = [r]; r.seen = 1; let touch = false;
        while (stk.length) { const x = stk.pop(); x.w.forEach(w => { if (hiV.has(w)) touch = true; (byV.get(w) || []).forEach(n => { if (!n.seen && !n.kill) { n.seen = 1; comp.push(n); stk.push(n); } }); }); }
        if (!touch) comp.forEach(n => { n.kill = 1; }); });
      // y piezas sueltas enteras que no suben del 6 % de abajo (restos de la base separados del cuerpo)
      { const par = new Int32Array(q.size).map((_, i) => i), f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
        for (let t = 0; t < nt; t++) { const r0 = f(wid[V(t * 3)]); par[f(wid[V(t * 3 + 1)])] = r0; par[f(wid[V(t * 3 + 2)])] = r0; }
        const hy = new Map(); for (let t = 0; t < nt; t++) for (let j = 0; j < 3; j++) { const i = V(t * 3 + j), r0 = f(wid[i]); hy.set(r0, Math.max(hy.get(r0) ?? -1e9, wy[i])); }
        const lowC = bx.min.y + H * .06; tri.forEach(r => { if (!r.kill && hy.get(f(r.w[0])) <= lowC) r.kill = 1; }); }
      const del = new Set(tri.filter(r => r.kill).map(r => r.t)); if (!del.size) return; const keep = [];
      for (let t = 0; t < nt; t++) { if (del.has(t)) continue; keep.push(V(t * 3), V(t * 3 + 1), V(t * 3 + 2)); }
      geo.setIndex(keep); const bb = new T.Box3(); keep.forEach(i => bb.expandByPoint(v.fromBufferAttribute(pa, i)));
      geo.boundingBox = bb; geo.boundingSphere = bb.getBoundingSphere(new T.Sphere()); total += del.size; });
    return total;
  };
  K.glbFor = async (src) => {
    const m = /arena\/([a-z]+\d)\.webp/.exec(src || ''); const T = window.THREE; if (!m || !T || !T.GLTFLoader) return null;
    const set = await listaP(); if (!set.has(m[1])) return null;
    if (!glbs.has(m[1])) glbs.set(m[1], new Promise((res) => { const L = new T.GLTFLoader(); if (T.MeshoptDecoder) L.setMeshoptDecoder(T.MeshoptDecoder);
      L.load('img/arena3d/' + m[1] + '.glb', g => { try { K.stripBase(g.scene); } catch (e) { } g.scene.userData.yaw = (K.YAW[m[1]] || 0) * Math.PI / 180; res(g.scene); }, undefined, () => res(null)); }));
    return glbs.get(m[1]);
  };
  const load = (src) => { if (cache.has(src)) return cache.get(src);
    const pr = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); cache.set(src, pr); return pr; };
  // monta la figura dentro de .ar-pic; devuelve {setRot(deg), dispose()}
  K.figure3D = async (pic) => {
    const T = window.THREE, img = pic.querySelector('img'); if (!T || !img) return null;
    const src = img.currentSrc || img.src;
    const glb = await K.glbFor(src);
    let im;
    if (!glb) { try { im = await load(src); } catch (e) { return null; } }
    if (!pic.isConnected) return null;
    const w = pic.clientWidth || 260, h = pic.clientHeight || 260; if (w < 40) return null;
    let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h); r.setClearColor(0, 0);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, w / h, .1, 50); cam.position.set(0, 0, 4.4);
    sc.add(new T.AmbientLight(0xffffff, 1.6)); const dl = new T.DirectionalLight(0xffffff, 1.5); dl.position.set(1.5, 2, 3); sc.add(dl);
    const dl2 = new T.DirectionalLight(0xbfd8ff, .8); dl2.position.set(-2, 1, -3); sc.add(dl2);
    const disp = []; let soft = null;
    const grp = new T.Group(); sc.add(grp);
    if (glb) {
      const m = glb.clone(true), bx = new T.Box3().setFromObject(m), sz = new T.Vector3(), ct = new T.Vector3(); bx.getSize(sz); bx.getCenter(ct);
      const k = 2 / Math.max(sz.x, sz.y, sz.z || 1e-3);
      m.position.set(-ct.x * k, -ct.y * k, -ct.z * k); m.scale.setScalar(k);
      const pv = new T.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(m); grp.add(pv);
      // El clon de la escena comparte materiales. Cada figura necesita su
      // propio pulso, también las legendarias, sin modificar el modelo base.
      const copia = mat => {
        const mt = mat.clone(); disp.push(mt);
        if (pic.classList.contains('leg') && mt.metalness !== undefined) {
          mt.metalness = Math.max(mt.metalness, .45); mt.roughness = Math.min(mt.roughness, .4);
        }
        return mt;
      };
      m.traverse(o => { if (o.isMesh && o.material) o.material = Array.isArray(o.material) ? o.material.map(copia) : copia(o.material); });
      soft = K.softBody ? K.softBody(pv, true) : null;
      if (soft) { soft.uBase.value = -sz.y * k / 2; soft.uH.value = sz.y * k; }
    } else {
      if (window.ARENA?.figuraLimpia) im = window.ARENA.figuraLimpia(im);
      const tc = document.createElement('canvas'); tc.width = tc.height = 512; { const g2 = tc.getContext('2d'); for (const r of [12, 8, 5, 3, 1]) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) g2.drawImage(im, dx, dy, 512, 512); g2.drawImage(im, 0, 0, 512, 512); } const tex = new T.CanvasTexture(tc); if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
      const [gf, gb] = buildGeo(im);
      const mf = new T.MeshStandardMaterial({ map: tex, roughness: .55, metalness: pic.classList.contains('leg') ? .35 : .05 });
      const mb = new T.MeshStandardMaterial({ map: tex, roughness: .7, metalness: .05, color: 0xb8b8c8 });
      grp.add(new T.Mesh(gf, mf), new T.Mesh(gb, mb)); disp.push(gf, gb, tex, mf, mb);
    }
    const cvs = r.domElement; cvs.className = 'fig3d'; pic.appendChild(cvs); img.style.visibility = 'hidden';
    pic.classList.add('conModelo');
    const gesto = { ph: 0, c: { f: Number(img.src.match(/(\d)\.webp$/)?.[1]) || 0 } };
    let rot = 0, dead = false, last = performance.now();
    const draw = now => {
      if (dead) return;
      const dt = Math.min(.08, (now - last) / 1000); last = now;
      const aire = K.pulsoArena ? K.pulsoArena(gesto, dt) : 0;
      if (soft) { soft.uT.value = now / 1000; soft.uAire.value = aire; }
      else { grp.scale.setScalar(1 + .016 * aire); grp.position.y = .016 * aire; }
      grp.rotation.y = rot * Math.PI / 180;
      r.render(sc, cam); requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    const obs = new MutationObserver(() => { if (!document.body.contains(pic)) { dead = true; obs.disconnect(); try { r.dispose(); r.forceContextLoss && r.forceContextLoss(); } catch (e) { } disp.forEach(x => x.dispose()); } });
    obs.observe(document.body, { childList: true, subtree: true });
    return { setRot: (d) => { rot = d; } };
  };
})();
