// Kotodama · Foto de recuerdo (pedido de Mario 2026-12-19)
// En las tarjetas donde sale la foto de un lugar (sello del templo y Postal de recuerdo de la Fiesta) hay un botón
// «Foto de recuerdo»: se toma una foto con la cámara del aparato (o se sube una), se recorta a la persona en el mismo
// aparato (MediaPipe selfie segmenter, sin subir nada a internet) y se monta sobre una foto real del lugar sin gente.
// Sale una tarjeta-logro (sello rojo, nombre, lugar y fecha) lista para compartir por WhatsApp, Telegram o redes
// con la hoja de compartir del iPhone/iPad (navigator.share con archivo).
// Fotos de lugares: img/lugares/{id}.webp, de Wikimedia Commons; autor y licencia en R.LUG (se imprimen en la foto).
(() => {
'use strict';
const K = window.K || (window.K = {});
const R = K.RECUERDO = {};
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sfx = (k) => { try { K.sfx && K.sfx[k] && K.sfx[k](); } catch (e) { } };
const MP = 'vendor/mediapipe/';
// lugares con foto real sin gente (cr = crédito que exige la licencia)
R.LUG = window.KR_LUGARES || {};
R.has = (id) => !!R.LUG[id];

// ---------- recorte de la persona (en el aparato) ----------
let segP = null, mode = '';
const seg = () => segP || (segP = (async () => {
  const mp = await import(new URL(MP + 'vision_bundle.mjs', location.href).href);
  const fs = await mp.FilesetResolver.forVisionTasks(new URL(MP, location.href).href.replace(/\/$/, ''));
  const s = await mp.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: new URL(MP + 'selfie_segmenter.tflite', location.href).href, delegate: 'CPU' }, runningMode: 'IMAGE', outputCategoryMask: false, outputConfidenceMasks: true });
  mode = 'IMAGE'; return s;
})().catch(e => { console.warn('recuerdo seg', e); segP = null; throw e; }));
const setMode = async (s, m) => { if (mode !== m) { await s.setOptions({ runningMode: m }); mode = m; } };
R.preload = () => seg().catch(() => null);

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// máscara de confianza → canvas alfa (bordes suaves)
const maskCanvas = (mask) => {
  const w = mask.width, h = mask.height, f = mask.getAsFloat32Array(), c = cv(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
  for (let i = 0, n = w * h; i < n; i++) { const a = ss(.38, .8, f[i]); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; d[i * 4 + 3] = a * 255; }
  g.putImageData(id, 0, 0);
  // suavizado barato: bajar y volver a subir
  const sm = cv(w / 2, h / 2); sm.getContext('2d').drawImage(c, 0, 0, sm.width, sm.height);
  const out = cv(w, h), o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(sm, 0, 0, w, h); o.globalAlpha = .55; o.drawImage(c, 0, 0); return out;
};
// persona recortada (canvas con transparencia) a partir de una imagen/cuadro y su máscara
const cutWith = (src, w, h, mc, mirror) => {
  const c = cv(w, h), g = c.getContext('2d');
  if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
  g.drawImage(src, 0, 0, w, h); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
  g.drawImage(mc, 0, 0, w, h); return c;
};
// recorta la caja que ocupa la persona (para colocarla bien)
const trim = (c) => {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 90) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (n < (w * h) / 400) return null; // casi nadie en la foto
  x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(w - 1, x1 + 4); y1 = Math.min(h - 1, y1 + 4);
  const o = cv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  o._cutBottom = y1 >= h - 8; return o;
};
// tono: acerca el color medio de la persona al del lugar (sin pasarse) para que no parezca pegada
const tone = (person, bg) => {
  const avg = (c, alpha) => { const s = cv(24, 24), g = s.getContext('2d'); g.drawImage(c, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const a = alpha ? d[i + 3] / 255 : 1; r += d[i] * a; gg += d[i + 1] * a; b += d[i + 2] * a; n += a; } return n ? [r / n, gg / n, b / n] : [128, 128, 128]; };
  const P = avg(person, true), B = avg(bg, false), lum = (c) => .3 * c[0] + .59 * c[1] + .11 * c[2];
  const k = Math.min(1.18, Math.max(.84, Math.pow(lum(B) / Math.max(1, lum(P)), .35)));
  const tint = [0, 1, 2].map(i => Math.min(1.08, Math.max(.93, Math.pow((B[i] / lum(B)) / Math.max(.01, P[i] / lum(P)), .25))));
  const g = person.getContext('2d'), id = g.getImageData(0, 0, person.width, person.height), d = id.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] = Math.min(255, d[i] * k * tint[0]); d[i + 1] = Math.min(255, d[i + 1] * k * tint[1]); d[i + 2] = Math.min(255, d[i + 2] * k * tint[2]); }
  g.putImageData(id, 0, 0); return person;
};
// recorta a la persona de una imagen fija (foto subida o cuadro congelado)
const cutStill = async (src, mirror) => {
  const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
  const sc = Math.min(1, 1280 / Math.max(sw, sh)), w = Math.round(sw * sc), h = Math.round(sh * sc);
  const base = cv(w, h); base.getContext('2d').drawImage(src, 0, 0, w, h);
  const s = await seg(); await setMode(s, 'IMAGE');
  let mc = null; s.segment(base, (r) => { const m = r.confidenceMasks && r.confidenceMasks[0]; if (m) mc = maskCanvas(m); });
  if (!mc) return null;
  return trim(cutWith(base, w, h, mc, mirror));
};

