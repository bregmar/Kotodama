// Kotodama RPG en pixel art (muestra, pedido de Mario 2026-12-20: peleas 2D tipo Unicorn Overlord
// con pixel art de alta calidad estilo Sea of Stars, con nuestros personajes).
// Todo se dibuja en código: sprites con sombreado por pixel, contorno selectivo y fondos por capas.
// K.rpgPx.demo(opts) abre una pelea de muestra («Bosque de cedros»: Kaito, Zumian e Ino contra sombras).
(function () {
  const K = window.K || (window.K = {});
  // Un solo reloj para el campo, las escenas y los menús de aventura. El
  // navegador, la interfaz de pausa y los otros juegos conservan su reloj.
  K.rpgPausa = (() => {
    let inicio = null, excluido = 0, id = 0;
    const alarmas = new Map(), cuadros = new Map(), alVolver = new Set();
    const ahora = () => (inicio ?? performance.now()) - excluido;
    const armar = (n, t) => {
      t.ref = window.setTimeout(() => {
        if (inicio != null || !alarmas.delete(n)) return;
        t.fn(...t.args);
      }, Math.max(0, t.fin - ahora()));
    };
    const pintar = (n, t) => {
      t.ref = window.requestAnimationFrame(ms => {
        if (inicio != null || !cuadros.delete(n)) return;
        t.fn(ms - excluido);
      });
    };
    const detener = () => {
      if (inicio != null) return;
      inicio = performance.now();
      alarmas.forEach(t => window.clearTimeout(t.ref));
      cuadros.forEach(t => window.cancelAnimationFrame(t.ref));
    };
    const seguir = () => {
      if (inicio == null) return;
      excluido += performance.now() - inicio;
      inicio = null;
      alarmas.forEach((t, n) => armar(n, t));
      cuadros.forEach((t, n) => pintar(n, t));
      for (const fn of alVolver) fn();
    };
    return {
      detener, seguir, get audio() { return AC; }, get pausada() { return inicio != null; },
      alVolver(fn) { alVolver.add(fn); return () => alVolver.delete(fn); },
      esperar() {
        if (inicio == null) return Promise.resolve();
        return new Promise(resolve => {
          const listo = () => { alVolver.delete(listo); resolve(); };
          alVolver.add(listo);
        });
      },
      performance: { now: ahora },
      requestAnimationFrame(fn) {
        const n = ++id, t = { fn };
        cuadros.set(n, t);
        if (inicio == null) pintar(n, t);
        return n;
      },
      cancelAnimationFrame(n) {
        window.cancelAnimationFrame(cuadros.get(n)?.ref);
        cuadros.delete(n);
      },
      setTimeout(fn, ms = 0, ...args) {
        const n = ++id, t = { fn, args, fin: ahora() + ms };
        alarmas.set(n, t);
        if (inicio == null) armar(n, t);
        return n;
      },
      clearTimeout(n) {
        window.clearTimeout(alarmas.get(n)?.ref);
        alarmas.delete(n);
      }
    };
  })();
  // ------------------------------------------------------------------ color
  const HX = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  const SHD = [38, 22, 62], LIT = [255, 240, 196];
  // rampa de 5 tonos con cambio de matiz (sombras hacia violeta, luces hacia dorado); la sombra violeta de los malos (#2a1f55) tiñe menos para que se vean vivos
  const ramp = (h, k) => { let c = typeof h === 'string' ? HX(h) : h; if (k) c = mix(c, HX(k[0]), k[0] === '#2a1f55' ? k[1] * .55 : k[1]); return [mix(c, SHD, .62), mix(c, SHD, .36), mix(c, SHD, .14), c, mix(c, LIT, .38)]; };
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
    // Solo sprites. Cuatro bandas opacas con luz de tarde y sombra ciruela.
    personaje(sombra = false) {
      this.tintas = new Map();
      this.sombra = sombra;
      this.dith = 0;
    }
    bandas(R) {
      let tonos = this.tintas.get(R);
      if (!tonos) {
        const base = R[3], gris = (base[0] + base[1] * 2 + base[2]) / 4;
        const vivo = base.map(v => clamp(Math.round(v + (v - gris) * (this.sombra ? .32 : .16)), 0, 255));
        tonos = [mix(vivo, [34, 14, 62], .72), mix(vivo, [77, 37, 113], .39),
          vivo, mix(vivo, [255, 226, 148], gris < 95 ? .24 : .42)];
        this.tintas.set(R, tonos);
      }
      return tonos;
    }
    tone(nx, ny, R, bias = 0, x = 0, y = 0) { const n2 = nx * nx + ny * ny; const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, n2))); const L = this.L; let l = nx * L[0] + ny * L[1] + nz * L[2] + bias; if (this.tintas) return this.bandas(R)[l > .84 ? 3 : l > .4 ? 2 : l > -.03 ? 1 : 0];
      l += (BAYER[((y & 3) << 2) | (x & 3)] - .5) * (this.dith == null ? .14 : this.dith); const i = l > .9 ? 4 : l > .55 ? 3 : l > .22 ? 2 : l > -.1 ? 1 : 0; return R[i]; }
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
    // acabado de sprite premium: quita puntitos sueltos de sombreado, luz nítida en el borde de arriba/izquierda y sombra en el de abajo/derecha
    polish(o = {}) { const w = this.w, h = this.h, d = this.d, src = new Uint8ClampedArray(d); const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3]; const L = (i) => src[i] * .3 + src[i + 1] * .55 + src[i + 2] * .15;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!src[i + 3]) continue;
        // pixel suelto: distinto de sus 4 vecinos pero de brillo parecido (ruido del sombreado, no un detalle como el brillo del ojo)
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => A(x + dx, y + dy) ? ((y + dy) * w + x + dx) * 4 : -1); if (nb.every(j => j >= 0)) { const same = nb.filter(j => src[j] === src[i] && src[j + 1] === src[i + 1] && src[j + 2] === src[i + 2]).length;
          if (!same) { const cnt = {}; nb.forEach(j => { const k = src[j] + ',' + src[j + 1] + ',' + src[j + 2]; cnt[k] = (cnt[k] || 0) + 1; }); const [bk, bn] = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; const c = bk.split(',').map(Number); if (bn >= 3 && Math.abs(L(i) - (c[0] * .3 + c[1] * .55 + c[2] * .15)) < 55) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; continue; } } }
        const lit = (!A(x, y - 1) ? 1 : 0) + (!A(x - 1, y) ? .6 : 0), dk = (!A(x, y + 1) ? 1 : 0) + (!A(x + 1, y) ? .6 : 0);
        if (lit && !dk) { const k = Math.min(.34, lit * (o.rim || .24)); d[i] = d[i] + (255 - d[i]) * k * 1; d[i + 1] = d[i + 1] + (244 - d[i + 1]) * k; d[i + 2] = d[i + 2] + (214 - d[i + 2]) * k; }
        else if (dk && !lit) { const k = Math.min(.3, dk * .18); d[i] = d[i] * (1 - k) + 40 * k; d[i + 1] = d[i + 1] * (1 - k) + 22 * k; d[i + 2] = d[i + 2] * (1 - k) + 70 * k; } } }
    canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
  }

  // ------------------------------------------------------------------ personajes
  // Cada personaje se dibuja mirando a la derecha con una «pose»; los enemigos se voltean.
  // pose: bob (sube/baja), step (-1..1 piernas), lean (torso), arm (ángulo del brazo de golpe), face 0 normal / 1 dolor / 2 feliz, sway (fase de telas)
  const FW = 72, FH = 72, GX = 34, GY = 66; // tamaño del cuadro y pies
  const C = {};
  const EYE = [34, 22, 40], WH = [250, 246, 236];
  // face 3 = parpadeo (línea con pestaña), 4 = decidido (ceja enojada que corta el ojo), 5 = sorpresa (pupila chica)
  const eyeX = (p, x, y, face, h, col, shine) => { x = Math.round(x); y = Math.round(y);
    if (!face && h >= 3) {
      // Párpado, pupila, iris bajo y reflejo de la ventana.
      p.rr(x - 1, y, 3, h, 1, col, { flat: 1 });
      p.line(x - 1, y, x + 1, y, col);
      p.set(x - 1, y + 1, shine);
      p.set(x, y + h - 1, [103, 88, 159]);
      return true;
    }
    if (face === 3) { p.line(x - 1, y + h - 1, x + 2, y + h - 1, col); p.set(x + 2, y + h - 2, col); return true; }
    if (face === 4) { for (let j = 1; j < h; j++) { p.set(x, y + j, col); p.set(x + 1, y + j, col); } p.set(x, y + 1, shine); p.line(x - 1, y - 1, x + 2, y + 1, col); return true; }
    if (face === 5) { for (let j = 0; j < h; j++) { p.set(x, y + j, shine); p.set(x + 1, y + j, shine); } p.set(x + 1, y + (h >> 1), col); p.set(x - 1, y + 1, col); p.set(x + 2, y + 1, col); p.line(x, y - 1, x + 1, y - 1, col); p.line(x, y + h, x + 1, y + h, col); return true; }
    return false; };
  const eye = (p, x, y, face, h = 3, col = EYE, shine = WH) => { if (eyeX(p, x, y, face, h, col, shine)) return; if (face === 1) { p.line(x - 1, y, x + 1, y + 1, col); p.line(x - 1, y + 2, x + 1, y + 1, col); return; } if (face === 2) { p.set(x - 1, y + 1, col); p.set(x, y, col); p.set(x + 1, y + 1, col); return; } for (let j = 0; j < h; j++) { p.set(x, y + j, col); p.set(x + 1, y + j, col); } p.set(x, y, shine); };

  // KAITO. La luna se curva hacia la sien más próxima. Los dos faldones
  // del casco envuelven la cara y dejan asomar el pelo bajo el alero.
  const laca = {
    k: '#19122e', n: '#251f46', i: '#43417a', v: '#6e77b9', a: '#93cbea', w: '#fffbe6',
    d: '#591437', r: '#a51b40', R: '#e63740', L: '#ff7351', P: '#ffb77e',
    b: '#863040', o: '#d16b2c', g: '#ffbd3b', G: '#ffef93',
    t: '#9c424d', s: '#ee8c68', f: '#ffc78a', h: '#ffe7b3', c: '#ff7166'
  };
  for (const k in laca) laca[k] = HX(laca[k]);
  // Media luna forjada. El filo marfil sigue el lado que mira al sol.
  // Los dos arcos convergen en una gema roja sobre la visera lacada.
  const kabuto = [
    '...GwG........................Gg.',
    '...GwGg......................Ggo.',
    '...Gwggo..........gGg.......Ggob.',
    '...GwGgo.........Gwwgo.....Gggb..',
    '...GwGgo.......koGggGbkk...Ggob..',
    '...GwGgob..krrRRkoggbdrrdkGggob..',
    '...GwGGgokrLLPPPLkrrrRRRrGggob...',
    '....GwGggbLLLRRRRkdrRLRRGgggo....',
    '....oGGGggbRRRRrrrkdrrrGgggob....',
    '...RLgGwgGggbrrrdrrkdGGggbob.....',
    '..rLPLoGwgGgggobbbbgGGggobrrd....',
    '..RLLRrbGGwGGGGgggGGwgobrdrrd....',
    '.rLLRrrdkooggGGGwwGggobrrddrrd...',
    '.rRRrdkdddkkbogGPgobkkrrrdddrrd..',
    '.krrrgGGGgbdkgoLRRgobkddddddddk..',
    '.kddGwgogGgkogGgRRoggGGGggoobbdk.',
    '.kroGgboogogGbgoGggogbbboooggggo.',
    '.kRbGgogoobkRLLLPPPPLLLLLLLRRRRrb',
    '.RLRbgGgobkkkrrRRRRrrrrrrrrrrrddk',
    '.RRrdkooobknivnkkdddtsssstkddkkk.',
    '.rrrrkknnviiinnknkffsfffffsnkk...',
    '.kgookkiivnnnnkskffffhfffffssk...',
    '.kdddkknnnikknkshhhhhhhhhhhfss...',
    'kRLLLrkkniknkkfhhhhhhhhhhhhhfss..',
    'kRRrrdkknknknsfhhhhhhhhhhhhhhfs..',
    'krrrdknssfkknfhhhhhhhhhhhhhhffs..',
    'koogbkshhsskkffhhhhhhhhhhhhhffs..',
    'kdddkksffsskkffhffffhhhhhhffffs..',
    'RRLLrdktsskkscccffhhhhhhhffcccs..',
    'RRrrdkknnkgokssffhhhhhhhhfffft...',
    'gggobkknnkggktsffffffffffffst....',
    'kkddknkknnnoktsssssfffffsst......',
    '.kkk..kninkkkrddttsssstttk.......',
    '.......knkkdrRrrdddddddk.........'
  ];
  const coraza = [
    '..knnnnkkknnnnnnk.',
    '.kivavvknkaaviinkk',
    'knnivvaikavinknnnk',
    'kgrdikivaavninkrgk',
    'koLLRddikvkkLLRrok',
    'kgRLLLRrrggRRRrrok',
    'kgrrrrrgGGGgodddbk',
    'koLLLLRogwggLRRrbk',
    'kgRrrrrrogobrrrrbk',
    '.gddddddrrddddddk.',
    '.oRLLRRRRRRRrrrbk.',
    '.krrrrrddddddddbk.',
    '..knnikkknninkkk..',
    '..kvoogGgggoikk...',
    '..kkkkkbgokkkk....'
  ];
  const sode = [
    '...kkkkkkk..',
    '..kgGGwGgob.',
    '.kGggoooggrk',
    '.kRLPLRLRrdk',
    '.krrRRrrddbk',
    'kggbggggbobk',
    'kRLLgGGgRrdk',
    'krrrrogrrrdk',
    'kddddddddddk',
    'kRLLRRRRrrdk',
    '.ggggooobbb.',
    '..kkkkkkkk..'
  ];
  const guante = ['.kkkkkk.', 'krRLLRrk', 'kRLRRrdk', 'krdrdrdk', 'knrrrrdk', '.kiinnk.', '..kkkk..'];
  C.kaito = (p, q) => {
    const { an, i = 0, step = 0, lean = 0, face = 0, sway = 0 } = q;
    const { k, n, i: indigo, v, a, w, d, r, R, L, P, b, o, g, G } = laca;
    const pieza = (x, y, rows) => rows.forEach((row, j) => {
      for (let col = 0; col < row.length; col++) if (row[col] !== '.') p.set(x + col, y + j, laca[row[col]]);
    });
    const linea = (x, y, u, z, c, ancho = 1) => p.line(x, y, u, z, c, ancho);
    const trazo = (x, y, u, z, radio, c, fin = radio) => p.cap(x, y, u, z, radio, c, { flat: true, r1: fin });
    const { round, sin, cos, abs } = Math;
    const reposo = an === 'idle' || an === 'blink', marcha = an === 'walk', carrera = an === 'run';
    const camina = marcha || carrera, caido = an === 'ko';
    // Al inspirar sube primero el peto, después el casco y por último la muñeca.
    // El cinturón no arrastra las piernas durante el ciclo de respiración.
    const pecho = reposo ? [0, -1, -1, -1, 0, 1, 1, 0][i] : (q.bob || 0);
    const cabeza = reposo ? [0, 0, -1, -1, -1, 0, 1, 1][i] : pecho;
    const cadera = reposo ? 0 : pecho;
    const x = GX + round(lean), y = GY - 34 + pecho + (caido ? 7 : 0);
    const cx = GX + round(lean * .45), cy = GY - 19 + cadera + (caido ? 7 : 0);
    const hx = x - 15 + (caido ? 3 : round(lean * .35));
    const hy = GY - 62 + cabeza + (caido ? 10 : q.inclina || 0);
    // Reverso azul del jinbaori. El pliegue se abre desde la cintura,
    // después de la bufanda, con dos faldones a distinta altura.
    const viento = round(sin(sway - 1.4) * 2), vuelo = camina || ['strike','estoca','revés'].includes(an);
    const punta = Math.max(3, cx - (vuelo ? 30 : 19) + viento);
    const borde = cy + (vuelo ? -2 : 8) + viento;
    const tela = (c, ...puntos) => p.poly(puntos, c, { flat: true });
    tela(n,[x-7,y+4],[punta+8,borde-7],[punta,borde],[punta+5,borde],[punta+4,borde+3],[cx-7,cy+7],[cx,cy]);
    tela(indigo,[x-7,y+4],[punta+8,borde-7],[punta,borde],[cx-10,cy]);
    tela(v,[x-7,y+4],[punta+8,borde-7],[punta+2,borde-2],[punta+9,borde-5]);
    tela(n,[punta+4,borde],[punta+12,borde-2],[cx-5,cy-5],[cx-7,cy]);
    linea(punta+7,borde-3,punta+11,borde-5,v);
    linea(punta+9,borde-5,punta+10,borde-4,a);
    p.set(punta+7,borde-2,a);
    linea(punta+5,borde+2,cx-7,cy+6,o); linea(punta+5,borde+1,punta+9,borde+1,g);
    // Doble bufanda de seda, pliegue a sotavento y puntadas en oro.
    for (let j = 1; j >= 0; j--) {
      const len = Math.min(x - 7, (vuelo ? 29 : 26) - j * 5);
      for (let h = 0; h < len; h++) {
        const u = h / len, dx = x - 5 - h;
        const dy = y + round(u * ((vuelo ? -9 : -3) + j * 11) + sin(u * 6 - sway - j) * (1 + u * 1.7));
        const alto = round((j ? 4 : 6) - 3 * u ** 4);
        linea(dx, dy, dx, dy + alto, d);
        linea(dx, dy, dx, dy + round(alto * .72), j || u < .4 ? r : R);
        if (!j) linea(dx,dy,dx,dy+1,u < .45 ? R : L);
        if (h === len - 6 || h === len - 4) linea(dx, dy, dx, dy + alto - 1, j ? o : g);
      }
    }
    // Piernas. Una zancada completa de mapa mide 44 px. Durante el apoyo el
    // pie retrocede exactamente 22 px, luego el talón se recoge y sale la rodilla.
    const pierna = (cerca) => {
      const s = cerca ? -1 : 1, fase = (i / (marcha ? 12 : 6) + (cerca ? 0 : .5)) % 1;
      const u = fase * 2, alza = camina && u > 1 ? sin((u - 1) * Math.PI) : 0;
      const dist = carrera ? 13 : 11;
      const pie = camina ? dist * (u < 1 ? 1 - 2 * u : cos(u * Math.PI)) : s * (9 + step * 4);
      const fx = GX + round(pie), fy = GY - round(alza * (carrera ? 9 : 6));
      const kx = round((cx + s * 5 + fx) / 2 + (!camina && cerca ? 0 : 2) + alza * 6 + Math.max(0, cadera));
      const ky = round((cy + fy) / 2 - alza * 2), izq = !camina && cerca;
      trazo(cx + s * 4, cy + 2, kx, ky, 5, k, 4.4);
      trazo(cx + s * 4, cy + 2, kx, ky - 1, 4, cerca ? indigo : n, 3.6);
      linea(kx - 3, ky - 3, kx, ky - 1, cerca ? v : indigo);
      trazo(kx, ky, fx, fy - 3, 3.6, k, 3);
      trazo(kx, ky + 1, fx, fy - 3, 2.6, cerca ? indigo : n, 2);
      linea(kx - 2, ky + 1, fx - 1, fy - 4, cerca ? R : r, 2);
      linea(kx, ky + 1, fx + 1, fy - 4, r);
      linea(kx - 2, ky, kx + 1, ky, cerca ? g : o);
      linea(kx - 2, ky+1, kx - 2, ky+2, cerca ? L : R);
      p.set(kx+1, ky-1, cerca ? v : indigo);
      pieza(fx - (izq ? 5 : 3), fy - 5, izq
        ? ['..kniivk.', '..kggook.', '.krRRrdk.', 'kRLLRrdk.', 'kkkkkkkk.']
        : ['knivnk...', 'kgoobk...', 'krRRrdk..', 'krRRLLRdk', 'kkkkkkkkk']);
    };
    pierna(false);
    pierna(true);
    pieza(cx - 12, cy - 3, [
      '....kkkkkkkkkkkkkkkk....',
      '...knvaaaaiviiiviiiik...',
      '...kknnnnnkkgGbnnnnkk...',
      '...ggoooobkgGwggoooob...',
      '..krRLLRrrdkogkRLRrrdk..',
      '..kddrrrrrknnkkddddddk..',
      '.kRLLRRrrdkknkkRLRRrrdk.',
      '.kddrrrrddkninkdddddddk.',
      'kRLLRRRrrdkniinkRLRrrrdk',
      'kggooobbbknnkkikgoooobbk',
      '.kkkkkkkkkk...kkkkkkkkk.'
    ]);
    // Brazo lejano y peto.
    const brazo = (x0, y0, mano, alto, frente = false) => {
      trazo(x0, y0, mano, alto, 3.6, k, 2.9);
      trazo(x0, y0, mano, alto, 2.6, frente ? indigo : n, 1.8);
      if (frente) {
        const px = round(mano * .48 + x0 * .52), py = round(alto * .48 + y0 * .52);
        trazo(px, py, mano, alto, 2.9, d, 2.5);
        trazo(px, py - 1, mano, alto - 1, 1.7, R, 1);
        linea(px, py - 2, mano, alto - 2, L);
        linea(x0, y0 - 2, px, py - 2, v);
        if (abs(mano - x0) > abs(alto - y0)) linea(px, py - 2, px, py + 1, g);
        else linea(px - 2, py, px + 1, py, g);
      }
      pieza(mano - 3, alto - 2, guante);
    };
    const pulsoFondo = reposo ? round(sin(sway + .4)) : 0;
    const fondoX = x + (an === 'cast' || an === 'win' ? 19 : camina ? round(10 + 6 * cos(sway)) : 12);
    const fondoY = y + (an === 'cast' ? 2 : an === 'win' ? -i * 3 : 12 + pulsoFondo);
    brazo(x + 5, y + 4, fondoX, fondoY);
    pieza(x + 4, y + 3, sode);
    pieza(x - 8, y + 1, coraza);

    pieza(hx, hy, kabuto);
    // El ojo lejano es más estrecho. La luz queda fija en el borde del iris
    // al bajar las cejas. Los labios se abren durante la salida del corte.
    const rostro = [
      ['.kkkk.....kkk.', 'k....k...k...k', 'hhhhhhhhhhhhhh', '.kkkk....kkk..',
       'kkwwkk..kwwkk.', 'wkwknk..wwknk.', 'wknknk..wknkk.', 'wkobok..wkobk.', '.kggk....kgk..'],
      ['...kkk..kkk...', '.kk........kk.', 'k............k', 'hhhhhhhhhhhhhh',
       'kk.........kk.', '..kk.....kk...', '....k...k.....', '..kk.....kk...', 'kk.........kk.'],
      ['.kkk.....kkk..','k...k...k...k.', 'hhhhhhhhhhhhhh', 'hhhhhhhhhhhhhh',
       '.kkkk....kkk..', 'kk..kk..kk.kk.', 'k....k..k...k.'],
      ['.kkkk....kkk..','k....k..k...k.', 'hhhhhhhhhhhhhh', 'hhhhhhhhhhhhhh',
       'hhhhhhhhhhhhhh','k....k..k...k.', '.kkkk....kkk..'],
      ['k............k', 'kkk........kkk', '..kkk....kkk..', '....kk..kk....',
       'kkkkkk..kkkkk.', 'wwkwkk..wkwkk.', 'wwkknk..wknkk.', 'wwkogk..wkogk.', '..kkk....kkk..'],
      ['.kkkk....kkk..','k....k..k...k.', 'hhhhhhhhhhhhhh', '.kkkk....kkk..',
       'kwwwwk..kwwwk.', 'kwwkkk..kwkkk.', 'kwwkkk..kwkkk.', 'kwwwwk..kwwwk.', '.kkkk....kkk..']
    ];
    const boca = [['....t','tbbbt'], ['.kkk.','kwwwk'], ['kkkkk','tLLLb','.bbb.'], ['.bbb.'], ['.bbb.'], ['.kkk.','.brb.']];
    pieza(hx + 15, hy + 19, rostro[face] || rostro[0]);
    pieza(hx + 20, hy + 28, q.grito ? ['kkkkk','kwwwk','bLLLb','.bbb.'] : boca[face] || boca[0]);
    p.set(hx+16,hy+28,P);
    p.set(hx+24,hy+27,laca.s);
    // El puño fija la posición de la guarda, la empuñadura y la hoja. Los
    // ángulos del golpe y el regreso se eligen para que la punta no se recorte.
    const pulso = reposo ? [0, 0, 0, -1, -1, -1, 0, 1][i] : 0;
    const posturas = {
      wind: [-16, 1, -1.96], strike: [10, 8, .54], follow: [7, 16, .84],
      guardiaBaja: [5, 15, .87], revés: [11, 6, -.88], estoca: [8, 9, -.1],
      hurt: [-2, 14, .42], cast: [-17, 0, -1.84], win: [-17, -2 - i * 2, -1.91 + i * .15],
      ko: [3, 13, .19], amaga: [4, 13, -.22], envaina: [4, 13, -.22],
      run: [-8 - round(cos(sway) * 3), 12, 2.87], walk: [-7 - round(cos(sway) * 6), 13 - round(abs(cos(sway)) * 2), -.22]
    };
    const [mx, my, ang] = q.katana || posturas[an] || [10 + round(abs(q.armD || 0) * 5), 12 + pulso + round((q.armD || 0) * 3),
      -.73 + (q.armD || 0) * .21 + sin(sway - 1) * .055];
    const wx = x + mx, wy = reposo && q.sheath ? cy - 2 : y + my;
    // Vaina (saya) atada a la cintura. En reposo mantiene la mano en la empuñadura.
    if (q.sheath) {
      const guardX = camina ? cx : wx - 4, guardY = camina ? cy - 1 : wy + 1;
      trazo(guardX, guardY, guardX - 22, guardY + 6, 2.3, k, 1.8);
      linea(guardX, guardY - 1, guardX - 22, guardY + 5, indigo);
      linea(guardX - 21, guardY + 4, guardX - 20, guardY + 6, g);
      linea(guardX, guardY, guardX + 9, guardY - 2, k, 3);
      linea(guardX, guardY, guardX + 9, guardY - 2, o);
      if (camina) linea(guardX, guardY - 3, guardX + 1, guardY + 2, g);
      linea(guardX + 9, guardY - 3, guardX + 9, guardY - 1, g);
      for (let h = 2; h <= 8; h += 2) p.set(guardX + h, guardY - round(h / 4), a);
    }
    // El codo arranca junto al peto. Al desenvainar acompaña al puño y
    // conserva una flexión visible incluso en la extensión del brazo.
    const ex = x + round((mx - 9) * .5) - (mx > 0 && my >= 6 ? 3 : 1);
    const ey = y + round((my + 5) * .5) + (my < 6 ? 3 : 7);
    trazo(x - 6, y + 4, ex, ey, 3.4, k, 3.2);
    trazo(x - 6, y + 4, ex, ey, 2.7, indigo, 2);
    pieza(x - 13, y + (my < 6 ? 1 : 3), sode);
    brazo(ex, ey, wx, wy, true);
    if (q.sheath && !camina) {
      linea(wx - 5, wy - 2, wx - 4, wy + 3, b, 2);
      linea(wx - 5, wy - 2, wx - 4, wy + 3, g);
      p.set(wx - 5, wy - 2, G);
    }
    if (!q.sheath) {
      const dx = cos(ang), dy = sin(ang);
      const pos = (u, h) => [wx + round(dx * u - dy * h), wy + round(dy * u + dx * h)];
      const filo = (u, h, v, j, c, ancho) => linea(...pos(u, h), ...pos(v, j), c, ancho);
      filo(-9, 0, 4, 0, k, 3);
      filo(-8, 0, 2, 0, indigo);
      for (const u of [-7, -5, 2]) p.set(...pos(u, 0), a);
      filo(-9, -1, -9, 1, o);
      filo(-9, -1, -9, 0, g);
      // Corte transversal de la katana. El filo se estrecha y curva en
      // los últimos píxeles. El reflejo cruza el lomo al cambiar la guardia.
      const largo = 24;
      const luz = 12 + round(sin(sway) * 4);
      const x1 = round(dx * largo), y1 = round(dy * largo);
      const enX = Math.max(x1, 0) + 3, enY = Math.max(y1, 0) + 3;
      for (let iy = Math.min(y1, 0) - 3; iy <= enY; iy++) for (let ix = Math.min(x1, 0) - 3; ix <= enX; ix++) {
        const u = dx * ix + dy * iy;
        if (u < 4 || u > largo) continue;
        const h = dx * iy - dy * ix + 1.55 * (u / largo) ** 3;
        if (h < -1.3 || h > 1.5 - Math.max(0, u - largo + 3) * .88) continue;
        const brillo = abs(u - luz + h * .5) < 1 || u > largo - 3;
        p.set(wx + ix, wy + iy, h > .35 || brillo ? w : h < -.65 ? v : a);
      }
      filo(5, -4, 5, 4, k, 2);
      filo(5, -4, 5, 3, b, 2);
      filo(5, -4, 5, 3, g);
      filo(5, -4, 5, -2, G);
      p.set(...pos(6, 0), g);
      pieza(wx - 3, wy - 2, guante);
    }
  };

  // ZUMIAN (rehecho 2026-12-20, Mario: «la estética sigue siendo burda»): niño de sumo chibi como su figura de la Fiesta.
  // Cabeza grande con casco de pelo negro y chonmage, ojos grandes con brillo, cachetes rosados, sonrisa abierta;
  // barriga redonda con pecho marcado, mawashi azul marino con nudo blanco y sagari, piernas cortas en postura de sumo.
  // En piezas tan pequeñas un cambio de medio píxel deforma los dedos y las
  // costuras. Mover el ancla de cada pieza entera, incluidas sus luces.
  const pincelDojo = p => {
    const red = Math.round, plano = { flat: true };
    const oval = (c, x, y, a, b) => p.ell(red(x), red(y), a, b, c, plano);
    const trazo = (c, x, y, u, v, w) => p.line(red(x), red(y), red(u), red(v), c, w);
    const pieza = (c, ...pts) => p.poly(pts, c, plano);
    const tramo = (c, x, y, u, v, r, r1 = r) => p.cap(red(x), red(y), red(u), red(v), r, c, { flat: true, r1 });
    const bordado = (x, y, tintas, ...filas) => {
      for (let j = 0; j < filas.length; j++) for (let i = 0; i < filas[j].length; i++) {
        const c = tintas[filas[j][i]];
        if (c) p.set(red(x) + i, red(y) + j, c);
      }
    };
    return { red, oval, trazo, pieza, tramo, bordado };
  };

  C.zumian = (p, q) => {
    const { red, oval, trazo, pieza, tramo, bordado } = pincelDojo(p);
    // Mechones de índigo, piel terracota, seda azul y brocado dorado.
    const [t, n, m, l, v, a, d, s, h, r, z, b, c, u, j, w, o, g] =
      ['#171328','#20203f','#38395f','#606792','#7f91b7','#703246','#a54952','#de7c61','#ffb57f','#ffe3b2',
       '#19234d','#2848a3','#3486de','#7ae2ff','#999ac1','#fff7dd','#c57536','#ffd369'].map(HX);
    const X = GX, G = GY, an = q.an, f = q.face, paso = q.step || 0, giro = q.lean || 0;
    const corre = an === 'run', festeja = an === 'win', agacha = an === 'sonkyo', cae = an === 'ko';
    const gesto = an === 'fidget', sube = q.lift || 0, pulso = Math.sin(q.sway || 0);
    const x = X + red(giro * .8), y = G - 21 + q.bob + (cae ? 4 : 0);
    const aliento = an === 'idle' ? red(pulso * .8) : 0;
    const cx = X + 2 + red(giro * 1.3), cy = y - 18 + (agacha || cae ? 2 : 0) + (q.inclina || 0);
    const sereno = an === 'idle' || an === 'blink';
    const empuja = an === 'oshi' || an === 'tachiai' || an === 'strike';
    const levanta = festeja || an === 'cast';
    const palma = empuja || sereno || gesto || sube || an === 'cast' || an === 'yotsu';
    // Piernas en arco. En el shiko el talón atrasado sostiene el peso.
    const pierna = lado => {
      const fase = ((q.i || 0) + (lado > 0 ? 0 : 3)) % 6;
      const eleva = corre ? [6,4,0,0,0,4][fase] : lado > 0 ? sube : 0;
      const px = X + (corre ? [-5,8,13,3,-9,-13][fase] : lado * red(10 + 3 * paso) + red(eleva * .63));
      const py = G - eleva, rod = px + (corre ? 3 : 2 * lado), ry = py - 8 + red(eleva * .23);
      tramo(a, x + lado * 5, y + 9, rod, ry, 5, 4.7);
      tramo(d, rod, ry, px, py - 3, 4.4, 3.5);
      tramo(s, x + lado * 5, y + 9, rod, ry - 1, 4, 4.2);
      tramo(h, rod - 1, ry - 1, px - 1, py - 3, 3, 2.3);
      trazo(r, rod - 2, ry - 2, rod, ry - 2);
      trazo(s, rod - 2, ry + 1, rod, ry + 1);
      bordado(px - 4, py - 5, { a, d, s, h, r },
        '.shhhhs....','.hrhhhss...','shhrrhsdhd.','shhhhhsdsds','addddddddda');
      bordado(px-4,py-6,{w,j,m},'.jwwwwjm.', '.jwwwjjm.', '.mjjjmm..');
    };
    pierna(-1); pierna(1);
    // El brazo lejano acompaña al impulso y la manga de venda gira con la muñeca.
    const brazos = lado => {
      const frente = lado === 1;
      const ang = corre ? .18 + paso * .7 * lado : frente ? (q.arm ?? .35) + (q.armD || 0) : .44;
      const sx = x + 10 * lado, sy = y - 3 + aliento;
      let mx = sx + red(12 * lado * Math.cos(ang)), my = sy + red(11 * Math.sin(ang));
      if (levanta) {
        mx = sx + lado * 8; my = sy - 13 - (q.i || 0) * 2;
      } else if (agacha || cae) {
        mx = sx + (agacha ? 5 : -3) * lado; my = G - (agacha ? 5 : 8);
      } else if (corre) {
        const fase = (q.i + (frente ? 0 : 3)) % 6;
        mx = sx + lado * [10,6,7,9,10,11][fase];
        my += [3,1,-2,-2,0,3][fase];
      } else if (sube) {
        mx = sx + lado * (sube > 7 ? 11 : 8); my = sy - red(sube * (frente ? .25 : .84));
      } else if (frente) {
        if (an === 'wind') { mx = sx + 8; my = sy - 6; }
        if (an === 'tachiai') { mx = sx + 10; my = sy + 1; }
        if (an === 'oshi' || an === 'strike') { mx = sx + 15; my = sy - 4; }
        if (an === 'yotsu') { mx = sx + 13; my = sy + 3; }
        if (sereno || gesto) {
          mx = sx + 11; my = sy - 2 - aliento;
          if (gesto) {
            mx -= [0,1,1,2,1,2,1,0][q.i];
            my -= [0,1,4,7,6,7,2,0][q.i];
          }
        }
      } else {
        // La mano de reserva cubre el pecho. En el empuje se recoge junto
        // a la cintura y en el agarre sale a buscar el cinturón del rival.
        mx = x + (an === 'yotsu' ? 2 : empuja ? -10 : -4);
        my = y + (empuja ? 1 : an === 'yotsu' ? 0 : -1) + aliento;
      }
      const ancla = frente ? q.delante : q.detras;
      if (ancla) { mx = x + ancla[0]; my = y + ancla[1]; }
      const cubre = !frente && !levanta && !agacha && !cae && !corre && !sube;
      const ex = cubre ? sx - 3 : red((sx + mx) / 2) + (frente && !levanta ? 0 : 3 * lado);
      const ey = cubre ? y + 3 : red((sy + my) / 2) + (q.palma ? 1 : 4);
      tramo(t, sx, sy + 1, ex, ey, 5.3, 4.7);
      tramo(a, sx, sy, ex, ey, 5.1, 4.1);
      tramo(s, sx, sy, ex, ey - 1, 4.6, 3.8);
      tramo(h, sx - 1, sy - 1, ex, ey - 2, 3.6, 2.7);
      trazo(r, sx - 2, sy - 3, sx, sy - 3); trazo(r,sx-3,sy-2,sx-2,sy-2);
      trazo(s,sx-1,sy+1,sx+2,sy);
      trazo(d, ex-2,ey+1,ex,ey+2);
      const wx = red(mx * .63 + ex * .37), wy = red(my * .63 + ey * .37);
      tramo(t, ex, ey, wx, wy, 4.6, 4.5);
      tramo(z, ex, ey, wx, wy, 4, 4.1);
      tramo(b, ex, ey - 1, wx, wy - 1, 3, 3.4);
      tramo(c, ex - 1, ey - 2, wx - 1, wy - 2, 1.7);
      oval(j, wx, wy, 3.5, 3.7); oval(w, wx - 1, wy - 1, 2.5, 2.6);
      trazo(g,ex-1,ey-2,ex+1,ey-2); trazo(o,ex,ey-1,ex+1,ey);
      trazo(u,ex-2,ey-2,ex-2,ey-1);
      // Las falanges se dibujan en bloque. El pulgar queda hacia dentro.
      const tonos = { t, a, d, s, h, r };
      if (frente && palma) {
        bordado(mx - 4, my - 7, tonos,
          '....aa...', '..aarha..', '.arhrhsa.', '.arhrhsha', '.arhrhsha',
          '.ahrhhsha', 'aashhhdsa', 'arshhhssa', '.ahrhhsa.', '..ahssa..', '...aaa...');
      } else if (cubre && !empuja) {
        bordado(mx - 4, my - 6, tonos,
          '...aaa...', '..arhhaa.', '.arhsrhha', '.arhshhsa', '.arhhssda',
          'ahrhhaaa.', 'ashhhsda.', '.ahhssd..', '..adda...');
      } else {
        bordado(mx - 4, my - 4, tonos,
          '..aaaaaa.', '.arhrhrha','arhhshhsa','arhhhssda','ahhssddaa',
          'ashhhaasa','.adssdda.', '..aaaaa..');
      }
    };
    // En el sonkyo los nudillos se apoyan en tierra. Los antebrazos
    // quedan delante de las piernas para mantener las dos manos visibles.
    if (corre || sube || levanta) brazos(-1);
    // Vuelta del cordón trenzado que asoma detrás de la espalda.
    const cabo = x - 14, ts = y + 6 + red(pulso);
    bordado(cabo-8,ts-1,{z,b,c,w,j,u},'zz..zzz..','zwjzuwjz.','.zwjjwjzz','..zjwwjzz','...zzjwwz','..zuwjzz.','.zwjjz...','zujjz....','zzz......');
    // Vientre, costado y luz de la clavícula. El pecho se mueve antes que el nudo.
    oval(a, x, y + 1, 15, 13);
    oval(d, x, y, 15, 13);
    oval(s, x - 1, y - 1, 14, 12);
    oval(h, x - 1, y - 2 + aliento, 13, 10);
    oval(r, x - 5, y - 2 + aliento, 7, 5);
    oval(h, x + 1, y + 2, 11, 5);
    oval(r,x-6,y+1,3.4,1.6);
    trazo(s,x-13,y-2,x-11,y+1); trazo(s,x-11,y+1,x-8,y+3);
    trazo(s, x + 3, y - 3 + aliento, x + 8, y - 2 + aliento);
    trazo(s,x-8,y-3+aliento,x-4,y-2+aliento);
    trazo(s,x-4,y-2+aliento,x+1,y-3+aliento);
    trazo(r,x-6,y-1+aliento,x-3,y-1+aliento);
    trazo(s,x+3,y+1,x+6,y+1); trazo(d,x+4,y+1,x+5,y+1);
    trazo(d,x-13,y+1,x-6,y+4);
    // Mawashi añil, olas cosidas y cordón con dos cabos sueltos.
    const k = x + 4, ky = y + 8, vuelo = red(1.5 * pulso - giro * .6);
    pieza(z, [x-15,y+2],[x-5,y+5],[x+15,y+3],[x+12,y+12],[x+1,y+15],[x-12,y+11]);
    pieza(b, [x-14,y+3],[x-5,y+6],[x+14,y+4],[x+12,y+9],[x-5,y+12],[x-13,y+9]);
    trazo(c, x-14,y+3,x-5,y+6); trazo(c,x-5,y+6,x+12,y+4);
    bordado(x-12,y+6,{u,c,g,z}, '.uu..c.........','uccuucu..uu..c.','czcczccuucuuuc.','..g..zcczzcczz.','...ggggggggggg.');
    trazo(g,x-13,y+5,x-6,y+7);
    trazo(o,x-6,y+7,x+4,y+6); trazo(g,x+7,y+6,x+12,y+5);
    const largo = Math.min(G - 2, ky + 10 - (corre ? 3 : 0));
    pieza(z, [k-4,ky],[k+4,ky],[k+3+vuelo,largo],[k-4+vuelo,largo]);
    for (const i of [-2,0,2]) {
      trazo(i ? c : g, k+i,ky+2,k+i+vuelo,largo-1);
      trazo(i ? u : w, k+i+vuelo,largo-3,k+i+vuelo,largo-2);
    }
    trazo(j,k,ky+1,k+5+vuelo,ky+5,2); trazo(w,k,ky,k+5+vuelo,ky+4,2);
    trazo(j,k-1,ky+1,k-5+vuelo,ky+6,2); trazo(w,k-1,ky,k-5+vuelo,ky+5,2);
    bordado(k-4,ky-3,{t,g,w,j,o}, '..tttt..','.tggwgt.','tgwggwgt','tgwjggot','tgoowgot','.tojjot.','..tttt..');
    oval(a, cx,cy+1,14,12); oval(d,cx,cy,14,12);
    oval(s,cx,cy,14,11); oval(h,cx-1,cy-1,13,11); oval(r,cx-3,cy-2,10,10);
    oval(h,cx+2,cy+5,9,5); oval(r,cx+3,cy,9,8);
    // La barbilla proyecta una sombra quebrada sobre el cuello.
    trazo(a,cx-10,cy+10,cx-4,cy+13,2);
    trazo(d,cx-4,cy+13,cx+4,cy+13);
    // El mechón de la frente cae en dos comas, la sien recibe luz azul
    // y el atado queda oculto por el moño al inclinar la cabeza.
    const pelo = { t, n, m, l, v, a, d, s, h, r, g, o, u, w, z, b, c };
    bordado(cx-15,cy-14,pelo,
      '..........nmmmnnnnn..........',
      '.......nmmllvvlmmnnnn........',
      '.....nmmlvllmmnmnmlllmn......',
      '....nmlllmmmnnnnmmnnmlmn.....',
      '...nlllmnnmmmnttttnnnnmmn....',
      '..nllmmnnmnnttrhhstnnntnnn...',
      '.nmlmnnnntttthhhhhssttntntt..',
      '.lmmnmmttshsnnnhhhhstssttttt.',
      'nmmnnntsshhhsnnnthrhrrhstttt.',
      'nmmnntshhrrrhsttthrrrrrhsttt.',
      'mnnntshrrhrrrhhsrrrrrrrrhttt.',
      'mnnnthrrrhrrrrrrrrrrrrrrrhsd.',
      'nnntshhrrhrrrrrrrrrrrrrrrrsd.',
      'nnnthhrrrhrrrrrrrrrrrrrrrrsd.',
      'nnntshhrrrrrrrrrrrrrrrrrrrsd.',
      'tnnntshrrrrrrrrrrrrrrrrrrhsd.',
      'ttnntshrrrrrrrrrrrrrrrrrrhsd.');
    bordado(cx-16,cy,pelo,'.aaaat.','arhhsdt','ahdssdt','ashdsst','.dhssst','..dssd.','...aa..');
    const mo = cx - 5 + red(Math.sin((q.sway || 0) - .4) - giro * .36);
    bordado(mo-8,cy-22,pelo,
      '.....tttttttt.....','...tmllvvlmmmtt...','..tmlvvlmmntlvmtt.',
      '.tlvvlmmnmlmmnmnt.','tlvlmmnmmmnnnnnnt.','tmmnntmmnnntttnnt.',
      '.tnnttnntntttttt..','..ttttuuccbbttt...', '....tuwgggob......','.....toggot.......');
    // Peine de olas y rueda de sol de su escuela en la sien.
    bordado(cx-14,cy-9,pelo,
      '....ncccuu.','..nccbgguc.','.ncbogwgbo.','nccogwggon.',
      'ncboggogbn.', 'nbbbogobnn.', 'nnbbbbnnt..');
    // Párpados, cejas y reflejos del cielo en los iris.
    for (const lado of [-1,1]) {
      const ex = cx + (lado < 0 ? -2 : 8), ey = cy - 3;
      const ceja = ey - (f === 5 ? 4 : 3) - (an === 'idle' && lado < 0 && (q.i===1 || q.i===2) ? 1 : 0);
      if (f===4 || f===1) trazo(t,ex-lado*2,ceja+(f===4 ? 2 : 0),ex+2*lado,ceja+(f===1 ? 2 : 0),2);
      else bordado(ex-2,ceja-1,pelo,'.nnnn.','nn..nn');
      if (f === 1) bordado(ex-2,ey+1,pelo,...(lado < 0 ? ['tt...','..tt.','...tt','..tt.','tt...'] : ['...tt','.tt..','tt...','.tt..','...tt']));
      else if (f === 2) bordado(ex-2,ey+1,pelo,'.ttt.', 'tt.tt', 't...t');
      else if (f === 3) bordado(ex-2,ey+2,pelo,'t....t', '.tttt.');
      else if (f === 5) eye(p,ex,ey,f,4);
      else if (lado < 0) bordado(ex-3,ey,pelo,'.tttt.','twwnnt','twwntt','twnttt','tnnntt','tmbcmt','.tllt.');
      else bordado(ex-2,ey,pelo,'.ttt.','twwnt','twntt','tnttt','tnntt','tmbct','.tlt.');
      oval([238,94,85], ex + lado, cy+5, 3, 1.8);
      trazo([255,153,118],ex+lado-2,cy+4,ex+lado,cy+4);
      p.set(ex+lado,cy+4,r);
    }
    trazo(s,cx+3,cy+2,cx+4,cy+2);
    const boca = { a, t, w, d, e:[255,121,113] };
    if (q.grito) bordado(cx-1,cy+4,boca,'.atttta.', 'atwwwwta','atttttta','atttttta','.aeeeea.','..aaaa..');
    else if (f === 1 || f === 4) bordado(cx,cy+5,boca,'.attta.','atwwwta','..aaa..');
    else if (f === 5) oval(a,cx+3,cy+6,2,2);
    else if (f === 2) bordado(cx-1,cy+4,boca,'atttttta','atwwwwta','.tttttt.','.teeeet.','..aaaa..');
    else bordado(cx-1,cy+4,boca,'a.....a','attttta','.twwta.','..aea..','...a...');
    if (!corre && !sube && !levanta) brazos(-1);
    brazos(1);
  };

  // INO: jabalí guardián con dogi blanco, cinta roja y medalla de 土
  C.ino = (p, q) => {
    const { red, oval, trazo, pieza, tramo, bordado } = pincelDojo(p);
    // Marfil con pliegues malva, crin cobriza, cinabrio y latón.
    const [t, n, m, l, v, w, h, a, d, s, r, b, c, u, o, g, e, j] =
      ['#151327','#28213e','#524566','#9186af','#cccadd','#fff8dc','#ffe1ac',
       '#472438','#743638','#ad5639','#de8242','#711637','#ce273c','#ff6351',
       '#bf6f29','#ffcd57','#f0927e','#ffbb98'].map(HX);
    const X = GX, G = GY, giro = q.lean || 0, paso = q.step || 0, fase = q.sway || 0;
    const f = q.face, an = q.an, carga = an === 'wind', golpe = an === 'strike', vuelta = an === 'follow';
    const corre = an === 'run', vertical = an === 'cast' || an === 'win', caido = an === 'ko';
    const vaiven = q.bob + (carga ? 3 : golpe ? 1 : caido ? 6 : 0);
    const pulso = Math.sin(fase), resopla = an === 'idle' ? red(pulso) : 0;
    const x = X + red(giro * .8), y = G - 22 + vaiven;
    const cx = X + 1 + red(giro * 1.45), cy = y - 18 + (caido || carga ? 3 : golpe ? 1 : 0);
    // El talón atrasado no se mueve en la estocada. El otro recoge el peso
    // en el último tiempo. Cada pezuña se abre en dos uñas sobre la suela.
    const talon = X - 9 - (carga || golpe || vuelta ? 4 : paso * 4);
    const apoyo = X + 7 + (golpe ? 8 : vuelta ? 6 : paso * 4);
    const pie = (px, lado) => {
      const zancada = ((q.i || 0) + (lado > 0 ? 0 : 3)) % 6;
      const py = G - (corre ? [6,4,0,0,0,3][zancada] : 0);
      px = corre ? X + [-5,7,12,2,-8,-12][zancada] : red(px);
      const rx = px + lado, ry = py - 8;
      tramo(n,x+4*lado,y+10,rx,ry,5,4.6);
      tramo(l,x+4*lado,y+9,rx,ry-1,4.8,4.2);
      tramo(v,x+4*lado-1,y+9,rx-1,ry-2,3.7,3.4);
      trazo(w,rx-2,ry-3,rx,ry-2);
      bordado(px-4,py-8,{t,n,m,v,l,w,b,c,g},
        '.nvvvvln..','.ncgcbbn..','.nllllmn..','.nnnnnnn..','.nmmnnmnn.',
        'nmvvntmmln','nmmnntnmmn','tttttttttt');
    };
    pie(talon,-1); pie(apoyo,1);
    // Nudo del obi al viento. El extremo tarda en seguir a la cadera.
    const vuelo = red(2 * Math.sin(fase - .9)) - (corre || golpe ? 6 : 0);
    pieza(b,[x-6,y+4],[x-15,y+6],[x-25,y+10+vuelo],[x-20,y+9+vuelo],
      [x-20,y+13+vuelo],[x-14,y+10],[x-6,y+9]);
    trazo(c,x-8,y+6,x-16,y+8,3);
    trazo(c,x-16,y+8,x-23,y+10+vuelo,2); trazo(u,x-9,y+5,x-15,y+6);
    trazo(g,x-19,y+8+red(vuelo*.55),x-18,y+10+red(vuelo*.63));
    // Dogi marfil con sombras malva, solapa cruzada, bordado y medalla de tierra.
    const bajo = Math.min(G - 5,y + 14);
    pieza(n,[x-9,y-7],[x+8,y-7],[x+11,y+1],[x+10,y+7],[x+13,bajo-1],[x+4,bajo],
      [x+2,bajo-2],[x+1,bajo],[x-13,bajo-1],[x-10,y+6]);
    pieza(l,[x-8,y-6],[x+7,y-6],[x+9,y+6],[x+11,bajo-2],[x+5,bajo-1],[x+3,y+10],
      [x,bajo-1],[x-12,bajo-2],[x-9,y+5]);
    pieza(v,[x-8,y-6],[x+5,y-5],[x+7,y+7],[x-8,y+7],[x-10,y]);
    pieza(w,[x-8,y-6],[x+1,y-5],[x+4,y+4],[x-7,y+5],[x-10,y-1]);
    pieza(v,[x-8,y+9],[x-1,y+8],[x-3,bajo-2],[x-10,bajo-2]);
    trazo(w,x-8,y+9,x-10,bajo-2,2);
    trazo(m,x+8,y-6,x+1,y+4,3); trazo(w,x+7,y-6,x,y+4,2);
    trazo(l,x-4,y-7,x+3,y+4,3); trazo(w,x-3,y-6,x+4,y+4,2);
    trazo(n,x-10,y+7,x+10,y+7,5);
    trazo(m,x-9,y+9,x-11,bajo-2); trazo(m,x+3,y+9,x+5,bajo-2);
    trazo(c,x-10,y+6,x+10,y+6,3); trazo(u,x-9,y+5,x+5,y+5);
    trazo(b,x-8,y+7,x+10,y+7);
    bordado(x-12,y+4,{t,b,c,u,g},'.tbbbt.','buucccb','bucbucb','.bcccb.','..tbt..');
    bordado(x-5,y-3,{a,o,g,w},'..aaa..','.owggo.','owgaggo','ogaaago','oggaggo','.oaaao.','..ooo..');
    // Fieltro oscuro en la oreja y pliegue de piel. Las orejas giran antes
    // que el flequillo al escuchar, bajan junto con las cejas al cargar.
    const atento = red(Math.sin(fase + .7)) - (carga || golpe ? 4 : f === 1 ? 6 : 0);
    const oreja = lado => {
      const ex = cx + lado * (15 - red(atento*.45)), ey = cy - 16 - atento + (lado === 1 ? 1 : 0);
      pieza(a,[cx+lado*4,cy-8],[ex-lado*2,ey],[ex+lado,ey],[ex,ey+7],[cx+lado*11,cy],[cx+lado*5,cy-2]);
      pieza(r,[cx+lado*6,cy-8],[ex,ey+1],[ex-lado,ey+7],[cx+lado*10,cy-2]);
      pieza(d,[cx+lado*7,cy-7],[ex-lado,ey+3],[ex-lado*2,ey+8],[cx+lado*10,cy-3]);
      trazo(e,ex-lado*2,ey+4,cx+lado*9,cy-6);
      trazo(h,ex-lado*3,ey+2,ex-lado*5,ey+4);
    };
    // Hachimaki. Dos cintas de distinta longitud responden en tiempos distintos.
    const cola = red(2*Math.sin(fase-.8)) + (corre || golpe ? -6 : 0);
    pieza(b,[cx-10,cy-8],[cx-19,cy-9],[cx-28,cy-5+cola],[cx-23,cy-5+cola],
      [cx-24,cy-2+cola],[cx-17,cy-5],[cx-10,cy-5]);
    trazo(c,cx-12,cy-7,cx-19,cy-7,3); trazo(c,cx-19,cy-7,cx-26,cy-5+cola,2);
    trazo(u,cx-15,cy-8,cx-20,cy-8);
    trazo(c,cx-11,cy-8,cx-18,cy+2+red(pulso),3); trazo(u,cx-15,cy-4,cx-19,cy+1+red(pulso));
    oreja(1);
    oval(a,cx,cy+1,13,12); oval(d,cx,cy,13,11); oval(s,cx-1,cy-1,12,10);
    oval(r,cx-2,cy-2,10.5,9);
    // Crin peinada hacia atrás, con mechones en punta y bandas de luz cobre.
    const mechon = red(Math.sin(fase - 1.2)) - (corre ? 2 : 0);
    pieza(a,[cx-11,cy-2],[cx-16,cy-9],[cx-9,cy-8],[cx-13+mechon,cy-14],
      [cx-3,cy-12],[cx-6+mechon,cy-16],[cx+4,cy-13],[cx+10,cy-8],[cx+7,cy-5],[cx-4,cy-5]);
    pieza(s,[cx-10+mechon,cy-13],[cx+2,cy-10],[cx+7,cy-7],[cx-6,cy-8]);
    pieza(r,[cx-4+mechon,cy-15],[cx+4,cy-12],[cx+8,cy-8],[cx+2,cy-11]);
    trazo(h,cx-2+mechon,cy-14,cx+3,cy-12);
    trazo(r,cx-9+mechon,cy-12,cx-4,cy-11);
    pieza(b,[cx-12,cy-8],[cx+2,cy-11],[cx+10,cy-9],[cx+12,cy-5],[cx+5,cy-7],[cx-10,cy-4]);
    trazo(c,cx-9,cy-7,cx+4,cy-9,3); trazo(c,cx+4,cy-9,cx+10,cy-7,2);
    trazo(u,cx-8,cy-8,cx+2,cy-10); trazo(g,cx-4,cy-7,cx-2,cy-8,2);
    oreja(-1);
    // Broche de sol de la cinta y mechas que rompen el borde de la crin.
    bordado(cx-11,cy-11,{t,b,o,g,w,c,u},'..ttt..','.toggo.','toowggo','tggbccg','togccb.','.toogt.','..ttt..');
    bordado(cx-18,cy-6,{a,d,s,r,h},'sss.....','.arrhhs.','..addrrs','....addd','..ssddda','.adrsdaa','..adshhs','....addd');
    bordado(cx-15,cy-3,{a,d,s,r,h},
      '...dhrrs..','..ahrhhsr.','.adsrrrrs.','adssdaads.',
      '.darhhrss.','..dsrrss..','.addaadd..','adshrrss..',
      '..dssssa..','...aaddds.','......adsr');
    // Cejas separadas del copete, pupilas de ámbar y bigotes crema.
    oval(s,cx+3,cy+1,8,6);
    oval(r,cx+3,cy,7.5,6);
    const hy = cy + 5 + Math.max(0,resopla) - (an === 'fidget' && (q.i === 3 || q.i === 4) ? 1 : 0);
    oval(d,cx+5,hy+1,8,6); oval(h,cx+5,hy,8,5.5);
    for (const lado of [-1,1]) {
      const ex = cx + (lado === -1 ? -1 : 8), ey = cy - 4;
      const ceja = ey - 2 + (an === 'idle' && lado === -1 && resopla < 0 ? 1 : 0);
      trazo(t,ex-lado,ceja+(f===4 ? 1 : 0),ex+lado*3,ceja+(f===1 ? 1 : 0),2);
      trazo(r,ex+lado,ceja-2,ex+lado*2,ceja-3);
      const ojos = { t, n, w, g, o };
      if (f === 1) bordado(ex-2,ey,ojos, 'tt...', '.ttt.', '..ttt', '.ttt.', 'tt...');
      else if (f === 2) bordado(ex-2,ey+1,ojos, '.ttt.', 'tt.tt', 't...t');
      else if (f === 3) bordado(ex-2,ey+2,ojos, 't...t', 'ttttt', '.nnn.');
      else if (f === 5) bordado(ex-3,ey,ojos, '.tttt.', 'twwwwt', 'twnnwt', 'twnnwt', 'twwwot', '.tttt.');
      else bordado(ex-2,ey,ojos, '.ttt.', 'twwnt', 'twntt', 'tnntt', 'tnoot', '.ngo.');
    }
    trazo(e,cx-4,cy+3,cx-2,cy+3);
    trazo(s,cx-6,cy+5,cx-4,cy+7);
    trazo(h,cx-5,cy+3,cx-3,cy+4);
    const hocico = {a,d,s,r,h,t,n,m,v,w,e,j};
    if (f===2 || f===4) bordado(cx+2,hy+2,hocico,'aaaaaaa','.attea.','..aeea.');
    else trazo(a,cx+3,hy+3,cx+8,hy+(f===1?4:2));
    bordado(cx+4,hy-4,hocico,'..aaaaaaa..','.ajhjjjjja.','ajjjjjjjjea','ajeaajeaaea','aeeateeaeea','aeeeeeeeesa','.dsssssssd.','...aaaaa...');
    bordado(cx-5,hy-4,hocico,'at.....','awt....','awta...','awhha..','avwwha.','.avwwha','..avvva','...aaa.');
    bordado(cx+12,hy-3,hocico,'...a.','..awa','..awa','.awva','awhv.','ava..','aa...');
    // Yari rígida. Punta, ángulo y vuelo de la cinta en cada pose.
    // Las dos pezuñas se calculan desde el asta, nunca al revés.
    const alza = -(q.armD || 0);
    let tx = X + 28, ty = G - 30 + vaiven + pulso - alza * 6, ang = -.49 + .025 * Math.sin(fase-.6) - alza * .24;
    let cinta = 4 + Math.round(1.5 * pulso);
    switch (q.an) {
      case 'wind': tx = X + 17; ty = G - 21; ang = -.1; cinta = 7; break;
      case 'strike': tx = X + 35; ty = G - 22; ang = -.035; cinta = 1; break;
      case 'follow': tx = X + 31; ty = G - 16; ang = .1; cinta = 5; break;
      case 'run': tx = X + 30 + paso * 2; ty = G - 24 + vaiven + paso * 2; ang = -.24 + paso * .06; cinta = 2 + paso; break;
      case 'cast': tx = X + 31; ty = G - 48; ang = -1.1; break;
      case 'win': tx = X + 27 + q.i * 2; ty = G - 50 + vaiven; ang = -1.32 + q.i * .06; break;
      case 'hurt': tx = X + 20; ty = G - 8; ang = .25; break;
      case 'ko': tx = X + 25; ty = G - 3; ang = .23; cinta = 2; break;
    }
    if (q.yari) {
      const [px, py, giro, borla] = q.yari;
      tx = X + px; ty = G + py; ang = giro; cinta = borla;
    }
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const asta = (d, lado = 0) => [tx - cs * d - sn * lado, ty - sn * d + cs * lado];
    const mano = (px,py) => bordado(px-3,py-3,{t,n,m,v,l},'.tttt.','tmmlmt','tmvnmt','tmnnnt','tnnmnt','.tttt.');
    const brazo = (lado,d) => {
      const [px,py] = asta(d), sx = x + lado*7, sy = y - 1 + resopla;
      const ex = lado < 0 ? px - 7 : (px+sx)/2, ey = Math.min(G-11, Math.max(y+4, py+(golpe?1:3)));
      tramo(n,sx,sy,ex,ey,4.4,4); tramo(n,ex,ey,px,py,4,3.4);
      tramo(l,sx,sy-1,ex,ey-1,3.8,3.3); tramo(v,ex,ey-1,px,py-1,3.3,3);
      tramo(w,sx-1,sy-2,ex-1,ey-2,2.5,2);
      trazo(l,sx-2,sy+1,sx,sy+2); trazo(v,sx-1,sy+2,sx,sy+3);
      tramo(w,ex-1,ey-2,px,py-2,2,1.5);
      const wx = px*.6+ex*.4, wy = py*.6+ey*.4;
      oval(b,wx,wy,3.3,3.8); oval(c,wx,wy-1,3.3,2.7); trazo(g,wx-2,wy-2,wx,wy-2);
    };
    // Al saludar sostiene la lanza con una mano y se lleva la otra a la cadera.
    const agarre = vertical ? [24] : [18,31];
    brazo(1,agarre[0]);
    if (vertical) {
      tramo(n,x-7,y-1,x-13,y+4,4.6,3.9); tramo(n,x-13,y+4,x-8,y+7,4);
      tramo(v,x-7,y-2,x-13,y+3,3.6); tramo(w,x-8,y-3,x-13,y+2,2.7);
      tramo(c,x-12,y+4,x-10,y+6,2.9); mano(x-7,y+6);
    } else brazo(-1,agarre[1]);
    // Sode de tres placas y cordón dorado en el hombro que queda a la vista.
    bordado(x-13,y-5+resopla,{t,b,u,c,g,o,w},
      '..tttttt.', '.tcguwucb','tucucccbb','tcgggggot','tbbbbbbtt',
      'tucucucbt','tcgggggot','.tbbbbbt.');
    // Regatón de latón y bisel de acero frío. El cordón rojo cae desde la virola.
    trazo(t,...asta(44),...asta(7),3);
    trazo(s,...asta(44),...asta(8),2); trazo(a,...asta(44),...asta(8));
    trazo(r,...asta(40,-.6),...asta(33,-.6)); trazo(o,...asta(25,-.6),...asta(20,-.6));
    for (const i of [43,13,10]) {
      trazo(o,...asta(i,-1),...asta(i,1),2); trazo(g,...asta(i,-1),...asta(i));
    }
    pieza(n,asta(11),asta(8,-3.6),asta(0),asta(8,3.6));
    pieza(HX('#85d4ee'),asta(10),asta(8,-2.6),asta(0));
    pieza(HX('#5371a6'),asta(10),asta(8,2.6),asta(0));
    trazo(w,...asta(9),...asta(0));
    trazo(w,...asta(8,-1),...asta(7,-1));
    pieza(b,asta(11),asta(15,cinta),asta(16,cinta+4),asta(14,cinta+2),asta(12,cinta+3),asta(12,cinta));
    trazo(c,...asta(11),...asta(14,cinta+1),2); trazo(u,...asta(11),...asta(13,cinta));
    trazo(g,...asta(11,-1),...asta(11,1));
    // Dos borlas en el nudo de la lanza. El cordón corto acompaña
    // la punta y el largo conserva un instante la dirección del impulso.
    const [nx,ny] = asta(12);
    trazo(b,nx,ny,nx-5,ny+cinta+4,2);
    trazo(u,nx-1,ny,nx-5,ny+cinta+2);
    trazo(g,nx-5,ny+cinta+1,nx-4,ny+cinta+2);
    bordado(nx-2,ny-2,{t,b,g,c,u},'.bbb.','bucub','bcccb','.bgc.','..b..');
    for (const i of agarre) mano(...asta(i));
  };

  // HONGO SOMBRA: sombrero morado con lunares rosados, cuerpo oscuro y ojos que brillan
  C.hongo = (p, q) => {
    const capa = ramp('#9534d7'), lunar = ramp('#ff94be'), pie = ramp('#5a438d');
    const piel = ramp('#aa83cc'), laminas = ramp('#ffaca8'), oro = ramp('#ffae42');
    const X = GX, G = GY, l = q.lean || 0, s = q.step || 0;
    const quieto = q.an === 'idle' || q.an === 'fidget';
    const b = quieto ? [0,-1,-1,-1,0,1,1,0][q.i || 0] : q.bob;
    const eco = quieto ? Math.round(Math.sin(q.sway || 0) * 1.6) : 0;
    const saluda = q.an === 'fidget' ? Math.round(-(q.armD || 0) * 5) : 0;
    const x = X + l, y = G - 17 + b;
    for (const k of [-1,1]) {
      const fx = X + k * (5 + s * 3);
      p.cap(X + k * 4, y + 7, fx, G - 3, 3, pie);
      p.ell(fx, G - 2.5, 4, 2.5, pie);
      p.line(fx - 2, G - 4, fx, G - 4, piel[4]);
    }
    p.cap(x - 6, y, x - 11, y + 4 - eco, 2.7, pie);
    p.rr(x - 8, y - 9, 17, 21, 7, piel);
    p.ell(x, y + 7, 7, 3, pie, { b: -.22 });
    p.line(x - 4, y + 8, x + 5, y + 8, laminas[4]);
    p.ell(x + 2, y + 8, 2, 2, oro);
    // El cuello de láminas se abre en los hombros.
    for (const d of [-1, 1]) {
      const u = x + d * 7;
      p.poly([[u, y - 6], [u + d * 7, y + 2 + d * eco], [u + d * 4, y + 1], [u + d * 2, y + 4]], capa);
      p.line(u, y - 4, u + d * 5, y + d * eco, lunar[3]);
    }
    // Máscara de sombra y dos pequeños colmillos.
    p.rr(x - 6, y - 4, 14, 8, 3, [44,21,73], { flat:1 });
    for (const dx of [-4,3]) {
      if (q.face === 1 || q.face === 3) p.line(x + dx, y, x + dx + 2, y + (q.face === 1 ? 1 : 0), WH);
      else {
        p.rr(x + dx, y - 2, 3, 5, 1, oro);
        p.line(x + dx, y - 1, x + dx + 1, y - 1, WH);
        p.set(x + dx + 1, y, EYE);
        if (q.face === 4) p.line(x + dx - 1, y - 3, x + dx + 2, y - 1, EYE);
      }
    }
    p.rr(x - 2, y + 3, 6, q.face === 2 ? 4 : 3, 1, EYE, {flat:1});
    p.set(x - 1, y + 3, WH); p.set(x + 2, y + 3, WH);
    const ax = x + 12 + (q.an === 'strike' ? 4 : 0), ay = y + 3 + eco - saluda;
    p.cap(x + 7, y + 1, ax, ay, 2.5, pie); p.ell(ax, ay, 2.5, 2.5, piel);
    // Sombrero firme, inclinado por el tallo. La borla sigue el movimiento un cuadro después.
    const cx = x + eco, cy = y - 12 + (q.an === 'wind' ? 2 : 0);
    p.ell(cx, cy + 3, 17, 4, laminas);
    for (let k = -3; k <= 3; k++) p.line(cx + k * 5, cy + 2, cx + k * 4, cy + 5, laminas[0]);
    // El sombrero tiene un reborde acampanado y una ramita con rocío.
    const hoja = ramp('#30bc93');
    // El sello queda centrado sobre la copa. Dejar libre la parte alta.
    const tx = cx - 12 + eco;
    p.cap(cx - 7,cy - 8,tx,cy - 13,1.5,hoja,{r1:1});
    for (const d of [-1, 1]) {
      const u = tx + d * 7, v = cy - 16 + d * eco * .5;
      p.poly([[tx,cy-13],[u-d*3,v-1],[u,v],[u-d*2,v+5],[tx,cy-12]],hoja);
      p.line(tx,cy-13,u-d,v+1,hoja[4]);
    }
    p.ell(tx-5,cy-11-eco*.5,2,2.5,oro);
    p.ell(cx, cy, 17, 13, capa, {clip: (xx,yy) => yy < cy + 2});
    p.rr(cx - 19, cy - 2, 38, 6, 3, capa);
    p.line(cx-17,cy-2,cx-9,cy-3,capa[4]);
    p.line(cx+8,cy+1,cx+17,cy+1,lunar[2]);
    p.line(cx - 15, cy + 2, cx + 15, cy + 2, capa[0]);
    p.line(cx - 14, cy + 1, cx + 4, cy + 1, lunar[4]);
    for (const [dx,dy,r] of [[-10,-4,3.2],[-2,-8,3],[7,-5,3.4],[13,-1,2],[-3,-2,1.6]]) {
      p.ell(cx + dx, cy + dy, r, r * .8, lunar);
      p.set(cx + dx - 1, cy + dy - 1, WH);
    }
    p.line(cx - 13, cy - 5, cx - 8, cy - 9, WH);
    const borla = cx - 14 + (quieto ? Math.round(Math.cos(q.sway || 0)*2) : 0);
    p.line(cx - 14, cy + 2, borla, cy + 7, oro[3]);
    p.ell(borla, cy + 8, 2.6, 2.6, oro);
    p.line(borla-1,cy+7,borla,cy+7,WH);
    p.line(borla+1,cy+9,borla+2,cy+9,oro[0]);
  };

  // JAGUAR SIN NOMBRE: jaguar con lianas y flores; las sombras lo tiñen de violeta
  C.jagu = (p, q) => { const E2 = K.rpgPx; if (E2.paintCat4) { const T = ['#2a1f55', .19]; const R = { fur: ramp('#ee9934', T), belly: ramp('#ffe2af', T), spot: ramp('#3a2418', T), nose: ramp('#d87a7a', T) }; const V = ramp('#1ab094', T), FL = ramp('#ff5067');
      return E2.paintCat4(p, q, GX - 2, GY, { R, jaguar: true, ear: 9, snout: 3.8, eye: [255, 226, 110], spots: [[-12, -20], [-7, -22], [-2, -21], [3, -22], [8, -21], [-9, -16], [0, -17], [6, -17], [12, -19]],
        extra: (p, q, X, G, hx, hy, b) => { for (let i = 0; i < 12; i++) { const x = X - 12 + i * 2.2, y = G - 24 + b + Math.sin(i * .9) * 1.6; if (p.a(x, y + 1)) p.set(x, y, V[i % 2 ? 2 : 3]); } p.cap(X + 6, G - 24 + b, X + 12, G - 19 + b, 1.1, V);
          p.line(X - 11, G - 24 + b, X + 4, G - 23 + b, V[1]);
          p.cap(X + 10, G - 22 + b, X + 14, G - 16 + b, 1.4, V);
          for (let j = 0; j < 3; j++) {
            const x = X - 11 + j * 6, y = G - 24 + b, tx = x - 4 + q.eco;
            p.poly([[x,y],[x-6,y-3],[tx,y-8+j%2*3],[x+1,y-6]], V);
            p.line(x, y, tx, y-6+j%2*3, V[4]);
          }
          for (const [fx,fy] of [[X-8,G-26+b],[X+13,G-17+b],[hx-6,hy-5]]) {
            for (const d of [-1,1]) {
              p.ell(fx+d*2,fy,1.8,1.5,FL);
              p.ell(fx,fy+d*2,1.5,1.8,FL);
            }
            p.ell(fx,fy,1.5,1.5,ramp('#ffcb37'));
          }
        }
      });
    }
    const T = ['#2a1f55', .58]; const R = { fur: ramp('#d9a23a', T), belly: ramp('#f2dcae', T), spot: ramp('#4a2a20', T), vine: ramp('#3f9a4a', T), flower: ramp('#f5d24a', ['#3a2a70', .35]), glow: [255, 236, 120], nose: ramp('#e7a39a', T) };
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
    // respirar: 8 cuadros, el torso baja despacio y sube (los pies quedan plantados); telas con su propia fase
    idle: (i) => ({ bob: [0, 0, 0, 1, 1, 1, 1, 0][i], step: 0, sway: i * .785 }),
    blink: () => ({ bob: 0, step: 0, sway: 0, face: 3 }),
    // gesto de vida (como los personajes de taberna que comen, platican y se acomodan): sube la mano o el arma, se inclina y sonríe
    fidget: (i) => ({ bob: [0, 0, -1, -1, -1, -1, 0, 0][i], step: 0, lean: [0, -1, -1, 0, 1, 1, .5, 0][i], armD: [0, -.5, -1, -1.15, -1, -1.15, -.6, 0][i], face: [0, 0, 2, 2, 2, 2, 0, 0][i], sway: i * .785 }),
    run: (i) => { const ph = i / 6 * Math.PI * 2; return { bob: Math.abs(Math.sin(ph)) > .6 ? -1 : 0, step: Math.sin(ph), lean: 2, arm: .4 + Math.sin(ph) * .4, sway: ph }; },
    sonkyo: () => ({ bob: 3, lean: 2, arm: 1.25, step: 1, face: 4 }),
    tachiai: () => ({ bob: 2, lean: 4, arm: .48, step: .8, face: 4, palma: true }),
    oshi: () => ({ bob: 0, lean: 4, arm: -.12, step: 1, face: 4, palma: true }),
    yotsu: () => ({ bob: 2, lean: 3, arm: .68, step: 1, face: 4 }),
    alza: () => ({ bob: 0, lean: -2, arm: .32, step: .7, face: 4, lift: 5 }),
    shiko: () => ({ bob: -2, lean: -4, arm: -.32, step: .6, face: 4, lift: 12 }),
    envaina: () => ({ bob: 1, lean: -1, arm: .94, face: 4, sheath: true }),
    amaga: () => ({ bob: 3, lean: -3, arm: .82, step: .4, face: 4, sheath: true }),
    guardiaBaja: () => ({ bob: 2, lean: 1, arm: 1.15, blade: -.38, step: .6, face: 4 }),
    revés: () => ({ bob: -1, lean: 3, arm: -.26, blade: -.38, step: .8, face: 4 }),
    estoca: () => ({ bob: 1, lean: 3, arm: .24, blade: -.38, step: .7, face: 4 }),
    wind: () => ({ bob: 1, lean: -2, arm: -2.2, blade: -.2, face: 4 }),
    strike: () => ({ bob: 0, lean: 4, arm: .2, blade: .6, step: .6, face: 4 }),
    follow: () => ({ bob: 1, lean: 3, arm: 1.1, blade: .9, step: .8, face: 4 }),
    hurt: () => ({ bob: 1, lean: -3, arm: 1.6, face: 1, step: -.3 }),
    cast: () => ({ bob: -1, lean: 0, arm: -1.5, blade: -.1, face: 2 }),
    win: (i) => ({ bob: [-2, -1][i], arm: -1.7, blade: -.2, face: 2, step: 0 }),
    ko: () => ({ bob: 1, face: 1, arm: 1.5 })
  };
  const ANIMS = { idle: 8, blink: 1, fidget: 8, run: 6, wind: 1, strike: 1, follow: 1, hurt: 1, cast: 1, win: 2, ko: 1 };
  // Cada entrada termina en el milisegundo indicado. Después queda el cuadro
  // estable de la pose. La pausa y el breve alto de impacto gobiernan el reloj.
  // Los cambios de apoyo están dibujados. Ninguno estira la figura completa.
  const tecnicas = {
    kaito: {
      wind: [
        [65, { lean: 0, bob: 1, step: .25, katana: [10, 12, -.41], sway: 1.2 }],
        [145, { lean: -1, bob: 2, step: .4, katana: [-16, 8, -1.73], sway: 2 }]
      ],
      strike: [
        [54, { lean: 3, bob: -1, step: .55, katana: [9, 7, -.14], grito: true, sway: 2.2 }],
        [112, { lean: 4, step: .6, katana: [8, 7, .25], grito: true, sway: 3 }]
      ],
      follow: [
        [75, { lean: 4, bob: 2, katana: [9, 13, .68], sway: 3.7 }],
        [153, { lean: 3, bob: 2, katana: [7, 16, .91], inclina: 1, sway: 4.2 }]
      ],
      hurt: [
        [58, { lean: -1, bob: 0, face: 5, katana: [7, 12, -.35] }],
        [158, { lean: -5, bob: 2, katana: [3, 14, .1], sway: 3.5 }]
      ],
      cast: [
        [84, { lean: -2, bob: 2, katana: [-16, 11, -1.9], face: 3 }],
        [175, { lean: -1, bob: 0, katana: [-17, 5, -1.93], face: 4, sway: 2 }]
      ],
      envaina: [[115, { lean: 0, bob: 0, katana: [8, 12, -.2], sway: 1.6 }]],
      amaga: [[145, { lean: -2, bob: 2, step: .3, katana: [5, 12, -.2], inclina: 1 }]],
      estoca: [[82, { lean: 4, bob: 0, step: 1, katana: [8, 8, -.08], grito: true, sway: 3 }]],
      guardiaBaja: [[91, { lean: 2, bob: 2, katana: [7, 15, .69], sway: 2.6 }]],
      revés: [[71, { lean: 3, bob: 0, katana: [9, 10, -.32], grito: true, sway: 3.5 }]]
    },
    zumian: {
      sonkyo: [
        [58, { bob: 1, lean: 1, step: .65, delante: [17, 3], detras: [-13, 4] }],
        [116, { bob: 2, lean: 1, delante: [16, 7], detras: [-15, 8], sway: 1.2 }]
      ],
      tachiai: [[54, { lean: 2, bob: 3, delante: [18, 1], detras: [-6, 1], inclina: 1 }]],
      oshi: [
        [62, { lean: 5, bob: 1, delante: [25, -5], detras: [-6, 1], grito: true, sway: 1.7 }],
        [124, { lean: 5, bob: 0, delante: [25, -8], detras: [-8, 1], grito: true, sway: 3.3 }]
      ],
      yotsu: [[95, { lean: 4, bob: 1, delante: [24, -3], detras: [-3, 1], grito: true }]],
      alza: [[58, { lift: 3, bob: 1, lean: -1, delante: [15, -1], detras: [-14, 2] }]],
      shiko: [
        [74, { lift: 9, lean: -3, bob: -1, sway: 1.6 }],
        [165, { lift: 14, lean: -5, bob: -2, grito: true, sway: 2.3 }]
      ],
      wind: [[115, { bob: 2, lean: -1, delante: [19, -3], detras: [-5, 0], sway: 2 }]],
      strike: [[95, { lean: 5, bob: 1, delante: [25, -5], grito: true, sway: 2 }]],
      follow: [[106, { lean: 4, bob: 2, delante: [22, 0], detras: [-7, 1], sway: 3 }]],
      hurt: [
        [60, { lean: -1, bob: 0, face: 5, delante: [19, -5], detras: [-3, -1] }],
        [180, { lean: -5, bob: 2, delante: [14, 3], detras: [-10, 2], sway: 2 }]
      ],
      cast: [
        [75, { bob: 3, face: 3, delante: [17, 3], detras: [-17, 3] }],
        [159, { bob: 0, face: 4, delante: [20, -9], detras: [-20, -9], sway: 4 }]
      ]
    },
    ino: {
      wind: [
        [66, { lean: 0, bob: -2, step: .3, yari: [25, -26, -.28, 4] }],
        [152, { lean: -1, bob: 0, yari: [20, -22, -.16, 6], sway: 1.3 }]
      ],
      strike: [
        [57, { lean: 3, bob: 0, yari: [33, -22, -.06, -1], sway: 2.4 }],
        [100, { lean: 5, bob: -1, yari: [35, -23, -.075, 0], sway: 2.8 }]
      ],
      follow: [
        [95, { lean: 4, bob: 2, yari: [34, -20, .04, 2], sway: 2.8 }],
        [172, { lean: 4, bob: 2, yari: [32, -17, .07, 4], sway: 4.2 }]
      ],
      hurt: [
        [65, { lean: -1, face: 5, yari: [27, -23, -.11, 7] }],
        [180, { lean: -3, bob: 2, yari: [21, -14, .15, 7], sway: 3 }]
      ],
      cast: [
        [92, { lean: -1, bob: 2, face: 3, yari: [33, -35, -.75, 3] }],
        [181, { lean: 0, bob: 0, face: 4, yari: [32, -43, -.96, 5], sway: 2 }]
      ]
    }
  };
  const pintarCuadro = (id, an, i, glow, postura) => {
    const p = new Px(FW, FH);
    p.personaje(id === 'jagu' || id === 'hongo');
    const q = Object.assign({ an, i, bob: 0, step: 0, lean: 0, face: 0 }, POSES[an](i), postura);
    if (id === 'hongo' && an === 'idle') q.squash = q.bob;
    if (id === 'hongo' && an === 'wind') q.squash = 2;
    C[id](p, q);
    p.polish();
    p.outline([22, 12, 34], .86, glow);
    const cv = p.canvas();
    // Silueta para el destello y el contorno de selección del mismo instante.
    const w = document.createElement('canvas');
    w.width = FW; w.height = FH;
    const g = w.getContext('2d');
    g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff'; g.fillRect(0, 0, FW, FH);
    return { cv, white: w };
  };
  // Los cuadros adicionales se conservan solo si se ha usado esa técnica.
  // El mapa y los retratos siguen usando las series originales de sprite().
  const extras = new WeakMap();
  const hitosMarciales = (id, an) => tecnicas[id]?.[an]?.map(([fin]) => fin) || [];
  const cuadroMarcial = (id, an, ms) => {
    const pasos = tecnicas[id]?.[an];
    if (!pasos) return;
    for (const [fin, gesto] of pasos) {
      if (ms >= fin) continue;
      let cuadro = extras.get(gesto);
      if (!cuadro) {
        cuadro = pintarCuadro(id, an, 0, null, gesto);
        extras.set(gesto, cuadro);
      }
      return cuadro;
    }
  };
  const SPR = {};
  const sprite = (id, opts = {}) => { if (SPR[id]) return SPR[id]; const out = {};
    const anims = id === 'zumian'
      ? { ...ANIMS, sonkyo: 1, tachiai: 1, oshi: 1, yotsu: 1, alza: 1, shiko: 1 }
      : id === 'kaito' ? { ...ANIMS, envaina: 1, amaga: 1, estoca: 1, guardiaBaja: 1, revés: 1 } : ANIMS;
    for (const [an, n] of Object.entries(anims)) {
      out[an] = [];
      for (let i = 0; i < n; i++) out[an].push(pintarCuadro(id, an, i, opts.glow));
    }
    return (SPR[id] = out); };
  // Miniaturas de turno dibujadas directamente en 26 × 24. Reducir el
  // sprite de batalla a ese tamaño hacía desaparecer ojos y colmillos.
  const retratosDojo = {
    kaito: [
      '..wGGg.............Ggg',
      '...Gg......G.......Go',
      '...Gg....kgGgk.....go',
      '...GG.krLLRgLRRrd.gg',
      '...GggRLrrRrdrLRrggo',
      '..rLGgoRrrrdrrrGGgo',
      '.rLRrGggobgGgbggobRr',
      '.RRrdkgggGwwGgobkrRr',
      '.rrrdgggGgRrgGgggggrd',
      '.dkGgogobgGgobrrrrrrgk',
      '.rGoggbkRLLLPPPLLRRRrrd',
      '.dbggbknkkttsttststtttk',
      '.Rrokkinikshhffhknhhsd',
      '.rrdkknkshkkhhhhhkkhfd',
      'ggrdkkkshfhfhhhhhffhfs',
      'RRrdktksfkkkhhhhkkkhfs',
      'rrrknstfhkwkhhhhkwkhfs',
      'ggokntkfhokkhffhkokffs',
      'RRrdknftsccfffhfffccft',
      'ggobkknktsffbffbfffft',
      'kkkk.knkktsffbbfffst',
      '......kkkdttssssst'
    ],
    zumian: [
      '.......knvvvink',
      '......kivviinnnk',
      '......kinnnnnnnk',
      '.......kkagggkk',
      '.....knivviiniink',
      '....kivinnknnnnnink',
      '...ivinnknnkkkttnnnk',
      '..ivinksfknnhhhhsstnk',
      '.iinnsfhhhsnkhhhhffst',
      '.nnksfhhhhhfhhhhhhhhfs',
      '.nnkfhkkkhhhhhhhkkkhfs',
      '.nksfkhhhkhhhhhkhhhkfs',
      '.nkshhhhhhhhhhhhhhhhfs',
      'tstkfhkkkhhhhhhhkkkhfs',
      'tfskhhkwkhhhhhhhkwkhfs',
      'tssfhhknkhhhhshhknkhfs',
      '.tsfcccnffffshfffncccs',
      '..tscccfhkkkkkkhffccfs',
      '..tsffhhhkwkkwkhhfffs',
      '...tsfffhfkcskhffffs',
      '....ttssfffttffffst',
      '......ttsssssssst'
    ],
    ino: [
      'bggb...bo......b..bggo',
      'goLggobbggooooobbggLLo',
      'obbbgrbobGgggbbgoobLrb',
      'obccboogooooooogobccrb',
      '.brboggLLLLLLRRRrrbrrb',
      '..bGgbrrRRRRRgggrrdbrb',
      '..goGGgddrddggobdbbbob',
      '..bggggbogoooooooggoob',
      '.bogobokkGggggggGkkkob',
      'bggboookkkgggghhkkkgob',
      '.bobooohwkhhhhhhkwkhgb',
      'bogbooohkkhhhhhhkkkhgb',
      '.booooghgghhhttttttttb',
      'boobwhhghhhhtLfccccccct',
      '.boowwhhhhhhtccbbccbbct',
      '.booawwhhhhhtcctbcctbct',
      '..bovawwhhhhtcccccccct',
      '..bboovvhhhhhsttttttt',
      '...bbboohhhbrrrhhhsb',
      '....bbboohhhbbhhhst',
      '......bbbooooooobt',
      '........bbbbbbbb'
    ]
  };
  const portraitOf = id => {
    const filas = retratosDojo[id];
    if (filas) {
      const p = new Px(26,24);
      const tintas = id === 'ino' ? { ...laca, g: [227,139,74], o: [156,78,59], b: [86,38,55] } : laca;
      pincelDojo(p).bordado(2, 1, tintas, ...filas);
      p.outline([22,12,34],.86);
      return p.canvas();
    }
    const s = sprite(id).idle[0].cv, c = document.createElement('canvas');
    c.width = 26; c.height = 24;
    c.getContext('2d').drawImage(s, GX - 13, GY - 40, 26, 24, 0, 0, 26, 24);
    return c;
  };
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
  const { setTimeout } = K.rpgPausa;
  const SX = { slash: () => { noise(.12, .09, 2500); tone(900, .08, 'triangle', .04, .5); }, hit: (big) => { noise(.15, big ? .16 : .1, 300); tone(big ? 110 : 160, .14, 'square', .07, .4); }, step: () => noise(.03, .025, 1500), sel: () => { tone(660, .05, 'square', .035); setTimeout(() => tone(990, .06, 'square', .03), 45); }, ok: () => { tone(784, .07, 'square', .04); setTimeout(() => tone(1175, .1, 'square', .04), 70); }, ko: () => tone(300, .5, 'sawtooth', .05, .2), win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .18, 'square', .045), i * 110)), guard: () => { tone(1400, .12, 'triangle', .05, .7); }, spore: () => noise(.3, .05, 1200) };

  const registrarTecnica = (id, secuencia) => { tecnicas[id] = secuencia; };
  const tieneTecnica = id => !!tecnicas[id];
  K.rpgPx = { sprite, registrarTecnica, tieneTecnica, cuadroMarcial, hitosMarciales, Px, ramp, HX, mix, clamp, rnd, hash, sr, BAYER, C, POSES, ANIMS, FW, FH, GX, GY, eyeX, portraitOf, sceneBosque, drawNum, SX, tone, noise, ac };
})();
