// Kotodama: Vitrina de trofeos 3D, personajes que se desbloquean y regalo diario.
// Pedido de Mario (2026-12-18, «que se sienta como un juego de Nintendo»): recompensas visibles.
// Reglas que se respetan:
// - Los trofeos son solo para presumir: NO dan mesada ni goshuin (esos siguen saliendo solo de la práctica).
// - El regalo diario da un poco de Esencia y fichas de fiesta (nunca dinero ni criaturas). Es DOBLE si ayer practicaste.
// - El Monje (personaje nuevo de la Fiesta) se desbloquea practicando: racha de 7 días.
// Datos en P.vit = { d: último regalo, n: regalos abiertos, best: mejor racha, tr: {serie: nivel visto}, nw: [series nuevas], pj: [personajes vistos] }
(function () {
  const K = window.K; if (!K) return;
  const G = K.games || (K.games = {});
  const TH = () => window.THREE;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = (n, ...a) => { try { K.sfx && K.sfx[n] && K.sfx[n](...a); } catch (e) { } };
  const tone = (...a) => { try { K.sfx && K.sfx.on && K.tone && K.tone(...a); } catch (e) { } };
  const RM = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY = 864e5;
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const yesterday = () => ymd(new Date(Date.now() - DAY));
  const V = (P) => { const v = P.vit = P.vit || {}; v.tr = v.tr || {}; v.nw = v.nw || []; v.pj = v.pj || []; v.n = v.n || 0; v.best = Math.max(v.best || 0, (P.streak && P.streak.n) || 0); return v; };

  // ---------- series de trofeos (4 niveles: bronce, plata, oro, platino) ----------
  const bestStreak = (P) => { const a = P.ach || {}; return Math.max(V(P).best, (P.streak && P.streak.n) || 0, a.st30 ? 30 : a.st7 ? 7 : a.st3 ? 3 : 0); };
  const species = (P) => new Set(Object.values(((P.arena || {}).coll) || {}).map(c => c && c.sp).filter(Boolean)).size;
  const mesa = (P) => { const g = P.games || {}; return ['pz', 'dm', 'ch', 'ld'].reduce((s, k) => s + ((g[k] && g[k].w) || 0), 0); };
  const SER = [
    { id: 'les', n: 'Lecciones', sh: 'copa', t: [1, 10, 50, 150], u: 'lecciones completadas', v: P => (P.stats && P.stats.lessons) || 0 },
    { id: 'pal', n: 'Palabras', sh: 'libro', t: [25, 100, 300, 800], u: 'palabras aprendidas', v: P => Object.keys(P.srs || {}).length },
    { id: 'rac', n: 'Racha', sh: 'llama', t: [3, 7, 30, 100], u: 'días seguidos practicando (tu mejor racha)', v: bestStreak },
    { id: 'gos', n: 'Goshuin', sh: 'sello', t: [1, 5, 15, 40], u: 'goshuin en tu libro de sellos', v: P => (P.stamps || []).length },
    { id: 'voz', n: 'Voz', sh: 'campana', t: [10, 50, 200, 500], u: 'pronunciaciones de 85 % o más', v: P => (P.stats && P.stats.speakHi) || 0 },
    { id: 'rep', n: 'Repaso', sh: 'daruma', t: [50, 300, 1000, 3000], u: 'tarjetas repasadas', v: P => (P.stats && P.stats.cards) || 0 },
    { id: 'tie', n: 'Tiempo', sh: 'reloj', t: [1, 10, 30, 100], u: 'horas de práctica', v: P => Math.floor(((P.stats && P.stats.secs) || 0) / 3600) },
    { id: 'cri', n: 'Criaturas', sh: 'huevo', t: [1, 10, 25, 50], u: 'criaturas distintas en tu colección', v: species },
    { id: 'are', n: 'Arena', sh: 'escudo', t: [1, 10, 50, 200], u: 'batallas ganadas en la Arena', v: P => ((P.arena || {}).wins) || 0 },
    { id: 'fie', n: 'Fiesta', sh: 'estrella', t: [1, 5, 15, 40], u: 'Fiestas Kotodama ganadas', v: P => ((P.fiesta || {}).wins) || 0 },
    { id: 'mes', n: 'Juegos de mesa', sh: 'torre', t: [1, 10, 30, 100], u: 'partidas ganadas (parchís, dominó, ajedrez, dados)', v: mesa },
    { id: 'reg', n: 'Regalo diario', sh: 'regalo', t: [3, 7, 30, 100], u: 'regalos diarios abiertos', v: P => V(P).n },
    { id: 'hoj', n: 'Misterio', sh: 'hoju', t: [1, 3, 5, 7], u: 'esferas misteriosas', v: P => (G.FZ_HOJU ? G.FZ_HOJU.owned(P) : ((P.fiesta || {}).hoju || [])).length, myst: 1 } // fiesta-hoju.js
  ];
  const TIER = ['Sin ganar', 'Bronce', 'Plata', 'Oro', 'Platino'];
  const TCOL = ['#3a3346', '#d08a4e', '#dfe6ef', '#ffc93d', '#bff1ff'];
  const tierOf = (s, P) => { let v = 0; try { v = s.v(P) || 0; } catch (e) { } let t = 0; s.t.forEach((x, i) => { if (v >= x) t = i + 1; }); return { t, v, next: s.t[t] }; };
  const tiers = (P) => SER.map(s => Object.assign({ s }, tierOf(s, P)));
  // revisa trofeos nuevos; la primera vez solo los marca como «nuevos» sin cinemática
  const scan = (P) => { const v = V(P), first = !v.seeded, up = []; tiers(P).forEach(o => { const was = v.tr[o.s.id] || 0; if (o.t > was) { v.tr[o.s.id] = o.t; if (!v.nw.includes(o.s.id)) v.nw.push(o.s.id); if (!first) up.push(o); } }); v.seeded = 1; return up; };

  // ---------- personajes que se desbloquean (Fiesta) ----------
  // El Monje: se gana practicando 7 días seguidos. fiesta.js lo pregunta con G.FZ_PJ_HAS.
  G.FZ_RACHA = bestStreak;
  G.FZ_PJ_HAS = (Q, k) => k === 'monje' ? !!Q && bestStreak(Q) >= 7 : false;
  const pjInfo = () => (G.FZ_PJINFO ? G.FZ_PJINFO() : null);

  // ---------- 3D: utilidades ----------
  let ENV = null;
  const envTex = () => { if (ENV) return ENV; const T = TH(), c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, '#fff1d8'); gr.addColorStop(.48, '#c9b49a'); gr.addColorStop(.56, '#6e6258'); gr.addColorStop(.75, '#3a3236'); gr.addColorStop(1, '#1c1820'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#fff'; [[30, 80], [190, 120], [370, 70], [470, 30]].forEach(([x, w]) => g.fillRect(x, 28, w, 54)); g.fillStyle = 'rgba(255,240,210,.9)'; g.fillRect(0, 150, 512, 10); g.fillRect(0, 200, 512, 5);
    ENV = new T.CanvasTexture(c); ENV.mapping = T.EquirectangularReflectionMapping || 303; ENV.colorSpace = 'srgb'; return ENV; };
  const canvasTex = (w, h, draw) => { const T = TH(), c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = 'srgb'; return t; };
  const glowTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#ffffffff'); r.addColorStop(.3, '#ffffff88'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const raysTex = () => canvasTex(256, 256, (g) => { g.translate(128, 128); for (let k = 0; k < 18; k++) { g.rotate(Math.PI * 2 / 18); const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, '#ffffffdd'); gr.addColorStop(1, '#ffffff00'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, -9); g.lineTo(128, 9); g.closePath(); g.fill(); } });
  // torno: perfil [radio, altura] girado (no hay LatheGeometry en el three recortado)
  const lathe = (pts, seg = 44) => { const T = TH(), pos = [], uv = [], idx = [], n = pts.length;
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pts.forEach(([r, y], j) => { pos.push(r * s, y, r * c); uv.push(i / seg, j / (n - 1)); }); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const nr = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j, b = seg * n + j; const x = (nr.getX(a) + nr.getX(b)) / 2, y = (nr.getY(a) + nr.getY(b)) / 2, z = (nr.getZ(a) + nr.getZ(b)) / 2, l = Math.hypot(x, y, z) || 1; nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l); }
    return g; };
  // estrella con grosor (prisma de 10 puntas, caras planas)
  const starGeo = (R = .34, r = .15, d = .12) => { const T = TH(), P = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const pos = [], f = d / 2, push = (...v) => v.forEach(p => pos.push(...p));
    for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; push([0, 0, f * 1.6], [a[0], a[1], f], [b[0], b[1], f]); push([0, 0, -f * 1.6], [b[0], b[1], -f], [a[0], a[1], -f]); push([a[0], a[1], f], [a[0], a[1], -f], [b[0], b[1], -f]); push([a[0], a[1], f], [b[0], b[1], -f], [b[0], b[1], f]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  const egg = () => { const p = []; for (let i = 0; i <= 18; i++) { const t = i / 18 * Math.PI; p.push([Math.max(.001, .22 * Math.sin(t) * (1 + .13 * Math.cos(t))), .3 * (1 - Math.cos(t))]); } p[0][0] = 0; p[18][0] = 0; return p; };

  // materiales por nivel (0 = silueta oscura)
  const METAL = [null, [0xc9793a, .3], [0xdce3ec, .2], [0xffc43a, .16], [0xeefbff, .06]];
  const mats = (tier) => { const T = TH(), e = envTex();
    if (!tier) { const m = new T.MeshStandardMaterial({ color: 0x2c2240, roughness: .5, metalness: .4, envMap: e, envMapIntensity: .45, emissive: 0x1a1030, emissiveIntensity: .6 }); return { m, a: m, b: m, red: m, white: m, glass: m }; }
    const [c, r] = METAL[tier]; const m = new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 1, envMap: e, envMapIntensity: 1.35, side: T.DoubleSide });
    if (tier === 4) { m.emissive = new T.Color(0x2a5a78); m.emissiveIntensity = .35; }
    return { m, a: m, red: new T.MeshStandardMaterial({ color: 0xc8162b, roughness: .3, metalness: .1, envMap: e, envMapIntensity: .8 }),
      white: new T.MeshStandardMaterial({ color: 0xfff5e2, roughness: .5, envMap: e, envMapIntensity: .3 }),
      glass: new T.MeshStandardMaterial({ color: 0xbfe6ff, roughness: .05, metalness: .2, transparent: true, opacity: .35, envMap: e, envMapIntensity: 1.5 }) }; };
  const plateTex = (txt, tier) => canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, tier ? '#ffe9a6' : '#6b6378'); gr.addColorStop(.5, tier ? '#d7a43a' : '#4a4356'); gr.addColorStop(1, tier ? '#9a6b16' : '#2f2a38'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = tier ? '#5c3b06' : '#1b1724'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = tier ? '#3b2402' : '#b9b0c8'; g.font = '700 30px system-ui,-apple-system,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 1, w - 20); });

  // ---------- modelos de trofeo ----------
  const mesh = (g, m) => { const o = new (TH().Mesh)(g, m); o.castShadow = true; return o; };
  let VP = null; // perfil que se está viendo (el trofeo misterioso muestra sus esferas)
  const FIG = {
    hoju(M) { const T = TH(), g = new T.Group(), HJ = G.FZ_HOJU, own = HJ && VP ? HJ.owned(VP) : []; if (!HJ) return g;
      const m = HJ.model(own.length ? own[own.length - 1] : 'murasaki', .19, { base: true, halo: own.length > 0 }); m.position.y = .42; if (!own.length) m.userData.U.uK.value = .18; g.add(m);
      own.slice(0, -1).forEach((id, k) => { const s = HJ.model(id, .06, { halo: false }); const a = k / 6 * Math.PI * 2; s.position.set(Math.cos(a) * .3, .42 + Math.sin(a) * .3, -.05); g.add(s); }); return g; },
    copa(M) { const T = TH(), g = new T.Group(); g.add(mesh(lathe([[0, 0], [.24, 0], [.24, .05], [.08, .1], [.05, .3], [.11, .38], [.28, .52], [.34, .82], [.31, .83], [.25, .6], [0, .52]]), M.m));
      [-1, 1].forEach(s => { const h = mesh(new T.TorusGeometry(.13, .028, 10, 24, Math.PI * 1.2), M.m); h.position.set(s * .31, .64, 0); h.rotation.z = s > 0 ? -Math.PI * .6 : Math.PI * 1.6; g.add(h); }); return g; },
    libro(M) { const T = TH(), g = new T.Group(); g.add(mesh(lathe([[0, 0], [.16, 0], [.16, .04], [.05, .08], [.04, .3], [.09, .34], [0, .34]], 24), M.m));
      const bk = new T.Group(); bk.position.set(0, .4, 0); bk.rotation.x = .75; g.add(bk);
      [-1, 1].forEach(s => { const c = mesh(new T.BoxGeometry(.3, .025, .4), M.m); c.position.set(s * .15, 0, 0); c.rotation.z = -s * .2; bk.add(c);
        const p = mesh(new T.BoxGeometry(.27, .05, .36), M.white); p.position.set(s * .14, .035, 0); p.rotation.z = -s * .2; bk.add(p); });
      const sp = mesh(new T.CylinderGeometry(.025, .025, .4, 10), M.m); sp.rotation.x = Math.PI / 2; sp.position.y = -.02; bk.add(sp); return g; },
    llama(M) { const T = TH(), g = new T.Group(), fl = (h, w) => lathe([[.001, 0], [w * .62, h * .05], [w, h * .24], [w * .98, h * .42], [w * .7, h * .62], [w * .32, h * .82], [.001, h]], 32);
      const c = mesh(fl(.9, .26), M.m); g.add(c); [[-1, .62, .16], [1, .55, .15]].forEach(([k, h, w]) => { const sd = mesh(fl(h, w), M.m); sd.position.set(k * .2, .02, -.02); sd.rotation.z = -k * .38; g.add(sd); });
      c.rotation.z = .06; return g; },
    sello(M) { const T = TH(), g = new T.Group(); g.add(mesh(lathe([[0, 0], [.2, 0], [.2, .07], [.12, .13], [.085, .42], [.13, .5], [.14, .6], [.09, .7], [0, .72]]), M.m));
      const d = mesh(new T.CylinderGeometry(.2, .2, .02, 40), M.red); d.position.y = .02; g.add(d); return g; },
    campana(M) { const T = TH(), g = new T.Group(); g.add(mesh(lathe([[0, .3], [.24, .3], [.25, .34], [.21, .4], [.19, .74], [.13, .82], [.04, .84], [.04, .92], [0, .92]]), M.m));
      [-1, 1].forEach(s => { const p = mesh(new T.BoxGeometry(.05, 1, .05), M.m); p.position.set(s * .36, .5, 0); g.add(p); }); const b = mesh(new T.BoxGeometry(.9, .06, .08), M.m); b.position.y = 1.0; g.add(b);
      const b2 = mesh(new T.BoxGeometry(.8, .04, .07), M.m); b2.position.y = .94; g.add(b2); return g; },
    daruma(M) { const T = TH(), g = new T.Group(); const b = mesh(new T.SphereGeometry(.3, 32, 24), M.m); b.scale.set(1, 1.08, .94); b.position.y = .32; g.add(b);
      const f = mesh(new T.CircleGeometry(.16, 30), M.white); f.position.set(0, .4, .27); f.rotation.x = -.15; g.add(f);
      if (M.white !== M.m) [-1, 1].forEach(s => { const e = mesh(new T.CircleGeometry(.035, 16), new T.MeshBasicMaterial({ color: 0x1a1010 })); e.position.set(s * .06, .43, .285); e.rotation.x = -.15; g.add(e); }); return g; },
    reloj(M) { const T = TH(), g = new T.Group(); [0, .78].forEach(y => { const c = mesh(new T.CylinderGeometry(.26, .26, .06, 32), M.m); c.position.y = y + .03; g.add(c); });
      const up = mesh(new T.ConeGeometry(.2, .36, 28, 1, true), M.glass); up.position.y = .6; up.rotation.x = Math.PI; g.add(up); const dn = mesh(new T.ConeGeometry(.2, .36, 28, 1, true), M.glass); dn.position.y = .24; g.add(dn);
      if (M.glass !== M.m) { const sd = mesh(new T.ConeGeometry(.13, .14, 20), new T.MeshStandardMaterial({ color: 0xffd27a, roughness: .8 })); sd.position.y = .13; g.add(sd); }
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, p = mesh(new T.CylinderGeometry(.022, .022, .74, 8), M.m); p.position.set(Math.sin(a) * .22, .42, Math.cos(a) * .22); g.add(p); } return g; },
    huevo(M) { const T = TH(), g = new T.Group(); const e = mesh(lathe(egg(), 36), M.m); e.position.y = .08; g.add(e); const n = mesh(new T.TorusGeometry(.2, .05, 10, 30), M.m); n.rotation.x = Math.PI / 2; n.position.y = .07; g.add(n);
      if (M.red !== M.m) [[.1, .3, .19], [-.12, .2, .18], [.02, .46, .16]].forEach(([x, y, z]) => { const s = mesh(new T.SphereGeometry(.045, 12, 10), M.red); s.position.set(x, y + .08, z); s.scale.z = .4; g.add(s); }); return g; },
    escudo(M) { const T = TH(), g = new T.Group(); const s = mesh(new T.CylinderGeometry(.3, .3, .06, 40), M.m); s.rotation.x = Math.PI / 2; s.position.y = .45; g.add(s);
      const b = mesh(new T.SphereGeometry(.09, 20, 14), M.red); b.position.set(0, .45, .05); b.scale.z = .6; g.add(b);
      [-1, 1].forEach(k => { const sw = new T.Group(); const bl = mesh(new T.BoxGeometry(.05, .74, .016), M.m); bl.position.y = .2; sw.add(bl); const gd = mesh(new T.BoxGeometry(.18, .035, .05), M.m); gd.position.y = -.17; sw.add(gd); const hd = mesh(new T.CylinderGeometry(.022, .022, .16, 8), M.red); hd.position.y = -.27; sw.add(hd);
        sw.position.set(0, .47, -.05); sw.rotation.z = k * .75; g.add(sw); }); return g; },
    estrella(M) { const T = TH(), g = new T.Group(); g.add(mesh(lathe([[0, 0], [.1, 0], [.05, .06], [.035, .3], [0, .3]], 20), M.m)); const s = mesh(starGeo(), M.m); s.position.y = .56; g.add(s); return g; },
    torre(M) { const T = TH(), g = new T.Group(); g.add(mesh(lathe([[0, 0], [.23, 0], [.23, .07], [.16, .12], [.12, .2], [.1, .52], [.16, .58], [.18, .6], [.18, .74], [0, .74]]), M.m));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, c = mesh(new T.BoxGeometry(.08, .1, .07), M.m); c.position.set(Math.sin(a) * .15, .79, Math.cos(a) * .15); c.rotation.y = a; g.add(c); } return g; },
    regalo(M) { const T = TH(), g = new T.Group(); const b = mesh(new T.BoxGeometry(.48, .42, .48), M.m); b.position.y = .21; g.add(b); const l = mesh(new T.BoxGeometry(.52, .08, .52), M.m); l.position.y = .46; g.add(l);
      [[.08, .5, .53], [.53, .5, .08]].forEach(([x, y, z]) => { const r = mesh(new T.BoxGeometry(x, y, z), M.red); r.position.y = .25; g.add(r); });
      [-1, 1].forEach(s => { const bw = mesh(new T.TorusGeometry(.09, .03, 8, 20), M.red); bw.position.set(s * .09, .58, 0); bw.rotation.set(0, Math.PI / 2, s * .5); bw.scale.set(1, 1, .7); g.add(bw); }); return g; }
  };
  const trophy = (s, tier) => { const T = TH(), g = new T.Group(), M = mats(tier);
    const lac = new T.MeshStandardMaterial({ color: 0x17101c, roughness: .18, metalness: .1, envMap: envTex(), envMapIntensity: .8 });
    const gold = new T.MeshStandardMaterial({ color: 0xd9a43a, roughness: .25, metalness: 1, envMap: envTex(), envMapIntensity: 1.1 });
    const base = mesh(new T.BoxGeometry(.66, .2, .5), lac); base.position.y = .1; g.add(base); const rim = mesh(new T.BoxGeometry(.7, .03, .54), gold); rim.position.y = .2; g.add(rim);
    const pl = new T.Mesh(new T.PlaneGeometry(.5, .125), new T.MeshBasicMaterial({ map: plateTex(s.n, tier), toneMapped: false })); pl.position.set(0, .1, .252); g.add(pl);
    const f = FIG[s.sh](M); f.position.y = .215; g.add(f); g.userData.fig = f; g.userData.tier = tier;
    if (tier === 4) { const N = 26, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * .9; pos[i * 3 + 1] = .3 + Math.random() * .9; pos[i * 3 + 2] = (Math.random() - .5) * .6; }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const sp = new T.Points(bg, new T.PointsMaterial({ size: .06, map: glowTex(), color: 0xbff4ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); g.add(sp); g.userData.spk = sp; }
    return g; };

  // ---------- escenario 3D reutilizable (un renderer a la vez; se libera al cerrar) ----------
  const stage = (host, bg) => { const T = TH(); if (!T) return null; let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if (T.ACESFilmicToneMapping) { r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; } r.outputColorSpace = 'srgb';
    r.domElement.className = 'vt-cv'; host.appendChild(r.domElement);
    const s = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 80); const upd = new Set(); let dead = false, lw = 0, lh = 0, t0 = performance.now(), last = t0;
    const size = () => { const w = host.clientWidth || 300, h = host.clientHeight || 300; if (w === lw && h === lh) return false; lw = w; lh = h; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); return true; };
    const loop = () => { if (dead) return; requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const rs = size(); upd.forEach(f => { try { f(dt, (now - t0) / 1000, rs); } catch (e) { } }); if (!document.hidden) r.render(s, cam); };
    requestAnimationFrame(loop);
    const dispose = () => { if (dead) return; dead = true; s.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => { ['map', 'emissiveMap'].forEach(k => m[k] && m[k].dispose()); m.dispose(); }); });
      try { r.dispose(); r.forceContextLoss && r.forceContextLoss(); } catch (e) { } r.domElement.remove(); };
    return { T, r, s, cam, upd, size, dispose, get w() { return lw; }, get h() { return lh; } }; };
  const lights = (s, T) => { s.add(new T.HemisphereLight(0xfff1dc, 0x3a2c5a, 1.15)); const d = new T.DirectionalLight(0xffffff, 1.6); d.position.set(2, 5, 6); s.add(d); const rim = new T.DirectionalLight(0xffb6e6, .9); rim.position.set(-4, 3, -3); s.add(rim); };
  const ease = (x) => 1 - Math.pow(1 - x, 3), eBack = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  // ---------- íconos dibujados (sin emojis) ----------
  const ICO = {
    vit: '<svg viewBox="0 0 48 48"><rect x="6" y="5" width="36" height="38" rx="4" fill="#7a1420" stroke="#2b1020" stroke-width="2.4"/><rect x="10" y="9" width="28" height="30" rx="2" fill="#2b1838"/><path d="M10 24h28" stroke="#d9a43a" stroke-width="2.4"/><path d="M15 13h8v4c0 3-2 4-4 4s-4-1-4-4z" fill="#ffc93d"/><rect x="17.6" y="21" width="2.8" height="2.6" fill="#ffc93d"/><circle cx="30" cy="17" r="4" fill="#dfe6ef"/><path d="M14 36l4-7 4 7z" fill="#d08a4e"/><rect x="26" y="29" width="8" height="7" rx="1" fill="#bff1ff"/></svg>',
    gift: '<svg viewBox="0 0 48 48"><rect x="8" y="20" width="32" height="22" rx="3" fill="#c8162b" stroke="#5a0a14" stroke-width="2.2"/><rect x="5" y="14" width="38" height="9" rx="2.5" fill="#e33246" stroke="#5a0a14" stroke-width="2.2"/><rect x="21" y="14" width="6" height="28" fill="#ffc93d"/><path d="M24 14c-3-6-11-8-11-3 0 3 6 3 11 3zM24 14c3-6 11-8 11-3 0 3-6 3-11 3z" fill="#ffc93d" stroke="#8a5a00" stroke-width="1.6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    hand: '<svg viewBox="0 0 64 64"><path d="M26 34V12a4.5 4.5 0 0 1 9 0v16l3-1a4.5 4.5 0 0 1 5 3l1 1 2-.5a4.5 4.5 0 0 1 5 3.5l1.5 8C54 52 48 60 38 60h-4c-6 0-9-3-12-8l-8-12a4.5 4.5 0 0 1 7-5z" fill="#fff" stroke="#2b2340" stroke-width="3.4" stroke-linejoin="round"/></svg>',
    ess: () => (window.KICO && KICO.svg ? KICO.svg('brillo') : '') || '<svg viewBox="0 0 24 24"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="#7fe3ff" stroke="#1d5a78" stroke-width="1.4"/></svg>',
    ficha: () => '<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="19" fill="#a3175a"/><circle cx="24" cy="23" r="19" fill="#ff5d9e" stroke="#7a1040" stroke-width="2.6"/><circle cx="24" cy="23" r="13.5" fill="none" stroke="#ffd1e6" stroke-width="2" stroke-dasharray="3 3"/><path d="M24 12.5l3 6.6 7.2.8-5.4 4.9 1.5 7.1L24 28.3l-6.3 3.6 1.5-7.1-5.4-4.9 7.2-.8z" fill="#ffe27a" stroke="#8a4a00" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    chest: '<svg viewBox="0 0 48 48"><path d="M6 20c0-8 8-12 18-12s18 4 18 12z" fill="#ffc93d" stroke="#6a3a00" stroke-width="2.2"/><rect x="6" y="20" width="36" height="20" rx="3" fill="#2a1418" stroke="#6a3a00" stroke-width="2.2"/><path d="M6 26h36" stroke="#ffc93d" stroke-width="3"/><rect x="20" y="22" width="8" height="10" rx="2" fill="#ffc93d" stroke="#6a3a00" stroke-width="1.8"/><circle cx="24" cy="27" r="1.6" fill="#6a3a00"/></svg>',
    x2: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#ffcf3a" stroke="#8a5a00" stroke-width="3"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="900" fill="#5a3300" font-family="system-ui,sans-serif">x2</text></svg>'
  };
  const pressFx = (b) => { b.classList.remove('vt-press'); void b.offsetWidth; b.classList.add('vt-press'); };

  // ---------- la vitrina ----------
  let cur = null;
  const close = () => { if (!cur) return; const c = cur; cur = null; c.st && c.st.dispose(); c.pj && c.pj.dispose && c.pj.dispose(); c.ov.classList.add('out'); window.removeEventListener('keydown', c.key); setTimeout(() => c.ov.remove(), 260); K.save && K.save(c.P.id); refreshHub(c.P); };
  const open = (P, tab = 'tr', focus) => {
    if (cur) close(); scan(P); const v = V(P);
    const ov = document.createElement('div'); ov.className = 'vt';
    const T0 = tiers(P), got = T0.reduce((a, o) => a + o.t, 0), max = SER.length * 4;
    ov.innerHTML = `<div class="vt-bg"></div>
      <div class="vt-top"><button class="vt-home" aria-label="Volver">${ICO.back}<small>Inicio</small></button>
        <div class="vt-title"><b>Vitrina de ${esc(P.name)}</b><small>${got} de ${max} niveles de trofeo</small></div>
        <div class="vt-tabs"><button data-tab="tr">Trofeos</button><button data-tab="pj">Personajes</button><button data-tab="rp">Trajes</button><button data-tab="gf">Regalo diario${giftReady(P) ? '<i class="vt-dot"></i>' : ''}</button></div></div>
      <div class="vt-body"></div>`;
    document.body.appendChild(ov); S('start');
    cur = { ov, P, st: null, pj: null, key: null };
    const body = ov.querySelector('.vt-body');
    const go = (t) => { if (!cur) return; S('move'); cur.st && cur.st.dispose(); cur.st = null; cur.pj && cur.pj.dispose && cur.pj.dispose(); cur.pj = null; ov.querySelectorAll('.vt-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); cur.tab = t; cur.nav = null;
      body.innerHTML = ''; if (t === 'tr') shelf(body, P, focus); else if (t === 'pj') chars(body, P); else if (t === 'rp') ropero(body,P); else giftTab(body, P); focus = null; };
    ov.querySelectorAll('.vt-tabs button').forEach(b => b.onclick = () => { pressFx(b); go(b.dataset.tab); });
    ov.querySelector('.vt-home').onclick = (e) => { pressFx(e.currentTarget); S('back'); close(); };
    cur.key = (e) => { if (!cur || document.querySelector('.vt-gift,.vt-pjv')) return; if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); S('back'); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); const L = ['tr', 'pj', 'rp', 'gf']; go(L[(L.indexOf(cur.tab) + 1) % 3]); } else if (cur.nav) cur.nav(e); };
    window.addEventListener('keydown', cur.key);
    go(tab);
  };

  // estante 3D con los 12 trofeos
  const shelf = (body, P, focus) => { VP = P;
    body.innerHTML = `<div class="vt-3d"></div><div class="vt-info"></div><div class="vt-hint">Toca un trofeo para verlo de cerca</div>`;
    const host = body.querySelector('.vt-3d'), info = body.querySelector('.vt-info'), hint = body.querySelector('.vt-hint');
    const st = stage(host); if (!st) { host.innerHTML = '<p class="vt-no3d">Tu aparato no puede mostrar 3D</p>'; return; } cur.st = st;
    const { T, s, cam } = st; lights(s, T); const v = V(P), TT = tiers(P);
    // gabinete de laca con estantes
    let C = 4, R = 3, slots = [], sel = -1, camT = null, camL = null, look = new T.Vector3(), camP = new T.Vector3(), fitD = 10;
    const root = new T.Group(); s.add(root);
    const build = () => { while (root.children.length) { const o = root.children.pop(); o.traverse(x => { x.geometry && x.geometry.dispose(); }); }
      slots = []; const wide = st.w / Math.max(1, st.h) > 1.05; C = wide ? 4 : 3; R = Math.ceil(SER.length / C); const sx = 1.25, sy = 1.6, W = C * sx + .5, H = R * sy + .5;
      const lac = new T.MeshStandardMaterial({ color: 0x7a1420, roughness: .22, metalness: .08, envMap: envTex(), envMapIntensity: .7 });
      const gold = new T.MeshStandardMaterial({ color: 0xd9a43a, roughness: .22, metalness: 1, envMap: envTex(), envMapIntensity: 1.2 });
      const back = new T.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .4, 10, w / 2, h / 2, w * .7); gr.addColorStop(0, '#4a2a66'); gr.addColorStop(1, '#170d24'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(255,215,140,.09)'; g.lineWidth = 2; for (let y = 0; y < h + 40; y += 40) for (let x = 0; x < w + 40; x += 40) { g.beginPath(); g.arc(x + (y / 40 % 2) * 20, y, 20, 0, Math.PI); g.stroke(); } }), roughness: .9 });
      const bk = new T.Mesh(new T.BoxGeometry(W, H, .1), back); bk.position.set(0, H / 2, -.45); root.add(bk);
      [[-W / 2, H / 2, .18, H + .2], [W / 2, H / 2, .18, H + .2]].forEach(([x, y, w, h]) => { const p = new T.Mesh(new T.BoxGeometry(w, h, 1), lac); p.position.set(x, y, 0); root.add(p); const t = new T.Mesh(new T.BoxGeometry(.04, h, .04), gold); t.position.set(x + (x < 0 ? .09 : -.09), y, .5); root.add(t); });
      const top = new T.Mesh(new T.BoxGeometry(W + .5, .26, 1.15), lac); top.position.set(0, H + .1, .02); root.add(top); const tt = new T.Mesh(new T.BoxGeometry(W + .54, .05, .05), gold); tt.position.set(0, H - .02, .6); root.add(tt);
      const kam = new T.Mesh(new T.CircleGeometry(.2, 32), new T.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#d9a43a'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#7a1420'; g.font = '900 74px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('賞', 64, 68); }), transparent: true, toneMapped: false })); kam.position.set(0, H + .1, .6); root.add(kam);
      for (let r = 0; r <= R; r++) { const sh = new T.Mesh(new T.BoxGeometry(W, .1, .95), lac); sh.position.set(0, r * sy, 0); root.add(sh); const tr = new T.Mesh(new T.BoxGeometry(W, .035, .04), gold); tr.position.set(0, r * sy + .03, .48); root.add(tr);
        if (r < R) { const led = new T.Mesh(new T.BoxGeometry(W - .3, .02, .05), new T.MeshBasicMaterial({ color: 0xffe2a6 })); led.position.set(0, (r + 1) * sy - .07, .35); root.add(led); } }
      const glow = glowTex(); SER.forEach((se, i) => { const r = Math.floor(i / C), c = i % C, o = TT[i]; const x = (c - (C - 1) / 2) * sx, y = (R - 1 - r) * sy + .05;
        const tg = trophy(se, o.t); tg.position.set(x, y, 0); root.add(tg);
        if (o.t) { const hl = new T.Sprite(new T.SpriteMaterial({ map: glow, color: new T.Color(TCOL[o.t]), transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); hl.scale.set(1.5, 1.5, 1); hl.position.set(x, y + .75, -.38); root.add(hl); }
        if (v.nw.includes(se.id)) { const nb = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(128, 56, (g) => { g.fillStyle = '#ff3b5c'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 120, 48, 24) : g.rect(4, 4, 120, 48); g.fill(); g.fillStyle = '#fff'; g.font = '900 30px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NUEVO', 64, 30); }), transparent: true, toneMapped: false, depthTest: false })); nb.scale.set(.55, .24, 1); nb.position.set(x + .38, y + 1.32, .3); root.add(nb); tg.userData.nb = nb; }
        slots.push({ g: tg, x, y, o, i }); });
      // distancia para que quepa todo el gabinete
      const vf = cam.fov * Math.PI / 180, aspect = st.w / Math.max(1, st.h), needH = (H + .9) / 2 / Math.tan(vf / 2), needW = (W + .9) / 2 / Math.tan(vf / 2) / aspect; fitD = Math.max(needH, needW) + .6;
      look.set(0, H / 2 + .05, 0); camP.set(0, H / 2 + .35, fitD); if (!camT) { cam.position.copy(camP).add(new T.Vector3(0, -.8, 3)); camL = look.clone(); } camT = { p: camP.clone(), l: look.clone() }; };
    // partículas doradas que flotan
    const N = 60, pp = new Float32Array(N * 3), sp0 = []; for (let i = 0; i < N; i++) { sp0.push([Math.random() * 6 - 3, Math.random() * 5, Math.random() * 1.4 - .2, Math.random() * 6]); }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); const pts = new T.Points(pg, new T.PointsMaterial({ size: .07, map: glowTex(), color: 0xffd98a, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.add(pts);
    const showInfo = (k) => { if (k < 0) { info.classList.remove('on'); hint.style.opacity = 1; return; } const o = slots[k].o, se = o.s, nx = o.next;
      const pct = nx ? Math.min(1, o.v / nx) : 1; hint.style.opacity = 0;
      info.innerHTML = `<button class="vt-x" aria-label="Cerrar">${ICO.close}</button><div class="vt-tier" style="--tc:${TCOL[o.t]}">${TIER[o.t]}</div><h3>${esc(se.n)}</h3>
        <div class="vt-pips">${[1, 2, 3, 4].map(i => `<span class="${o.t >= i ? 'on' : ''}" style="--tc:${TCOL[i]}"><b>${se.t[i - 1]}</b><small>${TIER[i]}</small></span>`).join('')}</div>
        <p class="vt-desc"><b>${o.v}</b> ${esc(se.u)}</p>
        ${nx ? `<div class="vt-bar"><i style="width:${Math.round(pct * 100)}%"></i></div><p class="vt-next">Te ${nx - o.v === 1 ? 'falta' : 'faltan'} <b>${nx - o.v}</b> para ${TIER[o.t + 1]}</p>` : '<p class="vt-next gold">¡Trofeo completo! Nivel máximo.</p>'}${se.myst && G.FZ_HOJU ? G.FZ_HOJU.vitInfo(P) : ''}`;
      info.classList.add('on'); info.querySelector('.vt-x').onclick = () => { S('back'); pick(-1); }; };
    const pick = (k) => { sel = k; const v2 = V(P); if (k >= 0) { const sl = slots[k]; const id = sl.o.s.id, j = v2.nw.indexOf(id); if (j >= 0) { v2.nw.splice(j, 1); if (sl.g.userData.nb) sl.g.userData.nb.visible = false; }
        const n = sl.o.t; if (n) { S('select'); tone(880 + n * 200, .05, .25, 'sine', .06); } else S('tap');
        const zz = st.w / Math.max(1, st.h) < 1 ? 4.6 : 3.7; camT = { p: new T.Vector3(sl.x, sl.y + .7, zz), l: new T.Vector3(sl.x, sl.y + .2, 0) }; }
      else camT = { p: camP.clone(), l: look.clone() };
      showInfo(k); };
    st.upd.add((dt, t, rs) => { if (rs) { const k = sel; build(); if (k >= 0) pick(k); }
      const a = 1 - Math.pow(.004, dt); if (camT) { cam.position.lerp(camT.p, a); camL.lerp(camT.l, a); cam.lookAt(camL); }
      slots.forEach((sl, k) => { if (sl.g.userData.nb) sl.g.userData.nb.visible = sel < 0 && V(P).nw.includes(sl.o.s.id); const f = sl.g.userData.fig; if (!f) return; const on = k === sel; f.rotation.y = on ? f.rotation.y + dt * 1.6 : (sl.o.t ? Math.sin(t * .7 + k) * .5 : 0); const sc = on ? 1.08 : 1; f.scale.setScalar(f.scale.x + (sc - f.scale.x) * a); if (sl.g.userData.spk) sl.g.userData.spk.rotation.y = t * .6; if (sl.g.userData.nb) sl.g.userData.nb.position.y = sl.y + 1.32 + Math.sin(t * 4) * .04; });
      for (let i = 0; i < N; i++) { const q = sp0[i]; pp[i * 3] = q[0] + Math.sin(t * .3 + q[3]) * .3; pp[i * 3 + 1] = (q[1] + t * .12) % 5; pp[i * 3 + 2] = q[2]; } pg.attributes.position.needsUpdate = true; pts.position.set(look.x, look.y - 2.5, 0); });
    // tocar: el trofeo más cercano en pantalla
    let down = null; host.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    host.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return; down = null; const rc = host.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top; let best = -1, bd = 1e9;
      slots.forEach((sl, k) => { const p = new T.Vector3(sl.x, sl.y + .55, 0).project(cam), x = (p.x + 1) / 2 * rc.width, y = (1 - p.y) / 2 * rc.height, d = Math.hypot(x - px, y - py); if (d < bd) { bd = d; best = k; } });
      const lim = rc.width / C * .6; if (best >= 0 && bd < lim) pick(best === sel ? -1 : best); else if (sel >= 0) pick(-1); });
    cur.nav = (e) => { const k = e.key; if (!/Arrow|Enter| /.test(k)) return; e.preventDefault(); let i = sel < 0 ? 0 : sel; if (sel >= 0) { if (k === 'ArrowRight') i++; else if (k === 'ArrowLeft') i--; else if (k === 'ArrowDown') i += C; else if (k === 'ArrowUp') i -= C; else if (k === 'Enter' || k === ' ') return pick(-1); } i = Math.max(0, Math.min(slots.length - 1, i)); S('move'); pick(i); };
    if (focus) { const k = SER.findIndex(x => x.id === focus); if (k >= 0) setTimeout(() => cur && slots.length && pick(k), 500); }
  };

  // personajes de la Fiesta: abiertos, secretos y propios
  const chars = (body, P) => {
    const I = pjInfo(); if (!I) { body.innerHTML = '<p class="vt-no3d">Abre la Fiesta una vez para ver los personajes</p>'; return; }
    const open_ = I.pjOpen(P), v = V(P); const own = Object.keys(I.PJ_OWNER || {}).filter(k => I.PJ[k]);
    const list = [...I.PJ_READY.map(k => ({ k, ok: true })), ...own.map(k => ({ k, ok: true, own: I.PJ_OWNER[k] })), ...I.PJ_SECRET.map(x => ({ k: x[0], ok: open_.includes(x[0]), why: x[2], sec: true }))];
    const nOk = list.filter(x => x.ok).length;
    body.innerHTML = `<div class="vt-pjhead"><b>${nOk} de ${list.length}</b> personajes para la Fiesta Kotodama<small>Los secretos se desbloquean jugando y practicando</small></div><div class="vt-pjgrid">${list.map((x, i) => { const nm = I.PJ[x.k] || x.k, nw = x.ok && x.sec && !v.pj.includes(x.k), on = x.own ? (K.state.profiles[x.own] || {}).name : '';
      if(!x.ok&&!x.why)return '<button class="vt-pj lock sec" disabled><b>???</b></button>';
      return `<button class="vt-pj ${x.ok ? '' : 'lock'} ${x.sec ? 'sec' : ''}" data-i="${i}" style="--i:${i}"><span class="vt-pjimg"><img src="${G.FZK.pjCut(x.k)}" onerror="this.onerror=null;this.src='${I.pjImg(x.k)}'" alt="" loading="lazy" draggable="false"></span>${nw ? '<i class="vt-new">NUEVO</i>' : ''}${x.ok ? '' : `<span class="vt-lk">${ICO.lock}</span>`}
        <b>${x.ok ? esc(nm) : 'Secreto'}</b><small>${x.ok ? (on ? 'Personaje de ' + esc(on) : x.sec ? 'Desbloqueado' : 'Listo para jugar') : esc(x.why)}</small></button>`; }).join('')}</div>`;
    body.querySelectorAll('.vt-pj').forEach(b => b.onclick = () => { pressFx(b); const x = list[+b.dataset.i]; if (!x.ok) { S('back'); K.toast && K.toast(x.why); return; } S('select'); if (x.sec && !v.pj.includes(x.k)) { v.pj.push(x.k); const n = b.querySelector('.vt-new'); n && n.remove(); } pjView(x, I, P); });
  };
  const pjView = (x, I, P) => { const nm = I.PJ[x.k] || x.k; const o = document.createElement('div'); o.className = 'vt-pjv';
    o.innerHTML = `<div class="vt-pjcard"><button class="vt-x" aria-label="Cerrar">${ICO.close}</button><div class="vt-pj3d"><img src="${I.pjImg(x.k)}" alt=""></div><h3>${esc(nm)}</h3><p>${x.sec ? 'Personaje secreto. ' : ''}Elígelo al empezar la Fiesta Kotodama.</p><small>Arrastra para girarlo</small></div>`;
    document.body.appendChild(o); const h3 = o.querySelector('.vt-pj3d');
    let cs = null; if (G.FZ_CS && TH()) { try { cs = G.FZ_CS(h3); if (cs) { cs.color('#ffc93d'); cs.show({ pj: x.k, nick: nm }).then(m => { if (m) { const im = h3.querySelector('img'); im && im.remove(); } }); } } catch (e) { cs = null; } }
    if (cur) cur.pj = { dispose: () => { try { cs && cs.dispose(); } catch (e) { } o.remove(); } };
    o.querySelector('.vt-x').onclick = () => { S('back'); try { cs && cs.dispose(); } catch (e) { } o.remove(); if (cur) cur.pj = null; }; };

  // pestaña del regalo: calendario de 7 días
  const giftTab = (body, P) => { const v = V(P), ready = giftReady(P), dn = (v.n % 7) + (ready ? 1 : 0) || 7, pr = practicedYesterday(P);
    body.innerHTML = `<div class="vt-gtab"><h3>Regalo diario</h3><p>Abre un regalo cada día. El del día 7 es un cofre grande.<br><b>Si practicaste ayer, tu regalo es doble.</b></p>
      <div class="vt-cal">${[1, 2, 3, 4, 5, 6, 7].map(d => { const rw = REW[d - 1], done = ready ? d < dn : d <= dn; return `<div class="vt-cd ${done ? 'done' : ''} ${ready && d === dn ? 'today' : ''} ${d === 7 ? 'big' : ''}"><small>Día ${d}</small><span class="vt-cdi">${d === 7 ? ICO.chest : ICO.gift}</span><em>${rw[0]}<i>${ICO.ess()}</i> ${rw[1]}<i>${ICO.ficha()}</i></em></div>`; }).join('')}</div>
      ${ready ? `<button class="vt-big" id="vtOpen">${ICO.gift}<span><b>Abrir el regalo de hoy</b><small>${pr ? '¡Será doble porque practicaste ayer!' : 'Practica hoy y mañana será doble'}</small></span></button>` : `<p class="vt-done">Ya abriste el regalo de hoy. Vuelve mañana.</p>`}
      <p class="vt-n">Has abierto <b>${v.n}</b> ${v.n === 1 ? 'regalo' : 'regalos'}</p></div>`;
    const b = body.querySelector('#vtOpen'); if (b) b.onclick = () => { pressFx(b); gift(P, () => { if (cur && cur.tab === 'gf') giftTab(body, P); const d = cur && cur.ov.querySelector('.vt-dot'); d && d.remove(); }); };
  };

  // ---------- regalo diario ----------
  const REW = [[10, 5], [12, 6], [15, 8], [18, 10], [20, 12], [25, 15], [50, 30]]; // [Esencia, fichas] por día del ciclo
  const giftReady = (P) => V(P).d !== K.today();
  const practicedYesterday = (P) => { const y = yesterday(), d = (P.days || {})[y]; return !!(d && ((d.eff || 0) >= 60 || (d.secs || 0) >= 60)) || (P.streak && P.streak.last === y) || (P.streak && P.streak.last === K.today() && P.streak.n > 1); };
  let giftOpen = false;
  const gift = (P, done) => {
    if (giftOpen || !giftReady(P)) return; giftOpen = true; const v = V(P), day = (v.n % 7) + 1, big = day === 7, dbl = practicedYesterday(P), rw = REW[day - 1].map(n => n * (dbl ? 2 : 1));
    const o = document.createElement('div'); o.className = 'vt-gift' + (big ? ' big' : '');
    o.innerHTML = `<div class="vt-grays"></div><div class="vt-gtop"><b>${big ? 'Cofre del día 7' : 'Regalo del día'}</b><div class="vt-gcal">${[1, 2, 3, 4, 5, 6, 7].map(d => `<span class="${d < day ? 'done' : d === day ? 'now' : ''} ${d === 7 ? 'd7' : ''}">${d}</span>`).join('')}</div></div>
      <div class="vt-g3d"></div><div class="vt-ghand">${ICO.hand}</div><div class="vt-gmsg">¡Toca el regalo para abrirlo!</div>
      <div class="vt-grew"></div><button class="vt-later">Después</button>`;
    document.body.appendChild(o); S('whoosh'); tone(660, .1, .2, 'triangle', .06); tone(990, .2, .3, 'triangle', .06);
    const host = o.querySelector('.vt-g3d'), msg = o.querySelector('.vt-gmsg'), hand = o.querySelector('.vt-ghand');
    if (K.tv?.enabled && K.games.FZ_GPON?.()) {
      const V = K.games.FZ_GPSVG;
      msg.innerHTML = 'Pulsa ' + V.one(0, V.actFam()) + ' tres veces para abrirlo';
    }
    const st = stage(host); let box = null, lid = null, rays = null, burst = null, taps = 0, opened = false, shake = 0, tOpen = 0, pop = 0;
    const end = () => { if (!o.isConnected) return; o.classList.add('out'); setTimeout(() => { st && st.dispose(); o.remove(); }, 280); giftOpen = false; done && done(opened); };
    o.querySelector('.vt-later').onclick = () => { S('back'); end(); };
    if (st) { const { T, s, cam } = st; lights(s, T); const port = (st.size(), st.w / Math.max(1, st.h) < .9); cam.position.set(0, 1.9, port ? 8.2 : 6.6); cam.lookAt(0, .35, 0);
      const e = envTex(), lac = new T.MeshStandardMaterial({ color: big ? 0x1a0f14 : 0xb3122a, roughness: .15, metalness: .1, envMap: e, envMapIntensity: 1 }), gold = new T.MeshStandardMaterial({ color: 0xffc23a, roughness: .2, metalness: 1, envMap: e, envMapIntensity: 1.3 }), cord = new T.MeshStandardMaterial({ color: big ? 0xd9a43a : 0x6a2bbf, roughness: .45, metalness: big ? .8 : 0, envMap: e, envMapIntensity: .6 });
      const sc = big ? 1.25 : 1; box = new T.Group(); s.add(box); box.scale.setScalar(sc);
      const b = new T.Mesh(new T.BoxGeometry(1.3, .9, 1.3), lac); b.position.y = .45; box.add(b);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const c = new T.Mesh(new T.BoxGeometry(.12, .92, .12), gold); c.position.set(x * .64, .45, z * .64); box.add(c); });
      const kam = new T.Mesh(new T.CircleGeometry(.24, 32), new T.MeshBasicMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#ffc23a'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = big ? '#1a0f14' : '#8a0f20'; g.font = '900 76px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(big ? '宝' : '福', 64, 68); }), transparent: true, toneMapped: false })); kam.position.set(0, .45, .656); box.add(kam);
      [[.14, .92, 1.34], [1.34, .92, .14]].forEach(([x, y, z]) => { const r = new T.Mesh(new T.BoxGeometry(x, y, z), cord); r.position.y = .45; box.add(r); });
      lid = new T.Group(); lid.position.y = .9; box.add(lid); const l = new T.Mesh(new T.BoxGeometry(1.42, .26, 1.42), lac); l.position.y = .13; lid.add(l); const lt = new T.Mesh(new T.BoxGeometry(1.46, .05, 1.46), gold); lt.position.y = .02; lid.add(lt);
      [[.15, .28, 1.45], [1.45, .28, .15]].forEach(([x, y, z]) => { const r = new T.Mesh(new T.BoxGeometry(x, y, z), cord); r.position.y = .13; lid.add(r); });
      [-1, 1].forEach(k => { const bw = new T.Mesh(new T.TorusGeometry(.2, .065, 10, 26), cord); bw.position.set(k * .2, .36, 0); bw.rotation.set(0, Math.PI / 2, k * .55); bw.scale.set(1, 1, .6); lid.add(bw); const tl = new T.Mesh(new T.BoxGeometry(.09, .34, .03), cord); tl.position.set(k * .14, .14, .74); tl.rotation.z = k * .35; lid.add(tl); });
      const kn = new T.Mesh(new T.SphereGeometry(.1, 16, 12), cord); kn.position.y = .33; lid.add(kn);
      const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: big ? 0xffd27a : 0xff9fd0, transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending })); gl.scale.set(4.5, 4.5, 1); gl.position.set(0, .6, -1); s.add(gl);
      rays = new T.Sprite(new T.SpriteMaterial({ map: raysTex(), color: 0xfff1b0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); rays.scale.set(.1, .1, 1); rays.position.set(0, 1.2, .2); s.add(rays);
      const N = 90, bp = new Float32Array(N * 3), bv = []; for (let i = 0; i < N; i++) bv.push([(Math.random() - .5) * 4, 2 + Math.random() * 4, (Math.random() - .5) * 2]);
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); burst = new T.Points(bg, new T.PointsMaterial({ size: .34, map: glowTex(), color: 0xffe08a, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); burst.visible = false; s.add(burst);
      box.position.y = 3; st.upd.add((dt, t) => { pop = Math.min(1, pop + dt * 1.6); if (!opened) { box.position.y = 3 * (1 - eBack(pop)) + Math.sin(t * 2.2) * .05; box.rotation.y = Math.sin(t * .8) * .35 + (shake > 0 ? Math.sin(t * 60) * .12 * shake : 0); box.rotation.z = shake > 0 ? Math.sin(t * 47) * .06 * shake : 0; shake = Math.max(0, shake - dt * 2.2); }
        else { tOpen += dt; const k = Math.min(1, tOpen / .7); lid.position.set(0, .9 + ease(k) * 2.6, ease(k) * -.6); lid.rotation.set(-ease(k) * 1.2, ease(k) * 3, 0); lid.children.forEach(c => c.material && (c.material.transparent = true, c.material.opacity = 1 - Math.max(0, (tOpen - .5) / .5))); box.rotation.y *= .9; box.rotation.z = 0;
          rays.material.opacity = Math.min(.6, tOpen * 1.4) * (tOpen > 2.2 ? Math.max(.3, 1 - (tOpen - 2.2)) : 1); box.position.y += (.55 - box.position.y) * Math.min(1, dt * 3); const rs = Math.min(5.5, .1 + tOpen * 9); rays.scale.set(rs, rs, 1); rays.material.rotation = t * .3;
          if (burst.visible) { for (let i = 0; i < N; i++) { const q = bv[i]; bp[i * 3] = q[0] * tOpen * .9; bp[i * 3 + 1] = .9 + q[1] * tOpen - 2.4 * tOpen * tOpen; bp[i * 3 + 2] = q[2] * tOpen; } bg.attributes.position.needsUpdate = true; burst.material.opacity = Math.max(0, 1 - tOpen / 2.2); } } }); }
    const openNow = () => { opened = true; hand.remove(); msg.textContent = ''; o.querySelector('.vt-later').remove();
      // se cobra el premio al abrir (no al cerrar), así no se pierde si la app se cierra
      v.d = K.today(); v.n++; const e1 = K.essGain ? K.essGain(P, rw[0]) : (P.ess = (P.ess || 0) + rw[0], rw[0]); const F0 = K.fichas && K.fichas(P); if (F0 && !(F0.f >= 0)) F0.f = 0; if (F0 && !(F0.tot >= 0)) F0.tot = 0; const f1 = K.fichaGain ? K.fichaGain(P, rw[1]) : 0; scan(P); K.save && K.save(P.id);
      if (burst) burst.visible = true; S('fanfare'); tone(1568, .25, .6, 'sine', .07); try { navigator.vibrate && navigator.vibrate([20, 40, 30]); } catch (e) { }
      const rew = o.querySelector('.vt-grew'); rew.innerHTML = `${dbl ? `<div class="vt-gx2">${ICO.x2}<span>¡Doble porque practicaste ayer!</span></div>` : ''}<div class="vt-gcards"><div class="vt-gc" style="--d:0"><i>${ICO.ess()}</i><b data-n="${e1}">+0</b><small>Esencia</small></div><div class="vt-gc" style="--d:1"><i>${ICO.ficha()}</i><b data-n="${f1}">+0</b><small>fichas de fiesta</small></div></div>
        ${dbl ? '' : '<p class="vt-gtip">Practica hoy y mañana tu regalo será doble</p>'}<button class="vt-big" id="vtOk"><span><b>¡Gracias!</b></span></button>`;
      setTimeout(() => { rew.classList.add('on'); rew.querySelectorAll('[data-n]').forEach((el, k) => { const n = +el.dataset.n, t0 = performance.now() + k * 250; const step = () => { const p = Math.max(0, Math.min(1, (performance.now() - t0) / 700)); el.textContent = '+' + Math.round(n * ease(p)); if (p > 0 && p < 1 && Math.random() < .35) tone(1200 + p * 800, 0, .03, 'square', .025); if (p < 1) requestAnimationFrame(step); else S('coin'); }; requestAnimationFrame(step); }); }, RM ? 0 : 700);
      rew.querySelector('#vtOk').onclick = (ev) => { pressFx(ev.currentTarget); S('select'); end(); }; };
    const tap = () => { if (opened) return; taps++; pressFx(host); if (taps < 3) { shake = 1; tone(220 + taps * 90, 0, .12, 'sine', .25, 140); S('pop'); msg.textContent = taps === 1 ? '¡Otra vez!' : '¡Una más!'; try { navigator.vibrate && navigator.vibrate(15); } catch (e) { } } else openNow(); };
    host.addEventListener('click', tap); o.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') tap(); });
    if (!st) { host.innerHTML = `<button class="vt-gflat">${ICO.gift}</button>`; }
  };

  // trofeo nuevo: cinemática corta con el trofeo girando
  const reveal = (P, list, done) => { const o0 = list[0]; if (!o0) return done && done(); const o = document.createElement('div'); o.className = 'vt-rev';
    o.innerHTML = `<div class="vt-grays"></div><small>¡Trofeo nuevo!</small><div class="vt-r3d"></div><h2>${esc(o0.s.n)} <span style="--tc:${TCOL[o0.t]}">${TIER[o0.t]}</span></h2><p>${o0.v} ${esc(o0.s.u)}</p>${list.length > 1 ? `<p class="vt-more">y ${list.length - 1} ${list.length - 1 === 1 ? 'trofeo más' : 'trofeos más'}</p>` : ''}
      <div class="vt-rbtn"><button class="vt-big alt" id="vrS">Ver mi vitrina</button><button class="vt-big" id="vrOk">¡Genial!</button></div>`;
    document.body.appendChild(o); S('fanfare'); const st = stage(o.querySelector('.vt-r3d'));
    if (st) { const { T, s, cam } = st; lights(s, T); cam.position.set(0, 1, 3.2); cam.lookAt(0, .65, 0); const g = trophy(o0.s, o0.t); s.add(g); let k = 0;
      const ry = new T.Sprite(new T.SpriteMaterial({ map: raysTex(), color: new T.Color(TCOL[o0.t]), transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending })); ry.scale.set(3.4, 3.4, 1); ry.position.set(0, .75, -.6); s.add(ry);
      st.upd.add((dt, t) => { k = Math.min(1, k + dt * 1.4); g.scale.setScalar(eBack(k)); g.rotation.y = t * 1.4; ry.material.rotation = t * .4; }); }
    const end = (go) => { st && st.dispose(); o.remove(); const v = V(P); if (go) open(P, 'tr', o0.s.id); done && done(); };
    o.querySelector('#vrOk').onclick = () => { S('select'); end(false); }; o.querySelector('#vrS').onclick = () => { S('select'); end(true); }; };

  // ---------- Inicio: botones «Vitrina» y «Regalo», y regalo automático una vez al día ----------
  const busy = () => document.querySelector('.ktv-backdrop,.ov,.ar-ov,.kx-title,.modal,.vt,.vt-gift,.vt-rev,.fz,#fzov,.les');
  const shown = {}; // por sesión: no insistir si eligen «Después»
  // El paseo vive en Inicio. No captura pulsaciones ni añade un bucle de render.
  const vecinos = (zorro, tela, accesorio, prefijo = '') => {
    const id = prefijo + (zorro ? 'vtKitsu' : 'vtNeko');
    const par = fn => [-1,1].map(fn).join('');
    return `<svg viewBox="-80 -96 160 165" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}suelo" x2="0" y2="1"><stop stop-color="#ffa345"/><stop offset=".44" stop-color="#b94d32"/><stop offset="1" stop-color="#612e48"/></linearGradient>
        <radialGradient id="${id}pelo" cx=".36" cy=".27" r=".78"><stop stop-color="${zorro?'#ffcf55':'#fffefa'}"/><stop offset=".74" stop-color="${zorro?'#ff8f35':'#fff1dc'}"/><stop offset="1" stop-color="${zorro?'#d45032':'#e0ad98'}"/></radialGradient>
      </defs>
      <path fill="url(#${id}suelo)" d="M-66 22Q-64 58 0 59T66 22Z"/>
      <ellipse cy="27" rx="68" ry="23" fill="#288260"/><ellipse cy="21" rx="69" ry="24" fill="#91da52" stroke="#d7f780" stroke-width="3"/>
      <ellipse cy="24" rx="44" ry="11" fill="#397342" opacity=".5"/>
      <g class="vt-friend">
        <path class="vt-tail" fill="url(#${id}pelo)" stroke="#ad5239" stroke-width="2" d="M13 18Q51 20 49 -13Q78 16 41 24Q25 26 13 18"/>
        <ellipse cx="-12" cy="24" rx="11" ry="6" fill="#fff4cd"/><ellipse cx="12" cy="24" rx="11" ry="6" fill="#fff4cd"/>
        <path d="M-16 -14Q-31 3 -22 20Q0 28 22 20Q31 3 16 -14Z" fill="${tela}" stroke="#593454" stroke-width="2"/>
        <path d="M-14 -8L3 6M14 -8L-8 14" stroke="#fff4dc" stroke-width="5"/>
        <path d="M-23 10Q0 15 23 10" stroke="#45224b" stroke-width="9" fill="none"/>
        <circle cy="12" r="5" fill="#ffce52"/>
        ${par(d=>`<g transform="scale(${d} 1)"><g class="${d<0?'vt-paw':''}"><path d="M19 -7Q33 -4 36 7L23 13L14 2" fill="${tela}"/><ellipse cx="33" cy="9" rx="7" ry="8" fill="#fff7da"/></g></g>`)}
        <g class="vt-head">
          ${par(d=>`<g transform="scale(${d} 1)"><path d="M9 -56Q38 ${zorro?-108:-94} 36 -35L10 -39" fill="url(#${id}pelo)" stroke="#b15c45" stroke-width="2"/><path d="M18 -54L32 -70L31 -44" fill="#ff998d"/></g>`)}
          <path d="M-39 -32C-38 -77 38 -77 39 -32Q40 -6 0 -6T-39 -32" fill="url(#${id}pelo)"/>
          ${zorro?'<path d="M-39 -33Q-24 -22 0 -23Q24 -22 39 -33Q40 -6 0 -6T-39 -33" fill="#fff4da"/>':'<path d="M-29 -53Q-17 -66 3 -63Q-5 -43 -29 -53" fill="#dc894c"/>'}
          ${par(d=>`<g transform="scale(${d} 1)"><ellipse cx="24" cy="-23" rx="7" ry="4" fill="#ff887a" opacity=".7"/><g class="vt-eye"><ellipse cx="15" cy="-34" rx="5.7" ry="8" fill="#362037"/><circle cx="13" cy="-37" r="2.5" fill="white"/></g></g>`)}
          <path d="M-4 -28Q0 -31 4 -28Q0 -21 -4 -28" fill="#592433"/><path d="M-6 -22Q0 -16 6 -22" stroke="#672945" stroke-width="2" fill="none" stroke-linecap="round"/>
          ${accesorio}
        </g>
      </g>
      ${par(d=>`<g transform="translate(${d*49} 30)"><path d="M0 3Q-16 4 -12 -8Q0 -7 0 3Q0 -9 12 -8Q12 4 0 3" fill="#288260"/>${[0,72,144,216,288].map(a=>`<circle transform="rotate(${a})" cy="-5" r="4" fill="#fff4fb"/>`).join('')}<circle r="3" fill="#ff9a21"/></g>`)}
    </svg>`;
  };
  // Los niveles de trofeo ya ganados desbloquean el vestuario de los dos vecinos.
  const conjuntos = [
    ['Fiesta',0,'#e83956','#3c80c8',''],
    ['Sakura',1,'#b44083','#794bbc','<g transform="translate(23 -55)">' +
      [0,72,144,216,288].map(a => `<ellipse transform="rotate(${a})" cy="-7" rx="5" ry="7" fill="#ff9ac4" stroke="#fff"/>`).join('') +
      '<circle r="4" fill="#ffe262"/></g>'],
    ['Olas',3,'#237cbe','#15a39e','<path d="M-34 -47Q0 -58 34 -47" stroke="#143661" stroke-width="10" fill="none"/><path d="M-34 -47Q0 -58 34 -47" stroke="#7ae7fc" stroke-width="4" fill="none"/><circle cy="-52" r="7" fill="#fff"/><circle cy="-52" r="4" fill="#f4514b"/>'],
    ['Hoja de arce',6,'#c24224','#cb7030','<path transform="translate(-21 -51)" fill="#f3561c" stroke="#ffcc42" stroke-width="1.5" d="M0 6L-14 0L-8 -3L-11 -12L-4 -8L0 -19L4 -8L11 -12L8 -3L14 0Z"/>'],
    ['Luna',10,'#45318b','#202757','<path d="M-33 -47Q0 -60 33 -47" stroke="#6353ab" stroke-width="8" fill="none"/><path fill="#ffe587" d="M-13 -67Q-1 -47 13 -67Q8 -40 -13 -67"/>'],
    ['Festival de oro',16,'#d48619','#bb264b','<path d="M-16 -54L-21 -72L-8 -65L0 -79L8 -65L21 -72L16 -54Z" fill="#ffd146" stroke="#a4542f" stroke-width="2"/><circle cy="-63" r="4" fill="#e93950"/>']
  ];
  const totalGanado = P => Object.values(V(P).tr).reduce((s,n) => s + (Number(n) || 0), 0);
  const conjunto = P => {
    const item = conjuntos[V(P).atuendo];
    return item && item[1] <= totalGanado(P) ? item : conjuntos[0];
  };
  const ropero = (body,P) => {
    const total = totalGanado(P);
    body.innerHTML = `<div class="vt-ropa"><h2>Trajes para tus amigos de Inicio</h2>
      <p>Gana niveles de trofeo para conseguir más trajes.</p>
      <div class="vt-prendas">${conjuntos.map(([nombre, meta, color, otro, adorno], i) =>
        `<button type="button" ${total < meta ? 'disabled' : ''} data-prenda="${i}">
          ${vecinos(i%2, i%2 ? otro : color, adorno, 'prenda'+i)}
          <b>${nombre}</b><small>${total < meta ? total + ' / ' + meta + ' niveles' : 'Usar'}</small>
        </button>`).join('')}</div></div>`;
    const libres = [...body.querySelectorAll('[data-prenda]:enabled')];
    const marca = () => libres.forEach(b => {
      const activo = conjuntos[b.dataset.prenda] === conjunto(P);
      b.setAttribute('aria-pressed',String(activo));
      b.querySelector('small').textContent = activo ? 'En uso' : 'Usar';
    });
    marca();
    libres.forEach(b => b.onclick = () => {
      V(P).atuendo = Number(b.dataset.prenda);
      marca(); paseo(P); S('select'); if (K.save) K.save(P.id);
    });
    cur.nav = e => {
      if (!/^Arrow/.test(e.key)) return;
      e.preventDefault();
      const i = Math.max(0,libres.indexOf(document.activeElement));
      const n = getComputedStyle(body.querySelector('.vt-prendas')).gridTemplateColumns.split(' ').length;
      const salto = { ArrowLeft:-1, ArrowRight:1, ArrowDown:n, ArrowUp:-n }[e.key];
      libres[Math.max(0,Math.min(libres.length-1,i+salto))].focus();
    };
  };
  const paseo = P => {
    const plaza = document.querySelector('.kh-sec');
    if (!plaza) return;
    plaza.querySelectorAll('.vt-isla').forEach(el => el.remove());
    const traje = conjunto(P);
    for (const zorro of [false,true]) {
      const isla = document.createElement('div');
      isla.className = 'vt-isla ' + (zorro ? 'vt-kitsu' : 'vt-neko');
      isla.setAttribute('aria-hidden','true');
      isla.innerHTML = vecinos(zorro, traje[zorro ? 3 : 2], traje[4]);
      plaza.appendChild(isla);
    }
  };

  const refreshHub = (P) => { const hub = document.querySelector('.kx-hub'); if (!hub || !P) return; const v = V(P), b = hub.querySelector('.vt-hb'), g = hub.querySelector('.vt-hg');
    if (b) { const n = v.nw.length; b.querySelector('.kx-badge') ? (n ? b.querySelector('.kx-badge').textContent = n : b.querySelector('.kx-badge').remove()) : n && b.querySelector('.kx-rbi').insertAdjacentHTML('beforeend', `<i class="kx-badge">${n}</i>`); }
    if (g) g.classList.toggle('ready', giftReady(P)); };
  const addHubButtons = (P) => { const rbs = document.querySelector('.kx-hub .kx-rbs'); if (!rbs || rbs.querySelector('.vt-hb')) return;
    const mk = (cls, t, ico) => { const b = document.createElement('button'); b.className = 'kx-rb ' + cls; b.setAttribute('aria-label', t); b.innerHTML = `<span class="kx-rbi">${ico}</span><small>${t}</small>`; return b; };
    const vb = mk('vt-hb', 'Vitrina', ICO.vit), gb = mk('vt-hg', 'Regalo', ICO.gift);
    rbs.insertBefore(gb, rbs.firstChild); rbs.insertBefore(vb, gb.nextSibling);
    vb.onclick = () => { pressFx(vb); S('select'); const r = vb.getBoundingClientRect(); const go = () => open(P, 'tr'); K.ini && K.ini.iris ? K.ini.iris(r.left + r.width / 2, r.top + r.height / 2, '#2b1838', go) : go(); };
    gb.onclick = () => { pressFx(gb); if (giftReady(P)) { S('select'); gift(P, () => refreshHub(P)); } else { S('select'); open(P, 'gf'); } };
    refreshHub(P); };
  const auto = (P) => { if (!P || !document.querySelector('.kx-hub')) return; if (busy()) return setTimeout(() => auto(P), 1500);
    const up = scan(P); K.save && K.save(P.id); refreshHub(P);
    const next = () => { if (giftReady(P) && !shown[P.id] && !busy() && document.querySelector('.kx-hub')) { shown[P.id] = 1; gift(P, () => refreshHub(P)); } };
    if (up.length) reveal(P, up, () => { refreshHub(P); setTimeout(next, 400); }); else next(); };
  const T = K.ini;
  if (T && T.bindHub && document.body.classList.contains('kx-on')) {
    const b0 = T.bindHub; T.bindHub = function (P, tab) { const r = b0.apply(this, arguments); try { paseo(P); addHubButtons(P); clearTimeout(auto._t); auto._t = setTimeout(() => auto(P), 900); } catch (e) { } return r; };
  }

  // ---------- sincronización: unir P.vit de dos aparatos sin perder regalos ni trofeos ----------
  if (K.mergeP) { const m0 = K.mergeP; K.mergeP = (x, y) => { const out = m0(x, y); try { const a = x.vit || {}, b = y.vit || {}; if (a.d || b.d || a.n || b.n) { const v = out.vit = Object.assign({}, b, a);
        v.d = [a.d || '', b.d || ''].sort()[1]; v.n = Math.max(a.n || 0, b.n || 0); v.best = Math.max(a.best || 0, b.best || 0); v.seeded = a.seeded || b.seeded;
        v.tr = Object.assign({}, b.tr || {}, a.tr || {}); for (const [k, n] of Object.entries(b.tr || {})) v.tr[k] = Math.max(v.tr[k] || 0, n);
        v.nw = [...new Set([].concat(a.nw || [], b.nw || []))]; v.pj = [...new Set([].concat(a.pj || [], b.pj || []))]; } } catch (e) { } return out; }; }

  K.VIT = { open, gift, scan, tiers, SER, giftReady, reveal, trophy };
})();
