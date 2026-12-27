// Kotodama RPG · caras extra (vista girada con L1/R1) del mapa del mundo y de las ciudades.
// Pedido de Mario 2026-12-20: al girar la vista se ve el mismo lugar desde otro lado.
// Este archivo solo añade spr.caras = { 1: derecha, 2: espalda, 3: izquierda } y spr.fd a las piezas
// grandes de rpg-mapa.js (MINI/ART), rpg-mapa-ciudad.js (kit de Gion) y rpg-mapa-pueblos.js (kit2).
// Proyección: en las caras 1 y 3 la pieza se ve desde su hastial; lo largo del edificio (su ancho de
// frente) sube por la pantalla como una tira de tejado, igual que un edificio norte-sur visto desde arriba.
// k = 1: miramos la cara este (el frente queda a la izquierda). k = 3: la cara oeste (frente a la derecha).
// Las caras se pintan la primera vez que hacen falta y en ratos libres (no frenan el armado del pueblo).
// Las piezas de templos e interiores (daiden, sangedatsu, tengu, kitsune, toriiS, jizo, sakeWall, toroRojo,
// kit de interiores) las pinta rpg-mapa-caras-templos.js.
(function () {
  const K = window.K || (window.K = {}); const M = K.rpgMapa; if (!M || !M.mkSpr) return;
  const { HX, mix, clamp, hash, sr } = M.H;
  // un color suelto (no rampa) se pinta plano: así se puede escribir p.rr(..., WOOD[1]) sin { flat: 1 }
  const solo = (v) => Array.isArray(v) && v.length === 3 && typeof v[0] === 'number';
  const fixP = (p) => { ['rr', 'ell', 'poly', 'cap'].forEach(m => { const f = p[m].bind(p); p[m] = (...a) => { if (a.some(solo)) { const o = a[a.length - 1]; if (o && typeof o === 'object' && !Array.isArray(o)) a[a.length - 1] = Object.assign({}, o, { flat: 1 }); else a.push({ flat: 1 }); } return f(...a); }; }); return p; };
  const mkSpr = (w, h, fn, o) => M.mkSpr(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), (p) => fn(fixP(p)), o);
  const ramp = (h, k) => K.rpgPx.ramp(h, k);

  // Cuatro faldones comparten cumbrera y alero. Recortamos las texturas una
  // sola vez en píxeles enteros. Las paredes y el tejado usan el mismo eje.
  const planos = (cv, w, d, alto, vuelo, corte, teja) => {
    const ancho = w + vuelo * 2, fondo = d + vuelo * 2;
    const caras = [];
    for (let k = 0; k < 4; ++k) {
      const lado = k % 2, base = lado ? fondo : ancho;
      const avance = lado ? corte : fondo / 2;
      const h = Math.ceil(alto + avance), borde = lado ? fondo / 2 : corte;
      const c = document.createElement('canvas');
      c.width = base; c.height = h;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      const sw = Math.min(base, cv.width);
      g.drawImage(cv, 0, 0, sw, cv.height, 0, 0, base, h);
      const sombra = [0, .31, .41, .12][k];
      if (sombra) {
        g.fillStyle = 'rgba(29,14,52,' + sombra + ')';
        g.fillRect(0, 0, base, h);
      }
      // Limatesas de teja o de paja atada. Un píxel de solape tapa la unión.
      const faja = w > 95 ? 3 : 1;
      for (let y = 0; y < h; y++) {
        const x = Math.max(0, Math.floor(borde * (1 - (y + .5) / h)) - 1);
        g.clearRect(0, y, x, 1); g.clearRect(base-x, y, x, 1);
        g.fillStyle = teja ? '#24213e' : '#532b32';
        g.fillRect(x, y, faja, 1); g.fillRect(base-x-faja, y, faja, 1);
        g.fillStyle = teja ? '#929eb0' : '#e3954d';
        g.fillRect(x+faja, y, 1, 1); g.fillRect(base-x-faja, y, 1, 1);
      }
      caras.push({ cv:c, avance, borde });
    }
    return { caras, vuelo, corte, alto, teja };
  };

  const cubiertas = new Map();
  const cubierta = (tipo, w, d, alto, margen, ancho, lateral) => {
    if (cubiertas.has(tipo)) return cubiertas.get(tipo);
    const teja = tipo === 'machiya', forja = tipo === 'forja', h = alto + d / 2;
    const V = ramp(teja ? '#333143' : '#693d2d');
    const colores = (teja ? ['#141832','#20223f','#2c3450','#394968','#586f87','#87a7ad','#c5ddc6']
      : forja ? ['#381d30','#593044','#6d3b35','#894c33','#b66c37','#d98f47','#f2c266']
      : ['#44233a','#6b3031','#914329','#bb6130','#da8236','#efa841','#ffda74']).map(HX);
    const faldon = mkSpr(w, h, p => {
      // El alero y la cumbrera giran con este mismo plano. Cada teja tiene su
      // labio y costilla. La paja se ata en haces alternos de distinta longitud.
      for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
        const luz = (1-y/h)*1.65 + M.H.vn(x*.037,y*.033,15)*1.55;
        if (teja) {
          const u=x%8, v=y%8, base=hash(x>>3,y>>3);
          const relieve = u===0 || v===7 ? -2 : u===2 || v===0 ? 2 : u>4 ? -.5 : .5;
          p.set(x,y,colores[clamp(Math.floor(1+luz+base+relieve),0,6)]);
        } else {
          const n = Math.floor(y/17), haz = Math.floor((x+n*5)/11);
          const tono = hash(haz,n), extremo = Math.floor(tono*4 + hash(x,n)*2);
          const v = (y+extremo)%17, u = (x+n*5)%11;
          const fibra = hash(x,y>>3)*.96 + tono*.95 + (v<3 ? -1.35 : 0);
          const k = Math.floor(luz + fibra + (u===1 ? 1.2 : u===10 ? -.52 : .39) + (v>12 ? .59 : 0));
          p.set(x,y,colores[clamp(k,0,6)]);
        }
      }
      for (const x of [0, w - 3]) p.rr(x, 0, 3, h, 0, V);
      p.rr(0, h - 4, w, 4, 0, V);
      for (let x=5;x<w-5;x+=teja ? 8 : 11) {
        p.rr(x-1,h-5,5,5,2,colores[1]);
        p.rr(x,h-5,3,3,1,colores[4]);
        p.set(x+1,h-5,colores[6]);
      }
      p.rr(0, 0, w, 6, 0, V);
      for (let x = 4; x < w; x += 13) p.rr(x, 0, 3, 7, 0, V);
      if (!teja && !forja && w > 120) {
        p.rr(w / 2 - 15, 22, 30, 12, 0, V[0]);
        for (let x = w / 2 - 12; x < w / 2 + 14; x += 4) p.line(x, 22, x, 32, V[3], 2);
        p.rr(w / 2 - 18, 18, 36, 5, 1, V);
      }
    }, { outline: false });
    const modelo = { margen, ancho, lateral, ...planos(faldon.cv, w, d, alto, 6, teja ? 24 : Math.round(w*.16), teja) };
    cubiertas.set(tipo, modelo);
    return modelo;
  };

  // ------------------------------------------------------------------ caras perezosas + precalentado
  const WARM = [];
  let pendiente = null, leer = 0, generacion = 0;
  const cancelarPreparacion = () => {
    generacion++;
    if (pendiente) pendiente();
    pendiente = null;
    WARM.length = leer = 0;
  };
  const warm = () => {
    if (pendiente) return;
    const turno = generacion;
    const esperar = ms => {
      const id = window.setTimeout(step,ms);
      pendiente = () => window.clearTimeout(id);
    };
    const step = limite => {
      if (turno !== generacion) return;
      const mapa = M._dbg;
      // No competir con los giros, el menú de pausa o una pestaña oculta.
      if (document.hidden || K.rpgPausa?.pausada || mapa?.view?.t < 1) {
        esperar(120); return;
      }
      const inicio = performance.now();
      // Una cara demasiado costosa puede agotar por sí sola el margen.
      // Nunca se comienza otra si el navegador necesita recuperar el hilo.
      for (let n=0; leer<WARM.length && n<6; n++) {
        if (performance.now()-inicio >= 2) break;
        if (limite && limite.timeRemaining()<1 && (n || !limite.didTimeout)) break;
        const [c,k]=WARM[leer];
        WARM[leer++]=null;
        void c[k];
      }
      if (leer === WARM.length) {
        pendiente=null;
        WARM.length=leer=0;
      } else if (window.requestIdleCallback && window.cancelIdleCallback) {
        const id=window.requestIdleCallback(step,{timeout:400});
        pendiente=()=>window.cancelIdleCallback(id);
      } else esperar(40);
    };
    esperar(600);
  };
  // mk(k) → sprite de la cara k (o null). fd: fondo de la planta; fw: ancho de la planta (si no, spr.w)
  const faces = (spr, fd, mk, fw) => { if (!spr || spr.caras) return spr; const cache = {}, c = {};
    [1, 2, 3].forEach(k => { Object.defineProperty(c, k, { enumerable: true, get() { if (!(k in cache)) { try { cache[k] = mk(k) || null; } catch (e) { console.warn('caras', e); cache[k] = null; } } return cache[k] || undefined; } }); WARM.push([c, k]); });
    spr.caras = c; spr.fd = fd; if (fw) spr.fw = fw; warm(); return spr; };
  const flipS = (s) => { const cv = document.createElement('canvas'); cv.width = s.w; cv.height = s.h; const g = cv.getContext('2d'); g.translate(s.w, 0); g.scale(-1, 1); g.drawImage(s.cv, 0, 0); return { cv, w: s.w, h: s.h, ax: s.w - s.ax, ay: s.ay, cb: s.cb }; };
  let EMPTY = null; const empty = () => EMPTY || (EMPTY = mkSpr(2, 2, () => {}, { outline: false }));
  // envuelve una fábrica de sprites: cada sprite que sale recibe sus caras
  const wrap = (obj, key, fn) => { const f = obj && obj[key]; if (typeof f !== 'function' || f._caras) return; const g = function (...a) { const s = f.apply(this, a); try { fn(s, a); } catch (e) { console.warn('caras ' + key, e); } return s; }; g._caras = 1; obj[key] = g; };
  const same = (fd) => (s) => faces(s, typeof fd === 'function' ? fd(s) : fd, () => s);

  // ------------------------------------------------------------------ pinceles para vistas de lado
  // tejado largo visto desde el hastial: tira que sube L px por la pantalla.
  // o: cx, half (medio ancho con aleros), yE (alero del extremo cercano), rise (altura de la cumbrera), L, R (rampa),
  //    kind: 'kiri' (dos aguas) | 'iri' (irimoya) | 'yose' (a cuatro aguas) | 'paja' (paja, cuatro aguas),
  //    gable (rampa del frontón), barge (rampa de las tablas), ridge (rampa de la cumbrera), gold, snow
  const tira = (p, o) => { const { cx, half, yE, rise, L, R } = o; const yR = yE - rise; const kind = o.kind || 'kiri'; const hip = kind !== 'kiri'; const paja = kind === 'paja';
    const RG = o.ridge || R; const top = (dx) => yR + rise * dx / half; // borde cercano de la superficie a esa distancia del centro
    const y0 = Math.floor(yR - L - 3), y1 = Math.ceil(yE + 2);
    for (let j = y0; j <= y1; j++) for (let i = Math.floor(cx - half); i <= Math.ceil(cx + half); i++) { const dx = Math.abs(i + .5 - cx); if (dx > half) continue; const near = hip ? yE : top(dx), far = top(dx) - L; const y = j + .5; if (y < far || y > near) continue;
      const left = i + .5 < cx; const u = top(dx) - y; let c;
      if (hip && y > top(dx)) { // faldón del extremo (se ve desde arriba): hiladas horizontales
        const v = yE - y; c = R[left ? 3 : 2]; if (paja) { c = R[hash(i >> 1, j >> 2) > .55 ? 4 : hash(i, j >> 1) > .7 ? 2 : 3]; if (v < 2) c = R[1]; } else { if ((Math.floor(v) % 4) === 0) c = R[left ? 2 : 1]; if (((i - Math.floor(cx)) % 4) === 0) c = R[1]; if (v < 1.5) c = R[4]; } }
      else if (paja) { const st = hash(i >> 1, Math.floor(u) >> 2) > .55; c = R[dx < half * .35 ? (left ? 4 : 3) : left ? (st ? 4 : 3) : (st ? 3 : 2)]; if (hash(i, j) > .93) c = R[1]; if (dx > half - 2) c = R[1]; }
      else { c = R[left ? 3 : 2]; if ((Math.floor(u) % 5) === 0) c = R[left ? 2 : 1]; if (dx > half - 2) c = R[left ? 4 : 3]; }
      if (o.snow && !(hip && y > top(dx)) && hash(i >> 2, Math.floor(u) >> 3) > .35) c = o.snow[left ? 4 : 3];
      p.set(i, j, c); }
    // cumbrera a lo largo
    const rw = paja ? 5 : 3; for (let j = Math.floor(yR - L - 2); j <= yR + (hip ? 0 : 1); j++) for (let i = Math.floor(cx - rw); i <= cx + rw; i++) { const dx = Math.abs(i + .5 - cx); p.set(i, j, paja ? (dx < 2 ? RG[3] : RG[1]) : (dx < 1 ? RG[3] : RG[1])); }
    if (paja) for (let y = yR - L + 4; y < yR; y += 12) { p.rr(cx - 9, y, 18, 4, 1, RG); } // travesaños de la cumbrera (karasu-odori)
    if (o.snowRidge) for (let j = Math.floor(yR - L); j < yR; j++) p.rr(cx - 2, j, 4, 1, 0, o.snowRidge, { flat: 1 });
    // extremo cercano
    if (kind === 'iri') { const gh = rise * .58, gw = half * .42; frontón(p, cx, yR - 1, gw, gh, o); }
    else if (kind === 'kiri') { const gw = (o.gw || half - 3); frontón(p, cx, yR, gw, rise, o); }
    else if (paja && o.vent) { const gh = rise * .4, gw = half * .26; frontón(p, cx, yR - 1, gw, gh, Object.assign({}, o, { gable: o.vent, lattice: 1 })); }
    // remates de la cumbrera (onigawara) en los dos extremos
    if (!paja) { const OG = o.oni || ramp('#2a2236'); p.rr(cx - 6, yR - 8, 12, 10, 3, OG); p.rr(cx - 5, yR - L - 7, 10, 8, 3, OG); if (o.gold) { p.ell(cx, yR - 4, 2, 2, o.gold); } }
    // sombra bajo el alero cercano
    if (!o.noShadow) for (let i = Math.floor(cx - half + 3); i < cx + half - 3; i++) { p.set(i, yE + 1, [40, 30, 46]); p.set(i, yE + 2, [58, 46, 60]); }
    return yR; };
  // frontón triangular (hastial) con celosía, tablas de borde y adorno dorado (gegyo)
  const frontón = (p, cx, yA, gw, gh, o) => { const G = o.gable || ramp('#f2ece0'), B = o.barge || ramp('#3a2a2a'); const yB = yA + gh;
    p.poly([[cx - gw, yB], [cx + gw, yB], [cx, yA]], G, { flat: 1 });
    for (let j = Math.floor(yA); j < yB; j++) for (let i = Math.floor(cx - gw); i <= cx + gw; i++) { const dx = Math.abs(i + .5 - cx); if (j + .5 < yA + gh * dx / gw) continue; const lat = o.lattice ? (i % 3 === 0) : (i % 6 === 0 || (j - Math.floor(yA)) % 9 === 0); p.set(i, j, lat ? G[1] : (i < cx ? G[3] : G[2])); }
    if (o.lattice) for (let i = Math.floor(cx - gw * .5); i < cx + gw * .5; i++) p.set(i, Math.round(yB - gh * .3), ramp('#2a2236')[0]);
    for (let s = -1; s <= 1; s += 2) { p.line(cx, yA - 1, cx + s * (gw + 3), yB + 1, B[1], 3); p.line(cx, yA - 2, cx + s * (gw + 3), yB, B[3]); }
    p.rr(cx - gw, yB - 1, gw * 2, 2, 0, B[1], { flat: 1 });
    if (o.gold) { p.poly([[cx - 4, yA + 2], [cx + 4, yA + 2], [cx, yA + 9]], o.gold); p.set(cx, yA + 4, o.gold[4]); } };
  // pared del extremo: estuco arriba, madera abajo, pilares y viga
  const pared = (p, x0, y0, x1, y1, o = {}) => { const WL = o.wall || ramp('#f2ece0'), WD = o.wood || ramp('#6a4232'), PL = o.pillar || WD; const split = o.split == null ? .5 : o.split; const ys = Math.round(y0 + (y1 - y0) * split);
    p.rr(x0, y0, x1 - x0, ys - y0, 0, WL); if (o.lower === 'shoji') { for (let y = ys; y < y1; y++) for (let x = x0; x < x1; x++) { const gx = (x - x0) % 7, gy = (y - ys) % 8; p.set(x, y, gx === 0 || gy === 0 ? WD[2] : (o.paper || [236, 228, 206])); } }
    else if (o.lower === 'koshi') { for (let y = ys; y < y1; y++) for (let x = x0; x < x1; x++) p.set(x, y, (x % 4 === 0) ? WD[3] : WD[1]); }
    else { p.rr(x0, ys, x1 - x0, y1 - ys, 0, WD); for (let x = x0 + 3; x < x1; x += 6) p.line(x, ys + 1, x, y1 - 1, WD[1]); }
    p.rr(x0, ys - 2, x1 - x0, 3, 0, WD[1], { flat: 1 }); p.rr(x0, y0, x1 - x0, 3, 0, WD[1], { flat: 1 });
    const n = o.bays || 2; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0 - (o.pw || 6)) * i / n; p.rr(x, y0, o.pw || 6, y1 - y0, 1, PL); }
    if (o.win) { const wx = (x0 + x1) / 2, wy = y0 + (ys - y0) * .5; p.rr(wx - o.win, wy - 6, o.win * 2, 12, 1, WD[1]); for (let x = wx - o.win + 2; x < wx + o.win - 1; x += 3) p.line(x, wy - 5, x, wy + 5, WD[3]); } };
  // plataforma de piedra con hiladas
  const zócalo = (p, x0, y0, x1, y1, ST) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const row = Math.floor((y - y0) / 11), off = row % 2 ? 0 : 14; const bx = (x + off) % 28; p.set(x, y, ST[bx < 1 || (y - y0) % 11 === 0 ? 1 : hash(Math.floor((x + off) / 28), row) > .5 ? 3 : 2]); } p.line(x0, y0, x1 - 1, y0, ST[4]); };

  // ================================================================== kit de Gion (rpg-mapa-ciudad.js)
  const kitCaras = (KT) => { if (KT._caras) return; KT._caras = 1; const A = KT.ART; const { TILE, TILEG, RED, WOOD, DK, GOLD, WALL, STONE, PAPER, BRZ, bigRoof, brackets } = KT;
    // ----- sala principal (hondō) 420×290, planta 352×110
    wrap(A, 'hondo', (s) => { const w = 420, h = 290, cx = 210; faces(s, 170, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { zócalo(p, 14, h - 46, w - 14, h - 2, STONE); for (let s2 = 0; s2 < 3; s2++) p.rr(cx - 26 - s2 * 3, h - 22 + s2 * 7, 52 + s2 * 6, 7, 0, STONE);
        p.rr(26, h - 64, w - 52, 18, 0, WOOD); for (let x = 30; x < w - 30; x += 6) p.line(x, h - 63, x, h - 48, WOOD[2]); p.rr(26, h - 70, w - 52, 4, 1, RED); for (let x = 30; x < w - 30; x += 16) p.rr(x, h - 70, 3, 8, 0, RED[2], { flat: 1 });
        p.rr(34, 112, w - 68, h - 178, 0, WOOD[1], { flat: 1 }); const bays = 7, bw = (w - 68) / bays;
        for (let i = 0; i < bays; i++) { const x0 = Math.round(34 + i * bw); if (i === 3) { p.rr(x0 + 6, 132, bw - 12, h - 204, 0, WOOD, {}); p.line(x0 + bw / 2, 132, x0 + bw / 2, h - 72, WOOD[0]); for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 2; c2++) p.ell(x0 + 14 + c2 * (bw - 28), 142 + r2 * 22, 2, 2, GOLD, { flat: 1 }); continue; }
          p.rr(x0 + 5, 118, bw - 10, 40, 0, WALL); if (i === 1 || i === 5) { p.rr(x0 + 14, 126, bw - 28, 24, 1, WOOD[1]); for (let x = x0 + 16; x < x0 + bw - 14; x += 4) p.line(x, 127, x, 149, WOOD[3]); }
          for (let y = 162; y < h - 74; y++) for (let x = x0 + 5; x < x0 + bw - 5; x++) p.set(x, y, (x - x0) % 6 === 0 ? WOOD[1] : (y - 162) % 18 === 0 ? WOOD[2] : WOOD[3]); }
        p.rr(34, 158, w - 68, 4, 0, WOOD[1], { flat: 1 });
        for (let i = 0; i <= bays; i++) { const x = 34 + i * bw - 5; p.rr(x, 104, 10, h - 168, 1, RED); p.rr(x - 1, h - 70, 12, 4, 0, DK[2], { flat: 1 }); p.rr(x - 1, 104, 12, 3, 0, GOLD[3], { flat: 1 }); }
        p.rr(34, 100, w - 68, 8, 0, RED[2], { flat: 1 }); brackets(p, 30, w - 30, 92);
        bigRoof(p, cx, 22, w + 4, 72, TILE, { ridge: TILE[1], sori: 16, top: .26 });
        p.rr(cx - 92, 12, 184, 6, 2, TILE); p.rr(cx - 100, 6, 16, 14, 3, DK); p.rr(cx + 84, 6, 16, 14, 3, DK); p.ell(cx - 92, 10, 3, 3, GOLD); p.ell(cx + 92, 10, 3, 3, GOLD);
        [40, w - 40].forEach(x => { p.line(x, 94, x, 104, DK[1]); p.rr(x - 5, 104, 10, 14, 3, ramp('#e8e0c8')); p.rr(x - 5, 104, 10, 2, 0, DK[1], { flat: 1 }); p.rr(x - 5, 116, 10, 2, 0, DK[1], { flat: 1 }); }); }, { k: .6 });
      // de lado: hastial irimoya abajo y el gran tejado que sube 352 px
      const sw = 184, scx = sw / 2, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2;
        zócalo(p, 10, g - 44, sw - 10, g, STONE); const fr = k === 1 ? -1 : 1; for (let s2 = 0; s2 < 4; s2++) p.rr(scx + fr * 52 - 14 - s2 * 2, g - 30 + s2 * 7, 28 + s2 * 4, 7, 0, STONE);
        p.rr(18, g - 62, sw - 36, 18, 0, WOOD); for (let x = 22; x < sw - 22; x += 6) p.line(x, g - 61, x, g - 46, WOOD[2]); p.rr(18, g - 68, sw - 36, 4, 1, RED); for (let x = 22; x < sw - 22; x += 16) p.rr(x, g - 68, 3, 8, 0, RED[2], { flat: 1 });
        pared(p, 30, g - 176, sw - 30, g - 64, { wall: WALL, wood: WOOD, pillar: RED, lower: 'shoji', paper: PAPER[3] || [236, 228, 206], split: .3, bays: 3, pw: 10 });
        p.rr(26, g - 186, sw - 52, 8, 0, RED[2], { flat: 1 }); brackets(p, 24, sw - 24, g - 194);
        tira(p, { cx: scx, half: sw / 2 - 1, yE: g - 196, rise: 56, L: 28, R: TILE, kind: 'iri', gable: WALL, barge: DK, gold: GOLD, ridge: TILE });
        p.line(18, g - 194, 18, g - 182, DK[1]); p.rr(13, g - 182, 10, 14, 3, ramp('#e8e0c8')); p.line(sw - 18, g - 194, sw - 18, g - 182, DK[1]); p.rr(sw - 23, g - 182, 10, 14, 3, ramp('#e8e0c8')); }, { k: .6, ay: hh - 2 }); }); });
    // ----- pagoda: planta cuadrada, se ve igual desde los cuatro lados
    wrap(A, 'pagoda', same(96));
    // ----- campanario (shōrō): pabellón abierto cuadrado con la campana
    wrap(A, 'shoro', same(130));
    // ----- pozo, sombrilla, incensario: redondos
    ['kasa', 'incienso', 'barrel', 'chochin'].forEach(n => wrap(A, n, s => { s.radial = true; }));
    wrap(A, 'ido', same(60));
    // ----- gran torii de Gion 260×220: de lado se ven los dos pilares en fila (el lejano sube por la pantalla)
    wrap(A, 'torii', (s) => { const w = 260, h = 220; faces(s, 16, (k) => { const KR = ramp('#2a2230');
      if (k === 2) return mkSpr(w, h, (p) => { const cx = 130; [cx - 88, cx + 82].forEach(x => { p.rr(x, 44, 12, h - 48, 2, RED); p.rr(x - 2, h - 18, 16, 16, 1, KR); p.line(x + 9, 46, x + 9, h - 20, RED[4]); });
        p.rr(cx - 108, 70, 216, 11, 2, RED); p.rr(cx - 104, 30, 208, 12, 2, RED); p.poly([[cx - 128, 14], [cx - 96, 24], [cx + 96, 24], [cx + 128, 14], [cx + 124, 26], [cx + 96, 32], [cx - 96, 32], [cx - 124, 26]], KR); p.line(cx - 96, 24, cx + 96, 24, KR[3]);
        p.rr(cx - 16, 38, 32, 34, 1, KR); p.rr(cx - 12, 42, 24, 26, 0, WOOD); for (let y = 45; y < 66; y += 4) p.line(cx - 11, y, cx + 11, y, WOOD[1]); }, { k: .6 });
      return toriiLado(h, 12, RED, KR, { kas0: 14, kas1: 30, shi1: 42, nuk0: 70, nuk1: 81, gak0: 38, gak1: 72, pil0: 40 }, k); }); });
    // ----- pabellón de abluciones (chōzuya) 140×130: dos aguas, de lado el frontón
    wrap(A, 'chozuya', (s) => { const w = 140, h = 130, cx = 70; faces(s, 80, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { [cx - 54, cx + 48].forEach(x => p.rr(x, 44, 6, h - 46, 1, WOOD)); p.rr(cx - 40, h - 36, 80, 30, 3, STONE); p.rr(cx - 34, h - 34, 68, 10, 2, ramp('#3a88c8')); p.line(cx - 32, h - 33, cx + 30, h - 33, HX('#bfe8ff')); bigRoof(p, cx, 8, 140, 40, TILEG, { ridge: TILEG[1], sori: 10 }); p.rr(cx - 56, 46, 112, 4, 0, WOOD[1], { flat: 1 }); }, { k: .6 });
      const sw = 76, scx = 38, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2; [12, sw - 18].forEach(x => p.rr(x, g - 80, 6, 80, 1, WOOD)); p.rr(scx - 22, g - 34, 44, 30, 3, STONE); p.rr(scx - 18, g - 32, 36, 9, 2, ramp('#3a88c8')); p.line(scx - 16, g - 31, scx + 14, g - 31, HX('#bfe8ff'));
        p.ell(scx + (k === 1 ? 12 : -12), g - 48, 6, 5, BRZ); p.cap(scx + (k === 1 ? 12 : -12), g - 44, scx + (k === 1 ? 10 : -10), g - 36, 2.4, BRZ); p.rr(10, g - 84, sw - 20, 4, 0, WOOD[1], { flat: 1 });
        tira(p, { cx: scx, half: sw / 2 - 1, yE: g - 84, rise: 26, L: 10, R: TILEG, kind: 'kiri', gable: ramp('#8a6040'), barge: WOOD, gold: GOLD, lattice: 0 }); }, { k: .6, ay: hh - 2 }); }); });
    // ----- casa de comerciante (machiya) 220×190, planta 212×70
    wrap(A, 'machiya', (s, a) => { const w = 220, h = 190, seed = a[0] || 0, o = a[1] || {}; s.alero = 50; s.fw = 212; s.tejado = cubierta('machiya', s.fw, 70, 19, 8, 204, 12); faces(s, 70, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(8, 64, w - 16, h - 66, 0, WOOD[1], { flat: 1 }); p.rr(14, 46, w - 28, 44, 0, WALL); [44, 150].forEach(x => { p.rr(x, 58, 26, 18, 1, WOOD[1]); for (let i = x + 2; i < x + 25; i += 4) p.line(i, 59, i, 75, WOOD[3]); });
        bigRoof(p, w / 2, 10, w + 8, 40, TILE, { ridge: TILE[1], sori: 6, top: .44 });
        for (let y = 92; y < h - 4; y++) for (let x = 14; x < w - 14; x++) { const sea = y < 150; p.set(x, y, sea ? (x % 6 === 0 ? WALL[2] : WALL[3]) : ((x >> 2) % 2 ? mix(DK[1], WOOD[1], .4) : DK[1])); }
        for (let y = 150; y < h - 4; y += 6) p.line(14, y, w - 15, y, DK[0]); p.rr(14, 148, w - 28, 3, 0, WOOD[1], { flat: 1 });
        p.rr(w / 2 + 30 - (seed % 3) * 40, 152, 30, h - 156, 0, WOOD, {}); p.rr(w / 2 + 33 - (seed % 3) * 40, 156, 24, 10, 0, mix(HX('#ffd27a'), WOOD[2], .5), { flat: 1 });
        [[30, 104], [w - 60, 110]].forEach(([x, y]) => { p.rr(x, y, 28, 22, 1, WOOD[1]); for (let i = x + 2; i < x + 27; i += 4) p.line(i, y + 1, i, y + 21, WOOD[3]); });
        p.rr(14, h - 6, w - 28, 4, 0, STONE, {}); if (seed % 2) { p.rr(w - 48, h - 34, 20, 30, 5, ramp('#8a5a3a')); p.rr(w - 48, h - 28, 20, 2, 0, DK[2], { flat: 1 }); } }, { k: .6 });
      // de lado: muro medianero de estuco, alero bajo (hisashi) hacia el frente, tejado que sube
      const sw = 100, scx = 50, hh = h; const fr = k === 1 ? -1 : 1; return mkSpr(sw, hh, (p) => { const g = hh - 2;
        p.rr(12, g - 140, sw - 24, 140, 0, WALL); for (let y = g - 64; y < g - 4; y++) for (let x = 12; x < sw - 12; x++) p.set(x, y, (x % 5 === 0) ? DK[0] : mix(DK[1], WOOD[1], .35)); p.line(12, g - 64, sw - 13, g - 64, WOOD[1]); p.rr(12, g - 6, sw - 24, 4, 0, STONE, {});
        p.rr(12, g - 140, 5, 140, 0, WOOD[1], { flat: 1 }); p.rr(sw - 17, g - 140, 5, 140, 0, WOOD[1], { flat: 1 }); p.rr(scx - 9, g - 118, 18, 14, 1, WOOD[1]); for (let x = scx - 7; x < scx + 8; x += 3) p.line(x, g - 117, x, g - 105, HX('#ffcf78'), 2);
        // El entablado continúa hasta la esquina, aun mirando de perfil.
        for (const yy of [g-133,g-94,g-68,g-9]) {
          p.rr(12,yy,76,5,0,WOOD); p.line(12,yy+5,87,yy+5,DK[0]);
        }
        for (const xx of [31,66]) p.rr(xx,g-130,3,64,0,WOOD);
        p.rr(35,g-120,29,22,0,DK[0]);
        for (let xx=37;xx<62;xx+=4) {
          p.rr(xx,g-118,2,17,0,HX('#faad5b'));
          p.rr(xx,g-111,2,9,0,HX('#ffdd8d'));
        }
        p.rr(32,g-101,35,4,0,WOOD);
        p.rr(24,g-60,52,30,0,DK[0]);
        for (let xx=26;xx<74;xx+=5) p.rr(xx,g-58,3,26,0,WOOD[2]);
        p.rr(21,g-33,58,4,0,WOOD);
        // alero bajo del frente (hisashi) visto de canto
        const hx = fr < 0 ? 0 : sw - 22; p.poly(fr < 0 ? [[hx, g - 88], [hx + 22, g - 100], [hx + 22, g - 94], [hx + 2, g - 82]] : [[hx, g - 100], [hx + 22, g - 88], [hx + 20, g - 82], [hx, g - 94]], TILE);
        if (o.noren) { const NR = ramp(o.noren); const nx = fr < 0 ? 2 : sw - 8; p.rr(nx, g - 82, 6, 28, 0, NR); }
        tira(p, { cx: scx, half: sw / 2 - 1, yE: g - 140, rise: 30, L: 8, R: TILE, kind: 'kiri', gable: WALL, barge: DK, ridge: TILE, gw: sw / 2 - 12 }); }, { k: .6, ay: hh - 2 }); }); });
    // telón de la tienda: solo existe al frente
    wrap(A, 'norenSpr', (s) => faces(s, 4, () => empty()));
    // ----- puerta de dos pisos (rōmon) 300×250, planta 40 de fondo
    wrap(A, 'romon', (s) => { const w = 300, h = 250, cx = 150; faces(s, 96, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(18, h - 14, w - 36, 12, 0, STONE); for (let i = 0; i < 4; i++) { const x = 30 + i * 76; p.rr(x, 120, 12, h - 134, 1, RED); }
        [42, 194].forEach(x0 => { p.rr(x0, 124, 64, h - 140, 0, WALL); p.rr(x0, 124, 64, 4, 0, WOOD[1], { flat: 1 }); p.rr(x0, h - 50, 64, 34, 0, WOOD); for (let x = x0 + 3; x < x0 + 64; x += 6) p.line(x, h - 49, x, h - 17, WOOD[1]); });
        p.rr(18, 112, w - 36, 10, 0, RED[2], { flat: 1 }); brackets(p, 20, w - 20, 104); bigRoof(p, cx, 72, w - 10, 34, TILE, { sori: 9, top: .4 });
        p.rr(46, 40, w - 92, 34, 0, RED); for (let x = 54; x < w - 54; x += 14) p.rr(x, 44, 3, 28, 0, RED[2], { flat: 1 }); for (let x = 70; x < w - 70; x += 40) { p.rr(x, 48, 22, 16, 1, WOOD[1]); for (let i = x + 2; i < x + 21; i += 4) p.line(i, 49, i, 63, RED[3]); } brackets(p, 46, w - 46, 32);
        bigRoof(p, cx, 0, w + 10, 34, TILE, { ridge: TILE[1], sori: 12, top: .3 }); }, { k: .6 });
      return gateSide({ h, sw: 110, base: STONE, red: RED, wall: WALL, wood: WOOD, tile: TILE, gold: GOLD, dk: DK, brackets, y2: 40, y1: 120, k }); }); });
    // ----- muro norte y cercas: de lado se ven como una tira que sube
    wrap(A, 'wallN', (s, a) => { const w = a[0] || s.w; faces(s, 14, (k) => {
      if (k === 2) return flipS(s);
      return mkSpr(20, 70, (p) => { p.rr(3, 18, 14, 38, 0, WALL); for (let q = 0; q < 5; q++) p.line(3, 26 + q * 6, 16, 26 + q * 6, WALL[4]); p.rr(2, 54, 16, 14, 0, STONE); p.poly([[0, 20], [20, 20], [14, 6], [6, 6]], TILE); p.rr(7, 3, 6, 5, 1, TILE[1]); }, { k: .6 }); }, w); });
    wrap(A, 'fence', (s, a) => { const w = a[0] || s.w; faces(s, 6, (k) => { if (k === 2) return flipS(s); const B = ramp('#b8a060'), BR = ramp('#6a5a3a'); return mkSpr(10, 34, (p) => { p.rr(3, 6, 4, 26, 1, B); p.rr(1, 12, 8, 3, 1, BR); p.rr(1, 24, 8, 3, 1, BR); }, { k: .6 }); }, w); });
    // ----- puente rojo arqueado: de lado se mira a lo largo, el tablero sube con su joroba entre los dos barandales
    wrap(A, 'bridge', (s, a) => { const front = a[0]; faces(s, front ? 38 : 2, (k) => { if (k === 2) return flipS(s); if (!front) return empty(); const w = 48, h = 110, PL = ramp('#a86e44'); return mkSpr(w, h, (p) => { const g = h - 4;
      for (let y = 8; y < g; y++) { const t = (g - y) / (g - 8); const sw2 = Math.round(16 + 4 * Math.sin(t * Math.PI)); for (let x = 24 - sw2; x < 24 + sw2; x++) p.set(x, y, PL[(y % 5 === 0) ? 1 : (x < 24 ? 3 : 2)]); }
      for (let y = 8; y < g - 2; y++) { const t = (g - y) / (g - 8); const off = Math.round(19 + 4 * Math.sin(t * Math.PI)); [24 - off, 24 + off - 1].forEach(x => { p.set(x, y, RED[3]); p.set(x + 1, y, RED[1]); }); if (y % 22 === 8) [24 - off, 24 + off - 1].forEach(x => { p.rr(x - 1, y - 8, 4, 10, 1, RED); p.ell(x + 1, y - 9, 2.4, 2.4, GOLD); }); }
      [6, 40].forEach(x => { p.rr(x - 1, g - 14, 4, 14, 1, RED); p.ell(x + 1, g - 15, 2.4, 2.4, GOLD); }); }, { k: .6 }); }); });
    // ----- banca roja: de lado se ve corta y larga hacia arriba
    wrap(A, 'bench', (s) => faces(s, 10, (k) => { if (k === 2) return flipS(s); return mkSpr(24, 30, (p) => { p.rr(2, 8, 20, 9, 2, ramp('#d8302e')); p.line(3, 10, 20, 10, ramp('#d8302e')[4]); p.rr(4, 17, 4, 11, 0, WOOD, {}); p.rr(16, 17, 4, 11, 0, WOOD, {}); p.rr(4, 22, 16, 2, 0, WOOD[1], { flat: 1 }); }, { k: .6 }); }));
  };

  // ------------------------------------------------------------------ piezas comunes
  // torii visto de lado (alzado): los dos pilares quedan en fila; se ven de canto el travesaño alto (kasagi),
  // el nuki con su cuña y la tablilla. y: { kas0, kas1, shi1, nuk0, nuk1, gak0, gak1, pil0 } en filas del frente.
  const toriiLado = (h, pw, R, KR, y, k) => { const sw = Math.max(14, Math.round(pw * 3.4)), cx = sw / 2; return mkSpr(sw, h, (p) => { const fr = k === 1 ? -1 : 1;
      p.rr(cx - pw / 2, y.pil0, pw, h - 2 - y.pil0, Math.min(2, pw / 4), R); p.line(cx - pw / 2 + 1, y.pil0 + 2, cx - pw / 2 + 1, h - 4 - pw, R[4]);
      p.rr(cx - pw / 2 - Math.max(1, pw * .18), h - 2 - pw * 1.3, pw + Math.max(2, pw * .36), pw * 1.3, 1, KR);
      p.rr(cx - pw * 1.05, y.nuk0, pw * 2.1, Math.max(2, y.nuk1 - y.nuk0), 1, R); p.rr(cx + fr * pw * .55 - 1, y.nuk0 - 1, Math.max(2, pw * .3), y.nuk1 - y.nuk0 + 2, 0, KR, {});
      if (y.gak1 > y.gak0) p.rr(cx - Math.max(1, pw * .22), y.gak0, Math.max(2, pw * .44), y.gak1 - y.gak0, 0, KR, {});
      p.rr(cx - pw * .95, y.kas1 - 1, pw * 1.9, Math.max(2, y.shi1 - y.kas1 + 1), 1, R);
      p.poly([[cx - pw * 1.55, y.kas0], [cx + pw * 1.55, y.kas0], [cx + pw * 1.15, y.kas1], [cx - pw * 1.15, y.kas1]], KR); p.line(cx - pw * 1.4, y.kas0 + 1, cx + pw * 1.4, y.kas0 + 1, KR[3]); }, { k: .6 }); };
  // puerta de dos pisos vista de lado (rōmon, Kaminarimon, Hōzōmon): pilares de canto, dos tejados irimoya
  const gateSide = (o) => { const { h, sw, red, wall, wood, tile, gold, dk, brackets } = o; const cx = sw / 2, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2;
      p.rr(4, g - 12, sw - 8, 12, 0, o.base); [10, sw - 22].forEach(x => p.rr(x, g - (h - o.y1) + 6, 12, h - o.y1 - 14, 1, red)); p.rr(22, g - (h - o.y1) + 18, sw - 44, h - o.y1 - 34, 0, wall); p.rr(22, g - 44, sw - 44, 30, 0, wood); for (let x = 25; x < sw - 22; x += 6) p.line(x, g - 43, x, g - 15, wood[1]);
      p.rr(6, g - (h - o.y1) + 2, sw - 12, 8, 0, red[2], { flat: 1 }); if (brackets) brackets(p, 6, sw - 6, g - (h - o.y1) - 6);
      // tejado bajo: alero que corre a lo largo
      tira(p, { cx, half: sw / 2 - 1, yE: g - (h - o.y1) - 4, rise: 24, L: 12, R: tile, kind: 'yose', noShadow: 1 });
      // segundo piso
      const y2 = g - (h - o.y2) + 10; p.rr(14, y2, sw - 28, 34, 0, red); p.rr(22, y2 + 6, sw - 44, 22, 1, wood[1]); for (let x = 24; x < sw - 22; x += 4) p.line(x, y2 + 7, x, y2 + 27, red[3]); if (brackets) brackets(p, 12, sw - 12, y2 - 6);
      tira(p, { cx, half: sw / 2 - 1, yE: y2 - 6, rise: 30, L: 8, R: tile, kind: 'iri', gable: wall, barge: dk, gold, ridge: tile, snow: o.snow }); }, { k: .6, ay: hh - 2 }); };

  // ================================================================== kit2 de los pueblos (rpg-mapa-pueblos.js)
  const kit2Caras = (KS, KT) => { if (KS._caras) return; KS._caras = 1; const { TILE, RED, WOOD, DK, GOLD, WALL, STONE, brackets, bigRoof } = KT; const thatchRoof = KS.thatchRoof, THATCH = KS.THATCH || ramp('#c8a060');
    const PLAST = ramp('#e8dcc0'), EARTH = ramp('#b89a74');
    const ventana = (p,x,y,w,h) => {
      p.rr(x-3,y-4,w+6,h+8,1,WOOD[0]);
      p.rr(x-5,y-6,w+10,4,0,WOOD);
      p.rr(x-4,y+h+1,w+8,4,0,WOOD);
      for (let u=0;u<w-2;u+=5) {
        p.rr(x+u,y,4,h-1,0,GOLD[2]);
        p.rr(x+u,y+5,4,7,0,[255,217,118]);
      }
      p.line(x,y+7,x+w-1,y+7,WOOD[1]);
      p.line(x-2,y+h,x+w+2,y+h,WOOD[3]);
    };
    // ----- casa de paja (minka) 200×170, planta 192×74
    wrap(KS, 'minka', (s, a) => { const w = 200, h = 170, cx = 100, seed = a[0] || 0, o = a[1] || {}; s.alero = 94; s.fw = 188; s.tejado = cubierta('minka', s.fw, 76, 48, 14, 172, 10); faces(s, 76, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(16, 88, w - 32, h - 92, 0, PLAST); for (let x = 16; x < w - 16; x += 36) p.rr(x, 88, 6, h - 92, 0, WOOD); p.rr(16, 88, w - 32, 6, 0, WOOD[1], { flat: 1 }); p.rr(16, h - 34, w - 32, 30, 0, WOOD); for (let x = 18; x < w - 16; x += 5) p.line(x, h - 33, x, h - 5, WOOD[1]);
        ventana(p,40,107,30,19); ventana(p,126,107,30,19);
        p.rr(16,133,168,6,0,WOOD);
        if (seed % 2) { p.rr(w - 58, h - 30, 20, 26, 4, ramp('#8a5a3a')); p.rr(w - 58, h - 24, 20, 2, 0, DK[2], { flat: 1 }); } else for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) p.ell(34 + i * 9 + j * 4.5, h - 8 - j * 8, 4.5, 4, ramp('#a8784a'));
        thatchRoof(p, cx, 8, w + 6, 86); }, { k: .6 });
      const sw = 112, scx = 56, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2; const fr = k === 1 ? -1 : 1;
        p.rr(10, g - 82, sw - 20, 78, 0, PLAST); [10, scx - 3, sw - 16].forEach(x => p.rr(x, g - 82, 6, 78, 0, WOOD)); p.rr(10, g - 82, sw - 20, 5, 0, WOOD[1], { flat: 1 }); p.rr(10, g - 20, sw - 20, 14, 0, WOOD[1], { flat: 1 });
        p.rr(fr < 0 ? 4 : sw - 14, g - 14, 10, 10, 0, WOOD); p.rr(scx + fr * 22 - 10, g - 64, 20, 16, 1, WOOD[1]); for (let x = scx + fr * 22 - 8; x < scx + fr * 22 + 9; x += 4) p.line(x, g - 63, x, g - 49, ramp('#c8b080')[3]);
        ventana(p,scx+fr*22-10,g-61,20,20);
        for (let x=13;x<94;x+=6) p.rr(x,g-24,5,20,0,WOOD);
        p.rr(10,g-28,92,6,0,WOOD);
        p.rr(10,g-72,92,5,0,WOOD);
        if (o.kaki) for (let q = 0; q < 3; q++) { const x = scx - fr * 20 + q * 6; p.line(x, g - 80, x, g - 62, HX('#c8b080')); for (let j = 0; j < 3; j++) p.ell(x, g - 76 + j * 5, 2.5, 2.5, ramp('#f08a2a')); }
        tira(p, { cx: scx, half: sw / 2, yE: g - 80, rise: 66, L: 12, R: THATCH, kind: 'paja', ridge: WOOD, vent: ramp('#6a4a36') }); }, { k: .6, ay: hh - 2 }); }); });
    // ----- forja 230×180, planta ~60
    wrap(KS, 'forja', (s) => { const w = 230, h = 180, cx = 115; s.alero = 78; s.fw = 216; s.tejado = cubierta('forja', s.fw, 80, 34, 14, 202, 10); s.chimenea = { dx: 52 }; faces(s, 80, (k) => { const TR = ramp('#a88a5a');
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(14, 74, w - 28, h - 78, 0, EARTH); for (let y = 80; y < h - 4; y += 7) for (let x = 14; x < w - 14; x++) if (hash(x >> 3, y) > .6) p.set(x, y, EARTH[1]); p.rr(14, 74, w - 28, 6, 0, WOOD[1], { flat: 1 }); [14, 76, 150, w - 22].forEach(x => p.rr(x, 74, 8, h - 78, 0, WOOD));
        for (let j = 0; j < 4; j++) for (let i = 0; i < 8 - j; i++) p.ell(34 + i * 9 + j * 4.5, h - 8 - j * 8, 4.5, 4, ramp('#a8784a')); p.rr(150, 100, 30, 22, 1, WOOD[1]); for (let x = 152; x < 179; x += 4) p.line(x, 101, x, 121, DK[2]);
        thatchRoof(p, cx, 6, w + 4, 72, TR); p.rr(40, 4, 24, 46, 2, STONE); p.rr(38, 2, 28, 6, 1, STONE); p.rr(44, 2, 16, 3, 0, DK[0], { flat: 1 }); }, { k: .6 });
      const sw = 100, scx = 50, hh = h; const fr = k === 1 ? -1 : 1; return mkSpr(sw, hh, (p) => { const g = hh - 2;
        p.rr(10, g - 104, sw - 20, 100, 0, EARTH); for (let y = g - 98; y < g - 4; y += 7) for (let x = 10; x < sw - 10; x++) if (hash(x >> 3, y) > .6) p.set(x, y, EARTH[1]); [10, sw - 18].forEach(x => p.rr(x, g - 104, 8, 100, 0, WOOD)); p.rr(10, g - 104, sw - 20, 6, 0, WOOD[1], { flat: 1 });
        p.rr(scx - 12, g - 70, 24, 16, 1, DK[1]); p.ell(scx, g - 62, 6, 4, ramp('#ff7a2a')); p.rr(fr < 0 ? 4 : sw - 12, g - 40, 8, 36, 1, WOOD);
        tira(p, { cx: scx, half: sw / 2, yE: g - 102, rise: 58, L: 12, R: TR, kind: 'paja', ridge: WOOD, vent: ramp('#5a4a3a') });
        // chimenea de piedra (está en el lado este del edificio)
        const chx = scx + (k === 1 ? -10 : 10); p.rr(chx - 12, 6, 24, 40, 2, STONE); p.rr(chx - 14, 4, 28, 6, 1, STONE); p.rr(chx - 8, 4, 16, 3, 0, DK[0], { flat: 1 }); }, { k: .6, ay: hh - 2 }); }); });
    // ----- molino de agua 140×150 y su rueda (de canto se ve como una tabla)
    wrap(KS, 'molino', (s) => { s.alero = 68; s.fw = 110; s.tejado = cubierta('molino', s.fw, 60, 32, 30, 100, 8); faces(s, 60, (k) => { const w = 140, h = 150;
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(30, 60, 100, 86, 0, PLAST); for (let x = 30; x < 130; x += 25) p.rr(x, 60, 5, 86, 0, WOOD); p.rr(36, 90, 22, 18, 1, WOOD[1]); for (let x = 38; x < 57; x += 4) p.line(x, 91, x, 107, ramp('#c8b080')[3]); thatchRoof(p, 80, 6, 120, 62); }, { k: .6 });
      const sw = 90, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2; p.rr(8, g - 86, sw - 16, 84, 0, PLAST); [8, 42, sw - 14].forEach(x => p.rr(x, g - 86, 6, 84, 0, WOOD)); p.rr(34, g - 40, 22, 38, 0, WOOD); p.line(45, g - 40, 45, g - 3, WOOD[0]); p.rr(36, g - 70, 18, 12, 1, WOOD[1]); for (let x = 38; x < 53; x += 3) p.line(x, g - 69, x, g - 59, ramp('#c8b080')[3]); tira(p, { cx: sw / 2, half: sw / 2, yE: g - 84, rise: 52, L: 6, R: THATCH, kind: 'paja', ridge: WOOD, vent: ramp('#6a4a36') }); }, { k: .6, ay: hh - 2 }); }); });
    wrap(KS, 'rueda', (s, a) => { const ph = a[0] || 0; faces(s, 8, (k) => { if (k === 2) return flipS(s); const W2 = ramp('#7a5434'); return mkSpr(20, 76, (p) => { p.rr(5, 4, 10, 68, 3, W2); p.line(7, 6, 7, 70, W2[3]); for (let q = 0; q < 6; q++) { const y = 38 + Math.sin(ph * 4 + q * 1.05) * 33; p.rr(2, y - 3, 16, 5, 1, W2); } p.rr(1, 34, 18, 8, 2, ramp('#4a3a30')); }, { k: .6, ay: 74 }); }); });
    // ----- puesto de festival (yatai) 110×110, planta 38
    // Lona cosida a dos aguas. Se calcula una sola vez por color de mercado.
    const lonas = new Map();
    const lona = (col) => {
      if (lonas.has(col)) return lonas.get(col);
      const rojo=HX(col), arroz=HX('#fff0bd'), miel=HX('#f4ac4f'), laca=HX('#331a35');
      const cv=mkSpr(100,48,p=>{
        for(let x=0;x<100;x++){
          const tono=Math.floor(x/10)%2 ? rojo : arroz, u=x%10;
          for(let y=0;y<48;y++){
            const pliegue=[.38,.22,.1,.03,0,.01,.05,.11,.19,.25][u];
            const v=Math.abs(24-y)/24;
            p.set(x,y,mix(tono,laca,pliegue+v*.09+(y<24 ? .09 : 0)));
          }
          for(const y of [2,45]){
            p.set(x,y,laca);
            p.set(x,y+1,u%4 ? miel : arroz);
          }
        }
        // Un mon bordado en cada faldón queda centrado sobre el mostrador.
        for(const y of [12,35]){
          p.ell(50,y,10,9,laca);
          p.ell(50,y,9,8,miel);
          p.ell(50,y,8,7,rojo);
          for(let i=0;i<5;i++){
            const a=i*Math.PI*2/5;
            p.ell(50+4*Math.sin(a),y+4*Math.cos(a),2,2,arroz);
          }
          p.ell(50,y,1.5,1.5,miel);
        }
        p.rr(0,22,100,4,0,laca); p.rr(0,23,100,1,0,miel);
      },{outline:false}).cv;
      lonas.set(col,cv);
      return cv;
    };
    wrap(KS, 'yatai', (s, a) => { const col = a[1]; s.toldo = lona(col || '#d8402e'); s.fw = 92; faces(s, 40, (k) => { const R = ramp(col || '#d8402e'); const w = 110, h = 110;
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(10, 62, 90, 40, 2, WOOD); for (let x = 12; x < 100; x += 6) p.line(x, 63, x, 100, WOOD[1]); [12, 92].forEach(x => p.rr(x, 18, 6, 84, 1, WOOD)); for (let x = 4; x < 106; x++) for (let y = 12; y < 34; y++) { const st = Math.floor((x - 4) / 10) % 2; p.set(x, y, st ? R[3] : [246, 240, 226]); } p.line(4, 12, 105, 12, R[1]); for (let k2 = 0; k2 < 3; k2++) p.rr(24 + k2 * 22, 70, 14, 26, 3, ramp('#8a5a3a'));
        // Listones y cortina de servicio. Ninguna cara deja ver el fondo
        // a través del mueble cuando se mira desde la calle trasera.
        const plano={flat:1}, cinta=[252,204,114];
        p.rr(18,34,74,28,0,WOOD[1],plano);
        for(let x=19;x<91;x+=6) p.rr(x,35,5,25,0,WOOD);
        for(let i=0;i<5;i++){
          const x=21+i*14;
          p.rr(x,35,13,18,1,R); p.line(x+1,50,x+11,50,cinta);
          if(i%2===0){
            p.ell(x+6,42,4,4,cinta,plano);
            p.ell(x+6,42,2,2,R[1],plano);
          }
        }
        p.rr(15,60,80,3,1,WOOD); p.line(17,60,91,60,cinta);
        [8, 102].forEach(x => { p.ell(x, 48, 4, 6, ramp('#ff8a3a')); }); }, { k: .6 });
      const sw = 56, hh = h; const fr = k === 1 ? -1 : 1; return mkSpr(sw, hh, (p) => { const g = hh - 2; p.rr(8, g - 40, sw - 16, 38, 2, WOOD); for (let x = 10; x < sw - 8; x += 6) p.line(x, g - 39, x, g - 4, WOOD[1]); [6, sw - 12].forEach(x => p.rr(x, g - 92, 6, 90, 1, WOOD));
        const crema=[251,218,148], tinta=[58,27,53], plano={flat:1};
        p.rr(4,36,sw-8,4,0,WOOD[1],plano);
        // Costado del mismo toldo. La cortina queda del lado del mostrador.
        for (let i=0;i<6;i++) {
          const x=1+i*9, base=i%2 ? R[3] : crema;
          for (let u=0;u<9;u++) {
            const c=mix(base,tinta,[.35,.2,.06,0,0,.05,.12,.19,.26][u]);
            p.line(x+u,12,x+u,33,c);
            p.set(x+u,13,mix(base,crema,.45));
            p.set(x+u,29,tinta);
          }
          p.ell(x+4,33,4,4,R[1],plano); p.ell(x+4,32,4,3,base,plano);
          p.line(x+2,34,x+6,34,crema);
        }
        const cx=fr<0 ? 20 : 36;
        p.rr(cx-8,40,17,17,1,R[1],plano);
        for (let j=-2;j<=2;j++) p.line(cx,52,cx+j*2,43+Math.abs(j),crema);
        p.line(cx-7,55,cx+7,55,crema);
        p.rr(5,65,46,4,1,WOOD); p.line(6,65,49,65,crema);
        for (const d of [-1,1]) p.line(28+d*16,98,28-d*16,71,WOOD[3],3);
        p.rr(7,98,42,5,1,WOOD); p.line(7,98,48,98,crema);
        p.ell(fr < 0 ? 6 : sw - 6, g - 62, 4, 6, ramp('#ff8a3a')); }, { k: .6, ay: hh - 2 }); }); });
    // ----- Kaminarimon 320×270 y Hōzōmon 300×300: puertas de dos pisos
    wrap(KS, 'kaminarimon', (s) => { const w = 320, h = 270, cx = 160; faces(s, 104, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(14, h - 14, w - 28, 12, 0, STONE); [26, 92, 216, 282].forEach(x => p.rr(x, 92, 12, h - 106, 1, RED));
        [[30, 'Tenryū'], [226, 'Kinryū']].forEach(([x0], i) => { p.rr(x0 + 8, 108, 58, h - 126, 0, DK[1], { flat: 1 }); for (let y = 110; y < h - 18; y += 5) p.line(x0 + 8, y, x0 + 65, y, mix(DK[1], WOOD[2], .4)); const X = x0 + 37, C = ramp(i ? '#d8b84a' : '#5a8ac8');
          // dioses dragón del dorso: figura serena con túnica y halo
          p.ell(X, 132, 16, 16, ramp('#e8b84a'), { b: .2 }); p.ell(X, 140, 10, 10, C); p.rr(X - 14, 150, 28, 52, 8, C); p.rr(X - 16, 170, 32, 6, 2, ramp('#2a2230')); p.ell(X - 3, 138, 2, 2, [40, 30, 40], { flat: 1 }); p.ell(X + 3, 138, 2, 2, [40, 30, 40], { flat: 1 }); });
        p.rr(16, 84, w - 32, 10, 0, RED[2], { flat: 1 }); brackets(p, 18, w - 18, 76); bigRoof(p, cx, 10, w + 8, 66, TILE, { ridge: TILE[1], sori: 16, top: .28 });
        const LR = ramp('#d8302a'); p.rr(cx - 8, 80, 16, 8, 0, DK); p.ell(cx, 150, 42, 62, LR); for (let y = 96; y < 206; y += 7) { const ww = 42 * Math.sqrt(Math.max(0, 1 - ((y - 150) / 62) ** 2)); p.line(cx - ww + 1, y, cx + ww - 1, y, LR[1]); }
        p.rr(cx - 36, 84, 72, 14, 2, ramp('#2a2230')); p.rr(cx - 36, 202, 72, 14, 2, ramp('#2a2230')); for (let x = cx - 32; x < cx + 32; x += 6) { p.set(x, 90, GOLD[4]); p.set(x, 208, GOLD[4]); }
        // dorso del farol: 風雷神門 en vertical, más pequeño
        // dorso del farol: blasón (mon) negro y dorado en lugar de letras
        const K1 = [24, 16, 22]; p.ell(cx, 150, 22, 22, K1, { flat: 1 }); p.ell(cx, 150, 19, 19, LR[3], { flat: 1 }); for (let q = 0; q < 3; q++) { const a0 = q * 2.094 + .4; for (let t = 0; t < 14; t++) { const a = a0 + t * .11, rr = 4 + t * .9; p.ell(cx + Math.cos(a) * rr, 150 + Math.sin(a) * rr, 2.6 - t * .1, 2.6 - t * .1, K1, { flat: 1 }); } } p.ell(cx, 150, 3, 3, GOLD[3], { flat: 1 }); }, { k: .6 });
      return gateSideK({ k, h, sw: 120 }); }); });
    const gateSideK = ({ k, h, sw }) => { const cx = sw / 2, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2;
        p.rr(4, g - 12, sw - 8, 12, 0, STONE); [8, sw - 20].forEach(x => p.rr(x, g - 178, 12, 166, 1, RED)); p.rr(20, g - 164, sw - 40, 150, 0, DK[1], { flat: 1 }); for (let y = g - 162; y < g - 16; y += 5) p.line(20, y, sw - 21, y, mix(DK[1], WOOD[2], .4));
        // el gran farol visto de lado (redondo igual)
        const LR = ramp('#d8302a'); p.ell(cx, g - 120, 34, 58, LR); for (let y = g - 172; y < g - 66; y += 7) { const ww = 34 * Math.sqrt(Math.max(0, 1 - ((y - g + 120) / 58) ** 2)); p.line(cx - ww + 1, y, cx + ww - 1, y, LR[1]); } p.rr(cx - 30, g - 182, 60, 12, 2, ramp('#2a2230')); p.rr(cx - 30, g - 72, 60, 12, 2, ramp('#2a2230'));
        p.rr(6, g - 186, sw - 12, 10, 0, RED[2], { flat: 1 }); brackets(p, 8, sw - 8, g - 194);
        tira(p, { cx, half: sw / 2 - 1, yE: g - 196, rise: 50, L: 10, R: TILE, kind: 'iri', gable: WALL, barge: DK, gold: GOLD, ridge: TILE }); }, { k: .6, ay: hh - 2 }); };
    wrap(KS, 'hozomon', (s) => { const w = 300, h = 300, cx = 150; faces(s, 100, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { p.rr(14, h - 14, w - 28, 12, 0, STONE); [26, 96, 196, 266].forEach(x => p.rr(x, 150, 12, h - 164, 1, RED)); p.rr(110, 168, 80, h - 182, 0, DK[1], { flat: 1 }); [38, 208].forEach(x0 => { p.rr(x0, 160, 58, h - 176, 0, WALL); p.rr(x0, h - 56, 58, 40, 0, WOOD); for (let x = x0 + 3; x < x0 + 58; x += 6) p.line(x, h - 55, x, h - 17, WOOD[1]); });
        p.rr(16, 140, w - 32, 12, 0, RED[2], { flat: 1 }); brackets(p, 18, w - 18, 132); bigRoof(p, cx, 98, w, 38, TILE, { sori: 10, top: .4 });
        p.rr(40, 54, w - 80, 46, 0, RED); for (let x = 48; x < w - 48; x += 14) p.rr(x, 58, 3, 40, 0, RED[2], { flat: 1 }); for (let x = 64; x < w - 64; x += 44) { p.rr(x, 64, 24, 24, 1, WOOD[1]); for (let i = x + 2; i < x + 23; i += 4) p.line(i, 65, i, 87, RED[3]); }
        bigRoof(p, cx, 0, w + 10, 50, TILE, { ridge: TILE[1], sori: 14, top: .3 }); const KR = ramp('#2a2230'); p.ell(cx, 196, 26, 34, KR); for (let y = 168; y < 228; y += 6) { const ww = 26 * Math.sqrt(Math.max(0, 1 - ((y - 196) / 34) ** 2)); p.line(cx - ww + 1, y, cx + ww - 1, y, KR[1]); } p.rr(cx - 20, 158, 40, 8, 1, GOLD); p.rr(cx - 20, 226, 40, 8, 1, GOLD); }, { k: .6 });
      // de lado: una de las sandalias gigantes (waraji) cuelga en la cara del costado
      const sw = 116, cx2 = sw / 2, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2; p.rr(4, g - 12, sw - 8, 12, 0, STONE); [8, sw - 20].forEach(x => p.rr(x, g - 148, 12, 136, 1, RED)); p.rr(20, g - 140, sw - 40, 126, 0, DK[1], { flat: 1 });
        p.rr(cx2 - 20, g - 132, 40, 104, 16, ramp('#d8c088')); for (let y = g - 124; y < g - 34; y += 6) p.line(cx2 - 16, y, cx2 + 16, y, HX('#b89a5a')); p.rr(cx2 - 3, g - 132, 6, 104, 2, ramp('#c8a060'));
        p.rr(6, g - 158, sw - 12, 12, 0, RED[2], { flat: 1 }); brackets(p, 8, sw - 8, g - 166);
        tira(p, { cx: cx2, half: sw / 2 - 1, yE: g - 166, rise: 28, L: 6, R: TILE, kind: 'yose', noShadow: 1 });
        const y2 = g - 246; p.rr(14, y2, sw - 28, 46, 0, RED); p.rr(22, y2 + 8, sw - 44, 28, 1, WOOD[1]); for (let x = 24; x < sw - 22; x += 4) p.line(x, y2 + 9, x, y2 + 35, RED[3]); brackets(p, 12, sw - 12, y2 - 6);
        tira(p, { cx: cx2, half: sw / 2 - 1, yE: y2 - 6, rise: 36, L: 8, R: TILE, kind: 'iri', gable: WALL, barge: DK, gold: GOLD, ridge: TILE }); }, { k: .6, ay: hh - 2 }); }); });
    // ----- gran sala de Sensō-ji 480×340, planta 480×180
    wrap(KS, 'sensoji', (s) => { const w = 480, h = 340, cx = 240; faces(s, 180, (k) => {
      if (k === 2) return mkSpr(w, h, (p) => { zócalo(p, 20, h - 40, w - 20, h - 2, STONE); p.rr(30, h - 60, w - 60, 20, 0, WOOD); p.rr(30, h - 66, w - 60, 4, 1, RED);
        p.rr(40, 140, w - 80, h - 202, 0, RED[1], { flat: 1 }); const bays = 9, bw = (w - 80) / bays; for (let i = 0; i < bays; i++) { const x0 = Math.round(40 + i * bw); p.rr(x0 + 4, 146, bw - 8, 44, 0, WALL); if (i % 2) { p.rr(x0 + 12, 154, bw - 24, 28, 1, RED[1]); for (let x = x0 + 14; x < x0 + bw - 12; x += 4) p.line(x, 155, x, 181, RED[3]); }
          for (let y = 194; y < h - 66; y++) for (let x = x0 + 4; x < x0 + bw - 4; x++) p.set(x, y, (x - x0) % 6 === 0 ? RED[1] : (y - 194) % 20 === 0 ? RED[1] : RED[2]); if (i === 4) { p.rr(x0 + 8, 200, bw - 16, h - 268, 0, WOOD); p.line(x0 + bw / 2, 200, x0 + bw / 2, h - 68, WOOD[0]); } }
        for (let i = 0; i <= bays; i++) { const x = 40 + i * bw - 5; p.rr(x, 130, 10, h - 192, 1, RED); p.rr(x - 1, 130, 12, 3, 0, GOLD[3], { flat: 1 }); } p.rr(40, 124, w - 80, 10, 0, RED[2], { flat: 1 }); brackets(p, 36, w - 36, 116);
        bigRoof(p, cx, 8, w + 30, 112, TILE, { ridge: TILE[1], sori: 26, top: .2 }); p.rr(cx - 110, 2, 220, 8, 2, TILE); p.rr(cx - 120, 0, 18, 16, 3, DK); p.rr(cx + 102, 0, 18, 16, 3, DK); p.ell(cx - 111, 4, 4, 4, GOLD); p.ell(cx + 111, 4, 4, 4, GOLD); }, { k: .6 });
      const sw = 260, scx = sw / 2, hh = h; return mkSpr(sw, hh, (p) => { const g = hh - 2; zócalo(p, 14, g - 40, sw - 14, g, STONE); p.rr(22, g - 58, sw - 44, 18, 0, WOOD); p.rr(22, g - 64, sw - 44, 4, 1, RED);
        pared(p, 34, g - 200, sw - 34, g - 64, { wall: WALL, wood: RED, pillar: RED, lower: 'planks', split: .34, bays: 4, pw: 10, win: 22 }); p.rr(30, g - 210, sw - 60, 10, 0, RED[2], { flat: 1 }); brackets(p, 28, sw - 28, g - 218);
        tira(p, { cx: scx, half: sw / 2 - 1, yE: g - 220, rise: 84, L: 24, R: TILE, kind: 'iri', gable: WALL, barge: DK, gold: GOLD, ridge: TILE }); }, { k: .6, ay: hh - 2 }); }); });
    // ----- incensario grande: redondo
    wrap(KS, 'jokoro', s => { s.radial = true; });
    // ----- tablillas ema y omikuji: de canto se ven finas
    wrap(KS, 'ema', (s) => faces(s, 10, (k) => { if (k === 2) return mkSpr(90, 70, (p) => { p.rr(6, 20, 78, 6, 1, WOOD); [10, 78].forEach(x => p.rr(x, 20, 4, 50, 1, WOOD)); p.poly([[2, 22], [88, 22], [76, 10], [14, 10]], ramp('#5a6a5a')); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = 12 + i * 7.5, y = 30 + j * 12; p.poly([[x, y + 2], [x + 3, y], [x + 6, y + 2], [x + 6, y + 9], [x, y + 9]], ramp('#d8b884')); } }, { k: .6 });
      return mkSpr(30, 70, (p) => { p.rr(13, 20, 4, 50, 1, WOOD); p.rr(9, 20, 12, 5, 1, WOOD); p.poly([[2, 22], [28, 22], [15, 8]], ramp('#5a6a5a')); p.line(15, 8, 15, 22, ramp('#5a6a5a')[1]); for (let j = 0; j < 3; j++) { const y = 30 + j * 12; p.poly([[8, y + 1], [11, y], [11, y + 9], [8, y + 9]], ramp('#d8b884')); p.poly([[19, y], [22, y + 1], [22, y + 9], [19, y + 9]], ramp('#d8b884')); p.line(11, y + 2, 13, y + 1, ramp('#d03030')[2]); p.line(17, y + 1, 19, y + 2, ramp('#d03030')[2]); } }, { k: .6 }); }));
    wrap(KS, 'omikujiRack', (s) => faces(s, 10, (k) => { if (k === 2) return flipS(s); return mkSpr(18, 50, (p) => { p.rr(7, 8, 4, 42, 1, WOOD); for (let j = 0; j < 3; j++) { const y = 14 + j * 10; p.rr(5, y - 1, 8, 2, 0, DK[2], { flat: 1 }); p.rr(3, y, 4, 6, 1, [250, 248, 240]); p.rr(11, y, 4, 6, 1, [244, 240, 230]); } }, { k: .6 }); }));
    // ----- barco y jinrikisha: de proa son cortos y largos hacia arriba
    wrap(KS, 'barco', (s) => faces(s, 48, (k) => { if (k === 2) return flipS(s); const W2 = ramp('#8a5a3a'); return mkSpr(56, 60, (p) => { p.poly([[6, 34], [50, 34], [42, 52], [14, 52]], W2); p.poly([[28, 30], [31, 54], [25, 54]], W2[3] ? ramp('#6a4028') : W2); p.rr(10, 14, 36, 22, 2, ramp('#f0e6cc')); p.rr(14, 18, 10, 12, 0, W2[1], { flat: 1 }); p.rr(32, 18, 10, 12, 0, W2[1], { flat: 1 }); p.poly([[4, 16], [52, 16], [46, 8], [10, 8]], ramp('#3a3a4a')); p.line(6, 38, 50, 38, W2[1]); }, { k: .6 }); }));
    wrap(KS, 'rickshaw', (s) => faces(s, 36, (k) => { if (k === 2) return flipS(s); const R = ramp('#2a2a3a'); return mkSpr(46, 60, (p) => { const fr = k === 1 ? -1 : 1; [6, 40].forEach(x => p.rr(x - 3, 18, 6, 40, 3, R)); p.rr(9, 24, 28, 18, 3, ramp('#c8302e')); p.rr(9, 40, 28, 3, 0, R[2], { flat: 1 }); p.poly([[7, 26], [39, 26], [36, 8], [10, 8]], R); p.line(10, 10, 36, 10, R[3]); p.line(23, 44, 23 + fr * 2, 56, ramp('#8a5a3a')[2], 2); p.rr(14, 54, 18, 3, 1, ramp('#8a5a3a')); }, { k: .6 }); }));
    // huerto: los surcos se ven igual desde cualquier lado. Pinos con nieve, postes, molinillos: redondos o finos
    wrap(KS, 'huerto', same((s) => Math.round(s.h * .9)));
  };

  // ================================================================== mapa del mundo (rpg-mapa.js)
  const MINI = M.MINI, ART = M.ART;
  // torii de mundo: de lado se ven los dos pilares en fila
  wrap(MINI, 'torii', (s, a) => { const sc = a[0] || 1, col = a[1] || '#d8402e'; faces(s, Math.max(4, Math.round(5 * sc)), (k) => { const R = ramp(col), K2 = ramp('#2a2230'); if (k === 2) return flipS(s); const w = Math.round(40 * sc), h = Math.round(44 * sc);
    return toriiLado(h + 4, Math.max(2, 3 * sc), R, K2, { kas0: 3 * sc, kas1: 8 * sc, shi1: 9.5 * sc, nuk0: 13 * sc, nuk1: 13 * sc + Math.max(2, 3 * sc), gak0: 9 * sc, gak1: 14 * sc, pil0: 8 * sc }, k); }); });
  // montañas: desde otro lado se ve otra ladera (otra semilla del mismo tamaño); el Fuji es igual por todos lados
  const mtn = ART.mountain; if (mtn && !mtn._caras) { const g = function (seed, w, h, snow, cols, fuji) { const s = mtn.apply(this, arguments); try { if (fuji) faces(s, Math.round(w * .7), () => s); else faces(s, Math.round(w * .7), (k) => mtn(seed * 31 + k * 7 + 3, w, h, snow, cols, false)); } catch (e) { console.warn('caras mtn', e); } return s; }; g._caras = 1; ART.mountain = g; }
  // El icono de cada pueblo se descompone en edificios con coordenadas fijas.
  // La planta se mide en píxeles del mundo. Las puertas y los choques siguen
  // en el ancla original del pueblo, incluso al mirar desde atrás.
  const tejadoMini = (tipo, w, d, alto, vuelo) => {
    const paja = tipo === 'paja', nieve = tipo === 'nieve';
    const key = [tipo,w,d,alto,vuelo].join('/');
    if (cubiertas.has(key)) return cubiertas.get(key);
    const pal = (paja ? ['#4c2634','#8b3b2f','#b34c2a','#de732b','#ef9837','#ffba58','#ffda84']
      : nieve ? ['#252035','#424765','#8c9cb9','#b7cde1','#dfedf3','#fff9ea','#ffffff']
      : tipo === 'verde' ? ['#171c32','#1f3042','#205052','#31716a','#479484','#7eb29c','#cbe1ac']
      : ['#17142b','#27233c','#313552','#424969','#566381','#788e9b','#c1c6b0']).map(HX);
    const W = w+2*vuelo, H = alto+d/2+vuelo;
    const tex = mkSpr(W,H,p => {
      for (let y=0; y<H; ++y) for (let x=0; x<W; ++x) {
        const fila = paja ? (y+Math.floor(hash(x,3)*2))%6 : y%5;
        const relieve = fila===0 ? -1.6 : fila===1 ? .9 : 0;
        const luz = paja ? hash(x>>2,y/6|0)+hash(x,0) : (x%4===0 ? -1 : x%4===1 ? 1.6 : 0);
        const k = Math.floor(4.1-2*y/H+relieve+luz);
        p.set(x,y,pal[clamp(k,0,6)]);
      }
      p.rr(0,H-2,W,2,0,pal[1]);
      for (let x=1;x<W;x+=4) p.rr(x,H-2,2,1,0,pal[5]);
    },{outline:false});
    const corte = Math.min(Math.round(W*.28), Math.ceil(d/2)+1);
    const r = { mini:true, margen:0, lateral:0, ancho:w, ...planos(tex.cv,w,d,alto,vuelo,corte,!paja) };
    cubiertas.set(key,r);
    return r;
  };

  const edificio = (tipo,w,d,h,alto,vuelo,seed=0) => {
    const techo = tejadoMini(tipo,w,d,alto,vuelo);
    const torreon = tipo==='piso', templo = !['paja','tienda','muro'].includes(tipo);
    const madera = ramp(templo ? '#cc4027' : '#794230');
    const fondo = HX('#2a1b31'), papel = HX('#ffe7b8'), oro = HX('#ffc058');
    const alero = alto+d/2+vuelo+5;
    const frente = k => {
      const l=k%2 ? d : w, cx=l/2;
      return mkSpr(l,h+alero+2,p=>{
        const y=alero;
        p.rr(0,y,l,h,0,fondo);
        p.rr(1,y+1,l-2,h-3,0,templo ? madera : ramp('#ead3ac'));
        if (tipo!=='muro') {
          const n = Math.max(1,Math.floor(l/(templo?9:14)));
          for (let i=0;i<n;i++) {
            const u=Math.round(l*i/n), fin=Math.round(l*(i+1)/n);
            p.rr(u,y,2,h-1,0,madera);
            if (h<10 || fin-u<7) continue;
            const top=y+Math.floor(h*.28), altoV=Math.floor(h*.42);
            p.rr(u+2,top,fin-u-3,altoV,0,fondo);
            for(let x=u+3;x<fin-1;x+=3) {
              p.rr(x,top+1,2,altoV-2,0,(i+k+seed)%3 ? oro : papel);
              p.set(x,top+1,papel);
            }
            p.rr(u+1,top+altoV,fin-u-1,1,0,madera[1]);
          }
          if (k===0 && !torreon) {
            const a = tipo==='puerta' ? 10 : l>36 ? 6 : 4;
            p.rr(cx-a,y+2,2*a,h-2,0,fondo);
            p.rr(cx-a-2,y+1,2,h-2,0,madera);
            p.rr(cx+a,y+1,2,h-2,0,madera);
            if (tipo==='puerta') {
              p.ell(cx,y+12,6,9,ramp('#ed3920'));
              for (let u=-5;u<=5;u+=3) p.line(cx-4,y+12+u,cx+4,y+12+u,madera[1]);
              p.rr(cx-3,y+10,2,4,0,oro);
            } else {
              const tela=ramp(seed%2 ? '#364d91' : '#cc3425');
              for(let i=0;i<3;i++) p.rr(cx-a+i*2*a/3,y+3,2*a/3-.6,5,0,tela);
              p.set(cx,y+5,papel);
            }
          }
          if (l>27 && h>13 && k===0) {
            p.ell(cx-11,y+9,2,3,ramp('#ee3823')); p.set(cx-12,y+8,oro);
          }
        } else for(let x=3;x<l;x+=10)p.rr(x,y,1,h,0,madera[3]);
        p.rr(l-2,y,2,h,0,madera[1]); p.rr(0,y+1,l,2,0,madera[1]);
        p.rr(0,y+h-3,l,2,0,madera[1]); p.rr(1,y+h-3,l-2,1,0,madera[3]);
      },{outline:false});
    };
    const s=faces(frente(0),d,frente,w);
    s.alero=alero; s.tejado=techo;
    return s;
  };

  MINI.hoshimuraPartes = () => {
    const r=sr(31), casas=[];
    const arb=['broad','momiji','broad'].map((tipo,i)=>M.ART.arbol(i,tipo,36,43));
    for(let i=0;i<11;i++) casas.push({spr:arb[i%3],dx:10+i*17+r()*6-95,dy:26+r()*10+7-116,o:{k:'tree',amp:.4}});
    for (const [i,[x,y,w]] of [[44,52,60],[134,48,64],[90,86,58],[162,92,44],[20,96,42]].entries()) {
      const casa=edificio('paja',w-10,Math.round(w*.23)*2,20,Math.round(w*.31),5,i);
      casas.push({spr:casa,dx:x-95,dy:y+20-116});
    }
    const WOOD = ramp('#6e4a36'); const rueda = mkSpr(30, 30, (p) => { p.ell(15, 15, 12, 12, WOOD); p.ell(15, 15, 7, 7, WOOD[1], { flat: 1 }); for (let a = 0; a < 6.28; a += .52) p.line(15, 15, 15 + Math.cos(a) * 12, 15 + Math.sin(a) * 12, WOOD[3]); }, { k: .6, ay: 28 });
    faces(rueda, 8, (k) => k === 2 ? flipS(rueda) : mkSpr(10, 30, (p) => { p.rr(2, 2, 6, 26, 2, WOOD); for (let y = 4; y < 27; y += 5) p.rr(0, y, 10, 2, 0, WOOD[1], { flat: 1 }); }, { k: .6, ay: 28 }));
    casas.push({spr:rueda,dx:81,dy:-38});
    return {fondo:empty(),fondoDy:0,casas};
  };

  MINI.poblado = id => {
    if (id==='hoshimura') return MINI.hoshimuraPartes();
    const casas=[];
    const poner=(spr,dx,dy)=>casas.push({spr,dx,dy});
    const ciudad=id==='gion' || id==='asakusa';
    if (ciudad) {
      const gion=id==='gion', signo=gion ? 1 : -1;
      poner(edificio('sala',gion?82:70,34,30,17,7),-12*signo,-51);
      const pagoda=edificio('piso',14,14,13,4,9);
      // Planta común para que los pisos no intercambien su orden de dibujo.
      pagoda.pisos=Array.from({length:4},(_,i)=>edificio('piso',14,14,10,4,8-i*2));
      pagoda.pisos[3].aguja=true;
      poner(pagoda,signo*55,-64);
      for(const lado of [-1,1]) {
        poner(edificio('tienda',30,16,16,7,3,1),lado*53,-27);
        if (lado!==signo) poner(edificio('tienda',24,14,14,6,3),lado*69,-51);
        if (gion) poner(edificio('muro',64,6,14,3,1),lado*55,-2);
        const flor=M.ART.arbol(lado+2,gion?'sakura':'momiji',32,39);
        poner(flor,lado*35,-36);
      }
      poner(edificio('puerta',gion?44:52,18,26,9,5),0,0);
    } else {
      const nieve=id==='zojoji', inari=id==='inari';
      poner(edificio(nieve?'nieve':inari?'sala':'verde',nieve?74:60,32,25,15,7),0,-8);
      for(const lado of [-1,1]) poner(M.ART.arbol(1+lado,nieve?'pine':'momiji',24,33),lado*39,-16);
    }
    return {fondo:empty(),fondoDy:0,casas};
  };

  wrap(MINI, 'cave', (s) => faces(s, 30, (k) => { const R = ramp('#7a7068'); if (k !== 2) return null; return mkSpr(44, 34, (p) => { p.ell(22, 22, 20, 14, R); p.ell(12, 16, 9, 8, R); p.ell(32, 14, 10, 9, R); for (let i = 0; i < 12; i++) p.set(8 + (i * 7) % 28, 10 + (i * 5) % 14, ramp('#6a9a48')[2]); }); }));
  // Las caras de Biwa terminan en el mismo zócalo, sin los márgenes
  // transparentes de los antiguos dibujos frontales. El ancla sigue al sur.
  const palBiwa=['#25182f','#4b283b','#793447','#b8412e','#ee6436','#ffad51',
    '#ffe69a','#ffeec8','#674240','#a25b3b','#cc8546','#d4a271',
    '#483e52','#776173','#9a8790','#bdaf99','#23515d','#438270'].map(HX);
  const paredBiwa = (w,h,pintar,alero=0) => mkSpr(w,h+2+alero,p=>{
    const banda=(x,y,a,b,c)=>p.rr(x,y+alero,a,b,0,palBiwa[c]);
    banda(0,0,w,h,0); pintar(banda,p);
  },{outline:false,ay:h+alero});
  const crearHokora = () => {
    const muro=k=>{
      const w=k%2 ? 18 : 24, m=w/2;
      return paredBiwa(w,26,(b,p)=>{
        // Basamento de granito, verdín, pilares bermellón y ofrenda.
        b(0,19,w,6,12); b(0,19,w,1,15); b(1,20,w-2,4,14);
        for(let x=3+k;x<w-1;x+=6)b(x,20,1,5,13);
        b(1,22,4,2,16); b(2,22,2,1,17); b(w-6,20,5,1,17);
        b(1,1,w-2,17,8);
        for(let x=3;x<w-2;x+=3){ b(x,3,2,14,9); b(x,3,1,12,10); }
        for(const x of [1,w-5]){
          b(x,0,4,19,2); b(x,3,3,14,3); b(x,4,1,12,4);
          b(x,2,4,1,6); b(x,16,4,1,5); b(x,17,4,2,1);
        }
        b(0,1,w,2,3); b(1,2,w-2,1,4);
        b(0,14,w,2,2); b(0,14,w,1,5); b(0,17,w,1,9);
        if(!k){
          b(m-6,4,12,10,0); b(m-4,5,8,7,2); b(m-3,6,6,5,5);
          b(m-2,6,4,4,6); b(m-1,6,1,3,7);
          for(const x of [5,w-7]){b(x,4,2,4,7); b(x+1,8,1,2,6);}
          b(m-4,11,8,2,1); b(m-2,11,4,1,7);
          for(let j=0;j<3;j++){b(m-5-j,19+j*2,10+2*j,2,13); b(m-5-j,19+j*2,10+2*j,1,15);}
        } else if(k%2) {
          b(m-3,6,6,6,0);
          for(let x=m-2;x<m+3;x+=2)b(x,6,1,5,5);
        }
      },24);
    };
    const s=faces(muro(0),18,muro,24);
    s.alero=24; s.tejado=tejadoMini('verde',24,18,8,4);
    return s;
  };

  const crearCofre = () => {
    const muro=k=>{
      const w=k%2 ? 16 : 24;
      return paredBiwa(w,14,b=>{
        b(1,0,w-2,12,8);
        for (const y of [1,5,9]) {
          b(1,y,w-2,3,9); b(1,y,w-2,1,10); b(w-6,y+1,4,1,8);
        }
        for(const x of [1,w-4]){
          b(x,0,3,13,1); b(x,0,2,11,5); b(x,0,1,11,6);
          b(x,9,2,2,2); b(x,12,3,2,0);
        }
        b(0,2,w,2,1); b(1,2,w-2,1,5);
        if(k===0){
          b(8,0,8,9,0); b(9,0,6,7,5); b(9,0,5,6,6); b(10,1,2,1,7);
          b(11,2,2,2,1); b(11,4,1,2,1);
        } else if(k===2)for(const x of [6,15])b(x,0,3,4,12);
        else { b(5,4,6,3,0); b(6,5,4,2,5); b(6,5,4,1,6); }
      },20);
    };
    const s=faces(muro(0),16,muro,24);
    s.alero=20;
    s.tejado={margen:0,lateral:0,ancho:24,vuelo:0};
    s.tapa=paredBiwa(24,16,b=>{
      for(let j=0;j<5;j++) {
        b(1,1+j*3,22,2,j===2?11:10); b(2,3+j*3,20,1,9);
      }
      for(const x of [1,19]) {
        b(x,0,4,16,1); b(x+1,1,2,14,5); b(x+1,3,2,7,6); b(x+1,5,2,2,7);
      }
      b(10,12,4,4,1); b(11,13,2,3,6);
    }).cv;
    return s;
  };
  MINI.hokora=crearHokora;
  MINI.cofre=crearCofre;
  { const bRaw = MINI.boulder; if (bRaw) wrap(MINI, 'boulder', (s, a) => faces(s, 40, (k) => k === 2 ? flipS(s) : bRaw((a[0] || 0) + 17 * k))); }
  ['boulder', 'muelle', 'barca', 'nube', 'hokora', 'cofre', 'santuario', 'sombra'].forEach(k => { ART[k] = MINI[k]; });
  // sombra que cierra el camino: es una nube redonda, igual por todos lados
  wrap(MINI, 'sombra', same(70)); ART.sombra = MINI.sombra;
  // letrero: de canto se ve el poste y las tablas finas
  wrap(MINI, 'sign', (s) => faces(s, 4, (k) => { if (k === 2) return flipS(s); const W2 = ramp('#8a6040'); return mkSpr(14, 30, (p) => { p.rr(5, 8, 3, 21, 1, W2); p.rr(3, 6, 7, 6, 1, W2); p.rr(4, 14, 6, 6, 1, W2); }); }));

  // Los cuerpos de cada pabellón comparten centro, incluso vistos de perfil.
  // Las medidas de recorte se refieren al arte original de cada fachada.
  const pabellones = (kit,tipos) => {
    for (const [tipo,plantas] of Object.entries(tipos)) {
      const pintar=kit[tipo];
      if (!pintar || pintar._plantas) continue;
      kit[tipo]=function (...args) {
        const s=pintar.apply(this,args);
        if (!s || s.cuerpos) return s;
        s.cuerpos=plantas.map(([w,d,base,alto,vuelo,subida,frente,lado,abierto],i)=>{
          const id=tipo+'/'+i;
          let techo=cubiertas.get(id);
          if (!techo) {
            // Teja vidriada, limatesas y remates de latón en la línea de sol.
            const ancho=w+vuelo*2, fondo=d+vuelo*2;
            const pal=(tipo==='chozuya' || tipo==='shoro'
              ? ['#142033','#182e42','#205059','#39777a','#599294','#95c7ae']
              : ['#181631','#292542','#333656','#464f73','#687899','#a0b5bd']).map(HX);
            const tx=mkSpr(ancho,subida+fondo/2,p=>{
              for(let y=0;y<p.h;y++)for(let x=0;x<ancho;x++){
                const nervio=x%9, hilada=y%14;
                const nivel=2+(y<p.h*.32?1:0);
                const color=pal[nivel];
                const matiz=nervio===0 || hilada===0?pal[1]:nervio===1?pal[4]:pal[3];
                p.set(x,y,mix(color,matiz,nervio===1 ? .42 : .28));
              }
              for(let x=0;x<ancho;x+=7){
                p.rr(x,p.h-4,5,4,0,pal[0]); p.rr(x+1,p.h-4,3,2,0,pal[4]);
                p.set(x+2,p.h-3,HX('#ecbd67'));
              }
            },{outline:false});
            const corte=tipo==='pagoda'?ancho/2:Math.round(ancho*.24);
            techo=planos(tx.cv,w,d,subida,vuelo,corte,true);
            cubiertas.set(id,techo);
          }
          return {fw:w,fd:d,base,alto,frente,lado,abierto,techo};
        });
        s.fw=s.cuerpos[0].fw; s.fd=s.cuerpos[0].fd;
        s.tejado=s.cuerpos[0].techo;
        if (tipo==='pagoda') s.sorin=true;
        if (tipo==='hondo') {
          const fronton=document.createElement('canvas'); fronton.width=140; fronton.height=47;
          const ctx=fronton.getContext('2d');
          for (let j=0;j<47;j++) {
            const r=Math.min(70,1+Math.round(j*1.54));
            ctx.drawImage(s.cv,210-r,j,r*2,1,70-r,j,r*2,1);
          }
          s.fronton=fronton;
        }
        if (tipo==='shoro') s.centro=[59,70,52,76,108,28];
        if (tipo==='chozuya') s.centro=[28,70,84,56,64,8];
        if (tipo==='ido') s.centro=[10,16,60,72,75,5];
        return s;
      };
      kit[tipo]._plantas=1;
    }
  };
  // Ancho, fondo, cota, alto de pared, vuelo, alto del techo, recortes
  // [margen, primera fila, última fila] y si se ve a través del muro.
  const gion = {
    ido:[[54,52,0,83,9,12,[12,16,88],[12,16,88],true]],
    hondo:[[368,124,0,185,26,66,[26,101,288],[20,96,288]]],
    shoro:[[114,80,0,150,17,45,[15,64,208],[15,64,208],true]],
    chozuya:[[106,58,0,98,16,28,[16,47,128],[10,46,128],true]],
    romon:[[262,82,0,133,16,25,[18,111,248],[9,120,248],true],
           [208,64,151,40,29,29,[46,40,74],[24,40,78]]],
    pagoda:Array.from({length:5},(_,i)=>{
      const ancho=68-6*i, y=398-62*i, recorte=[(150-ancho)/2,y-40,y];
      return [ancho,ancho,i?18+62*i:0,i?43:61,26-2*i,18,recorte,recorte];
    })
  };
  const asakusa = {
    kaminarimon:[[284,92,0,185,18,58,[16,82,268],[12,78,268],true]],
    hozomon:[[264,86,0,157,18,28,[16,139,298],[6,136,298],true],
             [220,66,179,50,32,44,[40,54,100],[23,54,100]]],
    sensoji:[[404,152,0,214,38,92,[38,122,338],[23,121,338]]]
  };

  // ------------------------------------------------------------------ enganche con los kits (se arman al entrar a un pueblo)
  const kit0 = M.kit; if (kit0 && !kit0._caras) { const kw = function (E) { const KT = kit0.apply(this, arguments); try { kitCaras(KT); pabellones(KT.ART,gion); } catch (e) { console.warn('caras kit', e); } return KT; }; kw._caras = 1; M.kit = kw; }
  const k20 = M.kit2; if (k20 && !k20._caras) { const kw = function (E) { const KS = k20.apply(this, arguments); try { kit2Caras(KS, M.kit(E)); pabellones(KS,asakusa); } catch (e) { console.warn('caras kit2', e); } return KS; }; kw._caras = 1; M.kit2 = kw; }
  M.caras = { cancelarPreparacion, faces, tira, frontón, pared, flipS, toriiLado, wrap, empty };
})();
