// Kotodama RPG en pixel art: los malos (sombras) de la historia y de las mazmorras.
// Pedido de Mario 2026-12-20: «unos 12 malos y los jefes de cada capítulo», en pixel art de alta calidad (pintor Px de rpg-pixel.js),
// cada uno con su sello de 5 pétalos (rpg-balance.js). Los jefes viven en rpg-jefes.js y los fondos en rpg-fondos.js.
// Se carga después de rpg-pixel.js y antes de rpg-pixel-pelea.js.
// API:
//   K.rpgPx.foe(id, {meta, stat, seal, paint})  registra un malo: meta = cuadro {w,h,gx,gy,head,half,shw}, stat = {n,hp,atk,def,spd,sk,fcol}
//   K.rpgPx.foeStat(id)   datos de pelea (también 'sombra:<héroe>', la sombra de un héroe en su santuario)
//   K.rpgPx.sprite(id)    igual que antes, pero respeta el cuadro grande de los jefes (sprite.meta)
(function () {
  const K = window.K || (window.K = {}); const E = K.rpgPx; if (!E) return;
  const { Px, ramp, HX, mix, clamp, hash, C, POSES, ANIMS, GX, GY } = E;
  const KAGE = '#2a1f55';
  const kr = (h, k = .55) => ramp(h, [KAGE, k * .65]); // rampa teñida de sombra (violeta)
  const GLOW = [255, 199, 83], GLOW2 = [255, 255, 230], MOUTH = [24, 12, 30];
  const META = {}, FOES = {}, PAINT = {}, SEALS = {};
  E.FOES = FOES; E.FMETA = META;
  // ojos de sombra: brillan; face 1 = dolor (rayitas)
  const geye = (p, x, y, q, w = 3, h = 2, col = GLOW) => {
    x = Math.round(x); y = Math.round(y);
    if (q.face === 1 || q.face === 3) {
      p.line(x, y, x + w - 1, y + (q.face === 1 ? 1 : 0), col);
      return;
    }
    p.rr(x - 1, y - 1, w + 2, h + 2, 2, MOUTH, { flat: 1 });
    p.rr(x, y, w, h, 1, col, { flat: 1 });
    p.line(x, y + h, x + w - 1, y + h, [146, 59, 170]);
    if (w >= 3) p.line(x + w - 2, y + 1, x + w - 2, y + h - 1, MOUTH);
    p.set(x, y, GLOW2);
    if (q.face === 4) p.line(x - 1, y - 1, x + w - 1, y, MOUTH);
  };
  const fangs = (p, x, y, w, open = 0) => { p.rr(x, y, w, 2 + open, 1, MOUTH, { flat: 1 }); for (let i = 0; i < w; i += 2) p.set(x + i, y, [250, 246, 236]); if (open) for (let i = 1; i < w; i += 3) p.set(x + i, y + 1 + open, [250, 246, 236]); };

  E.kr = kr; E.geye = geye; E.fangs = fangs; E.KAGE = KAGE;
  // Ocho dibujos, sin interpolar la imagen. El pecho marca el ritmo, las
  // extremidades y los accesorios responden después y los apoyos no se deslizan.
  const reposo = (id, q) => {
    const quieto = q.an === 'idle' || q.an === 'fidget';
    const i = quieto ? q.i || 0 : 0, t = i * Math.PI / 4;
    const gesto = q.an === 'fidget' ? [0,1,2,3,3,2,1,0][i] : 0;
    const pesado = id === 'roca' || id === 'trolli' || id === 'ushioni';
    const b = pesado ? [0,0,-1,-1,0,1,1,1][i] : [0,-1,-1,-1,0,1,1,0][i];
    const vaiven = quieto ? Math.round(2 * Math.sin(t - .55)) : 0;
    const eco = quieto ? Math.round(2 * Math.sin(t - 1.65)) : 0;
    return { ...q, quieto, gesto, vaiven, eco,
      bob: quieto ? b : q.bob, sway: quieto ? t : q.sway,
      sq: quieto ? (id === 'lodo' ? b * .55 : 0) : q.sq };
  };
  const brazo = (q, base, amplitud = .09) => q.arm ?? base + q.vaiven * amplitud - q.gesto * .15;
  const filo = [255,244,202], brasa = [255,106,89], sombra = [54,26,82];
  const rombo = (p,x,y,r,col) => p.poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col);
  const hoja = (p,x,y,dx,dy,R) => {
    p.poly([[x,y], [x + dx*.55 - dy*.3, y + dy*.55 + dx*.3], [x + dx,y + dy],
      [x + dx*.6 + dy*.25, y + dy*.6 - dx*.25]],R);
    p.line(x,y,x+dx*.75,y+dy*.75,R[4]);
  };
  // Dos caras de un pliegue a esta escala. La punta sigue el movimiento
  // de la pieza, sin girar ni remuestrear el lienzo completo.
  const pluma = (p, x, y, dx, dy, ancho, curva, R) => {
    const n = Math.hypot(dx, dy) || 1, u = -dy / n, v = dx / n;
    const mitad = w => [x + dx * .5 + u * w, y + dy * .5 + v * w];
    const a = [x, y], b = [x + dx, y + dy], c = mitad(curva);
    const sol = v > 0 || (v === 0 && u > 0) ? -1 : 1;
    const borde = mitad(curva + sol * ancho);
    p.poly([a, borde, b, mitad(curva - sol * ancho)], R[1], {flat:1});
    p.poly([a, borde, b, c], R[3], {flat:1});
    p.line(...a, ...borde, R[4]);
    p.line(...c, ...b, R[2]);
  };
  const flor = (p, x, y, R) => {
    for (let j = 0; j < 5; j++) {
      const a = j * 1.257 - 1.57;
      p.ell(x + Math.cos(a)*3, y + Math.sin(a)*3, 2, 2, R);
    }
    p.ell(x, y, 2, 2, brass);
    p.set(x - 1, y - 1, filo);
  };
  const agua = ramp('#4cd3ed'), coral = ramp('#ff688b'), bosque = ramp('#2ba779');
  const amuleto = (p,x,y) => {
    rombo(p,x,y,4,ink); rombo(p,x,y-1,3,brass);
    p.line(x-1,y-2,x,y-2,filo); p.set(x,y,lacquer[2]);
  };

  const registrar = (id, o) => { const m = Object.assign({ w: 72, h: 72, gx: GX, gy: GY, head: 46, half: 22, shw: 10 }, o.meta || {}); META[id] = m; PAINT[id] = o.paint;
    C[id] = (p, q, X, G) => o.paint(p, q, X == null ? m.gx : X, G == null ? m.gy : G, m);
    if (o.stat) FOES[id] = Object.assign({ n: id, hp: 110, atk: 15, def: 9, spd: 10, sk: [['Golpe', 1, 'claw']] }, o.stat);
    if (o.seal) { SEALS[id] = o.seal; if (window.KRPGB) KRPGB.SEAL[id] = o.seal; } };
  E.foe = registrar;
  // Solo los villanos de este archivo reciben poses propias. Los jefes, los
  // reflejos de héroes y los pintores externos conservan sus poses originales.
  const foe = (id, def) => registrar(id, {
    ...def, paint: (p,q,X,G,m) => def.paint(p,reposo(id,q),X,G,m)
  });

  // ------------------------------------------------------------------ sprites con cuadro propio
  const base = E.sprite; const SPR = {};
  const tintPx = (p, col, k) => { const c = HX(col), d = p.d; for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) / 255; const t = mix([d[i], d[i + 1], d[i + 2]], mix(c, [255, 255, 255], Math.max(0, l - .55)), k); d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; } };
  const build = (id, opts = {}) => { const key = id + (opts.glow ? 'g' : ''); if (SPR[key]) return SPR[key]; const m = META[id]; const out = {}; const glow = m.glow === undefined ? opts.glow : m.glow;
    for (const [an, n] of Object.entries(ANIMS)) { out[an] = []; for (let i = 0; i < n; i++) { const p = new Px(m.w, m.h); p.personaje(true); const q = Object.assign({ bob: 0, step: 0, lean: 0, face: 0, an, i, sq: 0 }, POSES[an](i));
        if (an === 'idle' || an === 'blink') q.sq = q.bob; if (an === 'wind') q.sq = 2; if (an === 'strike') q.sq = -1;
        PAINT[id](p, q, m.gx, m.gy, m); if (m.tint) tintPx(p, m.tint[0], m.tint[1]); p.polish(); p.outline(m.dark || [22, 12, 34], .86, glow); const cv = p.canvas();
        const w = document.createElement('canvas'); w.width = m.w; w.height = m.h; const g = w.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, m.w, m.h); out[an].push({ cv, white: w }); } }
    // los pétalos del sello y la flecha van justo encima de la cabeza: se mide el primer renglón con pixeles
    if (!m.headAuto) { const c = out.idle[0].cv, d = c.getContext('2d').getImageData(0, 0, m.w, m.h).data; let top = 0; find: for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (d[(y * m.w + x) * 4 + 3] > 200) { top = y; break find; } m.head = Math.min(m.gy + 6, Math.max(30, m.gy - top + 12)); m.headAuto = 1; }
    out.meta = m; return (SPR[key] = out); };
  E.sprite = (id, opts = {}) => { if (typeof id === 'string' && id.indexOf('sombra:') === 0) shadowOf(id); return META[id] ? build(id, opts) : base(id, opts); };

  // sombra de un héroe (guardián de su santuario): el mismo dibujo teñido de violeta
  const HSTAT = { kaito: [105, 21, 11, 13], zumian: [150, 17, 16, 8], ino: [125, 23, 12, 10] };
  const shadowOf = (id) => { if (META[id]) return; let h = id.slice(7); if (!C[h] && E.HSTAT) for (const k in E.HSTAT) if ((E.HSTAT[k].n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === h.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) h = k; const src = C[h] ? h : 'kaito'; const nm = (window.KRPGX && KRPGX.HEROES[h] && KRPGX.HEROES[h].n) || h.charAt(0).toUpperCase() + h.slice(1); const hs = (E.HSTAT || {})[h]; const s = HSTAT[h] || (hs ? [hs.hp, hs.atk, hs.def, hs.spd] : [125, 20, 12, 11]);
    registrar(id, { meta: { tint: ['#3a2a6a', .62] }, paint: (p, q, X, G) => { const ox = p.ox, oy = p.oy; p.ox = X - GX; p.oy = G - GY; C[src](p, q); p.ox = ox; p.oy = oy; },
      stat: { n: 'Sombra de ' + nm, hp: s[0], atk: s[1], def: s[2], spd: s[3], sk: [['Golpe Sombra', 1.1, 'claw'], ['Eco Oscuro', .7, 'spore']], fcol: ['#b080ff', '#4a2a8a'] },
      seal: { w: ['palabra'], s: [], nombre: nm + ', tu propio reflejo' } }); };
  E.foeStat = (id) => { if (typeof id === 'string' && id.indexOf('sombra:') === 0) shadowOf(id); return FOES[id] || null; };
  // los sellos también si KRPGB carga después
  const syncSeals = () => { if (window.KRPGB) Object.assign(KRPGB.SEAL, SEALS); };
  E.syncSeals = syncSeals; addEventListener('DOMContentLoaded', syncSeals);

  // =================================================================== MALOS COMUNES (cuadro 72×72)
  // BROTE DE SOMBRA: bulbo con dos hojas, raíces por patas y boca de colmillos
  foe('brote', { meta: { head: 40, half: 18, shw: 9 }, stat: { n: 'Brote de sombra', hp: 95, atk: 14, def: 8, spd: 9, sk: [['Mordisco', 1, 'claw'], ['Semillas', .6, 'spore']], fcol: ['#b8ff8a', '#4a8a3a'] },
    seal: { w: ['corte', 'magia'], s: ['dist'], nombre: 'Mebuki, el primer brote' },
    paint: (p, q, X, G) => { const R = { bulb: kr('#37bf76', .22), dk: kr('#207356', .3), leaf: kr('#b3e955', .24), root: kr('#8a5a3a', .5), pink: kr('#ff9ac0', .3) }; const b = q.bob + q.sq * .5, l = q.lean || 0, s = q.step || 0;
      // raíces-patas
      for (const [dx, k] of [[-7, -1], [-2, 1], [4, -1], [9, 1]]) p.cap(X + dx * .8 + l * .3, G - 9 + b, X + dx + s * 3 * k, G - 1, 1.8, R.root, { r1: 1.1 });
      // bulbo
      p.ell(X + l * .6, G - 15 + b, 12 - q.sq * .5, 10 + q.sq * .3, R.bulb);
      for (let i = -2; i <= 2; i++) p.line(X + i * 4 + l * .6, G - 23 + b + Math.abs(i), X + i * 5 + l * .6, G - 8 + b, R.bulb[1]);
      for (const d of [-1,1]) {
        pluma(p,X-4+l,G-14+b,-14+d*q.eco,d*7,4,d*3,d>0 ? R.leaf : R.dk);
        pluma(p,X-5+l,G-21+b,d*11,-8+q.vaiven,3,d*2,R.dk);
      }
      // hojas en la cabeza que se mecen
      const sw = q.vaiven + q.gesto; p.cap(X + l, G - 24 + b, X + l - 1, G - 30 + b, 1.2, R.dk);
      p.poly([[X + l - 1, G - 30 + b], [X + l - 12 + sw, G - 37 + b], [X + l - 15 + sw, G - 31 + b], [X + l - 4, G - 28 + b]], R.leaf);
      p.poly([[X + l, G - 30 + b], [X + l + 10 - sw, G - 40 + b], [X + l + 14 - sw, G - 33 + b], [X + l + 3, G - 28 + b]], R.leaf);
      p.line(X + l - 2, G - 30 + b, X + l - 11 + sw, G - 34 + b, R.leaf[1]); p.line(X + l + 1, G - 30 + b, X + l + 10 - sw, G - 36 + b, R.leaf[1]);
      p.ell(X + l + 1, G - 31 + b, 2, 2, R.pink);
      // Hojas traseras, nervio de marfil y brote de primavera.
      hoja(p, X+l-2,G-30+b, -4+q.eco, -13-q.gesto, R.dk);
      hoja(p, X+l-1,G-30+b, 4+q.eco, -14, R.leaf);
      for (let k=-1; k<=1; k++) p.ell(X+l+k*2, G-33+b-Math.abs(k), 1.6, 2.6, R.pink);
      p.ell(X+l,G-32+b,2,1.8,brass);
      hoja(p,X-7,G-10+b,-8-q.gesto,-2+q.eco,R.leaf);
      p.line(X-7,G-9+b,X+2,G-6+b,R.dk[0]);
      // Nervios curvos y capullo a un lado del bulbo.
      for (let i = 0; i < 3; i++) {
        p.line(X - 8 + l + 2 * i, G - 21 + b - i, X - 6 + l + 2 * i, G - 24 + b - i, R.leaf[4]);
      }
      flor(p,X-8+l,G-25+b,coral);
      p.rr(X-1+l,G-21+b,13,7,3,R.dk);
      geye(p,X+1+l,G-19+b,q,4,3); geye(p,X+8+l,G-19+b,q,3,3);
      fangs(p, X + 3 + l, G - 13 + b, 7, q.an === 'strike' || q.an === 'wind' ? 2 : 0);
      // brazo-hoja
      const a = brazo(q,.8); p.cap(X + 9 + l, G - 14 + b, X + 9 + l + Math.cos(a) * 7, G - 14 + b + Math.sin(a) * 7, 1.6, R.dk, { r1: 1 });
      hoja(p, X+10+l,G-13+b, 9*Math.cos(a),9*Math.sin(a),R.leaf); } });

  // LODITO: gota de lodo con un junco, ojos grandes y burbujas
  foe('lodo', { meta: { head: 34, half: 20, shw: 13 }, stat: { n: 'Lodito', hp: 120, atk: 13, def: 10, spd: 8, sk: [['Lodazal', .6, 'spore'], ['Plaf', 1, 'leap']], fcol: ['#c8a070', '#6a4a2a'] },
    seal: { w: ['golpe', 'magia'], s: ['corte'], nombre: 'Doro, el del arrozal' },
    paint: (p, q, X, G) => { const R = { mud: kr('#bf5a3f', .2), lt: kr('#b08a5a', .3), reed: kr('#7aa04a', .4), wet: [220, 200, 160] }; const b = q.bob, l = q.lean || 0, sq = q.sq;
      const w = 15 + sq * 1.4, h = 13 - sq * 1.2; p.ell(X + l * .5, G - h + 1, w, h, R.mud, { clip: (x, y) => y < G }); p.ell(q.quieto ? X : X + l * .5, G - 1, q.quieto ? 17 : w+2, 2.5, R.mud);
      const rx = X-8+l*.5, ry = G-h*1.7;
      hoja(p,rx,ry,-9+q.vaiven,-7,R.reed);
      hoja(p,rx,ry,7+q.eco,-11-q.gesto,R.reed);
      p.line(X-12,G-2,X-7,G-2,R.lt[4]);
      // Reflejo roto por dos ondas del charco.
      for (const d of [-1,1]) {
        const x = X + 12*d;
        p.ell(x, G-4, 6, 3, R.mud);
        p.line(x-3,G-5,x,G-6,R.wet);
        p.line(x,G-3,x+4,G-3,R.mud[0]);
      }
      pluma(p,rx,ry,-14+q.eco,-2,4,2,bosque);
      pluma(p,rx,ry,-11,-10+q.vaiven,4,1,R.reed);
      flor(p, rx+1, ry-3, ivory);
      // gotas que chorrean
      for (const dx of [-9, -2, 6]) p.cap(X + dx + l * .4, G - h * .9, X + dx + l * .4, G - h * .45 + hash(dx, 3) * 4, 1.4, R.lt, { r1: 1.8 });
      p.ell(X - 6 + l * .5, G - h * 1.4, 3, 2, R.lt);
      // junco
      p.line(X - 8 + l * .5, G - h * 1.7, X - 11 + l * .5 + Math.sin(q.sway || 0), G - h * 1.7 - 12, R.reed[3], 1); p.cap(X - 11 + l * .5 + Math.sin(q.sway || 0), G - h * 1.7 - 12, X - 11 + l * .5 + Math.sin(q.sway || 0), G - h * 1.7 - 16, 1.3, kr('#8a5a3a', .4));
      // ojos grandes
      const ey = Math.round(G - h * 1.25 + b); if (q.face === 1 || q.face === 3) { p.line(X + l, ey, X + 3 + l, ey + 2, GLOW); p.line(X + 6 + l, ey, X + 9 + l, ey + 2, GLOW); }
      else { p.ell(X + 2 + l, ey, 3, 3.2, [240, 230, 200], { flat: 1 }); p.ell(X + 9 + l, ey, 3, 3.2, [240, 230, 200], { flat: 1 }); p.rr(X + 2 + l, ey - 1, 2, 3, 0, MOUTH, { flat: 1 }); p.rr(X + 9 + l, ey - 1, 2, 3, 0, MOUTH, { flat: 1 }); p.set(X + 2 + l, ey - 1, GLOW2); p.set(X + 9 + l, ey - 1, GLOW2); }
      p.line(X - 10 + l, ey + 2, X - 6 + l, ey + 4, R.wet);
      p.line(X-2+l,ey+3,X+1+l,ey+3,brasa,2);
      p.line(X+10+l,ey+3,X+12+l,ey+3,brasa,2);
      if (!q.face) for (const dx of [2, 9]) p.set(X + dx + l, ey - 1, GLOW2);
      p.line(X + 3 + l, ey + 5, X + 8 + l, ey + 5 + (q.an === 'strike' ? 2 : 0), MOUTH);
      // burbuja
      const bx = X+8+l+q.eco, by = G-h*2-3-q.gesto;
      p.ell(bx,by,3,3, R.lt); p.line(bx-2,by-1,bx-1,by-2,filo);
      p.line(X-3+l,ey-5,X+2+l,ey-7,R.wet);
      p.line(X-5+l,ey-4,X-3+l,ey-5,filo); } });

  // CHISPÓN: bola eléctrica flotante con picos en zigzag
  foe('chispa', { meta: { head: 44, half: 18, shw: 6 }, stat: { n: 'Chispón', hp: 90, atk: 17, def: 7, spd: 12, sk: [['Chispazo', 1.05, 'leap'], ['Estática', .6, 'spore']], fcol: ['#fff27a', '#ffb02a'] },
    seal: { w: ['golpe'], s: ['magia'], nombre: 'Hibana, la chispa del farol' },
    paint: (p, q, X, G) => { const R = { core: ramp('#ffd84a', ['#ff7a2a', .2]), hot: ramp('#fff6b0'), bolt: [255, 250, 200], dk: kr('#5a3aa0', .4) }; const fy = G - 26 + q.bob + q.vaiven, l = q.lean || 0;
      for (let j = 0; j < 8; j++) {
        const a = j * .7854 + q.eco * .06;
        const r = 19 + j%2 * 4 + q.gesto;
        pluma(p,X+l,fy,Math.cos(a)*r,Math.sin(a)*r,5,-3,j%2 ? R.core : lacquer);
        p.line(X+l + Math.cos(a)*11,fy + Math.sin(a)*11,
          X+l + Math.cos(a)*r,fy + Math.sin(a)*r,R.bolt);
      }
      p.ell(X+l,fy,12,12,lacquer); p.ell(X + l, fy, 11, 11, R.core); p.ell(X + l - 2, fy - 2, 5, 5, R.hot);
      // cara traviesa
      p.poly([[X - 7 + l, fy - 6], [X - 3 + l, fy - 12], [X - 4 + l, fy - 6], [X + l, fy - 7], [X - 6 + l, fy]], R.hot);
      p.rr(X+l-1,fy-4,11,7,3,ink);
      geye(p, X + l, fy - 3, q, 3, 4, filo); geye(p, X + l + 5, fy - 3, q, 3, 4, filo);
      p.line(X + l + 2, fy + 4, X + l + 7, fy + 4, MOUTH); if (q.an === 'strike' || q.an === 'wind') p.rr(X + l + 3, fy + 4, 4, 3, 1, MOUTH, { flat: 1 });
      // rayitos sueltos
      const r = 3; for (let k = 0; k < 3; k++) { const a = hash(r, k) * 6.28 + q.vaiven*.13, x0 = X + l + Math.cos(a) * 17, y0 = fy + Math.sin(a) * 17; p.line(x0, y0, x0 + 3, y0 + 2, R.bolt); p.line(x0 + 3, y0 + 2, x0 + 1, y0 + 5, R.bolt); }
      // sombra de base: un hilo de humo violeta
      p.cap(X + l, fy + 12, X + l - 2 + q.eco, fy + 18, 1.5, R.dk, { r1: .6 }); } });

  // ROCALÍN: roca con musgo, brazos cortos y grietas que brillan
  foe('roca', { meta: { head: 46, half: 23, shw: 14 }, stat: { n: 'Rocalín', hp: 140, atk: 15, def: 15, spd: 6, sk: [['Pedrada', 1.1, 'claw'], ['Derrumbe', .65, 'spore']], fcol: ['#c8b8a0', '#6a5a4a'] },
    seal: { w: ['golpe', 'palabra'], s: ['corte', 'dist'], nombre: 'Ishimaru, piedra del camino' },
    paint: (p, q, X, G) => { const R = { st: kr('#777caa', .21), dk: kr('#6a6058', .45), moss: kr('#6aa04a', .35), crack: [255, 170, 90] }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      p.rr(X - 10 - s * 3, G - 7, 8, 7, 3, R.dk); p.rr(X + 3 + s * 3, G - 7, 8, 7, 3, R.dk);
      for (const dx of [-6,7]) p.cap(X+dx,G-12+b,X+dx+q.vaiven*.4,G-5,3,R.dk);
      p.cap(X - 11 + l, G - 22 + b, X - 15 + l, G - 13 + b, 4, R.dk);
      p.poly([[X - 13 + l * .5, G - 8 + b], [X - 15 + l, G - 22 + b], [X - 8 + l, G - 36 + b], [X + 6 + l, G - 38 + b], [X + 15 + l, G - 26 + b], [X + 13 + l * .5, G - 8 + b]], R.st);
      p.poly([[X - 8 + l, G - 36 + b], [X + 6 + l, G - 38 + b], [X + 12 + l, G - 31 + b], [X + 1 + l, G - 30 + b], [X - 9 + l, G - 31 + b]], R.moss);
      for (let i = 0; i < 5; i++) p.set(X - 7 + i * 4 + l, G - 30 + b + (i % 2), R.moss[1]);
      // Planos de pizarra y pestaña de musgo sobre los ojos.
      const u = X+l, v = G-24+b;
      p.poly([[u-11,v-4],[u,v-5],[u+2,v+4],[u-7,v+11],[u-12,v+8]],R.st[3],{flat:1});
      p.poly([[u-7,v+11],[u+3,v+4],[u+12,v+4],[u+12,v+12],[u+5,v+15]],R.st[1],{flat:1});
      p.rr(u,v-5,14,7,2,ink);
      p.line(u,v-6,u+11,v-7,R.moss[3],2);
      pluma(p,u-5,v-8,-10,-8+q.vaiven,4,2,bosque);
      flor(p,u-7,v-13,coral);
      // Terrones escalonados y mata que cede al peso de la piedra.
      for (let i=0;i<3;i++) p.ell(X-7+l+i*5,G-36+b-i%2*2,4,3,R.moss);
      hoja(p,X-2+l,G-37+b,-7+q.vaiven,-8,R.moss);
      hoja(p,X-2+l,G-37+b,6+q.eco,-11,jade);
      p.poly([[X-13+l,G-21+b],[X-8+l,G-29+b],[X-10+l,G-17+b],[X-7+l,G-10+b]],R.dk);
      p.line(X-11+l,G-10+b,X+10+l,G-10+b,R.dk[1]);
      p.line(X-5+l,G-32+b,X+5+l,G-33+b,R.moss[4]);
      R.crack = mix([255,110,55],filo,.4+q.eco*.14);
      // grietas que brillan
      p.line(X - 6 + l, G - 14 + b, X - 2 + l, G - 19 + b, R.crack); p.line(X - 2 + l, G - 19 + b, X - 4 + l, G - 23 + b, R.crack); p.line(X + 8 + l, G - 12 + b, X + 10 + l, G - 17 + b, R.crack);
      p.line(X - 9 + l, G - 30 + b, X - 5 + l, G - 26 + b, R.crack);
      p.line(X - 5 + l, G - 26 + b, X - 7 + l, G - 22 + b, R.crack);
      p.line(X - 7 + l, G - 22 + b, X - 3 + l, G - 20 + b, R.crack);
      geye(p, X + 2 + l, G - 27 + b, q, 3, 2, R.crack); geye(p, X + 8 + l, G - 27 + b, q, 3, 2, R.crack); p.line(X + 1 + l, G - 29 + b, X + 5 + l, G - 28 + b, R.dk[0]); p.line(X + 7 + l, G - 28 + b, X + 11 + l, G - 29 + b, R.dk[0]);
      p.line(X + 4 + l, G - 22 + b, X + 9 + l, G - 22 + b, MOUTH);
      const a = brazo(q,.9); p.cap(X + 12 + l, G - 22 + b, X + 12 + l + Math.cos(a) * 9, G - 22 + b + Math.sin(a) * 9, 4, R.st); p.ell(X + 12 + l + Math.cos(a) * 10, G - 22 + b + Math.sin(a) * 10, 4.5, 4.5, R.dk);
      const fx = X+12+l+Math.cos(a)*10, fy = G-22+b+Math.sin(a)*10;
      for (let k=-3;k<=3;k+=3) p.rr(fx+k-1,fy-4,3,7,1,R.st);
      p.line(fx-3,fy-2,fx+3,fy-2,R.crack); } });

  // ZUMBIDO: abeja de tinta (cuerpo rayado de tinta y oro, alas que vibran)
  const bee = (p, q, X, G, S = 1, crown) => {
    if (S === 1 && q.vaiven == null) q = reposo('zumbi',q);
    const R = { y: kr('#e8b02a', .35), k: ramp('#2a1a3a'), wing: [210, 220, 255], st: ramp('#d8d0e0'), ink: ramp('#4a2a7a') }; const fy = G - 26 * S + q.bob * 2 + Math.sin(q.sway || 0) * 1.5, l = q.lean || 0; const x = X + l;
    // alas (se abren y cierran por cuadro)
    const wf = S===1 ? [1,.73,.55,.76,1,.72,.55,.76][q.i||0] : (q.i || 0) % 2 ? .55 : 1, WR = ramp('#b8c8f0', ['#8a6ad8', .25]); for (const [dx, k, an] of [[-4, .8, -.5], [1, 1, -.15]]) { const cx = x + dx * S + Math.sin(an) * 7 * S * wf, cy = fy - 5 * S - Math.cos(an) * 7 * S * wf; p.ell(cx, cy, 3.2 * S * k, 7 * S * wf * k, WR, { b: .25 }); p.line(x + dx * S, fy - 4 * S, cx + Math.sin(an) * 4 * S * wf, cy - Math.cos(an) * 4 * S * wf, WR[1]); }
    // abdomen rayado y aguijón
    p.ell(x - 8 * S, fy + 2 * S, 9 * S, 7 * S, R.y); for (let k = -1; k <= 1; k++) p.ell(x - 8 * S + k * 5 * S, fy + 2 * S, 1.6 * S, 6.6 * S, R.k, { clip: (xx, yy) => Math.hypot((xx - x + 8 * S) / 9 / S, (yy - fy - 2 * S) / 7 / S) < 1 });
    p.poly([[x - 16 * S, fy + 1 * S], [x - 22 * S, fy + 5 * S], [x - 15 * S, fy + 5 * S]], R.st);
    // tórax y cabeza
    p.ell(x + 1 * S, fy, 6 * S, 5.5 * S, R.k); p.ell(x + 8 * S, fy - 1 * S, 6 * S, 5.5 * S, R.y);
    if (S !== 1) { p.line(x + 10 * S, fy - 6 * S, x + 13 * S, fy - 11 * S, R.k[2]); p.line(x + 6 * S, fy - 6 * S, x + 7 * S, fy - 11 * S, R.k[2]); p.set(x + 13 * S, fy - 12 * S, R.ink[4]); p.set(x + 7 * S, fy - 12 * S, R.ink[4]); }
    if (S > 1.5) { if (q.face === 1) p.line(x + 8 * S, fy - 2 * S, x + 11 * S, fy - 1 * S, [255, 240, 140]); else { p.ell(x + 10 * S, fy - 2 * S, 2.2 * S, 2.6 * S, [255, 240, 140], { flat: 1 }); p.ell(x + 10.6 * S, fy - 2 * S, 1 * S, 1.8 * S, MOUTH, { flat: 1 }); p.set(x + 9.4 * S, fy - 3.4 * S, GLOW2); } } else geye(p, x + 9 * S, fy - 3 * S, q, Math.round(3 * S), Math.round(3 * S), [255, 240, 140]); p.line(x + 9 * S, fy + 2 * S, x + 12 * S, fy + 2 * S, MOUTH);
    p.line(x + 4 * S, fy + S, x + 6 * S, fy + 2 * S, [238, 111, 66]);
    p.line(x - 3 * S, fy - 4 * S, x - 2 * S, fy, R.y[4]);
    if (S===1) {
      pluma(p,x-3,fy-2,-13,-21*wf,5,-3,agua);
      pluma(p,x,fy,-5,-25*wf,5,3,WR);
      p.line(x,fy-3,x-5,fy-21*wf,filo);
      pluma(p,x-11,fy+2,-13,6,3,-2,WR);
      p.line(x-16,fy+3,x-22,fy+6,filo);
      p.cap(x-6,fy-3,x-5,fy+4,1,R.k);
      p.ell(x+9,fy-2,5,4,ink);
      geye(p,x+8,fy-4,q,5,4,agua[4]);
      // Gorro de tinta, polen y antenas que vibran con las alas.
      p.ell(x+7,fy-6,5,2,R.k);
      p.line(x+3,fy-6,x+11,fy-6,R.y[4]);
      for(const dx of [6,11]){
        p.cap(x+dx,fy-6,x+dx+q.vaiven,fy-12,1,R.k);
        p.ell(x+dx+q.vaiven,fy-12,1.7,1.7,R.y);
      }
      p.ell(x-3,fy+5,3.5,3,brass);
      p.line(x-5,fy+4,x-2,fy+3,filo);
      p.cap(x+1,fy+4,x+5+q.gesto,fy+9+q.eco,1.4,R.k);
    }
    // gotas de tinta que caen
    for (let k = 0; k < 2; k++) p.ell(x - 10 * S + k * 5 * S, fy + 10 * S + (S===1 ? (k ? q.eco : q.vaiven) + 2 : ((q.i || 0) + k) % 3 * 2), 1.3 * S, 1.8 * S, R.ink);
    // patitas
    for (let k = 0; k < 3; k++) p.line(x - 2 * S + k * 3 * S, fy + 5 * S, x - 4 * S + k * 3 * S, fy + 9 * S, R.k[1]);
    if (crown) { p.poly([[x + 4 * S, fy - 6 * S], [x + 5 * S, fy - 11 * S], [x + 7 * S, fy - 8 * S], [x + 9 * S, fy - 12 * S], [x + 11 * S, fy - 8 * S], [x + 13 * S, fy - 11 * S], [x + 13 * S, fy - 5 * S]], ramp('#f0c04a')); p.set(x + 9 * S, fy - 8 * S, [255, 80, 120]); } };
  E.paintBee = bee;
  foe('zumbi', { meta: { head: 44, half: 20, shw: 6 }, stat: { n: 'Zumbido', hp: 85, atk: 16, def: 7, spd: 16, sk: [['Picadura', 1.1, 'leap'], ['Tinta', .55, 'spore']], fcol: ['#8a5ad0', '#2a1a3a'] },
    seal: { w: ['dist', 'magia'], s: ['golpe'], nombre: 'Bunbun, abeja del templo' }, paint: (p, q, X, G) => bee(p, q, X, G, 1) });

  // cuadrúpedo felino (jaguar, lince, zorro): cuerpo, manchas, orejas y cola
  // felino de cuatro patas (rehecho 2026-12-20, Mario: «los villanos siguen burdos»): pecho hondo, cintura recogida, cadera redonda,
  // patas que se afinan hasta la pata con dedos, cuello que baja a una cabeza con hocico, mejillas, orejas redondeadas y ojos almendrados.
  // Mismas opciones que antes: R {fur, belly, spot, nose}, tails, ear, tuft, snout, eye, mask, spots, extra, S (escala).
  const cat4 = (p, q, X, G, o) => {
    if (o.jaguar) q = reposo('jagu', q);
    const R = o.R; const b = q.bob, l = q.lean || 0, s = q.step || 0, S = o.S || 1; const tw = Math.sin(q.sway || 0) * 2;
    const fija = q.quieto ? 0 : l, escucha = q.quieto ? q.vaiven*.55 : 0;
    const D = R.furD || R.fur.map(c => mix(c, [30, 18, 50], .28)); const atk = q.an === 'strike' || q.an === 'follow', wnd = q.an === 'wind';
    const crouch = wnd ? 3 : 0, reach = atk ? 4 : 0;
    // cola: curva en S que sube, más fina en la punta
    if (o.tails) o.tails(p, q, X, G, b, tw); else { let px = X - 13 * S, py = G - 19 * S + b + crouch; for (let i = 1; i <= 7; i++) { const t = i / 7; const nx = X - 13 * S - t * 10 * S, ny = G - 19 * S + b + crouch - Math.sin(t * 2.6) * 9 * S - t * 4 * S + tw * t; p.cap(px, py, nx, ny, (2.4 - t * 1) * S, i > 5 ? R.spot : R.fur); px = nx; py = ny; } }
    // patas del lado lejano (más oscuras)
    p.cap(X - 9 * S, G - 16 * S + b + crouch, X - 12 * S - s * 3, G - 8 * S, 3.4 * S, D, { r1: 2.6 * S }); p.cap(X - 12 * S - s * 3, G - 8 * S, X - 10 * S - s * 3, G - 2, 2.2 * S, D, { r1: 1.8 * S }); p.ell(X - 9 * S - s * 3, G - 1.5, 2.8 * S, 1.6, D);
    p.cap(X + 9 * S + l * .5 + reach, G - 14 * S + b + crouch, X + 10 * S + fija * .5 + s * 3 + reach, G - 2, 2.4 * S, D, { r1: 1.9 * S }); p.ell(X + 11 * S + fija * .5 + s * 3 + reach, G - 1.5, 2.8 * S, 1.6, D);
    // cuerpo: cadera, cintura recogida y pecho hondo
    const by = G - 17 * S + b + crouch;
    p.ell(X - 8 * S + l * .2, by, 8 * S, 7 * S, R.fur); p.ell(X + l * .3, by + .5 * S, 11 * S, 6 * S, R.fur); p.ell(X + 8 * S + l * .4, by + 1 * S, 8 * S, 7.5 * S, R.fur);
    p.ell(X + 2 * S + l * .3, by + 5 * S, 10 * S, 3 * S, R.belly, { clip: (x, y) => y > by + 3 * S }); p.ell(X + 10 * S + l * .4, by + 4 * S, 4.5 * S, 4 * S, R.belly, { clip: (x, y) => y > by + 1 * S });
    // manchas (rosetas) solo dentro del cuerpo
    if (o.spots) o.spots.forEach(([dx, dy]) => { const cx = X + dx * S + l * .3, cy = G + dy * S + b + crouch; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) if (p.a(cx + ox, cy + oy)) p.set(cx + ox, cy + oy, R.spot[1]); if (p.a(cx, cy)) p.set(cx, cy, R.fur[2]); });
    // patas del lado cercano: muslo grande atrás, pata delantera recta
    p.cap(X - 7 * S, G - 16 * S + b + crouch, X - 9 * S + s * 3, G - 8 * S, 4 * S, R.fur, { r1: 3 * S }); p.cap(X - 9 * S + s * 3, G - 8 * S, X - 7 * S + s * 3, G - 2, 2.4 * S, R.fur, { r1: 2 * S }); p.ell(X - 6 * S + s * 3, G - 1.6, 3.2 * S, 1.8, R.fur);
    // La zarpa se recoge antes de extenderse. El otro apoyo se queda abajo.
    const fx = X + 12 * S + fija + reach * 3 - s * 3, fy = G - (atk ? 9 : wnd ? 4 : 0);
    p.cap(X + 11 * S + l, G - 15 * S + b + crouch, fx, fy - 2, 2.8 * S, R.fur, { r1: 2.1 * S });
    p.ell(fx + 1.5 * S, fy - 1.6, 3.4 * S, 1.8, R.fur);
    for (const d of [1,3]) {
      p.set(fx + d*S, fy - 1, R.fur[1]);
      if (atk) p.line(fx + 2*S, fy - d, fx + 5*S, fy - d - 2, filo);
    }
    if (S===1) {
      // Pelo del pecho y corvejones. La punta de cada garra queda en el suelo.
      for(const k of [-1,1]){
        const px = k>0 ? fx : X-7+s*3;
        const py = k > 0 ? fy : G;
        p.line(px-2,py-5,px+1,py-5,R.spot[2]);
        p.line(px-2,py-4,px,py-4,R.belly[3]);
      }
      p.poly([[X+6,by-5],[X+12,by-9],[X+17,by-4],[X+15,by+4],[X+12,by+1],[X+10,by+4]],R.belly);
      p.line(X-10,by-3,X-6,by+1,R.spot[1]);
      p.line(X-7,by-3,X-5,by-1,R.fur[4]);
    }
    // cabeza: cuello que baja, cráneo, mejillas con pelo, hocico claro, nariz y orejas redondeadas
    const hx = X + 18 * S + l + reach + escucha, hy = G - 24 * S + b + crouch * 1.5 + (q.quieto ? Math.round(q.eco*.4) - q.gesto*.5 : 0);
    p.cap(X + 12 * S + l, by - 3 * S, hx - 3 * S, hy + 1 * S, 4.5 * S, R.fur);
    const eh = (o.ear || 10) * .95 + (q.quieto ? q.gesto*.6 + q.eco*.35 : 0); p.poly([[hx - 6 * S, hy - 3 * S], [hx - 5 * S, hy - eh * S], [hx - 1 * S, hy - 5 * S]], R.fur); p.poly([[hx - 5 * S, hy - 4 * S], [hx - 4.5 * S, hy - (eh - 2) * S], [hx - 2.5 * S, hy - 5 * S]], R.nose, { flat: 0 });
    p.poly([[hx, hy - 5 * S], [hx + 2 * S, hy - (eh + .5) * S], [hx + 5 * S, hy - 4 * S]], R.fur); p.poly([[hx + 1 * S, hy - 5 * S], [hx + 2 * S, hy - (eh - 1.5) * S], [hx + 3.5 * S, hy - 4.5 * S]], R.nose, { flat: 0 });
    if (o.tuft) { p.line(hx - 5 * S, hy - eh * S, hx - 5 * S, hy - (eh + 3) * S, R.spot[2]); p.line(hx + 2 * S, hy - (eh + .5) * S, hx + 2 * S, hy - (eh + 3.5) * S, R.spot[2]); }
    p.ell(hx, hy, 8.6 * S, 7.8 * S, R.fur); p.ell(hx - 4.5 * S, hy + 3.5 * S, 4 * S, 3.2 * S, R.belly); // mejilla con pelo claro
    const sn = o.snout || 3.6; p.ell(hx + 5 * S, hy + 2.5 * S, sn * S, 2.8 * S, R.belly); p.poly([[hx + (4 + sn) * S, hy + .5 * S], [hx + (6.5 + sn * .5) * S, hy + .5 * S], [hx + (5.5 + sn * .5) * S, hy + 2 * S]], R.nose, { flat: 0 });
    p.line(hx + 6 * S, hy + 3 * S, hx + 6 * S, hy + 4 * S, R.spot[0]);
    if (o.mask) o.mask(p, hx, hy);
    // ojo almendrado con pupila de rendija y ceja
    const EC = o.eye || GLOW; if (q.face === 1) { p.line(hx + 1, hy - 2, hx + 4, hy - 1, EC); } else { p.line(hx + 1, hy - 2, hx + 4, hy - 2, EC); p.line(hx + 1, hy - 1, hx + 4, hy - 1, EC); p.set(hx + 3, hy - 2, [20, 10, 20]); p.set(hx + 3, hy - 1, [20, 10, 20]); p.set(hx + 1, hy - 2, [255, 255, 255]); p.line(hx, hy - 3, hx + 4, hy - 4, R.spot[0]); }
    for (const lado of [-1, 1]) {
      p.line(hx - 3 * S, hy + 3 * S, hx - 9 * S, hy + (3 + lado * 2) * S, R.belly[4]);
    }
    p.line(hx - 5 * S, hy - 5 * S, hx - 3 * S, hy - 2 * S, R.spot[1]);
    if (!q.face) p.set(hx + 2, hy - 2, GLOW2);
    // boca: abierta con colmillos al morder/rugir
    if (q.arm != null && q.arm < 0 || atk || wnd) { p.poly([[hx + 3 * S, hy + 4 * S], [hx + (6 + sn) * S, hy + 4 * S], [hx + 5 * S, hy + 7 * S]], [60, 16, 34], { flat: 1 }); p.set(hx + 4 * S, hy + 5 * S, [250, 250, 240]); p.set(hx + (5 + sn) * S, hy + 4 * S + 1, [250, 250, 240]); }
    if (S===1) {
      if (o.jaguar) {
        p.ell(hx-5,hy-7,4,4,R.fur);
        p.ell(hx-5,hy-7,2,2,R.spot);
      } else for (const d of [-1,1]) {
        const tx = d < 0 ? -8 : 5;
        pluma(p,hx-1,hy-3,tx,-eh+1,4,d*2,R.fur);
        pluma(p,hx+d*3,hy-4,tx*.6,-eh+4,2,d,R.nose);
      }
      for (let j = 0; j < 3; j++)
        pluma(p,hx-2,hy+3,-10+j,2+j*2,2,1,j===1?R.fur:R.belly);
      p.line(hx-6,hy-5,hx-4,hy-4,R.spot[2]);
      p.line(hx-5,hy-7,hx-3,hy-6,R.spot[1]);
      p.ell(hx+2,hy-1,4,3.3,MOUTH,{flat:1});
      if (q.face===3 || q.face===1) p.line(hx+1,hy-1,hx+4,hy-1,EC);
      else {
        p.ell(hx+2,hy-1,2.8,2.2,EC,{flat:1});
        p.line(hx+2,hy-3,hx+2,hy,MOUTH); p.set(hx+1,hy-2,GLOW2);
        p.line(hx-2,hy-5,hx+5,hy-3,MOUTH);
      }
      p.rr(hx+7,hy+1,3,2,1,MOUTH,{flat:1});
      if (o.tuft) {
        p.line(hx-5,hy-eh-3,hx-8+escucha,hy-eh-5,ink[3]);
        p.line(hx+2,hy-eh-3,hx+4+escucha,hy-eh-5,ink[3]);
        p.cap(hx-7,hy+6,hx-4,hy+10,1.8,jade);
      }
    }
    if (o.extra) o.extra(p, q, X, G, hx, hy, b, l); };
  E.paintCat4 = cat4;
  foe('linci', { meta: { head: 40, half: 26, shw: 14 }, stat: { n: 'Lince sin nombre', hp: 120, atk: 18, def: 8, spd: 17, sk: [['Zarpazo', 1.05, 'leap'], ['Mordisco', .9, 'claw']] },
    seal: { w: ['dist', 'golpe'], s: ['corte'], nombre: 'Yamaneko, el que mira la nieve' },
    paint: (p, q, X, G) => { const T = [KAGE, .24]; cat4(p, q, X - 2, G, { R: { fur: ramp('#d89560', T), belly: ramp('#efe6d6', T), spot: ramp('#4a3a30', T), nose: ramp('#e7a39a', T) }, tuft: 1, ear: 11, eye: [190, 255, 200],
      spots: [[-9, -21], [-3, -23], [3, -22], [8, -20], [-6, -17]],
      tails: (p, q, X, G, b, tw) => { p.cap(X - 14, G - 19 + b, X - 18, G - 22 + b + tw, 2.4, ramp('#d89560', T)); p.ell(X - 18, G - 22 + b + tw, 2, 2, ramp('#2a2030')); },
      mask: (p, hx, hy) => { p.line(hx - 7, hy + 4, hx - 10, hy + 8, ramp('#efe6d6', T)[3]); p.line(hx - 6, hy + 5, hx - 8, hy + 9, ramp('#efe6d6', T)[2]); } }); } });

  // SERPIENTE SIN NOMBRE: enroscada, se alza con escamas y lengua
  foe('nessi', { meta: { head: 50, half: 22, shw: 13 }, stat: { n: 'Serpiente sin nombre', hp: 130, atk: 15, def: 11, spd: 9, sk: [['Mordida', 1.05, 'leap'], ['Olvido', .6, 'spore']], fcol: ['#7ae0c8', '#2a6a6a'] },
    seal: { w: ['corte', 'palabra'], s: ['golpe'], nombre: 'Hebi, la guardiana del pozo' },
    paint: (p, q, X, G) => { const R = { sc: kr('#21b990', .31), bel: kr('#e8d890', .45), dk: kr('#1f5a4a', .5) }; const b = q.bob, l = q.lean || 0;
      p.ell(X - 2, G - 5, 15, 5, R.sc); p.ell(X - 2, G - 6, 9, 3, R.dk, { clip: (x, y) => y < G - 6 });
      p.ell(X - 4, G - 10, 11, 4.5, R.sc);
      // cuello que se alza en S
      const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([X + 2 + Math.sin(t * 3.3 + Math.sin(q.sway || 0) * .5) * 5 + t * (6 + l * 1.5), G - 12 - t * (28 + b)]); }
      for (let k = 0; k < pts.length - 1; k++) p.cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 4.8 - k * .15, R.sc);
      for (let k = 1; k < pts.length - 1; k++) p.ell(pts[k][0] + 2, pts[k][1], 1.6, 2.2, R.bel, { flat: 0 });
      for (let k = 0; k < pts.length; k += 2) p.set(pts[k][0] - 2, pts[k][1], R.dk[3]);
      for (let k=0;k<3;k++) {
        p.line(X-13+k*5,G-10,X-10+k*5,G-8,R.bel[3]);
        p.line(X-12+k*5,G-6,X-9+k*5,G-4,R.dk[1]);
      }
      const [hx, hy] = pts[10];
      // Capucha de cobra. Se abre al preparar la mordida.
      for (let j = 0; j < 4; j++) {
        const w = 15 + q.gesto + (q.an === 'wind' ? 3 : 0);
        pluma(p,hx+2,hy+5,-w + q.eco,-13+j*8,5,j-2,j%2?R.sc:R.dk);
      }
      for (let k=0;k<3;k++) hoja(p,hx-1,hy+1+k*3,-9+q.eco, -6+k*5, k%2?jade:brass); p.ell(hx + 3, hy - 1, 7, 5, R.sc); p.ell(hx + 7, hy + 1, 4, 3, R.sc);
      p.poly([[hx - 2, hy - 4], [hx + 4, hy - 7], [hx + 6, hy - 4]], R.dk); // cresta
      geye(p, hx + 4, hy - 3, q, 3, 2, [200, 255, 150]); p.line(hx + 3, hy - 4, hx + 7, hy - 5, R.dk[0]);
      if (q.an === 'strike' || q.an === 'wind' || q.gesto || q.i===3 || q.i===4) { p.line(hx + 10, hy + 2, hx + 14, hy + 2, [230, 60, 80]); p.set(hx + 15, hy + 1, [230, 60, 80]); p.set(hx + 15, hy + 3, [230, 60, 80]); }
      p.line(hx + 6, hy + 2, hx + 10, hy + 2, MOUTH);
      p.line(hx+8,hy+3,hx+8,hy+5,filo);
      amuleto(p,hx-2,hy-4); } });

  // CORAL SIN NOMBRE: coral rosado con caparazón y un ojo grande
  foe('koral', { meta: { head: 46, half: 21, shw: 12 }, stat: { n: 'Coral sin nombre', hp: 125, atk: 14, def: 13, spd: 9, sk: [['Púas', .95, 'claw'], ['Marea Turbia', .6, 'spore']], fcol: ['#ffb0d0', '#4ab8ff'] },
    seal: { w: ['golpe', 'dist'], s: ['magia'], nombre: 'Sango, jardín del arrecife' },
    paint: (p, q, X, G) => { const R = { co: kr('#ff7a9a', .32), sh: kr('#e8d0b0', .4), dk: kr('#a83a6a', .4), eye: [255, 250, 220] }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      // patitas de cangrejo
      for (let k = 0; k < 3; k++) { p.cap(X - 6 + k * 6, G - 8, X - 9 + k * 6 + s * 2 * (k % 2 ? 1 : -1), G - 1, 1.4, R.dk); }
      // caparazón
      p.ell(X + l * .4, G - 13 + b, 13, 8, R.sh); for (let k = -2; k <= 2; k++) p.line(X + k * 4 + l * .4, G - 20 + b, X + k * 5 + l * .4, G - 7 + b, R.sh[1]);
      // ramas de coral
      const br = (x, y, a, len, d) => { if (d > 3 || len < 2) return; const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len; p.cap(x, y, x1, y1, 2.2 - d * .4, R.co); p.set(x1, y1 - 1, R.co[4]); br(x1, y1, a - .5 + Math.sin(q.sway || 0) * .08, len * .72, d + 1); br(x1, y1, a + .45, len * .66, d + 1); };
      br(X - 5 + l * .5, G - 19 + b, -1.9, 9, 0); br(X + 4 + l * .5, G - 20 + b, -1.3, 10, 0); br(X - 10 + l * .5, G - 16 + b, -2.4, 7, 1);
      const u = X + l, v = G - 15 + b;
      for (let j = 0; j < 3; j++)
        pluma(p,u-4,v-1,-14 + j*2,-6-j*5+q.eco,4,-3,j%2 ? jade : agua);
      flor(p,u-8,v-6,coral);
      ojoViajero(p,u+7,v,q,5);
      p.line(X-10,G-10+b,X-5,G-8+b,R.co[2]);
      p.ell(X-5+l,G-17+b,3,3,brass); p.ell(X-6+l,G-18+b,1.6,1.6,ivory);
      p.ell(X+8+l,G-5+b,2.5,2,R.dk);
      // pinza
      const a = brazo(q,.5); const cx = X + 12 + l + Math.cos(a) * 6, cy = G - 10 + b + Math.sin(a) * 4; p.cap(X + 11 + l, G - 10 + b, cx, cy, 1.8, R.dk); p.ell(cx + 2, cy, 3.4, 2.6, R.co); p.cap(cx+1,cy-2,cx+5,cy-4-q.gesto,1.7,R.co,{r1:.8});
      pluma(p,cx,cy-1,9,-6-q.gesto,3,-2,R.co);
      pluma(p,cx,cy,9,1,3,1,R.dk);
      p.line(cx + 2, cy, cx + 5, cy, MOUTH); } });

  // GALLO SIN NOMBRE: cresta roja, cola de plumas en abanico
  foe('galo', { meta: { head: 50, half: 20, shw: 10 }, stat: { n: 'Gallo sin nombre', hp: 110, atk: 18, def: 9, spd: 14, sk: [['Picotazo', 1, 'claw'], ['Espolón', 1.1, 'leap']] },
    seal: { w: ['dist', 'magia'], s: ['golpe'], nombre: 'Tokinaki, el que anuncia el alba' },
    paint: (p, q, X, G) => { const R = { body: kr('#e8e0d0', .5), tail: kr('#2a5a5a', .35), tail2: kr('#c84a2a', .35), comb: ramp('#e83a3a', [KAGE, .25]), beak: ramp('#f0b030'), leg: ramp('#e0a030', [KAGE, .3]) }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      for (let j = 0; j < 6; j++) {
        const a = -1.78 - j * .36 + q.eco*.05;
        pluma(p,X-3,G-19+b,Math.cos(a)*24,Math.sin(a)*22,4,6,[bosque,R.tail,R.tail2][j%3]);
      }
      p.cap(X - 1, G - 12 + b, X - 2 - s * 3, G - 2, 1.2, R.leg); p.cap(X + 4, G - 12 + b, X + 5 + s * 3, G - 2, 1.2, R.leg); p.line(X - 4 - s * 3, G - 1, X + 0 - s * 3, G - 1, R.leg[3]); p.line(X + 3 + s * 3, G - 1, X + 8 + s * 3, G - 1, R.leg[3]);
      p.ell(X + 1 + l * .4, G - 18 + b, 10, 8, R.body); p.ell(X - 2 + l * .4, G - 18 + b, 6, 4.5, R.body, { b: -.15 });
      for (let k = 0; k < 3; k++) p.line(X - 6 + k * 3 + l * .4, G - 19 + b + k, X - 1 + k * 3 + l * .4, G - 16 + b + k, R.body[1]);
      const hx = X + 8 + l + q.vaiven*.6, hy = G - 31 + b - q.gesto;
      for (let k=0;k<3;k++) {
        const xx=X+k*3-7, yy=G-16+b;
        p.cap(xx+5,yy-2,xx,yy+3+q.eco*.6,2,R.tail,{r1:1});
        p.line(xx,yy+2,xx+3,yy-1,R.beak[4]);
      } p.cap(X + 5 + l * .6, G - 22 + b, hx, hy + 2, 4, R.body); p.ell(hx, hy, 5.5, 5, R.body);
      for (let k = 0; k < 3; k++) p.ell(hx - 2 + k * 2.5, hy - 5 - (k === 1 ? 1 : 0), 2, 2.6, R.comb);
      p.poly([[hx + 4, hy - 1], [hx + 9, hy + 1], [hx + 4, hy + 2]], R.beak); p.ell(hx + 3, hy + 4, 1.6, 2.4, R.comb);
      for (let j = 0; j < 3; j++) {
        pluma(p,hx+1,hy-3,-10+j*5,-6-j*2+q.vaiven,3,-2,R.comb);
        pluma(p,hx,hy+4,-11+j*3,4+j*2,3,-1,j%2?R.tail2:R.beak);
      }
      p.line(hx-6,hy-1,hx-4,hy+4,R.comb[3]);
      p.cap(hx-4,hy+6,hx+1,hy+6,1.4,R.comb);
      geye(p, hx + 1, hy - 1, q, 3, 3); } });

  // PEGASO SIN NOMBRE: caballito con alas, crin de humo
  foe('pegi', { meta: { head: 52, half: 26, shw: 14 }, stat: { n: 'Pegaso sin nombre', hp: 125, atk: 17, def: 10, spd: 15, sk: [['Coz', 1.05, 'leap'], ['Ventisca de Plumas', .6, 'spore']], fcol: ['#e0e8ff', '#8a9ad8'] },
    seal: { w: ['corte', 'palabra'], s: ['dist'], nombre: 'Tenma, potro de las nubes' },
    paint: (p, q, X, G) => { const R = { body: kr('#d8d4e8', .5), dk: kr('#8a86a8', .5), mane: ramp('#8a6ad8', [KAGE, .2]), hoof: ramp('#3a2c40'), wing: kr('#f0f0ff', .35) }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      // ala de atrás
      const wa = Math.sin(q.sway || 0) * .25 + (q.an === 'wind' ? -.5 : 0);
      const wing = (ox, k) => {
        for (let j = 0; j < 6; j++) {
          const a = -2.86 + j * .32 + wa, r = (18 + j * 2) * k;
          pluma(p,X+ox,G-22+b,Math.cos(a)*r,Math.sin(a)*r,4,-4,k<1 ? R.dk : R.wing);
        }
      };
      wing(-4, .85);
      p.cap(X - 10, G - 16 + b, X - 12 - s * 4, G - 3, 2.2, R.dk); p.cap(X + 8, G - 16 + b, X + 8 + s * 4, G - 3, 2.2, R.dk);
      p.ell(X + l * .3, G - 19 + b, 13, 7, R.body);
      p.cap(X - 6, G - 15 + b, X - 7 + s * 4, G - 3, 2.4, R.body); p.cap(X + 10 + l * .5, G - 16 + b, X + 11 + (q.quieto ? 0 : l * .5) - s * 4, G - 3, 2.4, R.body);
      for (const x of [X - 12 - s * 4, X + 8 + s * 4, X - 7 + s * 4, X + 11 + (q.quieto ? 0 : l * .5) - s * 4]) p.rr(x - 2, G - 3, 4, 3, 1, R.hoof);
      // cola de humo
      for (let k = 0; k < 4; k++) p.ell(X - 14 - k * 2, G - 20 + b + k * 2 + Math.sin((q.sway || 0) + k) * 1.2, 2.6 - k * .3, 2, R.mane);
      for (let j = 0; j < 3; j++)
        pluma(p,X-10,G-21+b,-19+j*3,3+j*4+q.eco,4,5,j%2 ? lilac : R.mane);
      // cuello y cabeza
      const hx = X + 16 + l, hy = G - 33 + b; p.cap(X + 9 + l * .5, G - 21 + b, hx - 2, hy + 3, 4.6, R.body); p.cap(hx - 2, hy, hx + 6, hy + 4, 3.6, R.body, { r1: 2.8 });
      p.poly([[hx - 3, hy - 3], [hx - 2, hy - 8], [hx + 1, hy - 3]], R.body);
      for (let k = 0; k < 4; k++) pluma(p,hx-2,hy-2+k*3,-11,-7+k*3+q.vaiven,3,1,R.mane);
      geye(p, hx + 1, hy, q, 2, 2, [200, 220, 255]); p.set(hx + 8, hy + 4, R.dk[0]);
      p.line(hx+1,hy+4,hx+4,hy-1,brass[2]);
      p.line(hx-4,hy+3,hx+2,hy+5,ink[1]);
      p.cap(X+8,G-23+b,X+12,G-17+b,1.8,brass);
      amuleto(p,X+13,G-16+b);
      wing(-1, 1);
      for (let f=0; f<4; f++){
        const a = -2.19 + f*.23 + wa;
        p.line(X-1,G-26+b,X-1+Math.cos(a)*(12+f*2),G-26+b+Math.sin(a)*(12+f*2),R.mane[2]);
      }
      p.cap(X-5,G-29+b,X,G-24+b,2.4,brass);
      p.ell(X-3,G-27+b,2,2,jade); } });

  // TROL SIN NOMBRE: grandote encorvado con garrote y musgo
  foe('trolli', { meta: { head: 58, half: 26, shw: 16 }, stat: { n: 'Trol sin nombre', hp: 175, atk: 19, def: 14, spd: 6, sk: [['Garrotazo', 1.2, 'claw'], ['Ruido', .6, 'spore']], fcol: ['#d8c0a0', '#6a5a4a'] },
    seal: { w: ['magia', 'palabra'], s: ['golpe'], nombre: 'Ōyama, el del puente viejo' },
    paint: (p, q, X, G) => { const R = { sk: kr('#68ad7c', .36), dk: kr('#4a6a4a', .45), cl: kr('#8a5a3a', .4), rag: kr('#8a7a5a', .45), moss: kr('#5a8a3a', .3) }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      p.cap(X - 6, G - 14 + b, X - 8 - s * 4, G - 3, 4.5, R.dk); p.rr(X - 13 - s * 4, G - 5, 10, 5, 2, R.dk);
      p.cap(X - 6 + l, G - 34 + b, X - 13 + l, G - 20 + b, 4.2, R.dk);
      p.ell(X + l * .5, G - 26 + b, 14, 15, R.sk); p.ell(X + 3 + l * .5, G - 20 + b, 9, 8, R.sk, { b: .1 });
      p.poly([[X - 13 + l * .4, G - 18 + b], [X + 13 + l * .4, G - 18 + b], [X + 12 + l * .4, G - 10 + b], [X + 4, G - 12 + b], [X - 3, G - 9 + b], [X - 12 + l * .4, G - 11 + b]], R.rag);
      p.cap(X + 6, G - 14 + b, X + 7 + s * 4, G - 3, 4.5, R.sk); p.rr(X + 2 + s * 4, G - 5, 11, 5, 2, R.dk);
      // Cinto de esparto, remiendos y correa del garrote.
      p.cap(X-11,G-34+b,X+5,G-19+b,2.6,R.cl);
      p.line(X-10,G-35+b,X+4,G-22+b,R.rag[4]);
      p.cap(X-10,G-17+b,X+10,G-17+b,1.8,ink);
      amuleto(p,X+1,G-17+b);
      for(let k=0;k<3;k++) p.line(X-9+3*k,G-15+b,X-11+3*k,G-12+b,brass[3]);
      const u = X + l - 11, v = G - 33 + b;
      for (let j = 0; j < 4; j++)
        pluma(p,u+j*4,v,-12,-7-j*3+q.vaiven,5,3,j%2 ? bosque : R.moss);
      p.cap(u-3,v+4,u-9,v+16,5,R.sk,{r1:4});
      p.rr(u-14,v+14,11,10,4,R.dk);
      for (let j = 0; j < 3; j++) p.ell(u-12+j*3,v+21,1.8,2.5,ivory);
      flor(p,u-1,v-4,coral);
      // cabeza pequeña adelantada
      const hx = X + 9 + l * 1.3 + q.eco*.65, hy = G - 38 + b; p.ell(hx, hy, 7, 6.5, R.sk); p.ell(hx + 5, hy + 1, 3.4, 3, R.sk);
      for (let k = 0; k < 4; k++) p.set(hx - 6 + k * 3, hy - 6 + (k % 2), R.moss[3]); p.ell(hx - 2, hy - 5, 5, 2, R.moss, { clip: (x, y) => y < hy - 4 });
      geye(p, hx + 1, hy - 2, q, 2, 2, [255, 150, 90]); geye(p, hx + 5, hy - 2, q, 2, 2, [255, 150, 90]);
      p.line(hx + 1, hy + 3, hx + 6, hy + 3, MOUTH); p.set(hx + 2, hy + 2, [240, 236, 220]); p.set(hx + 5, hy + 2, [240, 236, 220]);
      for (const d of [-1,1]) {
        pluma(p,hx+d*3,hy-4,d*6,-9,3,d*2,ivory);
        p.cap(hx+3+d*4,hy+4,hx+3+d*5,hy+1,1.5,ivory,{r1:.7});
      }
      // brazo con garrote
      const a = brazo(q,.9); const ex = X + 11 + l + Math.cos(a) * 11, ey = G - 30 + b + Math.sin(a) * 11; p.cap(X + 10 + l, G - 30 + b, ex, ey, 4.2, R.sk);
      const ca = a - 1.6; p.cap(ex, ey, ex + Math.cos(ca) * 14, ey + Math.sin(ca) * 14, 2.2, R.cl, { r1: 4 }); p.set(ex + Math.cos(ca) * 10, ey + Math.sin(ca) * 10, R.cl[0]); p.set(ex + Math.cos(ca) * 12 + 1, ey + Math.sin(ca) * 12, R.cl[0]); for (const k of [8,12]) {
        const x=ex+Math.cos(ca)*k, y=ey+Math.sin(ca)*k;
        p.cap(x-Math.sin(ca)*3,y+Math.cos(ca)*3,x+Math.sin(ca)*3,y-Math.cos(ca)*3,1.2,brass);
      }
      p.ell(ex, ey, 3.6, 3.6, R.sk); p.line(ex-2,ey-1,ex+1,ey-1,R.dk[1]); } });

  // ILUSIÓN DE CUERVO: karasu-tengu fantasma azul (sombras de Kurogane)
  foe('tengu_il', { meta: { head: 52, half: 20, shw: 9, glow: [140, 170, 255] }, stat: { n: 'Ilusión de cuervo', hp: 105, atk: 17, def: 9, spd: 15, sk: [['Picotazo', 1, 'claw'], ['Plumas Negras', .6, 'spore']], fcol: ['#c8d8ff', '#3a4a8a'] },
    seal: { w: ['palabra', 'magia'], s: ['dist'], nombre: 'Kage-karasu, eco de Kurogane' },
    paint: (p, q, X, G) => { const R = { f: ramp('#3a4070', ['#8ab0ff', .18]), lt: ramp('#6a7ab8'), robe: ramp('#2a3060', ['#8ab0ff', .1]), beak: ramp('#e0b050'), tok: ramp('#c8303c') }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      // alas desplegadas
      const wa = (q.an === 'wind' ? -.4 : 0) + Math.sin(q.sway || 0) * .12; for (let f = 0; f < 6; f++) { const a = -2.6 + f * .2 + wa; p.cap(X - 3, G - 30 + b, X - 3 + Math.cos(a) * (18 + f), G - 30 + b + Math.sin(a) * (18 + f), 2.4, R.f, { r1: 1.2 }); }
      for (let j = 0; j < 6; j++) {
        const a = -3.17 + .31 * j + wa;
        pluma(p,X,G-29+b,Math.cos(a)*28,Math.sin(a)*29,4,-3,j%2 ? R.f : R.lt);
      }
      // ropa con borde que se deshace en humo
      p.poly([[X - 8 + l * .5, G - 30 + b], [X + 8 + l * .5, G - 30 + b], [X + 11, G - 6], [X + 6, G - 3], [X + 2, G - 6], [X - 3, G - 2], [X - 7, G - 6], [X - 11, G - 4]], R.robe);
      p.line(X - 2 + l * .5, G - 30 + b, X + 3 + l * .3, G - 16 + b, R.lt[3]); p.rr(X - 8 + l * .4, G - 18 + b, 17, 2, 0, R.tok);
      for (let f=0;f<5;f++) {
        const a=-2.5 + f*.2 + wa;
        p.line(X-5,G-35+b,X-3+Math.cos(a)*(16+f),G-30+b+Math.sin(a)*(16+f),R.lt[4]);
      }
      for (const dx of [-6,-2,2,6]) p.line(X+dx*.75,G-15+b,X+dx+q.eco,G-7,R.lt[2]);
      amuleto(p,X+1,G-17+b);
      for (const d of [-1,1]) pluma(p,X-5,G-22+b,-17+d*4,10+d*5+q.eco,4,2,R.tok);
      // pompones del yuigesa
      for (let k = 0; k < 3; k++) p.ell(X - 4 + k * 4 + l * .5, G - 27 + b, 1.6, 1.6, ramp('#f0f0f8'));
      const hx = X + 3 + l, hy = G - 38 + b; p.ell(hx, hy, 7, 7, R.f);
      p.poly([[hx + 4, hy - 2], [hx + 14, hy + 2], [hx + 4, hy + 3]], R.beak); p.line(hx + 5, hy + 1, hx + 12, hy + 2, R.beak[1]);
      p.rr(hx - 2, hy - 10, 4, 3, 1, ramp('#1a1a2a')); // tokin
      p.line(hx-2,hy-8,hx+1,hy-8,lacquer[3]);
      p.line(hx-2,hy-9,hx-6+q.eco,hy-11,brass[3]);
      geye(p, hx + 1, hy - 2, q, 3, 3, [160, 220, 255]);
      const a = brazo(q,.9); p.cap(X + 6 + l, G - 26 + b, X + 6 + l + Math.cos(a) * 9, G - 26 + b + Math.sin(a) * 9, 2.2, R.robe);
      // abanico de hoja (hauchiwa)
      const fx = X + 6 + l + Math.cos(a) * 10, fy = G - 26 + b + Math.sin(a) * 10; for (let k = -2; k <= 2; k++) p.ell(fx + Math.cos(a - 1.2 + k * .3) * 6, fy + Math.sin(a - 1.2 + k * .3) * 6, 2.4, 2.4, ramp('#5a8a4a', [KAGE, .3])); } });

  // ZORRO DE ESPEJO: kitsune blanco con máscara roja y espejito
  foe('kitsu_il', { meta: { head: 44, half: 24, shw: 12, glow: [255, 150, 220] }, stat: { n: 'Zorro de espejo', hp: 100, atk: 13, def: 8, spd: 15, sk: [['Kitsunebi', .95, 'spore'], ['Mordisco', 1, 'claw']], fcol: ['#8ad0ff', '#ffffff'] },
    seal: { w: ['corte', 'golpe'], s: ['magia'], nombre: 'Kagami-gitsune, reflejo de Hoshi' },
    paint: (p, q, X, G) => { const T = ['#ff9ad8', .15]; const R = { fur: ramp('#f4eef0', T), belly: ramp('#ffffff', T), spot: ramp('#e03a4a'), nose: ramp('#3a2a3a'), tail: ramp('#fff6f8', T) };
      cat4(p, q, X - 2, G, { R, ear: 12, snout: 4.4, eye: [255, 120, 160],
        tails: (p, q, X, G, b, tw) => {
          for (let k = 0; k < 3; k++) {
            const a = -1.35 - k*.85 + tw*.09 - q.gesto*.12, dx = Math.cos(a)*17, dy = Math.sin(a)*19;
            pluma(p,X-12,G-17+b,dx,dy,5,-1,k===1 ? R.tail : R.fur);
            pluma(p,X-12+dx*.7,G-17+b+dy*.7,dx*.35,dy*.35,3,1,coral);
          }
        },
        mask: (p, hx, hy) => { p.line(hx - 2, hy - 4, hx + 2, hy - 6, R.spot[3]); p.line(hx + 4, hy - 4, hx + 6, hy - 1, R.spot[3]); p.set(hx + 3, hy + 2, R.spot[3]); },
        extra: (p, q, X, G, hx, hy, b) => { // espejito redondo al cuello con destello
          p.cap(hx-9,hy+4,hx-3,hy+10,1.8,lacquer);
          p.ell(hx - 6, hy + 8, 4, 4, brass); p.ell(hx - 6, hy + 8, 2, 2, [200, 240, 255], { flat: 1 }); p.set(hx - 7, hy + 7, [255, 255, 255]); } }); } });

  // ALDEANO SIN NOMBRE / LEÑADOR SIN NOMBRE: gente gris sin cara (el Silencio les borró el nombre)
  const gente = (p, q, X, G, o) => { const R = { robe: kr(o.robe, .6), ob: kr(o.obi, .55), sk: kr('#c8b8b0', .6), hair: kr('#3a3440', .4), ink: ramp('#2a1a3a') }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
    const cx = X+l, cy = G-25+b;
    // El leñador lleva dos troncos. Hara cuida su última hogaza.
    if (o.kasa) {
      for (let j = 0; j < 2; j++) {
        const x = cx-14-j*5, y = cy-14+j*5;
        p.cap(x,y,x+7,cy+11,4,ramp('#96564b'));
        p.ell(x,y,4,3,brass);
        p.ell(x,y,2,1.5,ink);
        p.line(x-1,y+6,x+3,y+5,brass[3],2);
      }
    } else {
      const pan = ramp('#ec9540');
      p.cap(cx-13,cy-6,cx-17,cy+1,5,pan);
      for (let j = 0; j < 3; j++)
        p.line(cx-17+j*2,cy-j*3-2,cx-14+j*2,cy-j*3,filo);
      p.rr(cx-21,cy+1,12,9,3,R.ob);
      p.line(cx-20,cy+3,cx-11,cy+3,brass[3],2);
    }
    // La rodilla sale al coger peso; el talón y el borde del tabi se quedan fijos.
    for (const k of [-1,1]) {
      const fx = X + k*(6 + s*4), kx = fx + 1 + b;
      p.cap(cx+k*4,cy+9,kx,G-8+b,3,R.robe);
      p.cap(kx,G-8+b,fx,G-3,2.6,R.ink);
      p.rr(fx-3,G-4,8,4,1,R.ink);
      p.line(fx-2,G-2,fx+3,G-2,R.ob[4]); p.line(fx-1,G-5,fx+1,G-5,ivory[3]);
    }
    p.cap(cx-6,cy-3,cx-10,cy+4,3.6,R.robe);
    p.ell(cx-10,cy+6,2.6,2.6,R.sk);
    p.poly([[cx-9,cy-6],[cx+7,cy-7],[X+10,cy+15],[X-11,cy+15]],R.robe);
    p.poly([[cx-7,cy-7],[cx,cy-7],[cx+6,cy+4],[cx+2,cy+5]],R.ink);
    p.line(cx+6,cy-6,cx,cy+4,ivory[4]); p.line(cx-5,cy-6,cx+2,cy+4,ivory[3]);
    for(const dx of [-7,-3,1,5]) p.line(cx+dx,cy+6,X+dx-2,cy+13,R.robe[1]);
    p.line(X-10,cy+13,X+9,cy+13,R.ob[4]);
    p.rr(cx-9,cy+3,18,5,1,R.ob); p.line(cx-7,cy+4,cx+7,cy+4,brass[3]);
    p.rr(cx-9,cy+3,6,5,1,lacquer); amuleto(p,cx-5,cy+5);
    if (o.patt) for (const dx of [-7,-1,5]) rombo(p,X+dx,cy+11,2,lilac);
    // El nombre borrado es una máscara de tinta con ojos encendidos.
    const hx = cx+1, hy = cy-14 + Math.round(q.eco*.38);
    p.ell(hx,hy,9,9,R.hair);
    p.ell(hx+2,hy+1,8,7,R.ink);
    p.cap(hx-7,hy+4,hx+1,hy+8,2.2,R.ob);
    p.line(hx-6,hy+3,hx+1,hy+7,brass[3]);
    pluma(p,hx-4,hy+4,-14,-4+q.vaiven,4,-2,R.ob);
    p.line(hx-3,hy+5,hx-12,hy+5+q.eco,brass[3]);
    p.line(hx-7,hy+3,hx-6,hy+8,ivory[3]);
    geye(p,hx,hy,q,3,3); geye(p,hx+5,hy,q,3,3);
    p.line(hx+1,hy+5,hx+3,hy+6,lilac[2]);
    if (o.kasa) {
      p.poly([[hx-15,hy-3],[hx+15,hy-3],[hx,hy-14]],kr('#e6a44d',.2));
      for (const k of [-2,-1,0,1,2]) p.line(hx,hy-13,hx+k*6,hy-4,brass[k>0?1:4]);
      p.line(hx-13,hy-3,hx+13,hy-3,lacquer[2]);
      p.line(hx-10,hy-4,hx+7,hy-4,filo);
      p.cap(hx-9,hy-3,hx-11+q.eco,hy+5,1.2,lacquer);
      p.ell(hx-11+q.eco,hy+6,2,2,brass);
      pluma(p,hx-5,hy-9,-9+q.eco,-8,3,-2,bosque);
      pluma(p,hx-6,hy-8,-12,-3+q.eco,3,-2,jade);
      p.line(hx-12,hy-2,hx+13,hy-2,ink[0],2);
    } else {
      p.ell(hx-4,hy-10,4,4,R.hair);
      p.line(hx-6,hy-10,hx-2,hy-10,brass[4]);
      p.cap(hx-6,hy-3,hx+8,hy-5,2.2,lacquer);
      p.line(hx-5,hy-4,hx+6,hy-6,filo);
      pluma(p,hx-4,hy-3,-17,-4+q.eco,3,-2,lacquer);
      pluma(p,hx-6,hy-3,-11,-8+q.vaiven,3,1,lacquer);
    }
    const a = brazo(q,.74), ex = cx + 6 + Math.cos(a)*10, ey = cy - 2 + Math.sin(a)*10;
    p.cap(cx+5,cy-2,ex-2,ey,3.7,R.robe);
    p.line(ex-4,ey+2,ex-1,ey-3,R.robe[0]); p.line(ex-3,ey+2,ex,ey-3,ivory[3]);
    o.tool(p,ex,ey,a);
    p.ell(ex,ey,2.7,2.5,R.sk);
    p.line(ex-1,ey,ex+1,ey,R.hair[3]);
  };
  foe('sinnombre', { meta: { head: 52, half: 20, shw: 9 }, stat: { n: 'Aldeano sin nombre', hp: 115, atk: 16, def: 10, spd: 10, sk: [['Empujón', 1, 'claw'], ['Lamento', .55, 'spore']], fcol: ['#a8a0c0', '#3a3448'] },
    seal: { w: ['palabra', 'golpe'], s: ['corte'], nombre: 'Señor Hara, el panadero' },
    paint: (p, q, X, G) => gente(p, q, X, G, { robe: '#537dcc', obi: '#ee5c47', bun: 1, patt: 1, tool: (p, ex, ey) => { p.line(ex, ey, ex + 2, ey - 12, kr('#a08060')[3], 2); for (let k = -2; k <= 2; k++) p.line(ex + 2, ey - 12, ex + 2 + k * 2, ey - 18, kr('#d8c890')[3]); } }) });
  foe('sinnombre2', { meta: { head: 56, half: 21, shw: 10 }, stat: { n: 'Leñador sin nombre', hp: 135, atk: 18, def: 11, spd: 9, sk: [['Hachazo', 1.15, 'claw']] },
    seal: { w: ['palabra', 'dist'], s: ['golpe'], nombre: 'Gonta, leñador del monte' },
    paint: (p, q, X, G) => gente(p, q, X, G, { robe: '#379879', obi: '#612c63', kasa: 1, tool: (p, ex, ey, a) => { const ba = a - 1.65, L = 14; const tx = ex + Math.cos(ba) * L, ty = ey + Math.sin(ba) * L; p.line(ex - Math.cos(ba) * 3, ey - Math.sin(ba) * 3, tx, ty, kr('#8a5a32')[3], 2); p.poly([[tx - 1, ty - 1], [tx + Math.cos(ba + 1.57) * 6, ty + Math.sin(ba + 1.57) * 6], [tx + Math.cos(ba + 1.57) * 6 - Math.cos(ba) * 6, ty + Math.sin(ba + 1.57) * 6 - Math.sin(ba) * 6], [tx - Math.cos(ba) * 4, ty - Math.sin(ba) * 4]], ramp('#c8d0dc')); } }) });

  // RAÍZ DE SOMBRA: maraña de raíces con un ojo (bosque de Aokigahara)
  foe('raiz', { meta: { head: 50, half: 20, shw: 13 }, stat: { n: 'Raíz de sombra', hp: 125, atk: 16, def: 12, spd: 8, sk: [['Látigo de Raíz', 1, 'claw'], ['Atrapar', .65, 'spore']], fcol: ['#8a6a4a', '#3a2a1a'] },
    seal: { w: ['corte', 'magia'], s: ['golpe'], nombre: 'Nebari, raíz del árbol que recuerda' },
    paint: (p, q, X, G) => { const R = { w: kr('#97513c', .32), dk: kr('#3a2a20', .4), moss: kr('#5a9a4a', .3), eye: [255, 220, 90] }; const b = q.bob, l = q.lean || 0, sw = Math.sin(q.sway || 0);
      // raíces del suelo
      for (let k = -3; k <= 3; k++) p.cap(X + k * 3, G - 10, X + k * 6, G - 1, 2, R.dk, { r1: 1 });
      // tronco retorcido
      const tw = (t) => Math.sin(t * 5 + sw * .44) * 3 + t * l * 2;
      for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8; p.cap(X + tw(t0), G - 8 - t0 * 32 - b * t0, X + tw(t1), G - 8 - t1 * 32 - b * t1, 6 - k * .45, R.w); }
      p.line(X - 2, G - 10, X + tw(.7) - 2, G - 32, R.w[1]);
      // ramas-brazos que se enroscan
      const a = brazo(q,.9); const ax = X + tw(.6), ay = G - 28 - b;
      p.cap(ax, ay, ax + Math.cos(a - .6) * 9, ay + Math.sin(a - .6) * 9, 2.2, R.w); p.cap(ax + Math.cos(a - .6) * 9, ay + Math.sin(a - .6) * 9, ax + Math.cos(a) * 15, ay + Math.sin(a) * 15 - 3, 1.6, R.w, { r1: .8 });
      p.cap(ax - 2, ay - 2, ax - 10, ay - 10 + sw * 2, 2, R.w, { r1: .8 });
      for (const k of [-1,1]) {
        const x = X+tw(.95), y = G-40-b;
        hoja(p,x,y,11*k+q.eco,-7,jade);
        hoja(p,x,y,5*k+q.vaiven,-13,R.moss);
      }
      p.ell(X+tw(.95),G-42-b,3.3,3,brass);
      p.line(X-9,G-9,X-2,G-13,brass[2]);
      p.line(X+1,G-12,X+9,G-9,brass[2]);
      // Horquillas de un arce. Los brotes de otoño siguen las ramas.
      for (const d of [-1,1]) {
        const x = ax + 17*d, y = ay - 9 + q.vaiven*d + (d > 0 && q.an === 'strike' ? 10 : 0);
        p.cap(ax,ay-1,x-d*4,ay-1,3,R.w);
        p.cap(x-d*4,ay-1,x,y,2,R.w);
        p.line(ax+d*4,ay-3,x-d*3,ay-3,R.w[4]);
        for (let j = -1; j <= 1; j++)
          pluma(p,x,y,j*8 + q.eco,-11+Math.abs(j)*5,3,j*2,j ? lacquer : brass);
        flor(p,x,y,coral);
        pluma(p,X+d*4,G-9,d*13,-6+q.eco,4,d*2,bosque);
      }
      p.ell(ax+1,ay+5,9,8,R.w);
      p.line(ax-7,ay+6,ax-2,ay+11,R.w[1],2);
      // musgo y ojo
      p.ell(X + tw(.95), G - 40 - b, 6, 3.5, R.moss, { clip: (x, y) => y < G - 39 - b });
      const ex = X + tw(.55) + 1, ey = G - 24 - b * .5; p.ell(ex, ey, 3.6, 3, [30, 16, 24], { flat: 1 }); if (q.face === 1 || q.face === 3) p.line(ex - 2, ey, ex + 2, ey, R.eye); else { p.ell(ex, ey, 2.2, 2, R.eye, { flat: 1 }); p.rr(ex, ey - 1, 1, 3, 0, MOUTH, { flat: 1 }); } } });

  // CONSTELACIÓN OLVIDADA: espíritu-estrella azul con puntos unidos por líneas
  foe('estrella', { meta: { head: 48, half: 18, shw: 6, glow: [140, 180, 255] }, stat: { n: 'Constelación olvidada', hp: 120, atk: 18, def: 10, spd: 13, sk: [['Lluvia de Estrellas', .65, 'spore'], ['Destello', 1.05, 'leap']], fcol: ['#ffffff', '#8ab0ff'] },
    seal: { w: ['palabra', 'golpe'], s: ['magia', 'dist'], nombre: 'Hoshi-no-ko, la que tenía nombre en el cielo' },
    paint: (p, q, X, G) => { const R = { body: ramp('#3a4aa0', ['#0a0a30', .2]), lt: [200, 220, 255], st: [255, 250, 220] }; const fy = G - 30 + q.bob + q.eco, l = q.lean || 0, x = X + l;
      const pts = []; for (let k = 0; k < 10; k++) { const a = -1.5708 + k * .6283 + q.vaiven * .065, r = k % 2 ? 9 : 19; pts.push([x + Math.cos(a) * r, fy + Math.sin(a) * r]); }
      // Estelas del cometa en tres planos.
      for (let j = -1; j <= 1; j++)
        pluma(p,x-3,fy+3,-22+j*3,10+j*6+q.vaiven,4,-4,j ? lilac : agua);
      p.poly(pts, R.body);
      for (let k = 0; k < 10; k += 2) {
        p.poly([[x,fy],pts[k],pts[k+1]],k%4 ? lilac : agua);
        p.line(...pts[k],...pts[(k+9)%10],R.body[4]);
      }
      for (let k=0; k<10;k+=2) {
        const [cx,cy]=pts[k];
        p.line(cx,cy,x,fy,k%4 ? lilac[3] : R.lt);
        rombo(p,cx,cy,2,brass);
      }
      p.ell(x, fy, 8, 8, R.body, { b: .2 });
      // constelación interior: puntos y líneas
      const dots = [[-6, -8], [0, -3], [5, -6], [3, 4], [-4, 5]]; for (let k = 0; k < dots.length - 1; k++) p.line(x + dots[k][0], fy + dots[k][1], x + dots[k + 1][0], fy + dots[k + 1][1], [110, 140, 230]);
      dots.forEach(([dx, dy], k) => { p.set(x + dx, fy + dy, R.st); if (k % 2 === 0) { p.set(x + dx + 1, fy + dy, R.lt); p.set(x + dx, fy + dy + 1, R.lt); } });
      p.line(x - 6, fy - 4, x - 1, fy - 12, [125, 227, 255]);
      p.line(x + 1, fy - 10, x + 3, fy - 6, [243, 238, 255]);
      p.ell(x+1,fy,7,6,ink);
      p.line(x-4,fy+4,x-1,fy+6,agua[3]);
      p.line(x+2,fy-6,x+5,fy-4,lilac[3]);
      // cara
      if (q.face === 1 || q.face === 3) { p.line(x - 3, fy - 1, x - 1, fy, R.st); p.line(x + 2, fy - 1, x + 4, fy, R.st); } else { p.rr(x - 3, fy - 2, 2, 3, 1, R.st, { flat: 1 }); p.rr(x + 2, fy - 2, 2, 3, 1, R.st, { flat: 1 }); }
      if (q.an === 'strike' || q.an === 'wind') p.ell(x + .5, fy + 3, 1.6, 1.4, MOUTH, { flat: 1 });
      // estela que cae
      for (let k=0; k<3; k++) rombo(p,x-13-k*4+q.eco,fy+9+k*5,k===1 ? 3 : 2,k===1 ? brass : lilac); } });

  // BANDIDO DEL CALLEJÓN: gato ladrón enmascarado con fardo (encargos de Gion/Asakusa)
  foe('bandido', { meta: { head: 50, half: 20, shw: 9 }, stat: { n: 'Bandido del callejón', hp: 120, atk: 19, def: 10, spd: 17, sk: [['Robo Rápido', .9, 'claw'], ['Bomba de Humo', .6, 'spore']], fcol: ['#c8c0d0', '#5a5068'] },
    seal: { w: ['dist', 'golpe'], s: ['corte'], nombre: 'Nezumi-kozō, el que regala lo robado' },
    paint: (p, q, X, G) => { const R = { fur: kr('#8a7a6a', .45), cloth: kr('#3a3a5a', .35), sk: kr('#efe0cc', .4), bag: kr('#268781', .25), mask: ramp('#1a1a2a') }; const b = q.bob, l = q.lean || 0, s = q.step || 0;
      p.cap(X - 3, G - 12 + b, X - 5 - s * 4, G - 3, 2.6, R.cloth); p.cap(X + 3, G - 12 + b, X + 4 + s * 4, G - 3, 2.6, R.cloth);
      p.ell(X - 13 + l * .3, G - 26 + b, 7, 6, R.bag); p.line(X - 18, G - 28 + b, X - 8, G - 26 + b, R.bag[1]); p.cap(X - 8, G - 30 + b, X + 2 + l, G - 30 + b, 1, R.bag); // fardo con motivo karakusa
      for (let k = 0; k < 4; k++) p.set(X - 16 + k * 3, G - 24 + b + (k % 2), [90, 140, 90]);
      // Furoshiki anudado con dibujo de hojas en espiral.
      const u = X-14+l*.3, v = G-24+b;
      p.ell(u,v,9,8,R.bag);
      for (let k = 0; k < 3; k++) {
        const x = u - 6 + k*5, y = v + k%2*3;
        p.line(x,y,x+2,y-3,jade[4]);
        p.line(x+2,y-3,x+4,y-2,jade[4]);
        p.set(x+3,y-1,jade[4]);
      }
      pluma(p,u,v-6,-8,-6+q.eco,3,2,R.bag);
      pluma(p,u,v-6,3,-8+q.vaiven,3,1,R.bag);
      p.cap(X - 3 + l, G - 26 + b, X - 7 + l, G - 18 + b, 2.4, R.cloth);
      p.rr(X - 7 + l * .7, G - 29 + b, 14, 18, 4, R.cloth); p.rr(X - 7 + l * .5, G - 17 + b, 14, 2, 0, ramp('#a83a3a'));
      // cola
      p.cap(X - 6, G - 14 + b, X - 13, G - 9 + b + Math.sin(q.sway || 0) * 2, 1.8, R.fur, { r1: 1.2 });
      const hx = X + 2 + l, hy = G - 37 + b; p.poly([[hx - 6, hy - 3], [hx - 5, hy - 10], [hx - 1, hy - 5]], R.fur); p.poly([[hx + 2, hy - 5], [hx + 5, hy - 11], [hx + 7, hy - 3]], R.fur);
      p.ell(hx, hy, 7.5, 6.5, R.fur); p.ell(hx + 3, hy + 3, 4, 2.6, R.sk);
      for (const d of [-1,1]) {
        pluma(p,hx,hy-2,d*10,-12,4,d*2,R.fur);
        pluma(p,hx+d*4,hy-6,d*4,-5,2,0,coral);
        pluma(p,hx-3,hy-5,-17,-7 + q.eco + d*4,3,d*3,lacquer);
      }
      p.rr(hx - 6, hy - 3, 14, 4, 2, R.mask); // antifaz
      p.line(hx - 6, hy + 1, hx - 9, hy + 4, [230, 60, 83]);
      p.line(hx - 6, hy, hx - 12, hy + 1, [255, 141, 73]);
      geye(p, hx + 1, hy - 2, q, 2, 2); geye(p, hx + 5, hy - 2, q, 2, 2);
      p.line(hx + 6, hy + 3, hx + 10, hy + 2, R.sk[1]); p.line(hx + 6, hy + 4, hx + 10, hy + 5, R.sk[1]);
      p.line(X-6,G-28+b,X+4+l,G-17+b,brass[3]);
      p.line(X-7,G-27+b,X+3+l,G-16+b,R.mask[0]);
      amuleto(p,X-3,G-15+b);
      for(const dx of [-5,4]){
        const fx = X+dx+Math.sign(dx)*s*4;
        p.rr(fx-3,G-4,8,4,2,R.fur);
        p.line(fx-2,G-2,fx+2,G-2,ivory[2]);
      }
      p.cap(hx-5,hy-4,hx-14,hy-5+q.vaiven,1.6,lacquer);
      p.line(hx-6,hy-5,hx-12,hy-6+q.vaiven,brass[3]);
      // tenugui en la cabeza anudado bajo la nariz (clásico ladrón)
      p.poly([[hx - 7, hy - 4], [hx + 7, hy - 6], [hx + 6, hy - 8], [hx - 6, hy - 8]], kr('#4a6a8a', .3)); for (let k = 0; k < 5; k++) p.set(hx - 5 + k * 3, hy - 7, kr('#c8d8e8', .3)[3]);
      const a = brazo(q,.9); const ex = X + 5 + l + Math.cos(a) * 8, ey = G - 25 + b + Math.sin(a) * 8; p.cap(X + 5 + l, G - 25 + b, ex, ey, 2.4, R.cloth); p.ell(ex, ey, 2, 2, R.fur); p.poly([[ex,ey-1],[ex+7,ey-8-q.gesto],[ex+5,ey-2],[ex+1,ey+1]],jade);
      p.line(ex,ey,ex+7,ey-8-q.gesto,filo); p.line(ex-1,ey-3,ex+3,ey+1,brass[3]); } });

  // Yōkai de camino. Recetas originales sobre los dos perfiles del mapa:
  // se conservan las estadísticas, el tipo de ataque y la potencia de cada plaza.
  const ink = kr('#40335f'), brass = kr('#ffd063', .18), ivory = kr('#fff0be', .18);
  const lacquer = kr('#f44249', .28), jade = kr('#6bd5a2', .25), lilac = kr('#b275ff', .3);
  // Párpados recortados e iris de ámbar. El ojo lejano es más estrecho.
  const eyeYokai = (p, x, y, q, w = 5) => {
    const d = w === 4 ? 1 : -1, u = x + 2, v = y + 2;
    if (q.face === 1 || q.face === 3) {
      p.line(u - 3, v - d, u, v + 1, MOUTH, 2);
      p.line(u, v + 1, u + 3, v + d, MOUTH, 2);
      p.line(u-2,v+1,u+1,v+1,brass[3]);
      return;
    }
    p.ell(u, v, w - .5, 4.5, MOUTH, { flat:1 });
    p.ell(u, v, w - 1.5, 3.4, ivory);
    p.ell(u + 1, v, 2.3, 3, ink);
    p.line(u, v+1, u+1, v+1, [248, 143, 62]);
    p.set(u, v-2, GLOW2); p.set(u+1, v-2, GLOW2);
    p.line(u-d*3, v-(q.face===4 ? 1 : 3), u+d*4, v-4, MOUTH,2);
  };
  const yokai = (id, n, nombre, color, strong, skills, draw) => {
    const fur = kr(color, .18), shade = kr(color, .88);
    const stats = strong
      ? { hp: 140, atk: 19, def: 9, spd: 15, sk: [[skills[0], 1.1, 'leap']] }
      : { hp: 110, atk: 13, def: 8, spd: 10, sk: [[skills[0], .55, 'spore'], [skills[1], 1, 'claw']] };
    const seal = strong ? { w: ['dist', 'palabra'], s: ['corte'] } : { w: ['magia', 'corte'], s: ['golpe'] };
    foe(id, { meta: { shw: strong ? 14 : 10 }, stat: { n, ...stats, fcol: [color, '#c374ff'] }, seal: { ...seal, nombre },
      paint(p, q, X, G) {
        const wave = q.quieto ? q.vaiven : Math.round(Math.sin(q.sway || 0) * 2), step = Math.round((q.step || 0) * 4);
        const x = Math.round(X + (q.lean || 0)), y = Math.round(G - 23 + (q.bob || 0) + (q.an === 'wind' ? 2 : 0));
        const reach = q.an === 'strike' ? 5 : q.an === 'wind' ? -3 : q.gesto;
        const eyes = (dy = 0) => {
          eyeYokai(p, x - 5, y + dy, q);
          eyeYokai(p, x + 7, y + dy, q, 4);
          if (id !== 'kawataro') fangs(p, x + 1, y + dy + 6, 5, q.an === 'strike' ? 3 : q.face === 2 ? 1 : 0);
        };
        draw({ p, q, x, y, G, X, fur, shade, wave, step, reach, eyes });
      }
    });
  };

  // Animales de santuario. La cola doble, la máscara y las franjas se leen de perfil.
  const beast = kind => ({ p, q, x, y, G, X, fur, shade, wave, step, reach, eyes }) => {
    const cat = kind === 'cat', fox = kind === 'fox';
    for (const i of cat ? [0, 1] : [0]) {
      // Colas con peso distinto. Nekomata dibuja dos arcos desfasados.
      let u = x - 7, v = y + 11;
      for (let j = 1; j < 8; j++) {
        const t = j / 7, a = t * 2.8;
        const tx = x - 7 - Math.sin(a) * (cat ? 16 : 12) - t * (cat ? 6 : 4) + (i ? 7 : 0);
        const ty = y + 11 - t * (cat ? (i ? 35 : 20) : fox ? 34 : 23) + (i ? q.eco : wave) * t;
        const r = cat ? 2.6 : (fox ? 4.2 : 5) + Math.sin(t*3) * 2;
        const R = cat || fox ? (j >= 6 ? ivory : fur) : j%2 ? shade : ink;
        p.cap(u,v,tx,ty,r,R,{r1:j===7 ? (fox ? .5 : 2.5) : r});
        u = tx; v = ty;
      }
      if (cat) {
        pluma(p,u,v,3+wave,-9,4,-2,lacquer);
        p.ell(u,v,1.6,2,brass);
      }
    }
    for (const s of [-1, 1]) p.ell(X + s * (7 + step), G - 3, 5, 3, shade);
    for (const k of [-1,1]) {
      const sx=X+k*(7+step);
      p.cap(x+k*5,y+12,sx,G-5,3,shade);
      p.line(sx-2,G-3,sx+1,G-3,ivory[3]);
    }
    p.ell(x - 2, y + 11, 12, 9, fur);
    p.ell(x + 2, y + 13, 8, 7, ivory);
    const palma = cat ? 3 + q.eco : fox ? q.gesto : 3 - q.eco;
    p.cap(x - 9, y + 9, x - 9 - step, y + 14 - palma, 3, shade);
    p.ell(x-9-step,y+14-palma,3,3,ivory);
    p.cap(x + 9, y + 9, x + 13 + reach, y + 13 - wave - reach, 3, fur);
    p.ell(x, y + 8, 11, 3, lacquer);
    p.line(x-6,y+9,x+3,y+9,lacquer[1]);
    p.ell(x + 3, y + 11, 3, 3, brass);
    p.line(x + 2, y + 12, x + 4, y + 12, MOUTH);
    for (const s of [-1, 1]) {
      const a = x + s * 12 + (s < 0 ? q.eco : -wave) * .65;
      const b = y - (fox ? 22 : 18) + (s>0 ? q.gesto : -q.gesto);
      if (fox || cat) {
        p.poly([[a, b], [a - s * 10, y - 9], [a + s * 2, y - 4]], fur);
        p.poly([[a, b + 4], [a - s * 5, y - 8], [a, y - 5]], lacquer);
      } else {
        p.ell(a - s * 2, y - 11, 5, 5, shade);
        p.ell(a - s * 2, y - 11, 3, 3, ink);
      }
    }
    p.ell(x, y - 2, 14, 12, fur);
    p.ell(x + 3, y + 2, 10, 6, fox ? ivory : ink);
    if (fox) {
      for (const s of [-1, 1]) p.cap(x + 3 + s * 4, y - 3, x + 3 + s * 9, y - 7, 1.3, lacquer);
      p.poly([[x + 3, y - 12], [x + 5, y - 9], [x + 3, y - 5], [x + 1, y - 9]], brass);
    } else if (cat) {
      for (const i of [-6, -2, 2]) p.cap(x + i, y - 12, x + i + 2, y - 7, 1.7, shade, { r1: .6 });
    } else {
      p.ell(x - 1, y - 14 + wave, 7, 3, jade);
      p.line(x - 7, y - 14 + wave, x, y - 14 + wave, ink[1]);
    }
    if (cat) {
      p.cap(x-13,y+5,x-18,y+9+wave,1.5,lacquer);
      p.line(x-12,y+4,x-7,y+5,ivory[4]);
      p.line(x-14,y+7,x-7,y+6,ivory[3]);
      rombo(p,x+3,y-7,3,brass);
    } else if (fox) {
      for (const k of [-1,1]) {
        p.line(x+3+k*8,y+3,x+3+k*11,y+2,lacquer[3]);
        p.line(x+3+k*8,y+5,x+3+k*10,y+5,lacquer[2]);
      }
    } else {
      p.ell(x+2,y+4,6,3,ivory);
      hoja(p,x-2,y-13+wave,-7+q.eco,-7,jade);
      p.ell(x-6,y-5,4,2,ink);
      p.ell(x+7,y-5,3,2,ink);
    }
    for (const d of [-1,1]) {
      if (fox || cat) {
        pluma(p,x+d*9,y+3,d*10,-3+q.vaiven,4,d*2,fox ? ivory : fur);
        pluma(p,x+d*9,y+4,d*8,3,3,-d*2,fox ? ivory : lilac);
      }
      p.line(x+3+d*6,y+4,x+3+d*11,y+3,fox ? lacquer[3] : ivory[3]);
      p.line(x+3+d*6,y+6,x+3+d*11,y+6,fox ? lacquer[3] : ivory[3]);
    }
    if (cat) flor(p,x-8,y-8,coral);
    else if (fox) {
      pluma(p,x+3,y-7,-7,-6,2,1,lacquer);
      pluma(p,x+3,y-7,7,-6,2,-1,lacquer);
    } else {
      pluma(p,x,y-13,-9,-9+wave,4,-1,bosque);
      pluma(p,x,y-13,9,-7+q.eco,4,-2,jade);
      p.cap(x+3,y+9,x+7,y+16,4,brass);
      p.ell(x+7,y+16,5,3,ink);
      p.ell(x+7,y+16,4,2,ivory);
    }
    eyes(-1);
    p.rr(x+2,y+3,3,2,1,sombra,{flat:1});
    p.line(x-6,y+10,x-3,y+10,brass[3]);
  };
  yokai('nekomata', 'Nekomata', 'Suzu, las dos colas', '#aa75ee', true, ['Salto gemelo'], beast('cat'));
  yokai('yako', 'Yako', 'Akane, guardiana del torii', '#ff9947', true, ['Salto del zorro'], beast('fox'));
  yokai('baketanuki', 'Bake-danuki', 'Don, tambor del camino', '#bd7358', true, ['Panza de tambor'], beast('tanuki'));

  // Objetos que cobran vida. El papel se abre en pliegues y la lengua sigue al golpe.
  const paper = parasol => ({ p, q, x, y, X, G, fur, shade, wave, step, reach }) => {
    if (!parasol) y -= 3;
    if (parasol) {
      p.cap(x, y + 3, X + step, G - 5, 2, brass);
      p.rr(X + step - 5, G - 5, 13, 4, 1, ink);
      p.rr(X + step - 3, G - 6, 10, 2, 1, lacquer);
      p.cap(x + wave, y - 22, x, y - 12, 2, brass);
      p.ell(x+wave,y-22,3,2,lacquer);
      p.line(X+step-3,G-4,X+step+4,G-4,brass[4]);
      for (let i = -3; i < 3; i++) {
        const a = x + i * 7;
        p.poly([[x + wave, y - 19], [a, y + 3], [a + 3, y + 6], [a + 7, y + 3]], i % 2 ? shade : fur);
        p.line(a, y + 2, a + 3, y + 4, ivory[3]);
        p.line(x+wave,y-18,a,y+2,ink[2]);
        p.line(a+1,y,a+5,y+1,brass[4]);
        if (i===-3 || i===2) {
          p.line(a+3,y+4,a+3+q.eco,y+10,lacquer[2]);
          p.ell(a+3+q.eco,y+10,2,2,brass);
        }
      }
    } else {
      p.ell(x, y - 16, 6, 7, brass);
      p.ell(x, y - 16, 4, 5, ink);
      for (const s of [-1, 1]) p.cap(x + s * 4, y + 11, x + s * 6 + wave, y + 17 - s * wave, 2, lacquer);
      p.rr(x - 9, y - 17, 19, 30, 3, ink);
      p.rr(x - 13, y - 13, 27, 23, 7, fur);
      for (let j=-9;j<10;j+=4) {
        p.line(x-11,y+j,x+11,y+j,shade[1]);
        p.line(x-10,y+j-1,x-7,y+j-1,brass[4]);
      }
      for (const dy of [-15,11]) p.line(x-8,y+dy,x+8,y+dy,brass[3]);
      p.ell(x+9+q.eco,y+17,2.4,3,brass);
      p.ell(x-10+wave,y+17,2.4,3,brass);
    }
    if (parasol) {
      p.line(x+wave-5,y-13,x+wave+5,y-13,brass[3],2);
      p.line(x+wave-7,y-10,x+wave+7,y-10,lacquer[3]);
      pluma(p,x+wave,y-20,-13,-4+q.eco,4,2,lacquer);
      pluma(p,x+wave,y-20,-8,-10+wave,3,2,lacquer);
    } else for (const d of [-1,1]) {
      pluma(p,x+d*11,y+4,d*8,-11+wave,4,-d*2,lacquer);
      pluma(p,x+d*14,y-3,d*6,-12+q.eco,4,d*3,brass);
      p.ell(x+d*15,y-5,1.5,3,ivory);
    }
    ojoViajero(p,x+2,y-4,q,6);
    p.line(x-4,y-10,x+5,y-12,ink[0],2);
    fangs(p, x - 2, y + 3, 10);
    p.cap(x + 3, y + 6, x + 6, y + 12, 2.5, lacquer);
    p.cap(x + 6, y + 12, x + 12 + reach, y + 10 + wave - reach, 2, lacquer);
    p.line(x+5,y+8,x+7,y+11,brasa);
    p.line(x+7,y+11,x+11+reach,y+10+wave-reach,ivory[3]);
  };
  yokai('karakasa', 'Karakasa', 'Shigure, paraguas de lluvia', '#5caeea', false, ['Chaparrón', 'Lengüetazo'], paper(true));
  yokai('chochin', 'Chōchin', 'Akari, farol del santuario', '#ff6240', false, ['Brasas de papel', 'Mordisco de luz'], paper(false));

  // Espíritus de agua y de los cedros.
  const sprite = kind => ({ p, q, x, y, X, G, fur, shade, wave, step, reach, eyes }) => {
    for (const s of [-1, 1]) {
      p.ell(X + s * (6 + step), G - 3, 5, 3, shade);
      if (kind === 'tree') {
        const a = x + s * 10;
        p.cap(a, y - 5, a + s * 4, y - 17, 2, shade);
        p.cap(a + s * 2, y - 12, a + s * 9, y - 15, 1.6, shade);
        p.ell(a + s * 5 + wave, y - 18, 6, 3, jade);
        p.ell(a + s * 8, y - 15, 3, 2, lacquer);
      }
      if (kind === 'sea') {
        const a = x + s * (17 + (s>0 ? wave : q.eco));
        p.cap(x + s * 7, y + 12, a, y + 15, 4, shade);
        p.cap(a, y + 15, a + s * 3, y + 8 + wave, 3, lilac, { r1: 1 });
      }
    }
    if (kind === 'pond') p.ell(x - 9, y + 9, 8, 11, jade);
    p.ell(x, y + 10, 12, 10, shade);
    p.ell(x + 3, y + 11, 8, 8, kind === 'sea' ? lilac : brass);
    for (let j = 10; j <= 16; j += 3) p.line(x - 2, y + j, x + 8, y + j, shade[1]);
    p.cap(x - 9, y + 7, x - 12 - step, y + 13 + q.eco, 3, fur);
    p.line(x-13-step,y+12+q.eco,x-11-step,y+14+q.eco,ivory[3]);
    p.cap(x + 9, y + 8, x + 13 + reach, y + 11 - reach, 3, fur);
    p.ell(x, y - 2, 14, 12, fur);
    if (kind === 'pond') {
      p.ell(x, y - 12, 12, 4, ivory);
      p.ell(x, y - 13, 9, 2, jade);
      p.ell(x + wave, y - 14, 4, 1, ivory);
      p.ell(x + 5, y + 5, 7, 3, brass);
      p.line(x-1,y+5,x+10,y+6,brass[0]);
      hoja(p,x-7,y-14,6+q.eco,-7,jade);
      for (const k of [-1,1]) p.ell(x+12*k,y-2,3.5,3.5,shade);
      p.line(x-14,y+1,x-10,y+3,jade[4]);
    } else if (kind === 'tree') {
      p.ell(x + 2, y, 11, 9, ivory);
      for (const k of [-1,1]) {
        hoja(p,x+k*10,y-12,k*10+q.eco,-9,jade);
        p.line(x+k*7,y+4,x+k*9,y+5,lacquer[2]);
      }
      p.line(x-6,y-5,x-3,y-6,ink[1]);
      p.line(x+6,y-6,x+9,y-5,ink[1]);
      p.poly([[x - 5, y - 12], [x + wave, y - 23], [x + 8, y - 20], [x + 3, y - 12]], jade);
    } else {
      for (let i = 0; i < 3; i++) p.ell(x - 8 + i * 6, y - 12 - wave, 4, 4 - i, lilac);
      p.ell(x - 6, y - 9, 4, 1, ivory);
      for(let i=0;i<3;i++){
        p.ell(x-10+i*6,y-14-wave,2,1,ivory);
        p.line(x-8+i*4,y+5,x-6+i*4,y+6,jade[3]);
      }
      p.ell(x+8+q.eco,y-17,2,2,jade);
    }
    if (kind === 'tree') {
      for (let k = -2; k <= 2; k++)
        pluma(p,x,y-10,k*6+wave,-15+Math.abs(k)*4,4,k*1.3,k%2 ? bosque : jade);
      flor(p,x-9,y-11,lacquer);
      p.line(x-8,y+5,x-5,y+6,brasa,2);
    } else if (kind === 'pond') {
      for (const d of [-1,1]) {
        pluma(p,x+d*9,y-8,d*8,1,4,d*2,bosque);
        pluma(p,x+d*9,y-6,d*8,4,3,d*2,jade);
      }
      p.ell(x,y-13,10,2,agua);
      p.line(x-7,y-13,x-3,y-14,filo);
      p.ell(x-3+q.eco,y-19,2.5,3,agua);
      p.line(x-5+q.eco,y-19,x-4+q.eco,y-21,filo);
    } else {
      for (let j = -2; j <= 2; j++) {
        const u = x+j*5;
        pluma(p,u,y-7,7,-14+Math.abs(j)*4+wave,5,-4,j%2 ? agua : lilac);
        p.ell(u+5,y-17+Math.abs(j)*4+wave,2.4,2,ivory);
      }
      p.line(x-9,y+8,x-5,y+10,agua[4],2);
      p.ell(x+13+q.eco,y-17,1.5,1.5,agua);
    }
    eyes(-2);
  };
  yokai('kijimu', 'Kijimunā', 'Beni, duende del árbol', '#f66c3c', false, ['Bayas de cedro', 'Raíz traviesa'], sprite('tree'));
  yokai('kawataro', 'Kawatarō', 'Sui, niño del arroyo', '#42bca0', false, ['Remolino', 'Pico de oro'], sprite('pond'));
  yokai('namikozo', 'Nami-kozō', 'Nami, aprendiz de las olas', '#4565c9', false, ['Espuma violeta', 'Oleaje'], sprite('sea'));

  // La tela viva y el bambú hueco ondulan en direcciones opuestas.
  const scroll = flute => ({ p, q, x, y, fur, wave, reach, eyes }) => {
    const w = flute ? 10 : 13;
    if (flute) {
      p.cap(x - 7, y - 6, x - 16 + wave, y - 18, 3, jade);
      p.cap(x - 12, y - 13, x - 19, y - 13, 2, jade, { r1: .5 });
    } else {
      p.poly([[x - w, y - 10], [x - 19, y + wave], [x - 26, y - 6 + wave], [x - 21, y + 9], [x - 8, y + 5]], lilac);
    }
    p.rr(x - w, y - 13, w * 2 + 1, 27, 3, fur);
    for (const i of [-12, 10]) {
      p.rr(x - w - 1, y + i, 2 * w + 3, 4, 1, flute ? brass : lacquer);
      p.line(x - w, y + i, x + w, y + i, ivory[3]);
    }
    if (flute) {
      p.ell(x, y - 13, 10, 4, brass);
      p.ell(x, y - 13, 8, 2, ink);
      p.cap(x - 13, y + 8, x + 17 + reach, y + 4 - wave, 2, jade);
      for (let i = 0; i < 4; i++) p.ell(x + i * 4, y + 6 - Math.round(i * (4 + wave) / 8), 1, 1, ink);
    } else {
      for (const i of [-9, 0, 9]) p.cap(x + i, y + 14, x + i + (i ? wave : q.eco), y + 18, 2, brass);
      p.poly([[x + w, y + 8], [x + 20 + reach, y + wave], [x + 17, y - 8], [x + w, y - 2]], fur);
    }
    for (const k of [-1,1]) {
      p.line(x+k*(w-2),y-7,x+k*(w-2),y+8,k===-1 ? ivory[4] : fur[1]);
      if (!flute) {
        rombo(p,x+k*(w-2),y-5,2,lacquer);
        rombo(p,x+k*(w-2),y+5,2,lacquer);
      }
    }
    if (flute) {
      hoja(p,x-12,y-13,-6+q.eco,-9,jade);
      p.rr(x-8,y+4,3,7,1,brass);
      p.line(x+15+reach,y+2-wave,x+15+reach,y+6-wave,ivory[3]);
    } else p.line(x-17,y+wave,x-23,y-3+wave,ivory[4]);
    if (flute) {
      pluma(p,x-9,y-12,-14,-1+wave,4,2,bosque);
      pluma(p,x-9,y-12,2+q.eco,-16,4,2,jade);
      p.line(x+11,y+5,x+12+q.eco,y+13,brass[3]);
      pluma(p,x+12+q.eco,y+12,3+wave,7,3,1,lacquer);
    } else {
      pluma(p,x-11,y+9,-18,-1+wave,4,3,lilac);
      pluma(p,x-11,y+7,-17,-14+wave,5,3,fur);
      pluma(p,x+11,y+6,11+reach,-14+q.eco,5,-3,lilac);
      flor(p,x-10,y-10,coral);
    }
    eyes(-4);
  };
  yokai('fue', 'Flauta viva', 'Fue, canción del bambú', '#67bc58', false, ['Eco de caña', 'Silbido'], scroll(true));
  yokai('momen', 'Ittan-momen', 'Aya, rollo de seda', '#d6d2ff', false, ['Hilos de luna', 'Pliegue'], scroll(false));

  const crawler = bull => ({ p, q, x, y, G, X, fur, shade, wave, step, reach, eyes }) => {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const foot = X + s * (i * 5 + 8) + (i % 2 ? step : -step);
      const joint = x + s * (i * 4 + 11) + (i%2 ? q.eco : wave) * .6;
      p.cap(x + s * 5, y + 10, joint, y + i * 3, 2, shade);
      p.cap(joint, y + i * 3, foot, G - 2, 2.5, i % 2 ? fur : shade, { r1: .9 });
      p.ell(joint, y + i * 3, 2.5, 2.5, brass);
    }
    p.ell(x - 6, y + 3, 14, 13, shade);
    p.ell(x + 2, y + 3, 14, 12, fur);
    for (const s of [-1, 1]) {
      const a = x + 2 + s * 9;
      if (bull) {
        p.cap(a, y - 5, a + s * 6, y - 11, 3, brass);
        p.cap(a + s * 6, y - 11, a + s * 7, y - 18, 2, ivory, { r1: .5 });
      } else {
        for (let j = 0; j < 2; j++) p.ell(a - s * j * 4, y - 4 - j * 2, 1.5, 1.5, lacquer);
      }
      p.cap(x + 4 + s * (5 + wave), y + 10, x + 4 + s * (3 + reach), y + 16, 2.5, ivory, { r1: .5 });
    }
    if (bull) {
      p.ell(x + 4, y + 8, 8, 4, ink);
      for (const k of [-1,1]) {
        p.line(x+4+k*5,y+8,x+4+k*5,y+10,lacquer[3]);
        p.cap(x+3+k*7,y-4,x+3+k*4,y-1,1.8,ink);
      }
      amuleto(p,x+3,y-5);
    } else {
      for(const dy of [-6,-2,2]) {
        p.line(x-16,y+dy,x-9,y+dy+3,ivory[3]);
        p.line(x-9,y+dy+3,x-5,y+dy,lilac[4]);
      }
      p.line(x-12,y-6,x-12,y+5,ivory[3]);
      p.ell(x+2,y-6,3,2.6,lacquer); p.set(x+1,y-7,filo);
    }
    for (const d of [-1,1]) {
      if (bull) {
        pluma(p,x+d*6,y-3,d*16,-7+q.eco,5,d*3,shade);
        pluma(p,x+d*7,y-7,d*10,-16+wave,4,d*3,brass);
        pluma(p,x+d*7,y-8,d*4,-8+q.eco,4,d*2,ink);
        p.ell(x+4+d*4,y+10,1.8,1.4,lacquer);
      } else {
        p.line(x+d*5,y-8,x+d*10,y-18+wave,ivory[3]);
        p.line(x+d*10,y-18+wave,x+d*19,y-2,ivory[3]);
        p.line(x+d*8,y-13+wave,x+d*13,y-12,ivory[3]);
        p.ell(x+d*10,y-18+wave,2.4,2.4,coral);
        pluma(p,x+d*13,y+2,d*10,-9+wave,4,d*2,lilac);
      }
    }
    eyes(1);
  };
  yokai('ushioni', 'Ushi-oni', 'Kiba, toro de la bruma', '#b6476c', true, ['Cuernos de niebla'], crawler(true));
  yokai('kogumo', 'Kogumo', 'Kumo, cría de la araña de tierra', '#8559c3', true, ['Salto de seda'], crawler(false));

  const ojoViajero = (p, x, y, q, r = 3) => {
    if (q.face === 1 || q.face === 3) {
      p.line(x - r, y + (q.face === 1 ? -2 : 0), x + r, y, MOUTH, 2);
      return;
    }
    p.ell(x, y, r + 1, r + 1, ink);
    p.ell(x, y, r, r, ivory);
    p.ell(x + 1, y, r - 1, r, ink);
    if (r > 3) {
      p.ell(x+1,y+1,r-2,r-2,lilac);
      p.ell(x+1,y,r-4,r-3,ink);
      p.line(x-2,y-3,x,y-3,GLOW2);
    }
    p.set(x + 1, y + r - 1, lilac[4]); p.set(x, y - 1, GLOW2);
    if (q.face === 4) p.line(x - r, y - r - 1, x + r, y - r + 1, MOUTH, 2);
  };
  const caraViajero = (p, x, y, q) => {
    ojoViajero(p, x - 3, y, q); ojoViajero(p, x + 8, y, q);
    fangs(p, x + 1, y + 3, 4, q.an === 'strike' ? 3 : 0);
  };
  // Tres viajeros. El borde de la hoz, las cuerdas y la trenza se pintan después
  // del volumen para conservar la lectura de la silueta en el cuadro de 72 px.
  yokai('kamaitachi', 'Kamaitachi', 'Hayate, comadreja del viento', '#41bab6', true, ['Hoz del vendaval'],
    ({ p, x, y, X, G, wave, step, reach, q, fur, shade }) => {
      const steel = kr('#92dfff', .2);
      p.cap(x - 6, y + 12, x - 20, y + 4, 6, shade, { r1: 5 });
      p.cap(x - 20, y + 4, x - 24, y - 10 + wave, 5, fur, { r1: 3 });
      p.poly([[x - 27, y - 7 + wave], [x - 20, y - 12 + wave], [x - 26, y - 21 + wave]], ivory);
      for (const side of [-1, 1]) {
        const a = X + side * (8 + step);
        p.cap(x + side * 5, y + 10, a, G - 4, 4, shade);
        p.ell(a + 2, G - 3, 5, 2, ivory);
      }
      p.ell(x, y + 9, 11, 10, fur); p.ell(x + 4, y + 10, 6, 8, ivory);
      p.cap(x - 8, y + 6, x - 14, y + 12, 3, shade);
      const ax = x + 16 + reach, ay = y + 10 - reach + q.eco;
      p.cap(x + 6, y + 7, ax, ay, 4, fur, { r1: 3 });
      p.ell(ax, ay, 4, 4, brass);
      p.poly([[ax - 2, ay - 2], [ax + 4, ay - 8], [ax + 6, ay - 18], [ax + 8, ay - 6], [ax + 3, ay + 2]], steel);
      p.line(ax + 8, ay - 6, ax + 3, ay + 2, ivory[4]);
      p.rr(x - 11, y + 4, 21, 5, 2, lacquer);
      for (const side of [-1, 1]) {
        const ex = x + side * 10 + (side<0 ? wave : q.eco)*.6;
        p.ell(ex, y - 12, 5, 6, fur); p.ell(ex, y - 12, 3, 4, lilac);
      }
      p.ell(x + 1, y - 4, 14, 11, fur);
      p.ell(x + 4, y, 11, 6, ivory);
      p.poly([[x - 9, y - 12], [x + 7, y - 20 - wave], [x + 2, y - 11]], fur);
      p.cap(x-8,y+5,x-17,y+q.eco,2,lacquer);
      p.line(x-15,y+q.eco,x-10,y+4,brass[3]);
      // Bufanda a dos puntas y envés azul del filo.
      for (const d of [-1,1]) {
        pluma(p,x-5,y+7,-19 + q.eco,-4 + d*7,3,d*3,lacquer);
        pluma(p,x-6,y-10,9+d*4,-12+q.eco+d*2,4,-d*2,fur);
      }
      p.line(ax+7,ay-6,ax+2,ay+1,agua[3],2);
      p.line(ax+6,ay-16,ax+8,ay-5,filo);
      p.line(ax+5,ay-9,ax+6,ay-15,filo); amuleto(p,x-4,y+7);
      p.rr(x + 2, y - 1, 4, 2, 1, ink); caraViajero(p, x, y - 4, q);
    });

  yokai('biwa', 'Biwa-bokuboku', 'Oto, laúd del sendero', '#e28a3b', false, ['Acorde violeta', 'Púa de marfil'],
    ({ p, x, y, X, G, wave, step, reach, q, fur, shade }) => {
      const nx = x - 11 + wave, ny = y - 30 + q.eco*.5;
      p.cap(x - 3, y - 8, nx, ny, 5, shade, { r1: 3 });
      p.rr(nx - 5, ny - 5, 10, 11, 2, lacquer);
      for (const side of [-1, 1]) {
        for (const j of [-3, 3]) p.ell(nx + side * 6, ny + j, 3, 2, brass);
        p.ell(X + side * (7 + step), G - 3, 5, 2, ink);
        p.cap(x + side * 10, y + 9, x + side * (18 + (side > 0 ? reach : -wave)), y + 13, 3, lilac);
      }
      p.ell(x, y + 7, 15, 13, shade); p.ell(x + 2, y + 5, 14, 13, fur);
      p.ell(x, y - 4, 11, 9, fur);
      for (const j of [-3, 0, 3]) p.line(nx + j, ny, x + j + 2, y + 13, ivory[3]);
      p.rr(x - 8, y + 11, 19, 4, 1, ink);
      p.rr(x - 6, y + 11, 15, 1, 0, brass);
      p.rr(x - 8, y - 6, 21, 10, 3, shade); caraViajero(p, x, y - 3, q);
      for (const k of [-1,1]) {
        p.line(x+k*11,y+4,x+k*10,y+11,brass[3]);
        p.ell(x+k*10,y+8,2,1.5,ink);
      }
      for (const j of [5,10,15]) p.line(nx-3+j*.3,ny+j,nx+4+j*.3,ny+j,brass[2]);
      // Cinta del clavijero. La púa se eleva al dar el acorde.
      pluma(p,nx,ny,-12,13 + wave,4,3,lacquer);
      pluma(p,nx-2,ny,-5,17 + q.eco,4,2,coral);
      flor(p,nx,ny,brass);
      for (const d of [-1,1]) {
        const u = x + d*10;
        p.line(u-3,y+6,u,y+4,ivory[3]);
        p.line(u,y+4,u+2,y+6,ivory[3]);
        p.line(u-2,y+10,u+2,y+10,lacquer[3],2);
      }
      const ax = x + 17 + reach + q.eco;
      p.poly([[ax,y+14],[ax-5,y+2-wave-reach],[ax+5,y-wave-reach]],ivory);
      p.line(ax-4,y+4-wave-reach,ax+4,y+2-wave-reach,lacquer[3],2);
      p.ell(ax, y + 13, 3, 3, lilac);
    });

  yokai('bakezori', 'Bake-zōri', 'Mugi, sandalia de paja', '#eeb65a', false, ['Carrera de paja', 'Gran pisada'],
    ({ p, q, x, y, X, G, wave, step, reach, fur, shade }) => {
      for (const side of [-1, 1]) {
        const fx = X + side * (10 + step);
        p.cap(x + side * 6, y + 12, fx, G - 4, 3, shade);
        p.ell(fx + 2, G - 3, 6, 2, lacquer);
        p.cap(x + side * 9, y + 5, x + side * 18, y - side * (wave + reach), 3, lilac, { r1: 2 });
        p.ell(x + side * 18, y - side * (wave + reach), 4, 4, ivory);
      }
      p.rr(x - 13, y - 20, 26, 36, 11, shade); p.rr(x - 10, y - 20, 24, 34, 10, fur);
      for (let j = -14; j <= 9; j += 3) {
        p.line(x - 8, y + j, x + 11, y + j, fur[1]);
        p.line(x - 6, y + j - 1, x + 2, y + j - 1, fur[3]);
      }
      for (const side of [-1, 1]) p.cap(x + 2, y - 13, x + 2 + side * 10, y + 7, 3, lacquer);
      p.ell(x + 2, y - 14, 4, 3, brass);
      for(const k of [-1,1]) {
        p.line(x+2+k*5,y-13,x+2+k*10,y-5,ivory[3]);
        p.line(x+k*18,y-k*(wave+reach),x+k*18,y-k*(wave+reach)+2,brass[2]);
      }
      p.cap(x+2,y-14,x-3+q.eco,y-19,1.5,jade);
      p.cap(x+2,y-14,x+6+q.eco,y-19,1.5,jade);
      // Flecos trenzados y nudo en forma de abanico.
      for (const d of [-1,1]) {
        pluma(p,x+2,y-14,d*13,-10+q.eco,4,-d*3,bosque);
        pluma(p,x+2,y-15,d*6,-13+wave,4,d*2,jade);
        for (let j = 0; j < 5; j++) {
          const u = x + d*10, v = y + j*5 - 12;
          p.line(u-d*2,v,u+d*2,v+3,brass[3],2);
          p.line(u+d*2,v+1,u,v+4,ivory[3]);
        }
      }
      flor(p,x+2,y-15,lacquer);
      p.ell(x + 3, y - 3, 8, 8, ink); ojoViajero(p, x + 3, y - 3, q, 6);
      p.ell(x + 4, y + 7, 6, 3, ink);
      p.cap(x + 4, y + 7, x + 9 + reach, y + 11 + wave, 2, lacquer, { r1: 3 });
    });

  // En cada visita y al reaparecer cambia el guía. Conservamos el perfil de cada
  // plaza del encuentro antiguo [guía, guía, hongo] sin repetir especies.
  const routes = {
    bosque: { hongo: ['kijimu', 'hongo', 'fue'], jagu: ['kamaitachi', 'nekomata', 'jagu', 'baketanuki'] },
    inari: { hongo: ['biwa', 'chochin', 'hongo', 'fue', 'momen'], jagu: ['kamaitachi', 'yako', 'jagu', 'nekomata'] },
    llanura: { hongo: ['bakezori', 'karakasa', 'hongo', 'chochin'], jagu: ['baketanuki', 'jagu', 'yako'] },
    bambu: { hongo: ['biwa', 'fue', 'momen', 'hongo', 'kijimu'] },
    aokigahara: { jagu: ['kamaitachi', 'ushioni', 'kogumo', 'jagu'] },
    rio: { hongo: ['bakezori', 'kawataro', 'namikozo', 'hongo', 'karakasa'] }
  };
  E.patrol = (zone, base, cycle) => {
    const ids = routes[zone] && routes[zone][base];
    if (!ids) return [base];
    const at = i => ids[(cycle + i) % ids.length];
    const pack = [at(0), at(1)];
    if (base === 'jagu') pack.push('hongo');
    else if (ids.length > 2) pack.push(at(2));
    return pack;
  };

  // hongo y jaguar ya existen en rpg-pixel.js; sus datos siguen en rpg-pixel-pelea.js (STAT)
})();
