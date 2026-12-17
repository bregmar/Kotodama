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
  K.glbFor = async (src) => {
    const m = /arena\/([a-z]+\d)\.webp/.exec(src || ''); const T = window.THREE; if (!m || !T || !T.GLTFLoader) return null;
    const set = await listaP(); if (!set.has(m[1])) return null;
    if (!glbs.has(m[1])) glbs.set(m[1], new Promise((res) => { const L = new T.GLTFLoader(); if (T.MeshoptDecoder) L.setMeshoptDecoder(T.MeshoptDecoder);
      L.load('img/arena3d/' + m[1] + '.glb', g => { g.scene.userData.yaw = (K.YAW[m[1]] || 0) * Math.PI / 180; res(g.scene); }, undefined, () => res(null)); }));
    return glbs.get(m[1]);
  };
  const load = (src) => { if (cache.has(src)) return cache.get(src);
    const pr = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); cache.set(src, pr); return pr; };
  // monta la figura dentro de .ar-pic; devuelve {setRot(deg), dispose()}
  K.figure3D = async (pic) => {
    const T = window.THREE, img = pic.querySelector('img'); if (!T || !img) return null;
    let im; try { im = await load(img.currentSrc || img.src); } catch (e) { return null; }
    const w = pic.clientWidth || 260, h = pic.clientHeight || 260; if (w < 40) return null;
    let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h); r.setClearColor(0, 0);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, w / h, .1, 50); cam.position.set(0, 0, 4.4);
    sc.add(new T.AmbientLight(0xffffff, 1.6)); const dl = new T.DirectionalLight(0xffffff, 1.5); dl.position.set(1.5, 2, 3); sc.add(dl);
    const dl2 = new T.DirectionalLight(0xbfd8ff, .8); dl2.position.set(-2, 1, -3); sc.add(dl2);
    const tc = document.createElement('canvas'); tc.width = tc.height = 512; { const g2 = tc.getContext('2d'); for (const r of [12, 8, 5, 3, 1]) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) g2.drawImage(im, dx, dy, 512, 512); g2.drawImage(im, 0, 0, 512, 512); } const tex = new T.CanvasTexture(tc); if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    const disp = []; let soft = null;
    const glb = await K.glbFor(img.currentSrc || img.src), grp = new T.Group(); sc.add(grp);
    if (glb) {
      const m = glb.clone(true), bx = new T.Box3().setFromObject(m), sz = new T.Vector3(), ct = new T.Vector3(); bx.getSize(sz); bx.getCenter(ct);
      const k = 2 / Math.max(sz.x, sz.y, sz.z || 1e-3); m.position.set(-ct.x * k, -ct.y * k, -ct.z * k); m.scale.setScalar(k); const pv = new T.Group(); pv.rotation.y = -Math.PI / 2 - (glb.userData.yaw || 0); pv.add(m); grp.add(pv); soft = K.softBody ? K.softBody(pv) : null; if (soft) { soft.uBase.value = -sz.y * k / 2; soft.uH.value = sz.y * k; }
      if (pic.classList.contains('leg')) m.traverse(o => { if (o.material && o.material.metalness !== undefined) { o.material = o.material.clone(); o.material.metalness = Math.max(o.material.metalness, .45); o.material.roughness = Math.min(o.material.roughness, .4); disp.push(o.material); } });
    } else {
      const tc = document.createElement('canvas'); tc.width = tc.height = 512; { const g2 = tc.getContext('2d'); for (const r of [12, 8, 5, 3, 1]) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) g2.drawImage(im, dx, dy, 512, 512); g2.drawImage(im, 0, 0, 512, 512); } const tex = new T.CanvasTexture(tc); if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
      const [gf, gb] = buildGeo(im);
      const mf = new T.MeshStandardMaterial({ map: tex, roughness: .55, metalness: pic.classList.contains('leg') ? .35 : .05 });
      const mb = new T.MeshStandardMaterial({ map: tex, roughness: .7, metalness: .05, color: 0xb8b8c8 });
      grp.add(new T.Mesh(gf, mf), new T.Mesh(gb, mb)); disp.push(gf, gb, tex, mf, mb);
    }
    const cvs = r.domElement; cvs.className = 'fig3d'; pic.appendChild(cvs); img.style.visibility = 'hidden';
    let rot = 0, dead = false; const draw = () => { if (dead) return; const tt = performance.now() / 1000; if (soft) soft.uT.value = tt; const _ = 0, br = Math.sin(tt * 2.3); grp.rotation.y = rot * Math.PI / 180; grp.position.y = Math.sin(tt * 1.4) * .03; grp.scale.set(1 - br * .015, 1 + br * .025, 1 - br * .015); grp.rotation.z = Math.sin(tt * .9) * .035; r.render(sc, cam); requestAnimationFrame(draw); };
    requestAnimationFrame(draw);
    const obs = new MutationObserver(() => { if (!document.body.contains(pic)) { dead = true; obs.disconnect(); try { r.dispose(); r.forceContextLoss && r.forceContextLoss(); } catch (e) { } disp.forEach(x => x.dispose()); } });
    obs.observe(document.body, { childList: true, subtree: true });
    return { setRot: (d) => { rot = d; } };
  };
})();
