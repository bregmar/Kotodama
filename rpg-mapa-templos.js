// Kotodama RPG · templos recorribles: recintos de Kurama, Fushimi Inari y Zōjō-ji, y el interior de las
// salas principales (Gion, Hoshimura, Asakusa, Kurama, Inari, Zōjō-ji). Pedido de Mario 2026-12-20:
// «templos bien hechos y mucho detalle». Usa el motor K.rpgMapa.buildTown de rpg-mapa-pueblos.js.
// Ids de escena: kurama, inari, zojoji (recintos) y hondo-<lugar> (por dentro).
(function () {
  const K = window.K || (window.K = {}); K.rpgMapa = K.rpgMapa || {}; K.rpgMapa.towns = K.rpgMapa.towns || {};
  const say2 = (t) => (say) => say('', t);

  // ------------------------------------------------------------------ arte de interiores
  const kitIn = (E) => { if (K.rpgMapa._kitIn) return K.rpgMapa._kitIn; const { H, mkSpr, ramp } = E; const { HX, mix, clamp, hash, sr } = H; const KT = K.rpgMapa.kit(E); const { GOLD, WOOD, DK, RED, STONE, PAPER, BRZ } = KT;
    const halo = (p, cx, cy, r, R, flames) => { for (let a = 0; a < 6.283; a += .004) for (let d = r - 5; d < r; d += .6) p.set(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.05, R[d > r - 1.5 ? 4 : d < r - 4 ? 1 : 3]); for (let d = 0; d < r - 6; d += .7) for (let a = 0; a < 6.283; a += 1.6 / (d + 1)) { const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 1.05; if (p.a(x, y)) continue; const k = (d / r); p.set(x, y, k > .75 ? R[2] : (Math.floor(d / 6) % 2 ? mix(R[1], [40, 20, 20], .3) : mix(R[2], [60, 30, 20], .4))); }
      if (flames) for (let k = 0; k < 22; k++) { const a = -Math.PI + k / 21 * Math.PI * 2.0 - Math.PI * .0; if (Math.sin(a) > .55) continue; const x = cx + Math.cos(a) * (r + 2), y = cy + Math.sin(a) * (r + 2) * 1.05; p.poly([[x - 4, y + 2], [x + 4, y + 2], [x + Math.cos(a) * 12 + Math.sin(k) * 2, y + Math.sin(a) * 12 - 3]], R); } };
    const lotus = (p, cx, y, w, R) => { for (let k = 0; k < 9; k++) { const x = cx - w / 2 + (k + .5) * w / 9; p.ell(x, y, w / 14, 10, R, { b: .1 }); p.set(x, y - 7, R[4]); } p.rr(cx - w / 2 + 4, y + 6, w - 8, 10, 3, R); for (let k = 0; k < 7; k++) { const x = cx - w / 2 + 10 + k * (w - 20) / 6; p.ell(x, y + 14, w / 11, 6, R, { b: -.1 }); } };
    const seatedBuddha = (p, cx, base, sc, Bd, robe) => { const s = sc; // cuerpo sentado en flor de loto
      p.ell(cx, base - 26 * s, 46 * s, 22 * s, robe); p.rr(cx - 30 * s, base - 92 * s, 60 * s, 70 * s, 18 * s, robe); p.cap(cx - 28 * s, base - 80 * s, cx - 38 * s, base - 40 * s, 10 * s, robe); p.cap(cx + 28 * s, base - 80 * s, cx + 38 * s, base - 40 * s, 10 * s, robe);
      p.ell(cx, base - 36 * s, 18 * s, 8 * s, Bd); p.ell(cx - 6 * s, base - 38 * s, 7 * s, 5 * s, Bd); p.ell(cx + 6 * s, base - 38 * s, 7 * s, 5 * s, Bd); // manos en mudra
      for (let k = 0; k < 5; k++) p.line(cx - 22 * s + k * 9 * s, base - 84 * s, cx - 14 * s + k * 7 * s, base - 30 * s, robe[1]);
      p.rr(cx - 9 * s, base - 104 * s, 18 * s, 16 * s, 4 * s, Bd); p.ell(cx, base - 120 * s, 18 * s, 20 * s, Bd); for (let i = 0; i < 26; i++) { const a = -Math.PI + (i % 9) / 8 * Math.PI, rr2 = 15 * s + Math.floor(i / 9) * -3 * s; p.ell(cx + Math.cos(a) * rr2, base - 124 * s + Math.sin(a) * rr2 * .9, 2.6 * s, 2.6 * s, Bd, { b: .2 }); } p.ell(cx, base - 142 * s, 7 * s, 6 * s, Bd, { b: .3 });
      p.ell(cx - 18 * s, base - 116 * s, 3 * s, 10 * s, Bd); p.ell(cx + 18 * s, base - 116 * s, 3 * s, 10 * s, Bd); p.line(cx - 9 * s, base - 120 * s, cx - 3 * s, base - 119 * s, Bd[0]); p.line(cx + 3 * s, base - 119 * s, cx + 9 * s, base - 120 * s, Bd[0]); p.set(cx, base - 126 * s, Bd[4]); p.line(cx - 3 * s, base - 108 * s, cx + 3 * s, base - 108 * s, Bd[1]); p.ell(cx, base - 132 * s, 1.6 * s, 1.6 * s, Bd, { b: .6 }); };
    const A = {
      // pared del fondo: vigas, kumimono dorados, paneles pintados, cortina
      backWall(w, o = {}) { const h = 180; const WL = ramp(o.wall || '#5a2e22'), PIL = ramp(o.pillar || '#b8302a'), PANEL = ramp(o.panel || '#c8a050'); return mkSpr(w, h, (p) => { p.rr(0, 0, w, h, 0, WL[1], { flat: 1 });
        // techo de casetones (gōtenjō)
        for (let y = 0; y < 46; y++) for (let x = 0; x < w; x++) { const gx = x % 22, gy = y % 15; p.set(x, y, gx < 2 || gy < 2 ? WL[0] : (gx === 11 && gy === 7) ? GOLD[4] : mix(o.ceil ? HX(o.ceil) : [40, 70, 60], WL[2], (hash(x / 22 | 0, y / 15 | 0) * .3))); }
        p.rr(0, 46, w, 10, 0, PIL[1], { flat: 1 }); for (let x = 6; x < w; x += 12) { p.rr(x, 48, 8, 6, 0, GOLD[3], { flat: 1 }); p.set(x + 3, 50, GOLD[4]); }
        // paneles con pinturas (nubes y fénix dorado) entre pilares
        const n = Math.round(w / 110); for (let i = 0; i < n; i++) { const x0 = i * w / n + 12, pw = w / n - 24; p.rr(x0, 62, pw, 90, 0, PANEL[2], { flat: 1 }); p.rr(x0 + 3, 65, pw - 6, 84, 0, mix(PANEL[3], [255, 240, 200], .2), { flat: 1 }); const r = sr(i + 5);
          for (let c = 0; c < 4; c++) { const cx2 = x0 + 10 + r() * (pw - 20), cy2 = 80 + r() * 50; for (let k = 0; k < 3; k++) p.ell(cx2 + k * 6, cy2 - (k === 1 ? 3 : 0), 5, 3.5, [250, 250, 245], { flat: 1 }); }
          if (o.paint === 'pino') { const tx = x0 + pw / 2; p.cap(tx, 148, tx + 6, 100, 3, ramp('#6a4a36')); for (let k = 0; k < 4; k++) p.ell(tx + (k % 2 ? 16 : -12), 96 + k * 10, 16, 5, ramp('#3e6a46')); }
          else if (o.paint === 'tigre') { const tx = x0 + pw / 2; p.ell(tx, 124, 22, 10, ramp('#e8a03a')); for (let k = 0; k < 6; k++) p.line(tx - 16 + k * 6, 116, tx - 14 + k * 6, 132, [40, 24, 20]); p.ell(tx + 20, 116, 8, 7, ramp('#e8a03a')); }
          else { const tx = x0 + pw / 2, ty = 108; p.ell(tx, ty, 10, 6, GOLD); for (let k = 0; k < 5; k++) p.cap(tx - 6, ty, tx - 30 + k * 4, ty + 22 - k * 2, 1.6, ramp(['#e8402e', '#3a8ad8', '#f6d24a', '#3aa86a', '#c84ac8'][k])); p.poly([[tx + 6, ty - 2], [tx + 22, ty - 14], [tx + 14, ty + 2]], GOLD); } }
        for (let i = 0; i <= n; i++) { const x = Math.round(i * w / n) - 6; p.rr(x, 46, 12, h - 46, 1, PIL); p.rr(x - 1, h - 10, 14, 10, 0, DK[1], { flat: 1 }); p.rr(x - 1, 56, 14, 3, 0, GOLD[3], { flat: 1 }); }
        p.rr(0, h - 26, w, 26, 0, WL[0], { flat: 1 }); p.rr(0, h - 26, w, 3, 0, GOLD[2], { flat: 1 }); }, { k: .5 }); },
      // estrado interior (shumidan) dorado con escalones
      dais(w) { const h = 70; return mkSpr(w, h, (p) => { const KR = ramp('#2a1e24'); p.rr(0, 10, w, 46, 2, KR); for (let x = 8; x < w - 8; x += 26) { p.rr(x, 18, 20, 30, 1, GOLD[1], { flat: 1 }); p.rr(x + 2, 20, 16, 26, 0, mix(GOLD[2], KR[2], .3), { flat: 1 }); p.ell(x + 10, 33, 5, 5, GOLD); } p.rr(-0, 4, w, 8, 2, GOLD); p.rr(0, 54, w, 14, 1, KR); for (let x = 0; x < w; x += 4) p.set(x, 55, GOLD[3]); }, { k: .5 }); },
      // dosel dorado (tengai) que cuelga sobre la estatua
      tengai(w) { return mkSpr(w, 60, (p) => { p.rr(w / 2 - 2, 0, 4, 12, 0, GOLD[1], { flat: 1 }); p.poly([[10, 12], [w - 10, 12], [w - 2, 28], [2, 28]], GOLD); for (let x = 6; x < w - 6; x += 6) { const L = 12 + (hash(x, 1) * 14 | 0); p.line(x, 28, x, 28 + L, GOLD[2]); p.ell(x, 30 + L, 1.8, 1.8, GOLD, { b: .3 }); if (x % 12 === 0) p.ell(x, 34 + L / 2, 2, 2, ramp('#e8402e')); } for (let x = 8; x < w - 8; x += 14) p.ell(x, 20, 3, 3, ramp('#3aa8a0')); }, { k: .5, outline: false }); },
      buda(kind = 'oro') { const pal = { oro: ['#e0b048', '#c89a3a'], negro: ['#6a5a48', '#4a3e34'], madera: ['#b8865a', '#9a6a44'] }[kind]; const Bd = ramp(pal[0]), Rb = ramp(pal[1]); const w = 200, h = 240, cx = 100; return mkSpr(w, h, (p) => { halo(p, cx, 96, 76, ramp(kind === 'negro' ? '#c8a050' : '#e8c060'), true); halo(p, cx, 104, 26, ramp(kind === 'negro' ? '#e0c070' : '#f0d070')); lotus(p, cx, h - 30, 150, ramp(kind === 'negro' ? '#c8a050' : '#e8b84a')); seatedBuddha(p, cx, h - 28, 1.15, Bd, Rb); p.rr(cx - 80, h - 14, 160, 12, 2, ramp('#2a1e24')); }, { k: .55 }); },
      // relicario cerrado de Kannon (zushi)
      zushi() { const w = 160, h = 220, cx = 80; return mkSpr(w, h, (p) => { const KR = ramp('#22181e'); p.rr(cx - 56, 60, 112, 140, 2, KR); p.rr(cx - 50, 70, 50, 120, 1, GOLD); p.rr(cx, 70, 50, 120, 1, GOLD); p.line(cx, 70, cx, 189, KR[0]); for (let y = 80; y < 186; y += 14) { p.rr(cx - 44, y, 38, 8, 1, GOLD[2], { flat: 1 }); p.rr(cx + 6, y, 38, 8, 1, GOLD[2], { flat: 1 }); } [cx - 6, cx + 4].forEach(x => p.ell(x, 130, 3, 3, ramp('#e8402e')));
        p.poly([[cx - 70, 62], [cx + 70, 62], [cx + 50, 30], [cx - 50, 30]], KR); p.poly([[cx - 50, 30], [cx + 50, 30], [cx, 4]], KR); p.line(cx - 70, 62, cx + 70, 62, GOLD[3]); p.line(cx - 50, 30, cx + 50, 30, GOLD[3]); p.ell(cx, 6, 6, 6, GOLD); p.ell(cx, 46, 10, 10, GOLD); p.ell(cx, 46, 5, 5, ramp('#e8402e'));
        lotus(p, cx, h - 22, 140, ramp('#e8b84a')); p.rr(cx - 66, h - 10, 132, 8, 2, KR); }, { k: .55 }); },
      // Bishamonten: guardián con armadura, lanza y pagoda en la mano (Kurama)
      bishamon() { const w = 150, h = 250, cx = 75; return mkSpr(w, h, (p) => { const AR = ramp('#3a6a5a'), GD = GOLD, SK = ramp('#3a5a8a'); halo(p, cx, 54, 44, ramp('#e0b048'), true); p.line(cx + 46, 6, cx + 46, h - 12, GOLD[2], 3); p.poly([[cx + 46, 0], [cx + 41, 14], [cx + 51, 14]], ramp('#c8ccd8'));
        p.rr(cx - 20, 150, 16, 76, 4, AR); p.rr(cx + 4, 150, 16, 76, 4, AR); p.rr(cx - 26, 214, 22, 10, 2, DK); p.rr(cx + 4, 214, 22, 10, 2, DK); p.rr(cx - 28, 80, 56, 80, 10, AR); for (let y = 90; y < 156; y += 6) p.line(cx - 24, y, cx + 24, y, AR[1]); p.ell(cx, 108, 14, 12, GD); p.ell(cx, 108, 6, 5, ramp('#e8402e'));
        p.cap(cx - 28, 88, cx - 42, 120, 8, AR); p.cap(cx - 42, 120, cx - 30, 96, 6, AR); p.ell(cx - 36, 70, 10, 6, GD); p.rr(cx - 42, 50, 12, 18, 2, GD); p.poly([[cx - 46, 50], [cx - 26, 50], [cx - 36, 38]], GD); // pagoda en la mano
        p.cap(cx + 28, 88, cx + 44, 110, 8, AR); p.ell(cx + 46, 112, 6, 6, SK); p.ell(cx, 60, 16, 17, SK); p.rr(cx - 18, 38, 36, 12, 3, GD); p.poly([[cx - 18, 40], [cx, 20], [cx + 18, 40]], GD); p.ell(cx - 6, 60, 4, 3, [255, 250, 240], { flat: 1 }); p.ell(cx + 6, 60, 4, 3, [255, 250, 240], { flat: 1 }); p.set(cx - 6, 60, [20, 10, 20]); p.set(cx + 6, 60, [20, 10, 20]); p.line(cx - 6, 70, cx + 6, 70, [240, 220, 200]);
        p.rr(cx - 34, h - 26, 68, 18, 4, ramp('#5a5a6a')); p.rr(cx - 44, h - 10, 88, 8, 2, ramp('#2a1e24')); }, { k: .55 }); },
      // altar sintoísta: espejo, gohei, sakaki y cortina (Inari)
      shinden() { const w = 220, h = 200, cx = 110; return mkSpr(w, h, (p) => { const W2 = ramp('#e8dcc0'), PU = ramp('#7a4ab0'); p.rr(cx - 90, 26, 180, 120, 2, ramp('#e0482a')); p.rr(cx - 80, 40, 160, 100, 0, DK[1], { flat: 1 }); for (let x = cx - 80; x < cx + 80; x++) { const y0 = 40; for (let y = y0; y < y0 + 22; y++) p.set(x, y + Math.round(Math.sin((x - cx + 80) / 40 * Math.PI) * 4), Math.floor((x - cx + 80) / 32) % 2 ? PU[3] : PU[2]); }
        // escalones y puertas
        for (let k = 0; k < 4; k++) p.rr(cx - 50 - k * 8, 140 + k * 8, 100 + k * 16, 8, 0, ramp('#c8b89a')); p.rr(cx - 24, 74, 48, 62, 1, GOLD); p.line(cx, 74, cx, 135, DK[1]);
        // espejo sagrado
        p.ell(cx, 60, 16, 16, GOLD); p.ell(cx, 60, 12, 12, ramp('#d8e8f0')); p.ell(cx - 4, 56, 4, 4, ramp('#ffffff'), { b: .4 }); p.rr(cx - 10, 76, 20, 6, 1, WOOD);
        // gohei (papeles en zigzag) y sakaki a los lados
        [cx - 64, cx + 64].forEach((x, i) => { p.rr(x - 2, 60, 4, 76, 1, WOOD); for (let k = 0; k < 4; k++) { p.rr(x - 9 + (k % 2) * 2, 64 + k * 8, 8, 6, 0, PAPER, { flat: 1 }); p.rr(x + 3 - (k % 2) * 2, 64 + k * 8, 8, 6, 0, PAPER, { flat: 1 }); } p.rr(x + (i ? -26 : 14) , 100, 12, 30, 2, ramp('#f2ece0')); for (let k = 0; k < 6; k++) p.ell(x + (i ? -20 : 20) + (k % 2 ? 4 : -4), 86 + k * 3, 5, 3, ramp('#2e6a3a')); });
        p.rr(cx - 96, 14, 192, 14, 2, ramp('#3a3a4a')); p.poly([[cx - 108, 16], [cx + 108, 16], [cx + 84, 0], [cx - 84, 0]], ramp('#3a5a5a')); for (let x = cx - 90; x < cx + 90; x++) { const y = 30 + Math.sin((x - cx + 90) / 180 * Math.PI) * 6; p.set(x, y, HX('#e2c890')); p.set(x, y + 1, HX('#c8a868')); } }, { k: .55 }); },
      pilar(col, h = 250) { const R = ramp(col || '#b8302a'); return mkSpr(22, h, (p) => { p.rr(3, 0, 16, h - 10, 1, R); p.rr(1, h - 12, 20, 10, 2, ramp('#3a3038')); p.rr(1, 20, 20, 4, 0, GOLD[3], { flat: 1 }); p.rr(1, h - 30, 20, 3, 0, GOLD[2], { flat: 1 }); p.line(7, 2, 7, h - 14, R[4]); }, { k: .5 }); },
      mesa() { return mkSpr(150, 54, (p) => { const KR = ramp('#2a1e24'); p.rr(4, 20, 142, 14, 2, KR); p.rr(2, 16, 146, 6, 1, GOLD); [10, 134].forEach(x => p.rr(x, 30, 6, 22, 1, KR)); // ofrendas
        [[26, 'fruta'], [52, 'mochi'], [98, 'mochi'], [124, 'fruta']].forEach(([x, t]) => { p.rr(x - 9, 12, 18, 6, 1, ramp('#d8b07a')); if (t === 'fruta') { [[-4, 6], [4, 6], [0, 1]].forEach(([dx, dy]) => p.ell(x + dx, dy + 4, 4.5, 4.5, ramp('#f08a2a'))); } else { p.ell(x, 8, 7, 4, ramp('#f6f2ea')); p.ell(x, 3, 5, 3, ramp('#f6f2ea')); p.ell(x, 0, 3, 2, ramp('#f6a03a')); } });
        [64, 86].forEach(x => { p.rr(x - 3, 0, 6, 16, 2, ramp('#f2ece0')); p.ell(x, -0, 3, 2, ramp('#2e6a3a')); }); p.ell(75, 10, 10, 6, BRZ); for (let k = 0; k < 3; k++) p.line(72 + k * 3, 4, 72 + k * 3, -0, HX('#8a5a3a')); }, { k: .55 }); },
      vela() { return mkSpr(14, 46, (p) => { p.rr(4, 30, 6, 14, 1, BRZ); p.rr(2, 40, 10, 4, 1, BRZ); p.rr(5, 12, 4, 20, 1, ramp('#f2ece0')); p.ell(7, 8, 2.5, 4, ramp('#ffd27a'), { b: .5 }); p.set(7, 9, [255, 255, 230]); }, { k: .5, outline: false }); },
      loto() { return mkSpr(30, 70, (p) => { p.rr(10, 52, 10, 16, 2, GOLD); p.line(15, 18, 15, 52, GOLD[2], 2); for (let k = 0; k < 5; k++) p.ell(15 + (k - 2) * 4, 14 + Math.abs(k - 2) * 2, 4, 8, GOLD, { b: .2 }); p.ell(6, 34, 6, 3, GOLD); p.ell(24, 40, 6, 3, GOLD); }, { k: .5 }); },
      saisen() { return mkSpr(110, 46, (p) => { p.rr(4, 12, 102, 32, 2, WOOD); for (let x = 8; x < 102; x += 5) p.line(x, 14, x, 22, WOOD[1]); p.rr(4, 22, 102, 3, 0, GOLD[3], { flat: 1 }); p.rr(30, 30, 50, 8, 0, DK[1], { flat: 1 }); for (let k = 0; k < 3; k++) p.rr(36 + k * 15, 31, 8, 6, 0, GOLD[2], { flat: 1 }); }, { k: .55 }); },
      taiko() { return mkSpr(80, 86, (p) => { const KR = ramp('#2a1e24'); p.rr(10, 60, 60, 24, 2, KR); [14, 62].forEach(x => p.cap(x, 82, x + (x < 40 ? 6 : -6), 40, 3, KR)); p.ell(40, 42, 30, 28, ramp('#a8402e')); p.ell(40, 42, 22, 21, ramp('#f0e2c0')); for (let a = 0; a < 6.28; a += .35) p.ell(40 + Math.cos(a) * 26, 42 + Math.sin(a) * 25, 1.4, 1.4, GOLD, { b: .3 }); p.ell(40, 42, 8, 8, ramp('#e8402e')); p.line(64, 10, 50, 24, WOOD[2], 2); p.line(70, 14, 56, 26, WOOD[2], 2); }, { k: .55 }); },
      taikoRoto() { return mkSpr(110, 110, (p) => { const KR = ramp('#2a1e24'); p.rr(14, 80, 82, 26, 2, KR); p.ell(55, 56, 42, 40, ramp('#8a3a2e')); p.ell(55, 56, 33, 32, ramp('#e8d8b0')); p.poly([[40, 40], [60, 50], [52, 58], [70, 70], [48, 64], [44, 74], [38, 60]], ramp('#2a1e24')); for (let a = 0; a < 6.28; a += .3) p.ell(55 + Math.cos(a) * 38, 56 + Math.sin(a) * 36, 1.6, 1.6, GOLD, { b: .3 }); for (let k = 0; k < 4; k++) p.line(30 + k * 14, 18 - k * 2, 40 + k * 12, 10, ramp('#6a6a7a')[3]); }, { k: .55 }); },
      mokugyo() { return mkSpr(46, 34, (p) => { p.rr(2, 22, 42, 10, 2, ramp('#8a2a2e')); p.ell(22, 16, 16, 12, ramp('#c8783a')); p.line(10, 16, 34, 16, ramp('#6a3a1a')[3]); p.ell(38, 10, 3, 3, ramp('#c8783a')); }, { k: .55 }); },
      rin() { return mkSpr(40, 34, (p) => { p.rr(4, 22, 32, 10, 3, ramp('#8a2a2e')); p.ell(20, 16, 14, 10, GOLD); p.ell(20, 10, 11, 3, ramp('#3a2a1a')); }, { k: .55 }); },
      sutras() { return mkSpr(80, 86, (p) => { p.rr(4, 4, 72, 80, 1, WOOD); for (let j = 0; j < 4; j++) { p.rr(8, 10 + j * 19, 64, 16, 0, DK[1], { flat: 1 }); for (let i = 0; i < 6; i++) p.rr(10 + i * 10, 12 + j * 19, 8, 12, 1, ramp(['#e8dcc0', '#d8c8a0', '#c83a2a', '#2a4a8a'][(i + j) % 4])); } }, { k: .55 }); },
      noboris(col) { const R = ramp(col || '#e8402e'); return mkSpr(26, 150, (p) => { p.rr(2, 0, 3, 150, 0, WOOD[2], { flat: 1 }); p.rr(5, 6, 18, 120, 0, R); for (let k = 0; k < 4; k++) p.rr(10, 16 + k * 24, 8, 14, 0, [250, 246, 236], { flat: 1 }); p.rr(5, 6, 18, 3, 0, R[1], { flat: 1 }); }, { k: .5 }); },
      tsuridoro() { return mkSpr(28, 60, (p) => { p.line(14, 0, 14, 16, DK[2]); p.poly([[2, 24], [26, 24], [20, 14], [8, 14]], BRZ); p.rr(6, 24, 16, 22, 1, BRZ); for (let x = 8; x < 22; x += 3) p.line(x, 26, x, 44, HX('#ffd27a')); p.rr(4, 46, 20, 4, 1, BRZ); p.ell(14, 54, 3, 3, BRZ); }, { k: .5 }); },
      mascara(col) { return mkSpr(40, 44, (p) => { const R = ramp(col || '#d8302e'); p.ell(20, 20, 14, 16, R); p.cap(20, 22, 38, 24, 4, R, { r1: 2 }); p.ell(14, 16, 3, 2, [255, 250, 230], { flat: 1 }); p.ell(26, 16, 3, 2, [255, 250, 230], { flat: 1 }); p.poly([[8, 10], [18, 12], [16, 8]], ramp('#2a2230')); p.poly([[32, 10], [22, 12], [24, 8]], ramp('#2a2230')); for (let k = 0; k < 5; k++) p.line(10 + k * 4, 32, 9 + k * 4, 42, [240, 236, 226]); }, { k: .55 }); },
      // puerta abierta del frente con luz de afuera
      puerta(w, col) { const R = ramp(col || '#b8302a'); return mkSpr(w, 60, (p) => { p.rr(0, 40, w, 20, 0, ramp('#3a2a24')); p.rr(0, 40, w, 3, 0, GOLD[2], { flat: 1 }); }, { k: .5 }); }
    };
    return (K.rpgMapa._kitIn = A);
  };

  // ------------------------------------------------------------------ interior de una sala de templo
  const interior = (E, C) => { const { H } = E; const { mix, hash, clamp, HX, rnd } = H; const W = 640, Hh = 560, KI = kitIn(E), KS = K.rpgMapa.kit2(E);
    const FL = C.floor ? C.floor.map(HX) : null, TAT = [430, 160, 210, 360];
    const motes = Array.from({ length: 40 }, () => ({ x: rnd(180, 460), y: rnd(300, 540), ph: rnd(0, 6) }));
    return K.rpgMapa.buildTown(E, { id: C.id, name: C.name, kanji: C.kanji, sub: C.sub || 'Sala principal', w: W, h: Hh, zoom: 330, light: C.light || 'rgba(255,190,120,.16)',
      start: { x: 320, y: Hh - 60 }, exitTo: { x: 320, y: Hh }, exits: [{ x: 320, y: Hh - 10, r: 34 }], leafCol: {},
      ground(x, y, o, TX) { if (y < 140) { o.b = 1; return [30, 20, 24]; } if (x < 40 || x > W - 40) { o.b = 1; return mix(TX.WOODF[0], [20, 10, 14], .5); }
        if (y > Hh - 24 && Math.abs(x - 320) > 70) { o.b = 1; return [40, 28, 28]; }
        if (y > Hh - 24) { const k = (y - (Hh - 24)) / 24; return mix(C.out || [190, 200, 170], [255, 250, 230], .3 + k * .4); }
        if (C.tatami !== false && x >= 160 && x < 480 && y >= 330 && y < 480) return TX.tatami(x, y, 160, 330);
        let c = TX.wood(x, y, 0, FL || TX.WOODF); // reflejo de la luz de la puerta en la madera pulida
        const ref = Math.max(0, 1 - Math.abs(x - 320) / 130) * Math.max(0, (y - 300) / 260); if (ref > 0) c = mix(c, [255, 230, 180], ref * .22 * (hash(x >> 1, y) > .3 ? 1 : .6)); return c; },
      build(T) { const { place, block, blockC } = T;
        place(KI.backWall(W, C.wall || {}), W / 2, 178); block(0, 0, W, 178);
        // estrado y figura principal
        place(KI.dais(300), 320, 248); block(170, 178, 470, 248);
        const st = place(C.statue(KI), 320, 232, { glow: { dy: -110, r: 46, c: C.aura || '255,220,140', a: .05 } });
        { const tg = KI.tengai(160); place(Object.assign({}, tg, { ay: tg.h + 138 }), 320, 240); }
        place(KI.mesa(), 320, 286); block(245, 262, 395, 288);
        [[236, 292], [404, 292]].forEach(([x, y]) => { place(KI.vela(), x, y, { glow: { dy: -38, r: 7, c: '255,200,110', a: .16 } }); blockC(x, y - 2, 6); });
        [[200, 250], [440, 250]].forEach(([x, y]) => place(KI.loto(), x, y));
        place(K.rpgMapa.kit(E).ART.incienso(), 320, 330, { smoke: { dy: -36, n: 10, a: .4 } }); blockC(320, 326, 18);
        place(KI.saisen(), 320, 380); block(265, 360, 375, 382);
        // pilares
        (C.pillars || [[90, 260], [550, 260], [90, 430], [550, 430]]).forEach(([x, y]) => { place(KI.pilar(C.pillar, 250), x, y); block(x - 11, y - 8, x + 11, y); });
        // a los lados: tambor, campana de cuenco, estantes de sutras, banderas
        place(C.drum ? C.drum(KI) : KI.taiko(), 120, 340); block(84, 300, 156, 340);
        place(KI.mokugyo(), 210, 410); blockC(210, 406, 14); place(KI.rin(), 430, 410); blockC(430, 406, 12);
        place(KI.sutras(), 560, 340); block(522, 300, 598, 340);
        [[60, 200, C.ban || '#e8402e'], [580, 200, C.ban2 || '#2a6ad8']].forEach(([x, y, c]) => place(KI.noboris(c), x, y));
        place(KS.omikujiRack(), 540, 500); block(500, 490, 580, 500);
        place(KS.ema(), 110, 500); block(66, 490, 156, 500);
        if (C.build) C.build(T, KI, KS); },
      over(g, cam, T2, W2, H2) { // haces de luz desde la puerta y polvo flotando
        const sx = 320 - cam.x, sy = Hh - cam.y; g.fillStyle = 'rgba(255,240,200,.07)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sx - 60 + k * 30, sy); g.lineTo(sx - 20 + k * 30, sy); g.lineTo(sx - 50 + k * 22, sy - 300); g.lineTo(sx - 70 + k * 22, sy - 300); g.closePath(); g.fill(); }
        motes.forEach(m => { const x = m.x + Math.sin(T2 * .4 + m.ph) * 10, y = m.y - ((T2 * 6 + m.ph * 40) % 200); const a = .3 + Math.sin(T2 * 2 + m.ph) * .3; if (a < .05) return; g.fillStyle = `rgba(255,240,200,${a})`; g.fillRect(Math.round(x - cam.x), Math.round(y - cam.y), 1, 1); });
        // faroles colgantes en primer plano (arriba)
        [[150, 150], [490, 150]].forEach(([x, y]) => { const X = Math.round(x - cam.x + Math.sin(T2 + x) * .6), Y = Math.round(y - cam.y); g.fillStyle = 'rgba(255,200,110,.12)'; g.fillRect(X - 14, Y + 14, 28, 34); g.drawImage(lamp.cv, X - 14, Y - 6); }); },
      marks: [{ x: 320, y: 230, k: 'templo' }], spots: { altar: [380, 420], lado: [520, 420] },
      regionAt: () => ({ name: C.region || C.name }),
      npcs: C.npcs || [],
      acts: [{ x: 320, y: 404, r: 30, label: 'Rezar', talk: (say) => K.rpgMapa.acts.pray(say, C.prayTxt) },
        { x: 320, y: 300, r: 0, label: '', talk: () => { } },
        { x: 120, y: 350, r: 30, label: 'Tocar el tambor', talk: (say) => K.rpgMapa.acts.drum(say, C.drumTxt) },
        { x: 210, y: 420, r: 22, label: 'Golpear el mokugyo', talk: async (say) => { const s = K.rpgMapa.snd; s.mokugyo(); setTimeout(s.mokugyo, 250); setTimeout(s.mokugyo, 500); await say('', '¡Toc, toc, toc! El pez de madera marca el ritmo de los cantos de los monjes.'); } },
        { x: 430, y: 420, r: 22, label: 'Tocar el cuenco', talk: async (say) => { K.rpgMapa.snd.rin(); await say('', 'Riiiin… el sonido del cuenco dorado tarda muchísimo en apagarse.'); } },
        { x: 560, y: 350, r: 28, label: 'Mirar los sutras', talk: say2(C.sutraTxt || 'Rollos de sutras escritos a mano hace cientos de años. Cada carácter fue pintado con calma, uno por uno.') },
        { x: 540, y: 510, r: 26, label: 'Sacar omikuji', talk: (say) => K.rpgMapa.acts.omikuji(say) },
        { x: 110, y: 510, r: 26, label: 'Leer las tablillas', talk: say2(C.emaTxt || 'Tablillas de madera con deseos escritos: «Que mi familia esté bien», «Ganar el torneo de kendo», «Recordar el nombre de mi abuelo».') },
        { x: 320, y: 262, r: 40, label: 'Mirar', talk: say2(C.lookTxt) }
      ].concat(C.acts || []).filter(a => a.r) });
  };
  let lamp = null; const lampOf = (E) => lamp || (lamp = kitIn(E).tsuridoro());

  const INT = {
    'hondo-gion': { name: 'Templo de Gion', kanji: '祇園', statue: (KI) => KI.buda('oro'), wall: { paint: 'fenix' }, lookTxt: 'El Buda de la medicina, Yakushi, sostiene un frasquito en la mano. Dicen que cura los males del cuerpo y también los del corazón.', prayTxt: 'El incienso sube derecho, sin temblar. El Buda dorado parece sonreír un poquito más.', npcs: [{ id: 'monjeg', name: 'Monje Ryōan', look: 'monje', x: 470, y: 330, lines: ['Adentro del templo se habla bajito. Las palabras aquí pesan más.', 'Este Buda es Yakushi, el sanador. Muchos vienen a pedir por alguien enfermo.'] }] },
    'hondo-hoshimura': { name: 'Templo de Hōzan', kanji: '星', statue: (KI) => KI.buda('madera'), floor: ['#5a3a26', '#6a4630', '#7a5236', '#8a5e3e'], wall: { paint: 'pino', wall: '#4a3226', pillar: '#7a4a32', panel: '#a88a5a' }, pillar: '#7a4a32', ban: '#3a6a4a', ban2: '#8a3a2a', lookTxt: 'Una estatua de madera de Kannon, gastada por los años. Alguien le dejó una linterna de papel con un nombre escrito.', prayTxt: 'Kaito reza por su padre, por Ume y por todos los de Hoshimura. La madera vieja cruje como si contestara.', sutraTxt: 'Entre los sutras hay un cuaderno del maestro Hōzan: «Cada cosa tiene un nombre verdadero. Escúchala antes de nombrarla».',
      npcs: [{ id: 'hozan2', name: 'Maestro Hōzan', look: 'hozan', x: 470, y: 330, lines: ['Siéntate un momento, Kaito. Respira. ¿Oyes la lluvia de afuera? Ella también tiene nombre.', 'Tu espada Kotonoha no tiene filo porque todavía no sabe quién eres. Cuando lo sepa, cortará lo que haga falta.'] }] },
    'hondo-asakusa': { name: 'Sensō-ji', kanji: '浅草寺', sub: 'Sala de Kannon', statue: (KI) => KI.zushi(), wall: { paint: 'fenix', ceil: '#2a3a5a' }, drum: (KI) => KI.taikoRoto(), drumTxt: 'El gran tambor del trueno tiene el parche roto. Kaito lo golpea y sale un sonido sordo, triste… Haría falta Raijin para repararlo.', lookTxt: 'El relicario dorado de Kannon, la diosa de la compasión. Nadie la ha visto en más de mil años: se dice que la encontraron dos pescadores en el río Sumida.', prayTxt: 'Las monedas caen tintineando en la caja. Al fondo, el relicario dorado brilla como si respirara.', emaTxt: 'Una tablilla dice: «Que vuelva el sonido a Asakusa». Otra, con letra de niño: «Que Raijin no esté triste».',
      npcs: [{ id: 'monjea', name: 'Monje Kōun', look: 'monje', x: 470, y: 330, lines: ['El tambor del trueno se rompió la noche en que llegó el Silencio. Desde entonces ninguna tormenta suena en Asakusa.'] }] },
    'hondo-kurama': { name: 'Templo de Kurama', kanji: '鞍馬寺', sub: 'Sala de Bishamonten', statue: (KI) => KI.bishamon(), wall: { paint: 'tigre', wall: '#2e2a30', ceil: '#3a4a3a' }, pillar: '#c8402e', ban: '#2a2230', ban2: '#c8402e', light: 'rgba(160,220,200,.12)', lookTxt: 'Bishamonten, guardián del norte, con su lanza y una pagoda en la mano. A sus pies, dos tigres de madera. Aquí aprendió a pelear el joven Yoshitsune con los tengu.', prayTxt: 'Un viento frío entra por la puerta. Por un segundo, Kaito cree oír alas grandes que baten sobre el techo.',
      build: (T, KI) => { [[60, 270], [580, 270]].forEach(([x, y]) => T.place(KI.mascara('#d8302e'), x, y)); [[60, 330, '#2a6a4a']].forEach(([x, y, c]) => T.place(KI.mascara(c), x, y)); },
      npcs: [{ id: 'yamabushi', name: 'Yamabushi Gen', look: 'herrero', x: 470, y: 330, lines: ['Los tengu de Kurama enseñan a los que no se rinden. Si escuchas bien, sus alas suenan como hojas.'] }] },
    'hondo-inari': { name: 'Fushimi Inari', kanji: '稲荷', sub: 'Santuario principal', statue: (KI) => KI.shinden(), tatami: false, wall: { paint: 'pino', wall: '#6a2a1e', pillar: '#e0482a', panel: '#e8d8b0' }, pillar: '#e0482a', ban: '#e0482a', ban2: '#f2ece0', light: 'rgba(255,180,120,.14)', lookTxt: 'El espejo sagrado no refleja tu cara: refleja tu corazón. A los lados, zorros mensajeros con una llave y una joya en la boca.', prayTxt: 'Dos reverencias, dos palmadas, una reverencia. Un zorro blanco cruza corriendo el patio y desaparece entre las puertas rojas.',
      build: (T, KI, KS) => { const f1 = T.place(KS.kitsune(0, 'llave'), 180, 300); const f2 = T.place(KS.kitsune(1, 'joya'), 460, 300); f2.flip = 1; T.blockC(180, 296, 16); T.blockC(460, 296, 16); },
      npcs: [{ id: 'miko', name: 'Miko Sayo', look: 'nina', x: 470, y: 340, lines: ['Inari es la diosa del arroz. Los zorros son sus mensajeros, no la diosa misma.', 'Cada puerta roja de la montaña la regaló alguien que pidió algo. ¡Hay más de diez mil!'] }] },
    'hondo-zojoji': { name: 'Zōjō-ji', kanji: '増上寺', sub: 'Gran sala Daiden', statue: (KI) => KI.buda('negro'), wall: { paint: 'fenix', wall: '#24202a', pillar: '#2e2a34', panel: '#b89040', ceil: '#2a2a3a' }, pillar: '#2e2a34', ban: '#7a4ab0', ban2: '#c8a050', light: 'rgba(200,210,255,.14)', out: [220, 230, 250], lookTxt: 'Amida Buda, negro y dorado, enorme y quieto. Su luz llega a todos, dicen, incluso a los que olvidaron su propio nombre.', prayTxt: 'Afuera cae la nieve sin hacer ruido. Adentro, el incienso dibuja una espiral lenta frente al Buda.',
      npcs: [{ id: 'monjez', name: 'Monja Seiko', look: 'monje', x: 470, y: 330, lines: ['Allá afuera hay cientos de jizō con molinillos de colores. Cada uno cuida a un niño que se fue demasiado pronto.'] }] }
  };
  Object.entries(INT).forEach(([id, C]) => { K.rpgMapa.towns[id] = (E) => { lampOf(E); return interior(E, Object.assign({ id }, C)); }; });

  // ------------------------------------------------------------------ recintos de los templos del mundo
  const pathDist = (pts, x, y) => { let best = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)); const d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < best) best = d; } return best; };
  const along = (pts, step, fn) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const L = Math.hypot(bx - ax, by - ay); for (let s = 0; s < L; s += step) fn(ax + (bx - ax) * s / L, ay + (by - ay) * s / L, (bx - ax) / L, (by - ay) / L); } };

  // ---- Kurama: subida por el bosque de cedros, faroles rojos, puerta Niō, el tengu y la sala con la estrella kongōshō
  K.rpgMapa.towns.kurama = (E) => { const { H } = E; const { clamp, hash, fbm, sr, mix, HX } = H; const KS = K.rpgMapa.kit2(E);
    const W = 1000, Hh = 1300; const P = [[500, 1300], [500, 1170], [380, 1060], [360, 930], [560, 820], [640, 700], [500, 600], [500, 440]]; const PLAZA = [300, 200, 700, 460];
    const STAIRS = [[1080, 1150], [880, 940], [600, 660]]; const fog = Array.from({ length: 7 }, (_, i) => ({ y: 200 + i * 170, ph: i * 1.7 }));
    return K.rpgMapa.buildTown(E, { id: 'kurama', name: 'Monte Kurama', kanji: '鞍馬', sub: 'Templo de los tengu', w: W, h: Hh, zoom: 360, light: 'rgba(170,230,200,.12)',
      start: { x: 500, y: Hh - 70 }, exitTo: { x: 500, y: Hh }, exits: [{ x: 500, y: Hh - 12, r: 30 }], fall: 'momiji', fallRate: 1.5, leafCol: { cedar: ['#5a8a4a', '#7a9a5a'], momiji: ['#e85030', '#f08a30'] },
      ground(x, y, o, TX) { const d = pathDist(P, x, y);
        if (x >= PLAZA[0] && x < PLAZA[2] && y >= PLAZA[1] && y < PLAZA[3]) { // patio con la estrella hexagrama (kongōshō)
          const cx = 500, cy = 400, dx = x - cx, dy = (y - cy) * 1.6; const r = Math.hypot(dx, dy); const tri = (a) => { const ang = Math.atan2(dy, dx) + a; const k = Math.cos(Math.PI / 3) / Math.cos(((ang % (2 * Math.PI / 3)) + 2 * Math.PI / 3) % (2 * Math.PI / 3) - Math.PI / 3); return r < 52 * k; };
          if (r < 60) { const t1 = tri(Math.PI / 2), t2 = tri(-Math.PI / 2); if (t1 !== t2) return mix(TX.STN[3], [250, 250, 240], .4); if (t1 && t2) return TX.STN[2]; return TX.STN[1]; } if (r < 63) return TX.STN[0];
          return TX.paving(x, y, 3, 5); }
        if (d < 30) { for (const [a, b] of STAIRS) if (y < a && y > b) return TX.stairs(x, y, 0); return d > 26 ? TX.STN[0] : TX.paving(x, y, 0, 0); }
        if (d < 70 || (y < 470 && y > 100 && x > 160 && x < 840)) { const m = TX.moss(x, y); return hash(x >> 1, y >> 1) > .985 ? [200, 80, 50] : m; }
        o.b = 1; const m = TX.moss(x, y); return hash(x >> 2, y >> 2) > .93 ? mix(m, [90, 70, 50], .4) : mix(m, [18, 34, 30], .42); },
      build(T) { const { place, block, blockC, ART, KT } = T; const r = sr(12);
        const ced = Array.from({ length: 5 }, (_, i) => KT.bigCedar(i + 20, 80, 200));
        for (let y = 40; y < Hh; y += 30) for (let x = 0; x < W; x += 36) { const xx = x + r() * 24, yy = y + r() * 20; const CLR = [[150, 60, 850, 520], [370, 660, 580, 850], [190, 760, 400, 1000], [190, 1030, 350, 1120], [300, 1080, 700, 1300], [520, 600, 700, 1080]]; let bad = false; for (let t = 0; t <= 1 && !bad; t += .1) { const px = xx, py = yy - t * 190; if (pathDist(P, px, py) < 52 || CLR.some(q => px > q[0] && px < q[2] && py > q[1] && py < q[3])) bad = true; } if (bad) continue; if (r() < .8) place(ced[r() * 5 | 0], xx, yy, { k: 'tree', kind: 'cedar', amp: .5 }); }
        // faroles rojos a los lados del camino
        along(P, 70, (x, y, dx, dy) => { if (y > 1240 || y < 470) return; [-1, 1].forEach(s2 => { const lx = x - dy * 40 * s2, ly = y + dx * 40 * s2; place(KS.toroRojo(), lx, ly, { glow: { dy: -50, r: 7, c: '255,190,110', a: .14 } }); blockC(lx, ly - 2, 7); }); });
        // puerta Niō abajo
        place(ART.romon(), 500, 1260); block(330, 1220, 446, 1260); block(554, 1220, 670, 1260);
        // santuario Yuki a medio camino con un cedro gigante y el tengu
        place(KS.tengu(), 470, 820); blockC(470, 814, 16); place(KT.bigCedar(40, 140, 320), 290, 980, { k: 'tree', kind: 'cedar', amp: .4 }); blockC(290, 974, 18);
        place(ART.chozuya(), 270, 1100); block(215, 1066, 325, 1100);
        [[600, 1060], [420, 640]].forEach(([x, y], i) => { place(KT.bigTree(60 + i, 'momiji', 160, 180), x, y, { k: 'tree', kind: 'momiji', amp: .8 }); blockC(x, y - 4, 12); });
        // arriba: sala principal, komainu (tigres), faroles y campana
        place(ART.hondo(), 500, 300); block(290, 190, 710, 300);
        const k1 = place(ART.komainu(0), 410, 460); const k2 = place(ART.komainu(1), 590, 460); k2.flip = 1; blockC(410, 452, 22); blockC(590, 452, 22);
        [[340, 380], [660, 380]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 12); });
        place(ART.shoro(), 760, 420); block(690, 390, 830, 420); place(ART.incienso(), 500, 330, { smoke: { dy: -36, n: 10 } }); blockC(500, 326, 18);
        place(KS.omikujiRack(), 240, 420); block(200, 410, 280, 420); },
      miniBlocks: [[290, 190, 710, 300]],
      over(g, cam, T2, W2, H2) { fog.forEach(f => { const y = f.y - cam.y; if (y < -60 || y > H2 + 60) return; const x = ((T2 * 8 + f.ph * 300) % (W + 600)) - 300 - cam.x; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(230,240,240,${.05 + k * .012})`; g.fillRect(Math.round(x + k * 30), Math.round(y + Math.sin(T2 * .5 + k) * 4 - k * 3), 360 - k * 60, 14 + k * 3); } }); },
      marks: [{ x: 500, y: 280, k: 'templo' }, { x: 500, y: Hh - 20, k: 'aldea' }], spots: { templo: [560, 360], camino: [430, 900], puerta: [520, 1180] },
      regionAt: (x, y) => ({ name: y < 480 ? 'Sala principal de Kurama' : y > 1180 ? 'Puerta Niō' : 'Sendero de los cedros' }),
      doors: [{ x: 500, y: 312, r: 18, town: 'hondo-kurama', label: 'Entrar a la sala' }],
      npcs: [{ id: 'yamab', name: 'Peregrino', look: 'granjero', x: 400, y: 1000, wander: [[390, 960], [380, 1060]], lines: ['Estas raíces de cedro salen del suelo como serpientes. Dicen que aquí entrenaba de noche el niño Ushiwakamaru con el rey de los tengu.'] },
        { id: 'monjek', name: 'Monje del monte', look: 'monje', x: 560, y: 350, lines: ['Párate en el centro de la estrella. Dicen que ahí la fuerza del cielo y la de la tierra se juntan.'] }],
      acts: [{ x: 500, y: 400, r: 26, label: 'Pararse en la estrella', talk: async (say) => { K.rpgMapa.snd.sparkle(); await say('', 'Kaito se para en el centro de la estrella de piedra y cierra los ojos. Siente el viento de la montaña entrar por los pies.'); } },
        { x: 470, y: 836, r: 30, label: 'Mirar la máscara', talk: say2('Una máscara enorme de tengu: nariz larguísima, cejas de fuego. Parece que te mira aunque te muevas.') },
        { x: 290, y: 990, r: 30, label: 'Tocar el cedro', talk: say2('Este cedro tiene más de ochocientos años. Su corteza está tibia, como si tuviera corazón.') },
        { x: 760, y: 432, r: 34, label: 'Tocar la campana', talk: (say, h, sc) => K.rpgMapa.acts.bell(say, '¡GOOONG! El eco baja por toda la montaña y despierta a los cuervos.') },
        { x: 270, y: 1110, r: 30, label: 'Purificarse', talk: (say) => K.rpgMapa.acts.purify(say) },
        { x: 240, y: 430, r: 26, label: 'Sacar omikuji', talk: (say) => K.rpgMapa.acts.omikuji(say) }] });
  };

  // ---- Fushimi Inari: puerta Rōmon, santuario, zorros y los túneles de mil puertas rojas montaña arriba
  K.rpgMapa.towns.inari = (E) => { const { H } = E; const { clamp, hash, fbm, sr, mix } = H; const KS = K.rpgMapa.kit2(E);
    const W = 1100, Hh = 1760; const MAIN = [500, 1300, 600, 1760], PLAZA = [180, 1020, 920, 1300], TOP = [360, 110, 740, 290];
    const TL = [[300, 1080], [250, 880], [290, 640], [420, 420], [500, 280]], TR = [[800, 1080], [850, 880], [810, 640], [680, 420], [600, 280]];
    const CLR = [[160, 860, 940, 1420], [330, 80, 770, 300], [250, 1380, 850, 1700]];
    return K.rpgMapa.buildTown(E, { id: 'inari', name: 'Fushimi Inari', kanji: '伏見稲荷', sub: 'Mil puertas rojas', w: W, h: Hh, zoom: 360, light: 'rgba(255,190,130,.14)',
      start: { x: 550, y: Hh - 70 }, exitTo: { x: 550, y: Hh }, exits: [{ x: 550, y: Hh - 12, r: 30 }], fall: 'momiji', fallRate: 4,
      ground(x, y, o, TX) { const inR = (r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
        if (inR(MAIN) || inR(PLAZA) || inR(TOP)) return TX.paving(x, y, 5, 2);
        const d = Math.min(pathDist(TL, x, y), pathDist(TR, x, y)); if (d < 22) return TX.gravel(x, y); if (d < 60) return TX.moss(x, y);
        if (y > 1300 && x > 140 && x < 960) return TX.moss(x, y);
        o.b = 1; return mix(TX.MOSS[clamp(Math.floor(fbm(x * .02, y * .02, 3) * 3), 0, 3)], [40, 30, 20], .4); },
      build(T) { const { place, block, blockC, ART, KT } = T; const r = sr(31);
        const trees = [KT.bigTree(1, 'momiji', 150, 170), KT.bigTree(2, 'momiji', 140, 160), KT.bigCedar(3, 80, 190), KT.bigTree(4, 'broad', 140, 160)];
        for (let y = 50; y < Hh; y += 34) for (let x = 0; x < W; x += 40) { const xx = x + r() * 24, yy = y + r() * 20; let bad = false; for (let t = 0; t <= 1 && !bad; t += .1) { const px = xx, py = yy - t * 175; if (Math.min(pathDist(TL, px, py), pathDist(TR, px, py)) < 60 || CLR.some(q => px > q[0] && px < q[2] && py > q[1] && py < q[3])) bad = true; } if (bad) continue;
          if (r() < .6) { const t = trees[r() * 4 | 0]; place(t, xx, yy, { k: 'tree', kind: t.h > 180 ? 'cedar' : 'momiji', amp: .6 }); blockC(xx, yy - 3, 10); } }
        // túneles de mil puertas: torii muy juntos; los pilares bloquean los lados
        [TL, TR].forEach((pts) => along(pts, 12, (x, y, dx, dy) => { if (y > 1076 || y < 290) return; place(KS.toriiS((x * 7 + y) | 0), x, y + 8); [-1, 1].forEach(s2 => blockC(x + s2 * 27, y + 6, 6)); }));
        // arriba: santuario interior (okusha) con zorros y tablillas
        place(KS.ema(), 450, 200); block(405, 190, 495, 200); place(KS.ema(), 650, 200); block(605, 190, 695, 200);
        place(T.E.ART.hokora(), 550, 170); blockC(550, 166, 18); const fa = place(KS.kitsune(0, 'llave'), 490, 250); const fb = place(KS.kitsune(1, 'joya'), 610, 250); fb.flip = 1; blockC(490, 246, 14); blockC(610, 246, 14);
        [[400, 270], [700, 270]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 12); });
        // santuario principal (sala roja), zorros, fuente y barriles de sake
        place(ART.hondo(), 550, 1020); block(340, 910, 760, 1020);
        const k1 = place(KS.kitsune(0, 'llave'), 450, 1130); const k2 = place(KS.kitsune(1, 'joya'), 650, 1130); k2.flip = 1; blockC(450, 1126, 16); blockC(650, 1126, 16);
        place(ART.chozuya(), 300, 1240); block(245, 1206, 355, 1240); place(KS.sakeWall(), 800, 1240); block(742, 1210, 858, 1240);
        [[390, 1080], [710, 1080], [470, 1290], [630, 1290]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 12); });
        // puerta Rōmon y gran torii abajo
        place(ART.romon(), 550, 1440); block(380, 1400, 496, 1440); block(604, 1400, 720, 1440);
        place(ART.torii(), 550, 1660); blockC(461, 1654, 9); blockC(639, 1654, 9);
        place(KS.omikujiRack(), 380, 1540); block(340, 1530, 420, 1540); place(KS.ema(), 720, 1540); block(675, 1530, 765, 1540);
        [[300, 1600], [800, 1600]].forEach(([x, y]) => { const f = place(KS.kitsune(x > 550 ? 1 : 0, x > 550 ? 'joya' : 'llave'), x, y); if (x > 550) f.flip = 1; blockC(x, y - 4, 14); }); },
      miniBlocks: [[340, 910, 760, 1020], [380, 1400, 720, 1440]],
      marks: [{ x: 550, y: 1000, k: 'templo' }, { x: 550, y: 170, k: 'templo' }, { x: 550, y: Hh - 20, k: 'aldea' }], spots: { templo: [610, 1080], plaza: [480, 1200], puerta: [600, 1560], cima: [550, 280] },
      regionAt: (x, y) => ({ name: y < 300 ? 'Santuario interior' : y < 1060 && (x < 360 || x > 740 || y < 880) ? 'Senbon torii (mil puertas)' : y < 1320 ? 'Santuario principal' : 'Puerta Rōmon' }),
      doors: [{ x: 550, y: 1032, r: 18, town: 'hondo-inari', label: 'Entrar al santuario' }],
      npcs: [{ id: 'mikoI', name: 'Miko Sayo', look: 'nina', x: 610, y: 1080, lines: ['¿Vas a subir por las mil puertas? Cuenta cuántas pasas… ¡nadie lo ha logrado sin perderse!'] },
        { id: 'zorroN', name: 'Vendedor de inari-zushi', look: 'vendedor', x: 470, y: 1570, lines: ['¡Inari-zushi! Arroz envuelto en tofu frito, la comida favorita de los zorros.', 'Si le das uno a un zorro blanco, dicen que te enseña un camino secreto.'] },
        { id: 'abuI', name: 'Abuela peregrina', look: 'abuela', x: 640, y: 330, lines: ['Mi abuelo regaló una de estas puertas cuando abrió su tienda de arroz. Todavía está ahí, con su nombre pintado en negro.'] }],
      acts: [{ x: 300, y: 1250, r: 30, label: 'Purificarse', talk: (say) => K.rpgMapa.acts.purify(say) }, { x: 380, y: 1550, r: 26, label: 'Sacar omikuji', talk: (say) => K.rpgMapa.acts.omikuji(say) },
        { x: 720, y: 1550, r: 26, label: 'Leer las tablillas', talk: say2('Las tablillas aquí tienen forma de cara de zorro. Cada persona le pintó ojos y sonrisa diferentes.') },
        { x: 800, y: 1250, r: 30, label: 'Mirar los barriles', talk: say2('Barriles de sake ofrecidos a la diosa del arroz. Sin arroz no hay sake… ¡ni mochi!') },
        { x: 550, y: 210, r: 30, label: 'Rezar', talk: (say) => K.rpgMapa.acts.pray(say, 'Arriba, entre las puertas, el aire huele a cedro y a tierra mojada. Un zorro blanco te mira desde lejos y se va.') }] });
  };

  // ---- Zōjō-ji: nieve, puerta Sangedatsumon, la sala Daiden negra y dorada y el jardín de jizō con molinillos
  K.rpgMapa.towns.zojoji = (E) => { const { H } = E; const { clamp, hash, sr, mix } = H; const KS = K.rpgMapa.kit2(E);
    const W = 1100, Hh = 1120; const PATH = [500, 380, 600, 1120], PLAZA = [300, 340, 800, 520], JZ = [110, 560, 420, 900];
    return K.rpgMapa.buildTown(E, { id: 'zojoji', name: 'Zōjō-ji', kanji: '増上寺', sub: 'Templo en la nieve', w: W, h: Hh, zoom: 360, light: 'rgba(200,215,255,.14)',
      start: { x: 550, y: Hh - 70 }, exitTo: { x: 550, y: Hh }, exits: [{ x: 550, y: Hh - 12, r: 30 }], fall: 'snow', fallRate: 22, leafCol: {},
      ground(x, y, o, TX) { const inR = (r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
        if (x < 60 || x > W - 60 || y < 60) { o.b = 1; return mix(TX.SNOW[1], [120, 130, 160], .3); }
        if (inR(PATH) || inR(PLAZA)) { const c = TX.paving(x, y, 4, 8, [[120, 118, 124], [140, 138, 146], [156, 154, 162], [172, 170, 178]]); const e = Math.min(Math.abs(x - 500), Math.abs(x - 600)); return (hash(x >> 2, y >> 2) > .7 || (inR(PATH) && !inR(PLAZA) && e < 6)) ? mix(c, [240, 244, 252], .7) : c; }
        if (inR(JZ)) return mix(TX.snow(x, y), TX.GRAV[2], .25);
        return TX.snow(x, y); },
      build(T) { const { place, block, blockC, ART, KT } = T; const r = sr(51);
        const pines = [KS.pineSnow(1), KS.pineSnow(2, 130, 170), KS.pineSnow(3, 100, 140)];
        for (let x = 20; x < W; x += 54) place(pines[r() * 3 | 0], x + r() * 14, 70 + r() * 16, { k: 'tree', amp: .4 });
        for (let y = 140; y < Hh - 30; y += 60) { place(pines[r() * 3 | 0], 40 + r() * 20, y, { k: 'tree', amp: .4 }); place(pines[r() * 3 | 0], W - 40 - r() * 20, y, { k: 'tree', amp: .4 }); }
        place(KS.daiden(), 550, 380); block(300, 200, 800, 380);
        place(KS.sangedatsu(), 550, 1100); block(360, 1060, 486, 1100); block(614, 1060, 740, 1100);
        [[440, 470], [660, 470], [470, 700], [630, 700], [470, 900], [630, 900]].forEach(([x, y]) => { place(ART.ishidoro(), x, y, { lamp: 1 }); blockC(x, y - 4, 12); });
        place(ART.incienso(), 550, 450, { smoke: { dy: -36, n: 12 } }); blockC(550, 446, 20);
        place(ART.shoro(), 880, 560); block(810, 530, 950, 560); place(ART.chozuya(), 720, 600); block(665, 566, 775, 600);
        place(KT.bigCedar(77, 120, 280), 860, 780, { k: 'tree', amp: .3 }); blockC(860, 774, 16);
        [[780, 900], [960, 980], [180, 1000], [320, 460]].forEach(([x, y], i) => { place(pines[i % 3], x, y, { k: 'tree', amp: .4 }); blockC(x, y - 4, 10); });
        // jardín de jizō: filas con gorros rojos y molinillos que giran
        const cols = ['#e8402e', '#f6d24a', '#3a8ad8', '#3aa86a', '#c84ac8']; for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const x = 140 + i * 31 + (j % 2) * 8, y = 600 + j * 52; place(KS.jizo(i + j, 1), x, y); const fr = [0, 1, 2, 3].map(k => KS.kaza(k * Math.PI / 8, cols[(i + j) % 5])); place(fr[0], x + 12, y + 2, { frames: fr, fps: 8 + (i % 3) * 3 }); }
        block(JZ[0] + 14, JZ[1] + 10, JZ[2] - 10, JZ[3] - 30); },
      miniBlocks: [[300, 200, 800, 380], [360, 1060, 740, 1100], [124, 570, 410, 870, '#c84a4a']],
      marks: [{ x: 550, y: 360, k: 'templo' }, { x: 550, y: Hh - 20, k: 'aldea' }], spots: { templo: [610, 420], jizo: [450, 760], puerta: [600, 1020] },
      regionAt: (x, y) => ({ name: y < 520 ? 'Gran sala Daiden' : x < 440 && y < 920 ? 'Jardín de los jizō' : y > 1000 ? 'Puerta Sangedatsumon' : 'Camino nevado' }),
      doors: [{ x: 550, y: 392, r: 18, town: 'hondo-zojoji', label: 'Entrar a la sala' }],
      npcs: [{ id: 'monjaZ', name: 'Monja Seiko', look: 'monje', x: 470, y: 780, lines: ['Cada jizō lleva gorro y babero rojos tejidos por una familia. Los molinillos giran con el viento para que los niños jueguen.'] },
        { id: 'ninoZ', name: 'Haru', look: 'nino', x: 650, y: 820, wander: [[630, 780], [660, 880], [640, 960]], lines: ['¡Hice un muñeco de nieve con forma de jizō! …Bueno, se le cayó la cabeza.'] }],
      acts: [{ x: 450, y: 760, r: 30, label: 'Mirar los jizō', talk: say2('Cientos de pequeños jizō en filas, con gorros rojos y molinillos de colores. Cuando sopla el viento, todos giran a la vez y suenan como risas.') },
        { x: 880, y: 572, r: 34, label: 'Tocar la campana', talk: (say) => K.rpgMapa.acts.bell(say, '¡GOOONG! La nieve cae de los techos con el temblor de la campana.') },
        { x: 720, y: 610, r: 30, label: 'Purificarse', talk: async (say) => { K.rpgMapa.snd.water(); await say('', 'El agua tiene una capa finita de hielo. Kaito la rompe con el cucharón… ¡brrr!'); } },
        { x: 550, y: 460, r: 22, label: 'Incienso', talk: (say) => K.rpgMapa.acts.incense(say) },
        { x: 550, y: 1080, r: 40, label: 'Mirar la puerta', talk: say2('Sangedatsumon: la puerta que libra de tres venenos, el enojo, la avaricia y la ignorancia. Al cruzarla, dicen, los dejas atrás.') }] });
  };

  // ---- Gion: su sala ya existe en rpg-mapa-ciudad.js; aquí solo se abre la puerta hacia adentro
  const gion0 = K.rpgMapa.towns.gion; if (gion0 && !gion0._door) { K.rpgMapa.towns.gion = (E) => { const sc = gion0(E); const d = Object.getOwnPropertyDescriptor(sc, 'triggers'); if (d && d.get) Object.defineProperty(sc, 'triggers', { get: () => d.get.call(sc).concat([{ x: 640, y: 272, r: 16, town: 'hondo-gion', label: 'Entrar al templo' }]) }); return sc; }; K.rpgMapa.towns.gion._door = 1; }
})();