// ---------- interfaz ----------
let ui = null;
const close = () => { if (!ui) return; ui.stop(); ui.el.remove(); ui = null; };
const fmtDate = () => new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });

// R.open({ id, n, city, kanji, who, kind: 'sello' | 'postal' })
R.open = async (o) => {
  close(); const L = R.LUG[o.id]; if (!L) return;
  const el = document.createElement('div'); el.className = 'kr'; el.innerHTML = `
  <div class="kr-top"><div class="kr-ttl"><small>FOTO DE RECUERDO</small><b>${esc(o.n)}</b></div><button class="kr-x" aria-label="Cerrar"></button></div>
  <div class="kr-stage"><canvas class="kr-cv"></canvas><div class="kr-hint"></div><div class="kr-count"></div><div class="kr-load"><i></i><span>Preparando la cámara mágica…</span></div></div>
  <div class="kr-bar">
    <div class="kr-step kr-s1"><button class="kr-b kr-cam"><i class="kr-ic cam"></i><b>Tomar foto</b><small>con la cámara</small></button><button class="kr-b kr-up"><i class="kr-ic up"></i><b>Subir foto</b><small>de tu galería</small></button></div>
    <div class="kr-step kr-s2"><button class="kr-b sm kr-flip"><i class="kr-ic flip"></i><b>Girar</b></button><button class="kr-shot" aria-label="Tomar foto"><i></i></button><button class="kr-b sm kr-back"><i class="kr-ic back"></i><b>Volver</b></button></div>
    <div class="kr-step kr-s3"><button class="kr-b sm kr-again"><i class="kr-ic back"></i><b>Otra vez</b></button><button class="kr-b gold kr-ok"><b>¡Me encanta!</b><small>hacer mi recuerdo</small></button></div>
    <div class="kr-step kr-s4"><button class="kr-b sm kr-again2"><i class="kr-ic back"></i><b>Otra foto</b></button><button class="kr-b gold kr-share"><i class="kr-ic share"></i><b>Compartir</b><small>WhatsApp, Telegram, redes…</small></button><button class="kr-b sm kr-save"><i class="kr-ic save"></i><b>Guardar</b></button></div>
  </div><input type="file" accept="image/*" hidden>`;
  document.body.appendChild(el);
  const $ = (s) => el.querySelector(s), canvas = $('.kr-cv'), g = canvas.getContext('2d'), hint = $('.kr-hint');
  const st = { step: 1, stream: null, video: null, facing: 'user', person: null, live: null, raf: 0, x: .5, y: 1, s: .78, card: null, blob: null, bgImg: null };
  ui = { el, stop: () => { cancelAnimationFrame(st.raf); if (st.stream) st.stream.getTracks().forEach(t => t.stop()); st.stream = null; } };
  const step = (n, h = '') => { st.step = n; el.dataset.step = n; hint.textContent = h; hint.classList.toggle('on', !!h); };
  step(1, 'Ponte en este lugar: toma una foto o sube una');
  $('.kr-x').onclick = () => { sfx('tap'); close(); };
  try { st.bgImg = await loadImg(L.photo); } catch (e) { K.toast && K.toast('No se pudo abrir la foto del lugar'); close(); return; }
  if (!ui || ui.el !== el) return;
  // tamaño del lienzo: cuadrado 1080 (el recuerdo final agrega la franja de abajo)
  const S = 1080; canvas.width = S; canvas.height = S;
  const bgC = cv(S, S); { const b = bgC.getContext('2d'), iw = st.bgImg.naturalWidth, ih = st.bgImg.naturalHeight, k = Math.max(S / iw, S / ih), fx = L.fx ?? .5, fy = L.fy ?? .5; b.drawImage(st.bgImg, (S - iw * k) * fx, (S - ih * k) * fy, iw * k, ih * k); }
  const drawPerson = (p) => {
    if (!p) return; const h = S * st.s, w = h * p.width / p.height, cx = S * st.x, by = S * st.y;
    // sombra suave a los pies (solo si la persona sale de cuerpo entero) y contorno de luz
    if (!p._cutBottom) { const sg = g.createRadialGradient(cx, by, 0, cx, by, w * .5); sg.addColorStop(0, 'rgba(0,0,0,.38)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(cx, by); g.scale(1, .16); g.translate(-cx, -by); g.fillStyle = sg; g.fillRect(cx - w, by - w, w * 2, w * 2); g.restore(); }
    g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 24; g.shadowOffsetY = 6; g.drawImage(p, cx - w / 2, by - h, w, h); g.restore();
  };
  const grade = () => { // luz común sobre todo (une persona y lugar)
    const v = g.createRadialGradient(S / 2, S * .45, S * .35, S / 2, S / 2, S * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,20,.32)'); g.fillStyle = v; g.fillRect(0, 0, S, S);
    const w = g.createLinearGradient(0, 0, S, S); w.addColorStop(0, 'rgba(255,214,150,.10)'); w.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = w; g.fillRect(0, 0, S, S);
  };
  const credit = () => { if (!L.cr) return; g.save(); g.font = '600 17px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'right'; g.fillStyle = 'rgba(255,255,255,.82)'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 4; g.fillText('Foto del lugar: ' + L.cr, S - 16, S - 14); g.restore(); };
  const paint = (p) => { g.clearRect(0, 0, S, S); g.drawImage(bgC, 0, 0); drawPerson(p); grade(); credit(); };
  paint(null);
  seg().catch(() => null); // empieza a cargar el recorte mientras eligen

  // --- cámara en vivo ---
  const startCam = async () => {
    sfx('tap'); el.classList.add('loading');
    try {
      st.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: st.facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
    } catch (e) { el.classList.remove('loading'); step(1, 'No se pudo abrir la cámara. Prueba con «Subir foto».'); return; }
    const v = st.video || (st.video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, autoplay: true }));
    v.setAttribute('playsinline', ''); v.srcObject = st.stream; try { await v.play(); } catch (e) { }
    let s = null; try { s = await seg(); await setMode(s, 'VIDEO'); } catch (e) { s = null; }
    el.classList.remove('loading'); if (!ui || ui.el !== el) return;
    step(2, s ? 'Muévete hasta quedar bien en el lugar y toca el botón' : 'Toca el botón para tomar la foto');
    let last = 0; const mirror = st.facing === 'user';
    const loop = (t) => {
      st.raf = requestAnimationFrame(loop); if (st.step !== 2 || !v.videoWidth) return;
      if (t - last < 55) return; last = t;
      const vw = v.videoWidth, vh = v.videoHeight, sc = Math.min(1, 640 / Math.max(vw, vh)), w = Math.round(vw * sc), h = Math.round(vh * sc);
      if (s) {
        if (!st.small || st.small.width !== w) st.small = cv(w, h); st.small.getContext('2d').drawImage(v, 0, 0, w, h);
        let mc = null; try { s.segmentForVideo(st.small, performance.now(), (r) => { const m = r.confidenceMasks && r.confidenceMasks[0]; if (m) mc = maskCanvas(m); }); } catch (e) { }
        st.live = mc ? trim(cutWith(st.small, w, h, mc, mirror)) : null; paint(st.live);
      } else { // sin recorte: la cámara en un marco de polaroid sobre el lugar
        paint(null); const fw = S * .5, fh = fw * vh / vw; g.save(); g.translate(S * .5, S * .55); g.rotate(-.04); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; g.fillRect(-fw / 2 - 14, -fh / 2 - 14, fw + 28, fh + 60); g.shadowBlur = 0; if (mirror) g.scale(-1, 1); g.drawImage(v, -fw / 2, -fh / 2, fw, fh); g.restore();
      }
    };
    cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(loop);
  };
  const stopCam = () => { cancelAnimationFrame(st.raf); if (st.stream) st.stream.getTracks().forEach(t => t.stop()); st.stream = null; };
  const shoot = async () => {
    if (st.step !== 2 || !st.video) return; step(2.5);
    const cnt = $('.kr-count');
    for (const n of [3, 2, 1]) { cnt.textContent = n; cnt.classList.remove('go'); void cnt.offsetWidth; cnt.classList.add('go'); try { K.sfx && K.sfx.on && K.sfx.tap(); } catch (e) { } await new Promise(r => setTimeout(r, 750)); }
    cnt.textContent = ''; el.classList.add('flash'); sfx('flip'); setTimeout(() => el.classList.remove('flash'), 450);
    const v = st.video, f = cv(v.videoWidth, v.videoHeight); f.getContext('2d').drawImage(v, 0, 0); stopCam();
    let p = null; try { p = await cutStill(f, st.facing === 'user'); } catch (e) { p = null; }
    if (!p) { // sin recorte: polaroid de la foto tal cual
      const m = st.facing === 'user', q = cv(f.width, f.height), qg = q.getContext('2d'); if (m) { qg.translate(f.width, 0); qg.scale(-1, 1); } qg.drawImage(f, 0, 0); p = polaroid(q);
    }
    place(p);
  };
  const polaroid = (src) => { const w = 760, h = w * src.height / src.width, c = cv(w + 40, h + 110), q = c.getContext('2d'); q.fillStyle = '#fffdf6'; q.fillRect(0, 0, c.width, c.height); q.drawImage(src, 20, 20, w, h); c._polaroid = true; c._cutBottom = true; return c; };
  const place = (p) => {
    if (!p) { step(1, 'No encontramos a nadie en la foto. Prueba otra con tu cara bien visible.'); paint(null); return; }
    st.person = tone(p, bgC);
    if (p._polaroid) { st.s = .62; st.y = .9; st.x = .5; } else { const ar = p.width / p.height; st.s = p._cutBottom ? (ar > .9 ? .62 : .74) : .8; st.y = p._cutBottom ? 1 : .96; st.x = .5; }
    paint(st.person); step(3, 'Arrastra para moverte · pellizca o usa la rueda para cambiar el tamaño'); sfx('correct');
  };
  // --- subir foto ---
  const inp = el.querySelector('input[type=file]');
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; el.classList.add('loading');
    let img = null; try { img = await loadImg(URL.createObjectURL(f)); } catch (e) { }
    if (!img) { el.classList.remove('loading'); step(1, 'No se pudo leer esa foto'); return; }
    let p = null; try { p = await cutStill(img, false); } catch (e) { p = null; }
    if (!p) { const q = cv(img.naturalWidth, img.naturalHeight); q.getContext('2d').drawImage(img, 0, 0); p = polaroid(q); }
    el.classList.remove('loading'); if (ui && ui.el === el) place(p);
  };
  // --- mover y cambiar tamaño (dedo, ratón o control) ---
  const pts = new Map(); let g0 = null;
  const rel = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  canvas.addEventListener('pointerdown', (e) => { if (st.step !== 3) return; canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, rel(e)); g0 = null; });
  canvas.addEventListener('pointermove', (e) => {
    if (st.step !== 3 || !pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId), cur = rel(e); pts.set(e.pointerId, cur);
    if (pts.size === 1) { st.x = Math.min(.95, Math.max(.05, st.x + cur[0] - prev[0])); st.y = Math.min(1.25, Math.max(.3, st.y + cur[1] - prev[1])); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (g0) st.s = Math.min(1.4, Math.max(.2, st.s * dd / g0)); g0 = dd; }
    paint(st.person);
  });
  const up = (e) => { pts.delete(e.pointerId); g0 = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { if (st.step !== 3) return; e.preventDefault(); st.s = Math.min(1.4, Math.max(.2, st.s * (e.deltaY < 0 ? 1.06 : .94))); paint(st.person); }, { passive: false });
  // gestos de Safari (pellizco) sin que haga zoom a la página
  el.addEventListener('gesturestart', (e) => e.preventDefault());

  // --- tarjeta-logro final (1080×1350) ---
  const makeCard = async () => {
    try { await Promise.all(['800 40px "Baloo 2"', '700 30px "M PLUS Rounded 1c"', '400 80px "Yuji Syuku"'].map(f => document.fonts.load(f, o.kanji || '寺'))); } catch (e) { }
    const W = 1080, H = 1350, c = cv(W, H), q = c.getContext('2d');
    // papel washi
    const pg = q.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, '#fbf5e6'); pg.addColorStop(1, '#efe2c4'); q.fillStyle = pg; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(150,110,60,${Math.random() * .05})`; q.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1); }
    // foto con marco dorado
    const M = 36, P = W - M * 2;
    q.save(); q.shadowColor = 'rgba(60,30,10,.35)'; q.shadowBlur = 26; q.shadowOffsetY = 8; q.fillStyle = '#fff'; q.fillRect(M - 8, M - 8, P + 16, P + 16); q.restore();
    q.drawImage(canvas, 0, 0, S, S, M, M, P, P);
    const gold = q.createLinearGradient(0, M, 0, M + P); gold.addColorStop(0, '#f7dd8a'); gold.addColorStop(.5, '#b8862b'); gold.addColorStop(1, '#f2cf6c'); q.strokeStyle = gold; q.lineWidth = 6; q.strokeRect(M - 3, M - 3, P + 6, P + 6);
    // franja de abajo
    const top = M + P + 18, mid = top + (H - top) / 2 - 6;
    // sello rojo goshuin con el kanji del lugar
    const sx = 150, sy = mid, sr = 92;
    q.save(); q.translate(sx, sy); q.rotate(-.12);
    q.fillStyle = '#c8102e'; q.beginPath(); for (let a = 0; a <= Math.PI * 2 + .01; a += Math.PI / 40) { const rr = sr + Math.sin(a * 7) * 2.5 + Math.cos(a * 13) * 1.5; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } q.fill();
    q.strokeStyle = '#fbf5e6'; q.lineWidth = 5; q.beginPath(); q.arc(0, 0, sr - 12, 0, Math.PI * 2); q.stroke();
    const kj = (o.kanji || '思い出').slice(0, 4); q.fillStyle = '#fbf5e6'; q.textAlign = 'center'; q.textBaseline = 'middle';
    const fsz = kj.length <= 2 ? 74 : kj.length === 3 ? 52 : 40; q.font = `400 ${fsz}px "Yuji Syuku",serif`;
    if (kj.length <= 2) q.fillText(kj, 0, 4); else { const ch = [...kj], lh = fsz * .98; ch.forEach((t, i) => q.fillText(t, 0, (i - (ch.length - 1) / 2) * lh + 2)); }
    q.restore();
    // textos
    const tx = 286; q.textAlign = 'left'; q.textBaseline = 'alphabetic';
    q.fillStyle = '#b8862b'; q.font = '800 24px "Baloo 2",sans-serif'; q.fillText((o.kind === 'postal' ? 'POSTAL DE RECUERDO' : '¡LOGRO! SELLO DEL TEMPLO').split('').join(String.fromCharCode(8202)), tx, mid - 62);
    q.fillStyle = '#2b2340'; let fs = 58; q.font = `800 ${fs}px "Baloo 2",sans-serif`; while (q.measureText(o.n).width > W - tx - 50 && fs > 30) { fs -= 2; q.font = `800 ${fs}px "Baloo 2",sans-serif`; } q.fillText(o.n, tx, mid + 4);
    q.fillStyle = '#6b5a48'; q.font = '700 28px "M PLUS Rounded 1c",sans-serif'; q.fillText(`${o.city || ''}`, tx, mid + 46);
    q.fillStyle = '#2b2340'; q.font = '700 28px "M PLUS Rounded 1c",sans-serif'; q.fillText(`${o.who ? o.who + ' · ' : ''}${fmtDate()}`, tx, mid + 88);
    // marca
    q.textAlign = 'right'; q.fillStyle = '#c8102e'; q.font = '800 26px "Baloo 2",sans-serif'; q.fillText('KOTODAMA', W - M, H - 26); const kw = q.measureText('KOTODAMA').width; q.fillStyle = '#b8862b'; q.font = '400 26px "Yuji Syuku",serif'; q.fillText('言霊', W - M - kw - 12, H - 26);
    return c;
  };
  const toBlob = (c) => new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  const fname = () => `kotodama-${o.id}-${(o.who || 'recuerdo').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '')}.jpg`;
  const finish = async () => {
    sfx('stamp'); el.classList.add('loading');
    st.card = await makeCard(); st.blob = await toBlob(st.card); el.classList.remove('loading');
    canvas.width = st.card.width; canvas.height = st.card.height; g.drawImage(st.card, 0, 0); el.classList.add('final');
    step(4, ''); setTimeout(() => sfx('fanfare'), 200);
  };
  const share = async () => {
    if (!st.blob) return; sfx('tap');
    const file = new File([st.blob], fname(), { type: 'image/jpeg' }), text = `${o.who ? o.who + ' visitó' : 'De visita en'} ${o.n} (${o.city || 'Japón'}) en Kotodama`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: o.n, text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    save(); K.toast && K.toast('Se guardó la foto: compártela desde tu galería');
  };
  const save = () => { if (!st.blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(st.blob); a.download = fname(); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
  const reset = () => { el.classList.remove('final'); canvas.width = S; canvas.height = S; st.person = null; st.card = st.blob = null; paint(null); step(1, 'Ponte en este lugar: toma una foto o sube una'); };

  $('.kr-cam').onclick = startCam;
  $('.kr-up').onclick = () => { sfx('tap'); inp.click(); };
  $('.kr-shot').onclick = shoot;
  $('.kr-flip').onclick = async () => { sfx('tap'); stopCam(); st.facing = st.facing === 'user' ? 'environment' : 'user'; await startCam(); };
  $('.kr-back').onclick = () => { sfx('tap'); stopCam(); paint(null); step(1, 'Ponte en este lugar: toma una foto o sube una'); };
  $('.kr-again').onclick = () => { sfx('tap'); reset(); };
  $('.kr-again2').onclick = () => { sfx('tap'); reset(); };
  $('.kr-ok').onclick = finish;
  $('.kr-share').onclick = share;
  $('.kr-save').onclick = () => { sfx('tap'); save(); };
};

// botón para poner en una tarjeta: devuelve HTML (o '' si el lugar no tiene foto)
R.btn = (id) => R.has(id) ? `<button class="btn wide kr-open" data-kr="${esc(id)}"><span class="kr-ic cam"></span>Foto de recuerdo</button>` : '';
R.wire = (root, o) => { const b = root && root.querySelector('.kr-open'); if (b) b.onclick = (e) => { e.stopPropagation(); R.open(o); }; };
})();
