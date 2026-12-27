// Kotodama RPG · mapa del mundo en pixel art (pedido de Mario 2026-12-20).
// Solo el héroe principal camina por el mapa, grande como los árboles y los templos.
// Viento que mece árboles y bambú, hojas y pétalos que caen, sombras de nubes, agua que brilla,
// minimapa con brújula, sombras que te persiguen (pelea con transición épica) y ciudades que se
// abren a escala normal para recorrerlas (rpg-mapa-ciudad.js). Usa el pintor K.rpgPx (rpg-pixel.js).
// K.rpgMapa.open(opts) → promesa que se cumple al salir. opts: { lugar:'hoshimura'|'gion'..., battle(o)→promesa{win} }
(function () {
  const { requestAnimationFrame, cancelAnimationFrame, performance, setTimeout, clearTimeout } = window.K?.rpgPausa || window;
  const pausada = () => !!window.K?.rpgPausa?.pausada;
  const K = window.K || (window.K = {});
  const RP = () => K.rpgPx;
  // ------------------------------------------------------------------ utilidades
  const HX = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const css = (c, a) => a == null ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sr = (seed) => { seed = (Math.abs(seed | 0) % 2147483646) + 1; return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; };
  const vn = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const o = s * 1013; const a = hash(xi + o, yi), b = hash(xi + 1 + o, yi), c = hash(xi + o, yi + 1), d = hash(xi + 1 + o, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, s = 0) => vn(x, y, s) * .55 + vn(x * 2.03, y * 2.03, s + 7) * .3 + vn(x * 4.1, y * 4.1, s + 13) * .15;
  const inPoly = (pts, px, py) => { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins; } return ins; };
  const H = { HX, mix, clamp, rnd, css, bay, hash, sr, vn, fbm, inPoly };

  // ------------------------------------------------------------------ sprites (pintados con K.rpgPx.Px)
  // cb = fila donde termina la copa: lo de arriba se mece con el viento, lo de abajo (tronco) no.
  const flatFix = (p) => { ['rr', 'ell', 'poly', 'cap'].forEach(m => { const f = p[m].bind(p); p[m] = (...a) => { const o = a[a.length - 1]; const ri = a.findIndex(v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number' && v.length === 5); if (o && !Array.isArray(o) && o.flat && ri >= 0) a[ri] = a[ri][3]; return f(...a); }; }); return p; };
  const mkSpr = (w, h, fn, o = {}) => { const p = flatFix(new (RP().Px)(w, h)); fn(p); if (o.outline !== false) p.outline(o.dark || [24, 16, 30], o.k == null ? .68 : o.k); const cv = p.canvas(); return { cv, w, h, ax: o.ax == null ? Math.round(w / 2) : o.ax, ay: o.ay == null ? h - 2 : o.ay, cb: o.cb || 0 }; };
  const ramp = (h, k) => RP().ramp(h, k);
  const paleta = s => s.split(' ').map(c => HX('#' + c));
  const bosque = {
    broad: paleta('182b40 16444b 176254 2c8651 68ab48 a5ca47 e4e467'),
    sakura: paleta('422544 70305a a7466c d35c87 f48ba2 ffbdbe fff0d3'),
    momiji: paleta('401f45 71233f a32e32 ce4122 f36622 ffa32b ffee7d'),
    pine: paleta('142338 133646 164d4c 1c6956 419357 83b95c d3d777'),
    cedro: paleta('101f36 133346 15484b 1d6555 328863 79a954 cedd78'),
    oscuro: paleta('121631 182343 1b3652 154658 286265 429281 85c798'),
    madera: paleta('24192e 372032 552d39 86413b b55e3e e9924d edc566')
  };
  // Manchas de hojas superpuestas en varios planos de luz, con un borde de hojas sueltas.
  const follaje = (p, r, R, x, y, w, h, luz) => {
    const flat = { flat: 1 };
    p.ell(x, y, w * .92, h * .88, R[luz - 1], flat);
    for (let i = 0; i < w * 2.1; i++) {
      const a = i * 2.4, d = Math.sqrt(r()), u = d * Math.cos(a), v = d * Math.sin(a);
      const X = x + u * w, Y = y + v * h, radio = w * (.12 + r() * .19);
      const k = clamp(Math.round(luz - v * 1.5 - u * .67 - r() * .7), 0, 5);
      p.ell(X, Y, radio, radio * .62, R[k], flat);
      for (let j = 0; j < 3; j++) {
        const xx = X + (r() - .5) * radio * 2, yy = Y - r() * radio * .85;
        p.line(xx - 1, yy + 1, xx + radio * .25, yy, R[k + 1]);
      }
    }
  };
  // Las bifurcaciones y las raíces nacen en el centro de la misma base en ambas escalas.
  const arbol = (seed, tipo, w, h, tonos) => mkSpr(w, h, p => {
    const r = sr(seed * 1319 + 1471), R = tonos || bosque[tipo] || bosque.broad;
    const pin = tipo === 'pine', lado = seed % 2 ? 1 : -1, B = bosque.madera;
    const X = x => (.5 + x * lado / 60) * w, Y = y => h - 3 + y * h / 64;
    const rama = (x, y, u, v, g) => {
      const ancho = Math.max(1, Math.round(g * w / 60));
      p.line(X(x), Y(y), X(u), Y(v), B[0], ancho + 1);
      p.line(X(x) - 1, Y(y), X(u) - 1, Y(v), B[2], ancho);
      p.line(X(x) - ancho * .4, Y(y), X(u) - ancho * .4, Y(v), B[4], Math.ceil(ancho / 4));
      if (w>100) {
        const r2=sr(211*seed+v*91);
        for (let i=0;i<ancho;i++) {
          const a=r2()*.7, b=a+r2()*.36, dx=(r2()-.5)*ancho;
          p.line(X(x+(u-x)*a)+dx,Y(y+(v-y)*a),X(x+(u-x)*b)+dx-1,Y(y+(v-y)*b),B[dx<0 ? 3 : 1],2);
        }
      }
    };
    rama(0, -4, -10, 0, 2); rama(1, -5, 10, -1, 2);
    rama(0, -2, 3, -15, 6); rama(3, -16, -4, -26, 5); rama(-4, -26, 1, -45, 3);
    rama(2, -17, 16, -23, 3); rama(16, -23, 20, -32, 2);
    rama(-3, -24, -15, -30, 3); rama(-15, -30, -19, -39, 2);
    const grupos = pin ? [[-15,-33,10,5,2],[16,-27,10,5,2],[-1,-39,11,6,3],[10,-47,9,5,3],[0,-52,12,5,4]]
      : [[0,-34,16,11,2],[-16,-34,9,7,2],[17,-30,9,7,2],[13,-40,10,7,3],
         [-5,-32,11,6,2],[-13,-43,11,7,3],[5,-48,12,8,3],[-5,-51,11,6,4],[1,-40,11,6,3]];
    for (const [x,y,an,al,l] of grupos) {
      follaje(p,r,R,X(x + r()*3 - 1.5),Y(y + r()*5 - 2),an*w/60,al*h/64,l);
    }
    // Musgo entre las raíces.
    for (let j=0;j<18;j++) p.ell(X(r()*18-9),Y(-r()*4),w*.026,h*.012,bosque.broad[1+(r()*4|0)],{flat:1});
  }, { cb: Math.floor(h * .65), k: .42 });
  const cedro = (seed, w, h, oscuro = false) => mkSpr(w,h,p => {
    const r = sr(seed*2717+71), R = oscuro ? bosque.oscuro : bosque.cedro, B = bosque.madera;
    const cx = w/2, base = h-3, alto = h*(.75 + r()*.19), punta = base-alto;
    const grosor = Math.round(w*.065);
    for (let i=-grosor;i<=grosor;i++) {
      const c = i < -grosor*.5 ? B[4] : B[1+(r()*2|0)];
      p.line(cx+i,base,cx+i*.6,punta+alto*.37,c);
      p.line(cx+i,base-h*.1,cx+i*2.4,base,c,Math.max(1,grosor>>1));
    }
    // Cada rama cae por su peso y termina en grupos de agujas ascendentes.
    const n = w<50 ? 8 : 11, paso = alto*.75/n;
    for (let j=n;j>0;j--) {
      const y = punta + (j-1)*paso, radio = w*(.09+.36*j/n);
      for (const s of [-1,1]) {
        const largo = radio*(.65+r()*.35), caida = paso*(.6+r()*.56);
        for (let i=Math.ceil(largo);i>=0;i--) {
          const t = i/largo, x = cx+s*i, yy = y + caida*t + r()*paso*.3;
          const puntaRama = yy + (1-t*.45)*paso*(1.3+r()*.5);
          const k = clamp(Math.floor((s<0 ? 3.6 : 2.5) + r() + t - j/n*1.7),1,5);
          p.line(x,yy,x,puntaRama,R[Math.max(0,k-2)]);
          p.line(x,yy,x,yy+(puntaRama-yy)*.63,R[k-1]);
          p.line(x,yy,x+s*Math.max(1,w*.017),yy+paso*.38,R[k]);
          if (r()>.76) p.line(x,yy,x+s,yy-paso*.23,R[k+1]);
        }
      }
    }
    p.line(cx,punta+paso,cx,punta-paso*.4,R[4]);
  }, {cb:Math.floor(h*.8), k:.38});
  const arbusto = (seed, w, h) => mkSpr(w,h,p => {
    const r = sr(seed*179+1273), flor = paleta('ff908b 87c3fc fff8c9 ffc13c ee8cee')[seed%5];
    for (const [x,y,l] of [[.24,.64,2],[.5,.36,3],[.75,.58,3],[.49,.73,2]]) {
      follaje(p,r,bosque.broad,x*w,y*h,w*.18,h*.21,l);
      if (seed%2 || w>30) for (let i=0;i<w/20;i++) {
        const X=(x+r()*.22-.11)*w, Y=(y+r()*.25-.21)*h;
        p.line(X-1,Y+1,X+1,Y+1,bosque.broad[1],2);
        p.line(X-1,Y,X+1,Y,flor); p.set(X,Y-1,[255,244,189]);
      }
    }
  },{k:.36});
  const ART = {
    arbol, arbusto, cedro,
    cedar: seed => cedro(seed,34,80,seed>=20),
    broad: (seed,pal) => arbol(seed,'broad',54,60,pal && ramp(pal).concat([[212,224,138],[247,242,167]])),
    sakura: seed => arbol(seed,'sakura',56,60),
    momiji: seed => arbol(seed,'momiji',54,60),
    pine: seed => arbol(seed,'pine',56,54),
    bush: seed => arbusto(seed,26,16),
    bamboo(seed) {
      const r = sr(seed * 281 + 1473), R = bosque.broad;
      return mkSpr(40,92,p => {
        for (let i=0;i<5;i++) {
          const x = 7+i*6, top = 6+r()*27, lean = (r()-.5)*8;
          const X = y => x+lean*((89-y)/(89-top))**2;
          for (let y=89;y>top;y--) {
            const nudo = (y+i*3)%14, n = i%2 ? 1 : 0;
            p.set(X(y),y,R[nudo ? n+3 : 1]); p.set(X(y)+1,y,R[nudo ? n+2 : 0]);
            if (nudo===1) p.line(X(y)-1,y,X(y)+1,y,R[5]);
          }
          for (let j=0;j<4;j++) {
            const y = top+j*9, u = X(y), d = r()<.5 ? -1 : 1;
            for (let k=0;k<4;k++) {
              const Y = y+k*2, a = u+d*(2+k), c = R[(j===0 ? 3 : 1)+(r()*3|0)];
              p.line(u,Y,a,Y-3,c,2); p.line(a,Y-3,a+d*3,Y-2,c);
            }
          }
        }
      }, {cb:86,k:.35});
    },
    rock(seed) {
      const R = paleta('2a2540 493956 67607a 978596 c4ac99 f9d491');
      return mkSpr(22,14,p => {
        const v = seed%3, f = {flat:1};
        p.poly([[1,10],[5,5],[11,2+v],[16,4],[20,10],[17,12],[6,12]],R[1],f);
        p.poly([[1,10],[5,5],[11,2+v],[16,4],[13,9],[6,11]],R[3],f);
        p.poly([[5,5],[11,2+v],[16,4],[10,6]],R[4],f);
        p.line(4,6,8,4,R[5]); p.line(15,6,17,10,R[2],2);
        p.line(3,10,6,9,bosque.broad[3],2); p.line(4,9,6,8,bosque.broad[5]);
      },{k:.5});
    },
    // montaña: caras iluminada/sombra, cañadas verticales, nieve en vetas y pie irregular con pinitos
    mountain(seed, w, h, snow = .32, cols, fuji) { const r = sr(seed * 7919 + 1); const pk = fuji ? [[w / 2, 0]] : [[w * (.35 + r() * .3), 0]]; if (!fuji && r() < .75) pk.push([w * (r() < .5 ? .18 : .8), h * (.22 + r() * .2)]);
      const top = (x) => { if (fuji) { const dx = Math.abs(x - w / 2) / (w / 2); return h * (.05 + Math.pow(dx, 1.5) * .95) + (dx < .06 ? 3 : 0) + fbm(x * .08, 1, 9) * 3; } let y = 1e9; pk.forEach(([px, py]) => { y = Math.min(y, py + Math.abs(x - px) * (h / (w * .5)) * (1.05 + .22 * Math.sin(x * .07 + seed))); }); y += (fbm(x * .07, seed, 3) - .5) * 10; const e = Math.min(x, w - 1 - x) / (w * .2); return Math.max(y, e < 1 ? h * (1 - e) * .9 : 0); };
      const C = cols || (fuji ? { lit: ramp('#8494d4'), sh: ramp('#4e4e94'), snow: HX('#f4f6ff'), snowSh: HX('#b4c0ec') } : { lit: ramp(['#a08ab0', '#9a92a8', '#a49488'][seed % 3]), sh: ramp(['#5a4e7e', '#56587a', '#5e5070'][seed % 3]), snow: HX('#f4f6ff'), snowSh: HX('#b8c4ec') });
      const PIN = ramp('#2e5a40'), PIN2 = ramp('#3e6e48');
      return mkSpr(w + 4, h + 4, (p) => { const ridge = Array.from({ length: w }, (_, x) => top(x)); const pkx = pk.map(q => q[0]);
        for (let x = 0; x < w; x++) { const ty = Math.max(1, ridge[x]); const sl = (ridge[Math.min(w - 1, x + 2)] - ridge[Math.max(0, x - 2)]); const bot = h - 2 - fbm(x * .05, seed, 6) * 16;
          for (let y = Math.floor(ty); y < bot; y++) { const d = y - ty, k = y / h; const n = fbm(x * .11, y * .11, seed); const gully = fbm(x * .09 + y * .01, y * .02, seed + 3); const near = pkx.reduce((m, q) => Math.abs(x - q) < Math.abs(m - x) ? q : m, pkx[0]);
            const lit = sl < 0 || (x < near && Math.abs(sl) < 1); const R = lit ? C.lit : C.sh;
            let i = clamp(Math.floor((lit ? 3.3 : 1.7) - k * 1.5 + (n - .5) * 2 + bay(x, y) * .8 - (gully > .63 ? 1 : 0) + (gully < .36 ? .7 : 0)), 0, 4); let c = R[i];
            if (d < 1.2 && lit) c = R[4];
            const sl2 = snow + Math.sin(x * .3 + n * 5) * .06 + (gully - .5) * .25; if (k < sl2) c = lit ? (d < 1.5 ? [255, 255, 255] : (gully > .6 ? C.snowSh : C.snow)) : (gully > .62 ? mix(C.snowSh, C.sh[2], .3) : C.snowSh);
            if (y > bot - 10 - n * 8) { const fi = clamp(Math.floor(1.5 + n * 2 + bay(x, y) - (bot - y) * .05), 0, 4); c = mix(c, PIN[fi], clamp((y - (bot - 18)) / 14, 0, .85)); }
            p.set(x + 2, y + 2, c); } }
        // pinitos al pie
        for (let i = 0; i < w / 5; i++) { const x = 2 + r() * (w - 4), b2 = h - 2 - fbm(x * .05, seed, 6) * 16 + 2 + r() * 3, th = 5 + r() * 5; const R = r() < .5 ? PIN : PIN2; p.poly([[x - th * .45 + 2, b2 + 2], [x + th * .45 + 2, b2 + 2], [x + 2, b2 - th + 2]], R); } }, { cb: 0, k: .5 }); },
    fuji(w, h) { return ART.mountain(99, w, h, .36, null, true); }
  };

  // ------------------------------------------------------------------ techos y edificios en miniatura (mapa del mundo)
  // techo japonés con aleros que se levantan (sori), tejas en columnas y cumbrera
  const roof = (p, cx, y, w, h, R, o = {}) => { const s = o.sori == null ? Math.max(2, h * .28) : o.sori; const pts = [[cx - w / 2, y + h - s], [cx - w / 2 + s * 1.4, y + h], [cx + w / 2 - s * 1.4, y + h], [cx + w / 2, y + h - s], [cx + w * .3, y + h * .42], [cx + w * (o.top || .2), y], [cx - w * (o.top || .2), y], [cx - w * .3, y + h * .42]];
    let x0 = cx - w / 2 - 1, x1 = cx + w / 2 + 1; for (let j = Math.floor(y); j <= y + h; j++) for (let i = Math.floor(x0); i <= x1; i++) { if (!inPoly(pts, i + .5, j + .5)) continue; const k = (j - y) / h; let c = R[k < .45 ? 3 : 2]; if (((i - Math.floor(cx)) % (o.col || 3)) === 0) c = R[k < .45 ? 2 : 1]; if (j >= y + h - 1) c = R[4]; if (j <= y + 1) c = R[1]; p.set(i, j, c); }
    if (o.ridge) { p.rr(cx - w * (o.top || .2) - 1, y - 2, w * 2 * (o.top || .2) + 2, 3, 1, o.ridge, { flat: 1 }); } return pts; };
  const MINI = {
    // Gion: muralla blanca, casas, sala principal, pagoda de cinco pisos y puerta roja
    gion() { const w = 184, h = 136; const TILE = ramp('#4a4e68'), WALL = ramp('#f2ece0'), RED = ramp('#d23a2e'), WOOD = ramp('#6a4232'), GOLD = ramp('#e8b84a'), PINK = ramp('#f4a7c6'), DK = ramp('#2a2236');
      return mkSpr(w, h, (p) => { const r = sr(77);
        // árboles del fondo
        for (let i = 0; i < 14; i++) p.ell(8 + i * 12.5 + r() * 4, 40 + r() * 8, 9, 8, ramp('#3e7a48'));
        // sala principal (hondō)
        p.rr(54, 58, 76, 26, 1, WOOD); for (let i = 0; i < 9; i++) p.rr(56 + i * 8.4, 60, 2, 24, 0, RED, { flat: 1 }); p.rr(60, 66, 64, 14, 0, DK[1], { flat: 1 }); for (let i = 0; i < 8; i++) p.rr(62 + i * 8, 67, 5, 12, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 });
        roof(p, 92, 26, 104, 34, TILE, { ridge: TILE[1], col: 3 }); p.rr(86, 20, 12, 5, 1, GOLD); p.set(41, 54, GOLD[4]); p.set(143, 54, GOLD[4]);
        // pagoda
        const px = 158; p.rr(px - 1, 2, 2, 14, 0, GOLD, { flat: 1 }); for (let k = 0; k < 6; k++) p.ell(px, 4 + k * 2, 1.6, .8, GOLD[4], { flat: 1 });
        for (let f = 0; f < 5; f++) { const y = 74 - f * 13, ww = 30 - f * 3.4; p.rr(px - ww * .32, y - 6, ww * .64, 7, 0, RED); roof(p, px, y - 13, ww, 8, TILE, { sori: 3, top: .12 }); }
        // casas a los lados
        [[20, 72], [40, 86], [146, 92], [170, 80], [22, 98]].forEach(([x, y], i) => { p.rr(x - 12, y, 24, 14, 0, i % 2 ? WALL : mix(WOOD[3], WALL[3], .4).concat ? WALL : WALL); p.rr(x - 9, y + 4, 6, 9, 0, WOOD[1], { flat: 1 }); p.rr(x + 2, y + 4, 7, 5, 0, DK[2], { flat: 1 }); roof(p, x, y - 11, 32, 13, TILE, { sori: 3 }); });
        // cerezos
        [[38, 64], [136, 66], [6, 84], [178, 104]].forEach(([x, y]) => { p.ell(x, y, 9, 7, PINK); p.ell(x + 4, y - 3, 6, 5, PINK, { b: .2 }); });
        // muralla
        p.rr(2, 110, w - 4, 18, 0, WALL); p.rr(0, 106, w, 5, 1, TILE); for (let x = 4; x < w - 4; x += 3) p.set(x, 107, TILE[1]); for (let x = 6; x < w; x += 22) p.rr(x, 113, 2, 14, 0, WALL[1], { flat: 1 });
        // puerta roja (rōmon)
        p.rr(70, 94, 44, 36, 0, RED); p.rr(80, 104, 24, 26, 0, DK[0], { flat: 1 }); p.rr(74, 98, 3, 32, 0, RED[2], { flat: 1 }); p.rr(107, 98, 3, 32, 0, RED[2], { flat: 1 }); roof(p, 92, 80, 62, 16, TILE, { ridge: TILE[1] }); p.rr(84, 96, 16, 5, 0, GOLD); p.rr(88, 113, 8, 2, 0, mix(GOLD[3], DK[0], .5), { flat: 1 });
        // faroles
        [62, 122].forEach(x => { p.rr(x - 2, 116, 4, 12, 1, ramp('#9a948a')); p.rr(x - 3, 112, 6, 5, 1, ramp('#ffd27a')); }); }); },
    // Hoshimura: casas de campo con techo de paja (minka) y molino de agua
    hoshimura() { const w = 190, h = 118; const TH = ramp('#c09a5c'), WOOD = ramp('#6e4a36'), WALL = ramp('#ece2ca'), DK = ramp('#2a2236'), TR = ramp('#4e8a44');
      return mkSpr(w, h, (p) => { const r = sr(31); for (let i = 0; i < 11; i++) p.ell(10 + i * 17 + r() * 6, 26 + r() * 10, 11, 9, TR);
        [[44, 52, 60], [134, 48, 64], [90, 86, 58], [162, 92, 44], [20, 96, 42]].forEach(([x, y, ww]) => { p.rr(x - ww * .38, y, ww * .76, 20, 0, WALL); for (let i = 0; i < 4; i++) p.rr(x - ww * .38 + i * ww * .25, y, 2, 20, 0, WOOD, { flat: 1 }); p.rr(x - 6, y + 6, 12, 14, 0, DK[1], { flat: 1 }); p.rr(x + ww * .16, y + 6, 7, 6, 0, mix(HX('#ffd27a'), WOOD[2], .3), { flat: 1 });
          const top = y - ww * .52; p.poly([[x - ww / 2 - 3, y + 3], [x + ww / 2 + 3, y + 3], [x + ww * .22, top], [x - ww * .22, top]], TH); for (let i = 0; i < ww; i += 2) p.line(x - ww / 2 + i, y + 2, x - ww * .22 + i * .44, top + 4, TH[2]); for (let j = 1; j < 4; j++) p.line(x - ww / 2 + j * 5, y + 2 - j * ww * .13, x + ww / 2 - j * 5, y + 2 - j * ww * .13, TH[1]); p.rr(x - ww * .25, top - 4, ww * .5, 6, 2, WOOD); for (let j = 0; j < 3; j++) p.rr(x - ww * .18 + j * ww * .17, top - 6, 3, 3, 0, WOOD[1], { flat: 1 }); });
        // molino de agua
        p.ell(176, 66, 12, 12, WOOD); p.ell(176, 66, 7, 7, WOOD[1], { flat: 1 }); for (let a = 0; a < 6.28; a += .52) p.line(176, 66, 176 + Math.cos(a) * 12, 66 + Math.sin(a) * 12, WOOD[3]); }, { k: .6 }); },
    // Asakusa: gran puerta Kaminarimon con farol rojo y pagoda
    asakusa() { const w = 160, h = 120; const TILE = ramp('#3e4258'), RED = ramp('#d02a2a'), WALL = ramp('#f2ece0'), DK = ramp('#2a2236'), LAN = ramp('#e63a2e');
      return mkSpr(w, h, (p) => { for (let i = 0; i < 12; i++) p.ell(8 + i * 13, 44, 9, 8, ramp('#3e7a48'));
        p.rr(36, 50, 70, 26, 0, RED); p.rr(42, 56, 58, 16, 0, DK[1], { flat: 1 }); roof(p, 71, 22, 96, 30, TILE, { ridge: TILE[1] });
        const px = 132; for (let f = 0; f < 5; f++) { const y = 82 - f * 14, ww = 28 - f * 3; p.rr(px - ww * .3, y - 6, ww * .6, 7, 0, RED); roof(p, px, y - 14, ww, 9, TILE, { sori: 3, top: .12 }); } p.rr(px - 1, 2, 2, 12, 0, ramp('#e8b84a'), { flat: 1 });
        // calle de tiendas (Nakamise)
        [[22, 84], [120, 92]].forEach(([x, y]) => { p.rr(x - 16, y, 32, 14, 0, WALL); p.rr(x - 13, y + 3, 26, 5, 0, RED[3], { flat: 1 }); roof(p, x, y - 10, 38, 12, TILE, { sori: 2 }); });
        // Kaminarimon
        p.rr(54, 84, 52, 34, 0, RED); p.rr(62, 92, 36, 26, 0, DK[0], { flat: 1 }); roof(p, 80, 68, 72, 18, TILE, { ridge: TILE[1] });
        p.ell(80, 101, 9, 11, LAN); for (let j = -7; j <= 7; j += 3) p.line(72, 101 + j, 88, 101 + j, LAN[1]); p.rr(73, 89, 14, 2, 0, DK[2], { flat: 1 }); p.rr(73, 111, 14, 2, 0, DK[2], { flat: 1 }); p.rr(77, 97, 6, 6, 0, [30, 20, 26], { flat: 1 }); }); },
    // santuario de montaña (Kurama): sala con escalinata y torii
    kurama() { const TILE = ramp('#3e5a5a'), RED = ramp('#d0402e'), WOOD = ramp('#7a4a34'), ST = ramp('#a8a49a');
      return mkSpr(96, 84, (p) => { p.rr(18, 40, 60, 22, 0, RED); p.rr(24, 46, 48, 14, 0, WOOD[1], { flat: 1 }); for (let i = 0; i < 6; i++) p.rr(26 + i * 8, 47, 5, 12, 0, mix(WOOD[3], [240, 220, 180], .4), { flat: 1 }); roof(p, 48, 14, 84, 28, TILE, { ridge: TILE[1] });
        for (let s = 0; s < 6; s++) p.rr(34 - s * 2, 62 + s * 3, 28 + s * 4, 3, 0, ST); }); },
    zojoji() { const TILE = ramp('#5a5a6e'), WOOD = ramp('#8a3a2e'), SN = HX('#f6f8ff');
      return mkSpr(110, 90, (p) => { p.rr(20, 46, 70, 26, 0, WOOD); p.rr(28, 52, 54, 18, 0, ramp('#2a2236')[1], { flat: 1 }); const pts = roof(p, 55, 16, 98, 32, TILE, { ridge: TILE[1] }); for (let j = 16; j < 34; j++) for (let i = 10; i < 100; i++) if (inPoly(pts, i + .5, j + .5) && hash(i, j) > .25) p.set(i, j, j < 20 ? [255, 255, 255] : SN);
        for (let s = 0; s < 5; s++) p.rr(40 - s * 2, 72 + s * 3, 30 + s * 4, 3, 0, ramp('#b8b8c4')); }); },
    // torii (tamaño mundo)
    torii(sc = 1, col = '#d8402e') { const R = ramp(col), K2 = ramp('#2a2230'); const w = Math.round(40 * sc), h = Math.round(44 * sc);
      return mkSpr(w + 4, h + 4, (p) => { const L = 2 + w * .2, Rr = 2 + w * .8, pw = Math.max(2, 3 * sc); p.rr(L - pw / 2, 8 * sc, pw, h - 6 * sc, 1, R); p.rr(Rr - pw / 2, 8 * sc, pw, h - 6 * sc, 1, R); p.rr(2 + w * .08, 13 * sc, w * .84, Math.max(2, 3 * sc), 1, R); p.poly([[2, 3 * sc], [w + 2, 3 * sc], [w - 1, 8 * sc], [5, 8 * sc]], K2); p.rr(4, 7 * sc, w - 4, Math.max(2, 2.5 * sc), 0, R); p.rr(w / 2, 7 * sc, Math.max(2, 2 * sc), 7 * sc, 0, R); p.rr(L - pw / 2 - 1, h - 1, pw + 2, 3, 0, K2); p.rr(Rr - pw / 2 - 1, h - 1, pw + 2, 3, 0, K2); }); },
    lantern() { const ST = ramp('#a8a298'); return mkSpr(14, 24, (p) => { p.rr(5, 12, 4, 10, 1, ST); p.rr(3, 20, 8, 3, 1, ST); p.rr(3, 7, 8, 6, 1, ST); p.rr(5, 8, 4, 3, 0, HX('#ffd27a'), { flat: 1 }); p.poly([[1, 7], [13, 7], [7, 2]], ST); p.set(7, 1, ST[2]); }); },
    sign() { const W2 = ramp('#8a6040'); return mkSpr(26, 30, (p) => { p.rr(12, 8, 3, 21, 1, W2); p.poly([[2, 6], [20, 6], [24, 9], [20, 12], [2, 12]], W2); p.poly([[24, 14], [6, 14], [2, 17], [6, 20], [24, 20]], W2); p.line(5, 9, 17, 9, W2[1]); p.line(9, 17, 21, 17, W2[1]); }); },
    boulder(seed) { const r = sr(seed + 40); const R = ramp('#9a8e84'), M = ramp('#6a9a48'); return mkSpr(56, 46, (p) => { p.ell(28, 28, 24, 16, R); p.ell(18, 20, 13, 12, R); p.ell(36, 18, 14, 13, R, { b: .15 }); p.line(30, 10, 26, 22, R[1]); p.line(26, 22, 31, 30, R[1]); p.line(16, 26, 10, 34, R[1]); for (let i = 0; i < 40; i++) { const x = 6 + r() * 44, y = 6 + r() * 12; if (p.a(x, y) && !p.a(x, y - 3)) p.set(x, y, M[r() < .5 ? 3 : 2]); } p.ell(14, 40, 5, 3, R); p.ell(44, 41, 4, 2.5, R); }); },
    sombra() { const r = sr(77); const B = []; for (let i = 0; i < 30; i++) B.push([10 + r() * 76, 16 + r() * 54, 8 + r() * 12]); return mkSpr(96, 80, (p) => { for (let y = 0; y < 80; y++) for (let x = 0; x < 96; x++) { let d = 0; for (const [bx, by, br] of B) { const q = ((x - bx) ** 2 + (y - by) ** 2) / (br * br); if (q < 1) d += 1 - q; } if (d < .25) continue; const ed = d < .6; if (ed && bay(x, y) > (d - .25) / .35) continue; const n = fbm(x * .1, y * .1, 3); p.set(x, y, d > 1.6 ? [14, 6, 22] : d > 1 ? (n > .55 ? [52, 26, 74] : [28, 14, 40]) : [44, 22, 62]); }
      for (let k = 0; k < 4; k++) { const x = 22 + k * 15 + r() * 6, y = 30 + r() * 26; p.rr(x, y, 3, 2, 0, [255, 170, 90], { flat: 1 }); p.rr(x + 6, y, 3, 2, 0, [255, 170, 90], { flat: 1 }); } }, { outline: false }); },
    muelle() {
      // Planta local. El extremo ancho da al agua y el acceso queda en el ancla.
      return mkSpr(34, LARGO_MUELLE+2, p => {
        const [borde, corte, veta, cedro, sol, luz] = ['#402534','#733935','#9f5136','#c87741','#dc9152','#ffcb78'].map(HX);
        for (let i = 0; i < LARGO_MUELLE/5; i++) {
          const y = 1 + 5*i, x = i < 2 ? 1 : 5, w = 34 - 2*x;
          const franja = (dy,c) => p.line(x,y+dy,x+w-1,y+dy,c);
          franja(0,luz); franja(1,sol); franja(2,i%3 ? cedro : sol); franja(3,veta); franja(4,corte);
          const u = x + 4 + (i*7)%10;
          p.line(u,y+2,u+4,y+2,i%2 ? veta : sol);
          for (const j of [7,26]) { p.set(j,y+1,borde); p.set(j,y+2,luz); }
        }
        for (const x of [5,27]) {
          p.line(x,11,x,LARGO_MUELLE,corte); p.line(x+1,11,x+1,LARGO_MUELLE,veta);
          p.line(x,11,x+1,11,luz);
        }
      }, { ay: LARGO_MUELLE+1 });
    },
    barca() {
      // Casco de dos proas, borda de laca y bancos de cedro vistos desde arriba.
      return mkSpr(28, 32, p => {
        const laca = ramp('#bc4532'), madera = ramp('#be7541'), oro = ramp('#eca851');
        const casco = (d, color) => p.poly([[10,1+d],[18,1+d],[26-d,9],[26-d,23],
          [18,31-d],[10,31-d],[2+d,23],[2+d,9]],color);
        casco(0,laca); casco(2,oro); casco(3,ramp('#523347'));
        for (let x=7; x<=19; x+=3) p.rr(x,9,3,14,0,madera);
        for (const y of [6,22]) p.rr(5,y,18,4,1,oro);
        for (const x of [2,23]) p.rr(x,13,3,6,1,ramp('#457391'));
      }, { ay: 16 });
    },
    nube() { const W2 = ramp('#fff6dc'), G = ramp('#ffd27a'); return mkSpr(84, 36, (p) => { [[20, 22, 14, 10], [38, 18, 16, 12], [56, 21, 14, 10], [70, 24, 10, 7], [10, 25, 9, 6]].forEach(([x, y, rx, ry]) => p.ell(x, y, rx, ry, W2)); for (let k = 0; k < 4; k++) p.cap(70 + k * 3, 26 + k, 78 + k * 2, 30 - k, 1.6, G); p.line(12, 30, 70, 30, G[2]); }, { ay: 26 }); },
    hokora() { const R = ramp('#d0402e'), S2 = ramp('#a8a298'); return mkSpr(40, 46, (p) => { p.rr(6, 34, 28, 10, 1, S2); p.rr(10, 18, 20, 17, 0, ramp('#8a5a3a')); p.rr(14, 22, 12, 10, 0, [30, 20, 26], { flat: 1 }); p.poly([[2, 20], [38, 20], [32, 10], [8, 10]], ramp('#4a5068')); p.rr(17, 25, 6, 5, 0, [255, 210, 120], { flat: 1 }); p.rr(4, 36, 3, 8, 0, R); p.rr(33, 36, 3, 8, 0, R); }); },
    cofre() { const W2 = ramp('#a8602e'), G = ramp('#e8b84a'); return mkSpr(30, 26, (p) => { p.rr(3, 10, 24, 14, 1, W2); p.rr(3, 4, 24, 8, 4, W2); p.rr(3, 10, 24, 2, 0, G[2], { flat: 1 }); p.rr(13, 9, 4, 6, 1, G); p.rr(3, 4, 3, 20, 0, G[2], { flat: 1 }); p.rr(24, 4, 3, 20, 0, G[2], { flat: 1 }); }); },
    santuario(col) { const R = ramp(col || '#7a5aa0'), S2 = ramp('#8a8494'); return mkSpr(54, 60, (p) => { p.rr(6, 44, 42, 14, 2, S2); p.rr(10, 14, 8, 32, 1, S2); p.rr(36, 14, 8, 32, 1, S2); p.rr(4, 8, 46, 8, 2, S2); p.rr(18, 18, 18, 28, 0, [20, 12, 28], { flat: 1 }); p.ell(27, 30, 6, 8, R, { b: .3 }); p.ell(27, 30, 3, 4, R[4], { flat: 1 }); }); },
    cave() { const R = ramp('#7a7068'), DK = ramp('#1a1420'); return mkSpr(44, 34, (p) => { p.ell(22, 22, 20, 14, R); p.ell(12, 16, 9, 8, R); p.ell(32, 14, 10, 9, R); p.ell(22, 26, 9, 8, DK[0], { flat: 1 }); p.rr(13, 26, 18, 8, 0, DK[0], { flat: 1 }); p.set(18, 22, [160, 110, 255]); p.set(26, 24, [160, 110, 255]); }); }
  };

  ['boulder', 'sombra', 'muelle', 'barca', 'nube', 'hokora', 'cofre', 'santuario'].forEach(k => { ART[k] = MINI[k]; });

  // Luz y sombras fijas en el mismo lienzo del terreno. El giro no necesita
  // cuatro texturas. Las salas y mazmorras conservan su propia iluminación.
  const exteriores = new Set(['mundo','hoshimura','gion','asakusa','inari','kurama','zojoji']);
  const ambiente = (() => { try { return localStorage.kRpgPaisaje !== '0'; } catch (e) { return true; } })();
  // Tonos del sotobosque, desde el musgo húmedo hasta los brotes al sol.
  // Se dibujan en la capa de suelo una vez, independientemente de la cámara.
  const brotesPrado = paleta('153b49 195f52 348353 72ab44 b7ce48');
  const pradera = [
    paleta('452553 854887 d55a89 ff91a3 ffd8be'), // katakuri
    paleta('332a5b 53409a 7471d9 9fb5ff d4f7ff'), // kikyō
    paleta('663431 b94c29 f58434 ffbf41 fff3a0'), // yamabuki
    paleta('4b4d67 8990aa b4c4d3 f1ebe5 ffffe8')
  ];
  const loto = paleta('123b53 145960 29866a 54af65 a0ca60 e3ed8f');
  const manojos = (x,y,pintar,tipo,brillo) => {
    const c = pradera[tipo], luz = brillo ? 1 : 0;
    // Las plantas de una misma mancha comparten el color y varían en altura.
    const tam = 1+Math.floor(hash(x,y)*3), lado = (x+y)%2 ? 1 : -1;
    // Hojas rastreras. Un borde claro y sombra de contacto agrupan las flores.
    for (let j=0; j<8; j++) {
      const u=x-7+j*2, v=y+(3*hash(x+j,y+21)|0);
      pintar(u,v+2,brotesPrado[0],.52); pintar(u+1,v+2,brotesPrado[0],.45);
      pintar(u,v+1,brotesPrado[1]); pintar(u+1,v+1,brotesPrado[2]);
      pintar(u+1,v,brotesPrado[2+luz]); pintar(u,v,brotesPrado[3+luz]);
    }
    // La corola de cinco lóbulos emerge por encima de las hojas.
    for (let n=0; n<tam; n++) {
      const u=x+lado*(n===0 ? 0 : n===1 ? -4 : 4), v=y+(n===1 ? 2 : n===2 ? 1 : 0);
      for (let b=-2; b<=2; b++) pintar(u+b+1,v+2,brotesPrado[0],.6);
      for (let b=0; b<3; b++) {
        pintar(u-lado*b,v-b,brotesPrado[1]); pintar(u-lado*b,v-b-1,brotesPrado[3+luz]);
        pintar(u+lado*b,v-b+1,brotesPrado[0]); pintar(u+lado*b,v-b,brotesPrado[2+luz]);
      }
      const a=u+lado, t=v-(n===0 ? 5 : 3);
      for (let j=v-1;j>t;j--) pintar(a,j,brotesPrado[1]);
      if (n>0 && (x+n)%3) {
        pintar(a,t,c[1]); pintar(a-1,t-1,c[2]); pintar(a,t-1,c[3]);
        pintar(a,t-2,c[4]); pintar(a+1,t-1,c[3+luz]);
        continue;
      }
      for (let i=-1;i<=1;i++) {
        pintar(a+i,t+1,c[0]); pintar(a+i,t,c[2]); pintar(a+i,t-1,c[3]);
      }
      pintar(a-2,t,c[1]); pintar(a+2,t,c[1]);
      pintar(a-2,t-1,c[3+luz]); pintar(a+2,t-1,c[2+luz]);
      pintar(a,t-2,c[4]); pintar(a-1,t-1,c[4]);
      if (tipo===1) { pintar(a-1,t-2,c[3]); pintar(a+1,t-2,c[3]); }
      if (tipo===2) { pintar(a-1,t+1,c[2]); pintar(a+1,t+1,c[2]); }
      pintar(a,t,[255,211,78]);
    }
  };
  const nenufares = (w,h,T,RD,pintar) => {
    // Sólo crecen en remansos, lejos del canal reservado a los dos muelles.
    const r=sr(7931);
    const agua=(x,y,c,k) => {
      const i=x+y*w;
      if (T[i]===2 && !RD[i]) pintar(x,y,c,k);
    };
    for (let j=18;j<h-18;j+=18) for (let k=18;k<w-18;k+=22) {
      if (T[k+w*j]!==2) continue;
      const x=k+(r()*12|0)-6,y=j+(r()*8|0)-4;
      if (Math.abs(x-LISLE.x)<38 && y>LISLE.y-8 && y<LISLE.y+144) continue;
      const i=x+y*w;
      if (RD[i] || T[i]!==2 || T[i-11]!==2 || T[i+11]!==2 || T[i-10*w]!==2 || T[i+10*w]!==2) continue;
      if (T[i-30]===2 && T[i+30]===2 && T[i-27*w]===2 && T[i+27*w]===2) continue;
      if (r()>.67) continue;
      const lado=r()>.5 ? 1 : -1;
      const hoja = (a,b,ancho,alto) => {
        for (let v=-alto;v<=alto;v++) {
          const m=Math.round(ancho*Math.sqrt(1-v*v/(alto*alto+1)));
          for (let u=-m;u<=m;u++) {
            if (u*lado>0 && v===0) continue;
            const X=a+u,Y=b+v;
            agua(X+1,Y+2,loto[0],.66);
            agua(X,Y+1,loto[1]);
            agua(X,Y,loto[v===-alto ? 5 : u===-m ? 4 : v>0 ? 2 : 3]);
          }
        }
      };
      const tam=hash(x,y);
      if (tam>.42) hoja(x-lado*6,y-3,4,2);
      hoja(x,y,tam>.28 ? 6 : 4,tam>.28 ? 3 : 2);
      if (tam>.2 && tam<.72) hoja(x+lado*7,y+3,3,2);
      for (let b=0;b<5;b++) agua(x+b-2,y+6,[166,250,226],.44);
      if (r()<.48) {
        const c=pradera[0];
        for (let b=-2;b<=2;b++) {
          const v=y-2+(Math.abs(b)===1 ? 1 : 0);
          agua(x+b,y,c[1]); agua(x+b,y-1,c[2]);
          agua(x+b,v,c[3]); agua(x+b,v-1,c[4]);
        }
        agua(x,y-1,[255,214,86]);
      }
    }
  };
  H.ambientar = (id,D,w,h,O,T,RD) => {
    if (!ambiente || !exteriores.has(id)) return;
    const mundo = id==='mundo', nieve = id==='zojoji', aldea = id==='hoshimura';
    const bosque = id==='kurama' || id==='inari', tarde = aldea || id==='asakusa';
    const r = sr(2271), tinta = nieve ? [56,67,132] : [19,26,66];
    const pintar = (x,y,c,k=1) => {
      if (x<0 || y<0 || x>=w || y>=h) return;
      const j = ((x|0)+(y|0)*w)*4;
      D[j] += (c[0]-D[j])*k;
      D[j+1] += (c[1]-D[j+1])*k;
      D[j+2] += (c[2]-D[j+2])*k;
    };
    const mancha = (x,y,rx,ry,c,a,sesgo=0) => {
      // Recortar cada fila una sola vez, incluso para las sombras en el borde.
      const cy=Math.floor(y), r2=rx*rx;
      for (let v=Math.max(-ry,-cy); v<=ry && v+cy<h; v++) {
        const l=1-v*v/(ry*ry), ancho=Math.floor(Math.sqrt(l)*rx);
        const cx=Math.floor(x+v*sesgo), izq=Math.max(-ancho,-cx), der=Math.min(ancho,w-cx-1);
        let j=(cx+izq+(v+cy)*w)*4;
        for (let u=izq; u<=der; u++,j+=4) {
          const k=a*(l-u*u/r2);
          D[j] += (c[0]-D[j])*k;
          D[j+1] += (c[1]-D[j+1])*k;
          D[j+2] += (c[2]-D[j+2])*k;
        }
      }
    };
    // Bajo los cedros la luz se rompe en islas menores. Las franjas de sol
    // coinciden con los reflejos en los surcos y las piedras al girar.
    const sombra = nieve ? .32 : tarde ? .26 : bosque ? .28 : .12;
    for (let y=0;y<h;y+=2) for (let x=0;x<w;x+=3) {
      const u = x-y*.57;
      const n = vn(u*.009,y*.006,8)*.6 + vn(u*.028,y*.043,2)*.3 + hash(x,y)*.1;
      const zona = mundo && !RD[x+y*w] ? T[x+y*w] : 0;
      const arboleda = zona===6 || zona===7 || zona===11 || zona===18;
      const ribera = zona===2;
      const campo = zona===4 || zona===5 || zona===9 || zona===13;
      // Luz filtrada de los cedros, claros cálidos y reflejos fríos en el agua.
      const sol = clamp((n-.56)*(campo || arboleda ? 3.6 : 2.6),0,1);
      const azul = clamp(sombra + (.48-n)*(campo || arboleda ? 1.6 : .95),0,.68);
      const rojo = sol*(nieve || ribera ? 16 : campo ? 63 : 51);
      const oro = sol*(campo ? 42 : 30), cielo = sol*(ribera ? 41 : 7);
      const sombraR = campo || arboleda ? 7 : tinta[0];
      const sombraG = campo || arboleda ? 54 : tinta[1];
      const sombraB = campo || arboleda ? 81 : tinta[2];
      for (let v=y;v<Math.min(y+2,h);v++) for (let j=(x+v*w)*4;j<(Math.min(x+3,w)+v*w)*4;j+=4) {
        D[j] += (sombraR-D[j])*azul + rojo;
        D[j+1] += (sombraG-D[j+1])*azul + oro;
        D[j+2] += (sombraB-D[j+2])*azul + cielo;
      }
    }
    // Acentos pequeños de color por grupos, con un centro de camino despejado.
    const verde = paleta('12454e 317d53 77ad47 bcd34f f3ec83');
    const flores = paleta('f7d264 ffface fe8590 98dded');
    const enPrado = (x,y,c,k) => {
      const i=x+y*w, t=T[i];
      if (!RD[i] && (t===4 || t===5 || t===8 || t===9 || t===13)) pintar(x,y,c,k);
    };
    for (let a=0; a<(mundo ? 23500 : 4800);a++) {
      const x=r()*w|0, y=r()*h|0, i=x+w*y, j=i*4;
      if (mundo ? (RD[i] || ![4,5,8,9,13].includes(T[i])) : (D[j+1]<D[j]+11 || D[j+2]>D[j+1] || aldea || nieve)) continue;
      const flor = r() < (mundo && T[i]===5 ? .45 : .12) ? flores[r()*4|0] : null;
      const claro = r()>.43, alto = 2+r()*3;
      for (let k=0;k<6;k++) {
        const xx=x+r()*13-7|0, yy=y+r()*5-2|0;
        if (mundo && (RD[xx+yy*w] || T[xx+yy*w]!==T[i])) continue;
        pintar(xx+1,yy+1,tinta,.48);
        const n = alto*r()+1|0;
        if (mundo) {
          const lado = xx<x ? -1 : 1, base = claro ? 2 : 1;
          for (let b=0;b<n;b++) {
            const X=xx+lado*(b>>1), Y=yy-b;
            enPrado(X,Y,brotesPrado[base+(b===n-1 ? 2 : b>1 ? 1 : 0)],.8);
          }
          continue;
        }
        for (let b=0;b<n;b++) pintar(xx-(b>>1),yy-b,verde[claro ? 3 : 0],.7);
        if (flor && k<3) {
          pintar(xx-1,yy-n+1,[143,63,66]); pintar(xx-1,yy-n,flor);
          pintar(xx,yy-n,flor); pintar(xx-1,yy-n-1,[255,251,188]);
        }
      }
      if (mundo && flor && !RD[i-7] && !RD[i+7] && !RD[i-7*w]) {
        const tipo = Math.min(3,Math.floor(vn(x*.017,y*.017,27)*4));
        manojos(x,y,enPrado,tipo,D[j+1]>140);
      }
    }
    if (mundo) nenufares(w,h,T,RD,pintar);
    // Los bancales y el borde del agua no terminan en un corte recto.
    if (mundo) for (let j=2;j<h-2;j+=2) for (let k=2;k<w-2;k+=2) {
      const i=j*w+k;
      if (RD[i]) continue;
      const agua = T[i]===2;
      if (!agua && T[i]!==16 && T[i]!==19) continue;
      if (T[i-2]===T[i] && T[i+2]===T[i] && T[i-2*w]===T[i] && T[i+2*w]===T[i]) continue;
      if (r()>.53) continue;
      const x=k+r()*3, y=j+r()*2;
      mancha(x,y+1,5,2,tinta,.44);
      for (let m=0;m<4;m++) {
        const xx=x+r()*6-4, yy=y+r()*2;
        const c=agua ? verde[2] : verde[1];
        pintar(xx,yy,c); pintar(xx-1,yy-1,c);
        pintar(xx-1,yy-2,verde[3]);
        if (r()>.6) pintar(xx-2,yy-3,verde[4]);
      }
    }
    // Sombra de contacto, silueta proyectada y luz derramada en la calle.
    const luzCedro = [245,232,128], haz = sr(469);
    const hojas = paleta('f68424 d14530 ffbd48 fd947b ffb6c8 ffe5c9');
    for (const o of O) {
      const {spr:s,x,y} = o;
      if (o.refl || o.arco || o.k==='mtn' || s.w<5 || s.w>550) continue;
      const arbol = o.k==='tree', ancho = s.fw || s.w, alto = Math.min(s.h,200);
      if (aldea && o.glow) {
        mancha(x,y+5,74,57,[255,104,24],.32);
        mancha(x,y+4,59,30,[255,186,65],.31);
      }
      if (!aldea) {
        const fondo = arbol ? .21 : .1;
        mancha(x+ancho*.07,y+1,ancho*.65,Math.ceil(ancho*fondo),tinta,.53);
        mancha(x,y,ancho*.45,Math.ceil(ancho*fondo*.47),tinta,.53);
        if (alto>25) mancha(x+alto*.26,y+alto*.13,ancho*.62,Math.ceil(alto*.15),tinta,.36,1.08);
        if (o.lamp || o.glow || (s.tejado && !s.tejado.mini)) {
          const radio = o.lamp ? 49 : s.tejado ? ancho*.57 : 66;
          mancha(x,y+6,radio,47,[253,98,33],.43);
          mancha(x,y+7,radio*.69,24,[255,208,91],.45);
        }
      }
      // Proyección quebrada de las ramas en los bordes de los claros.
      // Semilla aparte para conservar la distribución de hojas y caminos.
      if (mundo && arbol && alto>36) {
        const a=x+alto*.33, b=y+alto*.17;
        for (let n=0;n<7;n++) {
          const u = (haz()-.5)*ancho, v = (haz()-.5)*alto*.28;
          const rx = Math.ceil(2+haz()*5);
          mancha(a+u+v,b+v,rx,3,tinta,.24,1);
          if (n%3===0) mancha(a+u+v-5,b+v-3,rx-1,2,luzCedro,.23,.8);
        }
      }
      if (arbol && (o.kind==='sakura' || o.kind==='momiji') && !aldea) {
        for (let i=0;i<ancho;i++) {
          const xx=x+(r()-.5)*ancho*1.47, yy=y+(r()-.5)*ancho*.59;
          const k=(o.kind==='sakura' ? 3 : 0)+(r()*3|0);
          pintar(xx,yy+1,tinta,.6); pintar(xx,yy,hojas[k]); pintar(xx+1,yy,hojas[k]);
        }
      }
      if (!mundo && s.tejado) {
        // Caminito de la veranda y brillo roto de los shōji en losas húmedas.
        const izq = x-ancho*.47;
        for (let j=0;j<3;j++) for (let u=0;u<ancho*.9;u+=18) {
          const X=izq+u+5*(j%2), Y=y+4+j*6;
          for (let k=0;k<5;k++) {
            const d = Math.abs(k-2)+Math.floor(r()*2);
            for (let b=d;b<17-d;b++) pintar(X+b,Y+k,k===4 ? tinta : [242,175,116],k===0 ? .49 : .27);
          }
        }
        for (let u=0;u<95;u++) {
          const xx = x+(r()-.5)*ancho*.82;
          const yy = y+r()*39;
          for (let k=0,n=3+r()*5;k<n;k++) pintar(xx+k,yy,[255,201,107],.41);
        }
      }
    }
  };

  // ------------------------------------------------------------------ el mundo
  const CELL = 48, MAP = [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMhhhhhhhhMMMMMMzzzMMMMMMMM',
    'MMMMMMpppMMMMMhhhhhhhhhhMMMMzzzzzMMMMMMM',
    'MMMMMpppppprrhhhhhhhhhhhrmmmmrzrrMMMMMMM',
    'MMMMffffpppp.rhhhhhhhhhrmmmmmmrrraaMMMMM',
    'MMffffffff,,,,,rrhhhrr..mmmmmm..aaaarrrM',
    'Mfffffffff,,,,wwww,,,....mmmm....aaaaa~~',
    'ffffffffff,,,wwwwww,,,.......oo..aaaaS~~',
    'ffffffffff,,,wwwwww,,....ooooooo..aaaS~~',
    'fffffffff,,,,,www,,,....ooooooo,....S~~~',
    'ffffffff.......,,,,......ooooo.......S~~',
    'ffffffff..............,,...........sSS~~',
    'fffffff.........................ssssS~~~',
    'ffffff,........................sssssS~~~',
    'bbbbbb,,.........................sss.S~~',
    'bbbbbbb,,....................ssss....S~~',
    'bbbbbbb,,....................ss.....SS~~',
    'bbbbbb,,,..............oo...........S~~~',
    'bbbbb,,,..............ooooo........SS~~~',
    'bbbb,,,..............oooooo.......SS~~~~',
    'bbb,,,,...............oooo.......SS~~~~~',
    'bb,,,...........................SS~~~~~~',
    'b,,..............pp...........SSS~~~~~~~',
    ',,,..............ppp.........SS~~~~~~~~~',
    'SS,,.............pp.........SSS~~~~~~~~~',
    '~SSS,,........SSSSSSSSSSSSSS~~~~~~~~~~~~',
    '~~~SSSSSSSSSSSS~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'];
  const GW = 40, GH = MAP.length, WW = GW * CELL, WH = GH * CELL;
  // tipos de suelo
  const T_ = { '~': 1, w: 2, S: 3, '.': 4, ',': 5, f: 6, o: 7, p: 8, s: 9, m: 10, b: 11, M: 12, h: 13, r: 14, z: 17, a: 18 };
  const CLIFF = 15, PADDY = 16;
  const PLACES = {
    hoshimura: { x: 640, y: 905, name: 'Hoshimura', kind: 'aldea', town: 'hoshimura' },
    bosque: { x: 260, y: 620, name: 'Bosque de cedros', kind: 'zona' },
    kurama: { x: 890, y: 150, name: 'Templo de Kurama', kind: 'templo', town: 'kurama' },
    rio: { x: 1000, y: 830, name: 'Puente del río Kamo', kind: 'zona' },
    inari: { x: 1240, y: 330, name: 'Fushimi Inari', kind: 'templo', town: 'inari' },
    gion: { x: 1300, y: 700, name: 'Gion', kind: 'ciudad', town: 'gion' },
    asakusa: { x: 430, y: 1150, name: 'Asakusa', kind: 'ciudad', town: 'asakusa' },
    ryugu: { x: 1700, y: 1300, name: 'Ryūgū-jō', kind: 'templo' },
    zojoji: { x: 1440, y: 150, name: 'Zōjō-ji', kind: 'templo', town: 'zojoji' },
    aokigahara: { x: 1640, y: 430, name: 'Aokigahara', kind: 'zona' },
    fuji: { x: 1650, y: 330, name: 'Monte Fuji', kind: 'zona' }
  };
  const ROADS = [
    [[640, 880], [760, 862], [900, 846], [1000, 830], [1120, 790], [1220, 748], [1300, 716]],
    [[640, 880], [662, 760], [780, 630], [940, 560], [990, 440], [960, 330], [915, 240], [893, 166]],
    [[1220, 748], [1206, 640], [1214, 540], [1232, 440], [1240, 350]],
    [[1300, 716], [1400, 850], [1500, 1000], [1560, 1120], [1604, 1196]],
    [[640, 900], [560, 1000], [480, 1080], [432, 1160]],
    [[630, 890], [480, 820], [350, 724], [262, 640], [200, 520]],
    [[1240, 352], [1380, 336], [1470, 300], [1470, 210], [1440, 160]],
    [[1470, 300], [1560, 380], [1620, 420], [1650, 350]]
  ];
  const RIVERS = [[[850, 520], [900, 640], [975, 760], [1000, 830], [1058, 960], [1150, 1080], [1260, 1180], [1340, 1252], [1400, 1300]], [[790, 150], [786, 230], [798, 300], [804, 352]]];
  const ISLAND = { x: 1712, y: 1296, rx: 64, ry: 40 }, LISLE = { x: 768, y: 430, rx: 36, ry: 20 };
  const CRACK = [[0, 800], [180, 880], [360, 962], [520, 1040], [700, 1140], [860, 1230], [930, 1330]];
  const ENEMIES = [[250, 560, 'hongo', 'bosque'], [330, 790, 'jagu', 'bosque'], [150, 430, 'hongo', 'bosque'], [1330, 240, 'jagu', 'inari'], [1440, 330, 'hongo', 'inari'], [980, 1040, 'hongo', 'llanura'], [760, 1120, 'jagu', 'llanura'], [140, 900, 'hongo', 'bambu'], [1660, 520, 'jagu', 'aokigahara'], [1180, 1000, 'hongo', 'rio']];
  // ---- secretos que solo se ven desde otra cara (vista giratoria con L1/R1). cara: 0 norte (normal), 1 y 3 los lados, 2 desde atrás.
  // Cada secreto: { id, x, y, cara, spr(), name, label, talk(say, hero, hecho, API) | act(API) }. Se guardan en ST.secretos (1 visto, 2 hecho).
  // tapado: true = el secreto se dibuja siempre como un objeto más (lo tapan de verdad los edificios de delante); solo se puede usar y anunciar desde su cara.
  const SECRETS = {
    mundo: [
      // detrás de la aldea de Hoshimura: desde el frente la tapan las casas; desde atrás (cara 2) aparece la boca de una cueva
      { id: 'cueva-hoshi', x: 600, y: 840, cara: 2, spr: () => MINI.cave(), name: 'Cueva del Tanuki dormido', label: 'Entrar a la cueva', once: true,
        act: async (A) => { const r = await A.battle({ place: 'cueva', bg: 'cueva', foes: ['jagu', 'hongo', 'jagu'], title: 'Cueva del Tanuki dormido', sub: 'Mazmorra secreta' }); if (r && r.win === false) return false; await A.cofre('sec-cueva-hoshi', { ryo: 400, xp: 60, om: 'inochi2' }, 'Al fondo de la cueva había un cofre: 400 ryō y un omamori de vida.'); } }
    ],
    hoshimura: [
      // detrás de la casa grande del este: solo se ve mirando desde atrás (cara 2)
      { id: 'cofre-casa-hoshi', x: 790, y: 600, cara: 2, spr: () => MINI.cofre(), name: 'Cofre detrás de la casa', label: 'Abrir el cofre', once: true,
        talk: async (say, h, done, A) => { await say('', 'Detrás de la casa, donde nadie mira, alguien escondió un cofre.'); await A.cofre('sec-casa-hoshi', { ryo: 250, xp: 30 }, '¡Cofre abierto! 250 ryō.'); done(); } },
      // a un lado de la casa del oeste: solo de perfil (cara 3)
      { id: 'jizo-hoshi', x: 140, y: 712, cara: 3, spr: () => MINI.hokora(), name: 'Jizō olvidado', label: 'Rezar', once: true,
        talk: async (say, h, done, A) => { await say('', 'Un jizō cubierto de musgo. Nadie lo veía porque la casa lo tapaba.'); await say('Kaito', 'Gracias por cuidar el camino, jizō-sama.'); await A.cofre('sec-jizo-hoshi', { xp: 80, om: 'inochi2' }, 'El jizō te regala un omamori de vida.'); done(); } }
    ]
  };
  K.rpgMapa = K.rpgMapa || {}; K.rpgMapa.secretos = (id, list) => { SECRETS[id] = (SECRETS[id] || []).filter(q => !list.some(n => n.id === q.id)).concat(list); };
  const mkSecrets = (id) => (SECRETS[id] || []).map(q => Object.assign({}, q, { spr: q.spr ? q.spr() : null, clue: q.clue ? q.clue() : null }));
  const REGION = { 1: 'Mar del Este', 2: 'Lago Biwa', 3: 'Playa de las conchas', 4: 'Llanura de Hoshimura', 5: 'Prado de flores', 6: 'Bosque de cedros', 7: 'Arboleda de robles', 8: 'Pinar de la costa', 9: 'Colina de los cerezos', 10: 'Valle de los arces', 11: 'Bambú susurrante', 13: 'Meseta de Kurama', 14: 'Ladera rocosa', 16: 'Arrozales', 17: 'Nieves de Zōjō-ji', 18: 'Aokigahara' };
  const ZONE_OF = { 6: 'bosque', 11: 'bambu', 18: 'aokigahara', 13: 'kurama', 10: 'inari', 2: 'rio' };
  // La brújula de las cartas usa la posición real de la interacción, incluido
  // el desplazamiento que evita las puertas y entradas de los templos.
  K.rpgMapa.pistaSecreta = (scene, id) => {
    const q = (SECRETS[scene] || []).find(o => o.id === id);
    return q && { x: q.x, y: q.y + (q.dy || 8) };
  };

  K.rpgMapa.nombreSecreto = id => {
    for (const [scene, list] of Object.entries(SECRETS)) {
      const q = list.find(q => q.id === id);
      if (q) return { name: q.name, scene, label: q.label };
    }
    return null;
  };

  const genWorld = (onStep) => {
    const N = WW * WH; const T = new Uint8Array(N), RD = new Uint8Array(N);
    // campo de deformación (bordes orgánicos) a cada 8 px
    const FW = WW / 8 + 2, FH = WH / 8 + 2, DX = new Float32Array(FW * FH), DY = new Float32Array(FW * FH), LV = new Float32Array(FW * FH);
    for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const x = i * 8, y = j * 8; DX[j * FW + i] = (fbm(x * .009, y * .009, 1) - .5) * 150 + (fbm(x * .04, y * .04, 3) - .5) * 30; DY[j * FW + i] = (fbm(x * .009, y * .009, 2) - .5) * 150 + (fbm(x * .04, y * .04, 4) - .5) * 30; LV[j * FW + i] = fbm(x * .006, y * .006, 5); }
    const field = (A, x, y) => { const fx = x / 8, fy = y / 8, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * FW + i; return A[k] * (1 - u) * (1 - v) + A[k + 1] * u * (1 - v) + A[k + FW] * (1 - u) * v + A[k + FW + 1] * u * v; };
    const cellAt = (x, y) => { const cx = clamp(Math.floor(x / CELL), 0, GW - 1), cy = clamp(Math.floor(y / CELL), 0, GH - 1); return T_[MAP[cy][cx]] || 4; };
    for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) T[y * WW + x] = cellAt(x + field(DX, x, y), y + field(DY, x, y));
    // isla de Ryūgū
    for (let y = ISLAND.y - ISLAND.ry - 8; y < ISLAND.y + ISLAND.ry + 8; y++) for (let x = ISLAND.x - ISLAND.rx - 8; x < ISLAND.x + ISLAND.rx + 8; x++) { const d = ((x - ISLAND.x) / ISLAND.rx) ** 2 + ((y - ISLAND.y) / ISLAND.ry) ** 2 + (fbm(x * .05, y * .05, 8) - .5) * .5; if (d < 1) T[y * WW + x] = d < .55 ? 4 : 3; }
    // isla del lago Biwa (solo en barca)
    for (let y = LISLE.y - 30; y < LISLE.y + 30; y++) for (let x = LISLE.x - 46; x < LISLE.x + 46; x++) { const d = ((x - LISLE.x) / LISLE.rx) ** 2 + ((y - LISLE.y) / LISLE.ry) ** 2 + (fbm(x * .08, y * .08, 12) - .5) * .4; if (d < 1) T[y * WW + x] = d < .5 ? 4 : 3; }
    // arrozales junto a Hoshimura
    const PAD = [[520, 930, 100, 60], [740, 930, 110, 60], [530, 1000, 90, 40]];
    PAD.forEach(([x0, y0, w, h]) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const lx = (x - x0) % 34, ly = (y - y0) % 30; const t0 = T[y * WW + x]; if (t0 >= 4 && t0 <= 5) T[y * WW + x] = (lx > 2 && ly > 2) ? PADDY : 19; } });
    // ríos y caminos: sellos de disco a lo largo de la línea
    const stamp = (A, val, pts, r0, rv, seed) => { for (let s = 0; s < pts.length - 1; s++) { const [x0, y0] = pts[s], [x1, y1] = pts[s + 1]; const L = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t <= L; t += 1) { const k = t / L, cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k; const r = r0 + (fbm(cx * .02, cy * .02, seed) - .5) * rv; const ri = Math.ceil(r); for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) { if (dx * dx + dy * dy > r * r) continue; const X = Math.round(cx + dx), Y = Math.round(cy + dy); if (X < 0 || Y < 0 || X >= WW || Y >= WH) continue; A[Y * WW + X] = val; } } } };
    RIVERS.forEach((pts, i) => stamp(T, 2, pts, i ? 5 : 10, i ? 3 : 7, 21 + i));
    ROADS.forEach((pts, i) => stamp(RD, 1, pts, 6.5, 3, 40 + i));
    // la grieta del suroeste (se cruza con el salto del viento)
    for (let s2 = 0; s2 < CRACK.length - 1; s2++) { const [x0, y0] = CRACK[s2], [x1, y1] = CRACK[s2 + 1]; const L = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t <= L; t += .5) { const k = t / L, cx = x0 + (x1 - x0) * k + (fbm(t * .05 + s2, 3, 30) - .5) * 10, cy = y0 + (y1 - y0) * k; const r = 10 + fbm((x0 + t) * .03, 9, 31) * 9; for (let dy = -r; dy <= r; dy++) for (let dx = -2; dx <= 2; dx++) { const X = Math.round(cx + dx), Y = Math.round(cy + dy); if (X < 0 || Y < 0 || X >= WW || Y >= WH) continue; const i = Y * WW + X; if (T[i] === 1) continue; T[i] = 20; RD[i] = 0; } } }
    // acantilados al sur de la meseta (y bajo la nieve)
    const CD = new Uint8Array(N);
    for (let x = 0; x < WW; x++) for (let y = 1; y < WH; y++) { const up = T[(y - 1) * WW + x], here = T[y * WW + x]; if ((up === 13 || up === 17 || up === 10) && here !== up && here !== 12 && here !== 20) { for (let k = 0; k < 13 && y + k < WH; k++) { const i = (y + k) * WW + x; const t = T[i]; if (t === 13 || t === 17 || t === 12 || t === 10 || t === 20) break; if (RD[i]) continue; if (t === 2) { CD[i] = 100 + k; continue; } T[i] = CLIFF; CD[i] = k + 1; } } }
    // distancia a tierra en el mar (rejilla de 4 px) para el color del agua
    const QW = WW / 4, QH = WH / 4, DS = new Uint8Array(QW * QH).fill(255); const q = [];
    for (let j = 0; j < QH; j++) for (let i = 0; i < QW; i++) { const t = T[(j * 4 + 2) * WW + i * 4 + 2]; if (t !== 1) { DS[j * QW + i] = 0; q.push(j * QW + i); } }
    for (let h = 0; h < q.length; h++) { const c = q[h], i = c % QW, j = (c / QW) | 0, d = DS[c]; if (d >= 40) continue; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= QW || jj >= QH) return; const n = jj * QW + ii; if (DS[n] > d + 1) { DS[n] = d + 1; q.push(n); } }); }
    const seaD = (x, y) => DS[(y >> 2) * QW + (x >> 2)];
    // ---- pintar el suelo
    const P = {
      4: ['#5d8f3c', '#6f9f42', '#82b04a', '#9cc458'], 5: ['#64983f', '#76a846', '#8ab84e', '#a4cc5e'], 6: ['#2f5a34', '#3a6a38', '#46783e', '#558646'], 7: ['#3e7236', '#4a8038', '#58903e', '#68a046'], 8: ['#5e7e44', '#6e8e4a', '#7e9e52', '#90ae5e'], 9: ['#6a9a46', '#7aaa4e', '#8cb858', '#a2c868'], 10: ['#6a7a38', '#7a8a3e', '#8a9a46', '#9aa850'],
      11: ['#5a8a3a', '#6a9a42', '#7caa4a', '#90ba56'], 12: ['#5a5068', '#6a6074', '#7a7084', '#8a8094'], 13: ['#6aa04a', '#7cb050', '#90c05a', '#a8d06a'], 14: ['#8a7e6a', '#9a8e78', '#aa9e86', '#bcb098'], 17: ['#c8d0e8', '#dce2f2', '#eef2fa', '#ffffff'], 18: ['#243c30', '#2c4836', '#36543c', '#406044'], 3: ['#d8c08a', '#e4cc96', '#eed8a4', '#f6e4b6']
    }; Object.keys(P).forEach(k => P[k] = P[k].map(HX));
    const D = new Uint8ClampedArray(N*4);
    const SEA = paleta('b9f3d4 68d7bb 2ab6ae 168da3 145e93 183c74 202c5f');
    const LAKE = paleta('152d53 174363 125b76 147d89 239a94 52bba2 9fdfb4 d8f3c6');
    const ROAD = paleta('72543c 9c6339 c28347 d99c53 e1b269 f8d495');
    const BRIDGE = paleta('4a2637 793936 a85333 db8443 f8c05c');
    const paddy = paleta('1e5157 247576 4fa38d 74bab0 477d45 82a332 d3ac2c fdda57');
    const prado = paleta('124b51 1a6557 378352 65a54b 92b943 b5ca48 d1d761');
    const piedra = paleta('150f26 211733 30203e 483048 674251 8f5952 b87a5b d99764 f3c37c');
    const arena = paleta('b37c58 d99e66 ecb975 fcd590 ffecbd');
    for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) { const i = y * WW + x, t = T[i]; let c; const n = hash(x >> 2, y >> 2), n1 = hash(x, y), L = field(LV, x, y), b = bay(x, y);
      if (RD[i] && (t===1 || t===2)) {
        const tabla = (x+Math.floor(y*.37))%5;
        c = BRIDGE[tabla===0 ? 0 : tabla===1 ? 4 : n>.5 ? 2 : 3];
      } else if (RD[i]) {
        const borde = d => !RD[i-d] || !RD[i+d] || !RD[i-WW*d] || !RD[i+WW*d];
        const k = borde(1) ? 0 : borde(3) ? 1 : borde(5) ? 2 : 3;
        c = ROAD[clamp(k+Math.floor(L*1.6+n*.72+(n1-.5)*.74),0,5)];
        if (k && n1>.975) c = ROAD[5];
        if (k===0 && n1<.32) c = prado[2+Math.floor(n*3)];
        if ((t===13 || t===17) && y%6===0) c = ROAD[1];
      } else if (t===1) {
        const d = seaD(x,y), onda = vn(x*.032,y*.068,12);
        const f = d*.18 + (onda-.5)*1.8 + hash(x>>3,y)*.29;
        c = SEA[clamp(Math.floor(f),0,6)];
        if (d<=1 || (f>1.1 && f<1.28 && onda>.42)) c = n1>.2 ? [240,255,235] : SEA[0];
        else if (hash(x>>3,y)>.974) c = SEA[clamp(Math.floor(f)-1,0,5)];
      } else if (t===2) {
        const orilla = d => T[i-d]!==2 || T[i+d]!==2 || T[i-d*WW]!==2 || T[i+d*WW]!==2;
        const fondo = orilla(2) ? 1 : orilla(6) ? 3 : orilla(12) ? 2 : .8;
        const ola = vn(x*.047,y*.11,27)*2.4 + hash(x>>3,y>>1)*.91;
        c = LAKE[Math.floor(fondo+ola)];
        if (hash(x>>3,y)>.96) c = LAKE[fondo>1 ? 6 : 4];
        if (CD[i]>=100) c = LAKE[7];
      }
      else if (t === CLIFF) { const k = CD[i]; const st = hash(x >> 1, 7) ; let base = k <= 1 ? HX('#a8c870') : k <= 2 ? HX('#5a7a3a') : mix(HX('#9a8a7a'), HX('#5a4e5a'), clamp((k - 2) / 11 + (st - .5) * .4, 0, 1)); if (k > 2 && (x + Math.floor(st * 4)) % 5 === 0) base = mix(base, HX('#3a3040'), .35); if (k > 2 && hash(x, y) > .93) base = mix(base, HX('#c8bcae'), .5); c = base; }
      else if (t===20) {
        // Pared de la grieta bajo Hoshimura. Los cortes de roca y la hierba
        // cuelgan dentro del hueco para conservar el límite exacto del salto.
        let up=0, dn=0;
        while (up<40 && T[i-(up+1)*WW]===20) up++;
        while (dn<40 && T[i+(dn+1)*WW]===20) dn++;
        const fisura=vn(x*.12,y*.04,29), bloque=hash(x>>3,(y-(x>>1))>>3);
        const repisa=Math.floor(2+fisura*5+n*2), h=up-repisa;
        const hiedra=Math.floor(vn(x*.07,1,16)*4+hash(x>>1,2)*2+n1);
        if (up<hiedra) c=prado[clamp(Math.floor(4.5+n*2-up*.8),0,6)];
        else if (dn<=Math.floor(fisura*3)) c=prado[dn===0 ? 0 : Math.floor(n1*3)];
        else if (up===hiedra) c=piedra[2];
        else if (h>11+4*fisura) c=piedra[1+(b>.85 && n>.7 ? 1 : 0)];
        else {
          const cara=Math.floor(fisura*4+bloque*2), luz=h===1 || h===8 ? 1 : h===0 || h===7 ? -2 : 0;
          c=piedra[clamp(Math.floor(3.6+cara+luz-up*.31+(n1>.94 ? 1 : 0)),1,8)];
        }
      }
      else if (t===PADDY) {
        const u=(x+((y>>2)&1)*3)%6, v=y%4;
        c = paddy[(u===2 || (v<2 && (u===1 || u===4))) ? 7-v-(n>.48 ? 0 : 1) : n1>.97 ? 3 : 1+Math.round(L)];
      } else if (t===19) {
        c = paddy[hash(x>>2,y>>2)>.65 ? 5 : 4];
      } else if (t===4 || t===5 || t===9 || t===13) {
        const claro = L*5 + vn(x*.046,y*.08,31)*2 + (n-.5)*.68 + (t===5 ? .4 : 0);
        c = prado[clamp(Math.floor(claro),0,6)];
        if (RD[i-1] || RD[i+1] || RD[i-WW] || RD[i+WW]) c = prado[n1>.63 ? 4 : 1];
        if (t===9 && n1>.985) c = [255,182,202];
      } else if (t===3) {
        const mojada = T[i+4*WW]===1 || T[i-4*WW]===1 || T[i+4]===1 || T[i-4]===1;
        c = arena[mojada ? (n>.5 ? 1 : 0) : clamp(Math.floor(1+L*3+n*.8),1,4)];
        if (n1>.993) c = [255,250,208];
      }
      else { const pal = P[t] || P[4]; let k = clamp(Math.floor(1.5 + (L - .5) * 3 + (n - .5) * 1.3 + b * .9), 0, 3); c = pal[k];
        if (t===10 && n1>.975) c = [[226,80,44],[240,140,50],[200,50,40]][(x+y)%3];
        if (t === 12 && n1 > .9) c = pal[0]; if (t === 18 && n1 > .97) c = HX('#6a9a50'); }
      // orillas: bancos oscuros junto al agua dulce
      if (t !== 2 && t !== 1 && !RD[i] && (T[i - WW * 2] === 2 || T[i + WW * 2] === 2 || T[i - 2] === 2 || T[i + 2] === 2)) c = mix(c, HX('#3a4a2e'), .45);
      if (t === 2 && (T[i - WW] !== 2 && T[i - WW] !== 1)) c = HX('#d6f0ff');
      const o = i * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
    return { T, RD, D, CD, seaD, field, LV };
  };

  // objetos del mundo (árboles, montañas, lugares): se colocan en una rejilla con azar
  const placeWorld = (W) => { const { T, RD } = W; const O = []; const r = sr(2026);
    const at = (x, y) => (x < 0 || y < 0 || x >= WW || y >= WH) ? 0 : T[(y | 0) * WW + (x | 0)];
    const nearRoad = (x, y, d) => { for (let a = -d; a <= d; a += 4) for (let b = -d; b <= d; b += 4) { const X = (x + a) | 0, Y = (y + b) | 0; if (X >= 0 && Y >= 0 && X < WW && Y < WH && RD[Y * WW + X]) return true; } return false; };
    const VAR = {}; const vr = (k, n, fn) => { const A = VAR[k] || (VAR[k] = Array.from({ length: n }, (_, i) => fn(i))); return A[Math.floor(r() * A.length)]; };
    const keep = []; const free = (x, y, d) => !keep.some(([a, b, rr]) => Math.abs(a - x) < d + rr && Math.abs(b - y) < (d + rr) * .7);
    // lugares primero (reservan espacio)
    const place = (spr, x, y, o = {}) => { const ob = Object.assign({ x, y, spr, k: 'static' }, o); O.push(ob); return ob; };
    const L = PLACES;
    const poblado = (k, x, y, o) => {
      const partes = MINI.poblado && MINI.poblado(k);
      const ancla = partes ? partes.fondo : MINI[k === 'inari' ? 'kurama' : k]();
      place(ancla, x, y, o);
      if (partes) for (const c of partes.casas) place(c.spr, x+c.dx, y+c.dy, c.o);
    };
    const mini = (k,x,y,foot,o) => {
      keep.push([x,y-10,foot]);
      poblado(k,x,y,{foot:[x-foot,y-26,x+foot,y+2],place:k,...o});
    };
    mini('gion',L.gion.x,L.gion.y+4,84,{gate:[L.gion.x,L.gion.y+8]});
    mini('hoshimura',L.hoshimura.x,L.hoshimura.y-6,86);
    mini('asakusa', L.asakusa.x, L.asakusa.y - 4, 74, { place: 'asakusa' });
    mini('kurama', L.kurama.x, L.kurama.y, 42, { place: 'kurama' });
    mini('zojoji', L.zojoji.x, L.zojoji.y, 48, { place: 'zojoji' });
    const tr = MINI.torii(1.15); place(tr, ISLAND.x, ISLAND.y + 2, { place: 'ryugu', foot: [ISLAND.x - 20, ISLAND.y - 4, ISLAND.x + 20, ISLAND.y + 2] }); keep.push([ISLAND.x, ISLAND.y, 40]);
    // torii flotante en el agua (Itsukushima) cerca de la isla
    place(MINI.torii(1.5), ISLAND.x - 100, ISLAND.y + 26, { refl: 1, foot: [0, 0, 0, 0] });
    // túnel de torii de Fushimi Inari
    const ip = ROADS[2]; const small = MINI.torii(.62, '#e8502a'); for (let s = 2; s < ip.length - 1; s++) { const [x0, y0] = ip[s], [x1, y1] = ip[s + 1]; const Ld = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t < Ld; t += 16) place(small, x0 + (x1 - x0) * t / Ld, y0 + (y1 - y0) * t / Ld + 4, { arch: 1 }); }
    poblado('inari', L.inari.x, L.inari.y - 6, { place: 'inari', foot: [L.inari.x - 40, L.inari.y - 30, L.inari.x + 40, L.inari.y - 6] }); keep.push([L.inari.x, L.inari.y - 10, 44]);
    // faroles de piedra y letreros junto a los caminos
    const lan = MINI.lantern(); [[1268, 730], [1332, 730], [1180, 760], [905, 200], [878, 200], [1426, 190], [1458, 190]].forEach(([x, y]) => place(lan, x, y));
    const sg = MINI.sign(); [[668, 872], [1236, 744], [1484, 308], [600, 960]].forEach(([x, y]) => place(sg, x, y, { k: 'static' }));
    // claros reservados para los santuarios de héroe y mazmorras (rpg-misiones.js)
    [[830, 200], [950, 210], [1380, 200], [1500, 200], [200, 700], [380, 1100], [500, 1180], [1060, 880], [1180, 420], [1300, 420], [1360, 760], [1596, 1186], [1540, 480], [1600, 420]].forEach(([x, y]) => keep.push([x, y, 24]));
    // obstáculos que se abren con dones (roca, luz, barca, viento, buceo, nube)
    const onRoad = (pts, types) => { for (let s2 = 0; s2 < pts.length - 1; s2++) { const [x0, y0] = pts[s2], [x1, y1] = pts[s2 + 1]; const Ld = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t < Ld; t += 2) { const x = x0 + (x1 - x0) * t / Ld, y = y0 + (y1 - y0) * t / Ld; if (types.includes(at(x, y))) return [Math.round(x), Math.round(y)]; } } return null; };
    const G = []; const gate = (id, need, xy, kind, o = {}) => { if (!xy) return; const g = Object.assign({ id, need, x: xy[0], y: xy[1], kind }, o); G.push(g); return g; };
    const bld = [ART.boulder(1), ART.boulder(2)];
    [[gate('roca-inari', 'roca', onRoad(ROADS[2], [10]), 'roca'), 0], [gate('roca-kurama', 'roca', onRoad(ROADS[1].slice(2), [13]), 'roca'), 1]].forEach(([g, k]) => { if (!g) return; g.y += 10; place(bld[k], g.x, g.y, { gate: g, foot: [g.x - 26, g.y - 14, g.x + 26, g.y + 4] }); keep.push([g.x, g.y, 30]); });
    const zg = gate('luz-zojoji', 'luz', onRoad(ROADS[6].slice(2), [17]), 'sombra'); if (zg) { zg.y += 12; place(ART.sombra(), zg.x, zg.y + 6, { gate: zg, foot: [zg.x - 34, zg.y - 20, zg.x + 34, zg.y + 6] }); keep.push([zg.x, zg.y, 40]); }
    const ag = gate('luz-aokigahara', 'luz', onRoad(ROADS[7], [18]), 'sombra'); if (ag) { place(ART.sombra(), ag.x, ag.y + 8, { gate: ag, foot: [ag.x - 34, ag.y - 20, ag.x + 34, ag.y + 8] }); keep.push([ag.x, ag.y, 40]); }
    // embarcadero del lago: buscar la orilla sur bajo la isla
    let dy0 = LISLE.y + 30; while (dy0 < WH && at(LISLE.x, dy0) === 2) dy0++;
    const dock = gate('barca-biwa', 'barca', [LISLE.x, dy0 + 10], 'muelle', { to: [LISLE.x, LISLE.y + 14] });
    keep.push([dock.x, dock.y, 30]);
    place(ART.hokora(), LISLE.x - 12, LISLE.y + 2, { trunk: 8 }); place(ART.cofre(), LISLE.x + 18, LISLE.y + 8, { cofre: 'cofre-biwa', trunk: 6 });
    const cr = gate('viento-grieta', 'viento', [520, 1040], 'grieta', { a: [548, 1008], b: [492, 1072] });
    gate('buceo-ryugu', 'buceo', [1604, 1204], 'remolino', { wx: 1664, wy: 1250 }); gate('nube-cielo', 'nube', [1650, 356], 'cima');
    place(MINI.torii(.9, '#e8b84a'), 1650, 344, { foot: [1636, 336, 1664, 346] });
    // Monte Fuji y montañas
    place(ART.fuji(330, 230), L.fuji.x, L.fuji.y - 4, { foot: [0, 0, 0, 0] }); keep.push([L.fuji.x, L.fuji.y - 40, 120]);
    const mts = Array.from({ length: 7 }, (_, i) => ART.mountain(i + 1, 110 + (i * 23) % 70, 80 + (i * 17) % 50, .3 + (i % 3) * .05));
    const snowM = Array.from({ length: 3 }, (_, i) => ART.mountain(40 + i, 120 + i * 20, 96 + i * 10, .55));
    for (let y = 30; y < WH; y += 40) for (let x = -20; x < WW + 40; x += 58) { const jx = x + (r() - .5) * 40, jy = y + (r() - .5) * 20; if (at(jx, jy - 4) !== 12) continue; if (Math.abs(jx - L.fuji.x) < 120 && jy < L.fuji.y && jy > 120) continue; const s = (jx > 1300 && jx < 1500 && jy < 220) || jy < 90 ? snowM[Math.floor(r() * 3)] : mts[Math.floor(r() * mts.length)]; place(s, jx, jy + 8, { k: 'mtn' }); }
    // árboles por zona
    const forest = { 6: ['cedar', 17, 6], 18: ['cedar', 16, 4], 7: ['broad', 21, 4], 9: ['sakura', 24, 3], 10: ['momiji', 22, 4], 8: ['pine', 27, 4], 11: ['bamboo', 13, 4] };
    Object.entries(forest).forEach(([tt, [kind, step, nv]]) => { tt = +tt; for (let y = 0; y < WH; y += step) for (let x = 0; x < WW; x += step) { const jx = x + (r() - .5) * step * .9, jy = y + (r() - .5) * step * .9; if (at(jx, jy) !== tt) continue; if (nearRoad(jx, jy, kind === 'bamboo' ? 12 : 14) || !free(jx, jy, 8)) continue;
      const pal = tt === 18 ? 'dark' : ''; const s = vr(kind + pal, nv, (i) => kind === 'cedar' && pal ? ART.cedar(i + 20) : ART[kind](i)); place(s, jx, jy, { k: 'tree', kind, amp: kind === 'bamboo' ? 1.9 : kind === 'cedar' ? .75 : 1, trunk: kind === 'bamboo' ? 6 : 4 }); } });
    // árboles sueltos, arbustos y rocas en el campo
    for (let i = 0; i < 900; i++) { const x = r() * WW, y = r() * WH; const t = at(x, y); if (nearRoad(x, y, 12) || !free(x, y, 10)) continue;
      if ((t === 4 || t === 5 || t === 13) && r() < .25) { const k = r() < .55 ? 'broad' : r() < .5 ? 'pine' : 'sakura'; place(vr(k, 4, (j) => ART[k](j + 9)), x, y, { k: 'tree', kind: k, amp: 1, trunk: 4 }); }
      else if ((t === 4 || t === 5 || t === 9 || t === 13) && r() < .5) place(vr('bush', 6, (j) => ART.bush(j)), x, y, { k: 'tree', kind: 'bush', amp: .3 });
      else if ((t === 14 || t === 4 || t === 3) && r() < .3) place(vr('rock', 4, (j) => ART.rock(j)), x, y, { trunk: 5 }); }
    // matas de hierba que se mecen
    const tufts = []; for (let i = 0; i < 5200; i++) { const x = r() * WW, y = r() * WH, t = at(x, y); if ((t === 4 || t === 5 || t === 13 || t === 9 || t === 8) && !RD[(y | 0) * WW + (x | 0)]) tufts.push([x, y, t, r()]); }
    // árboles pierden hojas: tipo de partícula
    return { O, tufts, G, dock };
  };

  // Ejes locales del cruce del Kamo. El camino baja 1 por cada 4 hacia
  // el oeste y el río se inclina al sureste. Las barandas siguen el camino.
  const puenteKamo = (g,cam,w,h) => {
    const x = PLACES.rio.x-cam.x, y = PLACES.rio.y-cam.y;
    if (x < -32 || x > w+32 || y < -32 || y > h+44) return;
    g.save();
    g.transform(1,-.25,.38,1,x,y);
    const m = g.getTransform();
    g.fillStyle = '#643338'; g.fillRect(-18,-9,36,18);
    for (let i=-18; i<18; i+=4) {
      g.fillStyle = '#ffc670'; g.fillRect(i,-8,1,16);
      g.fillStyle = i%3 ? '#d2793d' : '#b96033'; g.fillRect(i+1,-8,2,16);
    }
    for (const j of [-8,8]) {
      g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f-4);
      g.fillStyle = '#712135'; g.fillRect(-18,j-1,36,3);
      g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f-6);
      g.fillStyle = '#ff5935'; g.fillRect(-18,j-1,36,2);
      g.resetTransform();
      for (let i=-18; i<=18; i+=9) {
        const u = Math.round(m.e+i*m.a+j*m.c), v = Math.round(m.f+i*m.b+j*m.d);
        g.fillStyle = '#561f31'; g.fillRect(u-2,v-8,4,9);
        g.fillStyle = '#e73523'; g.fillRect(u-1,v-7,2,7);
        g.fillStyle = '#ffbd4e'; g.fillRect(u-2,v-9,4,2);
        g.fillStyle = '#fff2ac'; g.fillRect(u-1,v-10,2,1);
      }
    }
    g.restore();
  };

  const LARGO_MUELLE = 30, AMARRE = LARGO_MUELLE + 17;
  const FIN_PASOS = .20, ZARPE = .32;
  const balanceo = t => Math.round(Math.sin(t*2.2));
  // Un solo reloj para el casco y el pasajero, incluso al cargar en pleno cruce.
  const rumbo = v => {
    const k = clamp((v.t-ZARPE)/(1-2*ZARPE),0,1), d = Math.sign(v.y1-v.y0)*AMARRE;
    return v.y0 + d + (v.y1-v.y0-2*d)*k*k*(3-2*k);
  };
  const enIsla = (hero,dock) => Math.hypot(hero.x-dock.to[0],hero.y-dock.to[1]) < 60;
  // Los dos amarres de Biwa comparten las coordenadas de embarque de Kōji.
  // Se pintan sobre el agua y bajo los actores. Sólo los pilotes están de pie.
  const muellesBiwa = dock => {
    const tabla = ART.muelle(), barca = ART.barca();
    const pilote = mkSpr(8, 14, p => {
      const cedro = ramp('#8d4932'), cuerda = ramp('#edac55');
      p.rr(1,2,6,11,1,cedro);
      p.rr(1,6,6,3,1,cuerda);
      p.line(2,8,5,6,cuerda[4]);
      p.ell(4,3,3,2,cuerda);
      p.line(3,3,4,3,cedro[1]);
    });
    const orillas = [[dock.x,dock.y,1], [dock.to[0],dock.to[1],-1]];
    return (g,cam,t,w,h,hero,viaje,can) => {
      if (dock.x-cam.x < -24 || dock.x-cam.x > w+24 || dock.to[1]-cam.y > h+54 || dock.y-cam.y < -54) return;
      for (const [x,y,signo] of orillas) {
        const u = x-cam.x, v = y-cam.y;
        if (u < -24 || u > w+24 || v < -54 || v > h+54) continue;
        g.save();
        g.translate(u,v);
        g.scale(signo,signo);
        g.translate(0,-LARGO_MUELLE);
        const m = g.getTransform();
        // Ondas en el agua junto al amarre. La sombra y el canto conservan
        // altura en pantalla mientras el plano se inclina durante el giro.
        const ola = Math.sin(3*t+signo);
        g.fillStyle = 'rgba(179,249,239,' + (.55 + .25*ola) + ')';
        for (const j of [-1,1]) {
          g.fillRect(j*13-4,-4-Math.round(ola),8,1);
          g.fillRect(j*19-1,2,2,4);
        }
        for (let z=5; z>0; z-=2) {
          g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f+z);
          g.fillStyle = z===5 ? 'rgba(20,19,49,.32)' : z===3 ? '#402534' : '#8a4935';
          g.fillRect(-12,0,24,LARGO_MUELLE);
          g.fillRect(-16,0,32,10);
        }
        g.setTransform(m);
        g.drawImage(tabla.cv,-tabla.ax,-1);
        g.resetTransform();
        for (const j of [-13,13]) {
          const px = m.e + m.a*j + m.c*4, py = m.f + m.b*j + m.d*4;
          g.drawImage(pilote.cv,Math.round(px)-pilote.ax,Math.round(py)-pilote.ay);
        }
        g.restore();
      }
      const cruza = viaje?.tipo === 'barca';
      if (!cruza && !can('barca')) return;
      const y = cruza ? rumbo(viaje) : enIsla(hero,dock) ? dock.to[1]+AMARRE : dock.y-AMARRE;
      g.save();
      g.translate(dock.x-cam.x, Math.round(y)-cam.y);
      const m = g.getTransform(), ola = balanceo(t);
      g.fillStyle = 'rgba(171,245,237,.75)';
      for (const j of [-1,1]) {
        g.fillRect(j*15,-6+ola,1,11);
        g.fillRect(j*17,-2-ola,1,5);
      }
      // Los remos se recogen al atracar y siguen el plano del lago.
      if (cruza && viaje.t > ZARPE && viaje.t < 1-ZARPE) {
        const fase = (viaje.t-ZARPE)/(1-2*ZARPE);
        const palada = Math.sin(fase*Math.PI);
        for (const j of [-1,1]) {
          g.save();
          g.translate(j*10,0);
          g.rotate(j * Math.sign(viaje.y1-viaje.y0) * (fase-.5)*1.5);
          g.scale(j,1);
          g.fillStyle = '#693544'; g.fillRect(0,-1,5+5*palada,3);
          g.fillStyle = '#ffcb7c'; g.fillRect(0,-1,5+5*palada,1);
          g.fillStyle = '#b05c31'; g.fillRect(4+3*palada,-2,2+3*palada,4);
          g.restore();
        }
      }
      for (let z=2; z>=-3; z--) {
        g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f+ola+z);
        g.drawImage(barca.cv,-barca.ax,-barca.ay);
      }
      g.restore();
    };
  };

  // ------------------------------------------------------------------ escena del mundo
  const buildWorld = (onStep) => {
    const W = genWorld(onStep); const { O, tufts, G, dock } = placeWorld(W);
    const D = W.D;
    H.ambientar('mundo',D,WW,WH,O,W.T,W.RD);
    const ground = document.createElement('canvas'); ground.width = WW; ground.height = WH; ground.getContext('2d').putImageData(new ImageData(D, WW, WH), 0, 0);
    // minimapa (1 px = 8 px)
    const mm = document.createElement('canvas'); mm.width = WW / 8; mm.height = WH / 8; const mg = mm.getContext('2d'); mg.imageSmoothingEnabled = true; mg.drawImage(ground, 0, 0, mm.width, mm.height);
    const mi = mg.getImageData(0, 0, mm.width, mm.height); for (let j = 0; j < mm.height; j++) for (let i = 0; i < mm.width; i++) { const t = W.T[(j * 8 + 4) * WW + i * 8 + 4]; const o = (j * mm.width + i) * 4; if (t === 12) { mi.data[o] = 120; mi.data[o + 1] = 108; mi.data[o + 2] = 130; } if (W.RD[(j * 8 + 4) * WW + i * 8 + 4]) { mi.data[o] = 236; mi.data[o + 1] = 214; mi.data[o + 2] = 160; } } mg.putImageData(mi, 0, 0);
    // cubetas por fila para dibujar solo lo visible
    O.sort((a, b) => a.y - b.y); const BK = 64, buckets = Array.from({ length: Math.ceil(WH / BK) + 2 }, () => []); O.forEach(o => buckets[clamp(Math.floor(o.y / BK), 0, buckets.length - 1)].push(o));
    let maxH = 0; O.forEach(o => maxH = Math.max(maxH, o.spr.h)); maxH = Math.min(maxH, 260);
    // troncos para choques (rejilla 32 px)
    const TG = new Map(); O.forEach(o => { if (!o.trunk) return; const k = (o.x >> 5) + ',' + (o.y >> 5); (TG.get(k) || TG.set(k, []).get(k)).push(o); });
    const tufB = Array.from({ length: buckets.length }, () => []); tufts.forEach(t => tufB[clamp(Math.floor(t[1] / BK), 0, tufB.length - 1)].push(t));
    // brillos del agua y espuma
    const glints = []; const rg = sr(5); for (let i = 0; i < 9000; i++) { const x = rg() * WW | 0, y = rg() * WH | 0, t = W.T[y * WW + x]; if ((t === 1 || t === 2) && !W.RD[y * WW + x]) glints.push([x, y, rg() * 6.28, t === 1 ? W.seaD(x, y) : 9]); }
    const gB = Array.from({ length: buckets.length }, () => []); glints.forEach(t => gB[clamp(Math.floor(t[1] / BK), 0, gB.length - 1)].push(t));
    const falls = []; for (let y = 0; y < WH; y++) for (let x = 760; x < 830; x++) { if (W.CD[y * WW + x] >= 100) falls.push([x, y]); }
    const GO = O.filter(o => o.gate); const blocked = (x, y, fromX, fromY) => { x |= 0; y |= 0; if (x < 4 || y < 4 || x >= WW - 4 || y >= WH - 4) return true; for (const o of GO) { if (!o.gate.done && o.foot && x > o.foot[0] && x < o.foot[2] && y > o.foot[1] && y < o.foot[3]) return true; } const i = y * WW + x; const t = W.T[i]; if (W.RD[i]) return false; if (t === 1 || t === 2 || t === 12 || t === CLIFF || t === 20) return true; if (t === 18 && W.dark) return true; const f = W.T[(fromY | 0) * WW + (fromX | 0)]; const hi = (v) => v === 13 || v === 17 || v === 10; if (hi(f) !== hi(t) && !W.RD[(fromY | 0) * WW + (fromX | 0)]) return true;
      const k0 = x >> 5, k1 = y >> 5; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = TG.get((k0 + a) + ',' + (k1 + b)); if (L) for (const o of L) { const dx = o.x - x, dy = (o.y - 2 - y) * 1.6; if (dx * dx + dy * dy < (o.trunk + 4) ** 2) return true; } }
      for (const o of O) { if (o.gate && o.gate.done) continue; if (o.foot && o.foot[2] > o.foot[0] && x > o.foot[0] && x < o.foot[2] && y > o.foot[1] && y < o.foot[3]) return true; } return false; };
    const leafCol = { sakura: ['#ffd0e0', '#f8a8c8', '#ffffff'], momiji: ['#e85030', '#f08a30', '#c83028'], broad: ['#7ab84e', '#a8c858'], cedar: ['#5a8a4a'], bamboo: ['#a8c860', '#8ab050'], pine: [] };
    return { id: 'mundo', name: 'Mundo', w: WW, h: WH, ground, G, mini: mm, miniK: 8, buckets, BK, maxH, tufB, gB, falls, blocked, W, O, leafCol,
      puente: puenteKamo, biwa: muellesBiwa(dock),
      regionAt: (x, y) => { const t = W.T[(y | 0) * WW + (x | 0)]; for (const [id, p] of Object.entries(PLACES)) if (Math.hypot(p.x - x, p.y - y) < 90) return { id, name: p.name }; return { id: ZONE_OF[t] || 'llanura', name: REGION[t] || 'Llanura de Hoshimura' }; },
      // entrada a cada lugar recorrible (ciudades de rpg-mapa-ciudad.js / rpg-mapa-pueblos.js y templos de rpg-mapa-templos.js)
      baseTriggers: Object.entries(PLACES).filter(([k, p]) => p.town && K.rpgMapa.towns && K.rpgMapa.towns[p.town]).map(([k, p]) => ({ x: p.x, y: p.y + 16, r: 16, town: p.town, label: 'Entrar a ' + p.name })),
      marks: Object.entries(PLACES).filter(([k, p]) => p.kind !== 'zona').map(([k, p]) => ({ x: p.x, y: p.y, k: p.kind, id: k })) };
  };

  // ------------------------------------------------------------------ héroe y sombras (sprites propios, katana envainada al caminar)
  const HERO = {}; const heroFrames = (id = 'kaito') => { if (HERO[id]) return HERO[id]; const C = (RP().C || RP()._C); const FW = 72, FH = 72; const mk = (q, glow) => { const p = new (RP().Px)(FW, FH); C[id](p, Object.assign({ bob: 0, step: 0, lean: 0, face: 0, sheath: 1 }, q)); p.outline([22, 12, 34], .72, glow); const cv = p.canvas(); const fl = document.createElement('canvas'); fl.width = FW; fl.height = FH; const g = fl.getContext('2d'); g.translate(FW, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0); return { r: cv, l: fl }; };
    const glow = id === 'kaito' || id === 'zumian' || id === 'ino' ? null : [170, 90, 255];
    // Marcha de Kaito. El peso baja al apoyar el pie y el brazo acompaña
    // la pierna contraria. Los fotogramas se preparan una sola vez.
    if (id === 'kaito') {
      const walk = Array.from({ length: 12 }, (_, i) => {
        const ph = i * Math.PI / 6;
        return mk({ an: 'walk', i, bob: -Math.round(1.5 * Math.sin(ph) ** 2), lean: 1, sway: ph - .35 }, glow);
      });
      const respira = (i, face = 0) => mk({ an: 'idle', i, face, sway: i * Math.PI / 4 }, glow);
      const ciclo = Array.from({ length: 8 }, (_, i) => respira(i));
      // Dos respiraciones y un parpadeo. La charla reutiliza los cuadros de reposo.
      const idle = ciclo.concat(ciclo);
      idle[13] = respira(5, 3);
      const habla = [idle[0], respira(1, 5), respira(2, 2), idle[13], respira(0, 4), idle[4]];
      return (HERO[id] = { walk, idle, habla });
    }
    const out = { walk: Array.from({ length: 8 }, (_, i) => { const ph = i / 8 * Math.PI * 2; return mk({ bob: Math.abs(Math.sin(ph)) > .7 ? -1 : 0, step: Math.sin(ph) * .9, lean: 1, arm: .9 + Math.sin(ph) * .4, sway: ph }, glow); }), idle: Array.from({ length: 4 }, (_, i) => mk({ bob: [0, 0, 1, 1][i], sway: i * 1.57 }, glow)) };
    return (HERO[id] = out); };

  // ------------------------------------------------------------------ sonidos suaves
  let AC = null, gest = false; addEventListener('pointerdown', () => { gest = true; }, true); addEventListener('keydown', () => { gest = true; }, true); const ac = () => { if (!gest) return null; if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  const tone = (f, d, type = 'sine', v = .05, slide = 0, delay = 0) => { const a = ac(); if (!a) return; const t0 = a.currentTime + delay; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t0 + d); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .05); };
  const noise = (d, v = .06, f = 800, type = 'highpass', delay = 0) => { const a = ac(); if (!a) return; const t0 = a.currentTime + delay; const n = a.createBufferSource(), b = a.createBuffer(1, Math.max(1, a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 1.5); n.buffer = b; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = a.createGain(); g.gain.value = v; n.connect(fl); fl.connect(g); g.connect(a.destination); n.start(t0); };
  let windNode = null; const windStart = () => { const a = ac(); if (!a || windNode) return; const len = a.sampleRate * 2, b = a.createBuffer(1, len, a.sampleRate), ch = b.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = l * .98 + (Math.random() * 2 - 1) * .02; ch[i] = l * 3; } const n = a.createBufferSource(); n.buffer = b; n.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .6; const g = a.createGain(); g.gain.value = 0; n.connect(f); f.connect(g); g.connect(a.destination); n.start(); windNode = { n, f, g }; };
  const windSet = (w) => { if (!windNode || !AC) return; windNode.g.gain.setTargetAtTime(.012 + w * .028, AC.currentTime, .4); windNode.f.frequency.setTargetAtTime(380 + w * 260, AC.currentTime, .5); };
  const windStop = () => { if (windNode) { try { windNode.n.stop(); } catch (e) { } windNode = null; } };
  const SX = { turn: (d) => { noise(.55, .05, 900, 'bandpass'); tone(d > 0 ? 220 : 260, .5, 'triangle', .035, d > 0 ? 1.5 : .67); tone(523, .1, 'sine', .02, 0, .45); }, secret: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .35, 'triangle', .04, 0, i * .09)); tone(2093, .6, 'sine', .02, 0, .4); }, step: (soft) => noise(.05, soft ? .018 : .03, soft ? 2500 : 1200), sel: () => { tone(660, .06, 'square', .03); tone(990, .07, 'square', .025, 0, .05); }, enter: () => { tone(392, .12, 'triangle', .05); tone(523, .12, 'triangle', .05, 0, .09); tone(784, .3, 'triangle', .05, 0, .18); },
    shoji: () => { noise(.18, .08, 600, 'lowpass'); tone(140, .12, 'triangle', .07, .7, .12); }, bird: () => { const f = rnd(2200, 3200); tone(f, .07, 'sine', .015, 1.3); tone(f * 1.1, .06, 'sine', .012, 1.25, .1); },
    alert: () => { tone(880, .08, 'square', .04); tone(1320, .1, 'square', .04, 0, .08); },
    battle: () => { noise(.5, .16, 200, 'lowpass'); tone(70, .9, 'sine', .22, .5); tone(110, .5, 'sawtooth', .05, .4); noise(.25, .12, 3000, 'highpass', .35); tone(1600, .25, 'triangle', .05, .4, .35); [0, .12, .24].forEach((d, i) => tone(196 * (1 + i * .5), .35, 'square', .035, 1, .7 + d)); },
    talk: () => tone(rnd(520, 640), .03, 'square', .02) };

  // ------------------------------------------------------------------ motor común (mundo y ciudades)
  const mapaCerrado = () => {};
  const open = (opts = {}) => new Promise((resolveOpen) => {
    const root = document.createElement('div'); root.className = 'pm-root'; document.body.appendChild(root);
    const cv = document.createElement('canvas'); cv.className = 'pm-cv'; root.appendChild(cv); const g = cv.getContext('2d', { alpha: false });
    const fxc = document.createElement('canvas'); fxc.className = 'pm-cv pm-fx'; root.appendChild(fxc); const fg = fxc.getContext('2d');
    root.insertAdjacentHTML('beforeend', `<div class="pm-load"><b>Kotodama</b><small>Pintando el mundo…</small><i></i></div>
      <div class="pm-hud"><div class="pm-zone"><small></small><b></b></div>
      <div class="pm-mini"><canvas></canvas><div class="pm-ring"><span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="o">O</span><i class="pm-needle"></i><i class="pm-needle pm-n2"></i></div></div>
      <div class="pm-goal"><div class="pm-g2"><small>Encargo</small><em></em><b></b><p></p></div><div class="pm-g1"><small>Historia</small><em></em><b></b><p></p></div></div><div class="pm-obj"><small>Objetivo</small><b></b><p></p></div>
      <div class="pm-stick"><i></i></div><button class="pm-a" aria-label="A"><b>A</b><small></small></button><div class="pm-rot"><button class="pm-rl" aria-label="Girar a la izquierda"><svg viewBox="0 0 40 40"><path d="M30 25 A12 9 0 1 1 25 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M19 6 L28 11 L21 18 Z" fill="currentColor"/></svg><b>L1</b></button><button class="pm-rr" aria-label="Girar a la derecha"><svg viewBox="0 0 40 40"><path d="M10 25 A12 9 0 1 0 15 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M21 6 L12 11 L19 18 Z" fill="currentColor"/></svg><b>R1</b></button></div><div class="pm-secret"><small>Secreto</small><b></b></div><button class="pm-exit" aria-label="Salir"><svg viewBox="0 0 20 20"><path d="M5 5 L15 15 M15 5 L5 15" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg></button>
      <div class="pm-say"><b></b><em></em><div class="pm-frase"><span aria-hidden="true"></span><p></p></div></div><div class="pm-title"><small></small><b></b><em></em></div><div class="pm-kanji"><b></b><small></small></div></div>`);
    const $ = (s) => root.querySelector(s);
    const mcv = $('.pm-mini canvas'), mgc = mcv.getContext('2d'); mcv.width = 120; mcv.height = 120;
    let W = 0, Hh = 0, SC = 1, closed = false, scene = null, mode = 'world';
    let resguardo = null;
    // Medir la ventana real de juego, también al cambiar de pantalla sin
    // cambiar de orientación. Los dos lienzos conservan el mismo píxel físico.
    const fit = () => {
      const sw = root.clientWidth, sh = root.clientHeight;
      if (!sw || !sh) return false;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const portrait = sh > sw * 1.1;
      const target = (portrait ? 250 : 300) * ((scene?.zoom || 300) / 300);
      const dev = Math.max(1, Math.round(Math.min(sw,sh) * dpr / target));
      const w = Math.ceil(sw * dpr / dev), h = Math.ceil(sh * dpr / dev);
      root.classList.toggle('pm-port',portrait);
      if (W === w && Hh === h && SC === dev / dpr) return false;
      resguardo = null; W = w; Hh = h; SC = dev / dpr;
      for (const c of [cv,fxc]) {
        c.width = W; c.height = Hh;
        c.style.width = (W * SC) + 'px'; c.style.height = (Hh * SC) + 'px';
      }
      g.imageSmoothingEnabled = fg.imageSmoothingEnabled = false;
      return true;
    };
    fit();
    // ---- estado
    const hero = { x: PLACES.hoshimura.x + 10, y: PLACES.hoshimura.y + 30, face: 1, t: 0, moving: 0, fr: heroFrames('kaito'), stride: 0, pace: 0 };
    const cam = { x: 0, y: 0 };
    // ---- vista giratoria (L1/R1): el suelo gira en 3D alrededor del héroe y todo lo que está de pie
    // (árboles, templos, gente) sigue de frente. Lo que estaba escondido detrás aparece al girar.
    // k = cara 0..3 (0 = mirando al norte, como siempre; 2 = desde el otro lado). Secretos: scene.secrets.
    const view = { k: 0, a: 0, from: 0, to: 0, t: 1, q: 0, tilt: 1, z: 1 };
    const turning = () => view.t < 1;
    // punto del mundo → pantalla con la vista girada (para flechas y marcas dibujadas en la pantalla)
    const toScr = (wx, wy) => { if (!(view.k || turning())) return [wx - cam.x, wy - cam.y]; const c = Math.cos(view.a), sn = Math.sin(view.a), zx = view.z, zy = view.z * view.tilt; const dx = wx - (cam.x + W / 2), dy = wy - (cam.y + Hh / 2); return [W / 2 + zx * (c * dx - sn * dy), Hh / 2 + zy * (sn * dx + c * dy)]; };
    const secOn = (q) => { try { return !q.when || !!q.when(); } catch (e) { return false; } };
    const secAlpha = (q) => { if (!secOn(q)) return 0; const caras = [].concat(q.cara); let m = 0; for (const k of caras) m = Math.max(m, Math.cos(view.a - k * Math.PI / 2)); return Math.pow(clamp(m, 0, 1), 8); };
    const secTriggers = () => { const s = scene; if (!s || !s.secrets || turning()) return []; const out = []; for (const q of s.secrets) { if (secAlpha(q) < .9) {
          if (q.hint && secOn(q)) out.push({ x: q.x, y: q.y + 8, r: q.r, label: 'Leer la piedra', talk: () => say('', q.hint) });
          continue;
        }
        const d = Math.hypot(q.x - hero.x, q.y - hero.y);
        if (!ST.secretos[q.id] && d < 230) { ST.secretos[q.id] = 1; save(); secretFound(q); }
        if (ST.secretos[q.id] === 2 && q.once) continue; out.push({ x: q.x, y: q.y + (q.dy || 8), r: q.r || 20, label: q.label || 'Mirar', talk: q.talk ? (sayF, h) => q.talk(sayF, h, () => { ST.secretos[q.id] = 2; save(); }, API) : null, act: q.act ? () => jugarSecreto(q) : null }); } return out; };
    const turn = (d) => {
      if (busy || sayOpen || closed || pausada()) return;
      // Hasta una vuelta completa contando el tramo actual. Un toque inverso
      // anula un paso pendiente sin cortar en seco la animación en curso.
      if (turning()) { view.q = clamp(view.q + d, -3, 3); return; }
      ac(); view.from = view.a; view.to = view.a + d * Math.PI / 2;
      view.k = (view.k + d + 4) % 4; view.t = 0; hero.moving = 0; SX.turn(d);
    };
    const stepView = (dt) => {
      if (!turning()) return;
      const duration = .78, progress = view.t + dt / duration;
      if (progress >= 1) {
        view.t = 1; view.a = view.k * Math.PI / 2; view.tilt = 1; view.z = 1;
        if (busy || sayOpen || closed || overlayOpen()) view.q = 0;
        if (!view.q) return;
        const d = Math.sign(view.q); view.q -= d; turn(d);
        // Conservar la fracción de cuadro sobrante al encadenar giros.
        view.t = progress - 1;
      } else view.t = progress;
      const k = view.t, e = k * k * (3 - 2 * k);
      view.a = view.from + (view.to - view.from) * e;
      const b = Math.sin(Math.PI * k) ** 2;
      view.tilt = 1 - .38 * b; view.z = 1 - .10 * b;
    };
    let worldScene = null, worldPos = null; const towns = {}; const tStack = []; // pila: ciudad → templo por dentro → volver a la ciudad
    const ENS = []; let busy = 1, inv = 0, T = 0, last = performance.now();
    const PT = [], STREAK = [], BIRDS = [];
    let wind = 1, zoneName = '', zoneT = 0; const goals = { main: null, side: null }; let aims = { main: null, side: null }, objKey = '';
    // ---- entrada: palanca táctil, teclado y control
    const keys = {}; let stick = null, aPress = 0; const stickEl = $('.pm-stick');
    const kd = (e) => { if (pausada()) return; keys[e.key.toLowerCase()] = 1; if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'z') { if (!e.repeat && (sayOpen || !busy) && !overlayOpen()) aPress = 1; e.preventDefault(); } if (e.key === 'Escape') close(); if (!e.repeat && (e.key.toLowerCase() === 'e' || e.key === 'PageDown')) turn(1); if (!e.repeat && (e.key.toLowerCase() === 'q' || e.key === 'PageUp')) turn(-1); }; const ku = (e) => { keys[e.key.toLowerCase()] = 0; };
    // El menú puede cerrar el mapa por código sin dejar pasar toques al juego.
    const bloquear = e => { if (pausada() && (e.type !== 'click' || e.isTrusted)) e.stopImmediatePropagation(); };
    for (const t of ['pointerdown', 'pointermove', 'click']) root.addEventListener(t, bloquear, true);
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    cv.addEventListener('pointerdown', (e) => { ac(); windStart(); if (sayOpen) { aPress = 1; return; } stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }; const rect = root.getBoundingClientRect(); stick.left = rect.left; stick.top = rect.top; stickEl.style.left = e.clientX - stick.left + 'px'; stickEl.style.top = e.clientY - stick.top + 'px'; stickEl.classList.add('on'); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const m = Math.hypot(dx, dy), R = 46; if (m > R) { stick.x0 += dx * (1 - R / m); stick.y0 += dy * (1 - R / m); dx = e.clientX - stick.x0; dy = e.clientY - stick.y0; stickEl.style.left = stick.x0 - stick.left + 'px'; stickEl.style.top = stick.y0 - stick.top + 'px'; } stick.dx = dx / R; stick.dy = dy / R; stickEl.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; });
    const up = (e) => { if (stick && e.pointerId === stick.id) { stick = null; stickEl.classList.remove('on'); stickEl.firstElementChild.style.transform = ''; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $('.pm-a').addEventListener('pointerdown', (e) => { e.stopPropagation(); ac(); windStart(); aPress = 1; });
    $('.pm-exit').addEventListener('click', () => close());
    $('.pm-rr').addEventListener('pointerdown', (e) => { e.stopPropagation(); windStart(); turn(1); }); $('.pm-rl').addEventListener('pointerdown', (e) => { e.stopPropagation(); windStart(); turn(-1); });
    let padA = 0, padR1 = 0, padLeft = 0; const input = () => { let x = 0, y = 0; if (keys.arrowleft || keys.a) x -= 1; if (keys.arrowright || keys.d) x += 1; if (keys.arrowup || keys.w) y -= 1; if (keys.arrowdown || keys.s) y += 1;
      const gps = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; for (const gp of gps) { const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.hypot(ax, ay) > .25) { x += ax; y += ay; } const b = (i) => gp.buttons[i] && gp.buttons[i].pressed; if (b(14)) x -= 1; if (b(15)) x += 1; if (b(12)) y -= 1; if (b(13)) y += 1; }
      if (stick) { x += stick.dx; y += stick.dy; } const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } return { x, y, m: Math.min(1, m) }; };
    const soltarEntrada = () => {
      aPress = 0; padA = padR1 = padLeft = 1;
      for (const k in keys) keys[k] = 0;
      if (stick) up({ pointerId: stick.id });
    };
    // Consumir el botón que cerró la pausa, también al volver a un diálogo.
    const dejarPausa = K.rpgPausa?.alVolver?.(soltarEntrada);
    // ---- progreso del mundo: dones, rocas rotas, cofres y lugares visitados (se guarda en el aparato)
    const LS = 'kRpgMapa'; const ST = opts.state ? Object.assign(opts.state, { rotas: opts.state.rotas || {}, cofres: opts.state.cofres || {}, visto: opts.state.visto || {}, secretos: opts.state.secretos || {} }) : (() => { try { return Object.assign({ rotas: {}, cofres: {}, visto: {}, secretos: {} }, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) { return { rotas: {}, cofres: {}, visto: {}, secretos: {} }; } })();
    const save = () => { if (!opts.state) try { localStorage.setItem(LS, JSON.stringify(ST)); } catch (e) { } if (opts.onSave) opts.onSave(ST); };
    const habsQ = (opts.habs || '').split(',').filter(Boolean);
    const can = (h) => { try { if (K.rpgM && K.rpgM.can) return !!K.rpgM.can(h); } catch (e) { } return habsQ.includes(h) || habsQ.includes('todo'); };
    const nubeShiun = ART.nube();
    const HAB = { roca: 'Fuerza de Zumian', luz: 'Fuego zorro de Hoshi', barca: 'Barca de Kōji', viento: 'Salto del tengu', buceo: 'Burbuja de Ryūjin', nube: 'Nube Shiun' };
    const HINT = { roca: 'Una roca enorme tapa el camino. Haría falta alguien con la fuerza de un luchador de sumo.', luz: 'Una oscuridad espesa se traga el camino. Sin una luz mágica no se ve nada.', barca: 'El otro muelle lleva al santuario de la isla. Necesitas una barca para cruzar. Busca al barquero en el río Kamo.', viento: 'La grieta es demasiado ancha para saltarla. Quizás con la ayuda del viento…', buceo: 'Un remolino gira en el mar. Algo brilla muy al fondo, pero no se puede respirar ahí abajo.', nube: 'La cima del Fuji. Las nubes pasan muy cerca… si tan solo pudieras subirte a una.' };
    const gateLabel = (g) => can(g.need) ? { roca: 'Romper la roca', luz: 'Encender el fuego zorro', barca: 'Subir a la barca', viento: 'Saltar con el viento', buceo: 'Bucear', nube: 'Llamar a la nube' }[g.need] : 'Mirar';
    // El origen siempre queda en tierra. Un guardado a mitad de trayecto
    // incluye el progreso para terminarlo al cargar, sin dejar al héroe en agua.
    let viaje = null;
    const trayecto = (tipo, x1, y1, x0 = hero.x, y0 = hero.y, ajuste = 0) =>
      ({ tipo, x0, y0, x1, y1, ajuste, x: hero.x, y: hero.y, t: 0 });
    const cruzarBiwa = v => {
      // La última parte recorre el muelle opuesto en sentido inverso.
      const ida = v.t < .5, u = Math.min(v.t,1-v.t), d = Math.sign(v.y1-v.y0);
      const x = ida ? (v.x ?? v.x0) : v.x1, y = ida ? (v.y ?? v.y0) : v.y1 + v.ajuste;
      const borde = ida ? v.y0 + d*LARGO_MUELLE : v.y1 - d*LARGO_MUELLE;
      const paso = clamp(u/FIN_PASOS,0,1), salto = clamp((u-FIN_PASOS)/(ZARPE-FIN_PASOS),0,1);
      const anterior = hero.x, alto = 3 - balanceo(T);
      hero.x = x + (v.x0-x)*paso;
      hero.y = y + (borde-y)*paso + (rumbo(v)-borde)*salto;
      hero.jump = alto*salto + 10*Math.sin(Math.PI*salto);
      hero.ride = u >= ZARPE ? 'barca' : null;
      hero.moving = u < FIN_PASOS;
      hero.stride = ((ida ? paso : 1-paso) * Math.hypot(v.x0-x,borde-y)/44) % 1;
      if (view.k % 2) hero.face = view.k===1 ? -d : d;
      else if (Math.abs(hero.x-anterior)>.1) hero.face = Math.sign(hero.x-anterior)*(view.k===2 ? -1 : 1);
    };
    const recorrer = async (v, reanudar = false) => {
      viaje = v;
      const nube = v.tipo === 'nube', salto = v.tipo === 'viento';
      const dx = v.x1 - v.x0, dy = v.y1 - v.y0;
      const tramo = nube ? Math.min(3200, 600 + Math.hypot(dx, dy) * 1.6) : salto ? 800 : 2600;
      const total = tramo + (nube ? 1400 : 0), inicio = v.t;
      hero.ride = nube ? v.tipo : null;
      if (v.tipo === 'barca') $('.pm-a').classList.remove('hint');
      const colocar = t => {
        v.t = t;
        if (v.tipo === 'barca') return cruzarBiwa(v);
        const ms = t * total, k = nube ? clamp((ms - 700) / tramo, 0, 1) : t;
        const e = salto ? k : k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        hero.x = v.x0 + dx * e;
        hero.y = v.y0 + dy * e;
        if (nube) {
          hero.alt = 90 * Math.min(1, ms / 700, (total - ms) / 700);
          if (ms >= 700) hero.face = dx > 0 ? 1 : -1;
        } else if (salto) hero.jump = Math.sin(t * Math.PI) * 46;
      };
      colocar(inicio);
      if (reanudar) { camTo(true); await iris(true); if (closed) return; }
      await anim(total * (1 - inicio), k => {
        const anterior = v.t;
        colocar(inicio + k * (1 - inicio));
        camTo(false, v.tipo === 'barca' ? (v.t-anterior)*total/1000 : 1/60);
      });
      hero.ride = null; hero.alt = hero.jump = 0; hero.moving = 0;
      if (v.tipo !== 'barca') hero.y += v.ajuste;
      viaje = null;
    };
    const gateAct = async (g) => { if (!can(g.need)) { await say('', HINT[g.need]); return; } hero.moving = 0;
      if (g.need === 'roca') { await say('Zumian', '¡Déjamelo a mí! ¡Dosukoi!'); SX.battle && noise(.4, .2, 200, 'lowpass'); for (let k = 0; k < 40; k++) PT.push({ x: g.x + rnd(-18, 18), y: g.y - rnd(4, 30), vx: rnd(-90, 90), vy: rnd(-140, -40), gr: 380, life: rnd(.6, 1.1), c: ['#9a8e84', '#6a5e58', '#c8bcae'][k % 3], s: k % 3 ? 2 : 3 }); shakeT = .5; g.done = 1; ST.rotas[g.id] = 1; save(); return; }
      if (g.need === 'luz') { await say('Hoshi', 'Fuego zorro, ¡muéstranos el camino!'); for (let k = 0; k < 30; k++) PT.push({ x: hero.x + rnd(-10, 10), y: hero.y - 40, vx: (g.x - hero.x) * rnd(.8, 1.4), vy: (g.y - hero.y - 20) * rnd(.8, 1.4), life: 1, c: k % 2 ? '#7fd8ff' : '#c8f4ff', s: 2, fade: 1 }); await new Promise(r => setTimeout(r, 700)); g.done = 1; ST.rotas[g.id] = 1; save(); return; }
      if (g.need === 'barca') {
        const there = enIsla(hero,g);
        const from = there ? g.to : [g.x, g.y], to = there ? [g.x, g.y] : g.to;
        return recorrer(trayecto('barca', to[0], to[1], from[0], from[1], there ? 8 : -6));
      }
      if (g.need === 'viento') {
        const to = Math.hypot(hero.x - g.a[0], hero.y - g.a[1]) < Math.hypot(hero.x - g.b[0], hero.y - g.b[1]) ? g.b : g.a;
        hero.face = to[0] > hero.x ? 1 : -1; tone(500, .4, 'triangle', .04, 2.2); noise(.5, .07, 1500);
        for (let k = 0; k < 4; k++) STREAK.push({ x: hero.x - 60, y: hero.y - 20 - k * 8, t: 0, len: 40, d: 1, cu: true });
        await recorrer(trayecto('viento', to[0], to[1])); shakeT = .2; return;
      }
      if (g.need === 'buceo') { await say('', 'La burbuja de Ryūjin envuelve a Kaito. ¡Al fondo del mar!'); await dive(); await chapter('ryugu'); await iris(true); return; }
      if (g.need === 'nube') { await say('', 'Kaito silba hacia el cielo… ¡la Nube Shiun baja girando!'); hero.ride = 'nube'; await anim(1600, (k) => { hero.alt = k * k * 260; camTo(false); }); await anim(500, (k) => { fg.fillStyle = `rgba(255,250,240,${k})`; fg.fillRect(0, 0, W, Hh); }); await chapter('cielo'); hero.ride = null; hero.alt = 0; await iris(true); return; } };
    const chapter = async (id) => { root.style.visibility = 'hidden'; fg.clearRect(0, 0, W, Hh); try { if (K.rpgM && K.rpgM.enter) await K.rpgM.enter(id); if (opts.onChapter) await opts.onChapter(id); } catch (e) { } root.style.visibility = ''; };
    const dive = () => anim(1400, (k) => { fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, W, Hh); fg.fillStyle = `rgba(10,40,90,${k})`; fg.fillRect(0, 0, W, Hh); for (let i = 0; i < 40; i++) { const x = hash(i, 1) * W, y = Hh - ((k * 1.6 + hash(i, 2)) % 1) * Hh * 1.2; fg.fillStyle = 'rgba(200,240,255,.8)'; fg.fillRect(Math.round(x + Math.sin(k * 20 + i) * 3), Math.round(y), 2, 2); } });
    let shakeT = 0;
    // ---- viajar en la nube (después del final): elegir un lugar visitado y volar
    const flyBtn = document.createElement('button'); flyBtn.className = 'pm-fly'; flyBtn.textContent = 'Nube'; root.querySelector('.pm-hud').appendChild(flyBtn);
    const flyList = document.createElement('div'); flyList.className = 'pm-list'; root.querySelector('.pm-hud').appendChild(flyList);
    const flyTo = async id => {
      const p = PLACES[id]; if (!p || pausada()) return;
      busy = 1; SX.enter(); await recorrer(trayecto('nube', p.x + 10, p.y + 36)); busy = 0;
    };
    flyBtn.onclick = () => { if (busy && !flyList.classList.contains('on')) return; SX.sel(); const ids = Object.keys(PLACES).filter(k => ST.visto[k]); flyList.innerHTML = '<h3>Viajar en la nube</h3>' + ids.map(k => `<button data-k="${k}">${PLACES[k].name}</button>`).join('') + '<button data-k="">Cancelar</button>'; flyList.classList.add('on'); busy = 1; flyList.querySelectorAll('button').forEach(b => b.onclick = () => { flyList.classList.remove('on'); busy = 0; if (b.dataset.k) flyTo(b.dataset.k); }); };
    // ---- diálogos
    // Kaito y los vecinos presentes tienen retrato. La narración y los
    // mensajes de objetos conservan todo el ancho del cuadro.
    const caraDelVecino = (box, name) => {
      const vecino = name && scene?.actors?.().find(a => a.talking && a.name === name);
      const responde = name === 'Kaito';
      const busto = responde ? fase => heroFrames().habla[fase].l : vecino?.fr?.busto;
      box.classList.toggle('pm-kaito', responde);
      let cv = box.querySelector('canvas');
      box.classList.toggle('pm-vecino', !!busto);
      if (!busto) { cv?.remove(); return null; }
      if (!cv) {
        cv = document.createElement('canvas');
        cv.width = cv.height = 36;
        cv.setAttribute('aria-hidden', 'true');
        box.prepend(cv);
      }
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const inicio = performance.now();
      let anterior = -1;
      return (habla, fin) => {
        const t = performance.now() - inicio;
        // Los labios siguen el avance del texto. Mientras se espera la
        // respuesta basta con respirar y pestañear, sin otro temporizador.
        const fase = quieto ? 0 : habla ? [0, 1, 2, 1, 0, 1][Math.floor(t / 95) % 6]
          : t % 3450 > 3280 ? 3 : fin === '!' && t < 2600 ? 4 : t % 2650 > 1780 ? 5 : 0;
        if (anterior === fase) return;
        anterior = fase;
        g.clearRect(0, 0, 36, 36);
        if (responde) g.drawImage(busto(fase), 20, 2, 36, 36, 0, 0, 36, 36);
        else g.drawImage(busto(fase), 0, 0);
      };
    };
    let sayOpen = false;
    const say = (name, text, pagina) => new Promise(res => {
      const box = $('.pm-say'), cara = caraDelVecino(box, name);
      box.querySelector('b').textContent = name || '';
      const pEl = box.querySelector('p'), accion = $('.pm-a small');
      // Reservar toda la frase desde el primer cuadro evita desplazar el retrato al escribir.
      box.querySelector('span').textContent = text;
      box.querySelector('em').textContent = pagina?.total > 1 ? pagina.n + ' / ' + pagina.total : '';
      accion.textContent = 'Mostrar';
      root.classList.add('pm-charla');
      pEl.textContent = ''; box.classList.add('on'); sayOpen = true;
      let i = 0; aPress = 0;
      const tick = () => {
        if (closed) return;
        if (aPress && i < text.length) { aPress = 0; i = text.length; }
        if (i < text.length) {
          i++; pEl.textContent = text.slice(0, i);
          cara?.(!/[.,…!?]/.test(text[i - 1]));
          if (i % 3 === 0) SX.talk();
          setTimeout(tick, 22); return;
        }
        pEl.textContent = text; box.classList.add('done');
        accion.textContent = pagina?.ultima ? 'Cerrar' : 'Seguir';
        const wait = () => {
          if (closed) return;
          if (aPress) {
            aPress = 0; box.classList.remove('on', 'done'); sayOpen = false;
            root.classList.remove('pm-charla'); accion.textContent = '';
            SX.sel(); res(); return;
          }
          cara?.(false, text[text.length - 1]);
          requestAnimationFrame(wait);
        };
        wait();
      };
      tick();
    });
    // ---- cartel de zona y título de ciudad
    const zoneShow = (name, sub) => { if (name === zoneName) return; zoneName = name; if (opts.onZone) try { opts.onZone({ nombre: name, escena: mode === 'world' ? 'mundo' : scene.id, region: sub || '' }); } catch (e) { } const e = $('.pm-zone'); e.querySelector('b').textContent = name; e.querySelector('small').textContent = sub || ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
    const titleCard = (kan, name, sub) => { const e = $('.pm-title'); e.querySelector('small').textContent = kan; e.querySelector('b').textContent = name; e.querySelector('em').textContent = sub || ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
    // ---- enemigos del mapa (sombras)
    const setPatrol = en => {
      en.pack = RP().patrol ? RP().patrol(en.zone, en.base, en.cycle++) : [en.base];
      en.id = en.pack[0];
      en.fr = heroFrames(en.id);
    };
    const spawnEnemies = () => {
      ENS.length = 0;
      const cycles = {};
      ENEMIES.forEach(([x, y, base, zone], i) => {
        const key = zone + '-' + base;
        if (cycles[key] == null) cycles[key] = Math.floor(rnd(0, 12));
        const en = { x, y, hx: x, hy: y, base, zone, cycle: cycles[key]++, face: -1, t: rnd(0, 4), wx: 0, wy: 0, wt: 0, alive: 1, i, alert: 0 };
        setPatrol(en);
        ENS.push(en);
      });
    };
    // ---- mundo de cámara
    const camTo = (snap, dt = 1 / 60) => {
      // Mismo seguimiento a 60 Hz, con el tiempo real de cada cuadro.
      if (!snap && view.t === 0) return;
      const follow = 1 - Math.pow(.86, 60 * dt);
      const s = scene; let tx = Math.round(hero.x - W / 2), ty = Math.round(hero.y - 30 - (hero.alt || 0) * .7 - Hh / 2); // con la vista de lado (cara 1 o 3) la pantalla cubre Hh de ancho y W de alto en el mundo
      const side = view.k % 2 === 1, ex = (side ? Hh : W) / 2, ey = (side ? W : Hh) / 2; let ccx = tx + W / 2, ccy = ty + Hh / 2; const pu = view.k ? (s.padUp || 0) : 0; const xl = ex - (view.k === 1 ? pu : 0), xh = s.w - ex + (view.k === 3 ? pu : 0), yh = s.h - ey + (view.k === 2 ? pu : 0); ccx = xh - xl < 0 ? (xl + xh) / 2 : clamp(ccx, xl, xh); ccy = yh - ey < 0 ? (ey + yh) / 2 : clamp(ccy, ey, yh); tx = Math.round(ccx - W / 2); ty = Math.round(ccy - Hh / 2); if (snap) { cam.x = tx; cam.y = ty; } else { cam.fx = (cam.fx == null ? tx : cam.fx) + (tx - cam.fx) * follow; cam.fy = (cam.fy == null ? ty : cam.fy) + (ty - cam.fy) * follow; cam.x = Math.round(cam.fx); cam.y = Math.round(cam.fy); } if (snap) { cam.fx = tx; cam.fy = ty; } };
    // ---- viento: base suave con ráfagas
    const windAt = (t) => { const gust = Math.max(0, Math.sin(t * .37) + Math.sin(t * .91 + 1.3) * .8 - .6); return .7 + Math.sin(t * .13) * .25 + gust * 1.6; };
    // ---- dibujar objeto con copa que se mece
    // Las luces pertenecen al objeto, no al plano del suelo. Se proyecta el pie
    // y sólo entonces se sube a la altura del farol, aun durante el giro.
    const luces = new Map(), fija = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const farol = { dy: -57, r: 11, c: '255,183,75', a: .34 };
    const luzObjeto = (o, x, y) => {
      const l = o.glow || farol;
      const r = l.r || 8, color = l.c || '255,210,120', clave = color + '/' + r;
      const radio = Math.ceil(r * 2.2);
      let halo = luces.get(clave);
      if (!halo) {
        halo = document.createElement('canvas');
        halo.width = halo.height = radio * 2 + 1;
        const z = halo.getContext('2d');
        const grad = z.createRadialGradient(radio, radio, 0, radio, radio, radio);
        grad.addColorStop(0, 'rgba(' + color + ',1)');
        grad.addColorStop(.43, 'rgba(' + color + ',.46)');
        grad.addColorStop(1, 'rgba(' + color + ',0)');
        z.fillStyle = grad; z.fillRect(0, 0, halo.width, halo.height);
        luces.set(clave, halo);
      }
      const pulso = fija ? 1 : 1 + .09 * Math.sin(5 * T + o.x) + .04 * Math.sin(11 * T + o.y);
      const cx = Math.round(x), cy = Math.round(y + (l.dy ?? -57));
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = Math.min(.7, (l.a ?? .1) * pulso * (o.sec ?? 1));
      g.drawImage(halo, cx - radio, cy - radio);
      if (o.lamp) {
        g.fillStyle = '#ffdf7a';
        g.fillRect(cx - 2, cy - 1, 5, 4);
        g.fillRect(cx + (pulso > 1 ? 0 : -1), cy - 3, 2, 2);
      }
      g.restore();
    };
    // Claros entre las ramas. Un solo dibujo de luz, con la base de los rayos
    // en el terreno y la altura en pantalla, igual que los faroles.
    let haz, recorte, nube;
    const crearHaz = () => {
      const luz = document.createElement('canvas'); luz.width=278; luz.height=302;
      const c=luz.getContext('2d'), grad=c.createLinearGradient(0,0,0,300);
      grad.addColorStop(0,'#fff4c800'); grad.addColorStop(.34,'#ffe092b0');
      grad.addColorStop(.7,'#ffe09d82'); grad.addColorStop(1,'#ffd06900');
      c.fillStyle=grad;
      for (const [x,ancho,a] of [[0,120,.28],[16,19,.43],[39,5,.46],[47,48,.31],[57,19,.47],[101,6,.32],[113,4,.4]]) {
        c.globalAlpha=a; c.beginPath(); c.moveTo(x,0); c.lineTo(x+ancho,0);
        c.lineTo(x+ancho+158,300); c.lineTo(x+141,300); c.fill();
      }
      return luz;
    };
    const atmosfera = id => {
      const noche = id==='zojoji', bosque = id==='kurama' || id==='inari';
      const tarde = id==='hoshimura' || id==='asakusa';
      const t = fija ? 0 : T;
      g.save();
      if (!noche) {
        haz ||= crearHaz();
        g.globalCompositeOperation = 'lighter';
        const paso = bosque ? 190 : 245;
        const cx=cam.x+W/2, cy=cam.y+Hh/2, d=Math.max(W,Hh)*.77+240;
        for (let i=Math.floor((cx-d)/paso);i<=(cx+d)/paso;i++) {
          for (let j=Math.floor((cy-d)/paso);j<=(cy+d)/paso;j++) {
            const u=hash(i,j+1), v=hash(i+101,j);
            const [x,y]=toScr((i+u*.63)*paso,(j+v*.68)*paso);
            if (x<-75 || x>W+220 || y<0 || y>Hh+300) continue;
            g.globalAlpha=(bosque ? .38 : tarde ? .22 : .27)*(.8+.18*Math.sin(t*.8+u*21));
            g.drawImage(haz,Math.round(x-196),Math.round(y-299));
            for (let k=0;k<9;k++) {
              const fase=hash(i+k*57,j+70), altura=hash(j+k*111,i)*210;
              const q=Math.sin(t*1.8+fase*21+u);
              const xx=Math.round(x-altura*.52+(fase-.5)*98+q*6);
              const yy=Math.round(y-altura+Math.sin(fase*27+t*.67)*11);
              g.globalAlpha=.36+q*.34; g.fillStyle=k%2 ? '#fff19f' : '#ffa837';
              g.fillRect(xx,yy,q>.86 ? 2 : 1,1);
            }
          }
        }
        g.globalCompositeOperation='source-over'; g.globalAlpha=1;
      }
      const lg=g.createLinearGradient(0,0,W*.56,Hh);
      lg.addColorStop(0,noche ? '#7abef847' : bosque ? '#94ead538' : tarde ? '#ff8a3e46' : '#fff1a535');
      lg.addColorStop(.54,noche ? '#334dbc15' : '#ffac6100');
      lg.addColorStop(1,noche ? '#12184550' : tarde ? '#230e5654' : '#110f493e');
      g.fillStyle=lg; g.fillRect(0,0,W,Hh);
      g.restore();
    };
    // Detrás de torii, tejados y copas seguidas se pierde la silueta.
    // Guardamos solo el entorno del jugador y lo recuperamos gradualmente
    // a través de la primera línea de obstáculos, sin alterar sus posiciones.
    const reservarFondo = (x,y) => {
      if (!recorte) {
        const lienzo=document.createElement('canvas');
        lienzo.width=98; lienzo.height=108;
        const z=lienzo.getContext('2d'), mascara=z.createRadialGradient(49,54,15,49,54,49);
        mascara.addColorStop(0,'#000d'); mascara.addColorStop(.48,'#000b'); mascara.addColorStop(1,'#0000');
        recorte={lienzo,z,mascara};
      }
      const {z,mascara}=recorte;
      recorte.x=Math.round(x)-49; recorte.y=Math.round(y)-84;
      z.globalCompositeOperation='copy'; z.drawImage(cv,-recorte.x,-recorte.y);
      z.globalCompositeOperation='destination-in'; z.fillStyle=mascara; z.fillRect(0,0,98,108);
    };
    const drawObj = (o, sx, sy) => { const s = o.spr, x0 = Math.round(sx - s.ax), y0 = Math.round(sy - s.ay);
      if (o.refl) { g.save(); g.globalAlpha = .32; for (let r = 0; r < s.h; r += 2) { const off = Math.round(Math.sin(T * 2.4 + r * .4) * 1.5); g.drawImage(s.cv, 0, s.h - r - 2, s.w, 2, x0 + off, y0 + s.h + r - 2, s.w, 2); } g.restore(); }
      if (o.k !== 'tree' || !s.cb) { g.drawImage(s.cv, x0, y0); if (s.drawDetail) s.drawDetail(g, x0, y0, T); return; }
      const off = (wind * 1.25 + Math.sin(T * 2.1 + o.x * .045 + o.y * .03) * (.45 + wind * .5)) * o.amp; const cb = s.cb;
      // Fundir bandas consecutivas de la copa con el mismo desplazamiento.
      let inicio=0, dx=Math.round(off*1.3);
      for (let r=3;r<cb;r+=3) {
        const k=(cb-r)/cb, d=Math.round(off*k*k*1.3);
        if (d===dx) continue;
        g.drawImage(s.cv,0,inicio,s.w,r-inicio,x0+dx,y0+inicio,s.w,r-inicio);
        inicio=r; dx=d;
      }
      if (dx && cb<s.h) g.drawImage(s.cv,0,cb,s.w,s.h-cb,x0,y0+cb,s.w,s.h-cb);
      const alto=(dx ? cb : s.h)-inicio;
      g.drawImage(s.cv,0,inicio,s.w,alto,x0+dx,y0+inicio,s.w,alto);
    };
    const drawActor = (a, sx, sy, alpha = 1) => {
      if (a === hero && hero.jump) sy -= hero.jump;
      if (a === hero && scene.lift) sy -= scene.lift(hero.x,hero.y);
      if (a === hero && hero.ride === 'nube') {
        const rs = nubeShiun, bob = Math.round(Math.sin(T*3)*2) - (hero.alt || 0);
        if (alpha === 1) {
          shadowAt(sx,sy,14);
          for (let k=0; k<2; k++) { g.fillStyle = 'rgba(255,246,220,.7)'; g.fillRect(Math.round(sx-30-k*8-(T*40%8)),Math.round(sy-4+bob+k*3),6,2); }
        }
        g.globalAlpha = alpha; g.drawImage(rs.cv,Math.round(sx-rs.ax),Math.round(sy+bob-rs.ay+6)); g.globalAlpha = 1;
        sy += bob-10;
      }
      const walking = a.moving && !(a === hero && a.ride);
      const set = walking ? a.fr.walk : a.fr.idle;
      const phase = a === hero && walking ? a.stride * set.length : a.t * (walking ? 11 : 4);
      const f = set[Math.floor(phase) % set.length]; const fc = a === hero ? a.face : a.face * (Math.cos(view.a) < -.3 ? -1 : 1); const img = fc < 0 ? f.l : f.r; g.globalAlpha = alpha; g.drawImage(img, Math.round(sx - (a === hero && fc < 0 ? 38 : 34)), Math.round(sy - 66)); g.globalAlpha = 1; };
    const shadowAt = (sx, sy, w) => { g.fillStyle = 'rgba(20,16,40,.32)'; for (let j = -2; j <= 2; j++) { const ww = Math.round(w * Math.sqrt(1 - (j / 2.6) ** 2)); g.fillRect(Math.round(sx - ww + 2), Math.round(sy + j), ww * 2, 1); } };
    // ---- bucle
    let raf = 0, metaT = 0, vueloT = 0, miniT = 0, escenaMeta;
    const frame = (now) => { if (closed) return; raf = requestAnimationFrame(frame); let dt = Math.min(.05, (now - last) / 1000); last = now; if (!scene || hold) { if (hold) drawHold(); return; } if (pausada()) return;
      T += dt;
      // Sin intervalos fuera del reloj del mapa ni tras cerrar una partida.
      if (T >= metaT || escenaMeta !== scene) { metaT = T + .4; refreshGoal(); }
      if (T >= vueloT) {
        vueloT = T + .8; worldScene.W.dark = !can('luz');
        flyBtn.classList.toggle('on', mode === 'world' && can('volar'));
      }
      wind = windAt(T); if ((T * 10 | 0) % 5 === 0) windSet(wind);
      stepView(dt); padPoll(); if (!busy) update(dt); else if (sayOpen || viaje?.tipo === 'barca') hero.t += dt; render(dt); };
    // botón A del control: se lee en cada cuadro, también con un diálogo abierto (Mario: «presionar A no avanza la conversación con Taro»).
    // Con el mapa ocupado en otra pantalla (tienda, encargos, pausa) no cuenta, para que al volver no se repita la acción.
    const padPoll = () => { if (pausada()) return; const gps = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; let a = false; for (const gp of gps) if (gp.buttons[0] && gp.buttons[0].pressed) a = true; if (a && !padA && (sayOpen || !busy) && !overlayOpen()) aPress = 1; padA = a;
      // Los dos hombros giran en sentidos opuestos. R2 conserva su función anterior.
      const right = gps.some(gp => gp.buttons[5]?.pressed);
      const left = gps.some(gp => gp.buttons[4]?.pressed || gp.buttons[7]?.pressed);
      if (right !== left && !overlayOpen()) {
        if (right && !padR1) turn(1);
        if (left && !padLeft) turn(-1);
      }
      padR1 = right; padLeft = left;
    };
    const overlayOpen = () => !!document.querySelector('.rj-pause') || [...document.querySelectorAll('.pm-root')].some(r => r !== root && r.getClientRects().length);
    let hold = null; const drawHold = () => { };
    const update = (dt) => { let inp = sayOpen || turning() ? { x: 0, y: 0, m: 0 } : input(); if (inp.m && view.a) { const c = Math.cos(view.a), sn = Math.sin(view.a); inp = { x: c * inp.x + sn * inp.y, y: -sn * inp.x + c * inp.y, m: inp.m, sx: inp.x }; }
      // Entrada breve sin deriva al soltar ni al abrir un diálogo.
      const target = inp.m > .15 ? inp.m : 0;
      if (!hero.moving) hero.pace = 0;
      hero.pace = Math.min(target, hero.pace + dt * 9);
      const sp = (mode === 'world' ? 88 : 96) * hero.pace;
      hero.moving = target > 0; hero.t += dt;
      if (hero.moving) { const fx = inp.sx != null ? inp.sx : inp.x; if (Math.abs(fx) > .1) hero.face = fx > 0 ? 1 : -1; const vx = inp.x / (inp.m || 1) * sp * dt, vy = inp.y / (inp.m || 1) * sp * dt * .92; const ox = hero.x, oy = hero.y;
        const ok = (x, y) => !scene.blocked(x - 6, y, ox, oy) && !scene.blocked(x + 6, y, ox, oy) && !scene.blocked(x, y - 3, ox, oy);
        if (ok(hero.x + vx, hero.y)) hero.x += vx; if (ok(hero.x, hero.y + vy)) hero.y += vy;
        // La fase de la zancada depende del avance después de colisiones.
        // Hay dos apoyos por ciclo, en los extremos de la oscilación.
        const distance = Math.hypot(hero.x - ox, hero.y - oy);
        hero.moving = distance > .001;
        const from = hero.stride, to = from + (hero.ride ? 0 : distance / 44);
        hero.stride = to % 1;
        if (Math.floor(2 * from + .5) !== Math.floor(2 * to + .5)) { SX.step(mode !== 'world'); for (let i = 0; i < 3; i++) PT.push({ x: hero.x + rnd(-5, 5), y: hero.y - 1, vx: -inp.x * rnd(5, 15) + rnd(-6, 6), vy: -rnd(4, 12), life: rnd(.3, .5), c: mode === 'world' ? '#d8c4a0' : '#d0ccc4', s: 2, fade: 1 }); } }
      camTo(false, dt);
      // zona
      const rg = scene.regionAt(hero.x, hero.y); if (mode === 'world') { for (const [k, p] of Object.entries(PLACES)) if (!ST.visto[k] && Math.hypot(p.x - hero.x, p.y - hero.y) < 80) { ST.visto[k] = 1; save(); } } else if (!ST.visto[scene.id]) { ST.visto[scene.id] = 1; save(); } if (rg && rg.name !== zoneName) { zoneT += dt; if (zoneT > .7) { zoneShow(rg.name, mode === 'world' ? 'Región' : scene.name); zoneT = 0; } } else zoneT = 0;
      // disparadores (entrar a ciudad, salir, hablar)
      // opts.triggers(id): disparadores extra del juego unido (rpg-juego.js), p. ej. «Capítulo N» en el templo; act() corre con el mapa oculto
      let extraTr = []; try { if (opts.triggers) extraTr = opts.triggers(mode === 'world' ? 'mundo' : scene.id) || []; } catch (e) { } extraTr = secTriggers().concat(extraTr, errands);
      let near = null; for (const tr of (scene.triggers || []).concat(extraTr)) { const d = Math.hypot(tr.x - hero.x, (tr.y - hero.y) * 1.4); if (d < (tr.r || 18) + (tr.talk ? 22 : 0)) { near = tr; break; } }
      const aBtn = $('.pm-a'); aBtn.classList.toggle('hint', !!(near && (near.talk || near.act || near.town || near.dungeon || near.gateT))); aBtn.querySelector('small').textContent = near ? near.label || '' : '';
      if (protegerInicio && hero.moving) protegerInicio = false;
      if (!protegerInicio && near && !near.talk && !near.dungeon && (near.town || near.exit) && Math.hypot(near.x - hero.x, near.y - hero.y) < (near.r || 16)) { busy = 1; (near.town ? enterTown(near.town) : exitTown()).then(() => { busy = 0; }); return; }
      if (aPress) { aPress = 0; if (near && near.act) { busy = 1; hero.moving = 0; const run = async () => { await transBattle(near); root.style.visibility = 'hidden'; fg.clearRect(0, 0, W, Hh); try { await near.act(); } catch (e) { console.warn(e); } if (closed) return; root.style.visibility = ''; refreshGoal(); await iris(true); }; run().then(() => { busy = 0; }); return; } if (near && near.gateT) { busy = 1; gateAct(near.gateT).then(() => { busy = 0; }); return; } if (near && near.talk) { busy = 1; hero.moving = 0; Promise.resolve().then(() => near.talk(say, hero))
        .catch(e => console.warn('Conversación interrumpida', e))
        .finally(() => { soltarEntrada(); busy = 0; if (!closed) refreshGoal(); }); return; } if (near && near.dungeon) { busy = 1; enterDungeon(near).then(() => { busy = 0; }); return; } }
      // enemigos
      if (mode === 'world') { inv = Math.max(0, inv - dt); for (const e of ENS) { if (!e.alive) continue; e.t += dt; const dx = hero.x - e.x, dy = hero.y - e.y, d = Math.hypot(dx, dy); let vx = 0, vy = 0;
          if (d < 92 && !inv && !protegerInicio) { if (!e.alert) { e.alert = 1; e.alT = .6; SX.alert(); } const sp2 = 62; vx = dx / Math.max(1, d) * sp2; vy = dy / Math.max(1, d) * sp2; }
          else { e.alert = 0; e.wt -= dt; if (e.wt <= 0) { e.wt = rnd(1.2, 3); const a = rnd(0, 6.28); e.wx = Math.cos(a) * 22; e.wy = Math.sin(a) * 14; if (Math.hypot(e.x - e.hx, e.y - e.hy) > 60) { e.wx = (e.hx - e.x) * .5; e.wy = (e.hy - e.y) * .5; } if (Math.random() < .35) { e.wx = 0; e.wy = 0; } } vx = e.wx; vy = e.wy; }
          const nx = e.x + vx * dt, ny = e.y + vy * dt; if (!scene.blocked(nx, ny, e.x, e.y)) { e.x = nx; e.y = ny; } e.moving = Math.hypot(vx, vy) > 2; if (Math.abs(vx) > 1) e.face = vx > 0 ? 1 : -1; e.alT = Math.max(0, (e.alT || 0) - dt);
          if (d < 22 && !inv && !protegerInicio) { busy = 1; fight(e).then(() => { busy = 0; }); return; } } }
      // npcs de la ciudad
      if (scene.update) scene.update(dt, T, hero, PT); };
    const render = (dt) => { const s = scene; shakeT = Math.max(0, shakeT - dt); g.setTransform(1, 0, 0, 1, 0, 0); let shX = 0, shY = 0; if (shakeT > 0) { shX = Math.round(rnd(-3, 3) * shakeT * 4); shY = Math.round(rnd(-2, 2) * shakeT * 4); } g.fillStyle = '#10141e'; g.fillRect(0, 0, W, Hh);
      // vista girada: el suelo y lo plano se dibujan con la matriz VM; se agranda la ventana (cam, W, Hh) para cubrir la pantalla girada
      const W0 = W, H0 = Hh, cx0 = cam.x, cy0 = cam.y; let VM = null;
      if (view.k || turning()) { const c = Math.cos(view.a), sn = Math.sin(view.a), zx = view.z, zy = view.z * view.tilt; const la = zx * c, lb = zy * sn, lc = -zx * sn, ld = zy * c, det = la * ld - lb * lc;
        const pvx = cam.x + W / 2, pvy = cam.y + Hh / 2, hsx = W / 2, hsy = Hh / 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; [[0, 0], [W, 0], [0, Hh], [W, Hh]].forEach(([px, py]) => { const dx = px - hsx, dy = py - hsy; const wx = pvx + (ld * dx - lc * dy) / det, wy = pvy + (-lb * dx + la * dy) / det; x0 = Math.min(x0, wx); y0 = Math.min(y0, wy); x1 = Math.max(x1, wx); y1 = Math.max(y1, wy); });
        cam.x = Math.floor(x0 - 70); cam.y = Math.floor(y0 - 40); W = Math.ceil(x1 + 70 - cam.x); Hh = Math.ceil(y1 + 110 - cam.y);
        VM = [la, lb, lc, ld, hsx + shX + la * (cam.x - pvx) + lc * (cam.y - pvy), hsy + shY + lb * (cam.x - pvx) + ld * (cam.y - pvy)]; g.setTransform(VM[0], VM[1], VM[2], VM[3], VM[4], VM[5]); }
      else if (shX || shY) g.translate(shX, shY);
      const Vx = (x, y) => VM ? VM[0] * x + VM[2] * y + VM[4] : x + shX, Vy = (x, y) => VM ? VM[1] * x + VM[3] * y + VM[5] : y + shY;
      // lo que está de pie: solo se mueve su punto de apoyo; los edificios anchos se angostan de lado (vista de perfil)
      // edificios como cajas: al girar se ven dos caras a la vez (una se angosta con cos, la siguiente crece con sen), como si la cámara diera la vuelta alrededor
      const facesOf = (o) => o.caras || (o.spr && o.spr.caras);
      const isLoose = (o) => !!(o.spr && (o.suelto || o.spr.suelto));
      const isBox = (o) => !o.spr?.radial && !isLoose(o) && !!(o.spr && (facesOf(o) || (o.k !== 'tree' && !o.k2 && o.sec == null && o.spr.w > 72)));
      // fondo de la planta medido en el mapa de choques: cuánto está bloqueado hacia el norte desde el punto de apoyo
      const footD = (o) => { if (o._fd != null) return o._fd; let d = 0; const bl = (x, y) => { try { return scene.blocked(x, y, x, y + 1); } catch (e) { return false; } }; let y = o.y - 1; while (y > 0 && !bl(o.x, y) && d < 30) { y--; d++; } let n = 0; while (y > 0 && bl(o.x, y) && n < 260) { y--; n++; } return (o._fd = n ? Math.min(Math.round(o.spr.w * .9), n + d) : 12); };
      const boxGeo = (o) => { const s0 = o.spr, F = facesOf(o) || {}; const nar = clamp(s0.h * .62 / s0.w, .42, 1); const fw = o.fw || s0.fw || s0.w, fd = o.fd || s0.fd || (F[1] || F[3] ? (F[1] || F[3]).w : Math.max(footD(o), Math.round(Math.min(s0.w, s0.h) * .55)));
        const cxw = o.x - cam.x, cyw = o.y - fd / 2 - cam.y; const X = Vx(cxw, cyw), Y0 = Vy(cxw, cyw); const half = (Math.abs(Math.cos(view.a)) * fd + Math.abs(Math.sin(view.a)) * fw) / 2 * view.z * view.tilt; return { F, nar, fw, fd, X, Y: Y0 + half }; };
      // cara automática si el arte aún no trae caras: lado = borde de la fachada estirado y en sombra; espalda = fachada espejada y un poco más oscura
      const autoFace = (s0, k, fd) => { s0._af = s0._af || {}; if (s0._af[k]) return s0._af[k]; const side = k % 2 === 1, w = side ? Math.max(8, Math.round(fd)) : s0.w, h = s0.h; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
        if (side) { const cw = Math.round(s0.w * .38); x.drawImage(s0.cv, k === 1 ? s0.w - cw : 0, 0, cw, h, 0, 0, w, h); } else { x.translate(w, 0); x.scale(-1, 1); x.drawImage(s0.cv, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); }
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = side ? 'rgba(24,14,48,.2)' : 'rgba(24,14,48,.12)'; x.fillRect(0, 0, w, h); return (s0._af[k] = { cv: c, w, h, ax: w / 2, ay: s0.ay }); };
      // La altura se proyecta en vertical; ambas dimensiones de la planta giran
      // con el suelo. También en las cuatro paradas, sin sustituir el volumen
      // por una lámina cuando queda un solo muro de frente.
      const drawBuilding = (s, G, vis, SW, SE, NW, nivel = 0, cuerpo = null) => {
        const { fw, fd } = G, z = view.z, roof = cuerpo ? cuerpo.techo : s.tejado;
        const wall = cuerpo ? cuerpo.alto : roof ? s.ay - s.alero : 96;
        const ux = (SE[0] - SW[0]) / fw, uy = (SE[1] - SW[1]) / fw;
        const vx = (SW[0] - NW[0]) / fd, vy = (SW[1] - NW[1]) / fd;
        g.save();
        if (s.toldo) {
          // El mostrador tiene fondo, pero se conserva abierto el hueco de atención.
          g.setTransform(ux, uy, vx, vy, NW[0], NW[1] - 46 * z);
          g.fillStyle = '#462839'; g.fillRect(0, 0, fw, fd);
          g.fillStyle = '#ad7650'; g.fillRect(2, 2, fw - 4, fd - 4);
          g.fillStyle = '#855039';
          for (let y = 9; y < fd; y += 8) g.fillRect(2, y, fw - 4, 1);
        }
        if (s.centro) {
          // Una sola campana, pila o cubo, suspendido entre cuatro postes.
          const [sx,sy,w,h,altura,piedra]=s.centro;
          g.setTransform(ux,uy,vx,vy,NW[0],NW[1]-piedra*z);
          g.fillStyle='#8e7564'; g.fillRect(0,0,fw,fd);
          g.fillStyle='#ba9c79'; g.fillRect(3,3,fw-6,fd-6);
          for(let i=7;i<fd;i+=8) {
            g.fillStyle='#a28162'; g.fillRect(2,i,fw-4,1);
            g.fillStyle='#d1a57b'; g.fillRect(2,i+1,fw-4,1);
          }
          const cx=NW[0]+(ux*fw+vx*fd)/2, cy=NW[1]+(uy*fw+vy*fd)/2;
          const poste=(x,y)=>{
            g.setTransform(z,0,0,z,x,y);
            g.fillStyle='#492238'; g.fillRect(-4,-wall,8,wall-piedra);
            g.fillStyle='#c35029'; g.fillRect(-3,-wall,4,wall-piedra);
            g.fillStyle='#ffbd54'; g.fillRect(-4,-wall+5,8,3);
          };
          const pies=[NW,SW,SE,[NW[0]+ux*fw,NW[1]+uy*fw]].sort((a,b)=>a[1]-b[1]);
          for(const [x,y] of pies) if(y<cy) poste(x,y);
          g.setTransform(z,0,0,z,cx,cy);
          if (altura<wall) {
            g.fillStyle='#512937'; g.fillRect(-2,-wall,4,wall-altura+1);
          }
          const ancho=Math.min(w,Math.max(1,(Math.abs(ux)*fw+Math.abs(vx)*fd)/z-8));
          g.drawImage(s.cv,sx,sy,w,h,-ancho/2,-altura,ancho,h);
          for(const [x,y] of pies) if(y>=cy) poste(x,y);
        }
        for (const { k, A, B } of vis) {
          const q = k === 0 ? s : (s.caras || G.F)[k], side = k % 2, w = side ? fd : fw;
          if (!q) continue;
          g.setTransform((B[0] - A[0]) / w, (B[1] - A[1]) / w, 0, z, A[0], A[1] - nivel*z);
          if (s.centro) {
            const piedra=s.centro[5];
            g.fillStyle=k===1 || k===2 ? '#695054' : '#95786a'; g.fillRect(0,-piedra,w,piedra);
            g.fillStyle='#46323d'; g.fillRect(0,-piedra,w,2);
            for(let i=14;i<w;i+=19) g.fillRect(i,-piedra,1,piedra);
            g.fillStyle='#3e2235'; g.fillRect(-3,-wall,w+6,6);
          } else if (cuerpo) {
            const [m,inicio,fin] = side ? cuerpo.lado : cuerpo.frente;
            if (!cuerpo.abierto) {
              g.fillStyle = '#552632'; g.fillRect(-.5,-wall-1,w+1,wall+1);
            }
            g.drawImage(q.cv,m,inicio,q.w-2*m,fin-inicio,0,-wall,w,wall);
            if (s.sorin && !nivel) {
              g.drawImage(s.cv,25,398,100,20,0,-20,w,20);
            }
            if (k===1 || k===2) {
              g.fillStyle = '#25153630';
              if (!cuerpo.abierto) g.fillRect(0,-wall,w,wall);
            }
            g.fillStyle = '#1b112e55'; g.fillRect(0,-wall,w,5);
          } else if (s.toldo) {
            g.fillStyle = '#462839'; g.fillRect(0, -46, w, 46);
            const m = side ? 3 : 4;
            g.drawImage(q.cv, m, 12, q.w - m * 2, q.ay - 12, 0, -wall, w, wall);
          } else {
            // Recortar los márgenes transparentes y el tejado dibujado de perfil.
            // La base de madera y los postes cierran las juntas de las cuatro caras.
            const m = side ? roof.lateral : roof.margen;
            const sw = side ? q.w - 2 * m : roof.ancho;
            g.fillStyle = '#442438'; g.fillRect(0, -wall - 1, w, wall + 1);
            g.drawImage(q.cv, m, q.ay - wall, sw, wall, 0, -wall, w, wall);
            if (q.drawDetail) {
              g.scale(w / sw, 1);
              q.drawDetail(g, -m, -q.ay, T);
              g.scale(sw / w, 1);
            }
            g.fillStyle = '#33203677'; g.fillRect(0, -wall, w, 5);
            if (k === 1 || k === 2) {
              g.fillStyle = k === 1 ? '#20103940' : '#29183824';
              g.fillRect(0, -wall, w, wall);
            }
          }
        }
        if (s.tapa) {
          // Tapa abombada. Cada capa se apoya sobre la anterior. Las bandas
          // de latón permanecen alineadas con los herrajes de ambas caras.
          for(let j=0;j<6;j++){
            const m=[0,0,1,1,2,4][j];
            g.setTransform(ux,uy,vx,vy,NW[0],NW[1]-(wall+j)*z);
            g.drawImage(s.tapa,0,m,fw,fd-2*m,0,m,fw,fd-2*m);
          }
        } else if (s.toldo && !s.toldo.width) {
          g.setTransform(ux,uy,vx,vy,NW[0],NW[1]-wall*z);
          g.drawImage(s.cv,4,12,102,19,0,0,fw,fd);
        } else if (s.toldo) {
          const x=NW[0], y=NW[1]-wall*z, alto=12*z;
          // Cerrar los dos testeros antes de apoyar la lona inclinada.
          for(const i of [0, fw]){
            g.setTransform(vx,vy,0,z,x+ux*i,y+uy*i);
            g.fillStyle='#582838';
            g.beginPath(); g.moveTo(0,1); g.lineTo(fd/2,-12); g.lineTo(fd,1); g.closePath(); g.fill();
            g.fillStyle='#ffc368'; g.fillRect(fd/2-1,-11,2,10);
          }
          const X=x+vx*fd/2, Y=y+vy*fd/2-alto;
          for (const lado of [-1,1]) {
            const pendiente=vy+lado*alto/(fd/2);
            if (ux*pendiente-uy*vx<=.001) continue;
            g.setTransform(ux,uy,vx,pendiente,X,Y);
            g.drawImage(s.toldo,0,lado<0?0:24,100,24,-2,lado<0?-fd/2-1:0,fw+4,fd/2+1);
          }
          g.setTransform(ux,uy,0,z,X,Y);
          g.fillStyle='#532535'; g.fillRect(-3,-2,fw+6,3);
          g.fillStyle='#ffc768'; g.fillRect(-3,-2,fw+6,1);
        } else {
          // Los bordes exteriores sobresalen de los muros en las dos direcciones.
          // Cada plano va desde la cumbrera a SU borde. La normal proyectada
          // permite ver también el faldón lejano cuando la cámara sube.
          const { vuelo, alto, corte, teja } = roof;
          const mini = roof.mini;
          const grosor = mini ? 2 : 5;
          const ancho = fw + 2 * vuelo, fondo = fd + 2 * vuelo;
          const x = SW[0] - vuelo * ux + vuelo * vx;
          const y = SW[1] - vuelo * uy + vuelo * vy - (wall + grosor + nivel) * z;
          const esquinas = [[x,y], [x+ancho*ux,y+ancho*uy],
            [x+ancho*ux-fondo*vx,y+ancho*uy-fondo*vy], [x-fondo*vx,y-fondo*vy]];
          // Canto del alero, con espesor aun al pasar por un perfil exacto.
          for (const { k } of vis) {
            const [ax,ay] = esquinas[k], [bx,by] = esquinas[(k+1)%4];
            const largo = k%2 ? fondo : ancho;
            g.setTransform((bx-ax)/largo,(by-ay)/largo,0,z,ax,ay);
            g.fillStyle = teja ? '#211c36' : '#3b1f30'; g.fillRect(-.5,-1,largo+1,grosor+1);
            g.fillStyle = teja ? '#424365' : '#764035'; g.fillRect(0,1,largo,grosor-1);
          }
          for (let k=0; k<4; ++k) {
            const { cv, avance, borde } = roof.caras[k];
            const [ax,ay] = esquinas[k], [bx,by] = esquinas[(k+1)%4];
            const tx = (bx-ax)/cv.width, ty = (by-ay)/cv.width;
            const dx = (k%2 ? ux : vx) * (k<2 ? avance : -avance);
            const dy = (k%2 ? uy : vy) * (k<2 ? avance : -avance) + alto*z;
            if (tx*dy-ty*dx <= .001) continue;
            // Una base opaca evita rendijas subpíxel entre dos texturas
            // de muestreo vecino al girar, incluso en cubiertas muy pequeñas.
            g.setTransform(1,0,0,1,0,0);
            g.beginPath(); g.moveTo(ax,ay); g.lineTo(bx,by);
            g.lineTo(bx-dx-borde*tx,by-dy-borde*ty);
            g.lineTo(ax-dx+borde*tx,ay-dy+borde*ty); g.closePath();
            g.fillStyle = teja ? '#282640' : '#492534'; g.fill();
            g.setTransform(tx,ty,dx/cv.height,dy/cv.height,ax-dx,ay-dy);
            g.drawImage(cv,0,0);
          }
          const rx = x - vx*fondo/2, ry = y - vy*fondo/2 - alto*z;
          // La viga corre por la arista, no por el borde de la pantalla.
          const radio = mini ? 1 : 3;
          g.setTransform(1,0,0,1,0,0);
          g.lineCap = 'round';
          const viga = (color,altoViga,offset) => {
            g.strokeStyle = color; g.lineWidth = altoViga*z;
            g.beginPath(); g.moveTo(rx+ux*corte,ry+uy*corte-offset*z);
            g.lineTo(rx+ux*(ancho-corte),ry+uy*(ancho-corte)-offset*z); g.stroke();
          };
          viga(teja ? '#231d37' : '#482339',radio*2+1,radio);
          viga(teja ? '#95a8b0' : '#e89551',radio,radio*1.6);
          if (s.fronton && vis.some(f=>f.k===0)) {
            // El frontón se levanta del faldón sur, junto a la cumbrera.
            const cx=rx+ux*ancho/2, cy=ry+uy*ancho/2;
            g.setTransform(ux,uy,vx*.56,z*.80+vy*.56,cx,cy-6*z);
            g.drawImage(s.fronton,-70,0);
          }
          if (cuerpo && !s.sorin) {
            for (const u of [corte,ancho-corte]) {
              g.setTransform(z,0,0,z,rx+ux*u,ry+uy*u);
              g.fillStyle='#201e35'; g.fillRect(-5,-11,10,12);
              g.fillStyle='#d78130'; g.fillRect(-3,-9,6,6);
              g.fillStyle='#ffe6a1'; g.fillRect(-2,-9,3,3);
            }
          }
          if (s.aguja) {
            g.setTransform(z,0,0,z,rx+ux*ancho/2,ry+uy*ancho/2);
            g.fillStyle='#302036'; g.fillRect(-1,-15,2,15);
            g.fillStyle='#ffbf52'; g.fillRect(0,-16,1,15);
            for (let j=4;j<=12;j+=3) g.fillRect(-2,-j,5,1);
          }
          if (s.chimenea) {
            const t = ancho / 2 + s.chimenea.dx;
            g.setTransform(z, 0, 0, z, rx + ux*t, ry + uy*t);
            g.drawImage(s.cv, 164, 2, 28, 22, -14, -18, 28, 22);
          }
        }
        g.restore();
      };
      // caja con volumen: la planta (fw × fd) gira con el suelo y cada pared visible se dibuja sobre su borde girado (bordes inclinados,
      // dos paredes a la vez en las esquinas), así el edificio conserva su volumen 3D mientras la cámara le da la vuelta
      const drawBox = (o, sx, sy) => { const G = boxGeo(o), s0 = o.spr; const x0w = o.x - cam.x, yS = o.y - cam.y, hw = G.fw / 2, fd = G.fd;
        const P = (x, y) => [Vx(x, y), Vy(x, y)]; const SW = P(x0w - hw, yS), SE = P(x0w + hw, yS), NE = P(x0w + hw, yS - fd), NW = P(x0w - hw, yS - fd);
        const c = Math.cos(view.a), sn = Math.sin(view.a);
        // [cara, esquina izquierda, esquina derecha, normal del mundo]
        const F4 = [[0, SW, SE, 0, 1], [1, SE, NE, 1, 0], [2, NE, NW, 0, -1], [3, NW, SW, -1, 0]];
        const vis = F4.map(([k, A, B, nx, ny]) => ({ k, A, B, ny: sn * nx + c * ny })).filter(f => f.ny > (s0.tejado || s0.toldo ? .0001 : .02)).sort((p, q) => (p.A[1] + p.B[1]) - (q.A[1] + q.B[1]));
        if (s0.cuerpos) {
          // Cada planta se apoya en el cuerpo anterior. La aguja es única
          // y va en el eje del edificio, nunca en las dos caras visibles.
          for (const cuerpo of s0.cuerpos) {
            const {fw,fd,base}=cuerpo, cy=yS-G.fd/2;
            const esquinas=[P(x0w-fw/2,cy+fd/2),P(x0w+fw/2,cy+fd/2),
              P(x0w+fw/2,cy-fd/2),P(x0w-fw/2,cy-fd/2)];
            const lados=vis.map(({k})=>({k,A:esquinas[k],B:esquinas[(k+1)%4]}));
            drawBuilding(s0,{fw,fd,F:G.F},lados,esquinas[0],esquinas[1],esquinas[3],base,cuerpo);
          }
          if (s0.sorin) {
            const ultimo=s0.cuerpos[s0.cuerpos.length-1];
            const [x,y]=P(x0w,yS-G.fd/2);
            const cima=ultimo.base+ultimo.alto+ultimo.techo.alto+5;
            g.save(); g.setTransform(view.z,0,0,view.z,x,y-cima*view.z);
            g.drawImage(s0.cv,64,0,22,86,-11,-84,22,86); g.restore();
          }
          return;
        }
        if (s0.tejado || s0.toldo) {
          drawBuilding(s0, G, vis, SW, SE, NW);
          if (s0.pisos) s0.pisos.forEach((p,i) => drawBuilding(p,G,vis,SW,SE,NW,15+i*13));
          return;
        }
        for (const f of vis) { const q = f.k === 0 ? s0 : G.F[f.k] || autoFace(s0, f.k, fd); const lx0 = sx - q.ax; const a = (f.B[0] - f.A[0]) / q.w, b = (f.B[1] - f.A[1]) / q.w;
          g.setTransform(a, b, 0, view.z, f.A[0] - a * lx0, f.A[1] - b * lx0 - view.z * sy); o.spr = q; drawObj(o, sx, sy); }
        o.spr = s0; };
      // piezas sueltas (estatuas, faroles, torii chicos: spr.suelto): de pie en su punto como personajes, con la cara más cercana al ángulo
      // y un cruce corto durante el giro (la saliente se angosta, la entrante crece), sin inclinarlas
      const drawLoose = (o, sx, sy) => { const F = facesOf(o) || {}, s0 = o.spr; const u = ((view.a / (Math.PI / 2)) % 4 + 4) % 4, k0 = Math.floor(u) % 4, k1 = (k0 + 1) % 4; let f = u - Math.floor(u); f = clamp((f - .3) / .4, 0, 1); f = f * f * (3 - 2 * f);
        const X = Vx(sx, sy), Y = Vy(sx, sy); const faceOf = (k) => k === 0 ? { s: s0, m: 1 } : F[k] ? { s: F[k], m: 1 } : { s: s0, m: k === 2 ? -1 : 1 };
        [[k0, 1 - f], [k1, f]].forEach(([k, w]) => { if (w < .02) return; const q = faceOf(k); const sc = Math.max(.08, w) * q.m; g.setTransform(sc, 0, 0, 1, X - sc * sx, Y - sy); o.spr = q.s; drawObj(o, sx, sy); }); o.spr = s0; };
      const upT = (sx, sy, o) => { if (!VM) return; let sc = 1; if (o && o.spr && !o.spr.radial && !o.k2 && o.k !== 'tree' && !isLoose(o) && o.spr.w > 72) sc = 1 - (1 - clamp(o.spr.h * .62 / o.spr.w, .42, 1)) * Math.abs(Math.sin(view.a)); const X = Vx(sx, sy), Y = Vy(sx, sy); g.setTransform(sc, 0, 0, 1, X - sc * sx, Y - sy); };
      { const sx0 = Math.max(0, cam.x), sy0 = Math.max(0, cam.y), sw0 = Math.min(s.w, cam.x + W) - sx0, sh0 = Math.min(s.h, cam.y + Hh) - sy0; /* escenas más chicas que la pantalla (casas, salas): recorte exacto, si no Safari/Chrome estiran el suelo */ g.imageSmoothingEnabled = turning(); if (sw0 > 0 && sh0 > 0) g.drawImage(s.ground, sx0, sy0, sw0, sh0, sx0 - cam.x, sy0 - cam.y, sw0, sh0);  g.imageSmoothingEnabled = false; }
      // Al mirar al norte las cubiertas entran en pantalla antes que sus cimientos.
      const margenTecho = VM && VM[3] < 0 ? Math.ceil(-Math.cos(view.a) * s.maxH / view.tilt) : 0;
      const r0 = Math.max(0, Math.floor((cam.y - 4 - margenTecho) / s.BK)), r1 = Math.min(s.buckets.length - 1, Math.floor((cam.y + Hh + s.maxH) / s.BK));
      // agua animada
      if (s.gB) for (let r = Math.max(0, Math.floor(cam.y / s.BK)); r <= Math.min(s.gB.length - 1, Math.floor((cam.y + Hh) / s.BK)); r++) for (const [x, y, ph, d] of s.gB[r]) { if (x < cam.x || x > cam.x + W) continue; const v = Math.sin(T * 1.6 + ph + x * .02); if (v < .55) continue; const sx = x - cam.x, sy = y - cam.y; g.fillStyle = d < 3 ? 'rgba(255,255,255,.9)' : v > .85 ? 'rgba(235,250,255,.85)' : 'rgba(190,235,255,.6)'; const L = d < 3 ? 3 : v > .85 ? 4 : 2; g.fillRect(sx - (L >> 1), sy, L, 1); }
      if (s.falls) for (const [x, y] of s.falls) { if (x < cam.x || x > cam.x + W || y < cam.y || y > cam.y + Hh) continue; const v = ((y - T * 60 + hash(x, 3) * 40) % 9 + 9) % 9; if (v < 3) { g.fillStyle = v < 1.5 ? '#ffffff' : '#d8f2ff'; g.fillRect(x - cam.x, y - cam.y, 1, 2); } }
      if (s.drawUnder) s.drawUnder(g, cam, T, W, Hh, wind);
      if (s.biwa) s.biwa(g,cam,T,W,Hh,hero,viaje,can);
      if (s.puente) s.puente(g,cam,W,Hh,Vx,Vy);
      if (s.G) s.G.forEach(q => { if (q.kind === 'sombra' && !q.done) { for (let k = 0; k < 6; k++) { const a = T * .8 + k * 1.05, sx2 = q.x - cam.x + Math.cos(a) * 30, sy2 = q.y - 30 - cam.y + Math.sin(a * 1.3) * 16; g.fillStyle = k % 2 ? 'rgba(160,110,255,.5)' : 'rgba(60,20,90,.6)'; g.fillRect(Math.round(sx2), Math.round(sy2), 3, 2); } } if (q.kind !== 'remolino') return; const cx = q.wx - cam.x, cy = q.wy - cam.y; if (cx < -60 || cx > W + 60 || cy < -40 || cy > Hh + 40) return; for (let a = 0; a < 3; a++) for (let t2 = 0; t2 < 60; t2++) { const r2 = 4 + t2 * .45, an = -T * 3 + t2 * .22 + a * 2.09; g.fillStyle = t2 % 7 < 2 ? '#ffffff' : t2 < 20 ? '#123a6a' : '#7ad8f0'; g.fillRect(Math.round(cx + Math.cos(an) * r2 * 1.4), Math.round(cy + Math.sin(an) * r2 * .7), 2, 1); } if (can('buceo')) { const b = (T * 2) % 1; g.fillStyle = 'rgba(200,250,255,.9)'; g.fillRect(Math.round(cx + Math.sin(T * 4) * 6), Math.round(cy - b * 20), 2, 2); } });
      // hierba que se mece
      if (s.tufB) for (let r = Math.max(0, Math.floor(cam.y / s.BK)); r <= Math.min(s.tufB.length - 1, Math.floor((cam.y + Hh + 8) / s.BK)); r++) for (const [x, y, t, v] of s.tufB[r]) { if (x < cam.x - 4 || x > cam.x + W + 4) continue; const sx = Math.round(x - cam.x), sy = Math.round(y - cam.y); const bend = Math.round((wind * .9 + Math.sin(T * 3 + x * .08) * .8) * (.6 + v * .6)); const dk = t === 13 ? '#5e9a40' : t === 8 ? '#5a7a40' : '#4e8634', lt = t === 9 ? '#c8e07a' : '#b8d870';
        const hy = Math.round(hero.y - cam.y), hx = Math.round(hero.x - cam.x); const push = Math.abs(sx - hx) < 10 && Math.abs(sy - hy) < 5 ? (sx < hx ? -2 : 2) : 0;
        g.fillStyle = dk; g.fillRect(sx, sy - 1, 1, 2); g.fillRect(sx + 2, sy - 1, 1, 2); g.fillStyle = lt; g.fillRect(sx + Math.round(bend * .5) + push, sy - 3, 1, 2); g.fillRect(sx + 2 + bend + push, sy - 4, 1, 3); g.fillRect(sx - 1 + Math.round(bend * .7) + push, sy - 2, 1, 1); }
      // objetos ordenados por profundidad junto con héroe, enemigos y npcs
      const vis = [];
      for (let r = r0; r <= r1; r++) for (const o of s.buckets[r]) {
        if ((o.gate && o.gate.done) || (o.cofre && ST.cofres[o.cofre])) continue;
        const sp = o.spr;
        if (sp.tejado) {
          // A 90° la longitud está en el eje vertical. La fachada por sí
          // sola no es un límite válido para descartar el edificio entero.
          const { X,Y,fw,fd } = boxGeo(o);
          const holgura = 2*sp.tejado.vuelo + 8;
          const mitad = VM ? (Math.abs(VM[0])*fw + Math.abs(VM[2])*fd)/2 : fw/2;
          const fondo = VM ? Math.abs(VM[1])*fw + Math.abs(VM[3])*fd : fd;
          const altura = sp.pisos ? 104 : sp.h;
          if (X+mitad+holgura<0 || X-mitad-holgura>W0 || Y+holgura<0 || Y-fondo-altura-holgura>H0) continue;
        } else if (o.x+sp.w<cam.x || o.x-sp.w>cam.x+W || o.y-sp.h>cam.y+Hh || o.y<cam.y-2-(sp.toldo?margenTecho:0)) continue;
        vis.push(o);
      }
      if (s.secrets) for (const q of s.secrets) { if (q.x < cam.x - 60 || q.x > cam.x + W + 60 || q.y < cam.y - 10 || q.y > cam.y + Hh + 120) continue; const fa = secAlpha(q), al = q.tapado ? (secOn(q) ? 1 : 0) : fa; if (q.clue && fa < .98 && secOn(q)) vis.push({ x: q.x, y: q.y, spr: q.clue, k: 'static', sec: 1 - fa, fa: 0 });
        if (al > .02 && q.spr) vis.push({ x: q.x, y: q.y, spr: q.spr, glow: q.glow, k: 'static', sec: al, fa, q });
        if (fa < .3 && secOn(q) && !ST.secretos[q.id] && Math.hypot(q.x - hero.x, q.y - hero.y) < 150 && Math.random() < dt * 5) PT.push({ x: q.x + rnd(-14, 14), y: q.y - rnd(6, 40), vx: 0, vy: -rnd(6, 14), life: rnd(.5, 1), c: Math.random() < .5 ? '#ffe9a0' : '#c8a0ff', s: 1, fade: 1 }); }
      const act = [{ y: hero.ride === 'nube' && hero.alt > 20 ? 1e7 : hero.y, hero: 1 }]; if (mode === 'world') ENS.forEach(e => { if (e.alive && e.x > cam.x - 40 && e.x < cam.x + W + 40 && e.y > cam.y - 10 && e.y < cam.y + Hh + 70) act.push({ y: e.y, en: e }); }); if (s.actors) s.actors().forEach(a => act.push({ y: a.y, npc: a }));
      for (const a of errands) if (a.x >= cam.x - 40 && a.x < cam.x + W + 40 && a.y >= cam.y - 12 && a.y < cam.y + Hh + 72) act.push({ y: a.y, npc: a });
      const all = vis.concat(act); if (VM) { all.forEach(a => { const it = a.hero ? hero : a.en ? a.en : a.npc ? a.npc : a; a.sk = a.y >= 1e7 ? 1e7 : !a.hero && !a.en && !a.npc && isBox(a) ? boxGeo(a).Y - .5 : Vy(it.x - cam.x, it.y - cam.y); }); all.sort((a, b) => a.sk - b.sk); } else all.sort((a, b) => a.y - b.y);
      shadowAt(hero.x - cam.x, hero.y - cam.y, 11); act.forEach(a => { if (a.en) shadowAt(a.en.x - cam.x, a.en.y - cam.y, a.en.base === 'jagu' ? 14 : 10); if (a.npc && a.npc.shadow !== false) shadowAt(a.npc.x - cam.x, a.npc.y - cam.y, a.npc.sw || 8); });
      const iluminar = o => {
        if (o.lamp || o.glow) luzObjeto(o, Vx(o.x - cam.x, o.y - cam.y), Vy(o.x - cam.x, o.y - cam.y));
      };
      const exterior = ambiente && exteriores.has(s.id);
      const px = Vx(hero.x-cam.x,hero.y-cam.y), py = Vy(hero.x-cam.x,hero.y-cam.y);
      const tapa = o => {
        if (!o.spr || o.sec!=null || o.spr.h<22) return false;
        const caja = VM && isBox(o) ? boxGeo(o) : null;
        const distancia = (caja ? caja.Y-.5 : Vy(o.x-cam.x,o.y-cam.y))-py;
        const alto = caja ? Math.abs(VM[1])*caja.fw + Math.abs(VM[3])*caja.fd : 0;
        if (distancia<0 || distancia>o.spr.h+alto+14) return false;
        const ancho = caja ? .5*(Math.abs(VM[0])*caja.fw+Math.abs(VM[2])*caja.fd) : o.spr.w*.5;
        return Math.abs((caja ? caja.X : Vx(o.x-cam.x,o.y-cam.y))-px)<ancho+20;
      };
      let delante=false, tapado=false;
      const despejar = () => {
        g.save(); g.setTransform(1,0,0,1,0,0);
        g.drawImage(recorte.lienzo,recorte.x,recorte.y);
        g.restore();
        tapado=false;
      };
      for (const o of all) {
        // El recorte sólo atraviesa el escenario. Los vecinos más cercanos
        // conservan su opacidad, incluso si se cruzan con las ramas.
        if (delante && !tapado && tapa(o)) {
          reservarFondo(px,py-(hero.jump || 0)-(s.lift ? s.lift(hero.x,hero.y) : 0));
          tapado=true;
        }
        if (tapado && (o.en || o.npc || o.sec!=null)) {
          const a=o.en || o.npc || o;
          if (Math.abs(Vx(a.x-cam.x,a.y-cam.y)-px)<75 && Math.abs(Vy(a.x-cam.x,a.y-cam.y)-py)<92) despejar();
        }
        if (VM) { const it = o.hero ? hero : o.en ? o.en : o.npc ? o.npc : o; upT(it.x - cam.x, it.y - cam.y, o.hero || o.en || o.npc ? null : o); }
        if (o.hero) { drawActor(hero, hero.x - cam.x, hero.y - cam.y, inv > 0 && (T * 12 | 0) % 2 ? .5 : 1);
          delante=exterior && !hero.ride;
          continue;
        }
        if (VM && !o.hero && !o.en && !o.npc && o.spr && isLoose(o)) { drawLoose(o, o.x - cam.x, o.y - cam.y); iluminar(o); continue; }
        if ((VM || o.spr?.tejado || o.spr?.toldo) && !o.hero && !o.en && !o.npc && isBox(o)) {
          if (o.sec != null) g.globalAlpha=o.sec;
          drawBox(o, o.x - cam.x, o.y - cam.y); iluminar(o);
          g.globalAlpha=1; continue;
        }
        if (o.sec != null) { g.globalAlpha = o.sec; drawObj(o, o.x - cam.x, o.y - cam.y); iluminar(o); g.globalAlpha = 1; if ((o.fa == null ? o.sec : o.fa) > .5 && Math.random() < dt * 3) PT.push({ x: o.x + rnd(-o.spr.w * .4, o.spr.w * .4), y: o.y - rnd(4, o.spr.h * .8), vx: 0, vy: -rnd(4, 10), life: rnd(.4, .9), c: '#fff3b0', s: 1, fade: 1 }); continue; }
        if (o.en) { const e = o.en; if (Math.random() < .3) PT.push({ x: e.x + rnd(-10, 10), y: e.y - rnd(4, 30), vx: 0, vy: -rnd(8, 18), life: rnd(.4, .8), c: Math.random() < .5 ? '#a070ff' : '#5a2a9a', s: 1, fade: 1 }); drawActor(e, e.x - cam.x, e.y - cam.y); if (e.alT > 0) { const ax = Math.round(e.x - cam.x), ay = Math.round(e.y - cam.y - (e.id === 'jagu' ? 44 : 62) - Math.sin(e.alT * 12) * 2); g.fillStyle = '#1a0f22'; g.fillRect(ax - 2, ay - 1, 5, 11); g.fillStyle = '#ff5a6a'; g.fillRect(ax - 1, ay, 3, 6); g.fillRect(ax - 1, ay + 7, 3, 2); } continue; }
        if (o.npc) { o.npc.draw(g, o.npc.x - cam.x, o.npc.y - cam.y, T, wind); continue; }
        drawObj(o, o.x - cam.x, o.y - cam.y); iluminar(o); }
      if (tapado) despejar();
      if (VM) upT(hero.x - cam.x, hero.y - cam.y); drawActor(hero, hero.x - cam.x, hero.y - cam.y, .34); if (VM) g.setTransform(VM[0], VM[1], VM[2], VM[3], VM[4], VM[5]);
      // hojas, pétalos y partículas
      const lc = s.leafCol; if (lc && Math.random() < dt * 26 * (.4 + wind * .5)) { const cands = vis.filter(o => o.k === 'tree' && o.kind && lc[o.kind] && lc[o.kind].length); if (cands.length) { const o = cands[Math.floor(Math.random() * cands.length)]; const cols = lc[o.kind]; PT.push({ leaf: 1, x: o.x + rnd(-o.spr.w * .35, o.spr.w * .35), y: o.y - o.spr.h * rnd(.4, .85), gy: o.y + rnd(-6, 14), vx: rnd(4, 10), vy: rnd(5, 12), ph: rnd(0, 6), life: rnd(5, 9), c: cols[Math.floor(Math.random() * cols.length)], s: o.kind === 'sakura' ? 1 : 2 }); } }
      if (s.extraLeaves) s.extraLeaves(PT, cam, W, Hh, dt, wind);
      for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.life -= dt; if (p.life <= 0) { PT.splice(i, 1); continue; }
        if (p.leaf) { if (p.y < p.gy) { p.ph += dt * 4; p.x += (wind * 14 + Math.sin(p.ph) * 10) * dt; p.y += (p.vy + Math.cos(p.ph * 1.3) * 6) * dt; } else p.life = Math.min(p.life, 1.2); }
        else { p.x += p.vx * dt; p.y += p.vy * dt; if (p.gr) p.vy += p.gr * dt; }
        const sx = Math.round(p.x - cam.x), sy = Math.round(p.y - cam.y); if (sx < -4 || sy < -4 || sx > W + 4 || sy > Hh + 4) { if (!p.leaf) PT.splice(i, 1); continue; } g.globalAlpha = p.fade ? clamp(p.life * 2.5, 0, 1) : p.leaf && p.y >= p.gy ? clamp(p.life, 0, 1) : 1; g.fillStyle = p.c; if (p.leaf && p.s === 2) { const fl = Math.sin(p.ph * 2) > 0; g.fillRect(sx, sy, fl ? 2 : 1, fl ? 1 : 2); } else g.fillRect(sx, sy, p.s, p.s); }
      g.globalAlpha = 1;
      // rachas de viento (líneas blancas que se enroscan)
      if (wind > 1.35 && Math.random() < dt * 1.4 && STREAK.length < 4) STREAK.push({ x: cam.x - 40 + rnd(0, W * .5), y: cam.y + rnd(10, Hh - 20), t: 0, len: rnd(30, 60), d: rnd(1.6, 2.4), cu: Math.random() < .6 });
      for (let i = STREAK.length - 1; i >= 0; i--) { const st = STREAK[i]; st.t += dt; const k = st.t / st.d; if (k >= 1) { STREAK.splice(i, 1); continue; } const head = k * (W * .9); g.fillStyle = `rgba(255,255,255,${Math.sin(k * Math.PI) * .55})`; for (let j = 0; j < st.len; j++) { const xx = st.x + head - j, yy = st.y + Math.sin((xx) * .05) * 3; let cx = xx, cy = yy; if (st.cu && j < 14) { const a = j / 14 * 5.2; cx = st.x + head - 14 + Math.cos(a) * 5; cy = yy - 5 + Math.sin(a) * 5; } if (j % 9 < 7) g.fillRect(Math.round(cx - cam.x), Math.round(cy - cam.y), 1, 1); } }
      // pájaros
      if (mode === 'world') { if (Math.random() < dt * .12 && BIRDS.length < 2) { const n = 3 + (Math.random() * 3 | 0); const y0 = cam.y + rnd(20, Hh * .6); for (let i = 0; i < n; i++) BIRDS.push({ x: cam.x - 20 - i * 9, y: y0 + Math.abs(i - n / 2) * 6, ph: i, t: 0 }); if (Math.random() < .7) SX.bird(); }
        for (let i = BIRDS.length - 1; i >= 0; i--) { const b = BIRDS[i]; b.t += dt; b.x += 46 * dt; b.y -= 4 * dt; if (b.x > cam.x + W + 30) { BIRDS.splice(i, 1); continue; } const sx = Math.round(b.x - cam.x), sy = Math.round(b.y - cam.y), fl = Math.sin(b.t * 12 + b.ph) > 0; g.fillStyle = 'rgba(20,20,40,.2)'; g.fillRect(sx + 18, sy + 38, 4, 1); g.fillStyle = '#2a2436'; g.fillRect(sx, sy, 1, 1); g.fillRect(sx - 2, sy + (fl ? -1 : 1), 2, 1); g.fillRect(sx + 1, sy + (fl ? -1 : 1), 2, 1); g.fillStyle = '#f4f0ea'; g.fillRect(sx, sy + 1, 1, 1); } }
      if (s.drawOver) s.drawOver(g, cam, T, W, Hh, wind, Vx, Vy, view.z, px, py);
      // El viento arrastra una sombra tenue, sin oscurecer dos veces los solapes.
      if (mode==='world' && ambiente && !fija) {
        for (let i=0;i<6;i++) {
          const x=((hash(i,4)*WW+T*(10+wind*6))%(WW+400))-200-cam.x;
          const y=hash(i,5)*WH-cam.y;
          if (x<-140 || x>W+140 || y<-90 || y>Hh+90) continue;
          if (!nube) {
            nube=mkSpr(280,168,p => {
              for (let v=0;v<168;v++) for (let u=0;u<280;u++) {
                const d=1-((v-84)/84)**2-((u-140)/140)**2;
                if (d>0) p.set(u,v,[18,30,80],d*vn(u*.025,v*.032,65)*95);
              }
            },{outline:false}).cv;
          }
          g.drawImage(nube,Math.round(x)-140,Math.round(y)-84);
        }
      }
      // luz cálida y viñeta (de vuelta a la pantalla normal)
      if (VM) { W = W0; Hh = H0; cam.x = cx0; cam.y = cy0; g.setTransform(1, 0, 0, 1, 0, 0); }
      if (exterior) atmosfera(s.id);
      else {
        const lg = g.createLinearGradient(0, 0, W, Hh);
        lg.addColorStop(0, s.light || 'rgba(255,214,150,.10)');
        lg.addColorStop(1, 'rgba(60,40,120,.08)');
        g.fillStyle = lg; g.fillRect(0, 0, W, Hh);
      }
      const vg = g.createRadialGradient(W / 2, Hh / 2, Hh * .45, W / 2, Hh / 2, Math.max(W, Hh) * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(16,8,30,.38)'); g.fillStyle = vg; g.fillRect(0, 0, W, Hh);
      if (!busy && !sayOpen) drawGoalPins();
      if (T >= miniT || turning()) { miniT = T + .048; drawMini(); } };
    // ---- minimapa con brújula
    const markCol = { ciudad: '#ffd27a', aldea: '#ffe9b0', templo: '#ff8a7a', mazmorra: '#c080ff' };
    const drawMini = () => { const s = scene; if (!s || !s.mini) return; const k = s.miniK, Z = mode === 'world' ? 1.15 : 1.6; const c = mgc; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = mode === 'world' ? '#1d5096' : '#2a3a2a'; c.fillRect(0, 0, 120, 120); c.imageSmoothingEnabled = false;
      const hx = hero.x / k, hy = hero.y / k; c.save(); c.translate(60, 60); c.rotate(view.a); c.scale(Z, Z); c.drawImage(s.mini, -hx, -hy); c.restore();
      const vc = Math.cos(view.a), vs = Math.sin(view.a); const toM = (x, y) => { const dx = (x / k - hx) * Z, dy = (y / k - hy) * Z; return [60 + vc * dx - vs * dy, 60 + vs * dx + vc * dy]; };
      (s.marks || []).concat(dungeonMarks()).forEach(m => { const [mx, my] = toM(m.x, m.y); if (mx < -4 || my < -4 || mx > 124 || my > 124) return; c.fillStyle = '#1a0f22'; c.fillRect(mx - 3, my - 3, 6, 6); c.fillStyle = markCol[m.k] || '#fff'; if (m.k === 'templo') { c.fillRect(mx - 2, my - 2, 4, 1); c.fillRect(mx - 2, my - 1, 1, 3); c.fillRect(mx + 1, my - 1, 1, 3); } else c.fillRect(mx - 2, my - 2, 4, 4); });
      if (mode === 'world') ENS.forEach(e => { if (!e.alive) return; const [mx, my] = toM(e.x, e.y); c.fillStyle = '#b070ff'; c.fillRect(mx - 1, my - 1, 2, 2); });
      const marks = [];
      for (const k of destinos) {
        const a = aims[k];
        if (!marca(a)) continue;
        const [tx, ty] = toM(a.x, a.y), an = Math.atan2(ty - 60, tx - 60);
        const d = Math.hypot(tx - 60, ty - 60), radio = Math.min(50, d);
        const x = 60 + Math.cos(an) * radio, y = 60 + Math.sin(an) * radio;
        if (marks.some(p => Math.hypot(p.x - x, p.y - y) < 12)) continue;
        marks.push({ x, y });
        c.save(); c.translate(60, 60); c.rotate(an);
        if (k === 'side') {
          // Una línea de puntos indica el rumbo en línea recta, no un camino calculado.
          for (let j = 10; j < radio - 7; j += 6) {
            c.fillStyle = '#163136'; c.fillRect(j - 2, -2, 4, 4);
            c.fillStyle = tinta[k]; c.fillRect(j - 1, -1, 2, 2);
          }
        }
        c.translate(radio, 0);
        if (d > 50) flecha(c, tinta[k], .8);
        else {
          c.rotate(-an);
          sello(c, k, d < 8 ? 7 : 5);
        }
        c.restore();
      }
      // flecha del héroe
      c.save(); c.translate(60, 60); const ang = hero.face > 0 ? 0 : Math.PI; c.rotate(ang); c.fillStyle = '#1a0f22'; c.beginPath(); c.moveTo(6, 0); c.lineTo(-4, -5); c.lineTo(-2, 0); c.lineTo(-4, 5); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(4.5, 0); c.lineTo(-3, -3.5); c.lineTo(-1.2, 0); c.lineTo(-3, 3.5); c.closePath(); c.fill(); c.restore();
      const ring = $('.pm-ring'); const rd = Math.round(view.a * 180 / Math.PI); if (ring._rd !== rd) { ring._rd = rd; ring.style.transform = rd ? `rotate(${rd}deg)` : ''; ring.style.setProperty('--rr', `${-rd}deg`); }
      // aguja de la brújula hacia el destino
      goalHud(); };
    // ---- mazmorras de otro hilo (K.rpgM)
    const dungeonMarks = () => { if (mode !== 'world') return []; try { return (K.rpgM && K.rpgM.dungeons ? K.rpgM.dungeons() : []).map(d => ({ x: d.x, y: d.y, k: 'mazmorra', id: d.id })); } catch (e) { return []; } };
    const enterDungeon = async (tr) => { if (K.rpgM && K.rpgM.enter) { await transBattle(tr); root.style.visibility = 'hidden'; try { await K.rpgM.enter(tr.dungeon); } catch (e) { } root.style.visibility = ''; await iris(true); } };
    // ---- objetivos (Mario 2026-12-20: «siempre debo tener un objetivo principal claro, además de los secundarios»)
    // main = la historia (opts.mainGoal() de rpg-juego.js: {title, place, scene, x, y, trig(sceneId)}); side = el encargo que eligió seguir (K.rpgM.track()).
    const placeOfScene = (id) => { for (const [k, p] of Object.entries(PLACES)) if (p.town === id) return k; const m = /^(?:hondo|casa)-([a-z]+)/.exec(id || ''); return m && PLACES[m[1]] ? m[1] : null; };
    const sceneName = (id) => { const pl = placeOfScene(id); return (towns[id] && towns[id].name) || (pl && PLACES[pl].name) || ''; };
    // El mapa de exploración tiene otras dimensiones que el plano del diario.
    // Puntos en los caminos de cada zona, alejados de puertas, mostradores y salidas.
    const sitios = {
      hoshimura: [[515, 830], [675, 930], [600, 1000]],
      gion: [[568, 668], [725, 770], [630, 890], [648, 555]],
      kurama: [[428, 908], [505, 1090], [500, 1160], [528, 775], [470, 655]],
      asakusa: [[528, 1318], [685, 1430], [600, 1540]],
      zojoji: [[498, 708], [605, 850], [550, 940], [558, 615], [490, 535]],
      bosque: [[225, 621], [304, 713]],
      rio: [[945, 851], [1106, 815], [890, 804]],
      aokigahara: [[1595, 481], [1776, 425], [1520, 404], [1644, 553], [1734, 529]],
      fuji: [[1545, 351]]
    };
    const vecinos = {
      bosque: { sabu: [298, 644, 'herrero'] }, rio: { koji: [1028, 844, 'monje'] },
      aokigahara: { mori: [1678, 494, 'monje'] }, fuji: { fumiko: [1688, 284, 'sachi'] },
      ryugu: { kame: [1538, 1128, 'nino'], otohime: [1460, 1080, 'sachi'] }
    };
    const retos = { brote: [374, 709], bandido: [1210, 741], trolli: [1458, 246], pegi: [1603, 254] };
    const destinos = ['side', 'main'], tinta = { side: '#4bffdb', main: '#ffdb64' };
    const distancia = a => Math.hypot(a.x - hero.x, a.y - hero.y);
    const masCerca = lista => lista.reduce((p, a) => !p || distancia(a) < distancia(p) ? a : p, null);
    const errands = [];
    // La brújula reconstruye errands cada 400 ms. Conserva cada actor y su
    // saludo entre consultas, actualizando sólo el nombre y la marca del encargo.
    const viajeros = new Map();
    const addNeighbor = (place, n) => {
      const def = vecinos[place][n.id];
      if (!def || !K.rpgMapa.kit) return;
      let a = viajeros.get(n.id);
      if (!a) {
        const [x, y, look] = def;
        const kit = K.rpgMapa.kit({ H, ART, MINI, mkSpr, ramp, roof, RP, SX, say, PLACES });
        const fr = kit.npcFrames(kit.LOOK[n.id] ? n.id : look);
        a = { x, y, id: n.id, r: 14, label: 'Hablar', fr, t: 0, face: hero.x < x ? -1 : 1,
          async talk() {
            kit.conversarNpc(a, hero);
            try { return await K.rpgM.talk(a.id); }
            finally { a.talking = 0; }
          } };
        kit.prepararNpc(a, function (c, sx, sy, t) {
          const poses = this.talking ? this.fr.talk : this.fr.idle;
          const f = poses[Math.floor(this.t * (this.talking ? 6 : 1.5)) % poses.length];
          c.drawImage(this.face < 0 ? f.l : f.r, Math.round(sx - 34), Math.round(sy - 66));
          if (this.mark) {
            c.save(); c.translate(Math.round(sx), Math.round(sy - 76 - Math.sin(t * 3) * 2));
            c.save(); sello(c, 'side', 7); c.restore();
            c.fillStyle = '#13243b'; c.fillRect(-1, -4, 2, 5); c.fillRect(-1, 2, 2, 2);
            if (this.mark === '?') { c.fillRect(-3, -4, 6, 2); c.fillRect(1, -2, 2, 2); }
            c.restore();
          }
        });
        viajeros.set(n.id, a);
      }
      a.name = n.n;
      a.mark = n.mark;
      errands.push(a);
    };
    // La lista de pick() se acorta al recoger cualquier pieza. Conservamos la casilla
    // recogida, no su índice cambiante, incluso si se guarda a mitad del encargo.
    const addItems = place => {
      const api = K.rpgM;
      const restan = api.pickups?.(place) || [];
      const usados = new Set();
      for (const p of restan) {
        const key = p.q + '/' + p.it, quitados = ST.recogidos?.[key] || [];
        const i = sitios[place].findIndex((_, i) => !usados.has(i) && !quitados.includes(i) &&
          (place !== 'zojoji' || (p.it === 'lana' ? i >= 2 : i < 2)));
        if (i < 0) continue;
        usados.add(i);
        const [x, y] = sitios[place][i], icon = api.iconOf?.(p.it);
        errands.push({ x, y, q: p.q, r: 7, label: 'Recoger', sw: 6,
          talk() {
            const idx = api.pickups(place).findIndex(a => a.q === p.q && a.it === p.it);
            if (idx !== -1 && api.pick(place, idx)) {
              ST.recogidos = ST.recogidos || {};
              ST.recogidos[key] = quitados.concat(i);
              save();
              refreshGoal();
            }
          },
          draw(c, sx, sy, t) {
            const bx = Math.round(sx), by = Math.round(sy - 14 - Math.sin(t * 3 + i) * 2);
            c.fillStyle = '#113036'; c.fillRect(bx - 10, by - 10, 20, 20);
            c.fillStyle = tinta.side; c.fillRect(bx - 9, by - 9, 18, 18);
            c.fillStyle = '#1a4650'; c.fillRect(bx - 8, by - 8, 16, 16);
            if (icon) c.drawImage(icon, bx - 9, by - 9, 18, 18);
            c.fillStyle = '#fff'; c.fillRect(bx + 5, by - 9, 7, 1); c.fillRect(bx + 8, by - 12, 1, 7);
          } });
      }
    };
    // Patrulla opcional del encargo. No persigue al jugador ni sustituye enemigos.
    const addChallenge = gl => {
      const id = gl.foe;
      if (!retos[id]) return;
      const [x, y] = retos[id], en = { x, y, zone: gl.place, base: id, cycle: 0, i: -1 };
      setPatrol(en);
      errands.push({ x, y, foe: id, en, r: 13, label: 'Desafiar', talk: () => fight(en),
        draw(c, sx, sy, t) { en.face = hero.x < x ? -1 : 1; en.t = t; drawActor(en, sx, sy); } });
    };
    const tareas = gl => {
      errands.length = 0;
      if (!K.rpgM) return;
      if (mode === 'world') {
        for (const pl of Object.keys(vecinos)) {
          for (const n of K.rpgM.npcs?.(pl) || []) addNeighbor(pl, n);
          if (sitios[pl]) addItems(pl);
        }
        if (gl?.foe) addChallenge(gl);
      } else if (sitios[scene.id]) addItems(scene.id);
    };

    // Resolver primero la interacción en esta escena, después la puerta o salida
    // real. Nunca se comparan coordenadas del interior con las del mundo.
    const aimOf = gl => {
      if (!gl || !scene) return null;
      const sid = scene.id, pl = gl.place || placeOfScene(gl.scene), p = PLACES[pl];
      const tr = gl.trig?.(sid);
      if (tr) return { x: tr.x, y: tr.y, how: 'here' };
      if (gl.who) {
        const a = mode === 'world' ? errands.find(a => a.id === gl.who) :
          (scene.AC || scene.actors?.() || []).find(q => q.ext && q.id === gl.who);
        if (a) return { x: a.x, y: a.y, how: 'who', name: a.name };
      }
      if (gl.id) {
        const obj = masCerca(errands.filter(o => o.q === gl.id || (gl.foe && gl.foe === o.foe)));
        if (obj) return { x: obj.x, y: obj.y, how: obj.foe ? 'reto' : 'item' };
      }
      if (sid === gl.scene && gl.x != null) {
        const q = scene.secrets?.find(o => o.id === gl.secret || (o.x === gl.x && o.y + (o.dy || 8) === gl.y));
        return { x: gl.x, y: gl.y + (gl.dungeon ? 8 : 0), how: 'here', q };
      }
      if (mode === 'world') {
        const gate = p?.town && !gl.dungeon && scene.baseTriggers.find(t => t.town === p.town);
        if (gate) return { x: gate.x, y: gate.y, how: 'go', name: p.name };
        if (gl.x != null && !gl.scene) return { x: gl.x, y: gl.y + (gl.dungeon ? 8 : 0), how: 'here' };
        const acceso = gl.trig && scene.G.find(t => t.id === (pl === 'ryugu' ? 'buceo-ryugu' : pl === 'fuji' ? 'nube-cielo' : ''));
        if (acceso) return { x: acceso.x, y: acceso.y, how: 'go', name: p.name };
        return p ? { x: p.x, y: p.y, how: 'go', name: p.name } : null;
      }
      if (!gl.scene && !p) return null;
      if (p?.town === sid && !gl.scene && !gl.dungeon && !gl.foe) return { how: 'near' };
      const trigs = scene.triggers || [];
      const d = trigs.find(t => t.town && t.town === gl.scene);
      if (d) return { x: d.x, y: d.y, how: 'door', name: d.label };
      const ex = masCerca(trigs.filter(t => t.exit)) || scene.exitTo;
      return ex ? { x: ex.x, y: ex.y, how: 'exit' } : null;
    };
    const stepOf = (gl, a) => {
      const dest = gl.placeName || PLACES[gl.place]?.name || sceneName(gl.scene);
      if (!a || a.how === 'near') return gl.step || 'Explora ' + scene.name;
      if (a.q && distancia(a) < 220 && secOn(a.q)) {
        const giro = [].concat(a.q.cara).map(k => (k - view.k + 4) % 4);
        if (giro.includes(0)) return distancia(a) < 23 ? (a.q.label || 'Mirar') + ' con A' : a.q.name || gl.step;
        const tecla = giro.includes(1) ? 'R1' : giro.includes(3) ? 'L1' : 'R1 dos veces';
        return 'Gira con ' + tecla + ' para descubrir el secreto';
      }
      if (a.how === 'here') return gl.trig ? 'Llega a la estrella y pulsa A' : gl.step || 'Llega a la marca';
      if (a.how === 'who') return gl.step || 'Habla con ' + a.name;
      if (a.how === 'item' || a.how === 'reto') return gl.step;
      if (a.how === 'door') return a.name || 'Entra por la puerta';
      if (a.how === 'exit') return 'Sal de ' + scene.name + (dest ? ' hacia ' + dest : ' por el camino');
      return gl.trig && gl.step || 'Ve a ' + (a.name || dest);
    };
    const pasos = a => {
      if (!a || a.how === 'near') return '';
      const d = Math.round(distancia(a) / 6);
      return d < 4 ? 'Aquí' : d + ' pasos';
    };
    const refreshGoal = () => {
      let tk = null;
      try { tk = K.rpgM?.track?.(); } catch (e) { }
      // Compatible también con el diario anterior, que no incluía el tipo de paso.
      if (tk && !tk.kind) {
        const q = window.KRPGM?.ENCARGOS?.find(q => q.id === tk.id);
        const paso = q && !q.ruta && q.pasos[K.rpgM.state?.()?.q?.[q.id]?.paso];
        if (paso) tk = { ...tk, dungeon: paso.m, foe: paso.f };
      }
      goals.side = tk && (tk.x != null || tk.place) ? { ...tk, title: tk.name || 'Encargo' } : null;
      tareas(goals.side);
      if (scene !== escenaMeta) miniT = 0;
      escenaMeta = scene;
      let m = null; try { m = opts.mainGoal ? opts.mainGoal() : null; } catch (e) { }
      if (!m && opts.goal && PLACES[opts.goal]) m = { title: 'Historia', place: opts.goal };
      if (!m) { const nx = ['gion', 'bosque', 'kurama', 'rio', 'inari', 'asakusa', 'zojoji', 'aokigahara', 'ryugu', 'fuji'].find(k => !ST.visto[k]); if (nx) m = { title: 'Explora', place: nx }; }
      goals.main = m; aims = { main: aimOf(m), side: aimOf(goals.side) };
      goalHud();
      const key = m ? m.title + '|' + (m.place || '') : '';
      const o = $('.pm-obj');
      if (goals.side) { o.classList.remove('on'); objKey = ''; }
      else if (key && key !== objKey && !busy) {
        objKey = key;
        o.querySelector('b').textContent = m.title; o.querySelector('p').textContent = stepOf(m, aims.main);
        o.classList.remove('on'); void o.offsetWidth; o.classList.add('on');
        try { SX.sel && SX.sel(); } catch (e) { }
      }
    };
    const marker = {
      main: { box: $('.pm-g1'), needle: $('.pm-needle') },
      side: { box: $('.pm-g2'), needle: $('.pm-n2') }
    };
    const marca = a => a && a.how !== 'near';
    const angulo = a => Math.atan2(a.y - hero.y, a.x - hero.x);
    const goalHud = () => {
      const gEl = $('.pm-goal');
      const igual = marca(aims.side) && marca(aims.main) && Math.hypot(aims.side.x - aims.main.x, aims.side.y - aims.main.y) < 8;
      for (const k of destinos) {
        const gl = goals[k], a = aims[k], { box, needle } = marker[k];
        const display = gl ? '' : 'none';
        if (box.style.display !== display) { box.style.display = display; resguardo = null; }
        const visible = marca(a) && distancia(a) > 12 && !(k === 'main' && marca(aims.side) && Math.cos(angulo(a) - angulo(aims.side)) > .96);
        needle.style.opacity = visible ? '1' : '0';
        if (visible) needle.style.transform = 'rotate(' + (angulo(a) + Math.PI / 2) + 'rad)';
        if (!gl) continue;
        const put = (sel, value) => {
          const el = box.querySelector(sel);
          if (el.textContent !== value) { el.textContent = value; if (sel !== 'em') resguardo = null; }
        };
        put('b', gl.title); put('p', stepOf(gl, a));
        const enComun = a?.how === 'exit' ? 'Misma salida' : 'Mismo punto';
        put('em', k === 'main' && igual ? enComun : pasos(a));
      }
      gEl.classList.toggle('siguiendo', !!goals.side);
      gEl.classList.toggle('on', !!(goals.main || goals.side));
    };
    // Misma silueta en el terreno, los rótulos y el minimapa, incluso sin distinguir colores.
    const sello = (c, k, r) => {
      c.beginPath();
      const n = k === 'side' ? 4 : 10;
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n, l = n === 10 && i % 2 ? r * .53 : r;
        c.lineTo(Math.sin(a) * l, -Math.cos(a) * l);
      }
      c.closePath(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#140f25'; c.stroke();
      c.fillStyle = tinta[k]; c.fill();
      if (k === 'side') { c.rotate(Math.PI / 4); c.fillStyle = '#145462'; c.fillRect(-r / 4, -r / 4, r / 2, r / 2); }
    };
    const flecha = (c, color, factor) => {
      c.scale(factor, factor); c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -7);
      c.lineTo(-3, 0); c.lineTo(-6, 7); c.closePath(); c.lineJoin = 'round';
      c.strokeStyle = '#160e24'; c.lineWidth = 3; c.stroke(); c.fillStyle = color; c.fill();
    };
    // Reservar los controles táctiles y los rótulos solo al cambiar su tamaño o texto.
    const medirHud = () => {
      const zonas = ['.pm-mini', '.pm-goal', '.pm-rot', '.pm-a', '.pm-exit', '.pm-fly'].map(s => $(s));
      zonas.push(document.querySelector('.rj-mbtn'));
      return zonas.filter(Boolean).map(el => el.getBoundingClientRect()).filter(b => b.width).map(b => ({
        x0: b.left / SC - 16, y0: b.top / SC - 16, x1: b.right / SC + 16, y1: b.bottom / SC + 16
      }));
    };
    const drawGoalPins = () => {
      if (!resguardo) resguardo = medirHud();
      const libre = (x, y) => !resguardo.some(b => x > b.x0 && y > b.y0 && x < b.x1 && y < b.y1);
      let pin;
      for (const k of destinos) {
        const a = aims[k]; if (!marca(a)) continue;
        const [tx, ty] = toScr(a.x, a.y);
        const alto = a.how === 'who' ? 103 : a.how === 'reto' ? 69 : a.how === 'item' ? 42 : 38;
        let x = tx, y = ty - alto - Math.sin(T * 3) * 2;
        const m = 17;
        const on = x >= m && y >= m && x <= W - m && y <= Hh - m && libre(x, y);
        let an;
        if (!on) {
          // En un borde del mapa la cámara se detiene, el héroe sigue andando.
          // La dirección parte de él para no invertirla al pasar el objetivo.
          const [hx, hy] = toScr(hero.x, hero.y);
          an = Math.atan2(ty - hy, tx - hx);
          const dx = Math.cos(an), dy = Math.sin(an);
          const cx = clamp(hx, m, W - m), cy = clamp(hy, m, Hh - m);
          const rx = (dx > 0 ? W - m - cx : cx - m) / Math.max(.001, Math.abs(dx));
          const ry = (dy > 0 ? Hh - m - cy : cy - m) / Math.max(.001, Math.abs(dy));
          let r = Math.min(rx, ry, Math.hypot(tx - hx, ty - hy));
          while (!libre(cx + dx * r, cy + dy * r) && r > 36) r -= 4;
          if (r < 30) continue;
          x = cx + dx * r; y = cy + dy * r;
        }
        if (pin && Math.hypot(pin.x - x, pin.y - y) < 25) continue;
        pin = { x, y };
        g.save(); g.translate(Math.round(x), Math.round(y));
        if (on) {
          g.save(); g.rotate(Math.PI / 2); flecha(g, tinta[k], .58); g.restore();
          g.translate(0, -9); sello(g, k, 7);
        } else {
          g.rotate(an); flecha(g, tinta[k], 1 + Math.sin(T * 3) * .055);
          g.translate(-11, 0); g.rotate(-an); sello(g, k, 4.5);
        }
        g.restore();
      }
    };
    // ---- entrada y vuelta de la pelea con el reloj de pausa del mapa
    const anim = (ms, fn) => new Promise(res => { const t0 = performance.now(); const st = (now) => { const k = Math.min(1, (now - t0) / ms); fn(k, now - t0); if (k < 1 && !closed) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
    const kanji = (k, sub) => { const e = $('.pm-kanji'); e.querySelector('b').textContent = k; e.querySelector('small').textContent = sub; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
    const transBattle = async en => {
      const E = RP(), marca = $('.pm-kanji');
      const corte = E?.corteEncuentro && E.modoCine?.() !== 'ninguna' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.classList.add('pm-trans');
      try {
        SX.battle();
        if (corte) {
          marca.style.animationDuration = '740ms';
          kanji('戦', '¡Combate!');
        }
        await anim(corte ? 820 : 145, t => {
          const k = clamp(t, 0, 1);
          fg.setTransform(1,0,0,1,0,0);
          fg.clearRect(0,0,W,Hh);
          fg.fillStyle = corte ? 'rgba(17,6,32,' + Math.min(.56, k * 1.45) + ')'
            : 'rgba(10,6,18,' + k + ')';
          fg.fillRect(0,0,W,Hh);
          if (!corte) return;
          const a = toScr(hero.x,hero.y);
          const b = en && Number.isFinite(en.x) && Number.isFinite(en.y) ? toScr(en.x,en.y) : a;
          const x = clamp((a[0]+b[0])/2,0,W), y = clamp((a[1]+b[1])/2-26,0,Hh);
          const fase = clamp((k-.32)/.64,0,1);
          E.corteEncuentro(fg,W,Hh,x,y,fase*fase*(3-2*fase));
        });
      } finally {
        marca.classList.remove('on');
        marca.style.animationDuration = '';
        root.classList.remove('pm-trans');
      }
    };
    // El iris de vuelta debe nacer en la cara proyectada, también tras L1/R1.
    const iris = async open => {
      render(0);
      const suave = RP()?.modoCine?.() === 'ninguna' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      await anim(suave ? 145 : 510, t => {
        const k = clamp(t,0,1), avance = open ? k : 1-k;
        const [x,y] = toScr(hero.x,hero.y);
        fg.setTransform(1,0,0,1,0,0);
        fg.clearRect(0,0,W,Hh);
        fg.fillStyle = suave ? 'rgba(10,6,18,' + (1-avance) + ')' : '#0a0612';
        fg.fillRect(0,0,W,Hh);
        if (suave || avance <= 0) return;
        const radio = Math.hypot(Math.max(x,W-x),Math.max(y-30,Hh-y+30)) + 1;
        fg.save();
        fg.globalCompositeOperation = 'destination-out';
        fg.beginPath();
        fg.arc(x,y-30,radio*avance*avance*(3-2*avance),0,Math.PI*2);
        fg.fill();
        fg.restore();
      });
      fg.clearRect(0,0,W,Hh);
    };
    // ---- puertas de shōji que se cierran y se abren (entrar y salir de ciudades)
    const shojiTex = (() => { const p = new (RP().Px)(64, 96); const WD = ramp('#7a4e34'), PA = HX('#f6efe0'), PA2 = HX('#e6dcc6'); for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) { let c = (x + y) % 7 === 0 ? PA2 : PA; if (x < 3 || x > 60 || y < 3 || y > 92) c = WD[x < 2 || y < 2 ? 4 : 2]; else if ((x - 3) % 15 < 2 || (y - 3) % 18 < 2) c = WD[(x - 3) % 15 === 0 || (y - 3) % 18 === 0 ? 3 : 1]; p.set(x, y, c); } p.ell(54, 48, 3, 6, WD, {}); p.ell(54, 48, 1.5, 4, WD[0], { flat: 1 }); return p.canvas(); })();
    const shoji = async (close, mid) => { SX.shoji(); root.classList.toggle('pm-trans', close); await anim(close ? 520 : 600, (k) => { const e = close ? 1 - Math.pow(1 - k, 3) : 1 - (k < .15 ? 0 : Math.pow((k - .15) / .85, 2)); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, W, Hh); const half = Math.ceil(W / 2); const off = Math.round((1 - e) * half); const ph = Math.ceil(Hh / 96) + 1, pw = Math.ceil(half / 64) + 1; for (let side = 0; side < 2; side++) { const x0 = side ? half + off : -off; for (let i = 0; i < pw; i++) for (let j = 0; j < ph; j++) fg.drawImage(shojiTex, side ? x0 + i * 64 : x0 + half - (i + 1) * 64, j * 96); fg.fillStyle = 'rgba(30,14,10,.35)'; fg.fillRect(side ? x0 : x0 + half - 3, 0, 3, Hh); } }); if (mid) await mid(); };
    // Guardar solo datos. x/y siguen siendo la salida al mundo de las partidas antiguas.
    // Cada elemento de la ruta representa un pueblo, un interior o una gruta.
    let encuentro = null, protegerInicio = false;
    const punto = (s, p) => ({ id: s.id, x: p.x, y: p.y });
    const posicion = () => {
      if (!scene && opts.posicion) return opts.posicion;
      const mundo = mode === 'town' ? worldPos : viaje || hero;
      const p = { x: mundo.x, y: mundo.y, giro: view.k, cara: hero.face };
      if (mode === 'town') {
        p.ruta = tStack.map(r => punto(r.s, r));
        p.ruta.push(punto(scene, hero));
      }
      if (viaje) p.viaje = { ...viaje };
      if (encuentro) p.encuentro = { ...encuentro };
      return p;
    };
    const obtenerEscena = id => {
      if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(K.rpgMapa.towns, id)) return null;
      if (!towns[id]) {
        const s = K.rpgMapa.towns[id]({ H, ART, MINI, mkSpr, ramp, roof, RP, SX, say, PLACES });
        const sq = mkSecrets(id);
        if (sq.length) s.secrets = (s.secrets || []).concat(sq);
        towns[id] = s;
      }
      return towns[id];
    };
    const dentro = (s, x, y) => Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x < s.w && y < s.h;
    const restaurar = p => {
      if (!p || !dentro(worldScene, p.x, p.y)) return false;
      hero.x = p.x; hero.y = p.y;
      hero.face = p.cara === -1 ? -1 : 1;
      view.k = Number.isInteger(p.giro) ? clamp(p.giro, 0, 3) : 0;
      view.a = view.from = view.to = view.k * Math.PI / 2;
      // Si falta un interior se conserva el último retorno válido.
      if (Array.isArray(p.ruta)) for (const r of p.ruta) {
        const s = obtenerEscena(r?.id);
        if (!s || !dentro(s, r.x, r.y)) break;
        if (mode === 'world') worldPos = { x: hero.x, y: hero.y };
        else tStack.push({ s: scene, x: hero.x, y: hero.y });
        scene = s; mode = 'town'; hero.x = r.x; hero.y = r.y;
      }
      protegerInicio = true; inv = 2.5;
      return true;
    };
    const enterTown = async (id, returnOffset = 24) => {
      if (!K.rpgMapa.towns[id]) return;
      SX.enter(); hero.moving = 0;
      // Cambiar la pila y la escena juntas tras cerrar el shōji.
      await shoji(true);
      if (closed) return;
      const destino = obtenerEscena(id);
      if (mode === 'town') tStack.push({ s: scene, x: hero.x, y: hero.y + returnOffset });
      else { tStack.length = 0; worldPos = { x: hero.x, y: hero.y + 26 }; }
      scene = destino; mode = 'town'; fit(); hero.x = scene.start.x; hero.y = scene.start.y; hero.face = 1; camTo(true); zoneName = '';
      await new Promise(r => setTimeout(r, 180)); if (scene.onEnter) scene.onEnter(); await shoji(false);
      fg.clearRect(0, 0, W, Hh); titleCard(scene.kanji || '', scene.name, scene.sub || '');
    };
    const exitTown = async () => { hero.moving = 0; await shoji(true); const back = tStack.pop(); if (back) { scene = back.s; mode = 'town'; fit(); hero.x = back.x; hero.y = back.y; hero.face = 1; camTo(true); zoneName = ''; await new Promise(r => setTimeout(r, 160)); await shoji(false); fg.clearRect(0, 0, W, Hh); return; } scene = worldScene; mode = 'world'; fit(); hero.x = worldPos.x; hero.y = worldPos.y; hero.face = 1; camTo(true); zoneName = ''; inv = 2; await new Promise(r => setTimeout(r, 160)); await shoji(false); fg.clearRect(0, 0, W, Hh); };
    // ---- pelea
    const fight = async (en) => {
      encuentro = { tipo: 'mapa', i: en.i, pack: (en.pack || [en.id]).slice(), x: en.x, y: en.y };
      hero.moving = 0; await transBattle(en);
      if (closed) return;
      windSet(0); root.style.visibility = 'hidden'; fg.clearRect(0, 0, W, Hh); let res = { win: true }; const place = en.zone || 'llanura';
      try { if (opts.battle) res = await opts.battle({ place, foes: [en.id], patrol: en.pack, from: 'mapa' }); else if (RP().battle) res = await RP().battle({ place, foes: [en.id], patrol: en.pack, from: 'mapa' }); else { res = await RP().demo({ auto: !!opts.autoBattle }); RP()._close && RP()._close(); } } catch (e) { console.warn(e); }
      if (closed) return;
      encuentro = null;
      root.style.visibility = ''; if (res && res.win === false) { hero.x = PLACES.hoshimura.x + 10; hero.y = PLACES.hoshimura.y + 30; } else if (en.i >= 0) { en.alive = 0; setTimeout(() => { setPatrol(en); en.alive = 1; en.x = en.hx; en.y = en.hy; }, 90000); } inv = 2.5; camTo(true); await iris(true); };
    // ---- secretos de la vista giratoria: cartel, peleas y cofres (los datos viven en SECRETS)
    let secT = 0; const secretFound = (q) => { SX.secret(); const e = $('.pm-secret'); e.querySelector('b').textContent = q.name || 'Algo escondido'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(secT); secT = setTimeout(() => e.classList.remove('on'), 3200);
      for (let i = 0; i < 46; i++) { const a = rnd(0, 6.28), v = rnd(30, 110); PT.push({ x: q.x, y: q.y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 30, gr: 60, life: rnd(.6, 1.3), c: ['#fff3b0', '#ffd27a', '#c8a0ff', '#ffffff'][i % 4], s: i % 3 ? 1 : 2, fade: 1 }); } };
    const API = { gruta: id => enterTown(id, 0), say: (n, t) => say(n, t), get view() { return view.k; },
      battle: async (cfg) => { windSet(0); let res = { win: true }; try { const o = Object.assign({ from: 'secreto' }, cfg); if (opts.battle) res = await opts.battle(o); else if (RP().battle) res = await RP().battle(o); else { res = await RP().demo({ auto: !!opts.autoBattle }); RP()._close && RP()._close(); } } catch (e) { console.warn(e); } return res || { win: true }; },
      cofre: async (id, rew, txt) => { try { if (K.rpgM && K.rpgM.addCofre) { K.rpgM.addCofre(id, rew); const r = await K.rpgM.cofre(id); return r; } } catch (e) { console.warn(e); } await say('', txt || '¡Cofre abierto!'); return null; } };
    // Las salas anteriores de una mazmorra de giro ya se ganaron. Reutilizar
    // el guion original desde la sala indicada y dejar que entregue el cofre una vez.
    const jugarSecreto = async (q, desde = 0) => {
      let sala = 0;
      const ok = await q.act({ ...API, battle: async cfg => {
        if (closed) return { win: false };
        const i = sala++;
        if (i < desde) return { win: true };
        encuentro = { tipo: 'secreto', id: q.id, sala: i };
        try { return await API.battle(cfg); } finally { encuentro = null; }
      } });
      if (!closed && ok !== false) { ST.secretos[q.id] = 2; save(); }
    };
    const reanudarEncuentro = async p => {
      const e = p?.encuentro;
      if (!e || closed || encuentro) return false;
      if (e.tipo === 'mapa' && mode === 'world') {
        const en = e.i === -1 ? errands.find(o => o.foe && o.foe === e.pack?.[0])?.en : ENS[e.i];
        if (!en || !Array.isArray(e.pack) || !e.pack.length || !(RP().C || RP()._C)[e.pack[0]]) return false;
        if (dentro(scene, e.x, e.y)) { en.x = e.x; en.y = e.y; }
        en.pack = e.pack.slice(); en.id = en.pack[0]; en.fr = heroFrames(en.id);
        await fight(en);
        return true;
      }
      if (e.tipo === 'secreto') {
        const q = scene.secrets?.find(q => q.id === e.id);
        if (!q?.act || !secOn(q) || ST.secretos[q.id] === 2 || !Number.isInteger(e.sala) || e.sala < 0) return false;
        root.style.visibility = 'hidden';
        try { await jugarSecreto(q, e.sala); } finally { root.style.visibility = ''; }
        return true;
      }
      return false;
    };
    // Al plegar en mitad de un giro no se vuelve a iniciar el mapa ni
    // se pierde el ángulo. Reencuadrar antes de mostrar el lienzo nuevo.
    const reencuadrar = () => {
      if (closed || !fit() || !scene) return;
      if (stick) up({pointerId:stick.id});
      camTo(true);
      miniT = 0;
      if (!hold) render(0);
    };
    const medida = window.ResizeObserver && new ResizeObserver(reencuadrar);
    medida?.observe(root);
    addEventListener('resize',reencuadrar);
    // ---- cerrar
    const close = () => {
      if (closed) return;
      const salida = { x: hero.x, y: hero.y, mode, posicion: posicion() };
      closed = true;
      dejarPausa?.();
      cancelAnimationFrame(raf);
      clearTimeout(secT);
      clearTimeout(carga);
      windStop();
      medida?.disconnect();
      removeEventListener('resize',reencuadrar);
      removeEventListener('keydown',kd);
      removeEventListener('keyup',ku);
      root.remove();
      // Las referencias de control capturan el mundo, sus cubetas y los
      // lienzos de las ciudades. No retenerlos desde el menú principal.
      if (K.rpgMapa._close === close) {
        K.rpgMapa.caras?.cancelarPreparacion?.();
        K.rpgMapa._dbg = null;
        K.rpgMapa._close = mapaCerrado;
      }
      resolveOpen(salida);
    };
    K.rpgMapa._close = close;
    // ---- arranque (pintar el mundo lleva un momento)
    K.rpgMapa._dbg = { view, turn, ST, can, gateAct, flyTo, hero, cam, ENS, get scene() { return scene; }, enterTown, exitTown, fight, transBattle, iris, shoji, say, posicion, reanudarEncuentro,
      get busy() { return busy; }, get sayOpen() { return sayOpen; },
      set busy(v) { busy = v; soltarEntrada(); }, keys, get T() { return T; } };
    const carga = setTimeout(() => { if (closed) return; const t0 = performance.now(); worldScene = buildWorld(); worldScene.secrets = mkSecrets('mundo'); scene = worldScene; mode = 'world';
      worldScene.G.forEach(q => { if (ST.rotas[q.id]) q.done = 1; });
      const cofresT = () => worldScene.O.filter(o => o.cofre && !ST.cofres[o.cofre]).map(o => ({ x: o.x, y: o.y + 4, r: 14, label: 'Abrir', talk: (sayF) => { ST.cofres[o.cofre] = 1; save(); SX.sel && SX.sel(); const pr = K.rpgM && K.rpgM.cofre ? K.rpgM.cofre(o.cofre) : null; return pr ? Promise.resolve(pr).catch(() => { }) : sayF('Cofre', 'Dentro había 200 ryō.'); } }));
      const extEntr = () => { const out = []; try { (K.rpgM && K.rpgM.dungeons ? K.rpgM.dungeons() : []).forEach(d => out.push({ x: d.x, y: d.y + 8, r: 16, dungeon: d.id, need: d.req, label: d.recommended ? `${d.done ? 'Revancha' : 'Entrar'} · Nv. ${d.recommended}` : d.name || 'Entrar' })); } catch (e) { } try { (K.rpgM && K.rpgM.santuarios ? K.rpgM.santuarios() : []).forEach(d => out.push({ x: d.x, y: d.y + 8, r: 16, dungeon: d.id, need: d.req, label: d.recommended ? `Santuario · Nv. ${d.recommended}` : d.name || 'Santuario' })); } catch (e) { } return out; };
      Object.defineProperty(worldScene, 'triggers', { get: () => worldScene.baseTriggers.concat(worldScene.G.filter(q => !q.done).map(q => q.kind === 'grieta' ? [{ x: q.a[0], y: q.a[1], r: 18, gateT: q }, { x: q.b[0], y: q.b[1], r: 18, gateT: q }] : q.kind === 'muelle' ? [{ x: q.x, y: q.y, r: 18, gateT: q }, { x: q.to[0], y: q.to[1], r: 18, gateT: q }] : [{ x: q.x, y: q.y + (q.kind === 'roca' || q.kind === 'sombra' ? 12 : 0), r: q.kind === 'remolino' ? 26 : 22, gateT: q }]).flat().map(t => Object.assign(t, { label: gateLabel(t.gateT) })), extEntr(), cofresT(), [{ x: 1730, y: 1320, r: 0 }].filter(() => 0)) });
      const ENT = { barca: ART.santuario('#3a8ac8'), def: ART.santuario() }; worldScene.actors = () => { const out = []; try { (K.rpgM && K.rpgM.santuarios ? K.rpgM.santuarios() : []).concat(K.rpgM && K.rpgM.dungeons ? K.rpgM.dungeons() : []).forEach(d => { if (d.x == null) return; out.push({ x: d.x, y: d.y, sw: 16, draw: (g2, sx, sy) => { const sp = d.kind === 'cueva' ? MINI.cave() : ENT.def; g2.drawImage(sp.cv, Math.round(sx - sp.ax), Math.round(sy - sp.ay)); } }); }); } catch (e) { } return out; };
      worldScene.dark = worldScene.W.dark = !can('luz');
      spawnEnemies();
      const st = PLACES[opts.lugar] || PLACES.hoshimura;
      hero.x = st.x + 10; hero.y = st.y + 34;
      const retomado = restaurar(opts.posicion?.x != null ? opts.posicion : opts);
      const v = mode === 'world' && retomado && opts.posicion?.viaje;
      if (v && ['nube', 'barca', 'viento'].includes(v.tipo) && dentro(scene, v.x0, v.y0) &&
          dentro(scene, v.x1, v.y1) && Number.isFinite(v.t) && v.t >= 0 && v.t < 1 && [0, -6, 8].includes(v.ajuste)) {
        viaje = { ...v };
      }
      fit(); camTo(true); refreshGoal();
      console.log('mundo listo en', Math.round(performance.now() - t0), 'ms');
      $('.pm-load').classList.add('off'); raf = requestAnimationFrame(frame);
      (async () => {
        if (viaje) await recorrer(viaje, true);
        else await iris(true);
        if (closed) return;
        if (!retomado && PLACES[opts.lugar]?.town) await enterTown(PLACES[opts.lugar].town);
        busy = 0;
        if (!closed && opts.alRetomar) {
          busy = 1;
          try { await opts.alRetomar(); } finally { busy = 0; inv = 2.5; }
        }
      })();
    }, 60);
  });

  K.rpgMapa = Object.assign(K.rpgMapa || {}, { open, PLACES, ROADS, H, ART, MINI, mkSpr, roof, towns: (K.rpgMapa && K.rpgMapa.towns) || {} });
})();
