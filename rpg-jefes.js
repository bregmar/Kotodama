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
  // Mechones, nervaduras y espinas. El pliegue oscuro recorre la curva
  // por debajo del lomo. Al cambiar el extremo, ambos planos giran juntos.
  const penacho = (p, x, y, dx, dy, radio, curva, R) => {
    const n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    const pt = (t, w) => [x + dx * t + nx * w, y + dy * t + ny * w];
    const raiz = pt(0, 0), punta = pt(1, 0), centro = pt(.55, curva);
    const lado = ny < 0 ? 1 : -1;
    const lomo = pt(.45, curva + radio * lado);
    p.poly([raiz, lomo, punta, pt(.56, curva - radio * lado), pt(.1, -radio * lado)], R[0], { flat: 1 });
    p.poly([raiz, lomo, punta, centro, pt(.16, -radio * .5 * lado)], R[3], { flat: 1 });
    p.line(...pt(.22, curva * .5 + radio * lado * .5), ...lomo, R[4]);
    p.line(...centro, ...punta, R[2]);
  };
  const laca = ramp('#e7385b'), bronce = ramp('#ffad35'), marfil = ramp('#fff1cc');
  const jade = ramp('#36c3ac'), tinta = ramp('#332158'), bruma = ramp('#8872d9');
  // Sombra interior y párpado de las criaturas de frente.
  const ceja = (p, x, y, lado, R, q) => {
    const h = q.face === 4 || atk(q) ? 2 : 0;
    p.poly([[x - lado * 4, y - 2 + h], [x + lado * 4, y - 5], [x + lado * 8, y - 9],
      [x + lado * 3, y - 8], [x - lado * 4, y - 5 + h]], R);
    p.line(x - lado * 4, y - 2 + h, x + lado * 4, y - 5, MOUTH);
  };
  // Espirales de las tallas. Se abren al extremo del mechón.
  const bucle = (p, x, y, R, d, radio) => {
    p.ell(x, y, radio + 1, radio + 1, R[0], { flat: 1 });
    p.ell(x, y - 1, radio, radio, R);
    let u = x, v = y;
    for (let k = 1; k <= 17; k++) {
      const a = k * .39 + .8, r = k * radio / 17;
      const tx = x + d * Math.cos(a) * r, ty = y + Math.sin(a) * r;
      p.line(u, v, tx, ty, k < 12 ? R[1] : R[4]);
      u = tx; v = ty;
    }
  };

  // ------------------------------------------------------------------ CAP 2 · REY BROTE
  foe('reybrote', { meta: B({ head: 84, half: 34 }), stat: { n: 'Rey Brote', hp: 160, atk: 18, def: 11, spd: 9, sk: [['Raíz Devoradora', 1.15, 'claw'], ['Lluvia de Semillas', .65, 'spore'], ['Gran Mordisco', 1.3, 'leap']], fcol: ['#d8ff8a', '#4a8a3a'] },
    seal: { w: ['corte', 'magia'], s: ['dist', 'golpe'], nombre: 'Mebuki-ō, el que cuidaba el primer cedro' },
    paint: (p, q, X, G) => { const R = { bulb: kr('#5abe56', .18), dk: kr('#167664', .2), leaf: kr('#a0df4d', .16), root: kr('#b46545', .23), gold: ramp('#f0c04a'), pink: ramp('#ff8ab8', [KAGE, .2]), red: ramp('#e04a5a') }; const b = Math.round(q.bob * 1.25) + q.sq, l = (q.lean || 0) * 1.6, s = q.step || 0;
      // raíces-patas gruesas
      for (const [dx, k] of [[-20, -1], [-9, 1], [6, -1], [18, 1]]) { p.cap(X + dx * .7 + l * .3, G - 20 + b, X + dx + s * 5 * k, G - 6, 4, R.root, { r1: 3 }); p.cap(X + dx + s * 5 * k, G - 6, X + dx + s * 5 * k + 4 * k, G - 1, 3, R.root, { r1: 1.4 }); }
      const cx = X + l * .6, cy = G - 40 + b;
      // Volante de hojas grandes y brazo leñoso que asoma entre ellas.
      for (const d of [-1, 1]) for (let j = 0; j < 3; j++) {
        penacho(p, cx + d * 19, cy - 11 + j * 7, d * (24 + sw(q, 2) + j * 2),
          -18 + j * 16 + q.gesto * d * 4, 7, -7 * d, j === 1 ? jade : R.dk);
      }
      p.cap(cx - 22, cy + 1, cx - 34, cy + 12, 5, R.root, { r1: 3 });
      for (let k = 0; k < 3; k++)
        penacho(p, cx - 33, cy + 10, -16 + k * 5, 7 + k * 4 + sw(q, 2), 2, 3, R.root);
      // La luz sigue los lóbulos del bulbo, sin rayas sobre el rostro.
      p.ell(cx, cy, 29 - q.sq, 25 + q.sq * .6, R.dk);
      for (let j = -2; j < 2; j++) {
        const x = cx + j * 8, y = cy - 2 + Math.abs(j);
        p.ell(x, y, 11, 21 - Math.abs(j), R.bulb);
        p.line(x - 7, y - 10, x - 5, y - 14, R.leaf[4], 2);
      }
      p.ell(cx + 9, cy + 1, 18, 15, R.bulb);
      for (let j = 0; j < 3; j++) p.ell(cx - 18 + j * 3, cy - 4 + (j % 2) * 5, 2, 2, R.leaf);
      // Hojas inferiores del cáliz, con un borde doblado hacia la luz.
      for (let j = -2; j <= 2; j++) {
        const x = cx + j * 10, y = cy + 13 - Math.abs(j) * 2;
        const tx = x + j * 3 + sw(q, 1.3), ty = y + 15 - Math.abs(j) * 2;
        p.poly([[x - 8, y], [x + 1, y + 3], [x + 7, y - 1], [tx, ty]], j % 2 ? R.dk : R.leaf);
        p.line(x - 7, y, x, y + 4, R.leaf[4]); p.line(x, y + 4, tx, ty - 1, R.dk[1]);
      }
      // Flor de loto abierta en tres planos, con hojas en contraluz.
      for (const d of [-1, 1]) {
        penacho(p, cx, cy - 15, d * 35, -23 + sw(q, 3), 8, -7 * d, R.leaf);
        penacho(p, cx, cy - 18, d * 27, -30 - sw(q, 2), 6, 4 * d, R.dk);
        for (let j = 0; j < 3; j++) {
          const a = d * (.16 + j * .47 + q.gesto * .21) + sw(q, .06);
          penacho(p, cx, cy - 17, Math.sin(a) * 29, -Math.cos(a) * 34, 8, 2 * d, R.pink);
        }
      }
      for (let k = -2; k <= 2; k++) {
        const y = cy - 31 + Math.abs(k) * 2;
        p.cap(cx, cy - 20, cx + k * 5, y, 3, R.red, { r1: 2 });
        p.ell(cx + k * 5, y, 2.5, 2.5, R.gold);
      }
      joya(p, cx + 7, cy - 20, oro, 5);
      greca(p, cx - 13, cy - 17, 6, R.leaf[4]);
      // ojos y boca enorme
      const ey = cy - 8;
      for (const d of [-1, 1]) {
        const x = cx + 9 + d * 7;
        iris(p, x, ey, 4, q);
        ceja(p, x, ey, d, R.dk, q);
        p.line(x - 2, ey + 6, x + 2, ey + 6, R.pink[3]);
      }
      const op = atk(q) || q.an === 'wind' ? 12 : 7 + Math.round(q.gesto * 3);
      p.rr(cx - 4, cy, 27, op + 2, 4, R.dk);
      p.rr(cx - 3, cy + 1, 26, op, 4, MOUTH, { flat: 1 });
      p.ell(cx + 10, cy + op - 1, 7, 2, R.pink);
      for (let j = 0; j < 5; j++) {
        const x = cx - 2 + j * 5;
        p.poly([[x,cy+1],[x+4,cy+1],[x+2,cy+(j%4?4:7)]], WHITE, { flat: 1 });
      }
      // brazo-raíz de adelante con garras
      const a = q.arm ?? (.74 + q.aire * .1 - q.gesto * .76); const ex = cx + 26 + Math.cos(a) * 16, ey2 = cy + 2 + Math.sin(a) * 16; p.cap(cx + 22, cy, ex, ey2, 4.4, R.root, { r1: 3 });
      p.ell(ex, ey2, 4, 4, R.dk);
      p.cap(ex - 2, ey2 - 2, ex - 7, ey2 - 8 + sw(q), 2.5, R.leaf, { r1: .4 });
      for (let k = -1; k <= 1; k++)
        penacho(p, ex, ey2, Math.cos(a + k * .5) * 11, Math.sin(a + k * .5) * 11, 2, -2, R.root); } });

  // ------------------------------------------------------------------ CAP 4 · OLVIDRA, la Bestia del Olvido
  foe('olvidra', { meta: B({ w: 130, gx: 62, head: 78, half: 44, shw: 34 }), stat: { n: 'Olvidra, la Bestia del Olvido', hp: 170, atk: 17, def: 12, spd: 9, sk: [['Marea del Olvido', .7, 'spore'], ['Mordisco Hondo', 1.2, 'claw'], ['Niebla', .6, 'spore']], fcol: ['#c8e8ff', '#4a7ab8'] },
    seal: { w: ['dist', 'palabra'], s: ['magia'], nombre: 'Mizuchi, guardiana de los recuerdos del río' },
    paint: (p, q, X, G) => { const R = { sk: kr('#219cb3', .21), bel: kr('#c8e0e8', .4), dk: kr('#2a5070', .45), fin: ramp('#7ae0e0', [KAGE, .3]), gill: ramp('#ff648e'), fog: [200, 220, 240] }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.5, s = q.step || 0;
      const tw = sw(q, 4), base = G - 34 + b + tw;
      p.cap(X - 22, G - 28 + b, X - 42, base, 9, R.sk, { r1: 4 });
      for (const d of [-1, 1]) {
        penacho(p, X - 38, base, -19, 21 * d, 6, 4 * d, R.fin);
        penacho(p, X - 40, base, -19, 10 * d, 4, d, R.sk);
      }
      // patas de atrás
      p.cap(X - 16, G - 22 + b, X - 18 - s * 5, G - 4, 6, R.dk); p.ell(X - 18 - s * 5, G - 3, 7, 3, R.dk);
      // cuerpo de axolote-hipopótamo
      p.ell(X + l * .3, G - 32 + b, 30, 19, R.sk); p.ell(X + 2 + l * .3, G - 22 + b, 24, 8, R.bel, { clip: (x, y) => y > G - 26 + b });
      for (let k = 0; k < 5; k++) {
        const x = X - 22 + k * 7 + l * .3, y = G - 43 + b + Math.abs(3-k) * 2;
        penacho(p, x, y, -11 + tw, -13 - k * 2, 5, -3, k % 2 ? R.sk : R.fin);
      }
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
      const hx = X + 30 + l, hy = G - 38 + b - q.gesto * 3;
      for (let k = 0; k < 4; k++) {
        const a = -1.9 - k * .53 + sw(q, .12) + q.gesto * .2;
        const dx = Math.cos(a) * 24, dy = Math.sin(a) * 25;
        penacho(p, hx - 5, hy, dx, dy, 5, -4, k % 2 ? R.gill : laca);
        p.ell(hx - 5 + dx, hy + dy, 2, 2, R.gill);
      }
      p.ell(hx, hy, 17, 13, R.sk); p.ell(hx + 6, hy + 6, 12, 6, R.bel, { clip: (x, y) => y > hy + 3 });
      for (let j = 0; j < 3; j++)
        penacho(p, hx - 6, hy - 3 + j * 3, -12, j * 2, 2, 1.5, R.gill);
      p.line(hx - 3, hy - 10, hx + 3, hy - 11, hielo, 2);
      // un ojo enorme nublado (olvido) y el otro cerrado
      iris(p, hx + 4, hy - 4, 5, q, hielo);
      if (!cerrado(q)) p.line(hx + 1, hy - 6, hx + 6, hy - 7, R.fog);
      p.line(hx, hy + 2, hx + 3, hy + 2, R.gill[4]);
      p.line(hx + 12, hy - 4, hx + 15, hy - 3, R.dk[0]);
      const op = atk(q) || q.an === 'wind' ? 6 : 1;
      p.rr(hx + 1, hy + 4, 17, op + 1, 2, MOUTH, { flat: 1 });
      for (const j of [4, 13]) p.cap(hx + j, hy + 5, hx + j, hy + 8, 1.7, marfil, {r1:1});
      // burbujas de recuerdos que suben (anillos)
      for (let k = 0; k < 4; k++) { const yy = hy - 18 - ((q.i || 0) * 4 + k * 8) % 32, xx = hx - 10 + k * 7 + sw(q, 2); p.ell(xx, yy, 2.4, 2.4, R.fog, { flat: 1, clip: (x, y) => Math.hypot(x + .5 - xx, y + .5 - yy) > 1.3 }); } } });

  // ------------------------------------------------------------------ CAP 5 · ZUMBIDO, la Reina de las abejas de tinta (enjambre)
  foe('zumbido', { meta: B({ head: 86, half: 34, shw: 16 }), stat: { n: 'Zumbido, la Reina del Enjambre', hp: 150, atk: 18, def: 10, spd: 14, sk: [['Enjambre', .65, 'spore'], ['Aguijón Real', 1.25, 'leap'], ['Tinta que Marea', .6, 'spore']], fcol: ['#8a5ad0', '#f0c04a'] },
    seal: { w: ['dist', 'magia'], s: ['golpe', 'corte'], nombre: 'Mitsu-hime, reina de la miel del santuario' },
    paint: (p, q, X, G) => {
      const x = X - 3 + q.lean, y = G - 54 + q.bob - 4 * q.gesto;
      const embiste = q.an === 'strike';
      const miel = ramp('#f59424'), tinta = ramp('#351b50'), ala = ramp('#6ecafb');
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
      // Dos pares de alas de cristal. Las pequeñas baten con retraso.
      for (const d of [1, -1]) {
        for (let j = 0; j < 2; j++) {
          const dx = d * (16 + j * 4 + aleteo) - 10 - j * 7;
          const dy = -40 + j * 14 + aleteo + d * 2 - j * sw(q, 4) + (atk(q) ? 8 : 0);
          penacho(p, x - 4, y - 4, dx, dy, j ? 7 : 9, d * 5, j ? bruma : ala);
          p.line(x - 4, y - 6, x - 4 + dx * .84, y - 4 + dy * .84, WHITE);
        }
        destello(p, x + d * (16 + aleteo) - 14, y - 44 + aleteo + d * 2, WHITE, d * q.aire);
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
      // Cuello de armiño y nácar de las celdillas.
      for (let j = 0; j < 4; j++) {
        penacho(p, x + 10, y - 8 + j * 5, -13 + j * 2, 3 + j, 4, -2, marfil);
        p.line(x - 31 + j * 4, y - 3 - j, x - 29 + j * 4, y - 4 - j, miel[4]);
      }
      joya(p, x + 6, y + 11, [244, 46, 106], 4);
      if (embiste) {
        p.cap(x + 3, y + 6, x + 18, y + 13, 3, tinta);
        penacho(p, x + 17, y + 13, 27, -5, 5, 2, ala);
        p.line(x + 21, y + 12, x + 42, y + 8, WHITE);
      }
      p.ell(x + 19, y - 4, 15, 13, miel);
      p.ell(x + 22, y + 1, 11, 6, ramp('#ffe09a'));
      iris(p, x + 21, y - 5, 5, q, hielo); iris(p, x + 30, y - 5, 3, q, hielo);
      ceja(p, x + 21, y - 5, -1, tinta, q);
      p.line(x + 28, y - 8, x + 34, y - 11, MOUTH, 2);
      p.line(x + 14, y + 1, x + 18, y + 1, [237, 85, 99], 2);
      fangs(p, x + 24, y + 1, 6, atk(q) ? 3 : 0);
      p.poly([[x + 9, y - 15], [x + 6, y - 26], [x + 14, y - 21], [x + 18, y - 30],
        [x + 22, y - 21], [x + 29, y - 26], [x + 28, y - 15]], miel);
      p.line(x + 9, y - 15, x + 28, y - 15, oro, 2);
      for (const d of [-1, 1]) {
        const u = x + 18 + d * 10;
        p.ell(u, y - 25, 2.5, 2.5, laca);
        p.line(u, y - 22, u - d * 4, y - 17, marfil[4]);
      }
      p.line(x + 10, y - 14, x + 27, y - 14, miel[0]);
      joya(p, x + 18, y - 18, [255, 71, 123], 4);
      destello(p, x + 17, y - 20, WHITE, sw(q));
      enjambre(true);
    } });

  // ------------------------------------------------------------------ CAP 6 · TAMA, la ladrona (nekomata)
  foe('tama', { meta: B({ w: 96, h: 96, gx: 46, gy: 90, head: 64, half: 24, shw: 12 }), stat: { n: 'Tama, la ladrona', hp: 130, atk: 20, def: 10, spd: 19, sk: [['Mil Arañazos', .55, 'claw'], ['Salto de Tejado', 1.15, 'leap'], ['Bomba de Humo', .6, 'spore']], fcol: ['#d8c8f0', '#6a4a9a'] },
    seal: { w: ['golpe', 'palabra'], s: ['dist'], nombre: 'Tama, la gata de Sora' },
    paint: (p, q, X, G) => { const R = { fur: ramp('#b477eb', [KAGE, .1]), lt: ramp('#efe0ff'), cloth: ramp('#2a2440'), scarf: ramp('#e04a6a'), sk: ramp('#f3d0b8'), gold: ramp('#f0c04a') }; const b = q.bob, l = (q.lean || 0) * 1.2, s = q.step || 0;
      // Colas bifurcadas. Las puntas de fuego llevan un retardo distinto.
      for (let k = 0; k < 2; k++) {
        let x = X - 6, y = G - 21 + b;
        for (let j = 1; j <= 9; j++) {
          const a = -3.65 + j * .34 + Math.sin((q.sway || 0) - j * .4 + k) * .18 + k * .48;
          const nx = x + Math.cos(a) * 5.6, ny = y + Math.sin(a) * 5.1;
          p.cap(x, y, nx, ny, 3.3 - j * .15, j % 3 === 0 ? R.cloth : R.fur);
          x = nx; y = ny;
        }
        penacho(p, x, y + 2, 4 + sw(q, 3), -12, 5, -3, k ? bruma : R.scarf);
        p.ell(x, y - 2, 2.4, 3, R.lt);
      }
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
      // Bufanda al viento y bolsa de monedas en la cadera.
      bucle(p, X - 11, G - 24 + b, R.gold, 1, 4.5);
      p.cap(X - 6 + l, G - 35 + b, X + 7 + l, G - 36 + b, 3, R.scarf);
      for (const k of [-1, 1]) penacho(p, X - 3 + l, G - 35 + b, -29 + k * 5, k * 9 + sw(q, 3), 4, k * 3, R.scarf);
      // cabeza de gata
      const hx = X + 2 + l + q.gesto, hy = G - 46 + b; p.poly([[hx - 8, hy - 3], [hx - 9 - q.gesto * 3, hy - 16 + sw(q)], [hx - 1, hy - 7]], R.fur); p.poly([[hx + 2, hy - 7], [hx + 7, hy - 14], [hx + 9, hy - 3]], R.fur); p.poly([[hx - 6, hy - 5], [hx - 6, hy - 11], [hx - 3, hy - 7]], ramp('#ffb0d0'));
      for (const d of [-1, 1]) {
        penacho(p, hx, hy - 3, d * 11 + sw(q, 2), -14 + d * q.gesto * 2, 5, 2 * d, R.fur);
        penacho(p, hx + d * 5, hy - 5, d * 5, -8, 2, 1, R.scarf);
        penacho(p, hx, hy + 5, d * 14, -2, 4, -2 * d, R.lt);
      }
      p.ell(hx, hy, 11, 9, R.fur);
      for (let j = -1; j <= 1; j++) p.line(hx + j * 3 - 1, hy - 8, hx + j * 2, hy - 5, R.cloth[2]); p.ell(hx + 4, hy + 3, 5, 3.4, R.lt);
      joya(p, hx - 4, hy + 10, oro, 3);
      // ojos dorados rasgados
      iris(p, hx + 1, hy - 1, 3, q, oro); iris(p, hx + 8, hy - 1, 2.5, q, oro);
      p.line(hx - 4, hy - 5, hx + 3, hy - 3, MOUTH);
      p.ell(hx - 9, hy + 2, 2, 2.5, R.gold);
      p.line(hx - 6, hy + 2, hx - 3, hy + 2, R.scarf[4]);
      p.set(hx + 6, hy + 2, ramp('#ff8ab0')[3]); p.line(hx + 4, hy + 4, hx + 8, hy + 4, MOUTH); if (q.face === 2 || atk(q)) p.set(hx + 7, hy + 5, WHITE);
      for (const dy of [2, 4]) { p.line(hx + 9, hy + dy, hx + 14, hy + dy - 1 + (dy - 3), R.lt[3]); }
      // garras
      const a = q.arm ?? (.72 - q.gesto * 1.17 + sw(q, .1)); const ex = X + 6 + l + Math.cos(a) * 11, ey = G - 31 + b + Math.sin(a) * 11; p.cap(X + 6 + l, G - 31 + b, ex, ey, 2.6, R.cloth); p.ell(ex, ey, 2.8, 2.8, R.fur);
      for (let k = -1; k <= 1; k++)
        penacho(p, ex, ey + k * 2, atk(q) ? 12 : 8, k * 2 - 3, 1.4, -1, marfil); } });

  // ------------------------------------------------------------------ CAP 6 · ENREDO, el Dragón de las Frases (hilos rojos y ofuda)
  foe('enredo', { meta: B({ w: 136, h: 124, gx: 64, gy: 118, head: 96, half: 38, shw: 24 }), stat: { n: 'Enredo, el Dragón de las Frases', hp: 155, atk: 19, def: 11, spd: 12, sk: [['Gran Maraña', .7, 'spore'], ['Mordida de Hilo', 1.2, 'leap'], ['Latigazo', 1, 'claw']], fcol: ['#ff6a6a', '#fff0c8'] },
    seal: { w: ['corte', 'dist'], s: ['magia'], nombre: 'Kotoito, el hilo que unía las palabras' },
    paint: (p, q, X, G) => { const R = { body: ramp('#cf294c', [KAGE, .1]), th: ramp('#ff7a6a'), bel: ramp('#f0d090', [KAGE, .2]), horn: ramp('#f0c04a'), paper: ramp('#f4ecd8'), ink: [40, 24, 40], wh: ramp('#f6f0e8') }; const b = q.bob * 1.6, l = (q.lean || 0) * 1.5;
      // cuerpo serpenteante: curva paramétrica
      const ph = sw(q, .41); const P = []; for (let k = 0; k <= 30; k++) { const t = k / 30; P.push([X - 51 + t * 81 + l * t, G - 20 - Math.sin(t * 6.6 + ph) * 18 * (1 - t * .3) - t * 52 - b * t]); }
      const [tx, ty] = P[0];
      p.cap(tx, ty, tx - 7, ty - 12 + sw(q, 2), 6, R.th, { r1: 1.5 });
      p.cap(tx - 1, ty - 5, tx - 4, ty - 16 + sw(q, 2), 3, R.horn, { r1: .5 });
      // Fuego bordado en la crin y ofuda entre los mechones.
      for (let k = 3; k < 27; k += 2) {
        const [x, y] = P[k];
        penacho(p, x, y, -10, -19 + sw(q, 2), 4, 3, k % 4 === 1 ? R.horn : R.th);
        if (k % 6 === 3) {
          const u = x - 12 + sw(q, 2);
          p.cap(x, y - 3, u, y - 20, 3, R.paper);
          for (let j = 0; j < 3; j++) p.line(u + j * 2 - 1, y - 19 + j * 3, u + j * 2 + 1, y - 20 + j * 3, R.ink);
        }
      }
      for (let k = 1; k < P.length; k++) {
        const [x, y] = P[k], r = 6 + Math.sin(k * .1) * 3;
        p.cap(...P[k-1], x, y, r, R.body);
        p.ell(x, y + r * .55, 3.6, 2.8, R.bel);
        if (k % 3 === 1) p.line(x - 3, y - 4, x + 2, y + 2, R.th[4], 2);
      }
      for (const k of [8, 20]) {
        const [x, y] = P[k], u = x + 6 + q.gesto * 3;
        p.cap(x, y + 4, x - 3, y + 12, 3, R.body);
        p.cap(x - 3, y + 12, u, y + 16, 2.6, R.body);
        for (let j = -1; j <= 1; j++) penacho(p, u, y + 16, 8, j * 4, 1.7, -2, R.horn);
      }
      // cabeza
      const [hx0, hy0] = P[30]; const hx = hx0 + 3 + q.gesto * 2, hy = hy0 - 2 - q.gesto * 2; p.ell(hx, hy, 13, 10, R.body); p.cap(hx + 6, hy + 2, hx + 18, hy + 4, 6, R.body, { r1: 4.5 });
      p.cap(hx - 6, hy - 8, hx - 16, hy - 22, 2.2, R.horn, { r1: 1.2 }); p.cap(hx - 12, hy - 16, hx - 6, hy - 22, 1.4, R.horn); p.cap(hx + 0, hy - 9, hx - 6, hy - 24, 2.2, R.horn, { r1: 1.2 });
      joya(p, hx - 2, hy - 6, oro);
      // bigotes de hilo
      for (const d of [-1, 1]) { let x = hx + 16, y = hy + 5; for (let j = 0; j < 8; j++) { const nx = x + (j < 5 ? 2.2 : -.5), ny = y + Math.sin(j * .9 + (q.sway || 0) + d) * 2 + d * 1.2; p.line(x, y, nx, ny, R.th[4]); x = nx; y = ny; } }
      for (let i = 0; i < 5; i++) {
        const y = hy - 8 + i * 4;
        penacho(p, hx - 4, y, -21 + sw(q, 3) + i * 2, -10 + i * 4, 4, 3 - i, R.wh);
      }
      penacho(p, hx + 6, hy + 6, -5 + sw(q, 2), 14, 4, 3, R.wh);
      penacho(p, hx + 9, hy - 5, -13, -8, 3, 1, R.horn);
      iris(p, hx + 5, hy - 2, 4, q, oro); p.line(hx + 1, hy - 6, hx + 8, hy - 7, R.body[0]);
      const op = atk(q) || q.an === 'wind' ? 6 : 2; p.rr(hx + 8, hy + 5, 12, op, 1, MOUTH, { flat: 1 }); for (let k = 0; k < 4; k++) p.set(hx + 9 + k * 3, hy + 5, WHITE);
      if (op > 2) { for (let k = 0; k < 3; k++) p.rr(hx + 18 + k * 4, hy + 4 + k * 2, 4, 2, 0, R.paper[3], { flat: 1 }); } // escupe papelitos
      // perla
      const py = hy + 23 + sw(q, 2);
      p.ell(hx + 6, py, 6, 6, jade); destello(p, hx + 4, py - 2, WHITE, 1); } });

  // ------------------------------------------------------------------ CAP 7 · RUIDÓN, el Gólem del Ruido
  foe('ruidon', { meta: B({ w: 124, h: 124, gx: 60, gy: 118, head: 102, half: 38, shw: 30 }), stat: { n: 'Ruidón, el Gólem del Ruido', hp: 185, atk: 20, def: 15, spd: 6, sk: [['Estruendo', .7, 'spore'], ['Puño de Bronce', 1.3, 'claw'], ['Pisotón', 1.1, 'leap']], fcol: ['#ffd27a', '#c86a2a'] },
    seal: { w: ['magia', 'palabra'], s: ['golpe', 'corte'], nombre: 'Kaminari-daiko, el tambor del templo' },
    paint: (p, q, X, G) => { const R = { st: kr('#416d87', .26), dk: kr('#5a4e46', .4), br: ramp('#de8035', [KAGE, .16]), drum: ramp('#c83a2a', [KAGE, .15]), hide: ramp('#efe0c0'), glow: [255, 200, 90], rope: ramp('#e8d0a0') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.5, s = q.step || 0;
      p.rr(X - 26 - s * 5, G - 26, 16, 26, 5, R.dk); p.rr(X + 10 + s * 5, G - 26, 16, 26, 5, R.st); p.rr(X - 28 - s * 5, G - 8, 20, 8, 3, R.br); p.rr(X + 8 + s * 5, G - 8, 20, 8, 3, R.br);
      p.cap(X - 24 + l, G - 74 + b, X - 38 + l, G - 46 + b, 8, R.dk); p.rr(X - 49 + l, G - 57 + b, 21, 22, 4, R.br);
      for (let j = 0; j < 3; j++) p.rr(X - 49 + l + j * 6, G - 45 + b, 6, 12, 2, R.br);
      for (const d of [-1, 1]) {
        const u = X + d * (18 + s * 5);
        p.rr(u - 9, G - 32 + b, 18, 13, 4, R.br);
        p.line(u - 7, G - 18, u + 6, G - 18, R.dk[0], 2);
        joya(p, u, G - 16, hielo, 4);
        for (const j of [-1, 1]) p.line(u + j * 4, G - 7, u + j * 4, G - 1, R.br[0]);
      }
      // torso de piedra con un taiko en el pecho
      const tx = X + l * .6, ty = G - 57 + b;
      p.rr(tx - 32, ty - 29, 64, 60, 12, R.st);
      for (const d of [-1, 1]) {
        const u = tx + d * 21;
        for (let k = 0; k < 3; k++) {
          const y = ty - 21 + k * 17;
          p.poly([[u, y-6],[u+d*12, y-6],[u+d*15,y+9],[u,y+13]], R.st);
          p.line(u, y+12, u+d*14,y+8,R.st[0],2);
          p.line(u, y+11, u+d*14,y+7,R.br[3]);
        }
      }
      const dx = X + 3 + l * .7, dy = G - 56 + b;
      p.ell(dx - 3, dy + 2, 21, 21, tinta);
      p.ell(dx, dy, 21, 21, R.br);
      p.ell(dx, dy, 19, 19, R.drum);
      p.ell(dx, dy, 14, 14, R.hide);
      // Tres tomoe en rotación sobre la piel del tambor.
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + .5 + sw(q, .19);
        const x = dx + Math.cos(a) * 5, y = dy + Math.sin(a) * 5;
        p.ell(x, y, 3.8, 3.8, R.drum);
        penacho(p, x, y, -Math.sin(a) * 8, Math.cos(a) * 8, 2, -2, R.drum);
      }
      for (let k = 0; k < 12; k++) { const a = k * .5236; p.set(dx + Math.cos(a) * 16, dy + Math.sin(a) * 16, R.br[4]); }
      destello(p, dx - 10, dy - 15, GLOW2, q.aire);
      for (const d of [-1, 1]) {
        const u = X + l * .6;
        p.line(u + d * 26, dy - 22, u + d * 26, dy + 20, R.dk[0], 3);
        p.line(u + d * 26, dy + 20, u + d * 18, dy + 26, R.br[4], 2);
        for (let j = -1; j < 2; j++) p.line(u + d * 25, dy + j * 6, u + d * 28, dy + j * 6 - 2, hielo, 2);
      }
      greca(p, dx - 18, dy + 21, 6, oro);
      p.cap(tx - 16, ty - 24, tx + 14, ty - 24, 4, R.dk);
      p.line(tx - 13, ty - 22, tx + 12, ty - 22, R.br[3], 2);
      for (const d of [-1, 1]) joya(p, tx + d * 18, ty - 18, hielo, 4);
      // hombreras de gong y trompetas de las que sale ruido
      for (const sx of [-1, 1]) {
        const cx = X + sx * 31 + l * .5, cy = G - 84 + b;
        p.ell(cx, cy + 2, 14, 14, R.dk);
        p.ell(cx, cy, 14, 14, R.br);
        p.ell(cx, cy, 11, 11, R.drum);
        p.ell(cx, cy, 8, 8, R.br);
        p.ell(cx, cy, 5, 5, R.dk);
        joya(p, cx, cy, oro);
        for (const d of [-1, 1]) p.ell(cx + d * 9, cy, 1.5, 1.5, marfil);
      }
      p.cap(X + 36 + l * .5, G - 92 + b, X + 46 + l * .5, G - 104 + b, 3, R.br, { r1: 7 }); p.ell(X + 47 + l * .5, G - 105 + b, 7, 4, R.br[0], { flat: 1 });
      for (let k = 1; k <= (atk(q) ? 3 : 2); k++) for (let a = -1.2; a < .3; a += .12) p.set(X + 46 + l * .5 + Math.cos(a) * (5 + k * 2 + sw(q)), G - 101 + b + Math.sin(a) * (5 + k * 2 + sw(q)), [255, 230, 150]);
      // cabeza: máscara de piedra con rejilla y ojos que arden
      const hx = X + 4 + l, hy = G - 96 + b; p.rr(hx - 14, hy - 12, 28, 22, 6, R.dk); p.rr(hx - 16, hy - 14, 32, 6, 2, R.br);
      for (const d of [-1, 1]) {
        penacho(p, hx + d * 8, hy - 10, d * 14, -6, 4, 3 * d, R.br);
        p.rr(hx + d * 14 - 2, hy - 7, 5, 15, 2, R.br);
        p.line(hx + d * 14, hy - 3, hx + d * 14, hy + 5, R.br[0], 2);
      }
      joya(p, hx + 1, hy - 11, hielo, 4);
      for (const d of [-1, 1]) {
        iris(p, hx + 1 + d * 7, hy - 2, 3.5, q, q.gesto > .7 ? hielo : oro);
        ceja(p, hx + 1 + d * 7, hy - 2, d, R.br, q);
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
    paint: (p, q, X, G) => { const R = { robe: ramp('#463474', [KAGE, .15]), lt: ramp('#6a5a9a'), kesa: ramp('#5a3a8a'), gold: ramp('#c8a04a'), sk: ramp('#c8b0b8', [KAGE, .3]), ink: ramp('#1a0f2a'), brush: ramp('#8a6a4a'), aura: [160, 100, 255] }; const b = q.bob, l = (q.lean || 0) * 1.2, s = q.step || 0;
      // La sombra del pincel se derrama antes de que se mueva el torso.
      for (let j = 0; j < 4; j++) {
        const dx = -26 - j * 2 + sw(q, 2), dy = 27 + 5 * j;
        penacho(p, X + l - 4, G - 52 + b, dx, dy, 6, -9 + j, j % 2 ? R.ink : R.kesa);
        p.ell(X + l - 5 + dx, G - 49 + b + dy, 1.8, 2.4, R.ink);
      }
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
      for (const d of [-1, 1]) {
        const x = u + d * 10;
        penacho(p, x, v - 10, d * 12 + tw, 40, 6, d * 4, R.robe);
        p.line(x, v, x + d * 3, v + 22, R.gold[2], 2);
        p.line(x, v, x + d * 4, v + 21, R.lt[4]);
      }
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
      penacho(p, hx - 2, hy - 11, -18 - sw(q, 3), 9, 5, 4, R.lt);
      penacho(p, hx - 6, hy - 5, -11, 21 + sw(q, 2), 5, 3, R.kesa);
      p.line(hx - 4, hy - 5, hx - 7, hy + 11, R.gold[3]);
      p.line(hx - 2, hy - 4, hx + 3, hy - 2, R.lt[4]);
      p.line(hx + 4, hy - 2, hx + 9, hy - 4, R.lt[4]);
      // pincel gigante (fude) como bastón, gotea tinta
      const a = q.arm ?? (.9 + sw(q, .1) - q.gesto * .55); const ex = X + 8 + l + Math.cos(a) * 12, ey = G - 52 + b + Math.sin(a) * 12; p.cap(X + 8 + l, G - 52 + b, ex, ey, 3.4, R.robe);
      const ba = -1.55 + a * .46 + (q.blade || 0) * .25, L = 39; const tx = ex + Math.cos(ba) * L, ty = ey + Math.sin(ba) * L, bx = ex - Math.cos(ba) * 14, by = ey - Math.sin(ba) * 14;
      p.cap(bx, by, tx, ty, 1.6, R.brush); for (let k = 0; k < 3; k++) p.set(ex + Math.cos(ba) * (10 + k * 12), ey + Math.sin(ba) * (10 + k * 12), R.gold[3]);
      p.cap(bx, by, bx - Math.cos(ba) * 9, by - Math.sin(ba) * 9, 3.6, R.ink, { r1: .8 }); p.cap(bx + Math.cos(ba) * 1, by + Math.sin(ba) * 1, bx - Math.cos(ba) * 2, by - Math.sin(ba) * 2, 3.8, ramp('#e8e0d0'));
      penacho(p, bx, by, -Math.cos(ba) * 12 - 3, -Math.sin(ba) * 12, 4, -2, R.ink);
      p.cap(tx, ty, ex, ey, 2, R.gold, {r1: 1.5});
      p.line(tx - 1, ty, ex - 1, ey, R.brush[1]);
      joya(p, tx, ty, oro, 4);
      p.cap(ex, ey + 3, X + l + 6, G - 49 + b, 4.5, R.robe, {r1: 6.5});
      p.line(ex - 4, ey - 4, ex - 5, ey + 5, R.gold[3], 2);
      cordon(p, tx, ty, R.kesa, 6, sw(q, 2) - q.gesto * 3);
      p.ell(ex, ey, 3, 3, R.sk);
      p.line(ex - 2, ey - 2, ex + 2, ey - 2, R.gold[4]); } });

  // ------------------------------------------------------------------ CAP 9 · MUDONI, el Oni del Silencio
  foe('mudoni', { meta: B({ w: 120, h: 124, gx: 58, gy: 118, head: 98, half: 34, shw: 24 }), stat: { n: 'Mudoni, el Oni del Silencio', hp: 175, atk: 22, def: 13, spd: 10, sk: [['Grito Mudo', .7, 'spore'], ['Kanabō', 1.3, 'claw'], ['Callar', 1.1, 'leap']], fcol: ['#d8d0e8', '#5a4a7a'] },
    seal: { w: ['palabra', 'dist'], s: ['golpe'], nombre: 'Ōtoshi, el oni que cuidaba la campana' },
    paint: (p, q, X, G) => { const R = { sk: ramp('#8960cd', [KAGE, .12]), dk: ramp('#4a3480'), tig: ramp('#f0b030', [KAGE, .2]), str: ramp('#2a1a2a'), horn: ramp('#f0e6c8'), cl: ramp('#3a3448'), sp: ramp('#c8c8d8'), hair: ramp('#e8e8f0', [KAGE, .2]), cloth: ramp('#e8e0d0') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.4, s = q.step || 0;
      p.cap(X - 10, G - 30 + b, X - 13 - s * 5, G - 4, 7, R.dk); p.ell(X - 14 - s * 5, G - 3, 8, 3.4, R.dk);
      p.cap(X - 14 + l, G - 74 + b, X - 26 + l, G - 48 + b, 6, R.dk); p.ell(X - 27 + l, G - 45 + b, 6, 6, R.dk);
      const mx = X + l * .5, my = G - 72 + b;
      p.cap(mx - 19, my, mx - 32, my + 20, 10, R.sk);
      p.rr(mx - 41, my + 17, 20, 8, 2, R.cl);
      p.line(mx - 40, my + 18, mx - 23, my + 18, oro, 2);
      for (let j = 0; j < 4; j++) p.cap(mx - 38 + j * 4, my + 26, mx - 37 + j * 4, my + 32 - j, 3, R.dk);
      p.ell(mx - 23, my + 2, 13, 12, R.sk);
      for (const d of [-1, 1]) {
        const x = mx + d * 13;
        penacho(p, x, my - 4, d * 28, -16 - sw(q, 3), 7, 3 * d, R.hair);
        penacho(p, x, my - 3, d * 20, -6, 5, 4 * d, R.hair);
      }
      // torso musculoso
      p.ell(X + l * .5, G - 60 + b, 24, 24, R.sk); p.ell(X - 6 + l * .5, G - 66 + b, 9, 7, R.sk, { b: .2 }); p.ell(X + 8 + l * .5, G - 66 + b, 9, 7, R.sk, { b: .2 }); p.line(X + 1 + l * .5, G - 72 + b, X + 1 + l * .5, G - 46 + b, R.sk[1]);
      for (const d of [-1,1]) {
        p.cap(mx + d * 3, my + 8, mx + d * 14, my + 6, 6, R.sk, {r1:7});
        p.line(mx + d * 3, my + 14, mx + d * 15, my + 12, R.dk[2], 2);
        p.line(mx + d * 8, my + 22, mx + d * 17, my + 17, R.dk[1], 2);
      }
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
      for (let j = -2; j <= 2; j++) {
        const x = u + j * 7;
        penacho(p, x, v + 5, j * 4 + sw(q, 2), 18 - Math.abs(j) * 3, 5, -2, R.tig);
        p.line(x, v + 5, x + j, v + 13, R.str[1], 2);
      }
      // cabeza: melena blanca, dos cuernos, boca atada con cuerda y sello (no puede hablar)
      const hx = X + 4 + l * 1.2, hy = G - 86 + b;
      for (let j = -5; j <= 5; j++) {
        const a = j * .42 + sw(q, .05), dx = Math.sin(a), dy = -Math.cos(a);
        penacho(p, hx + dx * 8, hy + dy * 8, dx * 19 - 4, dy * 18, 6, 4, R.hair);
      }
      p.ell(hx, hy, 15, 14, R.sk); p.cap(hx - 8, hy - 10, hx - 14, hy - 24, 3, R.horn, { r1: 1 }); p.cap(hx + 6, hy - 11, hx + 9, hy - 26, 3, R.horn, { r1: 1 });
      p.line(hx - 9, hy - 5, hx - 2, hy - 3, R.str[1]); p.line(hx + 3, hy - 3, hx + 11, hy - 6, R.str[1]); // cejas
      iris(p, hx - 5, hy - 1, 3, q, oro); iris(p, hx + 7, hy - 1, 3, q, oro);
      for (const d of [-1, 1]) {
        ceja(p, hx + 1 + d * 6, hy - 1, d, R.hair, q);
        penacho(p, hx + d * 9, hy - 10, d * 8, -16, 4, 3 * d, R.horn);
        p.line(hx + d * 9, hy - 9, hx + d * 14, hy - 11, oro, 2);
      }
      p.rr(hx - 12, hy + 3, 26, 7, 2, R.cloth); for (let k = 0; k < 5; k++) p.line(hx - 10 + k * 5, hy + 3, hx - 8 + k * 5, hy + 9, R.cloth[1]); // vendaje en la boca
      p.rr(hx - 3, hy + 2, 8, 10, 0, ramp('#f6ecd0')[3], { flat: 1 }); p.line(hx - 1, hy + 4, hx + 3, hy + 4, [200, 40, 40]); p.line(hx + 1, hy + 4, hx + 1, hy + 10, [200, 40, 40]); p.line(hx - 1, hy + 7, hx + 3, hy + 8, [200, 40, 40]); // sello 黙
      for (const tx of [hx - 12, hx + 13]) p.poly([[tx - 1, hy + 4], [tx + 1, hy + 4], [tx, hy + 9]], WHITE, { flat: 1 });
      // kanabō con púas
      const prepara = q.an === 'wind' || q.an === 'cast' || q.an === 'win';
      const a = prepara ? -.3 : atk(q) ? .85 : q.arm ?? (1 + sw(q, .1) - q.gesto * .7);
      const ex = X + 22 + l + Math.cos(a) * 16, ey = G - 70 + b + Math.sin(a) * 16; p.cap(X + 20 + l, G - 72 + b, ex, ey, 6, R.sk);
      // El kanabō pivota en la mano. El arco pasa por delante del hombro
      // y termina dentro del cuadro, incluso con el cuerpo inclinado.
      const ba = atk(q) ? 1.24 : prepara ? -1.4 : -1.55 + a * .24; const tx = ex + Math.cos(ba) * 34, ty = ey + Math.sin(ba) * 34; p.cap(ex - Math.cos(ba) * 6, ey - Math.sin(ba) * 6, tx, ty, 3, R.cl, { r1: 6.5 });
      for (let k = 2; k < 8; k++) for (const sd of [-1, 1]) { const t = k / 8, r = 3 + 3.5 * t; const px = ex + Math.cos(ba) * 34 * t + Math.cos(ba + 1.57) * r * sd, py = ey + Math.sin(ba) * 34 * t + Math.sin(ba + 1.57) * r * sd; penacho(p, px, py, -Math.sin(ba) * sd * 4, Math.cos(ba) * sd * 4, 1.8, 0, R.sp); }
      p.line(ex + (tx - ex) * .27, ey + (ty - ey) * .27, tx, ty, R.sp[2], 2);
      destello(p, tx - 2, ty - 3, hielo, q.aire);
      p.cap(ex - 3, ey - 3, ex - 6, ey - 6, 7, R.cl);
      p.line(ex - 9, ey - 6, ex - 4, ey - 11, oro, 2);
      p.ell(ex, ey, 6, 6, R.sk);
      for (const j of [-1, 1]) p.line(ex - 2, ey + j * 2, ex + 4, ey + j * 2, R.dk[1]); } });

  // ------------------------------------------------------------------ CAP 10 · A y UN, los leones guardianes (komainu)
  const koma = (open) => (p, q, X, G) => { const R = { st: ramp(open ? '#d9a441' : '#b98a3a', [KAGE, .12]), dk: ramp(open ? '#a87a2a' : '#8a6428'), mane: ramp(open ? '#ec5828' : '#19afa8'), red: ramp('#d8403a'), ball: ramp('#4a8ad0'), wh: WHITE }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
    // cola en llamas rizadas
    const rizo = sw(q, 2) - q.gesto * 2;
    p.cap(X - 19, G - 34 + b, X - 34 + rizo, G - 41 + b, 4, R.st);
    p.cap(X - 34 + rizo, G - 41 + b, X - 30, G - 51 + b, 4, R.mane);
    for (let j = 0; j < 3; j++) {
      penacho(p, X - 30, G - 43 + b, -19 + j * 9 + rizo, -11 - j * 6, 5, -5, R.mane);
    }
    bucle(p, X - 31 + rizo, G - 49 + b, R.mane, -1, 8);
    p.cap(X - 12, G - 21 + b, X - 10 + s * 4, G - 4, 4, R.dk);
    p.ell(X - 10 + s * 4, G - 3, 5, 3, R.dk);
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
    const zarpa = atk(q) ? 17 : q.an === 'wind' ? -3 : 0;
    const fx = X + 22 + zarpa, fy = G - 15 - (zarpa ? 16 : 0);
    p.cap(X + 14 + l, G - 30 + b, fx, fy, 4.4, R.st);
    p.ell(fx, fy, 5.6, 4.6, R.st);
    if (atk(q)) for (let j = -1; j <= 1; j++)
      penacho(p,fx+2,fy+j*2,9,-2+j*2,1.5,-1,marfil);
    // melena rizada grande
    const hx = X + 16 + l, hy = G - 52 + b + (open ? -3 : 3) * q.gesto;
    for (let j = -3; j <= 3; j++) {
      const a = j * .57 + sw(q, .04), dx = -Math.cos(a), dy = Math.sin(a);
      const x = hx - 4 + dx * 15, y = hy + dy * 15;
      penacho(p, x, y, dx * 15 - 3 + rizo, dy * 14, 5, 4, R.mane);
      bucle(p, x, y, R.mane, open ? -1 : 1, 6);
    }
    p.ell(hx, hy, 13, 12, R.st); p.ell(hx + 8, hy + 4, 7, 6, R.st);
    p.ell(hx + 1, hy - 5, 5, 3, R.st, { b: .2 }); p.ell(hx + 10, hy - 5, 4, 3, R.st, { b: .2 }); // cejas en bulto
    iris(p, hx + 1, hy - 1, 4, q, open ? GLOW : hielo);
    iris(p, hx + 10, hy - 1, 3, q, open ? GLOW : hielo);
    for (const d of [-1, 1]) ceja(p, hx + (d < 0 ? 1 : 10), hy - 1, d, R.mane, q);
    penacho(p, hx - 4, hy + 5, -15, 9 + rizo, 4, -3, marfil);
    penacho(p, hx + 9, hy + 4, 13, 1 + sw(q, 2), 3, 2, marfil);
    joya(p, hx + 4, hy - 10, open ? oro : hielo, 3);
    p.ell(hx + 13, hy + 2, 4, 2.6, tinta);
    if (open) { p.rr(hx + 2, hy + 6, 16, 8, 3, MOUTH, { flat: 1 }); p.rr(hx + 4, hy + 10, 12, 3, 1, R.red[3], { flat: 1 }); for (const tx of [hx + 3, hx + 15]) { p.poly([[tx, hy + 6], [tx + 2, hy + 6], [tx + 1, hy + 10]], R.wh, { flat: 1 }); } }
    else { p.line(hx + 3, hy + 8, hx + 17, hy + 8, MOUTH); p.poly([[hx + 15, hy + 8], [hx + 17, hy + 8], [hx + 16, hy + 12]], R.wh, { flat: 1 }); }
    if (open) destello(p, X + 25, G - 8, hielo, q.aire);
    else p.line(hx + 5, hy + 6, hx + 9, hy + 6, R.st[4]);
    // cuerno (Un lleva uno pequeño)
    if (!open) {
      penacho(p, hx + 4, hy - 9, 8, -16 + q.aire, 4, 2, marfil);
      destello(p, hx + 12, hy - 25, hielo, q.aire);
    }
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
    paint: (p, q, X, G) => {
      // Llamas detrás de los puños. La cara, incluido el parpadeo, sigue al
      // pintor de Zumian para no dibujar ojos dobles cuando cambia su guardia.
      const fuego = ramp('#974afb');
      for (const d of [-1, 1]) {
        const fx = X + d * (22 + q.aire * 2), fy = G - 22 + sw(q, 3) * d;
        p.cap(fx, fy, fx - d * 3, fy - 9 - q.gesto * 4, 3, fuego, { r1: .5 });
        p.cap(fx + d * 2, fy - 1, fx + d * 4, fy - 6 + sw(q), 1.7, fuego, { r1: .3 });
        penacho(p, fx, fy, d * 5 + sw(q, 2), -15 - q.gesto * 5, 5, -d * 3, fuego);
        penacho(p, fx, fy, -d * 6, -9, 3, -d * 2, bruma);
        penacho(p, fx, fy, d * 2, -8, 2, -d, marfil);
        p.ell(fx, fy, 1.6, 2, WHITE, { flat: 1 });
        destello(p, fx - d, fy - 14, lila, q.aire * d);
      }
      const ox = p.ox, oy = p.oy;
      p.ox = X - GX; p.oy = G - GY;
      C.zumian(p, { ...q, face: q.face === 2 ? 0 : q.face });
      p.ox = ox; p.oy = oy;
    } });

  // ------------------------------------------------------------------ CAP 12 · EL SILENCIO (3 fases)
  const silencio = (fase) => (p, q, X, G) => { const R = { void: ramp('#2a1a44', ['#000010', .3]), robe: ramp(fase === 2 ? '#482050' : '#242349'), edge: ramp(fase === 2 ? '#a33164' : '#56439e'), mask: ramp('#f2ece0'), ink: [12, 6, 20], page: ramp('#e8e0cc', [KAGE, .2]), gold: ramp('#f0d080'), eye: [190, 150, 255] }; const b = q.bob * 2, l = (q.lean || 0) * 1.2, T = (q.sway || 0);
    if (fase < 3) {
      const fuego = fase === 2, reflejo = fuego ? [255, 106, 98] : hielo;
      // Los pliegos abiertos se ven de perfil. Cada punta se dobla a destiempo.
      if (fuego) for (const d of [-1, 1]) for (let k = 0; k < 7; k++) {
        const a = .56 + k * .25 + Math.sin(T + k * .36) * .07 - q.gesto * .13;
        const dx = Math.sin(a) * d, dy = -Math.cos(a);
        const L = 36 + 4 * k;
        const punto = (t, n) => [X + d * 9 + dx * t - dy * n * d, G - 92 + b + dy * t + dx * n * d];
        const u = punto(L, -5), v = punto(L + 2, 5), w = punto(L * .6, 7);
        p.poly([punto(1, -1), punto(L * .58, -4), u, v, w, punto(2, 3)], R.page);
        p.line(...u, ...v, bronce[3], 2);
        p.line(...punto(3, -1), ...punto(L * .58, -4), R.page[0], 2);
        p.line(...punto(L * .58, -4), ...u, marfil[4]);
        p.line(...w, ...v, R.page[1]);
        for (let j = 0; j < 4; j++) {
          const t = L - 10 - j * 4;
          p.line(...punto(t, -1), ...punto(t + j % 2, 3 - j % 3), R.ink);
        }
        p.line(...punto(L - 5, -1), ...punto(L - 3, 1), laca[3], 3);
      }
      // cuerpo: túnica enorme que se deshace hacia abajo
      p.poly([[X - 26 + l * .5, G - 100 + b], [X + 26 + l * .5, G - 100 + b], [X + 40, G - 30], [X + 46 + Math.sin(T) * 3, G - 6], [X + 26, G - 14], [X + 14, G - 2], [X, G - 14], [X - 14, G - 4], [X - 28, G - 16], [X - 44 + Math.sin(T + 1) * 3, G - 6], [X - 40, G - 30]], R.robe);
      for (const d of [-1, 1]) for (let j = 0; j < 3; j++) {
        const tx = X + d * (37 + j * 9) + sw(q, 3), ty = G - 12 - j * 10 + b;
        penacho(p, X + d * 17, G - 92 + b, tx - X - d * 17, ty - G + 92 - b, 11, d * 6,
          j === 1 ? R.edge : R.robe);
        p.ell(tx, ty + 4, 1.5, 2.5, R.edge);
      }
      // El ojo de la tercera forma, aún sellado entre las solapas.
      const cx = X + sw(q, 2), cy = G - 37 + b;
      p.ell(cx, cy, 17, 17, R.edge);
      p.ell(cx + 1, cy + 2, 16, 16, R.void);
      p.ell(cx, cy, 13, 8, R.ink, { flat: 1 });
      for (const d of [-1, 1]) {
        p.line(cx - 12, cy, cx, cy + d * 7, d < 0 ? oro : R.edge[4]);
        p.line(cx, cy + d * 7, cx + 12, cy, d > 0 ? oro : R.edge[4]);
      }
      joya(p, cx, cy, reflejo, fuego ? 6 : 4);
      destello(p, cx - 1, cy - 1, WHITE, q.aire);
      for (const d of [-1, 1]) {
        p.line(cx, cy + 18, X + d * 13, G - 7, R.edge[3], 2);
        p.line(X + d * 13, G - 7, X + d * 24, G - 16, R.gold[2]);
        joya(p, X + d * 13, G - 9, reflejo, 3);
      }
      // Sobrevesta abierta, cuello escalonado y broche. El bajo responde después del pecho.
      const u = X + l * .5, v = G - 91 + b;
      for (const d of [-1, 1]) {
        const tx = X + d * 26 + Math.sin(T - .8) * 3;
        p.poly([[u, v + 13], [u + d * 17, v - 6], [tx + d * 10, G - 21], [tx, G - 15], [u + d * 6, v + 34]], R.edge);
        p.line(u, v + 11, u + d * 17, v - 7, oro, 2);
        p.line(u + d * 6, v + 34, tx, G - 16, lila, 2);
        penacho(p, u + d * 15, v, tx + d * 2 - u - d * 15, 61, 6, -d * 3, R.robe);
        p.line(u + d * 13, v + 6, tx, G - 26, R.gold[3]);
        for (let k = 0; k < 3; k++) {
          const x = u + d * (16 + k * 4), y = v + 21 + k * 15;
          joya(p, x, y, k === 1 ? reflejo : oro, k === 1 ? 5 : 3);
        }
        // Cuello escalonado. La sombra cae hacia el pecho.
        for (let k = 0; k < 3; k++) {
          const x = u + d * (21 + k * 6), y = v - 21 + k * 8 + sw(q, 2);
          penacho(p, u, v + 14 - k * 5, x - u, y - v - 14 + k * 5, 6, d * 5, R.edge);
          p.line(u, v + 14 - k * 5, x, y, k === 2 ? oro : R.edge[4]);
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
        // Mangas caídas, con forro de color y una trabilla de metal.
        penacho(p, sx, sy, ex - sx + d * 10, ey - sy + 22, 10, d * 7, R.robe);
        p.line(sx - d * 4, sy + 3, ex + d * 6, ey + 16, R.edge[3], 3);
        p.line(sx - d * 5, sy + 4, ex + d * 5, ey + 16, R.gold[3]);
        joya(p, ex + d * 6, ey + 16, reflejo, 3);
        p.ell(ex, ey, 7, 7, R.void);
        p.line(ex - 4, ey + d * 2, ex + 4, ey - d * 2, oro, 2);
        for (let k = -2; k <= 2; k++) {
          const dir = a + k * .26;
          const tx = ex + d * Math.cos(dir) * (15 - Math.abs(k) * 1.6), ty = ey + Math.sin(dir) * (15 - Math.abs(k) * 1.6);
          p.cap(ex, ey, tx, ty, 2, R.void, { r1: 1 });
          p.line(tx, ty, tx - d, ty + 2, reflejo);
        }
      }
      // capucha y máscara de noh sin rasgos
      const hx = X + 2 + l, hy = G - 112 + b; p.ell(hx, hy, 20, 20, R.robe); p.poly([[hx - 20, hy + 4], [hx - 6, hy - 26], [hx + 10, hy - 22], [hx + 20, hy + 2], [hx + 14, hy + 18], [hx - 16, hy + 16]], R.robe);
      for (const d of [-1, 1]) {
        p.line(hx + 2, hy - 17, hx + 2 + d * 16, hy - 2, R.edge[3], 3);
        p.line(hx + 2, hy - 18, hx + 2 + d * 16, hy - 3, lila);
      }
      // Media luna sobre el frente de la capucha.
      for (const d of [-1, 1]) {
        penacho(p, hx + 2, hy - 17, d * 22, -8, 4, d * 6, R.gold);
        p.line(hx + 2 + d * 10, hy - 10, hx + 2 + d * 15, hy + 8, R.edge[4], 2);
        cordon(p, hx + 2 + d * 15, hy + 8, fuego ? laca : bruma, 7, sw(q, 2));
      }
      joya(p, hx + 2, hy - 18, oro, 4);
      p.ell(hx + 4, hy + 2, 11, 13, R.void[0], { flat: 1 });
      p.ell(hx + 4, hy + 1, 9.5, 11, R.mask);
      for (const d of [-1, 1]) {
        p.line(hx + 4 + d * 2, hy - 4, hx + 4 + d * 7, hy - 6, R.mask[1]);
        p.line(hx + 4 + d * 7, hy + 1, hx + 4 + d * 6, hy + 6, fuego ? laca[3] : R.mask[1]);
      }
      if (fase === 2) { p.line(hx + 1, hy - 9, hx + 5, hy - 1, R.ink); p.line(hx + 5, hy - 1, hx + 2, hy + 5, R.ink); p.line(hx + 5, hy - 1, hx + 10, hy + 2, R.ink); }
      if (cerrado(q)) { p.line(hx + 1, hy - 1, hx + 3, hy, R.ink); p.line(hx + 6, hy, hx + 8, hy - 1, R.ink); } else { p.rr(hx, hy - 2, 3, 2, 1, fase === 2 ? R.eye : R.ink, { flat: 1 }); p.rr(hx + 6, hy - 2, 3, 2, 1, fase === 2 ? R.eye : R.ink, { flat: 1 }); }
      p.set(hx + 4, hy + 7, R.mask[1]); // sin boca: solo una sombra
      // Seis fragmentos de papel rodean la máscara sin pasarle por delante.
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + T / 6;
        const x = hx + 2 + Math.cos(a) * 32, y = hy + 3 + Math.sin(a) * 25;
        joya(p, x, y, k % 2 ? reflejo : oro, 3);
      }
    } else {
      // FASE 3: ya no tiene cuerpo, solo un aro de vacío con un ojo
      const cx = X + l, cy = G - 74 + b;
      // Eclipse. Los dos arcos giran en sentidos contrarios.
      for (let j = 0; j < 16; j++) {
        const a = j * Math.PI / 8 + T / 8;
        const x = cx + Math.cos(a) * 38, y = cy + Math.sin(a) * 38;
        const n = j % 2 ? 23 : 14;
        penacho(p, x, y, Math.cos(a + .24) * n, Math.sin(a + .24) * n, 6, -4, j % 2 ? bruma : laca);
        p.line(x, y, x + Math.cos(a) * (n - 2), y + Math.sin(a) * (n - 2), oro);
      }
      for (const [r, color] of [[45, R.void[0]], [43, R.gold[3]], [42, R.edge[1]], [38, R.edge[4]], [36, R.void[1]], [32, R.void[0]]])
        p.ell(cx, cy, r, r, color, { flat: 1 });
      for (let j = 0; j < 24; j++) {
        const a = j * Math.PI / 12 - T / 6;
        p.cap(cx + Math.cos(a)*40, cy + Math.sin(a)*40, cx + Math.cos(a+.12)*40, cy + Math.sin(a+.12)*40, 1.3, R.gold);
      }
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6 + T / 4;
        joya(p, cx + Math.cos(a) * 29, cy + Math.sin(a) * 29, j % 3 ? lila : oro, j % 3 ? 3 : 5);
      }
      // ojo
      const altura = cerrado(q) ? 1 : atk(q) ? 15 : q.an === 'wind' ? 6 : 11 + Math.round(q.gesto * 3);
      for (const d of [-1, 1]) {
        p.line(cx - 24, cy, cx, cy + d * (altura + 7), R.edge[3], 2);
        p.line(cx + 24, cy, cx, cy + d * (altura + 7), R.edge[3], 2);
      }
      p.ell(cx, cy, 19, altura, R.mask);
      if (q.an === 'wind') {
        p.ell(cx,cy,8,6,tinta);
        iris(p,cx,cy,5,q,lila);
      } else if (!cerrado(q)) {
        const x = cx + sw(q, 3) + (atk(q) ? 5 : 0), y = cy - q.gesto * 2;
        p.ell(x, y, 11, 11, tinta);
        p.ell(x, y, 10, 10, laca);
        iris(p, x, y, 8, q, atk(q) ? oro : lila);
        destello(p, x - 4, y - 4, WHITE, q.aire);
        p.line(cx - 15, cy - 3, cx - 10, cy - 7, R.mask[0]);
        p.line(cx + 15, cy + 3, cx + 10, cy + 7, R.mask[0]);
      }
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
    paint: (p, q, X, G) => { const R = { b: kr('#983875', .17), dk: kr('#3a2a24', .45), str: ramp('#d8a040', [KAGE, .2]), face: ramp('#c84a3a', [KAGE, .2]), horn: ramp('#f0e6c8'), web: [230, 226, 240] }; const b = q.bob, l = (q.lean || 0) * 1.2, ph = (q.sway || 0) + (q.step || 0);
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
      const leg = (sx, k, R0) => {
        const ky = G - 42 + b;
        const jx = X + sx * (14 + k * 9) + (sx < 0 ? -8 : 0);
        const jy = G - 70 + b + k * 4 + Math.sin(ph + k) * 3;
        const fx = X + sx * (12 + k * 12) + (sx < 0 ? -8 : 0), fy = G - 1;
        p.cap(X + sx * (8 + k * 4) + l * .3, ky, jx, jy, 4, R0, {r1:3});
        const ax = jx + sx * (k * 3 - 2), ay = jy + 23 + k * 2;
        p.cap(jx, jy, ax, ay, 3.8, R0, {r1:2});
        p.cap(ax, ay, fx, fy, 2.6, R0, {r1:.7});
        p.line(fx, fy - 1, fx + sx * 3, fy, R.str[3], 2);
        penacho(p, jx, jy + 4, sx * 7, -9, 3, -sx, R.str);
        p.ell(jx, jy, 4, 4, R.str);
        p.line(jx - 1, jy + 5, ax - 1, ay, R.b[4]);
        for (const dy of [-2, 1]) p.line(ax - 2, ay + dy, ax + 2, ay + dy, oro);
      };
      for (let k = 0; k < 4; k++) leg(-1, k, R.dk);
      // abdomen grande con dibujo
      p.ell(X - 18 + l * .2, G - 46 + b, 25, 22, R.b); for (let k = 0; k < 3; k++) p.ell(X - 22 + k * 6 + l * .2, G - 54 + b + k * 5, 4 - k * .8, 2.4, R.str, { flat: 0 }); p.line(X - 36, G - 46 + b, X - 4, G - 50 + b, R.b[1]);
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
      const hx = X + 22 + l + (atk(q) ? 9 : 0), hy = G - 42 + b + (atk(q) ? 5 : 0); p.ell(hx, hy, 11, 10, R.face); p.cap(hx - 5, hy - 8, hx - 8, hy - 17, 2, R.horn, { r1: .8 }); p.cap(hx + 4, hy - 8, hx + 6, hy - 17, 2, R.horn, { r1: .8 });
      iris(p, hx - 4, hy - 1, 3, q); iris(p, hx + 4, hy - 1, 3, q); for (const [ex, ey] of [[hx - 8, hy - 7], [hx + 6, hy - 7], [hx - 2, hy - 8]]) p.set(ex, ey, [255, 120, 90]);
      for (const d of [-1, 1]) {
        ceja(p,hx + d * 4,hy - 1,d,R.str,q);
        penacho(p,hx + d * 7,hy + 4,d * 3,13 - q.gesto * 3,3,d * -3,R.horn);
        penacho(p,hx + d * 7,hy + 1,d * 10,-2,4,d * 2,R.face);
      }
      fangs(p, hx - 4, hy + 4, 9, atk(q) ? 3 : 1); p.cap(hx - 3, hy + 6, hx - 4, hy + 11, 1.2, R.horn, { r1: .6 }); p.cap(hx + 4, hy + 6, hx + 5, hy + 11, 1.2, R.horn, { r1: .6 }); } });

  // ŌMUKADE, el Ciempiés Gigante
  foe('omukade', { meta: B({ w: 136, h: 120, gx: 64, gy: 114, head: 96, half: 40, shw: 30 }), stat: { n: 'Ōmukade, el Ciempiés Gigante', hp: 160, atk: 20, def: 15, spd: 12, sk: [['Cien Patas', .45, 'claw'], ['Veneno', .65, 'spore'], ['Embestida', 1.2, 'leap']], fcol: ['#a8ff7a', '#4a8a2a'] },
    seal: { w: ['palabra', 'golpe'], s: ['corte', 'dist'], nombre: 'Mukade-maru, el que temía a la saliva del héroe' },
    paint: (p, q, X, G) => { const R = { seg: ramp('#b83a2a', [KAGE, .18]), dk: ramp('#3a2028'), leg: ramp('#f0b040'), head: ramp('#2a2a3a'), gold: ramp('#f0c04a') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.4, ph = (q.sway || 0);
      const P = []; for (let k = 0; k <= 13; k++) { const t = k / 13; P.push([X - 46 + t * 72 + l * t + Math.sin(t * 5) * 12, G - 10 - Math.pow(t, 1.6) * 70 - b * t + Math.sin(t * 9 + ph) * 4 * t + q.gesto * t * 4]); }
      for (let k = 0; k < P.length; k++) {
        const [x,y] = P[k], r = 7 + Math.sin(k / 13 * 3.1) * 5;
        for (const d of [-1,1]) {
          const u = x + d * r * 1.45, v = y + Math.sin(ph + k) * 3;
          p.cap(x, y, u, v, 2, R.leg, {r1:1.4});
          penacho(p, u, v, d * 4, k < 2 ? G - v - 1 : Math.min(G - v - 4, 10), 2, -d * 2, R.leg);
        }
        p.ell(x, y, r + 1, r * .85, R.dk);
        p.ell(x, y - 1, r, r * .72, R.seg);
        p.line(x - r + 2, y - 2, x - 2, y + 2, R.seg[4], 2);
        p.line(x - 2, y + 2, x + r, y, R.dk[1], 2);
        if (k) penacho(p, x - 4, y - 4, -11, -12, 4, -3, k % 3 ? R.seg : R.gold);
        if (k % 3 === 0) joya(p, x - 2, y, oro, 3);
      }
      const [hx, hy] = P[13]; p.ell(hx + 4, hy, 14, 11, R.head); p.ell(hx + 2, hy - 3, 6, 3, R.head, { b: .3 });
      iris(p, hx + 6, hy - 2, 3, q, [255, 120, 80]); iris(p, hx + 12, hy - 2, 2, q);
      joya(p, hx - 2, hy - 5, oro);
      penacho(p,hx + 10,hy - 6,-12,-8,3,-3,R.seg);
      // antenas y pinzas doradas
      p.cap(hx + 2, hy - 7, hx - 6, hy - 22 + Math.sin(ph) * 2, 1, R.gold, { r1: .6 }); p.cap(hx + 6, hy - 7, hx + 10, hy - 24 - Math.sin(ph) * 2, 1, R.gold, { r1: .6 });
      const op = atk(q) || q.an === 'wind' ? .5 : .12 + .22 * q.gesto + sw(q, .08); for (const sd of [-1, 1]) { p.cap(hx + 12, hy + 3, hx + 22, hy + 3 + sd * 8 * (1 + op), 3, R.gold, { r1: 2 }); penacho(p, hx + 22, hy + 3 + sd * 8 * (1 + op), 5, -sd * 8, 2.5, sd * 2, R.gold); } } });

  // NAMAZU, el Pez Gato del Terremoto
  foe('namazu', { meta: B({ w: 136, h: 96, gx: 66, gy: 90, head: 62, half: 46, shw: 40 }), stat: { n: 'Namazu, el Pez Gato del Terremoto', hp: 175, atk: 18, def: 16, spd: 8, sk: [['Terremoto', .7, 'spore'], ['Coletazo', 1.15, 'claw'], ['Tragar', 1.25, 'leap']], fcol: ['#d8c0a0', '#6a5a4a'] },
    seal: { w: ['palabra', 'golpe'], s: ['dist', 'magia'], nombre: 'Ōnamazu, el que duerme bajo la piedra clave' },
    paint: (p, q, X, G) => { const R = { sk: kr('#197694', .22), bel: kr('#d8d0b8', .35), dk: kr('#34404c', .4), wh: ramp('#e8e0c8'), st: ramp('#8a8a8a'), rope: ramp('#e8d0a0') }; const b = q.bob, l = (q.lean || 0) * 1.3, tw = sw(q, 4);
      p.cap(X - 30, G - 22 + b, X - 50, G - 26 + b + tw, 10, R.sk, { r1: 4 }); p.poly([[X - 50, G - 26 + b + tw], [X - 64, G - 42 + b + tw], [X - 60, G - 26 + b + tw], [X - 64, G - 10 + b + tw]], R.dk);
      for (const d of [-1, 1]) {
        penacho(p, X - 42, G - 26 + b + tw, -20, 21 * d, 7, 4 * d, R.sk);
        penacho(p, X - 41, G - 25 + b + tw, -20, 10 * d, 4, 2 * d, R.dk);
      }
      for (let j = 0; j < 4; j++)
        penacho(p, X - 18 + j * 9, G - 37 + b, -13 + tw, -18 - j * 2, 6, -4, j % 2 ? R.sk : jade);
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
      const sx = X - 14, sy = G - 52 + b;
      p.poly([[sx-11,sy+6],[sx-9,sy-7],[sx-4,sy-12],[sx+5,sy-12],[sx+11,sy-3],[sx+12,sy+5]], R.st);
      p.line(sx-9, sy-6, sx-4,sy-11, R.st[4], 2);
      for (let j = -3; j <= 3; j++)
        p.cap(sx+j*4-1,sy+1,sx+j*4+2,sy+5,1.8,R.rope);
      for (let j = 0; j < 3; j++)
        penacho(p, X + 9, G - 23 + b, -21, j * 5 - 8 + tw, 3, -1, R.dk);
      // cabeza ancha y bigotes largos
      const hx = X + 32 + l, hy = G - 22 + b; p.ell(hx, hy, 16, 14, R.sk); iris(p, hx + 4, hy - 5, 5, q, oro);
      joya(p, X - 14, G - 51 + b, hielo, 4);
      p.line(hx - 5, hy - 1, hx - 2, hy, R.wh[4]); p.line(hx - 6, hy + 2, hx - 3, hy + 3, R.wh[4]);
      penacho(p, hx + 9, hy - 8, -16, -8 - q.gesto * 4, 4, 3, R.wh);
      for (let k = 0; k < 3; k++)
        penacho(p, hx + 11, hy + 3, -17 - k * 4, 11 - k * 4 + tw, 2, -3, R.wh);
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
        tails: (p, q, X, G, b, tw) => {
          for (let k = 0; k < 9; k++) {
            const a = -1.3 - k * .38 + Math.sin((q.sway || 0) + k) * .08 - q.gesto * .17;
            const dx = Math.cos(a) * 34, dy = Math.sin(a) * 26;
            penacho(p, X - 18, G - 30 + b, dx, dy, 7, -5, k % 2 ? R.mirage : R.tail);
            penacho(p, X - 18 + dx * .7, G - 30 + b + dy * .7, dx * .32, dy * .3, 3, 1, R.spot);
          }
        },
        mask: (p, hx, hy) => { p.line(hx - 4, hy - 7, hx + 1, hy - 10, R.spot[3]); p.line(hx + 7, hy - 6, hx + 9, hy - 1, R.spot[3]); p.ell(hx - 2, hy - 2, 1.4, 1.4, ramp('#e04a8a')[3], { flat: 1 }); },
        extra: (p, q, X, G, hx, hy) => { // fuego zorro azul flotando
          for (const d of [-1, 1]) {
            penacho(p, hx, hy-5, d*12, -18 + d*sw(q,2), 6, d*3, R.fur);
            penacho(p, hx+d*4, hy-8, d*8, -12 + d*sw(q,2), 3, d*1.5, R.spot);
          }
          for (let k = 0; k < 3; k++)
            penacho(p,hx-4,hy+1+k*3,-15,9-k*6,4,1,k===1?R.spot:R.fur);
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
    paint: (p, q, X, G) => { const R = { cloud: ramp('#3a3050', [KAGE, .2]), fur: ramp('#a95532', [KAGE, .16]), tig: ramp('#e8a030', [KAGE, .25]), str: ramp('#2a1a20'), mon: ramp('#c86a5a', [KAGE, .15]), monf: ramp('#6a4a3a'), snk: ramp('#4a8a4a', [KAGE, .3]), bolt: [255, 245, 150] }; const b = q.bob * 1.4, l = (q.lean || 0) * 1.3, s = q.step || 0;
      // nube negra con rayos bajo los pies
      for (let k = 0; k < 7; k++) p.ell(X - 30 + k * 10, G - 8 + Math.sin(k + (q.sway || 0)) * 2, 10, 6, R.cloud);
      if (q.aire > .3 || atk(q)) { let x = X - 20, y = G - 8; for (let k = 0; k < 4; k++) { const nx = x + (k % 2 ? 4 : -3), ny = y + 1.8; p.line(x, y, nx, ny, R.bolt); x = nx; y = ny; } }
      // cola de serpiente
      let tx = X - 21, ty = G - 40 + b; for (let k = 0; k < 8; k++) { const a = -2.6 + Math.sin(k * .8 + (q.sway || 0)) * .5; const nx = tx + Math.cos(a) * 3.8, ny = ty + Math.sin(a) * 4; p.cap(tx, ty, nx, ny, 3 - k * .15, R.snk); tx = nx; ty = ny; } p.ell(tx - 2, ty - 2, 4.5, 3.4, R.snk); geye(p, tx - 5, ty - 4, q, 2, 1, [255, 80, 80]); p.line(tx - 8, ty - 1, tx - 11, ty - 1, [230, 60, 80]);
      for (let j = 0; j < 4; j++)
        bucle(p,X - 29 + j * 20, G - 9 + sw(q, 2),R.cloud,j % 2 ? 1 : -1,7);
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
      for (let k = 0; k < 4; k++) {
        penacho(p, X - 15 + k * 8, G - 49 + b - k, -14, -18 + sw(q,2) - k * 2, 5, -3, R.tig);
      }
      for (const x of [X - 18 - s * 4, X + 16 + s * 4, X - 6 + s * 4])
        for (let j = -1; j <= 1; j++) p.ell(x + j*3, G - 9, 1.6, 1.6, marfil);
      // cabeza de mono rojo
      const hx = X + 24 + l, hy = G - 60 + b - q.gesto * 3; p.ell(hx - 2, hy, 13, 12, R.monf); p.ell(hx + 2, hy + 1, 9, 9, R.mon);
      p.ell(hx - 12, hy, 3.4, 4, R.mon);
      iris(p, hx, hy - 1, 3, q, oro); iris(p, hx + 7, hy - 1, 2.5, q, oro); p.line(hx - 2, hy - 6, hx + 2, hy - 5, R.monf[0]); p.line(hx + 4, hy - 5, hx + 8, hy - 6, R.monf[0]);
      for (const d of [-1,1]) {
        ceja(p,hx + (d > 0 ? 7 : 0),hy-1,d,R.monf,q);
        penacho(p,hx+d*7,hy+4,d*5,9,4,-d*3,R.tig);
      }
      penacho(p,hx,hy-7,-16,-15 + sw(q,2),6,-3,R.monf);
      penacho(p,hx+5,hy-8,-10,-10 + sw(q,2),4,-2,R.tig);
      fangs(p, hx, hy + 4, 8, atk(q) || q.an === 'wind' ? 3 : 0); p.set(hx + 3, hy + 1, R.mon[0]); } });

  // UMIBŌZU, el Monje del Mar Profundo
  foe('umibozu', { meta: B({ w: 136, h: 130, gx: 66, gy: 124, head: 110, half: 42, shw: 0 }), stat: { n: 'Umibōzu, el Monje del Mar Profundo', hp: 190, atk: 19, def: 15, spd: 9, sk: [['Ola Negra', .7, 'spore'], ['Manotazo', 1.2, 'claw'], ['Hundir', 1.15, 'leap']], fcol: ['#8ad0ff', '#1a3a6a'] },
    seal: { w: ['magia', 'palabra'], s: ['golpe', 'dist'], nombre: 'Umi-no-oshō, el que buscaba su cucharón' },
    paint: (p, q, X, G) => { const R = { sk: ramp('#203054', ['#000010', .15]), lt: ramp('#3a5a8a'), wave: ramp('#2a7ac8', [KAGE, .2]), foam: ramp('#e8f4ff'), eye: [255, 250, 210] }; const b = q.bob * 2, l = (q.lean || 0) * 1.2, T = q.sway || 0;
      // cuerpo-cúpula que sale del agua
      p.ell(X + l * .5, G - 58 + b, 40, 58, R.sk, { clip: (x, y) => y < G - 14 });
      // Reflejos de las olas en la piel húmeda del monje.
      for (const d of [-1, 1]) {
        const x = X + l * .5 + d * 29, y = G - 84 + b;
        penacho(p, x, y, d * 9, 51, 4, -d * 3, R.lt);
        penacho(p, x, y, -d * 20, -28, 3.4, d * 4, R.lt);
        penacho(p, x - d * 5, y - 14, -d * 11, -10, 2, d, R.wave);
        for (let k = 0; k < 3; k++) penacho(p, x - d * k * 7, G - 17, -d * 5, -29 + k * 5, 4, 2, R.sk);
      }

      // Dos manos abiertas, con los dedos iluminados desde el agua.
      for (const d of [-1,1]) {
        const levanta = d > 0 ? (q.an === 'wind' ? 23 : atk(q) ? 14 : 0) : sw(q,2);
        const x = X + d * 47, y = G - 31 + b - q.gesto * 8 - levanta;
        p.cap(X + d * 32, G - 45 + b, x, y, 10, R.sk, {r1: 8});
        for (let j = 0; j < 4; j++) {
          const fx = x + d * (15 - j*2), fy = y - 12 + j*6 + sw(q, 2);
          p.cap(x,y,fx,fy,4,R.sk, {r1:2.1});
          p.line(fx,fy+1,fx-d*4,fy+2,R.lt[3]);
        }
      }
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
      // La cresta se enrolla sobre dos capas de agua. La base se afina en
      // las esquinas para que las olas se fundan con el suelo del escenario.
      for (let x = -63; x <= 63; x++) {
        const altura = 13 + Math.sin(x * .16 + T) * 4 + Math.cos(x * .06) * 2;
        const base = Math.floor(3 - (x / 25) ** 2);
        for (let y = -Math.round(altura); y <= base; y++)
          p.set(X + x, G + y, y + altura < 2 ? R.foam[3] : y + altura < 6 ? jade[2] : R.wave[y < base - 2 ? 1 : 0]);
      }
      for (let j = -2; j <= 2; j++) {
        const x = X + j * 22 + sw(q, 3), y = G - 15 + Math.sin(T + j) * 2;
        const d = j > 0 ? -1 : 1;
        bucle(p, x, y, R.wave, d, 10);
        penacho(p, x - d*9, y - 1, d*15, -7, 4, -d*5, R.foam);
        penacho(p, x + d*4, y-4, d*11, -7 - sw(q, 2), 2.5, -d*4, R.foam);
        penacho(p, x + d*7, y+3, -d*18, 1, 2, -d*4, jade);
        p.ell(x + d*12, y-15,1.5,1.5,R.foam);
      }
      // cucharón (hishaku) flotando
      p.line(X + 44, G - 20 + sw(q, 2), X + 54, G - 32 + sw(q, 3), ramp('#b08a5a')[3], 2); p.ell(X + 42, G - 18 + sw(q, 2), 4, 2.6, ramp('#b08a5a')); } });

  // YUKI-ONNA, la Dama de la Nieve
  foe('yukionna', { meta: B({ w: 100, h: 110, gx: 48, gy: 104, head: 80, half: 24, shw: 14, glow: [170, 220, 255] }), stat: { n: 'Yuki-onna, la Dama de la Nieve', hp: 150, atk: 17, def: 13, spd: 15, sk: [['Aliento Helado', .7, 'spore'], ['Ventisca', .65, 'spore'], ['Abrazo de Hielo', 1.2, 'leap']], fcol: ['#ffffff', '#9ad8ff'] },
    seal: { w: ['magia', 'golpe'], s: ['dist', 'palabra'], nombre: 'Oyuki, la que esperaba la primavera' },
    paint: (p, q, X, G) => { const R = { kim: ramp('#eef4fa', ['#9ab8e8', .15]), lt: ramp('#c8dcf0'), obi: ramp('#4771c2'), sk: ramp('#dfeaf6'), hair: ramp('#1e1a30'), lip: [120, 160, 230], ice: [200, 240, 255] }; const b = q.bob, l = (q.lean || 0) * 1.1, T = q.sway || 0;
      // Cabello suelto sobre la cola de seda.
      const tx = X + l, ty = G - 68 + b;
      for (let j = 0; j < 4; j++) {
        const dx = -36 + j * 5 + Math.sin(T - j * .48) * 4, dy = 29 + j*10;
        penacho(p, tx, ty, dx, dy, 8, -6, j % 2 ? R.hair : tinta);
        p.line(tx - 16, ty + 14, tx + dx, ty + dy, R.obi[2]);
      }
      penacho(p, X, G-31, -31 + sw(q,3), 28, 10, -5, R.lt);
      // kimono largo que flota sin pies
      p.poly([[X - 10 + l * .6, G - 58 + b], [X + 10 + l * .6, G - 58 + b], [X + 16, G - 6], [X + 10 + Math.sin(T) * 2, G - 2], [X - 2, G - 4], [X - 14 + Math.sin(T + 1) * 2, G - 2], [X - 18, G - 8]], R.kim);
      p.line(X - 1 + l * .6, G - 58 + b, X + 6, G - 8, R.lt[1]); for (let k = 0; k < 6; k++) { const sx = X - 10 + hash(k, 3) * 22, sy = G - 40 + hash(k, 4) * 30; p.set(sx, sy, R.obi[3]); p.set(sx + 1, sy, R.obi[4]); p.set(sx, sy + 1, R.obi[4]); }
      p.rr(X - 10 + l * .5, G - 44 + b, 20, 6, 1, R.obi); p.line(X - 10 + l * .5, G - 41 + b, X + 9 + l * .5, G - 41 + b, R.obi[4]);
      const v = G - 42 + b;
      p.poly([[X - 8, v + 4], [X, v + 4], [X + 12, G - 9], [X + 5, G - 7]], R.lt);
      p.line(X - 6, v + 4, X + 7, G - 8, R.obi[3], 2);
      for (let j = 0; j < 3; j++) joya(p, X + 4 - j * 6, G - 12 - j * 7, hielo, 3);
      greca(p, X - 13, G - 8, 4, R.obi[2]);
      // El obi lleva un nudo con dos lazos.
      p.line(X - 7 + l, v - 14, X + 4, v - 3, R.obi[3], 2);
      p.line(X + 8 + l, v - 16, X - 1, v - 3, R.obi[3], 2);
      p.cap(X - 11, v - 3, X + 9, v - 3, 3, R.obi);
      for (const d of [-1,1])
        penacho(p, X+2,v-2,d*10,4+sw(q,2),4,-d*3,bruma);
      joya(p,X+3,v-2,oro,4);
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
      // Peineta de hielo y flores sobre la sien.
      for (let j = -2; j <= 2; j++)
        penacho(p,hx-6,hy-8,j*6,-15+Math.abs(j)*3,3,j,R.lt);
      for (let j = -1; j <= 1; j++) p.ell(hx-6+j*4,hy-8+Math.abs(j),2.7,3,laca);
      p.ell(hx-6,hy-8,1.7,1.7,bronce);
      p.line(hx - 4, hy - 2, hx - 1, hy - 6, R.hair[3], 2);
      // aliento helado y copos
      if (atk(q) || q.an === 'wind' || q.an === 'cast') for (let k = 0; k < 6; k++) p.ell(hx + 12 + k * 4, hy + 4 + Math.sin(k + T) * 2, 2.4 - k * .2, 2 - k * .2, R.lt);
      for (let k = 0; k < 8; k++) { const fx = X - 30 + hash(k, 11) * 60 + Math.sin(T + k) * 3, fy = G - 90 + hash(k, 12) * 80 + Math.cos(T + k) * 3; p.set(fx, fy, R.ice); p.set(fx - 1, fy, R.lt[3]); p.set(fx + 1, fy, R.lt[3]); p.set(fx, fy - 1, R.lt[3]); p.set(fx, fy + 1, R.lt[3]); }
      // mano estirada
      const a = q.arm ?? (.62 + sw(q, .12) - q.gesto * 1.14);
      const x = X + 12 + l + Math.cos(a) * 16, y = G - 50 + b + Math.sin(a) * 14;
      p.poly([[hx + 4, hy + 10], [x, y - 3], [x - 2, y + 17], [x - 10, y + 14], [hx + 5, hy + 16]], R.kim);
      p.line(x - 1, y - 3, x - 3, y + 16, R.obi[3], 2);
      p.line(x - 4, y - 3, x - 6, y + 14, R.obi[4]);
      penacho(p, x - 5, y + 7, -13 + sw(q, 3), 21, 6, 3, R.lt);
      joya(p, x - 9, y + 12, hielo, 4);
      p.ell(x + 1, y, 3, 2, R.sk); p.line(x + 2, y - 1, x + 5, y - 2, R.sk[4]);
      if (q.gesto > .22 || q.an === 'cast') joya(p, x + 5, y - 7, hielo, 3);
    } });

  // YAMATA NO OROCHI (8 cabezas)
  foe('orochi', { meta: B({ w: 170, h: 150, gx: 84, gy: 144, head: 124, half: 52, shw: 46 }), stat: { n: 'Yamata no Orochi', hp: 220, atk: 23, def: 17, spd: 13, sk: [['Ocho Mordidas', .4, 'claw'], ['Aliento de Sake', .75, 'spore'], ['Embestida', 1.25, 'leap']], fcol: ['#ffb0c0', '#6a2a4a'] },
    seal: { w: ['corte', 'palabra'], s: ['golpe', 'magia'], nombre: 'Orochi, el río de los ocho valles' },
    paint: (p, q, X, G) => { const R = { sc: ramp('#c52453', [KAGE, .12]), bel: ramp('#e8c890'), dk: ramp('#541d49'), eye: [255, 60, 60], moss: ramp('#4a6a3a'), sake: ramp('#c89a5a') }; const b = q.bob * 1.5, l = (q.lean || 0) * 1.3, T = q.sway || 0;
      // cuerpo con musgo y árboles en el lomo (la leyenda)
      p.ell(X - 6, G - 22 + b, 52, 20 - b, R.sc); for (let k = 0; k < 8; k++) p.ell(X - 46 + k * 12, G - 38 + b + Math.abs(k - 4), 6, 4, R.moss);
      for (let k = 0; k < 3; k++) { const tx = X - 30 + k * 24; p.line(tx, G - 40 + b, tx, G - 50 + b, ramp('#5a3a2a')[2]); p.ell(tx, G - 54 + b, 4, 5, ramp('#3a6a3a')); }
      p.ell(X - 2, G - 10, 42, 7, R.bel, { clip: (x, y) => y > G - 12 + b });
      // tinajas de sake (las que lo emborracharon)
      p.rr(X + 46, G - 16, 14, 16, 4, R.sake); p.rr(X + 45, G - 18, 16, 3, 1, ramp('#2a2a3a'));
      p.line(X + 47, G - 12, X + 58, G - 12, MOUTH); p.line(X + 47, G - 4, X + 58, G - 4, MOUTH);
      joya(p, X + 52, G - 8, oro, 3);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 9 - j; i++) {
        const x = X - 44 + i*10 + j*5, y = G - 23 + b + j*6;
        p.poly([[x-6,y-2],[x+6,y-2],[x+4,y+3],[x,y+6],[x-5,y+3]], j ? R.sc : R.dk);
        p.line(x-4, y, x, y+3, j ? R.sc[4] : R.sc[3]);
      }
      // ocho cuellos con cabeza, de atrás a adelante
      const heads = [[-66, -76], [-47, -104], [-23, -124], [6, -130], [38, -114], [56, -89], [64, -56], [19, -75]];
      heads.forEach(([hx0, hy0], k) => {
        const x0 = X - 36 + k * 10, y0 = G - 30 + b;
        const avanza = k === 7 || k === 4 ? (q.an === 'wind' ? -6 : atk(q) ? 13 : 0) : 0;
        const hx = X + hx0 * .9 + Math.sin(T + k * 1.3) * 3 + l * (k / 8)
          + q.gesto * (k === 7 ? 6 : 1) + avanza;
        const hy = G + hy0 * .9 + b + Math.cos(T + k) * 2 - q.gesto * (k === 7 ? 7 : 2)
          + (k === 7 ? -avanza : avanza * .4);
        const mx = (x0 + hx) / 2 + Math.sin(k) * 17 - 10, my = (y0 + hy) / 2 + 8;
        const N = 8; for (let j = 0; j < N; j++) { const t0 = j / N, t1 = (j + 1) / N; const bz = (t) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * hx, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * hy]; const [ax, ay] = bz(t0), [bx, by] = bz(t1); p.cap(ax, ay, bx, by, 7 - t0 * 2.5, k < 7 && k % 2 ? R.dk : R.sc);
          p.line(ax + 3, ay + 1, bx + 3, by, R.bel[j % 2 ? 1 : 3], 3);
          p.line(ax - 3, ay + 1, bx - 3, by, k % 2 ? R.sc[2] : laca[4]);
          if (j % 2) penacho(p, ax - 2, ay, -10, -7, 3, -2, k%2 ? R.dk : R.sc);
        }
        const op = (atk(q) || q.an === 'wind') && (k % 3 === 0 || avanza) ? 4 : 1 + (k === 7 ? Math.round(q.gesto * 3) : 0); p.ell(hx, hy, 7.5, 6, R.sc); p.cap(hx + 3, hy + 1, hx + 10, hy + 2, 3.6, R.sc, { r1: 2.8 }); p.rr(hx + 4, hy + 2, 7, op, 1, MOUTH, { flat: 1 });
        for (let j = 0; j < 3; j++)
          penacho(p,hx-4,hy-3+j*3,-10, -6+j*5+sw(q), 3, 1, j===1 ? laca : R.dk);
        penacho(p,hx-3,hy-3,-9,-8,2.3,-2,R.bel);
        penacho(p,hx,hy-4,-4,-10,2,-1,bronce);
        p.line(hx+5,hy+4+op,hx+12,hy+4+op,R.bel[3],2);
        p.line(hx+6,hy+2,hx+6,hy+5,WHITE);
        p.line(hx+10,hy+2,hx+10,hy+4,WHITE);
        p.line(hx+7,hy,hx+11,hy,R.sc[4]);
        joya(p,hx-4,hy,k%2?oro:lila,3);
        iris(p, hx + 3, hy - 2, 2.5, q, k % 2 ? GLOW : [255, 145, 105]);
        p.line(hx - 2, hy - 7, hx + 6, hy - 4, R.dk[0], 2);
        p.line(hx - 3, hy - 8, hx + 5, hy - 5, R.sc[4]);
        p.set(hx + 9, hy + 1, R.dk[0]); p.set(hx + 7, hy + 2, WHITE);
        if (op > 1) p.line(hx + 7, hy + 3, hx + 12, hy + 4, R.eye);
      });
      // Los pinos crecen sobre el anillo anterior, entre los cuellos.
      for (const x of [X - 37, X - 25, X - 3, X + 10]) {
        const y = G - 31 + b + Math.sin(x) * 4;
        p.ell(x, y, 8, 3.5, R.moss);
        p.line(x, y, x - 2, y - 12, R.sake[2], 2);
        for (let j = 0; j < 3; j++)
          p.poly([[x - j - 7 + j, y - 4 - j * 4],[x - j, y - 12 - j * 4],[x + 7 - j * 2,y - 4 - j * 4]],
            j === 1 ? jade : R.moss);
      }
    } });
})();
