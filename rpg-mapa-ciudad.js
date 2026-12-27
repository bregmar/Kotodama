// Kotodama RPG · ciudad de Gion a escala normal (pedido de Mario 2026-12-20).
// El héroe entra por la gran puerta roja y recorre la calle de machiya, la plaza con el cerezo gigante,
// el estanque de koi con su puente rojo y el templo: torii, faroles de piedra, komainu, fuente de purificar,
// incensario con humo, sala principal, pagoda de cinco pisos y campanario. Todo pintado con K.rpgPx.Px.
(function () {
  const K = window.K || (window.K = {}); K.rpgMapa = K.rpgMapa || {}; K.rpgMapa.towns = K.rpgMapa.towns || {};
  // Kit compartido de arte y gente de ciudad (lo usan Gion, Hoshimura, Asakusa y los templos).
  let KIT = null;
  K.rpgMapa.kit = (E) => { if (KIT) return KIT;
    const { H, mkSpr, ramp, roof, SX } = E; const { HX, mix, clamp, bay, hash, sr, fbm, inPoly, rnd } = H;
    // ---------------------------------------------------------------- arte grande
    const bigTree = E.ART.arbol;
    const bigCedar = E.ART.cedro;
    const willow = seed => mkSpr(130,170,p => {
      const r=sr(seed*83+2), R=['#113545','#135046','#327c48','#639845','#abc544','#d1d953'].map(HX);
      p.cap(66,165,60,88,7,ramp('#64343a'),{r1:4});
      p.cap(60,93,71,39,5,ramp('#64343a'),{r1:3});
      p.cap(61,79,35,51,4,ramp('#64343a'),{r1:1.3});
      p.cap(63,78,99,46,4,ramp('#64343a'),{r1:1.3});
      for (let i=0;i<49;i++) {
        const x0=10+r()*109, y0=16+r()*12+Math.abs(x0-65)*.42, largo=59+r()*51;
        p.ell(x0,y0+11,8,12,ramp('#568f3b'));
        for (let j=0;j<largo;j++) {
          const x=x0+Math.sin(j*.065+i)*3, y=y0+j;
          const k=clamp(Math.floor(1+r()*2+(115-j)*.018),1,4);
          p.set(x,y,R[k-1]);
          if (j%3===1) p.line(x,y,x+(j%2 ? 2 : -2),y+3,R[k],2);
          if (j%5===0) p.line(x-2,y,x,y+1,R[k+1]);
        }
      }
    },{cb:132,k:.34});
    // ---------------------------------------------------------------- piezas del templo
    const TILE = ramp('#4a5068'), TILEG = ramp('#4e6a6a'), RED = ramp('#d0402e'), DRED = ramp('#9a2a26'), WOOD = ramp('#6a4232'), DK = ramp('#2a2236'), GOLD = ramp('#e8b84a'), WALL = ramp('#f2ece0'), STONE = ramp('#aaa59a'), PAPER = HX('#f6efdc'), BRZ = ramp('#5a8a7a');
    const bigRoof = (p, cx, y, w, h, R, o = {}) => { const pts = roof(p, cx, y, w, h, R, Object.assign({ col: 4 }, o)); for (let j = Math.floor(y + 3); j < y + h - 2; j += 6) for (let i = Math.floor(cx - w / 2); i < cx + w / 2; i++) if (inPoly(pts, i + .5, j + .5)) p.set(i, j, R[1]); // hiladas de tejas
      p.line(cx - w / 2 + 2, y + h, cx + w / 2 - 2, y + h, R[4]); for (let i = Math.floor(cx - w / 2 + h * .3); i < cx + w / 2 - h * .3; i++) p.set(i, y + h + 1, DK[0]); return pts; };
    const brackets = (p, x0, x1, y) => { for (let x = x0; x < x1; x += 7) { p.rr(x, y, 5, 4, 0, GOLD[2], { flat: 1 }); p.rr(x + 1, y + 4, 3, 3, 0, ramp('#3a7a6a')[3], { flat: 1 }); p.set(x + 2, y + 1, GOLD[4]); } };
    const leafT = (p, R, r) => { for (let i = 0; i < 160; i++) { const x = Math.floor(r() * 56), y = Math.floor(r() * 34); if (!p.a(x, y) || !p.a(x + 1, y + 1)) continue; const l = (20 - x) * .3 + (10 - y) * .9 + (r() - .5) * 8; if (l > 5) p.set(x, y, R[4]); else if (l < -6) { p.set(x, y, R[1]); p.set(x + 1, y, R[1]); } } };
    const ART = {
      hondo() { const w = 420, h = 290, cx = 210; return mkSpr(w, h, (p) => {
        // plataforma de piedra y escalinata
        for (let y = h - 46; y < h - 2; y++) for (let x = 14; x < w - 14; x++) { const row = Math.floor((y - (h - 46)) / 11), off = row % 2 ? 0 : 14; const bx = (x + off) % 28; let c = STONE[bx < 1 || (y - (h - 46)) % 11 === 0 ? 1 : hash(Math.floor((x + off) / 28), row) > .5 ? 3 : 2]; if ((y - (h - 46)) % 11 === 1) c = STONE[4]; p.set(x, y, c); }
        for (let s2 = 0; s2 < 6; s2++) p.rr(cx - 70 - s2 * 3, h - 46 + s2 * 7, 140 + s2 * 6, 7, 0, STONE, {});
        // veranda de madera y barandal rojo
        p.rr(26, h - 64, w - 52, 18, 0, WOOD); for (let x = 30; x < w - 30; x += 6) p.line(x, h - 63, x, h - 48, WOOD[2]); p.rr(26, h - 70, w - 52, 4, 1, RED); for (let x = 30; x < w - 30; x += 16) if (Math.abs(x - cx) > 64) p.rr(x, h - 70, 3, 10, 0, RED[2], { flat: 1 });
        // cuerpo: pilares, puertas de celosía con papel
        p.rr(34, 112, w - 68, h - 178, 0, WOOD[1], { flat: 1 }); const bays = 7, bw = (w - 68) / bays;
        for (let i = 0; i < bays; i++) { const x0 = 34 + i * bw; if (i === 3) { p.rr(x0 + 6, 120, bw - 12, h - 192, 0, DK[0], { flat: 1 }); for (let k = 0; k < 4; k++) p.rr(x0 + 10 + k * (bw - 20) / 4, 130, (bw - 24) / 4, h - 210, 0, mix(GOLD[3], WOOD[2], .55), { flat: 1 }); continue; }
          for (let y = 122; y < h - 76; y++) for (let x = Math.floor(x0 + 7); x < x0 + bw - 6; x++) { const gx = (x - x0) % 7, gy = (y - 122) % 7; p.set(x, y, gx === 0 || gy === 0 ? WOOD[2] : (y > h - 110 ? WOOD[3] : PAPER)); } p.rr(x0 + 6, h - 112, bw - 12, 2, 0, GOLD[3], { flat: 1 }); }
        for (let i = 0; i <= bays; i++) { const x = 34 + i * bw - 5; p.rr(x, 104, 10, h - 168, 1, RED); p.rr(x - 1, h - 70, 12, 4, 0, DK[2], { flat: 1 }); p.rr(x - 1, 104, 12, 3, 0, GOLD[3], { flat: 1 }); }
        p.rr(34, 100, w - 68, 8, 0, RED[2], { flat: 1 }); brackets(p, 30, w - 30, 92);
        // techo grande (irimoya) y frontón dorado
        bigRoof(p, cx, 22, w + 4, 72, TILE, { ridge: TILE[1], sori: 16, top: .26 });
        p.poly([[cx - 64, 44], [cx + 64, 44], [cx, 6]], WALL); p.poly([[cx - 70, 46], [cx - 64, 46], [cx, 4], [cx + 64, 46], [cx + 70, 46], [cx, -2 + 2]], DK, {}); p.poly([[cx - 58, 42], [cx + 58, 42], [cx, 10]], mix(WOOD[3], WALL[3], .5).length ? ramp('#e8dcc0') : WALL);
        for (let k = 0; k < 6; k++) p.line(cx - 50 + k * 4, 40, cx - 2, 14 + k * 2, GOLD[2]); for (let k = 0; k < 6; k++) p.line(cx + 50 - k * 4, 40, cx + 2, 14 + k * 2, GOLD[2]); p.ell(cx, 30, 6, 6, GOLD); p.ell(cx, 30, 2.5, 2.5, DRED[2], { flat: 1 });
        p.rr(cx - 92, 12, 184, 6, 2, TILE); p.rr(cx - 100, 6, 16, 14, 3, DK); p.rr(cx + 84, 6, 16, 14, 3, DK); p.ell(cx - 92, 10, 3, 3, GOLD); p.ell(cx + 92, 10, 3, 3, GOLD);
        // cuerda sagrada (shimenawa) con papeles shide, campana y caja de ofrendas
        for (let x = cx - 60; x < cx + 60; x++) { const y = 112 + Math.sin((x - cx + 60) / 120 * Math.PI) * 9; p.set(x, y, HX('#e2c890')); p.set(x, y + 1, HX('#c8a868')); p.set(x, y + 2, HX('#a88848')); }
        [-42, -14, 14, 42].forEach(dx => { const x = cx + dx, y = 114 + Math.sin((dx + 60) / 120 * Math.PI) * 9; p.rr(x, y, 4, 3, 0, PAPER, { flat: 1 }); p.rr(x + 2, y + 3, 4, 3, 0, PAPER, { flat: 1 }); p.rr(x, y + 6, 4, 3, 0, PAPER, { flat: 1 }); });
        p.ell(cx, 128, 7, 7, GOLD); p.set(cx - 2, 125, GOLD[4]); p.rr(cx - 1, 135, 3, 40, 0, [210, 50, 50], { flat: 1 }); for (let y = 135; y < 175; y += 4) p.set(cx, y, [250, 240, 230]);
        p.rr(cx - 26, h - 86, 52, 18, 1, WOOD); for (let x = cx - 22; x < cx + 22; x += 4) p.line(x, h - 84, x, h - 80, WOOD[1]); p.rr(cx - 26, h - 74, 52, 3, 0, GOLD[3], { flat: 1 });
        // faroles colgados en los aleros
        [40, w - 40].forEach(x => { p.line(x, 94, x, 104, DK[1]); p.rr(x - 5, 104, 10, 14, 3, ramp('#e8e0c8')); p.rr(x - 5, 104, 10, 2, 0, DK[1], { flat: 1 }); p.rr(x - 5, 116, 10, 2, 0, DK[1], { flat: 1 }); }); }, { k: .6 }); },
      pagoda() { const w = 150, h = 420, cx = 75; return mkSpr(w, h, (p) => { p.rr(cx - 50, h - 22, 100, 20, 0, STONE); for (let s2 = 0; s2 < 3; s2++) p.rr(cx - 18 - s2 * 3, h - 22 + s2 * 6, 36 + s2 * 6, 6, 0, STONE);
        for (let f = 0; f < 5; f++) { const yb = h - 22 - f * 62, bw = 64 - f * 7, rw = 132 - f * 13; p.rr(cx - bw / 2, yb - 40, bw, 40, 0, WALL); for (let i = 0; i <= 4; i++) p.rr(cx - bw / 2 + i * (bw - 5) / 4, yb - 40, 5, 40, 0, RED); p.rr(cx - 8, yb - 32, 16, 26, 0, DK[1], { flat: 1 }); p.rr(cx - 6, yb - 30, 5, 22, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 }); p.rr(cx + 1, yb - 30, 5, 22, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 });
          p.rr(cx - bw / 2 - 6, yb - 6, bw + 12, 4, 0, RED[2], { flat: 1 }); for (let x = cx - bw / 2 - 4; x < cx + bw / 2 + 4; x += 5) p.rr(x, yb - 10, 2, 4, 0, RED, { flat: 1 }); brackets(p, cx - bw / 2 - 2, cx + bw / 2, yb - 46);
          bigRoof(p, cx, yb - 66, rw, 22, TILE, { sori: 9, top: .18 }); [-1, 1].forEach(sd => { const x = cx + sd * (rw / 2 - 3); p.line(x, yb - 48, x, yb - 40, DK[1]); p.rr(x - 1, yb - 40, 3, 4, 0, GOLD, {}); }); }
        // sōrin (aguja con nueve anillos)
        const ty = h - 22 - 5 * 62 + 0; p.rr(cx - 10, ty - 6, 20, 8, 2, BRZ); p.rr(cx - 2, ty - 74, 4, 70, 0, BRZ); for (let k = 0; k < 9; k++) p.ell(cx, ty - 14 - k * 6, 6, 2, BRZ); p.ell(cx, ty - 76, 5, 5, GOLD); for (let k = 0; k < 4; k++) p.line(cx, ty - 82 + k, cx + (k % 2 ? 5 : -5), ty - 86 + k, GOLD[3]); }, { k: .6 }); },
      shoro() { const w = 170, h = 210, cx = 85; return mkSpr(w, h, (p) => { p.rr(cx - 70, h - 30, 140, 28, 0, STONE); for (let x = cx - 68; x < cx + 68; x += 22) p.line(x, h - 30, x, h - 3, STONE[1]); p.line(cx - 70, h - 16, cx + 70, h - 16, STONE[1]);
        [cx - 56, cx + 50].forEach(x => p.rr(x, 64, 7, h - 94, 1, RED)); p.rr(cx - 60, 64, 120, 6, 0, RED[2], { flat: 1 }); brackets(p, cx - 60, cx + 60, 56);
        bigRoof(p, cx, 8, 170, 52, TILE, { ridge: TILE[1], sori: 14, top: .16 });
        // campana de bronce
        p.rr(cx - 2, 70, 4, 10, 0, DK); p.rr(cx - 22, 80, 44, 64, 12, BRZ); p.rr(cx - 24, 136, 48, 8, 3, BRZ); for (let k = 0; k < 4; k++) p.line(cx - 21, 92 + k * 12, cx + 21, 92 + k * 12, BRZ[1]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.ell(cx - 14 + i * 9, 84 + j * 4, 1.2, 1.2, BRZ[4], { flat: 1 }); p.ell(cx - 8, 122, 4, 4, GOLD); }, { k: .6 }); },
      torii() { const w = 260, h = 220, cx = 130; return mkSpr(w, h, (p) => { const KR = ramp('#2a2230');
        [cx - 88, cx + 82].forEach(x => { p.rr(x, 44, 12, h - 48, 2, RED); p.rr(x - 2, h - 18, 16, 16, 1, KR); p.line(x + 2, 46, x + 2, h - 20, RED[4]); });
        p.rr(cx - 108, 70, 216, 11, 2, RED); p.rr(cx - 104, 30, 208, 12, 2, RED);
        p.poly([[cx - 128, 14], [cx - 96, 24], [cx + 96, 24], [cx + 128, 14], [cx + 124, 26], [cx + 96, 32], [cx - 96, 32], [cx - 124, 26]], KR); p.line(cx - 96, 24, cx + 96, 24, KR[3]);
        p.rr(cx - 16, 38, 32, 34, 1, KR); p.rr(cx - 12, 42, 24, 26, 0, GOLD); p.rr(cx - 8, 45, 16, 21, 0, KR[1], { flat: 1 }); [[47, 0], [56, 1]].forEach(([y, k]) => { p.rr(cx - 5, y, 10, 1, 0, GOLD[4], { flat: 1 }); p.rr(cx - 1, y, 2, 7, 0, GOLD[4], { flat: 1 }); p.rr(cx - 5, y + 3, 10, 1, 0, GOLD[4], { flat: 1 }); if (k) { p.set(cx - 4, y + 5, GOLD[4]); p.set(cx + 3, y + 5, GOLD[4]); } }); }, { k: .6 }); },
      komainu(flip) { const S2 = ramp('#9a9a8e'); return mkSpr(56, 74, (p) => { p.rr(6, 50, 44, 22, 2, STONE); p.rr(4, 46, 48, 6, 1, STONE); const X = 28;
        p.ell(X - 2, 36, 13, 11, S2); p.cap(X + 8, 44, X + 10, 30, 4, S2); p.ell(X - 10, 44, 6, 5, S2); p.ell(X + 4, 20, 11, 10, S2); for (let k = 0; k < 7; k++) p.ell(X - 6 + (k % 4) * 4, 12 + (k / 4 | 0) * 18 + (k % 2) * 3, 3, 3, S2, { b: .2 }); p.ell(X - 13, 26, 5, 9, S2);
        p.ell(X + 12, 22, 5, 4, S2); p.set(X + 9, 17, DK[0]); p.set(X + 10, 17, DK[0]); p.set(X + 9, 16, [255, 255, 255]); if (flip) { p.rr(X + 10, 24, 6, 3, 0, DRED[1], { flat: 1 }); p.set(X + 11, 24, [240, 240, 230]); } else p.line(X + 10, 25, X + 15, 25, DK[1]);
        p.ell(X - 15, 30, 4, 6, S2, { b: .2 }); for (let k = 0; k < 3; k++) p.set(X - 16 + k, 26 + k * 2, S2[1]); p.ell(X + 10, 46, 4, 3, S2); p.ell(X + 13, 44, 3, 3, ramp('#b8b4a8')); }, { k: .6 }); },
      ishidoro() { return mkSpr(36, 86, (p) => { p.rr(6, 76, 24, 9, 1, STONE); p.rr(11, 66, 14, 11, 1, STONE); p.rr(14, 38, 8, 30, 1, STONE); p.rr(8, 34, 20, 6, 1, STONE); p.rr(9, 20, 18, 15, 1, STONE); p.rr(13, 23, 10, 9, 0, HX('#ffd27a'), { flat: 1 }); p.rr(15, 24, 6, 7, 0, HX('#fff2b8'), { flat: 1 }); p.poly([[2, 21], [34, 21], [30, 15], [18, 8], [6, 15]], STONE); p.set(2, 20, STONE[3]); p.set(34, 20, STONE[3]); p.ell(18, 6, 4, 4, STONE); p.set(18, 2, STONE[2]); }, { k: .6 }); },
      chozuya() { const w = 140, h = 130, cx = 70; return mkSpr(w, h, (p) => { [cx - 54, cx + 48].forEach(x => p.rr(x, 44, 6, h - 46, 1, WOOD)); bigRoof(p, cx, 8, 140, 40, TILEG, { ridge: TILEG[1], sori: 10 }); p.rr(cx - 56, 48, 112, 4, 0, WOOD[1], { flat: 1 });
        p.rr(cx - 40, h - 36, 80, 30, 3, STONE); p.rr(cx - 34, h - 34, 68, 10, 2, ramp('#3a88c8')); p.line(cx - 32, h - 33, cx + 30, h - 33, HX('#bfe8ff'));
        // dragón que echa agua
        p.ell(cx + 30, h - 50, 7, 6, BRZ); p.cap(cx + 30, h - 44, cx + 36, h - 36, 3, BRZ); p.poly([[cx + 22, h - 54], [cx + 26, h - 60], [cx + 28, h - 52]], BRZ); p.set(cx + 27, h - 52, GOLD[4]);
        // cucharones de bambú
        for (let k = 0; k < 4; k++) { const x = cx - 28 + k * 13; p.line(x, h - 38, x + 9, h - 42, HX('#c8b060')); p.rr(x + 8, h - 46, 5, 5, 1, ramp('#c8b060')); } }, { k: .6 }); },
      incienso() { return mkSpr(60, 70, (p) => { p.rr(14, 54, 32, 14, 2, STONE); p.ell(30, 44, 22, 9, BRZ); p.rr(10, 36, 40, 10, 3, BRZ); p.ell(30, 37, 18, 4, ramp('#8a7a6a')); for (let k = 0; k < 5; k++) p.line(22 + k * 4, 36, 22 + k * 4, 28, HX('#8a5a3a')); for (let k = 0; k < 5; k++) p.set(22 + k * 4, 27, HX('#ff9a4a')); [10, 50].forEach(x => p.cap(x, 44, x + (x < 30 ? -4 : 4), 36, 2, BRZ)); }, { k: .6 }); },
      ido() { return mkSpr(80, 92, (p) => { p.ell(40, 74, 28, 12, STONE); p.rr(12, 56, 56, 20, 6, STONE); p.ell(40, 57, 22, 7, DK[1], { flat: 1 }); p.ell(40, 58, 18, 5, ramp('#2a5a8a')[2], { flat: 1 }); [14, 62].forEach(x => p.rr(x, 14, 5, 46, 1, WOOD)); p.rr(10, 12, 60, 5, 1, WOOD); p.poly([[4, 14], [76, 14], [64, 2], [16, 2]], ramp('#8a7050')); p.ell(40, 20, 4, 4, WOOD[1], { flat: 1 }); p.line(40, 24, 40, 40, HX('#d8c090')); p.rr(34, 40, 12, 10, 2, WOOD); }, { k: .6 }); },
      // casa de comerciante (machiya) de dos pisos
      machiya(seed, o = {}) {
        const w = 220, h = 190;
        const fabric = ART.norenSpr(o.noren || '#2e4a8a', seed % 2);
        const lamp = ART.chochin(seed % 3 === 2 ? '#e0402e' : '#f5c478');
        const house = mkSpr(w, h, (p) => {
        p.rr(8, 64, w - 16, h - 66, 0, WOOD[1], { flat: 1 });
        // segundo piso: pared de estuco con ventanas de rejilla mushiko
        p.rr(14, 46, w - 28, 44, 0, WALL); for (let k = 0; k < 3; k++) { const x = 30 + k * 60; p.rr(x, 56, 40, 22, 2, WALL[2], { flat: 1 }); for (let i = 0; i < 6; i++) p.rr(x + 3 + i * 6.4, 58, 3, 18, 0, WALL[4], { flat: 1 }); }
        bigRoof(p, w / 2, 10, w + 8, 40, TILE, { ridge: TILE[1], sori: 6, top: .44 }); bigRoof(p, w / 2, 86, w + 4, 20, TILE, { sori: 4, top: .48 });
        // planta baja: celosía koshi y puerta con noren
        for (let y = 108; y < h - 4; y++) for (let x = 14; x < w - 14; x++) { if (x > w / 2 - 34 && x < w / 2 + 34) continue; p.set(x, y, (x % 4 === 0) ? WOOD[3] : WOOD[1]); }
        // Papel iluminado tras los listones de madera. El color de cada
        // ventana cambia según la tienda, con sombra debajo del alero.
        for (const x of [17, 147]) {
          const warm = (seed + x) % 3;
          const paper = [HX('#ffdf91'), HX('#ffbc69'), HX('#ffeca9')][warm];
          p.rr(x, 114, 56, 48, 0, DK[0], { flat: 1 });
          for (let i = 0; i < 9; i++) {
            const xx = x + i * 6 + 2;
            for (let j = 0; j < 4; j++) {
              const shade = [.48, .22, .04, .16][j] + Math.abs(i - 4) * .05;
              p.rr(xx, 116 + j * 11, 4, 10, 0, mix(paper, HX('#a34237'), shade), { flat: 1 });
            }
          }
          p.rr(x - 1, 161, 58, 4, 0, WOOD);
          p.line(x, 161, x + 56, 161, HX('#d48a50'));
        }
        p.rr(w / 2 - 34, 108, 68, h - 112, 0, DK[0], { flat: 1 }); p.rr(w / 2 - 30, h - 30, 60, 26, 0, mix(HX('#ffd27a'), WOOD[2], .5), { flat: 1 });
        p.rr(14, h - 6, w - 28, 4, 0, STONE, {}); p.rr(w / 2 - 36, 106, 72, 4, 0, WOOD, {});
        if (o.kanban) { p.rr(w / 2 - 40, 40, 80, 18, 1, WOOD); p.rr(w / 2 - 37, 43, 74, 12, 0, mix(WOOD[3], GOLD[3], .3), { flat: 1 }); for (let k = 0; k < 4; k++) p.rr(w / 2 - 30 + k * 16, 45, 9, 8, 0, DK[0], { flat: 1 }); } }, { k: .6, noren: 1 });
        // El noren y los faroles comparten el plano de la fachada. No quedan
        // flotando delante del tejado cuando se ve el costado de la tienda.
        house.drawDetail = (g, x, y, time) => {
          const t = time * 2 + seed * 1.7, swing = Math.sin(t) + .5 * Math.sin(t * 1.5);
          for (let row = 0; row < 36; row += 6) {
            const dx = Math.round(swing * row / 23);
            g.drawImage(fabric.cv, 0, row, 64, 6, x + 78 + dx, y + 108 + row, 64, 6);
          }
          for (let side = -1; side <= 1; side += 2) {
            const cx = x + 110 + side * 46, dx = Math.round(Math.sin(t + side));
            g.fillStyle = '#492539';
            g.fillRect(cx, y + 106, 1, 11);
            g.drawImage(lamp.cv, cx + dx - 9, y + 115);
            g.fillStyle = '#ffef9c';
            g.fillRect(cx + dx - 3, y + 124, 2, 7);
            g.fillStyle = '#f28b3b';
            g.fillRect(cx + dx, y + 143, 1, 6);
            g.fillRect(cx + 2 * dx - 1, y + 149, 3, 4);
          }
        };
        return house;
      },
      norenSpr(col, sym) { const R = ramp(col); return mkSpr(64, 36, (p) => { for (let i = 0; i < 4; i++) { p.rr(2 + i * 15.5, 2, 14, 32, 0, R); p.line(2 + i * 15.5, 2, 2 + i * 15.5, 33, R[1]); } p.rr(1, 1, 62, 3, 0, WOOD, {}); p.ell(32, 18, 7, 7, [240, 236, 226], { flat: 1 }); p.ell(32, 18, 4, 4, R[3], { flat: 1 }); if (sym) p.rr(30, 12, 4, 12, 0, [240, 236, 226], { flat: 1 }); }, { cb: 34, outline: false }); },
      chochin(col) { const R = ramp(col || '#e0402e'); return mkSpr(18, 30, (p) => { p.rr(7, 1, 4, 3, 0, DK, {}); p.ell(9, 15, 7, 10, R); for (let j = -7; j <= 7; j += 3) p.line(3, 15 + j, 15, 15 + j, R[2]); p.rr(4, 4, 10, 2, 0, DK, {}); p.rr(4, 25, 10, 2, 0, DK, {}); p.rr(7, 12, 4, 5, 0, [40, 24, 30], { flat: 1 }); }, { cb: 30 }); },
      kasa() { const R = ramp('#d8302e'); return mkSpr(110, 110, (p) => { p.line(55, 40, 58, 108, WOOD[2], 2); p.poly([[8, 46], [102, 46], [55, 10]], R); for (let k = 0; k < 9; k++) p.line(55, 12, 10 + k * 11.5, 46, R[2]); p.line(8, 46, 102, 46, R[4]); p.ell(55, 12, 3, 3, GOLD); p.rr(8, 84, 94, 8, 1, ramp('#e04a3a')); p.rr(12, 92, 4, 14, 0, WOOD, {}); p.rr(94, 92, 4, 14, 0, WOOD, {}); p.rr(30, 76, 22, 8, 2, ramp('#f0e8d8')); for (let k = 0; k < 3; k++) { p.line(36 + k * 6, 68, 36 + k * 6, 82, HX('#c8b080')); p.ell(36 + k * 6, 70, 2.4, 2.4, [[250, 190, 210], [250, 250, 240], [150, 200, 110]][k], { flat: 1 }); p.ell(36 + k * 6, 74, 2.4, 2.4, [[250, 190, 210], [250, 250, 240], [150, 200, 110]][(k + 1) % 3], { flat: 1 }); } }, { k: .6 }); },
      // puerta grande de dos pisos (rōmon)
      romon() { const w = 300, h = 250, cx = 150; return mkSpr(w, h, (p) => { p.rr(18, h - 14, w - 36, 12, 0, STONE);
        for (let i = 0; i < 4; i++) { const x = 30 + i * 76; p.rr(x, 120, 12, h - 134, 1, RED); } p.rr(42, 140, 64, h - 158, 0, DK[1], { flat: 1 }); p.rr(194, 140, 64, h - 158, 0, DK[1], { flat: 1 }); for (let y = 142; y < h - 18; y += 6) { p.line(44, y, 104, y, WOOD[2]); p.line(196, y, 256, y, WOOD[2]); }
        // guardianes niō detrás de la rejilla
        [74, 226].forEach((x, k) => { p.ell(x, 168, 12, 12, ramp(k ? '#4a6a9a' : '#c84a3a')); p.rr(x - 14, 178, 28, 40, 6, ramp(k ? '#4a6a9a' : '#c84a3a')); p.set(x + 3, 166, [255, 230, 120]); p.set(x - 3, 166, [255, 230, 120]); }); for (let x = 44; x < 104; x += 5) p.line(x, 142, x, h - 18, WOOD[1]); for (let x = 196; x < 256; x += 5) p.line(x, 142, x, h - 18, WOOD[1]);
        p.rr(18, 112, w - 36, 10, 0, RED[2], { flat: 1 }); brackets(p, 20, w - 20, 104); bigRoof(p, cx, 72, w - 10, 34, TILE, { sori: 9, top: .4 });
        p.rr(46, 40, w - 92, 34, 0, RED); for (let x = 54; x < w - 54; x += 14) p.rr(x, 44, 3, 28, 0, RED[2], { flat: 1 }); p.rr(56, 48, w - 112, 20, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 }); for (let x = 58; x < w - 58; x += 6) p.line(x, 49, x, 66, WOOD[2]); brackets(p, 46, w - 46, 32);
        bigRoof(p, cx, 0, w + 10, 34, TILE, { ridge: TILE[1], sori: 12, top: .3 }); p.rr(cx - 22, 86, 44, 18, 1, DK); p.rr(cx - 19, 89, 38, 12, 0, GOLD); for (let k = 0; k < 2; k++) p.rr(cx - 12 + k * 14, 91, 9, 8, 0, DK[0], { flat: 1 }); }, { k: .6 }); },
      wallN(w) { return mkSpr(w, 70, (p) => { p.rr(0, 54, w, 14, 0, STONE); p.rr(0, 18, w, 38, 0, WALL); for (let k = 0; k < 5; k++) p.line(0, 26 + k * 6, w - 1, 26 + k * 6, WALL[4]); for (let x = 0; x < w; x += 4) p.set(x, 56, STONE[1]); const pts = [[0, 18], [w, 18], [w - 2, 8], [2, 8]]; for (let j = 6; j < 20; j++) for (let i = 0; i < w; i++) if (inPoly(pts, i + .5, j + .5) || j >= 18 && j < 20) p.set(i, j, (i % 4 === 0) ? TILE[1] : j < 10 ? TILE[3] : TILE[2]); p.rr(0, 4, w, 4, 1, TILE[1], { flat: 1 }); }, { k: .6, outline: false }); },
      bridge(front) { const w = 310, h = 110, A = 30, base = h - 4; const arch = (x) => Math.sin(clamp(x / w, 0, 1) * Math.PI) * A; const PL = ramp('#a86e44');
        return mkSpr(w, h, (p) => { if (!front) { for (let x = 0; x < w; x++) { const lift = arch(x); for (let d = 0; d < 36; d++) { const y = base - 36 + d - lift; const c = PL[(x % 9 === 0) ? 1 : d < 2 ? 4 : d > 33 ? 1 : (hash(x >> 3, 7) > .5 ? 3 : 2)]; p.set(x, y, c); } }
            for (let x = 2; x < w - 2; x++) { const y = base - 36 - arch(x); p.set(x, y - 12, RED[3]); p.set(x, y - 11, RED[2]); p.set(x, y - 2, RED[1]); if (x % 26 === 2) { p.rr(x, y - 14, 4, 13, 1, RED); p.ell(x + 2, y - 16, 2.4, 2.4, GOLD); } } }
          else { for (let x = 2; x < w - 2; x++) { const y = base - arch(x); p.set(x, y - 13, RED[3]); p.set(x, y - 12, RED[2]); p.set(x, y, RED[1]); p.set(x, y + 1, RED[0]); if (x % 26 === 2) { p.rr(x, y - 15, 4, 16, 1, RED); p.ell(x + 2, y - 17, 2.4, 2.4, GOLD); } }
            [.22, .5, .78].forEach(k => { const x = w * k; p.rr(x - 3, base - arch(x) + 2, 6, Math.max(4, arch(x) - 2), 1, RED); }); } }, { k: .6 }); },
      bench() { return mkSpr(70, 30, (p) => { p.rr(2, 10, 66, 8, 1, ramp('#d8302e')); p.rr(6, 18, 4, 10, 0, WOOD, {}); p.rr(60, 18, 4, 10, 0, WOOD, {}); }, { k: .6 }); },
      shrub: seed => E.ART.arbusto(seed,56,34),
      barrel() { const W2 = ramp('#8a5a3a'); return mkSpr(28, 34, (p) => { p.rr(3, 6, 22, 26, 6, W2); for (const y of [10, 26]) p.rr(3, y, 22, 2, 0, DK[2], { flat: 1 }); p.ell(14, 7, 10, 3, W2[3], { flat: 1 }); p.ell(14, 7, 8, 2, ramp('#3a5a8a')[2], { flat: 1 }); }, { k: .6 }); },
      fence(w) { const B = ramp('#b8a060'); return mkSpr(w, 34, (p) => { for (let x = 2; x < w - 2; x += 5) p.rr(x, 6, 3, 26, 1, B); p.rr(0, 12, w, 3, 1, ramp('#6a5a3a')); p.rr(0, 24, w, 3, 1, ramp('#6a5a3a')); }, { k: .6 }); },
      cat() { const R = ramp('#f0a050'); return mkSpr(30, 16, (p) => { p.ell(14, 10, 10, 5, R); p.ell(24, 8, 5, 4.5, R); p.poly([[21, 5], [22, 1], [24, 4]], R); p.poly([[25, 4], [27, 1], [28, 5]], R); p.line(23, 8, 25, 8, DK[1]); p.line(26, 8, 28, 8, DK[1]); p.cap(4, 12, 1, 7, 1.4, R); for (let k = 0; k < 3; k++) p.line(8 + k * 4, 6, 9 + k * 4, 9, R[1]); }, { k: .6 }); }
    };

    // ---------------------------------------------------------------- personajes de la ciudad
    const C = K.rpgPx.C || K.rpgPx._C; const PX = K.rpgPx.Px;
    const LOOK = { monje: { ki: '#2a2632', obi: '#2a2632', skin: '#f0c49c', hair: 'bald', kesa: '#e08a2a' }, nina: { ki: '#f08aa8', obi: '#f6d24a', skin: '#f6cca8', hair: 'kid', col: '#2a2232' }, herrero: { ki: '#4a5a7a', obi: '#2a2232', skin: '#d8a078', hair: 'man', apron: '#3a2a28', band: '#f2f0ea' }, abuela: { ki: '#7a6a9a', obi: '#d8c070', skin: '#eec0a0', hair: 'old', lean: -2, cane: 1 }, sachi: { ki: '#3a8a7a', obi: '#e8503a', skin: '#f6cca8', hair: 'bun' }, nino: { ki: '#5a8ac8', obi: '#2a2232', skin: '#f2c49c', hair: 'kid', col: '#3a2a22' } };
    // También se puede entrar en un templo directamente, sin visitar primero
    // la aldea que registra sus trajes. Los especialistas conservan su aspecto.
    Object.assign(LOOK, {
      hozan: { ...LOOK.abuela, ki: '#38324b', obi: '#743e34', kesa: '#ef902d', lean: 1 },
      granjero: { ...LOOK.herrero, ki: '#637b43', obi: '#d49b48', band: '#375787', apron: null },
      vendedor: { ...LOOK.herrero, ki: '#2c6096', obi: '#f4e4c7', apron: '#284875', band: '#e8492c' },
      miko: { ...LOOK.sachi, ki: '#fff2de', obi: '#d63433', hair: 'long' },
      monja: { ...LOOK.monje, ki: '#59516c', kesa: '#c08349', hair: 'veil' },
      maiko: { ...LOOK.sachi, ki: '#d94c74', obi: '#ffd35b', skin: '#ffe7d9' },
      yamabushi: { ...LOOK.monje, ki: '#d9c9a5', obi: '#5e4639', kesa: '#954738', cane: 1 },
      tetsu: { ...LOOK.herrero, ki: '#854539', apron: '#483039', band: '#dfa851' },
      daichi: { ...LOOK.herrero, ki: '#343365', obi: '#ea5e39', apron: null },
      jinriki: { ...LOOK.herrero, ki: '#38324a', obi: '#e8492c', apron: null },
      turista: { ...LOOK.sachi, ki: '#c8508a', obi: '#f6e070' },
      sraUme: { ...LOOK.abuela, ki: '#cc6789', obi: '#8b3e57', apron: '#f5e7d3', cane: 0, lean: 0 },
      haru: { ...LOOK.nino, ki: '#3566be', band: '#ee8742', obi: '#ed9746' },
      akane: { ...LOOK.sachi, ki: '#eedfe0', obi: '#af2342', col: '#392238', hair: 'long', tipo: 'miko' },
      okami: { ...LOOK.sachi, ki: '#854462', obi: '#f69844' },
      jokei: { ...LOOK.monje, ki: '#3b3f57', kesa: '#429589' },
      yuki: { ...LOOK.abuela, ki: '#865698', obi: '#a6cfcb', kesa: '#378487' },
      ume: { ...LOOK.nina, ki: '#e05a6a', obi: '#f6e070' },
      sabu: { ...LOOK.herrero, ki: '#627442', obi: '#ae623c', apron: null, band: '#a43d28' },
      koji: { ...LOOK.herrero, ki: '#366887', obi: '#f0944d', apron: null, band: '#daf3f3' },
      mori: { ...LOOK.herrero, ki: '#246158', obi: '#c59d51', apron: null, band: null },
      fumiko: { ...LOOK.sachi, ki: '#ce4634', obi: '#493464', band: '#f3c44b', col: '#52333a' },
      otohime: { ...LOOK.sachi, ki: '#ef6880', obi: '#3eccae', hair: 'long', col: '#21335b' },
      kame: { ki: '#58ac93', obi: '#e8b65c', skin: '#78c87b', hair: 'caparazon' }
    });
    const person = (p, q, L) => {
      const giro = q.giro || 0, frente = giro === 2;
      const rol = L.tipo || q.rol, chico = L.hair === 'kid', mayor = L.hair === 'old';
      const flor = L.hair === 'bun' || rol === 'ume' || rol === 'nina' || rol === 'miko';
      const tortuga = rol === 'kame', princesa = rol === 'otohime', kasa = ['granjero', 'koji', 'sabu', 'mori'].includes(rol);
      const maestro = rol === 'hozan', herrero = rol === 'herrero' || rol === 'tetsu';
      const ancho = (herrero ? 12 : chico ? 8 : 10) + giro, corto = chico ? 6 : tortuga ? 8 : mayor ? 2 : 0;
      const b = q.bob || 0, respirar = q.pecho || 0, andar = q.paso != null, gesto = q.gesto || 0;
      const x = 34 + (frente ? 0 : L.lean || 0) + (andar ? 1 : 0), y = 32 + corto + b;
      const hx = x + 2 - giro + (gesto === 2 ? 1 : 0) + (frente ? 0 : q.asoma || 0), hy = y - 9 + (q.cabeza || 0);
      const KI = ramp(L.ki), OB = ramp(L.obi), SK = ramp(L.skin);
      const HR = ramp(mayor ? '#dcd6d1' : L.col || '#342237'), PA = ramp('#fff2dc'), BR = ramp('#945236');
      const tinta = [46, 24, 49], claro = [255, 245, 205], oro = [255, 191, 71];
      const plano = { flat: 1 }, trazo = (x0, y0, x1, y1, c) => p.line(x0, y0, x1, y1, c);
      const rect = (x, y, w, h, c) => p.rr(x, y, w, h, 0, c, plano);
      const petalos = (x, y, c) => {
        rect(x - 2, y - 1, 5, 2, c); rect(x - 1, y - 2, 2, 5, c); p.set(x, y, claro);
      };
      // Remo, hacha y capa caen detrás del hombro. El asa se ancla al torso.
      const vela = q.vuelo || 0;
      if (rol === 'koji' || rol === 'sabu') {
        const tx = x - 19 + vela, ty = y - 8;
        p.line(tx, ty, x + 5, 60, tinta, 4); p.line(tx, ty, x + 5, 60, BR[3], 2);
        trazo(tx - 1, ty, x + 3, 57, BR[4]);
        if (rol === 'koji') {
          p.poly([[tx - 8, ty - 11], [tx - 2, ty - 13], [tx + 3, ty], [tx, ty + 4], [tx - 4, ty + 2]], BR);
          trazo(tx - 6, ty - 10, tx - 2, ty + 1, BR[4]);
          rect(tx - 2, ty, 5, 2, OB[3]);
        } else {
          p.poly([[tx - 7, ty - 2], [tx + 4, ty - 4], [tx + 5, ty], [tx - 8, ty + 7]], ramp('#8e9cb0'));
          trazo(tx - 7, ty - 1, tx - 8, ty + 6, claro); rect(tx, ty - 2, 2, 2, oro);
        }
      }
      if (tortuga) {
        const mar = ramp('#2d7373');
        p.ell(x - 6, y + 5, 16, 15, OB); p.ell(x - 7, y + 5, 14, 13, mar);
        trazo(x - 19, y, x - 13, y + 4, OB[4]); trazo(x - 20, y + 9, x - 13, y + 4, OB[4]);
        trazo(x - 13, y + 4, x - 12, y + 12, OB[4]);
      }
      if (princesa) {
        p.rr(x - 15, y - 10, 23, 34, 7, HR);
        p.poly([[x - 8, y], [x - 19, y - 4], [x - 22, y + 12 + vela], [x - 13, y + 20], [x - 5, y + 11]], OB);
        trazo(x - 17, y - 2, x - 20, y + 12 + vela, PA[3]);
      }
      // La planta se apoya durante media zancada. Sólo se levanta el pie en vuelo.
      const pie = (fase, cerca) => {
        const paso = 6 - 2 * Math.min(fase, 12 - fase);
        const dx = andar ? (q.corto ? (cerca ? -2 : 2) + paso / 2 : paso) : cerca ? -4 : 4;
        const px = 34 + dx, py = 65 - (andar && fase > 6 ? Math.round(4 * Math.sin((fase - 6) * Math.PI / 6)) : 0);
        if (tortuga) {
          p.cap(34, 54, px, py - 3, 3.5, KI);
          p.rr(px - 4, py - 4, 10, 5, 2, SK);
          for (const u of [-1, 2, 5]) rect(px + u, py - 1, 2, 2, claro);
          return;
        }
        p.cap(34, 54, px, py - 3, 3.1, cerca ? KI : BR);
        p.rr(px - 3, py - 6, 6, 5, 1, PA);
        p.rr(px - 4, py - 3, 11, 4, 1, BR);
        rect(px - 3, py, 9, 1, tinta); trazo(px, py - 4, px + 3, py - 2, OB[3]);
        rect(px + 3, py - 3, 3, 1, oro);
      };
      pie((q.paso + 6) % 12, false); pie(q.paso, true);
      const brazo = andar ? Math.round(Math.sin((q.paso - 3) * Math.PI / 6) * (q.corto ? 3 : 5)) : 0;
      const mano = (px, py) => {
        p.ell(px, py + 1, 3.5, 3.5, tinta, plano); p.ell(px, py, 3, 3, SK);
        rect(px - 2, py - 1, 2, 1, SK[4]); trazo(px + 1, py, px + 2, py - 1, SK[1]);
      };
      const suelo = 58 + (andar ? b : 0), cintura = y + (chico ? 9 : 12);
      // El puño, la manga y el objeto comparten el desplazamiento de la muñeca.
      const lejano = x + ancho + 1 - (L.cane ? 0 : herrero ? Math.round(brazo * .4) : brazo) + (q.alcance || 0);
      const pulso = cintura - (q.alza || 0);
      if (q.ola) {
        const codo = x + ancho + 2, h = y + 6;
        p.cap(x + 5, y + 2, codo, h, 4, KI);
        p.cap(codo, h, lejano, pulso + 4, 4, KI);
        p.cap(lejano - 1, pulso + 6, lejano + 2, pulso + 6, 2.5, OB);
      } else {
        p.cap(x + 5, y + 2, lejano, pulso + 1, 4, KI);
        p.cap(lejano - 2, pulso, lejano + 1, pulso + 1, 3.5, OB);
      }
      if (rol === 'haru') {
        // El pequeño farol de papel oscila bajo la varilla de Haru.
        const fx = lejano + 8 + vela, fy = pulso + 2 - gesto;
        trazo(lejano, pulso + 3, fx, fy - 6, BR[2]);
        p.rr(fx - 5, fy - 4, 10, 12, 4, ramp('#fc6537'));
        rect(fx - 3, fy - 5, 6, 2, tinta); rect(fx - 3, fy + 7, 6, 2, tinta);
        rect(fx - 3, fy, 6, 3, oro); rect(fx - 1, fy - 2, 2, 7, claro);
        trazo(fx, fy + 9, fx + vela, fy + 11, RED[3]);
        if (q.alza >= 5) {
          trazo(fx + 5, fy - 4, fx + 7, fy - 6, oro);
          p.set(fx + 7, fy, claro);
        }
      }
      if (herrero) {
        // El martillo se balancea desde el puño. Canto de acero y remache de bronce.
        const H = ramp('#8491a2'), tx = lejano + 3 - gesto, ty = pulso + 12 - gesto;
        p.line(lejano, pulso - 6, tx, ty, tinta, 4); p.line(lejano, pulso - 6, tx, ty, BR[3], 2);
        p.rr(tx - 6, ty - 3, 14, 9, 1, tinta, plano);
        p.rr(tx - 5, ty - 2, 12, 7, 1, H);
        rect(tx - 4, ty - 2, 9, 1, claro); rect(tx - 2, ty, 5, 3, H[1]);
        rect(tx, ty, 2, 2, oro); rect(tx + 5, ty - 1, 1, 5, PA[3]);
        if (q.alza === 6) {
          trazo(tx + 3, ty - 1, tx + 7, ty - 1, claro);
          trazo(tx + 5, ty - 3, tx + 5, ty + 1, claro);
        }
      }
      if (rol === 'okami') {
        const taza = lejano + 2, borde = pulso - 7 - gesto;
        p.rr(taza - 5, borde, 10, 8, 2, PA);
        rect(taza - 4, borde, 8, 2, [103, 146, 65]);
        rect(taza - 4, borde + 5, 8, 1, [58, 98, 129]);
        trazo(taza, borde - 3, taza + 1 - gesto, borde - 5, claro);
        p.set(taza - gesto, borde - 7, PA[3]);
        if (q.alza) trazo(taza + 3, borde - 4, taza + 4, borde - 4 - q.alza, PA[3]);
      }
      if (rol === 'sachi' || rol === 'sraUme') {
        // Dango tricolor del encargo de Ume y de la tienda de Gion.
        const pincho = lejano + 4;
        trazo(lejano + 1, pulso + 6, pincho, pulso - 10, BR[3]);
        for (const [i, c] of ['#f884a2', '#fff5d1', '#8bbb58'].entries()) {
          p.ell(pincho - i, pulso - 10 + i * 4, 2.7, 2.6, ramp(c));
          p.set(pincho - i - 1, pulso - 11 + i * 4, claro);
        }
      }
      mano(lejano + 1, pulso + 3);
      if (q.ola) {
        p.rr(lejano - 2, pulso - 2, 6, 5, 2, SK);
        p.ell(lejano - 2, pulso + 3, 1.5, 2, SK);
        trazo(lejano, pulso - 1, lejano + 1, pulso - 1, SK[4]);
      }
      // Kimono cruzado, ribete, pliegues de la falda y nudo del obi.
      const I = x - ancho, D = x + ancho, borde = 23 - (q.vuelo || 0);
      const falda = rol === 'miko' ? OB : KI;
      p.poly([[I + 2, cintura], [D - 1, cintura], [46, suelo], [borde, suelo]], falda);
      for (let i = 0; i < 3; i++) {
        const px = 28 + i * 6;
        trazo(x - 4 + i * 5, cintura + 3, px, suelo - 1, falda[1]);
        trazo(px + 1, suelo - 4, px + 1, suelo - 2, falda[3]);
      }
      trazo(borde, suelo - 1, 45, suelo - 1, falda[0]);
      trazo(borde + 1, suelo - 2, 44, suelo - 2, flor ? OB[4] : falda[3]);
      p.rr(I, y - 2, ancho * 2, cintura - y + 6, 4, KI);
      trazo(I + 3, y + 2, x - 2, y + 4, KI[4]);
      trazo(D - 2, y + 3, x + 4, y + 12, KI[1]);
      if (rol === 'granjero' || rol === 'jinriki') {
        // Alforja de mimbre sujeta por dos correas de cáñamo.
        p.rr(I - 7, cintura - 6, 8, 17, 2, BR);
        for (let i = 0; i < 4; i++) rect(I - 6, cintura - 4 + i * 3, 6, 1, oro);
        trazo(I - 4, cintura - 6, I - 3, cintura + 9, BR[1]);
        trazo(I - 5, cintura - 5, I + 2, y + 1, BR[4]);
        if (rol === 'granjero') for (let i = 0; i < 3; i++) {
          trazo(I - 4, cintura - 5, I - 9 + i * 3, y - 2 + i, [141, 171, 63]);
          p.ell(I - 9 + i * 3, y - 4 + i, 1.5, 3, GOLD);
        }
      }
      p.poly([[x - 5, y], [x + 8, y], [x + 4, y + 9]], PA);
      trazo(x - 5, y, x + 4, y + 9, KI[0]); trazo(x + 8, y, x + 1, y + 10, KI[0]);
      trazo(x + 9, y, x + 3, y + 9, KI[4]);
      if (L.kesa) {
        const KR = ramp(L.kesa);
        p.poly([[I, y], [I + 7, y], [D, cintura + 1], [D, suelo - 3], [D - 5, suelo - 6]], KR);
        trazo(I + 6, y + 1, D, cintura + 3, oro);
        trazo(I + 3, y + 1, D - 2, cintura + 4, KR[1]);
        for (let i = 0; i < 3; i++) {
          rect(I + 5 + i * 4, y + 3 + i * 3, 3, 2, KR[3]);
          p.set(I + 6 + i * 4, y + 3 + i * 3, oro);
        }
      }
      p.rr(I - 1, cintura - 1, 2 * ancho + 2, 6, 1, OB);
      rect(I, cintura, 2 * ancho, 1, OB[4]); rect(I, cintura + 3, 2 * ancho, 1, OB[1]);
      p.rr(x + 5, cintura, 4, 4, 1, GOLD); p.set(x + 6, cintura + 1, claro);
      if (flor || chico) {
        p.poly([[I + 2, cintura], [I - 6, cintura - 5], [I - 7, cintura + 1], [I, cintura + 4]], OB);
        p.poly([[I, cintura + 1], [I - 6, cintura + 5], [I - 3 + (q.vuelo || 0), suelo], [I + 2, suelo - 4]], OB);
        p.ell(I - 1, cintura + 1, 3, 3, OB);
        if (flor) { petalos(39, suelo - 6, PA[3]); p.set(43, suelo - 8, oro); }
        else {
          p.poly([[I + 2, y + 1], [D, y + 1], [D - 4, y + 6]], ramp('#d24b37'));
          trazo(I, y + 1, I - 6, y + 6 + (q.vuelo || 0), oro);
        }
      }
      if (tortuga) {
        p.ell(x + 3, y + 8, 9, 11, ramp('#dcbc77'));
        for (let j = 0; j < 3; j++) trazo(x - 2, y + 5 + j * 4, x + 9, y + 4 + j * 4, BR[3]);
        trazo(x + 5, y, x + 4, y + 16, BR[4]);
      }
      if (L.apron) {
        const A = ramp(L.apron);
        p.rr(x - 3, y + 5, 12, suelo - y - 5, 1, A); rect(x - 3, y + 5, 12, 1, A[4]);
        trazo(x + 8, cintura + 1, x + 8, suelo - 2, BR[3]);
        rect(x, suelo - 7, 6, 5, A[1]); rect(x, suelo - 7, 6, 1, A[4]);
        if (herrero) {
          rect(x + 5, y + 6, 2, 2, oro); rect(x - 2, y + 6, 2, 2, oro);
          for (let i = 0; i < 3; i++) rect(x + 7, cintura + 1 + i * 4, 1, 2, BR[4]);
          trazo(I, cintura, I - 3, suelo, BR[2]); rect(I - 5, suelo - 5, 6, 5, BR[3]);
          rect(I - 5, suelo - 3, 6, 1, BR[1]);
        } else petalos(x + 4, suelo - 5, PA[3]);
      }
      if (L.kesa) {
        const faja = ramp(L.kesa);
        p.poly([[D - 4, y], [D, y + 4], [x - 3, suelo - 1], [x - 9, suelo - 1]], faja);
        trazo(D - 2, y + 2, x - 7, suelo - 2, oro);
        for (let j = 0; j < 3; j++) rect(D - 4 - j * 4, y + 7 + j * 6, 3, 1, faja[4]);
      }
      if (rol === 'vendedor') {
        // Paño plegado y caja de madera con dos inari-zushi.
        p.line(D - 1, y + 2, D - 4, cintura - 2, PA[3], 3);
        const caja = D + (q.alcance || 0);
        p.rr(caja - 2, pulso - 1, 15, 5, 1, BR);
        for (let i = 0; i < 2; i++) {
          p.rr(caja + i * 6, pulso - 5, 5, 4, 1, GOLD);
          rect(caja + 1 + i * 6, pulso - 5, 3, 1, PA[4]);
        }
        trazo(caja - 1, pulso - 1, caja + 11, pulso - 1, oro);
      }
      if (rol === 'turista' || rol === 'nino' || rol === 'fumiko' || rol === 'mori') {
        trazo(I + 3, y + 1, D - 3, cintura, BR[1]);
        trazo(I + 2, y + 1, D - 4, cintura, BR[4]);
        p.rr(x + 2, cintura, 10, 8, 2, BR);
        rect(x + 3, cintura + 3, 8, 1, BR[0]); rect(x + 6, cintura + 2, 2, 3, oro);
        if (rol === 'turista' || rol === 'fumiko' || rol === 'mori') {
          p.rr(I - 7, y + 1, 9, 15, 3, ramp('#487f91'));
          trazo(I - 6, y + 4, I, y + 4, PA[3]); trazo(I - 5, y + 4, I - 3, y + 13, PA[3]);
        }
      }
      if (rol === 'daichi') {
        for (const dx of [-2, 2]) p.line(I + dx, cintura + 2, I - 5 + dx, y - 3, oro, 2);
        p.rr(x + 3, cintura - 5, 13, 16, 4, RED);
        for (let j = 0; j < 3; j++) rect(x + 4, cintura - 2 + j * 4, 9, 1, RED[1]);
        p.ell(x + 15, cintura + 3, 6, 8, BR);
        p.ell(x + 15, cintura + 3, 5, 6, PA);
        p.ell(x + 15, cintura + 3, 2, 2, RED);
      }
      // Bordados y ribetes de cada familia, con siluetas grandes para el mapa.
      if (flor || princesa) {
        const hilo = princesa ? PA[3] : OB[4];
        for (const u of [30, 36, 42]) {
          trazo(u - 3, suelo - 3, u, suelo - 5, hilo);
          trazo(u, suelo - 5, u + 3, suelo - 3, hilo);
        }
      }
      if (L.kesa) {
        for (let j = 0; j <= 5; j++) {
          const u = x + j * 2, v = y + 7 - Math.round((j - 2) ** 2 * .5);
          p.ell(u, v, 1.55, 1.55, tinta, plano); p.set(u, v - 1, j % 2 ? BR[4] : oro);
        }
      }
      if (rol === 'mori' || rol === 'fumiko' || rol === 'haru' || princesa) {
        const buf = princesa ? OB : rol === 'haru' ? ramp('#f07a34') : ramp('#e6bd57');
        p.poly([[I, y], [D, y], [x + 3, y + 8], [I, y + 3]], buf);
        trazo(I + 1, y + 1, x + 4, y + 5, buf[4]);
        p.poly([[I + 1, y + 1], [I - 8, y + 11 + vela], [I - 10, y + 5 + vela]], buf);
      }
      // Cara de tres cuartos. La sombra del pelo, las cejas y la mandíbula
      // se separan de las mangas incluso al inclinar el cuerpo para contestar.
      const radio = chico ? 12 : herrero ? 12 : 11;
      p.ell(hx - 1, hy + 1, radio + 1, 11, tinta, plano);
      // Luz de tarde y rebote cálido. Reservar el tono más oscuro a la
      // mandíbula y la sien para que siempre se lean ambos ojos y la boca.
      const tez = tortuga ? SK[3] : mix(SK[3], [255, 211, 153], .18);
      const rubor = tortuga ? [86, 167, 99] : mix(SK[3], [216, 67, 96], .48);
      p.ell(hx, hy, radio, 10, tortuga ? SK[1] : mix(SK[3], [155, 54, 80], .52), plano);
      p.ell(hx, hy - 1, radio - .5, 10, tez, plano);
      p.ell(hx - 1, hy - 2, radio - 2, 9, mix(tez, [255, 241, 201], .34), plano);
      // Luz del pómulo, sombra de las sienes y flequillo sobre la frente.
      if (L.hair !== 'bald' && !tortuga) {
        p.ell(hx - 1, hy - 4, radio - 1, 5, mix(tez, [174, 75, 96], .28),
          { flat: 1, clip: (u, v) => v < hy - 3 || u < hx - 4 });
        trazo(hx - 6, hy - 2, hx - 6, hy + 3, rubor);
      }
      p.ell(hx - 9, hy + 2, 3, 4, SK); trazo(hx - 10, hy + 1, hx - 9, hy + 3, SK[1]);
      const calvo = L.hair === 'bald';
      if (tortuga) {
        // Rayas y motas de Kame. El hocico nace del mismo perfil que sus ojos.
        p.ell(hx - 1, hy - 5, 10, 6, ramp('#379688'));
        for (const u of [-6, -1, 4]) p.ell(hx + u, hy - 5, 1.7, 2, SK);
        p.ell(hx + 4 - giro, hy + 6, 9, 5, [232, 212, 144], plano);
        rect(hx - 11, hy + 1, 4, 1, oro); rect(hx - 10, hy + 3, 3, 1, oro);
      } else if (calvo) {
        trazo(hx - 6, hy - 6, hx - 2, hy - 8, claro);
        rect(hx - 7, hy - 5, 2, 1, SK[4]);
        if (rol === 'yamabushi') {
          p.rr(hx - 4, hy - 14, 9, 6, 1, DK);
          trazo(hx - 4, hy - 10, hx - 9, hy, BR[2]); rect(hx - 3, hy - 13, 5, 1, BR[4]);
        }
        if (rol === 'jokei') {
          trazo(hx - 9, hy - 3, hx + 2, hy - 10, PA[3]);
          rect(hx - 10, hy - 4, 3, 3, OB[4]);
        }
      } else {
        const pelo = L.hair === 'veil' ? PA : HR;
        if (L.hair === 'long' || L.hair === 'veil') p.rr(hx - 14, hy - 4, 6, 21, 2, pelo);
        p.ell(hx - 1, hy - 4, radio + 1, 9, pelo, { clip: (u, v) => v < hy - 4 || u < hx - 6 });
        p.cap(hx - 10, hy - 4, hx - 9, hy + 3, 3.1, pelo);
        for (let j = 0; j < 3; j++) {
          const xx = hx - 4 + j * 5;
          p.poly([[xx - 2, hy - 8], [xx + 4, hy - 7], [xx - 1, hy - (j === 0 ? 1 : 3)]], pelo);
          trazo(xx - 1, hy - 10, xx - 3, hy - 8, pelo[4]);
        }
        trazo(hx - 11, hy - 6, hx - 11, hy - 2, pelo[3]);
        if (frente) p.rr(hx + 8, hy - 7, 4, 10, 2, pelo);
        if (L.hair === 'man' || rol === 'nino' || rol === 'haru') {
          p.poly([[hx - 10, hy - 6], [hx - 14, hy - 11], [hx - 8, hy - 10],
            [hx - 9, hy - 14], [hx - 2, hy - 12], [hx + 2, hy - 15], [hx + 5, hy - 12],
            [hx + 12, hy - 12], [hx + 8, hy - 6]], HR);
          trazo(hx - 10, hy - 10, hx - 6, hy - 9, HR[4]);
          trazo(hx - 6, hy - 12, hx - 3, hy - 10, HR[3]);
          trazo(hx - 3, hy - 10, hx + 1, hy - 12, HR[4]);
          trazo(hx + 3, hy - 9, hx + 7, hy - 10, HR[3]);
        }
        // Recoger las mechas en grupos a contraluz. Las canas son frías en
        // sombra para separarlas de la piel y del cuello claro.
        if (mayor) {
          p.poly([[hx - 11, hy - 4], [hx - 7, hy - 11], [hx + 4, hy - 10], [hx - 5, hy - 4], [hx - 8, hy + 2]], HR);
          trazo(hx - 10, hy - 4, hx - 7, hy - 8, PA[4]);
          trazo(hx - 7, hy - 8, hx - 2, hy - 10, PA[4]);
          trazo(hx - 5, hy - 5, hx, hy - 8, [152, 132, 161]);
          if (rol === 'yuki') p.rr(hx - 14, hy - 10, 10, 3, 1, OB);
        } else if (L.hair === 'veil') {
          trazo(hx - 13, hy - 3, hx - 13 + vela, hy + 14, PA[4]);
        } else {
          const luz = mix(HR[3], [224, 146, 167], .38);
          trazo(hx - 11, hy - 5, hx - 8, hy - 8, luz);
          trazo(hx - 8, hy - 9, hx - 5, hy - 10, luz);
          trazo(hx - 10, hy - 2, hx - 10, hy, luz);
          p.poly([[hx - 8, hy - 7], [hx - 3, hy - 6], [hx - 6, hy + 2]], HR);
          if (!L.band) {
            trazo(hx - 5, hy - 8, hx - 2, hy - 9, HR[4]);
            trazo(hx, hy - 8, hx + 3, hy - 9, luz);
            trazo(hx + 5, hy - 8, hx + 7, hy - 7, HR[4]);
          }
        }
        if (princesa) {
          p.poly([[hx - 10, hy - 9], [hx - 9, hy - 15], [hx - 4, hy - 12], [hx, hy - 18],
            [hx + 3, hy - 12], [hx + 7, hy - 15], [hx + 7, hy - 8]], GOLD);
          p.ell(hx, hy - 11, 3, 3, OB); rect(hx - 1, hy - 12, 2, 1, claro);
          for (let j = 0; j < 3; j++) p.ell(hx - 9, hy + j * 3, 1.6, 1.6, PA);
        }
        if (rol === 'nina') {
          p.ell(hx - 10, hy - 10, 5, 5, HR); p.ell(hx + 8, hy - 10, 4, 4, HR);
          trazo(hx + 6, hy - 11, hx + 9, hy - 8, oro);
        }
        if (rol === 'miko') {
          p.poly([[hx - 12, hy - 7], [hx - 19, hy - 10], [hx - 17, hy - 3], [hx - 12, hy - 2]], RED);
          p.line(hx - 14, hy - 4, hx - 17 + (q.vuelo || 0), hy + 10, RED[3], 2);
        }
        if (rol === 'maiko') {
          p.ell(hx - 11, hy - 4, 6, 7, HR);
          for (let j = 0; j < 3; j++) {
            trazo(hx - 11, hy - 5, hx - 16 + j * 4, hy - 14, oro);
            p.ell(hx - 16 + j * 4, hy - 14, 1.7, 2, RED);
          }
        }
        if (rol === 'ume') {
          p.ell(hx - 12, hy + 1, 4, 6, HR);
          p.rr(hx - 15, hy - 3, 5, 2, 1, OB);
        }
        if (mayor || L.hair === 'bun' || rol === 'ume') {
          p.ell(hx - 7, hy - 12, 6, 5, HR);
          trazo(hx - 10, hy - 15, hx - 7, hy - 16, HR[4]);
          trazo(hx - 11, hy - 10, hx - 4, hy - 11, oro);
          if (rol === 'sraUme') {
            petalos(hx - 10, hy - 8, [235, 78, 102]); p.set(hx - 9, hy - 8, oro);
            trazo(hx - 12, hy - 6, hx - 13, hy - 3 + vela, OB[3]);
          }
          if (rol === 'okami') {
            trazo(hx - 15, hy - 13, hx - 6, hy - 10, oro);
            p.ell(hx - 14, hy - 13, 2.4, 2.4, ramp('#38b29d'));
          }
        }
        if (L.band) {
          const B = ramp(L.band);
          p.rr(hx - 12, hy - 8, 23, 4, 1, B); rect(hx - 10, hy - 8, 18, 1, B[4]);
          p.poly([[hx - 11, hy - 8], [hx - 18, hy - 4 + (q.vuelo || 0)], [hx - 13, hy - 2]], B);
          if (herrero || rol === 'daichi' || rol === 'haru') {
            const nudo = hx + 3 - giro;
            rect(nudo - 2, hy - 8, 5, 4, L.band === '#f2f0ea' ? RED[3] : BR[2]);
            trazo(nudo - 1, hy - 6, nudo, hy - 7, claro); p.set(nudo + 1, hy - 6, claro);
          }
          p.ell(hx - 12, hy - 5, 3, 3, B);
          trazo(hx - 13, hy - 5, hx - 16, hy + 1 + (q.vuelo || 0), B[3]);
        }
        if (kasa) {
          const P = ramp(rol === 'mori' ? '#ac803f' : '#daa553');
          const ala = q.ala || 0;
          p.poly([[hx - 18, hy - 7 - ala], [hx - 2, hy - 16], [hx + 15, hy - 7 + ala]], P);
          for (let i = -2; i <= 2; i++) trazo(hx - 2 + i, hy - 14, hx - 1 + i * 6, hy - 7 + Math.round(i * ala / 2), P[1]);
          if (ala) {
            p.line(hx - 17, hy - 7 - ala, hx + 14, hy - 7 + ala, P[2], 3);
            trazo(hx - 15, hy - 8 - ala, hx + 12, hy - 8 + ala, claro);
          } else {
            p.rr(hx - 18, hy - 8, 34, 3, 1, P); rect(hx - 15, hy - 8, 28, 1, claro);
          }
          if (rol === 'mori') {
            p.ell(hx - 12, hy - 12, 3.5, 2, KI); trazo(hx - 15, hy - 12, hx - 9, hy - 11, KI[4]);
          }
          if (rol === 'koji') trazo(hx - 12, hy - 10 - ala, hx + 9, hy - 10 + ala, KI[3]);
        }
        if (flor) {
          trazo(hx - 15, hy - 10, hx - 5, hy - 5, oro);
          petalos(hx - 10, hy - 7, rol === 'ume' ? oro : [255, 95, 110]);
          trazo(hx - 9, hy - 3, hx - 9, hy + 1, [116, 76, 110]);
          if (rol === 'maiko' || rol === 'miko') {
            trazo(hx - 13, hy - 6, hx - 13, hy + 2, oro); petalos(hx - 13, hy + 3, claro);
          }
        }
      }
      const centro = hx + 3 - Math.round(giro * 1.5);
      const iris = tortuga || rol === 'sachi' || princesa ? [25, 127, 130] :
        mayor || herrero || chico ? [144, 73, 50] : [100, 82, 148];
      const pupila = [35, 20, 47], blanco = [255, 252, 238];
      const ojo = lado => {
        const u = centro + (lado < 0 ? -5 : 4), v = hy + (chico ? 1 : 0);
        const anchoOjo = lado === 1 && !frente ? 1 : 2;
        const fuera = u + lado * anchoOjo, dentro = u - lado * anchoOjo;
        const ceja = mayor ? [119, 86, 109] : tinta;
        const yy = v - (q.habla ? 4 : 3);
        trazo(fuera, yy + (herrero ? 0 : 1), u, yy, ceja);
        trazo(u, yy, dentro, yy + (herrero || rol === 'yamabushi' ? 2 : 0), ceja);
        if (herrero) trazo(fuera, yy + 1, u, yy + 1, ceja);
        if (q.cierra || q.rie) {
          const dy = q.rie ? -2 : 1;
          trazo(fuera, v + 2, u, v + 2 + dy, pupila); trazo(u, v + 2 + dy, dentro, v + 2, pupila);
          return;
        }
        const alto = mayor ? 3 : chico || flor || princesa ? 5 : 4;
        rect(u - 2, v + 1, 4, alto - 2, blanco);
        rect(u - 1, v, 3, alto, pupila);
        rect(u, v + alto - 1, 2, 1, iris);
        if (alto >= 4) p.set(u + 1, v + alto - 2, iris);
        trazo(fuera, v, dentro, v, pupila);
        if (flor || princesa) p.set(fuera + lado, v - 1, pupila);
        p.set(u, v + 1, blanco);
        if (alto >= 4) p.set(u, v + alto - 1, mix(iris, oro, .48));
      };
      ojo(-1); ojo(1);
      if (tortuga) {
        p.set(centro + 3, hy + 5, BR[2]); p.set(centro + 6, hy + 5, BR[2]);
      } else {
        trazo(centro - 8, hy + 5, centro - 6, hy + 5, rubor);
        p.set(centro + 6, hy + 5, rubor);
        p.set(centro + 1, hy + 4, SK[2]); p.set(centro, hy + 3, claro);
        if (rol === 'haru' || rol === 'nina') for (const u of [-7, -5, 5]) p.set(centro + u, hy + 6, SK[1]);
      }
      if (mayor || rol === 'tetsu') {
        if (maestro || rol === 'tetsu') {
          p.poly([[hx - 6, hy + 5], [hx + 3, hy + 7], [hx + 9, hy + 4], [hx + 6, hy + 12], [hx + 1, hy + 14]], HR);
          trazo(hx - 5, hy + 5, hx + 2, hy + 4, HR[3]); trazo(hx + 2, hy + 4, hx + 8, hy + 5, HR[3]);
        } else { trazo(hx - 5, hy + 3, hx - 3, hy + 3, SK[1]); p.set(hx + 9, hy + 3, SK[1]); }
      }
      if (rol === 'abuela') {
        for (const dx of [-5, 4]) {
          trazo(centro + dx - 2, hy + 3, centro + dx + 2, hy + 3, BR[2]);
          p.set(centro + dx + 2, hy + 2, oro);
        }
        trazo(centro - 2, hy + 2, centro + 1, hy + 2, BR[2]);
      }
      const labio = maestro || rol === 'tetsu' ? [240, 155, 118] : rol === 'maiko' ? [211, 52, 81] : [116, 52, 63];
      if (q.habla) {
        rect(centro - 1, hy + 6, q.habla + 2, q.habla + 1, [90, 36, 55]);
        if (q.habla === 2) rect(centro, hy + 6, 2, 1, claro);
        rect(centro, hy + 6 + q.habla, q.habla, 1, [255, 139, 126]);
      } else {
        rect(centro - 1, hy + 7, 3, 1, labio);
        if (!herrero || q.rie) p.set(centro + 2, hy + 6, labio);
        if (q.rie || chico || rol === 'sraUme') p.set(centro - 2, hy + 6, labio);
      }
      // Manga y puño del lado visible. El bastón se apoya en el suelo
      // mientras la mano se desliza por su empuñadura al respirar.
      const ox = I + 2 - respirar, oy = y + 4 - respirar;
      const mx = x + (L.kesa ? 0 : -4) - giro * 3 + brazo + gesto * (herrero ? 1 : 3);
      const my = cintura + (L.kesa ? 2 : 4) - gesto * (herrero ? 4 : 3) - respirar;
      p.cap(ox, oy, mx - 3, my, 5, tinta, plano);
      p.cap(ox, oy, mx - 3, my - 1, 4.5, KI);
      trazo(ox - 3, oy - 1, ox - 1, oy - 3, KI[4]);
      trazo(mx - 7, my - 1, mx - 5, my - 3, KI[1]);
      p.rr(mx - 6, my - 4, 5, 7, 1, PA); rect(mx - 6, my - 3, 1, 5, KI[1]);
      if (L.cane) {
        const asta = lejano + 2;
        p.line(asta, 38, asta + 1, 65, BR[2], 2); trazo(asta, 41, asta + 1, 64, BR[4]);
        if (maestro || rol === 'yamabushi') {
          p.ell(asta, 35, 4, 5, GOLD); p.ell(asta, 35, 2, 3, BR);
          rect(asta - 2, 40, 5, 2, oro);
        } else p.rr(asta - 3, 40, 7, 3, 1, BR);
        mano(asta - 1, cintura + 3);
      }
      if (rol === 'jokei') {
        p.ell(mx, my + 7, 4, 4.5, GOLD);
        rect(mx - 5, my + 8, 11, 2, GOLD[2]); rect(mx - 4, my + 8, 5, 1, claro);
        p.set(mx, my + 11, oro);
      } else if (L.kesa) {
        for (let i = 0; i < 6; i++) p.ell(mx - 4 + i * 1.5, my + 2 + Math.sin(i * .63) * 6, 1.5, 1.5, BR);
        rect(mx, my + 8, 2, 2, oro);
      }
      if (flor || princesa) {
        petalos(ox - 1, oy + 1, OB[3]);
        p.set(ox - 3, oy + 3, oro); p.set(ox, oy + 5, OB[4]);
      } else {
        trazo(ox - 3, oy + 1, ox + 1, oy + 4, KI[4]);
        trazo(ox - 3, oy + 3, ox, oy + 5, KI[1]);
      }
      if (herrero) {
        rect(mx - 6, my - 4, 5, 7, BR[2]);
        trazo(mx - 6, my - 4, mx - 2, my - 4, oro); p.set(mx - 4, my, oro);
      }
      if (q.abanico) {
        // Varillas del sensu abiertas desde la misma mano. Borde festoneado.
        const puntos = [[mx, my]];
        for (let i = 0; i <= 6; i++) {
          const rad = -2.58 + (i / 6 - .5) * q.abanico * .51;
          puntos.push([mx + Math.round(14 * Math.cos(rad)), my + Math.round(14 * Math.sin(rad))]);
        }
        p.poly(puntos, OB);
        for (let i = 1; i < puntos.length; i++) {
          const [u,v] = puntos[i];
          trazo(mx, my, u, v, i%2 ? oro : OB[1]);
          if (i > 1) trazo(...puntos[i-1], u, v, claro);
        }
        if (q.abanico >= 2) petalos(mx - 8, my - 5, KI[3]);
      }
      mano(mx, my);
    };
    const NPCF = {};
    const npcFrames = key => {
      const rol = LOOK[key] ? key : 'nino';
      if (NPCF[rol]) return NPCF[rol];
      const L = LOOK[rol];
      // Sólo pintar una celda si se llega a mostrar. Por ejemplo, un monje
      // quieto no reserva la caminata ni el otro perfil hasta necesitarlos.
      const mk = pose => {
        let cv, espejo;
        return {
          get r() {
            if (!cv) {
              const p = new PX(72, 72); p.personaje();
              person(p, { rol, ...pose }, L); p.polish({ rim: .19 }); p.outline([25, 14, 38], .8);
              cv = p.canvas();
            }
            return cv;
          },
          get l() {
            if (!espejo) {
              espejo = document.createElement('canvas'); espejo.width = espejo.height = 72;
              const g = espejo.getContext('2d');
              g.translate(68, 0); g.scale(-1, 1); g.drawImage(this.r, 0, 0);
            }
            return espejo;
          }
        };
      };
      // Los hombros se adelantan a la cabeza. La segunda exhalación
      // termina con una mirada, una sonrisa o un gesto del oficio.
      const tranquilo = L.kesa || L.cane || L.hair === 'old' || rol === 'kame';
      const base = mk({}), uno = mk({ pecho: 1 }), dos = mk({ pecho: 1, bob: -1, vuelo: 1 });
      const alto = mk({ pecho: 1, bob: -1, cabeza: -1, vuelo: 1 });
      const baja = mk({ bob: -1 }), blink = mk({ cierra: true });
      const saluda = mk({ gesto: 1, vuelo: 1, cabeza: tranquilo ? -1 : 0 });
      const gesto = mk({ gesto: 2, cabeza: tranquilo ? 1 : -1, rie: !L.apron, vuelo: 1 });
      const idle = [base, base, uno, dos, alto, alto, dos, baja, base, base, blink, base, base,
        uno, dos, alto, alto, dos, baja, base, saluda, gesto, gesto, saluda, base, base];
      const voz = mk({ gesto: 1, habla: 1 }), enfasis = mk({ gesto: 2, habla: 2, bob: -1, vuelo: 1 });
      const talk = tranquilo ? [base, voz, enfasis, voz, saluda, blink, base, voz, saluda, gesto, saluda, base] :
        [saluda, voz, enfasis, voz, saluda, base, voz, saluda, gesto, saluda, base, blink];
      const zancada = corto => Array.from({ length: 12 }, (_, paso) => mk({ paso, corto,
        bob: paso % 6 >= 2 && paso % 6 <= 4 ? -1 : 0,
        pecho: paso === 0 || paso === 6 ? 1 : 0, vuelo: Math.round(Math.cos(paso * Math.PI / 6))
      }));
      const ojos = mk({ giro: 1, bob: 1 });
      const centro = mk({ giro: 2, bob: 1 }), habla = mk({ giro: 2, habla: 2 });
      const respira = mk({ giro: 2, pecho: 1 }), atento = mk({ giro: 2, bob: -1, pecho: 1, vuelo: 1 });
      const pestaneo = mk({ giro: 2, bob: 1, cierra: true });
      const reposo = [centro, centro, respira, atento, atento, respira, centro, centro,
        pestaneo, centro, centro, respira, atento, respira, centro, centro];
      // Usar las mismas celdas en mapa, diálogo y diario. El retrato sólo se
      // reserva si se muestra y se comparte entre vecinos del mismo oficio.
      const caras = new Map(), poses = [base, voz, enfasis, blink, gesto, alto];
      const busto = (fase = 0) => {
        const celda = poses[fase] || base;
        if (!caras.has(celda)) {
          const c = document.createElement('canvas'); c.width = c.height = 36;
          const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
          const dy = L.hair === 'kid' ? 6 : L.hair === 'old' ? 2 : rol === 'kame' ? 8 : 0;
          g.drawImage(celda.r, 16 + (L.lean || 0), 2 + dy, 36, 36, 0, 0, 36, 36);
          caras.set(celda, c);
        }
        return caras.get(celda);
      };
      // La bienvenida sólo ocurre al llegar Kaito. Perfiles y frente usan el
      // mismo ritmo. Se reutilizan celdas al retirar la mano o cerrar el abanico.
      const saludo = giro => {
        const quieto = giro ? centro : base;
        const pose = datos => mk({ giro, ...datos });
        const secuencia = (fps, claves, pasos) => {
          const celdas = [quieto, ...claves.map(pose)];
          return { fps, idle: pasos.map(i => celdas[i]) };
        };
        if (['sachi', 'sraUme', 'vendedor', 'okami', 'haru'].includes(rol)) {
          const farol = rol === 'haru';
          return secuencia(farol ? 11 : 9, [
            { cabeza: 1, pecho: 1 },
            { alcance: 2, alza: 1, gesto: 1 },
            { alcance: 4, alza: farol ? 5 : 2, gesto: 1, vuelo: -1, asoma: 1 },
            { alcance: farol ? 4 : 6, alza: farol ? 8 : 3, gesto: 1, vuelo: 1, asoma: 1, rie: true }
          ], [0,1,2,3,4,4,4,3,3,2,1,0]);
        }
        if (L.hair === 'kid' || rol === 'turista' || rol === 'kame') {
          return secuencia(12, [
            { alcance: 3, alza: 3, cabeza: 1 },
            { alcance: 7, alza: 7, gesto: 1, vuelo: -1 },
            { alcance: 8, alza: 11, gesto: 1, ola: true, bob: -1, vuelo: -1 },
            { alcance: 5, alza: 14, gesto: 1, ola: true, bob: -1, vuelo: 1, rie: true },
            { alcance: 9, alza: 13, gesto: 1, ola: true, rie: true }
          ], [0,1,2,3,4,4,5,4,4,5,3,2,1,0]);
        }
        if (rol === 'maiko' || rol === 'otohime' || rol === 'fumiko') {
          return secuencia(10, [
            { gesto: 1, cabeza: 1 },
            { gesto: 1, abanico: 1 },
            { gesto: 2, abanico: 2, vuelo: 1 },
            { gesto: 2, abanico: 3, vuelo: 1, cabeza: 1, rie: true }
          ], [0,1,2,3,4,4,4,3,3,2,1,0]);
        }
        if (rol === 'herrero' || rol === 'tetsu') {
          return secuencia(11, [
            { cabeza: 1, bob: 1 },
            { gesto: 1, alza: 2, alcance: 1 },
            { gesto: 2, alza: 6, alcance: 2, pecho: 1, vuelo: 1 },
            { gesto: 2, alza: 8, alcance: 3, pecho: 1, cabeza: -1, rie: true }
          ], [0,1,1,2,3,4,4,3,2,2,0]);
        }
        if (['granjero', 'koji', 'sabu', 'mori'].includes(rol)) {
          return secuencia(10, [
            { cabeza: 1, gesto: 1 },
            { cabeza: 2, gesto: 1, bob: 1, asoma: 1, ala: 1 },
            { cabeza: 2, gesto: 2, bob: 1, asoma: 1, ala: 2, cierra: true, vuelo: -1 },
            { cabeza: -1, pecho: 1, rie: true, vuelo: 1 }
          ], [0,1,2,3,3,2,1,4,4,0]);
        }
        // En el templo se inclinan con las cuentas en la mano. Los demás
        // se llevan la mano al pecho antes de contestar con un asentimiento.
        const inclina = tranquilo || rol === 'miko' || rol === 'akane';
        return secuencia(inclina ? 8 : 10, [
          { pecho: 1, cabeza: -1 },
          { gesto: 1, cabeza: 1, asoma: 1 },
          { gesto: 2, cabeza: 2, bob: 1, asoma: 1, vuelo: 1, cierra: inclina },
          { gesto: 2, cabeza: inclina ? 3 : 1, bob: inclina ? 2 : 0, asoma: 1, vuelo: -1, cierra: inclina, rie: !inclina }
        ], [0,1,2,3,4,4,3,2,0,0]);
      };
      return (NPCF[rol] = { bienvenida: { lado: saludo(0), frente: saludo(2) }, busto, idle, walk: zancada(false), talk, ritmo: tranquilo ? 5 : L.hair === 'kid' ? 7 : 6,
        corto: { idle, walk: zancada(true), talk },
        perfil: { idle: [ojos], walk: [ojos], talk: [ojos] },
        frente: { idle: reposo, walk: [centro], talk: [centro, habla, centro] }
      });
    };
    const oficios = { tetsu: 'tetsu', ume: 'sraUme', haru: 'haru', gen: 'yamabushi', akane: 'akane',
      okami: 'okami', momo: 'maiko', daichi: 'daichi', jokei: 'jokei', yuki: 'yuki' };
    K.rpgMapa.retratoNpc = (id, fase) => {
      const rol = oficios[id] || id;
      return LOOK[rol] ? npcFrames(rol).busto(fase) : null;
    };
    const templo = { miko: 'miko', mikoI: 'miko', yamab: 'yamabushi', yamabushi: 'yamabushi', monjez: 'monja', monjaZ: 'monja' };
    // El mapa gira bajo las figuras. Mirar hacia el héroe según la distancia
    // en pantalla también cuando las coordenadas del mundo están de canto.
    const horizontal = (dx, dy) => {
      const ang = K.rpgMapa._dbg?.view?.a || 0;
      return dx * Math.cos(ang) - dy * Math.sin(ang);
    };
    const conversarNpc = (a, hero) => {
      a.talking = 1; a.moving = 0;
      const lado = horizontal(hero.x - a.x, hero.y - a.y);
      if (Math.abs(lado) > 3) hero.face = lado > 0 ? -1 : 1;
    };
    // Las misiones conservan sus propios diálogos. Para los vecinos del mapa
    // una réplica de Kaito alterna el retrato y deja al interlocutor escuchando.
    const dialogoNpc = async (a, say) => {
      const lines = typeof a.lines === 'function' ? a.lines() : a.lines;
      for (let i = 0; i < lines.length; i++) {
        const respuesta = lines[i].kaito;
        a.talking = respuesta ? 0 : 1;
        await say(respuesta ? 'Kaito' : a.name, respuesta || lines[i], {
          n: i + 1, total: lines.length, ultima: i + 1 === lines.length && !a.act && !a.shop
        });
      }
      a.talking = 1;
    };
    const prepararNpc = (a, dibujar) => {
      const oficio = (a.ext ? oficios : templo)[a.id];
      if (oficio) a.fr = npcFrames(oficio);
      const fr = a.fr, desfase = a.t;
      let desde = a.face, destino = a.face, inicio = -1;
      let recibido = false, saludoDesde = null;
      a.distancia = 0;
      a.draw = (g, sx, sy, t) => {
        const mapa = K.rpgMapa._dbg, h = mapa?.hero;
        const distancia = h ? Math.hypot(h.x - a.x, h.y - a.y) : Infinity;
        const atento = h && (a.talking || (!a.moving && distancia < 70));
        let lado = destino, corto = false;
        if (atento) {
          const dx = horizontal(h.x - a.x, h.y - a.y);
          if (Math.abs(dx) > 5) lado = Math.sign(dx);
          else if (Math.abs(dx) < 3) lado = 0;
        } else if (a.moving) {
          const dx = horizontal(a.ux, a.uy);
          corto = Math.abs(dx) < .65;
          lado = Math.abs(dx) > .15 ? Math.sign(dx) : destino || 1;
        }
        // Dos dibujos de transición. Ninguna escala horizontal durante el giro.
        if (lado !== destino) { desde = destino; destino = lado; inicio = t; }
        const dt = t - inicio;
        a.face = (dt < .12 ? desde : destino) || 1;
        const centro = dt < .06 ? !desde : dt < .16 || !destino;
        a.fr = centro ? fr.frente : dt < .24 ? fr.perfil : corto ? fr.corto : fr;
        // Durante una charla los itinerarios se detienen. La voz y los
        // gestos usan el reloj de dibujo, que sí continúa en el diálogo.
        a.t = dt < .24 ? 0 : a.talking ? t : a.moving ? a.distancia / 18 : (t + desfase) * fr.ritmo / 1.5;
        // Dos radios distintos evitan que titilar en el umbral o girar
        // la cámara repita el saludo. Hablar y caminar tienen prioridad.
        if (distancia > 86) recibido = false;
        if (a.talking || a.moving || mapa?.busy || distancia > 86) {
          saludoDesde = null;
          if (a.talking) recibido = true;
        } else if (dt >= .24 && !recibido && distancia < 60) {
          recibido = true;
          saludoDesde = t;
        }
        if (saludoDesde != null && dt >= .24) {
          const saludo = centro ? fr.bienvenida.frente : fr.bienvenida.lado;
          const paso = (t - saludoDesde) * saludo.fps;
          if (paso < saludo.idle.length) {
            a.fr = saludo;
            a.t = paso / 1.5;
          } else saludoDesde = null;
        }
        dibujar.call(a, g, sx, sy, t);
        a.fr = fr;
      };
    };
    const moverNpc = (a, dt, hero) => {
      a.moving = 0;
      if (a.talking) return;
      const cerca = Math.hypot(hero.x - a.x, hero.y - a.y);
      if (!a.wander) return;
      a.wt -= dt;
      if (a.wt <= 0) {
        const w = a.wander[Math.floor(Math.random() * a.wander.length)];
        a.tx = w[0]; a.ty = w[1]; a.wt = rnd(3, 6);
      }
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < .01 || cerca <= 26) return;
      const avance = Math.min(d, 26 * dt);
      a.x += dx / d * avance; a.y += dy / d * avance;
      // Doce poses por 24 px de avance, dos píxeles por apoyo.
      a.distancia = (a.distancia + avance) % 24;
      a.moving = 1;
      a.ux = dx / d; a.uy = dy / d;
    };
    return (KIT = { ART, bigTree, bigCedar, willow, bigRoof, brackets, leafT, TILE, TILEG, RED, DRED, WOOD, DK, GOLD, WALL, STONE, PAPER, BRZ, LOOK, person, npcFrames, prepararNpc, moverNpc, conversarNpc, dialogoNpc, C, PX });
  };
  K.rpgMapa.towns.gion = (E) => {
    const { H, mkSpr, ramp, roof, SX } = E; const { HX, mix, clamp, bay, hash, sr, fbm, inPoly, rnd } = H;
    const TW = 1280, TH = 1060;
    const { ART, bigTree, bigCedar, willow, bigRoof, brackets, leafT, TILE, TILEG, RED, DRED, WOOD, DK, GOLD, WALL, STONE, PAPER, BRZ, LOOK, person, npcFrames, prepararNpc, moverNpc, conversarNpc, C, PX } = K.rpgMapa.kit(E);
    // ---------------------------------------------------------------- suelo
    const N = TW * TH, D = new Uint8ClampedArray(N * 4), BL = new Uint8Array(N);
    const inR = (x, y, r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
    const POND = { x: 1020, y: 760, rx: 150, ry: 92 };
    const STREET = [568, 560, 712, 1060], SANDO = [598, 220, 682, 520], PLAZA = [360, 500, 920, 640], LANE = [900, 600, 1110, 640], LANE2 = [200, 640, 568, 676];
    const DECK = [866, 744, 1174, 778];
    const MOSS = ['#4e7a3a', '#5a8a40', '#669846', '#76a650'].map(HX), GRAV = ['#bdb8ac', '#cac6ba', '#d6d2c6', '#e4e0d4'].map(HX), STN = ['#8a8680', '#9c988e', '#aca89c', '#bcb8ac'].map(HX), WATER = ['#13355d', '#155b79', '#177777', '#349381','#4ab799','#84dbb8','#9be6cd'].map(HX), DIRT = ['#9a7e5a', '#a88a64', '#b4966e', '#c2a47a'].map(HX), FOR = ['#2a4a30', '#325634', '#3a6238', '#446e3e'].map(HX);
    const paving = (x, y, ox, oy) => { const ry = Math.floor((y - oy) / 12), yy = (y - oy) % 12; const off = (ry * 37) % 24; const sx = x - ox + off; let i0 = 0, acc = 0, wv = 0; // ancho de piedras variable por fila
      for (let k = 0; k < 60; k++) { wv = 16 + Math.floor(hash(ry, k) * 14); if (acc + wv > sx) { i0 = k; break; } acc += wv; } const xx = sx - acc; if (yy === 0 || xx === 0) return HX('#6a665e'); const base = STN[1 + Math.floor(hash(ry, i0 + 99) * 3) % 3]; if (yy === 1 || xx === 1) return mix(base, [255, 255, 255], .25); if (yy === 11 || xx === wv - 1) return mix(base, [40, 30, 40], .25); return hash(x, y) > .96 ? mix(base, [60, 60, 60], .15) : base; };
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x, b = bay(x, y), n = hash(x >> 2, y >> 2), n1 = hash(x, y); let c; const L = fbm(x * .01, y * .01, 7);
      const pd = ((x - POND.x) / POND.rx) ** 2 + ((y - POND.y) / POND.ry) ** 2 + (fbm(x * .03, y * .03, 2) - .5) * .25;
      if (x < 96 || x > TW - 96 || y < 96) { c = FOR[clamp(Math.floor(1.5 + (L - .5) * 3 + b), 0, 3)]; BL[i] = 1; }
      else if (pd<1) {
        const onda = H.vn(x*.036,y*.11,81)*1.8 + hash(x>>3,y>>1)*.8;
        const k = clamp(Math.floor(pd*4+onda-.6),0,6);
        c = WATER[hash(x>>3,y)>.96 ? Math.min(6,k+2) : k];
        if (pd>.965) c=WATER[n1>.2 ? 6 : 4];
        BL[i] = inR(x,y,DECK) ? 0 : 1;
      }
      else if (pd < 1.16) { const rock = fbm(x * .12, y * .12, 5); c = STN[clamp(Math.floor(rock * 4 + b * .6 - .4), 0, 3)]; if (rock < .4) c = MOSS[1]; BL[i] = rock > .45 && !inR(x, y, DECK) ? 1 : 0; }
      else if (inR(x, y, STREET) || inR(x, y, SANDO) || inR(x, y, PLAZA)) c = paving(x, y, 0, 0);
      else if (inR(x, y, LANE) || inR(x, y, LANE2)) { c = DIRT[clamp(Math.floor(1.5 + (n - .5) * 2 + b * .8), 0, 3)]; if (n1 > .97) c = DIRT[0];
        const L = y<640 ? LANE : LANE2;
        if (Math.min(x-L[0],L[2]-x,y-L[1],L[3]-y)<H.vn(x*.091,y*.091,23)*8) c=MOSS[1+(n>.55 ? 1 : 0)];
      }
      else if (y < 500) { // grava rastrillada del recinto
        const wave = Math.sin(x * .045) * 2; const line = ((y + wave) % 7 + 7) % 7; c = GRAV[line < 1 ? 0 : line < 2 ? 1 : clamp(Math.floor(2 + (n - .5) + b * .6), 1, 3)]; if (n1 > .985) c = GRAV[0]; }
      else { c = MOSS[clamp(Math.floor(1.5 + (L - .5) * 3 + (n - .5) * 1.2 + b * .9), 0, 3)]; if (n1 > .985) c = MOSS[3]; if (n1 < .006) c = [[255, 250, 240], [250, 200, 220]][(x + y) % 2]; }
      const o = i * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
    // hojas de loto en el estanque
    const rr = sr(44); for (let k = 0; k < 16; k++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * .8; const cx = POND.x + Math.cos(a) * POND.rx * d, cy = POND.y + Math.sin(a) * POND.ry * d; if (Math.abs(cy - (DECK[1] + DECK[3]) / 2) < 26) continue; const R = 4 + rr() * 4; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { if (x * x + y * y * 1.6 > R * R) continue; if (x > 0 && Math.abs(y) < 1) continue; const o = ((Math.round(cy + y)) * TW + Math.round(cx + x)) * 4; const c = HX(x * x + y * y < 3 ? '#8ac060' : '#5a9a48'); D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; } if (rr() < .5) { const o = (Math.round(cy - 1) * TW + Math.round(cx - 1)) * 4; D[o] = 255; D[o + 1] = 170; D[o + 2] = 200; D[o + 4] = 255; D[o + 5] = 210; D[o + 6] = 230; } }
    // ---------------------------------------------------------------- objetos
    const O = []; const place = (spr, x, y, o = {}) => { const ob = Object.assign({ x, y, spr, k: 'static' }, o); O.push(ob); return ob; };
    const block = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0 | 0); y < Math.min(TH, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(TW, x1); x++) BL[y * TW + x] = 1; };
    const blockC = (cx, cy, r) => block(cx - r, cy - r * .6, cx + r, cy + r * .6);
    // muros
    const wn = ART.wallN(TW - 192); place(wn, TW / 2, 128); block(96, 96, TW - 96, 126);
    const ws = ART.wallN(440); place(ws, 96 + 220 - 2, TH - 18); place(ws, TW - 96 - 220 + 2, TH - 18); block(96, TH - 40, 560, TH); block(720, TH - 40, TW - 96, TH);
    // bosque fuera de los muros
    const outT = Array.from({ length: 5 }, (_, i) => bigCedar(i, 70, 170)); const r = sr(9);
    for (let x = 20; x < TW; x += 38) place(outT[Math.floor(r() * 5)], x + r() * 10, 86 + r() * 10, { k: 'tree', amp: .6 });
    for (let y = 150; y < TH; y += 44) { place(outT[Math.floor(r() * 5)], 40 + r() * 30, y, { k: 'tree', amp: .6 }); place(outT[Math.floor(r() * 5)], TW - 40 - r() * 30, y, { k: 'tree', amp: .6 }); }
    // templo
    place(ART.hondo(), 640, 262); block(430, 150, 850, 262);
    place(ART.pagoda(), 970, 300); block(925, 270, 1015, 300);
    place(ART.shoro(), 300, 300); block(230, 270, 370, 300);
    const tor = ART.torii(); place(tor, 640, 520); blockC(551, 514, 9); blockC(729, 514, 9);
    const t2 = place(ART.komainu(0), 560, 360); const t3 = place(ART.komainu(1), 720, 360, {}); t3.flip = 1; blockC(560, 352, 24); blockC(720, 352, 24);
    [[566, 450], [714, 450], [566, 300], [714, 300], [200, 470], [1100, 470]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 13); });
    place(ART.chozuya(), 450, 410); block(395, 376, 505, 410);
    place(ART.incienso(), 640, 340, { smoke: 1 }); blockC(640, 334, 22);
    // plaza: cerezo gigante, pozo, banca y gato
    const sak = bigTree(3, 'sakura', 240, 250); place(sak, 455, 610, { k: 'tree', kind: 'sakura', amp: .9 }); blockC(455, 604, 14);
    place(ART.ido(), 830, 590); blockC(830, 578, 30);
    place(ART.bench(), 760, 640);
    const cat = place(ART.cat(), 762, 630, { cat: 1 });
    // estanque: puente rojo, sauce y faroles de nieve
    place(ART.bridge(0), 1020, DECK[1] - 2, { arco: 1 }); place(ART.bridge(1), 1020, DECK[3] + 2, { arco: 1 }); place(willow(1), 1150, 690, { k: 'tree', kind: 'willow', amp: 2.2 }); blockC(1150, 684, 10);
    [[884, 840], [1160, 840], [900, 680]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 13); });
    // calle de machiya
    const houses = [[450, 760, '#2e4a8a', 'Posada del Grulla', 0, 1], [450, 980, '#3a3a3a', 'Herrería Tetsu', 1, 1], [830, 760, '#c8302e', 'Dulces de Sachi', 2, 0], [830, 980, '#5a3a7a', 'Casa de té', 3, 0]];
    const SH = houses.map(([x, y, col, name, s2, k]) => { place(ART.machiya(s2, { noren: col, kanban: k }), x, y); block(x - 106, y - 70, x + 106, y); return { x, y, name }; });
    place(ART.kasa(), 920, 780, {}); blockC(925, 770, 10);
    // árboles del jardín
    [[200, 600, 'broad'], [1100, 560, 'momiji'], [180, 860, 'momiji'], [1110, 960, 'broad'], [330, 420, 'momiji'], [1120, 380, 'broad'], [170, 330, 'broad']].forEach(([x, y, k], i) => { place(bigTree(i + 20, k, 150, 170), x, y, { k: 'tree', kind: k, amp: .8 }); blockC(x, y - 4, 12); });
    // arbustos en flor, barriles y cercas de bambú
    const SHR = Array.from({ length: 6 }, (_, i) => ART.shrub(i)); const rs = sr(71); let put = 0;
    for (let k = 0; k < 400 && put < 46; k++) { const x = 120 + rs() * (TW - 240), y = 150 + rs() * (TH - 220); let free = true; for (let dy = -26; dy <= 6 && free; dy += 4) for (let dx = -30; dx <= 30; dx += 5) { const X = (x + dx) | 0, Y = (y + dy) | 0; if (BL[Y * TW + X]) { free = false; break; } }
      if (!free || inR(x, y, STREET) || inR(x, y, PLAZA) || inR(x, y, SANDO) || inR(x, y, LANE) || inR(x, y, LANE2) || y < 500 && Math.abs(x - 640) < 200 || Math.hypot(x - 640, y - (TH - 70)) < 80) continue; if (O.some(o => Math.abs(o.x - x) < 46 && Math.abs(o.y - y) < 30)) continue; place(SHR[put % 6], x, y, { k: 'tree', amp: .25 }); blockC(x, y - 6, 20); put++; }
    [[364, 1010], [384, 1014], [540, 1012]].forEach(([x, y]) => { place(ART.barrel(), x, y); blockC(x, y - 4, 11); });
    const fen = ART.fence(120); [[250, 700], [250, 900], [1030, 900], [1030, 1010]].forEach(([x, y]) => { place(fen, x, y); block(x - 60, y - 6, x + 60, y); });
    place(ART.romon(), 640, TH + 6); block(480, TH - 40, 600, TH); block(680, TH - 40, 800, TH);
    const NPCS = [
      { id: 'monje', name: 'Monje Ryōan', look: 'monje', x: 803, y: 387, lines: ['En Gion guardamos las palabras que la gente olvida. ¿Quieres oír una?', { kaito: '¿Dónde la guardáis?' }, 'Toca la campana grande. Escucha justo cuando creas que ya se ha callado.'] },
      { id: 'nina', name: 'Hana', look: 'nina', x: 941, y: 570, wander: [[920, 562], [988, 585], [944, 595]], lines: ['¡Mira! Ese koi se sabe tu nombre.', { kaito: '¿Y cómo lo dice?' }, 'Abre la boca. «Kai». Sopla una burbuja. «To».'] },
      { id: 'herrero', name: 'Tetsu el herrero', look: 'herrero', x: 315, y: 927, lines: ['Veo que cuidas el filo. A ver esas manos… Bien. Vamos a buscarte algo que aguanten.'], shop: 'gion-herreria' },
      { id: 'abuela', name: 'Abuela Fumi', look: 'abuela', x: 560, y: 590, wander: [[540, 590], [600, 600]], lines: ['De niña me escondía del Silencio detrás del torii. Hace años que no me cabe ni un codo.', { kaito: '¿Y detrás de esa roca enorme?' }, '¡Ni hablar! Un amigo fuerte podría moverla. Y adiós escondite.'] },
      { id: 'sachi', name: 'Sachi', look: 'sachi', x: 758, y: 797, lines: ['¡Dango de tres colores! Rosa por las flores, blanco por la nieve y verde por los brotes.'], shop: 'gion-dango' },
      { id: 'nino', name: 'Ren pequeño', look: 'nino', x: 680, y: 870, wander: [[620, 860], [700, 900], [660, 940], [610, 900]], lines: ['He practicado tu paso de samurái. ¡Mira!', { kaito: 'Lo haces mejor que yo. ¿Cuál es el truco?' }, 'Los zapatos de mi hermano. Me van dos tallas grandes.'] }
    ];
    const SPOTS = { momo: [741, 555], okami: [972, 959], templo: [700, 410], plaza: [560, 590], pozo: [800, 640], calle: [700, 860], tienda: [470, 1004], puente: [1000, 720] };
    const extra = (() => { try { return K.rpgM && K.rpgM.npcs ? K.rpgM.npcs('gion') || [] : []; } catch (e) { return []; } })();
    extra.forEach((n, i) => { const sp = SPOTS[n.id] || SPOTS[n.spot] || [n.x, n.y]; NPCS.push({ id: n.id, name: n.name || n.n, look: n.look || ['nino', 'sachi', 'abuela', 'herrero'][i % 4], x: sp[0] || 640, y: sp[1] || 700, mark: n.mark, ext: 1 }); });
    const AC = NPCS.map(n => Object.assign({ fr: npcFrames(n.look), face: -1, t: rnd(0, 3), tx: n.x, ty: n.y, hx: n.x, hy: n.y, wt: rnd(1, 4), talking: 0 }, n));
    const drawNpc = function (g, sx, sy, T2) { const a = this; const set = a.talking ? a.fr.talk : a.moving ? a.fr.walk : a.fr.idle; const f = set[Math.floor(a.t * (a.moving ? 9 : a.talking ? 6 : 1.5)) % set.length]; g.drawImage(a.face < 0 ? f.l : f.r, Math.round(sx - 34), Math.round(sy - 66));
      let mk = a.mark; try { if (a.ext && K.rpgM && K.rpgM.npcs) { const m = (K.rpgM.npcs('gion') || []).find(q => q.id === a.id); if (m) mk = m.mark; } } catch (e) { } if (mk) { const bx = Math.round(sx), by = Math.round(sy - 82 - Math.abs(Math.sin(T2 * 3)) * 3); g.fillStyle = '#1a0f22'; g.fillRect(bx - 4, by - 1, 9, 14); g.fillStyle = mk === '?' ? '#7fd8ff' : '#ffd27a'; if (mk === '?') { g.fillRect(bx - 2, by, 5, 2); g.fillRect(bx + 1, by + 2, 2, 3); g.fillRect(bx - 1, by + 5, 3, 2); g.fillRect(bx - 1, by + 9, 3, 2); } else { g.fillRect(bx - 1, by, 3, 8); g.fillRect(bx - 1, by + 9, 3, 3); } } };
    AC.forEach(a => prepararNpc(a, drawNpc));
    // palomas que vuelan si te acercas
    const DOVES = Array.from({ length: 11 }, (_, i) => ({ x: 600 + rnd(-140, 160), y: 540 + rnd(-20, 80), hx: 0, hy: 0, fly: 0, vx: 0, vy: 0, z: 0, t: rnd(0, 5), peck: rnd(0, 3) })); DOVES.forEach(d => { d.hx = d.x; d.hy = d.y; });
    const KOI = Array.from({ length: 8 }, (_, i) => ({ a: rnd(0, 6.28), s: rnd(.15, .35) * (i % 2 ? 1 : -1), r: rnd(.3, .8), c: [['#ff7a2a', '#fff4e0'], ['#f4f0e8', '#e83a2a'], ['#ffb02a', '#ffffff'], ['#e83a2a', '#1a1a1a']][i % 4] }));
    const smoke = []; let bellSwing = 0;
    // ---------------------------------------------------------------- ensamblar
    H.ambientar('gion',D,TW,TH,O);
    const ground = document.createElement('canvas'); ground.width = TW; ground.height = TH; ground.getContext('2d').putImageData(new ImageData(D, TW, TH), 0, 0);
    const mm = document.createElement('canvas'); mm.width = TW / 8; mm.height = TH / 8; const mg = mm.getContext('2d'); mg.imageSmoothingEnabled = true; mg.drawImage(ground, 0, 0, mm.width, mm.height); mg.fillStyle = '#3a4258'; [[430, 150, 850, 262], [925, 220, 1015, 300], [230, 250, 370, 300], [344, 690, 556, 760], [344, 910, 556, 980], [724, 690, 936, 760], [724, 910, 936, 980]].forEach(([a, b, c, d]) => mg.fillRect(a / 8, b / 8, (c - a) / 8, (d - b) / 8));
    O.sort((a, b) => a.y - b.y); const BK = 64, buckets = Array.from({ length: Math.ceil(TH / BK) + 8 }, () => []); O.forEach(o => { if (!o.arco) buckets[clamp(Math.floor(o.y / BK), 0, buckets.length - 1)].push(o); }); let maxH = 0; O.forEach(o => maxH = Math.max(maxH, o.spr.h));
    O.forEach(o => { if (o.flip) { const c2 = document.createElement('canvas'); c2.width = o.spr.w; c2.height = o.spr.h; const g2 = c2.getContext('2d'); g2.translate(o.spr.w, 0); g2.scale(-1, 1); g2.drawImage(o.spr.cv, 0, 0); o.spr = Object.assign({}, o.spr, { cv: c2 }); } });
    const blocked = (x, y) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= TW || y >= TH) return true; if (BL[y * TW + x]) return true; for (const a of AC) if (Math.abs(a.x - x) < 9 && Math.abs(a.y - y) < 5) return true; return false; };
    const nearHouse = (x, y) => SH.find(h => Math.abs(h.x - x) < 40 && y > h.y - 4 && y < h.y + 26);
    // El tablero curvo mantiene la altura de los pies durante el giro. Las
    // tablas pivotan sobre sus extremos y cada poste sigue de pie en su apoyo.
    const largo = DECK[2]-DECK[0], fondo = DECK[3]-DECK[1];
    const altura = x => Math.sin(clamp(x/largo,0,1)*Math.PI)*30;
    const lift = (x,y) => inR(x,y,DECK) ? altura(x-DECK[0]) : 0;
    const tablas = mkSpr(largo,fondo,p => {
      const cedro = ['#351c37','#663138','#964032','#b75931','#d47b3e','#eeaa56','#ffce6b'].map(HX);
      for (let i=0;i<largo;i++) for (let j=0;j<fondo;j++) {
        const luz = hash(i>>3,1)*1.6 + hash(i,j>>3)*.8;
        const v = i%8===0 ? 0 : i%8===1 ? 5 : 2+Math.floor(luz);
        const k = j<3 || j>fondo-3 ? 1 : j<9 ? v-1 : v;
        p.set(i,j,cedro[Math.max(0,k)]);
        if (i%8===4 && (j===5 || j===fondo-5)) p.set(i,j,cedro[0]);
      }
    },{outline:false}).cv;
    const poste = mkSpr(9,26,p => {
      p.rr(2,6,5,19,1,RED); p.rr(1,21,7,4,0,DK);
      p.rr(1,6,7,3,0,GOLD); p.ell(4,4,3,3,GOLD); p.set(3,3,[255,239,130]);
    },{k:.6}).cv;
    const puente = (g,cam,W,Hh,Vx,Vy) => {
      const u=DECK[0]-cam.x, v=DECK[1]-cam.y;
      if (u>W || u+largo<0 || v>Hh+52 || v+fondo<0) return;
      const x0=Vx(u,v), y0=Vy(u,v);
      const ax=Vx(u+1,v)-x0, ay=Vy(u+1,v)-y0, bx=Vx(u,v+1)-x0, by=Vy(u,v+1)-y0;
      g.save();
      const lado = (x,y,h=0) => g.setTransform(1,0,0,1,Math.round(x0+x*ax+y*bx),Math.round(y0+x*ay+y*by-h));
      const seccion = (x,y,h=0) => {
        const a=altura(x), pendiente=(altura(x+11)-a)/11;
        g.setTransform(ax,ay-pendiente,bx,by,x0+x*ax+y*bx,y0+x*ay+y*by-a-h);
      };
      for (const x of [69,154,239]) for (const y of [0,fondo]) {
        lado(x,y,altura(x));
        g.fillStyle='#441832'; g.fillRect(-4,0,8,altura(x)+2);
        g.fillStyle='#aa3523'; g.fillRect(-3,0,3,altura(x));
      }
      for (let x=0;x<largo;x+=11) {
        seccion(x,0);
        g.drawImage(tablas,x,0,11,fondo,0,0,11,fondo);
      }
      for (const y of [0,fondo-1]) {
        for (let x=0;x<largo;x+=11) {
          seccion(x,y); g.fillStyle='#53152b'; g.fillRect(0,-1,11,3);
          seccion(x,y,13); g.fillStyle='#891527'; g.fillRect(0,-2,11,4);
          g.fillStyle='#ff6740'; g.fillRect(0,-2,11,2);
        }
        for (let i=0;i<=12;i++) {
          const x=largo*i/12;
          lado(x,y,altura(x));
          g.drawImage(poste,-4,-23);
        }
      }
      g.restore();
    };
    const scene = { id: 'gion', lift, puente, zoom: 360, name: 'Gion', kanji: '祇園', sub: 'Ciudad del templo', w: TW, h: TH, ground, mini: mm, miniK: 8, buckets, BK, maxH, blocked, light: 'rgba(255,220,160,.12)',
      start: { x: 640, y: TH - 70 }, exitTo: { x: 640, y: TH }, leafCol: { sakura: ['#ffd0e0', '#f8a8c8', '#ffffff'], momiji: ['#e85030', '#f08a30'], broad: ['#7ab84e'], willow: ['#9ad060'] },
      marks: [{ x: 640, y: 240, k: 'templo' }, { x: 450, y: 980, k: 'ciudad' }, { x: 830, y: 760, k: 'ciudad' }, { x: 640, y: TH - 20, k: 'aldea' }],
      regionAt: (x, y) => ({ name: y < 520 ? 'Templo de Gion' : x > 900 && y < 900 ? 'Estanque de los koi' : y < 660 ? 'Plaza del cerezo' : 'Calle de las machiya' }),
      actors: () => AC.concat(DOVES.filter(d => !d.gone).map(d => ({ y: d.y + (d.fly ? 40 : 0), x: d.x, shadow: false, draw: (g, sx, sy, T2) => { const fl = d.fly && Math.sin(T2 * 30 + d.t) > 0; const yy = Math.round(sy - d.z); g.fillStyle = 'rgba(20,16,40,.25)'; if (d.z < 60) g.fillRect(Math.round(sx) - 2, Math.round(sy) + 1, 5, 1); g.fillStyle = '#6a6a7a'; g.fillRect(Math.round(sx) - 2, yy - 3, 5, 3); g.fillStyle = '#8a8a9a'; g.fillRect(Math.round(sx) - 1, yy - 4, 3, 1); g.fillStyle = '#5a5a6a'; const hx = d.vx < 0 ? -3 : 3; g.fillRect(Math.round(sx) + hx, yy - 5 + (d.fly ? 0 : Math.round(Math.max(0, Math.sin(T2 * 3 + d.peck)) * 2)), 2, 2); g.fillStyle = '#9ad0a0'; g.fillRect(Math.round(sx) + hx, yy - 3, 1, 1); if (d.fly) { g.fillStyle = '#b8b8c8'; g.fillRect(Math.round(sx) - 5, yy - (fl ? 6 : 3), 4, 1); g.fillRect(Math.round(sx) + 2, yy - (fl ? 6 : 3), 4, 1); } } }))),
      get triggers() { const tr = [{ x: 640, y: TH - 14, r: 26, exit: 1 }];
        AC.forEach(a => tr.push({ x: a.x, y: a.y, r: 14, talk: (say, hero) => talkTo(a, say, hero), label: 'Hablar' }));
        tr.push({ x: 640, y: 290, r: 34, talk: (say) => pray(say), label: 'Rezar' }); tr.push({ x: 300, y: 312, r: 36, talk: (say) => bell(say), label: 'Tocar la campana' }); tr.push({ x: 450, y: 420, r: 30, talk: (say) => purify(say), label: 'Purificarse' }); tr.push({ x: 830, y: 604, r: 26, talk: (say) => say('', 'El agua del pozo está fría y huele a piedra. Al fondo brilla algo… ¿una moneda?'), label: 'Mirar el pozo' });
        SH.forEach(h => tr.push({ x: h.x, y: h.y + 10, r: 22, talk: (say) => shop(h, say), label: 'Entrar' })); return tr; },
      update(dt, T2, hero, PT) { AC.forEach(a => moverNpc(a, dt, hero));
        DOVES.forEach(d => { d.t += dt; const dh = Math.hypot(hero.x - d.x, hero.y - d.y); if (!d.fly && dh < 46) { d.fly = 1; const a = Math.atan2(d.y - hero.y, d.x - hero.x) + rnd(-.5, .5); d.vx = Math.cos(a) * rnd(60, 90); d.vy = Math.sin(a) * 30; if (Math.random() < .4) SX.bird(); }
          if (d.fly === 1) { d.x += d.vx * dt; d.y += d.vy * dt; d.z += 70 * dt; if (d.z > 260) { d.fly = 2; d.ret = rnd(4, 8); } } else if (d.fly === 2) { d.ret -= dt; if (d.ret <= 0 && Math.hypot(hero.x - d.hx, hero.y - d.hy) > 120) { d.x = d.hx; d.y = d.hy; d.z = 160; d.fly = 3; } } else if (d.fly === 3) { d.z = Math.max(0, d.z - 90 * dt); if (!d.z) d.fly = 0; } else if (Math.random() < dt * .3) { d.x += rnd(-4, 4); d.vx = rnd(-1, 1); } });
        // humo del incienso
        if (Math.random() < dt * 14) smoke.push({ x: 640 + rnd(-8, 8), y: 304, vy: -rnd(10, 16), life: rnd(2.5, 4), t: 0, s: rnd(1, 2) });
        for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.life -= dt; if (s.life <= 0) smoke.splice(i, 1); }
        bellSwing *= Math.pow(.4, dt); },
      drawUnder(g, cam, T2) { // koi bajo el agua y agua de la fuente
        KOI.forEach(k => { k.a += k.s * .016; const x = POND.x + Math.cos(k.a) * POND.rx * k.r * .85, y = POND.y + Math.sin(k.a * 1.3) * POND.ry * k.r * .75; if (Math.abs(y - (DECK[1] + DECK[3]) / 2) < 22) return; const sx = Math.round(x - cam.x), sy = Math.round(y - cam.y); const dir = Math.sign(-Math.sin(k.a) * k.s) || 1; const w = Math.round(Math.sin(T2 * 9 + k.r * 10) * 1); g.globalAlpha = .85; g.fillStyle = k.c[0]; g.fillRect(sx - 3, sy, 7, 2); g.fillRect(sx - 1, sy - 1, 4, 1); g.fillStyle = k.c[1]; g.fillRect(sx + (dir > 0 ? 1 : -2), sy, 2, 1); g.fillStyle = k.c[0]; g.fillRect(sx - dir * 5, sy + w, 2, 2); g.globalAlpha = 1; });
        for (let i = 0; i < 6; i++) { const y = ((T2 * 50 + i * 4) % 22); g.fillStyle = i % 2 ? '#e8f8ff' : '#9ad8ff'; g.fillRect(Math.round(450 + 36 - cam.x), Math.round(410 - 34 + y - cam.y), 1, 2); }
        // reflejos que brillan en el estanque
        for (let i = 0; i < 26; i++) { const a = hash(i, 3) * 6.28, d = Math.sqrt(hash(i, 4)) * .9; const x = POND.x + Math.cos(a) * POND.rx * d, y = POND.y + Math.sin(a) * POND.ry * d; if (Math.sin(T2 * 1.7 + i) < .6 || (y > DECK[1] - 4 && y < DECK[3] + 4)) continue; g.fillStyle = 'rgba(235,250,255,.8)'; g.fillRect(Math.round(x - cam.x) - 1, Math.round(y - cam.y), 3, 1); } },
      drawOver(g, cam, T2, W, Hh, wind) { for (const s of smoke) { const k = s.t / (s.t + s.life); const x = s.x + Math.sin(s.t * 1.4 + s.x) * 4 + s.t * wind * 6, y = s.y + s.vy * s.t; g.fillStyle = `rgba(236,232,240,${(1 - k) * .55})`; const r2 = Math.round(1 + k * 4); g.fillRect(Math.round(x - cam.x - r2 / 2), Math.round(y - cam.y), r2, r2); }
      },
      extraLeaves(PT, cam, W, Hh, dt, wind) { if (Math.random() < dt * 5) PT.push({ leaf: 1, x: cam.x + rnd(-40, W), y: cam.y - 4, gy: cam.y + rnd(Hh * .3, Hh), vx: 0, vy: rnd(10, 18), ph: rnd(0, 6), life: 14, c: Math.random() < .7 ? '#ffc8dc' : '#ffffff', s: 1 }); },
      onEnter() { SX.enter(); }
    };
    // ---------------------------------------------------------------- acciones
    const talkTo = async (a, say, hero) => { conversarNpc(a, hero);
      if (a.ext && K.rpgM && K.rpgM.talk) { try { await K.rpgM.talk(a.id, { say, town: 'gion' }); } catch (e) { } a.talking = 0; return; }
      await KIT.dialogoNpc(a, say); if (a.shop && K.rpgM && K.rpgM.shop) { try { await K.rpgM.shop(a.shop, { say }); } catch (e) { } } a.talking = 0; };
    const shop = async (h, say) => { if (K.rpgM && K.rpgM.shop) { try { await K.rpgM.shop('gion-' + h.name.toLowerCase().split(' ')[0], { say, name: h.name }); return; } catch (e) { } } await say(h.name, h.name.startsWith('Herrer') ? 'El fuego de la fragua ruge. Aquí se venderán armas cuando tengas monedas ryō.' : h.name.startsWith('Dulces') ? 'Huele a azúcar tostado y a té verde.' : 'Las puertas de papel están cerradas. Se oyen risas adentro.'); };
    const pray = async (say) => { const a = (f, d, delay, v = .05) => setTimeout(() => SX.bird && null, 0); try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const ring = (f, t0) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, ac.currentTime + t0); g.gain.exponentialRampToValueAtTime(.05, ac.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t0 + .6); o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + .7); }; [0, .08, .16, .3, .38].forEach((t, i) => ring(1800 + i * 120, t)); const clap = (t0) => { const b = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 3; const n = ac.createBufferSource(); n.buffer = b; const g = ac.createGain(); g.gain.value = .25; n.connect(g); g.connect(ac.destination); n.start(ac.currentTime + t0); }; clap(1.1); clap(1.45); } catch (e) { }
      await say('', 'Kaito echa una moneda, hace sonar la campana y junta las manos dos veces.'); await say('', 'Por un momento, el viento trae un murmullo de palabras antiguas.'); };
    const bell = async (say) => { bellSwing = 1; try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [110, 220, 331, 441].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * (1 + i * .003); g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.16 / (i + 1), ac.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + 5); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 5.1); }); } catch (e) { }
      DOVES.forEach(d => { if (!d.fly) { d.fly = 1; const a = rnd(0, 6.28); d.vx = Math.cos(a) * 80; d.vy = Math.sin(a) * 30; } }); await say('', '¡GOOONG! El sonido de la campana rueda sobre los techos de Gion.'); };
    const purify = async (say) => { try { SX.shoji && null; } catch (e) { } await say('', 'Kaito se lava la mano izquierda, luego la derecha, y se enjuaga la boca. El agua está helada.'); };
    return scene;
  };
})();
