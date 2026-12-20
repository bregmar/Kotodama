// Kotodama RPG · casas por dentro (Mario 2026-12-20: «No puedo entrar a las casas. No está claro qué hacer»).
// Cada minka de Hoshimura tiene puerta: adentro hay irori con su olla, tatami, arcón, fogón de barro en la entrada,
// una persona que da una pista del objetivo y un arcón que se revisa una vez (ryō o un objeto pequeño).
// Usa el motor K.rpgMapa.buildTown de rpg-mapa-pueblos.js. Ids de escena: casa-<pueblo>-<n>.
(function () {
  const K = window.K || (window.K = {}); K.rpgMapa = K.rpgMapa || {}; K.rpgMapa.towns = K.rpgMapa.towns || {};

  // puertas de las casas (x, y de la base de cada minka; la puerta está 21 px a la izquierda del centro)
  const HOUSES = { hoshimura: [[420, 640], [230, 640], [790, 680], [400, 1066], [790, 1040], [200, 1170]] };
  K.rpgMapa.houseDoors = (town) => (HOUSES[town] || []).map(([x, y], i) => ({ x: x - 21, y: y + 8, r: 16, town: `casa-${town}-${i}`, label: 'Entrar a la casa' }));

  // quién vive en cada casa: nombre, aspecto, frases (la última se cambia por una pista del objetivo) y lo que hay en el arcón
  const GENTE = {
    hoshimura: [
      { fam: 'Casa de los Mori', name: 'Señora Mori', look: 'sachi', lines: ['¡Pasa, pasa! Quítate las sandalias en la entrada, que el tatami es delicado.'], ryo: 40 },
      { fam: 'Casa de los Aoki', name: 'Abuelo Aoki', look: 'granjero', lines: ['Este irori lleva encendido desde que yo era niño. El fuego nunca se apaga del todo.'], ryo: 30 },
      { fam: 'Casa de los Hayashi', name: 'Yui', look: 'nina', lines: ['¿Sabías que las linternas del festival llevan el nombre de alguien querido? Yo escribí el de mi gato.'], ryo: 25 },
      { fam: 'Casa de los Kondo', name: 'Señor Kondo', look: 'herrero', lines: ['Kaito, tu padre me arregló la hoz. Dile que el arroz de este año va para su mesa.'], ryo: 50 },
      { fam: 'Casa de los Sato', name: 'Abuela Sato', look: 'abuela', lines: ['Siéntate en el zabuton, niño. ¿Un poco de té de cebada? Calienta hasta los pies.'], ryo: 35 },
      { fam: 'Casa de los Ueda', name: 'Kenta', look: 'nino', lines: ['¡Shh! Estoy escondido. Si viene Taro, no le digas que estoy aquí.'], ryo: 20 }
    ]
  };
  // pista del objetivo principal según el capítulo (K.rpgJ)
  const hint = () => { try { const S = K.rpgJ && K.rpgJ.state && K.rpgJ.state(); const ch = S ? S.ch : 1; const pl = K.rpgJ.CAP_PLACE && K.rpgJ.CAP_PLACE[ch]; const P = K.rpgMapa.PLACES || {}; const p = P[pl === 'cielo' ? 'fuji' : pl];
    if (ch >= 12) return 'Dicen que aún quedan santuarios y mazmorras por ahí. Mira el Menú, en «Mundo».';
    if (p) return `Si buscas tu camino, mira la flecha dorada de tu brújula. Te lleva a ${p.name}.`; } catch (e) { } return 'La flecha dorada de tu brújula siempre señala lo que sigue en tu viaje.'; };

  // ------------------------------------------------------------------ arte de la casa (pixel, sin imágenes)
  const kitCasa = (E) => { if (K.rpgMapa._kitCasa) return K.rpgMapa._kitCasa; const { H, mkSpr, ramp } = E; const { HX, mix, hash } = H; const KT = K.rpgMapa.kit(E); const { WOOD, DK, PAPER } = KT;
    const PL = ramp('#e8dcc0'), BEAM = ramp('#5a3a26'), CLAY = ramp('#a8724a'), IRON = ramp('#3a3438');
    const A = {
      // pared del fondo: vigas oscuras, yeso, ventana de shoji con luz, tokonoma con pergamino y florero
      pared(w) { const h = 132; return mkSpr(w, h, (p) => { p.rr(0, 0, w, h, 0, PL[2], { flat: 1 });
        for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) p.set(x, y, (x % 26 < 2) ? BEAM[0] : mix(BEAM[1], BEAM[2], hash(x >> 3, y >> 2) * .5)); // techo de vigas
        p.rr(0, 22, w, 7, 0, BEAM[1], { flat: 1 }); p.rr(0, h - 10, w, 10, 0, BEAM[1], { flat: 1 });
        for (let x = 0; x < w; x += 96) p.rr(x, 22, 8, h - 22, 0, BEAM[2], { flat: 1 });
        // ventana de shoji con luz de la tarde
        const sx = 40, sy = 40, sw = 110, sh = 62; p.rr(sx - 4, sy - 4, sw + 8, sh + 8, 0, BEAM[1], { flat: 1 }); for (let y = sy; y < sy + sh; y++) for (let x = sx; x < sx + sw; x++) p.set(x, y, (x - sx) % 14 === 0 || (y - sy) % 12 === 0 ? WOOD[2] : mix(PAPER, [255, 226, 170], .35 + (y - sy) / sh * .2));
        // tokonoma: hueco con pergamino colgado y florero con una rama
        const tx = w - 170; p.rr(tx, 32, 120, h - 42, 0, mix(PL[1], [60, 40, 30], .25), { flat: 1 }); p.rr(tx - 4, 30, 128, 5, 0, BEAM[0], { flat: 1 }); p.rr(tx - 4, h - 22, 128, 12, 0, WOOD[3], { flat: 1 });
        p.rr(tx + 44, 38, 32, 62, 0, [236, 228, 206], { flat: 1 }); p.rr(tx + 44, 38, 32, 4, 0, ramp('#3a5a8a')[2], { flat: 1 }); p.rr(tx + 44, 96, 32, 4, 0, ramp('#3a5a8a')[2], { flat: 1 });
        for (let k = 0; k < 4; k++) p.rr(tx + 57, 48 + k * 11, 6, 7, 1, DK[1], { flat: 1 }); // caligrafía
        p.ell(tx + 96, h - 30, 7, 9, ramp('#3a6a8a')); p.line(tx + 96, h - 38, tx + 104, h - 62, BEAM[0]); p.ell(tx + 106, h - 62, 4, 3, ramp('#f6a8c0')); p.ell(tx + 100, h - 52, 3, 3, ramp('#f6a8c0'));
        // estante con cuencos
        p.rr(190, 58, 90, 5, 0, WOOD[2], { flat: 1 }); [200, 222, 246, 266].forEach((x, i) => p.ell(x, 53, 7, 5, ramp(['#c8503a', '#3a6a9a', '#e8d8b0', '#6a8a4a'][i])));
      }, { k: .55 }); },
      // irori: hogar hundido con ceniza, brasas, trébedes y la olla colgada del jizaikagi
      irori() { return mkSpr(92, 120, (p) => { const by = 104; p.rr(4, by - 34, 84, 36, 2, WOOD); p.rr(12, by - 28, 68, 24, 1, ramp('#bdb4a8')); for (let k = 0; k < 9; k++) p.ell(26 + (k % 3) * 18 + (k > 5 ? 4 : 0), by - 14 - Math.floor(k / 3) * 3, 3, 2, ramp(k % 2 ? '#ff7a2a' : '#ffb040'), { b: .4 });
        p.line(46, 0, 46, 58, BEAM[0], 2); p.rr(36, 26, 20, 6, 1, WOOD); // jizaikagi (gancho con pez de madera)
        p.ell(46, 70, 18, 13, IRON); p.rr(30, 60, 32, 6, 2, IRON); p.ell(46, 60, 14, 3, ramp('#6a6268')); p.line(30, 56, 46, 48, IRON[1]); p.line(62, 56, 46, 48, IRON[1]); }, { k: .55 }); },
      zabuton(c) { const R = ramp(c || '#8a3a4a'); return mkSpr(26, 14, (p) => { p.rr(1, 2, 24, 11, 3, R); p.set(13, 7, R[0]); }, { k: .5, outline: false }); },
      tansu() { return mkSpr(70, 76, (p) => { p.rr(2, 4, 66, 70, 1, ramp('#7a4a2a')); for (let j = 0; j < 4; j++) { p.rr(6, 8 + j * 16, 58, 14, 0, ramp('#8e5a34')[2], { flat: 1 }); p.rr(30, 13 + j * 16, 10, 3, 1, IRON); } }, { k: .55 }); },
      futon() { return mkSpr(54, 40, (p) => { ['#3a5a9a', '#e8e0d0', '#c84a3a'].forEach((c, i) => p.rr(2, 26 - i * 11, 50, 12, 3, ramp(c))); }, { k: .55 }); },
      arcon(open) { return mkSpr(52, 40, (p) => { p.rr(2, 12, 48, 26, 2, ramp('#6a3e24')); p.rr(2, 12, 48, 4, 0, IRON[2], { flat: 1 }); p.rr(22, 20, 8, 6, 1, ramp('#d8b04a')); if (open) { p.rr(2, 2, 48, 10, 1, ramp('#6a3e24')); p.rr(6, 14, 40, 4, 0, DK[1], { flat: 1 }); } else p.rr(0, 8, 52, 6, 2, ramp('#7a4a2a')); }, { k: .55 }); },
      kamado() { return mkSpr(80, 60, (p) => { p.rr(2, 16, 76, 42, 6, CLAY); [20, 56].forEach(x => { p.ell(x, 18, 13, 5, ramp('#3a2a24')); p.ell(x, 14, 11, 8, IRON); p.rr(x - 8, 38, 16, 14, 6, ramp('#2a1a18')); p.ell(x, 48, 5, 3, ramp('#ff8a2a'), { b: .4 }); }); }, { k: .55 }); },
      mizugame() { return mkSpr(34, 40, (p) => { p.ell(17, 24, 15, 15, ramp('#5a4a40')); p.ell(17, 10, 12, 4, ramp('#3a2a28')); p.rr(6, 4, 22, 4, 1, WOOD); p.line(24, 2, 30, -4, WOOD[1]); }, { k: .55 }); },
      geta() { return mkSpr(30, 12, (p) => { [4, 16].forEach(x => { p.rr(x, 2, 9, 7, 2, ramp('#b88a5a')); p.line(x + 4, 2, x + 4, 5, ramp('#c83a2a')[2]); }); }, { k: .5, outline: false }); },
      lampara() { return mkSpr(20, 44, (p) => { p.rr(8, 30, 4, 12, 0, WOOD[1], { flat: 1 }); p.rr(4, 40, 12, 3, 1, WOOD); p.rr(3, 6, 14, 24, 1, ramp('#f6e8c0')); for (let y = 8; y < 30; y += 5) p.line(3, y, 16, y, WOOD[2]); }, { k: .5 }); }
    };
    return (K.rpgMapa._kitCasa = A);
  };

  // ------------------------------------------------------------------ una casa por dentro
  const casa = (town, i) => (E) => { const { H } = E; const { mix, hash, HX } = H; const W = 480, Hh = 420, KC = kitCasa(E); const G = (GENTE[town] || [])[i] || { fam: 'Casa', name: 'Vecino', look: 'nino', lines: ['Buen día.'] };
    const id = `casa-${town}-${i}`; const ART = K.rpgMapa.kit(E).ART;
    const st = () => { try { const s = K.rpgM && K.rpgM.state ? K.rpgM.state() : null; if (s) { s.casas = s.casas || {}; return s; } } catch (e) { } return null; };
    const opened = () => { const s = st(); return !!(s && s.casas[id]); };
    const DOMA = 318, FX = 260; // la entrada de tierra (doma) empieza en y=318
    return K.rpgMapa.buildTown(E, { id, name: G.fam, kanji: '家', sub: town === 'hoshimura' ? 'Hoshimura' : '', w: W, h: Hh, zoom: 430, light: 'rgba(255,180,110,.18)',
      start: { x: FX, y: Hh - 46 }, exitTo: { x: FX, y: Hh }, exits: [{ x: FX, y: Hh - 8, r: 30 }], leafCol: {},
      ground(x, y, o, TX) { if (y < 132) { o.b = 1; return [40, 28, 24]; } if (x < 24 || x > W - 24) { o.b = 1; return [58, 38, 28]; }
        if (y > Hh - 18) { if (Math.abs(x - FX) > 46) { o.b = 1; return [50, 34, 28]; } return mix([200, 210, 170], [255, 246, 220], (y - (Hh - 18)) / 18 * .6); }
        if (y >= DOMA) { const c = TX.dirt(x, y); return y < DOMA + 4 ? mix(TX.WOODF[0], [20, 12, 10], .3) : mix(c, [90, 70, 50], .25); } // tierra apisonada de la entrada
        if (x >= 36 && x < 216 && y >= 148 && y < 304) return TX.tatami(x, y, 36, 148);
        let c = TX.wood(x, y); const ref = Math.max(0, 1 - Math.abs(x - FX) / 150) * Math.max(0, (y - 180) / 160); return ref > 0 ? mix(c, [255, 220, 170], ref * .18) : c; },
      build(T) { const { place, block, blockC } = T;
        place(KC.pared(W), W / 2, 132); block(0, 0, W, 132);
        place(KC.irori(), FX + 20, 262, { glow: { dy: -16, r: 26, c: '255,140,60', a: .16 }, smoke: { dx: 0, dy: -60, n: 4, a: .25 } }); block(FX - 22, 226, FX + 62, 262);
        [[FX + 20, 214, '#8a3a4a'], [FX - 34, 250, '#3a5a8a'], [FX + 76, 250, '#6a7a3a'], [FX + 20, 284, '#8a6a3a']].forEach(([x, y, c]) => place(KC.zabuton(c), x, y));
        place(KC.tansu(), 420, 206); block(386, 140, 456, 206);
        place(KC.futon(), 70, 186); block(44, 156, 96, 186);
        place(KC.lampara(), 222, 180, { glow: { dy: -28, r: 12, c: '255,214,150', a: .14 } }); blockC(222, 178, 6);
        place(KC.arcon(opened()), 120, 296); block(96, 276, 146, 296);
        place(KC.kamado(), 84, 388, { smoke: { dx: -18, dy: -34, n: 6, a: .3 }, glow: { dy: -12, r: 10, c: '255,140,60', a: .12 } }); block(44, 350, 124, 388);
        place(KC.mizugame(), 160, 392); blockC(160, 388, 14);
        place(ART.barrel(), 410, 392); blockC(410, 388, 12); place(ART.barrel(), 438, 398); blockC(438, 394, 12);
        place(KC.geta(), FX - 44, DOMA + 12); place(KC.geta(), FX + 48, DOMA + 16);
        if (ART.cat && i % 3 === 2) place(ART.cat(), 330, 300); },
      over(g, cam, T2) { // rayo de luz que entra por la ventana y polvo en el aire
        const sx = 95 - cam.x, sy = 102 - cam.y; g.fillStyle = 'rgba(255,230,170,.06)'; g.beginPath(); g.moveTo(sx - 50, sy); g.lineTo(sx + 50, sy); g.lineTo(sx + 120, sy + 190); g.lineTo(sx + 10, sy + 190); g.closePath(); g.fill();
        for (let k = 0; k < 14; k++) { const x = 60 + hash(k, 1) * 140 + Math.sin(T2 * .5 + k) * 6, y = 120 + ((T2 * 5 + k * 23) % 170); g.fillStyle = `rgba(255,240,200,${.25 + Math.sin(T2 * 2 + k) * .2})`; g.fillRect(Math.round(x - cam.x), Math.round(y - cam.y), 1, 1); } },
      marks: [], spots: { irori: [FX - 40, 270] }, regionAt: () => ({ name: G.fam }),
      npcs: [{ id: 'casa' + i, name: G.name, look: G.look, x: FX - 50, y: 214, lines: () => G.lines.concat([hint()]) }],
      acts: [
        { x: 120, y: 304, r: 24, label: opened() ? 'Arcón vacío' : 'Revisar el arcón', talk: async (say) => { const s = st(); if (!s || s.casas[id]) return say('', 'El arcón ya está vacío. Solo quedan unas mantas dobladas.');
          s.casas[id] = 1; s.ryo = (s.ryo || 0) + (G.ryo || 20); try { K.rpgM.save && K.rpgM.save(); } catch (e) { } try { K.rpgMapa.snd && K.rpgMapa.snd.coin(); } catch (e) { }
          await say(G.name, '¿Eso? Llévatelo, para el camino. Un viajero necesita más que nosotros.'); await say('', `Conseguiste ${G.ryo || 20} ryō.`); } },
        { x: FX + 20, y: 290, r: 26, label: 'Calentarse', talk: (say) => say('', 'Kaito se sienta junto al irori. Las brasas crujen y la olla huele a sopa de miso.') },
        { x: 84, y: 396, r: 26, label: 'Mirar el fogón', talk: (say) => say('', 'El kamado de barro tiene dos fuegos: uno para el arroz y otro para el agua del té.') },
        { x: 70, y: 196, r: 24, label: 'Mirar los futones', talk: (say) => say('', 'De noche se extienden los futones sobre el tatami. De día se doblan y se guardan.') }
      ] });
  };
  Object.keys(HOUSES).forEach(t => HOUSES[t].forEach((_, i) => { K.rpgMapa.towns[`casa-${t}-${i}`] = casa(t, i); }));
})();
