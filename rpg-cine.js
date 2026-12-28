// Kotodama RPG: cinemáticas épicas de los poderes definitivos (pedido de Mario 2026-12-20).
// «Las nubes del cielo se abren, una deidad japonesa lanza una espada enorme y pasa al juego, donde la espada es
// exageradamente enorme». Cada definitivo = video (Nano Banana + Kling, sonido MMAudio) + remate dentro del juego.
// Se engancha en la pelea con K.rpgPx.ULT[fx] (ver rpg-pixel-pelea.js); no toca la pelea.
// Para sumar un definitivo: K.rpgCine.reg('fx', { vid: 'img/rpg/cine/<nombre>', kan: '天剣', game: async (ctx, a, pw) => {…} }).
// Sin video (o si falla) se ve solo el remate. localStorage.kRpgCine='0' quita los videos.
(function () {
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E) return;
  const { clamp, rnd, GX, GY, FW, FH, ramp, Px, HX } = E;
  const { setTimeout, clearTimeout } = K.rpgPausa || window;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const ease = (k) => 1 - Math.pow(1 - k, 3), easeIn = (k) => k * k * k;
  const LIB = {}; const AUD = {};

  // ------------------------------------------------------------------ sonido del video (WebAudio: en iPad el video va mudo)
  const loadAud = (src) => AUD[src] || (AUD[src] = fetch(src + '.m4a').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => { const a = E.ac(); if (!a) return no(); a.decodeAudioData(b, ok, no)?.catch(no); })).catch(() => null));
  const playAud = (buf, at = 0) => { const a = E.ac(); if (!a || !buf) return null; try { if (a.state === 'suspended') a.resume(); const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = .9; s.connect(g); g.connect(a.destination); s.start(0, at); return { stop: () => { try { g.gain.setTargetAtTime(0, a.currentTime, .08); s.stop(a.currentTime + .4); } catch (e) { } } }; } catch (e) { return null; } };
  const sinCine = () => E.modoCine && E.modoCine() === 'ninguna';
  const vidOn = () => { if (sinCine()) return false; try { return !new URLSearchParams(location.search).has('sinvideo') && (localStorage.kRpgCine !== '0' || !!localStorage.getItem('koto.rpg.cine')); } catch (e) { return true; } };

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
    let guard = setTimeout(fail, 9000); // si no carga en 9 s, solo el remate en el juego
    v.addEventListener('ended', end); v.addEventListener('error', fail);
    v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime > v.duration - .28) end(); });
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (el.classList.contains('sk')) end(); });
    const ready = () => new Promise(r => { if (v.readyState >= 3) return r(); v.addEventListener('canplay', r, { once: true }); v.addEventListener('canplaythrough', r, { once: true }); });
    await Promise.race([ready(), sleep(8500)]); if (fin) return;
    const buf = await Promise.race([audP, sleep(1200).then(() => null)]); if (fin) return;
    if (K.rpgPausa?.pausada) await K.rpgPausa.esperar();
    if (fin) return;
    try { await v.play(); } catch (e) { if (!K.rpgPausa?.pausada) return fail(); }
    if (K.rpgPausa?.pausada) {
      v.pause();
      await K.rpgPausa.esperar();
      if (fin) return;
      try { await v.play(); } catch (e) { return fail(); }
    }
    clearTimeout(guard); guard = setTimeout(end, (v.duration || 14) * 1000 + 1500);
    snd = playAud(buf, v.currentTime); el.classList.add('on'); setTimeout(() => el.classList.add('sk'), 1200);
  });
  const prefetch = (fx) => { const s = LIB[fx]; if (!vidOn() || !s || !s.vid || s._pf) return; s._pf = 1; try { fetch(s.vid + '.mp4').catch(() => { }); loadAud(s.vid); } catch (e) { } };

  // ------------------------------------------------------------------ herramientas para los remates en el juego
  // nubes que se abren en lo alto del campo (se dibujan en pixeles del juego)
  // Todas las proyecciones del suelo y del cielo se pintan antes de las siluetas.
  const fondo = (ctx, fn) => ctx.addGround ? ctx.addGround(fn) : ctx.addDraw(fn);
  const skyHole = (ctx, o) => { const st = { open: 0, a: 1, x: o.x, col: o.col || [255, 226, 140] }; const rm = fondo(ctx, (g, dt, T) => { const W = ctx.W, H = ctx.H, cx = Math.round(st.x - ctx.camX), cy = Math.round(H * .02); const R = st.open * W * .34;
      g.globalAlpha = st.a; // nubes oscuras en franja
      for (let i = 0; i < 70; i++) { const px = ((E.hash(i, 3) * 1.4 - .2) * W), py = E.hash(i, 5) * H * .2 - 6, r = 8 + E.hash(i, 7) * 18; const dx = (px - cx) / 1.7, d = Math.hypot(dx, py - cy); if (d < R) continue; const push = R > 0 ? Math.max(0, 1 - (d - R) / 40) * 6 : 0; g.fillStyle = i % 3 ? '#2a1d44' : '#3d2c5a'; const x = px + Math.sign(dx) * push + Math.sin(T * .6 + i) * 2; g.beginPath(); g.ellipse(Math.round(x), Math.round(py - push * .4), r, r * .55, 0, 0, 6.3); g.fill(); g.fillStyle = `rgba(${st.col.join(',')},${clamp(1 - (d - R) / 30, 0, 1) * .55 * st.open})`; g.fillRect(Math.round(x - r * .6), Math.round(py + r * .35), Math.round(r * 1.2), 1); }
      if (st.open > 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -.5 + i * .125 + Math.sin(T * .8 + i) * .02; const al = (.05 + Math.sin(T * 2 + i * 1.3) * .02) * st.open; g.fillStyle = `rgba(${st.col.join(',')},${al})`; g.beginPath(); g.moveTo(cx - R * .6, cy); g.lineTo(cx + R * .6, cy); g.lineTo(cx + Math.sin(a) * H * 1.4 + R * .3, H); g.lineTo(cx + Math.sin(a) * H * 1.4 - R * .3, H); g.fill(); } }
    }); st.rm = rm; return st; };
  // Caldera en perspectiva. Cada losa tiene una cara iluminada y una base de basalto.
  const cracks = (ctx, x, y, col = '#fff1b0', n = 9, len = 1) => {
    const radio = Math.min(ctx.W * .29, 52 * len);
    const origen = Math.ceil(radio * 1.55), base = Math.ceil(radio * .5);
    const mapa = new Px(origen * 2, base * 2), rocas = [];
    const color = HX(col), tinta = [40, 20, 49], brasa = [255, 120, 43];
    const punto = (a, r) => [origen + Math.cos(a) * r, base + Math.sin(a) * r * .28];
    // Tallar la superficie una vez en la cuadrícula del juego. El borde se bifurca
    // fuera de la zona caliente, con piedra a contraluz hacia el espectador.
    for (let i = 0; i < n; i++) {
      const a = (i + .09 * Math.sin(i * 13)) * Math.PI * 2 / n;
      const r = radio * (.73 + .23 * Math.sin(i * 17));
      let desde = [origen, base];
      for (let j = 1; j <= 6; j++) {
        const hasta = punto(a + .11 * Math.sin(i + j * 3.7), r * j * .25);
        mapa.line(...desde, ...hasta, tinta, j < 4 ? 3 : 2);
        mapa.line(desde[0], desde[1] - 1, hasta[0], hasta[1] - 1, j < 3 ? color : brasa);
        if (j === 4) mapa.line(...hasta, ...punto(a + .25, r * 1.23), tinta);
        desde = hasta;
      }
      const [u, v] = punto(a, r * .57);
      rocas.push({ x: u - origen, y: v - base, ancho: 2 + i % 4, alto: 8 + i * 13 % 21 });
    }
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n, b = a + 5.7 / n, r = radio * (.52 + .19 * Math.cos(i * 3));
      const borde = [punto(a, r * .35), punto(a, r), punto((a + b) / 2, r * 1.22),
        punto(b, r * .82), punto(b, r * .44)];
      mapa.poly(borde.map(([u, v]) => [u, v + 3]), tinta, { flat: 1 });
      mapa.poly(borde, i % 2 ? [100, 56, 67] : [74, 40, 63], { flat: 1 });
      mapa.line(...borde[0], ...borde[4], color, 2);
      mapa.line(...borde[1], ...borde[2], [218, 110, 68]);
    }
    const suelo = mapa.canvas(), st = { k: 0, a: 1 };
    const rm = fondo(ctx, pinta);
    function pinta(g) {
      const cx = Math.round(x - ctx.camX), cy = Math.round(y);
      const k = ease(Math.min(1, st.k * 2.8)), salto = 4 * st.k * (1 - st.k);
      const rx = Math.round(origen * k), ry = Math.round(base * k);
      g.globalAlpha = st.a;
      if (rx && ry) g.drawImage(suelo, cx - rx, cy - ry, rx * 2, ry * 2);
      g.fillStyle = '#fffbd3';
      g.fillRect(cx - 12, cy - 1, 24, 2);
      // Abanico de luz. Primero sube una corona, luego se abre y cae en chispas.
      g.globalCompositeOperation = 'lighter';
      for (let i = -4; i <= 4; i++) {
        const altura = Math.round(salto * (54 - Math.abs(i) * 6 + (i % 2) * 9));
        for (let j = 0; j < altura; j++) {
          const t = j / altura, w = Math.ceil((1 - t) * 4);
          const u = cx + Math.round(i * (3 + t * radio * .15) * k);
          g.globalAlpha = st.a * (1 - t) * .62;
          g.fillStyle = col;
          g.fillRect(u - w, cy - j, w * 2, 1);
          g.fillStyle = '#fff2cd'; g.fillRect(u, cy - j, 1, 1);
        }
      }
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = st.a;
      for (const roca of rocas) {
        const px = cx + Math.round(roca.x * (k + st.k)), py = cy + Math.round(roca.y * k - salto * roca.alto);
        g.fillStyle = '#351e3d'; g.fillRect(px, py, roca.ancho, 3);
        g.fillStyle = col; g.fillRect(px, py, roca.ancho - 1, 1);
        g.fillStyle = '#fff8cc'; g.fillRect(px, py - Math.round(salto * 7), 1, 2);
      }
    }
    ctx.tween(.74, k => { st.k = k; });
    return { fade: (d = .6) => ctx.tween(d, k => { st.a = 1 - k; }).then(rm) };
  };
  // anillo de choque aplastado (perspectiva), grueso
  const shock = (ctx, x, y, col, R, d) => { const st = { t: 0 }; const rm = fondo(ctx, (g, dt) => { st.t += dt; const k = st.t / d; if (k >= 1) return; const r = R * ease(k), cx = Math.round(x - ctx.camX); g.globalAlpha = 1 - k; g.fillStyle = col; const w = Math.max(1, Math.round(4 * (1 - k))); for (let a = 0; a < 6.283; a += 1.2 / Math.max(8, r)) g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .32), w + 1, w); }); setTimeout(rm, d * 1000 + 50); };
  const launch = (ctx, t, h, d = .7) => ctx.tween(d, k => { t.dy = -Math.sin(k * Math.PI) * h; t.dx = Math.sin(k * Math.PI * 4) * 2; }).then(() => { t.dy = 0; t.dx = 0; });
  const rise = (ctx, x, y, w, col, n = 40) => { const P = []; for (let i = 0; i < n; i++) P.push({ x: x + rnd(-w, w), y: y - rnd(0, 120), v: rnd(.4, 1.4), l: rnd(.6, 1.4) }); const rm = ctx.addDraw((g, dt) => { let alive = 0; for (const p of P) { p.l -= dt; if (p.l <= 0) continue; alive++; p.y -= p.v; g.globalAlpha = clamp(p.l, 0, 1); g.fillStyle = Math.random() < .3 ? '#ffffff' : col; g.fillRect(Math.round(p.x - ctx.camX), Math.round(p.y), 1 + (p.v > 1 ? 1 : 0), 1); } if (!alive) setTimeout(rm, 0); }); };
  // sprite gigante teñido y con brillo
  const TT = new Map(); const tint = (cv, col, a) => { const key = cv; let m = TT.get(key); if (!m) TT.set(key, m = {}); const k2 = col + a; if (m[k2]) return m[k2]; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.globalAlpha = a; g.fillRect(0, 0, c.width, c.height); return (m[k2] = c); };

  // arte de la deidad (recorte del cuadro de Nano Banana) llevado a pixel art del tamaño justo del juego:
  // se reduce con suavizado al tamaño en pixeles internos y se cuantiza (colores, alfa duro, contorno), así se ve nítido y no en bloques
  const IMG = {}; const img = (src) => IMG[src] || (IMG[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  // Cota de píxeles para que girar la pantalla y usar distintos poderes
  // no deje retenidas en iPad todas las escalas de todas las invocaciones.
  const PXC = new Map();
  let pixeles = 0;
  const guardarArte = (key, c) => {
    const n = c.width * c.height;
    if (n > 3200000) return c;
    while (pixeles + n > 3200000) {
      const [id, viejo] = PXC.entries().next().value;
      PXC.delete(id); pixeles -= viejo.width * viejo.height;
    }
    pixeles += n; PXC.set(key, c);
    return c;
  };
  const pixelize = (im, h, o = {}) => { const key = im.src + h + (o.soft ? 's' : ''); if (PXC.has(key)) return PXC.get(key); const w = Math.max(1, Math.round(im.width * h / im.height)); const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 1, 1, w, h);
    let d; try { d = g.getImageData(0, 0, w + 2, h + 2); } catch (e) { return guardarArte(key, c); } const a = d.data, q = 14, A = new Uint8Array((w + 2) * (h + 2));
    for (let i = 0; i < A.length; i++) { const al = a[i * 4 + 3]; if (o.soft) { A[i] = al > 30 ? 1 : 0; a[i * 4 + 3] = al < 30 ? 0 : Math.min(255, Math.round(al / 64) * 64 + 63); } else { A[i] = al > 110 ? 1 : 0; a[i * 4 + 3] = A[i] ? 255 : 0; } for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.round(a[i * 4 + k] / q) * q; }
    if (!o.soft) for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) { const i = y * (w + 2) + x; if (A[i]) continue; if ((x > 0 && A[i - 1]) || (x < w + 1 && A[i + 1]) || (y > 0 && A[i - w - 2]) || (y < h + 1 && A[i + w + 2])) { a[i * 4] = 26; a[i * 4 + 1] = 15; a[i * 4 + 2] = 34; a[i * 4 + 3] = 255; } }
    g.putImageData(d, 0, 0); return guardarArte(key, c); };

  // espada colosal (la del juego, más grande y detallada que la de la pelea)
  let SWORD = null; const swordSpr = (h = 260) => {
    // Solo varía el largo del acero. El pomo y la guarda conservan sus píxeles.
    if (SWORD && SWORD.height === h) return SWORD;
    const w = 56, cx = 28, p = new Px(w, h); p.dith = 0; const S = ramp('#e4ecf8'), Gd = ramp('#f0c04a'), Rd = ramp('#c8303c'), Dk = ramp('#2a2a3a');
    p.ell(cx, 7, 6, 6, Gd); p.ell(cx, 7, 2.5, 2.5, Rd); p.rr(cx - 4.5, 12, 9, 44, 2, Rd); for (let y = 15; y < 54; y += 5) { p.line(cx - 4, y, cx + 4, y + 3, Dk[2]); p.line(cx - 4, y + 3, cx + 4, y, Gd[3]); }
    p.ell(cx, 61, 20, 6.5, Gd); p.ell(cx, 61, 8, 2.5, Gd[1], { flat: 1 }); for (let k = 0; k < 8; k++) { const a = k * .785; p.set(cx + Math.cos(a) * 15, 61 + Math.sin(a) * 4.5, Gd[4]); }
    p.rr(cx - 7, 66, 14, 8, 1, Gd);
    // Acero a dos aguas, un solo filo continuo y temple ondulado.
    for (let y = 73; y <= h - 3; y++) {
      const w = Math.max(1, Math.round(10 * Math.min(1, (h - 2 - y) / 31)));
      const curva = Math.round(Math.sin((y - 73) * .16) * 1.5);
      for (let dx = -w; dx <= w; dx++) {
        const filo = Math.abs(dx) === w, veta = dx === w - 3 + curva && w > 5;
        p.set(cx + dx, y, filo ? [255, 249, 202] : veta ? S[4] : dx < 0 ? [139, 195, 229] : dx === 0 ? [255, 255, 255] : [63, 86, 159]);
      }
    }
    for (let i = 0; i < 5; i++) {
      const y = 92 + i * 23;
      if (y > h - 37) break;
      p.line(cx - 7, y, cx - 4, y - 4, Gd[0]);
      p.line(cx - 4, y - 4, cx - 2, y, Gd[0]);
      p.line(cx - 6, y, cx - 4, y + 3, Gd[3]);
      p.line(cx - 4, y + 3, cx - 2, y, Gd[3]);
    }
    p.outline([60, 40, 20], .6, [255, 230, 140]); return (SWORD = p.canvas()); };

  const V = 'img/rpg/cine/';
  const encuadre = (ctx, im, alto) => Math.round(Math.min(alto, ctx.gy * 1.05,
    im ? ctx.W * .9 * im.height / im.width : alto));
  const ajustarX = (ctx, x, ancho) => Math.round(clamp(x - ctx.camX - ancho / 2, 1, Math.max(1, ctx.W - ancho - 1)));
  // ------------------------------------------------------------------ remates dentro del juego
  const GAME = {
    // la espada exageradamente enorme baja entre las nubes y se clava en medio de los malos
    skysword: async (ctx, a, pw, o = {}) => { const fs = ctx.foes(); const cx = ctx.centerOf(fs), gy = ctx.gy;
      const S = Math.max(1, Math.floor(gy / 200));
      const sw = swordSpr(clamp(Math.round((gy + 6) / S), 145, 260)); const SW = sw.width * S, SH = sw.height * S;
      ctx.darkTo(.55, .01); const hole = skyHole(ctx, { x: cx }); hole.open = 1; ctx.flash('#ffffff');
      const dio = await img(V + 'tenken-diosa.webp'); const dh = encuadre(ctx, dio, ctx.H * .55), dart = dio ? pixelize(dio, dh, { soft: 1 }) : null; const dv = { a: 0 };
      const rmD = fondo(ctx, (g, dt, T) => { if (!dart || dv.a <= 0) return; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'lighter'; g.globalAlpha = dv.a * (.75 + Math.sin(T * 3) * .1); g.drawImage(dart, ajustarX(ctx, cx, dart.width), Math.round(3 + Math.sin(T * 1.5) * 2)); });
      await ctx.tween(.35, k => { dv.a = k; });
      const b = { y: -SH, a: 1, glow: 0, trail: [] }; const tipY = gy + 14;
      const rm = fondo(ctx, (g, dt, T) => { const x = Math.round(cx - ctx.camX - SW / 2); g.imageSmoothingEnabled = false;
        b.trail.forEach((ty, i) => { g.globalAlpha = .12 * (i + 1) / b.trail.length * b.a; g.drawImage(sw, x, Math.round(ty), SW, SH); });
        g.globalAlpha = b.a;
        g.drawImage(sw, x, Math.round(b.y), SW, SH);
        const brillo = 82 + Math.floor((T * 120) % (sw.height - 126));
        g.fillStyle = '#fffce2';
        for (let i = -8; i <= 8; i++) {
          g.fillRect(x + (28 + i) * S, Math.round(b.y) + (brillo - i) * S, S, 2 * S);
        }
        if (b.glow > 0) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x + SW / 2, tipY, 2, x + SW / 2, tipY, 90); gr.addColorStop(0, `rgba(255,240,180,${.39 * b.glow})`); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(x + SW / 2 - 90, tipY - 90, 180, 180); } });
      ctx.sfx.tone(70, 1.2, 'sawtooth', .03, 2.4); await sleep(120);
      await ctx.tween(.42, k => { b.y = -SH - 10 + (tipY + 10) * easeIn(k); b.trail.push(b.y); if (b.trail.length > 5) b.trail.shift(); ctx.shake(.4 + k); });
      b.trail = []; ctx.hold(.3); ctx.flash('rgba(255,221,145,.42)'); ctx.shake(1.8); ctx.sfx.noise(.9, .26, 90); ctx.sfx.tone(46, 1, 'square', .1, .3); setTimeout(() => ctx.sfx.noise(1.2, .12, 400), 120);
      b.glow = 1; const cr = cracks(ctx, cx, tipY - 6, '#fff1b0', 11, 1.4); shock(ctx, cx, tipY - 4, '#ffffff', ctx.W * .33, .6); shock(ctx, cx, tipY - 4, '#ffe27a', ctx.W * .85, .9); setTimeout(() => shock(ctx, cx, tipY - 4, '#ffb84a', ctx.W * 1.2, 1.1), 150);
      ctx.debris(cx, tipY - 4, 90); ctx.sparks(cx, tipY - 12, '#fff6c0', 60, 4.5);
      for (const t of fs) { ctx.hit(a, t, pw.p, { big: 1 }); launch(ctx, t, 28, .8); }
      await sleep(o.q ? 450 : 1100); hole.open = .8; ctx.tween(.6, k => { b.glow = 1 - k; dv.a = 1 - k; });
      rise(ctx, cx, tipY - 20, SW * .5, '#ffe9a8', 80); cr.fade(.7); await ctx.tween(.7, k => { b.a = 1 - k; hole.a = 1 - k; }); rm(); rmD(); hole.rm(); await ctx.darkTo(0, .4); },

    // el Yokozuna celestial: el dios del sumo cae del cielo sobre el campo y todo tiembla
    giantstomp: async (ctx, a, pw, o = {}) => { const fs = ctx.foes(); const cx = ctx.centerOf(fs), gy = ctx.gy; const im = await img(V + 'yokozuna-dios.webp');
      ctx.darkTo(.5, .01); const hole = skyHole(ctx, { x: cx, col: [255, 210, 120] }); hole.open = 1; ctx.flash('#ffffff');
      const h = encuadre(ctx, im, ctx.H * .8), art = im ? pixelize(im, h) : null; const b = { y: -h - 20, a: 1, sq: 0, glow: 0 };
      const rm = fondo(ctx, (g, dt, T) => { if (!art) return; const sw = art.width * (1 + b.sq * .035), sh = art.height * (1 - b.sq * .03); const x = ajustarX(ctx, cx, sw), y = Math.round(b.y + art.height - sh); g.imageSmoothingEnabled = false;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.18 + b.glow * .35) * b.a; g.drawImage(art, x - 3, y - 2, sw + 6, sh + 4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = b.a; g.drawImage(art, x, y, Math.round(sw), Math.round(sh));
        // El polvo solo nace al apoyar los pies. Siluetas escalonadas tras
        // los enemigos, sin la lámina rectangular que cubría el suelo.
        if (b.glow <= 0) return;
        for (let lado = -1; lado <= 1; lado += 2) {
          for (let k = 0; k < 7; k++) {
            const fuerza = b.glow * b.a * (1 - k / 8);
            const centro = Math.round(x + sw * (.5 + lado * (.13 + .066 * k + .065 * b.sq)));
            const r = Math.round((6 + 7 * E.hash(k, 4) + b.sq * 5) * b.glow);
            g.globalAlpha = .84 * fuerza;
            for (let l = -r; l <= r; l++) {
              const ancho = Math.round(Math.sqrt(r * r - l * l) * 1.55);
              g.fillStyle = l < -r * .6 ? '#ffe79e' : l < r * .2 ? '#e4a068' : '#a16859';
              g.fillRect(centro - ancho, gy + 3 - (k % 3) * 3 + l, 2 * ancho + 1, 1);
            }
          }
        }
      });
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
      const art = im ? pixelize(im, Math.min(512, Math.round(H * 1.25))) : null; const b = { s: .2, a: 1, x: cx + W * .25 };
      const rm = fondo(ctx, (g, dt, T) => { if (!art) return; const hh = H * b.s; const sc = hh / art.height; const w = art.width * sc, x = b.x - ctx.camX - w / 2, y = gy + 6 - hh + Math.sin(T * 30) * 2 * b.s; g.imageSmoothingEnabled = false;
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
  // Sellos de invocación en píxeles enteros. Armas, magia y protección tienen
  // siluetas distintas; las figuras y las estelas permanecen detrás del equipo.
  const sellos = {
    filo: ['.......#.', '......##.', '.....##..', '....##...', '.#.##....', '..##.....', '..#.#....', '.#.......', '#........'],
    lanza: ['....#....', '...###...', '..#####..', '..#.#.#..', '....#....', '..#####..', '....#....', '....#....', '....#....'],
    escudo: ['....#....', '.#######.', '.#..#..#.', '.#..#..#.', '.#######.', '..#.#.#..', '..#.#.#..', '...###...', '....#....'],
    flor: ['....#....', '..#.#.#..', '.###.###.', '..#...#..', '##..#..##', '..#...#..', '.###.###.', '..#.#.#..', '....#....'],
    ala: ['........#', '.....###.', '...#####.', '..#####..', '.###..##.', '.#####...', '.##..##..', '.####....', '#........'],
    llama: ['....#....', '...##....', '...###.#.', '.#.#####.', '.###.###.', '###..####', '.##...##.', '..##.##..', '...###...']
  };
  const estilo = (fx) => {
    const [, modo, el, color] = KAMI[fx] || [];
    if (fx === 'skysword') return ['filo', '#ffdc84'];
    if (fx === 'giantstomp') return ['escudo', '#7be7ff'];
    if (fx === 'giantboar') return ['lanza', '#ff8649'];
    const icon = modo === 'heal' ? 'flor' : el === 'steel' ? 'filo' : ['fire', 'foxfire'].includes(el) ? 'llama'
      : modo === 'charge' || modo === 'pierce' ? 'lanza' : modo === 'fall' ? 'escudo' : modo === 'wave' ? 'ala' : 'flor';
    return [icon, color || '#ffdc84'];
  };
  const gradoDe = u => window.KRPGB?.maestria?.(u.lv)?.grado || 'I';
  const rangoVisual = u => ({ I: 1, II: 2, III: 3 })[gradoDe(u)];
  // Mirador de los kami. Dos planos de píxeles con distinta velocidad.
  // El paisaje se pinta una sola vez por invocación sin consumir azar de combate.
  const mirador = (w, h, color) => {
    const capa = () => {
      const cv = document.createElement('canvas'); cv.width = w + 64; cv.height = h;
      return cv.getContext('2d');
    };
    const sky = capa(), front = capa(), ancho = sky.canvas.width, y0 = Math.floor(h * .81);
    const sol = Math.round(w * .74), alto = Math.round(h * .34);
    const r = Math.round(Math.min(h * .215, w * .145));
    const cielo = sky.createLinearGradient(0, 0, 0, y0);
    const [rojo, verde, azul] = HX(color);
    const frio = azul > rojo || verde > rojo;
    cielo.addColorStop(0, '#171433');
    cielo.addColorStop(.23, frio ? '#2c3e75' : '#433164');
    cielo.addColorStop(.52, frio ? '#527fac' : '#bd5361');
    cielo.addColorStop(.77, frio ? '#86cabb' : '#fe9960');
    cielo.addColorStop(1, '#fff2ad');
    sky.fillStyle = cielo; sky.fillRect(0, 0, ancho, h);
    const halo = sky.createRadialGradient(sol, alto, r, sol, alto, r * 2.45);
    halo.addColorStop(0, '#ffbd6a99'); halo.addColorStop(1, '#ed684800');
    sky.fillStyle = halo; sky.fillRect(0, 0, ancho, h);
    for (let j = -r; j <= r; j++) {
      const l = Math.round(Math.sqrt(r * r - j * j));
      sky.fillStyle = j < 0 ? '#fff7cf' : '#ffe2a0';
      sky.fillRect(sol - l, alto + j, 2 * l + 1, 1);
    }
    for (let i = 0; i < 42; i++) {
      const x = E.hash(i, 84) * ancho | 0, y = E.hash(i, 18) * y0 * .69 | 0;
      const l = Math.floor(9 + E.hash(i, 31) * w * .22);
      sky.fillStyle = '#5f305859'; sky.fillRect(x, y, l, 3);
      sky.fillRect(x + 7, y - 2, l >> 1, 2);
      sky.fillStyle = '#ffc0869c'; sky.fillRect(x - 3, y + 3, l - 3, 1);
    }
    const montes = frio ? ['#58658e','#373961','#20223e'] : ['#994863','#59365b','#312348'];
    for (let i = 0; i < 3; i++) {
      for (let x = 0; x < ancho; x++) {
        const cresta = Math.sin(x * .035 + i * 5) * .055 + Math.sin(x * .092 - i) * .019;
        const y = Math.floor(h * (.49 + i * .112 + cresta) - E.hash(x >> 1, i) * (i + 2));
        sky.fillStyle = montes[i];
        sky.fillRect(x, y, 1, h - y);
      }
    }
    // Cedros a contraluz y dos dinteles curvos sobre la cresta.
    for (let i = 0; i < 41; i++) {
      const x = E.hash(i, 56) * ancho | 0;
      const l = Math.floor(h * (.09 + .32 * E.hash(i, 8)) * (Math.abs(x - sol) < r ? .5 : 1));
      front.fillStyle = '#221932';
      for (let j = 0; j < l; j++) {
        const rama = Math.floor(j * .23 * (.65 + .35 * (j % 9) / 8) + E.hash(i, j));
        front.fillRect(x - rama, y0 - l + j, rama * 2 + 1, 2);
      }
    }
    const m = Math.max(1, Math.round(Math.min(h / 104, w / 188)));
    const tx = Math.max(Math.floor(w * .925) + 25, sol + r + 23 * m + 20), ty = Math.floor(h * .36);
    front.fillStyle = '#25182e';
    for (const s of [-1, 1]) {
      const x = tx + s * m * 15;
      front.fillRect(x - 2 * m, ty, 4 * m, y0 - ty);
      front.fillStyle = '#ae4a42'; front.fillRect(x - s * 2 * m, ty + m * 4, m, y0 - ty - m * 4);
      front.fillStyle = '#25182e';
    }
    front.fillRect(tx - m * 21, ty + m * 11, m * 42, m * 2);
    front.fillRect(tx - m * 2, ty, m * 4, m * 12);
    for (let j = -25; j <= 25; j++) {
      const y = ty - Math.floor(m * 5 * (j / 25) ** 4);
      front.fillStyle = '#23162d'; front.fillRect(tx + j * m, y, m, m * 4);
      front.fillStyle = '#fa8e56'; front.fillRect(tx + j * m, y, m, 1);
    }
    front.fillStyle = '#1b1429'; front.fillRect(0, y0, ancho, h - y0);
    for (let x = 0; x < ancho; x++) {
      const hierba = E.hash(x, 5) * 6 | 0;
      front.fillStyle = '#2a1831'; front.fillRect(x, y0 - hierba, 1, hierba + 2);
      front.fillStyle = '#de6d40'; front.fillRect(x, y0 - hierba, 1, 1);
      const y = y0 + Math.floor(E.hash(x, 86) * (h - y0));
      front.fillStyle = y < y0 + 5 ? color : '#563046'; front.fillRect(x, y, 3 + (x % 11), 1);
    }
    return { sky: sky.canvas, front: front.canvas, y0, sol, alto, r };
  };

  // La carga es una toma independiente. Nunca desplaza a las unidades reales,
  // adelanta los números de daño ni ejecuta una segunda vez el poder.
  const primerPlano = async (ctx, u, fx) => {
    const [icono, color] = estilo(fx), grado = rangoVisual(u), sello = sellos[icono];
    const modo = KAMI[fx]?.[1];
    const sumo = fx === 'giantstomp', espada = u.id === 'kaito';
    const carga = modo === 'charge' || fx === 'giantboar', cura = modo === 'heal';
    const poses = sumo ? ['sonkyo', 'alza', 'shiko', 'oshi'] :
      u.id === 'zumian' ? ['sonkyo', 'yotsu', 'tachiai', 'oshi'] :
      espada ? ['envaina', 'amaga', 'estoca', 'revés'] :
      cura ? ['idle', 'wind', 'cast', 'win'] : ['wind', carga ? 'run' : 'cast', 'strike', 'follow'];
    const pasos = poses.map(a => u.spr[a] || u.spr.cast || u.spr.idle);
    const inicios = [0, .23, .55, .79], duracion = 1.52;
    let w, h, sc, plano, alto;
    const ajustar = () => {
      w = ctx.W; alto = ctx.H;
      h = Math.min(Math.round(alto * .8), Math.round(w * 1.16));
      plano = mirador(w, h, color);
      sc = Math.max(1, Math.floor(Math.min(h / 76, w / 94)));
    };
    ajustar();
    const oro = '#fff4c9';
    let k = 0;
    const fuera = ctx.addDraw(g => {
      // Se puede girar la pantalla durante el plano.
      if (k <= 0 || k >= 1) return;
      if (ctx.W !== w || ctx.H !== alto) ajustar();
      const abrir = ease(Math.min(1, k / .16, (1 - k) / .14));
      const t = clamp((k - .48) / .27, 0, 1);
      const avance = t * t * (3 - 2 * t), salto = Math.sin(avance * Math.PI);
      const pan = Math.round(12 * k + 21 * avance);
      const top = Math.floor((ctx.H - h) * .5), recorte = Math.floor(h * (1 - abrir) * .5);
      const fase = k < inicios[1] ? 0 : k < inicios[2] ? 1 : k < inicios[3] ? 2 : 3;
      const gesto = E.cuadroMarcial?.(u.id, poses[fase], (k - inicios[fase]) * duracion * 1000);
      const cuadros = pasos[fase], im = (gesto || cuadros[Math.floor(k * 16) % cuadros.length]).cv;
      const impulsoX = sumo || cura ? .018 : .15;
      const retroceso = Math.min(4 * sc, w * .028) * Math.sin(Math.PI * Math.min(1, k * 2));
      const x = Math.round(Math.max(w * .315, GX * sc) + w * impulsoX * avance - retroceso);
      const alza = u.id === 'zumian' ? 0 : cura ? 8 * avance : 11 * salto;
      const y = plano.y0 - Math.round(Math.min(sc * alza, Math.max(0, plano.y0 - 63 * sc)));
      const cx = plano.sol - Math.floor(pan * .23), cy = plano.alto;
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#110e21'; g.globalAlpha = abrir * .92; g.fillRect(0, 0, w, ctx.H);
      g.globalAlpha = 1; g.translate(0, top);
      g.fillStyle = color; g.fillRect(0, recorte - 1, w, 1); g.fillRect(0, h - recorte, w, 1);
      g.beginPath(); g.rect(0, recorte, w, h - 2 * recorte); g.clip();
      g.drawImage(plano.sky, -Math.floor(pan * .23), 0);
      g.drawImage(plano.front, -pan, 0);
      // El emblema recibe la energía delante del sol al completar la pose.
      const radio = Math.round(plano.r * (.6 + .4 * ease(k)));
      const escala = Math.max(1, Math.floor(radio / 8));
      for (let i = 0; i < 88; i++) {
        if (i % 22 >= 19) continue;
        const a = i * Math.PI / 44 + k * 2, l = radio + (i % 11 === 0 ? 3 : 0);
        g.fillStyle = i % 11 ? '#7a3541' : oro;
        g.fillRect(cx + Math.round(Math.cos(a) * l), cy + Math.round(Math.sin(a) * l), 2, 2);
      }
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if (sello[j][i] === '#') {
        const px = cx + (i - 4) * escala, py = cy + (j - 4) * escala;
        g.fillStyle = '#5c2037'; g.fillRect(px, py, escala, escala);
      }
      for (let j = 0; j < grado; j++) {
        const a = cx + 10 * j - (grado - 1) * 5, b = cy + radio + 8;
        g.fillStyle = oro; g.fillRect(a - 2, b, 5, 1); g.fillRect(a, b - 3, 1, 7);
      }
      g.fillStyle = '#0d0d21'; g.fillRect(x - sc * 18, plano.y0, sc * 36, 3);
      if (salto > 0 && !sumo && !cura) {
        for (let i = 0; i < 15; i++) {
          g.fillStyle = i % 4 ? color : oro;
          g.fillRect(x - Math.round((24 + E.hash(i, 6) * 48) * sc), y - (i * 3 + 4) * sc, Math.ceil(35 * salto * sc), 1);
        }
      }
      g.drawImage(im, x - GX * sc, y - GY * sc, FW * sc, FH * sc);
      // Cinta afilada para el corte, elipse a ras de suelo para el shiko,
      // espiral ascendente para las curas. El borde queda fuera del rostro.
      const impulso = clamp((k - .505) / .37, 0, 1);
      const suelo = sumo || modo === 'fall', cielo = modo === 'sky';
      if (impulso > 0 && impulso < 1 && suelo) {
        const r = Math.round(sc * (9 + 55 * impulso));
        const alto = sc * (3 + 5 * impulso);
        const grosor = Math.ceil(sc * 3 * (1 - impulso));
        for (let i = -r; i <= r; i++) {
          const z = Math.round(alto * Math.sqrt(1 - i * i / (r * r)));
          g.fillStyle = color;
          if (Math.abs(i) > 18 * sc) g.fillRect(x + i, y - z, 1, grosor);
          g.fillRect(x + i, y + z, 1, grosor);
          g.fillStyle = oro; g.fillRect(x + i, y + z, 1, 1);
        }
      } else if (impulso > 0 && impulso < 1) {
        const foco = 25 * sc;
        for (let j = 0; j < 124; j++) {
          const f = j / 124, a = (f * .95 - impulso * .73 + .18) * Math.PI;
          const ancho = Math.round((2 + sc * 3) * Math.sin(Math.PI * f) * Math.sin(Math.PI * impulso));
          let dx, dy;
          if (cura || cielo) {
            dx = Math.cos(a * 2) * (28 + impulso * 8); dy = 18 - f * 45;
            if (dx < 16 && dy < 0) continue;
          } else if (carga || modo === 'pierce') {
            dx = 17 + f * 64; dy = Math.sin(a * 4) * 7 * (1 - f);
          } else {
            dx = 16 + Math.cos(a) * 23; dy = Math.sin(a) * 29;
            if (dx < 15) continue;
          }
          const px = x + Math.round(dx * sc), py = y - foco + Math.round(dy * sc);
          g.fillStyle = color; g.fillRect(px, py, ancho, 3);
          g.fillStyle = oro; g.fillRect(px, py, 2, 2);
        }
      }
      for (let i = 0; i < 44; i++) {
        const x0 = Math.floor((E.hash(i, 3) * w + w - pan * (1 + i % 3)) % w);
        const y1 = Math.floor(h * (1 - (E.hash(i, 19) + k * .42) % 1));
        g.fillStyle = i % 3 ? color : oro; g.fillRect(x0, y1, 1 + i % 3, 1 + i % 2);
      }
    });
    try {
      let solto = false;
      await ctx.tween(duracion, t => {
        k = t;
        if (!solto && t >= .53) {
          solto = true;
          if (espada || modo === 'pierce') ctx.sfx.SX.slash();
          else if (sumo || modo === 'fall') ctx.sfx.noise(.19, .08, 180);
          else ctx.sfx.noise(.26, .045, cura ? 3100 : 1350);
        }
      });
    } finally { fuera(); }
  };

  const invocar = async (ctx, heroes, poderes) => {
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const trio = heroes.length > 1;
    const fichas = heroes.map((u, i) => {
      const [icon, color] = estilo(poderes[i]);
      u.anim = 'cast';
      return { u, icon: sellos[icon], color, grado: gradoDe(u) };
    }).sort((a, b) => a.u.x - b.u.x);
    // Carga, lectura en reposo y retirada. El último sello dispone del
    // mismo tiempo de lectura que en una invocación individual.
    const paso = quieto ? 0 : .15;
    const carga = .43, lectura = quieto ? .49 : .35, salida = .16;
    const duracion = carga + lectura + salida + paso * (fichas.length - 1);
    let reloj = 0;
    const borrar = fondo(ctx, (g) => {
      let alto = ctx.H;
      for (const h of heroes) alto = Math.min(alto, h.y);
      for (let i = 0; i < fichas.length; i++) {
        const { u, icon, color, grado } = fichas[i];
        const x = Math.round(u.x - ctx.camX), y = Math.round(u.y);
        const edad = reloj - paso * i;
        if (edad <= 0) continue;
        const fuerza = Math.min(1, edad / .15, (duracion - reloj) / salida);
        const k = quieto ? 1 : ease(Math.min(1, edad / carga));
        const r = Math.round((trio ? 17 : 24) * k);
        if (!r) continue;
        g.globalAlpha = fuerza;
        g.fillStyle = color;
        for (let j = -r; j <= r; j++) {
          const z = Math.round(Math.sqrt(r * r - j * j) * .24);
          g.fillRect(x + j, y - z, 1, 1);
          g.fillRect(x + j, y + z, 1, 1);
        }
        // Los carriles de la pelea se solapan en vertical. Elevamos los
        // símbolos en una fila por encima del héroe de la última fila.
        const cy = Math.max(22, Math.round(alto - 61 - k * 15));
        const altura = y - cy;
        const cx = trio ? clamp(Math.round(ctx.W * .32) + (i - (fichas.length - 1) / 2) * 38, 18, ctx.W - 18) : x;
        // Un arco por grado. Los de nivel alto ganan una órbita y después
        // una corona, sin ampliar el área que ocupan los demás sellos.
        if (grado !== 'I') {
          for (let j = 0; j < 36; j++) {
            if (j % 9 > 6) continue;
            const ang = j * Math.PI / 18 + (quieto ? 0 : edad * 1.8);
            const px = cx + Math.round(Math.cos(ang) * 16), py = cy + Math.round(Math.sin(ang) * 16);
            g.fillStyle = grado === 'III' ? '#ffda85' : color;
            g.fillRect(px, py, 1, 1);
            if (grado === 'III' && j % 9 === 0) {
              g.fillStyle = '#fffde8'; g.fillRect(px - 2, py, 5, 1); g.fillRect(px, py - 2, 1, 5);
            }
          }
          g.fillStyle = color;
        }
        for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
          const a = x + s * (r - j * 3), l = Math.round(altura * (.85 - .16 * j));
          g.globalAlpha = fuerza * .22;
          g.fillRect(a - 1, y - l, 3, l);
          g.globalAlpha = fuerza * .85;
          g.fillRect(a, y - l, 1, 6);
        }
        if (trio) {
          g.globalAlpha = fuerza * .8;
          const d = altura - 15;
          for (let h = 0; h < d; h += 3) {
            g.fillRect(Math.round(x + (cx - x) * h / d), y - h, 1, 2);
          }
        }
        // Un destello viaja hasta el glifo. Las cuatro esquinas se
        // cierran al completar la carga, sin tapar el dibujo central.
        if (!quieto) {
          const avance = Math.min(1, edad / carga), destello = Math.min(1, (edad - carga) / .28);
          g.fillStyle = '#fff6cf';
          g.globalAlpha = fuerza;
          if (avance < 1) {
            const px = Math.round(x + (cx - x) * avance), py = Math.round(y - (altura - 14) * avance);
            g.fillRect(px - 1, py - 1, 3, 3);
            g.fillRect(px - 3, py, 7, 1);
          } else {
            g.globalAlpha *= 1 - .65 * destello;
            const borde = 17 - Math.round(6 * ease(destello));
            for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
              const bx = cx + sx * borde, by = cy + sy * borde;
              g.fillRect(bx - (sx > 0 ? 3 : 0), by, 4, 1);
              g.fillRect(bx, by - (sy > 0 ? 3 : 0), 1, 4);
            }
          }
        }
        g.globalAlpha = fuerza;
        for (let j = -13; j <= 13; j++) {
          const w = 13 - Math.abs(j);
          g.fillStyle = color;
          g.fillRect(cx - w, cy + j, w * 2 + 1, 1);
          if (w > 1) {
            g.fillStyle = '#271b3e';
            g.fillRect(cx - w + 2, cy + j, w * 2 - 3, 1);
          }
        }
        g.fillStyle = '#fff6cf';
        for (let j = 0; j < 9; j++) for (let h = 0; h < 9; h++) {
          if (icon[j][h] === '#') g.fillRect(cx + h - 4, cy + j - 4, 1, 1);
        }
      }
    });
    try {
      await ctx.tween(duracion, t => { reloj = duracion * t; });
    } finally { borrar(); }
  };

  // El piso conserva el color del impacto aunque la criatura esté en el aire.
  // Cada técnica presta su propio contexto. Ninguna cambia el hit de la siguiente.
  const resonancia = (ctx, color, grado = 1) => {
    if (!ctx.addGround || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return ctx;
    const c = Object.create(ctx), zonas = new Map();
    let quitar, edad = 0;
    const pintar = (g, dt) => {
      edad += dt;
      g.globalCompositeOperation = 'lighter';
      // Destello en perspectiva y fragmentos que se desprenden de la cresta.
      for (const [u, inicio] of zonas) {
        const p = (edad - inicio) / .88;
        if (p >= 1) { zonas.delete(u); continue; }
        const x = Math.round(u.x - ctx.camX), y = Math.round(u.y + 2);
        const r = (u.boss ? 62 : 39) * (1 - (1 - p) ** 2);
        const luz = Math.min(1, p * 9) * (1 - p);
        // La onda interior se divide en lunas. En grado III las puntas
        // dejan un segundo trazo de oro bajo los pies de cada objetivo.
        for (let capa = 1; capa < grado; capa++) {
          g.fillStyle = capa === 2 ? '#ffce6c' : '#fff6ce';
          g.globalAlpha = luz * .86;
          for (let i = 0; i < 54; i++) {
            if (i % 18 > 12) continue;
            const angulo = i * Math.PI / 27 + p * (capa === 1 ? 4 : -4);
            const ox = Math.round(Math.cos(angulo) * r * (1 - capa * .25));
            const oy = Math.round(Math.sin(angulo) * (7 - capa));
            g.fillRect(x + ox, y + oy, 2, 1);
            if (i % 18 === 0) g.fillRect(x + ox, y + oy - 2, 1, 5);
          }
        }
        g.fillStyle = color;
        for (let j = -7; j <= 7; j++) {
          const ancho = Math.round(r * Math.sqrt(1 - j * j / 50));
          g.globalAlpha = luz * .28;
          g.fillRect(x - ancho, y + j, ancho * 2, 1);
          g.globalAlpha = luz;
          for (let lado = -1; lado <= 1; lado += 2) g.fillRect(x + lado * ancho - 1, y + j, 3, 1);
        }
        for (let j = 0; j < 12; j++) {
          const a = j * Math.PI / 6, z = (12 + (j * 11 % 23)) * 4 * p * (1 - p);
          const px = x + Math.round(r * Math.cos(a)), py = y + Math.round(7 * Math.sin(a) - z);
          g.fillStyle = color;
          g.globalAlpha = luz;
          g.fillRect(px - 1, py, 3, Math.round(2 + z * .17));
          g.fillStyle = '#fff3be';
          g.fillRect(px, py - 1, 1, 3);
        }
      }
      if (!zonas.size) { quitar(); quitar = null; }
    };
    const pulso = u => {
      zonas.set(u, edad);
      if (!quitar) quitar = ctx.addGround(pintar);
    };
    c.hit = (a, t, ...args) => {
      const d = ctx.hit(a, t, ...args);
      if (d > 0) pulso(t);
      return d;
    };
    c.hitHero = async (b, h, ...args) => {
      const d = await ctx.hitHero(b, h, ...args);
      if (d > 0) pulso(h);
      return d;
    };
    for (const key of ['heal', 'revive', 'guard']) if (ctx[key]) c[key] = (h, ...args) => {
      const valor = ctx[key](h, ...args);
      if (h.hp > 0) pulso(h);
      return valor;
    };
    return c;
  };

  const reg = (fx, spec) => { LIB[fx] = spec; E.ULT = E.ULT || {}; E.ULT[fx] = async (ctx, a, pw) => {
      ctx = resonancia(ctx, estilo(fx)[1], rangoVisual(a));
      // Se conserva la acción en el campo, con todos los impactos y curaciones.
      if (sinCine()) { a.anim = 'idle'; return (spec.game || GAME[fx])(ctx, a, pw); }
      ctx.hud.classList.add('rc-solo');
      try {
        ctx.title(spec.kan || '', pw.n, a.n + ' · Grado ' + gradoDe(a));
        // El sello prepara tanto el vídeo como la versión dibujada.
        ctx.darkTo(.6, .35); ctx.sfx.SX.ok?.();
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (quieto || !a.spr?.idle || !ctx.addDraw) await invocar(ctx, [a], [fx]);
        else await primerPlano(ctx, a, fx);
        if (spec.vid && vidOn()) await playVideo(ctx, spec, a, pw);
        a.anim = 'idle';
        await (spec.game || GAME[fx])(ctx, a, pw);
      } finally {
        ctx.hud.querySelector('.px-sum')?.classList.remove('on');
        ctx.hud.classList.remove('rc-solo');
      }
    };
    if (spec.pre) { if (window.requestIdleCallback) requestIdleCallback(() => prefetch(fx)); else setTimeout(() => prefetch(fx), 3000); } };
  K.rpgCine = { reg, LIB, GAME, prefetch, playVideo, tools: { skyHole, cracks, shock, launch, rise, tint, swordSpr } };


  // ------------------------------------------------------------------ cortes anime (franjas en diagonal con el arte de cada kami)
  css.textContent += `
.rc-cut{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden}
.rc-cut .bg{position:absolute;inset:0;background:radial-gradient(ellipse at center,#3a1250 0,#0a0414 70%);opacity:0;animation:rcFade .3s forwards}
.rc-pan{position:absolute;top:-10%;height:120%;width:40%;overflow:hidden;transform:skewX(-14deg) translateY(-110%);border-left:4px solid #ffe9a8;border-right:4px solid #ffe9a8;box-shadow:0 0 0 3px #1a0f22,0 0 30px #ffb84a88;animation:rcDrop .42s cubic-bezier(.2,1.4,.4,1) forwards}
.rc-pan i{position:absolute;inset:0 -30%;background-size:cover;background-position:center;transform:skewX(14deg) scale(1.15);animation:rcZoom 3s linear forwards}
.rc-pan i video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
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
    el.innerHTML = `<div class="bg"></div>` + panels.map((p, i) => `<div class="rc-pan" style="left:${-6 + i * 36}%;animation-delay:${i * .16}s"><i style="background-image:url(${p.img})">${p.vid && vidOn() ? `<video muted autoplay playsinline webkit-playsinline preload="auto" src="${p.vid}.mp4#t=${p.t || 2.2}"></video>` : ''}</i><b>${p.n || ''}</b></div>`).join('') + `<h2>${kan}<small>${sub}</small></h2>`;
    const st = el.querySelectorAll('.rc-pan'); st.forEach((e, i) => { if (i === 1) { e.style.top = 'auto'; e.style.bottom = '-10%'; e.style.transform = 'skewX(-14deg) translateY(110%)'; } });
    ctx.root.appendChild(el); [0, 160, 320].forEach((d, i) => setTimeout(() => { ctx.sfx.noise(.25, .12, 1800); ctx.sfx.tone(300 + i * 150, .2, 'sawtooth', .04, 2); }, d)); setTimeout(() => { ctx.sfx.tone(110, 1.2, 'square', .06, .5); ctx.sfx.noise(.8, .14, 200); }, 950);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); r(); }, 300); }, ms); });

  // ------------------------------------------------------------------ combo del trío: los tres kami bajan juntos
  const HERO_KAMI = { kaito: { img: V + 'tenken-k.webp', fx: 'skysword' }, zumian: { img: V + 'yokozuna-k.webp', fx: 'giantstomp' }, ino: { img: V + 'inoyama-k.webp', fx: 'giantboar' } };
  // el kami de cada héroe = su primer definitivo (KRPGX)
  const kamiOf = (id) => { if (HERO_KAMI[id]) return HERO_KAMI[id]; const X = window.KRPGX, h = X && X.HEROES[id]; if (!h) return null; for (const k in h.pw) if (h.pw[k].k === 'summon' && KAMI[h.pw[k].fx] && KAMI[h.pw[k].fx][1] !== 'heal') return { img: V + h.pw[k].fx + '-k.webp', fx: h.pw[k].fx }; return null; };
  const comboKami = (ctx, trio) => comboEpic(ctx, trio);

  // ------------------------------------------------------------------ jefes: entrada épica y ataque especial cada 3 turnos
  const bossSeen = id => { try { const o = JSON.parse(localStorage.kRpgJefe || '{}'); if (o[id]) return 1; o[id] = 1; localStorage.kRpgJefe = JSON.stringify(o); } catch (e) {} return 0; };
  const bossIntro = async (ctx, b) => { if (vidOn() && !bossSeen(b.id || b.n)) { await ctx.darkTo(1, .3); await playVideo(ctx, { vid: V + 'jefe', kan: '強敵' }, { n: 'Se alza un enemigo colosal' }, { n: b.n }); } ctx.darkTo(.85, .4); ctx.sfx.noise(1.6, .14, 80); ctx.sfx.tone(55, 2, 'sawtooth', .05, .6); const hole = skyHole(ctx, { x: b.x, col: [255, 60, 90] }); ctx.tween(1.2, k => { hole.open = k; }); ctx.shake(1);
    const aura = ctx.addDraw((g, dt, T) => { const x = Math.round(b.x - ctx.camX), y = b.y; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const r = 18 + i * 7 + Math.sin(T * 4 + i) * 3; g.globalAlpha = .12; g.fillStyle = i % 2 ? '#ff2a5a' : '#8a2aff'; g.beginPath(); g.ellipse(x, y - 20, r, r * 1.2, 0, 0, 6.3); g.fill(); } if (Math.random() < .8) ctx.sparks(b.x + rnd(-14, 14), y - rnd(0, 40), '#ff4a7a', 1, 1); });
    b.flash = .6; await sleep(700);
    await cutIn(ctx, [], '強敵', b.n, 'boss', 2000);
    ctx.enfocar && ctx.enfocar(b, true);
    ctx.flash('#ff2a4a'); ctx.shake(1.5); ctx.sfx.noise(.8, .2, 90); await sleep(400); aura(); await ctx.tween(.5, k => { hole.a = 1 - k; }); hole.rm(); await ctx.darkTo(0, .4); };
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

  { const own = E.COMBO || {}; E.COMBO = new Proxy(own, { get: (o, k) => o[k] || (typeof k === 'string' && k.split('+').filter(kamiOf).length >= 2 ? comboKami : undefined) }); }
  E.BOSS = E.BOSS || { special: {} }; E.BOSS.onIntro = bossIntro; { const own = E.BOSS.special || {}; E.BOSS.special = new Proxy(own, { get: (o, k) => o[k] || bossSpecial }); }
  Object.assign(K.rpgCine, { cutIn, comboKami, bossIntro, bossSpecial, HERO_KAMI, kamiOf });

  reg('skysword', { vid: V + 'tenken', kan: '天剣', pre: 1 });
  reg('giantstomp', { vid: V + 'yokozuna', kan: '横綱', pre: 1 });
  reg('giantboar', { vid: V + 'inoyama', kan: '猪山', pre: 1 });

  // ------------------------------------------------------------------ los otros 53 definitivos: un remate por tipo, con el arte de su kami
  // [kanji, modo, elemento, color]. modo: fall (cae y aplasta), charge (crece desde el horizonte), sky (lluvia desde el cielo),
  // wave (barrida de lado a lado), pierce (golpe enorme a uno), heal (cura o protege).
  const KAMI = {
    petals: ['千花', 'sky', 'petal', '#ff9ac8'],
    dragonslash: ['龍斬', 'pierce', 'steel', '#bfe8ff'],
    words: ['言葉', 'fall', 'light', '#fff6c0'],
    mountain: ['山押', 'charge', 'rock', '#c8a070'],
    starhug: ['星抱', 'pierce', 'star', '#a8c8ff'],
    diamond: ['金剛', 'heal', 'diamond', '#bff4ff'],
    dragonfly: ['蜻蛉', 'wave', 'wind', '#9af0c8'],
    earthspikes: ['地槍', 'sky', 'rock', '#d0a060'],
    boarwarrior: ['猪武者', 'charge', 'fire', '#ff9a4a'],
    storm: ['天狗嵐', 'wave', 'wind', '#9ab0d8'],
    crows: ['千鴉', 'sky', 'feather', '#3a3050'],
    skydive: ['天落', 'pierce', 'wind', '#c8e0ff'],
    daitengu: ['大天狗', 'fall', 'wind', '#d03040'],
    river: ['大河', 'wave', 'water', '#5ac0ff'],
    spring: ['永泉', 'heal', 'water', '#9af0ff'],
    riverking: ['河王', 'pierce', 'water', '#3aa0e0'],
    healmist: ['癒霧', 'heal', 'mist', '#c0fff0'],
    kyubi: ['九尾', 'fall', 'foxfire', '#7ab8ff'],
    foxwedding: ['狐の嫁入り', 'charge', 'foxfire', '#ffb04a'],
    foxmoon: ['狐月', 'pierce', 'moon', '#ffe9a8'],
    torii: ['千本鳥居', 'sky', 'torii', '#ff4a3a'],
    cherrydance: ['桜舞', 'sky', 'petal', '#ffb0d8'],
    kabuki: ['歌舞伎', 'fall', 'curtain', '#e0303a'],
    moondance: ['月舞', 'pierce', 'moon', '#d8d0ff'],
    hanami: ['花見', 'heal', 'petal', '#ffc8e0'],
    nekomata: ['猫又', 'fall', 'ghost', '#b080ff'],
    newmoon: ['新月', 'pierce', 'shadow', '#6a4aa0'],
    cats: ['百猫', 'charge', 'ghost', '#ffd27a'],
    maneki: ['招き猫', 'fall', 'gold', '#ffd24a'],
    drums: ['雷太鼓', 'sky', 'thunder', '#ffe04a'],
    fujin: ['風神雷神', 'wave', 'thunder', '#a8ffb8'],
    boltspear: ['雷槍', 'pierce', 'thunder', '#fff27a'],
    eternal: ['永雷', 'sky', 'thunder', '#c8a8ff'],
    palace: ['竜宮', 'fall', 'water', '#5ae0ff'],
    tsunami: ['大波', 'wave', 'water', '#3a8ad8'],
    bluedragon: ['青龍', 'pierce', 'water', '#4ab0ff'],
    box: ['玉手箱', 'sky', 'smoke', '#e0e0ff'],
    forest: ['古森', 'heal', 'leaf', '#7ae07a'],
    spirits: ['千木霊', 'sky', 'spirit', '#f0fff0'],
    cedar: ['千年杉', 'fall', 'leaf', '#5aa05a'],
    spring2: ['春', 'heal', 'petal', '#ffe0a0'],
    aun: ['阿吽', 'wave', 'gold', '#ffd27a'],
    gate: ['山門', 'heal', 'gold', '#ffe9a8'],
    goldlion: ['金獅子', 'pierce', 'gold', '#ffcc33'],
    liondance: ['獅子舞', 'charge', 'gold', '#ff5a3a'],
    lastbreath: ['吽', 'wave', 'shadow', '#9a8aff'],
    stonewall: ['石垣', 'heal', 'rock', '#c0b8a8'],
    lionquake: ['獅子地震', 'fall', 'rock', '#b89a70'],
    nightlion: ['夜獅子', 'pierce', 'shadow', '#7a5aff'],
    phoenix: ['鳳凰', 'wave', 'fire', '#ff8a3a'],
    dawn: ['暁', 'heal', 'fire', '#ffd890'],
    noon: ['正午の日', 'pierce', 'fire', '#fff0a0'],
    eternalfire: ['永炎', 'sky', 'fire', '#ff6a2a'],
  };
  const EL = { petal: ['#ffb0d8', '#ff7ab0', '#fff0f6'], feather: ['#2a2040', '#4a3a6a', '#8a7aa0'], water: ['#9ae0ff', '#3aa0e0', '#ffffff'], fire: ['#ffe07a', '#ff8a2a', '#c83a1a'],
    thunder: ['#fff27a', '#ffffff', '#a8c8ff'], foxfire: ['#9ad0ff', '#4a8aff', '#ffffff'], rock: ['#8a6644', '#b08658', '#5a4030'], leaf: ['#7ae07a', '#3a9a4a', '#c8ffb0'],
    gold: ['#ffe27a', '#f0b030', '#fff6d0'], shadow: ['#a070ff', '#5a2a9a', '#1a0f22'], wind: ['#ffffff', '#c8e0ff', '#9ab0d8'], star: ['#ffffff', '#a8c8ff', '#ffe9a8'],
    moon: ['#fff6d0', '#ffe9a8', '#d8d0ff'], diamond: ['#ffffff', '#bff4ff', '#ffd0ff'], mist: ['#c0fff0', '#9af0d0', '#ffffff'], ghost: ['#c080ff', '#7a3ad8', '#ffe07a'],
    smoke: ['#ffffff', '#e0e0ff', '#b0b0d0'], steel: ['#ffffff', '#bfe8ff', '#8aa0c0'], light: ['#ffffff', '#fff6c0', '#ffd27a'], curtain: ['#e0303a', '#2a8a4a', '#f08a2a'],
    torii: ['#ff4a3a', '#ffffff', '#ffd27a'], spirit: ['#ffffff', '#e0ffe0', '#a0ffa0'] };
  const HEAL = { diamond: { guard: 2 }, spring: { rev: .5, heal: .5 }, healmist: { heal: .2, dot: .15 }, hanami: { heal: .35, buff: 1.3 }, forest: { heal: .3, dmg: 1 },
    spring2: { rev: .6, heal: .3 }, gate: { guard: 2 }, stonewall: { guard: 2 }, dawn: { rev: .6, heal: .6 } };
  const DOT = { eternal: .08, eternalfire: .08 };
  // La guía de combate consulta las mismas cantidades que aplica kamiGame.
  const apoyo = (fx, nivel) => {
    const base = HEAL[fx], m = window.KRPGB?.potencia?.(nivel) || 1;
    if (!base?.heal || m === 1) return base;
    const subir = f => Math.min(1, Math.round(f * m * 100) / 100);
    return { ...base, heal: subir(base.heal), rev: base.rev && subir(base.rev) };
  };
  K.rpgCine.efecto = (fx, nivel) => ({ equipo: apoyo(fx, nivel), continuo: DOT[fx], cielo: KAMI[fx]?.[1] === 'sky' });
  // partículas del elemento
  // con la pelea nueva (rpg-pixel-pelea.js) fuego, agua, rayo, viento y hojas usan partículas vivas (color por edad, humo, gotas, chispas)
  const ELX = { fire: 'fire', foxfire: 'blue', water: 'water', thunder: 'thunder', wind: 'wind', leaf: 'leaf', petal: 'petal', light: 'light', gold: 'light', shadow: 'shadow', ghost: 'shadow', steel: 'steel', diamond: 'ice', rock: 'rock' };
  const burst = (ctx, x, y, el, n = 40, sp = 3) => { if (ctx.elBurst && ELX[el]) { ctx.elBurst(x, y, ELX[el], Math.round(n * .8), sp * .8); if (el !== 'fire' && el !== 'foxfire') { const c = EL[el]; for (let i = 0; i < n / 4; i++) ctx.sparks(x + rnd(-6, 6), y + rnd(-6, 6), c[i % 3], 1, sp * rnd(.5, 1.2)); } return; } const c = EL[el] || EL.light; for (let i = 0; i < n; i++) ctx.sparks(x + rnd(-6, 6), y + rnd(-6, 6), c[i % 3], 1, sp * rnd(.5, 1.2)); };
  const weather = (ctx, el, st) => { const c = EL[el] || EL.light, P = []; const rm = ctx.addDraw((g, dt, T) => { const W = ctx.W, H = ctx.H; for (let i = 0; i < 3 * st.k; i++) P.push({ x: rnd(-20, W + 20) + ctx.camX, y: -6, vx: el === 'wind' || el === 'feather' ? rnd(1.5, 3) : rnd(-.4, .4), vy: rnd(1, 2.6) * (el === 'petal' || el === 'mist' || el === 'spirit' ? .5 : 1), l: rnd(1, 2.4), c: c[i % 3], r: Math.random() });
      g.globalAlpha = 1; for (const p of P) { p.l -= dt; p.x += p.vx + Math.sin(T * 3 + p.r * 9) * .3; p.y += p.vy; if (p.l <= 0) continue; g.globalAlpha = clamp(p.l, 0, 1) * st.a; g.fillStyle = p.c; const x = Math.round(p.x - ctx.camX), y = Math.round(p.y);
        if (el === 'wind') g.fillRect(x, y, 6, 1); else if (el === 'feather') { g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y + 1, 2, 1); } else if (el === 'water' || el === 'thunder') g.fillRect(x, y, 1, 3); else g.fillRect(x, y, 2, 2); }
      for (let i = P.length - 1; i >= 0; i--) if (P[i].l <= 0 || P[i].y > H) P.splice(i, 1); }); return rm; };
  // un rayo quebrado de pixeles
  const bolt = (ctx, x, y0, y1, col, w = 2) => { const pts = []; let px = x; for (let y = y0; y < y1; y += 6) { px += rnd(-5, 5); pts.push([px, y]); } pts.push([x, y1]); const st = { a: 1 }; const rm = ctx.addDraw((g) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = st.a; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const s = Math.max(1, Math.hypot(bx - ax, by - ay)); for (let t = 0; t <= s; t++) { const X = Math.round(ax + (bx - ax) * t / s - ctx.camX), Y = Math.round(ay + (by - ay) * t / s); g.fillStyle = col; g.fillRect(X - w, Y, w * 2 + 1, 1); g.fillStyle = '#fff'; g.fillRect(X, Y, 1, 1); } } }); ctx.tween(.35, k => { st.a = 1 - k; }).then(rm); };
  // el kami en el cielo (o detrás del campo), pixelado al tamaño del juego
  const showKami = async (ctx, fx, o) => { const im = await img(V + fx + '-dios.webp'); const h = encuadre(ctx, im, ctx.H * (o.h || .7)), art = im ? pixelize(im, h, { soft: o.soft }) : null; const st = { a: 0, x: o.x, y: o.bob === 0 ? o.y : Math.max(4, ctx.gy - h), s: 1, glow: 0 };
    const rm = fondo(ctx, (g, dt, T) => { if (!art || st.a <= 0) return; g.imageSmoothingEnabled = false; const w = art.width * st.s, hh = art.height * st.s, x = ajustarX(ctx, st.x, w), y = Math.round(st.y + Math.sin(T * 1.6) * 2 * (o.bob == null ? 1 : o.bob));
      if (o.add) g.globalCompositeOperation = 'lighter'; g.globalAlpha = st.a * (o.alpha || 1); g.drawImage(art, x, y, Math.round(w), Math.round(hh));
      if (st.glow > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = st.glow * .4 * st.a; g.drawImage(art, x - 2, y - 2, Math.round(w) + 4, Math.round(hh) + 4); } }); st.rm = rm; st.art = art; return st; };
  const targetsOf = (ctx, pw) => {
    const fs = ctx.foes();
    if (!fs.length) return fs;
    const blanco = fs.includes(pw.objetivo) ? pw.objetivo : null;
    if (pw.area === 'one') return [blanco || fs.slice().sort((a, b) => a.col - b.col)[0]];
    if (pw.area === 'lane' && blanco) return fs.filter(u => u.col === blanco.col);
    if (pw.area === 'row' || pw.area === 'lane') return fs.filter(u => u.row === (blanco || fs[0]).row);
    return fs;
  };

  const kamiGame = async (ctx, a, pw, fx, o = {}) => { const [kan, mode, el, col] = KAMI[fx]; const tg = targetsOf(ctx, pw); const W = ctx.W, H = ctx.H, gy = ctx.gy; const cx = tg.length ? ctx.centerOf(tg) : W * .7 + ctx.camX; const C = EL[el] || EL.light; const p = pw.p || 1;
    ctx.darkTo(.55, .01); const hole = skyHole(ctx, { x: mode === 'heal' ? ctx.centerOf(ctx.heroes) : cx, col: HX(col) }); hole.open = 1; ctx.flash('#ffffff'); const wx = { k: 1, a: 1 }; const rmW = weather(ctx, el, wx);
    const end = async (k) => { await sleep(o.q ? 250 : k); wx.k = 0; await ctx.tween(.5, t => { hole.a = 1 - t; wx.a = 1 - t; }); hole.rm(); rmW(); await ctx.darkTo(0, .4); };
    const dmgAll = (m = 1, up = 28) => { for (const t of tg) { if (t.hp <= 0) continue; ctx.hit(a, t, p * m, { big: 1 }); launch(ctx, t, up, .7); burst(ctx, t.x, t.y - 14, el, 24, 3); } if (DOT[fx] && ctx.dot) for (const t of tg) if (t.hp > 0) ctx.dot(t, { frac: DOT[fx], turns: 3, col }); if (fx === 'box' && ctx.buff) for (const t of tg) if (t.hp > 0) { ctx.buff(t, 'atk', .7, 3); ctx.buff(t, 'def', .7, 3); } };
    if (mode === 'fall') { const k = await showKami(ctx, fx, { x: cx, y: -H, h: .85, bob: 0 }); k.a = 1; const landY = gy - (k.art ? k.art.height : H * .85) * .92;
      await ctx.tween(.45, t => { k.y = -H + (landY + H) * easeIn(t); ctx.shake(.3 + t); }); ctx.hold(.25); ctx.flash('#fff6d0'); ctx.shake(3.4); ctx.sfx.noise(1.1, .26, 70); ctx.sfx.tone(44, 1, 'square', .1, .3); k.glow = 1;
      const cr = cracks(ctx, cx, gy, col, 13, 1.6); shock(ctx, cx, gy, '#ffffff', W * .6, .5); shock(ctx, cx, gy, col, W, .9); ctx.debris(cx, gy, 80); burst(ctx, cx, gy - 10, el, 70, 4.5); dmgAll(1, 34);
      await sleep(o.q ? 400 : 900); cr.fade(.6); await ctx.tween(.6, t => { k.y = landY - t * H * 1.4; k.a = 1 - t * .7; }); k.rm(); return end(200); }
    if (mode === 'charge') { const im = await img(V + fx + '-dios.webp'); const art = im ? pixelize(im, Math.min(512, Math.round(H * 1.25))) : null; const b = { s: .2, x: cx + W * .25 }; const FL = [];
      const rm = fondo(ctx, (g, dt, T) => { if (!art) return; const hh = H * b.s; const sc = hh / art.height; const w = art.width * sc, x = b.x - ctx.camX - w / 2, y = gy + 6 - hh + Math.sin(T * 26) * 2 * b.s; g.imageSmoothingEnabled = false;
        for (let j = 0; j < 4; j++) FL.push({ x: b.x + rnd(-w * .45, w * .45), y: y + rnd(0, hh * .8), l: rnd(.3, .7), v: rnd(.5, 1.6), c: C[j % 3] }); g.globalCompositeOperation = 'lighter';
        for (const q of FL) { q.l -= dt; q.y -= q.v; if (q.l <= 0) continue; g.globalAlpha = clamp(q.l * 1.6, 0, 1); g.fillStyle = q.c; g.fillRect(Math.round(q.x - ctx.camX), Math.round(q.y), 2, 2); } for (let j = FL.length - 1; j >= 0; j--) if (FL[j].l <= 0) FL.splice(j, 1);
        g.globalAlpha = .35; g.drawImage(art, Math.round(x - 3), Math.round(y - 2), Math.round(w + 6), Math.round(hh + 4)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(art, Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); });
      const hit = new Set(); let ls = 0; ctx.sfx.noise(1.5, .1, 200);
      await ctx.tween(1.1, t => { b.s = .2 + 2.4 * easeIn(t); b.x = cx + W * .25 * (1 - t) - W * .05 * t; ctx.shake(.4 + t * 1.6); if (t - ls > .08) { ls = t; ctx.debris(b.x + rnd(-20, 20), gy, 4 + Math.round(t * 10)); ctx.sfx.noise(.08, .08 + t * .1, 90); }
        if (b.s > .7) for (const f of tg) if (!hit.has(f)) { hit.add(f); ctx.hit(a, f, p, { big: 1 }); ctx.hold(.06); burst(ctx, f.x, f.y - 16, el, 30, 4); launch(ctx, f, 70, 1.1); } });
      ctx.flash(col); ctx.shake(3); rm(); rise(ctx, cx, gy, W * .6, col, 140); return end(1000); }
    if (mode === 'sky' || mode === 'heal') { const k = await showKami(ctx, fx, { x: mode === 'heal' ? ctx.centerOf(ctx.heroes) : cx, y: -H * .02, h: .9, soft: 1, alpha: .96 }); k.glow = .7; await ctx.tween(.4, t => { k.a = t; });
      if (mode === 'sky') { for (let r = 0; r < 3; r++) { for (const t of tg) { if (t.hp <= 0) continue; const x0 = t.x + rnd(-10, 10); if (el === 'thunder') { bolt(ctx, x0, 0, t.y - 6, col, 2); ctx.flash('#fff8c0'); ctx.sfx.noise(.3, .2, 400); } else { const m = { y: -10 }; const r2 = ctx.addDraw((g) => { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { g.globalAlpha = .5 - i * .07; g.fillStyle = C[i % 3]; g.fillRect(Math.round(x0 - ctx.camX - 3 + i * .3), Math.round(m.y - i * 7), 7 - i, 7 - i); } }); ctx.tween(.3, kk => { m.y = -10 + (t.y - 4) * easeIn(kk); }).then(r2); ctx.sfx.noise(.12, .1, 1200); }
          setTimeout(() => { if (t.hp > 0) { ctx.hit(a, t, p / 3, { big: 1 }); burst(ctx, t.x, t.y - 10, el, 16, 2.6); ctx.shake(1.2); } }, el === 'thunder' ? 0 : 300); await sleep(110); } await sleep(380); }
        for (const t of tg) if (t.hp > 0) launch(ctx, t, 24, .6); if (DOT[fx] && ctx.dot) for (const t of tg) if (t.hp > 0) ctx.dot(t, { frac: DOT[fx], turns: 3, col }); if (fx === 'box' && ctx.buff) for (const t of tg) if (t.hp > 0) { ctx.buff(t, 'atk', .7, 3); ctx.buff(t, 'def', .7, 3); } }
      else { const hv = apoyo(fx, a.lv) || { heal: .4 }; const team = ctx.all ? ctx.all() : ctx.heroes; ctx.sfx.tone(523, .6, 'triangle', .05); setTimeout(() => ctx.sfx.tone(784, .8, 'triangle', .05), 160); setTimeout(() => ctx.sfx.tone(1046, 1, 'triangle', .04), 320);
        const pil = team.map(h => ({ h, a: 0 })); const rp = ctx.addDraw((g, dt, T) => { g.globalCompositeOperation = 'lighter'; for (const q of pil) { const x = Math.round(q.h.x - ctx.camX); for (let i = -9; i <= 9; i++) { g.globalAlpha = q.a * .22 * (1 - Math.abs(i) / 10); g.fillStyle = col; g.fillRect(x + i, 0, 1, q.h.y); } if (Math.random() < .6) ctx.sparks(q.h.x + rnd(-8, 8), q.h.y - rnd(0, 30), C[0], 1, .8); } });
        await ctx.tween(.6, t => pil.forEach(q => { q.a = t; }));
        for (const h of team) { if (h.hp <= 0 && hv.rev && ctx.revive) ctx.revive(h, hv.rev); else if (h.hp > 0) { if (hv.heal && ctx.heal) ctx.heal(h, hv.heal); if (hv.guard && ctx.guard) ctx.guard(h, hv.guard); if (hv.buff && ctx.buff) ctx.buff(h, 'atk', hv.buff, 3); if (hv.dot && ctx.dot) ctx.dot(h, { frac: hv.dot, turns: 3, heal: true, col }); } burst(ctx, h.x, h.y - 16, el, 24, 2); await sleep(160); }
        if (hv.dmg) { for (const t of tg) { ctx.hit(a, t, p * hv.dmg, { big: 1 }); burst(ctx, t.x, t.y - 14, el, 20, 3); } }
        if (hv.guard) { const dome = { a: 0 }; const rd = ctx.addDraw((g, dt, T) => { const cxh = ctx.centerOf(ctx.heroes) - ctx.camX; g.globalAlpha = dome.a; g.fillStyle = col; for (let an = Math.PI; an < 6.283; an += .02) { const R = 56 + Math.sin(T * 4) * 1; g.fillRect(Math.round(cxh + Math.cos(an) * R), Math.round(gy + 6 + Math.sin(an) * R * .8), 2, 2); } }); await ctx.tween(.3, t => { dome.a = t; }); await sleep(600); await ctx.tween(.3, t => { dome.a = 1 - t; }); rd(); }
        await sleep(500); await ctx.tween(.4, t => pil.forEach(q => { q.a = 1 - t; })); rp(); }
      await ctx.tween(.4, t => { k.a = 1 - t; }); k.rm(); return end(300); }
    if (mode === 'wave') { const k = await showKami(ctx, fx, { x: ctx.centerOf(ctx.heroes) - W * .1, y: -H * .02, h: .92, soft: 1, alpha: .96 }); k.glow = .7; await ctx.tween(.35, t => { k.a = t; }); const wv = { x: ctx.centerOf(ctx.heroes) - 20 + 0, a: 1 }; const hit = new Set();
      const rm = ctx.addDraw((g, dt, T) => { const x = Math.round(wv.x - ctx.camX); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const hh = (gy + 10) * (.35 + .65 * Math.abs(Math.sin(i * .7 + T * 6))); g.globalAlpha = wv.a * (.5 - i * .01); g.fillStyle = C[i % 3]; g.fillRect(x - i * 2, gy + 10 - hh, 2, hh); } g.globalAlpha = wv.a; g.fillStyle = '#ffffff'; g.fillRect(x, 0, 2, gy + 10); });
      ctx.sfx.noise(1.4, .16, 300); await ctx.tween(1, t => { wv.x = ctx.centerOf(ctx.heroes) + (W + 80) * t; ctx.shake(1.2); for (const f of tg) if (!hit.has(f) && wv.x > f.x) { hit.add(f); ctx.hit(a, f, p, { big: 1 }); ctx.hold(.05); burst(ctx, f.x, f.y - 14, el, 30, 4); launch(ctx, f, 46, .9); } });
      rm(); if (DOT[fx] && ctx.dot) for (const t of tg) if (t.hp > 0) ctx.dot(t, { frac: DOT[fx], turns: 3, col }); await ctx.tween(.4, t => { k.a = 1 - t; }); k.rm(); return end(600); }
    // pierce: el kami aparece enorme detrás del objetivo y un golpe de luz lo atraviesa
    { const t = tg[0]; const k = await showKami(ctx, fx, { x: t ? t.x : cx, y: -H * .05, h: 1.02, soft: 1, alpha: .96 }); k.glow = .7; await ctx.tween(.35, q => { k.a = q; }); ctx.sfx.tone(90, .8, 'sawtooth', .04, 3);
      const bm = { w: 0, a: 1 }; const rb = ctx.addDraw((g) => { if (!t) return; const x = Math.round(t.x - ctx.camX); g.globalCompositeOperation = 'lighter'; for (let i = -bm.w; i <= bm.w; i++) { g.globalAlpha = bm.a * (1 - Math.abs(i) / (bm.w + 1)); g.fillStyle = Math.abs(i) < bm.w * .3 ? '#ffffff' : col; g.fillRect(x + i, 0, 1, t.y); } });
      await ctx.tween(.25, q => { bm.w = Math.round(2 + 16 * q); }); ctx.hold(.3); ctx.flash('#ffffff'); ctx.shake(3); ctx.sfx.noise(.9, .24, 80); ctx.sfx.tone(50, .9, 'square', .1, .3); k.glow = 1;
      if (t) { ctx.hit(a, t, p, { big: 1 }); launch(ctx, t, 60, 1); burst(ctx, t.x, t.y - 14, el, 80, 5); shock(ctx, t.x, t.y, col, W * .6, .7); cracks(ctx, t.x, t.y, col, 9, 1.2).fade(1.6); }
      await ctx.tween(.6, q => { bm.a = 1 - q; }); rb(); await sleep(o.q ? 200 : 500); await ctx.tween(.5, q => { k.a = 1 - q; }); k.rm(); return end(200); } };
  GAME.kami = kamiGame;
  for (const fx in KAMI) reg(fx, { vid: V + fx, kan: KAMI[fx][0], game: (ctx, a, pw) => kamiGame(ctx, a, pw, fx) });


  // Se conservan los nombres propios de los diez tríos y el catálogo público.
  const COMBO_VID = { 'ino+kaito+zumian': ['三神降臨', 'Descenso de los Tres Kami'], 'kitsune+raijin+ryu': ['天変地異', 'Cataclismo Celestial'], 'fenix+kappa+kodama': ['万物再生', 'Renacer de Todo'], 'komaa+komaun+zumian': ['金剛不壊', 'Muralla Inquebrantable'], 'geisha+kitsune+neko': ['百鬼夜行', 'Desfile de la Noche'], 'kaito+neko+tengu': ['疾風迅雷', 'Viento y Relámpago'], 'fenix+raijin+ryu': ['炎雷龍舞', 'Danza de Fuego, Trueno y Dragón'], 'geisha+kappa+kodama': ['花鳥風月', 'Flor, Ave, Viento y Luna'], 'ino+komaun+raijin': ['雷猪突進', 'Embestida del Trueno'], 'fenix+kaito+kitsune': ['暁天剣舞', 'Danza de Espadas del Alba'] };
  // Cada participante conserva un encuadre incluso con la pantalla estrecha.
  // La versión de equipo comparte un reloj y no decodifica vídeos en paralelo.
  css.textContent += `
.rc-vinculo{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden;background:#0d0c21;
  display:flex;flex-direction:column;justify-content:center;gap:4px;color:#fff7db;opacity:0}
.rc-vinculo section{position:relative;flex:1 1 0;min-height:0;isolation:isolate;overflow:hidden;
  border-block:2px solid #ffda8c;background:linear-gradient(104deg,#180f29,var(--hilo),#130e28)}
.rc-vinculo section::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,
  #100e24 2%,#18112ac9 24%,transparent 49%,transparent 86%,#120e2b99),
  repeating-linear-gradient(-7deg,transparent 0 16px,#fff2 16px 17px,transparent 18px 37px)}
.rc-vinculo section i{position:absolute;z-index:-2;inset:-4% -3% -4% 26%;background-size:cover;background-position:50% 25%;mask-image:linear-gradient(90deg,transparent,#000 23%)}
.rc-vinculo section div{height:100%;display:flex;align-items:center;gap:1vw;padding-left:max(3vw,env(safe-area-inset-left))}
.rc-vinculo canvas{flex:none;image-rendering:pixelated;width:144px;height:144px;filter:drop-shadow(0 3px 0 #120c26)}
.rc-vinculo b{display:block;font-size:clamp(20px,4.3vw,48px);font-weight:950;line-height:1;color:#fff9e6;
  text-shadow:0 3px #150e29,0 0 10px #1a0d24;letter-spacing:-.03em}
.rc-vinculo small{display:block;font-size:clamp(12px,1.7vw,17px);letter-spacing:.08em;margin-top:.55em;color:#ffe3a3;
  text-transform:uppercase;text-shadow:1px 2px #140922}
.rc-vinculo footer{flex:none;text-align:center;position:relative;padding:10px 6px max(14px,env(safe-area-inset-bottom));
  background:radial-gradient(ellipse at top,#513058,transparent 75%);text-shadow:0 3px #100926}
.rc-vinculo footer strong{display:block;font-size:clamp(22px,3.6vw,40px);line-height:1.15;font-weight:950;text-wrap:balance}
.rc-vinculo footer small{margin:0 0 4px;font-weight:900;letter-spacing:.21em}
@media(orientation:portrait){
  .rc-vinculo section div{flex-direction:column;justify-content:center;align-items:flex-start;gap:0;padding-left:5vw}
  .rc-vinculo section i{left:11%;background-position:56% 28%}
  .rc-vinculo section::before{background:linear-gradient(95deg,#110c24 0,#120e27ae 24%,transparent 60%),linear-gradient(0deg,#130c25aa,transparent 42%)}
  .rc-vinculo b{font-size:clamp(22px,5.2vw,40px)}
  .rc-vinculo small{margin-top:.35em}
}
@media(max-width:550px),(max-height:660px){
  .rc-vinculo canvas{width:72px;height:72px}
}
@media(max-height:510px){
  .rc-vinculo footer{padding:4px 0 max(8px,env(safe-area-inset-bottom))}
  .rc-vinculo footer small{margin:0 0 2px}
  .rc-vinculo footer strong,.rc-vinculo b{font-size:22px}
  .rc-vinculo small{font-size:12px}
}
@media(min-aspect-ratio:17/10){
  .rc-vinculo section i{left:auto;right:4%;aspect-ratio:3.3;background-position:50% 12%;
    mask-image:linear-gradient(90deg,transparent,#000 29% 78%,transparent)}
}
.rc-unidos .px-kiz,.rc-unidos .px-turn,.rc-unidos .px-call,.rc-solo .px-kiz,.rc-solo .px-turn,.rc-solo .px-call{visibility:hidden}
/* Mantener visibles los números, incluso en las tres pisadas seguidas. */
@media(prefers-reduced-motion:no-preference){
  .rc-solo .px-flash.on{animation:rcLuz .24s ease-out forwards}
  @keyframes rcLuz{from{opacity:.22}to{opacity:0}}
}
.rc-solo .px-sum.on{box-sizing:border-box;left:max(10px,env(safe-area-inset-left));right:auto;top:max(10px,env(safe-area-inset-top));
  display:grid;grid-template-columns:auto 1fr;gap:2px 10px;text-align:left;align-items:center;
  max-width:min(90vw,360px);padding:7px 12px;color:#fff4cd;border-left:3px solid #ffdf94;
  background:linear-gradient(100deg,#241636,#16132be8 85%,#16132b99);animation:none;opacity:1;transform:none}
.rc-solo .px-sum i{grid-row:1 / 3;letter-spacing:0;font-size:clamp(20px,3.3vw,34px);text-shadow:1px 2px 0 #1a0f22}
.rc-solo .px-sum b{background:none;padding:0;font-size:clamp(15px,2vw,21px);line-height:1.1}
.rc-solo .px-sum small{margin:0;font-size:clamp(11px,1.4vw,14px);letter-spacing:.08em}
@media(max-width:520px){.rc-solo .px-sum.on{max-width:62vw;grid-template-columns:1fr;gap:2px;padding:6px 8px}.rc-solo .px-sum i{display:none}}
.rc-cuenta{position:absolute;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;
  white-space:nowrap;gap:8px;border:2px solid #ffdf94;color:#fff7d8;background:linear-gradient(100deg,#39214a,#14142e);
  padding:6px 15px;border-radius:4px;font-size:clamp(14px,2vw,22px);font-weight:900;box-shadow:0 0 0 3px #160c23,0 4px 0 3px #0b081898}
.rc-cuenta b{font-size:.72em;letter-spacing:.12em;color:#ffe0a6;text-transform:uppercase;margin-right:2px}
.rc-cuenta span{min-width:7em;text-align:center;font-variant-numeric:tabular-nums}
.rc-cuenta i{display:block;width:10px;height:10px;transform:rotate(45deg);border:1px solid var(--hilo);background:#17112b}
.rc-cuenta i.activo{background:var(--hilo);box-shadow:0 0 7px var(--hilo),inset 2px 2px 0 #fff9}`;
  const unir = async (ctx, fichas, nombre, quieto) => {
    const escena = document.createElement('div');
    escena.className = 'rc-vinculo';
    const inicios = [0, .19, .83], duracion = quieto ? 1.05 : 1.45;
    const bandas = fichas.map(({ h, kami, color }) => {
      const panel = document.createElement('section');
      panel.style.setProperty('--hilo', color);
      panel.innerHTML = '<i></i><div><canvas width="72" height="72"></canvas><b></b></div>';
      const arte = panel.querySelector('i'), b = panel.querySelector('b');
      arte.style.backgroundImage = 'url("' + kami.img + '")';
      b.textContent = h.n;
      const grado = document.createElement('small');
      grado.textContent = 'Grado ' + gradoDe(h);
      b.append(grado);
      const g = panel.querySelector('canvas').getContext('2d');
      g.imageSmoothingEnabled = false;
      const pasos = h.id === 'zumian' ? ['sonkyo', 'alza', 'shiko'] : ['wind', 'cast', 'strike'];
      const poses = pasos.map(p => (h.spr[p] || h.spr.idle)[0].cv);
      escena.append(panel);
      return { panel, arte, g, poses, pasos, id: h.id, anterior: null };
    });
    const titulo = document.createElement('footer');
    titulo.innerHTML = '<small>Kizuna</small><strong></strong>';
    titulo.querySelector('strong').textContent = nombre;
    escena.append(titulo); ctx.root.append(escena);
    try {
      await ctx.tween(duracion, t => {
        escena.style.opacity = Math.min(1, t * 9, (1 - t) * 6);
        bandas.forEach((b, i) => {
          const f = quieto ? .5 : clamp((t - i * .065) * 1.22, 0, 1);
          const pose = f < inicios[1] ? 0 : f < inicios[2] ? 1 : 2;
          const ms = (f - inicios[pose]) * duracion * 1000 / 1.22;
          const cuadro = (!quieto && E.cuadroMarcial?.(b.id, b.pasos[pose], ms)?.cv) || b.poses[pose];
          if (cuadro !== b.anterior) {
            b.anterior = cuadro;
            b.g.clearRect(0, 0, 72, 72); b.g.drawImage(cuadro, 0, 0);
          }
          if (quieto) return;
          const fase = ease(Math.min(1, f * 4.7));
          b.panel.style.transform = 'translateX(' + (i % 2 ? -1 : 1) * (1 - fase) * 16 + '%)';
          b.panel.style.opacity = fase;
          b.arte.style.transform = 'scale(' + (1 + f * .06) + ')';
        });
      });
    } finally { escena.remove(); }
  };

  // La luz de cada guardián nace en su héroe, converge en el sello y
  // llega a cada objetivo. Los personajes se dibujan delante de las estelas.
  const descarga = async (ctx, fichas, rapido, quieto) => {
    const enemigos = ctx.foes();
    if (!enemigos.length) return;
    const n = fichas.length, paso = rapido ? .19 : .33;
    const carga = rapido ? .12 : .64, vuelo = rapido ? .17 : .39;
    const tiempo = carga + paso * (n - 1) + vuelo + (rapido ? .55 : .88);
    const marcador = document.createElement('div');
    marcador.className = 'rc-cuenta';
    marcador.innerHTML = '<b>Kizuna</b>';
    const puntos = fichas.map(q => {
      const gema = document.createElement('i');
      gema.style.setProperty('--hilo', q.color);
      marcador.append(gema);
      return gema;
    });
    const total = document.createElement('span');
    total.textContent = n === 2 ? 'Dos aliados' : 'Tres aliados';
    marcador.append(total); ctx.hud.append(marcador);
    let reloj = 0, acumulado = 0;
    const borrar = fondo(ctx, g => {
      const x = Math.round(ctx.W * .52), y = Math.max(40, Math.round(ctx.gy - 89));
      const punto = (x, y, r, c) => {
        g.fillStyle = c; g.fillRect(Math.round(x) - r, Math.round(y) - r, r * 2 + 1, r * 2 + 1);
      };
      const arco = (a, b, c, d, curva, t, color, grosor) => {
        if (t <= 0 || t >= 1.36 || quieto) return;
        const pasos = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) + Math.abs(curva) * 2));
        for (let j = Math.max(0, Math.floor((t - .36) * pasos)); j <= Math.min(pasos, t * pasos); j++) {
          const u = j / pasos, m = 1 - (t - u) / .36;
          const px = a + (c - a) * u, py = b + (d - b) * u + curva * 4 * u * (1 - u);
          g.globalAlpha = Math.max(0, m);
          punto(px, py, Math.round(grosor * m), color);
          if (m > .5) punto(px, py, m > .86 ? 1 : 0, '#fff8cb');
        }
      };
      const salida = Math.min(1, (tiempo - reloj) / .35);
      for (let i = 0; i < n; i++) {
        const { h, color, grado } = fichas[i], u = (reloj - carga - paso * i) / vuelo;
        const lado = i - (n - 1) / 2;
        if (u < 0) arco(h.x - ctx.camX, h.y - 20, x, y, -25 + lado * 23, reloj / carga, color, 2);
        if (u > 0 && u < 1.36) for (const f of enemigos) {
          if (f.hp <= 0 && u < 1) continue;
          arco(x, y, f.x - ctx.camX, f.y - 16, lado * 24 - 7, u * u, color, grado + 1);
        }
        g.globalAlpha = salida * Math.min(1, reloj / carga);
        const base = Math.PI * 2 / n, ang = i * base + (quieto ? 0 : reloj * 2.4);
        const r = (14 + grado * 2) * (quieto ? 1 : ease(Math.min(1, reloj / carga)));
        for (let j = 0; j < 36; j++) {
          const a = ang + base * j / 39;
          punto(x + Math.cos(a) * r, y + Math.sin(a) * r, j < 4 ? 1 : 0, color);
        }
      }
      g.globalAlpha = salida * Math.min(1, reloj / carga);
      const k = quieto ? 6 : 5 + Math.round(3 * Math.sin(reloj * 13));
      for (let j = -k; j <= k; j++) {
        const r = Math.floor((k - Math.abs(j)) ** 2 / k);
        g.fillStyle = '#fff2a2'; g.fillRect(x - r, y + j, r * 2 + 1, 1);
      }
      punto(x, y, 2, '#fffef3');
    });
    try {
      await ctx.tween(tiempo, f => {
        reloj = f * tiempo;
        // El cruce de un umbral se procesa una vez, incluso si se pierde
        // un cuadro o se reanuda la partida tras una pausa.
        fichas.forEach((q, i) => {
          const t = reloj - carga - i * paso;
          if (t >= 0 && !q.sale && enemigos.some(e => e.hp > 0)) {
            q.sale = true; q.h.anim = q.h.id === 'zumian' ? 'oshi' : 'strike';
            ctx.sfx.noise(.19, .055, 600 + i * 170);
          }
          if (t < vuelo || q.llega) return;
          q.llega = true;
          const ultimo = i === n - 1;
          puntos[i].classList.add('activo');
          const vivos = enemigos.filter(e => e.hp > 0);
          if (ultimo && !quieto && vivos.length) ctx.enfocar?.({ x: ctx.centerOf(vivos), y: ctx.gy });
          for (const e of vivos) {
            const antes = e.hp;
            const valor = ctx.hit(q.h, e, window.KRPGB?.aporteKizuna?.(q.h.lv) || .8,
              { kizuna: true, cat: window.KRPGB?.catOf(q.kami.fx), elemento: q.el, big: ultimo });
            if (!valor) continue;
            acumulado += antes - e.hp;
            ctx.impact(e.x, e.y - 16, q.color, ultimo);
            if (!quieto) ctx.elBurst(e.x, e.y - 18, q.el, ultimo ? 18 : 8, ultimo ? 3 : 2);
            if (ultimo && !quieto) shock(ctx, e.x, e.y, q.color, 30, .42);
          }
          total.textContent = acumulado + ' de daño';
          q.h.anim = 'follow';
        });
      });
    } finally { borrar(); marcador.remove(); }
  };
  const comboEpic = async (ctx, trio) => {
    const fichas = [];
    for (const h of trio) {
      const kami = kamiOf(h.id);
      if (!kami || h.hp <= 0) continue;
      const el = ELX[KAMI[kami.fx]?.[2]] || (kami.fx === 'giantboar' ? 'fire' : kami.fx === 'skysword' ? 'steel' : 'light');
      fichas.push({ h, kami, el, color: estilo(kami.fx)[1], grado: rangoVisual(h) });
    }
    if (fichas.length < 2) return;
    const key = fichas.map(q => q.h.id).sort().join('+');
    const nombre = COMBO_VID[key]?.[1] || (fichas.length === 2 ? 'Pacto de los dos kami' : 'Descenso de los tres kami');
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rapido = sinCine();
    ctx.hud.classList.add('rc-unidos');
    try {
      if (!rapido) {
        for (const q of fichas) img(q.kami.img);
        ctx.darkTo(.55, .32);
        await invocar(ctx, fichas.map(q => q.h), fichas.map(q => q.kami.fx));
        await unir(ctx, fichas, nombre, quieto);
      }
      await descarga(ctx, fichas, rapido, quieto);
    } finally {
      ctx.hud.classList.remove('rc-unidos');
      for (const q of fichas) q.h.anim = 'idle';
      if (!rapido) await ctx.darkTo(0, .26);
    }
  };
  E.COMBO = new Proxy({}, { get: (o, k) => o[k] || (typeof k === 'string' && k.split('+').filter(kamiOf).length >= 2 ? comboEpic : undefined) });

  // ------------------------------------------------------------------ jefes: video propio la primera vez y ataque especial propio con su forma colosal
  const BOSS_ALIAS = { komaa_f: 'aun', komaun_f: 'aun', silencio2: 'silencio', silencio3: 'silencio' };
  const BOSS_VID = ['tama', 'reybrote', 'olvidra', 'enredo', 'ruidon', 'mudoni', 'aun', 'zumiank', 'mugon', 'silencio', 'tsuchigumo', 'omukade', 'namazu', 'kagami', 'nue', 'umibozu', 'yukionna', 'orochi'];
  // [nombre del ataque, kanji, modo (rain/wave/beam/stomp), elemento, color]
  const BSP = { zumbido: ['¡Aguijones reales!', '蜂群', 'rain', 'gold', '#ffd467'], tama: ['¡Mil Arañazos!', '千爪', 'rain', 'shadow', '#c080ff'], reybrote: ['¡Raíz Devoradora!', '喰根', 'wave', 'leaf', '#7ad05a'], olvidra: ['¡Marea del Olvido!', '忘潮', 'wave', 'mist', '#c8c0e8'], enredo: ['¡Gran Maraña!', '大絡', 'rain', 'fire', '#ff7a3a'],
    ruidon: ['¡Estruendo!', '轟音', 'stomp', 'rock', '#e8b060'], mudoni: ['¡Grito Mudo!', '無声', 'beam', 'thunder', '#e8f4ff'], aun: ['¡Rugido A-Un!', '阿吽', 'stomp', 'gold', '#ffd870'], zumiank: ['¡Pisotón Sin Nombre!', '無名', 'stomp', 'shadow', '#8a9ad8'],
    mugon: ['¡Borrar el Mundo!', '抹消', 'rain', 'ghost', '#c8a0ff'], silencio: ['Nada', '無', 'beam', 'light', '#ffffff'], tsuchigumo: ['¡Red de Tierra!', '土蜘蛛', 'rain', 'steel', '#e8e8f0'], omukade: ['¡Cien Patas!', '百足', 'wave', 'fire', '#ff5a3a'],
    namazu: ['¡Gran Terremoto!', '大地震', 'stomp', 'water', '#8ac0e0'], kagami: ['¡Nueve Espejos!', '九鏡', 'beam', 'foxfire', '#8ad0f8'], nue: ['¡Trueno de la Quimera!', '鵺雷', 'beam', 'thunder', '#c090ff'], umibozu: ['¡Ola Negra!', '黒波', 'wave', 'water', '#4a7ac0'],
    yukionna: ['¡Aliento de Nieve!', '雪息', 'rain', 'diamond', '#cfe8ff'], orochi: ['¡Ocho Fuegos!', '八岐', 'rain', 'fire', '#ff6a2a'] };
  const bossKey = (b) => { const id = BOSS_ALIAS[b.id] || b.id; return BSP[id] ? id : null; };
  // El eclipse se dibuja detrás del retrato y de ambos bandos. Los anillos
  // comparten una fase para que el movimiento no dependa de los FPS.
  const eclipse = (ctx, x, col) => {
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { a: 0 };
    st.rm = fondo(ctx, (g, dt, T) => {
      if (!st.a) return;
      const t = quieto ? 0 : T;
      const cx = Math.round(x - ctx.camX), cy = Math.round(ctx.H * .41);
      const R = Math.round(Math.min(ctx.W * .44, ctx.H * .4) * (quieto ? 1 : .72 + .28 * st.a));
      const penumbra = g.createRadialGradient(cx, cy, R * .72, cx, cy, R * 1.28);
      penumbra.addColorStop(0, '#130e23');
      penumbra.addColorStop(.34, col);
      penumbra.addColorStop(1, 'transparent');
      g.globalAlpha = .69 * st.a;
      g.fillStyle = penumbra;
      g.fillRect(cx - 2 * R, cy - 2 * R, R * 4, R * 4);
      for (let i = 0; i < 32; i++) {
        const a = i * Math.PI / 16 + t * .075;
        const r = R + (i % 4 ? 5 : 13);
        g.globalAlpha = st.a * (i % 4 ? .46 : .9);
        g.fillStyle = i % 4 ? col : '#fff4df';
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        for (const d of [-.042, .042]) g.lineTo(cx + Math.cos(a + d) * R * .87, cy + Math.sin(a + d) * R * .87);
        g.fill();
      }
      g.globalAlpha = .88 * st.a;
      g.strokeStyle = col;
      g.beginPath(); g.arc(cx, cy, R * .87, 0, Math.PI * 2); g.stroke();
    });
    return st;
  };
  // La reina no tiene lámina de vídeo. Se amplían sus propios cuadros de vuelo.
  const jefeGigante = (ctx, id, o) => {
    if (id !== 'zumbido') return showKami(ctx, 'jefe-' + id, o);
    const idle = E.sprite(id).idle, st = { x: o.x, y: o.y, s: 1, a: 0 };
    st.rm = fondo(ctx, (g, dt, T) => {
      const art = idle[Math.floor(T * 8) % idle.length].cv;
      const h = Math.round(Math.min(ctx.W * 1.04, ctx.H * o.h) * st.s);
      g.imageSmoothingEnabled = false;
      g.globalAlpha = st.a * o.alpha;
      g.drawImage(art, Math.round(st.x - ctx.camX - h / 2), Math.round(st.y + (ctx.H - h) * .35), h, h);
    });
    return st;
  };
  // La estela usa la trayectoria analítica del ataque en lugar de acumular
  // cuadros anteriores. Las puntas de hielo, garras y lenguas de fuego se
  // distinguen incluso a la escala de un teléfono.
  const lluvia = (ctx, id, h, el, col) => {
    const st = { t: 0 };
    st.rm = fondo(ctx, (g, dt, T) => {
      for (let j = 0; j < 3; j++) {
        const k = clamp(st.t - (j === 1 ? 0 : .035), 0, 1);
        const x = Math.round(h.x + 60 * (1 - k) + (j - 1) * 11 - ctx.camX);
        const y = Math.round(-40 + (h.y + 26) * easeIn(k));
        const fire = el === 'fire', claw = id === 'tama', bee = id === 'zumbido';
        const length = claw ? 36 : j === 1 ? 26 : 18;
        g.globalAlpha = j === 1 ? 1 : .82;
        for (let i = 0; i < length; i++) {
          const f = i / length;
          const bend = fire ? Math.sin(f * 9 + T * 15 + j) * 4 * f : 0;
          const dx = x + Math.round(i * .24 + bend);
          const w = Math.round((claw ? 2 : fire ? 8 : 5) * Math.min(1, f * 3, (1 - f) * 1.6));
          g.fillStyle = bee && i % 7 < 3 ? '#482944' : col;
          g.fillRect(dx - w, y - i, 2 * w + 1, 1);
          g.fillStyle = fire ? '#ffe991' : '#fffbe7';
          if (w) g.fillRect(dx - w + 1, y - i, Math.ceil(w * .72), 1);
        }
      }
    });
    return st;
  };
  const bossIntro2 = async (ctx, b) => { if (sinCine()) return; const id = bossKey(b); if (vidOn() && !bossSeen(b.id || b.n)) { await ctx.darkTo(1, .3); await playVideo(ctx, { vid: V + (id && BOSS_VID.includes(id) ? 'jefe-' + id : 'jefe'), kan: id ? BSP[id][1] : '強敵' }, { n: 'Se alza un enemigo colosal' }, { n: b.n }); }
    if (!id) return bossIntroShort(ctx, b); ctx.darkTo(.85, .3); const hole = skyHole(ctx, { x: b.x, col: HX(BSP[id][4]) }); ctx.tween(1, k => { hole.open = k; }); ctx.shake(1); ctx.sfx.noise(1.4, .14, 80); ctx.sfx.tone(55, 2, 'sawtooth', .05, .6);
    const x = ctx.camX + ctx.W * .51;
    const halo = eclipse(ctx, x, BSP[id][4]);
    const k = await jefeGigante(ctx, id, { x, y: -ctx.H * .04, h: 1.08, soft: 1, alpha: .96 });
    k.glow = .2;
    await ctx.tween(.82, t => {
      halo.a = Math.min(1, t * 2);
      k.a = ease(t);
      k.s = .76 + .24 * ease(t);
      k.y = ctx.H * (.16 - .2 * ease(t));
    });
    b.flash = .6;
    await cutIn(ctx, [], '強敵', b.n, 'boss', 1900); ctx.enfocar && ctx.enfocar(b, true); ctx.flash(BSP[id][4]); ctx.shake(1.6); ctx.sfx.noise(.8, .2, 90); await sleep(300); await ctx.tween(.5, t => { k.a = 1 - t; halo.a = hole.a = 1 - t; }); k.rm(); halo.rm(); hole.rm(); await ctx.darkTo(0, .4); };
  const bossIntroShort = bossIntro;
  const bossGame = async (ctx, b) => { const id = bossKey(b); if (!id) return bossSpecial(resonancia(ctx, '#c080ff'), b); const [nm, kan, mode, el, col] = BSP[id]; const C = EL[el] || EL.light; const hs = ctx.heroes.filter(h => h.hp > 0); if (!hs.length) return; const W = ctx.W, H = ctx.H, gy = ctx.gy;
    ctx = resonancia(ctx, col);
    ctx.call(nm, 'big'); ctx.darkTo(.75, .4); b.anim = 'cast'; ctx.sfx.tone(70, 1.4, 'sawtooth', .05, .5); const hole = skyHole(ctx, { x: (b.x + ctx.centerOf(hs)) / 2, col: HX(col) }); ctx.tween(.6, t => { hole.open = t; }); const wx = { k: 1, a: 1 }; const rmW = weather(ctx, el, wx);
    const k = await jefeGigante(ctx, id, { x: Math.min(b.x, ctx.camX + W * .64), y: -H * .02, h: mode === 'stomp' ? .9 : 1, soft: 1, alpha: .95 }); k.glow = .7; await ctx.tween(.45, t => { k.a = t; ctx.shake(.6); }); await sleep(350);
    if (mode === 'stomp') { const x0 = k.x, y0 = k.y; const tx = ctx.centerOf(hs) + 30; await ctx.tween(.35, t => { k.y = y0 - H * .3 * Math.sin(t * Math.PI / 2); k.x = x0 + (tx - x0) * t * .5; });
      await ctx.tween(.3, t => { k.y = y0 - H * .3 + (H * .3 + H * .12) * easeIn(t); k.x = x0 + (tx - x0) * (.5 + t * .5); }); ctx.hold(.2); ctx.flash('#fff6d0'); ctx.shake(3.6); ctx.sfx.noise(1.1, .26, 70); ctx.sfx.tone(44, 1, 'square', .1, .3); const cr = cracks(ctx, tx, gy, col, 13, 1.6); shock(ctx, tx, gy, col, W, .9); ctx.debris(tx, gy, 80);
      for (const h of hs) { if (h.hp <= 0) continue; const d = ctx.hitHero(b, h, 1.25); burst(ctx, h.x, h.y - 12, el, 40, 4); launch(ctx, h, 30, .7); await d; } cr.fade(.6); await ctx.tween(.5, t => { k.y = y0 + H * .12 - t * H * 1.3; k.a = 1 - t * .6; }); }
    else if (mode === 'wave') { for (const h of hs) { if (h.hp <= 0) continue; const d = ctx.hitHero(b, h, 1.2); const wv = { x: b.x }; const rm = fondo(ctx, (g, dt, T) => { const x = Math.round(wv.x - ctx.camX); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const hh = (gy + 10) * (.35 + .65 * Math.abs(Math.sin(i * .7 + T * 6))); g.globalAlpha = .5 - i * .012; g.fillStyle = C[i % 3]; g.fillRect(x + i * 2, gy + 10 - hh, 2, hh); } g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(x, 0, 2, gy + 10); });
        ctx.sfx.noise(.9, .16, 300); await ctx.tween(.8, t => { wv.x = b.x + (h.x - b.x) * easeIn(t); ctx.shake(1); }); rm(); ctx.flash(col); ctx.shake(2.4); burst(ctx, h.x, h.y - 14, el, 50, 4); launch(ctx, h, 40, .8); await d; } }
    else if (mode === 'beam') { for (const h of hs) { if (h.hp <= 0) continue; const d = ctx.hitHero(b, h, 1.3); const bm = { w: 0, a: 1 }; const rb = fondo(ctx, (g) => { const x = Math.round(h.x - ctx.camX); g.globalCompositeOperation = 'lighter'; for (let i = -bm.w; i <= bm.w; i++) { g.globalAlpha = bm.a * (1 - Math.abs(i) / (bm.w + 1)); g.fillStyle = Math.abs(i) < bm.w * .3 ? '#ffffff' : col; g.fillRect(x + i, 0, 1, h.y); } });
        if (el === 'thunder') bolt(ctx, h.x, 0, h.y - 6, col, 3); ctx.sfx.tone(90, .6, 'sawtooth', .05, 3); await ctx.tween(.6, q => { bm.w = Math.round(1 + 12 * q); }); ctx.flash('#ffffff'); ctx.shake(2.8); ctx.sfx.noise(.6, .22, 120); burst(ctx, h.x, h.y - 14, el, 60, 4.5); shock(ctx, h.x, h.y, col, W * .4, .5); await ctx.tween(.4, q => { bm.a = 1 - q; }); rb(); await d; } }
    else { for (const h of hs) { if (h.hp <= 0) continue;
        const estela = lluvia(ctx, id, h, el, col);
        const d = ctx.hitHero(b, h, id === 'zumbido' ? 1.15 : 1.2);
        await ctx.tween(id === 'zumbido' ? .9 : .8, t => { estela.t = t; });
        estela.rm(); ctx.flash(col); ctx.shake(2.4); ctx.hold(.06); burst(ctx, h.x, h.y - 12, el, 50, 4); shock(ctx, h.x, h.y, col, 60, .5); ctx.debris(h.x, h.y, 24); ctx.sfx.noise(.4, .16, 150); await d; } }
    b.anim = 'idle'; wx.k = 0; await ctx.tween(.5, t => { k.a = Math.min(k.a, 1 - t); hole.a = 1 - t; wx.a = 1 - t; }); k.rm(); hole.rm(); rmW(); await ctx.darkTo(0, .4); };
  E.BOSS.onIntro = bossIntro2; E.BOSS.special = new Proxy({}, { get: (o, k) => o[k] || bossGame });
  Object.assign(K.rpgCine, { comboEpic, bossIntro: bossIntro2, bossGame, COMBO_VID, BSP, BOSS_ALIAS });

})();
