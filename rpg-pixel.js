// Kotodama RPG en pixel art (muestra, pedido de Mario 2026-12-20: peleas 2D tipo Unicorn Overlord
// con pixel art de alta calidad estilo Sea of Stars, con nuestros personajes).
// Todo se dibuja en código: sprites con sombreado por pixel, contorno selectivo y fondos por capas.
// K.rpgPx.demo(opts) abre una pelea de muestra («Bosque de cedros»: Kaito, Zumian e Ino contra sombras).
(function () {
  const K = window.K || (window.K = {});
  // ------------------------------------------------------------------ color
  const HX = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  const SHD = [38, 22, 62], LIT = [255, 240, 196];
  // rampa de 5 tonos con cambio de matiz (sombras hacia violeta, luces hacia dorado)
  const ramp = (h, k) => { let c = typeof h === 'string' ? HX(h) : h; if (k) c = mix(c, HX(k[0]), k[1]); return [mix(c, SHD, .62), mix(c, SHD, .36), mix(c, SHD, .14), c, mix(c, LIT, .38)]; };
  const css = (c, a) => a == null ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  // ruido determinista
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sr = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ------------------------------------------------------------------ pintor de pixeles
  // Cada figura se pinta con sombreado de «almohada»: la normal de cada pixel decide su tono.
  class Px {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); this.L = [-.5, -.62, .6]; this.ox = 0; this.oy = 0; }
    set(x, y, c, a = 255) { x = Math.floor(x + this.ox); y = Math.floor(y + this.oy); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
    a(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[(y * this.w + x) * 4 + 3]; }
    tone(nx, ny, R, bias = 0, x = 0, y = 0) { const n2 = nx * nx + ny * ny; const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, n2))); const L = this.L; let l = nx * L[0] + ny * L[1] + nz * L[2] + bias; l += (BAYER[((y & 3) << 2) | (x & 3)] - .5) * .14; const i = l > .9 ? 4 : l > .55 ? 3 : l > .22 ? 2 : l > -.1 ? 1 : 0; return R[i]; }
    ell(cx, cy, rx, ry, R, o = {}) { const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1), y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny > 1) continue; if (o.clip && !o.clip(x, y)) continue; this.set(x, y, o.flat ? R : this.tone(nx * .9, ny * .9, R, o.b || 0, x, y)); } }
    // cápsula (brazos, piernas, espadas gruesas)
    cap(x0, y0, x1, y1, r, R, o = {}) { const mx0 = Math.floor(Math.min(x0, x1) - r - 1), mx1 = Math.ceil(Math.max(x0, x1) + r + 1), my0 = Math.floor(Math.min(y0, y1) - r - 1), my1 = Math.ceil(Math.max(y0, y1) + r + 1); const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1; const r1 = o.r1 == null ? r : o.r1;
      for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) { const px = x + .5, py = y + .5; const t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1); const rr = r + (r1 - r) * t; const qx = x0 + dx * t, qy = y0 + dy * t; const vx = (px - qx) / rr, vy = (py - qy) / rr; if (vx * vx + vy * vy > 1) continue; this.set(x, y, o.flat ? R : this.tone(vx * .9, vy * .9, R, o.b || 0, x, y)); } }
    // rectángulo con esquinas redondeadas
    rr(x, y, w, h, rad, R, o = {}) { const cx = x + w / 2, cy = y + h / 2; for (let j = Math.floor(y); j < y + h; j++) for (let i = Math.floor(x); i < x + w; i++) { const ix = Math.max(x + rad - (i + .5), (i + .5) - (x + w - rad), 0), iy = Math.max(y + rad - (j + .5), (j + .5) - (y + h - rad), 0); if (ix * ix + iy * iy > rad * rad) continue; if (o.clip && !o.clip(i, j)) continue; const nx = ((i + .5) - cx) / (w / 2), ny = ((j + .5) - cy) / (h / 2); this.set(i, j, o.flat ? R : this.tone(nx * .75, ny * .75, R, o.b || 0, i, j)); } }
    // polígono relleno (sombreado plano con un tono o almohada)
    poly(pts, R, o = {}) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
      for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { const px = x + .5, py = y + .5; let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins; } if (!ins) continue; this.set(x, y, o.flat ? R : this.tone((px - cx) / hw * .7, (py - cy) / hh * .7, R, o.b || 0, x, y)); } }
    line(x0, y0, x1, y1, c, w = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) this.set(x + a - (w >> 1), y + b - (w >> 1), c); } }
    // contorno selectivo: cada pixel vacío junto a uno lleno toma el color oscuro de su vecino
    outline(dark = [26, 16, 38], k = .72, glow) { const w = this.w, h = this.h, d = this.d, src = new Uint8ClampedArray(d); const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : (y * w + x) * 4;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (src[i + 3]) continue; let best = -1; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const j = at(x + dx, y + dy); if (j >= 0 && src[j + 3]) { best = j; if (dy === -1) break; } } if (best < 0) continue; const c = mix([src[best], src[best + 1], src[best + 2]], dark, k); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
      if (glow) { const s2 = new Uint8ClampedArray(d); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (s2[i + 3]) continue; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const j = at(x + dx, y + dy); if (j >= 0 && s2[j + 3] === 255) { d[i] = glow[0]; d[i + 1] = glow[1]; d[i + 2] = glow[2]; d[i + 3] = 150; break; } } } } }
    canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
  }

  // ------------------------------------------------------------------ personajes
  // Cada personaje se dibuja mirando a la derecha con una «pose»; los enemigos se voltean.
  // pose: bob (sube/baja), step (-1..1 piernas), lean (torso), arm (ángulo del brazo de golpe), face 0 normal / 1 dolor / 2 feliz, sway (fase de telas)
  const FW = 72, FH = 72, GX = 34, GY = 66; // tamaño del cuadro y pies
  const C = {};
  const EYE = [34, 22, 40], WH = [250, 246, 236];
  const eye = (p, x, y, face, h = 3, col = EYE, shine = WH) => { if (face === 1) { p.line(x - 1, y, x + 1, y + 1, col); p.line(x - 1, y + 2, x + 1, y + 1, col); return; } if (face === 2) { p.set(x - 1, y + 1, col); p.set(x, y, col); p.set(x + 1, y + 1, col); return; } for (let j = 0; j < h; j++) { p.set(x, y + j, col); p.set(x + 1, y + j, col); } p.set(x, y, shine); };

  // KAITO: niño samurái, kabuto rojo con kuwagata dorado, armadura roja lacada, katana
  C.kaito = (p, q) => { const R = { red: ramp('#c8303c'), dred: ramp('#8e1f2e'), gold: ramp('#e6b444'), skin: ramp('#f3c49c'), hair: ramp('#2b2232'), blk: ramp('#2a2a3a'), steel: ramp('#d4dceb'), boot: ramp('#a8243a'), cord: ramp('#3a3c66') };
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0;
    // pierna de atrás
    p.cap(X - 2 + l * .3, G - 13 + b, X - 3 - s * 4, G - 4, 3, R.blk); p.rr(X - 7 - s * 4, G - 5, 7, 5, 2, R.boot);
    // brazo de atrás
    p.cap(X - 3 + l, G - 24 + b, X - 7 + l, G - 15 + b, 2.6, R.dred);
    // faldón de placas (kusazuri)
    p.poly([[X - 9 + l * .6, G - 17 + b], [X + 8 + l * .6, G - 17 + b], [X + 10 + l * .4, G - 8 + b], [X - 11 + l * .4, G - 8 + b]], R.red);
    for (let i = 0; i < 4; i++) p.line(X - 10 + i * 6 + l * .5, G - 14 + b, X - 10 + i * 6 + l * .5, G - 9 + b, R.dred[1]);
    p.line(X - 10 + l * .5, G - 12 + b, X + 9 + l * .5, G - 12 + b, R.gold[3]);
    // torso (dō)
    p.rr(X - 8 + l, G - 29 + b, 16, 14, 4, R.red);
    for (let j = 0; j < 3; j++) p.line(X - 6 + l, G - 25 + j * 3 + b, X + 6 + l, G - 25 + j * 3 + b, R.dred[1]);
    p.rr(X - 7 + l, G - 18 + b, 14, 3, 1, R.gold); p.ell(X + 1 + l, G - 23 + b, 2.2, 2.2, R.gold);
    // sode (hombrera)
    p.rr(X - 11 + l, G - 29 + b, 7, 9, 2, R.red); p.line(X - 11 + l, G - 22 + b, X - 5 + l, G - 22 + b, R.gold[3]);
    // pierna de adelante
    p.cap(X + 2 + l * .3, G - 13 + b, X + 3 + s * 4, G - 4, 3, R.blk); p.rr(X + s * 4, G - 5, 8, 5, 2, R.boot);
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b;
    p.ell(hx, hy + 1, 9.5, 9, R.skin);
    // pelo que asoma
    p.poly([[hx - 9, hy - 3], [hx + 6, hy - 4], [hx + 8, hy - 1], [hx + 3, hy - 2], [hx + 1, hy + 1], [hx - 2, hy - 1], [hx - 9, hy + 4]], R.hair);
    // kabuto (casco)
    p.ell(hx - 1, hy - 4, 11, 7.5, R.red, { clip: (x, y) => y <= hy - 2 });
    p.poly([[hx - 13, hy - 3], [hx + 9, hy - 3], [hx + 11, hy - 1], [hx - 14, hy + 2]], R.dred); // visera
    p.rr(hx - 12, hy + 1, 6, 8, 2, R.red); // fukigaeshi / protección de cuello
    p.line(hx - 12, hy + 4, hx - 7, hy + 4, R.gold[3]);
    // kuwagata (cuernos dorados) y medallón
    p.cap(hx + 1, hy - 9, hx + 6, hy - 18, 1.4, R.gold, { r1: 1 }); p.cap(hx - 2, hy - 9, hx - 7, hy - 18, 1.4, R.gold, { r1: 1 });
    p.cap(hx + 6, hy - 18, hx + 4, hy - 21, 1, R.gold); p.cap(hx - 7, hy - 18, hx - 5, hy - 21, 1, R.gold);
    p.ell(hx, hy - 9, 3, 3, R.gold);
    // cara
    eye(p, hx + 4, hy - 0, q.face); if (!q.face) p.line(hx + 3, hy - 2, hx + 6, hy - 2, R.hair[1]);
    p.set(hx + 8, hy + 3, R.skin[1]); p.set(hx + 2, hy + 3, [240, 140, 140]); p.set(hx + 3, hy + 3, [240, 150, 150]);
    if (q.face === 2) p.line(hx + 5, hy + 5, hx + 7, hy + 5, [150, 60, 70]); else p.set(hx + 6, hy + 5, [150, 70, 70]);
    p.cap(hx - 2, hy + 7, hx + 4, hy + 7, 1, R.cord); // cordón del casco
    // brazo de adelante y katana
    const sx = X + 2 + l, sy = G - 25 + b, a = q.arm == null ? .9 : q.arm; const hx2 = sx + Math.cos(a) * 8, hy2 = sy + Math.sin(a) * 8;
    if (!q.sheath) { const ba = a + (q.blade == null ? -1.25 : q.blade); const ex = hx2 + Math.cos(ba) * 21, ey = hy2 + Math.sin(ba) * 21;
      p.line(hx2 - Math.cos(ba) * 4, hy2 - Math.sin(ba) * 4, hx2, hy2, R.blk[2], 2);
      p.line(hx2 + Math.cos(ba) * 2, hy2 + Math.sin(ba) * 2, ex, ey, R.steel[3], 2); p.line(hx2 + Math.cos(ba) * 3, hy2 + Math.sin(ba) * 3, ex, ey, R.steel[4], 1);
      p.line(hx2 + Math.cos(ba + 1.57) * 2, hy2 + Math.sin(ba + 1.57) * 2, hx2 - Math.cos(ba + 1.57) * 2, hy2 - Math.sin(ba + 1.57) * 2, R.gold[3]); }
    else { p.cap(X - 12 + l, G - 12 + b, X + 10 + l, G - 18 + b, 1.3, R.blk); p.set(X + 4 + l, G - 17 + b, R.gold[3]); }
    p.cap(sx, sy, hx2, hy2, 2.8, R.red); p.ell(hx2, hy2, 2.2, 2.2, R.skin); };

  // ZUMIAN: niño de sumo, barriga grande, mawashi azul con nudo blanco y chonmage
  C.zumian = (p, q) => { const R = { skin: ramp('#f6c9a8'), blue: ramp('#2f5fd0'), wht: ramp('#f2f0ea'), hair: ramp('#26202c') };
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0;
    p.cap(X - 4 + l * .3, G - 12 + b, X - 5 - s * 4, G - 3, 4, R.skin); p.ell(X - 4 - s * 4, G - 2, 4.5, 2.2, R.skin);
    p.cap(X - 4 + l, G - 24 + b, X - 11 + l, G - 18 + b, 3.4, R.skin);
    // barriga
    p.ell(X + 1 + l * .7, G - 19 + b, 12.5, 11, R.skin); p.ell(X + 4 + l * .7, G - 16 + b, 1, .8, R.skin[1], { flat: 1 }); p.set(X + 5 + l * .7, G - 16 + b, R.skin[1]);
    p.line(X - 2 + l, G - 25 + b, X + 3 + l, G - 24 + b, R.skin[2]);
    // mawashi
    p.poly([[X - 12 + l * .6, G - 15 + b], [X + 13 + l * .6, G - 15 + b], [X + 13 + l * .5, G - 10 + b], [X - 12 + l * .5, G - 9 + b]], R.blue);
    p.ell(X + 9 + l * .5, G - 12 + b, 3.2, 3, R.wht); p.poly([[X + 7 + l * .5, G - 11 + b], [X + 11 + l * .5, G - 11 + b], [X + 12 + l * .5, G - 5 + b], [X + 6 + l * .5, G - 5 + b]], R.wht);
    p.cap(X + 4 + s * 4, G - 10, X + 5 + s * 4, G - 3, 4, R.skin); p.ell(X + 6 + s * 4, G - 2, 4.5, 2.2, R.skin);
    // cabeza
    const hx = X + 3 + l, hy = G - 36 + b;
    p.ell(hx, hy, 9.5, 8.8, R.skin);
    p.ell(hx - 2, hy - 4, 9.5, 6, R.hair, { clip: (x, y) => y < hy - 2 + (x - hx) * .35 || x < hx - 6 });
    p.cap(hx - 4, hy - 11, hx + 1, hy - 13, 2.2, R.hair); p.ell(hx + 2, hy - 13, 2.4, 2.2, R.hair);
    p.ell(hx - 7, hy + 1, 2, 2.5, R.skin);
    eye(p, hx + 4, hy, q.face, 3); eye(p, hx + 8, hy, q.face, 3);
    p.set(hx + 3, hy + 3, [245, 140, 150]); p.set(hx + 4, hy + 3, [245, 140, 150]); p.set(hx + 9, hy + 3, [245, 140, 150]);
    if (q.face === 1) p.line(hx + 5, hy + 5, hx + 7, hy + 5, [130, 50, 60]); else { p.line(hx + 5, hy + 4, hx + 7, hy + 4, [130, 50, 60]); p.set(hx + 6, hy + 5, [220, 90, 100]); }
    const sx = X + 4 + l, sy = G - 25 + b, a = q.arm == null ? .7 : q.arm; const ex = sx + Math.cos(a) * 9, ey = sy + Math.sin(a) * 9;
    p.cap(sx, sy, ex, ey, 3.4, R.skin); p.ell(ex, ey, 3.2, 3, R.skin); };

  // INO: jabalí guardián con dogi blanco, cinta roja y medalla de 土
  C.ino = (p, q) => { const R = { fur: ramp('#8c5638'), dfur: ramp('#5e3826'), snout: ramp('#e7a39a'), tusk: ramp('#f6f0e2'), gi: ramp('#ece8df'), belt: ramp('#c8303c'), gold: ramp('#e6b444'), hoof: ramp('#3a2c30'), ear: ramp('#e7a39a') };
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0;
    p.cap(X - 3 + l * .3, G - 11 + b, X - 4 - s * 4, G - 4, 3.2, R.gi); p.rr(X - 8 - s * 4, G - 4, 8, 4, 2, R.hoof);
    p.cap(X - 4 + l, G - 24 + b, X - 9 + l, G - 15 + b, 3, R.gi); p.ell(X - 9 + l, G - 14 + b, 2.4, 2.2, R.hoof);
    // cuerpo con dogi
    p.rr(X - 9 + l * .8, G - 28 + b, 19, 19, 6, R.gi);
    p.poly([[X - 2 + l, G - 28 + b], [X + 6 + l, G - 28 + b], [X + 2 + l, G - 20 + b]], R.fur);
    p.line(X - 2 + l, G - 28 + b, X + 3 + l, G - 19 + b, R.gi[1]);
    p.rr(X - 9 + l * .7, G - 15 + b, 19, 3, 1, R.belt); p.ell(X + 3 + l, G - 21 + b, 3.2, 3.2, R.gold); p.line(X + 2 + l, G - 21 + b, X + 4 + l, G - 21 + b, R.gold[0]); p.line(X + 3 + l, G - 23 + b, X + 3 + l, G - 19 + b, R.gold[0]);
    p.cap(X + 3 + l * .3, G - 11 + b, X + 3 + s * 4, G - 4, 3.2, R.gi); p.rr(X - 1 + s * 4, G - 4, 8, 4, 2, R.hoof);
    // cabeza de jabalí
    const hx = X + 3 + l * 1.2, hy = G - 37 + b;
    p.poly([[hx - 8, hy - 6], [hx - 5, hy - 15], [hx - 1, hy - 7]], R.fur); p.poly([[hx - 6, hy - 7], [hx - 5, hy - 12], [hx - 3, hy - 7]], R.ear[3], { flat: 1 });
    p.ell(hx, hy, 10.5, 9.5, R.fur);
    for (let i = 0; i < 5; i++) p.poly([[hx - 9 + i * 2, hy - 7 + i * .5], [hx - 7 + i * 2, hy - 12 + i], [hx - 5 + i * 2, hy - 7]], R.dfur); // crin
    p.poly([[hx + 5, hy - 7], [hx + 7, hy - 14], [hx + 10, hy - 6]], R.fur); p.poly([[hx + 6, hy - 7], [hx + 7, hy - 11], [hx + 9, hy - 7]], R.ear[3], { flat: 1 });
    p.ell(hx + 9, hy + 3, 5.2, 4.2, R.snout); p.rr(hx + 8, hy + 2, 1.5, 2, .5, R.snout[0], { flat: 1 }); p.rr(hx + 11, hy + 2, 1.5, 2, .5, R.snout[0], { flat: 1 });
    p.cap(hx + 5, hy + 6, hx + 6, hy + 3, 1.2, R.tusk); p.cap(hx + 13, hy + 6, hx + 14, hy + 3, 1.1, R.tusk);
    eye(p, hx + 3, hy - 3, q.face); if (!q.face) p.line(hx + 2, hy - 5, hx + 5, hy - 4, R.dfur[0]);
    p.set(hx + 1, hy + 2, [235, 130, 130]); p.set(hx + 2, hy + 2, [235, 130, 130]);
    const sx = X + 4 + l, sy = G - 24 + b, a = q.arm == null ? .9 : q.arm; const ex = sx + Math.cos(a) * 8, ey = sy + Math.sin(a) * 8;
    p.cap(sx, sy, ex, ey, 3, R.gi); p.ell(ex, ey, 2.6, 2.4, R.hoof); };

  // HONGO SOMBRA: sombrero morado con lunares rosados, cuerpo oscuro y ojos que brillan
  C.hongo = (p, q) => { const R = { cap: ramp('#8a4fc8'), spot: ramp('#ff8fd8'), body: ramp('#3b3346'), gill: ramp('#5a4a6a'), glow: [255, 200, 120] };
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sq = q.squash || 0;
    p.ell(X - 4 - s * 3, G - 2, 4, 2.6, R.body); p.cap(X - 7 + l, G - 15 + b, X - 11 + l, G - 10 + b, 2, R.body);
    p.rr(X - 7 + l * .5, G - 23 + b + sq, 14, 21 - sq, 6, R.body);
    p.ell(X + 4 + s * 3, G - 2, 4, 2.6, R.body);
    // ojos que brillan y boca
    const ey = G - 16 + b; if (q.face === 1) { p.line(X + 1 + l, ey, X + 3 + l, ey + 1, R.glow); p.line(X + 5 + l, ey, X + 7 + l, ey + 1, R.glow); }
    else { p.rr(X + 1 + l, ey - 1, 3, 3, 1, R.glow, { flat: 1 }); p.rr(X + 5 + l, ey - 1, 3, 3, 1, R.glow, { flat: 1 }); p.set(X + 2 + l, ey - 1, [255, 255, 230]); p.set(X + 6 + l, ey - 1, [255, 255, 230]); }
    p.line(X + 3 + l, ey + 4, X + 5 + l, ey + 4, [20, 12, 24]); p.set(X + 4 + l, ey + 5, [200, 80, 120]);
    p.cap(X + 6 + l, G - 15 + b, X + 10 + l + Math.cos(q.arm || 1) * 3, G - 10 + b + Math.sin(q.arm || 1) * 2, 2, R.body);
    // sombrero
    const cy = G - 27 + b + sq * 1.5, cw = 15 + sq * .7;
    p.ell(X + l * 1.2, cy + 2, cw - 2, 3.5, R.gill, { flat: 0 });
    p.ell(X + l * 1.2, cy, cw, 10 - sq * .5, R.cap, { clip: (x, y) => y < cy + 2 });
    for (let i = -2; i <= 2; i++) p.line(X + l * 1.2 + i * 5, cy + 2, X + l * 1.2 + i * 4, cy + 4, R.gill[0]);
    [[-8, -3, 2.6], [-1, -7, 3], [6, -4, 2.6], [11, 0, 1.8], [-12, 0, 1.6], [2, -1, 1.6]].forEach(([dx, dy, r]) => p.ell(X + l * 1.2 + dx, cy + dy, r, r * .8, R.spot)); };

  // JAGUAR SIN NOMBRE: jaguar con lianas y flores; las sombras lo tiñen de violeta
  C.jagu = (p, q) => { const T = ['#2a1f55', .58]; const R = { fur: ramp('#d9a23a', T), belly: ramp('#f2dcae', T), spot: ramp('#4a2a20', T), vine: ramp('#3f9a4a', T), flower: ramp('#f5d24a', ['#3a2a70', .35]), glow: [255, 236, 120], nose: ramp('#e7a39a', T) };
    const X = GX - 2, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0;
    // cola
    const tw = Math.sin(q.sway || 0) * 2; p.cap(X - 14, G - 18 + b, X - 20, G - 24 + b + tw, 2, R.fur); p.cap(X - 20, G - 24 + b + tw, X - 17, G - 31 + b + tw, 1.8, R.fur, { r1: 1.4 }); p.ell(X - 17, G - 31 + b + tw, 1.6, 1.6, R.spot);
    // patas de atrás
    p.cap(X - 9, G - 15 + b, X - 11 - s * 4, G - 3, 3, R.fur, { b: -.2 }); p.cap(X + 9 + l * .5, G - 15 + b, X + 8 + l * .5 + s * 4, G - 3, 3, R.fur, { b: -.2 });
    // cuerpo
    p.ell(X + l * .3, G - 18 + b, 15, 8, R.fur); p.ell(X + 1 + l * .3, G - 13 + b, 11, 3.5, R.belly, { clip: (x, y) => y > G - 15 + b });
    [[-9, -21], [-4, -23], [1, -21], [6, -23], [-6, -17], [3, -18], [9, -19], [-11, -16]].forEach(([dx, dy], i) => { p.ell(X + dx + l * .3, G + dy + b, 1.6, 1.3, R.spot[1], { flat: 1 }); p.set(X + dx + l * .3, G + dy + b, R.fur[2]); });
    // lianas
    for (let i = 0; i < 9; i++) p.set(X - 10 + i * 2.5 + l * .3, G - 25 + b + Math.sin(i) * 1.5, R.vine[3]); p.cap(X + 6, G - 25 + b, X + 12, G - 20 + b, 1.2, R.vine);
    // patas de adelante
    p.cap(X - 6, G - 13 + b, X - 7 + s * 4, G - 3, 3, R.fur); p.cap(X + 12 + l, G - 15 + b, X + 13 + l - s * 4, G - 3, 3, R.fur); p.ell(X + 13 + l - s * 4, G - 2, 3.4, 2, R.fur);
    // cabeza
    const hx = X + 17 + l, hy = G - 25 + b;
    p.poly([[hx - 6, hy - 4], [hx - 4, hy - 10], [hx - 1, hy - 5]], R.fur); p.poly([[hx + 1, hy - 6], [hx + 4, hy - 11], [hx + 6, hy - 5]], R.fur);
    p.ell(hx, hy, 7.5, 7, R.fur); p.ell(hx + 5, hy + 3, 3.6, 3, R.belly); p.rr(hx + 6, hy + 1, 3, 2, 1, R.nose, { flat: 0 });
    [[-4, -3], [-1, -5], [-5, 1]].forEach(([dx, dy]) => p.set(hx + dx, hy + dy, R.spot[2]));
    if (q.face === 1) { p.line(hx + 1, hy - 1, hx + 3, hy, R.glow); } else { p.rr(hx + 1, hy - 2, 3, 2, 1, R.glow, { flat: 1 }); p.set(hx + 2, hy - 2, [255, 255, 255]); }
    if (q.arm != null && q.arm < 0) { p.line(hx + 3, hy + 5, hx + 8, hy + 5, [60, 20, 40]); p.set(hx + 4, hy + 6, [250, 250, 240]); p.set(hx + 7, hy + 6, [250, 250, 240]); }
    // flores
    [[-12, -25], [hx - X - 6, hy - G + 6]].forEach(([dx, dy]) => { for (let k = 0; k < 5; k++) { const a = k * 1.256; p.ell(X + dx + Math.cos(a) * 2 + l * .3, G + dy + b + Math.sin(a) * 2, 1.6, 1.6, R.flower); } p.set(X + dx + l * .3, G + dy + b, [255, 160, 60]); }); };

  // poses de cada animación (cuadros)
  const POSES = {
    idle: (i) => ({ bob: [0, 0, 1, 1][i], step: 0, sway: i * 1.57 }),
    run: (i) => { const ph = i / 6 * Math.PI * 2; return { bob: Math.abs(Math.sin(ph)) > .6 ? -1 : 0, step: Math.sin(ph), lean: 2, arm: .4 + Math.sin(ph) * .4, sway: ph }; },
    wind: () => ({ bob: 1, lean: -2, arm: -2.2, blade: -.2 }),
    strike: () => ({ bob: 0, lean: 4, arm: .2, blade: .6, step: .6 }),
    follow: () => ({ bob: 1, lean: 3, arm: 1.1, blade: .9, step: .8 }),
    hurt: () => ({ bob: 1, lean: -3, arm: 1.6, face: 1, step: -.3 }),
    cast: () => ({ bob: -1, lean: 0, arm: -1.5, blade: -.1, face: 2 }),
    win: (i) => ({ bob: [-2, -1][i], arm: -1.7, blade: -.2, face: 2, step: 0 }),
    ko: () => ({ bob: 1, face: 1, arm: 1.5 })
  };
  const ANIMS = { idle: 4, run: 6, wind: 1, strike: 1, follow: 1, hurt: 1, cast: 1, win: 2, ko: 1 };
  const SPR = {};
  const sprite = (id, opts = {}) => { if (SPR[id]) return SPR[id]; const fn = C[id]; const out = {}; const glow = opts.glow;
    for (const [an, n] of Object.entries(ANIMS)) { out[an] = []; for (let i = 0; i < n; i++) { const p = new Px(FW, FH); const q = Object.assign({ bob: 0, step: 0, lean: 0, face: 0 }, POSES[an](i)); if (id === 'hongo' && an === 'idle') q.squash = [0, 0, 1, 1][i]; if (id === 'hongo' && an === 'wind') q.squash = 2; fn(p, q); p.outline([22, 12, 34], .72, glow); const cv = p.canvas();
      // silueta blanca para el destello del golpe
      const w = document.createElement('canvas'); w.width = FW; w.height = FH; const g = w.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, FW, FH); out[an].push({ cv, white: w }); } }
    return (SPR[id] = out); };
  // retrato (cabeza) para el HUD
  const portraitOf = (id) => { const s = sprite(id).idle[0].cv; const c = document.createElement('canvas'); c.width = 26; c.height = 24; const g = c.getContext('2d'); const off = { kaito: [GX - 11, GY - 52], zumian: [GX - 9, GY - 50], ino: [GX - 9, GY - 52] }[id] || [GX - 13, GY - 40]; g.drawImage(s, off[0], off[1], 26, 24, 0, 0, 26, 24); return c; };

  // ------------------------------------------------------------------ fondo: Bosque de cedros al atardecer
  const sceneBosque = (W, H, gy) => { const PAD = 90, WW = W + PAD * 2; const L = [];
    const layer = (f, fn) => { const c = document.createElement('canvas'); c.width = WW; c.height = H; const g = c.getContext('2d'); const p = new Px(WW, H); fn(p, g); g.putImageData(new ImageData(p.d, WW, H), 0, 0); if (fn.post) fn.post(g); L.push({ c, f }); return { p, g }; };
    const hz = Math.round(gy - H * .12); // horizonte
    const sunX = Math.round(WW * .36), sunY = hz - Math.round(H * .1);
    // cielo
    const SKY = ['#1e1846', '#33205a', '#552a6c', '#7e3874', '#ad4a70', '#d8646a', '#f08a5e', '#ffb35e', '#ffd889'].map(HX);
    layer(0, (p) => { for (let y = 0; y < H; y++) { const t = clamp(y / (hz + 4), 0, 1) * (SKY.length - 1); const i0 = Math.floor(t), fr = t - i0; for (let x = 0; x < WW; x++) { const f2 = clamp((fr - .5) * 3.2 + .5, 0, 1); const c = f2 > BAYER[((y & 3) << 2) | (x & 3)] ? SKY[Math.min(SKY.length - 1, i0 + 1)] : SKY[i0]; p.set(x, y, c); } }
      // estrellas arriba
      const r = sr(7); for (let i = 0; i < 70; i++) { const x = r() * WW, y = r() * hz * .38; p.set(x, y, mix(HX('#fff6d8'), SKY[0], r() * .5)); }
      // halo del sol en anillos
      [[34, '#ffc070', .35], [26, '#ffd27a', .5], [19, '#ffe39a', .7]].forEach(([rr, c, k]) => { for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr) { const i = ((sunY + y) * WW + sunX + x) * 4; if (i < 0 || i >= p.d.length) continue; const cur = [p.d[i], p.d[i + 1], p.d[i + 2]]; const m = mix(cur, HX(c), k * (1 - Math.sqrt(x * x + y * y) / rr * .6)); p.set(sunX + x, sunY + y, m); } });
      p.ell(sunX, sunY, 11, 11, HX('#fff4cf'), { flat: 1 }); p.ell(sunX - 2, sunY - 2, 7, 7, HX('#fffbe8'), { flat: 1 });
      // nubes largas iluminadas por abajo
      const nubes = [[.1, .3, 60], [.55, .22, 80], [.82, .34, 50], [.3, .16, 46], [.68, .42, 40]]; p.L = [-.2, .8, .4];
      nubes.forEach(([fx, fy, w], k) => { const cx = fx * WW, cy = fy * hz + 6; const R = ramp(mix(HX('#a2506e'), HX('#ff9a66'), fy * 1.2)); for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * w / 6 + hash(k, i) * 8, rx = w / 5 + hash(i, k) * 6, ry = 3 + hash(k, i + 9) * 3; p.ell(cx + ox, cy - (2.5 - Math.abs(i - 2.5)) * 1.2, rx, ry, R); } }); p.L = [-.5, -.62, .6]; });
    // montañas lejanas con un Fuji
    layer(.12, (p) => { const far = HX('#8e4f80'), farL = HX('#d27a84'); const snow = HX('#ffd6c6'); const fx = WW * .74;
      for (let x = 0; x < WW; x++) { let y = hz - 18 - Math.sin(x * .021) * 7 - Math.sin(x * .057 + 1) * 4 - hash(x, 3) * 1.2; const d = Math.abs(x - fx); const fuji = hz - 52 + d * .62 + (d < 6 ? 1 - Math.cos(d) : 0); y = Math.min(y, fuji);
        for (let j = Math.floor(y); j < hz + 6; j++) { const top = j - y; let c = top < 1.5 ? farL : far; if (fuji <= y + .1 && top < 12 - d * .25 && j < hz - 34) c = top < 1.5 ? HX('#fff0e0') : mix(snow, far, (j - (hz - 52)) / 30); c = mix(c, HX('#ffb57a'), clamp((j - hz + 30) / 40, 0, .5)); p.set(x, j, c); } } });
    // cordillera media con pagoda
    layer(.25, (p) => { const c = HX('#55305e'), cL = HX('#b85a6c'); const ridge = (x) => hz - 6 - Math.sin(x * .03 + 2) * 6 - Math.sin(x * .011) * 5;
      for (let x = 0; x < WW; x++) { const y = ridge(x); for (let j = Math.floor(y); j < hz + 10; j++) p.set(x, j, j - y < 1.2 ? cL : mix(c, HX('#7a3a64'), clamp((j - y) / 20, 0, .4))); }
      // pagoda de cinco pisos
      const px = Math.round(WW * .2), base = Math.round(ridge(px)) + 2; const pc = HX('#3a2147'), lit = HX('#ffcf7a');
      p.rr(px - 1, base - 44, 2, 8, 0, pc, { flat: 1 }); for (let k = 0; k < 4; k++) p.set(px, base - 52 + k * 2, pc);
      for (let f = 0; f < 5; f++) { const y = base - 6 - f * 7, w = 13 - f * 1.6; p.rr(px - w * .55, y - 4, w * 1.1, 5, 0, pc, { flat: 1 }); p.poly([[px - w - 2, y - 4], [px + w + 2, y - 4], [px + w - 1, y - 6], [px - w + 1, y - 6]], pc, { flat: 1 }); p.set(px - w - 2, y - 5, pc); p.set(px + w + 2, y - 5, pc); if (f < 4) p.set(px + 2, y - 2, lit); } });
    // cedros lejanos (bruma)
    const cedar = (p, x, base, h, R, rim, sunLeft) => { const tw = Math.max(2, h * .07); p.rr(x - tw / 2, base - h * .45, tw, h * .45, 0, R[0], { flat: 1 }); const tiers = Math.round(h / 6);
      for (let t = 0; t < tiers; t++) { const ty = base - h * .25 - t * (h * .75 / tiers), wv = (1 - t / tiers) * h * .2 + 2; p.poly([[x - wv, ty], [x + wv, ty], [x + wv * .55, ty - h * .75 / tiers * 1.6], [x - wv * .55, ty - h * .75 / tiers * 1.6]], R); }
      p.poly([[x - 2, base - h * .98], [x + 2, base - h * .98], [x, base - h * 1.05]], R);
      if (rim) for (let y = Math.floor(base - h); y < base; y++) { for (let xx = Math.floor(x - h * .25); xx < x + h * .25; xx++) { if (!p.a(xx, y)) continue; const side = sunLeft ? -1 : 1; if (!p.a(xx + side, y) && (y + xx) % 2 === 0) p.set(xx, y, rim); } } };
    layer(.42, (p) => { const R = ramp(mix(HX('#2f5a46'), HX('#7a3a64'), .55)); const r = sr(11); for (let i = 0; i < 46; i++) { const x = r() * WW, h = 26 + r() * 22; cedar(p, x, hz + 8 + r() * 4, h, R, mix(HX('#ff9a66'), R[3], .3), x > sunX); } });
    // cedros cercanos (detrás de la pelea) con luz de borde
    layer(.62, (p) => { const R = ramp('#2c5a40'), Rk = ramp('#5a3a2e'); const r = sr(23); for (let i = 0; i < 26; i++) { const x = r() * WW, h = 46 + r() * 30; if (Math.abs(x - WW / 2) < 60 && r() < .7) continue; cedar(p, x, hz + 18 + r() * 6, h, R, HX('#ffb06a'), x > sunX); }
      // torii rojo a la izquierda y faroles de piedra
      const tx = Math.round(WW * .5 - W * .42), tb = hz + 22, TR = ramp('#d8402e'), TK = ramp('#2a2230');
      p.rr(tx - 12, tb - 34, 3, 34, 1, TR); p.rr(tx + 9, tb - 34, 3, 34, 1, TR); p.rr(tx - 16, tb - 30, 32, 3, 1, TR); p.poly([[tx - 20, tb - 37], [tx + 20, tb - 37], [tx + 17, tb - 34], [tx - 17, tb - 34]], TK); p.rr(tx - 1, tb - 34, 2, 4, 0, TR);
      const ST = ramp('#9a948a'); [WW * .5 + W * .38, WW * .5 + W * .3].forEach((lx, k) => { const lb = hz + 20 + k * 2; p.rr(lx - 2, lb - 8, 4, 8, 1, ST); p.rr(lx - 4, lb - 13, 8, 5, 1, ST); p.rr(lx - 2, lb - 12, 4, 3, 0, HX('#ffd27a'), { flat: 1 }); p.poly([[lx - 6, lb - 13], [lx + 6, lb - 13], [lx, lb - 18]], ST); }); });
    // suelo: hierba, camino de tierra, higanbana y sombras largas
    layer(1, (p) => { const g0 = hz + 8; const G1 = HX('#6e7d3a'), G2 = HX('#4c6230'), G3 = HX('#33482a'), SUN = HX('#e0a24a'), D1 = HX('#b08658'), D2 = HX('#8a6644');
      for (let y = g0; y < H; y++) for (let x = 0; x < WW; x++) { const t = (y - g0) / (H - g0); let c = t < .5 ? mix(G1, G2, t * 2) : mix(G2, G3, (t - .5) * 2); const sun = clamp(1 - Math.abs(x - sunX) / (WW * .6), 0, 1) * clamp(1 - t * 2.2, 0, 1); if (sun * .7 > BAYER[((y & 3) << 2) | (x & 3)]) c = mix(c, SUN, .35);
        // camino
        const cxp = WW / 2, pw = 40 + t * W * .55; const d = Math.abs(x - cxp) / pw; const dn = hash(x >> 1, y >> 1) * .25; if (y > gy - 24 && d + dn < 1) { c = mix(D1, D2, clamp(t + hash(x, y) * .3, 0, 1)); if (hash(x, y) > .992) c = HX('#cfb08a'); else if (hash(x + 7, y) > .9) c = mix(c, D2, .5); }
        if (hash(x * 3, y * 7) > .985) c = mix(c, HX('#a8c060'), .6); p.set(x, y, c); }
      // matas de hierba
      const r2 = sr(31); const T1 = HX('#8fae4c'), T2 = HX('#c7c060');
      for (let i = 0; i < 260; i++) { const x = r2() * WW, y = g0 + 2 + r2() * (H - g0 - 2); if (Math.abs(x - WW / 2) < (40 + (y - g0) * 1.2) && y > gy - 24) continue; const h = 2 + (y - g0) / 18; p.line(x, y, x - 1, y - h, T1); p.line(x + 1, y, x + 2, y - h * 1.2, T1); p.set(x + 2, y - h * 1.2, T2); }
      // flores higanbana (lirio rojo de otoño)
      const r3 = sr(41); const RED = ramp('#e2353a');
      for (let i = 0; i < 26; i++) { const side = r3() < .5 ? -1 : 1; const x = WW / 2 + side * (W * .3 + r3() * W * .25), y = g0 + 6 + r3() * (H - g0 - 10); p.line(x, y, x, y - 5, HX('#3a6a2a')); for (let k = 0; k < 6; k++) { const a = k * 1.05 - 1.57; p.line(x, y - 6, x + Math.cos(a) * 3, y - 6 + Math.sin(a) * 2 - 1, RED[k % 2 ? 3 : 4]); } p.set(x, y - 6, RED[1]); } });
    // primer plano: troncos oscuros y hierba alta en los bordes
    const fg = layer(1.35, (p) => { const D = ramp('#1c1424'); const T = HX('#241a2c'); const r = sr(77);
      for (let i = 0; i < 160; i++) { const x = r() * WW, h = 6 + r() * 14; const y = H; if (Math.abs(x - WW / 2) < W * .32 && r() < .8) continue; p.line(x, y, x + (r() - .5) * 6, y - h, T, 2); } });
    return { L, PAD, WW, sunX, sunY, hz };
  };

  // ------------------------------------------------------------------ números en pixel (3x5)
  const DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', '!': '010010010000010' };
  const drawNum = (g, txt, x, y, col, sc = 2) => { const w = txt.length * 4 * sc; let cx = Math.round(x - w / 2); for (const ch of txt) { const m = DIG[ch]; if (m) { // contorno
        for (let pass = 0; pass < 2; pass++) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (m[j * 3 + i] === '1') { if (!pass) { g.fillStyle = '#1a0f22'; g.fillRect(cx + i * sc - 1, Math.round(y) + j * sc - 1, sc + 2, sc + 2); } else { g.fillStyle = j < 2 ? '#fff' : col; g.fillRect(cx + i * sc, Math.round(y) + j * sc, sc, sc); } } }
      cx += 4 * sc; } };

  // ------------------------------------------------------------------ sonidos (sintetizados, suaves)
  let AC = null; const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } return AC; };
  const tone = (f, d, type = 'square', v = .06, slide = 0) => { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), a.currentTime + d); g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d); };
  const noise = (d, v = .08, hp = 800) => { const a = ac(); if (!a) return; const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); n.buffer = b; const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = a.createGain(); g.gain.value = v; n.connect(f); f.connect(g); g.connect(a.destination); n.start(); };
  const SX = { slash: () => { noise(.12, .09, 2500); tone(900, .08, 'triangle', .04, .5); }, hit: (big) => { noise(.15, big ? .16 : .1, 300); tone(big ? 110 : 160, .14, 'square', .07, .4); }, step: () => noise(.03, .025, 1500), sel: () => { tone(660, .05, 'square', .035); setTimeout(() => tone(990, .06, 'square', .03), 45); }, ok: () => { tone(784, .07, 'square', .04); setTimeout(() => tone(1175, .1, 'square', .04), 70); }, ko: () => tone(300, .5, 'sawtooth', .05, .2), win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .18, 'square', .045), i * 110)), guard: () => { tone(1400, .12, 'triangle', .05, .7); }, spore: () => noise(.3, .05, 1200) };

  // ------------------------------------------------------------------ la pelea
  const DEF = { kaito: { n: 'Kaito', hp: 105, atk: 21, def: 11, spd: 13, sk: [['Tajo', 1, 'slash'], ['Corte Iai', 1.35, 'iai']] }, zumian: { n: 'Zumian', hp: 150, atk: 17, def: 16, spd: 8, sk: [['Empujón de Sumo', 1.1, 'push'], ['Shiko', 0, 'shiko']] }, ino: { n: 'Ino', hp: 125, atk: 23, def: 12, spd: 10, sk: [['Embestida', 1.1, 'charge'], ['Choto-mōshin', 1, 'lane']] },
    hongo: { n: 'Hongo sombra', hp: 66, atk: 13, def: 8, spd: 10, sk: [['Esporas', .55, 'spore'], ['Mordisco', 1, 'claw']] }, jagu: { n: 'Jaguar sin nombre', hp: 80, atk: 19, def: 9, spd: 15, sk: [['Zarpazo', 1.1, 'leap']] } };

  const demo = (opts = {}) => new Promise((resolveBattle) => {
    const auto = !!opts.auto; const root = document.createElement('div'); root.className = 'px-root'; document.body.appendChild(root);
    const cv = document.createElement('canvas'); cv.className = 'px-cv'; root.appendChild(cv); const g = cv.getContext('2d');
    let W, H, SC, gy, portrait, BG;
    const fit = () => { const sw = innerWidth, sh = innerHeight; portrait = sh > sw * 1.1; SC = Math.max(2, Math.round(Math.min(sw, sh) / (portrait ? 200 : 270))); W = Math.ceil(sw / SC); H = Math.ceil(sh / SC); cv.width = W; cv.height = H; cv.style.width = W * SC + 'px'; cv.style.height = H * SC + 'px'; gy = Math.round(portrait ? H * .64 : H * .69); BG = sceneBosque(W, H, gy); g.imageSmoothingEnabled = false; place(); };
    const U = []; const mk = (id, side, row, col, lv) => { const d = DEF[id]; const k = 1 + (lv - 1) * .1; const u = { id, side, row, col, n: d.n, max: Math.round(d.hp * k), atk: d.atk * k, def: d.def * k, spd: d.spd + Math.random(), sk: d.sk, lv, anim: 'idle', t: Math.random() * 4, flash: 0, x: 0, y: 0, dx: 0, dy: 0, kage: side === 1 }; u.hp = u.max; u.spr = sprite(id, { glow: side ? [170, 90, 255] : null }); U.push(u); return u; };
    mk('kaito', 0, 0, 1, 4); mk('zumian', 0, 0, 0, 4); mk('ino', 0, 0, 2, 4);
    mk('hongo', 1, 0, 0, 3); mk('jagu', 1, 0, 2, 3); mk('hongo', 1, 1, 1, 3);
    const place = () => { const cx = W / 2, sp = portrait ? 1 : 1.25; U.forEach(u => { const dir = u.side ? 1 : -1; u.hx = Math.round(cx + dir * ((portrait ? 28 : 44) + u.row * (portrait ? 26 : 42) - (u.col - 1) * (portrait ? 14 : 22))); u.hy = Math.round(gy + (u.col - 1) * (portrait ? 17 : 16)); if (!u.busy) { u.x = u.hx; u.y = u.hy; } }); };
    fit(); addEventListener('resize', fit);
    // ---------------- HUD (DOM, estilo panel de consola)
    const hud = document.createElement('div'); hud.className = 'px-hud'; root.appendChild(hud);
    hud.innerHTML = `<div class="px-title"><small>Capítulo 2</small><b>Bosque de cedros</b></div><div class="px-party">${U.filter(u => !u.side).map((u, i) => `<div class="px-pc" data-i="${U.indexOf(u)}"><canvas></canvas><div><b>${u.n}</b><small>Nv ${u.lv}</small><span class="px-hpb"><i></i></span><em>${u.hp}</em></div></div>`).join('')}</div><div class="px-cmd"></div><div class="px-call"></div><div class="px-ban"></div>`;
    hud.querySelectorAll('.px-pc').forEach(e => { const u = U[+e.dataset.i]; const pc = portraitOf(u.id), c = e.querySelector('canvas'); c.width = pc.width; c.height = pc.height; c.getContext('2d').drawImage(pc, 0, 0); });
    const upd = () => hud.querySelectorAll('.px-pc').forEach(e => { const u = U[+e.dataset.i]; e.querySelector('i').style.width = (u.hp / u.max * 100) + '%'; e.querySelector('em').textContent = u.hp; e.classList.toggle('ko', u.hp <= 0); e.classList.toggle('low', u.hp > 0 && u.hp < u.max * .3); });
    upd();
    const call = (t, cls = '') => { const e = hud.querySelector('.px-call'); e.className = 'px-call ' + cls; e.textContent = t; void e.offsetWidth; e.classList.add('on'); };
    const banner = (t, sub) => new Promise(r => { const e = hud.querySelector('.px-ban'); e.innerHTML = `<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); setTimeout(r, 1500); });
    // ---------------- efectos
    const FX = [], NUM = [], PT = []; let shake = 0, hold = 0, camX = 0, camGoal = 0, ring = null;
    const sparks = (x, y, col, n = 12, sp = 2) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.4, 1) * sp; PT.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: rnd(.25, .5), c: i % 3 ? col : '#ffffff', s: i % 4 ? 1 : 2, gr: .12 }); } };
    const dust = (x, y, dir) => { for (let i = 0; i < 4; i++) PT.push({ x: x + rnd(-2, 2), y: y - 1, vx: -dir * rnd(.2, .7), vy: -rnd(.1, .4), life: rnd(.3, .5), c: '#d8c0a0', s: 2, gr: 0, fade: 1 }); };
    const slashFx = (x, y, dir, col, big) => FX.push({ k: 'slash', x, y, dir, col, t: 0, d: .22, r: big ? 17 : 13 });
    const ringFx = (x, y, col, r = 16) => FX.push({ k: 'ring', x, y, col, t: 0, d: .35, r });
    const num = (x, y, v, col = '#ffd27a', crit) => NUM.push({ x, y, v: String(v), col, t: 0, crit });
    // ---------------- dibujo
    let last = performance.now(), T = 0;
    const draw = (now) => { let dt = Math.min(.05, (now - last) / 1000); last = now; if (hold > 0) { hold -= dt; dt *= .08; } T += dt;
      camX += (camGoal - camX) * Math.min(1, dt * 5); const sx = shake > 0 ? Math.round(rnd(-1, 1) * shake * 3) : 0, sy = shake > 0 ? Math.round(rnd(-1, 1) * shake * 2) : 0; shake = Math.max(0, shake - dt * 2.5);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      const LAY = BG.L; for (let i = 0; i < LAY.length - 1; i++) { const l = LAY[i]; g.drawImage(l.c, Math.round(-BG.PAD - camX * l.f + sx * l.f), Math.round(sy * l.f)); }
      // rayos de sol
      g.save(); g.globalCompositeOperation = 'lighter'; const sxp = BG.sunX - BG.PAD - camX * .1; for (let i = 0; i < 5; i++) { const a = -.2 + i * .28 + Math.sin(T * .3 + i) * .04; const al = .035 + Math.sin(T * .7 + i * 2) * .015; g.fillStyle = `rgba(255,190,120,${al})`; g.beginPath(); g.moveTo(sxp, BG.sunY); g.lineTo(sxp + Math.cos(a) * H * 2, BG.sunY + Math.sin(a + .9) * H * 2); g.lineTo(sxp + Math.cos(a + .07) * H * 2, BG.sunY + Math.sin(a + .97) * H * 2); g.fill(); } g.restore();
      // sombras y personajes ordenados por profundidad
      g.save(); g.translate(Math.round(-camX + sx), sy);
      const list = U.filter(u => u.hp > 0 || u.koT < 1.2).sort((a, b) => a.y - b.y);
      for (const u of list) { const shw = u.id === 'jagu' ? 15 : u.id === 'zumian' ? 12 : 9; g.fillStyle = 'rgba(30,14,40,.35)'; for (let j = -2; j <= 2; j++) { const w = Math.round(shw * Math.sqrt(1 - (j / 2.6) ** 2)); g.fillRect(Math.round(u.x - w + (u.side ? -3 : 3)), Math.round(u.y + j), w * 2, 1); } }
      for (const u of list) { u.t += dt; const fr = u.spr[u.anim]; const n = fr.length; const sp = u.anim === 'run' ? 12 : u.anim === 'win' ? 4 : 4; const f = fr[Math.floor(u.t * sp) % n]; const x = Math.round(u.x + u.dx), y = Math.round(u.y + u.dy);
        g.save(); if (u.hp <= 0) { const k = clamp(u.koT || 0, 0, 1.2); g.globalAlpha = clamp(1.2 - k, 0, 1); }
        if (u.side) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); }
        // estela del Corte Iai
        if (u.trail) u.trail.forEach((tp, i) => { g.globalAlpha = .18 * (i + 1) / u.trail.length; g.drawImage(f.cv, Math.round(tp - GX), y - GY); });
        g.globalAlpha = u.hp <= 0 ? clamp(1.2 - (u.koT || 0), 0, 1) : 1;
        g.drawImage(u.flash > 0 && Math.floor(u.flash * 30) % 2 === 0 ? f.white : f.cv, x - GX, y - GY);
        if (u.sel) { g.globalAlpha = .6 + Math.sin(T * 8) * .3; g.drawImage(f.white, x - GX, y - GY - 0); g.globalAlpha = 1; g.drawImage(f.cv, x - GX, y - GY); }
        g.restore(); u.flash = Math.max(0, u.flash - dt); if (u.hp <= 0) u.koT = (u.koT || 0) + dt;
        // aura de sombra (pixeles violetas que suben)
        if (u.kage && u.hp > 0 && Math.random() < .35) PT.push({ x: u.x + rnd(-10, 10), y: u.y - rnd(2, 24), vx: 0, vy: -rnd(.2, .5), life: rnd(.4, .8), c: Math.random() < .5 ? '#a070ff' : '#5a2a9a', s: 1, gr: 0, fade: 1 });
        // flecha sobre quien actúa
        if (u.sel) { const ay = y - (u.id === 'jagu' ? 36 : 54) + Math.round(Math.sin(T * 6) * 2); g.fillStyle = '#1a0f22'; g.fillRect(x - 4, ay - 1, 9, 5); g.fillStyle = '#ffd27a'; g.fillRect(x - 3, ay, 7, 1); g.fillRect(x - 2, ay + 1, 5, 1); g.fillRect(x - 1, ay + 2, 3, 1); g.fillRect(x, ay + 3, 1, 1); } }
      // efectos
      for (const e of FX) { e.t += dt; const k = e.t / e.d; if (e.k === 'slash') { const a0 = -1.9, a1 = 1.1; const n = 26; for (let i = 0; i < n; i++) { const t = i / n; if (t > k * 1.6) break; const a = a0 + (a1 - a0) * t; const w = Math.sin(t * Math.PI) * (1 - Math.max(0, k - .5) * 2) * 3.5; const px = e.x + Math.cos(a) * e.r * e.dir, py = e.y + Math.sin(a) * e.r; g.fillStyle = e.col; g.fillRect(Math.round(px - w / 2), Math.round(py - w / 2), Math.ceil(w) + 1, Math.ceil(w) + 1); g.fillStyle = '#fff'; g.fillRect(Math.round(px), Math.round(py), Math.max(1, Math.ceil(w / 2)), Math.max(1, Math.ceil(w / 2))); } }
        else if (e.k === 'ring') { const r = e.r * (.3 + k * .9); g.fillStyle = e.col; g.globalAlpha = 1 - k; for (let a = 0; a < 6.28; a += 1 / r) { g.fillRect(Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * .45), 2, 1); } g.globalAlpha = 1; }
        else if (e.k === 'spore') { const x = e.x0 + (e.x1 - e.x0) * k, y = e.y0 + (e.y1 - e.y0) * k - Math.sin(k * Math.PI) * 14; for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#d8a8ff' : '#9a5ae0'; g.fillRect(Math.round(x + Math.sin(T * 9 + i * 2) * 4), Math.round(y + Math.cos(T * 7 + i) * 3), 2, 2); } } }
      for (let i = FX.length - 1; i >= 0; i--) if (FX[i].t >= FX[i].d) FX.splice(i, 1);
      for (const p of PT) { p.life -= dt; p.x += p.vx; p.y += p.vy; p.vy += p.gr || 0; g.globalAlpha = p.fade ? clamp(p.life * 2, 0, 1) : 1; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } g.globalAlpha = 1;
      for (let i = PT.length - 1; i >= 0; i--) if (PT[i].life <= 0) PT.splice(i, 1);
      // aro de «golpe a tiempo»
      if (ring) { const k = clamp((now - ring.t0) / ring.ms, 0, 1.15); const r = Math.max(5, 30 * (1 - k) + 6); const col = ring.kind === 'def' ? '#7fd8ff' : '#ffd27a'; g.fillStyle = '#1a0f22'; for (let a = 0; a < 6.28; a += .7 / r) { g.fillRect(Math.round(ring.x + Math.cos(a) * r) - 1, Math.round(ring.y + Math.sin(a) * r) - 1, 3, 3); } g.fillStyle = col; for (let a = 0; a < 6.28; a += .7 / r) g.fillRect(Math.round(ring.x + Math.cos(a) * r), Math.round(ring.y + Math.sin(a) * r), 1, 1); g.fillStyle = 'rgba(255,255,255,.85)'; for (let a = 0; a < 6.28; a += .3) g.fillRect(Math.round(ring.x + Math.cos(a) * 6), Math.round(ring.y + Math.sin(a) * 6), 1, 1); }
      for (const n of NUM) { n.t += dt; const b = n.t < .25 ? -Math.sin(n.t / .25 * Math.PI) * 6 : 0; if (n.t < 1.1) drawNum(g, n.v, n.x, n.y - 30 + b - Math.max(0, n.t - .6) * 8, n.col, n.crit ? 3 : 2); }
      for (let i = NUM.length - 1; i >= 0; i--) if (NUM[i].t > 1.1) NUM.splice(i, 1);
      g.restore();
      // primer plano, luciérnagas y luz cálida
      const fgL = LAY[LAY.length - 1]; g.drawImage(fgL.c, Math.round(-BG.PAD - camX * fgL.f + sx), sy);
      for (let i = 0; i < 18; i++) { const fx = (hash(i, 1) * W + Math.sin(T * .5 + i) * 14 + T * 3 * (i % 3 - 1) + W * 4) % W, fy = BG.hz + 4 + hash(i, 2) * (H - BG.hz) * .7 + Math.sin(T * .8 + i * 3) * 6; const on = (Math.sin(T * 2 + i * 1.7) + 1) / 2; if (on < .3) continue; g.fillStyle = `rgba(255,220,120,${on * .35})`; g.fillRect(Math.round(fx) - 1, Math.round(fy), 3, 1); g.fillRect(Math.round(fx), Math.round(fy) - 1, 1, 3); g.fillStyle = `rgba(255,250,200,${on})`; g.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
      for (let i = 0; i < 10; i++) { const lx = (hash(i, 9) * W * 1.3 + T * (8 + i)) % (W + 20) - 10, ly = (hash(i, 8) * H + T * (10 + i * 2)) % H; g.fillStyle = i % 2 ? '#c8783a' : '#e0a050'; g.fillRect(Math.round(lx), Math.round(ly), 2, 1); }
      const vg = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, Math.max(W, H) * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,6,30,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      if (!closed) requestAnimationFrame(draw); };
    let closed = false; requestAnimationFrame(draw);
    // ---------------- entrada del jugador
    let tapAt = 0; const tap = (e) => { if (e.target.closest && e.target.closest('button')) return; tapAt = performance.now(); ac(); };
    root.addEventListener('pointerdown', tap); const key = (e) => { if (e.key === ' ' || e.key === 'Enter') tapAt = performance.now(); }; addEventListener('keydown', key);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const tween = (d, fn) => new Promise(r => { const t0 = performance.now(); const st = () => { const k = Math.min(1, (performance.now() - t0) / (d * 1000)); fn(k); if (k < 1) requestAnimationFrame(st); else r(); }; st(); });
    const runTo = async (u, x, y, spd = 150) => { u.anim = 'run'; u.busy = 1; const x0 = u.x, y0 = u.y, d = Math.hypot(x - x0, y - y0); let lastStep = 0; await tween(Math.max(.15, d / spd), (k) => { u.x = x0 + (x - x0) * k; u.y = y0 + (y - y0) * k; if (k - lastStep > .18) { lastStep = k; dust(u.x, u.y, u.side ? -1 : 1); SX.step(); } }); u.anim = 'idle'; };
    // aro: tocar cuando se cierra
    const timing = async (t, kind) => { const ms = 560; ring = { x: t.x, y: t.y - 16, t0: performance.now(), ms, kind }; call(kind === 'def' ? '¡Cúbrete!' : '¡Ahora!', kind);
      if (auto && Math.random() < .75) setTimeout(() => { tapAt = performance.now(); }, ms * .92);
      const t0 = performance.now(); await sleep(ms + 90); ring = null; const ok = tapAt > t0 + ms * .6 && tapAt < t0 + ms + 90; if (ok) { SX.ok(); call(kind === 'def' ? '¡Bloqueo!' : '¡A tiempo!', 'ok ' + kind); } return ok; };
    const alive = (s) => U.filter(u => u.side === s && u.hp > 0);
    const front = (s) => { const a = alive(s), f = a.filter(u => u.row === 0); return f.length ? f : a; };
    const hit = async (a, t, p, opt = {}) => { if (t.hp <= 0) return; let m = p * (opt.tm ? 1.35 : 1) * (opt.bl ? .5 : 1) * (t.guard ? .6 : 1); const crit = opt.tm || Math.random() < .06; const d = Math.max(1, Math.round(a.atk * m * 42 / (42 + t.def) * rnd(.9, 1.1)));
      t.hp = Math.max(0, t.hp - d); t.flash = .22; t.anim = 'hurt'; shake = crit ? .9 : .5; if (crit) hold = .07; SX.hit(crit); sparks(t.x, t.y - 16, a.side ? '#c080ff' : '#ffd27a', crit ? 20 : 12, crit ? 2.6 : 2);
      num(t.x, t.y - 14, d, t.side ? '#ffd27a' : '#ff7a8a', crit); const dir = t.side ? 1 : -1; tween(.3, (k) => { t.dx = dir * Math.sin(k * Math.PI) * 5; }).then(() => { t.dx = 0; if (t.hp > 0) t.anim = 'idle'; }); upd();
      if (t.hp <= 0) { setTimeout(() => { t.anim = 'ko'; SX.ko(); sparks(t.x, t.y - 10, t.side ? '#a070ff' : '#ffffff', 24, 1.6); }, 200); } };
    const act = async (a) => { const foe = 1 - a.side; const sk = a.sk[a.pick != null ? a.pick : Math.floor(Math.random() * a.sk.length)]; a.pick = null; const [nm, p, kind] = sk; if (!alive(foe).length) return;
      call(nm, 'name'); await sleep(350);
      if (kind === 'shiko') { a.anim = 'cast'; a.dy = -6; await sleep(180); a.dy = 0; a.anim = 'idle'; shake = .7; SX.hit(true); ringFx(a.x, a.y, '#8fc0ff', 24); dust(a.x - 6, a.y, 1); dust(a.x + 6, a.y, -1); a.guard = 2; call('¡Atácame a mí!', 'name'); await sleep(700); return; }
      if (kind === 'spore') { const tg = alive(foe).filter(u => u.row === (front(foe)[0] || {}).row); a.anim = 'wind'; SX.spore(); await sleep(250); a.anim = 'strike';
        const t0 = tg[0]; FX.push({ k: 'spore', x0: a.x - 10, y0: a.y - 26, x1: t0.x, y1: t0.y - 16, t: 0, d: .55 }); const bl = !auto || Math.random() < .5 ? await timing(t0, 'def') : (await sleep(560), false); for (const t of tg) { await hit(a, t, p, { bl: t === t0 && bl }); await sleep(80); } a.anim = 'idle'; await sleep(400); return; }
      let tg = [front(foe).sort((x, y) => x.hp - y.hp + rnd(-20, 20))[0]]; if (kind === 'lane') tg = alive(foe).filter(u => u.col === tg[0].col);
      if (!a.side) { const taunt = null; } else { const tz = alive(foe).find(u => u.guard > 0); if (tz) tg = [tz]; }
      const t0 = tg[0]; const dir = a.side ? -1 : 1; camGoal = (t0.x - W / 2) * .35;
      // correr hasta el objetivo (salto del jaguar, embestida de Ino)
      a.sel = 0; const gx = t0.x - dir * (t0.id === 'jagu' ? 26 : 20), gyy = t0.y;
      if (kind === 'leap') { a.anim = 'wind'; await sleep(200); a.anim = 'strike'; const x0 = a.x, y0 = a.y; a.busy = 1; await tween(.35, (k) => { a.x = x0 + (gx - x0) * k; a.y = y0 + (gyy - y0) * k - Math.sin(k * Math.PI) * 22; }); dust(a.x, a.y, -dir); }
      else if (kind === 'iai') { a.anim = 'wind'; await sleep(220); const x0 = a.x; a.trail = []; a.busy = 1; await tween(.16, (k) => { a.x = x0 + (gx - x0) * k; a.y = a.y + (gyy - a.y) * k; a.trail.push(a.x); if (a.trail.length > 5) a.trail.shift(); }); a.anim = 'strike'; }
      else await runTo(a, gx, gyy, kind === 'charge' || kind === 'lane' ? 220 : 160);
      const hits = kind === 'claw' ? 2 : 1;
      for (let h = 0; h < hits; h++) {
        if (kind !== 'iai' && kind !== 'leap') { a.anim = 'wind'; await sleep(160); }
        let tm = false, bl = false; if (!a.side) tm = await timing(t0, 'atk'); else bl = await timing(t0, 'def');
        a.anim = 'strike'; SX.slash(); if (kind === 'charge' || kind === 'lane' || kind === 'push') { a.dx = dir * 6; ringFx(t0.x, t0.y - 12, kind === 'push' ? '#8fc0ff' : '#ffb070', 18); } else slashFx(t0.x - dir * 2, t0.y - 18, dir, a.side ? '#b080ff' : kind === 'iai' ? '#ffffff' : '#ffe9a0', tm);
        for (const t of tg) { await hit(a, t, p * (h ? .7 : 1), { tm, bl: t === t0 && bl }); if (tg.length > 1) await sleep(90); }
        await sleep(120); a.anim = 'follow'; a.dx = 0; await sleep(260); }
      a.trail = null;
      if (a.hp > 0) { await runTo(a, a.hx, a.hy, 170); } a.busy = 0; camGoal = 0; await sleep(200); };
    // menú de habilidades del héroe
    const menu = (a) => new Promise(res => { if (auto) { setTimeout(() => res(Math.random() < .5 ? 0 : 1), 700); return; } const box = hud.querySelector('.px-cmd'); box.innerHTML = `<div class="px-who">${a.n}</div>${a.sk.map((s, i) => `<button data-i="${i}"><b>${s[0]}</b><small>${s[2] === 'shiko' ? 'Apoyo' : s[2] === 'lane' ? 'Una columna' : s[2] === 'iai' ? 'Crítico fácil' : 'Cuerpo a cuerpo'}</small></button>`).join('')}`; box.classList.add('on'); SX.sel();
      box.querySelectorAll('button').forEach(b => b.onclick = () => { SX.sel(); box.classList.remove('on'); res(+b.dataset.i); }); });
    // ---------------- bucle
    (async () => { await sleep(600); call('¡A pelear!', 'big'); await sleep(1300);
      let round = 0; while (alive(0).length && alive(1).length && round < 30) { round++; const order = U.filter(u => u.hp > 0).sort((a, b) => b.spd - a.spd);
        for (const a of order) { if (a.hp <= 0 || !alive(0).length || !alive(1).length) continue; if (a.guard) a.guard--; a.sel = 1; if (!a.side) { a.pick = await menu(a); } else await sleep(350); await act(a); a.sel = 0; if (closed) return; } }
      const win = alive(0).length > 0; if (win) { U.filter(u => !u.side && u.hp > 0).forEach(u => { u.anim = 'win'; }); SX.win(); await banner('¡Victoria!', '+120 de experiencia'); } else await banner('Retirada', '');
      resolveBattle({ win }); })();
    K.rpgPx._close = () => { closed = true; root.remove(); removeEventListener('resize', fit); removeEventListener('keydown', key); };
  });

  K.rpgPx = { demo, sprite, Px, ramp, _C: C, sceneBosque };
})();
