// Kotodama RPG en pixel art: los otros 11 héroes (pedido de Mario 2026-12-20).
// Mismo pintor y mismas poses que Kaito, Zumian e Ino (rpg-pixel.js): cuadro 72×72, pies en (GX, GY), mirando a la derecha.
// Diseños tomados de los personajes de la Fiesta (img/fiesta/pj-cut): Kurogane (tengu), Kawatarō (kappa), Hoshi (kitsune),
// Kiyo (geisha), Tama (nekomata), Raijin, Ryūjin, Kodama, A y Un (komainu) y Hōō (fénix). Cada uno lleva el arma de su clase
// (rpg-clases.js): shakujō, cuenco de agua, varita de zorro, abanicos, kunai, tambor, perla, rama con cascabel, bola sagrada, pluma.
// Cargar DESPUÉS de rpg-pixel.js y ANTES de rpg-pixel-pelea.js (que toma portraitOf al cargar).
// Exporta: K.rpgPx.C[id] (pintores), K.rpgPx.HSTAT[id] (stats base para la pelea), K.rpgPx.HSLOTS[id] (4 poderes de inicio),
//          K.rpgPx.HEROES_PX (lista de los 14 héroes) y K.rpgPx._C (alias de C que leen rpg-misiones.js y rpg-mapa.js).
(function () {
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E) return;
  const { ramp, HX, mix, GX, GY, C } = E;
  const EYE = [30, 20, 38], WH = [252, 250, 244], BLUSH = [246, 150, 160];
  // ojos grandes de chibi: iris de tres píxeles, brillo arriba; face 1 = dolor (> <), 2 = feliz (^ ^)
  const eye = (p, x, y, face, h = 4, col = EYE) => { x = Math.round(x); y = Math.round(y);
    if (E.eyeX && E.eyeX(p, x, y, face, h, col, WH)) return;
    if (face === 1) { p.line(x - 1, y, x + 1, y + 1, col); p.line(x - 1, y + 2, x + 1, y + 1, col); return; }
    if (face === 2) { p.set(x - 1, y + 2, col); p.set(x, y + 1, col); p.set(x + 1, y + 1, col); p.set(x + 2, y + 2, col); return; }
    for (let j = 0; j < h; j++) { p.set(x, y + j, col); p.set(x + 1, y + j, col); } p.set(x, y, WH); p.set(x + 1, y + h - 1, mix(col, [120, 120, 170], .5)); };
  // El ribete se dibuja en el eje del antebrazo y gira con el puño.
  const manga = (p, x, y, A, radio, tela) => {
    const dx = Math.cos(A.a), dy = Math.sin(A.a);
    p.cap(x, y + 1, A.hx, A.hy + 1, radio + .35, [56, 31, 69], { flat: 1 });
    p.cap(x, y, A.hx, A.hy, radio, tela);
    for (const d of [4, 3]) {
      const u = A.hx - dx * d, v = A.hy - dy * d, r = radio - .5;
      p.line(u - dy * r, v + dx * r, u + dy * r, v - dx * r, d === 4 ? tela[0] : [255, 205, 111]);
    }
  };
  // Tres pliegues en abanico, sobre la tela o las plumas de la sien.
  const mechon = (p, x, y, c) => {
    for (let i = 0; i < 3; i++) {
      p.line(x - 8, y + i * 2, x - 5 + i, y + i * 2 + 2, c[1]);
      p.line(x - 9, y + i * 2, x - 6, y + i * 2 + 1, c[4]);
    }
  };
  const blush = (p, x, y) => { p.set(x, y, BLUSH); p.set(x + 1, y, BLUSH); };
  // brazo de adelante: devuelve la mano y el ángulo del objeto que sostiene (como la katana de Kaito)
  const armOf = (q, sx, sy, len = 8, def = .9) => { const a = (q.arm == null ? def : q.arm) + (q.armD || 0); return { a, hx: sx + Math.cos(a) * len, hy: sy + Math.sin(a) * len, ba: a + (q.blade == null ? -1.25 : q.blade) }; };
  const dirp = (ang, d) => [Math.cos(ang) * d, Math.sin(ang) * d];
  // brillo mágico en la mano (cast / win)
  const orb = (p, x, y, R, r = 2.6) => { p.ell(x, y, r + 1.4, r + 1.4, R[4], { flat: 1 }); p.ell(x, y, r, r, R); p.set(x - 1, y - 1, [255, 255, 255]); };
  // Anticipación, contacto, salida y conjuro. El brazo y el arma giran
  // por separado respecto a hombro y puño. La suela conserva la línea GY.
  // Cada fila fija inclinación, altura, apertura del paso, ángulo del brazo,
  // ángulo absoluto del arma y fase de la ropa, plumas o cola.
  const stance = {
    tengu:   [[-2,1,.4,-.48,-.94,-1], [3,0,.8,.12,-.26,.4], [2,1,.6,.64,.42,1], [0,0,.3,-.65,-.81,1.4]],
    kappa:   [[-2,2,.4,1.55,0,-1], [3,0,.6,-.24,0,.3], [2,1,.5,.41,0,1], [0,0,.2,-.57,0,1.3]],
    kitsune: [[-2,1,.2,.9,-.77,.7], [2,0,.5,.14,-.24,-1], [1,0,.4,.42,-.54,-.5], [0,-1,.2,-.32,-.79,1.3]],
    geisha:  [[-1,1,.1,.93,-1.15,.6], [2,0,.5,-.24,-.62,-1], [2,1,.4,.56,.08,-.4], [0,0,.2,-.37,-.96,1]],
    neko:    [[-2,2,.5,1.63,-.21,.8], [4,1,.9,-.18,-.13,-1], [2,1,.7,.3,.52,-.5], [0,1,.4,.09,-.85,1.2]],
    raijin:  [[-2,1,.5,-.76,-1.06,-1], [3,1,.7,.31,.16,.5], [2,2,.6,.91,.68,1], [0,0,.4,-.53,-.88,1.4]],
    ryu:     [[-1,1,.4,1.33,0,-1], [3,0,.7,-.08,0,.4], [2,0,.5,-.43,0,1], [0,-1,.3,-.62,0,1.3]],
    kodama:  [[-1,1,.2,.75,-.91,-1], [2,0,.4,.26,-.42,.2], [1,1,.3,.61,-.13,1], [0,-1,.2,-.29,-.88,1.5]],
    komaa:   [[-2,2,.6,-.8,0,.9], [4,0,.8,-.1,0,-1], [3,1,.7,.71,0,-.5], [0,0,.3,-.56,0,1.2]],
    komaun:  [[-1,2,.7,1.27,0,-1], [2,1,.8,.19,0,.4], [1,1,.6,-.27,0,1], [0,1,.5,-.13,0,-1]],
    fenix:   [[-2,1,.4,.79,.16,-1], [3,0,.7,-.32,-.41,.4], [1,0,.4,-.68,-.86,1], [0,-1,.3,-.45,-.85,1.4]]
  };
  const poseFight = (q, id) => {
    const i = ['wind', 'strike', 'follow', 'cast'].indexOf(q.an);
    if (i < 0) return q;
    const [lean, bob, step, arm, angle, sway] = stance[id][i];
    return { ...q, lean, bob, step, arm, blade: angle - arm, sway, face: 4 };
  };
  const spark = (p, x, y, color) => {
    p.line(x - 1, y, x + 1, y, color); p.line(x, y - 2, x, y + 2, color);
    p.set(x, y, [255, 252, 215]);
  };
  const casting = (q) => q.an === 'cast' || q.face === 2 && q.arm != null && q.arm < -1.3;

  // ------------------------------------------------------------------ KUROGANE: maestro tengu (cuervo), haori rojo, alas negras, shakujō y abanico de plumas
  C.tengu = (p, q) => { const R = { blk: ramp('#34364c'), dk: ramp('#22222e'), red: ramp('#c83038'), wht: ramp('#f0ece4'), beak: ramp('#7c8094'), gold: ramp('#e6b444'), wood: ramp('#7a4e2c'), fan: ramp('#d8c8a8'), geta: ramp('#8a5634') };
    q = poseFight(q, 'tengu');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0, fl = Math.sin(sw) * 1.5; const shaku = shakuOf(p, q, R, X, G, b, l);
    // ala de atrás (se abre un poco al correr y al lanzar)
    const op = q.an === 'wind' ? 3 : q.an === 'strike' ? 2 : casting(q) ? 4 : 0;
    p.poly([[X - 4 + l, G - 28 + b], [X - 22 + l - op, G - 36 + b - fl - op], [X - 24 + l - op, G - 28 + b - fl], [X - 20 + l - op, G - 20 + b], [X - 14 + l, G - 14 + b], [X - 5 + l, G - 16 + b]], R.blk);
    for (let i = 0; i < 4; i++) p.line(X - 8 + l - i * 3, G - 26 + b - i, X - 12 + l - i * 3 - op * .5, G - 17 + b + i * .5, R.blk[1]);
    p.line(X - 22 + l - op, G - 35 + b - fl, X - 6 + l, G - 27 + b, R.blk[4]);
    // pierna de atrás con geta de un diente
    p.cap(X - 2 + l * .3, G - 12 + b, X - 3 - s * 4, G - 5, 2.6, R.dk); p.rr(X - 8 - s * 4, G - 5, 9, 2, 1, R.geta); p.rr(X - 4 - s * 4, G - 3, 2, 3, 0, R.geta[1], { flat: 1 });
    // brazo de atrás con abanico de plumas (hauchiwa)
    const bx = X - 8 + l, by = G - 18 + b;
    p.cap(X - 3 + l, G - 25 + b, bx, by, 2.5, R.red);
    p.cap(bx, by, bx - 2, by + 4, 1, R.wood); for (let k = 0; k < 7; k++) { const an = -2.9 + k * .32 + fl * .05; p.cap(bx - 2, by + 4, bx - 2 + Math.cos(an) * 9, by + 4 + Math.sin(an) * 9 - 3, 1.6, R.fan, { r1: .8 }); }
    p.ell(bx, by, 2, 2, R.dk);
    // hakama negro
    p.poly([[X - 8 + l * .6, G - 17 + b], [X + 8 + l * .6, G - 17 + b], [X + 9 + l * .3, G - 7 + b], [X - 9 + l * .3, G - 7 + b]], R.dk);
    p.line(X + l * .4, G - 15 + b, X + l * .3, G - 8 + b, R.dk[0]);
    // haori rojo con cuello blanco cruzado y obi negro
    p.rr(X - 8 + l, G - 29 + b, 16, 14, 4, R.red);
    p.line(X - 3 + l, G - 29 + b, X + 3 + l, G - 20 + b, R.wht[3], 2); p.line(X + 5 + l, G - 29 + b, X + 2 + l, G - 23 + b, R.wht[3], 2);
    p.rr(X - 8 + l, G - 19 + b, 16, 3, 1, R.dk); p.rr(X + 1 + l, G - 19 + b, 3, 3, 0, R.wht[3], { flat: 1 });
    for (let i = 0; i < 3; i++) p.set(X - 5 + l + i * 4, G - 25 + b + (i % 2) * 3, R.red[4]);
    // pierna de adelante
    p.cap(X + 2 + l * .3, G - 12 + b, X + 3 + s * 4, G - 5, 2.6, R.dk); p.rr(X - 1 + s * 4, G - 5, 9, 2, 1, R.geta); p.rr(X + 3 + s * 4, G - 3, 2, 3, 0, R.geta[1], { flat: 1 });
    // al lanzar, el bastón va detrás de la cabeza
    if (casting(q) && q.an !== 'cast') shaku();
    // cabeza de cuervo
    const hx = X + 2 + l, hy = G - 38 + b;
    p.ell(hx, hy + 1, 11.5, 10.5, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.5, 10.5, R.blk);
    mechon(p, hx, hy, R.blk);
    for (let i = 0; i < 3; i++) p.cap(hx - 3 + i * 2, hy - 9, hx - 6 + i * 3, hy - 14 - i, 1.3, R.blk, { r1: .7 }); // copete
    p.cap(hx - 10, hy - 1, hx - 13, hy + 3, 1.6, R.blk, { r1: .8 });
    // tokin (gorrito de yamabushi)
    p.poly([[hx - 2, hy - 9], [hx + 3, hy - 9], [hx + 4, hy - 12], [hx + .5, hy - 14], [hx - 3, hy - 12]], R.dk); p.line(hx - 2, hy - 9, hx + 3, hy - 9, R.red[3]);
    // ojos grandes blancos con pupila chica (mira a la derecha)
    if (q.face === 3) { p.line(hx - 2, hy - 1, hx + 4, hy - 1, R.wht[3]); p.line(hx + 5, hy - 1, hx + 10, hy - 1, R.wht[3]); p.line(hx - 2, hy - 7, hx + 3, hy - 6, R.dk[0]); p.line(hx + 6, hy - 6, hx + 10, hy - 7, R.dk[0]); }
    else p.ell(hx + 1, hy - 1.5, 3.8, 4.2, R.wht[4], { flat: 1 }), p.ell(hx + 7.5, hy - 1.5, 3.4, 4, R.wht[4], { flat: 1 });
    if (q.face === 3) { }
    else if (q.face === 1) { eye(p, hx + 1, hy - 3, 1); eye(p, hx + 7, hy - 3, 1); }
    else if (q.face === 2) { eye(p, hx + 0, hy - 3, 2); eye(p, hx + 7, hy - 3, 2); }
    else { p.rr(hx + 2, hy - 3, 2, 3, 0, EYE, { flat: 1 }); p.rr(hx + 8, hy - 3, 2, 3, 0, EYE, { flat: 1 }); p.set(hx + 2, hy - 3, WH); p.set(hx + 8, hy - 3, WH); p.line(hx - 2, hy - 7, hx + 3, hy - 6, R.dk[0]); p.line(hx + 6, hy - 6, hx + 10, hy - 7, R.dk[0]); }
    if (!q.face || q.face === 4) {
      eye(p, hx + 2, hy - 3, q.face, 4);
      eye(p, hx + 8, hy - 3, q.face, 4);
    }
    // pico
    p.poly([[hx + 2, hy + 2], [hx + 9, hy + 1], [hx + 15, hy + 5], [hx + 8, hy + 7], [hx + 3, hy + 6]], R.beak); p.line(hx + 4, hy + 5, hx + 13, hy + 5, R.beak[0]); p.set(hx + 7, hy + 2, R.beak[1]);
    if (q.face === 2) p.poly([[hx + 5, hy + 6], [hx + 12, hy + 6], [hx + 8, hy + 8]], [200, 70, 80], { flat: 1 });
    if (!casting(q) || q.an === 'cast') shaku(); };
  // (bastón de Kurogane, se dibuja antes o después de la cabeza)
  function shakuOf(p, q, R, X, G, b, l) { return () => {
    const sx = X + 2 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .9); const ba = A.ba - .15;
    const [ux, uy] = dirp(ba, 1); const alcance = Math.min(['wind', 'strike', 'follow', 'cast'].includes(q.an) ? 16 : 22, (62 - A.hx) / Math.max(.1, ux), (61 - A.hy) / Math.max(.1, uy));
    const tx = A.hx + ux * alcance, ty = A.hy + uy * alcance, bx2 = A.hx - ux * 14, by2 = A.hy - uy * 14;
    p.line(bx2, by2, tx, ty, R.wood[2], 2); p.line(bx2 + 1, by2, tx + 1, ty, R.wood[3]);
    p.ell(tx + ux * 4, ty + uy * 4, 4.2, 4.2, R.gold, { clip: (x, y) => Math.hypot(x + .5 - tx - ux * 4, y + .5 - ty - uy * 4) > 2.6 });
    p.set(tx + ux * 8, ty + uy * 8, R.gold[4]);
    for (const k of [-1, 1]) { const rx = tx + ux * 3 - uy * 4.5 * k, ry = ty + uy * 3 + ux * 4.5 * k; p.ell(rx, ry, 1.6, 1.6, R.gold, { clip: (x, y) => Math.hypot(x + .5 - rx, y + .5 - ry) > .8 }); }
    manga(p, sx, sy, A, 2.6, R.red); p.ell(A.hx, A.hy, 2.2, 2.2, R.dk);
    if (q.an === 'strike') spark(p, tx + ux * 4, ty + uy * 4, R.gold[4]);
    if (casting(q)) orb(p, tx + ux * 4, ty + uy * 4, ramp('#a8c4ff'), 1.6); }; }

  // ------------------------------------------------------------------ KAWATARŌ: kappa sanador, caparazón, plato de agua en la cabeza, cuenco de agua y pepino
  C.kappa = (p, q) => { const R = { grn: ramp('#5cb84a'), dgr: ramp('#3c8a3a'), bel: ramp('#e8e07a'), shell: ramp('#8a6034'), beak: ramp('#f2c43a'), dish: ramp('#8fd8f0'), wood: ramp('#b07a44'), cuc: ramp('#3f8f3a'), wtr: ramp('#5ab8f0') };
    q = poseFight(q, 'kappa');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    // caparazón
    p.ell(X - 6 + l * .6, G - 20 + b, 9.5, 12, R.shell);
    for (const [dx, dy] of [[-8, -24], [-9, -17], [-5, -12], [-4, -28]]) p.ell(X + dx + l * .6, G + dy + b, 2.6, 2.4, R.shell[2], { flat: 1 });
    p.line(X - 13 + l * .6, G - 20 + b, X - 1 + l * .6, G - 20 + b, R.shell[1]);
    // pierna de atrás
    p.cap(X - 2 + l * .3, G - 12 + b, X - 3 - s * 4, G - 4, 3, R.grn); p.ell(X - 3 - s * 4, G - 2, 4, 2, R.dgr);
    // brazo de atrás con pepino
    p.cap(X - 3 + l, G - 24 + b, X - 8 + l, G - 15 + b, 2.6, R.grn);
    p.cap(X - 12 + l, G - 10 + b, X - 5 + l, G - 19 + b, 2, R.cuc); for (let i = 0; i < 3; i++) p.set(X - 10 + l + i * 2, G - 13 + b - i * 2.5, R.cuc[4]); p.ell(X - 8 + l, G - 14 + b, 2.2, 2.2, R.grn);
    // cuerpo con barriga amarilla en placas
    p.ell(X + 1 + l * .8, G - 20 + b, 9, 10.5, R.grn);
    p.rr(X - 2 + l * .9, G - 28 + b, 9, 15, 4, R.bel);
    for (let j = 0; j < 3; j++) p.line(X - 1 + l * .9, G - 24 + j * 4 + b, X + 6 + l * .9, G - 24 + j * 4 + b, R.bel[1]);
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 12 + b, X + 4 + s * 4, G - 4, 3, R.grn); p.ell(X + 5 + s * 4, G - 2, 4.5, 2, R.dgr); p.set(X + 8 + s * 4, G - 1, R.dgr[4]);
    // cabeza
    const hx = X + 3 + l, hy = G - 38 + b;
    p.ell(hx, hy + 1, 11.5, 10.2, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.5, 10.2, R.grn);
    mechon(p, hx, hy, R.grn);
    // pelo corto en flecos alrededor del plato
    for (let i = 0; i < 7; i++) { const an = Math.PI + .25 + i * .44; p.cap(hx + Math.cos(an) * 8, hy - 5 + Math.sin(an) * 3.6, hx + Math.cos(an) * 10.5, hy - 2 + Math.sin(an) * 4, 1.3, R.dgr, { r1: .7 }); }
    // plato (sara) con agua
    p.ell(hx, hy - 8, 7.5, 3, R.dish[1], { flat: 1 }); p.ell(hx, hy - 8.4, 6, 2.2, R.dish); p.line(hx - 3, hy - 9, hx + 1, hy - 9, R.dish[4]);
    p.cap(hx + 1, hy - 11, hx + 2, hy - 15, .9, R.dgr); p.ell(hx + 3.5, hy - 15.5, 2, 1.2, R.grn); // brotecito
    eye(p, hx + 1, hy - 2, q.face); eye(p, hx + 6, hy - 2, q.face);
    blush(p, hx - 2, hy + 3);
    // pico
    p.ell(hx + 7, hy + 4, 5, 3, R.beak); p.line(hx + 3, hy + 4, hx + 11, hy + 4, R.beak[1]);
    if (q.face === 2 || casting(q)) { p.rr(hx + 4, hy + 5, 6, 2, 1, [200, 70, 80], { flat: 1 }); p.line(hx + 6, hy + 6, hx + 8, hy + 6, [250, 140, 150]); }
    // brazo de adelante con cuenco de agua
    const sx = X + 4 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .8);
    manga(p, sx, sy, A, 2.8, R.grn);
    const cx = A.hx + 3, cy = A.hy - 1;
    p.ell(cx, cy, 5, 3, R.wood, { clip: (x, y) => y >= cy - .5 }); p.ell(cx, cy - .3, 4, 1.2, R.wtr, { flat: 0 }); p.line(cx - 2, cy - 1, cx, cy - 1, R.wtr[4]);
    if (casting(q) || Math.sin(sw) > .9) { p.set(cx + 1, cy - 3, R.wtr[4]); p.set(cx - 1, cy - 4, R.wtr[3]); }
    if (casting(q)) { p.ell(cx, cy - 7, 1.8, 2.6, R.wtr); p.set(cx - 1, cy - 8, [255, 255, 255]); }
    if (q.an === 'strike' || q.an === 'follow') {
      const d = q.an === 'strike' ? 0 : 4;
      p.cap(cx + 2 + d, cy - 3, cx + 7 + d, cy - 6 + d, 1, R.wtr, { r1: 2 });
      p.ell(cx + 10 + d, cy - 9 + d, 1.1, 1.6, R.wtr);
    }
    p.ell(A.hx, A.hy, 2.4, 2.2, R.grn); };

  // ------------------------------------------------------------------ HOSHI: kitsune blanca hechicera, collar rojo con cascabel, cola enorme, varita gohei y kitsunebi
  C.kitsune = (p, q) => { const R = { fur: ramp('#f4efe6'), sh: ramp('#d8cfc4'), ear: ramp('#f08a8a'), red: ramp('#d63a3a'), gold: ramp('#f0c04a'), tip: ramp('#fff4e8'), wood: ramp('#9a6a3c'), paper: ramp('#fbfaf4'), fire: ramp('#ff9a3a'), blue: ramp('#6ab8ff') };
    q = poseFight(q, 'kitsune');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0, ts = Math.sin(sw) * 2;
    // cola grande y esponjosa que se mece (curva suave, gruesa en el medio y con punta crema)
    for (let i = 0; i <= 22; i++) { const t = i / 22, u = 1 - t; const x = u * u * (X - 6) + 2 * u * t * (X - 24) + t * t * (X - 14 + ts), y = u * u * (G - 13) + 2 * u * t * (G - 22) + t * t * (G - 44);
      const r = 2.5 + Math.sin(Math.min(1, t * 1.25) * Math.PI) * 4.6 + (t > .8 ? 1.2 : 0); p.ell(x + l * .4, y + b, r, r * .92, t > .84 ? R.tip : R.fur); }
    for (let i = 0; i < 3; i++) p.line(X - 17 + i * 2 + l * .4, G - 24 - i * 5 + b, X - 19 + i * 2 + l * .4, G - 28 - i * 5 + b, R.sh[2]); // mechones
    // pierna de atrás
    p.cap(X - 2 + l * .3, G - 13 + b, X - 3 - s * 4, G - 4, 2.8, R.fur); p.ell(X - 3 - s * 4, G - 2, 3.6, 2, R.sh);
    // brazo de atrás
    p.cap(X - 3 + l, G - 25 + b, X - 7 + l, G - 17 + b, 2.3, R.fur); p.ell(X - 7 + l, G - 16 + b, 2.2, 2, R.sh);
    // cuerpo
    p.ell(X + 1 + l * .8, G - 20 + b, 7.5, 9.5, R.fur); p.ell(X + 3 + l * .9, G - 19 + b, 3.5, 6, R.fur[4], { flat: 1 });
    // collar rojo y cascabel
    p.rr(X - 6 + l, G - 30 + b, 14, 3, 1, R.red); p.ell(X + 3 + l, G - 26 + b, 2.6, 2.6, R.gold); p.line(X + 2 + l, G - 25 + b, X + 4 + l, G - 25 + b, R.gold[0]);
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 12 + b, X + 4 + s * 4, G - 4, 2.8, R.fur); p.ell(X + 5 + s * 4, G - 2, 3.8, 2, R.sh);
    // cabeza de zorro
    const hx = X + 2 + l, hy = G - 39 + b;
    // orejas
    p.poly([[hx - 8, hy - 3], [hx - 8, hy - 17], [hx - 1, hy - 7]], R.fur); p.poly([[hx - 6.5, hy - 5], [hx - 7, hy - 14], [hx - 3, hy - 7]], R.ear);
    p.poly([[hx + 1, hy - 7], [hx + 6, hy - 18], [hx + 9, hy - 4]], R.fur); p.poly([[hx + 3, hy - 7], [hx + 6, hy - 15], [hx + 7, hy - 6]], R.ear);
    p.ell(hx, hy + 1, 11.0, 9.3, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.0, 9.3, R.fur);
    mechon(p, hx, hy, R.fur);
    // hocico
    p.poly([[hx + 4, hy - 1], [hx + 14, hy + 3], [hx + 12, hy + 6], [hx + 3, hy + 6]], R.fur); p.ell(hx + 13.5, hy + 3.5, 1.4, 1.2, [40, 30, 40], { flat: 1 });
    // mejillas esponjosas
    p.poly([[hx - 9, hy + 2], [hx - 12, hy + 6], [hx - 6, hy + 7]], R.fur);
    // marcas rojas (kumadori) y ojos rasgados
    p.line(hx + 5, hy - 5, hx + 8, hy - 6, R.red[3]); p.line(hx - 1, hy - 5, hx + 2, hy - 6, R.red[3]);
    eye(p, hx + 4, hy - 3, q.face, 4, [70, 26, 40]); eye(p, hx - 1, hy - 3, q.face, 4, [70, 26, 40]);
    if (!q.face) { p.set(hx + 6, hy - 3, R.red[2]); p.set(hx + 1, hy - 3, R.red[2]); }
    blush(p, hx - 4, hy + 2);
    if (q.face === 2) { p.line(hx + 7, hy + 5, hx + 10, hy + 6, [150, 60, 70]); } else p.set(hx + 9, hy + 5, [150, 70, 80]);
    // marca de joya en la frente
    p.set(hx + 1, hy - 7, R.red[3]); p.set(hx + 1, hy - 6, R.red[2]);
    // brazo de adelante con la varita de zorro: palo rojo con la joya hoshi-no-tama (perla con punta de llama)
    const sx = X + 3 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 7, .9); const ba = A.ba;
    const [ux, uy] = dirp(ba, 1); const tx = A.hx + ux * 14, ty = A.hy + uy * 14;
    p.line(A.hx - ux * 3, A.hy - uy * 3, tx, ty, R.red[2], 2); p.line(A.hx - ux * 3, A.hy - uy * 3 - 1, tx, ty - 1, R.red[4], 1);
    p.line(A.hx + ux * 3 - uy * 2, A.hy + uy * 3 + ux * 2, A.hx + ux * 3 + uy * 2, A.hy + uy * 3 - ux * 2, R.gold[3]);
    const jx = tx + ux * 3, jy = ty + uy * 3; p.ell(jx, jy, 3.4, 3.2, ramp('#fbf6e6')); p.poly([[jx - 2.2, jy - 1.5], [jx + 2.2, jy - 1.5], [jx + 1, jy - 6]], ramp('#fbf6e6')); p.set(jx - 1, jy - 1, [255, 255, 255]); p.line(jx - 2, jy + 1, jx + 2, jy + 1, R.gold[3]);
    manga(p, sx, sy, A, 2.4, R.fur); p.ell(A.hx, A.hy, 2.2, 2, R.sh);
    // kitsunebi: llamita que flota a su lado (azul en reposo, naranja al lanzar)
    const lit = casting(q) || q.an === 'strike';
    const fr = lit ? R.fire : R.blue, fx = lit ? tx : X + 14 + l, fy = lit ? ty - 6 : G - 34 + b + Math.sin(sw) * 2;
    p.ell(fx, fy + 1, 2.6, 2.6, fr); p.poly([[fx - 2.4, fy], [fx + 2.4, fy], [fx + Math.sin(sw) * 1.5, fy - 6]], fr); p.set(fx, fy, fr[4]); p.set(fx - 1, fy + 1, [255, 255, 255]); };

  // ------------------------------------------------------------------ KIYO: maiko bailarina, kimono rojo con flores, obi dorado, flores en el peinado, dos abanicos
  C.geisha = (p, q) => { const R = { red: ramp('#d8303e'), dred: ramp('#9a1f30'), gold: ramp('#e8b848'), skin: ramp('#fbe4d8'), hair: ramp('#1e1a28'), pink: ramp('#ff9ab8'), wht: ramp('#f6f2ea'), fan: ramp('#f0d28a'), blk: ramp('#2a2230'), rib: ramp('#7a2a8a') };
    q = poseFight(q, 'geisha');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    const flower = (x, y, r = 1.6) => { for (let k = 0; k < 5; k++) { const an = k * 1.256 - 1.57; p.ell(x + Math.cos(an) * r, y + Math.sin(an) * r, r * .9, r * .9, R.pink); } p.set(x, y, R.gold[4]); };
    // pies (okobo)
    p.rr(X - 6 - s * 2, G - 4, 6, 4, 1, R.blk); p.rr(X + 1 + s * 2, G - 4, 6, 4, 1, R.blk); p.line(X - 5 - s * 2, G - 4, X - 1 - s * 2, G - 4, R.wht[3]); p.line(X + 2 + s * 2, G - 4, X + 6 + s * 2, G - 4, R.wht[3]);
    // brazo de atrás con manga larga (furisode) y abanico
    const bx = X - 8 + l, by = G - 19 + b;
    p.poly([[X - 6 + l, G - 28 + b], [X - 2 + l, G - 24 + b], [X - 8 + l, G - 10 + b + Math.sin(sw)], [X - 14 + l, G - 11 + b + Math.sin(sw)], [X - 12 + l, G - 22 + b]], R.dred);
    for (let k = 0; k < 6; k++) { const an = -2.6 + k * .28; p.line(bx - 3, by - 2, bx - 3 + Math.cos(an) * 8, by - 2 + Math.sin(an) * 8, R.fan[k % 2 ? 2 : 3], 2); } p.ell(bx - 3, by - 2, 1.4, 1.4, R.dred);
    // kimono largo
    p.poly([[X - 7 + l, G - 28 + b], [X + 7 + l, G - 28 + b], [X + 9 + l * .3 + s, G - 4], [X - 9 + l * .3 - s, G - 4]], R.red);
    p.line(X + 7 + l * .5, G - 17 + b, X + 9 + s + l * .3, G - 5, R.wht[3]); // borde de la tela cruzada
    p.line(X - 9 - s + l * .3, G - 5, X + 9 + s + l * .3, G - 5, R.dred[1]);
    flower(X - 4 + l * .6, G - 10 + b * .5); flower(X + 4 + l * .5, G - 7, 1.3); flower(X - 1 + l * .8, G - 23 + b, 1.2);
    // cuello blanco cruzado
    p.line(X - 2 + l, G - 28 + b, X + 2 + l, G - 23 + b, R.wht[3], 2); p.line(X + 5 + l, G - 28 + b, X + 2 + l, G - 23 + b, R.wht[2], 2);
    // obi dorado con cordón
    p.rr(X - 7 + l, G - 22 + b, 15, 6, 1, R.gold); p.line(X - 7 + l, G - 19 + b, X + 8 + l, G - 19 + b, R.rib[3]); p.ell(X + 3 + l, G - 19 + b, 1.4, 1.4, R.rib);
    p.rr(X - 12 + l, G - 23 + b, 6, 8, 2, R.gold); p.line(X - 12 + l, G - 19 + b, X - 7 + l, G - 19 + b, R.gold[1]); // nudo atrás
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b;
    // peinado: moño grande y lados
    p.ell(hx - 1, hy - 9, 7.5, 5, R.hair); p.ell(hx - 1, hy - 13, 4, 3.2, R.hair); p.line(hx - 4, hy - 11, hx + 2, hy - 11, R.rib[3]);
    p.ell(hx - 8, hy - 1, 4.5, 6, R.hair);
    p.ell(hx, hy + 1, 10.5, 9.5, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 10.5, 9.5, R.skin);
    mechon(p, hx, hy, R.skin);
    p.poly([[hx - 9, hy - 2], [hx - 6, hy - 9], [hx + 2, hy - 9], [hx + 9, hy - 5], [hx + 9, hy - 2], [hx + 4, hy - 5], [hx - 2, hy - 4], [hx - 6, hy]], R.hair); // flequillo
    // kanzashi: flores rosadas y colgantes dorados
    flower(hx - 6, hy - 10, 2); flower(hx + 4, hy - 11, 2); flower(hx + 7, hy - 8, 1.5);
    for (let i = 0; i < 3; i++) p.line(hx + 7 + i, hy - 7, hx + 7 + i, hy - 3 + (i % 2) * 2 + Math.sin(sw + i), R.gold[i % 2 ? 4 : 3]);
    eye(p, hx + 1, hy - 2, q.face); eye(p, hx + 6, hy - 2, q.face);
    if (!q.face) { p.line(hx, hy - 3, hx + 2, hy - 4, EYE); p.line(hx + 5, hy - 4, hx + 8, hy - 3, EYE); }
    blush(p, hx - 1, hy + 2); blush(p, hx + 7, hy + 2);
    p.set(hx + 4, hy + 4, [214, 40, 60]); p.set(hx + 5, hy + 4, [214, 40, 60]); if (q.face === 2) p.set(hx + 4, hy + 5, [180, 40, 60]); // labios rojos
    // brazo de adelante con manga y abanico dorado abierto
    const sx = X + 3 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .7);
    p.poly([[sx - 2, sy - 2], [sx + 2, sy + 1], [A.hx + 1, A.hy + 4], [A.hx - 3, A.hy + 9 + Math.sin(sw) * .6], [A.hx - 5, A.hy + 4]], R.red); p.line(A.hx - 3, A.hy + 9, A.hx - 5, A.hy + 4, R.dred[1]);
    const ba = A.ba + .3, spread = q.an === 'wind' ? .35 : q.an === 'follow' ? .68 : 1;
    if (q.an === 'strike' || casting(q)) {
      p.ell(A.hx + 11, A.hy - 8, 2, 1, R.red);
      p.ell(A.hx + 15, A.hy - 4, 1, 2, R.fan);
    }
    for (let k = 0; k < 8; k++) { const an = ba + (k * .26 - .9) * spread; p.line(A.hx, A.hy, A.hx + Math.cos(an) * 10, A.hy + Math.sin(an) * 10, k % 2 ? R.fan[3] : R.fan[2], 2); }
    for (let k = 0; k < 8; k++) { const an = ba + (k * .26 - .9) * spread; p.set(A.hx + Math.cos(an) * 9, A.hy + Math.sin(an) * 9, R.red[3]); }
    p.ell(A.hx, A.hy, 1.8, 1.8, R.skin); };

  // ------------------------------------------------------------------ TAMA: nekomata calicó ladrona, dos colas, pañuelo morado, kunai y llama azul
  C.neko = (p, q) => { const R = { wht: ramp('#f6f1e8'), sh: ramp('#ddd3c6'), org: ramp('#f0943a'), blk: ramp('#3a3440'), pink: ramp('#f4a0a8'), pur: ramp('#8a5cc8'), steel: ramp('#cfd8e6'), blue: ramp('#5ab0ff'), gold: ramp('#e6b444') };
    q = poseFight(q, 'neko');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    // dos colas (nekomata)
    for (const [k, c] of [[1, R.blk], [0, R.org]]) { let x = X - 5 + l * .3, y = G - 14 + b; for (let i = 1; i <= 9; i++) { const t = i / 9; const nx = X - 5 - t * (9 + k * 4) - Math.sin(t * 3.2 + sw * .5 + k) * 2.4 + l * .3, ny = G - 14 - t * (17 - k * 3) + b; p.cap(x, y, nx, ny, 2.7 - t * .5, c); x = nx; y = ny; } p.ell(x, y, 2.2, 2.2, k ? R.blk : R.wht); if (!k) p.set(x - 1, y - 1, R.wht[4]); }
    // pierna de atrás
    p.cap(X - 2 + l * .3, G - 13 + b, X - 3 - s * 4, G - 4, 2.8, R.wht); p.ell(X - 3 - s * 4, G - 2, 3.6, 2, R.sh);
    // brazo de atrás con llama azul (hitodama)
    p.cap(X - 3 + l, G - 25 + b, X - 8 + l, G - 18 + b, 2.3, R.wht);
    const fx = X - 10 + l, fy = G - 22 + b; p.ell(fx, fy + 1, 2.4, 2.4, R.blue); p.poly([[fx - 2.2, fy], [fx + 2.2, fy], [fx + Math.sin(sw * 2) * 1.4, fy - 6]], R.blue); p.set(fx, fy, R.blue[4]); p.set(fx, fy + 1, [255, 255, 255]);
    p.ell(X - 8 + l, G - 17 + b, 2.2, 2, R.wht);
    // cuerpo con mancha naranja
    p.ell(X + 1 + l * .8, G - 20 + b, 8, 9.5, R.wht); p.ell(X - 4 + l * .8, G - 22 + b, 3.5, 4.5, R.org, { clip: (x, y) => Math.hypot(x - X - 1 - l * .8, (y - G + 20 - b) * .85) < 7.8 });
    // pañuelo de ladrona (furoshiki) morado con nudo
    p.rr(X - 6 + l, G - 30 + b, 14, 4, 1, R.pur); p.poly([[X - 6 + l, G - 29 + b], [X - 12 + l, G - 26 + b + Math.sin(sw)], [X - 11 + l, G - 23 + b + Math.sin(sw)], [X - 5 + l, G - 27 + b]], R.pur);
    for (let i = 0; i < 3; i++) p.set(X - 3 + l + i * 4, G - 28 + b, R.pur[4]);
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 12 + b, X + 4 + s * 4, G - 4, 2.8, R.wht); p.ell(X + 5 + s * 4, G - 2, 3.8, 2, R.sh); p.set(X + 7 + s * 4, G - 2, R.pink[3]);
    // cabeza
    const hx = X + 2 + l, hy = G - 39 + b;
    p.poly([[hx - 9, hy - 2], [hx - 8, hy - 14], [hx - 1, hy - 8]], R.org); p.poly([[hx - 7.5, hy - 5], [hx - 7, hy - 11], [hx - 3, hy - 7]], R.pink);
    p.poly([[hx + 1, hy - 8], [hx + 8, hy - 14], [hx + 9, hy - 2]], R.blk); p.poly([[hx + 3, hy - 7], [hx + 7.5, hy - 11], [hx + 7.5, hy - 5]], R.pink);
    p.ell(hx, hy + 1, 11.5, 9.7, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.5, 9.7, R.wht);
    mechon(p, hx, hy, R.wht);
    p.ell(hx - 6, hy - 4, 5.5, 5, R.org, { clip: (x, y) => Math.hypot((x + .5 - hx) / 10.5, (y + .5 - hy) / 9) < 1 });
    p.ell(hx + 7, hy - 5, 5, 4.6, R.blk, { clip: (x, y) => Math.hypot((x + .5 - hx) / 10.5, (y + .5 - hy) / 9) < 1 });
    eye(p, hx - 1, hy - 2, q.face); eye(p, hx + 5, hy - 2, q.face);
    blush(p, hx - 5, hy + 3); blush(p, hx + 7, hy + 3);
    // nariz, boca «ω» y bigotes
    p.set(hx + 3, hy + 2, R.pink[2]);
    if (q.face === 2) p.rr(hx + 2, hy + 3, 3, 2, 1, [200, 70, 90], { flat: 1 }); else { p.set(hx + 2, hy + 4, EYE); p.set(hx + 3, hy + 3, EYE); p.set(hx + 4, hy + 4, EYE); }
    p.line(hx + 8, hy + 2, hx + 13, hy + 1, R.sh[1]); p.line(hx + 8, hy + 4, hx + 13, hy + 5, R.sh[1]);
    // brazo de adelante con kunai
    const sx = X + 3 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .9); const ba = A.ba;
    const [ux, uy] = dirp(ba, 1);
    p.line(A.hx - ux * 3, A.hy - uy * 3, A.hx, A.hy, R.blk[2], 2); p.ell(A.hx - ux * 5, A.hy - uy * 5, 1.4, 1.4, R.gold, { clip: (x, y) => Math.hypot(x + .5 - A.hx + ux * 5, y + .5 - A.hy + uy * 5) > .7 });
    p.poly([[A.hx + ux * 1 - uy * 2.2, A.hy + uy * 1 + ux * 2.2], [A.hx + ux * 1 + uy * 2.2, A.hy + uy * 1 - ux * 2.2], [A.hx + ux * 11, A.hy + uy * 11]], R.steel); p.line(A.hx + ux * 2, A.hy + uy * 2, A.hx + ux * 10, A.hy + uy * 10, R.steel[4]);
    if (q.an === 'strike') {
      p.line(A.hx - 2, A.hy + 5, A.hx + 8, A.hy + 3, R.steel[3]);
      spark(p, A.hx + ux * 11, A.hy + uy * 11, R.steel[4]);
    }
    manga(p, sx, sy, A, 2.4, R.wht); p.ell(A.hx, A.hy, 2.3, 2.1, R.wht); };

  // ------------------------------------------------------------------ RAIJIN: dios del trueno, oni celeste con cuernos, taparrabo de tigre, aro de tambores y baqueta
  C.raijin = (p, q) => { const R = { skin: ramp('#7cc4ec'), dsk: ramp('#4a90c4'), horn: ramp('#c87a3a'), hair: ramp('#3a6ab8'), tig: ramp('#f2a23a'), blk: ramp('#2a2230'), drum: ramp('#c83a32'), head: ramp('#f2e6c8'), gold: ramp('#f2c43a'), wood: ramp('#b07a44'), bolt: ramp('#fff27a'), wht: ramp('#f8f6f0') };
    q = poseFight(q, 'raijin');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    // aro de tambores detrás (renko)
    const rx = X + 1 + l * .7, ry = G - 36 + b; const rr2 = 20;
    for (let a = Math.PI * .75; a < Math.PI * 2.25; a += .04) p.set(rx + Math.cos(a) * rr2, ry + Math.sin(a) * rr2 * .9, R.gold[a > Math.PI * 1.25 && a < Math.PI * 1.75 ? 4 : 2]);
    for (let k = 0; k < 6; k++) { const a = Math.PI * .8 + k * Math.PI * .28 + Math.sin(sw) * .015; const dx = rx + Math.cos(a) * rr2, dy = ry + Math.sin(a) * rr2 * .9; p.ell(dx, dy, 3.8, 3.6, R.drum); p.ell(dx - .5, dy - .5, 2.2, 2, R.head); p.set(dx - 1, dy - 1, R.drum[2]); p.set(dx, dy, R.drum[2]); }
    // pierna de atrás
    p.cap(X - 3 + l * .3, G - 12 + b, X - 4 - s * 4, G - 4, 3.2, R.skin); p.ell(X - 4 - s * 4, G - 2, 4, 2.2, R.dsk);
    // brazo de atrás
    p.cap(X - 4 + l, G - 25 + b, X - 9 + l, G - 17 + b, 3, R.skin); p.ell(X - 9 + l, G - 16 + b, 2.6, 2.4, R.skin); p.rr(X - 11 + l, G - 21 + b, 4, 2, 0, R.gold[3], { flat: 1 });
    // torso
    p.ell(X + 1 + l * .8, G - 21 + b, 9, 9.5, R.skin); p.line(X + l, G - 26 + b, X + 5 + l, G - 26 + b, R.skin[2]); p.ell(X + 3 + l, G - 19 + b, 1, 1, R.dsk[1], { flat: 1 });
    // taparrabo de tigre
    p.poly([[X - 9 + l * .6, G - 16 + b], [X + 10 + l * .6, G - 16 + b], [X + 10 + l * .4, G - 9 + b], [X + 4 + l * .4, G - 8 + b], [X + 1, G - 11 + b], [X - 3, G - 8 + b], [X - 9 + l * .4, G - 9 + b]], R.tig);
    for (let i = 0; i < 5; i++) p.poly([[X - 7 + i * 4 + l * .5, G - 16 + b], [X - 5 + i * 4 + l * .5, G - 16 + b], [X - 6 + i * 4 + l * .5, G - 12 + b]], R.blk[2], { flat: 1 });
    p.rr(X - 9 + l * .6, G - 17 + b, 19, 2, 1, R.gold);
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 11 + b, X + 4 + s * 4, G - 4, 3.2, R.skin); p.ell(X + 5 + s * 4, G - 2, 4.4, 2.2, R.dsk);
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b;
    // cuernos
    p.cap(hx - 6, hy - 6, hx - 11, hy - 14, 2.2, R.horn, { r1: 1 }); p.cap(hx - 11, hy - 14, hx - 8, hy - 18, 1, R.horn[4], { flat: 1 });
    p.cap(hx + 6, hy - 6, hx + 10, hy - 14, 2.2, R.horn, { r1: 1 }); p.cap(hx + 10, hy - 14, hx + 8, hy - 18, 1, R.horn[4], { flat: 1 });
    p.ell(hx, hy + 1, 11.0, 9.7, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.0, 9.7, R.skin);
    mechon(p, hx, hy, R.skin);
    // pelo de nube eléctrica
    for (let i = 0; i < 5; i++) p.poly([[hx - 7 + i * 3, hy - 6], [hx - 6 + i * 3 + (i % 2), hy - 12 - (i % 2) * 2], [hx - 3 + i * 3, hy - 6]], R.hair);
    p.ell(hx - 9, hy - 3, 3, 2.4, R.hair); // patilla de atrás
    // orejitas en aleta
    p.poly([[hx - 10, hy], [hx - 15, hy - 3], [hx - 13, hy + 3]], R.dsk);
    eye(p, hx + 1, hy - 2, q.face); eye(p, hx + 6, hy - 2, q.face);
    if (!q.face) { p.line(hx - 1, hy - 5, hx + 3, hy - 4, R.hair[0]); p.line(hx + 5, hy - 4, hx + 9, hy - 5, R.hair[0]); }
    blush(p, hx - 2, hy + 3); blush(p, hx + 8, hy + 3);
    if (q.face === 1) p.line(hx + 3, hy + 5, hx + 6, hy + 5, [70, 30, 50]);
    else { p.rr(hx + 2, hy + 3, 6, 3, 1, [120, 40, 60], { flat: 1 }); p.line(hx + 3, hy + 3, hx + 6, hy + 3, R.wht[4]); p.set(hx + 3, hy + 4, R.wht[3]); } // boca abierta con colmillo
    // brazo de adelante con baqueta (bachi)
    const sx = X + 3 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .9); const [ux, uy] = dirp(A.ba, 1);
    p.line(A.hx - ux * 2, A.hy - uy * 2, A.hx + ux * 13, A.hy + uy * 13, R.wood[3], 2); p.ell(A.hx + ux * 14, A.hy + uy * 14, 2.2, 2.2, R.wood);
    manga(p, sx, sy, A, 3, R.skin); p.ell(A.hx, A.hy, 2.6, 2.4, R.skin); p.rr(A.hx - 3, A.hy - 4, 4, 2, 0, R.gold[3], { flat: 1 });
    if (casting(q) || q.an === 'strike') { const x0 = A.hx + ux * 15, y0 = A.hy + uy * 15; p.line(x0, y0, x0 + 3, y0 + 4, R.bolt[4]); p.line(x0 + 3, y0 + 4, x0 + 1, y0 + 6, R.bolt[4]); p.line(x0 + 1, y0 + 6, x0 + 5, y0 + 11, R.bolt[3]); } };

  // ------------------------------------------------------------------ RYŪJIN: dios dragón del mar, verde con astas, barriga en placas, cola y perla del mar
  C.ryu = (p, q) => { const R = { grn: ramp('#4cb860'), dgr: ramp('#2e8a4a'), bel: ramp('#f2e0a0'), horn: ramp('#f0a83a'), gold: ramp('#f2c43a'), fin: ramp('#f08a3a'), pearl: ramp('#bfe8ff'), wht: ramp('#f8f6f0') };
    q = poseFight(q, 'ryu');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    // cola con púas
    let x = X - 6 + l * .3, y = G - 10 + b; for (let i = 0; i < 6; i++) { const nx = X - 10 - i * 2.6, ny = G - 8 - i * 1.6 + Math.sin(sw + i * .7) * 1.4 - (i > 3 ? (i - 3) * 2 : 0); p.cap(x, y, nx, ny, 3.4 - i * .45, R.grn); if (i % 2) p.poly([[nx - 1, ny - 2], [nx + 1.5, ny - 2.5], [nx, ny - 5]], R.horn); x = nx; y = ny; }
    // pierna de atrás
    p.cap(X - 2 + l * .3, G - 12 + b, X - 3 - s * 4, G - 4, 3.2, R.grn); p.ell(X - 3 - s * 4, G - 2, 4, 2.2, R.dgr);
    // brazo de atrás
    p.cap(X - 3 + l, G - 25 + b, X - 8 + l, G - 17 + b, 2.6, R.grn); p.ell(X - 8 + l, G - 16 + b, 2.4, 2.2, R.grn);
    // cuerpo
    p.ell(X + 1 + l * .8, G - 20 + b, 9, 10.5, R.grn);
    p.rr(X - 1 + l * .9, G - 29 + b, 8, 18, 4, R.bel); for (let j = 0; j < 4; j++) p.line(X + l * .9, G - 26 + j * 4 + b, X + 6 + l * .9, G - 26 + j * 4 + b, R.bel[1]);
    // púas de la espalda
    for (let i = 0; i < 3; i++) p.poly([[X - 8 + l, G - 28 + i * 5 + b], [X - 8 + l, G - 24 + i * 5 + b], [X - 12 + l, G - 27 + i * 5 + b]], R.horn);
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 12 + b, X + 4 + s * 4, G - 4, 3.2, R.grn); p.ell(X + 5 + s * 4, G - 2, 4.4, 2.2, R.dgr); p.set(X + 9 + s * 4, G - 2, R.wht[3]);
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b;
    // astas de ciervo
    const antler = (ax, dir) => { p.cap(ax, hy - 6, ax + dir * 3, hy - 16, 1.5, R.horn, { r1: 1 }); p.cap(ax + dir * 1.5, hy - 11, ax + dir * 7, hy - 14, 1.1, R.horn, { r1: .8 }); p.cap(ax + dir * 2.5, hy - 14, ax - dir * 1, hy - 19, 1, R.horn, { r1: .7 }); };
    antler(hx - 5, -1); antler(hx + 5, 1);
    p.poly([[hx - 1.5, hy - 8], [hx + 1.5, hy - 8], [hx, hy - 14]], R.gold); // cuerno del centro
    // aletas de oreja
    p.poly([[hx - 9, hy - 2], [hx - 16, hy - 6], [hx - 14, hy - 1], [hx - 16, hy + 3], [hx - 9, hy + 2]], R.fin);
    p.ell(hx, hy + 1, 11.0, 9.7, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.0, 9.7, R.grn);
    mechon(p, hx, hy, R.grn);
    // hocico
    p.ell(hx + 8, hy + 3, 6, 4.4, R.grn); p.set(hx + 11, hy + 1, R.dgr[0]); p.set(hx + 13, hy + 2, R.dgr[0]);
    // bigotes largos de dragón
    p.line(hx + 12, hy + 4, hx + 16, hy + 2 + Math.sin(sw) * 1, R.gold[4]); p.line(hx + 16, hy + 2 + Math.sin(sw), hx + 18, hy + 5, R.gold[3]);
    eye(p, hx, hy - 3, q.face); eye(p, hx + 5, hy - 3, q.face);
    blush(p, hx - 3, hy + 2);
    if (q.face === 1) p.line(hx + 7, hy + 6, hx + 11, hy + 6, [40, 60, 40]); else { p.line(hx + 6, hy + 6, hx + 12, hy + 5, [40, 80, 50]); if (q.face === 2) p.rr(hx + 8, hy + 6, 3, 2, 1, [200, 70, 90], { flat: 1 }); }
    // brazo de adelante con la perla del mar
    const sx = X + 3 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .6); const [ux, uy] = dirp(A.a - .8, 1);
    const px = A.hx + ux * 3 + 2, py = A.hy + uy * 3 - 3;
    manga(p, sx, sy, A, 2.8, R.grn);
    if (casting(q) || Math.sin(sw) > .95) p.ell(px, py, 5, 5, R.pearl[4], { flat: 1 });
    if (q.an === 'strike' || casting(q)) {
      spark(p, px + 7, py - 4, R.pearl[4]); p.line(px + 5, py + 3, px + 10, py, R.pearl[3]);
    }
    p.ell(px, py, 3.6, 3.6, R.pearl); p.set(px - 1, py - 1, [255, 255, 255]); p.set(px - 2, py - 1, [255, 255, 255]);
    p.ell(A.hx, A.hy, 2.5, 2.3, R.grn); p.set(A.hx + 2, A.hy - 2, R.wht[3]); };

  // ------------------------------------------------------------------ KODAMA: espíritu del bosque, blanco y redondo, brote en la cabeza, bufanda verde, rama con cascabel
  C.kodama = (p, q) => { const R = { wht: ramp('#f4f1e2'), sh: ramp('#d6d2bc'), grn: ramp('#5c9a4a'), leaf: ramp('#7cc45a'), wood: ramp('#8a6034'), gold: ramp('#f2c43a'), red: ramp('#d63a3a'), dark: [58, 52, 64] };
    q = poseFight(q, 'kodama');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    // pierna de atrás
    p.cap(X - 2 + l * .3, G - 11 + b, X - 3 - s * 4, G - 3, 3, R.wht);
    // brazo de atrás (muñón)
    p.cap(X - 4 + l, G - 24 + b, X - 11 + l, G - 19 + b + Math.sin(sw), 2.6, R.wht);
    // cuerpo
    p.rr(X - 7 + l * .8, G - 28 + b, 15, 18, 6, R.wht);
    // bufanda
    p.rr(X - 7 + l, G - 30 + b, 16, 4, 2, R.grn); p.poly([[X - 5 + l, G - 28 + b], [X - 12 + l, G - 24 + b + Math.sin(sw)], [X - 10 + l, G - 21 + b + Math.sin(sw)], [X - 3 + l, G - 26 + b]], R.grn);
    for (let i = 0; i < 4; i++) p.set(X - 4 + l + i * 4, G - 28 + b, R.grn[4]);
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 11 + b, X + 4 + s * 4, G - 3, 3, R.wht);
    // cabeza ovalada, algo ladeada
    const hx = X + 2 + l, hy = G - 39 + b;
    p.ell(hx, hy + 1, 11.5, 10.2, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 11.5, 10.2, R.wht);
    mechon(p, hx, hy, R.wht);
    // brote (dos hojas) que se mece
    const lx = hx - 1 + Math.sin(sw) * .8; p.cap(hx - 1, hy - 9, lx, hy - 14, .9, R.grn); p.ell(lx + 3.5, hy - 15, 4, 2, R.leaf); p.ell(lx - 3, hy - 14, 3, 1.6, R.leaf); p.line(lx, hy - 15, lx + 6, hy - 15, R.leaf[4]);
    p.line(hx - 6, hy - 5, hx - 4, hy - 6, [141, 185, 102]);
    p.line(hx - 4, hy - 6, hx - 3, hy - 4, [94, 145, 75]);
    // cara simple: ojitos y boca pequeña (kodama clásico, más tierno)
    if (q.face === 1) { eye(p, hx + 1, hy - 1, 1, 3, R.dark); eye(p, hx + 6, hy - 1, 1, 3, R.dark); }
    else if (q.face === 2) { eye(p, hx + 1, hy - 2, 2, 3, R.dark); eye(p, hx + 6, hy - 2, 2, 3, R.dark); }
    else if (q.face >= 3) { eye(p, hx, hy - 1, q.face, 3, R.dark); eye(p, hx + 6, hy - 1, q.face, 3, R.dark); }
    else { eye(p, hx, hy - 1, 0, 4, R.dark); eye(p, hx + 6, hy - 1, 0, 4, R.dark); }
    blush(p, hx - 2, hy + 3); blush(p, hx + 8, hy + 3);
    if (q.face === 2) p.rr(hx + 3, hy + 4, 3, 2, 1, [200, 80, 90], { flat: 1 }); else p.line(hx + 3, hy + 5, hx + 5, hy + 5, R.dark);
    // brazo de adelante con rama de sakaki y cascabel
    const sx = X + 3 + l, sy = G - 24 + b, A = armOf(q, sx, sy, 7, .9); const [ux, uy] = dirp(A.ba, 1);
    const tx = A.hx + ux * 15, ty = A.hy + uy * 15;
    p.line(A.hx - ux * 2, A.hy - uy * 2, tx, ty, R.wood[3], 1); p.line(A.hx - ux * 2 + 1, A.hy - uy * 2, tx + 1, ty, R.wood[2], 1);
    for (let i = 0; i < 3; i++) { const lx2 = A.hx + ux * (7 + i * 3.5), ly2 = A.hy + uy * (7 + i * 3.5); const side = i % 2 ? 1 : -1; p.ell(lx2 - uy * 2.6 * side, ly2 + ux * 2.6 * side, 2.4, 1.4, R.leaf); }
    p.ell(tx, ty, 2.6, 2.6, R.leaf);
    const cx = A.hx + ux * 9, cy = A.hy + uy * 9;
    const swing = q.an === 'strike' ? -3 : q.an === 'follow' ? 2 : 0;
    p.line(cx, cy, cx + swing, cy + 4, R.red[3]);
    p.ell(cx + swing, cy + 5, 1.8, 1.8, R.gold); p.set(cx + swing, cy + 6, R.gold[0]);
    if (q.an === 'strike') spark(p, tx, ty - 5, R.leaf[4]);
    manga(p, sx, sy, A, 2.6, R.wht); p.ell(A.hx, A.hy, 2.4, 2.2, R.wht);
    if (casting(q)) for (let k = 0; k < 4; k++) { const an = sw + k * 1.57; p.set(tx + Math.cos(an) * 5, ty + Math.sin(an) * 5, [200, 255, 170]); } };

  // ------------------------------------------------------------------ A y UN: leones guardianes (komainu) — A con boca abierta (verde jade), Un con boca cerrada y cuerno (gris piedra)
  const koma = (p, q, un) => { const R = un ? { body: ramp('#c9c6c0'), mane: ramp('#a9a6a4'), dk: ramp('#8a8684'), red: ramp('#d63a3a'), gold: ramp('#f0c04a'), wht: ramp('#f8f6f0'), ball: ramp('#9a9690') }
      : { body: ramp('#7fb39a'), mane: ramp('#5c9a80'), dk: ramp('#467a64'), red: ramp('#d63a3a'), gold: ramp('#f0c04a'), wht: ramp('#f8f6f0'), ball: ramp('#b8c4be') };
    q = poseFight(q, un ? 'komaun' : 'komaa');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0;
    // cola en remolinos
    for (let i = 0; i < 4; i++) { const tx = X - 9 - i * 2 + l * .3, ty = G - 16 - i * 4 + b + Math.sin(sw + i) * .8; p.ell(tx, ty, 3.4 - i * .3, 3, R.mane); p.set(tx - 1, ty - 1, R.mane[4]); }
    // pierna de atrás
    p.cap(X - 3 + l * .3, G - 12 + b, X - 4 - s * 4, G - 4, 3.6, R.body); p.ell(X - 4 - s * 4, G - 2, 4.6, 2.4, R.body); p.line(X - 6 - s * 4, G - 1, X - 6 - s * 4, G - 2, R.dk[1]);
    // brazo de atrás con la bola sagrada (A) / escudo de piedra (Un)
    p.cap(X - 4 + l, G - 25 + b, X - 10 + l, G - 17 + b, 3.2, R.body);
    if (!un) { p.ell(X - 12 + l, G - 15 + b, 4.4, 4.4, R.ball); for (let a = 0; a < 6.2; a += .9) p.set(X - 12 + l + Math.cos(a) * 3, G - 15 + b + Math.sin(a) * 3, R.ball[1]); }
    else { p.rr(X - 17 + l, G - 24 + b, 9, 13, 3, R.ball); p.ell(X - 12.5 + l, G - 17.5 + b, 2.4, 2.4, R.gold); p.rr(X - 17 + l, G - 24 + b, 9, 2, 1, R.ball[4], { flat: 1 }); }
    p.ell(X - 10 + l, G - 16 + b, 2.8, 2.6, R.body);
    // cuerpo robusto
    p.ell(X + 1 + l * .8, G - 20 + b, 10, 10.5, R.body); p.ell(X + 3 + l * .9, G - 18 + b, 4.5, 6, R.body[4], { flat: 1 });
    // pierna de adelante
    p.cap(X + 3 + l * .3, G - 12 + b, X + 4 + s * 4, G - 4, 3.6, R.body); p.ell(X + 5 + s * 4, G - 2, 4.8, 2.4, R.body); p.line(X + 6 + s * 4, G - 1, X + 6 + s * 4, G - 2, R.dk[1]); p.line(X + 8 + s * 4, G - 1, X + 8 + s * 4, G - 2, R.dk[1]);
    // cabeza con melena rizada
    const hx = X + 2 + l, hy = G - 37 + b;
    for (let i = 0; i < 12; i++) { const an = Math.PI * .35 + i * .43; const mx = hx - 1 + Math.cos(an) * 11, my = hy + Math.sin(an) * 10.5; p.ell(mx, my, 3.6, 3.4, R.mane); p.set(mx - 1, my - 1, R.mane[4]); p.set(mx + 1, my + 1, R.mane[1]); }
    p.ell(hx + 1, hy, 10, 9.5, R.body);
    mechon(p, hx, hy, R.mane);
    // Media luna de Un y sol de A.
    p.ell(hx + 3, hy - 7, 2, 2, R.gold);
    if (un) p.ell(hx + 4, hy - 8, 1.5, 1.5, R.body);
    // orejas
    p.poly([[hx - 7, hy - 6], [hx - 9, hy - 13], [hx - 2, hy - 8]], R.body); p.poly([[hx + 4, hy - 8], [hx + 9, hy - 13], [hx + 9, hy - 5]], R.body);
    if (un) { p.poly([[hx - 1, hy - 8], [hx + 2, hy - 8], [hx + .5, hy - 16]], R.gold); p.line(hx + .5, hy - 15, hx + .5, hy - 9, R.gold[4]); } // cuerno de Un
    // cejas rizadas
    p.cap(hx - 2, hy - 6, hx + 3, hy - 5, 1.1, R.mane); p.cap(hx + 5, hy - 5, hx + 9, hy - 6, 1.1, R.mane);
    eye(p, hx, hy - 3, q.face); eye(p, hx + 6, hy - 3, q.face);
    blush(p, hx - 3, hy + 2); blush(p, hx + 9, hy + 2);
    // hocico y nariz
    p.ell(hx + 4, hy + 2, 4.5, 3, R.body[4], { flat: 1 }); p.rr(hx + 3, hy, 3, 2, 1, R.dk[0], { flat: 1 });
    if (!un && q.face !== 1) { // A: boca muy abierta con colmillos y lengua
      p.rr(hx, hy + 4, 9, 5, 2, [130, 40, 60], { flat: 1 }); p.rr(hx + 2, hy + 6, 5, 3, 1, [236, 110, 120], { flat: 1 }); p.set(hx + 1, hy + 4, R.wht[4]); p.set(hx + 7, hy + 4, R.wht[4]); p.set(hx + 1, hy + 5, R.wht[3]); p.set(hx + 7, hy + 5, R.wht[3]);
    } else { p.line(hx + 1, hy + 5, hx + 7, hy + 5, R.dk[0]); p.set(hx + 4, hy + 4, R.dk[0]); if (un) p.set(hx + 2, hy + 6, R.wht[4]); }
    // collar rojo con campana / moneda de oro
    p.rr(hx - 6, hy + 8, 14, 3, 1, R.red); if (un) { p.ell(hx + 2, hy + 12, 2.6, 2.6, R.gold); p.line(hx + 1, hy + 12, hx + 3, hy + 12, R.gold[0]); } else { p.ell(hx + 2, hy + 12, 2.4, 2.4, R.red); p.set(hx + 1, hy + 11, R.red[4]); }
    // brazo de adelante: zarpa de piedra
    const sx = X + 4 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8.5, .8);
    manga(p, sx, sy, A, 3.4, R.body); p.ell(A.hx + 1, A.hy, 3.6, 3.4, R.body);
    for (let k = -1; k <= 1; k++) p.set(A.hx + 3, A.hy + k * 1.5, R.dk[1]);
    p.cap(A.hx - 3, A.hy - 4, A.hx - 1, A.hy - 4, 1.2, R.mane); // mechón en la muñeca
    if (q.an === 'strike') {
      if (un) {
        p.line(A.hx + 6, A.hy - 7, A.hx + 10, A.hy, R.mane[4]);
        p.line(A.hx + 10, A.hy, A.hx + 6, A.hy + 7, R.mane[4]);
      } else for (let k = -1; k <= 1; k++) p.line(A.hx + 5, A.hy + k * 2, A.hx + 12, A.hy + k * 3 - 2, R.mane[4]);
    }
    if (casting(q)) orb(p, A.hx + 4, A.hy - 5, un ? ramp('#c8b8ff') : ramp('#a8ffd0'), 2); };
  C.komaa = (p, q) => koma(p, q, false);
  C.komaun = (p, q) => koma(p, q, true);

  // ------------------------------------------------------------------ HŌŌ: fénix rojo con cresta de fuego, alas doradas, plumas de cola y la Pluma del Sol
  C.fenix = (p, q) => { const R = { red: ramp('#e8483a'), dred: ramp('#b02a2e'), org: ramp('#f6922e'), yel: ramp('#ffd04a'), bel: ramp('#ffd27a'), beak: ramp('#f2b030'), leg: ramp('#f08a2a'), wht: ramp('#fff8e8'), fire: ramp('#ffe27a') };
    q = poseFight(q, 'fenix');
    const X = GX, G = GY, b = q.bob, l = q.lean || 0, s = q.step || 0, sw = q.sway || 0, fl = Math.sin(sw) * 1.5;
    // plumas de la cola (abanico)
    for (let k = 0; k < 5; k++) { const an = Math.PI * .72 + k * .2 + Math.sin(sw + k) * .04; const ln = 15 + (k % 2) * 4; const ex = X - 5 + l * .3 + Math.cos(an) * ln, ey = G - 12 + b + Math.sin(an) * ln * .6 - k * 2.5;
      p.cap(X - 5 + l * .3, G - 12 + b, ex, ey, 1.4, k % 2 ? R.org : R.red, { r1: 2.6 }); p.ell(ex, ey, 2.4, 2.4, R.yel); p.set(ex, ey, R.red[3]); }
    // ala de atrás
    const op = q.an === 'strike' ? 5 : q.an === 'follow' ? 3 : casting(q) ? 5 : 0;
    for (let k = 0; k < 4; k++) p.cap(X - 3 + l, G - 26 + b, X - 18 + l - op + k * 2, G - 34 + b - fl - op + k * 5, 2.4 - k * .2, k % 2 ? R.yel : R.org, { r1: 1 });
    // pierna de atrás
    p.line(X - 2 + l * .3, G - 12 + b, X - 3 - s * 4, G - 3, R.leg[3], 2); p.line(X - 6 - s * 4, G - 1, X - 0 - s * 4, G - 1, R.leg[2], 1); p.line(X - 3 - s * 4, G - 3, X - 6 - s * 4, G - 1, R.leg[2]); p.line(X - 3 - s * 4, G - 3, X - 0 - s * 4, G - 1, R.leg[2]);
    // cuerpo
    p.ell(X + 1 + l * .8, G - 20 + b, 8.5, 10, R.red); p.ell(X + 3 + l * .9, G - 18 + b, 4.5, 7, R.bel);
    for (let j = 0; j < 3; j++) p.line(X + 1 + l * .9, G - 22 + j * 3 + b, X + 5 + l * .9, G - 21 + j * 3 + b, R.bel[2]);
    // pierna de adelante con garras
    p.line(X + 3 + l * .3, G - 12 + b, X + 4 + s * 4, G - 3, R.leg[3], 2); p.line(X + 4 + s * 4, G - 3, X + 8 + s * 4, G - 1, R.leg[2]); p.line(X + 4 + s * 4, G - 3, X + 1 + s * 4, G - 1, R.leg[2]); p.line(X + 4 + s * 4, G - 3, X + 5 + s * 4, G - 1, R.leg[2]);
    // cabeza
    const hx = X + 2 + l, hy = G - 38 + b;
    // cresta de fuego (se mece)
    for (let k = 0; k < 6; k++) { const an = -2.5 + k * .28 + Math.sin(sw + k * .6) * .06; const ln = 9 + (k % 3) * 3; p.cap(hx - 1, hy - 5, hx - 1 + Math.cos(an) * ln, hy - 5 + Math.sin(an) * ln, 1.8, k % 2 ? R.yel : R.org, { r1: .7 }); }
    p.ell(hx, hy + 1, 10.5, 9.5, [59, 27, 63], { flat: 1 });
    p.ell(hx, hy, 10.5, 9.5, R.red);
    mechon(p, hx, hy, R.red);
    // plumas de mejilla
    p.poly([[hx - 8, hy], [hx - 14, hy + 2], [hx - 8, hy + 5]], R.org); p.poly([[hx - 8, hy - 4], [hx - 13, hy - 4], [hx - 8, hy]], R.yel);
    // ojos con pestañas
    eye(p, hx + 1, hy - 2, q.face); eye(p, hx + 6, hy - 2, q.face);
    if (!q.face) { p.set(hx + 2, hy - 3, EYE); p.set(hx + 3, hy - 4, EYE); p.set(hx + 7, hy - 3, EYE); p.set(hx + 8, hy - 4, EYE); }
    blush(p, hx - 2, hy + 3);
    // pico
    p.poly([[hx + 4, hy + 1], [hx + 12, hy + 3], [hx + 4, hy + 6]], R.beak); p.line(hx + 5, hy + 3, hx + 10, hy + 3, R.beak[1]);
    if (q.face === 2) p.set(hx + 6, hy + 4, [200, 60, 70]);
    // ala de adelante que sostiene la Pluma del Sol
    const sx = X + 3 + l, sy = G - 25 + b, A = armOf(q, sx, sy, 8, .9); const [ux, uy] = dirp(A.ba, 1);
    const tx = A.hx + ux * 13, ty = A.hy + uy * 13;
    p.cap(A.hx, A.hy, tx, ty, .9, R.yel, { r1: 2.6 }); p.cap(A.hx + ux * 5, A.hy + uy * 5, tx, ty, .6, R.org, { r1: 1.6 }); p.set(tx, ty, R.wht[4]);
    manga(p, sx, sy, A, 3, R.red); for (let k = 0; k < 3; k++) p.cap(A.hx, A.hy, A.hx - 3 - k * 2, A.hy + 4 + k, 1.4, k % 2 ? R.yel : R.org, { r1: .6 });
    p.ell(A.hx, A.hy, 2.4, 2.2, R.org);
    if (q.an === 'strike' || q.an === 'follow') {
      p.cap(tx - 7, ty + 7, tx + 4, ty + 3, 1.3, R.org, { r1: .45 });
      spark(p, tx + 3, ty - 3, R.yel[4]);
    }
    if (casting(q)) orb(p, tx, ty, R.fire, 2.2); };

  // ------------------------------------------------------------------ datos para la pelea
  // stats base (los mismos de rpg-historia.js) y 4 poderes de inicio (X, Y, A, B): 3 de nivel bajo + su primer definitivo
  const HSTAT = {
    tengu: { n: 'Kurogane', hp: 98, atk: 21, def: 10, mag: 15, spd: 16 }, kappa: { n: 'Kawatarō', hp: 112, atk: 13, def: 13, mag: 19, spd: 10 },
    kitsune: { n: 'Hoshi', hp: 86, atk: 10, def: 8, mag: 24, spd: 15 }, geisha: { n: 'Kiyo', hp: 92, atk: 14, def: 9, mag: 20, spd: 14 },
    neko: { n: 'Tama', hp: 94, atk: 23, def: 9, mag: 10, spd: 19 }, raijin: { n: 'Raijin', hp: 118, atk: 16, def: 12, mag: 23, spd: 11 },
    ryu: { n: 'Ryūjin', hp: 140, atk: 18, def: 15, mag: 22, spd: 12 }, kodama: { n: 'Kodama', hp: 92, atk: 8, def: 10, mag: 21, spd: 13 },
    komaa: { n: 'A', hp: 140, atk: 19, def: 18, mag: 8, spd: 9 }, komaun: { n: 'Un', hp: 140, atk: 20, def: 17, mag: 8, spd: 9 },
    fenix: { n: 'Hōō', hp: 120, atk: 16, def: 12, mag: 25, spd: 15 } };
  const HSLOTS = {
    tengu: ['pluma', 'kurama', 'torbellino', 'tormenta'], kappa: ['chorro', 'cura', 'ola', 'granola'], kitsune: ['kitsunebi', 'espejismo', 'farolillos', 'kyubi'],
    geisha: ['abanico', 'sakura', 'kanzashi', 'danzacerezo'], neko: ['garra', 'sombra', 'kunai', 'nekomata'], raijin: ['rayo', 'trueno', 'taiko', 'raijintaiko'],
    ryu: ['marea', 'perla', 'tortuga', 'ryugu'], kodama: ['savia', 'eco', 'raices', 'bosque'], komaa: ['rugido', 'zarpa', 'bola', 'aun'],
    komaun: ['escudo', 'mordida', 'silencio', 'unun'], fenix: ['alas', 'renacer', 'ceniza', 'hoo'] };
  // recorte del retrato (cabeza) en el cuadro de reposo: esquina [x, y] de 26×24
  const PORT = { tengu: [GX - 10, GY - 52], kappa: [GX - 9, GY - 52], kitsune: [GX - 10, GY - 54], geisha: [GX - 10, GY - 53], neko: [GX - 10, GY - 53],
    raijin: [GX - 10, GY - 53], ryu: [GX - 9, GY - 52], kodama: [GX - 10, GY - 53], komaa: [GX - 10, GY - 51], komaun: [GX - 10, GY - 52], fenix: [GX - 10, GY - 52] };
  const basePortrait = E.portraitOf;
  E.portraitOf = (id) => { if (!PORT[id]) return basePortrait(id); const s = E.sprite(id).idle[0].cv; const c = document.createElement('canvas'); c.width = 26; c.height = 24; c.getContext('2d').drawImage(s, PORT[id][0], PORT[id][1], 26, 24, 0, 0, 26, 24); return c; };
  // magos y sanadores pegan con su magia: en la pelea el ataque es el mayor de atk y mag
  for (const k in HSTAT) HSTAT[k].atk = Math.max(HSTAT[k].atk, HSTAT[k].mag);
  E.HSTAT = Object.assign(E.HSTAT || {}, HSTAT); E.HSLOTS = Object.assign(E.HSLOTS || {}, HSLOTS);
  E.HEROES_PX = ['kaito', 'zumian', 'ino', 'tengu', 'kappa', 'kitsune', 'geisha', 'neko', 'raijin', 'ryu', 'kodama', 'komaa', 'komaun', 'fenix'];
  E._C = C;
})();

