// Kotodama RPG pixel: secretos que solo se ven girando la vista con L1/R1 (pedido de Mario 2026-12-20:
// «mazmorras y otras cosas secretas» en otra perspectiva del mismo lugar). El motor del giro vive en rpg-mapa.js
// (K.rpgMapa.secretos(escena, lista), ver la nota de memoria rpg-giro.md); aquí solo están los datos.
//
// Qué hay (repartido por los 12 capítulos, cada cosa aparece cuando el capítulo de su lugar ya empezó):
//  · 23 páginas del diario de Ren (la 2 la da la historia en Gion). Se leen con K.rpgEsc.page(n) y se guardan en P.rpg.cap.pages.
//  · 4 mazmorras ocultas (Raíz hueca, Pozo del kappa, Sótano del tambor, Árbol que recuerda): 2-3 peleas y un cofre.
//  · cofres y altares escondidos (Kurama, Gion, Inari, Zōjō-ji, Ryūgū).
//  · «Biblioteca del eco» junto al Fuji: solo aparece con las 24 páginas (premio final del diario).
// Pista para los niños: además del destello del motor, el botón de girar que lleva al secreto late suave cuando hay
// uno cerca (a 220 px) y la vista no es la buena (.pm-rr / .pm-rl con clase sx-pista).
// Se carga después de rpg-mapa.js y de las ciudades (rpg-mapa-pueblos/templos.js).
(function () {
  const K = window.K || (window.K = {});
  const M = () => K.rpgMapa || {};
  if (!M().secretos) { console.warn('rpg-secretos: falta el motor del giro (K.rpgMapa.secretos)'); return; }

  // ------------------------------------------------------------------ estado del juego unido (o pruebas sueltas)
  const J = () => { try { return K.rpgJ && K.rpgJ.state && K.rpgJ.state(); } catch (e) { return null; } };
  // capítulos empezados: el capítulo i se juega cuando S.ch === i, así que su lugar ya se pisa con ch >= i.
  // Fuera del juego unido (rpg-mapa.html) se ve todo para poder probar.
  const ch = () => { const S = J(); return S ? (S.ch || 0) : 99; };
  const capSt = () => { const S = J(); if (S) { S.cap = S.cap || {}; S.cap.pages = S.cap.pages || []; return S.cap; } try { const st = JSON.parse(localStorage.kRpgCap || '{}'); st.pages = st.pages || []; return st; } catch (e) { return { pages: [] }; } };
  const pages = () => capSt().pages || [];
  const save = () => { try { K.save && K.save(); } catch (e) { } };
  const mapST = () => (M()._dbg && M()._dbg.ST) || { secretos: {} };
  const done = (id) => (mapST().secretos || {})[id] === 2;
  const CH = { hoshimura: 0, 'hondo-hoshimura': 0, bosque: 1, kurama: 2, 'hondo-kurama': 2, rio: 3, inari: 4, 'hondo-inari': 4, gion: 5, 'hondo-gion': 5, asakusa: 6, 'hondo-asakusa': 6, ryugu: 7, zojoji: 8, 'hondo-zojoji': 8, aokigahara: 9, fuji: 10 };

  // ------------------------------------------------------------------ sprites propios (pixel, mismo pintor que el mapa)
  const RP = () => K.rpgPx;
  const ramp = (c) => RP().ramp(c);
  const spr = {};
  // hoja del diario: papel doblado con renglones de tinta, cordón rojo y un brillo tenue
  spr.pagina = () => M().mkSpr(22, 30, (p) => { const PAP = ramp('#f4ead2'), INK = ramp('#3a3050'), RED = ramp('#d8402e'), GL = ramp('#fff3b0');
    p.ell(11, 26, 9, 3, GL, { flat: 1 }); p.poly([[3, 6], [17, 3], [19, 22], [5, 25]], PAP); p.poly([[11, 4.5], [17, 3], [19, 22], [12, 23.5]], PAP, { b: .12 });
    for (let k = 0; k < 5; k++) p.line(6 + k * .2, 9 + k * 3, 16 + k * .3, 7.6 + k * 3, INK[2 + (k % 2)]);
    p.line(10, 4, 12, 24, RED[2]); p.rr(9, 13, 4, 3, 1, RED); p.set(4, 5, GL[4]); p.set(18, 2, GL[4]); }, { ay: 27, k: .55 });
  // pozo viejo con tapa rota (entrada de mazmorra)
  spr.pozo = () => M().mkSpr(40, 36, (p) => { const ST = ramp('#8e8a84'), WD = ramp('#7a5236'), DK = ramp('#140e1c');
    p.ell(20, 24, 16, 9, ST); p.ell(20, 22, 12, 6, DK, { flat: 1 }); p.rr(5, 4, 3, 20, 1, WD); p.rr(32, 4, 3, 20, 1, WD); p.rr(3, 2, 34, 4, 1, WD);
    p.line(20, 6, 20, 18, ramp('#c8b890')[2]); p.rr(17, 17, 6, 4, 1, WD); p.set(16, 22, [160, 110, 255]); p.set(24, 23, [160, 110, 255]); });
  // raíz hueca de un cedro (entrada en el bosque)
  spr.raiz = () => M().mkSpr(48, 40, (p) => { const BK = ramp('#6a4a36'), MO = ramp('#5a8a44'), DK = ramp('#120c18');
    p.ell(24, 26, 21, 13, BK); p.ell(10, 32, 8, 5, BK); p.ell(38, 33, 9, 5, BK); p.ell(24, 28, 9, 8, DK, { flat: 1 }); p.rr(15, 28, 18, 10, 0, DK[0], { flat: 1 });
    for (let i = 0; i < 14; i++) p.set(6 + i * 2.7, 15 + (i % 3) * 2, MO[3 - (i % 2)]); p.set(20, 27, [140, 255, 160]); p.set(28, 28, [140, 255, 160]); });
  // trampilla de madera con aros de hierro (sótano)
  spr.trampilla = () => M().mkSpr(40, 24, (p) => { const WD = ramp('#8a5a36'), FE = ramp('#5a5a66');
    p.poly([[3, 8], [37, 8], [34, 22], [6, 22]], WD); for (let i = 1; i < 5; i++) p.line(3 + i * 7, 8, 5 + i * 6.6, 22, WD[1]); p.rr(9, 12, 22, 2, 0, FE, { flat: 1 }); p.ell(20, 17, 3, 2, FE); p.rr(14, 3, 12, 6, 2, ramp('#c8302a')); });
  // hueco en el tronco de un árbol (Aokigahara)
  spr.arbol = () => M().mkSpr(46, 58, (p) => { const BK = ramp('#4e4036'), MO = ramp('#3e6a44'), DK = ramp('#0e0a14');
    p.rr(12, 6, 22, 50, 6, BK); p.ell(23, 8, 16, 8, MO); p.ell(23, 38, 7, 11, DK, { flat: 1 }); p.ell(6, 52, 7, 4, BK); p.ell(40, 52, 7, 4, BK);
    [[18, 34], [27, 36], [22, 44]].forEach(([x, y]) => p.set(x, y, [170, 230, 255])); });
  // jizō de nieve con gorrito rojo
  spr.jizo = () => M().mkSpr(26, 34, (p) => { const ST = ramp('#a8a6a0'), SN = ramp('#f4f6ff'), RED = ramp('#d0402e');
    p.ell(13, 29, 10, 4, SN); p.rr(6, 14, 14, 16, 6, ST); p.ell(13, 10, 6, 6, ST); p.poly([[6, 18], [20, 18], [17, 24], [9, 24]], RED); p.ell(13, 5, 6, 3, SN); p.set(11, 10, ST[0]); p.set(15, 10, ST[0]); });
  // estantería de piedra con libros que brillan (biblioteca del eco)
  spr.eco = () => M().mkSpr(54, 52, (p) => { const ST = ramp('#8a8494'), BK = ['#c84a3a', '#3a6ac8', '#e8b84a', '#4a9a5a', '#9a5ac8'];
    p.rr(4, 6, 46, 44, 3, ST); p.rr(8, 10, 38, 36, 0, ramp('#1a1222')[0], { flat: 1 });
    for (let r = 0; r < 3; r++) { p.rr(8, 21 + r * 12, 38, 2, 0, ST[3], { flat: 1 }); for (let i = 0; i < 9; i++) p.rr(9 + i * 4, 12 + r * 12, 3, 9, 0, ramp(BK[(i + r) % 5])[3], { flat: 1 }); }
    p.ell(27, 4, 10, 3, ramp('#fff3b0'), { flat: 1 }); });

  // ------------------------------------------------------------------ secretos genéricos
  const say = async (A, n, t) => { try { await A.say(n, t); } catch (e) { } };
  // página del diario
  const pagina = (n, x, y, cara, where) => ({ id: 'pag-' + n, x, y, cara, tapado: true, spr: spr.pagina, name: 'Página del diario de Ren', label: 'Recoger la página', once: true, r: 22,
    when: () => ch() >= (CH[where] || 0) && !pages().includes(n),
    talk: async (sayF, h, hecho, A) => { const st = capSt(); if (!st.pages.includes(n)) st.pages.push(n); save();
      const S = J(); let shown = false;
      try { if (K.rpgEsc && K.rpgEsc.page) { await K.rpgEsc.page(n, { state: st, save: () => save(), P: K.cur && K.cur(), mode: S && S.mode }); shown = true; } } catch (e) { console.warn('página', e); }
      if (!shown) { const T = window.KRPGC && KRPGC.DIARIO && KRPGC.DIARIO[n - 1]; await say(A, 'Diario de Ren · página ' + n, T ? '«' + T + '»' : 'Una página escrita con letra de lluvia.'); }
      const c = st.pages.length; hecho();
      await say(A, '', c >= 24 ? '¡Tienes las 24 páginas del diario de Ren! Dicen que junto al Monte Fuji hay un lugar donde el eco guarda lo escrito…' : `Llevas ${c} de 24 páginas del diario.`);
      try { document.dispatchEvent(new CustomEvent('kotodama:rpg-pagina', { detail: { n, total: c } })); } catch (e) { } } });
  // cofre escondido
  const cofre = (id, x, y, cara, where, name, rew, texto, sp) => ({ id, x, y, cara, tapado: true, spr: sp || (() => M().MINI.cofre()), name, label: 'Abrir', once: true,
    when: () => ch() >= (CH[where] || 0) && !done(id),
    talk: async (sayF, h, hecho, A) => { if (texto) await say(A, '', texto); await A.cofre('sec-' + id, rew, '¡Cofre abierto!'); hecho(); } });
  // mazmorra oculta: salas de pelea en fila y un cofre al fondo
  const mazmorra = (id, x, y, cara, where, o) => ({ id, x, y, cara, tapado: true, spr: o.spr, name: o.n, label: 'Entrar', once: true, r: 20,
    when: () => ch() >= (CH[where] || 0) && !done(id),
    act: async (A) => { const n = o.salas.length;
      for (let i = 0; i < n; i++) { const r = await A.battle({ place: o.place, bg: o.bg || o.place, foes: o.salas[i], lv: o.lv ? o.lv + (i === n - 1 ? 1 : 0) : undefined, boss: i === n - 1 && o.jefe ? 1 : 0, title: o.n, sub: `Mazmorra secreta · sala ${i + 1} de ${n}` }); if (r && r.win === false) return false; }
      await A.cofre('sec-' + id, o.rew, o.fin || '¡Cofre abierto!'); } });

  // ------------------------------------------------------------------ nivel de los malos de cada zona (rpg-balance.js)
  const LV = (place) => { try { return KRPGB.ZONE_LV(place) || undefined; } catch (e) { return undefined; } };

  // ------------------------------------------------------------------ registro
  // los que se esconden detrás de un templo del mundo tienen la entrada de la ciudad delante: su disparador va más al norte
  const DY = { 'pag-24': -16, 'pag-21': -16, 'pozo-kurama': -16, 'cueva-fuji': -12 };
  const reg = (scene, list) => M().secretos(scene, list.map(q => (DY[q.id] != null ? Object.assign(q, { dy: DY[q.id] }) : q)));

  // ------------------------------------------------------------------ el mundo
  reg('mundo', [
    // capítulo 0: la cueva detrás de Hoshimura (ejemplo del motor, aquí con when para que desaparezca al vaciarla)
    mazmorra('cueva-hoshi', 589, 847, 2, 'hoshimura', { n: 'Cueva del Tanuki dormido', spr: () => M().MINI.cave(), place: 'llanura', bg: 'cueva',
      salas: [['jagu', 'hongo', 'jagu']], rew: { ryo: 400, xp: 60, om: 'inochi2' }, fin: 'Al fondo de la cueva había un cofre: 400 ryō y un omamori de vida.' }),
    // capítulo 1: bosque de cedros
    pagina(19, 326, 779, 2, 'bosque'),
    // capítulo 2: detrás del templo de Kurama, un pozo seco que baja a la montaña
    mazmorra('pozo-kurama', 890, 142, [1, 2, 3], 'kurama', { n: 'Pozo seco de Kurama', spr: spr.pozo, place: 'kurama', lv: LV('kurama'),
      salas: [['zumbi', 'zumbi'], ['tengu_il', 'zumbi', 'roca']], rew: { ryo: 350, xp: 90, om: 'mamori2', it: ['tengu_w2'] }, fin: 'Al fondo del pozo, un cuervo viejo había guardado algo para Kurogane.' }),
    // capítulo 3: río Kamo
    pagina(8, 886, 393, 2, 'rio'),
    pagina(9, 1122, 883, 2, 'rio'),
    pagina(22, 1053, 929, [2, 3], 'rio'),

    // capítulo 7: detrás de la muralla de Gion (la última página, para cuando ya se volvió del mar)
    pagina(24, 1300, 696, [1, 2, 3], 'ryugu'),

    // capítulo 9: Aokigahara
    pagina(13, 1677, 377, [2, 3], 'aokigahara'),
    mazmorra('arbol-recuerda', 1751, 381, 2, 'aokigahara', { n: 'El árbol que recuerda', spr: spr.arbol, place: 'aokigahara', lv: LV('aokigahara'),
      salas: [['raiz', 'sinnombre'], ['sinnombre2', 'raiz', 'linci'], ['trolli', 'raiz', 'sinnombre']], rew: { ryo: 900, xp: 240, it: ['tamahagane'] }, fin: 'Dentro del árbol, los nombres olvidados brillaban como luciérnagas. Y entre ellos, acero de leyenda.' }),
    // capítulo 10: Monte Fuji (y una cueva de hielo detrás de la montaña, como el Fugaku Fūketsu de verdad)
    mazmorra('cueva-fuji', 1650, 318, [1, 2, 3], 'fuji', { n: 'Cueva de hielo del Fuji', spr: () => M().MINI.cave(), place: 'fuji', lv: LV('fuji'),
      salas: [['estrella', 'pegi'], ['estrella', 'trolli', 'pegi'], ['trolli', 'estrella', 'estrella']], rew: { ryo: 1200, xp: 300, om: 'kaze4' }, fin: 'En el hielo azul de la cueva brillaba un cofre que nadie había tocado en mil años.' }),
    pagina(21, 1440, 142, [1, 2, 3], 'fuji'),
    pagina(23, 1577, 318, [1, 2, 3], 'fuji'),
    // premio del diario completo
    { id: 'biblioteca-eco', tapado: true, x: 1723, y: 318, cara: [1, 2, 3], spr: spr.eco, name: 'Biblioteca del eco', label: 'Leer', once: true, r: 22,
      when: () => pages().length >= 24 && !done('biblioteca-eco'),
      talk: async (sayF, h, hecho, A) => { await say(A, '', 'Una biblioteca de piedra al pie del Fuji. Cada libro repite, muy bajito, lo último que alguien escribió en él.');
        await say(A, 'Kaito', 'Aquí está todo el diario de Ren… y una risa de niña entre las páginas.');
        await A.cofre('sec-biblioteca-eco', { ryo: 2000, xp: 400, om: 'fuerza4' }, 'El eco te regala lo que guardaba.'); hecho(); } }
  ]);

  // ------------------------------------------------------------------ ciudades y templos por dentro
  reg('hoshimura', [
    cofre('cofre-casa-hoshi', 834, 560, [1, 2, 3], 'hoshimura', 'Cofre detrás de la casa', { ryo: 250, xp: 30 }, 'Detrás de la casa, donde nadie mira, alguien escondió un cofre.'),
    // Tras la casa de los Aoki, fuera de sus cimientos y bajo la silueta del tejado de frente.
    { id: 'jizo-hoshi', tapado: true, x: 260, y: 531, cara: 1, spr: () => M().MINI.hokora(), name: 'Jizō olvidado', label: 'Rezar', once: true, when: () => !done('jizo-hoshi'),
      talk: async (sayF, h, hecho, A) => { await say(A, '', 'Un jizō cubierto de musgo. Nadie lo veía porque la casa lo tapaba.'); await say(A, 'Kaito', 'Gracias por cuidar el camino, jizō-sama.'); await A.cofre('sec-jizo-hoshi', { xp: 80, om: 'inochi2' }, 'El jizō te regala un omamori de vida.'); hecho(); } },
    pagina(3, 180, 292, [1, 2, 3], 'hoshimura'),
    pagina(7, 692, 312, [1, 3], 'hoshimura'),
    pagina(18, 1130, 782, [2, 3], 'hoshimura')
  ]);
  reg('hondo-hoshimura', [pagina(10, 179, 170, [1, 2, 3], 'hondo-hoshimura')]);
  reg('kurama', [
    pagina(1, 592, 292, [1, 3], 'kurama'),
    pagina(6, 590, 452, [1, 2, 3], 'kurama'),
    cofre('cofre-cuervo', 797, 412, 2, 'kurama', 'Cofre del cuervo', { ryo: 350, it: ['tengu_a2'] }, 'Entre los cedros, un cofre con una pluma negra atada a la tapa.')
  ]);
  reg('inari', [
    pagina(14, 269, 1232, [1, 3], 'inari'),
    pagina(20, 351, 150, 1, 'inari'),
    { id: 'zorro-espalda', tapado: true, x: 900, y: 1618, cara: [2, 3], spr: () => M().MINI.hokora(), name: 'Altar del zorro de espaldas', label: 'Dejar una ofrenda', once: true,
      when: () => ch() >= 4 && !done('zorro-espalda'),
      talk: async (sayF, h, hecho, A) => { await say(A, '', 'Un zorro de piedra mira hacia el bosque, de espaldas a todos. Nadie le deja ofrendas.');
        await say(A, 'Kaito', 'Tú también cuidas el camino, aunque nadie te vea.');
        await A.cofre('sec-zorro-espalda', { xp: 150, om: 'chie2' }, 'El zorro te regala un omamori de sabiduría.'); hecho(); } }
  ]);
  reg('gion', [
    pagina(4, 401, 120, [1, 3], 'gion'),
    pagina(5, 1100, 462, 3, 'gion'),
    mazmorra('callejon-gion', 879, 120, 2, 'gion', { n: 'Callejón detrás de la pagoda', spr: () => M().MINI.cofre(), place: 'gion', lv: LV('gion'),
      salas: [['bandido', 'bandido']], rew: { ryo: 600, it: ['geisha_a2'] }, fin: 'Los bandidos escondían su botín donde nadie mira: detrás de la pagoda.' })
  ]);
  reg('asakusa', [
    pagina(17, 300, 462, [1, 3], 'asakusa'),
    mazmorra('sotano-tambor', 706, 348, [1, 3], 'asakusa', { n: 'Sótano del tambor del trueno', spr: spr.trampilla, place: 'asakusa', lv: LV('asakusa'),
      salas: [['chispa', 'chispa'], ['galo', 'chispa', 'pegi'], ['pegi', 'galo', 'chispa']], rew: { ryo: 700, xp: 200, it: ['tamahagane'] }, fin: 'Bajo el templo, donde retumba el trueno, alguien guardó acero de leyenda.' })
  ]);
  reg('zojoji', [
    pagina(11, 751, 592, [1, 3], 'zojoji'),
    { id: 'jizo-nieve', tapado: true, x: 1021, y: 492, cara: 3, spr: spr.jizo, name: 'Jizō de nieve', label: 'Sacudir la nieve', once: true,
      when: () => ch() >= 8 && !done('jizo-nieve'),
      talk: async (sayF, h, hecho, A) => { await say(A, '', 'Un jizō pequeñito, enterrado en nieve detrás del campanario. Le sacudes la nieve del gorro.');
        await A.cofre('sec-jizo-nieve', { xp: 200, om: 'kaze3' }, 'El jizō te regala un omamori de viento.'); hecho(); } }
  ]);
  reg('hondo-inari', [pagina(15, 179, 170, [1, 2, 3], 'hondo-inari')]);
  reg('hondo-asakusa', [
    pagina(16, 179, 170, [1, 2, 3], 'hondo-asakusa'),
    cofre('cofre-ryugu', 461, 170, [1, 3], 'ryugu', 'Cofre de la tortuga', { ryo: 800, om: 'inochi3' }, 'Detrás de una columna, la tortuga de Urashima dejó un cofre de laca roja para quien volviera del mar.')
  ]);
  reg('hondo-zojoji', [pagina(12, 461, 170, [1, 2, 3], 'hondo-zojoji')]);

  // Dos grutas opcionales. Una veta en la roca se abre al girar y el
  // reflejo del cofre se materializa al recuperar la orientación inicial.
  const cristal = (color, alto) => M().mkSpr(34, alto + 4, p => {
    const c = ramp(color), piedra = ramp('#45415d');
    p.ell(17, alto, 15, 3, piedra);
    for (const [x, dx, h] of [[9, -5, .54], [24, 5, .72], [16, 1, 1]]) {
      const y = alto - Math.floor(h * (alto - 2)), tip = x + dx;
      p.poly([[x - 4, alto], [tip - 5, y + 8], [tip, y], [tip + 5, y + 7], [x + 4, alto]], c);
      p.poly([[tip, y], [tip + 5, y + 7], [x + 4, alto], [x, alto - 3]], c, { b: -.32 });
      p.line(tip, y + 1, tip - 4, y + 8, c[4]); p.line(tip - 3, y + 8, x - 2, alto - 3, c[3]);
    }
  });
  const boca = color => M().mkSpr(64, 53, p => {
    const stone = ramp('#74647e'), moss = ramp('#456455'), c = ramp(color);
    p.ell(32, 44, 29, 6, stone);
    p.ell(32, 32, 20, 18, ramp('#18142e'));
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * i / 10, x = Math.round(32 + 22 * Math.cos(a)), y = Math.round(38 - 27 * Math.sin(a));
      p.ell(x, y, 8 + i % 2, 8, stone, { b: (i - 5) * .046 });
      if (i % 3 !== 1) p.ell(x - 2, y - 5, 7, 4, moss);
    }
    for (let i = 0; i < 5; i++) {
      const x = 24 - i * 2, y = 31 + i * 4;
      p.rr(x, y, 64 - 2 * x, 4, 1, stone, { b: -.4 + i * .09 }); p.line(x, y, 63 - x, y, c[2]);
    }
    p.ell(32, 11, 6, 6, ramp('#dec088')); p.ell(32, 11, 4, 4, c);
    p.line(31, 9, 33, 11, c[4]); p.line(12, 24, 32, 27, [209, 159, 96]); p.line(32, 27, 52, 24, [209, 159, 96]);
    for (let i = 0; i < 5; i++) { const x = 16 + 8 * i, y = 27 - Math.abs(i - 2); p.rr(x, y, 2, 4, 0, ramp('#fff3d8')); }
    for (const x of [9, 54]) { p.rr(x - 4, 33, 9, 9, 2, c); p.rr(x - 5, 32, 11, 2, 1, stone); p.line(x, 35, x, 39, c[4]); }
  });
  const gruta = (where, id, x, y, cara, name, kanji, color, rew, word) => {
    const prize = id + '-tesoro', active = () => ch() >= CH[where] && !done(prize);
    reg(where, [{ id, x, y, cara, name, when: active, label: 'Entrar', r: 22,
      spr: () => boca(color), glow: { dy: -40, r: 10, c: RP().HX(color).join(','), a: .36 }, clue: () => cristal(color, 20),
      hint: 'La piedra guarda una escalera. Gira la vista hacia la ' + (cara === 1 ? 'derecha' : 'izquierda') + ' desde el norte para encontrarla.',
      talk: (sayF, h, hecho, A) => A.gruta(id) }]);
    reg(id, [{ id: prize, x: 214, y: 154, cara: 0, name: 'El cofre del reflejo',
      once: true, when: active, label: 'Abrir', r: 25, spr: () => M().MINI.cofre(),
      clue: () => cristal(color, 24), hint: 'Este cristal refleja la entrada. Gira hasta que la salida quede abajo y verás lo que guarda.',
      talk: async (sayF, h, hecho, A) => {
        await say(A, 'Inscripción en la piedra', word);
        await A.cofre('sec-' + prize, rew, 'Encontraste ' + rew.ryo + ' ryō y ' + rew.xp + ' puntos de experiencia.');
        hecho();
      } }]);
    M().towns[id] = E => {
      const { mix, hash, HX } = E.H, light = HX(color), base = [26, 22, 49], deep = [17, 13, 36];
      const blue = cara === 1, water = blue ? [31, 86, 121] : [96, 46, 90];
      return M().buildTown(E, { id, name, kanji, sub: 'Gira para que la salida quede abajo', w: 480, h: 480, zoom: 300,
        start: { x: 240, y: 286 }, exits: [{ x: 240, y: 359, r: 24 }], exitTo: { x: 240, y: 359 },
        light: 'rgba(72,64,156,.09)', fall: 'dust', fallRate: 2,
        ground(x, y, o, TX) {
          const dx = Math.abs(x - 240), dy = y - 174;
          const room = Math.hypot(dx, dy * 1.25), bank = 46 + 5 * Math.sin(y * .12);
          const d = Math.min(room - 100, dy >= 0 && dy < 198 ? dx - bank : Infinity);
          if (d > 0) {
            o.b = 1;
            if (d > 64) return deep;
            o.w = 1;
            const ripple = hash(x >> 3, y >> 1);
            return mix(water, d < 6 ? light : deep, d < 6 ? .25 + ripple * .45 : d / 68 + ripple * .06);
          }
          const glow = Math.max(0, 1 - Math.abs(room - 59) / 4);
          const path = dx < 18 && dy > 60 && dy % 16 < 2;
          const tile = TX.paving(x, y, 5, 7);
          return mix(mix(base, tile, .13 + .19 * (1 - Math.min(1, dx / 95))), light, path ? .36 : glow * .6);
        },
        build({ place, blockC, ART }) {
          const stones = [cristal(color, 26), cristal(color, 42), cristal(color, 56)];
          for (let i = 0; i < 21; i++) {
            const a = i * Math.PI / 20;
            place(stones[(i * 7) % 3], Math.round(240 + 112 * Math.cos(a)), Math.round(174 - 91 * Math.sin(a)));
          }
          for (const side of [-1, 1]) {
            for (const [dx, yy, size] of [[110, 193, 2], [94, 222, 1], [70, 250, 0], [57, 283, 1], [66, 318, 2], [52, 350, 0]]) {
              place(stones[size], 240 + dx * side, yy, { glow: { dy: -19, r: 25, c: light.join(','), a: .2 } });
            }
            for (const [dx, yy] of [[67, 165], [32, 333]]) {
              const xx = 240 + dx * side; place(ART.ishidoro(), xx, yy, { lamp: 1 }); blockC(xx, yy, 8);
            }
          }
          place(ART.torii(), 240, 119);
          place(boca(color), 240, 393);
        }
      });
    };
  };
  if (M().buildTown && M().towns) {
    gruta('hoshimura', 'gruta-hoshi', 748, 748, 1, 'Gruta de las estrellas', '星', '#67e6ff', { ryo: 160, xp: 24 }, '星 · Hoshi significa estrella. En este río se puede pescar el cielo.');
    gruta('asakusa', 'gruta-sumida', 970, 550, 3, 'Gruta del fuego de verano', '花火', '#ff996c', { ryo: 420, xp: 90 }, '花火 · Hanabi significa fuegos artificiales. En el Sumida florecen dos veces, en el cielo y en el agua.');
  }

  // ------------------------------------------------------------------ pista: el botón de girar que lleva al secreto late
  const css = document.createElement('style'); css.textContent = `
    .pm-rot button.sx-pista { animation: sxPista 1.6s ease-in-out infinite; }
    @keyframes sxPista { 0%,100% { box-shadow: 0 0 0 0 rgba(255,226,140,0); transform: scale(1); } 50% { box-shadow: 0 0 14px 4px rgba(255,226,140,.55); transform: scale(1.07); } }`;
  document.head.appendChild(css);
  let lastScene = null;
  setInterval(() => { const D = M()._dbg; const root = document.querySelector('.pm-root'); if (!D || !root) return; const rr = root.querySelector('.pm-rr'), rl = root.querySelector('.pm-rl'); if (!rr || !rl) return;
    let want = 0; try { const s = D.scene, h = D.hero, v = D.view, ST = D.ST.secretos || {}; if (s && s.secrets && v && v.t >= 1) { lastScene = s.id;
      for (const q of s.secrets) { if (ST[q.id] === 2 || (q.when && !q.when())) continue; if (Math.hypot(q.x - h.x, q.y - h.y) > 220) continue; const caras = [].concat(q.cara); if (caras.includes(v.k)) { want = 0; break; }
        const d = (caras[0] - v.k + 4) % 4; want |= d === 1 ? 1 : d === 3 ? 2 : 3; } } } catch (e) { }
    rr.classList.toggle('sx-pista', !!(want & 1)); rl.classList.toggle('sx-pista', !!(want & 2)); }, 400);

  K.rpgSecretos = { pages, ch, LIST: ['mundo', 'hoshimura', 'hondo-hoshimura', 'kurama', 'inari', 'hondo-inari', 'gion', 'asakusa', 'hondo-asakusa', 'zojoji', 'hondo-zojoji'] };
})();
