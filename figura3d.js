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
    const [gf, gb] = buildGeo(im);
    const mf = new T.MeshStandardMaterial({ map: tex,  roughness: .55, metalness: pic.classList.contains('leg') ? .35 : .05 });
    const mb = new T.MeshStandardMaterial({ map: tex, roughness: .7, metalness: .05, color: 0xb8b8c8 });
    const grp = new T.Group(); grp.add(new T.Mesh(gf, mf), new T.Mesh(gb, mb)); sc.add(grp);
    const cvs = r.domElement; cvs.className = 'fig3d'; pic.appendChild(cvs); img.style.visibility = 'hidden';
    let rot = 0, dead = false; const draw = () => { if (dead) return; grp.rotation.y = rot * Math.PI / 180; grp.position.y = Math.sin(performance.now() / 700) * .03; r.render(sc, cam); requestAnimationFrame(draw); };
    requestAnimationFrame(draw);
    const obs = new MutationObserver(() => { if (!document.body.contains(pic)) { dead = true; obs.disconnect(); r.dispose(); gf.dispose(); gb.dispose(); tex.dispose(); } });
    obs.observe(document.body, { childList: true, subtree: true });
    return { setRot: (d) => { rot = d; } };
  };
})();