// ------------------------------------------------------------------ iconos de los poderes de los 11 héroes (pixel art 20×20, sin emojis)
// rpg-pixel-pelea.js los usa con E.ICONX[fx](p, R) cuando su icono no está en su lista. R = rampa del color de la clase (o dorado si es definitivo).
(function () {
  const E = window.K && K.rpgPx; if (!E) return; const { ramp } = E;
  const W = ramp('#f6f2ea'), Gd = ramp('#f0c04a'), Bl = ramp('#5ab8f0'), Gr = ramp('#6cc04a'), Rd = ramp('#e2443a'), Or = ramp('#ff9a3a'), Yl = ramp('#ffe04a'), St = ramp('#d4dceb'), Dk = ramp('#3a3440'), Pk = ramp('#ff9ab8'), Wd = ramp('#8a5a32'), Pu = ramp('#a070e0'), Sn = ramp('#b8b4ac');
  const D = {
    drop: (p, R) => { p.ell(10, 12, 5.5, 5.5, Bl); p.poly([[5, 11], [15, 11], [10, 2]], Bl); p.set(8, 10, [255, 255, 255]); p.set(8, 11, Bl[4]); },
    heart: (p, R) => { p.ell(7, 8, 4, 4, Gr); p.ell(13, 8, 4, 4, Gr); p.poly([[3, 9], [17, 9], [10, 17]], Gr); p.line(9, 6, 11, 6, Gr[4]); p.rr(9, 6, 2, 7, 0, W[4], { flat: 1 }); p.rr(6.5, 8.5, 7, 2, 0, W[4], { flat: 1 }); },
    flame: (p, R, c) => { const F = c || Or; p.ell(10, 13, 5.5, 5, F); p.poly([[4.5, 12], [15.5, 12], [12, 2], [10, 6], [7, 3]], F); p.ell(10, 14, 2.8, 2.6, Yl); p.set(9, 13, [255, 255, 255]); },
    bolt: (p) => { p.poly([[11, 1], [4, 11], [9, 11], [7, 19], [16, 8], [11, 8], [14, 1]], Yl); p.line(11, 3, 7, 10, Yl[4]); },
    swirl: (p, R) => { for (let a = 0; a < 12; a += .12) { const r = 1 + a * .7; p.set(10 + Math.cos(a) * r, 10 + Math.sin(a) * r * .8, a > 8 ? R[4] : R[3]); p.set(10 + Math.cos(a) * r, 11 + Math.sin(a) * r * .8, R[2]); } },
    feather: (p, R) => { p.cap(4, 17, 15, 3, 1, Dk, { r1: 3.2 }); p.line(4, 17, 15, 3, Dk[4]); for (let i = 0; i < 4; i++) p.line(8 + i * 2, 12 - i * 2.5, 12 + i * 2, 13 - i * 2.5, Dk[1]); },
    fan: (p, R) => { for (let k = 0; k < 9; k++) { const a = -2.8 + k * .3; p.line(10, 16, 10 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, k % 2 ? Gd[3] : Gd[2], 2); } for (let k = 0; k < 9; k++) { const a = -2.8 + k * .3; p.set(10 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, Rd[3]); } p.ell(10, 16, 1.5, 1.5, Rd); },
    petal: (p) => { for (let k = 0; k < 5; k++) { const a = k * 1.256 - 1.57; p.ell(10 + Math.cos(a) * 4.5, 10 + Math.sin(a) * 4.5, 3.4, 3.4, Pk); } p.ell(10, 10, 2, 2, Gd); },
    note: (p, R) => { p.ell(6, 15, 3, 2.4, R); p.ell(14, 13, 3, 2.4, R); p.line(8, 15, 8, 4, R[1], 2); p.line(16, 13, 16, 2, R[1], 2); p.line(8, 4, 16, 2, R[1], 2); p.line(8, 6, 16, 4, R[1], 2); },
    drum: (p) => { p.rr(3, 6, 14, 10, 3, Rd); p.ell(10, 6, 7, 2.6, W); for (let i = 0; i < 4; i++) p.set(4 + i * 4, 11, Gd[4]); p.line(14, 1, 9, 6, Wd[3], 2); },
    pearl: (p) => { p.ell(10, 10, 7, 7, ramp('#bfe8ff')); p.ell(8, 8, 2, 2, W[4], { flat: 1 }); for (let a = 0; a < 6.3; a += .5) p.set(10 + Math.cos(a) * 8.6, 10 + Math.sin(a) * 8.6, Bl[4]); },
    claw: (p, R) => { for (let i = 0; i < 3; i++) { p.line(5 + i * 4, 2, 2 + i * 4, 17, St[3], 2); p.line(6 + i * 4, 2, 3 + i * 4, 16, St[4]); } },
    kunai: (p) => { p.poly([[13, 2], [17, 6], [8, 13], [7, 12]], St); p.line(15, 4, 8, 12, St[4]); p.line(8, 13, 4, 17, Dk[3], 2); p.ell(3, 18, 1.6, 1.6, Gd, { clip: (x, y) => Math.hypot(x + .5 - 3, y + .5 - 18) > .7 }); },
    leaf: (p) => { p.poly([[3, 17], [6, 6], [17, 2], [14, 13]], Gr); p.line(3, 17, 15, 4, Gr[1]); for (let i = 0; i < 3; i++) p.line(6 + i * 3, 14 - i * 3, 9 + i * 3, 15 - i * 3.5, Gr[1]); },
    star: (p, R) => { for (let k = 0; k < 5; k++) { const a = k * 1.256 - 1.57; p.poly([[10, 10], [10 + Math.cos(a - .5) * 4, 10 + Math.sin(a - .5) * 4], [10 + Math.cos(a) * 9, 10 + Math.sin(a) * 9], [10 + Math.cos(a + .5) * 4, 10 + Math.sin(a + .5) * 4]], R); } p.ell(10, 10, 2, 2, R[4], { flat: 1 }); },
    paw: (p) => { p.ell(10, 13, 5, 4.4, Sn); for (const [x, y] of [[4, 7], [8, 4], [12, 4], [16, 7]]) p.ell(x, y, 2.2, 2.4, Sn); },
    ball: (p) => { p.ell(10, 10, 7, 7, Sn); for (let a = 0; a < 6.3; a += .8) p.cap(10, 10, 10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, .5, Sn[1], { flat: 1 }); p.ell(8, 8, 1.4, 1.4, Sn[4], { flat: 1 }); },
    shield: (p, R) => { p.poly([[4, 3], [16, 3], [16, 10], [10, 18], [4, 10]], R); p.line(10, 5, 10, 14, R[4]); p.line(6, 8, 14, 8, R[4]); },
    moon: (p) => { p.ell(10, 10, 7.5, 7.5, Yl, { clip: (x, y) => Math.hypot(x + .5 - 13.5, y + .5 - 7) > 6 }); },
    smoke: (p) => { p.ell(7, 12, 4.5, 4, Sn); p.ell(13, 11, 5, 4.4, Sn); p.ell(10, 7, 4, 3.6, Sn); p.ell(10, 14, 6, 3, Sn); },
    fang: (p) => { p.ell(10, 7, 8, 4, Rd, { clip: (x, y) => y < 8 }); p.poly([[4, 6], [7, 6], [5.5, 13]], W); p.poly([[13, 6], [16, 6], [14.5, 13]], W); p.ell(10, 15, 8, 3, Rd, { clip: (x, y) => y > 14 }); },
    wave: (p) => { for (let x = 1; x < 19; x++) { const y = 11 + Math.sin(x * .6) * 2.5; for (let j = y; j < 18; j++) p.set(x, j, j - y < 1.5 ? W[4] : Bl[j - y < 3 ? 4 : 3]); } p.ell(14, 6, 3.4, 3.4, Bl, { clip: (x, y) => Math.hypot(x + .5 - 12.5, y + .5 - 7.5) > 2.2 }); },
    bell: (p) => { p.ell(10, 11, 6, 6, Gd); p.line(5, 12, 15, 12, Gd[1]); p.rr(9, 13, 2, 3, 0, Dk[2], { flat: 1 }); p.rr(8, 2, 4, 3, 1, Rd); },
    roots: (p) => { p.line(10, 2, 10, 10, Wd[3], 2); for (const d of [-1, 0, 1]) { p.line(10, 10, 10 + d * 7, 18, Wd[2], 2); } p.ell(10, 3, 4, 2.4, Gr); },
    sun: (p) => { for (let k = 0; k < 8; k++) { const a = k * .785; p.line(10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 10 + Math.cos(a) * 9.5, 10 + Math.sin(a) * 9.5, Or[4], 2); } p.ell(10, 10, 5, 5, Yl); },
    wing: (p) => { for (let k = 0; k < 5; k++) p.cap(3, 15, 9 + k * 2.2, 2 + k * 3, 1.8, k % 2 ? Yl : Or, { r1: .8 }); },
    mirror: (p, R) => { p.ell(10, 10, 6.5, 7.5, R, { clip: (x, y) => Math.hypot((x + .5 - 10) / 6.5, (y + .5 - 10) / 7.5) > .62 }); p.ell(7, 10, 2.6, 4, R[4], { flat: 1 }); p.ell(13, 10, 2.6, 4, R[2], { flat: 1 }); },
    tails: (p) => { for (let k = 0; k < 5; k++) { const a = -2.6 + k * .4; p.cap(10, 17, 10 + Math.cos(a) * 9, 17 + Math.sin(a) * 11, 2.2, k % 2 ? Or : W, { r1: 1.2 }); } },
    turtle: (p) => { p.ell(10, 11, 8, 6, Gr); for (const [x, y] of [[7, 10], [13, 10], [10, 13], [10, 8]]) p.ell(x, y, 2, 1.6, Gr[1], { flat: 1 }); p.ell(18, 11, 2, 2, Gr); },
    koi: (p) => { p.ell(9, 10, 6.5, 3.6, Or); p.poly([[14, 10], [19, 6], [19, 14]], Or); p.set(5, 9, Dk[0]); p.ell(9, 9, 2, 1.4, W[4], { flat: 1 }); },
    stone: (p) => { p.poly([[3, 16], [5, 6], [11, 2], [17, 7], [17, 16]], Sn); p.line(6, 10, 11, 7, Sn[1]); p.line(11, 7, 13, 12, Sn[1]); },
    eye: (p, R) => { p.ell(10, 10, 8, 4.4, W); p.ell(10, 10, 3, 3, R); p.ell(10, 10, 1.4, 1.4, Dk[0], { flat: 1 }); },
    hush: (p) => { p.ell(10, 10, 7, 7, Rd, { clip: (x, y) => Math.hypot(x + .5 - 10, y + .5 - 10) > 5.2 }); p.line(5, 15, 15, 5, Rd[3], 2); },
    gate: (p) => { p.rr(4, 6, 2, 13, 0, Rd[3], { flat: 1 }); p.rr(14, 6, 2, 13, 0, Rd[3], { flat: 1 }); p.rr(2, 4, 16, 2, 0, Dk[2], { flat: 1 }); p.rr(3, 8, 14, 2, 0, Rd[3], { flat: 1 }); },
    tree: (p) => { p.rr(9, 12, 3, 7, 0, Wd[3], { flat: 1 }); p.ell(10, 8, 7, 6, Gr); p.ell(7, 6, 2, 1.6, Gr[4], { flat: 1 }); },
    house: (p) => { p.poly([[1, 9], [10, 2], [19, 9]], Rd); p.rr(4, 9, 12, 9, 0, Gd[3], { flat: 1 }); p.rr(8, 12, 4, 6, 0, Rd[1], { flat: 1 }); },
    lion: (p) => { for (let a = 0; a < 6.3; a += .6) p.ell(10 + Math.cos(a) * 6, 10 + Math.sin(a) * 6, 2.6, 2.6, Or); p.ell(10, 10, 5, 5, Gd); p.set(8, 9, Dk[0]); p.set(12, 9, Dk[0]); p.line(9, 12, 11, 12, Dk[0]); },
    cat: (p) => { p.ell(10, 12, 7, 6, W); p.poly([[3, 9], [4, 2], [8, 7]], W); p.poly([[12, 7], [16, 2], [17, 9]], W); p.set(7, 11, Dk[0]); p.set(13, 11, Dk[0]); p.set(10, 13, Pk[2]); },
    box: (p) => { p.rr(3, 7, 14, 11, 1, Rd); p.rr(2, 5, 16, 4, 1, Rd); p.line(10, 5, 10, 18, Gd[3], 2); p.line(2, 12, 18, 12, Gd[3]); }
  };
  // poder → dibujo (los 11 héroes, también los definitivos)
  const MAP = {
    feather: 'feather', gust: 'swirl', tornado: 'swirl', pride: 'star', staff: 'stone', wings: 'feather', storm: 'swirl', crows: 'feather', skydive: 'feather', daitengu: 'fan',
    water: 'drop', heal: 'heart', wave: 'wave', rain: 'drop', cucumber: 'leaf', dish: 'drop', river: 'wave', spring: 'heart', riverking: 'wave', healmist: 'heart',
    foxfire: 'flame', mirage: 'mirror', lanterns: 'flame', leaf: 'leaf', bluefire: 'flameB', tails: 'tails', kyubi: 'tails', foxwedding: 'flame', foxmoon: 'moon', torii: 'gate',
    fan: 'fan', sakura: 'petal', pin: 'kunai', parasol: 'shield', music: 'note', step: 'petal', cherrydance: 'petal', kabuki: 'fan', moondance: 'moon', hanami: 'petal',
    claw: 'claw', shadowstep: 'smoke', kunai: 'kunai', steal: 'kunai', claws: 'claw', smoke: 'smoke', nekomata: 'cat', newmoon: 'moon', cats: 'cat', maneki: 'cat',
    bolt: 'bolt', thunder: 'bolt', drum: 'drum', sparks: 'bolt', cloud: 'smoke', fury: 'star', drums: 'drum', fujin: 'swirl', boltspear: 'bolt', eternal: 'bolt',
    tide: 'wave', pearl: 'pearl', turtle: 'turtle', scales: 'shield', whirlpool: 'swirl', koi: 'koi', palace: 'house', tsunami: 'wave', bluedragon: 'pearl', box: 'box',
    sap: 'heart', echo: 'note', roots: 'roots', seed: 'leaf', moss: 'heart', bell: 'bell', forest: 'tree', spirits: 'tree', cedar: 'tree', spring2: 'petal',
    roar: 'lion', stonepaw: 'paw', ball: 'ball', guard: 'shield', leap: 'paw', mane: 'flame', aun: 'lion', gate: 'gate', goldlion: 'lion', liondance: 'lion',
    shield: 'shield', bite: 'fang', hush: 'hush', stoneskin: 'stone', bash: 'paw', watch: 'eye', lastbreath: 'lion', stonewall: 'stone', lionquake: 'stone', nightlion: 'moon',
    firewing: 'wing', revive: 'heart', ash: 'heart', sunray: 'sun', plumes: 'wing', inner: 'flame', phoenix: 'wing', dawn: 'sun', noon: 'sun', eternalfire: 'flame' };
  D.flameB = (p, R) => D.flame(p, R, ramp('#5ab8ff'));
  E.ICONX = E.ICONX || {}; for (const fx in MAP) if (!E.ICONX[fx]) E.ICONX[fx] = D[MAP[fx]];
})();
