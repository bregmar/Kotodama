// Kotodama RPG: cinemáticas épicas de los poderes definitivos (pedido de Mario 2026-12-20).
// «Las nubes del cielo se abren, una deidad japonesa lanza una espada enorme y pasa al juego, donde la espada es
// exageradamente enorme». Cada definitivo = video (Nano Banana + Kling, sonido MMAudio) + remate dentro del juego.
// Se engancha en la pelea con K.rpgPx.ULT[fx] (ver rpg-pixel-pelea.js); no toca la pelea.
// Para sumar un definitivo: K.rpgCine.reg('fx', { vid: 'img/rpg/cine/<nombre>', kan: '天剣', game: async (ctx, a, pw) => {…} }).
// Sin video (o si falla) se ve solo el remate. localStorage.kRpgCine='0' quita los videos.
(function () {
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E) return;
  const { clamp, rnd, GX, GY, FW, FH, ramp, Px } = E;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const ease = (k) => 1 - Math.pow(1 - k, 3), easeIn = (k) => k * k * k;
  const LIB = {}; const AUD = {};

  // ------------------------------------------------------------------ sonido del video (WebAudio: en iPad el video va mudo)
  const loadAud = (src) => AUD[src] || (AUD[src] = fetch(src + '.m4a').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => { const a = E.ac(); if (!a) return no(); a.decodeAudioData(b, ok, no); })).catch(() => null));
  const playAud = (buf, at = 0) => { const a = E.ac(); if (!a || !buf) return null; try { if (a.state === 'suspended') a.resume(); const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = .9; s.connect(g); g.connect(a.destination); s.start(0, at); return { stop: () => { try { g.gain.setTargetAtTime(0, a.currentTime, .08); s.stop(a.currentTime + .4); } catch (e) { } } }; } catch (e) { return null; } };
  const vidOn = () => { try { return localStorage.kRpgCine !== '0'; } catch (e) { return true; } };

  // ------------------------------------------------------------------ el video a pantalla completa, con franjas de cine
  const css = document.createElement('style'); css.textContent = `
.rc-cine{position:absolute;inset:0;z-index:50;background:#000;overflow:hidden;pointer-events:auto;opacity:0;transition:opacity .25s}
.rc-cine.on{opacity:1}
.rc-cine video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.04);animation:rcPush 14s linear forwards}
@keyframes rcPush{to{transform:scale(1.14)}}
.rc-bar{position:absolute;left:0;right:0;height:0;background:#000;z-index:2;transition:height .5s cubic-bezier(.2,.8,.2,1)}
.rc-bar.t{top:0}.rc-bar.b{bottom:0}.rc-cine.on .rc-bar{height:9vh}
.rc-kan{position:absolute;right:6vw;top:50%;transform:translateY(-50%);z-index:3;writing-mode:vertical-rl;font:900 clamp(44px,11vh,110px)/1 "Hiragino Mincho ProN","Yu Mincho",serif;color:#fff6d8;letter-spacing:.12em;text-shadow:0 0 18px #ffb84a,0 0 40px #ff8a2a,3px 3px 0 #1a0f22;opacity:0;animation:rcKan 2.8s .3s forwards}
@keyframes rcKan{0%{opacity:0;transform:translateY(-50%) scale(1.6);filter:blur(8px)}18%{opacity:1;transform:translateY(-50%) scale(1);filter:none}80%{opacity:1}100%{opacity:0;transform:translateY(-52%) scale(1)}}
.rc-nm{position:absolute;left:0;right:0;bottom:calc(9vh + 14px);z-index:3;text-align:center;color:#fff;font:800 clamp(18px,3.4vh,30px)/1.1 "Trebuchet MS",system-ui,sans-serif;letter-spacing:.08em;text-shadow:2px 2px 0 #1a0f22,0 0 16px #000;opacity:0;animation:rcNm 3s .5s forwards}
.rc-nm small{display:block;font-size:.5em;letter-spacing:.3em;color:#f1d58a;margin-top:4px;text-transform:uppercase}
@keyframes rcNm{0%{opacity:0;transform:translateY(10px)}15%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}
.rc-skip{position:absolute;right:16px;bottom:calc(9vh + 12px);z-index:4;color:#fff8;font:600 12px system-ui;letter-spacing:.1em;opacity:0;transition:opacity .4s}
.rc-cine.sk .rc-skip{opacity:1}
.rc-wh{position:absolute;inset:0;background:#fff;z-index:5;opacity:0;pointer-events:none;transition:opacity .22s}
.rc-wh.on{opacity:1}`; document.head.appendChild(css);

  const playVideo = (ctx, spec, a, pw) => new Promise(async (done) => {
    const src = spec.vid; const audP = loadAud(src);
    const el = document.createElement('div'); el.className = 'rc-cine';
    el.innerHTML = `<video muted playsinline webkit-playsinline preload="auto"></video><i class="rc-bar t"></i><i class="rc-bar b"></i><div class="rc-kan">${spec.kan || ''}</div><div class="rc-nm">${pw.n}<small>${a.n}</small></div><span class="rc-skip">Toca para saltar</span><div class="rc-wh"></div>`;
    const v = el.querySelector('video'); v.muted = true; v.setAttribute('muted', ''); v.src = src + '.mp4';
    ctx.root.appendChild(el); let fin = false, snd = null;
    const end = async () => { if (fin) return; fin = true; clearTimeout(guard); snd && snd.stop(); el.querySelector('.rc-wh').classList.add('on'); await sleep(230); done(true); setTimeout(() => { el.style.transition = 'opacity .35s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 400); }, 60); };
    const fail = () => { if (fin) return; fin = true; clearTimeout(guard); snd && snd.stop(); el.remove(); done(false); };
    let guard = setTimeout(fail, 6000); // si no carga en 6 s, solo el remate en el juego
    v.addEventListener('ended', end); v.addEventListener('error', fail);
    v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime > v.duration - .28) end(); });
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (el.classList.contains('sk')) end(); });
    const ready = () => new Promise(r => { if (v.readyState >= 3) return r(); v.addEventListener('canplay', r, { once: true }); v.addEventListener('canplaythrough', r, { once: true }); });
    await Promise.race([ready(), sleep(5500)]); if (fin) return;
    const buf = await Promise.race([audP, sleep(1200).then(() => null)]); if (fin) return;
    try { await v.play(); } catch (e) { return fail(); }
    clearTimeout(guard); guard = setTimeout(end, (v.duration || 14) * 1000 + 1500);
    snd = playAud(buf, v.currentTime); el.classList.add('on'); setTimeout(() => el.classList.add('sk'), 1200);
  });
  const prefetch = (fx) => { const s = LIB[fx]; if (!s || !s.vid || s._pf) return; s._pf = 1; try { fetch(s.vid + '.mp4').catch(() => { }); loadAud(s.vid); } catch (e) { } };

  // ------------------------------------------------------------------ herramientas para los remates en el juego
  // nubes que se abren en lo alto del campo (se dibujan en pixeles del juego)
  const skyHole = (ctx, o) => { const st = { open: 0, a: 1, x: o.x, col: o.col || [255, 226, 140] }; const rm = ctx.addDraw((g, dt, T) => { const W = ctx.W, H = ctx.H, cx = Math.round(st.x - ctx.camX), cy = Math.round(H * .02); const R = st.open * W * .34;
      g.globalAlpha = st.a; // nubes oscuras en franja
      for (let i = 0; i < 70; i++) { const px = ((E.hash(i, 3) * 1.4 - .2) * W), py = E.hash(i, 5) * H * .2 - 6, r = 8 + E.hash(i, 7) * 18; const dx = (px - cx) / 1.7, d = Math.hypot(dx, py - cy); if (d < R) continue; const push = R > 0 ? Math.max(0, 1 - (d - R) / 40) * 6 : 0; g.fillStyle = i % 3 ? '#2a1d44' : '#3d2c5a'; const x = px + Math.sign(dx) * push + Math.sin(T * .6 + i) * 2; g.beginPath(); g.ellipse(Math.round(x), Math.round(py - push * .4), r, r * .55, 0, 0, 6.3); g.fill(); g.fillStyle = `rgba(${st.col.join(',')},${clamp(1 - (d - R) / 30, 0, 1) * .55 * st.open})`; g.fillRect(Math.round(x - r * .6), Math.round(py + r * .35), Math.round(r * 1.2), 1); }
      if (st.open > 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -.5 + i * .125 + Math.sin(T * .8 + i) * .02; const al = (.05 + Math.sin(T * 2 + i * 1.3) * .02) * st.open; g.fillStyle = `rgba(${st.col.join(',')},${al})`; g.beginPath(); g.moveTo(cx - R * .6, cy); g.lineTo(cx + R * .6, cy); g.lineTo(cx + Math.sin(a) * H * 1.4 + R * .3, H); g.lineTo(cx + Math.sin(a) * H * 1.4 - R * .3, H); g.fill(); } }
    }); st.rm = rm; return st; };
  // grietas que corren por el suelo desde el punto del golpe
  const cracks = (ctx, x, y, col = '#fff1b0', n = 9, len = 1) => { const L = []; for (let i = 0; i < n; i++) { let px = x, py = y; const a = (i / n) * 6.28 + rnd(-.2, .2), pts = [[px, py]]; for (let k = 0; k < 9; k++) { const aa = a + rnd(-.5, .5); px += Math.cos(aa) * rnd(5, 11) * len; py += Math.sin(aa) * rnd(1.5, 3.5) * len; pts.push([px, py]); } L.push(pts); }
    const st = { k: 0, a: 1 }; const rm = ctx.addDraw((g) => { const cam = ctx.camX; g.globalAlpha = st.a; for (const pts of L) { const m = Math.max(1, Math.floor(pts.length * st.k)); for (let i = 1; i < m; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const s = Math.max(1, Math.hypot(x1 - x0, y1 - y0)); for (let t = 0; t <= s; t++) { const X = Math.round(x0 + (x1 - x0) * t / s - cam), Y = Math.round(y0 + (y1 - y0) * t / s); g.fillStyle = '#1a0f22'; g.fillRect(X, Y, 2, 2); g.fillStyle = col; g.fillRect(X, Y, 1, 1); } } } });
    ctx.tween(.35, k => { st.k = k; }); return { fade: (d = .6) => ctx.tween(d, k => { st.a = 1 - k; }).then(rm) }; };
  // anillo de choque aplastado (perspectiva), grueso
  const shock = (ctx, x, y, col, R, d) => { const st = { t: 0 }; const rm = ctx.addDraw((g, dt) => { st.t += dt; const k = st.t / d; if (k >= 1) return; const r = R * ease(k), cx = Math.round(x - ctx.camX); g.globalAlpha = 1 - k; g.fillStyle = col; const w = Math.max(1, Math.round(4 * (1 - k))); for (let a = 0; a < 6.283; a += 1.2 / Math.max(8, r)) g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .32), w + 1, w); }); setTimeout(rm, d * 1000 + 50); };
  const launch = (ctx, t, h, d = .7) => ctx.tween(d, k => { t.dy = -Math.sin(k * Math.PI) * h; t.dx = Math.sin(k * Math.PI * 4) * 2; }).then(() => { t.dy = 0; t.dx = 0; });
  const rise = (ctx, x, y, w, col, n = 40) => { const P = []; for (let i = 0; i < n; i++) P.push({ x: x + rnd(-w, w), y: y - rnd(0, 120), v: rnd(.4, 1.4), l: rnd(.6, 1.4) }); const rm = ctx.addDraw((g, dt) => { let alive = 0; for (const p of P) { p.l -= dt; if (p.l <= 0) continue; alive++; p.y -= p.v; g.globalAlpha = clamp(p.l, 0, 1); g.fillStyle = Math.random() < .3 ? '#ffffff' : col; g.fillRect(Math.round(p.x - ctx.camX), Math.round(p.y), 1 + (p.v > 1 ? 1 : 0), 1); } if (!alive) setTimeout(rm, 0); }); };
  // sprite gigante teñido y con brillo
  const TT = new Map(); const tint = (cv, col, a) => { const key = cv; let m = TT.get(key); if (!m) TT.set(key, m = {}); const k2 = col + a; if (m[k2]) return m[k2]; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.globalAlpha = a; g.fillRect(0, 0, c.width, c.height); return (m[k2] = c); };

  // arte de la deidad (recorte del cuadro de Nano Banana) llevado a pixel art del tamaño justo del juego:
  // se reduce con suavizado al tamaño en pixeles internos y se cuantiza (colores, alfa duro, contorno), así se ve nítido y no en bloques
  const IMG = {}; const img = (src) => IMG[src] || (IMG[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  const PXC = new Map(); const pixelize = (im, h, o = {}) => { const key = im.src + h + (o.soft ? 's' : ''); if (PXC.has(key)) return PXC.get(key); const w = Math.max(1, Math.round(im.width * h / im.height)); const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 1, 1, w, h);
    const d = g.getImageData(0, 0, w + 2, h + 2), a = d.data, q = 14, A = new Uint8Array((w + 2) * (h + 2));
    for (let i = 0; i < A.length; i++) { const al = a[i * 4 + 3]; if (o.soft) { A[i] = al > 30 ? 1 : 0; a[i * 4 + 3] = al < 30 ? 0 : Math.min(255, Math.round(al / 64) * 64 + 63); } else { A[i] = al > 110 ? 1 : 0; a[i * 4 + 3] = A[i] ? 255 : 0; } for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.round(a[i * 4 + k] / q) * q; }
    if (!o.soft) for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) { const i = y * (w + 2) + x; if (A[i]) continue; if ((x > 0 && A[i - 1]) || (x < w + 1 && A[i + 1]) || (y > 0 && A[i - w - 2]) || (y < h + 1 && A[i + w + 2])) { a[i * 4] = 26; a[i * 4 + 1] = 15; a[i * 4 + 2] = 34; a[i * 4 + 3] = 255; } }
    g.putImageData(d, 0, 0); PXC.set(key, c); return c; };

  // espada colosal (la del juego, más grande y detallada que la de la pelea)
  let SWORD = null; const swordSpr = () => { if (SWORD) return SWORD; const w = 56, h = 260, cx = 28, p = new Px(w, h); const S = ramp('#e4ecf8'), Gd = ramp('#f0c04a'), Rd = ramp('#c8303c'), Dk = ramp('#2a2a3a');
    p.ell(cx, 7, 6, 6, Gd); p.ell(cx, 7, 2.5, 2.5, Rd); p.rr(cx - 4.5, 12, 9, 44, 2, Rd); for (let y = 15; y < 54; y += 5) { p.line(cx - 4, y, cx + 4, y + 3, Dk[2]); p.line(cx - 4, y + 3, cx + 4, y, Gd[3]); }
    p.ell(cx, 61, 20, 6.5, Gd); p.ell(cx, 61, 8, 2.5, Gd[1], { flat: 1 }); for (let k = 0; k < 8; k++) { const a = k * .785; p.set(cx + Math.cos(a) * 15, 61 + Math.sin(a) * 4.5, Gd[4]); }
    p.rr(cx - 7, 66, 14, 8, 1, Gd);
    p.poly([[cx - 10, 74], [cx + 10, 74], [cx + 9, 228], [cx, 259], [cx - 9, 228]], S); p.poly([[cx - 1, 74], [cx + 1, 74], [cx + 1, 232], [cx, 250], [cx - 1, 232]], [255, 255, 255], { flat: 1 });
    p.line(cx + 5, 78, cx + 5, 224, S[2]); p.line(cx - 6, 80, cx - 6, 222, S[4]);
    for (let y = 90; y < 220; y += 7) { const o = Math.sin(y * .21) * 2; p.set(cx + 6 + o, y, [255, 255, 255]); p.set(cx + 6 + o, y + 1, S[4]); } // hamon
    for (let i = 0; i < 7; i++) { p.set(cx - 3, 92 + i * 18, Gd[4]); p.set(cx - 3, 93 + i * 18, Gd[3]); } // kanji grabados (puntos)
    p.outline([60, 40, 20], .6, [255, 230, 140]); return (SWORD = p.canvas()); };

  const V = 'img/rpg/cine/';
  // ------------------------------------------------------------------ remates dentro del juego
  const GAME = {
    // la espada exageradamente enorme baja entre las nubes y se clava en medio de los malos
    skysword: async (ctx, a, pw, o = {}) => { const fs = ctx.foes(); const cx = ctx.centerOf(fs), gy = ctx.gy, sw = swordSpr(); const S = Math.max(2, Math.round(ctx.W * .34 / sw.width)); const SW = sw.width * S, SH = sw.height * S;
      ctx.darkTo(.55, .01); const hole = skyHole(ctx, { x: cx }); hole.open = 1; ctx.flash('#ffffff');
      const dio = await img(V + 'tenken-diosa.webp'); const dh = Math.round(ctx.H * .55), dart = dio ? pixelize(dio, dh, { soft: 1 }) : null; const dv = { a: 0 };
      const rmD = ctx.addDraw((g, dt, T) => { if (!dart || dv.a <= 0) return; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'lighter'; g.globalAlpha = dv.a * (.75 + Math.sin(T * 3) * .1); g.drawImage(dart, Math.round(cx - ctx.camX - dart.width / 2), Math.round(-dh * .08 + Math.sin(T * 1.5) * 2)); });
      await ctx.tween(.35, k => { dv.a = k; });
      const b = { y: -SH, a: 1, glow: 0, trail: [] }; const tipY = gy + 14;
      const rm = ctx.addDraw((g, dt, T) => { const x = Math.round(cx - ctx.camX - SW / 2); g.imageSmoothingEnabled = false;
        b.trail.forEach((ty, i) => { g.globalAlpha = .12 * (i + 1) / b.trail.length * b.a; g.drawImage(sw, x, Math.round(ty), SW, SH); });
        g.globalAlpha = b.a; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.25 + b.glow * .4 + Math.sin(T * 9) * .05) * b.a; g.drawImage(sw, x - S * 2, Math.round(b.y), SW, SH); g.drawImage(sw, x + S * 2, Math.round(b.y), SW, SH); g.globalCompositeOperation = 'source-over'; g.globalAlpha = b.a; g.drawImage(sw, x, Math.round(b.y), SW, SH);
        if (b.glow > 0) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x + SW / 2, tipY, 2, x + SW / 2, tipY, 90); gr.addColorStop(0, `rgba(255,240,180,${.7 * b.glow})`); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(x + SW / 2 - 90, tipY - 90, 180, 180); } });
      ctx.sfx.tone(70, 1.2, 'sawtooth', .03, 2.4); await sleep(120);
      await ctx.tween(.42, k => { b.y = -SH + (tipY - SH + 10 + SH) * easeIn(k) - 10; b.trail.push(b.y); if (b.trail.length > 5) b.trail.shift(); ctx.shake(.4 + k); });
      b.trail = []; ctx.hold(.3); ctx.flash('#fff6d0'); ctx.shake(3.2); ctx.sfx.noise(.9, .26, 90); ctx.sfx.tone(46, 1, 'square', .1, .3); setTimeout(() => ctx.sfx.noise(1.2, .12, 400), 120);
      b.glow = 1; const cr = cracks(ctx, cx, tipY - 6, '#fff1b0', 11, 1.4); shock(ctx, cx, tipY - 4, '#ffffff', ctx.W * .5, .6); shock(ctx, cx, tipY - 4, '#ffe27a', ctx.W * .85, .9); setTimeout(() => shock(ctx, cx, tipY - 4, '#ffb84a', ctx.W * 1.2, 1.1), 150);
      ctx.debris(cx, tipY - 4, 90); ctx.sparks(cx, tipY - 12, '#fff6c0', 60, 4.5);
      for (const t of fs) { ctx.hit(a, t, pw.p, { big: 1 }); launch(ctx, t, 28, .8); }
      await sleep(o.q ? 450 : 1100); hole.open = .8; ctx.tween(.6, k => { b.glow = 1 - k; dv.a = 1 - k; });
      rise(ctx, cx, tipY - 20, SW * .5, '#ffe9a8', 80); cr.fade(.7); await ctx.tween(.7, k => { b.a = 1 - k; hole.a = 1 - k; }); rm(); rmD(); hole.rm(); await ctx.darkTo(0, .4); },

    // el Yokozuna celestial: el dios del sumo cae del cielo sobre el campo y todo tiembla
    giantstomp: async (ctx, a, pw, o = {}) => { const fs = ctx.foes(); const cx = ctx.centerOf(fs), gy = ctx.gy; const im = await img(V + 'yokozuna-dios.webp');
      ctx.darkTo(.5, .01); const hole = skyHole(ctx, { x: cx, col: [255, 210, 120] }); hole.open = 1; ctx.flash('#ffffff');
      const h = Math.round(ctx.H * .8), art = im ? pixelize(im, h) : null; const b = { y: -h - 20, a: 1, sq: 0, glow: 0 };
      const rm = ctx.addDraw((g, dt, T) => { if (!art) return; const sw = art.width * (1 + b.sq * .12), sh = art.height * (1 - b.sq * .1); const x = Math.round(cx - ctx.camX - sw / 2), y = Math.round(b.y + art.height - sh); g.imageSmoothingEnabled = false;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.18 + b.glow * .35) * b.a; g.drawImage(art, x - 3, y - 2, sw + 6, sh + 4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = b.a; g.drawImage(art, x, y, Math.round(sw), Math.round(sh));
        // polvo del suelo tapa la parte baja
        const fg = g.createLinearGradient(0, gy - 30, 0, gy + 20); fg.addColorStop(0, 'rgba(216,192,160,0)'); fg.addColorStop(1, `rgba(216,192,160,${.85 * b.a})`); g.fillStyle = fg; g.fillRect(x - 20, gy - 30, sw + 40, 60); });
      ctx.sfx.tone(90, 1, 'triangle', .05, .5); const landY = gy - h * .8;
      await ctx.tween(.45, k => { b.y = -h - 20 + (landY + h + 20) * easeIn(k); ctx.shake(.3 + k); });
      ctx.hold(.25); ctx.flash('#fff6d0'); ctx.shake(3.6); ctx.sfx.noise(1.2, .28, 70); ctx.sfx.tone(40, 1.2, 'square', .11, .3); b.glow = 1;
      ctx.tween(.25, k => { b.sq = Math.sin(k * Math.PI); });
      const cr = cracks(ctx, cx, gy, '#ffd27a', 14, 1.8); shock(ctx, cx, gy, '#ffffff', ctx.W * .6, .5); shock(ctx, cx, gy, '#ffd27a', ctx.W, .9); ctx.debris(cx - 40, gy, 70); ctx.debris(cx + 40, gy, 70);
      for (const t of fs) { ctx.hit(a, t, pw.p * .6, { big: 1 }); launch(ctx, t, 36, .7); }
      // shiko: dos pisadas más, réplicas que lanzan a todos
      for (let i = 0; i < (o.q ? 1 : 2); i++) { await sleep(420); await ctx.tween(.18, k => { b.y = landY - Math.sin(k * Math.PI / 2) * 14; }); await ctx.tween(.08, k => { b.y = landY - 14 + 14 * k; }); ctx.flash('#fff1c0'); ctx.shake(2.4 - i * .6); ctx.sfx.noise(.6, .2, 90); ctx.sfx.tone(48, .6, 'square', .09, .4); ctx.tween(.2, k => { b.sq = Math.sin(k * Math.PI) * .6; }); ctx.debris(cx + rnd(-50, 50), gy, 40); shock(ctx, cx, gy, '#ffe27a', ctx.W * .8, .6);
        for (const t of fs) { ctx.hit(a, t, pw.p * .2, { big: 1 }); launch(ctx, t, 22, .45); } }
      await sleep(o.q ? 200 : 600); cr.fade(.7); await ctx.tween(o.q ? .5 : .8, k => { b.y = landY - k * ctx.H * 1.6; b.a = 1 - k * .7; b.glow = 1 - k; hole.a = 1 - k; }); rm(); hole.rm(); await ctx.darkTo(0, .4); },

    // el jabalí de la montaña: viene desde el horizonte, crece hasta llenar la pantalla y arrolla a todos
    giantboar: async (ctx, a, pw, o = {}) => { const fs = ctx.foes(); const gy = ctx.gy, W = ctx.W, H = ctx.H; const cx = ctx.centerOf(fs); const im = await img(V + 'inoyama-jabali.webp');
      ctx.darkTo(.55, .01); ctx.flash('#ffd0a0'); const FL = [];
      const sizes = [.25, .4, .6, .85, 1.15, 1.5, 2, 2.7].map(f => Math.round(H * f)); const arts = im ? sizes.map(h => pixelize(im, h)) : null; const b = { s: .2, a: 1, x: cx + W * .25 };
      const rm = ctx.addDraw((g, dt, T) => { if (!arts) return; const hh = H * b.s; let k = 0; while (k < sizes.length - 1 && sizes[k] < hh) k++; const art = arts[k]; const sc = hh / art.height; const w = art.width * sc, x = b.x - ctx.camX - w / 2, y = gy + 6 - hh + Math.sin(T * 30) * 2 * b.s; g.imageSmoothingEnabled = false;
        if (Math.random() < .95) for (let i = 0; i < 5; i++) FL.push({ x: b.x + rnd(-w * .4, w * .4), y: y + rnd(0, hh * .7), l: rnd(.3, .8), v: rnd(.5, 1.8) });
        g.globalCompositeOperation = 'lighter'; for (const p of FL) { p.l -= dt; p.y -= p.v; if (p.l <= 0) continue; g.globalAlpha = clamp(p.l * 1.5, 0, 1); g.fillStyle = p.l > .5 ? '#ffe07a' : p.l > .25 ? '#ff8a2a' : '#c83a1a'; const s = p.l > .5 ? 3 : 2; g.fillRect(Math.round(p.x - ctx.camX), Math.round(p.y), s, s); }
        for (let i = FL.length - 1; i >= 0; i--) if (FL[i].l <= 0) FL.splice(i, 1);
        g.globalAlpha = .4 * b.a; g.drawImage(art, Math.round(x - 3), Math.round(y - 2), Math.round(w + 6), Math.round(hh + 4)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = b.a; g.drawImage(art, Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); });
      ctx.sfx.noise(1.6, .1, 200); const hitSet = new Set(); let lastStep = 0;
      await ctx.tween(1.1, k => { b.s = .2 + 2.4 * easeIn(k); b.x = cx + W * .25 * (1 - k) - W * .05 * k; ctx.shake(.4 + k * 1.6); if (k - lastStep > .08) { lastStep = k; ctx.debris(b.x + rnd(-20, 20), gy, 4 + Math.round(k * 10)); ctx.sfx.noise(.08, .08 + k * .1, 90); }
        if (b.s > .7) for (const t of fs) if (!hitSet.has(t)) { hitSet.add(t); ctx.hit(a, t, pw.p, { big: 1 }); ctx.hold(.06); ctx.sparks(t.x, t.y - 16, '#ffb070', 40, 4); launch(ctx, t, 70, 1.1); ctx.sfx.tone(70, .3, 'square', .08, .4); } });
      ctx.flash('#ff9a4a'); ctx.shake(3); ctx.sfx.noise(1, .25, 80); b.a = 0; rm();
      rise(ctx, cx, gy, W * .6, '#ff9a4a', 160); const cr = cracks(ctx, cx, gy + 4, '#ff7a2a', 10, 1.5); await sleep(o.q ? 400 : 1300); cr.fade(.6); await ctx.darkTo(0, .5); }
  };

  // ------------------------------------------------------------------ registro
  const reg = (fx, spec) => { LIB[fx] = spec; E.ULT = E.ULT || {}; E.ULT[fx] = async (ctx, a, pw) => {
      // el héroe invoca: se oscurece, aro de oro, y empieza el video
      ctx.darkTo(.7, .35); a.anim = 'cast'; ctx.ring(a.x, a.y, '#ffe27a', 26, .6); ctx.sparks(a.x, a.y - 20, '#ffe27a', 30, 2); ctx.sfx.SX.ok && ctx.sfx.SX.ok(); await sleep(650);
      let shown = false; if (spec.vid && vidOn()) shown = await playVideo(ctx, spec, a, pw);
      if (!shown) ctx.title(spec.kan || '', pw.n, a.n);
      a.anim = 'idle'; await (spec.game || GAME[fx])(ctx, a, pw); };
    if (window.requestIdleCallback) requestIdleCallback(() => prefetch(fx)); else setTimeout(() => prefetch(fx), 3000); };
  K.rpgCine = { reg, LIB, GAME, prefetch, playVideo, tools: { skyHole, cracks, shock, launch, rise, tint, swordSpr } };


  // ------------------------------------------------------------------ cortes anime (franjas en diagonal con el arte de cada kami)
  css.textContent += `
.rc-cut{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden}
.rc-cut .bg{position:absolute;inset:0;background:radial-gradient(ellipse at center,#3a1250 0,#0a0414 70%);opacity:0;animation:rcFade .3s forwards}
.rc-pan{position:absolute;top:-10%;height:120%;width:40%;overflow:hidden;transform:skewX(-14deg) translateY(-110%);border-left:4px solid #ffe9a8;border-right:4px solid #ffe9a8;box-shadow:0 0 0 3px #1a0f22,0 0 30px #ffb84a88;animation:rcDrop .42s cubic-bezier(.2,1.4,.4,1) forwards}
.rc-pan i{position:absolute;inset:0 -30%;background-size:cover;background-position:center;transform:skewX(14deg) scale(1.15);animation:rcZoom 3s linear forwards}
.rc-pan b{position:absolute;left:0;right:0;bottom:16%;text-align:center;transform:skewX(14deg);font:900 clamp(16px,3vh,26px)/1 "Trebuchet MS",system-ui;color:#fff;letter-spacing:.12em;text-shadow:2px 2px 0 #1a0f22,0 0 12px #000}
.rc-pan:nth-child(3){top:auto;bottom:-10%;transform:skewX(-14deg) translateY(110%)}
@keyframes rcDrop{to{transform:skewX(-14deg) translateY(0)}}
@keyframes rcZoom{to{transform:skewX(14deg) scale(1.35)}}
@keyframes rcFade{to{opacity:1}}
.rc-cut h2{position:absolute;left:0;right:0;top:50%;margin:0;transform:translateY(-50%) scale(2);opacity:0;text-align:center;z-index:3;font:900 clamp(40px,10vh,96px)/1 "Hiragino Mincho ProN","Yu Mincho",serif;color:#fff6d8;letter-spacing:.14em;text-shadow:0 0 20px #ffb84a,0 0 50px #ff6a2a,4px 4px 0 #1a0f22;animation:rcTit .5s .95s cubic-bezier(.2,1.5,.4,1) forwards}
.rc-cut h2 small{display:block;font:800 clamp(16px,3vh,26px)/1.3 "Trebuchet MS",system-ui;letter-spacing:.1em;color:#fff;margin-top:8px;text-shadow:2px 2px 0 #1a0f22}
@keyframes rcTit{to{opacity:1;transform:translateY(-50%) scale(1)}}
.rc-cut.boss .bg{background:radial-gradient(ellipse at center,#5a0a1a 0,#080208 70%)}
.rc-cut.boss h2{color:#ffd0d0;text-shadow:0 0 20px #ff2a4a,0 0 50px #8a0a2a,4px 4px 0 #1a0f22}
.rc-cut.out{transition:opacity .3s;opacity:0}`;
  const cutIn = (ctx, panels, kan, sub, cls = '', ms = 2300) => new Promise(r => { const el = document.createElement('div'); el.className = 'rc-cut ' + cls;
    el.innerHTML = `<div class="bg"></div>` + panels.map((p, i) => `<div class="rc-pan" style="left:${-6 + i * 36}%;animation-delay:${i * .16}s"><i style="background-image:url(${p.img})"></i><b>${p.n || ''}</b></div>`).join('') + `<h2>${kan}<small>${sub}</small></h2>`;
    const st = el.querySelectorAll('.rc-pan'); st.forEach((e, i) => { if (i === 1) { e.style.top = 'auto'; e.style.bottom = '-10%'; e.style.transform = 'skewX(-14deg) translateY(110%)'; } });
    ctx.root.appendChild(el); [0, 160, 320].forEach((d, i) => setTimeout(() => { ctx.sfx.noise(.25, .12, 1800); ctx.sfx.tone(300 + i * 150, .2, 'sawtooth', .04, 2); }, d)); setTimeout(() => { ctx.sfx.tone(110, 1.2, 'square', .06, .5); ctx.sfx.noise(.8, .14, 200); }, 950);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); r(); }, 300); }, ms); });

  // ------------------------------------------------------------------ combo del trío: los tres kami bajan juntos
  const HERO_KAMI = { kaito: { img: V + 'tenken-k.webp', fx: 'skysword', kami: 'Amaterasu' }, zumian: { img: V + 'yokozuna-k.webp', fx: 'giantstomp', kami: 'Dios del Sumo' }, ino: { img: V + 'inoyama-k.webp', fx: 'giantboar', kami: 'Marishiten' } };
  const comboKami = async (ctx, trio) => { const hs = trio.filter(h => HERO_KAMI[h.id]); ctx.darkTo(.75, .3); hs.forEach(h => { h.anim = 'cast'; ctx.ring(h.x, h.y, '#ffe27a', 24, .6); });
    await cutIn(ctx, hs.map(h => ({ img: HERO_KAMI[h.id].img, n: h.n })), '三神降臨', 'Descenso de los Tres Kami', '', 2500);
    // orden: el jabalí arrasa, el yokozuna aplasta, la espada remata
    const ord = ['ino', 'zumian', 'kaito']; for (const id of ord) { const h = hs.find(u => u.id === id); if (!h || !ctx.foes().length) continue; await GAME[HERO_KAMI[id].fx](ctx, h, { p: .75, n: '' }, { q: 1 }); ctx.darkTo(.6, .15); }
    trio.forEach(h => { h.anim = 'idle'; }); await ctx.darkTo(0, .4); };

  // ------------------------------------------------------------------ jefes: entrada épica y ataque especial cada 3 turnos
  const bossIntro = async (ctx, b) => { ctx.darkTo(.85, .4); ctx.sfx.noise(1.6, .14, 80); ctx.sfx.tone(55, 2, 'sawtooth', .05, .6); const hole = skyHole(ctx, { x: b.x, col: [255, 60, 90] }); ctx.tween(1.2, k => { hole.open = k; }); ctx.shake(1);
    const aura = ctx.addDraw((g, dt, T) => { const x = Math.round(b.x - ctx.camX), y = b.y; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const r = 18 + i * 7 + Math.sin(T * 4 + i) * 3; g.globalAlpha = .12; g.fillStyle = i % 2 ? '#ff2a5a' : '#8a2aff'; g.beginPath(); g.ellipse(x, y - 20, r, r * 1.2, 0, 0, 6.3); g.fill(); } if (Math.random() < .8) ctx.sparks(b.x + rnd(-14, 14), y - rnd(0, 40), '#ff4a7a', 1, 1); });
    b.flash = .6; await sleep(700);
    await cutIn(ctx, [], '強敵', b.n, 'boss', 2000);
    ctx.flash('#ff2a4a'); ctx.shake(2.4); ctx.sfx.noise(.8, .2, 90); await sleep(400); aura(); await ctx.tween(.5, k => { hole.a = 1 - k; }); hole.rm(); await ctx.darkTo(0, .4); };
  const bossSpecial = async (ctx, b) => { const hs = ctx.heroes.filter(h => h.hp > 0); if (!hs.length) return; ctx.call('¡Lluvia de Sombras!', 'big'); ctx.darkTo(.7, .4); b.anim = 'cast'; ctx.sfx.tone(70, 1.4, 'sawtooth', .05, .5);
    const hole = skyHole(ctx, { x: ctx.centerOf(hs), col: [190, 80, 255] }); await ctx.tween(.7, k => { hole.open = k; ctx.shake(.5); });
    for (const h of hs) { if (h.hp <= 0) continue; const m = { x: h.x + 60, y: -40, on: 1, tr: [] }; const rm = ctx.addDraw((g, dt, T) => { if (!m.on) return; const x = Math.round(m.x - ctx.camX), y = Math.round(m.y), R = 15; m.tr.push([x, y]); if (m.tr.length > 10) m.tr.shift();
        g.globalCompositeOperation = 'lighter'; m.tr.forEach(([tx, ty], i) => { g.globalAlpha = .07 * (i + 1); g.fillStyle = i % 2 ? '#ff3a8a' : '#8a3aff'; g.beginPath(); g.arc(tx, ty, R * (.4 + i * .06), 0, 6.3); g.fill(); });
        g.globalAlpha = .35 + Math.sin(T * 20) * .1; g.fillStyle = '#c070ff'; g.beginPath(); g.arc(x, y, R + 5, 0, 6.3); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.fillStyle = '#1a0f22'; g.beginPath(); g.arc(x, y, R + 1, 0, 6.3); g.fill(); g.fillStyle = '#3a1060'; g.beginPath(); g.arc(x, y, R, 0, 6.3); g.fill(); g.fillStyle = '#7a3ad8'; g.beginPath(); g.arc(x - 2, y - 2, R * .7, 0, 6.3); g.fill(); g.fillStyle = '#e0c0ff'; g.fillRect(x - 7, y - 7, 4, 3);
        for (let i = 0; i < 6; i++) { const an = T * 6 + i; g.fillStyle = '#ff4a9a'; g.fillRect(Math.round(x + Math.cos(an) * (R + 3)), Math.round(y + Math.sin(an) * (R + 3)), 2, 2); } });
      const fall = ctx.tween(.9, k => { m.x = h.x + 60 * (1 - k); m.y = -40 + (h.y - 16 + 40) * easeIn(k); });
      const dmg = ctx.hitHero(b, h, 1.15); await fall; m.on = 0; rm(); ctx.flash('#8a3aff'); ctx.shake(2.4); ctx.hold(.08); ctx.sparks(h.x, h.y - 12, '#c080ff', 50, 4); shock(ctx, h.x, h.y, '#c080ff', 60, .5); ctx.debris(h.x, h.y, 30); ctx.sfx.noise(.4, .16, 150); await dmg; await sleep(200); }
    b.anim = 'idle'; await ctx.tween(.4, k => { hole.a = 1 - k; }); hole.rm(); await ctx.darkTo(0, .4); };

  E.COMBO = E.COMBO || {}; E.COMBO['ino+kaito+zumian'] = comboKami;
  E.BOSS = E.BOSS || { special: {} }; E.BOSS.onIntro = bossIntro; { const own = E.BOSS.special || {}; E.BOSS.special = new Proxy(own, { get: (o, k) => o[k] || bossSpecial }); }
  Object.assign(K.rpgCine, { cutIn, comboKami, bossIntro, bossSpecial, HERO_KAMI });

  reg('skysword', { vid: V + 'tenken', kan: '天剣' });
  reg('giantstomp', { vid: V + 'yokozuna', kan: '横綱' });
  reg('giantboar', { vid: V + 'inoyama', kan: '猪山' });
})();
