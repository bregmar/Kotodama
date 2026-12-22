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
    if (K.rpgMapa.carasIn) K.rpgMapa.carasIn(E, A, KT); // caras para la vista giratoria (al final del archivo)
    return (K.rpgMapa._kitIn = A);
  };

  // ------------------------------------------------------------------ interior de una sala de templo
  const interior = (E, C) => { const { H } = E; const { mix, hash, clamp, HX, rnd } = H; const W = 640, Hh = 560, KI = kitIn(E), KS = K.rpgMapa.kit2(E);
    const FL = C.floor ? C.floor.map(HX) : null, TAT = [430, 160, 210, 360];
    const motes = Array.from({ length: 40 }, () => ({ x: rnd(180, 460), y: rnd(300, 540), ph: rnd(0, 6) }));
    const sc = K.rpgMapa.buildTown(E, { id: C.id, name: C.name, kanji: C.kanji, sub: C.sub || 'Sala principal', w: W, h: Hh, zoom: 330, light: C.light || 'rgba(255,190,120,.16)',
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
        { const tg = KI.tengai(160); const t2 = Object.assign({}, tg, { ay: tg.h + 138, fd: 150 }); t2.caras = { 1: t2, 2: t2, 3: t2 }; t2.suelto = 1; place(t2, 320, 240); }
        place(KI.mesa(), 320, 286); block(245, 262, 395, 288);
        [[236, 292], [404, 292]].forEach(([x, y]) => { place(KI.vela(), x, y, { glow: { dy: -38, r: 7, c: '255,200,110', a: .16 } }); blockC(x, y - 2, 6); });
        if (C.flank) C.flank(T, KI, KS); else [[200, 250], [440, 250]].forEach(([x, y]) => place(KI.loto(), x, y));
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
        if (KI.paredes) KI.paredes(T, C, W, Hh); // paredes de los lados y de la entrada (solo se ven al girar)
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
    sc.padUp = 170; // al girar, la cámara deja ver las paredes del fondo completas
    return sc;
  };
  let lamp = null; const lampOf = (E) => lamp || (lamp = kitIn(E).tsuridoro());

  // cuelga una pieza del techo: se dibuja alto sobre su punto de apoyo (y de pie al girar)
  const colgar = (T, sp, x, y, alto) => { const o = Object.assign({}, sp, { ay: sp.h + alto }); o.caras = { 1: o, 2: o, 3: o }; o.suelto = 1; return T.place(o, x, y); };
  const INT = {
    'hondo-gion': { name: 'Templo de Gion', kanji: '祇園', statue: (KI) => KI.buda('oro'), wall: { paint: 'fenix' }, lookTxt: 'El Buda de la medicina, Yakushi, sostiene un frasquito en la mano. Dicen que cura los males del cuerpo y también los del corazón.', prayTxt: 'El incienso sube derecho, sin temblar. El Buda dorado parece sonreír un poquito más.', npcs: [{ id: 'monjeg', name: 'Monje Ryōan', look: 'monje', x: 470, y: 330, lines: ['Adentro del templo se habla bajito. Las palabras aquí pesan más.', 'Este Buda es Yakushi, el sanador. Muchos vienen a pedir por alguien enfermo.'] }] },
    'hondo-hoshimura': { name: 'Templo de Hōzan', kanji: '星', statue: (KI) => KI.buda('madera'), floor: ['#5a3a26', '#6a4630', '#7a5236', '#8a5e3e'], wall: { paint: 'pino', wall: '#4a3226', pillar: '#7a4a32', panel: '#a88a5a' }, pillar: '#7a4a32', ban: '#3a6a4a', ban2: '#8a3a2a', lookTxt: 'Una estatua de madera de Kannon, gastada por los años. Alguien le dejó una linterna de papel con un nombre escrito.', prayTxt: 'Kaito reza por su padre, por Ume y por todos los de Hoshimura. La madera vieja cruje como si contestara.', sutraTxt: 'Entre los sutras hay un cuaderno del maestro Hōzan: «Cada cosa tiene un nombre verdadero. Escúchala antes de nombrarla».',
      npcs: [{ id: 'hozan2', name: 'Maestro Hōzan', look: 'hozan', x: 470, y: 330, lines: ['Siéntate un momento, Kaito. Respira. ¿Oyes la lluvia de afuera? Ella también tiene nombre.', 'Tu espada Kotonoha no tiene filo porque todavía no sabe quién eres. Cuando lo sepa, cortará lo que haga falta.'] }] },
    'hondo-asakusa': { name: 'Sensō-ji', kanji: '浅草寺', sub: 'Sala de Kannon', statue: (KI) => KI.gokuden ? KI.gokuden() : KI.zushi(), tatami: false, floor: ['#3a2622', '#4a302a', '#5a3a30', '#6a4436'], wall: { paint: 'fenix', ceil: '#2a3a5a', techo: 'ryu', farol: 1, wall: '#3a1e1a', pillar: '#c8302e', panel: '#d8b060' }, pillar: '#c8302e', ban: '#c8302e', ban2: '#d8b060',
      flank: (T, KI) => { if (!KI.fudo) return; T.place(KI.fudo(), 206, 244); T.place(KI.aizen(), 434, 244); [[178, 266], [462, 266]].forEach(([x, y]) => { T.place(KI.joka(), x, y); T.blockC(x, y - 3, 8); }); [[236, 262], [404, 262]].forEach(([x, y]) => colgar(T, KI.yoraku(), x, y, 150)); },
      acts: [{ x: 320, y: 470, r: 26, label: 'Mirar el techo', talk: (say) => say('', 'En el techo, un dragón verde se enrosca entre nubes de tinta y, a los lados, ángeles tocan flores de loto. Los pintaron Kawabata Ryūshi y Dōmoto Inshō.') }, { x: 320, y: 512, r: 20, label: 'Mirar el farol', talk: (say) => say('', 'Sobre la entrada cuelga un farol rojo gigante, más alto que tres personas. Lo regalan los vecinos del barrio de Shinbashi.') }], drum: (KI) => KI.taikoRoto(), drumTxt: 'El gran tambor del trueno tiene el parche roto. Kaito lo golpea y sale un sonido sordo, triste… Haría falta Raijin para repararlo.', lookTxt: 'El Gokūden: un palacio dorado en miniatura con techo curvo y un fénix arriba. Adentro está Kannon, la diosa de la compasión, pero nadie la ha visto en más de mil años: la encontraron dos pescadores en el río Sumida. La cuidan Fudō, azul y con espada, y Aizen, rojo y con seis brazos.', prayTxt: 'Las monedas caen tintineando en la caja. Al fondo, el relicario dorado brilla como si respirara.', emaTxt: 'Una tablilla dice: «Que vuelva el sonido a Asakusa». Otra, con letra de niño: «Que Raijin no esté triste».',
      npcs: [{ id: 'monjea', name: 'Monje Kōun', look: 'monje', x: 470, y: 330, lines: ['El tambor del trueno se rompió la noche en que llegó el Silencio. Desde entonces ninguna tormenta suena en Asakusa.'] }] },
    'hondo-kurama': { name: 'Templo de Kurama', kanji: '鞍馬寺', sub: 'Sala de los tres Sonten', statue: (KI) => KI.bishamon(),
      flank: (T, KI) => { if (!KI.senju) return; [[206, 204, 124], [320, 208, 160], [434, 204, 124]].forEach(([x, y, w]) => T.place(KI.zushiAbierto(w, 250), x, y)); T.place(KI.senju(), 206, 240); T.place(KI.maoson(), 434, 240); }, wall: { paint: 'tigre', wall: '#2e2a30', ceil: '#3a4a3a' }, pillar: '#c8402e', ban: '#2a2230', ban2: '#c8402e', light: 'rgba(160,220,200,.12)', lookTxt: 'Los tres Sonten de Kurama: Bishamonten al centro, guardián del norte con lanza y pagoda; Senju Kannon, la de los mil brazos; y Gohō Maōson, el gran espíritu de alas y barba blanca que dicen bajó de Venus. Los de verdad solo se muestran una vez cada sesenta años.', prayTxt: 'Un viento frío entra por la puerta. Por un segundo, Kaito cree oír alas grandes que baten sobre el techo.',
      build: (T, KI) => { [[60, 270], [580, 270]].forEach(([x, y]) => T.place(KI.mascara('#d8302e'), x, y)); [[60, 330, '#2a6a4a']].forEach(([x, y, c]) => T.place(KI.mascara(c), x, y)); },
      npcs: [{ id: 'yamabushi', name: 'Yamabushi Gen', look: 'herrero', x: 470, y: 330, lines: ['Los tengu de Kurama enseñan a los que no se rinden. Si escuchas bien, sus alas suenan como hojas.'] }] },
    'hondo-inari': { name: 'Fushimi Inari', kanji: '稲荷', sub: 'Santuario principal', statue: (KI) => KI.shinden(), tatami: false, wall: { paint: 'pino', wall: '#b8ac98', pillar: '#e0482a', panel: '#f2ece0', ceil: '#3a5a4a' },
      flank: (T, KI) => { if (!KI.sanbo) return; [[196, 262, 'sake'], [444, 262, 'arroz'], [236, 258, 'mochi'], [404, 258, 'mochi']].forEach(([x, y, q]) => T.place(KI.sanbo(q), x, y)); T.place(KI.suzu(), 320, 356); for (let x = 150; x <= 490; x += 68) colgar(T, KI.kintoro(1), x, 330, 172); }, pillar: '#e0482a', ban: '#e0482a', ban2: '#f2ece0', light: 'rgba(255,180,120,.14)', lookTxt: 'El espejo sagrado no refleja tu cara: refleja tu corazón. Del techo cuelgan faroles dorados, y frente al altar hay ofrendas de sake, arroz y mochi. A los lados, zorros mensajeros con una llave y una joya en la boca.', prayTxt: 'Dos reverencias, dos palmadas, una reverencia. Un zorro blanco cruza corriendo el patio y desaparece entre las puertas rojas.',
      build: (T, KI, KS) => { const f1 = T.place(KS.kitsune(0, 'llave'), 180, 300); const f2 = T.place(KS.kitsune(1, 'joya'), 460, 300); f2.flip = 1; T.blockC(180, 296, 16); T.blockC(460, 296, 16); },
      npcs: [{ id: 'miko', name: 'Miko Sayo', look: 'nina', x: 470, y: 340, lines: ['Inari es la diosa del arroz. Los zorros son sus mensajeros, no la diosa misma.', 'Cada puerta roja de la montaña la regaló alguien que pidió algo. ¡Hay más de diez mil!'] }] },
    'hondo-zojoji': { name: 'Zōjō-ji', kanji: '増上寺', sub: 'Gran sala Daiden', statue: (KI) => KI.amida ? KI.amida() : KI.buda('negro'), wall: { paint: 'fenix', wall: '#24202a', pillar: '#2e2a34', panel: '#b89040', ceil: '#2a2a3a', aoi: 1 },
      flank: (T, KI) => { if (!KI.maestro) return; T.place(KI.maestro('honen'), 200, 238); T.place(KI.maestro('zendo'), 440, 238); [[200, 250], [440, 250]].forEach(([x, y]) => colgar(T, KI.yoraku(), x, y, 140)); for (let x = 140; x <= 500; x += 72) colgar(T, KI.kintoro(0), x, 300, 178); }, pillar: '#2e2a34', ban: '#7a4ab0', ban2: '#c8a050', light: 'rgba(200,210,255,.14)', out: [220, 230, 250], lookTxt: 'Amida Buda, todo dorado, con un halo en forma de barca lleno de budas chiquitos. A su izquierda, Hōnen, que fundó esta escuela; a su derecha, el maestro chino Zendō. Su luz llega a todos, dicen, incluso a los que olvidaron su propio nombre.', prayTxt: 'Afuera cae la nieve sin hacer ruido. Adentro, el incienso dibuja una espiral lenta frente al Buda.',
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
    // Bancos ligeros de niebla entre troncos, con bordes irregulares.
    const bruma=E.mkSpr(380,86,p => {
      for (let y=1;y<85;y++) for (let x=1;x<379;x++) {
        const u=x/190-1, v=y/43-1, densidad=1-u*u-v*v;
        if (densidad<=0) continue;
        const a=H.vn(x*.023,y*.084,70);
        p.set(x,y,[173,224,216],Math.floor(densidad*a*147));
      }
    },{outline:false}).cv;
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
      over(g,cam,T2,W2,H2) {
        for (const f of fog) {
          const y=f.y-cam.y-43;
          if (y < -86 || y>H2) continue;
          const x=((T2*8+f.ph*300)%(W+760))-380-cam.x;
          if (x>-380 && x<W2) g.drawImage(bruma,Math.round(x),Math.round(y));
        }
      },
      marks: [{ x: 500, y: 280, k: 'templo' }, { x: 500, y: Hh - 20, k: 'aldea' }], spots: { templo: [560, 360], camino: [430, 900], puerta: [520, 1180] },
      regionAt: (x, y) => ({ name: y < 480 ? 'Sala principal de Kurama' : y > 1180 ? 'Puerta Niō' : 'Sendero de los cedros' }),
      doors: [{ x: 500, y: 312, r: 18, town: 'hondo-kurama', label: 'Entrar a la sala' }],
      encargos: { gen: { x: 654, y: 429 } },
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
      encargos: { akane: { x: 484, y: 1192 } },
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
        if (inR(PATH) || inR(PLAZA)) {
          const c = TX.paving(x,y,4,8,[[80,77,111],[112,109,142],[134,133,159],[165,158,172]]);
          const e = Math.min(Math.abs(x-500),Math.abs(x-600));
          const monton = H.vn(x*.07,y*.045,19) + hash(x>>1,y>>1)*.21;
          const nieve = inR(PATH) && !inR(PLAZA) && e<19*monton ? .88 : monton>.76 ? .68 : 0;
          return nieve ? mix(c,[238,245,255],nieve) : c;
        }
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
      encargos: { yuki: { x: 434, y: 603 } },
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

// ====================================================================== caras para la vista giratoria (R1/R2)
// Pedido de Mario 2026-12-20: al girar la vista con R1/R2 cada pieza de los templos muestra su lado y su espalda.
// spr.caras = { 1: lado este (sur a la izquierda), 2: espalda (desde el norte), 3: lado oeste (sur a la derecha) }, spr.fd = fondo de la planta.
// Las salas por dentro ganan paredes a los lados y en la entrada: la del fondo se ve completa y la cercana se corta (vista de casita).
(function () {
  const K = window.K || (window.K = {}); const M = K.rpgMapa = K.rpgMapa || {};
  const mir = (s) => { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.translate(s.w, 0); g.scale(-1, 1); g.drawImage(s.cv, 0, 0); return { cv: c, w: s.w, h: s.h, ax: s.w - s.ax, ay: s.ay, cb: s.cb }; };
  const put = (s, c, fd, fw) => { s.caras = c; s.fd = fd; if (fw) s.fw = fw; return s; };
  // piezas sueltas (estatuas, zorros, jizō, torii chicos…): se dibujan derechas con la cara más cercana, no como caja
  const suelto = (s) => { s.suelto = 1; return s; };
  const lados = (s1, back) => { const c = { 1: s1, 3: mir(s1) }; if (back) c[2] = back; return c; };
  const memo = (f) => { const m = new Map(); return (key, ...a) => { if (!m.has(key)) m.set(key, f(...a)); return m.get(key); }; };

  // ------------------------------------------------------------------ salas por dentro
  M.carasIn = (E, KI, KT) => { if (M.replicasIn) M.replicasIn(E, KI, KT); const { H, mkSpr, ramp } = E; const { HX, mix, hash, sr } = H; const { GOLD, WOOD, DK, STONE, PAPER, BRZ } = KT;
    const nada = (w, h) => mkSpr(w, h, () => { }, { outline: false });
    const pal = (o) => ({ WL: ramp(o.wall || '#5a2e22'), PIL: ramp(o.pillar || '#b8302a'), PANEL: ramp(o.panel || '#c8a050') });
    const techo = (p, w, WL, o) => { for (let y = 0; y < 46; y++) for (let x = 0; x < w; x++) { const gx = x % 22, gy = y % 15; p.set(x, y, gx < 2 || gy < 2 ? WL[0] : (gx === 11 && gy === 7) ? GOLD[4] : mix(o.ceil ? HX(o.ceil) : [40, 70, 60], WL[2], (hash(x / 22 | 0, y / 15 | 0) * .3))); } };
    const viga = (p, w, PIL) => { p.rr(0, 46, w, 10, 0, PIL[1], { flat: 1 }); for (let x = 6; x < w; x += 12) { p.rr(x, 48, 8, 6, 0, GOLD[3], { flat: 1 }); p.set(x + 3, 50, GOLD[4]); } };
    // ranma: travesaño calado con nubes doradas
    const ranma = (p, x0, bw, seed) => { p.rr(x0, 58, bw, 22, 0, DK[1], { flat: 1 }); p.rr(x0, 58, bw, 2, 0, GOLD[2], { flat: 1 }); p.rr(x0, 78, bw, 2, 0, GOLD[2], { flat: 1 }); const r = sr(seed + 17);
      for (let c = 0; c < Math.max(2, bw / 30 | 0); c++) { const cx = x0 + 12 + r() * (bw - 24), cy = 66 + r() * 6; for (let k = 0; k < 3; k++) p.ell(cx + k * 6 - 6, cy - (k === 1 ? 2 : 0), 4.5, 3, GOLD, { b: .1 }); p.line(cx - 12, cy + 4, cx + 12, cy + 4, GOLD[2]); }
      for (let x = x0 + 2; x < x0 + bw - 2; x += 3) if (!p.a(x, 74) || hash(x, 74) > .9) p.set(x, 75, GOLD[1]); };
    // shoji con la luz de afuera (rejilla de madera sobre papel que brilla)
    const shoji = (p, x0, y0, bw, bh, WL, lit) => { const L = lit || [255, 244, 214]; p.rr(x0, y0, bw, bh, 0, WOOD[1], { flat: 1 }); for (let y = y0 + 2; y < y0 + bh - 2; y++) for (let x = x0 + 2; x < x0 + bw - 2; x++) { const gx = (x - x0 - 2) % 11, gy = (y - y0 - 2) % 15; const t = (y - y0) / bh; p.set(x, y, gx === 10 || gy === 14 ? mix(WOOD[2], WL[1], .3) : mix(L, [214, 196, 160], t * .45 + hash(x >> 2, y >> 2) * .06)); }
      p.line(x0 + (bw >> 1), y0 + 1, x0 + (bw >> 1), y0 + bh - 2, WOOD[0]); p.rr(x0, y0 + bh - 6, bw, 6, 0, WOOD[1], { flat: 1 }); };
    // pared completa vista desde dentro (la del fondo de la vista)
    const muro = (w, o, tipo) => { const s = muro0(w, o, tipo); return M.replicaWall ? M.replicaWall(E, s, o, tipo) : s; };
    const muro0 = (w, o, tipo) => { const h = 180; const { WL, PIL, PANEL } = pal(o); return mkSpr(w, h, (p) => { p.rr(0, 0, w, h, 0, WL[1], { flat: 1 }); techo(p, w, WL, o); viga(p, w, PIL);
      const n = tipo === 'puerta' ? 5 : Math.max(2, Math.round(w / 100)), bwid = w / n;
      for (let i = 0; i < n; i++) { const x0 = Math.round(i * bwid + 7), bw = Math.round(bwid - 14); ranma(p, x0, bw, i * 7 + w);
        if (tipo === 'puerta' && i === 2) { // la puerta abierta: luz del día, suelo de afuera y noren
          const OUT = o.out || [190, 200, 170]; for (let y = 82; y < h - 4; y++) for (let x = x0; x < x0 + bw; x++) { const t = (y - 82) / (h - 86); const c = t < .62 ? mix([255, 252, 236], mix(OUT, [255, 255, 255], .35), t / .62) : mix(OUT, [120, 110, 100], (t - .62) * 1.2); p.set(x, y, hash(x >> 1, y >> 1) > .97 ? mix(c, [255, 255, 255], .5) : c); }
          for (let x = x0; x < x0 + bw; x++) if (hash(x >> 2, 7) > .4) p.set(x, Math.round(82 + (h - 86) * .62) + (x % 3 ? 0 : 1), mix(OUT, [60, 70, 50], .3)); // borde del camino
          const NC = ramp(o.noren || '#3a3a6a'); for (let f = 0; f < 3; f++) { const fx = x0 + 2 + f * (bw - 4) / 3; p.rr(fx, 80, (bw - 4) / 3 - 2, 26, 1, NC); } p.rr(x0, 78, bw, 3, 0, WOOD[1], { flat: 1 }); p.ell(x0 + bw / 2, 92, 7, 7, ramp('#f6f2ea'), { flat: 1 }); p.ell(x0 + bw / 2, 92, 4, 4, NC[3], { flat: 1 }); p.set(x0 + bw / 2, 92, [246, 242, 234]);
          p.rr(x0 - 2, h - 8, bw + 4, 6, 0, WOOD[2], { flat: 1 }); continue; }
        if (tipo === 'pintura') { p.rr(x0, 84, bw, 66, 0, PANEL[2], { flat: 1 }); p.rr(x0 + 3, 87, bw - 6, 60, 0, mix(PANEL[3], [255, 240, 200], .2), { flat: 1 }); const r = sr(i + 41); for (let c = 0; c < 3; c++) { const cx2 = x0 + 10 + r() * (bw - 20), cy2 = 96 + r() * 36; for (let k = 0; k < 3; k++) p.ell(cx2 + k * 6, cy2 - (k === 1 ? 3 : 0), 5, 3.5, [250, 250, 245], { flat: 1 }); }
          const tx = x0 + bw / 2; if (o.paint === 'pino' || o.paint === 'tigre') { p.cap(tx, 146, tx - 4, 104, 3, ramp('#6a4a36')); for (let k = 0; k < 3; k++) p.ell(tx + (k % 2 ? 14 : -12), 102 + k * 12, 14, 5, ramp('#3e6a46')); } else { for (let k = 0; k < 4; k++) p.cap(tx - 20 + k * 12, 140, tx - 16 + k * 12, 112 - (k % 2) * 8, 1.4, ramp('#3e7a4a')); for (let k = 0; k < 4; k++) p.ell(tx - 16 + k * 12, 110 - (k % 2) * 8, 4, 4, ramp(['#f0a0c0', '#ffffff'][k % 2])); } continue; }
        shoji(p, x0, 84, bw, h - 112, WL, o.lit && HX(o.lit)); }
      for (let i = 0; i <= n; i++) { const x = Math.round(i * bwid) - 6; p.rr(x, 46, 12, h - 46, 1, PIL); p.rr(x - 1, h - 10, 14, 10, 0, DK[1], { flat: 1 }); p.rr(x - 1, 56, 14, 3, 0, GOLD[3], { flat: 1 }); p.rr(x - 1, h - 30, 14, 3, 0, GOLD[2], { flat: 1 }); }
      p.rr(0, h - 26, w, 26, 0, WL[0], { flat: 1 }); p.rr(0, h - 26, w, 3, 0, GOLD[2], { flat: 1 }); if (tipo === 'puerta') { const x0 = Math.round(2 * bwid + 7), bw = Math.round(bwid - 14); for (let y = h - 26; y < h - 4; y++) for (let x = x0; x < x0 + bw; x++) { const t = (y - (h - 26)) / 22; p.set(x, y, mix(mix(o.out || [190, 200, 170], [120, 110, 100], .45), [255, 250, 230], (1 - t) * .25)); } p.rr(x0 - 2, h - 6, bw + 4, 4, 0, WOOD[1], { flat: 1 }); } }, { k: .5 }); };
    // pared cercana cortada a media altura (para no tapar la sala)
    const corte = (w, o) => { const h = 38; const { WL, PIL } = pal(o); return mkSpr(w, h, (p) => { p.rr(0, 8, w, h - 8, 0, WL[0], { flat: 1 }); for (let x = 0; x < w; x++) { p.set(x, 8, mix(WOOD[3], [255, 230, 190], .25)); p.set(x, 9, WOOD[2]); p.set(x, 10, hash(x >> 3, 1) > .5 ? WOOD[2] : WOOD[1]); }
      p.rr(0, 14, w, 3, 0, GOLD[2], { flat: 1 }); for (let x = 4; x < w - 4; x += 16) p.rr(x, 20, 10, 10, 0, mix(WL[1], WOOD[1], .4), { flat: 1 });
      const n = Math.max(2, Math.round(w / 100)); for (let i = 0; i <= n; i++) { const x = Math.min(w - 12, Math.max(0, Math.round(i * w / n) - 6)); p.rr(x, 0, 12, h, 1, PIL); p.rr(x, 0, 12, 3, 0, mix(PIL[4], [255, 230, 200], .3), { flat: 1 }); p.rr(x, h - 8, 12, 8, 0, DK[1], { flat: 1 }); } p.rr(0, h - 4, w, 4, 0, DK[1], { flat: 1 }); }, { k: .5 }); };
    // ---- pared del fondo de la sala: de lado no se ve (las paredes de los lados la cubren); desde atrás se corta
    const bw0 = KI.backWall; KI.backWall = (w, o = {}) => { const s = bw0(w, o); if (M.replicaWall) M.replicaWall(E, s, o, 'fondo'); return put(s, { 1: nada(40, s.h), 2: Object.assign(corte(w, o), { ax: Math.round(w / 2) }), 3: nada(40, s.h) }, 40); };
    // ---- paredes nuevas: oeste, este y la de la entrada (al sur). De frente no se ven.
    KI.paredes = (T, C, W, Hh) => { const o = Object.assign({ out: C.out }, C.wall || {}); const D = Hh - 140; const ya = Hh - 24;
      const far = muro(D, o, 'shoji'), near = Object.assign(corte(D, o), {}); const farB = muro(D, Object.assign({}, o, { lit: '#fff0d0' }), 'pintura');
      // oeste: se ve completa con la cámara al este (cara 1) y cortada con la cámara al oeste (cara 3)
      T.place(put(nada(40, 180), { 1: farB, 2: nada(40, 180), 3: near }, D, 40), 20, ya);
      T.place(put(nada(40, 180), { 1: near, 2: nada(40, 180), 3: far }, D, 40), W - 20, ya);
      T.place(put(nada(W, 180), { 1: nada(24, 180), 2: muro(W, o, 'puerta'), 3: nada(24, 180) }, 24, W), W / 2, Hh); };

    // ---- estrado, mesa de ofrendas, caja de limosnas, tambor, sutras y banderas
    const dais0 = KI.dais; KI.dais = (w) => { const s = dais0(w); return w > 100 ? put(s, lados(mkSpr(70, 70, (p) => { const KR = ramp('#2a1e24'); p.rr(0, 10, 70, 46, 2, KR); [8, 38].forEach(x => { p.rr(x, 18, 24, 30, 1, GOLD[1], { flat: 1 }); p.rr(x + 2, 20, 20, 26, 0, mix(GOLD[2], KR[2], .3), { flat: 1 }); p.ell(x + 12, 33, 5, 5, GOLD); }); p.rr(0, 4, 70, 8, 2, GOLD); p.rr(0, 54, 70, 14, 1, KR); for (let x = 0; x < 70; x += 4) p.set(x, 55, GOLD[3]); }, { k: .5 })), 70) : s; };
    const mesa0 = KI.mesa; KI.mesa = () => put(mesa0(), lados(mkSpr(34, 54, (p) => { const KR = ramp('#2a1e24'); p.rr(3, 20, 28, 14, 2, KR); p.rr(1, 16, 32, 6, 1, GOLD); [5, 25].forEach(x => p.rr(x, 30, 5, 22, 1, KR)); p.rr(9, 12, 16, 6, 1, ramp('#d8b07a')); [[-3, 6], [3, 6], [0, 1]].forEach(([dx, dy]) => p.ell(17 + dx, dy + 4, 4.5, 4.5, ramp('#f08a2a'))); p.rr(25, 0, 5, 16, 2, ramp('#f2ece0')); p.ell(27, 0, 3, 2, ramp('#2e6a3a')); }, { k: .55 })), 34);
    const sai0 = KI.saisen; KI.saisen = () => put(sai0(), lados(mkSpr(30, 46, (p) => { p.poly([[3, 12], [27, 18], [27, 44], [3, 44]], WOOD); for (let x = 5; x < 26; x += 4) p.line(x, 13 + (x - 3) * .25, x, 22, WOOD[1]); p.rr(3, 24, 24, 3, 0, GOLD[3], { flat: 1 }); p.rr(5, 30, 4, 12, 0, WOOD[1], { flat: 1 }); p.rr(21, 30, 4, 12, 0, WOOD[1], { flat: 1 }); }, { k: .55 }),
      mkSpr(110, 46, (p) => { p.rr(4, 12, 102, 32, 2, WOOD); for (let x = 8; x < 102; x += 12) p.line(x, 13, x, 42, WOOD[1]); p.rr(4, 22, 102, 3, 0, GOLD[3], { flat: 1 }); [10, 96].forEach(x => p.rr(x, 26, 6, 14, 0, GOLD[2], { flat: 1 })); }, { k: .55 })), 30);
    const tamb = (w, h, R, roto) => mkSpr(w, h, (p) => { const KR = ramp('#2a1e24'); const bh = Math.round(h * .62), by = Math.round(h * .1); p.rr(6, h - 24, w - 12, 22, 2, KR); [10, w - 12].forEach(x => p.cap(x, h - 4, x + (x < w / 2 ? 4 : -4), by + bh * .55, 3, KR));
      p.rr(5, by, w - 10, bh, 10, R); for (let y = by + 4; y < by + bh - 4; y += 4) { p.set(7, y, GOLD[3]); p.set(w - 8, y, GOLD[3]); } p.rr(3, by + 3, 4, bh - 6, 2, ramp('#f0e2c0')); p.rr(w - 7, by + 3, 4, bh - 6, 2, ramp('#f0e2c0'));
      for (let a = 0; a < 6.28; a += .2) p.set(w / 2 + Math.cos(a) * 5, by + bh * .5 + Math.sin(a) * 6, GOLD[3]); p.rr(w / 2 - 2, by + bh * .5 - 8, 4, 4, 1, GOLD); if (roto) for (let k = 0; k < 3; k++) p.line(w / 2 - 8 + k * 8, 2 + k, w / 2 - 4 + k * 8, by - 2, ramp('#6a6a7a')[3]); else { p.line(w - 12, 2, w - 20, by + 4, WOOD[2], 2); p.line(w - 6, 4, w - 14, by + 6, WOOD[2], 2); } }, { k: .55 });
    const tk0 = KI.taiko; KI.taiko = () => suelto(put(tk0(), lados(tamb(46, 86, ramp('#a8402e'))), 40));
    const tr0 = KI.taikoRoto; KI.taikoRoto = () => suelto(put(tr0(), lados(tamb(60, 110, ramp('#8a3a2e'), 1)), 40));
    const su0 = KI.sutras; KI.sutras = () => put(su0(), lados(mkSpr(40, 86, (p) => { p.rr(2, 4, 36, 80, 1, WOOD); p.rr(6, 8, 28, 72, 0, WOOD[2], { flat: 1 }); for (let y = 10; y < 80; y += 19) p.rr(6, y + 15, 28, 3, 0, WOOD[1], { flat: 1 }); for (let j = 0; j < 4; j++) p.ell(32, 18 + j * 19, 2, 5, ramp(['#c83a2a', '#e8dcc0', '#2a4a8a', '#d8c8a0'][j])); [8, 31].forEach(y => p.rr(2, y * 2 + 4, 4, 6, 0, GOLD[2], { flat: 1 })); }, { k: .55 }),
      mkSpr(80, 86, (p) => { p.rr(4, 4, 72, 80, 1, WOOD); for (let x = 8; x < 76; x += 9) p.line(x, 6, x, 82, WOOD[1]); p.rr(4, 4, 72, 3, 0, WOOD[3], { flat: 1 }); [12, 68].forEach(x => { p.rr(x - 3, 14, 6, 4, 0, GOLD[2], { flat: 1 }); p.rr(x - 3, 70, 6, 4, 0, GOLD[2], { flat: 1 }); }); }, { k: .55 })), 40);
    const nb0 = KI.noboris; KI.noboris = (col) => { const R = ramp(col || '#e8402e'); return suelto(put(nb0(col), lados(mkSpr(12, 150, (p) => { p.rr(4, 0, 3, 150, 0, WOOD[2], { flat: 1 }); for (let y = 6; y < 126; y++) { const dx = Math.round(Math.sin(y * .09) * 1.2); p.set(7 + dx, y, R[2]); p.set(8 + dx, y, R[3]); } p.rr(4, 6, 6, 3, 0, R[1], { flat: 1 }); }, { k: .5 })), 6)); };

    // ---- estatuas: desde atrás se ve el respaldo del halo; de lado, la figura de perfil y el halo de canto
    const respaldo = (p, cx, cy, r, R) => { p.ell(cx, cy, r, r * 1.05, ramp('#3a2a22')); for (let a = 0; a < 6.283; a += .004) for (let d = r - 4; d < r; d += .6) p.set(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.05, R[d > r - 1.5 ? 4 : 2]); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.line(cx, cy, cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5) * 1.05, WOOD[1], 2); } p.ell(cx, cy, r * .3, r * .3, ramp('#4a3628')); p.ell(cx, cy, 4, 4, R); };
    const llamas = (p, cx, cy, r, R) => { for (let k = 0; k < 22; k++) { const a = -Math.PI + k / 21 * Math.PI * 2; if (Math.sin(a) > .55) continue; const x = cx + Math.cos(a) * (r + 2), y = cy + Math.sin(a) * (r + 2) * 1.05; p.poly([[x - 4, y + 2], [x + 4, y + 2], [x + Math.cos(a) * 12 + Math.sin(k) * 2, y + Math.sin(a) * 12 - 3]], R); } };
    const lotoLado = (p, cx, y, w, R) => { for (let k = 0; k < 5; k++) { const x = cx - w / 2 + (k + .5) * w / 5; p.ell(x, y, w / 9, 9, R, { b: .1 }); p.set(x, y - 6, R[4]); } p.rr(cx - w / 2 + 4, y + 6, w - 8, 10, 3, R); for (let k = 0; k < 4; k++) p.ell(cx - w / 2 + 10 + k * (w - 20) / 3, y + 14, w / 8, 6, R, { b: -.1 }); };
    const budaPal = (kind) => { const pl = { oro: ['#e0b048', '#c89a3a'], negro: ['#6a5a48', '#4a3e34'], madera: ['#b8865a', '#9a6a44'] }[kind]; return { Bd: ramp(pl[0]), Rb: ramp(pl[1]), HL: ramp(kind === 'negro' ? '#c8a050' : '#e8c060'), LT: ramp(kind === 'negro' ? '#c8a050' : '#e8b84a') }; };
    const budaAtras = (kind) => { const { Bd, Rb, HL, LT } = budaPal(kind); const w = 200, h = 240, cx = 100; return mkSpr(w, h, (p) => { const s = 1.15, base = h - 28;
      p.ell(cx, base - 26 * s, 46 * s, 22 * s, Rb); p.rr(cx - 30 * s, base - 92 * s, 60 * s, 70 * s, 18 * s, Rb); for (let k = 0; k < 4; k++) p.line(cx - 18 * s + k * 12 * s, base - 88 * s, cx - 20 * s + k * 13 * s, base - 30 * s, Rb[1]);
      llamas(p, cx, 96, 76, HL); respaldo(p, cx, 96, 76, HL); p.rr(cx - 5, 150, 10, 60, 1, ramp('#3a2a22')); // poste que sostiene el halo
      for (let i = 0; i < 30; i++) { const a = -Math.PI * .95 + (i % 10) / 9 * Math.PI * .9; const rr2 = 17 * s - Math.floor(i / 10) * 4 * s; p.ell(cx + Math.cos(a) * rr2, base - 142 * s - 6 + Math.sin(a) * rr2 * .7, 2.6 * s, 2.6 * s, Bd, { b: .2 }); } // rizos de la coronilla asomando
      lotoLado(p, cx, h - 30, 150, LT); p.rr(cx - 80, h - 14, 160, 12, 2, ramp('#2a1e24')); }, { k: .55 }); };
    const budaLado = (kind) => { const { Bd, Rb, HL, LT } = budaPal(kind); const w = 120, h = 240, cx = 60; return mkSpr(w, h, (p) => { const s = 1.15, base = h - 28;
      p.rr(cx + 30, 18, 8, 160, 3, HL); for (let y = 24; y < 172; y += 10) p.set(cx + 33, y, HL[4]); for (let k = 0; k < 7; k++) p.poly([[cx + 32, 22 + k * 22], [cx + 40, 26 + k * 22], [cx + 38 + (k % 2) * 3, 14 + k * 22]], HL); // halo de canto
      lotoLado(p, cx, h - 30, 96, LT); p.ell(cx - 6, base - 24 * s, 38 * s, 18 * s, Rb); p.ell(cx - 24 * s, base - 30 * s, 14 * s, 12 * s, Rb, { b: .1 }); // rodillas cruzadas hacia el frente
      p.rr(cx - 16 * s, base - 92 * s, 32 * s, 68 * s, 14 * s, Rb); p.cap(cx - 6 * s, base - 82 * s, cx - 20 * s, base - 46 * s, 9 * s, Rb); p.ell(cx - 22 * s, base - 40 * s, 9 * s, 6 * s, Bd); for (let k = 0; k < 4; k++) p.line(cx - 12 * s + k * 7 * s, base - 86 * s, cx - 14 * s + k * 7 * s, base - 34 * s, Rb[1]);
      p.rr(cx - 6 * s, base - 104 * s, 14 * s, 16 * s, 4 * s, Bd); p.ell(cx, base - 120 * s, 17 * s, 20 * s, Bd); for (let i = 0; i < 22; i++) { const a = -Math.PI * .1 - (i % 11) / 10 * Math.PI * .95, rr2 = 15 * s - Math.floor(i / 11) * 3 * s; p.ell(cx + 2 + Math.cos(a) * rr2, base - 124 * s + Math.sin(a) * rr2 * .9, 2.6 * s, 2.6 * s, Bd, { b: .2 }); } p.ell(cx + 2, base - 142 * s, 6 * s, 6 * s, Bd, { b: .3 });
      p.poly([[cx - 17 * s, base - 124 * s], [cx - 22 * s, base - 116 * s], [cx - 17 * s, base - 114 * s]], Bd); p.line(cx - 16 * s, base - 120 * s, cx - 10 * s, base - 120 * s, Bd[0]); p.line(cx - 16 * s, base - 106 * s, cx - 11 * s, base - 107 * s, Bd[1]); p.ell(cx + 6 * s, base - 114 * s, 3 * s, 10 * s, Bd); // perfil: nariz, ojo cerrado, boca y oreja larga
      p.rr(cx - 46, h - 14, 92, 12, 2, ramp('#2a1e24')); }, { k: .55 }); };
    const bu0 = KI.buda; KI.buda = (kind = 'oro') => suelto(put(bu0(kind), lados(budaLado(kind), budaAtras(kind)), 36));
    const zu0 = KI.zushi; KI.zushi = () => { const KR = ramp('#22181e'); const roofL = (p, cx, w) => { p.poly([[cx - w / 2 - 10, 62], [cx + w / 2 + 10, 62], [cx + w / 2 - 4, 30], [cx - w / 2 + 4, 30]], KR); p.poly([[cx - w / 2 + 4, 30], [cx + w / 2 - 4, 30], [cx + 4, 6], [cx - 4, 6]], KR); p.line(cx - w / 2 - 10, 62, cx + w / 2 + 10, 62, GOLD[3]); p.line(cx - w / 2 + 4, 30, cx + w / 2 - 4, 30, GOLD[3]); p.ell(cx, 6, 6, 6, GOLD); };
      return suelto(put(zu0(), lados(mkSpr(90, 220, (p) => { const cx = 45; p.rr(cx - 28, 60, 56, 140, 2, KR); p.rr(cx - 24, 70, 48, 120, 1, mix(KR[2], GOLD[1], .25), { flat: 1 }); for (let y = 82; y < 186; y += 26) { p.rr(cx - 20, y, 40, 3, 0, GOLD[2], { flat: 1 }); p.ell(cx - 16, y + 1, 2, 2, GOLD); p.ell(cx + 16, y + 1, 2, 2, GOLD); } roofL(p, cx, 56); lotoLado(p, cx, 198, 76, ramp('#e8b84a')); p.rr(cx - 36, 210, 72, 8, 2, KR); }, { k: .55 }),
        mkSpr(160, 220, (p) => { const cx = 80; p.rr(cx - 56, 60, 112, 140, 2, KR); for (let x = cx - 50; x < cx + 50; x += 10) p.line(x, 64, x, 196, KR[1]); p.rr(cx - 56, 120, 112, 4, 0, GOLD[2], { flat: 1 }); [cx - 52, cx + 48].forEach(x => { p.rr(x, 66, 4, 8, 0, GOLD[2], { flat: 1 }); p.rr(x, 184, 4, 8, 0, GOLD[2], { flat: 1 }); }); p.poly([[cx - 70, 62], [cx + 70, 62], [cx + 50, 30], [cx - 50, 30]], KR); p.poly([[cx - 50, 30], [cx + 50, 30], [cx, 4]], KR); p.line(cx - 70, 62, cx + 70, 62, GOLD[3]); p.line(cx - 50, 30, cx + 50, 30, GOLD[3]); p.ell(cx, 6, 6, 6, GOLD); lotoLado(p, cx, 198, 140, ramp('#e8b84a')); p.rr(cx - 66, 210, 132, 8, 2, KR); }, { k: .55 })), 36)); };
    const bi0 = KI.bishamon; KI.bishamon = () => { const AR = ramp('#3a6a5a'), SK = ramp('#3a5a8a'), HL = ramp('#e0b048');
      const atras = mkSpr(150, 250, (p) => { const cx = 75, h = 250; p.line(cx - 46, 6, cx - 46, h - 12, GOLD[2], 3); p.poly([[cx - 46, 0], [cx - 51, 14], [cx - 41, 14]], ramp('#c8ccd8'));
        p.rr(cx - 20, 150, 16, 76, 4, AR); p.rr(cx + 4, 150, 16, 76, 4, AR); p.rr(cx - 26, 214, 22, 10, 2, DK); p.rr(cx + 4, 214, 22, 10, 2, DK); p.rr(cx - 30, 130, 60, 40, 8, AR); for (let y = 134; y < 168; y += 5) p.line(cx - 26, y, cx + 26, y, AR[1]); p.rr(cx - 28, 80, 56, 60, 10, AR); for (let x = cx - 22; x < cx + 22; x += 6) p.line(x, 86, x, 136, AR[1]);
        p.cap(cx + 28, 88, cx + 40, 118, 8, AR); p.cap(cx - 28, 88, cx - 42, 108, 8, AR); p.rr(cx + 30, 52, 12, 18, 2, GOLD); p.poly([[cx + 26, 52], [cx + 46, 52], [cx + 36, 40]], GOLD); // la pagoda asoma por el otro lado
        llamas(p, cx, 54, 44, HL); respaldo(p, cx, 54, 44, HL); p.rr(cx - 4, 96, 8, 40, 1, ramp('#3a2a22')); p.rr(cx - 34, h - 26, 68, 18, 4, ramp('#5a5a6a')); p.rr(cx - 44, h - 10, 88, 8, 2, ramp('#2a1e24')); }, { k: .55 });
      const lado = mkSpr(90, 250, (p) => { const cx = 46, h = 250; p.rr(cx + 22, 8, 7, 96, 3, HL); for (let k = 0; k < 5; k++) p.poly([[cx + 24, 12 + k * 20], [cx + 32, 16 + k * 20], [cx + 30, 4 + k * 20]], HL);
        p.rr(cx - 10, 150, 18, 76, 4, AR); p.rr(cx - 18, 214, 26, 10, 2, DK); p.rr(cx - 16, 80, 34, 80, 10, AR); for (let y = 90; y < 156; y += 6) p.line(cx - 14, y, cx + 16, y, AR[1]); p.ell(cx - 14, 108, 5, 10, GOLD);
        p.line(cx - 30, 6, cx - 30, h - 12, GOLD[2], 3); p.poly([[cx - 30, 0], [cx - 35, 14], [cx - 25, 14]], ramp('#c8ccd8')); p.cap(cx, 90, cx - 26, 112, 7, AR); p.ell(cx - 28, 112, 5, 5, SK); // brazo que sostiene la lanza
        p.ell(cx, 60, 15, 17, SK); p.rr(cx - 16, 38, 32, 12, 3, GOLD); p.poly([[cx - 16, 40], [cx - 2, 20], [cx + 16, 40]], GOLD); p.poly([[cx - 15, 56], [cx - 21, 62], [cx - 14, 64]], SK); p.ell(cx - 8, 58, 3, 3, [255, 250, 240], { flat: 1 }); p.set(cx - 9, 58, [20, 10, 20]); p.line(cx - 14, 70, cx - 8, 70, [240, 220, 200]);
        p.rr(cx - 26, h - 26, 52, 18, 4, ramp('#5a5a6a')); p.rr(cx - 34, h - 10, 68, 8, 2, ramp('#2a1e24')); }, { k: .55 });
      return suelto(put(bi0(), lados(lado, atras), 36)); };
    const sh0 = KI.shinden; KI.shinden = () => { const RD = ramp('#e0482a'), RF = ramp('#3a5a5a');
      const lado = mkSpr(90, 200, (p) => { const cx = 45; p.rr(cx - 30, 26, 60, 120, 2, RD); p.rr(cx - 24, 40, 48, 100, 0, mix(RD[1], DK[1], .5), { flat: 1 }); for (let y = 46; y < 136; y += 18) p.rr(cx - 22, y, 44, 2, 0, RD[2], { flat: 1 }); for (let k = 0; k < 4; k++) p.rr(cx - 30 - k * 6, 140 + k * 8, 16 + k * 6, 8, 0, ramp('#c8b89a'));
        p.rr(cx - 36, 14, 72, 14, 2, ramp('#3a3a4a')); p.poly([[cx - 44, 16], [cx + 44, 16], [cx + 20, 0], [cx - 20, 0]], RF); for (let x = cx - 40; x < cx + 40; x++) p.set(x, 15, HX('#e2c890'));
        p.rr(cx + 18, 60, 4, 76, 1, WOOD); for (let k = 0; k < 4; k++) p.rr(cx + 21, 64 + k * 8, 6, 6, 0, PAPER, { flat: 1 }); }, { k: .55 });
      const atras = mkSpr(220, 200, (p) => { const cx = 110; p.rr(cx - 90, 26, 180, 120, 2, RD); for (let x = cx - 84; x < cx + 84; x += 12) p.line(x, 30, x, 142, RD[1]); p.rr(cx - 90, 84, 180, 4, 0, RD[2], { flat: 1 }); p.rr(cx - 96, 140, 192, 12, 1, ramp('#c8b89a'));
        p.rr(cx - 96, 14, 192, 14, 2, ramp('#3a3a4a')); p.poly([[cx - 108, 16], [cx + 108, 16], [cx + 84, 0], [cx - 84, 0]], RF); for (let x = cx - 90; x < cx + 90; x++) p.set(x, 30, HX('#c8a868')); }, { k: .55 });
      return suelto(put(sh0(), lados(lado, atras), 36)); };
  };

  // ------------------------------------------------------------------ recintos: piezas de kit2 que solo usan los templos
  const k20 = M.kit2; if (!k20 || k20._carasT) return;
  M.kit2 = (E) => { const A = k20(E); if (A._carasT) return A; A._carasT = 1; const { H, mkSpr, ramp } = E; const { HX, mix, hash } = H; const KT = M.kit(E); const { bigRoof, brackets, TILE, RED, WOOD, DK, GOLD, STONE } = KT;
    const wrap = (name, fn) => { const f = A[name]; if (!f) return; A[name] = (...a) => { const s = f(...a); try { fn(s, ...a); } catch (e) { console.warn('caras', name, e); } return s; }; };
    const SN = ramp('#f6f8ff');
    // basamento de sillares con sombra bajo la plataforma
    const piedra = (p, x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const row = (y - y0) / 9 | 0, off = row % 2 ? 11 : 0; const edge = (y - y0) % 9 === 0 || (x - x0 + off) % 22 === 0; const c = mix(STONE[2], [120, 120, 134], .25 + hash((x - x0 + off) / 22 | 0, row) * .2); p.set(x, y, edge ? STONE[1] : (y - y0 < 4 ? mix(c, [40, 36, 56], .45) : c)); } };
    // ---- Daiden de Zōjō-ji: de lado el hastial dorado del techo irimoya; atrás, cerrada y sin escalera
    const daidenAtras = () => { const w = 460, h = 320, cx = 230; const KR = ramp('#2e2a34'); return mkSpr(w, h, (p) => { p.rr(24, h - 70, w - 48, 16, 0, STONE); piedra(p, 30, h - 54, w - 60, 40);
      p.rr(36, 130, w - 72, h - 200, 0, KR[1], { flat: 1 }); const bays = 7, bw = (w - 72) / bays;
      for (let i = 0; i < bays; i++) { const x0 = 36 + i * bw; for (let y = 140; y < h - 74; y++) for (let x = Math.floor(x0 + 6); x < x0 + bw - 6; x++) p.set(x, y, (x - x0) % 7 < 1 || (y - 140) % 7 < 1 ? GOLD[1] : mix(KR[2], GOLD[2], .2)); }
      for (let i = 0; i <= bays; i++) { const x = 36 + i * bw - 5; p.rr(x, 118, 10, h - 188, 1, KR); p.rr(x - 1, 118, 12, 3, 0, GOLD[3], { flat: 1 }); p.rr(x - 1, h - 80, 12, 4, 0, GOLD[3], { flat: 1 }); }
      p.rr(36, 110, w - 72, 10, 0, KR[2], { flat: 1 }); brackets(p, 32, w - 32, 102); bigRoof(p, cx, 12, w + 24, 92, TILE, { ridge: TILE[1], sori: 22, top: .22 });
      for (let x = 0; x < w; x++) { const yy = 12 + Math.round(Math.abs(x - cx) / (w / 2) * 70); if (hash(x >> 2, 4) > .15) for (let j = 0; j < 3 + (hash(x >> 3, 5) * 3 | 0); j++) p.set(x, yy + j - 2, SN[j ? 3 : 4]); }
      p.ell(cx, 60, 12, 12, GOLD); p.ell(cx, 60, 7, 7, KR[1], { flat: 1 }); }, { k: .6 }); };
    const daidenLado = () => { const w = 230, h = 320, gx = 120; const KR = ramp('#2e2a34'); return mkSpr(w, h, (p) => {
      for (let s2 = 0; s2 < 8; s2++) p.rr(2 + s2 * 4, h - 56 + s2 * 7, 30, 7, 0, STONE); p.rr(28, h - 70, w - 44, 16, 0, STONE); piedra(p, 32, h - 54, w - 52, 40);
      const X0 = 40, BW = 162, bays = 3, bw = BW / bays; p.rr(X0, 130, BW, h - 200, 0, KR[1], { flat: 1 });
      for (let i = 0; i < bays; i++) { const x0 = X0 + i * bw; for (let y = 140; y < h - 74; y++) for (let x = Math.floor(x0 + 6); x < x0 + bw - 6; x++) p.set(x, y, (x - x0) % 7 < 1 || (y - 140) % 7 < 1 ? GOLD[1] : mix(KR[2], GOLD[2], .22)); }
      for (let i = 0; i <= bays; i++) { const x = X0 + i * bw - 5; p.rr(x, 118, 10, h - 188, 1, KR); p.rr(x - 1, 118, 12, 3, 0, GOLD[3], { flat: 1 }); p.rr(x - 1, h - 80, 12, 4, 0, GOLD[3], { flat: 1 }); }
      for (let x = X0; x < X0 + BW; x++) { const y = 124 + Math.round(Math.sin((x - X0) / bw * Math.PI) * 6); for (let j = 0; j < 8; j++) p.set(x, y + j, j < 6 ? (Math.floor((x - X0) / 30) % 2 ? [120, 70, 160] : [100, 56, 140]) : [80, 40, 110]); }
      p.rr(X0, 110, BW, 10, 0, KR[2], { flat: 1 }); brackets(p, X0 - 6, X0 + BW + 6, 102);
      // techo de lado: faldón bajo y hastial (triángulo) con tabla dorada y emblema
      bigRoof(p, gx, 58, w - 4, 46, TILE, { sori: 16, top: .34 }); p.poly([[gx - 52, 62], [gx + 52, 62], [gx, 16]], KR); for (let y = 20; y < 62; y += 5) { const hw = (y - 16) / 46 * 52; p.line(gx - hw + 3, y, gx + hw - 3, y, KR[2]); }
      p.line(gx - 56, 64, gx, 12, GOLD[3], 2); p.line(gx + 56, 64, gx, 12, GOLD[3], 2); p.ell(gx, 42, 8, 8, GOLD); p.ell(gx, 42, 4, 4, KR[1], { flat: 1 }); for (let k = 0; k < 3; k++) p.ell(gx - 6 + k * 6, 55, 3, 2, GOLD, { b: .2 }); p.rr(gx - 7, 8, 14, 9, 2, TILE); p.ell(gx, 10, 6, 5, TILE, { b: .2 }); p.set(gx, 9, TILE[4]);
      for (let x = 2; x < w - 2; x++) { if (Math.abs(x - gx) > 56 && hash(x >> 2, 6) > .2) { let y = 50; while (y < 110 && !p.a(x, y)) y++; if (y < 110) for (let j = 0; j < 2 + (hash(x >> 3, 7) * 2 | 0); j++) p.set(x, y + j, SN[j ? 3 : 4]); } if (Math.abs(x - gx) < 55 && hash(x >> 2, 8) > .3) { const yy = 16 + Math.round(Math.abs(x - gx) / 52 * 46); for (let j = 0; j < 2; j++) p.set(x, yy - 3 + j, SN[j ? 3 : 4]); } } }, { k: .6 }); };
    wrap('daiden', (s) => put(s, { 1: daidenLado(), 2: daidenAtras(), 3: mir(daidenLado()) }, 230, 460));
    // ---- Sangedatsumon: de lado la puerta de dos pisos con balcón; atrás sin la placa
    const sanLado = (snow) => { const w = 104, h = 280, cx = 52; return mkSpr(w, h, (p) => { p.rr(cx - 34, h - 14, 68, 12, 0, STONE); [cx - 28, cx - 6, cx + 16].forEach(x => p.rr(x, 140, 12, h - 154, 1, RED)); p.rr(cx - 30, 200, 60, 6, 0, RED[2], { flat: 1 });
      p.rr(cx - 34, 130, 68, 12, 0, RED[2], { flat: 1 }); brackets(p, cx - 36, cx + 36, 122); bigRoof(p, cx, 86, 104, 40, TILE, { sori: 10, top: .3 }); if (snow) for (let x = 2; x < w - 2; x++) if (hash(x >> 2, 9) > .2) { let y = 86; while (y < 126 && !p.a(x, y)) y++; if (y < 126) { p.set(x, y, SN[4]); p.set(x, y + 1, SN[3]); } }
      p.rr(cx - 24, 46, 48, 42, 0, RED); for (let x = cx - 20; x < cx + 20; x += 10) p.rr(x, 50, 3, 36, 0, RED[2], { flat: 1 }); p.rr(cx - 34, 80, 68, 3, 0, RED[1], { flat: 1 }); for (let x = cx - 32; x < cx + 32; x += 6) p.line(x, 74, x, 80, RED[2]); p.rr(cx - 34, 72, 68, 2, 0, RED[3], { flat: 1 }); brackets(p, cx - 26, cx + 26, 38);
      bigRoof(p, cx, 10, 104, 30, TILE, { sori: 10, top: .34 }); p.poly([[cx - 20, 14], [cx + 20, 14], [cx, 0]], DK); p.line(cx - 22, 16, cx, 0, GOLD[2]); p.line(cx + 22, 16, cx, 0, GOLD[2]); p.ell(cx, 8, 3, 3, GOLD);
      if (snow) for (let x = 2; x < w - 2; x++) { if (Math.abs(x - cx) < 20) continue; let y = 2; while (y < 44 && !p.a(x, y)) y++; if (y < 44) for (let j = 0; j < 2 + (hash(x >> 3, 3) * 2 | 0); j++) p.set(x, y + j, SN[j ? 3 : 4]); } }, { k: .6 }); };
    const sanAtras = (snow) => { const w = 340, h = 280, cx = 170; return mkSpr(w, h, (p) => { p.rr(18, h - 14, w - 36, 12, 0, STONE); for (let i = 0; i < 4; i++) { const x = 34 + i * 86; p.rr(x, 140, 14, h - 154, 1, RED); } p.rr(48, 158, 72, h - 176, 0, DK[1], { flat: 1 }); p.rr(220, 158, 72, h - 176, 0, DK[1], { flat: 1 }); for (let y = 160; y < h - 18; y += 6) { p.line(50, y, 118, y, WOOD[2]); p.line(222, y, 290, y, WOOD[2]); }
      p.rr(18, 130, w - 36, 12, 0, RED[2], { flat: 1 }); brackets(p, 20, w - 20, 122); bigRoof(p, cx, 86, w - 6, 40, TILE, { sori: 10, top: .4 }); if (snow) for (let x = 30; x < w - 30; x++) if (hash(x >> 2, 9) > .2) p.set(x, 88 + (x % 3), SN[4]);
      p.rr(50, 46, w - 100, 42, 0, RED); for (let x = 58; x < w - 58; x += 14) p.rr(x, 50, 3, 36, 0, RED[2], { flat: 1 }); p.rr(64, 56, w - 128, 22, 0, mix(GOLD[3], WOOD[2], .5), { flat: 1 }); for (let x = 66; x < w - 66; x += 6) p.line(x, 57, x, 76, WOOD[2]); brackets(p, 50, w - 50, 38);
      bigRoof(p, cx, 0, w + 14, 40, TILE, { ridge: TILE[1], sori: 14, top: .3 }); if (snow) { for (let x = 10; x < w - 10; x++) { const t = hash(x >> 3, 3) * 3 | 0; for (let j = 0; j < 2 + t; j++) p.set(x, 4 + j + Math.round(Math.abs(x - cx) / w * 26), SN[j ? 3 : 4]); } } }, { k: .6 }); };
    wrap('sangedatsu', (s, snow = 1) => put(s, { 1: sanLado(snow), 2: sanAtras(snow), 3: mir(sanLado(snow)) }, 104));
    // ---- tengu: de lado la nariz larga apunta al camino; atrás la nuca roja, el tokin negro y la melena
    const tenguC = memo(() => { const R = ramp('#d8302e'), PO = ramp('#5a4232'), WH = ramp('#f6f2ea'), KR = ramp('#2a2230');
      const lado = mkSpr(110, 120, (p) => { const X = 62; p.rr(X - 9, 76, 18, 44, 1, PO); p.ell(X, 50, 26, 38, R); p.cap(X - 14, 50, X - 58, 56, 7, R, { r1: 4 }); p.ell(X - 12, 40, 4, 5, [255, 250, 240], { flat: 1 }); p.ell(X - 14, 40, 2, 3, [30, 20, 30], { flat: 1 }); p.poly([[X - 22, 32], [X - 2, 34], [X - 4, 28], [X - 20, 26]], WH); p.ell(X + 10, 46, 5, 9, R, { b: -.1 });
        for (let k = 0; k < 6; k++) p.cap(X - 8 + k * 6, 78, X - 10 + k * 6.5, 96 + (k % 2) * 4, 3, WH); p.rr(X - 12, 8, 24, 14, 3, KR); p.ell(X - 2, 8, 7, 6, KR); p.line(X + 12, 20, X + 18, 34, KR[2]); }, { k: .6 });
      const atras = mkSpr(110, 120, (p) => { p.rr(46, 76, 18, 44, 1, PO); p.cap(55, 52, 10, 58, 7, R, { r1: 4 }); p.ell(55, 50, 34, 38, R, { b: -.1 }); for (let k = 0; k < 6; k++) p.line(34 + k * 8, 20, 32 + k * 9, 80, R[1]); p.line(24, 46, 86, 46, KR[2], 2); p.rr(50, 44, 10, 6, 1, KR);
        for (let k = 0; k < 11; k++) p.cap(28 + k * 5.5, 72, 26 + k * 6, 98 + (k % 3) * 3, 3, WH); p.rr(38, 8, 34, 14, 3, KR); p.ell(55, 8, 8, 6, KR); }, { k: .6 });
      return { 1: lado, 2: atras, 3: mir(lado) }; });
    wrap('tengu', (s) => suelto(put(s, tenguC('t'), 20)));
    // ---- zorros de Inari: de lado miran al camino; atrás la cola alzada y el nudo del babero
    const zorroAtras = memo((item) => { const S2 = ramp('#b8b2a6'); return mkSpr(46, 74, (p) => { p.rr(4, 54, 38, 18, 2, STONE); p.rr(2, 50, 42, 6, 1, STONE); const X = 23; p.ell(X, 40, 11, 12, S2); p.cap(X + 4, 50, X + 10, 18, 6, S2, { r1: 3 }); p.ell(X + 11, 14, 4, 5, ramp('#f6f2ea'));
      p.ell(X, 22, 8, 7, S2); p.poly([[X - 7, 18], [X - 5, 4], [X - 1, 16]], S2); p.poly([[X + 1, 16], [X + 5, 4], [X + 7, 18]], S2); p.rr(X - 7, 28, 14, 3, 0, ramp('#d8302e')[3], { flat: 1 }); p.poly([[X - 3, 30], [X + 3, 30], [X, 36]], ramp('#d8302e'));
    }, { k: .6 }); });
    wrap('kitsune', (s, flip, item = 'llave') => { suelto(put(s, { 1: mir(s), 2: zorroAtras(item, item), 3: s }, 20)); });
    // ---- torii pequeños: de canto un solo pilar; atrás llevan escritos los nombres de quien los regaló
    const toriiC = memo((seed) => { const R = ramp('#e0482a'), KR = ramp('#2a2230'); const lado = mkSpr(26, 92, (p) => { p.rr(9, 18, 8, 72, 1, R); p.rr(8, 82, 10, 8, 1, KR); p.rr(4, 26, 18, 6, 1, R); p.rr(2, 10, 22, 8, 2, KR); p.rr(0, 8, 4, 4, 1, KR); p.rr(22, 8, 4, 4, 1, KR); p.rr(10, 18, 6, 3, 0, R[1], { flat: 1 }); }, { k: .55 });
      const atras = mkSpr(76, 92, (p) => { const h = 92; [10, 60].forEach(x => { p.rr(x, 18, 7, h - 20, 1, R); p.rr(x - 1, h - 10, 9, 8, 1, KR); }); p.rr(4, 26, 68, 6, 1, R); p.poly([[0, 10], [10, 14], [66, 14], [76, 10], [74, 18], [66, 20], [10, 20], [2, 18]], KR);
        [11, 61].forEach((x, i) => { for (let k = 0; k < 4 + ((seed + i) % 3); k++) { p.rr(x + 2, 36 + k * 8, 3, 2 + (hash(k, seed + i) > .5 ? 3 : 1), 0, [30, 20, 26], { flat: 1 }); if (hash(k + 9, seed) > .6) p.set(x + 1, 38 + k * 8, [30, 20, 26]); } }); }, { k: .55 });
      return { 1: lado, 2: atras, 3: lado }; });
    wrap('toriiS', (s, seed = 0) => suelto(put(s, toriiC(seed % 3, seed % 3), 8)));
    // ---- jizō: de lado con su naricita; atrás el nudo rojo del babero
    const jizoC = memo((tone, snow) => { const S2 = ramp(['#a8a498', '#9a968c', '#b4b0a4'][tone]), RD = ramp('#d8302e');
      const lado = mkSpr(26, 40, (p) => { p.rr(4, 32, 18, 7, 1, STONE); p.rr(7, 16, 13, 18, 6, S2); p.ell(13, 12, 6, 6.5, S2); p.set(7, 12, S2[1]); p.set(10, 12, [70, 64, 60]); p.poly([[8, 18], [18, 18], [10, 26]], RD); p.rr(7, 4, 13, 6, 3, RD); if (snow) { p.rr(7, 3, 13, 3, 1, ramp('#ffffff')); p.rr(4, 31, 18, 2, 0, [250, 252, 255], { flat: 1 }); } }, { k: .6 });
      const atras = mkSpr(26, 40, (p) => { p.rr(4, 32, 18, 7, 1, STONE); p.rr(6, 16, 14, 18, 6, S2); p.ell(13, 12, 6.5, 6.5, S2); p.rr(6, 17, 14, 3, 0, RD[3], { flat: 1 }); p.ell(13, 19, 2.5, 2, RD); p.line(12, 20, 10, 24, RD[2]); p.line(14, 20, 16, 24, RD[2]); p.rr(6, 4, 14, 6, 3, RD); p.line(9, 9, 17, 9, RD[1]); if (snow) { p.rr(6, 3, 14, 3, 1, ramp('#ffffff')); p.rr(4, 31, 18, 2, 0, [250, 252, 255], { flat: 1 }); } }, { k: .6 });
      return { 1: lado, 2: atras, 3: mir(lado) }; });
    wrap('jizo', (s, seed = 0, snow) => suelto(put(s, jizoC((seed % 3) + (snow ? 's' : ''), seed % 3, snow), 8)));
    // ---- barriles de sake: de lado la paja con cuerda; atrás el armazón de madera
    const sakeC = memo(() => { const PJ = ramp('#d8c8a0'), CU = ramp('#8a6a4a'); const barril = (p, x, y, w) => { p.rr(x, y, w, 30, 4, PJ); for (let k = 0; k < 4; k++) p.line(x + 3 + k * (w - 6) / 3, y + 2, x + 3 + k * (w - 6) / 3, y + 28, PJ[1]); p.rr(x, y + 4, w, 2, 0, CU[3], { flat: 1 }); p.rr(x, y + 24, w, 2, 0, CU[3], { flat: 1 }); p.rr(x, y + 14, w, 2, 0, CU[2], { flat: 1 }); };
      const lado = mkSpr(36, 70, (p) => { p.rr(2, 2, 4, 68, 1, WOOD); p.rr(30, 2, 4, 68, 1, WOOD); barril(p, 6, 6, 24); barril(p, 6, 38, 24); p.rr(2, 36, 32, 3, 0, WOOD[2], { flat: 1 }); }, { k: .6 });
      const atras = mkSpr(120, 70, (p) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) barril(p, 4 + i * 23, 6 + j * 32, 21); [2, 116].forEach(x => p.rr(x, 2, 4, 68, 1, WOOD)); p.rr(2, 36, 118, 3, 0, WOOD[2], { flat: 1 }); p.rr(2, 2, 118, 3, 0, WOOD[2], { flat: 1 }); }, { k: .6 });
      return { 1: lado, 2: atras, 3: mir(lado) }; });
    wrap('sakeWall', (s) => put(s, sakeC('s'), 36));
    return A; };
  M.kit2._carasT = 1;
})();

