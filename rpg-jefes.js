// Kotodama RPG en pixel art: los jefes de cada capítulo y de las mazmorras (pedido de Mario 2026-12-20).
// Cuadros más grandes que los malos comunes (sprite.meta: w, h, gx, gy). Ids iguales a rpg-historia.js (jefes de la historia)
// y a rpg-misiones-datos.js (MALOS de las mazmorras), para que rpg-cine.js (BOSS.onIntro / special[id]) los encuentre.
// Usa K.rpgPx.foe de rpg-malos.js. El Silencio tiene 3 fases: 'silencio', 'silencio2', 'silencio3' (battle({fase}) elige).
(function () {
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E || !E.foe) return;
  const { ramp, mix, hash, C, GX, GY, kr, geye, fangs, KAGE } = E;
  const MOUTH = [24, 12, 30], GLOW = [255, 214, 120], GLOW2 = [255, 255, 230], WHITE = [250, 246, 236];
  const B = (o) => Object.assign({ w: 120, h: 120, gx: 60, gy: 114, head: 92, half: 36, shw: 26 }, o || {});
  const sw = (q, k = 1) => Math.sin(q.sway || 0) * k;
  const atk = (q) => q.an === 'strike' || q.an === 'follow';

  // El motor hornea ocho cuadros y reutiliza los lienzos. El primer y el último
  // gesto vuelven a la guardia. La respiración no desplaza la base de los pies.
  const aliento = {
    reybrote: [0, 0, -1, -1, 0, 1, 1, 0], olvidra: [0, -1, -1, -1, 0, 0, 1, 1],
    zumbido: [0, 1, 2, 1, 0, -1, -2, -1], tama: [0, 1, 1, 0, -1, -1, 0, 0],
    enredo: [0, -1, -1, 0, 0, 1, 1, 0], ruidon: [0, 0, 1, 1, 1, 0, -1, 0],
    mugon: [0, 0, -1, -1, -1, 0, 1, 1], mudoni: [0, -1, -1, 0, 1, 1, 1, 0],
    komaa_f: [0, -1, -1, 0, 1, 1, 0, 0], komaun_f: [0, 1, 1, 0, 0, -1, -1, 0],
    zumiank: [0, 0, 1, 1, 0, -1, -1, 0],
    silencio: [0, 0, 1, 1, 0, 0, -1, -1], silencio2: [0, -1, -1, 0, 0, 1, 1, 0],
    silencio3: [0, -1, -2, -1, 0, 1, 2, 1],
    tsuchigumo: [0, 0, -1, -1, 0, 0, 1, 1], omukade: [0, -1, -1, 0, 1, 1, 0, 0],
    namazu: [0, -1, -1, -1, 0, 1, 1, 0], kagami: [0, 1, 1, 0, -1, -1, -1, 0],
    nue: [0, 0, -1, -1, 0, 1, 1, 0], umibozu: [0, 1, 1, 0, 0, -1, -1, -1],
    yukionna: [0, -1, -1, 0, 0, 1, 1, 0], orochi: [0, 0, 1, 1, 0, -1, -1, -1]
  };
  const foe = (id, spec) => E.foe(id, { ...spec, paint(p, pose, X, G, meta) {
    const i = (pose.i || 0) % 8, gesto = pose.an === 'fidget' ? [0, .14, .48, .88, 1, .72, .24, 0][i] : 0;
    const q = { ...pose, gesto, aire: 0 };
    if (pose.an === 'idle' || pose.an === 'fidget') {
      if (pose.an === 'fidget' && i === 7) q.i = 0;
      q.sway = Math.PI * 2 * (q.i || 0) / (pose.an === 'fidget' ? 7 : 8);
      q.aire = Math.cos(q.sway - .8);
      q.bob = pose.an === 'idle' ? aliento[id][i] : -Math.round(gesto);
      q.sq = 0;
    }
    spec.paint(p, q, X, G, meta);
  } });
  const cerrado = q => q.face === 1 || q.face === 3;
  // Ojo de gema con sombra bajo el párpado, iris bicolor y brillo fijo.
  const iris = (p, x, y, r, q, col = GLOW) => {
    x = Math.round(x); y = Math.round(y);
    if (cerrado(q)) {
      p.line(x - r, y - 1, x, y + 1, MOUTH, 2);
      p.line(x, y + 1, x + r, y - 1, MOUTH, 2);
      p.line(x - 1, y + 2, x + 1, y + 2, col);
      return;
    }
    const h = Math.max(1.8, q.face === 4 ? r - 1 : r);
    const u = x + (r >= 3 ? Math.round(q.aire * .6 - q.gesto * .6) : 0);
    p.ell(x, y, r + 1, h + 1, MOUTH, { flat: 1 });
    p.ell(x, y, r, h, mix(col, [75, 27, 107], .42), { flat: 1 });
    p.ell(x, y + .6, r - .2, h - .6, col, { flat: 1 });
    p.ell(u + .5, y, Math.max(1, r * .46), h - .4, MOUTH, { flat: 1 });
    p.rr(u - 1, Math.round(y - h + 1), r >= 4 ? 2 : 1, r >= 4 ? 2 : 1, 0, WHITE, { flat: 1 });
    if (h >= 3) p.set(x + 1, y + h - 2, GLOW2);
  };
  const destello = (p, x, y, c, luz) => {
    if (luz < .2) return;
    const r = luz > .8 ? 2 : 1;
    p.line(x - r, y, x + r, y, c);
    p.line(x, y - r, x, y + r, c);
    p.set(x, y, WHITE);
  };
  const cordon = (p, x, y, c, n, vuelo) => {
    const tx = x + vuelo, ty = y + n;
    p.line(x, y, tx, ty, MOUTH, 2); p.line(x, y, tx, ty, oro);
    p.poly([[tx, ty], [tx + vuelo - 3, ty + 7], [tx + vuelo + 3, ty + 6]], c);
    p.line(tx, ty, tx + vuelo, ty + 5, c[4]);
    p.line(tx - 1, ty + 1, tx + 1, ty + 1, oro);
  };

  // Bordado escalonado y engaste facetado. Coordenadas del hueso que los sostiene.
  const oro = [255, 191, 71], hielo = [116, 225, 254], lila = [209, 136, 255];
  const joya = (p, x, y, c, r = 4) => {
    x = Math.round(x); y = Math.round(y);
    const sombra = mix(c, MOUTH, .43), reflejo = mix(c, WHITE, .55);
    for (let i = -r; i <= r; i++) {
      const w = r - Math.abs(i);
      p.line(x - w, y + i, x + w, y + i, MOUTH);
      if (w) {
        p.line(x - w + 1, y + i, x + w - 1, y + i, i < 1 ? c : sombra);
        if (i <= 0) p.line(x - w + 1, y + i, x, y + i, reflejo);
        if (i > 0) p.set(x - w + 1, y + i, c);
      }
    }
    p.line(x - 1, y - 1, x, y - 2, WHITE);
  };
  const greca = (p, x, y, n, c) => {
    for (let i = 0; i < n; i++) {
      const u = x + i * 6;
      p.line(u, y, u + 3, y + 3, c);
      p.line(u + 3, y + 3, u + 6, y, mix(c, MOUTH, .35));
      p.set(u + 3, y, WHITE);
    }
  };
  // ------------------------------------------------------------------ CAP 2 · REY BROTE
  foe('reybrote', { meta: B({ head: 84, half: 34 }), stat: { n: 'Rey Brote', hp: 160, atk: 18, def: 11, spd: 9, sk: [['Raíz Devoradora', 1.15, 'claw'], ['Lluvia de Semillas', .65, 'spore'], ['Gran Mordisco', 1.3, 'leap']], fcol: ['#d8ff8a', '#4a8a3a'] },
    seal: { w: ['corte', 'magia'], s: ['dist', 'golpe'], nombre: 'Mebuki-ō, el que cuidaba el primer cedro' },
    paint: (p, q, X, G) => { const R = { bulb: kr('#68bb42', .3), dk: kr('#2a6030', .45), leaf: kr('#86d05a', .3), root: kr('#8a5a3a', .45), gold: ramp('#f0c04a'), pink: ramp('#ff8ab8', [KAGE, .2]), red: ramp('#e04a5a') }; const b = Math.round(q.bob * 1.25) + q.sq, l = (q.lean || 0) * 1.6, s = q.step || 0;
      // raíces-patas gruesas
      for (const [dx, k] of [[-20, -1], [-9, 1], [6, -1], [18, 1]]) { p.cap(X + dx * .7 + l * .3, G - 20 + b, X + dx + s * 5 * k, G - 6, 4, R.root, { r1: 3 }); p.cap(X + dx + s * 5 * k, G - 6, X + dx + s * 5 * k + 4 * k, G - 1, 3, R.root, { r1: 1.4 }); }
      // brazo-raíz de atrás
      p.cap(X - 22 + l, G - 44 + b, X - 34 + l, G - 30 + b, 4, R.root, { r1: 2.4 }); p.cap(X - 34 + l, G - 30 + b, X - 38 + l, G - 22 + b, 2.4, R.root, { r1: 1 });
      // bulbo grande con nervaduras
      const cx = X + l * .6, cy = G - 40 + b; p.ell(cx, cy, 29 - q.sq, 25 + q.sq * .6, R.bulb);
      for (let i = -3; i <= 3; i++) p.line(cx + i * 7, cy - 24 + Math.abs(i) * 2, cx + i * 9, cy + 22 - Math.abs(i), R.bulb[1]);
      // Hojas inferiores del cáliz, con un borde doblado hacia la luz.
      for (let j = -2; j <= 2; j++) {
        const x = cx + j * 10, y = cy + 13 - Math.abs(j) * 2;
        const tx = x + j * 3 + sw(q, 1.3), ty = y + 15 - Math.abs(j) * 2;
        p.poly([[x - 8, y], [x + 1, y + 3], [x + 7, y - 1], [tx, ty]], j % 2 ? R.dk : R.leaf);
        p.line(x - 7, y, x, y + 4, R.leaf[4]); p.line(x, y + 4, tx, ty - 1, R.dk[1]);
      }
      // corona de hojas y flor dorada
      const crown = (ox, a, L, k) => { const x0 = cx + ox, y0 = cy - 23; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; const nx = -Math.sin(a) * L * .32 * k, ny = Math.cos(a) * L * .32 * k; p.poly([[x0, y0], [x0 + (x1 - x0) * .5 + nx, y0 + (y1 - y0) * .5 + ny], [x1, y1], [x0 + (x1 - x0) * .5 - nx * .5, y0 + (y1 - y0) * .5 - ny * .5]], R.leaf); p.line(x0, y0, x1, y1, R.leaf[1]); };
      crown(-4, -2.5 + sw(q, .05), 26, 1); crown(4, -.65 - sw(q, .05), 26, -1); crown(0, -1.6 + q.aire * .08, 22, 1);
      for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
        const a = -1.57 + d * (.36 + i * .28 + q.gesto * .15);
        const x = cx + Math.cos(a) * (18 - i * 2), y = cy - 21 + Math.sin(a) * (18 - i * 2);
        p.cap(cx, cy - 22, x, y, 3, R.pink, { r1: 4 });
        p.line(cx + d * 4, cy - 25, x, y, R.pink[4]);
      }
      for (let k = 0; k < 5; k++) { const a = -1.57 + (k - 2) * .42; p.ell(cx + Math.cos(a) * 7, cy - 27 + Math.sin(a) * 5, 2.8, 3.6, R.gold); } p.ell(cx, cy - 27, 3, 3, R.red);
      joya(p, cx + 7, cy - 20, oro, 5);
      greca(p, cx - 13, cy - 17, 6, R.leaf[4]);
      // ojos y boca enorme
      const ey = cy - 8;
      for (const d of [-1, 1]) {
        const x = cx + 9 + d * 7;
        iris(p, x, ey, 4, q);
        p.line(x - d * 4, ey - 3, x + d * 5, ey - 6 - q.gesto * 2, R.dk[0], 2);
        p.line(x - 2, ey + 6, x + 2, ey + 6, R.pink[3]);
      }
      const op = atk(q) || q.an === 'wind' ? 9 : 5 + Math.round(q.gesto * 3); p.rr(cx - 2, cy + 3, 26, op, 4, MOUTH, { flat: 1 }); p.rr(cx + 2, cy + 3 + op - 3, 18, 2, 1, R.pink[3], { flat: 1 });
      for (let i = 0; i < 6; i++) { p.poly([[cx + i * 4, cy + 3], [cx + i * 4 + 3, cy + 3], [cx + i * 4 + 1.5, cy + 7]], WHITE, { flat: 1 }); p.poly([[cx + 1 + i * 4, cy + 3 + op], [cx + 4 + i * 4, cy + 3 + op], [cx + 2.5 + i * 4, cy - 1 + op]], WHITE, { flat: 1 }); }
      // brazo-raíz de adelante con garras
      const a = q.arm ?? (.74 + q.aire * .1 - q.gesto * .76); const ex = cx + 26 + Math.cos(a) * 16, ey2 = cy + 2 + Math.sin(a) * 16; p.cap(cx + 22, cy, ex, ey2, 4.4, R.root, { r1: 3 });
      p.ell(ex, ey2, 4, 4, R.dk);
      p.cap(ex - 2, ey2 - 2, ex - 7, ey2 - 8 + sw(q), 2.5, R.leaf, { r1: .4 });
      for (let k = -1; k <= 1; k++) p.cap(ex, ey2, ex + Math.cos(a + k * .5) * 9, ey2 + Math.sin(a + k * .5) * 9, 1.8, R.root, { r1: .7 }); } });

  // ------------------------------------------------------------------ CAP 4 · OLVIDRA, la Bestia del Olvido
  foe('olvidra', { meta: B({ w: 130, gx: 62, head: 78, half: 44, shw: 34 }), stat: { n: 'Olvidra, la Bestia del Olvido', hp: 170, atk: 17, def: 12, spd: 9, sk: [['Marea del Olvido', .7, 'spore'], ['Mordisco Hondo', 1.2, 'claw'], ['Niebla', .6, 'spore']], fcol: ['#c8e8ff', '#4a7ab8'] },
    seal: { w: ['dist', 'palabra'], s: ['magia'], nombre: 'Mizuchi, guardiana de los recuerdos del río' },
    paint: (p, q, X, G) => { const R = { sk: kr('#349abe', .33), bel: kr('#c8e0e8', .4), dk: kr('#2a5070', .45), fin: ramp('#7ae0e0', [KAGE, .3]), gill: ramp('#ff8ab0', [KAGE, .25]), fog: [200, 220, 240] }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.5, s = q.step || 0;
      // cola de pez que se agita
      const tw = sw(q, 4); p.cap(X - 22, G - 28 + b, X - 42, G - 34 + b + tw, 8, R.sk, { r1: 3 }); p.poly([[X - 42, G - 34 + b + tw], [X - 56, G - 48 + b + tw], [X - 52, G - 34 + b + tw], [X - 58, G - 22 + b + tw]], R.fin);
      // patas de atrás
      p.cap(X - 16, G - 22 + b, X - 18 - s * 5, G - 4, 6, R.dk); p.ell(X - 18 - s * 5, G - 3, 7, 3, R.dk);
      // cuerpo de axolote-hipopótamo
      p.ell(X + l * .3, G - 32 + b, 30, 19, R.sk); p.ell(X + 2 + l * .3, G - 22 + b, 24, 8, R.bel, { clip: (x, y) => y > G - 26 + b });
      for (let k = 0; k < 7; k++) p.ell(X - 18 + k * 6 + l * .3, G - 48 + b + Math.abs(k - 3) * 1.5, 3, 4.5, R.fin); // aleta del lomo
      for (let k = 0; k < 5; k++) {
        const x = X - 19 + k * 6 + l * .3, y = G - 38 + b + (k % 2) * 4;
        p.line(x - 3, y, x, y + 2, R.dk[1]); p.line(x, y + 2, x + 3, y, R.dk[1]);
        p.line(x - 2, y - 1, x, y, hielo);
      }
      p.cap(X + 16 + l * .5, G - 22 + b, X + 18 + l * .5 + s * 5, G - 4, 6, R.sk); p.ell(X + 19 + s * 5, G - 3, 7, 3, R.sk);
      for (const d of [-1, 1]) {
        const x = X + d * (18 + s * 5);
        for (let j = -1; j <= 1; j++) p.ell(x + j * 4 + 1, G - 2, 2, 1.7, R.bel);
      }
      // cabeza ancha con branquias en abanico
      const hx = X + 30 + l, hy = G - 38 + b - q.gesto * 3; for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const a = -1.57 - sd * (.6 + k * .45 + sw(q, .09) + q.gesto * .22) - .4; p.cap(hx - 6, hy - 2, hx - 6 + Math.cos(a) * 16, hy - 2 + Math.sin(a) * 14, 2.4, R.gill, { r1: 1.2 }); for (let j = 1; j < 4; j++) p.set(hx - 6 + Math.cos(a) * j * 4 + 1, hy - 2 + Math.sin(a) * j * 3.5, R.gill[4]); }
      p.ell(hx, hy, 17, 13, R.sk); p.ell(hx + 6, hy + 6, 12, 6, R.bel, { clip: (x, y) => y > hy + 3 });
      for (let i = 0; i < 3; i++) greca(p, hx - 14 + i * 2, hy - 6 + i * 4, 1, hielo);
      // un ojo enorme nublado (olvido) y el otro cerrado
      iris(p, hx + 4, hy - 4, 5, q, hielo);
      if (!cerrado(q)) p.line(hx + 1, hy - 6, hx + 6, hy - 7, R.fog);
      p.line(hx, hy + 2, hx + 3, hy + 2, R.gill[4]);
      p.line(hx + 12, hy - 4, hx + 15, hy - 3, R.dk[0]);
      const op = atk(q) || q.an === 'wind' ? 6 : 1; p.rr(hx + 2, hy + 4, 16, op + 1, 2, MOUTH, { flat: 1 }); if (op > 1) for (let k = 0; k < 4; k++) p.set(hx + 4 + k * 4, hy + 4, WHITE);
      // burbujas de recuerdos que suben (anillos)
      for (let k = 0; k < 4; k++) { const yy = hy - 18 - ((q.i || 0) * 4 + k * 8) % 32, xx = hx - 10 + k * 7 + sw(q, 2); p.ell(xx, yy, 2.4, 2.4, R.fog, { flat: 1, clip: (x, y) => Math.hypot(x + .5 - xx, y + .5 - yy) > 1.3 }); } } });

  // ------------------------------------------------------------------ CAP 5 · ZUMBIDO, la Reina de las abejas de tinta (enjambre)
  foe('zumbido', { meta: B({ head: 86, half: 34, shw: 16 }), stat: { n: 'Zumbido, la Reina del Enjambre', hp: 150, atk: 18, def: 10, spd: 14, sk: [['Enjambre', .65, 'spore'], ['Aguijón Real', 1.25, 'leap'], ['Tinta que Marea', .6, 'spore']], fcol: ['#8a5ad0', '#f0c04a'] },
    seal: { w: ['dist', 'magia'], s: ['golpe', 'corte'], nombre: 'Mitsu-hime, reina de la miel del santuario' },
    paint: (p, q, X, G) => {
      const x = X - 3 + q.lean, y = G - 54 + q.bob - 4 * q.gesto;
      const miel = ramp('#efa232'), tinta = ramp('#351b50'), ala = ramp('#89c9fd');
      const aleteo = Math.cos((q.sway || 0) * 2) * 4;
      // Las obreras pasan detrás de la corona en el arco superior.
      const enjambre = delante => {
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI / 2 + (q.sway || 0) / 4;
          if ((Math.sin(a) > .01) !== delante) continue;
          E.paintBee(p, { bob: 0, sway: a, i: q.i, face: q.face, an: 'idle' },
            X + Math.cos(a) * 44, y + 19 + Math.sin(a) * 28, .52);
        }
      };
      enjambre(false);
      for (const d of [1, -1]) {
        const dx = x - 9 + d * (12 + aleteo), dy = y - 32 + aleteo - 4 * d;
        p.cap(x - 5, y - 5, dx, dy, 3, ala, { r1: 8 });
        for (let k = -1; k <= 1; k++) p.line(x - 5, y - 7, dx + k * 5, dy - 4, k ? hielo : WHITE);
        destello(p, dx - 3, dy - 3, WHITE, d * q.aire);
      }
      p.cap(x - 31, y + 8, x - 47, y + 14, 5, ala, { r1: .4 });
      p.ell(x - 15, y + 4, 20, 15, tinta);
      for (let k = 0; k < 3; k++) p.ell(x - 29 + k * 11, y + 4, 3, 16, miel, {
        clip: (u, v) => Math.hypot((u - x + 15) / 19, (v - y - 4) / 14) < 1
      });
      for (let j = 0; j < 3; j++) {
        const u = x + j * 5 - 8, v = y + 18 + sw(q, 1.5);
        p.cap(u, y + 5, u + j - 3, v, 2, tinta, { r1: 1 });
        p.ell(u + j - 3, v, 2, 2, miel);
      }
      p.ell(x + 3, y, 14, 13, tinta);
      for (let i = 0; i < 5; i++) p.ell(x + 4 + i * 2, y - 9 + i * 5, 5, 4, miel);
      p.ell(x + 19, y - 4, 15, 13, miel);
      p.ell(x + 22, y + 1, 11, 6, ramp('#ffe09a'));
      iris(p, x + 21, y - 5, 5, q, hielo); iris(p, x + 30, y - 5, 3, q, hielo);
      p.line(x + 14, y + 1, x + 18, y + 1, [237, 85, 99], 2);
      fangs(p, x + 24, y + 1, 6, atk(q) ? 3 : 0);
      p.poly([[x + 9, y - 15], [x + 6, y - 26], [x + 14, y - 21], [x + 18, y - 30],
        [x + 22, y - 21], [x + 29, y - 26], [x + 28, y - 15]], miel);
      p.line(x + 9, y - 15, x + 28, y - 15, oro, 2);
      joya(p, x + 18, y - 18, [255, 71, 123], 4);
      destello(p, x + 17, y - 20, WHITE, sw(q));
      enjambre(true);
    } });

  // ------------------------------------------------------------------ CAP 6 · TAMA, la ladrona (nekomata)
  foe('tama', { meta: B({ w: 96, h: 96, gx: 46, gy: 90, head: 64, half: 24, shw: 12 }), stat: { n: 'Tama, la ladrona', hp: 130, atk: 20, def: 10, spd: 19, sk: [['Mil Arañazos', .55, 'claw'], ['Salto de Tejado', 1.15, 'leap'], ['Bomba de Humo', .6, 'spore']], fcol: ['#d8c8f0', '#6a4a9a'] },
    seal: { w: ['golpe', 'palabra'], s: ['dist'], nombre: 'Tama, la gata de Sora' },
    paint: (p, q, X, G) => { const R = { fur: ramp('#b477eb', [KAGE, .1]), lt: ramp('#efe0ff'), cloth: ramp('#2a2440'), scarf: ramp('#e04a6a'), sk: ramp('#f3d0b8'), gold: ramp('#f0c04a') }; const b = q.bob, l = (q.lean || 0) * 1.2, s = q.step || 0;
      // dos colas con llamitas (nekomata)
      for (const [k, off] of [[0, -.25], [1, .2]]) { let px = X - 8, py = G - 24 + b; for (let j = 1; j <= 6; j++) { const a = -2.6 + off + Math.sin((q.sway || 0) + j * .7 + k) * .2 + j * .22; const nx = px + Math.cos(a) * 5, ny = py + Math.sin(a) * 5; p.cap(px, py, nx, ny, 2.4 - j * .2, R.fur); px = nx; py = ny; } p.ell(px, py - 2, 2.6, 3.4, ramp('#b080ff')); p.ell(px, py - 2, 1.4, 2, ramp('#f0e0ff')[3], { flat: 1 }); }
      p.cap(X - 3, G - 16 + b, X - 6 - s * 5, G - 3, 3, R.cloth); p.cap(X + 4, G - 16 + b, X + 6 + s * 5, G - 3, 3, R.cloth); p.ell(X - 6 - s * 5, G - 2, 4, 2, R.fur); p.ell(X + 7 + s * 5, G - 2, 4, 2, R.fur);
      p.cap(X - 4 + l, G - 33 + b, X - 10 + l, G - 22 + b, 2.6, R.cloth); p.ell(X - 10 + l, G - 21 + b, 2.4, 2.4, R.fur);
      // shinobi: chaqueta oscura con faja dorada y bolsa del botín
      p.rr(X - 8 + l * .7, G - 36 + b, 17, 22, 6, R.cloth); p.rr(X - 8 + l * .6, G - 22 + b, 17, 3, 1, R.gold); p.ell(X - 10, G - 24 + b, 5, 4.5, ramp('#c8a060')); p.set(X - 10, G - 28 + b, ramp('#c8a060')[0]);
      const f = X + l * .6, v = G - 32 + b;
      p.line(f - 6, v, f + 5, v + 9, R.fur[3], 2); p.line(f + 6, v, f - 4, v + 9, R.fur[4]);
      joya(p, f - 3, v + 11, lila, 3);
      for (const d of [-1, 1]) {
        const tx = X + d * (6 + s * 5);
        p.line(tx - 2, G - 9, tx + 2, G - 7, R.scarf[4], 2);
        p.line(tx - 2, G - 6, tx + 2, G - 6, R.gold[3]);
      }
      // bufanda al viento
      p.poly([[X - 6 + l, G - 37 + b], [X + 8 + l, G - 37 + b], [X + 6 + l, G - 33 + b], [X - 6 + l, G - 33 + b]], R.scarf); p.poly([[X - 6 + l, G - 36 + b], [X - 18 + sw(q, 2), G - 40 + b], [X - 22 + sw(q, 3), G - 35 + b], [X - 6 + l, G - 33 + b]], R.scarf);
      // cabeza de gata
      const hx = X + 2 + l + q.gesto, hy = G - 46 + b; p.poly([[hx - 8, hy - 3], [hx - 9 - q.gesto * 3, hy - 16 + sw(q)], [hx - 1, hy - 7]], R.fur); p.poly([[hx + 2, hy - 7], [hx + 7, hy - 14], [hx + 9, hy - 3]], R.fur); p.poly([[hx - 6, hy - 5], [hx - 6, hy - 11], [hx - 3, hy - 7]], ramp('#ffb0d0'));
      p.ell(hx, hy, 11, 9, R.fur);
      for (let j = -1; j <= 1; j++) p.line(hx + j * 3 - 1, hy - 8, hx + j * 2, hy - 5, R.cloth[2]); p.ell(hx + 4, hy + 3, 5, 3.4, R.lt);
      joya(p, hx - 4, hy + 10, oro, 3);
      // ojos dorados rasgados
      iris(p, hx + 1, hy - 1, 3, q, oro); iris(p, hx + 8, hy - 1, 2.5, q, oro);
      p.line(hx - 6, hy + 2, hx - 3, hy + 2, R.scarf[4]);
      p.set(hx + 6, hy + 2, ramp('#ff8ab0')[3]); p.line(hx + 4, hy + 4, hx + 8, hy + 4, MOUTH); if (q.face === 2 || atk(q)) p.set(hx + 7, hy + 5, WHITE);
      for (const dy of [2, 4]) { p.line(hx + 9, hy + dy, hx + 14, hy + dy - 1 + (dy - 3), R.lt[3]); }
      // garras
      const a = q.arm ?? (.72 - q.gesto * 1.17 + sw(q, .1)); const ex = X + 6 + l + Math.cos(a) * 11, ey = G - 31 + b + Math.sin(a) * 11; p.cap(X + 6 + l, G - 31 + b, ex, ey, 2.6, R.cloth); p.ell(ex, ey, 2.8, 2.8, R.fur);
      for (let k = -1; k <= 1; k++) p.line(ex + 2, ey + k * 2, ex + 7, ey + k * 2.6 - 1, WHITE); } });

  // ------------------------------------------------------------------ CAP 6 · ENREDO, el Dragón de las Frases (hilos rojos y ofuda)
  foe('enredo', { meta: B({ w: 136, h: 124, gx: 64, gy: 118, head: 96, half: 38, shw: 24 }), stat: { n: 'Enredo, el Dragón de las Frases', hp: 155, atk: 19, def: 11, spd: 12, sk: [['Gran Maraña', .7, 'spore'], ['Mordida de Hilo', 1.2, 'leap'], ['Latigazo', 1, 'claw']], fcol: ['#ff6a6a', '#fff0c8'] },
    seal: { w: ['corte', 'dist'], s: ['magia'], nombre: 'Kotoito, el hilo que unía las palabras' },
    paint: (p, q, X, G) => { const R = { body: ramp('#c83a3a', [KAGE, .2]), th: ramp('#ff7a6a'), bel: ramp('#f0d090', [KAGE, .2]), horn: ramp('#f0c04a'), paper: ramp('#f4ecd8'), ink: [40, 24, 40], wh: ramp('#f6f0e8') }; const b = q.bob * 1.6, l = (q.lean || 0) * 1.5;
      // cuerpo serpenteante: curva paramétrica
      const ph = sw(q, .41); const P = []; for (let k = 0; k <= 30; k++) { const t = k / 30; P.push([X - 51 + t * 81 + l * t, G - 18 - Math.sin(t * 6.6 + ph) * 13 * (1 - t * .3) - t * 52 - b * t]); }
      const [tx, ty] = P[0];
      p.cap(tx, ty, tx - 7, ty - 12 + sw(q, 2), 6, R.th, { r1: 1.5 });
      p.cap(tx - 1, ty - 5, tx - 4, ty - 16 + sw(q, 2), 3, R.horn, { r1: .5 });
      for (let k = 0; k < P.length - 1; k++) { const r = 9 - k * .17; p.cap(P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], Math.max(3.5, r), R.body); }
      for (let k = 1; k < P.length - 1; k++) { const r = Math.max(3.5, 9 - k * .17); p.ell(P[k][0], P[k][1] + r * .55, r * .5, r * .32, R.bel); }
      // hilos enredados alrededor del cuerpo
      for (let k = 0; k < P.length - 1; k += 2) { const r = Math.max(3.5, 9 - k * .17); p.line(P[k][0] - r * .7, P[k][1] - r * .6, P[k + 1][0] + r * .7, P[k + 1][1] + r * .6, R.th[4]); }
      // ofuda (tiras de papel con letras) pegadas
      for (const k of [5, 12, 19, 25]) { const [x, y] = P[k]; p.rr(x - 2, y - 13, 5, 9, 0, R.paper, { flat: 0 }); for (let j = 0; j < 3; j++) p.line(x - 1, y - 11 + j * 3, x + 1, y - 11 + j * 3 + (j % 2), R.ink); }
      // crin y patitas
      for (let k = 3; k < P.length - 4; k += 3) { const [x, y] = P[k]; p.poly([[x - 3, y - 7], [x + 2, y - 16 + sw(q, 2)], [x + 4, y - 7]], R.th); }
      for (const k of [8, 20]) { const [x, y] = P[k]; p.cap(x, y + 4, x + 4, y + 13, 2.2, R.body); for (let j = -1; j <= 1; j++) p.line(x + 4, y + 13, x + 7 + j * 2, y + 16, R.horn[3]); }
      // cabeza
      const [hx0, hy0] = P[30]; const hx = hx0 + 4 + q.gesto * 2, hy = hy0 - 2 - q.gesto * 2; p.ell(hx, hy, 13, 10, R.body); p.cap(hx + 6, hy + 2, hx + 18, hy + 4, 6, R.body, { r1: 4.5 });
      p.cap(hx - 6, hy - 8, hx - 16, hy - 22, 2.2, R.horn, { r1: 1.2 }); p.cap(hx - 12, hy - 16, hx - 6, hy - 22, 1.4, R.horn); p.cap(hx + 0, hy - 9, hx - 6, hy - 24, 2.2, R.horn, { r1: 1.2 });
      joya(p, hx - 2, hy - 6, oro);
      // bigotes de hilo
      for (const d of [-1, 1]) { let x = hx + 16, y = hy + 5; for (let j = 0; j < 8; j++) { const nx = x + (j < 5 ? 2.2 : -.5), ny = y + Math.sin(j * .9 + (q.sway || 0) + d) * 2 + d * 1.2; p.line(x, y, nx, ny, R.th[4]); x = nx; y = ny; } }
      for (let i = 0; i < 4; i++) {
        const y = hy - 7 + i * 4;
        p.cap(hx - 7, y, hx - 17 - sw(q, 2) + i, y - 5 + i, 3, R.wh, { r1: .2 });
      }
      iris(p, hx + 5, hy - 2, 4, q, oro); p.line(hx + 1, hy - 6, hx + 8, hy - 7, R.body[0]);
      const op = atk(q) || q.an === 'wind' ? 6 : 2; p.rr(hx + 8, hy + 5, 12, op, 1, MOUTH, { flat: 1 }); for (let k = 0; k < 4; k++) p.set(hx + 9 + k * 3, hy + 5, WHITE);
      if (op > 2) { for (let k = 0; k < 3; k++) p.rr(hx + 18 + k * 4, hy + 4 + k * 2, 4, 2, 0, R.paper[3], { flat: 1 }); } // escupe papelitos
      // perla
      const py = hy + 19 + sw(q, 2);
      p.ell(hx + 6, py, 5, 5, ramp('#47dabd')); destello(p, hx + 4, py - 2, WHITE, 1); } });

  // ------------------------------------------------------------------ CAP 7 · RUIDÓN, el Gólem del Ruido
  foe('ruidon', { meta: B({ w: 124, h: 124, gx: 60, gy: 118, head: 102, half: 38, shw: 30 }), stat: { n: 'Ruidón, el Gólem del Ruido', hp: 185, atk: 20, def: 15, spd: 6, sk: [['Estruendo', .7, 'spore'], ['Puño de Bronce', 1.3, 'claw'], ['Pisotón', 1.1, 'leap']], fcol: ['#ffd27a', '#c86a2a'] },
    seal: { w: ['magia', 'palabra'], s: ['golpe', 'corte'], nombre: 'Kaminari-daiko, el tambor del templo' },
    paint: (p, q, X, G) => { const R = { st: kr('#577484', .3), dk: kr('#5a4e46', .4), br: ramp('#c88a3a', [KAGE, .25]), drum: ramp('#c83a2a', [KAGE, .15]), hide: ramp('#efe0c0'), glow: [255, 200, 90], rope: ramp('#e8d0a0') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.5, s = q.step || 0;
      p.rr(X - 26 - s * 5, G - 26, 16, 26, 5, R.dk); p.rr(X + 10 + s * 5, G - 26, 16, 26, 5, R.st); p.rr(X - 28 - s * 5, G - 8, 20, 8, 3, R.br); p.rr(X + 8 + s * 5, G - 8, 20, 8, 3, R.br);
      p.cap(X - 24 + l, G - 74 + b, X - 38 + l, G - 46 + b, 8, R.dk); p.ell(X - 38 + l, G - 42 + b, 9, 8, R.br);
      for (const d of [-1, 1]) {
        const u = X + d * (18 + s * 5);
        p.rr(u - 9, G - 32 + b, 18, 13, 4, R.br);
        p.line(u - 7, G - 18, u + 6, G - 18, R.dk[0], 2);
        joya(p, u, G - 16, hielo, 4);
        for (const j of [-1, 1]) p.line(u + j * 4, G - 7, u + j * 4, G - 1, R.br[0]);
      }
      // torso de piedra con un taiko en el pecho
      p.rr(X - 32 + l * .6, G - 86 + b, 64, 60, 12, R.st); for (let k = 0; k < 6; k++) p.line(X - 28 + l * .6 + hash(k, 2) * 56, G - 84 + b + hash(k, 3) * 10, X - 30 + l * .6 + hash(k, 2) * 56, G - 70 + b + hash(k, 4) * 30, R.st[1]);
      const dx = X + 4 + l * .7, dy = G - 56 + b; p.ell(dx, dy, 18, 18, R.drum); p.ell(dx, dy, 13, 13, R.hide); p.ell(dx, dy, 5, 5, ramp('#2a2a3a'), { flat: 0 }); for (let k = 0; k < 3; k++) { const a = k * 2.09 + .5; p.ell(dx + Math.cos(a) * 3, dy + Math.sin(a) * 3, 2.2, 2.2, ramp('#e04a3a')); }
      for (let k = 0; k < 12; k++) { const a = k * .5236; p.set(dx + Math.cos(a) * 16, dy + Math.sin(a) * 16, R.br[4]); }
      for (let j = 0; j < 3; j++) {
        const a = j * Math.PI * 2 / 3 + sw(q, .15);
        joya(p, dx + Math.cos(a) * 9, dy + Math.sin(a) * 9, oro, 3);
      }
      for (const d of [-1, 1]) {
        const u = X + l * .6;
        p.line(u + d * 26, dy - 22, u + d * 26, dy + 20, R.dk[0], 3);
        p.line(u + d * 26, dy + 20, u + d * 18, dy + 26, R.br[4], 2);
        for (let j = -1; j < 2; j++) p.line(u + d * 25, dy + j * 6, u + d * 28, dy + j * 6 - 2, hielo, 2);
      }
      greca(p, dx - 18, dy + 21, 6, oro);
      // hombreras de gong y trompetas de las que sale ruido
      for (const sx of [-1, 1]) { const cx = X + sx * 30 + l * .5, cy = G - 84 + b; p.ell(cx, cy, 11, 11, R.br); p.ell(cx, cy, 6, 6, R.br, { b: -.3 }); p.ell(cx, cy, 2, 2, R.br[4], { flat: 1 }); }
      p.cap(X + 36 + l * .5, G - 92 + b, X + 46 + l * .5, G - 104 + b, 3, R.br, { r1: 7 }); p.ell(X + 47 + l * .5, G - 105 + b, 7, 4, R.br[0], { flat: 1 });
      for (let k = 1; k <= (atk(q) ? 3 : 2); k++) for (let a = -1.2; a < .3; a += .12) p.set(X + 46 + l * .5 + Math.cos(a) * (5 + k * 2 + sw(q)), G - 101 + b + Math.sin(a) * (5 + k * 2 + sw(q)), [255, 230, 150]);
      // cabeza: máscara de piedra con rejilla y ojos que arden
      const hx = X + 4 + l, hy = G - 96 + b; p.rr(hx - 14, hy - 12, 28, 22, 6, R.dk); p.rr(hx - 16, hy - 14, 32, 6, 2, R.br);
      joya(p, hx + 1, hy - 11, hielo, 4);
      for (const d of [-1, 1]) {
        iris(p, hx + 1 + d * 7, hy - 2, 3.5, q, q.gesto > .7 ? hielo : oro);
        p.line(hx + 1 + d * 3, hy - 5, hx + 1 + d * 12, hy - 8, R.br[3], 2);
      }
      const op = atk(q) || q.an === 'wind' ? 6 : 3; p.rr(hx - 8, hy + 3, 17, op, 1, MOUTH, { flat: 1 }); for (let k = 0; k < 5; k++) p.line(hx - 6 + k * 3, hy + 3, hx - 6 + k * 3, hy + 2 + op, R.br[2]);
      // brazo de adelante: mazo de taiko
      const a = q.arm ?? (.9 + sw(q, .11) - q.gesto * .84);
      const ex = X + 23 + l + Math.cos(a) * 12, ey = G - 72 + b + Math.sin(a) * 15; p.cap(X + 32 + l, G - 74 + b, ex, ey, 8, R.st); p.ell(ex, ey, 9, 8, R.br);
      const ba = atk(q) ? 1.08 : -1.6 + a * .55; p.cap(ex, ey, ex + Math.cos(ba) * 26, ey + Math.sin(ba) * 26, 2.2, R.rope); p.ell(ex + Math.cos(ba) * 27, ey + Math.sin(ba) * 27, 5, 5, R.drum);
      for (let j = -1; j <= 1; j++) p.rr(ex - 4 + j * 2, ey - 4 + j * 4, 9, 4, 2, R.br);
      destello(p, ex + Math.cos(ba) * 27 - 2, ey + Math.sin(ba) * 27 - 2, GLOW2, q.aire);
    } });

  // ------------------------------------------------------------------ CAP 7 y 11 · MUGON, el Sin Nombre (antes Ren)
  foe('mugon', { meta: B({ w: 100, h: 110, gx: 48, gy: 104, head: 78, half: 26, shw: 13, glow: [140, 70, 255] }), stat: { n: 'Mugon, el Sin Nombre', hp: 165, atk: 22, def: 14, spd: 13, sk: [['Borrar', 1.2, 'claw'], ['Tinta del Olvido', .7, 'spore'], ['Paso Mudo', 1.15, 'leap']], fcol: ['#3a1a5a', '#b080ff'] },
    seal: { w: ['palabra'], s: ['corte', 'golpe'], nombre: 'Ren, padre de Sora' },
    paint: (p, q, X, G) => { const R = { robe: ramp('#3a2a5a', [KAGE, .2]), lt: ramp('#6a5a9a'), kesa: ramp('#5a3a8a'), gold: ramp('#c8a04a'), sk: ramp('#c8b0b8', [KAGE, .3]), ink: ramp('#1a0f2a'), brush: ramp('#8a6a4a'), aura: [160, 100, 255] }; const b = q.bob, l = (q.lean || 0) * 1.2, s = q.step || 0;
      // capa que se deshace en tinta
      const tw = sw(q, 2); p.poly([[X - 12 + l * .6, G - 58 + b], [X + 12 + l * .6, G - 58 + b], [X + 16, G - 8], [X + 10, G - 2 + tw], [X + 4, G - 6], [X - 2, G - 1 - tw], [X - 8, G - 6], [X - 14, G - 2 + tw], [X - 20, G - 10]], R.robe);
      for (let k = 0; k < 6; k++) p.ell(X - 18 + k * 7 + Math.sin(k + (q.sway || 0)) * 1.5, G + 1 - hash(k, 2) * 3, 1.4, 2, R.ink); // gotas de tinta
      p.line(X - 4 + l * .5, G - 56 + b, X - 8, G - 10, R.lt[1]); p.line(X + 6 + l * .5, G - 56 + b, X + 9, G - 10, R.robe[1]);
      greca(p, X - 11, G - 16 + b, 4, lila);
      const u = X + l * .6, v = G - 42 + b;
      p.poly([[u - 7, v], [u - 2, v + 6], [u - 13 + tw, v + 28], [u - 15 + tw, v + 15]], R.kesa);
      p.line(u - 7, v + 3, u - 14 + tw, v + 22, R.lt[4]);
      p.rr(u - 12, v + 11, 25, 5, 2, R.kesa); joya(p, u, v + 13, oro, 4);
      cordon(p, u + 2, v + 15, R.lt, 6, sw(q, 2));
      // kesa cruzada
      p.poly([[X - 10 + l * .6, G - 56 + b], [X - 4 + l * .6, G - 58 + b], [X + 12 + l * .4, G - 30 + b], [X + 6 + l * .4, G - 28 + b]], R.kesa); for (let k = 0; k < 4; k++) p.line(X - 6 + k * 4 + l * .5, G - 53 + b + k * 6, X - 2 + k * 4 + l * .5, G - 52 + b + k * 6, R.gold[2]);
      p.cap(X - 8 + l, G - 54 + b, X - 14 + l, G - 36 + b, 3.6, R.robe); // brazo de atrás
      // juzu (rosario) de cuentas
      for (let k = 0; k < 9; k++) { const a = .3 + k * .32; p.ell(X + 1 + l * .6 + Math.cos(a) * 9, G - 52 + b + Math.sin(a) * 6, 1.3, 1.3, R.gold); }
      // capucha honda: la cara en sombra con ojos que brillan
      const hx = X + 2 + l, hy = G - 66 + b; p.ell(hx, hy, 11, 12, R.robe); p.poly([[hx - 11, hy], [hx - 3, hy - 16], [hx + 6, hy - 14], [hx + 11, hy - 2], [hx + 9, hy + 10], [hx - 10, hy + 9]], R.robe);
      p.ell(hx + 3, hy + 2, 7, 8, R.ink[0], { flat: 1 }); p.ell(hx + 4, hy + 7, 4, 3, R.sk, { clip: (x, y) => y > hy + 6 }); // barbilla
      p.line(hx - 7, hy - 3, hx + 1, hy - 9, R.lt[4]);
      p.line(hx + 1, hy - 9, hx + 10, hy - 4, R.gold[3]);
      joya(p, hx, hy - 10, lila, 3);
      iris(p, hx + 1, hy, 2.5, q, lila); iris(p, hx + 7, hy, 2, q, lila);
      // pincel gigante (fude) como bastón, gotea tinta
      const a = q.arm ?? (.9 + sw(q, .1) - q.gesto * .55); const ex = X + 8 + l + Math.cos(a) * 12, ey = G - 52 + b + Math.sin(a) * 12; p.cap(X + 8 + l, G - 52 + b, ex, ey, 3.4, R.robe);
      const ba = -1.55 + a * .46 + (q.blade || 0) * .25, L = 39; const tx = ex + Math.cos(ba) * L, ty = ey + Math.sin(ba) * L, bx = ex - Math.cos(ba) * 14, by = ey - Math.sin(ba) * 14;
      p.cap(bx, by, tx, ty, 1.6, R.brush); for (let k = 0; k < 3; k++) p.set(ex + Math.cos(ba) * (10 + k * 12), ey + Math.sin(ba) * (10 + k * 12), R.gold[3]);
      p.cap(bx, by, bx - Math.cos(ba) * 9, by - Math.sin(ba) * 9, 3.6, R.ink, { r1: .8 }); p.cap(bx + Math.cos(ba) * 1, by + Math.sin(ba) * 1, bx - Math.cos(ba) * 2, by - Math.sin(ba) * 2, 3.8, ramp('#e8e0d0'));
      cordon(p, tx, ty, R.kesa, 6, sw(q, 2) - q.gesto * 3);
      p.ell(ex, ey, 3, 3, R.sk);
      p.line(ex - 2, ey - 2, ex + 2, ey - 2, R.gold[4]); } });

  // ------------------------------------------------------------------ CAP 9 · MUDONI, el Oni del Silencio
  foe('mudoni', { meta: B({ w: 120, h: 124, gx: 58, gy: 118, head: 98, half: 34, shw: 24 }), stat: { n: 'Mudoni, el Oni del Silencio', hp: 175, atk: 22, def: 13, spd: 10, sk: [['Grito Mudo', .7, 'spore'], ['Kanabō', 1.3, 'claw'], ['Callar', 1.1, 'leap']], fcol: ['#d8d0e8', '#5a4a7a'] },
    seal: { w: ['palabra', 'dist'], s: ['golpe'], nombre: 'Ōtoshi, el oni que cuidaba la campana' },
    paint: (p, q, X, G) => { const R = { sk: ramp('#7a5ab8', [KAGE, .15]), dk: ramp('#4a3480'), tig: ramp('#f0b030', [KAGE, .2]), str: ramp('#2a1a2a'), horn: ramp('#f0e6c8'), cl: ramp('#3a3448'), sp: ramp('#c8c8d8'), hair: ramp('#e8e8f0', [KAGE, .2]), cloth: ramp('#e8e0d0') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.4, s = q.step || 0;
      p.cap(X - 10, G - 30 + b, X - 13 - s * 5, G - 4, 7, R.dk); p.ell(X - 14 - s * 5, G - 3, 8, 3.4, R.dk);
      p.cap(X - 14 + l, G - 74 + b, X - 26 + l, G - 48 + b, 6, R.dk); p.ell(X - 27 + l, G - 45 + b, 6, 6, R.dk);
      // torso musculoso
      p.ell(X + l * .5, G - 60 + b, 24, 24, R.sk); p.ell(X - 6 + l * .5, G - 66 + b, 9, 7, R.sk, { b: .2 }); p.ell(X + 8 + l * .5, G - 66 + b, 9, 7, R.sk, { b: .2 }); p.line(X + 1 + l * .5, G - 72 + b, X + 1 + l * .5, G - 46 + b, R.sk[1]);
      for (let k = 0; k < 3; k++) p.line(X - 6 + l * .5, G - 52 + b + k * 4, X + 8 + l * .5, G - 52 + b + k * 4, R.sk[1]);
      for (const d of [-1, 1]) for (let j = 0; j < 4; j++) {
        p.ell(X + l + d * (3 + j * 4), G - 57 - j * 4 + b, 2.7, 2.7, R.str);
        p.set(X + l + d * (3 + j * 4), G - 58 - j * 4 + b, oro);
      }
      joya(p, X + l, G - 55 + b, oro, 5);
      // taparrabo de tigre
      p.poly([[X - 22 + l * .4, G - 42 + b], [X + 22 + l * .4, G - 42 + b], [X + 20, G - 24 + b], [X + 4, G - 20 + b], [X - 20, G - 24 + b]], R.tig); for (let k = 0; k < 6; k++) p.poly([[X - 18 + k * 7, G - 41 + b], [X - 15 + k * 7, G - 41 + b], [X - 17 + k * 7, G - 30 + b]], R.str[1], { flat: 1 });
      p.cap(X + 10, G - 30 + b, X + 13 + s * 5, G - 4, 7, R.sk); p.ell(X + 14 + s * 5, G - 3, 8, 3.4, R.sk);
      const u = X + l * .4, v = G - 42 + b;
      p.rr(u - 21, v - 3, 42, 5, 2, ramp('#ae2834'));
      greca(p, u - 18, v - 2, 6, oro);
      joya(p, u + 2, v, oro, 5); cordon(p, u + 2, v + 3, ramp('#c93342'), 7, sw(q, 2));
      for (const d of [-1, 1]) {
        const x = X + (13 + s * 5) * d;
        p.rr(x - 7, G - 15, 14, 7, 2, R.cl);
        p.line(x - 6, G - 14, x + 6, G - 14, oro); p.line(x - 6, G - 9, x + 6, G - 9, oro);
        for (let j = -1; j <= 1; j++) p.ell(x + j * 4 + 1, G - 2, 1.5, 1.5, R.horn);
      }
      // cabeza: melena blanca, dos cuernos, boca atada con cuerda y sello (no puede hablar)
      const hx = X + 4 + l * 1.2, hy = G - 86 + b; for (let k = 0; k < 9; k++) { const a = -3.4 + k * .42; p.ell(hx + Math.cos(a) * 15 - 3, hy + Math.sin(a) * 13, 6, 5, R.hair); }
      p.ell(hx, hy, 15, 14, R.sk); p.cap(hx - 8, hy - 10, hx - 14, hy - 24, 3, R.horn, { r1: 1 }); p.cap(hx + 6, hy - 11, hx + 9, hy - 26, 3, R.horn, { r1: 1 });
      p.line(hx - 9, hy - 5, hx - 2, hy - 3, R.str[1]); p.line(hx + 3, hy - 3, hx + 11, hy - 6, R.str[1]); // cejas
      iris(p, hx - 5, hy - 1, 3, q, oro); iris(p, hx + 7, hy - 1, 3, q, oro);
      p.rr(hx - 12, hy + 3, 26, 7, 2, R.cloth); for (let k = 0; k < 5; k++) p.line(hx - 10 + k * 5, hy + 3, hx - 8 + k * 5, hy + 9, R.cloth[1]); // vendaje en la boca
      p.rr(hx - 3, hy + 2, 8, 10, 0, ramp('#f6ecd0')[3], { flat: 1 }); p.line(hx - 1, hy + 4, hx + 3, hy + 4, [200, 40, 40]); p.line(hx + 1, hy + 4, hx + 1, hy + 10, [200, 40, 40]); p.line(hx - 1, hy + 7, hx + 3, hy + 8, [200, 40, 40]); // sello 黙
      for (const tx of [hx - 12, hx + 13]) p.poly([[tx - 1, hy + 4], [tx + 1, hy + 4], [tx, hy + 9]], WHITE, { flat: 1 });
      // kanabō con púas
      const prepara = q.an === 'wind' || q.an === 'cast' || q.an === 'win';
      const a = prepara ? -.3 : atk(q) ? .85 : q.arm ?? (1 + sw(q, .1) - q.gesto * .7);
      const ex = X + 22 + l + Math.cos(a) * 16, ey = G - 70 + b + Math.sin(a) * 16; p.cap(X + 20 + l, G - 72 + b, ex, ey, 6, R.sk);
      // El kanabō pivota en la mano. El arco pasa por delante del hombro
      // y termina dentro del cuadro, incluso con el cuerpo inclinado.
      const ba = atk(q) ? 1.1 : prepara ? -1.4 : -1.55 + a * .24; const tx = ex + Math.cos(ba) * 34, ty = ey + Math.sin(ba) * 34; p.cap(ex - Math.cos(ba) * 6, ey - Math.sin(ba) * 6, tx, ty, 3, R.cl, { r1: 6.5 });
      for (let k = 2; k < 8; k++) for (const sd of [-1, 1]) { const t = k / 8, r = 3 + 3.5 * t; const px = ex + Math.cos(ba) * 34 * t + Math.cos(ba + 1.57) * r * sd, py = ey + Math.sin(ba) * 34 * t + Math.sin(ba + 1.57) * r * sd; p.ell(px, py, 1.4, 1.4, R.sp); }
      p.line(ex + (tx - ex) * .27, ey + (ty - ey) * .27, tx, ty, R.sp[2], 2);
      destello(p, tx - 2, ty - 3, hielo, q.aire);
      p.ell(ex, ey, 6, 6, R.sk);
      for (const j of [-1, 1]) p.line(ex - 2, ey + j * 2, ex + 4, ey + j * 2, R.dk[1]); } });

  // ------------------------------------------------------------------ CAP 10 · A y UN, los leones guardianes (komainu)
  const koma = (open) => (p, q, X, G) => { const R = { st: ramp(open ? '#d9a441' : '#b98a3a', [KAGE, .12]), dk: ramp(open ? '#a87a2a' : '#8a6428'), mane: ramp(open ? '#e67c37' : '#318e9a'), red: ramp('#d8403a'), ball: ramp('#4a8ad0'), wh: WHITE }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
    // cola en llamas rizadas
    const rizo = sw(q, 2) - q.gesto * 2;
    p.cap(X - 19, G - 34 + b, X - 34 + rizo, G - 41 + b, 4, R.st);
    p.cap(X - 34 + rizo, G - 41 + b, X - 30, G - 51 + b, 4, R.mane);
    for (let k = 0; k < 4; k++) { const a = -2.2 + k * .3 + rizo * .09; p.ell(X - 26 + Math.cos(a) * 12, G - 40 + b + Math.sin(a) * 12, 4.5, 4.5, R.mane); p.ell(X - 26 + Math.cos(a) * 12, G - 40 + b + Math.sin(a) * 12, 2, 2, R.mane[1], { flat: 1 }); }
    p.cap(X - 18, G - 30 + b, X - 20 - s * 4, G - 4, 5, R.dk); p.ell(X - 21 - s * 4, G - 3, 6, 3, R.dk);
    p.ell(X - 4 + l * .3, G - 32 + b, 22, 14, R.st); for (let k = 0; k < 5; k++) p.ell(X - 18 + k * 7, G - 40 + b, 2, 2, R.mane, { flat: 0 });
    p.cap(X + 6, G - 26 + b, X + 7 + s * 4, G - 4, 5, R.st); p.ell(X + 8 + s * 4, G - 3, 6, 3, R.st);
    for (const x of [X - 20 - s * 4, X + 7 + s * 4]) {
      p.rr(x - 5, G - 12, 10, 4, 1, R.red);
      p.line(x - 5, G - 11, x + 4, G - 11, oro);
      p.line(x - 2, G - 4, x - 2, G - 1, R.dk[0]); p.line(x + 2, G - 4, x + 2, G - 1, R.dk[0]);
    }
    const u = X - 11 + l * .3, v = G - 39 + b;
    p.poly([[u - 9, v], [u + 9, v], [u + 8, v + 9], [u, v + 17], [u - 8, v + 9]], R.mane);
    greca(p, u - 9, v + 1, 3, oro); joya(p, u, v + 9, open ? oro : hielo, 4);
    // pata delantera sobre la bola (A) o sobre el cachorro (Un)
    if (open) { p.ell(X + 22, G - 8, 8, 8, R.ball); for (let a = 0; a < 6.28; a += .5) p.set(X + 22 + Math.cos(a) * 6, G - 8 + Math.sin(a) * 6, R.ball[4]); } else { p.ell(X + 22, G - 7, 7, 6, R.mane); const x = X + 29, y = G - 8 - q.gesto;
      p.ell(x - 2, y - 3, 3, 3, R.mane); p.ell(x + 2, y - 4, 3, 3, R.mane);
      p.ell(x, y, 5, 4.5, R.st); p.line(x - 1, y - 1, x, y - 1, MOUTH); p.set(x + 3, y, MOUTH); }
    p.cap(X + 14 + l, G - 30 + b, X + 22, G - 15, 4.4, R.st); p.ell(X + 22, G - 15, 4.6, 3.6, R.st);
    // melena rizada grande
    const hx = X + 16 + l, hy = G - 52 + b + (open ? -3 : 3) * q.gesto; for (let k = 0; k < 11; k++) { const a = 1.2 + k * .5; p.ell(hx - 4 + Math.cos(a) * 15, hy + Math.sin(a) * 15, 5.5, 5.5, R.mane); p.ell(hx - 4 + Math.cos(a) * 15, hy + Math.sin(a) * 15, 2.4, 2.4, R.mane[1], { flat: 1 }); }
    p.ell(hx, hy, 13, 12, R.st); p.ell(hx + 8, hy + 4, 7, 6, R.st);
    p.ell(hx + 1, hy - 5, 5, 3, R.st, { b: .2 }); p.ell(hx + 10, hy - 5, 4, 3, R.st, { b: .2 }); // cejas en bulto
    iris(p, hx + 1, hy - 1, 4, q, open ? GLOW : hielo);
    iris(p, hx + 10, hy - 1, 3, q, open ? GLOW : hielo);
    joya(p, hx + 4, hy - 10, open ? oro : hielo, 3);
    p.ell(hx + 13, hy + 1, 3, 2.4, R.dk);
    if (open) { p.rr(hx + 2, hy + 6, 16, 8, 3, MOUTH, { flat: 1 }); p.rr(hx + 4, hy + 10, 12, 3, 1, R.red[3], { flat: 1 }); for (const tx of [hx + 3, hx + 15]) { p.poly([[tx, hy + 6], [tx + 2, hy + 6], [tx + 1, hy + 10]], R.wh, { flat: 1 }); } }
    else { p.line(hx + 3, hy + 8, hx + 17, hy + 8, MOUTH); p.poly([[hx + 15, hy + 8], [hx + 17, hy + 8], [hx + 16, hy + 12]], R.wh, { flat: 1 }); }
    if (open) destello(p, X + 25, G - 8, hielo, q.aire);
    else p.line(hx + 5, hy + 6, hx + 9, hy + 6, R.st[4]);
    // cuerno (Un lleva uno pequeño)
    if (!open) p.cap(hx - 2, hy - 11, hx - 1, hy - 18, 2, R.dk, { r1: .8 });
    // cuerda roja con campanita
    p.line(hx - 10, hy + 10, hx + 6, hy + 16, R.red[3]); const bell = hx + rizo;
    p.line(hx, hy + 14, bell, hy + 20, R.red[3], 2);
    p.ell(bell, hy + 20, 3.4, 3.4, ramp('#f0c04a')); p.line(bell - 2, hy + 21, bell + 2, hy + 21, MOUTH); };
  foe('komaa_f', { meta: B({ w: 110, h: 100, gx: 56, gy: 94, head: 70, half: 34, shw: 24, glow: [255, 200, 90] }), stat: { n: 'A, guardián del camino', hp: 155, atk: 19, def: 17, spd: 9, sk: [['Rugido A', .7, 'spore'], ['Zarpa', 1.15, 'claw'], ['Salto del León', 1.2, 'leap']], fcol: ['#ffe0a0', '#d9a441'] },
    seal: { w: ['magia', 'dist'], s: ['corte', 'golpe'], nombre: 'A, el principio de todo sonido' }, paint: koma(1) });
  foe('komaun_f', { meta: B({ w: 110, h: 100, gx: 56, gy: 94, head: 70, half: 34, shw: 24, glow: [255, 200, 90] }), stat: { n: 'Un, guardián del camino', hp: 160, atk: 20, def: 16, spd: 9, sk: [['Silencio Un', .7, 'spore'], ['Zarpa', 1.15, 'claw'], ['Muralla de Piedra', 1, 'leap']], fcol: ['#ffe0a0', '#b98a3a'] },
    seal: { w: ['palabra', 'golpe'], s: ['magia', 'corte'], nombre: 'Un, el final de todo sonido' }, paint: koma(0) });

  // ------------------------------------------------------------------ CAP 11 · ¿ZUMIAN? (sin nombre)
  foe('zumiank', { meta: { tint: ['#392377', .43], head: 50, half: 22, shw: 12, glow: [170, 90, 255] }, stat: { n: '¿Zumian?', hp: 150, atk: 17, def: 16, spd: 8, sk: [['Empuje Sin Nombre', 1.15, 'claw'], ['Pisotón Sin Nombre', .7, 'spore']], fcol: ['#8a7ab0', '#2a2440'] },
    seal: { w: ['palabra'], s: ['golpe', 'corte', 'dist'], nombre: '¡ZUMIAN!' },
    paint: (p, q, X, G) => { const ox = p.ox, oy = p.oy; p.ox = X - GX; p.oy = G - GY; C.zumian(p, Object.assign({}, q, { face: q.face === 2 ? 0 : q.face })); p.ox = ox; p.oy = oy;
      // El guardián vigila la entrada. Su nudo y las llamas del dohyō se mueven desfasados.
      const hx = X + 3 + q.lean, hy = G - 37 + q.bob;
      p.line(hx - 7, hy - 5, hx + 10, hy - 5, lila);
      joya(p, hx - 5, hy - 5, hielo, 3);
      for (const d of [-1, 1]) {
        const x = hx + 5 + d * 3.5;
        if (!cerrado(q)) {
          p.rr(x - 2, hy - 2, 4, 5, 1, MOUTH, { flat: 1 });
          p.line(x, hy - 1, x, hy + 1, WHITE);
        }
        const fx = X + d * (21 + q.aire * 2), fy = G - 22 + sw(q, 3) * d;
        p.cap(fx, fy, fx - d * 3, fy - 8 - q.gesto * 4, 3, ramp('#974afb'), { r1: .5 });
        p.ell(fx, fy, 1.6, 2, WHITE, { flat: 1 });
      }
    } });

  // ------------------------------------------------------------------ CAP 12 · EL SILENCIO (3 fases)
  const silencio = (fase) => (p, q, X, G) => { const R = { void: ramp('#2a1a44', ['#000010', .3]), robe: ramp(fase === 2 ? '#492576' : '#302049'), edge: ramp('#6a4ab0'), mask: ramp('#f2ece0'), ink: [12, 6, 20], page: ramp('#e8e0cc', [KAGE, .2]), gold: ramp('#f0d080'), eye: [190, 150, 255] }; const b = q.bob * 2, l = (q.lean || 0) * 1.2, T = (q.sway || 0);
    if (fase < 3) {
      // alas de páginas (fase 2) o manto (fase 1)
      if (fase === 2) for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) {
        const a = -1.57 + sd * (.5 + k * .22 + Math.sin(T + k * .36) * .08 - q.gesto * .13);
        const L = 34 + k * 4, x = X + sd * 8, y = G - 96 + b;
        const tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L * .8;
        p.cap(x, y, tx, ty, 3, R.page, { r1: 4 });
        p.line(x, y, tx - sd * 3, ty, R.page[1]);
        for (let j = 0; j < 3; j++) {
          const u = tx - Math.cos(a) * (3 + 4 * j), v = ty - Math.sin(a) * (3 + 4 * j) * .8;
          p.line(u, v - 1, u + 2, v + 1, R.ink);
        }
        p.line(tx - 1, ty - 1, tx + 1, ty + 1, [218, 54, 75], 2);
      }
      // cuerpo: túnica enorme que se deshace hacia abajo
      p.poly([[X - 26 + l * .5, G - 100 + b], [X + 26 + l * .5, G - 100 + b], [X + 40, G - 30], [X + 46 + Math.sin(T) * 3, G - 6], [X + 26, G - 14], [X + 14, G - 2], [X, G - 14], [X - 14, G - 4], [X - 28, G - 16], [X - 44 + Math.sin(T + 1) * 3, G - 6], [X - 40, G - 30]], R.robe);
      for (let k = 0; k < 7; k++) p.line(X - 18 + k * 6 + l * .4, G - 92 + b, X - 30 + k * 10, G - 12, R.edge[k % 2 ? 0 : 1]);
      for (let k = 0; k < 14; k++) { const px = X - 40 + hash(k, 7) * 84, py = G - 2 - hash(k, 8) * 10 - ((q.i || 0) * 3 + k) % 8; p.ell(px, py, 1.4, 1.4, R.edge); }
      for (let i = 0; i < 3; i++) greca(p, X - 18 + i * 2, G - 25 + i * 6 + b, 6 - i, i === 1 ? lila : hielo);
      // Sobrevesta abierta, cuello escalonado y broche. El bajo responde después del pecho.
      const u = X + l * .5, v = G - 91 + b;
      for (const d of [-1, 1]) {
        const tx = X + d * 26 + Math.sin(T - .8) * 3;
        p.poly([[u, v + 13], [u + d * 17, v - 6], [tx + d * 10, G - 21], [tx, G - 15], [u + d * 6, v + 34]], R.edge);
        p.line(u, v + 11, u + d * 17, v - 7, oro, 2);
        p.line(u + d * 6, v + 34, tx, G - 16, lila, 2);
        for (let k = 0; k < 3; k++) {
          const x = u + d * (16 + k * 4), y = v + 28 + k * 13;
          joya(p, x, y, fase === 1 ? lila : oro, 3);
        }
      }
      joya(p, u, v + 13, fase === 1 ? hielo : oro, 7);
      cordon(p, u, v + 20, R.edge, 12, sw(q, 2.5));
      // brazos larguísimos
      for (const d of [-1, 1]) {
        const a = q.arm ?? (1.03 + Math.sin(T - d * .6) * .1 - q.gesto * (fase === 2 ? .72 : .4));
        const sx = X + d * 22 + l * .6, sy = G - 92 + b;
        const ex = sx + d * Math.cos(a) * 30, ey = sy + Math.sin(a) * 30;
        p.cap(sx, sy, ex, ey, 8, R.robe, { r1: 5.5 });
        p.line(sx, sy - 3, ex, ey - 3, R.edge[3], 2);
        p.ell(ex, ey, 5, 5, R.void);
        p.line(ex - 4, ey + d * 2, ex + 4, ey - d * 2, oro, 2);
        for (let k = -2; k <= 2; k++) {
          const dir = a + k * .26;
          const tx = ex + d * Math.cos(dir) * (15 - Math.abs(k) * 1.6), ty = ey + Math.sin(dir) * (15 - Math.abs(k) * 1.6);
          p.cap(ex, ey, tx, ty, 1.7, R.void, { r1: .8 }); p.set(tx, ty, lila);
        }
      }
      // capucha y máscara de noh sin rasgos
      const hx = X + 2 + l, hy = G - 112 + b; p.ell(hx, hy, 20, 20, R.robe); p.poly([[hx - 20, hy + 4], [hx - 6, hy - 26], [hx + 10, hy - 22], [hx + 20, hy + 2], [hx + 14, hy + 18], [hx - 16, hy + 16]], R.robe);
      for (const d of [-1, 1]) {
        p.line(hx + 2, hy - 17, hx + 2 + d * 16, hy - 2, R.edge[3], 3);
        p.line(hx + 2, hy - 18, hx + 2 + d * 16, hy - 3, lila);
      }
      joya(p, hx + 2, hy - 18, oro, 4);
      p.ell(hx + 4, hy + 2, 11, 13, R.void[0], { flat: 1 });
      p.ell(hx + 4, hy + 1, 8.5, 11, R.mask);
      if (fase === 2) { p.line(hx + 1, hy - 9, hx + 5, hy - 1, R.ink); p.line(hx + 5, hy - 1, hx + 2, hy + 5, R.ink); p.line(hx + 5, hy - 1, hx + 10, hy + 2, R.ink); }
      if (cerrado(q)) { p.line(hx + 1, hy - 1, hx + 3, hy, R.ink); p.line(hx + 6, hy, hx + 8, hy - 1, R.ink); } else { p.rr(hx, hy - 2, 3, 2, 1, fase === 2 ? R.eye : R.ink, { flat: 1 }); p.rr(hx + 6, hy - 2, 3, 2, 1, fase === 2 ? R.eye : R.ink, { flat: 1 }); }
      p.set(hx + 4, hy + 7, R.mask[1]); // sin boca: solo una sombra
      // halo de kanji borrados
      for (let k = 0; k < 8; k++) { const aa = k * Math.PI / 4 + T / 8; const kx = hx + 4 + Math.cos(aa) * 30, ky = hy + 2 + Math.sin(aa) * 26; p.rr(kx - 2, ky - 2, 4, 4, 0, R.page[k % 2 ? 1 : 0], { flat: 1 }); p.set(kx - 1, ky - 1, R.page[3]); }
    } else {
      // FASE 3: ya no tiene cuerpo, solo un aro de vacío con un ojo
      const cx = X + l, cy = G - 74 + b;
      for (const [r, color] of [[40, R.edge[3]], [38, R.edge[1]], [36, R.edge[4]], [35, R.void[1]], [32, R.void[0]]])
        p.ell(cx, cy, r, r, color, { flat: 1 });
      for (let k = 0; k < 18; k++) { const aa = k * Math.PI / 9 + T / 6; const r0 = 42 + (k % 3) * 3; p.cap(cx + Math.cos(aa) * 38, cy + Math.sin(aa) * 38, cx + Math.cos(aa + .1) * r0, cy + Math.sin(aa + .1) * r0, 1.4, R.edge, { r1: .5 }); }
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6 + T / 4;
        joya(p, cx + Math.cos(a) * 29, cy + Math.sin(a) * 29, j % 3 ? lila : oro, j % 3 ? 3 : 5);
      }
      // ojo
      const altura = cerrado(q) ? 1 : 10 + Math.round(q.gesto * 3);
      for (const d of [-1, 1]) {
        p.line(cx - 24, cy, cx, cy + d * (altura + 7), R.edge[3], 2);
        p.line(cx + 24, cy, cx, cy + d * (altura + 7), R.edge[3], 2);
      }
      p.ell(cx, cy, 17, altura, R.mask);
      if (!cerrado(q)) iris(p, cx + sw(q, 3), cy - q.gesto * 2, 7, q, lila);
      for (let k = 0; k < 10; k++) {
        const px = cx - 30 + hash(k, 11) * 60 + Math.sin(T + k) * 2;
        const py = cy + 45 + hash(k, 9) * 15 + Math.cos(T + k) * 2;
        p.ell(px, py, 1.2, 2, R.edge);
      }
    } };
  const SIL = { n: 'El Silencio', hp: 190, atk: 23, def: 15, spd: 11, sk: [['Nada', .75, 'spore'], ['Borrar', 1.25, 'claw'], ['Vacío', 1.1, 'leap']], fcol: ['#1a0a2a', '#b080ff'] };
  const SILM = B({ w: 150, h: 150, gx: 75, gy: 144, head: 128, half: 46, shw: 36, glow: [140, 70, 255] });
  foe('silencio', { meta: SILM, stat: SIL, seal: { w: ['palabra'], s: ['corte', 'golpe', 'dist'], nombre: 'Shijima, la quietud antes de la primera palabra' }, paint: silencio(1) });
  foe('silencio2', { meta: SILM, stat: Object.assign({}, SIL, { n: 'El Silencio (despierto)', atk: 25 }), seal: { w: ['palabra', 'magia'], s: ['corte', 'golpe'], nombre: 'Shijima, la quietud antes de la primera palabra' }, paint: silencio(2) });
  foe('silencio3', { meta: Object.assign({}, SILM, { head: 124 }), stat: Object.assign({}, SIL, { n: 'El Silencio (sin forma)', atk: 27, def: 12 }), seal: { w: ['palabra'], s: ['corte', 'golpe', 'dist', 'magia'], nombre: 'Shijima, la quietud antes de la primera palabra' }, paint: silencio(3) });

  // =================================================================== JEFES DE MAZMORRA (rpg-misiones-datos.js MALOS)
  // TSUCHIGUMO, la Araña de Tierra (cueva bajo el cedro viejo)
  foe('tsuchigumo', { meta: B({ w: 128, h: 104, gx: 62, gy: 98, head: 70, half: 40, shw: 36 }), stat: { n: 'Tsuchigumo, la Araña de Tierra', hp: 150, atk: 18, def: 13, spd: 10, sk: [['Telaraña', .65, 'spore'], ['Ocho Patas', .5, 'claw'], ['Emboscada', 1.2, 'leap']], fcol: ['#f0ece0', '#8a7a6a'] },
    seal: { w: ['magia', 'corte'], s: ['golpe'], nombre: 'Kumo-no-ue, tejedora del techo de la cueva' },
    paint: (p, q, X, G) => { const R = { b: kr('#824264', .34), dk: kr('#3a2a24', .45), str: ramp('#d8a040', [KAGE, .2]), face: ramp('#c84a3a', [KAGE, .2]), horn: ramp('#f0e6c8'), web: [230, 226, 240] }; const b = q.bob, l = (q.lean || 0) * 1.2, ph = (q.sway || 0) + (q.step || 0);
      // hilo que cuelga
      const hilo = X - 6 + sw(q, 2);
      p.line(hilo - 7, G - 89, hilo + 6, G - 94, R.web);
      p.line(hilo - 6, G - 94, hilo, G - 91, R.web);
      p.line(hilo, G - 91, X - 6, G - 58 + b, R.web);
      for (const d of [-1, 1]) {
        p.line(hilo, G - 91, hilo + d * 20, G - 70 + b, R.web);
        p.line(hilo, G - 78, hilo + d * 10, G - 81, R.web);
        p.line(hilo, G - 67, hilo + d * 17, G - 74, R.web);
      }
      // 8 patas (4 de atrás oscuras, 4 de adelante)
      const leg = (sx, k, R0) => { const kx = X + (sx > 0 ? 6 : -8) + k * 3 * sx + l * .3, ky = G - 42 + b; const jx = X + sx * (14 + k * 8) + (sx < 0 ? -8 : 0), jy = G - 66 + b + k * 5 + Math.sin(ph + k) * 2; const fx = X + sx * (20 + k * 9) + (sx < 0 ? -8 : 0), fy = G - 1; p.cap(kx, ky, jx, jy, 3, R0, { r1: 2.4 }); p.cap(jx, jy, fx, fy, 2.2, R0, { r1: .8 }); p.ell(jx, jy, 2.7, 2.7, R.str);
        for (const t of [.3, .4]) p.line(jx + (fx - jx) * t - 1, jy + (fy - jy) * t, jx + (fx - jx) * t + 1, jy + (fy - jy) * t, oro); };
      for (let k = 0; k < 4; k++) leg(-1, k, R.dk);
      // abdomen grande con dibujo
      p.ell(X - 18 + l * .2, G - 46 + b, 22, 18, R.b); for (let k = 0; k < 3; k++) p.ell(X - 22 + k * 6 + l * .2, G - 54 + b + k * 5, 4 - k * .8, 2.4, R.str, { flat: 0 }); p.line(X - 36, G - 46 + b, X - 4, G - 50 + b, R.b[1]);
      const u = X - 22 + l * .2, v = G - 46 + b;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + sw(q, .08);
        p.cap(u, v, u + Math.cos(a) * 13, v + Math.sin(a) * 11, 3, R.str, { r1: 1.5 });
      }
      joya(p, u, v, [245, 52, 76], 6);
      destello(p, u - 1, v - 2, WHITE, q.aire);
      p.ell(X + 8 + l * .5, G - 40 + b, 14, 12, R.b);
      for (let k = 0; k < 4; k++) leg(1, k, R.b);
      // cara de oni roja con cuernos
      const hx = X + 22 + l, hy = G - 42 + b; p.ell(hx, hy, 11, 10, R.face); p.cap(hx - 5, hy - 8, hx - 8, hy - 17, 2, R.horn, { r1: .8 }); p.cap(hx + 4, hy - 8, hx + 6, hy - 17, 2, R.horn, { r1: .8 });
      iris(p, hx - 4, hy - 1, 3, q); iris(p, hx + 4, hy - 1, 3, q); for (const [ex, ey] of [[hx - 8, hy - 7], [hx + 6, hy - 7], [hx - 2, hy - 8]]) p.set(ex, ey, [255, 120, 90]);
      fangs(p, hx - 4, hy + 4, 9, atk(q) ? 3 : 1); p.cap(hx - 3, hy + 6, hx - 4, hy + 11, 1.2, R.horn, { r1: .6 }); p.cap(hx + 4, hy + 6, hx + 5, hy + 11, 1.2, R.horn, { r1: .6 }); } });

  // ŌMUKADE, el Ciempiés Gigante
  foe('omukade', { meta: B({ w: 136, h: 120, gx: 64, gy: 114, head: 96, half: 40, shw: 30 }), stat: { n: 'Ōmukade, el Ciempiés Gigante', hp: 160, atk: 20, def: 15, spd: 12, sk: [['Cien Patas', .45, 'claw'], ['Veneno', .65, 'spore'], ['Embestida', 1.2, 'leap']], fcol: ['#a8ff7a', '#4a8a2a'] },
    seal: { w: ['palabra', 'golpe'], s: ['corte', 'dist'], nombre: 'Mukade-maru, el que temía a la saliva del héroe' },
    paint: (p, q, X, G) => { const R = { seg: ramp('#b83a2a', [KAGE, .18]), dk: ramp('#3a2028'), leg: ramp('#f0b040'), head: ramp('#2a2a3a'), gold: ramp('#f0c04a') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.4, ph = (q.sway || 0);
      const P = []; for (let k = 0; k <= 13; k++) { const t = k / 13; P.push([X - 54 + t * 76 + l * t, G - 10 - Math.pow(t, 1.6) * 70 - b * t + Math.sin(t * 9 + ph) * 4 * t + q.gesto * t * 4]); }
      for (let k = 0; k < P.length; k++) { const [x, y] = P[k]; const r = 7 + Math.sin(k / 13 * 3.1) * 2; for (const sd of [-1, 1]) { const la = (k + (sd > 0 ? 0 : 1)) % 2 ? .4 : -.4; p.cap(x, y, x + sd * 4 + Math.cos(1.57 + la) * 9, k < 2 ? G - 1 : y + 10, 1.2, R.leg, { r1: .6 }); } }
      for (let k = 0; k < P.length; k++) { const [x, y] = P[k]; const r = 7 + Math.sin(k / 13 * 3.1) * 2; p.ell(x, y, r + 1, r * .8, R.dk); p.ell(x, y - 1, r, r * .72, R.seg); p.line(x - r + 2, y - 2, x + r - 2, y - 2, R.seg[4]); }
      for (let k = 1; k < 13; k++) {
        const [x, y] = P[k];
        p.cap(x - 3, y - 4, x - 8, y - 10, 2, k % 3 ? R.seg : R.gold, { r1: .3 });
        p.line(x + 2, y + 3, x - 3, y + 1, R.dk[1]);
        if (k % 3 === 0) joya(p, x - 2, y, oro, 3);
      }
      const [hx, hy] = P[13]; p.ell(hx + 4, hy, 11, 9, R.head); p.ell(hx + 2, hy - 3, 6, 3, R.head, { b: .3 });
      iris(p, hx + 6, hy - 2, 3, q, [255, 120, 80]); iris(p, hx + 12, hy - 2, 2, q);
      joya(p, hx, hy - 4, oro);
      // antenas y pinzas doradas
      p.cap(hx + 2, hy - 7, hx - 6, hy - 22 + Math.sin(ph) * 2, 1, R.gold, { r1: .6 }); p.cap(hx + 6, hy - 7, hx + 10, hy - 24 - Math.sin(ph) * 2, 1, R.gold, { r1: .6 });
      const op = atk(q) || q.an === 'wind' ? .5 : .12 + .22 * q.gesto + sw(q, .08); for (const sd of [-1, 1]) { p.cap(hx + 12, hy + 3, hx + 20, hy + 3 + sd * 6 * (1 + op), 2, R.gold, { r1: 1 }); p.cap(hx + 20, hy + 3 + sd * 6 * (1 + op), hx + 24, hy + 3 - sd * 1, 1.6, R.gold, { r1: .6 }); } } });

  // NAMAZU, el Pez Gato del Terremoto
  foe('namazu', { meta: B({ w: 136, h: 96, gx: 66, gy: 90, head: 62, half: 46, shw: 40 }), stat: { n: 'Namazu, el Pez Gato del Terremoto', hp: 175, atk: 18, def: 16, spd: 8, sk: [['Terremoto', .7, 'spore'], ['Coletazo', 1.15, 'claw'], ['Tragar', 1.25, 'leap']], fcol: ['#d8c0a0', '#6a5a4a'] },
    seal: { w: ['palabra', 'golpe'], s: ['dist', 'magia'], nombre: 'Ōnamazu, el que duerme bajo la piedra clave' },
    paint: (p, q, X, G) => { const R = { sk: kr('#267d98', .31), bel: kr('#d8d0b8', .35), dk: kr('#34404c', .4), wh: ramp('#e8e0c8'), st: ramp('#8a8a8a'), rope: ramp('#e8d0a0') }; const b = q.bob, l = (q.lean || 0) * 1.3, tw = sw(q, 4);
      p.cap(X - 30, G - 22 + b, X - 50, G - 26 + b + tw, 10, R.sk, { r1: 4 }); p.poly([[X - 50, G - 26 + b + tw], [X - 64, G - 42 + b + tw], [X - 60, G - 26 + b + tw], [X - 64, G - 10 + b + tw]], R.dk);
      p.ell(X + l * .3, G - 24 + b, 40, 22, R.sk); p.ell(X + 6 + l * .3, G - 10 + b, 32, 9, R.bel, { clip: (x, y) => y > G - 14 + b });
      for (let j = 0; j < 2; j++) for (let k = 0; k < 7; k++) {
        const u = X - 27 + j * 4 + k * 7, v = G - 29 + j * 5 + b;
        p.line(u - 3, v, u, v + 2, R.dk[1]); p.line(u, v + 2, u + 3, v, R.dk[1]);
        p.line(u - 2, v, u, v + 1, R.sk[4]);
      }
      p.cap(X + 11, G - 26 + b, X - 3, G - 21 + b + sw(q, 3), 6, R.dk, { r1: 3 });
      for (const d of [-1, 0, 1]) p.line(X + 10, G - 26 + b, X - 3, G - 21 + b + sw(q, 3) + d * 3, hielo);
      p.poly([[X - 22, G - 44 + b], [X - 8, G - 54 + b + tw * .5], [X + 6, G - 46 + b]], R.dk); // aleta
      p.poly([[X - 4, G - 8 + b], [X + 6, G + 0], [X + 10, G - 8 + b]], R.dk);
      greca(p, X - 18, G - 36 + b, 6, hielo);
      // piedra clave (kaname-ishi) atada con shimenawa sobre el lomo
      p.ell(X - 14, G - 50 + b, 10, 8, R.st); p.line(X - 24, G - 48 + b, X - 4, G - 48 + b, R.rope[3]); for (let k = 0; k < 3; k++) p.rr(X - 18 + k * 4, G - 47 + b, 2, 5, 0, WHITE, { flat: 1 });
      // cabeza ancha y bigotes largos
      const hx = X + 32 + l, hy = G - 22 + b; p.ell(hx, hy, 16, 14, R.sk); iris(p, hx + 4, hy - 5, 5, q, oro);
      joya(p, X - 14, G - 51 + b, hielo, 4);
      p.line(hx - 5, hy - 1, hx - 2, hy, R.wh[4]); p.line(hx - 6, hy + 2, hx - 3, hy + 3, R.wh[4]);
      const op = atk(q) || q.an === 'wind' ? 6 : 2; p.rr(hx + 2, hy + 2, 15, op, 3, MOUTH, { flat: 1 }); p.line(hx + 2, hy + 2, hx + 16, hy + 2, R.wh[1]);
      for (const [sd, L] of [[-1, 30], [1, 26]]) { let x = hx + 12, y = hy + (sd > 0 ? 4 : 0); for (let j = 0; j < 10; j++) { const nx = x + (j < 6 ? 2.2 : -1), ny = y + Math.sin(j * .7 + (q.sway || 0) + sd) * 2.2 + sd * (j * .26); p.line(x, y, nx, ny, R.dk[3]); p.line(x, y + 1, nx, ny + 1, R.dk[1]); x = nx; y = ny; } } } });

  // KAGAMI, el Zorro de Nueve Espejos
  foe('kagami', { meta: B({ w: 124, h: 110, gx: 56, gy: 104, head: 78, half: 36, shw: 26, glow: [160, 230, 255] }), stat: { n: 'Kagami, el Zorro de Nueve Espejos', hp: 145, atk: 17, def: 12, spd: 16, sk: [['Nueve Reflejos', .6, 'spore'], ['Fuego Azul', 1.05, 'spore'], ['Mordisco', 1.15, 'leap']], fcol: ['#a8e8ff', '#ffffff'] },
    seal: { w: ['golpe', 'palabra'], s: ['magia', 'dist'], nombre: 'Kagami, el que guardaba el espejo de la novia' },
    paint: (p, q, X, G) => { const T = ['#9ae0ff', .2]; const R = { fur: ramp('#f2f4fa', T), belly: ramp('#ffffff', T), spot: ramp('#3a8ad8'), nose: ramp('#2a3050'), tail: ramp('#e8f4ff', T), mirage: ramp('#9ad8ff'), gold: ramp('#f0c04a'), mir: [190, 235, 255] }; const ph = sw(q, 1.4);
      // nueve espejos en abanico detrás
      for (let k = 0; k < 9; k++) { const a = -2.9 + k * .29 + ph * .06; const mx = X - 2 + Math.cos(a) * 44, my = G - 48 + Math.sin(a) * 38; p.ell(mx, my, 6, 6, R.gold); p.ell(mx, my, 4.2, 4.2, R.mir, { flat: 1 }); p.line(mx - 3, my + 1, mx + 1, my - 3, WHITE, 2);
        p.line(mx, my + 3, mx + 3, my, R.spot[4]);
        destello(p, mx - 3, my - 4, GLOW2, Math.cos((q.sway || 0) - k * .65));
        if (k % 2 === 0) cordon(p, mx, my + 5, R.spot, 3, sw(q, 1.5)); }
      E.paintCat4(p, q, X + 1, G, { R, S: 1.7, ear: 12, snout: 4.4, eye: [120, 220, 255],
        tails: (p, q, X, G, b, tw) => { for (let k = 0; k < 9; k++) { const a = -1.9 - k * .24 + Math.sin((q.sway || 0) + k) * .08 - q.gesto * .18; const tx = X - 22 + Math.cos(a) * 26, ty = G - 32 + b + Math.sin(a) * 26; p.cap(X - 20, G - 30 + b, tx, ty, 4, k % 2 ? R.mirage : R.tail, { r1: 4 });
            p.line(X - 23, G - 32 + b, tx, ty, R.spot[4]);
            p.ell(tx + Math.cos(a) * 3, ty + Math.sin(a) * 3, 2.7, 2.7, R.mirage); } },
        mask: (p, hx, hy) => { p.line(hx - 4, hy - 7, hx + 1, hy - 10, R.spot[3]); p.line(hx + 7, hy - 6, hx + 9, hy - 1, R.spot[3]); p.ell(hx - 2, hy - 2, 1.4, 1.4, ramp('#e04a8a')[3], { flat: 1 }); },
        extra: (p, q, X, G, hx, hy) => { // fuego zorro azul flotando
          p.ell(hx + 3, hy - 2, 4, 4, R.fur);
          iris(p, hx + 3, hy - 2, 3.5, q, hielo);
          p.line(hx - 11, hy + 8, hx - 3, hy + 14, [217, 45, 73], 3);
          joya(p, hx - 4, hy + 13, oro, 4);
          cordon(p, hx - 4, hy + 16, ramp('#db3156'), 4, sw(q, 2));
          for (let j = 0; j < 3; j++) p.line(X - 10 + j * 5, G - 32 + q.bob, X - 8 + j * 5, G - 26 + q.bob, R.spot[3], 2);
          for (let k = 0; k < 2; k++) { const fx = hx + 11 + k * 7, fy = hy - 16 - k * 6 + Math.sin((q.sway || 0) + k * 2) * 2; p.ell(fx, fy, 3.4, 4.4, ramp('#5ab8ff')); p.ell(fx, fy + 1, 1.6, 2.2, [230, 250, 255], { flat: 1 }); p.set(fx, fy - 6, ramp('#5ab8ff')[3]); } } }); } });

  // NUE, la Quimera del Trueno (cara de mono, cuerpo de tanuki, patas de tigre, cola de serpiente)
  foe('nue', { meta: B({ w: 128, h: 116, gx: 60, gy: 110, head: 82, half: 38, shw: 30 }), stat: { n: 'Nue, la Quimera del Trueno', hp: 165, atk: 20, def: 14, spd: 14, sk: [['Trueno Negro', .7, 'spore'], ['Zarpa de Tigre', 1.15, 'claw'], ['Mordida de Serpiente', 1.2, 'leap']], fcol: ['#fff27a', '#3a2a5a'] },
    seal: { w: ['dist', 'palabra'], s: ['magia', 'golpe'], nombre: 'Nue, la que lloraba de noche en el palacio' },
    paint: (p, q, X, G) => { const R = { cloud: ramp('#3a3050', [KAGE, .2]), fur: ramp('#8a6a4a', [KAGE, .3]), tig: ramp('#e8a030', [KAGE, .25]), str: ramp('#2a1a20'), mon: ramp('#c86a5a', [KAGE, .15]), monf: ramp('#6a4a3a'), snk: ramp('#4a8a4a', [KAGE, .3]), bolt: [255, 245, 150] }; const b = q.bob * 1.4, l = (q.lean || 0) * 1.3, s = q.step || 0;
      // nube negra con rayos bajo los pies
      for (let k = 0; k < 7; k++) p.ell(X - 30 + k * 10, G - 8 + Math.sin(k + (q.sway || 0)) * 2, 10, 6, R.cloud);
      if (q.aire > .3 || atk(q)) { let x = X - 20, y = G - 8; for (let k = 0; k < 4; k++) { const nx = x + (k % 2 ? 4 : -3), ny = y + 1.8; p.line(x, y, nx, ny, R.bolt); x = nx; y = ny; } }
      // cola de serpiente
      let tx = X - 21, ty = G - 40 + b; for (let k = 0; k < 8; k++) { const a = -2.6 + Math.sin(k * .8 + (q.sway || 0)) * .5; const nx = tx + Math.cos(a) * 3.8, ny = ty + Math.sin(a) * 4; p.cap(tx, ty, nx, ny, 3 - k * .15, R.snk); tx = nx; ty = ny; } p.ell(tx - 2, ty - 2, 4.5, 3.4, R.snk); geye(p, tx - 5, ty - 4, q, 2, 1, [255, 80, 80]); p.line(tx - 8, ty - 1, tx - 11, ty - 1, [230, 60, 80]);
      // patas de tigre
      const legT = (x0, x1) => { p.cap(x0, G - 30 + b, x1, G - 12, 5, R.tig); for (let k = 0; k < 3; k++) p.line(x0 + (x1 - x0) * (k + 1) / 4 - 4, G - 26 + b + k * 5, x0 + (x1 - x0) * (k + 1) / 4 + 4, G - 25 + b + k * 5, R.str[2]); p.ell(x1, G - 11, 5.5, 3.4, R.tig); };
      legT(X - 16, X - 18 - s * 4);
      // cuerpo de tanuki
      p.ell(X + l * .3, G - 40 + b, 24, 17, R.fur); p.ell(X + 6 + l * .3, G - 32 + b, 14, 9, ramp('#d8c0a0', [KAGE, .3]));
      legT(X + 14 + l * .4, X + 16 + s * 4); legT(X - 4, X - 6 + s * 4);
      for (let k = 0; k < 6; k++) {
        const x = X - 21 + k * 6, y = G - 51 + Math.abs(3 - k) + b;
        p.poly([[x - 3, y + 1], [x - 9, y - 12 + sw(q, 2)], [x + 4, y], [x + 1, y + 8]], k % 2 ? R.tig : R.monf);
        p.line(x - 2, y, x - 7, y - 9 + sw(q, 2), R.bolt);
      }
      const ux = X - 8 + l * .3, uy = G - 42 + b;
      p.line(ux - 7, uy, ux + 4, uy - 5, R.str[0], 3);
      p.line(ux + 4, uy - 5, ux, uy + 2, R.str[0], 3);
      p.line(ux, uy + 2, ux + 11, uy - 1, R.str[0], 3);
      p.line(ux - 7, uy, ux + 4, uy - 5, R.bolt);
      p.line(ux + 4, uy - 5, ux, uy + 2, R.bolt);
      p.line(ux, uy + 2, ux + 11, uy - 1, R.bolt);
      destello(p, ux + 11, uy - 1, R.bolt, q.aire);
      // cabeza de mono rojo
      const hx = X + 24 + l, hy = G - 60 + b - q.gesto * 3; p.ell(hx - 2, hy, 13, 12, R.monf); p.ell(hx + 2, hy + 1, 9, 9, R.mon);
      p.ell(hx - 12, hy, 3.4, 4, R.mon);
      iris(p, hx, hy - 1, 3, q, oro); iris(p, hx + 7, hy - 1, 2.5, q, oro); p.line(hx - 2, hy - 6, hx + 2, hy - 5, R.monf[0]); p.line(hx + 4, hy - 5, hx + 8, hy - 6, R.monf[0]);
      fangs(p, hx, hy + 4, 8, atk(q) || q.an === 'wind' ? 3 : 0); p.set(hx + 3, hy + 1, R.mon[0]); } });

  // UMIBŌZU, el Monje del Mar Profundo
  foe('umibozu', { meta: B({ w: 136, h: 130, gx: 66, gy: 124, head: 110, half: 42, shw: 0 }), stat: { n: 'Umibōzu, el Monje del Mar Profundo', hp: 190, atk: 19, def: 15, spd: 9, sk: [['Ola Negra', .7, 'spore'], ['Manotazo', 1.2, 'claw'], ['Hundir', 1.15, 'leap']], fcol: ['#8ad0ff', '#1a3a6a'] },
    seal: { w: ['magia', 'palabra'], s: ['golpe', 'dist'], nombre: 'Umi-no-oshō, el que buscaba su cucharón' },
    paint: (p, q, X, G) => { const R = { sk: ramp('#1e2a44', ['#000010', .2]), lt: ramp('#3a5a8a'), wave: ramp('#2a7ac8', [KAGE, .2]), foam: ramp('#e8f4ff'), eye: [255, 250, 210] }; const b = q.bob * 2, l = (q.lean || 0) * 1.2, T = q.sway || 0;
      // cuerpo-cúpula que sale del agua
      p.ell(X + l * .5, G - 58 + b, 40, 58, R.sk, { clip: (x, y) => y < G - 14 });
      for (let k = 0; k < 7; k++) p.line(X - 30 + k * 10 + l * .5, G - 14, X - 24 + k * 8 + l * .3, G - 86 + b + Math.abs(k - 3) * 6, R.sk[1]);
      // brazos que salen del agua
      const a = q.arm ?? (.8 + q.aire * .13 - q.gesto * .55); for (const [sd, aa] of [[-1, 2.3 - sw(q, .13)], [1, a]]) { const sx = X + sd * 32 + l * .5, sy = G - 44 + b; const ex = sx + Math.cos(aa) * 24, ey = sy + Math.sin(aa) * 20; p.cap(sx, sy, ex, ey, 7, R.sk, { r1: 5 }); for (let k = -1; k <= 2; k++) p.cap(ex, ey, ex + Math.cos(aa + k * .35) * 8, ey + Math.sin(aa + k * .35) * 8, 2.2, R.sk, { r1: 1.2 }); }
      // ojos enormes y boca
      const hx = X + 8 + l, hy = G - 84 + b;
      for (const d of [-1, 1]) {
        iris(p, hx + d * 10, hy, 7, q, R.eye);
        p.line(hx + d * 6, hy - 10, hx + d * 17, hy - 15, R.wave[3], 2);
        for (let j = 0; j < 3; j++) p.line(hx + d * (18 + j * 3), hy + 5, hx + d * (16 + j * 3), hy + 9, hielo);
      }
      for (let i = 0; i < 11; i++) {
        const a = .18 + i * .278;
        p.ell(X + l + Math.cos(a) * 32, hy + 14 + Math.sin(a) * 17, 4, 4, R.wave);
        p.set(X + l - 1 + Math.cos(a) * 32, hy + 13 + Math.sin(a) * 17, WHITE);
      }
      if (atk(q) || q.an === 'wind') p.ell(hx, hy + 18, 7, 5, MOUTH, { flat: 1 }); else p.line(hx - 4, hy + 16, hx + 4, hy + 16, R.lt[1]);
      joya(p, X + l + 5, hy + 34, oro, 6);
      for (let i = 0; i < 2; i++) greca(p, hx - 26 + i * 4, hy + 44 + i * 7, 8 - i, hielo);
      // olas al frente con espuma
      for (let x = X - 64; x < X + 64; x++) { const wy = G - 16 + Math.sin(x * .18 + T) * 3 + Math.sin(x * .07) * 2; for (let y = Math.floor(wy); y < G + 4; y++) p.set(x, y, y - wy < 1.5 ? R.foam[3] : y - wy < 4 ? R.wave[3] : R.wave[1]); if (hash(x, 5) > .8) p.set(x, wy - 1, R.foam[4]); }
      for (let j = 0; j < 5; j++) {
        const x = X - 56 + j * 24, y = G - 9 + Math.sin(T + j) * 2;
        p.line(x, y, x + 9, y + 2, R.wave[3], 2); p.line(x + 9, y + 2, x + 18, y - 1, R.wave[4]);
        p.line(x + 4, y + 7, x + 11, y + 5, R.wave[2]);
      }
      // cucharón (hishaku) flotando
      p.line(X + 44, G - 20 + sw(q, 2), X + 54, G - 32 + sw(q, 3), ramp('#b08a5a')[3], 2); p.ell(X + 42, G - 18 + sw(q, 2), 4, 2.6, ramp('#b08a5a')); } });

  // YUKI-ONNA, la Dama de la Nieve
  foe('yukionna', { meta: B({ w: 100, h: 110, gx: 48, gy: 104, head: 80, half: 24, shw: 14, glow: [170, 220, 255] }), stat: { n: 'Yuki-onna, la Dama de la Nieve', hp: 150, atk: 17, def: 13, spd: 15, sk: [['Aliento Helado', .7, 'spore'], ['Ventisca', .65, 'spore'], ['Abrazo de Hielo', 1.2, 'leap']], fcol: ['#ffffff', '#9ad8ff'] },
    seal: { w: ['magia', 'golpe'], s: ['dist', 'palabra'], nombre: 'Oyuki, la que esperaba la primavera' },
    paint: (p, q, X, G) => { const R = { kim: ramp('#eef4fa', ['#9ab8e8', .15]), lt: ramp('#c8dcf0'), obi: ramp('#4771c2'), sk: ramp('#dfeaf6'), hair: ramp('#1e1a30'), lip: [120, 160, 230], ice: [200, 240, 255] }; const b = q.bob, l = (q.lean || 0) * 1.1, T = q.sway || 0;
      // kimono largo que flota sin pies
      p.poly([[X - 10 + l * .6, G - 58 + b], [X + 10 + l * .6, G - 58 + b], [X + 16, G - 6], [X + 10 + Math.sin(T) * 2, G - 2], [X - 2, G - 4], [X - 14 + Math.sin(T + 1) * 2, G - 2], [X - 18, G - 8]], R.kim);
      p.line(X - 1 + l * .6, G - 58 + b, X + 6, G - 8, R.lt[1]); for (let k = 0; k < 6; k++) { const sx = X - 10 + hash(k, 3) * 22, sy = G - 40 + hash(k, 4) * 30; p.set(sx, sy, R.obi[3]); p.set(sx + 1, sy, R.obi[4]); p.set(sx, sy + 1, R.obi[4]); }
      p.rr(X - 10 + l * .5, G - 44 + b, 20, 6, 1, R.obi); p.line(X - 10 + l * .5, G - 41 + b, X + 9 + l * .5, G - 41 + b, R.obi[4]);
      const v = G - 42 + b;
      p.poly([[X - 8, v + 4], [X, v + 4], [X + 12, G - 9], [X + 5, G - 7]], R.lt);
      p.line(X - 6, v + 4, X + 7, G - 8, R.obi[3], 2);
      for (let j = 0; j < 3; j++) joya(p, X + 4 - j * 6, G - 12 - j * 7, hielo, 3);
      greca(p, X - 13, G - 8, 4, R.obi[2]);
      // mangas largas
      p.poly([[X - 8 + l, G - 56 + b], [X - 16 + l, G - 30 + b], [X - 22 + l, G - 26 + b + Math.sin(T) * 2], [X - 12 + l, G - 50 + b]], R.kim);
      // pelo larguísimo
      const hx = X + 2 + l, hy = G - 66 + b; p.poly([[hx - 9, hy - 6], [hx + 4, hy - 9], [hx + 2, hy + 6], [hx - 4, hy + 30], [hx - 12 + Math.sin(T) * 3, hy + 46], [hx - 16 + Math.sin(T) * 3, hy + 30], [hx - 12, hy + 4]], R.hair);
      p.ell(hx + 1, hy, 7.5, 8.5, R.sk); p.ell(hx - 2, hy - 4, 8, 6, R.hair, { clip: (x, y) => y < hy - 3 + (x - hx) * .4 || x < hx - 5 });
      p.line(hx - 10, hy - 3, hx - 11 + sw(q, 2), hy + 20, R.obi[2]);
      p.line(hx - 8, hy + 2, hx - 12 + sw(q, 2), hy + 32, R.obi[3]);
      p.line(hx - 12, hy - 7, hx - 3, hy - 2, oro);
      cordon(p, hx - 10, hy - 5, R.obi, 6, sw(q, 1.5));
      if (cerrado(q)) {
        p.line(hx - 1, hy, hx + 2, hy + 1, R.hair[2]);
        p.line(hx + 5, hy + 1, hx + 8, hy, R.hair[2]);
      } else for (const x of [hx + 1, hx + 6]) {
        p.line(x - 2, hy - 2, x + 1, hy - 2, R.hair[2]);
        p.rr(x - 1, hy - 2, 3, 5, 1, R.hair);
        p.set(x - 1, hy - 1, WHITE); p.line(x, hy + 1, x + 1, hy + 1, R.obi[4]);
      }
      p.set(hx + 5, hy + 5, R.lip); p.set(hx + 6, hy + 5, R.lip);
      joya(p, hx - 6, hy - 4, hielo, 3);
      greca(p, hx - 8, hy + 29, 3, hielo);
      // aliento helado y copos
      if (atk(q) || q.an === 'wind' || q.an === 'cast') for (let k = 0; k < 6; k++) p.ell(hx + 12 + k * 4, hy + 4 + Math.sin(k + T) * 2, 2.4 - k * .2, 2 - k * .2, R.lt);
      for (let k = 0; k < 8; k++) { const fx = X - 30 + hash(k, 11) * 60 + Math.sin(T + k) * 3, fy = G - 90 + hash(k, 12) * 80 + Math.cos(T + k) * 3; p.set(fx, fy, R.ice); p.set(fx - 1, fy, R.lt[3]); p.set(fx + 1, fy, R.lt[3]); p.set(fx, fy - 1, R.lt[3]); p.set(fx, fy + 1, R.lt[3]); }
      // mano estirada
      const a = q.arm ?? (.62 + sw(q, .12) - q.gesto * 1.14);
      const x = X + 12 + l + Math.cos(a) * 16, y = G - 50 + b + Math.sin(a) * 14;
      p.poly([[hx + 4, hy + 10], [x, y - 3], [x - 2, y + 17], [x - 10, y + 14], [hx + 5, hy + 16]], R.kim);
      p.line(x - 1, y - 3, x - 3, y + 16, R.obi[3], 2);
      p.line(x - 4, y - 3, x - 6, y + 14, R.obi[4]);
      p.ell(x + 1, y, 3, 2, R.sk); p.line(x + 2, y - 1, x + 5, y - 2, R.sk[4]);
      if (q.gesto > .22 || q.an === 'cast') joya(p, x + 5, y - 7, hielo, 3);
    } });

  // YAMATA NO OROCHI (8 cabezas)
  foe('orochi', { meta: B({ w: 170, h: 150, gx: 84, gy: 144, head: 124, half: 52, shw: 46 }), stat: { n: 'Yamata no Orochi', hp: 220, atk: 23, def: 17, spd: 13, sk: [['Ocho Mordidas', .4, 'claw'], ['Aliento de Sake', .75, 'spore'], ['Embestida', 1.25, 'leap']], fcol: ['#ffb0c0', '#6a2a4a'] },
    seal: { w: ['corte', 'palabra'], s: ['golpe', 'magia'], nombre: 'Orochi, el río de los ocho valles' },
    paint: (p, q, X, G) => { const R = { sc: ramp('#a83454', [KAGE, .12]), bel: ramp('#e8c890'), dk: ramp('#3a1420'), eye: [255, 60, 60], moss: ramp('#4a6a3a'), sake: ramp('#c89a5a') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.3, T = q.sway || 0;
      // cuerpo con musgo y árboles en el lomo (la leyenda)
      p.ell(X - 6, G - 22 + b, 52, 20, R.sc); for (let k = 0; k < 8; k++) p.ell(X - 46 + k * 12, G - 38 + b + Math.abs(k - 4), 6, 4, R.moss);
      for (let k = 0; k < 3; k++) { const tx = X - 30 + k * 24; p.line(tx, G - 40 + b, tx, G - 50 + b, ramp('#5a3a2a')[2]); p.ell(tx, G - 54 + b, 4, 5, ramp('#3a6a3a')); }
      p.ell(X - 2, G - 10 + b, 42, 7, R.bel, { clip: (x, y) => y > G - 12 + b });
      // tinajas de sake (las que lo emborracharon)
      p.rr(X + 46, G - 16, 14, 16, 4, R.sake); p.rr(X + 45, G - 18, 16, 3, 1, ramp('#2a2a3a'));
      p.line(X + 47, G - 12, X + 58, G - 12, MOUTH); p.line(X + 47, G - 4, X + 58, G - 4, MOUTH);
      joya(p, X + 52, G - 8, oro, 3);
      for (let i = 0; i < 10; i++) {
        const x = X - 42 + i * 9, y = G - 22 + b + (i % 2) * 3;
        p.line(x - 5, y, x, y + 4, R.dk[1], 2); p.line(x, y + 4, x + 5, y, R.dk[1], 2);
        p.line(x - 4, y - 1, x, y + 2, R.sc[4]);
      }
      // ocho cuellos con cabeza, de atrás a adelante
      const heads = [[-63, -78], [-41, -104], [-18, -121], [7, -130], [32, -109], [52, -87], [63, -60], [30, -65]];
      heads.forEach(([hx0, hy0], k) => { const x0 = X - 36 + k * 10, y0 = G - 30 + b; const hx = X + hx0 * .9 + Math.sin(T + k * 1.3) * 3 + l * (k / 8) + q.gesto * (k === 7 ? 6 : 1), hy = G + hy0 * .9 + b + Math.cos(T + k) * 2 - q.gesto * (k === 7 ? 7 : 2); const mx = (x0 + hx) / 2 + Math.sin(k) * 8, my = (y0 + hy) / 2 + 8;
        const N = 8; for (let j = 0; j < N; j++) { const t0 = j / N, t1 = (j + 1) / N; const bz = (t) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * hx, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * hy]; const [ax, ay] = bz(t0), [bx, by] = bz(t1); p.cap(ax, ay, bx, by, 5.2 - t0 * 1.4, k < 7 && k % 2 ? R.dk : R.sc);
          p.line(ax + 2, ay + 2, bx + 2, by, R.bel[j % 2 ? 2 : 3], 2);
          if (j % 2) p.cap(ax - 2, ay, ax - 7, ay - 4, 2.1, R.sc, { r1: .5 });
        }
        const op = (atk(q) || q.an === 'wind') && k % 3 === 0 ? 4 : 1 + (k === 7 ? Math.round(q.gesto * 3) : 0); p.ell(hx, hy, 7.5, 6, R.sc); p.cap(hx + 3, hy + 1, hx + 10, hy + 2, 3.6, R.sc, { r1: 2.8 }); p.rr(hx + 4, hy + 2, 7, op, 1, MOUTH, { flat: 1 });
        joya(p, hx - 3, hy, k % 2 ? oro : lila, 3);
        p.cap(hx - 3, hy - 4, hx - 9, hy - 10, 1.7, R.bel, { r1: .5 });
        p.cap(hx, hy - 4, hx - 3, hy - 11, 1.6, R.bel, { r1: .5 });
        iris(p, hx + 3, hy - 2, 2.5, q, k % 2 ? GLOW : [255, 145, 105]);
        p.line(hx + 1, hy - 5, hx + 5, hy - 4, R.dk[0]);
        p.set(hx + 9, hy + 1, R.dk[0]); p.set(hx + 7, hy + 2, WHITE);
        if (op > 1) p.line(hx + 7, hy + 3, hx + 12, hy + 4, R.eye);
      });
    } });
})();