// ====================================================================== réplicas de las salas reales (pedido de Mario 2026-12-20)
// «Que los templos importantes por dentro sean réplicas muy cercanas a los originales»:
// Sensō-ji: el Gokūden dorado de Kannon, Fudō y Aizen a los lados, flores de loto doradas, el dragón (Kawabata Ryūshi)
//   y los ángeles (Dōmoto Inshō) del techo, y el gran farol rojo sobre la entrada.
// Zōjō-ji (Daiden): Amida dorado con halo en forma de barca llena de budas chiquitos, Hōnen y Zendō a los lados,
//   doseles y faroles dorados colgando y la cortina morada con el aoi de los Tokugawa.
// Kurama-dera: los tres Sonten (Senju Kannon, Bishamonten y Gohō Maōson) frente a sus relicarios abiertos.
// Fushimi Inari: faroles dorados colgantes, cascabel con cuerda, ofrendas en sanbō y paredes blancas y bermellón.
(function () {
  const K = window.K || (window.K = {}); const M = K.rpgMapa = K.rpgMapa || {};
  M.replicasIn = (E, KI, KT) => { const { mkSpr, ramp, H } = E; const { HX, mix, hash, sr } = H; const { GOLD, WOOD, DK, STONE, PAPER, BRZ, brackets } = KT;
    const mir = (s) => { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.translate(s.w, 0); g.scale(-1, 1); g.drawImage(s.cv, 0, 0); return { cv: c, w: s.w, h: s.h, ax: s.w - s.ax, ay: s.ay, cb: s.cb }; };
    const suelto = (s, c1, c2) => { s.suelto = 1; s.fd = 24; s.caras = { 1: c1 || s, 2: c2 || mir(s), 3: c1 ? mir(c1) : s }; return s; };
    const KR = ramp('#22181e'), RD = ramp('#c8302e'), GD = GOLD;
    // ---- figura sentada de frente (Amida, Hōnen…)
    const sentado = (p, cx, base, s, Bd, Rb, o = {}) => { p.ell(cx, base - 24 * s, 44 * s, 20 * s, Rb); p.rr(cx - 28 * s, base - 88 * s, 56 * s, 66 * s, 17 * s, Rb); p.cap(cx - 26 * s, base - 78 * s, cx - 36 * s, base - 40 * s, 9 * s, Rb); p.cap(cx + 26 * s, base - 78 * s, cx + 36 * s, base - 40 * s, 9 * s, Rb);
      p.ell(cx, base - 34 * s, 16 * s, 7 * s, Bd); for (let k = 0; k < 5; k++) p.line(cx - 20 * s + k * 9 * s, base - 80 * s, cx - 13 * s + k * 6.5 * s, base - 28 * s, Rb[1]);
      p.rr(cx - 8 * s, base - 100 * s, 16 * s, 14 * s, 4 * s, Bd); p.ell(cx, base - 115 * s, 17 * s, 19 * s, Bd);
      if (o.calvo) { p.ell(cx - 5 * s, base - 124 * s, 6 * s, 5 * s, Bd, { b: .3 }); } else { for (let i = 0; i < 26; i++) { const a = -Math.PI + (i % 9) / 8 * Math.PI, r2 = 14 * s - Math.floor(i / 9) * 3 * s; p.ell(cx + Math.cos(a) * r2, base - 119 * s + Math.sin(a) * r2 * .9, 2.4 * s, 2.4 * s, Bd, { b: .2 }); } p.ell(cx, base - 136 * s, 6 * s, 6 * s, Bd, { b: .3 }); p.ell(cx, base - 125 * s, 1.5 * s, 1.5 * s, Bd, { b: .6 }); }
      p.ell(cx - 17 * s, base - 111 * s, 3 * s, 9 * s, Bd); p.ell(cx + 17 * s, base - 111 * s, 3 * s, 9 * s, Bd); p.line(cx - 8 * s, base - 115 * s, cx - 3 * s, base - 114 * s, Bd[0]); p.line(cx + 3 * s, base - 114 * s, cx + 8 * s, base - 115 * s, Bd[0]); p.line(cx - 3 * s, base - 104 * s, cx + 3 * s, base - 104 * s, Bd[1]); };
    const lotoBase = (p, cx, y, w, R) => { for (let t = 0; t < 3; t++) { const ww = w * (1 - t * .12), yy = y + t * 9; for (let k = 0; k < 9 - t; k++) { const x = cx - ww / 2 + (k + .5) * ww / (9 - t); p.ell(x, yy, ww / (18 - t * 2), 7, R, { b: .15 }); p.set(x, yy - 5, R[4]); } } p.rr(cx - w * .35, y + 26, w * .7, 10, 3, R); for (let k = 0; k < 3; k++) p.rr(cx - w * .42 + k * 4, y + 36 + k * 6, w * .84 - k * 8, 6, 1, k % 2 ? KR : R); };

    // ================= Sensō-ji
    // Gokūden: palacio dorado en miniatura donde está guardada (escondida) la Kannon
    KI.gokuden = () => { const w = 200, h = 240, cx = 100; const pal = (back) => mkSpr(w, h, (p) => {
      for (let k = 0; k < 4; k++) p.rr(cx - 90 + k * 6, h - 14 - k * 10, 180 - k * 12, 10, 1, k % 2 ? GD : KR); for (let x = cx - 78; x < cx + 78; x += 10) p.set(x, h - 30, GD[4]);
      p.rr(cx - 70, 96, 140, 106, 1, KR); p.rr(cx - 66, 100, 132, 98, 0, mix(GD[2], KR[2], .15), { flat: 1 });
      if (!back) { for (let i = 0; i < 4; i++) { const x0 = cx - 62 + i * 31; p.rr(x0, 104, 27, 90, 0, GD[1], { flat: 1 }); for (let y = 106; y < 192; y += 4) for (let x = x0 + 2; x < x0 + 25; x += 4) { p.set(x + ((y >> 2) % 2) * 2, y, GD[4]); p.set(x + 1, y + 1, GD[3]); } p.rr(x0 + 10, 140, 7, 10, 2, GD); } // puertas de celosía dorada (cerradas: la Kannon no se muestra)
        p.rr(cx - 3, 104, 6, 90, 0, KR[1], { flat: 1 }); p.ell(cx - 6, 148, 2.5, 2.5, ramp('#e8402e')); p.ell(cx + 6, 148, 2.5, 2.5, ramp('#e8402e')); }
      else { for (let x = cx - 62; x < cx + 62; x += 10) p.line(x, 102, x, 196, KR[1]); p.rr(cx - 66, 146, 132, 3, 0, GD[2], { flat: 1 }); }
      [cx - 72, cx + 66].forEach(x => { p.rr(x, 92, 8, 112, 1, GD); p.rr(x - 1, 92, 10, 4, 0, GD[4], { flat: 1 }); }); brackets(p, cx - 74, cx + 74, 86);
      // techo de dos aguas con frontón curvo (karahafu) y fénix dorado arriba
      p.poly([[cx - 96, 88], [cx + 96, 88], [cx + 78, 62], [cx - 78, 62]], KR); for (let y = 66; y < 88; y += 4) p.line(cx - 78 - (y - 62) * .7, y, cx + 78 + (y - 62) * .7, y, KR[2]); p.line(cx - 98, 89, cx + 98, 89, GD[3]); p.line(cx - 98, 90, cx + 98, 90, GD[2]);
      p.poly([[cx - 76, 64], [cx + 76, 64], [cx + 44, 30], [cx - 44, 30]], KR); for (let y = 34; y < 64; y += 4) p.line(cx - 44 - (y - 30) * .9, y, cx + 44 + (y - 30) * .9, y, KR[2]); p.line(cx - 78, 64, cx + 78, 64, GD[3]);
      if (!back) { for (let a = 0; a <= 1; a += .005) { const x = cx - 40 + a * 80, y = 62 - Math.sin(a * Math.PI) * 22 + (a < .1 || a > .9 ? 4 : 0); p.set(x, y, GD[4]); p.set(x, y + 1, GD[3]); p.set(x, y + 2, GD[2]); } p.ell(cx, 52, 8, 7, GD); p.ell(cx, 52, 4, 4, ramp('#e8402e')); }
      p.rr(cx - 46, 24, 92, 7, 2, GD); p.ell(cx - 46, 24, 5, 6, GD); p.ell(cx + 46, 24, 5, 6, GD);
      p.ell(cx, 14, 7, 6, GD); p.poly([[cx - 4, 12], [cx - 22, 2], [cx - 10, 14]], GD); p.poly([[cx + 4, 12], [cx + 22, 2], [cx + 10, 14]], GD); p.poly([[cx - 2, 8], [cx + 4, 0], [cx + 2, 10]], GD); // fénix
      for (let x = cx - 92; x < cx + 92; x += 8) { for (let k = 0; k < 4; k++) p.set(x, 92 + k * 3, GD[k % 2 ? 2 : 4]); p.ell(x, 106, 1.6, 2, GD); } // flecos (yōraku) del alero
      for (let x = cx - 84; x < cx + 84; x += 28) { p.cap(x, 202, x, 216, 1, GD); p.ell(x, 214, 3, 3, GD); } }, { k: .55 });
      const lado = mkSpr(110, h, (p) => { const c = 55; for (let k = 0; k < 4; k++) p.rr(c - 50 + k * 6, h - 14 - k * 10, 100 - k * 12, 10, 1, k % 2 ? GD : KR); p.rr(c - 38, 96, 76, 106, 1, KR); for (let x = c - 34; x < c + 34; x += 9) p.line(x, 100, x, 198, KR[1]); [c - 40, c + 34].forEach(x => p.rr(x, 92, 7, 112, 1, GD)); p.rr(c - 34, 146, 68, 3, 0, GD[2], { flat: 1 }); brackets(p, c - 42, c + 42, 86);
        p.poly([[c - 54, 88], [c + 54, 88], [c + 40, 62], [c - 40, 62]], KR); p.line(c - 56, 89, c + 56, 89, GD[3]); p.poly([[c - 40, 64], [c + 40, 64], [c, 22]], KR); p.line(c - 42, 65, c, 22, GD[3]); p.line(c + 42, 65, c, 22, GD[3]); p.ell(c, 44, 6, 6, GD); p.ell(c, 14, 6, 6, GD); p.poly([[c - 4, 12], [c - 16, 4], [c - 8, 14]], GD);
        for (let x = c - 52; x < c + 52; x += 8) { for (let k = 0; k < 4; k++) p.set(x, 92 + k * 3, GD[k % 2 ? 2 : 4]); p.ell(x, 106, 1.6, 2, GD); } }, { k: .55 });
      const s = pal(0); s.suelto = 1; s.fd = 40; s.caras = { 1: lado, 2: pal(1), 3: mir(lado) }; return s; };
    // Fudō Myōō: azul, espada y cuerda, sobre roca, con halo de llamas; Aizen Myōō: rojo, seis brazos, corona de león
    const llamaHalo = (p, cx, cy, r, R) => { for (let k = 0; k < 26; k++) { const a = -Math.PI * 1.15 + k / 25 * Math.PI * 1.3; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.1; const L = 10 + (k % 3) * 5; p.poly([[x - 5, y + 3], [x + 5, y + 3], [x + Math.cos(a) * L + Math.sin(k * 1.7) * 3, y + Math.sin(a) * L - 4]], R); } p.ell(cx, cy, r * .8, r * .88, mix(R[1], [60, 10, 10], .4), { flat: 1 }); };
    KI.fudo = () => { const w = 70, h = 120, cx = 35; const SK = ramp('#3a5a9a'), RB = ramp('#c83a2e'), FL = ramp('#f0602a'); const fr = (back) => mkSpr(w, h, (p) => { llamaHalo(p, cx, 46, 26, FL); if (back) { p.ell(cx, 46, 22, 24, ramp('#7a2a1e')); }
      p.rr(cx - 26, h - 22, 52, 20, 6, ramp('#6a6260')); p.rr(cx - 20, h - 30, 40, 10, 4, ramp('#7a7270')); p.rr(cx - 11, 60, 22, 32, 6, SK); p.rr(cx - 14, 76, 28, 26, 4, RB); p.cap(cx - 6, 100, cx - 8, h - 30, 4, SK); p.cap(cx + 6, 100, cx + 8, h - 30, 4, SK);
      if (!back) { p.cap(cx + 10, 66, cx + 20, 80, 3.5, SK); p.line(cx + 20, 80, cx + 20, 30, ramp('#d8dce8')[3], 2); p.rr(cx + 16, 78, 8, 3, 0, GD[3], { flat: 1 }); p.cap(cx - 10, 66, cx - 18, 82, 3.5, SK); for (let k = 0; k < 6; k++) p.set(cx - 18 + Math.sin(k) * 2, 82 + k * 2, ramp('#e8e0c0')[3]); }
      p.ell(cx, 46, 10, 11, SK); if (!back) { p.ell(cx - 4, 44, 2.5, 2, [255, 250, 240], { flat: 1 }); p.ell(cx + 4, 44, 2.5, 2, [255, 250, 240], { flat: 1 }); p.set(cx - 4, 44, [20, 10, 10]); p.set(cx + 4, 44, [20, 10, 10]); p.line(cx - 7, 40, cx - 2, 42, [20, 20, 40]); p.line(cx + 2, 42, cx + 7, 40, [20, 20, 40]); p.set(cx - 3, 51, [250, 250, 240]); p.set(cx + 3, 51, [250, 250, 240]); }
      p.cap(cx + (back ? -9 : 9), 40, cx + (back ? -12 : 12), 62, 2, ramp('#2a2a3a')); }, { k: .55 }); const s = fr(0); return suelto(s, null, fr(1)); };
    KI.aizen = () => { const w = 76, h = 120, cx = 38; const SK = ramp('#d8402e'), RB = ramp('#e0a040'), FL = ramp('#e83a2a'); const fr = (back) => mkSpr(w, h, (p) => { for (let a = 0; a < 6.283; a += .01) for (let d = 26; d < 30; d += .7) p.set(cx + Math.cos(a) * d, 52 + Math.sin(a) * d, d > 28.5 ? GD[4] : FL[2]); p.ell(cx, 52, 25, 25, mix(FL[1], [60, 10, 10], .5), { flat: 1 }); if (back) p.ell(cx, 52, 22, 22, ramp('#7a2a1e'));
      lotoBase(p, cx, h - 40, 66, ramp('#e8b84a')); p.ell(cx, h - 46, 24, 10, RB); p.rr(cx - 14, 56, 28, 34, 8, SK); p.rr(cx - 15, 72, 30, 16, 4, RB);
      [[-1, 60, -24, 48], [1, 60, 24, 48], [-1, 66, -26, 70], [1, 66, 26, 70], [-1, 74, -18, 84], [1, 74, 18, 84]].forEach(([sg, y0, dx, y1]) => { p.cap(cx + sg * 12, y0, cx + dx, y1, 3, SK); p.ell(cx + dx, y1, 2.5, 2.5, SK); }); if (!back) { p.line(cx - 24, 48, cx - 24, 36, GD[3]); p.ell(cx + 24, 45, 3, 3, GD); p.line(cx + 26, 70, cx + 34, 60, ramp('#8a5a3a')[2], 2); }
      p.ell(cx, 44, 10, 11, SK); p.rr(cx - 11, 28, 22, 8, 2, GD); p.ell(cx, 24, 7, 6, ramp('#e8a040')); p.set(cx - 2, 22, [20, 10, 10]); p.set(cx + 2, 22, [20, 10, 10]); // corona con cabeza de león
      if (!back) { p.ell(cx - 4, 44, 2.5, 2, [255, 250, 240], { flat: 1 }); p.ell(cx + 4, 44, 2.5, 2, [255, 250, 240], { flat: 1 }); p.set(cx - 4, 44, [20, 10, 10]); p.set(cx + 4, 44, [20, 10, 10]); p.ell(cx, 39, 1.2, 1.5, [250, 230, 120], { flat: 1 }); } }, { k: .55 }); return suelto(fr(0), null, fr(1)); };
    // flor de loto dorada en florero (jōka)
    KI.joka = () => suelto(mkSpr(36, 120, (p) => { p.rr(10, 96, 16, 22, 3, GD); p.ell(18, 96, 10, 4, GD); p.rr(6, 114, 24, 5, 1, KR); for (let k = 0; k < 3; k++) { const x = 8 + k * 10, top = 14 + (k === 1 ? 0 : 18); p.line(18, 94, x, top + 14, GD[2]); }
      [[18, 14], [8, 32], [28, 32]].forEach(([x, y], i) => { if (i) { p.ell(x, y, 7, 3, GD, { b: .1 }); p.line(x - 6, y, x + 6, y, GD[1]); return; } for (let k = 0; k < 5; k++) p.ell(x + (k - 2) * 3, y + Math.abs(k - 2) * 2, 3, 7, GD, { b: .2 }); p.ell(x, y - 6, 2, 3, GD, { b: .5 }); }); p.ell(10, 58, 9, 4, GD); p.ell(27, 70, 9, 4, GD); }, { k: .5 }));
    // colgantes dorados (keman/yōraku) del techo
    KI.yoraku = () => suelto(mkSpr(46, 70, (p) => { p.rr(4, 0, 38, 6, 2, GD); for (let k = 0; k < 7; k++) { const x = 6 + k * 5.6, L = 30 + (k % 2) * 10 + Math.abs(k - 3) * -3; for (let y = 6; y < 6 + L; y += 3) p.ell(x, y, 1.3, 1.3, k % 3 === 1 && y % 9 === 0 ? ramp('#3aa8a0') : GD, { b: .3 }); p.poly([[x - 3, 6 + L], [x + 3, 6 + L], [x, 12 + L]], GD); } p.ell(23, 14, 8, 6, GD); p.ell(23, 14, 4, 3, ramp('#e8402e')); }, { k: .5 }));
    // gran farol rojo de la entrada (se pinta sobre la pared del sur, mirando hacia la puerta)
    // ================= Zōjō-ji
    KI.amida = () => { const w = 220, h = 260, cx = 110; const Bd = ramp('#e2b44a'), Rb = ramp('#cf9e3c'); const fr = (back) => mkSpr(w, h, (p) => { const HL = ramp('#e8c060');
      // halo en forma de barca (funagata kōhai) con budas chiquitos (kebutsu) y nubes
      const hp = []; for (let a = 0; a <= 1; a += .02) { const yy = 10 + a * 186, ww = Math.sin(Math.min(1, a * 1.6) * Math.PI * .5) * 92 * (1 - Math.max(0, a - .8) * 1.2); hp.push([cx + ww, yy]); } const halo = hp.concat(hp.slice().reverse().map(([x, y]) => [2 * cx - x, y])); p.poly(halo, back ? ramp('#4a3424') : HL, back ? {} : { b: -.15 });
      if (!back) { const r = sr(11); for (let k = 0; k < 22; k++) { const t = .12 + (k % 11) / 11 * .7, side = k < 11 ? -1 : 1; const yy = 10 + t * 186, ww = Math.sin(Math.min(1, t * 1.6) * Math.PI * .5) * 92 * .82; const x = cx + side * ww, y = yy; p.ell(x, y + 3, 5, 4, ramp('#f0d070')); p.ell(x, y - 3, 3, 3, ramp('#f0d070')); for (let a = 0; a < 6.28; a += .3) p.set(x + Math.cos(a) * 7, y + Math.sin(a) * 7, GD[4]); }
        for (let k = 0; k < 30; k++) { const t = r(), side = r() < .5 ? -1 : 1; const yy = 20 + t * 160, ww = Math.sin(Math.min(1, t * 1.6) * Math.PI * .5) * 92 * (.35 + r() * .3); for (let j = 0; j < 8; j++) p.set(cx + side * ww + Math.cos(j) * 4, yy + Math.sin(j * 1.3) * 2, HL[1]); }
        for (let a = 0; a < 6.283; a += .006) { p.set(cx + Math.cos(a) * 34, 74 + Math.sin(a) * 36, GD[4]); p.set(cx + Math.cos(a) * 62, 124 + Math.sin(a) * 64, GD[3]); } }
      else { for (let k = 0; k < 7; k++) p.line(cx, 120, cx + Math.cos(-Math.PI / 2 + (k - 3) * .4) * 90, 120 + Math.sin(-Math.PI / 2 + (k - 3) * .4) * 100, WOOD[1], 2); p.rr(cx - 5, 120, 10, 90, 1, ramp('#3a2a22')); }
      for (let i = 0; i < halo.length; i += 2) p.set(halo[i][0], halo[i][1], GD[4]);
      lotoBase(p, cx, h - 58, 170, ramp('#e8b84a'));
      if (!back) sentado(p, cx, h - 50, 1.15, Bd, Rb); else { p.ell(cx, h - 78, 48, 20, Rb); p.rr(cx - 32, h - 152, 64, 76, 18, Rb); p.ell(cx, h - 168, 18, 20, Bd); for (let i = 0; i < 30; i++) { const a = -Math.PI + (i % 10) / 9 * Math.PI; const rr2 = 17 - Math.floor(i / 10) * 4; p.ell(cx + Math.cos(a) * rr2, h - 176 + Math.sin(a) * rr2 * .8, 2.6, 2.6, Bd, { b: .2 }); } }
      p.rr(cx - 96, h - 10, 192, 8, 2, KR); }, { k: .55 });
      const lado = mkSpr(120, h, (p) => { const c = 60; p.rr(c + 34, 10, 9, 190, 3, ramp('#e8c060')); for (let y = 14; y < 196; y += 9) p.set(c + 38, y, GD[4]); lotoBase(p, c, h - 58, 100, ramp('#e8b84a')); p.ell(c - 6, h - 76, 40, 18, Rb); p.ell(c - 26, h - 82, 15, 13, Rb); p.rr(c - 18, h - 152, 36, 76, 14, Rb); p.cap(c - 8, h - 140, c - 24, h - 100, 9, Rb); p.ell(c - 26, h - 94, 9, 6, Bd);
        p.ell(c, h - 166, 18, 21, Bd); for (let i = 0; i < 22; i++) { const a = -Math.PI * .1 - (i % 11) / 10 * Math.PI * .95, rr2 = 16 - Math.floor(i / 11) * 3; p.ell(c + 2 + Math.cos(a) * rr2, h - 170 + Math.sin(a) * rr2 * .9, 2.6, 2.6, Bd, { b: .2 }); } p.poly([[c - 18, h - 170], [c - 23, h - 162], [c - 18, h - 160]], Bd); p.ell(c + 7, h - 160, 3, 10, Bd); p.rr(c - 50, h - 10, 100, 8, 2, KR); }, { k: .55 });
      const s = fr(0); s.suelto = 1; s.fd = 40; s.caras = { 1: lado, 2: fr(1), 3: mir(lado) }; return s; };
    // relicario abierto con un maestro sentado (Hōnen a la izquierda, Zendō a la derecha)
    KI.maestro = (quien) => { const w = 84, h = 140, cx = 42; const RB = ramp(quien === 'zendo' ? '#6a4a8a' : '#2a2a34'), SK = ramp('#d8b890'), KS2 = ramp(quien === 'zendo' ? '#c8a050' : '#9a7a50');
      const fr = (back) => mkSpr(w, h, (p) => { p.rr(cx - 34, 30, 68, 98, 2, KR); if (!back) { p.rr(cx - 28, 38, 56, 86, 0, mix(GD[1], KR[1], .3), { flat: 1 }); p.rr(cx - 40, 36, 8, 90, 1, GD); p.rr(cx + 32, 36, 8, 90, 1, GD); for (let y = 42; y < 122; y += 12) { p.set(cx - 36, y, GD[4]); p.set(cx + 36, y, GD[4]); }
          p.ell(cx, 116, 22, 8, RB); p.rr(cx - 14, 74, 28, 40, 9, RB); p.poly([[cx - 16, 78], [cx + 4, 112], [cx - 14, 112]], KS2); p.ell(cx, 102, 8, 4, SK); p.ell(cx, 64, 9, 10, SK, { b: .1 }); p.line(cx - 5, 63, cx - 2, 63, [60, 40, 30]); p.line(cx + 2, 63, cx + 5, 63, [60, 40, 30]); p.line(cx - 2, 69, cx + 2, 69, [140, 90, 70]); }
        else for (let x = cx - 30; x < cx + 30; x += 8) p.line(x, 34, x, 124, KR[1]);
        p.poly([[cx - 44, 32], [cx + 44, 32], [cx + 30, 12], [cx - 30, 12]], KR); p.line(cx - 44, 32, cx + 44, 32, GD[3]); p.ell(cx, 10, 5, 5, GD); p.rr(cx - 38, 126, 76, 12, 2, GD); p.rr(cx - 40, 132, 80, 6, 1, KR); }, { k: .55 });
      const s = fr(0); s.suelto = 1; s.fd = 30; s.caras = { 1: mkSpr(46, h, (p) => { p.rr(6, 30, 34, 98, 2, KR); for (let y = 36; y < 124; y += 10) p.set(23, y, GD[3]); p.poly([[0, 32], [46, 32], [36, 12], [10, 12]], KR); p.line(0, 32, 46, 32, GD[3]); p.rr(4, 126, 38, 12, 2, GD); }, { k: .55 }), 2: fr(1) }; s.caras[3] = s.caras[1]; return s; };
    // farol dorado colgante (Zōjō-ji, Inari)
    KI.kintoro = (zodiaco) => suelto(mkSpr(30, 70, (p) => { p.line(15, 0, 15, 12, GD[1]); p.poly([[2, 22], [28, 22], [21, 12], [9, 12]], GD); p.ell(15, 10, 3, 3, GD); p.rr(5, 22, 20, 28, 1, GD); for (let y = 24; y < 48; y += 3) for (let x = 7; x < 23; x += 3) p.set(x + ((y / 3 | 0) % 2), y, mix(GD[1], [255, 220, 140], .4)); p.rr(9, 30, 12, 12, 0, HX('#ffe2a0'), { flat: 1 }); if (zodiaco) p.ell(15, 36, 3, 3, ramp('#c8281e'));
      p.rr(3, 50, 24, 5, 1, GD); for (let k = 0; k < 5; k++) { p.line(5 + k * 5, 55, 5 + k * 5, 62, GD[2]); p.ell(5 + k * 5, 63, 1.5, 1.5, GD); } }, { k: .5 }));
    // cortina morada (maku) con el aoi de los Tokugawa
    const aoi = (p, cx, cy, r) => { p.ell(cx, cy, r, r, ramp('#f6f2ea'), { flat: 1 }); p.ell(cx, cy, r - 1.5, r - 1.5, ramp('#5a2e8a')[2], { flat: 1 }); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2.094; p.ell(cx + Math.cos(a) * r * .42, cy + Math.sin(a) * r * .42, r * .34, r * .34, ramp('#f6f2ea'), { flat: 1 }); } p.set(cx, cy, [246, 242, 234]); };
    const maku = (p, w, y0) => { const PU = ramp('#5a2e8a'); for (let x = 0; x < w; x++) { const sw = Math.round(Math.sin(x / (w / 6) * Math.PI) * 4); for (let y = y0; y < y0 + 18 + Math.abs(sw); y++) p.set(x, y, (x % 40) < 2 ? PU[1] : y > y0 + 15 + Math.abs(sw) ? PU[1] : PU[2]); } for (let x = 40; x < w; x += 80) aoi(p, x, y0 + 9, 6); for (let x = 0; x < w; x += 3) p.set(x, y0, GD[3]); };
    // ================= Kurama-dera
    KI.senju = () => { const w = 130, h = 250, cx = 65; const Bd = ramp('#e2b44a'), Rb = ramp('#d0a040'); const fr = (back) => mkSpr(w, h, (p) => { // abanico de muchos brazos
      for (let k = 0; k < 34; k++) { const a = -Math.PI * 1.05 + k / 33 * Math.PI * 1.1; const L = 46 + (k % 3) * 4; p.line(cx, 104, cx + Math.cos(a) * L, 104 + Math.sin(a) * L * 1.1, Bd[back ? 1 : 2], 2); if (!back) { p.ell(cx + Math.cos(a) * L, 104 + Math.sin(a) * L * 1.1, 2, 2, Bd); if (k % 5 === 0) p.ell(cx + Math.cos(a) * (L + 4), 104 + Math.sin(a) * (L + 4) * 1.1, 2.5, 2.5, ramp(['#e8402e', '#3aa8a0', '#f6f2ea'][k % 3])); } }
      for (let a = 0; a < 6.283; a += .01) p.set(cx + Math.cos(a) * 20, 56 + Math.sin(a) * 22, GD[4]);
      lotoBase(p, cx, h - 44, 90, ramp('#e8b84a')); p.poly([[cx - 15, 86], [cx + 15, 86], [cx + 24, h - 46], [cx - 24, h - 46]], Rb); p.rr(cx - 16, 84, 32, 30, 10, Rb); for (let k = 0; k < 6; k++) p.line(cx - 10 + k * 4, 116, cx - 20 + k * 8, h - 48, Rb[1]); p.cap(cx - 15, 96, cx - 26, 150, 3, Rb, { r1: 2 }); p.cap(cx + 15, 96, cx + 26, 150, 3, Rb, { r1: 2 }); p.rr(cx - 18, 118, 36, 4, 0, GD[3], { flat: 1 });
      if (!back) { p.cap(cx - 14, 94, cx - 4, 112, 4, Bd); p.cap(cx + 14, 94, cx + 4, 112, 4, Bd); p.ell(cx, 112, 4, 5, Bd); }
      p.ell(cx, 60, 11, 13, Bd); p.rr(cx - 8, 38, 16, 12, 3, Bd); for (let k = 0; k < 5; k++) p.ell(cx - 10 + k * 5, 38, 3, 3, Bd, { b: .3 }); if (!back) { p.line(cx - 6, 60, cx - 2, 60, Bd[0]); p.line(cx + 2, 60, cx + 6, 60, Bd[0]); p.set(cx, 52, Bd[4]); } p.rr(cx - 46, h - 10, 92, 8, 2, KR); }, { k: .55 });
      const lado = mkSpr(70, h, (p) => { const c = 35; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * .2; p.line(c, 104, c + Math.cos(a) * 46 * (k % 2 ? 1 : .9), 104 + Math.sin(a) * 50, Bd[2], 2); } lotoBase(p, c, h - 44, 60, ramp('#e8b84a')); p.rr(c - 11, 86, 22, 120, 9, Rb); p.cap(c - 2, 94, c - 14, 110, 4, Bd); p.ell(c, 60, 10, 13, Bd); p.poly([[c - 10, 58], [c - 14, 64], [c - 9, 66]], Bd); p.rr(c - 6, 38, 14, 12, 3, Bd); p.rr(c - 30, h - 10, 60, 8, 2, KR); }, { k: .55 });
      const s = fr(0); s.suelto = 1; s.fd = 30; s.caras = { 1: lado, 2: fr(1), 3: mir(lado) }; return s; };
    KI.maoson = () => { const w = 170, h = 240, cx = 85; const SK = ramp('#e8d8c8'), HR = ramp('#f6f6f2'), RB = ramp('#8a3a2e'), WG = ramp('#4a4a5a'), FT = ramp('#3a3a48');
      // ala de plumas en capas (cobertoras arriba, remeras largas abajo)
      const ala = (p, x0, y0, sg, k) => { const tip = [x0 + sg * 62 * k, y0 - 58]; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const t = i / 8; const bx = x0 + sg * (6 + t * 54 * k), by = y0 - 50 * Math.sin(t * Math.PI * .5) + 6 + r * 12 + t * 8; const L = (18 + r * 10) * (1 - t * .3); p.cap(bx, by, bx + sg * 4 * k, by + L, 4.2 - r * .6, r === 2 ? ramp('#3a3a48') : r ? WG : ramp('#5a5a6a')); p.line(bx, by + 2, bx + sg * 3 * k, by + L - 2, WG[r ? 1 : 3]); } p.cap(x0, y0 - 2, tip[0], tip[1], 4, ramp('#5a5a6a'), { r1: 2 }); }; const fr = (back) => mkSpr(w, h, (p) => {
      for (const sg of [-1, 1]) ala(p, cx + sg * 12, 96, sg, 1); // alas
      p.rr(cx - 30, h - 24, 60, 16, 4, ramp('#5a5a6a')); p.rr(cx - 22, 96, 44, 120, 10, RB); p.poly([[cx - 26, 110], [cx + 26, 110], [cx + 30, 214], [cx - 30, 214]], FT); for (let y = 116; y < 210; y += 8) p.line(cx - 26, y, cx + 26, y, FT[1]); // capa de plumas
      p.ell(cx, 66, 14, 16, SK); for (let k = 0; k < 9; k++) p.cap(cx - 16 + k * 4, 54, cx - 20 + k * 5, 96, 2.5, HR); // melena blanca larga
      if (!back) { p.ell(cx, 66, 12, 13, SK); p.line(cx - 7, 62, cx - 2, 63, [60, 40, 40]); p.line(cx + 2, 63, cx + 7, 62, [60, 40, 40]); p.cap(cx, 66, cx, 72, 2.5, SK); for (let k = 0; k < 7; k++) p.cap(cx - 9 + k * 3, 76, cx - 10 + k * 3.3, 106 + (k % 2) * 4, 1.6, HR); // barba blanca
        p.cap(cx + 20, 110, cx + 34, 128, 4, RB); for (let k = 0; k < 7; k++) p.cap(cx + 34, 128, cx + 26 + k * 4, 104, 2, ramp('#f6f2ea')); p.ell(cx + 34, 130, 3, 3, SK); } // abanico de plumas
      p.rr(cx - 14, 40, 28, 10, 3, ramp('#2a2a34')); p.ell(cx, 40, 6, 5, ramp('#2a2a34')); p.rr(cx - 38, h - 10, 76, 8, 2, KR); }, { k: .55 });
      const lado = mkSpr(90, h, (p) => { const c = 45; ala(p, c + 8, 96, 1, .62); p.rr(c - 22, h - 24, 44, 16, 4, ramp('#5a5a6a')); p.rr(c - 14, 96, 30, 120, 10, RB); p.poly([[c - 6, 110], [c + 20, 110], [c + 22, 214], [c - 2, 214]], FT); p.ell(c, 66, 12, 15, SK); p.poly([[c - 11, 64], [c - 17, 70], [c - 10, 72]], SK); for (let k = 0; k < 5; k++) p.cap(c - 2 + k * 3, 54, c + 2 + k * 4, 98, 2.5, HR); for (let k = 0; k < 4; k++) p.cap(c - 9, 76 + k, c - 12 - k, 104, 1.6, HR); p.rr(c - 10, 40, 22, 10, 3, ramp('#2a2a34')); p.rr(c - 30, h - 10, 60, 8, 2, KR); }, { k: .55 });
      const s = fr(0); s.suelto = 1; s.fd = 30; s.caras = { 1: lado, 2: fr(1), 3: mir(lado) }; return s; };
    // relicario negro abierto detrás de cada Sonten (las puertas doradas abiertas a los lados)
    KI.zushiAbierto = (w = 150, h = 250) => { const s = mkSpr(w, h, (p) => { const cx = w / 2; p.rr(cx - w / 2 + 14, 30, w - 28, h - 44, 2, KR); p.rr(cx - w / 2 + 20, 38, w - 40, h - 58, 0, mix(KR[1], GD[1], .18), { flat: 1 }); [cx - w / 2 + 2, cx + w / 2 - 16].forEach(x => { p.rr(x, 36, 14, h - 56, 1, GD); for (let y = 44; y < h - 26; y += 14) p.rr(x + 3, y, 8, 8, 1, GD[2], { flat: 1 }); });
      p.poly([[cx - w / 2, 34], [cx + w / 2, 34], [cx + w / 2 - 16, 8], [cx - w / 2 + 16, 8]], KR); p.line(cx - w / 2, 34, cx + w / 2, 34, GD[3]); p.ell(cx, 22, 6, 6, GD); p.rr(cx - w / 2 + 8, h - 16, w - 16, 14, 2, KR); for (let x = cx - w / 2 + 12; x < cx + w / 2 - 12; x += 6) p.set(x, h - 14, GD[3]); }, { k: .55 });
      return suelto(s, mkSpr(40, h, (p) => { p.rr(4, 30, 32, h - 44, 2, KR); p.poly([[0, 34], [40, 34], [30, 8], [10, 8]], KR); p.line(0, 34, 40, 34, GD[3]); p.rr(2, h - 16, 36, 14, 2, KR); }, { k: .55 })); };
    // ================= Fushimi Inari
    KI.suzu = () => suelto(mkSpr(36, 190, (p) => { for (let y = 0; y < 14; y++) p.line(4, y, 32, y, y < 3 ? GD[3] : WOOD[2]); p.ell(18, 26, 12, 11, GD); p.line(8, 26, 28, 26, GD[1]); p.ell(18, 32, 3, 2, ramp('#2a2228')); for (let y = 38; y < 186; y++) { const tw = Math.sin(y * .5) * 2; for (let x = -3; x <= 3; x++) p.set(18 + x + tw * .3, y, ((y + x * 2) >> 2) % 2 ? [236, 230, 220] : [200, 40, 40]); } for (let k = 0; k < 5; k++) p.line(14 + k * 2, 180, 12 + k * 3, 189, [200, 40, 40]); }, { k: .5 }));
    KI.sanbo = (que) => suelto(mkSpr(36, 40, (p) => { const W2 = ramp('#e8d8b0'); p.rr(6, 22, 24, 16, 1, W2); p.ell(18, 30, 4, 4, W2[1], { flat: 1 }); p.rr(2, 18, 32, 5, 1, W2); if (que === 'sake') { [10, 26].forEach(x => { p.rr(x - 4, 0, 8, 18, 3, ramp('#f2ece0')); p.rr(x - 2, 0, 4, 3, 1, ramp('#2e6a3a')); }); } else if (que === 'arroz') { p.ell(18, 12, 12, 7, ramp('#f6f2ea')); p.ell(18, 8, 8, 5, ramp('#ffffff')); } else { p.ell(18, 12, 10, 6, ramp('#f6f2ea')); p.ell(18, 6, 7, 4, ramp('#f6f2ea')); p.ell(18, 2, 4, 2, ramp('#f6a03a')); } }, { k: .55 }));
  };
  // capas extra en las paredes según la sala: techo pintado (Sensō-ji), cortina con el aoi (Zōjō-ji), farol rojo sobre la puerta
  M.replicaWall = (E, s, o, donde) => { const { mkSpr, ramp, H } = E; const { mix, hash, sr } = H; const KT = M.kit(E); const { GOLD } = KT; const g = s.cv.getContext('2d'); const lay = (w, h, fn, x = 0, y = 0) => { const L = mkSpr(w, h, fn, { k: .5 }); g.drawImage(L.cv, x, y); };
    if (o.techo === 'ryu' && donde === 'fondo') lay(s.w, 46, (p) => { const w = s.w; // casetones con el dragón al centro y ángeles a los lados
      for (let y = 0; y < 46; y++) for (let x = 0; x < w; x++) p.set(x, y, x % 22 < 2 || y % 15 < 2 ? [30, 20, 26] : mix([36, 52, 82], [60, 80, 110], hash(x / 22 | 0, y / 15 | 0) * .4));
      const D0 = Math.round(w * .3), D1 = Math.round(w * .7); p.rr(D0, 2, D1 - D0, 42, 0, GOLD[2], { flat: 1 }); for (let y = 5; y < 41; y++) for (let x = D0 + 3; x < D1 - 3; x++) p.set(x, y, mix([24, 30, 40], [70, 76, 84], (hash(x >> 3, y >> 2) * .5 + Math.sin(x * .05 + y * .2) * .2 + .2)));
      const L = D1 - D0 - 20, G2 = ramp('#3a8a5a'); for (let i = 0; i < 70; i++) { const t = i / 69, x = D0 + 10 + t * L, y = 23 + Math.sin(t * Math.PI * 3) * 10; const r = 4.5 - t * 2.5; p.ell(x, y, r + .5, r, G2, { b: .1 }); if (i % 3 === 0) p.set(x, y - r, GOLD[4]); }
      const hx = D0 + 10, hy = 23; p.ell(hx, hy, 6, 5, G2); p.poly([[hx - 2, hy - 4], [hx - 8, hy - 11], [hx + 1, hy - 5]], ramp('#e8d8b0')); p.poly([[hx + 2, hy - 4], [hx + 4, hy - 12], [hx + 4, hy - 4]], ramp('#e8d8b0')); p.set(hx - 2, hy - 1, [255, 220, 60]); p.line(hx - 6, hy + 2, hx - 14, hy + 8, ramp('#e8d8b0')[3]); p.line(hx - 6, hy + 3, hx - 13, hy - 2, ramp('#e8d8b0')[3]);
      p.ell(hx - 12, hy - 8, 3, 3, ramp('#f6f2ea'), { b: .5 }); [[.25, 1], [.55, -1], [.85, 1]].forEach(([t, sg]) => { const x = D0 + 10 + t * L, y = 23 + Math.sin(t * Math.PI * 3) * 10; p.line(x, y + 2, x + 3, y + 7 * sg + 2, ramp('#3a8a5a')[1], 2); p.set(x + 3, y + 7 * sg + 2, GOLD[4]); });
      const angel = (cx, sg) => { p.rr(cx - 3, 18, 6, 14, 2, ramp('#f6e8d8')); p.ell(cx, 15, 3, 3, ramp('#f0d8c0')); p.rr(cx - 3, 11, 6, 3, 1, ramp('#2a2228')); for (let k = 0; k < 24; k++) { const x = cx + sg * (k * 1.4) + 4 * sg, y = 22 + Math.sin(k * .4) * 4 - k * .15; p.set(x, y, k % 2 ? [240, 150, 180] : [130, 200, 230]); p.set(x, y + 1, [240, 150, 180]); } for (let k = 0; k < 4; k++) p.ell(cx - sg * 6 + k * 3, 36 - k * 3, 1.5, 1.5, ramp('#f0a0c0')); };
      [w * .1, w * .2].forEach(x => { p.rr(x - 16, 3, 32, 40, 0, GOLD[2], { flat: 1 }); for (let y = 5; y < 41; y++) for (let xx = x - 14; xx < x + 14; xx++) p.set(xx, y, mix([238, 210, 140], [250, 236, 200], hash(xx >> 2, y >> 2) * .5)); angel(x, 1); });
      [w * .8, w * .9].forEach(x => { p.rr(x - 16, 3, 32, 40, 0, GOLD[2], { flat: 1 }); for (let y = 5; y < 41; y++) for (let xx = x - 14; xx < x + 14; xx++) p.set(xx, y, mix([238, 210, 140], [250, 236, 200], hash(xx >> 2, y >> 2) * .5)); angel(x, -1); }); });
    if (o.aoi && donde !== 'corte') { const PU = ramp('#5a2e8a'); lay(s.w, 30, (p) => { for (let x = 0; x < s.w; x++) { const sw = Math.round(Math.abs(Math.sin(x / 80 * Math.PI)) * 6); for (let y = 0; y < 18 + sw; y++) p.set(x, y, x % 80 < 2 ? PU[1] : y > 15 + sw ? PU[1] : PU[2]); p.set(x, 0, GOLD[3]); } for (let x = 40; x < s.w; x += 80) { const cx = x, cy = 10; p.ell(cx, cy, 7, 7, ramp('#f6f2ea'), { flat: 1 }); p.ell(cx, cy, 5.5, 5.5, PU[2], { flat: 1 }); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2.094; p.ell(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, 2.4, 2.4, ramp('#f6f2ea'), { flat: 1 }); } } }, 0, 46); }
    if (o.farol && donde === 'puerta') { const { HX } = H; lay(110, 120, (p) => { const cx = 55, y0 = 8, w = 96, h = 104; const R = ramp('#c8281e'), KN = [24, 16, 20]; p.rr(cx - 40, y0, 80, 8, 2, ramp('#2a2228')); p.rr(cx - 40, y0 + h - 8, 80, 8, 2, ramp('#2a2228')); for (let y = y0 + 8; y < y0 + h - 8; y++) { const t = (y - y0 - 8) / (h - 16), ww = (w / 2) * (.84 + Math.sin(t * Math.PI) * .16); for (let x = Math.round(cx - ww); x < cx + ww; x++) { const n = (x - cx) / ww; p.set(x, y, (y - y0) % 6 === 0 ? R[1] : p.tone(n * .8, (t - .5) * .4, R, .05, x, y)); } }
      // «志ん橋» en trazos negros gruesos (el gran farol de la sala de Kannon)
      [[cx - 6, 24, 12, 4], [cx - 2, 18, 4, 22], [cx - 10, 34, 20, 4], [cx - 8, 44, 4, 10], [cx + 2, 44, 6, 10], [cx - 14, 60, 10, 4], [cx - 12, 56, 4, 20], [cx + 2, 58, 12, 4], [cx + 6, 62, 4, 16], [cx - 4, 82, 4, 16], [cx + 2, 82, 12, 4], [cx + 2, 90, 12, 4], [cx + 2, 98, 12, 3]].forEach(([x, y, ww, hh]) => p.rr(x, y, ww, hh, 1, KN, { flat: 1 })); p.rr(cx - 4, y0 + h - 2, 8, 8, 1, GOLD); }, Math.round(s.w / 2 - 55), 0); }
    return s; };
})();
